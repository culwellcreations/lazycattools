// Loan Calculator page. The amortization maths is in /assets/js/calculators.js.
(function () {
  'use strict';
  const C = window.Calc;
  const $ = (id) => document.getElementById(id);
  const MAX = { years: 50, months: 600 };
  let unit = 'years';

  function prompt(text) {
    $('ln-box').classList.add('is-prompt');
    ['ln-big-label', 'ln-big', 'ln-lines', 'ln-extra-lines'].forEach((id) => { $(id).hidden = true; });
    $('ln-work').textContent = text;
    C.announce($('ln-announce'), text);
  }

  function readTerm() {
    const t = C.read($('ln-term'), {
      name: 'the loan term', negative: 'The term can\'t be negative.', whole: true,
      max: { n: MAX[unit], msg: `Enter a term of ${MAX[unit]} ${unit} or less.` },
    });
    if (t.empty || t.error) { $('ln-term-note').textContent = ''; return t; }
    if (t.value === 0) { C.fieldError($('ln-term'), `Enter a term of at least 1 ${unit === 'years' ? 'year' : 'month'}.`); return { error: true }; }
    const months = unit === 'years' ? t.value * 12 : t.value;
    $('ln-term-note').textContent = unit === 'years' ? `${C.plural(months, 'monthly payment', 'monthly payments')}` : `${C.yearsMonths(months)}`;
    return { value: months };
  }

  function update() {
    const amount = C.read($('ln-amount'), { name: 'the loan amount', negative: 'The loan amount can\'t be negative.' });
    const down = C.read($('ln-down'), { name: 'the down payment', negative: 'The down payment can\'t be negative.' });
    const rate = C.read($('ln-rate'), { name: 'the interest rate', negative: 'The interest rate can\'t be negative.', max: { n: 100, msg: 'Enter a yearly rate of 100% or less.' } });
    const term = readTerm();
    const extra = C.read($('ln-extra'), { name: 'the extra payment', negative: 'The extra payment can\'t be negative.' });

    if ([amount, down, rate, term, extra].some((x) => x.error)) return prompt('Fix the field above to see the answer.');
    if (amount.empty || amount.value === 0) {
      if (amount.value === 0) C.fieldError($('ln-amount'), 'Enter a loan amount first.');
      return prompt('Enter a loan amount first.');
    }
    if (rate.empty) return prompt('Enter the interest rate. Type 0 for an interest-free loan.');
    if (term.empty) return prompt('Enter the loan term.');
    const d = down.value || 0;
    if (C.toCents(d) >= C.toCents(amount.value)) {
      C.fieldError($('ln-down'), 'The down payment covers the whole loan, so there\'s nothing to borrow.');
      return prompt('Fix the field above to see the answer.');
    }

    const L = C.loan({ amount: amount.value, down: d, rate: rate.value, months: term.value, extra: extra.value || 0 });
    $('ln-box').classList.remove('is-prompt');
    ['ln-big-label', 'ln-big', 'ln-lines'].forEach((id) => { $(id).hidden = false; });
    $('ln-big').textContent = C.cents(L.payC);
    $('ln-total').textContent = C.cents(L.totalC);
    $('ln-interest').textContent = C.cents(L.interestC);
    $('ln-borrowed').textContent = d ? `${C.cents(L.borrowedC)} (${C.money(amount.value)} − ${C.money(d)} down)` : C.cents(L.borrowedC);

    const n = L.months, P = C.cents(L.borrowedC);
    $('ln-work').textContent = rate.value === 0
      ? `With a 0% rate there's no interest, so the payment is ${P} ÷ ${n} payments = ${C.cents(L.payC)}.`
      : `Monthly payment = P × r(1 + r)ⁿ ÷ ((1 + r)ⁿ − 1), where P = ${P} borrowed, r = ${C.num(rate.value, 4)}% ÷ 12 = ${C.num(L.r * 100, 4)}% a month, and n = ${n} payments.`;

    const x = L.extra;
    $('ln-extra-lines').hidden = !x;
    let extraText = '';
    if (x) {
      const po = $('ln-payoff');
      po.textContent = C.yearsMonths(x.months);
      if (x.sooner > 0) {
        const sub = document.createElement('span');
        sub.className = 'calc-dd-sub';
        sub.textContent = `${C.yearsMonths(x.sooner)} sooner`;
        po.appendChild(sub);
      }
      $('ln-saved').textContent = C.cents(x.savedC);
      extraText = ` With the extra payment, paid off in ${C.yearsMonths(x.months)}, saving ${C.cents(x.savedC)} in interest.`;
    }
    C.announce($('ln-announce'), `Monthly payment ${C.cents(L.payC)}. Total paid ${C.cents(L.totalC)}. Total interest ${C.cents(L.interestC)}.${extraText}`);
  }

  C.segmented($('ln-unit'), (v) => {
    const t = C.parse($('ln-term').value);
    // Keep the same length of loan when switching: 30 years ↔ 360 months.
    if (t.value > 0 && Number.isInteger(t.value)) {
      if (v === 'months' && unit === 'years') $('ln-term').value = String(t.value * 12);
      if (v === 'years' && unit === 'months' && t.value % 12 === 0) $('ln-term').value = String(t.value / 12);
    }
    unit = v;
    update();
  });
  ['ln-amount', 'ln-down', 'ln-rate', 'ln-term', 'ln-extra'].forEach((id) => $(id).addEventListener('input', update));
  update();
})();
