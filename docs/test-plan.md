# Test plan

**Run the tests:** `node tests/run.mjs` (Node 22+ and Google Chrome; no `.env` or Supabase needed). See the README.

**How they work.** Each test opens the real screens in `src/` in headless Chrome, with a fake Supabase (`tests/fake-supabase.js`) holding made-up shows, songs and clips. The fake copies the rules in `supabase/schema.sql` that the screens depend on. The tests were written from the acceptance criteria in `docs/02-prd.md`, not from the code. The first MVP tests (Nov 29) passed against the app as it was, with no app code changed for them. Later tests that found a bug went in the same commit as the fix: the profile tests failed on "1 Shows" first (93171e1), and Story 1's reworded AC2 test found the song page throwing errors after a delete (9094f34), both on Dec 10.

**MVP slice:** Stories 1, 6, 7 and 11 (`docs/backlog.md`, "MVP Slice"): upload a clip, tag it to a song, and anyone can browse the setlist and watch every angle. Story 11 (upload and tag) and Story 7's third criterion were added to the backlog on Nov 29.

## Every MVP acceptance criterion and its test

| Story | Acceptance criterion | Test (file) |
|---|---|---|
| 1 | AC1: Given a song was performed and at least one clip exists for it, when I open that song's page, then I can watch a clip of it. | *a viewer who filmed nothing can watch a song someone else uploaded* (`story1-watch.test.mjs`). Checks that the video loads someone else's clip, has a frame, and its clock moves. |
| 1 | AC2 (reworded Dec 10): Given a song has no clips left (its last clip was retagged or deleted, so it left the setlist), when I open an old link to that song's page, then I see a clear "isn't on this setlist" message with a way back to the setlist, rather than an error or blank screen. | *an old link to a song whose last clip was deleted says it isn't on the setlist, with a way back* (`story1-watch.test.mjs`). Maya deletes her only clip of the song through the song page and lands back on the setlist, without the song. Then a viewer opens the old link: checks the message, the "Back to the setlist" link, no player and no errors. |
| 6 | AC1: Given multiple people uploaded clips of the same song, when I open that song, then I see all available angles listed together. | *every angle of a song from different people is listed together* and *another song on the setlist keeps its own section of angles* (`story6-angles.test.mjs`). Check all 3 angles from 2 people in filming order, switching angles, and that another song's clip never mixes in. |
| 6 | AC2: Given only one angle exists, when I open it, then the single clip displays correctly without a broken "compare angles" state. | *a song with one angle plays it without a broken compare-angles strip* and *the uploader of the only angle is told it is theirs so far* (`story6-angles.test.mjs`). Check that there's no angle strip, the invite to add an angle shows, and the clip plays. |
| 7 | AC1: Given an event has clips tagged to songs, when I open the event page, then clips are grouped and browsable by song. | *the event page groups clips by song, in setlist order, and each song opens* (`story7-setlist.test.mjs`). Checks the rows in setlist order with each song's count, that a song nobody filmed stays on the list, and that tapping a song opens its angles. |
| 7 | AC2: Given no clips have been tagged for an event yet, when I open the event page, then I see a clear "no clips yet" view with a way to add the first clip, rather than a blank page or a missing-setlist error. | *an event with no clips yet shows a default view with a way in* (`story7-setlist.test.mjs`). Checks the "No clips yet" banner, the 0/0/0 stats and the "Add the first clip" link to this show. |
| 7 | AC3: Given the last clip of a song someone added is retagged to another song or deleted, when I open the event page, then that song is gone from the setlist. | *deleting your clip removes it, and the empty song leaves the setlist* (`upload-loop.test.mjs`) and *moving my ID clip to a real song … the empty ID song leaves the setlist* (`accounts-retag-search.test.mjs`). |
| 11 | AC1: Given I'm signed in and pick a video under 50 MB, when I choose the show and a song and press Upload, then the clip appears on that song's page as one of its angles. | *two people upload the same song and a third person sees and watches both angles* (`upload-loop.test.mjs`). |
| 11 | AC2: Given the song isn't on the setlist yet, when I type its name, then it's added to the end of the setlist, and someone typing it differently finds that song instead of making a second one. | The same test: Maya adds "Pump up the jam", and Jon types "pump up the JAM!" and lands on her song. Afterwards the setlist has exactly one song. |
| 11 | AC3: Given I haven't picked a song, when I press Upload, then nothing uploads and I'm told to pick one. | *uploading without picking a song is stopped with a clear message, and nothing is saved* (`upload-loop.test.mjs`). |
| 11 | AC4: Given I'm signed out, when I open the upload page, then I'm sent to sign in first. | *signed out, the upload page sends you to sign in first* (`upload-loop.test.mjs`). |

## The flow that would be most embarrassing to ship broken

The whole MVP loop, through the real upload screen: *two people upload the same song and a third person sees and watches both angles* (`upload-loop.test.mjs`). Maya uploads `tests/fixtures/clip.mp4` and types a new song. Jon types the same song differently ("pump up the JAM!"), and it still finds hers. A viewer who filmed nothing opens the setlist, sees one song, opens it and sees "2 angles". The test then checks the saved data: one song, two clips, each owned by its uploader.

## Negative, error and edge cases

- Uploading without picking a song is stopped with "Pick the song, or 'Don't know it yet'", and nothing is saved (`upload-loop.test.mjs`).
- Signed out, every screen sends you to sign in and remembers where you were going: home, upload (`smoke.test.mjs`, `upload-loop.test.mjs`), and since Dec 10 the song, show, search and profile pages too (`upload-loop.test.mjs`).
- A file that isn't a video is stopped with "That isn't a video file.", **Next** stays off, and nothing is saved (`upload-loop.test.mjs`, added Dec 10).
- A video over 50 MB is stopped with "That video is over 50 MB." before any of it is sent, and a file of exactly 50 MB is still allowed (`upload-loop.test.mjs`, added Dec 10).
- A song link that isn't on the setlist shows "Song not found" (`story1-watch.test.mjs`).
- A song entered on a setlist up front that nobody has filmed shows "No clips of … yet" with an "Add the first angle" button (`story1-watch.test.mjs`). This was Story 1 AC2's test until Dec 10.
- A show that doesn't exist shows "That show isn't on PostSet" (`story7-setlist.test.mjs`).
- Access rule: only the uploader sees Retag and Delete. Deleting your only clip of a song you added removes the clip and the song, and takes you back to the setlist instead of a "not found" page. Deleting one of two angles keeps you on the song with the other one (`upload-loop.test.mjs`, the last two parts added Dec 10 with the fix).
- Retag on a clip that can't be loaded (offline, a paused project) says "Couldn't load this", not that the clip may have been deleted (`accounts-retag-search.test.mjs`, added Dec 10 with the fix).
- A wrong password shows "That email and password don't match an account." Signing up sends you back to the page you were trying to open (`accounts-retag-search.test.mjs`).
- Search with no matches says "Nothing matches" instead of showing a blank list (`accounts-retag-search.test.mjs`).
- A clip whose video can't be reached (the file is gone, or Supabase didn't answer) says "Couldn't load this video. Check your connection and refresh." It used to blame the browser (`story1-watch.test.mjs`, added Dec 10 with the fix).
- A song name with no letter A to Z or number, like "ロック", says why it can't be added, instead of the "Use it" button just not appearing (`upload-loop.test.mjs`, added Dec 10 with the fix).

## Outside the MVP slice, also tested

- **Accounts:** create an account, sign out, and sign back in (`accounts-retag-search.test.mjs`).
- **Retag:** moving a clip tagged ID to a real song makes it an angle of that song, and the empty ID song leaves the setlist (decision 0007).
- **Story 9, search:** finds a song and a show, opens either one, and says when nothing matches. All three of its criteria are covered.
- **Still frames:** your own clip with no still frame gets one the first time you play it, saved as a new file and never an overwrite, because storage has no rule for replacing a file. If an earlier try left the file but didn't save the row, the next play uses that file (`upload-loop.test.mjs`, both added Dec 10 with their fixes).
- **Upload screen numbering:** setlist songs are numbered by their place in the setlist, the same as on the show page, even after an empty song leaves a gap in the stored positions (`upload-loop.test.mjs`, added Dec 10 with the fix).
- **Story 10, profile counts:** one clip says "1 Clip, 1 Show, 1 Song" (not "1 Shows"), and only your own clips count (`profile.test.mjs`). Added Dec 10 with the shared number-box helper in `app.js`.

## Proof the tests catch breakage

For each covered path, I broke the app on purpose, ran the tests, then put the file back with `git checkout`.

| What I broke | File | Result |
|---|---|---|
| The song page never gives the video its file | `src/song.js` | Story 1 AC1 failed |
| A song with no clips draws nothing | `src/song.js` | Story 1 AC2 and the "song not found" edge case failed |
| The one-clip layout is skipped | `src/song.js` | Both Story 6 AC2 tests failed |
| The setlist comes back in reverse order | `src/clips-store.js` | Story 7 AC1 failed |
| Every song row links to upload instead of its angles | `src/event.js` | Story 7 AC1 failed |
| The empty-show banner is removed | `src/event.js` | Story 7 AC2 failed |
| Every upload makes a new song, so the same song splits in two | `src/clips-store.js` | The MVP loop failed |
| The "pick a song" check is removed | `src/add.js` | The no-song negative test failed |
| Retag and Delete are shown to everyone | `src/song.js` | The access-rule test failed |
| Retagging saves the show but not the new song | `src/clips-store.js` | The retag test failed |
| Sign-in always goes home instead of back to the page you wanted | `src/signin.js` | The accounts test failed |
| Search never matches a song | `src/search.js` | The Story 9 test failed |
| The number boxes always use the plural ("1 Shows") | `src/app.js` | Both Story 10 profile tests failed |
| After a delete, the song page's old video looks up page parts by id that are gone (the bug the new Story 1 AC2 test found on Dec 10, now fixed) | `src/song.js` | Story 1 AC2 and the delete test failed. *Later on Dec 10, deleting a song's last angle was changed to go back to the setlist, so the song page is never redrawn without its player. This break no longer fails any test; the fix stays as a safeguard.* |
| Deleting a song's last angle reloads the song page ("Song not found") instead of going back to the setlist | `src/song.js` | Story 1 AC2 and the delete test failed |
| Deleting any angle goes back to the setlist, even when another angle is left | `src/song.js` | The one-of-two delete test failed |
| The upload screen numbers songs by stored position (the old code) | `src/add.js` | The numbering test failed |
| A clip that can't be loaded counts as "no such clip" (the old code) | `src/clips-store.js` | The retag couldn't-load test failed |
| A still frame file left by an earlier try blocks every later try (the old code) | `src/clips-store.js` | The earlier-try still-frame test failed |
| With no link to the video, the page sets it anyway and says "can't play in this browser" (the old behaviour) | `src/song.js` | The can't-be-reached edge test failed |
| The still frame is saved as an overwrite (`upsert: true`, the old code) | `src/clips-store.js` | The still-frame test failed |
| The upload page has no hint for a name with no A to Z or numbers (the old code) | `src/add.js` | The "ロック" negative test failed |
| Signed out, pages no longer send you to sign in | `src/supabase-client.js` | The three signed-out tests failed (home, upload, and the other four pages) |
| The "isn't a video" check is removed | `src/clips-store.js` | The not-a-video test failed |
| The 50 MB check is removed | `src/clips-store.js` | The over-50 MB test failed |
| The 50 MB check also turns down exactly 50 MB (`>=` instead of `>`) | `src/clips-store.js` | The over-50 MB test failed |
| Song search becomes case-sensitive | `src/song-key.js` | **Nothing failed.** "JAM" just turned into "the", and "pump up the" still matches "pump up the jam". The break above covers the real risk (one song splitting in two). |

## What I chose not to cover, and why

- **The database rules themselves** (row-level security, the `add_song` function, the trigger that drops an empty song). They live in Supabase, and the tests run against a fake that copies them. A passing test proves the screens follow the rules, not that Supabase enforces them. They're checked by hand, not by this suite. A real automated check would need a separate test Supabase project.
- **Real sign-up and sign-in against Supabase Auth**, including the email confirmation setting. The fake signs people in directly.
- **Real video upload to Supabase Storage**: the bucket's own 50 MB limit (the page's check before upload is tested), slow networks, and the private bucket's signed links. The fake keeps no files and serves a 2-second fixture.
- **Thumbnails and filming times from real phone videos** (iPhone `.MOV`/HEVC). The fixture is a small H.264 MP4.
- **The rest of Profile (Story 10)**: Should-band, not in the MVP slice. Its counts are tested (above); the list of your clips is checked by hand.
- **Phone browsers.** Tests run in desktop Chrome at a phone-sized screen, not Safari on iOS.
