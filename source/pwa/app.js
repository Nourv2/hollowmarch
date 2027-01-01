/* Home-screen version: offline copy, and a new version is switched to only while the title is showing. */
(() => {
  try { navigator.storage?.persist?.(); } catch (e) { /* not offered */ }
  if (!('serviceWorker' in navigator)) return; let had = !!navigator.serviceWorker.controller, done = false;
  const idle = () => window.HM?.UI?.screen === 'title' && !document.querySelector('.sheet, .modal');
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !done) { done = true; location.reload(); } had = true; });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
    setInterval(() => { if (r.waiting && had && idle()) r.waiting.postMessage('use-new-version'); }, 1500);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); });
  }).catch(() => {});
})();
