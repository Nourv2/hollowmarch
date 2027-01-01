/* Which side is played: 'light' (the heroes of Hollowmarch) or 'dark' (the monsters). Read once when the page opens; changing it opens the page again.
   Every file in js/dark replaces part of the data when the dark side is on and does nothing otherwise. */
(function (HM) {
  'use strict';
  let s = globalThis.HM_SIDE || ''; if (!s) try { s = localStorage.getItem('hollowmarch.side') || ''; } catch (e) { /* blocked: the light side */ }
  HM.DARK = s === 'dark'; HM.SIDE = HM.DARK ? 'dark' : 'light';
  HM.switchSide = () => { try { localStorage.setItem('hollowmarch.side', HM.DARK ? 'light' : 'dark'); } catch (e) { return false; } return true; };
})(globalThis.HM = globalThis.HM || {});
