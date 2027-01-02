/* SIGNATURES: one passive for every subclass. It is known the moment the subclass is chosen, costs nothing and never grows.
   Each does something no other subclass does, and leans on what the class already has (its dodge, its taunt, its wards). */
(function (HM) {
  'use strict';
  const { hit, ap, heal, shield, buff, cdr, order, hide, revive, charge, trap, on } = HM.FX, mods = m => ({ mods: m }), ons = (...l) => ({ on: l }), N = HM.INNATE = {};
  const n = (sub, name, icon, text, eff) => { N[sub] = { name, icon, text, ...eff }; };
  // Fighter: cleave, armour, a taunt, a late heal, and blows that wake the next skill
  n('gatewarden', 'Iron Bulwark', 'lock:iron', 'On taunt: +45% Armor for 5s.', ons(on('taunt', buff('self', 'armP', 45, 5))));
  n('bloodreaver', 'Blood Shield', 'heart:blood', '60% of overhealing becomes a shield.', mods({ overheal: 60 }));
  n('bellbreaker', 'Concussion', 'bell:gold', 'On stun: attack instantly.', ons(on('stun', order('self'), { cd: .8 })));
  n('swordhand', 'Momentum', 'sword:gold', 'On crit: +9% Attack Speed for 5s (max 5 stacks).', ons(on('crit', buff('self', 'as', 9, 5, { max: 5 }))));
  n('briarguard', 'Thicker Hide', 'thorn:moss', 'When hit: +6% Thorns for the rest of combat (max 15 stacks).', ons(on('hurt', buff('self', 'thornsP', 6, 99, { max: 15 }))));
  n('bannerlord', 'Rallying Shout', 'banner:gold', 'On taunt: all allies gain +14% Power for 5s.', ons(on('taunt', buff('allies', 'powerP', 14, 5))));
  n('rustbreaker', 'Scavenger', 'armour:rust', 'On kill: +12 Armor for the rest of combat (max 6 stacks).', ons(on('kill', buff('self', 'arm', 12, 99, { max: 6 }))));
  // Mage: a leaping bolt, haste, a ward, echoes, and a mind that warms up
  n('cinderwright', 'Smoulder', 'flame', 'Fire damage applies 1 extra Burn.', mods({ fireBurn: 1 }));
  n('rimecaller', 'Brittle', 'shard:ice', 'On freeze: deal 140% Power Frost damage to the target.', ons(on('freeze', hit('tgt', 140, { el: 'frost' }))));
  n('runeblade', 'Battlemage', 'armour:arcane', 'Gain Attack Speed equal to 25% of your Haste.', mods({ hasteAs: 25 }));
  n('gravecaller', 'Undying Legion', 'skull:arcane', 'When a summon dies, reduce cooldowns by 1.5s.', ons(on('summondown', cdr(1.5))));
  n('starkeeper', 'Clear Night', 'star:arcane', 'Combat start: gain 4 Charges.', ons(on('start', charge(4))));
  n('skyrender', 'Live Wire', 'bolt:cyan', 'On cast: apply 1 Shock to a random enemy.', ons(on('cast', ap('shock', 1, 'random'))));
  n('hourwright', 'Time Warp', 'hourglass:gold', 'Abilities start combat with 40% of their cooldown done.', mods({ cdStart: 40 }));
  // Assassin: extra attacks, crit, dodge, an opening leap, and kills that quicken
  n('veilstep', 'Wind Dancer', 'wing:cyan', '+6% Dodge. On dodge: +9% Attack Speed for 6s (max 5 stacks).', { mods: { dodge: 6 }, on: [on('dodge', buff('self', 'as', 9, 6, { max: 5 }))] });
  n('nightglass', 'Lethal Precision', 'gem:cyan', 'Each 1% Crit Chance above 50% grants 2.5% Crit Damage.', mods({ critOver: 2.5 }));
  n('mirewright', 'Toxic Opener', 'dagger:venom', 'Combat start: apply 5 Poison to a back row enemy.', ons(on('start', ap('poison', 5, 'back'))));
  n('bloodletter', 'Lacerate', 'drop:blood', 'On crit: apply 2 Bleed.', ons(on('crit', ap('bleed', 2, 'tgt'))));
  n('gloamtwin', 'Shadow Echo', 'mask:arcane', 'On dodge: your shadows attack instantly.', ons(on('dodge', order('summons', 90), { cd: .8 })));
  n('headsman', 'Clean Kill', 'hood:dark', 'On kill: gain Stealth for 2s and heal the lowest-HP ally for 110% Power.', ons(on('kill', [hide(2), heal('ally', 110)])));
  n('powderhand', 'Parting Gift', 'ember:gold', 'On dodge: deal 40% Power Fire damage to all enemies.', ons(on('dodge', hit('all', 40, { el: 'fire' }), { cd: .8 })));
  // Archer: a warning shot, crit damage, speed, reach, and marked prey
  n('rainmaker', 'Arrow Storm', 'arrows:gold', 'Every 10th attack deals 130% Power damage to all enemies.', ons(on('hit', hit('all', 130, { shot: 1 }), { nth: 10 })));
  n('needler', 'Armor Piercing', 'spear:cyan', 'Ignores 30% of Armor.', mods({ pierce: 30 }));
  n('wildkeeper', 'Pack Instinct', 'wolf:gold', 'On crit: your beast attacks instantly.', ons(on('crit', order('summons', 80), { cd: 1 })));
  n('moorgunner', 'Heavy Artillery', 'cannon:gold', '+200% Attack Damage, -50% Attack Speed.', mods({ as: -50, atkP: 200 }));
  n('snarewright', 'Prepared Trap', 'web:gold', 'Combat start: set a trap (260% Power).', ons(on('start', trap([hit('tgt', 260, { trap: 1 })], 1))));
  n('longeye', 'Held Breath', 'eye:cyan', 'On cast: gain +16% Crit Chance for 4s.', ons(on('cast', buff('self', 'crit', 16, 4))));
  n('runeshot', 'Elemental Surge', 'spark:gold', 'On reaction: +5% Power for the rest of combat (max 6 stacks).', ons(on('react', buff('self', 'powerP', 5, 99, { max: 6 }), { cd: .5 })));
  // Healer: a heal, a hymn, heals that shield, a weakening word, and strength for the healed
  n('lampwarden', 'Emergency Light', 'lantern:fire', 'When an ally drops below 35% HP, reduce cooldowns by 4s.', ons(on('allylow', cdr(4))));
  n('shellbinder', 'Opening Shell', 'shield:bone:gold', 'Combat start: shield all allies for 90% Power and deal 200% Power Holy damage to all enemies.', ons(on('start', [shield('allies', 90), hit('all', 200, { el: 'holy' })])));
  n('dawnbringer', 'Radiance', 'sun:fire', 'On heal: deal 45% Power Holy damage to a random enemy.', ons(on('heal', hit('random', 45, { el: 'holy' }), { cd: .5 })));
  n('stonespeaker', 'Totem Mastery', 'totem:gold', '+1 max of each totem.', mods({ extraTotem: 1 }));
  n('greenhand', 'Evergreen', 'leaf:gold', 'Your heals also apply 1 Regrowth.', ons(on('healed', ap('regrow', 1, 'tgt'), { cd: .4 })));
  n('veinpriest', 'Battle Scars', 'drop:rust', 'On spending HP: +9% Power for 8s (max 4 stacks).', ons(on('pay', buff('self', 'powerP', 9, 8, { max: 4 }))));
  n('fateseer', 'Cheat Fate', 'eye:gold', 'Once per combat, revive the first ally that dies with 10% HP.', ons(on('allydown', revive(10), { once: 1 })));
})(globalThis.HM = globalThis.HM || {});
