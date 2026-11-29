// Image Cropper. Crop-box math first (also used by the Node test), then the page.
// The box is kept in image pixels: { x, y, w, h }. `ratio` is width / height, or null for Free.
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;

  const MIN = 16; // smallest crop side, in image pixels
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  // Starting box: 80% of the image for Free, else the biggest box of that shape at 90%.
  function initBox(W, H, ratio) {
    let w, h;
    if (!ratio) { w = W * 0.8; h = H * 0.8; }
    else { w = Math.min(W, H * ratio) * 0.9; h = w / ratio; }
    return { x: (W - w) / 2, y: (H - h) / 2, w, h };
  }

  function moveBox(b, dx, dy, W, H) {
    return { x: clamp(b.x + dx, 0, W - b.w), y: clamp(b.y + dy, 0, H - b.h), w: b.w, h: b.h };
  }

  // Drag a handle (n, s, e, w, ne, nw, se, sw) by dx, dy.
  function resizeBox(b, handle, dx, dy, W, H, ratio) {
    const x1 = b.x + b.w, y1 = b.y + b.h;
    const E = handle.includes('e'), Wst = handle.includes('w'), N = handle.includes('n'), S = handle.includes('s');
    if (!ratio) {
      let nx0 = b.x, ny0 = b.y, nx1 = x1, ny1 = y1;
      if (Wst) nx0 = clamp(b.x + dx, 0, x1 - MIN);
      if (E) nx1 = clamp(x1 + dx, b.x + MIN, W);
      if (N) ny0 = clamp(b.y + dy, 0, y1 - MIN);
      if (S) ny1 = clamp(y1 + dy, b.y + MIN, H);
      return { x: nx0, y: ny0, w: nx1 - nx0, h: ny1 - ny0 };
    }
    const minW = Math.max(MIN, MIN * ratio);
    if ((E || Wst) && (N || S)) {
      // Corner: the opposite corner stays put.
      const ax = E ? b.x : x1, ay = S ? b.y : y1;
      const w = E ? b.w + dx : b.w - dx, h = S ? b.h + dy : b.h - dy;
      let nw = Math.max(w, h * ratio);
      nw = clamp(nw, minW, Math.min(E ? W - ax : ax, (S ? H - ay : ay) * ratio));
      const nh = nw / ratio;
      return { x: E ? ax : ax - nw, y: S ? ay : ay - nh, w: nw, h: nh };
    }
    if (E || Wst) {
      // Side edge: the opposite edge stays put, height follows, centred.
      const ax = E ? b.x : x1, cy = b.y + b.h / 2;
      let nw = E ? b.w + dx : b.w - dx;
      nw = clamp(nw, minW, Math.min(E ? W - ax : ax, 2 * Math.min(cy, H - cy) * ratio));
      const nh = nw / ratio;
      return { x: E ? ax : ax - nw, y: cy - nh / 2, w: nw, h: nh };
    }
    // Top or bottom edge: width follows, centred.
    const ay = S ? b.y : y1, cx = b.x + b.w / 2;
    let nh = S ? b.h + dy : b.h - dy;
    nh = clamp(nh, minW / ratio, Math.min(S ? H - ay : ay, (2 * Math.min(cx, W - cx)) / ratio));
    const nw = nh * ratio;
    return { x: cx - nw / 2, y: S ? ay : ay - nh, w: nw, h: nh };
  }

  // Switch shape, keeping the centre and fitting inside the old box where possible.
  function setRatio(b, ratio, W, H) {
    if (!ratio) return b;
    let w = Math.min(b.w, b.h * ratio), h = w / ratio;
    if (w < Math.max(MIN, MIN * ratio)) return initBox(W, H, ratio);
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    return { x: clamp(cx - w / 2, 0, W - w), y: clamp(cy - h / 2, 0, H - h), w, h };
  }

  // Whole pixels for the output, never outside the image.
  function pixels(b, W, H) {
    const x = clamp(Math.round(b.x), 0, W - 1), y = clamp(Math.round(b.y), 0, H - 1);
    return { x, y, w: clamp(Math.round(b.w), 1, W - x), h: clamp(Math.round(b.h), 1, H - y) };
  }

  const logic = { MIN, initBox, moveBox, resizeBox, setRatio, pixels };
  if (isNode) { module.exports = logic; return; }

  // ─── Page ──────────────────────────────────────────────────────────────────
  const IT = root.ImageTools;
  const $ = (id) => document.getElementById(id);
  const RATIOS = { free: null, '1:1': 1, '4:3': 4 / 3, '16:9': 16 / 9, '3:2': 3 / 2 };
  let img = null, work = null, box = null, ratio = null, out = null, scaled = false;
  let announceTimer = 0;

  const stage = $('stage'), canvas = $('work'), boxEl = $('crop-box');

  function stale() { out = null; $('after').hidden = true; $('result').hidden = true; }

  function paint() {
    const W = work.width, H = work.height;
    const pos = {
      left: `${(box.x / W) * 100}%`, top: `${(box.y / H) * 100}%`,
      width: `${(box.w / W) * 100}%`, height: `${(box.h / H) * 100}%`,
    };
    Object.assign(boxEl.style, pos);
    Object.assign($('crop-shade').style, pos);
    const p = pixels(box, W, H);
    $('crop-size').textContent = `Crop: ${p.w.toLocaleString()} × ${p.h.toLocaleString()}`;
    boxEl.setAttribute('aria-label', `Crop box, ${p.w} by ${p.h} pixels. Arrow keys move it; Shift and arrow keys resize it.`);
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => { $('announce').textContent = `Crop ${p.w} by ${p.h} pixels.`; }, 700);
  }

  // Draw the working copy (rotated by `turns` quarter turns clockwise from the last one).
  function setWork(source, turns) {
    const sw = source.naturalWidth || source.width, sh = source.naturalHeight || source.height;
    const size = turns ? { width: sw, height: sh, scaled: false } : IT.fit(sw, sh);
    if (size.scaled) scaled = true;
    const swap = turns % 2 !== 0;
    const c = document.createElement('canvas');
    c.width = swap ? size.height : size.width;
    c.height = swap ? size.width : size.height;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.translate(c.width / 2, c.height / 2);
    ctx.rotate((turns * Math.PI) / 2);
    ctx.drawImage(source, -size.width / 2, -size.height / 2, size.width, size.height);
    work = c;
    canvas.width = c.width; canvas.height = c.height;
    canvas.getContext('2d').drawImage(c, 0, 0);
    box = initBox(c.width, c.height, ratio);
    $('rotated').textContent = '';
    paint();
    stale();
  }

  function onFile(loaded) {
    if (img) URL.revokeObjectURL(img.url);
    img = loaded;
    scaled = false;
    IT.setError($('file-error'), '');
    IT.showPanel($('before'), { url: img.url, name: img.file.name, width: img.width, height: img.height, bytes: img.file.size, type: img.type });
    $('editor').hidden = false;
    $('webp-note').hidden = img.type !== 'image/webp' || IT.canEncode('image/webp');
    setWork(img.source, 0);
  }

  const seg = IT.segmented($('ratio'), (v) => {
    ratio = RATIOS[v];
    if (work) { box = setRatio(box, ratio, work.width, work.height); paint(); stale(); }
  });

  function rotate(turns) {
    if (!work) return;
    const prev = work;
    setWork(prev, turns);
    $('rotated').textContent = `Rotated ${turns > 0 ? 'right' : 'left'}. Now ${work.width} × ${work.height}.`;
  }

  // Dragging the box or a handle.
  let drag = null;
  stage.addEventListener('pointerdown', (e) => {
    const handle = e.target.dataset && e.target.dataset.handle;
    if (!work || (!handle && e.target !== boxEl)) return;
    e.preventDefault();
    const k = work.width / canvas.getBoundingClientRect().width;
    drag = { id: e.pointerId, handle: handle || 'move', sx: e.clientX, sy: e.clientY, start: { ...box }, k };
    stage.setPointerCapture(e.pointerId);
    boxEl.focus({ preventScroll: true });
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = (e.clientX - drag.sx) * drag.k, dy = (e.clientY - drag.sy) * drag.k;
    box = drag.handle === 'move'
      ? moveBox(drag.start, dx, dy, work.width, work.height)
      : resizeBox(drag.start, drag.handle, dx, dy, work.width, work.height, ratio);
    paint();
  });
  const endDrag = (e) => { if (drag && e.pointerId === drag.id) { drag = null; stale(); } };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  boxEl.addEventListener('keydown', (e) => {
    const step = Math.max(1, Math.round(Math.max(work.width, work.height) / 100));
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d || !work) return;
    e.preventDefault();
    box = e.shiftKey ? resizeBox(box, 'se', d[0], d[1], work.width, work.height, ratio) : moveBox(box, d[0], d[1], work.width, work.height);
    paint();
    stale();
  });

  async function run() {
    if (!work) return;
    const type = img.type === 'image/webp' && !IT.canEncode('image/webp') ? 'image/png' : img.type;
    const p = pixels(box, work.width, work.height);
    const btn = $('btn-run');
    IT.busy(btn, true, 'Cropping…');
    try {
      const c = document.createElement('canvas');
      c.width = p.w; c.height = p.h;
      c.getContext('2d').drawImage(work, p.x, p.y, p.w, p.h, 0, 0, p.w, p.h);
      const blob = await IT.encode(c, type, 0.92);
      const name = IT.outName(img.file.name, 'cropped', type);
      out = { blob, name };
      IT.showPanel($('after'), { url: URL.createObjectURL(blob), name, width: p.w, height: p.h, bytes: blob.size, type });
      $('summary').textContent = `Cropped to ${p.w.toLocaleString()} × ${p.h.toLocaleString()} pixels, ${IT.formatBytes(blob.size)}.${scaled ? ` ${IT.LIMIT_NOTE}` : ''}`;
      $('result').hidden = false;
    } catch (e) {
      IT.setError($('file-error'), e.message);
    } finally {
      IT.busy(btn, false);
    }
  }

  IT.picker({ zone: $('drop'), input: $('file'), button: $('btn-choose'), onFile, onError: (m) => IT.setError($('file-error'), m) });
  $('rotate-left').addEventListener('click', () => rotate(-1));
  $('rotate-right').addEventListener('click', () => rotate(1));
  $('btn-run').addEventListener('click', run);
  $('btn-download').addEventListener('click', () => { if (out) IT.download(out.blob, out.name); });
  window.addEventListener('resize', () => { if (work) paint(); });
  void seg;
})(typeof window !== 'undefined' ? window : globalThis);
