/* OATHS: sworn before a run, each one changes how the whole run is played.
   up / down: what helps and what hurts, shown in full before you swear.  marks: extra Marks in percent.  crown: extra Crowns if the run is won.
   aura, mods, on: effects for the party.  foe: {hp, dmg} multipliers and foeMods stats for enemies.  Every other key is a rule read in run.js or combat.js.
   not: oaths that cannot be sworn together.  open: how it is unlocked (nothing = from the start): runs, wins, best (row reached), bonds, reacts (discovered), lock (a tree node), throne. */
(function (HM) {
  'use strict';
  const { ap, on } = HM.FX, O = HM.OATHS = {}, o = (id, name, icon, up, down, marks, eff) => { O[id] = { name, icon, up, down, marks, ...eff }; };
  // ---- open from the start
  o('glass', 'Glass Bones', 'shard:bone', 'Everything you do deals three times the damage.', 'So does everything they do.', 35, { boost: 3, open: { runs: 6 } });
  o('kin', 'Five of a Kind', 'person:gold', 'The party has +20% Power.', 'Everyone you meet is of your first hero\'s class.', 35, { aura: { powerP: 20 }, kin: 1, not: ['lone'] });
  o('elites', 'No Small Fights', 'skull:bone:blood', 'Every fight pays like an elite: better loot, more experience.', 'Every fight is an elite, and the party has 25% less health and Power.', 10, { allElite: 1, aura: { hpP: -25, powerP: -25 }, not: ['giants', 'bossrush'] });
  o('dry', 'Dry Cups', 'potion:iron', 'The party has +12% leech and recovers 15% more after fights.', 'Healing spells, Regrowth and regeneration do nothing.', 35, { aura: { ls: 12, restP: 15 }, noHeal: 1 });
  // ---- opened by playing
  o('dance', 'Restless Feet', 'boot:gold', 'The party has +20% attack speed.', 'Every 8s in a fight, front and back row change places.', 20, { aura: { as: 20 }, dance: 8, not: ['lone'], open: { runs: 2 } });
  o('crowd', 'Too Many', 'arrows:bone', 'Fights pay 15% more gold and experience.', 'Half again as many enemies, each with a third less health.', 20, { crowd: 1, gold: 1.15, xp: 1.15, foe: { hp: .68 }, not: ['giants'], open: { runs: 6 } });
  o('giants', 'One at a Time', 'person:iron', 'You only ever face one enemy.', 'It has the health of the whole pack, and hits harder than any one of them.', 25, { giants: 1, not: ['crowd', 'elites'] });
  o('pilgrim', 'The Pilgrimage', 'altar:bone', 'Shrines and encounters line the road.', 'Starts with a shrine\'s boon and its curse, and there are no campfires before a boss.', 25, { bias: { shrine: 5, event: 2.5 }, curse: 1, noLastFire: 1, open: { runs: 4 } });
  o('longnight', 'A Short Candle', 'candle:blood', 'The party has +20% haste.', 'Fatigue begins after 8 seconds instead of 45.', 20, { aura: { haste: 20 }, fatigueAt: 8, open: { reacts: 5 } });
  o('motley', 'Motley', 'mask:gold', 'Every hero also knows the four skills of another class.', 'Recruits arrive 2 levels lower.', 15, { motley: 1, recruitLvl: -2, open: { bonds: 8 } });
  o('thorned', 'Thorned World', 'thorn:blood', 'The party has +50% armour.', 'Everyone has thorns, friend and foe.', 20, { aura: { armP: 50, thorns: 10 }, foeThorns: .22, open: { runs: 6 } });
  o('wild', 'Wild Magic', 'spark:arcane:gold', 'Abilities may happen twice (30%), and every cast throws a stray element at an enemy.', 'Enemy abilities happen twice half of the time, and enemies deal 25% more damage.', 15, { aura: { echo: 30 }, foeMods: { echo: 50, dmgP: 25 }, not: ['silence'], open: { reacts: 8 } });
  o('silence', 'Vow of Silence', 'bell:dark', 'Attacks are 110% faster and deal 110% more.', 'No hero can cast. Only attacks and passive skills work.', 35, { aura: { as: 110, atkP: 110 }, silent: 1, not: ['wild'], open: { runs: 8 } });
  o('pair', 'Two Must Do', 'bond', 'Both heroes have +100% Power and +180% health.', 'The party never grows past two.', 25, { pair: 1, aura: { powerP: 100, hpP: 180 }, not: ['lone', 'kin'], open: { runs: 3 } });
  // alone: one hero, who learns lessons in Solitude rooms (data/solo.js)
  o('duel', 'The Duel', 'sword:gold', 'You walk alone, and only ever face one enemy.', 'It has the health of the whole pack, and hits 45% harder.', 25, { alone: 1, giants: 1, foe: { hp: 1.1 }, foeMods: { dmgP: 45 }, not: ['lone', 'kin', 'dance', 'mortal', 'pair', 'giants', 'crowd', 'elites'], open: { runs: 5 } });
  o('hermit', 'The Hermit', 'moon:gold', 'You walk alone, and find a lesson wherever a merchant, chest or forge would have been.', 'There are no merchants, chests or forges. Enemies have twice the health and deal 70% more damage.', 20, { alone: 1, hermit: 1, foe: { hp: 2 }, foeMods: { dmgP: 70 }, not: ['lone', 'kin', 'dance', 'mortal', 'pair', 'poor'], open: { lock: 'oath_solo' } });
  o('souls', 'Two Souls', 'mask:gold:blood', 'You walk alone, and know the skills of a second class from the start.', 'The hero has 50% less health, and enemies have 50% more and deal 40% more damage.', 20, { alone: 1, souls: 1, aura: { hpP: -50 }, foe: { hp: 1.5 }, foeMods: { dmgP: 40 }, not: ['lone', 'kin', 'dance', 'mortal', 'pair', 'motley'], open: { lock: 'oath_solo' } });
  o('twice', 'My Own Master', 'book:blood', 'You walk alone, and every lesson counts twice.', 'Enemies have 2.5 times the health and deal twice the damage.', 35, { alone: 1, twice: 1, foe: { hp: 2.5 }, foeMods: { dmgP: 100 }, crown: 1, not: ['lone', 'kin', 'dance', 'mortal', 'pair'], open: { lock: 'oath_solo' } });
  // ---- opened in the tree
  o('lone', 'The Lone Road', 'person:dark', 'One hero with far more health and Power, and an ability point every level.', 'Nobody else will ever join.', 50, { lone: 1, aura: { powerP: 75, hpP: 200, restP: 15 }, xp: 1.5, pts: 1, not: ['kin', 'dance', 'mortal', 'fates'], open: { lock: 'oath_a' } });
  o('bare', 'Bare Hands', 'hand', 'Every level gives an ability point, not every second one.', 'No items at all: nothing drops, and nothing is sold. The party has 25% less health and 10% less Power.', 25, { bare: 1, pts: 1, aura: { hpP: -25, powerP: -10 }, not: ['sealed'], open: { lock: 'oath_a' } });
  o('fates', 'Blind Fate', 'eye:dark', 'Heroes may become any subclass, even one you have not opened.', 'Subclasses, masteries and pinnacles are chosen for you.', 20, { fates: 1, not: ['lone'], open: { lock: 'oath_b' } });
  o('mirror', 'They Learn Too', 'orb:ice', 'Each active bond gives the party +3% Power.', 'Each active bond gives every enemy +5% health and damage.', 40, { mirror: 1, open: { lock: 'oath_b' } });
  o('sealed', 'One Offer', 'lock:gold', 'Every offer is one step finer.', 'Chests, recruits, keepsakes and shrines offer a single thing. No rerolls.', 25, { single: 1, luck: 1.6, not: ['bare'], open: { lock: 'oath_c' } });
  o('bossrush', 'Straight to the Gate', 'crown:blood', 'Regions are five rows long, and every fight gives five times the experience and finer loot.', 'Bosses do not wait for you to be ready.', 20, { rush: 1, xp: 5, gold: 3, luck: 1, not: ['elites'], open: { lock: 'oath_c' } });
  // ---- opened by winning
  o('mortal', 'One Life Each', 'skull:dark', 'The party heals fully after every won fight.', 'A hero who falls is gone for good.', 45, { mortal: 1, aura: { restP: 100 }, crown: 1, not: ['lone'], open: { wins: 1 } });
  o('bareroad', 'Bare Road', 'boot:iron', 'Far more Marks. Whatever you manage is your own doing.', 'The tree gives nothing this run: no nodes, no unlocks.', 60, { noTree: 1, open: { nodes: 20 } });
  o('fading', 'Fading Light', 'lantern:blood', 'Loot is two steps finer.', 'The party loses 1% of its health and damage with every row climbed.', 40, { fading: 1, luck: 2, crown: 1, open: { wins: 1 } });
  o('poor', 'Empty Purse', 'bag:dark', 'The first thing you take from each merchant is free.', 'There is no gold anywhere.', 15, { poor: 1, not: ['cursed'], open: { wins: 1 } });
  o('cursed', 'Cursed Gold', 'coins:blood', 'Fights pay three times the gold.', 'Gold is heavy: after each fight everyone loses 1% health for every 40 you carry.', 25, { gold: 3, heavy: 40, not: ['poor'], open: { wins: 2 } });
  o('doomed', 'The Mill Turns Faster', 'mill:blood', 'Starts with a keepsake and a team point.', 'Enemies gain 1% more health and damage with every row climbed.', 60, { swift: 1, gift: 1, crown: 2, open: { wins: 3 } });
  O.wild.on = [on('cast', ap('cycle', 2, 'random'))];
  const count = (meta, k) => k === 'nodes' ? (meta.tree || []).length : k === 'bonds' || k === 'reacts' ? (meta[k] || []).length : meta[k] || 0;
  /** is it unlocked for this player? */
  HM.oathOpen = (meta, id) => { const q = O[id] && O[id].open; if (!O[id]) return false; if (!q) return true; if (q.lock) return HM.treeInfo(meta.tree).locks.has(q.lock); return Object.keys(q).every(k => count(meta, k) >= q[k]); };
  HM.oathHow = (meta, id) => { const q = O[id].open; if (!q) return ''; if (q.lock) return 'Opens in the tree.'; const [k] = Object.keys(q), have = count(meta, k); return { nodes: `Own ${q[k]} tree nodes`, runs: `Finish ${q[k]} runs`, wins: q[k] === 1 ? 'Win a run' : `Win ${q[k]} runs`, best: `Reach row ${q[k]}`, bonds: `Discover ${q[k]} bonds`, reacts: `Discover ${q[k]} reactions` }[k] + ` (${Math.min(have, q[k])} of ${q[k]}).`; };
  HM.oathClash = (list, id) => list.find(k => k !== id && ((O[k].not || []).includes(id) || (O[id].not || []).includes(k)));
  /** every rule of the sworn oaths in one object: numbers in xp, gold and foe multiply, the rest add up */
  const TIMES = { xp: 1, gold: 1 }, SKIP = new Set(['name', 'icon', 'up', 'down', 'marks', 'crown', 'not', 'open', 'aura', 'mods', 'on']);
  HM.oathRules = list => { const r = {}; for (const k of list || []) { const d = O[k]; if (!d) continue; for (const q in d) { if (SKIP.has(q)) continue; const v = d[q]; if (typeof v === 'object') { r[q] = { ...r[q] }; for (const z in v) r[q][z] = q === 'foe' || q === 'bias' ? (r[q][z] || 1) * v[z] : (r[q][z] || 0) + v[z]; } else r[q] = TIMES[q] ? (r[q] || 1) * v : (r[q] || 0) + v; } } return r; };
  HM.oathPick = (meta, list, throne) => { const out = []; for (const k of list || []) if (O[k] && !out.includes(k) && HM.oathOpen(meta, k) && !HM.oathClash(out, k) && out.length < HM.oathSlots(throne || [])) out.push(k); return out; };
  /** how many may be sworn at once */
  HM.oathSlots = throne => 1 + (throne.includes('secondoath') ? 1 : 0) + (throne.includes('thirdoath') ? 1 : 0);
})(globalThis.HM = globalThis.HM || {});
