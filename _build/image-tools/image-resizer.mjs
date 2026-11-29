import { dropzone, compare, result, segmented, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

// Presets keep the photo's shape. mode: short = shortest side, long = longest side, width = width.
export const PRESETS = [
  { id: 'etsy', label: 'Etsy listing', detail: '2000 px short side', mode: 'short', px: 2000 },
  { id: 'marketplace', label: 'Marketplace', detail: 'fits 1200 × 1200', mode: 'long', px: 1200 },
  { id: 'profile', label: 'Profile picture', detail: 'fits 500 × 500', mode: 'long', px: 500 },
  { id: 'web', label: 'Small web image', detail: '800 wide', mode: 'width', px: 800 },
];

export default {
  title: 'Image Resizer | Resize Photos to Exact Pixels, Free | Lazy Cat Tools',
  description: 'Free image resizer. Resize photos to exact pixel dimensions for Etsy, Marketplace, and profiles. No sign-up.',
  ogDescription: 'Resize photos to exact pixel sizes for Etsy, Marketplace and profiles. Free, no sign-up, nothing uploaded.',
  intro: 'Resize a photo to exact pixel dimensions or a percentage, with presets for Etsy, Marketplace and profile pictures. Free forever, no sign-up, and your photo never leaves your device.',

  tool: `
${dropzone()}
${compare()}

<section class="input-section it-controls" id="controls" aria-label="Resize settings" hidden>
${segmented('mode', 'Resize by', [['px', 'Exact pixels', true], ['pct', 'Percentage']])}

  <div class="it-mode" id="mode-px">
    <div class="it-dims">
      <div class="field-group">
        <label for="width">Width <span class="hint">(px)</span></label>
        <input type="number" id="width" min="1" max="20000" step="1" inputmode="numeric">
      </div>
      <span class="it-times" aria-hidden="true">×</span>
      <div class="field-group">
        <label for="height">Height <span class="hint">(px)</span></label>
        <input type="number" id="height" min="1" max="20000" step="1" inputmode="numeric">
      </div>
    </div>
    <label class="toggle-label"><input type="checkbox" id="lock" checked> Keep aspect ratio</label>
    <div class="chips it-presets" role="group" aria-labelledby="presets-label">
      <span class="chips-label" id="presets-label">Presets:</span>
${PRESETS.map((p) => `      <button type="button" class="chip" data-preset="${p.id}">${p.label} <span class="hint">${p.detail}</span></button>`).join('\n')}
    </div>
  </div>

  <div class="it-mode" id="mode-pct" hidden>
    <div class="field-group it-pct">
      <label for="percent">Percentage of the original</label>
      <input type="number" id="percent" min="1" max="400" step="1" value="50" inputmode="numeric">
    </div>
    <div class="chips" role="group" aria-label="Common percentages">
      <button type="button" class="chip" data-pct="25">25%</button>
      <button type="button" class="chip" data-pct="50">50%</button>
      <button type="button" class="chip" data-pct="75">75%</button>
    </div>
  </div>

  <p class="it-target" id="target" aria-live="polite"></p>
  <div class="it-warn" id="upscale" hidden>
    <p>This is larger than your original, so it may look blurry.</p>
    <label class="toggle-label"><input type="checkbox" id="upscale-ok"> Make it bigger anyway</label>
  </div>
  <p class="form-error" id="size-error" role="alert" hidden></p>
  <p class="field-note it-note" id="webp-note" hidden>Your browser can't save WebP files, so this one will be saved as PNG.</p>
  <button type="button" class="btn-primary" id="btn-run" disabled>Resize image</button>
</section>
${result('Download resized image')}

${PRIVATE_NOTE}`,

  content: `
<h2>How the image resizer works</h2>
<ol>
  <li>Drop a JPG, PNG or WebP image on the box, or tap <strong>Choose image</strong>. You'll see its size in pixels.</li>
  <li>Type a new <strong>width</strong> or <strong>height</strong>. With <strong>Keep aspect ratio</strong> on, which it is to start, the other side changes to match, so a 4000 × 3000 photo set to 1200 wide becomes 1200 × 900 and nothing gets stretched. Turn it off to set both sides yourself. Or switch to <strong>Percentage</strong> and pick a size like 50%.</li>
  <li>Tap <strong>Resize image</strong>. The new image appears beside the original with its size in pixels and its file size.</li>
  <li>Tap <strong>Download resized image</strong> to save the new copy. It stays in the same format, and your original file isn't changed.</li>
</ol>
<p>If the size you ask for is bigger than the original, the page warns you first: a photo can't gain detail it never had, so making it bigger tends to look soft or blurry. It only goes ahead once you tick <strong>Make it bigger anyway</strong>.</p>

<h2>What the presets do</h2>
<p>Each preset keeps your photo's shape, so nothing is squashed or stretched. To get an exact square, crop it first with the <a href="/image-tools/image-cropper/">Image Cropper</a>.</p>
<ul>
  <li><strong>Etsy listing: 2000 px on the short side.</strong> Etsy recommends listing photos at least 2000 pixels wide and tall, which also lets shoppers zoom in. A square photo becomes 2000 × 2000.</li>
  <li><strong>Marketplace: fits inside 1200 × 1200.</strong> A common size for Facebook Marketplace and other listing sites. Facebook doesn't publish an official size, and a square 1200 × 1200 is the usual advice.</li>
  <li><strong>Profile picture: fits inside 500 × 500.</strong> Plenty for profile pictures, which show up small.</li>
  <li><strong>Small web image: 800 pixels wide.</strong> A good width for a photo in a blog post or on a small website.</li>
</ul>

<h2>Ways to use it</h2>
<ul>
  <li><strong>Etsy listing photos.</strong> Get every product photo to at least 2000 pixels on the short side.</li>
  <li><strong>Marketplace photos.</strong> Shrink a big phone photo to a size that uploads fast and still looks sharp.</li>
  <li><strong>Profile pictures.</strong> Make a photo the right size for a profile or an avatar.</li>
  <li><strong>Websites.</strong> A 4000-pixel phone photo is far bigger than a web page needs. Resizing it to 800 or 1200 wide makes the file much smaller.</li>
</ul>
${PRIVATE_SECTION}`,

  faq: [
    ['Will resizing change the quality?', 'Making a photo smaller keeps it looking sharp; it just has fewer pixels, so the file gets smaller too. Making it bigger can look soft or blurry, because the new pixels are filled in from the ones around them.'],
    ['What size should I use for Etsy?', 'Etsy recommends listing photos at least 2000 pixels wide and tall. The Etsy listing preset makes the shortest side 2000 pixels and keeps the shape. If your photo is smaller than that, it\'s better to use the photo as it is than to blow it up.'],
    ['What size for Marketplace?', 'Facebook doesn\'t publish an official size for Marketplace photos. A square around 1200 × 1200 is the common advice, and that\'s what the Marketplace preset fits your photo inside.'],
    ['Can I make an image bigger?', 'Yes, but it may look blurry, because a photo can\'t gain detail it never had. The page warns you and only makes it bigger once you tick Make it bigger anyway.'],
    ['Is my photo uploaded anywhere?', 'No. It stays in your browser. The resizing happens on your device, and nothing is sent to a server or saved.'],
  ],
};
