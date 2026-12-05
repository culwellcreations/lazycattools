// Relic Dig page: draws the board and passes taps to the engine in
// /assets/js/relic-dig.js, which holds every rule. Page helpers (best score on
// this device, announcements) come from /assets/js/games.js.
(function () {
  'use strict';
  const D = window.RelicDig, G = window.Games, R = window.Rand;
  const $ = (id) => document.getElementById(id);

  // How each relic looks: a color and a picture, so color is never the only clue.
  const S = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  const LOOK = {
    coin: { bg: '#FACC15', fg: '#713F12', svg: S('<circle cx="10" cy="10" r="6" fill="currentColor"/><circle cx="15" cy="15" r="6" fill="currentColor" stroke="#FACC15" stroke-width="1.6"/><path d="M15 12v6M13 13.5h3.2a1.3 1.3 0 0 1 0 2.6h-2.4a1.3 1.3 0 0 0 0 2.6H17" stroke="#FACC15" stroke-width="1.2" fill="none" stroke-linecap="round" transform="translate(0 -1.5) scale(1)"/>') },
    sword: { bg: '#CBD5E1', fg: '#1E293B', svg: S('<path d="M19 3h2v2L9.5 16.5l-2-2Z" fill="currentColor"/><path d="M5.5 13.5l5 5M7 19l-2 2M4.8 15.2 3 17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>') },
    shield: { bg: '#FCA5A5', fg: '#7F1D1D', svg: S('<path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5Z" fill="currentColor"/><path d="M12 5v14M7 10h10" stroke="#FCA5A5" stroke-width="1.6"/>') },
    crown: { bg: '#C4B5FD', fg: '#3B0764', svg: S('<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5Z" fill="currentColor"/><circle cx="12" cy="15" r="1.6" fill="#C4B5FD"/>') },
  };
  const CAT = {
    idle: 'Press Start. I\'ll supervise the digging.',
    play: ['Dig there. No, there. I\'m pointing with my nose.', 'Read the numbers. They never lie.', 'I\'d help, but this pickaxe is heavy.'],
    piece: ['Ooh, something shiny.', 'Keep going, there\'s more of it.', 'A piece! Follow the shape.'],
    dirt: ['Just dirt.', 'Nothing here. Check the number.', 'Dirt. My favorite. To nap on.'],
    relic: (name) => `${name}! That's a real find.`,
    won: 'Every relic found. I\'ll take the credit, thanks.',
    lost: 'Out of picks. Nap first, dig again after.',
    cleared: 'All three levels! Best dig I\'ve ever watched.',
  };
  const say = (line) => { $('rd-cat').textContent = Array.isArray(line) ? line[R.int(line.length)] : line; };

  let run = D.newRun(), s = null, phase = 'idle', toastT = null; // phase: idle | playing | won | lost
  const bestLevel = G.best('relic-dig-level'), bestScore = G.best('relic-dig-score');

  // ── Drawing ────────────────────────────────────────────────────────────────
  function tileLabel(i) {
    const pos = `Row ${Math.floor(i / s.size) + 1}, column ${(i % s.size) + 1}`;
    const k = s.owner[i];
    if (s.broken[i]) return k != null ? `${pos}: ${s.relics[k].name} piece` : `${pos}: dirt, ${s.near[i]} relic ${s.near[i] === 1 ? 'piece' : 'pieces'} nearby`;
    if (phase === 'lost' && k != null) return `${pos}: missed ${s.relics[k].name} piece`;
    return `${pos}, unbroken`;
  }
  function paintTile(i) {
    const el = $('rd-board').children[i];
    const k = s.owner[i];
    let cls = 'rd-tile', html = '', style = '';
    if (s.broken[i] && k != null) {
      const look = LOOK[s.relics[k].id];
      cls += ' is-piece';
      style = `--bg:${look.bg};--fg:${look.fg}`;
      html = look.svg;
    } else if (s.broken[i]) {
      cls += ` is-dirt n${s.near[i]}`;
      html = String(s.near[i]);
    } else if (phase === 'lost' && k != null) {
      const look = LOOK[s.relics[k].id];
      cls += ' is-missed';
      style = `--bg:${look.bg};--fg:${look.fg}`;
      html = look.svg;
    }
    el.className = cls;
    el.style.cssText = style;
    el.innerHTML = html;
    el.setAttribute('aria-label', tileLabel(i));
  }
  function buildBoard() {
    const board = $('rd-board');
    board.style.setProperty('--n', String(s.size));
    const frag = document.createDocumentFragment();
    for (let i = 0; i < s.size * s.size; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.i = String(i);
      b.tabIndex = i === 0 ? 0 : -1;
      b.setAttribute('role', 'gridcell');
      frag.append(b);
    }
    board.replaceChildren(frag);
    board.classList.toggle('is-idle', phase !== 'playing');
    for (let i = 0; i < s.size * s.size; i++) paintTile(i);
  }
  // The relic box: each relic's outline, filling in as pieces are found.
  function drawRelics() {
    $('rd-relics').style.setProperty('--count', String(s.relics.length));
    $('rd-relics').replaceChildren(...s.relics.map((r) => {
      const look = LOOK[r.id];
      const [w, h] = D.bounds(r.shape);
      const card = document.createElement('div');
      card.className = `rd-relic${r.done ? ' is-done' : ''}`;
      card.style.cssText = `--bg:${look.bg};--fg:${look.fg}`;
      const grid = document.createElement('div');
      grid.className = 'rd-shape';
      grid.style.gridTemplateColumns = `repeat(${w}, var(--sq))`;
      grid.style.gridTemplateRows = `repeat(${h}, var(--sq))`;
      grid.setAttribute('aria-hidden', 'true');
      r.shape.forEach(([x, y], j) => {
        const sq = document.createElement('span');
        sq.className = `rd-sq${r.found[j] ? ' is-found' : ''}${phase === 'lost' && !r.found[j] ? ' is-missed' : ''}`;
        sq.style.gridColumn = String(x + 1);
        sq.style.gridRow = String(y + 1);
        if (r.found[j]) sq.innerHTML = look.svg;
        grid.append(sq);
      });
      const n = r.found.filter(Boolean).length;
      const name = document.createElement('p');
      name.className = 'rd-relic-name';
      name.textContent = r.name;
      const count = document.createElement('p');
      count.className = 'rd-relic-count';
      count.textContent = r.done ? `Found! ${n} of ${n}` : `${n} of ${r.tiles.length} found`;
      card.append(grid, name, count);
      return card;
    }));
  }
  function drawStats() {
    $('rd-level').textContent = String(s.number);
    $('rd-picks').textContent = String(s.picks);
    $('rd-score').textContent = run.total.toLocaleString('en-US');
    $('rd-picks').closest('.gm-stat').classList.toggle('is-low', phase === 'playing' && s.picks <= 3);
  }
  function toast(text) {
    clearTimeout(toastT);
    $('rd-toast').textContent = text;
    $('rd-toast').classList.add('is-on');
    toastT = setTimeout(() => { $('rd-toast').classList.remove('is-on'); }, 2600);
  }
  function showBest() {
    const lv = bestLevel.get(), sc = bestScore.get();
    $('rd-best-level').textContent = lv ? (lv >= 3 ? 'all 3 levels cleared' : `cleared Level ${lv}`) : 'none yet';
    $('rd-best-score').textContent = sc ? `${sc.toLocaleString('en-US')} points` : 'none yet';
    $('rd-best-reset').disabled = !lv && !sc;
  }

  // ── Playing ────────────────────────────────────────────────────────────────
  function startLevel(levelIndex) {
    s = D.newLevel(levelIndex, R);
    phase = 'playing';
    $('rd-result').hidden = true;
    $('rd-start').hidden = true;
    $('rd-restart').hidden = false;
    clearTimeout(toastT);
    $('rd-toast').classList.remove('is-on');
    $('rd-toast').textContent = '';
    buildBoard();
    drawRelics();
    drawStats();
    say(CAT.play);
    G.announce($('rd-announce'), `Level ${s.number}: a ${s.size} by ${s.size} dig site with ${s.relics.length} relics: ${s.relics.map((r) => `${r.name}, ${r.tiles.length} tiles${r.id === 'sword' ? (r.sideways ? ', lying on its side' : ', upright') : ''}`).join('; ')}. You have ${s.picks} picks.`);
  }
  // Before Start, show Level 1 ready, with its relics and picks, but no digging.
  function showReady() {
    s = D.newLevel(run.level, R);
    phase = 'idle';
    buildBoard();
    drawRelics();
    drawStats();
    $('rd-start').textContent = `Start Level ${s.number}`;
  }

  function dig(i) {
    if (phase !== 'playing') return;
    const r = D.dig(s, i);
    if (r.kind === 'ignored') return;
    paintTile(i);
    drawStats();
    if (r.kind === 'piece') {
      const relic = s.relics[r.relic];
      drawRelics();
      if (r.completed) {
        toast(`${relic.name} found! +${r.bonus} picks`);
        say(CAT.relic(relic.name));
        if (!r.won) G.announce($('rd-announce'), `${relic.name} found! Plus ${r.bonus} picks. ${s.picks} picks left.`);
      } else {
        say(CAT.piece);
        G.announce($('rd-announce'), `${relic.name} piece. ${relic.found.filter(Boolean).length} of ${relic.tiles.length} found. ${s.picks} picks left.`);
      }
    } else {
      say(CAT.dirt);
      G.announce($('rd-announce'), `Dirt, ${r.near}. ${s.picks} picks left.`);
    }
    if (r.won) win();
    else if (r.lost) lose();
  }

  function win() {
    phase = 'won';
    const levelPts = D.levelScore(s);
    const finished = s.level;
    D.advance(run, s);
    const last = finished === D.LEVELS.length - 1;
    const spare = s.picks;
    $('rd-result-text').textContent = `Level complete! You found every relic with ${spare} ${spare === 1 ? 'pick' : 'picks'} to spare!`;
    let scoreText = `Level score: ${levelPts.toLocaleString('en-US')} (${s.pieceTotal} relic tiles × 100 + ${spare} picks × 50). Total: ${run.total.toLocaleString('en-US')}.`;
    if (last) scoreText += ' You cleared all 3 levels. Play again for a new layout.';
    $('rd-result-score').textContent = scoreText;
    $('rd-result').classList.remove('is-lost');
    $('rd-next').textContent = last ? 'Play again' : `Next level`;
    $('rd-result').hidden = false;
    $('rd-restart').hidden = true;
    // Best results, on this device only.
    if (run.cleared > (bestLevel.get() || 0)) bestLevel.set(run.cleared);
    if (run.total > (bestScore.get() || 0)) bestScore.set(run.total);
    showBest();
    drawStats();
    $('rd-board').classList.add('is-idle');
    say(last ? CAT.cleared : CAT.won);
    G.announce($('rd-announce'), `${$('rd-result-text').textContent} ${scoreText}`);
    $('rd-result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    if (last) run.total = 0; // the next round starts a fresh total
  }
  function lose() {
    phase = 'lost';
    for (let i = 0; i < s.size * s.size; i++) paintTile(i);
    drawRelics();
    drawStats();
    $('rd-result-text').textContent = 'Out of picks: the relics are still buried.';
    const left = s.pieceTotal - s.piecesFound;
    $('rd-result-score').textContent = `You found ${s.piecesFound} of ${s.pieceTotal} relic tiles. The ${left} you missed are outlined on the board. Try again for a new layout of Level ${s.number}.`;
    $('rd-result').classList.add('is-lost');
    $('rd-next').textContent = 'Try again';
    $('rd-result').hidden = false;
    $('rd-restart').hidden = true;
    $('rd-board').classList.add('is-idle');
    say(CAT.lost);
    G.announce($('rd-announce'), `${$('rd-result-text').textContent} ${$('rd-result-score').textContent}`);
    $('rd-result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // ── Input ──────────────────────────────────────────────────────────────────
  const board = $('rd-board');
  let focusIdx = 0;
  board.addEventListener('click', (e) => {
    const t = e.target.closest('.rd-tile');
    if (!t) return;
    const i = Number(t.dataset.i);
    board.children[focusIdx].tabIndex = -1;
    focusIdx = i;
    t.tabIndex = 0;
    dig(i);
  });
  board.addEventListener('keydown', (e) => {
    const t = e.target.closest('.rd-tile');
    const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!t || !m) return;
    e.preventDefault();
    const i = Number(t.dataset.i), x = i % s.size, y = Math.floor(i / s.size);
    const n = Math.min(s.size - 1, Math.max(0, y + m[1])) * s.size + Math.min(s.size - 1, Math.max(0, x + m[0]));
    board.children[focusIdx].tabIndex = -1;
    focusIdx = n;
    board.children[n].tabIndex = 0;
    board.children[n].focus();
  });
  $('rd-start').addEventListener('click', () => { startLevel(run.level); board.children[0].focus({ preventScroll: true }); });
  $('rd-next').addEventListener('click', () => startLevel(phase === 'lost' ? s.level : run.level));
  $('rd-restart').addEventListener('click', () => { if (phase === 'playing') startLevel(s.level); });
  $('rd-best-reset').addEventListener('click', () => { bestLevel.clear(); bestScore.clear(); showBest(); G.announce($('rd-announce'), 'Best score cleared.'); });

  showReady();
  showBest();
})();
