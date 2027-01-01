/* TEAM ROADS. Eight roads, three steps each: the first step, then one side of a fork, then the end.
   Points are few: 1 from every boss, 1 from every third elite. The end of only one road can be reached in a run.
   step(id, name, icon, step 1-3, text, effect): aura = the whole party, on = triggers for each hero, luck = finer loot. */
(function (HM) {
  'use strict';
  const { shield, buff, cdr, heal, ap, summon, on } = HM.FX, n = (id, name, icon, step, text, eff) => ({ id, name, icon, step, text, ...eff }), a = m => ({ aura: m }), ons = (...l) => ({ on: l });
  HM.DOCTRINES = {
    wall: { name: 'The Wall', icon: 'shield', color: '#8d98a9', say: 'Tank', nodes: [
      n('wall1', 'Close Ranks', 'shield', 1, 'Allies gain +14 Armor and Magic Resist.', a({ arm: 14, ward: 14 })),
      n('wall2a', 'Hot Meals', 'fire2', 2, 'Allies gain +14% Max HP.', a({ hpP: 14 })), n('wall2b', 'Shield Drill', 'armour', 2, 'Combat start: all allies gain a shield worth 18% Max HP.', ons(on('start', shield('self', 18, { pow: 'hp' })))),
      n('wall3', 'Unbreakable', 'altar', 3, 'Allies take 13% less damage.', a({ drP: 13 }))] },
    knife: { name: 'The Knife', icon: 'daggers', color: '#c0502c', say: 'Burst damage', nodes: [
      n('knife1', 'Morning Drills', 'sword', 1, 'Allies gain +12% Power.', a({ powerP: 12 })),
      n('knife2a', 'Weak Points', 'target', 2, 'Allies gain +18% Crit Chance.', a({ crit: 18 })), n('knife2b', 'No Mercy', 'skull', 2, 'Allies gain +60% damage to enemies below 35% HP.', a({ exec: 60 })),
      n('knife3', 'First Blood', 'claw', 3, 'Allies deal +55% damage for the first 14s of combat.', ons(on('start', buff('self', 'dmgP', 55, 14))))] },
    lamp: { name: 'The Lamp', icon: 'lantern', color: '#e6ae43', say: 'Sustain', nodes: [
      n('lamp1', 'Field Dressing', 'plus', 1, 'Allies gain +25% healing and shielding.', a({ healP: 25, shieldP: 25 })),
      n('lamp2a', 'Good Rest', 'tent', 2, '+20% HP recovered after combat.', a({ restP: 20 })), n('lamp2b', 'Evening Prayer', 'candle', 2, 'Allies regenerate 1% Max HP per second.', a({ regenP: 1 })),
      n('lamp3', 'Kept Alight', 'heart:gold', 3, 'Once per combat, each hero survives lethal damage with 25% HP.', a({ cheat: 25 }))] },
    chem: { name: 'The Still', icon: 'vial', color: '#9ccf4f', say: 'Damage over time', nodes: [
      n('chem1', 'Cruel Chemistry', 'vial', 1, 'Allies gain +45% Burn, Poison and Bleed damage.', a({ burnP: 45, poisonP: 45, bleedP: 45 })),
      n('chem2a', 'Lingering', 'hourglass', 2, 'Burn, Poison and Bleed last 3s longer.', a({ burnT: 3, poisonT: 3, bleedT: 3 })), n('chem2b', 'Cold Snap', 'snow', 2, 'Allies gain +25% damage to chilled and shocked enemies.', a({ vsChill: 25, vsShock: 25 })),
      n('chem3', 'Catalyst', 'potion:gold', 3, 'On reaction: reduce that hero\'s cooldowns by 1s (max 1 per second).', ons(on('react', cdr(1), { cd: 1 })))] },
    craft: { name: 'The Craft', icon: 'anvil', color: '#6bdfe0', say: 'Economy', nodes: [
      n('craft1', 'Scavengers', 'coin', 1, '+40% gold and +60% embers from combat.', a({ goldP: 40, emberP: 60 })),
      n('craft2a', 'Long Lessons', 'star', 2, '+25% XP.', a({ xpP: 25 })), n('craft2b', 'A Good Eye', 'eye', 2, 'Greatly increases item rarity.', { luck: 2.5 }),
      n('craft3', 'Practised', 'spiral', 3, 'Abilities have a 20% chance to cast twice.', a({ echo: 20 }))] },
    pack: { name: 'The Pack', icon: 'wolf', color: '#b98af0', say: 'Summons', nodes: [
      n('pack1', 'Strays', 'skull:bone', 1, 'Combat start: each hero summons a skeleton with 34% of their stats.', ons(on('start', summon('bones', 34, 1)))),
      n('pack2a', 'Loud Whistle', 'bone:gold', 2, 'Summons gain +50% Attack Speed.', a({ summonAs: 50 })), n('pack2b', 'Thick Fur', 'cloak:leather', 2, 'Summons have 90% more Max HP.', a({ summonTough: 90 })),
      n('pack3', 'Extra Hands', 'hand:gold', 3, 'Allies gain +90% summon and Totem Strength.', a({ summonP: 90, totemP: 90 }))] },
    watch: { name: 'The Watch', icon: 'target:cyan', color: '#7fe6e6', say: 'Focus fire', nodes: [
      n('watch1', 'First Look', 'eye:cyan', 1, 'Combat start: Mark the highest-HP enemy for 14s.', ons(on('start', ap('mark', 0, 'strong', { t: 14 })))),
      n('watch2a', 'Open Target', 'target:rust', 2, 'Allies gain +40% damage to marked enemies.', a({ vsMark: 40 })), n('watch2b', 'Bad Footing', 'chain', 2, 'Combat start: Weaken all enemies for 10s.', ons(on('start', ap('weak', 0, 'all', { t: 10 })))),
      n('watch3', 'Killing Spree', 'arrow:gold', 3, 'On kill: reduce that hero\'s cooldowns by 5s. All allies gain +12% Power for the rest of combat (max 6 stacks).', ons(on('kill', [cdr(5), buff('allies', 'powerP', 12, 99, { max: 6 })])))] },
    drum: { name: 'The Drum', icon: 'bell:gold', color: '#e0c080', say: 'Cooldowns', nodes: [
      n('drum1', 'Steady Beat', 'hourglass', 1, 'Allies gain +12% Haste.', a({ haste: 12 })),
      n('drum2a', 'Ready Hands', 'bolt:gold', 2, 'Abilities start combat with 60% of their cooldown done.', a({ cdStart: 60 })), n('drum2b', 'Spell Siphon', 'heart:cyan', 2, 'On cast: heal yourself for 22% Power.', ons(on('cast', heal('self', 22)))),
      n('drum3', 'Crescendo', 'banner:gold', 3, 'On cast: +5% Power for the rest of combat (max 9 stacks).', ons(on('cast', buff('self', 'powerP', 5, 99, { max: 9 }))))] },
  };
})(globalThis.HM = globalThis.HM || {});
