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
function huntGoal(h) {
  if (h.done) return 'Hunt complete! Collect loot, then T for town';
  if (h.n === h.spec.goal) return 'N   Enter the boss arena';
  if (h.stage >= 0) return 'Defeat ' + MON[h.spec.bosses[h.stage]].name;
  return h.spec.elite ? 'Find and defeat the Giant' : 'Defeat foes   ' + h.n + ' / ' + h.spec.goal;
}
function enterArena() {
  const h = G.hunt;
  if (!h || h.n < h.spec.goal || h.done) return false;
  h.n = 0; h.stage++;
  const type = h.spec.bosses[h.stage];
  loadMap(type === 'golem' ? 'depths' : 'peak', 130, GROUND, null, h);
  sfx('portal'); return true;
}
function huntStats(d, h) {
  const s = h.spec, boss = d.boss;
  const hp = boss ? (d.ai === 'slam' ? 8200 : 10500) * (1 + (h.stars-1) * 0.42) : s.hp * (d.fly ? 0.8 : 1);
  return { ...d, lvl: s.level, gear: 5, hp: Math.round(hp),
    atk: Math.round(s.atk * (boss ? 1.75 : 1)), xp: boss ? s.reward : s.xp };
}
// Wild places take the hero's level: a monster there keeps its own shape and stands at the level the place asks for, up or down.
// The anchors follow the monster table: [level, health, attack, experience, coins].
const WILD = [[1, 18, 4, 6, 4], [10, 110, 24, 42, 20], [20, 360, 50, 140, 62], [30, 400, 73, 320, 82], [40, 500, 93, 490, 100], [50, 600, 113, 680, 130], [60, 700, 133, 870, 160]];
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
