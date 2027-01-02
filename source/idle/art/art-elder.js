/* Hollowmarch - the later enemies and the second set of bosses. A creature may stand on the bones of another: grow() paints a known look
   larger, at the same fine pixel size, in other colours, and then adds what makes it its own. */
(function (HM) {
  'use strict';
  const { LOOKS, anchors, pick } = HM.ArtKit, SIZE = HM.LOOK_SIZE, set = (id, size, fn) => { SIZE[id] = size; LOOKS[id] = fn; };
  /** a painter that enlarges every shape k times but keeps single pixels single */
  const bigger = (P, k) => {
    const s = v => v * k, q = { remap: P.remap, rot: P.rot.bind(P) }, n = Math.max(1, Math.round(k * .9)), wide = (f, x0, y0, x1, y1, ...r) => { for (let i = 0; i < n; i++) f(s(x0), s(y0) + i, s(x1), s(y1) + i, ...r); return q; };
    const grow = o => o ? { ...o, r: (o.r || 3) * k } : { r: 3 * k };
    q.ell = (x, y, a, b, c, o) => { P.ell(s(x), s(y), s(a), s(b), c, grow(o)); return q; }; q.poly = (p, c, o) => { P.poly(p.map(([x, y]) => [s(x), s(y)]), c, grow(o)); return q; }; q.limb = (a, b, r, c, d, e, m, o) => { P.limb(s(a), s(b), s(r), s(c), s(d), s(e), m, grow(o)); return q; };
    q.rpoly = (x, y, a, p, c, o) => q.poly(P.rot(x, y, a, p), c, o); q.px = (x, y, c, t) => { const X = Math.round(s(Math.round(x))), Y = Math.round(s(Math.round(y))), m = Math.max(1, Math.round(k)); for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) P.px(X + i, Y + j, c, t); return q; };
    q.line = (...a) => wide(P.line.bind(P), ...a); q.crease = (...a) => wide(P.crease.bind(P), ...a); q.shift = (x, y, d) => { P.shift(s(x), s(y), d); return q; }; q.erase = (x, y) => { P.erase(s(x), s(y)); return q; }; q.stamp = (x, y, rows, key) => { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = key[r[i]]; if (c) typeof c === 'string' ? q.px(x + i, y + j, c) : q.px(x + i, y + j, c[0], c[1]); } }); return q; };
    Object.defineProperty(q, 'remap', { get: () => P.remap, set: v => { P.remap = v; } }); return q;
  };
  const grow = (id, base, k, remap, over, under, pad = 0) => { const [w, h, cx, F] = SIZE[base]; set(id, [Math.ceil(w * k), Math.ceil(h * k) + pad, Math.round(cx * k), Math.round(F * k) + pad], (P, a, o) => { const mine = P.remap, sm = anchors(a.pose, cx, F + pad / k), q = bigger(P, k); P.remap = { ...(mine || {}), ...remap }; if (under) under(q, sm, P); LOOKS[base](q, sm, o); P.remap = { ...(mine || {}), ...remap }; if (over) over(q, sm, P); P.remap = mine; }); };

  HM.growLook = grow;
  // ---------- Ashen Moor
  grow('drummer', 'husk', 1, { ash: 'rust', coal: 'leather', rust: 'bone' }, (P, a) => { const x = a.px + 6, y = a.py - 3 + (a.hit ? 1 : 0); P.ell(x, y, 7, 6.5, 'leather', { r: 4 }); P.ell(x + 3, y, 4.6, 5.6, 'bone', { r: 4, tone: 1 }); for (const k of [-4, 0, 4]) P.line(x - 6, y + k, x, y + k + 1, 'straw', 3); P.line(x + 2, y - 12 + (a.hit ? 8 : 0), x + 6, y - 3 + (a.hit ? 1 : -3), 'wood', 3); });
  grow('digger', 'ashwife', 1.06, { ash: 'moss', plum: 'moss', fire: 'venom', blood: 'moss' }, (P, a) => { const x = a.px - 9; P.line(x, a.F - 1, x + 2, a.hy - 6, 'wood', 3); P.line(x + 1, a.F - 1, x + 3, a.hy - 6, 'wood', 1); P.poly([[x - 2, a.hy - 6], [x + 6, a.hy - 6], [x + 6, a.hy - 13], [x + 2, a.hy - 16], [x - 2, a.hy - 13]], 'iron', { r: 3 }); });
  grow('powder', 'cinderling', 1.45, { dark: 'rust', coal: 'rust' }, (P, a) => { const x = a.hx - 1, y = a.hy - 3; P.line(x, y + 3, x + 2, y - 4, 'straw', 3); P.px(x + 2, y - 5, 'fire', 4); P.px(x + 3, y - 6, 'fire', 3); P.px(x + 1, y - 6, 'fire', 3); }, null, 8);
  // ---------- Drowned Chapel
  grow('siren', 'acolyte', 1.05, { dark: 'eel', coal: 'eel', plum: 'eel', gold: 'cyan', linen: 'ice', blood: 'eel', fire: 'cyan', wax: 'ice', indigo: 'eel' }, (P, a) => { for (const [k, l] of [[-5, 13], [-3, 16], [0, 11]]) { P.limb(a.hx + k, a.hy - 2, 1.6, a.hx + k - 3 - a.sw, a.hy + l, .7, 'drown', { tone: 1 }); } });
  grow('mound', 'candle', 1.75, {}, (P, a) => { P.ell(a.cx - 4, a.F - 4, 5, 4, 'wax', { r: 3 }); P.ell(a.cx + 5, a.F - 3, 4, 3, 'wax', { r: 3, tone: -1 }); });
  grow('spinecrab', 'bellcrab', 1.05, { gold: 'blood', rust: 'plum', shell: 'plum', iron: 'blood' }, (P, a) => { for (const [x, y, u, v] of [[-10, -18, -17, -25], [-4, -24, -7, -34], [3, -25, 5, -35], [10, -20, 17, -28]]) P.poly([[a.cx + x - 2, a.F + y + 2], [a.cx + u, a.F + v], [a.cx + x + 3, a.F + y + 1]], 'bone', { r: 2 }); }, null, 10);
  // ---------- White Orchard
  grow('stalker', 'heron', 1, { linen: 'dark', bone: 'wood', hair2: 'dark', ash: 'dark', ice: 'dark', iron: 'coal', gold: 'blood' });
  grow('warden', 'grafted', 1.12, { moss: 'straw', wood: 'moss', blood: 'gold', leather: 'moss' }, (P, a) => { const x = a.cx + 13, y = a.F - 17; P.ell(x, y, 5, 11, 'wood', { r: 5, tone: 1 }); P.ell(x + 1, y, 3, 8, 'straw', { r: 4 }); P.line(x, y - 8, x, y + 8, 'wood', 1); });
  set('rotpod', [44, 46, 21, 43], (P, a) => { const F = a.F, x = a.cx, s = a.hit ? 2 : 0, y = F - 17 + a.b - s; for (const k of [-6, 0, 6]) P.limb(x + k * .6, F - 8, 1.6, x + k, F - 1, 1.1, 'moss'); P.ell(x, y, 11 + s, 11, 'venom', { r: 6, tex: 9 }); P.ell(x - 4, y + 3, 4, 3.4, 'plum', { r: 3 }); P.ell(x + 5, y - 3, 3.4, 3, 'plum', { r: 3, tone: 1 }); for (const [u, v] of [[-3, 2], [5, -4], [1, 7], [-7, -3]]) P.px(x + u, y + v, 'venom', 4); P.poly([[x - 4, y - 9], [x - 8, y - 17], [x, y - 12], [x + 6, y - 19], [x + 4, y - 9]], 'moss', { r: 3 }); P.px(x + 3, y + 1, '#160c10'); P.px(x + 4, y + 1, '#160c10'); P.px(x + 8, y + 1, '#160c10'); P.line(x + 2, y + 5, x + 9, y + 4, '#160c10'); });
  // ---------- far below
  grow('reaper', 'husk', 1.25, { ash: 'dark', linen: 'bone', coal: 'dark', rust: 'arcane', straw: 'arcane', fire: 'arcane', wood: 'dark' });
  grow('emptysaint', 'waxsaint', 1.15, { wax: 'indigo', gold: 'arcane', fire: 'arcane', linen: 'indigo', bone: 'indigo', rust: 'arcane', blood: 'arcane' });
  grow('colossus', 'rustknight', 1.4, { rust: 'stone', iron: 'stone', fire: 'cyan', blood: 'indigo', leather: 'dark' });

  // ---------- bosses
  grow('houndmother', 'hound', 2.15, { dark: 'rust' }, (P, a) => { const x = a.cx + (a.hit ? 4 : a.wind ? -3 : 0), y = a.F - 15 + a.b, hx = x + 14, hy = y - 6 + (a.wind ? 2 : 0) + (a.hit ? -1 : 0);
    for (const [u, v, s, t] of [[-9, -3, -12, -9], [-5, -5, -7, -11], [-12, 0, -16, -4]]) P.poly([[x + u - 1.6, y + v + 1.5], [x + s - a.sw, y + t], [x + u + 2, y + v + 1]], 'bone', { r: 1.4 });
    P.poly([[hx - 2, hy - 4], [hx - 3, hy - 12], [hx - 1, hy - 8]], 'bone', { r: 1 }); P.poly([[hx + 2, hy - 4], [hx + 5, hy - 11], [hx + 4, hy - 4]], 'bone', { r: 1 }); P.limb(x + 6, y + 3, 1, x + 11, y + 1, .8, 'iron'); P.ell(x + 9, y + 3.4, 1.4, 1.4, 'iron', { r: 1 }); });
  grow('choirmaster', 'choir', 2, { linen: 'drown', bone: 'drown', cyan: 'gold', ice: 'eel', indigo: 'eel' }, (P, a) => { const y = a.hy - 15; P.poly([[a.hx - 7, y], [a.hx - 8, y - 9], [a.hx - 4, y - 4], [a.hx, y - 12], [a.hx + 4, y - 4], [a.hx + 8, y - 9], [a.hx + 7, y]], 'gold', { r: 2 }); const h = pick(a, [a.cx + 14, a.F - 20], [a.cx + 12, a.F - 32], [a.cx + 16, a.F - 15]); P.limb(a.cx + 5, a.F - 23, 2.6, h[0], h[1], 1.6, 'drown', { tone: -1 }); P.line(h[0], h[1], h[0] + 7, h[1] - (a.hit ? -2 : 8), 'bone', 4); P.ell(h[0], h[1], 1.8, 1.8, 'drown', { r: 1 }); }, null, 24);
  grow('palestag', 'glassstag', 1.75, { ice: 'hair2', cyan: 'blood', indigo: 'ash' });
})(globalThis.HM = globalThis.HM || {});
