/* WORDS: what the game's own words mean. Any of them can be tapped wherever a description uses it.
   name, icon, help: the small window. find: how the word looks in a text (a regular expression). Words whose help already stands in
   HM.STATS or HM.STATUS only need `find`. Order matters: the first one that fits wins. */
(function (HM) {
  'use strict';
  const W = HM.WORDS = {}, w = (id, find, name, icon, help, o) => { W[id] = { find, name, icon, help, ...o }; };
  // ---- longer terms first, so that "crit damage" is not read as "crit"
  w('marksgold', '(?<=[\\d%] (?:more )?)Marks|(?:more|fewer|pays|extra|costs?) Marks|Marks from', 'Marks, the currency', 'star', 'What every run leaves you, won or lost. Spent in the tree, and kept forever.', { cs: 1 });
  w('exec', 'finishing damage|under 35% health'); w('openP', 'above 80% health');
  w('critD', 'crit(?:ical)? damage'); w('crit', 'crit(?:ical)? chance|crit(?:ical)? hits?|crits?');
  w('as', 'attack speed|attacks? (?:\\d+% )?(?:faster|slower)'); w('haste', 'haste');
  w('cd', 'cooldowns?|recharges?(?: \\d+% faster)?|(?:starts?|starting) (?:\\w+ )?ready', 'Cooldown', 'hourglass', 'The wait before an ability can be used again, shown on its icon in seconds. Abilities are used by themselves as soon as they are ready. Haste shortens the wait.');
  w('heavy', 'heavy (?:hit|blow)s?', 'Heavy hit', 'fist', 'A single hit worth 150% Power or more, or any crit. Heavy hits set off some reactions.');
  w('react', 'reactions?', 'Reaction', 'spark:gold', 'Two different statuses on the same enemy set something off by themselves, such as Burn on a Chilled enemy. The Bonds page lists those you have found.');
  w('cleanse', '(?:clears?|removes?) (?:its |all |one )?harmful status(?:es)?|cleans(?:es?|ing|ed)', 'Cleanse', 'drop:cyan', 'Takes away Burn, Poison, Bleed, Chill, Shock, Sunder and the other harmful effects.');
  w('harm', 'harmful status(?:es)?|afflicted', 'Harmful status', 'web', 'Burn, Poison, Bleed, Chill, Shock, Sunder, Mark, Weaken, stuns and freezes.');
  w('echo', 'chance to happen twice'); w('cheat', 'killing blow|survives? (?:death|once)'); w('overheal', 'wasted healing|healing beyond full health');
  w('strong', 'strongest enemy', 'Strongest enemy', 'skull', 'The enemy with the most health left.'); w('weakest', 'weakest enemy', 'Weakest enemy', 'heart:blood', 'The enemy with the smallest share of its health left.');
  w('hurt', 'most hurt(?: ally| hero)?', 'Most hurt ally', 'heart:cyan', 'The ally with the smallest share of health left.');
  w('front', 'front row', 'Front row', 'shield:iron', 'The three places nearest the enemy. Enemies choose the front row about three times as often as the back row. Drag heroes before a fight to change places.');
  w('back', 'back row', 'Back row', 'feather', 'The three places furthest from the enemy. Attacked less often, until the front row has fallen.');
  w('magic', 'magic(?:al)? damage|as (?:fire|frost|lightning|holy|shadow)(?: damage)?|(?:fire|frost|storm|holy|shadow) (?:hits?|damage)|holy', 'Magic damage', 'orb:arcane', 'Fire, frost, lightning, holy and shadow are all magic damage. Ward softens it, armour does not. It cannot be dodged when it comes from an ability.');
  w('phys', 'physical(?: damage)?', 'Physical damage', 'sword', 'What plain attacks by weapons, Bleed and traps deal. Armour softens it, ward does not.');
  w('pay', '(?:pays?|paying|costs?) (?:\\d+% (?:of )?)?(?:its |own |current )?health', 'Paying health', 'drop:rust', 'The hero gives up some of its own health to use this. It can never kill the hero that pays.');
  // ---- statuses
  w('burn', 'burn(?:s|ing)?'); w('poison', 'poison(?:s|ed)?'); w('bleed', 'bleed(?:s|ing)?'); w('chill', 'chill(?:s|ed)?'); w('freeze', 'fr(?:eez(?:es?|ing)|ozen?)'); w('shock', 'shock(?:s|ed)?');
  w('stun', 'stun(?:s|ned|ning)?'); w('sunder', 'sunder(?:s|ed)?'); w('mark', 'mark(?:s|ed|ing)?'); w('weak', 'weaken(?:s|ed|ing)?'); w('taunt', 'taunt(?:s|ed|ing)?'); w('stealth', 'hid(?:es?|ing|den(?! boss))');
  w('regrow', 'regrowth'); w('charge', 'Charges?', 0, 0, 0, { cs: 1 }); w('shield', 'shield(?:s|ed|ing)?');
  w('trap', '(?:sprung )?traps?|sprung', 'Trap', 'web', 'Lies hidden until an enemy attacks, then goes off on that enemy. Traps deal physical damage and cannot be dodged.');
  // ---- things that fight beside a hero
  w('shade', 'shadows?', 'Shadow', 'mask:dark', 'A copy that fights beside its hero with a share of its strength, until it falls.'); w('totem', 'totems?', 'Totem', 'totem', 'Stands still and helps again and again until it is broken. Enemies can attack it. Calling the same kind again replaces the oldest one.');
  w('summon', 'summon(?:s|ed|ing)?|skeletons?', 'Summon', 'skull:arcane', 'Something called into the fight: bones, shadows, totems or a beast. It is gone when the fight ends.');
  w('beast', 'beasts?', 'Beast', 'wolf', 'The Wildkeeper\'s companion. It comes back 12 seconds after it falls, and it can be changed at any campfire.');
  // ---- numbers
  w('drP', 'takes? (?:up to )?\\d+% less damage|less damage taken|damage reduction'); w('ls', 'leech(?:es)?'); w('thorns', 'thorns'); w('dodge', 'dodg(?:es?|ing|ed)'); w('threat', 'threat'); w('rage', 'Fury', 0, 0, 0, { cs: 1 }); w('splash', 'splash');
  w('pierce', 'ignor(?:es?|ing) (?:\\d+% of )?(?:armour|ward)(?: and ward)?'); w('arm', 'armour'); w('ward', 'wards?'); w('power', 'Power', 0, 0, 0, { cs: 1 });
  // ---- a run
  w('awaken', 'awaken(?:s|ed|ing|ings)?', 'Awakening', 'star:cyan', 'At its last rank a skill can be awakened: choose one of two extra effects. It costs 2 points, and only a few skills per hero can be awake.');
  w('mastery', 'master(?:y|ies)', 'Mastery', 'crown', 'A lasting rule, chosen once at level 20.'); w('pinnacle', 'pinnacles?', 'Pinnacle', 'crown:gold', 'One very strong rule, chosen once at level 30.');
  w('signature', 'signature(?: passive)?', 'Signature', 'star:gold', 'A passive that only this subclass has. Learned at once, free, and never raised.');
  w('resolve', 'Resolve', 'Resolve', 'person:gold', 'Extra health and Power for a hero who walks alone. Every lesson adds more.', { cs: 1 }); w('lesson', 'lessons?', 'Lesson', 'book:gold', 'Learned at a meeting when nobody is recruited, or in Solitude. Each one also brings a level, a point, health and Power.');
  w('bond', 'bonds?', 'Bond', 'bond', 'Certain classes and subclasses help each other while both are in the party. The Bonds page shows yours.');
  w('luck', 'luck|(?:finer|better) loot', 'Finer loot', 'star', 'Found items are more often of a higher rarity.'); w('ember', 'embers?(?! totem)', 'Embers', 'ember', 'Left over from dismantled items and hard fights. Spent at the forge to improve gear.');
  w('keepsake', 'keepsakes?', 'Keepsake', 'heart:gold', 'A gift that helps the whole party for the rest of the run.'); w('relic', 'relics?', 'Relic', 'star:arcane', 'An item worn by the party, not by one hero. It helps everyone.');
  w('elite', 'elites?', 'Elite', 'skull', 'A harder fight with better loot. Every third one gives a team point.'); w('teampt', 'team (?:points?|roads?)', 'Team points', 'banner', 'One from every boss and every third elite. Spent on the Team page, where only one road can be finished.');
  // ---- the small labels on a skill
  const T = HM.TAG_WORDS = { Burn: 'burn', Chill: 'chill', Shock: 'shock', Poison: 'poison', Bleed: 'bleed', Stun: 'stun', Sunder: 'sunder', Mark: 'mark', Taunt: 'taunt', Shield: 'shield', Regrowth: 'regrow', Holy: 'magic', Summon: 'summon', Totem: 'totem', Trap: 'trap', Crit: 'crit', Dodge: 'dodge', Charge: 'charge', Haste: 'haste', Reflect: 'thorns', Weaken: 'weak', Reaction: 'react' }, t = (tag, icon, help) => { w('tag' + tag, null, tag, icon, help); T[tag] = 'tag' + tag; };
  t('Attack', 'sword', 'Works through weapon blows or arrows.'); t('Spell', 'book', 'Magic: ability damage and haste make it stronger.'); t('Passive', 'star', 'Always on once learned. Nothing has to be used.'); t('Aura', 'sun:gold', 'Helps the whole party, not only its owner.'); t('Heal', 'plus:gold', 'Restores health. Healing stats make it stronger.'); t('Finisher', 'skull', 'Best against enemies that are nearly down, or when something falls.');
  for (const k in W) { const d = HM.STATUS[k] || HM.STATS[k], o = W[k]; if (!o.help && d) { o.name = d.name; o.icon = d.icon; o.help = d.help; } }
  const keys = Object.keys(W).filter(k => W[k].find), any = new RegExp('(?<![\\w-])(?:' + keys.map(k => '(?<' + k + '>' + W[k].find + ')').join('|') + ')(?![\\w-])', 'gi');
  const memo = new Map();
  /** 'Heals for 70% Power' -> ['Heals for 70% ', {w: 'power', t: 'Power'}]. Each word is marked once. */
  HM.wordsIn = s => { let r = memo.get(s); if (r) return r; r = []; let at = 0; const had = new Set(); for (const m of s.matchAll(any)) { const k = Object.keys(m.groups).find(q => m.groups[q] !== undefined); if (had.has(k) || (W[k].cs && !/^[A-Z]|[\d%] |Marks/.test(m[0]))) continue; had.add(k); if (m.index > at) r.push(s.slice(at, m.index)); r.push({ w: k, t: m[0] }); at = m.index + m[0].length; } if (at < s.length) r.push(s.slice(at)); if (memo.size > 3000) memo.clear(); memo.set(s, r); return r; };
  /** the same word with one hero's own numbers; u = {name, S, X} */
  HM.wordFor = (k, u) => {
    if (!u) return ''; const { name: n, S, X } = u, B = HM.BALANCE, f = HM.fmt, P = S.power, dot = (what, pct, time, mod, tail) => '1 ' + what + ' from ' + n + ' ' + tail + ' about ' + f(P * pct / 100 * time * (1 + (X[mod] || 0) / 100)) + (what === 'Regrowth' ? ' health' : ' damage') + ' over ' + time + 's.';
    switch (k) {
      case 'power': return n + ' has ' + f(P) + ' Power. So 100% Power means ' + f(P) + ', and 50% means ' + f(P / 2) + '.';
      case 'burn': return dot('Burn', B.burnPct, B.burnTime, 'burnP', 'deals'); case 'poison': return dot('Poison', B.poisonPct, B.poisonTime, 'poisonP', 'deals'); case 'bleed': return dot('Bleed', B.bleedPct, B.bleedTime, 'bleedP', 'deals'); case 'regrow': return dot('Regrowth', B.regrowPct, B.regrowTime, 'regrowP', 'heals');
      case 'shock': return 'Each spark from ' + n + ' deals about ' + f(P * B.shockPct / 100 * (1 + (X.shockP || 0) / 100)) + ' damage.';
      case 'arm': case 'ward': return n + ' has ' + f(S[k]) + ' ' + (k === 'arm' ? 'armour: physical' : 'ward: magic') + ' damage is ' + f(HM.reduction(Math.max(0, S[k])) * 100) + '% lower.';
      case 'haste': case 'cd': return S.haste ? n + ' has ' + f(S.haste) + '% haste, so a wait of 10s becomes ' + f(10 / (1 + Math.max(-60, S.haste) / 100)) + 's.' : '';
      case 'crit': return n + ' crits ' + f(Math.min(100, S.crit)) + '% of the time, for ' + f(S.critD) + '% damage.'; case 'critD': return n + '\'s crits deal ' + f(S.critD) + '% damage.';
      case 'dodge': return n + ' dodges ' + f(S.dodge) + '% of attacks.'; case 'as': return n + ' attacks about every ' + f(1 / S.as) + 's.'; case 'ls': return n + ' has ' + f(S.ls) + '% leech.'; case 'thorns': return n + ' has ' + f(S.thorns) + ' thorns.';
    } return '';
  };
})(globalThis.HM = globalThis.HM || {});
