import { OPEN_NOTE, ZONE_NOTE, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

// Preset days. Each button picks the next one, today included.
export const PRESETS = [
  { id: 'christmas', name: 'Christmas', month: 12, day: 25 },
  { id: 'new-year', name: 'New Year\'s Day', month: 1, day: 1 },
  { id: 'valentines', name: 'Valentine\'s Day', month: 2, day: 14 },
  { id: 'halloween', name: 'Halloween', month: 10, day: 31 },
];

const unit = (id, label) => `    <div class="cd-unit"><span class="cd-num" id="cd-${id}">0</span><span class="cd-label">${label}</span></div>`;

export default {
  homeTip: true, // phones get a "save to your home screen" tip under the tool
  title: 'Countdown Timer | Count Down to Any Date, Free | Lazy Cat Tools',
  description: 'Free countdown timer. Count down to a birthday, holiday, or any date. Share the link, no sign-up.',
  ogDescription: 'Count down to Christmas, a birthday or any date, live to the second. Copy the link to share it. Free, no sign-up.',
  intro: 'Pick a date and watch the days, hours, minutes and seconds tick down, then copy the link to share it. Free forever, no sign-up, and nothing you enter leaves your device.',

  tool: `
<section class="input-section" id="cd-form" aria-label="Countdown settings">
  <div class="controls-row tt-when">
    <div class="field-group">
      <label for="cd-date">Date</label>
      <input type="date" id="cd-date" required>
    </div>
    <div class="field-group">
      <label for="cd-time">Time</label>
      <input type="time" id="cd-time" value="00:00">
    </div>
  </div>
  <div class="field-group">
    <label for="cd-name">Event name <span class="hint">(optional)</span></label>
    <input type="text" id="cd-name" maxlength="60" placeholder="e.g. My birthday" autocomplete="off">
  </div>
  <div class="chips" role="group" aria-labelledby="cd-presets-label">
    <span class="chips-label" id="cd-presets-label">Quick picks:</span>
${PRESETS.map((p) => `    <button type="button" class="chip" data-preset="${p.id}">${p.name}</button>`).join('\n')}
  </div>
  ${ZONE_NOTE}
  <p class="form-error" id="cd-error" role="alert" hidden></p>
  <button type="button" class="btn-primary" id="cd-start">Start countdown</button>
</section>

<section class="results-section tt-view" id="cd-view" aria-labelledby="cd-title" hidden>
  <h2 class="tt-event" id="cd-title">Your countdown</h2>
  <p class="tt-target" id="cd-when"></p>
  <div class="cd-units" id="cd-units" role="timer" aria-label="Time left">
${unit('days', 'days')}
${unit('hours', 'hours')}
${unit('minutes', 'minutes')}
${unit('seconds', 'seconds')}
  </div>
  <p class="tt-done" id="cd-done" hidden></p>
  <div class="action-row">
    <button type="button" class="btn-primary" id="cd-copy">Copy link to this countdown</button>
    <button type="button" class="btn-secondary" id="cd-reset">Pick a new date</button>
  </div>
  ${OPEN_NOTE('countdown')}
</section>
<p class="visually-hidden" id="cd-announce" aria-live="polite"></p>

${PRIVATE_NOTE}`,

  content: `
<h2>How the countdown timer works</h2>
<ol>
  <li>Pick a <strong>date</strong> and, if it matters, a <strong>time</strong>. The time starts at midnight, so a date on its own counts down to the start of that day.</li>
  <li>Give it a name if you like, such as "Christmas" or "Mom's birthday". It shows above the countdown. The <strong>Quick picks</strong> fill in Christmas, New Year's Day, Valentine's Day or Halloween, always the next one coming up.</li>
  <li>Tap <strong>Start countdown</strong>. The days, hours, minutes and seconds left update every second.</li>
  <li>Tap <strong>Copy link to this countdown</strong> and send it to someone. The link carries the date, the time and the name, so it opens the same countdown for them.</li>
</ol>
<p>When the moment arrives, the countdown stops at zero and says "It's today!", or "Christmas is today!" if you named it. It never counts into negative numbers. The next day, the link shows that the date has passed.</p>

<h2>Time zones</h2>
<p>The countdown uses the time zone set on your phone or computer. If you send a link to someone in another time zone, their countdown runs to the same date and time on their own clock. A countdown to midnight on Christmas reaches zero at midnight wherever each person is, just like the holiday itself.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>Christmas.</strong> Tap the Christmas quick pick and share the link with the family group chat.</li>
  <li><strong>A birthday or anniversary.</strong> Name it and send it to the person it's for.</li>
  <li><strong>A wedding or a holiday trip.</strong> Set the date and the start time.</li>
  <li><strong>A product launch or a deadline.</strong> Count down to the exact hour.</li>
  <li><strong>The first day of school</strong>, or the last one.</li>
</ul>
<p>Want the number of days between two dates instead of a live countdown? The <a href="/time-tools/date-calculator/">Date Calculator</a> works that out.</p>
${PRIVATE_SECTION}`,

  faq: [
    ['How do I share my countdown?', 'Tap Copy link to this countdown, then paste the link into a text, an email or a post. The link carries the date, the time and the event name, so anyone who opens it sees the same countdown.'],
    ['Does it work in my time zone?', 'Yes. It uses your device\'s time zone, so it counts down to the date and time on your own clock. Someone you send the link to counts down on theirs.'],
    ['Will it keep counting if I close the page?', 'No. The countdown runs while the page is open. Close the tab and it stops, but nothing is lost: open the link again and it shows the right time left.'],
    ['Can I count down to a past date?', 'No. Pick today or a date in the future. When the date arrives, the countdown stops at zero and shows "It\'s today!" instead of counting below zero.'],
    ['Do I need an account?', 'No. There\'s nothing to sign up for or install. The countdown lives in the link itself, not on a server.'],
  ],
};
