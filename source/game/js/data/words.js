/* WORDS: what the game's own words mean. Any of them can be tapped wherever a description uses it.
   name, icon, help: the small window. find: how the word looks in a text (a regular expression). Words whose help already stands in
   HM.STATS or HM.STATUS only need `find`. Order matters: the first one that fits wins. */
(function (HM) {
  'use strict';
  const W = HM.WORDS = {}, w = (id, find, name, icon, help, o) => { W[id] = { find, name, icon, help, ...o }; };
  // ---- longer terms first, so that "Crit Damage" is not read as "crit"
  w('marksgold', '(?<=[\\d%] (?:more )?)Marks|(?:more|fewer|pays|extra|costs?|gives|increased) (?:more )?Marks|Marks from', 'Marks (currency)', 'star', 'Permanent currency earned at the end of every run. Spend it in the tree.', { cs: 1 });
  w('exec', 'Execute Damage|below 35% HP'); w('execute', 'Execute (?=enem)', 'Execute', 'skull', 'Instantly kills an enemy when a hit leaves it below the given HP.', { cs: 1 }); w('openP', 'above 80% HP');
  w('critD', 'Crit Damage'); w('crit', 'Crit Chance|(?:non-)?crits?'); w('as', 'Attack Speed|(?:attacks? )faster'); w('haste', 'Haste', 0, 0, 0, { cs: 1 });
  w('cd', 'cooldowns?', 'Cooldown', 'hourglass', 'Time before an ability can be used again. Heroes cast automatically when it is ready. Haste makes it tick faster.');
  w('heavy', 'heavy hits?', 'Heavy hit', 'fist', 'Any crit, or a hit for 150% Power or more. Triggers some reactions.');
  w('react', 'reactions?', 'Reaction', 'spark:gold', 'Bonus effect when two statuses are combined on the same enemy, like Burn on a Chilled enemy. Discovered ones are listed under Bonds.');
  w('cleanse', 'cleanses?', 'Cleanse', 'drop:cyan', 'Removes all debuffs: Burn, Poison, Bleed, Chill, Shock, Sunder and others.'); w('harm', 'debuffs?', 'Debuff', 'web', 'Any negative status: Burn, Poison, Bleed, Chill, Shock, Sunder, Mark, Weaken, stun or freeze.');
  w('echo', 'cast twice'); w('cheat', 'lethal damage(?: saves)?', 'Lethal damage', 'heart:gold', 'A hit that would kill. Surviving it leaves the hero at the given HP instead.'); w('overheal', 'overhealing', 'Overhealing', 'shield:gold:fire', 'Healing on a target that is already at full HP.');
  w('interrupt', 'interrupts?(?: (?:its|attacks))?', 'Interrupt', 'fist:iron', 'Resets the progress of the target\'s next attack.'); w('detonate', 'detonates?', 'Detonate', 'sun:fire', 'Consumes the damage over time on the target and deals it instantly.');
  w('strong', 'highest-HP enemy', 'Highest-HP enemy', 'skull', 'The enemy with the most current HP.'); w('weakest', '(?:next )?lowest-HP enemy', 'Lowest-HP enemy', 'heart:blood', 'The enemy with the lowest % HP.'); w('hurt', 'lowest-HP (?:ally|hero)', 'Lowest-HP ally', 'heart:cyan', 'The ally with the lowest % HP.'); w('strongally', 'strongest ally', 'Strongest ally', 'fist:gold', 'The ally with the highest Power.');
  w('front', 'front row', 'Front row', 'shield:iron', 'The 3 slots closest to the enemy. Targeted about 3 times as often as the back row. Drag heroes before combat to move them.'); w('back', 'back row', 'Back row', 'feather', 'The 3 slots furthest from the enemy. Targeted less often while the front row is alive.');
  w('magic', '(?:bonus )?(?:Magic|Fire|Frost|Holy) damage|Holy abilities', 'Magic damage', 'orb:arcane', 'Fire, Frost, Shock and Holy all count as Magic damage. Reduced by Magic Resist, not Armor.'); w('phys', 'Physical damage', 'Physical damage', 'sword', 'Weapon attacks, Bleed and traps. Reduced by Armor, not Magic Resist.');
  w('pay', 'spend(?:s|ing)? (?:\\d+% )?HP', 'Spending HP', 'drop:rust', 'Costs some of the hero\'s own HP. Cannot kill the hero.'); w('aoe', 'AoE', 'AoE', 'sun', 'Area of effect: hits all enemies.', { cs: 1 }); w('cstart', 'Combat start', 'Combat start', 'daggers:gold', 'Triggers once when combat begins.');
  // ---- statuses
  w('burn', 'burn(?:s|ing)?'); w('poison', 'poison(?:s|ed)?'); w('bleed', 'bleed(?:s|ing)?'); w('chill', 'chill(?:s|ed)?'); w('freeze', 'fr(?:eez(?:es?|ing)|ozen?)'); w('shock', 'shock(?:s|ed)?');
  w('stun', 'stun(?:s|ned|ning)?'); w('sunder', 'sunder(?:s|ed)?'); w('mark', 'mark(?:s|ed|ing)?'); w('weak', 'weaken(?:s|ed|ing)?'); w('taunt', 'taunt(?:s|ed|ing)?'); w('silence', 'silenc(?:es|ed|e|ing)'); w('blind', 'Blind(?:s|ed)?'); w('rot', 'Rot'); w('exposed', 'Exposed'); w('broken', 'prepares?(?= for)', 'Preparing', 'hourglass:fire', 'A big attack that can be seen coming. A stun, a freeze or an interrupt in that time breaks it: the attack is lost and the enemy takes 20% more damage for 2s.'); w('stealth', 'stealth');
  w('regrow', 'regrowth'); w('charge', 'Charges?', 0, 0, 0, { cs: 1 }); w('shield', 'shield(?:s|ed|ing)?');
  w('trap', 'traps?', 'Trap', 'web', 'Hidden until an enemy attacks, then triggers on that enemy. Deals Physical damage and cannot be dodged.');
  // ---- things that fight beside a hero
  w('stats', '(?<=of (?:your|their|his) )stats|(?<=% )stats|less stats|beast stats', 'Stats', 'up', 'HP and Power of the summon, compared to its owner.'); w('shade', 'shadows?|mirror image', 'Shadow', 'mask:dark', 'A clone that fights for its owner until it dies.'); w('totem', 'totems?', 'Totem', 'totem', 'A stationary summon that repeats its effect until destroyed. Enemies can attack it.');
  w('summon', 'summon(?:s|ed|ing)?|skeletons?', 'Summon', 'skull:arcane', 'An extra unit that fights for you: skeletons, shadows, totems or a beast. Gone when combat ends.'); w('beast', 'beasts?', 'Beast', 'wolf', 'The Wildkeeper\'s pet. Respawns 12s after dying. Swap it at any campfire.');
  // ---- numbers
  w('drP', 'takes? (?:up to )?\\d+% less damage|damage reduction'); w('ls', 'Lifesteal'); w('thorns', 'Thorns', 0, 0, 0, { cs: 1 }); w('dodge', 'dodg(?:es?|ing|ed)'); w('threat', 'Threat'); w('rage', 'Fury', 0, 0, 0, { cs: 1 }); w('splash', 'splash');
  w('pierce', 'ignor(?:es?|ing) (?:all |\\d+% of )?(?:Armor)(?: and Magic Resist)?'); w('arm', 'Armor'); w('ward', 'Magic Resist'); w('power', 'Power', 0, 0, 0, { cs: 1 });
  // ---- a run
  w('awaken', 'awaken(?:s|ed|ing|ings)?', 'Awakening', 'star:cyan', 'A skill at max rank can be awakened for 2 points. Choose 1 of 2 bonus effects.');
  w('mastery', 'master(?:y|ies)', 'Mastery', 'crown', 'A powerful passive, chosen at level 20.'); w('pinnacle', 'pinnacles?', 'Pinnacle', 'crown:gold', 'An ultimate passive, chosen at level 30.'); w('signature', 'signature(?: passive)?', 'Signature passive', 'star:gold', 'A unique passive that comes with the subclass. Free and always active.');
  w('resolve', 'Resolve', 'Resolve', 'person:gold', 'Bonus HP and Power for solo heroes. Every lesson adds more.', { cs: 1 }); w('lesson', 'lessons?', 'Lesson', 'book:gold', 'A permanent upgrade for one hero. Also grants a level, an ability point, HP and Power.'); w('bond', 'bonds?', 'Bond', 'bond', 'Synergy bonus between certain classes or subclasses in the same party.');
  w('luck', 'item rarity|better loot|1 rarity higher|2 rarities higher', 'Item rarity', 'star', 'Higher chance for Rare, Epic and Legendary items. Mythic only comes from reforging.'); w('ember', 'embers?(?! totem)', 'Embers', 'ember', 'Forge currency. Gained from hard fights and dismantling items.');
  w('keepsake', 'keepsakes?', 'Keepsake', 'heart:gold', 'A party-wide buff that lasts for the whole run.'); w('relic', 'relics?', 'Relic', 'star:arcane', 'An item that affects the whole party instead of one hero.'); w('elite', 'elites?', 'Elite', 'skull', 'A harder fight with better loot. Every 3rd one gives a team point.'); w('teampt', 'team (?:points?|paths?)', 'Team points', 'banner', 'Bosses give 2, every 3rd Elite gives 1. Spend them on party-wide buffs in the Team tab.');
  // ---- the small labels on a skill
  const T = HM.TAG_WORDS = { Burn: 'burn', Chill: 'chill', Shock: 'shock', Poison: 'poison', Bleed: 'bleed', Stun: 'stun', Sunder: 'sunder', Mark: 'mark', Taunt: 'taunt', Shield: 'shield', Regrowth: 'regrow', Holy: 'magic', Summon: 'summon', Totem: 'totem', Trap: 'trap', Crit: 'crit', Dodge: 'dodge', Charge: 'charge', Haste: 'haste', Reflect: 'thorns', Leech: 'ls', Weaken: 'weak', Reaction: 'react' }, t = (tag, icon, help) => { w('tag' + tag, null, tag, icon, help); T[tag] = 'tag' + tag; };
  t('Attack', 'sword', 'Scales with Attack Damage and weapon effects.'); t('Spell', 'book', 'Scales with Ability Damage and Haste.'); t('Passive', 'star', 'Always active.'); t('Aura', 'sun:gold', 'Affects the whole party.'); t('Heal', 'plus:gold', 'Restores HP. Scales with Healing.'); t('Finisher', 'skull', 'Strong against low-HP enemies or triggers on kill.');
  HM.TAG_NAMES = { Leech: 'Lifesteal', Reflect: 'Thorns', Finisher: 'Execute', Heal: 'Healing' };
  for (const k in W) { const d = HM.STATUS[k] || HM.STATS[k], o = W[k]; if (!o.help && d) { o.name = d.name; o.icon = d.icon; o.help = d.help; } }
  for (const k in HM.REACTIONS) { const d = HM.REACTIONS[k]; W['re_' + k] = { find: d.name, name: d.name, icon: d.icon, help: 'Reaction. ' + d.text, cs: 1 }; }
  // only the words that are this game's own are marked in texts; the plain ones (Power, cooldown, back row ...) stand in the Codex alone
  const LINK = new Set(['marksgold', 'execute', 'heavy', 'react', 'cleanse', 'overheal', 'interrupt', 'detonate', 'burn', 'poison', 'bleed', 'chill', 'freeze', 'shock', 'sunder', 'mark', 'weak', 'silence', 'blind', 'rot', 'exposed', 'broken', 'taunt', 'stealth', 'regrow', 'charge', 'rage', 'awaken', 'mastery', 'pinnacle', 'signature', 'resolve', 'lesson', 'keepsake', 'threat']);
  let any; const memo = new Map();
  /** builds the matcher; called again when the dark side has added its words */
  HM.linkWords = (more = []) => { for (const k of more) LINK.add(k); memo.clear(); any = new RegExp('(?<![\\w-])(?:' + Object.keys(W).filter(k => W[k].find).map(k => '(?<' + k + '>' + W[k].find + ')').join('|') + ')(?![\\w-])', 'gi'); }; HM.linkWords();
  /** 'Heals for 70% Power' -> ['Heals for 70% ', {w: 'power', t: 'Power'}]. Each word is marked once. */
  HM.wordsIn = s => { let r = memo.get(s); if (r) return r; r = []; let at = 0; const had = new Set(); for (const m of s.matchAll(any)) { const k = Object.keys(m.groups).find(q => m.groups[q] !== undefined); if (had.has(k) || !(LINK.has(k) || k.startsWith('re_')) || (W[k].cs && !/^[A-Z]|[\d%] |Marks/.test(m[0]))) continue; had.add(k); if (m.index > at) r.push(s.slice(at, m.index)); r.push({ w: k, t: m[0] }); at = m.index + m[0].length; } if (at < s.length) r.push(s.slice(at)); if (memo.size > 3000) memo.clear(); memo.set(s, r); return r; };
  /** the same word with one hero's own numbers; u = {name, S, X} */
  HM.wordFor = (k, u) => {
    if (!u) return ''; const { name: n, S, X } = u, B = HM.BALANCE, f = HM.fmt, P = S.power, dot = (what, pct, time, mod, tail) => '1 ' + what + ' from ' + n + ' ' + tail + ' about ' + f(P * pct / 100 * time * (1 + (X[mod] || 0) / 100)) + (what === 'Regrowth' ? ' HP' : ' damage') + ' over ' + time + 's.';
    switch (k) {
      case 'power': return n + ' has ' + f(P) + ' Power. So 100% Power means ' + f(P) + ', and 50% means ' + f(P / 2) + '.';
      case 'burn': return dot('Burn', B.burnPct, B.burnTime, 'burnP', 'deals'); case 'poison': return dot('Poison', B.poisonPct, B.poisonTime, 'poisonP', 'deals'); case 'bleed': return dot('Bleed', B.bleedPct, B.bleedTime, 'bleedP', 'deals'); case 'regrow': return dot('Regrowth', B.regrowPct, B.regrowTime, 'regrowP', 'heals');
      case 'shock': return 'Each Shock stack from ' + n + ' deals about ' + f(P * B.shockPct / 100 * (1 + (X.shockP || 0) / 100)) + ' damage.';
      case 'arm': case 'ward': return n + ' has ' + f(S[k]) + ' ' + (k === 'arm' ? 'Armor: Physical' : 'Magic Resist: Magic') + ' damage is ' + f(HM.reduction(Math.max(0, S[k])) * 100) + '% lower.';
      case 'haste': case 'cd': return S.haste ? n + ' has ' + f(S.haste) + '% Haste, so a 10s cooldown takes ' + f(10 / (1 + Math.max(-60, S.haste) / 100)) + 's.' : '';
      case 'crit': return n + ' crits ' + f(Math.min(100, S.crit)) + '% of the time, for ' + f(S.critD) + '% damage.'; case 'critD': return n + '\'s crits deal ' + f(S.critD) + '% damage.';
      case 'dodge': return n + ' dodges ' + f(S.dodge) + '% of attacks.'; case 'as': return n + ' attacks about every ' + f(1 / S.as) + 's.'; case 'ls': return n + ' has ' + f(S.ls) + '% Lifesteal.'; case 'thorns': return n + ' has ' + f(S.thorns) + ' Thorns.';
    } return '';
  };
})(globalThis.HM = globalThis.HM || {});
