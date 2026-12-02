// Minesweeper page. Rules (levels, safe first click, flood fill, win/lose) are in
// /assets/js/games.js; mine spots come from Rand in /assets/js/rand.js.
(function () {
  'use strict';
  const G = window.Games, R = window.Rand;
  const $ = (id) => document.getElementById(id);
  const PAW = '<svg class="ms-icon" viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="31" rx="10" ry="8.5" fill="currentColor"/><ellipse cx="12" cy="20" rx="4" ry="5" fill="currentColor"/><ellipse cx="19.5" cy="12.5" rx="4" ry="5" fill="currentColor"/><ellipse cx="28.5" cy="12.5" rx="4" ry="5" fill="currentColor"/><ellipse cx="36" cy="20" rx="4" ry="5" fill="currentColor"/></svg>';
  const HAIRBALL = '<svg class="ms-icon" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="25" r="13" fill="currentColor"/><path d="M24 6v6M24 38v6M7 25h6M35 25h6M11 12l5 5M32 33l5 5M37 12l-5 5M16 33l-5 5M15 7l3 6M33 43l-3-6M41 16l-6 3M7 34l6-3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M17 22c4-3 10-3 14 1M18 29c4 2 9 2 12-1" stroke="#fff" stroke-width="1.6" fill="none" opacity=".45"/></svg>';
  const CAT = {
    idle: 'Pick a level and press Start. Mind the hairballs.',
    play: 'Careful where you put your paws.',
    flag: ['Good call. Leave that one alone.', 'Paw print placed.'],
    lost: 'Ew. Found a hairball. Wasn\'t me, probably.',
    won: 'Garden cleared, not one hairball touched. Purr-fect.',
  };

  let level = 'beginner', b = G.minesNew(level), playing = false, mode = 'reveal', focusIdx = 0;
  const timer = G.timer((s) => { $('ms-time').textContent = G.clock(s); });
  const say = (line) => { $('ms-cat').textContent = Array.isArray(line) ? line[R.int(line.length)] : line; };
  const bestKey = () => G.best(`minesweeper-${level}`);
  const cells = () => $('ms-board').children;

  function showBest() {
    const t = bestKey().get();
    $('ms-best-level').textContent = G.MINE_LEVELS[level].name;
    $('ms-best').textContent = t != null ? `${G.clock(t)} (${G.duration(t)})` : 'none yet';
    $('ms-best-reset').disabled = ![...Object.keys(G.MINE_LEVELS)].some((l) => G.best(`minesweeper-${l}`).get() != null);
  }
  function counts() {
    const flags = b.flag.reduce((n, f) => n + f, 0);
    $('ms-left').textContent = String(b.mines - flags);
    $('ms-flags').textContent = String(flags);
  }

  // ── Drawing ────────────────────────────────────────────────────────────────
  function label(i) {
    const pos = `Row ${Math.floor(i / b.cols) + 1}, column ${(i % b.cols) + 1}`;
    if (b.open[i]) return b.mine[i] ? `${pos}: hairball` : b.count[i] ? `${pos}: ${b.count[i]}` : `${pos}: empty`;
    if ((b.lost || b.won) && b.mine[i]) return `${pos}: ${b.flag[i] ? 'flagged, ' : ''}hairball`;
    if (b.lost && b.flag[i]) return `${pos}: flagged, but no hairball`;
    return b.flag[i] ? `${pos}: flagged` : `${pos}: hidden`;
  }
  function paint(i) {
    const el = cells()[i];
    let cls = 'ms-cell', html = '';
    const ended = b.lost || b.won;
    if (b.open[i]) {
      cls += ' is-open';
      if (b.mine[i]) { cls += ' is-boom'; html = HAIRBALL; }
      else if (b.count[i]) { cls += ` n${b.count[i]}`; html = String(b.count[i]); }
    } else if (ended && b.mine[i]) {
      cls += b.flag[i] ? ' is-flag' : ' is-open is-mine';
      html = b.flag[i] ? PAW : HAIRBALL;
    } else if (b.flag[i]) {
      cls += ' is-flag' + (b.lost ? ' is-wrong' : '');
      html = PAW;
    }
    el.className = cls;
    el.innerHTML = html;
    el.setAttribute('aria-label', label(i));
  }
  function paintAll() { for (let i = 0; i < b.cols * b.rows; i++) paint(i); counts(); }

  // Cells fill the width, but never get smaller than 30px; then the board scrolls.
  function fit() {
    const avail = $('ms-scroll').clientWidth;
    // 2px gaps between cells and 2px padding each side.
    const cell = Math.max(30, Math.min(40, Math.floor((avail - 4 - (b.cols - 1) * 2) / b.cols)));
    $('ms-board').style.setProperty('--cell', `${cell}px`);
  }

  function build() {
    const board = $('ms-board');
    board.style.setProperty('--cols', String(b.cols));
    const frag = document.createDocumentFragment();
    for (let i = 0; i < b.cols * b.rows; i++) {
      const c = document.createElement('button');
      c.type = 'button';
      c.dataset.i = String(i);
      c.tabIndex = i === 0 ? 0 : -1;
      c.setAttribute('role', 'gridcell');
      frag.append(c);
    }
    board.replaceChildren(frag);
    focusIdx = 0;
    fit();
    paintAll();
    board.classList.toggle('is-idle', !playing);
  }

  // ── Playing ────────────────────────────────────────────────────────────────
  function start() {
    b = G.minesNew(level);
    playing = true;
    timer.stop();
    $('ms-time').textContent = '0:00';
    $('ms-result').hidden = true;
    $('ms-start').textContent = 'Restart';
    build();
    say(CAT.play);
    G.announce($('ms-announce'), `New ${G.MINE_LEVELS[level].name} game: ${b.cols} by ${b.rows}, ${b.mines} hairballs. Your first square is always safe.`);
    cells()[0].focus({ preventScroll: true });
  }
  function reveal(i) {
    if (!playing || b.flag[i] || b.open[i]) return;
    if (!timer.running) timer.start();
    const opened = G.minesReveal(b, i, R);
    if (!opened.length) return;
    if (b.lost || b.won) return finish();
    opened.forEach(paint);
    counts();
    G.announce($('ms-announce'), opened.length > 1 ? `Opened ${opened.length} squares.` : label(i));
  }
  function flag(i) {
    if (!playing || !G.minesFlag(b, i)) return;
    paint(i);
    counts();
    if (b.flag[i]) say(CAT.flag);
    G.announce($('ms-announce'), `${b.flag[i] ? 'Flagged' : 'Unflagged'}. ${G.minesLeft(b)} mines left.`);
  }
  function finish() {
    playing = false;
    const sec = timer.stop();
    if (b.won) for (let i = 0; i < b.flag.length; i++) if (b.mine[i]) b.flag[i] = 1;
    paintAll();
    $('ms-board').classList.add('is-idle');
    let text;
    if (b.won) {
      text = `You cleared the board in ${G.duration(sec)}!`;
      const prev = bestKey().get();
      if (prev == null || sec < prev) { bestKey().set(sec); text += prev != null ? ` That's a new best for ${G.MINE_LEVELS[level].name}, down from ${G.clock(prev)}.` : ` That's your first best time for ${G.MINE_LEVELS[level].name}.`; }
      say(CAT.won);
    } else {
      text = 'Game over: you hit a mine. Every hairball is shown now, and any flag in the wrong place is crossed out.';
      say(CAT.lost);
    }
    $('ms-result-text').textContent = text;
    $('ms-result').classList.toggle('is-lost', b.lost);
    $('ms-result').hidden = false;
    showBest();
    G.announce($('ms-announce'), text);
    $('ms-result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // ── Input: tap, right-click, long-press, keyboard ─────────────────────────
  const board = $('ms-board');
  let press = null;
  board.addEventListener('pointerdown', (e) => {
    const c = e.target.closest('.ms-cell');
    if (!c || e.pointerType === 'mouse') return;
    const i = Number(c.dataset.i);
    press = { i, x: e.clientX, y: e.clientY, long: false, t: setTimeout(() => { press.long = true; flag(i); if (navigator.vibrate) navigator.vibrate(15); }, 450) };
  });
  const cancel = (e) => { if (press && (!e || Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10)) { clearTimeout(press.t); if (!press.long) press = null; } };
  board.addEventListener('pointermove', cancel);
  board.addEventListener('pointercancel', () => cancel());
  board.addEventListener('pointerup', () => { if (press) clearTimeout(press.t); });
  board.addEventListener('click', (e) => {
    const c = e.target.closest('.ms-cell');
    if (!c) return;
    const i = Number(c.dataset.i);
    if (press && press.long && press.i === i) { press = null; return; } // the long-press already flagged it
    press = null;
    setFocus(i);
    if (mode === 'flag') flag(i); else reveal(i);
  });
  board.addEventListener('contextmenu', (e) => {
    const c = e.target.closest('.ms-cell');
    if (!c) return;
    e.preventDefault();
    if (press) return; // touch long-press handles its own flag
    flag(Number(c.dataset.i));
  });
  function setFocus(i) {
    const list = cells();
    if (list[focusIdx]) list[focusIdx].tabIndex = -1;
    focusIdx = i;
    list[i].tabIndex = 0;
  }
  board.addEventListener('keydown', (e) => {
    const c = e.target.closest('.ms-cell');
    if (!c) return;
    const i = Number(c.dataset.i), x = i % b.cols, y = Math.floor(i / b.cols);
    const moves = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (moves[e.key]) {
      e.preventDefault();
      const nx = Math.min(b.cols - 1, Math.max(0, x + moves[e.key][0])), ny = Math.min(b.rows - 1, Math.max(0, y + moves[e.key][1]));
      const n = ny * b.cols + nx;
      setFocus(n);
      cells()[n].focus();
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      flag(i);
    }
  });

  G.segmented($('ms-mode'), (v) => { mode = v; board.classList.toggle('is-flag-mode', v === 'flag'); });
  G.segmented($('ms-level'), (v) => {
    level = v; playing = false; timer.stop();
    b = G.minesNew(level);
    $('ms-time').textContent = '0:00';
    $('ms-result').hidden = true;
    $('ms-start').textContent = 'Start';
    build();
    say(CAT.idle);
    showBest();
  });
  $('ms-start').addEventListener('click', start);
  $('ms-again').addEventListener('click', start);
  $('ms-best-reset').addEventListener('click', () => {
    for (const l of Object.keys(G.MINE_LEVELS)) G.best(`minesweeper-${l}`).clear();
    showBest();
    G.announce($('ms-announce'), 'Best times cleared for every level.');
  });
  window.addEventListener('resize', fit);

  build();
  showBest();
})();
