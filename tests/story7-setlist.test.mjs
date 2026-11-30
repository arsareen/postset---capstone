// Story 7. Browse by setlist (docs/02-prd.md).
// As a viewer after a show, I want to browse clips organized by song rather
// than scrolling random uploads, so I can jump straight to the songs I care about.
import { expect } from './run.mjs';
import { maya, jon, viewer, show, emptyShow, pumpUpTheJam, relaxMyEyes, cheatCode, clip } from './data.mjs';

const setlistRows = () => [...document.querySelectorAll('.setlist li')].map((li) => ({
  n: li.querySelector('.n').textContent.trim(),
  title: li.querySelector('.t').textContent.trim(),
  count: li.querySelector('.r').textContent.trim(),
  href: li.querySelector('a').getAttribute('href'),
}));

const statsBoxes = () => [...document.querySelectorAll('#stats > div')].map((d) => d.querySelector('b').textContent + ' ' + d.querySelector('span').textContent);

export default {
  // AC1: Given an event has clips tagged to songs, when I open the event page,
  // then clips are grouped and browsable by song.
  'Story 7 AC1: the event page groups clips by song, in setlist order, and each song opens': async (t) => {
    await t.seed({
      users: [maya, jon, viewer],
      shows: [show],
      setlist_songs: [cheatCode, pumpUpTheJam, relaxMyEyes], // stored out of order on purpose
      clips: [
        clip('maya-1', maya, pumpUpTheJam, '2026-10-11T01:10:00Z'),
        clip('jon-1', jon, pumpUpTheJam, '2026-10-11T01:11:00Z'),
        clip('jon-2', jon, cheatCode, '2026-10-11T01:40:00Z'),
      ],
      signedInAs: viewer.id,
    });
    await t.open('event.html?show=anotr-pacha-nyc');
    await t.waitFor('.setlist li');

    const rows = await t.js(setlistRows);
    expect(rows.map((r) => [r.n, r.title, r.count])).toEqual([
      ['01', 'Pump up the jam', '2'],
      ['02', 'Relax My Eyes', '+'], // nobody filmed it: still on the list, as a way to add the first clip
      ['03', 'Cheat Code', '1'],
    ]);
    expect(rows[0].href).toContain('song.html');
    expect(rows[1].href).toContain('add.html'); // an empty song goes to upload, not to an empty player
    expect(await t.js(statsBoxes)).toEqual(['3 Songs', '3 Clips', '2 Filmed it']);

    // Tapping a song goes straight to that song's angles.
    await t.clickText('Cheat Code', '.setlist a');
    await t.waitForText('1 angle', '#angles');
    expect(await t.text('h1')).toBe('Cheat Code');
    expect(t.errors).toEqual([]);
  },

  // AC2: Given no clips are tagged for an event yet, when I open the event
  // page, then clips are still accessible in a default view rather than hidden.
  'Story 7 AC2: an event with no clips yet shows a default view with a way in, not a blank page': async (t) => {
    await t.seed({ users: [viewer], shows: [show, emptyShow], signedInAs: viewer.id });
    await t.open('event.html?show=luke-dean-storehouse');

    await t.waitForText('No clips yet');
    expect(await t.text('.banner')).toContain('Nobody has added a clip from this show');
    expect(await t.js(statsBoxes)).toEqual(['0 Songs', '0 Clips', '0 Filmed it']);
    const add = await t.js(() => { const a = document.querySelector('a.btn'); return a && { text: a.textContent, href: a.getAttribute('href') }; });
    expect(add.text).toBe('Add the first clip');
    expect(add.href).toContain('add.html?show=luke-dean-storehouse');
    expect(t.errors).toEqual([]);
  },

  // Edge case: an event link for a show that doesn't exist.
  'Story 7 edge: a show that does not exist says so instead of breaking': async (t) => {
    await t.seed({ users: [viewer], shows: [show], signedInAs: viewer.id });
    await t.open('event.html?show=no-such-show');
    await t.waitForText('That show isn’t on PostSet');
    expect(t.errors).toEqual([]);
  },
};
