// Site-wide checks: homepage search and featured row, breadcrumbs on every tool
// page, and the small logo. Run: node _build/test-site.mjs (after the builds)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FEATURED } from './featured.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
let fails = 0, passes = 0;
function check(cond, msg) { if (cond) passes++; else { fails++; console.log('FAIL', msg); } }

// Homepage
const home = read('index.html');
check(/<label for="tool-search-input">/.test(home), 'search has a label');
check(/<input type="search" id="tool-search-input" placeholder="Search tools…"/.test(home), 'search box');
check(/id="tool-search-status" aria-live="polite"/.test(home), 'search results announced');
check(/src="\/assets\/js\/home-search\.js\?v=[0-9a-f]{8}"/.test(home), 'search script, hashed');
const featured = home.split('<!-- featured:start')[1].split('<!-- featured:end')[0];
const featuredLinks = [...featured.matchAll(/<a href="([^"]+)" class="tool-card-link">/g)].map((m) => m[1]);
check(JSON.stringify(featuredLinks) === JSON.stringify(FEATURED), `featured row matches featured.mjs (${featuredLinks.length})`);
check(featuredLinks.length === 6, 'exactly 6 featured tools');
for (const p of FEATURED) check(existsSync(join(ROOT, p, 'index.html')), `featured page exists: ${p}`);
check(home.indexOf('id="featured"') < home.indexOf('id="tools"'), 'featured row above the sections');

// Breadcrumbs on every tool page outside the kitchen and guides (which have their own)
const SECTIONS = { tools: 'Randomizers', 'word-games': 'Word Games', 'image-tools': 'File &amp; Image Tools', 'pdf-tools': 'PDF Tools', 'time-tools': 'Time Tools', calculators: 'Everyday Calculators', 'color-tools': 'Color Tools', games: 'Games' };
let pages = 0;
for (const [dir, name] of Object.entries(SECTIONS)) {
  for (const slug of readdirSync(join(ROOT, dir), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
    const f = `${dir}/${slug}/index.html`;
    if (!existsSync(join(ROOT, f))) continue;
    pages++;
    const html = read(f);
    const anchor = dir === 'tools' ? 'tools' : dir;
    check(html.includes(`<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/#${anchor}">${name}</a></li><li aria-current="page">`), `${f}: breadcrumbs`);
    check(html.includes('"@type": "BreadcrumbList"'), `${f}: breadcrumb data`);
    check(home.includes(`id="${anchor}"`), `${f}: section anchor exists on the homepage`);
  }
}
check(pages === 41, `41 tool pages with breadcrumbs (got ${pages})`);

// Logo: the small PNG everywhere, with a size
const all = [];
const walk = (d) => { for (const e of readdirSync(join(ROOT, d), { withFileTypes: true })) { if (e.name.startsWith('.') || e.name === '_build' || e.name === 'node_modules') continue; const p = join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name === 'index.html') all.push(p); } };
walk('.');
check(all.length >= 112, `found ${all.length} pages`);
for (const p of all) {
  const html = read(p);
  check(!html.includes('lazy cat.svg'), `${p}: no 318 KB logo`);
  check(/<img class="site-logo-icon" src="\/assets\/images\/lazy-cat\.png" width="32" height="40"/.test(html) && /<img class="footer-cat-peek" src="\/assets\/images\/lazy-cat\.png" width="64" height="32"/.test(html), `${p}: header and footer logo with width and height`);
}

console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
