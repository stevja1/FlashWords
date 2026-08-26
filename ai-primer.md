# AI Primer — Flash Reading

Read this before making changes. It captures what the app is for, how it's built, and what not to break.

## What this is

A flashcard webapp to help kids practice reading words quickly. One person (adult/helper) holds the device and taps to advance; the other person (the reader, usually a kid) reads each word aloud as fast as they can. Runs in batches of a configurable number of words, optionally timed.

Two people, one screen: the tapper controls pacing, the reader just reads. Keep every UI decision oriented around that — big legible word, one obvious tap target, minimal chrome during a batch.

## Hard requirements (don't relitigate these)

- **Static site only.** No backend, no build step, no server-side code, no database. Must run by dropping files on nginx/Apache or in an S3 bucket behind a CDN/domain. Do not introduce anything that needs `npm run build`, a bundler, server-rendered routes, or a runtime dependency that isn't loadable as a plain `<script>`.
- **Big tap-to-advance button/area** that cycles to the next word. This is the core interaction — never bury it behind extra taps or confirmation steps.
- **Gear icon → settings panel** with exactly these three controls:
  - **Dictionaries** — radio button list (single-select, not checkboxes/multi-select)
  - **Number of words** — slider
  - **Enable Timer** — toggle
- Settings must persist across sessions (currently via `localStorage`, key `flashReadingSettings`).
- Multiple word dictionaries, differentiated by word length / reading grade level, sourced from public/free lists (SightWords.com-style Dolch lists, UFLI Heart Words — see Data sources below). Don't invent word lists from memory; verify against a real source before adding one.
- Timer, when enabled, times a full batch and shows the result on the completion screen.

## Current architecture

Two files, both required, same directory:

- `index.html` — all markup, CSS, and app logic (start screen → flashcard screen → end screen, settings overlay, batch/timer logic). Self-contained except for loading `words.js`.
- `words.js` — plain global `DICTIONARIES` array loaded via `<script src="words.js">`. Each entry: `{ id, name, words: [...] }`. `index.html` reads this global directly — no fetch, no build step, no bundler. Keep it that way; it's what makes S3-static-hosting trivial (no CORS/MIME issues from a JSON fetch on `file://` or bare S3).

State machine: `startScreen` → `flashArea` (+ `topbar`) → `endScreen`, toggled via the `.hidden` class. Settings are a modal overlay (`#settingsOverlay`) that can open from any of the three screens.

Batch building: `buildBatch()` shuffles the selected dictionary and takes `wordCount` words; if `wordCount` exceeds the dictionary size it reshuffles and repeats to fill the batch (words will repeat within a batch rather than erroring).

## Dos

- Keep it to the two files (or clearly justify adding a third — e.g. a separate audio asset). Fewer moving parts = easier static hosting.
- When adding a new dictionary, verify the word list against a real, citable source (fetch the actual page/PDF) rather than generating one from memory. Note the source as a comment in `words.js` next to the list, the way the Dolch and UFLI lists are documented.
- Test changes with a real headless-browser pass (Playwright) through the full flow — start → settings change → flash through a batch → completion screen — before calling something done. Screenshot and actually look at it; don't just check for JS console errors.
- Preserve mobile-first sizing: large tap targets, `clamp()`-based responsive word text, safe-area insets (`env(safe-area-inset-*)`), no page scroll/zoom during use.
- Keep settings changes reflected immediately in `localStorage` (no separate "save" step beyond closing the panel).
- Keep the dictionary list, word-count slider, and timer toggle as the only three settings unless the user explicitly asks for more — don't add scope on your own initiative.

## Don'ts

- Don't add a backend, API calls, or any dependency that requires the page to be served by anything smarter than a static file server.
- Don't switch the settings UI away from radio buttons (dictionaries) or a slider (word count) — those were explicit requirements, not arbitrary choices.
- Don't remove or weaken the tap-anywhere-on-the-card interaction in favor of something requiring more precision (e.g. a tiny "next" button only) — the whole point is fast, low-friction advancing.
- Don't silently change or renumber dictionary `id`s — they're what `localStorage` remembers as the user's last-selected dictionary. If a dictionary is renamed or removed, handle the case where a returning user's saved `dictionaryId` no longer exists (currently `getDictionary()` falls back to `DICTIONARIES[0]` if the id isn't found, which is fine — preserve that fallback).
- Don't fabricate word-count or word-list numbers in documentation — verify by actually loading `words.js` and counting (see testing approach below).

## Data sources so far

- **Dolch Sight Words** (Edward Dolch, 1936) — public-domain, long-standing standard word list, grouped by Pre-K, Kindergarten, 1st–3rd grade, and a Nouns list, as commonly published by sightwords.com. 6 base lists + 2 combined ("All Dolch Words", "Everything").
- **UFLI Heart Words** (94 words) — University of Florida Literacy Institute's list of "permanently irregular" high-frequency words. Source: https://ufli.education.ufl.edu/wp-content/uploads/2022/09/UFLI_Heart_Word_Printable_Cards.pdf. UFLI's own page states ~90 words; our extracted list has 94 unique words with no duplicates — treat that as a minor discrepancy in UFLI's own summary text, not a data bug, unless re-verified otherwise.

## How to test changes

No test suite exists yet — verify manually each time:

1. Serve the directory locally: `python3 -m http.server 8934 --directory <path>`.
2. Drive it with Playwright (`chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })` in this environment) through: load → open settings → change dictionary/word count/timer → close → start batch → tap through to completion → screenshot each state.
3. Actually read the screenshots — don't just check for absence of `pageerror`/console errors.
4. If you touch `words.js`, sanity-check the data itself (word counts, no duplicates) with a quick Node script rather than eyeballing a long array literal.

## Outstanding / possible follow-ups (not yet requested by the user — don't build unprompted)

- **Fry 1000-word list** — considered as an additional dictionary source for finer grade granularity beyond Dolch. Research stalled because sightwords.com's Fry page (`https://www.sightwords.com/sight-words/fry/`) returned HTTP 525 server errors during two attempts. Worth retrying, or finding an alternate citable source, if the user asks for more granularity.
- **Custom/user-editable word lists** — not requested yet.
- **Audio/TTS for words** — explicitly not part of the design; a human reader reads aloud per the original spec. Don't add TTS unless asked.
- **Deployment instructions / README** for S3 + CloudFront (or nginx/Apache) — not yet written. The user said hosting specifics aren't Claude's concern ("don't worry about how it will be hosted"), so only write this if asked.

## Where things live

- Working files for this session were built under `/home/claude/flash-reading/` in the cloud workspace (session-local, not persistent across sessions).
- Deliverables (`index.html`, `words.js`) have been sent to the user via SendUserFile each time they changed — the user's own copy on their machine/hosting is the source of truth going forward, not this project's session workspace. When resuming work, ask the user for their current files (or ask them to re-upload) rather than assuming the last-built version in a fresh session's workspace is current.
- Project doc `claude/build-notes.md` tracks build history and status per version. Update both that file and this primer when making non-trivial changes — build-notes.md is the changelog, this file (`claude/ai-primer.md`) is the standing reference; keep the "Dos/Don'ts/requirements" sections here stable and put version-specific narrative in build-notes.md instead.
