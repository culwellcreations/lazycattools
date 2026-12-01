// Percentage Calculator page. Maths and number formatting are in /assets/js/calculators.js.
(function () {
  'use strict';
  const C = window.Calc;
  const $ = (id) => document.getElementById(id);
  const MODES = ['of', 'what', 'change'];
  let mode = 'of';

  // Show an answer, or a prompt in place of one (never a blank box or NaN).
  function show(big, work) {
    $('pc-box').classList.toggle('is-prompt', !big);
    $('pc-big').textContent = big || '';
    $('pc-big').hidden = !big;
    $('pc-work').textContent = work;
    C.announce($('pc-announce'), big ? `${big}. ${work}` : work);
  }

  // Read both fields of a mode; returns [a, b] or null after showing a prompt.
  function pair(idA, idB, nameA, nameB) {
    const a = C.read($(idA), { name: nameA }), b = C.read($(idB), { name: nameB });
    if (a.error || b.error) { show('', 'Fix the number above to see the answer.'); return null; }
    if (a.empty || b.empty) { show('', `Enter ${a.empty ? nameA : nameB} to see the answer.`); return null; }
    return [a.value, b.value];
  }

  function update() {
    if (mode === 'of') {
      const v = pair('of-x', 'of-y', 'a percentage', 'a number');
      if (!v) return;
      const [x, y] = v, r = C.percentOf(x, y);
      show(C.num(r), `${C.pct(x)} of ${C.num(y)} = ${C.num(r)}`);
    } else if (mode === 'what') {
      const v = pair('what-x', 'what-y', 'the first number', 'the second number');
      if (!v) return;
      const [x, y] = v, r = C.whatPercent(x, y);
      if (r === null) { C.fieldError($('what-y'), 'Can\'t divide by zero. Enter a number other than 0 for the second number.'); show('', 'Nothing can be a percentage of 0.'); return; }
      show(C.pct(r), `${C.num(x)} is ${C.pct(r)} of ${C.num(y)}`);
    } else {
      const v = pair('ch-old', 'ch-new', 'the old value', 'the new value');
      if (!v) return;
      const [a, b] = v, r = C.change(a, b);
      if (r === null) { C.fieldError($('ch-old'), 'A change from 0 can\'t be a percentage. Enter an old value other than 0.'); show('', 'There\'s no percentage change from 0.'); return; }
      if (r.dir === 'same') { show('No change', `From ${C.num(a)} to ${C.num(b)} is the same number, so it's a 0% change.`); return; }
      const word = r.dir === 'up' ? 'an increase' : 'a decrease';
      show(`${r.dir === 'up' ? 'Up' : 'Down'} ${C.pct(Math.abs(r.pct))}`, `From ${C.num(a)} to ${C.num(b)} is ${word} of ${C.num(Math.abs(r.diff))}, which is ${C.pct(Math.abs(r.pct))}.`);
    }
  }

  C.segmented($('pc-mode'), (v) => {
    mode = v;
    MODES.forEach((m) => { $(`mode-${m}`).hidden = m !== v; });
    update();
  });
  document.querySelectorAll('.calc-mode input').forEach((i) => i.addEventListener('input', update));
  update();
})();
