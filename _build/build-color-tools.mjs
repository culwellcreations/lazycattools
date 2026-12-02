// Builds the Color Tools section. Run from the repo root:
//   node _build/build-color-tools.mjs   (then node _build/build-kitchen.mjs for the sitemap)
//
// Writes /color-tools/<slug>/index.html for each tool in _build/color-tools/list.mjs,
// from _build/color-tools/<slug>.mjs, plus the homepage cards and the llms.txt block
// (between color-tools:start/end markers). Shared maths and widgets: assets/js/colors.js.

import { COLOR_TOOLS } from './color-tools/list.mjs';
import { buildSection } from './section-pages.mjs';

const built = await buildSection({
  marker: 'color-tools',
  list: COLOR_TOOLS,
  moreHeading: 'More color tools',
  llmsHeading: 'Color Tools',
  builder: 'build-color-tools.mjs',
  css: ['/assets/css/color-tools.css'],
  scripts: () => ['/assets/js/colors.js'],
});

console.log(`Built ${built} color tool pages.`);
