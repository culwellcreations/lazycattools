// Checks the Color Tools: the shared maths in assets/js/colors.js (the spec's own
// examples first), then the built pages, homepage, sitemap and llms.txt.
// Run: node _build/test-color-tools.mjs (after build-color-tools.mjs and build-kitchen.mjs)
// The live pages are checked in a browser; see _build/README.md.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COLOR_TOOLS, colorToolUrl } from './color-tools/list.mjs';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const C = require('../assets/js/colors.js');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

let fails = 0, passes = 0;
function check(cond, msg) { if (cond) passes++; else { fails++; console.log('FAIL', msg); } }
const eq = (a, b, msg) => check(JSON.stringify(a) === JSON.stringify(b), `${msg} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`);
const near = (a, b, tol, msg) => check(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b} ± ${tol})`);
const rgbOf = (hex) => C.hexToRgb(C.parseHex(hex).hex);

// ── Reading hex ──────────────────────────────────────────────────────────────
eq(C.parseHex('#FF5733').hex, '#FF5733', 'with #');
eq(C.parseHex('FF5733').hex, '#FF5733', 'without #');
eq(C.parseHex('ff5733').hex, '#FF5733', 'lowercase');
eq(C.parseHex('  #fF5733 ').hex, '#FF5733', 'mixed case and spaces');
eq(C.parseHex('#F53'), { hex: '#FF5533', short: true }, '3-digit shorthand');
eq(C.parseHex('f53').hex, '#FF5533', 'shorthand without #');
eq(C.parseHex('').empty, true, 'empty');
eq(C.parseHex('#').empty, true, 'just #');
eq(C.parseHex('#FF57').partial, true, '4 digits: still typing');
eq(C.parseHex('#GG5733').bad, true, 'not hex');
eq(C.parseHex('red').bad, true, 'a color name');
eq(C.parseHex('#FF573').partial, true, '5 digits: still typing');
eq(C.parseHex('#FF5733A').bad, true, '7 digits');
eq(C.parseHex('#FF573380'), { bad: true, alpha: true }, '8 digits: transparency');
check(C.BAD_HEX.includes('Try #FF5733'), 'bad hex message');

// ── Conversions (spec examples) ──────────────────────────────────────────────
eq(rgbOf('#FF5733'), { r: 255, g: 87, b: 51 }, '#FF5733 → RGB');
eq(C.rgbText(rgbOf('#FF5733')), 'rgb(255, 87, 51)', 'rgb text');
eq(C.rgbNumbers(rgbOf('#FF5733')), '255, 87, 51', 'rgb numbers');
eq(C.hslText(rgbOf('#FF5733')), 'hsl(11, 100%, 60%)', '#FF5733 → HSL');
eq(C.rgbToHex({ r: 255, g: 87, b: 51 }), '#FF5733', 'RGB → hex');
eq(C.rgbToHex({ r: 0, g: 0, b: 0 }), '#000000', 'black, padded');
eq(C.rgbToHex({ r: 10, g: 11, b: 12 }), '#0A0B0C', 'single digits padded');
eq(C.hslText(rgbOf('#FFFFFF')), 'hsl(0, 0%, 100%)', 'white');
eq(C.hslText(rgbOf('#000000')), 'hsl(0, 0%, 0%)', 'black');
eq(C.hslText(rgbOf('#808080')), 'hsl(0, 0%, 50%)', 'grey');
eq(C.hslText(rgbOf('#00FF00')), 'hsl(120, 100%, 50%)', 'green');
eq(C.hslText(rgbOf('#0000FF')), 'hsl(240, 100%, 50%)', 'blue');
eq(C.hslText(rgbOf('#3730A3')), 'hsl(244, 55%, 41%)', 'site indigo');
eq(C.hslText(rgbOf('#FF0001')), 'hsl(0, 100%, 50%)', 'hue 359.8 rounds to 0, not 360');
// HSL and HSV back to RGB, every 17th color in each channel.
let roundTrip = true, hsvTrip = true;
for (let r = 0; r < 256; r += 17) for (let g = 0; g < 256; g += 17) for (let b = 0; b < 256; b += 17) {
  const back = C.hslToRgb(C.rgbToHsl({ r, g, b }));
  if (back.r !== r || back.g !== g || back.b !== b) roundTrip = false;
  const v = C.hsvToRgb(C.rgbToHsv({ r, g, b }));
  if (v.r !== r || v.g !== g || v.b !== b) hsvTrip = false;
}
check(roundTrip, 'RGB → HSL → RGB round trip');
check(hsvTrip, 'RGB → HSV → RGB round trip');

// ── Contrast (spec examples) ─────────────────────────────────────────────────
const ratio = (a, b) => C.contrast(rgbOf(a), rgbOf(b));
near(ratio('#000000', '#FFFFFF'), 21, 1e-9, 'black on white');
eq(C.ratioText(ratio('#000000', '#FFFFFF')), '21:1', 'black on white text');
check(C.checks(21).every((c) => c.pass), 'black on white passes all four');
near(ratio('#FFFFFF', '#FFFF00'), 1.07, 0.01, 'white on yellow');
eq(C.ratioText(ratio('#FFFFFF', '#FFFF00')), '1.0:1', 'white on yellow text');
eq(C.ratioText(ratio('#3730A3', '#3730A3')), '1:1', 'same color');
check(C.checks(ratio('#FFFFFF', '#FFFF00')).every((c) => !c.pass), 'white on yellow fails all four');
// The spec said #777777 passes AA normal. It's 4.48:1, which fails.
near(ratio('#777777', '#FFFFFF'), 4.48, 0.005, '#777 on white');
eq(C.ratioText(ratio('#777777', '#FFFFFF')), '4.4:1', '#777 shown rounded down, never as 4.5');
eq(C.checks(ratio('#777777', '#FFFFFF')).map((c) => c.pass), [false, true, false, false], '#777: only AA large passes');
near(ratio('#767676', '#FFFFFF'), 4.54, 0.005, '#767676 on white');
eq(C.ratioText(ratio('#767676', '#FFFFFF')), '4.5:1', '#767676 text');
eq(C.checks(ratio('#767676', '#FFFFFF')).map((c) => c.pass), [true, true, false, true], '#767676: AA both, AAA large');
eq(ratio('#3730A3', '#F5F4FF').toFixed(4), ratio('#F5F4FF', '#3730A3').toFixed(4), 'swap keeps the ratio');
eq(C.ratioText(7.2399), '7.2:1', 'one decimal');
eq(C.ratioText(4.5), '4.5:1', 'exact 4.5');
eq(C.ratioText(4.4999999999), '4.4:1', 'just under 4.5');
eq(C.checks(4.5).map((c) => c.pass), [true, true, false, true], 'exactly 4.5 passes AA normal');
eq(C.WCAG.map((c) => c.min), [4.5, 3, 7, 4.5], 'WCAG thresholds');
near(C.luminance({ r: 255, g: 255, b: 255 }), 1, 1e-12, 'white luminance');
near(C.luminance({ r: 0, g: 0, b: 0 }), 0, 1e-12, 'black luminance');

// ── Palettes ─────────────────────────────────────────────────────────────────
const hueOf = (hex) => C.rgbToHsl(C.hexToRgb(hex)).h;
const hueDiff = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
for (const base of ['#3730A3', '#FF5733', '#2A9D8F', '#E8A020', '#808080', '#000000', '#FFFFFF']) {
  for (const mode of Object.keys(C.MODES)) {
    const p = C.palette(base, mode);
    eq(p.length, 5, `${mode} ${base}: 5 colors`);
    check(p.includes(base), `${mode} ${base}: includes the base`);
    check(p.every((h) => /^#[0-9A-F]{6}$/.test(h)), `${mode} ${base}: valid hex codes`);
  }
}
const b = '#3730A3', bh = hueOf(b);
const comp = C.palette(b, 'complementary');
check(comp.some((h) => hueDiff(hueOf(h), bh + 180) < 1.5), 'complementary has the opposite hue');
const ana = C.palette(b, 'analogous');
eq(ana[2], b, 'analogous: base in the middle');
[-60, -30, 30, 60].forEach((d, i) => near(hueDiff(hueOf(ana[[0, 1, 3, 4][i]]), bh + d), 0, 1.5, `analogous ${d}°`));
const tri = C.palette(b, 'triadic');
check(tri.some((h) => hueDiff(hueOf(h), bh + 120) < 1.5), 'triadic +120°');
check(tri.some((h) => hueDiff(hueOf(h), bh + 240) < 1.5), 'triadic +240°');
const mono = C.palette(b, 'monochromatic');
check(mono.every((h) => hueDiff(hueOf(h), bh) < 1.5), 'monochromatic: same hue');
const monoL = mono.map((h) => Math.round(C.rgbToHsl(C.hexToRgb(h)).l));
check(monoL.every((l, i) => !i || l > monoL[i - 1]), `monochromatic: lightness rising (${monoL})`);
check(new Set(mono).size === 5, 'monochromatic: 5 different colors');
let distinct = true, rnd = 0.137;
for (let i = 0; i < 300; i++) {
  const base = C.randomHex(() => (rnd = (rnd * 9301 + 49297) % 233280 / 233280));
  for (const mode of Object.keys(C.MODES)) if (new Set(C.palette(base, mode)).size !== 5) distinct = false;
}
check(distinct, 'random bases: every palette has 5 different colors');
let inRange = true;
for (let i = 0; i < 500; i++) { const { s, l } = C.rgbToHsl(C.hexToRgb(C.randomHex())); if (s < 40 || s > 90 || l < 35 || l > 68) inRange = false; }
check(inRange, 'random colors stay mid saturation and lightness');

// ── Pages ────────────────────────────────────────────────────────────────────
const spec = {
  'color-picker': 'Color Picker | Pick a Color, Get Hex, RGB & HSL, Free | Lazy Cat Tools',
  'hex-to-rgb': 'Hex to RGB Converter | Convert Hex to RGB & Back, Free | Lazy Cat Tools',
  'color-palette-generator': 'Color Palette Generator | Make a 5-Color Palette, Free | Lazy Cat Tools',
  'contrast-checker': 'Contrast Checker | Check Text Contrast (WCAG), Free | Lazy Cat Tools',
};
const home = read('index.html'), sitemap = read('sitemap.xml'), llms = read('llms.txt');
for (const t of COLOR_TOOLS) {
  const html = read(`color-tools/${t.slug}/index.html`);
  const url = colorToolUrl(t);
  check(html.includes(`<title>${spec[t.slug].replace(/&/g, '&amp;')}</title>`), `${t.slug}: spec title`);
  check(html.includes(`<h1>${t.name}</h1>`), `${t.slug}: H1`);
  check(/name="description" content="[^"]{60,160}"/.test(html), `${t.slug}: meta description 60–160 chars`);
  check(html.includes(`<link rel="canonical" href="https://lazycattools.com${url}">`), `${t.slug}: canonical`);
  check(html.includes('Everything runs in your browser'), `${t.slug}: privacy section`);
  check(html.includes('reset when you reload the page'), `${t.slug}: reset line`);
  check((html.match(/<details/g) || []).length >= 4, `${t.slug}: 4+ FAQs`);
  check(html.includes('"@type": "FAQPage"'), `${t.slug}: FAQ schema`);
  check(html.includes('More color tools'), `${t.slug}: more block`);
  for (const o of COLOR_TOOLS) if (o !== t) check(html.includes(`href="${colorToolUrl(o)}"`), `${t.slug}: links to ${o.slug}`);
  check(html.includes('href="/#color-tools"'), `${t.slug}: links back to the tool list`);
  check(html.includes('id="ct-copy-announce"'), `${t.slug}: copy announcer`);
  if (t.slug !== 'contrast-checker') check(html.includes('data-copy='), `${t.slug}: copy buttons`); // the checker's colors are typed into fields, nothing to copy
  check(!/—/.test(html.split('<main')[1].split('</main>')[0]), `${t.slug}: no em dashes in the tool`);
  for (const [, id] of html.matchAll(/<input[^>]*id="([^"]+)"/g)) {
    check(html.includes(`<label for="${id}"`) || new RegExp(`id="${id}"[^>]*aria-label=`).test(html) || new RegExp(`aria-label="[^"]+"[^>]*id="${id}"`).test(html), `${t.slug}: #${id} has a label`);
  }
  check(home.includes(`href="${url}" class="tool-card-link"`), `${t.slug}: homepage card`);
  check(new RegExp(`<loc>https://lazycattools.com${url}</loc>[\\s\\S]{0,120}<changefreq>monthly</changefreq>[\\s\\S]{0,40}<priority>0.8</priority>`).test(sitemap), `${t.slug}: in sitemap, monthly, 0.8`);
  check(llms.includes(`(https://lazycattools.com${url})`), `${t.slug}: in llms.txt`);
}
check(home.indexOf('id="color-tools"') > home.indexOf('id="calculators"'), 'homepage section after Everyday Calculators');
check((sitemap.match(/<loc>/g) || []).length >= 107, 'sitemap count');

console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
