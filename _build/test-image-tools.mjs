// Checks the File & Image tools: the shared helpers, the crop-box math, and the pages.
// Run: node _build/test-image-tools.mjs (after node _build/build-image-tools.mjs and build-kitchen.mjs)
// The canvas work itself is checked in a browser; see _build/README.md.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { IMAGE_TOOLS, imageToolUrl } from './image-tools/list.mjs';
import { PRESETS } from './image-tools/image-resizer.mjs';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const IT = require('../assets/js/image-tools.js');
const C = require('../image-tools/image-cropper/tool.js');
const page = (p) => readFileSync(join(ROOT, p, 'index.html'), 'utf8');

let fails = 0, passes = 0;
function check(cond, msg) { if (cond) passes++; else { fails++; console.log('FAIL', msg); } }
const eq = (a, b, msg) => check(JSON.stringify(a) === JSON.stringify(b), `${msg} (got ${JSON.stringify(a)})`);
const near = (a, b, msg, tol = 1e-6) => check(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);

// ── File type checks (by the file's first bytes, not its name) ───────────────
const bytes = (...b) => { const a = new Uint8Array(16); b.forEach((v, i) => { a[i] = v; }); return a; };
eq(IT.sniff(bytes(0xFF, 0xD8, 0xFF, 0xE0)), 'image/jpeg', 'JPG');
eq(IT.sniff(bytes(0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A)), 'image/png', 'PNG');
eq(IT.sniff(bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50)), 'image/webp', 'WebP');
eq(IT.sniff(bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x41, 0x56, 0x45)), null, 'a WAV (also RIFF) is not WebP');
eq(IT.sniff(bytes(0x47, 0x49, 0x46, 0x38)), null, 'GIF is refused');
eq(IT.sniff(bytes(0x25, 0x50, 0x44, 0x46)), null, 'PDF is refused');
eq(IT.sniff(new Uint8Array(4)), null, 'tiny file is refused');
eq(IT.BAD_FILE, "That file isn't a JPG, PNG, or WebP image. Please choose one of those.", 'error wording from the spec');

// ── Sizes and names ──────────────────────────────────────────────────────────
eq(IT.formatBytes(512), '512 bytes', 'bytes');
eq(IT.formatBytes(380000), '380 KB', 'KB');
eq(IT.formatBytes(2400000), '2.4 MB', 'MB with one decimal');
eq(IT.formatBytes(9500), '9.5 KB', 'small KB with one decimal');
eq(IT.formatBytes(15200000), '15 MB', 'big MB rounded');
const ch = IT.change(2400000, 380000);
check(ch.text === '84% smaller' && ch.smaller, '2.4 MB -> 380 KB is 84% smaller (spec example)');
eq(IT.change(100000, 112000).text, '12% larger', 'larger is said plainly');
check(!IT.change(100000, 100000).smaller, 'same size is not smaller');
eq(IT.outName('beach.jpg', 'compressed', 'image/webp'), 'beach-compressed.webp', 'new name and extension');
eq(IT.outName('my.photo.final.PNG', 'cropped', 'image/png'), 'my.photo.final-cropped.png', 'only the last extension goes');
eq(IT.outName('', 'converted', 'image/jpeg'), 'image-converted.jpg', 'no name');
check(IT.outName('a.jpg', 'x', 'image/jpeg') !== 'a.jpg', 'never the original name');

// ── Resizer math (spec checklist) ────────────────────────────────────────────
eq(IT.heightFor(4000, 3000, 1200), 900, '4000 × 3000 at 1200 wide with the lock on is 1200 × 900');
eq(IT.widthFor(4000, 3000, 900), 1200, 'and the other way');
eq(IT.preset(2000, 2000, { mode: 'short', px: 2000 }), { width: 2000, height: 2000 }, 'Etsy preset on a square photo is 2000 × 2000');
eq(IT.preset(4000, 3000, { mode: 'short', px: 2000 }), { width: 2667, height: 2000 }, 'Etsy preset makes the short side 2000 (Etsy minimum)');
eq(IT.preset(3000, 4000, { mode: 'short', px: 2000 }), { width: 2000, height: 2667 }, 'portrait too');
eq(IT.preset(4000, 3000, { mode: 'long', px: 1200 }), { width: 1200, height: 900 }, 'Marketplace fits inside 1200 × 1200');
eq(IT.preset(4000, 3000, { mode: 'long', px: 500 }), { width: 500, height: 375 }, 'profile fits inside 500 × 500');
eq(IT.preset(4000, 3000, { mode: 'width', px: 800 }), { width: 800, height: 600 }, 'web image 800 wide');
eq(IT.byPercent(4000, 3000, 50), { width: 2000, height: 1500 }, '50%');
eq(IT.byPercent(3, 3, 10), { width: 1, height: 1 }, 'never below 1 pixel');
const resizerJs = readFileSync(join(ROOT, 'image-tools/image-resizer/tool.js'), 'utf8');
PRESETS.forEach((p) => check(resizerJs.includes(`${p.id}: { mode: '${p.mode}', px: ${p.px} }`), `page preset ${p.id} matches the script`));
check(/larger than your original, so it may look blurry/.test(page('image-tools/image-resizer')) && /Make it bigger anyway/.test(page('image-tools/image-resizer')), 'upscale warning and confirm');

// ── iPhone pixel limit ───────────────────────────────────────────────────────
const f = IT.fitPixels(5712, 4284, IT.IOS_MAX_PIXELS);
check(f.scaled && f.width * f.height <= IT.IOS_MAX_PIXELS && Math.abs(f.width / f.height - 5712 / 4284) < 0.002, `24 MP photo fits under 16.7 MP (${f.width} × ${f.height})`);
eq(IT.fitPixels(4032, 3024, IT.IOS_MAX_PIXELS), { width: 4032, height: 3024, scaled: false }, '12 MP photo untouched');
eq(IT.fitPixels(4032, 3024, Infinity).scaled, false, 'no limit off iPhone');

// ── Cropper math (spec checklist) ────────────────────────────────────────────
const W = 4000, H = 3000;
const inside = (b) => b.x >= -1e-9 && b.y >= -1e-9 && b.x + b.w <= W + 1e-9 && b.y + b.h <= H + 1e-9;
const sq = C.initBox(W, H, 1);
near(sq.w / sq.h, 1, 'square preset starts square');
check(inside(sq), 'starts inside the image');
const r169 = C.initBox(W, H, 16 / 9);
near(r169.w / r169.h, 16 / 9, '16:9 preset starts 16:9');
// Dragging any handle keeps a locked ratio and stays inside the image.
const handles = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
const moves = [[300, 200], [-500, 40], [2000, 2000], [-3000, -3000], [12, -900], [0, 0], [-20, 1500]];
for (const [name, r] of [['1:1', 1], ['4:3', 4 / 3], ['16:9', 16 / 9], ['3:2', 1.5]]) {
  for (const h of handles) {
    for (const [dx, dy] of moves) {
      const b = C.resizeBox(C.initBox(W, H, r), h, dx, dy, W, H, r);
      near(b.w / b.h, r, `${name} ${h} ${dx},${dy} keeps its shape`, 1e-6);
      check(inside(b), `${name} ${h} ${dx},${dy} stays inside`);
      check(b.w >= C.MIN - 1e-9 && b.h >= C.MIN - 1e-9, `${name} ${h} ${dx},${dy} not too small`);
    }
  }
}
for (const h of handles) {
  for (const [dx, dy] of moves) {
    const b = C.resizeBox(C.initBox(W, H, null), h, dx, dy, W, H, null);
    check(inside(b) && b.w >= C.MIN && b.h >= C.MIN, `free ${h} ${dx},${dy} valid`);
  }
}
const free = C.resizeBox({ x: 100, y: 100, w: 1000, h: 1000 }, 'se', 200, -300, W, H, null);
eq([free.w, free.h], [1200, 700], 'free crop is any shape');
const moved = C.moveBox({ x: 100, y: 100, w: 1000, h: 1000 }, 99999, -99999, W, H);
eq([moved.x, moved.y], [3000, 0], 'moving stops at the edges');
const nb = C.setRatio({ x: 0, y: 0, w: 4000, h: 3000 }, 16 / 9, W, H);
near(nb.w / nb.h, 16 / 9, 'switching to 16:9 locks the box');
check(inside(nb), 'and stays inside');
eq(C.pixels({ x: 999.6, y: 0.2, w: 1200.4, h: 899.7 }, W, H), { x: 1000, y: 0, w: 1200, h: 900 }, 'whole pixels: "Crop: 1200 × 900"');
eq(C.pixels({ x: 3999.9, y: 2999.9, w: 50, h: 50 }, W, H).w >= 1, true, 'never zero or outside');
// A square crop of a photo gives a square image at the shown size.
const sqp = C.pixels(C.initBox(W, H, 1), W, H);
check(sqp.w === sqp.h, `square crop is square (${sqp.w} × ${sqp.h})`);

// ── Pages, links, sitemap, homepage, llms.txt ────────────────────────────────
const sm = readFileSync(join(ROOT, 'sitemap.xml'), 'utf8');
const home = readFileSync(join(ROOT, 'index.html'), 'utf8');
const llms = readFileSync(join(ROOT, 'llms.txt'), 'utf8');
const TITLES = {
  'image-compressor': 'Image Compressor | Compress JPG, PNG &amp; WebP, Free | Lazy Cat Tools',
  'image-resizer': 'Image Resizer | Resize Photos to Exact Pixels, Free | Lazy Cat Tools',
  'image-converter': 'Image Converter | PNG, JPG &amp; WebP Converter, Free | Lazy Cat Tools',
  'image-cropper': 'Image Cropper | Crop Photos Online, Free | Lazy Cat Tools',
};
const DOWNLOAD = {
  'image-compressor': 'Download compressed image', 'image-resizer': 'Download resized image',
  'image-converter': 'Download converted image', 'image-cropper': 'Download cropped image',
};
for (const t of IMAGE_TOOLS) {
  const path = imageToolUrl(t);
  const html = page(path.replace(/^\/|\/$/g, ''));
  check(html.includes(`<title>${TITLES[t.slug]}</title>`), `${t.slug} title tag`);
  check(html.includes(`<h1>${t.name}</h1>`), `${t.slug} H1`);
  check(new RegExp(`<loc>https://lazycattools.com${path}</loc>\\s*<changefreq>monthly</changefreq>\\s*<priority>0.8</priority>`).test(sm), `${path} in sitemap at 0.8`);
  check(home.includes(`href="${path}"`), `${path} on the homepage`);
  check(llms.includes(`(https://lazycattools.com${path})`), `${path} in llms.txt`);
  check(/More file &amp; image tools/.test(html) && html.includes('href="/#image-tools"'), `${t.slug} has More file & image tools and a link to all tools`);
  IMAGE_TOOLS.filter((o) => o !== t).forEach((o) => check(html.includes(`href="${imageToolUrl(o)}"`), `${t.slug} links to ${o.slug}`));
  check(/Everything runs in your browser/.test(html) && /never uploaded/.test(html), `${t.slug} says it's private`);
  check(html.includes('accept="image/jpeg,image/png,image/webp'), `${t.slug} file picker takes JPG, PNG, WebP`);
  check(/<button type="button" class="btn-primary it-choose" id="btn-choose">Choose image<\/button>/.test(html), `${t.slug} Choose image is a real button`);
  check(/Drop an image here/.test(html), `${t.slug} drop zone`);
  check(html.includes(`${DOWNLOAD[t.slug]}</button>`), `${t.slug} download button`);
  check(/id="before"/.test(html) && /id="after"/.test(html), `${t.slug} before and after panels`);
  check(/id="summary" aria-live="polite"/.test(html), `${t.slug} result is announced`);
  check((html.match(/<details/g) || []).length >= 5, `${t.slug} has 5 FAQs`);
  check(html.indexOf('class="tool-card"') < html.indexOf('ad-mid'), `${t.slug} ad comes after the tool`);
  check(html.includes('image-tools.css?v=') && html.includes('image-tools.js?v=') && html.includes('tool.js?v='), `${t.slug} loads styles and scripts`);
  check(!/<button(?![^>]*type=)/.test(html), `${t.slug} buttons have a type`);
}
const comp = page('image-tools/image-compressor');
check(/<input type="range" id="quality" min="10" max="100" step="1" value="80">/.test(comp), 'compressor quality 10–100, default 80');
check(/PNG files are lossless/.test(comp), 'compressor PNG note');
const conv = page('image-tools/image-converter');
check(/<input type="range" id="quality" min="10" max="100" step="1" value="85">/.test(conv), 'converter quality default 85');
check(/<input type="color" id="bg" value="#ffffff">/.test(conv) && /JPG has no transparency/.test(conv), 'converter JPG background, white by default');
const crop = page('image-tools/image-cropper');
['Free', 'Square 1:1', '4:3', '16:9', '3:2'].forEach((r) => check(crop.includes(`>${r}</button>`), `cropper ${r} preset`));
check(/Rotate left/.test(crop) && /Rotate right/.test(crop), 'cropper rotate buttons');
check((crop.match(/data-handle=/g) || []).length === 8, 'eight resize handles');
const js = readFileSync(join(ROOT, 'assets/js/image-tools.js'), 'utf8');
check(!/fetch\(|XMLHttpRequest|sendBeacon/.test(js + resizerJs), 'image scripts make no network requests');
check(home.indexOf('id="word-games-heading"') < home.indexOf('id="image-tools-heading"'), 'File & Image Tools section after Word Games');

console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
