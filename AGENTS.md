# Project instructions

Shared instructions for all coding agents (Claude Code, GitHub Copilot, etc.). `CLAUDE.md` and `.github/copilot-instructions.md` point here; edit this file only.

## What this project is

ELMO is a static subject-based practice site. Its active subject, Lengua, has six independent exercises, each in its own folder inside the subject folder (`lengua/<exercise>/`):

- `lengua/adjetivos/` — adjective forms and degrees
- `lengua/palabras-invariables/` — invariable word categories
- `lengua/sustantivos/` — nouns
- `lengua/determinantes/` — determiners
- `lengua/homonimos/` — homophones and commonly confused words
- `lengua/examen/` — exam simulator (b/v, commonly confused words, determiners); it holds copies of the data from `homonimos` and `determinantes`, graded only on submit, and stores marks in `exa_notas`
- `lengua/examen2/` — variant of the exam simulator where the homophone questions use a dashed blank plus choice boxes instead of circling options; not linked from the catalog yet; stores marks in `exa2_notas`

Lingua Galega is also active, with two exercises, written in Galician. `galego/verbos/` — the verbs ser, estar and ir in three tenses only: presente, pasado (the imperfect forms era/estaba/ía; the pretérito perfecto is deliberately not taught) and futuro; modes: complete the sentence, conjugation table by person, direct question («cal é o pasado da 1.ª persoa do plural do verbo ser?»), ser-or-estar, past/present/future from a sentence, which tense a bare form is, and boxes where the three forms of one person are sorted into presente / pasado / futuro. Sentences in `VER_FRASES` and `VER_SERESTAR` only carry verb, tense (`PRE`, `IMP`, `FUT`) and person, and the form comes from the `FORMAS` table in `app.js`. `galego/oraciones/` — sentence types (enunciativa, interrogativa, exclamativa, imperativa, dubitativa, desiderativa) plus afirmativa/negativa, with four modes (classify, sort into boxes, order words and sign, affirmative/negative). Its data is `ORA_FRASES` (`[frase, TIPO, A|N, nota]`) and `ORA_ORDEN`. Galician has no opening `¿`/`¡`, so only the closing sign is used.

The Social subject is also active, with two exercises: `social/mapa-europa/` (below) and `social/mapa-espana/` — an SVG map of Spain (provinces and autonomous communities), asked both ways: write the name of a highlighted zone, or tap the named zone on the map. Its map geometry lives in `social/mapa-espana/datos.js` (`MAPA_VISTA`, `MAPA_COMUNIDADES`, `MAPA_PROVINCIAS`); zones must never carry their name in any attribute, since that would reveal the answer.

`social/mapa-europa/` — 46 countries of Europe (the Toporopa/Didactalia list, with Kosovo and Cyprus; Crimea is drawn as Ukraine) in four zones plus «Mezclado», each with its own enlarged map and a minimap. Modes: tap the named country, write the marked country, and drag four names onto numbered countries (tap-name-then-tap-country fallback). Geometry is in `social/mapa-europa/datos.js` (`EUR_VISTA`, `EUR_ZONAS`, `EUR_PAISES`, `EUR_CONTEXTO`), with neutral ids that never carry the name. «Pistas de color» can only be changed by an adult from «Ajustes para adultos» (password in `app.js`, a brake for the child, not real security).

## Architecture and conventions

- The site uses plain HTML, CSS, and browser JavaScript. There is no package manager, build step, or framework.
- Each exercise directory contains its own `index.html`, `styles.css`, `datos.js`, and `app.js`. Keep exercise-specific behavior and styles in that directory.
- Each exercise page loads `datos.js` before `app.js`. The data file exposes its data on `window` (for example, `ADJ_FRASES`, `FRASES_RAW`, `SUST_NOMBRES`, or `DET_FRASES`); preserve the names and data shapes expected by the corresponding app.
  - `lengua/determinantes/datos.js` writes sentences as `[palabra]{CÓDIGO}` (optional `{CÓDIGO|nota}`); every determiner in a sentence must be tagged or the answer check marks it wrong. Its «hueco/concordancia» mode relies on the `FAMILIAS` and `AMBIGUOS` lists in `app.js`, so avoid sentences where a tagged determiner has no following noun or the noun's gender is ambiguous. `DET_NUMERALES` feeds the «escribe el numeral» mode.
- Data files may also declare top-level `const`s (for example the shared notes in `lengua/palabras-invariables/datos.js`) that `app.js` reads as globals; the exercises share no code with each other, so a change in one never needs to be mirrored in another unless it is a shared convention.
- Each subject owns a top-level folder (`lengua/`, and later e.g. `galego/`) with its own catalog `index.html` and its exercises as subfolders, so exercise names can repeat across subjects (for example a «poesía» in both Lengua and Lingua Galega). When adding a second subject, give `localStorage` keys a prefix that includes the subject (for example `len_poe_` and `gal_poe_`) so they never collide.
- The root `index.html` is the subject selector; `lengua/index.html` lists the Lengua exercises. Exercise pages link back to the Lengua catalog, which links back to the subject selector. Keep these routes and their relative links in sync.
- In `lengua/index.html`, order the exercise cards from newest to oldest so new exercises appear first and completed ones sit at the bottom.
- Only Lengua, Lingua Galega and Social are currently available. Show unavailable subjects as clearly labeled, visually muted native disabled controls rather than active links.
- Subject colors are Social red, Naturales green, Lingua Galega purple, Inglés orange, Matemáticas blue, and Lengua yellow. Keep each subject's main theme recognizable; exercise cards within a subject may use distinct colors.
- User-facing content is in Spanish. Preserve the existing Spanish terminology, tone, and spelling.
- Exercise progress and records are stored in browser `localStorage`; preserve existing keys when changing persistence behavior.
  - Key prefixes: `pi_` (palabras-invariables), `adj_` (adjetivos), `sust_` (sustantivos), `det_` (determinantes), `hom_` (homonimos), `gal_ora_` (galego/oraciones), `gal_ver_` (galego/verbos), `soc_map_` (social/mapa-espana), `soc_eur_` (social/mapa-europa; its records add the hints level: `soc_eur_record_<tema>_<con|sin>_<rondas>`). Each exercise stores `<prefix>hist` (stats object) and `<prefix>record_<tema>_<rondas>` (best score).
  - `lengua/index.html` reads `pi_hist`, `adj_hist`, `sust_hist`, `det_hist`, and `hom_hist` to render each card's progress summary (`social/index.html` likewise reads `soc_map_hist`, whose keys are `prov` and `ccaa`, and `soc_eur_hist`, whose keys are `oeste`, `norte`, `centro` and `este`; `galego/index.html` reads `gal_ora_hist` and `gal_ver_hist`), so changing the shape of any `hist` value requires updating the catalog too.
  - Storage access is always wrapped in `try/catch` (it can be unavailable); keep that pattern.
- Keep usage data local to the browser. Do not add cookies, analytics, accounts, or remote transmission of usage data without an explicit decision. Existing pages load fonts from Google Fonts.
- Keep the UI responsive and maintain the existing keyboard-accessible native HTML controls.

## Audience and exercise design

- The audience is 6.º de primaria, including children with language difficulties. Keep wording short and concrete, and make it obvious what is being asked.
- In the instruction text, highlight the category or word being asked about with the colored `.objetivo` label (bold, white text on a category color). Do not put emojis inside that label: they can be unreadable on the colored background.
- Never let a control reveal the answer. For example, a select listing the possible forms must stay disabled until the right word has been found; a wrong pick costs points.
- Writing exercises must show the options on screen (with meaning or examples) and let the child tap one to copy it, instead of asking for free recall.
- Prefer drag and drop over several selects, and always keep the tap-the-word-then-tap-the-box fallback so it works with keyboard and touch. Show an example in every box.
- Write practice sentences by hand: longer (8–15 words), natural, and with several determiners of different types so the target is not obvious. Do not generate them from templates, and tag every determiner in them.
- Default to 30 rounds in every exercise.
- Pick questions at random without repeating until the pool is used up, and do not repeat the same exercise mode twice in a row.

## Validation

- There are no configured build, lint, or test commands.
- For JavaScript changes, check syntax with `node --check path/to/file.js`.
- Serve locally with `python3 -m http.server 8000` from the repository root, then open `http://localhost:8000/`. Opening files via `file://` breaks the relative links between levels.
- A headless Chrome (`--headless=new --dump-dom`) page that drives the exercise inside an iframe works for smoke tests at narrow widths.
- For UI changes, serve the repository root with a local static HTTP server and check the affected page at desktop and mobile widths, including keyboard navigation and horizontal overflow. The pages rely on relative asset paths.

## Planning docs

- `tasks/plan.md` and `tasks/todo.md` (in Spanish) record the plan and task checklist for the subject-selector work; they are history, not configuration. Update them only when continuing that planned work.

## Novedad en el selector

- The root `index.html` shows a small red starburst `.novedad` badge (white text) on the card of the subject that got the latest update (currently Social: «Nuevo: mapa de Europa»). With each new update, replace the badge text (and move it to the right card if the subject changes); never stack old badges. Keep it short and small.
