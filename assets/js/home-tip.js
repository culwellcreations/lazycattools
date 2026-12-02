// "Add to Home Screen" tip, only on tools people come back to (tip calculator,
// timers, unit converter, the main kitchen converters). Phones only: iPhone/iPad
// and Android each get their own steps. Nothing shows on a computer, inside a
// saved home-screen app, or after the visitor closes it once.
(function () {
  'use strict';
  const KEY = 'lct-home-tip-off';
  try { if (localStorage.getItem(KEY)) return; } catch (e) { /* storage blocked: still show */ }
  if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) return;

  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  if (!ios && !android) return;

  const after = document.querySelector('.tool-card, form.converter');
  if (!after) return;

  const tip = document.createElement('aside');
  tip.className = 'home-tip';
  tip.setAttribute('aria-label', 'Save this tool');
  const text = document.createElement('p');
  text.innerHTML = ios
    ? 'Use this often? Save it to your home screen: tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.'
    : 'Use this often? Save it to your home screen: tap the <strong>⋮</strong> menu, then <strong>Add to Home screen</strong>.';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'home-tip-close';
  close.setAttribute('aria-label', 'Close this tip');
  close.textContent = '×';
  close.addEventListener('click', () => {
    try { localStorage.setItem(KEY, '1'); } catch (e) { /* ignore */ }
    tip.remove();
  });
  tip.append(text, close);
  after.after(tip);
})();
