# 0004 · A 50 MB limit instead of a 60-second cap and in-browser compression

**Date.** Decided during the Nov 11 build; recorded 2026-11-29.

**Status.** Decided. Changes CP-M3 architecture §8, step 2, and the clip-length requirement in §11.

**Context.** The CP-M3 plan was to refuse clips over 60 seconds and to re-encode anything over 50 MB down to 1080p in the browser, so a minute of 4K would still fit the free Storage bucket's 50 MB limit.

**Decision.**
- The only limit is the bucket's 50 MB. A bigger file is turned down before uploading, with "That video is over 50 MB. Trim it or pick a shorter clip."
- No length cap and no compression in the browser.

**Why not the alternative.**
- Compressing in the browser: slow on a phone, and it depends on which video formats each phone's browser can encode. It's the part most likely to fail at a show, on a phone, with a weak signal.
- A 60-second cap on top of the size limit: the 50 MB limit already keeps clips short, so a second rule would only add another way to be refused.

**What I'm giving up.** A long clip or a 4K clip has to be trimmed on the phone before uploading. My own iPhone clips were all under 50 MB, but a long 4K one wouldn't be.

**What would change my mind.** If testers keep hitting the 50 MB limit, the fix is a paid plan or a video host with a bigger limit (decision 0001), not compression on the phone.
