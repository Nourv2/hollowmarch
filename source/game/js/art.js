/* Hollowmarch - character sprites. Everyone is painted facing RIGHT; enemies are mirrored by the view
   (they are painted with the light mirrored too, so the moon always seems to be on the same side).
   Poses: idle0..idle3, wind, hit, hurt. Each look is one function: (P, a) where a holds anchor points. */
(function (HM) {
  'use strict';
  const LOOKS = {};
  // ---------- shared humanoid parts -------------------------------------------------------
  /* Movement. Three drawn attitudes (standing, drawn back, struck) and everything between them, which the look functions get for free:
     every hand position goes through pick(), and pick() gives the point between two attitudes when a pose lies in the middle.
       idle0-5  one breath: the shoulders go first, the head follows a frame later, cloth a frame after that
       blink    idle0 with the eyes shut      pre   on the way back (anticipation)      wind  fully drawn back
       swing    on the way forward, leaves a smear      hit   struck, held      back  swung past and returning      hurt */
  const MIX = { pre: [.45, .55, 0], swing: [0, .3, .7], back: [.5, 0, .5] }, BREATH = [0, 0, 1, 1, 1, 0], HEAD = [0, 0, 0, 1, 1, 1], SWAY = [.2, 0, .35, .8, 1, .65];
  function anchors(pose, cx, F) {
    const mix = typeof pose === 'object' ? pose : MIX[pose], idle = typeof pose === 'string' && pose.startsWith('idle') ? +pose[4] : 0, blink = pose === 'blink', p = mix ? (mix[2] > .6 ? 'hit' : mix[1] > .6 ? 'wind' : 'idle0') : pose, b = BREATH[idle], sw = SWAY[idle];
    const lean = mix ? mix[1] * -3 + mix[2] * 4 : p === 'wind' ? -3 : p === 'hit' ? 4 : p === 'hurt' ? -3 : 0, s = mix ? Math.round(mix[2] * 2 + mix[1]) : p === 'hit' ? 2 : p === 'wind' ? 1 : 0;
    return { pose, mix, blink, cx, F, b, sw: p === 'hurt' ? 1.4 : mix && mix[2] ? -.6 : sw, lean, s, wind: p === 'wind', hit: p === 'hit', hurt: p === 'hurt',
      hx: cx + 1 + Math.round(lean * 1.15), hy: F - 26 + HEAD[idle] + s, sx: cx + lean * .7, sy: F - 19 + b + s, px: cx + lean * .2, py: F - 9 + (b ? .5 : 0) + s * .4 };
  }
  const lerp = (M, i, w, h) => typeof i === 'number' ? i * M[0] + w * M[1] + h * M[2] : Array.isArray(i) ? i.map((v, k) => lerp(M, v, w[k], h[k])) : M[2] > .5 ? h : M[1] > .5 ? w : i;
  const pick = (a, idle, wind, hit) => a.mix ? lerp(a.mix, idle, wind, hit) : a.wind ? wind : a.hit ? hit : idle;
  function legs(P, a, ramp, boot, o = {}) {
    const w = o.w || 2.7, st = a.hit ? 3 : a.wind ? 1 : 0, sp = o.spread || 4;
    P.limb(a.px + 2, a.py, w, a.cx + sp + st, a.F - 3, w - .5, ramp, { tone: -1 });
    P.poly([[a.cx + sp - 2 + st, a.F - 5], [a.cx + sp + 2 + st, a.F - 5], [a.cx + sp + 5 + st, a.F - 1.5], [a.cx + sp + 5 + st, a.F], [a.cx + sp - 2.5 + st, a.F]], boot, { tone: -1 });
    P.limb(a.px - 2.5, a.py, w, a.cx - sp - st, a.F - 3, w - .4, ramp);
    P.poly([[a.cx - sp - 2.5 - st, a.F - 6], [a.cx - sp + 2 - st, a.F - 6], [a.cx - sp + 5 - st, a.F - 1.5], [a.cx - sp + 5 - st, a.F], [a.cx - sp - 3 - st, a.F]], boot);
  }
  function torso(P, a, ramp, o = {}) {
    const t = o.top || 6, w = o.waist || 4.5, h = o.hip || 5.5;
    P.poly([[a.sx - t, a.sy], [a.sx - t + 2, a.sy - 2], [a.sx + t - 2, a.sy - 2], [a.sx + t, a.sy], [a.px + w, a.py - 4], [a.px + h, a.py + 2], [a.px - h, a.py + 2], [a.px - w, a.py - 4]], ramp, { r: 4, ...o });
  }
  function face(P, a, skin, o = {}) {
    P.ell(a.hx, a.hy, o.rx || 6, o.ry || 6, skin, { r: 4, tone: 1, max: 4 });
    P.px(a.hx + 2, a.hy + 1, skin, 4); P.px(a.hx + 5, a.hy + 1, skin, 3);
    const e = o.eye || '#1a1016', y = a.hy + (o.ey || 1);
    if (a.blink) { P.px(a.hx + 1, y, skin, 1); P.px(a.hx + 4, y, skin, 1); } else { P.px(a.hx + 1, y, e); P.px(a.hx + 1, y - 1, e); P.px(a.hx + 4, y, e); P.px(a.hx + 4, y - 1, e); }
    P.px(a.hx + 6, y + 1, skin, 2); P.px(a.hx - 1, y + 2, skin, 2);
    if (o.brow) { P.px(a.hx, y - 2, o.brow, 1); P.px(a.hx + 1, y - 2, o.brow, 1); P.px(a.hx + 4, y - 2, o.brow, 1); P.px(a.hx + 5, y - 2, o.brow, 1); }
    if (o.mouth !== 0) { P.shift(a.hx + 2, y + 3, -2); P.shift(a.hx + 3, y + 3, -2); }
  }
  const glow = (P, x, y, c = '#8ff3ee') => { P.px(x, y, c); };
  function arm(P, x0, y0, x1, y1, ramp, glove, o = {}) {
    // bent elbow
    const mx = (x0 + x1) / 2 + (o.ex || 0), my = (y0 + y1) / 2 + (o.ey === undefined ? 1.5 : o.ey), r = o.r || 2.3;
    P.limb(x0, y0, r + .3, mx, my, r, ramp, o); P.limb(mx, my, r, x1, y1, r - .2, o.fore || ramp, { ...o, edge: 0 });
    P.ell(x1, y1, 2.2, 2.2, glove || 'leather', o);
  }
  // cape hanging from the shoulders, swaying
  function cape(P, a, ramp, len, wide, o = {}) {
    const k = a.sw * 1.2 + (a.hit ? -4 : a.wind ? 2 : 0), bot = Math.min(a.F - 1, a.sy + len);
    P.poly([[a.sx - 3, a.sy - 3], [a.sx + 4, a.sy - 2], [a.sx + 3, bot - 2], [a.sx - wide * .5 + k, bot], [a.sx - wide + k, bot - 1.5], [a.sx - wide * .8 + k * .5, a.sy + len * .5], [a.sx - 7, a.sy + 1]], ramp, { r: 5, grad: .5, ...o });
    P.crease(a.sx - 5, a.sy + 4, a.sx - wide * .6 + k, bot - 3, -1); P.crease(a.sx - 2, a.sy + 5, a.sx - wide * .25 + k, bot - 3, -1);
    if (o.tatter) for (let i = 0; i < 4; i++) { P.erase(a.sx - wide + k + 1 + i * 3, bot - 1); P.erase(a.sx - wide + k + 1 + i * 3, bot - 2); }
  }
  // long robe instead of legs
  function robe(P, a, ramp, o = {}) {
    const w = o.w || 8, k = a.sw * .8, x = a.px + (a.hit ? 1 : 0);
    P.poly([[a.px - 2, a.F - 2], [a.px + 4, a.F - 2], [a.px + 6, a.F], [a.px - 3, a.F]], 'leather', { tone: -1 });
    P.poly([[a.sx - 5.5, a.sy], [a.sx - 3.5, a.sy - 2], [a.sx + 3.5, a.sy - 2], [a.sx + 5.5, a.sy], [a.px + 4.5, a.py - 4], [x + w + k, a.F - 2], [x + w * .4 + k, a.F - .5], [x - w * .5, a.F - 1], [x - w - 1 + k, a.F - 2], [a.px - 5, a.py - 4]], ramp, { r: 5, grad: .4, ...o });
    P.crease(a.px - 3, a.py, x - w * .6 + k, a.F - 3, -1); P.crease(a.px + 1, a.py + 1, x + 1 + k, a.F - 3, -1); P.crease(a.px + 3, a.py, x + w * .6 + k, a.F - 4, -1);
    P.crease(a.px - 1, a.py + 2, x - 2 + k, a.F - 4, 1);
  }
  const belt = (P, a, ramp, gold) => { P.line(a.px - 5, a.py - 4, a.px + 4, a.py - 4, ramp, 1); P.line(a.px - 5, a.py - 3, a.px + 4, a.py - 3, ramp, 2); if (gold) { P.px(a.px + 1, a.py - 4, 'gold', 4); P.px(a.px + 2, a.py - 4, 'gold', 3); P.px(a.px + 1, a.py - 3, 'gold', 3); P.px(a.px + 2, a.py - 3, 'gold', 2); } };
  // ---------- weapons (hand x,y and angle) ------------------------------------------------
  const W = {
    sword(P, x, y, an, len = 19, ramp = 'iron', hilt = 'gold') {
      P.rpoly(x, y, an, [[2, -1.9], [len - 3, -1.7], [len, 0], [len - 3, 1.7], [2, 1.9]], ramp, { r: 2 });
      const [[a, b], [c, d]] = P.rot(x, y, an, [[4, 0], [len - 4, 0]]); P.crease(a, b, c, d, 1);
      P.rpoly(x, y, an, [[1, -4.3], [3, -4.3], [3, 4.3], [1, 4.3]], hilt); P.rpoly(x, y, an, [[-4.5, -1], [1, -1], [1, 1], [-4.5, 1]], 'leather');
    },
    dagger(P, x, y, an, len = 11, ramp = 'iron') { P.rpoly(x, y, an, [[1, -1.8], [len * .6, -1.5], [len, .2], [1, 1.6]], ramp, { r: 2 }); P.rpoly(x, y, an, [[0, -2.8], [1.6, -2.8], [1.6, 2.8], [0, 2.8]], 'gold', { edge: 0 }); },
    sickle(P, x, y, an, ramp = 'venom') { P.rpoly(x, y, an, [[-3, -1], [7, -1], [7, 1], [-3, 1]], 'wood'); P.rpoly(x, y, an, [[6, -2], [10, -2], [14, 1], [14.5, 6], [12, 10], [12, 6], [10, 3], [6, 1.6]], ramp, { r: 2 }); },
    axe(P, x, y, an, len = 21, ramp = 'iron') {
      P.rpoly(x, y, an, [[-7, -1.1], [len, -1.1], [len, 1.1], [-7, 1.1]], 'wood');
      P.rpoly(x, y, an, [[len - 7, 1], [len - 9, 6], [len - 6, 9], [len - 1, 9.5], [len + 3, 6.5], [len, 1]], ramp, { r: 3 });
      P.rpoly(x, y, an, [[len - 6, -1], [len - 8, -5], [len - 3, -7], [len + 1, -5], [len - 1, -1]], ramp, { r: 2 });
    },
    mace(P, x, y, an, len = 13) { P.rpoly(x, y, an, [[-3, -1], [len, -1], [len, 1], [-3, 1]], 'wood'); const [[a, b]] = P.rot(x, y, an, [[len + 1, 0]]); P.ell(a, b, 4.2, 4.2, 'gold', { r: 4 }); P.px(a + 4, b, 'gold', 4); P.px(a, b - 4, 'gold', 4); },
    staff(P, x, y, an, up = 20, down = 14, ramp = 'wood') { P.rpoly(x, y, an, [[-down, -1.1], [up, -1.1], [up, 1.1], [-down, 1.1]], ramp); return P.rot(x, y, an, [[up, 0]])[0]; },
    bow(P, x, y, pull, ramp = 'wood', size = 16) {
      // vertical recurve bow bulging forward, string behind
      const pts = []; for (let i = -14; i <= 14; i++) { const k = i / 14; pts.push([x + 6 * (1 - Math.pow(Math.abs(k), 1.7)) - (pull > 5 ? 2 * Math.abs(k) : 0) + (Math.abs(k) > .9 ? 1 : 0), y + k * size]); }
      P.line(x, y - size + 1, x - pull, y, 'linen', 3); P.line(x - pull, y, x, y + size - 1, 'linen', 3);
      for (let i = 1; i < pts.length; i++) { const [p, q] = [pts[i - 1], pts[i]]; P.line(p[0], p[1], q[0], q[1], ramp, 3); P.line(p[0] + 1, p[1], q[0] + 1, q[1], ramp, 2); if (i > 8 && i < 21) P.line(p[0] + 2, p[1], q[0] + 2, q[1], ramp, 1); }
      P.px(pts[0][0] + 1, pts[0][1], 'bone', 3); P.px(pts[28][0] + 1, pts[28][1], 'bone', 3);
      if (pull >= 0) { P.line(x - pull, y, x + 12 - pull * .3, y, 'bone', 3); P.px(x + 13 - pull * .3, y, 'cyan', 4); P.px(x + 12 - pull * .3, y - 1, 'cyan', 3); P.px(x + 12 - pull * .3, y + 1, 'cyan', 2); }
    },
  };
  HM.ArtKit = { anchors, pick, legs, torso, face, arm, cape, robe, belt, W, LOOKS };
  const skin = o => o.skin || 'skinA', hair = o => o.hair || 'hair0';

  // ================= HEROES ================================================================
  // Fighter: open-helmed sword and round shield, rust scarf
  LOOKS.fighter = (P, a, o) => {
    cape(P, a, 'rust', 15, 10);
    arm(P, a.sx + 5, a.sy + 1, a.sx + 9, a.sy + 8, 'leather', 'leather', { tone: -1 });
    legs(P, a, 'dark', 'leather'); torso(P, a, 'linen'); // gambeson
    P.poly([[a.sx - 6, a.sy - 1], [a.sx + 6, a.sy - 1], [a.px + 4, a.py - 5], [a.px - 4, a.py - 5]], 'iron', { r: 4 });
    P.crease(a.sx + 1, a.sy, a.px + 1, a.py - 6, 1); belt(P, a, 'leather', 1);
    P.poly([[a.px - 5, a.py - 2], [a.px + 5, a.py - 2], [a.px + 6, a.py + 3], [a.px + 1, a.py + 5], [a.px - 6, a.py + 3]], 'rust', { r: 3 });
    P.crease(a.px, a.py - 1, a.px, a.py + 4, -1);
    face(P, a, skin(o), { brow: hair(o) });
    P.poly([[a.hx - 6, a.hy - 1], [a.hx - 3, a.hy], [a.hx - 3, a.hy + 5], [a.hx - 6, a.hy + 4]], hair(o));
    // kettle helm
    P.poly([[a.hx - 6, a.hy - 2], [a.hx - 5, a.hy - 6], [a.hx - 1, a.hy - 8.5], [a.hx + 3, a.hy - 7.5], [a.hx + 6, a.hy - 2]], 'iron', { r: 4 });
    P.poly([[a.hx - 9, a.hy - 1], [a.hx - 6, a.hy - 3], [a.hx + 6, a.hy - 3], [a.hx + 10, a.hy - 1], [a.hx + 7, a.hy], [a.hx - 7, a.hy]], 'iron', { r: 2 });
    P.ell(a.sx, a.sy - 1.5, 6.5, 2.6, 'rust', { r: 2 }); // scarf
    // shield on far side front
    const sx = a.sx + pick(a, 11, 9, 7), sy = a.sy + 7;
    P.ell(sx, sy, 5.4, 7, 'wood', { r: 3 }); P.ell(sx, sy, 3.6, 5.2, 'rust', { r: 3, edge: 0 }); P.ell(sx, sy, 1.7, 1.9, 'iron');
    const h = pick(a, [a.sx - 7, a.sy + 9, -118], [a.sx - 10, a.sy - 3, -125], [a.sx + 10, a.sy + 4, 4]);
    W.sword(P, h[0], h[1], h[2], 20); arm(P, a.sx - 5, a.sy + 1, h[0], h[1], 'iron', 'leather', { fore: 'leather' });
    P.ell(a.sx - 5, a.sy, 3.4, 2.8, 'iron', { r: 3 });
  };
  // Rogue: low hood, short asymmetric cloak, two knives
  LOOKS.rogue = (P, a, o) => {
    const hf = pick(a, [a.sx + 9, a.sy + 8, -35], [a.sx + 5, a.sy + 4, -80], [a.sx + 13, a.sy + 5, 12]);
    W.dagger(P, hf[0], hf[1], hf[2]); arm(P, a.sx + 4, a.sy + 1, hf[0], hf[1], 'dark', 'leather', { tone: -1 });
    cape(P, a, 'moss', 17, 11, { tatter: 1 });
    legs(P, a, 'dark', 'leather', { w: 2.3, spread: 5 }); torso(P, a, 'leather', { top: 5.3, waist: 3.8, hip: 4.5 });
    P.line(a.sx - 4, a.sy + 1, a.px + 4, a.py - 5, 'dark', 1); P.line(a.sx - 3, a.sy + 1, a.px + 5, a.py - 5, 'dark', 2); belt(P, a, 'dark', 1);
    P.px(a.sx, a.sy + 4, 'iron', 4); P.px(a.sx + 2, a.sy + 6, 'iron', 4);
    face(P, a, skin(o), { rx: 5.3, ry: 5.5 });
    P.poly([[a.hx - 1, a.hy + 3], [a.hx + 6, a.hy + 2], [a.hx + 5, a.hy + 6], [a.hx - 2, a.hy + 7]], 'rust', { r: 2 }); // mask
    // hood with drooping tip
    P.poly([[a.hx + 6.5, a.hy - 2], [a.hx + 3, a.hy - 7], [a.hx - 3, a.hy - 8.5], [a.hx - 9, a.hy - 6], [a.hx - 12, a.hy - 1 + a.sw], [a.hx - 8, a.hy - 1], [a.hx - 7, a.hy + 6], [a.hx - 1, a.hy + 7], [a.hx - 2, a.hy + 1], [a.hx, a.hy - 2.5]], 'moss', { r: 4 });
    P.crease(a.hx - 4, a.hy - 6, a.hx - 6, a.hy + 3, -1); P.line(a.hx, a.hy - 3, a.hx + 6, a.hy - 2, 'moss', 0);
    const h = pick(a, [a.sx + 4, a.sy + 11, -12], [a.sx - 8, a.sy + 3, -150], [a.sx + 12, a.sy + 9, -8]);
    W.dagger(P, h[0], h[1], h[2], 12); arm(P, a.sx - 4, a.sy + 1, h[0], h[1], 'moss', 'leather', { fore: 'leather' });
  };
  // Mystic: wide bent hat, heavy robe, forked staff with a cold stone
  LOOKS.mystic = (P, a, o) => {
    const h = pick(a, [a.sx + 11, a.sy + 7, -86], [a.sx + 7, a.sy + 2, -104], [a.sx + 14, a.sy + 3, -58]);
    const [tx, ty] = W.staff(P, h[0], h[1], h[2], 17, 14);
    P.line(tx - 3, ty - 4, tx, ty, 'wood', 3); P.line(tx + 3, ty - 4, tx, ty, 'wood', 2); P.ell(tx, ty - 4.5, 2.6, 3, 'cyan', { r: 3 });
    robe(P, a, 'plum', { w: 9 });
    P.poly([[a.px - 1, a.py - 5], [a.px + 4, a.py - 5], [a.px + 5, a.F - 3], [a.px + 1, a.F - 3]], 'bone', { r: 3, grad: .5, tone: -1 }); belt(P, a, 'leather', 1);
    face(P, a, skin(o)); // beard / hair
    P.poly([[a.hx - 6, a.hy - 2], [a.hx - 3, a.hy - 1], [a.hx - 2, a.hy + 5], [a.hx - 5, a.hy + 9], [a.hx - 8, a.hy + 6]], hair(o), { r: 3 });
    P.poly([[a.sx - 7, a.sy + 2], [a.sx - 4, a.sy - 3], [a.sx + 4, a.sy - 3], [a.sx + 7, a.sy + 1], [a.sx + 1, a.sy + 4]], 'plum', { r: 3, tone: 1 });
    // hat
    P.poly([[a.hx - 6, a.hy - 3], [a.hx - 5, a.hy - 9], [a.hx - 9 - a.sw, a.hy - 15], [a.hx - 12 - a.sw, a.hy - 15.5], [a.hx - 5, a.hy - 18], [a.hx + 2, a.hy - 13], [a.hx + 5, a.hy - 3]], 'plum', { r: 4 });
    P.poly([[a.hx - 12, a.hy], [a.hx - 6, a.hy - 4.5], [a.hx + 5, a.hy - 4.5], [a.hx + 12, a.hy - 2], [a.hx + 7, a.hy - .5], [a.hx - 6, a.hy - .5]], 'plum', { r: 2 });
    P.line(a.hx - 6, a.hy - 5, a.hx + 5, a.hy - 5, 'gold', 3); P.px(a.hx + 1, a.hy - 6, 'gold', 4); P.px(a.hx + 1, a.hy - 5, 'cyan', 4);
    arm(P, a.sx - 4, a.sy + 2, h[0], h[1], 'plum', skin(o), { r: 2.8 });
    P.poly([[h[0] - 5, h[1] - 2], [h[0] - 2, h[1] + 2], [h[0] - 5, h[1] + 8], [h[0] - 9, h[1] + 2]], 'plum', { r: 3 });
  };
  // Briarguard: closed great-helm, tower shield full of thorns
  LOOKS.briarguard = (P, a, o) => {
    cape(P, a, 'moss', 20, 9);
    const h = pick(a, [a.sx - 8, a.sy + 10, -105], [a.sx - 10, a.sy, -130], [a.sx + 8, a.sy + 2, -12]);
    legs(P, a, 'iron', 'iron', { w: 3.2, spread: 5 }); torso(P, a, 'iron', { top: 7.5, waist: 6, hip: 6.5 });
    P.poly([[a.px - 4, a.py - 3], [a.px + 4, a.py - 3], [a.px + 3, a.F - 4], [a.px - 4, a.F - 4]], 'moss', { r: 3, grad: .4 }); belt(P, a, 'leather', 1);
    // bucket helm with thorn crown
    P.poly([[a.hx - 6, a.hy - 6], [a.hx - 2, a.hy - 8], [a.hx + 4, a.hy - 7], [a.hx + 7, a.hy - 5], [a.hx + 7, a.hy + 5], [a.hx + 2, a.hy + 7.5], [a.hx - 6, a.hy + 5]], 'iron', { r: 4 });
    P.line(a.hx - 1, a.hy, a.hx + 7, a.hy, '#0d080f'); P.line(a.hx + 3, a.hy - 6, a.hx + 3, a.hy + 6, 'iron', 4); glow(P, a.hx + 1, a.hy); glow(P, a.hx + 5, a.hy);
    P.px(a.hx, a.hy + 3, 'iron', 0); P.px(a.hx + 5, a.hy + 3, 'iron', 0); P.px(a.hx + 1, a.hy + 5, 'iron', 0);
    for (const [x, y, l] of [[-6, -6, -3], [-3, -8, -1], [1, -8, 1], [5, -7, 2]]) { P.line(a.hx + x, a.hy + y, a.hx + x + l, a.hy + y - 4, 'moss', 3); P.px(a.hx + x, a.hy + y, 'moss', 1); }
    P.line(a.hx - 6, a.hy - 6, a.hx + 6, a.hy - 6, 'moss', 2);
    W.mace(P, h[0], h[1], h[2], 11); arm(P, a.sx - 7, a.sy + 1, h[0], h[1], 'iron', 'iron', { r: 2.7 });
    P.ell(a.sx - 7, a.sy, 4.3, 3.6, 'iron', { r: 4 });
    // tower shield
    const x = a.sx + pick(a, 11, 9, 14), y = a.sy + 7 + (a.hit ? -1 : 0);
    P.poly([[x - 6, y - 12], [x, y - 14.5], [x + 6, y - 12], [x + 7, y + 7], [x, y + 13], [x - 7, y + 7]], 'iron', { r: 2 });
    P.poly([[x - 4, y - 10], [x, y - 12], [x + 4, y - 10], [x + 5, y + 6], [x, y + 10.5], [x - 5, y + 6]], 'moss', { r: 4, edge: 1 });
    P.line(x, y - 11, x, y + 9, 'moss', 0); for (const [dx, dy] of [[-3, -6], [3, -3], [-3, 0], [3, 3], [-2, 6]]) { P.line(x, y + dy + 2, x + dx, y + dy, 'rust', 3); P.px(x + dx, y + dy - 1, 'rust', 4); }
    for (const dy of [-9, -2, 5]) { P.line(x + 7, y + dy, x + 9, y + dy - 1, 'bone', 3); P.line(x - 7, y + dy, x - 8, y + dy - 1, 'bone', 2); }
  };
  // Bloodreaver: horned half mask, bare arms, fur, huge two-handed axe
  LOOKS.bloodreaver = (P, a, o) => {
    cape(P, a, 'blood', 13, 9, { tatter: 1 });
    const h = pick(a, [a.sx + 7, a.sy + 9, -72], [a.sx - 6, a.sy - 1, -140], [a.sx + 13, a.sy + 5, 8]);
    arm(P, a.sx + 6, a.sy + 1, h[0] + 1, h[1] - 3, skin(o), 'leather', { r: 2.8, tone: -1 });
    legs(P, a, 'leather', 'dark', { w: 3, spread: 5 }); torso(P, a, skin(o), { top: 7.5, waist: 4.8, hip: 5 });
    P.crease(a.sx + 1, a.sy + 1, a.sx + 1, a.sy + 7, -1); P.crease(a.sx - 3, a.sy + 4, a.sx + 4, a.sy + 4, -1); // chest
    P.line(a.sx - 2, a.sy + 2, a.sx + 3, a.sy + 7, 'blood', 3); belt(P, a, 'leather', 1);
    P.poly([[a.px - 5, a.py - 2], [a.px + 5, a.py - 2], [a.px + 6, a.py + 4], [a.px + 2, a.py + 3], [a.px, a.py + 6], [a.px - 3, a.py + 3], [a.px - 6, a.py + 5]], 'ash', { r: 3 });
    face(P, a, skin(o)); // jaw visible
    P.poly([[a.hx - 7, a.hy + 8], [a.hx - 8, a.hy - 2], [a.hx - 4, a.hy - 7], [a.hx - 1, a.hy - 2], [a.hx - 3, a.hy + 5]], hair(o), { r: 3 });
    P.poly([[a.hx - 5, a.hy - 2], [a.hx - 3, a.hy - 7], [a.hx + 3, a.hy - 7.5], [a.hx + 7, a.hy - 2], [a.hx + 6, a.hy + 2], [a.hx + 3, a.hy + 3], [a.hx, a.hy + 2], [a.hx - 2, a.hy + 1]], 'bone', { r: 3 });
    P.px(a.hx + 1, a.hy, '#1a0a10'); P.px(a.hx + 5, a.hy, '#1a0a10'); P.px(a.hx + 1, a.hy - 1, '#e0443a'); P.px(a.hx + 5, a.hy - 1, '#e0443a');
    P.poly([[a.hx - 4, a.hy - 5], [a.hx - 9, a.hy - 7], [a.hx - 11, a.hy - 13], [a.hx - 7, a.hy - 10], [a.hx - 2, a.hy - 8]], 'bone', { r: 2 });
    P.poly([[a.hx + 4, a.hy - 6], [a.hx + 9, a.hy - 8], [a.hx + 11, a.hy - 14], [a.hx + 7, a.hy - 11], [a.hx + 2, a.hy - 8]], 'bone', { r: 2 });
    P.ell(a.sx, a.sy - 1, 8.5, 3, 'ash', { r: 3, tex: 3 }); // fur mantle
    W.axe(P, h[0], h[1], h[2], 22); arm(P, a.sx - 6, a.sy + 2, h[0] - 2, h[1] + 3, skin(o), 'leather', { r: 2.9 });
  };
  // Lampwarden: healer in pale tabard with a great lantern on a crook
  LOOKS.lampwarden = (P, a, o) => {
    const h = pick(a, [a.sx + 11, a.sy + 7, -88], [a.sx + 6, a.sy + 2, -108], [a.sx + 14, a.sy + 3, -62]);
    const [tx, ty] = W.staff(P, h[0], h[1], h[2], 22, 15, 'gold');
    P.line(tx, ty, tx + 5, ty - 1, 'gold', 3); P.line(tx + 5, ty - 1, tx + 6, ty + 3, 'gold', 2);
    P.ell(tx + 6, ty + 8, 4, 4.6, 'fire', { r: 5, tone: 1 }); P.line(tx + 2, ty + 4, tx + 10, ty + 4, 'gold', 3); P.line(tx + 2, ty + 12, tx + 10, ty + 12, 'gold', 2); P.line(tx + 6, ty + 5, tx + 6, ty + 11, 'gold', 2); P.px(tx + 6, ty + 8, 'fire', 4);
    cape(P, a, 'bone', 22, 9); legs(P, a, 'iron', 'iron'); torso(P, a, 'iron', { top: 7 });
    P.poly([[a.sx - 3, a.sy - 1], [a.sx + 5, a.sy - 1], [a.px + 5, a.py - 3], [a.px + 6, a.F - 4], [a.px - 4, a.F - 4], [a.px - 3, a.py - 3]], 'bone', { r: 4, grad: .35 });
    for (const [x, y] of [[1, 3], [1, 4], [1, 5], [1, 6], [1, 7], [0, 5], [2, 5], [-1, 5], [3, 5]]) P.px(a.sx + x, a.sy + y, 'gold', 2); belt(P, a, 'leather', 1);
    face(P, a, skin(o), { brow: hair(o) });
    // coif + halo-like brim
    P.poly([[a.hx - 1, a.hy - 4], [a.hx - 3, a.hy + 1], [a.hx - 2, a.hy + 7], [a.hx - 7, a.hy + 7], [a.hx - 8, a.hy - 1], [a.hx - 5, a.hy - 7], [a.hx + 2, a.hy - 8.5], [a.hx + 7, a.hy - 4], [a.hx + 6, a.hy - 3]], 'linen', { r: 4 });
    P.ell(a.hx - 1, a.hy - 7, 9, 2.2, 'gold', { r: 2 }); P.ell(a.hx - 1, a.hy - 8, 5, 2.2, 'linen', { r: 2 });
    arm(P, a.sx - 5, a.sy + 2, h[0], h[1], 'iron', 'leather'); P.ell(a.sx - 6, a.sy, 4, 3.3, 'gold', { r: 3 });
  };
  // Mirewright: beaked plague mask, flasks, sickle
  LOOKS.mirewright = (P, a, o) => {
    P.ell(a.sx - 8, a.sy + 5, 5, 7, 'leather', { r: 4 }); P.ell(a.sx - 9, a.sy + 3, 2.4, 3, 'venom'); P.line(a.sx - 9, a.sy - 1, a.sx - 9, a.sy, 'bone', 3); P.ell(a.sx - 10, a.sy + 9, 2, 2.5, 'venom');
    legs(P, a, 'dark', 'leather', { w: 2.4 });
    P.poly([[a.sx - 6, a.sy], [a.sx - 3, a.sy - 2], [a.sx + 3, a.sy - 2], [a.sx + 6, a.sy], [a.px + 5, a.py - 4], [a.px + 8 + a.sw, a.F - 5], [a.px + 3, a.F - 7], [a.px - 1, a.F - 4], [a.px - 8 + a.sw, a.F - 4], [a.px - 5, a.py - 4]], 'dark', { r: 5, grad: .3 });
    P.crease(a.px - 2, a.py, a.px - 4, a.F - 6, -1); P.crease(a.sx + 1, a.sy, a.px + 1, a.F - 8, 1); belt(P, a, 'leather', 0);
    P.ell(a.px - 2, a.py - 1, 1.8, 2.3, 'venom'); P.ell(a.px + 3, a.py - 1, 1.6, 2.2, 'rust');
    // head: mask
    P.ell(a.hx - 1, a.hy, 6, 6.2, 'leather', { r: 4 });
    P.poly([[a.hx + 2, a.hy - 2], [a.hx + 8, a.hy + 1], [a.hx + 14, a.hy + 7], [a.hx + 7, a.hy + 5], [a.hx + 1, a.hy + 5]], 'bone', { r: 3 }); P.crease(a.hx + 5, a.hy + 3, a.hx + 11, a.hy + 5, -2);
    P.ell(a.hx + 2, a.hy - .5, 2.2, 2.2, 'venom', { tone: 1 }); P.px(a.hx + 2, a.hy - 1, 'venom', 4);
    // flat wide hat
    P.poly([[a.hx - 6, a.hy - 5], [a.hx - 5, a.hy - 11], [a.hx + 3, a.hy - 11], [a.hx + 5, a.hy - 5]], 'dark', { r: 3 }); P.ell(a.hx - .5, a.hy - 4.5, 11, 2.3, 'dark', { r: 2 }); P.line(a.hx - 5, a.hy - 6, a.hx + 4, a.hy - 6, 'venom', 2);
    const h = pick(a, [a.sx + 9, a.sy + 8, -65], [a.sx - 4, a.sy - 1, -125], [a.sx + 11, a.sy + 5, -8]);
    W.sickle(P, h[0], h[1], h[2]); arm(P, a.sx - 4, a.sy + 2, h[0], h[1], 'dark', 'venom', { r: 2.6, tone: 1 });
  };
  // Veilstep: long twin-tail scarf, smooth mask, curved blades held reversed
  LOOKS.veilstep = (P, a, o) => {
    const k = a.sw * 2 + (a.hit ? -3 : 0);
    P.poly([[a.sx - 2, a.sy - 3], [a.sx - 10, a.sy - 2 - a.sw], [a.sx - 18, a.sy + 1 + k], [a.sx - 24, a.sy - 2 + k], [a.sx - 18, a.sy + 5 + k], [a.sx - 9, a.sy + 2], [a.sx - 2, a.sy + 1]], 'cyan', { r: 3 });
    P.poly([[a.sx - 3, a.sy - 1], [a.sx - 11, a.sy + 5], [a.sx - 20, a.sy + 12 - k], [a.sx - 12, a.sy + 11 - a.sw], [a.sx - 2, a.sy + 3]], 'cyan', { r: 3, tone: -1 });
    const hf = pick(a, [a.sx + 10, a.sy + 5, 60], [a.sx + 8, a.sy + 2, 100], [a.sx + 14, a.sy + 3, -20]);
    const blade = (x, y, an) => { P.rpoly(x, y, an, [[1, -1.4], [9, -2.6], [15, -5], [11, 0], [6, 1.6], [1, 1.5]], 'ice', { r: 2 }); P.rpoly(x, y, an, [[-3, -1], [1, -1], [1, 1], [-3, 1]], 'dark'); };
    blade(...hf); arm(P, a.sx + 4, a.sy + 1, hf[0], hf[1], 'indigo', 'dark', { tone: -1 });
    legs(P, a, 'indigo', 'dark', { w: 2.2, spread: 6 }); torso(P, a, 'indigo', { top: 5.2, waist: 3.4, hip: 4.5 });
    P.line(a.sx - 4, a.sy + 2, a.px + 3, a.py - 4, 'cyan', 2); P.poly([[a.px - 5, a.py - 3], [a.px + 5, a.py - 3], [a.px + 3, a.py + 5], [a.px, a.py], [a.px - 6, a.py + 6]], 'indigo', { r: 3, tone: -1 }); belt(P, a, 'cyan', 0);
    P.ell(a.hx, a.hy, 5.6, 6, 'indigo', { r: 4 }); P.poly([[a.hx - 1, a.hy - 4], [a.hx + 5, a.hy - 4], [a.hx + 6, a.hy + 1], [a.hx + 3, a.hy + 5], [a.hx - 1, a.hy + 2]], 'bone', { r: 3 });
    P.line(a.hx, a.hy - 1, a.hx + 1, a.hy, '#14101e'); P.line(a.hx + 4, a.hy - 1, a.hx + 5, a.hy, '#14101e'); P.px(a.hx + 2, a.hy - 3, 'cyan', 3);
    P.poly([[a.hx - 2, a.hy - 5], [a.hx - 8, a.hy - 9 - a.sw], [a.hx - 13, a.hy - 7 + k], [a.hx - 6, a.hy - 4]], 'hair1', { r: 2 }); // topknot tail
    P.ell(a.sx + 1, a.sy - 1.8, 6, 2.5, 'cyan', { r: 2 });
    const h = pick(a, [a.sx - 7, a.sy + 9, 150], [a.sx - 6, a.sy + 2, 200], [a.sx + 11, a.sy + 9, 15]);
    blade(...h); arm(P, a.sx - 4, a.sy + 1, h[0], h[1], 'indigo', 'dark');
  };
  // Longeye: broad feathered hat, long coat, tall bow
  LOOKS.longeye = (P, a, o) => {
    P.rpoly(a.sx - 7, a.sy + 9, -112, [[0, -2.5], [15, -2.5], [15, 2.5], [0, 2.5]], 'leather', { r: 3 }); for (const d of [-2, 0, 2]) { P.line(a.sx - 13 + d, a.sy - 6, a.sx - 13 + d, a.sy - 9, 'bone', 3); P.px(a.sx - 13 + d, a.sy - 9, 'rust', 3); }
    const bx = a.sx + pick(a, 13, 14, 14), by = a.sy + pick(a, 5, 2, 2);
    legs(P, a, 'leather', 'dark', { w: 2.3, spread: 5 });
    P.poly([[a.sx - 6, a.sy], [a.sx - 3, a.sy - 2], [a.sx + 3, a.sy - 2], [a.sx + 6, a.sy], [a.px + 4, a.py - 4], [a.px + 7 + a.sw, a.F - 6], [a.px + 3, a.F - 6], [a.px + 1, a.py + 1], [a.px - 2, a.F - 5], [a.px - 9 + a.sw, a.F - 4], [a.px - 4.5, a.py - 4]], 'rust', { r: 4, tone: -1, grad: .3 }); belt(P, a, 'leather', 1);
    P.crease(a.sx - 3, a.sy + 2, a.px - 5, a.F - 7, 1); P.line(a.sx + 2, a.sy, a.px + 1, a.py - 5, 'bone', 2);
    arm(P, a.sx + 4, a.sy + 1, bx + 4, by, 'rust', 'leather', { ey: 0, tone: -1 });
    face(P, a, skin(o), { rx: 5.4, ry: 5.8 });
    P.poly([[a.hx - 6, a.hy - 2], [a.hx - 2, a.hy - 3], [a.hx - 2, a.hy + 3], [a.hx - 4, a.hy + 9], [a.hx - 9, a.hy + 11], [a.hx - 7, a.hy + 5]], hair(o), { r: 3 });
    P.line(a.hx + 2, a.hy, a.hx + 5, a.hy, 'dark', 1); P.px(a.hx + 4, a.hy, 'cyan', 4); // eyepatch/lens
    P.poly([[a.hx - 6, a.hy - 4], [a.hx - 4, a.hy - 10], [a.hx + 1, a.hy - 9], [a.hx + 5, a.hy - 10], [a.hx + 6, a.hy - 4]], 'leather', { r: 3 });
    P.poly([[a.hx - 14, a.hy - 5], [a.hx - 7, a.hy - 5.5], [a.hx + 6, a.hy - 5.5], [a.hx + 15, a.hy - 1], [a.hx + 7, a.hy - 2], [a.hx - 5, a.hy - 1.5], [a.hx - 10, a.hy - 2.5]], 'leather', { r: 2 });
    P.line(a.hx - 5, a.hy - 6, a.hx + 6, a.hy - 6, 'bone', 2); P.poly([[a.hx - 4, a.hy - 7], [a.hx - 9, a.hy - 14], [a.hx - 16, a.hy - 16 + a.sw], [a.hx - 12, a.hy - 11], [a.hx - 5, a.hy - 5]], 'bone', { r: 3 });
    const pull = pick(a, 2, 10, -1); W.bow(P, bx, by, pull, 'wood', 16);
    arm(P, a.sx - 4, a.sy + 1, a.hit ? a.sx + 2 : bx - Math.max(pull, 2), a.hit ? a.sy : by, 'rust', 'leather', { ey: a.wind ? 2 : 3 });
  };
  // Cinderwright: burning crown, coal robe split by embers, brazier staff
  LOOKS.cinderwright = (P, a, o) => {
    const h = pick(a, [a.sx + 11, a.sy + 7, -84], [a.sx + 7, a.sy + 2, -106], [a.sx + 14, a.sy + 3, -55]);
    const [tx, ty] = W.staff(P, h[0], h[1], h[2], 16, 14, 'dark');
    flame(P, tx, ty - 3, 4.5, 9, a.sw); P.poly([[tx - 5, ty - 4], [tx + 5, ty - 4], [tx + 3, ty + 1], [tx - 3, ty + 1]], 'iron', { r: 2 });
    robe(P, a, 'coal', { w: 9, tone: 1 }); for (const [x0, y0, x1, y1] of [[-4, 0, -7, 8], [1, 1, 2, 9], [4, 0, 7, 7]]) { P.line(a.px + x0, a.F - 9 + y0, a.px + x1, a.F - 9 + y1 - 1, 'fire', 1); P.px(a.px + x1, a.F - 9 + y1 - 1, 'fire', 3); P.px(a.px + x1, a.F - 9 + y1 - 2, 'fire', 2); }
    belt(P, a, 'rust', 1); P.poly([[a.sx - 9, a.sy + 2], [a.sx - 7, a.sy - 3], [a.sx + 7, a.sy - 3], [a.sx + 9, a.sy + 1], [a.sx + 1, a.sy + 5]], 'rust', { r: 3 });
    P.poly([[a.sx - 8, a.sy - 1], [a.sx - 11, a.sy - 6], [a.sx - 5, a.sy - 3]], 'rust'); P.poly([[a.sx + 8, a.sy - 1], [a.sx + 11, a.sy - 6], [a.sx + 5, a.sy - 3]], 'rust');
    flame(P, a.hx - 1, a.hy - 5, 6, 12, a.sw, 1); face(P, a, skin(o), { eye: '#5a1210' });
    P.poly([[a.hx - 6, a.hy - 1], [a.hx - 5, a.hy - 5], [a.hx + 5, a.hy - 5], [a.hx + 6, a.hy - 2]], 'coal', { r: 2, tone: 1 }); for (const d of [-5, -1, 3]) P.line(a.hx + d, a.hy - 5, a.hx + d + 1, a.hy - 8, 'coal', 3);
    arm(P, a.sx - 5, a.sy + 2, h[0], h[1], 'coal', 'fire', { r: 2.8, tone: 1 }); P.poly([[h[0] - 5, h[1] - 2], [h[0] - 2, h[1] + 2], [h[0] - 5, h[1] + 9], [h[0] - 9, h[1] + 2]], 'coal', { r: 3, tone: 1 }); P.px(h[0] - 5, h[1] + 8, 'fire', 3);
  };
  function flame(P, x, y, w, h, sw, back) {
    const k = sw ? 1.5 : -1;
    P.poly([[x - w, y], [x - w * 1.05, y - h * .45], [x - w * .5 + k, y - h * .95], [x - w * .2, y - h * .6], [x + k, y - h * 1.25], [x + w * .45, y - h * .6], [x + w * .8 - k, y - h * .85], [x + w, y - h * .3], [x + w * .8, y]], 'fire', { flat: back ? 2 : 2, edge: 0 });
    P.poly([[x - w * .6, y], [x - w * .55, y - h * .4], [x + k * .6, y - h * .85], [x + w * .5, y - h * .4], [x + w * .6, y]], 'fire', { flat: 3, edge: 0 });
    P.poly([[x - w * .3, y], [x, y - h * .5], [x + w * .3, y]], 'fire', { flat: 4, edge: 0 });
  }
  HM.ArtKit.flame = flame;
  // Rimecaller: antlers of ice, fur-collared cloak, floating shards
  LOOKS.rimecaller = (P, a, o) => {
    cape(P, a, 'ice', 24, 11, { tone: -1 });
    const h = pick(a, [a.sx + 10, a.sy + 7, -80], [a.sx + 5, a.sy - 3, -95], [a.sx + 14, a.sy + 2, -40]);
    robe(P, a, 'indigo', { w: 7 }); P.poly([[a.px - 2, a.py - 4], [a.px + 4, a.py - 4], [a.px + 5, a.F - 3], [a.px, a.F - 2]], 'ice', { r: 3, tone: -1 }); belt(P, a, 'bone', 0);
    face(P, a, skin(o), { eye: '#1d4a78' });
    P.poly([[a.hx - 1, a.hy - 5], [a.hx - 2, a.hy], [a.hx - 3, a.hy + 9], [a.hx - 6, a.hy + 13], [a.hx - 8, a.hy + 5], [a.hx - 7, a.hy - 3], [a.hx - 3, a.hy - 7], [a.hx + 3, a.hy - 7], [a.hx + 6, a.hy - 3]], 'hair2', { r: 3 });
    for (const s of [-1, 1]) { const x = a.hx + (s < 0 ? -3 : 4); P.limb(x, a.hy - 5, 1.2, x + s * 5, a.hy - 11, .9, 'ice'); P.limb(x + s * 5, a.hy - 11, 1, x + s * 4, a.hy - 17, .6, 'ice'); P.limb(x + s * 4, a.hy - 10, .9, x + s * 9, a.hy - 13, .5, 'ice'); P.px(x + s * 2, a.hy - 11, 'ice', 3); P.px(x + s * 2, a.hy - 10, 'ice', 3); }
    P.ell(a.sx, a.sy - .5, 8, 3.2, 'bone', { r: 3, tex: 3 });
    arm(P, a.sx - 5, a.sy + 2, h[0], h[1], 'indigo', skin(o), { r: 2.6 });
    const sh = (x, y, s) => P.poly([[x, y - s * 1.7], [x + s * .8, y], [x, y + s], [x - s * .8, y]], 'ice', { r: 2, edge: 0, tone: 1 });
    const q = a.sw; if (a.hit) { sh(h[0] + 8, h[1] - 2, 4); sh(h[0] + 13, h[1] + 3, 2.6); sh(h[0] + 12, h[1] - 7, 2.6); } else { sh(h[0] + 6, h[1] - 7 - q, 4.2); sh(h[0] + 11, h[1] - 1 + q, 2.6); sh(h[0] + 10, h[1] - 16 + q, 2.6); }
  };
  // Gravecaller: ram-skull cowl, bone censer, violet wisps
  LOOKS.gravecaller = (P, a, o) => {
    cape(P, a, 'dark', 25, 11, { tatter: 1 });
    const h = pick(a, [a.sx + 10, a.sy + 5, -95], [a.sx + 5, a.sy - 2, -110], [a.sx + 14, a.sy + 1, -60]);
    const [tx, ty] = W.staff(P, h[0], h[1], h[2], 16, 16, 'bone'); P.limb(tx, ty, 1.5, tx + 6, ty - 2, 1, 'bone'); P.line(tx + 6, ty - 1, tx + 6, ty + 3, 'iron', 3); P.ell(tx + 6, ty + 6 + a.sw * .6, 3, 3.4, 'arcane', { r: 3, tone: 1 }); P.line(tx + 3, ty + 3, tx + 9, ty + 3, 'iron', 2);
    robe(P, a, 'dark', { w: 8 }); for (let i = 0; i < 3; i++) { P.line(a.sx - 3, a.sy + 2 + i * 3, a.sx + 4, a.sy + 1 + i * 3, 'bone', 3 - i); } P.line(a.sx + 1, a.sy, a.sx + 1, a.sy + 9, 'bone', 2); belt(P, a, 'bone', 0);
    P.poly([[a.px - 1, a.py], [a.px + 3, a.py], [a.px + 2, a.F - 4], [a.px, a.F - 6]], 'plum', { r: 2 });
    // cowl
    P.poly([[a.hx - 8, a.hy + 7], [a.hx - 8, a.hy - 4], [a.hx - 3, a.hy - 8], [a.hx + 4, a.hy - 7], [a.hx + 7, a.hy], [a.hx + 4, a.hy + 7]], 'dark', { r: 4 });
    P.poly([[a.hx - 2, a.hy - 6], [a.hx + 5, a.hy - 6], [a.hx + 7, a.hy - 1], [a.hx + 7, a.hy + 4], [a.hx + 9, a.hy + 8], [a.hx + 4, a.hy + 9], [a.hx + 1, a.hy + 3], [a.hx - 2, a.hy]], 'bone', { r: 3 });
    P.px(a.hx + 1, a.hy - 1, '#1f1247'); P.px(a.hx + 2, a.hy - 1, '#1f1247'); P.px(a.hx + 1, a.hy - 2, '#b27cf0'); P.px(a.hx + 2, a.hy - 2, '#b27cf0'); P.px(a.hx + 6, a.hy - 1, '#b27cf0'); P.px(a.hx + 7, a.hy + 7, 'bone', 0);
    for (const s of [-1, 1]) { const x = a.hx + (s < 0 ? -2 : 5); P.limb(x, a.hy - 5, 2, x + s * 6, a.hy - 7, 1.8, 'ash'); P.limb(x + s * 6, a.hy - 7, 1.8, x + s * 8, a.hy - 1, 1.3, 'ash'); P.limb(x + s * 8, a.hy - 1, 1.2, x + s * 5, a.hy + 2, .7, 'ash'); }
    arm(P, a.sx - 5, a.sy + 2, h[0], h[1], 'dark', 'bone', { r: 2.7, tone: 1 }); P.poly([[h[0] - 5, h[1] - 2], [h[0] - 2, h[1] + 2], [h[0] - 5, h[1] + 9], [h[0] - 9, h[1] + 2]], 'dark', { r: 3 });
  };

  // ================= registry + cache =====================================================
  const SIZE = {}; HM.LOOK_SIZE = SIZE;       // look -> [w,h,cx,feet]
  const size = l => SIZE[l] || [80, 60, 32, 57];
  const cache = new Map();
  /** paint a look in a pose; returns Paint (works without a DOM, used by tests) */
  HM.paintLook = (look, pose, o = {}) => {
    const [w, h, cx, F] = size(look), P = new HM.Paint(w, h, o.flipLight); P.remap = o.remap || null;
    const fn = LOOKS[look] || LOOKS.fighter; fn(P, anchors(pose, cx, F), o);
    /* the smear: the path of whatever is swung, as one solid streak that thins out backwards. The body itself stays clean. */
    if (pose === 'swing') {
      const top = F - Math.round((F - 4) * .7), got = new Map(); for (let g = 0; g < 7; g++) { const f = .16 + g * .09, Q = new HM.Paint(w, h, o.flipLight); Q.remap = o.remap || null; fn(Q, anchors([0, 1 - f, f], cx, F), o); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (Q.m[i] && !P.m[i] && typeof Q.m[i] !== 'string' && (y < top && x > cx - 15 + g * 2 || x > cx + 12)) got.set(i, [Q.m[i], g]); }
      const seen = new Set(); for (const i of got.keys()) { if (seen.has(i)) continue; const q = [i], lot = []; seen.add(i); while (q.length) { const j = q.pop(); lot.push(j); for (const n of [j - 1, j + 1, j - w, j + w]) if (got.has(n) && !seen.has(n)) { seen.add(n); q.push(n); } } if (lot.length < 14) continue; for (const j of lot) { const [m, g] = got.get(j); P.ghost(j, m, g > 3 ? 4 : g > 1 ? 3 : 2); } }
    }
    return P;
  };
  /** cached canvas for a look/pose. o: {skin,hair,tint,flash,rim,flipLight,remap,key} */
  HM.sprite = (look, pose, o = {}) => {
    const k = [look, pose, o.skin, o.hair, o.tint, o.flash ? 1 : 0, o.rim, o.flipLight ? 1 : 0, o.key || ''].join('|');
    let c = cache.get(k); if (c) { cache.delete(k); cache.set(k, c); return c; } // newest last: the least used go first
    if (o.flash) { const s = HM.sprite(look, pose, { ...o, flash: 0 }); c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const g = c.getContext('2d'); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff6e0'; g.fillRect(0, 0, c.width, c.height); }
    else {
      const P = HM.paintLook(look, pose, o); c = P.canvas({ rim: o.rim, clean: 1, rimSide: o.flipLight ? -1 : 1 });
      if (o.tint) { const g = c.getContext('2d', { willReadFrequently: true }), d = g.getImageData(0, 0, c.width, c.height), t = HM.rgb(o.tint), p = d.data; for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { const l = (p[i] * .35 + p[i + 1] * .5 + p[i + 2] * .15) / 255; if (l > .09) for (let n = 0; n < 3; n++) p[i + n] = p[i + n] * .45 + (l < .5 ? t[n] * l * 2 : t[n] + (255 - t[n]) * (l - .5) * 1.4) * .55; } g.putImageData(d, 0, 0); }
      c.cx = size(look)[2]; c.feet = size(look)[3];
    }
    c.cx = size(look)[2]; c.feet = size(look)[3]; cache.set(k, c); if (cache.size > 560) cache.delete(cache.keys().next().value); return c; // phones have little canvas memory
  };
})(globalThis.HM = globalThis.HM || {});
