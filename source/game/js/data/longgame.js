/* THE LONG GAME: what keeps a full tree interesting. Everything here is read from and written to the saved meta.
   CURSES stack in the regions after a win. CONTRACTS are three small jobs that are replaced when done. MASTERY ranks grow by playing a class or subclass.
   LEGACY is an endless use for Marks. */
(function (HM) {
  'use strict';
  // ---- curses: one comes with every region after the third. Same keys as a difficulty level (data/ladder.js), and chp / cdmg for enemy HP and damage
  const C = HM.CURSES = {}, c = (id, name, icon, text, eff) => { C[id] = { name, icon, text, ...eff }; };
  c('bulk', 'Overgrown', 'heart:blood', 'Enemies have +30% HP.', { chp: 30 });
  c('fury', 'Bloodthirst', 'fang', 'Enemies deal +22% damage.', { cdmg: 22 });
  c('haste', 'Stampede', 'boot:blood', 'Enemies have +25% Attack Speed and Haste.', { foe: { as: 25, haste: 25 } });
  c('plate', 'Iron Hide', 'armour:blood', 'Enemies take 12% less damage.', { foe: { drP: 12 } });
  c('leech', 'Parasites', 'drop', 'Enemies have +15% Lifesteal.', { foe: { ls: 15 } });
  c('crit', 'Cruel Edge', 'daggers', 'Enemies have +25% Crit Chance.', { foe: { crit: 25 } });
  c('swarm', 'Infestation', 'arrows', 'Every fight is a horde.', { horde: 100 });
  c('kings', 'Royal Guard', 'crown:blood', 'Elites and bosses have +30% HP and damage.', { elite: 30, boss: 30 });
  c('wounds', 'Festering Wounds', 'drop', 'Heroes recover 10% less HP after combat.', { rest: 10 });
  c('ash', 'Cold Ashes', 'fire', 'Resting at a campfire heals 20% less.', { camp: 20 });
  c('tired', 'Short Breath', 'hourglass:blood', 'Fatigue starts after 20s.', { fatigue: 20 });
  c('ghost', 'Fading Shapes', 'eye:ash', 'Enemies have +15% Dodge.', { foe: { dodge: 15 } });
  c('spikes', 'Cornered', 'claw:blood', 'Enemies deal more damage the lower their HP, up to +60%.', { foe: { rage: 60 } });
  c('poor', 'Debts', 'coin:iron', 'Shop prices +50%. -40% gold from combat.', { price: 50, gold: 40 });
  const memo = {}, KEYS = ['hp', 'dmg', 'elite', 'price', 'boss', 'rest', 'horde', 'gold', 'variant', 'camp', 'drop', 'guards'];
  /** all rules on a run: its difficulty and its curses */
  HM.lad = run => { const q = run.curses || []; if (!q.length) return HM.ladder(run.night); const key = run.night + ':' + q.join(); if (memo[key]) return memo[key]; const a = HM.ladder(run.night), o = { ...a, foe: { ...(a.foe || {}) }, chp: 0, cdmg: 0 }; for (const k of q) { const d = C[k]; if (!d) continue; for (const x of KEYS) if (d[x]) o[x] = (o[x] || 0) + d[x]; o.chp += d.chp || 0; o.cdmg += d.cdmg || 0; if (d.fatigue) o.fatigue = Math.min(o.fatigue || 99, d.fatigue); for (const x in d.foe || {}) o.foe[x] = (o.foe[x] || 0) + d.foe[x]; } o.camp = Math.min(40, o.camp); o.gold = Math.min(90, o.gold); return memo[key] = o; };

  // ---- mastery: points for every row climbed with a hero in the final party, more for wins and difficulty
  HM.MASTER = { steps: [40, 100, 180, 290, 440, 640, 900, 1250, 1700, 2300], marks: 10 };
  HM.rankOf = (m, k) => { const p = (m.skill || {})[k] || 0, S = HM.MASTER.steps; let r = 0; while (r < S.length && p >= S[r]) r++; return { rank: r, p, from: r ? S[r - 1] : 0, next: S[r] || null }; };
  const train = (m, r) => { const s = m.skill = m.skill || {}, gain = Math.round((r.stats.rows + (r.won ? r.short ? 10 : 25 : 0)) * (1 + .05 * r.night)), keys = new Set(); for (const h of r.party) { keys.add(h.cls); HM.subsOf(h).forEach(k => keys.add(k)); } let pay = 0; const ups = []; for (const k of keys) { const a = HM.rankOf(m, k).rank; s[k] = (s[k] || 0) + gain; const b = HM.rankOf(m, k).rank; for (let i = a + 1; i <= b; i++) pay += HM.MASTER.marks * i; if (b > a) ups.push([k, b]); } m.marks += pay; return { ups, pay }; };

  /** the weekly run: [row, Marks, Crowns], each once a week */
  HM.WEEK_PAY = [[14, 40, 0], [28, 80, 0], [42, 0, 1]];

  // ---- legacy: endless levels, each dearer than the last
  const L = HM.LEGACY = { power: { name: 'Might', icon: 'sword:gold', stat: 'powerP', per: 1, text: 'Power' }, hp: { name: 'Vigor', icon: 'heart:gold', stat: 'hpP', per: 1, text: 'Max HP' }, gold: { name: 'Fortune', icon: 'coin', stat: 'goldP', per: 2, text: 'gold from combat' }, xp: { name: 'Insight', icon: 'star:gold', stat: 'xpP', per: 1, text: 'XP' } };
  HM.LEGACY_AT = 120; // tree nodes owned before it opens
  HM.legacyOpen = m => m.tree.length >= HM.LEGACY_AT; HM.legacyCost = n => Math.round(120 * Math.pow(1.12, n) / 5) * 5;
  HM.buyLegacy = (m, k) => { const n = (m.legacy || {})[k] || 0, c = HM.legacyCost(n); if (!L[k] || !HM.legacyOpen(m) || m.marks < c) return false; m.marks -= c; (m.legacy = m.legacy || {})[k] = n + 1; return true; };
  HM.CROWN_MARKS = 150; HM.meltCrown = m => { if (m.crowns < 1) return false; m.crowns--; m.marks += HM.CROWN_MARKS; return true; };
  /** what a new run takes along: legacy levels and class ranks */
  HM.legacyFor = m => { const o = { lv: {}, cls: {} }; for (const k in L) if ((m.legacy || {})[k]) o.lv[k] = m.legacy[k]; for (const k in HM.CLASSES) { const r = HM.rankOf(m, k).rank; if (r) o.cls[k] = r; } return o; };

  // ---- contracts. t: id, name, icon, text(a, n), need, pay, ok: may it be offered, made(rng, m) -> a, got(run, a) -> progress of one finished run. sum: progress adds up over runs
  const K = HM.CONTRACTS = {}, k = (id, name, icon, o) => { K[id] = { name, icon, need: () => 1, ...o }; }, full = r => r.won && !r.short && !r.headstart, subsIn = r => r.party.flatMap(HM.subsOf), open = m => Object.keys(HM.SUBS).filter(s => HM.treeInfo(m.tree).subs.has(s)), nm = s => HM.SUBS[s].name, cl = c => HM.CLASSES[c].name, an = w => (/^[AEIOU]/.test(w) ? 'an ' : 'a ') + w, lvl = m => Math.max(0, Math.min(HM.NIGHTS.max, m.topped || 0)), two = (r, l) => { const a = r.pick(l), b = r.pick(l.filter(x => x !== a)); return a + '+' + b; };
  k('sub', 'Specialist', 'person:gold', { text: a => 'Win a run with ' + an(nm(a)) + ' in the party.', made: (r, m) => r.pick(open(m)), got: (r, a) => r.won && subsIn(r).includes(a) ? 1 : 0, pay: 90 });
  k('pair', 'Strange Friends', 'bond', { text: a => { const [x, y] = a.split('+'); return 'Reach row 28 with ' + an(nm(x)) + ' and ' + an(nm(y)) + '.'; }, made: (r, m) => two(r, open(m)), got: (r, a) => r.stats.best >= 28 && a.split('+').every(s => subsIn(r).includes(s)) ? 1 : 0, pay: 120, ok: m => open(m).length > 5 });
  k('cls', 'Show of Skill', 'flame:blood', { text: (a) => { const [c, n] = a.split('+'); return 'Win a full run on difficulty ' + n + ' or higher, starting with ' + an(cl(c)) + '.'; }, made: (r, m) => r.pick(Object.keys(HM.CLASSES)) + '+' + Math.max(1, lvl(m) - 1), got: (r, a) => full(r) && r.night >= +a.split('+')[1] && (r.first || r.party[0].cls) === a.split('+')[0] ? 1 : 0, pay: 180, ok: m => m.wins > 0 });
  k('oath', 'Sworn In', 'hand:ice', { text: a => 'Win a run with the oath ' + HM.OATHS[a].name + '.', made: (r, m) => r.pick(Object.keys(HM.OATHS).filter(x => x !== 'bareroad' && HM.oathOpen(m, x))), got: (r, a) => r.won && (r.oaths || []).includes(a) ? 1 : 0, pay: 160, ok: m => m.runs > 3 });
  k('kill', 'Pest Control', 'daggers', { text: (a, n) => 'Kill ' + n + ' enemies.', need: () => 400, sum: 1, got: r => r.stats.kills, pay: 80 });
  k('elite', 'Big Game', 'skull', { text: (a, n) => 'Defeat ' + n + ' Elites.', need: () => 12, sum: 1, got: r => r.stats.elites, pay: 90 });
  k('boss', 'Regicide', 'skull:gold', { text: (a, n) => 'Defeat ' + n + ' bosses.', need: () => 6, sum: 1, got: r => r.stats.bosses, pay: 90 });
  k('short', 'Errands', 'boot', { text: (a, n) => 'Win ' + n + ' short runs.', need: () => 2, sum: 1, got: r => r.won && r.short ? 1 : 0, pay: 70 });
  k('solo', 'Lone Wolf', 'person', { text: () => 'Reach row 28 in a solo run.', got: r => r.alone && r.stats.best >= 28 ? 1 : 0, pay: 90 });
  k('small', 'Small Crew', 'person', { text: () => 'Win a full party run with 3 heroes or fewer.', got: r => full(r) && !r.alone && r.party.length <= 3 ? 1 : 0, pay: 160, ok: m => m.wins > 0 });
  k('deep', 'Deep Dive', 'hourglass', { text: (a, n) => 'Reach row ' + n + ' in a single run.', need: m => Math.max(28, Math.min(112, Math.floor((m.best || 0) * .8 / 14) * 14)), got: r => r.stats.best, pay: 120 });
  k('curse', 'Cursed', 'eye:ash', { text: (a, n) => 'Carry ' + n + ' curses at once after a win.', need: () => 2, got: r => (r.curses || []).length, pay: 150, ok: m => m.wins > 0 });
  k('mythic', 'Masterwork', 'anvil', { text: () => 'End a run with a Mythic item equipped.', got: r => r.relics.concat(r.party.flatMap(h => Object.values(h.gear))).some(i => i && i.rar >= 5) ? 1 : 0, pay: 120, ok: m => m.wins > 0 });
  k('awake', 'Wide Awake', 'star:gold', { text: (a, n) => 'End a run with ' + n + ' awakened skills.', need: () => 8, got: r => r.party.reduce((a, h) => a + Object.keys(h.awake).length, 0), pay: 100 });
  k('bonds', 'Good Company', 'bond', { text: (a, n) => 'Use ' + n + ' different bonds in one run.', need: () => 8, got: r => r.bondsSeen.length, pay: 90 });
  k('clean', 'Untouchable', 'heart:gold', { text: () => 'Reach row 14 without a hero dying.', got: r => !r.stats.deaths && r.stats.best >= 14 ? 1 : 0, pay: 80 });
  HM.CONTRACT_SLOTS = 3; HM.CONTRACT_CROWN = 5; // every fifth one pays a Crown too
  const deal = (m, r, not) => { const have = new Set((m.jobs || []).map(j => j.k).concat(not || [])), l = Object.keys(K).filter(x => !have.has(x) && (!K[x].ok || K[x].ok(m))); const id = r.pick(l), d = K[id], a = d.made ? d.made(r, m) : ''; return { k: id, a, n: d.need(m), g: 0, p: Math.round(d.pay * .6 * (1 + .04 * lvl(m)) / 5) * 5 }; };
  /** fills empty places. The seed comes from the save and moves on with every contract dealt, so two devices with the same save agree */
  HM.fillJobs = m => { m.jobs = m.jobs || []; while (m.jobs.length < HM.CONTRACT_SLOTS) { m.jobSeed = (m.jobSeed || 1000 + (m.runs || 0) * 131 + (m.wins || 0) * 17) + 1; m.jobs.push(deal(m, new HM.Rng(m.jobSeed * 7919))); } return m.jobs; };
  HM.jobText = j => K[j.k].text(j.a, j.n); HM.jobDone = j => j.g >= j.n;
  HM.claimJob = (m, i) => { const j = m.jobs[i]; if (!j || !HM.jobDone(j)) return null; m.jobsDone = (m.jobsDone || 0) + 1; const pay = { marks: j.p, crowns: m.jobsDone % HM.CONTRACT_CROWN ? 0 : 1 }; m.marks += pay.marks; m.crowns += pay.crowns; m.crownsAll = (m.crownsAll || 0) + (pay.crowns); m.jobSeed++; m.jobs.splice(i, 1, null); m.jobs = m.jobs.filter(Boolean); const n = deal(m, new HM.Rng(m.jobSeed * 7919), [j.k]); m.jobs.splice(i, 0, n); return pay; };
  /** one swap for every finished run, up to three saved */
  HM.swapJob = (m, i) => { const j = m.jobs[i]; if (!j || HM.jobDone(j) || !(m.swaps > 0)) return false; m.swaps--; m.jobSeed++; m.jobs[i] = { k: '', n: 1, g: 0 }; const others = m.jobs.filter((x, q) => q !== i); const t = { ...m, jobs: others }; m.jobs[i] = deal(t, new HM.Rng(m.jobSeed * 7919), [j.k]); return true; };
  /** a saved contract that still makes sense, or null */
  HM.cleanJob = j => { if (!j || typeof j !== 'object' || !Object.prototype.hasOwnProperty.call(K, j.k)) return null; const a = typeof j.a === 'string' ? j.a.slice(0, 40) : '', num = (x, d) => typeof x === 'number' && isFinite(x) ? Math.max(0, Math.floor(x)) : d; try { const q = a.split('+'); if (j.k === 'sub' && !HM.SUBS[a] || j.k === 'pair' && !(HM.SUBS[q[0]] && HM.SUBS[q[1]]) || j.k === 'cls' && !(HM.CLASSES[q[0]] && +q[1] > 0) || j.k === 'oath' && !HM.OATHS[a]) return null; const n = Math.max(1, num(j.n, 1)); return { k: j.k, a, n, g: Math.min(n, num(j.g, 0)), p: Math.min(500, num(j.p, 50)) }; } catch (e) { return null; } };

  /** what a finished run adds: mastery and contracts. Returns what to tell the player */
  HM.longRun = (m, r) => { if (r.stats.rows < 3) return { ups: [], pay: 0, jobs: 0 }; const before = HM.fillJobs(m).filter(HM.jobDone).length, t = train(m, r); for (const j of m.jobs) { const d = K[j.k], g = Math.max(0, Math.floor(d.got(r, j.a) || 0)); j.g = Math.min(j.n, d.sum ? j.g + g : Math.max(j.g, g)); } m.swaps = Math.min(3, (m.swaps || 0) + 1); return { ...t, jobs: m.jobs.filter(HM.jobDone).length - before }; };
})(globalThis.HM = globalThis.HM || {});
