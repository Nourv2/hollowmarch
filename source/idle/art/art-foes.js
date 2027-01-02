/* Hollowmarch - enemies, bosses and summoned helpers. Same rules as art.js (painted facing right). */
(function (HM) {
  'use strict';
  const { LOOKS, pick, legs, torso, arm, cape, robe, belt, W, flame } = HM.ArtKit, SIZE = HM.LOOK_SIZE;
  const set = (id, size, fn) => { SIZE[id] = size; LOOKS[id] = fn; };

  // ---------- Ashen Moor -----------------------------------------------------------------
  // Cinder Hound: lean, ember cracks, smoke mane
  set('hound', [60, 42, 28, 39], (P, a) => {
    const F = a.F, x = a.cx + (a.hit ? 4 : a.wind ? -3 : 0), y = F - 15 + a.b, l = a.hit ? 4 : 0, d = a.wind ? 2 : 0;
    P.limb(x - 12, y, 2, x - 20, y - 5 - a.sw * 2, 1.2, 'coal', { tone: 1 }); P.limb(x - 20, y - 5 - a.sw * 2, 1.4, x - 23, y - 10 - a.sw, .8, 'coal', { tone: 1 }); P.px(x - 23, y - 11 - a.sw, 'fire', 3);
    for (const [sx, k] of [[6, l + 2], [-8, -l + 2]]) { P.limb(x + sx, y + 3, 2.4, x + sx + k, y + 9, 1.7, 'coal', {}); P.limb(x + sx + k, y + 9, 1.6, x + sx + k - 1, F - 2, 1.3, 'coal', { edge: 0 }); P.ell(x + sx + k + 1, F - 1, 2.6, 1.4, 'coal'); }
    P.ell(x - 7, y + 1, 7, 5.4, 'coal', { r: 4, tone: 1 }); P.ell(x + 4, y - 1 + d, 8, 6.8, 'coal', { r: 5, tone: 1 });
    for (const [sx, k] of [[9, l], [-10, -l]]) { P.limb(x + sx, y + 3 + (sx > 0 ? d : 0), 3, x + sx + k, y + 9, 2, 'coal', { tone: 1 }); P.limb(x + sx + k, y + 9, 1.9, x + sx + k - 1, F - 2, 1.5, 'coal', { edge: 0, tone: 1 }); P.ell(x + sx + k + 1, F - 1, 3, 1.6, 'coal', { tone: 1 }); }
    for (const [u, v, s, t] of [[-10, -1, -7, 1], [-7, 1, -5, -1], [0, -3, 2, 1], [2, 1, 5, 2], [5, -4, 7, -2]]) P.line(x + u, y + v, x + s, y + t, 'fire', 2);
    P.px(x + 2, y + 1, 'fire', 4); P.px(x - 7, y + 1, 'fire', 4);
    // mane spikes
    for (const [u, v, s, t] of [[-2, -5, -6, -11], [2, -6, -1, -13], [6, -7, 4, -14]]) P.poly([[x + u - 2, y + v + 2], [x + s - a.sw, y + t], [x + u + 3, y + v + 1]], 'dark');
    const hx = x + 14, hy = y - 6 + d + (a.hit ? -1 : 0);
    P.limb(x + 8, y - 2 + d, 4.4, hx - 1, hy + 1, 3.6, 'coal', { tone: 1 });
    P.poly([[hx - 4, hy - 4], [hx + 1, hy - 5], [hx + 5, hy - 2], [hx + 12, hy - .5], [hx + 12, hy + 2], [hx + 4, hy + 3], [hx - 4, hy + 4]], 'coal', { r: 3, tone: 1 });
    const o = a.hit || a.wind ? 3 : 1; P.poly([[hx - 1, hy + 3], [hx + 4, hy + 3], [hx + 10, hy + 2 + o], [hx + 9, hy + 4 + o], [hx, hy + 5]], 'coal', { r: 2, tone: 1 });
    if (o > 1) { P.line(hx + 3, hy + 3, hx + 8, hy + 3, 'fire', 2); P.px(hx + 10, hy + 2, 'bone', 4); P.px(hx + 7, hy + 2, 'bone', 4); P.px(hx + 8, hy + 5, 'bone', 4); } else P.px(hx + 10, hy + 3, 'bone', 4);
    P.px(hx + 3, hy - 1, 'fire', 4); P.px(hx + 4, hy - 1, 'fire', 3); P.poly([[hx - 4, hy - 3], [hx - 6, hy - 9], [hx, hy - 4]], 'dark'); P.poly([[hx - 1, hy - 4], [hx, hy - 9], [hx + 3, hy - 3]], 'dark');
  });
  // Mill Husk: scarecrow on a pole leg, sack head, sickle
  set('husk', [60, 56, 28, 53], (P, a) => {
    const t = a.sw;
    P.limb(a.px, a.py, 1.6, a.cx, a.F - 1, 1.5, 'wood'); P.line(a.cx - 3, a.F, a.cx + 3, a.F, 'wood', 1);
    P.poly([[a.sx - 6, a.sy], [a.sx + 6, a.sy], [a.px + 7 + t, a.F - 7], [a.px + 4, a.F - 4], [a.px + 1, a.F - 8], [a.px - 2, a.F - 4], [a.px - 4, a.F - 8], [a.px - 8 + t, a.F - 5]], 'ash', { r: 5, grad: .5 });
    for (const [x, y] of [[-5, -5], [-1, -8], [4, -5]]) { P.line(a.px + x, a.F + y, a.px + x - 1, a.F + y + 3, 'straw', 3); P.px(a.px + x + 1, a.F + y + 2, 'straw', 2); }
    P.crease(a.sx, a.sy + 2, a.px - 1, a.F - 10, -1); P.poly([[a.sx - 4, a.sy + 5], [a.sx, a.sy + 4], [a.sx + 1, a.sy + 9], [a.sx - 3, a.sy + 10]], 'rust', { edge: 1, tone: -1 }); P.line(a.px - 5, a.py - 2, a.px + 5, a.py - 3, 'straw', 2);
    const f = pick(a, [a.sx + 13, a.sy + 2], [a.sx + 10, a.sy - 3], [a.sx + 14, a.sy + 2]); P.limb(a.sx + 4, a.sy + 1, 2.6, f[0], f[1], 2.2, 'ash', { tone: -1 }); for (const k of [-2, 0, 2]) P.line(f[0], f[1], f[0] + 4, f[1] + k + 1, 'straw', 3);
    P.ell(a.hx, a.hy, 6.6, 7, 'linen', { r: 4 }); P.crease(a.hx - 4, a.hy - 4, a.hx - 2, a.hy + 5, -1);
    P.px(a.hx + 1, a.hy - 1, '#160c10'); P.px(a.hx + 2, a.hy - 1, '#160c10'); P.px(a.hx + 1, a.hy, '#160c10'); P.px(a.hx + 2, a.hy, 'fire', 3); P.px(a.hx + 5, a.hy - 1, '#160c10'); P.px(a.hx + 5, a.hy, 'fire', 3);
    P.line(a.hx, a.hy + 4, a.hx + 6, a.hy + 3, '#160c10'); for (const k of [1, 3, 5]) { P.px(a.hx + k, a.hy + 3, '#160c10'); P.px(a.hx + k, a.hy + 5, '#160c10'); }
    P.line(a.sx - 4, a.sy - 1, a.sx + 5, a.sy - 1, 'wood', 2); P.line(a.sx - 4, a.sy - 2, a.sx + 5, a.sy - 2, 'wood', 3);
    P.poly([[a.hx - 7, a.hy - 3], [a.hx - 5, a.hy - 9], [a.hx + 1, a.hy - 14], [a.hx + 5, a.hy - 8], [a.hx + 7, a.hy - 4]], 'coal', { r: 3, tone: 1 }); P.ell(a.hx, a.hy - 3.5, 10, 2, 'coal', { r: 2, tone: 1 }); P.line(a.hx - 6, a.hy - 5, a.hx + 6, a.hy - 5, 'rust', 2);
    const h = pick(a, [a.sx - 9, a.sy + 8, -98], [a.sx - 9, a.sy - 5, -125], [a.sx + 9, a.sy + 6, -5]); P.rpoly(h[0], h[1], h[2], [[-4, -1], [14, -1], [14, 1], [-4, 1]], 'wood'); P.rpoly(h[0], h[1], h[2], [[12, 2], [16, 1], [18, -6], [15, -13], [14.5, -6], [12, -2]], 'iron', { r: 2 });
    P.limb(a.sx - 5, a.sy + 1, 2.9, h[0], h[1], 2.4, 'ash'); for (const k of [-2, 0, 2]) P.line(h[0], h[1], h[0] + k, h[1] + 3, 'straw', 3);
  });
  // Bonepicker: tall ragged carrion bird, spits bones
  set('crow', [58, 52, 27, 49], (P, a) => {
    const x = a.cx + a.lean, y = a.F - 20 + a.b, F = a.F, wing = a.wind ? -14 : a.hit ? 4 : 0;
    P.poly([[x - 7, y + 4], [x - 19, y + 11 + a.sw], [x - 17, y + 14 + a.sw], [x - 11, y + 12], [x - 12, y + 16], [x - 3, y + 9]], 'indigo', { tone: -1, r: 3 });
    for (const s of [-2, 4]) { P.limb(x + s, y + 7, 1.3, a.cx + s + 1, F - 6, 1, 'rust'); P.line(a.cx + s + 1, F - 6, a.cx + s, F - 1, 'rust', 2); P.line(a.cx + s - 2, F, a.cx + s + 5, F, 'rust', 3); P.px(a.cx + s + 2, F - 1, 'rust', 3); }
    P.ell(x, y, 9.5, 9, 'indigo', { r: 5, tone: -1 }); P.ell(x + 4, y + 3, 5, 5.5, 'dark', { edge: 0, r: 4 });
    for (const k of [0, 2, 4, 6]) P.line(x + 3, y + k, x + 8 - k * .3, y + k - 1, 'bone', 3);
    P.poly([[x - 6, y - 5], [x + 2, y - 3], [x + (wing < 0 ? -2 : 1), y + 5 + wing * .6], [x - 6, y + 11 + wing], [x - 15, y + 13 + wing * 1.6], [x - 12, y + 9 + wing * 1.3], [x - 17, y + 8 + wing * 1.5], [x - 11, y + 3 + wing * .8]], 'indigo', { r: 4 });
    P.crease(x - 5, y - 1, x - 12, y + 9 + wing * 1.3, -1); P.crease(x - 2, y + 1, x - 7, y + 9 + wing, -1);
    const hx = x + 9 + (a.hit ? 3 : 0), hy = y - 14 + (a.hit ? 3 : 0);
    P.limb(x + 5, y - 5, 4, hx - 1, hy + 2, 2.6, 'shell', { tone: 0 }); P.ell(x + 4, y - 6, 6, 3, 'bone', { r: 3, tex: 3, tone: -1 });
    P.ell(hx, hy, 4.6, 4.2, 'bone', { r: 3 }); P.px(hx + 1, hy - 1, '#1a0a10'); P.px(hx + 2, hy - 1, '#ea8a4c'); P.px(hx + 1, hy, '#1a0a10');
    const o = a.hit ? 3 : 0; P.poly([[hx + 3, hy - 2], [hx + 10, hy - 1], [hx + 14, hy + 4], [hx + 9, hy + 2], [hx + 3, hy + 2]], 'straw', { r: 2 }); P.poly([[hx + 2, hy + 2], [hx + 9, hy + 2 + o], [hx + 3, hy + 4 + o * .5]], 'straw', { tone: -1 });
    P.line(hx - 3, hy - 4, hx - 6, hy - 7 - a.sw, 'indigo', 2); P.line(hx - 1, hy - 4, hx - 2, hy - 8, 'indigo', 3); if (o) { P.line(hx + 14, hy + 2, hx + 17, hy + 3, 'bone', 4); }
  });
  // Tarback: armoured beetle with a bubbling tar shell
  set('tarback', [62, 42, 30, 39], (P, a) => {
    const x = a.cx + a.lean, y = a.F - 13 + a.b * .6, F = a.F;
    for (const s of [-13, -5, 4, 11]) { P.limb(x + s, y + 4, 2, x + s + (s < 0 ? -4 : 4), y + 6, 1.7, 'rust', { tone: -1 }); P.limb(x + s + (s < 0 ? -4 : 4), y + 6, 1.6, x + s + (s < 0 ? -5 : 5) + (a.hit ? 1 : 0), F - 1, 1, 'rust'); }
    P.ell(x, y + 4, 15, 5, 'rust', { r: 3, tone: -1 });
    P._mask((u, v) => ((u - x + 2) / 18) ** 2 + ((v - y - 4) / 16) ** 2 <= 1 && v < y + 6, x - 20, y - 12, x + 18, y + 7, 'coal', { r: 7, tone: 1 });
    P.crease(x - 2, y - 12, x - 3, y + 5, -2); P.crease(x - 1, y - 12, x - 2, y + 4, 1);
    for (const [u, v, r] of [[-11, -1, 2.6], [-7, -6, 2], [5, -5, 2.8], [10, 0, 2], [-14, 3, 1.5], [3, 1, 1.5]]) { P.ell(x + u, y + v, r, r, 'rust', { r: 2 }); P.px(x + u - 1, y + v - 1, 'fire', 4); }
    for (const [u, v, l] of [[-16, 5, 3], [-8, 6, 5], [2, 6, 4], [9, 6, 3]]) P.line(x + u, y + v, x + u, y + v + l - a.sw, 'coal', 2);
    const hx = x + 17 + (a.hit ? 3 : 0), hy = y + 3; P.ell(hx, hy, 5.5, 5, 'rust', { r: 4 });
    const o = a.wind ? 4 : a.hit ? 0 : 1.5; P.poly([[hx + 2, hy - 1], [hx + 7, hy - 5 - o], [hx + 13, hy - 2 - o * .5], [hx + 9, hy - 2 - o * .5], [hx + 5, hy + 1]], 'bone', { r: 2 }); P.poly([[hx + 2, hy + 2], [hx + 7, hy + 4 + o], [hx + 13, hy + 1 + o * .5], [hx + 9, hy + 1 + o * .4], [hx + 5, hy + 1]], 'bone', { r: 2, tone: -1 });
    P.px(hx + 1, hy - 2, 'fire', 4); P.px(hx + 2, hy - 2, 'fire', 3); P.px(hx - 1, hy - 3, 'fire', 3); P.line(hx, hy - 4, hx + 3, hy - 10, 'rust', 3); P.px(hx + 4, hy - 10, 'rust', 4);
  });
  // Ashwife: stooped crone with ember kettle and crooked staff
  set('ashwife', [60, 54, 28, 51], (P, a) => {
    const h = pick(a, [a.sx + 11, a.sy + 9, -84], [a.sx + 6, a.sy + 4, -108], [a.sx + 14, a.sy + 6, -60]);
    const [tx, ty] = W.staff(P, h[0], h[1], h[2], 18, 11); P.limb(tx, ty, 1.5, tx + 5, ty - 4, 1.3, 'wood'); P.limb(tx + 5, ty - 4, 1.3, tx + 8, ty, 1, 'wood'); P.ell(tx + 7, ty + 4, 2.6, 2.6, 'fire', { r: 3, tone: 1 });
    P.ell(a.sx - 5, a.sy + 2, 8, 7, 'ash', { r: 5 }); // hump
    robe(P, a, 'ash', { w: 9 }); for (const [u, v] of [[-6, -10], [3, -12], [-1, -6]]) P.poly([[a.px + u, a.F + v], [a.px + u + 4, a.F + v - 1], [a.px + u + 4, a.F + v + 4], [a.px + u - 1, a.F + v + 3]], 'rust', { edge: 1, tone: -1 });
    const hx = a.hx + 4, hy = a.hy + 4; P.ell(hx, hy, 5.3, 5.4, 'moss', { r: 4, tone: 1 }); P.poly([[hx + 3, hy], [hx + 9, hy + 3], [hx + 4, hy + 4]], 'moss', { r: 2, tone: 1 });
    P.px(hx + 2, hy - 1, 'fire', 4); P.px(hx + 5, hy - 1, 'fire', 4); P.line(hx + 1, hy - 3, hx + 6, hy - 2, 'moss', 0); P.line(hx + 1, hy + 5, hx + 5, hy + 4, 'moss', 0);
    P.poly([[hx, hy - 5], [hx - 2, hy + 1], [hx - 4, hy + 11], [hx - 8, hy + 14], [hx - 9, hy + 2], [hx - 6, hy - 5]], 'hair2', { r: 3 });
    P.poly([[hx - 9, hy + 1], [hx - 8, hy - 6], [hx - 2, hy - 10], [hx + 5, hy - 8], [hx + 8, hy - 3], [hx + 2, hy - 5], [hx - 4, hy - 2]], 'rust', { r: 4, tone: -1 }); P.line(hx - 1, hy - 5, hx + 6, hy - 4, 'straw', 2);
    arm(P, a.sx - 4, a.sy + 4, h[0], h[1], 'ash', 'moss', { r: 2.7 });
  });
  // Rust Knight: hollow plate armour, flame inside, halberd
  set('rustknight', [86, 64, 34, 61], (P, a) => {
    cape(P, a, 'dark', 26, 12, { tatter: 1 });
    const h = pick(a, [a.sx + 9, a.sy + 9, -82], [a.sx + 1, a.sy + 1, -125], [a.sx + 12, a.sy + 7, -14]);
    legs(P, a, 'dark', 'rust', { w: 3.2, spread: 5 }); torso(P, a, 'dark', { top: 8.5, waist: 6, hip: 6.5, tone: 1 }); P.poly([[a.sx - 5, a.sy - 1], [a.sx + 7, a.sy - 1], [a.sx + 5, a.sy + 5], [a.sx + 1, a.sy + 7], [a.sx - 3, a.sy + 5]], 'rust', { r: 4 }); P.poly([[a.px - 7, a.py - 1], [a.px - 2, a.py - 2], [a.px - 3, a.py + 4], [a.px - 7, a.py + 4]], 'rust', { r: 3 }); P.poly([[a.px + 3, a.py - 2], [a.px + 7, a.py - 1], [a.px + 7, a.py + 4], [a.px + 4, a.py + 4]], 'rust', { r: 3, tone: -1 });
    P.poly([[a.px - 4, a.py - 2], [a.px + 4, a.py - 2], [a.px + 3, a.F - 6], [a.px, a.F - 9], [a.px - 3, a.F - 5]], 'dark', { r: 3, tone: 1 }); P.line(a.sx + 1, a.sy, a.sx + 1, a.py - 5, 'rust', 4);
    for (const [u, v] of [[-4, 4], [3, 7], [5, 3]]) { P.px(a.sx + u, a.sy + v, 'iron', 3); P.px(a.sx + u + 1, a.sy + v, 'iron', 2); } belt(P, a, 'iron', 0);
    flame(P, a.hx + 1, a.hy - 4, 4, 10, a.sw);
    P.poly([[a.hx - 7, a.hy - 1], [a.hx - 5, a.hy - 7], [a.hx, a.hy - 5], [a.hx + 5, a.hy - 7], [a.hx + 8, a.hy], [a.hx + 10, a.hy + 3], [a.hx + 6, a.hy + 7], [a.hx - 5, a.hy + 7]], 'rust', { r: 4 });
    P.poly([[a.hx - 1, a.hy - 1], [a.hx + 8, a.hy - 1], [a.hx + 8, a.hy + 1.5], [a.hx - 1, a.hy + 1.5]], 'fire', { flat: 2, edge: 0 }); P.px(a.hx + 1, a.hy, 'fire', 4); P.px(a.hx + 5, a.hy, 'fire', 4); P.px(a.hx + 2, a.hy, 'fire', 3); P.line(a.hx + 3, a.hy - 1, a.hx + 3, a.hy + 5, 'rust', 1);
    P.ell(a.sx + 7, a.sy, 4, 3.5, 'rust', { r: 3, tone: -1 });
    P.rpoly(h[0], h[1], h[2], [[-14, -1.2], [24, -1.2], [24, 1.2], [-14, 1.2]], 'wood'); P.rpoly(h[0], h[1], h[2], [[23, -1.8], [32, 0], [23, 1.8]], 'iron', { r: 2 }); P.rpoly(h[0], h[1], h[2], [[15, 1], [14, 7], [19, 10], [24, 7], [22, 1]], 'iron', { r: 3 }); P.rpoly(h[0], h[1], h[2], [[18, -1], [17, -6], [21, -1]], 'iron');
    arm(P, a.sx - 7, a.sy + 2, h[0] - 1, h[1] + 1, 'dark', 'iron', { r: 2.9, tone: 1 }); P.ell(a.sx - 7, a.sy, 5, 4.2, 'rust', { r: 4, tone: 0 }); P.poly([[a.sx - 10, a.sy - 2], [a.sx - 13, a.sy - 8], [a.sx - 6, a.sy - 4]], 'rust');
  });
  // Cinderling: small ember imp
  set('cinderling', [40, 38, 19, 35], (P, a) => {
    const x = a.cx + a.lean, F = a.F, y = F - 12 + a.b; flame(P, x - 1, y - 7, 5, 9, a.sw, 1);
    P.limb(x - 2, y + 5, 2, x - 4, F - 1, 1.6, 'coal', { tone: 1 }); P.limb(x + 3, y + 5, 2, x + 4, F - 1, 1.6, 'coal', { tone: 1 }); P.ell(x - 3, F - 1, 2.8, 1.3, 'coal', { tone: 1 }); P.ell(x + 5, F - 1, 2.8, 1.3, 'coal', { tone: 1 });
    P.limb(x - 5, y + 4, 1.4, x - 11, y + 2 - a.sw * 2, .9, 'rust'); P.px(x - 12, y + 1 - a.sw * 2, 'fire', 4);
    P.ell(x, y + 2, 5, 5.5, 'rust', { r: 4, tone: -1 }); P.ell(x + 1, y - 5, 7, 5.8, 'rust', { r: 4 });
    P.poly([[x - 5, y - 8], [x - 11, y - 13], [x - 2, y - 10]], 'coal', { tone: 2 }); P.poly([[x + 4, y - 9], [x + 9, y - 15], [x + 7, y - 7]], 'coal', { tone: 2 });
    P.ell(x + 2, y - 6, 1.6, 1.8, 'fire', { flat: 4 }); P.ell(x + 6, y - 6, 1.4, 1.8, 'fire', { flat: 4 }); P.px(x + 3, y - 6, '#2b0f16'); P.px(x + 6, y - 6, '#2b0f16'); P.line(x + 1, y - 2, x + 6, y - 2, '#2b0f16'); P.px(x + 2, y - 3, 'bone', 4); P.px(x + 5, y - 3, 'bone', 4);
    const h = pick(a, [x + 8, y + 2], [x + 2, y - 11], [x + 12, y + 1]); arm(P, x + 2, y + 1, h[0], h[1], 'rust', 'rust', { r: 1.5 }); if (!a.hit) flame(P, h[0], h[1] - 1, 2.4, 5, a.sw);
  });
  // ---------- Drowned Chapel --------------------------------------------------------------
  // Drowned Acolyte: bloated hood, censer of candles
  set('acolyte', [62, 56, 28, 53], (P, a) => {
    const h = pick(a, [a.sx + 11, a.sy + 8, -86], [a.sx + 7, a.sy + 2, -106], [a.sx + 14, a.sy + 4, -58]);
    const [tx, ty] = W.staff(P, h[0], h[1], h[2], 17, 14, 'iron'); P.line(tx - 5, ty, tx + 5, ty, 'gold', 3); P.line(tx - 5, ty + 1, tx + 5, ty + 1, 'gold', 1); for (const k of [-4, 0, 4]) { P.line(tx + k, ty - 1, tx + k, ty - 3 - (k ? 0 : 2), 'wax', 3); P.px(tx + k, ty - 4 - (k ? 0 : 2), 'fire', 4); P.px(tx + k, ty - 5 - (k ? 0 : 2) - a.sw * (k ? 1 : 0), 'fire', 3); }
    robe(P, a, 'drown', { w: 9, tone: -1 }); P.poly([[a.px - 1, a.py - 6], [a.px + 4, a.py - 6], [a.px + 6, a.F - 3], [a.px + 1, a.F - 3]], 'indigo', { r: 3 }); P.line(a.px + 2, a.py - 3, a.px + 3, a.F - 6, 'gold', 2); P.line(a.px + 1, a.py, a.px + 5, a.py, 'gold', 2);
    P.ell(a.hx + 1, a.hy + 1, 5.5, 6, 'drown', { r: 4, tone: 1 }); P.ell(a.hx + 2, a.hy, 1.6, 1.8, 'indigo', { flat: 0, edge: 0 }); P.ell(a.hx + 6, a.hy, 1.3, 1.8, 'indigo', { flat: 0, edge: 0 }); P.px(a.hx + 2, a.hy, 'gold', 4); P.px(a.hx + 5, a.hy, 'gold', 4); P.ell(a.hx + 4, a.hy + 4.5, 1.5, 1.6, 'indigo', { flat: 0, edge: 0 });
    P.poly([[a.hx + 7, a.hy - 2], [a.hx + 3, a.hy - 8], [a.hx - 1, a.hy - 13], [a.hx - 4, a.hy - 8], [a.hx - 8, a.hy - 3], [a.hx - 8, a.hy + 6], [a.hx - 2, a.hy + 9], [a.hx - 2, a.hy + 1], [a.hx, a.hy - 3]], 'indigo', { r: 4 }); P.line(a.hx, a.hy - 4, a.hx + 6, a.hy - 2, 'gold', 2);
    for (const [u, v] of [[-7, 7], [-4, 9]]) P.line(a.hx + u, a.hy + v, a.hx + u - 1, a.hy + v + 5 + a.sw, 'eel', 3);
    arm(P, a.sx - 4, a.sy + 2, h[0], h[1], 'indigo', 'drown', { r: 2.8 }); P.poly([[h[0] - 5, h[1] - 2], [h[0] - 2, h[1] + 2], [h[0] - 5, h[1] + 9], [h[0] - 10, h[1] + 3]], 'indigo', { r: 3 });
  });
  // Bell Crab
  set('bellcrab', [70, 54, 33, 51], (P, a) => {
    const x = a.cx + a.lean * .6, F = a.F, y = F - 12 + a.b * .6;
    for (const s of [-12, -6, 6, 12]) { const k = s < 0 ? -1 : 1; P.limb(x + s, y + 3, 2, x + s + k * 5, y + 3, 1.8, 'shell', { tone: -1 }); P.limb(x + s + k * 5, y + 3, 1.7, x + s + k * 6, F - 1, .9, 'shell'); }
    // bell
    P.poly([[x - 15, y + 2], [x - 13, y - 3], [x - 11, y - 14], [x - 7, y - 21], [x, y - 23.5], [x + 5, y - 21], [x + 9, y - 14], [x + 11, y - 3], [x + 13, y + 2]], 'gold', { r: 7, tone: -1 }); P.line(x - 14, y, x + 12, y, 'gold', 1); P.line(x - 13, y - 3, x + 11, y - 3, 'gold', 3); P.line(x - 10, y - 15, x + 8, y - 15, 'gold', 1); P.line(x - 10, y - 14, x + 8, y - 14, 'gold', 3);
    P.ell(x - 1, y - 25, 3, 2.6, 'gold', { r: 2 }); P.px(x - 1, y - 25, '#14101e'); P.crease(x + 4, y - 13, x + 7, y - 6, -2); P.crease(x + 7, y - 6, x + 4, y - 4, -2);
    for (const [u, v] of [[-9, -9], [-6, -6], [-11, -5], [2, -18], [5, -2]]) { P.px(x + u, y + v, 'eel', 3); P.px(x + u + 1, y + v, 'eel', 2); P.px(x + u, y + v + 1, 'eel', 2); }
    P.ell(x + 1, y + 4, 13, 5, 'shell', { r: 4 }); for (const k of [6, 11]) { P.line(x + k, y + 1, x + k + 1, y - 3, 'shell', 3); P.ell(x + k + 1, y - 4, 1.7, 1.7, 'wax', { flat: 4 }); P.px(x + k + 2, y - 4, '#14101e'); }
    const claw = (cx, cy, s, t) => { P.ell(cx, cy, 5.5 * s, 4.6 * s, 'shell', { r: 4, tone: t }); const o = a.wind ? 4 : a.hit ? 0 : 1.5; P.poly([[cx + 1, cy - 4 * s], [cx + 8 * s, cy - 6 * s - o], [cx + 12 * s, cy - 1 * s - o * .4], [cx + 6 * s, cy - 1]], 'shell', { r: 3, tone: t }); P.poly([[cx + 2, cy + 2], [cx + 6 * s, cy + 1], [cx + 11 * s, cy + 1 + o * .6], [cx + 7 * s, cy + 5 * s]], 'shell', { r: 2, tone: t - 1 }); };
    const e = a.hit ? 6 : a.wind ? -2 : 0; P.limb(x + 9, y + 3, 2, x + 15 + e, y - 2, 2, 'shell', { tone: -1 }); claw(x + 17 + e, y - 6, .8, -1); P.limb(x + 5, y + 6, 2.3, x + 13 + e, y + 5, 2.3, 'shell'); claw(x + 15 + e, y + 3, 1.05, 0);
  });
  // Lantern Eel
  set('eel', [58, 48, 24, 45], (P, a) => {
    const x = a.cx, F = a.F, e = a.hit ? 7 : a.wind ? -4 : 0, pts = [[x - 16, F - 3], [x - 8, F - 4 + a.sw], [x + 1, F - 4], [x + 4, F - 10], [x - 1 - a.sw, F - 17], [x - 2 + e * .4, F - 24 + a.b], [x + 4 + e, F - 30 + a.b]];
    P.ell(x - 1, F - 1, 17, 2, 'indigo', { tone: 1, r: 2 });
    for (let i = 1; i < pts.length; i++) { const [p, q] = [pts[i - 1], pts[i]]; P.limb(p[0], p[1], 1.2 + i * .75, q[0], q[1], 1.9 + i * .75, 'eel', { edge: i > 1 && i < 4 ? 1 : 0, r: 5 }); }
    for (let i = 2; i < 6; i++) { const [u, v] = pts[i]; P.poly([[u - 4, v - 2], [u - 11, v - 3 - a.sw], [u - 5, v + 4]], 'indigo', { tone: 2, r: 2 }); P.px(u + 1, v + 1, 'gold', 3); P.px(u + 2, v - 2, 'gold', 2); }
    const [hx, hy] = [x + 7 + e, F - 31 + a.b], o = a.hit || a.wind ? 4 : 1;
    P.ell(hx, hy, 6.5, 5.4, 'eel', { r: 4 }); P.poly([[hx + 1, hy - 4], [hx + 9, hy - 3], [hx + 13, hy], [hx + 2, hy + 1]], 'eel', { r: 3 }); P.poly([[hx, hy + 1], [hx + 10, hy + 1 + o], [hx + 8, hy + 3 + o], [hx, hy + 5]], 'eel', { r: 2, tone: -1 });
    if (o > 1) P.poly([[hx + 1, hy + 1], [hx + 10, hy + 1], [hx + 8, hy + 3], [hx + 2, hy + 3]], 'blood', { edge: 0, flat: 1 }); for (const k of [4, 7, 10]) { P.px(hx + k, hy + 1, 'bone', 4); if (o > 1) P.px(hx + k - 1, hy + o, 'bone', 4); }
    P.ell(hx + 3, hy - 2, 1.8, 1.8, 'gold', { flat: 4 }); P.px(hx + 4, hy - 2, '#14101e'); P.limb(hx - 1, hy - 5, 1, hx + 4, hy - 12 - a.sw, .8, 'eel'); P.limb(hx + 4, hy - 12 - a.sw, .8, hx + 10, hy - 10 - a.sw, .7, 'eel'); P.ell(hx + 11, hy - 8 - a.sw, 2.4, 2.4, 'fire', { r: 3, tone: 1 });
  });
  // Choir of Three: floating skulls sharing one ribbon
  set('choir', [54, 54, 26, 51], (P, a) => {
    const sk = (x, y, s, o, t) => { P.ell(x, y, 5.5 * s, 5.2 * s, 'bone', { r: 4, tone: t }); P.poly([[x - 1 * s, y + 2 * s], [x + 5 * s, y + 2 * s], [x + 4 * s, y + 5 * s], [x - 1, y + 5 * s]], 'bone', { edge: 0, r: 2, tone: t }); P.poly([[x, y + 5 * s + o], [x + 4 * s, y + 5 * s + o], [x + 3 * s, y + 7 * s + o], [x, y + 7 * s + o]], 'bone', { edge: 0, r: 2, tone: t - 1 }); P.ell(x + 1, y, 1.5 * s, 1.7 * s, 'indigo', { flat: 0, edge: 0 }); P.ell(x + 4.5 * s, y, 1.1 * s, 1.6 * s, 'indigo', { flat: 0, edge: 0 }); P.px(x + 1, y, 'cyan', 3); P.px(x + 4.5 * s, y, 'cyan', 3); };
    const x = a.cx + a.lean, y = a.F - 24, o = a.hit ? 3 : a.wind ? 0 : 1, q = a.sw;
    P.poly([[x - 7, y + 2], [x + 8, y + 2], [x + 6, y + 12], [x + 9 + q, y + 20], [x + 3, y + 16], [x + 1 - q, y + 23], [x - 3, y + 15], [x - 8 - q, y + 20], [x - 5, y + 10]], 'indigo', { r: 5, grad: .4, tone: 1 }); P.crease(x, y + 5, x, y + 18, -1); P.line(x - 5, y + 7, x + 6, y + 7, 'gold', 2);
    sk(x - 9, y - 4 + q, .95, o, -1); sk(x + 7, y - 6 - q, .95, o, -1); sk(x - 1, y - 13 + a.b, 1.25, o, 0);
    P.poly([[x - 7, y - 18 + a.b], [x + 5, y - 18 + a.b], [x + 6, y - 20 + a.b], [x + 3, y - 19 + a.b], [x - 1, y - 23 + a.b], [x - 5, y - 19 + a.b], [x - 8, y - 20 + a.b]], 'gold', { r: 2 });
  });
  // Wax Saint: melting figure, candle head, heals others
  set('waxsaint', [54, 58, 26, 55], (P, a) => {
    const F = a.F; P.poly([[a.sx - 6, a.sy], [a.sx + 6, a.sy], [a.px + 7, a.F - 8], [a.px + 12, F - 2], [a.px + 8, F], [a.px - 9, F], [a.px - 12, F - 2], [a.px - 7, a.F - 8]], 'wax', { r: 6, grad: .5, tone: -1 });
    for (const [u, v, l] of [[-5, 4, 9], [-1, 6, 12], [4, 3, 8], [6, 10, 7]]) { P.line(a.sx + u, a.sy + v, a.sx + u, a.sy + v + l, 'wax', 4); P.line(a.sx + u + 1, a.sy + v, a.sx + u + 1, a.sy + v + l, 'wax', 1); P.ell(a.sx + u, a.sy + v + l, 1.4, 1.6, 'wax', { r: 2 }); }
    for (const [u, l] of [[-9, 5], [9, 4], [-5, 3]]) { P.line(a.px + u, F - 2, a.px + u, F - 2 - l, 'wax', 3); P.px(a.px + u, F - 3 - l, 'fire', 3); P.px(a.px + u, F - 4 - l, 'fire', 4); }
    P.poly([[a.hx - 5, a.hy - 6], [a.hx + 5, a.hy - 7], [a.hx + 6, a.hy + 6], [a.hx - 5, a.hy + 6]], 'wax', { r: 4 }); P.line(a.hx, a.hy - 1, a.hx + 1, a.hy - 1, 'wax', 0); P.line(a.hx + 4, a.hy - 1, a.hx + 5, a.hy - 1, 'wax', 0); P.line(a.hx, a.hy, a.hx, a.hy + 3, 'wax', 1); P.line(a.hx + 2, a.hy + 4, a.hx + 4, a.hy + 4, 'wax', 0); P.line(a.hx - 4, a.hy - 6, a.hx - 4, a.hy + 1, 'wax', 4);
    P.ell(a.hx, a.hy - 7, 6, 2, 'wax', { r: 2 }); P.px(a.hx, a.hy - 8, '#1a1016'); flame(P, a.hx, a.hy - 8, 2.6, 7, a.sw);
    for (let i = 0; i < 12; i++) { const k = i / 12 * 6.28; if (Math.sin(k) < .55) P.px(a.hx + Math.cos(k) * 11, a.hy - 5 + Math.sin(k) * 11, 'gold', i % 2 ? 3 : 2); }
    const r = pick(a, 0, -8, 2); arm(P, a.sx + 4, a.sy + 2, a.sx + 11, a.sy + 2 + r, 'wax', 'wax', { r: 2, tone: -1 }); arm(P, a.sx - 4, a.sy + 2, a.sx + 8, a.sy + 7 + r, 'wax', 'wax', { r: 2.3 });
  });
  // Anchor Brute: drowned docker swinging a ship's anchor
  set('anchor', [98, 72, 44, 67], (P, a) => {
    legs(P, a, 'dark', 'dark', { w: 4, spread: 6 }); const w = a.b * .4;
    P.poly([[a.sx - 11, a.sy + 1], [a.sx - 7, a.sy - 5], [a.sx + 7, a.sy - 5], [a.sx + 11, a.sy + 1], [a.px + 10 + w, a.py - 3], [a.px + 7, a.py + 4], [a.px - 8, a.py + 4], [a.px - 10 - w, a.py - 3]], 'drown', { r: 7 });
    P.poly([[a.px - 9, a.py - 1], [a.px + 9, a.py - 1], [a.px + 8, a.py + 7], [a.px - 9, a.py + 7]], 'indigo', { r: 3 }); P.line(a.px - 9, a.py - 1, a.px + 9, a.py - 1, 'gold', 2); P.crease(a.sx + 2, a.sy, a.sx + 2, a.sy + 8, -1);
    for (let i = 0; i < 9; i++) P.px(a.sx - 8 + i * 2, a.sy - 2 + i * 1.3, 'iron', i % 2 ? 4 : 2); for (const [u, v] of [[-7, 6], [-5, 9], [6, 8]]) { P.ell(a.sx + u, a.sy + v, 1.6, 1.5, 'bone', { r: 2, tone: -1 }); }
    const hx = a.hx + 3, hy = a.hy + 1; P.ell(hx, hy, 5.6, 5.6, 'drown', { r: 4, tone: 1 }); P.px(hx + 1, hy, 'gold', 4); P.px(hx + 4, hy, 'gold', 4); P.line(hx, hy - 2, hx + 5, hy - 2, 'drown', 0);
    for (const [u, l] of [[-2, 7], [1, 9], [4, 8], [6, 5]]) P.limb(hx + u, hy + 3, 1.3, hx + u + (a.sw ? 1 : 0), hy + 2 + l, .8, 'eel'); P.poly([[hx - 6, hy - 1], [hx - 5, hy - 6], [hx + 4, hy - 7], [hx + 7, hy - 2]], 'indigo', { r: 3, tone: 1 }); P.line(hx - 6, hy - 2, hx + 7, hy - 2, 'iron', 2);
    const h = pick(a, [a.sx - 13, a.sy + 13, -106], [a.sx - 11, a.sy - 1, -128], [a.sx + 14, a.sy + 9, 8]), L = 21;
    P.rpoly(h[0], h[1], h[2], [[-5, -1.5], [L, -1.5], [L, 1.5], [-5, 1.5]], 'iron'); P.rpoly(h[0], h[1], h[2], [[2, -5], [4, -5], [4, 5], [2, 5]], 'wood');
    P.rpoly(h[0], h[1], h[2], [[L - 1, -2], [L - 3, -8], [L - 9, -12], [L - 8, -15], [L, -11], [L + 4, -4], [L + 5, 0], [L + 4, 4], [L, 11], [L - 8, 15], [L - 9, 12], [L - 3, 8], [L - 1, 2]], 'iron', { r: 3 });
    arm(P, a.sx + 9, a.sy + 2, a.hit ? h[0] + 2 : a.sx + 13, a.hit ? h[1] - 1 : a.sy + 12, 'drown', 'drown', { r: 3.3, tone: -1 }); arm(P, a.sx - 9, a.sy + 1, h[0], h[1], 'drown', 'drown', { r: 3.9 });
  });
  // ---------- Bosses ----------------------------------------------------------------------
  // Old Grist: a walking mill; two millstones and timber, slow and crushing
  set('grist', [104, 92, 46, 88], (P, a) => {
    const F = a.F, x = a.cx + a.lean * 1.3, y = F - 40 + a.b + (a.hit ? 2 : 0);
    for (const [s, k] of [[9, a.hit ? 4 : 0], [-11, 0]]) { P.limb(x + s, y + 17, 6, a.cx + s + (s > 0 ? 3 : -3) + k, F - 9, 5.5, 'wood', { r: 5, tone: s > 0 ? -1 : 0 }); P.poly([[a.cx + s - 8 + (s > 0 ? 3 : -3) + k, F - 9], [a.cx + s + 7 + (s > 0 ? 3 : -3) + k, F - 9], [a.cx + s + 11 + (s > 0 ? 3 : -3) + k, F], [a.cx + s - 9 + (s > 0 ? 3 : -3) + k, F]], 'stone', { r: 4, tex: 9 }); P.line(a.cx + s - 6 + k, F - 14, a.cx + s + 5 + k, F - 14, 'iron', 3); }
    // far arm
    const f = pick(a, [x + 30, y + 16], [x + 24, y - 12], [x + 34, y + 20]); P.limb(x + 18, y - 4, 5, (x + 18 + f[0]) / 2 + 4, (y + f[1]) / 2, 4.5, 'wood', { tone: -1 }); P.limb((x + 18 + f[0]) / 2 + 4, (y + f[1]) / 2, 4.5, f[0], f[1], 4.5, 'wood', { tone: -1 }); P.ell(f[0], f[1] + 2, 8, 8, 'stone', { r: 6, tone: -1, tex: 9 });
    // timber back and wheat sacks
    P.poly([[x - 20, y - 14], [x - 14, y - 26], [x + 12, y - 26], [x + 20, y - 14], [x + 16, y + 20], [x - 17, y + 20]], 'wood', { r: 8 }); for (const k of [-10, -2, 6]) P.crease(x + k, y - 24, x + k, y + 18, -1);
    // great millstone belly
    P.ell(x + 2, y + 1, 19, 19, 'stone', { r: 8, tex: 11 }); P.ell(x + 2, y + 1, 14.5, 14.5, 'stone', { r: 3, tone: 0 });
    for (let i = 0; i < 8; i++) { const k = (i + (a.b ? .5 : 0) * .5) / 8 * 6.283; P.crease(x + 2 + Math.cos(k) * 6, y + 1 + Math.sin(k) * 6, x + 2 + Math.cos(k + .35) * 13, y + 1 + Math.sin(k + .35) * 13, -2); }
    P.ell(x + 2, y + 1, 5.4, 5.4, 'fire', { r: 5, tone: 0, edge: 2 }); P.ell(x + 2, y + 1, 2.6, 2.6, 'fire', { flat: 4, edge: 0 });
    // head: mill cap with grille jaw
    const hx = x + 9, hy = y - 25 + (a.hit ? 2 : 0); P.poly([[hx - 12, hy + 2], [hx - 10, hy - 9], [hx, hy - 17], [hx + 10, hy - 9], [hx + 12, hy + 2]], 'rust', { r: 6, tone: -1 }); for (const k of [-6, 0, 6]) P.crease(hx + k, hy - 11, hx + k * 1.5, hy, -1);
    P.poly([[hx - 9, hy + 1], [hx + 10, hy + 1], [hx + 11, hy + 9], [hx + 8, hy + 14], [hx - 6, hy + 14], [hx - 9, hy + 9]], 'stone', { r: 5, tex: 9 }); P.poly([[hx - 2, hy + 3], [hx + 3, hy + 4], [hx + 3, hy + 6], [hx - 2, hy + 6]], 'fire', { flat: 3, edge: 1 }); P.poly([[hx + 6, hy + 4], [hx + 10, hy + 3], [hx + 10, hy + 6], [hx + 6, hy + 6]], 'fire', { flat: 3, edge: 1 }); P.px(hx + 1, hy + 5, 'fire', 4); P.px(hx + 8, hy + 5, 'fire', 4); for (let k = -3; k < 9; k += 2) P.line(hx + k, hy + 9, hx + k, hy + 12, '#140c12');
    // near arm + hammer stone
    const h = pick(a, [x - 24, y + 20], [x - 22, y - 26], [x + 30, y + 24]); const ex = a.hit ? x + 6 : x - 30, ey = a.hit ? y + 8 : a.wind ? y - 10 : y + 4;
    P.limb(x - 18, y - 8, 7, ex, ey, 6, 'wood', { r: 6 }); P.limb(ex, ey, 6, h[0], h[1], 5.5, 'wood', { r: 5, edge: 1 }); P.ell(x - 18, y - 11, 10, 8.5, 'stone', { r: 7, tex: 9 }); P.crease(x - 23, y - 13, x - 15, y - 7, -2); P.crease(x - 15, y - 7, x - 17, y - 4, -2);
    P.ell(h[0], h[1] + 2, 10.5, 10.5, 'stone', { r: 7, tex: 9 }); P.ell(h[0], h[1] + 2, 3, 3, 'dark', { r: 2 }); P.crease(h[0] - 8, h[1], h[0] - 4, h[1] + 2, -2); P.crease(h[0] + 4, h[1] + 3, h[0] + 8, h[1] + 7, -2);
    for (const [u, v] of [[-26, -18], [-20, -20], [-14, -18]]) { P.line(x + u, y + v, x + u - 2, y + v - 6 - a.sw, 'moss', 3); P.line(x + u + 1, y + v, x + u + 2, y + v - 5, 'moss', 2); }
  });
  // Sister Chaff: a tall straw reaper whose arms are torn sail blades
  set('chaff', [112, 108, 52, 104], (P, a) => {
    const F = a.F, x = a.cx + a.lean * 1.6, y = F - 52 + a.b * 2, q = a.sw;
    const sail = (sx, sy, an, L, t) => { P.rpoly(sx, sy, an, [[0, -1.3], [L, -1], [L, 1], [0, 1.3]], 'wood', { tone: t }); P.rpoly(sx, sy, an, [[L * .25, 1], [L * .3, 9], [L * .55, 8], [L * .6, 10], [L * .9, 8], [L + 1, 1]], 'linen', { r: 4, tone: t }); for (let k = .35; k < 1; k += .16) { const [[p, r], [s, v]] = P.rot(sx, sy, an, [[L * k, 1], [L * k, 8]]); P.crease(p, r, s, v, -1); } P.rpoly(sx, sy, an, [[L * .2, -1.5], [L * .95, -3.5], [L + 5, -.5], [L, 1]], 'iron', { r: 2, tone: t }); };
    const A = pick(a, [-25 + q * 3, -150 - q * 3, -60, -120], [-70, -165, -100, -135], [12, -25, -8, -45]);
    sail(x + 4, y + 1, A[2], 34, -1); sail(x - 2, y + 1, A[3], 32, -1);
    // skirt of straw
    P.poly([[x - 4, y + 10], [x + 4, y + 10], [x + 9, y + 28], [x + 14 + q * 2, F - 4], [x + 8 + q, F - 8], [x + 5, F], [x + 1, F - 7], [x - 4, F], [x - 7, F - 7], [x - 14 + q * 2, F - 3], [x - 9, y + 28]], 'straw', { r: 6, grad: .5 });
    for (const [u, v] of [[-7, -11], [-3, -4], [1, 2], [5, 9]]) { P.crease(x + u * .4, y + 14, x + v, F - 8, -1); P.crease(x + u * .4 + 1, y + 16, x + v + 2, F - 12, 1); }
    P.poly([[x - 7, y - 3], [x + 7, y - 3], [x + 3, y + 8], [x + 5, y + 13], [x - 5, y + 13], [x - 3, y + 8]], 'rust', { r: 4, tone: -1 }); for (const k of [0, 3, 6]) { P.line(x - 2, y + k, x + 3, y + k + 1, 'bone', 3); } P.line(x - 5, y + 12, x + 5, y + 12, 'straw', 4); P.line(x - 5, y + 13, x + 5, y + 13, 'straw', 1);
    // head: cracked porcelain face, hair of wheat ears
    const hx = x + 3, hy = y - 13; for (const [u, v] of [[-9, 2], [-11, -4], [-10, -10], [-6, -15], [0, -17], [5, -15]]) { P.limb(hx - 1, hy - 2, 1.4, hx + u, hy + v - q * .7, 1, 'straw'); P.ell(hx + u, hy + v - q * .7, 1.8, 2.6, 'straw', { r: 2, tone: 1 }); }
    P.limb(x + 1, y - 4, 2, hx, hy + 5, 2, 'straw'); P.ell(hx, hy, 7, 8, 'bone', { r: 5, tone: 0 }); P.poly([[hx, hy - 2], [hx + 3, hy - 1], [hx + 2, hy + 1], [hx, hy + 1]], 'cyan', { flat: 0, edge: 0 }); P.poly([[hx + 4, hy - 1], [hx + 7, hy - 2], [hx + 6, hy + 1], [hx + 4, hy + 1]], 'cyan', { flat: 0, edge: 0 }); P.px(hx + 2, hy, 'cyan', 4); P.px(hx + 5, hy, 'cyan', 4); P.line(hx + 1, hy + 4, hx + 5, hy + 4, 'blood', 2); P.px(hx + 6, hy + 3, 'blood', 2); P.crease(hx - 3, hy - 7, hx - 1, hy - 2, -2); P.crease(hx - 1, hy - 2, hx - 3, hy + 2, -2);
    P.ell(x, y - 3, 9, 3.2, 'straw', { r: 3, tex: 3 });
    sail(x - 4, y, A[1], 36, 0); sail(x + 5, y, A[0], 38, 0); P.ell(x - 4, y, 2.8, 2.8, 'iron'); P.ell(x + 5, y, 2.8, 2.8, 'iron');
  });
  // Abbess Undertow: towering drowned abbess, candle crown, kelp arms, bell in hand
  set('abbess', [124, 116, 56, 112], (P, a) => {
    const F = a.F, x = a.cx + a.lean, y = F - 66 + a.b * 1.5, q = a.sw;
    // tentacles behind
    const tent = (x0, y0, x1, y1, x2, y2, t) => { P.limb(x0, y0, 5, x1, y1, 4, 'eel', { tone: t, r: 4 }); P.limb(x1, y1, 4, x2, y2, 1.6, 'eel', { tone: t, r: 3, edge: 0 }); for (const k of [.2, .5, .8]) P.ell(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, 1.1, 1.1, 'drown', { flat: 4 }); };
    tent(x - 16, F - 20, x - 36, F - 30 + q * 2, x - 44, F - 50 - q * 3, -1); tent(x + 16, F - 18, x + 34, F - 22 - q * 2, x + 44 + (a.hit ? 6 : 0), F - 40 + q * 3 + (a.hit ? 14 : 0), -1); tent(x - 20, F - 10, x - 40, F - 9, x - 50, F - 20 + q * 3, 0); tent(x + 18, F - 9, x + 36, F - 6, x + 50, F - 15 - q * 3, 0);
    P.ell(x, F - 2, 42, 4, 'indigo', { tone: 1, r: 3 }); // water
    // halo
    for (let i = 0; i < 30; i++) { const k = i / 30 * 6.283, r = 25; if (Math.sin(k) < .5) { P.px(x + 3 + Math.cos(k) * r, y - 13 + Math.sin(k) * r, 'gold', 3); P.px(x + 3 + Math.cos(k) * (r - 1), y - 13 + Math.sin(k) * (r - 1), 'gold', 1); } }
    for (let i = -3; i <= 3; i++) { const k = -1.57 + i * .42, r = 26, u = x + 3 + Math.cos(k) * r, v = y - 13 + Math.sin(k) * r; P.line(u, v, u, v - 5, 'wax', 3); P.line(u + 1, v, u + 1, v - 5, 'wax', 1); P.px(u, v - 6, 'fire', 3); P.px(u, v - 7, 'fire', 4); if ((i + q) % 2) P.px(u, v - 8, 'fire', 3); }
    // habit
    P.poly([[x - 15, y + 4], [x - 8, y - 2], [x + 9, y - 2], [x + 16, y + 4], [x + 15, y + 26], [x + 24, F - 12], [x + 32 + q, F - 2], [x - 32 + q, F - 2], [x - 24, F - 12], [x - 14, y + 26]], 'indigo', { r: 11, grad: .4 });
    for (const [u, v] of [[-9, -24], [-4, -12], [3, 4], [8, 16], [12, 26]]) P.crease(x + u, y + 26, x + v, F - 4, -1); for (const [u, v] of [[-7, -18], [5, 10]]) P.crease(x + u, y + 28, x + v, F - 6, 1);
    P.poly([[x - 3, y + 4], [x + 7, y + 4], [x + 8, y + 30], [x + 13, F - 4], [x - 5, F - 4], [x - 3, y + 30]], 'bone', { r: 5, tone: -1, grad: .4 }); P.line(x + 2, y + 12, x + 3, F - 14, 'gold', 2); P.line(x + 3, y + 12, x + 4, F - 14, 'gold', 3); P.line(x - 2, y + 20, x + 7, y + 20, 'gold', 3); P.line(x - 2, y + 21, x + 7, y + 21, 'gold', 1);
    P.ell(x + 3, F - 16, 3.5, 4, 'gold', { r: 3 }); P.px(x + 3, F - 16, 'indigo', 0); P.line(x - 15, y + 27, x + 15, y + 27, 'gold', 2);
    // veil + face
    P.poly([[x - 16, y + 12], [x - 13, y - 14], [x - 6, y - 25], [x + 5, y - 28], [x + 14, y - 22], [x + 17, y - 8], [x + 17, y + 8], [x + 9, y + 4], [x - 5, y + 6]], 'indigo', { r: 7, tone: 0 }); P.crease(x - 11, y - 12, x - 12, y + 9, -1); P.crease(x - 8, y - 16, x - 9, y + 6, 1);
    P.ell(x + 4, y - 10, 10, 12, 'bone', { r: 5 }); P.ell(x + 5, y - 9, 7.8, 9.6, 'drown', { r: 6, tone: 1 });
    P.poly([[x + 1, y - 11], [x + 5, y - 10], [x + 4, y - 7], [x + 1, y - 8]], 'indigo', { flat: 0, edge: 1 }); P.poly([[x + 7, y - 10], [x + 11, y - 11], [x + 11, y - 8], [x + 8, y - 7]], 'indigo', { flat: 0, edge: 1 }); P.px(x + 3, y - 9, 'gold', 4); P.px(x + 9, y - 9, 'gold', 4); P.line(x + 2, y - 6, x + 2, y + 2, 'eel', 1); P.line(x + 10, y - 6, x + 10, y, 'eel', 1);
    if (a.hit || a.wind) P.ell(x + 6, y - 2, 2.6, 3, 'indigo', { flat: 0, edge: 1 }); else P.line(x + 4, y - 3, x + 8, y - 3, 'indigo', 1);
    P.line(x - 4, y - 21, x + 11, y - 21, 'gold', 3); P.line(x - 4, y - 20, x + 11, y - 20, 'gold', 1); P.ell(x + 4, y - 22, 2, 2.4, 'cyan', { r: 2, tone: 1 });
    // arms: far raised hand, near hand swinging a bell
    const f = pick(a, [x + 29, y + 8], [x + 24, y - 14], [x + 32, y + 2]); arm(P, x + 13, y + 7, f[0], f[1], 'indigo', 'drown', { r: 4, tone: -1 }); for (const k of [-3, 0, 3]) P.line(f[0] + 1, f[1], f[0] + 6, f[1] + k - 2, 'drown', 3);
    const h = pick(a, [x - 20, y + 30], [x - 26, y + 2], [x + 25, y + 26]); arm(P, x - 12, y + 8, h[0], h[1], 'indigo', 'drown', { r: 5, ex: a.hit ? 0 : -5 });
    P.line(h[0], h[1] + 1, h[0], h[1] + 6, 'wood', 2); const t = a.hit ? 3 : q; P.poly([[h[0] - 4 + t * .4, h[1] + 6], [h[0] + 4 + t * .4, h[1] + 6], [h[0] + 6 + t, h[1] + 15], [h[0] + 9 + t, h[1] + 19], [h[0] - 9 + t, h[1] + 19], [h[0] - 6 + t, h[1] + 15]], 'gold', { r: 5 }); P.line(h[0] - 7 + t, h[1] + 17, h[0] + 7 + t, h[1] + 17, 'gold', 1); P.ell(h[0] + t * 1.5, h[1] + 20, 2, 2, 'iron');
  });
  // ---------- Summoned helpers -------------------------------------------------------------
  set('bones', [44, 42, 20, 39], (P, a) => {
    const c = { ...a, hx: a.hx, hy: a.F - 23 + a.b, sy: a.F - 16 + a.b, py: a.F - 8 };
    P.limb(c.px - 1, c.py, 1.2, a.cx - 4, a.F - 1, 1, 'bone', { tone: -1 }); P.limb(c.px + 1, c.py, 1.2, a.cx + 4, a.F - 1, 1, 'bone'); P.line(a.cx - 5, a.F, a.cx - 2, a.F, 'bone', 3); P.line(a.cx + 3, a.F, a.cx + 7, a.F, 'bone', 3);
    P.line(c.sx, c.sy, c.px, c.py, 'bone', 2); for (const k of [0, 2, 4]) P.line(c.sx - 4, c.sy + k, c.sx + 4, c.sy + k, 'bone', k ? 2 : 3); P.poly([[c.px - 3, c.py - 1], [c.px + 3, c.py - 1], [c.px + 2, c.py + 2], [c.px - 2, c.py + 2]], 'bone');
    P.ell(c.hx, c.hy, 4.8, 4.5, 'bone', { r: 3 }); P.poly([[c.hx - 1, c.hy + 2], [c.hx + 4, c.hy + 2], [c.hx + 3, c.hy + 6], [c.hx - 1, c.hy + 6]], 'bone', { edge: 0, r: 2 }); P.px(c.hx + 1, c.hy, 'arcane', 2); P.px(c.hx + 1, c.hy + 1, '#1f1247'); P.px(c.hx + 4, c.hy, 'arcane', 2); P.px(c.hx + 4, c.hy + 1, '#1f1247'); P.line(c.hx, c.hy + 4, c.hx + 3, c.hy + 4, 'bone', 0);
    const h = pick(a, [c.sx + 8, c.sy + 4, -60], [c.sx - 5, c.sy - 4, -120], [c.sx + 10, c.sy + 2, 0]); W.sword(P, h[0], h[1], h[2], 14, 'ash', 'ash'); P.limb(c.sx - 3, c.sy, 1.2, h[0], h[1], 1, 'bone');
  });
  set('wisp', [36, 36, 17, 33], (P, a) => { const x = a.cx + a.lean, y = a.F - 16 + a.b * 2; P.poly([[x - 6, y], [x - 4, y + 7], [x - 8 + a.sw * 2, y + 14], [x - 1, y + 10], [x + 2 - a.sw * 2, y + 15], [x + 5, y + 7], [x + 7, y]], 'arcane', { r: 4, tone: 1 }); P.ell(x, y - 2, 7, 6.6, 'arcane', { r: 5, tone: 1 }); P.ell(x + 1, y - 2, 1.4, 2, 'arcane', { flat: 0, edge: 0 }); P.ell(x + 5, y - 2, 1.2, 2, 'arcane', { flat: 0, edge: 0 }); P.px(x + 3, y + 2, 'arcane', 0); P.px(x - 3, y - 6, 'arcane', 4); });
  set('strawdoll', [36, 38, 17, 35], (P, a) => { const x = a.cx + a.lean, y = a.F - 14 + a.b; P.poly([[x - 4, y], [x + 4, y], [x + 7, a.F], [x + 2, a.F - 3], [x, a.F], [x - 3, a.F - 3], [x - 7, a.F]], 'straw', { r: 4 }); P.ell(x + 1, y - 5, 5.3, 5.3, 'linen', { r: 3 }); P.px(x + 2, y - 5, '#1a0a10'); P.px(x + 5, y - 5, '#1a0a10'); P.line(x + 2, y - 3, x + 5, y - 2, '#1a0a10'); for (const k of [-3, 0, 3]) P.line(x + 1, y - 9, x + k, y - 14, 'straw', 3); const d = pick(a, 0, -5, 3); P.limb(x - 3, y + 1, 1.3, x - 9, y + 3 + d, 1, 'straw'); P.limb(x + 3, y + 1, 1.3, x + 10, y + 1 + d, 1, 'straw'); P.line(x + 10, y + 1 + d, x + 15, y - 1 + d, 'iron', 4); P.line(x - 4, y, x + 4, y, 'rust', 2); });
  set('candle', [32, 38, 15, 35], (P, a) => { const x = a.cx + a.lean, F = a.F, y = F - 16 + a.b; P.poly([[x - 5, y], [x + 5, y - 1], [x + 6, F - 3], [x + 9, F], [x - 9, F], [x - 6, F - 3]], 'wax', { r: 4 }); P.px(x + 1, y + 6, '#1f2050'); P.px(x + 4, y + 6, '#1f2050'); P.px(x + 1, y + 5, '#1f2050'); P.px(x + 4, y + 5, '#1f2050'); P.ell(x + 3, y + 9.5, 1.3, a.hit ? 1.8 : 1, 'indigo', { flat: 0, edge: 0 }); P.line(x - 3, y + 1, x - 3, y + 9, 'wax', 4); P.ell(x, y, 5.5, 1.8, 'wax', { r: 2 }); flame(P, x, y - 1, 3, 8, a.sw); });
  set('moorwolf', [60, 42, 28, 39], (P, a, o) => { P.remap = { ...(P.remap || {}), coal: 'ash', fire: 'cyan', dark: 'hair2' }; LOOKS.hound(P, a, o); });
})(globalThis.HM = globalThis.HM || {});
