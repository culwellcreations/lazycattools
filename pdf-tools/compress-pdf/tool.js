// Compress PDF page. File handling is shared in /assets/js/pdf-tools.js.
//
// How it works: every picture inside the PDF (an image XObject) that the browser can
// decode safely is drawn to a canvas, made no bigger than the chosen size, and saved
// again as JPEG. It's only swapped in if it comes out clearly smaller. Text, fonts,
// drawings and the page structure are never touched. The file is then saved with
// compressed object streams and opened again to check it before it's offered.
//
// Pictures left alone, so nothing comes out wrong: CMYK and other unusual colour
// spaces, masks and soft masks (transparency), images with a Decode array or
// DecodeParms, anything that isn't 8 bits per channel, and JPEG 2000.
(function () {
  'use strict';
  const P = window.PdfTools;
  const $ = (id) => document.getElementById(id);
  const NOTES = {
    smaller: 'Smaller file: photos and scans are made smaller and saved at a lower quality. Best for email and upload limits. Text stays sharp either way.',
    quality: 'Keep quality: photos and scans keep more detail, so the file shrinks less. Better for printing. Text stays sharp either way.',
  };
  let src = null, out = null, level = 'smaller';

  function stale() { out = null; $('result').hidden = true; }

  P.segmented($('level'), (v) => { level = v; $('level-note').textContent = NOTES[v]; stale(); });

  // ── Reading image streams ──────────────────────────────────────────────────
  function inspect(L, ctx, stream, skip, ref) {
    const { PDFName, PDFArray, PDFNumber } = L;
    const d = stream.dict;
    if (d.get(PDFName.of('Subtype')) !== PDFName.of('Image')) return null;
    if (skip.has(ref.toString())) return null;
    const num = (k) => { const v = d.lookup(PDFName.of(k)); return v instanceof PDFNumber ? v.asNumber() : NaN; };
    const width = num('Width'), height = num('Height'), bpc = num('BitsPerComponent');
    if (!(width > 0 && height > 0) || bpc !== 8) return null;
    if (d.get(PDFName.of('ImageMask')) || d.get(PDFName.of('Decode')) || d.get(PDFName.of('DecodeParms')) || d.get(PDFName.of('Mask'))) return null;

    let filter = d.lookup(PDFName.of('Filter'));
    if (filter instanceof PDFArray) filter = filter.size() === 1 ? filter.lookup(0) : null;
    const kind = filter === PDFName.of('DCTDecode') ? 'jpeg' : filter === PDFName.of('FlateDecode') ? 'flate' : null;
    if (!kind) return null;

    // Colour: plain RGB or grey, or an ICC profile that says 3 or 1 channels.
    let cs = d.lookup(PDFName.of('ColorSpace')), channels = 0;
    if (cs === PDFName.of('DeviceRGB')) channels = 3;
    else if (cs === PDFName.of('DeviceGray')) channels = 1;
    else if (cs instanceof PDFArray && cs.size() === 2 && cs.lookup(0) === PDFName.of('ICCBased')) {
      const icc = cs.lookup(1);
      const n = icc && icc.dict && icc.dict.lookup(PDFName.of('N'));
      channels = n instanceof PDFNumber ? n.asNumber() : 0;
    }
    if (channels !== 3 && channels !== 1) return null;
    if (kind === 'jpeg' && stream.contents.length < 12000) return null;
    return { width, height, channels, kind };
  }

  async function toBitmap(L, stream, info) {
    if (info.kind === 'jpeg') return createImageBitmap(new Blob([stream.contents], { type: 'image/jpeg' }));
    const raw = L.decodePDFRawStream(stream).decode();
    const { width: w, height: h, channels: c } = info;
    if (raw.length < w * h * c) return null;
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let i = 0, j = 0; i < w * h; i++, j += c) {
      const o = i * 4;
      if (c === 3) { rgba[o] = raw[j]; rgba[o + 1] = raw[j + 1]; rgba[o + 2] = raw[j + 2]; }
      else { rgba[o] = rgba[o + 1] = rgba[o + 2] = raw[j]; }
      rgba[o + 3] = 255;
    }
    return createImageBitmap(new ImageData(rgba, w, h));
  }

  function encode(bitmap, size, quality) {
    const c = document.createElement('canvas');
    c.width = size.width; c.height = size.height;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, size.width, size.height);
    g.imageSmoothingQuality = 'high';
    g.drawImage(bitmap, 0, 0, size.width, size.height);
    return new Promise((res, rej) => c.toBlob((b) => (b ? b.arrayBuffer().then((a) => res(new Uint8Array(a))) : rej(new Error('encode'))), 'image/jpeg', quality));
  }

  async function compress(doc, settings, progress) {
    const L = window.PDFLib;
    const { PDFName, PDFRawStream, PDFRef } = L;
    const ctx = doc.context;
    const objects = ctx.enumerateIndirectObjects();

    // Never touch an image that's used as another image's mask.
    const skip = new Set();
    for (const [, o] of objects) {
      if (!(o instanceof PDFRawStream)) continue;
      for (const k of ['SMask', 'Mask']) { const v = o.dict.get(PDFName.of(k)); if (v instanceof PDFRef) skip.add(v.toString()); }
    }

    const images = [];
    for (const [ref, o] of objects) {
      if (!(o instanceof PDFRawStream)) continue;
      let info = null;
      try { info = inspect(L, ctx, o, skip, ref); } catch (e) { info = null; }
      if (info) images.push({ ref, stream: o, info });
    }

    let replaced = 0;
    for (let i = 0; i < images.length; i++) {
      progress(i + 1, images.length);
      const { ref, stream, info } = images[i];
      let bitmap = null;
      try { bitmap = await toBitmap(L, stream, info); } catch (e) { bitmap = null; }
      if (!bitmap) continue;
      const size = P.fitSide(info.width, info.height, settings.maxSide);
      let jpeg;
      try { jpeg = await encode(bitmap, size, settings.quality); } catch (e) { jpeg = null; }
      bitmap.close && bitmap.close();
      if (!jpeg || jpeg.length >= stream.contents.length * 0.95) continue;
      const dict = ctx.obj({ Type: 'XObject', Subtype: 'Image', Width: size.width, Height: size.height, ColorSpace: 'DeviceRGB', BitsPerComponent: 8, Filter: 'DCTDecode' });
      const smask = stream.dict.get(PDFName.of('SMask'));
      if (smask) dict.set(PDFName.of('SMask'), smask);
      const intent = stream.dict.get(PDFName.of('Intent'));
      if (intent) dict.set(PDFName.of('Intent'), intent);
      ctx.assign(ref, PDFRawStream.of(dict, jpeg));
      replaced++;
      if (i % 4 === 3) await P.frame();
    }
    return { found: images.length, replaced };
  }

  // ── Running it ─────────────────────────────────────────────────────────────
  function why(stats) {
    if (!stats.found) return 'It\'s mostly text and drawings, which are already stored compactly, with no photos or scans to shrink.';
    if (!stats.replaced) return 'Its images were already compressed, so re-saving them didn\'t make them any smaller.';
    return 'Its images were already compressed, so there wasn\'t much left to save.';
  }

  async function run() {
    if (!src) return;
    const btn = $('btn-run');
    P.busy(btn, true, 'Compressing…');
    await P.frame();
    try {
      const doc = await P.open(src.bytes);
      const stats = await compress(doc, P.LEVELS[level], (i, n) => { btn.textContent = `Compressing… image ${i} of ${n}`; });
      btn.textContent = 'Saving…';
      await P.frame();
      const bytes = await P.save(doc);
      // Check the new file opens and has every page before offering it.
      const check = await P.open(bytes);
      if (check.getPageCount() !== src.count) throw new Error('page count');

      const before = src.file.size, after = bytes.length, s = P.saved(before, after);
      const note = $('result-note');
      note.hidden = true;
      if (!s.smaller) {
        out = null;
        $('summary').textContent = `No saving: ${P.formatBytes(before)} → ${P.formatBytes(after)}.`;
        note.textContent = `This PDF didn't get any smaller. ${why(stats)} Keep your original file.`;
        note.hidden = false;
        $('btn-download').hidden = true;
      } else {
        out = { bytes, name: P.outName(src.file.name, 'compressed') };
        $('summary').textContent = `${P.formatBytes(before)} → ${P.formatBytes(after)}, ${s.pct ? `${s.pct}% smaller` : 'less than 1% smaller'}.`;
        if (s.pct < 10) {
          note.textContent = `This PDF only shrank by ${s.pct ? `${s.pct}%` : 'less than 1%'}. ${why(stats)}${level === 'quality' && stats.found ? ' Smaller file may save a bit more.' : ''}`;
          note.hidden = false;
        }
        $('btn-download').hidden = false;
      }
      $('result').hidden = false;
      $('announce').textContent = `${$('summary').textContent} ${note.hidden ? '' : note.textContent}`;
      $('result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (e) {
      stale();
      P.setError($('file-error'), 'This PDF couldn\'t be compressed safely, so no file was made. Its structure may be unusual. You can still try Merge PDF or Split PDF on it.');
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
      stale();
      $('announce').textContent = `${f.file.name} opened: ${P.pages(f.count)}, ${P.formatBytes(f.file.size)}.`;
    },
  });
  $('btn-run').addEventListener('click', run);
  $('btn-download').addEventListener('click', () => { if (out) P.download(out.bytes, out.name); });
})();
