import { dropzone, compare, result, segmented, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

const rot = (flip) => `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${flip ? ' style="transform:scaleX(-1)"' : ''}><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`;
const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];

export default {
  title: 'Image Cropper | Crop Photos Online, Free | Lazy Cat Tools',
  description: 'Free image cropper. Crop photos to a square or any size, right in your browser. No sign-up.',
  ogDescription: 'Crop photos to a square or any shape, and rotate in 90° steps. Free, no sign-up, nothing uploaded.',
  intro: 'Drag a box over the part of the photo you want to keep, as a square or any shape, and rotate it if it\'s sideways. Free forever, no sign-up, and your photo never leaves your device.',

  tool: `
${dropzone()}

<section class="input-section it-controls" id="editor" aria-label="Crop" hidden>
${segmented('ratio', 'Shape', [['free', 'Free', true], ['1:1', 'Square 1:1'], ['4:3', '4:3'], ['16:9', '16:9'], ['3:2', '3:2']])}
  <div class="cr-tools">
    <button type="button" class="btn-secondary" id="rotate-left">${rot(false)} Rotate left</button>
    <button type="button" class="btn-secondary" id="rotate-right">${rot(true)} Rotate right</button>
  </div>
  <div class="cr-stage" id="stage">
    <div class="cr-wrap">
      <canvas id="work" aria-hidden="true"></canvas>
      <div class="cr-clip" aria-hidden="true"><div class="cr-shade" id="crop-shade"></div></div>
      <div class="cr-box" id="crop-box" tabindex="0" role="group" aria-roledescription="crop box">
${HANDLES.map((h) => `        <span class="cr-handle cr-${h}" data-handle="${h}" aria-hidden="true"></span>`).join('\n')}
      </div>
    </div>
  </div>
  <p class="it-target" id="crop-size">Crop: 0 × 0</p>
  <p class="field-note">Drag the box to move it, or drag a corner or edge to resize it. With the keyboard, select the box and use the arrow keys; hold Shift to resize.</p>
  <p class="visually-hidden" id="announce" aria-live="polite"></p>
  <p class="visually-hidden" id="rotated" aria-live="polite"></p>
  <p class="field-note it-note" id="webp-note" hidden>Your browser can't save WebP files, so this one will be saved as PNG.</p>
  <button type="button" class="btn-primary" id="btn-run">Crop image</button>
</section>
${compare()}
${result('Download cropped image')}

${PRIVATE_NOTE}`,

  content: `
<h2>How the image cropper works</h2>
<ol>
  <li>Drop a JPG, PNG or WebP image on the box, or tap <strong>Choose image</strong>. The whole photo appears with a crop box on it.</li>
  <li>Pick a <strong>shape</strong>. <strong>Free</strong> lets you drag any rectangle; <strong>Square 1:1</strong>, <strong>4:3</strong>, <strong>16:9</strong> and <strong>3:2</strong> lock the box to that shape however you drag it.</li>
  <li>Drag inside the box to move it. Drag a corner or an edge to make it bigger or smaller. The size of the crop in pixels shows underneath, like "Crop: 1200 × 900".</li>
  <li>Photo on its side? <strong>Rotate left</strong> or <strong>Rotate right</strong> turns it a quarter turn.</li>
  <li>Tap <strong>Crop image</strong>, check the result beside the original, then tap <strong>Download cropped image</strong>. It's saved in the same format as your photo, and your original file isn't changed.</li>
</ol>
<p>On a keyboard, tab to the crop box and use the arrow keys to move it. Hold Shift with the arrow keys to make it bigger or smaller.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>Square product photos for Etsy.</strong> Crop to Square 1:1 with the product in the middle, then make it 2000 pixels with the <a href="/image-tools/image-resizer/">Image Resizer</a>.</li>
  <li><strong>Marketplace photos.</strong> Cut out the clutter around the thing you're selling.</li>
  <li><strong>Screenshots.</strong> Trim off the menus and keep the part that matters.</li>
  <li><strong>Banners.</strong> Use 16:9 for a wide header or a video thumbnail.</li>
</ul>
${PRIVATE_SECTION}`,

  faq: [
    ['How do I choose the crop area?', 'Drag the box to move it, and drag its corners or edges to resize it. The page shows the crop size in pixels as you go. On a keyboard, use the arrow keys, with Shift to resize.'],
    ['Can I crop to a square?', 'Yes. Pick Square 1:1 and the box stays square however you drag it. 4:3, 16:9 and 3:2 work the same way, and Free lets you drag any shape.'],
    ['Will cropping change the quality?', 'Cropping keeps the pixels you choose and drops the rest, so the part you keep looks the same. JPG and WebP photos are saved again at high quality, which most people can\'t tell apart from the original.'],
    ['Can I rotate as well?', 'Yes. Rotate left and Rotate right turn the photo a quarter turn (90°) each time. There\'s no free-angle rotate.'],
    ['Is my photo uploaded anywhere?', 'No. It stays in your browser. The cropping happens on your device, and nothing is sent to a server or saved.'],
  ],
};
