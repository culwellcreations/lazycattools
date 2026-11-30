// Date Calculator page. Date math is shared in /assets/js/time-tools.js.
(function () {
  'use strict';
  const T = window.TimeTools;
  const $ = (id) => document.getElementById(id);
  const MINUS = '−';
  let mode = 'between', shown = false;

  const today = T.todayYmd();
  ['dc-start', 'dc-from', 'dc-on'].forEach((id) => { $(id).value = today; });

  const signed = (n, word) => `${n < 0 ? MINUS : ''}${T.plural(Math.abs(n), word)}`;

  function fail(msg, field) {
    T.setError($('dc-error'), msg);
    $('dc-result').hidden = true;
    if (field) field.focus();
    return false;
  }

  function show(big, sub, detail) {
    T.setError($('dc-error'), '');
    $('dc-big').textContent = big;
    $('dc-sub').textContent = sub;
    $('dc-sub').hidden = !sub;
    $('dc-detail').textContent = detail;
    $('dc-result').hidden = false;
    const box = $('dc-result').querySelector('.result-box');
    box.classList.remove('is-fresh'); void box.offsetWidth; box.classList.add('is-fresh');
    return true;
  }

  const calc = {
    between() {
      const a = $('dc-start').value, b = $('dc-end').value;
      if (!T.parseYmd(a)) return fail('Pick a start date.', $('dc-start'));
      if (!T.parseYmd(b)) return fail('Pick an end date.', $('dc-end'));
      const both = $('dc-both').checked;
      const n = T.countDays(a, b, both);
      const notes = [`From ${T.fullDate(a)} to ${T.fullDate(b)}${both ? ', counting both dates' : ''}.`];
      if (n < 0) notes.push('The end date is before the start date, so the answer is negative.');
      return show(signed(n, 'day'), Math.abs(n) >= 7 ? `${T.weeksAndDays(n)}${n < 0 ? ' before the start date' : ''}` : '', notes.join(' '));
    },
    add() {
      const a = $('dc-from').value;
      if (!T.parseYmd(a)) return fail('Pick a start date.', $('dc-from'));
      const n = Number($('dc-days').value);
      if (!Number.isInteger(n) || n < 1 || n > 10000) return fail('Enter a whole number of days from 1 to 10,000.', $('dc-days'));
      const back = dir.get() === 'subtract';
      const r = T.addDays(a, back ? -n : n);
      if (T.parseYmd(r).y < 1) return fail('That goes back before the year 1. Try fewer days.', $('dc-days'));
      return show(T.longDate(r), `a ${T.weekday(r)}`, `${T.plural(n, 'day')} ${back ? 'before' : 'after'} ${T.fullDate(a)}.`);
    },
    age() {
      const b = $('dc-birth').value, on = $('dc-on').value;
      if (!T.parseYmd(b)) return fail('Pick a birth date.', $('dc-birth'));
      if (!T.parseYmd(on)) return fail('Pick the date to check the age on.', $('dc-on'));
      const a = T.ageOn(b, on);
      if (!a) return fail('The date to check is before the birth date. Pick a later date.', $('dc-on'));
      return show(`${T.plural(a.years, 'year')}, ${T.plural(a.months, 'month')}, ${T.plural(a.days, 'day')}`,
        `on ${T.fullDate(on)}`, `Born ${T.fullDate(b)}.`);
    },
  };

  function run(quiet) {
    const ok = calc[mode]();
    if (ok && !quiet) shown = true;
    return ok;
  }

  T.segmented($('dc-mode'), (v) => {
    mode = v;
    ['between', 'add', 'age'].forEach((m) => { $(`mode-${m}`).hidden = m !== v; });
    T.setError($('dc-error'), '');
    $('dc-result').hidden = true;
    shown = false;
  });
  const dir = T.segmented($('dc-dir'), () => { if (shown) run(true); });

  $('dc-run').addEventListener('click', () => run(false));
  // Once there's an answer, keep it up to date as the inputs change.
  document.querySelectorAll('.tt-mode input').forEach((el) => el.addEventListener('change', () => { if (shown) run(true); }));
  document.querySelector('.input-section').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') { e.preventDefault(); run(false); }
  });
})();
