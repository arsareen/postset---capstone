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

  // AC2: Given no one has uploaded a clip of a song yet, when I open that
  // song's page, then I see a clear "no clips yet" state rather than an error or blank screen.
  'Story 1 AC2: a song with no clips yet shows a clear empty state, not an error or a blank screen': async (t) => {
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
};
