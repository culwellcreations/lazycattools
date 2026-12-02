// Memory Match page. Rules (deck, levels) are in /assets/js/games.js; the shuffle
// is Rand.shuffle from /assets/js/rand.js.
(function () {
  'use strict';
  const G = window.Games, R = window.Rand;
  const $ = (id) => document.getElementById(id);

  // Cat-themed card faces, drawn as simple shapes, each with its own color and name.
  const S = (body) => `<svg viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;
  const SYMBOLS = [
    { name: 'Fish', color: '#2563EB', svg: S('<path d="M6 24c6-9 18-11 28-4l8-6v20l-8-6C24 35 12 33 6 24Z" fill="currentColor"/><circle cx="15" cy="22" r="2.2" fill="#fff"/>') },
    { name: 'Yarn', color: '#DB2777', svg: S('<circle cx="22" cy="24" r="15" fill="currentColor"/><path d="M10 18c8 2 17 10 21 18M12 30c6-8 14-14 23-14M18 10c2 10 0 20-6 26" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/><path d="M36 33c4 2 6 6 5 9" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>') },
    { name: 'Paw', color: '#92400E', svg: S('<ellipse cx="24" cy="31" rx="10" ry="8.5" fill="currentColor"/><ellipse cx="12" cy="20" rx="4" ry="5" fill="currentColor"/><ellipse cx="19.5" cy="12.5" rx="4" ry="5" fill="currentColor"/><ellipse cx="28.5" cy="12.5" rx="4" ry="5" fill="currentColor"/><ellipse cx="36" cy="20" rx="4" ry="5" fill="currentColor"/>') },
    { name: 'Mouse', color: '#4B5563', svg: S('<path d="M8 32c0-9 8-15 17-15s15 6 15 13H8Z" fill="currentColor"/><circle cx="30" cy="15" r="5" fill="currentColor"/><circle cx="36" cy="25" r="1.8" fill="#fff"/><path d="M8 31c-4 0-6 4-3 7" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>') },
    { name: 'Milk', color: '#0284C7', svg: S('<path d="M6 22h36c0 10-8 17-18 17S6 32 6 22Z" fill="currentColor"/><ellipse cx="24" cy="22" rx="18" ry="5" fill="#E0F2FE" stroke="currentColor" stroke-width="2"/><path d="M14 13c2-3 4-3 6 0M26 10c2-3 4-3 6 0" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>') },
    { name: 'Bell', color: '#CA8A04', svg: S('<path d="M12 33c3-3 3-7 3-12a9 9 0 0 1 18 0c0 5 0 9 3 12H12Z" fill="currentColor"/><rect x="10" y="33" width="28" height="4" rx="2" fill="currentColor"/><circle cx="24" cy="40" r="3" fill="currentColor"/><circle cx="24" cy="9" r="2.5" fill="currentColor"/>') },
    { name: 'Cat', color: '#1C1C1C', svg: S('<path d="M9 8l9 9h12l9-9v20c0 9-7 14-15 14S9 37 9 28Z" fill="currentColor"/><ellipse cx="18" cy="26" rx="2.5" ry="3" fill="#FBBF24"/><ellipse cx="30" cy="26" rx="2.5" ry="3" fill="#FBBF24"/><path d="M22 32h4l-2 2Z" fill="#F9A8D4"/>') },
    { name: 'Bird', color: '#16A34A', svg: S('<path d="M8 28c0-9 7-15 16-15 6 0 10 3 12 7l6 1-5 4c0 8-7 13-15 13-7 0-14-3-14-10Z" fill="currentColor"/><circle cx="31" cy="20" r="1.8" fill="#fff"/><path d="M14 26c4 4 10 5 14 2" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>') },
    { name: 'Feather', color: '#7C3AED', svg: S('<path d="M38 6C22 8 12 20 12 34l-4 8 2 1 4-7c14 0 24-10 26-30Z" fill="currentColor"/><path d="M36 9 13 37" stroke="#fff" stroke-width="1.8" opacity=".75"/>') },
    { name: 'Box', color: '#B45309', svg: S('<path d="M6 16 24 9l18 7v20l-18 7-18-7Z" fill="currentColor"/><path d="M6 16l18 7 18-7M24 23v20" stroke="#FDE68A" stroke-width="2" fill="none"/>') },
    { name: 'Fishbone', color: '#0F766E', svg: S('<path d="M6 24h30" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><path d="M13 16l4 8-4 8M21 15l4 9-4 9M29 16l4 8-4 8" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="40" cy="24" r="4" fill="currentColor"/>') },
    { name: 'Moon', color: '#3730A3', svg: S('<path d="M30 6a18 18 0 1 0 12 30A15 15 0 0 1 30 6Z" fill="currentColor"/><path d="M8 12h5l-5 5h5M15 4h4l-4 4h4" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/>') },
  ];
  const CAT = {
    idle: 'Pick a level and press Start. I\'ll watch.',
    play: 'Take your time. I\'m not going anywhere.',
    match: ['Ooh, a pair.', 'Nice one.', 'That\'s a match.', 'I knew that one.'],
    miss: ['Not those two.', 'Close. Try again.', 'Hmm. Nope.'],
    win: 'All pairs found. Purr-fect. Wake me for the next round.',
  };

  let level = 'medium', deck = [], up = [], done = new Set(), moves = 0, lock = false, playing = false, flipBack = null;
  const timer = G.timer((s) => { $('mm-time').textContent = G.clock(s); });
  const say = (line) => { $('mm-cat').textContent = Array.isArray(line) ? line[R.int(line.length)] : line; };
  const pairs = () => deck.length / 2;
  const bestKey = () => G.best(`memory-${level}`);

  function showBest() {
    const b = bestKey().get();
    $('mm-best-level').textContent = G.MEMORY_LEVELS[level].name;
    $('mm-best').textContent = b ? `${b} moves` : 'none yet';
    $('mm-best-reset').disabled = !b;
  }
  function counters() {
    $('mm-moves').textContent = String(moves);
    $('mm-found').textContent = `${done.size / 2} of ${pairs()}`;
  }

  function cardHtml(i, faceUp) {
    const sym = SYMBOLS[deck[i]];
    return `<span class="mm-face mm-front" style="color:${sym.color}">${sym.svg}<span class="mm-word">${sym.name}</span></span><span class="mm-face mm-back" aria-hidden="true"></span>`;
  }
  function label(i) {
    const n = i + 1;
    if (done.has(i)) return `Card ${n}: ${SYMBOLS[deck[i]].name}, matched`;
    if (up.includes(i)) return `Card ${n}: ${SYMBOLS[deck[i]].name}`;
    return `Card ${n}, face down`;
  }
  function draw(i) {
    const b = $('mm-board').children[i];
    b.classList.toggle('is-up', up.includes(i) || done.has(i));
    b.classList.toggle('is-done', done.has(i));
    b.setAttribute('aria-label', label(i));
  }

  // Lay out the cards: face down until Start.
  function layout(active) {
    const { cols } = G.MEMORY_LEVELS[level];
    const board = $('mm-board');
    board.dataset.cols = String(cols);
    board.replaceChildren(...deck.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mm-card';
      b.innerHTML = cardHtml(i);
      b.disabled = !active;
      b.addEventListener('click', () => flip(i));
      return b;
    }));
    deck.forEach((_, i) => draw(i));
  }

  function start() {
    clearTimeout(flipBack);
    deck = G.memoryDeck(level, R);
    up = []; done = new Set(); moves = 0; lock = false; playing = true;
    $('mm-result').hidden = true;
    layout(true);
    counters();
    timer.start();
    say(CAT.play);
    $('mm-start').textContent = 'Restart';
    G.announce($('mm-announce'), `New game, ${G.MEMORY_LEVELS[level].name}: ${deck.length} cards face down.`);
    $('mm-board').children[0].focus();
  }

  function flip(i) {
    if (!playing || lock || done.has(i) || up.includes(i)) return;
    up.push(i);
    draw(i);
    if (up.length < 2) { G.announce($('mm-announce'), SYMBOLS[deck[i]].name); return; }
    moves++;
    counters();
    const [a, b] = up;
    if (deck[a] === deck[b]) {
      done.add(a); done.add(b); up = [];
      draw(a); draw(b);
      counters();
      if (done.size === deck.length) return win();
      say(CAT.match);
      G.announce($('mm-announce'), `${SYMBOLS[deck[i]].name}. A match! ${done.size / 2} of ${pairs()} pairs found.`);
    } else {
      lock = true;
      say(CAT.miss);
      G.announce($('mm-announce'), `${SYMBOLS[deck[i]].name}. Not a match.`);
      flipBack = setTimeout(() => { up = []; draw(a); draw(b); lock = false; }, 1000);
    }
  }

  function win() {
    playing = false;
    const sec = timer.stop();
    const when = sec < 60 ? `${sec} ${sec === 1 ? 'second' : 'seconds'}` : G.duration(sec);
    const text = `You found all the pairs in ${moves} moves and ${when}!`;
    const prev = bestKey().get();
    let extra = '';
    if (!prev || moves < prev) { bestKey().set(moves); extra = prev ? ` That's a new best for ${G.MEMORY_LEVELS[level].name}, down from ${prev}.` : ` That's your first best score for ${G.MEMORY_LEVELS[level].name}.`; }
    $('mm-result-text').textContent = text + extra;
    $('mm-result').hidden = false;
    say(CAT.win);
    showBest();
    G.announce($('mm-announce'), text + extra);
    $('mm-again').focus();
  }

  G.segmented($('mm-level'), (v) => {
    level = v;
    clearTimeout(flipBack);
    timer.stop();
    playing = false;
    deck = G.memoryDeck(level, R);
    up = []; done = new Set(); moves = 0; lock = false;
    layout(false);
    counters();
    $('mm-time').textContent = '0:00';
    $('mm-result').hidden = true;
    $('mm-start').textContent = 'Start';
    say(CAT.idle);
    showBest();
  });
  $('mm-start').addEventListener('click', start);
  $('mm-again').addEventListener('click', start);
  $('mm-best-reset').addEventListener('click', () => {
    bestKey().clear();
    showBest();
    G.announce($('mm-announce'), `Best score for ${G.MEMORY_LEVELS[level].name} cleared.`);
  });

  deck = G.memoryDeck(level, R);
  layout(false);
  counters();
  showBest();
})();
