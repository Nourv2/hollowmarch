/* SETTINGS. One line per setting: id, [default, allowed values], and where it is shown. Read with HM.set('id').
   They belong to the device, not to the save: a phone and a tablet can each have their own. */
(function (HM) {
  'use strict';
  const on = [true, false], T = HM.SETTINGS = {
    // play
    speed: [1, [1, 1.5, 2, 3, 4]], autoStart: [false, on], autoNext: [false, on], slowBoss: [false, on], zoom: [1, [0, 1]], pausePhase: [false, on], confirmLeave: [true, on], autoChart: [false, on], left: [false, on], awake: [true, on], tutorial: [false, on],
    // graphics
    gfx: ['full', ['saver', 'balanced', 'full', 'custom']], fps: [60, [30, 60]], particles: [3, [0, 1, 2, 3]], weather: [true, on], fog: [true, on], motes: [true, on], detail: [2, [0, 1, 2]], motionBg: [true, on], light: [true, on], shake: [true, on], flash: [true, on], numbers: ['all', ['all', 'big', 'crits', 'off']], numSize: [1, [.8, 1, 1.3]], callouts: [true, on], icons: [true, on], bars: ['bar', ['bar', 'number', 'none']],
    outline: [false, on], shadows: [true, on], glow: [true, on], crt: [false, on], sight: ['none', ['none', 'green', 'blue']], bright: [100, [80, 90, 100, 115, 130]], dress: ['none', ['none', 'gilded', 'moonlit']],
    // sound
    sound: [true, on], sfx: [70, [20, 40, 70, 100]], music: [false, on], mus: [60, [20, 40, 60, 100]],
    // reading
    text: [0, [0, 1, 2]], contrast: [false, on], still: [false, on], plain: [false, on],
  };
  /** what the three ready-made looks set */
  HM.PRESETS = {
    saver: { fps: 30, particles: 1, weather: false, fog: false, motes: false, detail: 0, motionBg: false, light: false, shake: false, glow: false, shadows: true, crt: false },
    balanced: { fps: 60, particles: 2, weather: true, fog: true, motes: true, detail: 1, motionBg: true, light: false, shake: true, glow: true, shadows: true, crt: false },
    full: { fps: 60, particles: 3, weather: true, fog: true, motes: true, detail: 2, motionBg: true, light: true, shake: true, glow: true, shadows: true, crt: false },
  };
  HM.freshSettings = () => { const o = {}; for (const k in T) o[k] = T[k][0]; return o; };
  /** keeps what is allowed, fills the rest. fx: 'low' is how earlier versions said battery saver. */
  HM.cleanSettings = raw => { const o = HM.freshSettings(), s = raw && typeof raw === 'object' ? raw : {}; if (s.fx === 'low' && s.gfx === undefined) Object.assign(o, HM.PRESETS.saver, { gfx: 'saver' }); if (s.sight === 'red') o.sight = 'green'; for (const k in T) if (T[k][1].includes(s[k])) o[k] = s[k]; return o; };
  HM.set = k => { const s = HM.state && HM.state.settings; return s && s[k] !== undefined ? s[k] : T[k][0]; };
})(globalThis.HM = globalThis.HM || {});
