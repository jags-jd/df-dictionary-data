---
name: df-dictionary-reviews
description: Add or update Digital Foundry game reviews in the DF Dictionary app, following the owner's content rules, and publish them to the app's online content file.
---

# DF Dictionary reviews

The DF Dictionary is a personal Android app (Capacitor) that explains Digital Foundry's technical terms and summarises their game reviews. Content lives in one file, `data.json`, in the GitHub repository `jags-jd/df-dictionary-data`. The app checks that file when it opens and offers "New content is ready" when its `version` is newer.

## Which games belong where
- **Switch 2** tab: games published by Nintendo, plus original Switch games improved on Switch 2.
- **Switch 2 ports** tab: games from other publishers on Switch 2.
- **Switch** tab: games published by Nintendo on the original Switch.
- **PS5** tab: PlayStation exclusives and multiplatform games. Never add sports or military games.

## Finding the facts
1. Search for Digital Foundry's review of the game. digitalfoundry.net is usually unreachable, so use news write-ups of DF's findings (Nintendo Life, Nintendo Everything, Push Square, PSU, Wccftech and similar).
2. Only write what a source says DF found. Never fill gaps from memory. If figures are missing, say so and mark the review `"thin": true`.
3. Find DF's YouTube video for the game and record its 11-character id as `video`. Its thumbnail becomes the review photo.

## Writing the review
Each review is a JSON object:
- `game`, `system` ("Switch 2", "Switch 2 ports", "Switch" or "PS5"), `date` (YYYY-MM-DD), `platform`, `engine`
- `headline`: a short stat line, such as "1440p · 30fps · PSSR near-4K on Pro"
- `overview`: two or three plain sentences on DF's overall take
- `modes`: `[{mode, resolution, fps}]`
- `findings`: `[{cat, text, title?}]`, with `cat` one of frames, resolution, lighting, geometry, post, display, hardware, jargon
- `family`: a shared id that links the same game across consoles, for the side-by-side comparison
- `source`, plus `extraSources` for later updates

Style: longer sentences in plain English that explain what DF found and why it matters to a player. Link glossary terms as `[[label|Exact glossary term name]]` and check every linked name exists in the glossary.

## Photos (the owner's rule)
Use a YouTube thumbnail only if it has no person in it. Otherwise use the hero image from DF's review page. Thumbnails can't be checked automatically, so ask the owner to flag any that show a person and set `"thumbHasPerson": true` on that review.

## Updating an existing review
Add a new finding with a dated `title`, such as "QSSR on standard PS5 (November 2026)", at the end. Never silently rewrite old findings. If the information is the developer's claim rather than DF's test, say so in the text.

## Publishing
1. Rebuild `data.json` with a new UTC `version` timestamp.
2. Commit it to `jags-jd/df-dictionary-data` on `main` and push.
3. Wait a minute or two before telling the owner to tap "Check for new content", because GitHub can briefly serve the previous file.
4. End with a short summary of what changed and a Sources list.
