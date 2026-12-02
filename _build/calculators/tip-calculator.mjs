import { segmented, field, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

const line = (id, label) => `    <div class="calc-line"><dt>${label}</dt><dd id="${id}"></dd></div>`;

export default {
  homeTip: true, // phones get a "save to your home screen" tip under the tool
  title: 'Tip Calculator | Work Out Tip & Split the Bill, Free | Lazy Cat Tools',
  description: 'Free tip calculator. Work out the tip, the total, and what each person owes. No sign-up.',
  ogDescription: 'Work out a 15%, 18%, 20% or 25% tip, the total, and each person\'s share of the bill. Free, no sign-up.',
  intro: 'Type the bill, pick a tip, and see the tip, the total and what each person owes. The answers update as you type. Free forever, no sign-up, and nothing you enter leaves your device.',

  tool: `
<section class="input-section" aria-label="Tip calculator">
${field('bill', 'Bill amount', { prefix: '$', placeholder: '0.00' })}

${segmented('tip-rate', 'Tip', [['15', '15%'], ['18', '18%'], ['20', '20%', true], ['25', '25%'], ['custom', 'Custom']])}
  <div id="custom-wrap" hidden>
${field('tip-custom', 'Custom tip', { suffix: '%', placeholder: '22' })}
  </div>

  <div class="field-group">
    <label for="people">Number of people <span class="hint">(1–20)</span></label>
    <div class="calc-stepper">
      <button type="button" class="btn-secondary calc-step" id="people-down" aria-label="One fewer person">−</button>
      <input type="text" inputmode="numeric" id="people" autocomplete="off" value="1" aria-describedby="people-error">
      <button type="button" class="btn-secondary calc-step" id="people-up" aria-label="One more person">+</button>
    </div>
    <p class="form-error calc-field-error" id="people-error" role="alert" hidden></p>
  </div>

  <label class="toggle-label"><input type="checkbox" id="round-up"> Round up the total to a whole dollar</label>
</section>

<section class="results-section calc-result" aria-label="Answer">
  <div class="result-box" id="tip-box">
    <div class="result-big" id="tip-big"></div>
    <p class="result-sub" id="tip-work"></p>
    <dl class="calc-lines" id="tip-lines">
${line('tip-amount', 'Tip <span class="calc-dt-note" id="tip-rate-shown"></span>')}
${line('tip-total', 'Total to pay')}
${line('tip-each', 'Each person pays')}
${line('tip-each-tip', 'Tip per person')}
    </dl>
    <p class="calc-note" id="tip-note" hidden></p>
  </div>
</section>
<p class="visually-hidden" id="tip-announce" aria-live="polite"></p>
${PRIVATE_NOTE}`,

  content: `
<h2>How the tip calculator works</h2>
<p>Type the bill amount, tap a tip percentage, and set how many people are splitting it. The tip, the total and each person's share update as you go.</p>
<h3>The tip and the total</h3>
<p>The tip is the bill times the tip percentage. A $48.00 bill at 20% is a $9.60 tip, so the total is $57.60. Tap 15% and the tip drops to $7.20. For any other amount, tap <strong>Custom</strong> and type your own percentage.</p>
<h3>Splitting the bill</h3>
<p>Use the + and − buttons, or type a number from 1 to 20. The total is divided evenly, so $57.60 between 2 people is $28.80 each, with $4.80 of that being each person's share of the tip. When a total doesn't split evenly to the cent, each share is rounded to the nearest cent, and the page says so.</p>
<h3>Rounding up</h3>
<p>Turn on <strong>Round up the total to a whole dollar</strong> and the total goes up to the next dollar, with the extra added to the tip. $57.60 becomes $58.00, a $10.00 tip, which is 20.8% of the bill. The page shows the new percentage so you know what you're leaving.</p>
<p>The bill amount is whatever you're tipping on. Some people tip on the total before tax, some after. Type whichever number you prefer.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>Working out a 20% tip</strong> at a restaurant without doing it in your head.</li>
  <li><strong>Splitting a dinner bill</strong> between friends, tip included.</li>
  <li><strong>Rounding the total up</strong> to a whole dollar so it's easy to pay or write on the receipt.</li>
  <li><strong>Checking the tip on a delivery order</strong> before you tap the button in the app.</li>
</ul>
<p>Want a percentage of something that isn't a bill? The <a href="/calculators/percentage-calculator/">Percentage Calculator</a> does any percentage of any number.</p>
${PRIVATE_SECTION}`,

  faq: [
    ['What is a good tip percentage?', 'In the US, 20% is the usual starting point at a sit-down restaurant. Many people leave 15% for basic service and 25% for great service. It\'s your call, which is why there\'s a custom option too.'],
    ['How do I split the bill?', 'Set the number of people with the + and − buttons. The calculator divides the total, tip included, evenly between everyone and shows each person\'s share, plus how much of it is tip.'],
    ['What does "round up" do?', 'It raises the total to the next whole dollar and adds the difference to the tip, then shows the tip percentage that works out to. A $57.60 total becomes $58.00, which is a 20.8% tip on a $48.00 bill. If the total is already a whole dollar, nothing changes.'],
    ['Can I use a custom tip percentage?', 'Yes. Tap Custom and type any percentage from 0 to 100, decimals included, like 22 or 17.5.'],
    ['Do I need an account?', 'No. There\'s nothing to sign up for or install, and nothing you type is saved or sent anywhere.'],
  ],
};
