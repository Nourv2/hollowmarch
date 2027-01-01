/* Home-screen version: offline copy, and a new version is switched to only while the title is showing. */
(() => {
  fetch('awake.mp4').then(r => r.ok && r.blob()).then(b => { if (b && window.HM) HM.AWAKE_CLIP = URL.createObjectURL(b); }).catch(() => {});
  try { navigator.storage?.persist?.(); } catch (e) { /* not offered */ }
  if (!('serviceWorker' in navigator)) return; let had = !!navigator.serviceWorker.controller, done = false;
  const idle = () => window.HM?.UI?.screen === 'title' && !document.querySelector('.sheet, .modal');
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !done) { done = true; location.reload(); } had = true; });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
    let told = false; setInterval(() => { if (!r.waiting || !had) return; if (idle()) r.waiting.postMessage('use-new-version'); else if (!told && window.HM?.UI?.screen === 'map') { told = true; HM.UI.toast('Update ready. Go to the title to get it.'); } }, 1500);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); });
  }).catch(() => {});
})();
