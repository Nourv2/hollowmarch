/* WHAT EVERY ENEMY DOES. One entry per enemy, both sides of the game: n = name on the light side, d = [name, icon] on the dark side.
   Each common enemy has one thing it does, one thing it is, and a way to answer it.
   wind: seconds it needs to prepare. Everyone can see it coming, and a stun, a freeze or an interrupt in that time breaks it: the attack is lost
   and the enemy takes 20% more damage for 2s. mods may hold: kin (more damage per living enemy of the same kind), no_burn / no_bleed / ... (immune),
   soft (more damage from fire), resist (chance that a debuff does not stick). */
(function (HM) {
  'use strict';
  const E = HM.ENEMIES, K = (id, more, ...ab) => { Object.assign(E[id], more); E[id].ab = ab; }, on = (ev, fx, o) => ({ on: ev, fx: [].concat(fx), ...o }), A = (n, icon, d, text, o) => ({ name: n, icon, d, text, ...o });
  const hit = (to, pct, o) => ({ do: 'hit', to, pct, ...o }), ap = (st, n, to = 'tgt', o) => ({ do: 'apply', st, n, to, ...o }), t = (st, s, to = 'tgt') => ({ do: 'apply', st, n: 0, t: s, to }), stun = (s, to = 'tgt') => ({ do: 'stun', to, t: s }), buff = (to, stat, amt, s, o) => ({ do: 'buff', to, stat, amt, t: s, ...o }), heal = (to, pct, o) => ({ do: 'heal', to, pct, ...o }), shield = (to, pct, o) => ({ do: 'shield', to, pow: 'hp', pct, ...o }), HPX = { pow: 'hp' };

  // ============================== first region
  K('hound', { mods: { kin: 8 } }, A('Pounce', 'fang', ['Pitchfork', 'spear'], 'Charges a back row hero for 130% damage.', { cd: 8, fx: [hit('back', 130, { leap: 1 })] }),
    A('Pack', 'wolf', ['Neighbours', 'person'], '+8% damage for each other living enemy of its kind. Kill them one at a time.', {}));
  K('husk', { mods: { no_bleed: 1, no_poison: 1, soft: 50 } }, A('Hook', 'sickle', ['Billhook', 'sickle'], 'Prepares for 1.2s, then deals 170% damage and applies 3 Bleed.', { cd: 7.5, wind: 1.2, fx: [hit('enemy', 170, { with: [ap('bleed', 3)] })] }),
    A('Straw', 'wheat', ['Padded Coat', 'armour:straw'], 'Immune to Bleed and Poison. Takes 50% more damage from fire and Burn.', {}));
  K('crow', {}, A('Go for the Eyes', 'eye', ['Sand in the Eyes', 'bag'], 'Deals 110% damage to the lowest-HP hero and applies Blind for 3s.', { cd: 9, fx: [hit('weak', 110, { shot: 1, with: [t('blind', 3)] })] }),
    A('Carrion', 'feather:indigo', ['Trophy', 'skull:bone'], 'When a hero dies: +40% Attack Speed.', { on: [on('foedown', buff('self', 'as', 40, 99, { max: 2 }))] }));
  K('tarback', {}, A('Tar Shell', 'shield:coal', ['Hold the Line', 'shield'], 'Shields itself and Taunts all heroes for 3s.', { cd: 11, fx: [shield('self', 14), { do: 'taunt', t: 3, to: 'self' }] }),
    A('Sticky', 'drop:coal', ['Shove Back', 'fist:iron'], 'When hit: 20% chance to slow the attacker by 20% for 3s.', { on: [on('hurt', buff('tgt', 'as', -20, 3), { chance: 20 })] }));
  K('ashwife', {}, A('Smear of Ash', 'plus:ash', ['Poultice', 'plus'], 'Prepares for 1.5s, then heals the lowest-HP enemy for a lot. Interrupt it.', { cd: 9, wind: 1.5, fx: [heal('ally', 270)] }),
    A('Hex', 'ember', ['Bitter Medicine', 'potion'], 'Deals 90% damage to a random hero. Applies 2 Burn and Rot for 5s.', { cd: 11, fx: [hit('random', 90, { col: 'fire', with: [ap('burn', 2), t('rot', 5)] })] }));
  K('cinderling', {}, A('Pop', 'flame', ['Dropped Torch', 'flame'], 'On death: deals 110% damage and applies 2 Burn to a random hero.', { on: [on('death', hit('random', 110, { col: 'fire', with: [ap('burn', 2)] }))] }));
  K('rustknight', {}, A('Long Sweep', 'axe:rust', ['Timber', 'axe'], 'Prepares for 1.6s, then deals 150% damage to the front row.', { cd: 9, wind: 1.6, fx: [hit('front', 150)] }),
    A('Rust', 'armour:rust', ['Notched Axe', 'armour:rust'], 'Attacks apply 1 Sunder.', { on: [on('hit', ap('sunder', 1))] }), A('Stoke', 'flame', ['Second Breath', 'flame'], 'Below 35% HP: +45% Attack Speed.', { on: [on('low', buff('self', 'as', 45, 20))] }));
  K('drummer', {}, A('War Drum', 'bell:rust', ['Alarm Bell', 'bell'], 'All enemies gain +30% Attack Speed and +12% damage for 6s.', { cd: 8, fx: [buff('allies', 'as', 30, 6), buff('allies', 'dmgP', 12, 6)] }),
    A('Out of Step', 'boot:dark', ['Sudden Silence', 'bell:ash'], 'When he dies: all other enemies attack 35% slower for 5s.', { on: [on('death', buff('allies', 'as', -35, 5))] }));
  K('digger', {}, A('Dig Up', 'skull:bone', ['Next in Line', 'person'], 'When another enemy dies: another one takes its place. Kill him first.', { on: [on('allydown', { do: 'summon', unit: 'dugup', pct: 100, cap: 3, delay: .6 })] }),
    A('Mouthful of Dirt', 'bag:moss', ['Long Speech', 'scroll'], 'Silences a random hero for 2.5s.', { cd: 11, fx: [t('silence', 2.5, 'random')] }));
  K('powder', {}, A('Fuse', 'flame', ['Lit Barrel', 'flame'], 'Explodes after 11s: 170% damage and 2 Burn to all heroes. Stuns and freezes stop the clock.', { cd: 11, fixed: 1, hold: 1, fx: [hit('all', 170, { col: 'fire', with: [ap('burn', 2)] }), { do: 'selfkill' }] }));

  // ============================== second region
  K('acolyte', { mods: { shieldStart: 15 } }, A('Candlefall', 'candle', ['Arcane Rain', 'orb'], 'Prepares for 1.6s, then deals 85% Magic damage to all heroes.', { cd: 9.5, wind: 1.6, fx: [hit('all', 85, { col: 'gold' })] }),
    A('Blessed Wax', 'shield:wax', ['Mage Armor', 'shield:arcane'], 'Starts combat with a shield worth 15% Max HP.', {}));
  K('bellcrab', {}, A('Toll', 'bell', ['Ringing Blow', 'bell'], 'Prepares for 1.3s, then stuns a hero for 1.5s and shields itself.', { cd: 10, wind: 1.3, fx: [stun(1.5, 'enemy'), shield('self', 12)] }),
    A('Cracked Bell', 'bell:ash', ['Dented Helmet', 'helm'], 'When its shield breaks: Weakens all heroes for 2s.', { on: [on('shieldbreak', t('weak', 2, 'all'), { cd: 4 })] }));
  K('eel', {}, A('Lure', 'lantern', ['Flourish', 'sword'], 'Strikes a back row hero for 130% damage and Marks them for 4s.', { cd: 9, fx: [hit('back', 130, { leap: 1, with: [t('mark', 4)] })] }),
    A('Slippery', 'wave', ['Riposte', 'sword:gold'], 'On dodge: strikes back for 60% damage.', { on: [on('dodge', hit('tgt', 60), { cd: .8 })] }));
  K('choir', {}, A('Low Hymn', 'skull', ['Hymn of Shame', 'scroll'], 'Prepares for 1.8s, then Silences all heroes for 2s. Interrupt it.', { cd: 12, wind: 1.8, fx: [t('silence', 2, 'all')] }),
    A('High Hymn', 'bolt', ['Hymn of War', 'banner'], 'All enemies gain +22% Attack Speed for 5s.', { cd: 12, fx: [buff('allies', 'as', 22, 5)] }));
  K('waxsaint', {}, A('Warm Wax', 'plus:wax', ['Field Medicine', 'plus:gold'], 'Loses 6% of its HP to heal all enemies.', { cd: 7, fx: [{ do: 'pay', pct: 6 }, heal('allies', 115)] }),
    A('Soft', 'drop:wax', ['No Armor', 'robe:linen'], 'Takes 50% more damage from fire and Burn.', {}));
  E.waxsaint.mods = { soft: 50 };
  K('anchor', {}, A('Drag Under', 'anchor', ['Hook and Drag', 'spear'], 'Prepares for 1.8s, then deals 230% damage to the highest-HP hero and stuns it for 1.2s.', { cd: 10, wind: 1.8, fx: [hit('strong', 230, { with: [stun(1.2)] })] }),
    A('Dead Weight', 'mace:iron', ['Long Reach', 'spear:iron'], 'Every 3rd attack also hits the whole front row for 50% damage.', { on: [on('hit', hit('front', 50), { nth: 3 })] }));
  K('tallow', {}, A('Drip', 'candle', ['For My Lord', 'heart'], 'On death: heals another enemy.', { on: [on('death', heal('ally', 120))] }));
  K('siren', {}, A('Lullaby', 'wave', ['Befuddle', 'spiral:cyan'], 'Prepares for 1.5s, then adds 2.5s to the cooldowns of all heroes.', { cd: 11, wind: 1.5, fx: [{ do: 'delay', to: 'all', t: 2.5 }] }),
    A('Undertow', 'drop:ice', ['Cold Rhyme', 'snow'], 'Deals 110% damage to a random hero and applies 3 Chill.', { cd: 8, fx: [hit('random', 110, { col: 'ice', with: [ap('chill', 3)] })] }));
  K('mound', { mods: { soft: 50 } }, A('Fall Apart', 'candle', ['Everyone Out', 'bag'], 'On death: 3 small ones climb out.', { on: [on('death', [1, 2, 3].map(() => ({ do: 'summon', unit: 'mite', pct: 100, cap: 3 })))] }),
    A('Swallow', 'drop:wax', ['Run Over', 'gear'], 'Stuns a hero for 1.2s and heals itself for 8% Max HP. Takes 50% more damage from fire and Burn.', { cd: 12, fx: [stun(1.2, 'enemy'), heal('self', 8, HPX)] }));
  K('spinecrab', {}, A('Bristle', 'armour:rust', ['Spiked Wall', 'armour:rust'], 'Taunts and gains a lot of Thorns for 4s. Spells and damage over time are safe.', { cd: 9, fx: [buff('self', 'thorns', 9, 4, { scale: 1 }), { do: 'taunt', t: 4, to: 'self' }] }),
    A('Loose Needles', 'thorn:bone', ['Caltrops', 'thorn:iron'], 'Every 8th hit it takes: deals 45% damage and applies 1 Bleed to all heroes.', { on: [on('hurt', hit('all', 45, { with: [ap('bleed', 1)] }), { nth: 8 })] }));

  // ============================== third region
  K('grafted', { mods: { soft: 40 } }, A('Grow Over', 'armour:wood:moss', ['Litany of Iron', 'armour:gold'], 'Gains +18 Armor and heals 4% Max HP each cast. Sunder it or kill it fast.', { cd: 9, fx: [buff('self', 'arm', 18, 99), heal('self', 4, HPX)] }),
    A('Dry Wood', 'flame', ['Oiled Robes', 'flame'], 'Takes 40% more damage from fire and Burn.', {}));
  K('petalwing', {}, A('Dust', 'feather', ['Shouting', 'scroll'], 'Attacks have a 20% chance to Blind for 1.5s.', { on: [on('hit', t('blind', 1.5), { chance: 20 })] }));
  K('heron', {}, A('Spear', 'spear:bone', ['Open Palm', 'hand'], 'Stands still for 1s, then deals 210% damage to a back row hero.', { cd: 8.5, wind: 1, fx: [hit('back', 210, { leap: 1 })] }),
    A('Somewhere Else', 'wing', ['Calm Mind', 'moon:ice'], 'On dodge: +12% Attack Speed for the rest of combat (max 5 stacks).', { on: [on('dodge', buff('self', 'as', 12, 99, { max: 5 }))] }));
  K('hivekeeper', {}, A('Honey', 'drop:gold', ['Blessing', 'plus:gold'], 'Prepares for 1.4s, then heals all enemies.', { cd: 8, wind: 1.4, fx: [heal('allies', 135)] }),
    A('Loose the Hive', 'web:gold', ['Swinging Censer', 'sun'], 'Hits random heroes 4 times for 45% damage. Each hit applies 1 Poison and Rot for 2s.', { cd: 11, fx: [hit('random', 45, { times: 4, with: [ap('poison', 1), t('rot', 2)] })] }));
  K('sapwitch', {}, A('Bad Graft', 'leaf:venom', ['Curse of Frailty', 'skull:venom'], 'Deals 90% damage to the highest-HP hero. Applies 5 Poison and Rot for 6s.', { cd: 9, fx: [hit('strong', 90), ap('poison', 5, 'last'), t('rot', 6, 'last')] }),
    A('Deep Roots', 'tree', ['Warded Robes', 'robe:arcane'], 'Debuffs have a 35% chance not to stick.', {}));
  E.sapwitch.mods = { resist: 35 };
  K('glassstag', {}, A('Lowered Head', 'shard:bone', ['Shield Charge', 'shield:gold'], 'Prepares for 1.8s, then deals 190% damage to the front row and interrupts attacks.', { cd: 10, wind: 1.8, fx: [hit('front', 190), { do: 'knock', to: 'last', n: 100 }] }),
    A('Brittle', 'shard', ['Martyr', 'sun:gold'], 'At 50% HP: +35% damage, but takes 25% more.', { on: [on('half', [buff('self', 'dmgP', 35, 99), buff('self', 'drP', -25, 99)])] }));
  K('stalker', {}, A('Ambush', 'eye:ash', ['Silver Blade', 'sword:ice'], 'Vanishes for 2s, then hits the lowest-HP hero for 180% damage.', { cd: 9, fx: [{ do: 'stealth', t: 2.2, to: 'self' }, hit('weak', 180, { leap: 1, delay: 2.3 })] }),
    A('In Wait', 'leaf', ['In Hiding', 'hood'], 'Starts combat in Stealth.', { on: [on('start', { do: 'stealth', t: 3, to: 'self' })] }));
  K('warden', {}, A('Canopy', 'shield:wood', ['Sanctuary', 'shield:gold'], 'Gives all enemies a Shield worth 13% of their Max HP.', { cd: 9, fx: [{ do: 'shield', to: 'allies', pow: 'their', pct: 13 }] }),
    A('Old Law', 'tree', ['Lantern Light', 'lantern'], 'While alive: all enemies take 10% less damage.', { on: [on('tick', buff('allies', 'drP', 10, 1.6), { every: 1 })] }));
  K('rotpod', {}, A('Burst', 'web:venom', ['Martyrdom', 'flame'], 'On death: applies 4 Poison and Rot for 5s to the front row.', { on: [on('death', [ap('poison', 4, 'front'), t('rot', 5, 'front')])] }));

  // ============================== after a win
  K('reaper', {}, A('Glean', 'sickle', ['Finish It', 'dagger'], 'Prepares for 1.4s, then deals 260% damage to the lowest-HP hero.', { cd: 8, wind: 1.4, fx: [hit('weak', 260, { leap: 1 })] }),
    A('Harvest', 'skull:arcane', ['Trophy', 'skull'], 'On kill: heals 40% HP and gains +25% Power (max 4 stacks).', { on: [on('kill', [heal('self', 40, HPX), buff('self', 'powerP', 25, 99, { max: 4 })])] }));
  K('emptysaint', { mods: { resist: 50 } }, A('Absolution', 'sun:ice', ['Banish', 'sun:ice'], 'Removes all debuffs from all enemies and heals them.', { cd: 7, fx: [{ do: 'cleanse', to: 'allies' }, heal('allies', 80)] }),
    A('Hollow', 'mask', ['Unimpressed', 'mask'], 'Debuffs have a 50% chance not to stick.', {}));
  K('colossus', {}, A('Gathering Weight', 'hourglass', ['Crowd Favorite', 'banner:gold'], 'Every 4s: +14% Power (max 12 stacks).', { on: [on('tick', buff('self', 'powerP', 14, 99, { max: 12 }), { every: 4 })] }),
    A('Ground Slam', 'mace:stone', ['Showstopper', 'mace'], 'Prepares for 2s, then deals 200% damage to the front row and stuns for 1s. If this is broken, it loses all gathered Power.', { cd: 12, wind: 2, shed: 1, fx: [hit('front', 200, { with: [stun(1)] })] }));

  // ============================== bosses: their big hits can be seen coming, and broken
  const W = (id, i, wind, text, f) => { const a = E[id].ab[i]; a.wind = wind; a.text = text; if (f) f(a); };
  W('grist', 0, 1.8, 'Prepares for 1.8s, then deals 160% damage to the front row and stuns for 1s.', a => { a.fx[0].pct = 160; a.fx[0].with = [stun(1)]; });
  W('abbess', 0, 1.8, 'Prepares for 1.8s, then deals 115% damage to all heroes and applies 3 Chill.', a => { a.fx[0].pct = 115; a.fx[0].with = [ap('chill', 3)]; });
  W('rootking', 1, 1.8, 'Shields himself, prepares for 1.8s, then deals 145% damage to the front row and stuns for 1s.', a => { a.fx[1].pct = 145; a.fx[1].with = [stun(1)]; });
  W('houndmother', 1, 1.4, 'Prepares for 1.4s, then bites the lowest-HP hero for 180% damage, Marks it and applies 4 Bleed.', a => { a.fx[0].pct = 180; a.fx[0].with = [t('mark', 5), ap('bleed', 4)]; });
  W('choirmaster', 0, 2, 'Prepares for 2s, then Silences all heroes for 2s and adds 2.5s to their cooldowns.', a => { a.fx = [{ do: 'delay', to: 'all', t: 2.5 }, t('silence', 2, 'all')]; });
  W('palestag', 0, 1.6, 'Prepares for 1.6s, then deals 230% damage to the highest-HP hero, stuns it for 1.2s and interrupts attacks.', a => { a.fx[0].pct = 230; a.fx[0].with = [stun(1.2)]; });
  W('miller', 0, 1.8, 'Prepares for 1.8s, then deals 110% damage to all heroes. Weakens them for 2s and applies Rot for 4s.', a => { a.fx = [hit('all', 110, { el: 'shadow' }), t('weak', 2, 'all'), t('rot', 4, 'all')]; });
  E.chaff.ab[0].fx[0].with.push(t('blind', 1.5)); E.chaff.ab[0].text = 'Hits random heroes 4 times for 60% damage. Each hit applies 1 Bleed and Blind for 1.5s.';
})(globalThis.HM = globalThis.HM || {});
