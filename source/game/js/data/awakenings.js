/* AWAKENINGS that change how a skill plays. They take the place of the plain ones ("-35% cooldown", "+10% Crit Chance"); the other awakening of each skill stays in its own file.
   w(skill, which of the two, name, text, effect). Special effects, all handled in combat.js:
     every(n, ...fx)   each nth use also does fx. AGAIN repeats the skill itself
     when(x, ...fx)    x: 'dead' the target died, 'low' it is below 40% HP, or a status it has. Looked at .5s later, or after `wait`
     ready(pct)        this skill gets that much of its cooldown back
   Numbers: 'a' is the number of the skill, 'a*.5' half of it. to: 'has:poison' everyone with that status. */
(function (HM) {
  'use strict';
  const { hit, ap, heal, shield, buff, stun, taunt, summon, cdr, order, hide, pay, burst, trap, cleanse, knock, charge, on } = HM.FX, A = HM.ABILITIES, HP = { pow: 'hp' };
  const w = (k, i, name, text, e) => { A[k].aw[i] = { name, text, ...e }; }, fx = (...l) => ({ fx: l }), ons = (...l) => ({ on: l }), mods = m => ({ mods: m });
  const every = (n, ...l) => ({ do: 'every', n, fx: l }), when = (x, wait, ...l) => ({ do: 'if', when: x, wait, fx: l }), then = (...l) => ({ do: 'if', wait: .06, fx: l }), AGAIN = { do: 'again' }, ready = pct => ({ do: 'ready', pct }), weak = (to, t) => ({ do: 'apply', st: 'weak', n: 0, to, t });
  if (!HM.DARK) {
    // ---- Fighter
    w('widearc', 1, 'Full Circle', 'Every 3rd use also hits all enemies for the same damage.', fx(every(3, hit('all', 'a'))));
    w('bellow', 1, 'Deafening', 'Every 2nd use also stuns all enemies for 0.8s.', fx(every(2, stun('all', .8))));
    w('seasoned', 1, 'Old Trick', 'Every 8th hit you take: deal 120% Power damage to the attacker and stun it for 0.5s.', ons(on('hurt', [hit('tgt', 120), stun('tgt', .5)], { nth: 8 })));
    w('holdthegate', 0, 'Stand Back', 'When an ally drops below 35% HP: Taunt all enemies for 3s.', ons(on('allylow', taunt(3))));
    w('wallofiron', 1, 'Iron Slam', 'Also deals 90% of your Armor as damage to all enemies.', fx(hit('all', 90, { pow: 'arm' })));
    w('standfirm', 0, 'Stare Down', 'On taunt: interrupt all enemies.', ons(on('taunt', knock('all'), { cd: 1 })));
    w('fury', 1, 'Boiling Point', 'At 50% HP: deal 220% Power damage to all enemies.', ons(on('half', hit('all', 220, { heavy: 1 }))));
    w('lowtoll', 1, 'Second Toll', 'After 2s, applies half of the Chill again.', fx(ap('chill', 'a*.5', 'all', { delay: 2 })));
    w('ringing', 1, 'Dizzy', 'Enemies you stun are also Weakened for 2s.', ons(on('stun', weak('tgt', 2))));
    w('turnedblade', 1, 'Return Steel', 'Every 6th hit you take: counter all enemies for 90% Power damage.', ons(on('hurt', hit('all', 90), { nth: 6 })));
    w('cleanform', 1, 'Perfect Form', 'Every 4th crit: attack 2 extra times.', ons(on('crit', order('self', 100, { n: 2 }), { nth: 4 })));
    w('bramblemail', 0, 'Overgrown', 'When hit: +6% Thorns for the rest of combat (max 10 stacks).', ons(on('hurt', buff('self', 'thornsP', 6, 99, { max: 10 }))));
    w('bramblemail', 1, 'Dragged In', 'Combat start and at 50% HP: Taunt all enemies for 4s.', ons(on('start', taunt(4)), on('half', taunt(4))));
    w('rootstand', 1, 'Thorn Burst', 'When it ends: deal 150% of your Thorns as damage to all enemies.', fx(hit('all', 150, { pow: 'thorns', delay: 5, col: 'moss' })));
    w('spite', 1, 'Feels Good', 'Every 7th hit you take also heals you for 7% Max HP.', ons(on('hurt', heal('self', 7, HP), { nth: 7 })));
    w('hooked', 1, 'Torn Open', 'Every 12th hit you take: detonate all Bleed on the enemy with the most, for 130% of its remaining damage.', ons(on('hurt', burst('bleed', 130), { nth: 12 })));
    w('rally', 1, 'Double Time', 'Every 2nd use: they attack twice.', fx(every(2, AGAIN)));
    w('ironbanner', 1, 'Loud and Proud', 'At 50% HP: all allies gain +20% Power for 8s and a shield worth 80% Power.', ons(on('half', [buff('allies', 'powerP', 20, 8), shield('allies', 80)])));
    w('canopener', 1, 'Peeled Open', 'Deals 50% more damage to sundered enemies.', fx(when('sunder', 0, hit('last', 'a*.5', { pierce: 100 }))));
    w('rustcloud', 1, 'Corrode', 'Also deals 80% Power damage to all enemies.', fx(hit('all', 80)));
    // ---- Mage
    w('hollowbolt', 1, 'Twin Bolt', 'Every 2nd use fires two bolts.', fx(every(2, AGAIN)));
    w('paleward', 1, 'Cold Ward', 'When a shield of yours breaks: apply 4 Chill to all enemies.', ons(on('shieldbreak', ap('chill', 4, 'all'), { cd: 1 })));
    w('overcast', 0, 'Downpour', 'When an ability casts twice: deal 70% Power damage to all enemies.', ons(on('echo', hit('all', 70, { el: 'frost' }))));
    w('warmedup', 0, 'Chaos', 'Sets off two of them. The second has half the strength.', ons(on('cast', { do: 'wild', pct: 'a*.5' }, { nth: 5 })));
    w('warmedup', 1, 'Head Rush', 'Every 5th ability also reduces all your cooldowns by 1.5s.', ons(on('cast', cdr(1.5), { nth: 5 })));
    w('kindling', 1, 'Backdraft', 'Every 10th attack: detonate all Burn on the most burned enemy for 120% of its remaining damage.', ons(on('hit', burst('burn', 120), { nth: 10 })));
    w('searing', 1, 'Warm Blood', 'When a burning enemy dies: heal 10% Max HP.', ons(on('burndown', heal('self', 10, HP))));
    w('shatterglass', 1, 'Ice Splinters', 'When you freeze an enemy: deal 110% Power damage to all others.', ons(on('freeze', hit('others', 110, { el: 'frost' }))));
    w('edgecraft', 1, 'Hungry Rune', 'Every 6th attack: heal 7% Max HP.', ons(on('hit', heal('self', 7, HP), { nth: 6 })));
    w('mirrorsteel', 0, 'Full Swing', 'On cast: attack once.', ons(on('cast', order('self', 100))));
    w('bonecall', 1, 'War Cry', 'Then all your summons attack at once.', fx(order('summons', 110, { delay: .4 })));
    w('gravedirt', 0, 'Bone Shield', '15% of the damage dealt to you hits a summon instead.', mods({ boneGuard: 15 }));
    w('gravedirt', 1, 'Restless', 'When a summon dies: your summons gain +20% Attack Speed for 8s (max 3 stacks).', ons(on('summondown', buff('summons', 'as', 20, 8, { max: 3 }))));
    w('deepwell', 1, 'Overflowing', 'On spending 6 or more Charges: gain 2 back.', ons(on('spend6', charge(2))));
    w('conductor', 1, 'Charged Air', 'On crit: apply 1 Shock.', ons(on('crit', ap('shock', 1, 'tgt'))));
    w('rewind', 1, 'Fast Forward', 'They also gain +20% Attack Speed for 5s.', fx(buff('others', 'as', 20, 5)));
    w('stoppedclock', 1, 'Time Bomb', 'After 2s: deal 220% Power damage to it.', fx(hit('last', 220, { delay: 2, heavy: 1 })));
    // ---- Assassin
    w('keenedge', 1, 'Cold Blood', 'On crit: +7% Crit Damage for the rest of combat (max 10 stacks).', ons(on('crit', buff('self', 'critD', 7, 99, { max: 10 }))));
    w('ambush', 1, 'Double Kill', 'After your first kill: ambush another enemy.', ons(on('kill', [hit('back', 'a', { leap: 1 }), stun('last', 1)], { once: 1 })));
    w('flicker', 0, 'Blur', 'Every 8th attack: gain Stealth for 1s.', ons(on('hit', hide(1), { nth: 8 })));
    w('coldread', 1, 'Clean Start', 'When an enemy dies: +25% Crit Chance for 5s.', ons(on('foedown', buff('self', 'crit', 25, 5))));
    w('glasscut', 1, 'Broken Glass', 'Also deals 30% of the damage to all other enemies.', fx(hit('others', 'a*.3')));
    w('patience', 0, 'Worth the Wait', 'Every 4th crit: deal 150% Power damage to the lowest-HP enemy.', ons(on('crit', hit('weak', 150, { leap: 1 }), { nth: 4 })));
    w('fenbomb', 1, 'Swamp Gas', 'After 3s, applies half of the Poison again.', fx(ap('poison', 'a*.5', 'all', { delay: 3 })));
    w('fester', 1, 'Weak Stomach', 'Poisoned enemies deal 1% less damage per stack (max 30%).', mods({ poisonWeak: 1 }));
    w('rupture', 1, 'Leftovers', 'Then applies 6 new Poison to the target.', fx(ap('poison', 6, 'last', { delay: .2 })));
    w('openveins', 1, 'Blood Trail', 'When an enemy dies: apply 3 Bleed to all enemies.', ons(on('foedown', ap('bleed', 3, 'all'))));
    w('redstrike', 1, 'Blood Rage', 'Also gain +8% Attack Speed for the rest of combat (max 5 stacks).', fx(buff('self', 'as', 8, 99, { max: 5 })));
    w('shade', 1, 'In Sync', 'On crit: 35% chance that your shadows attack too.', ons(on('crit', order('summons', 80), { chance: 35 })));
    w('longshadow', 0, 'Dark Burst', 'When a summon dies: deal 100% Power damage to all enemies.', ons(on('summondown', hit('all', 100))));
    w('verdict', 1, 'Clean Verdict', 'Enemies you hit below 6% HP die at once (bosses: 2%).', mods({ cull: 6 }));
    w('dropblade', 1, 'Second Swing', 'If the target survives below 40% HP, hits it again for half the damage.', fx(when('low', .4, hit('last', 'a*.5', { leap: 1 }))));
    // ---- Archer
    w('steadyhand', 0, 'Camouflage', 'Combat start and at 50% HP: gain Stealth for 3s.', ons(on('start', hide(3)), on('half', hide(3))));
    w('steadyhand', 1, 'First Arrow', 'Your first hit on each enemy always crits and deals 20% more damage.', mods({ firstCut: 20 }));
    w('fletching', 1, 'Split Arrow', 'Every 4th attack also hits another enemy for 90% Power damage.', ons(on('hit', hit('others', 90, { max: 1, shot: 1 }), { nth: 4 })));
    w('longsight', 0, 'Keep Away', 'When attacked: 40% chance to interrupt the attacker.', ons(on('hurt', knock('tgt'), { chance: 40, only: 'attack' })));
    w('blazon', 1, 'Open Season', 'On crit: all allies gain +6% Crit Chance for 4s.', ons(on('crit', buff('allies', 'crit', 6, 4))));
    w('fusebomb', 1, 'Cluster Bomb', '1s after the explosion, explodes again for half the damage.', fx(hit('all', 'a*.5', { delay: 2.5, el: 'fire' })));
    w('thickquiver', 0, 'Arrow Rain', 'Every 12th attack: deal 80% Power damage to all enemies.', ons(on('hit', hit('all', 80, { shot: 1 }), { nth: 12 })));
    w('spoolup', 1, 'Rhythm', 'Every 10th attack: attack 2 extra times.', ons(on('hit', order('self', 100, { n: 2 }), { nth: 10 })));
    w('burstfire', 1, 'Stray Bullets', 'Also deals 70% Power damage to all enemies.', fx(hit('all', 70, { shot: 1 })));
    w('companion', 0, 'Loyal', 'Your beast takes 25% of the damage dealt to you.', mods({ petGuard: 25 }));
    w('companion', 1, 'Taste for Blood', 'When an enemy dies: your summons gain +8% damage for the rest of combat (max 8 stacks).', ons(on('foedown', buff('summons', 'dmgP', 8, 99, { max: 8 }))));
    w('sic', 1, 'Go for the Throat', 'Also applies 4 Bleed to the lowest-HP enemy.', fx(ap('bleed', 4, 'weak')));
    w('heavyload', 0, 'Double Charge', 'Every 5th attack deals 130% Power bonus damage.', ons(on('hit', hit('tgt', 130, { heavy: 1 }), { nth: 5 })));
    w('heavyload', 1, 'Shrapnel', 'Attacks also deal 20% of their damage to all other enemies.', mods({ splash: 20 }));
    w('concussive', 1, 'Follow Up', 'When you stun an enemy: attack at once (max once per second).', ons(on('stun', order('self', 100), { cd: 1 })));
    w('frosttrap', 1, 'Two Traps', 'Every 2nd use sets 2 traps.', fx(every(2, trap([ap('chill', 'a', 'all')]))));
    w('sharperteeth', 0, 'Good Bait', 'When a trap triggers: reduce your cooldowns by 1s.', ons(on('sprung', cdr(1))));
    w('deadaim', 1, 'Next Target', 'If this kills the target, fire again.', fx(when('dead', .5, AGAIN)));
    w('runeburst', 1, 'Fresh Runes', 'Then applies 1 Burn, 1 Chill and 1 Shock.', fx(ap('cycle', 3, 'last', { each: 1, delay: .1 })));
    w('attunedshaft', 0, 'Rune Tips', 'On crit: apply 1 Burn, Chill or Shock, in turn.', ons(on('crit', ap('cycle', 1, 'tgt'))));
    w('attunedshaft', 1, 'Rune Shot', 'Every 7th attack deals 50% Power damage for each different status on the target.', ons(on('hit', hit('tgt', 50, { perStatus: 1 }), { nth: 7 })));
    // ---- Healer
    w('mend', 1, 'Emergency', 'If the target is below 40% HP, heals it twice.', fx(when('low', 0, heal('last', 'a'))));
    w('smallhymn', 1, 'Pure Voice', 'Every 2nd use also cleanses all allies.', fx(every(2, cleanse())));
    w('comfort', 1, 'Ripple', 'Every 6th heal also heals all allies for 45% Power.', ons(on('healed', heal('allies', 45), { nth: 6 })));
    w('kindle', 1, 'Bright Wick', 'Every 8th attack heals all allies for 40% Power.', ons(on('hit', heal('allies', 40), { nth: 8 })));
    w('shellsong', 1, 'Broken Shells', 'When a shield of yours breaks: deal 45% Power Holy damage to all enemies.', ons(on('shieldbreak', hit('all', 45, { el: 'holy' }), { cd: .5 })));
    w('sunbrand', 1, 'Healing Light', 'On crit: heal the lowest-HP ally for 30% Power.', ons(on('crit', heal('ally', 30))));
    w('zeal', 0, 'To the Rescue', 'When an ally drops below 35% HP: attack 3 times at once.', ons(on('allylow', order('self', 100, { n: 3 }))));
    w('zeal', 1, 'Victory Light', 'When an enemy dies: heal all allies for 50% Power.', ons(on('foedown', heal('allies', 50))));
    w('wardtotem', 1, 'Last Guard', 'When it is destroyed: shield all allies for 110% Power.', ons(on('summondown', shield('allies', 110), { only: 'wardtotem' })));
    w('deepcarving', 1, 'Quick Chisel', 'On totem placement: reduce your cooldowns by 0.7s.', ons(on('totem', cdr(.7))));
    w('regrow', 1, 'Green Thumb', 'Every 6th ability: apply 3 Regrowth to all allies.', ons(on('cast', ap('regrow', 3, 'allies'), { nth: 6 })));
    w('springrain', 1, 'Second Shower', 'After 3s: deals 90% Power damage and applies 1 Regrowth again.', fx(hit('all', 90, { delay: 3 }), ap('regrow', 1, 'allies', { delay: 3 })));
    w('tithe', 0, 'Own Share', 'On crit: heal 3% Max HP.', ons(on('crit', heal('self', 3, HP))));
    w('tithe', 1, 'Blood Tax', 'Every 5th ability: deal 110% Power damage to all enemies.', ons(on('cast', hit('all', 110, { el: 'shadow' }), { nth: 5 })));
    w('clearsight', 1, 'Foresight', 'Also reduces the cooldowns of other allies by 1s.', fx(cdr(1, 'others')));
    w('wardingomen', 1, 'Fate Denied', 'Also shields that ally for 110% Power.', fx(shield('ally', 110)));
    // ---- the fifth skills
    w('portcullis', 1, 'Slam Shut', 'Also interrupts all enemies.', fx(knock('all')));
    w('redwave', 1, 'Blood Tide', 'Also gain +15% Lifesteal for 5s.', fx(buff('self', 'ls', 15, 5)));
    w('peal', 1, 'Cracked Bell', 'Also deals 90% Power damage to all enemies.', fx(hit('all', 90)));
    w('thornburst', 1, 'Nailed Down', 'Also stuns it for 1s.', fx(stun('last', 1)));
    w('battlecry', 1, 'War Fury', 'Allies also gain +25% Crit Damage for 5s.', fx(buff('allies', 'critD', 25, 5)));
    w('scraphail', 1, 'Scrap Bomb', 'When a shield of yours breaks: deal 45% Power damage to all enemies.', ons(on('shieldbreak', hit('all', 45), { cd: .5 })));
    w('emberrain', 1, 'Firestorm', 'After 2s: deals 90% Power Fire damage to all enemies.', fx(hit('all', 90, { el: 'fire', delay: 2 })));
    w('blizzard', 1, 'Snowed In', 'After 3s, hits again for 40% of the damage.', fx(hit('all', 'a*.4', { el: 'frost', delay: 3 })));
    w('runewave', 1, 'Rune Tide', 'Every 2nd use also applies 1 Burn, 1 Chill and 1 Shock to all enemies.', fx(every(2, ap('cycle', 3, 'all', { each: 1 }))));
    w('deadmarch', 1, 'New Recruit', 'Also summons a skeleton with 70% of your stats.', fx(summon('bones', 70, 2)));
    w('comet', 1, 'Star Shower', 'Followed by 4 small stars that hit random enemies for 50% Power damage each.', fx(hit('random', 50, { times: 4, delay: 1.4, el: 'arcane' })));
    w('balllightning', 1, 'Bouncing Bolt', 'After 2s, stuns a random enemy for 1s.', fx({ ...stun('random', 1), delay: 2 }));
    w('timeslip', 1, 'Borrowed Time', 'Also reduces the cooldowns of other allies by 0.8s.', fx(cdr(.8, 'others')));
    w('feint', 1, 'Backstab', 'Every 2nd use strikes twice.', fx(every(2, AGAIN)));
    w('mirrorknife', 1, 'Hall of Mirrors', 'Every 8th crit: deal 100% Power damage to all enemies.', ons(on('crit', hit('all', 100), { nth: 8 })));
    w('bogwater', 1, 'Quicksand', 'After 3s: stuns all enemies for 0.7s.', fx({ ...stun('all', .7), delay: 3 }));
    w('duskblades', 1, 'Long Dusk', 'Also summons a shadow with 60% of your stats.', fx(summon('shade', 60, 2)));
    w('powderkeg', 1, 'Shockwave', 'The keg also stuns all enemies for 0.7s.', fx({ do: 'trap', fx: [stun('all', .7)] }));
    w('skyfall', 1, 'Pinned Down', 'Also interrupts all enemies.', fx(knock('all')));
    w('together', 1, 'Bonded', 'Your summons also gain +25% damage for 6s.', fx(buff('summons', 'dmgP', 25, 6)));
    w('spikepit', 1, 'Cover', 'Allies also gain +10% Dodge for 4s.', fx(buff('allies', 'dodge', 10, 4)));
    w('openseason', 1, 'Big Game', 'Also Marks the highest-HP enemy for 5s.', fx(ap('mark', 0, 'strong', { t: 5 })));
    w('stormofrunes', 1, 'Rune Blast', 'When a shield of yours breaks: deal 90% Power damage to all enemies.', ons(on('shieldbreak', hit('all', 90, { el: 'arcane' }), { cd: 1 })));
    w('vigil', 1, 'Until Dawn', 'After 4s: heals all allies for 80% Power.', fx(heal('allies', 80, { delay: 4 })));
    w('glassbulwark', 1, 'Splinters', 'Also applies 2 Bleed to all enemies.', fx(ap('bleed', 2, 'all')));
    w('thorngarden', 1, 'Wild Roses', 'Also applies 2 Regrowth to all allies.', fx(ap('regrow', 2, 'allies')));
    w('bloodrain', 1, 'Red Clouds', 'After 2s, rains again for 40% of the damage.', fx(hit('all', 'a*.4', { delay: 2, el: 'shadow' })));
    w('turnofcard', 1, 'Lucky Hand', 'Every 2nd use: all other allies attack at once for 80% damage.', fx(every(2, order('others', 80))));
    return;
  }
  // the creatures have theirs in dark/creatures.js
  // ---- Brute
  w('maul', 1, 'Earthquake', 'Every 2nd use also stuns them for 1s.', fx(every(2, then(stun('last', 1)))));
  w('thickhide', 1, 'Angry', 'When hit: +2% Power for 6s (max 10 stacks).', ons(on('hurt', buff('self', 'powerP', 2, 6, { max: 10 }))));
  w('roar', 1, 'Wrecking Ball', 'Also deals 90% Power damage to all other enemies.', fx(then(hit('others', 90))));
  // ---- Witch
  w('hexbolt', 1, 'Volatile Hex', 'When a Hexed enemy dies: deal 140% Power damage to all enemies.', ons(on('hexdown', hit('all', 140, { col: 'arcane' }))));
  w('doubletalk', 0, 'Pulled Strings', 'When a Hexed enemy attacks or uses an ability: 15% chance to stun it for 0.7s.', ons(on('hexact', stun('tgt', .7), { chance: 15 })));
  w('doubletalk', 1, 'Two Dolls', 'Combat start: Hex 2 enemies for 6s. They take 50% of the damage again.', ons(on('start', [{ do: 'hex', pct: 50, t: 6 }, { do: 'hex', pct: 50, t: 6 }])));
  w('malice', 1, 'Sudden Curse', 'When you Hex an enemy: interrupt it.', ons(on('hex', knock('tgt'))));
  // ---- Stalker
  w('savage', 1, 'Fresh Meat', 'When your Prey dies, this is ready again.', ons(on('preydown', ready(100))));
  w('keenfangs', 1, 'Finish Them', '+40% damage to enemies below 35% HP.', mods({ exec: 40 }));
  // ---- Spitter
  w('spit', 1, 'Splatter', 'Also deals 90% Power damage to that row.', fx(then(hit('last', 90, { col: 'venom' }))));
  w('sureaim', 0, 'Bubbling Acid', 'Every 3s: deal 65% Power damage to all enemies in your Acid.', ons(on('tick', hit('pooled', 65, { col: 'venom' }), { every: 3 })));
  w('sureaim', 1, 'Slippery', 'Every 5s: stun enemies in your Acid for 0.5s.', ons(on('tick', stun('pooled', .5), { every: 5 })));
  w('singleout', 1, 'Chain Reaction', 'Also deals 120% Power damage to all enemies in your Acid.', ons(on('pooldown', hit('pooled', 120, { col: 'venom' }))));
  // ---- Shaman
  w('bloodbrew', 1, 'Blood Rain', 'Every 3rd use also heals all allies for half the amount.', fx(every(3, heal('allies', 'a*.5'))));
  w('lickclean', 1, 'Sharp Bones', 'When a charm blocks a hit: stun the attacker for 0.8s.', ons(on('charmed', stun('tgt', .8))));
  w('keenfangs', 0, 'First Blood', 'Your first hit on each enemy always crits and deals 25% more damage.', mods({ firstCut: 25 }));
  w('oldscars', 0, 'Loud Mouth', 'Also interrupts all enemies.', ons(on('start', knock('all')), on('quarter', knock('all'))));
  w('quickglands', 0, 'Splash', 'Also deals 60% Power damage to all enemies in your Acid.', ons(on('hit', hit('pooled', 60, { col: 'venom' }), { nth: 6 })));
})(globalThis.HM = globalThis.HM || {});
