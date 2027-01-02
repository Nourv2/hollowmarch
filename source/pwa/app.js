/* Home-screen version: offline copy, and a new version is switched to only while the first screen or the title is showing. */
(() => {
  fetch('awake.mp4').then(r => r.ok && r.blob()).then(b => { if (b && window.HM) HM.AWAKE_CLIP = URL.createObjectURL(b); }).catch(() => {});
  try { navigator.storage?.persist?.(); } catch (e) { /* not offered */ }
  if (!('serviceWorker' in navigator)) return; let had = !!navigator.serviceWorker.controller, done = false;
  const idle = () => window.HM?.atMenu?.() || window.HM?.UI?.screen === 'title' && !document.querySelector('.sheet, .modal');
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !done) { done = true; location.reload(); } had = true; });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
    if (!r) return; let told = false, last = Date.now(); const look = () => { last = Date.now(); return r.update().catch(() => {}); };
    setInterval(() => {
      if (!document.hidden && !r.waiting && !r.installing && (window.HM?.UI?.screen === 'title' || window.HM?.atMenu?.()) && Date.now() - last > 30000) look();
      if (!r.waiting || !had) return; if (idle()) r.waiting.postMessage('use-new-version'); else if (!told && window.HM?.UI?.screen === 'map') { told = true; HM.UI.toast('Update ready. Go to the title to get it.'); }
    }, 500);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); });
    /** the button in Settings: looks for a new version and switches to it at once. The save is written first. Answers 'new', 'none' or 'offline' */
    HM.checkUpdate = async () => {
      try { await r.update(); } catch (e) { return 'offline'; } const w = r.waiting || r.installing; if (!w) return 'none';
      if (w.state !== 'installed') await new Promise(ok => { w.addEventListener('statechange', ok, { once: true }); setTimeout(ok, 30000); }); HM.UI.save(); (r.waiting || w).postMessage('use-new-version'); return 'new';
    };
  }).catch(() => {});
})();
