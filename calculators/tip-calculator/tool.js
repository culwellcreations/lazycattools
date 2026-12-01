// Tip Calculator page. Maths and money formatting are in /assets/js/calculators.js.
(function () {
  'use strict';
  const C = window.Calc;
  const $ = (id) => document.getElementById(id);
  const MAX_PEOPLE = 20;
  let rate = '20';

  function prompt(text) {
    $('tip-box').classList.add('is-prompt');
    $('tip-big').hidden = true;
    $('tip-lines').hidden = true;
    $('tip-note').hidden = true;
    $('tip-work').textContent = text;
    C.announce($('tip-announce'), text);
  }

  // People: blank or 0 counts as 1, as the page says.
  function readPeople() {
    const p = C.read($('people'), { name: 'the number of people', negative: 'The number of people can\'t be negative.', whole: true, max: { n: MAX_PEOPLE, msg: `Split between ${MAX_PEOPLE} people at most.` } });
    if (p.error) return null;
    return p.empty || p.value === 0 ? 1 : p.value;
  }

  function update() {
    const bill = C.read($('bill'), { name: 'the bill', negative: 'The bill can\'t be a negative amount.' });
    let r;
    if (rate === 'custom') {
      const c = C.read($('tip-custom'), { name: 'a tip percentage', negative: 'A tip can\'t be negative.', max: { n: 100, msg: 'Enter a tip of 100% or less.' } });
      if (c.error) return prompt('Fix the tip percentage above to see the answer.');
      if (c.empty) return prompt('Enter a custom tip percentage.');
      r = c.value;
    } else {
      C.fieldError($('tip-custom'), '');
      r = Number(rate);
    }
    const people = readPeople();
    if (bill.error) return prompt('Fix the bill amount above to see the answer.');
    if (bill.empty || bill.value === 0) {
      if (bill.value === 0) C.fieldError($('bill'), 'Enter a bill amount first.');
      return prompt('Enter a bill amount first.');
    }
    if (people === null) return prompt('Fix the number of people above to see the answer.');

    const t = C.tip({ bill: bill.value, rate: r, people, roundUp: $('round-up').checked });
    const rateText = C.pct(t.tipRate, 1);
    $('tip-box').classList.remove('is-prompt');
    $('tip-big').hidden = false;
    $('tip-lines').hidden = false;
    $('tip-big').textContent = people > 1 ? `${C.cents(t.perC)} each` : C.cents(t.totalC);
    $('tip-work').textContent = people > 1
      ? `${C.cents(t.totalC)} total ÷ ${people} people = ${C.cents(t.perC)} each`
      : `${C.cents(t.billC)} bill + ${C.cents(t.tipC)} tip = ${C.cents(t.totalC)} total`;
    $('tip-amount').textContent = C.cents(t.tipC);
    $('tip-rate-shown').textContent = `(${rateText})`;
    $('tip-total').textContent = C.cents(t.totalC);
    $('tip-each').textContent = C.cents(t.perC);
    $('tip-each-tip').textContent = C.cents(t.tipPerC);

    const notes = [];
    if ($('round-up').checked) notes.push(t.rounded ? `Rounded total ${C.cents(t.totalC)}: that's a ${rateText} tip.` : `The total is already a whole dollar, so it stays ${C.cents(t.totalC)}.`);
    if (people > 1 && !t.even) notes.push(`${C.cents(t.totalC)} doesn't split evenly, so each share is rounded to the nearest cent.`);
    $('tip-note').textContent = notes.join(' ');
    $('tip-note').hidden = !notes.length;

    C.announce($('tip-announce'), `Tip ${C.cents(t.tipC)}. Total ${C.cents(t.totalC)}.${people > 1 ? ` ${C.cents(t.perC)} each.` : ''} ${notes.join(' ')}`);
  }

  C.segmented($('tip-rate'), (v) => {
    rate = v;
    $('custom-wrap').hidden = v !== 'custom';
    if (v === 'custom') $('tip-custom').focus();
    update();
  });

  function step(d) {
    const p = C.parse($('people').value);
    const now = p.value >= 1 && Number.isInteger(p.value) ? p.value : 1;
    $('people').value = String(Math.min(MAX_PEOPLE, Math.max(1, now + d)));
    update();
  }
  $('people-down').addEventListener('click', () => step(-1));
  $('people-up').addEventListener('click', () => step(1));

  ['bill', 'tip-custom', 'people'].forEach((id) => $(id).addEventListener('input', update));
  $('round-up').addEventListener('change', update);
  update();
})();
