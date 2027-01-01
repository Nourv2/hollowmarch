/* The title, drawn as carved bone letters. The first O is the broken moon. */
(function (HM) {
  'use strict';
  const L = { // polygons on a 14x22 grid
    H: [14, [[0, 0], [5, 0], [5, 9], [9, 8], [9, 1], [13, 0], [13, 22], [9, 21], [9, 12], [5, 13], [5, 21], [0, 22]]], L: [11, [[0, 0], [5, 1], [5, 17], [8, 17], [10, 15], [11, 22], [0, 22], [1, 18], [1, 3]]],
    W: [19, [[0, 0], [5, 1], [6, 15], [8, 6], [11, 6], [13, 15], [14, 1], [18, 0], [15, 22], [11, 22], [9.5, 14], [8, 22], [4, 22]]], M: [18, [[0, 22], [1, 0], [5, 0], [9, 10], [13, 0], [17, 0], [18, 22], [13, 21], [13, 10], [10, 17], [8, 17], [5, 10], [5, 21]]],
    A: [15, [[0, 22], [5, 0], [10, 0], [15, 22], [10, 21], [9.5, 17], [5, 17], [4.5, 21]], [[6, 13], [9, 13], [7.5, 5]]], R: [14, [[0, 0], [9, 0], [13, 4], [12, 10], [9, 12], [14, 22], [9, 21], [5, 13], [5, 21], [0, 22]], [[5, 4], [8, 4], [9, 6], [8, 9], [5, 9]]], C: [13, [[13, 2], [12, 8], [9, 5], [6, 4], [4.5, 8], [4.5, 14], [6, 18], [9, 17], [12, 14], [13, 20], [8, 22], [3, 21], [0, 16], [0, 6], [3, 1], [8, 0]]],
  };
  const BONE = HM.DARK ? 'blood' : 'bone', CRACK = HM.DARK ? 'venom' : 'cyan'; let c = null;
  HM.logoCanvas = () => {
    if (c) return c; const P = new HM.Paint(178, 34); let x = 3; const y = 6;
    'HOLLOWMARCH'.split('').forEach((ch, i) => { const dy = i === 0 || i === 10 ? -2 : 0, big = 0;
      if (ch === 'O') { const m = i === 1; P.ell(x + 7, y + 11 + dy, 7, 11, BONE, { r: 4 }); for (let v = -6; v <= 6; v++) for (let u = -3; u <= 3; u++) if ((u / 3) ** 2 + (v / 6.4) ** 2 <= 1) P.erase(x + 7 + u, y + 11 + v + dy); if (m) { for (let v = -12; v < 12; v++) { const u = Math.round(3 + v * .28 + Math.sin(v * 1.3) * 1.2); P.erase(x + 7 + u, y + 11 + v); if (Math.abs(v) < 11 && Math.hypot(u / 7, v / 11) < 1 && Math.hypot(u / 3.3, v / 6.8) > 1) P.px(x + 7 + u, y + 11 + v, CRACK, v % 3 ? 3 : 4); } } x += 15; return; }
      const [w, poly, hole] = L[ch]; P.poly(poly.map(([a, b]) => [x + a, y + b + dy]), BONE, { r: 3, grad: .5 }); if (hole) { const t = new HM.Paint(178, 34); t.poly(hole.map(([a, b]) => [x + a, y + b + dy]), BONE); t.m.forEach((m, k) => { if (m) P.m[k] = null; }); } x += w + 1.4; });
    for (let i = 0; i < 60; i++) { const X = (i * 37) % 176, Y = 19 + (i * 13) % 9; P.shift(X, Y, -1); } // weathering
    c = P.canvas(); return c;
  };
})(globalThis.HM = globalThis.HM || {});
