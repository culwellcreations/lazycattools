// Image Compressor page. File handling is shared in /assets/js/image-tools.js.
(function () {
  'use strict';
  const IT = window.ImageTools;
  const $ = (id) => document.getElementById(id);
  let img = null, out = null;

  const webpOK = IT.canEncode('image/webp');
  const format = IT.segmented($('format'), () => stale());
  if (!webpOK) $('format').querySelector('[data-value="image/webp"]').disabled = true;

  function stale() {
    out = null;
    $('after').hidden = true;
    $('result').hidden = true;
  }

  function onFile(loaded) {
    if (img) URL.revokeObjectURL(img.url);
    img = loaded;
    IT.setError($('file-error'), '');
    IT.showPanel($('before'), { url: img.url, name: img.file.name, width: img.width, height: img.height, bytes: img.file.size, type: img.type });
    // Same format by default; PNG has no quality to turn down, so it goes to WebP (or JPG).
    const keep = img.type === 'image/png' ? (webpOK ? 'image/webp' : 'image/jpeg') : img.type;
    format.set(keep === 'image/webp' && !webpOK ? 'image/jpeg' : keep);
    $('png-note').hidden = img.type !== 'image/png';
    $('webp-note').hidden = webpOK || img.type !== 'image/webp';
    $('controls').hidden = false;
    $('btn-run').disabled = false;
    stale();
  }

  async function run() {
    if (!img) return;
    const type = format.get();
    const btn = $('btn-run');
    IT.busy(btn, true, 'Compressing…');
    try {
      const size = IT.fit(img.width, img.height);
      const canvas = IT.draw(img.source, size.width, size.height, type === 'image/jpeg' ? '#ffffff' : null);
      const blob = await IT.encode(canvas, type, +$('quality').value / 100);
      const ch = IT.change(img.file.size, blob.size);
      const name = IT.outName(img.file.name, 'compressed', type);
      out = { blob, name };
      IT.showPanel($('after'), { url: URL.createObjectURL(blob), name, width: size.width, height: size.height, bytes: blob.size, type });
      const sizes = `${IT.formatBytes(img.file.size)} → ${IT.formatBytes(blob.size)}`;
      if (ch.smaller && ch.pct > 0) {
        $('summary').textContent = `${sizes}, ${ch.text}.${size.scaled ? ` ${IT.LIMIT_NOTE}` : ''}`;
        $('btn-download').hidden = false;
      } else {
        $('summary').textContent = `${sizes}. At this setting the new file isn't smaller, so keep your original. Try a lower quality${type === 'image/webp' || !webpOK ? '' : ' or WebP'}.`;
        $('btn-download').hidden = true;
      }
      $('result').hidden = false;
    } catch (e) {
      IT.setError($('file-error'), e.message);
    } finally {
      IT.busy(btn, false);
    }
  }

  IT.picker({ zone: $('drop'), input: $('file'), button: $('btn-choose'), onFile, onError: (m) => IT.setError($('file-error'), m) });
  $('quality').addEventListener('input', () => { $('quality-out').textContent = $('quality').value; stale(); });
  $('btn-run').addEventListener('click', run);
  $('btn-download').addEventListener('click', () => { if (out) IT.download(out.blob, out.name); });
})();
