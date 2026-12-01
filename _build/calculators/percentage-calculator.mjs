import { segmented, field, result, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

export default {
  title: 'Percentage Calculator | Work Out % of a Number, Free | Lazy Cat Tools',
  description: 'Free percentage calculator. Work out X% of a number, what percentage one number is of another, and percentage increase or decrease. No sign-up.',
  ogDescription: 'What is 20% of 150? What percent is 30 of 150? How much did a price go up? Answers as you type. Free, no sign-up.',
  intro: 'Work out a percentage of a number, what percent one number is of another, or how much something went up or down. The answer updates as you type. Free forever, no sign-up, and nothing you enter leaves your device.',

  tool: `
<section class="input-section" aria-label="Percentage calculator">
${segmented('pc-mode', 'What do you want to work out?', [['of', 'X% of Y', true], ['what', 'X is what % of Y'], ['change', 'Percentage change']])}

  <div class="calc-mode" id="mode-of">
    <div class="calc-row">
${field('of-x', 'Percentage', { kind: 'signed', value: '20', suffix: '%' })}
      <span class="calc-joiner" aria-hidden="true">of</span>
${field('of-y', 'Number', { kind: 'signed', value: '150' })}
    </div>
  </div>

  <div class="calc-mode" id="mode-what" hidden>
    <div class="calc-row">
${field('what-x', 'Number', { kind: 'signed', value: '30' })}
      <span class="calc-joiner" aria-hidden="true">is what % of</span>
${field('what-y', 'Second number', { kind: 'signed', value: '150' })}
    </div>
  </div>

  <div class="calc-mode" id="mode-change" hidden>
    <div class="calc-row">
${field('ch-old', 'Old value', { kind: 'signed', value: '80' })}
      <span class="calc-joiner" aria-hidden="true">to</span>
${field('ch-new', 'New value', { kind: 'signed', value: '100' })}
    </div>
  </div>
</section>
${result('pc', 'Answer')}
${PRIVATE_NOTE}`,

  content: `
<h2>How the percentage calculator works</h2>
<p>Pick the question with the buttons at the top, then type your two numbers. The answer changes as you type, with the working written out underneath so you can check it.</p>
<h3>X% of Y</h3>
<p>Multiplies the number by the percentage and divides by 100. 20% of 150 is 150 × 20 ÷ 100 = 30.</p>
<h3>X is what % of Y</h3>
<p>Divides the first number by the second and multiplies by 100. 30 out of 150 is 30 ÷ 150 × 100 = 20%. The second number can't be 0, because nothing can be a percentage of zero. If you type 0 there, the calculator says so instead of showing an error.</p>
<h3>Percentage change</h3>
<p>Takes the difference between the old and new values, then divides it by the old value. From 80 to 100 is an increase of 20, and 20 ÷ 80 = 25%, so the answer reads "Up 25%". From 100 to 80 is a decrease of 20, and 20 ÷ 100 = 20%, so it reads "Down 20%".</p>
<p>That's why going up 25% and then down 20% gets you back where you started: each percentage is worked out from a different starting number.</p>
<p>Answers show up to 2 decimal places, with trailing zeros left off, so 20% of 150 shows as 30 and not 30.00.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>Working out a sale price.</strong> 20% off $150 is $30 off, so you pay $120.</li>
  <li><strong>Checking a tip as a percentage.</strong> A $9 tip on a $45 bill is 20%. For the whole bill, split and all, try the <a href="/calculators/tip-calculator/">Tip Calculator</a>.</li>
  <li><strong>Working out a pay rise in percent.</strong> Going from $20 to $21.50 an hour is up 7.5%.</li>
  <li><strong>Comparing an old price to a new one</strong>, to see how much it really went up.</li>
</ul>
${PRIVATE_SECTION}`,

  faq: [
    ['How do I work out 20% of a number?', 'Multiply the number by 20, then divide by 100. 20% of 150 is 150 × 20 ÷ 100 = 30. A quick shortcut for 20% is to find 10% by moving the decimal point one place left, then double it: 10% of 150 is 15, so 20% is 30.'],
    ['How do I find what percentage one number is of another?', 'Divide the first number by the second, then multiply by 100. 30 out of 150 is 30 ÷ 150 = 0.2, and 0.2 × 100 = 20%. Pick "X is what % of Y" at the top of the calculator to do it for you.'],
    ['How do I work out a percentage increase?', 'Subtract the old value from the new one, divide by the old value, then multiply by 100. From 80 to 100: 100 − 80 = 20, 20 ÷ 80 = 0.25, so it\'s a 25% increase. If the answer comes out negative, it\'s a decrease.'],
    ['What if the second number is zero?', 'In "X is what % of Y" the second number can\'t be 0, because dividing by zero has no answer. The calculator asks for a different number instead of showing an error. The same goes for a percentage change from an old value of 0.'],
    ['Do I need an account?', 'No. There\'s nothing to sign up for or install, and nothing you type is saved or sent anywhere.'],
  ],
};
