// Color Palette Generator page. Harmony maths, copy buttons and the picker are in
// /assets/js/colors.js. Locked slots keep their color whenever the palette changes.
(function () {
  'use strict';
  const C = window.Colors;
  const $ = (id) => document.getElementById(id);
  const NOTES = {
    complementary: 'The starting color and its opposite on the color wheel (180° away), with lighter and darker versions.',
    analogous: 'Neighbors on the color wheel: 30° and 60° either side of the starting color.',
    triadic: 'Three hues evenly spaced around the color wheel, 120° apart, with lighter versions.',
    monochromatic: 'The starting color\'s hue at five levels of lightness.',
  };
  const slots = [0, 1, 2, 3, 4].map((i) => ({ i, hex: null, locked: false }));
  let mode = 'analogous';

  function render() {
    slots.forEach(({ i, hex, locked }) => {
      $(`pl-sw-${i}`).style.background = hex;
      $(`pl-sw-${i}`).setAttribute('aria-label', `Color ${i + 1}: ${hex}${locked ? ', locked' : ''}`);
      $(`pl-hex-${i}`).textContent = hex;
      const lock = $(`pl-lock-${i}`);
      lock.setAttribute('aria-pressed', String(locked));
      lock.setAttribute('aria-label', `${locked ? 'Unlock' : 'Lock'} color ${i + 1}`);
      lock.querySelector('.ct-lock-label').textContent = locked ? 'Locked' : 'Lock';
      $(`pl-slot-${i}`).classList.toggle('is-locked', locked);
    });
    const all = slots.map((s) => s.hex).join(', ');
    $('pl-all').textContent = all;
    C.announce($('pl-announce'), `${C.MODES[mode].name} palette: ${all}.`);
  }

  // A new palette from the starting color; locked slots keep theirs.
  function generate() {
    const fresh = C.palette(picker.get(), mode);
    slots.forEach((s) => { if (!s.locked) s.hex = fresh[s.i]; });
    render();
  }

  const picker = C.picker('pl', { hex: '#3730A3', onChange: generate });
  C.segmented($('pl-mode'), (v) => { mode = v; $('pl-mode-note').textContent = NOTES[v]; generate(); });
  $('pl-mode-note').textContent = NOTES[mode];

  slots.forEach((s) => $(`pl-lock-${s.i}`).addEventListener('click', () => { s.locked = !s.locked; render(); }));
  const random = () => picker.set(C.randomHex());
  $('pl-random').addEventListener('click', random);
  $('pl-new').addEventListener('click', random);

  generate();
})();
