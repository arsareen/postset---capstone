# CLAUDE.md

## What this is
PostSet, a shared clip library for festival and concert crowds. Attendees upload the songs they filmed, each clip manually tagged to its track, and anyone can open a song and watch every uploaded angle. Capstone for IST300; the class version of POSTSET (postset.app), built on Supabase and run locally.

## Who uses it
A festival and show regular in their early twenties, on their phone. They film a few favorite songs, want to stop filming the rest so they can stay present, and later come back as a viewer to watch the songs they missed from multiple angles.

## Scope
- The source of truth is `docs/backlog.md` (stories, acceptance criteria, and each story's status) and `docs/02-prd.md`. If a request contradicts them, say so rather than guessing.
- Must (the MVP slice): Stories 1, 6, 7 and 11. Upload a clip, tag it to a song, browse a show's setlist, and watch every angle, behind sign-in.
- Should: search by song and event, a simple profile.
- Later, not now: friends and any social layer, Wrapped-style stats, precise in-set timestamps, automatic song detection, share links (decision 0003), creating shows in the app (0005), moment tags (replaced by the ID tag, 0007).

## How the app is built
- Plain HTML, CSS and JavaScript in `src/`, one file per screen. No framework, no build step, no npm. Supabase (sign-in, Postgres, Storage) loads from a CDN pinned to 2.45.4.
- Only `src/clips-store.js` reads or writes data. Screens call ClipsStore, never `db.from` or `db.storage` directly. Sign-in is the one exception: `signin.js` and `supabase-client.js` call `db.auth`.
- Database rules live in `supabase/schema.sql`, in the database, not in the screens: song matching and the ID tag in `add_song`, owner-only changes, and the empty-song trigger. Keep `tests/fake-supabase.js` matching it when it changes.
- Every table in `schema.sql` gets a GRANT to `authenticated` next to its policies. A new Supabase project doesn't open tables to the app on its own, and the fake can't catch a missing grant.
- When you change a file in `src/`, bump its `?v=` tag in the HTML, or the browser shows the old copy.

## Rules
- Song tagging is manual. Do not build audio fingerprinting or automatic matching. An unknown track is tagged "ID".
- Do not add dependencies without telling me why.
- Never print `.env` values; check variable names only. I run SQL against the live Supabase project myself: give me the SQL and tell me where to paste it.
- The grader uses my live Supabase project (decision 0008). Its URL and key go only in my Blackboard submission, never in the repo.
- Tests: `node tests/run.mjs` must pass before every commit. A new feature gets its tests written from its acceptance criteria first, and each test is proven by breaking the feature on purpose and reverting. `docs/test-plan.md` maps every MVP criterion to its test.
- A change to the requirements gets its own commit to `docs/backlog.md`, with the reason. A change to the architecture gets a record in `docs/decisions/`.

## Mistakes we've hit
- "Couldn't load this" on every screen: check for a missing GRANT (D12, 953fcf0) or a paused project before changing any code.
- The free Supabase project pauses after about a week with no use, and its address stops resolving. I restore it from the dashboard.
- The tests start Chrome, so they need Node 22 or newer and have to run outside the sandbox.

## Working with me
- Commits: one change per commit. Propose a ready-to-commit message in the imperative ("Add …", "Change …") that includes the why, and I'll approve or edit it. Never squash or force-push.
- Discovery logs and reflections are my own writing. You can fix wording and check facts; don't write them for me.
- Explain in short, simple numbered steps. Tell me plainly what's done, what's left, and when the deadline is.
