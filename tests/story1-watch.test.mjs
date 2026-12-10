// Story 1. Watch a song I never recorded (docs/02-prd.md).
// As a viewer, I want to open any song from a show I attended and watch it
// even if I never recorded it myself.
import { expect } from './run.mjs';
import { maya, viewer, show, pumpUpTheJam, relaxMyEyes, clip, songPage } from './data.mjs';

export default {
  // AC1: Given a song was performed and at least one clip exists for it, when
  // I open that song's page, then I can watch a clip of it.
  'Story 1 AC1: a viewer who filmed nothing can watch a song someone else uploaded': async (t) => {
    await t.seed({
      users: [maya, viewer],
      shows: [show],
      setlist_songs: [pumpUpTheJam],
      clips: [clip('maya-1', maya, pumpUpTheJam, '2026-10-11T01:10:00Z')],
      signedInAs: viewer.id, // has uploaded nothing
    });
    await t.open(songPage(pumpUpTheJam));

    await t.waitFor('#video');
    expect(await t.text('h1')).toBe('Pump up the jam');
    await t.waitFor(() => document.getElementById('video').src.includes('maya-1.mp4'), { what: 'the clip to load' });
    // It really plays: the browser has decoded a frame and the clock is moving.
    await t.waitFor(() => document.getElementById('video').readyState >= 2, { what: 'a frame to show' });
    await t.waitFor(() => document.getElementById('video').currentTime > 0, { what: 'the video to play' });
    expect(await t.text('#badge')).notToContain('can’t play');
    expect(t.errors).toEqual([]);
  },

  // AC2 (reworded Dec 10): Given a song has no clips left (its last clip was
  // retagged or deleted, so it left the setlist), when I open an old link to
  // that song's page, then I see a clear "isn't on this setlist" message with a
  // way back to the setlist, rather than an error or blank screen.
  'Story 1 AC2: an old link to a song whose last clip was deleted says it isn’t on the setlist, with a way back': async (t) => {
    await t.seed({
      users: [maya, viewer], shows: [show],
      setlist_songs: [{ ...pumpUpTheJam, created_by: maya.id }, relaxMyEyes],
      clips: [clip('maya-1', maya, pumpUpTheJam, '2026-10-11T01:10:00Z')],
      signedInAs: maya.id,
    });
    // Maya deletes her only clip of the song she added, so the song leaves the setlist.
    await t.open(songPage(pumpUpTheJam));
    await t.click('#del');
    await t.click('#yes-del');
    await t.waitFor(() => location.pathname.endsWith('event.html'), { what: 'the setlist after the delete' });
    await t.waitForText('Relax My Eyes'); // the setlist has drawn, without the deleted song
    expect(await t.text('body')).notToContain('Pump up the jam');

    // Later, a viewer opens the old link.
    await t.js(() => window.db.auth.signOut());
    await t.js(() => window.db.auth.signInWithPassword({ email: 'viewer@test.dev', password: 'secret123' }));
    await t.open(songPage(pumpUpTheJam));
    await t.waitForText('Song not found');
    expect(await t.text('.empty-box')).toContain('That song isn’t on this setlist');
    expect(await t.count('#video')).toBe(0);
    const back = await t.js(() => { const a = document.querySelector('.empty-box a'); return a && { text: a.textContent, href: a.getAttribute('href') }; });
    expect(back.text).toBe('Back to the setlist');
    expect(back.href).toContain('event.html?show=anotr-pacha-nyc');
    expect(await t.text('body')).notToContain('can’t reach');
    expect(t.errors).toEqual([]);
  },

  // Edge case: a song entered on a setlist up front (no creator, so it stays
  // with no clips) shows "no clips yet". This was AC2's wording until Dec 10.
  'Story 1 edge: a setlist song nobody has filmed yet shows a clear "no clips yet" state': async (t) => {
    await t.seed({
      users: [maya, viewer],
      shows: [show],
      setlist_songs: [pumpUpTheJam, relaxMyEyes],
      clips: [clip('maya-1', maya, pumpUpTheJam, '2026-10-11T01:10:00Z')], // only the other song has a clip
      signedInAs: viewer.id,
    });
    await t.open(songPage(relaxMyEyes));

    await t.waitForText('No clips of Relax My Eyes yet');
    expect(await t.text('h1')).toBe('Relax My Eyes');
    expect(await t.count('#video')).toBe(0);
    // A way forward instead of a dead end.
    expect(await t.text('.empty-box a')).toBe('Add the first angle');
    expect(await t.text('.neighbors')).toContain('Pump up the jam');
    expect(await t.text('body')).notToContain('can’t reach');
    expect(t.errors).toEqual([]);
  },

  // Edge case: a song link for a song that isn't on the setlist (retagged away, mistyped).
  'Story 1 edge: a song that is not on the setlist says so instead of breaking': async (t) => {
    await t.seed({ users: [viewer], shows: [show], setlist_songs: [pumpUpTheJam], signedInAs: viewer.id });
    await t.open('song.html?show=anotr-pacha-nyc&song=not%20a%20real%20song');

    await t.waitForText('Song not found');
    expect(await t.text('.empty-box')).toContain('isn’t on this setlist');
    expect(t.errors).toEqual([]);
  },

  // Edge case: the clip's row is there but its video can't be reached (the file
  // is gone, or Supabase didn't answer), so there is no link to play.
  'Story 1 edge: a clip whose video can’t be reached says so, instead of blaming the browser': async (t) => {
    const c = clip('maya-1', maya, pumpUpTheJam, '2026-10-11T01:10:00Z');
    await t.seed({
      users: [maya, viewer], shows: [show], setlist_songs: [pumpUpTheJam],
      clips: [c], missing: [c.storage_path], signedInAs: viewer.id,
    });
    await t.open(songPage(pumpUpTheJam));

    await t.waitForText('Couldn’t load this video', '#badge');
    expect((await t.text('#badge')).includes('can’t play in this browser')).toBe(false);
    expect(await t.js(() => document.getElementById('video').getAttribute('src'))).toBe(null);
    expect(t.errors).toEqual([]);
  },
};
