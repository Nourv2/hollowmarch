/* Saving. Everything goes through HM.Save.load() and HM.Save.save(obj): one JSON object.
   It is kept in this browser and, when signed in, in a private cloud copy. */
(function (HM) {
  'use strict';
  /* Version 3 has its own places to save, so a page still running version 2 cannot strip what it does not know. The old ones are read once and never written. */
  const KEY = 'hollowmarch.save3' + (HM.DARK ? '.dark' : ''), KEY_OLD = HM.DARK ? 'hollowmarch.none' : 'hollowmarch.save'; /* each side has its own save */ let old = null, forced = false; let memory = null, last = '', doc = null, timer = 0, busy = false, warned = false, asking = false, connecting = false;
  /* t = when this copy was last changed, synced = the cloud version it was based on. They tell a newer cloud copy from a real conflict. */
  let base = 0, synced = null, other = null;
  /* Settings belong to the device: they are stored here but never compared or uploaded. */
  const pack = o => JSON.stringify({ ...o, settings: undefined });
  const store = () => { memory = { t: base, synced, forced, data: { ...JSON.parse(last), settings: HM.state && HM.state.settings } }; try { localStorage.setItem(KEY, JSON.stringify(memory)); return true; } catch (e) { return false; } };
  const title = () => HM.UI && HM.UI.screen === 'title' && !HM.UI.busySheet?.();
  const parse = d => { try { return d && typeof d.json === 'string' ? clean(JSON.parse(d.json)) : null; } catch (e) { return null; } };
  const ask = f => Promise.race([f, new Promise((_, no) => setTimeout(() => no(new Error('slow')), 15000))]);
  /* Compare with the cloud, then upload, or keep the newer copy aside in `other`. Nothing is uploaded over a copy this device has not seen. */
  const sync = async () => {
    if (!doc || busy || other || !last) return; busy = true; const json = last, t = base;
    try {
      let snap = await ask(doc.get()), before = false; if (snap.metadata && snap.metadata.fromCache) return;
      if (!snap.exists && old) { snap = await ask(old.get()); before = true; if (snap.metadata && snap.metadata.fromCache) return; }
      const d = snap.exists ? snap.data() : null, o = parse(d); if (forced && d) synced = d.t;
      if (o && d.t !== synced && !(synced === null && t >= d.t && t > 0 && legacy)) { if (d.json === json) { synced = base = d.t; store(); } else { other = { t: d.t, o }; HM.Save.adopt(); } return; }
      if (t && (before || !(o && d.t === t))) await ask(doc.set({ t, json })); if (t) { synced = t; forced = false; store(); } legacy = false;
    } catch (e) { /* offline: tried again at the next save or title */ } finally { busy = false; if (last !== json && !other) push(); }
  };
  let legacy = false;
  const push = () => { clearTimeout(timer); timer = setTimeout(sync, 1200); };
  const fresh = () => ({ v: HM.VERSION, meta: { marks: 0, tree: [], runs: 0, wins: 0, shorts: 0, duels: 0, crownsAll: 0, dust: 0, edicts: {}, sworn: [], reg: {}, regBag: [], asc: { best: 0, tries: 0, week: 0, wbest: 0 }, other: 0, short: 0, alone: 0, best: 0, seen: [], bonds: [], reacts: [], night: 0, tips: {}, note: '', crowns: 0, throne: [], sets: [], heir: null, daily: 0, oaths: [], events: [], oathWins: [], dailyBest: 0, dailyLast: 0, topped: 0, tot: {}, rec: {}, feats: [], goals: [], skill: {}, legacy: {}, jobs: [], jobSeed: 0, jobsDone: 0, swaps: 1, week: null }, settings: HM.freshSettings(), run: null });
  const num = (x, d = 0) => typeof x === 'number' && isFinite(x) && x >= 0 ? x : d;
  /* Version 1 had 15 unlocks and other classes. Its Marks, stats and settings are kept, every unlock is paid back, and a run in progress pays out its Marks. */
  const fromV1 = m => { let back = 0, run = 0; if (Array.isArray(m.unlocks)) for (const k of new Set(m.unlocks)) if (typeof k === 'string' && HM.V1_PRICES[k]) back += HM.V1_PRICES[k]; return { back, run }; };
  const v1Run = r => { const s = r && typeof r === 'object' && r.stats && typeof r.stats === 'object' ? r.stats : null; return s ? Math.min(5000, Math.round((num(s.rows) * 2 + num(s.bosses) * 30 + num(s.elites) * 4) * (num(r.marksMul, 1) || 1))) : 0; };
  /** make any parsed JSON safe to use: known ids only, sane numbers */
  const clean = raw => {
    const o = fresh(); if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return o; const m = raw.meta && typeof raw.meta === 'object' ? raw.meta : {}, s = raw.settings && typeof raw.settings === 'object' ? raw.settings : {}, own = (a, b) => [...new Set((Array.isArray(a) ? a : []).filter(k => typeof k === 'string' && Object.prototype.hasOwnProperty.call(b, k)))];
    o.meta = { marks: Math.floor(num(m.marks)), tree: own(m.tree, HM.META), runs: num(m.runs), wins: num(m.wins), shorts: num(m.shorts), duels: num(m.duels), crownsAll: Math.max(num(m.crownsAll), Math.floor(num(m.crowns)) + own(m.throne, HM.THRONE).reduce((a, k) => a + HM.THRONE[k].cost, 0)), dust: Math.floor(num(m.dust)), edicts: Object.fromEntries(own(Object.keys(m.edicts && typeof m.edicts === 'object' ? m.edicts : {}), HM.EDICTS).map(k => [k, Math.max(1, Math.min(3, Math.round(num(m.edicts[k]))))])), sworn: own(m.sworn, HM.EDICTS).slice(0, 4), reg: Object.fromEntries(Object.keys(HM.REG_SLOTS).map(k => [k, HM.cleanReg((m.reg || {})[k])]).filter(x => x[1] && x[1].s === x[0])), regBag: (Array.isArray(m.regBag) ? m.regBag : []).map(HM.cleanReg).filter(Boolean).slice(0, 30), asc: { best: Math.floor(num((m.asc || {}).best)), tries: Math.floor(num((m.asc || {}).tries)), week: Math.floor(num((m.asc || {}).week)), wbest: Math.floor(num((m.asc || {}).wbest)) }, other: m.other ? 1 : 0, short: m.short ? 1 : 0, alone: m.alone ? 1 : 0, best: num(m.best), seen: own(m.seen, HM.ENEMIES), bonds: own(m.bonds, HM.BONDS), reacts: own(m.reacts, HM.REACTIONS), night: Math.min(HM.NIGHTS.max, Math.floor(num(m.night))), tips: {}, note: typeof m.note === 'string' ? m.note.slice(0, 300) : '', crowns: 0, throne: [], sets: own(m.sets, HM.SETS), events: own(m.events, HM.ENCOUNTERS), oathWins: own(m.oathWins, HM.OATHS), dailyBest: num(m.dailyBest), dailyLast: num(m.dailyLast), heir: m.heir && typeof m.heir === 'object' && Object.prototype.hasOwnProperty.call(HM.ITEMS, m.heir.base) ? { base: m.heir.base, rar: Math.min(HM.RARITY.length - 1, Math.floor(num(m.heir.rar))) } : null, daily: Math.floor(num(m.daily)), oaths: own(m.oaths, HM.OATHS) };
    /* the long record: saves from before it start from what their highest open difficulty proves */
    const ob = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, ot = ob(m.tot), oc = ob(m.rec); o.meta.topped = Math.min(HM.NIGHTS.max, m.topped === undefined ? Math.max(0, o.meta.night - 1) : Math.floor(num(m.topped))); o.meta.tot = {}; o.meta.rec = {}; for (const k of ['kills', 'elites', 'bosses', 'fights', 'curses']) o.meta.tot[k] = Math.floor(num(ot[k])); for (const k of [...Object.keys(HM.CLASSES), ...Object.keys(HM.SUBS)]) { const v = Math.min(HM.NIGHTS.max + 1, Math.floor(num(oc[k]))); if (v) o.meta.rec[k] = v; } o.meta.feats = own(m.feats, HM.FEATS); o.meta.goals = own(m.goals, HM.GOALS); const ok = ob(m.skill), og = ob(m.legacy); o.meta.skill = {}; o.meta.legacy = {}; for (const k of [...Object.keys(HM.CLASSES), ...Object.keys(HM.SUBS)]) { const v = Math.floor(num(ok[k])); if (v) o.meta.skill[k] = v; } for (const k in HM.LEGACY) { const v = Math.min(500, Math.floor(num(og[k]))); if (v) o.meta.legacy[k] = v; } o.meta.jobs = (Array.isArray(m.jobs) ? m.jobs : []).map(HM.cleanJob).filter(Boolean).slice(0, HM.CONTRACT_SLOTS); o.meta.week = m.week && typeof m.week === 'object' ? { id: Math.floor(num(m.week.id)), best: num(m.week.best), paid: Math.min(HM.WEEK_PAY.length, Math.floor(num(m.week.paid))) } : null; o.meta.jobSeed = Math.floor(num(m.jobSeed)) % 2 ** 31; o.meta.jobsDone = Math.floor(num(m.jobsDone)); if (o.meta.runs > 0) HM.fillJobs(o.meta); o.meta.swaps = m.swaps === undefined ? 1 : Math.min(3, Math.floor(num(m.swaps)));
    /* Crowns came with version 3: every run won before that is paid once. From then on the number itself is kept. */
    o.meta.crowns = m.crowns === undefined ? Math.floor(num(m.wins)) : Math.floor(num(m.crowns)); o.meta.throne = own(m.throne, HM.THRONE); for (const k of o.meta.throne.slice()) if (HM.THRONE[k].need && !o.meta.throne.includes(HM.THRONE[k].need)) { o.meta.throne = o.meta.throne.filter(x => x !== k); o.meta.crowns += HM.THRONE[k].cost; }
    if (m.tips && typeof m.tips === 'object') for (const k of ['formation', 'points', 'welcome', 'tree', 'chart', 'throne', 'oaths', 'words', 'asked'].concat(HM.TUTORIAL || [])) if (m.tips[k]) o.meta.tips[k] = 1;
    o.settings = HM.cleanSettings(s); if (!(raw.v >= 2)) { const a = fromV1(m), b = raw.run ? v1Run(raw.run) : 0; o.meta.marks += a.back + b; if (raw.run) { o.meta.runs++; if (raw.run.won) { o.meta.wins++; o.meta.crowns++; } } if (a.back || b || raw.run || o.meta.runs) o.meta.note = 'Hollowmarch has changed a great deal. ' + (a.back ? 'Your old unlocks were paid back in full: ' + a.back + ' Marks. ' : '') + (raw.run ? 'The run you had open could not come along, so its ' + b + ' Marks were paid out. ' : '') + 'Spend them in the new tree.'; return o; }
    // nodes that lost their way back to the centre (after a change to the tree) are refunded
    for (const k of o.meta.tree.slice()) { const f = HM.META[k].fork; if (f && o.meta.tree.includes(f) && o.meta.tree.indexOf(f) < o.meta.tree.indexOf(k)) { o.meta.tree = o.meta.tree.filter(x => x !== k); o.meta.marks += HM.META[k].cost; } } // never both sides of a fork
    const on = HM.joined(o.meta.tree); for (const k of o.meta.tree) if (!on.has(k)) o.meta.marks += HM.META[k].cost; o.meta.tree = o.meta.tree.filter(k => on.has(k));
    o.run = raw.run ? HM.Run.clean(raw.run) : null; return o;
  };
  const DEV = 'hollowmarch.device', device = () => { try { const d = JSON.parse(localStorage.getItem(DEV) || 'null'); return d && typeof d === 'object' ? d : null; } catch (e) { return null; } };
  HM.Save = {
    KEY, fresh, clean,
    /** settings are kept on this device, apart from the save */
    keepSettings() { try { localStorage.setItem(DEV, JSON.stringify(HM.state.settings)); } catch (e) { /* blocked: the save still carries them */ } },
    // BACKEND 1: this browser. Instant, but a browser may clear it.
    async load() {
      let w = null, text = null; try { text = localStorage.getItem(KEY) || localStorage.getItem(KEY_OLD); } catch (e) { /* blocked */ } try { w = JSON.parse(text || 'null'); } catch (e) { HM.Save.keep(text); }
      if (!w) w = memory; const body = w && w.data ? w.data : w; base = w && num(w.t) || (w ? 1 : 0); synced = w && typeof w.synced === 'number' ? w.synced : null; legacy = !!w && !('synced' in w); forced = !!(w && w.forced);
      const o = clean(body), dev = device(); if (dev) o.settings = HM.cleanSettings(dev); if (body && body.run && !o.run && body.v >= 2) HM.Save.keep(text); last = pack(o); return o;
    },
    /** put an unreadable or replaced save aside instead of losing it */
    keep(text) { if (text) try { localStorage.setItem(KEY + '.old', text); } catch (e) { /* no room */ } },
    async save(obj) {
      const t = pack(obj); if (t === last) { HM.Save.keepSettings(); return true; }
      let w = null; try { w = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* blocked */ }
      if (w && w.t > base && !asking) { HM.Save.elsewhere(); return false; }
      if (asking === 'tab') return false;
      last = t; base = Math.max(Date.now(), base + 1); const ok = store(); push();
      if (!ok && !doc && !warned) { warned = true; HM.UI?.toast?.('This phone is not letting the game save. Copy your save code in Settings.'); } return ok || !!doc;
    },
    /** Another tab or window of the game has saved since: carry on from that one. */
    elsewhere() { if (asking) return; asking = 'tab'; const m = HM.UI.modal(HM.UI.h('h3', null, 'Open in two places'), HM.UI.h('p', null, 'The game was played in another window since. Carry on from that save.'), HM.UI.h('button.btn.pri.wide', { on: async () => { m.remove(); asking = false; HM.state = await HM.Save.load(); HM.applySettings(); HM.UI.show('title'); } }, 'Carry on')); m.sticky = true; },
    /** Settings: erase everything or load a code. This choice beats whatever the cloud holds. */
    replace(obj) { HM.Save.keep(JSON.stringify(memory)); if (obj.champs) { try { const l = obj.champs.map(HM.Duel.clean).filter(Boolean); if (l.length) HM.Ascent.keep(l); } catch (e) { /* the rest still loads */ } delete obj.champs; } if (other) { synced = other.t; other = null; } HM.state = obj; last = ''; forced = true; HM.Save.save(obj); },
    // BACKEND 2: the page's private database, so a run follows the player to other devices.
    async connect() {
      if (doc || connecting) return; connecting = true;
      try { const c = window.claude; if (!c || !c.use) return; const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return; old = db.doc('data/users/' + id + (HM.DARK ? '/hollowmarch.none' : '/hollowmarch')); doc = db.doc('data/users/' + id + (HM.DARK ? '/hollowmarch3dark' : '/hollowmarch3')); await sync(); } catch (e) { /* not allowed or offline: this browser still saves */ } finally { connecting = false; }
    },
    /** Runs whenever the title shows, so a cloud copy never interrupts a fight. If both copies moved on, the player chooses. */
    adopt() {
      if (!title()) return; if (!other) { if (window.claude?.use) doc ? push() : HM.Save.connect(); return; } if (asking) return;
      const take = () => { const { t, o } = other; other = null; asking = false; HM.Save.keep(JSON.stringify(memory)); o.settings = HM.state.settings; HM.state = o; last = pack(o); synced = base = t; store(); HM.UI.show('title'); };
      const mine = HM.state, changed = base > 0 && base !== synced && (mine.run || mine.meta.runs || mine.meta.marks || mine.meta.tree.length); if (!changed) return take();
      asking = true; const h = HM.UI.h, when = t => { try { return new Date(t).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }, line = (name, s, t) => [h('b', null, name + ', ' + when(t)), h('div.small', null, `${s.meta.runs} runs, ${s.meta.wins} won, ${s.meta.marks} Marks, ${s.meta.crowns} Crowns`), h('div.small', null, `${s.meta.tree.length} tree nodes, ${s.meta.throne.length} from the throne${s.run ? ', a run under way' : ''}`)];
      const m = HM.UI.modal(h('h3', null, 'Two saves found'), h('p', null, 'This device and your cloud save have both moved on. Which one do you want to keep?'),
        h('button.btn.wide', { on: () => { m.remove(); synced = other.t; other = null; asking = false; base = Date.now(); store(); push(); } , 'aria-label': 'This device' }, h('div', null, line('This device', mine, base))),
        h('button.btn.wide', { on: () => { m.remove(); take(); } , 'aria-label': 'Cloud' }, h('div', null, line('Cloud', other.o, other.t)))); m.sticky = true;
    },
    // text code: "HM1." + base64 of the JSON
    encode(obj) { let champs = []; try { champs = HM.Ascent.champions().slice(0, 3); } catch (e) { /* none */ } const b = new TextEncoder().encode(JSON.stringify({ ...obj, champs })); /* the three best-placed champions travel with the code */ let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return 'HM1.' + btoa(s); },
    decode(text) { try { const t = String(text).trim().replace(/\s+/g, ''); if (!t.startsWith('HM1.') || t.length > 2e6) return null; const s = atob(t.slice(4)), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); const o = JSON.parse(new TextDecoder().decode(b)); if (!o || typeof o !== 'object' || !o.meta) return null; const q = clean(o); if (q && Array.isArray(o.champs)) q.champs = o.champs.slice(0, 6); return q; } catch (e) { return null; } },
  };
})(globalThis.HM = globalThis.HM || {});
