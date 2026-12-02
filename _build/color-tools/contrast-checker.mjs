import { COPY_ANNOUNCE, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

// A color: the device picker and a hex field side by side, sharing one label.
const colorField = (id, label, hex) => `
  <div class="field-group ct-color-field">
    <label for="${id}-hex">${label}</label>
    <div class="ct-color-row">
      <input type="color" id="${id}-native" value="${hex.toLowerCase()}" aria-label="${label}: device picker">
      <input type="text" id="${id}-hex" class="ct-hex-input" value="${hex}" placeholder="#FF5733" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="9" aria-describedby="${id}-hex-error">
    </div>
    <p class="form-error ct-field-error" id="${id}-hex-error" role="alert" hidden></p>
  </div>`;

const check = (id, label, min) => `      <li class="ct-check" id="cc-${id}"><span class="ct-check-mark" aria-hidden="true"></span><span>${label} <span class="ct-check-min">(needs ${min}:1)</span>: <strong class="ct-check-word" id="cc-${id}-word"></strong></span></li>`;

export default {
  title: 'Contrast Checker | Check Text Contrast (WCAG), Free | Lazy Cat Tools',
  description: 'Free contrast checker. Check if text is readable on a background color, with WCAG AA and AAA pass/fail. No sign-up.',
  ogDescription: 'Check whether text is readable on its background with the WCAG contrast ratio, AA and AAA pass or fail, and a live preview. Free, no sign-up.',
  intro: 'Pick a text color and a background color to see the WCAG contrast ratio, whether it passes AA and AAA, and a preview of real text. Free forever, no sign-up, and nothing you pick leaves your device.',

  tool: `
<section class="input-section" aria-label="Colors to check">
  <div class="ct-pair">
${colorField('fg', 'Text color', '#767676')}
    <button type="button" class="btn-secondary ct-swap" id="cc-swap" aria-label="Swap text and background colors">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg>
      Swap
    </button>
${colorField('bg', 'Background color', '#FFFFFF')}
  </div>
</section>

<section class="results-section ct-contrast-result" aria-label="Contrast">
  <div class="result-box">
    <div class="ct-big-label">Contrast ratio</div>
    <div class="result-big ct-ratio" id="cc-ratio"></div>
    <ul class="ct-checks">
${check('aa-normal', 'AA normal text', '4.5')}
${check('aa-large', 'AA large text', '3')}
${check('aaa-normal', 'AAA normal text', '7')}
${check('aaa-large', 'AAA large text', '4.5')}
    </ul>
    <p class="ct-warn" id="cc-warn" hidden></p>
  </div>
  <div class="ct-preview" id="cc-preview">
    <p class="ct-preview-label">Preview</p>
    <p class="ct-preview-normal">Normal text at 16px. The quick brown fox jumps over the lazy cat.</p>
    <p class="ct-preview-large">Large text at 24px (18pt)</p>
    <p class="ct-preview-bold">Bold text at 19px (14pt)</p>
  </div>
  <p class="field-note">Large text means 18pt (24px) and up, or 14pt (about 19px) bold and up.</p>
  <p class="field-note">Contrast is only one part of readability. Font size, weight and spacing matter too.</p>
</section>
<p class="visually-hidden" id="cc-announce" aria-live="polite"></p>
${COPY_ANNOUNCE}
${PRIVATE_NOTE}`,

  content: `
<h2>How the contrast checker works</h2>
<p>Choose a text color and a background color, with the color picker or by typing hex codes (with or without the #). The contrast ratio, the four pass or fail results and the preview update as you go. <strong>Swap</strong> switches the two colors. The ratio stays the same, because contrast doesn't depend on which color is on top.</p>
<p>The page starts with grey #767676 text on white, which is 4.54:1: just enough to pass AA for normal text. One step lighter, #777777, is 4.48:1 and fails.</p>

<h2>How the ratio is worked out</h2>
<p>The checker uses the formula from the Web Content Accessibility Guidelines (WCAG 2.1). First it works out each color's relative luminance, how bright it looks to the eye, from 0 for black to 1 for white. Green counts for most of that, because eyes are most sensitive to it:</p>
<p class="ct-formula">luminance = 0.2126 × red + 0.7152 × green + 0.0722 × blue</p>
<p>(each channel is first converted from 0–255 to a 0–1 light level). Then:</p>
<p class="ct-formula">contrast ratio = (lighter luminance + 0.05) ÷ (darker luminance + 0.05)</p>
<p>That gives a number from 1:1 (the same color twice) to 21:1 (black on white). The page shows it to one decimal place, rounded down, so 4.48:1 shows as 4.4:1, not 4.5:1. WCAG compares the exact number, and rounding up could show 4.5:1 next to a Fail.</p>

<h2>AA and AAA</h2>
<ul>
  <li><strong>AA</strong> is the level most websites aim for, and the one most accessibility laws and policies point to. Normal text needs 4.5:1, large text 3:1.</li>
  <li><strong>AAA</strong> is the stricter level. Normal text needs 7:1, large text 4.5:1.</li>
</ul>
<p>Large text is 18pt (24px) and up, or 14pt (about 19px) and up in bold. Big, heavy letters stay readable at lower contrast, which is why they get the lower number. Logos and purely decorative text don't have a contrast requirement.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>Checking website text</strong> against its background, including grey text, which is easy to make too light.</li>
  <li><strong>Making slides readable</strong> on a projector, where contrast always looks weaker than on your laptop.</li>
  <li><strong>Checking a button label</strong>, like white text on a brand-colored button.</li>
  <li><strong>Making an Etsy listing banner readable</strong> on a phone screen.</li>
</ul>
<p>Need the codes for a color first? Use the <a href="/color-tools/color-picker/">Color Picker</a>, or build matching colors with the <a href="/color-tools/color-palette-generator/">Color Palette Generator</a>.</p>
${PRIVATE_SECTION}`,

  faq: [
    ['What is a good contrast ratio?', 'At least 4.5:1 for normal text and 3:1 for large text. That\'s WCAG level AA, the usual target for websites. For the strictest level, AAA, aim for 7:1 for normal text.'],
    ['What is the difference between AA and AAA?', 'They\'re two levels of the Web Content Accessibility Guidelines. AA is the standard most websites and accessibility policies aim for: 4.5:1 for normal text, 3:1 for large text. AAA is stricter: 7:1 for normal text, 4.5:1 for large text.'],
    ['What counts as large text?', '18pt (24px) and up, or 14pt (about 19px) and up if it\'s bold. Most body text on websites is 16px, so it counts as normal text.'],
    ['Does passing mean my design is good?', 'It means the colors have enough contrast to be read. Readability also depends on font size, weight, spacing and what\'s behind the text, so a pass is a good start, not the whole story.'],
    ['Do I need an account?', 'No. There\'s nothing to sign up for or install, and nothing you pick or type is saved or sent anywhere.'],
  ],
};
