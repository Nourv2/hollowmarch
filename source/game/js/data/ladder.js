/* DIFFICULTY: fifty steps. Winning a full run on the highest open one opens the next. Every step keeps the rules of all steps below it,
   and each also makes enemies a little tougher (HM.NIGHTS in meta.js). The numbers are read through HM.ladder(run.night). */
(function (HM) {
  'use strict';
  const L = HM.LADDER = [], s = (name, icon, text, eff) => L.push({ name, icon, text, ...eff });
  s('Thick Skin', 'heart:blood', 'Enemies have +8% HP.', { hp: 8 });
  s('Sharp Teeth', 'fang', 'Enemies deal +6% damage.', { dmg: 6 });
  s('Elite Training', 'skull', 'Elites have +20% HP and damage.', { elite: 20 });
  s('Greedy Merchants', 'scales', 'Shop prices +20%.', { price: 20 });
  s('Boss Fury', 'crown', 'Bosses have +15% HP and damage.', { boss: 15 });
  s('Open Wounds', 'drop', 'Heroes recover 6% less HP after combat.', { rest: 6 });
  s('The Horde', 'arrows', 'Hordes appear in 75% of fights instead of 50%.', { horde: 25 });
  s('Empty Pockets', 'coin:iron', 'Start without gold. -15% gold from combat.', { noGold: 1, gold: 15 });
  s('Mutation', 'vial', 'Elemental enemies appear far more often.', { variant: 25 });
  s('Bodyguards', 'shield:blood', 'Bosses bring extra enemies in every region.', { guards: 1 });
  s('Thicker Skin', 'heart:blood', 'Enemies have another +10% HP.', { hp: 10 });
  s('Sharper Teeth', 'fang', 'Enemies deal another +8% damage.', { dmg: 8 });
  s('Hardened', 'armour:blood', 'Enemies take 6% less damage.', { foe: { drP: 6 } });
  s('Cold Camps', 'fire2', 'Resting at a campfire heals 30% instead of 45%.', { camp: 15 });
  s('Frenzy', 'daggers', 'Enemies have +12% Attack Speed and Haste.', { foe: { as: 12, haste: 12 } });
  s('Slim Pickings', 'chest:dark', 'Fights drop items less often.', { drop: 20 });
  s('Exhaustion', 'hourglass:blood', 'Fatigue starts after 30s instead of 45s.', { fatigue: 30 });
  s('Boss Rage', 'crown:blood', 'Bosses have another +20% HP and damage.', { boss: 20 });
  s('No Mercy', 'claw:blood', 'Enemies have another +12% HP and deal +10% damage.', { hp: 12, dmg: 10 });
  s('Nightmare', 'skull:blood', 'Enemies deal more damage the lower their HP, up to +50%.', { foe: { rage: 50 } });
  /* past twenty every step adds weight, and every fifth one a new rule */
  const FIFTH = { 5: ['Long Winter', 'snow:ice', 'Heroes recover 6% less HP after combat and 15% less at campfires.', { rest: 6, camp: 15 }], 10: ['The Old Guard', 'skull:gold', 'Elites have another +30% HP and damage.', { elite: 30 }], 15: ['Forced March', 'boot:blood', 'Enemies have another +14% Attack Speed and Haste.', { foe: { as: 14, haste: 14 } }], 20: ['Iron Winter', 'armour:iron', 'Enemies take another 7% less damage.', { foe: { drP: 7 } }], 25: ['Short Breath', 'hourglass:dark', 'Fatigue starts after 24s.', { fatigue: 24 }], 30: ['The Last Crown', 'crown:dark', 'Bosses have another +45% HP and damage.', { boss: 45 }] };
  for (let i = 1; i <= 30; i++) FIFTH[i] ? s(...FIFTH[i]) : s('Beyond ' + i, 'skull:arcane', 'Enemies have another +6% HP and deal +5% damage.', { hp: 6, dmg: 5 });
  const memo = {}; /** everything a difficulty adds up to */
  HM.ladder = n => { n = Math.max(0, Math.min(L.length, n | 0)); if (memo[n]) return memo[n]; const o = { hp: 0, dmg: 0, elite: 0, price: 0, boss: 0, rest: 0, horde: 0, gold: 0, variant: 0, camp: 0, drop: 0, noGold: 0, guards: 0, fatigue: 0, foe: null }; for (const q of L.slice(0, n)) for (const k in o) if (q[k]) { if (k === 'foe') { o.foe = o.foe || {}; for (const m in q.foe) o.foe[m] = (o.foe[m] || 0) + q.foe[m]; } else if (k === 'fatigue') o.fatigue = q.fatigue; else o[k] += q[k]; } return memo[n] = o; };
})(globalThis.HM = globalThis.HM || {});
