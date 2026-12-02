import { OPEN_NOTE, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

export default {
  homeTip: true, // phones get a "save to your home screen" tip under the tool
  title: 'Stopwatch | Free Online Stopwatch with Laps | Lazy Cat Tools',
  description: 'Free online stopwatch with laps. Time a run, a cook, or a task. No sign-up.',
  ogDescription: 'A simple online stopwatch with laps, in tenths of a second. Free, no sign-up.',
  intro: 'Start, pause and record laps, timed to a tenth of a second. Free forever, no sign-up, and nothing you do here leaves your device.',

  tool: `
<section class="results-section tt-clock-wrap" aria-label="Stopwatch">
  <p class="tt-clock tt-clock-sw" id="sw-clock" role="timer" aria-label="Elapsed time">00:00:00.0</p>
  <p class="tt-clock-key" aria-hidden="true">hours : minutes : seconds . tenths</p>
  <div class="tt-buttons">
    <button type="button" class="btn-primary tt-big" id="sw-start">Start</button>
    <button type="button" class="btn-secondary tt-big" id="sw-lap" disabled>Lap</button>
    <button type="button" class="btn-secondary tt-big" id="sw-reset" disabled>Reset</button>
  </div>
  ${OPEN_NOTE('stopwatch')}
</section>
<p class="visually-hidden" id="sw-announce" aria-live="polite"></p>

<section class="tt-laps" id="sw-laps" aria-labelledby="sw-laps-title" hidden>
  <h2 class="results-heading" id="sw-laps-title">Laps</h2>
  <table class="tt-lap-table">
    <thead><tr><th scope="col">Lap</th><th scope="col">Lap time</th><th scope="col">Total</th></tr></thead>
    <tbody id="sw-lap-rows"></tbody>
  </table>
</section>

${PRIVATE_NOTE}`,

  content: `
<h2>How the stopwatch works</h2>
<ol>
  <li>Tap <strong>Start</strong>. The clock counts up in hours, minutes, seconds and tenths of a second, like 00:12:34.5.</li>
  <li>Tap <strong>Lap</strong> to mark a lap without stopping the clock. Each lap adds a row with its number, the lap time and the total time so far. Once there are two or more laps, the fastest and slowest are labelled.</li>
  <li>Tap <strong>Pause</strong> to stop the clock, and <strong>Resume</strong> to carry on from where it stopped.</li>
  <li>While it's paused, tap <strong>Reset</strong> to clear the time and the lap list.</li>
</ol>
<p>The newest lap shows at the top of the list. The stopwatch keeps counting past an hour, and past a day if you leave it running. It has no sound and saves nothing, so reloading the page starts over.</p>
<p>It keeps time against your device's clock rather than counting ticks, so it stays accurate even if you switch to another tab for a while.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>A run or a workout.</strong> Time each lap of a track, or each set and rest.</li>
  <li><strong>A recipe step.</strong> Time how long the onions take to soften, or a steep of tea.</li>
  <li><strong>A task.</strong> Find out how long the dishes, a report or a commute really takes.</li>
  <li><strong>Laps around a track</strong>, a pool or a parking lot, with the fastest and slowest marked.</li>
</ul>
<p>Need to count down instead of up? The <a href="/time-tools/pomodoro-timer/">Pomodoro Timer</a> runs focus and break blocks, and the <a href="/time-tools/countdown-timer/">Countdown Timer</a> counts down to a date.</p>
${PRIVATE_SECTION}`,

  faq: [
    ['How do I record a lap?', 'Tap Lap while the stopwatch is running. It adds a row with the lap time and the total time, and the clock keeps going.'],
    ['Does it show tenths of a second?', 'Yes. The display shows hours, minutes, seconds and tenths, like 00:12:34.5, and so does every lap.'],
    ['Will it keep running if I close the tab?', 'No. The stopwatch runs while the page is open. Switching to another tab is fine, but closing the tab stops it and clears the time.'],
    ['Can I time more than an hour?', 'Yes. It keeps counting past 60 minutes and shows the hours, like 01:05:12.3.'],
    ['Do I need an account?', 'No. There\'s nothing to sign up for or install, and nothing is saved.'],
  ],
};
