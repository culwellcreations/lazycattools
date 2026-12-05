// Relic Dig balance check: a careful computer player plays many levels and we
// count how often it wins. It only uses what a player can see (broken tiles, the
// numbers, which relic each piece belongs to, the outlines), samples layouts that
// fit all of it, and digs the tile most likely to hold a relic piece.
// Run: node _build/sim-relic-dig.mjs [games per level] [picks per level, e.g. 10,14,18]
// Daily Dig instead of the levels: DAILY=1 node _build/sim-relic-dig.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const D = require('../assets/js/relic-dig.js');

const rng = { int: (n) => Math.floor(Math.random() * n) };
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rng.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// What the player knows about a level: the outlines (shapes, including which way
// the sword lies), broken tiles and what they showed.
function candidates(s, k) {
  const r = s.relics[k], size = s.size;
  const [w, h] = D.bounds(r.shape);
  const mine = new Set(r.tiles.filter((_, j) => r.found[j]));
  const out = [];
  for (let y = 0; y + h <= size; y++) for (let x = 0; x + w <= size; x++) {
    const tiles = r.shape.map(([cx, cy]) => (y + cy) * size + (x + cx));
    const set = new Set(tiles);
    if (![...mine].every((t) => set.has(t))) continue;
    // A broken tile inside this spot must be one of this relic's found pieces.
    if (tiles.some((t) => s.broken[t] && !mine.has(t))) continue;
    out.push(tiles);
  }
  return out;
}

function sampleLayouts(s, want = 160, budget = 4000) {
  const cands = s.relics.map((_, k) => candidates(s, k));
  const order = cands.map((c, k) => k).sort((a, b) => cands[a].length - cands[b].length);
  const numbers = [];
  for (let i = 0; i < s.size * s.size; i++) if (s.broken[i] && s.owner[i] == null) numbers.push([i, s.near[i]]);
  const samples = [];
  let steps = 0;
  while (samples.length < want && steps < budget) {
    steps++;
    const blocked = new Set(), pick = [];
    const go = (d) => {
      if (d === order.length) {
        const cover = new Set(pick.flat());
        return numbers.every(([i, n]) => D.around(i, s.size).reduce((c, j) => c + (cover.has(j) ? 1 : 0), 0) === n);
      }
      for (const tiles of shuffle(cands[order[d]].slice())) {
        if (tiles.some((t) => blocked.has(t))) continue;
        pick.push(tiles);
        const added = [];
        for (const t of tiles) for (const n of [t, ...D.around(t, s.size)]) if (!blocked.has(n)) { blocked.add(n); added.push(n); }
        // Prune: no revealed number may already be exceeded.
        const cover = new Set(pick.flat());
        const over = numbers.some(([i, n]) => D.around(i, s.size).reduce((c, j) => c + (cover.has(j) ? 1 : 0), 0) > n);
        if (!over && go(d + 1)) return true;
        pick.pop();
        added.forEach((n) => blocked.delete(n));
        if (++steps > budget) return false;
      }
      return false;
    };
    if (go(0)) samples.push(pick.flat());
    else break;
  }
  return samples;
}

function smartPick(s) {
  const samples = sampleLayouts(s);
  const n = s.size * s.size, score = new Array(n).fill(0);
  for (const layout of samples) for (const t of layout) score[t]++;
  let best = -1, bestScore = -1;
  for (let i = 0; i < n; i++) if (!s.broken[i] && score[i] > bestScore) { best = i; bestScore = score[i]; }
  if (best < 0 || bestScore === 0) { const open = [...Array(n).keys()].filter((i) => !s.broken[i]); best = open[rng.int(open.length)]; }
  return best;
}
// A sensible human: finish any relic it has started using that relic's shape;
// otherwise dig next to a number above 0, and never next to a 0.
function casualPick(s) {
  const n = s.size * s.size;
  for (let k = 0; k < s.relics.length; k++) {
    const r = s.relics[k];
    if (r.done || !r.found.some(Boolean)) continue;
    const count = new Array(n).fill(0);
    for (const tiles of candidates(s, k)) for (const t of tiles) if (!s.broken[t]) count[t]++;
    let best = -1;
    for (let i = 0; i < n; i++) if (count[i] && (best < 0 || count[i] > count[best])) best = i;
    if (best >= 0) return best;
  }
  const zeroNear = new Set(), hot = new Set();
  for (let i = 0; i < n; i++) if (s.broken[i] && s.owner[i] == null) for (const j of D.around(i, s.size)) (s.near[i] ? hot : zeroNear).add(j);
  const open = [...Array(n).keys()].filter((i) => !s.broken[i] && !zeroNear.has(i));
  const warm = open.filter((i) => hot.has(i));
  const pool = warm.length ? warm : open.length ? open : [...Array(n).keys()].filter((i) => !s.broken[i]);
  return pool[rng.int(pool.length)];
}
function randomPick(s) { const open = [...Array(s.size * s.size).keys()].filter((i) => !s.broken[i]); return open[rng.int(open.length)]; }

function play(levelIndex, picker, picks) {
  const s = levelIndex < 0 ? D.dailyLevel(D.dayKey(new Date(2026, 11, 5 + rng.int(3000)))) : D.newLevel(levelIndex, rng);
  if (picks) { s.picks = picks; s.startPicks = picks; }
  while (s.status === 'playing') D.dig(s, picker(s));
  return { won: s.status === 'won', found: s.piecesFound, total: s.pieceTotal, left: s.picks };
}

const games = Number(process.argv[2] || 200);
const override = process.argv[3] ? process.argv[3].split(',').map(Number) : [];
for (const L of process.env.DAILY ? [-1] : D.LEVELS.map((_, i) => i)) {
  for (const [label, picker] of (process.env.SENSIBLE_ONLY ? [['sensible player', casualPick]] : [['careful player', smartPick], ['sensible player', casualPick], ['random taps', randomPick]])) {
    let wins = 0, found = 0, total = 0;
    const n = label === 'careful player' ? games : games * 5;
    for (let g = 0; g < n; g++) { const r = play(L, picker, override[L]); wins += r.won; found += r.found; total += r.total; }
    console.log(`${L < 0 ? 'Daily Dig (8×8, 3 random relics, tiles + 2 picks)' : `Level ${L + 1} (${D.LEVELS[L].size}×${D.LEVELS[L].size}, ${override[L] || D.LEVELS[L].picks} picks)`}, ${label}: wins ${(100 * wins / n).toFixed(0)}% of ${n}, finds ${(100 * found / total).toFixed(0)}% of relic tiles on average`);
  }
}
