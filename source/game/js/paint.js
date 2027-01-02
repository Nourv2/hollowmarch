/* Hollowmarch - pixel painter.
   Shapes are drawn into a small grid. Each pixel stores a colour ramp and a tone
   (0 darkest .. 4 lightest); edges are bevelled toward a light from the upper left,
   and a dark outline is added at the end. No image files are used anywhere. */
(function (HM) {
  'use strict';
  // Colour ramps: darkest -> lightest, hue-shifted (shadows cooler, lights warmer).
  const R = HM.RAMPS = {
    iron:   ['#1b1c29', '#34384d', '#586078', '#8d98a9', '#d3dbd8'],
    dark:   ['#120e17', '#211b29', '#352c3c', '#4f4350', '#756570'],
    coal:   ['#0e0b12', '#18131d', '#261e29', '#392d37', '#57454b'],
    rust:   ['#2b0f16', '#57191c', '#8c2f22', '#c0502c', '#ea8a4c'],
    blood:  ['#2a0a18', '#560f22', '#8a1a2a', '#bd3238', '#ec6a55'],
    bone:   ['#4a3a39', '#7c6656', '#b39b7c', '#dcc9a4', '#f8efd5'],
    linen:  ['#3d3038', '#6a5654', '#98826f', '#c2ae91', '#e6d9ba'],
    leather:['#24151a', '#422524', '#6b3e2c', '#976039', '#c58d54'],
    wood:   ['#20161a', '#3b2826', '#5f4332', '#876244', '#b38a5d'],
    gold:   ['#3c1c1c', '#7a401f', '#b87428', '#e6ae43', '#fde595'],
    cyan:   ['#0f2c3d', '#17566a', '#2a93a0', '#6bdfe0', '#d6fff4'],
    ice:    ['#1d2a4c', '#35548a', '#5d93c4', '#a2d4e8', '#effcff'],
    fire:   ['#5a1216', '#a82a18', '#e35a1c', '#fba032', '#fff0a0'],
    moss:   ['#171d1c', '#2c372a', '#4b5a35', '#778346', '#b0b56a'],
    venom:  ['#16231d', '#2a4a2c', '#4c8134', '#8cbf3f', '#dbf27c'],
    plum:   ['#1d1026', '#3b1c45', '#643065', '#98538a', '#d08cb4'],
    indigo: ['#100f2c', '#1f2050', '#363b7d', '#5d68ab', '#9fabd9'],
    arcane: ['#1f1247', '#432385', '#7843c4', '#b27cf0', '#ecd1ff'],
    ash:    ['#241f27', '#433b42', '#6b6062', '#988b85', '#c9bdae'],
    straw:  ['#3a2420', '#6e472b', '#a67838', '#d5ab55', '#f6dd94'],
    skinA:  ['#4d2226', '#8a4a3c', '#c47f5c', '#e9b088', '#ffdcb5'],
    skinB:  ['#2f161c', '#5b2f2b', '#8a5440', '#b67a59', '#dba680'],
    skinC:  ['#220f18', '#402024', '#633834', '#8b5646', '#b67f62'],
    drown:  ['#14202f', '#244554', '#41736f', '#74a48c', '#b9d3ad'],
    shell:  ['#22142b', '#4a2340', '#853c4c', '#c4685a', '#f2aa83'],
    stone:  ['#1f1b24', '#39323b', '#5d5358', '#897b78', '#bbaca0'],
    eel:    ['#0c1b2a', '#16384a', '#236062', '#419480', '#94d4a4'],
    wax:    ['#5b3a38', '#98705a', '#d0aa80', '#f0d9ac', '#fffbe0'],
    hair0:  ['#2a1410', '#54261a', '#8a4422', '#bd6b30', '#e69c50'],
    hair1:  ['#120e14', '#231c26', '#3a2f3c', '#584858', '#7f6c78'],
    hair2:  ['#4a4046', '#7b6e70', '#aa9d98', '#d2c8bd', '#f5efe2'],
    hair3:  ['#3a2418', '#6e4a24', '#a67a36', '#d6ae58', '#f6dc92'],
  };
  const OUT = '#0d080f';
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const memo = {}; const rgb = h => memo[h] || (memo[h] = hex(h));
  HM.rgb = rgb;

  let room = 0, M, D, Z;
  class Paint {
    constructor(w, h, flipLight) {
      this.w = w; this.h = h; const n = w * h;
      this.m = new Array(n).fill(null);           // ramp array, or '#hex' for raw colour
      this.t = new Int8Array(n); this.k = new Uint8Array(n); // k: 1 = a pixel placed by hand, 2 = part of a smear
      this.lx = flipLight ? 0.5 : -0.5; this.ly = -0.72; this.lz = 0.5;
      this.remap = null;                          // ramp substitution (accent recolours)
    }
    ramp(r) { const k = this.remap && this.remap[r] || r; return typeof k === 'string' ? (R[k] || R.ash) : k; }
    _mask(fn, x0, y0, x1, y1, ramp, o = {}) {
      const { w, h } = this, mat = this.ramp(ramp), rad = o.r || 3;
      x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
      x1 = Math.min(w - 1, Math.ceil(x1)); y1 = Math.min(h - 1, Math.ceil(y1));
      const mw = x1 - x0 + 3, mh = y1 - y0 + 3; if (mw < 3 || mh < 3) return this;
      // work space shared by every call: a sprite is some forty shapes, and fresh arrays for each kept the collector busy
      const N = mw * mh; if (N > room) { room = N * 2; M = new Uint8Array(room); D = new Float32Array(room); Z = new Float64Array(room); } M.fill(0, 0, N); D.fill(0, 0, N); Z.fill(0, 0, N);
      for (let y = y0; y <= y1; y++) for (let x = x0, i = (y - y0 + 1) * mw + 1; x <= x1; x++, i++) if (fn(x + .5, y + .5)) { M[i] = 1; D[i] = 99; }
      // chamfer distance to the edge -> dome height -> normal -> tone
      for (let y = 1; y < mh - 1; y++) for (let x = 1, i = y * mw + 1; x < mw - 1; x++, i++) if (M[i]) { let d = D[i], q = D[i - 1] + 1; if (q < d) d = q; q = D[i - mw] + 1; if (q < d) d = q; q = D[i - mw - 1] + 1.41; if (q < d) d = q; q = D[i - mw + 1] + 1.41; if (q < d) d = q; D[i] = d; }
      for (let y = mh - 2; y > 0; y--) for (let x = mw - 2, i = y * mw + x; x > 0; x--, i--) if (M[i]) { let d = D[i], q = D[i + 1] + 1; if (q < d) d = q; q = D[i + mw] + 1; if (q < d) d = q; q = D[i + mw + 1] + 1.41; if (q < d) d = q; q = D[i + mw - 1] + 1.41; if (q < d) d = q; D[i] = d; q = D[i]; q = (q < rad ? q : rad) / rad; Z[i] = Math.sqrt(Math.max(0, 1 - (1 - q) * (1 - q))) * rad; }
      const edge = o.edge === undefined ? 2 : o.edge, m = this.m, tt = this.t;
      if (edge) for (let y = 0; y < mh; y++) { const py = y + y0 - 1; if (py < 0 || py >= h) continue; for (let x = 0, i = y * mw; x < mw; x++, i++) {
        if (M[i] || !((x > 0 && M[i - 1]) || (x < mw - 1 && M[i + 1]) || (y > 0 && M[i - mw]) || (y < mh - 1 && M[i + mw]))) continue;
        const px = x + x0 - 1; if (px < 0 || px >= w) continue; const j = py * w + px; if (m[j] && typeof m[j] !== 'string') tt[j] = Math.max(0, tt[j] - edge);
      } }
      const { grad, tex, max, flat } = o, tone = o.tone || 0, lx = this.lx, ly = this.ly, lz = this.lz;
      for (let y = 1; y < mh - 1; y++) for (let x = 1, i = y * mw + 1; x < mw - 1; x++, i++) {
        if (!M[i]) continue; const px = x + x0 - 1, py = y + y0 - 1, j = py * w + px; let t;
        if (flat !== undefined) t = flat; else {
          const gx = (Z[i - 1] - Z[i + 1]) / 2, gy = (Z[i - mw] - Z[i + mw]) / 2; let lum = (gx * lx + gy * ly + lz) / Math.hypot(gx, gy, 1); if (grad) lum -= grad * ((y - 1) / (mh - 2) - .35);
          t = lum > .93 ? 4 : lum > .66 ? 3 : lum > .3 ? 2 : lum > -.12 ? 1 : 0; if (tex) { const n = ((px * 73856093) ^ (py * 19349663)) >>> 0; if (n % tex === 0) t += (n >> 8) & 1 ? 1 : -1; } t += tone; if (max !== undefined && t > max) t = max;
        }
        m[j] = mat; tt[j] = t < 0 ? 0 : t > 4 ? 4 : t; this.k[j] = 0;
      }
      return this;
    }
    ell(cx, cy, rx, ry, ramp, o) { return this._mask((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, cx - rx, cy - ry, cx + rx, cy + ry, ramp, o); }
    poly(pts, ramp, o) {
      let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
const n = pts.length, X = pts.map(p => p[0]), Y = pts.map(p => p[1]);
      return this._mask((x, y) => { let r = false; for (let i = 0, j = n - 1; i < n; j = i++) { const yi = Y[i], yj = Y[j]; if ((yi > y) !== (yj > y) && x < (X[j] - X[i]) * (y - yi) / (yj - yi) + X[i]) r = !r; } return r; }, a, b, c, d, ramp, o);
    }
    limb(x0, y0, r0, x1, y1, r1, ramp, o) {
      const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
      return this._mask((x, y) => { const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)); return Math.hypot(x - x0 - dx * k, y - y0 - dy * k) <= r0 + (r1 - r0) * k; },
        Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, ramp, o);
    }
    // points in a rotated local frame: origin (x,y), +u along angle a (degrees, 0=right, -90=up), +v to its right
    rot(x, y, a, pts) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return pts.map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]); }
    rpoly(x, y, a, pts, ramp, o) { return this.poly(this.rot(x, y, a, pts), ramp, o); }
    px(x, y, ramp, tone) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this; const j = y * this.w + x; this.k[j] = 1; if (ramp[0] === '#') { this.m[j] = ramp; } else { this.m[j] = this.ramp(ramp); this.t[j] = tone === undefined ? 2 : tone; } return this; }
    line(x0, y0, x1, y1, ramp, tone) { this._walk(x0, y0, x1, y1, (x, y) => this.px(x, y, ramp, tone)); return this; }
    // shift tone of existing pixels (folds, scratches, highlights)
    crease(x0, y0, x1, y1, d) { this._walk(x0, y0, x1, y1, (x, y) => this.shift(x, y, d)); return this; }
    shift(x, y, d) { x = Math.round(x); y = Math.round(y); const j = y * this.w + x; if (x >= 0 && x < this.w && this.m[j] && typeof this.m[j] !== 'string') { this.t[j] = Math.max(0, Math.min(4, this.t[j] + d)); this.k[j] = 1; } return this; }
    ghost(j, mat, tone) { this.m[j] = mat; this.t[j] = tone; this.k[j] = 2; }
    _walk(x0, y0, x1, y1, f) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) f(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n)); }
    // stamp string rows; key maps chars to [ramp,tone] or '#hex'
    stamp(x, y, rows, key) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const k = key[r[i]]; if (!k) continue; typeof k === 'string' ? this.px(x + i, y + j, k) : this.px(x + i, y + j, k[0], k[1]); } }); return this; }
    erase(x, y) { const j = Math.round(y) * this.w + Math.round(x); this.m[j] = null; return this; }
    /* single stray tones read as dirt: a pixel that no neighbour of its own colour agrees with joins them. Hand-placed pixels stay. */
    clean() { const { w, h, m, t, k } = this, n = t.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) { const q = m[i]; if (!q || k[i] || typeof q === 'string') continue; const c = [0, 0, 0, 0, 0]; let all = 0; for (const j of [i - 1, i + 1, i - w, i + w]) if (m[j] === q) { c[t[j]]++; all++; } if (all < 3 || c[t[i]]) continue; let b = t[i], v = 1; for (let z = 0; z < 5; z++) if (c[z] > v) { v = c[z]; b = z; } n[i] = b; } this.t = n; return this; }
    /** returns RGBA bytes; outline=false skips the outer line; rim is the light of the place behind the figure, on its upper far edges.
        The outline is not one black: it takes a little of the colour it borders, more on the lit side. */
    bytes(o = {}) {
      if (o.clean) this.clean(); const { w, h, m, t, k } = this, out = new Uint8ClampedArray(w * h * 4), line = o.outline !== false, side = o.rimSide || 1, oc = rgb(o.outlineColor || OUT), rim = o.rim && rgb(o.rim), solid = j => m[j] && k[j] !== 2, tint = !o.outlineColor;
      for (let y = 0, i = 0, z = 0; y < h; y++) for (let x = 0; x < w; x++, i++, z += 4) {
        const q = m[i]; let c = null, lit = 0, by = -1, mix = 0;
        if (q) { const raw = typeof q === 'string'; c = raw ? rgb(q) : rgb(q[t[i]]); if (rim && !raw && k[i] !== 2) { const e = !(x + side >= 0 && x + side < w && solid(i + side)), up = !(y > 0 && solid(i - w)); lit = e && up ? .62 : e && t[i] > 0 ? .3 : 0; } }
        if (!c && line) { if (y < h - 1 && solid(i + w)) { by = i + w; mix = .34; } else if (side > 0 ? x < w - 1 && solid(i + 1) : x > 0 && solid(i - 1)) { by = side > 0 ? i + 1 : i - 1; mix = .28; } else if (x > 0 && solid(i - 1)) { by = i - 1; mix = .16; } else if (x < w - 1 && solid(i + 1)) { by = i + 1; mix = .16; } else if (y > 0 && solid(i - w)) { by = i - w; mix = .08; } if (by >= 0) { c = oc; } }
        if (!c) continue; let R0 = c[0], G0 = c[1], B0 = c[2];
        if (by >= 0 && tint && typeof m[by] !== 'string') { const d = rgb(m[by][0]); R0 += (d[0] - R0) * mix * 1.6; G0 += (d[1] - G0) * mix * 1.6; B0 += (d[2] - B0) * mix * 1.6; }
        if (lit) { R0 += (rim[0] - R0) * lit; G0 += (rim[1] - G0) * lit; B0 += (rim[2] - B0) * lit; }
        out[z] = R0; out[z + 1] = G0; out[z + 2] = B0; out[z + 3] = k[i] === 2 && q ? [90, 90, 90, 150, 215][t[i]] : 255;
      }
      return out;
    }
    canvas(o) {
      const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
      c.getContext('2d').putImageData(new ImageData(this.bytes(o), this.w, this.h), 0, 0); return c;
    }
  }
  HM.Paint = Paint;
})(globalThis.HM = globalThis.HM || {});
