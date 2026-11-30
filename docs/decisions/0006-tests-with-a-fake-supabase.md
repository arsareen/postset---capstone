# 0006 · Tests run in Chrome against a fake Supabase, with no packages

**Date.** 2026-11-16 (D11); recorded 2026-11-29.

**Status.** Decided. CP-M3 had no testing plan; this adds one.

**Context.** My D08 test read the old browser storage, so after the move to Supabase it was checking an app that no longer existed and couldn't fail on anything real (D11 log). I needed tests that open the real screens, that a classmate or my instructor can run from a fresh clone with one command, and that never touch my live Supabase data.

**Decision.**
- `node tests/run.mjs` serves `src/`, opens Google Chrome headless, and drives it through Chrome's own DevTools protocol, using Node's built-in WebSocket (Node 22+).
- When a page asks the CDN for the Supabase library, it gets `tests/fake-supabase.js` instead. That's a small in-browser database that copies the rules in `supabase/schema.sql` the screens rely on: song-title matching and the ID tag, owner-only changes, removing a song when its last clip leaves, and empty results when signed out.
- Each test starts with a fresh browser and its own made-up data. A failing test saves a screenshot.

**Why not the alternative.**
- Playwright, Jest or another npm package: CLAUDE.md says no dependencies without a reason, and the app has no install step at all. A test tool shouldn't be the one thing that needs `npm install`.
- Testing against my real Supabase project: tests would create and delete real clips, need my keys, and fail whenever the free project is paused.
- A second Supabase project just for tests: every grader would need one too, which makes the suite harder to run than the app.

**What I'm giving up.** The fake copies the database's rules; it isn't the database. A passing test proves the screens follow the rules, not that Supabase enforces them. Those are checked by hand, not by this suite (`docs/test-plan.md`, "What I chose not to cover").

**What would change my mind.** If a database rule changes and the fake drifts from it. Then the rules need their own tests against a real test project.
