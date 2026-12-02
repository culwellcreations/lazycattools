import { OPEN_NOTE, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

const len = (id, label, [min, max, value]) => `    <div class="field-group">
      <label for="po-${id}">${label} <span class="hint">(${min}–${max} min)</span></label>
      <input type="number" id="po-${id}" min="${min}" max="${max}" step="1" value="${value}" inputmode="numeric">
    </div>`;

export default {
  homeTip: true, // phones get a "save to your home screen" tip under the tool
  title: 'Pomodoro Timer | Focus Timer, 25/5, Free | Lazy Cat Tools',
  description: 'Free Pomodoro timer. Focus for 25 minutes, break for 5. No sign-up, nothing installed.',
  ogDescription: 'A simple Pomodoro focus timer: 25 minutes on, 5 off, a long break after 4 rounds. Adjustable, free, no sign-up.',
  intro: 'Work in focused 25-minute blocks with short breaks in between, and a longer break after every four. Free forever, no sign-up, and nothing you enter leaves your device.',

  tool: `
<section class="results-section tt-clock-wrap" aria-labelledby="po-block">
  <p class="tt-block" id="po-block">Focus 1 of 4</p>
  <p class="tt-clock" id="po-clock" role="timer" aria-labelledby="po-block">25:00</p>
  <div class="tt-buttons">
    <button type="button" class="btn-primary tt-big" id="po-start">Start</button>
    <button type="button" class="btn-secondary tt-big" id="po-skip">Skip</button>
    <button type="button" class="btn-secondary tt-big" id="po-reset">Reset</button>
  </div>
  <p class="tt-count" id="po-count">Focus blocks done: <strong>0</strong></p>
</section>
<p class="visually-hidden" id="po-announce" aria-live="polite"></p>

<section class="input-section tt-settings" aria-label="Timer settings">
  <div class="controls-row three">
${len('focus', 'Focus', [5, 90, 25])}
${len('short', 'Short break', [1, 30, 5])}
${len('long', 'Long break', [5, 60, 15])}
  </div>
  <p class="form-error" id="po-error" role="alert" hidden></p>
  <p class="field-note">A new length takes effect right away if that block hasn't started yet, or from the next block if it's already running.</p>
  <label class="toggle-label"><input type="checkbox" id="po-sound"> Beep when a block ends</label>
  ${OPEN_NOTE('timer')}
</section>

${PRIVATE_NOTE}`,

  content: `
<h2>How the Pomodoro timer works</h2>
<ol>
  <li>Tap <strong>Start</strong>. The first focus block runs for 25 minutes, and the label above the clock shows where you are, like "Focus 1 of 4".</li>
  <li>When a focus block ends, a 5-minute <strong>short break</strong> starts on its own. After the break, the next focus block starts.</li>
  <li>After the fourth focus block you get a 15-minute <strong>long break</strong>, then the cycle starts again at Focus 1.</li>
  <li><strong>Pause</strong> stops the clock, <strong>Skip</strong> jumps to the next block, and <strong>Reset</strong> goes back to Focus 1 and clears the count.</li>
</ol>
<p>Change the focus, short break and long break lengths in the boxes below the clock. Turn on <strong>Beep when a block ends</strong> if you want a sound. It's off until you turn it on. The time left also shows in the browser tab, so you can glance at it from another tab.</p>
<p>The "Focus blocks done" count adds one each time a focus block runs to the end. Skipped blocks don't count. Nothing is saved, so the count starts again at zero when you reload the page or press Reset.</p>

<h2>What is the Pomodoro technique?</h2>
<p>It's a way of working in short, timed bursts. Francesco Cirillo came up with it in the late 1980s, timing himself with a tomato-shaped kitchen timer. Pomodoro is Italian for tomato. You pick one task, work on only that until the timer ends, take a short break, and repeat. After four rounds you take a longer break.</p>
<p>The short breaks keep you fresh, and a block with a clear end makes it easier to start something you've been putting off. If 25 minutes feels too short for deep work, try 50 minutes of focus and a 10-minute break.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>Studying</strong> for a test, or getting through homework one subject at a time.</li>
  <li><strong>Writing</strong> without checking your phone every few minutes.</li>
  <li><strong>Coding</strong> or other deep work that needs unbroken attention.</li>
  <li><strong>Cleaning</strong> one room per focus block.</li>
  <li><strong>Admin and email</strong>, so it doesn't swallow the whole day.</li>
</ul>
${PRIVATE_SECTION}`,

  faq: [
    ['What is the Pomodoro technique?', 'A way of working in timed rounds: 25 minutes of focus on one task, then a 5-minute break. After four rounds you take a longer break of 15 to 30 minutes. It was created by Francesco Cirillo in the late 1980s.'],
    ['Can I change the times?', 'Yes. Focus can be 5 to 90 minutes, the short break 1 to 30 minutes, and the long break 5 to 60 minutes. A change takes effect right away if that block hasn\'t started, or from the next block if it\'s already running.'],
    ['Will it beep when time is up?', 'Only if you turn the sound on. Tick Beep when a block ends and it plays a short beep at the end of every block, as long as the page is open. It\'s off by default.'],
    ['Does it keep running if I close the tab?', 'No. The timer runs while the page is open. You can switch to another tab and it keeps time, but closing the tab stops it.'],
    ['Do I need an account?', 'No. There\'s nothing to sign up for or install, and nothing is saved. The focus count resets when you reload the page.'],
  ],
};
