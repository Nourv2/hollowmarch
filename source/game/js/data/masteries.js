/* MASTERIES (level 20): each subclass picks one of two. One clear rule each, always on.
   m(name, icon, text, effect, accent) - accent recolours parts of the outfit (paint ramps in js/paint.js). */
(function (HM) {
  'use strict';
  const { hit, ap, heal, shield, buff, stun, taunt, summon, cdr, order, hide, burst, charge, trap, cleanse, knock, on } = HM.FX, M = HM.MASTERIES = {};
  const m = (id, name, icon, text, eff, accent) => { M[id] = { name, icon, text, ...eff, accent: accent || {} }; }, mods = x => ({ mods: x }), aura = x => ({ aura: x }), ons = (...l) => ({ on: l });
  // Fighter
  m('openarms', 'Open Arms', 'shield:gold', 'While taunting, this hero heals 2% of health every second.', ons(on('tick', heal('self', 2, { pow: 'hp' }), { every: 1, if: 'taunting' })), { iron: 'gold' });
  m('deepkeep', 'Deep Keep', 'heart:iron', '10% of maximum health is added to Power.', mods({ hpPow: 10 }), { rust: 'indigo' });
  m('edgeofdeath', 'Edge of Death', 'skull:blood', 'Survives one killing blow with 40% health, then attacks 60% faster for the fight.', { mods: { cheat: 40 }, on: [on('cheat', buff('self', 'as', 60, 99))] }, { ash: 'hair2', bone: 'coal' });
  m('redfeast', 'Red Feast', 'fang', 'Leech works three times as well while under half health.', mods({ leechLow: 200 }), { ash: 'blood', iron: 'rust' });
  m('aftershock', 'Aftershock', 'wave:gold', 'Stunning also hits all enemies for 60% Power, at most twice a second.', ons(on('stun', hit('all', 60), { cd: .5 })), { gold: 'cyan' });
  m('silence', 'Long Silence', 'bell:dark', 'Stuns last 50% longer, and stunned enemies lose 2s of cooldown progress.', { mods: { stunP: 50 }, on: [on('stun', { do: 'delay', to: 'tgt', t: 2 })] }, { gold: 'iron' });
  m('thousandcuts', 'Thousand Cuts', 'sword:cyan', 'Every attack strikes twice; the second blow deals 45%.', ons(on('hit', hit('tgt', 45))), { rust: 'cyan' });
  m('firstform', 'First Form', 'star', 'Crits make this hero\'s abilities recharge 1s sooner.', ons(on('crit', cdr(1))), { rust: 'gold' });
  m('crownofthorns', 'Crown of Thorns', 'crown:moss', 'Thorns also hit another random enemy in full.', ons(on('hurt', hit('others', 100, { max: 1, pow: 'thorns', col: 'moss' }), { only: 'attack' })), { moss: 'venom', rust: 'gold' });
  m('deepbramble', 'Deep Bramble', 'thorn:blood', 'Each time it is hurt this hero heals for 25% of thorns.', ons(on('hurt', heal('self', 25, { pow: 'thorns' }))), { moss: 'blood' });
  m('grandmarch', 'Grand March', 'banner:gold', 'The party gains +2% Power every 4s, up to 10 times.', ons(on('tick', buff('allies', 'powerP', 2, 99, { max: 10 }), { every: 4 })), { blood: 'gold' });
  m('honourguard', 'Honour Guard', 'banner:blood', 'Whenever this hero casts, the strongest ally attacks at once.', ons(on('cast', order('strongally'))), { blood: 'indigo' });
  m('naked', 'Nothing Left', 'armour:rust', 'Fully sundered enemies take 30% more damage from everyone.', aura({ vsNaked: 30 }), { rust: 'blood' });
  m('scrapplate', 'Scrap Plate', 'armour:gold', '40% of armour is added to Power.', mods({ armPow: 40 }), { rust: 'gold' });
  // Mage
  m('wildfire', 'Wildfire', 'flames', 'When a burning enemy falls, 6 Burn spreads to all others.', ons(on('burndown', ap('burn', 6, 'all'))), { coal: 'blood', rust: 'gold' });
  m('whiteheat', 'White Heat', 'flame:cyan', 'Burns can crit at your full crit chance.', mods({ dotCrit: 100 }), { fire: 'cyan', rust: 'indigo' });
  m('deepwinter', 'Deep Winter', 'snow:cyan', 'When you freeze an enemy, all others gain 3 Chill.', ons(on('freeze', ap('chill', 3, 'all'))), { indigo: 'dark', ice: 'hair2' });
  m('glacier', 'Glacier', 'gem:ice', 'Your first hit on a frozen enemy deals triple damage and breaks the ice.', mods({ iceBreak: 200 }), { indigo: 'ice' });
  m('stormofblades', 'Storm of Blades', 'sword:cyan', 'Casting an ability makes two attacks at once.', ons(on('cast', order('self', 100, { n: 2 }))), { indigo: 'arcane' });
  m('livingrune', 'Living Rune', 'shield:gold:arcane', '20% of any shield on this hero is added to Power.', mods({ shieldPow: 20 }), { indigo: 'gold' });
  m('legion', 'Legion', 'skull:bone', 'Two more of each summon may stand, but each is 25% weaker.', mods({ extraSummon: 2, summonP: -25 }), { dark: 'blood', ash: 'bone' });
  m('bonegiant', 'Bone Giant', 'bone:gold', 'Only one of each summon may stand, twice as strong.', mods({ oneSummon: 1, summonP: 100 }), { dark: 'linen', bone: 'hair2' });
  m('nova', 'Nova', 'sun:arcane', 'Spending 6 or more Charges also hits everyone for 200% Power.', ons(on('spend6', hit('all', 200, { el: 'arcane' }))), { indigo: 'plum' });
  m('heldbreath', 'Held Breath', 'hourglass:arcane', 'Charges are worth twice as much while held.', mods({ chargeDouble: 1 }), { indigo: 'dark' });
  m('endlessarc', 'Endless Arc', 'spiral:cyan', 'Crits strike three random enemies with lightning for 50% Power, 0.3s apart.', ons(on('crit', hit('random', 50, { times: 3, el: 'shock' }), { cd: .3 })), { indigo: 'cyan' });
  m('grounding', 'Grounding', 'bolt:gold', 'Shock sparks stun for 0.3s.', mods({ shockStun: .3 }), { indigo: 'gold' });
  m('secondhand', 'Second Hand', 'hourglass:gold', 'Every 10s the party attacks at once.', ons(on('tick', order('allies'), { every: 10 })), { plum: 'gold' });
  m('borrowedtime', 'Borrowed Time', 'spiral:gold', 'Every ally\'s abilities have a 15% chance to happen twice.', aura({ echo: 15 }), { plum: 'indigo' });
  // Assassin
  m('neverthere', 'Never There', 'wing:cyan', 'Dodge can reach 75%.', mods({ dodgeCap: 15, dodge: 10 }), { cyan: 'gold', indigo: 'eel' });
  m('mirrorstep', 'Mirror Step', 'mask:cyan', 'Every 5th dodge calls a mirror image at 60% strength.', ons(on('dodge', summon('image', 60, 2), { nth: 5 })), { cyan: 'bone', indigo: 'plum' });
  m('onecut', 'One Cut', 'moon:cyan', 'The first hit on each enemy always crits for +50% damage.', mods({ firstCut: 50 }), { indigo: 'coal' });
  m('shatterpoint', 'Shatterpoint', 'shard:arcane', 'Crit chance above 50% becomes twice as much crit damage.', mods({ critOver: 2 }), { indigo: 'plum' });
  m('epidemic', 'Epidemic', 'skull:venom', 'When a poisoned enemy falls, its Poison passes to all others.', ons(on('poisondown', ap('inherit', 1, 'all'))), { dark: 'moss', bone: 'venom' });
  m('slowrot', 'Slow Rot', 'vial:moss', 'Poison also lowers the enemy\'s damage, 1% per stack, up to 30%.', mods({ poisonWeak: 1 }), { venom: 'arcane' });
  m('hemorrhage', 'Haemorrhage', 'drop:rust', 'At 10 Bleed, all of it bursts for its full damage at once.', mods({ bleedBurst: 10 }), { blood: 'rust' });
  m('bloodmoon', 'Blood Moon', 'moon:blood', 'Attack speed rises by 2% for each Bleed stack on all enemies, up to 50%.', mods({ bleedAs: 2 }), { blood: 'indigo' });
  m('threeofme', 'Three of Me', 'mask:arcane', 'Two more shadows may stand at once.', mods({ extraSummon: 2 }), { dark: 'indigo' });
  m('onebody', 'One Body', 'person:dark', 'Whenever this hero casts, every shadow attacks at once for 80% damage.', ons(on('cast', order('summons', 80))), { dark: 'plum' });
  m('earlyending', 'Early Ending', 'skull:dark', 'Enemies you hit under 12% health die at once (bosses under 4%).', mods({ cull: 12 }), { dark: 'blood' });
  m('heavyaxe', 'Heavy Axe', 'axe:iron', 'Damage past what a kill needs hits the next weakest enemy.', mods({ overkill: 100 }), { dark: 'rust' });
  m('clusterbomb', 'Cluster Bomb', 'ember:gold', 'Your abilities that hit everyone hit again 1s later for 40%.', mods({ cluster: 40 }), { rust: 'gold' });
  m('longfuse', 'Long Fuse', 'hourglass:fire', 'Weakened enemies take 25% more damage from you.', mods({ vsWeak: 25 }), { rust: 'cyan' });
  // Archer
  m('blackensky', 'Blacken the Sky', 'arrows:dark', 'Attacks hit every enemy for 40% more arrows of damage.', { text: 'Attacks also hit every other enemy for 40%.', mods: { splash: 40 } }, { rust: 'dark' });
  m('narrowrain', 'Narrow Rain', 'arrows:gold', 'Abilities that hit random enemies all hit the same one.', mods({ narrow: 15 }), { rust: 'gold' });
  m('fullspool', 'Full Spool', 'spiral:iron', 'Spool Up can stack 20 times.', mods({ spoolMax: 10 }), { leather: 'iron' });
  m('longneedle', 'Long Needle', 'spear:cyan', 'Attacks ignore 60% of armour and ward.', mods({ pierce: 60 }), { leather: 'indigo' });
  m('alpha', 'Alpha', 'crown:bone', 'Your beast is half again as strong, and taunts for 3s when it arrives.', { mods: { petP: 50 }, on: [on('summon', { do: 'taunt', t: 3, to: 'tgt' }, { only: 'pet' })] }, { ash: 'dark' });
  m('shareheart', 'Shared Heart', 'heart:moss', 'Half the damage you would take goes to your beast while it stands.', mods({ petGuard: 50 }), { ash: 'moss' });
  m('siegegun', 'Siege Gun', 'cannon:gold', 'Attacks deal 60% more damage but come 20% slower.', mods({ atkX: 60, asX: -20 }), { leather: 'gold' });
  m('hotbarrel', 'Hot Barrel', 'cannon:fire', 'Attacks apply 3 Burn to everyone.', ons(on('hit', ap('burn', 3, 'all'))), { leather: 'rust' });
  m('minefield', 'Minefield', 'web:gold', 'Every trap ability sets one more trap.', mods({ extraTrap: 1 }), { moss: 'dark' });
  m('masterpiece', 'Masterpiece', 'claw:gold', 'Traps always crit.', mods({ trapCrit: 100 }), { moss: 'gold' });
  m('manymarks', 'Many Marks', 'target:gold', 'Marks you place also land on every other enemy.', mods({ markAll: 1 }), { rust: 'gold' });
  m('deathwarrant', 'Death Warrant', 'scroll:bone:cyan', 'Your hits on marked enemies make the mark last, and always crit.', mods({ markCrit: 100 }), { rust: 'dark' });
  m('allatonce', 'All at Once', 'gem:gold', 'Your runes apply all three elements at once.', mods({ allRunes: 1 }), { indigo: 'plum' });
  m('chainrunes', 'Chain Runes', 'chain:gold', 'Reactions you set off also hit everyone else for 80% Power.', ons(on('react', hit('others', 80, { el: 'arcane' }))), { indigo: 'rust' });
  // Healer
  m('greatlamp', 'The Great Lamp', 'sun:gold', 'Every heal also heals the rest of the party for 30% of it.', mods({ healSplash: 30 }), { linen: 'gold', iron: 'bone' });
  m('twinflame', 'Twin Flame', 'candle:gold', 'Your healing of an ally gives them +15% Power for 4s.', ons(on('healed', buff('tgt', 'powerP', 15, 4))), { bone: 'plum' });
  m('thickshell', 'Thick Shell', 'shield:stone', 'Shields may reach full health instead of 80%, and are 25% larger.', { text: 'Shields you give are 35% larger.', mods: { shieldP: 35 } }, { cyan: 'gold' });
  m('burstshell', 'Bursting Shell', 'sun:cyan', 'When a shield you gave breaks, it hits all enemies for 90% Power.', ons(on('shieldbreak', hit('all', 90, { el: 'holy' }))), { cyan: 'rust' });
  m('highnoon', 'High Noon', 'sun:fire', 'Every 3rd cast also deals 130% Power to all as holy damage.', ons(on('cast', hit('all', 130, { el: 'holy' }), { nth: 3 })), { bone: 'gold' });
  m('judgement', 'Judgement', 'mace:gold', 'Holy hits deal 40% more to marked or stunned enemies.', mods({ holyJudge: 40 }), { bone: 'iron' });
  m('totemcircle', 'Totem Circle', 'totem:gold', 'One more of each totem may stand.', mods({ extraTotem: 1 }), { moss: 'rust' });
  m('ancestor', 'Ancestor Totem', 'totem:arcane', 'Your totems share 25% of damage the party takes.', { text: 'The party takes 4% less damage for each standing totem.', mods: { totemDr: 4 } }, { moss: 'indigo' });
  m('fullbloom', 'Full Bloom', 'leaf:gold', 'At 8 Regrowth, an ally is healed for 200% Power at once.', mods({ bloom: 200 }), { moss: 'venom' });
  m('strangleroot', 'Strangleroot', 'thorn:venom', 'While your Regrowth heals an ally, a random enemy takes as much damage.', mods({ regrowHurt: 100 }), { moss: 'plum' });
  m('openheart', 'Open Heart', 'heart:blood', 'Paying health deals 12 times as much to all enemies, as a share of Power.', { text: 'Each time you pay health, all enemies take 110% Power.', on: [on('pay', hit('all', 110, { el: 'shadow' }))] }, { linen: 'blood' });
  m('bloodbond', 'Blood Bond', 'chain:blood', 'A quarter of the healing your spells do also heals you.', mods({ healSelf: 25 }), { linen: 'dark' });
  m('twicetold', 'Twice Told', 'eye:gold', 'Second breaths can happen twice per fight.', aura({ cheatTwice: 1 }), { plum: 'gold' });
  m('sharedfate', 'Shared Fate', 'chain:arcane', 'Whenever an ally is healed above full, the strongest enemy takes that much.', mods({ overHurt: 100 }), { plum: 'cyan' });
  // tidy: some entries above carry a clearer final text in their effect
  M.twinflame.text = 'Allies you heal gain +15% Power for 4s.'; M.narrowrain.text = 'Your random hits all strike one enemy, for 15% more.'; M.narrowrain.mods = { narrow: 15 }; M.deathwarrant.text = 'Your hits on marked enemies always crit.'; M.strangleroot.text = 'Your Regrowth also deals its healing as damage to a random enemy.'; M.neverthere.text = '+10% dodge, and dodge can reach 75%.'; M.sharedfate.text = 'Your wasted healing hits the strongest enemy instead.'; M.silence.text = 'Your stuns last 50% longer and delay the enemy\'s abilities by 2s.';
  Object.assign(HM.STATS, { stunP: { name: 'Stun length', icon: 'spiral:gold', pct: 1, help: 'Stuns last this much longer.' } });
  void [stun, taunt, shield, hide, burst, charge, trap, cleanse, knock];
})(globalThis.HM = globalThis.HM || {});
