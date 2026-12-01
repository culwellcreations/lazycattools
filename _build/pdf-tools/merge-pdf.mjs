import { dropzone, result, BIG_NOTE, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

export default {
  title: 'Merge PDF | Combine PDFs Into One, Free | Lazy Cat Tools',
  description: 'Free PDF merger. Combine multiple PDFs into one file in your browser. No sign-up, nothing uploaded.',
  ogDescription: 'Combine PDFs into one file, in the order you choose. Free, no sign-up, and nothing is uploaded.',
  intro: 'Combine two or more PDFs into one file, in the order you choose. Free forever, no sign-up, and your files never leave your device.',

  tool: `
${dropzone({ multiple: true })}

<section class="input-section pt-controls" id="controls" aria-label="Files to merge" hidden>
  <div class="label-row">
    <span class="it-group-label" id="list-label">Files, merged top to bottom</span>
    <span class="count" id="list-total"></span>
  </div>
  <ol class="pt-list" id="merge-list" aria-labelledby="list-label"></ol>
  <p class="field-note" id="need-more">Add at least one more PDF to merge.</p>
  <button type="button" class="btn-primary" id="btn-run" disabled>Merge PDFs</button>
  ${BIG_NOTE}
</section>
${result('Download merged PDF')}

${PRIVATE_NOTE}`,

  content: `
<h2>How to merge PDFs</h2>
<ol>
  <li>Drop your PDFs on the box, or tap <strong>Choose PDFs</strong> and pick two or more. You can pick several at once, and add more afterwards the same way.</li>
  <li>Each file shows in a list with its name and page count. Use the <strong>up</strong> and <strong>down</strong> arrows to put them in order, and <strong>Remove</strong> to take one out.</li>
  <li>Tap <strong>Merge PDFs</strong>. The files are joined top to bottom, keeping every page of every file in its original order.</li>
  <li>Check the total pages and the file size, then tap <strong>Download merged PDF</strong>. It saves as <em>merged.pdf</em>, and your original files aren't changed.</li>
</ol>
<p>The pages are copied across as they are, so text stays sharp and images aren't squeezed. Bookmarks in the side panel aren't carried over, though, and fillable form fields may stop being fillable. Fill in any forms before you merge.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>Scanned pages.</strong> Your phone or scanner saved one PDF per page; join them into one document.</li>
  <li><strong>Chapters or sections.</strong> Combine separate chapters, handouts or reports into a single file.</li>
  <li><strong>Forms before emailing.</strong> Send one attachment instead of five.</li>
  <li><strong>Etsy pattern instructions.</strong> Put the cover, the pattern and the care sheet into one PDF for buyers to download.</li>
</ul>
<p>Need only some of the pages? Use <a href="/pdf-tools/split-pdf/">Split PDF</a> first. Merged file too big to send? Try <a href="/pdf-tools/compress-pdf/">Compress PDF</a>.</p>
${PRIVATE_SECTION}`,

  faq: [
    ['How many PDFs can I merge?', 'As many as you like, as long as there are at least two. There\'s no set limit. Your device does the work, so a very long list of big files can take a while, especially on a phone.'],
    ['Will the order change?', 'No. The files are merged top to bottom as they\'re listed, and each file\'s pages stay in their own order. Use the up and down arrows to reorder the list before you merge.'],
    ['Will merging change the quality?', 'No. The pages are copied into the new file as they are. Nothing is re-saved or squeezed, so text and images look exactly the same.'],
    ['Is my PDF uploaded anywhere?', 'No. It stays in your browser. The merging happens on your device, and nothing is sent to a server or saved.'],
    ['What if one of my PDFs is password-protected?', 'It can\'t be merged here, because a locked PDF can\'t be opened in the browser without its password. The page tells you which file it is. Remove the password in your PDF reader first, then add it again.'],
  ],
};
