/* OATHS: sworn before a run, each one changes how the whole run is played.
   up / down: what helps and what hurts, shown in full before you swear.  marks: extra Marks in percent.  crown: extra Crowns if the run is won.
   aura, mods, on: effects for the party.  foe: {hp, dmg} multipliers and foeMods stats for enemies.  Every other key is a rule read in run.js or combat.js.
   not: oaths that cannot be sworn together.  open: how it is unlocked (nothing = from the start): runs, wins, best (row reached), bonds, reacts (discovered), lock (a tree node), throne. */
(function (HM) {
  'use strict';
  const { ap, on } = HM.FX, O = HM.OATHS = {}, o = (id, name, icon, up, down, marks, eff) => { O[id] = { name, icon, up, down, marks, ...eff }; };
  // ---- open from the start
  o('glass', 'Glass Bones', 'shard:bone', 'Your party deals x3 damage.', 'Enemies deal x3 damage.', 35, { boost: 3, open: { runs: 6 } });
  o('kin', 'Five of a Kind', 'person:gold', 'Allies gain +20% Power.', 'You can only recruit heroes of your first hero\'s class.', 35, { aura: { powerP: 20 }, kin: 1, not: ['lone'] });
  o('elites', 'No Small Fights', 'skull:bone:blood', 'Every fight gives Elite loot and XP.', 'Every fight is an Elite. Allies have -25% Max HP and Power.', 10, { allElite: 1, aura: { hpP: -25, powerP: -25 }, not: ['giants', 'bossrush'] });
  o('dry', 'Dry Cups', 'potion:iron', 'Allies gain +12% Lifesteal and +15% HP recovered after combat.', 'Heals, Regrowth and HP Regen do nothing.', 35, { aura: { ls: 12, restP: 15 }, noHeal: 1 });
  // ---- opened by playing
  o('dance', 'Restless Feet', 'boot:gold', 'Allies gain +20% Attack Speed.', 'Every 8s in combat, your front and back row swap.', 20, { aura: { as: 20 }, dance: 8, not: ['lone'], open: { runs: 2 } });
  o('crowd', 'Too Many', 'arrows:bone', '+15% gold and XP from combat.', '+50% enemies, each with -33% HP.', 20, { crowd: 1, gold: 1.15, xp: 1.15, foe: { hp: .68 }, not: ['giants'], open: { runs: 6 } });
  o('giants', 'One at a Time', 'person:iron', 'Every fight is against a single enemy.', 'It has the HP of the whole group and deals more damage.', 25, { giants: 1, not: ['crowd', 'elites'] });
  o('pilgrim', 'The Pilgrimage', 'altar:bone', 'More shrines and encounters on the map.', 'Start with a shrine boon and its curse. No campfires before bosses.', 25, { bias: { shrine: 5, event: 2.5 }, curse: 1, noLastFire: 1, open: { runs: 4 } });
  o('longnight', 'A Short Candle', 'candle:blood', 'Allies gain +20% Haste.', 'Fatigue starts at 8s instead of 45s.', 20, { aura: { haste: 20 }, fatigueAt: 8, open: { reacts: 5 } });
  o('motley', 'Motley', 'mask:gold', 'Every hero also gets the skills of a second class.', 'Recruits join 2 levels lower.', 15, { motley: 1, recruitLvl: -2, open: { bonds: 8 } });
  o('thorned', 'Thorned World', 'thorn:blood', 'Allies gain +50% Armor.', 'All enemies have Thorns.', 20, { aura: { armP: 50, thorns: 10 }, foeThorns: .22, open: { runs: 6 } });
  o('wild', 'Wild Magic', 'spark:arcane:gold', '30% chance to cast twice. Every cast also applies a random element to an enemy.', 'Enemies have a 50% chance to cast twice and deal +25% damage.', 15, { aura: { echo: 30 }, foeMods: { echo: 50, dmgP: 25 }, not: ['silence'], open: { reacts: 8 } });
  o('silence', 'Vow of Silence', 'bell:dark', '+110% Attack Speed and Attack Damage.', 'Heroes cannot cast. Only attacks and passives work.', 35, { aura: { as: 110, atkP: 110 }, silent: 1, not: ['wild'], open: { runs: 8 } });
  o('pair', 'Two Must Do', 'bond', 'Heroes have +100% Power and +180% Max HP.', 'Max party size is 2.', 25, { pair: 1, aura: { powerP: 100, hpP: 180 }, not: ['lone', 'kin'], open: { runs: 3 } });
  // alone: one hero, who learns lessons in Solitude rooms (data/solo.js)
  o('duel', 'The Duel', 'sword:gold', 'Solo run. Every fight is against a single enemy.', 'It has the HP of the whole group and deals +45% damage.', 25, { alone: 1, giants: 1, foe: { hp: 1.1 }, foeMods: { dmgP: 45 }, not: ['lone', 'kin', 'dance', 'mortal', 'pair', 'giants', 'crowd', 'elites'], open: { runs: 5 } });
  o('hermit', 'The Hermit', 'moon:gold', 'Solo run. Shops, chests and forges become lessons.', 'No shops, chests or forges. Enemies have +100% HP and +70% damage.', 20, { alone: 1, hermit: 1, foe: { hp: 2 }, foeMods: { dmgP: 70 }, not: ['lone', 'kin', 'dance', 'mortal', 'pair', 'poor'], open: { lock: 'oath_solo' } });
  o('souls', 'Two Souls', 'mask:gold:blood', 'Solo run. Start with the skills of a second class.', '-50% Max HP. Enemies have +50% HP and +40% damage.', 20, { alone: 1, souls: 1, aura: { hpP: -50 }, foe: { hp: 1.5 }, foeMods: { dmgP: 40 }, not: ['lone', 'kin', 'dance', 'mortal', 'pair', 'motley'], open: { lock: 'oath_solo' } });
  o('twice', 'My Own Master', 'book:blood', 'Solo run. Every lesson counts twice.', 'Enemies have +150% HP and +100% damage.', 35, { alone: 1, twice: 1, foe: { hp: 2.5 }, foeMods: { dmgP: 100 }, crown: 1, not: ['lone', 'kin', 'dance', 'mortal', 'pair'], open: { lock: 'oath_solo' } });
  // ---- opened in the tree
  o('lone', 'The Lone Road', 'person:dark', 'Solo run with a large HP and Power bonus. Gain an ability point every level.', 'You cannot recruit anyone.', 50, { lone: 1, aura: { powerP: 75, hpP: 200, restP: 15 }, xp: 1.5, pts: 1, not: ['kin', 'dance', 'mortal', 'fates'], open: { lock: 'oath_a' } });
  o('bare', 'Bare Hands', 'hand', 'Gain an ability point every level instead of every 2 levels.', 'No items. Allies have -25% Max HP and -10% Power.', 25, { bare: 1, pts: 1, aura: { hpP: -25, powerP: -10 }, not: ['sealed'], open: { lock: 'oath_a' } });
  o('fates', 'Blind Fate', 'eye:dark', 'Heroes can become any subclass, even locked ones.', 'Subclasses, masteries and pinnacles are random.', 20, { fates: 1, not: ['lone'], open: { lock: 'oath_b' } });
  o('mirror', 'They Learn Too', 'orb:ice', '+3% Power for all allies per active bond.', 'Enemies gain +5% Max HP and damage per active bond.', 40, { mirror: 1, open: { lock: 'oath_b' } });
  o('sealed', 'One Offer', 'lock:gold', 'Every offer is 1 rarity higher.', 'Chests, recruits, keepsakes and shrines offer 1 choice. No rerolls.', 25, { single: 1, luck: 1.6, not: ['bare'], open: { lock: 'oath_c' } });
  o('bossrush', 'Straight to the Gate', 'crown:blood', 'Regions are only 5 rows long. Fights give x5 XP and better loot.', 'You reach bosses much sooner.', 20, { rush: 1, xp: 5, gold: 3, luck: 1, not: ['elites'], open: { lock: 'oath_c' } });
  // ---- opened by winning
  o('mortal', 'One Life Each', 'skull:dark', 'Heal to full after every fight.', 'Permadeath: heroes who die are gone for the run.', 45, { mortal: 1, aura: { restP: 100 }, crown: 1, not: ['lone'], open: { wins: 1 } });
  o('bareroad', 'Bare Road', 'boot:iron', 'Massively increased Marks.', 'Your tree is disabled for this run.', 60, { noTree: 1, open: { nodes: 20 } });
  o('fading', 'Fading Light', 'lantern:blood', 'Loot is 2 rarities higher.', 'Allies loses 1% Max HP and damage with every row climbed.', 40, { fading: 1, luck: 2, crown: 1, open: { wins: 1 } });
  o('poor', 'Empty Purse', 'bag:dark', 'The first item in every shop is free.', 'You cannot gain gold.', 15, { poor: 1, not: ['cursed'], open: { wins: 1 } });
  o('cursed', 'Cursed Gold', 'coins:blood', 'x3 gold from combat.', 'After combat, allies lose 1% HP per 40 gold you carry.', 25, { gold: 3, heavy: 40, not: ['poor'], open: { wins: 2 } });
  o('doomed', 'The Mill Turns Faster', 'mill:blood', 'Start with a keepsake and a team point.', 'Enemies gain +1% Max HP and damage per row climbed.', 60, { swift: 1, gift: 1, crown: 2, open: { wins: 3 } });
  O.wild.on = [on('cast', ap('cycle', 2, 'random'))];
  const count = (meta, k) => k === 'nodes' ? (meta.tree || []).length : k === 'bonds' || k === 'reacts' ? (meta[k] || []).length : meta[k] || 0;
  /** is it unlocked for this player? */
  HM.oathOpen = (meta, id) => { const q = O[id] && O[id].open; if (!O[id]) return false; if (!q) return true; if (q.lock) return HM.treeInfo(meta.tree).locks.has(q.lock); return Object.keys(q).every(k => count(meta, k) >= q[k]); };
  HM.oathHow = (meta, id) => { const q = O[id].open; if (!q) return ''; if (q.lock) return 'Unlocked in the tree.'; const [k] = Object.keys(q), have = count(meta, k); return { nodes: `Own ${q[k]} tree nodes`, runs: `Finish ${q[k]} runs`, wins: q[k] === 1 ? 'Win a run' : `Win ${q[k]} runs`, best: `Reach row ${q[k]}`, bonds: `Discover ${q[k]} bonds`, reacts: `Discover ${q[k]} reactions` }[k] + ` (${Math.min(have, q[k])} of ${q[k]}).`; };
  HM.oathClash = (list, id) => list.find(k => k !== id && ((O[k].not || []).includes(id) || (O[id].not || []).includes(k)));
  /** every rule of the sworn oaths in one object: numbers in xp, gold and foe multiply, the rest add up */
  const TIMES = { xp: 1, gold: 1 }, SKIP = new Set(['name', 'icon', 'up', 'down', 'marks', 'crown', 'not', 'open', 'aura', 'mods', 'on']);
  HM.oathRules = list => { const r = {}; for (const k of list || []) { const d = O[k]; if (!d) continue; for (const q in d) { if (SKIP.has(q)) continue; const v = d[q]; if (typeof v === 'object') { r[q] = { ...r[q] }; for (const z in v) r[q][z] = q === 'foe' || q === 'bias' ? (r[q][z] || 1) * v[z] : (r[q][z] || 0) + v[z]; } else r[q] = TIMES[q] ? (r[q] || 1) * v : (r[q] || 0) + v; } } return r; };
  HM.oathPick = (meta, list, throne) => { const out = []; for (const k of list || []) if (O[k] && !out.includes(k) && HM.oathOpen(meta, k) && !HM.oathClash(out, k) && out.length < HM.oathSlots(throne || [])) out.push(k); return out; };
  /** how many may be sworn at once */
  HM.oathSlots = throne => 1 + (throne.includes('secondoath') ? 1 : 0) + (throne.includes('thirdoath') ? 1 : 0);
})(globalThis.HM = globalThis.HM || {});
