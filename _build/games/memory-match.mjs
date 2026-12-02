import { mascot, segmented, stats, best, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

export default {
  title: 'Memory Match Game | Free Pairs Game, No Sign-Up | Lazy Cat Tools',
  description: 'Free memory match game. Flip the cards, find the pairs and beat your best score. No sign-up.',
  ogDescription: 'Flip two cards at a time and find every pair of cat things in as few moves as you can. Free, no sign-up.',
  h1: 'Memory Match',
  intro: 'Flip the cards two at a time and find every matching pair in as few moves as you can. The lazy cat will watch, since that\'s the most effort it puts in all day. Free forever, no sign-up, and nothing you do leaves your device.',

  tool: `
<section class="gm-game" aria-label="Memory Match">
${mascot('mm', 'Pick a level and press Start. I\'ll watch.')}
${segmented('mm-level', 'Difficulty', [['easy', 'Easy (12 cards)'], ['medium', 'Medium (16)', true], ['hard', 'Hard (24)']])}
  <button type="button" class="btn-primary gm-start" id="mm-start">Start</button>
${stats([['mm-moves', 'Moves', '0'], ['mm-time', 'Time', '0:00'], ['mm-found', 'Pairs found', '0 of 8']])}
  <div class="mm-board" id="mm-board" data-cols="4" aria-label="Cards"></div>
  <div class="gm-result" id="mm-result" hidden>
    <p class="gm-result-text" id="mm-result-text"></p>
    <button type="button" class="btn-primary" id="mm-again">Play again</button>
  </div>
${best('mm-best', 'Fewest moves on <span id="mm-best-level">Medium</span>', 'best score')}
</section>
<p class="visually-hidden" id="mm-announce" aria-live="polite"></p>
${PRIVATE_NOTE('best score')}`,

  content: `
<h2>How to play Memory Match</h2>
<p>Pick a difficulty and press <strong>Start</strong>. The cards are shuffled and laid face down. Tap or click a card to turn it over, then turn over a second one.</p>
<ul>
  <li><strong>If the two cards match,</strong> they stay face up.</li>
  <li><strong>If they don't,</strong> they stay up for about a second so you can remember them, then turn back over.</li>
</ul>
<p>Only two cards can be face up at once (not counting pairs you've already found). Every card shows a picture and its name, like Fish or Yarn, so you can tell them apart by the word as well as the picture.</p>
<p>The game ends when you've found every pair. It tells you how many moves you took and how long, and keeps your fewest moves for that difficulty.</p>

<h2>Moves, time and your best score</h2>
<p>A move is one pair of flips: two cards turned over is one move, whether they match or not. The fewest possible is one move per pair, which only happens if you're very lucky. The timer starts when you press Start.</p>
<p>Your best score is the fewest moves you've needed at each difficulty, so Easy, Medium and Hard each have their own. It's kept in your browser on this device only, and <strong>Reset best score</strong> clears it.</p>
<h3>Difficulty</h3>
<ul>
  <li><strong>Easy:</strong> 12 cards, 6 pairs, in a 4 × 3 grid.</li>
  <li><strong>Medium:</strong> 16 cards, 8 pairs, in a 4 × 4 grid.</li>
  <li><strong>Hard:</strong> 24 cards, 12 pairs, in a 6 × 4 grid.</li>
</ul>
<p>The cards are shuffled with a Fisher-Yates shuffle and your browser's secure random numbers, the same way the site's <a href="/tools/random-order-generator/">Random Order Generator</a> shuffles a list, so every layout is equally likely.</p>

<h2>Ways to play it</h2>
<ul>
  <li><strong>A quick brain break</strong> between tasks. A Medium game takes a couple of minutes.</li>
  <li><strong>A game for kids.</strong> Easy has big cards and only 6 pairs, and every card has its name written on it.</li>
  <li><strong>A memory warm-up</strong> before studying or a meeting.</li>
</ul>
<p>Like puzzles with words? Try the <a href="/games/word-search/">Word Search</a>.</p>
${PRIVATE_SECTION('best score')}`,

  faq: [
    ['How do I play?', 'Press Start, then turn over two cards at a time. Matching cards stay face up; cards that don\'t match turn back over after about a second. Find every pair to win, in as few moves as you can.'],
    ['What is a move?', 'One pair of flips. Turning over two cards counts as one move, whether they match or not.'],
    ['Can I play on my phone?', 'Yes. Tap the cards to turn them over. The cards resize to fit your screen, and the Hard grid has 4 columns on a phone so the cards stay big enough to tap.'],
    ['Is my best score saved anywhere?', 'Only on this device, in your browser. It\'s never sent anywhere, and Reset best score clears it. A different browser or device starts fresh.'],
    ['Do I need an account?', 'No. There\'s nothing to sign up for or install.'],
  ],
};
