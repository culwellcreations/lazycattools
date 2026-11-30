// Countdown Timer page. Date and time handling is shared in /assets/js/time-tools.js.
(function () {
  'use strict';
  const T = window.TimeTools;
  const $ = (id) => document.getElementById(id);
  const PRESETS = {
    christmas: ['Christmas', 12, 25],
    'new-year': ['New Year\'s Day', 1, 1],
    valentines: ['Valentine\'s Day', 2, 14],
    halloween: ['Halloween', 10, 31],
  };

  let current = null, timer = 0, lastState = '';

  const form = $('cd-form'), view = $('cd-view');
  const els = { days: $('cd-days'), hours: $('cd-hours'), minutes: $('cd-minutes'), seconds: $('cd-seconds') };

  function setMin() { $('cd-date').min = T.todayYmd(); }

  function heading(c) { return c.name || 'Your countdown'; }
  function doneText(state) {
    if (state === 'today') return current.name ? `${current.name} is today!` : 'It\'s today!';
    return 'This date has passed. Pick a new date to start another countdown.';
  }

  function tick() {
    if (!current) return;
    const c = T.countdown(current.date, current.time, new Date());
    els.days.textContent = c.days.toLocaleString('en-US');
    els.hours.textContent = T.pad(c.hours);
    els.minutes.textContent = T.pad(c.minutes);
    els.seconds.textContent = T.pad(c.seconds);
    if (c.state !== lastState) {
      lastState = c.state;
      const counting = c.state === 'counting';
      $('cd-done').hidden = counting;
      $('cd-units').classList.toggle('is-done', !counting);
      if (!counting) {
        $('cd-done').textContent = doneText(c.state);
        T.announce($('cd-announce'), doneText(c.state));
        clearInterval(timer);
        // Check again at midnight, when "today" becomes "passed".
        if (c.state === 'today') timer = setTimeout(tick, T.localMoment(T.addDays(current.date, 1), '00:00') - new Date() + 500);
      }
    }
    return c;
  }

  function show(c, fromLink) {
    current = c;
    lastState = '';
    $('cd-title').textContent = heading(c);
    $('cd-when').textContent = `${T.fullDate(c.date)} at ${T.time12(c.time)}`;
    form.hidden = true;
    view.hidden = false;
    history.replaceState(null, '', location.pathname + T.shareQuery(c));
    const first = tick();
    if (first.state === 'counting') {
      T.announce($('cd-announce'), `Counting down to ${heading(c)}: ${T.plural(first.days, 'day')}, ${T.plural(first.hours, 'hour')}, ${T.plural(first.minutes, 'minute')} left.`);
      clearInterval(timer);
      // Line the updates up with the second boundary of the target.
      const wait = (T.localMoment(c.date, c.time) - new Date()) % 1000;
      timer = setTimeout(() => { tick(); timer = setInterval(tick, 1000); }, (wait + 1000) % 1000 + 15);
    }
    if (!fromLink) $('cd-title').focus({ preventScroll: true });
  }

  function start() {
    const date = $('cd-date').value, time = $('cd-time').value || '00:00';
    if (!T.parseYmd(date)) { T.setError($('cd-error'), 'Pick a date to count down to.'); $('cd-date').focus(); return; }
    if (!T.validTime(time)) { T.setError($('cd-error'), 'Enter a time, like 6:30 PM, or leave it at midnight.'); $('cd-time').focus(); return; }
    if (T.countdown(date, time, new Date()).state === 'past') {
      T.setError($('cd-error'), 'That date has already passed. Pick today or a date in the future.');
      $('cd-date').focus();
      return;
    }
    T.setError($('cd-error'), '');
    show({ date, time, name: $('cd-name').value.replace(/\s+/g, ' ').trim().slice(0, T.NAME_MAX) }, false);
  }

  function reset() {
    clearInterval(timer); clearTimeout(timer);
    current = null;
    view.hidden = true;
    form.hidden = false;
    history.replaceState(null, '', location.pathname);
    setMin();
    $('cd-date').focus();
  }

  document.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => {
    const [name, m, d] = PRESETS[b.dataset.preset];
    $('cd-date').value = T.nextOccurrence(m, d, T.todayYmd());
    $('cd-time').value = '00:00';
    $('cd-name').value = name;
    T.setError($('cd-error'), '');
  }));
  $('cd-start').addEventListener('click', start);
  form.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); start(); } });
  $('cd-reset').addEventListener('click', reset);
  window.Rand.copyButton($('cd-copy'), () => location.origin + location.pathname + T.shareQuery(current), 'Link copied');
  T.onVisible(tick);
  $('cd-title').tabIndex = -1;

  setMin();
  const fromLink = T.readQuery(location.search);
  if (fromLink) {
    $('cd-date').value = fromLink.date; $('cd-time').value = fromLink.time; $('cd-name').value = fromLink.name;
    show(fromLink, true);
  } else if (new URLSearchParams(location.search).has('date')) {
    T.setError($('cd-error'), 'That countdown link has a date we couldn\'t read. Pick the date again below.');
  }
})();
