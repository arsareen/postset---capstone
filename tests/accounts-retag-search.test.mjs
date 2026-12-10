// Flows outside the MVP slice that still have to work: accounts (sign-up, a
// wrong password, sign out, sign in), retagging a clip (Story 7 AC3's retag
// half, and the ID tag from decision 0007), and search (Story 9).
import { expect } from './run.mjs';
import { maya, viewer, show, pumpUpTheJam, clip } from './data.mjs';

const idSong = { id: 13, show_id: 1, title: 'ID', normalized_title: 'id', position: 2, created_by: 'u-viewer' };

export default {
  'Accounts: create an account, land on the page you wanted, sign out, and sign back in after a wrong password': async (t) => {
    await t.seed({ shows: [show] });
    await t.open('event.html?show=anotr-pacha-nyc');
    await t.waitFor(() => location.pathname.endsWith('signin.html'));
    await t.click('#signin-switch');
    await t.type('#signin-email', 'new@test.dev');
    await t.type('#signin-password', 'secret123');
    await t.click('#signin-submit');
    await t.waitFor(() => location.pathname.endsWith('event.html'), { what: 'back to the show after sign-up' });
    await t.waitForText('No clips yet');
    await t.open('profile.html');
    await t.waitForText('new@test.dev');
    await t.click('#signout');
    await t.waitFor(() => location.pathname.endsWith('signin.html'), { what: 'sign-in after sign out' });
    await t.type('#signin-email', 'new@test.dev');
    await t.type('#signin-password', 'wrong-pass');
    await t.click('#signin-submit');
    await t.waitFor(() => !document.getElementById('signin-error').hidden, { what: 'a wrong-password message' });
    expect(await t.text('#signin-error')).toBe('That email and password don’t match an account.');
    await t.type('#signin-password', 'secret123');
    await t.click('#signin-submit');
    await t.waitFor(() => location.pathname.endsWith('index.html') || location.pathname.endsWith('/'), { what: 'home after sign in' });
    expect(t.errors).toEqual([]);
  },

  'Retag: moving my ID clip to a real song adds it as an angle there, and the empty ID song leaves the setlist': async (t) => {
    await t.seed({
      users: [maya, viewer], shows: [show], setlist_songs: [pumpUpTheJam, idSong],
      clips: [clip('maya-1', maya, pumpUpTheJam, '2026-10-11T01:10:00Z'), clip('viewer-1', viewer, idSong, '2026-10-11T01:30:00Z')],
      signedInAs: viewer.id,
    });
    await t.open('song.html?show=anotr-pacha-nyc&song=id');
    await t.clickText('Retag', '#mine a');
    await t.waitFor('[data-title="Pump up the jam"]');
    await t.click('[data-title="Pump up the jam"]');
    await t.click('#save');
    await t.waitFor(() => location.pathname.endsWith('song.html') && document.querySelector('#angles'), { what: 'the song page after retag' });
    await t.waitForText('2 angles', '#angles');
    expect(await t.url()).toContain('song=pump+up+the+jam&angle=viewer-1');
    await t.open('event.html?show=anotr-pacha-nyc');
    await t.waitFor('.setlist li');
    expect(await t.js(() => [...document.querySelectorAll('.setlist .t')].map((x) => x.textContent.trim()))).toEqual(['Pump up the jam']);
    expect(await t.count('.setlist li')).toBe(1);
    expect(t.errors).toEqual([]);
  },

  // If the clip can't be fetched (offline, a paused project), Retag must say it
  // couldn't load, not that the clip may have been deleted.
  'Retag: when the clip can’t be loaded, it says so instead of saying the clip may be deleted': async (t) => {
    await t.seed({
      users: [maya], shows: [show], setlist_songs: [pumpUpTheJam],
      clips: [clip('maya-1', maya, pumpUpTheJam, '2026-10-11T01:10:00Z')], down: ['clips'], signedInAs: maya.id,
    });
    await t.open('add.html?edit=maya-1');
    await t.waitForText('Couldn’t load this', 'main');
    expect(await t.text('main')).notToContain('may have been deleted');
  },

  'Story 9: search finds a song and a show, says when nothing matches, and opens the song': async (t) => {
    await t.seed({ users: [maya, viewer], shows: [show], setlist_songs: [pumpUpTheJam], clips: [clip('maya-1', maya, pumpUpTheJam, '2026-10-11T01:10:00Z')], signedInAs: viewer.id });
    await t.open('search.html');
    await t.type('#q', 'pump');
    await t.js(() => document.getElementById('q').dispatchEvent(new Event('input')));
    await t.waitForText('Pump up the jam', '#results');
    await t.type('#q', 'pacha');
    await t.js(() => document.getElementById('q').dispatchEvent(new Event('input')));
    await t.waitForText('Pacha NYC', '#results');
    // AC2: an event result opens that show's setlist.
    await t.clickText('Pacha NYC', '#results a');
    await t.waitFor('.setlist li');
    expect(await t.text('.setlist li .t')).toBe('Pump up the jam');
    await t.open('search.html');
    await t.type('#q', 'zzzz');
    await t.js(() => document.getElementById('q').dispatchEvent(new Event('input')));
    await t.waitForText('Nothing matches');
    await t.type('#q', 'pump');
    await t.js(() => document.getElementById('q').dispatchEvent(new Event('input')));
    await t.clickText('Pump up the jam', '#results a');
    await t.waitForText('1 angle', '#angles');
    expect(t.errors).toEqual([]);
  },
};
