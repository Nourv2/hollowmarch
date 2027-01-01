/* THE THRONE: upgrades bought with Crowns. A Crown is only won by finishing a whole run (the boss of the third region).
   They add new ways to play, not plain strength. Each id is read where it applies: run.js, rules.js, the hero choice and the room screens.
   need: another upgrade that must be owned first. */
(function (HM) {
  'use strict';
  const T = HM.THRONE = {}, t = (id, cost, name, icon, text, o) => { T[id] = { cost, name, icon, text, ...o }; };
  t('rumours', 1, 'Rumours', 'question:gold', 'Encounters show everything each choice may lead to, and how likely it is.');
  t('firstroad', 1, 'Your Own Road', 'scroll:gold', 'Choose the route of the first region when you set out.');
  t('newleaf', 1, 'A New Leaf', 'leaf:gold', 'Once per run, every hero may take back all ability points and spend them again.');
  t('bothhands', 1, 'Both Hands Full', 'chest:gold', 'Treasure rooms let you take two items.');
  t('keepbox', 2, 'The Keepsake Box', 'gem:gold', 'Every run begins with a choice of three keepsakes.');
  t('companion', 2, 'Old Friends', 'person:cyan', 'Choose a second hero to set out with.');
  t('heirloom', 2, 'Hand It Down', 'sword:gold', 'After a win, keep one item. Every later run starts with it, at level 1.');
  t('legendforge', 2, 'The Last Hammer', 'anvil:gold', 'Once per run, a forge can turn an epic into a random legendary.');
  t('apprentice', 2, 'Early Lessons', 'book:gold', 'Your first hero starts at level 4.');
  t('secondoath', 2, 'Two Oaths', 'hand:gold', 'Swear two oaths at once.');
  t('fourthrelic', 3, 'The Fourth Hook', 'ring:gold', 'The party may use four relics.');
  t('offhand', 3, 'Both Hands Full', 'daggers:gold', 'Heroes may hold a second weapon in the off hand. It gives half its stats, and its full effect.');
  t('secondlife', 3, 'One More Time', 'heart:gold', 'Once per run, a lost fight begins again with the party at 60% health.');
  t('thirdoath', 3, 'Three Oaths', 'hand:fire', 'Swear three oaths at once.', { need: 'secondoath' });
  t('headstart', 3, 'The Back Gate', 'key:gold', 'You may begin at the Drowned Chapel with three trained heroes, for half the Marks and no Crown.');
  t('borrowed', 4, 'Borrowed Skill', 'hand:arcane', 'With a subclass, a hero also learns the first skill of another subclass of their class.');
  t('millbelow', 4, 'The Mill Below', 'mill:gold', 'After the third region, one more door: a hidden boss worth two Crowns.');
  t('sixth', 5, 'Six May Walk', 'boot:gold', 'The party can hold six heroes.');
  t('secondself', 3, 'A Second Self', 'moon:gold', 'Whoever walks alone sets out with one more lesson learned.');
  t('gilded', 1, 'Gilded', 'crown:gold', 'Heroes may wear gold. Turn it on in Settings, Graphics.', { look: 1 });
  t('moonlit', 1, 'Moonlit', 'moon:ice', 'Heroes may wear moonlight. Turn it on in Settings, Graphics.', { look: 1 });
  HM.PALETTES = { none: null, gilded: { iron: 'gold', rust: 'gold', leather: 'wood', moss: 'gold', dark: 'coal' }, moonlit: { iron: 'ice', rust: 'indigo', gold: 'ice', moss: 'cyan', leather: 'dark', blood: 'indigo', linen: 'ice', plum: 'indigo' } };
  /** Crowns a won run pays: one, one more for every three Nights, whatever its oaths add, and two for the hidden boss */
  HM.crownLines = run => { if (!run.won) return []; const l = [['Run won', 1]]; if (run.headstart || run.short) return []; if (run.night >= 3) l.push(['Night ' + run.night, Math.floor(run.night / 3)]); for (const k of run.oaths || []) if (HM.OATHS[k] && HM.OATHS[k].crown) l.push([HM.OATHS[k].name, HM.OATHS[k].crown]); if (run.below === 2) l.push(['The Mill Below', 2]); return l.filter(x => x[1] > 0); };
  HM.crowns = run => HM.crownLines(run).reduce((a, x) => a + x[1], 0);
})(globalThis.HM = globalThis.HM || {});
