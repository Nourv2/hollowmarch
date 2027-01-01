/* Keeps the phone from locking itself while the game is open. First choice: the browser's own screen lock.
   Where that is refused (older iPhones, some low-power modes) the website plays a tiny silent clip instead, which has the same effect. */
(function (HM) {
  'use strict';
  let lock = null, asking = false, clip = null, refused = !navigator.wakeLock;
  const want = () => !document.hidden && HM.state && HM.set('awake');
  const ask = async () => { if (!want() || lock || asking || !navigator.wakeLock) return; asking = true; try { const l = await navigator.wakeLock.request('screen'); lock = l; refused = false; if (clip) clip.pause(); l.addEventListener('release', () => { if (lock === l) lock = null; }); if (!want()) l.release(); } catch (e) { refused = true; } asking = false; };
  const play = () => { if (!want() || lock || !refused || !HM.AWAKE_CLIP) return; if (!clip) { clip = document.createElement('video'); clip.setAttribute('playsinline', ''); clip.setAttribute('title', 'Hollowmarch'); clip.src = HM.AWAKE_CLIP; clip.addEventListener('timeupdate', () => { if (clip.currentTime > 4) clip.currentTime = .5; }); } if (clip.paused) clip.play().catch(() => {}); };
  /** called by the settings page and on every return to the game */
  HM.stayAwake = () => { if (want()) { ask(); return; } if (lock) lock.release().catch(() => {}); lock = null; if (clip) clip.pause(); };
  HM.awakeBy = () => lock ? 'lock' : clip && !clip.paused ? 'clip' : '';
  document.addEventListener('visibilitychange', () => HM.stayAwake()); setInterval(() => ask(), 15000); // some browsers let go of it without a word
  for (const k of ['touchend', 'click']) addEventListener(k, () => { ask(); play(); }, { capture: true });
})(globalThis.HM = globalThis.HM || {});
