# AI Primer — Flash Words

Read this before making changes. It captures what the app is for, how it's built, and what not to break.

## What this is

A flashcard webapp to help kids practice reading words quickly. One person (adult/helper) holds the device and taps to advance; the other person (the reader, usually a kid) reads each word aloud as fast as they can. Runs in batches of a configurable number of words, optionally timed.

Two people, one screen: the tapper controls pacing, the reader just reads. Keep every UI decision oriented around that — big legible word, one obvious tap target, minimal chrome during a batch.

## Hard requirements (don't relitigate these)

- **Static site only, as TWO files (`index.html` + `words.js`), not one.** No backend, no build step, no server-side code, no database. Must run by dropping both files on nginx/Apache or in an S3 bucket behind a CDN/domain. Do not introduce anything that needs `npm run build`, a bundler, server-rendered routes, or a runtime dependency that isn't loadable as a plain `<script>`. The user explicitly does NOT want `words.js` inlined into `index.html` — see the Don'ts entry about this below; a merge was attempted once and reverted at the user's request.
- **Big tap-to-advance button/area** that cycles to the next word. This is the core interaction — never bury it behind extra taps or confirmation steps.
- **Gear icon → settings panel** with exactly these three controls:
  - **Dictionaries** — radio button list (single-select, not checkboxes/multi-select)
  - **Number of words** — slider
  - **Enable Timer** — toggle
- Settings must persist across sessions (currently via `localStorage`, key `flashReadingSettings` — this key name is a leftover from the app's original name and has NOT been renamed; see the note under Don'ts).
- Multiple word dictionaries, differentiated by word length / reading grade level, sourced from public/free lists (SightWords.com-style Dolch lists, UFLI Heart Words — see Data sources below). Don't invent word lists from memory; verify against a real source before adding one.
- Timer, when enabled, times a full batch and shows the result on the completion screen.
- **"IDK" button**: a separate, always-visible control (not the main tap-to-advance area) that speaks the current word aloud via the browser's built-in `speechSynthesis` API. Deliberately NOT wired into the main tap-to-advance flow — see Dos/Don'ts.
- **"Back" button**: a separate control that steps to the previous word in the current batch (not an exit-to-start-screen control — that was considered and explicitly not chosen). Disabled on the first word of a batch.
- Both corner buttons (IDK, Back) were deliberately sized up (~40% larger than their original size) at the user's request to reduce mis-clicks — don't shrink them back down without being asked.

## Current architecture

Two files, both required, same directory:

- `index.html` — all markup, CSS, and app logic (start screen → flashcard screen → end screen, settings overlay, batch/timer logic). Self-contained except for loading `words.js`.
- `words.js` — plain global `DICTIONARIES` array loaded via `<script src="words.js">`. Each entry: `{ id, name, words: [...] }`. `index.html` reads this global directly — no fetch, no build step, no bundler. Keep it that way; it's what makes S3-static-hosting trivial (no CORS/MIME issues from a JSON fetch on `file://` or bare S3).

State machine: `startScreen` → `flashArea` (+ `topbar`) → `endScreen`, toggled via the `.hidden` class. Settings are a modal overlay (`#settingsOverlay`) that can open from any of the three screens.

Batch building: `buildBatch()` shuffles the selected dictionary and takes `wordCount` words; if `wordCount` exceeds the dictionary size it reshuffles and repeats to fill the batch (words will repeat within a batch rather than erroring).

Card corner controls: `#backBtn` (bottom-left) and `#idkBtn` (bottom-right) are both `position: absolute` inside `#flashArea`, share a `.cardCornerBtn` class, and sit above the full-card `#wordButton` tap target without intercepting taps outside their own bounds. `backBtn` uses the native `disabled` attribute (not just a CSS class) when `currentIndex === 0`.

## Dos

- Keep it to the two files (or clearly justify adding a third — e.g. a separate audio asset). Fewer moving parts = easier static hosting. This does NOT mean merging the existing two into one — see Don'ts.
- When adding a new dictionary, verify the word list against a real, citable source (fetch the actual page/PDF) rather than generating one from memory. Note the source as a comment in `words.js` next to the list, the way the Dolch and UFLI lists are documented.
- Test changes with a real headless-browser pass (Playwright) through the full flow — start → settings change → flash through a batch → completion screen — before calling something done. Screenshot and actually look at it; don't just check for JS console errors.
- For sizing/layout changes, test at multiple viewport widths (this project has used 375/390/414/768) and check element bounding boxes programmatically, not just one screenshot — that's how the enlarged corner buttons were confirmed not to overlap even on the narrowest common phone width.
- Preserve mobile-first sizing: large tap targets, `clamp()`-based responsive word text, safe-area insets (`env(safe-area-inset-*)`), no page scroll/zoom during use.
- Keep settings changes reflected immediately in `localStorage` (no separate "save" step beyond closing the panel).
- Keep the dictionary list, word-count slider, and timer toggle as the only three settings unless the user explicitly asks for more — don't add scope on your own initiative.
- If adding speech features (TTS or speech recognition), feature-detect the relevant API and degrade invisibly (hide the control) rather than showing a broken/error state on unsupported browsers — this is what the IDK button does with `"speechSynthesis" in window`.

## Don'ts

- **Don't inline `words.js` into `index.html` to make it a single file.** This was tried once (in response to a `ReferenceError: DICTIONARIES is not defined` error) and the user stopped it mid-edit, clarifying the error was caused by a preview environment only loading one of the two files, not a real bug — the two-file structure is fine for actual deployment (nginx/Apache/S3, where both files sit in the same directory) and the user wants it kept as-is. If a similar "not defined" error comes up again, the fix is to make sure both files are deployed together, not to restructure the app.
- Don't add a backend, API calls, or any dependency that requires the page to be served by anything smarter than a static file server. Note: browser-native `SpeechRecognition` (listening/speech-to-text, as opposed to `speechSynthesis`/text-to-speech which is already in use) is NOT purely on-device in Chrome — it streams audio to Google's servers. If speech-to-text / "did they read it correctly" verification is ever requested, flag that privacy/offline trade-off to the user before building, and note that Safari/iPad (the likely primary device per the original spec) has weak/inconsistent support for it. This was discussed with the user and intentionally not built yet.
- Don't switch the settings UI away from radio buttons (dictionaries) or a slider (word count) — those were explicit requirements, not arbitrary choices.
- Don't remove or weaken the tap-anywhere-on-the-card interaction in favor of something requiring more precision (e.g. a tiny "next" button only) — the whole point is fast, low-friction advancing.
- Don't wire the IDK/speak-word button into the main tap-to-advance flow, and don't make TTS speak automatically as words are shown — the user explicitly chose a manual "IDK button" design over an autoplay/always-speak mode specifically so it doesn't give away the word before the reader attempts it.
- Don't silently change or renumber dictionary `id`s — they're what `localStorage` remembers as the user's last-selected dictionary. If a dictionary is renamed or removed, handle the case where a returning user's saved `dictionaryId` no longer exists (currently `getDictionary()` falls back to `DICTIONARIES[0]` if the id isn't found, which is fine — preserve that fallback).
- Don't fabricate word-count or word-list numbers in documentation — verify by actually loading `words.js` and counting (see testing approach below).
- Don't rename the `flashReadingSettings` localStorage key to match the app's current name — doing so would silently reset every existing user's saved settings (dictionary choice, word count, timer preference) back to defaults. Leave it as-is unless the user explicitly asks for a migration (which would need old-key-read → new-key-write-and-delete logic, not just a rename).
- Don't shrink the IDK/Back buttons back toward their original smaller size without being asked — they were deliberately enlarged twice at the user's request specifically to reduce mis-clicks.

## Data sources so far

- **Dolch Sight Words** (Edward Dolch, 1936) — public-domain, long-standing standard word list, grouped by Pre-K, Kindergarten, 1st–3rd grade, and a Nouns list, as commonly published by sightwords.com. 6 base lists + 2 combined ("All Dolch Words", "Everything").
- **UFLI Heart Words** (94 words) — University of Florida Literacy Institute's list of "permanently irregular" high-frequency words. Source: https://ufli.education.ufl.edu/wp-content/uploads/2022/09/UFLI_Heart_Word_Printable_Cards.pdf. UFLI's own page states ~90 words; our extracted list has 94 unique words with no duplicates — treat that as a minor discrepancy in UFLI's own summary text, not a data bug, unless re-verified otherwise.
- **UFLI Heart Words (4 Letters or Less)** (39 words) — derived programmatically from the full UFLI list (`.filter(w => w.length <= 4)`), not hand-curated. If asked for more "N letters or less" variants of any dictionary, prefer this derived-filter pattern over hardcoding a second word array.

## How to test changes

No test suite exists yet — verify manually each time:

1. Serve the directory locally: `python3 -m http.server 8934 --directory <path>`. In this environment, background the server with `(nohup python3 -m http.server 8934 --directory . >/tmp/server.log 2>&1 &)` in its own bash call — chaining `&` with further commands in the same compound statement has been unreliable here (spurious exit code 144).
2. Drive it with Playwright (`chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })` in this environment) through: load → open settings → change dictionary/word count/timer → close → start batch → tap through to completion → screenshot each state.
3. Actually read the screenshots — don't just check for absence of `pageerror`/console errors.
4. If you touch `words.js`, sanity-check the data itself (word counts, no duplicates) with a quick Node script rather than eyeballing a long array literal.
5. For `speechSynthesis`/`SpeechRecognition` testing: headless Chromium here has a real (if voiceless) `speechSynthesis` implementation. To verify calls without breaking the native API, wrap/spy on the existing `window.speechSynthesis.speak`/`.cancel` methods via `addInitScript` rather than replacing `window.speechSynthesis` outright (it's a non-configurable native property and reassignment silently doesn't stick) or replacing `SpeechSynthesisUtterance` (the native `speak()` will reject a non-native utterance object with a TypeError).
6. For sizing/spacing changes to the two corner buttons (or any absolutely-positioned UI), test at more than one viewport width and check `boundingBox()` overlap programmatically, not just one screenshot at one size.

## Outstanding / possible follow-ups (not yet requested by the user — don't build unprompted)

- **Fry 1000-word list** — considered as an additional dictionary source for finer grade granularity beyond Dolch. Research stalled because sightwords.com's Fry page (`https://www.sightwords.com/sight-words/fry/`) returned HTTP 525 server errors during two attempts. Worth retrying, or finding an alternate citable source, if the user asks for more granularity.
- **Custom/user-editable word lists** — not requested yet.
- **Speech-to-text "did they read it correctly" verification** — discussed with the user (feasibility question). Not built. See the Don'ts entry above for the privacy/offline/browser-support trade-offs to raise again if this comes up.
- **A separate "exit to start screen" control** — distinct from the "previous word" Back button. Considered when the Back button was designed; user explicitly chose previous-word-only.
- **Deployment instructions / README** for S3 + CloudFront (or nginx/Apache) — not yet written. The user said hosting specifics aren't Claude's concern ("don't worry about how it will be hosted"), so only write this if asked.
- **`flashReadingSettings` localStorage key** still reflects the app's original name ("Flash Reading"). Left as-is per the Don'ts note above — only touch this with an explicit migration if asked.

## Where things live

- Working files for this session were built under `/home/claude/flash-reading/` in the cloud workspace (session-local, not persistent across sessions) — note this directory name also predates the app's rename to "Flash Words" and is just a local path, not user-facing.
- Deliverables (`index.html`, `words.js`) have been sent to the user via SendUserFile each time they changed — the user's own copy on their machine/hosting is the source of truth going forward, not this project's session workspace. When resuming work, ask the user for their current files (or ask them to re-upload) rather than assuming the last-built version in a fresh session's workspace is current.
- Project doc `claude/build-notes.md` tracks build history and status per version. Update both that file and this primer when making non-trivial changes — build-notes.md is the changelog, this file (`claude/ai-primer.md`) is the standing reference; keep the "Dos/Don'ts/requirements" sections here stable and put version-specific narrative in build-notes.md instead.
- The claude.ai Project container itself is currently still named "Flash Reading" — the Projects tool available in this session has no method to rename the project entity itself (only to read/write/delete docs within it). If the user wants the Project's own name changed to match the app, they need to do that from the claude.ai project settings UI directly; mention this if it comes up.
