// Checks the Everyday Calculators: the shared maths in assets/js/calculators.js
// (the spec's own examples first), then the built pages, homepage, sitemap and llms.txt.
// Run: node _build/test-calculators.mjs (after build-calculators.mjs and build-kitchen.mjs)
// The live pages are checked in a browser; see _build/README.md.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CALCULATORS, calculatorUrl } from './calculators/list.mjs';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const C = require('../assets/js/calculators.js');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

let fails = 0, passes = 0;
function check(cond, msg) { if (cond) passes++; else { fails++; console.log('FAIL', msg); } }
const eq = (a, b, msg) => check(JSON.stringify(a) === JSON.stringify(b), `${msg} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`);
const near = (a, b, tol, msg) => check(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b} ± ${tol})`);

// ── Reading input ────────────────────────────────────────────────────────────
eq(C.parse('1,250').value, 1250, 'commas');
eq(C.parse('$48').value, 48, 'dollar sign');
eq(C.parse(' 20% ').value, 20, 'percent sign and spaces');
eq(C.parse('−10').value, -10, 'typographic minus');
eq(C.parse('.5').value, 0.5, 'leading dot');
eq(C.parse('').empty, true, 'empty');
eq(C.parse('abc').bad, true, 'letters');
eq(C.parse('1.2.3').bad, true, 'two dots');
eq(C.parse('1e5').bad, true, 'no exponents');

// ── Formatting ───────────────────────────────────────────────────────────────
eq(C.num(30), '30', 'whole number, no .00');
eq(C.num(33.333333), '33.33', '2 places');
eq(C.num(2.5), '2.5', 'trailing zero trimmed');
eq(C.num(-12.5), '−12.5', 'minus sign');
eq(C.num(-0.0000001, 2), '−0.0000001', 'tiny negative keeps significant figures');
eq(C.num(0), '0', 'zero');
eq(C.num(1234567.891), '1,234,567.89', 'thousands');
eq(C.money(9.6), '$9.60', 'money to 2 places');
eq(C.money(1264.14), '$1,264.14', 'money with comma');
eq(C.money(0.004), '$0.00', 'near zero');
eq(C.pct(16.6667, 1), '16.7%', '1-place percent');
eq(C.pct(20, 1), '20%', 'whole percent');

// ── Percentage Calculator (spec) ─────────────────────────────────────────────
eq(C.num(C.percentOf(20, 150)), '30', '20% of 150 = 30');
eq(C.whatPercent(30, 150), 20, '30 is 20% of 150');
eq(C.whatPercent(30, 0), null, 'divide by zero gives null, not Infinity');
eq(C.change(80, 100), { diff: 20, pct: 25, dir: 'up' }, '80 to 100 is up 25%');
eq(C.change(100, 80), { diff: -20, pct: -20, dir: 'down' }, '100 to 80 is down 20%');
eq(C.change(0, 5), null, 'change from 0');
eq(C.change(50, 50).dir, 'same', 'no change');
eq(C.change(-50, 50).pct, 200, 'change from a negative uses its size');
eq(C.num(C.percentOf(15, 49.99)), '7.5', '15% of 49.99');
eq(C.pct(C.whatPercent(1, 3)), '33.33%', '1 of 3');

// ── Tip Calculator (spec) ────────────────────────────────────────────────────
let t = C.tip({ bill: 48, rate: 20 });
eq([C.cents(t.tipC), C.cents(t.totalC)], ['$9.60', '$57.60'], '$48 at 20%');
t = C.tip({ bill: 48, rate: 20, people: 2 });
eq([C.cents(t.perC), C.cents(t.tipPerC), t.even], ['$28.80', '$4.80', true], 'split 2 ways');
eq(C.cents(C.tip({ bill: 48, rate: 15 }).tipC), '$7.20', '15% button');
t = C.tip({ bill: 48, rate: 20, roundUp: true });
eq([C.cents(t.totalC), C.cents(t.tipC), C.pct(t.tipRate, 1), t.rounded], ['$58.00', '$10.00', '20.8%', true], 'round up $57.60');
t = C.tip({ bill: 50, rate: 20, roundUp: true });
eq([C.cents(t.totalC), t.rounded], ['$60.00', false], 'already whole stays');
t = C.tip({ bill: 58, rate: 0, people: 3 });
eq([C.cents(t.perC), t.even], ['$19.33', false], 'uneven split rounds to the cent');
eq(C.cents(C.tip({ bill: 0.1, rate: 20 }).totalC), '$0.12', 'no float drift on small bills');
eq(C.cents(C.tip({ bill: 123.45, rate: 18 }).tipC), '$22.22', '18% of 123.45');
eq(C.cents(C.tip({ bill: 100, rate: 17.5 }).tipC), '$17.50', 'custom decimal tip');

// ── Unit Converter (spec) ────────────────────────────────────────────────────
eq(C.convert('length', 'mi', 'km', 1).text, '1.6093', '1 mile is 1.6093 km');
eq(C.convert('weight', 'lb', 'kg', 10).text, '4.5359', '10 lb is 4.5359 kg');
eq(C.convert('temperature', 'F', 'C', 72).text, '22.2', '72 °F is 22.2 °C');
eq(C.convert('temperature', 'C', 'F', -274).error, 'cold', 'below absolute zero');
eq(C.convert('temperature', 'K', 'C', -1).error, 'cold', 'negative kelvin');
eq(C.convert('temperature', 'F', 'C', -459.67).text, '−273.1', 'exactly absolute zero is allowed');
eq(C.convert('temperature', 'C', 'K', -273.15).text, '0', '0 K');
eq(C.convert('temperature', 'C', 'F', 100).text, '212', 'boiling');
eq(C.convert('temperature', 'F', 'F', -40).text, '−40', 'same unit');
eq(C.convert('temperature', 'C', 'F', -40).text, '−40', '−40 is the same in both');
eq(C.convert('length', 'in', 'cm', 10).text, '25.4', '10 in');
eq(C.convert('length', 'ft', 'in', 1).text, '12', '1 ft = 12 in');
eq(C.convert('length', 'yd', 'ft', 1).text, '3', '1 yd = 3 ft');
eq(C.convert('length', 'mi', 'ft', 1).text, '5,280', '1 mi = 5,280 ft');
eq(C.convert('weight', 'lb', 'oz', 1).text, '16', '1 lb = 16 oz');
eq(C.convert('weight', 'oz', 'g', 1).text, '28.3495', '1 oz = 28.3495 g (spec factor)');
eq(C.convert('weight', 'kg', 'g', 1).text, '1,000', '1 kg = 1,000 g');
eq(C.convert('length', 'km', 'mi', 5).text, '3.1069', 'a 5K in miles');
eq(C.convert('length', 'mm', 'mi', 1).text, '0.0000006214', 'tiny answers keep 4 significant figures');
eq(C.convert('length', 'in', 'cm', -1).error, 'negative', 'negative length');
eq(C.convert('length', 'mi', 'km', 1).factor, 'Conversion factor: 1 mile = 1.609344 kilometers', 'factor line');
eq(C.convert('length', 'in', 'km', 1).factor, 'Conversion factor: 1 kilometer = 39,370.07874 inches', 'tiny factor flips round');
eq(C.convert('weight', 'lb', 'kg', 1).factor, 'Conversion factor: 1 pound = 0.45359237 kilograms', 'pound factor');
eq(C.convert('temperature', 'F', 'C', 1).factor, 'Formula: °C = (°F − 32) × 5/9', 'temperature formula');
// Every pair round-trips.
for (const kind of Object.keys(C.UNITS)) {
  for (const a of Object.keys(C.UNITS[kind])) for (const b of Object.keys(C.UNITS[kind])) {
    const there = C.convert(kind, a, b, 37.5).value;
    near(C.convert(kind, b, a, there).value, 37.5, 1e-9, `${kind} ${a}→${b}→${a}`);
    check(typeof C.convert(kind, a, b, 1).factor === 'string', `${kind} ${a}→${b} has a factor line`);
  }
}

// ── Loan Calculator (spec) ───────────────────────────────────────────────────
let L = C.loan({ amount: 200000, rate: 6.5, months: 360 });
eq(C.cents(L.payC), '$1,264.14', '$200k at 6.5% for 30 years');
near(L.totalC / 100, 455090, 5, 'total paid about $455,090');
near(L.interestC / 100, 255090, 5, 'interest about $255,090');
eq(L.totalC - L.interestC, L.borrowedC, 'total − interest = borrowed');
L = C.loan({ amount: 1000, rate: 0, months: 3 });
eq([C.cents(L.payC), C.cents(L.totalC), L.interestC], ['$333.33', '$1,000.00', 0], '0% rate is P ÷ n');
L = C.loan({ amount: 200000, rate: 6.5, months: 360, extra: 100 });
check(L.extra.months < 360 && L.extra.savedC > 0, 'extra $100 pays off sooner and saves interest');
eq([C.yearsMonths(L.extra.months), C.yearsMonths(L.extra.sooner), C.cents(L.extra.savedC)], ['24 years and 5 months', '5 years and 7 months', '$55,945.77'], 'extra $100 figures (on the page)');
L = C.loan({ amount: 250000, down: 50000, rate: 6.5, months: 360 });
eq([C.cents(L.borrowedC), C.cents(L.payC)], ['$200,000.00', '$1,264.14'], 'down payment comes off first');
eq(C.cents(C.loan({ amount: 25000, rate: 7, months: 60 }).payC), '$495.03', '$25k car loan at 7% for 60 months');
eq(C.cents(C.loan({ amount: 300000, rate: 6, months: 180 }).payC), '$2,531.57', '15-year mortgage');
L = C.loan({ amount: 1000, rate: 12, months: 12, extra: 5000 });
eq(L.extra.months, 1, 'a huge extra payment clears it in a month');
eq(C.yearsMonths(300), '25 years', 'years only');
eq(C.yearsMonths(8), '8 months', 'months only');
eq(C.yearsMonths(13), '1 year and 1 month', 'singular');

// ── Built pages ──────────────────────────────────────────────────────────────
const spec = {
  'percentage-calculator': 'Percentage Calculator | Work Out % of a Number, Free | Lazy Cat Tools',
  'tip-calculator': 'Tip Calculator | Work Out Tip & Split the Bill, Free | Lazy Cat Tools',
  'unit-converter': 'Unit Converter | Length, Weight & Temperature, Free | Lazy Cat Tools',
  'loan-calculator': 'Loan Calculator | Monthly Payment & Total Interest, Free | Lazy Cat Tools',
};
const home = read('index.html'), sitemap = read('sitemap.xml'), llms = read('llms.txt');
for (const t of CALCULATORS) {
  const html = read(`calculators/${t.slug}/index.html`);
  const url = calculatorUrl(t);
  check(html.includes(`<title>${spec[t.slug].replace(/&/g, '&amp;')}</title>`), `${t.slug}: spec title`);
  check(html.includes(`<h1>${t.name}</h1>`), `${t.slug}: H1`);
  check(/name="description" content="[^"]{60,160}"/.test(html), `${t.slug}: meta description 60–160 chars`);
  check(html.includes(`<link rel="canonical" href="https://lazycattools.com${url}">`), `${t.slug}: canonical`);
  check(html.includes('Everything runs in your browser'), `${t.slug}: privacy section`);
  check(html.includes('numbers reset when you reload the page'), `${t.slug}: reset line`);
  check((html.match(/<details/g) || []).length >= 4, `${t.slug}: 4+ FAQs`);
  check(html.includes('"@type": "FAQPage"'), `${t.slug}: FAQ schema`);
  check(html.includes('More everyday calculators'), `${t.slug}: more block`);
  for (const o of CALCULATORS) if (o !== t) check(html.includes(`href="${calculatorUrl(o)}"`), `${t.slug}: links to ${o.slug}`);
  check(html.includes('href="/#calculators"'), `${t.slug}: links back to the tool list`);
  check(html.indexOf('ad-mid') > html.indexOf('class="tool-card"'), `${t.slug}: ad below the tool`);
  check(/\/assets\/js\/calculators\.js\?v=[0-9a-f]{8}/.test(html), `${t.slug}: hashed shared script`);
  check(!/<input(?![^>]*(inputmode|type="number"|type="checkbox"))[^>]*>/.test(html), `${t.slug}: every number field brings up a number keyboard`);
  for (const [, id] of html.matchAll(/<input[^>]*id="([^"]+)"/g)) {
    if (html.includes(`type="checkbox" id="${id}"`)) continue;
    check(html.includes(`<label for="${id}"`), `${t.slug}: #${id} has a label`);
  }
  check(home.includes(`href="${url}" class="tool-card-link"`), `${t.slug}: homepage card`);
  check(sitemap.includes(`<loc>https://lazycattools.com${url}</loc>`), `${t.slug}: in sitemap`);
  check(new RegExp(`<loc>https://lazycattools.com${url}</loc>\\s*<lastmod>[^<]+</lastmod>\\s*<changefreq>monthly</changefreq>\\s*<priority>0.8</priority>`).test(sitemap) || new RegExp(`<loc>https://lazycattools.com${url}</loc>[\\s\\S]{0,120}<changefreq>monthly</changefreq>[\\s\\S]{0,40}<priority>0.8</priority>`).test(sitemap), `${t.slug}: monthly, 0.8`);
  check(llms.includes(`(https://lazycattools.com${url})`), `${t.slug}: in llms.txt`);
}
check(read('calculators/loan-calculator/index.html').includes('not a quote, an offer or financial advice'), 'loan: estimate line');
check(home.indexOf('id="calculators"') > home.indexOf('id="time-tools"'), 'homepage section after Time Tools');
check((sitemap.match(/<loc>/g) || []).length >= 103, 'sitemap count');

console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
