# postset - capstone

PostSet: a shared clip library for festival and concert crowds, sorted by song. IST300 capstone.

Sign in, upload a clip you filmed and tag it to a song, then open any song at a show and watch every angle people uploaded.

**Stack:** plain HTML, CSS and JavaScript, and Supabase for sign-in, the database and video storage. There's no framework and nothing to install with a package manager. The Supabase client library loads from a CDN, pinned to version 2.45.4. Why: [docs/decisions/0001-stack.md](docs/decisions/0001-stack.md).

## Run it

**What a machine needs**
- Python 3, to serve the files. Check with `python3 --version`.
- Node.js 18 or newer, to write the config file and run the tests. Check with `node --version`.
- Google Chrome, for the tests.
- A free Supabase project (supabase.com).

**1. Get the code**
```
git clone https://github.com/arsareen/postset---capstone.git
cd postset---capstone
```

**2. Set up the database (once per Supabase project)**
1. In the Supabase dashboard, open your project → **SQL Editor** → **New query**.
2. Paste all of `supabase/schema.sql` and press **Run**. It's safe to run again.
3. **Table Editor**: `shows` should list three shows (ANOTR twice, and Luke Dean & Max Dean). `setlist_songs` starts empty: each show's setlist grows as clips are tagged.
4. **Authentication → Sign In / Providers → Email**: turn **Confirm email** off, so a new account can sign in straight away. If you leave it on, set **Authentication → URL Configuration → Site URL** to `http://localhost:8000`, so the confirmation link comes back to the app.

**3. Add your keys**
```
cp .env.example .env
```
Open `.env` (on a Mac: `open -e .env`) and replace both placeholders. Both values are in the Supabase dashboard under **Project Settings → Data API** and **Project Settings → API Keys**, or behind the **Connect** button at the top.

| Variable | Use | Not this |
|---|---|---|
| `SUPABASE_URL` | The **Project URL**: `https://` + your project ID + `.supabase.co`, with nothing after it | The dashboard address in your browser, or a URL ending in `/rest/v1/` |
| `SUPABASE_ANON_KEY` | The **Publishable** key (`sb_publishable_…`), or under Legacy API keys the **anon public** key | The **Secret** key (`sb_secret_…`) or **service_role** key: it skips every access rule |

`.env` should end up as two lines, with no quotes or spaces:
```
SUPABASE_URL=https://abcdefghijklmnopqrst.supabase.co
SUPABASE_ANON_KEY=sb_publishable_...
```
Save it, then run:
```
node scripts/write-config.mjs
```
It should print `Wrote src/config.js`; if a value is the wrong kind, it says which and what to use instead. `src/config.js` is what the browser reads. `.env` and `src/config.js` are both gitignored, so check `git status` never lists them.

**4. Start the app**
```
python3 scripts/serve.py
```
Open **http://localhost:8000**. Leave that terminal open while you use the app; Ctrl+C stops it. (This is Python's built-in file server, set to stop the browser from showing old copies of pages after a change.)

**5. Try it**
1. Choose **Create an account**, then enter an email and a password of at least 6 characters.
2. Tap **+** in the tab bar. Choose **From your camera roll** and pick a video under 50 MB, pick the show, then **Next: tag it**. Pick a song (or type a new one, or **Don't know it yet**) and press **Upload clip**.
3. Press **Watch it**: your clip plays on that song's page. Sign out (Profile tab), create a second account, and upload another clip of the same song. Both angles now show on that song for either account.

**If something's wrong**
- *"PostSet can't reach its database"*: you skipped step 3 (`node scripts/write-config.mjs`).
- *A screen looks like an old version*: reload with Cmd+Shift+R (Ctrl+Shift+R on Windows).
- *"No shows yet"*: you skipped step 2, or ran it in a different Supabase project from the one in `.env`.
- *"Confirm your email first"*: turn off Confirm email (step 2.4), or open the link in the email.
- Nothing loads after a week of not using it: Supabase pauses free projects. Open the dashboard and restore the project.

## Run the tests

```
node tests/run.mjs
```

You need Node 22 or newer and Google Chrome. There's nothing to install, and you don't need `.env` or a Supabase project: the tests replace Supabase with a fake (`tests/fake-supabase.js`) that keeps a small database in the browser and follows the same rules as `supabase/schema.sql`. Each test starts with an empty database and a fresh browser.

- `node tests/run.mjs upload` runs only the tests whose name contains "upload".
- `SHOW=1 node tests/run.mjs` opens a visible Chrome window so you can watch.
- A failing test saves a screenshot to `tests/screenshots/`.

Tests live in `tests/*.test.mjs`, one file per story plus the full upload loop. `docs/test-plan.md` lists each acceptance criterion beside the test that covers it, and what the tests don't cover.

## What's in here

- `src/`: the app. Every screen needs sign-in (`signin.html`).
  - `index.html` Shows · `event.html` one show's setlist · `song.html` every angle of a song · `add.html` add or retag a clip · `search.html` · `profile.html`
  - `clips-store.js`: the only code that reads or writes the database. `app.js`: helpers every screen shares.
- `supabase/schema.sql`: tables, access rules, the `add_song` function and the video bucket.
- `tests/`: `run.mjs` (the test runner), `fake-supabase.js`, `fixtures/` (a 2-second video and a still), and the `*.test.mjs` files.
- `scripts/`: `write-config.mjs` (`.env` → `src/config.js`) and `serve.py` (local server).
- `docs/design/prototype/`: the Lab 4 clickable prototype these screens were built from, with its sample data.
- `docs/`: concept brief, PRD, architecture, backlog, decisions, and Discovery logs.
