// Image Resizer page. File handling and the size math are shared in /assets/js/image-tools.js.
(function () {
  'use strict';
  const IT = window.ImageTools;
  const $ = (id) => document.getElementById(id);
  const PRESETS = {
    etsy: { mode: 'short', px: 2000 },
    marketplace: { mode: 'long', px: 1200 },
    profile: { mode: 'long', px: 500 },
    web: { mode: 'width', px: 800 },
  };
  const MAX_SIDE = 20000;
  let img = null, out = null;

  const mode = IT.segmented($('mode'), (v) => {
    $('mode-px').hidden = v !== 'px';
    $('mode-pct').hidden = v !== 'pct';
    update();
  });

  // The size we'd make right now, or null with a reason.
  function target() {
    if (!img) return null;
    if (mode.get() === 'pct') {
      const pct = +$('percent').value;
      if (!(pct >= 1 && pct <= 400)) return { error: 'Pick a percentage from 1 to 400.' };
      return IT.byPercent(img.width, img.height, pct);
    }
    const w = Math.round(+$('width').value), h = Math.round(+$('height').value);
    if (!(w >= 1 && h >= 1)) return { error: 'Enter a width and height of at least 1 pixel.' };
    if (w > MAX_SIDE || h > MAX_SIDE) return { error: `The largest side allowed is ${MAX_SIDE.toLocaleString()} pixels.` };
    return { width: w, height: h };
  }

  function stale() { out = null; $('after').hidden = true; $('result').hidden = true; }

  function update() {
    stale();
    const t = target();
    const err = !t ? '' : t.error || (t.width * t.height > IT.maxPixels ? "That's more pixels than Safari on iPhone and iPad can work with (about 16 megapixels). Pick a smaller size." : '');
    IT.setError($('size-error'), err);
    const ok = t && !err;
    const bigger = ok && (t.width > img.width || t.height > img.height);
    $('upscale').hidden = !bigger;
    if (!bigger) $('upscale-ok').checked = false;
    $('target').textContent = ok ? `New size: ${t.width.toLocaleString()} × ${t.height.toLocaleString()} pixels (original ${img.width.toLocaleString()} × ${img.height.toLocaleString()}).` : '';
    $('btn-run').disabled = !ok || (bigger && !$('upscale-ok').checked);
  }

  function setDims(d) { $('width').value = d.width; $('height').value = d.height; update(); }

  function onFile(loaded) {
    if (img) URL.revokeObjectURL(img.url);
    img = loaded;
    IT.setError($('file-error'), '');
    IT.showPanel($('before'), { url: img.url, name: img.file.name, width: img.width, height: img.height, bytes: img.file.size, type: img.type });
    $('webp-note').hidden = img.type !== 'image/webp' || IT.canEncode('image/webp');
    $('controls').hidden = false;
    setDims({ width: img.width, height: img.height });
  }

  async function run() {
    const t = target();
    if (!t || t.error) return;
    const type = img.type === 'image/webp' && !IT.canEncode('image/webp') ? 'image/png' : img.type;
    const btn = $('btn-run');
    IT.busy(btn, true, 'Resizing…');
    try {
      const canvas = IT.draw(img.source, t.width, t.height, type === 'image/jpeg' ? '#ffffff' : null);
      const blob = await IT.encode(canvas, type, 0.92);
      const name = IT.outName(img.file.name, `${t.width}x${t.height}`, type);
      out = { blob, name };
      IT.showPanel($('after'), { url: URL.createObjectURL(blob), name, width: t.width, height: t.height, bytes: blob.size, type });
      $('summary').textContent = `${img.width.toLocaleString()} × ${img.height.toLocaleString()} → ${t.width.toLocaleString()} × ${t.height.toLocaleString()} pixels. File size ${IT.formatBytes(img.file.size)} → ${IT.formatBytes(blob.size)}.`;
      $('result').hidden = false;
    } catch (e) {
      IT.setError($('file-error'), e.message);
    } finally {
      IT.busy(btn, false);
    }
  }

  // Typing one side fills in the other while the lock is on.
  $('width').addEventListener('input', () => {
    if ($('lock').checked && img && +$('width').value >= 1) $('height').value = IT.heightFor(img.width, img.height, +$('width').value);
    update();
  });
  $('height').addEventListener('input', () => {
    if ($('lock').checked && img && +$('height').value >= 1) $('width').value = IT.widthFor(img.width, img.height, +$('height').value);
    update();
  });
  $('lock').addEventListener('change', () => {
    if ($('lock').checked && img && +$('width').value >= 1) $('height').value = IT.heightFor(img.width, img.height, +$('width').value);
    update();
  });
  document.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => {
    if (!img) return;
    setDims(IT.preset(img.width, img.height, PRESETS[b.dataset.preset]));
  }));
  $('percent').addEventListener('input', update);
  document.querySelectorAll('[data-pct]').forEach((b) => b.addEventListener('click', () => { $('percent').value = b.dataset.pct; update(); }));
  $('upscale-ok').addEventListener('change', () => { $('btn-run').disabled = !$('upscale-ok').checked; });

  IT.picker({ zone: $('drop'), input: $('file'), button: $('btn-choose'), onFile, onError: (m) => IT.setError($('file-error'), m) });
  $('btn-run').addEventListener('click', run);
  $('btn-download').addEventListener('click', () => { if (out) IT.download(out.blob, out.name); });
})();
