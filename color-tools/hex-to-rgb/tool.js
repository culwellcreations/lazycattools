// Hex to RGB Converter page. Color maths and copy buttons are in /assets/js/colors.js.
(function () {
  'use strict';
  const C = window.Colors;
  const $ = (id) => document.getElementById(id);
  const hexIn = $('hx-hex');
  const chans = ['r', 'g', 'b'].map((k) => ({ k, input: $(`hx-${k}`) }));
  const NAMES = { r: 'Red', g: 'Green', b: 'Blue' };

  function show(hex, notes = []) {
    const rgb = C.hexToRgb(hex);
    $('hx-swatch').style.background = hex;
    $('hx-swatch').setAttribute('aria-label', `Color swatch: ${hex}`);
    $('hx-hex-out').textContent = hex;
    $('hx-rgb-out').textContent = C.rgbText(rgb);
    $('hx-nums-out').textContent = C.rgbNumbers(rgb);
    $('hx-hsl-out').textContent = C.hslText(rgb);
    $('hx-note').textContent = notes.join(' ');
    $('hx-note').hidden = !notes.length;
    C.announce($('hx-announce'), `${hex} is ${C.rgbText(rgb)}. ${notes.join(' ')}`);
  }

  // Hex → RGB.
  const hexField = C.hexField(hexIn, (hex, p) => {
    const rgb = C.hexToRgb(hex);
    chans.forEach(({ k, input }) => { input.value = String(rgb[k]); C.fieldError(input, ''); });
    show(hex, p.short ? [`${hexIn.value.trim().replace(/^#?/, '#').toUpperCase()} is shorthand for ${hex}.`] : []);
  });

  // RGB → hex. Whole numbers; anything over 255 (or under 0) is kept in range,
  // and the page says so. A box still being typed in waits quietly.
  function readChannel({ k, input }, final) {
    const s = input.value.trim();
    if (!s) { C.fieldError(input, final ? `Enter a number from 0 to 255 for ${NAMES[k].toLowerCase()}.` : ''); return null; }
    if (!/^-?\d+$/.test(s)) { C.fieldError(input, `Enter a whole number from 0 to 255 for ${NAMES[k].toLowerCase()}.`); return null; }
    C.fieldError(input, '');
    const n = Number(s), kept = C.clamp(n, 0, 255);
    return { k, n, kept };
  }
  function fromRgb(final) {
    const vals = chans.map((c) => readChannel(c, final));
    if (vals.some((v) => !v)) return;
    const rgb = Object.fromEntries(vals.map((v) => [v.k, v.kept]));
    const notes = vals.filter((v) => v.n !== v.kept).map((v) => `${NAMES[v.k]} ${v.n} is ${v.n > 255 ? 'over 255' : 'below 0'}, so ${v.kept} is used.`);
    if (final) vals.forEach((v, i) => { if (v.n !== v.kept) chans[i].input.value = String(v.kept); });
    const hex = C.rgbToHex(rgb);
    hexField.show(hex);
    show(hex, notes);
  }
  chans.forEach(({ input }) => {
    input.addEventListener('input', () => fromRgb(false));
    input.addEventListener('blur', () => fromRgb(true));
  });

  show('#FF5733');
})();
