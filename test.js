'use strict';
// Headless self-check: node test.js
const assert = require('node:assert');
const fs = require('node:fs');

const store = {};
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } });
// The game files are classic browser scripts sharing one scope, so load them the same way here.
const src = ['data.js', 'game.js', 'paths.js', 'encounters.js', 'builds.js', 'audio.js', 'px.js', 'heroes.js', 'sprites.js', 'scene.js', 'draw.js', 'preload.js', 'ui.js'].map(f => fs.readFileSync(`${__dirname}/${f}`, 'utf8')).join('\n');
const g = new Function(`${src}
  return { G, keys, pressed, MAX_LVL, TRAIT_LVL, TALENTS, HUNTS, ATTRS, train, pointsLeft, refundAttrs, chooseFork, skillCost, skillCooldown, socketCard, MARKET, buyLook, wearLook, visibleArmor, itemLevel, mastery, invest, refundBuild, setForm, hitMon, startHunt, enterArena, PATHS, chooseTrait, travel, cast, CLASSES, MAPS, MON, QUESTS, GROUND, SAVE_KEY, DIFF, sprite, fill, E, hero, heroOf, actors, gearArt, selectOutfit, SPR, GEAR, mon, BAG_MAX, ADV_LVL, ELITE, TUNES, MAP_TUNE, AMBIENT, THEMES, music, setAC: a => { AC = a; }, advance, canAdvance, className, update, draw, advanceFrame, clearInput, newPlayer, calcStats, loadMap, spawnMon, gainXp, xpNeed, learn, equip,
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

// The boss script uses real inputs for the seal, jump and burst. No forced health or position.
for (const [map, boss] of [['depths', 'golem'], ['peak', 'ram']]) {
  g.clearInput();
  p = G.p = g.newPlayer('knight'); p.lvl = 25; p.eq.weapon.t = 4; p.skills.cleave = 8;
  g.calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp; g.loadMap(map, 130);
  const b = G.mons.find(x => x.type === boss);
  let breaks = 0, jumps = 0;
  for (let i = 0; i < 3600 && !b.dead && G.mapId === map; i++) {
    const q = b.seal, open = q.phase === 'open';
    const move = boss === 'ram' && !open ? q.x - p.x : b.x - p.x;
    const range = boss === 'ram' && !open ? 12 : 65;
    keys.ArrowRight = move > range || (open && move > 0 && p.face < 0);
    keys.ArrowLeft = move < -range || (open && move < 0 && p.face > 0);
    const jump = (q.phase === 'quake' && q.left < 0.35) || (q.phase === 'aim' && q.left < 0.07) || q.phase === 'charge';
    if (jump && !keys.Space) { pressed.Space = true; jumps++; }
    keys.Space = jump;
    keys.KeyC = open && p.cdT.cleave <= 0 && p.mp >= 6;
    keys.KeyX = open && !keys.KeyC;
    step(1/60);
    if (!open && b.seal.phase === 'open') breaks++;
    if (!(i % 15)) g.draw();
  }
  release(); assert(b.dead && jumps && breaks, boss + ' can be beaten by dodging and countering');
  assert(G.drops.some(d => d.k === 'gear' && d.it.r >= 2), boss + ' drops rare gear');
}

// Class advancement unlocks B and raises stats once.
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
p = G.p = g.newPlayer('ranger'); p.lvl = g.ADV_LVL; g.advance(); p.sp = 3; p.skills.comet = 4; g.save();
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

// Existing saves keep the old advancement and ranks. Invalid choices cannot cross classes.
for (const [cls, path] of [['knight','paladin'], ['ranger','marksman'], ['mage','archmage']]) {
  const id = g.CLASSES[cls].skills.find(sk => sk.adv).id;
  const old = { cls, adv: true, lvl: 18, sp: 5, skills: { [id]: 6 } };
  store[g.SAVE_KEY] = JSON.stringify(old);
  const loaded = g.loadSave();
  assert.deepStrictEqual([loaded.path, loaded.trait, loaded.skills[id], loaded.sp], [path, null, 6, 5]);
  store[g.SAVE_KEY] = JSON.stringify({ ...old, path: 'constructor', trait: 'bogus', home: 'bell' });
  assert.deepStrictEqual([g.loadSave().path, g.loadSave().trait, g.loadSave().home], [path, null, 'town']);
}
function tap(code) { pressed[code] = true; frame(1 / 120); }
function portal(to) {
  const q = G.map.portals.find(q => q.to === to);
  G.p.x = q.x; G.p.y = q.y || GROUND; G.p.ground = true; G.p.vy = 0;
  tap('ArrowUp');
}
{
  const h = runner(); h.lvl = 14;
  assert(!g.travel('bell'));
  assert(!g.advance('lord') && !g.chooseTrait('skybound'));
  assert(!g.advance('warlock') && !g.chooseTrait('siphon'));
  portal('amber'); assert.strictEqual(G.mapId, 'town');
  g.loadMap('ridge', 1500); portal('moon'); assert.strictEqual(G.mapId, 'ridge');
  h.lvl = 15; portal('moon'); assert.strictEqual(G.mapId, 'moon');
  h.lvl = g.ADV_LVL; assert(g.advance('lord') && !g.chooseTrait('gallop'));
  h.lvl = g.TRAIT_LVL;
  assert(g.chooseTrait('gallop') && !g.chooseTrait('skybound') && !g.advance('paladin'));
  portal('amber'); assert.strictEqual(h.y, 130);
  portal('town'); portal('amber'); portal('bell');
  assert.deepStrictEqual([h.home, h.bellVisited, g.loadSave().home], ['bell', true, 'bell']);
  assert(g.travel('town') && g.travel('bell'));
  h.skills.charge = 4; h.hp = 40;
  assert(g.advance('paladin') && g.chooseTrait('reprisal') && g.chooseTrait('bastion'));
  assert.deepStrictEqual([h.skills.charge, h.hp, h.trait], [4, 40, 'bastion']);
  portal('moon');
  const foe = G.mons[0]; foe.hp = 20;
  G.drops.push({ k: 'coin', n: 17, x: 500, y: GROUND, fy: GROUND, vy: 0, t: 12 });
  G.respawns.push({ type: 'fox', zone: [400,800], t: 4 });
  h.x = 905; h.y = 130;
  tap('KeyT'); assert(G.mapId === 'bell' && G.returnTrip.id === 'moon' && !G.mons.length);
  step(0.2); tap('KeyT');
  assert.deepStrictEqual([G.mapId,h.x,h.y,G.mons[0].hp,G.drops[0].n,G.respawns.length], ['moon',905,130,20,17,1]);
  assert(!G.returnTrip && h.hurtT > 0);
  tap('KeyT'); assert(g.travel('town') && !G.returnTrip);
  portal('amber'); portal('bell'); portal('moon'); portal('ridge');
  g.hurtPlayer(9000, 1); assert.strictEqual(G.mapId, 'bell');
}

// Target locks, cooldowns, interrupted windups, dives and spacing.
{
  const h = runner('meadow', 400);
  const beetle = g.spawnMon('beetle', 545, 545);
  beetle.y = beetle.baseY = GROUND; beetle.rushT = 0;
  step(0.1); assert(beetle.plan?.warn > 0); const dest = beetle.plan.x;
  h.x = 770; step(0.95);
  assert(beetle.recover > 0 && beetle.x === dest && h.hp === h.maxHp);
  const owl = g.spawnMon('owl', 620, 620); owl.rushT = G.nextRush = 0;
  step(0.1); assert(owl.plan); owl.stun = 1; step(0.1); assert(!owl.plan);
  const shooter = g.spawnMon('shade', 510, 510); shooter.shotT = 0;
  step(0.1); assert(shooter.cast > 0);
  h.x = 370; step(0.5); assert(G.haz[0].vx > 0, 'moving behind the shooter dodges the shot');
  const thorn = g.spawnMon('thorn', 442, 442); thorn.baseY = thorn.y = GROUND;
  step(0.1); assert(thorn.x > 442 && thorn.face < 0);
}

// Compare the same cast with and without each modifier on stationary, high-HP targets.
function exercise(path, trait, key, dx = 65) {
  g.clearInput();
  const cls = g.PATHS[path].cls, h = G.p = g.newPlayer(cls);
  h.lvl = g.TRAIT_LVL; g.loadMap('meadow', 600); G.mons = [];
  assert(g.advance(path));
  if (trait) {
    assert(g.chooseTrait(trait));
    const s = g.loadSave();
    assert.deepStrictEqual([s.path,s.trait], [path,trait]);
  }
  const dummy = (offset, height) => {
    const m = g.spawnMon('puff', h.x + offset, h.x + offset);
    m.hp = 3000; m.d = { ...m.d, hp: 3000, spd: 0 }; m.y = m.baseY = GROUND - height;
    return m;
  };
  const first = dummy(dx, trait === 'skybound' && key === 'V' ? 110 : 0);
  const other = dummy(233, 0);
  const sk = g.CLASSES[cls].skills.find(s => s.key === key);
  h.skills[sk.id] = 1; h.hp -= 70;
  g.cast(sk); g.draw();
  return { h, first, other };
}
{
  const { h } = exercise('paladin','bastion','C');
  assert(h.guardT > 0);
  const { h: shield } = exercise('paladin','bastion','B');
  const hp = shield.hp;
  step(0.46); // Landing on the second target automatically consumes the first block.
  assert(shield.hp >= hp && shield.guardHits === 1 && shield.hurtT > 0);
  G.mons = []; step(0.7); const before = shield.hp;
  g.hurtPlayer(50,1); assert(shield.hp === before && shield.guardHits === 0);
  exercise('paladin','reprisal','B'); step(0.46); assert(G.pending.length);
  exercise('paladin','reprisal','V'); assert(G.pending.length);
  assert(exercise('lord','gallop','C',235).first.hp < exercise('lord',null,'C',235).first.hp);
  const { h: rider } = exercise('lord','gallop','B');
  step(0.48); assert(rider.dash > 0);
  const { h: jumper } = exercise('lord','skybound','B');
  step(0.08); keys.Space = true; tap('Space'); assert(jumper.vy < 0 && jumper.landPulse);
  step(0.95); assert(jumper.ground && !jumper.landPulse);
  assert(exercise('lord','skybound','V').first.stun > 0);
  exercise('marksman','pierce','C'); assert(G.shots.every(s => s.pierce > 3));
  const damage = trait => { const { other } = exercise('marksman',trait,'B'); step(0.5); return 3000 - other.hp; };
  assert(damage('pierce') > damage(null));
  for (const key of ['C','B']) {
    const split = exercise('marksman','split',key);
    split.other.y = split.other.baseY -= 100;
    step(0.3); assert(split.other.hp < 3000);
    const echo = exercise('assassin','echo',key); const hp = echo.first.hp;
    step(0.55); assert(echo.first.hp < hp);
    const back = exercise('assassin','rebound',key); step(0.5);
    assert.strictEqual(back.h.x, key === 'B' ? 600 : 515);
    const testSpell = (path, trait) => {
      const result = exercise(path,trait,key,key === 'B' ? 185 : 100);
      step(key === 'B' && path === 'archmage' ? 0.53 : 0.04); g.draw(); return result;
    };
    testSpell('archmage','fire'); assert(G.fx.some(o => o.k === 'embers'));
    assert(testSpell('archmage','water').first.ice > 0);
    assert(testSpell('archmage','wind').first.lift > 0);
    const drain = testSpell('warlock','siphon').h; assert(drain.hp > drain.maxHp - 69);
    assert(testSpell('warlock','contagion').other.hp < 3000);
  }
  exercise('archmage','fire','C'); assert(G.pending.length);
  tap('KeyT'); assert(!G.pending.length && !G.shots.length);
}

// Imported characters can still use every old rank and trait, including after another save.
{
  store[g.SAVE_KEY] = JSON.stringify({cls:'ranger', lvl:18, adv:true, path:'assassin', trait:'rebound', sp:4, skills:{comet:4}});
  const h = G.p = g.loadSave();
  g.loadMap('town', 300);
  assert(g.learn('comet')); g.save();
  assert.deepStrictEqual([g.loadSave().path, g.loadSave().trait, g.loadSave().skills.comet], ['assassin','rebound',5]);
  assert(g.advance('marksman') && g.chooseTrait('pierce'));
  const fresh = G.p = g.newPlayer('ranger');
  const cost = Array.from({length:29}, (_,i) => g.xpNeed(i+1)).reduce((a,b) => a+b);
  assert.strictEqual(cost, 27840);
  g.gainXp(fresh, cost);
  assert(g.advance() && !g.chooseTrait('split'));
  assert.strictEqual(fresh.sp,29);
  assert(!g.invest('power') && !g.invest('toString'));
  assert(g.invest('crit') && !g.invest('power') && g.invest('crit') && g.invest('power'));
  assert.strictEqual(fresh.crit,9);
  assert(g.learn('rain') && g.setForm(2));
  g.loadMap('meadow', 400); G.mons = [];
  assert(!g.refundBuild() && !g.setForm(1));
  tap('KeyX'); assert.strictEqual(G.shots[0].pierce,5);
  step(1); tap('KeyC'); assert.strictEqual(G.shots.length,3);
  assert(G.shots.every(s => s.pierce === 3 && s.mult === 1.1));
  const back = G.p = g.loadSave();
  assert.deepStrictEqual([back.talents.crit,back.talents.power,back.sp,back.form],[2,1,25,2]);
  g.loadMap('town',300); assert(g.refundBuild()); g.save();
  assert.deepStrictEqual([back.sp,back.skills.volley,back.skills.comet,back.skills.rain,back.crit],[29,1,1,0,5]);
  assert(g.loadSave().sp === 29 && g.loadSave().talents.crit === 0);
  g.gainXp(back, 1e7);
  assert(back.sp === 59 && back.lvl === 60 && back.xp === 0 && g.mastery(back));
  g.loadMap('meadow', 400); G.mons = [];
  tap('KeyB'); step(0.34); assert(G.shots.filter(s=>s.k === 'comet').length === 2);
}

// Attribute, skill and collection budgets are independent. Applied bonuses survive a reload.
{
  const h = runner(); h.lvl = 30; h.sp = 29; g.calcStats(h);
  assert.strictEqual(g.pointsLeft(h),29);
  const before = [h.atk,h.maxHp,h.maxMp,h.crit,h.spd];
  for (const id in g.ATTRS) assert(g.train(id,5));
  assert(!g.train('luck',5) && !g.train('__proto__',1) && !g.train('might',-1));
  assert.deepStrictEqual([g.pointsLeft(h),h.sp],[4,29]);
  assert.deepStrictEqual([h.atk,h.maxHp,h.maxMp,h.crit],[before[0]+5,before[1]+40,before[2]+25,before[3]+5]);
  assert(h.spd > before[4]);
  assert(!g.chooseFork('C',0,'swift') && !g.chooseFork('C',1,'arc'));
  while (h.skills.cleave < 6) assert(g.learn('cleave'));
  assert(!g.chooseFork('C',1,'arc'));
  assert(g.chooseFork('C',0,'swift') && g.chooseFork('C',1,'arc'));
  assert(!g.chooseFork('C',1,'swift') && g.chooseFork('C',1,'flow'));
  const sk = g.CLASSES.knight.skills[0];
  assert.deepStrictEqual([h.sp,g.skillCost(h,sk),g.skillCooldown(h,sk)],[22,3,0.8]);
  const loaded = g.loadSave();
  assert.deepStrictEqual([loaded.sp,loaded.attrs,loaded.forks],[22,h.attrs,h.forks]);
  g.loadMap('wood',500); G.mons = [];
  assert(!g.refundAttrs() && !g.refundBuild() && !g.chooseFork('C',0,'force'));
  assert(!g.socketCard('thorn') && !g.socketCard('constructor'));
  for (let i=0;i<8;i++) g.hitMon(g.spawnMon('thorn',570,570),1000);
  assert(h.defeats.thorn === 8 && g.socketCard('thorn'));
  const boosted = h.atk;
  assert.strictEqual(g.loadSave().cards.weapon,'thorn');
  h.bag.push({s:'weapon',t:2,r:1}); assert(g.equip(0) && h.cards.weapon === 'thorn');
  assert(g.socketCard('thorn') && !h.cards.weapon && h.atk > boosted);
  h.defeats.owl=8; assert(!g.socketCard('owl'),'slot must have an item');
  g.loadMap('town',300);
  assert(g.refundBuild() && g.pointsLeft(h) === 4 && h.forks.C.length === 0);
  assert(g.refundAttrs() && g.pointsLeft(h) === 29 && h.defeats.thorn === 8);
  store[g.SAVE_KEY]=JSON.stringify({cls:'knight',lvl:4,legacy:false,adv:true,sp:99,attrs:{might:99,luck:99},
    talents:{air:8,heart:8},forks:{C:['force','arc']},cards:{weapon:'ram'},defeats:{fox:99},look:'ember',wardrobe:['ember']});
  const bad = g.loadSave();
  assert.deepStrictEqual([bad.attrs.might,bad.attrs.luck,bad.sp,bad.talents.air,bad.forks.C.length,bad.look],[3,0,3,0,0,null]);
  assert(!bad.cards.weapon && !bad.adv && bad.defeats.fox === 8);
}

// Hunt goals, temporary return portals, both stages of the last contract and guaranteed boss rewards.
for (const [i,spec] of g.HUNTS.entries()) {
  const h = runner(); h.lvl = spec.level - 1;
  assert(!g.startHunt(i)); h.lvl++; g.calcStats(h);
  assert(g.startHunt(i) && G.mapId === spec.field && !g.enterArena());
  assert(G.mons.every(m=>m.d.lvl === spec.level));
  const targets = G.mons.filter(m => !spec.elite || m.d.elite).slice(0,spec.goal);
  assert.strictEqual(targets.length,spec.goal);
  for (const m of targets) g.hitMon(m,1000);
  const hunt = G.hunt;
  tap('KeyT'); assert(G.map.hub && !G.hunt && !g.enterArena());
  tap('KeyT'); assert.strictEqual(G.hunt, hunt);
  for (const type of spec.bosses) {
    assert(g.enterArena() && !g.enterArena());
    const b = G.mons.find(m=>m.type === type);
    assert(b.d.lvl === spec.level);
    g.hitMon(b,10000); g.hitMon(b,10000);
    assert.strictEqual(b.hp,b.seal.floor,'cannot ignore the shield');
    b.seal.phase = 'open'; g.hitMon(b,10000);
    const item = G.drops.find(d=>d.k === 'gear').it;
    assert(item.stars === i+1 && item.r >= 2 && g.itemLevel(item) === spec.level);
    h.bag.push(item); g.save();
    assert.deepStrictEqual(g.loadSave().bag.at(-1),item);
  }
  assert(hunt.done && !g.enterArena());
  assert.strictEqual(h.crystals+h.horns,spec.bosses.length);
  g.loadMap(spec.field,130); assert(!G.hunt && G.mons[0].d.lvl < 30);
}

// The shop never sells Epic gear. Outfits persist separately from equipped armor and the bag.
{
  const h = runner(); h.lvl = 60; h.coins = 80000; h.crystals = h.horns = 10;
  assert(!g.buyLook('ember') && !g.wearLook('ember'));
  g.loadMap('bell', 336);
  assert(!g.buyLook('toString'));
  const before = JSON.stringify(h.eq);
  for (const it of g.MARKET) {
    h.lvl = it.lvl - 1; assert(!g.buyLook(it.id)); h.lvl++;
    const coins = h.coins, crystals = h.crystals, horns = h.horns;
    h.coins = it.coins-1; assert(!g.buyLook(it.id)); h.coins = coins;
    h.crystals = h.horns = 0; assert(!g.buyLook(it.id)); h.crystals = crystals; h.horns = horns;
    assert(g.buyLook(it.id) && !g.buyLook(it.id));
    assert.deepStrictEqual([h.coins,h.crystals,h.horns],[coins-it.coins,crystals-it.crystals,horns-it.horns]);
    assert.strictEqual(g.visibleArmor(g.loadSave()),it.look);
    assert.strictEqual(JSON.stringify(h.eq),before); assert.strictEqual(h.bag.length,0);
  }
  g.loadMap('wood',300);
  assert(g.wearLook(null) && g.visibleArmor(h) === 0 && g.wearLook('ember'));
  const loaded = g.loadSave();
  assert.strictEqual(loaded.look,'ember'); assert.strictEqual(loaded.wardrobe.length,3);
}


// A star strikes twice, a mark can be spent once, and a successful parry resets V.
{
  const {h, first} = exercise('assassin',null,'V');
  first.stun = 4; step(0.25); const out = first.hp;
  assert(first.markUntil > G.t && out < 3000);
  step(1); assert(first.hp < out && !G.shots.length);
  g.cast(g.CLASSES.ranger.skills[0]); assert.strictEqual(first.markUntil,0);
  const pal = exercise('paladin',null,'C').h; pal.cdT.slam = 3;
  g.hurtPlayer(100,1); assert(pal.radiant && !pal.cdT.slam);
  pal.skills.slam = 1; g.cast(g.CLASSES.knight.skills[2]); assert(!pal.radiant);
  const lord = exercise('lord',null,'C').h;
  G.mons = []; keys.ArrowRight = true; step(1.65); release();
  assert.strictEqual(lord.momentum,1);
  g.cast(g.CLASSES.knight.skills[0]); assert(!lord.momentum && G.pending.length);
}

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

for (const [id, spec] of Object.entries(g.PATHS)) {
  for (const it of g.MARKET) for (const [state,frame] of [['idle',0],['run',5],['cast',4],['jump',1]]) {
    withinBounds(g.hero(spec.cls,state,frame,5,id,it.look));
  }
  const sprite = g.hero(spec.cls, 'idle', 0, 3, id, 3);
  assert.notStrictEqual(fingerprint(sprite), fingerprint(g.hero(spec.cls, 'idle', 0, 3, false, 3)));
  for (const [state,n] of Object.entries({ idle: 8, run: 8, jump: 4, atk: 6, cast: 6, climb: 2, hurt: 1 })) {
    for (let f = 0; f < n; f++) withinBounds(g.hero(spec.cls, state, f, 5, id, 5));
  }
}
for (let f = 1; f <= 8; f++) withinBounds(g.actors.spiritDeer(f));
console.log('ok');
