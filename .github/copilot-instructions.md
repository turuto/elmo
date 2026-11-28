# Project instructions

## What this project is

ELMO is a static subject-based practice site. Its active subject, Lengua, has five independent exercises:

- `adjetivos/` — adjective forms and degrees
- `palabras-invariables/` — invariable word categories
- `sustantivos/` — nouns
- `determinantes/` — determiners
- `homonimos/` — homophones and commonly confused words

## Architecture and conventions

- The site uses plain HTML, CSS, and browser JavaScript. There is no package manager, build step, or framework.
- Each exercise directory contains its own `index.html`, `styles.css`, `datos.js`, and `app.js`. Keep exercise-specific behavior and styles in that directory.
- Each exercise page loads `datos.js` before `app.js`. The data file exposes its data on `window` (for example, `ADJ_FRASES`, `FRASES_RAW`, `SUST_NOMBRES`, or `DET_FRASES`); preserve the names and data shapes expected by the corresponding app.
  - `determinantes/datos.js` writes sentences as `[palabra]{CÓDIGO}` (optional `{CÓDIGO|nota}`); every determiner in a sentence must be tagged or the answer check marks it wrong. Its «hueco/concordancia» mode relies on the `FAMILIAS` and `AMBIGUOS` lists in `app.js`, so avoid sentences where a tagged determiner has no following noun or the noun's gender is ambiguous. `DET_NUMERALES` feeds the «escribe el numeral» mode.
- Data files may also declare top-level `const`s (for example the shared notes in `palabras-invariables/datos.js`) that `app.js` reads as globals; the exercises share no code with each other, so a change in one never needs to be mirrored in another unless it is a shared convention.
- The root `index.html` is the subject selector; `lengua/index.html` lists the Lengua exercises. Exercise pages link back to the Lengua catalog, which links back to the subject selector. Keep these routes and their relative links in sync.
- In `lengua/index.html`, order the exercise cards from newest to oldest so new exercises appear first and completed ones sit at the bottom.
- Only Lengua is currently available. Show unavailable subjects as clearly labeled, visually muted native disabled controls rather than active links.
- Subject colors are Social red, Naturales green, Lingua Galega purple, Inglés orange, Matemáticas blue, and Lengua yellow. Keep each subject's main theme recognizable; exercise cards within a subject may use distinct colors.
- User-facing content is in Spanish. Preserve the existing Spanish terminology, tone, and spelling.
- Exercise progress and records are stored in browser `localStorage`; preserve existing keys when changing persistence behavior.
  - Key prefixes: `pi_` (palabras-invariables), `adj_` (adjetivos), `sust_` (sustantivos), `det_` (determinantes), `hom_` (homonimos). Each exercise stores `<prefix>hist` (stats object) and `<prefix>record_<tema>_<rondas>` (best score).
  - `lengua/index.html` reads `pi_hist`, `adj_hist`, `sust_hist`, `det_hist`, and `hom_hist` to render each card's progress summary, so changing the shape of any `hist` value requires updating the catalog too.
  - Storage access is always wrapped in `try/catch` (it can be unavailable); keep that pattern.
- Keep usage data local to the browser. Do not add cookies, analytics, accounts, or remote transmission of usage data without an explicit decision. Existing pages load fonts from Google Fonts.
- Keep the UI responsive and maintain the existing keyboard-accessible native HTML controls.

## Validation

- There are no configured build, lint, or test commands.
- For JavaScript changes, check syntax with `node --check path/to/file.js`.
- Serve locally with `python3 -m http.server 8000` from the repository root, then open `http://localhost:8000/`. Opening files via `file://` breaks the relative links between levels.
- For UI changes, serve the repository root with a local static HTTP server and check the affected page at desktop and mobile widths, including keyboard navigation and horizontal overflow. The pages rely on relative asset paths.

## Planning docs

- `tasks/plan.md` and `tasks/todo.md` (in Spanish) record the plan and task checklist for the subject-selector work; they are history, not configuration. Update them only when continuing that planned work.
