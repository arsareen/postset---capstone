# 0009 · One data module, files before songs, and a grant on every table

**Date.** The data module and the upload order date from the first real build (Nov 11, 441b614). The grants were added on 2026-12-01 (953fcf0). Recorded 2026-12-10.

**Status.** Decided. Changes architecture §8 (the upload order) and §6 (access rules alone were never enough). Adds to decision 0001: the browser still talks to Supabase directly, with no server code.

**Context.** The CP-M3 plan said the browser talks to Supabase through `supabase-js`, but not where in the code that happens. It gave the upload as `add_song`, then the file, then the clip row. And it treated the row-level security policies as the whole access story. The build changed all three, and none had a record until now.

**Decision.**
- **One data module.** Only `src/clips-store.js` reads or writes shows, songs, clips and video files. Every screen calls ClipsStore and never `db.from` or `db.storage` directly. Sign-in is the one exception: `signin.js` and `supabase-client.js` call Supabase Auth (`db.auth`).
- **Files before songs.** An upload stores the video and its still frame first, then calls `add_song`, then inserts the clip row. A song joins the setlist only after its video is safely stored. If any later step fails, the files are removed again.
- **A grant on every table.** `supabase/schema.sql` grants signed-in users exactly what the policies allow on each table (`setlist_songs` is read-only, because songs are added only through `add_song`). Signed-out users get nothing.

**Why not the alternative.**
- Screens calling Supabase themselves: every screen would repeat the same queries, error handling and file paths. And `tests/fake-supabase.js` would have to cover every screen's calls, not one module's.
- The planned order (`add_song` first): a failed or cancelled upload would leave a song on the setlist with no video behind it.
- Policies without grants: on my D12 partner's brand-new Supabase project, every screen said "Couldn't load this" (permission denied for table). Older projects open tables to signed-in users on their own; new ones don't. And the fake can't catch a missing grant.

**What I'm giving up.** If the clip row fails after `add_song` has just created a new song, the files are removed but the empty song stays on the setlist. The empty-song trigger (0007) only runs when a clip leaves a song, and this song never had one. I know of this gap and haven't fixed it. A table added later also needs its own grant, or the app breaks the same way; CLAUDE.md now says so.

The final code review (Dec 10) found three more gaps of the same kind. Each needs two things to happen at almost the same moment, and fixing them properly means doing several steps in one database call:
- **Retag:** `add_song` runs before the clip is moved. If the move then fails (say, the clip was deleted in another tab), a song `add_song` just created stays on the setlist with no clips.
- **Two new songs at once:** `add_song` gives a new song the next position without locking the show. Two people adding different songs to one show in the same instant can get the same position, and their order on the setlist can swap between page loads.
- **Songs added from the browser console:** `add_song` has to be open to every signed-in user, because every upload and retag calls it. So someone could call it from the console and add any title to any show's setlist, with no clip. The empty-song trigger never sees those songs, so they stay until someone removes them in the database. Closing this means the same one-call upload as above. (Shows had the same kind of gap, and decision 0005 closed it on Dec 10 because the app never writes shows.)
- **A song emptied mid-upload:** `add_song` can return a song that someone else empties, and the trigger removes, before the new clip row is saved. The upload then fails with a foreign-key error and its files are removed, so the user has to upload again.

**What would change my mind.** A server, where one request could create the song and the clip together or not at all. That is out of scope this semester (0001).
