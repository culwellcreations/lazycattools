// Shared file handling for the File & Image tools (compressor, resizer, converter, cropper).
// Everything happens on the device: the file is read, drawn to a canvas, and a new
// file is made from the canvas. Nothing is uploaded, and the original is never touched.
// Pure helpers run in Node tests (module.exports); the rest is browser-only (window.ImageTools).

(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;

  const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
  const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
  const LABEL = { 'image/jpeg': 'JPG', 'image/png': 'PNG', 'image/webp': 'WebP' };
  const BAD_FILE = "That file isn't a JPG, PNG, or WebP image. Please choose one of those.";

  // Real file type from the first bytes, so a renamed file can't fool it.
  function sniff(b) {
    if (!b || b.length < 12) return null;
    if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'image/jpeg';
    if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return 'image/png';
    if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
        b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp';
    return null;
  }

  // Sizes in decimal units (1 MB = 1,000,000 bytes), the way phones, Macs and upload limits count.
  function formatBytes(n) {
    if (n < 1000) return `${n} bytes`;
    if (n < 1e6) { const k = n / 1000; return `${k < 10 ? k.toFixed(1) : Math.round(k)} KB`; }
    const m = n / 1e6;
    return `${m < 10 ? m.toFixed(1) : Math.round(m)} MB`;
  }

  // "84% smaller", "12% larger", "about the same size"
  function change(before, after) {
    const pct = Math.round((1 - after / before) * 100);
    if (pct > 0) return { pct, text: `${pct}% smaller`, smaller: true };
    if (pct < 0) return { pct, text: `${-pct}% larger`, smaller: false };
    return { pct: 0, text: 'about the same size', smaller: after < before };
  }

  // "beach.jpg" + "compressed" + "image/webp" -> "beach-compressed.webp"
  function outName(name, suffix, type) {
    const base = String(name || 'image').replace(/\.[^./\\]+$/, '').replace(/[\\/:*?"<>|]+/g, '-') || 'image';
    return `${base}-${suffix}.${EXT[type]}`;
  }

  // Keep the shape: the other side for a given width or height.
  const heightFor = (w, h, newW) => Math.max(1, Math.round((newW * h) / w));
  const widthFor = (w, h, newH) => Math.max(1, Math.round((newH * w) / h));

  // Resizer presets. Each keeps the photo's shape.
  //   short: shortest side becomes px   long: longest side becomes px   width: width becomes px
  function preset(w, h, p) {
    let scale;
    if (p.mode === 'short') scale = p.px / Math.min(w, h);
    else if (p.mode === 'long') scale = p.px / Math.max(w, h);
    else scale = p.px / w;
    return { width: Math.max(1, Math.round(w * scale)), height: Math.max(1, Math.round(h * scale)) };
  }
  const byPercent = (w, h, pct) => ({ width: Math.max(1, Math.round((w * pct) / 100)), height: Math.max(1, Math.round((h * pct) / 100)) });

  // Safari on iPhone and iPad can't draw a canvas bigger than this many pixels
  // (4096 × 4096). Other browsers allow far more.
  const IOS_MAX_PIXELS = 16777216;

  // Largest same-shape size within `max` pixels: { width, height, scaled }.
  function fitPixels(w, h, max) {
    if (w * h <= max) return { width: w, height: h, scaled: false };
    const k = Math.sqrt(max / (w * h));
    let width = Math.floor(w * k), height = Math.floor(h * k);
    while (width * height > max) { width--; height = Math.floor((width * h) / w); }
    return { width, height, scaled: true };
  }

  const api = { TYPES, EXT, LABEL, BAD_FILE, IOS_MAX_PIXELS, sniff, formatBytes, change, outName, heightFor, widthFor, preset, byPercent, fitPixels };
  if (isNode) { module.exports = api; return; }

  // ─── Browser ───────────────────────────────────────────────────────────────

  const R = root.Rand;
  const $ = (sel, scope) => (scope || document).querySelector(sel);

  // Which formats this browser can save. Safari before 17 can't save WebP.
  const encodable = {};
  api.canEncode = function (type) {
    if (!(type in encodable)) {
      const c = document.createElement('canvas');
      c.width = c.height = 1;
      encodable[type] = c.toDataURL(type).startsWith(`data:${type}`);
    }
    return encodable[type];
  };

  // iPhone and iPad (iPads report themselves as Macs with touch).
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  api.maxPixels = isIOS ? IOS_MAX_PIXELS : Infinity;
  api.fit = (w, h) => fitPixels(w, h, api.maxPixels);
  api.LIMIT_NOTE = "Safari on iPhone and iPad can only work with about 16 megapixels at once, so this photo was made smaller to fit.";

  // Read and check a File. Resolves { file, type, source, width, height, url } or rejects with a message.
  api.load = async function (file) {
    if (!file) throw new Error(BAD_FILE);
    const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    const type = sniff(head);
    if (!type) throw new Error(BAD_FILE);
    const url = URL.createObjectURL(file);
    let source;
    try {
      source = await new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('bad'));
        img.src = url;
      });
    } catch (e) {
      URL.revokeObjectURL(url);
      throw new Error("That image couldn't be opened. It may be damaged. Try another one.");
    }
    // naturalWidth/Height already follow the photo's rotation tag, like the preview does.
    return { file, type, source, width: source.naturalWidth, height: source.naturalHeight, url };
  };

  // Draw `source` (image or canvas) at w × h. Big reductions are done in halves,
  // which keeps fine detail from turning jagged.
  api.draw = function (source, w, h, background) {
    let src = source;
    let sw = source.naturalWidth || source.width, sh = source.naturalHeight || source.height;
    while (sw / 2 >= w && sh / 2 >= h) {
      const half = document.createElement('canvas');
      half.width = Math.round(sw / 2); half.height = Math.round(sh / 2);
      const hc = half.getContext('2d');
      hc.imageSmoothingQuality = 'high';
      hc.drawImage(src, 0, 0, half.width, half.height);
      src = half; sw = half.width; sh = half.height;
    }
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    if (background) { ctx.fillStyle = background; ctx.fillRect(0, 0, w, h); }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(src, 0, 0, w, h);
    return c;
  };

  // Canvas -> Blob of the given type. Rejects with a plain message if the browser can't.
  api.encode = function (canvas, type, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) reject(new Error('Your browser ran out of memory making the new file. Try a smaller image.'));
        else if (blob.type !== type) reject(new Error(`Your browser can't save ${LABEL[type]} files. Pick another format.`));
        else resolve(blob);
      }, type, type === 'image/png' ? undefined : quality);
    });
  };

  // Save a Blob. Only ever called from a click on a Download button.
  api.download = function (blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };

  api.describe = (w, h, bytes, type) => `${w.toLocaleString()} × ${h.toLocaleString()} · ${formatBytes(bytes)} · ${LABEL[type]}`;

  // Fill one of the before/after panels made by the page builder.
  api.showPanel = function (panel, { url, name, width, height, bytes, type }) {
    // The <img> is made here, so the page never ships an empty one.
    let img = $('img', panel);
    if (!img) { img = document.createElement('img'); $('.it-frame', panel).appendChild(img); }
    else if (img.src.startsWith('blob:') && img.src !== url && panel.id !== 'before') URL.revokeObjectURL(img.src);
    img.src = url;
    img.alt = `${name}, ${width} by ${height} pixels`;
    $('.it-name', panel).textContent = name;
    $('.it-meta', panel).textContent = api.describe(width, height, bytes, type);
    panel.hidden = false;
  };

  api.setError = function (el, msg) { el.textContent = msg || ''; el.hidden = !msg; };

  // Drop zone + a real "Choose image" button that opens the hidden file input. Calls onFile(loaded) or onError(message).
  api.picker = function ({ zone, input, button, onFile, onError }) {
    button.addEventListener('click', () => input.click());
    async function take(files) {
      const f = files && files[0];
      if (!f) return;
      try {
        onFile(await api.load(f));
        zone.classList.add('has-file');
        $('.it-drop-text', zone).innerHTML = '<strong>Drop another image here</strong> or';
        button.textContent = 'Choose another image';
      } catch (e) { onError(e.message || BAD_FILE); }
      input.value = '';
    }
    input.addEventListener('change', () => take(input.files));
    ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-over'); }));
    ['dragleave', 'dragend'].forEach((ev) => zone.addEventListener(ev, () => zone.classList.remove('is-over')));
    zone.addEventListener('drop', (e) => { e.preventDefault(); zone.classList.remove('is-over'); take(e.dataTransfer.files); });
    // A file dropped beside the zone shouldn't make the browser leave the page.
    window.addEventListener('dragover', (e) => e.preventDefault());
    window.addEventListener('drop', (e) => e.preventDefault());
  };

  // A segmented button group: [data-value] buttons, one pressed.
  api.segmented = function (group, onChange) {
    const btns = [...group.querySelectorAll('button[data-value]')];
    const set = (v) => btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === v)));
    btns.forEach((b) => b.addEventListener('click', () => { if (b.disabled) return; set(b.dataset.value); onChange(b.dataset.value); }));
    return { set, get: () => (btns.find((b) => b.getAttribute('aria-pressed') === 'true') || {}).dataset?.value };
  };

  api.busy = function (btn, on, text) {
    if (on) { btn.dataset.label = btn.textContent; btn.textContent = text || 'Working…'; btn.disabled = true; }
    else { btn.textContent = btn.dataset.label || btn.textContent; btn.disabled = false; }
  };

  api.toast = (m) => R.toast(m);
  root.ImageTools = api;
})(typeof window !== 'undefined' ? window : globalThis);
