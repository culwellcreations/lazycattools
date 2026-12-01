// Markup shared by the four PDF tools. The drop zone and result block reuse the
// File & Image classes (assets/css/image-tools.css), so files are handled the same way site-wide.

const icon = (inner, size = 16) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
const ICON_PDF = icon('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', 28);
export const ICON_DOWNLOAD = icon('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>', 18);

export const dropzone = ({ multiple } = {}) => `
<div class="it-drop" id="drop">
  <span class="it-drop-icon">${ICON_PDF}</span>
  <p class="it-drop-text"><strong>Drop ${multiple ? 'PDFs' : 'a PDF'} here</strong> or</p>
  <button type="button" class="btn-primary it-choose" id="btn-choose">Choose ${multiple ? 'PDFs' : 'PDF'}</button>
  <input type="file" id="file" accept="application/pdf,.pdf"${multiple ? ' multiple' : ''} hidden>
  <p class="it-drop-hint">${multiple ? 'Pick two or more. They stay on your device.' : 'PDF files only. It stays on your device.'}</p>
</div>
<p class="form-error" id="file-error" role="alert" hidden></p>`;

// The picked file: name, page count and size, shown before anything is done to it.
export const fileCard = () => `
<div class="pt-file" id="file-info" hidden>
  <span class="pt-badge" aria-hidden="true">PDF</span>
  <div class="pt-file-text">
    <p class="pt-file-name" id="file-name"></p>
    <p class="pt-file-meta" id="file-meta"></p>
  </div>
</div>`;

export const result = (download) => `
<div class="it-result" id="result" hidden>
  <p class="it-summary" id="summary"></p>
  <p class="pt-note" id="result-note" hidden></p>
  <button type="button" class="btn-primary it-download" id="btn-download">${ICON_DOWNLOAD} ${download}</button>
  <p class="field-note">Your original file isn't changed. This saves a new copy.</p>
</div>
<p class="visually-hidden" id="announce" aria-live="polite"></p>`;

export const segmented = (id, label, options) => `
<div class="field-group">
  <span class="it-group-label" id="${id}-label">${label}</span>
  <div class="segmented" id="${id}" role="group" aria-labelledby="${id}-label">
${options.map(([v, l, pressed]) => `    <button type="button" class="seg" data-value="${v}" aria-pressed="${pressed ? 'true' : 'false'}">${l}</button>`).join('\n')}
  </div>
</div>`;

export const BIG_NOTE = '<p class="field-note">Very big files, over about 50 MB, can be slow on a phone.</p>';

export const PRIVATE_NOTE = '<p class="field-note it-private">Your PDF never leaves your device. It\'s handled right here in your browser, and nothing is uploaded or saved.</p>';

export const PRIVATE_SECTION = `
<h2>Everything runs in your browser</h2>
<p>Your PDF is opened, changed and saved by your own browser, on your own device. It's never uploaded to a server, and nothing is kept after you close the tab. Most online PDF sites work the other way: they upload your file to their servers first. That matters for tax forms, contracts, bank statements and anything else you'd rather keep to yourself.</p>`;
