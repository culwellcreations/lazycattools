// Checks the Relic Dig engine (assets/js/relic-dig.js): exact relic shapes,
// levels, placement rules, hint numbers, picks and bonus picks, scoring, runs.
// Run: node _build/test-relic-dig.mjs. Balance (win rates): node _build/sim-relic-dig.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const D = require('../assets/js/relic-dig.js');
const R = require('../assets/js/rand.js');

let fails = 0, passes = 0;
function check(cond, msg) { if (cond) passes++; else { fails++; console.log('FAIL', msg); } }
const eq = (a, b, msg) => check(JSON.stringify(a) === JSON.stringify(b), `${msg} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`);

// ── Shapes and levels, exactly as specced ───────────────────────────────────
eq(D.RELICS.coin.cells, [[0, 0], [1, 0], [0, 1], [1, 1]], 'Coin Hoard 2×2');
eq(D.RELICS.sword.cells, [[0, 0], [0, 1], [0, 2], [0, 3]], 'Ancient Sword 1×4');
eq(D.RELICS.shield.cells, [[0, 0], [0, 1], [0, 2], [1, 2]], 'Shield L');
eq(D.RELICS.crown.cells, [[0, 0], [0, 2], [1, 0], [1, 1], [1, 2]], 'Crown U, 5 tiles');
eq(D.shapeFor(D.RELICS.sword, true), [[0, 0], [1, 0], [2, 0], [3, 0]], 'sword on its side');
eq(D.LEVELS.map((l) => [l.size, l.relics, l.picks]), [[6, ['coin', 'sword'], 10], [8, ['coin', 'shield', 'sword'], 14], [10, ['coin', 'shield', 'sword', 'crown'], 18]], 'levels 1 to 3');
eq([0, 1, 2].map(D.maxPicks), [16, 23, 30], 'most picks a level can reach with bonuses');

// ── Placement ───────────────────────────────────────────────────────────────
let fits = true, apart = true, exact = true, sideways = 0, upright = 0;
const layouts = new Set();
for (let L = 0; L < 3; L++) for (let t = 0; t < 400; t++) {
  const s = D.newLevel(L, R);
  layouts.add(`${L}:${s.owner.join(',')}`);
  const seen = new Set();
  s.relics.forEach((r, k) => {
    if (r.id === 'sword') (r.sideways ? sideways++ : upright++);
    // The tiles are the exact shape, shifted.
    const xs = r.tiles.map((i) => i % s.size), ys = r.tiles.map((i) => Math.floor(i / s.size));
    const ox = Math.min(...xs), oy = Math.min(...ys);
    const rel = r.tiles.map((i) => [i % s.size - ox, Math.floor(i / s.size) - oy]);
    if (JSON.stringify(rel.sort()) !== JSON.stringify(D.shapeFor(D.RELICS[r.id], r.sideways).sort())) exact = false;
    if (r.tiles.some((i) => i < 0 || i >= s.size * s.size)) fits = false;
    // Rows can't wrap: the shape's width must match.
    if (Math.max(...xs) - ox + 1 !== D.bounds(r.shape)[0]) fits = false;
    r.tiles.forEach((i) => { if (seen.has(i)) apart = false; seen.add(i); });
  });
  // No two relics touch, even at a corner.
  s.relics.forEach((r, k) => r.tiles.forEach((i) => D.around(i, s.size).forEach((n) => { if (s.owner[n] != null && s.owner[n] !== k) apart = false; })));
}
check(exact, 'every relic keeps its exact shape');
check(fits, 'no relic hangs off the edge or wraps a row');
check(apart, 'relics never overlap or touch');
check(sideways > 300 && upright > 300, `sword placed both ways (${upright} upright, ${sideways} on its side)`);
const perLevel = [0, 1, 2].map((L) => [...layouts].filter((k) => k.startsWith(`${L}:`)).length);
check(perLevel[0] > 200 && perLevel[1] > 395 && perLevel[2] === 400, `fresh random layouts each level (${perLevel.join(', ')} different out of 400)`);

// ── Hint numbers ────────────────────────────────────────────────────────────
{
  const s = D.newLevel(2, R);
  let ok = true;
  for (let i = 0; i < 100; i++) if (s.near[i] !== D.around(i, 10).filter((n) => s.owner[n] != null).length) ok = false;
  check(ok, 'every number counts the relic tiles around it');
  const empty = [...Array(100).keys()].find((i) => s.owner[i] == null && s.near[i] > 0);
  const r = D.dig(s, empty);
  eq([r.kind, r.near], ['empty', s.near[empty]], 'breaking dirt shows its number');
  const zero = [...Array(100).keys()].find((i) => s.owner[i] == null && s.near[i] === 0);
  eq(D.dig(s, zero).near, 0, 'a 0 means no relic touches it');
}

// ── Picks, pieces, bonus picks ──────────────────────────────────────────────
{
  const s = D.newLevel(0, R);
  eq(s.picks, 10, 'Level 1 starts with 10 picks');
  const coin = s.relics.findIndex((r) => r.id === 'coin');
  const ct = s.relics[coin].tiles;
  let r = D.dig(s, ct[0]);
  eq([r.kind, r.relic, r.completed, r.bonus, s.picks], ['piece', coin, false, 0, 9], 'one piece: no bonus, one pick used');
  eq(D.dig(s, ct[0]), { kind: 'ignored' }, 'tapping a broken tile does nothing');
  eq(s.picks, 9, 'and uses no pick');
  D.dig(s, ct[1]); D.dig(s, ct[2]);
  r = D.dig(s, ct[3]);
  eq([r.completed, r.bonus, s.picks], [true, 3, 9], 'completing the relic adds +3 at once (6 + 3)');
  eq(s.relics[coin].done, true, 'relic marked found');
  // The sword: finish it on the last pick standing to prove win comes first.
  const sw = s.relics.find((x) => x.id === 'sword').tiles;
  s.picks = 4;
  sw.slice(0, 3).forEach((t) => D.dig(s, t));
  eq(s.picks, 1, 'one pick left before the last sword tile');
  r = D.dig(s, sw[3]);
  check(r.won && s.status === 'won', 'last relic tile wins at once');
  eq(s.picks, 3, 'its +3 bonus still counts toward the score');
  eq(D.levelScore(s), 8 * 100 + 3 * 50, 'score: 100 per relic tile + 50 per pick left');
  eq(D.dig(s, [...Array(36).keys()].find((i) => !s.broken[i])), { kind: 'ignored' }, 'nothing happens after the level is won');
}
{
  // Bonus picks only once per relic
  const s = D.newLevel(0, R);
  const coin = s.relics.find((r) => r.id === 'coin');
  coin.tiles.forEach((t) => D.dig(s, t));
  eq(s.bonus, 3, 'bonus earned once');
  coin.tiles.forEach((t) => D.dig(s, t));
  eq(s.bonus, 3, 'no second bonus from tapping it again');
}
{
  // Running out loses, and the last pick finding a piece that doesn't finish a relic still loses
  const s = D.newLevel(0, R);
  const dirt = [...Array(36).keys()].filter((i) => s.owner[i] == null);
  for (let k = 0; k < 9; k++) D.dig(s, dirt[k]);
  eq([s.picks, s.status], [1, 'playing'], 'still playing with 1 pick');
  const sw = s.relics.find((r) => r.id === 'sword').tiles;
  const r = D.dig(s, sw[0]);
  check(r.lost && s.status === 'lost', 'out of picks loses');
  eq(D.levelScore(s), 0, 'a lost level scores nothing');
}

// ── A run through all three levels ──────────────────────────────────────────
{
  const run = D.newRun();
  let total = 0;
  for (let L = 0; L < 3; L++) {
    const s = D.newLevel(run.level, R);
    eq(s.number, L + 1, `run reaches Level ${L + 1}`);
    s.relics.forEach((r) => r.tiles.forEach((t) => D.dig(s, t)));
    check(s.status === 'won', `Level ${L + 1} won by digging every relic tile`);
    total += D.levelScore(s);
    D.advance(run, s);
  }
  eq(run.total, total, 'running total adds each level');
  eq([run.level, run.cleared], [0, 3], 'after Level 3 it loops back to Level 1');
  // Perfect play: every pick finds a piece
  eq(D.levelScore((() => { const s = D.newLevel(0, R); s.relics.forEach((r) => r.tiles.forEach((t) => D.dig(s, t))); return s; })()), 800 + 8 * 50, 'perfect Level 1 scores 1,200');
}

// ── Portability: no page code in the engine ─────────────────────────────────
const src = (await import('node:fs')).readFileSync(new URL('../assets/js/relic-dig.js', import.meta.url), 'utf8');
const code = src.replace(/\/\/.*$/gm, '').replace(/typeof window !== 'undefined' \? window : globalThis/, '');
check(!/document|window|localStorage|fetch\(|XMLHttpRequest|addEventListener/.test(code), 'engine has no page, storage or network code');

console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
