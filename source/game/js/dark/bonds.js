/* THE DARK SIDE: bonds between creatures. Loaded after synergies.js. */
(function (HM) {
  'use strict';
  if (!HM.DARK) return;
  const { hit, ap, heal, shield, buff, cdr, order, summon, on } = HM.FX, B = HM.BONDS, mods = m => ({ mods: m }), ons = (...l) => ({ on: l });
  for (const k in B) if (HM.SUBS[B[k].who[0]] === undefined && HM.CLASSES[B[k].who[0]] === undefined || HM.SUBS[B[k].who[1]] === undefined && HM.CLASSES[B[k].who[1]] === undefined) delete B[k];
  const b = (id, name, icon, who, to, text, eff) => { B[id] = { name, icon, who, to, text, ...eff }; };
  b('d1', 'Bone and Gristle', 'bone', ['gorger', 'necromancer'], 0, 'When one of its own summons or any enemy dies, the Gorger gains +4% Power (max 10 stacks).', ons(on('foedown', buff('self', 'powerP', 4, 99, { max: 10 }))));
  b('d2', 'Cathedral Roof', 'wing', ['gargoyle', 'harpy'], 'both', 'Both gain +12% Attack Speed and +12 Armor.', mods({ as: 12, arm: 12 }));
  b('d3', 'Blood in the Maze', 'drop:blood', ['minotaur', 'werewolf'], 'both', 'Both deal +16% damage to bleeding enemies.', mods({ vsBleed: 16 }));
  b('d4', 'Old Court', 'crown:bone', ['gravelord', 'vampire'], 'both', 'Both gain +7% Lifesteal and +8% Power.', mods({ ls: 7, powerP: 8 }));
  b('d5', 'Two Plagues', 'vial:venom', ['plaguecaller', 'ratking'], 'both', 'Both gain +25% Poison damage.', mods({ poisonP: 25 }));
  b('d6', 'Shared Nightmares', 'moon:arcane', ['dreadseer', 'nightmare'], 'both', 'Both gain +18% damage to terrified enemies.', mods({ vsChill: 18 }));
  b('d7', 'Signed in Blood', 'scroll:blood', ['hellbinder', 'leechmother'], 0, 'On spending HP: the Leechmother shields the Hellbinder for 110% Power.', ons(on('pay', shield('self', 110))));
  b('d8', 'Storm Season', 'bolt', ['stormhag', 'harpy'], 1, 'Harpy attacks have a 25% chance to apply 2 Shock.', ons(on('hit', ap('shock', 2, 'tgt'), { chance: 25 })));
  b('d9', 'Full Moon Rising', 'moon', ['werewolf', 'dreadseer'], 0, 'At 50% HP, the Werewolf also applies 3 Fear to all enemies and heals 10% Max HP.', ons(on('half', [ap('chill', 3, 'all'), heal('self', 10, { pow: 'hp' })])));
  b('d10', 'Night Flight', 'wing:dark', ['vampire', 'harpy'], 'both', 'Both gain +12% Attack Speed and +5% Lifesteal.', mods({ as: 12, ls: 5 }));
  b('d11', 'Spiders and Rats', 'web', ['broodmother', 'ratking'], 'both', 'Both have summons with +25% damage.', mods({ summonP: 25 }));
  b('d12', 'Two Eyes, One Eye', 'eye', ['gazer', 'bonebow'], 'both', 'Both gain +9% Crit Chance and +15% Crit Damage.', mods({ crit: 9, critD: 15 }));
  b('d13', 'Graveyard', 'skull:bone', ['gravelord', 'necromancer'], 'both', 'Both have summons with +30% Max HP and +15% damage.', mods({ summonTough: 30, summonP: 15 }));
  b('d14', 'Spoiled Meat', 'leaf:venom', ['sporecaller', 'plaguecaller'], 'both', 'Both have Poison that lasts 1.5s longer.', mods({ poisonT: 1.5 }));
  b('d15', 'Guarded Shrine', 'totem', ['idolmaker', 'gargoyle'], 1, 'The Gargoyle gains +14% Max HP and +25% Thorns.', mods({ hpP: 14, thornsP: 25 }));
  b('d16', 'Web of Dreams', 'web:arcane', ['broodmother', 'nightmare'], 0, 'Webs also apply 2 Fear.', ons(on('sprung', ap('chill', 2, 'tgt'))));
  b('d17', 'Hellfire Hooves', 'flame', ['hellbinder', 'minotaur'], 1, 'Minotaur attacks have a 35% chance to apply 1 Burn.', ons(on('hit', ap('burn', 1, 'tgt'), { chance: 35 })));
  b('d18', 'Evil Eye', 'eye:arcane', ['gazer', 'dreadseer'], 0, 'Gazer attacks have a 20% chance to apply 1 Fear.', ons(on('hit', ap('chill', 1, 'tgt'), { chance: 20 })));
  b('d19', 'Nursery', 'heart:blood', ['leechmother', 'broodmother'], 'both', 'Both gain +12% Max HP and +8% Haste.', mods({ hpP: 12, haste: 8 }));
  b('d20', 'Thunder Idol', 'totem:bone', ['stormhag', 'idolmaker'], 0, 'On cast, the Storm Hag applies 1 Shock to 2 random enemies.', ons(on('cast', ap('shock', 1, 'all', { max: 2 }))));
  b('d21', 'Ready Meal', 'tooth', ['gorger', 'sporecaller'], 0, 'Combat start: a Fleshling grows next to the Gorger.', ons(on('start', summon('fleshling', 100, 2))));
  void [cdr, order, hit];
})(globalThis.HM = globalThis.HM || {});
/* Encounters that ask for a certain subclass of the light side ask for the creature in the same place here. Run at the end of loading (words.js). */
(function (HM) {
  'use strict';
  if (!HM.DARK) return;
  const AS = { gatewarden: 'gargoyle', bloodreaver: 'minotaur', bellbreaker: 'gargoyle', swordhand: 'minotaur', briarguard: 'gargoyle', bannerlord: 'gravelord', rustbreaker: 'gorger', cinderwright: 'hellbinder', rimecaller: 'dreadseer', runeblade: 'stormhag', gravecaller: 'plaguecaller', starkeeper: 'dreadseer', skyrender: 'stormhag', hourwright: 'dreadseer', veilstep: 'nightmare', nightglass: 'vampire', mirewright: 'ratking', bloodletter: 'werewolf', gloamtwin: 'nightmare', headsman: 'werewolf', powderhand: 'ratking', rainmaker: 'harpy', needler: 'bonebow', wildkeeper: 'broodmother', moorgunner: 'gazer', snarewright: 'broodmother', longeye: 'bonebow', runeshot: 'gazer', lampwarden: 'leechmother', shellbinder: 'idolmaker', dawnbringer: 'leechmother', stonespeaker: 'idolmaker', greenhand: 'sporecaller', veinpriest: 'leechmother', fateseer: 'necromancer' };
  HM.asDark = s => AS[s] || s; HM.darkStories = () => { for (const k in HM.ENCOUNTERS) for (const c of HM.ENCOUNTERS[k].choices) if (c.who && c.who.sub) c.who = { ...c.who, sub: HM.asDark(c.who.sub) }; };
})(globalThis.HM = globalThis.HM || {});
