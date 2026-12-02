# DF Dictionary

A personal Android app (built with Capacitor) that explains the technical terms Digital Foundry (DF) uses and summarises DF's game reviews in plain English. It is a personal project and is not published.

## How the pieces fit
- `data.json`: all content. It holds every glossary term, every review, and a `version` timestamp. **This is the single source of truth for content.**
- `app/shell.html`: the app's design and code (HTML, CSS and JavaScript in one file). It has four slots that `build.js` fills: `__glossary__`, `__reviews__`, `__dataversion__` and `__dataurl__`.
- `app/fonts/`: the fonts the app carries so it works offline.
- `build.js`: checks `data.json` and builds the app page (`index.html` plus `fonts/`). It needs no packages.
- The Capacitor Android project lives in a separate folder next to this repository: `Documents\ClaudeProjects\DF Dictionary\df-dictionary-app`. `build.js` writes straight into its `www` folder when that folder exists.

## Content updates without rebuilding
The installed app downloads `data.json` from GitHub (raw.githubusercontent.com, `main` branch) when it opens. If the file's `version` is newer than the app's own content, the app shows "New content is ready".
- **Content change** (terms or reviews): edit `data.json`, run `node build.js --bump`, then commit and push. Nothing needs rebuilding in Android Studio.
- **Design or code change** (`app/shell.html`): run `node build.js`, then in the `df-dictionary-app` folder run `npx cap sync` and press Run in Android Studio with the phone plugged in.
- GitHub can serve the previous `data.json` for a minute or two after a push.

## Content rules (the owner's)
- **Switch 2** tab: games published by Nintendo, plus original Switch games improved on Switch 2.
- **Switch 2 ports** tab: games from other publishers on Switch 2.
- **Switch** tab: games published by Nintendo, on the original Switch.
- **PS5** tab: PlayStation exclusives and multiplatform games. **Never add sports or military games.**
- Only write what a source says DF found. Never fill gaps from memory. Mark reviews with missing figures `"thin": true`.
- Style: longer plain-English sentences that explain what DF found and why it matters to a player. Link glossary terms as `[[label|Exact glossary term name]]`.
- Updates to an existing review go in a new finding with a dated `title`, for example "QSSR on standard PS5 (November 2026)", plus the source URL in `extraSources`. If it's the developer's claim rather than DF's test, say so.
- Photos: a review's `video` (DF's YouTube video id) supplies its thumbnail. Only use thumbnails with no person in them; set `"thumbHasPerson": true` on any the owner flags.
- digitalfoundry.net is often unreachable for web fetches, so work from news write-ups of DF's findings and cite them.
- The detailed procedure is in the `df-dictionary-reviews` skill (`.claude/skills/`).

## Review fields
`game`, `system` ("Switch 2" | "Switch 2 ports" | "Switch" | "PS5"), `date` (YYYY-MM-DD), `platform`, `engine`, `reviewer`, `headline`, `overview`, `modes` [{mode, resolution, fps}], `findings` [{cat, text, title?}] with `cat` one of frames, resolution, lighting, geometry, post, display, hardware, jargon. Optional: `video`, `family` (shared id linking the same game on two consoles), `thin`, `thumbHasPerson`, `source`, `extraSources`.

## Glossary term shape
`["Name", "One-line meaning", "What DF is judging", "Deeper explanation"]`, grouped into categories with `id`, `name`, `intro` and `terms`.

## Always
- Run `node build.js --check` before committing; it catches broken glossary links, bad categories and duplicates.
- A weekly scheduled task (Mondays 9:37 Manila time) also adds new reviews by pushing `data.json`, so pull before editing.
