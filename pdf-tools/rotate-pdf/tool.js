// Rotate PDF page. File handling is shared in /assets/js/pdf-tools.js.
// Each run starts again from the original bytes, so pressing Rotate twice
// doesn't stack turns on top of the last result.
(function () {
  'use strict';
  const P = window.PdfTools;
  const $ = (id) => document.getElementById(id);
  const NAMES = { 90: '90° clockwise', '-90': '90° counter-clockwise', 180: '180°' };
  let src = null, out = null, mode = 'all';

  function stale() { out = null; $('result').hidden = true; }
  const picked = () => [...document.querySelectorAll('#page-list input:checked')].map((c) => +c.value);

  function updateCount() {
    const n = picked().length;
    $('pick-count').textContent = `${n} selected`;
    if (n) P.setError($('pick-error'), '');
  }

  function renderPages() {
    const list = $('page-list');
    list.innerHTML = '';
    src.doc.getPages().forEach((p, i) => {
      const li = document.createElement('li');
      const label = document.createElement('label');
      label.className = 'pt-page';
      const box = document.createElement('input');
      box.type = 'checkbox'; box.value = String(i);
      box.addEventListener('change', () => { updateCount(); stale(); });
      const num = document.createElement('span'); num.className = 'pt-page-num'; num.textContent = `Page ${i + 1}`;
      const kind = document.createElement('span'); kind.className = 'pt-page-kind'; kind.textContent = P.orientation(p);
      label.append(box, num, kind);
      li.append(label);
      list.append(li);
    });
    updateCount();
  }

  P.segmented($('mode'), (v) => { mode = v; $('page-pick').hidden = v !== 'some'; P.setError($('pick-error'), ''); stale(); });
  const turn = P.segmented($('turn'), stale);

  $('pick-all').addEventListener('click', () => { document.querySelectorAll('#page-list input').forEach((c) => { c.checked = true; }); updateCount(); stale(); });
  $('pick-none').addEventListener('click', () => { document.querySelectorAll('#page-list input').forEach((c) => { c.checked = false; }); updateCount(); stale(); });

  async function run() {
    if (!src) return;
    const idx = mode === 'all' ? src.doc.getPageIndices() : picked();
    if (!idx.length) { P.setError($('pick-error'), 'Tick at least one page in the list to rotate.'); $('page-list').querySelector('input')?.focus(); return; }
    const delta = +turn.get();
    const btn = $('btn-run');
    P.busy(btn, true, 'Rotating…');
    await P.frame();
    try {
      const doc = P.rotate(await P.open(src.bytes), idx, delta);
      const bytes = await P.save(doc);
      out = { bytes, name: P.outName(src.file.name, 'rotated') };
      const which = mode === 'all' ? `all ${P.pages(idx.length)}` : idx.length === 1 ? `page ${idx[0] + 1}` : `${idx.length} pages (${idx.map((i) => i + 1).join(', ')})`;
      $('summary').textContent = `Turned ${which} ${NAMES[delta]}. New file: ${P.formatBytes(bytes.length)}.`;
      $('result').hidden = false;
      $('announce').textContent = $('summary').textContent;
      $('result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (e) {
      P.setError($('file-error'), 'This PDF couldn\'t be rotated. It may be damaged.');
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
      renderPages();
      P.setError($('pick-error'), '');
      stale();
      $('announce').textContent = `${f.file.name} opened: ${P.pages(f.count)}.`;
    },
  });
  $('btn-run').addEventListener('click', run);
  $('btn-download').addEventListener('click', () => { if (out) P.download(out.bytes, out.name); });
})();
