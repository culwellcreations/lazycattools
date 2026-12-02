import { hexField, codes, COPY_ANNOUNCE, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

const channel = (id, label, value) => `
    <div class="field-group">
      <label for="${id}">${label}</label>
      <input type="text" inputmode="numeric" id="${id}" value="${value}" autocomplete="off" maxlength="5" aria-describedby="${id}-error">
      <p class="form-error ct-field-error" id="${id}-error" role="alert" hidden></p>
    </div>`;

export default {
  title: 'Hex to RGB Converter | Convert Hex to RGB & Back, Free | Lazy Cat Tools',
  description: 'Free hex to RGB converter. Turn a hex color into RGB, or RGB into hex, and see the color. No sign-up.',
  ogDescription: 'Type a hex code to get RGB, or RGB numbers to get hex, and see the color, with HSL too. Free, no sign-up.',
  intro: 'Type a hex code to get its RGB values, or type RGB values to get the hex code, and see the color as you go. Free forever, no sign-up, and nothing you type leaves your device.',

  tool: `
<section class="input-section" aria-label="Hex and RGB">
  <div class="ct-convert">
${hexField('hx-hex', 'Hex code', '#FF5733').trim().replace(/^/gm, '    ')}
    <fieldset class="ct-rgb">
      <legend>RGB <span class="hint">(0 to 255)</span></legend>
      <div class="ct-rgb-fields">
${channel('hx-r', 'Red', '255')}
${channel('hx-g', 'Green', '87')}
${channel('hx-b', 'Blue', '51')}
      </div>
    </fieldset>
  </div>
  <p class="field-note">Hex codes can be 6 digits, or 3-digit shorthand like #F53, which means #FF5533.</p>
  <p class="field-note">Values are kept between 0 and 255.</p>
</section>

<section class="ct-result ct-result-side" aria-label="Your color">
  <div class="ct-swatch" id="hx-swatch" role="img" aria-label="Color swatch"></div>
  <div class="ct-result-codes">
${codes('hx', [['hex', 'HEX', 'the hex code'], ['rgb', 'RGB', 'the RGB code'], ['nums', 'R, G, B', 'the three RGB numbers'], ['hsl', 'HSL', 'the HSL code']]).trim().replace(/^/gm, '    ')}
    <p class="ct-note" id="hx-note" hidden></p>
  </div>
</section>
<p class="visually-hidden" id="hx-announce" aria-live="polite"></p>
${COPY_ANNOUNCE}
${PRIVATE_NOTE}`,

  content: `
<h2>How the hex to RGB converter works</h2>
<p>It works both ways. Type a hex code like #FF5733 and the Red, Green and Blue boxes fill in with 255, 87 and 51. Or type the three RGB numbers and the hex code fills in. The swatch shows the color either way, and the HEX, RGB and HSL codes underneath each have a <strong>Copy</strong> button.</p>
<p>The hex code can go in with or without the #, in capitals or lowercase. RGB values run from 0 to 255. Type a bigger number, like 300, and the converter uses 255 and says so. Whole numbers only, since that's how RGB is written.</p>

<h2>How hex becomes RGB</h2>
<p>A hex code is three pairs of digits: red, green, then blue. Each pair is a number in base 16, which counts 0 to 9 and then A to F, so each pair goes from 00 (0) to FF (255). To turn a pair into a normal number, multiply the first digit by 16 and add the second:</p>
<ul>
  <li><strong>FF</strong> = 15 × 16 + 15 = 255 red</li>
  <li><strong>57</strong> = 5 × 16 + 7 = 87 green</li>
  <li><strong>33</strong> = 3 × 16 + 3 = 51 blue</li>
</ul>
<p>So #FF5733 is rgb(255, 87, 51). Going the other way, each number is written as two base-16 digits: 87 is 5 sixteens and 7 left over, so 57.</p>
<h3>3-digit hex codes</h3>
<p>A 3-digit code is shorthand: each digit is doubled. #F53 means #FF5533, which is rgb(255, 85, 51). Only colors whose pairs are doubled digits can be written this way, so #FF5733 has no short form.</p>
<h3>HSL as well</h3>
<p>The third line is the same color as HSL: hue in degrees around the color wheel, then saturation and lightness as percentages. #FF5733 is hsl(11, 100%, 60%). Some apps and most website stylesheets accept it.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>Turning a brand hex code into RGB</strong> for a design app or a slide program that only takes the three numbers.</li>
  <li><strong>Turning RGB values from a screenshot tool into hex</strong> for a website or a shop theme.</li>
  <li><strong>Checking what a hex code actually looks like</strong> before you use it.</li>
</ul>
<p>Want to pick a color by eye instead? The <a href="/color-tools/color-picker/">Color Picker</a> gives you all three codes as you drag.</p>
${PRIVATE_SECTION}`,

  faq: [
    ['What is a hex code?', 'A hex code is a color written as # and six digits, like #FF5733: one pair each for red, green and blue. Each pair goes from 00 to FF, using 0 to 9 and A to F. It\'s the most common way to write a color for websites and design apps.'],
    ['What is RGB?', 'RGB says how much red, green and blue light make a color, each as a number from 0 (none) to 255 (full). rgb(0, 0, 0) is black, rgb(255, 255, 255) is white and rgb(255, 0, 0) is pure red. It\'s the same information as a hex code, written as ordinary numbers.'],
    ['Can I use 3-digit hex like #F53?', 'Yes. A 3-digit hex code is shorthand where each digit is doubled, so #F53 means #FF5533. The converter shows the full 6-digit code.'],
    ['What happens if I type a number over 255?', 'It\'s kept between 0 and 255. Type 300 and the converter uses 255, and a note under the box says so. RGB can\'t go higher, because 255 is FF, the most a hex pair can hold.'],
    ['Do I need an account?', 'No. There\'s nothing to sign up for or install, and nothing you type is saved or sent anywhere.'],
  ],
};
