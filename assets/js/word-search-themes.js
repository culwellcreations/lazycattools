// Themed word lists for the Word Search game. Common words only: no proper
// nouns, no abbreviations, 3 to 10 letters so they fit a 12 × 12 grid. Every
// word is checked against the site's word list (assets/js/wordlist.js) by
// _build/test-games.mjs, so a misspelling fails the test.
(function (root) {
  'use strict';
  const THEMES = {
    cats: {
      name: 'Cats',
      words: 'kitten whiskers paws yarn fish purr meow tail claws fur nap collar mouse litter catnip tabby calico kitty pounce scratch feline mittens bell cushion snooze stretch hiss lap bowl milk tuna treat feather box nose ears sunbeam blanket playful groom chase leap perch sleepy curl pillow'.split(' '),
    },
    animals: {
      name: 'Animals',
      words: 'dog horse rabbit tiger lion zebra giraffe monkey panda koala otter beaver moose deer fox wolf bear eagle owl parrot penguin dolphin whale shark turtle frog snake lizard camel llama goat sheep pig cow duck goose hamster squirrel raccoon badger hedgehog bison hippo rhino cheetah leopard'.split(' '),
    },
    food: {
      name: 'Food',
      words: 'apple banana bread cheese pasta pizza taco salad soup rice noodles carrot potato tomato onion garlic pepper lemon orange plum cherry peach pear mango melon berry cookie muffin pancake waffle butter honey yogurt cereal bacon egg burger sandwich celery pickle olive bagel donut peanut almond broccoli'.split(' '),
    },
  };
  const api = { THEMES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.WordSearchThemes = api;
})(typeof window !== 'undefined' ? window : globalThis);
