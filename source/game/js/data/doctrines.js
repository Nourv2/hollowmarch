/* TEAM ROADS. Eight roads, three steps each: the first step, then one side of a fork, then the end.
   Points are few: 1 from every boss, 1 from every third elite. The end of only one road can be reached in a run.
   step(id, name, icon, step 1-3, text, effect): aura = the whole party, on = triggers for each hero, luck = finer loot. */
(function (HM) {
  'use strict';
  const { shield, buff, cdr, heal, ap, summon, on } = HM.FX, n = (id, name, icon, step, text, eff) => ({ id, name, icon, step, text, ...eff }), a = m => ({ aura: m }), ons = (...l) => ({ on: l });
  HM.DOCTRINES = {
    wall: { name: 'The Wall', icon: 'shield', color: '#8d98a9', say: 'Outlast them.', nodes: [
      n('wall1', 'Close Ranks', 'shield', 1, 'Party: +14 armour and ward.', a({ arm: 14, ward: 14 })),
      n('wall2a', 'Hot Meals', 'fire2', 2, 'Party: +14% health.', a({ hpP: 14 })), n('wall2b', 'Shield Drill', 'armour', 2, 'Everyone starts fights with a shield worth 18% of health.', ons(on('start', shield('self', 18, { pow: 'hp' })))),
      n('wall3', 'None Shall Pass', 'altar', 3, 'Party takes 13% less damage.', a({ drP: 13 }))] },
    knife: { name: 'The Knife', icon: 'daggers', color: '#c0502c', say: 'End it quickly.', nodes: [
      n('knife1', 'Morning Drills', 'sword', 1, 'Party: +12% Power.', a({ powerP: 12 })),
      n('knife2a', 'Weak Points', 'target', 2, 'Party: +18% crit chance.', a({ crit: 18 })), n('knife2b', 'No Mercy', 'skull', 2, 'Party: +60% damage to enemies under 35% health.', a({ exec: 60 })),
      n('knife3', 'First Blood', 'claw', 3, 'Party deals +55% damage for the first 14s of a fight.', ons(on('start', buff('self', 'dmgP', 55, 14))))] },
    lamp: { name: 'The Lamp', icon: 'lantern', color: '#e6ae43', say: 'Nobody falls.', nodes: [
      n('lamp1', 'Field Dressing', 'plus', 1, 'Party: +25% healing and shielding.', a({ healP: 25, shieldP: 25 })),
      n('lamp2a', 'Good Rest', 'tent', 2, 'Recover 20% more health after fights.', a({ restP: 20 })), n('lamp2b', 'Evening Prayer', 'candle', 2, 'Everyone restores 1% of health each second.', a({ regenP: 1 })),
      n('lamp3', 'Kept Alight', 'heart:gold', 3, 'Once per fight each hero survives a killing blow with 25% health.', a({ cheat: 25 }))] },
    chem: { name: 'The Still', icon: 'vial', color: '#9ccf4f', say: 'Burn, poison, bleed, react.', nodes: [
      n('chem1', 'Cruel Chemistry', 'vial', 1, 'Party: +45% Burn, Poison and Bleed damage.', a({ burnP: 45, poisonP: 45, bleedP: 45 })),
      n('chem2a', 'Lingering', 'hourglass', 2, 'Burn, Poison and Bleed last 3s longer.', a({ burnT: 3, poisonT: 3, bleedT: 3 })), n('chem2b', 'Cold Snap', 'snow', 2, 'Party: +25% damage to chilled and shocked enemies.', a({ vsChill: 25, vsShock: 25 })),
      n('chem3', 'Catalyst', 'potion:gold', 3, 'Setting off a reaction shortens that hero\'s cooldowns by 1s, at most once a second.', ons(on('react', cdr(1), { cd: 1 })))] },
    craft: { name: 'The Craft', icon: 'anvil', color: '#6bdfe0', say: 'Grow richer, then stronger.', nodes: [
      n('craft1', 'Scavengers', 'coin', 1, '+40% gold and +60% embers from fights.', a({ goldP: 40, emberP: 60 })),
      n('craft2a', 'Long Lessons', 'star', 2, '+25% experience.', a({ xpP: 25 })), n('craft2b', 'A Good Eye', 'eye', 2, 'Everything you find is much finer.', { luck: 2.5 }),
      n('craft3', 'Practised', 'spiral', 3, 'Abilities have a 20% chance to happen twice.', a({ echo: 20 }))] },
    pack: { name: 'The Pack', icon: 'wolf', color: '#b98af0', say: 'Never fight alone.', nodes: [
      n('pack1', 'Strays', 'skull:bone', 1, 'Every hero starts each fight with a skeleton at 34% of their strength.', ons(on('start', summon('bones', 34, 1)))),
      n('pack2a', 'Loud Whistle', 'bone:gold', 2, 'Summons attack 50% faster.', a({ summonAs: 50 })), n('pack2b', 'Thick Fur', 'cloak:leather', 2, 'Summons have 90% more health.', a({ summonTough: 90 })),
      n('pack3', 'Extra Hands', 'hand:gold', 3, 'Party: +90% summon and totem strength.', a({ summonP: 90, totemP: 90 }))] },
    watch: { name: 'The Watch', icon: 'target:cyan', color: '#7fe6e6', say: 'Pick one. Together.', nodes: [
      n('watch1', 'First Look', 'eye:cyan', 1, 'Each fight starts with the strongest enemy Marked for 14s.', ons(on('start', ap('mark', 0, 'strong', { t: 14 })))),
      n('watch2a', 'Open Target', 'target:rust', 2, 'Party: +40% damage to marked enemies.', a({ vsMark: 40 })), n('watch2b', 'Bad Footing', 'chain', 2, 'All enemies are Weakened for the first 10s of a fight.', ons(on('start', ap('weak', 0, 'all', { t: 10 })))),
      n('watch3', 'On to the Next', 'arrow:gold', 3, 'A kill shortens that hero\'s cooldowns by 5s and gives the whole party +12% Power for the fight, up to 6 times.', ons(on('kill', [cdr(5), buff('allies', 'powerP', 12, 99, { max: 6 })])))] },
    drum: { name: 'The Drum', icon: 'bell:gold', color: '#e0c080', say: 'Cast, and cast again.', nodes: [
      n('drum1', 'Steady Beat', 'hourglass', 1, 'Party: +12% haste.', a({ haste: 12 })),
      n('drum2a', 'Ready Hands', 'bolt:gold', 2, 'Abilities start each fight 60% closer to ready.', a({ cdStart: 60 })), n('drum2b', 'Breathe Out', 'heart:cyan', 2, 'Casting an ability heals its hero for 22% Power.', ons(on('cast', heal('self', 22)))),
      n('drum3', 'Crescendo', 'banner:gold', 3, 'Each ability cast gives its hero +5% Power for the fight, up to 9 times.', ons(on('cast', buff('self', 'powerP', 5, 99, { max: 9 }))))] },
  };
})(globalThis.HM = globalThis.HM || {});
