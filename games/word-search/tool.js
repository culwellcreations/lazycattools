// Word Search page. Puzzle making (placement, directions, matching) is in
// /assets/js/games.js; the themed word lists are in /assets/js/word-search-themes.js.
(function () {
  'use strict';
  const G = window.Games, R = window.Rand, THEMES = window.WordSearchThemes.THEMES;
  const $ = (id) => document.getElementById(id);
  const N = G.WS_SIZE;
  // A different highlight for each found word. Found words are also crossed out in the list.
  const HUES = ['#FDE68A', '#BFDBFE', '#BBF7D0', '#FBCFE8', '#DDD6FE', '#FED7AA', '#A5F3FC', '#FECACA'];
  const CAT = {
    idle: 'Pick a theme and press Start. I already know where "nap" is.',
    play: 'Take your time. I\'m napping on the grid anyway.',
    found: ['Found one!', 'Good eyes.', 'That one was hiding.', 'Nice.'],
    won: 'All 8! Purr-fect. Now, about that nap.',
  };

  let theme = 'cats', puzzle = null, found = new Map(), playing = false, anchor = null, pending = null, drag = null, focusIdx = 0;
  const timer = G.timer((s) => { $('ws-time').textContent = G.clock(s); });
  const say = (line) => { $('ws-cat').textContent = Array.isArray(line) ? line[R.int(line.length)] : line; };
  const cells = () => $('ws-board').children;
  const title = (w) => w[0] + w.slice(1).toLowerCase();

  // ── Drawing ────────────────────────────────────────────────────────────────
  function build() {
    const board = $('ws-board');
    const frag = document.createDocumentFragment();
    for (let i = 0; i < N * N; i++) {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'ws-cell';
      c.dataset.i = String(i);
      c.tabIndex = i === 0 ? 0 : -1;
      c.setAttribute('role', 'gridcell');
      c.textContent = puzzle ? puzzle.grid[i] : '';
      c.setAttribute('aria-label', puzzle ? `Row ${Math.floor(i / N) + 1}, column ${(i % N) + 1}: ${puzzle.grid[i]}` : '');
      frag.append(c);
    }
    board.replaceChildren(frag);
    board.classList.toggle('is-idle', !playing);
    focusIdx = 0;
    paint();
  }
  function paint(sel = []) {
    const list = cells();
    const owner = new Map();
    [...found.values()].forEach(({ cells: cs, hue }) => cs.forEach((c) => owner.set(c, hue)));
    for (let i = 0; i < list.length; i++) {
      const hue = owner.get(i);
      list[i].style.background = hue || '';
      list[i].classList.toggle('is-found', !!hue);
      list[i].classList.toggle('is-sel', sel.includes(i));
      list[i].classList.toggle('is-start', pending === i);
    }
  }
  function drawList() {
    $('ws-list').replaceChildren(...(puzzle ? puzzle.words : []).map((w) => {
      const li = document.createElement('li');
      const f = found.get(w);
      li.className = f ? 'is-found' : '';
      if (f) li.style.setProperty('--hue', f.hue);
      li.innerHTML = f ? `<s>${title(w)}</s><span class="visually-hidden"> (found)</span>` : title(w);
      return li;
    }));
    $('ws-found').textContent = `${found.size} of ${G.WS_WORDS}`;
  }

  // ── Playing ────────────────────────────────────────────────────────────────
  function start() {
    const words = G.wsPick(THEMES[theme].words.map((w) => w.toUpperCase()), R);
    puzzle = G.wsBuild(words, R);
    found = new Map(); pending = null; playing = true;
    $('ws-result').hidden = true;
    $('ws-start').textContent = 'New puzzle';
    build();
    drawList();
    timer.start();
    say(CAT.play);
    G.announce($('ws-announce'), `New ${THEMES[theme].name} puzzle. Find these 8 words: ${puzzle.words.map(title).join(', ')}.`);
  }
  function tryWord(line) {
    const w = G.wsMatch(puzzle, line, found);
    if (!w) { if (line && line.length > 1) G.announce($('ws-announce'), 'That\'s not one of the words.'); return false; }
    found.set(w, { cells: line, hue: HUES[found.size % HUES.length] });
    paint();
    drawList();
    if (found.size === G.WS_WORDS) { win(); return true; }
    say(CAT.found);
    G.announce($('ws-announce'), `Found ${title(w)}. ${found.size} of ${G.WS_WORDS} words found.`);
    return true;
  }
  function win() {
    playing = false;
    const sec = timer.stop();
    const text = `You found all 8 words in ${G.duration(sec)}!`;
    $('ws-result-text').textContent = text;
    $('ws-result').hidden = false;
    $('ws-board').classList.add('is-idle');
    say(CAT.won);
    G.announce($('ws-announce'), text);
    $('ws-result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // Snap a drag to the nearest of the 8 directions, so a wobbly finger still
  // selects a straight line.
  function snapLine(a, b) {
    const ax = a % N, ay = Math.floor(a / N), bx = b % N, by = Math.floor(b / N);
    let dx = bx - ax, dy = by - ay;
    if (!dx && !dy) return [a];
    const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
    const len = Math.max(Math.abs(dx), Math.abs(dy));
    const sx = Math.round(Math.cos(ang)), sy = Math.round(Math.sin(ang));
    let ex = ax + sx * len, ey = ay + sy * len;
    // Keep it on the grid.
    while (ex < 0 || ey < 0 || ex >= N || ey >= N) { ex -= sx; ey -= sy; }
    return G.wsLine(a, ey * N + ex);
  }
  const cellAt = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest && el.closest('.ws-cell') ? Number(el.closest('.ws-cell').dataset.i) : null; };

  // ── Input: drag, tap first and last, keyboard ─────────────────────────────
  const board = $('ws-board');
  board.addEventListener('pointerdown', (e) => {
    if (!playing) return;
    const i = cellAt(e.clientX, e.clientY);
    if (i == null) return;
    e.preventDefault();
    board.setPointerCapture(e.pointerId);
    drag = { start: i, end: i, moved: false };
    paint(pending == null ? [i] : snapLine(pending, i));
  });
  board.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const i = cellAt(e.clientX, e.clientY);
    if (i == null || i === drag.end) return;
    drag.end = i; drag.moved = true;
    paint(snapLine(drag.start, i));
  });
  const endDrag = () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.moved) { pending = null; tryWord(snapLine(d.start, d.end)); paint(); return; }
    tap(d.start);
  };
  board.addEventListener('pointerup', endDrag);
  board.addEventListener('pointercancel', () => { drag = null; paint(); });
  // A tap (or Enter on a cell) picks the first letter, then the last.
  function tap(i) {
    if (!playing) return;
    if (pending == null) { pending = i; paint(); G.announce($('ws-announce'), `First letter: ${puzzle.grid[i]}. Now pick the last letter.`); return; }
    if (pending === i) { pending = null; paint(); return; }
    const line = snapLine(pending, i);
    pending = null;
    if (!tryWord(line)) paint();
  }
  board.addEventListener('click', (e) => { if (e.detail === 0) { const c = e.target.closest('.ws-cell'); if (c) tap(Number(c.dataset.i)); } });
  board.addEventListener('keydown', (e) => {
    const c = e.target.closest('.ws-cell');
    if (!c) return;
    const i = Number(c.dataset.i), x = i % N, y = Math.floor(i / N);
    const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!m) return;
    e.preventDefault();
    const n = Math.min(N - 1, Math.max(0, y + m[1])) * N + Math.min(N - 1, Math.max(0, x + m[0]));
    cells()[focusIdx].tabIndex = -1;
    focusIdx = n;
    cells()[n].tabIndex = 0;
    cells()[n].focus();
  });

  G.segmented($('ws-theme'), (v) => {
    theme = v; playing = false; puzzle = null; found = new Map(); pending = null;
    timer.stop();
    $('ws-time').textContent = '0:00';
    $('ws-result').hidden = true;
    $('ws-start').textContent = 'Start';
    build();
    drawList();
    say(CAT.idle);
  });
  $('ws-start').addEventListener('click', start);
  $('ws-again').addEventListener('click', start);

  build();
  drawList();
})();
