import { segmented, field, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

const line = (id, label) => `    <div class="calc-line"><dt>${label}</dt><dd id="${id}"></dd></div>`;

export default {
  title: 'Loan Calculator | Monthly Payment & Total Interest, Free | Lazy Cat Tools',
  description: 'Free loan calculator. Work out the monthly payment, total paid and total interest on a loan or mortgage. No sign-up.',
  ogDescription: 'See the monthly payment, total paid and total interest on a loan or mortgage, and what an extra payment saves. Free, no sign-up.',
  intro: 'Work out the monthly payment on a loan or mortgage, and what it really costs in total and in interest, before you sign anything. The answers update as you type. Free forever, no sign-up, and nothing you enter leaves your device.',

  tool: `
<section class="input-section" aria-label="Loan calculator">
  <div class="calc-grid">
${field('ln-amount', 'Loan amount', { prefix: '$', value: '200,000' })}
${field('ln-down', 'Down payment', { prefix: '$', placeholder: '0', hint: '(optional)' })}
${field('ln-rate', 'Interest rate a year', { suffix: '%', value: '6.5' })}
    <div class="field-group">
      <label for="ln-term">Loan term</label>
      <div class="calc-term">
        <input type="text" inputmode="numeric" id="ln-term" autocomplete="off" value="30" aria-describedby="ln-term-error ln-term-note">
        <div class="segmented" id="ln-unit" role="group" aria-label="Term in">
          <button type="button" class="seg" data-value="years" aria-pressed="true">Years</button>
          <button type="button" class="seg" data-value="months" aria-pressed="false">Months</button>
        </div>
      </div>
      <p class="field-note" id="ln-term-note"></p>
      <p class="form-error calc-field-error" id="ln-term-error" role="alert" hidden></p>
    </div>
  </div>
${field('ln-extra', 'Extra payment each month', { prefix: '$', placeholder: '0', hint: '(optional)' })}
</section>

<section class="results-section calc-result" aria-label="Answer">
  <div class="result-box" id="ln-box">
    <p class="calc-big-label" id="ln-big-label">Monthly payment</p>
    <div class="result-big" id="ln-big"></div>
    <dl class="calc-lines" id="ln-lines">
${line('ln-total', 'Total paid')}
${line('ln-interest', 'Total interest')}
${line('ln-borrowed', 'Amount borrowed')}
    </dl>
    <dl class="calc-lines calc-extra" id="ln-extra-lines" hidden>
${line('ln-payoff', 'Paid off in')}
${line('ln-saved', 'Interest saved')}
    </dl>
    <p class="result-sub calc-formula" id="ln-work"></p>
  </div>
</section>
<p class="visually-hidden" id="ln-announce" aria-live="polite"></p>
<p class="field-note calc-estimate">This is an estimate for planning, not a quote, an offer or financial advice. A lender's real payment may differ, and a mortgage payment often also includes property taxes, insurance and fees.</p>
${PRIVATE_NOTE}`,

  content: `
<h2>How the loan calculator works</h2>
<p>Type the loan amount, the yearly interest rate and the term. The monthly payment, total paid, total interest and amount borrowed update as you type. A down payment and an extra monthly payment are optional.</p>
<h3>The monthly payment</h3>
<p>It uses the standard amortization formula, the same one lenders use for a fixed-rate loan:</p>
<p class="calc-formula-block">Monthly payment = P × r(1 + r)<sup>n</sup> ÷ ((1 + r)<sup>n</sup> − 1)</p>
<p>P is the amount borrowed, r is the monthly rate (the yearly rate ÷ 12 ÷ 100) and n is the number of monthly payments. $200,000 at 6.5% over 30 years is a monthly rate of about 0.5417% and 360 payments, which comes to $1,264.14 a month. With a 0% rate there's no interest, so the payment is simply the amount borrowed ÷ the number of payments.</p>
<h3>Total paid and total interest</h3>
<p>The calculator runs the loan month by month: each month's interest is charged on what's still owed, the rest of the payment pays the balance down, and the last payment is whatever clears it. Total paid is every payment added up. Total interest is the part of that which wasn't the amount borrowed. On the $200,000 example, that's about $455,089 paid and $255,089 in interest.</p>
<h3>Down payment and extra payments</h3>
<p>A down payment comes off the loan amount before anything else, so you borrow less and every payment is smaller. An extra monthly payment goes straight to the balance, so the loan ends sooner and you pay less interest. The calculator shows the new payoff time and how much interest you save. On the example, an extra $100 a month pays the loan off in 24 years and 5 months, 5 years and 7 months sooner, and saves about $55,946 in interest.</p>
<p>The term can be in years or months. Car loans are often quoted in months, like 60 or 72.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>Checking the monthly payment on a mortgage</strong> before you talk to a lender.</li>
  <li><strong>Comparing two loan terms</strong>, like 15 years against 30, to see the payment and the interest side by side.</li>
  <li><strong>Seeing how much interest a loan really costs</strong> over its whole life.</li>
  <li><strong>Working out what an extra $100 a month saves</strong>, in time and in interest.</li>
</ul>
${PRIVATE_SECTION}`,

  faq: [
    ['How is the monthly payment worked out?', 'With the standard amortization formula: P × r(1 + r)ⁿ ÷ ((1 + r)ⁿ − 1), where P is the amount borrowed, r is the yearly rate ÷ 12 ÷ 100, and n is the number of monthly payments. $200,000 at 6.5% for 30 years comes to $1,264.14 a month.'],
    ['What is the difference between total paid and total interest?', 'Total paid is every payment added together over the life of the loan. Total interest is the part of that which goes to the lender on top of what you borrowed. Total paid minus the amount borrowed equals the total interest.'],
    ['Does a down payment change the payment?', 'Yes. It lowers the amount borrowed, so the monthly payment, the total paid and the total interest all go down.'],
    ['What does an extra payment save?', 'An extra payment goes straight to the balance, so less is left to charge interest on. Type an amount in "Extra payment each month" and the calculator shows how much sooner the loan is paid off and how much interest you save. Check with your lender that extra payments go to the principal and that there\'s no prepayment penalty.'],
    ['Is this financial advice?', 'No. It\'s an estimate for planning. A lender\'s real payment can differ, and a mortgage payment often also includes property taxes, insurance and fees. Ask the lender for an official quote before you sign.'],
  ],
};
