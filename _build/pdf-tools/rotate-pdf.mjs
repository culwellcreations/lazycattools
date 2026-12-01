import { dropzone, fileCard, result, segmented, BIG_NOTE, PRIVATE_NOTE, PRIVATE_SECTION } from './shared.mjs';

export default {
  title: 'Rotate PDF | Fix Sideways PDF Pages, Free | Lazy Cat Tools',
  description: 'Free PDF rotator. Rotate PDF pages 90 or 180 degrees in your browser. No sign-up, nothing uploaded.',
  ogDescription: 'Turn sideways or upside-down PDF pages the right way up, all at once or one by one. Free, no sign-up, nothing uploaded.',
  intro: 'Turn sideways or upside-down pages the right way up, either every page at once or just the ones you pick. Free forever, no sign-up, and your PDF never leaves your device.',

  tool: `
${dropzone()}
${fileCard()}

<section class="input-section pt-controls" id="controls" aria-label="Rotate settings" hidden>
${segmented('mode', 'Which pages?', [['all', 'All pages', true], ['some', 'Pick pages']])}
  <fieldset class="pt-pages" id="page-pick" hidden>
    <legend class="it-group-label">Pages to rotate</legend>
    <div class="pt-page-tools">
      <button type="button" class="btn-text" id="pick-all">Select all</button>
      <button type="button" class="btn-text" id="pick-none">Clear</button>
      <span class="count" id="pick-count" aria-live="polite">0 selected</span>
    </div>
    <ul class="pt-page-list" id="page-list"></ul>
  </fieldset>
${segmented('turn', 'Rotate by', [['90', '90° clockwise', true], ['-90', '90° counter-clockwise'], ['180', '180°']])}
  <p class="form-error" id="pick-error" role="alert" hidden></p>
  <button type="button" class="btn-primary" id="btn-run">Rotate PDF</button>
  ${BIG_NOTE}
</section>
${result('Download rotated PDF')}

${PRIVATE_NOTE}`,

  content: `
<h2>How to rotate a PDF</h2>
<ol>
  <li>Drop a PDF on the box, or tap <strong>Choose PDF</strong>. You'll see its name, page count and size.</li>
  <li>Pick <strong>All pages</strong> to turn the whole document, or <strong>Pick pages</strong> to choose from a numbered list of the pages. The list says whether each page is portrait or landscape right now, which helps you spot the sideways ones.</li>
  <li>Choose <strong>90° clockwise</strong>, <strong>90° counter-clockwise</strong> or <strong>180°</strong>, and tap <strong>Rotate PDF</strong>.</li>
  <li>Check the result, then tap <strong>Download rotated PDF</strong>. Your original file isn't changed.</li>
</ol>
<p>Clockwise is the way a clock's hands go: the top of the page turns to the right. If a page is lying on its left side, turn it 90° clockwise. If it's upside down, turn it 180°. A page that was already turned in the PDF is turned again from where it is now.</p>
<p>The rotation is saved in the file itself, not just in this page's view, so the PDF opens the right way up in any PDF reader, on any device, and prints that way too.</p>

<h2>Ways to use it</h2>
<ul>
  <li><strong>A scanned document that came out sideways</strong>, all the pages at once.</li>
  <li><strong>One upside-down page</strong> in the middle of a scan, turned 180°.</li>
  <li><strong>A phone-scanned PDF</strong> straightened before you print it or email it.</li>
  <li><strong>A sideways receipt or manual</strong> for a Marketplace listing, so buyers can read it without tilting their heads.</li>
</ul>
<p>Only need the fixed pages? Take them out with <a href="/pdf-tools/split-pdf/">Split PDF</a> afterwards.</p>
${PRIVATE_SECTION}`,

  faq: [
    ['Can I rotate just one page?', 'Yes. Pick Pick pages, tick the page you want in the list, choose a rotation and tap Rotate PDF. Every other page stays as it was.'],
    ['Which way is 90° clockwise?', 'The way a clock\'s hands go: the top of the page turns to the right. A page lying on its left side needs 90° clockwise; one lying on its right side needs 90° counter-clockwise.'],
    ['Will rotating change the quality?', 'No. Rotating only changes which way up each page is shown. The text and images inside aren\'t touched or re-saved.'],
    ['Does the rotation stick when I open it elsewhere?', 'Yes. The rotation is saved in the file, so the PDF opens turned the right way in any reader, on a phone or a computer, and prints that way too.'],
    ['Is my PDF uploaded anywhere?', 'No. It stays in your browser. The rotating happens on your device, and nothing is sent to a server or saved.'],
  ],
};
