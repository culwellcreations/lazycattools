// Homepage tool search. Filters the tool cards live as you type: a card shows
// when every word typed appears in its name, its description or its section's
// name. Runs only on this page, in the browser; nothing is sent or saved.
(function () {
  'use strict';
  const input = document.getElementById('tool-search-input');
  if (!input) return;
  const status = document.getElementById('tool-search-status');
  const main = document.getElementById('main-content');
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

  const sections = [...document.querySelectorAll('.tools-section:not(.featured-section)')].map((section) => {
    const heading = section.querySelector('h2').textContent;
    const cards = [...section.querySelectorAll('.tool-card-link')].map((card) => ({
      card,
      text: ` ${norm(`${card.querySelector('h3').textContent} ${card.querySelector('p').textContent} ${heading}`)}`,
    }));
    return { section, cards };
  });

  let timer = null;
  function run() {
    const words = norm(input.value).split(' ').filter(Boolean);
    main.classList.toggle('is-searching', words.length > 0);
    let shown = 0;
    for (const { section, cards } of sections) {
      let inSection = 0;
      for (const { card, text } of cards) {
        // Each word must start a word in the card: "pdf" finds "PDF", "time" finds "Timer".
        const hit = words.every((w) => text.includes(` ${w}`));
        card.hidden = !hit;
        if (hit) inSection++;
      }
      section.hidden = inSection === 0;
      shown += inSection;
    }
    status.classList.toggle('is-empty', words.length > 0 && shown === 0);
    // The count (or the no-match message) settles once typing pauses, so screen
    // readers hear it once instead of on every key.
    clearTimeout(timer);
    if (!words.length) { status.textContent = ''; return; }
    timer = setTimeout(() => {
      status.textContent = shown ? `${shown} ${shown === 1 ? 'tool' : 'tools'} found` : 'No tools match that search. Try a different word.';
    }, 250);
  }
  input.addEventListener('input', run);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && input.value) { input.value = ''; run(); }
    if (e.key === 'Enter') {
      // Enter moves to the first tool found, ready to open.
      e.preventDefault();
      const first = main.querySelector('.tools-section:not(.featured-section):not([hidden]) .tool-card-link:not([hidden])');
      if (input.value.trim() && first) first.focus();
    }
  });
})();
