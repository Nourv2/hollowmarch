/* Classes (chosen at the start), subclasses (level 10) and masteries (level 20).
   base = level 1 stats, grow = per level, wpn = weapon families the class may use. */
(function (HM) {
  'use strict';
  /* What is unlocked before anything is bought in the tree. Everything else is opened by tree nodes. */
  HM.START_UNLOCKS = { subs: ['gatewarden', 'bloodreaver', 'cinderwright', 'rimecaller', 'veilstep', 'nightglass', 'rainmaker', 'needler', 'lampwarden', 'shellbinder'] };
  HM.CLASSES = {
    fighter: { name: 'Fighter', look: 'fighter', icon: 'shield', color: '#c0603c', dtype: 'phys', melee: 1, wpn: ['sword', 'axe', 'mace', 'shield'], row: ['widearc', 'ironhide', 'bellow', 'grit', 'seasoned'], blurb: 'Stands in front and takes the blows.',
      base: { hp: 185, power: 14, arm: 22, ward: 10, as: .72, crit: 5, dodge: 2 }, grow: { hp: 25, power: 1.9, arm: 2.2, ward: 1.1 }, subs: ['gatewarden', 'bloodreaver', 'bellbreaker', 'swordhand', 'briarguard', 'bannerlord', 'rustbreaker'] },
    mage: { name: 'Mage', look: 'mystic', icon: 'staff', color: '#7c8fe8', dtype: 'magic', melee: 0, wpn: ['staff', 'orb'], row: ['hollowbolt', 'attunement', 'paleward', 'overcast', 'warmedup'], blurb: 'Big spells from the back row.',
      base: { hp: 119, power: 17.5, arm: 7, ward: 18, as: .72, crit: 6, dodge: 3 }, grow: { hp: 14, power: 2.45, arm: 1, ward: 1.9 }, subs: ['cinderwright', 'rimecaller', 'runeblade', 'gravecaller', 'starkeeper', 'skyrender', 'hourwright'] },
    assassin: { name: 'Assassin', look: 'rogue', icon: 'daggers', color: '#7fae5a', dtype: 'phys', melee: 1, wpn: ['dagger', 'claw', 'sword'], row: ['twincut', 'keenedge', 'slipaway', 'ambush', 'getaway'], blurb: 'Quick, sharp and easily broken.',
      base: { hp: 150, power: 16, arm: 10, ward: 11, as: 1.05, crit: 12, dodge: 12 }, grow: { hp: 16, power: 1.95, arm: 1.3, ward: 1.2 }, subs: ['veilstep', 'nightglass', 'mirewright', 'bloodletter', 'gloamtwin', 'headsman', 'powderhand'] },
    archer: { name: 'Archer', look: 'archer', icon: 'bow', color: '#d9a24a', dtype: 'phys', melee: 0, wpn: ['bow', 'crossbow', 'cannon'], row: ['quickshot', 'steadyhand', 'fletching', 'longsight', 'blazon'], blurb: 'Steady arrows from a safe distance.',
      base: { hp: 148, power: 17, arm: 12, ward: 12, as: .95, crit: 10, dodge: 6 }, grow: { hp: 16, power: 2.1, arm: 1.1, ward: 1.1 }, subs: ['rainmaker', 'needler', 'wildkeeper', 'moorgunner', 'snarewright', 'longeye', 'runeshot'] },
    healer: { name: 'Healer', look: 'healer', icon: 'plus', color: '#8fd0a0', dtype: 'magic', el: 'holy', melee: 0, wpn: ['censer', 'totemrod', 'staff'], row: ['mend', 'smallhymn', 'cleanhands', 'chastise', 'comfort'], blurb: 'Keeps the others standing.',
      base: { hp: 116, power: 13, arm: 8, ward: 15, as: .68, crit: 5, dodge: 3 }, grow: { hp: 16, power: 2.1, arm: 1.2, ward: 1.7 }, subs: ['lampwarden', 'shellbinder', 'dawnbringer', 'stonespeaker', 'greenhand', 'veinpriest', 'fateseer'] },
  };
  const s = (cls, name, icon, blurb, tags, row, paths, o) => ({ cls, name, icon, blurb, tags, row, paths, ...o });
  // mods/rule: something every hero of that subclass has, always stated in plain words.
  HM.SUBS = {
    gatewarden: s('fighter', 'Gatewarden', 'banner', 'Pure tank. Makes everyone hit him.', ['Taunt', 'Shield'], ['holdthegate', 'wallofiron', 'standfirm', 'lastgate'], ['openarms', 'deepkeep']),
    bloodreaver: s('fighter', 'Bloodreaver', 'axe:blood', 'Berserker. Hits harder as he bleeds.', ['Leech', 'Bleed'], ['redthirst', 'fury', 'rend', 'bloodprice'], ['edgeofdeath', 'redfeast']),
    bellbreaker: s('fighter', 'Bellbreaker', 'bell', 'Crowd control. Stuns, slows and shoves.', ['Stun', 'Chill'], ['knell', 'lowtoll', 'shove', 'ringing'], ['aftershock', 'silence']),
    swordhand: s('fighter', 'Swordhand', 'sword', 'Weapon master. Steady cuts and counters.', ['Attack', 'Crit'], ['measuredcut', 'turnedblade', 'changingguard', 'cleanform'], ['thousandcuts', 'firstform']),
    briarguard: s('fighter', 'Briarguard', 'thorn', 'Reflects every blow back in thorns.', ['Reflect', 'Bleed'], ['bramblemail', 'rootstand', 'spite', 'hooked'], ['crownofthorns', 'deepbramble']),
    bannerlord: s('fighter', 'Bannerlord', 'banner:blood', 'Warlord. Makes the whole party better.', ['Aura', 'Attack'], ['redbanner', 'drumbeat', 'rally', 'ironbanner'], ['grandmarch', 'honourguard']),
    rustbreaker: s('fighter', 'Rustbreaker', 'armour:rust', 'Breaks armour so the party can finish.', ['Sunder'], ['cracker', 'canopener', 'scrapper', 'rustcloud'], ['naked', 'scrapplate']),
    cinderwright: s('mage', 'Cinderwright', 'flame', 'Pyromancer. Burns everything at once.', ['Burn'], ['kindling', 'ashstorm', 'searing', 'combust'], ['wildfire', 'whiteheat']),
    rimecaller: s('mage', 'Rimecaller', 'snow', 'Slows the enemy, freezes it, shatters it.', ['Chill'], ['hoarfrost', 'icelance', 'shatterglass', 'coldsnap'], ['deepwinter', 'glacier']),
    runeblade: s('mage', 'Runeblade', 'sword:cyan:arcane', 'Spellblade. Fights up front with magic steel.', ['Attack', 'Spell'], ['edgecraft', 'spellstep', 'bladeward', 'mirrorsteel'], ['stormofblades', 'livingrune'], { melee: 1, mods: { armP: 120, hpP: 25 }, rule: 'Fights in melee, with +120% armour and +25% health.' }),
    gravecaller: s('mage', 'Gravecaller', 'skull:bone:arcane', 'Necromancer. The fallen get back up.', ['Summon'], ['graverise', 'bonecall', 'gravedirt', 'soulreap'], ['legion', 'bonegiant']),
    starkeeper: s('mage', 'Starkeeper', 'star:arcane', 'Arcanist. Stores Charges, then unloads.', ['Charge', 'Spell'], ['gather', 'unload', 'deepwell', 'overflowing'], ['nova', 'heldbreath']),
    skyrender: s('mage', 'Skyrender', 'bolt', 'Storm mage. Lightning jumps between foes.', ['Shock'], ['arclight', 'static', 'thunderhead', 'conductor'], ['endlessarc', 'grounding']),
    hourwright: s('mage', 'Hourwright', 'hourglass', 'Bends time. Allies fast, enemies slow.', ['Haste', 'Aura'], ['quicken', 'drag', 'rewind', 'stoppedclock'], ['secondhand', 'borrowedtime']),
    veilstep: s('assassin', 'Veilstep', 'mask', 'Dodges, then answers twice as fast.', ['Dodge', 'Attack'], ['riposte', 'windveil', 'flicker', 'glassdance'], ['neverthere', 'mirrorstep']),
    nightglass: s('assassin', 'Nightglass', 'moon:arcane', 'One strike, very hard, always critical.', ['Crit'], ['coldread', 'glasscut', 'razorline', 'patience'], ['onecut', 'shatterpoint']),
    mirewright: s('assassin', 'Mirewright', 'vial', 'Poisoner. Stacks until they fall apart.', ['Poison'], ['tainted', 'fenbomb', 'fester', 'rupture'], ['epidemic', 'slowrot']),
    bloodletter: s('assassin', 'Bloodletter', 'drop', 'Opens wounds and drinks from them.', ['Bleed', 'Leech'], ['openveins', 'drinkdeep', 'redstrike', 'scentofblood'], ['hemorrhage', 'bloodmoon']),
    gloamtwin: s('assassin', 'Gloamtwin', 'mask:dark:arcane', 'Fights beside his own shadows.', ['Summon', 'Attack'], ['splitself', 'shade', 'longshadow', 'lastlight'], ['threeofme', 'onebody']),
    headsman: s('assassin', 'Headsman', 'axe:dark', 'Executioner. Every kill feeds the next.', ['Finisher'], ['verdict', 'dropblade', 'nextplease', 'grimpace'], ['earlyending', 'heavyaxe']),
    powderhand: s('assassin', 'Powderhand', 'ember', 'Saboteur. Bombs, smoke and tacks.', ['Burn', 'Weaken'], ['fusebomb', 'smokepot', 'tacks', 'volatile'], ['clusterbomb', 'longfuse']),
    rainmaker: s('archer', 'Rainmaker', 'arrows', 'Arrows for everyone, all the time.', ['Attack'], ['forkedshot', 'volley', 'thickquiver', 'arrowstorm'], ['blackensky', 'narrowrain']),
    needler: s('archer', 'Needler', 'spear', 'Tank killer. Fast shots that ignore size.', ['Attack', 'Sunder'], ['pinning', 'unravel', 'spoolup', 'burstfire'], ['fullspool', 'longneedle']),
    wildkeeper: s('archer', 'Wildkeeper', 'wolf', 'Chooses a beast and hunts beside it.', ['Summon'], ['companion', 'sic', 'packbond', 'wildcall'], ['alpha', 'shareheart'], { pet: 1, rule: 'Chooses one of six beasts. Change it at any campfire.' }),
    moorgunner: s('archer', 'Moorgunner', 'cannon', 'One slow shot from a very large gun.', ['Attack', 'Stun'], ['grapeshot', 'bigshell', 'heavyload', 'concussive'], ['siegegun', 'hotbarrel'], { mods: { as: -50, atkP: 165 } }),
    snarewright: s('archer', 'Snarewright', 'web', 'Trapper. The enemy steps, the trap bites.', ['Trap'], ['jawtrap', 'frosttrap', 'sharperteeth', 'baited'], ['minefield', 'masterpiece']),
    longeye: s('archer', 'Longeye', 'target:cyan', 'Marks a target so everyone hits it harder.', ['Mark'], ['huntersmark', 'deadaim', 'calledshot', 'passiton'], ['manymarks', 'deathwarrant']),
    runeshot: s('archer', 'Runeshot', 'spark', 'Cycles fire, frost and storm.', ['Burn', 'Chill', 'Shock', 'Reaction'], ['turningrunes', 'runeburst', 'attunedshaft', 'quickrunes'], ['allatonce', 'chainrunes']),
    lampwarden: s('healer', 'Lampwarden', 'lantern', 'Pure healer. Nobody goes dark.', ['Heal'], ['kindle', 'steadyflame', 'brighterlamp', 'closecall'], ['greatlamp', 'twinflame']),
    shellbinder: s('healer', 'Shellbinder', 'shield:gold:cyan', 'Shields first, questions later.', ['Shield'], ['shellsong', 'hardshell', 'firstshell', 'sharpshell'], ['thickshell', 'burstshell']),
    dawnbringer: s('healer', 'Dawnbringer', 'sun', 'Holy damage. The light burns.', ['Holy'], ['dawnlance', 'sunbrand', 'radiance', 'zeal'], ['highnoon', 'judgement']),
    stonespeaker: s('healer', 'Stonespeaker', 'totem', 'Plants totems that fight and mend.', ['Totem'], ['embertotem', 'mendingtotem', 'wardtotem', 'deepcarving'], ['totemcircle', 'ancestor']),
    greenhand: s('healer', 'Greenhand', 'leaf', 'Druid. Slow, steady healing that grows.', ['Regrowth'], ['regrow', 'springrain', 'richsoil', 'barkskin'], ['fullbloom', 'strangleroot']),
    veinpriest: s('healer', 'Veinpriest', 'heart:blood', 'Pays in blood to heal the others.', ['Heal', 'Bleed'], ['giveblood', 'tithe', 'crimsonpact', 'redtheft'], ['openheart', 'bloodbond']),
    fateseer: s('healer', 'Fateseer', 'eye:bone:arcane', 'Sees the killing blow and moves it aside.', ['Aura', 'Heal'], ['foretold', 'clearsight', 'wardingomen', 'readpalm'], ['twicetold', 'sharedfate']),
  };
  HM.NAMES = ['Wren', 'Oda', 'Corvin', 'Maud', 'Tobit', 'Ysolde', 'Hask', 'Linnet', 'Bram', 'Sefa', 'Orrin', 'Nell', 'Garrick', 'Ilse', 'Pell', 'Marrow', 'Edda', 'Quill', 'Rook', 'Tamsin', 'Dunstan', 'Vesper', 'Alder', 'Hob', 'Isolt', 'Jory', 'Kest', 'Lorn', 'Mirin', 'Nock', 'Osric', 'Petra', 'Runa', 'Silas', 'Thessaly', 'Ulric', 'Wilmot', 'Yarrow', 'Anselm', 'Briony'];
})(globalThis.HM = globalThis.HM || {});
