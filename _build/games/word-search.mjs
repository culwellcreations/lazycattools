import { mascot, segmented, stats, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

export default {
  title: 'Word Search Game | Free Word Search Puzzles, No Sign-Up | Lazy Cat Tools',
  description: 'Free word search game. Find the hidden words: cats, animals or food. No sign-up.',
  ogDescription: 'Find 8 hidden words in a 12 × 12 grid, across, down or diagonally, forwards or backwards. Cats, Animals or Food. Free, no sign-up.',
  h1: 'Word Search',
  intro: 'Find the 8 hidden words in the grid. They can run across, down or diagonally, forwards or backwards. The lazy cat picked the Cats words, naturally. Free forever, no sign-up, and nothing you do leaves your device.',

  tool: `
<section class="gm-game" aria-label="Word Search">
${mascot('ws', 'Pick a theme and press Start. I already know where "nap" is.')}
${segmented('ws-theme', 'Theme', [['cats', 'Cats', true], ['animals', 'Animals'], ['food', 'Food']])}
  <button type="button" class="btn-primary gm-start" id="ws-start">Start</button>
${stats([['ws-found', 'Words found', '0 of 8'], ['ws-time', 'Time', '0:00']])}
  <div class="ws-play">
    <div class="ws-board" id="ws-board" role="grid" aria-label="Letter grid, 12 by 12" aria-describedby="ws-help"></div>
    <div class="ws-side">
      <span class="gm-label" id="ws-list-label">Find these words</span>
      <ul class="ws-list" id="ws-list" aria-labelledby="ws-list-label"></ul>
    </div>
  </div>
  <p class="field-note" id="ws-help">Drag across a word, or tap its first letter and then its last. With a keyboard, the arrow keys move around the grid and Enter picks the first and last letters.</p>
  <div class="gm-result" id="ws-result" hidden>
    <p class="gm-result-text" id="ws-result-text"></p>
    <button type="button" class="btn-primary" id="ws-again">New puzzle</button>
  </div>
</section>
<p class="visually-hidden" id="ws-announce" aria-live="polite"></p>
${PRIVATE_NOTE('')}`,

  content: `
<h2>How to play Word Search</h2>
<p>Pick a theme and press <strong>Start</strong>. Eight words from that theme are hidden in a 12 × 12 grid of letters, and listed next to it (under it on a phone). Find each one in the grid and select it:</p>
<ul>
  <li><strong>Drag</strong> from the first letter of the word to the last, with your finger or the mouse.</li>
  <li><strong>Or tap</strong> the first letter, then the last. The first letter stays highlighted while you look for the end.</li>
</ul>
<p>You can select a word from either end. When you get one, it stays highlighted in the grid and is crossed off the list, and the counter goes up. Find all 8 to finish the puzzle.</p>
<h3>Which way the words go</h3>
<p>Words run in a straight line in any of 8 directions: across, down, or diagonally, and each of those forwards or backwards. Two words can cross and share a letter, but every word reads cleanly in its own direction. The rest of the grid is random letters.</p>
<h3>The themes</h3>
<ul>
  <li><strong>Cats:</strong> the lazy cat's favorite, with words like kitten, whiskers, yarn and nap.</li>
  <li><strong>Animals:</strong> from fox and owl to giraffe and hedgehog.</li>
  <li><strong>Food:</strong> fruit, vegetables, breakfast and snacks.</li>
</ul>
<p>Each theme has 46 everyday words, so puzzles vary a lot, and every puzzle is a fresh grid. Press <strong>New puzzle</strong> for another one from the same theme.</p>

<h2>Ways to play it</h2>
<ul>
  <li><strong>A quiet puzzle break</strong> that takes a few minutes.</li>
  <li><strong>A word game for kids.</strong> The words are all common ones, with no names or abbreviations.</li>
  <li><strong>A warm-up</strong> before a crossword or a game of Scrabble. Stuck on real letters? The <a href="/word-games/word-unscrambler/">Word Unscrambler</a> and <a href="/word-games/scrabble-word-finder/">Scrabble Word Finder</a> can help.</li>
</ul>
<p>Want a different kind of puzzle? Try <a href="/games/memory-match/">Memory Match</a>.</p>
${PRIVATE_SECTION('')}`,

  faq: [
    ['How do I play?', 'Press Start, then find each word from the list in the grid and select it by dragging across it, or by tapping its first and last letters. Find all 8 words to finish.'],
    ['Which directions can words go?', 'Across, down or diagonal, forwards or backwards. That\'s 8 directions in all. Words always run in a straight line.'],
    ['How do I select a word on my phone?', 'Drag your finger across it, from the first letter to the last. Or tap the first letter and then the last letter.'],
    ['Can I play a different theme?', 'Yes. Pick Cats, Animals or Food above the grid, then press Start. New puzzle gives you another grid from the same theme.'],
    ['Do I need an account?', 'No. There\'s nothing to sign up for or install, and nothing is saved.'],
  ],
};
