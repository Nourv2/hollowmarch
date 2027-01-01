/* SIGNATURES: one passive for every subclass. It is known the moment the subclass is chosen, costs nothing and never grows.
   Each does something no other subclass does, and leans on what the class already has (its dodge, its taunt, its wards). */
(function (HM) {
  'use strict';
  const { hit, ap, heal, shield, buff, cdr, order, hide, revive, charge, trap, on } = HM.FX, mods = m => ({ mods: m }), ons = (...l) => ({ on: l }), N = HM.INNATE = {};
  const n = (sub, name, icon, text, eff) => { N[sub] = { name, icon, text, ...eff }; };
  // Fighter: cleave, armour, a taunt, a late heal, and blows that wake the next skill
  n('gatewarden', 'Bolt the Door', 'lock:iron', 'Taunting gives this hero +45% armour for 5s.', ons(on('taunt', buff('self', 'armP', 45, 5))));
  n('bloodreaver', 'Nothing Wasted', 'heart:blood', '60% of healing beyond full health becomes a shield.', mods({ overheal: 60 }));
  n('bellbreaker', 'Ring Again', 'bell:gold', 'Stunning an enemy makes this hero attack at once.', ons(on('stun', order('self'), { cd: .8 })));
  n('swordhand', 'In Form', 'sword:gold', 'Each crit gives +7% attack speed for 5s, up to 5 times.', ons(on('crit', buff('self', 'as', 7, 5, { max: 5 }))));
  n('briarguard', 'Thicker Hide', 'thorn:moss', 'Each time it is hurt, +6% thorns for the fight, up to 15 times.', ons(on('hurt', buff('self', 'thornsP', 6, 99, { max: 15 }))));
  n('bannerlord', 'Follow Me', 'banner:gold', 'Taunting gives the party +14% Power for 5s.', ons(on('taunt', buff('allies', 'powerP', 14, 5))));
  n('rustbreaker', 'Wears the Spoils', 'armour:rust', 'Each kill gives +12 armour for the fight, up to 6 times.', ons(on('kill', buff('self', 'arm', 12, 99, { max: 6 }))));
  // Mage: a leaping bolt, haste, a ward, echoes, and a mind that warms up
  n('cinderwright', 'Smoulder', 'flame', 'Every fire hit applies 1 more Burn.', mods({ fireBurn: 1 }));
  n('rimecaller', 'Brittle', 'shard:ice', 'Freezing an enemy deals it 140% Power as frost.', ons(on('freeze', hit('tgt', 140, { el: 'frost' }))));
  n('runeblade', 'Front Line', 'armour:arcane', 'Takes 10% less damage, and haste also raises attack speed by half as much.', mods({ drP: 10, hasteAs: 50 }));
  n('gravecaller', 'Nobody Rests', 'skull:arcane', 'When a summon falls, this hero\'s cooldowns shorten by 1.5s.', ons(on('summondown', cdr(1.5))));
  n('starkeeper', 'Clear Night', 'star:arcane', 'Starts each fight with 4 Charges.', ons(on('start', charge(4))));
  n('skyrender', 'Live Wire', 'bolt:cyan', 'Casting an ability applies 1 Shock to a random enemy.', ons(on('cast', ap('shock', 1, 'random'))));
  n('hourwright', 'Already Wound', 'hourglass:gold', 'This hero\'s abilities start every fight ready.', mods({ cdStart: 100 }));
  // Assassin: extra attacks, crit, dodge, an opening leap, and kills that quicken
  n('veilstep', 'Dancing Air', 'wing:cyan', '+6% dodge. Each dodge gives +9% attack speed for 6s, up to 5 times.', { mods: { dodge: 6 }, on: [on('dodge', buff('self', 'as', 9, 6, { max: 5 }))] });
  n('nightglass', 'Past Perfect', 'gem:cyan', 'Every 1% crit chance above 50% becomes 2.5% crit damage.', mods({ critOver: 2.5 }));
  n('mirewright', 'Wet Blades', 'dagger:venom', 'Starts each fight with 5 Poison on the back row.', ons(on('start', ap('poison', 5, 'back'))));
  n('bloodletter', 'Finds the Vein', 'drop:blood', 'Crits cause 2 Bleed.', ons(on('crit', ap('bleed', 2, 'tgt'))));
  n('gloamtwin', 'Two Places at Once', 'mask:arcane', 'When this hero dodges, every shadow attacks at once.', ons(on('dodge', order('summons', 90), { cd: .8 })));
  n('headsman', 'Done Here', 'hood:dark', 'A kill hides this hero for 1.5s and heals the most hurt ally for 80% Power.', ons(on('kill', [hide(1.5), heal('ally', 80)])));
  n('powderhand', 'Drops Something', 'ember:gold', 'Dodging drops a small bomb: 40% Power to all enemies as fire.', ons(on('dodge', hit('all', 40, { el: 'fire' }), { cd: .8 })));
  // Archer: a warning shot, crit damage, speed, reach, and marked prey
  n('rainmaker', 'Every Tenth', 'arrows:gold', 'Every 10th attack looses a volley: 90% Power to all enemies.', ons(on('hit', hit('all', 90, { shot: 1 }), { nth: 10 })));
  n('needler', 'Thin Point', 'spear:cyan', 'Ignores 30% of armour.', mods({ pierce: 30 }));
  n('wildkeeper', 'One Scent', 'wolf:gold', 'This hero\'s crits make the beast attack at once.', ons(on('crit', order('summons', 80), { cd: 1 })));
  n('moorgunner', 'A Very Large Gun', 'cannon:gold', 'Attacks half as often, for +165% attack damage.', {});
  n('snarewright', 'Was Here Before', 'web:gold', 'Starts each fight with a trap of 260% Power already set.', ons(on('start', trap([hit('tgt', 260, { trap: 1 })], 1))));
  n('longeye', 'Held Breath', 'eye:cyan', 'Casting an ability gives +16% crit chance for 4s.', ons(on('cast', buff('self', 'crit', 16, 4))));
  n('runeshot', 'Third Rune', 'spark:gold', 'Setting off a reaction gives +6% Power for the fight, up to 6 times.', ons(on('react', buff('self', 'powerP', 6, 99, { max: 6 }), { cd: .5 })));
  // Healer: a heal, a hymn, heals that shield, a weakening word, and strength for the healed
  n('lampwarden', 'Never Out', 'lantern:fire', 'An ally falling under 35% health shortens this hero\'s cooldowns by 4s.', ons(on('allylow', cdr(4))));
  n('shellbinder', 'Morning Shell', 'shield:bone:gold', 'Starts each fight shielding the party for 90% Power.', ons(on('start', shield('allies', 90))));
  n('dawnbringer', 'Two-Edged Light', 'sun:fire', 'Healing an ally also strikes a random enemy for 45% Power as holy damage.', ons(on('heal', hit('random', 45, { el: 'holy' }), { cd: .5 })));
  n('stonespeaker', 'Room for One More', 'totem:gold', 'One more of each totem may stand.', mods({ extraTotem: 1 }));
  n('greenhand', 'Evergreen', 'leaf:gold', 'Healing an ally also gives them 1 Regrowth.', ons(on('healed', ap('regrow', 1, 'tgt'), { cd: .4 })));
  n('veinpriest', 'Old Scars', 'drop:rust', 'Paying health gives +9% Power for 8s, up to 4 times.', ons(on('pay', buff('self', 'powerP', 9, 8, { max: 4 }))));
  n('fateseer', 'Not This One', 'eye:gold', 'Once per fight, the first ally to fall rises with 35% health.', ons(on('allydown', revive(35), { once: 1 })));
})(globalThis.HM = globalThis.HM || {});
