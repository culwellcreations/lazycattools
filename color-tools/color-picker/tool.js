// Color Picker page. Color maths, copy buttons and the picker are in /assets/js/colors.js.
(function () {
  'use strict';
  const C = window.Colors;
  const $ = (id) => document.getElementById(id);
  const MAX_RECENT = 5;
  let recent = [];

  function show(hex) {
    const rgb = C.hexToRgb(hex);
    $('pk-swatch').style.background = hex;
    $('pk-swatch').setAttribute('aria-label', `Color swatch: ${hex}`);
    $('pk-hex-out').textContent = hex;
    $('pk-rgb-out').textContent = C.rgbText(rgb);
    $('pk-hsl-out').textContent = C.hslText(rgb);
    C.announce($('pk-announce'), `${hex}, ${C.rgbText(rgb)}, ${C.hslText(rgb)}`);
  }

  // The last 5 colors picked, newest first, only while the page is open.
  function remember(hex) {
    recent = [hex, ...recent.filter((h) => h !== hex)].slice(0, MAX_RECENT);
    const list = $('pk-recent');
    list.replaceChildren(...recent.map((h) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ct-recent-btn';
      b.setAttribute('aria-label', `Pick ${h} again`);
      b.innerHTML = `<span class="ct-recent-dot" style="background:${h}"></span><span class="ct-recent-hex">${h}</span>`;
      b.addEventListener('click', () => picker.set(h));
      li.append(b);
      return li;
    }));
    $('pk-recent-empty').hidden = recent.length > 0;
  }

  const picker = C.picker('pk', { hex: '#E8A020', onChange: show, onSettle: remember });
  show(picker.get());
})();
