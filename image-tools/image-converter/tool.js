// Image Converter page. File handling is shared in /assets/js/image-tools.js.
(function () {
  'use strict';
  const IT = window.ImageTools;
  const $ = (id) => document.getElementById(id);
  let img = null, out = null;

  const webpOK = IT.canEncode('image/webp');
  if (!webpOK) $('format').querySelector('[data-value="image/webp"]').disabled = true;
  const format = IT.segmented($('format'), () => { showOptions(); stale(); });

  function showOptions() {
    const t = format.get();
    $('quality-group').hidden = !t || t === 'image/png';
    $('jpg-options').hidden = t !== 'image/jpeg';
    $('btn-run').disabled = !img || !t;
  }

  function stale() { out = null; $('after').hidden = true; $('result').hidden = true; }

  function onFile(loaded) {
    if (img) URL.revokeObjectURL(img.url);
    img = loaded;
    IT.setError($('file-error'), '');
    IT.showPanel($('before'), { url: img.url, name: img.file.name, width: img.width, height: img.height, bytes: img.file.size, type: img.type });
    // Start on a format that isn't the one it already is.
    const pick = { 'image/png': 'image/jpeg', 'image/jpeg': webpOK ? 'image/webp' : 'image/png', 'image/webp': 'image/jpeg' }[img.type];
    format.set(pick);
    $('webp-note').hidden = webpOK;
    $('controls').hidden = false;
    showOptions();
    stale();
  }

  async function run() {
    const type = format.get();
    if (!img || !type) return;
    const btn = $('btn-run');
    IT.busy(btn, true, 'Converting…');
    try {
      const size = IT.fit(img.width, img.height);
      const canvas = IT.draw(img.source, size.width, size.height, type === 'image/jpeg' ? $('bg').value : null);
      const blob = await IT.encode(canvas, type, +$('quality').value / 100);
      const name = IT.outName(img.file.name, 'converted', type);
      out = { blob, name };
      IT.showPanel($('after'), { url: URL.createObjectURL(blob), name, width: size.width, height: size.height, bytes: blob.size, type });
      const ch = IT.change(img.file.size, blob.size);
      $('summary').textContent = `${IT.LABEL[img.type]} ${IT.formatBytes(img.file.size)} → ${IT.LABEL[type]} ${IT.formatBytes(blob.size)}, ${ch.text}.${size.scaled ? ` ${IT.LIMIT_NOTE}` : ''}`;
      $('result').hidden = false;
    } catch (e) {
      IT.setError($('file-error'), e.message);
    } finally {
      IT.busy(btn, false);
    }
  }

  IT.picker({ zone: $('drop'), input: $('file'), button: $('btn-choose'), onFile, onError: (m) => IT.setError($('file-error'), m) });
  $('quality').addEventListener('input', () => { $('quality-out').textContent = $('quality').value; stale(); });
  $('bg').addEventListener('input', stale);
  $('bg-reset').addEventListener('click', () => { $('bg').value = '#ffffff'; stale(); });
  $('btn-run').addEventListener('click', run);
  $('btn-download').addEventListener('click', () => { if (out) IT.download(out.blob, out.name); });
})();
