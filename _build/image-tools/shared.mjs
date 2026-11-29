// Markup shared by the four image tools, so every page handles files the same way.

const icon = (inner, size = 16) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
export const ICON_UPLOAD = icon('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>', 28);
export const ICON_DOWNLOAD = icon('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>', 18);

export const dropzone = () => `
<div class="it-drop" id="drop">
  <span class="it-drop-icon">${ICON_UPLOAD}</span>
  <p class="it-drop-text"><strong>Drop an image here</strong> or</p>
  <button type="button" class="btn-primary it-choose" id="btn-choose">Choose image</button>
  <input type="file" id="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" hidden>
  <p class="it-drop-hint">JPG, PNG or WebP. It stays on your device.</p>
</div>
<p class="form-error" id="file-error" role="alert" hidden></p>`;

// Before/after panels. `before` shows once a file is picked; `after` once the tool runs.
export const panel = (id, label) => `
<figure class="it-panel" id="${id}" hidden>
  <div class="it-frame"></div>
  <figcaption>
    <span class="it-label">${label}</span>
    <span class="it-name"></span>
    <span class="it-meta"></span>
  </figcaption>
</figure>`;

export const compare = () => `
<div class="it-compare" id="compare">
${panel('before', 'Original').trim()}
${panel('after', 'New file').trim()}
</div>`;

export const result = (download) => `
<div class="it-result" id="result" hidden>
  <p class="it-summary" id="summary" aria-live="polite"></p>
  <button type="button" class="btn-primary it-download" id="btn-download">${ICON_DOWNLOAD} ${download}</button>
  <p class="field-note">Your original file isn't changed. This saves a new copy.</p>
</div>`;

export const segmented = (id, label, options) => `
<div class="field-group">
  <span class="it-group-label" id="${id}-label">${label}</span>
  <div class="segmented" id="${id}" role="group" aria-labelledby="${id}-label">
${options.map(([v, l, pressed]) => `    <button type="button" class="seg" data-value="${v}" aria-pressed="${pressed ? 'true' : 'false'}">${l}</button>`).join('\n')}
  </div>
</div>`;

export const quality = (value) => `
<div class="field-group it-quality" id="quality-group">
  <div class="label-row">
    <label for="quality">Quality</label>
    <output class="count" id="quality-out" for="quality">${value}</output>
  </div>
  <input type="range" id="quality" min="10" max="100" step="1" value="${value}">
</div>`;

export const PRIVATE_NOTE = '<p class="field-note it-private">Your image never leaves your device. It\'s processed right here in your browser, and nothing is uploaded or saved.</p>';

export const PRIVATE_SECTION = `
<h2>Everything runs in your browser</h2>
<p>Your image is opened, changed and saved by your own browser, on your own device. It's never uploaded to a server, and nothing is kept after you close the tab. The new file also leaves out the hidden details a camera tucks into a photo, like the phone model and where it was taken.</p>`;
