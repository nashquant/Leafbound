'use strict';
// A missed dodge costs health. A correct one opens a short burst window.
// A shield can absorb up to half the remaining health each cycle, even against high-level heroes.
const sealRadius = 54, leftSeal = 535, rightSeal = 865;
function beginSeal(m, first) {
  m.bs = 'walk'; m.moving = false;
  const quake = m.type === 'golem', enraged = m.hp <= m.d.hp / 2;
  const duration = quake ? (first ? 4 : 2.5) : first ? 3.65 : enraged ? 2.6 : 3.1;
  m.seal = {
    x: m.x > 700 ? leftSeal : rightSeal, phase: quake ? 'quake' : 'lure', left: duration, duration,
    floor: Math.ceil(m.hp / 2), double: quake && enraged, enraged,
  };
}
function onSeal(p, q) { return Math.abs(p.x - q.x) <= sealRadius && p.ground && p.y === GROUND; }
function phaseTime(q, phase, seconds) { q.phase = phase; q.left = q.duration = seconds; }
function openShield(m) {
  m.bs = 'walk';
  phaseTime(m.seal, 'open', 4);
  burst(m.x, m.y - 40, 26, { k: 1, c: '255,219,99' });
  floatText(m.x, m.y - m.d.h, 'Break!', '#92ffbe');
  sfx('quest');
}
function impact(m) {
  G.shake = 0.23; sfx('slam'); fx('slam', m.x, m.y, 0.5);
  const p = G.p;
  if (safe(p) || (m.type === 'golem' ? p.y <= GROUND - 30 : Math.abs(p.x - m.x) >= 112 || p.y <= GROUND - 56)) return true;
  const guarded = p.guardT > 0;
  hurtPlayer(m.d.atk * 1.5, Math.sign(p.x - m.x) || -m.face, true);
  return guarded;
}
function updateSeal(m, dt) {
  const q = m.seal, p = G.p;
  q.left -= dt;
  switch (q.phase) {
    case 'quake':
      m.face = Math.sign(p.x - m.x) || m.face;
      if (q.left < 0.85) m.bs = 'tele';
      if (q.left > 0) break;
      fx('quake', m.x, m.y, 0.35);
      if (!impact(m)) { beginSeal(m, false); break; }
      if (q.double) { q.double = false; phaseTime(q, 'quake', 1.2); }
      else openShield(m);
      break;
    case 'lure':
      m.face = Math.sign(p.x - m.x) || m.face;
      if (q.left > 0) break;
      q.locked = onSeal(p, q);
      q.target = q.locked ? q.x : p.x;
      q.from = m.x; m.bs = 'tele'; phaseTime(q, 'aim', 0.85);
      sfx('spit');
      break;
    case 'aim':
      if (q.left > 0) break;
      m.bs = 'charge'; m.moving = true; phaseTime(q, 'charge', 0.32);
      sfx('dash');
      break;
    case 'charge':
      m.x = q.from + (q.target - q.from) * (1 - Math.max(0, q.left) / q.duration);
      if (q.left > 0) break;
      m.moving = false; m.bs = 'walk';
      const dodged = impact(m);
      if (G.mapId !== 'peak') break;
      if (q.locked && dodged) {
        openShield(m);
        if (q.enraged) G.haz.push({ k: 'bolt', x: m.x, t: 1.25, life: 1.5, atk: m.d.atk });
      } else {
        for (const dir of [-1,1]) G.haz.push({ k: 'wave', x: m.x, y: m.y, vx: dir * 330, life: 1.5, atk: m.d.atk });
        beginSeal(m, false);
      }
      break;
    case 'open':
      if (q.left <= 0) beginSeal(m, false);
      break;
  }
}

// Hunts reuse existing fields at fixed tiers. Visiting the same map through a normal portal never scales it.
const HUNTS = [
  { level: 30, name: 'Crystal fault', field: 'cave', bosses: ['golem'], goal: 10, hp: 360, atk: 73, xp: 360, reward: 5200 },
  { level: 40, name: 'Moonlit hunt', field: 'moon', bosses: ['ram'], goal: 1, elite: true, hp: 480, atk: 92, xp: 510, reward: 8800 },
  { level: 50, name: 'Twin tempests', field: 'ridge', bosses: ['golem','ram'], goal: 12, hp: 600, atk: 113, xp: 680, reward: 9700 },
];
function startHunt(i) {
  const spec = HUNTS[i];
  if (!G.map.hub || !Number.isInteger(i) || !spec || G.p.lvl < spec.level) return false;
  loadMap(spec.field, 130, GROUND, null, { spec, stage: -1, n: 0, stars: i + 1 });
  say('Hunt started! ' + huntGoal(G.hunt), '#ffd571'); sfx('portal');
  return true;
}
// A dungeon is a run of rooms behind a door, alone or with a party. It takes the hero's level when the run starts, like a wild place, with a lowest level.
// A run lives in G.hunt beside the Hunts: { spec, id, room, lives, falls, t, lvl, stars }. spec.rooms tells the two apart.
// par: seconds for the best rank. T leaves the run, and three knockouts end it.
const DUNGEONS = { vein: { name: 'The Drowned Vein', level: 15, rooms: ['vein1', 'vein2', 'vein3', 'vein4', 'vein5'], par: 300 } };
const runOf = () => G.hunt?.spec.rooms ? G.hunt : null;
const roomFoes = () => G.mons.filter(m => !m.dead && !m.d.prop).length;
const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
// A party run. Until other players can join, the game sends companions: one hero of each other class, at the level of the run, in plain gear of that level.
// They keep to the hero's footing with a leap, so they cannot fall, and no monster aims at them. Their hits use their own attack.
// The kill, its loot and its EXP go to the hero. hp: the health of every monster of a party run. rest: how much slower than a player they strike.
const PARTY = { hp: 1.8, rest: 1.25, gap: 70, sight: 300, leap: 0.32 };
function companions(p, lvl) {
  return Object.keys(CLASSES).filter(cls => cls !== p.cls).map(cls => {
    const a = newPlayer(cls); a.lvl = lvl;
    for (const s of ['weapon', 'armor']) a.eq[s].t = TIER_LVL.findLastIndex(l => l <= lvl);
    calcStats(a); a.hp = a.maxHp;
    return a;
  });
}
function startRun(id, party = false) {
  const spec = DUNGEONS[id], p = G.p, lvl = Math.max(spec.level, p.lvl), best = p.runs[id];
  loadMap(spec.rooms[0], 130, GROUND, null, { spec, id, room: 0, lives: 3, falls: 0, t: 0, lvl, stars: STAR_LVL.filter(l => l <= lvl).length, allies: party ? companions(p, lvl) : null });
  say(spec.name + (best ? ` · best ${clock(best.best)}, rank ${best.rank}` : '') + '. T leaves the run.', '#ffd571');
}
function runDoor(id) { // the door asks how the hero goes in
  const d = DUNGEONS[id], lvl = Math.max(d.level, G.p.lvl), mates = Object.keys(CLASSES).filter(cls => cls !== G.p.cls).map(cls => CLASSES[cls].name).join(' and a ');
  show(`<h2>${d.name}</h2><p>${d.rooms.length} rooms at level ${lvl}. Three knockouts end the run.</p>
    <p>A party run sends a ${mates} of level ${lvl} with you. Its monsters have ${Math.round((PARTY.hp - 1) * 100)}% more health.</p>
    <div class="btns">${btn('Enter alone', `closeUI();startRun('${id}')`, true, 'go')}${btn('Enter with a party', `closeUI();startRun('${id}',true)`)}</div>`, 'rundoor', 'Not now');
}
function updAlly(a, i, dt) {
  const p = G.p, h = G.hunt, ranged = !closeRange(a);
  for (const k of ['atkT', 'swing', 'chainT', 'landing']) a[k] -= dt;
  if (p.ground || !h.foot) h.foot = [p.x, p.ground ? p.y : GROUND];
  const [fx0, fy] = h.foot, [s0, s1] = spanAt(fx0, fy);
  // A blade needs a foe on this footing. A bow or a staff aims a little up or down.
  const foe = G.mons.filter(m => !m.dead && !m.d.prop && Math.abs(m.x - (ranged ? a.x : fx0)) < PARTY.sight &&
    (ranged ? Math.abs(m.y - m.d.h / 2 - (fy - 26)) < 120 : m.y > fy - 90 && m.y - m.d.h < fy + 10 && m.x > s0 - 40 && m.x < s1 + 40))
    .sort((m, n) => Math.abs(m.x - a.x) - Math.abs(n.x - a.x))[0];
  const side = Math.sign(a.x - (foe?.x ?? fx0)) || 1;
  const tx = clamp(foe && !ranged ? foe.x + side * 48 : fx0 + (i ? -1 : 1) * PARTY.gap, s0, s1);
  if (a.leapT > 0) {
    const k = clamp(1 - (a.leapT -= dt) / PARTY.leap, 0, 1);
    a.x = a.from[0] + (tx - a.from[0]) * k; a.y = a.from[1] + (fy - a.from[1]) * k - Math.sin(k * Math.PI) * 50;
    a.vy = k < 0.5 ? -1 : 1; a.ground = false;
    if (k >= 1) { a.y = fy; a.vy = 0; a.ground = true; a.landing = 0.12; }
  } else if (a.y !== fy || a.x < s0 - 6 || a.x > s1 + 6) { a.leapT = PARTY.leap; a.from = [a.x, a.y]; a.vx = 0; }
  else {
    const dx = tx - a.x, go = Math.abs(dx) > 6 && a.swing <= 0;
    a.vx = go ? Math.sign(dx) * a.spd : 0;
    if (go) { const step = Math.min(Math.abs(dx), a.spd * 1.1 * dt); a.x += Math.sign(dx) * step; a.stride += step; a.face = Math.sign(dx); }
    if (foe && a.atkT <= 0 && (ranged || Math.abs(foe.x - a.x) < 70 + foe.d.w / 2)) {
      a.face = Math.sign(foe.x - a.x) || a.face;
      const n = G.shots.length;
      attack(a); a.atkT *= PARTY.rest;
      for (const s of G.shots.slice(n)) s.y = foe.y - foe.d.h / 2;
    }
  }
}
function nextRoom(q) { const h = G.hunt; h.room++; loadMap(q.to, q.tx, q.ty, null, h); }
function runStats(d, h) { // a boss keeps its shape and grows along the wild curve: twice the health and 1.3 times the attack of its own level
  const from = wildCurve(d.lvl), to = wildCurve(h.lvl), k = i => to[i] / from[i];
  const s = d.boss ? { ...d, lvl: h.lvl, gear: TIER_LVL.findLastIndex(l => l <= h.lvl), hp: Math.round(d.hp * k(1) * 2), atk: Math.round(d.atk * k(2) * 1.3), xp: Math.round(d.xp * k(3)) } : wildStats(d, h.lvl);
  return h.allies ? { ...s, hp: Math.round(s.hp * PARTY.hp) } : s;
}
function runKnockout(h) { // the room starts again, twice. The third knockout ends the run and costs nothing else
  const p = G.p; p.hp = p.maxHp; p.mp = p.maxMp; sfx('down'); h.falls++;
  if (--h.lives > 0) { loadMap(G.mapId, ...G.entry, null, h); return say(`Knocked out! The room starts again. ${h.lives} ${h.lives > 1 ? 'tries' : 'try'} left.`, '#ff9a9a'); }
  loadMap(p.home, MAPS[p.home].start);
  say('Knocked out! The run is over. Nothing was lost.', '#ff9a9a');
}
const runRank = h => h.falls === 0 && h.t <= h.spec.par ? 'S' : h.falls <= 1 && h.t <= h.spec.par * 1.5 ? 'A' : 'B';
function finishRun(h) {
  const p = G.p, rank = runRank(h), old = p.runs[h.id], coins = Math.round(wildCurve(h.lvl)[4] * 40 * { S: 2, A: 1.5, B: 1 }[rank]);
  h.done = true; h.rank = rank; h.coins = coins; p.coins += coins; p.crystals++;
  p.runs[h.id] = { clears: (old?.clears || 0) + 1, best: Math.min(old?.best || 1e6, Math.round(h.t)), rank: old && 'SAB'.indexOf(old.rank) < 'SAB'.indexOf(rank) ? old.rank : rank };
  if (!old) { // the first clear always pays the best rarity
    const it = { s: SLOTS[ri(0, 3)], t: TIER_LVL.findLastIndex(l => l <= h.lvl), r: 3, ...(h.stars && { stars: h.stars }) };
    h.prize = it.s;
    p.bag.push(it); say('First clear! ' + gearName(it, p) + ' is in your bag.', '#c9a5ff');
  }
  say(`Dungeon clear! Rank ${rank} in ${clock(h.t)}. +${coins} coins and a Crystal.`, '#96ffbf'); sfx('quest'); save();
}
function huntGoal(h) {
  if (h.spec.rooms) {
    if (h.done) return `Clear! Rank ${h.rank} · ${clock(h.t)} · the door leads out`;
    const left = roomFoes(), sealed = G.map.clear !== false && left;
    return `Room ${h.room + 1}/${h.spec.rooms.length} · ${sealed ? left + (left > 1 ? ' foes' : ' foe') : 'door open'} · ${h.lives} ${h.lives > 1 ? 'tries' : 'try'} · ${clock(h.t)}`;
  }
  if (h.done) return 'Hunt complete! Collect loot, then T for town';
  if (h.n === h.spec.goal) return 'N   Enter the boss arena';
  if (h.stage >= 0) return 'Defeat ' + MON[h.spec.bosses[h.stage]].name;
  return h.spec.elite ? 'Find and defeat the Giant' : 'Defeat foes   ' + h.n + ' / ' + h.spec.goal;
}
function enterArena() {
  const h = G.hunt;
  if (!h || h.spec.rooms || h.n < h.spec.goal || h.done) return false;
  h.n = 0; h.stage++;
  const type = h.spec.bosses[h.stage];
  loadMap(type === 'golem' ? 'depths' : 'peak', 130, GROUND, null, h);
  sfx('portal'); return true;
}
function huntStats(d, h) {
  if (h.spec.rooms) return d.prop ? d : runStats(d, h);
  const s = h.spec, boss = d.boss;
  const hp = boss ? (d.ai === 'slam' ? 8200 : 10500) * (1 + (h.stars-1) * 0.42) : s.hp * (d.fly ? 0.8 : 1);
  return { ...d, lvl: s.level, gear: 5, hp: Math.round(hp),
    atk: Math.round(s.atk * (boss ? 1.75 : 1)), xp: boss ? s.reward : s.xp };
}
// Wild places take the hero's level: a monster there keeps its own shape and stands at the level the place asks for, up or down.
// The anchors follow the monster table: [level, health, attack, experience, coins].
const WILD = [[1, 18, 4, 6, 4], [10, 110, 24, 42, 20], [20, 360, 50, 140, 62], [30, 400, 73, 320, 82], [40, 500, 93, 490, 100], [50, 600, 113, 680, 130], [60, 700, 133, 870, 160],
  [70, 800, 153, 1060, 190], [80, 900, 173, 1250, 220], [90, 1000, 193, 1440, 250], [100, 1100, 213, 1630, 280]]; // past 60: the line of 40, 50 and 60
function wildCurve(lvl) { // a straight line between two anchors
  const i = Math.max(1, WILD.findIndex(a => a[0] >= lvl)), a = WILD[i - 1], b = WILD[i], k = (lvl - a[0]) / (b[0] - a[0]);
  return a.map((v, j) => v + (b[j] - v) * k);
}
function wildStats(d, lvl) {
  if (d.boss || d.prop || lvl === d.lvl) return d;
  const from = wildCurve(d.lvl), to = wildCurve(lvl), k = i => to[i] / from[i];
  return { ...d, lvl, gear: TIER_LVL.findLastIndex(l => l <= lvl), hp: Math.round(d.hp * k(1)), atk: Math.round(d.atk * k(2)), xp: Math.round(d.xp * k(3)), coin: d.coin.map(c => Math.round(c * k(4))) };
}
function huntKill(m) {
  const h = G.hunt;
  if (h?.spec.rooms) { // a dungeon room: the last foe opens the door, and the boss ends the run
    if (h.done) return;
    if (m.d.boss) finishRun(h);
    else if (!roomFoes() && G.map.clear !== false) { say('The room is clear. The door is open.', '#96ffbf'); sfx('quest'); }
    return;
  }
  if (!h || h.done || h.n === h.spec.goal) return;
  if (h.stage < 0) {
    if (!h.spec.elite || m.d.elite) h.n++;
  } else if (m.d.boss) {
    const crystal = m.type === 'golem';
    G.p[crystal ? 'crystals' : 'horns']++;
    say('+1 ' + (crystal ? 'Crystal' : 'Horn') + ' for the Night Market in Bellhaven!', '#ffd38a');
    if (h.stage + 1 === h.spec.bosses.length) h.done = true;
    else h.n = h.spec.goal;
  }
  if (h.done || h.n === h.spec.goal) { say(huntGoal(h), '#96ffbf'); sfx('quest'); }
}
