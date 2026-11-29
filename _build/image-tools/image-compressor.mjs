import { dropzone, compare, result, segmented, quality, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

export default {
  title: 'Image Compressor | Compress JPG, PNG & WebP, Free | Lazy Cat Tools',
  description: 'Free image compressor. Shrink JPG, PNG, and WebP photos to fit upload limits. No sign-up, nothing uploaded.',
  ogDescription: 'Shrink JPG, PNG and WebP photos to fit an upload limit. Free, no sign-up, nothing uploaded.',
  intro: 'Make a photo smaller so it fits under an upload limit or loads faster. Free forever, no sign-up, and your photo never leaves your device.',

  tool: `
${dropzone()}
${compare()}

<section class="input-section it-controls" id="controls" aria-label="Compression settings" hidden>
${quality(80)}
${segmented('format', 'Save as', [['image/jpeg', 'JPG'], ['image/webp', 'WebP']])}
  <p class="field-note it-note" id="png-note" hidden>PNG files are lossless, so they barely shrink at any quality. Saving as JPG or WebP is what saves the space. WebP keeps see-through areas; JPG fills them with white.</p>
  <p class="field-note it-note" id="webp-note" hidden>Your browser can't save WebP files, so JPG is the only choice here. Most phones and computers updated in the last few years can.</p>
  <button type="button" class="btn-primary" id="btn-run" disabled>Compress image</button>
</section>
${result('Download compressed image')}

${PRIVATE_NOTE}`,

  content: `
<h2>How the image compressor works</h2>
<ol>
  <li>Drop a JPG, PNG or WebP image on the box, or tap <strong>Choose image</strong>. You'll see it with its size in pixels and in KB or MB.</li>
  <li>Set the <strong>quality</strong> from 10 to 100. It starts at 80, which keeps a photo looking the same to most eyes while cutting the file down a lot. Pick JPG or WebP to save as. A JPG or WebP you drop in is saved in the same format unless you change it.</li>
  <li>Tap <strong>Compress image</strong>. The new file appears beside the original with both sizes and how much smaller it is, like "2.4 MB → 380 KB, 84% smaller".</li>
  <li>Tap <strong>Download compressed image</strong> to save the new copy. Your original file isn't changed.</li>
</ol>
<p>The width and height stay exactly the same. Compressing only changes how much detail the file keeps. To change the size in pixels, which often saves even more, use the <a href="/image-tools/image-resizer/">Image Resizer</a>.</p>
<p>How much smaller a file gets depends on the photo. A big phone photo often drops by 70% or more, while an image that's already been compressed may barely change. If the new file comes out no smaller than the original, the page says so, and the original is the one to keep.</p>

<h2>Why PNG files shrink less</h2>
<p>PNG is lossless: it keeps every pixel exactly, so there's no quality to turn down. If a PNG barely shrinks, saving it as JPG or WebP is what makes the difference. That's usually fine for photos. For a logo or a screenshot with sharp text, WebP keeps it crisper than JPG, and it keeps any see-through areas too.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>Etsy product photos.</strong> Big phone photos upload slowly. Many sellers keep listing photos under 1 MB; compress first, then upload.</li>
  <li><strong>Marketplace listings.</strong> Get a photo from your phone under a site's size limit.</li>
  <li><strong>Email attachments.</strong> Send several photos without hitting your email's limit.</li>
  <li><strong>Websites and blogs.</strong> Smaller images make pages load faster, especially on phones.</li>
</ul>
${PRIVATE_SECTION}`,

  faq: [
    ['Will compressing make my photo look worse?', 'At the default quality of 80, most people can\'t see a difference on a phone or computer screen. Below about 60 you may start to notice blur or blocky patches in smooth areas like sky. Check the preview before you download.'],
    ['What quality should I pick?', 'Start at 80. If the file is still too big, try 70 or switch to WebP, which is usually smaller than JPG at the same quality. Go higher, around 90, for photos you plan to print.'],
    ['Why didn\'t my PNG shrink much?', 'PNG is lossless, so it keeps every pixel and has no quality setting to turn down. Saving it as JPG or WebP is what makes it smaller. WebP keeps transparent areas; JPG turns them white.'],
    ['Is my photo uploaded anywhere?', 'No. It stays in your browser. The compressing happens on your device, and nothing is sent to a server or saved.'],
    ['What is the maximum file size?', 'There\'s no set limit, and normal phone photos work fine. One catch: Safari on iPhone and iPad can only work with about 16 megapixels at once, so a bigger photo, like a 24-megapixel iPhone shot, comes out a little smaller in pixels there. The page tells you when that happens. On a computer, full size is kept.'],
  ],
};
