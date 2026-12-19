'use strict';
// A missed dodge costs health. A correct one opens a short burst window.
// A shield can absorb up to half the remaining health each cycle, even against high-level heroes.
const enraged = m => m.hp <= m.d.hp / 2 || !!G.hunt?.deep; // a boss changes at half health. In a deep run it starts that way
// The final stretch of a boss map is a self-contained fight. Use its own bounds for telegraphs and movement.
const arenaLeft = () => G.map.arena || 0;
const arenaWidth = () => G.map.w - arenaLeft();
const arenaCenter = () => arenaLeft() + arenaWidth() / 2;
const inArena = () => !G.map.arena || G.p?.x >= G.map.arena;
// A monster and its targets must be on the same side of the standard.
const activeFoe = m => !m.dead && (!G.map.arena || m.d.prop || (!!m.d.boss || !!m.bossAdd) === inArena());
const arenaBoss = () => G.map.arena && G.mons.find(m => m.d.boss && !m.dead && m.seal?.phase !== 'calm');
const leftBound = () => inArena() && arenaBoss() ? G.map.arena : 0;
const sealRadius = 54;
// 3-Phase Boss System: Phase 1 (100-70%), Phase 2 (70-35% or Deep Run), Phase 3 (<35%).
// Every combat boss escalates speed/cadence across phases, recurrently spawns thematic adds, and punishes platform camping.
const BOSS_ADDS = {
  kraken: ['gullet', 'stormjelly', 'saltwisp'],
  harbor: ['rustguard', 'stormjelly', 'tidemoth'],
  golem:       ['crag', 'moth', 'terracrag'],
  ram:         ['wisp', 'boar', 'dawnwisp'],
  diver:       ['brine', 'foam', 'mirebeetle'],
  scald:       ['cinder', 'wisp', 'blightspore'],
  dragon:      ['fox', 'cinder', 'solmoth'],
  matriarch:   ['thorn', 'venompuff', 'owl'],
  broodmother: ['cinder', 'salve', 'blightspore'],
  ironback:    ['boar', 'shaleboar', 'wisp'],
  frostclaw:   ['rime', 'floe', 'sleet'],
};
function bossPhase(m) {
  if (!m?.d?.boss) return 1;
  const ratio = m.hp / Math.max(1, m.d.hp);
  if (ratio <= 0.35) return 3;
  if (ratio <= 0.7 || G.hunt?.deep) return 2;
  return 1;
}
const bossSpdMult = m => [1, 1.22, 1.48][bossPhase(m) - 1];
function spawnBossAdds(m, count = 1, intermission = false) {
  const pool = BOSS_ADDS[m.type];
  if (!pool || !inArena()) return 0;
  const maxAdds = intermission ? 4 : bossPhase(m) >= 3 ? 3 : 2;
  let cur = G.mons.filter(o => o.bossAdd && !o.dead && o.owner === m).length, spawned = 0;
  const ledges = G.map.plats.filter(q => q[0] >= arenaLeft());
  for (let i = 0; i < count && cur < maxAdds; i++) {
    const type = pool[(m.addIdx = ((m.addIdx || 0) + 1)) % pool.length];
    const spec = MON[type];
    const side = (i + cur) % 2 ? 1 : -1;
    let sx = clamp(arenaCenter() + side * rnd(140, Math.max(180, arenaWidth() * 0.36)), arenaLeft() + 70, G.map.w - 70);
    let sy = spec.fly ? rnd(280, 340) : GROUND;
    if (!spec.fly && ledges.length && (i + cur) % 2 === 1) {
      const q = ledges[(i + cur) % ledges.length];
      sx = q[0] + q[2] / 2; sy = q[1];
    }
    const add = spawnMon(type, sx, sx, sy);
    add.x = sx; add.y = add.baseY = add.hov = sy;
    add.bossAdd = true; add.intermissionAdd = !!intermission; add.owner = m; add.aggro = 12;
    add.d = { ...add.d, lvl: m.d.lvl, hp: Math.max(25, Math.round(add.d.hp * (intermission ? 0.42 : 0.55))), atk: Math.max(4, Math.round(add.d.atk * (intermission ? 0.65 : 1))), xp: Math.round(add.d.xp * 0.3) };
    add.hp = add.d.hp;
    fx('portalSpawn', add.x, add.y - add.d.h / 2, 0.45);
    burst(add.x, add.y - add.d.h / 2, 10, { k: 1, c: '190,150,255', v0: 40, v1: 150, g: -30, l0: 0.25, l1: 0.5 });
    cur++; spawned++;
  }
  if (spawned) { floatText(m.x, m.y - m.d.h - 24, 'Reinforcements!', '#d8a6ff', '#6b34b0'); sfx('spit'); }
  return spawned;
}
function tickBossEngine(m, dt) {
  if (!m.d.boss || !BOSS_ADDS[m.type] || !inArena() || m.seal?.phase === 'calm' || m.seal?.phase === 'down') return;
  const p = G.p, next = bossPhase(m);
  if (!m.phase) { m.phase = next; m.addT = 12; m.campT = 0; }
  if (m.intermission) {
    m.intermission.t += dt;
    const live = G.mons.filter(o => o.bossAdd && !o.dead && o.owner === m);
    if (live.length === 0 || m.intermission.t >= m.intermission.maxT) {
      m.intermission = null;
      m.addT = [15, 12, 9][m.phase - 1];
      m.campT = 0;
      if (live.length === 0) {
        fx('pylonShatter', m.x, m.y - m.d.h / 2, 0.55); sfx('quest'); G.shake = 0.28;
        floatText(m.x, m.y - m.d.h - 32, 'Barrier Shattered!', '#96ffbf', '#235c42');
        say(`${m.d.name}'s phase barrier shatters!`, '#96ffbf');
        m.stun = Math.max(m.stun, 1.8); m.brokenT = 2.5; m.staggerT = Math.max(m.staggerT || 0, 2.5);
        gainFlow(G.p, 0.18);
      } else {
        say('The phase barrier fades.', '#ffd579');
      }
    }
    return;
  }
  const twinBusy = m.seal?.rite === 'twins' && m.seal.pair.some(t => t.seal?.casting || t.seal?.phase === 'down');
  if (next > m.phase && !m.sign && !m.seal?.casting && !twinBusy) { // Phase transition shockwave + intermission barrier wave
    m.phase = next;
    const label = next === 3 ? 'PHASE III!' : 'PHASE II!';
    const col = next === 3 ? '#ff6b6b' : '#ffbe5c';
    fx('pulse', m.x, m.y - m.d.h / 2, 0.55, { radius: 190, color: col });
    floatText(m.x, m.y - m.d.h - 34, label, col, '#42162a');
    say(`${m.d.name} enters Phase ${next}!`, col);
    G.shake = 0.28; sfx('boom');
    if (m.seal) {
      m.intermission = { phase: next, t: 0, maxT: 16, floor: Math.max(1, Math.ceil(m.d.hp * (next === 2 ? 0.65 : 0.30))) };
      G.haz = G.haz.filter(h => !['wave', 'bolt', 'zone'].includes(h.k));
      spawnBossAdds(m, next === 3 ? 4 : 3, true);
      m.addT = next === 3 ? 9 : 12;
      m.campT = 0;
      return;
    }
    spawnBossAdds(m, next === 3 ? 2 : 1, false);
    m.addT = next === 3 ? 9 : 12;
  }
  // Recurrent mob spawning while the boss is actively engaged on-field
  const busy = ['open', 'rise', 'shadow', 'dive', 'home'].includes(m.seal?.phase);
  if (!busy && (m.addT = (m.addT ?? 12) - dt) <= 0) {
    m.addT = [15, 12, 9][m.phase - 1];
    spawnBossAdds(m, m.phase >= 3 ? 2 : 1);
  }
  // Anti-platform-camping: lingering or hopping on elevated ledges triggers telegraphed Ledge Strikes
  // (paused when the boss itself requires or already sweeps every ledge: Diver's air bell, Dragon's fire wall, Harbor's low beam, Kraken's swell).
  const inBell = m.type === 'diver' && (m.seal?.phase === 'flood' || m.seal?.phase === 'drown') && m.seal?.air && Math.abs(p.x - m.seal.air[0]) <= DIVER.air && Math.abs(p.y - m.seal.air[1]) <= 60;
  const wallSweep = m.type === 'dragon' && (m.seal?.phase === 'inhale' || m.seal?.phase === 'breath');
  const seaSafe = (m.type === 'harbor' && !m.seal?.high && (m.seal?.phase === 'sweep' || m.seal?.phase === 'flash'))
    || (m.type === 'kraken' && m.seal?.phase === 'swell');
  const onHighTier = !inBell && !wallSweep && !seaSafe && p.y < GROUND - 20 && (p.ground || floorAt(p.x, p.y) < GROUND - 20);
  if (onHighTier) {
    const limit = [2.0, 1.5, 1.1][m.phase - 1];
    if ((m.campT = (m.campT || 0) + dt) >= limit) {
      m.campT = 0;
      const lx = p.x, ly = Math.min(floorAt(p.x, p.y), GROUND - 24);
      G.haz.push({ k: 'zone', art: 'ledgeZap', x: lx, y: ly, r: 105, t: 0.78, t0: 0.78, life: 1.08, atk: m.d.atk * 1.05,
        hit: hero => Math.abs(hero.x - lx) < 105 && Math.abs(hero.y - ly) < 52 });
      floatText(lx, ly - 52, 'Ledge Strike!', '#ff9c66', '#7a2222');
      sfx('spit');
    }
  } else m.campT = Math.max(0, (m.campT || 0) - dt * 1.5);
}
const activePylons = m => G.mons.filter(o => o.type === 'pylon' && !o.dead && o.owner === m);
function spawnPylons(m) {
  const ledges = G.map.plats.filter(q => q[0] >= arenaLeft());
  const spots = ledges.length >= 2
    ? ledges.slice(0, enraged(m) && ledges.length >= 3 ? 3 : 2).map(q => [q[0] + q[2] / 2, q[1]])
    : [[arenaLeft() + 260, GROUND], [G.map.w - 260, GROUND]];
  for (const [px, py] of spots) {
    const pyMon = spawnMon('pylon', px, px, py);
    pyMon.x = px; pyMon.y = pyMon.baseY = py; pyMon.owner = m; pyMon.beamT = rnd(2.2, 3.6);
    pyMon.d = { ...pyMon.d, hp: Math.max(120, Math.round(m.d.hp * 0.14)), atk: Math.round(m.d.atk * 0.65) };
    pyMon.hp = pyMon.d.hp;
  }
}
function beginSeal(m, first) {
  m.bs = 'walk'; m.moving = false;
  const quake = m.d.ai === 'slam', fury = enraged(m);
  const duration = quake ? (first ? 4 : 2.5) : first ? 3.65 : fury ? 2.6 : 3.1;
  m.seal = {
    x: arenaCenter() + (m.x > arenaCenter() ? -165 : 165), phase: quake ? 'quake' : 'lure', left: duration, duration,
    floor: quake ? 0 : Math.ceil(m.hp / 2), alwaysDamageable: quake, double: quake && fury, enraged: fury,
    pylonHealT: 4, pylonWard: false, orbT: first ? 2.2 : 1.7, elecT: first ? 3.2 : 2.5,
  };
  if (quake && activePylons(m).length === 0) spawnPylons(m);
  if (quake) m.seal.pylonWard = activePylons(m).length > 0;
}
function onSeal(p, q) { return Math.abs(p.x - q.x) <= sealRadius && p.ground && p.y === GROUND; }
function phaseTime(q, phase, seconds) { q.phase = phase; q.left = q.duration = seconds; }
// Shardfall / crystal strike timing (used by Frostclaw's Floe partner and ice marks).
const SHARDS = { n: 3, first: 0.5, gap: 1, warn: 0.9, ahead: 85 };
function shard(m, x) { G.haz.push({ k: 'bolt', art: 'shard', ...(m.type === 'quench' || m.type === 'frostclaw' || m.type === 'floe' ? { ice: true, el: 'water' } : {}), x: clamp(x, arenaLeft() + 30, G.map.w - 30), t: SHARDS.warn, life: SHARDS.warn + 0.25, atk: m.d.atk }); }
function openShield(m) {
  m.bs = 'walk';
  phaseTime(m.seal, 'open', m.d.ai === 'slam' ? 4.5 : 4);
  m.seal.pylonWard = false;
  burst(m.x, m.y - 40, 26, { k: 1, c: '255,219,99' });
  floatText(m.x, m.y - m.d.h, 'Break!', '#92ffbe');
  sfx('quest');
}
function deflectOrbs(p) {
  for (const h of G.haz) {
    if (h.k !== 'orb' || h.deflected) continue;
    if (Math.hypot(h.x - p.x, h.y - (p.y - 26)) > 120) continue;
    h.deflected = true;
    const dir = Math.sign((h.owner?.x || p.x + p.face * 120) - h.x) || p.face;
    h.vx = dir * 560; h.vy = 0; h.life = 2.4;
    fx('orbDeflect', h.x, h.y, 0.36, { face: dir });
    floatText(h.x, h.y - 36, 'Deflect!', '#ffe87a');
    sfx('slam');
  }
}
function clearBrambles(p) {
  let cleared = 0;
  for (const h of G.haz) {
    if (h.k !== 'bramble' || Math.abs(h.x - p.x) > h.r + 70 || Math.abs(p.y - GROUND) > 65) continue;
    h.life = 0; cleared++;
    burst(h.x, GROUND - 10, 10, { k: 2, c: '110,210,120', v0: 40, v1: 160, g: 120, l0: 0.25, l1: 0.5 });
    floatText(h.x, GROUND - 38, 'Cleared!', '#9effa8');
  }
  if (cleared) {
    const mat = G.mons.find(m => m.type === 'matriarch' && !m.dead);
    if (mat) { mat.stun = Math.max(mat.stun, 1.4); mat.bs = 'open'; }
  }
}
function impact(m) {
  G.shake = 0.23; sfx('slam'); fx('slam', m.x, m.y, 0.5);
  const p = G.p, ty = m.seal?.targetY ?? GROUND;
  // A quake shakes every surface, ledges too: only a hero in the air is clear of it. A dash along the floor is not.
  if (m.d.ai === 'slam' ? !p.ground && p.y <= GROUND - 30 : safe(p) || Math.abs(p.x - m.x) >= 112 || Math.abs(p.y - ty) >= 56) return true;
  if (p.hurtT > 0) return false; // already reeling: no second blow, and no opening
  const guarded = p.guardT > 0;
  hurtPlayer(m.d.atk * 1.5, Math.sign(p.x - m.x) || -m.face, true);
  return guarded;
}
function updateSeal(m, dt) {
  const q = m.seal, p = G.p, spd = bossSpdMult(m);
  q.left -= dt * (m.phase >= 3 ? 1.2 : m.phase === 2 ? 1.1 : 1);
  if (m.d.ai === 'slam') { // Crystal Golem: Resonance Pylons grant 40% DR, periodic heal & beams until shattered
    const pylons = activePylons(m);
    q.pylonWard = q.phase !== 'open' && pylons.length > 0;
    if (q.pylonWard) {
      if ((q.pylonHealT -= dt) <= 0) {
        q.pylonHealT = 4;
        const gain = Math.min(m.d.hp - m.hp, Math.round(m.d.hp * 0.02));
        if (gain > 0) { m.hp += gain; floatText(m.x, m.y - m.d.h - 24, '+' + gain, '#7fe8ff'); }
      }
      for (const py of pylons) {
        if ((py.beamT = (py.beamT ?? 2.8) - dt) <= 0) {
          py.beamT = q.enraged ? 2.6 : 3.5;
          const dir = Math.sign(p.x - py.x) || -1;
          const px0 = py.x + dir * 16, py0 = py.y - 38, ddx = p.x - px0, ddy = (p.y - 26) - py0, len = Math.hypot(ddx, ddy) || 1;
          G.haz.push({ k: 'shot', art: 'spore', x: px0, y: py0, vx: ddx / len * 270, vy: ddy / len * 270, g: 0, life: 2.4, atk: py.d.atk });
          sfx('spit');
        }
      }
    }
  } else if (m.d.ai === 'charge' && (q.phase === 'lure' || q.phase === 'open')) { // Thunder Ram: Electrified Platforms + Deflectable Orb
    if ((q.orbT = (q.orbT ?? 2.2) - dt) <= 0 && !G.haz.some(h => h.k === 'orb')) {
      q.orbT = q.enraged ? 4.2 : 5.4;
      const dir = Math.sign(p.x - m.x) || m.face || -1;
      G.haz.push({ k: 'orb', owner: m, x: m.x + dir * 36, y: m.y - 34, vx: dir * 185, vy: 0, life: 5.5, atk: m.d.atk * 1.05, deflected: false });
      sfx('spit');
    }
    if ((q.elecT = (q.elecT ?? 3.2) - dt) <= 0 && !G.haz.some(h => h.art === 'elecPlats')) {
      q.elecT = q.enraged ? 4.6 : 6.0;
      G.haz.push({ k: 'zone', art: 'elecPlats', t: 1.3, t0: 1.3, life: 1.65, atk: m.d.atk * 0.95, hit: hero => hero.ground && hero.y < GROUND - 6 });
      sfx('spit');
    }
  }
  switch (q.phase) {
    case 'quake':
      m.face = Math.sign(p.x - m.x) || m.face;
      if (q.left < 0.85) { m.bs = 'tele'; m.moving = false; }
      else if (Math.abs(p.x - m.x) > 80) { // Actively march toward the hero instead of standing still
        m.x = clamp(m.x + m.face * m.d.spd * spd * dt, arenaLeft() + 70, G.map.w - 70);
        m.moving = true;
      } else m.moving = false;
      if (q.left > 0) break;
      m.moving = false;
      fx('quake', m.x, m.y, 0.35);
      if (!impact(m)) { beginSeal(m, false); break; }
      if (q.double) { q.double = false; phaseTime(q, 'quake', 1.2); }
      else openShield(m);
      break;
    case 'lure':
      m.face = Math.sign(p.x - m.x) || m.face;
      if (Math.abs(p.x - m.x) > 120) { // Actively stalk the hero while baiting the seal
        m.x = clamp(m.x + m.face * m.d.spd * 1.15 * spd * dt, arenaLeft() + 70, G.map.w - 70);
        m.moving = true;
      } else m.moving = false;
      if (q.left > 0) break;
      m.moving = false;
      q.locked = onSeal(p, q);
      q.target = q.locked ? q.x : p.x;
      q.targetY = q.locked ? GROUND : (p.y < GROUND - 20 ? p.y : GROUND);
      q.from = m.x; q.fromY = m.y; m.bs = 'tele'; phaseTime(q, 'aim', 0.85);
      sfx('spit');
      break;
    case 'aim':
      if (q.left > 0) break;
      m.bs = 'charge'; m.moving = true; phaseTime(q, 'charge', 0.32);
      sfx('dash');
      break;
    case 'charge': {
      const k = 1 - Math.max(0, q.left) / q.duration;
      m.x = q.from + (q.target - q.from) * k;
      m.y = q.targetY < GROUND ? q.fromY + (q.targetY - q.fromY) * Math.sin(k * Math.PI) : GROUND;
      if (q.left > 0) break;
      m.y = GROUND; m.moving = false; m.bs = 'walk';
      const dodged = impact(m);
      if (G.mapId !== 'peak') break;
      if (q.locked && dodged) {
        openShield(m);
      } else {
        for (const dir of [-1, 1]) G.haz.push({ k: 'wave', x: m.x, y: m.y, vx: dir * 330, life: 1.5, atk: m.d.atk });
        if (q.targetY < GROUND - 20)
          for (const dir of [-1, 1]) G.haz.push({ k: 'wave', x: m.x, y: q.targetY, vx: dir * 310, life: 1.2, atk: m.d.atk * 0.9 });
        beginSeal(m, false);
      }
      break;
    }
    case 'open':
      if (q.left <= 0) beginSeal(m, false);
      break;
  }
}

// Option A Open-World Biome Alpha Hunts (Lv 20, 30, 40, 50): distinct Alpha bosses with no invulnerable shields,
// rewarding accelerated Monster Card progress, Forge essences, and 1-3 star transition gear.
const HUNTS = [
  { level: 20, name: 'Bramble Alpha', field: 'wood', arena: 'depths', bosses: ['matriarch'], goal: 8, relics: 3, relicName: 'Bramble Sigil', altarX: 1520, hp: 220, atk: 44, xp: 180, reward: 2400, card: 'thorn', mat: 'emberdust', token: 'Crystal' },
  { level: 30, name: 'Gloom Alpha', field: 'moon', arena: 'peak', bosses: ['broodmother'], goal: 1, elite: true, relics: 3, relicName: 'Moonfire Shard', altarX: 1580, hp: 380, atk: 74, xp: 380, reward: 5200, card: 'moth', mat: 'runespark', token: 'Crystal' },
  { level: 40, name: 'Ironback Alpha', field: 'ridge', arena: 'peak', bosses: ['ironback'], goal: 10, relics: 4, relicName: 'Storm Totem', altarX: 1580, hp: 520, atk: 96, xp: 560, reward: 8200, card: 'boar', mat: 'runespark', token: 'Horn' },
  { level: 50, name: 'Rimepack Alpha', field: 'crags', arena: 'peak', bosses: ['frostclaw'], goal: 12, relics: 4, relicName: 'Frost Idol', altarX: 1620, hp: 660, atk: 118, xp: 760, reward: 11200, card: 'rime', mat: 'voidcore', token: 'Horn' },
];
function startHunt(i) {
  const spec = HUNTS[i];
  if (!G.map.hub || !Number.isInteger(i) || !spec || G.p.lvl < spec.level) return false;
  loadMap(spec.field, 130, GROUND, null, { spec, stage: -1, n: 0, relics: 0, ritualDone: false, stars: Math.min(3, STAR_LVL.filter(l => l <= spec.level).length) });
  say('Hunt started! ' + huntGoal(G.hunt), '#ffd571'); sfx('portal');
  return true;
}
const huntReadyForRitual = h => !!(h && !h.spec.rooms && h.stage < 0 && !h.done && h.n >= h.spec.goal && (h.relics || 0) >= (h.spec.relics || 0) && !h.ritualDone);
const huntRitualOpen = h => !!(h && !h.spec.rooms && h.stage < 0 && !h.done && h.ritualDone);
function performHuntRitual() {
  const h = G.hunt;
  if (!huntReadyForRitual(h)) return false;
  h.ritualDone = true;
  fx('ritualOpen', h.spec.altarX, GROUND - 40, 0.9);
  sfx('bellGold');
  G.shake = 0.25;
  say('The ritual seal shatters! Enter the boss rift (E or M).', '#e6b8ff');
  return true;
}
// A dungeon is a run of rooms behind a door, alone or with a party. It takes the hero's level when the run starts, like a wild place, with a lowest level.
// A run lives in G.hunt beside the Hunts: { spec, id, room, lives, falls, t, lvl, stars }. spec.rooms tells the two apart.
// par: seconds for the best rank. T leaves the run, and three knockouts end it.
// sets: the sets its boss can drop. Each drop is a piece of one of them.
const DUNGEONS = {
  vein: { name: 'The Drowned Vein', level: 15, rooms: ['vein1', 'vein2', 'vein3', 'vein6', 'vein4', 'vein7', 'vein5'], par: 600, sets: ['warden', 'tide'], seal: { label: 'Subterranean Seal', items: { prism_core: 1, dust: 3 } } },
  foundry: { name: 'The Bellfoundry', level: 30, rooms: ['forge1', 'forge2', 'forge3', 'forge4', 'forge5'], par: 600, sets: ['kiln', 'cold'], seal: { label: 'Foundry Seal', items: { ember_heart: 1, brass_gear: 1, chimebit: 3 } } },
  roost: { name: 'The First Hearth', level: 50, rooms: ['roost1', 'roost2', 'roost3', 'roost4', 'roost5'], par: 600, sets: ['ash', 'gale'], seal: { label: 'Hearthfire Seal', items: { glacier_shard: 2, storm_pinion: 1, rimefang: 4 } } },
  light: { name: 'The Sunk Light', level: COAST_LVL, rooms: ['light1', 'light2', 'light3', 'light4'], par: 600, sets: ['tide', 'warden'], seal: { label: 'Tidewell Seal', items: { abyss_pearl: 2, brass_gear: 1, chimebit: 4 } } },
};
// A run is harder than the wild at the same level: every foe but the boss has this much more health and attack. boss: its health against a foe of its own level.
// The numbers aim at a run of about ten minutes.
// A sealed room can hold waves (data.js: waves). The next one walks in when the last foe falls, and the door stays sealed while it is on its way.
const RUN = { hp: 1.5, atk: 1.2, boss: 4, wave: 1.2 };
// A deep run is the same dungeon for a hero who has cleared it: tougher foes, bosses in their second phase from the start, and two pieces from every boss, Epic at least: one of a set and one of its own. It keeps its own record.
const DEEP = { hp: 1.7, atk: 1.35, coins: 2 };
const deepKey = id => id + '+';
const runSet = h => h.spec.sets[ri(0, h.spec.sets.length - 1)];
const runOf = () => G.hunt?.spec.rooms ? G.hunt : null;
const roomFoes = () => G.mons.filter(m => !m.dead && !m.d.prop).length + G.respawns.length; // in a run, the only foes on their way are the next wave
// Beacons (data.js: beacons) are lit by touch, in order. The door waits for the last one. h.lit counts them, and h.burn is the time left to reach the next.
const unlit = () => (G.map.beacons?.length || 0) - G.hunt.lit;
// In a boss room the door waits for the boss alone: the guards on the approach can be passed.
const roomSealed = () => G.map.clear !== false && (G.map.arena ? G.mons.some(m => m.d.boss && !m.dead) : roomFoes() > 0 || unlit() > 0);
const roomClear = () => { say('The room is clear. The door is open.', '#96ffbf'); sfx('quest'); };
function tendBeacons(h, dt) {
  const p = G.p, next = G.map.beacons?.[h.lit];
  if (!next) return;
  if (h.lit && (h.burn -= dt) <= 0) { h.lit = 0; sfx('spit'); return say('The beacons went out. Start again from the first.', '#ff9a9a'); }
  if (!p.ground || Math.abs(p.x - next[0]) > 28 || p.y !== next[1]) return;
  h.lit++; h.burn = G.map.burn; sfx('coin'); burst(next[0], next[1] - 40, 16, { k: 1, c: '255,180,80', v0: 60, v1: 200, l0: 0.3, l1: 0.6 });
  if (unlit()) say(`Beacon ${h.lit} of ${G.map.beacons.length}. Reach the next one before it dies!`, '#ffb36b');
  else if (roomFoes()) say('Every beacon burns. Clear the room to open the door.', '#ffce69');
  else roomClear();
}
function nextWave(h) {
  const rows = G.map.waves?.[h.wave];
  if (!rows) return false;
  h.wave++;
  for (const [type, n, x0, x1, , at, giant] of rows) for (let i = 0; i < n; i++) G.respawns.push({ type, zone: [x0, x1, at], giant, t: RUN.wave });
  say(`Wave ${h.wave + 1} of ${G.map.waves.length + 1}!`, '#ffb36b'); sfx('spit');
  return true;
}
const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
// Named party companions: one adventurer per advanced path, each with their own palette, armor look, signature skill and party passive.
// They keep to the hero's footing with a leap, so they cannot fall, and no monster aims at them. Their hits use their own attack.
// The kill, its loot and its EXP go to the hero. hp: the health of every monster of a party run. rest: how much slower than a player they strike.
const PARTY = { hp: 1.8, rest: 1.25, gap: 70, sight: 300, leap: 0.32 };
const COMPANIONS = {
  bryn:    { id: 'bryn',    name: 'Sir Bryn', cls: 'knight', path: 'paladin',  armor: 13, wcol: '#ffe37a', color: '#7cc4ff', el: 'holy', skill: 'Sunburst',      skillCd: 6.5, passive: ['defPct', 15, '+15% DEF'] },
  vespa:   { id: 'vespa',   name: 'Vespera',  cls: 'knight', path: 'lord',     armor: 11, wcol: '#ff7842', color: '#ff8a70', el: 'fire', skill: 'Lance Sweep',   skillCd: 5.5, passive: ['bossPct', 12, '+12% Boss DMG'] },
  kestrel: { id: 'kestrel', name: 'Kestrel',  cls: 'ranger', path: 'marksman', armor: 10, wcol: '#6cf2cf', color: '#6ff2c4', el: 'wind', skill: 'Volley',        skillCd: 5.0, passive: ['crit', 8, '+8% Crit'] },
  sable:   { id: 'sable',   name: 'Sable',    cls: 'ranger', path: 'assassin', armor: 15, wcol: '#ff6ee0', color: '#f29eff', el: 'shadow', skill: 'Moon Shuriken', skillCd: 6.0, passive: ['spdPct', 10, '+10% Speed'] },
  lyra:    { id: 'lyra',    name: 'Lyra',     cls: 'mage',   path: 'archmage', armor: 12, wcol: '#7ce8ff', color: '#8fd4ff', el: 'water', skill: 'Frost Nova',    skillCd: 6.5, passive: ['skillPct', 12, '+12% Skill DMG'] },
  corvus:  { id: 'corvus',  name: 'Corvus',   cls: 'mage',   path: 'warlock',  armor: 15, wcol: '#d47aff', color: '#c89eff', el: 'shadow', skill: 'Hex',           skillCd: 6.0, passive: ['leech', 2, '+2% HP/Kill'] },
};
const COMPANION_IDS = Object.keys(COMPANIONS);
const DEFAULT_MATE = { knight: 'bryn', ranger: 'kestrel', mage: 'lyra' };
const defaultParty = p => Object.keys(CLASSES).filter(cls => cls !== p.cls).map(cls => DEFAULT_MATE[cls]);
function partyIds(p) {
  if (Array.isArray(p.party) && p.party.length === 2 && p.party[0] !== p.party[1] && p.party.every(id => Object.hasOwn(COMPANIONS, id))) return p.party;
  return defaultParty(p);
}
function toggleCompanion(id, dungeonId, deep) {
  const p = G.p;
  if (!Object.hasOwn(COMPANIONS, id)) return false;
  const cur = partyIds(p).slice();
  if (cur.includes(id)) return false;
  p.party = [cur[1], id];
  sfx('pick'); save();
  if (dungeonId) runDoor(dungeonId, deep);
  return true;
}
function partyBonus(p, key) {
  const allies = runOf()?.allies;
  if (!allies || p !== G.p) return 0;
  return allies.reduce((n, a) => {
    const spec = COMPANIONS[a.compId];
    return n + (spec?.passive[0] === key ? spec.passive[1] : 0);
  }, 0);
}
function companions(p, lvl) {
  return partyIds(p).map(id => {
    const spec = COMPANIONS[id], a = newPlayer(spec.cls);
    a.lvl = lvl; a.compId = spec.id; a.name = spec.name; a.skin = spec.id;
    a.path = spec.path; a.adv = true; a.compArmor = spec.armor; a.compWcol = spec.wcol;
    a.skillCd = rnd(1.4, 2.8);
    for (const s of ['weapon', 'armor']) a.eq[s].t = TIER_LVL.findLastIndex(l => l <= lvl);
    calcStats(a); a.hp = a.maxHp;
    return a;
  });
}
const dungeonUnsealed = (p, id) => !!(p && (p.runs?.[id] || (Array.isArray(p.unsealed) && p.unsealed.includes(id))));
const canPaySeal = (p, seal) => !!(p && seal && Object.entries(seal.items || {}).every(([id, n]) => (p.inv[id] || 0) >= n));
function unsealDungeon(id) {
  const p = G.p, d = DUNGEONS[id];
  if (!p || !d || dungeonUnsealed(p, id) || !canPaySeal(p, d.seal)) return false;
  for (const [k, n] of Object.entries(d.seal.items || {})) p.inv[k] -= n;
  if (!Array.isArray(p.unsealed)) p.unsealed = [];
  p.unsealed.push(id);
  sfx('bellGold');
  fx('ritualOpen', p.x, p.y - 36, 0.85);
  G.shake = 0.22;
  say(`${d.name} unsealed! The dungeon door is permanently open.`, '#e6b8ff');
  save();
  return true;
}
function startRun(id, party = false, deep = false) {
  const p = G.p;
  if (!dungeonUnsealed(p, id)) return false;
  deep &&= !!p.runs[id];
  const spec = DUNGEONS[id], lvl = Math.max(spec.level, p.lvl), best = p.runs[deep ? deepKey(id) : id];
  loadMap(spec.rooms[0], 130, GROUND, null, { spec, id, deep, room: 0, lives: 3, falls: 0, t: 0, lvl, stars: STAR_LVL.filter(l => l <= lvl).length, allies: party ? companions(p, lvl) : null });
  calcStats(p);
  say(spec.name + (deep ? ', deep run' : '') + (best ? ` · best ${clock(best.best)}, rank ${best.rank}` : '') + '. T leaves the run.', '#ffd571');
  return true;
}
function runDoor(id, deep = false) { // the door asks how the hero goes in, and lets the hero pick any two named companions
  const d = DUNGEONS[id], p = G.p, lvl = Math.max(d.level, p.lvl), tier = TIER_LVL.findLastIndex(l => l <= lvl), rec = p.runs[deep ? deepKey(id) : id];
  const setTags = d.sets.map(s => `<b style="--tone:${SETS[s].color}">${SETS[s].name}</b>`).join(' · ');
  if (!dungeonUnsealed(p, id)) {
    const ok = canPaySeal(p, d.seal);
    return show(`<div class="doorWrap"><h2>${d.name}</h2>
      <div class="doorMeta"><span>Lv ${lvl}</span><span>${d.rooms.length} rooms</span><span>Par ${clock(d.par)}</span><span>3 tries</span><span>Sets: ${setTags}</span></div>
      <div class="sealBox"><h3>${d.seal.label}</h3>
        <p class="sub">Offer regional reagents once to permanently unseal this dungeon door.</p>
        ${materials({ items: d.seal.items })}${rareHint(d.seal)}
        <div class="btns">${btn('Perform Sealing Ritual', `if (unsealDungeon('${id}')) runDoor('${id}',${deep})`, ok, 'go')}</div>
      </div></div>`, 'rundoor', 'Not now');
  }
  const picked = partyIds(p), chosen = picked.map(cid => COMPANIONS[cid]);
  const mates = chosen.map(c => c.name).join(' & ');
  const partyCast = [chosen[0], null, chosen[1]].map(c => c
    ? `<canvas class="mate" data-pic="hero:${c.cls}:${c.path}:${tier}:${c.armor}:${c.id}"></canvas>`
    : `<canvas class="lead" data-pic="hero:"></canvas>`).join('');
  const roster = COMPANION_IDS.map(cid => {
    const c = COMPANIONS[cid], on = picked.includes(cid);
    return `<button class="compChip${on ? ' on' : ''}" style="--tone:${c.color}" onclick="toggleCompanion('${cid}','${id}',${deep})"><b>${on ? '★ ' : ''}${c.name}</b><small>${PATHS[c.path].name} · ${c.passive[2]}</small></button>`;
  }).join('');
  show(`<div class="doorWrap${deep ? ' deep' : ''}"><h2>${deep ? '◆ ' : ''}${d.name}${deep ? ' · Deep' : ''}</h2>
    <div class="doorMeta"><span>Lv ${lvl}</span><span>${d.rooms.length} rooms</span><span>Par ${clock(d.par)}</span><span>3 tries</span><span>Sets: ${setTags}</span><span>Bosses: ${runFoes(id)}</span>${rec ? `<span class="up">Best ${clock(rec.best)} · ${rec.rank}</span>` : ''}</div>
    ${p.runs[id] ? `<div class="btns tierToggle">${btn('Standard run', `runDoor('${id}')`, true, deep ? '' : 'go')}${btn('◆ Deep run', `runDoor('${id}',true)`, true, deep ? 'go deepBtn' : 'deepBtn')}</div>
    <p class="sub">${deep ? `Foes have ${Math.round((DEEP.hp - 1) * 100)}% more health and hit ${Math.round((DEEP.atk - 1) * 100)}% harder. Bosses hold nothing back, and leave Epic gear and a piece of their own.` : 'A deep run is harder, and its bosses leave Epic gear and pieces of their own.'}</p>` : ''}
    <div class="cards modes">
      <div class="card mode solo">
        <div class="stage soloStage"><canvas class="lead" data-pic="hero:"></canvas></div>
        <b>Solo run</b>
        <small>${deep ? 'Deep' : 'Standard'} monster health · Your own pace</small>
        ${btn('Enter alone', `closeUI();startRun('${id}',false,${deep})`, true, 'go')}
      </div>
      <div class="card mode party">
        <div class="stage partyStage">${partyCast}</div>
        <b>Party run</b>
        <small>Lv ${lvl} ${mates} · +${Math.round((PARTY.hp - 1) * 100)}% monster HP</small>
        ${btn('Enter with a party', `closeUI();startRun('${id}',true,${deep})`)}
      </div>
    </div>
    <div class="compRoster"><span class="compHead">Choose 2 companions (each brings a skill + passive aura):</span><div class="compGrid">${roster}</div></div></div>`, 'rundoor', 'Not now');
}
function allySkill(a, foe) {
  const spec = COMPANIONS[a.compId];
  if (!spec) return false;
  a.face = Math.sign(foe.x - a.x) || a.face;
  a.skillCd = spec.skillCd;
  a.atkT = CLASSES[a.cls].cd * PARTY.rest;
  a.motion = ['sable', 'lyra'].includes(spec.id) ? 'lift' : 'cast';
  a.swing = a.swingDuration = 0.34;
  acting(a, () => {
    if (spec.id === 'bryn') {
      fx('sunburst', a.x, a.y - 26, 0.38);
      wave(a.x, a.y - 26, 136, 1.35, '#ffdf75');
      for (const m of G.mons) if (!m.dead && !m.d.prop && Math.abs(m.x - a.x) <= 260 && Math.abs(m.y - a.y) <= 160) {
        m.lurk = false; m.aggro = Math.max(m.aggro, 6); m.face = Math.sign(a.x - m.x) || m.face;
      }
      fx('warcry', a.x, a.y - 26, 0.36, { radius: 220 });
    } else if (spec.id === 'vespa') {
      fx('sweep', a.x, a.y - 32, 0.32, { face: a.face, reach: 175 });
      melee(a, 175, 5, 1.45);
      for (const m of G.mons) if (!m.dead && !m.d.prop && Math.abs(m.x - a.x) <= 260 && Math.abs(m.y - a.y) <= 160) {
        m.lurk = false; m.aggro = Math.max(m.aggro, 6); m.face = Math.sign(a.x - m.x) || m.face;
      }
      fx('warcry', a.x, a.y - 26, 0.36, { radius: 220 });
    } else if (spec.id === 'kestrel') {
      const n = G.shots.length;
      shoot(a, 'arrow', 3, 0.9, 3);
      for (const s of G.shots.slice(n)) s.y = foe.y - foe.d.h / 2 + (s.y - (a.y - 26));
      fx('fan', a.x, a.y - 26, 0.32, { face: a.face });
    } else if (spec.id === 'sable') {
      shoot(a, 'star', 1, 0.95, 99);
      const s = G.shots.at(-1);
      s.life = s.t0 = 1.55; s.vx = s.vx0 = a.face * 860; s.y = foe.y - foe.d.h / 2; s.trail = [[s.x, s.y]];
      fx('shurikenCast', a.x + a.face * 16, a.y - 26, 0.24, { face: a.face });
    } else if (spec.id === 'lyra') {
      fx('nova', a.x, a.y - 30, 0.45, { element: 'water' });
      for (const m of targets(a.x, a.y - 26, 165)) {
        hitMon(m, 1.35, 'water');
        if (!m.d.boss && !m.d.prop) m.stun = m.ice = Math.max(m.stun, 0.8);
      }
    } else if (spec.id === 'corvus') {
      const group = targets(a.x, a.y - 26, 220).slice(0, 4);
      if (group.length) {
        fx('pact', a.x, a.y - 26, 0.8, { big: false, group });
        for (const m of group) { fx('hex', m.x, m.y - m.d.h / 2, 0.38, { big: false }); hitMon(m, 1.3, 'shadow'); }
      }
    }
  });
  return true;
}
function updAlly(a, i, dt) {
  const p = G.p, h = G.hunt, ranged = !closeRange(a);
  for (const k of ['atkT', 'swing', 'chainT', 'landing', 'skillCd']) a[k] = (a[k] || 0) - dt;
  if (a.shockT > 0) { a.shockT -= dt; return; }
  if (p.ground || !h.foot) h.foot = [p.x, p.ground ? p.y : GROUND];
  const [fx0, fy] = h.foot, [s0, s1] = spanAt(fx0, fy);
  // A blade needs a foe on this footing. A bow or a staff aims a little up or down.
  const foe = G.mons.filter(m => activeFoe(m) && !m.d.prop && Math.abs(m.x - (ranged ? a.x : fx0)) < PARTY.sight &&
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
    const canSkill = foe && a.atkT <= 0 && a.skillCd <= 0 && (ranged || a.compId === 'sable' || Math.abs(foe.x - a.x) < 135 + foe.d.w / 2);
    if (canSkill && allySkill(a, foe)) return;
    if (foe && a.atkT <= 0 && (ranged || Math.abs(foe.x - a.x) < 70 + foe.d.w / 2)) {
      a.face = Math.sign(foe.x - a.x) || a.face;
      const n = G.shots.length;
      attack(a); a.atkT *= PARTY.rest;
      for (const s of G.shots.slice(n)) s.y = foe.y - foe.d.h / 2;
    }
  }
}
function nextRoom(q) { const h = G.hunt; h.room++; loadMap(q.to, q.tx, q.ty, null, h); }
function runStats(d, h) { // a boss keeps its shape and grows along the wild curve: RUN.boss times the health and 1.3 times the attack of its own level
  const from = wildCurve(d.lvl), to = wildCurve(h.lvl), k = i => to[i] / from[i];
  const w = wildStats(d, h.lvl);
  const s = d.boss ? { ...d, lvl: h.lvl, gear: TIER_LVL.findLastIndex(l => l <= h.lvl), hp: Math.round(d.hp * k(1) * RUN.boss), atk: Math.round(d.atk * k(2) * 1.3), xp: Math.round(d.xp * k(3)) }
    : { ...w, hp: Math.round(w.hp * RUN.hp), atk: Math.round(w.atk * RUN.atk) };
  return { ...s, hp: Math.round(s.hp * (h.allies ? PARTY.hp : 1) * (h.deep ? DEEP.hp : 1)), atk: Math.round(s.atk * (h.deep ? DEEP.atk : 1)) };
}
function runKnockout(h) { // the room starts again, twice. The third knockout ends the run and costs nothing else
  const p = G.p; p.hp = p.maxHp; p.mp = p.maxMp; sfx('down'); h.falls++;
  if (--h.lives > 0) { loadMap(G.mapId, ...G.entry, null, h); return say(`Knocked out! The room starts again. ${h.lives} ${h.lives > 1 ? 'tries' : 'try'} left.`, '#ff9a9a'); }
  loadMap(p.home, MAPS[p.home].start);
  say('Knocked out! The run is over. Nothing was lost.', '#ff9a9a');
}
const runRank = h => h.falls === 0 && h.t <= h.spec.par ? 'S' : h.falls <= 1 && h.t <= h.spec.par * 1.5 ? 'A' : 'B';
function finishRun(h) {
  const p = G.p, rank = runRank(h), key = h.deep ? deepKey(h.id) : h.id, old = p.runs[key], coins = Math.round((h.deep ? DEEP.coins : 1) * wildCurve(h.lvl)[4] * 40 * { S: 2, A: 1.5, B: 1 }[rank]);
  h.done = true; h.rank = rank; h.coins = coins; p.coins += coins; p.crystals++;
  p.runs[key] = { clears: (old?.clears || 0) + 1, best: Math.min(old?.best || 1e6, Math.round(h.t)), rank: old && 'SAB'.indexOf(old.rank) < 'SAB'.indexOf(rank) ? old.rank : rank };
  if (!old) { // the first clear always pays the best rarity
    const it = rollDungeonGear(h, true, SLOTS[ri(0, 3)], 3);
    h.prize = it.s;
    p.bag.push(it); recordCodex(p, it); say('First clear! ' + gearName(it, p) + ' is in your bag.', '#c9a5ff');
  }
  say(`Dungeon clear! Rank ${rank} in ${clock(h.t)}. +${coins} coins and a Crystal.`, '#96ffbf'); sfx('quest'); questClear(h.id); save();
}
function huntGoal(h) {
  if (h.spec.rooms) {
    if (h.done) return `Clear! Rank ${h.rank} · ${clock(h.t)} · the door leads out`;
    const left = roomFoes(), sealed = roomSealed(), flames = unlit() ? `beacon ${h.lit + 1}/${G.map.beacons.length}` : '', waves = G.map.waves && sealed ? `wave ${h.wave + 1}/${G.map.waves.length + 1} · ` : '';
    return `Room ${h.room + 1}/${h.spec.rooms.length} · ${waves}${sealed ? G.map.arena ? 'beat the boss' : [left && left + (left > 1 ? ' foes' : ' foe'), flames].filter(Boolean).join(' · ') : 'door open'} · ${h.lives} ${h.lives > 1 ? 'tries' : 'try'} · ${clock(h.t)}`;
  }
  if (h.done) return 'Hunt complete! T for town';
  if (h.stage >= 0) return 'Defeat ' + MON[h.spec.bosses[h.stage]].name;
  if (huntRitualOpen(h)) return 'E at Altar or M · Enter boss arena';
  if (huntReadyForRitual(h)) return 'Go to Ritual Altar · E Perform Ritual';
  const killTxt = h.spec.elite ? (h.n >= h.spec.goal ? 'Giant slain' : 'Defeat the Giant') : 'Foes ' + h.n + '/' + h.spec.goal;
  return killTxt + ' · ' + h.spec.relicName + ' ' + (h.relics || 0) + '/' + h.spec.relics;
}
function enterArena() {
  const h = G.hunt;
  if (!h || h.spec.rooms || h.done || !huntRitualOpen(h)) return false;
  h.n = 0; h.stage++;
  const type = h.spec.bosses[h.stage];
  const arenaMap = h.spec.arena || (type === 'golem' ? 'depths' : 'peak');
  loadMap(arenaMap, 130, GROUND, null, h);
  if (!G.mons.some(m => m.type === type)) {
    G.mons = G.mons.filter(m => !m.d.boss && !m.d.prop);
    spawnMon(type, G.map.w - 320, G.map.w - 280, MON[type].fly ? 300 : GROUND);
  }
  sfx('portal'); return true;
}
function huntStats(d, h) {
  if (h.spec.rooms) return d.prop ? d : runStats(d, h);
  const s = h.spec, boss = d.boss;
  const hp = boss ? (d.hp || 4000) * (1 + (h.stars - 1) * 0.25) : s.hp * (d.fly ? 0.8 : 1);
  return { ...d, lvl: s.level, gear: Math.min(5, TIER_LVL.findLastIndex(l => l <= s.level)), hp: Math.round(hp),
    atk: Math.round(s.atk * (boss ? 1.55 : 1)), xp: boss ? s.reward : s.xp };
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
  if (h?.spec.rooms) { // a dungeon room: the last foe opens the door, and the boss ends the run
    if (h.done) return;
    if (m.d.boss && h.room === h.spec.rooms.length - 1) finishRun(h);
    else if (G.map.arena) { if (m.d.boss) roomClear(); } // a boss on the way only opens its door
    else if (!roomFoes() && G.map.clear !== false && !nextWave(h)) unlit() ? say('The foes are down. Light the beacons in order to open the door.', '#ffce69') : roomClear();
    return;
  }
  if (!h || h.done) return;
  if (h.stage < 0) {
    if (h.n < h.spec.goal && (!h.spec.elite || m.d.elite)) h.n++;
    const relNeed = h.spec.relics || 0;
    const relHave = (h.relics || 0) + G.drops.filter(d => d.k === 'relic' && !d.got).length;
    if (relHave < relNeed) {
      const remKills = Math.max(0, h.spec.goal - h.n), remRel = relNeed - relHave;
      const dropCount = h.spec.elite && m.d.elite ? remRel : (m.d.elite || remKills < remRel || Math.random() < 0.65) ? 1 : 0;
      const fy = floorAt(m.x, m.y), lost = (G.map.top && fy - m.y > 170) || (fy === GROUND && pitAt(m.x));
      for (let k = 0; k < dropCount; k++) {
        const d = { k: 'relic', name: h.spec.relicName, x: m.x + (k - (dropCount - 1) / 2) * 18, y: m.y - 12, vx: rnd(-65, 65), vy: rnd(-360, -250), fy, t: 45 };
        G.drops.push(d);
        if (lost) collect(d);
      }
    }
    if (huntReadyForRitual(h)) { say(huntGoal(h), '#e6b8ff'); sfx('quest'); }
    return;
  } else if (m.d.boss) {
    G.p[h.spec.token === 'Horn' ? 'horns' : 'crystals']++;
    if (h.spec.card) for (let k = 0; k < 5; k++) recordCard(G.p, h.spec.card);
    if (h.spec.mat && G.p.inv[h.spec.mat] != null) G.p.inv[h.spec.mat] += 2;
    const bonus = [h.spec.mat ? `+2 ${ITEMS[h.spec.mat].name}` : '', h.spec.card ? `+5 ${MON[h.spec.card].name} card progress` : ''].filter(Boolean).join(' · ');
    say('+1 ' + h.spec.token + (bonus ? ' · ' + bonus : '') + '!', '#ffd38a');
    if (h.stage + 1 === h.spec.bosses.length) h.done = true;
    else h.n = h.spec.goal;
  }
  if (h.done) { say(huntGoal(h), '#96ffbf'); sfx('quest'); }
}
