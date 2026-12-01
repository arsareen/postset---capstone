# 0008 · The grader uses my live Supabase project, so my real clips are there

**Date.** 2026-12-01, after the D12 run.

**Status.** Decided. Changes architecture §6 ("a clean clone needs a new Supabase project") and README "How to run it" steps 3 and 4. Adds to decision 0001: the app still runs locally.

**Context.** In D12 my partner followed the README exactly: a fresh clone and their own new Supabase project. After the table-access fix (953fcf0) every screen loaded, but the app was empty: my three shows with no songs and none of my clips. The whole point of PostSet is opening a song and watching the angles other people filmed. An empty database can't show that unless the grader uploads clips from two accounts first, and they'd still never see a real show.

**Decision.**
- For grading, my Blackboard submission gives my Supabase Project URL and publishable key. The grader puts them in `.env` and skips README step 3 (setting up a database). They make their own account in the app and see my real shows and every clip I uploaded.
- The values never go in the repo. `.env.example` keeps its placeholders, and `.env` stays gitignored.
- Step 3 (your own project and `schema.sql`) stays in the README for anyone else, and it works on a brand-new project since 953fcf0.

**Why it's safe.** The publishable key is meant to be in the browser: every page already sends it. What it can do is decided by the access rules in `supabase/schema.sql`: signed in, you can watch every clip and change only your own; signed out, you get nothing. The secret key is never shared.

**Why not the alternative.**
- The grader makes their own project, as the README said before: it runs, but it's empty, so the main feature can't be seen without staging uploads.
- Sample videos in the repo plus a script that loads them: video files make the repo big, the script would need the secret key or a scripted sign-in, and it would be sample data, not real shows.
- The values written into the repo: the rubric wants `.env.example` with no values, and a key committed to git can't be taken back.
- Hosting the app: out of scope this semester (0001), and the grader runs it from the README either way.

**What I'm giving up.** The grader's account and anything they upload go into my real data. The app only works for them while my free project is awake: Supabase pauses it after about a week without use, so I have to open it every few days until grades are in. And if I ever change the key, the values in my submission stop working.

**What would change my mind.** My instructor asking graders to use their own project, or the app getting hosted (like POSTSET at postset.app), where everyone uses the same database anyway.
