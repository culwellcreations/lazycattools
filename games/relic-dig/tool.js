// Relic Dig page: draws the board and passes taps to the engine in
// /assets/js/relic-dig.js, which holds every rule. Page helpers (best score on
// this device, announcements) come from /assets/js/games.js.
(function () {
  'use strict';
  const D = window.RelicDig, G = window.Games, R = window.Rand;
  const $ = (id) => document.getElementById(id);

  // How each relic looks: one picture per relic, drawn in its own box at 100
  // units per tile, in the shape the engine uses. A broken relic tile shows its
  // own 100 × 100 window of that picture, so the picture runs on into the
  // tiles next to it and shows which way the relic goes.
  const coin = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.66}" fill="#FACC15" stroke="#854D0E" stroke-width="4"/><ellipse cx="${x}" cy="${y}" rx="${r * 0.6}" ry="${r * 0.38}" fill="none" stroke="#CA8A04" stroke-width="3"/>`;
  const ART = {
    // A heap of gold coins with two gems, 2 × 2 tiles.
    coin: '<path d="M10 192C12 120 50 40 100 22c50 18 88 98 90 170Z" fill="#A16207" opacity=".35"/>'
      + [[100, 36, 24], [64, 66, 24], [136, 66, 24], [100, 92, 27], [36, 112, 23], [164, 112, 23], [70, 126, 27], [130, 130, 27], [100, 158, 27], [34, 160, 25], [166, 160, 25], [66, 180, 22], [136, 182, 22]].map((c) => coin(...c)).join('')
      + '<path d="M90 66l10-12 10 12-10 14Z" fill="#DC2626" stroke="#7F1D1D" stroke-width="3"/><path d="M152 136l8-10 8 10-8 11Z" fill="#16A34A" stroke="#14532D" stroke-width="3"/>',
    // A sword, point up, 1 × 4 tiles: point, blade, blade and guard, grip and pommel.
    sword: '<path d="M50 8 66 44v240H34V44Z" fill="#E2E8F0" stroke="#334155" stroke-width="4" stroke-linejoin="round"/><path d="M50 40v236" stroke="#94A3B8" stroke-width="5" stroke-linecap="round"/>'
      + '<rect x="8" y="282" width="84" height="20" rx="8" fill="#D97706" stroke="#78350F" stroke-width="4"/><rect x="39" y="300" width="22" height="62" fill="#7C2D12" stroke="#431407" stroke-width="3"/>'
      + '<path d="M39 316h22M39 332h22M39 348h22" stroke="#C2410C" stroke-width="3"/><circle cx="50" cy="374" r="16" fill="#F59E0B" stroke="#78350F" stroke-width="4"/><circle cx="50" cy="374" r="5" fill="#DC2626"/>',
    // An old bronze key, L-shaped: ring at the top, teeth out to the right at the bottom.
    key: '<circle cx="50" cy="48" r="32" fill="none" stroke="#78350F" stroke-width="24"/><circle cx="50" cy="48" r="32" fill="none" stroke="#D97706" stroke-width="15"/>'
      + '<rect x="38" y="78" width="24" height="200" rx="6" fill="#D97706" stroke="#78350F" stroke-width="4"/><rect x="32" y="96" width="36" height="14" rx="5" fill="#B45309" stroke="#78350F" stroke-width="3"/>'
      + '<path d="M58 220H186v32h-16v26h-26v-26h-18v34h-26v-34H58Z" fill="#D97706" stroke="#78350F" stroke-width="4" stroke-linejoin="round"/>',
    // A golden horseshoe lying on its side, open to the left.
    horseshoe: '<path d="M10 52H78a98 98 0 0 1 0 196H10" fill="none" stroke="#78350F" stroke-width="54"/><path d="M10 52H78a98 98 0 0 1 0 196H10" fill="none" stroke="#FBBF24" stroke-width="40"/>'
      + '<path d="M10 52H78a98 98 0 0 1 0 196H10" fill="none" stroke="#FDE68A" stroke-width="6" transform="translate(0 -9)" opacity=".8"/>'
      + [[26, 52], [62, 52], [130, 74], [168, 124], [168, 176], [130, 226], [62, 248], [26, 248]].map(([x, y]) => `<rect x="${x - 4}" y="${y - 6}" width="8" height="12" rx="2" fill="#78350F"/>`).join(''),
  };
  // The sword can lie on its side: the engine swaps x and y, so the picture does too.
  const art = (r) => (r.sideways ? `<g transform="matrix(0 1 1 0 0 0)">${ART[r.id]}</g>` : ART[r.id]);
  const slice = (r, j) => `<svg viewBox="${r.shape[j][0] * 100} ${r.shape[j][1] * 100} 100 100" aria-hidden="true" focusable="false">${art(r)}</svg>`;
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
    let cls = 'rd-tile', html = '';
    if (s.broken[i] && k != null) {
      cls += ' is-piece';
      html = slice(s.relics[k], s.relics[k].tiles.indexOf(i));
    } else if (s.broken[i]) {
      cls += ` is-dirt n${s.near[i]}`;
      html = String(s.near[i]);
    } else if (phase === 'lost' && k != null) {
      cls += ' is-missed';
      html = slice(s.relics[k], s.relics[k].tiles.indexOf(i));
    }
    el.className = cls;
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
  // The relic box: each relic's picture, faded until it's dug up, filling in
  // tile by tile as pieces are found.
  function drawRelics() {
    $('rd-relics').style.setProperty('--count', String(s.relics.length));
    $('rd-relics').classList.toggle('is-crowded', s.relics.length > 3);
    $('rd-relics').replaceChildren(...s.relics.map((r, k) => {
      const [w, h] = D.bounds(r.shape);
      const card = document.createElement('div');
      card.className = `rd-relic${r.done ? ' is-done' : ''}`;
      const cell = ([x, y], cls) => `<rect class="${cls}" x="${x * 100 + 5}" y="${y * 100 + 5}" width="90" height="90" rx="10"/>`;
      const found = r.shape.filter((_, j) => r.found[j]);
      const missed = phase === 'lost';
      const pic = document.createElement('div');
      pic.className = 'rd-pic';
      pic.style.width = `calc(${w} * var(--sq))`;
      pic.style.height = `calc(${h} * var(--sq))`;
      pic.innerHTML = `<svg viewBox="0 0 ${w * 100} ${h * 100}" aria-hidden="true" focusable="false">`
        + `<defs><clipPath id="rd-clip-${k}">${found.map((c) => `<rect x="${c[0] * 100}" y="${c[1] * 100}" width="100" height="100"/>`).join('')}</clipPath></defs>`
        + r.shape.map((c) => cell(c, 'rd-bed')).join('')
        + `<g class="rd-ghost">${art(r)}</g><g clip-path="url(#rd-clip-${k})">${art(r)}</g>`
        + r.shape.map((c, j) => cell(c, r.found[j] ? 'rd-edge is-found' : `rd-edge${missed ? ' is-missed' : ''}`)).join('')
        + '</svg>';
      const n = r.found.filter(Boolean).length;
      const name = document.createElement('p');
      name.className = 'rd-relic-name';
      name.textContent = r.name;
      const count = document.createElement('p');
      count.className = 'rd-relic-count';
      count.textContent = r.done ? `Found! ${n} of ${n}` : `${n} of ${r.tiles.length} found`;
      card.append(pic, name, count);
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
    board.children[i].classList.add('is-breaking'); // the dirt crumbles away (CSS)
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
