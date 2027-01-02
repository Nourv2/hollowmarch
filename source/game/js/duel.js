/* DUELS: a party frozen as plain numbers and effects, so it can fight without its run, on the other side of the game or on somebody else's phone.
   freeze(run) makes one, encode/decode turn it into text to send, remember() keeps the best party of each side on this device. */
(function (HM) {
  'use strict';
  const KEY = 'hollowmarch.best.', HEAD = 'HMPARTY1.', O = x => x && typeof x === 'object' && !Array.isArray(x), round = (k, v) => typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 1000) / 1000 : v;
  /** every creature the party can call, by name, found in its effects */
  const callsOf = (v, out) => { if (Array.isArray(v)) v.forEach(x => callsOf(x, out)); else if (O(v)) { if (typeof v.unit === 'string' && HM.SUMMONS[v.unit]) out[v.unit] = HM.SUMMONS[v.unit]; Object.values(v).forEach(x => callsOf(x, out)); } return out; };
  const D = HM.Duel = {
    freeze(run0) {
      const run = { ...run0, reign: null }; // what belongs to the ruler is not part of the party
      const P = HM.buildParty(run); let b; try { b = new HM.Battle({ ...run, rules: {}, room: null }, { list: [] }, 1); } catch (e) { return null; }
      const h = run.party.map(p => { const u = b.units.find(x => x.heroId === p.id), q = P.byId[p.id], m = p.mast && HM.MASTERIES[p.mast]; return { id: p.id, c: p.cls, n: p.name, t: u.title, s: p.slot, l: p.lvl, d: { base: q.def.base, grow: q.def.grow }, M: q.M, a: q.actives.map(a => ({ id: a.id, name: a.name, icon: (HM.ABILITIES[a.id] || {}).glyph || a.icon, cd: a.cd, fixed: a.fixed, ready: a.ready, tags: a.tags, fx: a.fx })), o: q.on, y: u.dtype, e: u.el, r: u.ranged ? 1 : 0, p: u.proj, k: u.look, sk: p.skin, hr: p.hair, ac: m ? m.accent : p.dye && HM.DYE ? HM.DYE[p.dye] : undefined, pet: p.pet, pet2: p.pet2, calls: callsOf([q.actives.map(a => a.fx), q.on], {}) }; });
      const o = { v: 1, g: HM.DARK ? 1 : 0, w: HM.Log && HM.Log.nick || '', won: run.won && !run.short ? 1 : 0, rows: run.stats.rows, night: run.night || 0, h }; return JSON.parse(JSON.stringify(o, round));
    },
    /** is b a better party than a? a won run first, then difficulty, then how far it came */
    better: (a, b) => !a || b.won - a.won || b.night - a.night || b.rows - a.rows,
    best(side) { try { return D.clean(JSON.parse(localStorage.getItem(KEY + side) || 'null')); } catch (e) { return null; } },
    remember(run) { try { if (!run.party.length || run.stats.bosses < 1) return; const p = D.freeze(run), old = D.best(HM.SIDE); if (p && (!old || D.better(old, p) >= 0)) localStorage.setItem(KEY + HM.SIDE, JSON.stringify(p)); } catch (e) { /* no room: the run goes on */ } },
    /** text from outside: sizes, types and numbers are checked, and the party must survive a practice fight */
    clean(p) {
      if (!O(p) || p.v !== 1 || !Array.isArray(p.h) || !p.h.length || p.h.length > 7) return null; let n = 0;
      const ok = (v, d) => { if (++n > 20000 || d > 12) return false; if (v === null || typeof v === 'boolean') return true; if (typeof v === 'number') return Number.isFinite(v) && Math.abs(v) <= 1e7; if (typeof v === 'string') return v.length <= 400; if (Array.isArray(v)) return v.length <= 400 && v.every(x => ok(x, d + 1)); return O(v) && Object.keys(v).every(k => k.length <= 40 && !['__proto__', 'constructor', 'prototype'].includes(k) && ok(v[k], d + 1)); };
      if (!ok(p, 0)) return null; const S = new Set(); for (const h of p.h) { if (!O(h) || !Object.prototype.hasOwnProperty.call(HM.CLASSES, h.c) || !O(h.d) || !O(h.d.base) || !(h.d.base.hp > 0) || !O(h.M) || !Array.isArray(h.a) || !Array.isArray(h.o) || typeof h.n !== 'string' || typeof h.id !== 'string' || !(h.l >= 1 && h.l <= 9999) || !(h.s >= 0 && h.s <= 9) || S.has(h.s) || Object.values(h.M).some(x => typeof x !== 'number')) return null; S.add(h.s); h.n = h.n.slice(0, 24); h.t = String(h.t || '').slice(0, 30); if (!O(h.calls)) h.calls = {}; }
      p.w = typeof p.w === 'string' ? p.w.slice(0, 12) : ''; p.g = p.g ? 1 : 0; p.won = p.won ? 1 : 0; p.night = +p.night || 0; p.rows = +p.rows || 0; return p;
    },
    sound(p) { try { const b = new HM.Battle(D.run(p, p), { list: [] }, 7); while (!b.over && b.t < 60) { b.step(.05); b.events.length = 0; } return b.units.every(u => Number.isFinite(u.hp)); } catch (e) { return false; } },
    async encode(p) { const t = new TextEncoder().encode(JSON.stringify(p)); let u = t, z = 0; if (typeof CompressionStream !== 'undefined') try { u = new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()); z = 1; } catch (e) { u = t; } let s = ''; for (let i = 0; i < u.length; i += 4096) s += String.fromCharCode(...u.subarray(i, i + 4096)); return HEAD + z + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
    async decode(text) {
      const s = String(text || '').replace(/\s+/g, ''), i = s.indexOf(HEAD); if (i < 0 || s.length > 400000) return null; try { const z = s[i + HEAD.length], q = atob(s.slice(i + HEAD.length + 1).match(/^[\w-]*/)[0].replace(/-/g, '+').replace(/_/g, '/')); let u = Uint8Array.from(q, c => c.charCodeAt(0));
        if (z === '1') { const r = new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate')).getReader(), L = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > 3e6) { r.cancel(); return null; } L.push(value); } u = new Uint8Array(n); let k = 0; for (const x of L) { u.set(x, k); k += x.length; } }
        const p = D.clean(JSON.parse(new TextDecoder().decode(u))); return p && D.sound(p) ? p : null; } catch (e) { return null; }
    },
    /** what Battle reads instead of a run */
    run: (a, b) => ({ duel: [a, b], lvl: Math.max(...a.h.concat(b.h).map(h => h.l)), party: [], rules: {}, tree: [], oaths: [], curses: [], night: 0, region: 'moor', stats: {} }),
    units(p, side, lvl) { return p.h.map(h => ({ side, kind: 'hero', heroId: side + h.id, rival: side, name: h.n, title: h.t, slot: h.s, lvl: lvl || h.l, def: { base: h.d.base, grow: h.d.grow, lvl: lvl || h.l }, M: { ...h.M }, actives: h.a, on: h.o.map(t => t.mate ? { ...t, mate: [].concat(t.mate).map(x => side + x) } : t), dtype: h.y, el: h.e, ranged: !!h.r, proj: h.p, look: h.k, calls: h.calls, hero: { id: side + h.id, cls: h.c, sub: '', name: h.n, skin: h.sk, hair: h.hr, accent: h.ac, pet: h.pet, pet2: h.pet2, lvl: lvl || h.l, xp: 0, pts: 0 } })); }
  };
})(globalThis.HM = globalThis.HM || {});
