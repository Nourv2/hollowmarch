/* SYNERGIES: reactions between statuses, and bonds between heroes.
   REACTIONS fire for anyone: two different heroes can each bring half.
     when: 'apply' (status `st` lands) | 'heavy' (a heavy hit or crit) | 'holy' | 'crit' | 'heal' ; need: status already on the target (n = at least that many)
     run: effect code in js/combat.js under the same id; v = its number. */
(function (HM) {
  'use strict';
  const { hit, ap, heal, shield, buff, stun, taunt, summon, cdr, order, charge, trap, on } = HM.FX;
  HM.REACTIONS = {
    shatter: { name: 'Shatter', icon: 'shard', when: 'heavy', need: 'freeze', v: 90, text: 'Heavy hit + Frozen: deal 90% more damage and end the freeze.' },
    fenfire: { name: 'Fenfire', icon: 'flame:venom', when: 'apply', st: 'burn', need: 'poison', n: 4, v: 60, text: 'Burn + 4 Poison: consume the Poison and deal 60% of its damage to all enemies.' },
    steam: { name: 'Scald', icon: 'wave:linen', when: 'apply', st: 'burn', need: 'chill', n: 3, v: 2.5, text: 'Burn + 3 Chill: consume the Chill, deal 80% Power damage and Weaken all enemies for 2.5s.' },
    frostarc: { name: 'Frost Arc', icon: 'bolt:ice', when: 'apply', st: 'shock', need: 'chill', n: 3, v: 70, text: 'Shock + 3 Chill: deal 70% Power damage to 2 other enemies (or to itself if alone).' },
    overload: { name: 'Overload', icon: 'sun:cyan', when: 'apply', st: 'shock', need: 'burn', n: 3, v: 75, text: 'Shock + 3 Burn: explode for 75% Power damage to all enemies.' },
    nervefire: { name: 'Nerve Shock', icon: 'bolt:venom', when: 'apply', st: 'shock', need: 'poison', n: 4, v: 3, text: 'Shock + 4 Poison: instantly deal 3s worth of Poison damage.' },
    badblood: { name: 'Bad Blood', icon: 'drop:venom', when: 'apply', st: 'bleed', need: 'poison', n: 3, v: 3, text: 'Bleed + 3 Poison: apply 3 more Poison.' },
    cauterise: { name: 'Cauterise', icon: 'drop:fire', when: 'apply', st: 'burn', need: 'bleed', n: 3, v: 80, text: 'Burn + 3 Bleed: instantly deal 80% of the remaining Bleed damage.' },
    deepfreeze: { name: 'Deep Freeze', icon: 'snow:cyan', when: 'apply', st: 'stun', need: 'chill', n: 3, v: 5, text: 'Stun + 3 Chill: apply 5 more Chill.' },
    grounded: { name: 'Grounded', icon: 'bolt:gold', when: 'heavy', need: 'shock', n: 2, v: .8, text: 'Heavy hit + 2 Shock: stun the target for 0.8s.' },
    gutted: { name: 'Gutted', icon: 'claw:blood', when: 'crit', need: 'bleed', n: 4, v: 4, text: 'Crit + 4 Bleed: apply 4 more Bleed.' },
    cracked: { name: 'Cracked Open', icon: 'armour:rust', when: 'heavy', need: 'sunder', n: 8, v: 60, text: 'Heavy hit + 8 Sunder: deal 60% more damage.' },
    verdictlight: { name: 'Radiant Mark', icon: 'sun:bone', when: 'holy', need: 'mark', v: 35, text: 'Holy damage + Mark: heal all allies for 35% Power.' },
    purge: { name: 'Purge', icon: 'sun:venom', when: 'holy', need: 'poison', n: 3, v: 25, text: 'Holy damage + 3 Poison: shield all allies for 25% Power.' },
    blossom: { name: 'Blossom', icon: 'leaf:gold', when: 'heal', need: 'regrow', n: 3, v: 2, text: 'Heal + 3 Regrowth: apply 2 more Regrowth.' },
    rimeward: { name: 'Mirror Ice', icon: 'shield:ice:cyan', when: 'shieldhit', need: 'chill', n: 1, v: 1, text: 'Chilled enemies that hit a shield gain 1 more Chill.' },
  };
  HM.BOND_HELP = 'Bonds are active while both heroes are in your party. Stat bonuses last all combat, even if one of them dies. Triggered effects stop when the hero that triggers them dies.';
  /* BONDS. who: ['class','class'] or ['sub','sub']. to: who carries the effect: 'both', 'all', or 0 / 1 (only that member).
     In triggers, 'mate' is the other member of the bond. */
  const B = HM.BONDS = {}, b = (id, name, icon, who, to, text, eff) => { B[id] = { name, icon, who, to, text, ...eff }; }, mods = m => ({ mods: m }), ons = (...l) => ({ on: l });
  // ---- the ten class pairs
  b('c_fm', 'Anvil and Spark', 'anvil', ['fighter', 'mage'], 0, 'When the Fighter taunts, reduce the Mage\'s cooldowns by 1s.', ons(on('taunt', cdr(1, 'mate'))));
  b('c_fa', 'Front Door, Back Door', 'lock', ['fighter', 'assassin'], 1, 'The Assassin deals +18% damage while an ally taunts.', mods({ vsTaunt: 18 }));
  b('c_fr', 'Held in Place', 'chain', ['fighter', 'archer'], 1, 'The Archer deals +25% damage to stunned enemies.', mods({ vsStun: 25 }));
  b('c_fh', 'Shield and Lamp', 'lantern', ['fighter', 'healer'], 0, 'The Fighter gains +15% healing received as a shield at the start: 10% Max HP.', ons(on('start', shield('self', 10, { pow: 'hp' }))));
  b('c_ma', 'Smoke and Mirrors', 'mask', ['mage', 'assassin'], 0, 'When the Mage casts, the Assassin gains +15% Dodge for 2s.', ons(on('cast', buff('mate', 'dodge', 15, 2))));
  b('c_mr', 'Lit Arrows', 'arrow:fire', ['mage', 'archer'], 1, 'The Archer\'s attacks deal +6% Power more as magic.', ons(on('hit', hit('tgt', 9, { el: 'arcane' }))));
  b('c_mh', 'Quiet Study', 'book', ['mage', 'healer'], 'both', 'Both gain +12% Haste.', mods({ haste: 12 }));
  b('c_ar', 'Crossfire', 'target', ['assassin', 'archer'], 'both', 'Both gain +7% Crit Chance.', mods({ crit: 7 }));
  b('c_ah', 'Patched Up', 'plus:blood', ['assassin', 'healer'], 0, 'The Assassin\'s kills heal all allies for 25% Power.', ons(on('kill', heal('allies', 25))));
  b('c_rh', 'Safe Distance', 'feather:bone', ['archer', 'healer'], 'both', 'Both take 10% less damage.', mods({ drP: 10 }));
  // ---- two of the same class
  b('s_ff', 'Two Walls', 'shield:stone', ['fighter', 'fighter'], 'both', 'Both gain +12 Armor and Magic Resist.', mods({ arm: 12, ward: 12 }));
  b('s_mm', 'Argument', 'orb:arcane', ['mage', 'mage'], 'both', 'Both have a 7% chance to cast twice.', mods({ echo: 7 }));
  b('s_aa', 'Honour Among', 'daggers', ['assassin', 'assassin'], 'both', 'On kill: reduce the other\'s cooldowns by 2s.', ons(on('kill', cdr(2, 'mate'))));
  b('s_rr', 'Firing Line', 'arrows', ['archer', 'archer'], 'both', 'Both gain +12% damage in the back row.', mods({ backP: 12 }));
  b('s_hh', 'Choir', 'bell', ['healer', 'healer'], 'both', 'Both gain +15% healing and shielding.', mods({ healP: 15, shieldP: 15 }));
  // ---- subclass to subclass
  b('gate_need', 'Thread the Gate', 'spear', ['gatewarden', 'needler'], 0, 'When the Gatewarden taunts, the Needler attacks 3 times (2s cooldown).', ons(on('taunt', order('mate', 100, { n: 3 }), { cd: 2 })));
  b('gate_shell', 'Walking Fortress', 'shield:gold', ['gatewarden', 'shellbinder'], 1, 'The Shellbinder gains +20% shielding.', mods({ shieldP: 20 }));
  b('gate_cinder', 'Gather and Burn', 'flames', ['gatewarden', 'cinderwright'], 0, 'On taunt: apply 2 Burn to all enemies.', ons(on('taunt', ap('burn', 2, 'all'))));
  b('blood_vein', 'One Artery', 'heart:blood', ['bloodreaver', 'veinpriest'], 'both', 'When either spends HP, both gain +12% Power for 6s.', ons(on('pay', [buff('self', 'powerP', 12, 6), buff('mate', 'powerP', 12, 6)])));
  b('blood_letter', 'Red Brothers', 'drop', ['bloodreaver', 'bloodletter'], 0, 'The Bloodreaver gains +20% Lifesteal against bleeding enemies.', mods({ leechBleed: 20 }));
  b('blood_fate', 'Cheated Twice', 'eye:blood', ['bloodreaver', 'fateseer'], 0, 'Once per combat, the Bloodreaver survives lethal damage with 5% HP and gains +60% Power for 10s.', { mods: { cheat: 5 }, on: [on('cheat', buff('self', 'powerP', 60, 10))] });
  b('bell_sky', 'Thunder and Bell', 'bell:cyan', ['bellbreaker', 'skyrender'], 0, 'Every stun applies 3 Shock.', ons(on('stun', ap('shock', 3, 'tgt'))));
  b('bell_gun', 'Hold Still, Fire', 'cannon', ['bellbreaker', 'moorgunner'], 0, 'When the Bellbreaker stuns, the Moorgunner attacks instantly (3s cooldown).', ons(on('stun', order('mate'), { cd: 3 })));
  b('bell_rime', 'Cold Iron', 'bell:ice', ['bellbreaker', 'rimecaller'], 1, 'Freezes last 0.8s longer.', mods({ freezeT: .8 }));
  b('bell_dawn', 'Called to Prayer', 'sun', ['bellbreaker', 'dawnbringer'], 1, 'Holy hits deal +25% to stunned enemies.', mods({ vsStun: 25 }));
  b('sword_banner', 'Drill Sergeant', 'sword', ['swordhand', 'bannerlord'], 1, 'When the Bannerlord casts, the Swordhand attacks instantly.', ons(on('cast', order('mate'))));
  b('sword_rune', 'Two Schools', 'sword:arcane', ['swordhand', 'runeblade'], 'both', 'Every 5th attack by either makes the other attack.', ons(on('hit', order('mate'), { nth: 5 })));
  b('sword_night', 'Measured Cruelty', 'claw', ['swordhand', 'nightglass'], 'both', 'Both gain +25% Crit Damage.', mods({ critD: 25 }));
  b('briar_green', 'Living Hedge', 'thorn:venom', ['briarguard', 'greenhand'], 0, 'The Briarguard gains +3% Thorns per Regrowth stack.', mods({ regrowThorns: 3 }));
  b('briar_gate', 'Hedge Gate', 'banner:moss', ['briarguard', 'gatewarden'], 0, 'The Briarguard gains +30% Thorns.', mods({ thornsP: 30 }));
  b('briar_letter', 'Red Briars', 'thorn:blood', ['briarguard', 'bloodletter'], 0, 'When hit: apply 1 more Bleed to the attacker.', ons(on('hurt', ap('bleed', 1, 'tgt'))));
  b('banner_rain', 'Full Volley', 'arrows:gold', ['bannerlord', 'rainmaker'], 1, 'The Rainmaker\'s attacks also hit another enemy for 25% damage.', mods({ multi: 25 }));
  b('banner_wild', 'Pack March', 'wolf:bone', ['bannerlord', 'wildkeeper'], 1, '+25% beast stats.', mods({ petP: 25 }));
  b('rust_need', 'Loose Rivets', 'armour:rust', ['rustbreaker', 'needler'], 1, 'The Needler\'s attacks apply 1 Sunder.', ons(on('hit', ap('sunder', 1, 'tgt'))));
  b('rust_gun', 'Breach', 'cannon:rust', ['rustbreaker', 'moorgunner'], 1, 'The Moorgunner deals +25% damage to sundered enemies.', mods({ vsSunder: 25 }));
  b('rust_head', 'No Helmet', 'axe:rust', ['rustbreaker', 'headsman'], 1, 'Finishing damage works from +20%.', mods({ exec: 20 }));
  b('cinder_mire', 'Fen Gas', 'flame:venom', ['cinderwright', 'mirewright'], 'both', 'Their reactions deal +50% damage.', mods({ reactP: 50 }));
  b('cinder_powder', 'Powder Store', 'ember:gold', ['cinderwright', 'powderhand'], 1, 'The Powderhand\'s bombs apply 1 Burn to all enemies.', ons(on('cast', ap('burn', 1, 'all'))));
  b('cinder_gun', 'Hot Shot', 'cannon:fire', ['cinderwright', 'moorgunner'], 1, 'The Moorgunner\'s attacks apply 3 Burn.', ons(on('hit', ap('burn', 3, 'tgt'))));
  b('rime_night', 'Glass and Ice', 'shard', ['rimecaller', 'nightglass'], 1, 'The Nightglass has +25% damage to chilled enemies.', mods({ vsChill: 25 }));
  b('rime_sky', 'Winter Storm', 'snow:cyan', ['rimecaller', 'skyrender'], 'both', 'When either freezes or stuns, apply 1 Shock to all enemies (stuns: max 1 per second).', ons(on('freeze', ap('shock', 1, 'all')), on('stun', ap('shock', 1, 'all'), { cd: 1 })));
  b('rime_snare', 'Thin Ice', 'web:ice', ['rimecaller', 'snarewright'], 1, 'Traps also apply 3 Chill.', ons(on('sprung', ap('chill', 3, 'tgt'))));
  b('rune_shell', 'Armoured Word', 'shield:arcane:gold', ['runeblade', 'shellbinder'], 0, 'The Runeblade deals +22% damage while shielded.', mods({ shieldDmg: 22 }));
  b('rune_hour', 'Quick Steel', 'sword:gold', ['runeblade', 'hourwright'], 1, 'When the Hourwright casts, the Runeblade attacks instantly.', ons(on('cast', order('mate'))));
  b('grave_stone', 'Old Ground', 'totem:bone', ['gravecaller', 'stonespeaker'], 'both', 'Both gain +12% Summon and Totem Strength.', mods({ summonP: 12, totemP: 12 }));
  b('grave_head', 'Steady Work', 'skull', ['gravecaller', 'headsman'], 1, 'When the Headsman kills an enemy, summon a skeleton with 45% of his stats.', ons(on('kill', summon('bones', 45, 2))));
  b('grave_twin', 'Cold Company', 'mask:arcane', ['gravecaller', 'gloamtwin'], 'both', 'Both gain +12% Summon Strength.', mods({ summonP: 12 }));
  b('star_hour', 'Long Night', 'star:arcane', ['starkeeper', 'hourwright'], 1, 'When the Hourwright casts, the Starkeeper gains 2 Charges.', ons(on('cast', { do: 'charge', n: 2, to: 'mate' })));
  b('star_sky', 'Aurora', 'wave:arcane', ['starkeeper', 'skyrender'], 0, 'On spending Charges: apply 2 Shock to all enemies.', ons(on('spend', ap('shock', 2, 'all'))));
  b('star_fate', 'Written Above', 'scroll:arcane', ['starkeeper', 'fateseer'], 0, 'The Starkeeper gains +3 max Charges.', mods({ chargeMax: 3 }));
  b('sky_rune', 'Lightning Rod', 'bolt:gold', ['skyrender', 'runeshot'], 'both', 'Both deal +20% Shock damage.', mods({ shockP: 20 }));
  b('hour_need', 'Clockwork', 'gear:gold', ['hourwright', 'needler'], 0, 'The Needler gains +15% Attack Speed when the Hourwright casts, for 4s.', ons(on('cast', buff('mate', 'as', 15, 4))));
  b('veil_mire', 'Toxic Opener', 'dagger:venom', ['veilstep', 'mirewright'], 0, 'When the Veilstep dodges, apply 2 Poison to the attacker.', ons(on('dodge', ap('poison', 2, 'tgt'))));
  b('veil_twin', 'Hall of Mirrors', 'mask:cyan', ['veilstep', 'gloamtwin'], 'both', 'Both gain +8% Dodge.', mods({ dodge: 8 }));
  b('veil_fate', 'Not This Time', 'wing:arcane', ['veilstep', 'fateseer'], 0, 'On dodge: heal the lowest-HP ally for 30% Power.', ons(on('dodge', heal('ally', 30))));
  b('night_eye', 'Named and Numbered', 'target:cyan', ['nightglass', 'longeye'], 0, 'The Nightglass has +25% damage to marked enemies.', mods({ vsMark: 25 }));
  b('night_lamp', 'Kept Secret', 'moon:gold', ['nightglass', 'lampwarden'], 1, 'The Lampwarden\'s heals hide nothing, but give the Nightglass +12% crit for 4s.', ons(on('heal', buff('mate', 'crit', 12, 4, { max: 1 }))));
  b('mire_letter', 'Open Sores', 'drop:venom', ['mirewright', 'bloodletter'], 'both', 'Poison and Bleed from both last 1.5s longer.', mods({ poisonT: 1.5, bleedT: 1.5 }));
  b('mire_green', 'Bad Garden', 'leaf:venom', ['mirewright', 'greenhand'], 0, 'The Mirewright heals for 12% of his Poison damage.', mods({ poisonHeal: 12 }));
  b('letter_need', 'Many Holes', 'spear:blood', ['bloodletter', 'needler'], 1, 'The Needler\'s attacks apply 1 Bleed.', ons(on('hit', ap('bleed', 1, 'tgt'))));
  b('letter_vein', 'Blood Tax', 'potion:blood', ['bloodletter', 'veinpriest'], 1, 'The Veinpriest has +25% damage to bleeding enemies.', mods({ vsBleed: 25 }));
  b('twin_wild', 'Extra Shadows', 'wolf:dark', ['gloamtwin', 'wildkeeper'], 'both', 'Both heroes\' summons gain +20% Attack Speed.', mods({ summonAs: 20 }));
  b('head_eye', 'Warrant', 'scroll:bone:blood', ['headsman', 'longeye'], 0, 'When the Headsman kills an enemy, Mark the highest-HP enemy for 4s.', ons(on('kill', ap('mark', 0, 'strong', { t: 4 }))));
  b('head_rain', 'Low Hanging', 'arrows:blood', ['headsman', 'rainmaker'], 1, 'The Rainmaker gains +25% Execute Damage.', mods({ exec: 25 }));
  b('powder_snare', 'Trip Wire', 'web:fire', ['powderhand', 'snarewright'], 1, 'Traps also deal 50% Power Fire damage to all enemies.', ons(on('sprung', hit('all', 50, { el: 'fire' }))));
  b('powder_mire', 'Chemists', 'potion:venom', ['powderhand', 'mirewright'], 0, 'The Powderhand\'s abilities apply 1 Poison to all enemies.', ons(on('cast', ap('poison', 1, 'all'))));
  b('rain_rune', 'Prism', 'gem', ['rainmaker', 'runeshot'], 0, 'The Rainmaker\'s attacks have a 35% chance to apply Burn, Chill or Shock.', ons(on('hit', ap('cycle', 1, 'tgt'), { chance: 35 })));
  b('wild_green', 'Kennel Garden', 'leaf', ['wildkeeper', 'greenhand'], 0, 'The beast\'s attacks give the lowest-HP ally 1 Regrowth (half the time).', ons(on('summonhit', ap('regrow', 1, 'ally'), { chance: 50, only: 'pet' })));
  b('wild_eye', 'Hunt as One', 'eye:moss', ['wildkeeper', 'longeye'], 0, 'The Wildkeeper and beast deal +18% to marked enemies.', mods({ vsMark: 18 }));
  b('eye_dawn', 'Lit Target', 'sun:cyan', ['longeye', 'dawnbringer'], 1, 'The Dawnbringer\'s hits on marked enemies deal +25%.', mods({ vsMark: 25 }));
  b('lamp_green', 'Warm Rain', 'wave:moss', ['lampwarden', 'greenhand'], 'both', 'Both gain +20% healing and Regrowth.', mods({ healP: 20, regrowP: 20 }));
  b('shell_fate', 'Soft Landing', 'shield:arcane', ['shellbinder', 'fateseer'], 1, 'When an ally survives lethal damage, shield them for 150% Power.', ons(on('allycheat', shield('tgt', 150))));
  b('dawn_rust', 'Scoured', 'sun:rust', ['dawnbringer', 'rustbreaker'], 0, 'Holy abilities apply 1 Sunder.', ons(on('cast', ap('sunder', 1, 'all'))));
  b('stone_gate', 'Old Stones', 'totem:stone', ['stonespeaker', 'gatewarden'], 0, '+20% Totem Strength.', mods({ totemP: 20 }));
  b('stone_cinder', 'Burning Idol', 'totem:fire', ['stonespeaker', 'cinderwright'], 0, 'Totem hits apply 1 Burn.', ons(on('totemhit', ap('burn', 1, 'tgt'))));
  // clearer wording where the short form misled
  B.c_fh.text = 'Combat start: the Fighter gains a shield worth 10% Max HP.'; B.c_mr.text = 'The Archer\'s attacks deal 9% Power bonus Magic damage.'; B.rust_head.text = 'The Headsman gains +20% Execute Damage.'; B.night_lamp.text = 'When the Lampwarden heals, the Nightglass gains +12% Crit Chance for 4s.'; B.cinder_powder.text = 'The Powderhand\'s abilities also apply 1 Burn to all enemies.'; B.bell_dawn.text = 'The Dawnbringer deals +25% damage to stunned enemies.'; B.dawn_rust.text = 'The Dawnbringer\'s abilities apply 1 Sunder to all enemies.'; B.hour_need.text = 'When the Hourwright casts, the Needler gains +15% Attack Speed for 4s.'; B.wild_green.text = 'The beast\'s attacks have a 50% chance to apply 1 Regrowth to the lowest-HP ally.'; B.wild_eye.text = 'The Wildkeeper deals +18% damage to marked enemies.';
  void [stun, taunt, trap, charge];
})(globalThis.HM = globalThis.HM || {});
