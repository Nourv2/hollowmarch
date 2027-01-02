/* THE THRONE: upgrades bought with Crowns. A Crown is only won by finishing a whole run (the boss of the third region).
   They add new ways to play, not plain strength. Each id is read where it applies: run.js, rules.js, the hero choice and the room screens.
   need: another upgrade that must be owned first. */
(function (HM) {
  'use strict';
  const T = HM.THRONE = {}, t = (id, cost, name, icon, text, o) => { T[id] = { cost, name, icon, text, ...o }; };
  t('rumours', 1, 'Rumours', 'question:gold', 'Encounters show every possible outcome and its odds.');
  t('firstroad', 1, 'Your Own Road', 'scroll:gold', 'Choose the route of the first region at the start of a run.');
  t('newleaf', 1, 'A New Leaf', 'leaf:gold', 'Once per run, each hero can reset all ability points.');
  t('bothhands', 1, 'Both Hands Full', 'chest:gold', 'Take 2 items from treasure rooms.');
  t('keepbox', 2, 'The Keepsake Box', 'gem:gold', 'Start every run by choosing 1 of 3 keepsakes.');
  t('companion', 2, 'Old Friends', 'person:cyan', 'Start runs with a second hero.');
  t('heirloom', 2, 'Hand It Down', 'sword:gold', 'After a win, keep 1 item. Future runs start with it at level 1.');
  t('legendforge', 2, 'The Last Hammer', 'anvil:gold', 'Once per run, turn an Epic into a random Legendary at a forge.');
  t('apprentice', 2, 'Early Lessons', 'book:gold', 'Your first hero starts at level 4.');
  t('secondoath', 2, 'Two Oaths', 'hand:gold', 'Take up to 2 oaths at the same time.');
  t('fourthrelic', 3, 'The Fourth Hook', 'ring:gold', '+1 relic slot (4 total).');
  t('offhand', 3, 'Both Hands Full', 'daggers:gold', 'Heroes can equip a 2nd weapon in the off hand (50% of its stats, full effect).');
  t('secondlife', 3, 'One More Time', 'heart:gold', 'Once per run, retry a lost fight with all allies at 60% HP.');
  t('thirdoath', 3, 'Three Oaths', 'hand:fire', 'Take up to 3 oaths at the same time.', { need: 'secondoath' });
  t('headstart', 3, 'The Back Gate', 'key:gold', 'Option to start at the Drowned Chapel with 3 leveled heroes, for half the Marks and no Crown.');
  t('borrowed', 4, 'Borrowed Skill', 'hand:arcane', 'When picking a subclass, also learn the first skill of another subclass of the same class.');
  t('millbelow', 4, 'The Mill Below', 'mill:gold', 'Unlocks a hidden boss after region 3, worth 2 Crowns.');
  t('sixth', 5, 'Seven May Walk', 'boot:gold', 'Max party size is 7.');
  t('secondself', 3, 'A Second Self', 'moon:gold', 'Solo: start with 1 extra lesson.');
  t('gilded', 1, 'Gilded', 'crown:gold', 'Unlocks gold skins (Settings > Graphics).', { look: 1 });
  t('moonlit', 1, 'Moonlit', 'moon:ice', 'Unlocks moonlight skins (Settings > Graphics).', { look: 1 });
  HM.PALETTES = { none: null, gilded: { iron: 'gold', rust: 'gold', leather: 'wood', moss: 'gold', dark: 'coal' }, moonlit: { iron: 'ice', rust: 'indigo', gold: 'ice', moss: 'cyan', leather: 'dark', blood: 'indigo', linen: 'ice', plum: 'indigo' } };
  /** Crowns a won run pays: one, one more for every few steps of difficulty, whatever its oaths add, and two for the hidden boss */
  HM.crownLines = run => { if (!run.won) return []; const l = [['Run won', 1]]; if (run.headstart || run.short) return []; if (run.night >= HM.NIGHTS.crown) l.push(['Difficulty ' + run.night, Math.floor(run.night / HM.NIGHTS.crown)]); for (const k of run.oaths || []) if (HM.OATHS[k] && HM.OATHS[k].crown) l.push([HM.OATHS[k].name, HM.OATHS[k].crown]); if (run.below === 2) l.push(['The Mill Below', 2]); const deep = Math.max(0, run.stats.bosses - (run.below === 2 ? 1 : 0) - 3); if (deep > 1) l.push(['Deep regions cleared (' + deep + ')', Math.floor(deep / 2)]); return l.filter(x => x[1] > 0); };
  HM.crowns = run => HM.crownLines(run).reduce((a, x) => a + x[1], 0);
})(globalThis.HM = globalThis.HM || {});
