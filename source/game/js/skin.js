/* What dresses the screens: a painted tile for every skill, and the metalwork of buttons, panels and bars. All of it is drawn here once, when the page opens.
   SKILL TILES: the ground says what it is made of (fire, frost, blood ...), the pattern behind the picture says what it does (strikes, spreads, heals, guards ...),
   and the shape says how it is used: square = you wait for it, cut corners = always on. */
(function (HM) {
  'use strict';
  const R = HM.RAMPS, S = 24;
  const GROUND = { Burn: 'fire', Chill: 'ice', Shock: 'cyan', Poison: 'venom', Plague: 'venom', Acid: 'venom', Bleed: 'blood', Leech: 'blood', Prey: 'blood', Hex: 'arcane', Charge: 'arcane', Summon: 'arcane', Totem: 'wood', Trap: 'straw', Mark: 'cyan', Regrowth: 'moss', Reflect: 'moss', Heal: 'gold', Shield: 'ice', Taunt: 'rust', Stun: 'gold', Weaken: 'plum', Dodge: 'eel', Crit: 'rust', Finisher: 'plum', Sunder: 'rust', Aura: 'gold', Haste: 'straw', Reaction: 'cyan', Spell: 'indigo', Attack: 'rust' };
  const first = d => d.fx && d.fx.find(f => f.do !== 'pay') || d.on && d.on[0] && [].concat(d.on[0].fx)[0] || {};
  const motif = d => { const f = first(d), t = d.tags || []; if (t.includes('Summon') || t.includes('Totem')) return 'circle'; if (f.do === 'heal' || t.includes('Heal')) return 'rise'; if (f.do === 'shield' || t.includes('Shield') || t.includes('Taunt')) return 'facet'; if (f.do === 'buff' || f.do === 'cdr' || d.aura) return 'chevron'; if (f.do === 'stun' || f.do === 'freeze') return 'burst'; if (f.to === 'all' || f.to === 'random' || f.do === 'bounce') return 'rays'; if (f.do === 'apply') return 'ring'; if (f.do === 'hit' || f.do === 'order' || t.includes('Attack')) return 'slash'; return t.includes('Spell') ? 'ring' : 'plain'; };
  const H = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 982451653) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  HM.skillTile = id => {
    const d = HM.ABILITIES[id], spec = d && d.glyph || 'question', c = document.createElement('canvas'); c.width = c.height = S; c.tile = 1; const g = c.getContext('2d'); if (!d) { g.drawImage(HM.iconCanvas('question'), 2, 2); return c; }
    const t = (d.tags || []).filter(x => x !== 'Passive'), pair = t.map(x => GROUND[x]).filter(Boolean), ramp = R[pair.find(x => x !== 'rust' && x !== 'indigo') || pair[0] || 'ash'], kind = motif(d), still = !d.cd, seed = [...id].reduce((a, ch) => a * 31 + ch.charCodeAt(0) | 0, 7), cut = still ? 4 : 1, turn = (seed >>> 3) % 3 - 1;
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); }, out = (x, y) => { const a = Math.min(x, S - 1 - x), b = Math.min(y, S - 1 - y); return a + b < cut; };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (out(x, y)) continue; const a = Math.min(x, S - 1 - x), b = Math.min(y, S - 1 - y); if (a === 0 || b === 0 || a + b === cut) { px(x, y, '#0d080f'); continue; }
      if (a === 1 || b === 1 || still && a + b === cut + 1) { px(x, y, ramp[y < S / 2 ? 3 : x < S / 2 && y < S * .7 ? 2 : 1]); continue; }
      const dx = x - 11.5, dy = y - 11.5, r = Math.hypot(dx, dy), an = Math.atan2(dy, dx); let v = 1.25 - r * .085 - y * .012;
      switch (kind) {
        case 'slash': { const q = (dx + dy * (1.1 + turn * .2)) / 1.5 + 40; if (q % 7 < 1.5) v += .8; break; }
        case 'rays': if (((an + 4 + turn * .1) * 6 / Math.PI) % 2 < .8) v += .75; break;
        case 'ring': if (Math.abs(r - 9.2 - turn * .5) < .9 || Math.abs(r - 5.5) < .7) v += .8; break;
        case 'circle': { const e = Math.hypot(dx, (y - 17.5) * 2.1); if (Math.abs(e - 9) < 1.1) v += 1.2; else if (e < 8) v += .35; break; }
        case 'rise': if (H(x, 1, seed) > .72 && H(x, y >> 2, seed + 1) > .25) v += .8; break;
        case 'facet': { const q = Math.abs(dx) + Math.abs(dy) * .8; v += q < 8.4 ? .55 : q < 9.6 ? 1.1 : 0; break; }
        case 'chevron': { const q = (y + Math.abs(dx) * .9 + 30) % 8; if (q < 1.8) v += .7; break; }
        case 'burst': { const q = 7.5 + 2.4 * Math.cos(an * 8 + turn); if (r < q) v += .7; else if (r < q + 1) v += 1.1; break; }
      }
      const th = (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16, n = Math.max(0, Math.min(2, Math.floor(v + th * .8))); px(x, y, n ? ramp[n - 1] : '#140d15');
    }
    const glyph = HM.iconCanvas(spec); g.save(); g.globalAlpha = .55; g.filter = 'brightness(0)'; g.drawImage(glyph, 3, 4); g.restore(); if (!('filter' in g)) { /* older phones: no shadow */ } g.drawImage(glyph, 2, 2); return c;
  };
  for (const k in HM.ABILITIES) { const d = HM.ABILITIES[k]; d.glyph = d.icon; d.icon = '@' + k; }

  // ---------- metalwork
  const url = (w, h, f) => { const c = document.createElement('canvas'); c.width = w * 3; c.height = h * 3; const g = c.getContext('2d'); f((x, y, col, ww = 1, hh = 1) => { g.fillStyle = col; g.fillRect(x * 3, y * 3, ww * 3, hh * 3); }); return 'url(' + c.toDataURL() + ')'; };
  const M = HM.DARK ? ['#2a1b44', '#5a3a8a', '#9a72d0', '#dcc4ff'] : ['#3a2018', '#7a4a2a', '#b98048', '#f2d08a'];
  const corner = (n, draw) => ['tl', 'tr', 'bl', 'br'].map(k => url(n, n, p => draw((x, y, c, w = 1, h = 1) => p(k[1] === 'r' ? n - x - w : x, k[0] === 'b' ? n - y - h : y, c, w, h), k))).map((u, i) => `${u} ${i % 2 ? '100%' : '0'} ${i > 1 ? '100%' : '0'} no-repeat`);
  HM.dress = () => {
    const btn = corner(5, (p, k) => { const lo = k[0] === 'b'; p(0, 0, '#0007', 1, 1); p(1, 0, lo ? '#0005' : '#ffffff38', 4, 1); p(0, 1, k[1] === 'r' ? '#0004' : '#ffffff26', 1, 3); p(1, 1, lo ? '#00000055' : '#ffffff55', 1, 1); p(2, 2, '#0006'); p(1, 2, '#ffffff18'); });
    const bands = url(4, 4, p => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (BAYER[y * 4 + x] < y * 4) p(x, y, '#00000030'); });
    const panel = corner(9, (p, k) => { const lo = k[0] === 'b'; p(0, 0, M[1], 9, 1); p(0, 0, M[1], 1, 9); p(0, 0, lo ? M[1] : M[3], 2, 1); p(0, 0, lo ? M[1] : M[2], 1, 3); p(1, 1, M[2], 5, 1); p(1, 1, M[2], 1, 5); p(1, 1, M[3]); p(2, 2, M[0], 4, 1); p(2, 2, M[0], 1, 4); p(3, 3, M[1], 2, 2); p(3, 3, M[3]); p(7, 1, M[1]); p(1, 7, M[1]); });
    const cloth = url(16, 16, p => { const d = HM.DARK ? '#ffffff05' : '#ffffff06'; for (let i = 0; i < 16; i++) { p(i, i, d); p(i, 15 - i, d); } p(7, 7, '#ffffff0a', 2, 2); p(0, 0, '#ffffff0a'); p(15, 15, '#ffffff0a'); p(15, 0, '#ffffff0a'); p(0, 15, '#ffffff0a'); for (let i = 0; i < 14; i++) p(H(i, 3, 1) * 16 | 0, H(i, 5, 2) * 16 | 0, '#00000022'); });
    const trim = url(16, 3, p => { p(0, 2, M[0], 16, 1); p(0, 1, M[1], 16, 1); p(7, 0, M[1], 2, 1); p(7, 1, M[2], 2, 1); p(7, 2, M[1], 2, 1); });
    const e = document.createElement('style'); e.textContent = `
.btn{background-image:${btn.map(x => x.split(' ')[0]).join(',')},${bands}!important;background-position:0 0,100% 0,0 100%,100% 100%,0 100%!important;background-repeat:no-repeat,no-repeat,no-repeat,no-repeat,repeat-x!important}
.panel{background-image:${panel.map(x => x.split(' ')[0]).join(',')},${cloth}!important;background-position:0 0,100% 0,0 100%,100% 100%,0 0!important;background-repeat:no-repeat,no-repeat,no-repeat,no-repeat,repeat!important}
.reveal .panel,.t-plain .panel{background-image:none!important}
.sheet,.rbody,.duel,.pick{background-image:${cloth}}
.top{background-image:${trim};background-position:50% 100%;background-repeat:repeat-x;padding-bottom:10px}`; document.head.append(e);
  };
  HM.dress();
})(globalThis.HM = globalThis.HM || {});
