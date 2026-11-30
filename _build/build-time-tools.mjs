// Builds the Time Tools section. Run from the repo root:
//   node _build/build-time-tools.mjs   (then node _build/build-kitchen.mjs for the sitemap)
//
// Writes /time-tools/<slug>/index.html for each tool in _build/time-tools/list.mjs,
// from _build/time-tools/<slug>.mjs, plus the homepage cards and the llms.txt block
// (between time-tools:start/end markers). Shared time handling: assets/js/time-tools.js.

import { TIME_TOOLS } from './time-tools/list.mjs';
import { buildSection } from './section-pages.mjs';

const built = await buildSection({
  marker: 'time-tools',
  list: TIME_TOOLS,
  moreHeading: 'More time tools',
  llmsHeading: 'Time Tools',
  builder: 'build-time-tools.mjs',
  css: ['/assets/css/time-tools.css'],
  scripts: () => ['/assets/js/time-tools.js'],
});

console.log(`Built ${built} time tool pages.`);
