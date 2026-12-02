// Writes the "Featured tools" row on the homepage (between featured:start/end)
// from the list in _build/featured.mjs. Each card is copied from that tool's own
// card further down the homepage, so the name and description always match.
// Run: node _build/build-featured.mjs   (build-kitchen.mjs also runs it at the end)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { FEATURED } from './featured.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export function buildFeatured() {
  const file = join(ROOT, 'index.html');
  const html = readFileSync(file, 'utf8');
  const re = /(<!-- featured:start[^>]*-->)[\s\S]*?(<!-- featured:end -->)/;
  if (!re.test(html)) throw new Error('index.html: missing featured:start/end markers');
  const rest = html.replace(re, '');
  const cards = FEATURED.map((path) => {
    const esc = path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const m = rest.match(new RegExp(`( *)<a href="${esc}" class="tool-card-link">[\\s\\S]*?</a>`));
    if (!m) throw new Error(`featured.mjs: no homepage card for ${path}`);
    return m[0].replace(/^ */, '        ');
  });
  writeFileSync(file, html.replace(re, `$1\n${cards.join('\n\n')}\n$2`));
  return cards.length;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(`Featured ${buildFeatured()} tools on the homepage.`);
