/* REGIONS and the routes offered between them. */
(function (HM) {
  'use strict';
  /* The Short Road: one region, one boss. rows = how far along the long road each row feels (0 is the first row of the second region). */
  HM.SHORT = { rows: [-6, -5, -4, -3, -3, -2, -1, 0, 1, 2, 3, 4], stage: 1, lvl: 9, xp: 1.8, gear: 10, gold: 80, embers: 16, docPts: 1, marksWin: 15, marksCut: 40 /* % fewer Marks, as it takes a third of the time */ };
  HM.RUSH = [0, 3, 6, 9, 12, 13]; // the rows that are left with the oath Straight to the Gate
  HM.ROWS = 14;       // rows per region; the last one is the boss
  HM.REGIONS = {
    moor: { name: 'The Ashen Moor', bg: 'moor', foes: ['hound', 'husk', 'crow', 'tarback', 'ashwife', 'cinderling', 'rustknight'], elites: ['rustknight', 'tarback', 'ashwife'], boss: ['grist', 'chaff'], bossName: 'Grist and Chaff', text: 'Burnt heath under a broken moon. The mills still turn, though nobody feeds them.' },
    chapel: { name: 'The Drowned Chapel', bg: 'chapel', foes: ['tallow', 'acolyte', 'bellcrab', 'eel', 'choir', 'waxsaint', 'anchor'], elites: ['anchor', 'bellcrab', 'choir'], boss: ['abbess'], bossName: 'Abbess Undertow', text: 'The sea took the nave and left the candles burning.' },
    orchard: { name: 'The White Orchard', bg: 'orchard', foes: ['grafted', 'petalwing', 'heron', 'hivekeeper', 'sapwitch', 'glassstag'], elites: ['glassstag', 'grafted', 'sapwitch'], boss: ['rootking'], bossName: 'The Rootbound King', text: 'Bone-pale trees under an ash-white sky. Everything here is in flower, and none of it is well.' },
  };
  /* After a boss the region map offers routes. mods: enemy multipliers and map changes. */
  HM.ROUTES = {
    low: { name: 'Low Tide', icon: 'wave', text: 'The causeway is dry. Nothing unusual.', mods: {} },
    high: { name: 'High Tide', icon: 'drop:ice', text: 'Enemies have 12% more health. Loot is one step finer.', mods: { ehp: 1.12, luck: 1 } },
    fog: { name: 'The Fog Road', icon: 'eye:ash', text: 'More encounters and shrines, fewer fights. 10% less experience.', mods: { bias: { event: 2.4, shrine: 2, combat: .7 }, xp: .9 } },
    march: { name: 'The Old March', icon: 'banner', text: 'More elites, and 20% more gold from every fight.', mods: { bias: { elite: 2 }, gold: 1.2 } },
    lean: { name: 'The Lean Winter', icon: 'snow', text: 'No heal rooms, but every fight drops an item.', mods: { noheal: 1, drops: 1 } },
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
    combat: 'A fight. Gives gold, experience and often an item.', elite: 'A harder fight. Better loot, and every third one gives a team point.', heal: 'Rest and recover, or train instead.', point: 'One hero gains an ability point.', event: 'Something on the road. Choose what to do.', shop: 'Spend gold on gear and supplies.',
    recruit: 'A meeting. Recruit one of three, or make one of your own heroes stronger.', solitude: 'A quiet place. Learn one lesson of three, and grow a level.', forge: 'Temper one item for free, or spend embers to raise its rarity.', treasure: 'Pick one of four items.', keepsake: 'Pick one of three party-wide gifts.', shrine: 'A strong boon, with a curse attached.', boss: 'The ruler of this region.',
  };
  HM.REWARD = { xp: 58, xpT: 7.2, roadXp: 14, roadXpT: 2.2, /* rooms without a fight teach a little too */ eliteXp: 1.6, bossXp: 2.4, gold: 13, goldT: 2.2, eliteGold: 1.8, bossGold: 3, dropChance: 55, ember: 2, marksPerRow: 2, marksBoss: 25, marksElite: 3, marksWin: 60, marksBond: 1 };
})(globalThis.HM = globalThis.HM || {});
