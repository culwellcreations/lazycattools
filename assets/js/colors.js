// Shared color maths and widgets for the Color Tools. Pure helpers first (also
// used by the Node test), then browser helpers: copy buttons, the color picker
// and a live region.
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;

  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const mod = (n, m) => ((n % m) + m) % m;
  const hex2 = (n) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0').toUpperCase();

  // ── Reading a hex code ─────────────────────────────────────────────────────
  // With or without #, any case, 6 digits or 3-digit shorthand (#F53 = #FF5533).
  // Returns { empty }, { partial } (still typing: 1, 2, 4 or 5 digits),
  // { bad, alpha? } or { hex: '#RRGGBB', short }.
  function parseHex(text) {
    const s = String(text == null ? '' : text).trim().replace(/^#/, '').replace(/\s+/g, '');
    if (!s) return { empty: true };
    if (/[^0-9a-f]/i.test(s)) return { bad: true };
    const up = s.toUpperCase();
    if (up.length === 6) return { hex: `#${up}`, short: false };
    if (up.length === 3) return { hex: `#${up[0]}${up[0]}${up[1]}${up[1]}${up[2]}${up[2]}`, short: true };
    if (up.length === 8) return { bad: true, alpha: true };
    if (up.length < 6) return { partial: true };
    return { bad: true };
  }
  const BAD_HEX = 'That doesn\'t look like a hex code. Try #FF5733.';
  const ALPHA_HEX = 'That\'s an 8-digit hex code with transparency. Use the first 6 digits for the color.';

  // ── Conversions ────────────────────────────────────────────────────────────
  // Hex to RGB: the three byte pairs, read as decimal numbers.
  const hexToRgb = (hex) => ({ r: parseInt(hex.slice(1, 3), 16), g: parseInt(hex.slice(3, 5), 16), b: parseInt(hex.slice(5, 7), 16) });
  const rgbToHex = ({ r, g, b }) => `#${hex2(r)}${hex2(g)}${hex2(b)}`;

  // RGB to HSL, the standard formula: lightness = (max + min) / 2; saturation and
  // hue from the chroma (max − min). h in degrees 0–360, s and l in percent, unrounded.
  function rgbToHsl({ r, g, b }) {
    const R = r / 255, G = g / 255, B = b / 255;
    const max = Math.max(R, G, B), min = Math.min(R, G, B), c = max - min;
    const l = (max + min) / 2;
    let h = 0, s = 0;
    if (c) {
      s = c / (1 - Math.abs(2 * l - 1));
      if (max === R) h = 60 * mod((G - B) / c, 6);
      else if (max === G) h = 60 * ((B - R) / c + 2);
      else h = 60 * ((R - G) / c + 4);
    }
    return { h, s: s * 100, l: l * 100 };
  }

  function hslToRgb({ h, s, l }) {
    const S = clamp(s, 0, 100) / 100, L = clamp(l, 0, 100) / 100;
    const c = (1 - Math.abs(2 * L - 1)) * S;
    const H = mod(h, 360) / 60, x = c * (1 - Math.abs(mod(H, 2) - 1)), m = L - c / 2;
    const [r, g, b] = H < 1 ? [c, x, 0] : H < 2 ? [x, c, 0] : H < 3 ? [0, c, x] : H < 4 ? [0, x, c] : H < 5 ? [x, 0, c] : [c, 0, x];
    return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
  }
  const hslToHex = (hsl) => rgbToHex(hslToRgb(hsl));

  // HSV (hue, saturation, value) drives the picker square: across is saturation,
  // up is brightness. s and v in 0–1.
  function hsvToRgb({ h, s, v }) {
    const c = v * s, H = mod(h, 360) / 60, x = c * (1 - Math.abs(mod(H, 2) - 1)), m = v - c;
    const [r, g, b] = H < 1 ? [c, x, 0] : H < 2 ? [x, c, 0] : H < 3 ? [0, c, x] : H < 4 ? [0, x, c] : H < 5 ? [x, 0, c] : [c, 0, x];
    return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
  }
  function rgbToHsv({ r, g, b }) {
    const R = r / 255, G = g / 255, B = b / 255;
    const max = Math.max(R, G, B), min = Math.min(R, G, B), c = max - min;
    let h = 0;
    if (c) {
      if (max === R) h = 60 * mod((G - B) / c, 6);
      else if (max === G) h = 60 * ((B - R) / c + 2);
      else h = 60 * ((R - G) / c + 4);
    }
    return { h, s: max ? c / max : 0, v: max };
  }

  // ── Writing codes ──────────────────────────────────────────────────────────
  // RGB in whole numbers; HSL hue to a whole degree, saturation and lightness to
  // whole percentages.
  const rgbText = ({ r, g, b }) => `rgb(${r}, ${g}, ${b})`;
  const rgbNumbers = ({ r, g, b }) => `${r}, ${g}, ${b}`;
  function hslRounded(rgb) {
    const { h, s, l } = rgbToHsl(rgb);
    return { h: mod(Math.round(h), 360), s: Math.round(s), l: Math.round(l) };
  }
  const hslText = (rgb) => { const { h, s, l } = hslRounded(rgb); return `hsl(${h}, ${s}%, ${l}%)`; };

  // ── Contrast (WCAG 2.1) ────────────────────────────────────────────────────
  // Relative luminance: each channel / 255; ≤ 0.03928 → ÷ 12.92, otherwise
  // ((v + 0.055) / 1.055) ^ 2.4. L = 0.2126 R + 0.7152 G + 0.0722 B.
  const channel = (c) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const luminance = ({ r, g, b }) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  // Ratio = (lighter + 0.05) ÷ (darker + 0.05), from 1 to 21.
  function contrast(a, b) {
    const la = luminance(a), lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  // Shown to 1 decimal place, rounded DOWN: WCAG compares the exact ratio, and
  // #777777 on white is 4.48:1, which fails 4.5:1. Rounding would show "4.5:1"
  // next to "Fail". Rounding down keeps the number and the verdict in step.
  function ratioText(ratio) {
    const whole = Math.round(ratio * 1e6) / 1e6;
    if (Number.isInteger(whole)) return `${whole}:1`; // exactly 21:1 or 1:1
    return `${(Math.floor(ratio * 10 + 1e-9) / 10).toFixed(1)}:1`;
  }
  // WCAG 2.1: AA normal 4.5, AA large 3, AAA normal 7, AAA large 4.5.
  const WCAG = [
    { id: 'aa-normal', label: 'AA normal text', min: 4.5 },
    { id: 'aa-large', label: 'AA large text', min: 3 },
    { id: 'aaa-normal', label: 'AAA normal text', min: 7 },
    { id: 'aaa-large', label: 'AAA large text', min: 4.5 },
  ];
  const checks = (ratio) => WCAG.map((c) => ({ ...c, pass: ratio >= c.min }));

  // ── Palettes ───────────────────────────────────────────────────────────────
  // Harmony maths in HSL, keeping the base saturation. Every mode gives exactly 5
  // colors and includes the base color itself.
  //   Complementary: base hue + 180°.   Analogous: base hue ± 30° and ± 60°.
  //   Triadic: base hue + 120° and + 240°.
  //   Monochromatic: the base hue at lightness 20, 35, 50, 65 and 80%, with the
  //   step closest to the base swapped for the base itself.
  // Complementary and triadic fill their 5 with a lighter tint (lightness moved
  // 45% of the way to white) or a darker shade (lightness × 0.6) of a hue.
  const MONO_STEPS = [20, 35, 50, 65, 80];
  const tint = (c) => ({ ...c, l: c.l + (100 - c.l) * 0.45 });
  const shade = (c) => ({ ...c, l: c.l * 0.6 });
  const MODES = {
    complementary: { name: 'Complementary', make: (b, hex) => { const comp = { ...b, h: b.h + 180 }; return [hslToHex(shade(b)), hex, hslToHex(tint(b)), hslToHex(comp), hslToHex(tint(comp))]; } },
    analogous: { name: 'Analogous', make: (b, hex) => [-60, -30, 0, 30, 60].map((d) => (d ? hslToHex({ ...b, h: b.h + d }) : hex)) },
    triadic: { name: 'Triadic', make: (b, hex) => { const t1 = { ...b, h: b.h + 120 }, t2 = { ...b, h: b.h + 240 }; return [hex, hslToHex(tint(b)), hslToHex(t1), hslToHex(tint(t1)), hslToHex(t2)]; } },
    monochromatic: { name: 'Monochromatic', make: (b, hex) => {
      let near = 0;
      MONO_STEPS.forEach((l, i) => { if (Math.abs(l - b.l) < Math.abs(MONO_STEPS[near] - b.l)) near = i; });
      return MONO_STEPS.map((l, i) => (i === near ? hex : hslToHex({ ...b, l })));
    } },
  };
  const palette = (hex, mode) => MODES[mode].make(rgbToHsl(hexToRgb(hex)), hex);

  // A pleasant random color: any hue, mid saturation and lightness.
  const randomHex = (rnd = Math.random) => hslToHex({ h: Math.floor(rnd() * 360), s: 45 + rnd() * 40, l: 38 + rnd() * 27 });

  const api = {
    clamp, parseHex, BAD_HEX, ALPHA_HEX, hexToRgb, rgbToHex, rgbToHsl, hslToRgb, hslToHex, hsvToRgb, rgbToHsv,
    rgbText, rgbNumbers, hslRounded, hslText, luminance, contrast, ratioText, WCAG, checks,
    MODES, MONO_STEPS, palette, randomHex,
  };
  if (isNode) { module.exports = api; return; }

  // ── Browser helpers ────────────────────────────────────────────────────────
  const $ = (id) => document.getElementById(id);

  // A message under one field, marking the field invalid while it shows.
  api.fieldError = function (input, msg) {
    const el = $(`${input.id}-error`);
    if (el) { el.textContent = msg || ''; el.hidden = !msg; }
    input.setAttribute('aria-invalid', String(!!msg));
  };

  // Screen readers hear the color once picking pauses, not on every drag step.
  const timers = new WeakMap();
  api.announce = function (el, text, wait = 900) {
    clearTimeout(timers.get(el));
    timers.set(el, setTimeout(() => { el.textContent = ''; setTimeout(() => { el.textContent = text; }, 40); }, wait));
  };

  // Copy buttons: <button data-copy="element-id">. Copies that element's text and
  // says "Copied" for a moment. Works without the Clipboard API too.
  async function writeClipboard(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* fall back */ }
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.append(ta); ta.select(); ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }
  api.copy = async function (text, btn) {
    const ok = await writeClipboard(text);
    const label = btn.querySelector('.ct-copy-label') || btn;
    clearTimeout(btn._t);
    label.textContent = ok ? 'Copied' : 'Press and hold to copy';
    btn.classList.toggle('is-copied', ok);
    const live = $('ct-copy-announce');
    if (live) { live.textContent = ''; setTimeout(() => { live.textContent = ok ? `Copied ${text}` : 'Copy didn\'t work in this browser.'; }, 40); }
    btn._t = setTimeout(() => { label.textContent = btn.dataset.label || 'Copy'; btn.classList.remove('is-copied'); }, ok ? 1200 : 2500);
    return ok;
  };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-copy]');
    if (!btn) return;
    const src = $(btn.dataset.copy);
    if (src) api.copy(src.textContent.trim(), btn);
  });

  // Segmented buttons: [data-value] buttons, one pressed.
  api.segmented = function (group, onChange) {
    const btns = [...group.querySelectorAll('button[data-value]')];
    const set = (v) => btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === v)));
    btns.forEach((b) => b.addEventListener('click', () => { set(b.dataset.value); onChange(b.dataset.value); }));
    return { set };
  };

  // A hex text field: live while it holds a valid code, quiet while it's still
  // being typed, a plain message when it can't be a hex code (on blur for a code
  // that's too short). The last good color stays in place.
  api.hexField = function (input, onHex) {
    const check = (final) => {
      const p = parseHex(input.value);
      if (p.hex) {
        api.fieldError(input, '');
        onHex(p.hex, p);
        if (final && !p.short) input.value = p.hex; // tidy "2a9d8f" to "#2A9D8F" once typing is done
        return;
      }
      if (p.empty || (p.partial && !final)) { api.fieldError(input, ''); return; }
      api.fieldError(input, p.alpha ? ALPHA_HEX : BAD_HEX);
    };
    input.addEventListener('input', () => check(false));
    input.addEventListener('blur', () => check(true));
    return {
      // Show a color in the field, unless the visitor is typing in it.
      show(hex) { if (document.activeElement !== input) { input.value = hex; api.fieldError(input, ''); } },
    };
  };

  // The color picker: a saturation/brightness square, a hue slider, a hex field
  // and the system color picker, all showing the same color.
  //   root ids: <id>-sv, <id>-thumb, <id>-hue, <id>-hex, <id>-native
  //   onChange(hex) runs on every change; onSettle(hex) once picking pauses.
  api.picker = function (id, { hex, onChange, onSettle }) {
    const sv = $(`${id}-sv`), thumb = $(`${id}-thumb`), hue = $(`${id}-hue`), native = $(`${id}-native`);
    let hsv = rgbToHsv(hexToRgb(hex));
    let current = hex, settleT = null;

    const draw = () => {
      sv.style.setProperty('--hue', `hsl(${hsv.h} 100% 50%)`);
      thumb.style.left = `${hsv.s * 100}%`;
      thumb.style.top = `${(1 - hsv.v) * 100}%`;
      thumb.style.background = current;
      hue.value = String(Math.round(hsv.h) % 360);
      hue.style.setProperty('--thumb', `hsl(${hsv.h} 100% 50%)`);
      sv.setAttribute('aria-valuetext', `Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%, ${current}`);
      sv.setAttribute('aria-valuenow', String(Math.round(hsv.s * 100)));
      if (native.value.toUpperCase() !== current) native.value = current.toLowerCase();
      field.show(current);
    };
    const emit = (fromHsv) => {
      const next = fromHsv ? rgbToHex(hsvToRgb(hsv)) : current;
      current = next;
      draw();
      onChange(current);
      clearTimeout(settleT);
      settleT = setTimeout(() => onSettle && onSettle(current), 700);
    };
    // Set from a hex code. Keeps the hue when the color is grey, so the square
    // doesn't jump to red.
    const setHex = (h) => {
      const next = rgbToHsv(hexToRgb(h));
      if (next.s === 0 || next.v === 0) next.h = hsv.h;
      hsv = next; current = h;
      emit(false);
    };

    const field = api.hexField($(`${id}-hex`), (h) => { if (h !== current) setHex(h); });

    const fromPoint = (e) => {
      const r = sv.getBoundingClientRect();
      hsv = { ...hsv, s: clamp((e.clientX - r.left) / r.width, 0, 1), v: clamp(1 - (e.clientY - r.top) / r.height, 0, 1) };
      emit(true);
    };
    sv.addEventListener('pointerdown', (e) => { e.preventDefault(); sv.setPointerCapture(e.pointerId); sv.focus({ preventScroll: true }); fromPoint(e); });
    sv.addEventListener('pointermove', (e) => { if (sv.hasPointerCapture(e.pointerId)) fromPoint(e); });
    sv.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 0.1 : 0.01;
      const moves = { ArrowLeft: ['s', -step], ArrowRight: ['s', step], ArrowDown: ['v', -step], ArrowUp: ['v', step] };
      const m = moves[e.key];
      if (!m) return;
      e.preventDefault();
      hsv = { ...hsv, [m[0]]: clamp(hsv[m[0]] + m[1], 0, 1) };
      emit(true);
    });
    hue.addEventListener('input', () => { hsv = { ...hsv, h: Number(hue.value) }; emit(true); });
    native.addEventListener('input', () => setHex(native.value.toUpperCase()));

    draw();
    return { set: setHex, get: () => current };
  };

  root.Colors = api;
})(typeof window !== 'undefined' ? window : globalThis);
