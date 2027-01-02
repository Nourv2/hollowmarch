/* GOALS: what there is to do over many runs. Each: id, tab, name, icon, text, need (how many), how(meta) -> how far, pay {marks | crowns}.
   Progress is read from the saved meta: tot = running totals, rec = best difficulty beaten (+1) by class and subclass, feats = things done once. Claimed goals stand in meta.goals. */
(function (HM) {
  'use strict';
  const PAY = .5; // share of the written Marks that goals really pay
  const G = HM.GOALS = {}, g = (tab, id, name, icon, text, need, how, pay) => { if (pay.marks) pay = { marks: Math.round(pay.marks * PAY / 5) * 5 }; G[id] = { id, tab, name, icon, text, need, how, pay }; }, R = ['', ' II', ' III', ' IV', ' V'];
  /** a row of goals, one harder than the last: steps = [[need, marks or -crowns], ...]; # in the text is the number */
  const row = (tab, id, name, icon, text, how, steps) => steps.forEach(([n, p], i) => g(tab, id + (i + 1), name + R[i], icon, text.replace('#', String(n)).replace(/\b1 ((?:\w+ )?\w+?)s\b/, '1 $1'), n, how, p < 0 ? { crowns: -p } : { marks: p }));
  const tot = k => m => (m.tot || {})[k] || 0, feat = k => m => (m.feats || []).includes(k) ? 1 : 0, rec = m => m.rec || {};
  // ---- runs
  row('Runs', 'win', 'Victorious', 'crown:gold', 'Win # full runs.', m => m.wins, [[1, 60], [5, 150], [15, 250], [30, -1], [60, -1]]);
  row('Runs', 'short', 'Quick Work', 'boot', 'Win # short runs.', m => m.shorts, [[1, 30], [10, 120], [30, 250]]);
  row('Runs', 'far', 'Into the Deep', 'hourglass', 'Reach row # in a single run.', m => m.best, [[14, 30], [28, 60], [42, 120], [56, 250], [84, -1]]);
  row('Runs', 'boss', 'Boss Slayer', 'skull:gold', 'Defeat # bosses.', tot('bosses'), [[3, 40], [20, 120], [60, 250], [150, -1]]);
  row('Runs', 'elite', 'Elite Hunter', 'skull', 'Defeat # Elites.', tot('elites'), [[5, 30], [40, 120], [150, 250], [400, 250]]);
  row('Runs', 'kill', 'Body Count', 'daggers', 'Kill # enemies.', tot('kills'), [[100, 30], [1000, 120], [4000, 250], [12000, -1]]);
  // ---- difficulty: m.night is the highest open one, so the best beaten is one below
  const beat = m => Math.max(0, (m.topped || 0)); row('Difficulty', 'diff', 'Climber', 'flame:blood', 'Win a full run on difficulty #.', beat, [[1, 80], [3, 200], [6, 250], [10, -1], [15, -1]]); g('Difficulty', 'diff6', 'Nightmare', 'skull:blood', 'Win a full run on difficulty 20.', 20, beat, { crowns: 3 });
  row('Crowns', 'reign', 'Long Live', 'crown:gold', 'Reach Reign #.', m => HM.reignOf(m).lv, [[1, 100], [3, 200], [6, -2], [10, -4], [15, -6], [20, -10]]);
  row('Crowns', 'climb', 'Higher', 'up:gold', 'Clear floor # of the Ascent.', m => (m.asc || {}).best || 0, [[3, 100], [10, -2], [20, -3], [30, -5], [50, -8], [75, -12], [100, -20]]);
  row('Crowns', 'law', 'Lawgiver', 'scroll:gold', 'Raise # Edicts to level 3.', m => Object.values(m.edicts || {}).filter(x => x > 2).length, [[1, 150], [5, -3], [15, -10]]);
  row('Crowns', 'throne', 'Royalty', 'crown', 'Claim # throne upgrades.', m => m.throne.length, [[3, 80], [10, 200], [20, 400]]);
  row('Difficulty', 'past', 'Beyond', 'skull:arcane', 'Win a full run on difficulty #.', beat, [[25, -4], [30, -5], [40, -8], [50, -15]]);
  // ---- heroes
  const C = ['fighter', 'mage', 'assassin', 'archer', 'healer'], N = { fighter: 'a Fighter', mage: 'a Mage', assassin: 'an Assassin', archer: 'an Archer', healer: 'a Healer' }, ic = { fighter: 'shield', mage: 'orb', assassin: 'daggers', archer: 'bow', healer: 'plus' };
  for (const c of C) { const nm = c[0].toUpperCase() + c.slice(1); g('Heroes', 'c1_' + c, nm + ' Main', ic[c], 'Win a full run starting with ' + N[c] + '.', 1, m => rec(m)[c] ? 1 : 0, { marks: 80 }); g('Heroes', 'c2_' + c, nm + ' Veteran', ic[c] + ':gold', 'Win on difficulty 5 or higher starting with ' + N[c] + '.', 5, m => Math.max(0, (rec(m)[c] || 0) - 1), { marks: 250 }); g('Heroes', 'c3_' + c, nm + ' Legend', ic[c] + ':cyan', 'Win on difficulty 10 or higher starting with ' + N[c] + '.', 10, m => Math.max(0, (rec(m)[c] || 0) - 1), { crowns: 1 }); }
  const subs = m => Object.keys(HM.SUBS).filter(s => rec(m)[s]).length; row('Heroes', 'subs', 'Collector', 'person:gold', 'Win with # different subclasses.', subs, HM.DARK ? [[3, 80], [7, 160], [12, 300], [16, -1], [20, -2]] : [[5, 80], [12, 160], [20, 300], [28, -1], [35, -2]]);
  // ---- collection
  row('Collection', 'tree', 'Gardener', 'leaf:gold', 'Own # tree nodes.', m => m.tree.filter(k => HM.META[k] && !HM.META[k].rankOf).length, [[20, 40], [75, 100], [150, 200], [250, 250], [330, -1]]);
  row('Collection', 'bond', 'Team Player', 'bond', 'Discover # bonds.', m => m.bonds.length, [[10, 40], [30, 100], [55, 200], [75, -1]]);
  row('Collection', 'react', 'Alchemist', 'spark:gold', 'Discover # reactions.', m => m.reacts.length, [[4, 40], [10, 100], [16, 250]]);
  row('Collection', 'set', 'Dressed to Kill', 'armour:gold', 'Complete # item sets.', m => (m.sets || []).length, [[1, 40], [5, 120], [12, 250]]);
  row('Collection', 'story', 'Storyteller', 'scroll', 'Discover # encounters.', m => m.events.length, [[10, 40], [25, 100], [40, 250]]);
  row('Collection', 'foe', 'Bestiary', 'eye', 'Meet # kinds of enemies.', m => m.seen.length, [[10, 30], [20, 80], [32, 200], [40, 250], [52, -2]]);
  row('Runs', 'curse', 'Cursed Blood', 'eye:ash', 'Carry # curses in one run.', tot('curses'), [[1, 60], [3, 200], [5, -4], [8, -6]]);
  row('Runs', 'job', 'Reliable', 'scroll', 'Finish # contracts.', m => m.jobsDone || 0, [[3, 60], [15, 200], [40, -3], [100, -6]]);
  row('Heroes', 'rank', 'Trained', 'star:gold', 'Reach mastery rank 5 with # classes or subclasses.', m => Object.keys(m.skill || {}).filter(k => HM.rankOf(m, k).rank >= 5).length, [[1, 80], [6, 250], [15, -4], [40, -8]]);
  row('Collection', 'legacy', 'Old Money', 'crown:gold', 'Buy # Legacy levels.', m => Object.values(m.legacy || {}).reduce((a, x) => a + x, 0), [[4, 100], [20, 300], [50, -4]]);
  // ---- feats: single runs that go a certain way. Checked by HM.featsOf when a full run is won.
  const F = HM.FEATS = {}, f = (id, name, icon, text, ok, pay) => { F[id] = ok; g('Feats', 'f_' + id, name, icon, text, 1, feat(id), pay); }, subsIn = r => r.party.flatMap(HM.subsOf);
  f('solo', 'One Hero Army', 'person:gold', 'Win a full run solo.', r => !!r.alone, { marks: 200 });
  f('duo', 'Dynamic Duo', 'person', 'Win a party run with only 2 heroes.', r => !r.alone && r.party.length === 2, { marks: 200 });
  f('full', 'Full House', 'banner:gold', 'Win with 5 heroes of 5 different classes.', r => new Set(r.party.map(h => h.cls)).size === 5, { marks: 120 });
  f('same', 'Birds of a Feather', 'feather:gold', 'Win with 4 heroes of the same class.', r => C.some(c => r.party.filter(h => h.cls === c).length >= 4), { marks: 250 });
  f('clean', 'Flawless', 'heart:gold', 'Win without a single hero dying in any fight.', r => !r.stats.deaths, { crowns: 1 });
  f('nohealer', 'Who Needs Healing?', 'plus:blood', 'Win a party run without a Healer.', r => !r.alone && !r.party.some(h => h.cls === 'healer'), { marks: 150 });
  f('nofighter', 'Glass Cannons', 'gem:cyan', 'Win a party run without a Fighter.', r => !r.alone && !r.party.some(h => h.cls === 'fighter'), { marks: 150 });
  f('legend', 'Legendary', 'star:gold', 'Win with 4 Legendary or Mythic items equipped.', r => r.relics.filter(i => i && i.rar >= 4).length + r.party.reduce((a, h) => a + Object.values(h.gear).filter(i => i && i.rar >= 4).length, 0) >= 4, { marks: 250 });
  f('mythic', 'Masterpiece', 'anvil', 'Win with a Mythic item equipped.', r => r.relics.concat(r.party.flatMap(h => Object.values(h.gear))).some(i => i && i.rar >= 5), { marks: 200 });
  f('swarm', 'Necropolis', 'skull:arcane', HM.DARK ? 'Win with Necromancer, Rat King and Broodmother in one party.' : 'Win with Gravecaller, Gloamtwin and Wildkeeper in one party.', r => (HM.DARK ? ['necromancer', 'ratking', 'broodmother'] : ['gravecaller', 'gloamtwin', 'wildkeeper']).every(s => subsIn(r).includes(s)), { marks: 250 });
  f('roads', 'The Other Roads', 'boot:gold', HM.DARK ? 'Win a run through the Harvest Fair, Gull Harbor and the Winter Palace.' : 'Win a run through the Salt Flats, the Undermill and the Fallen Moon.', r => ['salt', 'undermill', 'fallen'].every(k => (r.lands || []).includes(k)), { crowns: 2 });
  f('oath3', 'Oathbound', 'hand:ice', 'Win with 2 oaths active.', r => (r.oaths || []).length >= 2, { marks: 250 });
  f('bare', 'Back to Basics', 'boot:dark', 'Win with the Bare Road oath (no tree).', r => (r.oaths || []).includes('bareroad'), { crowns: 1 });
  f('miller', 'The Mill Stops', 'skull:gold', 'Defeat the hidden boss.', r => r.below === 2, { crowns: 1 });
  row('Feats', 'oaths', 'True to Your Word', 'hand:gold', 'Win with # different oaths.', m => m.oathWins.length, [[3, 120], [10, 250], [20, -1], [28, -2]]);
  const day = m => Math.min(1, m.dailyBest >= 14 ? 1 : 0); g('Feats', 'daily', 'Daily Challenger', 'sun:gold', 'Clear the first region of a daily run.', 1, day, { marks: 80 });
  /** state of a goal: how far (never above need), done, claimed */
  HM.goalOf = (m, id) => { const d = G[id], n = Math.max(0, Math.min(d.need, Math.floor(d.how(m) || 0))); return { n, done: n >= d.need, paid: (m.goals || []).includes(id) }; };
  HM.goalsReady = m => Object.keys(G).filter(k => { const s = HM.goalOf(m, k); return s.done && !s.paid; });
  /** the goals nearest to done; of a row only the next one */
  HM.goalsNext = (m, n = 3) => { const out = [], rows = new Set(); for (const k in G) { const s = HM.goalOf(m, k), r = k.replace(/\d$/, ''); if (s.done || rows.has(r)) continue; rows.add(r); out.push([k, s.n / G[k].need]); } return out.sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]); };
  HM.claimGoal = (m, id) => { const s = HM.goalOf(m, id); if (!s.done || s.paid) return null; (m.goals = m.goals || []).push(id); const p = G[id].pay; m.marks += p.marks || 0; m.crowns += p.crowns || 0; m.crownsAll = (m.crownsAll || 0) + (p.crowns || 0); return p; };
  /** what a finished run adds to the long record */
  HM.recordRun = (m, r) => {
    const t = m.tot = m.tot || {}; for (const k of ['kills', 'elites', 'bosses', 'fights']) t[k] = (t[k] || 0) + (r.stats[k] || 0); t.curses = Math.max(t.curses || 0, r.stats.best >= 42 ? (r.curses || []).length : 0);
    if (!r.won || r.short || r.headstart) return; const q = m.rec = m.rec || {}, v = r.night + 1, up = k => { if (k) q[k] = Math.max(q[k] || 0, v); }; up(r.first || r.party[0].cls); for (const h of r.party) HM.subsOf(h).forEach(up); m.topped = Math.max(m.topped || 0, r.night); m.feats = m.feats || []; for (const k in F) if (!m.feats.includes(k) && F[k](r)) m.feats.push(k);
  };
})(globalThis.HM = globalThis.HM || {});
