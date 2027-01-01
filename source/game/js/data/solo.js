/* WALKING ALONE: one hero for the whole run. Recruit rooms become Solitude rooms, where the hero learns one lesson out of three.
   Every lesson also brings Resolve (health and Power), levels and ability points: see SOLO.
   A lesson: aura or on = its effect; max = how often it can be learned; lock = opened by a tree node; need = sub, mast or pin must be chosen first.
   give: what it does in run.js and rules.js. calling = the skills of another subclass, trade = of another class. */
(function (HM) {
  'use strict';
  const { hit, heal, shield, cdr, summon, hide, on } = HM.FX, L = HM.LESSONS = {}, l = (id, name, icon, text, eff, o) => { L[id] = { name, icon, text, max: 1, ...eff, ...o }; }, a = m => ({ aura: m }), M = { max: 3 };
  HM.SOLO = { baseHp: 76, basePower: 26, hp: 15, power: 6, lvl: 1, pts: 1, offers: 3, boss: 1, start: 1, own: 1.25, crowd: [2.6, 6.2, 5, 4, 3, 2.6], short: 4, gate: 4, marks: 2, lean: { healer: 42, archer: 16, assassin: 0, fighter: 0, mage: 0 } }; // base*: from the first step; hp, power: added by every lesson (in percent); lean: extra Power for classes made for company
  // ---- may be learned up to three times
  l('thick', 'Thick Skin', 'heart', '+30% health.', a({ hpP: 30 }), M); l('grip', 'A Firm Grip', 'fist', '+18% Power.', a({ powerP: 18 }), M); l('drill', 'Daily Drill', 'daggers', '+22% attack speed.', a({ as: 22 }), M); l('mutter', 'Talking to Yourself', 'hourglass', '+22% haste.', a({ haste: 22 }), M);
  l('scars', 'Old Scars', 'shield:stone', 'Takes 9% less damage.', a({ drP: 9 }), M); l('appetite', 'Long Appetite', 'fang', '+7% leech.', a({ ls: 7 }), M); l('sleeper', 'A Light Sleeper', 'candle', 'Recovers 20% more health after fights.', a({ restP: 20 }), { max: 2 }); l('aim', 'Steady Breath', 'target', '+14% crit chance.', a({ crit: 14 }), M);
  l('study', 'Night Study', 'star', 'Three ability points at once.', { points: 3 }, M);
  // ---- new skills
  l('calling', 'Second Calling', 'book:gold', 'Learns the skills of another subclass, with 2 ability points.', { give: 'calling' }, { need: 'sub', max: 2 }); l('trade', 'Another Trade', 'hand:gold', 'Learns the skills of another class.', { give: 'trade' }, { max: 2 }); l('truth', 'Deeper Still', 'orb:gold', 'One more skill may be awakened.', { give: 'deep' }, { max: 2 });
  // ---- once each
  l('bothways', 'Both Ways', 'spiral:gold', 'Has every open mastery of the subclass at once.', { give: 'masts' }, { need: 'mast' }); l('kit', 'Packed for Two', 'daggers:gold', 'May hold a second weapon in the off hand, at half its stats and its full effect.', { give: 'offhand' }); l('hook', 'One More Hook', 'ring:gold', 'Uses one more relic.', { give: 'relic' });
  l('doorway', 'Back to the Wall', 'shield:gold', 'Starts each fight with a shield worth 200% Power.', { on: [on('start', shield('self', 200))] }); l('momentum', 'Next', 'boot', 'Kills shorten cooldowns by 1.5s.', { on: [on('kill', cdr(1.5))] });
  // ---- opened in the tree
  l('echo', 'Say It Twice', 'orb:cyan', 'Abilities have a 25% chance to happen twice.', a({ echo: 25 }), { lock: 'solo_a' }); l('spoils', 'To the Last One Standing', 'drop', 'Kills heal 90% Power.', { on: [on('kill', heal('self', 90))] }, { lock: 'solo_a' });
  l('ownshadow', 'Your Own Shadow', 'mask:dark', 'A shadow with 60% of your strength starts each fight beside you.', { on: [on('start', summon('shade', 60, 1))] }, { lock: 'solo_a' }); l('bruiser', 'Nothing Left to Lose', 'flame:blood', 'Up to +45% damage as health is lost.', a({ rage: 45 }), { lock: 'solo_a' });
  l('summits', 'Two Summits', 'crown:gold', 'Has both pinnacles of the subclass.', { give: 'pins' }, { need: 'pin', lock: 'solo_b' }); l('bramble', 'Leave Me Be', 'thorn', 'Each attack taken returns 45% of armour as thorns.', a({ armThorns: 45 }), { lock: 'solo_b' });
  l('unseen', 'Nobody\'s There', 'eye:dark', 'Kills hide this hero for 1.5s.', { on: [on('kill', hide(1.5))] }, { lock: 'solo_b' }); l('chain', 'Small Accidents', 'spark:gold', '+50% reaction damage.', a({ reactP: 50 }), { lock: 'solo_b' });
  void hit;
  /** 'calling:needler' -> [lesson, 'needler'] */
  HM.lessonOf = id => { const [k, w] = String(id).split(':'); return [L[k], w, k]; };
  const whoOf = { calling: w => HM.SUBS[w], trade: w => HM.CLASSES[w] };
  HM.lessonInfo = id => { const [d, w, k] = HM.lessonOf(id), q = whoOf[k] && whoOf[k](w); return { name: q ? d.name + ': ' + q.name : d.name, icon: d.icon, text: q ? (k === 'trade' ? '' : '2 ability points. ') + 'Learns the skills of the ' + q.name + ': ' + q.row.map(x => HM.ABILITIES[x].name).join(', ') + '.' : d.text }; };
  HM.lessonOk = id => { const [d, w, k] = HM.lessonOf(id); return !!d && Object.prototype.hasOwnProperty.call(L, k) && (whoOf[k] ? !!(w && whoOf[k](w)) : w === undefined); };
})(globalThis.HM = globalThis.HM || {});
