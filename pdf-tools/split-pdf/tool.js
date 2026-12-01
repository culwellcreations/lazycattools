// Split PDF page. File handling is shared in /assets/js/pdf-tools.js.
(function () {
  'use strict';
  const P = window.PdfTools;
  const $ = (id) => document.getElementById(id);
  let src = null, out = null, mode = 'range';

  function stale() { out = null; $('result').hidden = true; }

  P.segmented($('mode'), (v) => {
    mode = v;
    $('range-group').hidden = v !== 'range';
    $('every-note').hidden = v !== 'every';
    P.setError($('range-error'), '');
    stale();
  });

  async function run() {
    if (!src) return;
    const btn = $('btn-run');
    let r = null;
    if (mode === 'range') {
      r = P.parseRange($('range').value, src.count);
      $('range').setAttribute('aria-invalid', String(!!r.error));
      if (r.error) { P.setError($('range-error'), r.error); stale(); $('range').focus(); return; }
    }
    P.setError($('range-error'), '');
    P.busy(btn, true, 'Splitting…');
    await P.frame();
    try {
      if (mode === 'range') {
        const idx = Array.from({ length: r.to - r.from + 1 }, (_, i) => r.from - 1 + i);
        const bytes = await P.save(await P.pick(src.doc, idx));
        out = { bytes, name: P.rangeName(src.file.name, r), type: 'application/pdf' };
        const which = r.from === r.to ? `Page ${r.from}` : `Pages ${r.from}–${r.to}`;
        $('summary').textContent = `${which}: a new PDF with ${P.pages(idx.length)}, ${P.formatBytes(bytes.length)}.`;
        $('download-label').textContent = 'Download PDF';
      } else {
        const parts = [];
        for (let i = 0; i < src.count; i++) {
          parts.push({ name: P.pageFileName(src.file.name, i + 1, src.count), bytes: await P.save(await P.pick(src.doc, [i])) });
          if (i % 20 === 19) await P.frame();
        }
        const bytes = P.zip(parts);
        out = { bytes, name: `${P.base(src.file.name)}-pages.zip`, type: 'application/zip' };
        $('summary').textContent = `${src.count.toLocaleString('en-US')} PDFs, one per page, in a ZIP file of ${P.formatBytes(bytes.length)}.`;
        $('download-label').textContent = 'Download ZIP';
      }
      $('result').hidden = false;
      $('announce').textContent = $('summary').textContent;
      $('result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (e) {
      P.setError($('file-error'), 'This PDF couldn\'t be split. It may be damaged.');
    } finally {
      P.busy(btn, false);
    }
  }

  P.picker({
    zone: $('drop'), input: $('file'), button: $('btn-choose'),
    again: { drop: 'Drop another PDF here', button: 'Choose another PDF' },
    onError: (m) => P.setError($('file-error'), m),
    onFiles: ([f]) => {
      src = f;
      $('file-name').textContent = f.file.name;
      $('file-meta').textContent = `${P.pages(f.count)} · ${P.formatBytes(f.file.size)}`;
      $('file-info').hidden = false;
      $('controls').hidden = false;
      $('range').value = '';
      $('range').placeholder = f.count >= 5 ? 'e.g. 3-5' : f.count > 1 ? `e.g. 1-${f.count}` : 'e.g. 1';
      P.setError($('range-error'), '');
      stale();
      $('announce').textContent = `${f.file.name} opened: ${P.pages(f.count)}.`;
    },
  });
  $('btn-run').addEventListener('click', run);
  $('range').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); run(); } });
  $('range').addEventListener('input', stale);
  $('btn-download').addEventListener('click', () => { if (out) P.download(out.bytes, out.name, out.type); });
})();
