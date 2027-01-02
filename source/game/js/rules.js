/* Rules shared by the run, the fights and the screens: random numbers, sources of effects, stats, abilities, bonds, items, the tree. No drawing here. */
(function (HM) {
  'use strict';
  // lookup tables have no prototype, so a saved id like 'constructor' is simply unknown
  for (const k of ['STATS', 'STATUS', 'CLASSES', 'SUBS', 'MASTERIES', 'ABILITIES', 'ITEMS', 'SETS', 'ENEMIES', 'SUMMONS', 'PETS', 'VARIANTS', 'ELITE_TRAITS', 'REGIONS', 'ROUTES', 'ROOMS', 'KEEPSAKES', 'SHRINES', 'DOCTRINES', 'ENCOUNTERS', 'META', 'BONDS', 'REACTIONS', 'V1_PRICES', 'PINNACLES', 'PATHS', 'OATHS', 'THRONE', 'LESSONS']) Object.setPrototypeOf(HM[k], null);
  HM.Rng = class { constructor(s) { this.s = s >>> 0; } next() { this.s = (this.s + 0x6D2B79F5) >>> 0; let t = this.s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    int(a, b) { return a + Math.floor(this.next() * (b - a + 1)); } range(a, b) { return a + this.next() * (b - a); } chance(p) { return this.next() * 100 < p; } pick(a) { return a[Math.floor(this.next() * a.length)]; }
    weighted(a, w) { let t = 0; for (const x of a) t += w(x); let r = this.next() * t; for (const x of a) { r -= w(x); if (r <= 0) return x; } return a[a.length - 1]; }
    shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = this.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; } };
  const B = HM.BALANCE, addMods = HM.addMods = (to, m, k = 1) => { for (const s in m || {}) to[s] = (to[s] || 0) + m[s] * k; return to; };

  // ---- abilities ------------------------------------------------------------------------
  const num = (x, a) => x === 'a' ? a : typeof x === 'string' && x[0] === 'a' && x[1] === '*' ? a * +x.slice(2) : x, NUMS = ['pct', 'n', 't', 'amt', 'times', 'crit', 'cap', 'chance', 'exec', 'pierce'];
  const resFx = (f, a) => { const o = { ...f }; for (const k of NUMS) if (o[k] !== undefined) o[k] = num(o[k], a); if (o.neg) o.amt = -Math.abs(o.amt); if (o.with) o.with = o.with.map(w => resFx(w, a)); if (Array.isArray(o.fx)) o.fx = o.fx.map(w => resFx(w, a)); return o; };
  const resMods = (m, a) => { const o = {}; for (const k in m || {}) o[k] = num(m[k], a); return o; }, resOn = (t, a) => ({ ...t, chance: num(t.chance, a), fx: t.fx.map(f => resFx(f, a)) });
  /** turn any data entry into a source with plain numbers */
  const source = HM.source = (key, d, a = 0, extra) => ({ key, name: d.name, icon: d.icon, mods: resMods(d.mods, a), aura: resMods(d.aura, a), team: resMods(d.team, a), on: (d.on || []).map(t => ({ ...resOn(t, a), lbl: d.name, solo: d.solo })), ...extra });
  /** a skill's number at a rank. Rank 1 is a taste, rank 3 is the real thing: focus has to beat knowing a little of everything */
  const COUNT = /\{a\}(?![%s])/, rankVal = HM.rankVal = (d, rank) => { const v = d.v, r = Math.max(1, rank); if (d.count === undefined) d.count = v[0] < 4 && COUNT.test(d.text || '') ? 1 : 0; const k = d.count ? [1, 1, 1.1] : B.rankK, x = (v[0] + v[1] * B.rankStep * (r - 1)) * (k[r - 1] || 1); return x > 20 ? Math.round(x) : x; };
  HM.abilityNumber = (id, rank, awIdx) => { const d = HM.ABILITIES[id], aw = awIdx === 0 || awIdx === 1 ? d.aw[awIdx] : null; return rankVal(d, rank) + (aw && aw.add || 0); };
  HM.resolveAbility = (id, rank, awIdx, tweaks) => {
    const d = typeof id === 'string' ? HM.ABILITIES[id] : id, aw = (awIdx === 0 || awIdx === 1) && d.aw ? d.aw[awIdx] : null, a = d.v ? rankVal(d, rank) + (aw && aw.add || 0) : 0;
    const r = source(typeof id === 'string' ? 'ab:' + id : 'ab:' + d.name, d, a, { id: typeof id === 'string' ? id : d.name, tags: d.tags || [], cd: (d.cd || 0) * (aw && aw.cdx || 1), fixed: d.fixed, ready: d.ready, wind: d.wind, hold: d.hold, shed: d.shed, fx: (d.fx || []).map(f => resFx(f, a)) });
    if (aw) { if (aw.set) Object.assign(r.fx[aw.at || 0], aw.set); r.fx.push(...(aw.fx || []).map(f => resFx(f, a))); addMods(r.mods, resMods(aw.mods, a)); addMods(r.aura, resMods(aw.aura, a)); addMods(r.team, resMods(aw.team, a)); r.on.push(...(aw.on || []).map(t => ({ ...resOn(t, a), lbl: d.name }))); }
    for (const t of tweaks || []) if (t.id === id) { r.cd *= t.cdx || 1; if (t.set) Object.assign(r.fx[0], t.set); if (t.fx) r.fx.push(...t.fx.map(f => ({ ...resFx(f, a), tree: 1 }))); } // from the subclass path in the tree
    return r;
  };
  /** an item stat: 12 or 3.7 */
  HM.fmtMod = x => String(Math.round(x * 10) / 10);
  HM.fmt = x => { const r = Math.abs(x) >= 10 ? Math.round(x) : Math.round(x * 10) / 10; return String(Object.is(r, -0) ? 0 : r); };
  HM.describe = (id, rank, awIdx, showNext) => { const d = HM.ABILITIES[id], f = x => Math.abs(x) < 4 && d.v[1] < .3 ? String(Math.round(x * 100) / 100) : HM.fmt(x), cur = f(HM.abilityNumber(id, rank, awIdx)), nx = f(HM.abilityNumber(id, rank + 1, awIdx)), out = []; d.text.split('{a}').forEach((s, i) => { if (i) { out.push({ t: cur, cls: 'now' }); if (showNext && nx !== cur) out.push({ t: ' >> ', cls: 'arrow' }, { t: nx, cls: 'next' }); } if (s) out.push({ t: s }); }); return out; };
  const TO = { enemy: 'One enemy', weak: 'Weakest enemy', strong: 'Strongest enemy', random: 'Random enemies', front: 'Front row', back: 'Back row', all: 'All enemies', burned: 'Most burned enemy', marked: 'Marked enemy', others: 'Other allies', self: 'Self', ally: 'Most hurt ally', allies: 'Whole party', summons: 'Your summons' };
  HM.targetOf = d => { if (!d.cd) return Object.keys(d.aura || {}).length ? 'Whole party' : 'Self'; const f = d.fx.find(x => x.do !== 'pay') || {}; if (HM.POWERS && HM.POWERS.AIM[f.do]) return HM.POWERS.AIM[f.do]; if (f.do === 'taunt') return 'All enemies'; if (f.do === 'bounce') return 'Random enemies'; if (f.do === 'trap') return 'Next attacker'; if (f.do === 'summon') return 'Battlefield'; if (f.do === 'burst') return f.st === 'burn' ? 'Most burned enemy' : f.st === 'bleed' ? 'Most bleeding enemy' : 'Most poisoned enemy'; return f.to === 'all' && f.max ? 'Up to ' + f.max + ' enemies' : TO[f.to] || 'Self'; };
  /** the subclasses of a hero, first one first */
  HM.subsOf = h => h.sub ? h.sub2 ? [h.sub, h.sub2] : [h.sub] : [];
  HM.heroRows = h => { const r = [{ key: 'cls', name: HM.CLASSES[h.cls].name, ids: HM.CLASSES[h.cls].row }]; if (h.sub) { const d = HM.SUBS[h.sub]; r.push({ key: 'sub', name: d.name, ids: h.five || h.loan ? d.row.concat(h.five ? [d.fifth] : [], h.loan ? [h.loan] : []) : d.row }); } if (h.sub2) { const d = HM.SUBS[h.sub2]; r.push({ key: 'sub2', name: d.name, ids: h.five2 ? d.row.concat(d.fifth) : d.row }); } if (h.alt) r.push({ key: 'alt', name: 'Motley: ' + HM.CLASSES[h.alt].name, ids: HM.CLASSES[h.alt].row }); const have = new Set(r.flatMap(x => x.ids)); for (const e of h.extra || []) { const [k, w] = e.split(':'), d = k === 'calling' ? HM.SUBS[w] : HM.CLASSES[w], ids = d.row.filter(i => !have.has(i)); ids.forEach(i => have.add(i)); if (ids.length) r.push({ key: e, name: d.name, ids }); } return r; };
  /** changes the tree makes to this hero's abilities. skip: source keys to leave out */
  HM.tweaks = (run, h, skip) => { const out = []; if (h.sub) for (const k of run.tree || []) { const n = HM.META[k]; if (n && n.ab && n.onlySub && (n.onlySub === h.sub || n.onlySub === h.sub2) && !(skip && skip.has('tree:' + k))) out.push({ ...n.ab, node: k }); } return out; };
  HM.abilityCd = (run, h, id) => { const r = HM.resolveAbility(id, h.ranks[id] || 1, h.awake[id], HM.tweaks(run, h)); return r.cd; };
  /** first abilities of the other subclasses of a class, for Borrowed Skill */
  HM.loans = h => HM.CLASSES[h.cls].subs.filter(s => s !== h.sub).map(s => HM.SUBS[s].row[0]);
  HM.heroLook = h => h.look ? h.look : h.sub ? h.sub : HM.CLASSES[h.cls].look; HM.heroTitle = h => h.title ? h.title : h.sub ? HM.SUBS[h.sub].name : HM.CLASSES[h.cls].name;
  HM.heroTags = h => { const t = new Set(HM.subsOf(h).flatMap(s => HM.SUBS[s].tags)); for (const id in h.ranks) if (h.ranks[id]) for (const x of HM.ABILITIES[id].tags) if (x !== 'Passive' && x !== 'Attack' && x !== 'Spell' && x !== 'Aura') t.add(x); return t; };
  HM.canLearn = (h, id) => (h.ranks[id] || 0) < B.maxRank && h.pts >= 1 && HM.heroRows(h).some(x => x.ids.includes(id)); HM.canAwaken = (h, id) => (h.ranks[id] || 0) >= B.maxRank && h.awake[id] === undefined && h.pts >= HM.awakeCost(h);
  /** a point comes with every second level */
  HM.pointAt = (lvl, every) => every || lvl % 2 === 0 ? 1 : 0; HM.awakeCost = h => h.deeper ? 1 : 2;
  HM.learn = (h, id) => { if (!HM.canLearn(h, id)) return false; h.pts--; h.ranks[id] = (h.ranks[id] || 0) + 1; return true; }; HM.awaken = (h, id, i) => { if (!HM.canAwaken(h, id)) return false; h.pts -= HM.awakeCost(h); h.awake[id] = i; return true; };
  HM.chooseSub = (h, id) => { if (h.lvl < B.subAt[0] || h.sub || !HM.CLASSES[h.cls].subs.includes(id)) return false; h.sub = id; h.ranks[HM.SUBS[id].row[0]] = 1; if (HM.SUBS[id].pet) h.pet = h.pet || 'wolf'; return true; };
  HM.chooseSub2 = (h, id) => { if (h.lvl < B.sub2At || !h.sub || h.sub2 || id === h.sub || !HM.CLASSES[h.cls].subs.includes(id)) return false; h.sub2 = id; const k = HM.SUBS[id].row[0]; h.ranks[k] = h.ranks[k] || 1; if (HM.SUBS[id].pet) h.pet = h.pet || 'wolf'; return true; };
  HM.chooseMastery = (h, id) => { if (h.lvl < B.subAt[1] || !h.sub || h.mast || !HM.mastsOf(h).includes(id)) return false; h.mast = id; return true; };
  HM.ownMasts = h => h.third ? HM.SUBS[h.sub].paths.concat(HM.SUBS[h.sub].third) : HM.SUBS[h.sub].paths; /* a mastery and a pinnacle may come from either subclass */ HM.mastsOf = h => h.sub2 ? HM.ownMasts(h).concat(HM.SUBS[h.sub2].paths) : HM.ownMasts(h); HM.pinsOf = h => HM.subsOf(h).flatMap(s => HM.SUBS[s].pins);
  HM.twoBeasts = h => h.pin === 'twobeasts' || !!(h.allPin && h.pin && h.sub && HM.SUBS[h.sub].pins.includes('twobeasts'));
  HM.choosePin = (h, id) => { if (h.lvl < B.subAt[2] || !h.sub || h.pin || !HM.pinsOf(h).includes(id)) return false; h.pin = id; return true; };
  HM.chooseLoan = (h, id) => { if (!h.borrows || h.loan || !h.sub || !HM.loans(h).includes(id)) return false; h.loan = id; h.ranks[id] = Math.max(1, h.ranks[id] || 0); return true; };
  HM.choose = (h, kind, id) => ({ sub: HM.chooseSub, sub2: HM.chooseSub2, mast: HM.chooseMastery, pin: HM.choosePin, loan: HM.chooseLoan })[kind](h, id);
  HM.needsChoice = h => h.lvl >= B.subAt[0] && !h.sub ? 'sub' : h.lvl >= B.sub2At && h.sub && !h.sub2 ? 'sub2' : h.lvl >= B.subAt[1] && h.sub && !h.mast ? 'mast' : h.lvl >= B.subAt[2] && h.sub && !h.pin ? 'pin' : h.borrows && h.sub && !h.loan ? 'loan' : null;

  // ---- the tree -------------------------------------------------------------------------
  const infos = new Map(); HM.treeInfo = ids => { const key = ids && ids.length ? ids.join() : ''; let o = infos.get(key); if (o) return o; if (infos.size > 7) infos.clear(); infos.set(key, o = treeInfo(ids)); return o; }; // only read, never changed by its callers
  const treeInfo = ids => { const o = { subs: new Set(HM.START_UNLOCKS.subs), locks: new Set(), fives: new Set(), thirds: new Set(), fx: {} }; for (const id of ids || []) { const n = HM.META[id]; if (!n) continue; if (n.sub) o.subs.add(n.sub); if (n.lock) o.locks.add(n.lock); if (n.five) o.fives.add(n.five); if (n.third) o.thirds.add(n.third); for (const k in n.fx || {}) o.fx[k] = (o.fx[k] || 0) + n.fx[k]; } return o; };
  HM.canBuy = (ids, id) => { const n = HM.META[id]; return !!n && !ids.includes(id) && !(n.fork && ids.includes(n.fork)) && (!n.from.length || n.from.some(f => ids.includes(f))); };

  // ---- bonds ----------------------------------------------------------------------------
  const isClass = k => !!HM.CLASSES[k], fits = (h, k) => isClass(k) ? h.cls === k : h.sub === k;
  /** active bonds for a list of heroes: [{id, sides:[heroes, heroes]}] */
  HM.activeBonds = party => { const out = []; for (const id in HM.BONDS) { const [a, b] = HM.BONDS[id].who, A = party.filter(h => fits(h, a)), C = party.filter(h => fits(h, b)); if (a === b ? A.length > 1 : A.length && C.length) out.push({ id, sides: a === b ? [A, A.slice(1).concat(A[0])] : [A, C] }); } return out; };
  /** bonds one change away: what a hero with (cls, sub) would add */
  HM.bondsWith = (party, cls, sub, not) => { const now = new Set(HM.activeBonds(party).map(b => b.id)), rest = party.filter(h => h !== not); return HM.activeBonds(rest.concat([{ id: '?', cls, sub }])).map(b => b.id).filter(id => !now.has(id)); };
  const WHO = k => isClass(k) ? HM.CLASSES[k].name : HM.SUBS[k].name; HM.bondWho = id => HM.BONDS[id].who.map(WHO);

  // ---- items ----------------------------------------------------------------------------
  let uidN = 0; HM.uid = () => (Date.now().toString(36) + (uidN++).toString(36) + Math.floor(Math.random() * 1296).toString(36));
  HM.rollRarity = (rng, luck = 0, min = 0) => Math.max(min, rng.weighted([0, 1, 2, 3, 4], i => HM.RARITY[i].w * Math.pow(1 + luck * .5, i)));
  HM.canUse = (h, it) => { const d = HM.ITEMS[it.base]; return d.slot !== 'weapon' || HM.CLASSES[h.cls].wpn.includes(d.fam); };
  /** the slots an item may go in, the usual one first. A shield fits either hand; other second weapons need the throne */
  HM.slotsFor = (h, it, two) => { const d = HM.ITEMS[it.base]; return !HM.canUse(h, it) || d.slot === 'relic' ? [] : d.slot === 'weapon' && (two || d.fam === 'shield') ? ['weapon', 'off'] : [d.slot]; };
  /** classes: weapons lean toward these; locks: opened item groups */
  HM.makeItem = (rng, lvl, { rar, base, slot, luck = 0, min = 0, classes, locks } = {}) => {
    rar = rar === undefined ? HM.rollRarity(rng, luck, min) : rar;
    if (!base) { const fam = classes && new Set(classes.flatMap(c => HM.CLASSES[c].wpn)), ok = k => { const d = HM.ITEMS[k]; return (!slot || d.slot === slot) && (d.fixed === undefined ? rar < 3 : d.fixed === rar) && (!d.lock || (locks && locks.has(d.lock))); }; const pool = Object.keys(HM.ITEMS).filter(ok); base = rng.weighted(pool.length ? pool : Object.keys(HM.ITEMS).filter(k => HM.ITEMS[k].fixed === undefined), k => { const d = HM.ITEMS[k]; return (d.slot === 'relic' ? .7 : 1) * (d.slot === 'weapon' ? (fam && !fam.has(d.fam) ? .08 : .9) : 1.15) * (d.set ? .8 : 1) * (d.cursed ? 1.6 : 1); }); }
    const d = HM.ITEMS[base]; if (d.fixed !== undefined) rar = d.fixed; else rar = Math.min(rar, 2); return { uid: HM.uid(), base, rar, lvl: Math.max(1, Math.round(lvl)), up: 0 };
  };
  const SC = HM.ITEM_SCALE;
  HM.itemMods = it => { const d = HM.ITEMS[it.base], out = {}, n = it.rar < 2 && d.stats.length > 1 ? 1 : d.stats.length, relic = d.slot === 'relic'; d.stats.slice(0, n).forEach((k, i) => { const flat = HM.STATS[k].flat; let v = HM.STAT_SIZE[k] * HM.rarityMult(it) * (i ? .8 : 1) * (d.slot === 'weapon' && k === 'power' ? 1.5 : d.slot === 'off' ? .75 : 1) * (flat ? (1 + SC.perLevel * (it.lvl - 1)) * (1 + SC.perUpgrade * it.up) : 1 + SC.pctPerUpgrade * it.up) * (relic && !['hpP', 'powerP', 'restP'].includes(k) ? SC.relic : 1); /* percentages keep one decimal, so every upgrade step shows */ out[k] = flat ? Math.max(1, Math.round(v)) : Math.max(1, Math.round(v * 10) / 10); if (it.up && flat) out[k] = Math.max(out[k], Math.round(v / (1 + SC.perUpgrade * it.up)) + it.up); }); return out; };
  HM.itemName = it => HM.ITEMS[it.base].name + (it.up ? ' +' + it.up : '');
  HM.upgradeCost = (it, run) => Math.max(1, Math.ceil((4 + it.up * 3 + it.rar * 2) * (run && run.keepsakes.includes('hammer') ? .5 : 1) * (1 - (run && run.tfx.cheapUp || 0) / 100)));
  // what each stat is worth to a hero: for "better" arrows, Equip best and the test bot
  const WT = { power: 3.2, hp: .16, hpP: 1.8, arm: .7, ward: .55, as: 1.1, crit: 1.15, critD: .4, dodge: 1.3, ls: 1.5, thorns: .6, haste: .9, regen: 1.6, healP: .15, shieldP: .1, drP: 2, exec: .45, openP: .5, atkP: .9, abP: .7, pierce: .6, threat: .05, goldP: .15, xpP: .4, restP: 1, emberP: .1, powerP: 2, reactP: .15 };
  const TAGW = { burnP: 'Burn', poisonP: 'Poison', bleedP: 'Bleed', frostP: 'Chill', shockP: 'Shock', holyP: 'Holy', summonP: 'Summon', totemP: 'Totem', regrowP: 'Regrowth', trapP: 'Trap', reactP: 'Reaction', healP: 'Heal', shieldP: 'Shield', thorns: 'Reflect', ls: 'Leech', dodge: 'Dodge', crit: 'Crit', critD: 'Crit', exec: 'Finisher' };
  HM.itemScore = (it, h, tags) => { const d = HM.ITEMS[it.base], m = HM.itemMods(it); tags = tags || (h ? HM.heroTags(h) : new Set()); let s = d.text ? 5 + it.rar * 2 : 0; for (const k in m) { let w = WT[k] === undefined ? .02 : WT[k]; if (TAGW[k]) w = tags.has(TAGW[k]) ? Math.max(w, .75) * 1.25 : w * (k === 'reactP' ? .4 : 1); s += m[k] * w; } if (d.tags && h) s += d.tags.some(t => tags.has(t)) ? 12 : -4; if (d.set && h) { const q = Object.keys(h.gear).filter(s => s !== 'off').map(s => h.gear[s]).filter(x => x && x.uid !== it.uid && HM.ITEMS[x.base].set === d.set).length; s += q * 7; } if (d.price) s -= 12; return s; };
  HM.setCount = h => { const c = {}; for (const s in h.gear) { if (s === 'off') continue; const it = h.gear[s], k = it && HM.ITEMS[it.base].set; if (k) c[k] = (c[k] || 0) + 1; } return c; };

  // ---- stats ----------------------------------------------------------------------------
  HM.finalStats = (def, M) => {
    const b = def.base, g = def.grow || {}, n = (def.lvl || 1) - 1, q = k => (b[k] || 0) + (g[k] || 0) * n, m = k => M[k] || 0, S = {};
    S.hp = Math.max(1, Math.round((q('hp') + m('hp')) * (1 + Math.max(-80, m('hpP')) / 100))); S.arm = Math.max(0, (q('arm') + m('arm')) * (1 + m('armP') / 100)); S.ward = Math.max(0, (q('ward') + m('ward')) * (1 + m('wardP') / 100));
    S.haste = m('haste'); S.as = Math.max(.12, b.as * (1 + Math.max(-80, m('as') + S.haste * m('hasteAs') / 100) / 100) * (1 + m('asX') / 100)); S.dodge = Math.min(B.dodgeCap + m('dodgeCap'), (b.dodge || 0) + m('dodge')); S.crit = (b.crit || 0) + m('crit'); S.critD = B.critBase + m('critD'); if (m('critOver') && S.crit > 50) { S.critD += (S.crit - 50) * m('critOver'); S.crit = 50; } S.crit = Math.min(100, S.crit);
    S.power = Math.max(1, (q('power') + m('power') + S.arm * m('armPow') / 100 + S.hp * m('hpPow') / 100) * (1 + (m('powerP') + S.dodge * m('dodgePow')) / 100)); S.ls = Math.min(B.leechCap, m('ls')); S.thorns = ((b.thorns || 0) + m('thorns') + S.arm * m('armThorns') / 100) * (1 + m('thornsP') / 100); S.regen = m('regen'); S.drP = Math.min(B.drCap, m('drP')); S.healP = m('healP'); S.shieldP = m('shieldP');
    return S;
  };
  HM.reduction = a => a / (a + 100);
  /** sources the whole party gets */
  HM.teamSources = run => { const out = []; for (const [k, d] of HM.reignParts(run.reign)) out.push(source(k, d)); for (const k of run.keepsakes) if (HM.KEEPSAKES[k]) out.push(source('keep:' + k, HM.KEEPSAKES[k])); for (const k of run.shrines) if (HM.SHRINES[k]) out.push(source('shrine:' + k, HM.SHRINES[k])); for (const t in HM.DOCTRINES) for (const n of HM.DOCTRINES[t].nodes) if (run.doctrines.includes(n.id)) out.push(source('doc:' + n.id, n)); for (const k of run.boons || []) if (HM.BOONS[k]) out.push(source('boon:' + k, HM.BOONS[k])); if (run.legacy) { const a = {}; for (const k in run.legacy.lv) a[HM.LEGACY[k].stat] = HM.LEGACY[k].per * run.legacy.lv[k]; if (Object.keys(a).length) out.push(source('legacy', { name: 'Legacy', icon: 'crown:gold', aura: a })); } for (const k of run.oaths || []) { const d = HM.OATHS[k]; if (d && (d.aura || d.on)) out.push(source('oath:' + k, d)); } if (run.rules && run.rules.fading) { const n = run.stage * HM.ROWS + (run.pos ? HM.rowOf(run, run.pos.row) : 0); out.push(source('oath:fading', { name: 'Fading Light', icon: 'lantern:blood', aura: { hpP: -n, dmgP: -n } })); } if (!run.alone && run.tfx.soloKey) out.push(source('solo:key', { name: 'One Is Enough', icon: 'crown:ice', aura: { dmgP: -6 } })); for (const it of run.relics) if (it) { const d = HM.ITEMS[it.base], s = source('item:' + it.base, { ...d, mods: null, aura: d.mods }); addMods(s.aura, HM.itemMods(it)); out.push(s); } for (const k of run.tree || []) { const n = HM.META[k]; if (n && n.aura && !n.cls && !n.onlySub) out.push(source('tree:' + k, n)); } return out; };
  /* What a hero has learned in place of company. Each lesson brings Resolve: a lot of it when few walk, less in a crowd.
     Someone who walks alone by choice from the start (the Alone run) gets the full measure from the first step. */
  HM.lessonGain = run => { const K = HM.SOLO, k = run.alone ? 1 : K.crowd[Math.min(run.party.length, K.crowd.length) - 1]; return { hp: Math.round(k * (K.hp + (run.alone && run.tfx.resolve || 0))), power: Math.round(k * K.power), pts: K.pts }; };
  HM.lessonSources = (run, h) => {
    const les = h.les || [], K = HM.SOLO, out = [], solo = run.alone && !(run.rules && run.rules.lone), size = run.party.length, one = size === 1 && (solo || les.length); if (!les.length && !solo) return out;
    const n = les.length * (run.rules && run.rules.twice ? 2 : 1), k = solo ? 1 : K.crowd[Math.min(size, K.crowd.length) - 1], base = one ? solo ? 1 : K.own : 0;
    out.push(source('solo:resolve', { name: 'Resolve', icon: 'person:gold', mods: { hpP: Math.round(base * K.baseHp + n * k * (K.hp + (solo && run.tfx.resolve || 0))), powerP: Math.round(base * (K.basePower + (K.lean[h.cls] || 0)) + n * k * K.power), restP: solo && run.tfx.soloRest || 0, dmgP: solo && run.tfx.soloKey ? 8 : 0 } }));
    for (const id of les) { const [d] = HM.lessonOf(id); if (d && (d.aura || d.on)) out.push(source('solo:' + id, { ...d, aura: null, mods: d.aura })); } return out;
  };
  /** sources of one hero */
  HM.rowOf = (run, row) => run.short ? HM.SHORT.rows[row] || 0 : run.rules && run.rules.rush ? HM.RUSH[row] || 0 : row;
  HM.heroSources = (run, h, skip) => {
    const tw = HM.tweaks(run, h, skip), out = []; for (const r of HM.heroRows(h)) for (const id of r.ids) if (h.ranks[id]) out.push(HM.resolveAbility(id, h.ranks[id], h.awake[id], tw)); out.push(...HM.lessonSources(run, h)); { const q = run.legacy && run.legacy.cls[h.cls]; if (q) out.push(source('rank:' + h.cls, { name: HM.CLASSES[h.cls].name + ' mastery', icon: 'star:gold', mods: { powerP: q, hpP: q } })); } for (const s of HM.subsOf(h)) if (HM.INNATE[s]) out.push(source('innate:' + s, HM.INNATE[s])); if (h.sub && HM.SUBS[h.sub].mods) out.push(source('sub:' + h.sub, HM.SUBS[h.sub])); if (h.mast && HM.MASTERIES[h.mast]) out.push(source('mast:' + h.mast, HM.MASTERIES[h.mast])); if (h.pin && HM.PINNACLES[h.pin]) out.push(source('pin:' + h.pin, HM.PINNACLES[h.pin]));
    if (h.sub && h.mast && h.allMast) for (const m of HM.ownMasts(h)) if (m !== h.mast) out.push(source('mast:' + m, HM.MASTERIES[m])); if (h.sub && h.pin && h.allPin) for (const p of HM.SUBS[h.sub].pins) if (p !== h.pin) out.push(source('pin:' + p, HM.PINNACLES[p]));
    for (const s of ['weapon', 'armour', 'trinket', 'off']) { const it = h.gear[s]; if (it) { const q = source('item:' + it.base, HM.ITEMS[it.base]); addMods(q.mods, HM.itemMods(it), s === 'off' && HM.ITEMS[it.base].slot === 'weapon' ? .5 : 1); out.push(q); } } const sc = HM.setCount(h); for (const k in sc) if (sc[k] >= HM.SETS[k].n) out.push(source('set:' + k, HM.SETS[k]));
    for (const k of run.tree || []) { const n = HM.META[k]; if (n && (n.cls === h.cls || (n.onlySub && (n.onlySub === h.sub || n.onlySub === h.sub2))) && !(n.aura && !n.mods && !n.on && run.party.find(x => n.cls ? x.cls === n.cls : x.sub === n.onlySub) !== h)) out.push(source('tree:' + k, n)); } return out;
  };
  /** everything worked out: byId[hero] = {def, M, S, actives, on, src}, team = summed party stats, bonds. skip: a Set of source keys to leave out (used by tests) */
  HM.buildParty = (run, skip) => {
    const keep = l => skip ? l.filter(s => !skip.has(s.key)) : l, team = keep(HM.teamSources(run)), own = run.party.map(h => keep(HM.heroSources(run, h, skip))), bonds = HM.activeBonds(run.party).filter(b => !skip || !skip.has('bond:' + b.id)), aura = {};
    for (const b of bonds) { const d = HM.BONDS[b.id], give = (h, mate) => { const i = run.party.indexOf(h), s = source('bond:' + b.id, d); s.on.forEach(t => { t.mate = mate.map(x => x.id); }); if (i >= 0) own[i].push(s); }; const [P, Q] = b.sides; if (d.who[0] === d.who[1]) P.forEach((h, i) => give(h, [Q[i]])); else { if (d.to === 'both' || d.to === 0 || d.to === 'all') P.forEach(h => give(h, Q)); if (d.to === 'both' || d.to === 1 || d.to === 'all') Q.forEach(h => give(h, P)); } }
    if (run.rules && run.rules.mirror) aura.powerP = 3 * bonds.length;
    for (const s of team) { addMods(aura, s.aura); addMods(aura, s.team); } for (const l of own) for (const s of l) { addMods(aura, s.aura); addMods(aura, s.team); } const teamOn = team.flatMap(s => s.on), out = { team: aura, byId: {}, bonds: bonds.map(b => b.id) };
    run.party.forEach((h, i) => { const c = HM.CLASSES[h.cls], M = { ...aura }; for (const s of own[i]) addMods(M, s.mods); const top = Object.keys(h.ranks || {}).filter(k => h.ranks[k] >= B.maxRank).length; if (top) addMods(M, { powerP: top * B.focus, hpP: top * B.focus }); const def = { base: c.base, grow: c.grow, lvl: h.lvl }; out.byId[h.id] = { def, M, S: HM.finalStats(def, M), actives: own[i].filter(s => s.cd), on: own[i].flatMap(s => s.on).concat(teamOn), src: own[i].concat(team) }; }); return out;
  };
  HM.maxParty = run => run.alone || (run.rules && run.rules.lone) ? 1 : run.rules && run.rules.pair ? 2 : B.maxParty + ((run.throne || []).includes('sixth') ? 1 : 0);
  HM.xpNeed = l => B.xpBase + B.xpPerLevel * l;
})(globalThis.HM = globalThis.HM || {});
