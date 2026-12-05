// Every game, in homepage order. One source for the homepage cards, the
// "More games" block on each page, the sitemap and llms.txt.
// Page text lives in _build/games/<slug>.mjs; behavior in games/<slug>/tool.js.

const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

export const GAMES = [
  {
    slug: 'memory-match', priority: '0.8',
    name: 'Memory Match',
    card: 'Flip the cards and find the pairs in as few moves as you can.',
    llms: 'A memory pairs game: flip two cards at a time to find matching pairs of cat-themed pictures (fish, yarn, paw print and more), each labelled in words. Easy (12 cards), Medium (16) or Hard (24), shuffled fairly every game. Counts moves (one pair of flips) and time, and keeps your fewest moves for each difficulty in your own browser only, with a Reset button. Works by tap or click.',
    icon: svg('<rect x="3" y="4" width="8" height="11" rx="1.5"/><rect x="13" y="9" width="8" height="11" rx="1.5"/><path d="M7 8.5v2M17 13.5v2"/>'),
  },
  {
    slug: 'snake', priority: '0.8',
    name: 'Snake Game',
    card: 'Steer the snake, eat the fish, and grow without hitting the wall.',
    llms: 'Classic Snake on a 20 × 20 board, with a lazy cat as the head chasing fish. Steer with the arrow keys or the on-screen arrow buttons; each fish adds 10 points, one cell of length and makes the snake 2% faster, up to a top speed. Hitting a wall or itself ends the game. Pause with the button or the P key. Keeps your best score in your own browser only, with a Reset button.',
    icon: svg('<path d="M4 18c0-3 2-4 4-4h6a3 3 0 0 0 0-6H9"/><circle cx="7" cy="8" r="2"/><circle cx="19" cy="18" r="1.5"/>'),
  },
  {
    slug: 'minesweeper', priority: '0.8',
    name: 'Minesweeper',
    card: 'Clear the board without stepping on a hidden hairball. Use the numbers.',
    llms: 'Classic Minesweeper with a cat theme (the mines are hairballs, the flags are paw prints): Beginner 9 × 9 with 10 mines, Intermediate 16 × 16 with 40, Expert 30 × 16 with 99. The first click is always safe, a 0 opens its neighbors, and flags go on with a right-click, a long-press, the F key or Flag mode. Shows mines left and time, and keeps your best time for each level in your own browser only, with a Reset button.',
    icon: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>'),
  },
  {
    slug: 'word-search', priority: '0.8',
    name: 'Word Search',
    card: 'Find 8 hidden words in a 12 × 12 grid. Cats, animals or food.',
    llms: 'Word search puzzles: 8 words hidden in a 12 × 12 grid, across, down or diagonally, forwards or backwards, from a Cats, Animals or Food theme (46 common words each). Select a word by dragging across it or tapping its first and last letters; found words are highlighted and crossed off the list. Shows how many words are found and the time taken. A new puzzle is a fresh grid every time.',
    icon: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/><path d="M8.5 9h5M8.5 12h3"/>'),
  },
  {
    slug: 'relic-dig', priority: '0.8',
    name: 'Relic Dig',
    card: 'Break tiles, read the clues, and dig up every hidden relic before your picks run out. New Daily Dig every day.',
    llms: 'A digging puzzle: relics (Coin Hoard, Ancient Sword, Ancient Key, Golden Horseshoe, plus three more in the Daily Dig) are hidden under the tiles, and you have a limited number of picks. Broken dirt tiles show how many relic pieces touch them, and outlines at the top show each relic\'s shape and fill in as you find pieces. Finishing a relic earns +3 picks. Three levels (6 × 6 with 10 picks, 8 × 8 with 14, 10 × 10 with 18); 100 points per relic tile plus 50 per pick left. A Daily Dig gives everyone the same site once a day, with a shareable result that does not give away the layout and a win streak. A museum shelf collects every relic dug up, including rare ones (about 1 in 20). Optional sound, off by default. Keeps scores, the museum and Daily Dig results in your own browser only. Runs offline once loaded.',
    icon: svg('<path d="M14 4c3 0 6 2 7 5-2-1.5-4.5-2-7-2Z"/><path d="m14 7-9 13"/><path d="M3 21h8"/>'),
  },
];

export const gameUrl = (t) => `/games/${t.slug}/`;
