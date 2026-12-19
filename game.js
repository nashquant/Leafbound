'use strict';
// Leafbound game logic: state, player, monsters, loot, quests, save. No DOM or canvas in this file.

const G = { slot: 0, p: null, map: MAPS.town, mapId: 'town', mons: [], drops: [], shots: [], haz: [], fx: [], parts: [], texts: [], log: [], respawns: [],
  cam: 0, camY: 0, aimY: GROUND, t: 0, shake: 0, freeze: 0, paused: true, ui: null, muted: false, noMusic: false, nextShot: 0, nextRush: 0, pending: [], returnTrip: null, hunt: null, dusk: 45, guide: null };
const keys = {}, pressed = {};
function clearInput() {
  for (const k in pressed) delete pressed[k];
  for (const k in keys) keys[k] = false;
  if (G.p) { G.p.jumpBuffer = 0; G.p.downT = null; G.p.action = null; }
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
function floatText(x, y, s, c, to, ally = false) {
  // Spread simultaneous hits horizontally. Stack repeated hits on the same target.
  const origin = x;
  for (let i = 0; i < 5; i++) {
    const near = G.texts.find(o => Math.abs(o.y-y) < 30 && Math.abs(o.x-x) < 10*(s.length+o.s.length)+7);
    if (!near) break;
    const side = near.x + Math.sign(x-near.x) * (10*(s.length+near.s.length)+8);
    if (x !== near.x && Math.abs(side-origin) < 40) x = side;
    else { y -= 35; x = origin; }
  }
  G.texts.push({ x, y, s, c, to, ally, t: 0.9, t0: 0.9, vx: rnd(-7, 7) });
}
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
  dash: ['sawtooth', 260, 880, 0.2, 0.05], boom: ['sawtooth', 170, 28, 0.55, 0.11],
  gust: ['sine', 155, 52, .53, .13],
  bellGold: ['sine', 784, 778, 1.7, 0.07], bellTeal: ['sine', 523, 519, 2.3, 0.08], bellWhite: ['triangle', 1175, 1168, 1.9, 0.04] }; // three bells, each a fifth apart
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
const setCount = (p, id) => SLOTS.filter(s => p.eq[s]?.set === id).length;
const setBonus = (p, key) => Object.entries(SETS).reduce((n, [id, d]) => n + (d.two[0] === key && setCount(p, id) >= 2 ? d.two[1] : 0), 0);
const setFull = (p, id) => setCount(p, id) === SLOTS.length;
function gearName(it, p) {
  const stars = '★'.repeat(it.stars || 0), rarity = it.r ? RARITY[it.r].name + ' ' : '';
  const meta = gearMeta(it);
  if (meta) return stars + rarity + meta.name;
  if (it.s !== 'weapon') return stars + rarity + GEAR[it.s].names[it.t];
  const names = PATHS[p.path]?.weapons || CLASSES[p.cls].weapons;
  return stars + rarity + (p.form ? formsFor(p)[p.form] : names[it.t]);
}
const gearPrice = (s, t) => Math.round(TIER_COST[t] * GEAR[s].price);
const gearValue = it => Math.max(1, Math.round(gearPrice(it.s, it.t) * 0.3 * RARITY[it.r].mult));
const pas = (p, key) => CLASSES[p.cls].skills.reduce((s, k) => s + (k.passive && k.passive[key] || 0) * p.skills[k.id], 0);
const skillMult = (sk, lv) => sk.base + sk.per * (lv - 1);
const className = p => PATHS[p.path]?.name || CLASSES[p.cls].name;
const canAdvance = p => !p.adv && p.lvl >= ADV_LVL;
const freeRank = (p, sk) => sk.key === 'C' || (sk.adv && p.adv) || (sk.key === 'D' && p.lvl >= sk.lvl) ? 1 : 0;
const safe = p => p.hurtT > 0 || p.dash > 0 || p.evadeT > 0; // nothing can hurt the hero right now

// A hero's name uses only what the bitmap font can draw. It also reaches the menus as HTML, so nothing else may pass.
const heroName = s => String(s ?? '').replace(/[^A-Za-z0-9]/g, '').slice(0, 12);
function newPlayer(cls) {
  const p = { name: '', cls, diff: 1, lvl: 1, xp: 0, coins: 0, crystals: 0, horns: 0, runs: {}, wardrobe: [], look: {}, codex: [], side: {}, party: null, fam: null, sp: 0, adv: false, path: null, trait: null, home: 'town', bellVisited: false, seen: ['town'], story: { branch: null }, hurtN: 0, echoT: 0, hop: false, guardT: 0, skills: {}, talents: {}, attrs: {}, defeats: {}, cards: {}, forks: {C:[], V:[], B:[], D:[]}, form: 0, elem: null, legacy: false, inv: {}, bag: [], chests: [], q: { i: 0, st: 'new', n: 0 },
    eq: { weapon: { s: 'weapon', t: 0, r: 0 }, armor: { s: 'armor', t: 0, r: 0 }, hat: null, charm: null },
    x: 300, y: GROUND, vx: 0, vy: 0, face: 1, ground: true, rope: null, atkT: 0, swing: 0, chainT: 0, hurtT: 0, dropT: 0, pickT: 0, dash: 0, evadeT: 0, linkT: 0, airDash: false, tap: 0, tapT: 0, downT: null, cdT: { brace: 0, riptide: 0, resonance: 0, holy: 0, perfectDodge: 0 }, scrap: 0,
    brace: false, deflectT: 0, riposteT: 0, perfectT: 0, gather: false, gatherT: 0, surgeT: 0, dashFlash: 0, slipT: 0,
    grace: 0, jumpBuffer: 0, jumping: false, stride: 0, landing: 0, action: null, actionT: 0 };
  for (const id in ATTRS) p.attrs[id] = 0;
  for (const id of [...FLAGS, ...COAST_FLAGS]) p.story[id] = false;
  for (const branch of TALENTS) for (const [id] of branch.nodes) p.talents[id] = 0;
  for (const id in ITEMS) p.inv[id] = 0;
  p.inv.hp = 5; p.inv.mp = 3;
  for (const s of CLASSES[cls].skills) { p.skills[s.id] = 0; p.cdT[s.id] = 0; }
  p.cdT.hp = p.cdT.mp = 0; // tonics share the skills' cooldown clock
  calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp;
  return p;
}
function calcStats(p) {
  const c = CLASSES[p.cls], g = s => p.eq[s] ? gearStat(p.eq[s]) : 0, adv = p.adv ? 1.1 : 1;
  const a = p.attrs, cards = p.cards, mc = 8 * hasGearPassive(p, 'masterCraft') + wingPower(p, 'might');
  for (const sk of c.skills) if (freeRank(p, sk) && !p.skills[sk.id]) p.skills[sk.id] = 1;
  p.maxHp = Math.round((c.hp[0] + c.hp[1] * p.lvl + g('hat') + gearAffixSum(p, 'hp') + 8*a.vitality) * (1 + (pas(p, 'hpPct') + setBonus(p, 'hpPct') + mc - 0.8 * wingPower(p, 'wrath')) / 100 + (cards.armor === 'crag' ? 0.12 : 0)) * adv);
  p.maxMp = Math.round((c.mp[0] + c.mp[1] * p.lvl + gearAffixSum(p, 'mp') + 5*a.insight) * (1 + (pas(p, 'mpPct') + wingPower(p, 'mp')) / 100 + (cards.hat === 'moth' ? 0.2 : 0)));
  p.atk = (c.atk[0] + c.atk[1] * p.lvl + g('weapon') + gearAffixSum(p, 'atk') + a.might) * (1 + (pas(p, 'dmgPct') + setBonus(p, 'dmgPct') + gearAffixSum(p, 'dmgPct') + mc + wingPower(p, 'wrath')) / 100) * adv * (cards.weapon === 'thorn' ? 1.08 : 1);
  p.def = Math.round((g('armor') + gearAffixSum(p, 'def') + (cards.armor === 'beetle' ? 6 : 0)) * (1 + partyBonus(p, 'defPct') / 100));
  p.crit = Math.min(100, 5 + a.luck + (cards.charm === 'boar' ? 8 : 0) + g('charm') + gearAffixSum(p, 'crit') + pas(p, 'critPct') + setBonus(p, 'critPct') + partyBonus(p, 'crit') + 2 * p.talents.crit + wingPower(p, 'crit'));
  p.spd = 215 * (1 + a.agility * 0.005 + (cards.charm === 'wisp' ? 0.08 : 0) + (pas(p, 'spdPct') + setBonus(p, 'spdPct') + gearAffixSum(p, 'spdPct') + partyBonus(p, 'spdPct') + wingPower(p, 'speed')) / 100 + 0.02 * p.talents.stride);
  const aspdBonus = a.agility * 2.5 + weaponAspd(p.eq.weapon) + gearAffixSum(p, 'aspdPct') + setBonus(p, 'aspdPct') + partyBonus(p, 'aspdPct') + wingPower(p, 'haste');
  p.aspd = clamp(1 + aspdBonus / 100, 0.75, 2.2);
  if (p.hp > p.maxHp) p.hp = p.maxHp;
  if (p.mp > p.maxMp) p.mp = p.maxMp;
}
function gainXp(p, n) {
  if (p.lvl >= MAX_LVL) return;
  p.xp += n;
  while (p.lvl < MAX_LVL && p.xp >= xpNeed(p.lvl)) {
    p.xp -= xpNeed(p.lvl); p.lvl++; p.sp++; calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp;
    fx('lvl', p.x, p.y, 1.6); sfx('level'); burst(p.x, p.y - 20, 26, { k: 1, c: '255,225,120', v0: 60, v1: 220, g: -60, l0: 0.6, l1: 1.2, r0: 2, r1: 4.5, rx: 16 }); say(`Level up! You are level ${p.lvl}. K for skills and attributes.`, '#7ee081');
    if (p.lvl === FINISHER_LVL) say('X unlocked! Dodge with a dash, then press X for bonus damage.', '#87ffe0');
    if (p.lvl === WEST_LVL) say('The west road is open! Press M.', '#ffd23f');
    if (p.lvl === ADV_LVL) say('Hunts unlocked! Press M in town.' + (p.adv ? '' : ' Pick a path with K.'), '#ffd23f');
    if (p.lvl === traitLevel(p) && !p.trait) say('Choose a trait with K.', '#ffd23f');
    if (mastery(p)) say(mastery(p)[0] + ' unlocked! Press K to see your new power.', '#ffd23f');
  }
  if (p.lvl >= MAX_LVL) p.xp = 0;
}
function learn(id) {
  const p = G.p, sk = CLASSES[p.cls].skills.find(s => s.id === id);
  if (!sk || p.sp < 1 || p.skills[id] >= SKILL_MAX || (sk.adv ? !p.adv : p.lvl < sk.lvl)) return false;
  p.sp--; p.skills[id]++; calcStats(p); sfx('buy');
  return true;
}
function advance(path = pathsFor(G.p.cls)[0]) {
  const p = G.p, first = !p.adv;
  if (!pathsFor(p.cls).includes(path) || (first && p.lvl < ADV_LVL) || path === p.path || (!first && !G.map.hub)) return false;
  p.path = path; p.adv = true; p.trait = null;
  calcStats(p);
  if (first) { p.hp = p.maxHp; p.mp = p.maxMp; }
  p.guardT = p.dash = p.landPulse = p.momentum = 0; p.radiant = false;
  G.fx = G.fx.filter(o => o.k !== 'meteor' && o.k !== 'pact');
  G.pending = []; G.shots = [];
  fx('lvl', p.x, p.y, 2.2, { s: `${className(p).toUpperCase()}!` }); sfx('level');
  burst(p.x, p.y - 20, 40, { k: 1, c: '255,225,120', v0: 60, v1: 260, g: -60, l0: 0.7, l1: 1.5, r0: 2, r1: 4.5, rx: 16 });
  say(`You advanced to ${className(p)}! Your new skill is on B.`, '#ffd23f'); save();
  return true;
}
function equip(i) {
  const p = G.p, it = p.bag[i];
  if (!it || p.lvl < itemLevel(it)) return false;
  const old = p.eq[it.s]; p.eq[it.s] = it;
  if (old) p.bag[i] = old; else p.bag.splice(i, 1);
  calcStats(p); sfx('pick');
  return true;
}
function usePotion(id) {
  const p = G.p, stat = id === 'hp' ? 'hp' : 'mp', max = id === 'hp' ? p.maxHp : p.maxMp;
  if (!p.inv[id]) return say(`No ${ITEMS[id].name} left`, '#ff9a9a');
  if (p[stat] >= max || p.cdT[id] > 0) return;
  const gain = max * ((p.cards.hat === 'pip' ? 0.6 : 0.4) + 0.15 * hasGearPassive(p, 'tonicBoost'));
  p.inv[id]--; p.cdT[id] = TONIC_CD; p[stat] = Math.min(max, p[stat] + gain); sfx('pick');
  floatText(p.x, p.y - 70, `+${Math.round(gain)}`, id === 'hp' ? '#8dff9a' : '#8fd0ff');
  burst(p.x, p.y - 20, 12, { c: id === 'hp' ? '255,120,130' : '120,180,255', dir: -1.57, spread: 0.5, v0: 40, v1: 120, g: -80, l0: 0.5, l1: 0.9, rx: 12, ry: 16 });
}
// How far the hero sees, in world pixels. A dark cave (`dark` on the map) leaves a lantern's reach; a blinding hit leaves an arm's.
const SIGHT = { open: 1000, dark: 270, blind: 120 };
const sightNow = () => G.blindT > 0 ? SIGHT.blind : G.map.dark ? SIGHT.dark : SIGHT.open;
function blind(sec) { // a second hit does not add time, so the light always comes back
  if (G.blindT > 0) return;
  G.blindT = sec; sfx('gust'); floatText(G.p.x, G.p.y - 92, 'Blinded!', '#c9a6ff');
}
function hurtPlayer(atk, dir, boss = false, src = null, dims = src?.d?.blind) { // dims: seconds without sight
  const p = G.p;
  let reduction = boss && p.cards.armor === 'golem' ? 0.8 : 1;
  if (boss) reduction *= Math.pow(0.88, hasGearPassive(p, 'bossWard'));
  reduction *= Math.pow(0.9, hasGearPassive(p, 'ironWill')) * (1 - wingPower(p, 'ward') / 100);
  const braced = p.brace && dir !== p.face; // the shield covers the front only: dir points away from the blow
  const dmg = Math.max(1, Math.round((atk - p.def) * reduction * (braced ? 1 - BRACE.cut : 1) * rnd(0.85, 1.15)));
  if (p.guardT > 0) return block(p);
  if (braced && p.deflectT > 0) return deflect(p, src);
  if (braced) fx('shieldHit', p.x, p.y, 0.24, { face: p.face });
  if (src && !src.dead && hasGearPassive(p, 'thorns') && !G.thorns) {
    G.thorns = true; hitMon(src, 0.8 * hasGearPassive(p, 'thorns')); G.thorns = false;
  }
  if (dims && !braced) blind(dims);
  p.landPulse = 0; p.jumping = false; p.grace = p.jumpBuffer = 0; p.hurtN++; // rites read hurtN to tell a clean dodge
  p.evadeT = p.linkT = 0; p.downT = p.action = null;
  p.hp -= dmg; p.hurtT = braced ? 0.55 : 1; p.dash = 0; p.rope = null; G.shake = 0.15; sfx(braced ? 'hit' : 'hurt');
  if (!braced && p.cards.armor !== 'knothop') { p.vx = dir * 220; p.vy = -260; p.ground = false; }
  floatText(p.x, p.y - 70, `-${dmg}`, '#ff7a8a'); burst(p.x, p.y - 30, 8, { k: 1, c: '255,110,120', v0: 80, v1: 200, r0: 2, r1: 3.5 });
  if (p.hp <= 0 && setFull(p, 'ash') && !(p.cdT.ember > 0)) { // Last Ember
    p.hp = Math.round(p.maxHp * SET_FX.ember); p.cdT.ember = SET_FX.again;
    floatText(p.x, p.y - 92, 'Last Ember!', '#ffb36b'); fx('lastember', p.x, p.y - 28, 0.55); burst(p.x, p.y - 30, 24, { k: 1, c: '255,140,80', v0: 80, v1: 260, l0: 0.3, l1: 0.7 }); sfx('quest');
  }
  if (p.hp <= 0) {
    if (runOf()) return runKnockout(G.hunt);
    const retry = G.hunt ? null : G.map.retry, lost = retry ? 0 : Math.floor(p.coins * 0.1);
    p.coins -= lost; p.hp = p.maxHp; p.mp = p.maxMp; sfx('down');
    if (retry) { loadMap(...retry); return say('Knocked out! You wake up at ' + G.map.name + '. Nothing was lost.', '#ff9a9a'); }
    loadMap(p.home, MAPS[p.home].start);
    say(`Knocked out! You wake up in town${lost ? ` and lost ${lost} coins` : ''}.`, '#ff9a9a');
  }
}
const teach = p => { if (!G.taught) { G.taught = true; say(ABILITY[p.cls].tip, '#ffe788'); } }; // one line, the first time a class ability is used
// A hit met by a shield that went up a moment ago costs nothing, stuns its owner and opens a short window of stronger hits.
function deflect(p, src) {
  p.deflectT = 0; p.hurtT = 0.4; p.riposteT = BRACE.riposte; G.freeze = 0.07; sfx('slam');
  if (src && !src.d.boss) { src.stun = Math.max(src.stun || 0, BRACE.stun); src.plan = null; }
  floatText(p.x, p.y - 73, 'Deflect!', '#ffe788'); fx('deflect', p.x, p.y, 0.38, { face: p.face });
  if (!G.deflectTold) { G.deflectTold = true; say(`Deflect! +${BRACE.bonus * 100}% damage for ${BRACE.riposte}s. Direct contact stuns normal foes.`, '#ffe788'); }
}

// ---------- attacks ----------
function melee(p, reach, max, mult) {
  for (const m of G.mons) {
    const dx = (m.x - p.x) * p.face;
    if (max && !m.dead && dx + m.d.w / 2 > -12 && dx - m.d.w / 2 < reach && m.y > p.y - 90 && m.y - m.d.h < p.y + 10) { hitMon(m, mult); max--; }
  }
}
function shoot(p, k, n, mult, pierce) {
  for (let i = 0; i < n; i++) G.shots.push({ k, volley: k === 'arrow' && n > 1, x: p.x + p.face * 20, y: p.y - 26 + (i - (n - 1) / 2) * 11, vx: p.face * (k === 'arrow' ? 720 : 520), life: 0.62, mult, pierce, hit: new Set() });
}
// A heavy hit can interrupt a wind-up (see hitMon). Shots born inside `act` carry the mark to their target.
function heavy(on, act) {
  const n = G.shots.length;
  if (on && !G.by && G.p) { deflectOrbs(G.p); clearBrambles(G.p); }
  G.heavy = on; act(); G.heavy = false;
  if (on) for (const s of G.shots.slice(n)) s.heavy = true;
}
function skillCast(act) {
  const n = G.shots.length;
  if (!G.by && G.p) clearBrambles(G.p);
  G.skillHit = true;
  try { act(); } finally { G.skillHit = false; }
  for (const s of G.shots.slice(n)) s.skill = true;
}
// A hit belongs to the hero unless a companion acts (see hitMon). Shots born inside `act` remember who loosed them.
function acting(a, act) {
  if (a === G.p) return act();
  const n = G.shots.length;
  G.by = a; act(); G.by = null;
  for (const s of G.shots.slice(n)) s.by = a;
}
function attack(p = G.p) {
  p.chain = p.chainT > 0 ? ((p.chain || 0) + 1) % 3 : 0; // strike, follow-up, finisher
  const finish = p.chain === 2;
  p.motion = ['atk', 'follow', 'third'][p.chain];
  acting(p, () => heavy(finish, () => basicAttack(p, finish)));
  if (finish && setFull(p, 'warden')) {
    heavy(true, () => wave(p.x, p.y - 25, SET_FX.reach, SET_FX.aftershock, SETS.warden.color)); // Aftershock
    fx('aftershock', p.x, p.y, 0.36, { radius: SET_FX.reach });
  }
  if (finish) p.atkT *= FINISH.rest;
  p.chainT = p.atkT + 0.55;
  p.swing = p.swingDuration = finish ? Math.max(0.32, Math.min(0.42, p.atkT)) : Math.min(SWING, p.atkT);
}
const SKILLFX = {
  cleave(p, mult) { melee(p, 125, 6, mult); fx('slash', p.x + p.face * 52, p.y - 34, 0.28, { face: p.face, big: true }); burst(p.x + p.face * 70, p.y - 4, 8, { k: 2, c: '255,240,210', dir: -1.57, spread: 1.2, v0: 30, v1: 110, g: 60, r0: 3, r1: 6 }); },
  slam(p, mult) {
    for (const m of G.mons) if (!m.dead && Math.abs(m.x - p.x) < 180 + m.d.w / 2 && Math.abs(m.y - p.y) < (p.trait === 'skybound' ? 185 : 70)) { hitMon(m, mult); if (!m.d.boss) m.stun = Math.max(m.stun, 1.5); }
    fx('slam', p.x, p.y, 0.5); G.shake = 0.3;
    burst(p.x, p.y - 2, 14, { k: 3, c: '150,120,90', dir: -1.57, spread: 1.1, v0: 160, v1: 380, g: 900, l0: 0.5, l1: 0.9, r0: 2.5, r1: 5, rx: 60 });
    burst(p.x, p.y - 4, 12, { k: 2, c: '255,240,210', dir: -1.57, spread: 1.5, v0: 40, v1: 150, g: 40, r0: 4, r1: 8, rx: 90 });
  },
  volley(p, mult) {
    shoot(p, 'arrow', 3, mult, 3);
    fx('fan', p.x, p.y-26, .32, {face:p.face});
  },
  rain(p, mult) {
    const hits = [];
    for (const m of G.mons) { const dx = (m.x - p.x) * p.face; if (activeFoe(m) && dx > 10 && dx < 390 && Math.abs(m.y - p.y) < 230) { hits.push([m.x, m.y]); hitMon(m, mult); } }
    fx('rain', p.x + p.face * 200, p.y, 0.5, { face: p.face, hits, from:p.x });
  },
  nova(p, mult) {
    for (const m of G.mons) if (!m.dead && Math.hypot(m.x - p.x, m.y - m.d.h / 2 - (p.y - 24)) < 170 + m.d.w / 2) hitMon(m, mult, p.trait);
    fx('nova', p.x, p.y - 30, 0.45, { element:p.trait }); burst(p.x, p.y - 30, 22, { k: 1, c: '205,170,255', v0: 180, v1: 380, g: 0, l0: 0.3, l1: 0.6, r0: 2, r1: 4.5 });
  },
  spark(p, mult) {
    const d = m => Math.hypot(m.x - p.x, m.y - p.y);
    const near = G.mons.filter(m => activeFoe(m) && d(m) < 400).sort((a, b) => d(a) - d(b)).slice(0, 5);
    fx('spark', 0, 0, 0.35, { source:true, pts: [[p.x + p.face * 22, p.y - 78], ...near.map(m => [m.x, m.y - m.d.h / 2])] });
    for (const m of near) { burst(m.x, m.y - m.d.h / 2, 8, { c: '190,220,255', v0: 100, v1: 300, g: 0, l0: 0.15, l1: 0.35 }); hitMon(m, mult, 'spark'); }
  },
  sunwheel(p, mult) {
    const y = p.y - 30, radius = 146;
    for (const m of targets(p.x, y, radius)) hitMon(m, mult);
    fx('sunwheel', p.x, y, 0.36, { radius, face: p.face });
  },
  crosswind(p, mult) {
    const hit = new Set(); // a target straddling the launch point takes only one hit
    for (const dir of [-1, 1]) G.shots.push({ k: 'wind', x: p.x, y: p.y - 28, vx: dir * 800, life: 0.46, mult, pierce: 99, hit });
    fx('crosswind', p.x, p.y - 28, 0.26);
  },
  frostseal(p, mult) {
    const foe = targets(p.x, p.y - 28, 300)[0];
    const x = foe ? foe.x : p.x + 90 * p.face, y = foe ? foe.y - foe.d.h / 2 : p.y - 28;
    const radius = 119;
    for (const m of targets(x, y, radius)) {
      hitMon(m, mult, 'water');
      if (!m.d.boss && !m.d.prop) m.ice = m.stun = Math.max(1.25, m.stun);
    }
    fx('frostseal', x, y, 0.5, { radius });
  },
  charge(p, mult) { p.evadeT = 0; p.dash = CHARGE_TIME; p.dashHit = new Set(); p.dashMult = mult; sfx('dash'); if (p.path !== 'lord') fx('slash', p.x + p.face * 52, p.y - 34, 0.3, { face: p.face, big: true }); },
  comet(p, mult) {
    G.shots.push({ k: 'comet', x: p.x + p.face * 24, y: p.y - 28, vx: p.face * 900, life: 0.9, mult, pierce: 99, hit: new Set() }); G.shake = 0.12;
    burst(p.x + p.face * 22, p.y - 28, 10, { k: 1, c: '170,255,190', dir: p.face > 0 ? 0 : 3.14, spread: 0.6, v0: 100, v1: 320, g: 0, l0: 0.2, l1: 0.45 });
  },
  meteor(p, mult) { const x = clamp(p.x + p.face * 190, 40, G.map.w - 40); fx('meteor', x, floorAt(x, p.y - 2), 0.6, { face: p.face, mult, element:p.trait }); },
};
function meteorHit(o) { // the meteor lands a moment after the cast
  o.hit = true; G.shake = 0.35; sfx('boom'); fx('boom', o.x, o.y, 0.45);
  heavy(true, () => skillCast(() => {
    for (const m of G.mons) if (!m.dead && Math.hypot(m.x - o.x, m.y - m.d.h / 2 - (o.y - 30)) < 140 + m.d.w / 2) hitMon(m, o.mult, o.element || 'fire');
  }));
  infuse(o.x, o.y - 30, true, o.mult);
  burst(o.x, o.y - 4, 16, { k: 3, c: '120,80,60', dir: -1.57, spread: 1.2, v0: 180, v1: 420, g: 900, l0: 0.5, l1: 0.9, r0: 2.5, r1: 5, rx: 40 });
  burst(o.x, o.y - 20, 18, { k: 1, c: '255,170,80', v0: 120, v1: 340, g: 100, l0: 0.3, l1: 0.7, r0: 2, r1: 4.5 });
}
// Pose duration never delays the next hit. The attack timer still belongs to the class.
const SKILL_MOTION = { C:['cast', SWING], V:['lift', .36], B:['signature', .36], D:['finisher', .34] };
function cast(sk, queuedLink = false) {
  const p = G.p, lv = p.skills[sk.id];
  if (!lv || p.cdT[sk.id] > 0) return;
  if (p.mp < skillCost(p,sk)) { p.cdT[sk.id] = 0.8; return say('Not enough MP', '#9ac7ff'); }
  p.mp -= skillCost(p,sk); p.cdT[sk.id] = skillCooldown(p,sk); p.atkT = CLASSES[p.cls].cd * 0.75;
  const [motion, duration] = SKILL_MOTION[sk.key];
  p.motion = motion;
  p.swing = p.swingDuration = sk.id === 'charge' ? CHARGE_TIME : duration;
  const linked = sk.key === 'D' && (p.linkT > 0 || queuedLink);
  const mult = skillPower(p, sk, lv) * (linked ? 1 + EVADE.bonus + 0.2 * hasGearPassive(p, 'dodgeEdge') : 1);
  if (linked) {
    p.linkT = 0;
    fx('link', p.x, p.y - 31, 0.32);
    sfx('pick');
  }
  heavy(Boolean(sk.interrupt), () => skillCast(() => castSkill(p, sk, mult))); triggerFork(p, sk.key, mult); echoCast(p, sk, mult); sfx('skill');
  if (setFull(p, 'bellsmith') && !(p.cdT.resonance > 0)) { // Resonance: Craft-only Bellsmith 4pc
    p.cdT.resonance = SET_FX.resCd;
    const mpGain = Math.max(1, Math.round(p.maxMp * SET_FX.resMp));
    p.mp = Math.min(p.maxMp, p.mp + mpGain);
    wave(p.x, p.y - 28, SET_FX.resRadius, SET_FX.resDmg, SETS.bellsmith.color);
    fx('resonance', p.x, p.y - 28, 0.42, { radius: SET_FX.resRadius });
    floatText(p.x, p.y - 84, `+${mpGain} MP`, '#ffe98a');
  }
}

// ---------- player update ----------
function jump(p) {
  p.vy = -625 * Math.sqrt(1 + wingPower(p, 'jump')); p.jumping = true; p.ground = false; p.grace = p.jumpBuffer = p.landing = 0;
  sfx('jump'); dust(p.x, p.y, 4);
}
function evade(p, ax) {
  if (p.dash > 0 || p.evadeT > 0 || p.airDash) return;
  // Spend the dash to break horizontal knockback. Keep the damage, the vertical arc and the original recovery clock.
  p.face = ax || p.face;
  p.airDash = !p.ground;
  p.rope = null; p.downT = null;
  p.evadeT = EVADE.time;
  p.swing = p.landing = 0;
  // Every dash is a dodge. The hero cannot strike inside it, and the bonus waits on the cooldown of the X power.
  p.linkT = EVADE.time + EVADE.window;
  p.rip = setFull(p, 'tide') && p.cdT.riptide <= 0 ? new Set() : null; // Riptide: the foes this dash has struck
  if (p.rip) p.cdT.riptide = SET_FX.rest;
  fx('slip', p.x, p.y, EVADE.time + 0.1, { face: p.face, cls: p.cls, riptide: !!p.rip });
  sfx('dash');
}
function movePlayer(p, ax, dt) {
  const grounded = p.ground, px = p.x, py = p.y;
  const evading = p.evadeT > 0;
  if (evading) {
    // Integrate a decelerating step exactly. Leave the vertical arc and collisions intact.
    const a = p.evadeT / EVADE.time;
    p.evadeT = p.evadeT - dt < 1e-9 ? 0 : p.evadeT - dt;
    const b = p.evadeT / EVADE.time;
    if (Math.ceil(a * 3) !== Math.ceil(b * 3)) {
      const ghosts = G.fx.filter(o => o.k === 'afterimage');
      if (ghosts.length >= 3) G.fx.splice(G.fx.indexOf(ghosts[0]), 1);
      fx('afterimage', px, py, 0.15, { face: p.face, riptide: !!p.rip });
    }
    if (p.rip) for (const m of G.mons) if (!m.dead && !m.d.prop && !p.rip.has(m) && Math.abs(m.x - p.x) < m.d.w / 2 + 16 && m.y > p.y - 90 && m.y - m.d.h < p.y + 10) {
      p.rip.add(m); hitMon(m, SET_FX.riptide, 'water');
      burst(m.x, m.y - m.d.h / 2, 7, { k: 1, c: '120,240,255', v0: 70, v1: 190, g: 120, l0: 0.2, l1: 0.4, r0: 1.5, r1: 3 });
    }
    p.vx = p.face * EVADE.distance * (1 + wingPower(p, 'dash')) * (a - b) * (0.5 + (a + b) / 2) / dt;
    if (p.jumpBuffer > 0 && (grounded || p.grace > 0)) jump(p);
  } else if (p.dash > 0) {
    p.vx = p.face * 780; p.vy = 0;
    if (p.path === 'lord' && Math.floor(p.dash * 32) !== Math.floor((p.dash + dt) * 32))
      burst(p.x - p.face * 24, p.y - 12, 3, { k: 1, c: '255,204,93', v0: 30, v1: 100, g: -80, r1: 3 });
    if (p.path !== 'lord' && Math.floor(p.dash * 20) !== Math.floor((p.dash + dt) * 20)) fx('ghost', p.x, p.y, 0.25, { face: p.face });
    for (const m of G.mons) if (!m.dead && !p.dashHit.has(m) && Math.abs(m.x - p.x) < m.d.w / 2 + 34 && m.y > p.y - 90 && m.y - m.d.h < p.y + 10) {
      p.dashHit.add(m); hitMon(m, p.dashMult);
      if (p.trait === 'gallop' && p.dashHit.size <= 4) p.dash += 0.09;
    }
  } else if (p.hurtT < 0.75) {
    const wade = grounded && p.y === GROUND ? (G.tide ? .83 - .25 * G.tide.level : flooded() ? .72 : 1) : 1;
    const thornSlow = grounded && G.haz.some(h => ((h.k === 'bramble' && p.y === GROUND) ||
      (h.k === 'salt' && p.y === h.y)) && Math.abs(p.x - h.x) < h.r) ? .55 : 1;
    const target = ax * p.spd * wade * thornSlow * (p.brace ? BRACE.slow : 1);
    const slip = p.slipT > 0 && grounded && p.y === GROUND ? 0.28 : 1;
    const rate = (p.spd / (!ax ? 0.04 : ax * p.vx < 0 ? 0.032 : 0.055)) * slip;
    p.vx = clamp(p.vx, -p.spd, p.spd);
    p.vx += clamp(target - p.vx, -rate * dt, rate * dt);
    if (ax) p.face = ax;
    if (p.jumpBuffer > 0 && (grounded || p.grace > 0)) jump(p);
  }
  // A short tap cuts only a voluntary jump. Knockback and rope dismounts keep their own arcs.
  if (p.jumping && !keys.ArrowUp) { p.vy = Math.max(p.vy, -415); p.jumping = false; }
  p.x = clamp(px + p.vx * dt, leftBound() + 20, G.map.w - 20);
  if (evading && !p.evadeT) p.vx = ax === p.face ? ax * p.spd : 0;
  if (px === p.x) p.vx = 0;
  if (p.dash <= 0) { p.y += (p.vy + GRAV * dt / 2) * dt; p.vy += GRAV * dt; if (keys.ArrowUp && wingPower(p, 'glide')) p.vy = Math.min(p.vy, wingPower(p, 'glide')); }
  p.ground = false;
  if (p.vy >= 0) {
    let land = pitAt(p.x) ? GROUND + 40 : GROUND; // deep water has no floor: the hero sinks out of sight first
    if (p.dropT <= 0) for (const [x, y, w] of G.map.plats)
      if (p.x > x - 6 && p.x < x + w + 6 && py <= y && y < land) land = y;
    // A rising leaf may have crossed the hero's feet since the previous physics step.
    if (G.tide && p.dropT <= 0 && G.tide.y < land && (py <= G.tide.previous || py === G.tide.y) && padAt(p.x))
      land = G.tide.y;
    if (G.rafts && p.dropT <= 0) for (const r of G.rafts) {
      if (r.y < land && py <= r.y && aboard(r,p.x)) land = r.y;
    }
    if (p.y >= land) {
      if (land > GROUND) return washed(p);
      if (p.vy > 380) {
        dust(p.x, land, 5); p.landing = 0.12;
        if (setFull(p, 'gale') && !(p.cdT.gale > 0)) { p.cdT.gale = SET_FX.calm; wave(p.x, land - 25, SET_FX.gust, SET_FX.downdraft, SETS.gale.color); fx('downdraft', p.x, land, 0.36, { radius: SET_FX.gust }); } // Downdraft
      }
      if (p.landPulse) {
        wave(p.x, land - 25, 166, p.landPulse, '#ffcb70'); p.landPulse = 0;
        fx('slam', p.x, land, 0.5); sfx('slam'); G.shake = 0.22;
      }
      p.y = land; p.vy = 0; p.ground = true; p.jumping = p.hop = p.airDash = false;
      if (land === GROUND && G.map.pits) G.bank = [bankX(p.x), GROUND];
      if (p.jumpBuffer > 0 && p.dash <= 0 && p.hurtT < 0.75) jump(p);
    }
  }
  if (grounded && !p.ground && p.vy > 0 && p.dropT <= 0 && p.dash <= 0) p.grace = 0.09;
  if (p.path === 'lord' && (ax || p.dash > 0)) p.momentum = Math.min(1, p.momentum + Math.abs(p.x - px) / 290);
  if (p.ground && p.dash <= 0) p.stride += Math.abs(p.x - px);
}
function playerActions(p, skills) {
  // A tap just before the next attack is ready should still count, even while holding the attack key.
  for (const code of [ATTACK, ...Object.values(KEYS)]) if (pressed[code]) {
    // Judge the input when it arrives, even if a heavy swing finishes after the window.
    const linked = code === KEYS.D && p.linkT > 0;
    p.action = { code, linked };
    p.actionT = 0.14 + (p.evadeT > 0 || linked ? Math.max(p.evadeT, p.atkT) : 0);
  }
  if (p.atkT > 0 || p.dash > 0 || p.evadeT > 0 || p.brace || p.gather) return;
  if (p.actionT > 0 && p.action) {
    const { code, linked } = p.action;
    const sk = skills.find(s => KEYS[s.key] === code);
    if (sk) cast(sk, linked); else attack();
    p.action = null;
  }
  for (const sk of skills) if (sk.key && keys[KEYS[sk.key]] && p.atkT <= 0) cast(sk);
}
function updPlayer(dt) {
  const p = G.p, map = G.map, c = CLASSES[p.cls];
  if (pressed.KeyT) { townPortal(); return; }
  const rushing = p.dash > 0;
  for (const k of ['guardT', 'atkT', 'swing', 'hurtT', 'dropT', 'pickT', 'dash', 'grace', 'jumpBuffer', 'landing', 'actionT', 'echoT', 'linkT', 'chainT', 'tapT', 'deflectT', 'riposteT', 'perfectT', 'surgeT', 'dashFlash', 'slipT']) p[k] -= dt;
  if (rushing && p.dash <= 0 && p.path === 'paladin')
    raiseGuard(p, p.trait === 'bastion' ? 3 : 1.6, p.trait === 'bastion' ? 2 : 1, p.dashMult * 0.65);
  for (const id in p.cdT) p.cdT[id] -= dt;
  const ax = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0);
  // The class key works on the ground. A Knight braces behind the shield. A Mage who stands still gathers mana and, after a full charge, a Surge.
  const hold = keys[CLASS_KEY] && p.ground && !p.rope && p.dash <= 0 && p.evadeT <= 0 && p.hurtT < 0.75;
  const brace = hold && p.cls === 'knight';
  if (brace && !p.brace) { teach(p); if (p.cdT.brace <= 0) p.deflectT = BRACE.deflect; }
  if (!brace && p.brace) { p.cdT.brace = BRACE.rest; p.deflectT = 0; }
  p.brace = brace;
  p.gather = hold && p.cls === 'mage' && !ax;
  if (!p.gather) {
    if (p.gatherT > 0) fx('scatter', p.x, p.y, 0.35, { charge: p.gatherT / GATHER.time });
    p.gatherT = 0;
  }
  else {
    teach(p);
    p.mp = Math.min(p.maxMp, p.mp + p.maxMp * GATHER.mp * dt);
    if ((p.gatherT += dt) >= GATHER.time) {
      p.gatherT = 0; p.surgeT = GATHER.surge; sfx('skill');
      floatText(p.x, p.y - 73, 'Surge!', '#d2b6ff'); fx('surge', p.x, p.y, 0.52);
    }
  }
  // Two taps of one arrow dash that way. A tap the other way starts a new count.
  const tap = (pressed.ArrowRight ? 1 : 0) - (pressed.ArrowLeft ? 1 : 0);
  if (tap) {
    if (tap === p.tap && p.tapT > 0) { evade(p, tap); p.tapT = 0; }
    else { p.tap = tap; p.tapT = EVADE.tap; }
  }
  if (p.rope) {
    const [rx, top, bot] = p.rope, dy = Number(!!keys.ArrowDown) - Number(!!keys.ArrowUp);
    p.x = rx; p.vx = p.vy = 0; p.y += dy * 150 * dt;
    if (ax) {
      p.rope = null; p.vy = -420; p.vx = ax * p.spd; p.face = ax; sfx('jump');
    } else if (p.y <= top || p.y >= bot) {
      p.y = clamp(p.y, top, bot); p.rope = null; p.ground = true; p.airDash = false;
    }
  } else {
    // Tap vertically to grab a rope. A running jump through one must keep its arc.
    const up = pressed.ArrowUp, down = pressed.ArrowDown;
    const rope = !ax && p.dash <= 0 && p.evadeT <= 0 && p.hurtT < 0.75 && (up || down) &&
      map.ropes.find(([x, top, bot]) => Math.abs(x - p.x) < 16 && (up ? p.y > top + 2 && p.y <= bot : p.ground && p.y === top));
    if (rope) {
      p.landPulse = 0; p.rope = rope; p.ground = p.jumping = p.hop = false;
      p.grace = p.jumpBuffer = p.vx = p.vy = 0; p.x = rope[0]; p.downT = null;
      p.y += up ? -2 : 2;
      return;
    }
    if (pressed.ArrowUp) {
      p.downT = null;
      if (p.dash > 0 && p.trait === 'skybound') {
        p.dash = 0; p.landPulse = p.dashMult * 0.8; jump(p);
      } else if (p.dash <= 0 && !glassStep(p)) p.jumpBuffer = 0.115;
    }
    // On a tall map a stationary hold previews the landing. A tap drops one tier.
    if (pressed.ArrowDown && !up && p.ground && p.y < GROUND && p.dash <= 0) p.downT = 0;
    if (p.downT !== null) {
      if (!p.ground || p.dash > 0) p.downT = null;
      else if (!keys.ArrowDown || !map.top || ax) {
        if (p.downT < 0.2) {
          p.dropT = 0.2; p.ground = false; p.grace = p.jumpBuffer = 0;
        }
        p.downT = null;
      } else p.downT += dt;
    }
    movePlayer(p, ax, dt);
    playerActions(p, c.skills);
  }
  if (pressed.Digit1) usePotion('hp');
  if (pressed.Digit2) usePotion('mp');
  if (p.pickT <= 0) { // walking over loot that has landed picks it up (a Familiar widens reach)
    const full = p.bag.length >= BAG_MAX, reach = p.fam ? 76 : 24;
    const d = G.drops.find(d => d.t > 0 && !d.got && Math.abs(d.x - p.x) < reach && Math.abs(d.y - p.y) < 62 && d.vy === 0 && d.y >= d.fy && !(d.k === 'gear' && full));
    if (d) { collect(d); p.pickT = 0.1; }
  }
  const town = map.hub || map.safe;
  p.hp = Math.min(p.maxHp, p.hp + p.maxHp * ((town ? 0.08 : 0.004) + wingPower(p, 'tide') / 100) * dt);
  p.mp = Math.min(p.maxMp, p.mp + p.maxMp * (town ? 0.08 : 0.015) * dt);
  if (pressed.KeyE && p.ground && p.evadeT <= 0 && p.dash <= 0) {
    const portal = map.portals.find(q => shown(q) && Math.abs(q.x - p.x) < 40 && Math.abs((q.y || GROUND) - p.y) < 4);
    const npc = (map.npcs || []).find(n => shown(n) && Math.abs(n.x - p.x) < (FOLK[n.id]?.sign ? 42 : 60) && p.y === (n.y || GROUND));
    const chest = (map.chests || []).find(c => !p.chests.includes(c.id) && Math.abs(c.x - p.x) < 34 && c.y === p.y);
    const lock = portal && portalLock(portal);
    if (lock) say(lock, '#ffd583');
    else if (portal?.ferry) {
      sfx('bellGold'); loadMap(portal.to, portal.tx, portal.ty);
      G.ferryT = G.t;
    }
    else if (portal) { sfx('portal'); if (portal.dungeon) runDoor(portal.dungeon); else if (portal.door && runOf() && MAPS[portal.to].room) nextRoom(portal); else loadMap(portal.to, portal.tx, portal.ty); }
    else if (G.returnTrip && Math.abs(p.x - map.start) < 42 && p.y === GROUND) townPortal();
    else if (chest) openChest(chest);
    else if (npc) (npc.id === 'market' ? market : npc.id === 'shop' ? shop : npc.id === 'elder' ? talk : npc.id === 'anvil' ? forge : () => talkTo(npc))(); // menus live in ui.js
  }
}
function openChest(c) {
  const p = G.p, t = G.map.wild ? shopTier(p) : c.t; // a wild place pays at the hero's level
  const coins = Math.round(TIER_COST[t] * 0.5), it = rollChestGear(c, p);
  p.chests.push(c.id); p.coins += coins; p.bag.push(it); recordCodex(p, it); // like quest rewards, a chest may overflow the bag
  say(`Treasure! ${coins} coins and ${gearName(it, p)}.`, it.r >= 4 ? '#ffd23f' : '#ffd23f'); sfx('quest'); save();
  burst(c.x, c.y - 20, it.r >= 3 ? 34 : 24, { k: 1, c: RARITY[it.r].rgb || '255,220,110', dir: -1.57, spread: 0.9, v0: 120, v1: 320, g: 500, l0: 0.5, l1: 1, r0: 2, r1: 4.5 });
}
const dust = (x, y, n) => burst(x, y - 2, n, { k: 2, c: '255,250,235', dir: -1.57, spread: 1.4, v0: 20, v1: 70, g: 30, l0: 0.25, l1: 0.5, r0: 3, r1: 6, rx: 8 });
function collect(d) {
  const p = G.p, q = QUESTS[p.q.i]; // d.prize: like a chest, the gear of a Hunt or run boss may overflow the bag, as far as a save keeps it
  if (d.k === 'coin') { p.coins += d.n; say(`+${d.n} coins`, '#ffd23f'); sfx('coin'); }
  else if (d.k === 'item') {
    p.inv[d.id]++; say(`Picked up ${ITEMS[d.id].name}`); sfx('pick');
    if (q && p.q.st === 'active' && q.item === d.id && p.inv[d.id] === q.n) { say('Quest ready: return to Elder Mira.', '#ffd23f'); sfx('quest'); }
    for (const id in CONTRACTS) {
      const t = sideTask(p, id);
      if (t && sideState(p, id).st === 'active' && t.type === 'collect' && t.item === d.id && p.inv[d.id] === t.n) {
        say('Contract ready: return to ' + FOLK[id].name + '.', '#8dff9a'); sfx('quest');
      }
    }
  } else {
    if (p.bag.length >= BAG_MAX + (d.prize ? QUESTS.length : 0)) return say('Bag is full. Salvage or sell gear in town.', '#ff9a9a');
    const it = d.it, name = gearName(it, p), cur = p.eq[it.s];
    p.bag.push(it); recordCodex(p, it); sfx(it.r >= 4 ? 'quest' : 'pick');
    if (p.lvl >= itemLevel(it) && (!cur || gearStat(it) > gearStat(cur))) { equip(p.bag.length - 1); say(`Equipped ${name}!`, '#7ee081'); }
    else say(`Picked up ${name}. Press I to see your bag.`, it.r ? RARITY[it.r].color : '#fff');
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
  for (const m of Object.values(MAPS)) if (m.portals.some(o => o.after === q.name)) say('A sealed door has opened in ' + m.name + '.', '#ffd23f');
  gainXp(p, q.xp); sfx('quest');
  return q;
}

// ---------- regional side contracts (field residents) ----------
const CONTRACTS = {
  clover: [
    { name: 'Meadow Petals', type: 'kill', mon: 'puff', n: 6, xp: 110, coins: 140, items: { emberdust: 2 }, gearId: 'meadow_edge', r: 1,
      ask: 'Bumblepuffs keep bumping my flower basket! Thin out six of them in Sunny Meadow and I will share my lucky finds.',
      done: 'Thank you! The meadow smells sweet again. Take this blade and some Temper Dust for the forge.' },
    { name: 'Clover Shells', type: 'kill', mon: 'beetle', n: 8, xp: 260, coins: 300, items: { emberdust: 4 }, gearId: 'carapace_vest', r: 2,
      ask: 'Clover Beetles are chewing the eastern patch. Clear eight of them and I have a sturdy brigandine for you.',
      done: 'Clean work! Wear that brigandine well on the eastern road.' },
  ],
  sorrel: [
    { name: 'Bramble Watch', type: 'kill', mon: 'thorn', n: 8, xp: 480, coins: 460, items: { emberdust: 4, runespark: 2 }, gearId: 'hoot_cap', r: 1,
      ask: 'Thornlings are blocking the lower paths of Whisperwood. Cut down eight so scouts can pass safely.',
      done: 'The trails breathe easier already. Keep this cap for the damp canopy.' },
    { name: 'Lantern Thieves', type: 'kill', mon: 'owl', n: 8, xp: 850, coins: 720, items: { runespark: 3 }, gearId: 'firefly_jar', r: 2,
      ask: 'Hootlings stole three trail lanterns last night. Drive off eight of them across the wood.',
      done: 'My cousins are stubborn, but you made the point. This Firefly Lantern will light your way.' },
  ],
  flint: [
    { name: 'Ore for the Anvil', type: 'collect', item: 'ore', n: 5, xp: 1100, coins: 850, scrap: 45, items: { emberdust: 4, runespark: 2 }, gearId: 'glowstone_cleaver', r: 2,
      ask: 'Craglings carry the purest Ore Chips in Glowcave. Bring me five and I will temper a fresh cutter for you.',
      done: 'Prime vein! Hear that ring on the anvil? Take the blade, the scrap and these essences.' },
    { name: 'Breaking the Shell', type: 'kill', mon: 'bulwark', n: 4, xp: 2000, coins: 1500, scrap: 85, items: { runespark: 4, voidcore: 2 }, gearId: 'crag_shard', r: 3,
      ask: 'Bulwark Beetles shrug off front blows. Stun them or strike their backs and bring down four in the wilds or tunnels.',
      done: 'Masterful craft! You have earned this Epic shard and a stack of forge materials.' },
  ],
  penn: [
    { name: 'Clear the Squall', type: 'kill', mon: 'wisp', n: 8, xp: 2600, coins: 1900, items: { runespark: 4, voidcore: 2 }, gearId: 'gale_visor', r: 2,
      ask: 'Gale Wisps scatter every letter I carry up Stormridge. Disperse eight of them along the ridge.',
      done: 'Much calmer up here! This visor keeps the wind out of your eyes.' },
    { name: 'Iron Road', type: 'kill', mon: 'boar', n: 8, xp: 4200, coins: 3000, crystals: 1, items: { voidcore: 3 }, gearId: 'storm_brooch', r: 3,
      ask: 'Ironhide Boars have claimed the upper switchbacks. Clear eight so the courier road stays open.',
      done: 'Road is clear! Take this Epic brooch, a Crystal and my thanks, traveler.' },
  ],
};
const sideState = (p, id) => (p.side && p.side[id]) || { i: 0, st: 'new', n: 0 };
const sideTask = (p, id) => CONTRACTS[id]?.[sideState(p, id).i] || null;
const sideCount = (p, id) => { const t = sideTask(p, id); return !t ? 0 : t.type === 'collect' ? Math.min(t.n, p.inv[t.item] || 0) : sideState(p, id).n; };
const sideReady = (p, id) => { const t = sideTask(p, id); return !!t && sideState(p, id).st === 'active' && sideCount(p, id) >= t.n; };
function sideAccept(id) {
  const p = G.p, t = sideTask(p, id), st = sideState(p, id);
  if (!t || st.st !== 'new') return false;
  p.side[id] = { i: st.i, st: 'active', n: 0 };
  say(`Contract accepted: ${t.name}`, '#8dff9a'); sfx('quest'); save();
  return true;
}
function sideComplete(id) {
  const p = G.p, t = sideTask(p, id), st = sideState(p, id);
  if (!sideReady(p, id)) return null;
  if (t.type === 'collect') p.inv[t.item] -= t.n;
  p.coins += t.coins || 0;
  if (t.scrap) p.scrap += t.scrap;
  if (t.crystals) p.crystals += t.crystals;
  for (const k in t.items || {}) p.inv[k] = (p.inv[k] || 0) + t.items[k];
  let got = null;
  if (t.gearId && GEAR_CATALOG[t.gearId]) {
    got = makeGear(t.gearId, { r: t.r ?? 1, ilvl: Math.max(GEAR_CATALOG[t.gearId].minLvl, p.lvl) });
    p.bag.push(got); recordCodex(p, got);
  }
  p.side[id] = { i: st.i + 1, st: 'new', n: 0 };
  gainXp(p, t.xp || 0); sfx('quest');
  say(`Contract complete! ${t.name}${got ? ' · ' + gearName(got, p) : ''}`, '#ffd23f'); save();
  return t;
}
function sideEvent(type, key) {
  const p = G.p; if (!p) return;
  for (const id in CONTRACTS) {
    const st = sideState(p, id), t = sideTask(p, id);
    if (!t || st.st !== 'active' || t.type !== type || t.mon !== key || st.n >= t.n) continue;
    p.side[id] = { ...st, n: st.n + 1 };
    if (p.side[id].n >= t.n) { say('Contract ready: return to ' + FOLK[id].name + '.', '#8dff9a'); sfx('quest'); }
  }
}
function contractScene(id, idleLine, withForge = false) {
  const p = G.p, t = sideTask(p, id), st = sideState(p, id), ready = sideReady(p, id);
  if (!t) return { lines: [[id, idleLine]], ...(withForge && { forgeBtn: true }) };
  const what = t.type === 'kill' ? 'Defeat ' + t.n + ' ' + MON[t.mon].name : 'Bring ' + t.n + ' ' + ITEMS[t.item].name;
  const rew = [t.xp && t.xp + ' EXP', t.coins && t.coins + ' coins', t.scrap && t.scrap + ' scrap', t.crystals && t.crystals + ' Crystal',
    ...Object.entries(t.items || {}).map(([k, n]) => n + ' ' + ITEMS[k].name),
    t.gearId && GEAR_CATALOG[t.gearId] ? RARITY[t.r ?? 1].name + ' ' + GEAR_CATALOG[t.gearId].name : ''].filter(Boolean).join(' · ');
  if (st.st === 'new') return {
    mark: true, contract: { id, mode: 'accept', name: t.name, what, rew }, ...(withForge && { forgeBtn: true }),
    lines: [[id, t.ask], [id, t.name + ': ' + what + '. Reward: ' + rew + '.']],
  };
  if (ready) return {
    mark: '?', contract: { id, mode: 'claim', name: t.name, what, rew }, ...(withForge && { forgeBtn: true }),
    lines: [[id, t.done]],
  };
  return {
    contract: { id, mode: 'progress', name: t.name, what, cur: sideCount(p, id), goal: t.n, rew }, ...(withForge && { forgeBtn: true }),
    lines: [[id, t.name + ' (' + sideCount(p, id) + '/' + t.n + '): ' + what + '.'], [id, idleLine]],
  };
}
function restoreSide(p, raw, int) {
  p.side = {};
  for (const id in CONTRACTS) {
    const o = raw?.[id], max = CONTRACTS[id].length;
    if (!o) continue;
    const i = int(o.i, 0, max);
    p.side[id] = { i, st: o.st === 'active' && i < max ? 'active' : 'new', n: int(o.n, 0, 999) };
  }
}

// ---------- monsters ----------
// A hit on a monster's back deals more, and a chasing monster takes a moment to turn around.
// So the back is earned: dodge a rush, stun it, dash through it or jump over it. Monsters notice the hero as early as ever.
const BACK = 0.25;
const behind = (m, p = G.p) => (p.x - m.x) * m.face < 0; // the hero stands at its back
const backBonus = p => BACK + (p.cards.weapon === 'rime' ? 0.25 : 0) + (gearAffixSum(p, 'backPct') + 20 * hasGearPassive(p, 'backBite')) / 100;
const turnTime = d => clamp(26 / d.spd, 0.25, 0.65); // slow monsters turn slowly
function spawnMon(type, x0, x1, at, giant) { // at: the surface a walker stands on, or the height a flyer keeps. giant: always the big one
  let d = MON[type]; const x = rnd(x0, x1), el = ELITE;
  if (G.hunt) d = huntStats(d, G.hunt);
  else if (G.map.wild) d = wildStats(d, Math.max(G.map.wild, G.p?.lvl || 0));
  if (!d.boss && !d.prop && (giant || (G.hunt?.spec.elite && G.hunt.stage < 0) || (!runOf() && Math.random() < el.chance)) && !G.mons.some(q => q.d.elite)) // a dungeon room has only the Giant it names: luck must not decide a run's clock
    d = { ...d, elite: true, name: `${el.name} ${d.name}`, hp: d.hp * el.hp, atk: Math.round(d.atk * el.atk), xp: d.xp * el.xp, coin: d.coin.map(c => c * el.coin), w: Math.round(d.w * el.size), h: Math.round(d.h * el.size) };
  const k = DIFF[G.p ? G.p.diff : 1];
  d = { ...d, hp: Math.round(d.hp * k.hp), atk: Math.round(d.atk * (d.boss ? k.atk : k.mob)), xp: Math.round(d.xp * k.xp) };
  const surf = d.boss ? [GROUND] : [GROUND, ...G.map.plats.filter(q => x > q[0] + 30 && x < q[0] + q[2] - 30).map(q => q[1])];
  const y = at ?? (d.fly ? rnd(300, 420) : surf[ri(0, surf.length - 1)]);
  let lo = x0, hi = x1;
  if (!d.fly && y !== GROUND) { const q = G.map.plats.find(q => q[1] === y && x > q[0] && x < q[0] + q[2]); lo = q[0] + d.w / 2; hi = q[0] + q[2] - d.w / 2; }
  const m = { type, d, giant: !!giant, x, y, baseY: y, hov: y, lo, hi, zone: [x0, x1, at], face: Math.random() < 0.5 ? -1 : 1, hp: d.hp, hitT: 0, aggro: 0, kbv: 0, stun: 0,
    poisonT: 0, poisonTick: 0, poisonStacks: 0, poisonDps: 0, holyMark: 0,
    thinkT: rnd(0, 2), dir: 0, turn: 0, moving: false, ph: rnd(0, 6), dead: false, bs: 'walk', bt: 3, cast: 0, mendT: 0, shotT: rnd(1, 3), rushT: rnd(0.4, 1.6), recover: 0, lift: 0, ice: 0, listen: 0, lurk: !!d.lurk };
  if (RITES[d.ai]) beginRite(m);
  else if (d.boss) { beginSeal(m, true); m.behavior = updateSeal; }
  G.mons.push(m);
  return m;
}
const roams = m => !G.map.arena && (m.d.fly || (m.baseY === GROUND && !G.map.pits)); // keep guards on the approach and walkers on dry banks
const MON_HIT_TIME = .28, MON_CAST_TIME = 1.15;
function perfectDodge(p) {
  if (!p || p.evadeT <= 0 || p.cdT.perfectDodge > 0) return false;
  p.cdT.perfectDodge = 1.5; p.perfectT = 3.0;
  const mpGain = Math.max(2, Math.round(p.maxMp * 0.1));
  p.mp = Math.min(p.maxMp, p.mp + mpGain);
  sfx('pick');
  fx('perfectDodge', p.x, p.y - 26, 0.36);
  floatText(p.x, p.y - 78, 'Perfect Dodge!', '#fff08a', '#e88b28');
  return true;
}
function mobCastSkill(m, dt) {
  const cs = m.d.castSkill, p = G.p, dx = p.x - m.x;
  if (m.cast > 0) {
    m.moving = false;
    if ((m.cast -= dt) <= 0) {
      m.cast = m.castMax = 0; m.castName = null;
      const cy = m.y - 18, color = cs.kind === 'dodge' ? '#ff6854' : '#ffcf6e';
      fx('pulse', m.x, cy, 0.36, { radius: cs.r, color }); sfx('boom');
      if (Math.hypot(p.x - m.x, (p.y - 24) - cy) < cs.r) {
        if (p.evadeT > 0) perfectDodge(p);
        else if (!safe(p)) hurtPlayer(m.d.atk * 1.15, Math.sign(dx) || 1);
      }
      m.shotT = cs.cd * rnd(0.85, 1.2);
    }
    return true;
  }
  if (Math.abs(dx) < cs.r * 1.15 && Math.abs(p.y - m.y) < 60 && (m.shotT -= dt) <= 0 && G.t >= G.nextShot) {
    m.face = Math.sign(dx) || m.face; m.aimX = m.x; m.aimY = m.y; m.moving = false;
    m.cast = m.castMax = cs.time; m.castName = cs.name; m.castKind = cs.kind; G.nextShot = G.t + 0.7;
    return true;
  }
  return false;
}
function monShot(m, dt) { // ranged monsters stop, warn for a moment, then fire. True while winding up.
  const sh = m.d.shot, p = G.p, dx = p.x - m.x;
  if (m.cast > 0) {
    m.moving = false;
    if ((m.cast -= dt) <= 0) {
      m.cast = m.castMax = 0; m.castName = null;
      const y = m.y - m.d.h * 0.55, o = { k: 'shot', art: sh.k, x: m.x + m.face * m.d.w * 0.4, y, vx: m.face * sh.v, vy: 0, g: 0, life: 2.2, atk: m.d.atk * 0.8, blind: m.d.blind };
      const aim = m.aimX - o.x;
      if (sh.lob) { o.g = 900; o.vx = clamp(aim / 0.9, -430, 430); o.vy = (m.aimY - 10 - y) / 0.9 - 405; } // lands where the hero stood, 0.9 s later
      if (sh.aim) { const dy = m.aimY - 24 - y, n = Math.hypot(aim, dy) || 1; o.vx = aim / n * sh.v; o.vy = dy / n * sh.v; }
      if (sh.k === 'salt') o.floor = floorAt(m.aimX,m.aimY);
      m.recoil = .21; G.haz.push(o); sfx('spit');
    }
    return true;
  }
  const see = Math.abs(dx) < sh.range && Math.abs(dx) > 40 && Math.abs(p.y - m.y) < (sh.lob || sh.aim ? 190 : 46);
  if (see && (m.shotT -= dt) <= 0 && G.t >= G.nextShot) {
    m.aimX = p.x; m.aimY = p.y; m.face = Math.sign(dx); m.moving = false;
    m.cast = m.castMax = MON_CAST_TIME; m.castName = sh.k.toUpperCase(); m.castKind = 'interrupt'; m.shotT = sh.cd * rnd(0.8, 1.3); G.nextShot = G.t + 0.9;
    return true;
  }
  return false;
}
// A mender stops, glows for a moment, then heals every hurt monster near it. True while winding up.
function mend(m, dt) {
  const q = m.d.mend, near = o => !o.dead && !o.d.boss && !o.d.prop && o.hp < o.d.hp && Math.hypot(o.x - m.x, o.y - m.y) < q.r;
  if (m.mendT > 0) { // its own clock: m.cast belongs to shooters, and the draw code reads a shot from it
    m.moving = false;
    if ((m.mendT -= dt) <= 0) {
      const healed = G.mons.filter(near);
      for (const o of healed) { const gain = Math.min(o.d.hp - o.hp, Math.round(o.d.hp * q.share)); o.hp += gain; if (gain > 0) floatText(o.x, o.y - o.d.h - 46, '+' + gain, '#8dff9a'); }
      if (healed.length) fx('mend', m.x, m.y - m.d.h / 2, 0.45, { source: m, group: healed });
      fx('pulse', m.x, m.y - m.d.h / 2, 0.45, { radius: q.r, color: '#8dff9a' }); sfx('pick');
    }
    return true;
  }
  if ((m.shotT -= dt) > 0 || !G.mons.some(o => o !== m && near(o))) return false;
  m.mendT = q.time; m.shotT = q.cd;
  return true;
}
// A rush commits to the marked spot. Recovery leaves time for a counter.
const RUSH = { beetle: 170, mirebeetle: 170, boar: 275, shaleboar: 275, fox: 235, owl: 215, moth: 185, pip: 160, chime: 175, rime: 300, glasscrag: 190, bulwark: 170, dunecrab: 180, gullet: 270, kelpling: 190, knothop: 185 };
function rushArc(type, progress) {
  return type === 'kelpling' ? Math.sin(progress*Math.PI)*52 : type === 'fox' || type === 'pip' || type === 'chime' ? Math.sin(progress*Math.PI)*31 : 0;
}
function rush(m, dt) {
  const p = G.p, range = RUSH[m.type], { fly, dive } = m.d;
  if (!range) return false;
  if (m.recover > 0) { m.recover = Math.max(0, m.recover - dt); m.moving = false; return true; }
  if (!m.plan) {
    const dx = p.x - m.x, dy = p.y - m.y;
    m.rushT -= dt;
    if (m.rushT > 0 || G.t < G.nextRush || Math.abs(dx) > range || Math.abs(dy) > (fly ? 168 : 46)) return false;
    // A Gullet can dive straight down, but must see the hero's feet on a deck before committing.
    if (dive ? !p.ground || dy < 56 : Math.abs(dx) < 62) return false;
    const free = roams(m);
    const x = dive ? p.x : clamp(p.x + Math.sign(dx) * 32, free ? 30 : m.lo, free ? G.map.w - 30 : m.hi);
    if (!dive && Math.abs(x - m.x) < 55) return false;
    const windup = dive ? 1.05 : m.type === 'fox' || m.type === 'rime' ? 0.78 : 0.95;
    m.plan = { x, y: dive ? p.y : fly ? p.y - 6 : m.y, fromX: m.x, fromY: m.y, warn: windup, windup, progress: 0 };
    m.face = Math.sign(dx) || m.face; m.moving = false; m.kbv = 0;
    G.nextRush = G.t + 1.12;
  }
  const q = m.plan;
  if ((q.warn -= dt) > 0) return true;
  q.progress = Math.min(1, q.progress + dt / (fly ? 0.42 : 0.34));
  m.x = q.fromX + (q.x - q.fromX) * q.progress;
  m.y = q.fromY + (q.y - q.fromY) * q.progress;
  if (fly) m.hov = m.y;
  m.y -= rushArc(m.type,q.progress);
  m.moving = true;
  if (q.progress === 1) {
    m.plan = null; m.recover = dive ? 1.25 : rnd(0.5, 0.9); m.rushT = rnd(2.4, 4.6);
    if (!fly || dive) dust(m.x, m.y, 4);
  }
  return true;
}
function applyPoison(m, baseAtk) {
  if (!m || m.dead || m.d.prop) return;
  m.poisonT = 4;
  m.poisonStacks = Math.min(3, (m.poisonStacks || 0) + 1);
  m.poisonDps = Math.max(m.poisonDps || 0, Math.max(2, Math.round(baseAtk * 0.28)));
  if (!(m.poisonTick > 0)) m.poisonTick = 0.5;
}
// Glowfins swim to a fixed mark during the warning. Only the leap can hurt the hero.
function breach(m, dt) {
  const p = G.p, water = G.tide.water;
  if (!m.plan) {
    m.recover = Math.max(0, m.recover - dt);
    m.y = m.hov = water + 37 - Math.min(1, m.recover * 4) * 29 + Math.sin(m.ph * 4) * 3;
    if (m.recover) return false;
    const aim = clamp(p.x, m.lo, m.hi), dx = aim - m.x;
    m.rushT -= dt;
    if (Math.abs(p.x - aim) < 34 && Math.abs(dx) < 200 && p.y >= water - 156 && m.rushT <= 0 && G.t >= G.nextRush) {
      m.plan = { x: aim, fromX: m.x, warn: .95, windup: .95, progress: 0 };
      G.nextRush = G.t + 1.3;
      sfx('spit');
    } else {
      if (Math.abs(dx) > 5) m.face = Math.sign(dx);
      m.x += clamp(dx, -m.d.spd * dt, m.d.spd * dt);
      return false;
    }
  }
  const q = m.plan;
  if (q.warn > 0) {
    q.warn = Math.max(0, q.warn - dt);
    m.x = q.x + (q.fromX - q.x) * (q.warn / q.windup) ** 2;
    m.y = m.hov = water + 37;
    if (!q.warn) fx('splash', q.x, water, .42);
    return false;
  }
  q.progress = Math.min(1, q.progress + dt / .88);
  m.y = m.hov = water + 37 - 4 * 196 * q.progress * (1 - q.progress);
  if (q.progress < 1) return true;
  fx('splash', m.x, water, .42);
  m.plan = null; m.recover = 1.1; m.rushT = 1.7;
  return false;
}
// A bell can summon one pair per life. Its shoal has no independent respawn timer.
function deckAttack(m, dt) {
  const call = m.d.call, p = G.p;
  if (!m.plan) {
    if (m.called || (m.rushT -= dt) > 0 || G.t < G.nextRush || Math.abs(p.y - m.y) > (call ? 150 : 52)
        || Math.abs(p.x - m.x) > (call ? 330 : 143)) return false;
    const windup = call ? 1.45 : 1.08;
    m.moving = false; m.face = Math.sign(p.x-m.x) || m.face;
    m.plan = { x:m.x, y:m.y, windup, warn:windup, progress:0 };
    G.nextRush = G.t + windup; sfx('spit');
  }
  if ((m.plan.warn -= dt) > 0) return true;
  m.plan = null; m.rushT = 3.8;
  if (call) {
    m.called = true; sfx('bellGold');
    for (const side of [-1,1]) {
      const x = m.x + side*86, add = spawnMon('gullet',x-42,x+42,m.y-103);
      add.summoned = true;
      fx('pulse', x, add.y-20, .45, {radius:43,color:'#ffd885'});
    }
  } else {
    G.shake = .24; sfx('boom');
    fx('pulse',m.x,m.y,.38,{radius:152,color:'#ff8d4b'});
    if (!safe(p) && Math.abs(p.x-m.x) < 152 && p.y > m.y - 47 && p.y <= m.y + 5)
      hurtPlayer(m.d.atk * 1.3, Math.sign(p.x-m.x) || 1, false, m);
  }
  return true;
}
function updMon(m, dt) {
  const d = m.d, p = G.p, dx = p.x - m.x, dist = Math.abs(dx);
  if (m.ice > 0 && m.ice <= dt) fx('thaw',m.x,m.y,.32,{ w:d.w, h:d.h });
  m.hitT -= dt; m.aggro -= dt; m.ice -= dt; m.ph += dt;
  if (m.brokenT > 0) m.brokenT = Math.max(0, m.brokenT - dt);
  if (m.holyMark > 0) m.holyMark = Math.max(0, m.holyMark - dt);
  if (m.poisonT > 0 && !d.prop) {
    m.poisonT -= dt;
    m.poisonTick -= dt;
    while (m.poisonTick <= 0 && m.poisonStacks > 0 && !m.dead) {
      m.poisonTick += 0.5;
      const shield = m.seal && m.seal.phase !== 'open';
      let tick = Math.max(1, Math.round((m.poisonDps || 2) * m.poisonStacks * 0.5));
      if (shield) tick = Math.max(0, Math.min(tick, m.hp - m.seal.floor));
      if (tick > 0) {
        m.hp -= tick;
        const py = m.y - d.h - (m.hp > 0 && !d.boss ? 42 : 14);
        floatText(m.x + rnd(-10, 10), py, String(tick), '#8eff5e', '#3a8f28');
        burst(m.x, m.y - d.h * 0.5, 4, { k: 0, c: '132,244,82', v0: 25, v1: 95, g: -60, l0: 0.22, l1: 0.45, r0: 1.5, r1: 3 });
        if (m.hp <= 0 && !(d.ai?.startsWith('twin') && twinFalls(m))) { killMon(m); return; }
      }
    }
    if (m.poisonT <= 0) { m.poisonT = 0; m.poisonStacks = 0; m.poisonDps = 0; }
  }
  if (m.recoil > 0) m.recoil -= dt;
  if (m.emerge > 0) m.emerge -= dt;
  if (d.prop) return;
  if (m.listen > 0) { m.listen -= dt; m.moving = false; m.cast = 0; m.plan = null; return; } // the dusk ring: the whole valley listens
  if (m.lurk) {
    if ((dist > 150 || (m.type === 'kelpling' && Math.abs(p.y - m.y) > 78)) && m.hp === d.hp) return;
    m.lurk = false; m.emerge = .28; m.aggro = 3; dust(m.x, m.y, 6); sfx('spit');
  }
  if (m.stun > 0 || m.lift > 0) {
    m.cast = m.mendT = 0; m.plan = null; m.moving = false;
    if (m.lift > 0) {
      m.lift = Math.max(0, m.lift - dt);
      const free = roams(m);
      m.x = clamp(m.x + m.kbv * dt, free ? 30 : m.lo, free ? G.map.w - 30 : m.hi);
      m.kbv *= Math.exp(-8 * dt);
      m.y = (d.fly ? m.hov : m.baseY) - Math.sin(m.lift / 0.55 * Math.PI) * 65;
    } else {
      if (!d.fly) m.y = m.baseY;
      m.stun -= dt;
    }
    return;
  }
  if (d.boss) { tickBossEngine(m, dt); m.behavior(m, dt); if (m.seal) return; }
  else if (d.breach && G.tide) { if (!breach(m, dt)) return; }
  else if (!((d.call || d.slam) && deckAttack(m, dt)) && !(d.shot && monShot(m, dt)) && !(d.castSkill && mobCastSkill(m, dt)) && !(d.mend && mend(m, dt)) && !rush(m, dt)) {
    if (dist < (d.shot ? d.shot.range : m.type === 'puff' || m.type === 'venompuff' ? 108 : 255) &&
        Math.abs(p.y - m.y) < (d.fly || d.shot?.lob ? 190 : 60)) m.aggro = Math.max(m.aggro, 1.4);
    const hot = m.aggro > 0;
    let dir;
    if (hot) {
      if (d.shot || d.mend) dir = dist < 115 ? -Math.sign(dx) : dist > 225 ? Math.sign(dx) : 0;
      else dir = dist > 10 ? Math.sign(dx) : 0;
    }
    else if (m.x < m.lo || m.x > m.hi) dir = m.x < m.lo ? 1 : -1; // walk home after a chase
    else { m.thinkT -= dt; if (m.thinkT <= 0) { m.thinkT = rnd(1, 3.5); m.dir = ri(-1, 1); } dir = m.dir; }
    const look = hot && d.shot ? Math.sign(dx) : dir; // the way it wants to face
    if (!look || look === m.face) m.turn = 0;
    else if (hot && (m.turn = (m.turn || turnTime(d)) - dt) > 0) dir = 0; // it stops to turn around: the moment to strike its back
    else { m.face = look; m.turn = 0; }
    const x0 = m.x, free = hot && roams(m);
    m.x += (dir * d.spd * (hot ? 1.5 : 1) + m.kbv) * dt; m.kbv -= m.kbv * Math.min(1, 8 * dt);
    m.x = clamp(m.x, free ? 30 : Math.min(m.lo, x0), free ? G.map.w - 30 : Math.max(m.hi, x0));
    m.moving = !!dir;
    if (!hot && (m.x <= m.lo && dir < 0 || m.x >= m.hi && dir > 0)) m.dir = -dir;
    if (m.hopCd > 0) m.hopCd -= dt;
    if (hot && !d.fly && !d.shot && !d.mend && !G.map.pits && !(m.hopCd > 0) && p.ground && p.y < m.y - 30 && p.y >= m.y - 110 && dist < 135) {
      const plat = G.map.plats.find(q => q[1] === p.y && m.x > q[0] + 10 && m.x < q[0] + q[2] - 10);
      if (plat) { // Aggroed walker hops onto the ledge above to chase a platform camper
        m.y = m.baseY = plat[1]; m.lo = plat[0] + d.w / 2; m.hi = plat[0] + plat[2] - d.w / 2;
        m.hopCd = 3.5; dust(m.x, m.y, 5);
      }
    }
    if (d.fly) { const vSpd = hot ? 125 : 80; m.hov += clamp((hot ? p.y - (d.shot || d.dive ? 92 : 4) : m.baseY) - m.hov, -vSpd * dt, vSpd * dt); m.y = m.hov + Math.sin(m.ph * 2.2) * 8; }
  }
  if (!m.recover && Math.abs(p.x - m.x) < d.w / 2 + 10 && p.y > m.y - d.h && p.y - 44 < m.y) {
    if (p.evadeT > 0) perfectDodge(p);
    else if (!safe(p)) hurtPlayer(d.atk * (m.bs === 'charge' ? 1.5 : 1), Math.sign(p.x - m.x) || 1, false, m);
  }
}
// Only the finishing blow chooses a defeat animation. Keep delayed damage tied to its own source.
function hitMon(m, mult, element = null, dir = 0) {
  if (!activeFoe(m)) return;
  const p = G.by || G.p, back = !m.d.prop && behind(m, p);
  let crit = Math.random() * 100 < p.crit + (back && p.cards.charm === 'floe' ? 25 : 0);
  if (!G.by && p.perfectT > 0) {
    p.perfectT = 0; crit = true; mult *= 1.35;
    floatText(p.x, p.y - 68, 'Counter!', '#fff399', '#e58e26');
  }
  if (m.brokenT > 0) mult *= 1 + INTERRUPT.bonus;
  m.lurk = false;
  const shield = m.seal && m.seal.phase !== 'open' && !m.seal.alwaysDamageable;
  if (G.heavy && m.seal?.casting) m.seal.broken = true; // a heavy hit breaks the spell of a boss that can be interrupted, through any ward
  if (shield && m.hp <= m.seal.floor) return;
  if (m.seal) mult *= shield ? 0.18 : m.seal.pylonWard ? 0.6 : m.seal.phase === 'open' ? 1.35 : 1;
  if (m.type === 'broodmother' && G.detonateHit) { // Cinderpuff friendly-fire detonation stuns & heavily damages Gloom Broodmother
    mult *= 2.2; m.stun = Math.max(m.stun, 2.4); m.bs = 'open';
    floatText(m.x, m.y - m.d.h - 24, 'Blast Stun!', '#ffcf6e');
  }
  if (m.type === 'ironback' && (back || G.heavy) && m.plates > 0) { // Peel Ironback Alpha's 3 dorsal armor plates
    m.plates--; m.stun = Math.max(m.stun, 1.0);
    fx('pylonShatter', m.x, m.y - 32, 0.36);
    floatText(m.x, m.y - m.d.h - 24, m.plates ? `Plate Broken! (${m.plates} left)` : 'Armor Shattered!', '#ffd870');
    if (m.plates === 0) m.d = { ...m.d, shell: 0 };
  }
  const a = p.talents;
  if (p.cards.weapon === 'fox' && m.hp > m.d.hp * 0.8) mult *= 1.2;
  if (m.hp > m.d.hp * 0.75 && hasGearPassive(p, 'firstStrike')) mult *= 1 + 0.18 * hasGearPassive(p, 'firstStrike');
  if (m.hp < m.d.hp * 0.35 && hasGearPassive(p, 'execute')) mult *= 1 + 0.22 * hasGearPassive(p, 'execute');
  if (Math.abs(p.vx) >= p.spd * 0.8) mult *= 1 + a.running * 0.06;
  if (!p.ground && !p.rope) mult *= 1 + a.air * 0.09 + (p.cards.hat === 'owl' ? 0.15 : 0) + 0.15 * hasGearPassive(p, 'skyStrike');
  if ((m.stun > 0 || m.ice > 0) && hasGearPassive(p, 'chillBane')) mult *= 1 + 0.18 * hasGearPassive(p, 'chillBane');
  if (m.seal && !shield) mult *= 1 + a.break * 0.1 + (p.cards.weapon === 'ram' ? 0.25 : 0);
  if (m.d.boss && partyBonus(p, 'bossPct')) mult *= 1 + partyBonus(p, 'bossPct') / 100;
  if (back) mult *= 1 + backBonus(p);
  const shelled = m.d.shell && !back && !(m.stun > 0 || m.ice > 0 || m.lift > 0); // a shell covers the front of a monster that can still act
  if (shelled) mult *= m.d.shell;
  const infuseElem = !G.by && (G.heavy || G.skillHit) ? p.elem : null;
  const effElem = (element && Object.hasOwn(ELEMENTS, element)) ? element : infuseElem;
  const doPoison = !m.d.prop && (effElem === 'poison' || hasGearPassive(p, 'venomCoat') || setFull(p, 'venom'));
  const doEarth = effElem === 'earth' || hasGearPassive(p, 'earthBreak') || setFull(p, 'terra');
  const doHoly = !m.d.prop && (effElem === 'holy' || hasGearPassive(p, 'holyMark') || setFull(p, 'sunwarden'));
  if (doEarth && (shelled || shield)) mult *= 1.35; // Earth shatters armor and boss wards
  let brandPopped = false;
  if (m.holyMark > 0 && !m.d.prop) { // Solar Brand detonation
    brandPopped = true; m.holyMark = 0; mult *= 1.22;
    fx('holyBrand', m.x, m.y - m.d.h / 2, 0.36);
    floatText(m.x, m.y - m.d.h - 46, 'Radiant!', '#fff6a6', '#d89b28');
    if (!G.by && !(p.cdT.holy > 0)) {
      const heal = Math.max(2, Math.round(p.maxHp * (setFull(p, 'sunwarden') ? 0.03 : 0.02)));
      p.hp = Math.min(p.maxHp, p.hp + heal); p.cdT.holy = 2;
      floatText(p.x, p.y - 72, `+${heal}`, '#ffe87a');
    }
  }
  if (p.riposteT > 0) mult *= 1 + BRACE.bonus;
  if (p.surgeT > 0) mult *= 1 + GATHER.bonus;
  let dmg = Math.max(1, Math.round(p.atk * mult * rnd(0.85, 1.15) * (crit ? 1.5 + a.power * 0.1 : 1)));
  if (shield) dmg = Math.min(dmg, m.hp - m.seal.floor);
  m.hitDir = dir || Math.sign(m.x - p.x) || p.face;
  m.heavyHit = crit || back;
  m.impact = effElem || element || (doPoison ? 'poison' : doEarth ? 'earth' : doHoly ? 'holy' : m.ice > 0 ? 'water' : m.lift > 0 ? 'wind' : null);
  m.hp -= dmg; m.hitT = MON_HIT_TIME; m.aggro = 6; sfx('hit'); if (!G.by) G.freeze = crit ? 0.07 : 0.04; // a companion's hit never stops the hero's clock
  if (doPoison) applyPoison(m, p.atk);
  if (doHoly && !brandPopped && m.hp > 0) m.holyMark = 4;
  fx('hit', m.x + rnd(-6, 6), m.y - m.d.h * 0.5 + rnd(-6, 6), 0.18, { crit });
  burst(m.x, m.y - m.d.h * 0.5, crit ? 10 : 5, { k: crit ? 1 : 0, c: crit ? '255,215,90' : '255,255,255', v0: 90, v1: 260, l0: 0.15, l1: 0.35, r0: 1.5, r1: crit ? 4 : 2.8 });
  if (!m.d.boss && !m.d.prop) m.kbv = (Math.sign(m.x - p.x) || p.face) * (m.d.elite ? 50 : 160) * (G.heavy ? FINISH.push : 1);
  if (G.heavy && !m.d.boss && !m.d.prop && (m.cast > 0 || m.mendT > 0 || m.plan?.warn > 0)) { // caught while winding up
    m.cast = m.castMax = m.mendT = 0; m.castName = null; m.plan = null; m.rushT = rnd(2.4, 4.6);
    m.stun = Math.max(m.stun, INTERRUPT.stun); m.brokenT = INTERRUPT.stun;
    if (!G.by) {
      const mpRef = Math.max(2, Math.round(p.maxMp * INTERRUPT.mpPct));
      p.mp = Math.min(p.maxMp, p.mp + mpRef);
    }
    G.freeze = 0.06; G.shake = Math.max(G.shake, 0.14); sfx('quest');
    fx('interrupt', m.x, m.y - m.d.h / 2, 0.34);
    floatText(m.x, m.y - m.d.h - 46, 'Interrupt!', '#ffffff', '#ffb347');
    if (!G.interruptTold) { G.interruptTold = true; say('Interrupt! A third strike or an Interrupt skill breaks casts for +25% dmg and MP.', '#ffcf8a'); }
  }
  if (shelled) fx('glance', m.x + m.face * m.d.w * 0.35, m.y - m.d.h * 0.5, 0.24, { face: m.face });
  if (shelled && G.t >= (G.shellT || 0)) { // one label for a burst of hits
    G.shellT = G.t + 0.8; floatText(m.x, m.y - m.d.h - 46, 'Shell', '#c8d4e6', '#7f8da6');
    if (!G.shellTold) { G.shellTold = true; say('Its shell stops most of a hit from the front. Strike its back, or stun it first.', '#c8d4e6'); }
  }
  // The hotter the number, the harder the hit: yellow, orange from behind, red for a critical.
  // Clear the name and health bar on a surviving enemy.
  const labelY = m.y - m.d.h - (m.hp > 0 && !m.d.boss && !m.d.prop ? 48 : 14);
  const ally = !!G.by;
  const tones = ally
    ? (crit ? ['#ffc4b8', '#b8687a'] : back ? ['#e5d2b0', '#9f8270'] : ['#cfe7f5', '#7da3be'])
    : (crit ? ['#ff6a4d', '#d01c36'] : back ? ['#ffb347', '#f2552c'] : ['#ffe95e', '#ff9a2e']);
  floatText(m.x + rnd(-8, 8), labelY, crit ? `${dmg}!` : String(dmg), tones[0], tones[1], ally);
  if (back && G.t >= (G.backT || 0)) { // one label for a burst of hits
    G.backT = G.t + 0.6; floatText(m.x, labelY - 34, 'Back!', '#ffffff', '#9fe8ff');
    if (!G.backTold) { G.backTold = true; say(`Back attack! Hits from behind deal ${Math.round(backBonus(p) * 100)}% more.`, '#9fe8ff'); }
  }
  if (crit && hasGearPassive(p, 'critMana')) p.mp = Math.min(p.maxMp, p.mp + 3 * hasGearPassive(p, 'critMana'));
  if (back && !m.d.boss && !m.d.prop && G.t >= (m.snapT || 0) && setFull(p, 'cold')) { m.ice = m.stun = Math.max(SET_FX.snap, m.stun); m.snapT = G.t + SET_FX.thaw; fx('coldsnap', m.x, m.y - m.d.h / 2, 0.38); } // Cold Snap
  if (m.hp <= 0 && !(m.d.ai?.startsWith('twin') && twinFalls(m))) killMon(m);
  if (crit && !G.flare && setFull(p, 'kiln')) { // Backdraft. The burst cannot start another one
    G.flare = true; fx('backdraft', m.x, m.y - m.d.h / 2, 0.38, { radius: SET_FX.flare });
    for (const o of targets(m.x, m.y - m.d.h / 2, SET_FX.flare)) if (o !== m) hitMon(o, mult * SET_FX.backdraft, 'fire');
    G.flare = false;
  }
  if (doEarth && (G.heavy || crit) && !G.tremor) { // Stone Tremor shockwave on heavy or critical Earth hits
    G.tremor = true; fx('earthTremor', m.x, m.y, 0.36, { radius: 92 });
    for (const o of targets(m.x, m.y - m.d.h / 2, 92)) if (o !== m) hitMon(o, mult * 0.35, 'earth');
    G.tremor = false;
  }
}
function floorAt(x, y) { // nearest surface at or below y
  let f = GROUND;
  for (const [qx, qy, qw] of G.map.plats) if (x > qx && x < qx + qw && qy >= y && qy < f) f = qy;
  return f;
}
function rollRarity(boss) { const r = Math.random(); return boss ? (r < 0.25 ? 3 : 2) : r < 0.03 ? 3 : r < 0.13 ? 2 : r < 0.4 ? 1 : 0; }
function killMon(m) {
  const d = m.d, p = G.p; m.dead = !d.spare;
  if (!d.prop) G.blindT = 0; // a victory brings the light back
  if (d.prop) {
    if (m.type === 'pylon') {
      fx('pylonShatter', m.x, m.y, 0.48); sfx('boom'); G.shake = 0.25;
      const g = m.owner;
      if (g && !g.dead) {
        const shatter = Math.max(1, Math.round(g.d.hp * 0.08));
        g.hp = Math.max(1, g.hp - shatter);
        floatText(g.x, g.y - g.d.h - 22, `-${shatter}`, '#8ef0ff', '#2c6ea8');
        openShield(g);
      }
    }
    return burst(m.x, m.y - d.h / 2, 12, { k: 1, c: '170,235,255', v0: 60, v1: 220, g: 0, l0: 0.2, l1: 0.45 });
  }
  recordCard(p, d.art || m.type);
  const fy = floorAt(m.x, m.y), lost = (G.map.top && fy - m.y > 170) || (fy === GROUND && pitAt(m.x)); // this loot would fall out of reach or into deep water, so it flies to the hero
  const drop = o => { const d = { ...o, x: m.x, y: m.y - 10, vx: rnd(-70, 70), vy: rnd(-380, -260), fy, t: 30 }; G.drops.push(d); if (m.d.boss && G.hunt) d.prize = true; if (lost || d.prize) collect(d); }; // a Hunt or run boss pays at once: leaving the arena would erase loot on the ground
  const coinMult = (p.cards.charm === 'shade' ? 1.25 : 1) + (gearAffixSum(p, 'coinPct') + 25 * hasGearPassive(p, 'fortune')) / 100;
  if (d.boss || Math.random() < 0.7) drop({ k: 'coin', n: Math.round(ri(d.coin[0], d.coin[1]) * coinMult) });
  if (d.mat && Math.random() < 0.45) drop({ k: 'item', id: d.mat });
  if (Math.random() < 0.08) drop({ k: 'item', id: 'hp' });
  if (Math.random() < 0.05) drop({ k: 'item', id: 'mp' });
  if (d.boss) {
    drop({ k: 'gear', it: rollBossGear(m, p) });
    const own = G.hunt?.deep && rollSignature(m, 3); if (own) drop({ k: 'gear', it: own }); // in a deep run a boss also leaves a piece of its own
  }
  else if (runOf() && (d.elite || Math.random() < 0.08)) drop({ k: 'gear', it: rollDungeonGear(runOf(), false) });
  else if (!runOf() && (d.elite || Math.random() < 0.06)) drop({ k: 'gear', it: rollWorldGear(m, p) });
  if (d.burst) G.haz.push({ k: 'burst', x: m.x, y: m.y - d.h / 2, r: d.burst.r, t: d.burst.t, t0: d.burst.t, life: d.burst.t + 0.3, atk: d.atk * d.burst.atk, mult: d.burst.mult, water: m.type === 'foam', poison: m.type === 'venompuff' });
  if (m.poisonStacks > 0 && !G.venomPop) { // Venom Burst: poisoned foes splash nearby enemies with toxic mist on death
    G.venomPop = true;
    fx('poisonBurst', m.x, m.y - d.h / 2, 0.42, { radius: 105 });
    for (const o of targets(m.x, m.y - d.h / 2, 105)) if (o !== m) { applyPoison(o, p.atk); hitMon(o, 0.45, 'poison'); }
    G.venomPop = false;
  }
  if (d.ai === 'dragon') {
    // Keep the sleeping figure out of targeting and collision lists.
    G.sleeping = { x: m.x, y: m.y, face: m.face, since: G.t };
  } else {
    if (!d.spare) fx('die', m.x, m.y, d.boss ? .86 : .62, { m });
    burst(m.x, m.y - d.h / 2, d.boss ? 30 : 9, { k: d.spare ? 2 : 0, c: '255,255,255', v0: 30, v1: d.boss ? 260 : 120, g: -40, l0: 0.3, l1: 0.7, r0: 4, r1: d.boss ? 14 : 8, rx: d.w / 3, ry: d.h / 3 });
  }
  if (p.talents.rhythm) {
    const id = CLASSES[p.cls].skills.find(sk => sk.key === 'V').id;
    p.cdT[id] = Math.max(0, p.cdT[id] - 0.2 * p.talents.rhythm);
  }
  p.mp = Math.min(p.maxMp, p.mp + p.talents.mana + gearAffixSum(p, 'mpKill') + (p.cards.charm === 'spore' ? 4 : 0));
  const leech = pas(p, 'leech') + p.talents.heart + gearAffixSum(p, 'leech') + partyBonus(p, 'leech') + 3 * hasGearPassive(p, 'vamp') + (p.cards.hat === 'puff' ? 2 : 0);
  if (leech) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * leech / 100);
  if (d.boss || d.elite) { say(d.spare ? `${d.name} yields!` : `${d.name} defeated!`, '#ffd23f'); G.shake = 0.4; }
  huntKill(m);
  if (d.boss) {
    for (const o of G.mons) if (o.bossAdd && o.owner === m) o.dead = true;
  }
  if (m.type === 'kraken' || m.type === 'harbor') G.haz = [];
  if (m.type !== 'kraken' && !m.summoned && !m.bossAdd && !runOf() && (!G.hunt || !d.boss) && !d.spare) G.respawns.push({ type: m.type, zone: m.zone, giant: tidewellGuardian(m), t: d.boss ? 60 : rnd(5, 9) });
  questEvent('kill', m.type); sideEvent('kill', m.type); gainXp(p, d.xp);
  tidewellPrize(m);
  if (d.boss) save();
  if (d.spare) spare(m);
}

// Each leaf floats just above the water. Hold at either end of the cycle so a crossing never needs a frame-perfect jump.
const TIDE = { beat: 4, low: 400, high: 295 };
function tideAt(time) {
  const beat = TIDE.beat, t = time % (4 * beat), phase = Math.floor(t / beat), u = t / beat - phase;
  const rise = (1 - Math.cos(Math.PI * u)) / 2;
  const level = [0, rise, 1, 1 - rise][phase];
  const y = TIDE.low + (TIDE.high - TIDE.low) * level;
  return { t, phase, remaining: beat * (1 - u), level, y, water: y + 16 };
}
const padAt = x => G.map.pads.find(([a,w]) => x > a - 6 && x < a + w + 6);
function moveTide(dt) {
  const old = G.tide.y, p = G.p;
  G.tide = tideAt(G.tide.t + dt);
  G.tide.previous = old;
  if (p.ground && p.y === old && padAt(p.x)) p.y = G.tide.y;
}

// Red boards dip after a landing. A rider can jump until the planks go under.
const aboard = (r,x) => x > r.x - 6 && x < r.x + r.w + 6;
const DECK = { y: 383, hold: 1.12, fall: .55, reset: 3.65 };
function moveRafts(dt) {
  const p = G.p;
  for (const r of G.rafts) {
    const rider = p.ground && p.y === r.y && aboard(r,p.x);
    if (rider || r.t) {
      if (!r.t) sfx('pick');
      r.t += dt;
      if (r.t >= DECK.reset) r.t = 0;
      const dive = clamp((r.t - DECK.hold) / DECK.fall, 0, 1);
      r.y = DECK.y + 92 * dive * dive;
      if (rider) p.y = r.y;
    }
  }
}

// ---------- world ----------
function townPortal() {
  const p = G.p, trip = G.returnTrip;
  if (runOf()) { // a dungeon has no way back in to the same run
    const done = G.hunt.done; loadMap(p.home, MAPS[p.home].start); sfx('portal');
    return say(done ? 'Back in town.' : 'You left the dungeon. The run is over.', '#ffdf8d');
  }
  if (G.map.hub) {
    if (!trip) return say('Press T in the field to open a return portal. Press M for the map.');
    loadMap(trip.id, trip.x, trip.y, trip);
    p.hurtT = 0.7;
  } else {
    const field = { id: G.mapId, x: p.x, y: p.y, ground: p.ground, entry: G.entry, bank: G.bank, tide: G.tide, rafts: G.rafts, hunt: G.hunt, mons: G.mons, drops: G.drops, respawns: G.respawns };
    loadMap(p.home, MAPS[p.home].start);
    G.returnTrip = field;
    say('Press T to return to ' + MAPS[field.id].name + '.', '#ffdf8d');
  }
  sfx('portal');
}
// Travel leaves from a town and reaches any place the hero has entered before. The hero arrives where a road enters it.
function arrival(id) {
  if (MAPS[id].hub) return [MAPS[id].start];
  for (const m of Object.values(MAPS)) for (const q of [...m.portals, ...(m.sinks || [])]) if (q.to === id) return [q.tx, q.ty];
}
function travel(id) {
  if (!G.map.hub || id === G.mapId || !G.p.seen.includes(id) || (coastMap(id) && !flag('coastPass'))) return false;
  loadMap(id, ...arrival(id)); sfx('portal'); return true;
}
// The road behind a sealed arena shows when the arena is narrower than the view.
const viewX = x => { const end = G.map.w - W; return clamp(x - W / 2, Math.min(leftBound(), end), end); };
// Tall maps (top: the highest world y the view reaches) scroll up and down too. The view follows the hero's footing, so a jump does not shake it.
// Holding Down on a ledge shows what lies below it: no jump has to be made blind.
function viewY(p) {
  if (!G.map.top) return 0;
  if (p.ground || p.rope || p.y > G.aimY) G.aimY = p.y; // the last footing, or a fall below it
  return clamp(G.aimY - (p.ground && p.downT >= 0.2 ? 200 : 350), G.map.top, 0);
}
function settle(p, x, y, ground = true) { // the hero at rest at a place, with the view on them
  p.x = x; p.y = y; p.vx = p.vy = 0; p.rope = null;
  p.evadeT = p.linkT = 0; p.airDash = false; p.downT = null;
  p.guardT = p.landPulse = p.chainT = p.swing = p.hurtT = p.momentum = 0; p.radiant = false;
  p.ground = ground; p.jumping = p.hop = false; p.action = null;
  p.jumpBuffer = p.grace = p.landing = p.stride = p.dropT = p.dash = 0;
  G.cam = viewX(p.x); G.aimY = p.y; G.camY = viewY(p); G.irisT = G.t;
}
// Deep water (a map's pits: [x0, x1] spans of the floor) carries the hero back to the last bank they stood on: the floor outside the water.
// Until they stand on one, that is the way in. The fall takes half of the health they have, so it never knocks them out.
const pitAt = x => !!G.map.pits && G.map.pits.some(([a, b]) => x > a && x < b);
function spanAt(x, y) { // the ends of the surface under a footing: a stone, or the floor between two waters
  const raft = G.rafts?.find(r => r.y === y && aboard(r,x));
  if (raft) return [raft.x,raft.x+raft.w];
  if (G.tide && y === G.tide.y) {
    const leaf = padAt(x);
    if (leaf) return [leaf[0], leaf[0] + leaf[1]];
  }
  if (y < GROUND) { const q = G.map.plats.find(([a, b, w]) => b === y && x > a - 6 && x < a + w + 6); return q ? [q[0], q[0] + q[2]] : [x, x]; }
  let a = 20, b = G.map.w - 20;
  for (const [p0, p1] of G.map.pits || []) { if (p1 <= x) a = Math.max(a, p1); if (p0 >= x) b = Math.min(b, p0); }
  return [a, b];
}
function bankX(x) { // well away from the brink of the bank that holds x: a held arrow must not walk the hero straight back in
  const [a, b] = spanAt(x, GROUND);
  return b - a < 200 ? (a + b) / 2 : clamp(x, a + 100, b - 100);
}
function washed(p) {
  const sink = G.map.sinks?.find(s => p.x > s.x0 && p.x < s.x1);
  if (sink) { // this water is a way down
    loadMap(sink.to, sink.tx, sink.ty); sfx('portal'); G.sinkT = G.t;
    fx('splash', p.x, p.y, 0.56); fx('wash', p.x, p.y, 0.62, { face: -1 }); p.hurtT = 0.7;
    return say(`The water pulls you down to ${G.map.name}.`, '#9fe8ff');
  }
  const cost = Math.floor(p.hp / 2);
  burst(p.x, GROUND, 14, { c: '190,245,255', dir: -1.57, spread: 0.8, v0: 90, v1: 250, l0: 0.3, l1: 0.6, r0: 2, r1: 4 });
  const from = p.x;
  fx('splash',from,GROUND,0.52);
  p.hp -= cost; settle(p, ...G.bank);
  G.washT = 0.55;
  burst(p.x, p.y - 16, 12, { c: '130,235,255', dir: -1.57, spread: 1.1, v0: 60, v1: 180, l0: 0.28, l1: 0.55, r0: 2, r1: 3.5 });
  fx('wash',p.x,p.y,0.62,{ face: Math.sign(from-p.x) || 1 }); p.hurtT = 0.7; sfx('hurt');
  if (cost > 0) floatText(p.x, p.y - 70, `-${cost}`, '#ff7a8a');
  say('The deep water carries you back to the bank.', '#9fe8ff');
}
function loadMap(id, x, y = GROUND, trip = null, hunt = trip?.hunt || null) {
  G.hunt = hunt; G.sleeping = null;
  G.mapId = id; G.map = MAPS[id];
  G.landedT = G.t; G.ferryT = -Infinity;
  G.blindT = 0; G.sight = sightNow();
  G.rafts = trip?.rafts || G.map.rafts?.map(([x,w]) => ({x,w,y:DECK.y,t:0}));
  G.tide = G.map.pads ? trip?.tide || tideAt(0) : null;
  G.nextShot = G.nextRush = G.freeze = G.shake = 0;
  G.returnTrip = null; G.pending = [];
  G.mons = trip?.mons || []; G.drops = trip?.drops || []; G.respawns = trip?.respawns || [];
  G.shots = []; G.haz = []; G.fx = []; G.parts = []; G.texts = [];
  if (!trip) for (const [type, n, x0, x1, retired, at, giant] of G.map.spawns) if (!flag(retired)) for (let i = 0; i < n; i++) spawnMon(type, x0, x1, at, giant);
  const p = G.p;
  if (G.map.hub) { p.home = id; if (id === 'bell') p.bellVisited = true; }
  if (!G.map.room && !p.seen.includes(id)) p.seen.push(id);
  G.entry = trip?.entry || [x, y]; // a return portal is no new way in
  G.bank = trip?.bank || G.entry;
  settle(p, x, y, trip ? trip.ground : true);
  for (const a of hunt?.allies || []) { a.x = x; a.y = y; a.leapT = 0; a.ground = true; } // companions come in with the hero
  G.fam = p.fam ? { x: x - p.face * 42, y, face: p.face, ph: 0 } : null;
  if (hunt) { hunt.foot = [x, y]; hunt.wave = hunt.lit = 0; }
  if (!hunt && p) calcStats(p);
  questEvent('visit', id); storyEnter(id); save();
}
// The wind pulls on the rigging. One impact per cycle, even during hit stop.
const GUST = { period: 3.6, warn: 1, radius: 87, height: 30 };
const gustAge = offset => (G.t - G.landedT + offset) % GUST.period;
function windGusts(dt) {
  const p = G.p;
  for (const [x, y, offset] of G.map.bells) {
    if (gustAge(offset) >= dt || Math.abs(p.x - x) > W / 2 || Math.abs(p.y - y) > 235) continue;
    sfx('gust');
    if (!safe(p) && Math.abs(p.x - x) <= GUST.radius && p.y > y - GUST.height && p.y <= y + 3)
      return hurtPlayer(121, Math.sign(p.x - x) || 1);
  }
}
function update(dt) {
  const p = G.p;
  G.shake -= dt;
  if (G.washT > 0) G.washT = Math.max(0, G.washT - dt);
  if (G.blindT > 0) G.blindT -= dt;
  G.sight += (sightNow() - G.sight) * Math.min(1, dt * 4);
  if (G.freeze > 0) { const slow = Math.min(dt, G.freeze); G.freeze -= slow; dt -= slow * 0.88; } // hit-stop: a short slow motion, so key presses are not lost
  G.t += dt;
  if (runOf() && !G.hunt.done) G.hunt.t += dt;
  if (G.tide) moveTide(dt);
  if (G.rafts) moveRafts(dt);
  updPlayer(dt);
  if (runOf()) tendBeacons(G.hunt, dt);
  if (G.paused) return; // a menu opened this frame
  for (let i = G.pending.length - 1; i >= 0; i--)
    if ((G.pending[i].t -= dt) <= 0) G.pending.splice(i, 1)[0].run();
  storyTick(dt);
  if (G.map.bells) windGusts(dt);
  if (p.fam) {
    const f = G.fam || (G.fam = { x: p.x - p.face * 42, y: p.y, face: p.face, ph: 0 });
    const spec = FAMILIARS.find(o => o.id === p.fam), fly = MON[spec?.art]?.fly;
    const tx = clamp(p.x - p.face * 42, 20, G.map.w - 20), ty = p.y - (fly ? 24 : 0);
    const dx = tx - f.x, dy = ty - f.y, spd = Math.min(1, dt * 7);
    f.x += dx * spd; f.y += dy * spd; f.ph += dt;
    f.moving = Math.hypot(dx, dy) > 6;
    if (Math.abs(dx) > 4) f.face = Math.sign(dx); else f.face = p.face;
  } else G.fam = null;
  for (const [i, a] of (runOf()?.allies || []).entries()) updAlly(a, i, dt);
  const here = G.mons; // a knockout loads another map in the middle of these loops
  for (const m of here) {
    if (activeFoe(m)) updMon(m, dt);
    if (G.mons !== here) break;
  }
  for (const s of G.shots) {
    if (s.k === 'star') { steerStar(s, s.by || p, dt); if (s.life <= 0) continue; }
    s.x += s.vx * dt; s.life -= dt;
    if (s.k === 'bolt' && Math.floor(s.life * 60) !== Math.floor((s.life + dt) * 60)) burst(s.x, s.y, 1, { c: '200,165,255', v0: 5, v1: 40, g: 0, l0: 0.15, l1: 0.3, r0: 1.5, r1: 3 });
    for (const m of G.mons) {
      const pad = s.k === 'comet' ? 26 : s.k === 'wind' ? 17 : 4;
      if (!activeFoe(m) || s.hit.has(m) || Math.abs(s.x - m.x) > m.d.w / 2 + 10 || s.y > m.y + pad || s.y < m.y - m.d.h - pad) continue;
      const bonus = s.k === 'comet' && p.trait === 'pierce' ? Math.min(s.hit.size, 4) * 0.15 : 0;
      s.hit.add(m); G.heavy = !!s.heavy; G.skillHit = !!s.skill; G.by = s.by; hitMon(m, s.mult * (1 + bonus), s.k === 'wind' ? 'wind' : null, Math.sign(s.vx)); G.heavy = false; G.skillHit = false; G.by = null;
      if (s.k === 'star') m.markUntil = G.t + 3;
      if (s.split) forkShot(s, m);
      if (--s.pierce <= 0) { s.life = 0; break; }
    }
  }
  for (const h of G.haz) { // monster shots, and boss attacks: ground waves and telegraphed lightning
    if (G.mons !== here) break;
    if (h.k === 'shot') {
      const from = h.x;
      h.vy += h.g * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.life -= dt;
      if (G.map.arena && (from < G.map.arena) !== (h.x < G.map.arena)) { h.life = 0; continue; }
      if (h.y >= GROUND || (h.art === 'salt' && h.vy > 0 && h.y >= h.floor)) h.life = 0;
      if (Math.abs(p.x - h.x) < 16 && h.y > p.y - 50 && h.y < p.y + 4) {
        if (p.evadeT > 0) perfectDodge(p);
        else if (!safe(p)) {
          hurtPlayer(h.atk, Math.sign(h.vx) || 1, false, null, h.blind); h.life = 0;
          const ally = h.art === 'spark' && runOf()?.allies?.find(a => Math.hypot(a.x-h.x,a.y-24-h.y) < 210);
          if (ally && G.mons === here) {
            ally.shockT = .95;
            G.haz.push({ k:'arc', x:h.x, y:h.y, ally, life:.42 });
          }
        }
      }
      if (h.art === 'salt' && h.life <= 0 && G.mons === here && !(h.floor === GROUND && pitAt(h.x)))
        G.haz.push({ k:'salt', x:h.x, y:h.floor, r:93, life:3.2 });
      if (h.life <= 0) burst(h.x, h.y, 5, { k: 2, c: '255,255,255', v0: 20, v1: 70, g: 0, l0: 0.2, l1: 0.4, r0: 2, r1: 5 });
    } else if (h.k === 'wave') {
      h.x += h.vx * dt; h.life -= dt; // len and h widen a wave into a ring, a tide or a swell too long to jump
      if (Math.abs(p.x - h.x) < (h.len || 26) && p.y > h.y - (h.h || 30) && p.y <= h.y + 2) {
        if (p.evadeT > 0) perfectDodge(p);
        else if (!safe(p)) hurtPlayer(h.atk, Math.sign(h.vx), true);
      }
    } else if (h.k === 'burst') { // a ring fills where the monster died, then blasts the hero and every monster inside
      const armed = h.t > 0; h.t -= dt; h.life = h.t + 0.3;
      if (armed && h.t <= 0) {
        G.shake = 0.25; sfx('boom'); fx('detonate', h.x, h.y, 0.38, { radius: h.r, water: h.water, poison: h.poison });
        if (!safe(p) && Math.hypot(p.x - h.x, p.y - 24 - h.y) < h.r) hurtPlayer(h.atk, Math.sign(p.x - h.x) || 1);
        G.detonateHit = true;
        try { for (const m of targets(h.x, h.y, h.r)) hitMon(m, h.mult, h.poison ? 'poison' : h.water ? 'water' : 'fire'); }
        finally { G.detonateHit = false; }
      }
    } else if (h.k === 'orb') { // Thunder Ram deflectable tracking orb
      if (!h.deflected) {
        const want = Math.sign(p.x - h.x) || Math.sign(h.vx) || -1;
        h.vx += clamp(want * 185 - h.vx, -240 * dt, 240 * dt);
        h.y += clamp((p.y - 32) - h.y, -110 * dt, 110 * dt);
      }
      h.x += h.vx * dt; h.life -= dt;
      if (h.deflected) {
        const o = h.owner;
        if (o && !o.dead && Math.abs(h.x - o.x) < o.d.w / 2 + 24) {
          const dmg = Math.max(1, Math.round(o.d.hp * 0.12));
          o.hp = Math.max(1, o.hp - dmg);
          fx('orbDeflect', o.x, o.y - 40, 0.42, { face: Math.sign(h.vx) || 1 });
          floatText(o.x, o.y - o.d.h - 28, `Overload -${dmg}!`, '#ffe87a', '#ff8c3a');
          openShield(o); h.life = 0;
        }
      } else if (!safe(p) && Math.hypot(p.x - h.x, (p.y - 28) - h.y) < 28) {
        hurtPlayer(h.atk, Math.sign(h.vx) || 1, true); h.life = 0;
      }
    } else if (h.k === 'steam') { // Scald & Quench center thermal shock steam column (dash through!)
      h.life -= dt;
      if (!safe(p) && Math.abs(p.x - h.x) < h.w / 2 && p.y > GROUND - 220) hurtPlayer(h.atk, Math.sign(p.x - h.x) || -p.face, true);
    } else if (h.k === 'crater') { // Auldcinder lingering Dive magma crater
      h.life -= dt;
      if (!safe(p) && p.y > GROUND - 16 && Math.abs(p.x - h.x) < h.r) hurtPlayer(h.atk, Math.sign(p.x - h.x) || 1, true);
    } else if (h.k === 'salt' || h.k === 'arc' || h.k === 'bramble') {
      h.life -= dt;
    } else if (h.k === 'zone') { // a marked area that strikes once: hit(p) says whether the hero stands in it
      const armed = h.t > 0; h.t -= dt; h.life = h.t + 0.3;
      if (armed && h.t <= 0) {
        G.shake = 0.2;
        if (h.slip && p.ground && p.y === GROUND) p.slipT = 2.8;
        if (!safe(p) && h.hit(p)) hurtPlayer(h.atk, -p.face, true, null, h.blind);
      }
    } else {
      const armed = h.t > 0; h.t -= dt; h.life = h.t + 0.25;
      if (armed && h.t <= 0) { G.shake = 0.2; sfx('slam'); if (!safe(p) && Math.abs(p.x - h.x) < 36) hurtPlayer(h.atk, Math.sign(p.x - h.x) || 1, true); }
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
  for (const r of G.respawns) if ((r.t -= dt) <= 0) {
    const m = spawnMon(r.type, r.zone[0], r.zone[1], r.zone[2], r.giant);
    if (runOf()) burst(m.x, m.y - m.d.h / 2, 8, { k: 2, c: '255,255,255', v0: 20, v1: 90, g: 0, l0: 0.25, l1: 0.5, r0: 3, r1: 8 }); // a wave shows where it comes in
  }
  for (const o of G.fx) if (o.k === 'meteor' && !o.hit && o.t < 0.15) meteorHit(o);
  for (const list of [G.fx, G.texts, G.log]) for (const o of list) o.t -= dt;
  for (const o of G.texts) { o.y -= (o.t > o.t0 - 0.25 ? 110 : 22) * dt; o.x += (o.vx || 0) * dt; }
  for (const q of G.parts) { q.life -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
  G.mons = G.mons.filter(m => !m.dead); G.shots = G.shots.filter(s => s.life > 0); G.drops = G.drops.filter(d => d.t > 0);
  G.haz = G.haz.filter(h => h.life > 0); G.respawns = G.respawns.filter(r => r.t > 0);
  G.fx = G.fx.filter(o => o.t > 0); G.texts = G.texts.filter(o => o.t > 0); G.log = G.log.filter(o => o.t > 0); G.parts = G.parts.filter(q => q.life > 0);
  const lead = p.hurtT > 0.75 ? 0 : clamp(p.vx * 0.18, -44, 44);
  G.cam += (viewX(p.x + lead) - G.cam) * (1 - Math.exp(-9 * dt));
  // The hero never leaves the view in a long fall or a high bounce. On a map of one screen every term is 0.
  G.camY = clamp(G.camY + (viewY(p) - G.camY) * (1 - Math.exp(-7 * dt)), Math.min(0, p.y - 420), Math.max(G.map.top || 0, p.y - 110));
}

// ---------- shop ----------
function buy(id, n = 1) {
  if (!Object.hasOwn(ITEMS, id) || !ITEMS[id].buy || !Number.isInteger(n) || n < 1 || n > 999) return false;
  const p = G.p, cost = ITEMS[id].buy * n;
  if (!(p.coins >= cost)) return false; // like canPay: a purse that is not a number buys nothing
  p.coins -= cost; p.inv[id] += n; sfx('buy');
  return true;
}
const shopTier = p => TIER_LVL.findLastIndex(l => l <= p.lvl);
function buyGear(slot) {
  const p = G.p, t = shopTier(p), cost = gearPrice(slot, t);
  if (!(p.coins >= cost) || p.bag.length >= BAG_MAX) return false;
  p.coins -= cost; p.bag.push({ s: slot, t, r: 0 }); sfx('buy');
  if (!p.eq[slot] || gearStat(p.bag.at(-1)) > gearStat(p.eq[slot])) equip(p.bag.length - 1);
  return true;
}
// The forge (data.js: FORGE). i: a place in the bag, or the name of a slot for the piece the hero wears.
const scrapOf = it => Math.round((it.t + 1) * FORGE.scrap[it.r] * (1 + (it.stars || 0) * 0.5));
const refineCost = it => it.r >= 3 ? null : { scrap: (it.t + 1) * FORGE.refine[it.r], coins: Math.round(gearPrice(it.s, it.t) * FORGE.coins[it.r]), crystals: it.r === 2 ? 1 : 0 };
const craftTier = p => TIER_LVL.findLastIndex(l => l <= p.lvl);
const craftCost = (p, set) => set ? { scrap: (craftTier(p) + 1) * FORGE.set.scrap, crystals: FORGE.set.crystals } : { scrap: (craftTier(p) + 1) * FORGE.craft };
const canPay = (p, c) => !!c && G.map.hub && p.scrap >= c.scrap && p.coins >= (c.coins || 0) && p.crystals >= (c.crystals || 0);
function pay(p, c) { p.scrap -= c.scrap; p.coins -= c.coins || 0; p.crystals -= c.crystals || 0; sfx('quest'); }
const ownsSet = (p, id) => [...SLOTS.map(s => p.eq[s]), ...p.bag].some(it => it?.set === id);
function salvage(i) {
  const p = G.p, it = p.bag[i];
  if (!G.map.hub || !it) return false;
  applySalvageYield(p, salvageYield(it)); p.bag.splice(i, 1); sfx('coin'); save();
  return true;
}
function refine(i) {
  const p = G.p, it = typeof i === 'string' ? p.eq[i] : p.bag[i], c = it && refineCost(it);
  if (!canPay(p, c)) return false;
  pay(p, c); it.r++;
  if (it.id) {
    const want = RARITY[it.r]?.affixes || 0;
    const cur = it.aff || [];
    if (want > cur.length) {
      const taken = cur.map(pair => pair[0]);
      const pool = AFFIX_KEYS.filter(k => AFFIXES[k].slots.includes(it.s) && !taken.includes(k));
      if (pool.length) {
        const key = pool[Math.floor(Math.random() * pool.length)];
        it.aff = [...cur, [key, affixValue(key, it.ilvl || TIER_LVL[it.t], it.r)]];
      }
    }
  }
  calcStats(p); save();
  return true;
}
function craftPiece(p, slot, set) { // what craft() would make
  const t = craftTier(p), stars = set && t === 5 ? STAR_LVL.filter(l => l <= p.lvl).length : 0;
  return set ? { s: slot, t, r: 2, set, ...(stars && { stars }) } : { s: slot, t, r: 0 };
}
function craft(slot, set = null) { // a Common piece of the hero's tier, or a Rare piece of a set the hero has found
  const p = G.p, c = craftCost(p, set);
  if (!SLOTS.includes(slot) || p.bag.length >= BAG_MAX || (set && !ownsSet(p, set)) || !canPay(p, c)) return false;
  pay(p, c); p.bag.push(craftPiece(p, slot, set)); save();
  return true;
}
function sellGear(i) {
  const p = G.p, it = p.bag[i];
  if (!it) return false;
  p.coins += gearValue(it); p.bag.splice(i, 1); sfx('coin');
  return true;
}
const matValue = p => Object.keys(ITEMS).reduce((s, id) => s + (ITEMS[id].sell || 0) * p.inv[id], 0);
function sellMats() { // keeps what the active collect quest or contract still needs
  const p = G.p, q = QUESTS[p.q.i], keep = new Set();
  if (q && q.type === 'collect' && p.q.st === 'active') keep.add(q.item);
  for (const id in CONTRACTS) { const t = sideTask(p, id); if (t && sideState(p, id).st === 'active' && t.type === 'collect') keep.add(t.item); }
  for (const id in ITEMS) if (ITEMS[id].sell && !keep.has(id)) { p.coins += ITEMS[id].sell * p.inv[id]; p.inv[id] = 0; }
  sfx('coin');
}

// ---------- save ----------
// A signed-in player's heroes have their own keys, so a guest's heroes in the same browser stay apart. account.js fills this in.
const ACCOUNT = { online: false, user: null };
const slotKey = i => SAVE_KEY + (ACCOUNT.user ? '@' + ACCOUNT.user : '') + (i ? '-' + i : '');
function save() {
  const p = G.p; if (!p) return;
  try {
    if (ACCOUNT.user) accountPush(G.slot);
    localStorage.setItem(slotKey(G.slot), JSON.stringify({
      name: p.name, cls: p.cls, diff: p.diff, lvl: p.lvl, xp: p.xp, coins: p.coins, sp: p.sp,
      adv: p.adv, path: p.path, trait: p.trait, legacy: p.legacy, form: p.form, elem: p.elem,
      skills: p.skills, talents: p.talents, attrs: p.attrs, forks: p.forks,
      defeats: p.defeats, cards: p.cards, crystals: p.crystals, horns: p.horns, scrap: p.scrap, runs: p.runs, codex: p.codex,
      side: p.side, party: p.party, fam: p.fam,
      wardrobe: p.wardrobe, look: p.look, home: p.home, bellVisited: p.bellVisited, seen: p.seen,
      inv: p.inv, eq: p.eq, bag: p.bag, chests: p.chests, q: p.q, story: p.story, muted: G.muted, noMusic: G.noMusic,
    }));
  }
  catch { if (!G.saveWarned) { G.saveWarned = true; say('Could not save progress in this browser.', '#ff9a9a'); } }
}
function loadSave(i = G.slot) { // saved data is untrusted: rebuild every field with clamps
  try {
    const s = JSON.parse(localStorage.getItem(slotKey(i)));
    if (!s || !Object.hasOwn(CLASSES, s.cls)) return null;
    const int = (v, lo, hi) => Number.isFinite(v) ? clamp(Math.floor(v), lo, hi) : lo;
    const item = o => sanitizeGear(o, int);
    const p = newPlayer(s.cls); p.name = heroName(s.name); p.diff = [0, 1, 2].includes(s.diff) ? s.diff : 1;
    p.lvl = int(s.lvl, 1, MAX_LVL); p.xp = int(s.xp, 0, xpNeed(p.lvl) - 1); p.coins = int(s.coins, 0, 1e9);
    p.crystals = int(s.crystals, 0, 9999); p.horns = int(s.horns, 0, 9999); p.scrap = int(s.scrap, 0, 1e6);
    for (const id of Object.keys(DUNGEONS).flatMap(id => [id, deepKey(id)])) { const r = s.runs?.[id]; if (r?.clears > 0) p.runs[id] = { clears: int(r.clears, 1, 1e6), best: int(r.best, 1, 1e6), rank: ['S', 'A', 'B'].includes(r.rank) ? r.rank : 'B' }; }
    loadWardrobe(p, s);
    for (const id in ITEMS) p.inv[id] = int(s.inv && s.inv[id], 0, 9999);
    for (const slot of SLOTS) { const it = item(s.eq && s.eq[slot]); p.eq[slot] = it && it.s === slot && itemLevel(it) <= p.lvl ? it : p.eq[slot]; }
    p.bag = (Array.isArray(s.bag) ? s.bag : []).map(item).filter(Boolean).slice(0, BAG_MAX + QUESTS.length + Object.values(CONTRACTS).flat().length); // quest and contract gear may overflow the bag
    p.codex = Array.isArray(s.codex) ? [...new Set(s.codex.filter(id => Object.hasOwn(GEAR_CATALOG, id)))] : [];
    for (const it of [...SLOTS.map(k => p.eq[k]), ...p.bag]) recordCodex(p, it);
    // Older campaigns granted B at 10 and traits at 15. Keep earned ranks across later saves.
    p.legacy = s.adv === true && p.lvl >= 10 && (s.legacy === true || !Object.hasOwn(s, 'legacy'));
    p.adv = s.adv === true && (p.legacy || p.lvl >= ADV_LVL);
    p.form = int(s.form, 0, 2);
    if (typeof s.elem === 'string' && Object.hasOwn(ELEMENTS, s.elem)) p.elem = s.elem;
    if (p.adv) {
      const paths = pathsFor(p.cls);
      p.path = paths.includes(s.path) ? s.path : paths[0];
      if (p.lvl >= traitLevel(p) && typeof s.trait === 'string' && Object.hasOwn(PATHS[p.path].traits, s.trait)) p.trait = s.trait;
    }
    p.bellVisited = p.lvl >= WEST_LVL && s.bellVisited === true;
    if (p.bellVisited && s.home === 'bell') p.home = 'bell';
    restoreBuild(p, s, int);
    let spent = 1; // count the starting rank, then only the ranks bought with points
    for (const sk of CLASSES[p.cls].skills) {
      const unlocked = sk.adv ? p.adv : p.lvl >= sk.lvl;
      const minRank = freeRank(p, sk);
      p.skills[sk.id] = unlocked ? int(s.skills?.[sk.id], minRank, SKILL_MAX) : 0;
      spent += p.skills[sk.id] - minRank;
    }
    for (const branch of TALENTS) for (const [i, [id]] of branch.nodes.entries()) {
      if (!talentReady(p, branch, i)) break;
      p.talents[id] = int(s.talents?.[id], 0, Math.min(TALENT_MAX, Math.max(0, p.lvl - spent)));
      spent += p.talents[id];
    }
    for (const sk of CLASSES[p.cls].skills) if (sk.key) {
      for (const [i,options] of FORKS[sk.key].entries()) {
        const mod = s.forks?.[sk.key]?.[i];
        if (spent >= p.lvl || p.skills[sk.id] < FORK_RANKS[i] || !options.some(([k]) => k === mod)) break;
        p.forks[sk.key].push(mod); spent++;
      }
    }
    p.sp = clamp(int(s.sp, 0, MAX_LVL), 0, Math.max(0, p.lvl - spent)); // one point per level
    const known = Object.values(MAPS).flatMap(m => m.chests || []).map(c => c.id);
    p.chests = known.filter(id => Array.isArray(s.chests) && s.chests.includes(id));
    const qi = int(s.q && s.q.i, 0, QUESTS.length);
    p.q = { i: qi, st: s.q && s.q.st === 'active' && qi < QUESTS.length ? 'active' : 'new', n: int(s.q && s.q.n, 0, 999) };
    restoreStory(p, s.story);
    restoreSide(p, s.side, int);
    if (Array.isArray(s.party) && s.party.length === 2 && s.party[0] !== s.party[1] && s.party.every(id => Object.hasOwn(COMPANIONS, id))) p.party = s.party.slice();
    if (typeof s.fam === 'string' && FAMILIARS.some(f => f.id === s.fam) && familiarUnlocked(p, s.fam)) p.fam = s.fam;
    if (p.story.coastPass && s.home === 'driftmoor') p.home = 'driftmoor';
    p.seen = Object.keys(MAPS).filter(id =>
      (!coastMap(id) || p.story.coastPass) && (Array.isArray(s.seen) ? id === 'town' || s.seen.includes(id) : seenBefore(p, id)));
    G.muted = s.muted === true; G.noMusic = s.noMusic === true;
    calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp;
    return p;
  } catch { return null; }
}
