// Checks the PDF tools: the shared helpers, real merges/splits/rotations made with
// pdf-lib in memory, the ZIP writer, and the built pages.
// Run: node _build/test-pdf-tools.mjs (after node _build/build-pdf-tools.mjs and build-kitchen.mjs)
// Image compression needs a canvas, so it's checked in a browser; see _build/README.md.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PDF_TOOLS, pdfToolUrl } from './pdf-tools/list.mjs';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = require('../assets/js/pdf-tools.js');
const { PDFDocument, degrees } = require('../assets/vendor/pdf-lib-1.17.1.min.js');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

let fails = 0, passes = 0;
function check(cond, msg) { if (cond) passes++; else { fails++; console.log('FAIL', msg); } }
const eq = (a, b, msg) => check(JSON.stringify(a) === JSON.stringify(b), `${msg} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`);
async function rejects(p, msg, want) { try { await p; check(false, `${msg} (did not fail)`); } catch (e) { eq(e.message, want, msg); } }

// A PDF whose pages are told apart by width: page i of tag t is (t*100 + i) points wide.
async function make(tag, count, rotateFirst = 0) {
  const d = await PDFDocument.create();
  for (let i = 1; i <= count; i++) d.addPage([tag * 100 + i, 400]);
  if (rotateFirst) d.getPage(0).setRotation(degrees(rotateFirst));
  return d.save();
}
const widths = (doc) => doc.getPages().map((p) => p.getWidth());
const angles = (doc) => doc.getPages().map((p) => p.getRotation().angle);

// ── File checks and words ────────────────────────────────────────────────────
const enc = (s) => new TextEncoder().encode(s);
check(P.isPdf(enc('%PDF-1.7\n')), 'a PDF header');
check(P.isPdf(enc('\xEF\xBB\xBF  %PDF-1.4')), 'junk before the header is allowed');
check(!P.isPdf(enc('PK\x03\x04 not a pdf')), 'a ZIP is not a PDF');
check(!P.isPdf(enc('%PD')), 'too short');
check(!P.isPdf(new Uint8Array(0)), 'empty file');
eq(P.BAD_FILE, 'That file isn\'t a PDF. Please choose a PDF file.', 'not-a-PDF message');
check(P.LOCKED.startsWith('This PDF is password-protected, so it can\'t be edited in your browser.') && /remove the password first/.test(P.LOCKED), 'locked message');
eq(P.formatBytes(999), '999 bytes', 'bytes');
eq(P.formatBytes(1500), '1.5 KB', 'KB');
eq(P.formatBytes(2400000), '2.4 MB', 'MB');
eq(P.formatBytes(52000000), '52 MB', 'big MB');
eq(P.pages(1), '1 page', 'one page');
eq(P.pages(1200), '1,200 pages', 'many pages');
eq(P.saved(1000, 250), { pct: 75, smaller: true }, '75% smaller');
eq(P.saved(1000, 985), { pct: 1, smaller: true }, 'small saving rounds down');
eq(P.saved(1000, 996), { pct: 0, smaller: true }, 'under 1%');
eq(P.saved(1000, 1200), { pct: 0, smaller: false }, 'bigger is never a saving');
eq(P.outName('Q3 report.pdf', 'rotated'), 'Q3 report-rotated.pdf', 'out name');
eq(P.outName('scan.PDF', 'compressed'), 'scan-compressed.pdf', 'upper-case .PDF');
eq(P.outName('a/b:c.pdf', 'x'), 'a-b-c-x.pdf', 'unsafe characters');
eq(P.rangeName('report.pdf', { from: 3, to: 5 }), 'report-pages-3-5.pdf', 'spec example name');
eq(P.rangeName('report.pdf', { from: 7, to: 7 }), 'report-page-7.pdf', 'single page name');
eq(P.pageFileName('report.pdf', 3, 12), 'report-page-03.pdf', 'zero-padded page names');
eq(P.pageFileName('report.pdf', 3, 9), 'report-page-3.pdf', 'no padding under 10 pages');

// Page ranges
eq(P.parseRange('3-5', 10), { from: 3, to: 5 }, '3-5');
eq(P.parseRange(' 3 – 5 ', 10), { from: 3, to: 5 }, 'en dash and spaces');
eq(P.parseRange('3 to 5', 10), { from: 3, to: 5 }, '3 to 5');
eq(P.parseRange('pages 3-5', 10), { from: 3, to: 5 }, '"pages 3-5"');
eq(P.parseRange('7', 10), { from: 7, to: 7 }, 'single page');
eq(P.parseRange('12', 8).error, 'That PDF only has 8 pages, so page 12 doesn\'t exist.', 'spec error wording');
eq(P.parseRange('3-12', 8).error, 'That PDF only has 8 pages, so page 12 doesn\'t exist.', 'range past the end');
eq(P.parseRange('2', 1).error, 'That PDF only has 1 page, so page 2 doesn\'t exist.', 'one-page PDF');
check(/smaller page number first/.test(P.parseRange('5-3', 10).error), 'backwards range');
check(/start at 1/.test(P.parseRange('0', 10).error), 'page 0');
check(!!P.parseRange('', 10).error, 'empty');
check(!!P.parseRange('2,4', 10).error, 'lists are not ranges');
check(!!P.parseRange('abc', 10).error, 'words');

eq([P.turn(0, 90), P.turn(270, 90), P.turn(0, -90), P.turn(90, 180), P.turn(-90, 0)], [90, 0, 270, 270, 270], 'quarter turns wrap');
eq(P.move(['a', 'b', 'c'], 2, -1), ['a', 'c', 'b'], 'move up');
eq(P.move(['a', 'b', 'c'], 0, 1), ['b', 'a', 'c'], 'move down');
eq(P.move(['a', 'b', 'c'], 0, -1), ['a', 'b', 'c'], 'first stays first');
eq(P.fitSide(4000, 3000, 1600), { width: 1600, height: 1200, scaled: true }, 'fit longest side');
eq(P.fitSide(800, 600, 1600), { width: 800, height: 600, scaled: false }, 'never enlarges');
check(P.LEVELS.smaller.maxSide < P.LEVELS.quality.maxSide && P.LEVELS.smaller.quality < P.LEVELS.quality.quality, 'Smaller file shrinks more than Keep quality');

// ── Opening files ────────────────────────────────────────────────────────────
await rejects(P.open(enc('hello, not a pdf')), 'a text file', P.BAD_FILE);
await rejects(P.open(enc('%PDF-1.7\nthis is not really a pdf at all')), 'a broken PDF', P.DAMAGED);
{
  const d = await PDFDocument.create(); d.addPage();
  d.context.trailerInfo.Encrypt = d.context.obj({ Filter: 'Standard', V: 2, R: 3 });
  await rejects(P.open(await d.save()), 'a password-protected PDF', P.LOCKED);
}

// ── Merge (spec: three small PDFs, order, reorder, remove) ───────────────────
const [a, b, c] = [await P.open(await make(1, 1)), await P.open(await make(2, 2)), await P.open(await make(3, 3))];
let m = await P.open(await P.save(await P.merge([a, b, c])));
eq(m.getPageCount(), 6, 'three PDFs merge to 1 + 2 + 3 pages');
eq(widths(m), [101, 201, 202, 301, 302, 303], 'pages in list order');
m = await P.open(await P.save(await P.merge(P.move([a, b, c], 2, -1))));
eq(widths(m), [101, 301, 302, 303, 201, 202], 'reordering changes the page order');
m = await P.open(await P.save(await P.merge([a, c])));
eq(widths(m), [101, 301, 302, 303], 'a removed file is left out');
eq(widths(a), [101], 'the original is untouched');
const big = await P.open(await make(4, 40, 90));
m = await P.merge([big, a]);
eq(m.getPageCount(), 41, 'a 40-page file merges whole');
eq(m.getPage(0).getRotation().angle, 90, 'a page that was already turned keeps its turn');

// ── Split (spec: pages 3-5 of 10, a single page, past the end) ───────────────
const ten = await P.open(await make(5, 10));
let s = await P.open(await P.save(await P.pick(ten, [2, 3, 4])));
eq(widths(s), [503, 504, 505], 'pages 3-5 of 10, in order');
s = await P.open(await P.save(await P.pick(ten, [6])));
eq(widths(s), [507], 'a single page');
check(!!P.parseRange('9-12', 10).error, 'a range past the end is refused before any file is made');
eq(ten.getPageCount(), 10, 'the original keeps all its pages');

// Split every page into a ZIP, checked by the system unzip tool.
const parts = [];
for (let i = 0; i < 10; i++) parts.push({ name: P.pageFileName('report.pdf', i + 1, 10), bytes: await P.save(await P.pick(ten, [i])) });
const zipBytes = P.zip(parts, new Date(2026, 10, 30, 20, 15, 10));
const dir = mkdtempSync(join(tmpdir(), 'pdfzip-'));
writeFileSync(join(dir, 'pages.zip'), zipBytes);
let unzipOk = false, listing = '';
try { execFileSync('unzip', ['-tq', join(dir, 'pages.zip')]); unzipOk = true; listing = execFileSync('unzip', ['-Z1', join(dir, 'pages.zip')], { encoding: 'utf8' }); } catch (e) { unzipOk = false; }
check(unzipOk, 'the ZIP passes unzip -t');
eq(listing.trim().split('\n'), parts.map((p) => p.name), 'the ZIP holds one PDF per page, in order');
execFileSync('unzip', ['-q', '-o', join(dir, 'pages.zip'), '-d', join(dir, 'out')]);
const p7 = await P.open(readFileSync(join(dir, 'out', 'report-page-07.pdf')));
eq(widths(p7), [507], 'page 7 from the ZIP is page 7');
eq(P.crc32(enc('The quick brown fox jumps over the lazy dog')).toString(16), '414fa339', 'CRC-32 check value');

// ── Rotate (spec: all 4 pages 90° clockwise; only page 2) ────────────────────
const four = await make(6, 4, 180);
let r = await P.open(await P.save(P.rotate(await P.open(four), [0, 1, 2, 3], 90)));
eq(angles(r), [270, 90, 90, 90], 'all pages turn 90°, on top of an existing 180°');
r = await P.open(await P.save(P.rotate(await P.open(four), [1], 90)));
eq(angles(r), [180, 90, 0, 0], 'only page 2 turns');
r = await P.open(await P.save(P.rotate(await P.open(four), [2], -90)));
eq(angles(r)[2], 270, 'counter-clockwise is 270');
r = await P.open(await P.save(P.rotate(await P.open(four), [3], 180)));
eq(angles(r)[3], 180, '180°');
check(/\/Rotate 90/.test(Buffer.from(await P.save(P.rotate(await P.open(await make(7, 1)), [0], 90))).toString('latin1')) ||
  (await P.open(await P.save(P.rotate(await P.open(await make(7, 1)), [0], 90)))).getPage(0).getRotation().angle === 90, 'the turn is saved in the file (/Rotate)');
const portrait = (await P.open(await make(1, 1))).getPage(0); // 101 x 400
eq(P.orientation(portrait), 'portrait', 'portrait');
portrait.setRotation(degrees(90));
eq(P.orientation(portrait), 'landscape', 'a turned portrait page shows as landscape');

// ── Pages ────────────────────────────────────────────────────────────────────
const sitemap = read('sitemap.xml'), home = read('index.html'), llms = read('llms.txt');
const specTitles = {
  'merge-pdf': 'Merge PDF | Combine PDFs Into One, Free | Lazy Cat Tools',
  'split-pdf': 'Split PDF | Extract Pages From a PDF, Free | Lazy Cat Tools',
  'rotate-pdf': 'Rotate PDF | Fix Sideways PDF Pages, Free | Lazy Cat Tools',
  'compress-pdf': 'Compress PDF | Reduce PDF File Size, Free | Lazy Cat Tools',
};
for (const t of PDF_TOOLS) {
  const url = pdfToolUrl(t), html = read(`${url.slice(1)}index.html`);
  check(html.includes(`<title>${specTitles[t.slug]}</title>`), `${t.slug}: spec title`);
  check(html.includes(`<h1>${t.name}</h1>`), `${t.slug}: H1`);
  check(html.includes(`<link rel="canonical" href="https://lazycattools.com${url}">`), `${t.slug}: canonical`);
  check(new RegExp(`<loc>https://lazycattools.com${url}</loc>\\s*<changefreq>monthly</changefreq>\\s*<priority>0.8</priority>`).test(sitemap), `${t.slug}: sitemap, monthly, 0.8`);
  check(home.includes(`href="${url}" class="tool-card-link"`), `${t.slug}: homepage card`);
  check(llms.includes(`(https://lazycattools.com${url})`), `${t.slug}: llms.txt`);
  const faqs = (html.match(/<details/g) || []).length;
  check(faqs >= 4 && faqs <= 5, `${t.slug}: 4 or 5 FAQs (got ${faqs})`);
  check(html.includes('Everything runs in your browser') && html.includes('Your PDF never leaves your device'), `${t.slug}: browser-only wording`);
  check(html.includes('over about 50 MB'), `${t.slug}: big-file line`);
  check(/accept="application\/pdf,\.pdf"/.test(html), `${t.slug}: PDF-only picker`);
  check(html.includes('<h2 id="more-tools-heading">More PDF tools</h2>'), `${t.slug}: More PDF tools`);
  for (const o of PDF_TOOLS.filter((x) => x !== t)) check(html.includes(`<li><a href="${pdfToolUrl(o)}">${o.name}</a></li>`), `${t.slug}: links to ${o.slug}`);
  check(html.includes('<li><a href="/#pdf-tools">All free tools</a></li>'), `${t.slug}: link back to the homepage list`);
  check(/\/assets\/vendor\/pdf-lib-1\.17\.1\.min\.js\?v=[0-9a-f]{8}/.test(html) && /pdf-tools\.js\?v=[0-9a-f]{8}/.test(html), `${t.slug}: bundled pdf-lib, hashed`);
  check(!/cdn|unpkg|jsdelivr/i.test(html), `${t.slug}: nothing from a CDN`);
  check(!/—/.test(html.replace(/<script[\s\S]*?<\/script>/g, '')), `${t.slug}: no em dashes in the page text`);
  check(html.indexOf('ad-mid') > html.indexOf('class="tool-card"'), `${t.slug}: ad below the tool`);
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((x) => x[1]);
  check(ids.length === new Set(ids).size, `${t.slug}: ids are unique`);
  const js = read(`${url.slice(1)}tool.js`);
  for (const id of [...js.matchAll(/\$\('([a-z-]+)'\)/g)].map((x) => x[1])) check(ids.includes(id), `${t.slug}: tool.js uses #${id}, which exists`);
  check(!/autoDownload|\.click\(\);\s*\/\/ auto/.test(js) && /btn-download'\)\.addEventListener\('click'/.test(js), `${t.slug}: downloads only on click`);
}
check(/multiple hidden>/.test(read('pdf-tools/merge-pdf/index.html')), 'Merge takes several files');
check(read('pdf-tools/compress-pdf/index.html').includes('only shrank by 2%'), 'Compress is honest about small savings');
check((sitemap.match(/<loc>/g) || []).length >= 99, 'sitemap has at least 99 URLs');

console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
