/* Start-up: load the save, hand the page its state, show the title. */
(function (HM) {
  'use strict';
  if (HM.DARK) document.documentElement.classList.add('dark-side');
  const start = async data => {
    HM.state = await HM.Save.load(); if (data && data.meta) { HM.state = HM.Save.clean(data); HM.Save.save(HM.state); } // state handed over by a live reload of the page
    HM.UI.mount(document.getElementById('app')); HM.applySettings(); HM.UI.backdrop();
    try { await Promise.race([document.fonts.load('20px "Jersey 10"'), new Promise(r => setTimeout(r, 900))]); } catch (e) { /* fallback fonts are fine */ }
    HM.UI.startLoop(); HM.UI.show('title'); HM.Save.connect(); HM.stayAwake();
  };
  for (const k of ['pointerdown', 'touchend', 'click']) addEventListener(k, () => HM.Sound.unlock(), { capture: true }); addEventListener('contextmenu', e => { if (e.target.tagName === 'CANVAS') e.preventDefault(); });
  // phones: no pinch or double-tap zoom, no rubber band; only lists marked .scroll may scroll
  for (const k of ['gesturestart', 'gesturechange', 'dblclick']) addEventListener(k, e => e.preventDefault(), { passive: false });
  addEventListener('touchmove', e => { if (e.touches.length > 1 || !(e.target.closest && e.target.closest('.scroll, textarea'))) e.preventDefault(); }, { passive: false });
  addEventListener('pagehide', () => { if (HM.state) HM.Save.save(HM.state); }); document.addEventListener('visibilitychange', () => { if (document.hidden && HM.state) HM.Save.save(HM.state); });
  addEventListener('online', () => HM.Save.adopt());
  window.claude?.hot?.snapshot?.(() => HM.state);
  if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
})(globalThis.HM = globalThis.HM || {});
