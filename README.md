# postset - capstone

PostSet: a shared clip library for festival and concert crowds, sorted by song. IST300 capstone.

Sign in, upload a clip you filmed and tag it to a song, then open any song at a show and watch every angle people uploaded.

**Stack:** plain HTML, CSS and JavaScript, and Supabase for sign-in, the database and video storage. There's no framework and nothing to install with a package manager. The Supabase client library loads from a CDN, pinned to version 2.45.4. Why: [docs/decisions/0001-stack.md](docs/decisions/0001-stack.md).

## How to run it

**What it is.** PostSet is for people who go to concerts and festivals: everyone uploads the songs they filmed, tagged to the song, so anyone who was there can open a song and watch every angle, including songs they never filmed themselves.

### 1. You need
- Python 3.7 or newer, to serve the app. Check with `python3 --version` (on Windows: `python --version` or `py --version`).
- Node.js 22 or newer, to write the config file and run the tests. Check with `node --version`.
- Google Chrome (the tests drive it; the app also works in Safari and Firefox).
- A free Supabase account (supabase.com) with one new, empty project. **Grading?** You don't need one: see step 3.

### 2. Get the code and install

The commands below are for a Mac or Linux terminal. On Windows, use PowerShell; each step says what to type differently.
```
git clone https://github.com/arsareen/postset---capstone.git
cd postset---capstone
```
There's no install step: no `npm install`, no packages. The app is plain HTML, CSS and JavaScript, and the Supabase library loads from a CDN.

### 3. Set up the database (once per Supabase project)

**Grading? Skip this step.** My Blackboard submission has the two values for my own Supabase project, which already has the database, my three real shows and the clips I filmed. Use them in step 4. (They're not in this repo on purpose; why: [docs/decisions/0008-grader-uses-my-live-project.md](docs/decisions/0008-grader-uses-my-live-project.md).)

Everyone else, set up your own project:
1. In the Supabase dashboard, open your project → **SQL Editor** → **New query**.
2. Paste all of `supabase/schema.sql` and press **Run**. It's safe to run again.
3. **Table Editor**: `shows` should list three shows (ANOTR twice, and Luke Dean & Max Dean). `setlist_songs` starts empty: each show's setlist grows as clips are tagged.
4. **Authentication → Sign In / Providers → Email**: turn **Confirm email** off, so a new account can sign in straight away. If you leave it on, set **Authentication → URL Configuration → Site URL** to `http://localhost:8000`, so the confirmation link comes back to the app.

### 4. Secrets
```
cp .env.example .env
```
(Windows: the same in PowerShell, or `copy .env.example .env` in Command Prompt.)

Open `.env` (on a Mac: `open -e .env`; on Windows: `notepad .env`) and replace both placeholders. **Grading:** use the two values from my Blackboard submission. With your own project, both values are in the Supabase dashboard under **Project Settings → Data API** and **Project Settings → API Keys**, or behind the **Connect** button at the top.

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

### 5. Start it
```
python3 scripts/serve.py
```
On Windows: `python scripts/serve.py` (or `py scripts/serve.py`).

Open **http://localhost:8000**. Leave that terminal open while you use the app; Ctrl+C stops it. If port 8000 is already in use, add another port number, for example `python3 scripts/serve.py 8001`, and open http://localhost:8001 instead. (This is Python's built-in file server, set to stop the browser from showing old copies of pages after a change.)

### 6. Try it
- **Grading (my project):** you'll see my real shows and clips. After step 1 below, open a show from the **Shows** tab, then any song, to watch every angle uploaded to it.
- **Your own project:** the three shows come from step 3; songs and clips start empty, and you add them by uploading.
1. On the sign-in page choose **Create an account**: any email and a password of at least 6 characters. Confirm email is off on my project, so no real inbox is needed and you're signed in straight away (on your own project, see step 3.4). That's your test account.
2. Tap **+** in the tab bar → **From your camera roll** → pick a video under 50 MB. No video handy? Use the 2-second sample in this repo, `tests/fixtures/clip.mp4`. Pick the show, then **Next: tag it**. Then do one of these, and press **Upload clip**:
   - tap a song already on the setlist;
   - or type a new song's name (anything not on the list, like "Grader test song") and tap **Use it** next to it. Typing alone doesn't pick it;
   - or tap **Don't know it yet**.
3. Press **Watch it**: your clip plays on that song's page.
4. To see several angles: sign out (Profile tab), create a second account, and upload another clip to the same song. Both angles now show on that song, for either account. Open the show from the **Shows** tab to see its setlist.

### If something's wrong
- *"PostSet can't reach its database"*: you skipped step 4 (`node scripts/write-config.mjs`).
- *A screen looks like an old version*: reload with Cmd+Shift+R (Ctrl+Shift+R on Windows).
- *"No shows yet"*: you skipped step 3, or ran it in a different Supabase project from the one in `.env`.
- *"Confirm your email first"*: turn off Confirm email (step 3.4), or open the link in the email.
- Nothing loads after a week of not using it: Supabase pauses free projects. Open the dashboard and restore the project.

### 7. Run the tests
```
node tests/run.mjs
```

There's nothing more to install, and you don't need `.env` or a Supabase project: the tests replace Supabase with a fake (`tests/fake-supabase.js`) that keeps a small database in the browser and follows the same rules as `supabase/schema.sql`. Each test starts with an empty database and a fresh browser.

- `node tests/run.mjs upload` runs only the tests whose name contains "upload".
- `SHOW=1 node tests/run.mjs` opens a visible Chrome window so you can watch. (Windows PowerShell: `$env:SHOW=1; node tests/run.mjs`.)
- The tests look for Chrome in its usual place on a Mac, Windows or Linux. If they say Chrome wasn't found, give its path: `CHROME="/path/to/chrome" node tests/run.mjs` (PowerShell: `$env:CHROME="C:\path\to\chrome.exe"; node tests/run.mjs`).
- A failing test saves a screenshot to `tests/screenshots/`.

Tests live in `tests/*.test.mjs`: one file each for Stories 1, 6 and 7, the full upload loop (Story 11 and the access rules), accounts with retag and search (Story 9), Profile (Story 10), and a smoke test. `docs/test-plan.md` lists each acceptance criterion beside the test that covers it, and what the tests don't cover.

## What's in here

- `src/`: the app. Every screen needs sign-in (`signin.html`).
  - `index.html` Shows · `event.html` one show's setlist · `song.html` every angle of a song · `add.html` add or retag a clip · `search.html` · `profile.html` · `clips.html` only sends you to Shows, so links in the D08 and D09 notes (`docs/features/`) still work
  - `clips-store.js`: the only code that reads or writes the database (sign-in, in `signin.js` and `supabase-client.js`, is the one exception). `app.js`: helpers every screen shares.
- `supabase/schema.sql`: tables, access rules, the `add_song` function, the trigger that removes a song with no clips, the table grants, the video bucket and the three shows.
- `tests/`: `run.mjs` (the test runner), `fake-supabase.js`, `fixtures/` (a 2-second video and a still), and the `*.test.mjs` files.
- `scripts/`: `write-config.mjs` (`.env` → `src/config.js`) and `serve.py` (local server).
- `docs/design/prototype/`: the Lab 4 clickable prototype these screens were built from, with its sample data.
- `docs/`: concept brief, PRD, architecture, backlog, decisions, and Discovery logs.
