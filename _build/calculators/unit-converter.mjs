import { segmented, field, result, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

const select = (id, label) => `    <div class="field-group">
      <label for="${id}">${label}</label>
      <select id="${id}"></select>
    </div>`;

export default {
  homeTip: true, // phones get a "save to your home screen" tip under the tool
  title: 'Unit Converter | Length, Weight & Temperature, Free | Lazy Cat Tools',
  description: 'Free unit converter. Convert inches to cm, pounds to kg, Fahrenheit to Celsius and more. No sign-up.',
  ogDescription: 'Convert inches, feet, miles, cm and km, ounces, pounds, grams and kg, and °F, °C and K on one page. Free, no sign-up.',
  intro: 'Convert length, weight and temperature on one page: inches to centimeters, pounds to kilograms, Fahrenheit to Celsius and more. The answer updates as you type. Free forever, no sign-up, and nothing you enter leaves your device.',

  tool: `
<section class="input-section" aria-label="Unit converter">
${segmented('uc-kind', 'What are you converting?', [['length', 'Length', true], ['weight', 'Weight'], ['temperature', 'Temperature']])}

${field('uc-value', 'Value', { kind: 'signed', value: '1' })}
  <div class="calc-units">
${select('uc-from', 'From')}
    <button type="button" class="btn-secondary calc-swap" id="uc-swap" aria-label="Swap the from and to units">
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
      <span>Swap</span>
    </button>
${select('uc-to', 'To')}
  </div>
</section>
${result('uc', 'Answer')}
${PRIVATE_NOTE}`,

  content: `
<h2>How the unit converter works</h2>
<p>Pick <strong>Length</strong>, <strong>Weight</strong> or <strong>Temperature</strong>, choose the unit you have and the unit you want, then type the number. The answer updates as you type, with the conversion factor or formula underneath. <strong>Swap</strong> flips the two units and keeps your number.</p>
<h3>Length and weight</h3>
<p>These use the exact international definitions: 1 inch is exactly 2.54 centimeters, and 1 pound is exactly 0.45359237 kilograms. Everything else follows from those: 12 inches in a foot, 3 feet in a yard, 5,280 feet in a mile, 16 ounces in a pound and 1,000 grams in a kilogram. So 1 mile is 1.609344 kilometers and 1 ounce is about 28.3495 grams.</p>
<p>Answers show up to 4 decimal places, so 1 mile shows as 1.6093 km and 10 pounds as 4.5359 kg. A number too small to show in 4 places keeps 4 significant figures instead of turning into 0.</p>
<h3>Temperature</h3>
<p>Temperature isn't a straight multiplication, because the scales start in different places. The formulas are:</p>
<ul>
  <li>°C = (°F − 32) × 5/9</li>
  <li>°F = (°C × 9/5) + 32</li>
  <li>K = °C + 273.15</li>
</ul>
<p>So 72 °F is 22.2 °C, and water boils at 212 °F, which is 100 °C. Answers show 1 decimal place. Nothing can be colder than absolute zero (0 K, −273.15 °C or −459.67 °F), so a temperature below that gets a message instead of an answer.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>Converting a recipe's weights</strong> from ounces and pounds to grams. For cups, use the <a href="/kitchen/cups-to-grams/">Cups to Grams converter</a>, since a cup of flour and a cup of sugar weigh different amounts.</li>
  <li><strong>Working out a distance in kilometers</strong>, like a 5K or 10K run in miles.</li>
  <li><strong>Converting a weight for shipping</strong> between pounds and kilograms.</li>
  <li><strong>Checking an oven temperature in Celsius.</strong> For the usual baking temperatures and gas marks, see the <a href="/kitchen/oven-temperature/">Oven Temperature converter</a>.</li>
</ul>
${PRIVATE_SECTION}`,

  faq: [
    ['How do I convert inches to cm?', 'Multiply the inches by 2.54. 10 inches is 10 × 2.54 = 25.4 cm. To go the other way, divide centimeters by 2.54.'],
    ['How do I convert pounds to kg?', 'Multiply the pounds by 0.45359237, or roughly 0.4536. 10 pounds is 4.5359 kg. To go from kilograms to pounds, multiply by about 2.2046.'],
    ['How do I convert Fahrenheit to Celsius?', 'Subtract 32, then multiply by 5/9. 72 °F is (72 − 32) × 5/9 = 22.2 °C. From Celsius to Fahrenheit, multiply by 9/5 and add 32.'],
    ['Can I convert miles to kilometers?', 'Yes. Pick Length, then miles and kilometers. 1 mile is 1.609344 km, so 5 miles is about 8.0467 km, and a 5K run is about 3.1069 miles.'],
    ['Do I need an account?', 'No. There\'s nothing to sign up for or install, and nothing you type is saved or sent anywhere.'],
  ],
};
