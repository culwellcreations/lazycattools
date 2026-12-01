import { dropzone, fileCard, result, segmented, BIG_NOTE, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

export default {
  title: 'Split PDF | Extract Pages From a PDF, Free | Lazy Cat Tools',
  description: 'Free PDF splitter. Extract pages or split a PDF into single pages in your browser. No sign-up.',
  ogDescription: 'Take a page or a range of pages out of a PDF, or split every page into its own file. Free, no sign-up, nothing uploaded.',
  intro: 'Take one page or a range of pages out of a PDF, or split every page into its own file. Free forever, no sign-up, and your PDF never leaves your device.',

  tool: `
${dropzone()}
${fileCard()}

<section class="input-section pt-controls" id="controls" aria-label="Split settings" hidden>
${segmented('mode', 'What do you want?', [['range', 'Extract pages', true], ['every', 'Split every page']])}
  <div class="field-group" id="range-group">
    <label for="range">Pages to take out <span class="hint">(one page, like 7, or a range, like 3-5)</span></label>
    <input type="text" id="range" inputmode="text" autocomplete="off" placeholder="e.g. 3-5">
  </div>
  <p class="field-note" id="every-note" hidden>You'll get one PDF for each page, all together in one ZIP file to download.</p>
  <p class="form-error" id="range-error" role="alert" hidden></p>
  <button type="button" class="btn-primary" id="btn-run">Split PDF</button>
  ${BIG_NOTE}
</section>
${result('<span id="download-label">Download PDF</span>')}

${PRIVATE_NOTE}`,

  content: `
<h2>How to split a PDF</h2>
<ol>
  <li>Drop a PDF on the box, or tap <strong>Choose PDF</strong>. You'll see its name, how many pages it has and its size.</li>
  <li>Pick <strong>Extract pages</strong> to take out one page or one run of pages as a new PDF. Type a single page, like <em>7</em>, or a range, like <em>3-5</em>.</li>
  <li>Or pick <strong>Split every page</strong> to turn each page into its own PDF. They come together in one ZIP file, so it's a single download instead of dozens.</li>
  <li>Tap <strong>Split PDF</strong>, check the result, then tap <strong>Download</strong>. The new file is named after the original, like <em>report-pages-3-5.pdf</em>, and your original isn't changed.</li>
</ol>
<p>If you type a page the PDF doesn't have, the page says so, like "That PDF only has 8 pages, so page 12 doesn't exist", instead of making an empty file. To open the ZIP, double-click it on a computer, or tap it in the Files app on an iPhone or Android phone.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>One chapter</strong> out of a long PDF, like a manual or a textbook.</li>
  <li><strong>A single form page</strong> to sign, print or send on its own.</li>
  <li><strong>A scanned stack</strong> of receipts or letters, split into one file per page.</li>
  <li><strong>Just the pages someone needs</strong>, so you don't send them the whole document.</li>
</ul>
<p>Want to put pages from different PDFs together? Split out what you need, then join it with <a href="/pdf-tools/merge-pdf/">Merge PDF</a>.</p>
${PRIVATE_SECTION}`,

  faq: [
    ['How do I extract just one page?', 'Pick Extract pages and type the page number on its own, like 7. You get a one-page PDF with just that page.'],
    ['Can I split every page at once?', 'Yes. Pick Split every page. Each page becomes its own PDF, and they come together in one ZIP file, so you download once instead of once per page.'],
    ['What page numbers do I type?', 'Count from the first page of the file as page 1, even if the page itself has a different number printed on it, like a cover or a page "iv". Type one page, like 7, or one range, like 3-5. The page count shows above, so you can see what\'s there.'],
    ['Will splitting change the quality?', 'No. The pages are copied into the new file as they are, so text and images look exactly the same.'],
    ['Is my PDF uploaded anywhere?', 'No. It stays in your browser. The splitting happens on your device, and nothing is sent to a server or saved.'],
  ],
};
