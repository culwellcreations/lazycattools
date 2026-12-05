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
  };

  // ── The levels ─────────────────────────────────────────────────────────────
  const LEVELS = [
    { number: 1, size: 6, relics: ['coin', 'sword'], picks: 10 },
    { number: 2, size: 8, relics: ['coin', 'key', 'sword'], picks: 14 },
    { number: 3, size: 10, relics: ['coin', 'key', 'sword', 'horseshoe'], picks: 18 },
  ];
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
        placed.push({ id, name: relic.name, shape, sideways, tiles, found: tiles.map(() => false), done: false });
      }
      if (ok) return { owner, relics: placed };
    }
    throw new Error('could not place the relics');
  }

  // ── A level ────────────────────────────────────────────────────────────────
  function newLevel(levelIndex, rng = cryptoRng) {
    const L = LEVELS[levelIndex];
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

  const api = { RELICS, LEVELS, BONUS_PICKS, POINTS_PER_TILE, POINTS_PER_PICK, shapeFor, bounds, around, placeRelics, newLevel, dig, levelScore, maxPicks, newRun, advance };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RelicDig = api;
})(typeof window !== 'undefined' ? window : globalThis);
