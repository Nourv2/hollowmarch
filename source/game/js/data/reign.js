/* THE REIGN: what Crowns are for, and what there is to do after everything else is done.
   REIGN      every Crown ever earned counts. Each step of your Reign makes all heroes a little stronger and opens something.
   EDICTS     laws for your own party, bought and raised with Crowns. A few may be in force at once, so every run can be built around them.
   REGALIA    five royal pieces with rolled stats, houses and a few powers of their own. They only come from the Ascent, and get better the higher you climb.
   ASCENT     a tower without a top. Your finished parties climb it: three fights a floor, a blessing between them, and rules that change every week. */
(function (HM) {
  'use strict';
  const { hit, ap, heal, shield, buff, order, cdr, on } = HM.FX;
  // ---------- Reign
  HM.reignNeed = n => Math.round(2 * Math.pow(n, 1.55)); // Crowns ever earned for step n
  /** difficulties a win on the highest one opens: a strong ruler does not climb them one by one */
  HM.stepsUp = m => { const l = HM.reignOf(m).lv; return l >= 10 ? 3 : l >= 5 ? 2 : 1; };
  HM.reignOf = m => { const c = m.crownsAll || 0; let n = 0; while (n < 200 && c >= HM.reignNeed(n + 1)) n++; return { lv: n, have: c, from: n ? HM.reignNeed(n) : 0, next: HM.reignNeed(n + 1) }; };
  HM.REIGN = { 1: 'You can use 1 Edict', 2: 'The Ascent opens', 5: '2 Edicts at once, and a win opens 2 difficulties', 10: '3 Edicts at once, and a win opens 3 difficulties', 15: 'Regalia found is 1 rarity higher half of the time', 20: '4 Edicts at once' };
  HM.edictSlots = lv => lv >= 20 ? 4 : lv >= 10 ? 3 : lv >= 5 ? 2 : lv >= 1 ? 1 : 0;

  // ---------- Edicts. eff(n) for level 1-3; cost per level: base x level
  const D = HM.EDICTS = {}, e = (id, cost, name, icon, v, text, eff) => { D[id] = { name, icon, cost, v, text: n => text.replace(/\{(\w)\}/g, (q, k) => String(k === 'a' ? v[n - 1] : v[n - 1][k])), eff: n => eff(v[n - 1]) }; };
  e('vanguard', 2, 'The First Blow', 'daggers:gold', [2, 3, 4], 'Combat start: every hero attacks {a} times at once.', a => ({ on: [on('start', order('self', 100, { n: a }))] }));
  e('breaker', 2, 'Break Their Nerve', 'hourglass:cyan', [20, 32, 45], 'When you break a prepared attack: all allies deal {a}% more damage for 6s and their cooldowns drop by 1s.', a => ({ on: [on('broke', [buff('allies', 'dmgP', a, 6), cdr(1, 'allies')])] }));
  e('feast', 2, 'Spoils for All', 'heart:gold', [4, 7, 10], 'When an enemy dies: every hero heals {a}% Max HP.', a => ({ on: [on('foedown', heal('self', a, { pow: 'hp' }))] }));
  e('glass', 2, 'Crown of Glass', 'shard:gold', [26, 38, 50], '+{a}% damage, but -20% Max HP.', a => ({ aura: { dmgP: a, hpP: -20 } }));
  e('stone', 2, 'Crown of Stone', 'shield:stone', [8, 12, 16], 'Take {a}% less damage, but attack 12% slower.', a => ({ aura: { drP: a, as: -12 } }));
  e('echo', 3, 'Say It Twice', 'spiral:gold', [8, 13, 18], 'Every ability has a {a}% chance to be cast twice.', a => ({ aura: { echo: a } }));
  e('hunt', 2, 'A Price on Every Head', 'target:gold', [5, 8, 12], 'Combat start: Marks all enemies for {a}s.', a => ({ on: [on('start', ap('mark', 0, 'all', { t: a }), { solo: 1 })] }));
  e('storm', 3, 'The Crown Attracts Lightning', 'bolt:gold', [65, 95, 130], 'Every 6s: each hero strikes a random enemy for {a}% Power and applies 1 Shock.', a => ({ on: [on('tick', [hit('random', a, { el: 'shock' }), ap('shock', 1)], { every: 6 })] }));
  e('guard', 2, 'King\'s Guard', 'shield:gold', [14, 20, 27], 'Combat start and every 12s: shield every hero for {a}% Max HP.', a => ({ on: [on('start', shield('self', a, { pow: 'hp' })), on('tick', shield('self', a, { pow: 'hp' }), { every: 12 })] }));
  e('pact', 2, 'Blood Tithe', 'drop:gold', [7, 10, 13], 'Every 8s: lose 4% HP and gain +{a}% Power for the rest of combat (max 8 stacks).', a => ({ on: [on('tick', [{ do: 'pay', pct: 4 }, buff('self', 'powerP', a, 99, { max: 8 })], { every: 8 })] }));
  e('last', 3, 'Nobody Dies Today', 'heart:ice', [8, 14, 22], 'Once per combat, every hero survives a lethal hit with {a}% HP.', a => ({ aura: { cheat: a } }));
  e('school', 2, 'Royal Academy', 'book:gold', [8, 14, 20], '+{a}% XP from combat.', a => ({ aura: { xpP: a } }));
  e('react', 2, 'The Alchemist at Court', 'spark:gold', [20, 32, 45], 'Reactions are {a}% stronger, and every 4th attack applies Burn, Chill or Shock in turn.', a => ({ aura: { reactP: a }, on: [on('hit', ap('cycle', 2, 'tgt'), { nth: 4 })] }));
  e('sharp', 2, 'Sharpened Crown', 'sword:gold', [7, 11, 15], '+{a}% Crit Chance and twice that in Crit Damage.', a => ({ aura: { crit: a, critD: a * 2 } }));
  e('march', 2, 'Forced March', 'boot:gold', [10, 15, 21], '+{a}% Attack Speed and Haste, but you recover 8% less HP after combat.', a => ({ aura: { as: a, haste: a, restP: -8 } }));
  HM.edictCost = (id, lv) => D[id].cost * (lv + 1);

  // ---------- Regalia
  HM.REG_SLOTS = { crown: { name: 'Crown', icon: 'crown', pool: ['powerP', 'hpP', 'crit', 'xpP'] }, scepter: { name: 'Scepter', icon: 'mace', pool: ['powerP', 'abP', 'atkP', 'haste', 'as'] }, orb: { name: 'Orb', icon: 'orb', pool: ['abP', 'haste', 'healP', 'shieldP', 'powerP'] }, ring: { name: 'Ring', icon: 'ring', pool: ['crit', 'critD', 'ls', 'as', 'dodge'] }, mantle: { name: 'Mantle', icon: 'cloak', pool: ['hpP', 'armP', 'wardP', 'drP', 'restP'] } };
  HM.REG_BASE = { powerP: 2, hpP: 3, crit: 1.4, xpP: 3.5, abP: 3, atkP: 3, haste: 2, as: 2.4, healP: 4, shieldP: 5, critD: 5, ls: .8, dodge: 1, armP: 4, wardP: 4, drP: .7, restP: 2 };
  HM.REG_RAR = [{ name: 'Plain', color: '#9a8d86', n: 1 }, { name: 'Fine', color: '#7fc25a', n: 2 }, { name: 'Noble', color: '#5aa0e8', n: 3 }, { name: 'Royal', color: '#b27cf0', n: 4 }, { name: 'Ancient', color: '#f2b84b', n: 4 }];
  /* Five houses. Wearing 2 and 4 pieces of one house adds something. */
  const H = HM.HOUSES = { mill: { name: 'House of the Mill', icon: 'mill:gold', ramp: 'rust', t2: '+6% Power', t4: 'Every 10s: all allies gain +6% Power for the rest of combat (max 6 stacks)', m2: { powerP: 6 }, on4: [on('tick', buff('self', 'powerP', 6, 99, { max: 6 }), { every: 10 })] },
    tide: { name: 'House of the Tide', icon: 'wave:ice', ramp: 'cyan', t2: '+10% Healing and Shielding', t4: 'Heals also give a shield worth 12% of the amount, and 30% of overhealing becomes a shield', m2: { healP: 10, shieldP: 10 }, m4: { healShield: 12, overheal: 30 } },
    bloom: { name: 'House of the White Orchard', icon: 'leaf:gold', ramp: 'moss', t2: '+8% Max HP', t4: 'Once per combat below 35% HP: heal 30% Max HP and gain +25% Attack Speed for 8s', m2: { hpP: 8 }, on4: [on('low', [heal('self', 30, { pow: 'hp' }), buff('self', 'as', 25, 8)])] },
    ember: { name: 'House of Embers', icon: 'flame:gold', ramp: 'fire', t2: '+10% Ability Damage', t4: 'Every 4th ability also deals 120% Power Fire damage to a random enemy and applies 3 Burn', m2: { abP: 10 }, on4: [on('cast', [hit('random', 120, { el: 'fire' }), ap('burn', 3)], { nth: 4 })] },
    moon: { name: 'House of the Broken Moon', icon: 'moon:ice', ramp: 'indigo', t2: '+6% Crit Chance', t4: 'Crits make the target take 5% more damage for 5s (max 4 stacks)', m2: { crit: 6 }, on4: [on('crit', buff('tgt', 'drP', -5, 5, { max: 4 }), { cd: .4 })] } };
  /* Only Ancient pieces have one of these. */
  const U = HM.REG_POWERS = { hours: ['The Long Hour', 'Fatigue starts 15s later.', { fatigue: 15 }], opener: ['Open Court', 'Abilities start combat with 45% of their cooldown done.', { aura: { cdStart: 45 } }], giant: ['Giant\'s Share', '+18% damage to enemies above 80% HP.', { aura: { openP: 18 } }], axe: ['The Headsman\'s Due', '+30% damage to enemies below 35% HP.', { aura: { exec: 30 } }], nine: ['Nine Lives', 'Survive one more lethal hit per combat with 15% HP.', { aura: { nine: 1 } }], thorn: ['Crown of Thorns', 'Gain Thorns equal to 12% of Armor.', { aura: { armThorns: 12 } }], snap: ['Cold Stare', 'When you break a prepared attack: Freeze... its owner takes 150% Power damage.', { on: [on('broke', hit('tgt', 150))] }], tithe: ['Golden Tithe', '+40% gold and +25% embers from combat.', { aura: { goldP: 40, emberP: 25 } }] };
  U.snap[1] = 'When you break a prepared attack, its owner also takes 150% Power damage.';
  const scale = f => 1 + Math.min(f, 60) * .045 + Math.max(0, Math.sqrt(Math.max(0, f - 60)) * .16);
  HM.regVal = (it, i) => { const [k, r] = it.a[i]; return Math.round(HM.REG_BASE[k] * scale(it.f) * (.75 + .5 * r) * 10) / 10; };
  HM.rollReg = (rng, floor, luck = 0) => { const s = rng.pick(Object.keys(HM.REG_SLOTS)), q = rng.next() * 100 - luck - Math.min(25, floor * .6); let r = q < 3 ? 4 : q < 14 ? 3 : q < 38 ? 2 : q < 72 ? 1 : 0; const pool = rng.shuffle(HM.REG_SLOTS[s].pool.slice()).slice(0, HM.REG_RAR[r].n), it = { u: HM.uid(), s, r, f: floor, h: rng.pick(Object.keys(H)), a: pool.map(k => [k, Math.round(rng.next() * 100) / 100]), n: 0 }; if (r === 4) it.p = rng.pick(Object.keys(U)); return it; };
  HM.regScore = it => it.a.reduce((a, [k, r]) => a + scale(it.f) * (.75 + .5 * r), 0) * 10 + (it.p ? 12 : 0);
  HM.regDust = it => Math.round([1, 2, 4, 9, 20][it.r] * (1 + it.f / 12));
  HM.regName = it => HM.REG_RAR[it.r].name + ' ' + HM.REG_SLOTS[it.s].name;
  HM.cleanReg = it => { const N = (x, a, b) => typeof x === 'number' && isFinite(x) ? Math.max(a, Math.min(b, x)) : a, own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k); if (!it || typeof it !== 'object' || !own(HM.REG_SLOTS, it.s) || !own(H, it.h) || !Array.isArray(it.a)) return null; const r = Math.round(N(it.r, 0, 4)); return { u: typeof it.u === 'string' ? it.u.slice(0, 20) : HM.uid(), s: it.s, r, f: Math.round(N(it.f, 1, 9999)), h: it.h, a: it.a.filter(x => Array.isArray(x) && own(HM.REG_BASE, x[0])).slice(0, 4).map(x => [x[0], N(x[1], 0, 1)]), n: Math.round(N(it.n, 0, 999)), ...(r === 4 && own(U, it.p) ? { p: it.p } : {}) }; };

  // ---------- what a run or a climb takes along
  HM.reignFor = m => ({ lv: HM.reignOf(m).lv, ed: Object.fromEntries((m.sworn || []).filter(k => D[k] && (m.edicts || {})[k]).slice(0, HM.edictSlots(HM.reignOf(m).lv)).map(k => [k, m.edicts[k]])), reg: Object.values(m.reg || {}).filter(Boolean) });
  HM.cleanReign = q => { q = q && typeof q === 'object' ? q : {}; const ed = {}; for (const k in q.ed || {}) if (Object.prototype.hasOwnProperty.call(D, k)) ed[k] = Math.max(1, Math.min(3, Math.round(q.ed[k]) || 1)); return { lv: Math.max(0, Math.min(200, Math.round(+q.lv) || 0)), ed, reg: (Array.isArray(q.reg) ? q.reg : []).map(HM.cleanReg).filter(Boolean).slice(0, 5) }; };
  /** as sources: {name, icon, aura, on} */
  HM.reignParts = q => {
    const out = []; if (!q) return out; if (q.lv) out.push(['reign', { name: 'Your Reign', icon: 'crown:gold', aura: { powerP: q.lv, hpP: q.lv } }]); for (const k in q.ed) out.push(['edict:' + k, { name: D[k].name, icon: D[k].icon, ...D[k].eff(q.ed[k]) }]);
    const a = {}, houses = {}; for (const it of q.reg) { it.a.forEach(([k], i) => { a[k] = (a[k] || 0) + HM.regVal(it, i); }); houses[it.h] = (houses[it.h] || 0) + 1; if (it.p) { const [name, , eff] = U[it.p]; out.push(['royal:' + it.p, { name, icon: HM.REG_SLOTS[it.s].icon + ':gold', ...eff }]); } } if (Object.keys(a).length) out.push(['regalia', { name: 'Regalia', icon: 'crown:cyan', aura: a }]);
    for (const k in houses) { const h = H[k]; if (houses[k] >= 2) out.push(['house2:' + k, { name: h.name, icon: h.icon, aura: h.m2 }]); if (houses[k] >= 4) out.push(['house4:' + k, { name: h.name, icon: h.icon, aura: h.m4 || {}, on: h.on4 || [] }]); } return out;
  };
  HM.royalHours = q => q && q.reg.some(it => it.p === 'hours') ? 15 : 0;

  // ---------- blessings between the fights of a floor
  const B = HM.BLESSINGS = {}, b = (id, name, icon, text, eff) => { B[id] = { name, icon, text, ...eff }; };
  b('wrath', 'Wrath', 'sword:fire', '+20% damage.', { aura: { dmgP: 20 } }); b('wall', 'The Wall', 'shield:stone', 'Take 12% less damage.', { aura: { drP: 12 } }); b('tempo', 'Tempo', 'hourglass:gold', '+20% Attack Speed and Haste.', { aura: { as: 20, haste: 20 } }); b('blood', 'Red Wine', 'drop', '+10% Lifesteal.', { aura: { ls: 10 } });
  b('eyes', 'Clear Eyes', 'eye:gold', '+12% Crit Chance and +25% Crit Damage.', { aura: { crit: 12, critD: 25 } }); b('hale', 'Hale', 'heart', '+25% Max HP.', { aura: { hpP: 25 } }); b('mercy', 'Mercy', 'plus:gold', '+35% Healing and Shielding.', { aura: { healP: 35, shieldP: 35 } }); b('spark', 'Sparks', 'bolt', 'Attacks have a 25% chance to apply 2 Shock.', { on: [on('hit', ap('shock', 2, 'tgt'), { chance: 25 })] });
  b('pyre', 'Pyre', 'flame', 'Attacks have a 25% chance to apply 2 Burn.', { on: [on('hit', ap('burn', 2, 'tgt'), { chance: 25 })] }); b('frost', 'Hoarfrost', 'snow', 'Attacks have a 30% chance to apply 1 Chill.', { on: [on('hit', ap('chill', 1, 'tgt'), { chance: 30 })] }); b('second', 'Second Wind', 'wing:gold', 'Every hero survives a lethal hit with 25% HP.', { aura: { cheat: 25 } }); b('rage', 'Cornered', 'flame:blood', 'Deal more damage the lower your HP, up to +45%.', { aura: { rage: 45 } });
  // the bold ones: twice as strong, and they ask for something back
  b('bare', 'All In', 'daggers:blood', '+45% damage, but take 20% more damage.', { aura: { dmgP: 45, drP: -20 } }); b('stone', 'Stone Skin', 'armour', 'Take 28% less damage, but -25% Attack Speed.', { aura: { drP: 28, as: -25 } }); b('dry', 'Dry Well', 'drop:iron', '+55% Max HP, but -50% healing done.', { aura: { hpP: 55, healP: -50 } }); b('rush', 'No Tomorrow', 'hourglass:fire', '+45% Attack Speed and Haste, but -20% Max HP.', { aura: { as: 45, haste: 45, hpP: -20 } });
})(globalThis.HM = globalThis.HM || {});
