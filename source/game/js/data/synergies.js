/* SYNERGIES: reactions between statuses, and bonds between heroes.
   REACTIONS fire for anyone: two different heroes can each bring half.
     when: 'apply' (status `st` lands) | 'heavy' (a heavy hit or crit) | 'holy' | 'crit' | 'heal' ; need: status already on the target (n = at least that many)
     run: effect code in js/combat.js under the same id; v = its number. */
(function (HM) {
  'use strict';
  const { hit, ap, heal, shield, buff, stun, taunt, summon, cdr, order, charge, trap, on } = HM.FX;
  HM.REACTIONS = {
    shatter: { name: 'Shatter', icon: 'shard', when: 'heavy', need: 'freeze', v: 90, text: 'A heavy hit on a Frozen enemy deals 90% more and breaks the ice.' },
    fenfire: { name: 'Fenfire', icon: 'flame:venom', when: 'apply', st: 'burn', need: 'poison', n: 4, v: 60, text: 'Burn on a Poisoned enemy (4+) burns the Poison away: 60% of it hits every enemy.' },
    steam: { name: 'Scald', icon: 'wave:linen', when: 'apply', st: 'burn', need: 'chill', n: 3, v: 2.5, text: 'Burn on a Chilled enemy (3+) boils the Chill off for 80% Power and Weakens all enemies for 2.5s.' },
    frostarc: { name: 'Frost Arc', icon: 'bolt:ice', when: 'apply', st: 'shock', need: 'chill', n: 3, v: 70, text: 'Shock on a Chilled enemy (3+) hits two others for 70% Power, or itself when alone.' },
    overload: { name: 'Overload', icon: 'sun:cyan', when: 'apply', st: 'shock', need: 'burn', n: 3, v: 75, text: 'Shock on a Burning enemy (3+) explodes for 75% Power on everyone.' },
    nervefire: { name: 'Nerve Shock', icon: 'bolt:venom', when: 'apply', st: 'shock', need: 'poison', n: 4, v: 3, text: 'Shock on a Poisoned enemy (4+) deals 3s of its Poison at once.' },
    badblood: { name: 'Bad Blood', icon: 'drop:venom', when: 'apply', st: 'bleed', need: 'poison', n: 3, v: 3, text: 'Bleed on a Poisoned enemy (3+) adds 3 Poison.' },
    cauterise: { name: 'Cauterise', icon: 'drop:fire', when: 'apply', st: 'burn', need: 'bleed', n: 3, v: 80, text: 'Burn on a Bleeding enemy (3+) deals 80% of its remaining Bleed at once.' },
    deepfreeze: { name: 'Deep Freeze', icon: 'snow:cyan', when: 'apply', st: 'stun', need: 'chill', n: 3, v: 5, text: 'Stunning a Chilled enemy (3+) adds 5 Chill.' },
    grounded: { name: 'Grounded', icon: 'bolt:gold', when: 'heavy', need: 'shock', n: 2, v: .8, text: 'A heavy hit on an enemy with 2+ Shock stuns it for 0.8s.' },
    gutted: { name: 'Gutted', icon: 'claw:blood', when: 'crit', need: 'bleed', n: 4, v: 4, text: 'A crit on a Bleeding enemy (4+) adds 4 Bleed.' },
    cracked: { name: 'Cracked Open', icon: 'armour:rust', when: 'heavy', need: 'sunder', n: 8, v: 60, text: 'A heavy hit on an enemy with 8+ Sunder deals 60% more.' },
    verdictlight: { name: 'Radiant Mark', icon: 'sun:bone', when: 'holy', need: 'mark', v: 35, text: 'A holy hit on a Marked enemy heals the party for 35% Power.' },
    purge: { name: 'Purge', icon: 'sun:venom', when: 'holy', need: 'poison', n: 3, v: 25, text: 'A holy hit on a Poisoned enemy (3+) shields the party for 25% Power.' },
    blossom: { name: 'Blossom', icon: 'leaf:gold', when: 'heal', need: 'regrow', n: 3, v: 2, text: 'Healing an ally with 3+ Regrowth adds 2 more.' },
    rimeward: { name: 'Mirror Ice', icon: 'shield:ice:cyan', when: 'shieldhit', need: 'chill', n: 1, v: 1, text: 'A Chilled enemy that strikes a shield gains 1 more Chill.' },
  };
  HM.BOND_HELP = 'Bonds form while both heroes are in the party. Bonuses last the whole fight, even if one of them falls; effects that someone triggers stop when that hero falls.';
  /* BONDS. who: ['class','class'] or ['sub','sub']. to: who carries the effect: 'both', 'all', or 0 / 1 (only that member).
     In triggers, 'mate' is the other member of the bond. */
  const B = HM.BONDS = {}, b = (id, name, icon, who, to, text, eff) => { B[id] = { name, icon, who, to, text, ...eff }; }, mods = m => ({ mods: m }), ons = (...l) => ({ on: l });
  // ---- the ten class pairs
  b('c_fm', 'Anvil and Spark', 'anvil', ['fighter', 'mage'], 0, 'When the Fighter taunts, the Mage\'s cooldowns shorten by 1s.', ons(on('taunt', cdr(1, 'mate'))));
  b('c_fa', 'Front Door, Back Door', 'lock', ['fighter', 'assassin'], 1, 'The Assassin deals +18% damage while an ally taunts.', mods({ vsTaunt: 18 }));
  b('c_fr', 'Held in Place', 'chain', ['fighter', 'archer'], 1, 'The Archer deals +25% damage to stunned enemies.', mods({ vsStun: 25 }));
  b('c_fh', 'Shield and Lamp', 'lantern', ['fighter', 'healer'], 0, 'The Fighter gains +15% healing received as a shield at the start: 10% of health.', ons(on('start', shield('self', 10, { pow: 'hp' }))));
  b('c_ma', 'Smoke and Mirrors', 'mask', ['mage', 'assassin'], 0, 'When the Mage casts, the Assassin gains +15% dodge for 2s.', ons(on('cast', buff('mate', 'dodge', 15, 2))));
  b('c_mr', 'Lit Arrows', 'arrow:fire', ['mage', 'archer'], 1, 'The Archer\'s attacks deal +6% Power more as magic.', ons(on('hit', hit('tgt', 9, { el: 'arcane' }))));
  b('c_mh', 'Quiet Study', 'book', ['mage', 'healer'], 'both', 'Both gain +12% haste.', mods({ haste: 12 }));
  b('c_ar', 'Crossfire', 'target', ['assassin', 'archer'], 'both', 'Both gain +7% crit chance.', mods({ crit: 7 }));
  b('c_ah', 'Patched Up', 'plus:blood', ['assassin', 'healer'], 0, 'The Assassin\'s kills heal the party for 25% Power.', ons(on('kill', heal('allies', 25))));
  b('c_rh', 'Safe Distance', 'feather:bone', ['archer', 'healer'], 'both', 'Both take 10% less damage.', mods({ drP: 10 }));
  // ---- two of the same class
  b('s_ff', 'Two Walls', 'shield:stone', ['fighter', 'fighter'], 'both', 'Both gain +12 armour and ward.', mods({ arm: 12, ward: 12 }));
  b('s_mm', 'Argument', 'orb:arcane', ['mage', 'mage'], 'both', 'Both have a 7% chance to cast twice.', mods({ echo: 7 }));
  b('s_aa', 'Honour Among', 'daggers', ['assassin', 'assassin'], 'both', 'Kills shorten the other\'s cooldowns by 2s.', ons(on('kill', cdr(2, 'mate'))));
  b('s_rr', 'Firing Line', 'arrows', ['archer', 'archer'], 'both', 'Both gain +12% damage in the back row.', mods({ backP: 12 }));
  b('s_hh', 'Choir', 'bell', ['healer', 'healer'], 'both', 'Both gain +15% healing and shielding.', mods({ healP: 15, shieldP: 15 }));
  // ---- subclass to subclass
  b('gate_need', 'Thread the Gate', 'spear', ['gatewarden', 'needler'], 0, 'When the Gatewarden taunts, the Needler fires three times (every 2s at most).', ons(on('taunt', order('mate', 100, { n: 3 }), { cd: 2 })));
  b('gate_shell', 'Walking Fortress', 'shield:gold', ['gatewarden', 'shellbinder'], 1, 'The Shellbinder\'s shields are 20% larger.', mods({ shieldP: 20 }));
  b('gate_cinder', 'Gather and Burn', 'flames', ['gatewarden', 'cinderwright'], 0, 'Taunting applies 2 Burn to all enemies.', ons(on('taunt', ap('burn', 2, 'all'))));
  b('blood_vein', 'One Artery', 'heart:blood', ['bloodreaver', 'veinpriest'], 'both', 'Each time either pays health, both gain +12% Power for 6s.', ons(on('pay', [buff('self', 'powerP', 12, 6), buff('mate', 'powerP', 12, 6)])));
  b('blood_letter', 'Red Brothers', 'drop', ['bloodreaver', 'bloodletter'], 0, 'The Bloodreaver gains +20% leech against bleeding enemies.', mods({ leechBleed: 20 }));
  b('blood_fate', 'Cheated Twice', 'eye:blood', ['bloodreaver', 'fateseer'], 0, 'Once per fight the Bloodreaver survives with 5% health. Surviving gives +60% Power for 10s.', { mods: { cheat: 5 }, on: [on('cheat', buff('self', 'powerP', 60, 10))] });
  b('bell_sky', 'Thunder and Bell', 'bell:cyan', ['bellbreaker', 'skyrender'], 0, 'Every stun applies 3 Shock.', ons(on('stun', ap('shock', 3, 'tgt'))));
  b('bell_gun', 'Hold Still, Fire', 'cannon', ['bellbreaker', 'moorgunner'], 0, 'When the Bellbreaker stuns, the Moorgunner fires at once (every 3s at most).', ons(on('stun', order('mate'), { cd: 3 })));
  b('bell_rime', 'Cold Iron', 'bell:ice', ['bellbreaker', 'rimecaller'], 1, 'Freezes last 0.8s longer.', mods({ freezeT: .8 }));
  b('bell_dawn', 'Called to Prayer', 'sun', ['bellbreaker', 'dawnbringer'], 1, 'Holy hits deal +25% to stunned enemies.', mods({ vsStun: 25 }));
  b('sword_banner', 'Drill Sergeant', 'sword', ['swordhand', 'bannerlord'], 1, 'When the Bannerlord casts, the Swordhand attacks at once.', ons(on('cast', order('mate'))));
  b('sword_rune', 'Two Schools', 'sword:arcane', ['swordhand', 'runeblade'], 'both', 'Every 5th attack of either makes the other attack.', ons(on('hit', order('mate'), { nth: 5 })));
  b('sword_night', 'Measured Cruelty', 'claw', ['swordhand', 'nightglass'], 'both', 'Both gain +25% crit damage.', mods({ critD: 25 }));
  b('briar_green', 'Living Hedge', 'thorn:venom', ['briarguard', 'greenhand'], 0, 'Regrowth on the Briarguard adds +3% thorns per stack.', mods({ regrowThorns: 3 }));
  b('briar_gate', 'Hedge Gate', 'banner:moss', ['briarguard', 'gatewarden'], 0, 'The Briarguard gains +30% thorns.', mods({ thornsP: 30 }));
  b('briar_letter', 'Red Briars', 'thorn:blood', ['briarguard', 'bloodletter'], 0, 'Attackers gain 1 more Bleed.', ons(on('hurt', ap('bleed', 1, 'tgt'))));
  b('banner_rain', 'Full Volley', 'arrows:gold', ['bannerlord', 'rainmaker'], 1, 'The Rainmaker\'s attacks hit another enemy for +25% damage.', mods({ multi: 25 }));
  b('banner_wild', 'Pack March', 'wolf:bone', ['bannerlord', 'wildkeeper'], 1, 'The beast gains +25% strength.', mods({ petP: 25 }));
  b('rust_need', 'Loose Rivets', 'armour:rust', ['rustbreaker', 'needler'], 1, 'The Needler\'s attacks apply 1 Sunder.', ons(on('hit', ap('sunder', 1, 'tgt'))));
  b('rust_gun', 'Breach', 'cannon:rust', ['rustbreaker', 'moorgunner'], 1, 'The Moorgunner deals +25% damage to sundered enemies.', mods({ vsSunder: 25 }));
  b('rust_head', 'No Helmet', 'axe:rust', ['rustbreaker', 'headsman'], 1, 'Finishing damage works from +20%.', mods({ exec: 20 }));
  b('cinder_mire', 'Fen Gas', 'flame:venom', ['cinderwright', 'mirewright'], 'both', 'Their reactions deal +50% damage.', mods({ reactP: 50 }));
  b('cinder_powder', 'Powder Store', 'ember:gold', ['cinderwright', 'powderhand'], 1, 'The Powderhand\'s bombs apply 1 Burn to all.', ons(on('cast', ap('burn', 1, 'all'))));
  b('cinder_gun', 'Hot Shot', 'cannon:fire', ['cinderwright', 'moorgunner'], 1, 'The Moorgunner\'s attacks apply 3 Burn.', ons(on('hit', ap('burn', 3, 'tgt'))));
  b('rime_night', 'Glass and Ice', 'shard', ['rimecaller', 'nightglass'], 1, 'The Nightglass has +25% damage to chilled enemies.', mods({ vsChill: 25 }));
  b('rime_sky', 'Winter Storm', 'snow:cyan', ['rimecaller', 'skyrender'], 'both', 'When either freezes or stuns, all enemies gain 1 Shock (stuns once a second).', ons(on('freeze', ap('shock', 1, 'all')), on('stun', ap('shock', 1, 'all'), { cd: 1 })));
  b('rime_snare', 'Thin Ice', 'web:ice', ['rimecaller', 'snarewright'], 1, 'Sprung traps apply 3 Chill.', ons(on('sprung', ap('chill', 3, 'tgt'))));
  b('rune_shell', 'Armoured Word', 'shield:arcane:gold', ['runeblade', 'shellbinder'], 0, 'The Runeblade deals +22% damage while shielded.', mods({ shieldDmg: 22 }));
  b('rune_hour', 'Quick Steel', 'sword:gold', ['runeblade', 'hourwright'], 1, 'When the Hourwright casts, the Runeblade attacks at once.', ons(on('cast', order('mate'))));
  b('grave_stone', 'Old Ground', 'totem:bone', ['gravecaller', 'stonespeaker'], 'both', 'Both gain +12% summon and totem strength.', mods({ summonP: 12, totemP: 12 }));
  b('grave_head', 'Steady Work', 'skull', ['gravecaller', 'headsman'], 1, 'The Headsman\'s kills raise a skeleton for him at 45%.', ons(on('kill', summon('bones', 45, 2))));
  b('grave_twin', 'Cold Company', 'mask:arcane', ['gravecaller', 'gloamtwin'], 'both', 'Both gain +12% summon strength.', mods({ summonP: 12 }));
  b('star_hour', 'Long Night', 'star:arcane', ['starkeeper', 'hourwright'], 1, 'When the Hourwright casts, the Starkeeper stores 2 Charges.', ons(on('cast', { do: 'charge', n: 2, to: 'mate' })));
  b('star_sky', 'Aurora', 'wave:arcane', ['starkeeper', 'skyrender'], 0, 'Spending Charges applies 2 Shock to all.', ons(on('spend', ap('shock', 2, 'all'))));
  b('star_fate', 'Written Above', 'scroll:arcane', ['starkeeper', 'fateseer'], 0, 'The Starkeeper holds 3 more Charges.', mods({ chargeMax: 3 }));
  b('sky_rune', 'Lightning Rod', 'bolt:gold', ['skyrender', 'runeshot'], 'both', 'Both deal +20% Shock damage.', mods({ shockP: 20 }));
  b('hour_need', 'Clockwork', 'gear:gold', ['hourwright', 'needler'], 0, 'The Needler gains +15% attack speed when the Hourwright casts, for 4s.', ons(on('cast', buff('mate', 'as', 15, 4))));
  b('veil_mire', 'Wet Blades', 'dagger:venom', ['veilstep', 'mirewright'], 0, 'The Veilstep\'s dodges apply 2 Poison.', ons(on('dodge', ap('poison', 2, 'tgt'))));
  b('veil_twin', 'Hall of Mirrors', 'mask:cyan', ['veilstep', 'gloamtwin'], 'both', 'Both gain +8% dodge.', mods({ dodge: 8 }));
  b('veil_fate', 'Not This Time', 'wing:arcane', ['veilstep', 'fateseer'], 0, 'Dodging heals the most hurt ally for 30% Power.', ons(on('dodge', heal('ally', 30))));
  b('night_eye', 'Named and Numbered', 'target:cyan', ['nightglass', 'longeye'], 0, 'The Nightglass has +25% damage to marked enemies.', mods({ vsMark: 25 }));
  b('night_lamp', 'Kept Secret', 'moon:gold', ['nightglass', 'lampwarden'], 1, 'The Lampwarden\'s heals hide nothing, but give the Nightglass +12% crit for 4s.', ons(on('heal', buff('mate', 'crit', 12, 4, { max: 1 }))));
  b('mire_letter', 'Open Sores', 'drop:venom', ['mirewright', 'bloodletter'], 'both', 'Poison and Bleed from both last 1.5s longer.', mods({ poisonT: 1.5, bleedT: 1.5 }));
  b('mire_green', 'Bad Garden', 'leaf:venom', ['mirewright', 'greenhand'], 0, '12% of the Mirewright\'s Poison damage heals him.', mods({ poisonHeal: 12 }));
  b('letter_need', 'Many Holes', 'spear:blood', ['bloodletter', 'needler'], 1, 'The Needler\'s attacks cause 1 Bleed.', ons(on('hit', ap('bleed', 1, 'tgt'))));
  b('letter_vein', 'Blood Tax', 'potion:blood', ['bloodletter', 'veinpriest'], 1, 'The Veinpriest has +25% damage to bleeding enemies.', mods({ vsBleed: 25 }));
  b('twin_wild', 'Extra Shadows', 'wolf:dark', ['gloamtwin', 'wildkeeper'], 'both', 'Summons of both attack 20% faster.', mods({ summonAs: 20 }));
  b('head_eye', 'Warrant', 'scroll:bone:blood', ['headsman', 'longeye'], 0, 'The Headsman\'s kills Mark the next strongest for 4s.', ons(on('kill', ap('mark', 0, 'strong', { t: 4 }))));
  b('head_rain', 'Low Hanging', 'arrows:blood', ['headsman', 'rainmaker'], 1, 'The Rainmaker gains +25% finishing damage.', mods({ exec: 25 }));
  b('powder_snare', 'Trip Wire', 'web:fire', ['powderhand', 'snarewright'], 1, 'Sprung traps hit everyone for 50% Power as fire.', ons(on('sprung', hit('all', 50, { el: 'fire' }))));
  b('powder_mire', 'Chemists', 'potion:venom', ['powderhand', 'mirewright'], 0, 'The Powderhand\'s abilities apply 1 Poison to all.', ons(on('cast', ap('poison', 1, 'all'))));
  b('rain_rune', 'Prism', 'gem', ['rainmaker', 'runeshot'], 0, 'The Rainmaker\'s attacks have a 35% chance to cycle a rune.', ons(on('hit', ap('cycle', 1, 'tgt'), { chance: 35 })));
  b('wild_green', 'Kennel Garden', 'leaf', ['wildkeeper', 'greenhand'], 0, 'The beast\'s attacks give the most hurt ally 1 Regrowth (half the time).', ons(on('summonhit', ap('regrow', 1, 'ally'), { chance: 50, only: 'pet' })));
  b('wild_eye', 'Hunt as One', 'eye:moss', ['wildkeeper', 'longeye'], 0, 'The Wildkeeper and beast deal +18% to marked enemies.', mods({ vsMark: 18 }));
  b('eye_dawn', 'Lit Target', 'sun:cyan', ['longeye', 'dawnbringer'], 1, 'The Dawnbringer\'s hits on marked enemies deal +25%.', mods({ vsMark: 25 }));
  b('lamp_green', 'Warm Rain', 'wave:moss', ['lampwarden', 'greenhand'], 'both', 'Both gain +20% healing and Regrowth.', mods({ healP: 20, regrowP: 20 }));
  b('shell_fate', 'Soft Landing', 'shield:arcane', ['shellbinder', 'fateseer'], 1, 'An ally who survives a killing blow is shielded for 150% Power.', ons(on('allycheat', shield('tgt', 150))));
  b('dawn_rust', 'Scoured', 'sun:rust', ['dawnbringer', 'rustbreaker'], 0, 'Holy hits by abilities apply 1 Sunder.', ons(on('cast', ap('sunder', 1, 'all'))));
  b('stone_gate', 'Old Stones', 'totem:stone', ['stonespeaker', 'gatewarden'], 0, 'Totems have +20% strength.', mods({ totemP: 20 }));
  b('stone_cinder', 'Burning Idol', 'totem:fire', ['stonespeaker', 'cinderwright'], 0, 'Totem hits apply 1 Burn.', ons(on('totemhit', ap('burn', 1, 'tgt'))));
  // clearer wording where the short form misled
  B.c_fh.text = 'The Fighter starts each fight with a shield worth 10% of health.'; B.c_mr.text = 'The Archer\'s attacks strike again for 9% Power as magic.'; B.rust_head.text = 'The Headsman gains +20% finishing damage.'; B.night_lamp.text = 'The Lampwarden\'s heals give the Nightglass +12% crit chance for 4s.'; B.cinder_powder.text = 'The Powderhand\'s abilities also apply 1 Burn to all.'; B.bell_dawn.text = 'The Dawnbringer deals +25% damage to stunned enemies.'; B.dawn_rust.text = 'The Dawnbringer\'s abilities apply 1 Sunder to all.'; B.hour_need.text = 'When the Hourwright casts, the Needler gains +15% attack speed for 4s.'; B.wild_green.text = 'The beast\'s attacks have a 50% chance to give the most hurt ally 1 Regrowth.'; B.wild_eye.text = 'The Wildkeeper deals +18% damage to marked enemies.';
  void [stun, taunt, trap, charge];
})(globalThis.HM = globalThis.HM || {});
