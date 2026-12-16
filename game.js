'use strict';
// Leafbound game logic: state, player, monsters, loot, quests, save. No DOM or canvas in this file.

const G = { slot: 0, p: null, map: MAPS.town, mapId: 'town', mons: [], drops: [], shots: [], haz: [], fx: [], parts: [], texts: [], log: [], respawns: [],
  cam: 0, t: 0, shake: 0, freeze: 0, paused: true, ui: null, muted: false, noMusic: false, nextShot: 0 };
const keys = {}, pressed = {};
function clearInput() {
  for (const k in pressed) delete pressed[k];
  for (const k in keys) keys[k] = false;
  if (G.p) { G.p.jumpBuffer = 0; G.p.action = null; }
}
// Split long display frames. Even on a 144 Hz display every frame gets fresh motion.
function advanceFrame(dt) {
  if (dt <= 0) return;
  const n = Math.ceil(dt * 120);
  for (let i = 0; i < n && !G.paused; i++) {
    update(dt / n);
    if (!i) for (const k in pressed) delete pressed[k];
  }
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.min(b, a + Math.floor(Math.random() * (b - a + 1)));
const xpNeed = l => Math.round(10 + 8 * l ** 1.7);
function say(s, c = '#fff') { G.log.push({ s, c, t: 4.5 }); if (G.log.length > 6) G.log.shift(); }
function fx(k, x, y, t, o) { G.fx.push({ k, x, y, t, t0: t, ...o }); }
const floatText = (x, y, s, c, big) => G.texts.push({ x, y, s, c, t: 0.9, t0: 0.9, vx: rnd(-18, 18), big });
// burst: spawn n particles. c is "r,g,b"; k: 0 glow dot, 1 star, 2 dust puff, 3 debris
function burst(x, y, n, o = {}) {
  if (G.parts.length > 500) return;
  for (let i = 0; i < n; i++) {
    const a = o.dir != null ? o.dir + rnd(-o.spread, o.spread) : rnd(0, 6.283), v = rnd(o.v0 ?? 40, o.v1 ?? 160), life = rnd(o.l0 ?? 0.25, o.l1 ?? 0.55);
    G.parts.push({ x: x + rnd(-1, 1) * (o.rx || 0), y: y + rnd(-1, 1) * (o.ry || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 300, life, t0: life, r: rnd(o.r0 ?? 1.5, o.r1 ?? 3.5), c: o.c || '255,255,255', k: o.k || 0 });
  }
}

// ---------- sound: tiny synth, [wave, start Hz, end Hz, seconds, volume] ----------
const SFX = { hit: ['square', 220, 90, 0.08, 0.07], swing: ['triangle', 320, 130, 0.07, 0.05], shoot: ['triangle', 720, 300, 0.08, 0.05],
  skill: ['sawtooth', 520, 140, 0.2, 0.06], hurt: ['sawtooth', 180, 60, 0.2, 0.08], coin: ['square', 990, 1480, 0.09, 0.04],
  pick: ['triangle', 520, 780, 0.08, 0.06], jump: ['triangle', 260, 420, 0.1, 0.035], level: ['square', 440, 1320, 0.5, 0.06],
  buy: ['square', 660, 990, 0.1, 0.045], portal: ['sine', 300, 900, 0.3, 0.07], down: ['sawtooth', 300, 40, 0.6, 0.08],
  quest: ['triangle', 520, 1040, 0.4, 0.08], slam: ['sawtooth', 110, 35, 0.35, 0.1], spit: ['triangle', 520, 190, 0.12, 0.05],
  dash: ['sawtooth', 260, 880, 0.2, 0.05], boom: ['sawtooth', 170, 28, 0.55, 0.11] };
let AC = null;
function sfx(name) {
  if (G.muted || typeof AudioContext === 'undefined') return;
  try {
    AC = AC || new AudioContext();
    if (AC.state === 'suspended') AC.resume();
    const [type, f0, f1, dur, vol] = SFX[name], o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur);
  } catch { /* audio is optional */ }
}

// ---------- gear and skills ----------
const gearStat = it => Math.round(GEAR[it.s].base[it.t] * RARITY[it.r].mult);
const gearName = (it, cls) => (it.r ? RARITY[it.r].name + ' ' : '') + (it.s === 'weapon' ? CLASSES[cls].weapons : GEAR[it.s].names)[it.t];
const gearPrice = (s, t) => Math.round(TIER_COST[t] * GEAR[s].price);
const gearValue = it => Math.max(1, Math.round(gearPrice(it.s, it.t) * 0.3 * RARITY[it.r].mult));
const pas = (p, key) => CLASSES[p.cls].skills.reduce((s, k) => s + (k.passive && k.passive[key] || 0) * p.skills[k.id], 0);
const skillMult = (sk, lv) => sk.base + sk.per * (lv - 1);
const className = p => p.adv ? CLASSES[p.cls].adv : CLASSES[p.cls].name;
const canAdvance = p => !p.adv && p.lvl >= ADV_LVL;
const safe = p => p.hurtT > 0 || p.dash > 0; // nothing can hurt the hero right now

function newPlayer(cls) {
  const p = { cls, diff: 1, lvl: 1, xp: 0, coins: 0, sp: 0, adv: false, skills: {}, inv: {}, bag: [], chests: [], q: { i: 0, st: 'new', n: 0 },
    eq: { weapon: { s: 'weapon', t: 0, r: 0 }, armor: { s: 'armor', t: 0, r: 0 }, hat: null, charm: null },
    x: 300, y: GROUND, vx: 0, vy: 0, face: 1, ground: true, rope: null, atkT: 0, swing: 0, hurtT: 0, dropT: 0, pickT: 0, dash: 0, cdT: {},
    grace: 0, jumpBuffer: 0, jumping: false, ropeLock: false, stride: 0, landing: 0, action: null, actionT: 0 };
  for (const id in ITEMS) p.inv[id] = 0;
  p.inv.hp = 5; p.inv.mp = 3;
  for (const s of CLASSES[cls].skills) { p.skills[s.id] = 0; p.cdT[s.id] = 0; }
  p.skills[CLASSES[cls].skills[0].id] = 1;
  calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp;
  return p;
}
function calcStats(p) {
  const c = CLASSES[p.cls], g = s => p.eq[s] ? gearStat(p.eq[s]) : 0, adv = p.adv ? 1.1 : 1;
  p.maxHp = Math.round((c.hp[0] + c.hp[1] * p.lvl + g('hat')) * (1 + pas(p, 'hpPct') / 100) * adv);
  p.maxMp = Math.round((c.mp[0] + c.mp[1] * p.lvl) * (1 + pas(p, 'mpPct') / 100));
  p.atk = (c.atk[0] + c.atk[1] * p.lvl + g('weapon')) * (1 + pas(p, 'dmgPct') / 100) * adv;
  p.def = g('armor'); p.crit = 5 + g('charm') + pas(p, 'critPct'); p.spd = 215 * (1 + pas(p, 'spdPct') / 100);
  if (p.hp > p.maxHp) p.hp = p.maxHp;
  if (p.mp > p.maxMp) p.mp = p.maxMp;
}
function gainXp(p, n) {
  if (p.lvl >= MAX_LVL) return;
  p.xp += n;
  while (p.lvl < MAX_LVL && p.xp >= xpNeed(p.lvl)) {
    p.xp -= xpNeed(p.lvl); p.lvl++; p.sp++; calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp;
    fx('lvl', p.x, p.y, 1.6); sfx('level'); burst(p.x, p.y - 20, 26, { k: 1, c: '255,225,120', v0: 60, v1: 220, g: -60, l0: 0.6, l1: 1.2, r0: 2, r1: 4.5, rx: 16 }); say(`Level up! You are level ${p.lvl}. Press K to spend your skill point.`, '#7ee081');
    if (p.lvl === ADV_LVL && !p.adv) say('Elder Mira can advance your class now. Visit her in town.', '#ffd23f');
  }
  if (p.lvl >= MAX_LVL) p.xp = 0;
}
function learn(id) {
  const p = G.p, sk = CLASSES[p.cls].skills.find(s => s.id === id);
  if (!sk || p.sp < 1 || p.lvl < sk.lvl || p.skills[id] >= SKILL_MAX || (sk.adv && !p.adv)) return false;
  p.sp--; p.skills[id]++; calcStats(p); sfx('buy');
  return true;
}
function advance() { // class advancement, offered by Elder Mira at ADV_LVL
  const p = G.p;
  if (!canAdvance(p)) return false;
  p.adv = true; p.skills[CLASSES[p.cls].skills.find(k => k.adv).id] = 1; calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp;
  fx('lvl', p.x, p.y, 2.2, { s: `${className(p).toUpperCase()}!` }); sfx('level');
  burst(p.x, p.y - 20, 40, { k: 1, c: '255,225,120', v0: 60, v1: 260, g: -60, l0: 0.7, l1: 1.5, r0: 2, r1: 4.5, rx: 16 });
  say(`You advanced to ${className(p)}! Your new skill is on B.`, '#ffd23f'); save();
  return true;
}
function equip(i) {
  const p = G.p, it = p.bag[i];
  if (!it || p.lvl < TIER_LVL[it.t]) return false;
  const old = p.eq[it.s]; p.eq[it.s] = it;
  if (old) p.bag[i] = old; else p.bag.splice(i, 1);
  calcStats(p); sfx('pick');
  return true;
}
function usePotion(id) {
  const p = G.p, stat = id === 'hp' ? 'hp' : 'mp', max = id === 'hp' ? p.maxHp : p.maxMp;
  if (!p.inv[id]) return say(`No ${ITEMS[id].name} left`, '#ff9a9a');
  if (p[stat] >= max) return;
  p.inv[id]--; p[stat] = Math.min(max, p[stat] + max * 0.4); sfx('pick');
  floatText(p.x, p.y - 70, `+${Math.round(max * 0.4)}`, id === 'hp' ? '#8dff9a' : '#8fd0ff');
  burst(p.x, p.y - 20, 12, { c: id === 'hp' ? '255,120,130' : '120,180,255', dir: -1.57, spread: 0.5, v0: 40, v1: 120, g: -80, l0: 0.5, l1: 0.9, rx: 12, ry: 16 });
}
function hurtPlayer(atk, dir) {
  const p = G.p, dmg = Math.max(1, Math.round((atk - p.def) * rnd(0.85, 1.15)));
  p.jumping = false; p.grace = p.jumpBuffer = 0;
  p.hp -= dmg; p.hurtT = 1; p.dash = 0; p.vx = dir * 220; p.vy = -260; p.ground = false; p.rope = null; G.shake = 0.15; sfx('hurt');
  floatText(p.x, p.y - 70, `-${dmg}`, '#ff7a8a'); burst(p.x, p.y - 30, 8, { k: 1, c: '255,110,120', v0: 80, v1: 200, r0: 2, r1: 3.5 });
  if (p.hp <= 0) {
    const lost = Math.floor(p.coins * 0.1);
    p.coins -= lost; p.hp = p.maxHp; p.mp = p.maxMp; sfx('down');
    loadMap('town', 300);
    say(`Knocked out! You wake up in town${lost ? ` and lost ${lost} coins` : ''}.`, '#ff9a9a');
  }
}

// ---------- attacks ----------
function melee(p, reach, max, mult) {
  for (const m of G.mons) {
    const dx = (m.x - p.x) * p.face;
    if (max && !m.dead && dx + m.d.w / 2 > -12 && dx - m.d.w / 2 < reach && m.y > p.y - 90 && m.y - m.d.h < p.y + 10) { hitMon(m, mult); max--; }
  }
}
function shoot(p, k, n, mult, pierce) {
  for (let i = 0; i < n; i++) G.shots.push({ k, x: p.x + p.face * 20, y: p.y - 26 + (i - (n - 1) / 2) * 11, vx: p.face * (k === 'arrow' ? 720 : 520), life: 0.62, mult, pierce, hit: new Set() });
}
function attack() {
  const p = G.p;
  p.atkT = CLASSES[p.cls].cd; p.swing = SWING; p.big = false;
  if (p.cls === 'knight') { melee(p, 78, 2, 1); fx('slash', p.x + p.face * 40, p.y - 34, 0.2, { face: p.face }); sfx('swing'); }
  else { shoot(p, p.cls === 'ranger' ? 'arrow' : 'bolt', 1, 1, 1); sfx('shoot'); }
}
const SKILLFX = {
  cleave(p, mult) { melee(p, 125, 6, mult); fx('slash', p.x + p.face * 52, p.y - 34, 0.28, { face: p.face, big: true }); burst(p.x + p.face * 70, p.y - 4, 8, { k: 2, c: '255,240,210', dir: -1.57, spread: 1.2, v0: 30, v1: 110, g: 60, r0: 3, r1: 6 }); },
  slam(p, mult) {
    for (const m of G.mons) if (!m.dead && Math.abs(m.x - p.x) < 180 + m.d.w / 2 && Math.abs(m.y - p.y) < 70) { hitMon(m, mult); if (!m.d.boss) m.stun = 1.5; }
    fx('slam', p.x, p.y, 0.5); G.shake = 0.3;
    burst(p.x, p.y - 2, 14, { k: 3, c: '150,120,90', dir: -1.57, spread: 1.1, v0: 160, v1: 380, g: 900, l0: 0.5, l1: 0.9, r0: 2.5, r1: 5, rx: 60 });
    burst(p.x, p.y - 4, 12, { k: 2, c: '255,240,210', dir: -1.57, spread: 1.5, v0: 40, v1: 150, g: 40, r0: 4, r1: 8, rx: 90 });
  },
  volley(p, mult) { shoot(p, 'arrow', 3, mult, 3); },
  rain(p, mult) {
    const hits = [];
    for (const m of G.mons) { const dx = (m.x - p.x) * p.face; if (!m.dead && dx > 10 && dx < 390 && Math.abs(m.y - p.y) < 230) { hits.push([m.x, m.y]); hitMon(m, mult); } }
    fx('rain', p.x + p.face * 200, p.y, 0.5, { face: p.face, hits });
  },
  nova(p, mult) {
    for (const m of G.mons) if (!m.dead && Math.hypot(m.x - p.x, m.y - m.d.h / 2 - (p.y - 24)) < 170 + m.d.w / 2) hitMon(m, mult);
    fx('nova', p.x, p.y - 30, 0.45); burst(p.x, p.y - 30, 22, { k: 1, c: '205,170,255', v0: 180, v1: 380, g: 0, l0: 0.3, l1: 0.6, r0: 2, r1: 4.5 });
  },
  spark(p, mult) {
    const d = m => Math.hypot(m.x - p.x, m.y - p.y);
    const near = G.mons.filter(m => !m.dead && d(m) < 400).sort((a, b) => d(a) - d(b)).slice(0, 5);
    fx('spark', 0, 0, 0.35, { pts: [[p.x + p.face * 22, p.y - 78], ...near.map(m => [m.x, m.y - m.d.h / 2])] });
    for (const m of near) { burst(m.x, m.y - m.d.h / 2, 8, { c: '190,220,255', v0: 100, v1: 300, g: 0, l0: 0.15, l1: 0.35 }); hitMon(m, mult); }
  },
  charge(p, mult) { p.dash = 0.3; p.dashHit = new Set(); p.dashMult = mult; sfx('dash'); fx('slash', p.x + p.face * 52, p.y - 34, 0.3, { face: p.face, big: true }); },
  comet(p, mult) {
    G.shots.push({ k: 'comet', x: p.x + p.face * 24, y: p.y - 28, vx: p.face * 900, life: 0.9, mult, pierce: 99, hit: new Set() }); G.shake = 0.12;
    burst(p.x + p.face * 22, p.y - 28, 10, { k: 1, c: '170,255,190', dir: p.face > 0 ? 0 : 3.14, spread: 0.6, v0: 100, v1: 320, g: 0, l0: 0.2, l1: 0.45 });
  },
  meteor(p, mult) { const x = clamp(p.x + p.face * 190, 40, G.map.w - 40); fx('meteor', x, floorAt(x, p.y - 2), 0.6, { face: p.face, mult }); },
};
function meteorHit(o) { // the meteor lands a moment after the cast
  o.hit = true; G.shake = 0.35; sfx('boom'); fx('boom', o.x, o.y, 0.45);
  for (const m of G.mons) if (!m.dead && Math.hypot(m.x - o.x, m.y - m.d.h / 2 - (o.y - 30)) < 140 + m.d.w / 2) hitMon(m, o.mult);
  burst(o.x, o.y - 4, 16, { k: 3, c: '120,80,60', dir: -1.57, spread: 1.2, v0: 180, v1: 420, g: 900, l0: 0.5, l1: 0.9, r0: 2.5, r1: 5, rx: 40 });
  burst(o.x, o.y - 20, 18, { k: 1, c: '255,170,80', v0: 120, v1: 340, g: 100, l0: 0.3, l1: 0.7, r0: 2, r1: 4.5 });
}
function cast(sk) {
  const p = G.p, lv = p.skills[sk.id];
  if (!lv || p.cdT[sk.id] > 0) return;
  if (p.mp < sk.mp) { p.cdT[sk.id] = 0.8; return say('Not enough MP', '#9ac7ff'); }
  p.mp -= sk.mp; p.cdT[sk.id] = sk.cd; p.atkT = CLASSES[p.cls].cd; p.swing = SWING; p.big = true;
  SKILLFX[sk.id](p, skillMult(sk, lv)); sfx('skill');
}

// ---------- player update ----------
function jump(p) {
  p.vy = -625; p.jumping = true; p.ground = false; p.grace = p.jumpBuffer = p.landing = 0;
  sfx('jump'); dust(p.x, p.y, 4);
}
function movePlayer(p, ax, dt) {
  const grounded = p.ground, px = p.x, py = p.y;
  if (p.dash > 0) {
    p.vx = p.face * 780; p.vy = 0;
    if (Math.floor(p.dash * 20) !== Math.floor((p.dash + dt) * 20)) fx('ghost', p.x, p.y, 0.25, { face: p.face });
    for (const m of G.mons) if (!m.dead && !p.dashHit.has(m) && Math.abs(m.x - p.x) < m.d.w / 2 + 34 && m.y > p.y - 90 && m.y - m.d.h < p.y + 10) { p.dashHit.add(m); hitMon(m, p.dashMult); }
  } else if (p.hurtT < 0.75) {
    const target = ax * p.spd;
    const rate = p.spd / (!ax ? 0.04 : ax * p.vx < 0 ? 0.032 : 0.055);
    p.vx = clamp(p.vx, -p.spd, p.spd);
    p.vx += clamp(target - p.vx, -rate * dt, rate * dt);
    if (ax) p.face = ax;
    if (p.jumpBuffer > 0 && (grounded || p.grace > 0)) jump(p);
  }
  // A short tap cuts only a voluntary jump. Knockback and rope dismounts keep their own arcs.
  if (p.jumping && !keys.Space) { p.vy = Math.max(p.vy, -415); p.jumping = false; }
  p.x = clamp(px + p.vx * dt, 20, G.map.w - 20);
  if (px === p.x) p.vx = 0;
  if (p.dash <= 0) { p.y += (p.vy + GRAV * dt / 2) * dt; p.vy += GRAV * dt; }
  p.ground = false;
  if (p.vy >= 0) {
    let land = GROUND;
    if (p.dropT <= 0) for (const [x, y, w] of G.map.plats)
      if (p.x > x - 6 && p.x < x + w + 6 && py <= y && y < land) land = y;
    if (p.y >= land) {
      if (p.vy > 380) { dust(p.x, land, 5); p.landing = 0.12; }
      p.y = land; p.vy = 0; p.ground = true; p.jumping = false;
      if (p.jumpBuffer > 0 && p.dash <= 0 && p.hurtT < 0.75) jump(p);
    }
  }
  if (grounded && !p.ground && p.vy > 0 && p.dropT <= 0 && p.dash <= 0) p.grace = 0.09;
  if (p.ground && p.dash <= 0) p.stride += Math.abs(p.x - px);
}
function playerActions(p, skills) {
  // A tap just before the next attack is ready should still count, even while holding X.
  for (const code of ['KeyX', 'KeyC', 'KeyV', 'KeyB']) if (pressed[code]) { p.action = code; p.actionT = 0.1; }
  if (p.atkT > 0) return;
  if (p.actionT > 0 && p.action) {
    const sk = skills.find(s => s.key && 'Key' + s.key === p.action);
    if (sk) cast(sk); else if (p.action === 'KeyX') attack();
    p.action = null;
  }
  if (keys.KeyX && p.atkT <= 0) attack();
  for (const sk of skills) if (sk.key && keys['Key' + sk.key] && p.atkT <= 0) cast(sk);
}
function updPlayer(dt) {
  const p = G.p, map = G.map, c = CLASSES[p.cls];
  for (const k of ['atkT', 'swing', 'hurtT', 'dropT', 'pickT', 'dash', 'grace', 'jumpBuffer', 'landing', 'actionT']) p[k] -= dt;
  for (const id in p.cdT) p.cdT[id] -= dt;
  const ax = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0);
  const portal = map.portals.find(q => Math.abs(q.x - p.x) < 40 && Math.abs((q.y || GROUND) - p.y) < 4);
  if (p.ropeLock && !keys[p.ropeLock]) p.ropeLock = false;
  if (p.rope) {
    const [rx, top, bot] = p.rope, dy = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0);
    p.x = rx; p.vx = p.vy = 0; p.y += dy * 150 * dt; p.climb = (p.climb || 0) + Math.abs(dy) * dt;
    if (pressed.Space) { p.rope = null; p.ropeLock = keys.ArrowUp ? 'ArrowUp' : 'ArrowDown'; p.vy = -420; p.vx = ax * p.spd; if (ax) p.face = ax; sfx('jump'); }
    else if (p.y <= top || p.y >= bot) { p.y = clamp(p.y, top, bot); p.rope = null; p.ground = true; }
  } else {
    if (pressed.Space && p.dash <= 0) {
      if (keys.ArrowDown && p.ground && p.y < GROUND) {
        p.dropT = 0.2; p.ground = false; p.ropeLock = 'ArrowDown'; p.grace = p.jumpBuffer = 0;
      } else p.jumpBuffer = 0.115;
    }
    const rope = !portal && !p.ropeLock && p.dropT <= 0 && p.jumpBuffer <= 0 && p.dash <= 0 && (keys.ArrowUp || keys.ArrowDown) && map.ropes.find(r => Math.abs(r[0] - p.x) < 16 &&
      (keys.ArrowUp ? p.y > r[1] + 4 && p.y <= r[2] + 2 : p.ground && Math.abs(p.y - r[1]) < 2));
    if (rope) {
      p.rope = rope; p.ground = p.jumping = false; p.grace = p.vx = p.vy = 0; p.x = rope[0];
      if (!keys.ArrowUp) p.y += 6;
      return;
    }
    movePlayer(p, ax, dt);
    playerActions(p, c.skills);
  }
  if (pressed.Digit1) usePotion('hp');
  if (pressed.Digit2) usePotion('mp');
  if (p.pickT <= 0) { // walking over loot that has landed picks it up; Z reaches farther and also catches loot in the air
    const z = keys.KeyZ, full = p.bag.length >= BAG_MAX; // a full bag leaves gear on the ground, without repeating the warning
    const d = G.drops.find(d => d.t > 0 && !d.got && Math.abs(d.x - p.x) < (z ? 44 : 24) && Math.abs(d.y - p.y) < 56 && (z || (d.vy === 0 && d.y >= d.fy && !(d.k === 'gear' && full))));
    if (d) { collect(d); p.pickT = 0.1; }
  }
  const town = G.mapId === 'town';
  p.hp = Math.min(p.maxHp, p.hp + p.maxHp * (town ? 0.08 : 0.004) * dt);
  p.mp = Math.min(p.maxMp, p.mp + p.maxMp * (town ? 0.08 : 0.015) * dt);
  if (pressed.ArrowUp && p.ground) {
    const npc = (map.npcs || []).find(n => Math.abs(n.x - p.x) < 60 && p.y === GROUND);
    const chest = (map.chests || []).find(c => !p.chests.includes(c.id) && Math.abs(c.x - p.x) < 34 && c.y === p.y);
    if (portal) { sfx('portal'); loadMap(portal.to, portal.tx, portal.ty); }
    else if (npc) (npc.id === 'shop' ? shop : talk)(); // menus live in ui.js
    else if (chest) openChest(chest);
  }
}
function openChest(c) {
  const p = G.p, coins = Math.round(TIER_COST[c.t] * 0.5), it = { s: SLOTS[ri(0, 3)], t: c.t, r: Math.random() < 0.3 ? 2 : 1 };
  p.chests.push(c.id); p.coins += coins; p.bag.push(it); // like quest rewards, a chest may overflow the bag
  say(`Treasure! ${coins} coins and ${gearName(it, p.cls)}.`, '#ffd23f'); sfx('quest'); save();
  burst(c.x, c.y - 20, 24, { k: 1, c: '255,220,110', dir: -1.57, spread: 0.9, v0: 120, v1: 320, g: 500, l0: 0.5, l1: 1, r0: 2, r1: 4.5 });
}
const dust = (x, y, n) => burst(x, y - 2, n, { k: 2, c: '255,250,235', dir: -1.57, spread: 1.4, v0: 20, v1: 70, g: 30, l0: 0.25, l1: 0.5, r0: 3, r1: 6, rx: 8 });
function collect(d) {
  const p = G.p, q = QUESTS[p.q.i];
  if (d.k === 'coin') { p.coins += d.n; say(`+${d.n} coins`, '#ffd23f'); sfx('coin'); }
  else if (d.k === 'item') {
    p.inv[d.id]++; say(`Picked up ${ITEMS[d.id].name}`); sfx('pick');
    if (q && p.q.st === 'active' && q.item === d.id && p.inv[d.id] === q.n) { say('Quest ready: return to Elder Mira.', '#ffd23f'); sfx('quest'); }
  } else {
    if (p.bag.length >= BAG_MAX) return say('Bag is full. Sell gear at the shop.', '#ff9a9a');
    const it = d.it, name = gearName(it, p.cls), cur = p.eq[it.s];
    p.bag.push(it); sfx('pick');
    if (p.lvl >= TIER_LVL[it.t] && (!cur || gearStat(it) > gearStat(cur))) { equip(p.bag.length - 1); say(`Equipped ${name}!`, '#7ee081'); }
    else say(`Picked up ${name}. Press I to see your bag.`, it.r ? '#c9a5ff' : '#fff');
  }
  d.got = 0.2; // flies to the hero, then disappears
}

// ---------- quests ----------
const questGoal = q => q.type === 'visit' ? 1 : q.n;
function questCount(p) { const q = QUESTS[p.q.i]; return q.type === 'collect' ? Math.min(q.n, p.inv[q.item]) : p.q.n; }
function questReady(p) { const q = QUESTS[p.q.i]; return !!q && p.q.st === 'active' && questCount(p) >= questGoal(q); }
function questEvent(type, key) {
  const p = G.p, q = QUESTS[p.q.i];
  if (!q || p.q.st !== 'active' || q.type !== type || (q.mon || q.map) !== key || p.q.n >= questGoal(q)) return;
  if (++p.q.n >= questGoal(q)) { say('Quest ready: return to Elder Mira.', '#ffd23f'); sfx('quest'); }
}
function questAccept() {
  const p = G.p, q = QUESTS[p.q.i];
  if (!q || p.q.st !== 'new') return false;
  p.q.st = 'active'; p.q.n = 0;
  return true;
}
function questComplete() {
  const p = G.p, q = QUESTS[p.q.i];
  if (!questReady(p)) return null;
  if (q.type === 'collect') p.inv[q.item] -= q.n;
  p.coins += q.coins;
  for (const id in q.items || {}) p.inv[id] += q.items[id];
  if (q.gear) p.bag.push({ ...q.gear }); // a quest reward may overflow the bag on purpose
  p.q = { i: p.q.i + 1, st: 'new', n: 0 };
  gainXp(p, q.xp); sfx('quest');
  return q;
}

// ---------- monsters ----------
function spawnMon(type, x0, x1) {
  let d = MON[type]; const x = rnd(x0, x1), el = ELITE;
  if (!d.boss && Math.random() < el.chance && !G.mons.some(q => q.d.elite))
    d = { ...d, elite: true, name: `${el.name} ${d.name}`, hp: d.hp * el.hp, atk: Math.round(d.atk * el.atk), xp: d.xp * el.xp, coin: d.coin.map(c => c * el.coin), w: Math.round(d.w * el.size), h: Math.round(d.h * el.size) };
  const k = DIFF[G.p ? G.p.diff : 1];
  if (k !== DIFF[1]) d = { ...d, hp: Math.round(d.hp * k.hp), atk: Math.round(d.atk * k.atk), xp: Math.round(d.xp * k.xp) };
  const surf = d.boss ? [GROUND] : [GROUND, ...G.map.plats.filter(q => x > q[0] + 30 && x < q[0] + q[2] - 30).map(q => q[1])];
  const y = d.fly ? rnd(300, 420) : surf[ri(0, surf.length - 1)];
  let lo = x0, hi = x1;
  if (!d.fly && y !== GROUND) { const q = G.map.plats.find(q => q[1] === y && x > q[0] && x < q[0] + q[2]); lo = q[0] + d.w / 2; hi = q[0] + q[2] - d.w / 2; }
  const m = { type, d, x, y, baseY: y, hov: y, lo, hi, zone: [x0, x1], face: Math.random() < 0.5 ? -1 : 1, hp: d.hp, hitT: 0, aggro: 0, kbv: 0, stun: 0,
    thinkT: rnd(0, 2), dir: 0, moving: false, ph: rnd(0, 6), dead: false, bs: 'walk', bt: 3, cast: 0, shotT: rnd(1, 3) };
  G.mons.push(m);
  return m;
}
function updBoss(m, dt) {
  const d = m.d, p = G.p, dx = p.x - m.x, w = G.map.w;
  m.bt -= dt; m.moving = false;
  if (m.bs === 'tele') {
    if (m.bt > 0) return;
    if (d.ai === 'slam') {
      for (const s of [-1, 1]) G.haz.push({ k: 'wave', x: m.x, y: m.y, vx: s * 330, life: 1.5, atk: d.atk });
      G.shake = 0.3; sfx('slam'); m.bs = 'walk'; m.bt = rnd(2.5, 4);
    } else { m.bs = 'charge'; m.bt = 0.8; }
  } else if (m.bs === 'charge') {
    m.x += m.face * 460 * dt; m.moving = true;
    if (m.bt <= 0 || m.x <= 70 || m.x >= w - 70) {
      m.bs = 'walk'; m.bt = rnd(2.5, 4);
      if (m.hp < d.hp / 2) for (let i = 0; i < 3; i++) G.haz.push({ k: 'bolt', x: clamp(p.x + (i - 1) * 130, 40, w - 40), t: 0.8 + i * 0.3, life: 2, atk: d.atk * 0.8 });
    }
  } else if (Math.abs(dx) < 700) {
    if (Math.abs(dx) > 30) { m.face = Math.sign(dx); m.x += m.face * d.spd * dt; m.moving = true; }
    if (m.bt <= 0) { m.bs = 'tele'; m.bt = 0.7; }
  }
  m.x = clamp(m.x, 70, w - 70);
}
function monShot(m, dt) { // ranged monsters stop, warn for a moment, then fire. True while winding up.
  const sh = m.d.shot, p = G.p, dx = p.x - m.x;
  if (m.cast > 0) {
    m.face = Math.sign(dx) || 1; m.moving = false;
    if ((m.cast -= dt) <= 0) {
      const y = m.y - m.d.h * 0.55, o = { k: 'shot', art: sh.k, x: m.x + m.face * m.d.w * 0.4, y, vx: m.face * sh.v, vy: 0, g: 0, life: 2.2, atk: m.d.atk * 0.8 };
      if (sh.lob) { o.g = 900; o.vx = clamp(dx / 0.9, -430, 430); o.vy = (p.y - 10 - y) / 0.9 - 405; } // lands where the hero stands, 0.9 s later
      if (sh.aim) { const dy = p.y - 24 - y, n = Math.hypot(dx, dy) || 1; o.vx = dx / n * sh.v; o.vy = dy / n * sh.v; }
      G.haz.push(o); sfx('spit');
    }
    return true;
  }
  const see = Math.abs(dx) < sh.range && Math.abs(dx) > 40 && Math.abs(p.y - m.y) < (sh.lob || sh.aim ? 190 : 46);
  if (see && (m.shotT -= dt) <= 0 && G.t >= G.nextShot) { m.cast = 0.55; m.shotT = sh.cd * rnd(0.8, 1.3); G.nextShot = G.t + 0.9; } // one wind-up at a time, so shots can be dodged
  return false;
}
function updMon(m, dt) {
  const d = m.d, p = G.p;
  m.hitT -= dt; m.aggro -= dt; m.ph += dt;
  if (m.stun > 0) { m.stun -= dt; m.moving = false; return; }
  if (d.boss) updBoss(m, dt);
  else if (!(d.shot && monShot(m, dt))) {
    if (d.fly && Math.abs(p.x - m.x) < 260) m.aggro = Math.max(m.aggro, 1);
    const hot = m.aggro > 0;
    let dir;
    if (hot) { const dx = p.x - m.x; dir = Math.abs(dx) > 10 ? Math.sign(dx) : 0; }
    else if (m.x < m.lo || m.x > m.hi) dir = m.x < m.lo ? 1 : -1; // walk home after a chase
    else { m.thinkT -= dt; if (m.thinkT <= 0) { m.thinkT = rnd(1, 3.5); m.dir = ri(-1, 1); } dir = m.dir; }
    const x0 = m.x, free = hot && (d.fly || m.baseY === GROUND);
    m.x += (dir * d.spd * (hot ? 1.5 : 1) + m.kbv) * dt; m.kbv -= m.kbv * Math.min(1, 8 * dt);
    m.x = clamp(m.x, free ? 30 : Math.min(m.lo, x0), free ? G.map.w - 30 : Math.max(m.hi, x0));
    if (dir) m.face = dir;
    m.moving = !!dir;
    if (!hot && (m.x <= m.lo && dir < 0 || m.x >= m.hi && dir > 0)) m.dir = -dir;
    if (d.fly) { m.hov += clamp((hot ? p.y - 4 : m.baseY) - m.hov, -80 * dt, 80 * dt); m.y = m.hov + Math.sin(m.ph * 2.2) * 8; }
  }
  if (!safe(p) && Math.abs(p.x - m.x) < d.w / 2 + 10 && p.y > m.y - d.h && p.y - 44 < m.y)
    hurtPlayer(d.atk * (m.bs === 'charge' ? 1.5 : 1), Math.sign(p.x - m.x) || 1);
}
function hitMon(m, mult) {
  if (m.dead) return;
  const p = G.p, crit = Math.random() * 100 < p.crit;
  const dmg = Math.max(1, Math.round(p.atk * mult * rnd(0.85, 1.15) * (crit ? 1.5 : 1)));
  m.hp -= dmg; m.hitT = 0.15; m.aggro = 6; sfx('hit'); G.freeze = crit ? 0.07 : 0.04;
  fx('hit', m.x + rnd(-6, 6), m.y - m.d.h * 0.5 + rnd(-6, 6), 0.18, { crit });
  burst(m.x, m.y - m.d.h * 0.5, crit ? 10 : 5, { k: crit ? 1 : 0, c: crit ? '255,215,90' : '255,255,255', v0: 90, v1: 260, l0: 0.15, l1: 0.35, r0: 1.5, r1: crit ? 4 : 2.8 });
  if (!m.d.boss) m.kbv = (Math.sign(m.x - p.x) || p.face) * (m.d.elite ? 50 : 160);
  floatText(m.x + rnd(-8, 8), m.y - m.d.h - 6, crit ? `${dmg}!` : String(dmg), crit ? '#ffd23f' : '#fff', crit);
  if (m.hp <= 0) killMon(m);
}
function floorAt(x, y) { // nearest surface at or below y
  let f = GROUND;
  for (const [qx, qy, qw] of G.map.plats) if (x > qx && x < qx + qw && qy >= y && qy < f) f = qy;
  return f;
}
function rollRarity(boss) { const r = Math.random(); return boss ? (r < 0.25 ? 3 : 2) : r < 0.03 ? 3 : r < 0.13 ? 2 : r < 0.4 ? 1 : 0; }
function killMon(m) {
  const d = m.d, p = G.p; m.dead = true;
  const fy = floorAt(m.x, m.y);
  const drop = o => G.drops.push({ ...o, x: m.x, y: m.y - 10, vx: rnd(-70, 70), vy: rnd(-380, -260), fy, t: 30 });
  if (d.boss || Math.random() < 0.7) drop({ k: 'coin', n: ri(d.coin[0], d.coin[1]) });
  if (d.mat && Math.random() < 0.45) drop({ k: 'item', id: d.mat });
  if (Math.random() < 0.08) drop({ k: 'item', id: 'hp' });
  if (Math.random() < 0.05) drop({ k: 'item', id: 'mp' });
  if (d.boss || d.elite || Math.random() < 0.05) drop({ k: 'gear', it: { s: SLOTS[ri(0, 3)], t: d.gear, r: d.elite ? Math.max(1, rollRarity(false)) : rollRarity(d.boss) } });
  fx('die', m.x, m.y, 0.4, { m }); burst(m.x, m.y - d.h / 2, d.boss ? 30 : 9, { k: 2, c: '255,255,255', v0: 30, v1: d.boss ? 260 : 120, g: -40, l0: 0.3, l1: 0.7, r0: 4, r1: d.boss ? 14 : 8, rx: d.w / 3, ry: d.h / 3 });
  const leech = pas(p, 'leech');
  if (leech) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * leech / 100);
  if (d.boss || d.elite) { say(`${d.name} defeated!`, '#ffd23f'); G.shake = 0.4; }
  G.respawns.push({ type: m.type, zone: m.zone, t: d.boss ? 60 : rnd(5, 9) });
  questEvent('kill', m.type); gainXp(p, d.xp);
}

// ---------- world ----------
function loadMap(id, x, y = GROUND) {
  G.mapId = id; G.map = MAPS[id];
  G.mons = []; G.drops = []; G.shots = []; G.haz = []; G.fx = []; G.parts = []; G.texts = []; G.respawns = [];
  for (const [type, n, x0, x1] of G.map.spawns) for (let i = 0; i < n; i++) spawnMon(type, x0, x1);
  const p = G.p; p.x = x; p.y = y; p.vx = p.vy = 0; p.rope = null;
  p.ground = true; p.ropeLock = p.jumping = false; p.action = null;
  p.jumpBuffer = p.grace = p.landing = p.stride = p.dropT = p.dash = 0;
  G.cam = clamp(p.x - W / 2, 0, G.map.w - W); G.irisT = G.t;
  questEvent('visit', id); save();
}
function update(dt) {
  const p = G.p;
  G.shake -= dt;
  if (G.freeze > 0) { const slow = Math.min(dt, G.freeze); G.freeze -= slow; dt -= slow * 0.88; } // hit-stop: a short slow motion, so key presses are not lost
  G.t += dt;
  updPlayer(dt);
  if (G.paused) return; // a menu opened this frame
  for (const m of G.mons) if (!m.dead) updMon(m, dt);
  for (const s of G.shots) {
    s.x += s.vx * dt; s.life -= dt;
    if (s.k === 'bolt' && Math.floor(s.life * 60) !== Math.floor((s.life + dt) * 60)) burst(s.x, s.y, 1, { c: '200,165,255', v0: 5, v1: 40, g: 0, l0: 0.15, l1: 0.3, r0: 1.5, r1: 3 });
    for (const m of G.mons) {
      const pad = s.k === 'comet' ? 26 : 4;
      if (m.dead || s.hit.has(m) || Math.abs(s.x - m.x) > m.d.w / 2 + 10 || s.y > m.y + pad || s.y < m.y - m.d.h - pad) continue;
      s.hit.add(m); hitMon(m, s.mult);
      if (--s.pierce <= 0) { s.life = 0; break; }
    }
  }
  for (const h of G.haz) { // monster shots, and boss attacks: ground waves and telegraphed lightning
    if (h.k === 'shot') {
      h.vy += h.g * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.life -= dt;
      if (h.y >= GROUND) h.life = 0;
      if (!safe(p) && Math.abs(p.x - h.x) < 16 && h.y > p.y - 50 && h.y < p.y + 4) { hurtPlayer(h.atk, Math.sign(h.vx) || 1); h.life = 0; }
      if (h.life <= 0) burst(h.x, h.y, 5, { k: 2, c: '255,255,255', v0: 20, v1: 70, g: 0, l0: 0.2, l1: 0.4, r0: 2, r1: 5 });
    } else if (h.k === 'wave') {
      h.x += h.vx * dt; h.life -= dt;
      if (!safe(p) && Math.abs(p.x - h.x) < 26 && p.y > h.y - 30 && p.y <= h.y + 2) hurtPlayer(h.atk, Math.sign(h.vx));
    } else {
      const armed = h.t > 0; h.t -= dt; h.life = h.t + 0.25;
      if (armed && h.t <= 0) { G.shake = 0.2; sfx('slam'); if (!safe(p) && Math.abs(p.x - h.x) < 36) hurtPlayer(h.atk, Math.sign(p.x - h.x) || 1); }
    }
  }
  for (const d of G.drops) {
    d.t -= dt;
    if (d.got) { d.got -= dt; d.x += (p.x - d.x) * Math.min(1, dt * 16); d.y += (p.y - 26 - d.y) * Math.min(1, dt * 16); if (d.got <= 0) d.t = 0; continue; }
    if (d.vy !== 0 || d.y < d.fy) {
      d.vy += GRAV * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      if (d.y >= d.fy && d.vy > 0) { d.y = d.fy; d.vy = 0; }
    }
  }
  for (const r of G.respawns) if ((r.t -= dt) <= 0) spawnMon(r.type, r.zone[0], r.zone[1]);
  for (const o of G.fx) if (o.k === 'meteor' && !o.hit && o.t < 0.15) meteorHit(o);
  for (const list of [G.fx, G.texts, G.log]) for (const o of list) o.t -= dt;
  for (const o of G.texts) { o.y -= (o.t > o.t0 - 0.25 ? 110 : 22) * dt; o.x += (o.vx || 0) * dt; }
  for (const q of G.parts) { q.life -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
  G.mons = G.mons.filter(m => !m.dead); G.shots = G.shots.filter(s => s.life > 0); G.drops = G.drops.filter(d => d.t > 0);
  G.haz = G.haz.filter(h => h.life > 0); G.respawns = G.respawns.filter(r => r.t > 0);
  G.fx = G.fx.filter(o => o.t > 0); G.texts = G.texts.filter(o => o.t > 0); G.log = G.log.filter(o => o.t > 0); G.parts = G.parts.filter(q => q.life > 0);
  const lead = p.hurtT > 0.75 ? 0 : clamp(p.vx * 0.18, -44, 44);
  G.cam += (clamp(p.x - W / 2 + lead, 0, G.map.w - W) - G.cam) * (1 - Math.exp(-9 * dt));
}

// ---------- shop ----------
function buy(id, n = 1) {
  const p = G.p, cost = ITEMS[id].buy * n;
  if (p.coins < cost) return false;
  p.coins -= cost; p.inv[id] += n; sfx('buy');
  return true;
}
const shopTier = p => TIER_LVL.findLastIndex(l => l <= p.lvl);
function buyGear(slot) {
  const p = G.p, t = shopTier(p), cost = gearPrice(slot, t);
  if (p.coins < cost || p.bag.length >= BAG_MAX) return false;
  p.coins -= cost; p.bag.push({ s: slot, t, r: 0 }); sfx('buy');
  if (!p.eq[slot] || gearStat(p.bag.at(-1)) > gearStat(p.eq[slot])) equip(p.bag.length - 1);
  return true;
}
function sellGear(i) {
  const p = G.p, it = p.bag[i];
  if (!it) return false;
  p.coins += gearValue(it); p.bag.splice(i, 1); sfx('coin');
  return true;
}
const matValue = p => Object.keys(ITEMS).reduce((s, id) => s + (ITEMS[id].sell || 0) * p.inv[id], 0);
function sellMats() { // keeps what the active collect quest still needs
  const p = G.p, q = QUESTS[p.q.i], keep = q && q.type === 'collect' && p.q.st === 'active' ? q.item : null;
  for (const id in ITEMS) if (ITEMS[id].sell && id !== keep) { p.coins += ITEMS[id].sell * p.inv[id]; p.inv[id] = 0; }
  sfx('coin');
}

// ---------- save ----------
const slotKey = i => SAVE_KEY + (i ? '-' + i : '');
function save() {
  const p = G.p; if (!p) return;
  try { localStorage.setItem(slotKey(G.slot), JSON.stringify({ cls: p.cls, diff: p.diff, lvl: p.lvl, xp: p.xp, coins: p.coins, sp: p.sp, adv: p.adv, skills: p.skills, inv: p.inv, eq: p.eq, bag: p.bag, chests: p.chests, q: p.q, muted: G.muted, noMusic: G.noMusic })); }
  catch { if (!G.saveWarned) { G.saveWarned = true; say('Could not save progress in this browser.', '#ff9a9a'); } }
}
function loadSave(i = G.slot) { // saved data is untrusted: rebuild every field with clamps
  try {
    const s = JSON.parse(localStorage.getItem(slotKey(i)));
    if (!s || !Object.hasOwn(CLASSES, s.cls)) return null;
    const int = (v, lo, hi) => Number.isFinite(v) ? clamp(Math.floor(v), lo, hi) : lo;
    const item = o => o && SLOTS.includes(o.s) ? { s: o.s, t: int(o.t, 0, 5), r: int(o.r, 0, 3) } : null;
    const p = newPlayer(s.cls); p.diff = [0, 1, 2].includes(s.diff) ? s.diff : 1;
    p.lvl = int(s.lvl, 1, MAX_LVL); p.xp = int(s.xp, 0, xpNeed(p.lvl) - 1); p.coins = int(s.coins, 0, 1e9);
    for (const id in ITEMS) p.inv[id] = int(s.inv && s.inv[id], 0, 9999);
    for (const slot of SLOTS) { const it = item(s.eq && s.eq[slot]); p.eq[slot] = it && it.s === slot && TIER_LVL[it.t] <= p.lvl ? it : p.eq[slot]; }
    p.bag = (Array.isArray(s.bag) ? s.bag : []).map(item).filter(Boolean).slice(0, BAG_MAX + QUESTS.length);
    p.adv = s.adv === true && p.lvl >= ADV_LVL;
    let spent = p.adv ? -1 : 0; // the advancement gives its skill's first level for free
    for (const sk of CLASSES[p.cls].skills) { p.skills[sk.id] = Math.max(p.skills[sk.id], sk.adv && p.adv ? 1 : 0, p.lvl >= sk.lvl && (!sk.adv || p.adv) ? int(s.skills && s.skills[sk.id], 0, SKILL_MAX) : 0); spent += p.skills[sk.id]; }
    p.sp = clamp(int(s.sp, 0, MAX_LVL), 0, Math.max(0, p.lvl - spent)); // one point per level
    const known = Object.values(MAPS).flatMap(m => m.chests || []).map(c => c.id);
    p.chests = known.filter(id => Array.isArray(s.chests) && s.chests.includes(id));
    const qi = int(s.q && s.q.i, 0, QUESTS.length);
    p.q = { i: qi, st: s.q && s.q.st === 'active' && qi < QUESTS.length ? 'active' : 'new', n: int(s.q && s.q.n, 0, 999) };
    G.muted = s.muted === true; G.noMusic = s.noMusic === true;
    calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp;
    return p;
  } catch { return null; }
}
