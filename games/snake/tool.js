// Snake page. Rules (movement, growth, speed) are in /assets/js/games.js; random
// food spots come from Rand in /assets/js/rand.js. Drawn on a canvas.
(function () {
  'use strict';
  const G = window.Games, R = window.Rand;
  const $ = (id) => document.getElementById(id);
  const N = G.SNAKE.size;
  const canvas = $('sn-board'), ctx = canvas.getContext('2d');
  const best = G.best('snake');
  const CAT = {
    idle: 'Press Start. Those fish won\'t chase themselves.',
    play: ['Fish! Fish! Fish!', 'Faster. I\'m starving.', 'Don\'t bump the wall.'],
    paused: 'Paused. Good time for a nap.',
    over: 'Ow. Okay, nap time.',
    record: 'A new best! Now that was worth getting up for.',
  };

  let s = null, timer = null, playing = false, paused = false, turns = [], px = 20;
  const say = (line) => { $('sn-cat').textContent = Array.isArray(line) ? line[R.int(line.length)] : line; };

  // ── Drawing ────────────────────────────────────────────────────────────────
  function size() {
    const css = canvas.getBoundingClientRect().width || 400;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(css * dpr);
    canvas.height = Math.round(css * dpr);
    px = canvas.width / N;
    draw();
  }
  function cell(x, y, inset, r, color) {
    const i = px * inset;
    ctx.fillStyle = color;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x * px + i, y * px + i, px - 2 * i, px - 2 * i, px * r);
    else ctx.rect(x * px + i, y * px + i, px - 2 * i, px - 2 * i); // older Safari
    ctx.fill();
  }
  function fish(x, y) {
    const cx = (x + 0.5) * px, cy = (y + 0.5) * px, u = px / 2;
    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.ellipse(cx - u * 0.12, cy, u * 0.62, u * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + u * 0.38, cy);
    ctx.lineTo(cx + u * 0.9, cy - u * 0.42);
    ctx.lineTo(cx + u * 0.9, cy + u * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx - u * 0.42, cy - u * 0.1, u * 0.11, 0, Math.PI * 2);
    ctx.fill();
  }
  // The cat's head, ears pointing the way it's going.
  function head(x, y, dir) {
    const cx = (x + 0.5) * px, cy = (y + 0.5) * px, u = px / 2;
    const ang = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[dir];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang + Math.PI / 2); // drawn facing up
    ctx.fillStyle = '#1C1C1C';
    ctx.beginPath(); ctx.moveTo(-u * 0.85, -u * 0.15); ctx.lineTo(-u * 0.75, -u * 1.0); ctx.lineTo(-u * 0.2, -u * 0.55); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(u * 0.85, -u * 0.15); ctx.lineTo(u * 0.75, -u * 1.0); ctx.lineTo(u * 0.2, -u * 0.55); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, u * 0.05, u * 0.86, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F59E0B';
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * u * 0.34, -u * 0.08, u * 0.16, u * 0.2, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#F9A8D4';
    ctx.beginPath(); ctx.moveTo(-u * 0.12, u * 0.28); ctx.lineTo(u * 0.12, u * 0.28); ctx.lineTo(0, u * 0.42); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x + y) % 2) { ctx.fillStyle = 'rgba(55, 48, 163, 0.045)'; ctx.fillRect(x * px, y * px, px, px); }
    if (!s) return;
    if (s.food) fish(s.food[0], s.food[1]);
    for (let i = s.body.length - 1; i > 0; i--) cell(s.body[i][0], s.body[i][1], 0.08, 0.32, i % 2 ? '#44403C' : '#57534E');
    head(s.body[0][0], s.body[0][1], s.dir);
  }

  // ── Game loop ──────────────────────────────────────────────────────────────
  function stats() {
    $('sn-score').textContent = String(s ? s.score : 0);
    $('sn-eaten').textContent = String(s ? s.eaten : 0);
  }
  function showBest() {
    const b = best.get() || 0;
    $('sn-best-top').textContent = String(b);
    $('sn-best').textContent = b ? `${b} points` : 'none yet';
    $('sn-best-reset').disabled = !b;
  }
  function tick() {
    if (turns.length) G.snakeTurn(s, turns.shift());
    const r = G.snakeStep(s, R);
    draw();
    if (r === 'wall' || r === 'self') return over(r);
    if (r === 'ate') { stats(); if (s.eaten % 5 === 1) say(CAT.play); }
    if (!s.food) return over('full');
    timer = setTimeout(tick, G.snakeMs(s.eaten));
  }
  function start() {
    clearTimeout(timer);
    s = G.snakeNew(R);
    turns = []; playing = true; paused = false;
    $('sn-result').hidden = true;
    $('sn-overlay').hidden = true;
    $('sn-pause').disabled = false;
    $('sn-pause').textContent = 'Pause';
    $('sn-start').textContent = 'Restart';
    stats();
    draw();
    say(CAT.play);
    G.announce($('sn-announce'), 'Game started. The snake is heading right.');
    timer = setTimeout(tick, G.snakeMs(0));
  }
  function over(why) {
    playing = false;
    clearTimeout(timer);
    $('sn-pause').disabled = true;
    const food = `${s.eaten} ${s.eaten === 1 ? 'piece' : 'pieces'} of food`;
    let text = why === 'full'
      ? `You filled the whole board! You scored ${s.score} points and ate ${food}!`
      : `Game over: you ${why === 'wall' ? 'hit the wall' : 'ran into your own tail'}. You scored ${s.score} points and ate ${food}!`;
    const prev = best.get() || 0;
    if (s.score > prev) { best.set(s.score); text += prev ? ` That's a new best score, up from ${prev}.` : ' That\'s your first best score.'; }
    $('sn-result-text').textContent = text;
    $('sn-result').classList.toggle('is-lost', why !== 'full');
    $('sn-result').hidden = false;
    say(s.score > prev && prev ? CAT.record : CAT.over);
    showBest();
    G.announce($('sn-announce'), text);
    $('sn-again').focus({ preventScroll: true });
    $('sn-result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function pause(on) {
    if (!playing || paused === on) return;
    paused = on;
    $('sn-pause').textContent = on ? 'Resume' : 'Pause';
    $('sn-overlay').innerHTML = on ? 'Paused. Press <strong>Resume</strong> or P' : '';
    $('sn-overlay').hidden = !on;
    say(on ? CAT.paused : CAT.play);
    G.announce($('sn-announce'), on ? 'Paused.' : 'Resumed.');
    if (on) clearTimeout(timer);
    else timer = setTimeout(tick, G.snakeMs(s.eaten));
  }
  // Up to two turns are remembered between steps, so quick turns aren't lost.
  function turn(dir) {
    if (!playing || paused) return;
    const last = turns.length ? turns[turns.length - 1] : s.dir;
    if (dir === last || dir === G.OPPOSITE[last] || turns.length >= 2) return;
    turns.push(dir);
  }

  const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
  document.addEventListener('keydown', (e) => {
    if (e.target.matches && e.target.matches('input, textarea, select')) return;
    if (e.key === 'p' || e.key === 'P') { if (playing) { pause(!paused); e.preventDefault(); } return; }
    const dir = KEYS[e.key];
    if (dir && playing) { e.preventDefault(); turn(dir); }
  });
  // Arrow buttons: act on touch-down so turns feel instant; a keyboard press
  // (Enter or Space on a focused button) arrives as a click.
  document.querySelectorAll('.sn-pad').forEach((b) => {
    b.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button === 0) { e.preventDefault(); turn(b.dataset.dir); } });
    b.addEventListener('click', (e) => { if (e.detail === 0) turn(b.dataset.dir); });
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
  $('sn-start').addEventListener('click', start);
  $('sn-again').addEventListener('click', start);
  $('sn-pause').addEventListener('click', () => pause(!paused));
  $('sn-best-reset').addEventListener('click', () => { best.clear(); showBest(); G.announce($('sn-announce'), 'Best score cleared.'); });
  window.addEventListener('resize', size);

  showBest();
  size();
})();
