// Every Color Tool, in homepage order. One source for the homepage cards, the
// "More color tools" block on each page, the sitemap and llms.txt.
// Page text lives in _build/color-tools/<slug>.mjs; behavior in color-tools/<slug>/tool.js.

const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

export const COLOR_TOOLS = [
  {
    slug: 'color-picker', priority: '0.8',
    name: 'Color Picker',
    card: 'Pick any color and copy its hex, RGB and HSL codes in one tap.',
    llms: 'Pick a color by dragging on a saturation and brightness square with a hue slider, with the device\'s own color picker, or by typing a hex code (with or without #, 3 or 6 digits). Shows a large swatch with the HEX, RGB and HSL codes, each with a Copy button, updating live. Keeps the last 5 colors picked as swatches to tap again while the page is open. Nothing is saved.',
    icon: svg('<path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/>'),
  },
  {
    slug: 'hex-to-rgb', priority: '0.8',
    name: 'Hex to RGB Converter',
    card: 'Convert a hex color code to RGB, or RGB back to hex, and see the color.',
    llms: 'Converts a hex color code to RGB and RGB back to hex, both directions live on one page, and shows the color as a swatch with its HEX, RGB and HSL codes, each with a Copy button. Accepts hex with or without #, in any case, and 3-digit shorthand (#F53 means #FF5533). RGB values are kept between 0 and 255. Hex, RGB and HSL only.',
    icon: svg('<path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>'),
  },
  {
    slug: 'color-palette-generator', priority: '0.8',
    name: 'Color Palette Generator',
    card: 'Turn one color into a 5-color palette, lock the ones you like, and copy them all.',
    llms: 'Makes a 5-color palette from one starting color using color harmony rules in HSL: complementary (the opposite hue, +180°), analogous (±30° and ±60°), triadic (+120° and +240°) or monochromatic (the same hue at different lightness). Start from the color picker, a typed hex code or a random color. Each swatch shows its hex code with a Copy button and a Lock button that keeps it when the palette changes. "Copy all" copies the 5 hex codes as a comma-separated list.',
    icon: svg('<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>'),
  },
  {
    slug: 'contrast-checker', priority: '0.8',
    name: 'Contrast Checker',
    card: 'Check that text is readable on its background, with WCAG AA and AAA pass or fail.',
    llms: 'Checks the contrast between a text color and a background color with the WCAG 2.1 contrast ratio (relative luminance), live as you pick or type hex codes, with a Swap button. Shows the ratio (rounded down to 1 decimal, so it never looks like a pass that isn\'t one), Pass or Fail for AA normal text (4.5:1), AA large text (3:1), AAA normal text (7:1) and AAA large text (4.5:1), and a preview of sample text at normal and large sizes. Large text is 18pt and up, or 14pt bold and up.',
    icon: svg('<circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 1 0 20z" fill="currentColor"/>'),
  },
];

export const colorToolUrl = (t) => `/color-tools/${t.slug}/`;
