# PostSet: Product Requirements Document

IST300 Prompts to Products · CP-M2 · Capstone repo: `arsareen/postset---capstone`

---

## 1. Problem and the job it does

At a live show you can't record every song without spending the whole night behind your phone instead of being there. So you film a couple of favorites and miss the rest, or you film everything and miss the show. Afterward the songs you didn't catch are scattered across random Instagram stories, YouTube uploads, and TikTok hashtags, and you're hoping a stranger happened to post the exact track from a decent angle.

The job: when I'm at a show and can't record every song without missing the experience, I want to pool my clips with everyone else's and tag them by song, so I can stay in the moment and still watch any track later from every angle in the crowd.

Nobody organizes clips by song, and nobody lets you line up several angles of the same track. So most people settle for their own shaky single angle, or nothing.

## 2. Who it's for

A festival and concert regular in their early twenties. At the show they're a recorder: they film a few songs that mean the most to them and want permission to put the phone away for the rest. Later the same person opens PostSet as a viewer, wanting the tracks they missed, or the ones they only caught from one bad spot in the back.

## 3. Goals and success criteria

The goal is collective coverage of a set. Because people naturally film different songs, pooling clips gives the crowd a fuller record than any one person has.

The MVP is a success when, at one real event:

- at least 10 clips are uploaded, across at least 3 different songs, and
- a viewer can open a song they personally did not film and watch at least one clip of it.

The test is that you could screen record someone doing this end to end without ever saying "imagine it saves."

## 4. In scope: the MVP being built this semester

This is what gets built in `arsareen/postset---capstone` this fall, directed by the agent, with commit history to show it. It maps to the Must band of the backlog: stories 1, 6, 7 and 11. *(Story 11, upload and tag, was added on Nov 29.)*

A user can:

- upload a clip they filmed at an event
- tag that clip to a song by picking it from the show's setlist, or typing a new song, which joins the end of the setlist; or tag it ID ("Don't know it yet") when nobody knows the track. *(Changed Nov 29 from "typing the song name (free text)". See decisions 0002 and 0007.)*
- browse an event by song and watch clips
- when several people uploaded the same song, see all available angles together
- open a song they never filmed themselves and watch a clip of it

Accounts: uploading requires a simple login so each clip has an owner, and browsing or watching requires an account too. *(Changed Nov 29: a single shared clip was going to be viewable without an account. Share links were cut because the app runs only on localhost this semester, so a link can't reach anyone, and no MVP story needs them. See decision 0003.)*

## 5. Out of scope

The features below are deliberately not part of the capstone build. Everything except automatic song detection lives on the roadmap in section 9. This list is here so the build stays a clean core instead of a sprawling app that half works.

- **Automatic song detection (Shazam style).** Live festival audio is too noisy for reliable matching, which is why tagging is manual. Not planned.
- **Friend and social features** (following, friend lists). Roadmap.
- **Wrapped style end of year stats.** Roadmap.
- **Comments and likes.** Roadmap. Pulls in moderation, notifications, and a whole interaction layer the core doesn't need.
- **In app video trimming and editing.** Roadmap.
- **Share links** for watching one clip without an account. Cut Nov 29 (decision 0003): the app runs only locally this semester. Roadmap, once it's hosted.
- **Live "someone is already recording this" coverage signal** (backlog story 4). Needs real time data and enough users for the signal to be trustworthy. Showing zero coverage at launch would undercut confidence rather than build it. Roadmap.

## 6. User stories and acceptance criteria

Priority bands: Must (in the MVP), Should (built if time allows), Could (later).

### Must

**Story 1. Watch a song I never recorded.**
As a viewer, I want to open any song from a show I attended and watch it even if I never recorded it myself, so I don't have to hunt through scattered social posts hoping a stranger caught it.

- Given a song was performed and at least one clip exists for it, when I open that song's page, then I can watch a clip of it.
- Given a song has no clips left (its last clip was retagged or deleted, so it left the setlist), when I open an old link to that song's page, then I see a clear "isn't on this setlist" message with a way back to the setlist, rather than an error or blank screen. *(Reworded Dec 10: the setlist grows from uploads, so a song with no clips is never on it. See the backlog, Story 1.)*

**Story 6. See every angle.**
As a viewer, I want to see every angle anyone captured of a song, so I can pick the best view instead of settling for one shaky clip.

- Given multiple people uploaded clips of the same song, when I open that song, then I see all available angles listed together.
- Given only one angle exists, when I open it, then the single clip displays correctly without a broken "compare angles" state.

**Story 7. Browse by setlist.**
As a viewer after a show, I want to browse clips organized by song rather than scrolling random uploads, so I can jump straight to the songs I care about.

- Given an event has clips tagged to songs, when I open the event page, then clips are grouped and browsable by song in setlist order.
- Given no clips are tagged for an event yet, when I open the event page, then I see a clear "no clips yet" view with a way to add the first clip, rather than a blank page.
- Given the last clip of a song someone added is retagged or deleted, when I open the event page, then that song is gone from the setlist rather than sitting there with 0 clips. *(Added Nov 29, after a retagged song stayed behind with 0 clips.)*

**Story 11. Upload and tag a clip.** *(Added Nov 29. The MVP always needed it, but no story said what it has to do; CP-M3 §11 flagged it.)*
As a show-goer, I want to upload a clip from my phone and tag it to the song it is, so it lands on that song's page for everyone who was there.

- Given I'm signed in and pick a video under 50 MB, when I choose the show and a song from its setlist and press Upload, then the clip appears on that song's page as one of its angles.
- Given the song isn't on the setlist yet, when I type its name, then it's added to the end of the setlist, and someone typing the same title differently finds that song instead of making a second one.
- Given I haven't picked a song, when I press Upload, then nothing uploads and I'm told to pick one or choose "Don't know it yet."
- Given I'm signed out, when I open the upload page, then I'm sent to sign in first.

### Should

**Story 2. Record only what matters.**
As a show-goer, I want to record only the specific moments that matter most to me, so I don't have to choose between filming everything and missing the show.

- Given I'm at a live event, when I decide to record a moment, then capture starts within a couple of taps.
- Given I choose not to record a song, when the song ends, then the app does not prompt me to justify or log that decision.

**Story 3. Clips land together automatically.**
As a show-goer, I want clips of a song to land together on that song's page no matter who uploaded them, so nobody has to text clips around after the show.

- Given several attendees upload clips of the same song at the same event, when any user opens that song, then they see all of those clips together.
- Given only one person recorded a song, when anyone else looks for it, then they can find and watch it without it being sent to them directly.

**Story 9. Search by song and event.**
As a viewer, I want to search for a specific song or event, so I can jump straight to what I'm looking for instead of browsing through everything, the way I currently dig blindly through YouTube and hashtags.

- Given clips exist for a song, when I search that song's name, then matching songs appear in the results.
- Given I search an event name, when the results load, then I can open that event and browse its songs.
- Given nothing matches what I typed, when the results load, then I see a clear "nothing matches" message rather than a blank screen.

**Story 10. A simple profile.** *(Added to the backlog Oct 22, cut down Nov 29.)*
As an uploader, I want a profile page, so I can see the clips I've added and the shows I filmed in one place. Built: your account, how many clips, shows and songs you've filmed, your clips newest first, and sign out. *(Dec 10: a list of your shows was cut; Profile counts them, and the Shows tab already lists every show. See the backlog.)* Cut for now: display name, handle, photo and bio, because sign-in moved to Supabase accounts and none of them are needed for the MVP loop.

### Could

**Story 5. Tag a standalone moment.** As an uploader, I want to tag a clip as a highlight moment not tied to a song, so a one-off like a guest cameo isn't lost or forced into the wrong song's page. *(Replaced Nov 29 by the ID tag, "Don't know it yet": at real shows the problem was not knowing a track's name, and all 6 of my own clips started out as ID. Moment tags move to the roadmap.)*

**Story 8. Find a better angle than mine.** As a viewer who recorded from a bad spot, I want to see someone else's better-positioned clip of that same song, so a poor vantage point doesn't ruin my only record of the moment.

## 7. Functional requirements

Derived from the Must stories. Written so a builder can act on them without guessing.

- The system must let a logged in user upload a video clip of up to 50 MB and associate it with an event, and must turn down a bigger file with a clear message before uploading. *(The 50 MB limit replaced CP-M3's 60-second cap and in-browser compression. See decision 0004.)*
- The system must let the uploader tag a clip at upload time by picking a song from that show's setlist, typing a new song (added to the end of the setlist), or choosing "Don't know it yet", which tags it ID.
- The system must match song titles on a cleaned-up version of the name (case, punctuation and spacing ignored), so differently typed titles of the same song land on a single song page within the same event.
- The system must remove a song from the setlist when its last clip is retagged or deleted.

*Changed Nov 29: tagging was free text. Free text gave Story 7 no setlist order and split one song across several pages when people typed it differently (decision 0002). The ID tag and empty-song removal came from my own clips at real shows (decision 0007).*
- The system must display all clips tagged to a song together on that song's page.
- The system must show a clear message, with a way back to the setlist, when an old link opens a song that has left the setlist. *(Reworded Dec 10 with Story 1's second criterion: since Nov 29 a song with no clips leaves the setlist, so a song page with no clips can only be reached by an old link.)*
- The system must let a logged in user browse an event and see its songs.
- The system must let a viewer open and play any clip on a song page, including songs the viewer did not upload.
- The system must require login for uploading, browsing and watching. Signed out, every screen sends you to sign in. *(Changed Nov 29: shared-clip viewing without an account was cut. See decision 0003.)*

## 8. Assumptions and risks

- **Biggest risk, cold start.** The promise (watch any song from any angle) only holds if a crowd contributes, not a handful of people. If enough attendees at the same show don't upload, coverage isn't real. This is the core risk.
- **Willingness to share.** People may keep clips to themselves rather than add them to a shared pool.
- **Song names typed differently.** ~~Because song names are typed freely, slight spelling differences could split one song into two pages.~~ Handled by decision 0002 (Oct 22, built Nov 11): titles are picked from the show's setlist or matched on a cleaned-up key in the database (decision 0002). What's left: a title typed with its artist, "Strobe - deadmau5" or "deadmau5 - Strobe", still makes a second page, because the key ignores case and punctuation but keeps every word (corrected Dec 10; see 0002).

## 9. Roadmap (post capstone)

On the record as intended, but out of this semester's build:

- Friend and social features
- Wrapped style end of year stats
- Comments and likes
- In app video trimming and editing
- Share links (decision 0003)
- Live coverage signal (story 4)
- Standalone moment tagging (story 5) and better angle discovery (story 8)

---

*This PRD is a living spec. It will be revised as the build progresses, and those revisions are part of the capstone evidence.*

**Revisions.** Oct 22: CP-M3 found tagging needed a setlist (decision 0002). Nov 29: brought in line with what was built and with `docs/backlog.md`. That covers song tagging and the ID tag, no share links, Story 11 and Story 7's third criterion, the 50 MB limit, Story 9's third criterion, Story 10, and Story 5 replaced. Each change has its reason next to it and in `docs/decisions/` 0002 to 0007. Dec 10: Story 1's second criterion reworded, Story 10's list of shows cut, and the song-name risk corrected (a title typed with its artist still makes a second song page), each with its reason in `docs/backlog.md` and decision 0002.
