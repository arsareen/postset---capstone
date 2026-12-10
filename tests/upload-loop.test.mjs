// The MVP slice end to end (docs/backlog.md, "MVP Slice"): a user uploads a
// clip, tags it to a song on the setlist, and another user browses the setlist
// and watches every angle. This is the flow it would be most embarrassing to
// ship broken, so it goes through the real upload screen, not seeded rows.
// Also: the negative cases and the access rule (only the uploader can change a clip).
import { expect } from './run.mjs';
import { maya, jon, viewer, show, pumpUpTheJam, relaxMyEyes, clip, songPage } from './data.mjs';

// Upload tests/fixtures/clip.mp4 through add.html: type `typed` in the song box,
// then either add it as a new song (`pick` empty) or tap the setlist song titled `pick`.
async function uploadClip(t, typed, pick) {
  await t.open('add.html?show=anotr-pacha-nyc');
  await t.chooseFile('#roll-input', 'clip.mp4');
  await t.waitForText('clip.mp4', '.picked');
  await t.click('[data-show="anotr-pacha-nyc"]');
  await t.click('#next');
  await t.waitFor('#song-q');
  await t.type('#song-q', typed);
  if (!pick) await t.click('#use-new');
  else await t.click(`[data-title="${pick}"]`);
  await t.click('#save');
  await t.waitForText('It’s in.', '#main');
}

export default {
  'MVP loop: two people upload the same song and a third person sees and watches both angles': async (t) => {
    await t.seed({ users: [maya, jon, viewer], shows: [show], signedInAs: maya.id });

    // Maya uploads the first clip. The show has no setlist yet, so her tag starts it.
    await uploadClip(t, 'Pump up the jam');
    await t.waitForText('You’re angle 1 of 1', '#added-line');

    // Jon types it differently; the search still finds Maya's song, and he taps it.
    await t.js(() => window.db.auth.signOut());
    await t.js(() => window.db.auth.signInWithPassword({ email: 'jon@test.dev', password: 'secret123' }));
    await uploadClip(t, 'pump up the JAM!', 'Pump up the jam');
    await t.waitForText('You’re angle 2 of 2', '#added-line');

    // A viewer who filmed nothing browses the setlist and opens the song.
    await t.js(() => window.db.auth.signOut());
    await t.js(() => window.db.auth.signInWithPassword({ email: 'viewer@test.dev', password: 'secret123' }));
    await t.open('event.html?show=anotr-pacha-nyc');
    await t.waitFor('.setlist li');
    expect(await t.count('.setlist li')).toBe(1);
    expect(await t.text('.setlist li')).toContain('Pump up the jam');
    await t.clickText('Pump up the jam', '.setlist a');
    await t.waitForText('2 angles', '#angles');
    await t.waitFor(() => document.getElementById('video').readyState >= 2, { what: 'the first angle to play' });

    // What actually got saved: two clips, one song, each owned by its uploader.
    const db = await t.db();
    expect(db.setlist_songs.map((s) => s.title)).toEqual(['Pump up the jam']);
    expect(db.clips.map((c) => c.uploaded_by).sort()).toEqual(['u-jon', 'u-maya']);
    expect(db.storage.length).toBeTruthy();
    expect(t.errors).toEqual([]);
  },

  'Negative: uploading without picking a song is stopped with a clear message, and nothing is saved': async (t) => {
    await t.seed({ users: [maya], shows: [show], setlist_songs: [pumpUpTheJam], signedInAs: maya.id });
    await t.open('add.html?show=anotr-pacha-nyc');
    await t.chooseFile('#roll-input', 'clip.mp4');
    await t.click('[data-show="anotr-pacha-nyc"]');
    await t.click('#next');
    await t.click('#save'); // no song picked
    await t.waitForText('Pick the song, or “Don’t know it yet”.', '#song-foot');
    const db = await t.db();
    expect(db.clips.length).toBe(0);
    expect(db.storage.length).toBe(0);
  },

  'Negative: signed out, the upload page sends you to sign in first': async (t) => {
    await t.seed({ users: [maya], shows: [show] });
    await t.open('add.html?show=anotr-pacha-nyc');
    await t.waitFor(() => location.pathname.endsWith('signin.html'), { what: 'the sign-in page' });
    expect(await t.url()).toContain('next=add.html');
  },

  // Every screen is behind sign-in (decision 0003): signed out, each one sends
  // you to sign in and remembers where you were going.
  'Negative: signed out, the song, show, search and profile pages send you to sign in first': async (t) => {
    await t.seed({
      users: [maya], shows: [show], setlist_songs: [pumpUpTheJam],
      clips: [clip('maya-1', maya, pumpUpTheJam, '2026-10-11T01:10:00Z')],
    });
    for (const page of [songPage(pumpUpTheJam), 'event.html?show=anotr-pacha-nyc', 'search.html', 'profile.html']) {
      await t.open(page);
      await t.waitFor(() => location.pathname.endsWith('signin.html'), { what: `the sign-in page after opening ${page}` });
      expect(decodeURIComponent(await t.url())).toContain('next=' + page);
      expect(await t.count('#video, .setlist li, .result-row')).toBe(0);
    }
    expect(t.errors).toEqual([]);
  },

  'Negative: a file that isn’t a video is stopped before upload with a clear message': async (t) => {
    await t.seed({ users: [maya], shows: [show], signedInAs: maya.id });
    await t.open('add.html?show=anotr-pacha-nyc');
    await t.chooseFile('#roll-input', 'thumb.jpg');
    await t.waitForText('That isn’t a video file.', '#main');
    expect(await t.js(() => document.getElementById('next').disabled)).toBe(true);
    const db = await t.db();
    expect(db.clips.length).toBe(0);
    expect(db.storage.length).toBe(0);
  },

  // The storage bucket's limit is 50 MB (decision 0004). The page checks first,
  // so a big file is turned down before any of it is sent.
  'Negative: a video over 50 MB is stopped before upload with a clear message, and 50 MB exactly is allowed': async (t) => {
    await t.seed({ users: [maya], shows: [show], signedInAs: maya.id });
    await t.open('add.html?show=anotr-pacha-nyc');
    await t.waitFor('#roll-input');
    await t.js(() => {
      const big = new File([new ArrayBuffer(50 * 1024 * 1024 + 1)], 'long-set.mp4', { type: 'video/mp4' });
      const dt = new DataTransfer();
      dt.items.add(big);
      const input = document.getElementById('roll-input');
      input.files = dt.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await t.waitForText('That video is over 50 MB.', '#main');
    expect(await t.js(() => document.getElementById('next').disabled)).toBe(true);
    expect(await t.js(() => ClipsStore.checkFile({ type: 'video/mp4', size: 50 * 1024 * 1024, name: 'exactly-50.mp4' }))).toBe('');
    const db = await t.db();
    expect(db.clips.length).toBe(0);
    expect(db.storage.length).toBe(0);
  },

  'Access rule: only the uploader sees Retag and Delete on a clip': async (t) => {
    await t.seed({
      users: [maya, viewer], shows: [show], setlist_songs: [pumpUpTheJam],
      clips: [clip('maya-1', maya, pumpUpTheJam, '2026-10-11T01:10:00Z')], signedInAs: viewer.id,
    });
    await t.open(songPage(pumpUpTheJam));
    await t.waitFor('#badge b');
    expect(await t.js(() => document.getElementById('mine').hidden)).toBe(true);
    expect(await t.count('#mine a, #mine button')).toBe(0);

    // The owner, on the same page, gets both.
    await t.js(() => window.db.auth.signOut());
    await t.js(() => window.db.auth.signInWithPassword({ email: 'maya@test.dev', password: 'secret123' }));
    await t.open(songPage(pumpUpTheJam));
    await t.waitFor('#mine a');
    expect(await t.js(() => [...document.querySelectorAll('#mine a, #mine button')].map((b) => b.textContent))).toEqual(['Retag', 'Delete']);
  },

  'Access rule: deleting your clip removes it, and the empty song leaves the setlist': async (t) => {
    await t.seed({
      users: [maya], shows: [show], setlist_songs: [{ ...pumpUpTheJam, created_by: maya.id }],
      clips: [clip('maya-1', maya, pumpUpTheJam, '2026-10-11T01:10:00Z')], signedInAs: maya.id,
    });
    await t.open(songPage(pumpUpTheJam));
    await t.click('#del');
    await t.click('#yes-del');
    // The song's last angle is gone, so you land back on the setlist, not a "not found" page.
    await t.waitFor(() => location.pathname.endsWith('event.html'), { what: 'the setlist after the delete' });
    await t.waitForText('No clips yet');
    expect(await t.text('body')).notToContain('Pump up the jam');
    const db = await t.db();
    expect(db.clips.length).toBe(0);
    expect(db.setlist_songs.length).toBe(0);
    expect(t.errors).toEqual([]);
  },

  'Access rule: deleting one of two angles keeps you on the song, with the other angle': async (t) => {
    await t.seed({
      users: [maya, jon], shows: [show], setlist_songs: [{ ...pumpUpTheJam, created_by: maya.id }],
      clips: [clip('maya-1', maya, pumpUpTheJam, '2026-10-11T01:10:00Z'), clip('jon-1', jon, pumpUpTheJam, '2026-10-11T01:12:00Z')],
      signedInAs: maya.id,
    });
    await t.open(songPage(pumpUpTheJam) + '&angle=maya-1');
    await t.click('#del');
    await t.click('#yes-del');
    await t.waitFor(() => window.__fakeDb().clips.length === 1, { what: 'the clip to be deleted' });
    await t.waitFor(() => !document.getElementById('del') && !!document.getElementById('video'), { what: 'the other angle' });
    expect(await t.url()).toContain('song.html');
    expect(await t.count('#del')).toBe(0); // Jon's angle isn't Maya's to delete
    expect(t.errors).toEqual([]);
  },

  // Song matching only counts A to Z and 0 to 9 (decision 0002), so a name with
  // none of them can't be added. The page says why instead of going quiet.
  'Negative: a song name with no letters A to Z or numbers explains why it can’t be added, and nothing is saved': async (t) => {
    await t.seed({ users: [maya], shows: [show], setlist_songs: [pumpUpTheJam], signedInAs: maya.id });
    await t.open('add.html?show=anotr-pacha-nyc');
    await t.chooseFile('#roll-input', 'clip.mp4');
    await t.click('[data-show="anotr-pacha-nyc"]');
    await t.click('#next');
    await t.waitFor('#song-q');
    await t.type('#song-q', 'ロック');
    await t.waitForText('Use at least one letter A to Z or number', '#no-key');
    expect(await t.count('#use-new')).toBe(0);
    const db = await t.db();
    expect(db.clips.length).toBe(0);
    expect(db.setlist_songs.length).toBe(1);
  },

  // Positions get gaps when an empty song leaves (decision 0007). The upload
  // list numbers songs by their place in the setlist, like the show page.
  'The upload screen numbers the setlist songs the same way the show page does': async (t) => {
    const later = { ...relaxMyEyes, position: 3 }; // song 2 left the setlist
    await t.seed({ users: [maya], shows: [show], setlist_songs: [pumpUpTheJam, later], signedInAs: maya.id });
    await t.open('add.html?show=anotr-pacha-nyc');
    await t.chooseFile('#roll-input', 'clip.mp4');
    await t.click('[data-show="anotr-pacha-nyc"]');
    await t.click('#next');
    await t.waitFor('[data-title="Relax My Eyes"]');
    expect(await t.text('[data-title="Pump up the jam"] .n')).toBe('01');
    expect(await t.text('[data-title="Relax My Eyes"] .n')).toBe('02');
  },

  // If an earlier try saved the still frame but not the row, the file is
  // already there; the next play uses it instead of failing for good.
  'Your clip gets its still frame even if an earlier try left the file without saving the row': async (t) => {
    const c = { ...clip('maya-1', maya, pumpUpTheJam, '2026-10-11T01:10:00Z'), thumb_path: null };
    await t.seed({
      users: [maya], shows: [show], setlist_songs: [pumpUpTheJam], clips: [c],
      storage: [{ path: 'u-maya/maya-1.jpg', size: 100, type: 'image/jpeg' }], signedInAs: maya.id,
    });
    await t.open(songPage(pumpUpTheJam));
    await t.waitFor(() => window.__fakeDb().clips[0].thumb_path, { what: 'the still frame to be saved' });
    expect((await t.db()).clips[0].thumb_path).toBe('u-maya/maya-1.jpg');
    expect(t.errors).toEqual([]);
  },

  // A clip uploaded before still frames existed gets one the first time its
  // uploader plays it. Storage only adds files, so this must not be an overwrite.
  'Your clip with no still frame gets one when you play it': async (t) => {
    const c = { ...clip('maya-1', maya, pumpUpTheJam, '2026-10-11T01:10:00Z'), thumb_path: null };
    await t.seed({ users: [maya], shows: [show], setlist_songs: [pumpUpTheJam], clips: [c], signedInAs: maya.id });
    await t.open(songPage(pumpUpTheJam));
    await t.waitFor(() => window.__fakeDb().clips[0].thumb_path, { what: 'the still frame to be saved' });
    const db = await t.db();
    expect(db.clips[0].thumb_path).toBe('u-maya/maya-1.jpg');
    expect(db.storage.map((o) => o.path)).toEqual(['u-maya/maya-1.jpg']);
    expect(t.errors).toEqual([]);
  },
};
