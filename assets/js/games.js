// Shared logic for the Games section. Pure game rules first (also used by the
// Node test), then a few browser helpers: best scores on this device only, a
// timer and a screen-reader announcer. Randomness comes from /assets/js/rand.js
// (crypto, Fisher-Yates), passed in as `R` so the tests can use it too.
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;

  // ── Memory Match ───────────────────────────────────────────────────────────
  const MEMORY_LEVELS = {
    easy: { name: 'Easy', cols: 4, rows: 3 },
    medium: { name: 'Medium', cols: 4, rows: 4 },
    hard: { name: 'Hard', cols: 6, rows: 4 },
  };
  // A shuffled deck: each of the first `pairs` symbol ids twice.
  function memoryDeck(level, R) {
    const { cols, rows } = MEMORY_LEVELS[level];
    const pairs = (cols * rows) / 2;
    const ids = [];
    for (let i = 0; i < pairs; i++) ids.push(i, i);
    return R.shuffle(ids);
  }

  // ── Snake ──────────────────────────────────────────────────────────────────
  const SNAKE = {
    size: 20,
    startMs: 160, // time per step at the start
    speedUp: 0.98, // each food makes a step 2% shorter...
    minMs: 75, // ...down to this
    points: 10,
  };
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

  function snakeNew(R) {
    const mid = Math.floor(SNAKE.size / 2);
    const s = { body: [[mid, mid], [mid - 1, mid], [mid - 2, mid]], dir: 'right', next: 'right', food: null, eaten: 0, score: 0, alive: true };
    s.food = snakeFood(s, R);
    return s;
  }
  // A random empty cell for the food.
  function snakeFood(s, R) {
    const taken = new Set(s.body.map(([x, y]) => y * SNAKE.size + x));
    const free = [];
    for (let i = 0; i < SNAKE.size * SNAKE.size; i++) if (!taken.has(i)) free.push(i);
    if (!free.length) return null;
    const i = free[R.int(free.length)];
    return [i % SNAKE.size, Math.floor(i / SNAKE.size)];
  }
  // Ask to turn. Turning straight back into the snake is ignored.
  function snakeTurn(s, dir) {
    if (!DIRS[dir] || dir === OPPOSITE[s.dir]) return false;
    s.next = dir;
    return true;
  }
  // One step. Returns 'wall', 'self', 'ate' or 'moved'.
  function snakeStep(s, R) {
    s.dir = s.next;
    const [dx, dy] = DIRS[s.dir];
    const head = [s.body[0][0] + dx, s.body[0][1] + dy];
    if (head[0] < 0 || head[1] < 0 || head[0] >= SNAKE.size || head[1] >= SNAKE.size) { s.alive = false; return 'wall'; }
    const ate = s.food && head[0] === s.food[0] && head[1] === s.food[1];
    // The tail moves out of the way this step, unless the snake is growing.
    const body = ate ? s.body : s.body.slice(0, -1);
    if (body.some(([x, y]) => x === head[0] && y === head[1])) { s.alive = false; return 'self'; }
    s.body = [head, ...body];
    if (ate) {
      s.eaten++;
      s.score += SNAKE.points;
      s.food = snakeFood(s, R);
      return 'ate';
    }
    return 'moved';
  }
  const snakeMs = (eaten) => Math.max(SNAKE.minMs, SNAKE.startMs * Math.pow(SNAKE.speedUp, eaten));

  // ── Minesweeper ────────────────────────────────────────────────────────────
  const MINE_LEVELS = {
    beginner: { name: 'Beginner', cols: 9, rows: 9, mines: 10 },
    intermediate: { name: 'Intermediate', cols: 16, rows: 16, mines: 40 },
    expert: { name: 'Expert', cols: 30, rows: 16, mines: 99 },
  };
  function neighbors(i, cols, rows) {
    const x = i % cols, y = Math.floor(i / cols), out = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < cols && ny < rows) out.push(ny * cols + nx);
    }
    return out;
  }
  // A board waiting for its first click. Mines go in after it.
  function minesNew(level) {
    const { cols, rows, mines } = MINE_LEVELS[level];
    const n = cols * rows;
    return { level, cols, rows, mines, mine: new Uint8Array(n), count: new Uint8Array(n), open: new Uint8Array(n), flag: new Uint8Array(n), placed: false, opened: 0, lost: false, won: false, boom: -1 };
  }
  // Mines anywhere except the first cell clicked and its neighbors.
  function minesPlace(b, first, R) {
    const safe = new Set([first, ...neighbors(first, b.cols, b.rows)]);
    const spots = [];
    for (let i = 0; i < b.cols * b.rows; i++) if (!safe.has(i)) spots.push(i);
    for (const i of R.sample(spots, b.mines)) b.mine[i] = 1;
    for (let i = 0; i < b.cols * b.rows; i++) b.count[i] = neighbors(i, b.cols, b.rows).reduce((n, j) => n + b.mine[j], 0);
    b.placed = true;
  }
  // Reveal a cell. A 0 opens its neighbors, and theirs, like classic Minesweeper.
  // Returns the cells opened (empty if nothing happened).
  function minesReveal(b, i, R) {
    if (b.lost || b.won || b.open[i] || b.flag[i]) return [];
    if (!b.placed) minesPlace(b, i, R);
    if (b.mine[i]) { b.open[i] = 1; b.lost = true; b.boom = i; return [i]; }
    const opened = [], stack = [i];
    while (stack.length) {
      const c = stack.pop();
      if (b.open[c] || b.flag[c]) continue;
      b.open[c] = 1; b.opened++; opened.push(c);
      if (b.count[c] === 0) for (const nb of neighbors(c, b.cols, b.rows)) if (!b.open[nb] && !b.mine[nb]) stack.push(nb);
    }
    if (b.opened === b.cols * b.rows - b.mines) b.won = true;
    return opened;
  }
  function minesFlag(b, i) {
    if (b.lost || b.won || b.open[i]) return false;
    b.flag[i] = b.flag[i] ? 0 : 1;
    return true;
  }
  const minesLeft = (b) => b.mines - b.flag.reduce((n, f) => n + f, 0);

  // ── Word Search ────────────────────────────────────────────────────────────
  const WS_SIZE = 12, WS_WORDS = 8;
  // Across, down and both diagonals, each forwards and backwards.
  const WS_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  // Pick 8 words where none is part of another (so FOX and FOXES never share a puzzle).
  function wsPick(list, R, n = WS_WORDS) {
    for (let tries = 0; tries < 200; tries++) {
      const pick = R.sample(list, n);
      if (pick.every((w, i) => pick.every((v, j) => i === j || !v.includes(w)))) return pick;
    }
    throw new Error('word list too small to pick from');
  }
  // Place each word in a random direction and spot. Words may cross only where
  // the letters agree, so every word reads cleanly in its own direction.
  function wsBuild(words, R, size = WS_SIZE) {
    for (let attempt = 0; attempt < 100; attempt++) {
      const grid = new Array(size * size).fill('');
      const placed = [];
      let ok = true;
      for (const word of [...words].sort((a, b) => b.length - a.length)) {
        const spots = [];
        for (let d = 0; d < WS_DIRS.length; d++) {
          const [dx, dy] = WS_DIRS[d];
          for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
            const ex = x + dx * (word.length - 1), ey = y + dy * (word.length - 1);
            if (ex < 0 || ey < 0 || ex >= size || ey >= size) continue;
            let fits = true;
            for (let k = 0; k < word.length && fits; k++) {
              const c = grid[(y + dy * k) * size + (x + dx * k)];
              if (c && c !== word[k]) fits = false;
            }
            if (fits) spots.push([x, y, d]);
          }
        }
        if (!spots.length) { ok = false; break; }
        const [x, y, d] = spots[R.int(spots.length)];
        const [dx, dy] = WS_DIRS[d];
        const cells = [];
        for (let k = 0; k < word.length; k++) { const c = (y + dy * k) * size + (x + dx * k); grid[c] = word[k]; cells.push(c); }
        placed.push({ word, cells, dir: d });
      }
      if (!ok) continue;
      // Fill the gaps with random letters, and try again if they happen to spell
      // something rude in any direction. It's a puzzle for kids, too.
      const blanks = [];
      for (let i = 0; i < grid.length; i++) if (!grid[i]) blanks.push(i);
      for (let fill = 0; fill < 50; fill++) {
        for (const i of blanks) grid[i] = LETTERS[R.int(26)];
        if (!wsRude(grid, size)) return { size, grid, placed, words: [...words] };
      }
    }
    throw new Error('could not place the words');
  }
  // Words the random filler must never spell, in any direction.
  const RUDE = ['ASS', 'TIT', 'FAG', 'KKK', 'CUM', 'FUCK', 'SHIT', 'CUNT', 'DICK', 'COCK', 'PISS', 'TWAT', 'SLUT', 'NAZI', 'RAPE', 'PORN', 'DAMN', 'CRAP', 'BOOB', 'HELL', 'NIGGER', 'WHORE', 'BITCH'];
  function wsRude(grid, size) {
    const lines = [];
    const walk = (x, y, dx, dy) => { let s = ''; while (x >= 0 && y >= 0 && x < size && y < size) { s += grid[y * size + x]; x += dx; y += dy; } return s; };
    for (let i = 0; i < size; i++) {
      lines.push(walk(0, i, 1, 0), walk(i, 0, 0, 1), walk(i, 0, 1, 1), walk(0, i, 1, 1), walk(i, 0, -1, 1), walk(size - 1, i, -1, 1));
    }
    return lines.some((l) => { const r = [...l].reverse().join(''); return RUDE.some((w) => l.includes(w) || r.includes(w)); });
  }

  // The cells on a straight line (any of the 8 directions) from a to b, or null.
  function wsLine(a, b, size = WS_SIZE) {
    const ax = a % size, ay = Math.floor(a / size), bx = b % size, by = Math.floor(b / size);
    const dx = Math.sign(bx - ax), dy = Math.sign(by - ay);
    const lx = Math.abs(bx - ax), ly = Math.abs(by - ay);
    if (lx && ly && lx !== ly) return null;
    const len = Math.max(lx, ly) + 1, out = [];
    for (let k = 0; k < len; k++) out.push((ay + dy * k) * size + (ax + dx * k));
    return out;
  }
  // The unfound word those cells spell, forwards or backwards, or null.
  function wsMatch(puzzle, cells, found) {
    if (!cells || cells.length < 2) return null;
    const s = cells.map((c) => puzzle.grid[c]).join('');
    const r = [...s].reverse().join('');
    return puzzle.words.find((w) => !found.has(w) && (w === s || w === r)) || null;
  }

  // "3 minutes and 5 seconds", "45 seconds"
  function duration(sec) {
    const m = Math.floor(sec / 60), s = sec % 60;
    const p = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
    return m ? `${p(m, 'minute')} and ${p(s, 'second')}` : p(s, 'second');
  }
  const clock = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  const api = {
    MEMORY_LEVELS, memoryDeck,
    SNAKE, DIRS, OPPOSITE, snakeNew, snakeFood, snakeTurn, snakeStep, snakeMs,
    MINE_LEVELS, neighbors, minesNew, minesPlace, minesReveal, minesFlag, minesLeft,
    WS_SIZE, WS_WORDS, WS_DIRS, RUDE, wsRude, wsPick, wsBuild, wsLine, wsMatch,
    duration, clock,
  };
  if (isNode) { module.exports = api; return; }

  // ── Browser helpers ────────────────────────────────────────────────────────
  // Best scores live only in this browser's localStorage. If storage is blocked
  // (private mode), the game still works and just doesn't remember.
  api.best = function (key) {
    const k = `lct-games-${key}`;
    return {
      get() { try { const v = localStorage.getItem(k); return v == null ? null : Number(v); } catch (e) { return null; } },
      set(v) { try { localStorage.setItem(k, String(v)); } catch (e) { /* not kept */ } },
      clear() { try { localStorage.removeItem(k); } catch (e) { /* nothing to clear */ } },
    };
  };

  // A seconds counter that only runs while the game does.
  api.timer = function (onTick) {
    let start = 0, id = null, sec = 0;
    return {
      start() { this.stop(); start = Date.now(); sec = 0; onTick(0); id = setInterval(() => { const s = Math.floor((Date.now() - start) / 1000); if (s !== sec) { sec = s; onTick(s); } }, 250); },
      stop() { clearInterval(id); id = null; return sec; },
      get seconds() { return id ? Math.floor((Date.now() - start) / 1000) : sec; },
      get running() { return !!id; },
    };
  };

  // Tell screen readers once, without repeating on every change.
  api.announce = function (el, text) {
    el.textContent = '';
    setTimeout(() => { el.textContent = text; }, 40);
  };

  // Segmented buttons: [data-value] buttons, one pressed.
  api.segmented = function (group, onChange) {
    const btns = [...group.querySelectorAll('button[data-value]')];
    const set = (v) => btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === v)));
    btns.forEach((b) => b.addEventListener('click', () => { set(b.dataset.value); onChange(b.dataset.value); }));
    return { set };
  };

  root.Games = api;
})(typeof window !== 'undefined' ? window : globalThis);
