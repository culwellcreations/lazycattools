import { dropzone, fileCard, result, segmented, BIG_NOTE, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

export default {
  title: 'Compress PDF | Reduce PDF File Size, Free | Lazy Cat Tools',
  description: 'Free PDF compressor. Shrink a PDF to fit email and upload limits. No sign-up, nothing uploaded.',
  ogDescription: 'Make a PDF smaller to fit an email or upload limit, right in your browser. Free, no sign-up, nothing uploaded.',
  intro: 'Make a PDF smaller so it fits under an email or upload limit. Free forever, no sign-up, and your PDF never leaves your device.',

  tool: `
${dropzone()}
${fileCard()}

<section class="input-section pt-controls" id="controls" aria-label="Compression settings" hidden>
${segmented('level', 'How much to shrink', [['smaller', 'Smaller file', true], ['quality', 'Keep quality']])}
  <p class="field-note" id="level-note">Smaller file: photos and scans are made smaller and saved at a lower quality. Best for email and upload limits. Text stays sharp either way.</p>
  <button type="button" class="btn-primary" id="btn-run">Compress PDF</button>
  ${BIG_NOTE}
</section>
${result('Download compressed PDF')}

${PRIVATE_NOTE}`,

  content: `
<h2>How the PDF compressor works</h2>
<ol>
  <li>Drop a PDF on the box, or tap <strong>Choose PDF</strong>. You'll see its name, page count and size.</li>
  <li>Pick <strong>Smaller file</strong> or <strong>Keep quality</strong>. <strong>Smaller file</strong> makes photos and scans no bigger than 1,600 pixels on their longest side and saves them at a lower JPEG quality: the biggest saving, and still clear on a screen. <strong>Keep quality</strong> allows up to 2,600 pixels at a higher quality: a smaller saving, but better for printing.</li>
  <li>Tap <strong>Compress PDF</strong>. You'll see the size before and after, like "4.8 MB → 1.2 MB, 75% smaller".</li>
  <li>Tap <strong>Download compressed PDF</strong>. Your original file isn't changed.</li>
</ol>
<p>Only the pictures inside the PDF are changed. The text, the page count and the page order stay exactly the same, and text stays sharp because it isn't a picture.</p>

<h2>How much smaller will it get?</h2>
<p>It depends on what's inside the PDF, so this page won't promise a number. A scanned document or a PDF full of phone photos is mostly pictures, and it can shrink a lot. A PDF that's mostly typed text, or whose pictures are already small and compressed, has little to squeeze and may barely shrink at all.</p>
<p>When that happens, the page says so plainly, like "This PDF only shrank by 2%", rather than claiming a big saving. If the new file wouldn't be any smaller, it tells you to keep your original. A few kinds of pictures, like print-ready CMYK images, are left as they are to keep their colours right.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>Email attachment limits.</strong> Many email services cap attachments at around 20 to 25 MB.</li>
  <li><strong>Upload limits</strong> on job sites, school portals and government forms.</li>
  <li><strong>Scanned documents</strong>, which are often far bigger than they need to be.</li>
  <li><strong>A large report</strong> that's slow to send or open on a phone.</li>
</ul>
<p>Still too big? Take out only the pages you need with <a href="/pdf-tools/split-pdf/">Split PDF</a>.</p>
${PRIVATE_SECTION}`,

  faq: [
    ['How much smaller will my PDF get?', 'It depends on what\'s inside. PDFs made of scans or photos often shrink a lot. PDFs that are mostly text, or whose images are already compressed, may barely shrink. The page shows the exact before and after sizes, so you can see.'],
    ['Will compressing make it look worse?', 'Text stays exactly as sharp, because only the pictures are changed. With Smaller file, photos and scans look a little softer if you zoom right in. Keep quality keeps more detail and is the better choice for printing.'],
    ['Why didn\'t my PDF shrink much?', 'Most of its size probably isn\'t pictures. Text, fonts and drawings are already stored very compactly, and images that were compressed before can\'t shrink much again. If a PDF won\'t get any smaller, the page tells you to keep the original.'],
    ['Is my PDF uploaded anywhere?', 'No. It stays in your browser. The compressing happens on your device, and nothing is sent to a server or saved.'],
    ['What is the maximum file size?', 'There\'s no set limit, and normal documents work fine. Your own device does the work, so very big files, over about 50 MB, can be slow, especially on a phone.'],
  ],
};
