/* THE ASCENT: climbs are played with finished parties (Champions), frozen as in a duel. Nothing here touches a run.
   A floor is three fights: a group, an elite group, a boss. Losing ends the climb; the floor can be tried again as often as you like. */
(function (HM) {
  'use strict';
  const KEY = 'hollowmarch.champions.', R = HM.Run, WEEK = 6048e5;
  const A = HM.Ascent = {
    open: m => HM.reignOf(m).lv >= 2 || (m.asc && m.asc.best > 0),
    week: () => Math.floor((Date.now() - 3456e5) / WEEK), // turns on Mondays
    champions() { let l = []; try { l = JSON.parse(localStorage.getItem(KEY + HM.SIDE) || '[]'); } catch (e) { /* blocked */ } l = (Array.isArray(l) ? l : []).map(HM.Duel.clean).filter(Boolean); if (!l.length) { const b = HM.Duel.best(HM.SIDE); if (b) l.push(b); } return l.slice(0, 6); },
    keep(l) { try { localStorage.setItem(KEY + HM.SIDE, JSON.stringify(l.slice(0, 6))); } catch (e) { /* no room */ } },
    /** every won run leaves a champion; the same run replaces itself, with a seventh the lowest level goes, also when that is the new one */
    enlist(run) { if (!run.won || run.short || !run.party.length) return; try { const p = HM.Duel.freeze(run); if (!p) return; p.id = (run.seed >>> 0).toString(36); let l = A.champions().filter(x => x.id !== p.id && x.id); l.unshift(p); while (l.length > 6) { let w = 0; for (let i = 1; i < l.length; i++) if (A.level(l[i]) < A.level(l[w])) w = i; l.splice(w, 1); } A.keep(l); } catch (e) { /* the run goes on */ } },
    level: p => Math.round(p.h.reduce((a, h) => a + h.l, 0) / p.h.length),
    /** the rules of a floor this week, the same for everybody */
    rules(floor, week = A.week()) { const r = new HM.Rng(week * 7919 + Math.floor((floor - 1) / 3) * 131 + 17); return r.shuffle(Object.keys(HM.CURSES).filter(k => k !== 'poor' && k !== 'wounds' && k !== 'ash')).slice(0, Math.min(6, Math.floor((floor + 2) / 5))); },
    threat: (floor, step) => Math.floor(30 + Math.min(floor, 20) * 1.25 + Math.max(0, floor - 20) * .7) + step, // steep first, then a long slope
    start(champ, floor, reign) { return { champ, floor, step: 0, bless: [], rules: A.rules(floor), seed: (A.week() * 7919 + floor * 131 + 7) >>> 0, luck: Date.now() >>> 0, reign, offers: null } /* who waits on a floor is the same all week; how the fight falls is not */; },
    fake(a) { const T = A.threat(a.floor, a.step), g = new HM.Rng(a.floor * 31 + a.step + A.week()), region = g.pick(Object.keys(HM.REGIONS)); return { stage: Math.floor(T / HM.ROWS), row: T % HM.ROWS, region, party: a.champ.h, mods: {}, rules: {}, tree: [], tfx: {}, foe: { hp: 1, dmg: 1 }, night: 0, curses: a.rules, oaths: [], seed: a.seed, alone: 0, champ: a, pos: null, stats: {} }; },
    battle(a) { const f = A.fake(a); if (!a.foes || a.foes.step !== a.step) { a.foes = R.makeFoes(new HM.Rng(a.seed + a.step * 101), f, ['combat', 'elite', 'boss'][a.step], f.row); a.foes.step = a.step; } return new HM.Battle(f, a.foes, (a.luck || a.seed) + a.step); },
    /** who waits on a floor: the names of its three fights */
    waits(champ, floor) { const a = A.start(champ, floor, null); return [0, 1, 2].map(s => { a.step = s; const f = A.fake(a), q = R.makeFoes(new HM.Rng(a.seed + s * 101), f, ['combat', 'elite', 'boss'][s], f.row), n = {}; for (const x of q.list) n[x.id] = (n[x.id] || 0) + 1; return Object.keys(n).map(k => ({ id: k, n: n[k], tint: HM.ENEMIES[k].tint, look: HM.ENEMIES[k].look, name: HM.ENEMIES[k].name })); }); },
    /** floors that pay once more every week, once they have been beaten this week */
    CHESTS: { 10: [1, 20], 20: [2, 40], 30: [3, 70], 45: [4, 120] },
    parts: a => HM.reignParts(a.reign).concat(a.bless.map(k => ['bless:' + k, HM.BLESSINGS[k]])),
    offer(a) { const r = new HM.Rng(a.seed + 977 * (a.step + 1)); return a.offers = r.shuffle(Object.keys(HM.BLESSINGS).filter(k => !a.bless.includes(k))).slice(0, 3); },
    /** pays a cleared floor into the saved meta. Returns what to show */
    clear(m, a) {
      const q = m.asc = m.asc || { best: 0, tries: 0, week: 0, wbest: 0 }, first = a.floor > q.best, r = new HM.Rng(a.seed ^ 0x5bd1e995), out = { items: [], crowns: 0, first, dust: 0 }, lv = HM.reignOf(m).lv; if (q.week !== A.week()) { q.week = A.week(); q.wbest = 0; } const was = q.wbest;
      const n = first ? 2 : 1; for (let i = 0; i < n; i++) { const it = HM.rollReg(r, a.floor, first ? 8 : 0); if (lv >= 15 && it.r < 4 && r.next() < .5) { const up = HM.rollReg(r, a.floor, 30); out.items.push(up.r > it.r ? up : it); } else out.items.push(it); }
      if (first) { out.crowns = a.floor % 5 === 0 ? 2 + Math.floor(a.floor / 20) : a.floor % 5 === 3 ? 1 : 0; q.best = a.floor; } q.wbest = Math.max(q.wbest, a.floor); for (const f in A.CHESTS) if (was < +f && q.wbest >= +f) { out.chest = (out.chest || 0) + 1; out.crowns += A.CHESTS[f][0]; m.dust = (m.dust || 0) + A.CHESTS[f][1]; out.dust += A.CHESTS[f][1]; } m.crowns += out.crowns; m.crownsAll = (m.crownsAll || 0) + out.crowns; m.regBag = m.regBag || [];
      for (const it of out.items) { m.regBag.push(it); while (m.regBag.length > 30) { const w = m.regBag.reduce((x, y) => HM.regScore(y) < HM.regScore(x) ? y : x); m.regBag.splice(m.regBag.indexOf(w), 1); m.dust = (m.dust || 0) + HM.regDust(w); out.dust += HM.regDust(w); } } return out;
    },
  };
  // ---------- the workshop of royal things
  HM.Regalia = {
    wear(m, u) { const i = m.regBag.findIndex(x => x.u === u); if (i < 0) return false; const it = m.regBag[i]; m.reg = m.reg || {}; const old = m.reg[it.s]; m.regBag.splice(i, 1); if (old) m.regBag.push(old); m.reg[it.s] = it; return true; },
    melt(m, u) { const i = m.regBag.findIndex(x => x.u === u); if (i < 0) return 0; const d = HM.regDust(m.regBag[i]); m.regBag.splice(i, 1); m.dust = (m.dust || 0) + d; return d; },
    rerollCost: it => 4 + it.n * 3 + it.r * 2, liftCost: (m, it) => Math.max(0, ((m.asc || {}).best || 1) - it.f) * (1 + it.r),
    reroll(m, it, i) { const c = HM.Regalia.rerollCost(it); if ((m.dust || 0) < c || !it.a[i]) return false; m.dust -= c; it.n++; const have = it.a.map(x => x[0]), pool = HM.REG_SLOTS[it.s].pool.filter(k => !have.includes(k) || k === it.a[i][0]); it.a[i] = [pool[Math.floor(Math.random() * pool.length)], Math.round(Math.random() * 100) / 100]; return true; },
    lift(m, it) { const c = HM.Regalia.liftCost(m, it); if (!c || (m.dust || 0) < c) return false; m.dust -= c; it.f = m.asc.best; return true; },
    /** Crowns buy a piece for a chosen place: Noble or better, at the best floor */
    ORDER: 6,
    order(m, slot) { if (m.crowns < HM.Regalia.ORDER || !(m.asc && m.asc.best)) return null; m.crowns -= HM.Regalia.ORDER; const g = new HM.Rng(Date.now() >>> 0); let it; for (let i = 0; i < 400; i++) { it = HM.rollReg(g, m.asc.best, 12); if (it.s === slot && it.r >= 2) break; } m.regBag = m.regBag || []; m.regBag.push(it); return it; },
    /** Crowns raise the rarity of a piece */
    crownCost: it => [1, 2, 3, 6][it.r] || 0,
    ennoble(m, it) { const c = HM.Regalia.crownCost(it); if (!c || m.crowns < c || it.r > 3) return false; m.crowns -= c; it.r++; const pool = HM.REG_SLOTS[it.s].pool.filter(k => !it.a.some(x => x[0] === k)); if (it.a.length < HM.REG_RAR[it.r].n && pool.length) it.a.push([pool[Math.floor(Math.random() * pool.length)], Math.round(Math.random() * 100) / 100]); if (it.r === 4) { const k = Object.keys(HM.REG_POWERS); it.p = k[Math.floor(Math.random() * k.length)]; } return true; },
  };
})(globalThis.HM = globalThis.HM || {});
