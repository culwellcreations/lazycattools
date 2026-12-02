import { picker, codes, COPY_ANNOUNCE, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

export default {
  title: 'Color Picker | Pick a Color, Get Hex, RGB & HSL, Free | Lazy Cat Tools',
  description: 'Free color picker. Pick any color and copy its hex, RGB and HSL codes. No sign-up.',
  ogDescription: 'Pick any color by dragging, tapping or typing a hex code, then copy its hex, RGB and HSL codes in one tap. Free, no sign-up.',
  intro: 'Pick any color by dragging, with your device\'s own picker, or by typing a hex code, and copy its hex, RGB and HSL codes in one tap. Free forever, no sign-up, and nothing you pick leaves your device.',

  tool: `
<section class="input-section" aria-label="Pick a color">
${picker('pk', '#E8A020')}
</section>

<section class="ct-result" aria-label="Your color">
  <div class="ct-swatch ct-swatch-big" id="pk-swatch" role="img" aria-label="Color swatch"></div>
${codes('pk', [['hex', 'HEX', 'the hex code'], ['rgb', 'RGB', 'the RGB code'], ['hsl', 'HSL', 'the HSL code']])}
</section>
<p class="visually-hidden" id="pk-announce" aria-live="polite"></p>

<section class="ct-recent" aria-labelledby="pk-recent-label">
  <span class="ct-group-label" id="pk-recent-label">Recent colors</span>
  <ul class="ct-recent-list" id="pk-recent"></ul>
  <p class="field-note" id="pk-recent-empty">Colors you pick show up here, so you can tap one to go back to it.</p>
  <p class="field-note">The last 5 colors you pick. They're kept only while this page is open.</p>
</section>
${COPY_ANNOUNCE}
${PRIVATE_NOTE}`,

  content: `
<h2>How the color picker works</h2>
<p>Drag the hue slider to choose the color itself, then drag in the square to set how strong it is (left to right) and how bright it is (bottom to top). The swatch and all three codes change as you drag. On a computer you can also click the square and use the arrow keys.</p>
<p>Prefer your device's own picker? Tap <strong>Device picker</strong>. It opens the color chooser built into your phone or browser, and the page follows whatever you pick there. Already have a code? Type it into <strong>Hex code</strong>, with or without the #, like FF5733 or #ff5733.</p>
<p>Tap <strong>Copy</strong> next to a code to put it on your clipboard, ready to paste. The last 5 colors you pick show up under <strong>Recent colors</strong>, so you can go back to one with a tap.</p>

<h2>Hex, RGB and HSL</h2>
<p>All three describe the same color in different ways. Take the orange-red #FF5733:</p>
<ul>
  <li><strong>HEX: #FF5733.</strong> Three pairs of digits for red, green and blue, written in base 16, where 00 is none and FF is full. Most websites, design apps and print shops accept a hex code.</li>
  <li><strong>RGB: rgb(255, 87, 51).</strong> The same three amounts as ordinary numbers from 0 to 255. FF is 255, 57 is 87 and 33 is 51.</li>
  <li><strong>HSL: hsl(11, 100%, 60%).</strong> Hue is the position on the color wheel in degrees (0 is red, 120 is green, 240 is blue), saturation is how strong the color is, and lightness runs from 0% (black) through 50% (the pure color) to 100% (white).</li>
</ul>
<p>With 256 levels each of red, green and blue, there are 16,777,216 possible hex colors. The codes here use the standard conversions: RGB in whole numbers, and HSL rounded to a whole degree and whole percentages.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>Choosing a brand color</strong> for a website or an Etsy shop, and getting the exact code to paste into its settings.</li>
  <li><strong>Matching a color from a photo or logo.</strong> In Chrome, Edge and Safari on a computer, the device picker has an eyedropper that can pick a color from anything on your screen.</li>
  <li><strong>Getting the hex code for a design app</strong> like Canva, or the RGB or HSL code for a website's CSS.</li>
  <li><strong>Narrowing down a paint or craft color.</strong> Screens show color differently from paint and fabric, so check a real sample before you buy.</li>
</ul>
<p>Need a whole set of colors that go together? The <a href="/color-tools/color-palette-generator/">Color Palette Generator</a> turns one color into five. Checking text on a background? Try the <a href="/color-tools/contrast-checker/">Contrast Checker</a>.</p>
${PRIVATE_SECTION}`,

  faq: [
    ['What is a hex code?', 'A hex code is a color written as # and six digits, like #FF5733. The digits come in three pairs for red, green and blue, each from 00 (none) to FF (full), using the numbers 0 to 9 and the letters A to F. Websites and design apps use them because one short code pins down an exact color.'],
    ['What is the difference between RGB and HSL?', 'RGB says how much red, green and blue light make the color, each from 0 to 255. HSL describes the same color as a hue (a point on the color wheel), a saturation (how strong) and a lightness (how close to black or white). HSL is easier to adjust by hand: to make a color lighter, raise the last number.'],
    ['How do I copy the color?', 'Tap Copy next to the code you want. The button says "Copied" for a moment, and the code is on your clipboard, ready to paste.'],
    ['Can I type a hex code in?', 'Yes. Type it into the Hex code box, with or without the #, in capitals or lowercase. 3-digit shorthand works too: #F53 means #FF5533. If it isn\'t a hex code, the page says so and keeps the last color.'],
    ['Do I need an account?', 'No. There\'s nothing to sign up for or install, and nothing you pick or type is saved or sent anywhere.'],
  ],
};
