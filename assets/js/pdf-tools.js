// Shared file handling for the PDF tools (merge, split, rotate, compress).
// Same pattern as the File & Image tools: the file is read on the device, a new PDF
// is made in memory with pdf-lib (bundled at /assets/vendor/), and it's saved only
// when Download is clicked. Nothing is uploaded, and the original is never touched.
// Pure helpers run in Node tests (module.exports); the rest is browser-only (window.PdfTools).

(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;

  const BAD_FILE = 'That file isn\'t a PDF. Please choose a PDF file.';
  const LOCKED = 'This PDF is password-protected, so it can\'t be edited in your browser. Please remove the password first.';
  const DAMAGED = 'This PDF couldn\'t be read. It may be damaged, or saved in a way this tool can\'t open.';

  // A PDF starts with "%PDF-" (a few junk bytes before it are allowed).
  function isPdf(b) {
    if (!b || b.length < 5) return false;
    const n = Math.min(b.length - 5, 1024);
    for (let i = 0; i <= n; i++) {
      if (b[i] === 0x25 && b[i + 1] === 0x50 && b[i + 2] === 0x44 && b[i + 3] === 0x46 && b[i + 4] === 0x2D) return true;
    }
    return false;
  }

  // Sizes in decimal units (1 MB = 1,000,000 bytes), the way phones, Macs and upload limits count.
  function formatBytes(n) {
    if (n < 1000) return `${n} bytes`;
    if (n < 1e6) { const k = n / 1000; return `${k < 10 ? k.toFixed(1) : Math.round(k)} KB`; }
    const m = n / 1e6;
    return `${m < 10 ? m.toFixed(1) : Math.round(m)} MB`;
  }

  const pages = (n) => `${n.toLocaleString('en-US')} page${n === 1 ? '' : 's'}`;

  // How much smaller, as a whole percent. Never claims a saving that isn't there.
  function saved(before, after) {
    const pct = Math.floor((1 - after / before) * 100);
    return { pct: Math.max(0, pct), smaller: after < before };
  }

  // "Q3 report.pdf" -> "Q3 report"
  const base = (name) => String(name || 'document').replace(/\.pdf$/i, '').replace(/[\\/:*?"<>|]+/g, '-').trim() || 'document';
  const outName = (name, suffix) => `${base(name)}-${suffix}.pdf`;
  const rangeName = (name, r) => outName(name, r.from === r.to ? `page-${r.from}` : `pages-${r.from}-${r.to}`);
  const pageFileName = (name, i, total) => `${base(name)}-page-${String(i).padStart(String(total).length, '0')}.pdf`;

  // "3-5", "3 – 5", "3 to 5", "7" -> { from, to }, or { error } in plain words.
  function parseRange(text, count) {
    const t = String(text || '').trim().toLowerCase().replace(/^pages?\s*/, '');
    if (!t) return { error: 'Type the pages to take out, like 3-5, or one page, like 7.' };
    const m = /^(\d+)\s*(?:(?:-|–|—|to)\s*(\d+))?$/.exec(t);
    if (!m) return { error: 'Type one page, like 7, or one range, like 3-5.' };
    const from = +m[1], to = m[2] === undefined ? from : +m[2];
    if (from < 1 || to < 1) return { error: 'Page numbers start at 1.' };
    if (from > to) return { error: `Put the smaller page number first, like ${to}-${from}.` };
    const over = from > count ? from : to > count ? to : 0;
    if (over) return { error: `That PDF only has ${pages(count)}, so page ${over} doesn't exist.` };
    return { from, to };
  }

  // Page rotation in quarter turns, kept between 0 and 270.
  const turn = (current, delta) => (((current + delta) % 360) + 360) % 360;

  // Move one item of a list up (-1) or down (+1). Returns a new list.
  function move(list, i, dir) {
    const j = i + dir;
    if (j < 0 || j >= list.length) return list.slice();
    const out = list.slice();
    [out[i], out[j]] = [out[j], out[i]];
    return out;
  }

  // Compress settings. Images inside the PDF are made no bigger than `maxSide`
  // pixels on their longest side and saved as JPEG at `quality`.
  const LEVELS = {
    smaller: { maxSide: 1600, quality: 0.6 },
    quality: { maxSide: 2600, quality: 0.82 },
  };
  function fitSide(w, h, maxSide) {
    const s = Math.min(1, maxSide / Math.max(w, h));
    return { width: Math.max(1, Math.round(w * s)), height: Math.max(1, Math.round(h * s)), scaled: s < 1 };
  }

  // ── ZIP (stored, no compression: PDFs are already compressed) ────────────
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }

  function zip(files, when = new Date()) {
    const enc = new TextEncoder();
    const time = ((when.getHours() << 11) | (when.getMinutes() << 5) | (when.getSeconds() >> 1)) & 0xFFFF;
    const date = (((when.getFullYear() - 1980) << 9) | ((when.getMonth() + 1) << 5) | when.getDate()) & 0xFFFF;
    const parts = [], central = [];
    let offset = 0;
    for (const f of files) {
      const name = enc.encode(f.name), data = f.bytes, crc = crc32(data);
      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034B50, true); local.setUint16(4, 20, true); local.setUint16(6, 0x0800, true);
      local.setUint16(8, 0, true); local.setUint16(10, time, true); local.setUint16(12, date, true);
      local.setUint32(14, crc, true); local.setUint32(18, data.length, true); local.setUint32(22, data.length, true);
      local.setUint16(26, name.length, true); local.setUint16(28, 0, true);
      parts.push(new Uint8Array(local.buffer), name, data);
      const cd = new DataView(new ArrayBuffer(46));
      cd.setUint32(0, 0x02014B50, true); cd.setUint16(4, 20, true); cd.setUint16(6, 20, true); cd.setUint16(8, 0x0800, true);
      cd.setUint16(10, 0, true); cd.setUint16(12, time, true); cd.setUint16(14, date, true);
      cd.setUint32(16, crc, true); cd.setUint32(20, data.length, true); cd.setUint32(24, data.length, true);
      cd.setUint16(28, name.length, true); cd.setUint32(42, offset, true);
      central.push(new Uint8Array(cd.buffer), name);
      offset += 30 + name.length + data.length;
    }
    const cdSize = central.reduce((s, p) => s + p.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054B50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    const all = [...parts, ...central, new Uint8Array(end.buffer)];
    const out = new Uint8Array(all.reduce((s, p) => s + p.length, 0));
    let at = 0;
    for (const p of all) { out.set(p, at); at += p.length; }
    return out;
  }

  // ── Open a PDF with pdf-lib (Node tests and the browser) ──────────────────
  function lib() { return root.PDFLib || (isNode ? require('./../vendor/pdf-lib-1.17.1.min.js') : null); }

  // Bytes -> pdf-lib document, or an Error with a plain-words message.
  async function open(bytes) {
    if (!isPdf(bytes)) throw new Error(BAD_FILE);
    let doc;
    try { doc = await lib().PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false }); }
    catch (e) { throw new Error(/encrypt/i.test(e && e.message) ? LOCKED : DAMAGED); }
    if (doc.isEncrypted) throw new Error(LOCKED);
    let count = 0;
    try { count = doc.getPageCount(); doc.getPages(); } catch (e) { count = 0; }
    if (!count) throw new Error(DAMAGED);
    return doc;
  }

  const save = (doc) => doc.save({ useObjectStreams: true, addDefaultPage: false });

  // New PDF made of some pages of a source document, in the order given (0-based).
  async function pick(src, indexes) {
    const out = await lib().PDFDocument.create();
    const copied = await out.copyPages(src, indexes);
    copied.forEach((p) => out.addPage(p));
    return out;
  }

  async function merge(docs) {
    const out = await lib().PDFDocument.create();
    for (const d of docs) {
      const copied = await out.copyPages(d, d.getPageIndices());
      copied.forEach((p) => out.addPage(p));
    }
    return out;
  }

  // Turn the chosen pages (0-based) by delta degrees, on top of any turn they already have.
  function rotate(doc, indexes, delta) {
    const { degrees } = lib();
    for (const i of indexes) {
      const p = doc.getPage(i);
      p.setRotation(degrees(turn(p.getRotation().angle || 0, delta)));
    }
    return doc;
  }

  // "landscape" / "portrait" as the page shows, rotation included.
  function orientation(page) {
    const { width, height } = page.getSize();
    const sideways = (page.getRotation().angle || 0) % 180 !== 0;
    const w = sideways ? height : width, h = sideways ? width : height;
    return w > h ? 'landscape' : w < h ? 'portrait' : 'square';
  }

  const api = {
    BAD_FILE, LOCKED, DAMAGED, LEVELS,
    isPdf, formatBytes, pages, saved, base, outName, rangeName, pageFileName, parseRange, turn, move, fitSide,
    crc32, zip, open, save, pick, merge, rotate, orientation,
  };
  if (isNode) { module.exports = api; return; }

  // ── Browser only ───────────────────────────────────────────────────────────
  const $ = (sel, el = document) => el.querySelector(sel);

  // Read a picked file and open it. Resolves to { file, bytes, doc, count }.
  api.load = async function (file) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const doc = await open(bytes);
    return { file, bytes, doc, count: doc.getPageCount() };
  };

  api.setError = function (el, msg) { el.textContent = msg || ''; el.hidden = !msg; };

  api.download = function (bytes, name, type = 'application/pdf') {
    const url = URL.createObjectURL(new Blob([bytes], { type }));
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };

  // Drop zone + "Choose PDF" button. With multiple, every file is opened in turn;
  // good ones go to onFiles, and each bad one is named in onError.
  api.picker = function ({ zone, input, button, multiple, onFiles, onError, again }) {
    button.addEventListener('click', () => input.click());
    async function take(list) {
      const files = [...(list || [])];
      if (!files.length) return;
      const good = [], bad = [];
      zone.setAttribute('aria-busy', 'true');
      for (const f of multiple ? files : files.slice(0, 1)) {
        try { good.push(await api.load(f)); }
        catch (e) { bad.push(multiple ? `${f.name}: ${e.message}` : e.message); }
      }
      zone.removeAttribute('aria-busy');
      onError(bad.join(' '));
      if (good.length) {
        onFiles(good);
        zone.classList.add('has-file');
        $('.it-drop-text', zone).innerHTML = `<strong>${again.drop}</strong> or`;
        button.textContent = again.button;
      }
      input.value = '';
    }
    input.addEventListener('change', () => take(input.files));
    ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-over'); }));
    ['dragleave', 'dragend'].forEach((ev) => zone.addEventListener(ev, () => zone.classList.remove('is-over')));
    zone.addEventListener('drop', (e) => { e.preventDefault(); zone.classList.remove('is-over'); take(e.dataTransfer.files); });
    window.addEventListener('dragover', (e) => e.preventDefault());
    window.addEventListener('drop', (e) => e.preventDefault());
  };

  api.segmented = function (group, onChange) {
    const btns = [...group.querySelectorAll('button[data-value]')];
    const set = (v) => btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === v)));
    btns.forEach((b) => b.addEventListener('click', () => { set(b.dataset.value); onChange(b.dataset.value); }));
    return { set, get: () => (btns.find((b) => b.getAttribute('aria-pressed') === 'true') || {}).dataset?.value };
  };

  api.busy = function (btn, on, text) {
    if (on) { btn.dataset.label = btn.textContent; btn.textContent = text || 'Working…'; btn.disabled = true; }
    else { btn.textContent = btn.dataset.label || btn.textContent; btn.disabled = false; }
  };

  // Let the "Working…" label paint before heavy work starts.
  // (A hidden tab doesn't paint, so don't wait on a frame for more than a moment.)
  api.frame = () => new Promise((r) => { let done = false; const go = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(() => setTimeout(go, 0)); setTimeout(go, 50); });

  // "report.pdf · 12 pages · 1.4 MB"
  api.describe = (name, count, bytes) => `${pages(count)} · ${formatBytes(bytes)}`;

  root.PdfTools = api;
})(typeof window !== 'undefined' ? window : globalThis);
