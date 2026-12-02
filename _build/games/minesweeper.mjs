import { mascot, segmented, stats, best, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

const PAW = '<svg class="ms-icon" viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="31" rx="10" ry="8.5" fill="currentColor"/><ellipse cx="12" cy="20" rx="4" ry="5" fill="currentColor"/><ellipse cx="19.5" cy="12.5" rx="4" ry="5" fill="currentColor"/><ellipse cx="28.5" cy="12.5" rx="4" ry="5" fill="currentColor"/><ellipse cx="36" cy="20" rx="4" ry="5" fill="currentColor"/></svg>';

export default {
  title: 'Minesweeper Game | Free Classic Minesweeper, No Sign-Up | Lazy Cat Tools',
  description: 'Free Minesweeper game. Clear the board without hitting a mine: beginner, intermediate and expert. No sign-up.',
  ogDescription: 'Classic Minesweeper in the lazy cat\'s garden: the mines are hairballs and the flags are paw prints. Three levels, first click always safe. Free, no sign-up.',
  h1: 'Minesweeper',
  intro: 'Classic Minesweeper, set in the lazy cat\'s garden: the mines are hairballs it would rather not step in, and the flags are paw prints. Use the numbers to work out where they are. Free forever, no sign-up, and nothing you do leaves your device.',

  tool: `
<section class="gm-game" aria-label="Minesweeper">
${mascot('ms', 'Pick a level and press Start. Mind the hairballs.')}
${segmented('ms-level', 'Level', [['beginner', 'Beginner (9 × 9, 10 mines)', true], ['intermediate', 'Intermediate (16 × 16, 40)'], ['expert', 'Expert (30 × 16, 99)']])}
  <button type="button" class="btn-primary gm-start" id="ms-start">Start</button>
${stats([['ms-left', 'Mines left', '10'], ['ms-flags', 'Flags', '0'], ['ms-time', 'Time', '0:00']])}
  <div class="ms-mode-row">
    <span class="gm-label" id="ms-mode-label">A tap will</span>
    <div class="segmented ms-mode" id="ms-mode" role="group" aria-labelledby="ms-mode-label">
      <button type="button" class="seg" data-value="reveal" aria-pressed="true">Reveal</button>
      <button type="button" class="seg" data-value="flag" aria-pressed="false">${PAW} Flag</button>
    </div>
  </div>
  <div class="ms-scroll" id="ms-scroll">
    <div class="ms-board" id="ms-board" role="grid" aria-label="Minesweeper board" aria-describedby="ms-help"></div>
  </div>
  <p class="field-note" id="ms-help">To flag a cell: right-click it, long-press it on a phone, press F, or switch "A tap will" to Flag. On a phone, the bigger boards scroll sideways. With a keyboard, the arrow keys move around the board and Enter reveals.</p>
  <div class="gm-result" id="ms-result" hidden>
    <p class="gm-result-text" id="ms-result-text"></p>
    <button type="button" class="btn-primary" id="ms-again">Play again</button>
  </div>
${best('ms-best', 'Best time on <span id="ms-best-level">Beginner</span>', 'best times')}
</section>
<p class="visually-hidden" id="ms-announce" aria-live="polite"></p>
${PRIVATE_NOTE('best times')}`,

  content: `
<h2>How to play Minesweeper</h2>
<p>Pick a level and press <strong>Start</strong>. The garden is covered in squares, and some of them hide a hairball (the mines). Your job is to uncover every square that <em>doesn't</em> have one.</p>
<ul>
  <li><strong>Tap or click a square</strong> to reveal it. Your first one is always safe: the hairballs are only placed after it, and never on it or the squares around it.</li>
  <li><strong>A number</strong> tells you how many hairballs touch that square, counting all 8 around it, diagonals too.</li>
  <li><strong>A blank square</strong> means none touch it, so the game opens all the squares around it for you, and keeps going while it finds more blanks.</li>
  <li><strong>Flag a square</strong> you're sure hides a hairball: right-click it, long-press it on a phone, press F, or switch <strong>A tap will</strong> to Flag. Flags show as a paw print, and a flagged square can't be revealed by accident until you unflag it.</li>
</ul>
<p>You win when every safe square is uncovered. Reveal a hairball and the game ends, showing where they all were.</p>
<h3>The levels</h3>
<ul>
  <li><strong>Beginner:</strong> 9 × 9 squares with 10 hairballs.</li>
  <li><strong>Intermediate:</strong> 16 × 16 with 40.</li>
  <li><strong>Expert:</strong> 30 × 16 with 99.</li>
</ul>
<p>These are the classic Minesweeper sizes. The timer starts with your first square, and your best time for each level is kept in your browser on this device only. <strong>Reset best times</strong> clears them.</p>

<h2>Reading the numbers</h2>
<p>Most of the game is working out what the numbers allow. A 1 with only one hidden square next to it means that square is a hairball, so flag it. And once a number has as many flags around it as its value, every other hidden square around it is safe. Work outward from the edges of the open area and you'll rarely need to guess, though Minesweeper sometimes leaves a true 50/50.</p>

<h2>Ways to play it</h2>
<ul>
  <li><strong>A logic puzzle break.</strong> Beginner takes a minute or two.</li>
  <li><strong>A classic game for a quiet few minutes,</strong> with a best time to beat on each level.</li>
  <li><strong>A thinking game on your phone.</strong> Long-press to flag, or use the Flag switch if you'd rather tap.</li>
</ul>
<p>Like word puzzles too? The <a href="/games/word-search/">Word Search</a> is next door, and the <a href="/word-games/word-unscrambler/">Word Unscrambler</a> is in Word Games.</p>
${PRIVATE_SECTION('best times')}`,

  faq: [
    ['How do I play?', 'Press Start and reveal squares one at a time. The numbers tell you how many hairballs (the mines) touch each square. Flag the ones you\'re sure about, and uncover every safe square to win.'],
    ['What do the numbers mean?', 'Each number is how many hairballs are in the 8 squares around it, including diagonals. A blank square has none nearby, so the game opens its neighbors for you.'],
    ['How do I flag a mine on my phone?', 'Long-press the square until the paw print appears. Or switch "A tap will" to Flag, and every tap flags or unflags until you switch it back.'],
    ['What if I click a mine?', 'The game is over: it shows where every hairball was, and any flags you put in the wrong place. Press Play again for a new board. Your first click can never be a mine.'],
    ['Do I need an account?', 'No. There\'s nothing to sign up for or install, and the only thing kept is your best times, on this device.'],
  ],
};
