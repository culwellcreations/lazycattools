// Stopwatch page. Clock text and lap marks are shared in /assets/js/time-tools.js.
// Time is measured against performance.now(), so slow background ticks don't drift it.
(function () {
  'use strict';
  const T = window.TimeTools;
  const $ = (id) => document.getElementById(id);

  let base = 0, startedAt = 0, running = false, interval = 0;
  let laps = [], lastLapTotal = 0;

  const elapsed = () => base + (running ? performance.now() - startedAt : 0);

  function render() { $('sw-clock').textContent = T.stopwatchText(elapsed()); }

  function renderLaps() {
    const marks = T.lapMarks(laps.map((l) => l.lap));
    const rows = laps.map((l, i) => {
      const tag = i === marks.fastest ? 'fastest' : i === marks.slowest ? 'slowest' : '';
      const badge = tag ? ` <span class="tt-tag tt-${tag}">${tag === 'fastest' ? 'Fastest' : 'Slowest'}</span>` : '';
      return `<tr${tag ? ` class="is-${tag}"` : ''}><td>${i + 1}${badge}</td><td>${T.stopwatchText(l.lap)}</td><td>${T.stopwatchText(l.total)}</td></tr>`;
    }).reverse();
    $('sw-lap-rows').innerHTML = rows.join('');
    $('sw-laps').hidden = !laps.length;
  }

  function setRunning(on) {
    if (on) { startedAt = performance.now(); interval = setInterval(render, 50); }
    else { base = elapsed(); clearInterval(interval); }
    running = on;
    $('sw-start').textContent = on ? 'Pause' : (base ? 'Resume' : 'Start');
    $('sw-start').setAttribute('aria-pressed', String(on));
    $('sw-lap').disabled = !on;
    $('sw-reset').disabled = on || !base;
    render();
  }

  $('sw-start').addEventListener('click', () => {
    setRunning(!running);
    T.announce($('sw-announce'), running ? 'Started.' : `Paused at ${T.spoken(elapsed(), true)}.`);
  });

  $('sw-lap').addEventListener('click', () => {
    if (!running) return;
    // Lap and total in whole tenths, so the rows add up exactly as shown.
    const total = Math.floor(elapsed() / 100) * 100;
    laps.push({ lap: total - lastLapTotal, total });
    lastLapTotal = total;
    renderLaps();
    T.announce($('sw-announce'), `Lap ${laps.length}: ${T.spoken(laps[laps.length - 1].lap, true)}.`);
  });

  $('sw-reset').addEventListener('click', () => {
    if (running) return;
    base = 0; laps = []; lastLapTotal = 0;
    setRunning(false);
    renderLaps();
    T.announce($('sw-announce'), 'Reset to zero.');
    $('sw-start').focus();
  });

  T.onVisible(render);
  render();
})();
