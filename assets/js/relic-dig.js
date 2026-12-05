// Relic Dig: the game rules, on their own.
//
// This file knows nothing about web pages: no DOM, no CSS, no site code. It's
// plain JavaScript that works in a browser (window.RelicDig), in Node (require)
// and could be dropped into a mobile app wrapper unchanged. The page only draws
// what these functions return and passes taps in.
//
// Randomness is passed in as `rng` ({ int(n) } giving 0..n-1). If none is given,
// the browser's crypto random numbers are used.
(function (root) {
  'use strict';

  // ── The relics ─────────────────────────────────────────────────────────────
  // Exact shapes: [x, y] tiles from the top-left of each relic's own box.
  const RELICS = {
    coin: { id: 'coin', name: 'Coin Hoard', cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
    sword: { id: 'sword', name: 'Ancient Sword', cells: [[0, 0], [0, 1], [0, 2], [0, 3]], turns: true }, // upright or on its side
    key: { id: 'key', name: 'Ancient Key', cells: [[0, 0], [0, 1], [0, 2], [1, 2]] },
    horseshoe: { id: 'horseshoe', name: 'Golden Horseshoe', cells: [[0, 0], [0, 2], [1, 0], [1, 1], [1, 2]] },
    // These three turn up only in the Daily Dig.
    amphora: { id: 'amphora', name: 'Clay Amphora', cells: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], daily: true }, // neck, body with two handles, foot
    goblet: { id: 'goblet', name: 'Silver Goblet', cells: [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]], daily: true }, // wide cup on a stem
    bone: { id: 'bone', name: 'Fossil Bone', cells: [[0, 0], [0, 1], [0, 2]], turns: true, daily: true },
  };
  const RELIC_IDS = Object.keys(RELICS);

  // ── The levels ─────────────────────────────────────────────────────────────
  const LEVELS = [
    { number: 1, size: 6, relics: ['coin', 'sword'], picks: 10 },
    { number: 2, size: 8, relics: ['coin', 'key', 'sword'], picks: 14 },
    { number: 3, size: 10, relics: ['coin', 'key', 'sword', 'horseshoe'], picks: 18 },
  ];
  // The Daily Dig: one 8 × 8 site a day, the same for everyone, with 3 relics
  // drawn from all of them and 2 picks more than the relic tiles (like Level 2).
  const DAILY = { size: 8, relics: 3, extraPicks: 2, first: '2026-12-05' };
  const RARE_ODDS = 20; // about 1 relic in 20 is a rare, gleaming one
  const BONUS_PICKS = 3; // for each relic fully uncovered
  const POINTS_PER_TILE = 100; // per relic tile found
  const POINTS_PER_PICK = 50; // per pick left when the level is won

  const cryptoRng = {
    int(n) {
      const c = (typeof crypto !== 'undefined' && crypto) || (typeof root !== 'undefined' && root.crypto);
      const limit = Math.floor(0x100000000 / n) * n, b = new Uint32Array(1);
      let x;
      do { c.getRandomValues(b); x = b[0]; } while (x >= limit);
      return x % n;
    },
  };

  // The shape a relic will actually have: the sword may be turned on its side.
  function shapeFor(relic, sideways) {
    return sideways ? relic.cells.map(([x, y]) => [y, x]) : relic.cells.map((c) => c.slice());
  }
  const bounds = (cells) => [Math.max(...cells.map((c) => c[0])) + 1, Math.max(...cells.map((c) => c[1])) + 1];

  // Every tile within one step (8 directions) of a tile.
  function around(i, size) {
    const x = i % size, y = Math.floor(i / size), out = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < size && ny < size) out.push(ny * size + nx);
    }
    return out;
  }

  // Place the level's relics at random. They never overlap, never hang off the
  // edge, and never touch, not even corner to corner, so there's always at
  // least one empty tile between two relics.
  function placeRelics(size, ids, rng = cryptoRng) {
    for (let attempt = 0; attempt < 500; attempt++) {
      const owner = new Array(size * size).fill(null); // relic index on each tile
      const blocked = new Set(); // tiles taken or touching a relic
      const placed = [];
      let ok = true;
      for (const id of ids) {
        const relic = RELICS[id];
        const sideways = relic.turns ? rng.int(2) === 1 : false;
        const shape = shapeFor(relic, sideways);
        const [w, h] = bounds(shape);
        const spots = [];
        for (let y = 0; y + h <= size; y++) for (let x = 0; x + w <= size; x++) {
          const tiles = shape.map(([cx, cy]) => (y + cy) * size + (x + cx));
          if (tiles.every((t) => !blocked.has(t))) spots.push(tiles);
        }
        if (!spots.length) { ok = false; break; }
        const tiles = spots[rng.int(spots.length)];
        const k = placed.length;
        tiles.forEach((t) => { owner[t] = k; blocked.add(t); around(t, size).forEach((n) => blocked.add(n)); });
        const rare = rng.int(RARE_ODDS) === 0;
        placed.push({ id, name: relic.name, shape, sideways, rare, tiles, found: tiles.map(() => false), done: false });
      }
      if (ok) return { owner, relics: placed };
    }
    throw new Error('could not place the relics');
  }

  // ── A level ────────────────────────────────────────────────────────────────
  function newLevel(levelIndex, rng = cryptoRng) {
    return makeLevel(LEVELS[levelIndex], levelIndex, rng);
  }
  function makeLevel(L, levelIndex, rng) {
    const { owner, relics } = placeRelics(L.size, L.relics, rng);
    const near = owner.map((_, i) => around(i, L.size).reduce((n, j) => n + (owner[j] != null ? 1 : 0), 0));
    return {
      level: levelIndex, number: L.number, size: L.size,
      picks: L.picks, startPicks: L.picks,
      owner, near, relics,
      broken: new Array(L.size * L.size).fill(false),
      piecesFound: 0, pieceTotal: relics.reduce((n, r) => n + r.tiles.length, 0),
      used: 0, bonus: 0,
      status: 'playing', // 'playing' | 'won' | 'lost'
    };
  }

  // Break one tile. Returns what happened, for the page to show:
  //   { kind: 'ignored' }                      already broken, or the level is over (no pick used)
  //   { kind: 'empty', near }                  dirt; `near` relic tiles touch it (0 to 8)
  //   { kind: 'piece', relic, completed, bonus } a relic piece; completed relics add bonus picks
  // plus `won` / `lost` when that tap ended the level.
  function dig(s, i) {
    if (s.status !== 'playing' || s.broken[i] || s.picks <= 0) return { kind: 'ignored' };
    s.broken[i] = true;
    s.picks--;
    s.used++;
    let out;
    const k = s.owner[i];
    if (k == null) out = { kind: 'empty', near: s.near[i] };
    else {
      const r = s.relics[k];
      r.found[r.tiles.indexOf(i)] = true;
      s.piecesFound++;
      out = { kind: 'piece', relic: k, completed: false, bonus: 0 };
      if (r.found.every(Boolean)) {
        r.done = true;
        s.picks += BONUS_PICKS;
        s.bonus += BONUS_PICKS;
        out.completed = true;
        out.bonus = BONUS_PICKS;
      }
    }
    // Finding the last relic tile wins at once, even with picks left.
    if (s.piecesFound === s.pieceTotal) { s.status = 'won'; out.won = true; }
    else if (s.picks === 0) { s.status = 'lost'; out.lost = true; }
    return out;
  }

  // ── The Daily Dig ──────────────────────────────────────────────────────────
  // A repeatable random sequence from a text seed (the date), so every player
  // gets the same dig on the same day without any server.
  function seededRng(text) {
    let h = 1779033703 ^ text.length;
    for (let i = 0; i < text.length; i++) { h = Math.imul(h ^ text.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    const next = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { int: (n) => Math.floor(next() * n) };
  }
  // "2026-12-05" for a Date, in the player's own time zone.
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  // Dig #1 is the first day; counts calendar days, so clock changes don't matter.
  const dailyNumber = (key) => Math.round((Date.UTC(...key.split('-').map((n, i) => Number(n) - (i === 1 ? 1 : 0))) - Date.UTC(2026, 11, 5)) / 86400000) + 1;
  function dailyLevel(key) {
    const rng = seededRng(`relic-dig-daily-${key}`);
    const pool = RELIC_IDS.slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = rng.int(i + 1); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    // Bigger relics first, so placement on the 8 × 8 site always works.
    const ids = pool.slice(0, DAILY.relics).sort((a, b) => RELICS[b].cells.length - RELICS[a].cells.length);
    const tiles = ids.reduce((n, id) => n + RELICS[id].cells.length, 0);
    const s = makeLevel({ number: dailyNumber(key), size: DAILY.size, relics: ids, picks: tiles + DAILY.extraPicks }, -1, rng);
    s.daily = key;
    return s;
  }

  // Score for a won level: 100 per relic tile plus 50 per pick left.
  const levelScore = (s) => (s.status === 'won' ? s.pieceTotal * POINTS_PER_TILE + s.picks * POINTS_PER_PICK : 0);
  const maxPicks = (levelIndex) => LEVELS[levelIndex].picks + LEVELS[levelIndex].relics.length * BONUS_PICKS;

  // ── A run: Levels 1 to 3, then back to Level 1 with a fresh layout ─────────
  function newRun() { return { level: 0, total: 0, cleared: 0 }; }
  // Call after a level is won. Returns the next level index (0 after Level 3).
  function advance(run, s) {
    run.total += levelScore(s);
    run.cleared = Math.max(run.cleared, s.level + 1);
    run.level = s.level + 1 < LEVELS.length ? s.level + 1 : 0;
    return run.level;
  }

  const api = { RELICS, RELIC_IDS, LEVELS, DAILY, RARE_ODDS, seededRng, dayKey, dailyNumber, dailyLevel, BONUS_PICKS, POINTS_PER_TILE, POINTS_PER_PICK, shapeFor, bounds, around, placeRelics, newLevel, dig, levelScore, maxPicks, newRun, advance };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RelicDig = api;
})(typeof window !== 'undefined' ? window : globalThis);
