/* RUN LOG: one short entry for every finished run, kept on this device next to the save, and what can be read from many of them.
   A player can share the log as text or a file, and add what someone else shared. With HM.DB set (the address of a Firebase Realtime Database) runs are also
   sent there, but only after the player said yes, and everyone's runs are read from it. Entries carry a random player number and nothing personal. */
(function (HM) {
  'use strict';
  /** address of the shared database, used by the website only (the claude.ai page cannot reach other sites); empty = no database */
  HM.DB = typeof location !== 'undefined' && /\.github\.io$/.test(location.hostname) ? 'https://hollowmarch-b8c5a-default-rtdb.europe-west1.firebasedatabase.app' : '';
  const KEY = 'hollowmarch.log' + (HM.DARK ? '.dark' : ''), KEEP = 400, O = x => x && typeof x === 'object' && !Array.isArray(x), A = x => Array.isArray(x) ? x : [], N = (x, a, b) => typeof x === 'number' && isFinite(x) ? Math.max(a, Math.min(b, x)) : a, has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), id = x => typeof x === 'string' && /^[a-z0-9-]{1,24}$/i.test(x) ? x : '';
  const nick = x => typeof x === 'string' && /^[\p{L}\p{N} _-]{1,12}$/u.test(x.trim()) ? x.trim() : '';
  let mem = null;
  /** a run as an entry. h: [class, subclass, second, level, damage share %, {skill: damage share of the hero %}, [items]] */
  const entry = r => {
    const dmg = h => { const t = r.totals[h.id]; return t ? t.phys + t.magic + t.dot : 0; }, all = r.party.reduce((a, h) => a + dmg(h), 0) || 1, left = r.room && r.room.recap && r.room.recap.left || [], by = left[0] && left[0].id;
    return { g: HM.DARK ? 1 : 0, i: (r.seed >>> 0).toString(36) + '-' + Math.round(r.stats.time * 10).toString(36), v: HM.VERSION, n: r.night, s: r.short ? 1 : 0, a: r.alone ? 1 : 0, w: r.won ? 1 : 0, r: r.stats.rows, b: r.stats.best, c: r.first || r.party[0].cls, q: r.room && r.room.left ? 1 : 0, x: by || '', o: (r.oaths || []).slice(), t: r.tree.length, l: r.relics.filter(Boolean).map(i => i.base), y: r.week || r.daily || 0, f: Math.round(r.stats.time), k: (r.curses || []).length, z: load().nick,
      h: r.party.map(h => { const d = dmg(h), log = (r.totals[h.id] || {}).log || {}, sk = {}; for (const k in h.ranks) if (HM.ABILITIES[k]) { const e = log[HM.ABILITIES[k].name]; sk[k] = e && d ? Math.round(100 * (e[0] + e[1] + e[2]) / d) : 0; } return [h.cls, h.sub || '', h.sub2 || '', h.lvl, Math.round(100 * d / all), sk, Object.values(h.gear).filter(Boolean).map(i => i.base)]; }) };
  };
  /** only what we know, with sane numbers: a shared log is a stranger's text */
  const clean = e => {
    if (!O(e) || !id(e.i) || !has(HM.CLASSES, e.c)) return null; const H = A(e.h).slice(0, 6).filter(h => Array.isArray(h) && has(HM.CLASSES, h[0])).map(h => { const sk = {}; if (O(h[5])) for (const k of Object.keys(h[5]).slice(0, 40)) if (has(HM.ABILITIES, k)) sk[k] = N(h[5][k], 0, 100); return [h[0], has(HM.SUBS, h[1]) ? h[1] : '', has(HM.SUBS, h[2]) ? h[2] : '', N(h[3], 1, 999), N(h[4], 0, 100), sk, A(h[6]).filter(k => has(HM.ITEMS, k)).slice(0, 4)]; }); if (!H.length) return null;
    return { g: e.g ? 1 : 0, i: e.i, v: N(e.v, 0, 99), n: N(e.n, 0, HM.NIGHTS.max), s: e.s ? 1 : 0, a: e.a ? 1 : 0, w: e.w ? 1 : 0, r: N(e.r, 0, 9999), b: N(e.b, 0, 9999), c: e.c, q: e.q ? 1 : 0, x: has(HM.ENEMIES, e.x) ? e.x : '', o: A(e.o).filter(k => has(HM.OATHS, k)).slice(0, 6), t: N(e.t, 0, 2000), l: A(e.l).filter(k => has(HM.ITEMS, k)).slice(0, 5), h: H, p: id(e.p), u: e.u ? 1 : 0, y: N(e.y, 0, 99999999), f: N(e.f, 0, 1e6), k: N(e.k, 0, 99), z: nick(e.z) };
  };
  const load = () => { if (mem) return mem; let j = null; try { j = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* blocked or broken: an empty log */ } mem = { me: id(j && j.me) || Math.floor(Math.random() * 2 ** 40).toString(36), ok: j && (j.ok === 0 || j.ok === 1) ? j.ok : null, nick: nick(j && j.nick), runs: A(j && j.runs).map(clean).filter(Boolean) }; return mem; };
  const store = () => { const d = load(); const mine = d.runs.filter(e => !e.p).slice(-KEEP), other = d.runs.filter(e => e.p).slice(-KEEP * 3); d.runs = other.concat(mine); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* no room: this session still has it */ } };
  let net = [], pulled = 0, sending = false; const url = p => HM.DB.replace(/\/+$/, '') + '/runs' + p;
  const Log = HM.Log = {
    /** may runs be sent? null = not asked yet */
    get ok() { return load().ok; }, set ok(v) { load().ok = v ? 1 : 0; store(); if (v) Log.send(); },
    get nick() { return load().nick; }, setNick(x) { x = String(x || '').trim(); if (x && !nick(x)) return false; load().nick = x; store(); return true; },
    /** the best run of every player on one board */
    board(b, now) { const L = Log.runs('all').filter(e => !e.q && (b === 'week' ? e.y === now.week : b === 'day' ? e.y === now.day : b === 'deep' ? !e.s : e.w && !e.s && (b !== 'fast' || e.f > 60))), key = { diff: e => [e.n, e.b], fast: e => [-e.f, e.n] }[b] || (e => [e.b, -e.f]), cmp = (x, y) => { const p = key(x), q = key(y); return q[0] - p[0] || q[1] - p[1]; }, best = {}; for (const e of L) { const o = best[e.p]; if (!o || cmp(o, e) > 0) best[e.p] = e; } return Object.values(best).sort(cmp); },
    /** sends what was not sent yet; anything that fails is tried again after the next run or start */
    async send() { const d = load(); if (!HM.DB || d.ok !== 1 || sending) return 0; sending = true; let n = 0; try { for (const e of d.runs.filter(x => !x.p && !x.u)) { const { u, ...o } = e; if (!o.z) delete o.z; const q = await fetch(url('/' + d.me + '-' + e.i + '.json'), { method: 'PUT', body: JSON.stringify(JSON.stringify({ ...o, p: d.me, d: Math.floor(Date.now() / 864e5) })) }); if (!q.ok && q.status !== 401 && q.status !== 403) break; e.u = 1; n++; } } catch (x) { /* offline */ } sending = false; if (n) store(); return n; },
    /** everyone's runs, at most once every ten minutes; true if something new came */
    async pull() { if (!HM.DB || Date.now() - pulled < 6e5) return false; try { const q = await fetch(url('.json?orderBy=%22%24key%22&limitToLast=1500')); if (!q.ok) return false; const j = await q.json(), me = load().me; pulled = Date.now(); net = Object.values(O(j) ? j : {}).map(t => { try { return clean(JSON.parse(t)); } catch (e) { return null; } }).filter(e => e && e.p && e.p !== me && !!e.g === HM.DARK); return true; } catch (e) { return false; } },
    entry, clean,
    add(r) { try { if (!r.party.length || r.stats.fights < 2) return; const e = clean(entry(r)), d = load(); if (e && !d.runs.some(x => x.i === e.i && !x.p)) { if (d.ok === 0) e.u = 1; /* sharing is off: this run stays here, also if it is switched on later */ d.runs.push(e); store(); Log.send(); } } catch (x) { /* the log must never stop a run from being paid out */ } },
    runs(who) { const L = load().runs; if (who !== 'all') return L.filter(e => !e.p); const k = new Set(L.map(e => e.p + e.i)); return L.concat(net.filter(e => !k.has(e.p + e.i))); },
    friends() { return new Set(load().runs.concat(net).map(e => e.p).filter(Boolean)).size; },
    /** my own runs as text */
    share() { const d = load(); return 'HMSTATS1' + JSON.stringify({ me: d.me, runs: d.runs.filter(e => !e.p) }); },
    /** adds a shared log; how many runs were new, or -1 if the text is no log */
    merge(text) { let j = null; const t = String(text || ''), k = t.indexOf('HMSTATS1'); if (k < 0 || t.length > 6e6) return -1; try { j = JSON.parse(t.slice(k + 8).trim()); } catch (e) { return -1; } const d = load(), p = id(j && j.me); if (!p || !Array.isArray(j.runs)) return -1; if (p === d.me) return 0; const old = new Set(d.runs.filter(e => e.p === p).map(e => e.i)); let n = 0; for (const e of j.runs.slice(-KEEP).map(clean)) if (e && !!e.g === HM.DARK && !old.has(e.i)) { old.add(e.i); e.p = p; d.runs.push(e); n++; } if (n) store(); return n; },
    clear() { mem = { me: load().me, ok: load().ok, nick: load().nick, runs: [] }; store(); },
    /** strength of every pick of one kind. Each run is scored by how far it got beside runs of the same length, mode and difficulty band, so a hard run is not held against a pick.
        The score is pulled towards 0 while there are few runs. rows: {id, runs, win, row, dmg, score} */
    table(runs, kind) {
      const key = e => [e.s, e.a, Math.floor(e.n / 4)].join(), g = {}, out = {}, val = e => e.w ? Math.max(e.r, e.s ? 12 : 42) : e.r; runs = runs.filter(e => !e.q); for (const e of runs) { const q = g[key(e)] || (g[key(e)] = [0, 0]); q[0] += val(e); q[1]++; }
      const put = (k, e, d) => { if (!k) return; const o = out[k] || (out[k] = { id: k, runs: 0, win: 0, row: 0, dmg: 0, n: 0, sum: 0, last: null }); if (o.last !== e) { o.runs++; o.win += e.w; o.row += e.r; const q = g[key(e)], m = q[0] / q[1]; o.sum += (val(e) - m) / Math.max(6, m); o.last = e; } if (d !== undefined) { o.dmg += d; o.n++; } };
      for (const e of runs) { if (kind === 'oaths') { e.o.forEach(k => put(k, e)); continue; } if (kind === 'killers') { if (!e.w) put(e.x, e); continue; } if (kind === 'items') e.l.forEach(k => put(k, e)); for (const h of e.h) { if (kind === 'classes') put(h[0], e, h[4] * e.h.length / 100); else if (kind === 'subs') { put(h[1], e, h[4] * e.h.length / 100); put(h[2], e, h[4] * e.h.length / 100); } else if (kind === 'skills') for (const k in h[5]) put(k, e, h[5][k] / 100); else if (kind === 'items') h[6].forEach(k => put(k, e)); } }
      /* late picks only turn up in long runs, so every pick is held against the other picks of its kind */
      const all = Object.values(out), mid = kind === 'killers' ? 0 : all.reduce((a, o) => a + o.sum, 0) / (all.reduce((a, o) => a + o.runs, 0) || 1);
      return all.map(o => ({ id: o.id, runs: o.runs, win: o.win / o.runs, row: o.row / o.runs, dmg: o.n ? o.dmg / o.n : 0, score: (o.sum - mid * o.runs) / (o.runs + 4) })).sort((a, b) => kind === 'killers' ? b.runs - a.runs : b.score - a.score || b.runs - a.runs);
    },
  };
})(globalThis.HM = globalThis.HM || {});
