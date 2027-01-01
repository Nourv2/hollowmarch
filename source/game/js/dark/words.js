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
})(globalThis.HM = globalThis.HM || {});
