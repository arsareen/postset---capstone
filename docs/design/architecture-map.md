# PostSet: Architecture Map

CP-M3. MVP slice only. Each box names the requirement it serves. Explained in [../03-architecture.md](../03-architecture.md).

> **Dec 10.** The three drawings below are the CP-M3 plan, kept as drawn. The build differs in a few places: no share page or `shared_clip()` (0003), no 60-second cap or re-encoding (0004), the file uploads before `add_song` (0009), and Story 1's "No clips yet" case became an old link to a song that left the setlist (backlog, Dec 10). The map as built is [at the end](#as-built-dec-10), and architecture §12 lists every change with its decision record.

```
┌──────────────────────────────────────────────────────────────────┐
│  PHONE / LAPTOP BROWSER   static files from src/, served locally │
│                                                                  │
│  Shows list ──▶ Event page ──▶ Song page        Share page       │
│  (PRD gap)      Story 7        Stories 1, 6     FR8, no account  │
│                                                                  │
│  Upload page    60s cap · re-encode >50MB to 1080p    FR1, FR2   │
│                                                                  │
│  supabase-js  (the only dependency; carries the user's session)  │
└────────┬─────────────────────┬──────────────────────┬────────────┘
         │ sign in / session   │ queries + add_song   │ upload / signed link
         ▼                     ▼                      ▼
┌──────────────────────────────────────────────────────────────────┐
│  SUPABASE  (one free project)                                    │
│                                                                  │
│  ┌──────────────┐  ┌───────────────────────────┐  ┌────────────┐ │
│  │ Auth         │  │ Postgres                  │  │ Storage    │ │
│  │ email +      │  │ shows                     │  │ bucket     │ │
│  │ password     │  │ setlist_songs   Story 7   │  │ "clips"    │ │
│  │ FR8          │  │ clips           FR3, FR4  │  │ private,   │ │
│  │              │  │                           │  │ 50MB limit │ │
│  │              │  │ add_song()      FR2       │  │ FR1, FR7   │ │
│  │              │  │ shared_clip()   FR8       │  │            │ │
│  └──────────────┘  └───────────────────────────┘  └────────────┘ │
│                                                                  │
│  ROW-LEVEL SECURITY: checked on every query and every file       │
│  signed in → read all, write own · signed out → shared clip only │
└──────────────────────────────────────────────────────────────────┘
         ▲
         │  supabase/schema.sql: tables, policies, functions, bucket
         │  (a clean clone runs this once in a new project)
```

## Story 1 traced: "watch a song I never recorded"

```
open event  ──▶ query show, setlist_songs (by position), clips   [with session]
            ──▶ Postgres row-level security: signed in? ── no ──▶ 0 rows → sign-in
            ◀── rows: songs in order, each song's clips
tap song    ──▶ (no request) order angles by recorded_at
                0 clips → "No clips yet"     1 clip → single player
play angle  ──▶ Storage: signed link for that file (signed in?) ──▶ video plays
```

## Upload traced

```
pick show, pick or type song, pick file
  ──▶ (browser) >60s? refuse · >50MB? re-encode to 1080p
  ──▶ add_song(show, title)            → song id (new, or the existing match)
  ──▶ Storage: clips/<my id>/<uuid>    → rule: own folder, ≤ 50MB
  ──▶ insert clips row                 → rule: uploaded_by = me
        insert fails? ──▶ delete the uploaded file
```

## As built (Dec 10)

```
┌──────────────────────────────────────────────────────────────────┐
│  BROWSER   src/, served by scripts/serve.py      every page:     │
│                                                  sign-in first   │
│  Shows ──▶ Event page ──▶ Song page     Search      Profile      │
│            Story 7        Stories 1, 6  Story 9     Story 10     │
│  Upload / Retag  Story 11 · 50 MB limit, no re-encode (0004)     │
│                                                                  │
│  clips-store.js: the only code that reads or writes data (0009)  │
│  signin.js, supabase-client.js: sign-in only (db.auth)           │
│  supabase-js 2.45.4 from a CDN                                   │
└────────┬─────────────────────┬──────────────────────┬────────────┘
         │ sign in / session   │ queries + add_song   │ upload / signed link
         ▼                     ▼                      ▼
┌──────────────────────────────────────────────────────────────────┐
│  SUPABASE  (one free project; the grader uses mine, 0008)        │
│                                                                  │
│  Auth           Postgres                          Storage        │
│  email +        shows (3, from schema.sql, 0005)  bucket "clips" │
│  password       setlist_songs                     private, 50MB  │
│                 clips                             video + jpeg   │
│                 add_song(), song_key()   0002, 0007              │
│                 trigger: last clip leaves → song leaves (0007)   │
│                                                                  │
│  ROW-LEVEL SECURITY + a GRANT on each table (0009)               │
│  signed in → read all, change only your own · signed out → none  │
└──────────────────────────────────────────────────────────────────┘
```

Upload as built: file and still frame to `clips/<my id>/…` ──▶ `add_song(show, title)` ──▶ insert the clip row. If either later step fails, the files are removed. Known gap: a song `add_song` just created stays if the row insert fails (0009).
