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
    // A clay amphora with black bands: neck, body with a handle each side, foot.
    amphora: '<path d="M112 108C44 96 16 150 38 186c14 22 52 18 70 4" fill="none" stroke="#7C2D12" stroke-width="20" stroke-linecap="round"/><path d="M112 108C44 96 16 150 38 186c14 22 52 18 70 4" fill="none" stroke="#EA580C" stroke-width="10" stroke-linecap="round"/>'
      + '<path d="M188 108c68-12 96 42 74 78-14 22-52 18-70 4" fill="none" stroke="#7C2D12" stroke-width="20" stroke-linecap="round"/><path d="M188 108c68-12 96 42 74 78-14 22-52 18-70 4" fill="none" stroke="#EA580C" stroke-width="10" stroke-linecap="round"/>'
      + '<path d="M120 14h60v14h-8v58c38 14 30 52 30 92 0 40-16 70-36 82h-48c-20-12-36-42-36-82 0-40-8-78 30-92V28h-8Z" fill="#EA580C" stroke="#7C2D12" stroke-width="5" stroke-linejoin="round"/>'
      + '<path d="M102 150h96M100 196h100" stroke="#1C1917" stroke-width="12"/><path d="M104 173l12-10 12 10 12-10 12 10 12-10 12 10 12-10 12 10" fill="none" stroke="#1C1917" stroke-width="5"/>'
      + '<path d="M124 268h52l8 22h-68Z" fill="#C2410C" stroke="#7C2D12" stroke-width="5" stroke-linejoin="round"/>',
    // A silver goblet: a wide cup across the top row, a stem and a foot.
    goblet: '<path d="M14 18H286c-6 50-56 82-136 82S20 68 14 18Z" fill="#E2E8F0" stroke="#334155" stroke-width="5" stroke-linejoin="round"/><path d="M30 36h240" stroke="#94A3B8" stroke-width="6"/>'
      + '<path d="M150 46l14 14-14 16-14-16Z" fill="#2563EB" stroke="#1E3A8A" stroke-width="3"/><circle cx="80" cy="60" r="7" fill="#DC2626" stroke="#7F1D1D" stroke-width="2"/><circle cx="220" cy="60" r="7" fill="#DC2626" stroke="#7F1D1D" stroke-width="2"/>'
      + '<rect x="138" y="96" width="24" height="156" fill="#CBD5E1" stroke="#334155" stroke-width="4"/><ellipse cx="150" cy="160" rx="22" ry="12" fill="#E2E8F0" stroke="#334155" stroke-width="4"/>'
      + '<path d="M104 280c0-22 20-30 46-30s46 8 46 30Z" fill="#E2E8F0" stroke="#334155" stroke-width="5" stroke-linejoin="round"/>',
    // A dinosaur fossil bone, 1 × 3 tiles, upright or on its side.
    bone: '<path d="M38 52c-30-8-30-48 0-44 8-14 32-14 26 6 26-6 26 34 0 38v196c26 4 26 44 0 38 6 20-18 20-26 6-30 4-30-36 0-44Z" fill="#F5EBD7" stroke="#78716C" stroke-width="5" stroke-linejoin="round"/>'
      + '<path d="M44 90v120M56 110v80" stroke="#D6C7A8" stroke-width="5" stroke-linecap="round"/><path d="M30 140l8 6M62 230l-8 6M64 70l-6 6" stroke="#A8A29E" stroke-width="3"/>',
  };
  // Rare relics gleam: a few sparkles over each tile of the picture.
  const SPARKLE = (x, y, r) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#FFFBEB" stroke="#CA8A04" stroke-width="2"/>`;
  const sparkles = (r) => D.shapeFor(D.RELICS[r.id], false).map(([x, y]) => SPARKLE(x * 100 + 78, y * 100 + 22, 12) + SPARKLE(x * 100 + 24, y * 100 + 76, 7)).join('');
  // The sword and bone can lie on their side: the engine swaps x and y, so the picture does too.
  const art = (r) => {
    const body = ART[r.id] + (r.rare ? sparkles(r) : '');
    return r.sideways ? `<g transform="matrix(0 1 1 0 0 0)">${body}</g>` : body;
  };
  const slice = (r, j) => `<svg viewBox="${r.shape[j][0] * 100} ${r.shape[j][1] * 100} 100 100" aria-hidden="true" focusable="false">${art(r)}</svg>`;
  const relicName = (r) => (r.rare ? `rare ${r.name}` : r.name);
  const RelicName = (r) => (r.rare ? `Rare ${r.name}` : r.name);

  // ── The cat ────────────────────────────────────────────────────────────────
  const CAT = {
    idle: 'Press Start. I\'ll supervise the digging.',
    play: ['Dig there. No, there. I\'m pointing with my nose.', 'Read the numbers. They never lie.', 'I\'d help, but I just got comfortable.', 'Archaeology is mostly waiting. I\'m great at waiting.', 'Careful. Some of that dirt is my nap spot.', 'Start near the middle. Or don\'t. I\'m not your boss.'],
    piece: ['Ooh, something shiny.', 'Keep going, there\'s more of it.', 'A piece! Follow the picture.', 'Look which way it points. Dig that way.', 'That\'s not dirt. That\'s history.', 'Gently. Museums don\'t take broken things.'],
    dirt: ['Just dirt.', 'Nothing here. Check the number.', 'Dirt. My favorite. To nap on.', 'Plain old ground. Very comfy, very empty.', 'A zero would have been nicer, but fine.', 'Hmm. The number knows something.'],
    low: ['Three picks left. No pressure. Well, some pressure.', 'Make these picks count. I\'m watching. Mostly.', 'Low on picks. Think like a cat: patient.'],
    relic: (name) => [`${name}! That's a real find.`, `${name}! I'll put it on the museum shelf. Later.`, `${name}! Worth getting up for. Almost.`],
    rare: (name) => [`A rare ${name}! It's sparkling. I'm awake now.`, `Rare ${name}! I've only seen one of those in a dream.`],
    won: ['Every relic found. I\'ll take the credit, thanks.', 'All dug up. Nap break?', 'Flawless. I supervised perfectly.'],
    lost: ['Out of picks. Nap first, dig again after.', 'The relics will wait. They\'re good at that.', 'Buried for now. Even archaeologists have off days.'],
    cleared: 'All three levels! Best dig I\'ve ever watched.',
    daily: ['Today\'s dig is the same for everyone. Let\'s beat them.', 'One try a day. Make it a good one.', 'Fresh dig site. Smells like adventure. And dirt.'],
    dailyDone: ['That\'s today\'s dig done. Same time tomorrow?', 'Share it so your friends know how good we are.', 'Come back tomorrow. I\'ll keep the spot warm.'],
    newRelic: (name) => `A new ${name} for the museum! First one ever.`,
    sound: 'Sound on. Try not to wake me.',
  };
  const say = (line) => { $('rd-cat').textContent = Array.isArray(line) ? line[R.int(line.length)] : line; };

  // ── Kept on this device ────────────────────────────────────────────────────
  const store = (key, fallback) => ({
    get() { try { const v = localStorage.getItem(`lct-games-relic-dig-${key}`); return v == null ? fallback() : JSON.parse(v); } catch (e) { return fallback(); } },
    set(v) { try { localStorage.setItem(`lct-games-relic-dig-${key}`, JSON.stringify(v)); } catch (e) { /* not kept */ } },
    clear() { try { localStorage.removeItem(`lct-games-relic-dig-${key}`); } catch (e) { /* nothing to clear */ } },
  });
  const museum = store('museum', () => ({})); // { id: { n: times dug up, rare: rare ones } }
  const today = store('daily', () => null); // { key, digs: [tile, ...] } for the dig in progress or done
  const dailyLog = store('daily-log', () => ({})); // { '2026-12-05': { won, spare } }
  const soundPref = store('sound', () => false);
  const bestLevel = G.best('relic-dig-level'), bestScore = G.best('relic-dig-score');

  // ── Sound: made on the spot with the Web Audio API, off until switched on ──
  const Sound = (() => {
    let ctx = null, on = false, noiseBuf = null;
    const ready = () => {
      if (!on) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) {
        ctx = new AC();
        noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.25), ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    };
    const tone = (c, freq, start, dur, type = 'triangle', vol = 0.18, endFreq) => {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + start;
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(c.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    };
    return {
      set(v, later) { on = v; if (v && !later) ready(); },
      get on() { return on; },
      // A pick hitting packed dirt: a low thud and a short crunch.
      dig() {
        const c = ready(); if (!c) return;
        tone(c, 150, 0, 0.13, 'sine', 0.5, 50);
        const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
        src.buffer = noiseBuf;
        f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 0.9;
        g.gain.setValueAtTime(0.4, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        src.connect(f).connect(g).connect(c.destination);
        src.start(t); src.stop(t + 0.12);
      },
      // Pick meets metal: a small clink.
      piece() { const c = ready(); if (!c) return; tone(c, 1568, 0.05, 0.18, 'triangle', 0.12); tone(c, 2093, 0.08, 0.14, 'sine', 0.06); },
      // A whole relic: a rising fanfare.
      relic(rare) {
        const c = ready(); if (!c) return;
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(c, f, 0.08 + i * 0.09, i === 3 ? 0.45 : 0.16, 'triangle', 0.2));
        if (rare) [1318.5, 1568, 2093].forEach((f, i) => tone(c, f, 0.5 + i * 0.07, 0.3, 'sine', 0.09));
      },
      won() { const c = ready(); if (!c) return; [523.25, 659.25, 783.99].forEach((f) => tone(c, f, 0.55, 0.8, 'triangle', 0.12)); },
      lost() { const c = ready(); if (!c) return; tone(c, 392, 0.05, 0.25, 'triangle', 0.14); tone(c, 294, 0.3, 0.45, 'triangle', 0.14); },
    };
  })();

  // ── State ──────────────────────────────────────────────────────────────────
  let mode = 'levels'; // levels | daily
  let run = D.newRun(), s = null, phase = 'idle', toastT = null; // phase: idle | playing | won | lost
  let parked = null; // the Levels game, kept while the Daily Dig is open
  const board = $('rd-board');
  let focusIdx = 0; // the one tile in the tab order

  // ── Drawing ────────────────────────────────────────────────────────────────
  function tileLabel(i) {
    const pos = `Row ${Math.floor(i / s.size) + 1}, column ${(i % s.size) + 1}`;
    const k = s.owner[i];
    if (s.broken[i]) return k != null ? `${pos}: ${relicName(s.relics[k])} piece` : `${pos}: dirt, ${s.near[i]} relic ${s.near[i] === 1 ? 'piece' : 'pieces'} nearby`;
    if (phase === 'lost' && k != null) return `${pos}: missed ${relicName(s.relics[k])} piece`;
    return `${pos}, unbroken`;
  }
  function paintTile(i) {
    const el = $('rd-board').children[i];
    const k = s.owner[i];
    let cls = 'rd-tile', html = '';
    if (s.broken[i] && k != null) {
      cls += ` is-piece${s.relics[k].rare ? ' is-rare' : ''}`;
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
    focusIdx = 0; // a new board may be smaller than the last one
    board.classList.toggle('is-idle', phase !== 'playing');
    for (let i = 0; i < s.size * s.size; i++) paintTile(i);
  }
  // A relic's whole picture in a box of tiles. `found` (one flag per tile)
  // fills those tiles in; the rest stay a faded outline.
  function picture(r, found, opts = {}) {
    const [w, h] = D.bounds(r.shape);
    const cell = ([x, y], cls) => `<rect class="${cls}" x="${x * 100 + 5}" y="${y * 100 + 5}" width="90" height="90" rx="10"/>`;
    const id = `rd-clip-${opts.id}`;
    const pic = document.createElement('span');
    pic.className = 'rd-pic';
    pic.style.width = `calc(${w} * var(--sq))`;
    pic.style.height = `calc(${h} * var(--sq))`;
    pic.innerHTML = `<svg viewBox="0 0 ${w * 100} ${h * 100}" aria-hidden="true" focusable="false">`
      + `<defs><clipPath id="${id}">${r.shape.filter((_, j) => found[j]).map((c) => `<rect x="${c[0] * 100}" y="${c[1] * 100}" width="100" height="100"/>`).join('')}</clipPath></defs>`
      + r.shape.map((c) => cell(c, 'rd-bed')).join('')
      // The faded outline never sparkles, so a rare relic stays a surprise until you dig into it.
      + `<g class="${opts.silhouette ? 'rd-silhouette' : 'rd-ghost'}">${art({ ...r, rare: false })}</g><g clip-path="url(#${id})">${art(r)}</g>`
      + (opts.edges === false ? '' : r.shape.map((c, j) => cell(c, found[j] ? 'rd-edge is-found' : `rd-edge${opts.missed ? ' is-missed' : ''}`)).join(''))
      + '</svg>';
    return pic;
  }
  // The relic box: each relic's picture, faded until it's dug up, filling in
  // tile by tile as pieces are found.
  function drawRelics() {
    $('rd-relics').style.setProperty('--count', String(s.relics.length));
    $('rd-relics').classList.toggle('is-crowded', s.relics.length > 3);
    $('rd-relics').replaceChildren(...s.relics.map((r, k) => {
      const card = document.createElement('div');
      card.className = `rd-relic${r.done ? ' is-done' : ''}${r.rare && r.done ? ' is-rare' : ''}`;
      const n = r.found.filter(Boolean).length;
      const name = document.createElement('p');
      name.className = 'rd-relic-name';
      name.textContent = r.done ? RelicName(r) : r.name;
      const count = document.createElement('p');
      count.className = 'rd-relic-count';
      count.textContent = r.done ? `Found! ${n} of ${n}` : `${n} of ${r.tiles.length} found`;
      card.append(picture(r, r.found, { id: k, missed: phase === 'lost' }), name, count);
      return card;
    }));
  }
  function streak() {
    const log = dailyLog.get();
    let n = 0;
    const d = new Date();
    if (!log[D.dayKey(d)]) d.setDate(d.getDate() - 1); // today not played yet: count up to yesterday
    while (log[D.dayKey(d)] && log[D.dayKey(d)].won) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function drawStats() {
    const daily = mode === 'daily';
    $('rd-level').previousElementSibling.textContent = daily ? 'Daily Dig' : 'Level';
    $('rd-score').previousElementSibling.textContent = daily ? 'Win streak' : 'Score';
    $('rd-level').textContent = daily ? `#${s.number}` : String(s.number);
    $('rd-picks').textContent = String(s.picks);
    $('rd-score').textContent = daily ? `${streak()} ${streak() === 1 ? 'day' : 'days'}` : run.total.toLocaleString('en-US');
    $('rd-picks').closest('.gm-stat').classList.toggle('is-low', phase === 'playing' && s.picks <= 3);
  }
  function toast(text) {
    clearTimeout(toastT);
    $('rd-toast').textContent = text;
    $('rd-toast').classList.add('is-on');
    toastT = setTimeout(() => { $('rd-toast').classList.remove('is-on'); }, 2600);
  }
  function clearToast() { clearTimeout(toastT); $('rd-toast').classList.remove('is-on'); $('rd-toast').textContent = ''; }
  function showBest() {
    const lv = bestLevel.get(), sc = bestScore.get();
    $('rd-best-level').textContent = lv ? (lv >= 3 ? 'all 3 levels cleared' : `cleared Level ${lv}`) : 'none yet';
    $('rd-best-score').textContent = sc ? `${sc.toLocaleString('en-US')} points` : 'none yet';
    $('rd-best-reset').disabled = !lv && !sc;
  }

  // ── The museum: every relic you've dug up, kept on this device ─────────────
  function drawMuseum() {
    const kept = museum.get();
    const found = D.RELIC_IDS.filter((id) => kept[id] && kept[id].n);
    $('rd-museum-count').textContent = `${found.length} of ${D.RELIC_IDS.length} relics found`;
    $('rd-museum-reset').disabled = !found.length;
    $('rd-shelf').replaceChildren(...D.RELIC_IDS.map((id) => {
      const relic = D.RELICS[id], got = kept[id] || { n: 0, rare: 0 };
      const r = { id, name: relic.name, shape: D.shapeFor(relic, false), sideways: false, rare: got.rare > 0 };
      const li = document.createElement('li');
      li.className = `rd-exhibit${got.n ? '' : ' is-empty'}${got.rare ? ' is-rare' : ''}`;
      li.append(picture(r, r.shape.map(() => got.n > 0), { id: `m-${id}`, silhouette: true, edges: false }));
      const name = document.createElement('p');
      name.className = 'rd-relic-name';
      name.textContent = relic.name;
      const note = document.createElement('p');
      note.className = 'rd-relic-count';
      note.textContent = got.n ? `Dug up ${got.n} ${got.n === 1 ? 'time' : 'times'}` : (relic.daily ? 'Not found yet. Daily Dig only' : 'Not found yet');
      li.append(name, note);
      if (got.rare) {
        const rare = document.createElement('p');
        rare.className = 'rd-exhibit-rare';
        rare.textContent = got.rare === 1 ? '✦ 1 rare one' : `✦ ${got.rare} rare ones`;
        li.append(rare);
      }
      return li;
    }));
  }
  // Returns true if this was the first one ever.
  function addToMuseum(r) {
    const kept = museum.get();
    const got = kept[r.id] || { n: 0, rare: 0 };
    const first = !got.n;
    got.n++;
    if (r.rare) got.rare++;
    kept[r.id] = got;
    museum.set(kept);
    drawMuseum();
    return first;
  }

  // ── Playing ────────────────────────────────────────────────────────────────
  function showPanels() {
    const daily = mode === 'daily';
    $('rd-result').hidden = phase === 'playing' || phase === 'idle';
    $('rd-start').hidden = phase !== 'idle';
    $('rd-restart').hidden = daily || phase !== 'playing';
    $('rd-share').hidden = !daily;
    $('rd-next').hidden = daily;
    $('rd-share-note').textContent = '';
    $('rd-share-text').hidden = true;
  }
  function describe() {
    return `${s.relics.map((r) => `${r.name}, ${r.tiles.length} tiles${D.RELICS[r.id].turns ? (r.sideways ? ', lying on its side' : ', upright') : ''}`).join('; ')}. You have ${s.picks} picks.`;
  }
  function startLevel(levelIndex) {
    s = D.newLevel(levelIndex, R);
    phase = 'playing';
    clearToast();
    showPanels();
    buildBoard();
    drawRelics();
    drawStats();
    say(CAT.play);
    G.announce($('rd-announce'), `Level ${s.number}: a ${s.size} by ${s.size} dig site with ${s.relics.length} relics: ${describe()}`);
  }
  // Before Start, show the level ready, with its relics and picks, but no digging.
  function showReady() {
    s = D.newLevel(run.level, R);
    phase = 'idle';
    clearToast();
    showPanels();
    buildBoard();
    drawRelics();
    drawStats();
    $('rd-start').textContent = `Start Level ${s.number}`;
    say(CAT.idle);
  }

  // The Daily Dig: rebuilt from the date, then every dig made so far today is
  // replayed, so a reload carries on where you were and there's one try a day.
  function openDaily() {
    const key = D.dayKey();
    s = D.dailyLevel(key);
    const saved = today.get();
    const digs = saved && saved.key === key ? saved.digs : [];
    digs.forEach((i) => D.dig(s, i));
    phase = s.status === 'playing' ? (digs.length ? 'playing' : 'idle') : s.status;
    clearToast();
    showPanels();
    buildBoard();
    drawRelics();
    drawStats();
    $('rd-start').textContent = `Start Daily Dig #${s.number}`;
    if (phase === 'won' || phase === 'lost') dailyResult(false);
    else say(phase === 'idle' ? 'A new dig site, the same for everyone today. Press Start.' : CAT.daily);
  }
  function startDaily() {
    phase = 'playing';
    today.set({ key: s.daily, digs: [] });
    showPanels();
    $('rd-board').classList.remove('is-idle');
    say(CAT.daily);
    G.announce($('rd-announce'), `Daily Dig number ${s.number}: an ${s.size} by ${s.size} dig site with ${s.relics.length} relics: ${describe()} One try today.`);
  }

  function dig(i) {
    if (phase !== 'playing') return;
    const r = D.dig(s, i);
    if (r.kind === 'ignored') return;
    if (s.daily) { const saved = today.get(); if (saved && saved.key === s.daily) { saved.digs.push(i); today.set(saved); } }
    Sound.dig();
    paintTile(i);
    board.children[i].classList.add('is-breaking'); // the dirt crumbles away (CSS)
    drawStats();
    if (r.kind === 'piece') {
      const relic = s.relics[r.relic];
      drawRelics();
      if (r.completed) {
        Sound.relic(relic.rare);
        const first = addToMuseum(relic);
        toast(`${RelicName(relic)} found! +${r.bonus} picks`);
        say(first ? CAT.newRelic(relic.name) : relic.rare ? CAT.rare(relic.name) : CAT.relic(relic.name));
        if (!r.won) G.announce($('rd-announce'), `${RelicName(relic)} found! Plus ${r.bonus} picks. ${s.picks} picks left.${first ? ' New in your museum.' : ''}`);
      } else {
        Sound.piece();
        say(relic.found.filter(Boolean).length === 1 && relic.rare ? `It's sparkling. A rare ${relic.name}!` : CAT.piece);
        G.announce($('rd-announce'), `${relicName(relic)} piece. ${relic.found.filter(Boolean).length} of ${relic.tiles.length} found. ${s.picks} picks left.`);
      }
    } else {
      say(s.picks <= 3 ? CAT.low : CAT.dirt);
      G.announce($('rd-announce'), `Dirt, ${r.near}. ${s.picks} picks left.`);
    }
    if (r.won) { Sound.won(); s.daily ? dailyEnd() : win(); } else if (r.lost) { Sound.lost(); s.daily ? dailyEnd() : lose(); }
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
    $('rd-next').textContent = last ? 'Play again' : 'Next level';
    showPanels();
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
    showPanels();
    $('rd-board').classList.add('is-idle');
    say(CAT.lost);
    G.announce($('rd-announce'), `${$('rd-result-text').textContent} ${$('rd-result-score').textContent}`);
    $('rd-result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function dailyEnd() {
    phase = s.status;
    const log = dailyLog.get();
    log[s.daily] = { won: s.status === 'won', spare: s.picks };
    // Keep about a year of days.
    Object.keys(log).sort().slice(0, -400).forEach((k) => delete log[k]);
    dailyLog.set(log);
    dailyResult(true);
  }
  function untilTomorrow() {
    const now = new Date(), next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const min = Math.max(1, Math.round((next - now) / 60000)), h = Math.floor(min / 60), m = min % 60;
    return h ? `${h} ${h === 1 ? 'hour' : 'hours'}${m ? ` and ${m} ${m === 1 ? 'minute' : 'minutes'}` : ''}` : `${m} ${m === 1 ? 'minute' : 'minutes'}`;
  }
  function dailyResult(justNow) {
    if (phase === 'lost') for (let i = 0; i < s.size * s.size; i++) paintTile(i);
    drawRelics();
    drawStats();
    const won = phase === 'won';
    const done = s.relics.filter((r) => r.done).length;
    $('rd-result-text').textContent = won
      ? `Daily Dig #${s.number} complete! You found every relic with ${s.picks} ${s.picks === 1 ? 'pick' : 'picks'} to spare!`
      : `Out of picks: ${done} of ${s.relics.length} relics found today.`;
    $('rd-result-score').textContent = `${won ? '' : `The ${s.pieceTotal - s.piecesFound} relic tiles you missed are outlined on the board. `}A new dig opens tomorrow, in ${untilTomorrow()}.`;
    $('rd-result').classList.toggle('is-lost', !won);
    showPanels();
    $('rd-board').classList.add('is-idle');
    say(won && justNow ? CAT.won : CAT.dailyDone);
    if (justNow) {
      G.announce($('rd-announce'), `${$('rd-result-text').textContent} ${$('rd-result-score').textContent}`);
      $('rd-result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
  // What gets shared: how it went and the order of digs, never where the
  // relics are, so it doesn't spoil the dig for anyone else.
  function shareText() {
    const saved = today.get();
    const digs = saved && saved.key === s.daily ? saved.digs : [];
    const marks = digs.map((i) => (s.owner[i] != null ? '🟨' : '🟫'));
    const rows = [];
    for (let k = 0; k < marks.length; k += 10) rows.push(marks.slice(k, k + 10).join(''));
    const rare = s.relics.some((r) => r.rare && r.done);
    return [
      `Relic Dig Daily #${s.number} ⛏️`,
      s.status === 'won' ? `All ${s.relics.length} relics found, ${s.picks} ${s.picks === 1 ? 'pick' : 'picks'} to spare` : `${s.relics.filter((r) => r.done).length} of ${s.relics.length} relics found`,
      ...(rare ? ['✨ Found a rare relic!'] : []),
      ...rows,
      'https://lazycattools.com/games/relic-dig/',
    ].join('\n');
  }
  async function share() {
    const text = shareText();
    const note = $('rd-share-note');
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ text }); return; }
      await navigator.clipboard.writeText(text);
      note.textContent = 'Copied. Paste it into a message or post.';
    } catch (e) {
      if (e && e.name === 'AbortError') return; // closed the share sheet
      $('rd-share-text').textContent = text;
      $('rd-share-text').hidden = false;
      note.textContent = 'Copy this to share it:';
    }
  }

  function setMode(m) {
    if (m === mode) return;
    if (m === 'daily') { parked = { s, phase, run }; mode = 'daily'; openDaily(); return; }
    mode = 'levels';
    if (parked && parked.phase === 'playing') {
      ({ s, phase, run } = parked);
      clearToast();
      showPanels();
      buildBoard();
      drawRelics();
      drawStats();
      say(CAT.play);
    } else showReady();
    parked = null;
  }

  // ── Input ──────────────────────────────────────────────────────────────────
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
  $('rd-start').addEventListener('click', () => {
    if (mode === 'daily') startDaily(); else startLevel(run.level);
    board.children[0].focus({ preventScroll: true });
  });
  $('rd-next').addEventListener('click', () => startLevel(phase === 'lost' ? s.level : run.level));
  $('rd-restart').addEventListener('click', () => { if (phase === 'playing' && mode === 'levels') startLevel(s.level); });
  $('rd-share').addEventListener('click', share);
  $('rd-best-reset').addEventListener('click', () => { bestLevel.clear(); bestScore.clear(); showBest(); G.announce($('rd-announce'), 'Best score cleared.'); });
  $('rd-museum-reset').addEventListener('click', () => {
    if (!confirm('Empty your museum? Every relic you\'ve found will be cleared from this device.')) return;
    museum.clear();
    drawMuseum();
    G.announce($('rd-announce'), 'Museum emptied.');
  });
  const sound = $('rd-sound');
  const showSound = () => { sound.setAttribute('aria-pressed', String(Sound.on)); sound.textContent = Sound.on ? 'Sound: on' : 'Sound: off'; };
  sound.addEventListener('click', () => {
    Sound.set(!Sound.on);
    soundPref.set(Sound.on);
    showSound();
    if (Sound.on) { say(CAT.sound); Sound.piece(); }
  });
  G.segmented($('rd-mode'), setMode);

  // The sound choice is remembered, but audio only starts after a tap (browsers require it).
  if (soundPref.get()) Sound.set(true, true);
  showSound();
  showReady();
  showBest();
  drawMuseum();
})();
