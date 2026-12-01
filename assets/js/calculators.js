// Shared maths and wording for the Everyday Calculators. Pure helpers first
// (also used by the Node test), then a few browser helpers.
// Money is worked out in whole cents, so a bill or a loan never drifts by a
// fraction of a cent.
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;

  // ── Reading what people type ───────────────────────────────────────────────
  // Accepts "1,250", "$48", "20%", " 6.5 ", "-10" and the typographic minus.
  // Returns { empty: true }, { bad: true } or { value }.
  function parse(text) {
    const s = String(text == null ? '' : text).trim().replace(/[\s,$%]/g, '').replace(/^[−–]/, '-');
    if (!s) return { empty: true };
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)) return { bad: true };
    const value = Number(s);
    return Number.isFinite(value) ? { value } : { bad: true };
  }

  // ── Showing numbers ────────────────────────────────────────────────────────
  const fmtCache = {};
  const nf = (min, max) => (fmtCache[`${min}-${max}`] ||= new Intl.NumberFormat('en-US', { minimumFractionDigits: min, maximumFractionDigits: max }));
  const sig = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 4 });
  const factorSmall = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 8 });
  const factorFmt = { format: (f) => (f >= 1 ? nf(0, 6).format(f) : factorSmall.format(f)) };
  const minus = (s) => s.replace(/^-/, '−');

  // A plain number, up to `dp` decimal places with trailing zeros trimmed: 30, 4.5359, −12.5.
  // Tiny non-zero numbers that would round to 0 keep 4 significant figures instead.
  function num(n, dp = 2) {
    const r = Number(n.toFixed(dp));
    if (r === 0 && n !== 0 && Math.abs(n) < 1) return minus(sig.format(n));
    return minus(nf(0, dp).format(r === 0 ? 0 : r));
  }
  const money = (n) => minus(`$${nf(2, 2).format(Math.abs(n) < 0.005 ? 0 : n)}`).replace('$-', '−$');
  const cents = (c) => money(c / 100);
  const toCents = (dollars) => Math.round(dollars * 100);
  const pct = (n, dp = 2) => `${num(n, dp)}%`;
  const plural = (n, one, many) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;

  // ── Percentage Calculator ──────────────────────────────────────────────────
  const percentOf = (x, y) => (x / 100) * y;
  // What percent x is of y. null when y is 0.
  const whatPercent = (x, y) => (y === 0 ? null : (x / y) * 100);
  // Change from a to b. null when a is 0 (no percentage of nothing).
  function change(a, b) {
    if (a === 0) return null;
    const diff = b - a;
    return { diff, pct: (diff / Math.abs(a)) * 100, dir: diff > 0 ? 'up' : diff < 0 ? 'down' : 'same' };
  }

  // ── Tip Calculator ─────────────────────────────────────────────────────────
  // bill in dollars, rate in percent, people 1–20. Everything comes back in cents.
  function tip({ bill, rate, people = 1, roundUp = false }) {
    const billC = toCents(bill);
    let tipC = Math.round((billC * rate) / 100);
    let totalC = billC + tipC;
    let rounded = false;
    if (roundUp) {
      const up = Math.ceil(totalC / 100) * 100;
      rounded = up !== totalC;
      totalC = up;
      tipC = totalC - billC;
    }
    return {
      billC, tipC, totalC, rounded,
      tipRate: billC ? (tipC / billC) * 100 : 0,
      perC: Math.round(totalC / people),
      tipPerC: Math.round(tipC / people),
      even: totalC % people === 0,
    };
  }

  // ── Unit Converter ─────────────────────────────────────────────────────────
  // Length in metres and weight in kilograms, from the exact international
  // definitions: 1 inch = 2.54 cm, 1 pound = 0.45359237 kg (so 1 ounce = 28.349523125 g).
  const U = (name, plural, abbr, f) => ({ name, plural, abbr, f });
  const UNITS = {
    length: {
      in: U('inch', 'inches', 'in', 0.0254),
      ft: U('foot', 'feet', 'ft', 0.3048),
      yd: U('yard', 'yards', 'yd', 0.9144),
      mi: U('mile', 'miles', 'mi', 1609.344),
      mm: U('millimeter', 'millimeters', 'mm', 0.001),
      cm: U('centimeter', 'centimeters', 'cm', 0.01),
      m: U('meter', 'meters', 'm', 1),
      km: U('kilometer', 'kilometers', 'km', 1000),
    },
    weight: {
      oz: U('ounce', 'ounces', 'oz', 0.028349523125),
      lb: U('pound', 'pounds', 'lb', 0.45359237),
      g: U('gram', 'grams', 'g', 0.001),
      kg: U('kilogram', 'kilograms', 'kg', 1),
    },
    temperature: {
      F: U('degree Fahrenheit', 'degrees Fahrenheit', '°F'),
      C: U('degree Celsius', 'degrees Celsius', '°C'),
      K: U('kelvin', 'kelvins', 'K'),
    },
  };
  const ABSOLUTE_ZERO_C = -273.15;
  const toC = { F: (v) => ((v - 32) * 5) / 9, C: (v) => v, K: (v) => v - 273.15 };
  const fromC = { F: (c) => (c * 9) / 5 + 32, C: (c) => c, K: (c) => c + 273.15 };
  const FORMULA = {
    'F-C': '°C = (°F − 32) × 5/9',
    'C-F': '°F = (°C × 9/5) + 32',
    'C-K': 'K = °C + 273.15',
    'K-C': '°C = K − 273.15',
    'F-K': 'K = (°F − 32) × 5/9 + 273.15',
    'K-F': '°F = (K − 273.15) × 9/5 + 32',
  };

  const unitWord = (u, n) => (Math.abs(n) === 1 ? u.name : u.plural);

  // Returns { value, text, factor } or { error }.
  function convert(kind, from, to, v) {
    const units = UNITS[kind];
    const a = units[from], b = units[to];
    if (kind === 'temperature') {
      const c = toC[from](v);
      if (c < ABSOLUTE_ZERO_C - 1e-9) return { error: 'cold' };
      const value = fromC[to](c);
      return {
        value,
        text: num(value, 1),
        factor: from === to ? 'Same unit, so the number stays the same.' : `Formula: ${FORMULA[`${from}-${to}`]}`,
      };
    }
    if (v < 0) return { error: 'negative' };
    const value = (v * a.f) / b.f;
    return { value, text: num(value, 4), factor: factorLine(a, b) };
  }

  // "1 mile = 1.609344 kilometers". When that number would be tiny, it's said the other
  // way round: "1 kilometer = 39,370.1 inches".
  function factorLine(a, b) {
    if (a === b) return 'Same unit, so the number stays the same.';
    const f = a.f / b.f;
    if (f >= 0.001) return `Conversion factor: 1 ${a.name} = ${factorFmt.format(f)} ${unitWord(b, f)}`;
    const g = b.f / a.f;
    return `Conversion factor: 1 ${b.name} = ${factorFmt.format(g)} ${unitWord(a, g)}`;
  }

  // ── Loan Calculator ────────────────────────────────────────────────────────
  // The standard amortization formula: M = P × r(1+r)^n ÷ ((1+r)^n − 1),
  // or P ÷ n when the rate is 0. The loan is then run month by month: interest is
  // charged on what's still owed, and the last payment clears what's left. Totals
  // use the exact payment, the way loan calculators usually quote them, and are
  // rounded to the cent only for display.
  function monthlyPayment(P, r, n) {
    if (r === 0) return P / n;
    const g = Math.pow(1 + r, n);
    return (P * r * g) / (g - 1);
  }

  function schedule(P, r, pay, extra, n) {
    let bal = P, interest = 0, paid = 0, months = 0;
    while (bal > 1e-7 && months < n) {
      months++;
      const i = bal * r;
      let due = pay + extra;
      if (months === n || bal + i <= due) due = bal + i;
      bal = bal + i - due;
      interest += i;
      paid += due;
    }
    return { months, interest, paid };
  }

  // amount, down, extra in dollars; rate in percent a year; months a whole number.
  // Money comes back in cents.
  function loan({ amount, down = 0, rate, months, extra = 0 }) {
    const borrowedC = toCents(amount) - toCents(down);
    const P = borrowedC / 100;
    const r = rate / 12 / 100;
    const pay = monthlyPayment(P, r, months);
    const base = schedule(P, r, pay, 0, months);
    const totalC = Math.round(base.paid * 100);
    const out = { borrowedC, r, months, payC: Math.round(pay * 100), totalC, interestC: totalC - borrowedC };
    if (extra > 0) {
      const x = schedule(P, r, pay, extra, months);
      const xTotalC = Math.round(x.paid * 100), xInterestC = xTotalC - borrowedC;
      out.extra = { months: x.months, totalC: xTotalC, interestC: xInterestC, savedC: out.interestC - xInterestC, sooner: months - x.months };
    }
    return out;
  }

  // 300 → "25 years", 298 → "24 years and 10 months", 8 → "8 months"
  function yearsMonths(m) {
    const y = Math.floor(m / 12), mo = m % 12;
    if (!y) return plural(mo, 'month', 'months');
    if (!mo) return plural(y, 'year', 'years');
    return `${plural(y, 'year', 'years')} and ${plural(mo, 'month', 'months')}`;
  }

  const api = {
    parse, num, money, cents, toCents, pct, plural,
    percentOf, whatPercent, change, tip,
    UNITS, ABSOLUTE_ZERO_C, convert, factorLine, unitWord,
    monthlyPayment, schedule, loan, yearsMonths,
  };
  if (isNode) { module.exports = api; return; }

  // ── Browser helpers ────────────────────────────────────────────────────────
  // A segmented button group: [data-value] buttons, one pressed.
  api.segmented = function (group, onChange) {
    const btns = [...group.querySelectorAll('button[data-value]')];
    const set = (v) => btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === v)));
    btns.forEach((b) => b.addEventListener('click', () => { set(b.dataset.value); onChange(b.dataset.value); }));
    return { set, get: () => (btns.find((b) => b.getAttribute('aria-pressed') === 'true') || {}).dataset?.value };
  };

  // A message under one field. Marks the field invalid while it shows.
  api.fieldError = function (input, msg) {
    const el = document.getElementById(`${input.id}-error`);
    if (el) { el.textContent = msg || ''; el.hidden = !msg; }
    input.setAttribute('aria-invalid', String(!!msg));
  };

  // Read one input. Returns { value }, { empty } or { error } with the field's
  // message already shown or cleared. A number input that holds something the
  // browser can't read (a lone "-" while typing) counts as empty, not wrong.
  api.read = function (input, { negative = 'allow', name = 'a number', min, max, whole = false, empty = '' } = {}) {
    if (input.validity && input.validity.badInput) { api.fieldError(input, ''); return { empty: true }; }
    const p = parse(input.value);
    let msg = '';
    if (p.empty) { api.fieldError(input, ''); return { empty: true, msg: empty }; }
    if (p.bad) msg = `Enter ${name} using numbers only.`;
    else if (p.value < 0 && negative !== 'allow') msg = negative;
    else if (whole && !Number.isInteger(p.value)) msg = `Enter a whole number for ${name}.`;
    else if (min != null && p.value < min) msg = typeof min === 'number' ? `Enter ${min} or more.` : min;
    else if (max != null && p.value > max.n) msg = max.msg;
    api.fieldError(input, msg);
    return msg ? { error: msg } : { value: p.value };
  };

  // Screen readers hear the answer once typing pauses, not on every key.
  let timer = null;
  api.announce = function (el, text) {
    clearTimeout(timer);
    timer = setTimeout(() => { el.textContent = ''; setTimeout(() => { el.textContent = text; }, 40); }, 900);
  };

  root.Calc = api;
})(typeof window !== 'undefined' ? window : globalThis);
