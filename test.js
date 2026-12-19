'use strict';
// Headless self-check: node test.js
const assert = require('node:assert');
const fs = require('node:fs');

const store = {};
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } });
// The game files are classic browser scripts sharing one scope, so load them the same way here.
const src = ['data.js', 'gear.js', 'game.js', 'services.js', 'paths.js', 'encounters.js', 'builds.js', 'elements.js', 'story.js', 'quests.js', 'combat.js', 'audio.js', 'px.js', 'dungeons/art.js', 'dungeons/scenes.js', 'heroes.js', 'sprites.js', 'scene.js', 'towns.js', 'effects.js', 'monsters.js', 'coast.js', 'kelpwood.js', 'wrecks.js', 'combatart.js', 'elementart.js', 'draw.js', 'opening.js', 'preload.js', 'account.js', 'ui.js'].map(f => fs.readFileSync(`${__dirname}/${f}`, 'utf8')).join('\n');
const g = new Function(`${src}
  return { plates, setStage, showPose, setOpened: v => { opened = v; }, nightness, DAY, SIGHT, RITES, heroName, viewX, setW: v => { W = v; }, performHuntRitual, huntReadyForRitual, huntRitualOpen, dungeonUnsealed, unsealDungeon, attack, tw, SPOT, FLOW, PLUNGE, BLOOMS, BLOOM, CHAMPS, CHAMP, POISE, SIGN, SIGNATURES, SIGNART, NEUTRAL, spotOf, inSpot, flowRank, gainFlow, plunge, dropBloom, bloomOn, nextBloom, crown, press, stagger, neutral, signature, G, DIVER, PEAL, DEEP, deepKey, BOSS_ADDS, bossPhase, spawnBossAdds, keys, pressed, EVADE, safe, startRun, huntGoal, PARTY, COMPANIONS, partyIds, toggleCompanion, partyBonus, FAMILIARS, familiarUnlocked, setFamiliar, RUN, SHARDS, TWINS, DRAGON, SET_FX, heavy, SLOTS, SETS, RARITY, BAG_MAX, setCount, setFull, scrapOf, salvage, salvageYield, salvageBulk, attuneCost, attuneGear, craftExclusive, canCraftExclusive, CRAFT_RECIPES, GEAR_CATALOG, GEAR_SOURCES, GEAR_PASSIVES, AFFIXES, makeGear, gearMeta, gearSource, gearName, gearPassive, gearAffixSum, hasGearPassive, rollWorldGear, rollBossGear, rollDungeonGear, rollChestGear, recordCodex, codexProgress, refine, refineCost, craft, craftCost, MAX_LVL, TRAIT_LVL, TALENTS, HUNTS, ATTRS, train, pointsLeft, refundAttrs, chooseFork, skillCost, skillCooldown, socketCard, MARKET, buyPiece, wearPiece, wearNothing, ownsPiece, piecePrice, RELICS, visibleArmor, itemLevel, mastery, invest, refundBuild, setForm, ELEMENTS, ELEMENT_IDS, ELEM, ART, ART_LVL, matchup, beatenBy, gearElement, attackElement, guardElement, hitElement, elementFactor, elementGuard, skillElement, strikeElement, withElement, infuseCost, infuseGear, collect, applyPoison, hitMon, startHunt, enterArena, PATHS, chooseTrait, travel, cast, CLASSES, MAPS, MON, RUSH, monSprite, QUESTS, GROUND, SAVE_KEY, DIFF, sprite, fill, E, hero, heroOf, actors, gearArt, selectOutfit, SPR, GEAR, mon, BAG_MAX, ADV_LVL, ELITE, TUNES, MAP_TUNE, AMBIENT, THEMES, music, setAC: a => { AC = a; }, advance, canAdvance, className, update, draw, advanceFrame, clearInput, newPlayer, calcStats, loadMap, settle, spawnMon, gainXp, xpNeed, learn, equip,
    DECK, TIDE, tideAt, GUST, gustAge, FLAGS, FOLK, ZONES, SCENES, WALK, VOICE, FONT, CARDS, TONIC_CD, WILD, wildStats, arrival, viewY, seenBefore, usePotion, skillPower, backBonus, turnTime, sceneFor, shown, flag, portalLock, storyGoal, storyStep, REGIONS, atlasLayout, atlasNote, paintAtlas, routeTo, regionOf, FERRY_LVL, NORTH_LVL, flooded,
    itemArt, portalArt, workerSource: [makePaintKit, makeHeroes, makeBellroot, makeActors, makeScene, makeTowns, paintWorker].join('\\n'), ITEMS,
    BAG_UP, VAULT, WHEEL, bagMax, vaultMax, vaultKey, loadVault, storeGear, takeGear, moveCoins, growVault, growBag, spinWheel, atForge, towns, PXS,
    buy, buyGear, sellGear, sellMats, hurtPlayer, questAccept, questOpen, questOn, questDone, questStep, questScene, questAnswer, questClear, questAct, questPay, killMon, questTick, questFinish, questNotes, goalOf, guide, wayTo, nextSpot, tracked, growKeepsakes, PEOPLE, QUEST_IDS, gearStat, save, loadSave, DUNGEONS, roomFoes, STAR_LVL, BRACE, GATHER, ABILITY, FINISH, INTERRUPT, WEAPON_SPEED, weaponAspd, PORTAL_TTL, PORTAL_COMBAT_CD, setCtx: c => { ctx = c; } };`)();
const { G, keys, pressed, GROUND } = g;

Math.random = () => 0.5; // deterministic rolls: no crit, coin drops, no rare drops
// canvas stand-in: every property and call returns itself, so the draw code really runs
const stub = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : stub, apply: () => stub, set: () => true });
g.setCtx(stub);
G.paused = false;
const tactics = { spot: g.SPOT.bonus, flow: g.FLOW.bonus.slice(), first: g.SIGN.first, deep: g.SIGN.deep }; // the place of the hero and the flow change every number, and a signature pauses a rite: the checks before 'Combat depth' measure one rule at a time
g.SPOT.bonus = 0; g.FLOW.bonus.fill(0); g.SIGN.first = g.SIGN.deep = Infinity; const gates = g.SIGN.gate.splice(0, 2, 0, 0);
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
  keys.ArrowUp = held; pressed.ArrowUp = true;
  let high = 0;
  for (let i = 0; i < fps; i++) { frame(1 / fps); high = Math.max(high, GROUND - p.y); }
  assert(p.ground && p.y === GROUND, 'no repeated jump while holding ArrowUp');
  return high;
}
for (const fps of [30, 60, 90, 120, 144]) {
  const full = jumpHeight(fps, true), tap = jumpHeight(fps, false);
  assert(Math.abs(full - 108.5) < 0.25 && Math.abs(tap - 47.8) < 0.25, 'consistent jump heights at ' + fps + ' Hz');
  const p = runner('town', 335);
  keys.ArrowRight = keys.ArrowUp = pressed.ArrowUp = true;
  for (let i = 0; i < Math.ceil(fps * 0.55); i++) frame(1 / fps);
  assert(p.ground && p.y === 345, 'reaches the first platform at ' + fps + ' Hz');
  keys.ArrowRight = false;
  for (let i = 0; i < Math.ceil(fps * 0.06); i++) frame(1 / fps);
  assert.strictEqual(p.vx, 0, 'stops promptly');
}
{
  const p = runner();
  pressed.ArrowUp = true; frame(1 / 60);
  keys.ArrowUp = pressed.ArrowUp = true; frame(1 / 60);
  assert(p.vy > -415 && p.grace <= 0, 'releasing a short jump never grants a second jump');
}
for (const delay of [0.05, 0.14]) {
  const p = runner('town', 585, 345);
  p.vx = p.spd; keys.ArrowRight = true;
  frame(1 / 120); assert(!p.ground);
  for (let i = 0; i < Math.round(delay * 120); i++) frame(1 / 120);
  keys.ArrowUp = pressed.ArrowUp = true; frame(1 / 60);
  assert.strictEqual(p.vy < 0, delay < 0.09, 'ledge grace expires');
  if (p.vy < 0) { pressed.ArrowUp = true; const vy = p.vy; frame(1 / 60); assert(p.vy > vy, 'cannot jump twice'); }
}
for (const gap of [18, 95]) {
  const p = runner();
  p.y -= gap; p.vy = 300; p.ground = false;
  pressed.ArrowUp = true;
  for (let i = 0; i < 13; i++) frame(1 / 60);
  assert.strictEqual(!p.ground, gap === 18, 'an early jump tap is queued only briefly');
}
{
  const p = runner('meadow', 1860, 130);
  keys.ArrowDown = pressed.ArrowDown = keys.ArrowLeft = true; frame(1 / 60); keys.ArrowLeft = false;
  for (let i = 0; i < 25; i++) frame(1 / 60);
  assert(p.ground && p.y === 260 && !p.rope, 'dropping by a rope reaches the next platform');
  keys.ArrowDown = false; keys.ArrowUp = pressed.ArrowUp = true;
  for (let i = 0; i < 12; i++) frame(1 / 60);
  assert(p.rope);
  keys.ArrowRight = true; frame(1 / 30);
  assert(!p.rope && p.vy < 0, 'holding Up after jumping off does not reattach');
  g.loadMap('town', 300);
  assert(p.ground && !p.rope && !p.jumpBuffer && !p.grace);
}
{
  const p = runner();
  keys.Space = true; p.atkT = 0.055; pressed.KeyC = true;
  frame(1 / 30); frame(1 / 30);
  assert(p.motion === 'cast' && p.cdT.cleave > 0, 'a skill tap near cooldown wins over held attack');
  pressed.ArrowUp = true; keys.ArrowLeft = true; g.clearInput(); frame(1 / 60);
  assert(p.ground && p.vx === 0, 'focus loss discards keys and pending taps');
}

// A double tap of an arrow dashes, even before a hero chooses a path.
{
  const p = runner('town', 75);
  keys.Space = pressed.Space = true; frame(1/60);
  assert(p.ground && !p.rope && p.atkT > 0, 'Space attacks and never moves the hero');
  keys.Space = false;
  keys.ArrowUp = pressed.ArrowUp = true; frame(1/60);
  assert(!p.ground && G.mapId === 'town', 'jumping at a gate never enters it');
  g.loadMap('watch', 3380, -80); G.mons = []; release();
  tap('ArrowDown'); step(.69);
  assert(p.ground && p.y === 260, 'a short Down tap crosses a floating platform');
  g.loadMap('meadow', 1860, 130); G.mons = [];
  keys.ArrowDown = pressed.ArrowDown = true; step(.12);
  assert(p.rope && p.y > 130, 'Down descends a rope from its top');
  keys.ArrowRight = true; frame(1/60);
  assert(!p.rope && p.vx > 0 && p.vy < 0, 'a sideways leap leaves the rope');
}
for (const fps of [30,60,90,120,144]) {
  const p = runner('town', 660);
  pressed.ArrowRight = true; frame(1/fps);
  assert(!p.evadeT && p.x === 660, 'one tap never dashes');
  pressed.ArrowRight = true;
  for(let i=0; i<Math.ceil(.3*fps); i++) frame(1/fps);
  assert(Math.abs(p.x-660-g.EVADE.distance) < 1e-6 && p.ground, 'dash distance at '+fps+' Hz');
  keys.ArrowRight = true; step(.5); release();
  assert(p.x < 772 + p.spd * .51, 'holding the arrow walks and never repeats the dash');
}
{
  const p = runner('town', 660);
  tap('ArrowRight'); step(.3); tap('ArrowRight');
  assert(!p.evadeT, 'two slow taps are two steps');
  tap('ArrowLeft');
  assert(!p.evadeT, 'a tap each way is a turn');
  tap('ArrowLeft');
  assert(p.evadeT > 0 && p.face === -1 && g.safe(p), 'the second tap sets the direction');
  step(.17); const x = p.x; dash(-1); step(.17);
  assert(Math.abs(x - p.x - g.EVADE.distance) < 1e-6 && p.linkT > 0, 'a second dash needs no wait');
}
{
  const p = runner('town', 660);
  keys.ArrowUp = pressed.ArrowUp = true; step(.1);
  dash(1); step(.2);
  const t = .3 + 1/60;
  assert(!p.ground && p.airDash && Math.abs(p.y - (GROUND - 625*t + 900*t*t)) < .01, 'a dash preserves the jump arc');
  dash(1);
  assert(!p.evadeT, 'one air dash per jump');
  step(.45); release(); assert(p.ground && !p.airDash);
  p.x = 30; dash(-1); step(.17);
  assert.strictEqual(p.x,20,'dash stops at the world edge');
  step(1.3); dash(1); g.loadMap('town',660);
  assert(!p.evadeT && !p.linkT, 'travel clears movement and the bonus');
  dash(1); step(.03); keys.ArrowUp = pressed.ArrowUp = true; step(.05);
  assert(!p.ground && p.evadeT > 0, 'a jump starts inside a ground dash');
  release(); step(.8);
  assert(p.ground && p.x > 660 + g.EVADE.distance - 1, 'the dash jump keeps the full dash');
}
{
  const p = runner('town',600);
  const m = g.spawnMon('beetle',650,650,GROUND), hp=m.hp;
  m.rushT=9; dash(1); step(.16);
  assert(p.x > m.x && p.hp === p.maxHp && m.hp === hp, 'a dodge crosses a foe without dealing or taking damage');
  assert(!g.safe(p), 'the invulnerable window ends promptly');
  const other = runner('town',600);
  const foe = g.spawnMon('beetle',709,709,GROUND);
  foe.rushT=9;
  dash(1); step(.14);
  assert(other.evadeT > 0 && g.safe(other) && other.hurtN === 0, 'contact near the end of the dodge stays safe');
  step(.04);
  assert(!other.evadeT && other.hurtN === 1, 'finishing inside a foe exposes the hero again');
  const third = runner('town',480);
  dash(1); step(.17);
  const wall = g.spawnMon('beetle',650,650,GROUND);
  wall.rushT=9; dash(1); step(.1);
  assert(g.safe(third) && third.hurtN === 0, 'a second dash protects as well');
}
{
  const p = runner('town',600);
  p.lvl=30; g.advance('paladin'); dash(1); step(.2);
  assert(p.guardT <= 0 && p.dash <= 0, 'a dash never grants the Paladin charge guard');
}
{
  const p = runner('town', 590);
  g.hurtPlayer(12, -1);
  const hp = p.hp;
  assert(p.vx < 0 && hp < p.maxHp);
  dash(1);
  assert(p.evadeT > 0 && p.vx > 0 && p.vy < 0, 'dash out of knockback without cancelling the vertical arc');
  step(.2);
  assert(p.hurtN === 1 && p.hp < p.maxHp && p.hurtT < .8, 'recovery preserves the hit');
}
// The fourth power lives in slot D of saves and forks. Its key is X.
for (const cls of Object.keys(g.CLASSES)) {
  const sk = g.CLASSES[cls].skills.find(s => s.key==='D');
  const p = G.p = g.newPlayer(cls);
  g.clearInput(); g.loadMap('town',620);
  p.lvl = 14; p.sp = 13; g.calcStats(p); tap('KeyX');
  assert(!p.skills[sk.id] && p.cdT[sk.id]<=0, 'X is gated by level');
  tap('KeyD');
  assert(p.atkT <= 0, 'D does nothing');
  g.gainXp(p, g.xpNeed(14));
  assert(p.skills[sk.id]===1 && p.sp===14, 'free X power at 15');
  g.save();
  const old=JSON.parse(store[g.SAVE_KEY]); delete old.skills[sk.id]; delete old.forks.D;
  store[g.SAVE_KEY]=JSON.stringify(old);
  const restored=g.loadSave();
  assert(restored.skills[sk.id]===1 && restored.sp===14 && !restored.forks.D.length, 'a save from before the fourth power retains its points');
  while(p.skills[sk.id]<6) assert(g.learn(sk.id));
  assert(g.chooseFork('D',0,'force') && g.chooseFork('D',1,'reset'));
  g.save(); assert.deepStrictEqual(g.loadSave().forks.D,['force','reset']);
  tap('ArrowRight'); pressed.ArrowRight = pressed.KeyX = true; step(.2);
  assert(p.motion==='finisher' && p.cdT[sk.id]>0, 'X queues inside a dash');
  release(); step(1.2); p.cdT[sk.id] = 0; p.mp = p.maxMp;
  keys.ArrowUp = pressed.ArrowUp = true; step(.1); dash(1); step(.03);
  assert(!p.ground && p.airDash, 'the jump spends its air dash');
  pressed.KeyX = true; step(.25);
  assert(!p.ground && !p.airDash && p.cdT[sk.id] > 0, 'Footwork returns the air dash on cast');
  release(); step(1);
  assert(g.refundBuild() && p.skills[sk.id]===1 && !p.forks.D.length && p.sp===14, 'the X power refunds only purchased ranks');
  const hit = linked => {
    const p=G.p=g.newPlayer(cls); p.lvl=15; g.calcStats(p); p.mp=p.maxMp;
    g.loadMap('town',linked ? 588 : 700);
    if(linked) { dash(1); step(.21); }
    const m=g.spawnMon('crag',747,747,GROUND); m.face=-1; m.hp=5000;
    tap('KeyX'); step(.1); g.draw();
    if(cls==='mage') assert(m.stun>1 && m.ice>1,'Frost Seal freezes normal targets');
    if(cls==='ranger') assert(G.shots.filter(s=>s.k==='wind').length===2,'wind blades fly both ways');
    const mp=p.mp; tap('KeyX'); assert(p.mp>=mp,'no second cast during cooldown');
    return 5000-m.hp;
  };
  const base=hit(false), boosted=hit(true);
  assert(base>0 && Math.abs(boosted-base*1.5)<=1, cls+' dodge bonus');
  const h=G.p=g.newPlayer(cls); g.loadMap('town',640);
  tap('Space'); step(g.CLASSES[cls].cd+.06); tap('Space');
  assert.strictEqual(h.motion,'follow', 'tapped attacks alternate poses'); release();
  h.lvl=15; g.calcStats(h); h.mp=h.maxMp; h.atkT=h.chainT=0; // a fresh chain: a finisher recovers longer and would outlast this window
  dash(1); tap('Space'); step(.17); tap('KeyX'); step(.62); release();
  assert(h.motion==='finisher' && h.cdT[sk.id]>0 && h.linkT<=0, 'X takes priority over a queued attack after a dodge');
}
{
  const p = G.p = g.newPlayer('mage');
  g.loadMap('town', 580);
  p.lvl = 15; p.form = 2; g.calcStats(p); p.mp = p.maxMp;
  dash(1); step(.2); tap('Space'); step(.4); tap('KeyX'); step(.58);
  assert(G.fx.some(o => o.k === 'link'), 'a timely X keeps its bonus through a heavy attack');
  step(1.5); p.cdT.frostseal = 0;
  dash(1); step(.8); tap('KeyX');
  assert(p.cdT.frostseal > 0 && !G.fx.some(o => o.k === 'link'), 'late X still casts without the bonus');
}

// map data is consistent: portals lead somewhere, ropes join two surfaces, quests name real things
for (const [id, m] of Object.entries(g.MAPS)) {
  assert(m.w >= 3 * 960 && m.plats.length >= 4, id + ' has room for a full route');
  for (const [x,y,w] of m.plats) assert(x >= 0 && w > 0 && x+w <= m.w, id+' platform bounds '+[x,y,w]);
  for (const q of [...m.portals, ...(m.sinks || [])]) {
    const dest = g.MAPS[q.to];
    assert(q.tx >= 20 && q.tx <= dest.w - 20 && (!q.ty || dest.plats.some(([x,y,w]) => y === q.ty && q.tx > x && q.tx < x+w)), id+' arrival in '+q.to);
  }
  const surfaces = x => [GROUND, ...m.plats.filter(q => x > q[0] && x < q[0] + q[2]).map(q => q[1])];
  for (const q of m.portals) { assert(g.MAPS[q.to], `${id}: portal target`); assert(surfaces(q.x).includes(q.y || GROUND), `${id}: portal stands on a surface`); }
  for (const [x, top, bot] of m.ropes) assert(surfaces(x).includes(top) && surfaces(x).includes(bot), `${id}: rope joins two surfaces`);
  for (const [type, , x0, x1, , at] of [...m.spawns, ...(m.waves || []).flat()]) {
    assert(g.MON[type], `${id}: spawn type`);
    assert(at === undefined ? !m.top : g.MON[type].fly || at === GROUND || m.plats.some(q => q[1] === at && x0 > q[0] && x1 < q[0] + q[2]), `${id}: ${type} stands on a surface`);
  }
  for (const c of m.chests || []) assert(surfaces(c.x).includes(c.y) && m.ropes.every(r => Math.abs(r[0] - c.x) > 40), `${id}: chest on a surface, clear of ropes`);
}
// quests: every step names a real resident, foe, spot or door, the HUD can print it, and the pay exists
for (const [id, q] of Object.entries(g.QUESTS)) {
  const onMap = (npc, map) => g.MAPS[map]?.npcs?.some(n => n.id === npc), print = s => assert([...s].every(c => c === ' ' || g.FONT[c]), `${id}: the canvas font can print "${s}"`);
  assert(g.PEOPLE[q.giver] && (!q.after || g.QUESTS[q.after]) && q.lvl < g.MAX_LVL && q.steps.length >= 4 && q.why && q.truth, `quest ${id}`);
  assert(g.GEAR_CATALOG[q.gear]?.src === 'quest' && q.r >= 3 && Object.keys(q.items).every(k => g.ITEMS[k]), `${id}: pays with a keepsake and real materials`);
  for (const [who] of [...q.pitch, ...q.steps.flatMap(s => [...(s.lines || []), ...(s.tale || [])])]) assert(!who || g.VOICE[who], `${id}: ${who} has a voice`);
  print(q.name); assert(q.steps.at(-1).ask && q.steps.slice(0, -1).every(s => !s.ask), `${id}: ends on its question`);
  for (const s of q.steps) {
    const map = s.map || s.foe.map, m = g.MAPS[map], stands = (x, y) => y === GROUND || m.plats.some(p => p[1] === y && x >= p[0] && x <= p[0] + p[2]);
    assert(s.goal && s.hint && m, `${id}: ${s.goal}`); print(s.goal + ' 10/10');
    if (s.talk) assert((g.PEOPLE[s.talk] || s.talk === 'count') && onMap(s.talk, map), `${id}: ${s.talk} lives on ${map}`);
    else if (s.find) assert(s.spots.every(([x, y]) => stands(x, y)) && s.spots.length < 30, `${id}: every ${s.find} stands on a surface`);
    else if (s.foe) { const [a, b, y] = s.foe.at; print(s.foe.name); assert(g.MON[s.foe.mon] && b > a && [a, b].every(x => g.MON[s.foe.mon].fly || stands(x, y)), `${id}: ${s.foe.name} stands on a surface`); for (const [t] of s.foe.with || []) assert(g.MON[t]); }
    else if (s.clear) assert(g.DUNGEONS[s.clear] && m.portals.some(o => o.dungeon === s.clear), `${id}: ${s.clear} has a door on ${map}`);
    else assert(s.n > 0 && (s.act === 'interrupt' || s.kill === null || [...m.spawns].some(o => o[0] === s.kill)), `${id}: ${s.goal} can be done on ${map}`);
    if (s.ask) assert(s.ask[2][s.ask[1]] && s.ask[2].length === 3 && s.ask[3], `${id}: the question has an answer`);
  }
}

// music: every map has a tune and an ambience, tunes are well formed, and the scheduler runs against a stand-in audio clock
for (const [id, T] of Object.entries(g.TUNES)) {
  const mel = T.mel.split(/[ |]+/);
  assert.strictEqual(mel.length, T.chords.length * 8, `${id}: 8 steps per bar`); assert(mel.every(k => k === '-' || k === '.' || /^\d+$/.test(k)) && /^\d+$/.test(mel[0]), `${id}: melody tokens`);
}
for (const [id, m] of Object.entries(g.MAPS)) assert(g.TUNES[g.MAP_TUNE[id] || m.tune] && g.AMBIENT[m.theme], `${id}: tune and ambience`);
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
  keys.Space = keys.KeyC = keys.KeyV = keys.ArrowRight = true; pressed.ArrowUp = true;
  step(3); g.draw(); release();
  keys.KeyB = true; for (let i = 0; i < 50; i++) { step(1 / 60); g.draw(); } release(); // the advanced skill, drawn on every frame
}

// combat, loot and experience
let p = G.p = g.newPlayer('knight');
g.loadMap('meadow', 870);
G.mons.length = 0;
const m = g.spawnMon('puff', 900, 900, GROUND);
for (let i = 0; i < 4 && !m.dead; i++) { tap('Space'); step(0.6); } release();
assert(m.dead, 'two sword hits kill a Bumblepuff');
assert.strictEqual(p.xp, 6);
const coin = G.drops.find(d => d.k === 'coin');
assert(coin, 'a coin dropped');
G.mons.length = 0; p.x = coin.x + 40; p.y = coin.fy; p.vy = 0; step(1);
assert.strictEqual(p.coins, 0, 'loot out of reach stays on the ground');
keys.KeyZ = true; step(0.2); release();
assert.strictEqual(p.coins, 0, 'Z no longer reaches for loot: it is the class key');
p.x = coin.x + 10; step(0.2);
assert.strictEqual(p.coins, 4, 'walking over loot picks it up');
// walking over landed loot picks it up; a full bag leaves gear on the ground
G.drops.push({ k: 'item', id: 'fuzz', x: p.x, y: GROUND, vx: 0, vy: 0, fy: GROUND, t: 30 }, { k: 'gear', it: { s: 'hat', t: 0, r: 0 }, x: p.x, y: GROUND, vx: 0, vy: 0, fy: GROUND, t: 30 });
const fuzz0 = p.inv.fuzz, bag0 = p.bag.length + (p.eq.hat ? 1 : 0); step(0.5);
assert.strictEqual(p.inv.fuzz, fuzz0 + 1, 'an item is picked up by walking over it'); assert.strictEqual(p.bag.length + (p.eq.hat ? 1 : 0), bag0 + 1, 'gear too');
const spare = { s: 'hat', t: 0, r: 0 }; while (p.bag.length < g.BAG_MAX) p.bag.push(spare);
G.drops.push({ k: 'gear', it: { s: 'hat', t: 0, r: 0 }, x: p.x, y: GROUND, vx: 0, vy: 0, fy: GROUND, t: 30 }); step(0.5);
assert(G.drops.some(d => d.k === 'gear' && !d.got), 'a full bag leaves gear on the ground'); p.bag = p.bag.filter(it => it !== spare); G.drops.length = 0;

// ropes: climb from the 260 platform to the 130 ledge, then stand on it
p.x = 1860; p.y = 260; p.vy = 0; p.hurtT = 0;
keys.ArrowUp = pressed.ArrowUp = true; step(1.5); release(); step(0.2);
assert.strictEqual(p.y, 130, 'climbed the rope'); assert(p.ground && !p.rope);

// the chest on that ledge opens once
G.mons.length = 0; p.x = 1950; p.y = 130; p.vy = 0; p.coins = 0;
pressed.KeyE = true; step(0.1); pressed.KeyE = true; step(0.1);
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
{ p.coins = NaN; const bag = p.bag.length; assert.strictEqual(g.buy('hp'), false); assert.strictEqual(g.buyGear('weapon'), false, 'a purse that is not a number buys nothing'); assert.strictEqual(p.bag.length, bag); p.coins = 0; }
const atk = p.atk; p.coins = 80; assert.strictEqual(g.buyGear('weapon'), true);
assert.deepStrictEqual([p.coins, p.eq.weapon.t, p.bag.length], [0, 1, 1], 'better weapon is equipped, old one goes to the bag'); assert(p.atk > atk);
assert.strictEqual(g.sellGear(0), true); assert.strictEqual(p.bag.length, 0); assert(p.coins > 0);
p.bag.push({ s: 'armor', t: 5, r: 3 }); assert.strictEqual(g.equip(0), false, 'tier 5 gear needs level 26');

// quests: a blow must land the way the step asks, and only then does it count
{
  const oldMap = G.mapId, hold = { ...p }; p.quests = {}; p.track = null;
  assert(g.questOpen(p, 'mira1') && !g.questOpen(p, 'mira2') && !g.questAccept('nope') && !g.questAccept('constructor'), 'only an open quest can start');
  assert(g.questScene('elder', 'town').offer === 'mira1' && g.questAccept('mira1') && !g.questAccept('mira1') && g.tracked(p) === 'mira1');
  g.questScene('clover', 'meadow').then(); assert(g.questStep(p, 'mira1').kill === 'puff' && g.questNotes(p, 'mira1').length === 0);
  g.loadMap('meadow', 880); G.mons.length = 0;
  const puff = () => { const m = g.spawnMon('puff', 900, 900, GROUND); m.face = -1; m.hp = 1; return m; };
  g.hitMon(puff(), 99); assert.strictEqual(p.quests.mira1.n, 0, 'a plain blow does not count');
  const tough = puff(); tough.hp = 1e4; tough.stun = 99; p.x = 870; p.y = GROUND; p.face = 1; p.ground = true; const strike = () => { if (p.atkT <= 0) pressed.Space = true; frame(1 / 60); };
  for (let i = 0; i < 400 && p.motion !== 'follow'; i++) strike(); tough.hp = 1; // the next strike is the third
  for (let i = 0; i < 90 && !tough.dead; i++) strike(); release();
  assert(tough.dead && p.quests.mira1.n === 1, 'a real third strike counts');
  p.quests.mira1 = { step: 3, n: 0 }; const beetle = f => { const m = g.spawnMon('beetle', 900, 900, GROUND); m.hp = 1; m.face = f; m.stun = 9; p.x = 870; p.face = 1; g.hitMon(m, 99); };
  beetle(-1); assert.strictEqual(p.quests.mira1.n, 0, 'a blow to the front does not count'); beetle(1); assert.strictEqual(p.quests.mira1.n, 1, 'a blow from behind does');
  // The other ways to land a blow, through the real fight: nothing here sets a flag by hand.
  const at = (id, step, map = 'meadow') => { release(); p.quests = { [id]: { step, n: 0 } }; g.loadMap(map, 880); G.mons.length = 0; G.freeze = 0; p.x = 870; p.y = GROUND; p.face = 1; p.ground = true; p.hp = p.maxHp; p.hurtT = p.atkT = p.chainT = p.swing = 0; p.action = null; return p.quests[id]; };
  let st = at('flint', 0); const fuse = g.spawnMon('cinder', 1200, 1200, GROUND), caught = g.spawnMon('puff', 1230, 1230, GROUND), far = g.spawnMon('puff', 1700, 1700, GROUND); for (const m of [fuse, caught, far]) { m.stun = 99; m.hp = 1; }
  g.hitMon(fuse, 99); assert.strictEqual(st.n, 0, 'the Cinderpuff itself is not a blast kill'); step(1.5); assert(caught.dead && !far.dead && st.n === 1, 'a foe caught in its blast is');
  st = at('sorrel', 0); const owl = () => { const m = g.spawnMon('owl', 905, 905, GROUND - 40); m.y = m.hov = GROUND - 40; m.hp = 1; m.stun = 99; return m; };
  owl(); for (let i = 0; i < 30; i++) strike(); release(); assert.strictEqual(st.n, 0, 'a blow from the ground does not count');
  st = at('sorrel', 0); owl(); keys.ArrowUp = pressed.ArrowUp = true; frame(1 / 60); for (let i = 0; i < 12; i++) strike(); release(); assert.strictEqual(st.n, 1, 'a blow in the air does');
  st = at('mira2', 1); const bull = stun => { const m = g.spawnMon('bulwark', 910, 910, GROUND); m.face = -1; m.hp = 1; m.stun = stun; m.rushT = 99; g.hitMon(m, 99); return m; };
  assert(bull(0).dead && st.n === 0, 'a closed shell does not count'); assert(bull(9).dead && st.n === 1, 'a stunned Bulwark does');
  st = at('mira1', 5); const brute = g.spawnMon('beetle', 905, 905, GROUND); brute.hp = 1e6;
  for (let i = 0; i < 900 && !st.n; i++) { p.x = 870; p.hurtT = 9; brute.x = 905; brute.stun = 0; if (!brute.plan) brute.plan = { x: 905, y: GROUND, fromX: 905, fromY: GROUND, warn: 0.6, windup: 0.6, progress: 0 }; strike(); }
  release(); assert.strictEqual(st.n, 1, 'a third strike in the wind-up counts as an interrupt');
  Object.assign(p, hold); g.calcStats(p); g.loadMap(oldMap, 680); G.mons.length = 0; G.drops.length = 0;
}

// knockout: back to town, 10% of coins lost
p.coins = 100; p.hp = 1; g.hurtPlayer(50, 1);
assert.deepStrictEqual([G.mapId, p.coins, p.hp], ['town', 90, p.maxHp]);

// Crossing the standard starts the encounter. A ranged hero cannot damage a sleeping boss from the approach.
for (const [id,m] of Object.entries(g.MAPS)) if (m.spawns.some(([t]) => g.MON[t].boss)) {
  const p = runner(); p.lvl = 60; g.calcStats(p); p.hp = p.maxHp = 1e6;
  g.loadMap(id, 130);
  const b = G.mons.find(o => o.d.boss && !o.seal.lead), left = b.seal.left;
  assert(m.arena >= 2 * 960 && b.x > m.arena && G.mons.filter(o => !o.d.boss && o.x < m.arena).length >= 5, id+' has guards before its arena');
  step(5); g.hitMon(b, 1e5);
  assert(b.hp === b.d.hp && b.seal.left === left && !G.haz.length, id+' waits for the player');
  g.settle(p, m.arena - 45, GROUND); keys.ArrowRight = true; step(.6); release();
  assert(p.x > m.arena && G.cam > m.arena - 30 && b.seal.left < left, id+' starts on arrival');
  keys.ArrowLeft = true; step(.7); release();
  assert(p.x >= m.arena, id+' keeps the fight inside the arena');
}

// The boss script uses real inputs for the seal, jump and burst. No forced health or position.
for (const [map, boss] of [['depths', 'golem'], ['peak', 'ram']]) {
  g.clearInput();
  p = G.p = g.newPlayer('knight'); p.lvl = 25; p.eq.weapon.t = 4; p.skills.cleave = 8;
  p.eq.weapon.el = p.eq.armor.el = boss === 'golem' ? 'poison' : 'earth'; // prepared: the element that beats this boss
  g.calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp; g.loadMap(map, g.MAPS[map].arena + 130);
  const b = G.mons.find(x => x.type === boss);
  let breaks = 0, jumps = 0;
  for (let i = 0; i < 3600 && !b.dead && G.mapId === map; i++) {
    const q = b.seal, open = q.phase === 'open';
    if (b.intermission) {
      const add = G.mons.find(o => o.bossAdd && !o.dead && o.owner === b);
      if (add) {
        const am = add.x - p.x;
        keys.ArrowRight = am > 55 || (am > 0 && p.face < 0);
        keys.ArrowLeft = am < -55 || (am < 0 && p.face > 0);
        const needJump = add.y < p.y - 68 && Math.abs(am) < 150 && p.ground;
        if (needJump && !keys.ArrowUp) { pressed.ArrowUp = true; jumps++; }
        keys.ArrowUp = needJump;
        keys.KeyC = Math.abs(am) < 110 && p.cdT.cleave <= 0 && p.mp >= 6;
        if (!keys.KeyC && Math.abs(am) < 110 && p.atkT <= 0) pressed.Space = true;
      }
      step(1/60);
      if (!(i % 15)) g.draw();
      continue;
    }
    const move = boss === 'ram' && !open ? q.x - p.x : b.x - p.x;
    const range = boss === 'ram' && !open ? 12 : 65;
    keys.ArrowRight = move > range || (open && move > 0 && p.face < 0);
    keys.ArrowLeft = move < -range || (open && move < 0 && p.face > 0);
    const jump = (q.phase === 'quake' && q.left < 0.35) || (q.phase === 'aim' && q.left < 0.07) || q.phase === 'charge';
    if (jump && !keys.ArrowUp) { pressed.ArrowUp = true; jumps++; }
    keys.ArrowUp = jump;
    keys.KeyC = open && p.cdT.cleave <= 0 && p.mp >= 6;
    if (open && !keys.KeyC && p.atkT <= 0) pressed.Space = true;
    step(1/60);
    if (!open && b.seal.phase === 'open') breaks++;
    if (!(i % 15)) g.draw();
  }
  release(); assert(b.dead && jumps && breaks, boss + ' can be beaten by dodging and countering');
  assert(G.drops.some(d => d.k === 'gear' && d.it.r >= 2), boss + ' drops rare gear');
}

{ // The Golem's two answers: Quake (jump to dodge; shakes ledges too) and Resonance Pylons on ledges (grant DR & heal until shattered).
  g.clearInput(); p = G.p = g.newPlayer('knight'); p.lvl = 25; g.calcStats(p); g.loadMap('depths', g.MAPS.depths.arena + 130);
  const b = G.mons.find(m => m.type === 'golem'), ledge = g.MAPS.depths.plats[0];
  const pylons = () => G.mons.filter(m => m.type === 'pylon' && !m.dead && m.owner === b);
  assert(pylons().length >= 2 && b.seal.pylonWard && b.seal.alwaysDamageable, 'Golem spawns Resonance Pylons with DR instead of invulnerable lock');
  const quake = (y, ground, dash = 0) => {
    Object.assign(b.seal, { phase: 'quake', left: 0.001, double: false }); Object.assign(p, { x: ledge[0] + ledge[2] / 2, y, ground, vx: 0, vy: 0, hurtT: 0, evadeT: dash, hp: p.maxHp });
    const n = p.hurtN; frame(1 / 60); return [p.hurtN - n, b.seal.phase];
  };
  assert.deepStrictEqual(quake(GROUND, true), [1, 'quake'], 'a quake strikes a hero on the floor');
  assert.deepStrictEqual(quake(GROUND, true, g.EVADE.time), [1, 'quake'], 'a dash along the floor does not escape it');
  assert.deepStrictEqual(quake(ledge[1], true), [1, 'quake'], 'a ledge shakes too');
  assert.deepStrictEqual(quake(GROUND - 60, false), [0, 'open'], 'a hero in the air is clear, and the shield opens');
  b.phase = 2; b.hp = Math.floor(b.d.hp * 0.4); b.seal.left = 0; frame(1 / 60); assert(b.seal.phase === 'quake' && b.seal.enraged && b.seal.double, 'under half health the Golem quakes twice');
  const hpBeforePylon = b.hp;
  g.hitMon(pylons()[0], 1e6);
  assert(b.hp < hpBeforePylon && b.seal.phase === 'open' && G.fx.some(o => o.k === 'pylonShatter'), 'shattering a Resonance Pylon deals shatter damage and opens the Golem');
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
const hp1 = p.hp; step(2.2); assert(p.hp < hp1, 'the thorn hit the hero');
for (const [type, map] of [['spore', 'cave'], ['wisp', 'ridge']]) {
  p = G.p = g.newPlayer('mage'); p.lvl = 30; g.calcStats(p); p.hp = p.maxHp; g.loadMap(map, 400); G.mons.length = 0;
  const sm = g.spawnMon(type, 650, 650); sm.shotT = 0; if (!sm.d.fly) sm.y = sm.baseY = GROUND; p.x = 400; p.y = GROUND;
  let shot = false; for (let i = 0; i < 110 && !shot; i++) { step(1 / 60); g.draw(); shot = G.haz.some(h => h.k === 'shot'); }
  assert(shot, `${type} fires`);
}

// elites: bigger, tougher, and always drop gear that is at least Fine
p = G.p = g.newPlayer('knight'); p.lvl = 30; g.calcStats(p); g.loadMap('meadow', 400); G.mons.length = 0;
Math.random = () => 0.01; const el = g.spawnMon('puff', 500, 500), second = g.spawnMon('puff', 500, 500); Math.random = () => 0.5;
assert(el.d.elite && !second.d.elite, 'one elite at a time'); assert.deepStrictEqual([el.d.name, el.hp, el.d.w], ['Giant Bumblepuff', 18 * g.ELITE.hp, 56]);
G.mons.length = 0; G.mons.push(el); el.y = el.baseY = GROUND; el.x = 450; p.x = 400; p.y = GROUND; p.face = 1; p.hurtT = 9;
for (let i = 0; i < 8 && !el.dead; i++) { if (p.atkT <= 0) tap('Space'); step(0.3); } g.draw(); release();
assert(el.dead && G.drops.some(d => d.k === 'gear' && d.it.r >= 1), 'elite drops gear'); assert.strictEqual(g.MON.puff.hp, 18, 'the base monster is untouched');

// save round trip, tampered and corrupt saves
p = G.p = g.newPlayer('mage'); p.lvl = 9; p.coins = 90; p.sp = 2; p.skills.spark = 3; p.bag.push({ s: 'hat', t: 2, r: 3 }); p.chests = ['wood2']; p.quests = { mira1: { step: 3, n: 5 }, clover: { done: true } }; p.track = 'mira1';
g.save();
const s = g.loadSave();
assert.deepStrictEqual([s.cls, s.lvl, s.coins, s.sp, s.skills.spark, s.bag, s.chests, s.quests, s.track], ['mage', 9, 90, 2, 3, [{ s: 'hat', t: 2, r: 3 }], ['wood2'], { mira1: { step: 3, n: 5 }, clover: { done: true } }, 'mira1']);
store[g.SAVE_KEY] = JSON.stringify({ cls: 'knight', lvl: 5, coins: -5, sp: 99, skills: { cleave: 99, slam: 8 }, eq: { weapon: { s: 'weapon', t: 77, r: 9 }, hat: { s: 'armor', t: 1, r: 1 } },
  bag: [{ s: 'x' }, null, { s: 'charm', t: -3, r: 2.7 }], chests: ['nope', 'meadow1', 'meadow1'], inv: { hp: 'x' }, quests: { mira1: { step: 999, n: -4 }, clover: { step: 0, n: 1e9 }, penn: 'x', nope: { done: true } }, track: 'constructor', q: { i: 9, st: 'active' } });
const t = g.loadSave();
assert.deepStrictEqual([t.coins, t.inv.hp, t.skills.cleave, t.skills.slam, t.sp], [0, 0, 8, 0, 0], 'skills clamp to level and points');
assert.deepStrictEqual([t.eq.weapon.t, t.eq.hat, t.bag, t.chests, t.track, t.oldDoor], [0, null, [{ s: 'charm', t: 0, r: 2 }], ['meadow1'], null, true], 'a finisher of the old quests keeps the mine open');
assert.deepStrictEqual(t.quests, { mira1: { step: g.QUESTS.mira1.steps.length - 1, n: 0 }, clover: { step: 0, n: 30 }, penn: { step: 0, n: 0 } }, 'quest progress is clamped, and a find step always has one spot left');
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
for (const [diff, hp, atk, xp] of [[0, 14, 4, 6], [1, 18, 8, 6], [2, 27, 12, 8]]) { // a field monster hits by the mob factor: 1, 2 and 3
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
// Two short taps of one arrow, as a player makes them.
function dash(dir) { const code = dir < 0 ? 'ArrowLeft' : 'ArrowRight'; tap(code); tap(code); }
function portal(to) {
  const q = G.map.portals.find(q => q.to === to);
  G.p.x = q.x; G.p.y = q.y || GROUND; G.p.ground = true; G.p.vy = 0;
  tap('KeyE');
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
  assert.strictEqual(g.monSprite(beetle),g.mon('beetle',0,'brace')); g.draw();
  h.x = 770; step(1.3);
  assert(beetle.recover > 0 && beetle.x === dest && h.hp === h.maxHp);
  const owl = g.spawnMon('owl', 620, 620); owl.rushT = G.nextRush = 0;
  step(0.1); assert(owl.plan); owl.stun = 1; step(0.1); assert(!owl.plan);
  const shooter = g.spawnMon('shade', 510, 510); shooter.shotT = 0;
  step(0.1); assert(shooter.cast > 0);
  assert.strictEqual(g.monSprite(shooter),g.mon('shade',0,'brace')); g.draw();
  h.x = 370; step(1.15); assert(shooter.recoil>0); g.draw();
  assert(G.haz[0].vx > 0, 'moving behind the shooter dodges the shot');
  const thorn = g.spawnMon('thorn', 442, 442); thorn.baseY = thorn.y = GROUND; thorn.face = -1; // it already faces the hero: no turn to wait for
  step(0.1); assert(thorn.x > 442 && thorn.face < 0);
}

// Hit poses do not affect collision, loot, or the direction an enemy is facing.
{
  const h = runner('meadow',600);
  h.crit=0;
  const m = g.spawnMon('thorn',800,800,GROUND);
  m.face=1; m.shotT=0;
  g.hitMon(m,.1);
  assert(m.heavyHit && m.hitDir===1 && m.x===800 && m.face===1);
  assert.strictEqual(g.monSprite(m),g.mon('thorn',0,'hurt'));
  step(.12); g.draw(); assert(m.cast>0);
  m.stun=m.ice=.4;
  step(.15); g.draw(); assert(!m.cast && !G.haz.length);
  step(.3); g.draw(); assert(G.fx.some(o=>o.k==='thaw') && !G.haz.length);
  step(.4); assert(!G.fx.some(o=>o.k==='thaw'));
  g.hitMon(m,.1,'fire');
  g.hitMon(m,999);
  assert(m.dead && !m.impact && G.respawns.length===1 && G.drops.length>0);
  const loot=G.drops.length;
  for (let i=0;i<45;i++) { step(1/60); g.draw(); }
  assert(!G.mons.includes(m) && !G.fx.some(o=>o.k==='die') && G.drops.length===loot);
}
for (const [path,trait,key,impact] of [
  ['archmage','fire','C','fire'], ['archmage','water','B','water'], ['archmage','wind','C','wind'],
  ['archmage','fire','D','water'], ['archmage','wind','V','spark'],
  ['marksman','split','D','wind'], ['warlock','siphon','B','shadow'],
]) {
  const p=G.p=g.newPlayer(g.PATHS[path].cls);
  g.clearInput(); g.loadMap('meadow',600); G.mons=[];
  p.lvl=g.TRAIT_LVL; assert(g.advance(path)); assert(g.chooseTrait(trait));
  const m=g.spawnMon('puff',key==='B'?790:675,key==='B'?790:675,GROUND);
  m.hp=1; m.d.spd=0;
  const sk=g.CLASSES[p.cls].skills.find(s=>s.key===key);
  p.skills[sk.id]=1; g.cast(sk);
  for(let i=0;i<38 && !m.dead;i++) step(1/60);
  assert(m.dead && G.fx.some(o=>o.k==='die' && o.m===m));
  assert.strictEqual(m.impact,impact,path+' '+key+' uses the element of the finishing hit');
  for(let i=0;i<18;i++) { step(1/30); g.draw(); }
  g.loadMap('town',600);
  assert(!G.fx.length && !G.pending.length);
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
  assert.strictEqual(h.motion, { C:'cast', V:'lift', B:'signature' }[key]);
  return { h, first, other };
}
{
  const { h } = exercise('paladin','bastion','C');
  assert(h.guardT > 0);
  const { h: shield } = exercise('paladin','bastion','B');
  const hp = shield.hp;
  step(0.46); // Landing on the second target automatically consumes the first block.
  assert(shield.hp >= hp && shield.guardHits === 1 && shield.hurtT > 0);
  assert(G.fx.some(o => o.k === 'sunburst'), 'a successful block flashes once the rush has ended');
  G.mons = []; step(0.7); const before = shield.hp;
  g.hurtPlayer(50,1); assert(shield.hp === before && shield.guardHits === 0);
  exercise('paladin','reprisal','B'); step(0.46); assert(G.pending.length);
  exercise('paladin','reprisal','V'); assert(G.pending.length);
  assert(exercise('lord','gallop','C',235).first.hp < exercise('lord',null,'C',235).first.hp);
  const { h: rider } = exercise('lord','gallop','B');
  step(0.48); assert(rider.dash > 0);
  const { h: jumper } = exercise('lord','skybound','B');
  step(0.08); keys.ArrowUp = true; tap('ArrowUp'); assert(jumper.vy < 0 && jumper.landPulse);
  step(0.95); assert(jumper.ground && !jumper.landPulse);
  assert(exercise('lord','skybound','V').first.stun > 0);
  exercise('marksman','pierce','C');
  assert(G.shots.length === 3 && G.shots.every(s => s.volley && s.pierce > 3));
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
  const bound = exercise('warlock','contagion','B');
  const mark = G.fx.find(o => o.k === 'pact');
  assert(mark.group.includes(bound.first) && mark.group.includes(bound.other));
  step(.15); g.draw(); G.p.combatT = 0;
  tap('KeyT'); assert(!G.fx.includes(mark) && !G.pending.length, 'recall clears both tethers and pending damage');
  exercise('archmage','fire','C'); assert(G.pending.length); G.p.combatT = 0;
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
  tap('Space'); assert.strictEqual(G.shots[0].pierce,5);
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
  assert.deepStrictEqual([bad.attrs.might,bad.attrs.luck,bad.sp,bad.talents.air,bad.forks.C.length,bad.look],[3,0,3,0,0,{}]);
  assert(!bad.cards.weapon && !bad.adv && bad.defeats.fox === 8);
}

// Back attacks: a hit on a monster's back deals more, and a chasing monster takes a moment to turn around.
{
  const h = runner('meadow', 400); h.lvl = 45; g.calcStats(h); h.hp = h.maxHp;
  const near = (a, b, note) => assert(Math.abs(a - b) <= 1, `${note}: ${a} vs ${b}`);
  const hit = face => { const m = g.spawnMon('beetle', 500, 500); m.hp = 1e6; m.face = face; g.hitMon(m, 1); G.mons.length = 0; return 1e6 - m.hp; }; // the hero stands at its left
  G.backTold = false; G.backT = 0; G.log = []; G.texts = [];
  near(hit(-1), h.atk, 'a hit on the front'); assert(!G.texts.some(o => o.s === 'Back!'));
  near(hit(1), h.atk * 1.25, 'a back attack deals 25% more'); hit(1);
  assert.strictEqual(G.texts.filter(o => o.s === 'Back!').length, 1, 'one label for a burst of hits');
  assert.strictEqual(G.log.filter(o => o.s.startsWith('Back attack!')).length, 1, 'the rule is explained once');
  const flame = g.spawnMon('flame', 500, 500); flame.face = 1; flame.hp = 1e6; g.hitMon(flame, 1); near(1e6 - flame.hp, h.atk, 'a prop has no back'); G.mons.length = 0;
  h.cards = { weapon: 'rime' }; near(hit(1), h.atk * 1.5, 'the Rimewolf card');
  h.cards = { charm: 'floe' }; h.crit = 30; // the test roll is 50: only the card's 25 points make it a critical
  near(hit(1), h.atk * 1.25 * 1.5, 'the Floe card adds critical chance to back attacks'); near(hit(-1), h.atk, 'and only to those'); g.calcStats(h);
  h.cards = {};
  const away = g.spawnMon('beetle', 600, 600); away.y = away.baseY = GROUND; away.face = 1; away.rushT = 9; step(0.1);
  assert(away.aggro > 0, 'a monster notices the hero as early from behind as from ahead'); G.mons.length = 0;
  const crag = g.spawnMon('crag', 520, 520); crag.y = crag.baseY = GROUND; crag.face = -1; step(0.2); assert(crag.aggro > 0 && crag.face === -1);
  h.x = 640; step(0.2); assert(crag.face === -1 && !crag.moving, 'it stops to turn around');
  step(0.6); assert.strictEqual(crag.face, 1, 'then it faces the hero again');
  h.x = 380; step(0.1); h.x = 640; step(0.1); assert.strictEqual(crag.face, 1, 'stepping back in front cancels the turn'); G.mons.length = 0;
  assert(g.turnTime(g.MON.puff) === 0.65 && g.turnTime(g.MON.rime) < 0.3, 'slow monsters turn slowly');
  // the other Beyond Bellhaven cards. A palette cousin counts toward the card of the monster it is painted from.
  for (let i = 0; i < 3; i++) g.hitMon(g.spawnMon('snowpuff', 500, 500), 1e6); assert.strictEqual(h.defeats.puff, 3); G.mons.length = 0; G.drops.length = 0; G.respawns.length = 0;
  for (const id in g.CARDS) {
    assert(g.MON[id] && Object.values(g.MAPS).some(map => map.spawns.some(([type]) => type === id)), id + ': a card belongs to a monster that lives somewhere');
    for (const ch of g.CARDS[id][1]) assert(ch === ' ' || g.FONT[ch], id + ': the card text fits the font');
  }
  const tonic = () => { h.hp = 1; h.inv.hp = 1; h.cdT.hp = 0; g.usePotion('hp'); return h.hp - 1; };
  near(tonic(), h.maxHp * 0.4, 'a tonic'); h.cards = { hat: 'pip' }; near(tonic(), h.maxHp * 0.6, 'the Pip card');
  h.hp = 1; h.inv.hp = 2; g.usePotion('hp'); assert(h.hp === 1 && h.inv.hp === 2 && h.cdT.hp > 0 && !(h.cdT.mp > 0), 'a tonic of the same kind must wait; the other kind is free');
  h.cdT.hp = 0; g.usePotion('hp'); assert(h.hp > 1 && h.inv.hp === 1 && h.cdT.hp === g.TONIC_CD, 'and then it is ready again');
  const sk = g.CLASSES.knight.skills[0], power = g.skillPower(h, sk, 1), cd = g.skillCooldown(h, sk);
  h.cards = { hat: 'chime' };
  assert(Math.abs(g.skillPower(h, sk, 1) / power - 1.1) < 1e-9 && g.skillCooldown(h, sk) === cd, 'the Chimeling card');
  h.cards = { armor: 'knothop' }; h.hurtT = 0; h.vx = 0; g.hurtPlayer(50, 1); assert(h.vx === 0 && h.ground && h.hurtT === 1, 'the Knothop card: hurt, but not thrown');
  h.cards = {}; h.hurtT = 0; g.hurtPlayer(50, 1); assert(h.vx === 220 && !h.ground);
}

// The practice arena and the balance script load the game files themselves. They must keep up with index.html.
{
  const tags = f => [...fs.readFileSync(`${__dirname}/${f}`, 'utf8').matchAll(/<script src="(?:\.\.\/)?([\w/.]+)">/g)].map(m => m[1]);
  const trial = tags('tools/trial.html'), balance = fs.readFileSync(`${__dirname}/tools/balance.js`, 'utf8');
  for (const f of tags('index.html')) if (!['ui.js', 'preload.js', 'account.js'].includes(f)) assert(trial.includes(f), 'tools/trial.html loads ' + f);
  for (const f of ['data', 'game', 'paths', 'encounters', 'builds', 'elements', 'story', 'combat']) assert(balance.includes(`'${f}'`), 'tools/balance.js loads ' + f);
}

// Option A Biome Alpha Hunts: field goals, temporary return portals, no invulnerable boss shields, Card/Essence/1-3 star rewards.
for (const [i,spec] of g.HUNTS.entries()) {
  const h = runner(); h.lvl = spec.level - 1;
  assert(!g.startHunt(i)); h.lvl++; g.calcStats(h);
  assert(g.startHunt(i) && G.mapId === spec.field && !g.enterArena());
  assert(G.mons.every(m=>m.d.lvl === spec.level));
  const targets = G.mons.filter(m => !spec.elite || m.d.elite).slice(0,spec.goal);
  assert.strictEqual(targets.length,spec.goal);
  for (const m of targets) g.hitMon(m,1000);
  const hunt = G.hunt;
  assert(!g.enterArena(), 'hunt arena stays locked before gathering relics and activating the altar');
  for (const d of G.drops) if (d.k === 'relic') g.collect(d);
  assert(hunt.relics === spec.relics && g.huntReadyForRitual(hunt) && !g.enterArena(), 'hunt arena stays locked until the ritual altar is performed');
  assert(h.combatT > 0, 'hitting hunt targets enters combat');
  tap('KeyT'); assert(!G.map.hub, 'in-combat T is blocked');
  h.combatT = 0;
  tap('KeyT'); assert(G.map.hub && !G.hunt && !g.enterArena());
  tap('KeyT'); assert.strictEqual(G.hunt, hunt);
  h.x = spec.altarX; h.y = GROUND; h.ground = true; tap('KeyE');
  assert(hunt.ritualDone && G.fx.some(o => o.k === 'ritualOpen'), 'performing the Hunt Ritual Altar opens the boss rift');
  h.defeats[spec.card] = 0;
  const prevCards = h.defeats[spec.card] || 0, prevMat = h.inv[spec.mat] || 0;
  for (const type of spec.bosses) {
    assert(g.enterArena() && !g.enterArena());
    const b = G.mons.find(m=>m.type === type);
    assert(b && b.d.lvl === spec.level && b.seal.alwaysDamageable, type + ' Alpha spawns with no invulnerable shield');
    g.settle(h, G.map.arena + 130, GROUND);
    g.hitMon(b,10000);
    assert(b.dead, type + ' Alpha can be damaged straight through without an invulnerable floor lock');
    const item = G.drops.find(d=>d.k === 'gear').it;
    assert((item.stars || 0) === Math.min(3, g.STAR_LVL.filter(l => l <= spec.level).length) && item.r >= 2 && g.itemLevel(item) === spec.level);
    assert([...h.bag, ...Object.values(h.eq)].includes(item), 'the boss piece goes straight to the hero, so leaving the arena cannot erase it');
    h.bag.push(item); g.save();
    assert.deepStrictEqual(g.loadSave().bag.at(-1),item);
  }
  assert(hunt.done && !g.enterArena());
  assert.deepStrictEqual([h.crystals,h.horns],spec.token === 'Horn' ? [0,1] : [1,0], spec.name + ' pays the token its board card shows');
  assert((h.defeats[spec.card] || 0) >= prevCards + 5 && h.inv[spec.mat] >= prevMat + 2, spec.name + ' awards Monster Card progress and Forge essences');
  g.loadMap(spec.field,130); assert(!G.hunt);
}

// Market pieces: each is bought and worn alone, pieces of different outfits mix, and none touches equipped armor or the bag.
{
  const h = runner(); h.lvl = 60; h.coins = 1e7; h.crystals = h.horns = 900;
  assert(!g.buyPiece('ember','head') && !g.wearPiece('head','ember'), 'pieces are sold in Bellhaven only');
  g.loadMap('bell', 336);
  assert(!g.buyPiece('toString','head') && !g.buyPiece('tide','toString') && !g.buyPiece('tide','tail') && !g.wearPiece('toString'));
  const before = JSON.stringify(h.eq);
  for (const it of g.MARKET) for (const part of it.parts) {
    const c = g.piecePrice(it,part), name = it.id + ' ' + part;
    h.runs = {}; if (c.need) assert(!g.buyPiece(it.id,part), name + ' asks for its Deep runs');
    for (const id of c.need || []) h.runs[g.deepKey(id)] = { clears: 1, best: 100, rank: 'B' };
    if (c.rank) assert(!g.buyPiece(it.id,part), name + ' asks for its rank');
    for (const id of c.need || []) h.runs[g.deepKey(id)].rank = 'S';
    h.lvl = c.lvl - 1; assert(!g.buyPiece(it.id,part), name + ' asks for its level'); h.lvl = 60;
    const { coins, crystals, horns } = h;
    h.coins = c.coins - 1; assert(!g.buyPiece(it.id,part)); h.coins = coins;
    if (c.crystals || c.horns) { h.crystals = h.horns = 0; assert(!g.buyPiece(it.id,part)); Object.assign(h,{ crystals, horns }); }
    assert(g.buyPiece(it.id,part) && !g.buyPiece(it.id,part) && h.look[part] === it.id, name);
    assert.deepStrictEqual([h.coins,h.crystals,h.horns],[coins-c.coins,crystals-c.crystals,horns-c.horns]);
    assert(JSON.stringify(h.eq) === before && !h.bag.length);
  }
  g.loadMap('wood',300);
  assert(g.wearNothing() && g.visibleArmor(h) === 0, 'everything comes off');
  assert(g.wearPiece('wings','drake') && g.wearPiece('tail','honeybee') && g.visibleArmor(h) === '0.0.27.35', 'dragon wings with a bee tail');
  const loaded = g.loadSave();
  assert.deepStrictEqual([loaded.look.wings,loaded.look.tail,loaded.wardrobe.length],['drake','honeybee',h.wardrobe.length]);
  assert(g.wearPiece('wings') && g.visibleArmor(h) === '0.0.0.35', 'one piece comes off alone');
  // Relic wings are the only pieces with a power, and only while worn.
  const bare = { atk: h.atk, maxHp: h.maxHp, maxMp: h.maxMp, crit: h.crit };
  for (const it of g.MARKET) for (const part of it.parts) { // a piece that is not a relic changes no stat
    if (part === 'wings' && g.RELICS[it.id]) continue;
    g.wearPiece(part,it.id); assert.deepStrictEqual({ atk: h.atk, maxHp: h.maxHp, maxMp: h.maxMp, crit: h.crit }, bare, it.id + ' ' + part + ' is for looks');
  }
  g.wearPiece('wings','phoenix'); assert(h.atk > bare.atk * 1.04 && h.maxHp > bare.maxHp * 1.04);
  g.wearPiece('wings','fallen'); assert(h.atk > bare.atk * 1.07 && h.maxHp < bare.maxHp * .96, 'Fallen wings trade health for attack');
  g.wearPiece('wings'); const quick = h.aspd; g.wearPiece('wings','thunder'); assert(h.aspd > quick, 'Thunderborn wings strike faster');
  const mend = () => { g.loadMap('meadow',600); G.mons.length = 0; h.hp = 1; step(1); return h.hp - 1; }; g.wearPiece('wings'); const slow = mend(); g.wearPiece('wings','triton'); assert(mend() > slow * 2, 'Triton wings heal');
  g.wearPiece('wings'); const pace = h.spd; g.wearPiece('wings','rainbow'); assert(h.spd > pace * 1.05 && h.atk === bare.atk);
  g.wearPiece('wings','eclipse'); assert(h.crit === bare.crit + 5 && h.maxMp > bare.maxMp && h.atk === bare.atk);
  const top = () => { g.loadMap('meadow',600); G.mons.length = 0; keys.ArrowUp = pressed.ArrowUp = true; let y = h.y; for (let i = 0; i < 40; i++) { step(1/60); y = Math.min(y,h.y); } release(); return GROUND - y; };
  const slide = () => { g.loadMap('meadow',600); G.mons.length = 0; h.vx = 0; const x = h.x; dash(1); step(.17); release(); return h.x - x; };
  const fall = () => { g.loadMap('meadow',600); G.mons.length = 0; h.y = GROUND - 200; h.ground = false; h.vy = 0; keys.ArrowUp = true; step(.4); const v = h.vy; release(); return v; };
  g.wearPiece('wings'); const low = top(), near = slide(), fast = fall();
  g.wearPiece('wings','seraph'); assert(Math.abs(top() / low - 1.25) < .03, 'Seraph wings jump 25% higher');
  g.wearPiece('wings','drake'); assert(slide() > near * 1.15, 'Drakeheart wings dash farther');
  g.wearPiece('wings','raven'); assert(fast > 400 && fall() <= g.RELICS.raven.glide, 'Ravenlord wings glide');
  const hit = () => { h.hp = h.maxHp; h.hurtT = 0; g.hurtPlayer(1000,1); return h.maxHp - h.hp; };
  h.maxHp = 1e5; g.wearPiece('wings'); h.maxHp = 1e5; const full = hit(); g.wearPiece('wings','winter'); h.maxHp = 1e5; assert(hit() < full * .94, 'Winter wings soften a blow');
  // A save from before the pieces keeps whole outfits, and a forged one gets nothing.
  store[g.SAVE_KEY] = JSON.stringify({ cls: 'knight', lvl: 50, look: 'ember', wardrobe: ['ember','eclipse'] });
  const old = g.loadSave();
  assert.deepStrictEqual(old.look,{ head: 'ember', tail: 'ember', suit: 'ember' });
  assert(g.ownsPiece(old,'eclipse','wings') && old.wardrobe.length === 6);
  store[g.SAVE_KEY] = JSON.stringify({ cls: 'knight', lvl: 50, look: { head: 'seraph', wings: 'tide', nope: 'tide' }, wardrobe: ['phoenix:wings','tide:tail','tide:wings'] });
  assert.deepStrictEqual([g.loadSave().look,g.loadSave().wardrobe],[{ wings: 'tide' },['tide:wings']]);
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
for (const slot of g.SLOTS) {
  const icons = outfits.map((_, t) => g.gearArt(slot, t));
  icons.forEach(withinBounds);
  assert.strictEqual(new Set(icons.map(fingerprint)).size, icons.length, slot + ' tiers have distinct art');
}
const forms = ['knight','ranger','mage','lance','fists','tome'].map(key => g.gearArt('weapon', 5, null, key));
forms.forEach(withinBounds);
assert.strictEqual(new Set(forms.map(fingerprint)).size, forms.length, 'all six weapon families have their own silhouette');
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
  for (const [state,n] of Object.entries({ idle: 8, blink: 1, run: 8, jump: 4, atk: 6, cast: 6, lift: 6, evade: 4, follow: 6, finisher: 6, third: 6, climb: 2, hurt: 1 })) {
    for (let f = 0; f < n; f++) {
      withinBounds(g.hero(cls,state,f,5,true,5));
      if (state === 'run' || state === 'jump') withinBounds(g.actors.footwork(cls,state,f,5,true,5));
      if (['atk','follow','cast','lift','finisher','third'].includes(state)) {
        withinBounds(g.hero(cls,state,f,5,true,5,true));
        withinBounds(g.actors.footwork(cls,'strike',f,5,true,5));
      }
    }
  }
}

const whole = it => [it.look, ...['head','wings','tail'].map(part => it.parts.includes(part) ? it.look : 0)].join('.');
assert.strictEqual(new Set(g.MARKET.map(it => fingerprint(g.hero('ranger','idle',0,0,false,whole(it))))).size, g.MARKET.length, 'every outfit has its own art');
for (const [id, spec] of Object.entries(g.PATHS)) {
  for (const it of g.MARKET) for (const [state,frame] of [['idle',0],['run',5],['cast',4],['jump',1]]) {
    withinBounds(g.hero(spec.cls,state,frame,5,id,whole(it)));
  }
  // Exercise the same layered sprites as drawPose, including wide cosmetic wings.
  const special = id === 'lord' ? 'ride' : 'signature';
  for (const state of ['cast','lift','third',special]) {
    const poses = new Set(), n = state === 'ride' ? 8 : 6;
    for (let f=0; f<n; f++) {
      const upper = state !== special || spec.cls !== 'knight';
      const body = g.hero(spec.cls,state,f,5,id,'8.8.8',upper);
      withinBounds(body);
      poses.add(fingerprint(body));
    }
    assert(poses.size >= 4, id + ' needs a moving ' + state + ' pose');
  }
  const sprite = g.hero(spec.cls, 'idle', 0, 3, id, 3);
  assert.notStrictEqual(fingerprint(sprite), fingerprint(g.hero(spec.cls, 'idle', 0, 3, false, 3)));
  for (const [state,n] of Object.entries({ idle: 8, run: 8, jump: 4, atk: 6, cast: 6, lift: 6, evade: 4, follow: 6, finisher: 6, third: 6, climb: 2, hurt: 1 })) {
    for (let f = 0; f < n; f++) withinBounds(g.hero(spec.cls, state, f, 5, id, 5));
  }
}
for (let f = 1; f <= 8; f++) withinBounds(g.actors.spiritDeer(f));
for (const it of g.MARKET.filter(o => g.RELICS[o.id]?.live)) { // living wings: every frame fits, and the loop moves
  const frames = Array.from({ length: g.actors.LIVE_F }, (_,f) => g.actors.liveWings(it.look,f)); frames.forEach(withinBounds);
  assert.strictEqual(new Set(frames.map(fingerprint)).size, frames.length, it.id + ' never repeats a frame');
}
assert(!g.actors.liveWings(6,0) && !g.actors.liveWings(0,0));

// ---------- Beyond Bellhaven ----------
{
  // Every line of the story can be written with the pixel font: no curly quotes, dashes or semicolons.
  const text = fs.readFileSync(`${__dirname}/story.js`, 'utf8').replace(/\/\/.*$/gm, '');
  for (const [, a, b] of text.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g)) {
    const line = (a ?? b).replace(/\\(.)/g, '$1');
    if (line.includes(' ')) for (const ch of line) assert(ch === ' ' || g.FONT[ch], `story line "${line}": "${ch}" is not in the font`);
  }
  for (const m of Object.values(g.MAPS)) { assert(!m.zone || g.ZONES[m.zone], `${m.name}: zone`); for (const n of m.npcs || []) assert(['market', 'shop', 'elder'].includes(n.id) || (g.FOLK[n.id] && g.SCENES[n.id]), `${m.name}: resident ${n.id}`); }

  const hero = (lvl = 40) => { const p = G.p = g.newPlayer('knight'); p.lvl = lvl; g.calcStats(p); p.hp = p.maxHp; G.log = []; G.slot = 0; g.clearInput(); return p; };
  const until = (done, seconds, bot) => { for (let i = 0; i < seconds * 60 && !done(); i++) { bot?.(); frame(1 / 60); } return done(); };
  const stand = (x, y = GROUND) => { const p = G.p; p.x = x; p.y = y; p.vx = p.vy = 0; p.ground = true; p.rope = null; };
  const tough = () => { G.p.maxHp = G.p.hp = 1e6; }; // these checks read the rites, not the hero's endurance
  const talk = id => { const n = G.map.npcs.find(n => n.id === id && g.shown(n)); assert(n, 'resident ' + id + ' is here'); stand(n.x, n.y || GROUND); tap('KeyE'); };

  // In every state of the story, every resident has something to say and every speaker has a portrait.
  let p = hero();
  for (let i = 0; i <= g.FLAGS.length; i++) for (const lvl of [20, 40]) {
    p.lvl = lvl; g.FLAGS.forEach((f, k) => { p.story[f] = k < i; });
    for (const [id, m] of Object.entries(g.MAPS)) for (const n of m.npcs || []) if (g.FOLK[n.id]) {
      const lines = g.sceneFor(n.id, id).lines;
      assert(lines.length && lines.every(([who, said]) => said && (who === '' || g.VOICE[who])), `${id}: ${n.id} speaks`);
    }
  }

  // Flags survive a save. Junk in a save does not, and a save from before the story still loads.
  p = hero(); p.story.dusk = true; p.story.branch = 'nave'; g.save();
  let s = g.loadSave(); assert(s.story.dusk && !s.story.handbell && s.story.branch === 'nave');
  const raw = JSON.parse(store[g.SAVE_KEY]);
  store[g.SAVE_KEY] = JSON.stringify({ ...raw, story: { dusk: 'yes', branch: 'cellar', hack: true } });
  s = g.loadSave(); assert(s.story.dusk === false && s.story.branch === null && !('hack' in s.story));
  delete raw.story; store[g.SAVE_KEY] = JSON.stringify(raw); assert.strictEqual(g.loadSave().story.dusk, false);

  // Act 1. The first dusk in Bellhaven opens the stair. Peal yields only to a hero who jumps his rings.
  p = hero(20); g.loadMap('bell', 850);
  assert(!G.map.portals.filter(g.shown).some(q => q.to === 'grove') && g.storyGoal(p) === null, 'no stair before the first dusk');
  step(1.5); assert(p.story.bellSeen && g.storyGoal(p));
  talk('wick'); talk('neri'); assert(p.story.wick1 && p.story.dusk);
  portal('grove'); assert.strictEqual(G.mapId, 'grove');
  const lurker = G.mons.find(m => m.type === 'knothop'); stand(lurker.x - 400, lurker.y); const lx = lurker.x; step(1);
  assert(lurker.lurk && lurker.x === lx, 'a Knothop keeps still until someone comes close'); stand(lurker.x - 100, lurker.y); step(0.2); assert(!lurker.lurk);
  G.mons.length = 0;
  portal('landing'); assert.strictEqual(G.mapId, 'grove', 'no ferry without the handbell');
  const ringBot = () => { const near = G.haz.some(h => h.art === 'ring' && h.x - p.x > -30 && h.x - p.x < 75); keys.ArrowUp = near; if (near && p.ground) pressed.ArrowUp = true; };
  portal('perch'); let boss = G.mons[0]; stand(G.map.arena + 300); tough();
  assert(boss.seal.rite === 'peal' && !until(() => boss.seal.phase === 'open', 14), 'standing in the rings never opens Peal');
  assert(p.hurtN > 0);
  g.hitMon(boss, 1e6); assert(boss.hp >= boss.d.hp / 2 && !boss.dead, 'a shielded rite boss keeps half its health');
  g.loadMap('perch', g.MAPS.perch.arena + 300); boss = G.mons[0]; tough();
  assert(until(() => boss.seal.phase === 'open', 14, ringBot), 'jumping every ring opens Peal'); release();
  // Between two sets the handbell slips: the hero has to be under it.
  assert(until(() => boss.seal.phase === 'slip', 20, ringBot) && Math.abs(boss.seal.bellX - p.x) > 150, 'the bell falls a run away'); release(); g.draw();
  const away = p.x; assert(until(() => boss.seal.phase === 'clang', 3) && until(() => G.haz.filter(h => h.art === 'ring').length === 2, 2) && p.x === away, 'a bell nobody catches sends a ring both ways');
  assert(until(() => boss.seal.phase === 'rings', 8) && until(() => boss.seal.phase === 'slip', 20, ringBot)); release();
  boss.hp = boss.d.hp * 0.5; boss.seal.bells = 2; stand(boss.seal.bellX); const firstBell = boss.seal.bellX;
  assert(until(() => boss.seal.bells === 1, 3) && boss.seal.phase === 'slip' && boss.seal.bellX !== firstBell, 'a hurt Peal drops it twice'); stand(boss.seal.bellX);
  assert(until(() => boss.seal.phase === 'open', 3) && boss.y === GROUND, 'and a caught bell brings him down');
  g.hitMon(boss, 1e6);
  assert(p.story.handbell && boss.dead && !G.respawns.length, 'Peal yields and hands the bell over');
  portal('grove'); talk('wick'); assert(p.story.race);
  const coins = p.coins; talk('neri'); assert(p.story.neriDock && p.coins === coins + 1500);
  talk('odo'); assert(!p.story.fork, 'the ferryman waits for level ' + g.FERRY_LVL);
  portal('landing'); assert.strictEqual(G.mapId, 'grove');
  p.lvl = g.FERRY_LVL; talk('odo'); assert(p.story.fork); portal('landing'); assert(G.mapId === 'landing' && p.story.seenBelfry);

  // Act 2. The hero picks a way down and Wick takes the other. A knockout wakes at the landing with nothing lost.
  portal('nave'); assert(p.story.branch === 'nave' && g.flooded()); portal('landing');
  portal('stair'); assert.strictEqual(G.mapId, 'landing', 'Wick already took the other way');
  portal('nave'); G.mons.length = 0; portal('sounding'); assert(G.mapId === 'sounding' && !p.story.ladder);
  stand(G.map.arena + 300); step(.1); assert(p.story.ladder);
  const purse = p.coins; g.hurtPlayer(1e9, 1); assert.deepStrictEqual([G.mapId, p.coins, p.x], ['landing', purse, 300]);
  portal('sounding'); boss = G.mons.find(m => m.type === 'wick'); stand(G.map.arena + 300); tough();
  assert(until(() => boss.seal.phase === 'burn', 6) && boss.seal.flames.length === 1);
  let flame = boss.seal.flames[0], hurt = p.hurtN;
  assert(until(() => boss.seal.phase !== 'burn', 4) && boss.seal.phase === 'stalk' && p.hurtN > hurt && Math.abs(boss.x - flame.x) < 5, 'the flame bursts on a hero who stands by it, and Wick swaps places');
  until(() => boss.seal.phase === 'burn', 6); stand(p.x < G.map.arena + 480 ? p.x + 220 : p.x - 220); hurt = p.hurtN;
  assert(until(() => boss.seal.phase !== 'burn', 4) && boss.seal.phase === 'open' && p.hurtN === hurt, 'getting clear earns a short opening');
  until(() => boss.seal.phase === 'burn', 9); for (const f of boss.seal.flames) g.hitMon(f, 1e6); frame(1 / 60);
  assert.strictEqual(boss.seal.phase, 'open', 'striking the flame out staggers her');
  portal('chamber'); assert.strictEqual(G.mapId, 'sounding', 'Wick bars the way');
  g.hitMon(boss, 1e6); assert(p.story.duel && boss.seal.phase === 'calm'); step(1.3); assert(!G.mons.includes(boss));
  portal('chamber'); assert.strictEqual(G.mapId, 'chamber'); stand(G.map.arena + 300); step(1); assert(p.story.chamber);
  boss = G.mons[0]; const deck = G.map.plats[0]; stand(G.map.arena + 300); tough();
  assert(until(() => boss.seal.phase === 'sing' && boss.seal.n === 1 && !boss.seal.set.length && boss.seal.cue.startsWith('Out of tune'), 30) && boss.seal.good === 0, 'a verse answered badly earns no rest');
  g.loadMap('chamber', g.MAPS.chamber.arena + 300); boss = G.mons[0]; tough();
  const tuneBot = () => { const q = boss.seal; if (q.phase === 'draw' || q.phase === 'release') stand(deck[0] + 60, q.now === 'ring' ? GROUND : deck[1]); };
  assert(until(() => boss.seal.phase === 'open', 30, tuneBot) && boss.seal.good === 3, 'three good answers open Vesper');
  assert(boss.seal.left > 5, 'each good answer lengthens the rest');
  g.hitMon(boss, 1e6); assert(p.story.vesper && !boss.dead && boss.seal.phase === 'calm' && !g.flooded());
  g.hitMon(boss, 1e6); step(1.2); assert(G.mons.includes(boss), 'the dragon is spared and stays');
  g.loadMap('chamber', g.MAPS.chamber.arena + 300); assert(G.mons[0].seal.phase !== 'calm', 'the Tuning can be sung again');
  p.x = G.map.arena + 930; frame(1 / 60); assert(p.x <= G.mons[0].x - 120, 'nobody waits out the song behind Vesper');

  // The Echo Charm rings a skill twice, on its own cooldown.
  { const sk = g.CLASSES.knight.skills[0]; p.skills[sk.id] = 1; p.mp = p.maxMp; g.loadMap('meadow', 400); G.mons.length = 0;
    const before = G.pending.length; g.cast(sk); assert(p.echoT > 0 && G.pending.length > before); step(0.5);
    p.cdT[sk.id] = 0; const waiting = p.echoT; g.cast(sk); assert.strictEqual(p.echoT, waiting, 'the echo waits for its cooldown'); }

  // Act 3. The north gate, the buried rival, and Hoarfang's frost line.
  g.loadMap('ridge', 2070, 130); p.lvl = g.NORTH_LVL - 1; portal('rise'); assert.strictEqual(G.mapId, 'ridge');
  talk('tally2'); assert(p.story.tally2);
  p.lvl = g.NORTH_LVL; portal('rise'); assert(G.mapId === 'rise' && p.story.seenRise);
  stand(700); G.mons.length = 0; step(3); assert.strictEqual(G.guide.x, 860, 'Cinder waits one stop ahead of the hero');
  g.loadMap('glass', g.MAPS.glass.npcs.find(n=>n.id==='wick').x); G.mons.length = 0; portal('hall'); assert.strictEqual(G.mapId, 'glass', 'Wick needs help first');
  talk('wick'); assert(p.story.wickLit); portal('hall'); assert.strictEqual(G.mapId, 'hall'); stand(G.map.arena + 300); step(1); assert(p.story.hallSeen);
  boss = G.mons[0]; stand(G.map.arena + 300); tough();
  assert(until(() => boss.seal.phase === 'rush', 6) && boss.seal.tier === GROUND);
  hurt = p.hurtN; assert(until(() => boss.seal.phase !== 'rush', 2) && boss.seal.phase === 'brace' && p.hurtN > hurt, 'the rush strikes a hero who stays on the marked tier');
  const tiers = { [GROUND]: [G.map.arena + 300, GROUND], 345: [G.map.arena + 340, 345], 260: [G.map.arena + 480, 260] };
  const frostBot = () => { const q = boss.seal; if (q.phase === 'glaze') stand(...tiers[345]); else if (q.phase === 'line' && q.safe == null && Math.min(GROUND, p.y) === q.tier) stand(...tiers[q.tier === GROUND ? 345 : GROUND]); else if (q.phase === 'line' && q.safe != null) stand(q.flameX, q.safe); };
  assert(until(() => boss.seal.phase === 'open', 8, frostBot), 'leaving the marked tier sends him into the wall');
  boss.hp = Math.floor(boss.d.hp * 0.4); boss.seal.left = 0;
  assert(until(() => boss.seal.phase === 'line' && boss.seal.safe != null, 12, frostBot), 'below half he calls a whiteout');
  assert(G.map.plats.some(q => q[1] === boss.seal.safe && boss.seal.flameX > q[0] && boss.seal.flameX < q[0] + q[2]) || boss.seal.safe === GROUND, "Wick's flame hangs where the hero can stand");
  hurt = p.hurtN; assert(until(() => boss.seal.phase === 'open', 8, frostBot) && p.hurtN === hurt, 'the amber flame marks the safe tier through both rushes');
  g.hitMon(boss, 1e6); assert(p.story.hoarfang && !boss.dead); step(1.6);

  // Glass Step: one hop in mid-air, and only one.
  g.loadMap('meadow', 400); G.mons.length = 0; keys.ArrowUp = pressed.ArrowUp = true; step(0.3); assert(!p.ground);
  tap('ArrowUp'); assert(p.hop && p.vy < -500); const vy = p.vy; tap('ArrowUp'); assert(p.vy > vy, 'no third jump');
  let top = GROUND; until(() => { top = Math.min(top, p.y); return p.ground; }, 3); assert(!p.hop && GROUND - top > 170, 'the hop clears two tiers');
  release(); p.story.hoarfang = false; pressed.ArrowUp = true; step(0.3); tap('ArrowUp'); assert(!p.hop, 'no Glass Step before Hoarfang'); p.story.hoarfang = true;

  // The dusk ring: the valley listens. Then the ending at the Bellhaven rope.
  g.loadMap('meadow', 400); G.dusk = 0.01; step(0.1);
  assert(G.fx.some(o => o.k === 'ripple') && G.mons.every(m => m.listen > 0), 'every monster stops for the dusk ring');
  assert.strictEqual(g.storyGoal(p), 'Return to Bellhaven at dusk');
  g.loadMap('bell', 850); talk('neri'); assert(p.story.ending && g.storyGoal(p) === null);
  assert(G.map.npcs.filter(g.shown).some(n => n.id === 'rope') && g.MAPS.town.npcs.filter(g.shown).some(n => n.id === 'neri'));
  g.draw(); step(3); g.draw();
  // Afterwards Wick walks home the long way: she waits on one old road at a time, and the note at the rope says which.
  const wickOn = () => Object.keys(g.MAPS).filter(id => g.MAPS[id].npcs?.some(n => n.id === 'wick' && g.shown(n)));
  for (const id of g.WALK) {
    assert.deepStrictEqual(wickOn(), [id]); assert(g.sceneFor('rope', 'bell').lines[1][1].includes(g.MAPS[id].name), 'the note names ' + id);
    g.loadMap(id, 400); g.draw(); talk('wick');
  }
  assert.deepStrictEqual(wickOn(), ['meadow'], 'and in the meadow she stays');
  assert(g.FLAGS.every(f => p.story[f]), 'a full playthrough sets every flag');
}

// The Salt Bell follows the story, saves each handoff and opens a return route to the coast.
{
  let p = runner();
  G.slot = 0;
  const { grove, tidewell } = g.MAPS;
  const ferry = grove.portals.find(q => q.to === 'driftmoor');
  const meet = (id, npc) => {
    const n = g.MAPS[id].npcs.find(n => n.id === npc);
    g.loadMap(id, n.x, n.y || GROUND);
    tap('KeyE');
  };
  const killGuardian = () => {
    const row = tidewell.spawns.find(r => r[6]);
    g.loadMap('tidewell', row[2]);
    const m = G.mons.find(m => m.giant);
    assert(m?.d.elite && m.type === 'brine');
    g.hitMon(m, 1e6);
    assert(m.dead);
  };
  p.story.ending = true; p.lvl = 54;
  killGuardian(); assert(!p.story.tideClapper && !g.shown(ferry));
  p.lvl = 55; p.story.ending = false;
  killGuardian(); assert(!p.story.tideClapper);
  p.story.ending = true;
  meet('town', 'pot'); assert(p.story.tideLead);
  g.loadMap('tidewell', 160);
  const jelly = G.mons.find(m => m.type === 'brine' && !m.giant);
  g.hitMon(jelly, 1e6); assert(!p.story.tideClapper);
  meet('grove', 'odo'); assert(!p.story.coastPass && !g.shown(ferry));
  p.bag = Array.from({ length: g.BAG_MAX }, () => ({ s: 'hat', t: 0, r: 0 }));
  killGuardian();
  assert(p.story.tideClapper && p.bag.length === g.BAG_MAX && /Mira/.test(g.storyGoal(p)));
  p = G.p = g.loadSave();
  assert(p.story.tideClapper && !p.story.saltBell);
  meet('town', 'pot'); assert(p.story.saltBell && !p.story.coastPass && /Odo/.test(g.storyGoal(p)));
  meet('grove', 'odo'); assert(p.story.coastPass && g.shown(ferry));
  portal('driftmoor'); assert(G.mapId === 'driftmoor' && p.home === 'driftmoor');
  assert.strictEqual(G.ferryT, G.landedT, 'boarding cues the harbor arrival');
  assert(g.loadSave().home === 'driftmoor');
  portal('slackwater'); assert(G.mapId === 'slackwater' && p.seen.includes('slackwater'));
  tap('KeyT'); assert(G.mapId === 'driftmoor' && G.returnTrip?.id === 'slackwater');
  assert(G.ferryT < G.landedT, 'recall leaves the boat moored');
  assert(G.map.npcs.every(n => Math.abs(n.x - p.x) >= 60), 'the return portal has its own prompt');
  portal('grove'); assert(G.mapId === 'grove' && !G.returnTrip && g.shown(ferry));
  portal('driftmoor'); assert(G.mapId === 'driftmoor' && g.travel('slackwater'));
  p = G.p = g.loadSave();
  assert(p.story.coastPass && p.home === 'driftmoor' && p.seen.includes('slackwater'));
  portal('buoyline'); assert(G.mapId === 'buoyline');
  portal('slackwater'); assert(G.mapId === 'slackwater' && p.y === 260, 'back on the high deck');
  portal('buoyline'); portal('kelpwood');
  assert(G.mapId === 'kelpwood' && g.loadSave().seen.includes('kelpwood'));
  portal('buoyline'); assert(G.mapId === 'buoyline' && p.y === -760, 'return to the summit');
  portal('driftmoor');
  assert(g.travel('kelpwood') && p.x === 165, 'town travel opens after visiting the forest');
  portal('driftmoor');
  assert(G.mapId === 'driftmoor' && g.loadSave().seen.includes('buoyline'));
  assert(g.travel('buoyline') && p.x === 150 && p.y === GROUND, 'travel starts at the foot of the climb');
  const old = JSON.parse(store[g.SAVE_KEY]); delete old.story.coastPass;
  store[g.SAVE_KEY] = JSON.stringify(old);
  assert(!g.loadSave().seen.some(id => ['buoyline','kelpwood'].includes(id)), 'an old travel list cannot bypass the ferry');
}

// The Wreckline and its two detours. Riding a hatch down is free and never mutates the map data.
{
  const p = runner('wreckline',4700,383);
  Object.assign(p.story,{ending:true,tideClapper:true,saltBell:true,coastPass:true});
  p.home='driftmoor'; p.lvl=55; g.calcStats(p); p.hp=p.maxHp;
  const deck = G.rafts.find(r => r.x < p.x && p.x < r.x+r.w);
  step(1.25);
  assert(p.ground && p.y===deck.y && p.y>383 && p.y<GROUND);
  G.paused=true; const paused=deck.t; step(.5); G.paused=false; assert.strictEqual(deck.t,paused);
  tap('KeyT'); assert(!G.rafts); tap('KeyT');
  assert(G.rafts.includes(deck) && p.y===deck.y);
  step(.7); assert(G.mapId==='holds' && p.hp===p.maxHp && !G.rafts);
  g.settle(p,8010,GROUND); tap('KeyE');
  assert(G.mapId==='wreckline' && p.x===8660 && G.rafts.every(r=>!r.t));
  const door=G.map.portals.find(q=>q.dungeon);
  assert(/Wick/.test(g.portalLock(door)), 'the chart seals the tower');
  const fight = (id, type) => {
    p.hp=p.maxHp=1e6;
    if (id==='light4') {
      G.hunt.room=3; g.loadMap(id,3940,GROUND,null,G.hunt);
    } else g.loadMap(id,g.MAPS[id].arena+300);
    const b=G.mons.find(m=>m.type===type);
    assert(b && b.seal);
    const stages=new Set();
    for(let j=0;j<900 && b.seal.phase!=='open';j++) {
      if(!stages.has(b.seal.phase)) { stages.add(b.seal.phase); g.draw(); }
      frame(1/60);
    }
    assert.strictEqual(b.seal.phase,'open',type+' opens on its own pattern');
    g.draw(); g.hitMon(b,1e6); step(.2);
    assert(!G.mons.some(m=>m.type===type),type+' retires or falls');
    return stages;
  };
  assert(fight('wreckline','chartwick').has('dash'));
  assert(p.story.seaChart && g.loadSave().story.seaChart && !g.portalLock(door));
  g.loadMap('wreckline',9960); assert(!G.mons.some(m=>m.type==='chartwick'));
  g.loadMap('blackwake',155); assert(g.portalLock(G.map.portals[1]));
  assert(fight('blackwake','kraken').has('strike'));
  assert(!g.portalLock(G.map.portals[1]) && !G.respawns.some(r=>r.type==='kraken'));
  p.unsealed = Object.keys(g.DUNGEONS);
  g.startRun('light',true); const h=G.hunt;
  assert(h.allies.length===2 && h.spec.rooms.length===4 && !g.portalLock(G.map.portals[0]));
  const through = () => { g.settle(p,G.map.portals[0].x,GROUND); tap('KeyE'); };
  through(); assert(G.mapId==='light2' && g.portalLock(G.map.portals[0]));
  const clear=()=>{ for(const m of G.mons.slice()) g.hitMon(m,1e6); step(1.6); };
  clear(); assert(g.roomFoes()>0 && g.portalLock(G.map.portals[0]),'second wave');
  clear(); through(); assert(G.mapId==='light3');
  clear(); assert(g.portalLock(G.map.portals[0]));
  for(const [x,y] of G.map.beacons) { g.settle(p,x,y); step(.05); }
  assert(!g.portalLock(G.map.portals[0])); through();
  assert(G.mapId==='light4' && g.portalLock(G.map.portals[0]));
  assert(fight('light4','harbor').has('focus') && h.done && p.runs.light.clears===1);
  through(); assert(G.mapId==='driftmoor' && !G.hunt && g.loadSave().runs.light.clears===1);
  g.startRun('light',false,true); assert(G.hunt.deep && !G.hunt.allies);
  tap('KeyT'); assert(G.mapId==='driftmoor');
}
{
  const p=runner('wreckline',900,345); p.hp=p.maxHp=1e6;
  const bell=g.spawnMon('mimic',805,805,345); bell.rushT=0;
  step(.2); assert(bell.plan); g.draw(); step(1.4);
  assert.strictEqual(G.mons.filter(m=>m.summoned).length,2);
  const guard=g.spawnMon('rustguard',985,985,345); guard.rushT=0;
  step(.2); assert(guard.plan); g.draw();
  g.heavy(true,()=>g.hitMon(guard,.01)); assert(!guard.plan && guard.stun>0);
  g.loadMap('light2',130); G.mons=[]; p.hp=p.maxHp=1e6;
  const salt=g.spawnMon('saltwisp',415,415,300); salt.shotT=0; step(2.3);
  assert(G.haz.some(h=>h.k==='salt' && h.y===GROUND)); g.draw();
  p.unsealed = ['light'];
  g.startRun('light',true);
  const ally=G.hunt.allies[0];
  G.haz.push({k:'shot',art:'spark',x:p.x,y:p.y-26,vx:0,vy:0,g:0,life:1,atk:1});
  step(.06); assert(ally.shockT>0 && G.haz.some(h=>h.k==='arc')); g.draw();
  g.loadMap('town',130);
}

// Standing on a leaf, jumping and dropping through it all use the moving surface.
{
  const map = g.MAPS.kelpwood, { beat, low, high } = g.TIDE;
  for (const [a,w] of map.pads) {
    assert(map.pits.some(([l,r]) => l < a && r > a+w), 'the leaf stays inside the channel');
    const p = runner('kelpwood',a+w/2,low);
    step(beat*2+.1); assert(p.ground && p.y === high, 'the leaf lifts a rider to the crown');
    step(beat*2); assert(p.ground && p.y === low && !G.washT, 'a falling leaf keeps its rider');
  }
  let p = runner('kelpwood',1500,low);
  step(beat*1.5);
  const y = p.y;
  assert(y < low && y > high);
  G.paused = true; step(1); G.paused = false; assert(p.y === y && G.tide.y === y);
  p.home = 'driftmoor'; tap('KeyT');
  const paused = G.returnTrip.tide.y;
  step(4); assert(!G.tide, 'the estuary clock stays in the field');
  tap('KeyT'); assert(p.ground && p.y === paused && G.tide.y === paused, 'return trip restores the tide');
  G.mons.length = 0;
  keys.ArrowUp = pressed.ArrowUp = true; step(.25); release(); assert(!p.ground && p.y < G.tide.y);
  step(.6); assert(p.ground && p.y === G.tide.y, 'land again while the water is rising');
  G.bank = [780,GROUND]; tap('ArrowDown'); step(.65);
  assert(p.y === GROUND && p.x === 780, 'dropping through a leaf washes back to the bank');
  const vault = () => {
    const h = runner('kelpwood',1500,low);
    keys.ArrowUp = pressed.ArrowUp = true; step(.9); release();
    assert(h.y === low, 'the crown is out of reach at low tide');
    step(2*beat);
    keys.ArrowUp = pressed.ArrowUp = true; step(.9); release();
    assert(h.y === 210, 'the same jump reaches the crown at high tide');
  };
  vault();
  p = runner('kelpwood',1480,low); p.lvl = 55; g.calcStats(p); p.hp = p.maxHp;
  const fish = g.spawnMon('glowfin',1340,1860,GROUND); fish.rushT = 0;
  step(.25); assert(fish.plan?.x === p.x && !p.hurtN, 'the glow marks a position before the leap'); g.draw();
  p.x -= 110; step(1.65);
  assert(fish.x === 1480 && fish.recover > 0 && !p.hurtN, 'moving off the mark dodges the leap');
  p.x = fish.x; step(4.5); assert(p.hurtN === 1, 'standing on a marked leaf costs one hit');
  p = runner('kelpwood',1500,low);
  const sprout = g.spawnMon('kelpling',1500,1500,210);
  step(.3); assert(sprout.lurk, 'a Kelpling stays hidden above a passing player');
  g.settle(p,1410,210); step(.1); assert(!sprout.lurk && sprout.emerge > 0, 'approaching on the same branch wakes it');
}

// The wind strikes once at the end of the warning. The dive stays on its original deck.
{
  const { bells, plats } = g.MAPS.buoyline;
  for (const [x,y] of bells)
    assert(plats.some(([a,b,w]) => b === y && a < x-g.GUST.radius && x+g.GUST.radius < a+w), 'room for a safe landing on either side');
  const [x, y, offset] = bells[0];
  const prepare = () => {
    const p = runner('buoyline', x, y);
    p.lvl = 55; g.calcStats(p); p.hp = p.maxHp;
    G.t += g.GUST.period - g.gustAge(offset) - .18;
    return p;
  };
  let p = prepare();
  step(.15); g.draw(); assert(!p.hurtN, 'the marked boards are safe throughout the warning');
  step(.1); assert(p.hurtN === 1, 'the gust hits a standing hero');
  p = prepare(); keys.ArrowUp = pressed.ArrowUp = true;
  step(.3); assert(!p.hurtN && p.y < y - g.GUST.height, 'a jump clears the gust');
  release(); p = prepare(); p.x += g.GUST.radius + 1;
  step(.3); assert(!p.hurtN, 'outside the marked boards is safe');
  const bird = g.spawnMon('gullet', p.x, p.x, y - 100);
  bird.rushT = 0; step(.1);
  assert(bird.plan?.x === p.x && bird.plan.y === y && bird.face, 'a Gullet can dive straight down');
  g.draw(); const mark = p.x; p.x += 95; step(1.45);
  assert(bird.x === mark && bird.y === y && bird.recover > 1 && !p.hurtN, 'the bird misses and stays down');
  p.x = mark; step(.4); assert(!p.hurtN, 'a grounded Gullet is safe to approach');
  p = prepare();
  const hit = g.spawnMon('gullet', x - 130, x - 130, y - 100);
  hit.rushT = 0; G.landedT = G.t; step(1.6);
  assert(p.hurtN === 1 && hit.recover > 0, 'ignoring the dive costs a hit');
}

// Travel: a town leads to every place the hero has entered. A save from before the list gets the places its progress proves.
{
  const h = runner(); assert.deepStrictEqual(h.seen, ['town']);
  assert(!g.travel('meadow'), 'an unseen place is not offered');
  g.loadMap('meadow', 400); assert(h.seen.includes('meadow') && !g.travel('town'), 'travel leaves from a town only');
  g.loadMap('wood', 400); g.loadMap('town', 680); assert(g.travel('wood') && G.mapId === 'wood');
  assert.deepStrictEqual([h.x, h.y], g.MAPS.meadow.portals.filter(q => q.to === 'wood').map(q => [q.tx, q.ty || GROUND])[0], 'the hero arrives where the road enters');
  for (const id in g.MAPS) assert(g.arrival(id).length, `${id}: a road leads there`);
  assert.deepStrictEqual(g.loadSave().seen, ['town', 'meadow', 'wood'], 'the list is saved');
  const old = JSON.parse(store[g.SAVE_KEY]); delete old.seen; old.lvl = 20; old.defeats = { puff: 3, moth: 1 }; old.bellVisited = true; old.story.seenBelfry = true;
  store[g.SAVE_KEY] = JSON.stringify(old); // proof: the first species of a field was beaten, a town was reached, a region was entered
  assert.deepStrictEqual(g.loadSave().seen, ['town', 'meadow', 'cave', 'bell', 'landing'], 'an old save keeps what it proves');
  store[g.SAVE_KEY] = JSON.stringify({ ...old, seen: ['watch', 'nowhere', 7] });
  assert.deepStrictEqual(g.loadSave().seen, ['town', 'watch'], 'a saved list keeps real places only');
}

// Wild places take the hero's level. Tall maps: the climb is possible, and the view and the loot follow the hero.
{
  const owl = g.MON.owl, wisp = g.MON.wisp, boss = Object.values(g.MON).find(d => d.boss), up = g.wildStats(owl, 30), down = g.wildStats(wisp, 10);
  assert(g.wildStats(owl, owl.lvl) === owl && g.wildStats(boss, 30) === boss, 'its own level, and a boss, stay as they are');
  assert(up.lvl === 30 && up.gear === 5 && up.hp > owl.hp * 3 && up.atk > owl.atk * 3 && up.xp > owl.xp * 5, 'a low monster grows');
  assert(down.lvl === 10 && down.hp < wisp.hp && down.atk < wisp.atk && down.xp < wisp.xp && down.shot === wisp.shot, 'a high monster shrinks and keeps its shape');
  assert(g.wildStats(owl, g.MAX_LVL).atk > g.wildStats(owl, 50).atk, 'the curve reaches the last level');
  // Surfaces the hero can stand on, starting at x. Level 0: full jumps and steps off an end with one way held, drops through a ledge and ropes.
  // Level 1 adds a dash in the air. Level 2 adds a dash on the ground with a jump inside it and a second dash in the air.
  const routes = new Map();
  const reach = (id, x, y = GROUND, level = 0) => {
    const p = G.p, m = g.MAPS[id], banks = []; let left = 20; // the floor between spans of deep water
    for (const [a, b] of m.pits || []) { banks.push([left, GROUND, a - left]); left = b; }
    const surf = [...banks, [left, GROUND, m.w - 20 - left], ...m.plats], nb = surf.length - m.plats.length;
    const fixed = surf.length;
    for (const [x,w] of m.pads || []) surf.push([x,g.TIDE.low,w]);
    const on = (x, y) => surf.findIndex(([qx, qy, qw], i) => y === (i < fixed ? qy : G.tide.y) && (i < nb ? x >= qx && x <= qx + qw : x > qx - 6 && x < qx + qw + 6));
    // A surface has the same exits wherever we arrived. Reuse its simulated moves across entrances and skill levels.
    g.loadMap(id, x, y); G.mons.length = 0;
    const seen = new Set([on(x, y)]), kinds = ['jump', 'dash', 'combo'].slice(0, level + 1);
    for (const i of seen) {
      if (i < 0) continue; // a move that ended in the air
      const key = [id, i, level].join();
      if (routes.has(key)) { for (const n of routes.get(key)) seen.add(n); continue; }
      const exits = new Set();
      routes.set(key, exits);
      const [sx, sy, sw] = surf[i], moves = [];
      for (const d of [-1, 1]) {
        if (i >= nb) moves.push([d < 0 ? sx - 4 : sx + sw + 4, d, 'step']);
        for (let x = sx; x <= sx + sw; x += 10) for (const k of kinds) moves.push([x, d, k]);
      }
      if (i >= nb) for (let x = sx + 5; x <= sx + sw; x += 30) moves.push([x, 0, 'drop']);
      for (const r of m.ropes) for (const [a, b] of [[r[1], r[2]], [r[2], r[1]]]) if (on(r[0], a) === i) exits.add(on(r[0], b));
      // A rider can wait on a leaf until either end of the tide, without using a jump.
      const starts = i < fixed ? [0] : [0, 2*g.TIDE.beat];
      for (const start of starts) for (const [x, d, kind] of moves) for (const wait of kind === 'dash' || kind === 'combo' ? [6, 24] : [0]) {
        if (G.mapId !== id) { g.loadMap(id, x, sy); G.mons.length = 0; }
        if (m.pads) G.tide = g.tideAt(start);
        g.settle(p, Math.max(21, Math.min(m.w - 21, x)), i < fixed ? sy : G.tide.y);
        G.bank = [130, GROUND]; release(); g.clearInput();
        const code = d < 0 ? 'ArrowLeft' : 'ArrowRight', twice = () => { keys[code] = false; tap(code); tap(code); keys[code] = true; };
        if (kind === 'drop') pressed.ArrowDown = true;
        else {
          p.vx = d * p.spd; keys[code] = true;
          if (kind === 'combo') { twice(); frame(1 / 60); }
          keys.ArrowUp = pressed.ArrowUp = kind !== 'step';
        }
        for (let n = 0, air = false; n < 300 && !(air && p.ground); n++) {
          if (n === wait && kind !== 'jump' && d && !p.ground) twice();
          frame(1 / 60); air ||= !p.ground;
        }
        if (G.mapId === id && !G.washT) exits.add(on(p.x, p.y));
        G.washT = 0;
      }
      for (const n of exits) seen.add(n);
    }
    release();
    return (x, y = GROUND) => seen.has(on(x, y));
  };
  // The main roads work before any movement upgrades. Every terrace has a way up on foot or by rope.
  for (const [id, m] of Object.entries(g.MAPS)) if (!m.wild && !m.room) {
    runner();
    const can = reach(id, 130);
    for (const [x,y,w] of m.plats) assert(can(x+w/2,y), id+' unreachable terrace '+[x,y,w]);
    if (m.top) {
      const highest = Math.min(...m.plats.map(q=>q[1]));
      g.loadMap(id, m.plats.find(q=>q[1]===highest)[0]+40,highest);
      assert(G.camY===m.top && highest-G.camY>=220, id+' headroom at the summit');
    }
  }
  // Side roads. No way in strands the hero, every ledge can be stood on, and a chest or a way out asks for exactly the skill its mark names:
  // dash 1 needs a dash in the air, dash 2 needs the dash, the jump and the second dash. A chest with no mark needs neither, and a way out with no mark needs one dash at most.
  for (const [id, m] of Object.entries(g.MAPS)) if (m.wild) {
    runner();
    const ways = [...new Set(Object.values(g.MAPS).flatMap(o => [...o.portals, ...(o.sinks || [])].filter(q => q.to === id).map(q => q.tx + ',' + (q.ty || GROUND))))].map(w => w.split(',').map(Number));
    const most = Math.max(1, ...[...(m.chests || []), ...m.portals].map(c => c.dash || 0));
    const can = ways.map(w => Array.from({ length: most + 1 }, (_, level) => reach(id, ...w, level)));
    const inside = new Set(Object.values(g.MAPS).filter(o => o.room).flatMap(o => o.portals.filter(q => q.to === id).map(q => q.tx + ',' + (q.ty || GROUND)))); // whoever leaves a dungeon has made the climb to its door
    const some = (level, x, y) => can.some((c, n) => !inside.has(ways[n].join()) && c[level](x, y));
    for (const [n, c] of can.entries()) for (const q of m.portals) assert(c[q.dash || 1](q.x, q.y), `${id}: from ${ways[n]} the way to ${q.to} can be reached`);
    for (const q of m.portals) assert(!q.dash || !some(q.dash - 1, q.x, q.y), `${id}: the way to ${q.to} asks for its mark`);
    assert(can.every(c => m.portals.some(q => !q.dash && c[1](q.x, q.y))), `${id}: some way out needs one dash at most`);
    for (const q of m.plats) assert(some(most, q[0] + q[2] / 2, q[1]), `${id}: platform ${q} can be reached`);
    for (const n of m.npcs || []) assert(some(0, n.x, n.y), `${id}: ${n.id} can be reached`);
    for (const c of m.chests || []) {
      const need = c.dash || 0;
      assert(some(need, c.x, c.y), `${id}: chest ${c.id} can be reached`);
      assert(!need || !some(need - 1, c.x, c.y), `${id}: chest ${c.id} asks for ${need > 1 ? 'the dash, the jump and the second dash' : 'the dash'}`);
    }
  }
  // Quest spots: every one can be stood on by a hero who knows the dash, from the ways into its map.
  for (const [id, q] of Object.entries(g.QUESTS)) for (const s of q.steps) if (s.find) {
    runner();
    const ways = Object.values(g.MAPS).filter(o => !o.room).flatMap(o => o.portals.filter(o => o.to === s.map).map(o => [o.tx, o.ty || GROUND])), can = ways.map(w => reach(s.map, ...w, 2));
    for (const [x, y] of s.spots) assert(can.some(c => c(x, y)), `${id}: the ${s.find} at ${x}, ${y} can be reached`);
  }
  // Deep water. Ways in and out stand on a bank, and no walker is asked to cross it.
  for (const [id, m] of Object.entries(g.MAPS)) if (m.pits) {
    const wet = x => m.pits.some(([a, b]) => x >= a && x <= b);
    assert(m.pits.every(([a, b], i) => a < b && a > 20 && b < m.w - 20 && (!i || a > m.pits[i - 1][1])), `${id}: the spans of deep water are in order, inside the map`);
    for (const q of m.portals) assert(q.y < GROUND || !wet(q.x), `${id}: the way to ${q.to} stands on a bank`);
    for (const o of Object.values(g.MAPS)) for (const q of o.portals) if (q.to === id) assert(q.ty < GROUND || !wet(q.tx), `${id}: the way in from ${o.name} stands on a bank`);
    for (const [type, , x0, x1, , at] of m.spawns) assert(g.MON[type].fly || at < GROUND || (at === GROUND && !wet(x0) && !wet(x1) && !m.pits.some(([a]) => a > x0 && a < x1)), `${id}: ${type} keeps to a bank or a stone`);
  }
  { // A fall carries the hero back to the last bank they stood on, for half of their health and never a knockout. Nothing else in the map changes.
    const p = runner('race', 130), owl = g.spawnMon('owl', 2000, 2000, 100), fall = () => { p.x = 620; p.y = 300; p.ground = false; step(1); };
    const paid = () => Math.abs(p.hp - p.maxHp * 0.5) < 2; // health comes back slowly while the hero stands
    fall(); assert(p.x === 130 && p.y === GROUND && p.ground && paid() && G.mons.includes(owl) && G.mapId === 'race', 'a fall into deep water carries the hero back to the bank');
    p.hp = 1; fall(); assert(p.x === 130 && p.hp >= 1 && p.hp < 2, 'deep water never knocks the hero out');
    p.hp = p.maxHp; keys.ArrowRight = true; step(1.2); release(); assert(p.x >= 200 && p.x < 300 && paid(), 'walking off the bank is a fall too, and the hero comes back away from the brink');
    p.x = 2400; p.y = GROUND; p.ground = true; step(0.1); fall(); assert(Math.abs(p.x - 2400) < 10, 'the far bank is the bank of a hero who crossed');
    g.loadMap('race', 2470); G.mons.length = 0; fall(); assert(p.x === 2470, 'the far bank is the way in for a hero who came from there');
    p.x = 1300; p.y = 345; p.ground = true; step(0.1); pressed.KeyT = true; frame(1 / 60); assert(G.mapId === 'town', 'a return portal opens from a stone');
    pressed.KeyT = true; frame(1 / 60); assert(G.mapId === 'race' && p.x === 1300 && p.y === 345, 'and brings the hero back to it');
    G.mons.length = 0; fall(); assert(p.x === 2470, 'a return portal is no new way in');
    const kill = (x, y) => { const q = g.spawnMon('moth', x, x, y); g.hitMon(q, 1e6); return G.drops.at(-1); };
    assert(kill(620, 300).got > 0 && !kill(1300, 300).got, 'loot over deep water flies to the hero, and loot over a stone lands on it');
    g.loadMap('race', 130); G.mons.length = 0; const puff = g.spawnMon('puff', 200, 200, GROUND); p.x = 370; p.y = 345; puff.aggro = 9; step(3);
    assert(puff.x <= 300, 'a walker on the bank does not follow the hero over deep water');
    g.loadMap('meadow', 130); G.mons.length = 0; const free = g.spawnMon('puff', 200, 200, GROUND); p.x = 520; free.aggro = 9; step(3);
    assert(free.x > 300, 'on a whole floor it still does');
  }
  { // One span of the Gallery's water is a way down. It costs nothing, and the place under it is on no list until the hero has been there.
    for (const m of Object.values(g.MAPS)) for (const s of m.sinks || []) {
      // A hatch admits a dry upper road. The full fall below its moving deck must be unobstructed.
      const hatch = m.rafts?.find(([x,w]) => x >= s.x0 && x+w <= s.x1);
      const clearFrom = hatch ? g.DECK.y - 96 : -Infinity;
      assert(g.MAPS[s.to].hidden && m.pits.some(([a,b]) => s.x0 >= a && s.x1 <= b) &&
        !m.plats.some(([x,y,w]) => y >= clearFrom && x < s.x1 && x+w > s.x0), `${m.name}: an open drop into a hidden place`);
    }
    const p = runner('gallery', 130); G.mons.length = 0;
    assert(!p.seen.includes('tidewell') && !Object.values(g.MAPS).some(m => m.portals.some(q => q.to === 'tidewell')), 'no road leads to the hidden place');
    p.x = 710; p.y = 300; p.ground = false; step(1);
    assert(G.mapId === 'tidewell' && p.hp === p.maxHp && p.ground && p.seen.includes('tidewell'), 'the way down costs nothing');
    assert(g.arrival('tidewell')[0] === 160, 'travel knows the way back there');
  }
  // The dungeon. A quest opens its door. The run takes the hero's level, each room keeps its rule, and a room is no place on the map.
  for (const [id, m] of Object.entries(g.MAPS)) if (m.room) {
    runner();
    const spec = g.DUNGEONS[m.room], i = spec.rooms.indexOf(id), door = m.portals.filter(q => q.door), can = [0, 1].map(level => reach(id, 130, GROUND, level));
    assert(i >= 0 && door.length === 1 && m.portals.length === 1 && !m.wild && !m.zone, `${id}: a room of its dungeon, with one door`);
    assert(i < spec.rooms.length - 1 ? door[0].to === spec.rooms[i + 1] && door[0].tx === 130 : !g.MAPS[door[0].to].room, `${id}: the door leads to the next room, and the last one leads out`);
    assert(can[m.pits ? 1 : 0](door[0].x), `${id}: the door can be reached${m.pits ? ' with one dash at most' : ' with plain jumps'}`);
    for (const q of m.plats) assert(can[1](q[0] + q[2] / 2, q[1]), `${id}: platform ${q} can be reached`);
    assert([...m.spawns, ...(m.waves || []).flat()].every(q => q[2] >= 400 && g.MON[q[0]]) && (m.clear === false) === !!m.pits, `${id}: no foe stands at the way in, and only a crossing has an open door`);
    for (const [x, y] of m.beacons || []) assert(m.clear !== false && m.burn > 0 && can[1](x, y), `${id}: a beacon stands where the hero can`);
    assert(!m.waves || (m.clear !== false && m.waves.every(w => w.length)), `${id}: only a sealed room has waves`);
  }
  {
    const p = runner('cave', 2080, 260), door = g.MAPS.cave.portals.find(q => q.dungeon), spec = g.DUNGEONS[door.dungeon], quest = door.after;
    const use = () => { pressed.KeyE = true; frame(1 / 60); }, at = x => { p.x = x; p.y = GROUND; p.ground = true; p.vx = p.vy = 0; };
    // The open door asks how the hero goes in (ui.js: a menu, checked in tools/menus.js). Here the answer is given straight away.
    const enter = (lvl, party) => { p.lvl = lvl; g.calcStats(p); p.hp = p.maxHp; g.loadMap('cave', 2080, 260); G.mons.length = 0; if (g.portalLock(door, p)) use(); else { p.unsealed = ['vein']; g.startRun(door.dungeon, party); } return G.hunt; };
    const toBoss = h => { h.room = spec.rooms.length - 1; g.loadMap(spec.rooms.at(-1), g.MAPS[spec.rooms.at(-1)].arena + 130, GROUND, null, h); return G.mons.find(m => m.d.boss); };
    const fell = m => { m.seal.phase = 'open'; m.hp = 1; g.hitMon(m, 1e6); };
    assert(g.QUESTS[quest] && spec.rooms.length === 7 && spec.par === 600 && g.portalLock(door, p) && !enter(34) && G.mapId === 'cave', 'the door is sealed before its quest');
    p.quests[quest] = { step: 4, n: 0 }; G.log = []; assert(!g.questAnswer(quest, 1) && g.questOn(p, quest) && g.questAnswer(quest, 0) && G.log.some(o => o.s === 'A sealed door has opened in Glowcave.') && !g.portalLock(door, p), 'the quest opens it and says so');
    let h = enter(34);
    assert(G.mapId === 'vein1' && h.spec === spec && h.lvl === 34 && h.stars === 1 && h.lives === 3 && !p.seen.includes('vein1'), "the door starts a run at the hero's level");
    assert(G.mons.length && G.mons.every(m => m.d.lvl === 34), 'the foes of a room take that level');
    const crag = G.mons.find(m => m.type === 'crag').d, wild = g.wildStats(g.MON.crag, 34);
    assert(crag.hp === Math.round(wild.hp * g.RUN.hp) && crag.atk === Math.round(wild.atk * g.RUN.atk) * 2 && crag.xp === wild.xp, 'a foe of a run is tougher than the same foe in the wild'); // Normal doubles the attack of every plain foe
    at(G.map.portals[0].x); use(); assert(G.mapId === 'vein1', 'a door is sealed while a foe stands');
    // A sealed room can hold waves. The door waits for the last one, also while the next is on its way.
    const wipe = () => { for (const m of [...G.mons]) g.hitMon(m, 1e6); G.haz.length = 0; };
    const first = G.mons.length; G.log = []; wipe();
    assert(h.wave === 1 && !G.mons.some(m => !m.dead) && g.roomFoes() === 7 && G.log.some(o => o.s === 'Wave 2 of 2!') && !G.log.some(o => o.s.startsWith('The room is clear')), 'the last foe of a wave calls the next one');
    use(); assert(G.mapId === 'vein1' && g.huntGoal(h).includes('wave 2/2 · 7 foes'), 'the door stays sealed while a wave is on its way');
    step(g.RUN.wave + 0.1); assert(G.mons.filter(m => !m.dead).length === 7 && first === 12 && !G.respawns.length && G.mons.every(m => m.dead || m.d.lvl === 34), 'the wave comes in at the level of the run');
    wipe();
    assert(!g.roomFoes() && !G.respawns.length && G.log.some(o => o.s.startsWith('The room is clear')), 'the last wave opens the door, and no foe comes back in a run');
    use(); assert(G.mapId === 'vein2' && G.hunt === h && h.room === 1, 'the clear room lets the hero on, with the run');
    p.x = 450; p.y = 300; p.ground = false; step(1); assert(p.x === 130 && G.mapId === 'vein2' && G.hunt === h, "a fall in the crossing goes back to that room's door");
    at(G.map.portals[0].x); use(); assert(G.mapId === 'vein3' && h.room === 2 && g.roomFoes() > 0, 'the crossing room has an open door');
    const coins = p.coins; g.hurtPlayer(1e6, 1);
    assert(G.mapId === 'vein3' && G.hunt === h && h.lives === 2 && h.falls === 1 && p.hp === p.maxHp && p.x === 130 && g.roomFoes() > 0, 'a knockout starts the room again');
    g.hurtPlayer(1e6, 1); g.hurtPlayer(1e6, 1); assert(G.mapId === 'town' && !G.hunt && p.coins === coins, 'the third knockout ends the run and costs no coins');
    h = enter(34); pressed.KeyT = true; frame(1 / 60); assert(G.mapId === 'town' && !G.hunt && !G.returnTrip, 'T leaves the run for good');
    h = enter(34); let boss = toBoss(h); const story = g.MON.golem, bag = p.bag.length, crystals = p.crystals;
    assert(boss.d.lvl === 34 && boss.d.hp > story.hp * 2 && boss.d.atk > story.atk * 1.3, 'the boss of the run grows with the level');
    at(G.map.portals[0].x); use(); assert(G.mapId === 'vein5', 'the last door is sealed too');
    h.t = 100; fell(boss); const prize = p.bag.at(-1);
    assert(boss.dead && h.done && h.rank === 'S' && p.crystals === crystals + 1 && p.coins > coins, 'the boss ends the run, and the run pays');
    assert(h.coins > 0 && h.prize === prize.s); g.draw();
    assert.deepStrictEqual(p.runs.vein, { clears: 1, best: 100, rank: 'S' });
    assert(p.bag.length === bag + 1 && prize.r === 3 && prize.t === 5 && prize.stars === 1 && g.itemLevel(prize) === 30, 'the first clear pays the best rarity, with the star of its level');
    assert(G.drops.some(d => d.k === 'gear' && d.it.stars === 1 && spec.sets.includes(d.it.set)) && spec.sets.includes(prize.set), 'the boss drops star gear of a set of this dungeon');
    step(0.5); assert(Math.round(h.t) === 100, 'the clock stops with the run');
    // A deep run: after the first clear, with its own record.
    { p.lvl = 34; g.calcStats(p); const plain = h.spec, base = boss.d; g.startRun('vein', false, true); let d = G.hunt;
      assert(d.deep && d.spec === plain && G.mons.find(m => m.type === 'crag').d.hp === Math.round(crag.hp * g.DEEP.hp) && G.mons.find(m => m.type === 'crag').d.atk > crag.atk, 'a deep run has tougher foes'); g.draw();
      const b = toBoss(d); assert(b.d.hp === Math.round(base.hp * g.DEEP.hp) && b.seal.enraged && b.seal.double, 'and its boss starts in the second phase');
      d.t = 200; fell(b); const left = G.drops.filter(o => o.k === 'gear').map(o => o.it);
      assert(d.done && left.length === 2 && left.every(o => o.r >= 3) && spec.sets.includes(left[0].set) && g.GEAR_CATALOG[left[1].id].boss === 'golem' && p.runs[g.deepKey('vein')].best === 200 && p.runs.vein.best === 100, 'its boss leaves an Epic piece of a set and one of its own, and the records stay apart');
      G.slot = 0; g.save(); assert(g.loadSave().runs[g.deepKey('vein')].rank === 'S', 'a save keeps the deep record');
      const fresh = p.runs; p.runs = {}; g.startRun('vein', false, true); assert(!G.hunt.deep, 'a hero who has not cleared the dungeon gets the plain run'); p.runs = fresh;
      p.bag.length = Math.min(p.bag.length, g.BAG_MAX); G.hunt = h; g.loadMap('vein5', g.MAPS.vein5.portals[0].x, GROUND, null, h); }
    at(G.map.portals[0].x); use(); assert(G.mapId === 'cave' && !G.hunt && p.x === 2080 && p.y === 260, 'the last door leads out');
    h = enter(57); boss = toBoss(h); h.falls = 2; h.t = 999; const owned = () => p.bag.length + Object.values(p.eq).filter(Boolean).length, own = owned(); fell(boss);
    assert(h.stars === 4 && h.rank === 'B' && owned() === own + 1, 'a later clear pays the boss piece and no first prize');
    assert.deepStrictEqual(p.runs.vein, { clears: 2, best: 100, rank: 'S' }, 'the record keeps the best time and rank');
    const top = G.drops.find(d => d.k === 'gear' && d.it.stars === 4).it;
    assert(g.itemLevel(top) === g.STAR_LVL[3] && g.gearStat(top) > g.gearStat({ ...top, stars: 3 }), 'the fourth star drops only here, past the Hunts');
    p.bag.push(top); G.slot = 0; g.save(); const saved = g.loadSave();
    assert(saved.bag.at(-1).stars === 4 && saved.runs.vein.clears === 2 && saved.runs.vein.rank === 'S' && !saved.seen.some(id => g.MAPS[id].room), 'a save keeps the record and the gear');
    h = enter(5); assert(h.lvl === spec.level && h.stars === 0 && !h.allies && G.mons.every(m => m.d.lvl === spec.level), 'a low hero meets the lowest level of the dungeon');
    // A party run: one companion of each other class at the level of the run. Their hits are their own, the kills are the hero's, and the foes are tougher.
    const alone = G.mons[0]; h = enter(5, true); const mates = h.allies, same = G.mons.find(m => m.type === alone.type);
    assert(mates.length === 2 && mates[0].cls !== mates[1].cls && mates.every(a => a.cls !== p.cls && a.lvl === spec.level && a.atk > g.newPlayer(a.cls).atk), 'a party run sends a hero of each other class at its level');
    assert(same.d.hp === Math.round(alone.d.hp * g.PARTY.hp) && same.d.atk === alone.d.atk, 'its foes have more health and hit the same');
    G.mons.length = 0; step(0.5); assert(mates.every(a => a.y === GROUND && Math.abs(a.x - p.x) < 100), 'the companions stand by the hero');
    p.x = 400; p.y = 345; p.ground = true; step(0.6); assert(mates.every(a => a.y === 345 && a.x >= 300 && a.x <= 520 && a.ground), "they leap to the hero's footing");
    const prey = g.spawnMon('moth', p.x + 150, p.x + 150, 300), hurt = p.hurtN; prey.hp = 1; p.xp = 0; p.atkT = 9; step(2);
    assert(prey.dead && p.xp > 0 && p.hurtN === hurt && !G.freeze, 'a companion strikes with its own hand, and the kill is the hero’s');
    g.hurtPlayer(1e6, 1); assert(G.hunt === h && mates.every(a => Math.abs(a.x - p.x) < 100), 'a knockout starts the room again for the whole party');
    g.loadMap('town', 680);
  }
  for (const [id, m] of Object.entries(g.MAPS)) if (m.wild && m.top) {
    const p = runner(); p.lvl = 30; g.calcStats(p);
    g.loadMap(id, ...g.arrival(id));
    const giant = m.spawns.find(q => q[6]);
    assert.deepStrictEqual(G.mons.filter(q => q.d.elite).map(q => q.type), [giant[0]], `${id}: the Giant waits, and only one`);
    assert(G.mons.every(q => q.d.lvl === Math.max(30, m.wild) && (q.d.fly || q.y === q.zone[2])), `${id}: every monster at the hero's level, on its own surface`);
    p.lvl = 1; g.loadMap(id, ...g.arrival(id)); assert(G.mons.every(q => q.d.lvl === m.wild), `${id}: never below its own level`);
    // The view: the summit in sight, a jump that does not move it, and a long fall that never loses the hero.
    const top = m.plats.reduce((a, q) => q[1] < a[1] ? q : a);
    g.loadMap(id, top[0] + top[2] / 2, top[1]); G.mons.length = 0; step(1.5);
    const view = G.camY, screen = () => p.y - G.camY;
    assert(p.ground && view === m.top && screen() >= 220 && screen() <= 420, `${id}: the highest ledge is in view, with sky above it for a full jump`);
    keys.ArrowUp = pressed.ArrowUp = true; step(0.3); assert(!p.ground && G.camY === view, `${id}: a jump does not move the view`); release();
    const lower = m.plats.find(q => q[1] - m.top > 500 && q[1] < 0); g.loadMap(id, lower[0] + lower[2] / 2, lower[1]); G.mons.length = 0; step(1.5);
    const rest = G.camY; keys.ArrowDown = pressed.ArrowDown = true; step(1.5); assert(Math.abs(G.camY - rest - 150) < 1 && p.ground && p.y === lower[1], `${id}: holding Down looks below`);
    release(); step(1.5); assert(Math.abs(G.camY - rest) < 1, `${id}: and the view comes back`);
    g.loadMap(id, top[0] + top[2] / 2, top[1]); G.mons.length = 0; step(1.5); keys.ArrowUp = pressed.ArrowUp = true; step(0.3); release();
    p.dropT = 9; let seenAll = true; for (let n = 0; n < 240 && p.y < GROUND; n++) { frame(1 / 60); seenAll &&= screen() >= 109.9 && screen() <= GROUND; } // never lower on the screen than the ground of a plain map
    step(1); assert(seenAll && p.y === GROUND && G.camY === 0, `${id}: a long fall stays in view and ends on the plain ground view`);
    // Loot over a drop comes to the hero. Loot with a floor near it falls as usual.
    const coins = p.coins, kill = (x, y) => { const q = g.spawnMon('moth', x, x, y); g.hitMon(q, 1e6); return G.drops.at(-1); };
    const depth = (x, y) => Math.min(GROUND, ...m.plats.filter(q => x > q[0] && x < q[0] + q[2] && q[1] >= y).map(q => q[1])) - y;
    let spot; for (let x = 40; x < m.w && !spot; x += 20) for (let y = m.top + 200; y < 0 && !spot; y += 40) if (depth(x, y) > 300) spot = [x, y];
    assert(spot && kill(...spot).got > 0 && p.coins > coins, `${id}: loot over a drop flies to the hero`);
    assert(!kill(top[0] + top[2] / 2, top[1] - 40).got, `${id}: loot above a ledge lands on it`);
    // A wild chest pays at the hero's level.
    p.lvl = 30; p.chests = []; p.bag = []; g.loadMap(id, m.chests[0].x, m.chests[0].y); G.mons.length = 0; tap('KeyE');
    assert(p.chests.includes(m.chests[0].id) && p.bag[0].t === 5, `${id}: its chests pay at the hero's level`);
    g.draw();
  }
  const p = runner(); p.lvl = 30; g.loadMap('meadow', 400);
  assert(G.camY === 0 && G.mons.every(q => q.d.lvl === g.MON[q.type].lvl), 'a main field keeps fixed levels and starts at ground height');
  keys.ArrowUp = pressed.ArrowUp = true; step(0.3); assert(G.camY === 0); release();
}

// One ability per class: Brace and a timed deflect for the Knight, Gather and Surge for the Mage, Skyhop for the Ranger.
{
  const { BRACE, GATHER } = g;
  const hero = cls => { release(); const p = G.p = g.newPlayer(cls); p.lvl = 20; g.calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp; g.loadMap('meadow', 600); G.mons.length = 0; p.face = 1; return p; };
  const blow = 100, hold = () => { keys.KeyZ = true; frame(1 / 60); };
  let p = hero('knight');
  const full = blow - p.def, foe = g.spawnMon('puff', 640, 640); foe.face = -1; foe.hp = 1e6;
  hold(); assert(p.brace && p.deflectT > 0, 'the shield goes up with a short deflect window');
  g.draw(); g.hurtPlayer(blow, -1, false, foe);
  assert(G.fx.some(o => o.k === 'deflect')); g.draw();
  assert(p.hp === p.maxHp && p.ground && foe.stun >= BRACE.stun && p.riposteT > 0, 'a deflect costs nothing and stuns the attacker');
  let hp = foe.hp; g.hitMon(foe, 1); const strong = hp - foe.hp;
  step(BRACE.riposte + 0.1); foe.stun = 9; foe.face = -1; hp = foe.hp; g.hitMon(foe, 1);
  assert.strictEqual(strong, Math.round((hp - foe.hp) * (1 + BRACE.bonus)), 'hits after a deflect deal more for a moment');
  G.mons.length = 0; step(0.4); assert(p.brace && p.deflectT <= 0, 'the deflect window closes while the shield stays up');
  g.hurtPlayer(blow, -1);
  assert(G.fx.some(o => o.k === 'shieldHit')); g.draw();
  assert.strictEqual(p.maxHp - p.hp, Math.round(full * (1 - BRACE.cut)), 'a braced hit from the front loses most of its damage');
  assert(p.ground && p.vy === 0 && p.hurtT < 0.75, 'and it does not push the Knight');
  keys.ArrowRight = true; keys.Space = pressed.Space = true; step(0.5);
  assert(p.vx > 0 && p.vx <= p.spd * BRACE.slow + 1 && !G.shots.length && p.swing <= 0, 'a braced Knight walks slowly and does not attack');
  keys.ArrowRight = keys.Space = false; step(0.3); hp = p.hp; g.hurtPlayer(blow, 1);
  assert(hp - p.hp === full && !p.ground, 'the shield does not cover the back');
  step(1.5); keys.KeyZ = false; frame(1 / 60); hold(); assert(p.brace && p.deflectT <= 0, 'a shield that just went down cannot deflect');
  keys.KeyZ = false; step(BRACE.rest + 0.1); hold(); assert(p.deflectT > 0, 'a rested shield can');
  keys.ArrowUp = pressed.ArrowUp = true; step(0.2); assert(!p.ground && !p.brace, 'no brace in the air');
  tap('ArrowUp'); assert(!p.hop, 'a Knight has no second jump');

  p = hero('mage'); p.mp = 0; hold(); assert(p.gather && !p.brace, 'only the Knight braces');
  step(1); assert(p.mp > p.maxMp * GATHER.mp && p.mp < p.maxMp * (GATHER.mp + 0.05), 'gathering restores mana fast');
  const spell = g.CLASSES.mage.skills[0].id; p.skills[spell] = 1; keys.KeyC = true; step(0.3); keys.KeyC = false; assert(!(p.cdT[spell] > 0) && p.swing <= 0, 'no casting while gathering');
  g.draw();
  keys.ArrowRight = true; frame(1 / 60); assert(!p.gather && p.gatherT === 0, 'a step ends the charge'); keys.ArrowRight = false;
  assert(G.fx.some(o => o.k === 'scatter')); g.draw();
  step(0.3); hold(); step(1); g.hurtPlayer(10, 1); frame(1 / 60); assert(!p.gather && p.gatherT === 0 && p.surgeT <= 0, 'a hit ends the charge');
  keys.KeyZ = false; step(1.5); assert(p.ground); hold(); step(GATHER.time - 0.2); assert(p.surgeT <= 0); step(0.4); assert(p.surgeT > 0, 'a full charge starts a Surge');
  keys.KeyZ = false; frame(1 / 60);
  assert(G.fx.some(o => o.k === 'surge')); g.draw();
  const dummy = g.spawnMon('puff', 640, 640); dummy.face = -1; dummy.stun = 99; dummy.hp = 1e6; hp = dummy.hp; g.hitMon(dummy, 1); const surged = hp - dummy.hp;
  p.surgeT = 0; dummy.face = -1; hp = dummy.hp; g.hitMon(dummy, 1);
  assert.strictEqual(surged, Math.round((hp - dummy.hp) * (1 + GATHER.bonus)), 'a Surge adds damage');

  p = hero('ranger'); keys.ArrowUp = pressed.ArrowUp = true; step(0.3); assert(!p.ground);
  tap('ArrowUp'); assert(p.hop === 1 && p.vy < -500, 'a Ranger jumps again in the air');
  assert(G.fx.some(o => o.k === 'skyhop')); g.draw();
  let vy = p.vy; tap('ArrowUp'); assert(p.vy > vy, 'once per jump');
  let top = GROUND; for (let i = 0; i < 180 && !p.ground; i++) { top = Math.min(top, p.y); frame(1 / 60); }
  assert(p.ground && !p.hop && GROUND - top > 170, 'the second jump clears two tiers');
  release(); p.story.hoarfang = true; keys.ArrowUp = pressed.ArrowUp = true; step(0.3); tap('ArrowUp'); step(0.2); tap('ArrowUp');
  assert.strictEqual(p.hop, 2, 'Glass Step gives a Ranger one more'); vy = p.vy; tap('ArrowUp'); assert(p.vy > vy);
  release(); for (const cls in g.CLASSES) assert(g.ABILITY[cls].desc && g.ABILITY[cls].icon, cls + ' has a class ability');
}

// The Bell Diver, halfway down The Drowned Vein: an anchor to jump twice, and a flood with one dry place.
{
  const p = runner('cave', 2080, 260), D = g.DIVER; p.lvl = 15; p.unsealed = ['vein']; g.calcStats(p); g.startRun('vein'); const h = G.hunt;
  const until = (m, phase, act) => { for (let i = 0; i < 1500 && m.seal.phase !== phase; i++) { act?.(); frame(1 / 60); } assert(m.seal.phase === phase, `the Bell Diver reaches ${phase}`); };
  const A = g.MAPS.vein4.arena, put = (x, y = GROUND) => { p.x = A + x; p.y = y; p.vx = p.vy = 0; p.ground = true; };
  const meet = () => { h.room = 4; h.lives = 3; g.loadMap('vein4', g.MAPS.vein4.arena + 130, GROUND, null, h); release(); p.hp = p.maxHp = 1e6; p.hurtT = 0; return G.mons.find(m => m.type === 'diver'); };
  let m = meet(); const guards = g.roomFoes() - 1; assert(m && guards === 11 && /boss falls/.test(g.portalLock(G.map.portals[0], p)), 'he holds the door behind his guards');
  put(500); until(m, 'haul'); g.draw(); put(500); let hurt = p.hurtN; until(m, 'throw'); g.draw(); assert(G.haz.some(o => o.art === 'anchor')); until(m, 'rest'); assert(p.hurtN > hurt, 'a hero who stands still is struck, and gets no opening');
  m = meet(); put(500); until(m, 'haul'); put(500, 345); p.hurtT = 0; until(m, 'throw'); assert(G.haz.find(o => o.art === 'anchor').y === 345, 'the anchor flies at the tier of the hero');
  m = meet(); put(500); until(m, 'haul'); hurt = p.hurtN;
  const jump = () => { const a = G.haz.find(o => o.art === 'anchor'); keys.ArrowUp = !!a && (p.x - a.x) * a.vx > 0 && Math.abs(p.x - a.x) < 95; if (keys.ArrowUp && p.ground) pressed.ArrowUp = true; };
  until(m, 'open', jump); release(); assert(p.hurtN === hurt && /chain/.test(m.seal.cue), 'two clean jumps wind him in his own chain'); g.draw();
  until(m, 'flood'); g.draw(); const [x, y] = m.seal.air; assert(Math.abs(x - p.x) > 130 && Math.abs(x - p.x) < 600); hurt = p.hurtN; put(x - A, y); until(m, 'drown'); g.draw(); until(m, 'open'); assert(p.hurtN === hurt, 'the air bell is dry');
  until(m, 'flood'); put(m.seal.air[0] > A + 700 ? 200 : 1200); p.hurtT = 0; hurt = p.hurtN; until(m, 'rest'); assert(p.hurtN === hurt + 1, 'and the rest of the room is not');
  m = meet(); m.hp = m.d.hp * 0.4; m.seal.n = 1; until(m, 'flood'); const dry = m.seal.air, enter = ([x, y]) => put(x - A, y); enter(dry); until(m, 'drown'); until(m, 'flood'); assert(m.seal.air !== dry, 'hurt, he empties the first bell'); enter(m.seal.air); until(m, 'drown'); until(m, 'open');
  m.hp = 1; g.hitMon(m, 1e6); assert(m.dead && !h.done && g.roomFoes() === guards && !g.portalLock(G.map.portals[0], p) && G.drops.some(d => d.k === 'gear' && h.spec.sets.includes(d.it.set)), 'his fall opens the door, and the run goes on');
  // The gear of a Hunt or run boss is never left behind, not even with a full bag.
  g.loadMap('town', 680); p.lvl = 30; g.calcStats(p); assert(g.startHunt(1)); p.bag = Array.from({ length: g.BAG_MAX }, () => ({ s: 'hat', t: 0, r: 0 })); G.hunt.n = G.hunt.spec.goal; G.hunt.relics = G.hunt.spec.relics; g.performHuntRitual(); g.enterArena();
  g.settle(p, G.map.arena + 130, GROUND); const ram = G.mons.find(q => q.d.boss); ram.seal.phase = 'open'; ram.hp = 1; g.hitMon(ram, 1e6); assert(p.bag.length === g.BAG_MAX + 1 && p.bag.at(-1).stars === 1 || p.eq[G.drops.find(d => d.k === 'gear').it.s]?.stars === 1, 'a full bag still takes the gear of a Hunt boss');
  g.loadMap('town', 680);
}

// The First Hearth: beacons that have to be lit in order, and a dragon with three answers.
{
  const p = runner('crags', g.MAPS.roost5.portals[0].tx, -675), door = g.MAPS.crags.portals.find(q => q.dungeon === 'roost'), spec = g.DUNGEONS.roost, D = g.DRAGON;
  p.lvl = 50; assert(/cleared The Bellfoundry/.test(g.portalLock(door, p)), 'the third dungeon waits for the second');
  p.runs.foundry = { clears: 1, best: 500, rank: 'A' }; p.lvl = 49; assert(/level 50/.test(g.portalLock(door, p))); p.lvl = 50; assert(!g.portalLock(door, p));
  for (const s of g.SLOTS) p.eq[s] = { s, t: 5, r: 1 };
  p.unsealed = ['roost'];
  g.calcStats(p); p.hp = p.maxHp; g.startRun('roost'); const h = G.hunt;
  const room = i => { h.room = i; g.loadMap(spec.rooms[i], 130, GROUND, null, h); release(); }, put = (x, y = GROUND) => { p.x = x; p.y = y; p.vx = p.vy = 0; p.ground = true; };
  room(1); const m = G.map, exit = m.portals[0], light = i => { put(...m.beacons[i]); step(0.05); };
  assert(m.beacons.length === 6); light(1); assert(h.lit === 0, 'beacons are lit in order');
  for (const q of G.mons) q.dead = true; step(0.05); assert(!g.roomFoes() && /beacon/.test(g.portalLock(exit, p)) && /beacon 1\/6/.test(g.huntGoal(h)), 'the door waits for the beacons, not only for the foes');
  light(0); light(1); assert(h.lit === 2); put(130); step(m.burn); assert(h.lit === 0 && G.log.some(o => /went out/.test(o.s)), 'a beacon that dies puts the others out');
  g.draw(); m.beacons.forEach((_, i) => light(i)); assert(h.lit === m.beacons.length && !g.portalLock(exit, p), 'all of them open the door'); step(m.burn + 1); assert(h.lit === m.beacons.length, 'and then they burn on'); g.draw();
  // Breath: no ledge and no jump clears it. A dash does.
  const fight = () => { room(4); put(G.map.arena + 130); p.hp = p.maxHp = 1e6; p.hurtT = 0; const b = G.mons.find(q => q.d.boss); return [b, b.seal]; };
  const until = (q, phase, most = 12) => { for (let i = 0; i < most * 60 && q.phase !== phase; i++) frame(1 / 60); assert(q.phase === phase, `the dragon reaches ${phase}`); };
  const fire = () => G.haz.find(o => o.art === 'fire');
  let [b, q] = fight(); assert(b.type === 'dragon' && b.d.lvl === 50 && q.phase === 'rest');
  until(q, 'inhale'); put(G.map.arena + 400, 345); g.draw(); until(q, 'breath'); assert(fire() && G.haz.length === 1); g.draw(); let hurt = p.hurtN;
  until(q, 'home'); assert(p.hurtN === hurt + 1, 'a ledge is no shelter from the wall of fire, and a hero it burns gets no opening');
  [b, q] = fight(); put(G.map.arena + 400); until(q, 'breath'); hurt = p.hurtN;
  while (fire().x - p.x > 60) frame(1 / 60);
  dash(1); until(q, 'open'); g.draw(); assert(p.hurtN === hurt && /out of breath/.test(q.cue), 'a dash goes through the fire, and the dragon is spent');
  const full = b.hp; p.atk = 50; p.crit = 0; g.hitMon(b, 1); assert(full - b.hp > 50, 'the open dragon takes the whole hit');
  // Dive: the shadow stops before the claws land.
  until(q, 'shadow', 20); put(G.map.arena + 400); g.draw(); until(q, 'dive'); hurt = p.hurtN; assert(Math.abs(b.x - (G.map.arena + 400)) < 1); g.draw(); frame(1 / 60); put(G.map.arena + 400 + D.reach + 20); until(q, 'open', 1); assert(p.hurtN === hurt && b.x === q.x && b.y === GROUND && /claws/.test(q.cue), 'a hero who leaves the mark finds it stuck there');
  until(q, 'rest'); assert(b.y === GROUND && Math.abs(b.x - (G.map.w - 220)) < 1, 'then it flies to the side away from the hero');
  // Under half health: two walls, then Gale Push blows across the arena and Dive leaves a lingering Ember Crater.
  [b, q] = fight(); b.hp = b.d.hp * 0.4; p.hurtT = 1e6; until(q, 'breath'); const seen = new Set(); for (let i = 0; i < 300 && q.phase === 'breath'; i++) { for (const o of G.haz) seen.add(Math.sign(o.vx)); frame(1 / 60); }
  assert(seen.size === 2, 'the second wall comes from the other side');
  until(q, 'gale', 20); g.draw(); p.hurtT = 0; put(G.map.arena + 600); const x0 = p.x; step(0.4);
  assert(p.x !== x0 && G.fx.some(o => o.k === 'galePush'), 'Gale Push blows the hero across the arena');
  p.hurtT = 1e6; until(q, 'dive', 20); until(q, 'open', 5);
  assert(G.haz.some(h => h.k === 'crater') && G.fx.some(o => o.k === 'emberCrater'), 'Dive leaves a lingering Ember Crater');
  b.seal.phase = 'open'; b.hp = 1; g.hitMon(b, 1); assert(b.dead && h.done && G.drops.some(d => d.k === 'gear' && spec.sets.includes(d.it.set)), 'the run ends, and the dragon drops a piece of a set of this dungeon');
  assert(G.sleeping?.x === b.x && !G.fx.some(o => o.k === 'die' && o.m === b), 'Auldcinder lies down at the last hit');
  g.draw(); const out = G.map.portals[0]; put(out.x); step(0.5); put(out.x); pressed.KeyE = true; step(0.1); assert(!G.sleeping && G.mapId === 'crags' && p.y === -675 && !G.mons.some(q => !q.d.fly && q.zone[2] === -675), 'the last door leads back to the climb, to a ledge with no foe on it');
  // The two sets.
  g.loadMap('meadow', 600); G.mons.length = 0; p.hurtT = 0; p.cdT.ember = p.cdT.gale = 0;
  const wear = set => { for (const s of g.SLOTS) p.eq[s] = { s, t: 5, r: 2, ...(set && { set }) }; g.calcStats(p); p.hp = p.maxHp; return [p.atk, p.crit]; }, [atk, crit] = wear();
  assert(wear('gale')[1] === crit + 8 && Math.abs(wear('ash')[0] / atk - 1.1) < 1e-9);
  g.hurtPlayer(1e6, 1); assert(G.mapId === 'meadow' && p.hp === Math.round(p.maxHp * g.SET_FX.ember), 'Last Ember: a fatal blow leaves the hero standing');
  g.hurtPlayer(1e6, 1); assert(G.mapId !== 'meadow', 'but not twice in a row');
  for (const set of ['gale', null]) {
    wear(set); g.loadMap('meadow', 600); G.mons.length = 0; release(); p.hurtT = 0; const foe = g.spawnMon('crag', 660, 660, GROUND); foe.hp = 1e6; foe.stun = 99;
    keys.ArrowUp = pressed.ArrowUp = true; step(1.2); release(); assert((foe.hp < 1e6) === !!set, 'Downdraft: a landing strikes the foes around, with the set only');
  }
  g.loadMap('town', 680);
}

// Sets, salvage and the forge.
{
  release(); const p = G.p = g.newPlayer('knight'); p.lvl = 40; g.loadMap('town', 680);
  const piece = (s, set, r = 2) => ({ s, t: 5, r, ...(set && { set }) }), wear = set => { for (const s of g.SLOTS) p.eq[s] = piece(s, set); g.calcStats(p); p.hp = p.maxHp; };
  wear(); const hp = p.maxHp, spd = p.spd;
  p.eq.hat.set = 'warden'; g.calcStats(p); assert(p.maxHp === hp && g.setCount(p, 'warden') === 1, 'one piece of a set gives nothing');
  p.eq.armor.set = 'warden'; g.calcStats(p); assert(Math.abs(p.maxHp / hp - 1.15) < 0.01 && p.spd === spd && !g.setFull(p, 'warden'), 'two pieces give the stat of the set');
  const stand = (x, y = GROUND) => { const m = g.spawnMon('crag', x, x, y); m.hp = 1e6; m.stun = 99; return m; };
  const strikes = () => { g.loadMap('meadow', 600); G.mons.length = 0; p.face = 1; p.atkT = p.chainT = 0; const front = stand(650), back = stand(520);
    for (let i = 0; i < 300 && p.motion !== 'third'; i++) { if (p.atkT <= 0) pressed.Space = true; frame(1 / 60); if (p.motion !== 'third') assert(back.hp === 1e6, 'a strike reaches the front only'); }
    release(); p.motion = null; return [front, back]; };
  assert(strikes()[1].hp === 1e6, 'the third strike alone does not reach behind');
  wear('warden'); assert(g.setFull(p, 'warden') && Math.abs(p.maxHp / hp - 1.15) < 0.01);
  const [front, back] = strikes(); assert(back.hp < 1e6 && front.hp < 1e6, 'Aftershock: with all four pieces the third strike shakes the foe behind too');
  wear('tide'); assert(Math.abs(p.spd / spd - 1.08) < 0.001 && p.maxHp === hp, 'the other set gives its own stat');
  g.loadMap('meadow', 600); G.mons.length = 0; let m = stand(660); p.cdT.riptide = 0;
  dash(1); step(.2); const once = 1e6 - m.hp; assert(once > 0 && p.x > m.x && p.hp === p.maxHp, 'Riptide: a dash strikes the foe it passes');
  dash(-1); step(.2); assert(1e6 - m.hp === once && p.cdT.riptide > 0, 'and rests before it strikes again');
  step(2); dash(1); step(.2); assert(1e6 - m.hp > once, 'then it strikes again');
  wear(); g.loadMap('meadow', 600); G.mons.length = 0; m = stand(660); dash(1); step(.2); assert(m.hp === 1e6, 'without the set a dash deals nothing');
  // The forge works in a town and asks its price.
  p.bag.length = 0; p.scrap = p.coins = p.crystals = 0; p.bag.push({ s: 'hat', t: 5, r: 1 });
  assert(g.scrapOf({ s: 'hat', t: 5, r: 1 }) === 12 && g.scrapOf({ s: 'hat', t: 5, r: 3, stars: 2 }) === 96 && !g.salvage(0), 'the forge is closed in the field');
  g.loadMap('town', 680); p.scrap = 1e4; p.coins = 1e6;
  assert(!g.atForge() && !g.salvage(0) && !g.salvageBulk(1) && !g.craft('hat') && !g.refine('armor') && p.scrap === 1e4, 'the street is no forge');
  for (const [map, m] of Object.entries(g.MAPS)) for (const n of m.npcs || []) if (n.id === 'anvil' || n.id === 'flint') {
    g.loadMap(map, n.x + 50, n.y); assert(g.atForge() === !!m.hub, map + ': the anvil of a town is a forge');
    g.loadMap(map, n.x + 150, n.y); assert(!g.atForge()); g.loadMap(map, n.x, n.y === GROUND ? 345 : GROUND); assert(!g.atForge(), 'the floor under a forge is not enough');
  }
  p.scrap = p.coins = 0; g.loadMap('town', 3470, 90); assert(g.salvage(0) && p.scrap === 12 && !p.bag.length && !g.salvage(0), 'salvage turns a spare piece into scrap');
  const it = { s: 'armor', t: 5, r: 1 }; p.bag.push(it); let c = g.refineCost(it);
  assert(c.scrap === 180 && c.coins > 0 && !c.crystals && !g.refine(0) && it.r === 1, 'refining asks for scrap and coins');
  p.scrap = c.scrap; p.coins = c.coins; assert(g.refine(0) && it.r === 2 && !p.scrap && !p.coins, 'and raises the rarity by one step');
  c = g.refineCost(it); p.scrap = c.scrap; p.coins = c.coins; assert(c.crystals === 1 && c.scrap === 480 && !g.refine(0), 'the last step also asks for a Crystal');
  p.crystals = 1; assert(g.refine(0) && it.r === 3 && !p.crystals && g.refineCost(it) === null && !g.refine(0), 'the best rarity cannot be refined');
  p.scrap = 1e4; p.coins = 1e6; p.crystals = 3; const def = p.def; assert(g.refine('armor') && p.eq.armor.r === 3 && p.def > def, 'a worn piece is refined in place');
  p.scrap = g.craftCost(p).scrap; assert(g.craftCost(p).scrap === 48 && g.craft('hat') && !p.scrap, 'a Common piece is made from scrap');
  assert.deepStrictEqual(p.bag.at(-1), { s: 'hat', t: 5, r: 0 });
  p.scrap = 1e4; assert(!g.craft('hat', 'tide'), 'a set piece needs a piece of that set first');
  p.eq.charm.set = 'tide'; c = g.craftCost(p, 'tide'); assert(c.scrap === 300 && c.crystals === 2 && g.craft('hat', 'tide') && p.crystals === 0, 'then the forge makes the missing piece, for Crystals');
  assert.deepStrictEqual(p.bag.at(-1), { s: 'hat', t: 5, r: 2, set: 'tide', stars: 2 });
  while (p.bag.length < g.BAG_MAX) p.bag.push({ s: 'hat', t: 0, r: 0 }); assert(!g.craft('hat'), 'a full bag makes nothing'); p.bag.length = 3;
  p.bag.push({ s: 'hat', t: 5, r: 0, set: 'nowhere' }); G.slot = 0; g.save(); const saved = g.loadSave();
  assert(saved.scrap === p.scrap && saved.eq.charm.set === 'tide' && saved.bag.some(o => o.set === 'tide') && !saved.bag.at(-1).set, 'a save keeps scrap and real sets only');
  g.loadMap('town', 680);
}

// The Bellfoundry: a harder dungeon behind the first one. Its boss is a pair, and its sets have effects of their own.
{
  const p = runner('thicket', 1500), door = g.MAPS.thicket.portals.find(q => q.dungeon === 'foundry'), spec = g.DUNGEONS.foundry;
  p.lvl = 30; g.calcStats(p); p.hp = p.maxHp;
  assert(/cleared The Drowned Vein/.test(g.portalLock(door, p)), 'the second dungeon waits for the first');
  p.runs.vein = { clears: 1, best: 500, rank: 'A' }; assert(!g.portalLock(door, p)); p.lvl = 29; assert(/level 30/.test(g.portalLock(door, p)), 'and for level 30'); p.lvl = 30;
  p.unsealed = ['foundry'];
  g.startRun('foundry'); const h = G.hunt; h.room = spec.rooms.length - 1; g.loadMap(spec.rooms.at(-1), g.MAPS[spec.rooms.at(-1)].arena + 130, GROUND, null, h);
  const [scald, quench] = ['scald', 'quench'].map(t => G.mons.find(m => m.type === t)), q = scald.seal, T = g.TWINS;
  assert(scald && quench && quench.x - scald.x === 700 && [scald, quench].every(t => t.seal.phase === 'ward' && t.d.lvl === 30 && t.d.boss), 'the twins stand at the two ends, each under the ward of the other');
  p.hurtT = 1e6; // this hero is not here to dodge
  const hit = (t, heavy) => { const hp = t.hp; p.x = t.x - 50; p.face = 1; g.heavy(heavy, () => g.hitMon(t, 1)); return hp - t.hp; };
  const weak = hit(quench, false);
  step(2.9); g.draw(); assert(q.step === 'cast' && q.caster === scald && scald.seal.casting && /Scald casts Firewalk/.test(q.cue), 'one of them winds up a spell');
  const hp = scald.hp;
  scald.hp = 1; q.shotT = 0;
  frame(1 / 60);
  const shot = G.haz.find(o => o.k === 'shot');
  assert(shot && shot.x > G.map.arena, 'the other twin fires inside the arena');
  shot.x = G.map.arena + 1; shot.vx = -300; frame(1 / 60);
  assert(!G.haz.includes(shot), 'shots stop at the arena boundary');
  scald.hp = hp;
  hit(scald, false); assert(!scald.seal.broken, 'a plain hit does not break it');
  hit(scald, true); step(0.05);
  assert(q.step === 'window' && q.target === quench && quench.seal.phase === 'open' && scald.seal.phase === 'ward' && !scald.seal.casting && !G.haz.length, 'a heavy hit breaks the spell, and the ward she holds falls from the other twin');
  assert(weak > 0 && hit(quench, false) > weak * 4, 'the open twin takes the whole hit');
  step(T.window + 0.2); assert(quench.seal.phase === 'ward' && q.step === 'rest', 'the ward comes back'); // the hits stop the clock for a moment
  step(T.rest + 0.1); assert(q.step === 'cast' && q.caster === quench, 'they take turns');
  step(T.cast + 0.1); assert(q.step === 'rest' && G.haz.some(o => o.art === 'iceblock') && /Glacial Slide/.test(q.cue), 'a spell that is not broken has to be dodged');
  const fell = t => { t.seal.phase = 'open'; t.hp = 1; g.hitMon(t, 1e6); };
  fell(scald); assert(!scald.dead && scald.seal.phase === 'down' && scald.hp === 0 && !h.done, 'a twin who falls alone kneels');
  step(0.1); g.draw(); assert(quench.seal.phase === 'open', 'and the other has no ward while she is down');
  g.hitMon(scald, 1e6); assert(scald.hp === 0 && !scald.dead, 'a kneeling twin cannot be hit');
  step(T.down); assert(scald.seal.phase === 'ward' && scald.hp === Math.round(scald.d.hp * T.back) && quench.seal.phase === 'ward', 'she stands up again, and both wards are back');
  fell(quench); step(0.1); fell(scald);
  assert(scald.dead && quench.dead && h.done && G.drops.filter(d => d.k === 'gear' && spec.sets.includes(d.it.set)).length === 2, 'both down ends the run, and each drops a piece of a set of this dungeon');
  // Kilnheart: more damage, and a critical hit bursts around the foe. Coldcast: more critical chance, and a back attack freezes.
  g.loadMap('meadow', 400); G.mons.length = 0; p.hurtT = 0;
  const wear = id => { for (const s of g.SLOTS) p.eq[s] = { s, t: 5, r: 2, ...(id && { set: id }) }; g.calcStats(p); return [p.atk, p.crit]; }, [atk, crit] = wear(null);
  assert(Math.abs(wear('kiln')[0] / atk - 1.08) < 1e-9 && wear('cold')[1] === crit + 6, 'two pieces of the new sets give damage and critical chance');
  wear('kiln'); p.crit = 100; p.x = 400;
  const [a, b, far] = [460, 520, 900].map(x => { const m = g.spawnMon('beetle', x, x, GROUND); m.d = { ...m.d, hp: 1e6 }; m.hp = 1e6; return m; });
  g.hitMon(a, 1); const main = 1e6 - a.hp, side = 1e6 - b.hp;
  assert(main > 0 && side > main * 0.2 && side < main && far.hp === 1e6, 'Backdraft burns the foes around a critical hit, once');
  wear('cold'); p.crit = 0; a.face = 1; a.ice = a.stun = 0; g.hitMon(a, 1);
  assert(a.ice === g.SET_FX.snap && a.stun === g.SET_FX.snap, 'Cold Snap freezes a foe struck from behind');
  a.ice = a.stun = 0; a.face = 1; g.hitMon(a, 1); assert(a.ice === 0, 'and the same foe does not freeze again at once');
  wear(null); g.loadMap('town', 680);
}
// Combat depth: a third strike, interrupts, and three monsters that ask for an answer.
{
  const { FINISH, INTERRUPT } = g;
  const hero = cls => { release(); const p = G.p = g.newPlayer(cls); p.lvl = 20; g.calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp; g.loadMap('meadow', 600); G.mons.length = 0; G.haz.length = 0; p.face = 1; return p; };
  const dummy = (type, x, y = GROUND) => { const m = g.spawnMon(type, x, x, y); m.hp = 1e6; m.face = -1; m.stun = 99; return m; };
  const dealt = (m, act) => { const hp = m.hp; act(); return hp - m.hp; };
  let p = hero('knight'), foe = dummy('crag', 650);
  // Holding Space never auto-fires a second swing.
  keys.Space = true; pressed.Space = true; frame(1 / 60);
  const firstHit = foe.hp; assert(firstHit < 1e6, 'first tap strikes');
  step(1.1); assert.strictEqual(foe.hp, firstHit, 'holding Space does not auto-fire repeated attacks'); release();
  p.atkT = p.chainT = 0; foe.hp = 1e6; G.fx.length = 0;
  const hits = []; let hp = foe.hp, rest = 0, burst = false;
  for (let i = 0; i < 300 && hits.length < 4; i++) { if (p.atkT <= 0) pressed.Space = true; frame(1 / 60); if (foe.hp < hp) { hits.push([hp - foe.hp, p.motion]); hp = foe.hp; if (hits.length === 3) { rest = p.atkT; burst = G.fx.some(o => o.k === 'thirdBurst'); } } }
  release();
  assert.deepStrictEqual(hits.map(h => h[1]), ['atk', 'follow', 'third', 'atk'], 'tapped attacks chain into three strikes');
  assert(burst, 'the third strike triggers signature thirdBurst VFX');
  assert(Math.abs(hits[2][0] - hits[0][0] * FINISH.mult) <= 1 && hits[1][0] === hits[0][0], 'the third strike hits much harder');
  assert(Math.abs(rest - g.CLASSES.knight.cd * FINISH.rest) < 0.03, 'and takes longer to recover from');
  step(1.4); tap('Space'); step(0.1); release(); assert.strictEqual(p.motion, 'atk', 'a pause starts the chain again');

  // A heavy hit on a wind-up interrupts. A plain hit does not.
  const windup = () => ({ x: 600, y: GROUND, fromX: 660, fromY: GROUND, warn: 0.5, windup: 0.6, progress: 0 });
  p = hero('knight'); let boar = g.spawnMon('boar', 660, 660, GROUND); boar.hp = 1e6; boar.face = -1; boar.plan = windup();
  g.hitMon(boar, 1); assert(boar.plan && !(boar.stun > 0), 'a plain hit does not stop a wind-up');
  p.chain = 1; p.chainT = 1; p.atkT = 0; tap('Space');
  assert(!boar.plan && boar.stun > INTERRUPT.stun - 0.05 && p.motion === 'third', 'the third strike interrupts a rush that is winding up'); // the monster's own frame already ran
  step(INTERRUPT.stun + 0.3); assert(!boar.plan, 'and the monster does not rush again at once');
  p = hero('knight'); const power = g.CLASSES.knight.skills.find(k => k.key === 'D'); p.skills[power.id] = 1;
  const thorn = g.spawnMon('thorn', 660, 660, GROUND); thorn.hp = 1e6; thorn.cast = 0.4; thorn.aimX = p.x; thorn.aimY = p.y;
  tap('KeyX'); assert(thorn.cast === 0 && thorn.stun > INTERRUPT.stun - 0.05 && !G.haz.length, 'the X power interrupts a shot');
  p = hero('ranger'); p.x = 300; boar = g.spawnMon('boar', 520, 520, GROUND); boar.hp = 1e6; boar.face = -1; boar.plan = { ...windup(), warn: 5, windup: 5 };
  p.chain = 1; p.chainT = 1; p.atkT = 0; tap('Space'); assert(G.shots.at(-1)?.heavy && boar.plan, 'a ranged third strike carries the mark');
  for (let i = 0; i < 60 && boar.plan; i++) frame(1 / 60); assert(!boar.plan && boar.stun > 0, 'and interrupts when it lands');
  const golem = g.spawnMon('golem', 900, 900); G.heavy = true; golem.cast = 0.4; g.hitMon(golem, 1); G.heavy = false; assert(!(golem.stun > 0), 'a boss is not interrupted');

  // Bulwark Beetle: the shell covers the front until the monster cannot act.
  p = hero('knight'); const shell = dummy('bulwark', 650); shell.stun = 0;
  assert.strictEqual(dealt(shell, () => g.hitMon(shell, 1)), Math.round(p.atk * g.MON.bulwark.shell), 'a hit from the front loses most of its damage on a shell');
  shell.face = 1; assert.strictEqual(dealt(shell, () => g.hitMon(shell, 1)), Math.round(p.atk * (1 + g.backBonus(p))), 'a hit on its back lands in full');
  shell.face = -1; shell.stun = 1; assert.strictEqual(dealt(shell, () => g.hitMon(shell, 1)), p.atk, 'a stunned monster has no shell');

  // Cinderpuff: its death leaves a blast for the hero and for its own pack.
  p = hero('knight'); let puff = g.spawnMon('cinder', 650, 650, GROUND); const mate = dummy('crag', 700);
  g.hitMon(puff, 1e6); assert(puff.dead && G.haz.some(h => h.k === 'burst'), 'a dying Cinderpuff lights a fuse');
  let hurt = p.hurtN; step(g.MON.cinder.burst.t - 0.15); assert(p.hurtN === hurt && mate.hp === 1e6, 'the fuse gives time to leave');
  step(0.3); assert(p.hurtN === hurt + 1 && mate.hp < 1e6, 'the blast hits the hero and the monsters around it');
  p = hero('knight'); puff = g.spawnMon('cinder', 650, 650, GROUND); g.hitMon(puff, 1e6); p.x = 400; hurt = p.hurtN; step(1.2);
  assert.strictEqual(p.hurtN, hurt, 'a hero who steps back takes nothing');

  // Salve Moth: it heals the hurt monsters near it, and a heavy hit on the wind-up stops the heal.
  p = hero('knight'); p.x = 200; const hurtOne = dummy('crag', 900), moth = g.spawnMon('salve', 900, 900, 400);
  const half = hurtOne.hp = Math.round(hurtOne.d.hp / 2), share = Math.round(hurtOne.d.hp * g.MON.salve.mend.share);
  moth.shotT = 0; frame(1 / 60); assert(moth.mendT > 0, 'a Salve Moth winds up when a monster near it is hurt');
  step(g.MON.salve.mend.time + 0.1); assert.strictEqual(hurtOne.hp, half + share, 'and heals it');
  hurtOne.hp = half; moth.shotT = 0; frame(1 / 60); assert(moth.mendT > 0);
  G.heavy = true; g.hitMon(moth, 0.01); G.heavy = false; assert(moth.mendT === 0 && moth.stun >= INTERRUPT.stun, 'a heavy hit stops the heal');
  step(1); assert.strictEqual(hurtOne.hp, half, 'no heal after an interrupt');
  moth.stun = 0; moth.shotT = 0; hurtOne.hp = hurtOne.d.hp; step(0.3); assert(!(moth.mendT > 0), 'nothing to heal, no wind-up');
  for (const type of ['bulwark', 'cinder', 'salve']) assert(Object.values(g.MAPS).some(m => m.spawns?.some(e => e[0] === type)), type + ' lives on a map');
  release();
}

// The paint worker gets only its own source: it must paint every map without a global from the page.
{
  const made = [], inbox = {};
  new Function('self', 'postMessage', g.workerSource + '\npaintWorker();')(inbox, m => { if (m.key) made.push(m.key); });
  inbox.onmessage({ data: { maps: g.MAPS, map: 'town', THEMES: g.THEMES, GROUND, MON: g.MON, ELITE: g.ELITE, ITEMS: g.ITEMS, RUSH: g.RUSH } });
  for (const map in g.MAPS) inbox.onmessage({ data: { map } });
  for (const [adv,{cls}] of Object.entries(g.PATHS)) {
    inbox.onmessage({data:{player:{cls, tier:4, adv, armor:4}}});
    const prefix = g.actors.outfit(cls,4,adv,4);
    const poses = { knight: ['shield','march'], mage: ['gather'], ranger: ['skyhop'] };
    for (const state of poses[cls]) {
      const n = state === 'skyhop' ? 1 : 8, frames = new Set();
      for (let f=0; f<n; f++) {
        assert(made.includes(prefix + state + '/' + f), adv + ' preloads ' + state);
        const sprite = g.hero(cls,state,f,5,adv,8);
        withinBounds(sprite); frames.add(fingerprint(sprite));
      }
      assert.strictEqual(frames.size,n,adv+' distinct '+state+' frames');
    }
    for (let f=0; f<6; f++) {
      assert(made.includes(prefix+'third/'+f+'/upper'),adv+' preloads the third strike');
      const body = state => fingerprint(g.hero(cls,state,f,4,adv,4,true));
      assert.notStrictEqual(body('third'),body('finisher'),adv+' keeps X distinct');
    }
    const special = adv === 'lord' ? 'ride/7' : adv === 'paladin' ? 'signature/5' : 'signature/5/upper';
    assert(made.includes(prefix + 'lift/5/upper') && made.includes(prefix + special), 'preload both skills for ' + adv);
  }
  for (const [type, d] of Object.entries(g.MON)) if (!d.prop) assert(made.includes('m' + type + '0'), `the worker paints ${d.name}`);
  for (const [type,d] of Object.entries(g.MON)) if (!d.boss && !d.prop) {
    const poses=['hurt'];
    if (!d.cast) poses.push('blink');
    if (d.shell) poses.push('exposed');
    if (type === 'kelpling') poses.push('root');
    if (d.shot || d.breach || d.call || d.slam || d.castSkill || g.RUSH[type]) poses.push('brace');
    for (const elite of [false,true]) for (const pose of poses) {
      const s=g.mon(type,0,pose,elite);
      withinBounds(s);
      assert.notStrictEqual(fingerprint(s),fingerprint(g.mon(type,0,'',elite)),type+' '+pose);
      assert(made.includes('m'+type+'0'+pose+(elite?'e':'')),type+' preloaded '+pose);
    }
  }
  for (const kind of ['road','hearth']) {
    const gates = new Set();
    for (const state of [kind,kind+'Locked']) {
      for (let i=0; i<(state===kind ? 6 : 1); i++) {
        const gate = g.portalArt(i,state);
        withinBounds(gate); gates.add(fingerprint(gate));
        assert(made.includes('po/'+state+'/'+i),'preload '+state);
      }
    }
    assert.strictEqual(gates.size,7,'six animated frames and one sealed gate');
  }
  for (const pose of ['', 'tele', 'fly', 'daze', 'sleep']) {
    const frames = new Set();
    for (let i=0; i<4; i++) {
      const s = g.mon('dragon',i,pose);
      withinBounds(s); frames.add(fingerprint(s));
      assert(made.includes('mdragon'+i+pose), 'dragon preloads '+pose);
    }
    assert.strictEqual(frames.size,4,'four distinct dragon frames for '+pose);
  }
  for (const id of ['mineDoor/false','mineDoor/true','mine/false','mine/true']) assert(made.includes(id),id+' preloaded');
  assert(made.includes('mflame0') && made.includes('mwick0daze') && made.includes('mvesper7'), 'story bosses arrive with their poses');
  assert.doesNotThrow(() => structuredClone(g.MAPS), 'map data can be sent to the worker');
  for (const id in g.ITEMS) assert(g.itemArt(id).d.some(v => v >>> 24), `${id}: item art`);
}

// Vast equipment catalog, snapshot drop-level scaling, strict source exclusivity, multi-material salvage, attuning, masterwork crafting & Codex.
{
  const ids = Object.keys(g.GEAR_CATALOG);
  assert(ids.length >= 80, 'vast named catalog of 80+ pieces');
  for (const [id, d] of Object.entries(g.GEAR_CATALOG)) {
    assert(g.SLOTS.includes(d.s) && g.GEAR_SOURCES[d.src] && d.name && Array.isArray(d.pal) && d.pal.length === 3, id + ': valid catalog entry');
    if (d.passive) assert(g.GEAR_PASSIVES[d.passive], id + ': valid passive');
    if (d.set) assert(g.SETS[d.set], id + ': valid set');
    if (d.boss) assert(g.MON[d.boss]?.boss, id + ': valid boss');
    if (d.dungeon) assert(g.DUNGEONS[d.dungeon], id + ': valid dungeon');
    if (d.src === 'craft') assert(d.recipe && d.recipe.scrap > 0, id + ': craft recipe');
    const icon = g.gearArt(d.s, 0, id);
    withinBounds(icon);
    withinBounds(g.gearArt(d.s, 0, id, 'knight', true));
  }
  for (let look = 9; look <= 16; look++) {
    const sp = g.hero('knight', 'idle', 0, 4, false, look, false, '#7fe3ff');
    assert(sp.d.some(v => v >>> 24), 'named armor look ' + look + ' renders');
  }
  // Snapshot drop-level scaling: same item dropped at Lv 20 vs Lv 50 has clearly higher primary stat & affixes.
  const lv20 = g.makeGear('ram_hornblade', { r: 3, ilvl: 20 });
  const lv50 = g.makeGear('ram_hornblade', { r: 3, ilvl: 50 });
  assert(g.itemLevel(lv20) === 20 && g.itemLevel(lv50) === 50, 'snapshot ilvl sets item level');
  assert(g.gearStat(lv50) > g.gearStat(lv20) * 1.4, 'Lv 50 drop is substantially stronger than Lv 20 copy');
  assert(lv20.aff.length === 2 && lv50.aff.length === 2, 'Epic gear rolls 2 secondary affixes');
  const mythic = g.makeGear('craft_astralcrown', { r: 4, ilvl: 50 });
  assert(mythic.aff.length === 3 && g.refineCost(mythic) === null, 'Mythic rolls 3 affixes and cannot be refined');

  // Strict source exclusivity: craft-only NEVER drops; world, boss, dungeon, chest stay strictly partitioned.
  const p = G.p = g.newPlayer('knight'); p.lvl = 50; g.calcStats(p);
  g.loadMap('ridge', 400); G.mons.length = 0;
  let s = 17; Math.random = () => ((s = Math.imul(s, 1664525) + 1013904223 >>> 0) / 4294967296);
  const wMob = g.spawnMon('boar', 500, 500);
  for (let i = 0; i < 60; i++) {
    const it = g.rollWorldGear(wMob, p);
    assert.strictEqual(g.gearSource(it), 'world', 'world mob drops world gear only');
    assert.strictEqual(it.ilvl, wMob.d.lvl, 'world drop snapshots monster level');
  }
  for (const bossId of Object.keys(g.MON).filter(k => g.MON[k].boss)) {
    G.hunt = null;
    const bMob = { type: bossId, d: g.MON[bossId] };
    for (let i = 0; i < 15; i++) {
      const it = g.rollBossGear(bMob, p);
      assert.strictEqual(g.gearSource(it), 'boss', bossId + ' drops boss-only gear');
      assert.strictEqual(g.GEAR_CATALOG[it.id].boss, bossId, bossId + ' drops its own exclusive items');
    }
  }
  for (const dId of Object.keys(g.DUNGEONS)) {
    const h = { id: dId, spec: g.DUNGEONS[dId], lvl: 50, stars: 3 };
    for (let i = 0; i < 15; i++) {
      const bDrop = g.rollDungeonGear(h, true), mDrop = g.rollDungeonGear(h, false);
      assert(g.gearSource(bDrop) === 'dungeon' && h.spec.sets.includes(bDrop.set), dId + ' boss drops dungeon set');
      assert(g.gearSource(mDrop) === 'dungeon' && !mDrop.set, dId + ' mob drops dungeon relic');
    }
  }
  for (const dashTier of [0, 1, 2]) {
    for (let i = 0; i < 20; i++) {
      const cDrop = g.rollChestGear({ id: 'test', t: 4, dash: dashTier }, p);
      assert.strictEqual(g.gearSource(cDrop), 'chest', 'chest drops chest-only treasure');
      assert.strictEqual(g.GEAR_CATALOG[cDrop.id].chestTier, dashTier, 'chest tier matches dash difficulty');
    }
  }
  Math.random = () => 0.5;

  // Multi-material salvage, safe bulk salvage, sellMats protection & Attune level upgrade.
  g.loadMap('town', 3470, 90); p.bag = []; p.scrap = 0; p.crystals = 0; p.coins = 50000;
  for (const k of ['emberdust', 'runespark', 'voidcore', 'mythicshard']) p.inv[k] = 0;
  const epicBoss = g.makeGear('golem_cleaver', { r: 3, ilvl: 30 });
  const mythPiece = g.makeGear('chest_vaultbreaker', { r: 4, ilvl: 50 });
  const yEpic = g.salvageYield(epicBoss), yMyth = g.salvageYield(mythPiece);
  assert(yEpic.items.emberdust > 0 && yEpic.items.runespark > 0 && yEpic.items.voidcore > 0 && yEpic.items.ore > 0 && yEpic.crystals === 1, 'Epic boss salvage yields scrap, essences, ore and a crystal');
  assert(yMyth.items.mythicshard === 1, 'Mythic salvage yields Radiant Prism');
  p.bag.push(epicBoss, mythPiece);
  assert(g.salvage(0) && p.inv.voidcore > 0 && p.crystals === 1 && p.inv.ore > 0, 'salvage grants full multi-material yield');
  assert(g.salvage(0) && p.inv.mythicshard === 1, 'salvaging Mythic grants Radiant Prism');
  const dust0 = p.inv.emberdust, core0 = p.inv.voidcore, prism0 = p.inv.mythicshard;
  g.sellMats();
  assert(p.inv.emberdust === dust0 && p.inv.voidcore === core0 && p.inv.mythicshard === prism0, 'sellMats never sells forge essences');

  // Bulk salvage protects sets, Boss-only, Craft-only, Rare+ and Mythic.
  p.bag = [
    g.makeGear('meadow_edge', { r: 0, ilvl: 5 }),
    g.makeGear('bumble_jerkin', { r: 1, ilvl: 8 }),
    g.makeGear('golem_cleaver', { r: 1, ilvl: 15 }),
    g.makeGear('warden_hat', { r: 1, ilvl: 15 }),
    g.makeGear('chest_compass', { r: 2, ilvl: 15 }),
  ];
  assert.strictEqual(g.salvageBulk(1), 2, 'bulk salvage dismantles only unprotected <=Fine gear');
  assert.strictEqual(p.bag.length, 3, 'protected boss, set and Rare items remain');

  // Attuning upgrades a Lv 20 piece up to the hero's current level (50).
  const oldSword = g.makeGear('golem_cleaver', { r: 2, ilvl: 20 });
  const oldStat = g.gearStat(oldSword);
  p.bag = [oldSword]; p.scrap = 5000; p.coins = 50000; p.inv.emberdust = 20; p.inv.runespark = 20; p.inv.voidcore = 20;
  assert(g.attuneCost(oldSword, p) !== null && g.attuneGear(0), 'attune upgrades item level at the anvil');
  assert(oldSword.ilvl === 50 && g.gearStat(oldSword) > oldStat * 1.4, 'attuned item scales to Lv 50 stats');
  assert.strictEqual(g.attuneCost(oldSword, p), null, 'item at hero level needs no attuning');

  // Masterwork Craft-Only recipes + Craft-Only Bellsmith 4pc Resonance set.
  p.bag = []; p.scrap = 5000; p.coins = 50000; p.crystals = 10; p.horns = 10;
  for (const k in g.ITEMS) p.inv[k] = 50;
  for (const id of ['craft_bell_weapon', 'craft_bell_armor', 'craft_bell_hat', 'craft_bell_charm']) {
    const made = g.craftExclusive(id);
    assert(made && made.id === id && made.ilvl === 50 && p.codex.includes(id), 'crafted ' + id + ' at hero level and recorded in codex');
  }
  const crown = g.craftExclusive('craft_astralcrown');
  assert(crown && crown.r === 4 && crown.ilvl === 50, 'crafted Mythic Astral Crown');
  const sk = g.CLASSES.knight.skills[0];
  const basePow = g.skillPower(p, sk, 1);
  for (const id of ['craft_bell_weapon', 'craft_bell_armor', 'craft_bell_hat', 'craft_bell_charm']) assert(g.equip(p.bag.findIndex(o => o.id === id)));
  assert(g.setFull(p, 'bellsmith'), 'wearing full Craft-Only Bellsmith set');
  assert(g.skillPower(p, sk, 1) > basePow * 1.09, 'Bellsmith 2pc adds +10% skill damage');
  g.loadMap('meadow', 600); G.mons.length = 0; p.mp = 20; p.cdT.resonance = 0;
  const foe = g.spawnMon('crag', 660, 660, GROUND); foe.hp = 1e6; foe.stun = 99;
  g.cast(sk);
  assert(p.cdT.resonance > 0 && foe.hp < 1e6, 'Bellsmith 4pc Resonance triggers on cast');

  // Passives check: skillHaste reduces cooldown, tonicBoost increases healing.
  p.eq.hat = g.makeGear('vesper_diadem', { r: 3, ilvl: 40 });
  p.eq.charm = g.makeGear('vein_lantern', { r: 3, ilvl: 40 });
  g.calcStats(p);
  assert(g.skillCooldown(p, sk) < sk.cd, 'skillHaste reduces skill cooldown');
  p.hp = 1; p.inv.hp = 2; p.cdT.hp = 0; g.usePotion('hp');
  assert(p.hp > Math.round(p.maxHp * 0.5), 'tonicBoost increases tonic heal');

  // Save & load round-trip preserves id, ilvl, aff, r:4 (Mythic) and codex, while sanitizing tampering.
  p.eq.hat = crown; p.bag = [g.makeGear('golem_cleaver', { r: 3, ilvl: 35 })];
  G.slot = 0; g.save();
  const loaded = g.loadSave();
  assert(loaded.eq.hat.id === 'craft_astralcrown' && loaded.eq.hat.r === 4 && loaded.eq.hat.ilvl === 50 && loaded.eq.hat.aff.length === 3, 'save keeps Mythic catalog item and affixes');
  assert(loaded.codex.includes('craft_astralcrown') && loaded.codex.includes('craft_bell_weapon'), 'save keeps Codex discoveries');
  const tampered = JSON.parse(store[g.SAVE_KEY]);
  tampered.bag = [{ id: 'fake_id', s: 'weapon', t: 2, r: 99, ilvl: 999, aff: [['atk', 99999], ['nope', 5]] }];
  store[g.SAVE_KEY] = JSON.stringify(tampered);
  const clean = g.loadSave();
  assert(!clean.bag[0].id && clean.bag[0].r === 4 && clean.bag[0].ilvl === g.MAX_LVL && clean.bag[0].aff.length === 1 && clean.bag[0].aff[0][1] < 500, 'tampered catalog gear is safely clamped');
}

// NPCs, regional side contracts, named selectable Companions, Familiars and Assassin Shuriken.
{
  release(); const p = G.p = g.newPlayer('ranger'); p.lvl = 30; p.sp = 29; g.calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp;
  g.loadMap('town', 930); assert(g.advance('assassin'));
  const skV = g.CLASSES.ranger.skills.find(sk => sk.key === 'V'); g.learn(skV.id);
  g.loadMap('meadow', 400); G.mons.length = 0; p.face = 1;
  const target = g.spawnMon('crag', 560, 560, GROUND); target.hp = 1e6; target.stun = 99;
  g.cast(skV);
  assert(G.shots.some(s => s.k === 'star') && G.fx.some(o => o.k === 'shurikenCast'), 'Moon Shuriken launches with cast FX');
  step(0.6);
  assert(target.markUntil > G.t, 'Moon Shuriken marks foes');
  assert(G.shots.some(s => s.k === 'star' && s.returning), 'Moon Shuriken reverses cleanly at apex');
  step(0.9);
  assert(!G.shots.some(s => s.k === 'star'), 'Moon Shuriken returns and is caught');

  // Named selectable Companions: palette distinctness, selection, active skill casting, and party passives.
  assert(g.toggleCompanion('sable') && g.toggleCompanion('corvus'), 'player can select any two named companions');
  assert.deepStrictEqual(g.partyIds(p), ['sable', 'corvus']);
  const baseSpd = p.spd;
  p.unsealed = ['vein'];
  g.startRun('vein', true);
  assert(G.hunt.allies.length === 2 && G.hunt.allies[0].name === 'Sable' && G.hunt.allies[1].name === 'Corvus', 'party run spawns chosen named companions');
  assert(p.spd > baseSpd * 1.05, 'Sable party passive boosts hero speed during run');
  const aSable = G.hunt.allies[0]; aSable.skillCd = 0; aSable.atkT = 0;
  G.mons.length = 0; const dFoe = g.spawnMon('crag', aSable.x + 120, aSable.x + 120, GROUND); dFoe.hp = 1e6; dFoe.stun = 99;
  step(0.1);
  assert(G.shots.some(s => s.k === 'star' && s.by === aSable), 'Sable casts her own Moon Shuriken in combat');

  // Familiars: unlock, summon, follow, save & load.
  p.bellVisited = true;
  assert(g.familiarUnlocked(p, 'cinder') && g.setFamiliar('cinder') && p.fam === 'cinder', 'Cinder familiar unlocks on visiting Bellhaven');
  step(0.3); assert(G.fam && Math.abs(G.fam.x - p.x) < 120, 'familiar follows hero');
  G.slot = 0; g.save();
  const s = g.loadSave();
  assert(s.fam === 'cinder' && s.party[0] === 'sable' && s.party[1] === 'corvus', 'save preserves party selection and familiar');
}

// Every quest from the first talk to the pay: the guide always knows the way, the notes fill up, a wrong answer costs nothing and the keepsake grows.
for (const [id, q] of Object.entries(g.QUESTS)) {
  release(); const p = G.p = g.newPlayer('ranger'); p.lvl = q.lvl; p.diff = 1; g.calcStats(p); p.hp = p.maxHp; G.hunt = null;
  if (q.after) { assert(!g.questOpen(p, id)); for (let k = q.after; k; k = g.QUESTS[k].after) p.quests[k] = { done: true }; }
  Object.assign(p.story, { handbell: true, dusk: true, stair: true });
  const home = Object.keys(g.MAPS).find(m => g.MAPS[m].npcs?.some(n => n.id === q.giver)); g.loadMap(home, 680);
  assert(g.questScene(q.giver).offer === id && g.questAccept(id), `${id} starts`);
  for (const [n, s] of q.steps.entries()) {
    g.loadMap('town', 680); G.t += 1; let goal = g.guide(p);
    assert(goal.id === id && goal.title === q.name && (goal.map === 'town' || goal.way?.gate), `${id} step ${n}: the HUD knows the way from town`);
    g.loadMap(s.map || s.foe.map, s.spots?.[0][0] ?? 680, s.spots?.[0][1]); G.t += 1; goal = g.guide(p);
    assert(goal.map === G.mapId && (!(s.talk || s.find || s.foe || s.clear) || (goal.x > 0 && goal.y <= GROUND)), `${id} step ${n}: and the spot`);
    g.draw();
    if (s.talk) { const scene = g.questScene(s.talk); assert(scene.id === id && scene.mark === '?'); if (s.ask) { assert(!g.questAnswer(id, (s.ask[1] + 1) % 3) && g.questOn(p, id), `${id}: a wrong answer changes nothing`); const from = { coins: p.coins, lvl: p.lvl, bag: p.bag.length, scrap: p.scrap }; assert(g.questAnswer(id, s.ask[1]) && p.lvl >= from.lvl + 2 && p.coins > from.coins && p.scrap === from.scrap + q.scrap && p.bag.length === from.bag + 1, `${id}: the pay`); } else scene.then(); }
    else if (s.find) {
      G.mons.length = 0; if (s.secs) { [p.x, p.y] = s.spots[1]; g.questTick(0.01); assert(!p.quests[id].n, 'a timed run starts at the first mark'); [p.x, p.y] = s.spots[0]; g.questTick(0.01); assert(G.questClock?.t > 0 && p.quests[id].n === 1); g.draw(); p.x = 30; g.questTick(s.secs); assert(!G.questClock && !p.quests[id].n, 'and ends when the time is up'); }
      for (const [x, y] of s.spots) { p.x = x; p.y = y; g.questTick(0.01); }
    }
    else if (s.foe) { const m = G.mons.find(m => m.questFoe === id); assert(m && m.d.name === s.foe.name && G.mons.filter(m => m.questFoe).length === 1, `${id}: ${s.foe.name} waits`); m.seal && (m.seal.phase = 'open'); m.stun = 9; m.hp = 1; g.hitMon(m, 1e6); }
    else if (s.clear) g.questClear(s.clear);
    else { const st = p.quests[id]; if (s.how === 'clean') { st.n = 3; p.hp = p.maxHp; p.hurtT = 0; g.hurtPlayer(1, 1); assert.strictEqual(st.n, 0, 'a hit starts a clean count again'); } st.n = s.n - 1; if (s.act) g.questAct(s.act); else { p.ground = s.how !== 'air'; const m = g.spawnMon(s.kill || 'puff', p.x + 40, p.x + 40, p.y); Object.assign(m, { hp: 1, stun: 9, face: 1 }); p.face = 1; G.heavy = s.how === 'finish'; G.detonateHit = s.how === 'blast'; G.mons = [m]; m.seal && (m.seal.phase = 'open'); if (s.n === 1) g.killMon(m); else g.hitMon(m, 1e6); G.heavy = G.detonateHit = false; } }
    assert(n === q.steps.length - 1 ? g.questDone(p, id) : p.quests[id].step === n + 1, `${id} step ${n} ends: ${s.goal}`);
    p.hp = p.maxHp; release();
  }
  assert.strictEqual(g.questNotes(p, id).length, q.steps.filter(s => s.note).length);
  const it = p.bag.find(it => it.id === q.gear); assert(it?.r === q.r && it.ilvl === p.lvl, `${id}: the keepsake has the level of the hero`);
  const before = JSON.stringify(g.codexProgress(p)); g.gainXp(p, g.xpNeed(p.lvl)); assert(it.ilvl === p.lvl && JSON.stringify(g.codexProgress(p)) === before, 'and grows with it');
  assert(!g.questOpen(p, id) && !g.questAccept(id), `${id} pays once`);
}

// Elements of the weapon: Poison (Venom DoT + Venom Burst), Earth (+35% vs shell + Stone Tremor), Holy (Solar Brand + heal), the regional monsters and the elemental gear.
{
  release(); const p = G.p = g.newPlayer('knight'); p.lvl = 30; p.sp = 29; g.calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp;
  const arm = el => { p.eq.weapon.el = el; };
  arm('poison'); g.loadMap('meadow', 400); G.mons.length = 0;

  // 2. Poison stacking (up to 3), DoT ticks, and Venom Burst on death.
  const skC = g.CLASSES.knight.skills.find(sk => sk.key === 'C');
  const m1 = g.spawnMon('venompuff', 440, 440, GROUND); m1.hp = 5000; m1.stun = 99;
  const m2 = g.spawnMon('terracrag', 500, 500, GROUND); m2.hp = 5000; m2.stun = 99;
  p.face = 1;
  g.cast(skC); p.cdT[skC.id] = 0; p.mp = p.maxMp;
  assert.strictEqual(m1.poisonStacks, 1, 'Poison aspect skill applies 1 stack of Venom');
  g.cast(skC); p.cdT[skC.id] = 0; p.mp = p.maxMp;
  g.cast(skC); p.cdT[skC.id] = 0; p.mp = p.maxMp;
  g.cast(skC); p.cdT[skC.id] = 0; p.mp = p.maxMp;
  assert.strictEqual(m1.poisonStacks, 3, 'Venom caps cleanly at 3 stacks');
  const beforeDot = m1.hp;
  step(0.6);
  assert(m1.hp < beforeDot, 'Venom deals periodic DoT ticks');
  m2.poisonStacks = 0; m2.poisonT = 0;
  m1.hp = 1; g.hitMon(m1, 2);
  assert(m2.poisonStacks >= 1 && G.fx.some(o => o.k === 'poisonBurst'), 'Venom Burst spreads Poison on poisoned death');

  // 3. Earth: +35% damage vs shelled foes & Stone Tremor splash on heavy hits.
  arm('earth');
  g.loadMap('meadow', 400); G.mons.length = 0; p.face = 1;
  const shellA = g.spawnMon('mirebeetle', 460, 460, GROUND); shellA.hp = 5000; shellA.face = -1;
  const shellB = g.spawnMon('shaleboar', 460, 460, GROUND); shellB.hp = 5000; shellB.face = -1;
  const near = g.spawnMon('blightspore', 520, 520, GROUND); near.hp = 5000; near.stun = 99;
  p.crit = 0;
  const origRnd = Math.random; Math.random = () => 0.5;
  try {
    g.hitMon(shellA, 1, null);
    const baseDmg = 5000 - shellA.hp;
    g.heavy(true, () => g.hitMon(shellB, 1, 'earth'));
    const earthDmg = 5000 - shellB.hp;
    assert(earthDmg > baseDmg * 1.25, 'Earth deals bonus damage through front shells');
    assert(near.hp < 5000 && G.fx.some(o => o.k === 'earthTremor'), 'Heavy Earth hit triggers Stone Tremor splash');
  } finally { Math.random = origRnd; }

  // 4. Holy: Solar Brand marks foe, next hit detonates for +22% damage & heals 2% max HP on 2s cooldown.
  arm('holy');
  g.loadMap('meadow', 400); G.mons.length = 0; p.face = 1; p.crit = 0; p.cdT.holy = 0;
  const hFoe = g.spawnMon('solmoth', 460, 460, GROUND); hFoe.hp = 5000; hFoe.stun = 99;
  Math.random = () => 0.5;
  try {
    g.heavy(true, () => g.hitMon(hFoe, 1));
    assert(hFoe.holyMark > 3, 'Holy heavy hit applies Solar Brand');
    const hpAfterMark = hFoe.hp;
    p.hp = Math.floor(p.maxHp * 0.5);
    const prevPlayerHp = p.hp;
    g.hitMon(hFoe, 1);
    const detonateDmg = hpAfterMark - hFoe.hp;
    assert.strictEqual(hFoe.holyMark, 0, 'Next hit consumes Solar Brand');
    assert(detonateDmg > (5000 - hpAfterMark) * 1.15, 'Solar Brand detonation deals +22% bonus damage');
    assert(p.hp > prevPlayerHp && p.cdT.holy > 1.5 && G.fx.some(o => o.k === 'holyBrand'), 'Solar Brand heals hero and starts cooldown');
  } finally { Math.random = origRnd; }

  // 5. All 7 elemental monsters, 9 elemental gear pieces, Venomweave 4pc set & looks 17..19 render cleanly.
  for (const id of ['venompuff', 'blightspore', 'mirebeetle', 'terracrag', 'shaleboar', 'solmoth', 'dawnwisp']) {
    assert(g.MON[id], 'elemental monster defined: ' + id);
    assert(g.mon(id, 0), 'elemental monster renders: ' + id);
  }
  for (const id of ['venom_fang', 'earth_maul', 'earth_plate', 'holy_blade', 'craft_venom_weapon', 'craft_venom_armor', 'craft_venom_hat', 'craft_venom_charm', 'craft_holy_mantle']) {
    assert(g.GEAR_CATALOG[id], 'elemental gear defined: ' + id);
    const it = g.makeGear(id, { r: 2, ilvl: 25 });
    assert(g.gearArt(it.s, it.t, it.id), 'elemental gear icon renders: ' + id);
  }
  p.eq.weapon = g.makeGear('craft_venom_weapon', { r: 2, ilvl: 25 });
  p.eq.armor = g.makeGear('craft_venom_armor', { r: 2, ilvl: 25 });
  p.eq.hat = g.makeGear('craft_venom_hat', { r: 2, ilvl: 25 });
  p.eq.charm = g.makeGear('craft_venom_charm', { r: 2, ilvl: 25 });
  assert(g.setFull(p, 'venom') && g.visibleArmor(p) === 17, 'Venomweave 4pc active with armor look 17');
  for (const look of [17, 18, 19]) assert(g.hero('knight', 'idle', 0, 2, false, look), 'hero renders with elemental armor look ' + look);

  // 6. Terraplate (Earth) and Sunwarden (Holy) 4pc craft-only sets.
  for (const [setId, ids, look] of [
    ['terra', ['craft_terra_weapon', 'craft_terra_armor', 'craft_terra_hat', 'craft_terra_charm'], 18],
    ['sunwarden', ['craft_sun_weapon', 'craft_holy_mantle', 'craft_sun_hat', 'craft_sun_charm'], 19],
  ]) {
    for (const id of ids) {
      const it = g.makeGear(id, { r: 3, ilvl: 25 });
      assert(g.gearArt(it.s, it.t, it.id), 'set gear icon renders: ' + id);
      p.eq[it.s] = it;
    }
    assert(g.setFull(p, setId) && g.visibleArmor(p) === look, setId + ' 4pc active with armor look ' + look);
  }
}

// The element dimension: the chart, dealing, taking, the forge, the arts on N, motes and old saves.
{
  const { ELEMENTS, ELEMENT_IDS, ELEM } = g, near = (a, b) => Math.abs(a - b) < 0.02;
  const hero = (cls, path, lvl = 40) => { release(); const p = G.p = g.newPlayer(cls); p.lvl = lvl; p.sp = lvl - 1; g.calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp; p.crit = 0; if (path) g.advance(path); g.loadMap('meadow', 400); G.mons.length = G.haz.length = G.shots.length = G.drops.length = 0; G.t += 5; p.face = 1; return p; };
  const foe = (x, el = null, type = 'puff') => { const m = g.spawnMon(type, x, x, GROUND); m.d = { ...m.d, el, shell: 0 }; m.hp = m.d.hp = 1e6; m.stun = 99; m.face = -1; return m; };
  const deal = (m, mult = 1, el = null) => { const was = m.hp; m.holyMark = 0; g.hitMon(m, mult, el); return was - m.hp; };

  // The chart: every element beats one, falls to one, and Normal never meets any.
  for (const el of ELEMENT_IDS) {
    assert.strictEqual(g.matchup(el, ELEMENTS[el].beats), 1); assert.strictEqual(g.matchup(g.beatenBy(el), el), 1);
    assert.strictEqual(g.matchup(el, el), -1); assert.strictEqual(g.matchup(el, null), 0); assert.strictEqual(g.matchup(null, el), 0);
    assert(g.ITEMS[ELEMENTS[el].mote]?.mote, `${el}: has a mote`);
    assert(Object.values(g.MON).some(d => d.el === el && !d.boss && !d.prop), `${el}: a field monster leaves its mote`);
  }
  for (const [id, d] of Object.entries(g.MON)) assert(d.el === undefined || d.el === null || ELEMENTS[d.el], `${id}: a real element`);

  // Dealing: the right element, a plain weapon and the wrong one, in the field and against a boss.
  const p = hero('knight'), w = p.eq.weapon, ice = foe(440, 'water'), plain = foe(440);
  const dealt = (m, el) => { if (el) w.el = el; else delete w.el; G.t += 5; return deal(m); };
  const base = dealt(plain); assert(near(dealt(ice) / base, ELEM.field[1]));
  assert(near(dealt(ice, 'fire') / base, ELEM.field[2]) && near(dealt(ice, 'wind') / base, ELEM.field[0]) && near(dealt(ice, 'holy') / base, ELEM.field[1]));
  assert(near(dealt(plain, 'fire') / base, 1), 'a Normal monster takes every element the same');
  ice.d.boss = true;
  assert(near(dealt(ice, 'fire') / base, ELEM.boss[2]) && near(dealt(ice) / base, ELEM.boss[1]) && near(dealt(ice, 'water') / base, ELEM.boss[0]), 'a boss punishes the wrong element and a plain weapon');
  ice.d.boss = false;
  // A move with its own element keeps the better of the two.
  w.el = 'fire'; assert.deepStrictEqual(g.hitElement(p, 'wind', ice), { el: 'fire', own: true }); assert.deepStrictEqual(g.hitElement(p, 'holy', plain), { el: 'holy', own: true });
  delete w.el; assert.deepStrictEqual(g.hitElement(p, 'wind', ice), { el: 'wind', own: true }); assert.deepStrictEqual(g.hitElement(p, null, ice), { el: null, own: false });

  // Taking: the element of the armor, the resist affix and the surcharge of a boss.
  const took = (el, armor, boss = false) => { if (armor) p.eq.armor.el = armor; else delete p.eq.armor.el; p.hp = p.maxHp = 1e5; p.hurtT = p.guardT = 0; p.x = 400; G.foeEl = el; try { g.hurtPlayer(1000, 1, boss); } finally { G.foeEl = null; } return 1e5 - p.hp; };
  const blow = took(null, null);
  assert(near(took('water', null) / blow, 1) && near(took('water', 'water') / blow, ELEM.guard[0]) && near(took('water', 'fire') / blow, ELEM.guard[0]) && near(took('water', 'wind') / blow, ELEM.guard[2]));
  assert(near(took('water', null, true) / blow, ELEM.bossHit) && near(took(null, 'wind', true) / blow, 1), 'a Normal blow ignores the armor');
  p.eq.charm = { s: 'charm', t: 0, r: 2, aff: [['resist', 20]] }; assert(near(took('water', null) / blow, 0.8) && near(took(null, null) / blow, 1), 'Elemental Resist cuts elemental blows only');
  p.eq.charm.aff[0][1] = 90; assert(near(took('water', null) / blow, 1 - ELEM.resistCap / 100));
  p.eq.charm = null;

  // Marks: fire burns on, frost slows, wind lends speed, storm jumps, shadow finishes.
  G.mons.length = 0; let m = foe(440), far = foe(540); m.stun = far.stun = 99;
  g.hitMon(m, 1, 'fire'); const burnt = m.hp; step(0.6); assert(m.burnT > 0 && m.hp < burnt, 'a burn eats on');
  g.hitMon(m, 1, 'water'); assert(m.chillT > 0); g.hitMon(m, 1, 'wind'); assert(p.tailT > 0);
  const calm = far.hp; g.hitMon(m, 1, 'spark'); assert(far.hp < calm && !G.arcing, 'Storm jumps once'); const jumped = far.hp; g.hitMon(m, 1, 'holy'); assert.strictEqual(far.hp, jumped);
  const full = deal(m, 1, 'shadow'); m.hp = m.d.hp * 0.4; assert(near(deal(m, 1, 'shadow') / full, ELEM.gloom)); m.burnT = 0;

  // The forge: it costs motes, keeps the piece, refuses what cannot be paid, and cleansing is free.
  w.el = 'nope'; assert.strictEqual(g.gearElement(w), null); delete w.el;
  const look = JSON.stringify(w); p.scrap = 500; p.coins = 1e5;
  assert(!g.infuseGear('weapon', 'fire') && JSON.stringify(w) === look, 'no motes, no change');
  p.inv.embermote = 5; assert(!g.infuseGear('weapon', 'fire'), 'the forge works in a town'); g.loadMap('town', 680); assert(!g.infuseGear('weapon', 'fire'), 'and only at its anvil'); g.loadMap('town', 3470, 90); assert(G.p === p); const cost = g.infuseCost(w, 'fire');
  assert(g.infuseGear('weapon', 'fire') && g.attackElement(p) === 'fire' && p.inv.embermote === 1 && p.scrap === 500 - cost.scrap && p.coins === 1e5 - cost.coins);
  assert.strictEqual(JSON.stringify({ ...w, el: undefined }), look, 'only the element changed');
  assert(!g.infuseGear('weapon', 'fire') && !g.infuseGear('hat', 'fire') && !g.infuseGear('constructor', 'fire') && !g.infuseGear('weapon', 'toString') && p.inv.embermote === 1);
  G.slot = 0; g.save(); assert.strictEqual(g.gearElement(g.loadSave().eq.weapon), 'fire', 'the element is saved');
  assert(g.infuseGear('weapon', null) && g.attackElement(p) === null && p.inv.embermote === 1);
  p.eq.weapon = g.makeGear('holy_blade', { r: 2, ilvl: 25 }); assert.strictEqual(g.attackElement(p), 'holy');
  assert(g.infuseGear('weapon', null) && g.attackElement(p) === null, 'a piece made with an element can lose it'); g.save(); assert.strictEqual(g.gearElement(g.loadSave().eq.weapon), null);
  const raw = JSON.parse(store[g.SAVE_KEY]), weapon = raw.eq.weapon;
  raw.elem = 'earth'; delete weapon.el; weapon.id = undefined; store[g.SAVE_KEY] = JSON.stringify(raw); assert.strictEqual(g.gearElement(g.loadSave().eq.weapon), 'earth', 'an old Aspect moves into the weapon');
  weapon.el = '__proto__'; raw.elem = 'x'; store[g.SAVE_KEY] = JSON.stringify(raw); assert.strictEqual(g.gearElement(g.loadSave().eq.weapon), null);
  // A better piece never swaps away an element the hero chose.
  p.eq.weapon = { s: 'weapon', t: 0, r: 0, el: 'fire' }; p.bag.length = 0; g.collect({ k: 'gear', it: { s: 'weapon', t: 3, r: 1 } }); assert(g.attackElement(p) === 'fire' && p.bag.length === 1);
  delete p.eq.weapon.el; g.collect({ k: 'gear', it: { s: 'weapon', t: 3, r: 1 } }); assert.strictEqual(p.eq.weapon.t, 3);

  g.loadMap('meadow', 400);
  // Motes: a boss always leaves them, a Normal monster never.
  G.drops.length = 0; m = foe(440, 'poison'); m.d.boss = true; g.killMon(m); assert.strictEqual(G.drops.filter(d => d.id === 'venommote').length, 4);
  G.drops.length = 0; g.killMon(foe(440)); assert(!G.drops.some(d => g.ITEMS[d.id]?.mote));

  // The art on N: level 20, every class and path has one, and it strikes with its element.
  for (const [cls, path, el] of [['knight', null, 'earth'], ['knight', 'paladin', 'holy'], ['knight', 'lord', 'earth'], ['ranger', null, 'poison'], ['ranger', 'assassin', 'poison'], ['ranger', 'marksman', 'shadow'], ['mage', null, null], ['mage', 'archmage', null], ['mage', 'warlock', 'fire']]) {
    const q = hero(cls, path), sk = g.CLASSES[cls].skills.find(s => s.key === 'N'), name = path || cls;
    assert(sk.lvl === g.ART_LVL && q.skills[sk.id] >= 1, `${name}: the art is known`); assert.strictEqual(g.skillElement(q, sk), el);
    if (!el) { q.eq.weapon.el = 'spark'; assert.strictEqual(g.skillElement(q, sk), 'spark', 'a mage chooses the element with the staff'); }
    const t = foe(q.x + 60), hp = t.hp; pressed.KeyN = true; step(1.5); g.draw();
    assert(t.hp < hp && q.cdT[sk.id] > 0 && G.el === null, `${name}: N hits`);
    if (el === 'fire') assert(t.burnT > 0); if (el === 'poison') assert(t.poisonStacks > 0); if (el === 'holy') assert(t.holyMark > 0);
  }
  const young = hero('knight', null, 19); assert(!young.skills[g.CLASSES.knight.skills.find(s => s.key === 'N').id]); pressed.KeyN = true; step(0.2); assert(!G.fx.some(o => o.k === 'fissure'));
  for (const el of [...ELEMENT_IDS, 'none']) { const q = hero('mage'); q.eq.weapon.el = el; const t = foe(460, g.beatenBy(el) ? el : null); Object.assign(t, { burnT: 2, chillT: 2 }); step(0.1); g.draw(); }
}

// Boss Variety Overhaul & 4 Option A Biome Alpha Hunts mechanical verification.
{
  release(); const p = G.p = g.newPlayer('knight'); p.lvl = 50; p.sp = 49; g.calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp;
  // Thunder Ram: Deflectable Thunder Orb + Electrified Platforms.
  g.loadMap('peak', g.MAPS.peak.arena + 200);
  const ram = G.mons.find(m => m.type === 'ram');
  ram.seal.orbT = 0.01; ram.seal.elecT = 0.01; step(0.1);
  const orb = G.haz.find(h => h.k === 'orb');
  assert(orb && G.haz.some(h => h.art === 'elecPlats'), 'Thunder Ram fires deflectable orb and electrifies ledges');
  assert.strictEqual(orb.el, g.MON.ram.el, 'a hazard carries the element of the monster that let it loose');
  p.x = orb.x - 40; p.y = GROUND; p.face = 1;
  const ramHp0 = ram.hp;
  g.heavy(true, () => {});
  assert(orb.deflected && G.fx.some(o => o.k === 'orbDeflect'), 'Heavy hit deflects Thunder Orb back at Ram');
  step(1.5);
  assert(ram.hp < ramHp0 && ram.seal.phase === 'open', 'Deflected orb overloads and opens Thunder Ram');

  // Bell Diver: 75% front armor, always damageable (no invulnerable lock), back attacks deal full damage.
  g.loadMap('vein4', g.MAPS.vein4.arena + 200);
  const div = G.mons.find(m => m.type === 'diver');
  assert(div && div.d.shell === 0.25 && div.seal.alwaysDamageable, 'Bell Diver uses front armor instead of invulnerable shield');
  div.hp = 5000; div.face = -1; p.x = div.x - 60; p.crit = 0;
  g.hitMon(div, 1); const frontDmg = 5000 - div.hp;
  p.x = div.x + 60; g.hitMon(div, 1); const backDmg = 5000 - frontDmg - div.hp;
  assert(backDmg > frontDmg * 3, 'Flanking Bell Diver bypasses his 75% front shell');

  // Scald & Quench: Glacial Slide iceblock + slippery glaze + center Thermal Shock Steam Wall when hard.
  g.loadMap('forge5', g.MAPS.forge5.arena + 200);
  const scald = G.mons.find(m => m.type === 'scald'), quench = G.mons.find(m => m.type === 'quench');
  scald.hp = Math.round(scald.d.hp * 0.4);
  scald.seal.step = 'cast'; scald.seal.caster = scald; scald.seal.casting = true; scald.seal.broken = true;
  step(0.05);
  assert(G.haz.some(h => h.k === 'steam') && G.fx.some(o => o.k === 'steamWall'), 'Foundry Twins spawn Thermal Shock steam wall at center below 50% HP');
  quench.seal.casting = false;
  G.haz.length = 0; scald.seal.step = 'cast'; scald.seal.caster = quench; scald.seal.left = 0.01;
  step(0.1);
  assert(G.haz.some(h => h.art === 'iceblock'), 'Quench fires Glacial Slide ice blocks instead of copied Golem shards');

  // Option A Biome Alpha mechanics: Matriarch brambles, Broodmother Cinderpuff blast stun, Ironback 3-plate peel, Frostclaw Floe stillness mark.
  g.loadMap('depths', g.MAPS.depths.arena + 200); G.mons.length = 0; G.haz.length = 0;
  const mat = g.spawnMon('matriarch', g.MAPS.depths.arena + 500, g.MAPS.depths.arena + 500, GROUND);
  mat.seal.vineT = 0.01; step(0.1);
  assert(G.haz.some(h => h.k === 'bramble'), 'Bramble Matriarch spawns slowing thorn patches');
  p.x = G.haz.find(h => h.k === 'bramble').x; g.heavy(true, () => {});
  assert(mat.stun > 0, 'Clearing Bramble Matriarch vines stuns her');

  G.mons.length = 0; G.haz.length = 0;
  const ib = g.spawnMon('ironback', g.MAPS.depths.arena + 500, g.MAPS.depths.arena + 500, GROUND);
  assert.strictEqual(ib.plates, 3, 'Ironback Alpha starts with 3 dorsal plates');
  p.x = ib.x - 50; ib.face = -1;
  g.heavy(true, () => g.hitMon(ib, 1));
  g.heavy(true, () => g.hitMon(ib, 1));
  g.heavy(true, () => g.hitMon(ib, 1));
  assert(ib.plates === 0 && ib.d.shell === 0, '3 heavy/back hits peel all 3 Ironback plates and shatter his front shell');

  G.mons.length = 0; G.haz.length = 0;
  const fc = g.spawnMon('frostclaw', g.MAPS.depths.arena + 600, g.MAPS.depths.arena + 600, GROUND);
  p.x = g.MAPS.depths.arena + 200; fc.seal.stillX = p.x; fc.seal.stillT = 0.78;
  step(0.1);
  assert(G.haz.some(h => h.art === 'shard' && h.ice), 'Frostclaw Floe partner marks hero standing still > 0.8s');

  // 3-Phase Boss Engine: phase transitions, recurrent reinforcements, active movement, anti-platform-camping, mob platform hopping & negative buy guard.
  assert(!g.buy('hp', -5) && !g.buy('hp', 0) && !g.buy('hp', 1.5) && !g.buy('hp', 9999), 'buy rejects negative, zero, float and oversized quantities');
  g.loadMap('depths', g.MAPS.depths.arena + 160);
  const golem = G.mons.find(m => m.type === 'golem');
  const gx0 = golem.x;
  assert.strictEqual(g.bossPhase(golem), 1, 'boss starts in Phase 1 at full HP');
  step(0.6);
  assert(golem.x < gx0 - 10, 'Crystal Golem actively marches toward the hero instead of standing still');
  golem.hp = Math.floor(golem.d.hp * 0.65); step(0.1);
  assert.strictEqual(golem.phase, 2, 'boss transitions to Phase 2 below 70% HP');
  assert(G.mons.some(m => m.bossAdd && m.owner === golem), 'Phase 2 transition spawns arena reinforcements');
  for (const a of G.mons) if (a.bossAdd && a.owner === golem) g.hitMon(a, 1e5); step(0.1);
  golem.stun = 0; golem.staggerT = 0; golem.hp = Math.floor(golem.d.hp * 0.30); step(0.1);
  assert.strictEqual(golem.phase, 3, 'boss transitions to Phase 3 below 35% HP');
  golem.intermission = null; golem.stun = 0;
  // Anti-platform-camping: standing on an elevated arena platform triggers a telegraphed Ledge Strike.
  const ledge = g.MAPS.depths.plats.find(q => q[0] >= g.MAPS.depths.arena);
  p.x = ledge[0] + ledge[2] / 2; p.y = ledge[1]; p.ground = true; p.vx = p.vy = 0; p.hurtT = 99;
  G.haz.length = 0; step(1.7);
  assert(G.haz.some(h => h.art === 'ledgeZap'), 'camping on a boss arena platform triggers a Ledge Strike');
  // Killing the boss clears its spawned arena reinforcements.
  golem.hp = 1; g.hitMon(golem, 1e6); step(0.05);
  assert(!G.mons.some(m => m.bossAdd && m.owner === golem), 'killing the boss cleans up its remaining adds');

  // Regular walker mob hops up onto a platform directly above when aggroed.
  g.loadMap('meadow', 400); G.mons.length = 0;
  const plat = g.MAPS.meadow.plats[0]; // [190, 345, 390]
  const walker = g.spawnMon('beetle', plat[0] + 150, plat[0] + 150, GROUND);
  walker.x = plat[0] + 150; walker.aggro = 6; walker.hopCd = 0;
  p.x = plat[0] + 160; p.y = plat[1]; p.ground = true; p.vx = p.vy = 0;
  step(0.15);
  assert.strictEqual(walker.y, plat[1], 'aggroed ground mob hops onto the platform above to chase a camper');

  // Kraken 3-Phase Boss Engine: valid flying add pool, Phase 2 transition spawns adds, defeat cleans them up.
  assert(Array.isArray(g.BOSS_ADDS.kraken) && g.BOSS_ADDS.kraken.length > 0 && g.BOSS_ADDS.kraken.every(id => g.MON[id]?.fly), 'BOSS_ADDS.kraken uses valid flying Wreckline/Blackwake monsters');
  g.loadMap('blackwake', g.MAPS.blackwake.arena + 240);
  const kraken = G.mons.find(m => m.type === 'kraken');
  assert(kraken && g.bossPhase(kraken) === 1, 'Kraken starts in Phase 1 at full HP');
  step(0.1);
  kraken.hp = Math.floor(kraken.d.hp * 0.65); step(0.1);
  assert.strictEqual(kraken.phase, 2, 'Kraken transitions to Phase 2 below 70% HP');
  assert(G.mons.some(m => m.bossAdd && m.owner === kraken), 'Kraken Phase 2 transition spawns boss adds');
  kraken.intermission = null; kraken.seal.phase = 'open'; kraken.hp = 1; g.hitMon(kraken, 1e6); step(0.05);
  assert(kraken.dead && !G.mons.some(m => m.bossAdd && m.owner === kraken), 'killing Kraken cleans up its remaining adds');

  // Boss mobility & anti-platform-camping regression checks:
  // 1. Thunder Ram leaping charge hits a hero camping on an elevated platform.
  g.loadMap('peak', g.MAPS.peak.arena + 200);
  const peakRam = G.mons.find(m => m.type === 'ram');
  const peakLedge = g.MAPS.peak.plats.find(q => q[0] >= g.MAPS.peak.arena);
  const lx = peakLedge[0] + peakLedge[2] / 2, ly = peakLedge[1];
  Object.assign(p, { x: lx, y: ly, ground: true, vx: 0, vy: 0, hurtT: 0, guardT: 0, evadeT: 0, hp: p.maxHp = 1e6 });
  Object.assign(peakRam.seal, { phase: 'charge', locked: false, from: peakRam.x, fromY: GROUND, target: lx, targetY: ly, left: 0.01, duration: 0.32 });
  const ramHurt0 = p.hurtN; G.haz.length = 0; step(0.05);
  assert(p.hurtN > ramHurt0, 'Thunder Ram leaping charge strikes a hero camping on a platform');
  assert(G.haz.some(h => h.k === 'wave' && h.y === ly), 'Thunder Ram non-locked elevated slam sends shockwaves along the ledge');

  // 2. Bunny-hopping on a platform still accumulates campT and triggers Ledge Strike.
  g.loadMap('depths', g.MAPS.depths.arena + 200); G.haz.length = 0;
  const dGolem = G.mons.find(m => m.type === 'golem');
  const dLedge = g.MAPS.depths.plats.find(q => q[0] >= g.MAPS.depths.arena);
  p.hurtT = 99; dGolem.campT = 0;
  for (let i = 0; i < 140; i++) {
    p.x = dLedge[0] + dLedge[2] / 2;
    p.y = i % 10 < 5 ? dLedge[1] : dLedge[1] - 32;
    p.ground = i % 10 < 5; p.vx = p.vy = 0;
    frame(1 / 60);
    if (G.haz.some(h => h.art === 'ledgeZap')) break;
  }
  assert(G.haz.some(h => h.art === 'ledgeZap'), 'bunny-hopping on a boss arena platform still triggers Ledge Strike');

  // 3. Ironback Alpha Vaulting Charge arcs above GROUND and emits a tremor wave on landing.
  g.loadMap('depths', g.MAPS.depths.arena + 200); G.mons.length = 0; G.haz.length = 0;
  const vIb = g.spawnMon('ironback', dLedge[0] - 60, dLedge[0] - 60, GROUND);
  Object.assign(p, { x: dLedge[0] + dLedge[2] / 2, y: dLedge[1], ground: true, vx: 0, vy: 0, hurtT: 99 });
  vIb.seal.chargeT = 0.01; step(0.28);
  assert(vIb.y < GROUND - 20, 'Ironback Alpha Vaulting Charge arcs above GROUND toward an elevated hero');
  step(0.45);
  assert(G.haz.some(h => h.k === 'wave' && h.y === GROUND) && G.haz.some(h => h.k === 'wave' && h.y === dLedge[1]), 'Ironback Alpha emits ground and ledge tremor waves on landing');

  // 4. Bramble Matriarch aimed thorn targets elevated hero.
  G.mons.length = 0; G.haz.length = 0;
  const vMat = g.spawnMon('matriarch', g.MAPS.depths.arena + 450, g.MAPS.depths.arena + 450, GROUND);
  Object.assign(p, { x: vMat.x + 220, y: 260, ground: true, vx: 0, vy: 0 });
  vMat.seal.shotT = 0.01; step(0.05);
  assert(G.haz.some(h => h.k === 'shot' && h.art === 'thorn' && h.vy < -20), 'Bramble Matriarch aims thorns upward at elevated heroes');

  // 5. Kraken glides toward the hero during sound.
  g.loadMap('blackwake', g.MAPS.blackwake.arena + 240);
  const gKraken = G.mons.find(m => m.type === 'kraken');
  const kx0 = gKraken.x; p.x = g.MAPS.blackwake.arena + 200; p.hurtT = 99;
  step(0.6);
  assert(Math.abs(gKraken.x - kx0) > 10, 'Kraken actively repositions toward the hero during sound');

  // 6. Foundry Twins Firewalk sweeps elevated platform tier as well as the floor.
  g.loadMap('forge5', g.MAPS.forge5.arena + 200); G.haz.length = 0;
  const tScald = G.mons.find(m => m.type === 'scald');
  const fLedge = g.MAPS.forge5.plats.find(q => q[0] >= g.MAPS.forge5.arena);
  Object.assign(p, { x: fLedge[0] + fLedge[2] / 2, y: fLedge[1], ground: true, vx: 0, vy: 0, hurtT: 99 });
  Object.assign(tScald.seal, { step: 'cast', caster: tScald, left: 0.01 }); tScald.seal.casting = true; tScald.seal.broken = false;
  step(0.1);
  assert(G.haz.some(h => h.art === 'firewalk' && h.y === GROUND) && G.haz.some(h => h.art === 'firewalk' && h.y === fLedge[1]), 'Foundry Twins Firewalk sweeps both ground and elevated hero tier');

  // Lote A Tactical Combat checks:
  // 7. Selective interrupts (Slam interrupts, Cleave does not) + interrupt MP refund & +25% bonus dmg.
  {
    const th = G.p = g.newPlayer('knight'); th.lvl = 20; th.skills.cleave = 1; th.skills.slam = 1; g.calcStats(th); th.mp = th.maxMp - 40;
    g.loadMap('meadow', 600); G.mons.length = 0; G.haz.length = 0; th.face = 1;
    const caster = g.spawnMon('thorn', 660, 660, GROUND); caster.hp = 1e6; caster.cast = 1.0; caster.castMax = 1.15; caster.castName = 'THORN'; caster.castKind = 'interrupt';
    g.cast(g.CLASSES.knight.skills.find(s => s.id === 'cleave'));
    assert(caster.cast > 0 && !(caster.stun > 0), 'Cleave does not interrupt a casting foe');
    th.atkT = 0; th.mp = th.maxMp - 40; const mp0 = th.mp, slam = g.CLASSES.knight.skills.find(s => s.id === 'slam');
    g.cast(slam);
    assert(caster.cast === 0 && caster.stun >= g.INTERRUPT.stun && caster.brokenT > 0 && th.mp === mp0 - g.skillCost(th, slam) + Math.max(2, Math.round(th.maxMp * g.INTERRUPT.mpPct)), 'Slam interrupts casting foes, applies brokenT and restores MP');
    g.draw();
  }
  // 8. Perfect Dodge through a mob projectile grants Counter buff, MP and FX.
  {
    const d = G.p = g.newPlayer('ranger'); d.lvl = 1; g.calcStats(d); d.mp = d.maxMp - 15;
    g.loadMap('meadow', 500); G.mons.length = 0; G.haz.length = 0; G.fx.length = 0;
    d.evadeT = g.EVADE.time; d.hurtT = 0; d.cdT.perfectDodge = 0;
    G.haz.push({ k: 'shot', art: 'thorn', x: d.x, y: d.y - 24, vx: -100, vy: 0, g: 0, life: 1, atk: 10 });
    frame(1 / 60);
    assert(d.perfectT > 0 && d.mp > d.maxMp - 15 && G.fx.some(o => o.k === 'perfectDodge'), 'dashing through a shot triggers Perfect Dodge!');
  }
  // 9. Attack Speed scales with Agility, intrinsic weapon speed and aspdPct affix, clamped <= 2.2.
  {
    const a = G.p = g.newPlayer('knight'); a.lvl = 40; a.attrs.agility = 0; a.eq.weapon = { s: 'weapon', t: 2, r: 0 }; g.calcStats(a);
    const baseAspd = a.aspd;
    a.attrs.agility = 20; a.eq.weapon = g.makeGear('meadow_edge', { r: 2, ilvl: 20, noAffix: true });
    a.eq.weapon.aff = [['aspdPct', 10]]; g.calcStats(a);
    assert(a.aspd > baseAspd + 0.5 && g.weaponAspd(a.eq.weapon) === 12, 'Agility, Fast weapon and aspdPct raise Attack Speed');
    a.eq.weapon.aff = [['aspdPct', 200]]; g.calcStats(a);
    assert.strictEqual(a.aspd, 2.2, 'Attack Speed is clamped at 2.2x');
  }
  // 10. Newly telegraphed passive mob castSkill (Bumblepuff POP) charges and is interruptible by 3rd hit.
  {
    const k = G.p = g.newPlayer('knight'); k.lvl = 10; g.calcStats(k);
    g.loadMap('meadow', 600); G.mons.length = 0; G.haz.length = 0; k.face = 1;
    const puff = g.spawnMon('puff', 640, 640, GROUND); puff.hp = 1e6; puff.shotT = 0.01;
    step(0.1);
    assert(puff.cast > 0 && puff.castName === 'POP', 'Bumblepuff charges telegraphed POP castSkill');
    g.draw();
    k.chain = 1; k.chainT = 1; k.atkT = 0; tap('Space');
    assert(puff.cast === 0 && puff.stun >= g.INTERRUPT.stun - 0.05, 'third strike interrupts Bumblepuff POP cast');
  }
  // 11. Harbor Warden low-beam ledges do not punish the hero with a Ledge Strike, and returning from Wreckline lands clear of Kelpwood's cart.
  {
    const s = G.p = g.newPlayer('knight'); s.lvl = 55; g.calcStats(s);
    s.story.coastPass = s.story.seaChart = true; s.unsealed = ['light']; g.startRun('light', false, false); G.hunt.room = 3;
    g.loadMap('light4', 3850, 345, null, G.hunt); G.haz.length = 0; s.hurtT = 99;
    const gHarbor = G.mons.find(m => m.type === 'harbor');
    gHarbor.hp = Math.floor(gHarbor.d.hp * 0.3); gHarbor.phase = 3; gHarbor.campT = 0;
    Object.assign(gHarbor.seal, { phase: 'sweep', high: false, left: 1.55, duration: 1.55 });
    step(1.2);
    assert(!G.haz.some(h => h.art === 'ledgeZap'), 'Harbor Warden low beam does not trigger Ledge Strike while using a ledge');
    g.loadMap('wreckline', 68); portal('kelpwood');
    assert(G.mapId === 'kelpwood' && G.map.npcs.every(n => Math.abs(n.x - s.x) >= 60), 'Wreckline return lands clear of Kelpwood NPCs');
  }
}

// Combat depth: place, variety, blooms, champions, poise and one signature per boss.
{
  g.SPOT.bonus = tactics.spot; g.FLOW.bonus.splice(0, 9, ...tactics.flow); g.SIGN.first = tactics.first; g.SIGN.deep = tactics.deep; g.SIGN.gate.splice(0, 2, ...gates);
  const roll = Math.random, near = (a, b, note) => assert(Math.abs(a - b) <= 1, `${note}: ${a} vs ${b}`);
  const arena = cls => { const p = runner('meadow', 700); G.p = g.newPlayer(cls); G.p.lvl = 20; g.calcStats(G.p); G.p.x = 700; G.p.y = GROUND; G.p.ground = true; G.p.hp = G.p.maxHp = 1e6; G.p.mp = G.p.maxMp = 1e5; G.fx.length = G.texts.length = G.drops.length = 0; return G.p; };
  const foe = (x, type = 'beetle') => { const m = g.spawnMon(type, x, x, GROUND); m.x = x; m.face = Math.sign(G.p.x - x) || 1; m.hp = 1e6; return m; };
  const dealt = (m, mult = 1) => { const hp = m.hp; g.hitMon(m, mult); return hp - m.hp; };

  // the sweet spot: near for the Assassin, the tip for the Knight, far for the Ranger, the middle for the Mage
  for (const [cls, path, good, bad] of [['knight', null, 60, 5], ['ranger', null, 280, 60], ['ranger', 'assassin', 0, 120], ['mage', null, 160, 20], ['mage', null, 160, 400]]) {
    const p = arena(cls); if (path) { p.adv = true; p.path = path; g.calcStats(p); }
    const w = g.MON.beetle.w / 2, a = dealt(foe(700 + w + good)); p.flow = 0; p.moves = []; G.mons.length = 0;
    near(a / dealt(foe(700 + w + bad)), 1 + g.SPOT.bonus, `${path || cls}: the right distance pays`);
  }
  { // flow: variety fills it, one key does not, a blow breaks it, and the X power spends it
    const p = arena('knight'), m = foe(760, 'crag'); p.skills.cleave = p.skills.slam = p.skills.charge = p.skills.sunwheel = 3;
    const use = id => { p.atkT = 0; p.dash = 0; if (id === 'basic') g.attack(p); else { const sk = g.CLASSES.knight.skills.find(s => s.id === id); p.cdT[id] = 0; g.cast(sk); } };
    for (let i = 0; i < 24; i++) use('basic'); const mashed = p.flow;
    p.flow = 0; p.moves = []; for (let i = 0; i < 3; i++) for (const id of ['cleave', 'basic', 'slam']) use(id);
    assert(mashed >= 0.34 && mashed < 0.67 && g.flowRank(p) === 3, `one key reaches the first rank and no more, a rotation fills it: ${mashed} and ${p.flow}`);
    m.hp = 1e6; G.freeze = 0; p.moves = ['x', 'y']; const strong = dealt(m); p.flow = 0; near(strong / dealt(m), 1 + g.FLOW.bonus[3], 'full flow');
    p.flow = 1; const x = g.CLASSES.knight.skills.find(s => s.key === 'D'); p.skills[x.id] = 3; p.cdT[x.id] = 0; p.atkT = p.dash = 0; g.cast(x);
    assert(p.flow < 0.67 && G.fx.some(o => o.k === 'flowBreak'), 'the X power spends a full meter');
    p.dash = 0; p.hurtT = 0; p.guardT = 0; p.flow = 0.9; g.hurtPlayer(50, 1); near(p.flow * 100, 68, 'a blow lowers the flow');
    G.mons.length = 0; p.hurtT = 0; step(8); assert(p.flow === 0, 'and rest drains it');
  }
  { // plunge: in the air only, harder from higher, and it interrupts
    const drop = h => { const p = arena('mage'), m = foe(740, 'crag'); m.cast = 1; m.castMax = 1; p.y = GROUND - h; p.ground = false; keys.ArrowDown = pressed.Space = true; for (let i = 0; i < 40 && !p.ground; i++) frame(1 / 60); release(); return [1e6 - m.hp, m, p]; };
    const [low] = drop(50), [high, m, p] = drop(160);
    assert(high > low * 1.2 && m.stun > 0 && p.plunge === null && p.cdT.plunge > 0 && G.fx.some(o => o.k === 'plunge'), `the height is the power: ${low}, ${high}`);
    const q = arena('mage'); keys.ArrowDown = pressed.Space = true; frame(1 / 60); release(); assert(q.plunge === null && q.swing > 0, 'on the ground it is a plain attack');
  }
  { // blooms: the flask holds two, key 3 drinks them, a third is drunk on the spot, and none of it is saved
    const p = arena('ranger'), m = foe(1000);
    const take = id => { g.dropBloom(p.x, p.y, id); const d = G.drops.at(-1); d.x = p.x; d.y = d.fy; d.vy = 0; p.pickT = 0; frame(1 / 60); };
    const plain = dealt(m); p.flow = 0; m.hp = 1e6;
    take('fury'); take('star'); assert.deepStrictEqual(p.flask, ['fury', 'star']); assert(!g.bloomOn(p, 'fury'), 'a bloom waits in the flask');
    pressed.Digit3 = true; frame(1 / 60); assert(g.bloomOn(p, 'fury') && g.bloomOn(p, 'star') && !p.flask.length);
    p.blooms.star = 0; p.flow = 0; near(dealt(m) / plain, 1 + g.BLOOMS.fury.dmg, 'Fury');
    take('gale'); take('ward'); take('spring'); assert(g.bloomOn(p, 'gale') && p.flask.join() === 'ward,spring', 'the oldest one makes room');
    pressed.Digit3 = true; frame(1 / 60); const c = g.CLASSES.ranger.skills[0]; assert(g.skillCost(p, c) === 0 && p.wardN === 2, 'Spring and Ward');
    const hp = p.hp; g.hurtPlayer(500, 1); p.hurtT = 0; g.hurtPlayer(500, 1); assert(p.hp >= hp && !p.wardN); p.hurtT = 0; g.hurtPlayer(500, 1); assert(p.hp < hp, 'the Ward stops two hits, not three');
    p.hurtT = 9; G.mons.length = 0; step(13); assert(!Object.keys(g.BLOOMS).some(id => g.bloomOn(p, id)), 'every bloom ends'); g.save(); assert(!JSON.stringify(store).includes('flask'), 'no bloom is saved');
    const round = Array.from({ length: 5 }, () => g.nextBloom(p)); assert.strictEqual(new Set(round).size, 5, 'a round holds every kind once');
    Math.random = () => 0.01; foe(900); const one = G.mons.at(-1); one.hp = 1; G.drops.length = 0; g.hitMon(one, 1); assert(G.drops.some(d => d.k === 'bloom'), 'a monster can leave a bloom'); Math.random = roll;
    g.draw();
  }
  { // champions: rare, never in a Hunt, a run or a low meadow, and the ward one makes its pack tougher
    const p = arena('knight'), lucky = m => { Math.random = () => 0.05; g.crown(m); Math.random = roll; };
    const boss = foe(900, 'thorn'); lucky(boss); assert(boss.d.champ === 'ward' && boss.d.hp > g.MON.thorn.hp && g.MON.thorn.champ === undefined);
    const low = foe(900, 'puff'); lucky(low); assert(!low.d.champ, 'not below level ' + g.CHAMP.lvl);
    const hunted = foe(900, 'thorn'); G.hunt = { spec: {} }; lucky(hunted); G.hunt = null; assert(!hunted.d.champ, 'a Hunt keeps its clock');
    G.mons = [boss, foe(760, 'crag')]; boss.x = 900; const pal = G.mons[1]; pal.face = -1; const guarded = dealt(pal); p.flow = 0; p.moves = []; boss.x = 2000; near(dealt(pal) / guarded, 1 / g.CHAMP.cut, 'its pack takes half');
    boss.x = 900; g.draw(); boss.hp = 1; G.drops.length = 0; g.hitMon(boss, 9); assert(G.drops.some(d => d.k === 'bloom'), 'a champion always leaves a bloom');
    const storm = foe(800, 'thorn'); G.mons = [storm]; storm.d = { ...storm.d, champ: 'storm' }; storm.boltT = 0; storm.aggro = 9; G.haz.length = 0; frame(1 / 60); assert(G.haz.some(h => h.k === 'bolt' && h.x === p.x), 'lightning on the hero');
  }
  // A signature must be fair: a hero who reads the cue answers it with plain moves, and a hero who stands still never does.
  const go = (p, x, slack = 14) => { keys.ArrowRight = x > p.x + slack; keys.ArrowLeft = x < p.x - slack; };
  const leap = p => { if (p.ground) { pressed.ArrowUp = true; } keys.ArrowUp = true; };
  const room = x => x > G.map.arena + 45 && x < G.map.w - 45;
  const ANSWER = {
    golem(p, m, s) { const side = Math.sign(p.x - m.x) || 1, r = g.SIGNATURES.golem.r; go(p, s.near ? m.x + (room(m.x + side * (r + 50)) ? side : -side) * (r + 50) : m.x + side * (r - 90)); },
    ram(p, m, s) { go(p, m.x, 70); if (s.left < 0.12) { keys.ArrowLeft = keys.ArrowRight = false; pressed[m.x > p.x ? 'ArrowRight' : 'ArrowLeft'] = p.evadeT <= 0; } },
    diver(p, m, s) { const o = s.motes.filter(o => !o.done).sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0]; if (!o) return; go(p, o.x, 6); if (o.y < GROUND - 60 && Math.abs(o.x - p.x) < 60) leap(p); },
    scald(p, m, s) { go(p, s.x + (s.worn === 'fire' ? -s.fire : s.fire) * 70); },
    dragon(p, m, s) {
      if (s.phase === 'fall') { const free = [-160, -90, 90, 160].map(d => p.x + d).concat(p.x).filter(x => room(x) && s.rocks.every(r => Math.abs(r.x - x) > 75)).sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x))[0]; return go(p, free ?? p.x + 120, 6); }
      if (s.phase === 'inhale') { const lee = s.rocks.map(r => r.x + (Math.sign(r.x - m.x) || 1) * 60).filter(room).sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x))[0]; return go(p, lee, 8); }
      go(p, p.x);
    },
    matriarch(p, m, s) { if (s.phase !== 'tied') return go(p, p.x); s.way ??= 0; if (s.tiedAt !== s.x) { s.tiedAt = s.x; s.way = room(s.x + 320) ? 1 : -1; } go(p, s.x + s.way * 400); if (s.thorns.some(t => (t.x - p.x) * s.way > -30 && Math.abs(t.x - p.x) < 100 && (t.up || t.t < 0.3))) leap(p); },
    broodmother(p, m) { go(p, m.x - (Math.sign(m.x - p.x) || 1) * 60, 12); if (Math.abs(m.x - p.x) < 90) { p.face = Math.sign(m.x - p.x) || 1; pressed.Space = true; } },
    ironback(p, m, s) { const left = s.rocks.filter(r => !r.gone).sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0]; if (left) go(p, left.x + (Math.sign(left.x - m.x) || 1) * 90, 8); if (s.phase === 'run' && (m.x - p.x) * m.face < 0 && Math.abs(m.x - p.x) < 260) leap(p); },
    frostclaw(p, m, s) { go(p, s.lx, 20); if (s.to != null && (p.x - m.x) * Math.sign(s.to - m.x) > -20 && Math.abs(p.x - m.x) < 250) leap(p); },
    kraken(p, m, s) { const away = Math.sign(p.x - s.x) || 1, hot = s.marks.find(q => Math.abs(q.x - p.x) < 84), wall = !room(p.x + away * 70); if (hot && wall) go(p, hot.x - away * 110); else go(p, wall && !hot ? p.x + away * 30 : p.x + away * 200); },
    harbor(p, m, s) { if (s.phase === 'burn') go(p, s.xs[s.order[s.i]], 10); },
  };
  const arenaOf = type => {
    const id = Object.keys(g.MAPS).find(id => g.MAPS[id].arena != null && g.MAPS[id].spawns.some(q => q[0] === type)) || (g.HUNTS.find(h => h.bosses.includes(type)).arena || 'peak');
    const p = G.p = g.newPlayer('knight'); p.lvl = 45; g.clearInput(); g.calcStats(p); g.loadMap(id, 130); G.ui = 'game'; G.paused = false;
    if (!G.mons.some(m => m.type === type)) { G.mons = G.mons.filter(m => !m.d.boss && !m.d.prop); g.spawnMon(type, G.map.w - 320, G.map.w - 280, g.MON[type].fly ? 300 : GROUND); }
    p.x = (G.map.arena + G.map.w) / 2 - 60; p.y = GROUND; p.hp = p.maxHp = 1e7; p.mp = p.maxMp = 1e5;
    return [p, G.mons.find(m => m.type === type)];
  };
  const shown = new Set();
  const trial = (type, share, bot) => { // plays one signature. Returns its hits and how it ended
    const [p, m] = arenaOf(type); m.hp = Math.round(m.d.hp * share); m.phase = share < 0.35 ? 3 : 2; m.signLast = true;
    for (let i = 0; i < 1800 && !m.sign; i++) { p.hurtT = 1; p.vx = 0; m.signT = 0; m.addT = 99; frame(1 / 60); }
    assert(m.sign, `${type}: the signature begins`); p.hurtT = 0; const s = m.sign;
    for (let i = 0; i < 1800 && m.sign === s; i++) { m.addT = 99; release(); m.hp = Math.max(m.hp, m.d.hp * 0.2); if (bot) ANSWER[type](p, m, s); frame(1 / 60); shown.add(s.cue); for (const o of [...G.texts, ...G.log]) shown.add(o.s); if (i % 20 === 0) g.draw(); }
    assert(m.sign !== s, `${type}: the signature ends`); release(); g.clearInput();
    return { hits: s.hits, won: m.staggerT > 0, t: s.t, s };
  };
  { // poise: only good hits fill it, a full one staggers the boss between two moves, and the next one is harder
    const [p, m] = arenaOf('golem'); m.signT = 1e9; p.x = m.x - 60; p.hurtT = 1e9; const hp = m.hp;
    for (let i = 0; i < 90 && !(m.staggerT > 0); i++) { g.press(m, 0.06); frame(1 / 60); }
    assert(m.staggerT > 0 && m.stun > 0 && m.poise === 0 && m.staggers === 1, 'the boss staggers'); g.draw();
    const before = m.seal.left; step(0.5); assert.strictEqual(m.seal.left, before, 'its rite waits');
    step(5); g.press(m, 0.1); assert(m.poise < 0.09, 'the next stagger asks for more');
    const peal = { d: { boss: true, spare: true }, seal: {} }; g.press(peal, 1); assert(!peal.poise, 'a boss who is spared has no poise');
  }
  for (const type of Object.keys(g.BOSS_ADDS)) for (const share of [0.6, 0.3]) {
    const read = trial(type, share, true), idle = trial(type, share, false);
    assert(read.won && !read.hits, `${type} at ${share}: reading the cue answers ${g.SIGNATURES[type].name}`);
    assert(!idle.won, `${type} at ${share}: standing still does not`);
  }
  for (const type of Object.keys(g.SIGNATURES).filter(t => t !== 'scald')) { // the gate: no burst skips a signature, and no boss stays behind its gate
    const [p, m] = arenaOf(type); let frames = 0, signs = 0, was = null; p.x = G.map.arena + 60;
    while (!m.dead && G.mons.includes(m) && frames++ < 60 * 60) {
      m.addT = 99; p.hurtT = 1; p.hp = p.maxHp; if (m.seal) m.seal.alwaysDamageable = true;
      if (m.intermission) for (const a of G.mons) if (a.bossAdd && !a.dead && a.owner === m) g.hitMon(a, 1e4);
      if (m.sign && m.sign !== was) { signs++; was = m.sign; }
      if (!m.sign && frames > 1200 && frames % 20 === 0) { // late, so the rite is well past its first moves
        g.hitMon(m, 1e4); g.hitMon(m, 1e4); }
      frame(1 / 60);
    }
    assert(signs === 2 && frames < 60 * 60, `${type}: a burst still meets two signatures: ${signs} in ${frames / 60 | 0}s`);
  }
  { // the text of every signature fits the font and its panel
    for (const t of [...Object.values(g.SIGNATURES).flatMap(q => [q.name, q.rule]), ...Object.values(g.BLOOMS).flatMap(b => [b.name, b.note]), ...Object.values(g.CHAMPS).flatMap(c => [c.title, c.note]), ...['knight', 'lord', 'assassin', 'ranger', 'mage'].map(k => g.SPOT[k][2])]) shown.add(t);
    assert(shown.size > 60, 'the fights above showed their lines'); for (const t of shown) for (const ch of t) assert(ch === ' ' || g.FONT[ch], `the font has no ${ch} for: ${t}`);
    for (const s of Object.values(g.SIGNATURES)) assert(g.tw(s.rule) < 420, s.name + ': the rule fits the banner');
  }
  release(); g.clearInput();
}
// ---------- world atlas ----------
{
  const hero = at => { const p = G.p = g.newPlayer('ranger'); p.lvl = 60; g.calcStats(p); g.loadMap(at, 400); return p; };
  const open = MAPS => Object.keys(MAPS).filter(id => !MAPS[id].room);
  // Every place outside a dungeon stands on exactly one sheet, and every sheet names real places only.
  for (const id of open(g.MAPS)) assert.strictEqual(Object.values(g.REGIONS).filter(R => R.places[id]).length, 1, `${id}: one region`);
  for (const [r, R] of Object.entries(g.REGIONS)) for (const id of [...Object.keys(R.places), ...Object.keys(R.exits)]) assert(g.MAPS[id] && !g.MAPS[id].room && (R.places[id] || g.regionOf(id) !== r), `${r}: ${id}`);
  for (const id of Object.keys(g.MAPS)) assert(g.REGIONS[g.regionOf(id)], `${id}: a dungeon room stands under the place that holds its door`);

  // The map opens as the hero walks: a new hero reads the names behind the gates of Hearthvale, and nothing further.
  { const p = hero('town'); p.seen = ['town']; const { nodes, roads } = g.atlasLayout('valley'), next = new Set(g.MAPS.town.portals.map(q => q.to));
    for (const n of nodes) assert.strictEqual(n.kind === 'unknown', n.id !== 'town' && !next.has(n.id), `${n.id}: named only behind a gate the hero has seen`);
    assert(nodes.some(n => n.kind === 'unknown') && roads.every(o => o.a === 'town' || o.b === 'town'), 'a road shows only from a place the hero has entered');
    assert.strictEqual(g.atlasLayout('world').nodes.find(n => n.id === 'heights').name, '?', 'a region no gate leads to yet has no name'); }

  // The player's report: Moonfall has three gates, so the map shows three roads out of it and nothing else.
  let p = hero('moon'); p.seen = open(g.MAPS).filter(id => !g.MAPS[id].zone && !g.MAPS[id].hidden);
  let west = g.atlasLayout('west'), out = o => o.a === 'moon' ? o.b : o.b === 'moon' && o.both ? o.a : null;
  assert.deepStrictEqual(west.roads.map(out).filter(Boolean).sort(), ['amber', 'bell', 'ridge'], 'the roads out of Moonfall are its gates');
  assert(west.roads.some(o => o.a === 'flats' && o.b === 'moon' && !o.both), 'the road from the Flats is drawn one way');
  assert(/gates: Stormridge, Amberwood, Bellhaven$/.test(g.atlasNote(west.nodes.find(n => n.id === 'moon'))), 'pointing at Moonfall lists its gates');
  assert.deepStrictEqual(g.routeTo('flats').path, ['moon', 'bell', 'flats'], 'a route never runs against a one-way road');
  assert(!west.nodes.some(n => n.id === 'grove' || n.id === 'landing' || n.id === 'tidewell'), 'no signpost for a gate the story has not opened');
  assert(g.atlasLayout('beyond').nodes.every(n => n.kind === 'unknown') && g.atlasNote(g.atlasLayout('world').nodes.find(n => n.id === 'tide')) === 'Waters no chart of yours shows yet.');
  // The story's next step is on the map: the place gets its name as soon as the hero has stood by its gate, and the road there is found.
  Object.assign(p.story, { bellSeen: true, dusk: true });
  assert.deepStrictEqual(g.storyStep(p).slice(0, 2), ['Find Peal high in Bellroot Grove', 'perch']);
  assert.deepStrictEqual(g.routeTo('grove'), { path: ['moon', 'bell', 'grove'], lock: null });
  assert(g.atlasLayout('west').nodes.some(n => n.id === 'grove' && n.kind === 'exit' && n.name === 'Bellroot Grove') && g.atlasLayout('beyond').nodes.find(n => n.id === 'grove').kind === 'place');
  assert(g.atlasLayout('beyond').nodes.find(n => n.id === 'landing').kind === 'unknown', 'a place two gates away keeps its "?"');
  p.lvl = 10; assert(/level 50/.test(g.routeTo('crags').lock) && g.atlasLayout('valley').roads.some(o => o.b === 'amber' && o.level === 15) && !g.routeTo('amber').lock, 'a closed gate on the way says why, and an open way round is found'); p.lvl = 60;
  g.loadMap('vein3', 200); assert(g.regionOf(G.mapId) === 'valley' && g.routeTo('wood').path[0] === 'cave', 'inside a dungeon the hero stands at its door');

  // Layout: with every place open, no two marks touch, no road crosses another, and no road runs under a mark that is not one of its ends.
  p = hero('bell'); p.seen = Object.keys(g.MAPS); for (const f of g.FLAGS) p.story[f] = true; Object.assign(p.story, { coastPass: true, seaChart: true });
  const cross = ([a, b], [c, d]) => { const side = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0; };
  const cuts = ([a, b], [x0, y0, x1, y1]) => { // does the segment enter the box
    for (let i = 0; i <= 40; i++) { const x = a[0] + (b[0] - a[0]) * i / 40, y = a[1] + (b[1] - a[1]) * i / 40; if (x > x0 && x < x1 && y > y0 && y < y1) return true; }
    return false;
  };
  const legs = o => o.pts.slice(1).map((q, i) => [o.pts[i], q]);
  let gatesDrawn = 0;
  for (const view of ['world', ...Object.keys(g.REGIONS)]) {
    const { nodes, roads } = g.atlasLayout(view);
    for (const n of nodes) {
      assert(n.box[0] >= 0 && n.box[1] >= 0 && n.box[2] <= 480 && n.box[3] <= 210, `${view}: ${n.id} is off the sheet`);
      { const [x0, y0] = n.kind === 'place' ? [n.cx - n.r, n.cy - n.r] : n.box; assert(view === 'world' || y0 >= 18 || x0 >= 18 + g.tw(g.REGIONS[view].name), `${view}: ${n.id} stands on the title of the sheet`); } // a place is a ring over a plate: only the ring reaches that high
      for (const m of nodes) assert(m === n || n.box[2] <= m.box[0] || m.box[2] <= n.box[0] || n.box[3] <= m.box[1] || m.box[3] <= n.box[1], `${view}: ${n.id} touches ${m.id}`);
      for (const ch of n.name || g.MAPS[n.id].name) assert(ch === ' ' || g.FONT[ch], `${view}: "${ch}" of ${n.id} is not in the font`);
    }
    for (const o of roads) {
      for (const q of roads) if (q !== o) for (const u of legs(o)) for (const v of legs(q)) assert(!cross(u, v), `${view}: the road ${o.a}-${o.b} crosses ${q.a}-${q.b}`);
      if (view !== 'world') for (const n of nodes) if (n.id !== o.a && n.id !== o.b) for (const u of legs(o)) assert(!cuts(u, n.box), `${view}: the road ${o.a}-${o.b} runs under ${n.id}`);
    }
    if (view !== 'world') gatesDrawn += roads.filter(o => g.regionOf(o.a) === view && g.regionOf(o.b) === view).length + roads.filter(o => g.regionOf(o.a) !== g.regionOf(o.b)).length / 2;
    g.paintAtlas(view, undefined, 'hall', 'hall'); // and every sheet paints
  }
  // Every road of the game is on a sheet: inside its region, or as a signpost on both sides of a border.
  const all = new Set(); for (const a of open(g.MAPS)) for (const q of [...g.MAPS[a].portals, ...(g.MAPS[a].sinks || [])]) if (!q.dungeon && !q.door) all.add([a, q.to].sort().join(' '));
  assert.strictEqual(gatesDrawn, all.size, 'every road is drawn once');
}

// ---------- Lote B: Mobbing Loop, Timed Return Portals & Rare Mob Forge Reagents ----------
{
  // 11. Return Portal 10s out-of-combat lock, 60s TTL decay and portalClose VFX.
  const p = runner('meadow', 600); p.lvl = 20; g.calcStats(p); p.hp = p.maxHp;
  const foe = g.spawnMon('puff', 660, 660, GROUND); foe.hp = 1e6;
  g.hitMon(foe, 1);
  assert.strictEqual(p.combatT, g.PORTAL_COMBAT_CD, 'hitting a mob triggers the 10s combat portal lock');
  tap('KeyT'); assert.strictEqual(G.mapId, 'meadow', 'T refuses to open a portal during combat');
  G.mons.length = 0;
  step(g.PORTAL_COMBAT_CD + 0.1);
  assert.strictEqual(p.combatT, 0, 'combat timer clears after 10s out of combat');
  tap('KeyT');
  assert(G.mapId === 'town' && G.returnTrip && Math.abs(G.returnTrip.ttl - g.PORTAL_TTL) < 0.05, 'out-of-combat T opens a timed return portal');
  G.returnTrip.ttl = 5; g.draw();
  step(5.1);
  assert(!G.returnTrip && G.fx.some(o => o.k === 'portalClose'), 'return portal expires after TTL with portalClose VFX');

  // 12. Aggroed ground mob drops down from an elevated platform to chase the hero below.
  const p2 = runner('meadow', 500, GROUND); p2.lvl = 20; g.calcStats(p2); p2.hp = p2.maxHp;
  const ledge = g.MAPS.meadow.plats.find(q => q[1] < GROUND && q[2] >= 200);
  const dropr = g.spawnMon('beetle', ledge[0] + ledge[2] / 2, ledge[0] + ledge[2] / 2, ledge[1]);
  dropr.aggro = 6; dropr.hopCd = 0; dropr.rushT = 9;
  p2.x = dropr.x + 20; p2.y = GROUND; p2.ground = true;
  step(0.1);
  assert.strictEqual(dropr.y, GROUND, 'aggroed ground mob drops down from a platform to pursue the hero below');

  // 13. Knight Z Brace emits Warcry taunt pulling mobs within 360px.
  const kn = runner('meadow', 600, GROUND); kn.lvl = 20; g.calcStats(kn); kn.hp = kn.maxHp;
  const far = g.spawnMon('beetle', 910, 910, GROUND); far.aggro = 0; far.rushT = 9;
  const lurk = g.spawnMon('knothop', 850, 850, GROUND); lurk.lurk = true; lurk.aggro = 0;
  kn.cdT.warcry = 0; keys.KeyZ = true; frame(1 / 60); keys.KeyZ = false;
  assert(far.aggro >= 6 && !lurk.lurk && lurk.aggro >= 6 && kn.cdT.warcry > 3.5 && G.fx.some(o => o.k === 'warcry'), 'Knight Brace lets out Warcry pulling nearby foes');

  // 14. Pack Clear! AoE multi-kill streak grants +20% bonus EXP, +8% MP, and VFX.
  const pk = runner('meadow', 600, GROUND); pk.lvl = 20; g.calcStats(pk); pk.xp = 0; pk.mp = pk.maxMp - 40;
  const baseXp = g.MON.puff.xp, mp0 = pk.mp;
  for (let i = 0; i < 3; i++) {
    const m = g.spawnMon('puff', 650 + i * 20, 650 + i * 20, GROUND);
    g.killMon(m);
  }
  assert.strictEqual(pk.xp, baseXp * 3 + Math.max(1, Math.round(baseXp * 0.2)), '3rd rapid kill grants +20% Pack Clear bonus EXP');
  assert(pk.mp > mp0 && G.fx.some(o => o.k === 'packClear'), 'Pack Clear restores MP and triggers VFX');

  // 15. Mob-exclusive rare forge reagents drop from elites, survive sellMats, and paint in-bounds icons.
  const rg = runner('amber', 600, GROUND); rg.lvl = 30; g.calcStats(rg);
  const rareIds = Object.keys(g.ITEMS).filter(id => g.ITEMS[id].rare);
  assert.strictEqual(rareIds.length, 8, '8 mob-exclusive rare forge reagents registered');
  for (const id of rareIds) {
    rg.inv[id] = 2;
    withinBounds(g.itemArt(id));
    G.drops.push({ k: 'item', id, x: 600, y: GROUND, fy: GROUND, vy: 0, t: 10 });
  }
  g.draw();
  g.sellMats();
  assert(rareIds.every(id => rg.inv[id] === 2), 'sellMats never sells mob-exclusive rare forge reagents');
  G.drops.length = 0;
  const gFox = g.spawnMon('fox', 650, 650, GROUND, true);
  Math.random = () => 0.5;
  g.killMon(gFox);
  assert(G.drops.some(d => d.k === 'item' && d.id === 'ember_heart'), 'Giant Ember Fox drops Ember Heart rare reagent');

  // 16. Tank companion (bryn) pulls nearby foes with Warcry during allySkill.
  const mn = G.p = g.newPlayer('ranger'); mn.lvl = 30; mn.party = ['bryn', 'lyra']; mn.unsealed = ['vein']; g.calcStats(mn);
  g.startRun('vein', true);
  const bryn = G.hunt.allies.find(a => a.compId === 'bryn');
  const pullFoe = g.spawnMon('crag', bryn.x + 180, bryn.x + 180, bryn.y); pullFoe.aggro = 0;
  bryn.skillCd = 0; bryn.atkT = 0; bryn.leapT = 0; bryn.x = mn.x + 70;
  pullFoe.x = bryn.x + 120; pullFoe.y = bryn.y;
  frame(1 / 60);
  assert(pullFoe.aggro >= 5.5 && G.fx.some(o => o.k === 'warcry'), 'Sir Bryn pulls nearby mobs when using Sunburst');
  release(); g.clearInput();
}

// A hero's name reaches the menus as HTML and the bitmap font on the screen: only letters and digits pass, and it survives a save.
{
  assert.strictEqual(g.heroName('<b onclick=x>Ana Clara 99 and more'), 'bonclickxAna');
  assert.strictEqual(g.heroName(undefined), '');
  const p = runner(); p.name = 'Nash7'; g.save(); assert.strictEqual(g.loadSave().name, 'Nash7');
  p.name = '"><img>'; g.save(); assert.strictEqual(g.loadSave().name, 'img');
}
// The name of a boss and its phase fit over its bar, so the narrowest window keeps them off the minimap.
for (const id in g.BOSS_ADDS) for (const tag of ['PHASE III', 'BARRIER 4']) assert(g.tw(g.MON[id].name) + 6 + g.tw(tag) + 10 <= 260, `${id}: ${tag} fits over the bar`);
{ // a hero at the counter: both names can be read
  const p = runner('town', 600); p.x = g.MAPS.town.npcs.find(n => n.id === 'shop').x; p.y = GROUND; G.cam = g.viewX(p.x); g.draw();
  assert(g.plates.length > 1 && g.plates.every((a, i) => g.plates.every((b, j) => i === j || a[0] >= b[0] + b[2] || b[0] >= a[0] + a[2] || Math.abs(a[1] - b[1]) >= 12)), 'no name covers another');
}
// The view fills any window. It never leaves the map, and a sealed arena narrower than the view shows the road behind it.
for (const w of [900, 960, 1140]) {
  runner(); g.setW(w);
  for (const id in g.MAPS) { g.loadMap(id, 130); for (const x of [0, 500, G.map.w]) { const cam = g.viewX(x); assert(cam >= 0 && cam + w <= G.map.w, id + ' stays in view at ' + w); } }
  g.loadMap('hall', g.MAPS.hall.arena + 200); assert(G.cam + w <= G.map.w, 'the arena fits a view of ' + w);
}
g.setW(960);

// Day and night: every page starts in some hour, the light changes smoothly, and both halves of the day come.
{
  assert(g.nightness(0) === 0 && g.nightness(g.DAY * .7) === 1 && g.nightness(g.DAY * 3.7) === 1);
  for (let t = 0; t < g.DAY * 2; t++) assert(Math.abs(g.nightness(t + 1) - g.nightness(t)) < .06, 'no jump in the light at ' + t);
}
// Sight: a dark cave leaves a circle, a Blightspore's hit a small one. Time, a victory or a new map brings the light back. A shield keeps it out.
{
  const p = runner(); g.loadMap('shafts', 130); assert.strictEqual(G.sight, g.SIGHT.dark);
  g.loadMap('meadow', 130); G.mons = []; assert.strictEqual(G.sight, g.SIGHT.open); p.hp = p.maxHp = 1e6; p.hurtT = 0;
  const foe = { d: g.MON.blightspore };
  g.hurtPlayer(10, 1, false, foe); assert.strictEqual(G.blindT, g.MON.blightspore.blind);
  step(1); const left = G.blindT; assert(G.sight < g.SIGHT.blind * 1.3); g.hurtPlayer(10, 1, false, foe); assert.strictEqual(G.blindT, left, 'a second hit adds no time');
  step(left + 2); assert(!(G.blindT > 0) && G.sight > g.SIGHT.open * .95, 'sight comes back');
  g.hurtPlayer(10, 1, false, foe); const m = g.spawnMon('beetle', 2000, 2100); g.killMon(m); assert.strictEqual(G.blindT, 0, 'a victory brings the light back');
  g.hurtPlayer(10, 1, false, foe); g.loadMap('town', 300); assert.strictEqual(G.blindT, 0);
  p.brace = true; p.deflectT = 0; p.face = 1; g.hurtPlayer(10, -1, false, foe); assert(!(G.blindT > 0), 'a raised shield keeps the dust out'); p.brace = false;
}
// The Gloom Broodmother takes the hero's sight from phase II on, after a warning.
{
  const p = runner(); p.hp = p.maxHp = 1e6; g.loadMap('peak', g.MAPS.peak.arena + 300); G.mons = [];
  const m = g.spawnMon('broodmother', p.x + 200, p.x + 210); m.seal ||= null; if (!m.seal) g.RITES.broodmother.start(m);
  const gloom = () => G.haz.find(h => h.art === 'gloom'), run = s => { for (let i = 0; i < s * 60; i++) g.RITES.broodmother.update(m, 1 / 60); };
  run(3); assert(!gloom(), 'phase I leaves the hero their sight');
  m.hp = m.d.hp * .6; run(2); const h = gloom(); assert(h && h.t >= 1 && h.hit(p) && !h.hit({ x: p.x + 140, y: p.y }), 'a marked cloud the hero can walk out of');
  G.mons = []; G.haz = [h]; p.hurtT = 0; step(1.3); assert(G.blindT > 5, 'standing in it blinds');
}
// The opening scene really draws, and every drawing of the night and of the dark.
{
  const p = G.p, ui = G.ui; G.p = null; G.cam = 900; g.draw();
  assert(G.cam === 0, 'The opening does not keep the camera of the last map');
  g.setOpened(true); G.ui = 'title'; const looks = Object.keys(g.CLASSES).map(c => g.newPlayer(c)); // the stage: the chosen hero waits, plays every pose of the combo, and rests
  for (const [i, look] of looks.entries()) {
    g.setStage('title', looks, [false, false, i !== 2], i); const t0 = G.t, poses = new Set();
    for (let t = 0; t < 5.5; t += 1 / 24) { G.t = t0 + t; g.draw(); poses.add(g.showPose(look, t)?.pose); }
    assert(g.showPose(look, .2) === null && g.showPose(look, 4) === null && poses.size === 4, look.cls + ' plays three moves on the stage'); G.t = t0;
  }
  g.setOpened(false); G.ui = ui; G.p = p;
  for (const id of ['town', 'meadow', 'wood', 'shafts', 'gallery']) { g.loadMap(id, 300); for (const k of [0, .48, .7]) { G.dawn = g.DAY * k - G.t; g.draw(); } G.blindT = 2; G.sight = g.SIGHT.blind; g.draw(); }
  G.dawn = 0; g.loadMap('town', 300);
}

// ---------- Lote C: Hunt Ritual Altars, Dungeon Permanent Seals & Boss Phase Intermissions ----------
{
  const heroAt = (map, x, lvl = 30) => { release(); g.clearInput(); const p = G.p = g.newPlayer('knight'); p.lvl = lvl; g.calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp; g.loadMap(map, x, GROUND); return p; };

  // 1. Hunt Ritual Altar E2E: kills alone stay locked, relics + E at Altar opens the boss rift, second E enters the arena.
  const hp = heroAt('town', 680, 20);
  assert(g.startHunt(0) && G.mapId === 'wood');
  const spec0 = g.HUNTS[0];
  for (const m of G.mons.slice(0, spec0.goal)) g.hitMon(m, 1e4);
  assert(G.hunt.n === spec0.goal && !g.enterArena(), 'kills alone do not open boss arena');
  for (const d of G.drops) if (d.k === 'relic') g.collect(d);
  assert(G.hunt.relics === spec0.relics && g.huntReadyForRitual(G.hunt) && !g.enterArena(), 'relics prepare the ritual without skipping the altar');
  g.settle(hp, spec0.altarX, GROUND);
  tap('KeyE');
  assert(G.hunt.ritualDone && g.huntRitualOpen(G.hunt) && G.fx.some(o => o.k === 'ritualOpen'), 'activating the Ritual Altar triggers ritualOpen VFX');
  g.draw();
  tap('KeyE');
  assert(G.mapId === spec0.arena && G.hunt.stage === 0, 'pressing E at the open Altar rift enters the boss arena');

  // 2. Dungeon Permanent Sealing Ritual: sealed refusal, offering consumption, persistence, and legacy auto-unseal.
  const dp = heroAt('town', 680, 30);
  assert(!g.dungeonUnsealed(dp, 'vein') && !g.startRun('vein'), 'sealed dungeon refuses startRun');
  assert(!g.unsealDungeon('vein'), 'unsealDungeon refuses when regional offering is missing');
  dp.inv.prism_core = 1; dp.inv.dust = 3;
  assert(g.unsealDungeon('vein') && g.dungeonUnsealed(dp, 'vein'), 'offering regional reagents permanently unseals the dungeon');
  assert.strictEqual(dp.inv.prism_core, 0); assert.strictEqual(dp.inv.dust, 0);
  assert(G.fx.some(o => o.k === 'ritualOpen'), 'unsealDungeon emits ritualOpen VFX');
  g.save();
  const reloaded = g.loadSave();
  assert(g.dungeonUnsealed(reloaded, 'vein'), 'unsealed state persists across save/load');
  assert(g.startRun('vein') && G.mapId === 'vein1', 'unsealed dungeon allows startRun');
  dp.runs.foundry = { clears: 1, best: 400, rank: 'A' }; g.save();
  assert(g.dungeonUnsealed(g.loadSave(), 'foundry'), 'legacy clears auto-unseal the dungeon');

  // 3. Boss Phase II (70%) & Phase III (35%) True Intermissions: barrier, adds, 90% DR floor, shatter reward.
  const bp = heroAt('depths', g.MAPS.depths.arena + 130, 35);
  const golem = G.mons.find(m => m.type === 'golem');
  frame(1 / 60);
  golem.hp = Math.floor(golem.d.hp * 0.68);
  frame(1 / 60);
  assert(golem.intermission && golem.intermission.phase === 2, 'Golem enters Phase II intermission at <= 70% HP');
  const p2Adds = G.mons.filter(o => o.bossAdd && !o.dead && o.owner === golem);
  assert.strictEqual(p2Adds.length, 3, 'Phase II intermission spawns 3 adds');
  const f65 = golem.intermission.floor;
  g.hitMon(golem, 1e5);
  assert.strictEqual(golem.hp, f65, 'intermission barrier clamps HP at Phase II floor');
  g.hitMon(golem, 1e5);
  assert(G.texts.some(t => t.s === 'Barrier!'), 'hitting a floored barrier shows Barrier! feedback');
  g.draw();
  g.hitMon(p2Adds[0], 1e5);
  assert(G.fx.some(o => o.k === 'orbDeflect'), 'killing an intermission add fires a shatter bolt');
  for (const a of p2Adds.slice(1)) g.hitMon(a, 1e5);
  frame(1 / 60);
  assert(!golem.intermission && golem.stun > 1.5 && golem.brokenT > 2.2 && golem.staggerT > 2.2 && bp.flow > 0, 'killing the last add shatters the barrier with stun, brokenT, stagger and Flow');
  assert(G.fx.some(o => o.k === 'pylonShatter') && G.texts.some(t => t.s === 'Barrier Shattered!'), 'shatter triggers VFX and float text');

  // Phase III (<= 35% HP) spawns 4 adds and clamps at 30% floor.
  golem.signN = 1; golem.signHard = true; golem.hp = Math.floor(golem.d.hp * 0.34); golem.stun = 0; golem.staggerT = 0;
  frame(1 / 60);
  assert(golem.intermission && golem.intermission.phase === 3, 'Golem enters Phase III intermission at <= 35% HP');
  const p3Adds = G.mons.filter(o => o.bossAdd && !o.dead && o.owner === golem);
  assert.strictEqual(p3Adds.length, 4, 'Phase III intermission spawns 4 adds');
  g.hitMon(golem, 1e5);
  assert.strictEqual(golem.hp, Math.ceil(golem.d.hp * 0.30), 'Phase III barrier clamps HP at 30% floor');

  // 4. Intermission 16s safety timeout clears barrier without softlocking or granting shatter stun.
  for (let i = 0; i < 60 * 17 && golem.intermission; i++) { bp.hurtT = 1; bp.hp = bp.maxHp; frame(1 / 60); }
  assert(!golem.intermission && golem.stun <= 0, '16s safety timeout clears intermission without shatter stun');

  // 5. Intermission never cancels an active signature or mid-cast Twin spell.
  heroAt('depths', g.MAPS.depths.arena + 130, 30);
  const g2 = G.mons.find(m => m.type === 'golem');
  frame(1 / 60);
  g2.sign = { rite: 'sign', id: 'golem', t: 0, left: 2, duration: 2, hits: 0, cue: 'Test' };
  g2.hp = Math.floor(g2.d.hp * 0.65); g2.phase = 1;
  frame(1 / 60);
  assert(!g2.intermission && g2.sign, 'active signature blocks intermission trigger');
  g2.sign = null; g2.seal.casting = true;
  frame(1 / 60);
  assert(!g2.intermission && g2.seal.casting, 'active seal casting blocks intermission trigger');
  release(); g.clearInput();
}

// Town services: the shared vault, paid room and the wheel.
{
  release(); for (const k in store) delete store[k];
  G.slot = 0; const p = G.p = g.newPlayer('knight'); p.lvl = 20; g.calcStats(p); g.loadMap('town', 680);
  const sword = () => ({ s: 'weapon', t: 2, r: 1 });
  p.bag = [sword(), { s: 'hat', t: 3, r: 2 }]; p.coins = 5000;
  assert(g.storeGear(0) && p.bag.length === 1 && g.loadVault().gear[0].t === 2 && !g.storeGear(5), 'a piece moves to the vault');
  assert(g.moveCoins(3000) && p.coins === 2000 && g.loadVault().coins === 3000);
  for (const n of [2001, -3001, 0, .5, NaN, Infinity]) assert(!g.moveCoins(n), 'no coins from nothing: ' + n);
  assert(p.coins === 2000 && g.loadVault().coins === 3000);
  g.loadMap('meadow', 400); assert(!g.storeGear(0) && !g.takeGear(0) && !g.moveCoins(1) && !g.growBag() && !g.growVault() && g.spinWheel(0) === -1, 'the services are in the towns');
  g.loadMap('town', 680); g.save();
  // Another hero of the same player finds it all.
  G.slot = 1; const q = G.p = g.newPlayer('mage'); g.loadMap('bell', 850);
  assert(g.takeGear(0) && q.bag[0].t === 2 && !g.loadVault().gear.length && g.moveCoins(-3000) && q.coins === 3000);
  q.bag = Array.from({ length: g.bagMax(q) }, sword); assert(g.storeGear(0)); q.bag.push(sword()); assert(!g.takeGear(0) && g.loadVault().gear.length === 1, 'a full bag takes nothing');
  // Paid room: each step costs its price once, and the save keeps it.
  q.coins = g.BAG_UP.cost[0] - 1; assert(!g.growBag());
  q.coins = 1e6; const start = g.bagMax(q); let paid = 0;
  for (const c of g.BAG_UP.cost) { assert(g.growBag()); paid += c; }
  assert(!g.growBag() && q.coins === 1e6 - paid && g.bagMax(q) === start + g.BAG_UP.step * g.BAG_UP.cost.length);
  for (const c of g.VAULT.cost) { assert(g.growVault()); paid += c; }
  assert(!g.growVault() && q.coins === 1e6 - paid && g.loadVault().up === g.VAULT.cost.length);
  q.bag = Array.from({ length: g.bagMax(q) }, sword); g.save(); assert(g.loadSave(1).bag.length === g.bagMax(q) && g.loadSave(1).bagUp === g.BAG_UP.cost.length, 'a bigger bag survives a reload');
  let stored = 0; do { q.bag = [sword()]; } while (g.storeGear(0) && stored++ < 99);
  assert(g.loadVault().gear.length === g.vaultMax(g.loadVault()) && q.bag.length === 1, 'the vault has an end');
  q.bag = []; g.save();
  // The browser refuses one of the two saves: nothing moves, nothing doubles.
  for (const refuse of [g.vaultKey(), g.SAVE_KEY + '-1']) {
    const before = { ...store }, coins = q.coins, bag = q.bag.length, set = localStorage.setItem;
    localStorage.setItem = (k, v) => { if (k === refuse) throw Error('full'); set(k, v); };
    assert(!g.moveCoins(100) && !g.takeGear(0) && q.coins === coins && q.bag.length === bag);
    localStorage.setItem = set; assert.deepStrictEqual(store, before);
  }
  store[g.vaultKey()] = '{"up":99,"coins":-5,"gear":[{"s":"weapon","t":999,"r":-4},null,"x"]}';
  const bad = g.loadVault(); assert(bad.up === g.VAULT.cost.length && bad.coins === 0 && bad.gear.length <= 1); store[g.vaultKey()] = 'nope'; assert.deepStrictEqual(g.loadVault(), { up: 0, coins: 0, gear: [] });
  // The wheel: the stake is paid, the prize on the wedge is granted, and over time the coins alone never pay for it.
  const random = Math.random;
  for (const [tier, w] of g.WHEEL.entries()) {
    const back = w.prizes.reduce((sum, z) => sum + (z?.[0] === 'coins' ? z[1] : 0), 0) / w.prizes.length;
    assert(back < w.stake * .6 && w.prizes[0] && w.prizes.filter(z => !z).length * 2 < w.prizes.length, w.name + ' keeps a share and pays often');
    for (const [i, z] of w.prizes.entries()) {
      Math.random = () => (i + .5) / w.prizes.length; q.coins = w.stake;
      const held = k => k in g.ITEMS ? q.inv[k] : q[k], was = z && z[0] !== 'coins' ? held(z[0]) : 0;
      assert(g.spinWheel(tier) === i); assert(q.coins === (z?.[0] === 'coins' ? z[1] : 0) && (!z || z[0] === 'coins' || held(z[0]) === was + z[1]), `${w.name} wedge ${i}`);
      assert(g.loadSave(1).coins === q.coins, 'a spin is saved at once');
    }
    q.coins = w.stake - 1; assert(g.spinWheel(tier) === -1 && q.coins === w.stake - 1);
  }
  Math.random = random; assert(g.spinWheel(9) === -1); G.slot = 0;
}
// The streets: everything stands on a floor, no ledge cuts through a building, and nothing hides a resident or a gate.
for (const [id, q] of Object.entries(g.towns.PLAN)) {
  const m = g.MAPS[id], things = [...q.build, ...q.props, ...q.lamps.map(l => ['lamp', ...l]), ...q.signs.map(([, x, y]) => ['sign', x, y])];
  for (const [x, y, w] of q.under) assert(m.plats.some(l => l[0] === x && l[1] === y && l[2] === w), `${id}: a support without its ledge at ${x},${y}`);
  for (const [kind, x, y] of things) {
    const [half, high] = g.towns.SIZE[kind].map(v => v / g.PXS), at = `${id}: ${kind} at ${x},${y}`, small = g.towns.SIZE[kind][0] < 55 && !['lamp', 'sign', 'arch', 'tall'].includes(kind);
    assert(!m.plats.some(([a, b, w]) => b < y && b > y - high && a < x + half && a + w > x - half), at + ' is cut by a ledge');
    assert(y === GROUND || m.plats.some(([a, b, w]) => b === y && a <= x - half * .6 && a + w >= x + half * .6), at + ' hangs in the air');
    if (small) assert(!m.npcs.some(n => (n.y || GROUND) === y && Math.abs(n.x - x) < half + 30), at + ' covers a resident');
    if (kind !== 'arch') assert(!m.portals.some(n => (n.y || GROUND) === y && Math.abs(n.x - x) < half + 45), at + ' covers a gate');
  }
  // Shop, forge, bank and wheel are apart from each other, and all but the first need a climb.
  const services = m.npcs.filter(n => ['shop', 'flint', 'anvil', 'banker', 'dealer'].includes(n.id));
  for (const a of services) { assert(a.y < GROUND, `${id}: ${a.id} stands on the street`); for (const b of services) assert(a === b || Math.abs(a.x - b.x) > 900, `${id}: ${a.id} and ${b.id} are neighbours`); }
  assert(services.length >= 3 && m.w > 5000);
}
console.log('ok');
