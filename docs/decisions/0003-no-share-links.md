# 0003 · No share links this semester

**Date.** Decided during the Nov 11 build; recorded 2026-11-29.

**Status.** Decided. Changes CP-M3 architecture §5 and §6 (the share page, `shared_clip(token)` and `clips.share_token`) and PRD FR8.

**Context.** The CP-M3 plan had a share page (`share.html?t=…`) so someone without an account could watch one clip, using a token on the clip and a `shared_clip(token)` database function. Architecture §9 already noted the catch: the app runs only on `localhost`, so a share link can be shown in a demo but can't reach anyone. Share links also aren't in any MVP story (1, 6, 7, 11).

**Decision.**
- No share page, no `share_token` column and no `shared_clip` function. `supabase/schema.sql` doesn't have them.
- Every screen needs sign-in. Signed out, every table reads as empty, and the app sends you to sign in.

**Why not the alternative.**
- Building it anyway: a link that only opens on my own laptop isn't sharing, and it adds the one access rule that lets signed-out people in, which is the riskiest rule to get wrong.
- Hosting the app so links work: out of scope this semester (decision 0001).

**What I'm giving up.** You can't send a friend one clip. They have to make an account.

**What would change my mind.** If the app gets hosted (POSTSET at postset.app is), share links are the first thing to add back, because sending a clip to friends is exactly what people did before (Story 3's evidence).
