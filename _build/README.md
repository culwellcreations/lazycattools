# Kitchen page builder

Every page under `/kitchen/` is generated. Don't edit those HTML files by hand; your changes would be overwritten.

- **Data:** `kitchen/ingredients.json` holds the ingredients (weights, sources, page text), the families, and the common amounts.
- **Build:** `node _build/build-kitchen.mjs` (run from the repo root). Rewrites the kitchen pages, `sitemap.xml`, and the Kitchen block in `llms.txt`.
- **Test:** `node _build/test-kitchen.mjs` checks the generated charts against the data and known answers (¾ cup butter = 170 g, 1 cup flour = 120 g, and so on).
- **Converter math:** `assets/js/kitchen-converter.js` is shared by the build and the browser, so the charts and the live converter always agree.

## Adding an ingredient

1. Add an entry to `ingredients` with `slug`, `name`, `lower`, `family`, `tier`, `mode` (`cup`, or `spoon` for things measured in teaspoons), `gpc` (grams per US cup), `measured`, `source`, at least 80 words of `body`, and one `faq`.
2. Run the build, then the test.
3. If you changed `assets/css/kitchen.css` or `assets/js/kitchen-converter.js`, bump the `?v=` numbers at the top of `build-kitchen.mjs` so browsers fetch the new file.

# Randomizer pages

`_build/randomizers/list.mjs` lists every randomizer in homepage order. It drives the homepage cards, the "More randomizers" block on every randomizer page, the sitemap entries and the Tools list in `llms.txt`.

- **Generated tools** (`built: 'gen'`): page text, controls and FAQ live in `_build/randomizers/<slug>.mjs`; behavior lives in `tools/<slug>/tool.js` (logic at the top, exported for the tests). Don't edit their `index.html`.
- **Hand-built tools** (`built: 'hand'`): edit their HTML directly, but leave the `randomizers:start/end` block alone.
- **Shared:** `assets/js/rand.js` (all randomness, from `crypto.getRandomValues`) and `assets/css/tool.css`.
- **Build:** `node _build/build-randomizers.mjs`, then `node _build/build-kitchen.mjs` (it writes the sitemap).
- **Test:** `node _build/test-randomizers.mjs`, plus `test-secret-santa.mjs` and `test-spin-the-wheel.mjs`.

## Adding a randomizer

1. Add it to `list.mjs` (slug, name, card text, llms text, icon, priority).
2. For a generated page, add `_build/randomizers/<slug>.mjs` and `tools/<slug>/tool.js` (and `style.css` with `css: true` if it needs one).
3. Run both builds and the tests.

# Kitchen tools, part 2

Air fryer, meat temperature, coffee ratio, rice to water, ingredient substitutions, cup fractions, pressure cooker times and turkey.

- **Pages:** `_build/kitchen-tools-2.mjs` (page text, tables, FAQs). `build-kitchen.mjs` builds them through the same `toolPage()` as the other kitchen tools, and adds them to the hub, sitemap (priority 0.8), `llms.txt` and the homepage Kitchen cards.
- **Math and sourced numbers:** `assets/js/kitchen-tools.js`. Each data block names its source (FoodSafety.gov temperatures, the USDA turkey timetable, the Instant Pot Duo Evo Plus manual, Morton and King Arthur salt weights, Hershey's egg swaps, National Honey Board tips). Change numbers there, not in the HTML.
- **Pressure cooker rows:** `src: 'manual'` rows come from the Instant Pot manual; `src: 'common'` rows are common recipe times and show a † on the page.
- **Test:** `node _build/test-kitchen-tools-2.mjs` after building.
- **Cache:** bump `JS_TOOLS2` in `kitchen-tools-2.mjs` when `kitchen-tools.js` changes, and `CSS_KITCHEN` (now v5) when `kitchen.css` changes.

# Word games

Word Unscrambler, Anagram Solver, Scrabble Word Finder and Word Counter, at `/word-games/<slug>/`.

- **List:** `_build/word-games/list.mjs` drives the homepage Word Games cards, the "More word games" block, the sitemap and `llms.txt`.
- **Pages:** page text, controls and FAQ in `_build/word-games/<slug>.mjs`; behavior in `word-games/<slug>/tool.js`. Don't edit their `index.html`.
- **Word list:** `_build/word-games/scowl-50-us.txt` (SCOWL size 50, US spelling, from app.aspell.net) goes through `_build/word-games/filters.mjs` into `assets/js/wordlist.js`. To drop or keep a word, edit the filters and rebuild. Keep the SCOWL copyright notice in the output; its license requires it.
- **Engine:** `assets/js/word-games.js` (unscramble, anagrams, Scrabble scoring) is shared by the three word-list tools and the tests. The Word Counter's logic is in its own `tool.js`.
- **Build:** `node _build/build-word-games.mjs`, then `node _build/build-kitchen.mjs` (sitemap). Script and style links carry a content hash, so there are no version numbers to bump.
- **Test:** `node _build/test-word-games.mjs`.

# File & Image tools

Image Compressor, Image Resizer, Image Converter and Image Cropper, at `/image-tools/<slug>/`.

- **List:** `_build/image-tools/list.mjs` drives the homepage cards, the "More file & image tools" block, the sitemap and `llms.txt`.
- **Pages:** page text and controls in `_build/image-tools/<slug>.mjs`; shared markup (drop zone, before/after panels, download button) in `_build/image-tools/shared.mjs`; behavior in `image-tools/<slug>/tool.js`.
- **File handling:** `assets/js/image-tools.js`, shared by all four and meant for the PDF tools next. It checks the file's real type from its first bytes, draws to a canvas, saves a new file only when Download is clicked, and never uploads anything. On iPhone and iPad it scales photos over 16.7 megapixels to fit Safari's canvas limit and says so.
- **Shared page builder:** `_build/section-pages.mjs` builds the Word Games, File & Image, PDF and Time sections (header, footer, FAQ, More block, homepage cards, llms.txt).
- **Build:** `node _build/build-image-tools.mjs`, then `node _build/build-kitchen.mjs` (sitemap).
- **Test:** `node _build/test-image-tools.mjs` covers file-type checks, sizes, resize presets and the crop-box math. The canvas work itself needs a browser: open each page in the local preview and run a photo through it.

# PDF tools

Merge PDF, Split PDF, Rotate PDF and Compress PDF, at `/pdf-tools/<slug>/`.

- **List:** `_build/pdf-tools/list.mjs` drives the homepage cards, the "More PDF tools" block, the sitemap and `llms.txt`.
- **Pages:** page text in `_build/pdf-tools/<slug>.mjs`; shared markup (drop zone, file card, result block, privacy lines) in `_build/pdf-tools/shared.mjs`; behavior in `pdf-tools/<slug>/tool.js`. The drop zone and result block reuse the File & Image classes, so pages load `image-tools.css` before `pdf-tools.css`.
- **Library:** pdf-lib 1.17.1 (MIT), bundled at `assets/vendor/pdf-lib-1.17.1.min.js` with its license beside it. It came from `npm pack pdf-lib@1.17.1`, and its checksum matched npm's published integrity hash. Nothing loads from a CDN.
- **File handling:** `assets/js/pdf-tools.js` checks for a real `%PDF-` header, refuses password-protected files with the spec's message (it never asks for the password), turns other read errors into a plain "couldn't be read" message, and saves only when Download is clicked. Split's "every page" mode makes one ZIP (stored, not compressed, written by `zip()` in the same file).
- **Compress:** re-saves the images inside the PDF as JPEG (Smaller file: 1600 px longest side, quality 0.6; Keep quality: 2600 px, 0.82), keeping an image only if it comes out at least 5% smaller. Text, fonts and page content streams aren't touched. It skips CMYK and other unusual colour spaces, masks, Decode/DecodeParms, non-8-bit and JPEG 2000 images. The result is opened again to check the page count before it's offered. If it isn't smaller, the page says to keep the original and hides Download.
- **Build:** `node _build/build-pdf-tools.mjs`, then `node _build/build-kitchen.mjs` (sitemap).
- **Test:** `node _build/test-pdf-tools.mjs` makes real PDFs with pdf-lib and checks merge order, page ranges, rotation, the ZIP (with the system `unzip`), the error messages and the built pages. Compress needs a canvas, so check it in the browser with a photo-heavy PDF and a text-only one.

# Time tools

Countdown Timer, Pomodoro Timer, Date Calculator and Stopwatch, at `/time-tools/<slug>/`.

- **List:** `_build/time-tools/list.mjs` drives the homepage cards, the "More time tools" block, the sitemap and `llms.txt`.
- **Pages:** page text and controls in `_build/time-tools/<slug>.mjs`; shared lines (runs-while-open, time zone, privacy) in `_build/time-tools/shared.mjs`; behavior in `time-tools/<slug>/tool.js`.
- **Time handling:** `assets/js/time-tools.js`. Calendar dates are `YYYY-MM-DD` strings counted in UTC days, so daylight saving never adds or loses a day. Countdowns use the visitor's own time zone. The timers keep time against the clock (an end time, or `performance.now()`), not by counting ticks, so a slow background tab stays accurate. Sound is off unless the visitor ticks the box.
- **Countdown links:** `?date=YYYY-MM-DD&time=HH:MM&name=…` (time left out when it's midnight, name cut to 60 characters). Bad dates in a link show a message and the form.
- **Build:** `node _build/build-time-tools.mjs`, then `node _build/build-kitchen.mjs` (sitemap).
- **Test:** `node _build/test-time-tools.mjs` covers the date math (leap years, month ends, DST), presets, countdown states, links, clock text, Pomodoro order and lap marks, plus the built pages. Try it in other zones too: `TZ=Europe/London node _build/test-time-tools.mjs`. The live timers need a browser; speed them up by offsetting `Date.now` (Pomodoro) or `performance.now` (Stopwatch) in the console.

# Everyday Calculators

Percentage Calculator, Tip Calculator, Unit Converter and Loan Calculator, at `/calculators/<slug>/`.

- **List:** `_build/calculators/list.mjs` drives the homepage cards, the "More everyday calculators" block, the sitemap and `llms.txt`.
- **Pages:** page text and controls in `_build/calculators/<slug>.mjs`; shared fields, answer box and privacy lines in `_build/calculators/shared.mjs`; behavior in `calculators/<slug>/tool.js`.
- **Maths:** `assets/js/calculators.js`. Tips are worked out in whole cents. Units use the exact definitions (1 inch = 2.54 cm, 1 pound = 0.45359237 kg). Loans use the standard amortization formula, then run month by month for the totals and the extra-payment payoff.
- **Fields:** amounts that can't be negative are `type="text" inputmode="decimal"` (decimal keypad). Fields that can be negative (percentages, temperatures) are `type="number"`, because the iPhone decimal keypad has no minus key. Inputs have `autocomplete="off"`, so a reload starts fresh.
- **Build:** `node _build/build-calculators.mjs`, then `node _build/build-kitchen.mjs` (sitemap).
- **Test:** `node _build/test-calculators.mjs` covers the spec's examples, formatting, every unit pair round-tripping, loan edge cases and the built pages.

# Color Tools

Color Picker, Hex to RGB Converter, Color Palette Generator and Contrast Checker, at `/color-tools/<slug>/`.

- **List:** `_build/color-tools/list.mjs` drives the homepage cards, the "More color tools" block, the sitemap and `llms.txt`.
- **Pages:** page text and controls in `_build/color-tools/<slug>.mjs`; the picker, hex field, code lines with Copy buttons and privacy lines in `_build/color-tools/shared.mjs`; behavior in `color-tools/<slug>/tool.js`.
- **Maths and widgets:** `assets/js/colors.js`. Hex accepts 3 or 6 digits, with or without #. RGB to HSL is the standard max/min formula. Palettes use HSL harmony (complementary +180°, analogous ±30°/±60°, triadic +120°/+240°, monochromatic lightness 20–80%), always include the base color, and keep locked slots. Contrast is the WCAG 2.1 relative-luminance ratio, shown rounded DOWN to 1 decimal so the shown number never disagrees with Pass/Fail (#777777 on white is 4.48:1: shown 4.4:1, fails AA).
- **Copy buttons:** any `<button data-copy="id">` copies that element's text (Clipboard API, with a fallback) and says "Copied" for a moment; `#ct-copy-announce` tells screen readers.
- **Build:** `node _build/build-color-tools.mjs`, then `node _build/build-kitchen.mjs` (sitemap).
- **Test:** `node _build/test-color-tools.mjs` covers the spec's examples, hex parsing, RGB/HSL/HSV round trips, WCAG ratios and thresholds, every harmony (5 distinct colors including the base) and the built pages.

# Games

Memory Match, Snake, Minesweeper and Word Search, at `/games/<slug>/`, with a lazy-cat mascot on each.

- **List:** `_build/games/list.mjs` drives the homepage cards, the "More games" block, the sitemap and `llms.txt`.
- **Pages:** page text and controls in `_build/games/<slug>.mjs`; the mascot, score boxes, best-score line and privacy lines in `_build/games/shared.mjs`; behavior in `games/<slug>/tool.js`.
- **Rules:** `assets/js/games.js` (memory deck, snake steps and speed, minesweeper placement and flood fill, word search placement and matching), using `Rand` from `rand.js` for every shuffle and random spot. Word Search themes are in `assets/js/word-search-themes.js` (46 words each, all checked against `wordlist.js`); its filler letters never spell a word on a short blocklist.
- **Best scores** live only in localStorage (`lct-games-*`): Memory Match fewest moves per level, Snake top score, Minesweeper best time per level. Word Search keeps nothing.
- **Snake speed:** 160 ms a step, 2% faster per fish, capped at 75 ms (reached at 38 fish).
- **Build:** `node _build/build-games.mjs`, then `node _build/build-kitchen.mjs` (sitemap).
- **Test:** `node _build/test-games.mjs` covers the rules (decks, collisions, safe first click, flood fill, every word readable, all 8 directions) and the built pages.

## Relic Dig (game 5)

- **Engine:** `assets/js/relic-dig.js` holds every rule (relic shapes, levels, placement, hint numbers, picks, +3 bonus picks, scoring, runs). It has no page, storage or network code (the test checks), so a future app can reuse it unchanged. Level picks, bonus and points are constants at the top.
- **Relics:** 7 in `RELICS`. Levels use Coin Hoard, Ancient Sword, Ancient Key, Golden Horseshoe; Clay Amphora, Silver Goblet and Fossil Bone (`daily: true`) only appear in the Daily Dig. About 1 in 20 placed relics is rare (`RARE_ODDS`), which only changes the look.
- **Pictures:** `ART` in `tool.js` draws each relic at 100 units per tile in its own box; a broken tile shows its 100 × 100 window (`slice`), so the picture runs across tiles. Sideways relics swap x and y with `matrix(0 1 1 0 0 0)`, the same as the engine. A new relic needs a shape in the engine and art that fills exactly those tiles.
- **Daily Dig:** `dailyLevel(dayKey)` seeds the layout from the local date (`seededRng`), so everyone gets the same site with no server: 8 × 8, 3 different relics from all 7, picks = relic tiles + 2. Dig #1 is 2026-12-05. The page saves today's dig order (`lct-games-relic-dig-daily`) and replays it on load, so a reload carries on and there's one try a day; results go in `-daily-log` for the win streak. The share text shows the dig order (🟨/🟫), never positions.
- **Museum:** `lct-games-relic-dig-museum` counts each relic fully dug up (and rare ones), in either mode.
- **Sound:** Web Audio, generated on the spot (no files), off by default; the on/off choice is kept in `-sound`.
- **Page:** `_build/games/relic-dig.mjs` (text, plain cat mascot) and `games/relic-dig/tool.js` (drawing, taps, Daily Dig, museum, sound). Best results (`lct-games-relic-dig-level`, `-score`) and everything above live only in localStorage.
- **Tests:** `node _build/test-relic-dig.mjs` (engine). **Balance:** `node _build/sim-relic-dig.mjs [games] [picks,e.g. 13,18,24]` plays thousands of levels with a careful player, a sensible player and random taps and prints win rates. With 10/14/18 picks: careful ~99/99/95%, sensible ~33/9/1%, random 0%. `DAILY=1` runs Daily Digs instead (careful 100%, sensible ~11%, close to Level 2).

## Home screen icon and tip

- `site.webmanifest` and `assets/icons/` (apple-touch-icon 180, 192, 512 and a maskable 512) are linked from every page head, next to the favicon. The icons are the cat cropped from `assets/images/lazycatlogo.png` on white. `display` is `browser`, so a saved shortcut opens the page in the normal browser, ads and all.
- `assets/js/home-tip.js` adds a one-line "save it to your home screen" note under the tool, on iPhone/iPad and Android only. Closing it hides it on every page for good (localStorage `lct-home-tip-off`).
- It's on: Tip Calculator, Unit Converter, Pomodoro Timer, Stopwatch, Countdown Timer (`homeTip: true` in the page module), and Cups to Grams and Oven Temperature (`HOME_TIP` in `build-kitchen.mjs` / `tool-pages.mjs`).

## Homepage search, featured row, breadcrumbs, logo

- **Search:** `assets/js/home-search.js` filters the homepage cards live (every word typed must start a word in the card's name, description or section). The script link in `index.html` carries a content hash; update it by hand if the script changes.
- **Featured tools:** the list is `_build/featured.mjs` (seasonal tools go there; swap the December pair after Christmas). `node _build/build-featured.mjs` copies each tool's existing homepage card into the row between `featured:start/end`. `build-kitchen.mjs` runs it at the end, so the featured cards always match.
- **Breadcrumbs:** `breadcrumbs()` in `section-pages.mjs` gives every section and randomizer tool page "Home › Section › Tool" plus BreadcrumbList data. The five hand-built randomizer pages had theirs added by hand. Kitchen pages and guides already had their own. Styles are in `site.css`.
- **Logo:** pages use `assets/images/lazy-cat.png` (192 × 96, 12 KB), rendered from `lazy cat.svg` (318 KB, two embedded 2400 px PNGs).
- **Test:** `node _build/test-site.mjs`.
