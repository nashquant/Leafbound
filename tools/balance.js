'use strict';
// Run from Node. Use the game's actual 60 Hz input loop with deterministic rolls and no persistent saves.
const fs = require('node:fs');
const path = require('node:path');
const source = ['data', 'gear', 'game', 'services', 'paths', 'encounters', 'builds', 'elements', 'story', 'quests', 'combat', 'tools/seals'].map(file =>
  fs.readFileSync(path.join(__dirname, '..', file + '.js'), 'utf8')).join('\n');
const makeGame = new Function('Math', 'localStorage', source + `
return { G, MAPS, MON, CLASSES, PATHS, SLOTS, QUESTS, ADV_LVL, MAX_LVL, GROUND, keys, pressed, clearInput, newPlayer, loadMap,
  calcStats, learn, advance, advanceFrame, shopTier, xpNeed, useOriginalRam };
`);
const rolls = Object.create(Math);
let seed;
rolls.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const game = makeGame(rolls, { setItem() {} });
const { G, MAPS, MON, CLASSES, SLOTS, QUESTS, MAX_LVL, GROUND, keys, pressed, advanceFrame, xpNeed } = game;
const trials = 30, hz = 60;
const round = n => +n.toFixed(1);
function median(list) {
  const sorted = list.slice().sort((a,b) => a-b), i = Math.floor(sorted.length/2);
  return round((sorted[i] + sorted[sorted.length - 1 - i])/2);
}
const sum = list => list.reduce((a,b) => a+b, 0);
const cost = level => sum(Array.from({ length: level - 1 }, (_, i) => xpNeed(i + 1)));

function start(cls, n, level, map, x, diff = 1) {
  seed = n;
  game.clearInput();
  G.log = []; G.t = 0; G.paused = false; G.muted = true;
  const p = G.p = game.newPlayer(cls);
  p.lvl = level; p.diff = diff;
  if (level > 1) {
    p.sp = level - 1;
    for (const s of SLOTS) p.eq[s] = { s, t: game.shopTier(p), r: 0 };
    game.advance();
    for (const sk of CLASSES[cls].skills.slice(0,2)) while (game.learn(sk.id)) {}
    game.calcStats(p);
    p.hp = p.maxHp; p.mp = p.maxMp;
  }
  game.loadMap(map, x);
  return p;
}

// A deliberately simple leveling route. Patrol the ground in both directions until a level threshold.
// Use X and C and walk over loot. No class ability, quests, bosses, shops or manual equips.
// The optional exploration route walks back through early zones, then loops through the west via Stormridge.
function patrol(cls, n, build) {
  const p = start(cls, n, 1, 'town', MAPS.town.start);
  const levels = { town: 0, meadow: 1, wood: 5, cave: 9, ridge: 15, peak: Infinity };
  const milestones = {};
  let dir = 1, level = 0, deaths = 0, circuits = 0;
  for (let f = 1; f <= 1800*hz; f++) {
    if (p.lvl !== level) {
      level = p.lvl;
      if ([10,15,20,25,30].includes(level)) milestones[level] = round((f-1) / hz);
      if (p.lvl >= game.ADV_LVL) return { ...milestones, deaths, ...(build && { circuits }) };
      for (const i of [0,1,3,2,4]) while (p.sp > 0 && game.learn(CLASSES[cls].skills[i].id)) {}
    }
    const id = G.mapId;
    const high = build && id === 'ridge';
    const gate = G.map.portals.find(q => high ? q.to === 'moon' : !q.y && (q.x > G.map.w / 2) === (dir > 0));
    if (high) {
      const dx = gate.x - p.x;
      dir = Math.abs(dx) < 12 ? 0 : Math.sign(dx);
      if (p.ground && p.y > gate.y && Math.abs(dx) < 90) pressed.ArrowUp = true;
    }
    keys.ArrowUp = !!high;
    if (gate && p.ground && p.y === (gate.y || game.GROUND) && Math.abs(p.x - gate.x) < 38) {
      if (!high && dir > 0 && p.lvl < levels[gate.to]) dir = -1;
      else pressed.KeyE = true;
    }
    keys.ArrowRight = dir > 0; keys.ArrowLeft = dir < 0;
    const reach = cls === 'ranger' && p.path !== 'assassin' ? 330 : 120;
    const near = G.mons.some(m => Math.abs(p.y - m.y) < 90 && (m.x-p.x)*(dir || p.face) >= -10 && (m.x-p.x)*(dir || p.face) < reach);
    const c = CLASSES[cls].skills[0];
    keys.KeyC = near && p.cdT[c.id] <= 0 && p.mp >= c.mp;
    if (!keys.KeyC && !G.map.hub && p.atkT <= 0) pressed.Space = true;
    if (!build?.noTonics) {
      if (p.hp < .5*p.maxHp && p.inv.hp) pressed.Digit1 = true;
      if (p.mp < .25*p.maxMp && p.inv.mp) pressed.Digit2 = true;
    }
    advanceFrame(1/hz);
    if (G.mapId !== id) {
      // The 60 Hz loop can move the hero slightly during the substep after a knockout.
      if (G.map.hub && Math.abs(p.x - G.map.start) < 4) deaths++;
      else if (id === 'amber' && G.mapId === 'town') circuits++;
      if (!build || G.map.hub || high) dir = 1;
    }
  }
  return null;
}

// Level 25, common shop gear, base class, no talents. Walk toward the Ram, never dodge.
// Prioritize C at close range and use X between casts. No tonics, V, B or town visits.
// el: the element infused in the weapon and the armor before the fight. The Ram is Storm, so Earth is the right answer and Fire the wrong one.
function duel(cls, n, diff, mode = 'original', el = null) {
  const p = start(cls, n, MON.ram.lvl, 'peak', MAPS.peak.arena + 130, diff);
  if (el) p.eq.weapon.el = p.eq.armor.el = el;
  const ram = G.mons.find(m => m.type === 'ram');
  if (mode === 'original') game.useOriginalRam(ram);
  const initialHp = p.maxHp;
  let low = p.hp, hits = 0, first, rushes = 0;
  for (let f = 1; f <= hz * 90; f++) {
    const dx = ram.x - p.x;
    keys.ArrowRight = dx > 75 || (dx > 0 && p.face < 0);
    keys.ArrowLeft = dx < -75 || (dx < 0 && p.face > 0);
    const c = CLASSES[cls].skills[0];
    keys.KeyC = Math.abs(dx) < 120 && p.cdT[c.id] <= 0 && p.mp >= c.mp;
    if (!keys.KeyC && Math.abs(dx) < (cls === 'knight' ? 118 : 305) && p.atkT <= 0) pressed.Space = true;
    if (mode === 'react') {
      const q = ram.seal;
      if (ram.sign) { // Storm Brand: carry the mark to him, then leave with two taps
        const s = ram.sign, dir = Math.sign(dx) || 1, key = dir > 0 ? 'ArrowRight' : 'ArrowLeft';
        pressed.Space = keys.KeyC = keys.ArrowUp = false;
        keys.ArrowRight = dx > 70; keys.ArrowLeft = dx < -70;
        if (s.left < 0.12) { keys.ArrowRight = keys.ArrowLeft = false; pressed[key] = p.evadeT <= 0; }
      } else if (ram.intermission) { // Clear intermission adds to shatter the boss barrier
        pressed.Space = keys.KeyC = false;
        const adds = G.mons.filter(o => o.bossAdd && !o.dead && o.owner === ram)
          .sort((a, b) => (!!a.d.fly - !!b.d.fly) || Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
        const add = adds[0];
        if (add) {
          const adx = add.x - p.x, melee = cls === 'knight', keep = melee ? 55 : 135;
          keys.ArrowRight = adx > keep || (adx > 0 && p.face < 0);
          keys.ArrowLeft = adx < -keep || (adx < 0 && p.face > 0);
          const fly = add.y < GROUND - 30;
          const jumpNow = fly && Math.abs(adx) < (melee ? 160 : 290) && (p.ground || p.vy < 0);
          if (jumpNow && p.ground && !keys.ArrowUp) pressed.ArrowUp = true;
          keys.ArrowUp = jumpNow;
          const aligned = !fly || Math.abs((p.y - 26) - (add.y - add.d.h / 2)) < (melee ? 85 : 38);
          keys.KeyC = aligned && Math.abs(adx) < (melee ? 115 : 260) && p.cdT[c.id] <= 0 && p.mp >= c.mp;
          if (!keys.KeyC && aligned && Math.abs(adx) < (melee ? 115 : 290) && p.atkT <= 0) pressed.Space = true;
        }
      } else if (q.phase !== 'open' && !(ram.staggerT > 0)) {
        keys.Space = keys.KeyC = pressed.Space = false;
        keys.ArrowRight = q.x > p.x + 15; keys.ArrowLeft = q.x < p.x - 15;
        const jumpNow = q.phase === 'charge' || (q.phase === 'aim' && q.left < 0.08);
        if (jumpNow && !keys.ArrowUp) pressed.ArrowUp = true;
        keys.ArrowUp = jumpNow;
      } else keys.ArrowUp = false;
    }
    const hp = p.hp, phase = ram.bs;
    advanceFrame(1/hz);
    if (G.mapId !== 'peak') return null;
    if (phase !== 'charge' && ram.bs === 'charge') rushes++;
    if (hp > p.hp) hits++;
    if (ram.hp < ram.d.hp) first ??= f;
    low = Math.min(low, p.hp);
    if (ram.dead) return { seconds: (f-first)/hz, elapsed: f/hz, hits, rushes, minHpPct: 100*low/initialHp };
  }
  return null;
}
function measure(test) {
  const wins = Array.from({length:trials}, (_,i) => test(i+1)).filter(Boolean);
  const medians = Object.fromEntries(Object.keys(wins[0] || {}).map(k => [k,median(wins.map(w => w[k]))]));
  if (wins[0]?.deaths != null) return { success: wins.length, noDeaths: wins.filter(w => !w.deaths).length, medians };
  return { success: wins.length, medians };
}
if (process.argv.includes('--explore')) {
  const noTonics = process.argv.includes('--no-tonics');
  const ranger = measure(n => patrol('ranger', n, { noTonics }));
  console.log(JSON.stringify({ trials, noTonics, ranger }, null, 2));
  return;
}
const xp = { path: cost(game.ADV_LVL), cap: cost(MAX_LVL), quests: sum(Object.values(QUESTS).map(q => Math.round(xpNeed(q.lvl) * q.levels))),
  lastBoss: MON.ram.xp, toPathFrom25: cost(game.ADV_LVL) - cost(25) };
const results = { trials, xp, patrol: {}, normal: {}, hard: {}, ignore: {}, react: {}, prepared: {}, wrong: {} };
for (const cls in CLASSES) {
  if (!process.argv.includes('--duels')) results.patrol[cls] = measure(n => patrol(cls, n));
  for (const mode of ['ignore','react']) results[mode][cls] = measure(n => duel(cls, n, 1, mode));
  for (const [key, el] of [['prepared','earth'],['wrong','fire']]) results[key][cls] = measure(n => duel(cls, n, 1, 'react', el));
  for (const [i, key] of [[1,'normal'],[2,'hard']]) results[key][cls] = measure(n => duel(cls, n, i));
}
console.log(JSON.stringify(results, null, 2));
