/* THE TUTORIAL: short pointers, each shown once, when its moment comes. On or off in Settings > Play; new players are asked before their first run.
   A lesson: id, when() says whether its moment is here, steps = [selector of what to light up (or null), title, text]. Steps whose target is not on the screen are left out.
   over: may open on top of a window (the subclass choice is one). Seen lessons are kept in meta.tips as t_<id>. */
(function (HM) {
  'use strict';
  const UI = HM.UI, h = UI.h, run = () => HM.state.run, at = s => UI.screen === s, q = s => UI.app().querySelector(s), room = t => at('room') && run() && run().room && run().room.type === t, sheet = s => !!q('.sheet ' + s), before = () => at('fight') && !!q('.act .btn.glow'), type = () => run() && run().room && run().room.type;
  const L = [
    ['pick', () => at('pick'), [['.tabs5', 'Pick a class', 'This is your starting hero. Fighter is the easiest to learn.'], ['.glance', 'Skills', 'Each class has 5 skills. You start with the first one. Tap a skill to read it.'], ['.rfoot', 'Ready?', 'Start the run when you have picked your hero.']]],
    ['map', () => at('map'), [[null, 'The map', 'Climb to the boss at the top. You can only move up, one row at a time.'], ['.node.can', 'Your next move', 'Glowing nodes are where you can go now. Tap one to travel.'], ['.legend', 'Legend', 'Shows what every icon means. You can also tap any node to see what it is.'], ['.party', 'Your party', 'Tap a hero to open skills and gear. A red number means unspent points.']]],
    ['fight', before, [['.fight canvas:first-child', 'Formation', 'Drag heroes to move them. The front row takes most attacks, so keep squishy heroes in the back.'], ['.fchips', 'Combat controls', 'Change the speed, open the damage chart or pause.'], ['.act', 'Combat is automatic', 'Heroes attack and use their skills by themselves. Your job is the build and the formation.']]],
    ['elite', () => before() && type() === 'elite', [[null, 'Elite fight', 'One enemy here is much stronger and has a special trait. Tap it to read what it does. Better loot if you win.']]],
    ['boss', () => before() && type() === 'boss', [[null, 'Boss fight', 'Tap the boss to read its abilities before you start. Winning gives 2 team points.']]],
    ['reward', () => room('reward'), [['.rbody', 'Rewards', 'You gain gold, embers and XP, and sometimes an item. Heroes also recover some HP.'], ['.party', 'Level up', 'Heroes get 1 ability point every 2 levels. Tap a hero to spend it.']]],
    ['skills', () => sheet('.abs'), [['.sheet .abs', 'Learning skills', 'Each skill has 3 ranks and each rank costs 1 point. You cannot max everything, so focus on a few.'], ['.sheet .ab', 'Details', 'Tap a skill to see what it does and what the next rank adds. Tap bold words to see what they mean.'], [null, 'Awakening', 'A skill at max rank can be awakened for 2 points. You choose 1 of 2 bonus effects.']]],
    ['gear', () => sheet('.inv') || sheet('.doll'), [[null, 'Gear', 'Drag items onto a hero, or tap one to compare it. "Equip best for all" does it for you.'], [null, 'Spare items', 'Sell items at a shop for gold, or dismantle them for embers. Embers upgrade your gear.']]],
    ['team', () => run() && run().docPts > 0 && at('map') && !q('.sheet'), [['.party .col', 'Team points', 'You have a team point. Open Team to spend it on a buff for the whole party.']]],
    ['sub', () => !!q('.modal .subl'), [[null, 'Subclass', 'A big choice. A subclass adds 4 skills and a passive, and decides how this hero plays. At level 15 you add a second one.']], 1],
    ['recruit', () => room('recruit'), [['.choices', 'Recruit or power up', 'Add a new hero to the party, or make one of your heroes stronger instead. You get this choice at every recruit room.']]],
    ['solitude', () => room('solitude'), [[null, 'Lessons', 'You are playing solo, so this room gives a lesson: a permanent upgrade for your hero.']]],
    ['heal', () => room('heal'), [[null, 'Campfire', 'Heal the whole party, or train one hero for an ability point.']]],
    ['forge', () => room('forge'), [[null, 'Forge', 'Upgrade an item for free, or spend embers to raise its rarity.']]],
    ['shop', () => room('shop'), [[null, 'Shop', 'Buy items with gold, or sell what you do not need.']]],
    ['treasure', () => room('treasure'), [[null, 'Treasure', 'Take one item. Tap it to see which hero it fits.']]],
    ['keepsake', () => room('keepsake'), [[null, 'Keepsake', 'A buff for the whole party that lasts the entire run.']]],
    ['shrine', () => room('shrine'), [[null, 'Shrine', 'A strong boon that comes with a curse. You can also leave without one.']]],
    ['event', () => room('event'), [[null, 'Encounter', 'Each choice says what it can give or cost. Risky ones can go wrong.']]],
    ['end', () => at('victory') || at('defeat'), [[null, 'End of the run', 'Win or lose, every run gives Marks. Spend them in the tree on permanent upgrades.']]],
    ['tree', () => at('meta'), [[null, 'The tree', 'Marks are spent here and the upgrades are permanent. Drag to move, pinch to zoom, tap a node to read it.'], [null, 'What to buy', 'The big octagons unlock new subclasses. Deeper nodes are stronger. You can refund everything for free, so try things out.']]],
    ['goals', () => at('title') && HM.state.meta.runs > 0, [['.gls', 'Goals', 'Long-term objectives that pay Marks and Crowns. The next ones are shown at the bottom.']]],
    ['oaths', () => at('pick') && HM.state.meta.runs > 0, [['.oathp', 'Oaths', 'Oaths change the rules of a run. They make it harder or stranger, and give more Marks.']]],
    ['throne', () => at('throne'), [[null, 'The throne', 'You earn 1 Crown for every full run you win. Spend them here on big permanent unlocks.']]],
  ].map(([id, when, steps, over]) => ({ id, when, steps, over }));
  HM.TUTORIAL = L.map(l => 't_' + l.id);
  const seen = l => HM.state.meta.tips['t_' + l.id];
  /** start over: every lesson is new again */
  UI.restartTutorial = () => { for (const k of HM.TUTORIAL) delete HM.state.meta.tips[k]; UI.save(); };
  const off = () => { HM.state.settings.tutorial = false; HM.Save.keepSettings(); UI.save(); };
  const shownAt = (sel, m) => { const e = sel && q(sel); if (!e || m.contains(e)) return null; const r = e.getBoundingClientRect(), a = UI.app().getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.bottom > a.top && r.top < a.bottom ? { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height, H: a.height, W: a.width } : null; };
  let open = null;
  const teach = l => {
    const m = open = UI.modal(), p = m.firstChild, spot = h('i.spot'); m.sticky = true; m.classList.add('coach'); m.prepend(spot); const steps = l.steps.filter(s => !s[0] || shownAt(s[0], m)); let i = 0;
    const done = () => { HM.state.meta.tips['t_' + l.id] = 1; UI.save(); m.remove(); open = null; };
    const draw = () => { const [sel, title, text] = steps[i], b = shownAt(sel, m), last = i === steps.length - 1;
      if (b) { const g = 6, y = Math.max(2, b.y - g), x = Math.max(2, b.x - g), y2 = Math.min(b.H - 2, b.y + b.h + g), x2 = Math.min(b.W - 2, b.x + b.w + g); spot.style.cssText = `left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px`; } else spot.style.cssText = 'left:50%;top:-20px;width:0;height:0;border:0';
      const low = b && b.y + b.h / 2 > b.H / 2, room = b ? (low ? b.y : b.H - b.y - b.h) : 0; m.classList.toggle('up', !!b && low && room > 190); m.classList.toggle('down', !!b && !low && room > 190); const cs = getComputedStyle(m); p.style.marginTop = m.classList.contains('down') ? Math.max(0, b.y + b.h + 16 - parseFloat(cs.paddingTop)) + 'px' : ''; p.style.marginBottom = m.classList.contains('up') ? Math.max(0, b.H - b.y + 16 - parseFloat(cs.paddingBottom)) + 'px' : '';
      UI.put(p, h('div.row.between', null, h('h3', null, title), steps.length > 1 ? h('span.small.dim', null, i + 1 + ' / ' + steps.length) : null), h('p', null, text), h('div.row', null, h('button.btn.sm.ghost', { on: () => { off(); done(); UI.toast('Tutorial off. Turn it on again in Settings'); } }, 'Skip tutorial'), h('button.btn.pri.grow', { on: () => { if (last) done(); else { i++; draw(); } } }, last ? 'Got it' : 'Next')));
      const f = p.querySelector('.pri'); if (f) f.focus({ preventScroll: true }); };
    if (steps.length) draw(); else done();
  };
  /* looks around a few times a second; a finger on the screen is never interrupted */
  let held = false; for (const [k, v] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false]]) addEventListener(k, () => { held = v; }, true);
  setInterval(() => {
    if (!HM.state || document.hidden || held || !HM.set('tutorial')) return; const top = q('.modal'); if (open && !open.isConnected) open = null; if (open) return;
    const l = L.find(x => !seen(x) && (x.over ? top && UI.app().querySelectorAll('.modal').length === 1 : !top) && x.when()); if (l) teach(l);
  }, 450);
  /** asked once, before the very first run */
  UI.askTutorial = go => { const m = HM.state.meta; if (m.runs > 0 || m.tips.asked || m.tips.welcome || HM.set('tutorial')) return go(); const w = UI.modal(h('h3', null, 'First time playing?'), h('p', null, 'The tutorial explains things as they come up during your first run. You can turn it on or off in Settings.'), h('div.row', null, h('button.btn.ghost.grow', { on: () => end(false) }, 'No tutorial'), h('button.btn.pri.grow', { on: () => end(true) }, 'Show me'))); w.sticky = true; const end = v => { m.tips.asked = 1; HM.state.settings.tutorial = v; HM.Save.keepSettings(); UI.save(); w.remove(); go(); }; };
})(globalThis.HM = globalThis.HM || {});
