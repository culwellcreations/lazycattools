// Checks the Games: the shared rules in assets/js/games.js and the themed word
// lists, then the built pages, homepage, sitemap and llms.txt.
// Run: node _build/test-games.mjs (after build-games.mjs and build-kitchen.mjs)
// The games themselves are play-tested in a browser; see _build/README.md.
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const G = require('../assets/js/games.js');
const R = require('../assets/js/rand.js');
const { THEMES } = require('../assets/js/word-search-themes.js');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

let fails = 0, passes = 0;
function check(cond, msg) { if (cond) passes++; else { fails++; console.log('FAIL', msg); } }
const eq = (a, b, msg) => check(JSON.stringify(a) === JSON.stringify(b), `${msg} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`);

// ── Memory Match ─────────────────────────────────────────────────────────────
for (const [lvl, cards] of [['easy', 12], ['medium', 16], ['hard', 24]]) {
  const d = G.memoryDeck(lvl, R);
  eq(d.length, cards, `${lvl}: ${cards} cards`);
  const counts = {};
  d.forEach((x) => { counts[x] = (counts[x] || 0) + 1; });
  check(Object.values(counts).every((n) => n === 2) && Object.keys(counts).length === cards / 2, `${lvl}: every symbol exactly twice`);
}
const decks = new Set(Array.from({ length: 50 }, () => G.memoryDeck('medium', R).join(',')));
check(decks.size > 45, `shuffled differently each game (${decks.size} of 50 different)`);

// ── Snake ────────────────────────────────────────────────────────────────────
const fixedR = { int: () => 0, sample: R.sample, shuffle: R.shuffle };
let s = G.snakeNew(R);
eq(s.body.length, 3, 'snake starts 3 long');
eq(s.body[0], [10, 10], 'snake starts in the middle');
check(s.food && !s.body.some(([x, y]) => x === s.food[0] && y === s.food[1]), 'food on an empty cell');
check(!G.snakeTurn(s, 'left'), 'reversing is ignored');
check(G.snakeTurn(s, 'up'), 'turning works');
s.food = [0, 0];
eq(G.snakeStep(s, R), 'moved', 'one step');
eq(s.body[0], [10, 9], 'moved up');
// Eat: put food straight ahead.
s = G.snakeNew(R); s.food = [11, 10];
eq(G.snakeStep(s, R), 'ate', 'eats the food ahead');
eq([s.body.length, s.score, s.eaten], [4, 10, 1], 'grows by one, +10 points');
// Wall
s = G.snakeNew(R); let r;
for (let i = 0; i < 30 && s.alive; i++) { s.food = [0, 0]; r = G.snakeStep(s, R); }
eq(r, 'wall', 'hitting the right wall ends it');
eq(s.alive, false, 'game over at the wall');
// Self: a 5-long snake turning into itself
s = G.snakeNew(R); s.body = [[5, 5], [4, 5], [4, 6], [5, 6], [6, 6]]; s.dir = 'right'; s.next = 'right'; s.food = [0, 0];
G.snakeTurn(s, 'down');
eq(G.snakeStep(s, R), 'self', 'running into itself ends it');
// Moving into the cell the tail is leaving is fine.
s = G.snakeNew(R); s.body = [[5, 5], [5, 6], [6, 6], [6, 5]]; s.dir = 'up'; s.next = 'up'; s.food = [0, 0];
G.snakeTurn(s, 'right');
eq(G.snakeStep(s, R), 'moved', 'can follow its own tail');
eq(G.snakeMs(0), 160, 'starts at 160 ms a step');
check(G.snakeMs(10) < G.snakeMs(9) && Math.abs(G.snakeMs(1) - 156.8) < 1e-9, '2% faster per food');
eq(G.snakeMs(500), 75, 'speed capped');
// Food never lands on the snake, even when the board is nearly full.
s = G.snakeNew(R); s.body = []; for (let i = 0; i < 399; i++) s.body.push([i % 20, Math.floor(i / 20)]);
eq(G.snakeFood(s, R), [19, 19], 'food finds the last free cell');

// ── Minesweeper ──────────────────────────────────────────────────────────────
for (const [lvl, cols, rows, mines] of [['beginner', 9, 9, 10], ['intermediate', 16, 16, 40], ['expert', 30, 16, 99]]) {
  let safeAlways = true, countOk = true;
  for (let t = 0; t < 40; t++) {
    const b = G.minesNew(lvl);
    eq([b.cols, b.rows, b.mines], [cols, rows, mines], `${lvl}: size and mines`);
    const first = R.int(cols * rows);
    G.minesReveal(b, first, R);
    if (b.mine.reduce((n, m) => n + m, 0) !== mines) countOk = false;
    if (b.lost || [first, ...G.neighbors(first, cols, rows)].some((i) => b.mine[i])) safeAlways = false;
  }
  check(countOk, `${lvl}: exactly ${mines} mines`);
  check(safeAlways, `${lvl}: first click and its neighbors are never mines`);
}
{
  // The first click is safe and has no mines around it, so it's a 0 and opens an area.
  const b = G.minesNew('beginner');
  const opened = G.minesReveal(b, 40, R);
  check(opened.length >= 9, `revealing a 0 opens its neighbors (${opened.length} opened)`);
  check(opened.every((i) => !b.mine[i]), 'flood fill never opens a mine');
  check(opened.filter((i) => b.count[i] > 0).every((i) => true) && opened.filter((i) => b.count[i] === 0).every((i) => G.neighbors(i, 9, 9).every((n) => b.open[n])), 'every opened 0 has all its neighbors open');
  // Numbers are right
  let numbersOk = true;
  for (let i = 0; i < 81; i++) if (b.count[i] !== G.neighbors(i, 9, 9).filter((n) => b.mine[n]).length) numbersOk = false;
  check(numbersOk, 'numbers count the touching mines');
  // Flags
  const closed = [...Array(81).keys()].find((i) => !b.open[i]);
  check(G.minesFlag(b, closed) && b.flag[closed] === 1, 'flag a cell');
  eq(G.minesReveal(b, closed, R), [], 'a flagged cell cannot be revealed');
  eq(G.minesLeft(b), 9, 'mines left = mines − flags');
  G.minesFlag(b, closed);
  eq(G.minesLeft(b), 10, 'unflag');
  // Win: open every safe cell
  for (let i = 0; i < 81; i++) if (!b.mine[i]) G.minesReveal(b, i, R);
  check(b.won && !b.lost, 'opening every safe cell wins');
  // Lose
  const c = G.minesNew('beginner'); G.minesReveal(c, 0, R);
  const mine = [...Array(81).keys()].find((i) => c.mine[i]);
  G.minesReveal(c, mine, R);
  check(c.lost && c.boom === mine, 'revealing a mine loses');
  eq(G.minesReveal(c, [...Array(81).keys()].find((i) => !c.open[i] && !c.mine[i]), R), [], 'nothing opens after losing');
}

// ── Word Search ──────────────────────────────────────────────────────────────
const words = new Set(read('assets/js/wordlist.js').match(/[a-z]{2,15}/g));
for (const [key, t] of Object.entries(THEMES)) {
  check(t.words.length >= 40, `${key}: at least 40 words (${t.words.length})`);
  check(new Set(t.words).size === t.words.length, `${key}: no repeats`);
  check(t.words.every((w) => /^[a-z]{3,10}$/.test(w)), `${key}: 3 to 10 plain letters`);
  const unknown = t.words.filter((w) => !words.has(w));
  check(!unknown.length, `${key}: every word in the site word list (${unknown})`);
}
let allReadable = true, allDistinct = true, sized = true, dirsSeen = new Set(), grids = new Set();
for (let t = 0; t < 300; t++) {
  const theme = Object.values(THEMES)[t % 3];
  const pick = G.wsPick(theme.words.map((w) => w.toUpperCase()), R);
  if (pick.some((w, i) => pick.some((v, j) => i !== j && v.includes(w)))) allDistinct = false;
  const p = G.wsBuild(pick, R);
  grids.add(p.grid.join(''));
  if (p.grid.length !== 144 || p.placed.length !== 8 || !p.grid.every((c) => /^[A-Z]$/.test(c))) sized = false;
  for (const pl of p.placed) {
    dirsSeen.add(pl.dir);
    if (pl.cells.map((c) => p.grid[c]).join('') !== pl.word) allReadable = false;
    const line = G.wsLine(pl.cells[0], pl.cells[pl.cells.length - 1]);
    if (JSON.stringify(line) !== JSON.stringify(pl.cells)) allReadable = false;
    if (G.wsMatch(p, line, new Set()) !== pl.word) allReadable = false;
    if (G.wsMatch(p, [...line].reverse(), new Set()) !== pl.word) allReadable = false;
  }
}
check(sized, 'every puzzle is 12 × 12 letters with 8 words');
check(allReadable, 'every word reads in its own direction and is found by dragging either way');
check(allDistinct, 'no word in a puzzle is part of another');
eq(dirsSeen.size, 8, 'all 8 directions get used');
check(grids.size === 300, 'every puzzle is different');
let clean = true;
for (let t = 0; t < 300; t++) { const theme = Object.values(THEMES)[t % 3]; const p = G.wsBuild(G.wsPick(theme.words.map((w) => w.toUpperCase()), R), R); if (G.wsRude(p.grid, 12)) clean = false; }
check(clean, 'filler letters never spell a word on the blocklist');
for (const [key, t] of Object.entries(THEMES)) check(!t.words.some((w) => G.RUDE.some((r) => w.toUpperCase().includes(r) || [...w.toUpperCase()].reverse().join('').includes(r))), `${key}: no theme word contains a blocked word`);
{ const g = new Array(144).fill('E'); 'ASS'.split('').forEach((c, k) => { g[5 * 12 + 2 + k] = c; }); check(G.wsRude(g, 12), 'blocklist check finds a planted word'); const g2 = new Array(144).fill('E'); 'SSA'.split('').forEach((c, k) => { g2[(2 + k) * 12 + (2 + k)] = c; }); check(G.wsRude(g2, 12), 'and finds it backwards on a diagonal'); }
eq(G.wsLine(0, 3), [0, 1, 2, 3], 'line across');
eq(G.wsLine(0, 26), [0, 13, 26], 'line diagonal');
eq(G.wsLine(0, 14), null, 'not a straight line');
eq(G.duration(125), '2 minutes and 5 seconds', 'duration');
eq(G.duration(1), '1 second', 'duration singular');
eq(G.clock(65), '1:05', 'clock');

// ── Pages ────────────────────────────────────────────────────────────────────
const { GAMES, gameUrl } = await import('./games/list.mjs');
const spec = {
  'memory-match': 'Memory Match Game | Free Pairs Game, No Sign-Up | Lazy Cat Tools',
  snake: 'Snake Game | Free Classic Snake, No Sign-Up | Lazy Cat Tools',
  minesweeper: 'Minesweeper Game | Free Classic Minesweeper, No Sign-Up | Lazy Cat Tools',
  'word-search': 'Word Search Game | Free Word Search Puzzles, No Sign-Up | Lazy Cat Tools',
  'relic-dig': 'Relic Dig Game | Dig Up Hidden Relics, Free | Lazy Cat Tools',
};
const home = read('index.html'), sitemap = read('sitemap.xml'), llms = read('llms.txt');
for (const t of GAMES) {
  const f = `games/${t.slug}/index.html`;
  if (!existsSync(join(ROOT, f))) { check(false, `${f} built`); continue; }
  const html = read(f);
  const url = gameUrl(t);
  check(html.includes(`<title>${spec[t.slug].replace(/&/g, '&amp;')}</title>`), `${t.slug}: spec title`);
  check(/name="description" content="[^"]{60,160}"/.test(html), `${t.slug}: meta description 60–160 chars`);
  check(html.includes('Everything runs in your browser'), `${t.slug}: privacy section`);
  check((html.match(/<details/g) || []).length >= 4, `${t.slug}: 4+ FAQs`);
  check(html.includes('"@type": "FAQPage"'), `${t.slug}: FAQ schema`);
  check(html.includes('More games'), `${t.slug}: more block`);
  for (const o of GAMES) if (o !== t) check(html.includes(`href="${gameUrl(o)}"`), `${t.slug}: links to ${o.slug}`);
  check(html.includes('href="/#games"'), `${t.slug}: links back to the tool list`);
  check(/<button[^>]*id="[a-z]+-start"/.test(html), `${t.slug}: a Start button`);
  check(html.includes('aria-live="polite"'), `${t.slug}: results announced`);
  if (t.slug !== 'word-search') check(html.includes('only on this device'), `${t.slug}: best score line`);
  check(!/monopoly|pok[eé]mon/i.test(html), `${t.slug}: no other game's name on the page`);
  check(!/—/.test(html.split('<main')[1].split('</main>')[0]), `${t.slug}: no em dashes in the game`);
  check(home.includes(`href="${url}" class="tool-card-link"`), `${t.slug}: homepage card`);
  check(new RegExp(`<loc>https://lazycattools.com${url}</loc>[\\s\\S]{0,120}<changefreq>monthly</changefreq>[\\s\\S]{0,40}<priority>0.8</priority>`).test(sitemap), `${t.slug}: in sitemap, monthly, 0.8`);
  check(llms.includes(`(https://lazycattools.com${url})`), `${t.slug}: in llms.txt`);
}
check(home.indexOf('id="games"') > home.indexOf('id="color-tools"'), 'homepage section after Color Tools');

console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
