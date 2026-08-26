# Flash Words — build notes

(App renamed from "Flash Reading" to "Flash Words" in v1.5. The claude.ai Project container
itself is still named "Flash Reading" — see note at the bottom of this file.)

## Status: v1.5 built and tested (2026-08-26)

Two static files, no build step, no server-side code — works from nginx/Apache/S3+CDN:
- `index.html` — full app UI, logic, styles (self-contained except for words.js)
- `words.js` — word list data, loaded via `<script src="words.js">`

## What's implemented
- Start screen → tap-to-advance flashcard screen → end screen with results
- Gear icon opens a bottom-sheet settings panel:
  - Dictionary: radio button list
  - Number of words: slider (5–100)
  - Enable Timer: toggle switch
  - About: one-sentence app description + linked dictionary sources
- Settings persist via localStorage (key `flashReadingSettings` — NOT renamed to match the app;
  see "Naming note" below)
- Timer counts up during a batch; shown on completion screen if enabled
- Tap anywhere on the big card (or the button itself) to advance to next word
- **"IDK" button**: floating button, bottom-right of the flashcard, that speaks the
  current word aloud via the browser's built-in Web Speech API (`speechSynthesis` /
  `SpeechSynthesisUtterance`, `en-US`, rate 0.85). Tapping it does NOT advance the batch.
  Any in-flight speech is cancelled when a new word is shown or a new batch starts.
  Feature-detected: only appears if `window.speechSynthesis` exists.
- If requested word count exceeds the dictionary size, the list reshuffles and repeats to fill the batch
- Mobile-first responsive layout (tested at 390x844 viewport), no page scroll/zoom, safe-area insets handled

## Word data (10 dictionaries)
- Dolch Sight Word lists (Edward Dolch, 1936) — public domain, grouped by: Pre-K, Kindergarten,
  First Grade, Second Grade, Third Grade, Nouns, plus combined "All Dolch Words" and "Everything".
- UFLI Heart Words (94 words) — University of Florida Literacy Institute's list of "permanently
  irregular" high-frequency words. Source:
  https://ufli.education.ufl.edu/wp-content/uploads/2022/09/UFLI_Heart_Word_Printable_Cards.pdf
- UFLI Heart Words (4 Letters or Less) (39 words) — derived at load time via
  `UFLI_HEART_WORDS.filter(w => w.length <= 4)` in words.js, not a separate hardcoded list.

Fry word list (1000 words) was considered but sightwords.com's Fry page returned server errors
during research (525) — not yet added.

## About section
Non-interactive "About" block at the bottom of the Settings panel: a one-sentence app description
plus a "Dictionary sources" list linking to sightwords.com (Dolch) and ufli.education.ufl.edu
(Heart Words).

## v1.5: renamed "Flash Reading" → "Flash Words"
Updated the browser tab title, the main heading on the start screen, and the About section's
description sentence in `index.html`. Deliberately left the `flashReadingSettings` localStorage
key unchanged — renaming it would silently wipe every existing user's saved dictionary/word-count/
timer preferences back to defaults on next load, which is worse than a cosmetic internal
inconsistency. Only change that key with an explicit migration (read old key → write new key →
delete old key) if the user asks for it later.

Naming note: the claude.ai Project this work lives in is still called "Flash Reading" — the
Projects tool has no method exposed to this session to rename the project container itself, only
to read/write/delete docs inside it. Told the user; they'd need to rename it from claude.ai's
project settings UI if they want the container's name to match.

## Speech-to-text feasibility (discussed, not built)
User asked how hard it'd be to listen to the mic and auto-check if the reader said the word
correctly. Answered as a feasibility discussion, no code written. Key points raised: browser
`SpeechRecognition` (Chrome/Edge) streams audio to Google's servers rather than running on-device,
which is a privacy/offline trade-off for a kids' app; Safari/iPad (the likely primary device) has
weak/inconsistent support; single-isolated-word recognition accuracy is genuinely poor and risks
false "incorrect" flags on short sight words, which could undermine the app's confidence-building
goal; a fully on-device alternative (WASM model like whisper.cpp/Vosk) avoids the privacy issue but
is a much bigger build (multi-day, tens of MB added to page weight). Recommended, if pursued, doing
it as an opt-in experimental toggle rather than a core feature. See `claude/ai-primer.md` Don'ts
for the standing guidance to re-raise these trade-offs if this comes up again.

## Testing notes for TTS
Headless Chromium in this environment has a real (if voiceless) `speechSynthesis` implementation —
verified via Playwright by spying on the real `speak`/`cancel` methods (wrapping, not replacing,
the native object; replacing `window.speechSynthesis` outright doesn't stick since it's a
non-configurable native property). Confirmed: IDK click calls `speak` with the current word and
does not change `progressDisplay`/`wordText`; the normal advance click still works and calls
`cancel` first.

## Possible follow-ups (not yet requested)
- Add Fry 1000-word lists (by hundreds) for more granularity beyond Dolch
- Custom/user-editable word lists
- Settings toggle to show/hide the IDK button, or choose autoplay-on-advance instead (explicitly
  deferred by the user — they chose the "IDK button" design over an autoplay/always-speak mode)
- Speech-to-text answer verification, as an opt-in experimental toggle, with privacy/offline
  trade-offs disclosed up front (see above) — not requested yet, discussion only so far
- Deployment instructions/README for S3 + CloudFront setup
- Consider similar "N letters or less" filtered variants for other dictionaries if the user likes this pattern
- Rename the `flashReadingSettings` localStorage key (with a migration) if the user wants full naming consistency
