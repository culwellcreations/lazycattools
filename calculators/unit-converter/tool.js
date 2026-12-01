// Unit Converter page. Units, factors and formulas are in /assets/js/calculators.js.
(function () {
  'use strict';
  const C = window.Calc;
  const $ = (id) => document.getElementById(id);
  // Starting pair for each category.
  const START = { length: ['mi', 'km'], weight: ['lb', 'kg'], temperature: ['F', 'C'] };
  const NAME = { length: 'a length', weight: 'a weight', temperature: 'a temperature' };
  let kind = 'length';

  function fill(sel, value) {
    sel.innerHTML = '';
    for (const [k, u] of Object.entries(C.UNITS[kind])) {
      const o = document.createElement('option');
      o.value = k;
      const word = kind === 'temperature' ? { F: 'Fahrenheit', C: 'Celsius', K: 'Kelvin' }[k] : u.plural[0].toUpperCase() + u.plural.slice(1);
      o.textContent = `${word} (${u.abbr})`;
      sel.appendChild(o);
    }
    sel.value = value;
  }

  function show(big, work, factor) {
    $('uc-box').classList.toggle('is-prompt', !big);
    $('uc-big').hidden = !big;
    $('uc-big').textContent = big || '';
    $('uc-work').textContent = work;
    let f = $('uc-factor');
    if (!f) { f = document.createElement('p'); f.id = 'uc-factor'; f.className = 'calc-factor'; $('uc-box').appendChild(f); }
    f.textContent = factor || '';
    f.hidden = !factor;
    C.announce($('uc-announce'), big ? `${work}` : work);
  }

  function update() {
    const input = $('uc-value');
    const v = C.read(input, { name: NAME[kind] });
    if (v.error) return show('', 'Fix the number above to see the answer.');
    if (v.empty) return show('', `Enter ${NAME[kind]} to convert.`);
    const from = $('uc-from').value, to = $('uc-to').value;
    const units = C.UNITS[kind], a = units[from], b = units[to];
    const r = C.convert(kind, from, to, v.value);
    if (r.error === 'cold') {
      C.fieldError(input, 'That temperature is below absolute zero, so it can\'t exist.');
      return show('', 'Absolute zero is 0 K, −273.15 °C or −459.67 °F. Nothing gets colder.');
    }
    if (r.error === 'negative') {
      C.fieldError(input, `A ${kind} can't be negative. Enter 0 or more.`);
      return show('', 'Fix the number above to see the answer.');
    }
    const inText = C.num(v.value, kind === 'temperature' ? 2 : 6);
    if (kind === 'temperature') {
      show(`${r.text} ${b.abbr}`, `${inText} ${a.abbr} = ${r.text} ${b.abbr}`, r.factor);
    } else {
      show(`${r.text} ${b.abbr}`, `${inText} ${C.unitWord(a, v.value)} = ${r.text} ${C.unitWord(b, Number(r.value.toFixed(4)))}`, r.factor);
    }
  }

  function setKind(k) {
    kind = k;
    fill($('uc-from'), START[k][0]);
    fill($('uc-to'), START[k][1]);
    update();
  }

  C.segmented($('uc-kind'), setKind);
  $('uc-swap').addEventListener('click', () => {
    const f = $('uc-from').value;
    $('uc-from').value = $('uc-to').value;
    $('uc-to').value = f;
    update();
  });
  $('uc-value').addEventListener('input', update);
  $('uc-from').addEventListener('change', update);
  $('uc-to').addEventListener('change', update);
  setKind('length');
})();
