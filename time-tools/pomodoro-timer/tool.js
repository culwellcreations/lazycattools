// Pomodoro Timer page. Block order and clock text are shared in /assets/js/time-tools.js.
// Time is kept against the clock (an end time), not by counting ticks, so a slow
// background tab still finishes each block at the right moment.
(function () {
  'use strict';
  const T = window.TimeTools;
  const $ = (id) => document.getElementById(id);
  const BASE_TITLE = document.title;
  const MIN = 60000;

  const len = { focus: 25, short: 5, long: 15 };
  let block = { kind: 'focus', round: 1, done: 0 };
  let remaining = len.focus * MIN, running = false, endAt = 0, interval = 0;

  const full = (kind) => len[kind] * MIN;
  const fresh = () => !running && remaining === full(block.kind);

  function render() {
    const text = T.timerText(remaining);
    $('po-clock').textContent = text;
    $('po-block').textContent = T.blockLabel(block);
    $('po-count').querySelector('strong').textContent = block.done;
    document.querySelector('.tt-clock-wrap').dataset.kind = block.kind;
    document.title = fresh() && block.kind === 'focus' && block.round === 1 && !block.done ? BASE_TITLE : `(${text}) ${T.blockLabel(block)} | Pomodoro Timer`;
  }

  function tick() {
    if (!running) return;
    const now = Date.now();
    let ended = false;
    while (endAt - now <= 0) {
      block = T.nextBlock(block, true);
      endAt += full(block.kind);
      ended = true;
    }
    remaining = endAt - now;
    if (ended) {
      if ($('po-sound').checked) T.beep();
      T.announce($('po-announce'), `Time's up. ${T.blockLabel(block)} now, ${T.plural(len[block.kind], 'minute')}.`);
    }
    render();
  }

  function setRunning(on) {
    running = on;
    clearInterval(interval);
    if (on) {
      endAt = Date.now() + remaining;
      interval = setInterval(tick, 250);
    }
    $('po-start').textContent = on ? 'Pause' : 'Start';
    $('po-start').setAttribute('aria-pressed', String(on));
  }

  $('po-start').addEventListener('click', () => {
    if (running) { tick(); setRunning(false); T.announce($('po-announce'), `Paused with ${T.spoken(remaining)} left.`); }
    else {
      if ($('po-sound').checked) T.unlockSound();
      setRunning(true);
      T.announce($('po-announce'), `${T.blockLabel(block)} started, ${T.spoken(remaining)}.`);
    }
    render();
  });

  $('po-skip').addEventListener('click', () => {
    block = T.nextBlock(block, false);
    remaining = full(block.kind);
    if (running) endAt = Date.now() + remaining;
    T.announce($('po-announce'), `Skipped. ${T.blockLabel(block)}, ${T.plural(len[block.kind], 'minute')}.`);
    render();
  });

  $('po-reset').addEventListener('click', () => {
    setRunning(false);
    block = { kind: 'focus', round: 1, done: 0 };
    remaining = full('focus');
    T.announce($('po-announce'), 'Reset to Focus 1 of 4.');
    render();
  });

  // Length boxes: a bad value shows an error and keeps the last good one.
  ['focus', 'short', 'long'].forEach((kind) => {
    const input = $(`po-${kind}`);
    input.addEventListener('input', () => {
      const n = T.minutes(kind, input.value);
      const [lo, hi] = T.POMODORO[kind];
      input.setAttribute('aria-invalid', String(n === null));
      if (n === null) { T.setError($('po-error'), `${$(`po-${kind}`).labels[0].firstChild.textContent.trim()} must be a whole number from ${lo} to ${hi} minutes.`); return; }
      if (!document.querySelector('.tt-settings [aria-invalid="true"]')) T.setError($('po-error'), '');
      const wasFresh = fresh();
      len[kind] = n;
      if (wasFresh && block.kind === kind) { remaining = full(kind); render(); }
    });
  });

  $('po-sound').addEventListener('change', (e) => { if (e.target.checked) T.unlockSound(); });
  T.onVisible(tick);
  render();
})();
