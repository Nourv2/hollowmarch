/* MASTERIES (level 20): each subclass picks one of two. One clear rule each, always on.
   m(name, icon, text, effect, accent) - accent recolours parts of the outfit (paint ramps in js/paint.js). */
(function (HM) {
  'use strict';
  const { hit, ap, heal, shield, buff, stun, taunt, summon, cdr, order, hide, burst, charge, trap, cleanse, knock, on } = HM.FX, M = HM.MASTERIES = {};
  const m = (id, name, icon, text, eff, accent) => { M[id] = { name, icon, text, ...eff, accent: accent || {} }; }, mods = x => ({ mods: x }), aura = x => ({ aura: x }), ons = (...l) => ({ on: l });
  // Fighter
  m('openarms', 'Open Arms', 'shield:gold', 'While taunting, heal 2% Max HP per second.', ons(on('tick', heal('self', 2, { pow: 'hp' }), { every: 1, if: 'taunting' })), { iron: 'gold' });
  m('deepkeep', 'Deep Keep', 'heart:iron', 'Gain Power equal to 10% of your Max HP.', mods({ hpPow: 10 }), { rust: 'indigo' });
  m('edgeofdeath', 'Edge of Death', 'skull:blood', 'Once per combat, survive lethal damage with 40% HP and gain +60% Attack Speed for the rest of combat.', { mods: { cheat: 40 }, on: [on('cheat', buff('self', 'as', 60, 99))] }, { ash: 'hair2', bone: 'coal' });
  m('redfeast', 'Red Feast', 'fang', 'Lifesteal is tripled below 50% HP.', mods({ leechLow: 200 }), { ash: 'blood', iron: 'rust' });
  m('aftershock', 'Aftershock', 'wave:gold', 'On stun: deal 60% Power damage to all enemies (max 2 per second).', ons(on('stun', hit('all', 60), { cd: .5 })), { gold: 'cyan' });
  m('silence', 'Long Silence', 'bell:dark', 'Your stuns last 50% longer and add 2s to the target\'s cooldowns.', { mods: { stunP: 50 }, on: [on('stun', { do: 'delay', to: 'tgt', t: 2 })] }, { gold: 'iron' });
  m('thousandcuts', 'Thousand Cuts', 'sword:cyan', 'Attacks hit twice. The second hit deals 35% damage.', ons(on('hit', hit('tgt', 35))), { rust: 'cyan' });
  m('firstform', 'First Form', 'star', 'On crit: reduce cooldowns by 1s.', ons(on('crit', cdr(1))), { rust: 'gold' });
  m('crownofthorns', 'Crown of Thorns', 'crown:moss', 'Your Thorns also hit another random enemy.', ons(on('hurt', hit('others', 100, { max: 1, pow: 'thorns', col: 'moss' }), { only: 'attack' })), { moss: 'venom', rust: 'gold' });
  m('deepbramble', 'Deep Bramble', 'thorn:blood', 'When hit: heal for 25% of your Thorns.', ons(on('hurt', heal('self', 25, { pow: 'thorns' }))), { moss: 'blood' });
  m('grandmarch', 'Grand March', 'banner:gold', 'Every 4s, all allies gain +2% Power (max 10 stacks).', ons(on('tick', buff('allies', 'powerP', 2, 99, { max: 10 }), { every: 4 })), { blood: 'gold' });
  m('honourguard', 'Honour Guard', 'banner:blood', 'On cast: the strongest ally attacks instantly.', ons(on('cast', order('strongally'))), { blood: 'indigo' });
  m('naked', 'Nothing Left', 'armour:rust', 'Enemies at max Sunder take 30% more damage.', aura({ vsNaked: 30 }), { rust: 'blood' });
  m('scrapplate', 'Scrap Plate', 'armour:gold', 'Gain Power equal to 40% of your Armor.', mods({ armPow: 40 }), { rust: 'gold' });
  // Mage
  m('wildfire', 'Wildfire', 'flames', 'When a burning enemy dies, apply 6 Burn to all other enemies.', ons(on('burndown', ap('burn', 6, 'all'))), { coal: 'blood', rust: 'gold' });
  m('whiteheat', 'White Heat', 'flame:cyan', 'Burns can crit at your full Crit Chance.', mods({ dotCrit: 100 }), { fire: 'cyan', rust: 'indigo' });
  m('deepwinter', 'Deep Winter', 'snow:cyan', 'On freeze: apply 3 Chill to all other enemies.', ons(on('freeze', ap('chill', 3, 'all'))), { indigo: 'dark', ice: 'hair2' });
  m('glacier', 'Glacier', 'gem:ice', 'Your first hit on a frozen enemy deals triple damage and ends the freeze.', mods({ iceBreak: 200 }), { indigo: 'ice' });
  m('stormofblades', 'Storm of Blades', 'sword:cyan', 'On cast: make 2 attacks instantly.', ons(on('cast', order('self', 100, { n: 2 }))), { indigo: 'arcane' });
  m('livingrune', 'Living Rune', 'shield:gold:arcane', 'Gain Power equal to 5% of your current shield.', mods({ shieldPow: 5 }), { indigo: 'gold' });
  m('legion', 'Legion', 'skull:bone', '+2 max of each summon, but they have 25% less stats.', mods({ extraSummon: 2, summonP: -25 }), { dark: 'blood', ash: 'bone' });
  m('bonegiant', 'Bone Giant', 'bone:gold', 'Max 1 of each summon, with 3 times the stats.', mods({ oneSummon: 1, summonP: 200 }), { dark: 'linen', bone: 'hair2' });
  m('nova', 'Nova', 'sun:arcane', 'Spending 6 or more Charges also deals 200% Power damage to all enemies.', ons(on('spend6', hit('all', 200, { el: 'arcane' }))), { indigo: 'plum' });
  m('heldbreath', 'Held Breath', 'hourglass:arcane', 'Held Charges give double damage.', mods({ chargeDouble: 1 }), { indigo: 'dark' });
  m('endlessarc', 'Endless Arc', 'spiral:cyan', 'On crit: strike 3 random enemies for 50% Power damage (0.3s cooldown).', ons(on('crit', hit('random', 50, { times: 3, el: 'shock' }), { cd: .3 })), { indigo: 'cyan' });
  m('grounding', 'Grounding', 'bolt:gold', 'Shock damage stuns for 0.3s.', mods({ shockStun: .3 }), { indigo: 'gold' });
  m('secondhand', 'Second Hand', 'hourglass:gold', 'Every 10s, all allies attack instantly.', ons(on('tick', order('allies'), { every: 10 })), { plum: 'gold' });
  m('borrowedtime', 'Borrowed Time', 'spiral:gold', 'Every ally\'s abilities have a 10% chance to cast twice.', aura({ echo: 10 }), { plum: 'indigo' });
  // Assassin
  m('neverthere', 'Never There', 'wing:cyan', 'Dodge cap raised to 75%.', mods({ dodgeCap: 15, dodge: 10 }), { cyan: 'gold', indigo: 'eel' });
  m('mirrorstep', 'Mirror Step', 'mask:cyan', 'Every 5th dodge summons a mirror image with 60% of your stats.', ons(on('dodge', summon('image', 60, 2), { nth: 5 })), { cyan: 'bone', indigo: 'plum' });
  m('onecut', 'One Cut', 'moon:cyan', 'Your first hit on each enemy always crits for +50% damage.', mods({ firstCut: 50 }), { indigo: 'coal' });
  m('shatterpoint', 'Shatterpoint', 'shard:arcane', 'Crit Chance above 50% is converted to Crit Damage at a 2:1 rate.', mods({ critOver: 2 }), { indigo: 'plum' });
  m('epidemic', 'Epidemic', 'skull:venom', 'When a poisoned enemy dies, its Poison spreads to all other enemies.', ons(on('poisondown', ap('inherit', 1, 'all'))), { dark: 'moss', bone: 'venom' });
  m('slowrot', 'Slow Rot', 'vial:moss', 'Poisoned enemies deal 0.6% less damage per stack (max 30%).', mods({ poisonWeak: .6 }), { venom: 'arcane' });
  m('hemorrhage', 'Haemorrhage', 'drop:rust', 'At 10 Bleed, detonate it for its full damage.', mods({ bleedBurst: 10 }), { blood: 'rust' });
  m('bloodmoon', 'Blood Moon', 'moon:blood', '+2% Attack Speed for each Bleed stack on enemies (max 50%).', mods({ bleedAs: 2 }), { blood: 'indigo' });
  m('threeofme', 'Three of Me', 'mask:arcane', '+2 max shadows.', mods({ extraSummon: 2 }), { dark: 'indigo' });
  m('onebody', 'One Body', 'person:dark', 'On cast: your shadows attack instantly for 80% damage.', ons(on('cast', order('summons', 80))), { dark: 'plum' });
  m('earlyending', 'Early Ending', 'skull:dark', 'Execute enemies below 12% HP (bosses: 4%).', mods({ cull: 12 }), { dark: 'blood' });
  m('heavyaxe', 'Heavy Axe', 'axe:iron', 'Overkill damage hits the next lowest-HP enemy.', mods({ overkill: 100 }), { dark: 'rust' });
  m('clusterbomb', 'Cluster Bomb', 'ember:gold', 'Your AoE abilities hit again after 1s for 40% damage.', mods({ cluster: 40 }), { rust: 'gold' });
  m('longfuse', 'Long Fuse', 'hourglass:fire', '+25% damage to Weakened enemies.', mods({ vsWeak: 25 }), { rust: 'cyan' });
  // Archer
  m('blackensky', 'Blacken the Sky', 'arrows:dark', 'Attacks also hit all other enemies for 40% damage.', { text: 'Attacks also hit all other enemies for 40% damage.', mods: { splash: 40 } }, { rust: 'dark' });
  m('narrowrain', 'Narrow Rain', 'arrows:gold', 'Your random-target abilities all hit the same enemy.', mods({ narrow: 15 }), { rust: 'gold' });
  m('fullspool', 'Full Spool', 'spiral:iron', 'Spool Up max stacks raised to 20.', mods({ spoolMax: 10 }), { leather: 'iron' });
  m('longneedle', 'Long Needle', 'spear:cyan', 'Attacks ignore 60% of Armor and Magic Resist.', mods({ pierce: 60 }), { leather: 'indigo' });
  m('alpha', 'Alpha', 'crown:bone', '+50% beast stats. Your beast Taunts for 3s when it spawns.', { mods: { petP: 50 }, on: [on('summon', { do: 'taunt', t: 3, to: 'tgt' }, { only: 'pet' })] }, { ash: 'dark' });
  m('shareheart', 'Shared Heart', 'heart:moss', '30% of the damage you take is redirected to your beast.', mods({ petGuard: 30 }), { ash: 'moss' });
  m('siegegun', 'Siege Gun', 'cannon:gold', '+90% Attack Damage, -10% Attack Speed.', mods({ atkX: 90, asX: -10 }), { leather: 'gold' });
  m('hotbarrel', 'Hot Barrel', 'cannon:fire', 'Attacks apply 3 Burn to all enemies.', ons(on('hit', ap('burn', 3, 'all'))), { leather: 'rust' });
  m('minefield', 'Minefield', 'web:gold', 'Trap abilities set 1 extra trap.', mods({ extraTrap: 1 }), { moss: 'dark' });
  m('masterpiece', 'Masterpiece', 'claw:gold', 'Traps always crit.', mods({ trapCrit: 100 }), { moss: 'gold' });
  m('manymarks', 'Many Marks', 'target:gold', 'Your Marks apply to all enemies, but last half as long.', mods({ markAll: 1 }), { rust: 'gold' });
  m('deathwarrant', 'Death Warrant', 'scroll:bone:cyan', 'Your hits on Marked enemies always crit and refresh the Mark.', mods({ markCrit: 100 }), { rust: 'dark' });
  m('allatonce', 'All at Once', 'gem:gold', 'Your runes apply Burn, Chill and Shock together. -30% Attack Speed.', mods({ allRunes: 1, asX: -30 }), { indigo: 'plum' });
  m('chainrunes', 'Chain Runes', 'chain:gold', 'Reactions you set off also hit all other enemies for 125% Power.', ons(on('react', hit('others', 125, { el: 'arcane' }))), { indigo: 'rust' });
  // Healer
  m('greatlamp', 'The Great Lamp', 'sun:gold', 'Your heals also heal all other allies for 30% of the amount.', mods({ healSplash: 30 }), { linen: 'gold', iron: 'bone' });
  m('twinflame', 'Twin Flame', 'candle:gold', 'Allies you heal gain +15% Power for 4s.', ons(on('healed', buff('tgt', 'powerP', 15, 4))), { bone: 'plum' });
  m('thickshell', 'Thick Shell', 'shield:stone', '+25% shielding. Shield cap raised from 80% to 100% Max HP.', { text: '+35% shielding. Gain Power equal to 20% of your current shield.', mods: { shieldP: 35, shieldPow: 20 } }, { cyan: 'gold' });
  m('burstshell', 'Bursting Shell', 'sun:cyan', 'When your shield breaks, deal 90% Power damage to all enemies.', ons(on('shieldbreak', hit('all', 90, { el: 'holy' }))), { cyan: 'rust' });
  m('highnoon', 'High Noon', 'sun:fire', 'Every 3rd cast also deals 115% Power Holy damage to all enemies.', ons(on('cast', hit('all', 115, { el: 'holy' }), { nth: 3 })), { bone: 'gold' });
  m('judgement', 'Judgement', 'mace:gold', '+40% Holy damage to Marked or stunned enemies.', mods({ holyJudge: 40 }), { bone: 'iron' });
  m('totemcircle', 'Totem Circle', 'totem:gold', '+1 max of each totem.', mods({ extraTotem: 1 }), { moss: 'rust' });
  m('ancestor', 'Ancestor Totem', 'totem:arcane', 'Your totems absorb 25% of the damage allies take.', { text: 'Allies take 4% less damage for each totem in play.', mods: { totemDr: 4 } }, { moss: 'indigo' });
  m('fullbloom', 'Full Bloom', 'leaf:gold', 'When an ally reaches 8 Regrowth, consume it to heal them for 320% Power.', mods({ bloom: 320 }), { moss: 'venom' });
  m('strangleroot', 'Strangleroot', 'thorn:venom', 'Your Regrowth also damages a random enemy for the amount healed.', mods({ regrowHurt: 100 }), { moss: 'plum' });
  m('openheart', 'Open Heart', 'heart:blood', 'On spending HP: deal 110% Power damage to all enemies.', { text: 'On spending HP: deal 110% Power damage to all enemies.', on: [on('pay', hit('all', 110, { el: 'shadow' }))] }, { linen: 'blood' });
  m('bloodbond', 'Blood Bond', 'chain:blood', 'Your heals also heal you for 25% of the amount.', mods({ healSelf: 25 }), { linen: 'dark' });
  m('twicetold', 'Twice Told', 'eye:gold', 'Lethal damage saves can trigger twice per combat.', aura({ cheatTwice: 1 }), { plum: 'gold' });
  m('sharedfate', 'Shared Fate', 'chain:arcane', 'Your overhealing damages the highest-HP enemy.', mods({ overHurt: 100 }), { plum: 'cyan' });
  // tidy: some entries above carry a clearer final text in their effect
  M.twinflame.text = 'Allies you heal gain +15% Power for 4s.'; M.narrowrain.text = 'Your random-target hits all hit the same enemy and deal 40% more damage.'; M.narrowrain.mods = { narrow: 40 }; M.deathwarrant.text = 'Your hits on Marked enemies always crit.'; M.strangleroot.text = 'Your Regrowth also damages a random enemy for the amount healed.'; M.neverthere.text = '+10% Dodge. Dodge cap raised to 75%.'; M.sharedfate.text = 'Your overhealing damages the highest-HP enemy.'; M.silence.text = 'Your stuns last 50% longer and add 2s to the target\'s cooldowns.';
  Object.assign(HM.STATS, { stunP: { name: 'Stun length', icon: 'spiral:gold', pct: 1, help: 'Stuns last this much longer.' } });
  void [stun, taunt, shield, hide, burst, charge, trap, cleanse, knock];
})(globalThis.HM = globalThis.HM || {});
