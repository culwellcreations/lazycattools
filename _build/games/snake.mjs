import { mascot, stats, best, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

const arrow = (dir, label, path) => `<button type="button" class="sn-pad sn-${dir}" data-dir="${dir}" aria-label="${label}"><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;

export default {
  title: 'Snake Game | Free Classic Snake, No Sign-Up | Lazy Cat Tools',
  description: 'Free Snake game. Eat the food, grow the snake and don\'t hit the wall. No sign-up.',
  ogDescription: 'Classic Snake with a lazy cat chasing fish. Arrow keys or on-screen arrows, and it gets faster as you eat. Free, no sign-up.',
  h1: 'Snake',
  intro: 'Classic Snake, with one change: the head is a lazy cat, and it\'s finally found something worth chasing, its dinner. Eat the fish, grow longer, and don\'t hit the wall or your own tail. Free forever, no sign-up, and nothing you do leaves your device.',

  tool: `
<section class="gm-game" aria-label="Snake">
${mascot('sn', 'Press Start. Those fish won\'t chase themselves.')}
${stats([['sn-score', 'Score', '0'], ['sn-eaten', 'Fish eaten', '0'], ['sn-best-top', 'Best', '0']])}
  <div class="sn-controls">
    <button type="button" class="btn-primary gm-start" id="sn-start">Start</button>
    <button type="button" class="btn-secondary sn-pause" id="sn-pause" disabled aria-keyshortcuts="P">Pause</button>
  </div>
  <div class="sn-wrap">
    <canvas class="sn-board" id="sn-board" width="400" height="400" role="img" aria-label="Snake board, 20 by 20 squares"></canvas>
    <p class="sn-overlay" id="sn-overlay">Press <strong>Start</strong> to play</p>
  </div>
  <div class="sn-dpad" role="group" aria-label="Steer the snake">
    ${arrow('up', 'Up', 'M6 15l6-6 6 6')}
    ${arrow('left', 'Left', 'M15 6l-6 6 6 6')}
    ${arrow('right', 'Right', 'M9 6l6 6-6 6')}
    ${arrow('down', 'Down', 'M6 9l6 6 6-6')}
  </div>
  <p class="field-note">On a computer, use the arrow keys (or W, A, S, D) and P to pause. The snake gets a little faster with every fish.</p>
  <div class="gm-result" id="sn-result" hidden>
    <p class="gm-result-text" id="sn-result-text"></p>
    <button type="button" class="btn-primary" id="sn-again">Play again</button>
  </div>
${best('sn-best', 'Best score', 'best score')}
</section>
<p class="visually-hidden" id="sn-announce" aria-live="polite"></p>
${PRIVATE_NOTE('best score')}`,

  content: `
<h2>How to play Snake</h2>
<p>Press <strong>Start</strong> and the snake sets off to the right from the middle of the board. Steer it to the fish. Each fish you eat makes the snake one square longer and adds 10 points, and a new fish appears in a random empty square.</p>
<p>The game ends when the snake runs into a wall or into its own body, so the longer it gets, the more careful you have to be. It can't turn straight back on itself: pressing the opposite direction does nothing.</p>
<h3>Controls</h3>
<ul>
  <li><strong>On a phone or tablet:</strong> tap the arrow buttons under the board.</li>
  <li><strong>On a computer:</strong> use the arrow keys or W, A, S and D. You can also click the arrow buttons.</li>
  <li><strong>Pause:</strong> the Pause button, or the P key. The game also pauses if you switch to another tab.</li>
</ul>

<h2>Speed and scoring</h2>
<p>The snake starts at a calm 160 milliseconds a step, about 6 squares a second. Every fish makes each step 2% shorter, so the snake speeds up gradually: after 10 fish it's 22% faster, and it tops out at 75 milliseconds a step, a bit over twice the starting speed, after 38 fish.</p>
<p>Each fish is worth 10 points. The board is 20 × 20 squares, so the snake can't grow forever, but filling the board is a very long game.</p>
<p>Your best score is kept in your browser on this device only. <strong>Reset best score</strong> clears it.</p>

<h2>Ways to play it</h2>
<ul>
  <li><strong>A quick break.</strong> Most games last a minute or two.</li>
  <li><strong>Beating your best score.</strong> It's saved on your device, so it's there next time.</li>
  <li><strong>A classic game on your phone,</strong> with arrow buttons big enough for thumbs.</li>
</ul>
<p>Prefer a game where you can think it through? Try <a href="/games/minesweeper/">Minesweeper</a>.</p>
${PRIVATE_SECTION('best score')}`,

  faq: [
    ['How do I play?', 'Press Start, then steer the snake to the fish. Each fish adds 10 points and makes the snake longer. Don\'t run into a wall or the snake\'s own body, or the game ends.'],
    ['How do I control the snake on a phone?', 'Use the on-screen arrow buttons under the board. Tap the direction you want the snake to turn.'],
    ['Does it get faster?', 'Yes, a little faster with each fish: every fish makes the snake 2% quicker, up to a top speed a bit over twice the starting speed.'],
    ['Is my best score saved anywhere?', 'Only on this device, in your browser. It\'s never sent anywhere, and Reset best score clears it.'],
    ['Do I need an account?', 'No. There\'s nothing to sign up for or install.'],
  ],
};
