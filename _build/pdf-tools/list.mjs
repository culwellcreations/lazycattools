// Every PDF tool, in homepage order. One source for the homepage cards,
// the "More PDF tools" block on each page, the sitemap and llms.txt.
// Page text lives in _build/pdf-tools/<slug>.mjs; behavior in pdf-tools/<slug>/tool.js.

const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const page = '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>';

export const PDF_TOOLS = [
  {
    slug: 'merge-pdf', priority: '0.8',
    name: 'Merge PDF',
    card: 'Combine PDFs into one file, in the order you choose.',
    llms: 'Combine two or more PDFs into one, in the order listed (reorder with up and down buttons, remove any file first). Shows each file\'s page count, then the merged page count and file size. Runs in the browser with pdf-lib; the files are never uploaded.',
    icon: svg(`${page}<line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/>`),
  },
  {
    slug: 'split-pdf', priority: '0.8',
    name: 'Split PDF',
    card: 'Take out a page or a range, or split every page into its own file.',
    llms: 'Extract one page or one page range (like 3-5) from a PDF as a new PDF, or split every page into its own PDF, downloaded together as one ZIP file. Checks the page numbers exist first. Runs in the browser; the file is never uploaded.',
    icon: svg('<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/>'),
  },
  {
    slug: 'rotate-pdf', priority: '0.8',
    name: 'Rotate PDF',
    card: 'Fix sideways or upside-down pages, all at once or one by one.',
    llms: 'Rotate every page of a PDF, or only the pages picked from a numbered list, 90° clockwise, 90° counter-clockwise or 180°. The rotation is saved in the file, so it opens turned in any PDF reader. Runs in the browser; the file is never uploaded.',
    icon: svg('<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>'),
  },
  {
    slug: 'compress-pdf', priority: '0.8',
    name: 'Compress PDF',
    card: 'Shrink a PDF to fit an email or upload limit.',
    llms: 'Make a PDF smaller by re-saving the photos and scans inside it at a lower resolution and JPEG quality, with a "Smaller file" or "Keep quality" choice. Text, page count and page order stay the same. Shows the before and after size and says plainly when a PDF barely shrinks (mostly-text PDFs and already-compressed images). Runs in the browser; the file is never uploaded.',
    icon: svg(`${page}<polyline points="9 13 12 16 15 13"/><line x1="12" y1="10" x2="12" y2="16"/>`),
  },
];

export const pdfToolUrl = (t) => `/pdf-tools/${t.slug}/`;
