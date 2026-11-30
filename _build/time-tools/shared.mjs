// Markup and wording shared by the four time tools, so every page says the same thing the same way.

export const segmented = (id, label, options) => `
<div class="field-group">
  <span class="tt-group-label" id="${id}-label">${label}</span>
  <div class="segmented" id="${id}" role="group" aria-labelledby="${id}-label">
${options.map(([v, l, pressed]) => `    <button type="button" class="seg" data-value="${v}" aria-pressed="${pressed ? 'true' : 'false'}">${l}</button>`).join('\n')}
  </div>
</div>`;

export const OPEN_NOTE = (what) => `<p class="field-note tt-open">The ${what} runs while this page is open. If you close the tab, it stops.</p>`;
export const ZONE_NOTE = '<p class="field-note tt-zone">Uses your device\'s time zone, so "today" means today where you are.</p>';

export const PRIVATE_NOTE = '<p class="field-note tt-private">Nothing you enter leaves your device. It all runs right here in your browser, and nothing is saved.</p>';

export const PRIVATE_SECTION = `
<h2>Everything runs in your browser</h2>
<p>This tool is plain JavaScript that runs on the page, on your own device. Nothing you type is sent to a server, there's no account to make, and nothing is kept after you close the tab.</p>`;
