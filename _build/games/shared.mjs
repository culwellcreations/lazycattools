// Markup and wording shared by the four games, so every page says the same thing
// the same way. Behavior for these pieces is in /assets/js/games.js.

// The lazy cat watching from the top of the game, with a line in cat voice.
export const mascot = (id, line) => `
<div class="gm-mascot">
  <img src="/assets/images/lazy-cat.png" width="72" height="36" alt="" aria-hidden="true">
  <p class="gm-mascot-line" id="${id}-cat">${line}</p>
</div>`;

export const segmented = (id, label, options) => `
<div class="field-group">
  <span class="gm-label" id="${id}-label">${label}</span>
  <div class="segmented" id="${id}" role="group" aria-labelledby="${id}-label">
${options.map(([v, l, pressed]) => `    <button type="button" class="seg" data-value="${v}" aria-pressed="${pressed ? 'true' : 'false'}">${l}</button>`).join('\n')}
  </div>
</div>`;

// Score boxes over the board: [id, label, start value]
export const stats = (items) => `
<dl class="gm-stats">
${items.map(([id, label, v]) => `  <div class="gm-stat"><dt>${label}</dt><dd id="${id}">${v}</dd></div>`).join('\n')}
</dl>`;

// The best-score line, its reset button and the "only on this device" note.
export const best = (id, label, what) => `
<div class="gm-best">
  <p class="gm-best-line">${label}: <strong id="${id}">none yet</strong></p>
  <button type="button" class="btn-secondary gm-reset" id="${id}-reset">Reset ${what}</button>
</div>
<p class="field-note gm-device">Your ${what} lives only on this device, in this browser. It's never sent anywhere.</p>`;

export const PRIVATE_NOTE = (kept) => `<p class="field-note gm-private">Nothing you do in this game is sent anywhere. It all runs right here in your browser${kept ? `, and the only thing kept is your ${kept}, on this device` : ', and nothing is saved'}.</p>`;

export const PRIVATE_SECTION = (kept) => `
<h2>Everything runs in your browser</h2>
<p>This game is plain JavaScript that runs on the page, on your own device. There's no account to make and nothing is sent to a server.${kept ? ` The only thing kept is your ${kept}, in your browser's own storage on this device. Tap <strong>Reset</strong> to clear it.` : ' Nothing is kept after you close the tab.'}</p>`;
