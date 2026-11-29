// Every File & Image tool, in homepage order. One source for the homepage cards,
// the "More file & image tools" block on each page, the sitemap and llms.txt.
// Page text lives in _build/image-tools/<slug>.mjs; behavior in image-tools/<slug>/tool.js.

const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

export const IMAGE_TOOLS = [
  {
    slug: 'image-compressor', priority: '0.8',
    name: 'Image Compressor',
    card: 'Shrink a photo to fit an upload limit. Nothing is uploaded.',
    llms: 'Make a JPG, PNG or WebP image smaller with a quality slider (10 to 100) and a JPG or WebP output choice. Shows the before and after size and the percentage saved. Dimensions stay the same. Runs in the browser with the Canvas API; the image is never uploaded.',
    icon: svg('<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/>'),
  },
  {
    slug: 'image-resizer', priority: '0.8',
    name: 'Image Resizer',
    card: 'Exact pixel sizes for Etsy, Marketplace and profile photos.',
    llms: 'Resize a JPG, PNG or WebP image to exact pixel dimensions or a percentage, with the aspect ratio locked by default and presets for Etsy listing photos (2000 px shortest side), Marketplace (1200 × 1200), profile pictures and web images. Warns before making an image bigger. Keeps the file format. Runs in the browser.',
    icon: svg('<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>'),
  },
  {
    slug: 'image-converter', priority: '0.8',
    name: 'Image Converter',
    card: 'Switch an image between PNG, JPG and WebP.',
    llms: 'Convert an image between PNG, JPG and WebP, with a quality slider for JPG and WebP and a background colour for transparent images saved as JPG. Shows the size before and after. Keeps the dimensions. Runs in the browser.',
    icon: svg('<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>'),
  },
  {
    slug: 'image-cropper', priority: '0.8',
    name: 'Image Cropper',
    card: 'Crop to a square or any shape, and rotate in 90° steps.',
    llms: 'Crop a JPG, PNG or WebP image by dragging a box, free or locked to 1:1, 4:3, 16:9 or 3:2, and rotate it 90° left or right. Shows the crop size in pixels and keeps the file format. Runs in the browser.',
    icon: svg('<path d="M6.13 1L6 16a2 2 0 0 0 2 2h15"/><path d="M1 6.13L16 6a2 2 0 0 1 2 2v15"/>'),
  },
];

export const imageToolUrl = (t) => `/image-tools/${t.slug}/`;
