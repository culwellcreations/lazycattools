import { mascot, segmented, stats, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

export default {
  title: 'Relic Dig Game | Dig Up Hidden Relics, Free | Lazy Cat Tools',
  description: 'Free Relic Dig game. Break tiles, follow the clues, and uncover every hidden relic before your picks run out. No sign-up.',
  ogDescription: 'Break tiles with a limited number of picks, use the number clues and the relic outlines, and dig up every hidden relic. Free, no sign-up.',
  h1: 'Relic Dig',
  intro: 'Relics are buried under the tiles, and you have a limited number of picks to dig them up. The numbers and the relic outlines tell you where to dig. Our archaeologist is a lazy cat with a pickaxe, so the digging is up to you. Free forever, no sign-up, and nothing you do leaves your device.',

  tool: `
<section class="gm-game rd-game" aria-label="Relic Dig">
${mascot('rd', 'Press Start. I\'ll supervise the digging.')}
${segmented('rd-mode', 'Game', [['levels', 'Levels 1 to 3', true], ['daily', 'Daily Dig']])}
${stats([['rd-level', 'Level', '1'], ['rd-picks', 'Picks left', '10'], ['rd-score', 'Score', '0']])}
  <p class="rd-toast" id="rd-toast" role="status" aria-live="polite"></p>
  <div class="rd-relics" id="rd-relics" aria-label="Relics to find"></div>
  <button type="button" class="btn-primary gm-start" id="rd-start">Start Level 1</button>
  <div class="rd-board-wrap">
    <div class="rd-board" id="rd-board" role="grid" aria-label="Dig site" aria-describedby="rd-how"></div>
  </div>
  <p class="field-note rd-how" id="rd-how"><strong>How to play:</strong> tap a tile to break it (1 pick). A number tells you how many relic pieces touch that tile. A relic piece shows part of the relic's picture, so you can see which way it carries on. Match it to the pictures above. Finish a whole relic for +3 picks.</p>
  <div class="gm-result" id="rd-result" hidden>
    <p class="gm-result-text" id="rd-result-text"></p>
    <p class="rd-result-score" id="rd-result-score"></p>
    <button type="button" class="btn-primary" id="rd-next">Next level</button>
    <button type="button" class="btn-primary" id="rd-share" hidden>Share result</button>
    <p class="rd-share-note" id="rd-share-note" role="status"></p>
    <pre class="rd-share-text" id="rd-share-text" hidden></pre>
  </div>
  <div class="rd-buttons">
    <button type="button" class="btn-secondary rd-restart" id="rd-restart" hidden>Restart level</button>
    <button type="button" class="btn-secondary rd-sound" id="rd-sound" aria-pressed="false">Sound: off</button>
  </div>
  <div class="gm-best">
    <p class="gm-best-line">Furthest level: <strong id="rd-best-level">none yet</strong><br>Highest total score: <strong id="rd-best-score">none yet</strong></p>
    <button type="button" class="btn-secondary gm-reset" id="rd-best-reset">Reset best score</button>
  </div>
  <div class="rd-museum">
    <div class="rd-museum-head">
      <h2 class="rd-museum-title">Your museum</h2>
      <p class="rd-museum-count" id="rd-museum-count">0 of 7 relics found</p>
    </div>
    <ul class="rd-shelf" id="rd-shelf" aria-label="Relics in your museum"></ul>
    <button type="button" class="btn-secondary gm-reset" id="rd-museum-reset">Empty museum</button>
  </div>
  <p class="field-note gm-device">Your best score, museum and Daily Dig results live only on this device, in this browser. They're never sent anywhere.</p>
</section>
<p class="visually-hidden" id="rd-announce" aria-live="polite"></p>
${PRIVATE_NOTE('best score, museum and Daily Dig results')}`,

  content: `
<h2>How to play Relic Dig</h2>
<p>Relics are buried under the tiles of the dig site. Press <strong>Start</strong>, then tap a tile to break it. Each tile you break uses one pick, and the picks left are shown in big numbers at the top.</p>
<ul>
  <li><strong>Break tiles with your picks.</strong> Under each tile is either a piece of a relic or plain dirt.</li>
  <li><strong>A number on a dirt tile</strong> tells you how many relic pieces touch it, counting all 8 tiles around it, diagonals too. A 0 means nothing is buried next to it, so dig somewhere else.</li>
  <li><strong>Break a relic piece and you'll see part of the relic</strong> in the dirt: the tip of the sword, the ring of the key, the edge of a coin. The picture runs on into the tiles next to it, so it shows you which way to keep digging.</li>
  <li><strong>Use the relic pictures at the top</strong> to work out which shape fits the clues. They show each relic the way it's buried, so once you've found one piece, you can tell exactly where the rest could be.</li>
  <li><strong>Finish a whole relic to earn +3 picks,</strong> added straight away. Single pieces don't earn anything extra, so finishing relics is how you keep going.</li>
  <li><strong>Find every relic before your picks run out.</strong> The level ends the moment the last piece is uncovered, even if you have picks left over.</li>
</ul>
<p>Tapping a tile you've already broken does nothing and doesn't cost a pick. Relics never overlap or touch each other, not even at a corner, so there's always at least one tile of dirt between two relics.</p>

<h2>The relics</h2>
<ul>
  <li><strong>Coin Hoard:</strong> a 2 × 2 square, 4 tiles.</li>
  <li><strong>Ancient Sword:</strong> a straight line of 4 tiles, lying either upright or on its side. The outline at the top shows which.</li>
  <li><strong>Ancient Key:</strong> an L shape, 4 tiles. The ring is at the top and the teeth stick out to the right at the bottom.</li>
  <li><strong>Golden Horseshoe:</strong> a U shape lying on its side, open to the left, 5 tiles.</li>
  <li><strong>Clay Amphora</strong> (Daily Dig only): a plus shape, 5 tiles. A neck at the top, a handle on each side and a foot at the bottom.</li>
  <li><strong>Silver Goblet</strong> (Daily Dig only): a T shape, 5 tiles. A wide cup across the top on a 2-tile stem.</li>
  <li><strong>Fossil Bone</strong> (Daily Dig only): a straight line of 3 tiles, upright or on its side.</li>
</ul>

<h2>Levels, picks and scoring</h2>
<ul>
  <li><strong>Level 1:</strong> a 6 × 6 dig site with the Coin Hoard and the Ancient Sword. 10 picks to start, up to 16 with bonuses.</li>
  <li><strong>Level 2:</strong> 8 × 8 with the Coin Hoard, the Ancient Key and the Ancient Sword. 14 picks, up to 23.</li>
  <li><strong>Level 3:</strong> 10 × 10 with all four relics. 18 picks, up to 30.</li>
</ul>
<p>A level's score is 100 points for each relic tile plus 50 points for each pick left over, and your total adds up across the levels. Clear Level 3 and you start again at Level 1 with new layouts. Run out of picks and the level shows where the relics were; <strong>Try again</strong> gives you the same level with a fresh layout, and you keep the points from the levels you've already cleared.</p>
<p>Your furthest level and highest total score are kept in your browser on this device only. <strong>Reset best score</strong> clears them.</p>

<h2>The Daily Dig</h2>
<p>Switch to <strong>Daily Dig</strong> above the board for one dig site a day, the same for everyone. It's an 8 × 8 site with 3 relics picked from all seven, and you get 2 more picks than there are relic tiles, plus the usual +3 for each relic you finish.</p>
<ul>
  <li><strong>One try a day.</strong> If you close the page halfway, you carry on where you were when you come back. A new dig opens at midnight, your time.</li>
  <li><strong>Share your result.</strong> The share line says how you did and shows the order of your digs (🟨 relic, 🟫 dirt), but never where the relics are, so it won't spoil the dig for anyone else.</li>
  <li><strong>Win streak.</strong> Win the Daily Dig on days in a row to build a streak.</li>
  <li><strong>Three relics only turn up here:</strong> the Clay Amphora, the Silver Goblet and the Fossil Bone.</li>
</ul>

<h2>Your museum</h2>
<p>Every relic you dig up all the way goes on your museum shelf, below the game, with a count of how many times you've found it. Relics you haven't found yet show as a dark outline. About 1 relic in 20 is a <strong>rare</strong> one that sparkles when you dig it up, and the museum keeps count of those too. Can you find all seven, and a rare one of each?</p>
<p>The museum lives in your browser on this device only. <strong>Empty museum</strong> clears it.</p>

<h2>Sound</h2>
<p>Sound is off unless you switch it on. Tap <strong>Sound: off</strong> under the board to hear a thud and crunch for each dig, a clink when you hit a relic and a little fanfare when you finish one. On an iPhone, the ring/silent switch can mute it.</p>

<h2>Ways to play it</h2>
<ul>
  <li><strong>A thinking puzzle break.</strong> Each level takes a few minutes.</li>
  <li><strong>A game for kids who like digging games.</strong> Every relic piece shows part of a picture, and every clue is a plain number.</li>
  <li><strong>A Minesweeper-style puzzle with a treasure at the end.</strong> If you like reading the numbers, try <a href="/games/minesweeper/">Minesweeper</a> too.</li>
</ul>
${PRIVATE_SECTION('best score, museum and Daily Dig results')}`,

  faq: [
    ['How do I play?', 'Press Start and tap tiles to break them, one pick each. Dig up every piece of every relic shown at the top before your picks run out. Numbers on dirt tiles tell you how close the relics are.'],
    ['What do the numbers mean?', 'How many relic pieces touch that tile, counting all 8 tiles around it, including diagonals. A 0 means no relic touches it.'],
    ['What are the pictures at the top?', 'The relics hidden in this level, drawn in the shape and direction they\'re buried. Each one is faded until you dig it up, fills in piece by piece as you find it, and has "2 of 4 found" written under it.'],
    ['How do I get more picks?', 'Finish a whole relic. Each completed relic earns +3 picks straight away. Finding single pieces doesn\'t earn extra picks.'],
    ['What happens when I run out of picks?', 'The level ends and shows where the relics were, so you can see what you missed. Try again gives you the same level with a new layout.'],
    ['What is the Daily Dig?', 'One dig site a day, the same for everyone, with one try. Pick Daily Dig above the board. You can share how you did without giving away where the relics are.'],
    ['What is the museum?', 'A shelf of every relic you\'ve dug up, with how many times you\'ve found each one and any rare ones. There are seven relics to collect, and three of them only turn up in the Daily Dig.'],
    ['What is a rare relic?', 'About 1 relic in 20 is a rare one. It sparkles when you dig it up and gets its own count in your museum. It plays the same as a normal one.'],
    ['Is there sound?', 'Yes, but it\'s off unless you switch it on with the Sound button under the board.'],
    ['Is my best score saved anywhere?', 'Your best score, museum and Daily Dig results are kept only on this device, in your browser. They\'re never sent anywhere.'],
    ['Do I need an account?', 'No. There\'s nothing to sign up for or install.'],
  ],
};
