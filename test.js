'use strict';
// Headless self-check: node test.js
const assert = require('node:assert');
const fs = require('node:fs');

const store = {};
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } } });
// The game files are classic browser scripts sharing one scope, so load them the same way here.
const src = ['data.js', 'game.js', 'px.js', 'sprites.js', 'scene.js', 'draw.js', 'ui.js'].map(f => fs.readFileSync(`${__dirname}/${f}`, 'utf8')).join('\n');
const g = new Function(`${src}
  return { G, keys, pressed, CLASSES, MAPS, MON, QUESTS, GROUND, SAVE_KEY, BAG_MAX, update, draw, newPlayer, calcStats, loadMap, spawnMon, gainXp, xpNeed, learn, equip,
    buy, buyGear, sellGear, sellMats, hurtPlayer, questAccept, questComplete, questReady, gearStat, save, loadSave, setCtx: c => { ctx = c; } };`)();
const { G, keys, pressed, GROUND } = g;

Math.random = () => 0.5; // deterministic rolls: no crit, coin drops, no rare drops
// canvas stand-in: every property and call returns itself, so the draw code really runs
const stub = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : stub, apply: () => stub, set: () => true });
g.setCtx(stub);
G.paused = false;
const step = s => { for (let i = 0; i < s * 60; i++) { g.update(1 / 60); for (const k in pressed) delete pressed[k]; } };
const release = () => { for (const k in keys) keys[k] = false; };

// map data is consistent: portals lead somewhere, ropes join two surfaces, quests name real things
for (const [id, m] of Object.entries(g.MAPS)) {
  const surfaces = x => [GROUND, ...m.plats.filter(q => x > q[0] && x < q[0] + q[2]).map(q => q[1])];
  for (const q of m.portals) { assert(g.MAPS[q.to], `${id}: portal target`); assert(surfaces(q.x).includes(q.y || GROUND), `${id}: portal stands on a surface`); }
  for (const [x, top, bot] of m.ropes) assert(surfaces(x).includes(top) && surfaces(x).includes(bot), `${id}: rope joins two surfaces`);
  for (const [type] of m.spawns) assert(g.MON[type], `${id}: spawn type`);
  for (const c of m.chests || []) assert(surfaces(c.x).includes(c.y) && m.ropes.every(r => Math.abs(r[0] - c.x) > 40), `${id}: chest on a surface, clear of ropes`);
}
for (const q of g.QUESTS) assert(q.type === 'kill' ? g.MON[q.mon] : q.type === 'visit' ? g.MAPS[q.map] : q.item, `quest ${q.name}`);

// every class uses every skill and draws on every map without throwing
for (const cls in g.CLASSES) for (const map in g.MAPS) {
  const p = G.p = g.newPlayer(cls); p.lvl = 30; p.sp = 30;
  for (const sk of g.CLASSES[cls].skills) g.learn(sk.id);
  g.calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp; g.loadMap(map, 400);
  keys.KeyX = keys.KeyC = keys.KeyV = keys.ArrowRight = true; pressed.Space = true;
  step(3); g.draw(); release();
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
G.mons.length = 0; p.x = coin.x; p.y = coin.fy; p.vy = 0;
keys.KeyZ = true; step(0.5); release();
assert.strictEqual(p.coins, 4, 'coin picked up with Z');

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
store[g.SAVE_KEY] = '{broken'; assert.strictEqual(g.loadSave(), null);
store[g.SAVE_KEY] = JSON.stringify({ cls: 'constructor' }); assert.strictEqual(g.loadSave(), null);

console.log('ok');
