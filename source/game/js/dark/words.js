/* THE DARK SIDE: words. One dictionary turns the shared texts (items, oaths, tree, screens) into the language of this side, at the moment they are shown. */
(function (HM) {
  'use strict';
  HM.say = s => s; if (!HM.DARK) return; HM.darkStories();
  const D = { Fighters: 'Brutes', Fighter: 'Brute', Mages: 'Witches', Mage: 'Witch', Assassins: 'Stalkers', Assassin: 'Stalker', Archers: 'Spitters', Archer: 'Spitter', Healers: 'Shamans', Healer: 'Shaman', 'an Assassin': 'a Stalker', 'an Archer': 'a Spitter', heroes: 'monsters', hero: 'monster', Heroes: 'Monsters', Hero: 'Monster', "hero's": "monster's",
    Chill: 'Fear', Chilled: 'Terrified', chilled: 'terrified', 'Freezes last': 'Panic lasts', 'freezes last': 'panic lasts', Freeze: 'Panic', freeze: 'panic', freezes: 'panics', Freezing: 'Panicking', Frozen: 'Panicked', frozen: 'panicked', 'Holy damage': 'Dark damage', Holy: 'Dark', totems: 'idols', totem: 'idol', Totem: 'Idol', Totems: 'Idols', 'Frost damage': 'Dread damage', Hollowmarch: 'Hollowmarch' };
  const re = new RegExp('(?<![A-Za-z])(' + Object.keys(D).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![A-Za-z])', 'g'), memo = new Map();
  HM.say = s => { if (typeof s !== 'string' || s.length < 4) return s; let o = memo.get(s); if (o === undefined) { o = s.replace(re, m => D[m]); if (memo.size > 6000) memo.clear(); memo.set(s, o); } return o; };
  if (HM.TRAITS.healer) HM.TRAITS.healer.name = 'Mender';
  const W = HM.WORDS, w = (k, o) => { if (W[k]) Object.assign(W[k], o); }; w('chill', { find: 'chill(?:s|ed)?|fear|terrified', name: 'Fear', icon: 'skull:arcane', help: 'Each stack slows attacks and cooldowns by 4%. At 10 stacks, the target Panics and cannot act for 1.6s (bosses: 0.8s).' }); w('freeze', { find: 'fr(?:ee|o)z(?:e|es|en|ing)|panic(?:s|ked)?', name: 'Panic', icon: 'mask:arcane', help: 'Cannot act. Immune to stun and panic for 1s afterwards (bosses: 3s).' });
  w('totem', { find: 'totems?|idols?', name: 'Idol' });
  Object.assign(HM.STATUS.chill, { name: 'Fear', icon: 'skull:arcane', color: '#b48cf0', help: W.chill.help }); Object.assign(HM.STATUS.freeze, { name: 'Panic', icon: 'mask:arcane', color: '#e0c8ff', help: 'Cannot act. Immune to stun and panic for 1s afterwards (bosses: 3s).' });
  // ---- words and icons that only this side has
  const S = HM.STATUS, both = (k, find, name, icon, color, help) => { S[k] = { name, icon, color, help }; W[k] = { find, name, icon, help }; };
  both('hex', 'Hex(?:es|ed)?', 'Hex', 'eye:arcane', '#d0a8ff', 'Remembers all damage the target takes. When it ends, part of that damage hits the target again. A target can have one Hex.');
  both('plague', '(?:the )?Plague|infect(?:s|ed)?', 'Plague', 'skull:venom', '#b8f060', 'One disease for the whole fight. Deals damage every second, more the longer it lasts, and jumps to other enemies. Ignores Armor and Magic Resist.');
  both('prey', 'Prey', 'Prey', 'target:blood', '#ff8a7a', 'The one enemy a Stalker attacks until it is dead. The weakest enemy is picked. Taunts still pull the Stalker away.');
  both('charm', 'charms?', 'Bone Charm', 'bone', '#f8efd5', 'The next hit against this monster does nothing, and the attacker takes damage. Damage over time goes through.');
  both('debt', 'owes you', 'Soul Debt', 'scroll:blood', '#ff9a6a', 'Loses a part of its Max HP when the time is up.'); both('stuck', '(?<=(?:an|every|each|your) )arrows?|arrows? stuck', 'Arrows', 'arrow:bone', '#f8efd5', 'Arrows left in the target. Come Back tears them out.');
  both('acid', '(?:pools? of )?acid|pools?', 'Acid', 'drop:venom', '#c8f060', 'Lies under a whole enemy row. Everyone standing in it takes damage every second. New acid on the same row refreshes the old one.');
  W.late = { find: 'delayed damage', name: 'Delayed damage', icon: 'hourglass:blood', help: 'Damage you have taken but not felt yet. It arrives over about 4s. Can be forgotten.' }; W.weather = { find: 'weather', name: 'Weather', icon: 'wave:ice', help: 'Rain heals all allies. Hail hits all enemies. Thunder strikes one enemy and applies Shock. Lasts until it is changed.' };
  Object.assign(HM.TAG_WORDS, { Hex: 'hex', Prey: 'prey', Acid: 'acid', Plague: 'plague', Magic: 'magic' }); HM.linkWords(['hex', 'plague', 'prey', 'charm', 'debt', 'stuck', 'acid', 'late', 'weather']);
})(globalThis.HM = globalThis.HM || {});
