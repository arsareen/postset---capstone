# 0007 · Unknown tracks are tagged "ID", and a song with no clips leaves the setlist

**Date.** The ID tag was decided in the Nov 11 build, and empty-song removal on 2026-11-12; recorded 2026-11-29.

**Status.** Decided. Adds to decision 0002. Replaces Story 5's moment tags (backlog, Nov 29).

**Context.** At the shows I film (ANOTR, Luke Dean & Max Dean), many tracks are unreleased or unknown when you hear them. All 6 of my own clips started out with no song name. Decision 0002 matches titles but had nothing for "I don't know what this is." Then on Nov 12 I retagged my Pacha Ibiza clip from ID to "Technotronic - Pump up the jam", and the ID song stayed on the setlist with 0 clips.

**Decision.**
- **The ID tag.** At upload, **Don't know it yet** tags the clip "ID". Inside `add_song`, any spelling of it ("id", "I.D.") becomes "ID", so all of a show's unknown clips share one ID song and can be retagged later.
- **Empty songs leave.** A database trigger (`clips_drop_song_if_empty` in `supabase/schema.sql`) removes a song when its last clip is retagged away or deleted. It only removes songs someone added through an upload; it never removes a song with no creator, like one from a setlist entered ahead of time.
- Both live in the database, like the rest of 0002, so no screen can skip them.

**Why not the alternative.**
- Moment tags (Story 5): they solve a rarer problem than not knowing the track.
- Forcing a song name at upload: people would guess, and the guesses would make wrong song pages.
- Hiding 0-clip songs on the screen instead of removing them: every screen that lists songs (setlist, search, the upload picker) would have to remember to hide them, and one would forget.

**What I'm giving up.** All of a show's unknown clips sit on one ID song until someone retags them. And a song typed by mistake disappears the moment its clip is moved, which is the point, but it means a typo can't be kept as a placeholder.

**What would change my mind.** Automatic song matching (POSTSET does this from filming times). CLAUDE.md keeps tagging manual for now.
