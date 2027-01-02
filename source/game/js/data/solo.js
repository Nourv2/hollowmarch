/* WALKING ALONE: one hero for the whole run. Recruit rooms become Solitude rooms, where the hero learns one lesson out of three.
   Every lesson also brings Resolve (health and Power), levels and ability points: see SOLO.
   A lesson: aura or on = its effect; max = how often it can be learned; lock = opened by a tree node; need = sub, mast or pin must be chosen first.
   give: what it does in run.js and rules.js. calling = the skills of another subclass, trade = of another class. */
(function (HM) {
  'use strict';
  const { hit, heal, shield, cdr, summon, hide, on } = HM.FX, L = HM.LESSONS = {}, l = (id, name, icon, text, eff, o) => { L[id] = { name, icon, text, max: 1, ...eff, ...o }; }, a = m => ({ aura: m }), M = { max: 3 };
  HM.SOLO = { baseHp: 76, basePower: 26, hp: 15, power: 6, lvl: 1, pts: 1, offers: 3, boss: 1, start: 1, own: 1.25, crowd: [2.6, 6.2, 5, 4, 3, 2.6], short: 4, gate: 4, marks: 2, lean: { healer: 42, archer: 16, assassin: 9, fighter: 0, mage: 0 } }; // base*: from the first step; hp, power: added by every lesson (in percent); lean: extra Power for classes made for company
  // ---- may be learned up to three times
  l('thick', 'Thick Skin', 'heart', '+30% Max HP.', a({ hpP: 30 }), M); l('grip', 'Brute Force', 'fist', '+18% Power.', a({ powerP: 18 }), M); l('drill', 'Weapon Drills', 'daggers', '+22% Attack Speed.', a({ as: 22 }), M); l('mutter', 'Deep Focus', 'hourglass', '+22% Haste.', a({ haste: 22 }), M);
  l('scars', 'Battle Scars', 'shield:stone', 'Take 9% less damage.', a({ drP: 9 }), M); l('appetite', 'Vampirism', 'fang', '+7% Lifesteal.', a({ ls: 7 }), M); l('sleeper', 'Fast Recovery', 'candle', '+20% HP recovered after combat.', a({ restP: 20 }), { max: 2 }); l('aim', 'Steady Breath', 'target', '+14% Crit Chance.', a({ crit: 14 }), M);
  l('study', 'Training', 'star', '+3 ability points.', { points: 3 }, M);
  // ---- new skills
  l('calling', 'Extra Skillset', 'book:gold', 'Learn the skills of another subclass. +2 ability points.', { give: 'calling' }, { need: 'sub', max: 2, lock: 'solo_a' }); l('trade', 'Multiclass', 'hand:gold', 'Learn the skills of another class.', { give: 'trade' }, { max: 2, lock: 'solo_b' }); l('truth', 'Enlightened', 'orb:gold', 'Awakenings cost 1 point instead of 2.', { give: 'deep' }, { max: 1, lock: 'solo_b' });
  // ---- once each
  l('bothways', 'Dual Mastery', 'spiral:gold', 'Unlocks every mastery of your subclass at the same time.', { give: 'masts' }, { need: 'mast', lock: 'solo_b' }); l('kit', 'Dual Wield', 'daggers:gold', 'Equip a 2nd weapon in your off hand (50% of its stats, full effect).', { give: 'offhand' }, { lock: 'solo_a' }); l('hook', 'Extra Relic', 'ring:gold', '+1 relic slot.', { give: 'relic' }, { lock: 'solo_a' });
  l('doorway', 'Opening Guard', 'shield:gold', 'Combat start: gain a shield worth 200% Power.', { on: [on('start', shield('self', 200))] }); l('momentum', 'Adrenaline', 'boot', 'On kill: reduce cooldowns by 1.5s.', { on: [on('kill', cdr(1.5))] });
  // ---- opened in the tree
  l('echo', 'Double Cast', 'orb:cyan', 'Abilities have a 25% chance to cast twice.', a({ echo: 25 }), { lock: 'solo_b' }); l('spoils', 'Kill Siphon', 'drop', 'On kill: heal 90% Power.', { on: [on('kill', heal('self', 90))] });
  l('ownshadow', 'Shadow Clone', 'mask:dark', 'Combat start: summon a shadow with 60% of your stats.', { on: [on('start', summon('shade', 60, 1))] }, { lock: 'solo_a' }); l('bruiser', 'Berserk', 'flame:blood', 'Deal more damage the lower your HP, up to +45%.', a({ rage: 45 }));
  l('summits', 'Twin Pinnacles', 'crown:gold', 'Unlocks both pinnacles of your subclass.', { give: 'pins' }, { need: 'pin', lock: 'solo_b' }); l('bramble', 'Spiked Armor', 'thorn', 'Gain Thorns equal to 45% of your Armor.', a({ armThorns: 45 }));
  l('unseen', 'Ghost', 'eye:dark', 'On kill: gain Stealth for 1.5s.', { on: [on('kill', hide(1.5))] }, { lock: 'solo_a' }); l('chain', 'Chain Reaction', 'spark:gold', '+50% Reaction damage.', a({ reactP: 50 }));
  void hit;
  /** 'calling:needler' -> [lesson, 'needler'] */
  HM.lessonOf = id => { const [k, w] = String(id).split(':'); return [L[k], w, k]; };
  const whoOf = { calling: w => HM.SUBS[w], trade: w => HM.CLASSES[w] };
  HM.lessonInfo = id => { const [d, w, k] = HM.lessonOf(id), q = whoOf[k] && whoOf[k](w); return { name: q ? d.name + ': ' + q.name : d.name, icon: d.icon, text: q ? (k === 'trade' ? '' : '2 ability points. ') + 'Learn the skills of the ' + q.name + ': ' + q.row.map(x => HM.ABILITIES[x].name).join(', ') + '.' : d.text }; };
  HM.lessonOk = id => { const [d, w, k] = HM.lessonOf(id); return !!d && Object.prototype.hasOwnProperty.call(L, k) && (whoOf[k] ? !!(w && whoOf[k](w)) : w === undefined); };
})(globalThis.HM = globalThis.HM || {});
