// Markup and wording shared by the four calculators, so every page says the same thing the same way.

export const segmented = (id, label, options) => `
<div class="field-group">
  <span class="calc-group-label" id="${id}-label">${label}</span>
  <div class="segmented" id="${id}" role="group" aria-labelledby="${id}-label">
${options.map(([v, l, pressed]) => `    <button type="button" class="seg" data-value="${v}" aria-pressed="${pressed ? 'true' : 'false'}">${l}</button>`).join('\n')}
  </div>
</div>`;

// A labelled number field with its own error line.
// kind 'decimal' brings up the decimal keypad (no minus sign: for amounts that
// can't be negative). kind 'signed' is a number input, whose phone keyboard has a minus.
export const field = (id, label, { kind = 'decimal', value = '', placeholder = '', prefix = '', suffix = '', hint = '' } = {}) => {
  const input = kind === 'signed'
    ? `<input type="number" step="any" id="${id}" autocomplete="off" value="${value}"${placeholder ? ` placeholder="${placeholder}"` : ''} aria-describedby="${id}-error">`
    : `<input type="text" inputmode="${kind}" id="${id}" autocomplete="off" value="${value}"${placeholder ? ` placeholder="${placeholder}"` : ''} aria-describedby="${id}-error">`;
  const wrap = prefix || suffix
    ? `<div class="calc-affix${prefix ? ' has-prefix' : ''}${suffix ? ' has-suffix' : ''}">${prefix ? `<span class="calc-prefix" aria-hidden="true">${prefix}</span>` : ''}${input}${suffix ? `<span class="calc-suffix" aria-hidden="true">${suffix}</span>` : ''}</div>`
    : input;
  return `    <div class="field-group">
      <label for="${id}">${label}${hint ? ` <span class="hint">${hint}</span>` : ''}</label>
      ${wrap}
      <p class="form-error calc-field-error" id="${id}-error" role="alert" hidden></p>
    </div>`;
};

// The answer box: a big answer, the working under it, and a quiet live region.
export const result = (id, label) => `
<section class="results-section calc-result" aria-label="${label}">
  <div class="result-box" id="${id}-box">
    <div class="result-big" id="${id}-big"></div>
    <p class="result-sub" id="${id}-work"></p>
  </div>
</section>
<p class="visually-hidden" id="${id}-announce" aria-live="polite"></p>`;

export const PRIVATE_NOTE = '<p class="field-note calc-private">Nothing you type is saved or sent anywhere. It all runs right here in your browser, and the numbers reset when you reload the page.</p>';

export const PRIVATE_SECTION = `
<h2>Everything runs in your browser</h2>
<p>This calculator is plain JavaScript that runs on the page, on your own device. Nothing you type is sent to a server, there's no account to make, and nothing is kept after you close the tab.</p>`;
