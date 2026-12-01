// Merge PDF page. File handling is shared in /assets/js/pdf-tools.js.
(function () {
  'use strict';
  const P = window.PdfTools;
  const $ = (id) => document.getElementById(id);
  let files = [], out = null, nextId = 1;

  function stale() { out = null; $('result').hidden = true; }

  function renderList(focusId, focusSel) {
    const list = $('merge-list');
    list.innerHTML = '';
    files.forEach((f, i) => {
      const li = document.createElement('li');
      li.className = 'pt-item';
      li.dataset.id = f.id;
      const text = document.createElement('div');
      text.className = 'pt-item-text';
      const name = document.createElement('span'); name.className = 'pt-item-name'; name.textContent = f.file.name;
      const meta = document.createElement('span'); meta.className = 'pt-item-meta'; meta.textContent = `${P.pages(f.count)} · ${P.formatBytes(f.file.size)}`;
      text.append(name, meta);
      const btns = document.createElement('div');
      btns.className = 'pt-item-btns';
      const mk = (cls, label, sr, disabled, fn) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = `pt-icon-btn ${cls}`; b.innerHTML = label;
        b.setAttribute('aria-label', `${sr} ${f.file.name}`); b.disabled = disabled;
        b.addEventListener('click', fn);
        return b;
      };
      btns.append(
        mk('pt-up', '<span aria-hidden="true">↑</span>', 'Move up:', i === 0, () => reorder(i, -1, 'pt-up')),
        mk('pt-down', '<span aria-hidden="true">↓</span>', 'Move down:', i === files.length - 1, () => reorder(i, 1, 'pt-down')),
        mk('pt-remove', 'Remove', 'Remove', false, () => remove(i)),
      );
      li.append(text, btns);
      list.append(li);
    });
    const total = files.reduce((s, f) => s + f.count, 0);
    $('list-total').textContent = files.length ? `${files.length} file${files.length === 1 ? '' : 's'} · ${P.pages(total)}` : '';
    $('controls').hidden = !files.length;
    $('need-more').hidden = files.length >= 2;
    $('btn-run').disabled = files.length < 2;
    if (focusId) {
      const li = list.querySelector(`[data-id="${focusId}"]`);
      const b = li && (li.querySelector(`.${focusSel}:not(:disabled)`) || li.querySelector('button:not(:disabled)'));
      if (b) b.focus();
    }
  }

  function reorder(i, dir, sel) {
    const id = files[i].id;
    files = P.move(files, i, dir);
    stale();
    renderList(id, sel);
    $('announce').textContent = `${files.find((f) => f.id === id).file.name} moved to position ${files.findIndex((f) => f.id === id) + 1} of ${files.length}.`;
  }

  function remove(i) {
    const [gone] = files.splice(i, 1);
    stale();
    renderList(files[Math.min(i, files.length - 1)]?.id, 'pt-remove');
    if (!files.length) $('btn-choose').focus();
    $('announce').textContent = `Removed ${gone.file.name}.`;
  }

  async function run() {
    if (files.length < 2) return;
    const btn = $('btn-run');
    P.busy(btn, true, 'Merging…');
    await P.frame();
    try {
      const doc = await P.merge(files.map((f) => f.doc));
      const bytes = await P.save(doc);
      const count = doc.getPageCount();
      out = { bytes, name: 'merged.pdf' };
      $('summary').textContent = `Merged ${files.length} PDFs into one: ${P.pages(count)}, ${P.formatBytes(bytes.length)}.`;
      $('result').hidden = false;
      $('announce').textContent = $('summary').textContent;
      $('result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (e) {
      P.setError($('file-error'), 'Those PDFs couldn\'t be merged. One of them may be damaged. Try removing files one at a time to find it.');
    } finally {
      P.busy(btn, false);
    }
  }

  P.picker({
    zone: $('drop'), input: $('file'), button: $('btn-choose'), multiple: true,
    again: { drop: 'Drop more PDFs here', button: 'Add more PDFs' },
    onError: (m) => P.setError($('file-error'), m),
    onFiles: (loaded) => {
      loaded.forEach((f) => files.push({ ...f, id: nextId++ }));
      stale();
      renderList();
      $('announce').textContent = `Added ${loaded.length} PDF${loaded.length === 1 ? '' : 's'}. ${files.length} in the list.`;
    },
  });
  $('btn-run').addEventListener('click', run);
  $('btn-download').addEventListener('click', () => { if (out) P.download(out.bytes, out.name); });
})();
