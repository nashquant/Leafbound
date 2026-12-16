'use strict';
// Headless self-check: node test.js
const assert = require('node:assert');
const fs = require('node:fs');

const store = {};
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } });
// The game files are classic browser scripts sharing one scope, so load them the same way here.
const src = ['data.js', 'game.js', 'audio.js', 'px.js', 'heroes.js', 'sprites.js', 'scene.js', 'draw.js', 'preload.js', 'ui.js'].map(f => fs.readFileSync(`${__dirname}/${f}`, 'utf8')).join('\n');
const g = new Function(`${src}
  return { G, keys, pressed, CLASSES, MAPS, MON, QUESTS, GROUND, SAVE_KEY, DIFF, sprite, fill, E, hero, heroOf, actors, gearArt, selectOutfit, SPR, GEAR, mon, BAG_MAX, ADV_LVL, ELITE, TUNES, MAP_TUNE, AMBIENT, THEMES, music, setAC: a => { AC = a; }, advance, canAdvance, className, update, draw, advanceFrame, clearInput, newPlayer, calcStats, loadMap, spawnMon, gainXp, xpNeed, learn, equip,
    buy, buyGear, sellGear, sellMats, hurtPlayer, questAccept, questComplete, questReady, gearStat, save, loadSave, setCtx: c => { ctx = c; } };`)();
const { G, keys, pressed, GROUND } = g;

Math.random = () => 0.5; // deterministic rolls: no crit, coin drops, no rare drops
// canvas stand-in: every property and call returns itself, so the draw code really runs
const stub = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : stub, apply: () => stub, set: () => true });
g.setCtx(stub);
G.paused = false;
const step = s => { for (let i = 0; i < s * 60; i++) g.advanceFrame(1 / 60); };
const release = () => { for (const k in keys) keys[k] = false; };

// Exercise the real frame splitter, including presses shorter than one display frame.
const frame = g.advanceFrame;
function runner(map = 'town', x = 680, y = GROUND) {
  g.clearInput();
  const p = G.p = g.newPlayer('knight');
  g.loadMap(map, x, y); G.mons.length = 0; G.freeze = 0;
  return p;
}
function jumpHeight(fps, held) {
  const p = runner();
  keys.Space = held; pressed.Space = true;
  let high = 0;
  for (let i = 0; i < fps; i++) { frame(1 / fps); high = Math.max(high, GROUND - p.y); }
  assert(p.ground && p.y === GROUND, 'no repeated jump while holding Space');
  return high;
}
for (const fps of [30, 60, 90, 120, 144]) {
  const full = jumpHeight(fps, true), tap = jumpHeight(fps, false);
  assert(Math.abs(full - 108.5) < 0.25 && Math.abs(tap - 47.8) < 0.25, 'consistent jump heights at ' + fps + ' Hz');
  const p = runner('town', 335);
  keys.ArrowRight = keys.Space = pressed.Space = true;
  for (let i = 0; i < Math.ceil(fps * 0.55); i++) frame(1 / fps);
  assert(p.ground && p.y === 345, 'reaches the first platform at ' + fps + ' Hz');
  keys.ArrowRight = false;
  for (let i = 0; i < Math.ceil(fps * 0.06); i++) frame(1 / fps);
  assert.strictEqual(p.vx, 0, 'stops promptly');
}
{
  const p = runner();
  pressed.Space = true; frame(1 / 60);
  keys.Space = pressed.Space = true; frame(1 / 60);
  assert(p.vy > -415 && p.grace <= 0, 'releasing a short jump never grants a second jump');
}
for (const delay of [0.05, 0.14]) {
  const p = runner('town', 585, 345);
  p.vx = p.spd; keys.ArrowRight = true;
  frame(1 / 120); assert(!p.ground);
  for (let i = 0; i < Math.round(delay * 120); i++) frame(1 / 120);
  keys.Space = pressed.Space = true; frame(1 / 60);
  assert.strictEqual(p.vy < 0, delay < 0.09, 'ledge grace expires');
  if (p.vy < 0) { pressed.Space = true; const vy = p.vy; frame(1 / 60); assert(p.vy > vy, 'cannot jump twice'); }
}
for (const gap of [18, 95]) {
  const p = runner();
  p.y -= gap; p.vy = 300; p.ground = false;
  pressed.Space = true;
  for (let i = 0; i < 13; i++) frame(1 / 60);
  assert.strictEqual(!p.ground, gap === 18, 'an early jump tap is queued only briefly');
}
{
  const p = runner('meadow', 1860, 130);
  keys.ArrowDown = pressed.Space = true;
  for (let i = 0; i < 25; i++) frame(1 / 60);
  assert(p.ground && p.y === 260 && !p.rope, 'dropping by a rope reaches the next platform');
  keys.ArrowDown = false; keys.ArrowUp = true;
  for (let i = 0; i < 12; i++) frame(1 / 60);
  assert(p.rope);
  pressed.Space = true; frame(1 / 30);
  assert(!p.rope && p.vy < 0, 'holding Up after jumping off does not reattach');
  g.loadMap('town', 300);
  assert(p.ground && !p.rope && !p.jumpBuffer && !p.grace && !p.ropeLock);
}
{
  const p = runner();
  keys.KeyX = true; p.atkT = 0.055; pressed.KeyC = true;
  frame(1 / 30); frame(1 / 30);
  assert(p.big && p.cdT.cleave > 0, 'a skill tap near cooldown wins over held attack');
  pressed.Space = true; keys.ArrowLeft = true; g.clearInput(); frame(1 / 60);
  assert(p.ground && p.vx === 0, 'focus loss discards keys and pending taps');
}

// map data is consistent: portals lead somewhere, ropes join two surfaces, quests name real things
for (const [id, m] of Object.entries(g.MAPS)) {
  const surfaces = x => [GROUND, ...m.plats.filter(q => x > q[0] && x < q[0] + q[2]).map(q => q[1])];
  for (const q of m.portals) { assert(g.MAPS[q.to], `${id}: portal target`); assert(surfaces(q.x).includes(q.y || GROUND), `${id}: portal stands on a surface`); }
  for (const [x, top, bot] of m.ropes) assert(surfaces(x).includes(top) && surfaces(x).includes(bot), `${id}: rope joins two surfaces`);
  for (const [type] of m.spawns) assert(g.MON[type], `${id}: spawn type`);
  for (const c of m.chests || []) assert(surfaces(c.x).includes(c.y) && m.ropes.every(r => Math.abs(r[0] - c.x) > 40), `${id}: chest on a surface, clear of ropes`);
}
for (const q of g.QUESTS) assert(q.type === 'kill' ? g.MON[q.mon] : q.type === 'visit' ? g.MAPS[q.map] : q.item, `quest ${q.name}`);

// music: every map has a tune and an ambience, tunes are well formed, and the scheduler runs against a stand-in audio clock
for (const [id, T] of Object.entries(g.TUNES)) {
  const mel = T.mel.split(/[ |]+/);
  assert.strictEqual(mel.length, T.chords.length * 8, `${id}: 8 steps per bar`); assert(mel.every(k => k === '-' || k === '.' || /^\d+$/.test(k)) && /^\d+$/.test(mel[0]), `${id}: melody tokens`);
}
for (const [id, m] of Object.entries(g.MAPS)) assert(g.TUNES[g.MAP_TUNE[id]] && g.AMBIENT[m.theme], `${id}: tune and ambience`);
let clock = 0, notes = 0;
g.setAC(new Proxy({}, { get: (t, k) => k === 'state' ? 'running' : k === 'currentTime' ? clock : k === 'sampleRate' ? 100 : k === 'createOscillator' ? () => (notes++, stub) : stub }));
G.p = g.newPlayer('knight');
for (const id in g.MAPS) { g.loadMap(id, 300); for (let i = 0; i < 400; i++) { clock += 0.05; g.music(); } }
assert(notes > 1000, 'the music schedules notes'); const n0 = notes; G.noMusic = true; for (let i = 0; i < 100; i++) { clock += 0.05; g.music(); }
assert(notes - n0 < 60, 'music off leaves only ambience'); G.noMusic = false; g.setAC(null);

// every class uses every skill and draws on every map without throwing
for (const cls in g.CLASSES) for (const map in g.MAPS) {
  const p = G.p = g.newPlayer(cls); p.lvl = 30; p.sp = 30; g.advance();
  for (const sk of g.CLASSES[cls].skills) g.learn(sk.id);
  assert(Object.values(p.skills).every(v => v > 0), `${cls}: every skill learned`);
  g.calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp; g.loadMap(map, 400);
  keys.KeyX = keys.KeyC = keys.KeyV = keys.ArrowRight = true; pressed.Space = true;
  step(3); g.draw(); release();
  keys.KeyB = true; for (let i = 0; i < 50; i++) { step(1 / 60); g.draw(); } release(); // the advanced skill, drawn on every frame
}

// combat, loot and experience
let p = G.p = g.newPlayer('knight');
g.loadMap('meadow', 870);
G.mons.length = 0;
const m = g.spawnMon('puff', 900, 900);
m.y = m.baseY = GROUND;
keys.KeyX = true; step(2); release();
assert(m.dead, 'two sword hits kill a Bumblepuff');
assert.strictEqual(p.xp, 6);
const coin = G.drops.find(d => d.k === 'coin');
assert(coin, 'a coin dropped');
G.mons.length = 0; p.x = coin.x + 40; p.y = coin.fy; p.vy = 0; step(1);
assert.strictEqual(p.coins, 0, 'loot out of reach stays on the ground');
keys.KeyZ = true; step(0.2); release();
assert.strictEqual(p.coins, 4, 'Z picks up loot from farther away');
// walking over landed loot picks it up; a full bag leaves gear on the ground
G.drops.push({ k: 'item', id: 'fuzz', x: p.x, y: GROUND, vx: 0, vy: 0, fy: GROUND, t: 30 }, { k: 'gear', it: { s: 'hat', t: 0, r: 0 }, x: p.x, y: GROUND, vx: 0, vy: 0, fy: GROUND, t: 30 });
const fuzz0 = p.inv.fuzz, bag0 = p.bag.length + (p.eq.hat ? 1 : 0); step(0.5);
assert.strictEqual(p.inv.fuzz, fuzz0 + 1, 'an item is picked up by walking over it'); assert.strictEqual(p.bag.length + (p.eq.hat ? 1 : 0), bag0 + 1, 'gear too');
const spare = { s: 'hat', t: 0, r: 0 }; while (p.bag.length < g.BAG_MAX) p.bag.push(spare);
G.drops.push({ k: 'gear', it: { s: 'hat', t: 0, r: 0 }, x: p.x, y: GROUND, vx: 0, vy: 0, fy: GROUND, t: 30 }); step(0.5);
assert(G.drops.some(d => d.k === 'gear' && !d.got), 'a full bag leaves gear on the ground'); p.bag = p.bag.filter(it => it !== spare); G.drops.length = 0;

// ropes: climb from the 260 platform to the 130 ledge, then stand on it
p.x = 1860; p.y = 260; p.vy = 0; p.hurtT = 0;
keys.ArrowUp = true; step(1.5); release(); step(0.2);
assert.strictEqual(p.y, 130, 'climbed the rope'); assert(p.ground && !p.rope);

// the chest on that ledge opens once
G.mons.length = 0; p.x = 1950; p.y = 130; p.vy = 0; p.coins = 0;
pressed.ArrowUp = true; step(0.1); pressed.ArrowUp = true; step(0.1);
assert.deepStrictEqual([p.chests, p.coins, p.bag.length], [['meadow1'], 40, 1], 'chest gives coins and gear, once');
p.bag.length = 0; p.coins = 4;

// level up gives a skill point; skills gate on level
p.hp = 1; g.gainXp(p, g.xpNeed(1));
assert.deepStrictEqual([p.lvl, p.sp, p.hp], [2, 1, p.maxHp]);
assert.strictEqual(g.learn('slam'), false, 'Slam needs level 8');
assert.strictEqual(g.learn('cleave'), true); assert.deepStrictEqual([p.skills.cleave, p.sp], [2, 0]);
const hp0 = p.maxHp; p.lvl = 4; p.sp = 1; g.learn('ironskin'); assert(p.maxHp > hp0, 'passive raises max HP');

// shop and gear
p.coins = 24; assert.strictEqual(g.buy('hp'), false);
p.coins = 25; assert.strictEqual(g.buy('hp'), true); assert.deepStrictEqual([p.coins, p.inv.hp], [0, 6]);
const atk = p.atk; p.coins = 80; assert.strictEqual(g.buyGear('weapon'), true);
assert.deepStrictEqual([p.coins, p.eq.weapon.t, p.bag.length], [0, 1, 1], 'better weapon is equipped, old one goes to the bag'); assert(p.atk > atk);
assert.strictEqual(g.sellGear(0), true); assert.strictEqual(p.bag.length, 0); assert(p.coins > 0);
p.bag.push({ s: 'armor', t: 5, r: 3 }); assert.strictEqual(g.equip(0), false, 'tier 5 gear needs level 26');

// quests: accept, progress on kills, reward on completion; collect quests hand items in
assert.strictEqual(g.questReady(p), false); g.questAccept();
for (let i = 0; i < 5; i++) { const x = g.spawnMon('puff', 900, 900); x.hp = 1; p.x = 880; p.y = GROUND; p.vy = 0; p.face = 1; keys.KeyX = true; step(0.6); release(); }
assert(g.questReady(p), 'five kills finish First Steps');
const tonics = p.inv.hp; assert.strictEqual(g.questComplete().name, 'First Steps');
assert.deepStrictEqual([p.q.i, p.q.st, p.inv.hp], [1, 'new', tonics + 3]);
g.questAccept(); p.inv.fuzz = 3; assert.strictEqual(g.questReady(p), false);
p.inv.fuzz = 6; g.sellMats(); assert.strictEqual(p.inv.fuzz, 6, 'selling keeps quest items');
const bagN = p.bag.length; g.questComplete(); assert.deepStrictEqual([p.inv.fuzz, p.bag.length, p.q.i], [2, bagN + 1, 2]);

// knockout: back to town, 10% of coins lost
p.coins = 100; p.hp = 1; g.hurtPlayer(50, 1);
assert.deepStrictEqual([G.mapId, p.coins, p.hp], ['town', 90, p.maxHp]);

// both bosses can be beaten and reach their special attacks
for (const [map, boss] of [['depths', 'golem'], ['peak', 'ram']]) {
  p = G.p = g.newPlayer('knight'); p.lvl = 20; g.calcStats(p); p.hp = p.maxHp; g.loadMap(map, 600);
  const b = G.mons.find(x => x.type === boss); let sawHazard = false;
  b.hp = b.d.hp * 0.49; // below half, so the Ram also calls lightning
  for (let i = 0; i < 600 && !b.dead; i++) { p.hp = p.maxHp; p.x = b.x - 60; p.face = 1; keys.KeyX = true; step(0.1); sawHazard ||= G.haz.length > 0; g.draw(); }
  release(); assert(b.dead, `${boss} can be defeated`); assert(sawHazard, `${boss} used its special attack`);
  assert(G.drops.some(d => d.k === 'gear' && d.it.r >= 2), `${boss} drops rare gear`);
}

// class advancement: needs level 10, unlocks the B skill and raises stats, once
p = G.p = g.newPlayer('knight'); g.loadMap('meadow', 400);
p.lvl = g.ADV_LVL - 1; p.sp = 5; g.calcStats(p);
assert.strictEqual(g.advance(), false, 'too early to advance'); assert.strictEqual(g.learn('charge'), false, 'Lion Charge needs the advancement');
p.lvl = g.ADV_LVL; g.calcStats(p); const hpA = p.maxHp, atkA = p.atk;
assert.strictEqual(g.advance(), true); assert.strictEqual(g.advance(), false);
assert.deepStrictEqual([p.adv, p.skills.charge, g.className(p)], [true, 1, 'Paladin']); assert(p.maxHp > hpA && p.atk > atkA, 'advancement raises HP and attack');
G.mons.length = 0; const dummy = g.spawnMon('beetle', 520, 520); dummy.y = dummy.baseY = GROUND; p.x = 400; p.y = GROUND; p.vy = 0; p.face = 1; p.mp = p.maxMp; p.hurtT = 0;
const hpD = dummy.hp; keys.KeyB = true; step(0.1); release(); step(0.4);
assert(p.x > 560 && (dummy.dead || dummy.hp < hpD), 'Lion Charge dashes through and hits'); assert.strictEqual(p.hp, p.maxHp, 'no damage taken while dashing');

// ranged monsters warn, then fire something that can hurt
p = G.p = g.newPlayer('knight'); g.loadMap('wood', 400); G.mons.length = 0; G.haz.length = 0;
const th = g.spawnMon('thorn', 600, 600); th.y = th.baseY = GROUND; th.shotT = 0; p.x = 400; p.y = GROUND;
step(0.3); assert(th.cast > 0 && !G.haz.length, 'Thornling winds up first');
const hp1 = p.hp; step(1.5); assert(p.hp < hp1, 'the thorn hit the hero');
for (const [type, map] of [['spore', 'cave'], ['wisp', 'ridge']]) {
  p = G.p = g.newPlayer('mage'); p.lvl = 30; g.calcStats(p); p.hp = p.maxHp; g.loadMap(map, 400); G.mons.length = 0;
  const sm = g.spawnMon(type, 650, 650); sm.shotT = 0; if (!sm.d.fly) sm.y = sm.baseY = GROUND; p.x = 400; p.y = GROUND;
  let shot = false; for (let i = 0; i < 90 && !shot; i++) { step(1 / 60); g.draw(); shot = G.haz.some(h => h.k === 'shot'); }
  assert(shot, `${type} fires`);
}

// elites: bigger, tougher, and always drop gear that is at least Fine
p = G.p = g.newPlayer('knight'); p.lvl = 30; g.calcStats(p); g.loadMap('meadow', 400); G.mons.length = 0;
Math.random = () => 0.01; const el = g.spawnMon('puff', 500, 500), second = g.spawnMon('puff', 500, 500); Math.random = () => 0.5;
assert(el.d.elite && !second.d.elite, 'one elite at a time'); assert.deepStrictEqual([el.d.name, el.hp, el.d.w], ['Giant Bumblepuff', 18 * g.ELITE.hp, 56]);
G.mons.length = 0; G.mons.push(el); el.y = el.baseY = GROUND; el.x = 450; p.x = 400; p.y = GROUND; p.face = 1; p.hurtT = 9;
keys.KeyX = true; step(2); g.draw(); release();
assert(el.dead && G.drops.some(d => d.k === 'gear' && d.it.r >= 1), 'elite drops gear'); assert.strictEqual(g.MON.puff.hp, 18, 'the base monster is untouched');

// save round trip, tampered and corrupt saves
p = G.p = g.newPlayer('mage'); p.lvl = 9; p.coins = 90; p.sp = 2; p.skills.spark = 3; p.bag.push({ s: 'hat', t: 2, r: 3 }); p.chests = ['wood2']; p.q = { i: 4, st: 'active', n: 7 };
g.save();
const s = g.loadSave();
assert.deepStrictEqual([s.cls, s.lvl, s.coins, s.sp, s.skills.spark, s.bag, s.chests, s.q], ['mage', 9, 90, 2, 3, [{ s: 'hat', t: 2, r: 3 }], ['wood2'], { i: 4, st: 'active', n: 7 }]);
store[g.SAVE_KEY] = JSON.stringify({ cls: 'knight', lvl: 5, coins: -5, sp: 99, skills: { cleave: 99, slam: 8 }, eq: { weapon: { s: 'weapon', t: 77, r: 9 }, hat: { s: 'armor', t: 1, r: 1 } },
  bag: [{ s: 'x' }, null, { s: 'charm', t: -3, r: 2.7 }], chests: ['nope', 'meadow1', 'meadow1'], inv: { hp: 'x' }, q: { i: 999, st: 'active' } });
const t = g.loadSave();
assert.deepStrictEqual([t.coins, t.inv.hp, t.skills.cleave, t.skills.slam, t.sp], [0, 0, 8, 0, 0], 'skills clamp to level and points');
assert.deepStrictEqual([t.eq.weapon.t, t.eq.hat, t.bag, t.chests, t.q], [0, null, [{ s: 'charm', t: 0, r: 2 }], ['meadow1'], { i: g.QUESTS.length, st: 'new', n: 0 }]);
p = G.p = g.newPlayer('ranger'); p.lvl = 12; g.advance(); p.sp = 3; p.skills.comet = 4; g.save();
const a = g.loadSave(); assert.deepStrictEqual([a.adv, a.skills.comet, a.sp], [true, 4, 3], 'advancement survives a save');
store[g.SAVE_KEY] = JSON.stringify({ cls: 'ranger', lvl: 9, adv: true, sp: 9, skills: { comet: 8 } });
const b9 = g.loadSave(); assert.deepStrictEqual([b9.adv, b9.skills.comet, b9.sp], [false, 0, 8], 'a save cannot advance below level 10');
store[g.SAVE_KEY] = '{broken'; assert.strictEqual(g.loadSave(), null);
// hero slots are independent, and each hero keeps its own difficulty
G.slot = 0; p = G.p = g.newPlayer('knight'); p.lvl = 4; g.save();
G.slot = 2; p = G.p = g.newPlayer('mage'); p.diff = 2; p.lvl = 7; g.save();
assert.deepStrictEqual([g.loadSave(0).cls, g.loadSave(0).diff, g.loadSave(1), g.loadSave(2).cls, g.loadSave(2).diff, g.loadSave().lvl], ['knight', 1, null, 'mage', 2, 7]);
store[g.SAVE_KEY + '-2'] = JSON.stringify({ cls: 'mage', diff: 9 }); assert.strictEqual(g.loadSave(2).diff, 1, 'unknown difficulty falls back to Normal');
// difficulty scales monsters when they spawn; the base table stays untouched
for (const [diff, hp, atk, xp] of [[0, 14, 2, 6], [1, 18, 4, 6], [2, 27, 6, 8]]) {
  G.p = g.newPlayer('knight'); G.p.diff = diff; g.loadMap('meadow', 300);
  const m = G.mons.find(m => m.type === 'puff' && !m.d.elite);
  assert.deepStrictEqual([m.hp, m.d.atk, m.d.xp], [hp, atk, xp], `${g.DIFF[diff].name} monster stats`);
}
assert.strictEqual(g.MON.puff.hp, 18); G.slot = 0;
store[g.SAVE_KEY] = JSON.stringify({ cls: 'constructor' }); assert.strictEqual(g.loadSave(), null);

// sprites are painted finer than the art pixel and averaged; fine = false keeps one hard pixel per art pixel (the font)
const fine = g.sprite(8, 8, 4, 4, () => g.fill(g.E(0, 0, 2), '#ff0000'), true), hard = g.sprite(8, 8, 4, 4, () => g.fill(g.E(0, 0, 2), '#ff0000'), false);
assert.deepStrictEqual([fine.k, fine.d.length, hard.k, hard.d.length], [2, 256, 1, 64]);
assert(fine.d.some(v => v >>> 24 > 0 && v >>> 24 < 255), 'fine edges are averaged'); assert.strictEqual(fine.d[8 * 16 + 8], 0xff0000ff, 'the centre keeps its colour');
assert(hard.d.every(v => v >>> 24 === 0 || v >>> 24 === 255), 'one-to-one edges stay hard');
assert.strictEqual(g.hero('knight', 'run', 3).k, 2); assert.strictEqual(g.mon('puff', 1).k, 2);

// Every outfit has distinct art. Switching armor must invalidate the earlier frames, even after a reload.
const fingerprint = s => s.d.reduce((hash, v) => Math.imul(hash ^ v, 16777619), 2166136261);
function withinBounds(s) {
  const w = s.w * s.k;
  assert(s.d.some(v => v >>> 24), 'empty sprite');
  assert(!s.d.some((v,i) => v >>> 24 && (i < w || i >= s.d.length - w || i % w === 0 || i % w === w-1)), 'sprite touches its buffer edge');
}
const outfits = g.GEAR.armor.names;
assert.strictEqual(new Set(outfits.map((_,t) => fingerprint(g.gearArt('armor', t)))).size, outfits.length);
for (const cls of Object.keys(g.CLASSES)) {
  const h = G.p = g.newPlayer(cls);
  h.lvl = 30;
  const looks = new Set();
  for (let t = 0; t < outfits.length; t++) {
    h.bag = [{ s: 'armor', t, r: 1 }];
    assert(g.equip(0)); g.selectOutfit(h);
    const pose = g.heroOf(h, 'idle', 0);
    assert.strictEqual(pose, g.hero(cls, 'idle', 0, 0, false, t));
    looks.add(fingerprint(pose));
    g.save();
    assert.strictEqual(g.heroOf(g.loadSave(), 'idle', 0), pose);
    assert([...g.SPR.keys()].every(key => !key.startsWith('hero/') || key.startsWith(g.actors.outfit(cls,0,false,t))));
  }
  assert.strictEqual(looks.size, outfits.length);
  assert(g.advance());
  for (const [state,n] of Object.entries({ idle: 8, blink: 1, run: 8, jump: 4, atk: 6, cast: 6, climb: 2, hurt: 1 })) {
    for (let f = 0; f < n; f++) {
      withinBounds(g.hero(cls,state,f,5,true,5));
      if (state === 'run' || state === 'jump') withinBounds(g.actors.footwork(cls,state,f,5,true,5));
      if (state === 'atk' || state === 'cast') withinBounds(g.hero(cls,state,f,5,true,5,true));
    }
  }
}

console.log('ok');
