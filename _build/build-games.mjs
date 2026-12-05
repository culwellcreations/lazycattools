// Builds the Games section. Run from the repo root:
//   node _build/build-games.mjs   (then node _build/build-kitchen.mjs for the sitemap)
//
// Writes /games/<slug>/index.html for each game in _build/games/list.mjs, from
// _build/games/<slug>.mjs, plus the homepage cards and the llms.txt block
// (between games:start/end markers). Shared rules: assets/js/games.js.

import { GAMES } from './games/list.mjs';
import { buildSection } from './section-pages.mjs';

const built = await buildSection({
  marker: 'games',
  list: GAMES,
  moreHeading: 'More games',
  llmsHeading: 'Games',
  builder: 'build-games.mjs',
  css: ['/assets/css/games.css'],
  scripts: (t) => ['/assets/js/games.js', ...({ 'word-search': ['/assets/js/word-search-themes.js'], 'relic-dig': ['/assets/js/relic-dig.js'] }[t.slug] || [])],
});

console.log(`Built ${built} game pages.`);
