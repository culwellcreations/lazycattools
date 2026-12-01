// Builds the Everyday Calculators section. Run from the repo root:
//   node _build/build-calculators.mjs   (then node _build/build-kitchen.mjs for the sitemap)
//
// Writes /calculators/<slug>/index.html for each tool in _build/calculators/list.mjs,
// from _build/calculators/<slug>.mjs, plus the homepage cards and the llms.txt block
// (between calculators:start/end markers). Shared maths: assets/js/calculators.js.

import { CALCULATORS } from './calculators/list.mjs';
import { buildSection } from './section-pages.mjs';

const built = await buildSection({
  marker: 'calculators',
  list: CALCULATORS,
  moreHeading: 'More everyday calculators',
  llmsHeading: 'Everyday Calculators',
  builder: 'build-calculators.mjs',
  css: ['/assets/css/calculators.css'],
  scripts: () => ['/assets/js/calculators.js'],
});

console.log(`Built ${built} calculator pages.`);
