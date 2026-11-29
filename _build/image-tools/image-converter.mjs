import { dropzone, compare, result, segmented, quality, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

export default {
  title: 'Image Converter | PNG, JPG & WebP Converter, Free | Lazy Cat Tools',
  description: 'Free image converter. Convert between PNG, JPG, and WebP in your browser. No sign-up, nothing uploaded.',
  ogDescription: 'Convert images between PNG, JPG and WebP in your browser. Free, no sign-up, nothing uploaded.',
  intro: 'Switch an image between PNG, JPG and WebP, and see whether the new format is smaller. Free forever, no sign-up, and your image never leaves your device.',

  tool: `
${dropzone()}
${compare()}

<section class="input-section it-controls" id="controls" aria-label="Conversion settings" hidden>
${segmented('format', 'Convert to', [['image/png', 'PNG'], ['image/jpeg', 'JPG'], ['image/webp', 'WebP']])}
  <p class="field-note it-note" id="webp-note" hidden>Your browser can't save WebP files. Most phones and computers updated in the last few years can.</p>
${quality(85)}
  <div class="it-jpg" id="jpg-options" hidden>
    <p class="field-note it-note">JPG has no transparency, so any see-through parts get a solid background.</p>
    <div class="it-color">
      <label for="bg">Background colour</label>
      <input type="color" id="bg" value="#ffffff">
      <button type="button" class="btn-text" id="bg-reset">Back to white</button>
    </div>
  </div>
  <button type="button" class="btn-primary" id="btn-run" disabled>Convert image</button>
</section>
${result('Download converted image')}

${PRIVATE_NOTE}`,

  content: `
<h2>How the image converter works</h2>
<ol>
  <li>Drop a JPG, PNG or WebP image on the box, or tap <strong>Choose image</strong>. You'll see its format and file size.</li>
  <li>Pick the format to convert to: <strong>PNG</strong>, <strong>JPG</strong> or <strong>WebP</strong>. For JPG and WebP there's a quality slider, starting at 85. PNG doesn't need one, because it keeps every pixel.</li>
  <li>Converting to JPG? Any transparent areas are filled with a background colour, white unless you pick another.</li>
  <li>Tap <strong>Convert image</strong>. The new file appears beside the original with both formats and sizes, so you can see whether the switch saved space.</li>
  <li>Tap <strong>Download converted image</strong> to save it. Your original file isn't changed.</li>
</ol>
<p>The width and height stay the same. Converting only changes the format. To change the size in pixels, use the <a href="/image-tools/image-resizer/">Image Resizer</a>.</p>

<h2>Which format to pick</h2>
<ul>
  <li><strong>JPG</strong> is the everyday photo format. Files are small and every device and website takes them. It has no transparency.</li>
  <li><strong>PNG</strong> keeps every pixel exactly and supports transparency. It's best for logos, screenshots and graphics with sharp edges or text, but photos saved as PNG are big.</li>
  <li><strong>WebP</strong> is a newer format made for the web. It's usually smaller than JPG at the same quality and supports transparency. Every current browser shows it, though some older apps and upload forms still don't accept it.</li>
</ul>

<h2>Ways to use it</h2>
<ul>
  <li><strong>PNG screenshot to JPG.</strong> A screenshot of a photo saved as PNG can be several times bigger than it needs to be.</li>
  <li><strong>Photos to WebP for a website.</strong> Smaller files make pages load faster.</li>
  <li><strong>JPG to PNG.</strong> When a form or app asks for PNG.</li>
  <li><strong>WebP to JPG.</strong> When you've saved an image from a website and an app won't open it.</li>
</ul>
${PRIVATE_SECTION}`,

  faq: [
    ['Which format should I pick?', 'JPG for photos you want small and accepted everywhere. PNG for logos, screenshots and anything with transparency or sharp text. WebP when it\'s going on a website and you want the smallest file.'],
    ['Will converting to JPG lose transparency?', 'Yes. JPG can\'t store see-through areas, so they get a solid background, white unless you pick another colour.'],
    ['Is WebP better than JPG?', 'For websites, usually. A WebP file is typically smaller than a JPG of the same quality, and it supports transparency. JPG still works in more places, like older apps and some upload forms.'],
    ['Will the quality change?', 'Converting to PNG keeps every pixel of what you put in. Converting to JPG or WebP uses the quality setting; at the default of 85 most people can\'t see a difference. Converting a JPG to PNG won\'t bring back detail the JPG already lost, and it usually makes the file bigger.'],
    ['Is my photo uploaded anywhere?', 'No. It stays in your browser. The converting happens on your device, and nothing is sent to a server or saved.'],
  ],
};
