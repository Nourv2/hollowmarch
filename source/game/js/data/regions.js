/* REGIONS and the routes offered between them. */
(function (HM) {
  'use strict';
  /* The Short Road: one region, one boss. rows = how far along the long road each row feels (0 is the first row of the second region). */
  HM.SHORT = { rows: [-6, -5, -4, -3, -3, -2, -1, 0, 1, 2, 3, 4], stage: 1, lvl: 9, xp: 1.8, gear: 10, gold: 80, embers: 16, docPts: 2, marksWin: 11, marksCut: 40 /* % fewer Marks, as it takes a third of the time */ };
  HM.RUSH = [0, 3, 6, 9, 12, 13]; // the rows that are left with the oath Straight to the Gate
  HM.ROWS = 14;       // rows per region; the last one is the boss
  HM.REGIONS = {
    moor: { name: 'The Ashen Moor', bg: 'moor', foes: ['hound', 'husk', 'crow', 'tarback', 'ashwife', 'cinderling', 'rustknight', 'drummer', 'digger', 'powder'], elites: ['rustknight', 'tarback', 'ashwife', 'digger'], boss: ['grist', 'chaff'], lairs: [['grist', 'chaff'], ['houndmother']], lairNames: ['Grist and Chaff', 'The Hound Mother'], bossName: 'Grist and Chaff', text: 'Burnt fields under a broken moon.' },
    chapel: { name: 'The Drowned Chapel', bg: 'chapel', foes: ['tallow', 'acolyte', 'bellcrab', 'eel', 'choir', 'waxsaint', 'anchor', 'siren', 'mound', 'spinecrab'], elites: ['anchor', 'bellcrab', 'choir', 'spinecrab', 'siren'], boss: ['abbess'], lairs: [['abbess'], ['choirmaster']], lairNames: ['Abbess Undertow', 'The Choirmaster'], bossName: 'Abbess Undertow', text: 'A sunken chapel full of the drowned.' },
    orchard: { name: 'The White Orchard', bg: 'orchard', foes: ['grafted', 'petalwing', 'heron', 'hivekeeper', 'sapwitch', 'glassstag', 'stalker', 'warden', 'rotpod'], elites: ['glassstag', 'grafted', 'sapwitch', 'stalker', 'warden'], boss: ['rootking'], lairs: [['rootking'], ['palestag']], lairNames: ['The Rootbound King', 'The Pale Stag'], bossName: 'The Rootbound King', text: 'A dead orchard in full bloom.' },
  };
  /* halfway through a boss the place itself turns. see Battle.turning */
  const T = (k, name, text, kind, every) => { HM.REGIONS[k].turn = { name, text, kind, every }; };
  T('moor', 'The Moon Comes Down', 'Every 4s, a piece of the moon hits one whole row, yours or theirs.', 'shard', 4);
  T('chapel', 'The Water Rises', 'Everyone attacks 15% slower. Every 5s, a wave interrupts all heroes.', 'flood', 5);
  T('orchard', 'The Roots Wake', 'Every 4s, roots hold a random hero for 1s and feed the most wounded enemy.', 'roots', 4);
  HM.DEEP_FOES = ['reaper', 'emptysaint', 'colossus']; // join every region after a win
  /* After a boss the region map offers routes. mods: enemy multipliers and map changes. */
  HM.ROUTES = {
    low: { name: 'Low Tide', icon: 'wave', text: 'No modifiers.', mods: {} },
    high: { name: 'High Tide', icon: 'drop:ice', text: 'Enemies have +12% HP. Loot is 1 rarity higher.', mods: { ehp: 1.12, luck: 1 } },
    fog: { name: 'The Fog Road', icon: 'eye:ash', text: 'More encounters and shrines, fewer fights. -10% XP.', mods: { bias: { event: 2.4, shrine: 2, combat: .7 }, xp: .9 } },
    march: { name: 'The Old March', icon: 'banner', text: 'More Elites. +20% gold from combat.', mods: { bias: { elite: 2 }, gold: 1.2 } },
    lean: { name: 'The Lean Winter', icon: 'snow', text: 'No campfires. Every fight drops an item.', mods: { noheal: 1, drops: 1 } },
  };
  // Order of regions: moor, chapel, orchard (the run is won there), then the endless "Deeper" loop.
  HM.REGION_ORDER = ['moor', 'chapel', 'orchard'];
  HM.regionAfter = stage => HM.REGION_ORDER[stage % HM.REGION_ORDER.length];
  HM.WIN_STAGE = 2;   // beating the boss of this stage (counted from 0) wins the run
  HM.ROOMS = {
    combat: { name: 'Combat', icon: 'daggers', w: 41 }, elite: { name: 'Elite', icon: 'skull:bone:blood', w: 11 }, heal: { name: 'Campfire', icon: 'fire2', w: 7 }, point: { name: 'Training', icon: 'star', w: 6 },
    event: { name: 'Encounter', icon: 'question', w: 17 }, shop: { name: 'Merchant', icon: 'scales', w: 7 }, recruit: { name: 'Recruit', icon: 'person', w: 0 }, solitude: { name: 'Solitude', icon: 'moon:ice', w: 0 }, forge: { name: 'Forge', icon: 'anvil', w: 6 },
    treasure: { name: 'Treasure', icon: 'chest', w: 5 }, keepsake: { name: 'Keepsake', icon: 'gem', w: 5 }, shrine: { name: 'Shrine', icon: 'altar', w: 5 }, boss: { name: 'Boss', icon: 'crown', w: 0 },
  };
  HM.ROOM_HELP = {
    combat: 'Fight. Gives gold, XP and a chance for an item.', elite: 'Harder fight with better loot. Every 3rd Elite gives a team point.', heal: 'Heal the party or train a hero.', point: '+1 ability point for a hero.', event: 'Random encounter with choices.', shop: 'Buy and sell items.',
    recruit: 'Recruit 1 of 3 heroes or power up one of yours.', solitude: 'Choose 1 of 3 lessons and gain a level.', forge: 'Upgrade an item for free or spend embers to raise its rarity.', treasure: 'Choose 1 of 4 items.', keepsake: 'Choose 1 of 3 party-wide buffs.', shrine: 'A strong boon with a curse.', boss: 'The region boss. Gives 2 team points.',
  };
  HM.REWARD = { xp: 58, xpT: 7.2, roadXp: 14, roadXpT: 2.2, /* rooms without a fight teach a little too */ eliteXp: 1.6, bossXp: 2.4, gold: 13, goldT: 2.2, eliteGold: 1.8, bossGold: 3, dropChance: 55, ember: 2, marksPerRow: 1.5, marksBoss: 19, marksElite: 2.25, marksWin: 45, marksBond: .75, marksLesson: .75 };
})(globalThis.HM = globalThis.HM || {});
