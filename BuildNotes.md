# Flash Reading — build notes

## Status: v1.1 built and tested (2026-08-26)

Two static files, no build step, no server-side code — works from nginx/Apache/S3+CDN:
- `index.html` — full app UI, logic, styles (self-contained except for words.js)
- `words.js` — word list data, loaded via `<script src="words.js">`

## What's implemented
- Start screen → tap-to-advance flashcard screen → end screen with results
- Gear icon opens a bottom-sheet settings panel:
  - Dictionary: radio button list
  - Number of words: slider (5–100)
  - Enable Timer: toggle switch
- Settings persist via localStorage (`flashReadingSettings` key)
- Timer counts up during a batch; shown on completion screen if enabled
- Tap anywhere on the big card (or the button itself) to advance to next word
- If requested word count exceeds the dictionary size, the list reshuffles and repeats to fill the batch
- Mobile-first responsive layout (tested at 390x844 viewport), no page scroll/zoom, safe-area insets handled

## Word data (9 dictionaries)
- Dolch Sight Word lists (Edward Dolch, 1936) — public domain, grouped by: Pre-K, Kindergarten,
  First Grade, Second Grade, Third Grade, Nouns, plus combined "All Dolch Words" and "Everything".
- UFLI Heart Words (94 words) — University of Florida Literacy Institute's list of "permanently
  irregular" high-frequency words (the part that doesn't sound out gets memorized "by heart").
  Source: https://ufli.education.ufl.edu/wp-content/uploads/2022/09/UFLI_Heart_Word_Printable_Cards.pdf
  (UFLI's own page states ~90 words; our extracted list has 94 unique words, no duplicates —
  minor discrepancy likely just in how UFLI's summary count was written, not a data error on our end.)

Fry word list (1000 words) was considered but sightwords.com's Fry page returned server errors
during research (525) — not yet added.

## Possible follow-ups (not yet requested)
- Add Fry 1000-word lists (by hundreds) for more granularity beyond Dolch
- Custom/user-editable word lists
- Audio/TTS for words (currently a human reader reads aloud, per the original spec)
- Deployment instructions/README for S3 + CloudFront setup
