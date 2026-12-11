# 0005 · Shows come from the schema; no create-a-show or reorder screens

**Date.** Decided during the Nov 11 build; recorded 2026-11-29.

**Status.** Decided. Changes CP-M3 architecture §5 ("creating a show", PRD gap in §11) and decision 0002's "whoever created the show can reorder its setlist."

**Context.** CP-M3 said the app needs a way to create a show, since nothing can be uploaded without one, and that a show's creator could reorder its setlist. The demo uses my own three real shows: ANOTR at Pacha Ibiza, ANOTR at Pacha NYC, and Luke Dean & Max Dean at Brooklyn Storehouse.

**Decision.**
- The three shows are added by `supabase/schema.sql`, which is safe to run again. There's no create-a-show screen. The access rules still allow a signed-in user to create a show, so a screen can be added later without changing the database. *(Changed Dec 10: shows are read-only now. See below.)*
- There's no reorder screen. A setlist's order is the order songs were first tagged (decision 0002, Story 7).
- Sample shows from the prototype were removed, so only real shows are in the app.

**Why not the alternative.**
- A create-a-show screen: with free typing, two people at the same show would make two copies of it, and every clip would split between them. Avoiding that needs a shared list of real events, which the MVP doesn't have.
- A reorder screen: once the setlist grows from uploads, nobody is clearly in charge of the order, and the order songs were first tagged is usually close to the order they were played.

**What I'm giving up.** A new show has to be added in the SQL file, not in the app. Setlist order can be wrong if someone uploads a late song first.

**Changed (Dec 10): shows are read-only now.** I first kept the rules that let any signed-in user create or edit a show, so a screen could be added later. A final code review pointed out that with no screen, those rules only helped someone misuse them. Anyone with an account could add a show from the browser console, with any name and an outside picture, and it would appear on every user's Shows list. `schema.sql` now drops both rules and grants signed-in users read access only. A create-a-show screen would bring them back, with the event list described below.

**What would change my mind.** Real users at shows I wasn't at. Then shows should come from an outside event list (setlist.fm, for example) rather than from typing.
