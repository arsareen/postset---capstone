# PostSet — Backlog

## User Stories

---

**Story 1.** As a viewer, I want to open any song from a show I attended and watch it even if I never recorded it myself, so I don't have to hunt through scattered social posts hoping a stranger caught it.

**Acceptance criteria**
- [x] Given a song was performed at an event and at least one clip has been uploaded for it, when I open that song's page, then I can watch a clip of it.
- [x] Given a song has no clips left (its last clip was retagged or deleted, so it left the setlist), when I open an old link to that song's page, then I see a clear "isn't on this setlist" message with a way back to the setlist, rather than an error or blank screen.

**Changed (Dec 10): criterion 2 reworded.** It said: "Given no one has uploaded a clip of a song yet, when I open that song's page, then I see a clear 'no clips yet' state." **Why:** since Nov 29 the setlist grows from uploads and a song leaves when its last clip does (Story 7), so in the real app a song with no clips is never on the list. Found Dec 10 while checking the app against this backlog: the only way to reach such a song is an old link, so that's what the criterion now covers. The "no clips yet" screen stays for a song entered on a setlist up front in `supabase/schema.sql`, and its test stays as an edge case.

**Evidence.** CP-M1 concept brief, job story — "so I can stay in the moment and still watch any track later from every angle in the crowd." Interview Q3, Interviewee B — went back on YouTube after the show to find recordings of songs they didn't capture themselves.

---

**Story 2.** As a show-goer, I want to record only the specific moments that matter most to me (an entrance, a favorite song), so I don't have to choose between filming everything and missing the show.

**Acceptance criteria**
- [ ] Given I'm at a live event, when I decide to record a moment, then capture starts within a couple of taps.
- [ ] Given I choose not to record a song, when the song ends, then the app does not prompt me to justify or log that decision.

**Evidence.** Interview Q2, Interviewee B — pulls out the phone for an artist's entrance and songs that personally mean more to them, not for every song.

---

**Story 3.** As a show-goer, I want clips of a song to land together on that song's page no matter who uploaded them, so nobody has to text clips around after the show.

**Acceptance criteria**
- [x] Given several attendees at the same event upload clips of the same song, when any user opens that song, then they see all of those clips together.
- [x] Given only one person recorded a song, when anyone else looks for it, then they can find and watch that clip without it being sent to them directly.

**Evidence.** Interview Q3, Interviewee A — a specific song that everyone they were with loved, one person recorded it, and they sent it to each other afterward.

---

**Story 4.** As a show-goer deciding whether to record a song, I want to know whether someone else has likely already captured it, so I can put my phone away with confidence instead of worrying I'll lose the memory.

**Acceptance criteria**
- [ ] Given a song is currently playing, when I check the app, then I can see whether anyone at the event has already captured that song.
- [ ] Given no one has recorded a song and I don't either, when the show ends, then that song is shown as having zero coverage rather than disappearing silently.

**Evidence.** Interview Q2, Interviewee A — didn't take out the phone the whole show because friends were recording and could share videos among each other.

---

**Story 5.** As an uploader, I want to tag a clip as a standalone highlight moment (not tied to a specific song), so a one-off moment like a guest cameo isn't lost or forced into the wrong song's page.

**Acceptance criteria**
- [ ] Given I upload a clip of a non-song moment, when I tag it, then I can label it as a "moment" distinct from a regular song entry.
- [ ] Given a clip doesn't fit any existing song or moment tag, when I try to tag it, then I can create a new tag rather than being forced into an inaccurate match.

**Evidence.** Interview Q1, Interviewee B — described J Cole bringing a fan onstage to sing a verse as one of the standout memories of the night, a moment that doesn't map cleanly to a single song title.

**Changed (Nov 29): replaced by "Don't know it yet."** Moment tags aren't built. Instead, at upload you can pick **Don't know it yet**, which tags the clip **ID** (what DJ crowds call an unreleased or unidentified track) so it can be retagged once someone finds the name. **Why:** at real shows the problem was not knowing a track's name, not tagging non-song moments. All 6 of my own clips from ANOTR and Luke Dean & Max Dean started out tagged ID. Moment tags move to Later.

---

**Story 6.** As a viewer, I want to see every angle anyone captured of a song, so I can pick the best view instead of settling for one shaky clip.

**Acceptance criteria**
- [x] Given multiple people uploaded clips of the same song, when I open that song, then I see all available angles listed together.
- [x] Given only one angle exists for a song, when I open it, then the single clip displays correctly without a broken "compare angles" state.

**Evidence.** CP-M1 concept brief, pitch — "watch it from every angle in the crowd, even the songs they never recorded themselves." Own observed behaviour — regularly settling for a single bad-angle clip because no organized multi-angle option exists.

---

**Story 7.** As a viewer after a show, I want to browse clips organized by the setlist rather than scrolling through random uploads, so I can jump straight to the songs I care about instead of digging through YouTube and hashtags.

**Acceptance criteria**
- [x] Given an event has clips tagged to songs, when I open the event page, then clips are grouped and browsable by song in setlist order.
- [x] Given no clips have been tagged for an event yet, when I open the event page, then I see a clear "no clips yet" view with a way to add the first clip, rather than a blank page or a missing-setlist error.
- [x] Given the last clip of a song someone added is retagged to another song or deleted, when I open the event page, then that song is gone from the setlist rather than sitting there with 0 clips.

**Evidence.** Interview Q3, Interviewee B — "if I didn't record then I would go back on YouTube to see recordings of it." The friction is that existing platforms don't organize content by song — you're searching blindly.

**Changed (Nov 29): the setlist is built from uploads.** Nobody types a setlist in ahead of time. The first song someone tags starts a show's setlist, and each new song joins the end (decision [0002](decisions/0002-setlist-and-song-tagging.md)). Both criteria are reworded to match. **Why:** nobody knows the full setlist during a show, and waiting for one person to type it in would block every upload. This was decided on Oct 22, but the backlog still described a setlist that's added first.

**Changed (Nov 29): added the third criterion.** **Why:** on Nov 12 I retagged my Pacha Ibiza clip from ID to "Technotronic - Pump up the jam", and the old song stayed on the setlist with 0 clips. It's fixed in the database (a trigger removes the song when its last clip leaves), and this criterion keeps it fixed.

---

**Story 8.** As a viewer who recorded a song from a bad spot, I want to see someone else's better-positioned clip of that same song, so a poor vantage point doesn't ruin my only record of that moment.

**Acceptance criteria**
- [ ] Given I recorded a song from a poor angle, when I open that song's page, then I can see other uploaded angles alongside mine.
- [x] Given no better angle exists yet, when I check, then my own clip is shown as the only available angle rather than implying a better one exists.

**Evidence.** CP-M1 concept brief, persona — "wanting to watch the tracks they missed, or only caught from one bad spot in the back." Own observed behaviour — repeatedly watching back a clip from a bad position and wishing for a different vantage point.

---

**Story 9.** As a viewer, I want to search for a specific song or event, so I can jump straight to what I'm looking for instead of browsing through everything, the way I currently dig blindly through YouTube and hashtags.

**Acceptance criteria**
- [x] Given clips exist for a song, when I search that song's name, then matching songs appear in the results.
- [x] Given I search an event name, when the results load, then I can open that event and browse its songs.
- [x] Given nothing matches what I typed, when the results load, then I see a clear "nothing matches" message rather than a blank screen.

**Evidence.** Interview Q3, Interviewee B — "if I didn't record then I would go back on YouTube to see recordings of it," which means searching blindly by song name. In the CP-M2 PRD as a Should; added here so the backlog matches it.

---

**Story 10.** As an uploader, I want a profile with my name, handle and photo, so people watching my angle know whose clip it is, and I can see the shows I've been to in one place.

**Acceptance criteria**
- [ ] Given I haven't set up a profile, when I open Profile, then I'm prompted to create one rather than shown a blank screen.
- [ ] Given I enter a display name and a valid handle, when I save, then my profile shows them, and they're still there when I come back to the app.
- [ ] Given I leave the display name or handle empty, or type a handle with spaces or symbols, when I save, then nothing saves and I see what to fix under that field.
- [ ] Given I've been to shows, when I open my profile, then I see those shows listed and can open each one.

**Evidence.** CP-M2 PRD §4 — "uploading requires a simple login so each clip has an owner"; a profile is how that owner shows up to everyone else. Not from the interviews: this came up during the build. Worth asking in the next round whether people care who filmed an angle.

**Changed (Nov 29): cut down.** Built: Profile shows the account you're signed in as, how many clips and shows you've filmed, and your clips newest first, each opening its song; plus Add a clip and Sign out. Cut for now: display name, handle, photo, city, bio and favorite artists (criteria 1 to 3). **Why:** sign-in moved to Supabase accounts, and none of those fields are needed for the MVP loop of upload, tag and watch. They move to Later.

**Changed (Dec 10): criterion 4 cut too.** Profile counts the shows you've filmed but doesn't list them to open. Each of your clips opens its song, and every show is one tap away on the Shows tab, so a second list of shows adds nothing for the MVP. It moves to Later with the rest. Found Dec 10 while checking the app against this backlog: this criterion had no status.

---

**Story 11.** As a show-goer, I want to upload a clip from my phone and tag it to the song it is, so it lands on that song's page for everyone who was there.

**Acceptance criteria**
- [x] Given I'm signed in and pick a video under 50 MB, when I choose the show and a song from its setlist and press Upload, then the clip appears on that song's page as one of its angles.
- [x] Given the song isn't on the setlist yet, when I type its name, then it's added to the end of the setlist, and someone typing the same title differently ("pump up the JAM!") finds that song instead of making a second one.
- [x] Given I haven't picked a song, when I press Upload, then nothing uploads and I'm told to pick one or choose "Don't know it yet."
- [x] Given I'm signed out, when I open the upload page, then I'm sent to sign in first.

**Evidence.** CP-M3 architecture §11: "Upload: in the MVP, but it has no Must story with acceptance criteria. Add one." Added Nov 29. **Why:** every Must story depends on clips existing, so uploading is part of the MVP, but until now no story said what it has to do.

---

## MoSCoW

| Band | Stories | Reasoning |
|---|---|---|
| **Must** | 1, 6, 7, 11 | These are the product. Story 11 (upload and tag) joined on Nov 29: the MVP always needed it, but no story covered it. A user uploads a clip, it's organized by setlist (7), anyone can open a song and watch it (1), and if multiple people uploaded the same song you see all of them (6). Without any one of these, the app doesn't do its core job. |
| **Should** | 2, 3, 9, 10 | Selective recording (2) and attendees pooling clips (3) came from strong interview evidence. Search (9) and profiles (10) make the app easier to get around and show whose clip is whose. The product still does its core job without any of them on day one. |
| **Could** | 8 | Finding a better angle than yours (8) is nice once the library has volume. It isn't load-bearing for a first demo. Moment tagging (5) was here until Nov 29; it was replaced by the ID tag (see Story 5). |
| **Won't** | 4 | Live coverage signals ("someone's already recording this") require real-time data and critical mass to be meaningful. Showing "0 people recording" at launch actively undermines confidence rather than building it. Revisit once there's enough user activity for the signal to be trustworthy. |

## MVP Slice

**Stories 1, 6, 7 and 11.** A user uploads a clip, tags it to a song on a known setlist, and any other user can browse that setlist and watch every available angle of any song — including ones they never recorded. You could screen-record someone doing this start to finish without saying "imagine it saves."

## Status (updated Dec 10)

A ticked criterion (`[x]`) is built and covered by an automated test in `tests/`. `docs/test-plan.md` names the test for each one. Unticked means it isn't covered by a test: built and checked by hand, or not built.

| Story | Band | Status |
|---|---|---|
| 1. Watch a song I never recorded | Must | Built. Both criteria tested. Criterion 2 reworded on Dec 10. See Story 1. |
| 2. Record only the moments that matter | Should | Built: **Film a moment** on the Add screen opens the camera, and nothing asks about songs you didn't film. Checked by hand; no automated test, because the tests can't open a camera. |
| 3. Clips of a song land together | Should | Built, as part of Story 6. Both criteria tested. |
| 4. Know if someone already captured it | Won't | Not built. |
| 5. Tag a standalone moment | Later | Replaced by the ID tag ("Don't know it yet") on Nov 29. See Story 5. |
| 6. See every angle | Must | Built. Both criteria tested. |
| 7. Browse by setlist | Must | Built. All three criteria tested. Reworded and extended on Nov 29. See Story 7. |
| 8. A better angle than mine | Could | Built, as part of Story 6: your clip sits in the same angle strip as everyone else's. The "only my angle" criterion is tested. |
| 9. Search songs and events | Should | Built. All three criteria tested. |
| 10. Profile | Should | Cut down on Nov 29 to your account, your clips and sign out, and criterion 4 cut on Dec 10. See Story 10. Its clip, show and song counts are tested (Dec 10); the rest is checked by hand. |
| 11. Upload and tag a clip | Must | Built. All four criteria tested, including the full upload flow from two accounts. Added Nov 29. |

## Screen expectations (written before prototyping)

- Shows list (home). My events, each one tappable to open it. No story asks for this but I need it to get around.
- Event page. Story 7. One show's setlist in order, each song a row, tap to open that song. (The setlist grows as clips are tagged. See Story 7.)
- Song page. Stories 1, 3, 6, 8. Open a song and see every uploaded clip as different angles I can pick from. The core screen.
- Upload and tag. Stories 2, 5. Add a clip, tag it to a song, or tag it as a standalone moment. (Built as: tag it to a song, or "Don't know it yet" for an ID. See Story 5.)

Story 4 is in the Won't band so it sits out.

## Screens added during the build

- Search. Story 9. One box for shows and songs, narrowing as you type.
- Profile. Story 10. Who you're signed in as, how many clips, shows and songs you've filmed, your clips (each opens its song), and sign out. (The editable name, handle, photo, city, bio and favorite artists were cut on Nov 29. See Story 10.)
- Tab bar on every screen: Shows, Search, Record, Add, Profile.
