// Builds the PDF Tools section. Run from the repo root:
//   node _build/build-pdf-tools.mjs   (then node _build/build-kitchen.mjs for the sitemap)
//
// Writes /pdf-tools/<slug>/index.html for each tool in _build/pdf-tools/list.mjs,
// from _build/pdf-tools/<slug>.mjs, plus the homepage cards and the llms.txt block
// (between pdf-tools:start/end markers). Shared file handling: assets/js/pdf-tools.js,
// which uses pdf-lib 1.17.1 (MIT), bundled at assets/vendor/ so nothing loads from a CDN.

import { PDF_TOOLS } from './pdf-tools/list.mjs';
import { buildSection } from './section-pages.mjs';

const built = await buildSection({
  marker: 'pdf-tools',
  list: PDF_TOOLS,
  moreHeading: 'More PDF tools',
  llmsHeading: 'PDF Tools',
  builder: 'build-pdf-tools.mjs',
  css: ['/assets/css/image-tools.css', '/assets/css/pdf-tools.css'],
  scripts: () => ['/assets/vendor/pdf-lib-1.17.1.min.js', '/assets/js/pdf-tools.js'],
});

console.log(`Built ${built} PDF tool pages.`);
