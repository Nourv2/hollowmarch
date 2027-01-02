/* Classes (chosen at the start), subclasses (level 10) and masteries (level 20).
   base = level 1 stats, grow = per level, wpn = weapon families the class may use. */
(function (HM) {
  'use strict';
  /* What is unlocked before anything is bought in the tree. Everything else is opened by tree nodes. */
  HM.START_UNLOCKS = { subs: ['gatewarden', 'bloodreaver', 'cinderwright', 'rimecaller', 'veilstep', 'nightglass', 'rainmaker', 'needler', 'lampwarden', 'shellbinder'] };
  HM.CLASSES = {
    fighter: { name: 'Fighter', look: 'fighter', icon: 'shield', color: '#c0603c', dtype: 'phys', melee: 1, wpn: ['sword', 'axe', 'mace', 'shield'], row: ['widearc', 'ironhide', 'bellow', 'grit', 'seasoned'], blurb: 'Melee tank. Holds the front row.',
      base: { hp: 185, power: 13, arm: 22, ward: 10, as: .72, crit: 5, dodge: 2 }, grow: { hp: 25, power: 1.55, arm: 2.2, ward: 1.1 }, subs: ['gatewarden', 'bloodreaver', 'bellbreaker', 'swordhand', 'briarguard', 'bannerlord', 'rustbreaker'] },
    mage: { name: 'Mage', look: 'mystic', icon: 'staff', color: '#7c8fe8', dtype: 'magic', melee: 0, wpn: ['staff', 'orb'], row: ['hollowbolt', 'attunement', 'paleward', 'overcast', 'warmedup'], blurb: 'Ranged AoE spellcaster.',
      base: { hp: 119, power: 17.5, arm: 7, ward: 18, as: .72, crit: 6, dodge: 3 }, grow: { hp: 15, power: 2.65, arm: 1, ward: 1.9 }, subs: ['cinderwright', 'rimecaller', 'runeblade', 'gravecaller', 'starkeeper', 'skyrender', 'hourwright'] },
    assassin: { name: 'Assassin', look: 'rogue', icon: 'daggers', color: '#7fae5a', dtype: 'phys', melee: 1, wpn: ['dagger', 'claw', 'sword'], row: ['twincut', 'keenedge', 'slipaway', 'ambush', 'getaway'], blurb: 'Melee burst damage. Very squishy.',
      base: { hp: 150, power: 16, arm: 10, ward: 11, as: 1.05, crit: 12, dodge: 12 }, grow: { hp: 20, power: 2.35, arm: 1.5, ward: 1.4 }, subs: ['veilstep', 'nightglass', 'mirewright', 'bloodletter', 'gloamtwin', 'headsman', 'powderhand'] },
    archer: { name: 'Archer', look: 'archer', icon: 'bow', color: '#d9a24a', dtype: 'phys', melee: 0, wpn: ['bow', 'crossbow', 'cannon'], row: ['quickshot', 'steadyhand', 'fletching', 'longsight', 'blazon'], blurb: 'Ranged single-target DPS.',
      base: { hp: 148, power: 17, arm: 12, ward: 12, as: .95, crit: 10, dodge: 6 }, grow: { hp: 16, power: 2.1, arm: 1.1, ward: 1.1 }, subs: ['rainmaker', 'needler', 'wildkeeper', 'moorgunner', 'snarewright', 'longeye', 'runeshot'] },
    healer: { name: 'Healer', look: 'healer', icon: 'plus', color: '#8fd0a0', dtype: 'magic', el: 'holy', melee: 0, wpn: ['censer', 'totemrod', 'staff'], row: ['mend', 'smallhymn', 'cleanhands', 'chastise', 'comfort'], blurb: 'Heals and shields the party.',
      base: { hp: 116, power: 13, arm: 8, ward: 15, as: .68, crit: 5, dodge: 3 }, grow: { hp: 16, power: 2.1, arm: 1.2, ward: 1.7 }, subs: ['lampwarden', 'shellbinder', 'dawnbringer', 'stonespeaker', 'greenhand', 'veinpriest', 'fateseer'] },
  };
  const s = (cls, name, icon, blurb, tags, row, paths, o) => ({ cls, name, icon, blurb, tags, row, paths, ...o });
  // mods/rule: something every hero of that subclass has, always stated in plain words.
  HM.SUBS = {
    gatewarden: s('fighter', 'Gatewarden', 'banner', 'Pure tank. Taunts and shields.', ['Taunt', 'Shield'], ['holdthegate', 'wallofiron', 'standfirm', 'lastgate'], ['openarms', 'deepkeep']),
    bloodreaver: s('fighter', 'Bloodreaver', 'axe:blood', 'Berserker. Deals more damage at low HP.', ['Leech', 'Bleed'], ['redthirst', 'fury', 'rend', 'bloodprice'], ['edgeofdeath', 'redfeast']),
    bellbreaker: s('fighter', 'Bellbreaker', 'bell', 'Crowd control. Stuns, slows and interrupts.', ['Stun', 'Chill'], ['knell', 'lowtoll', 'shove', 'ringing'], ['aftershock', 'silence']),
    swordhand: s('fighter', 'Swordhand', 'sword', 'Weapon master. Crits and counterattacks.', ['Attack', 'Crit'], ['measuredcut', 'turnedblade', 'changingguard', 'cleanform'], ['thousandcuts', 'firstform'], { mods: { armP: 40, hpP: 20, threat: 60 }, rule: '+40% Armor, +20% Max HP and +60% Threat.' }),
    briarguard: s('fighter', 'Briarguard', 'thorn', 'Thorns tank. Reflects damage to attackers.', ['Reflect', 'Bleed'], ['bramblemail', 'rootstand', 'spite', 'hooked'], ['crownofthorns', 'deepbramble']),
    bannerlord: s('fighter', 'Bannerlord', 'banner:blood', 'Support fighter. Buffs the whole party.', ['Aura', 'Attack'], ['redbanner', 'drumbeat', 'rally', 'ironbanner'], ['grandmarch', 'honourguard'], { mods: { powerP: 30 }, rule: '+30% Power.' }),
    rustbreaker: s('fighter', 'Rustbreaker', 'armour:rust', 'Armor shredder. Stacks Sunder on enemies.', ['Sunder'], ['cracker', 'canopener', 'scrapper', 'rustcloud'], ['naked', 'scrapplate']),
    cinderwright: s('mage', 'Cinderwright', 'flame', 'Fire mage. Stacks Burn and detonates it.', ['Burn'], ['kindling', 'ashstorm', 'searing', 'combust'], ['wildfire', 'whiteheat']),
    rimecaller: s('mage', 'Rimecaller', 'snow', 'Frost mage. Chills, freezes and shatters.', ['Chill'], ['hoarfrost', 'icelance', 'shatterglass', 'coldsnap'], ['deepwinter', 'glacier']),
    runeblade: s('mage', 'Runeblade', 'sword:cyan:arcane', 'Spellblade. Melee attacks that deal Magic damage.', ['Attack', 'Spell'], ['edgecraft', 'spellstep', 'bladeward', 'mirrorsteel'], ['stormofblades', 'livingrune'], { melee: 1, mods: { arm: 15, hpP: 50 }, rule: 'Fights in melee. +15 Armor and +50% Max HP.' }),
    gravecaller: s('mage', 'Gravecaller', 'skull:bone:arcane', 'Necromancer. Raises dead enemies as skeletons.', ['Summon'], ['graverise', 'bonecall', 'gravedirt', 'soulreap'], ['legion', 'bonegiant']),
    starkeeper: s('mage', 'Starkeeper', 'star:arcane', 'Arcane mage. Builds Charges, then unloads them.', ['Charge', 'Spell'], ['gather', 'unload', 'deepwell', 'overflowing'], ['nova', 'heldbreath']),
    skyrender: s('mage', 'Skyrender', 'bolt', 'Storm mage. Chain lightning and Shock.', ['Shock'], ['arclight', 'static', 'thunderhead', 'conductor'], ['endlessarc', 'grounding']),
    hourwright: s('mage', 'Hourwright', 'hourglass', 'Time mage. Hastes allies and slows enemies.', ['Haste', 'Aura'], ['quicken', 'drag', 'rewind', 'stoppedclock'], ['secondhand', 'borrowedtime']),
    veilstep: s('assassin', 'Veilstep', 'mask', 'Dodge assassin. Every hit makes him harder to hit, every dodge makes him faster.', ['Dodge', 'Attack'], ['riposte', 'windveil', 'flicker', 'glassdance'], ['neverthere', 'mirrorstep']),
    nightglass: s('assassin', 'Nightglass', 'moon:arcane', 'Crit assassin. Single-target burst.', ['Crit'], ['coldread', 'glasscut', 'razorline', 'patience'], ['onecut', 'shatterpoint']),
    mirewright: s('assassin', 'Mirewright', 'vial', 'Poison assassin. Stacks damage over time.', ['Poison'], ['tainted', 'fenbomb', 'fester', 'rupture'], ['epidemic', 'slowrot']),
    bloodletter: s('assassin', 'Bloodletter', 'drop', 'Bleed assassin with Lifesteal.', ['Bleed', 'Leech'], ['openveins', 'drinkdeep', 'redstrike', 'scentofblood'], ['hemorrhage', 'bloodmoon']),
    gloamtwin: s('assassin', 'Gloamtwin', 'mask:dark:arcane', 'Summoner assassin. Fights with shadow clones.', ['Summon', 'Attack'], ['splitself', 'shade', 'longshadow', 'lastlight'], ['threeofme', 'onebody']),
    headsman: s('assassin', 'Headsman', 'axe:dark', 'Executioner. Snowballs off kills.', ['Finisher'], ['verdict', 'dropblade', 'nextplease', 'grimpace'], ['earlyending', 'heavyaxe']),
    powderhand: s('assassin', 'Powderhand', 'ember', 'Saboteur. AoE bombs and debuffs.', ['Burn', 'Weaken'], ['fusebomb', 'smokepot', 'tacks', 'volatile'], ['clusterbomb', 'longfuse']),
    rainmaker: s('archer', 'Rainmaker', 'arrows', 'AoE archer. Hits multiple targets.', ['Attack'], ['forkedshot', 'volley', 'thickquiver', 'arrowstorm'], ['blackensky', 'narrowrain']),
    needler: s('archer', 'Needler', 'spear', 'Tank buster. Attack Speed and %HP damage.', ['Attack', 'Sunder'], ['pinning', 'unravel', 'spoolup', 'burstfire'], ['fullspool', 'longneedle']),
    wildkeeper: s('archer', 'Wildkeeper', 'wolf', 'Beast tamer. Fights with a pet.', ['Summon'], ['companion', 'sic', 'packbond', 'wildcall'], ['alpha', 'shareheart'], { pet: 1, rule: 'Pick 1 of 6 beasts. Swap it at any campfire.' }),
    moorgunner: s('archer', 'Moorgunner', 'cannon', 'Artillery. Slow, massive hits.', ['Attack', 'Stun'], ['grapeshot', 'bigshell', 'heavyload', 'concussive'], ['siegegun', 'hotbarrel']),
    snarewright: s('archer', 'Snarewright', 'web', 'Trapper. Sets traps that punish attackers.', ['Trap'], ['jawtrap', 'frosttrap', 'sharperteeth', 'baited'], ['minefield', 'masterpiece']),
    longeye: s('archer', 'Longeye', 'target:cyan', 'Sniper. Marks targets for the party to focus.', ['Mark'], ['huntersmark', 'deadaim', 'calledshot', 'passiton'], ['manymarks', 'deathwarrant']),
    runeshot: s('archer', 'Runeshot', 'spark', 'Elemental archer. Triggers reactions.', ['Burn', 'Chill', 'Shock', 'Reaction'], ['turningrunes', 'runeburst', 'attunedshaft', 'quickrunes'], ['allatonce', 'chainrunes']),
    lampwarden: s('healer', 'Lampwarden', 'lantern', 'Pure healer. High single-target healing.', ['Heal'], ['kindle', 'steadyflame', 'brighterlamp', 'closecall'], ['greatlamp', 'twinflame']),
    shellbinder: s('healer', 'Shellbinder', 'shield:gold:cyan', 'Shield support.', ['Shield'], ['shellsong', 'hardshell', 'firstshell', 'sharpshell'], ['thickshell', 'burstshell']),
    dawnbringer: s('healer', 'Dawnbringer', 'sun', 'Offensive healer. Deals Holy damage.', ['Holy'], ['dawnlance', 'sunbrand', 'radiance', 'zeal'], ['highnoon', 'judgement']),
    stonespeaker: s('healer', 'Stonespeaker', 'totem', 'Totem shaman.', ['Totem'], ['embertotem', 'mendingtotem', 'wardtotem', 'deepcarving'], ['totemcircle', 'ancestor']),
    greenhand: s('healer', 'Greenhand', 'leaf', 'Druid. Healing over time.', ['Regrowth'], ['regrow', 'springrain', 'richsoil', 'barkskin'], ['fullbloom', 'strangleroot']),
    veinpriest: s('healer', 'Veinpriest', 'heart:blood', 'Blood healer. Spends HP to power up.', ['Heal', 'Bleed'], ['giveblood', 'tithe', 'crimsonpact', 'redtheft'], ['openheart', 'bloodbond']),
    fateseer: s('healer', 'Fateseer', 'eye:bone:arcane', 'Seer. Saves allies from lethal damage.', ['Aura', 'Heal'], ['foretold', 'clearsight', 'wardingomen', 'readpalm'], ['twicetold', 'sharedfate']),
  };
  HM.NAMES = ['Wren', 'Oda', 'Corvin', 'Maud', 'Tobit', 'Ysolde', 'Hask', 'Linnet', 'Bram', 'Sefa', 'Orrin', 'Nell', 'Garrick', 'Ilse', 'Pell', 'Marrow', 'Edda', 'Quill', 'Rook', 'Tamsin', 'Dunstan', 'Vesper', 'Alder', 'Hob', 'Isolt', 'Jory', 'Kest', 'Lorn', 'Mirin', 'Nock', 'Osric', 'Petra', 'Runa', 'Silas', 'Thessaly', 'Ulric', 'Wilmot', 'Yarrow', 'Anselm', 'Briony'];
})(globalThis.HM = globalThis.HM || {});
