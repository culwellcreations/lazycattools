// Contrast Checker page. The WCAG 2.1 contrast maths is in /assets/js/colors.js.
(function () {
  'use strict';
  const C = window.Colors;
  const $ = (id) => document.getElementById(id);
  const colors = { fg: '#767676', bg: '#FFFFFF' };
  const fields = {};

  function update() {
    const fg = C.hexToRgb(colors.fg), bg = C.hexToRgb(colors.bg);
    const ratio = C.contrast(fg, bg);
    const text = C.ratioText(ratio);
    $('cc-ratio').textContent = text;
    const results = C.checks(ratio);
    results.forEach((c) => {
      $(`cc-${c.id}`).classList.toggle('is-pass', c.pass);
      $(`cc-${c.id}`).classList.toggle('is-fail', !c.pass);
      $(`cc-${c.id}-word`).textContent = c.pass ? 'Pass' : 'Fail';
    });
    // Below 3:1 every check fails. One plain line, without naming a color.
    const warn = $('cc-warn');
    warn.hidden = ratio >= 3;
    warn.textContent = 'This is hard to read. Make the text much darker or much lighter than the background.';
    const preview = $('cc-preview');
    preview.style.color = colors.fg;
    preview.style.background = colors.bg;
    C.announce($('cc-announce'), `Contrast ${text}. ${results.map((c) => `${c.label}: ${c.pass ? 'pass' : 'fail'}`).join(', ')}.${ratio < 3 ? ` ${warn.textContent}` : ''}`);
  }

  function set(which, hex) {
    colors[which] = hex;
    const native = $(`${which}-native`);
    if (native.value.toUpperCase() !== hex) native.value = hex.toLowerCase();
    fields[which].show(hex);
    update();
  }

  ['fg', 'bg'].forEach((which) => {
    fields[which] = C.hexField($(`${which}-hex`), (hex) => set(which, hex));
    $(`${which}-native`).addEventListener('input', (e) => set(which, e.target.value.toUpperCase()));
  });
  $('cc-swap').addEventListener('click', () => {
    const { fg, bg } = colors;
    // Swapped values go into both fields, even the one that has focus.
    ['fg', 'bg'].forEach((w) => { $(`${w}-hex`).blur(); });
    set('fg', bg); set('bg', fg);
  });

  update();
})();
