import { picker, copyButton, COPY_ANNOUNCE, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

const LOCK_ICON = '<svg class="ct-lock-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path class="ct-shackle" d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
const slot = (i) => `  <li class="ct-slot" id="pl-slot-${i}">
    <div class="ct-pal-swatch" id="pl-sw-${i}" role="img" aria-label="Color ${i + 1}"></div>
    <code class="ct-pal-hex" id="pl-hex-${i}"></code>
    <div class="ct-slot-buttons">
      ${copyButton(`pl-hex-${i}`, `color ${i + 1}`)}
      <button type="button" class="btn-secondary ct-lock" id="pl-lock-${i}" aria-pressed="false" aria-label="Lock color ${i + 1}">${LOCK_ICON}<span class="ct-lock-label">Lock</span></button>
    </div>
  </li>`;

export default {
  title: 'Color Palette Generator | Make a 5-Color Palette, Free | Lazy Cat Tools',
  description: 'Free color palette generator. Turn one color into a 5-color palette: complementary, analogous, triadic or monochrome. No sign-up.',
  ogDescription: 'Turn one color into a 5-color palette with real color harmony rules, lock the colors you like, and copy every hex code. Free, no sign-up.',
  intro: 'Pick one color and get a 5-color palette that goes with it, using the classic color harmony rules. Lock the colors you like, then copy one code or all five. Free forever, no sign-up, and nothing you pick leaves your device.',

  tool: `
<section class="input-section" aria-label="Starting color">
  <span class="ct-group-label">Starting color</span>
${picker('pl', '#3730A3')}
  <button type="button" class="btn-secondary ct-random" id="pl-random">
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/></svg>
    Random starting color
  </button>
  <div class="field-group">
    <span class="ct-group-label" id="pl-mode-label">Harmony</span>
    <div class="segmented" id="pl-mode" role="group" aria-labelledby="pl-mode-label">
      <button type="button" class="seg" data-value="complementary" aria-pressed="false">Complementary</button>
      <button type="button" class="seg" data-value="analogous" aria-pressed="true">Analogous</button>
      <button type="button" class="seg" data-value="triadic" aria-pressed="false">Triadic</button>
      <button type="button" class="seg" data-value="monochromatic" aria-pressed="false">Monochromatic</button>
    </div>
    <p class="field-note" id="pl-mode-note"></p>
  </div>
</section>

<section class="ct-palette-section" aria-label="Your palette">
  <ul class="ct-palette" id="pl-palette">
${[0, 1, 2, 3, 4].map(slot).join('\n')}
  </ul>
  <div class="ct-palette-actions">
    <button type="button" class="btn-primary ct-copy ct-copy-all" data-copy="pl-all" data-label="Copy all" aria-label="Copy all 5 hex codes"><span class="ct-copy-label">Copy all</span></button>
    <button type="button" class="btn-secondary" id="pl-new">New palette</button>
  </div>
  <p class="visually-hidden" id="pl-all"></p>
  <p class="field-note">Locked colors stay put when you change the starting color or the harmony, or tap New palette.</p>
</section>
<p class="visually-hidden" id="pl-announce" aria-live="polite"></p>
${COPY_ANNOUNCE}
${PRIVATE_NOTE}`,

  content: `
<h2>How the palette generator works</h2>
<p>Choose a starting color with the picker, type its hex code, or tap <strong>Random starting color</strong>. Then pick a harmony. The five swatches update straight away, each with its hex code, a <strong>Copy</strong> button and a <strong>Lock</strong> button.</p>
<p>Like one of the colors? Tap <strong>Lock</strong> and it stays put while the rest change, whether you move the starting color, switch harmony or tap <strong>New palette</strong>, which keeps your locks and picks a new random starting color. <strong>Copy all</strong> copies all five hex codes as one comma-separated list, like #309CA3, #3062A3, #3730A3, #7130A3, #A3309C.</p>

<h2>The four harmonies</h2>
<p>Each harmony is a rule about where colors sit on the color wheel, a circle of hues measured in degrees. The palette keeps the starting color's saturation, and every palette includes the starting color itself.</p>
<ul>
  <li><strong>Complementary:</strong> the starting color and its opposite, 180° away on the wheel. Strong contrast. The five are a darker shade, the starting color and a lighter tint, then the opposite color and a lighter tint of it.</li>
  <li><strong>Analogous:</strong> neighbors on the wheel, 30° and 60° either side of the starting color, with the starting color in the middle. Calm and easy to live with.</li>
  <li><strong>Triadic:</strong> three hues evenly spaced, 120° apart, like red, green and blue. Lively but balanced. The five are the starting color and a tint of it, the second hue and a tint of it, and the third hue.</li>
  <li><strong>Monochromatic:</strong> one hue at five levels of lightness, from 20% to 80%, with the starting color in place of the nearest level. Simple and always matches.</li>
</ul>
<p>This is the color wheel screens use, built from red, green and blue light: red's opposite is cyan and blue's opposite is yellow. A painter's color wheel is a little different and puts orange opposite blue, so a paint chart may pair colors differently.</p>
<p>A tint here moves the lightness 45% of the way toward white, and a shade takes it down by 40%, so they look related to the color they came from.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>Picking colors for a website or Etsy shop:</strong> one main color, one for buttons and links, and a couple for backgrounds.</li>
  <li><strong>Making a brand palette from a logo color.</strong> Type the logo's hex code and try each harmony.</li>
  <li><strong>Choosing a room color scheme.</strong> Screens show color differently from paint, so take the codes to a paint store's matching tool or check real samples.</li>
  <li><strong>Finding colors that go together</strong> for a craft project, a party or a set of slides.</li>
</ul>
<p>Before you use two colors for text and background, run them through the <a href="/color-tools/contrast-checker/">Contrast Checker</a> to make sure the text is easy to read.</p>
${PRIVATE_SECTION}`,

  faq: [
    ['What is a complementary palette?', 'Complementary colors sit opposite each other on the color wheel, 180° apart. On the screen color wheel this tool uses, that pairs red with cyan and blue with yellow. They make each other look brighter, which is why one is often used for a button or highlight against the other. This palette gives you the starting color and its opposite, each with lighter or darker versions.'],
    ['What is the difference between analogous and triadic?', 'Analogous colors are neighbors on the color wheel (here, 30° and 60° either side), so they blend calmly. Triadic colors are spread evenly around the wheel, 120° apart, so they contrast more and feel livelier.'],
    ['Can I lock a color I like?', 'Yes. Tap Lock under the color and it says Locked. That color stays put while the rest change, until you tap it again to unlock it.'],
    ['How do I copy the whole palette?', 'Tap Copy all. All five hex codes go on your clipboard as one list, separated by commas, ready to paste into a design app or a note. To copy one color, tap Copy under it.'],
    ['Do I need an account?', 'No. There\'s nothing to sign up for or install, and nothing you pick is saved or sent anywhere, so copy your palette before you close the page.'],
  ],
};
