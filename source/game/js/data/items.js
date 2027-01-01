/* ITEMS. Never more than two stats.
   common: 1 stat. uncommon: 1 stat, higher. rare: 2 stats. epic: 2 stats + 1 effect. legendary: 1-2 stats + 1 effect that can define a build.
   The size of a stat is not written per item: it comes from STAT_SIZE x rarity x level, so one table tunes every item.
   Plain items roll common to rare. Set pieces are always rare. Named epics and legendaries have a fixed rarity. */
(function (HM) {
  'use strict';
  const { hit, ap, heal, shield, buff, stun, taunt, summon, cdr, order, hide, charge, trap, on } = HM.FX;
  HM.RARITY = [
    { id: 'common', name: 'Common', color: '#a89a8c', mult: 1, w: 50 }, { id: 'uncommon', name: 'Uncommon', color: '#8fae4e', mult: 1.45, w: 29 }, { id: 'rare', name: 'Rare', color: '#5fb6dc', mult: 1.45, w: 15 }, { id: 'epic', name: 'Epic', color: '#b57cf0', mult: 1.5, w: 5 }, { id: 'legendary', name: 'Legendary', color: '#f2a93b', mult: 1.7, w: 1.2 },
    { id: 'mythic', name: 'Mythic', color: '#ff5d5d', mult: 2.1, w: 0 }]; // only from the forge
  /** every rarity an item is raised above the one it was made with */
  HM.RAISED = .35; HM.rarityMult = it => { const f = HM.ITEMS[it.base].fixed, own = f === undefined ? 2 : f; return it.rar > own ? HM.RARITY[own].mult * (1 + HM.RAISED * (it.rar - own)) : HM.RARITY[it.rar].mult; };
  // one "helping" of each stat on a level 1 common item; second stats count 80%; weapons count Power x1.5
  HM.STAT_SIZE = { power: 3, hp: 18, arm: 6, ward: 6, as: 7, haste: 8, crit: 4, critD: 14, dodge: 3.5, ls: 3.5, thorns: 4, regen: 1.6, healP: 9, shieldP: 9, drP: 3, burnP: 13, poisonP: 13, bleedP: 13, frostP: 12, shockP: 13, holyP: 12, summonP: 10, totemP: 11, regrowP: 12, trapP: 14, reactP: 20, exec: 11, openP: 9, atkP: 7, abP: 7, goldP: 12, xpP: 8, restP: 4, emberP: 15, hpP: 4, powerP: 3, pierce: 9, threat: 20 };
  HM.ITEM_SCALE = { perLevel: .085, perUpgrade: .1, pctPerUpgrade: .07, maxUpgrade: 9, relic: .45 }; // relics help the whole party, so their stats are smaller
  // weapon families: f name, icon glyph
  HM.FAMILIES = { sword: 'Sword', axe: 'Axe', mace: 'Mace', shield: 'Shield', dagger: 'Dagger', claw: 'Claw', staff: 'Staff', orb: 'Orb', bow: 'Bow', crossbow: 'Crossbow', cannon: 'Cannon', censer: 'Censer', totemrod: 'Totem rod' };
  const I = HM.ITEMS = {};
  const put = (slot, fam, l) => { for (const [id, name, icon, stats, o] of l) I[id] = { name, slot, fam, icon, stats, ...o }; };
  const P = 'power';
  // ================= PLAIN (72) ================= first stat on common/uncommon, both on rare
  put('weapon', 'sword', [['nicked', 'Nicked Sword', 'sword', [P, 'crit']], ['falchion', 'Miller\'s Falchion', 'sword:rust', [P, 'as']], ['claymore', 'Long Claymore', 'greatsword', [P, 'critD']]]);
  put('weapon', 'axe', [['cleaver', 'Tithe Cleaver', 'axe', [P, 'ls']], ['woodaxe', 'Splitting Axe', 'axe:rust', [P, 'exec']], ['hookaxe', 'Hooked Axe', 'axe:bone', [P, 'bleedP']]]);
  put('weapon', 'mace', [['maul', 'Grave Maul', 'mace', [P, 'hp']], ['clapper', 'Bell Clapper', 'mace:gold', [P, 'haste']], ['flail', 'Toll Flail', 'mace:rust', [P, 'arm']]]);
  put('weapon', 'shield', [['oakboard', 'Oak Board', 'shield:wood:iron', ['arm', P]], ['tollshield', 'Toll Shield', 'shield', ['hp', P]], ['spikeshield', 'Spiked Board', 'shield:iron:moss', ['thorns', P]], ['gatedoor', 'Gate Door', 'shield:stone:wood', ['ward', P]]]);
  put('weapon', 'dagger', [['shiv', 'Bone Shiv', 'dagger:bone', [P, 'as']], ['pair', 'Paired Knives', 'daggers', [P, 'crit']], ['fenknife', 'Fen Knife', 'dagger:venom', [P, 'poisonP']]]);
  put('weapon', 'claw', [['ratclaws', 'Rat Claws', 'claw:iron', [P, 'bleedP']], ['catclaws', 'Roof Claws', 'claw:bone', [P, 'dodge']], ['hookclaws', 'Meat Hooks', 'claw:rust', [P, 'critD']]]);
  put('weapon', 'staff', [['ashstaff', 'Ashwood Staff', 'staff:ash', [P, 'haste']], ['coldstaff', 'Coldstone Staff', 'staff:ice', [P, 'frostP']], ['lampstaff', 'Lamp Staff', 'staff:gold', [P, 'healP']], ['crook', 'Gravecrook', 'sickle:bone:bone', [P, 'summonP']]]);
  put('weapon', 'orb', [['glassorb', 'Glass Orb', 'orb:cyan', [P, 'abP']], ['emberorb', 'Ember Orb', 'orb:fire', [P, 'burnP']], ['stormorb', 'Storm Jar', 'orb:ice', [P, 'shockP']]]);
  put('weapon', 'bow', [['yewbow', 'Yew Bow', 'bow', [P, 'as']], ['longbow', 'Longbow', 'bow:leather', [P, 'critD']], ['hornbow', 'Horn Bow', 'bow:bone', [P, 'atkP']]]);
  put('weapon', 'crossbow', [['latch', 'Latch Bow', 'crossbow', [P, 'pierce']], ['repeater', 'Repeater', 'crossbow:iron', [P, 'as']], ['trapbow', 'Warden\'s Crossbow', 'crossbow:moss', [P, 'trapP']]]);
  put('weapon', 'cannon', [['handgonne', 'Hand Gonne', 'cannon', [P, 'atkP']], ['bellmouth', 'Bellmouth', 'cannon:gold', [P, 'critD']], ['sootgun', 'Soot Gun', 'cannon:rust', [P, 'burnP']]]);
  put('weapon', 'censer', [['tincenser', 'Tin Censer', 'censer', [P, 'healP']], ['shellcenser', 'Shell Censer', 'censer:bone', [P, 'shieldP']], ['suncenser', 'Sun Censer', 'censer:gold', [P, 'holyP']]]);
  put('weapon', 'totemrod', [['carvedrod', 'Carved Rod', 'totemrod', [P, 'totemP']], ['greenrod', 'Green Rod', 'totemrod:moss', [P, 'regrowP']], ['bonerod', 'Bone Rod', 'totemrod:bone', [P, 'summonP']]]);
  put('armour', null, [['quilted', 'Quilted Coat', 'armour:linen:leather', ['hp', 'arm']], ['hide', 'Boiled Hide', 'armour:leather', ['arm', 'dodge']], ['scale', 'Rust Scale', 'armour:rust', ['arm', 'hp']], ['plate', 'Toll Plate', 'armour', ['arm', 'drP']], ['spiked', 'Spiked Plate', 'armour:iron:rust', ['thorns', 'arm']], ['mosscloak', 'Moss Cloak', 'cloak', ['regen', 'hp']], ['shadecloak', 'Shade Cloak', 'cloak:indigo', ['dodge', 'crit']], ['vestment', 'Pale Vestment', 'robe:bone', ['ward', 'healP']], ['scholar', 'Scholar\'s Robe', 'robe', ['ward', 'haste']], ['singed', 'Singed Robe', 'robe:rust:fire', ['ward', 'burnP']], ['tideskin', 'Tideskin', 'armour:eel', ['ward', 'arm']], ['wallhelm', 'Old Wall Helm', 'helm', ['hp', 'threat']], ['cowl', 'Quiet Cowl', 'hood', ['crit', 'hp']], ['trapcoat', 'Trapper\'s Coat', 'armour:moss', ['hp', 'trapP']], ['bonevest', 'Rib Vest', 'armour:bone', ['summonP', 'hp']]]);
  put('trinket', null, [['copper', 'Copper Ring', 'ring:rust:bone', ['hp', P]], ['fistring', 'Brawler\'s Glove', 'glove', [P, 'hp']], ['hareloop', 'Hare Loop', 'ring:gold:moss', ['as', P]], ['glasseye', 'Glass Eye', 'eye', ['crit', 'critD']], ['wolftooth', 'Wolf Tooth', 'tooth', ['critD', 'bleedP']], ['leechstone', 'Leech Stone', 'gem:blood', ['ls', P]], ['hourcharm', 'Hour Charm', 'hourglass', ['haste', P]], ['rookfeather', 'Rook Feather', 'feather:indigo', ['dodge', 'as']], ['saintbone', 'Saint\'s Knuckle', 'bone', ['healP', 'ward']], ['shellcharm', 'Shell Charm', 'gem:gold', ['shieldP', 'hp']], ['venomsac', 'Venom Sac', 'vial', ['poisonP', P]], ['coalcharm', 'Live Coal', 'ember', ['burnP', P]], ['copperwire', 'Copper Wire', 'bolt:gold', ['shockP', 'haste']], ['icetear', 'Ice Tear', 'shard', ['frostP', 'haste']], ['sunpin', 'Sun Pin', 'sun', ['holyP', P]]]);
  put('off', null, [['buckler', 'Tin Buckler', 'shield:iron:gold', ['arm', 'dodge']], ['nailboard', 'Nail Board', 'thorn:iron:iron', ['thorns', 'arm']], ['parryknife', 'Parrying Knife', 'dagger:iron', ['crit', 'critD']], ['quiver', 'Goose Quiver', 'arrows', ['as', 'atkP']], ['stainedbook', 'Water-stained Book', 'book:indigo', ['haste', 'abP']], ['handlamp', 'Hand Lamp', 'lantern', ['ward', 'healP']],
    ['talkingskull', 'Talking Skull', 'skull', ['hp', 'summonP']], ['vialbelt', 'Belt of Vials', 'potion:venom', ['poisonP', 'bleedP']], ['coalscuttle', 'Coal Scuttle', 'ember', ['burnP', 'reactP']], ['tollbell', 'Toll Bell', 'bell:iron', ['shieldP', 'haste']], ['heavyhand', 'Spare Hammer', 'mace:stone', [P, 'hp']]]);
  put('relic', null, [['bannercloth', 'Torn Standard', 'banner', ['powerP', 'hpP']], ['loaf', 'Endless Loaf', 'bag:straw', ['hpP', 'restP']], ['drumskin', 'War Drum Skin', 'coin:leather', ['as', 'powerP']], ['handbell', 'Cracked Handbell', 'bell', ['haste', 'healP']], ['ironprayer', 'Iron Prayer', 'scroll', ['arm', 'ward']], ['tallybook', 'Tally Book', 'book', ['goldP', 'emberP']], ['lodestar', 'Lodestar', 'star', ['xpP', 'haste']], ['huntmap', 'Poacher\'s Map', 'scroll:linen:moss', ['crit', 'exec']]]);

  // ================= SETS (30 pieces) ================= always rare; the bonus is in SETS below
  const S = (set, slot, fam, id, name, icon, stats) => { I[id] = { name, slot, fam, icon, stats, set, fixed: 2 }; };
  S('gate', 'weapon', 'shield', 'gate_w', 'Gatewall', 'shield:gold:iron', ['arm', P]); S('gate', 'armour', null, 'gate_a', 'Gatekeeper\'s Plate', 'armour:gold', ['hp', 'arm']); S('gate', 'trinket', null, 'gate_t', 'Gate Key', 'key', ['drP', 'threat']);
  S('fen', 'weapon', 'dagger', 'fen_w', 'Leech-catcher\'s Knife', 'dagger:moss', [P, 'poisonP']); S('fen', 'armour', null, 'fen_a', 'Waders', 'boot:moss', ['hp', 'poisonP']); S('fen', 'trinket', null, 'fen_t', 'Jar of Fenwater', 'potion:venom', ['poisonP', 'haste']);
  S('kiln', 'weapon', 'orb', 'kiln_w', 'Kiln Heart', 'orb:rust', [P, 'burnP']); S('kiln', 'armour', null, 'kiln_a', 'Kiln Apron', 'robe:coal:fire', ['ward', 'burnP']); S('kiln', 'trinket', null, 'kiln_t', 'Kiln Tongs', 'sickle:rust', ['burnP', 'haste']);
  S('frostwalk', 'weapon', 'staff', 'frost_w', 'Long Icicle', 'staff:ice:bone', [P, 'frostP']); S('frostwalk', 'armour', null, 'frost_a', 'Snowfield Furs', 'cloak:ice', ['hp', 'ward']); S('frostwalk', 'trinket', null, 'frost_t', 'Frozen Bell', 'bell:ice', ['haste', 'frostP']);
  S('redroom', 'weapon', 'claw', 'red_w', 'Red Room Claws', 'claw:blood', [P, 'bleedP']); S('redroom', 'armour', null, 'red_a', 'Butcher\'s Apron', 'robe:blood:iron', ['hp', 'ls']); S('redroom', 'trinket', null, 'red_t', 'Red Thread', 'drop', ['bleedP', 'crit']);
  S('choir', 'weapon', 'censer', 'choir_w', 'Choir Censer', 'censer:plum', [P, 'healP']); S('choir', 'armour', null, 'choir_a', 'Choir Robe', 'robe:bone:gold', ['ward', 'healP']); S('choir', 'trinket', null, 'choir_t', 'Tuning Fork', 'key:iron', ['haste', 'healP']);
  S('pack', 'armour', null, 'pack_a', 'Houndsman\'s Coat', 'cloak:leather', ['hp', 'summonP']); S('pack', 'trinket', null, 'pack_t', 'Bone Whistle', 'bone:gold', ['summonP', 'haste']);
  S('glass', 'weapon', 'dagger', 'glass_w', 'Glass Stiletto', 'dagger:cyan', [P, 'critD']); S('glass', 'trinket', null, 'glass_t', 'Glass Marble', 'orb:bone', ['crit', 'critD']);
  S('storm', 'weapon', 'bow', 'storm_w', 'Kitestring Bow', 'bow:indigo', [P, 'shockP']); S('storm', 'trinket', null, 'storm_t', 'Lightning Key', 'key:cyan', ['shockP', 'as']);
  S('powder', 'weapon', 'cannon', 'powder_w', 'Powder King', 'cannon:dark', [P, 'atkP']); S('powder', 'armour', null, 'powder_a', 'Gunner\'s Leathers', 'armour:dark:rust', ['hp', 'critD']);
  S('hedge', 'armour', null, 'hedge_a', 'Coat of Briars', 'armour:moss:rust', ['thorns', 'hp']); S('hedge', 'trinket', null, 'hedge_t', 'Briar Ring', 'ring:moss:rust', ['thorns', 'arm']);
  S('wheel', 'weapon', 'sword', 'wheel_w', 'Duelist\'s Word', 'sword:gold', [P, 'as']); S('wheel', 'armour', null, 'wheel_a', 'Fencer\'s Jacket', 'armour:plum', ['dodge', 'hp']);
  HM.SETS = {
    gate: { name: 'The Gatekeeper', n: 3, text: 'On taunt: shield all allies for 25% Power (2s cooldown).', on: [on('taunt', shield('allies', 25), { cd: 2 })] }, fen: { name: 'Fen Walker', n: 3, text: 'Your Poison applies 1 extra stack.', mods: { extraPoison: 1 } }, kiln: { name: 'The Kiln', n: 3, text: 'Your Burn applies 1 extra stack.', mods: { extraBurn: 1 } },
    frostwalk: { name: 'Frostwalker', n: 3, text: 'Your Chill applies 1 extra stack.', mods: { extraChill: 1 } }, redroom: { name: 'The Red Room', n: 3, text: 'Your Bleed applies 1 extra stack.', mods: { extraBleed: 1 } }, choir: { name: 'Full Choir', n: 3, text: 'On cast: heal all allies for 15% Power.', on: [on('cast', heal('allies', 15))] },
    pack: { name: 'Houndsman', n: 2, text: 'Summons have 30% more Max HP.', mods: { summonTough: 30 } }, glass: { name: 'Glassworks', n: 2, text: '+40% Crit Damage.', mods: { critD: 40 } }, storm: { name: 'Kite and Key', n: 2, text: 'Attacks apply 1 Shock.', on: [on('hit', ap('shock', 1, 'tgt'))] },
    powder: { name: 'Loud and Clear', n: 2, text: 'Attacks splash 20% of their damage to all other enemies.', mods: { splash: 20 } }, hedge: { name: 'The Hedge', n: 2, text: '+50% Thorns.', mods: { thornsP: 50 } }, wheel: { name: 'The Long Lunge', n: 2, text: 'On dodge: trigger an attack (max 2 per second).', on: [on('dodge', order('self'), { cd: .5 })] },
  };

  // ================= EPICS (42) ================= two stats and one effect
  const E = (id, name, slot, fam, icon, stats, tags, text, eff, lock) => { I[id] = { name, slot, fam, icon, stats, tags, text, ...eff, fixed: 3, lock }; }, mods = m => ({ mods: m }), ons = (...l) => ({ on: l });
  E('e_wake', 'Wake the Yard', 'weapon', 'sword', 'sword:moss', [P, 'hp'], ['Attack'], 'Every 4th attack hits twice.', ons(on('hit', order('self'), { nth: 4 })));
  E('e_tooth', 'Long Tooth', 'weapon', 'axe', 'axe:blood', [P, 'ls'], ['Leech'], '+60% Lifesteal effect below 50% HP.', mods({ leechLow: 60 }));
  E('e_clap', 'Thunderclap', 'weapon', 'mace', 'mace:cyan', [P, 'haste'], ['Stun'], 'Attacks have a 12% chance to stun for 0.8s.', ons(on('hit', stun('tgt', .8), { chance: 12 })));
  E('e_lid', 'Coffin Lid', 'weapon', 'shield', 'shield:wood:bone', ['hp', P], ['Taunt'], 'Taunts last 1s longer.', mods({ tauntT: 1 }));
  E('e_mirrorshield', 'Mirror Shield', 'weapon', 'shield', 'shield:cyan:bone', ['ward', P], ['Reflect'], 'Gain Thorns equal to 20% of your Armor.', mods({ armThorns: 20 }));
  E('e_sting', 'Second Sting', 'weapon', 'dagger', 'daggers:venom', [P, 'as'], ['Poison'], 'On crit: apply 3 Poison.', ons(on('crit', ap('poison', 3, 'tgt'))));
  E('e_hush', 'Hush', 'weapon', 'dagger', 'dagger:dark', [P, 'crit'], ['Crit'], 'On kill: gain Stealth for 2s.', ons(on('kill', hide(2))));
  E('e_gill', 'Gill Claws', 'weapon', 'claw', 'claw:eel', [P, 'bleedP'], ['Bleed'], 'Heal for 12% of your Bleed damage.', mods({ bleedHeal: 12 }));
  E('e_cinder', 'Cinder Staff', 'weapon', 'staff', 'staff:fire', [P, 'burnP'], ['Burn'], 'On cast: apply 1 Burn to all enemies.', ons(on('cast', ap('burn', 1, 'all'))));
  E('e_rime', 'Rime Branch', 'weapon', 'staff', 'staff:cyan:bone', [P, 'haste'], ['Chill'], 'Freezes last 0.8s longer.', mods({ freezeT: .8 }));
  E('e_bones', 'Knucklebone Staff', 'weapon', 'staff', 'staff:bone:dark', [P, 'summonP'], ['Summon'], '+1 max of each summon.', mods({ extraSummon: 1 }), 'mage');
  E('e_still', 'Still Water', 'weapon', 'orb', 'orb:indigo', [P, 'haste'], ['Charge'], 'Combat start: gain 4 Charges. +2% damage per Charge.', { mods: { chargeP: 2 }, on: [on('start', charge(4))] }, 'mage');
  E('e_jar', 'Bottled Storm', 'weapon', 'orb', 'potion:cyan', [P, 'shockP'], ['Shock'], 'Every 3s, apply 2 Shock to a random enemy.', ons(on('tick', ap('shock', 2, 'random'), { every: 3 })));
  E('e_whip', 'Whippoorwill', 'weapon', 'bow', 'bow:moss', [P, 'as'], ['Attack'], 'Attacks also hit another enemy for 25% damage.', mods({ multi: 25 }));
  E('e_eye', 'Third Eye', 'weapon', 'bow', 'bow:cyan', [P, 'critD'], ['Mark'], 'Attacking a full-HP enemy Marks it for 5s.', { text: 'Attacks have a 15% chance to Mark for 4s.', on: [on('hit', ap('mark', 0, 'tgt', { t: 4 }), { chance: 15 })] });
  E('e_ratchet', 'Ratchet', 'weapon', 'crossbow', 'crossbow:gold', [P, 'as'], ['Sunder'], 'Attacks have a 35% chance to apply Sunder.', ons(on('hit', ap('sunder', 1, 'tgt'), { chance: 35 })));
  E('e_trigger', 'Hair Trigger', 'weapon', 'crossbow', 'crossbow:blood', [P, 'trapP'], ['Trap'], 'When a trap triggers, attack instantly.', ons(on('sprung', order('self'))), 'archer');
  E('e_mortar', 'Churchyard Mortar', 'weapon', 'cannon', 'cannon:stone', [P, 'atkP'], ['Stun'], 'Attacks have a 25% chance to stun for 0.8s.', ons(on('hit', stun('tgt', .8), { chance: 25 })));
  E('e_tears', 'Censer of Tears', 'weapon', 'censer', 'censer:ice', [P, 'shieldP'], ['Shield'], 'Your heals also shield for 20% of the amount.', mods({ healShield: 20 }));
  E('e_noon', 'Noon Censer', 'weapon', 'censer', 'censer:fire', [P, 'holyP'], ['Holy'], 'Heal the lowest-HP ally for 15% of your Holy damage.', mods({ holyMercy: 15 }), 'healer');
  E('e_twig', 'Oldest Twig', 'weapon', 'totemrod', 'totemrod:venom', [P, 'regrowP'], ['Regrowth'], 'Your Regrowth applies 1 extra stack.', mods({ extraRegrow: 1 }), 'healer');
  E('e_idol', 'Small Idol', 'weapon', 'totemrod', 'totemrod:gold', [P, 'totemP'], ['Totem'], 'Totems act 25% faster.', mods({ totemFast: 25 }));
  E('e_lastdoor', 'Door of the Last Inn', 'off', null, 'shield:wood:gold', ['arm', 'hp'], ['Shield'], 'Combat start: gain a shield worth 15% Max HP.', ons(on('start', shield('self', 15, { pow: 'hp' }))));
  E('e_breaker', 'Swordbreaker', 'off', null, 'dagger:cyan', ['dodge', 'crit'], ['Dodge'], 'On dodge: trigger an attack (max 2 per second).', ons(on('dodge', order('self'), { cd: .5 })));
  E('e_deepquiver', 'Bottomless Quiver', 'off', null, 'arrows:gold', ['as', 'atkP'], ['Attack'], 'Attacks also hit another enemy for 20% damage.', mods({ multi: 20 }));
  E('e_folio', 'Forbidden Folio', 'off', null, 'book:dark', ['haste', P], ['Spell'], 'Abilities have a 10% chance to cast twice.', mods({ echo: 10 }));
  E('e_lowlamp', 'Lamp of the Drowned', 'off', null, 'lantern:ice', ['ward', 'healP'], ['Heal'], 'Every 5s, heal the lowest-HP ally for 40% Power.', ons(on('tick', heal('ally', 40), { every: 5 })));
  E('e_wool', 'Wolf in Wool', 'armour', null, 'cloak:linen', ['hp', 'crit'], ['Crit'], 'Combat start: gain Stealth for 2.5s.', ons(on('start', hide(2.5))));
  E('e_warden', 'Warden\'s Mantle', 'armour', null, 'cloak:rust', ['arm', 'hp'], ['Taunt'], 'Take 12% less damage while taunting.', mods({ drTaunt: 12 }));
  E('e_mill', 'Millstone Plate', 'armour', null, 'armour:stone', ['arm', 'hp'], ['Shield'], 'Every 8s, gain a shield worth 8% Max HP.', ons(on('tick', shield('self', 8, { pow: 'hp' }), { every: 8 })));
  E('e_glass', 'Glass Robe', 'armour', null, 'robe:cyan', ['ward', 'haste'], ['Spell'], '+15% damage while above 80% HP.', mods({ fullP: 15 }));
  E('e_ember', 'Emberproof Coat', 'armour', null, 'armour:fire', ['ward', 'hp'], ['Burn'], 'When hit: apply 1 Burn to the attacker.', ons(on('hurt', ap('burn', 1, 'tgt'))));
  E('e_veil', 'Widow\'s Veil', 'armour', null, 'hood:indigo', ['dodge', 'ward'], ['Dodge'], 'On dodge: gain a shield worth 35% Power.', ons(on('dodge', shield('self', 35))), 'assassin');
  E('e_root', 'Rootweave', 'armour', null, 'robe:moss', ['hp', 'regen'], ['Regrowth'], 'When hit: 15% chance to gain 1 Regrowth.', ons(on('hurt', ap('regrow', 1, 'self'), { chance: 15 })));
  E('e_tarpit', 'Tar-Sealed Vest', 'armour', null, 'armour:coal', ['arm', 'ward'], ['Chill'], 'When hit: apply 1 Chill to the attacker.', ons(on('hurt', ap('chill', 1, 'tgt'))));
  E('e_ledger', 'Debtor\'s Ring', 'trinket', null, 'ring:iron:blood', [P, 'haste'], ['Leech'], 'On cast: spend 2% HP to reduce your other cooldowns by 0.7s.', ons(on('cast', [HM.FX.pay(2), { ...cdr(.7), others: 1 }])));
  E('e_echo', 'Echo Shell', 'trinket', null, 'spiral:bone', ['haste', P], ['Spell'], 'Abilities have a 12% chance to cast twice.', mods({ echo: 12 }));
  E('e_fuse', 'Spare Fuse', 'trinket', null, 'flame:gold', ['burnP', 'haste'], ['Burn'], 'When an enemy dies, apply 2 Burn to all other enemies.', ons(on('foedown', ap('burn', 2, 'all'))), 'assassin');
  E('e_collar', 'Spiked Collar', 'trinket', null, 'ring:leather:iron', ['summonP', 'hp'], ['Summon'], 'Your summons\' attacks apply 1 Bleed.', ons(on('summonhit', ap('bleed', 1, 'tgt'))));
  E('e_lamp', 'Pocket Lamp', 'trinket', null, 'lantern', ['healP', 'haste'], ['Heal'], 'When an ally drops below 35% HP, heal them for 70% Power.', ons(on('allylow', heal('tgt', 70))));
  E('e_prism', 'Chipped Prism', 'trinket', null, 'gem:arcane', ['reactP', 'haste'], ['Reaction'], 'On reaction: reduce cooldowns by 0.5s (max 1 per second).', ons(on('react', cdr(.5), { cd: 1 })));
  E('e_nail', 'Coffin Nail', 'trinket', null, 'spear:iron', ['exec', P], ['Finisher'], 'On kill: +8% Power for the rest of combat (max 4 stacks).', ons(on('kill', buff('self', 'powerP', 8, 99, { max: 4 }))));
  E('e_tick', 'Fat Tick', 'trinket', null, 'drop:plum', ['ls', 'hp'], ['Bleed', 'Leech'], '+15% damage to bleeding enemies.', mods({ vsBleed: 15 }));
  E('e_standard', 'Regimental Colours', 'relic', null, 'banner:indigo', ['powerP', 'hpP'], ['Aura'], 'Allies gain +25% Attack Speed for the first 6s.', ons(on('start', buff('self', 'as', 25, 6))), 'fighter');
  E('e_almanac', 'Burnt Almanac', 'relic', null, 'book:fire', ['haste', 'powerP'], ['Haste'], 'Allies start combat with 25% of their cooldowns done.', mods({ cdStart: 25 }));
  E('e_salt', 'Salt Circle', 'relic', null, 'ring:bone:bone', ['ward', 'arm'], ['Shield'], 'Combat start: all allies gain a shield worth 7% Max HP.', ons(on('start', shield('self', 7, { pow: 'hp' }))));
  E('e_nettle', 'Nettle Wreath', 'relic', null, 'thorn:venom', ['hpP', 'regen'], ['Poison'], 'Allies\' attacks have a 10% chance to apply 1 Poison.', ons(on('hit', ap('poison', 1, 'tgt'), { chance: 10 })));

  // ================= LEGENDARIES (27) ================= one or two stats and an effect to build around
  const L = (id, name, slot, fam, icon, stats, tags, text, eff, lock) => { E(id, name, slot, fam, icon, stats, tags, text, eff, lock); I[id].fixed = 4; };
  L('l_noon', 'Widowmaker\'s Noon', 'weapon', 'sword', 'greatsword:gold', [P], ['Attack', 'Crit'], 'On crit: deal 90% Power bonus damage (0.2s cooldown).', ons(on('crit', hit('tgt', 90), { cd: .2 })));
  L('l_mill', 'Heart of the Mill', 'weapon', 'mace', 'mace:stone:gold', [P, 'hp'], ['Stun'], '+120% damage to stunned enemies.', mods({ vsStun: 120 }));
  L('l_drink', 'Thirsting Axe', 'weapon', 'axe', 'axe:blood:dark', [P, 'ls'], ['Leech'], 'Excess Lifesteal becomes a shield.', mods({ overheal: 100 }));
  L('l_gate', 'The Last Gate', 'weapon', 'shield', 'shield:gold:blood', ['hp', 'arm'], ['Taunt', 'Shield'], 'When an ally drops below 35% HP, Taunt all enemies for 3s.', ons(on('allylow', taunt(3))), 'fighter');
  L('l_black', 'The Black Vial', 'weapon', 'dagger', 'vial:coal', [P, 'poisonP'], ['Poison'], 'Poison can crit at your full Crit Chance.', mods({ dotCrit: 100 }));
  L('l_twin', 'Twinned Fate', 'weapon', 'dagger', 'daggers:cyan:bone', [P, 'crit'], ['Crit', 'Attack'], 'On crit: trigger an attack (max 2 per second).', ons(on('crit', order('self'), { cd: .5 })));
  L('l_open', 'Open Hand', 'weapon', 'claw', 'hand:blood', [P, 'bleedP'], ['Bleed'], 'Your Bleeds last 4s longer.', mods({ bleedT: 4 }), 'assassin');
  L('l_sun', 'A Piece of the Sun', 'weapon', 'orb', 'sun:fire', [P, 'burnP'], ['Burn'], 'Fire damage applies 2 Burn.', mods({ fireBurn: 2 }), 'mage');
  L('l_winter', 'Winter\'s Crown', 'weapon', 'staff', 'crown:ice:cyan', [P, 'haste'], ['Chill'], 'Enemies freeze at 5 Chill instead of 10.', mods({ freezeAt: 5 }));
  L('l_storm', 'The Long Wire', 'weapon', 'staff', 'bolt:arcane', [P, 'shockP'], ['Shock'], 'Shock damage also hits another enemy.', mods({ sparkJump: 1 }));
  L('l_hollow', 'Hollow Reed', 'weapon', 'bow', 'bow:bone:cyan', [P, 'as'], ['Attack'], 'Attacks also hit 2 other enemies for 30% damage.', ons(on('hit', hit('others', 30, { max: 2, shot: 1 }))));
  L('l_needle', 'God\'s Needle', 'weapon', 'crossbow', 'spear:gold', [P, 'pierce'], ['Sunder'], 'Attacks deal 1% of the target\'s Max HP as bonus damage.', mods({ maxHit: 1 }), 'archer');
  L('l_maw', 'The Maw', 'weapon', 'cannon', 'cannon:blood', [P, 'critD'], ['Attack'], 'Attacks splash 45% of their damage to all other enemies.', mods({ splash: 45 }), 'archer');
  L('l_key', 'Key of the Abbess', 'weapon', 'censer', 'key:gold', [P, 'healP'], ['Heal'], 'Your heals also heal a 2nd ally for 50% of the amount.', mods({ healTwo: 50 }));
  L('l_idol', 'The First Totem', 'weapon', 'totemrod', 'totem:gold', [P, 'totemP'], ['Totem'], '+1 max of each totem.', mods({ extraTotem: 1 }), 'healer');
  L('l_briar', 'The Hungry Hedge', 'armour', null, 'thorn:blood', ['thorns', 'hp'], ['Reflect'], 'Heal for 60% of your Thorns damage.', mods({ thornLeech: 60 }));
  L('l_shell', 'Mother of Pearl', 'armour', null, 'shield:bone:arcane', ['shieldP', 'hp'], ['Shield'], 'Gain Power equal to 15% of your current shield.', mods({ shieldPow: 15 }));
  L('l_ghost', 'Borrowed Skin', 'armour', null, 'cloak:cyan', ['dodge', 'hp'], ['Dodge'], 'Each 1% Dodge gives +0.6% Power.', mods({ dodgePow: .6 }));
  L('l_king', 'Root Crown', 'armour', null, 'crown:wood', ['hp', 'regen'], ['Regrowth'], 'Regrowth on you heals twice as much.', mods({ regrowTaken: 100 }));
  L('l_hour', 'The Stopped Watch', 'trinket', null, 'hourglass:gold', ['haste'], ['Haste', 'Spell'], 'Every 5th cast resets all cooldowns.', ons(on('cast', cdr(99), { nth: 5 })));
  L('l_coin', 'Ferryman\'s Coin', 'trinket', null, 'coin:iron', [P, 'hp'], ['Finisher'], 'Once per combat, survive lethal damage with 40% HP.', mods({ cheat: 40 }));
  L('l_mask', 'The Wrong Face', 'trinket', null, 'mask:dark:arcane', ['summonP', P], ['Summon'], 'Combat start: summon a shadow with 80% of your stats.', ons(on('start', summon('shade', 80, 2))), 'assassin');
  L('l_gem', 'Three-Coloured Stone', 'trinket', null, 'gem:gold', ['reactP', P], ['Reaction'], 'Reactions you set off apply 2 Burn, 2 Chill and 2 Shock.', { text: 'On reaction: apply 1 Burn, 1 Chill and 1 Shock to the target (max 1 per second).', on: [on('react', ap('cycle', 3, 'tgt', { each: 1 }), { cd: 1 })] });
  L('l_teeth', 'Old Man Trap', 'trinket', null, 'claw:gold', ['trapP', 'haste'], ['Trap'], 'Combat start: set 3 traps (130% Power).', ons(on('start', trap([hit('tgt', 130, { trap: 1 })], 3))), 'archer');
  L('l_mirror', 'The Other Hand', 'off', null, 'hand:gold', [P, 'crit'], ['Attack'], 'Every 3rd attack hits twice.', ons(on('hit', order('self'), { nth: 3 })));
  L('l_names', 'Book of Names', 'off', null, 'book:gold', ['haste', 'abP'], ['Spell'], 'On kill: reduce cooldowns by 2s.', ons(on('kill', cdr(2))));
  L('l_candle', 'The Last Candle', 'relic', null, 'candle:gold', ['hpP'], ['Aura'], 'Once per combat, each ally survives lethal damage with 12% HP.', mods({ cheat: 12 }));
  L('l_crown', 'The Hollow Crown', 'relic', null, 'crown', ['powerP'], ['Aura'], 'Allies deal +35% damage when only 1 enemy is left.', mods({ lastP: 35 }));
  L('l_moor', 'Heart of the Moor', 'relic', null, 'heart:rust', ['hpP', 'powerP'], ['Finisher'], 'On kill: heal all allies for 20% Power.', ons(on('kill', heal('allies', 20))), 'fighter');
  Object.assign(HM.STATS, {
    leechLow: { name: 'Low-HP Lifesteal', icon: 'fang', pct: 1, help: 'Lifesteal is this much stronger below 50% HP.' }, leechBleed: { name: 'Lifesteal vs bleeding', icon: 'fang', pct: 1, help: 'Extra Lifesteal against bleeding enemies.' }, healShield: { name: 'Shielding heals', icon: 'shield:gold', pct: 1, help: 'Heals also shield for this %.' }, holyMercy: { name: 'Merciful light', icon: 'sun', pct: 1, help: 'Holy damage heals the lowest-HP ally for this %.' }, healTwo: { name: 'Second light', icon: 'lantern', pct: 1, help: 'Heals also reach a second ally at this %.' }, thornLeech: { name: 'Hungry thorns', icon: 'thorn:blood', pct: 1, help: 'Thorns damage heals you for this %.' },
  });
  HM.START_GEAR = { fighter: 'nicked', mage: 'ashstaff', assassin: 'shiv', archer: 'yewbow', healer: 'tincenser' };
  void taunt;
})(globalThis.HM = globalThis.HM || {});
