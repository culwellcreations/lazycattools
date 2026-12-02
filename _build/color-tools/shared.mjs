// Markup and wording shared by the four Color Tools, so every page says the same
// thing the same way. Behavior for these pieces is in /assets/js/colors.js.

// A hex code text field with its own error line.
export const hexField = (id, label, value) => `
<div class="field-group">
  <label for="${id}">${label}</label>
  <input type="text" id="${id}" class="ct-hex-input" value="${value}" placeholder="#FF5733" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="9" aria-describedby="${id}-error">
  <p class="form-error ct-field-error" id="${id}-error" role="alert" hidden></p>
</div>`;

// The color picker: saturation/brightness square, hue slider, hex field and the
// device's own color picker. Wired up by Colors.picker(id, …).
export const picker = (id, hex) => `
<div class="ct-picker">
  <div class="ct-sv" id="${id}-sv" role="slider" tabindex="0" aria-label="Saturation and brightness" aria-valuemin="0" aria-valuemax="100" aria-describedby="${id}-sv-help">
    <div class="ct-sv-thumb" id="${id}-thumb"></div>
  </div>
  <p class="visually-hidden" id="${id}-sv-help">Arrow keys change saturation (left and right) and brightness (up and down). Hold Shift for bigger steps.</p>
  <div class="field-group">
    <label for="${id}-hue">Hue</label>
    <input type="range" class="ct-hue" id="${id}-hue" min="0" max="359" step="1" value="0">
  </div>
  <div class="ct-picker-fields">
${hexField(`${id}-hex`, 'Hex code', hex).trim().replace(/^/gm, '    ')}
    <div class="field-group ct-native">
      <label for="${id}-native">Device picker</label>
      <input type="color" id="${id}-native" value="${hex.toLowerCase()}">
    </div>
  </div>
</div>`;

// A copy button for the text of another element.
export const copyButton = (target, what) =>
  `<button type="button" class="btn-secondary ct-copy" data-copy="${target}" aria-label="Copy ${what}"><span class="ct-copy-label">Copy</span></button>`;

// Code lines: [key, label, what-for-the-copy-button]. Each output is <code id="<prefix>-<key>-out">.
export const codes = (prefix, rows) => `
<dl class="ct-codes">
${rows.map(([key, label, what]) => `  <div class="ct-code">
    <dt>${label}</dt>
    <dd><code id="${prefix}-${key}-out"></code>${copyButton(`${prefix}-${key}-out`, what)}</dd>
  </div>`).join('\n')}
</dl>`;

// Screen readers hear "Copied #FF5733" from here.
export const COPY_ANNOUNCE = '<p class="visually-hidden" id="ct-copy-announce" aria-live="polite"></p>';

export const PRIVATE_NOTE = '<p class="field-note ct-private">Nothing you pick or type is saved or sent anywhere. It all runs right here in your browser, and the colors reset when you reload the page.</p>';

export const PRIVATE_SECTION = `
<h2>Everything runs in your browser</h2>
<p>This tool is plain JavaScript that runs on the page, on your own device. Nothing you pick or type is sent to a server, there's no account to make, and nothing is kept after you close the tab.</p>`;
