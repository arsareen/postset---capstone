// Story 10, as cut down on Nov 29 (docs/backlog.md): Profile shows the account
// you're signed in as and how many clips, shows and songs you've filmed.
import { expect } from './run.mjs';
import { maya, jon, show, pumpUpTheJam, relaxMyEyes, clip } from './data.mjs';

const statsBoxes = () => [...document.querySelectorAll('.profile-stats .stats > div')]
  .map((d) => d.querySelector('b').textContent + ' ' + d.querySelector('span').textContent);

export default {
  'Story 10: one clip counts as 1 Clip, 1 Show and 1 Song, not "1 Shows"': async (t) => {
    await t.seed({
      users: [maya], shows: [show], setlist_songs: [pumpUpTheJam],
      clips: [clip('maya-1', maya, pumpUpTheJam, '2026-10-11T01:10:00Z')],
      signedInAs: maya.id,
    });
    await t.open('profile.html');
    await t.waitFor('.profile-stats .stats > div');
    expect(await t.js(statsBoxes)).toEqual(['1 Clip', '1 Show', '1 Song']);
    expect(t.errors).toEqual([]);
  },

  'Story 10: only my own clips count, and two songs say Songs': async (t) => {
    await t.seed({
      users: [maya, jon], shows: [show], setlist_songs: [pumpUpTheJam, relaxMyEyes],
      clips: [
        clip('maya-1', maya, pumpUpTheJam, '2026-10-11T01:10:00Z'),
        clip('maya-2', maya, relaxMyEyes, '2026-10-11T01:20:00Z'),
        clip('jon-1', jon, relaxMyEyes, '2026-10-11T01:21:00Z'),
      ],
      signedInAs: maya.id,
    });
    await t.open('profile.html');
    await t.waitFor('.profile-stats .stats > div');
    expect(await t.js(statsBoxes)).toEqual(['2 Clips', '1 Show', '2 Songs']);
    expect(t.errors).toEqual([]);
  },
};
