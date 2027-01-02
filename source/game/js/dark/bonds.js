/* THE DARK SIDE: bonds between creatures. Loaded after synergies.js. */
(function (HM) {
  'use strict';
  if (!HM.DARK) return;
  const { hit, ap, heal, shield, buff, cdr, order, summon, on } = HM.FX, B = HM.BONDS, mods = m => ({ mods: m }), ons = (...l) => ({ on: l });
  for (const k in B) if (HM.SUBS[B[k].who[0]] === undefined && HM.CLASSES[B[k].who[0]] === undefined || HM.SUBS[B[k].who[1]] === undefined && HM.CLASSES[B[k].who[1]] === undefined) delete B[k];
  const b = (id, name, icon, who, to, text, eff) => { B[id] = { name, icon, who, to, text, ...eff }; };
  b('d1', 'Table Scraps', 'bone', ['gorger', 'necromancer'], 0, 'When an enemy dies: the Gorger gains +3% Max HP for the rest of combat (max 10 stacks).', ons(on('foedown', buff('self', 'hpP', 3, 99, { max: 10 }))));
  b('d2', 'Stone Wings', 'wing', ['gargoyle', 'harpy'], 'both', 'Both gain +12% Attack Speed and +12 Armor.', mods({ as: 12, arm: 12 }));
  b('d3', 'Hunting Party', 'drop:blood', ['minotaur', 'werewolf'], 'both', 'Both gain +12% Attack Speed and +6% Power.', mods({ as: 12, powerP: 6 }));
  b('d4', 'Undead Nobility', 'crown:bone', ['gravelord', 'vampire'], 'both', 'Both gain +7% Lifesteal and +8% Power.', mods({ ls: 7, powerP: 8 }));
  b('d5', 'Plague Rats', 'vial:venom', ['plaguecaller', 'ratking'], 0, 'The Plaguecaller\'s Plague deals 25% more damage.', mods({ plagueP: 25 }));
  b('d6', 'Shared Nightmare', 'moon:arcane', ['dreadseer', 'nightmare'], 'both', 'Both gain +18% damage to terrified enemies.', mods({ vsChill: 18 }));
  b('d7', 'Blood Contract', 'scroll:blood', ['hellbinder', 'leechmother'], 0, 'On spending HP: the Hellbinder heals for 90% Power.', ons(on('pay', heal('self', 90))));
  b('d8', 'Storm Season', 'bolt', ['stormhag', 'harpy'], 0, 'The Storm Hag\'s weather is 20% stronger.', mods({ skyP: 20 }));
  b('d9', 'Night of the Wolf', 'moon', ['werewolf', 'dreadseer'], 0, 'At 50% HP, the Werewolf also applies 3 Fear to all enemies and heals 10% Max HP.', ons(on('half', [ap('chill', 3, 'all'), heal('self', 10, { pow: 'hp' })])));
  b('d10', 'Night Flight', 'wing:dark', ['vampire', 'harpy'], 'both', 'Both gain +12% Attack Speed and +5% Lifesteal.', mods({ as: 12, ls: 5 }));
  b('d11', 'Vermin', 'web', ['broodmother', 'ratking'], 'both', 'Rats and Spiderlings deal 25% more damage.', mods({ summonP: 25 }));
  b('d12', 'Keen Eyes', 'eye', ['gazer', 'bonebow'], 'both', 'Both gain +9% Crit Chance and +15% Crit Damage.', mods({ crit: 9, critD: 15 }));
  b('d13', 'Graveyard', 'skull:bone', ['gravelord', 'necromancer'], 0, 'When an enemy dies: the Gravelord heals 5% Max HP.', ons(on('foedown', heal('self', 5, { pow: 'hp' }))));
  b('d14', 'Rotten Garden', 'leaf:venom', ['sporecaller', 'plaguecaller'], 0, 'When an enemy dies: the Sporecaller applies 2 Regrowth to all allies.', ons(on('foedown', ap('regrow', 2, 'allies'))));
  b('d15', 'Shrine Guardian', 'totem', ['idolmaker', 'gargoyle'], 1, 'The Gargoyle gains +14% Max HP and +20% Armor.', mods({ hpP: 14, armP: 20 }));
  b('d16', 'Dream Catcher', 'web:arcane', ['broodmother', 'nightmare'], 1, 'The Nightmare gains +15% Crit Chance.', mods({ crit: 15 }));
  b('d17', 'Hellfire Hooves', 'flame', ['hellbinder', 'minotaur'], 1, 'On ram: the Minotaur applies 2 Burn to all enemies.', ons(on('ram', ap('burn', 2, 'all'))));
  b('d18', 'Evil Gaze', 'eye:arcane', ['gazer', 'dreadseer'], 0, 'Gazer attacks have a 20% chance to apply 1 Fear.', ons(on('hit', ap('chill', 1, 'tgt'), { chance: 20 })));
  b('d19', 'Nursery', 'heart:blood', ['leechmother', 'broodmother'], 'both', 'Both gain +12% Max HP and +8% Haste.', mods({ hpP: 12, haste: 8 }));
  b('d20', 'Thunder Idol', 'totem:bone', ['stormhag', 'idolmaker'], 0, 'On cast: the Storm Hag applies 1 Shock to 2 random enemies.', ons(on('cast', ap('shock', 1, 'all', { max: 2 }))));
  b('d21', 'Garden Food', 'tooth', ['gorger', 'sporecaller'], 0, 'The Gorger gains +15% Max HP.', mods({ hpP: 15 }));
  void [cdr, order, hit, summon, shield];
})(globalThis.HM = globalThis.HM || {});
/* Encounters that ask for a certain subclass of the light side ask for the creature in the same place here. Run at the end of loading (words.js). */
(function (HM) {
  'use strict';
  if (!HM.DARK) return;
  const AS = { gatewarden: 'gargoyle', bloodreaver: 'minotaur', bellbreaker: 'gargoyle', swordhand: 'minotaur', briarguard: 'gargoyle', bannerlord: 'gravelord', rustbreaker: 'gorger', cinderwright: 'hellbinder', rimecaller: 'dreadseer', runeblade: 'stormhag', gravecaller: 'plaguecaller', starkeeper: 'dreadseer', skyrender: 'stormhag', hourwright: 'dreadseer', veilstep: 'nightmare', nightglass: 'vampire', mirewright: 'ratking', bloodletter: 'werewolf', gloamtwin: 'nightmare', headsman: 'werewolf', powderhand: 'ratking', rainmaker: 'harpy', needler: 'bonebow', wildkeeper: 'broodmother', moorgunner: 'gazer', snarewright: 'broodmother', longeye: 'bonebow', runeshot: 'gazer', lampwarden: 'leechmother', shellbinder: 'idolmaker', dawnbringer: 'leechmother', stonespeaker: 'idolmaker', greenhand: 'sporecaller', veinpriest: 'leechmother', fateseer: 'necromancer' };
  HM.asDark = s => AS[s] || s; HM.darkStories = () => { for (const k in HM.ENCOUNTERS) for (const c of HM.ENCOUNTERS[k].choices) if (c.who && c.who.sub) c.who = { ...c.who, sub: HM.asDark(c.who.sub) }; };
})(globalThis.HM = globalThis.HM || {});
