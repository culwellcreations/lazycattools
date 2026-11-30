import { segmented, ZONE_NOTE, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

const date = (id, label) => `    <div class="field-group">
      <label for="${id}">${label}</label>
      <input type="date" id="${id}">
    </div>`;

export default {
  title: 'Date Calculator | Days Between Dates & Add Days, Free | Lazy Cat Tools',
  description: 'Free date calculator. Days between two dates, add or subtract days, or work out an age. No sign-up.',
  ogDescription: 'Count the days between two dates, find the date 30 or 90 days from now, or work out an age. Free, no sign-up.',
  intro: 'Count the days between two dates, find the date a number of days from now, or work out how old someone is on a given day. Free forever, no sign-up, and nothing you enter leaves your device.',

  tool: `
<section class="input-section" aria-label="Date calculator">
${segmented('dc-mode', 'What do you want to work out?', [['between', 'Days between dates', true], ['add', 'Add / subtract days'], ['age', 'Age on a date']])}

  <div class="tt-mode" id="mode-between">
    <div class="controls-row">
${date('dc-start', 'Start date')}
${date('dc-end', 'End date')}
    </div>
    <label class="toggle-label"><input type="checkbox" id="dc-both"> Count both the start and end date</label>
  </div>

  <div class="tt-mode" id="mode-add" hidden>
    <div class="controls-row">
${date('dc-from', 'Start date')}
    <div class="field-group">
      <label for="dc-days">Number of days <span class="hint">(1–10,000)</span></label>
      <input type="number" id="dc-days" min="1" max="10000" step="1" value="30" inputmode="numeric">
    </div>
    </div>
${segmented('dc-dir', 'Add or subtract', [['add', 'Add days', true], ['subtract', 'Subtract days']])}
  </div>

  <div class="tt-mode" id="mode-age" hidden>
    <div class="controls-row">
${date('dc-birth', 'Birth date')}
${date('dc-on', 'Age on this date')}
    </div>
  </div>

  ${ZONE_NOTE}
  <p class="form-error" id="dc-error" role="alert" hidden></p>
  <button type="button" class="btn-primary" id="dc-run">Calculate</button>
</section>

<section class="results-section" id="dc-result" aria-live="polite" hidden>
  <div class="result-box">
    <div class="result-big" id="dc-big"></div>
    <p class="result-sub" id="dc-sub"></p>
  </div>
  <p class="tt-detail" id="dc-detail"></p>
</section>

${PRIVATE_NOTE}`,

  content: `
<h2>How the date calculator works</h2>
<p>Pick what you want to work out with the buttons at the top, fill in the dates, and tap <strong>Calculate</strong>. Dates start on today, so for "how many days until…" you only need to change the end date.</p>
<h3>Days between dates</h3>
<p>Enter a start date and an end date. The answer is the number of days from one to the other, and the same in weeks and days, like "45 days, 6 weeks and 3 days". January 1 to January 31 is 30 days.</p>
<p>By default the start date isn't counted, the same way "3 days from Monday" lands on Thursday. Tick <strong>Count both the start and end date</strong> when you need every day included, like an event that runs Monday to Friday: that's 5 days, not 4. Then January 1 to January 31 is 31 days.</p>
<p>If the end date is before the start date, the answer is a negative number of days, and the page says the end date comes first.</p>
<h3>Add or subtract days</h3>
<p>Enter a start date and a number of days from 1 to 10,000, then pick <strong>Add days</strong> or <strong>Subtract days</strong>. The answer is the date you land on, with the day of the week. 30 days after January 1, 2027 is January 31, 2027, a Sunday.</p>
<h3>Age on a date</h3>
<p>Enter a birth date and the date to check. The answer is the age in years, months and days. Someone born November 28, 1991 is 35 years, 0 months and 0 days old on November 28, 2026.</p>
<p>When a birthday falls on a day a month doesn't have, like the 31st or February 29, the month is counted as done on that month's last day.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>How many days until a holiday</strong>, a trip or a due date.</li>
  <li><strong>What date is 90 days from now</strong>, for a return window, a trial or a notice period.</li>
  <li><strong>How old someone will be</strong> on a birthday, a wedding day or a starting date.</li>
  <li><strong>Counting down a project deadline</strong> in weeks and days.</li>
</ul>
<p>Want to watch the time tick down to the second and share it? Try the <a href="/time-tools/countdown-timer/">Countdown Timer</a>.</p>
${PRIVATE_SECTION}`,

  faq: [
    ['Does it count both the start and end date?', 'Only if you tick the box. By default it counts the days from the start date to the end date, so January 1 to January 31 is 30 days. With both dates counted, it\'s 31.'],
    ['What if the end date is before the start date?', 'It shows a negative number of days, like "−14 days", and says that the end date comes before the start date.'],
    ['Does it name the weekday?', 'Yes. Every answer that gives a date names the day of the week too, like "March 14, 2027, a Sunday".'],
    ['Which time zone does it use?', 'Yours. It uses your device\'s time zone, so "today" is today where you are. The answers are whole days, so the time of day doesn\'t change them.'],
    ['Do I need an account?', 'No. There\'s nothing to sign up for or install, and nothing you enter is saved or sent anywhere.'],
  ],
};
