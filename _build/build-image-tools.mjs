// Builds the File & Image Tools section. Run from the repo root:
//   node _build/build-image-tools.mjs   (then node _build/build-kitchen.mjs for the sitemap)
//
// Writes /image-tools/<slug>/index.html for each tool in _build/image-tools/list.mjs,
// from _build/image-tools/<slug>.mjs, plus the homepage cards and the llms.txt block
// (between image-tools:start/end markers). Shared file handling: assets/js/image-tools.js.

import { IMAGE_TOOLS } from './image-tools/list.mjs';
import { buildSection } from './section-pages.mjs';

const built = await buildSection({
  marker: 'image-tools',
  list: IMAGE_TOOLS,
  moreHeading: 'More file & image tools',
  llmsHeading: 'File & Image Tools',
  builder: 'build-image-tools.mjs',
  css: ['/assets/css/image-tools.css'],
  scripts: () => ['/assets/js/image-tools.js'],
});

console.log(`Built ${built} image tool pages.`);
