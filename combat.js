'use strict';
// Combat depth: where the hero stands, what the hero does next, what the hero saves, and one signature move per boss.
// Rules only. combatart.js draws everything here. Both files load after story.js.

// ---------- sweet spot: every class has a distance that pays ----------
// The gap runs from the hero to the near side of the foe, in world units. A hit inside the band deals `bonus` more.
const SPOT = {
  bonus: 0.2,
  knight: [44, 1e4, 'Hit with the tip of the blade'], lord: [76, 1e4, 'Hit with the tip of the lance'], assassin: [-1e4, 16, 'Strike from point blank'],
  ranger: [220, 1e4, 'Shoot from far away'], mage: [90, 270, 'Cast from the middle distance'],
};
const spotOf = p => SPOT[p.path] || SPOT[p.cls];
const gapTo = (p, m) => Math.abs(m.x - p.x) - m.d.w / 2;
const inSpot = (p, m) => { const [lo, hi] = spotOf(p), gap = gapTo(p, m); return gap >= lo && gap <= hi; };

// ---------- flow: varied, well placed attacks raise the damage ----------
// fresh: a move that is not one of the last two. stale: a repeat. A clean answer (perfect dodge, deflect, interrupt) pays the most.
// finish: the third strike of a combo pays without variety, but only up to the first rank, so a young hero with two moves gets there. kill: a fallen foe carries the meter to the next one.
// hurt: what a blow takes away. The meter always leaks, and drains fast after `hold` seconds without a gain.
// At full flow the X power spends the meter: `breaker` more damage, back to the first rank.
const FLOW = { fresh: 0.11, stale: 0.015, heavy: 0.03, spot: 0.03, back: 0.04, answer: 0.16, finish: 0.07, kill: 0.04, hurt: 0.22, leak: 0.02, hold: 5, drain: 0.22, marks: [0.34, 0.67, 0.92], bonus: [0, 0.08, 0.16, 0.25], breaker: 0.6 };
const flowRank = p => FLOW.marks.filter(k => p.flow >= k).length;
function gainFlow(p, n) {
  if (p !== G.p || G.by) return;
  const was = flowRank(p);
  p.flow = Math.min(1, p.flow + n); p.flowT = FLOW.hold;
  const now = flowRank(p);
  if (now <= was) return;
  fx('flowUp', p.x, p.y, 0.45, { rank: now }); sfx('pick');
  floatText(p.x, p.y - 84, now === 3 ? 'Full Flow!' : `Flow ${now}`, '#9ffcff', '#2f78c8');
  if (!G.flowTold) { G.flowTold = true; say('Flow! Mix different attacks to raise your damage. A hit you take lowers it.', '#9ffcff'); }
  if (now === 3 && !G.breakerTold) { G.breakerTold = true; say('Full Flow: your X power hits 60% harder and spends the meter. Save it for an opening.', '#9ffcff'); }
}
const startMove = (p, id) => { if (p === G.p) p.move = { id, scored: false }; };
function scoreMove(p, m, back, spot) { // the first hit of a move scores, whatever the number of foes
  const v = p.move;
  if (!v || v.scored) return false;
  v.scored = true;
  const id = v.id === 'finish' ? 'basic' : v.id, fresh = !p.moves.includes(id);
  p.moves = [id, ...p.moves].slice(0, 2);
  gainFlow(p, fresh ? FLOW.fresh + (G.heavy ? FLOW.heavy : 0) + (spot ? FLOW.spot : 0) + (back ? FLOW.back : 0) : v.id === 'finish' && p.flow < FLOW.marks[0] ? FLOW.finish : FLOW.stale); // a place pays only with a fresh move
  return fresh;
}
function breakFlow(p) { // the X power spends a full meter
  if (flowRank(p) < 3) return 1;
  p.flow = FLOW.marks[0]; G.shake = Math.max(G.shake, 0.2); fx('flowBreak', p.x, p.y - 28, 0.5, { face: p.face });
  floatText(p.x, p.y - 96, 'Flow Break!', '#9ffcff', '#2f78c8'); sfx('boom');
  return 1 + FLOW.breaker;
}
function tickFlow(p, dt) {
  p.flowT -= dt;
  p.flow = Math.max(0, p.flow - (p.flowT > 0 ? FLOW.leak : FLOW.drain) * dt);
}

// ---------- plunge: ↓ + attack in the air, for every class ----------
const PLUNGE = { cd: 1.6, v: 900, mult: 1.6, fall: 0.9, tall: 220, reach: 112, rest: 0.42, min: 34 };
const canPlunge = p => keys.ArrowDown && !p.ground && !p.rope && p.plunge == null && !(p.cdT.plunge > 0) && floorAt(p.x, p.y) - p.y > PLUNGE.min;
function plunge(p) {
  p.plunge = p.y; p.vy = PLUNGE.v; p.vx *= 0.25; p.jumping = false; p.jumpBuffer = 0; p.cdT.plunge = PLUNGE.cd;
  startMove(p, 'plunge'); sfx('dash');
  if (!G.plungeTold) { G.plungeTold = true; say('Plunge! The higher the fall, the harder the landing. It interrupts.', '#ffe788'); }
}
function plungeLand(p, y) {
  const k = clamp((y - p.plunge) / PLUNGE.tall, 0, 1);
  p.plunge = null; p.atkT = PLUNGE.rest; p.chainT = p.chain = 0; p.motion = 'third'; p.swing = p.swingDuration = 0.3;
  fx('plunge', p.x, y, 0.42, { radius: PLUNGE.reach, style: p.path || p.cls, power: k }); sfx('slam'); G.shake = Math.max(G.shake, 0.14 + k * 0.1);
  heavy(true, () => { for (const m of targets(p.x, y - 25, PLUNGE.reach)) hitMon(m, PLUNGE.mult * (1 + PLUNGE.fall * k)); });
}

// ---------- blooms: power that drops in the middle of a fight ----------
// Walking over a bloom puts it in the flask, which holds two. Key 3 drinks them all at once. A third bloom pushes the oldest one out, and it is drunk on the spot.
const BLOOMS = {
  fury: { name: 'Fury Bloom', note: '+40% damage', color: '#ff6a4d', rgb: '255,106,77', time: 10, dmg: 0.4 },
  gale: { name: 'Gale Bloom', note: '+30% attack speed and +20% speed', color: '#62f0c8', rgb: '98,240,200', time: 12, haste: 0.3, pace: 0.2 },
  star: { name: 'Star Bloom', note: '+35% critical', color: '#ffd84a', rgb: '255,216,74', time: 10, crit: 35 },
  ward: { name: 'Ward Bloom', note: 'stops 2 hits', color: '#7cc8ff', rgb: '124,200,255', time: 20, hits: 2 },
  spring: { name: 'Spring Bloom', note: 'free skills, twice as fast', color: '#c795ff', rgb: '199,149,255', time: 8 },
};
const BLOOM = { drop: 0.08, add: 0.35, life: 14, flask: 2, cap: 24 };
const bloomOn = (p, id) => p.blooms?.[id] > 0;
const bloomIds = Object.keys(BLOOMS);
function nextBloom(p) { // the next kind comes from a shuffled round, so luck never repeats one kind for a whole fight
  if (!p.bloomBag.length) p.bloomBag = bloomIds.map(id => [Math.random(), id]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  return p.bloomBag.pop();
}
function dropBloom(x, y, id = nextBloom(G.p)) {
  x = clamp(x, (inArena() ? arenaLeft() : 0) + 40, G.map.w - 40);
  const fy = floorAt(x, y), d = { k: 'bloom', id, x, y: y - 10, vx: rnd(-40, 40), vy: -330, fy, t: BLOOM.life };
  G.drops.push(d);
  fx('bloomPop', x, y - 24, 0.4, { id });
  if ((G.map.top && fy - y > 170) || (fy === GROUND && pitAt(x))) collect(d); // it would fall out of reach
}
function takeBloom(d) {
  const p = G.p, b = BLOOMS[d.id];
  if (p.flask.length >= BLOOM.flask) bloom(p, p.flask.shift());
  p.flask.push(d.id); d.got = 0.2; sfx('pick');
  say(`${b.name}: ${b.note}. Press 3 to drink.`, b.color);
}
function bloom(p, id) {
  const b = BLOOMS[id];
  p.blooms[id] = Math.min(BLOOM.cap, Math.max(0, p.blooms[id] || 0) + b.time); // a second one of a kind adds its time
  if (b.hits) p.wardN = b.hits;
  fx('bloomDrink', p.x, p.y - 26, 0.5, { id }); sfx('quest');
  floatText(p.x, p.y - 80, b.name + '!', b.color, '#402050');
}
function drinkFlask(p) {
  if (!p.flask.length) return;
  for (const id of p.flask.splice(0)) bloom(p, id);
}
function tickBlooms(p, dt) {
  for (const id of bloomIds) if (p.blooms[id] > 0) p.blooms[id] -= dt;
  if (!bloomOn(p, 'ward')) p.wardN = 0;
  if (p.tailT > 0) { p.tailT -= dt; p.atkT -= dt * ELEM.tail.haste; }
  if (bloomOn(p, 'gale')) p.atkT -= dt * BLOOMS.gale.haste;
  if (bloomOn(p, 'spring')) for (const s of CLASSES[p.cls].skills) if (p.cdT[s.id] > 0) p.cdT[s.id] -= dt;
}
const paceOf = p => p.spd * (bloomOn(p, 'gale') ? 1 + BLOOMS.gale.pace : 1) * (p.tailT > 0 ? 1 + ELEM.tail.pace : 1);
function wardStops(p) { // true: the Ward Bloom took the blow
  if (!(p.wardN > 0)) return false;
  if (--p.wardN <= 0) p.blooms.ward = 0;
  p.hurtT = 0.7; G.freeze = 0.05; sfx('slam'); fx('wardPop', p.x, p.y - 26, 0.36);
  floatText(p.x, p.y - 74, 'Warded!', '#cfeaff', '#3c78c8');
  return true;
}
function bloomFrom(m) { // what a fallen monster leaves behind
  if (!m.d.prop) gainFlow(G.p, FLOW.kill);
  if (m.d.prop || m.d.spare || m.d.boss || m.summoned) return;
  if (m.d.champ || m.d.elite || Math.random() < (m.bossAdd ? BLOOM.add : BLOOM.drop)) dropBloom(m.x, m.y);
}

// ---------- champions: one monster of a pack changes how the pack has to be fought ----------
// ward: foes near it take half damage, so it has to fall first. rally: foes near it run and strike sooner. storm: it calls lightning on the spot where the hero stands.
const CHAMPS = {
  ward: { title: 'Warding', color: '#7cc8ff', rgb: '124,200,255', note: 'Foes near it take half damage. Bring it down first!' },
  rally: { title: 'Rallying', color: '#ff9a4d', rgb: '255,154,77', note: 'Foes near it are faster. Bring it down first!' },
  storm: { title: 'Storming', color: '#d59bff', rgb: '213,155,255', note: 'It calls lightning on your spot. Keep moving!' },
};
const CHAMP = { chance: 0.1, most: 2, lvl: 4, hp: 1.8, xp: 2.2, coin: 2, r: 230, cut: 0.5, haste: 1.35, bolt: 3.6, warn: 1 };
function crown(m) { // only natural spawns of the open world: luck must not decide the clock of a run
  const d = m.d;
  if (G.hunt || d.boss || d.prop || d.elite || d.breach || m.lurk || d.lvl < CHAMP.lvl || Math.random() >= CHAMP.chance || G.mons.filter(o => o.d.champ && !o.dead).length >= CHAMP.most) return;
  const champ = Object.keys(CHAMPS)[ri(0, 2)];
  m.d = { ...d, champ, name: `${CHAMPS[champ].title} ${d.name}`, hp: Math.round(d.hp * CHAMP.hp), xp: Math.round(d.xp * CHAMP.xp), coin: d.coin.map(c => c * CHAMP.coin) };
  if (champ === 'storm' && !d.el) m.d.el = 'spark'; // its lightning is Storm, whatever the monster is
  m.hp = m.d.hp; m.boltT = CHAMP.bolt;
}
const aura = (m, kind) => G.mons.find(o => o !== m && o.d.champ === kind && !o.dead && o.stun <= 0 && Math.hypot(o.x - m.x, o.y - m.y) < CHAMP.r);
const rallied = m => !m.d.boss && !m.d.prop && !!aura(m, 'rally');
function tickChamp(m, dt) {
  const p = G.p;
  if (!m.d.champ || Math.abs(p.x - m.x) > 420 || Math.abs(p.y - m.y) > 230) return;
  if (!G.champTold?.[m.d.champ]) { (G.champTold ||= {})[m.d.champ] = true; say(`${m.d.name}! ${CHAMPS[m.d.champ].note}`, CHAMPS[m.d.champ].color); }
  if (m.d.champ !== 'storm' || m.aggro <= 0 || (m.boltT -= dt) > 0) return;
  m.boltT = CHAMP.bolt * rnd(0.85, 1.2);
  G.haz.push({ k: 'bolt', el: 'spark', x: p.x, t: CHAMP.warn, life: CHAMP.warn + 0.25, atk: m.d.atk * 1.1 }); sfx('spit');
}

// ---------- poise: pressure that staggers a boss ----------
// Heavy hits, back attacks, the sweet spot and fresh moves fill it. Plain repeats do not. Every stagger makes the next one harder to reach.
const POISE = { heavy: 0.045, back: 0.02, spot: 0.012, fresh: 0.03, counter: 0.07, hold: 3, drain: 0.04, time: 4.2, grow: 0.35, mult: 1.5, open: 1.15 };
const hasPoise = m => !!m.d.boss && !m.d.spare && !!m.seal;
function press(m, n) {
  m = m.seal?.lead || m; // the twins share one meter
  if (!hasPoise(m) || m.staggerT > 0) return;
  m.poise = Math.min(1, (m.poise || 0) + n / (1 + POISE.grow * (m.staggers || 0))); m.poiseT = POISE.hold;
}
function stagger(m) {
  for (const t of m.seal?.rite === 'twins' ? (m.seal.lead || m).seal.pair : [m]) {
    if (t.dead || t.seal.phase === 'down') continue;
    t.poise = 0; t.stun = Math.max(t.stun, POISE.time); t.staggerT = POISE.time; t.moving = false;
    if (!t.d.fly) t.y = GROUND;
    fx('stagger', t.x, t.y - t.d.h / 2, 0.6, { r: t.d.w });
    floatText(t.x, t.y - t.d.h - 30, 'Staggered!', '#fff3a8', '#d8662a');
  }
  m.poise = 0; m.staggers = (m.staggers || 0) + 1;
  G.freeze = 0.12; G.shake = 0.35; sfx('boom');
  if (!G.staggerTold) { G.staggerTold = true; say('Staggered! Heavy hits, back attacks and varied moves break a boss. It takes 50% more now.', '#fff3a8'); }
}
// The boss stands on its own feet between two moves. Only then may it stagger or begin a signature.
const NEUTRAL = {
  golem: q => q.phase === 'quake' && q.left > 1, ram: q => q.phase === 'lure' && q.left > 0.6, diver: q => q.phase === 'rest', dragon: q => q.phase === 'rest' && !(q.settle > 0),
  kraken: q => q.phase === 'sound' || (q.phase === 'strike' && q.left > 0.3), harbor: q => q.phase === 'track', scald: q => q.step === 'rest' && q.n > 0 && q.pair.every(t => t.seal.phase === 'ward'),
  matriarch: q => q.vineT > 0.7, broodmother: q => q.addT > 0.7, ironback: q => !(q.charge > 0) && q.chargeT > 0.7, frostclaw: q => !(q.lunge > 0) && q.lungeT > 0.6,
};
const neutral = m => !!m.seal && !!NEUTRAL[m.type]?.(m.seal);
function tickPoise(m, dt) {
  if (m.furyT > 0) m.furyT -= dt;
  if (m.staggerT > 0) m.staggerT -= dt;
  if (!hasPoise(m)) return;
  if (m.poise >= 1) { if (!m.sign && (m.seal.phase === 'open' || m.seal.rite === 'twins' || neutral(m))) stagger(m); return; }
  if ((m.poiseT = (m.poiseT || 0) - dt) <= 0 && m.poise > 0) m.poise = Math.max(0, m.poise - POISE.drain * dt);
}

// ---------- what a hit is worth, and what it sets off (called by hitMon) ----------
function tactics(p, m) {
  if (m.d.prop) return 1;
  let k = inSpot(p, m) ? 1 + SPOT.bonus : 1;
  if (!G.by) {
    k *= 1 + FLOW.bonus[flowRank(p)];
    if (bloomOn(p, 'fury')) k *= 1 + BLOOMS.fury.dmg;
  }
  if (m.staggerT > 0) k *= m.seal?.phase === 'open' ? POISE.open : POISE.mult;
  else if (!m.d.boss && aura(m, 'ward')) {
    k *= CHAMP.cut;
    if (G.t >= (G.wardT || 0)) { G.wardT = G.t + 0.8; floatText(m.x, m.y - m.d.h - 46, 'Warded', '#bfe2ff', '#4a78b8'); }
  }
  return k;
}
function landed(p, m, back, warded) {
  if (m.sign) m.sign.struck = true;
  if (G.by || m.d.prop || G.flare || G.tremor || G.venomPop || G.thorns || G.arcing) return; // a burst that follows a hit is not a move
  const spot = inSpot(p, m), heavyHit = !!G.heavy;
  const fresh = scoreMove(p, m, back, spot);
  if (!warded) press(m, (heavyHit ? POISE.heavy : 0) + (back ? POISE.back : 0) + (spot ? POISE.spot : 0) + (fresh ? POISE.fresh : 0));
  if (spot && G.t >= (G.spotT || 0)) {
    G.spotT = G.t + 0.5; fx('spot', m.x - Math.sign(m.x - p.x) * m.d.w * 0.4, m.y - m.d.h * 0.5, 0.26);
    if (!G.spotTold) { G.spotTold = true; say(`Sweet spot! ${spotOf(p)[2]}: +${SPOT.bonus * 100}% damage.`, '#ffe9a0'); }
  }
}
function cleanAnswer(p, m = null) { // a perfect dodge, a deflect or an interrupt
  gainFlow(p, FLOW.answer);
  const b = m?.d.boss ? m : arenaBoss();
  if (b && inArena()) press(b, POISE.counter);
}

// ---------- signatures: from phase II on, every boss has one move of its own ----------
// While it runs, the rite of the boss waits. Answered without a scratch it staggers the boss and leaves a bloom behind it. Failed, the boss hits harder for a while.
// Each one is a small machine: start(m, s) and update(m, s, dt, p). s.left and s.duration drive the line under the boss bar, s.cue says what to do.
// s.slow stretches the first showing of a fight, s.hard is phase III. Positions stay near the hero, so nothing important happens off the screen.
const SIGN = { first: 1.4, deep: 9, rest: [0, 0, 24, 17], slow: 1.25, fury: 8, rage: 1.2, gate: [0.36, 0.13], wait: 6 };
// One good opening could carry a boss past a whole phase. So it stands its ground at gate[0] until its first signature, and at gate[1] until its phase III one.
// The gate ends the opening, which lets the rite reach a neutral moment. It never holds longer than `wait`. The twins share one rite, so they have no gate.
function holdLine(m) {
  if (!SIGNATURES[m.type] || !m.seal || m.seal.rite === 'twins' || m.gateT > SIGN.wait) return 0;
  return Math.ceil(m.d.hp * (!m.signN ? SIGN.gate[0] : !m.signHard ? SIGN.gate[1] : 0));
}
function held(m, dmg) { // the part of a hit that the gate lets through
  const line = holdLine(m);
  if (!line || m.hp - dmg > line) return dmg;
  if (m.gateT == null) {
    m.gateT = 0; m.staggerT = m.stun = 0;
    if (m.seal.phase === 'open') m.seal.left = Math.min(m.seal.left, 0.1);
    fx('pulse', m.x, m.y - m.d.h / 2, 0.45, { radius: 150, color: '#ffbe5c' });
    floatText(m.x, m.y - m.d.h - 30, 'It stands firm!', '#ffbe5c', '#42162a'); sfx('slam');
  }
  m.signT = 0;
  return Math.max(0, m.hp - line);
}
const raging = () => G.mons.some(m => m.furyT > 0 && !m.dead);
const beat = (s, seconds, cue) => { s.left = s.duration = seconds; if (cue) s.cue = cue; };
const stageX = (p, room = 320) => clamp(p.x, arenaLeft() + room, G.map.w - room);
function signHit(m, s, k = 1, dodge = true) { // a blow of the signature itself. dodge: a dash may pass through it
  const p = G.p;
  if (dodge ? safe(p) : p.hurtT > 0) return false;
  const n = p.hurtN;
  hurtPlayer(m.d.atk * k, Math.sign(p.x - m.x) || 1, true);
  if (p.hurtN > n) s.hits++;
  return true;
}
function signEnd(m, result) {
  const s = m.sign;
  if (!s || !G.mons.includes(m)) return;
  for (const o of G.mons) if (o.decoy) o.dead = true;
  m.sign = null; m.bs = 'walk'; m.moving = false; m.signT = SIGN.rest[bossPhase(m)] || 24;
  if (m.seal.left != null) m.seal.left = Math.max(m.seal.left, 0.9); // the rite never strikes in the same breath
  if (result === 'win') {
    stagger(m); gainFlow(G.p, 0.25);
    dropBloom(m.x + (Math.sign(m.x - G.p.x) || 1) * 150, GROUND - 20);
    say(`${SIGNATURES[s.id].name} answered!`, '#96ffbf');
  } else if (result === 'lose') {
    m.furyT = SIGN.fury; sfx('spit');
    floatText(m.x, m.y - m.d.h - 30, 'Fury!', '#ff8a7a', '#8c1f2f');
    say(`${m.d.name} is furious: +${Math.round((SIGN.rage - 1) * 100)}% damage for ${SIGN.fury}s.`, '#ff9a9a');
  }
}
const verdict = (s, bad = 2) => !s.hits ? 'win' : s.hits >= bad ? 'lose' : 'draw';
function signature(m, dt) { // true while the signature runs
  const sign = SIGNATURES[m.type], p = G.p;
  if (!sign || !m.seal || !inArena() || m.seal.phase === 'calm') return false;
  if (m.sign) {
    const s = m.sign; s.t += dt; s.left -= dt;
    sign.update(m, s, dt, p);
    return true;
  }
  if (m.gateT != null) m.gateT += dt;
  const phase = Math.max(...(m.seal.rite === 'twins' ? m.seal.pair : [m]).map(bossPhase)); // either twin opens the next phase for both
  if (phase < 2) return false;
  m.signT ??= m.hp > m.d.hp * 0.95 ? SIGN.deep : SIGN.first;
  if (phase === 3 && !m.signLast) { m.signLast = true; m.signT = Math.min(m.signT, SIGN.first); }
  if ((m.signT -= dt) > 0 || !neutral(m)) return false;
  m.signN = (m.signN || 0) + 1; m.signHard ||= phase === 3; m.gateT = null;
  const s = m.sign = { rite: 'sign', id: m.type, t: 0, left: 1, duration: 1, hits: 0, cue: sign.name, slow: m.signN === 1 ? SIGN.slow : 1, hard: phase === 3 };
  G.haz = G.haz.filter(h => !['wave', 'zone', 'steam', 'bolt'].includes(h.k)); // one threat at a time: the boss draws its other powers back
  m.bs = 'tele'; m.moving = false; G.signT = G.t; G.signName = sign.name; sfx('bellTeal');
  sign.start(m, s, p);
  return true;
}
function chargeRun(m, s, dt, speed, hitW, hitH, h) { // a charge along the floor. True when it has reached its end
  m.moving = true; m.bs = m.type === 'frostclaw' ? 'charge' : 'walk';
  const step = speed * dt; m.x += Math.sign(s.to - m.x) * Math.min(step, Math.abs(s.to - m.x));
  if (!s.struckRun && Math.abs(h.x - m.x) < hitW && h.y > GROUND - hitH && signHit(m, s)) s.struckRun = true;
  return Math.abs(s.to - m.x) < 1;
}
const SIGNATURES = {
  // Near or far: one ring cuts the room in two, and each pulse burns one side of it.
  golem: { name: 'Crystal Pulse', rule: 'One blast strikes near the Golem, the next one far from it.', r: 215,
    start(m, s, p) { s.n = s.hard ? 5 : 4; s.near = Math.abs(p.x - m.x) > this.r; this.next(s); },
    next(s) { s.near = Math.random() < 0.25 ? s.near : !s.near; beat(s, (s.hard ? 1.02 : 1.25) * s.slow, s.near ? 'Near blast! Get away from the Golem' : 'Far blast! Get close to the Golem'); },
    update(m, s, dt, p) {
      m.face = Math.sign(p.x - m.x) || m.face;
      if (s.left > 0) return;
      fx('signPulse', m.x, GROUND, 0.4, { r: this.r, near: s.near }); G.shake = 0.2; sfx('boom');
      if ((Math.abs(p.x - m.x) < this.r) === s.near) signHit(m, s, 0.9);
      if (--s.n > 0) this.next(s); else signEnd(m, verdict(s));
    } },
  // The mark on the hero is a bomb: carry it to the Ram and leave by dash.
  ram: { name: 'Storm Brand', rule: 'The mark on you will burst. Carry it to the Ram, then dash out.', r: 130,
    start(m, s) { beat(s, (s.hard ? 3.5 : 4.2) * s.slow, 'Storm Brand! Carry it to the Ram'); },
    update(m, s, dt, p) {
      const dx = m.x - p.x, away = Math.sign(dx) || 1;
      m.bs = 'walk'; m.face = -away; m.moving = Math.abs(dx) < 330;
      if (m.moving) m.x = clamp(m.x + away * (s.hard ? 150 : 125) * dt, arenaLeft() + 90, G.map.w - 90);
      if (s.left < 0.75) s.cue = 'It bursts! Dash now';
      if (s.left > 0) return;
      const caught = Math.abs(dx) < this.r + m.d.w / 2;
      fx('brandBurst', p.x, GROUND, 0.45, { r: this.r }); G.shake = 0.3; sfx('boom');
      signHit(m, s, 1.7);
      signEnd(m, s.hits ? 'lose' : caught ? 'win' : 'draw');
    } },
  // He breathes the room in. Every bubble that reaches him heals him.
  diver: { name: 'Stolen Air', rule: 'Touch the bubbles before they reach him, or he heals.', speed: 66,
    start(m, s) {
      const n = s.hard ? 7 : 5;
      s.motes = Array.from({ length: n }, (_, i) => {
        let side = i % 2 ? 1 : -1; const far = 250 + i * 62;
        if (m.x + side * far < arenaLeft() + 40 || m.x + side * far > G.map.w - 40) side = -side;
        return { x: m.x + side * far, y: GROUND - [30, 96, 58, 118, 40, 84, 110][i], i };
      });
      s.lost = 0; beat(s, (250 + n * 62) / this.speed, 'Stolen Air! Touch the bubbles first');
    },
    update(m, s, dt, p) {
      for (const o of s.motes) {
        if (o.done) continue;
        o.x += Math.sign(m.x - o.x) * this.speed * dt * (s.hard ? 1.15 : 1) / s.slow;
        if (Math.abs(o.x - p.x) < 34 && Math.abs(p.y - 26 - o.y) < 42) { o.done = true; p.mp = Math.min(p.maxMp, p.mp + p.maxMp * 0.06); sfx('coin'); fx('mote', o.x, o.y, 0.3); }
        else if (Math.abs(o.x - m.x) < 30) {
          o.done = true; s.lost++; const gain = Math.min(m.d.hp - m.hp, Math.round(m.d.hp * 0.025)); m.hp += gain; sfx('spit');
          floatText(m.x, m.y - m.d.h - 20, '+' + gain, '#8dff9a');
        }
      }
      if (s.motes.some(o => !o.done)) return;
      signEnd(m, s.lost <= 1 ? 'win' : s.lost >= s.motes.length - 1 ? 'lose' : 'draw');
    } },
  // Two halves of the floor, two elements, and the hero wears one of them.
  scald: { name: 'Fire and Frost', rule: 'You wear one element. Stand on the other half of the floor.',
    start(m, s, p) { s.n = s.hard ? 5 : 4; s.x = stageX(p); s.fire = Math.random() < 0.5 ? -1 : 1; s.worn = p.x * s.fire > s.x * s.fire ? 'fire' : 'frost'; this.next(s, p); },
    next(s, p) { beat(s, (s.hard ? 1.2 : 1.5) * s.slow, s.worn === 'fire' ? 'You burn! Stand in the frost' : 'You freeze! Stand in the fire'); },
    update(m, s, dt, p) {
      if (s.left > 0) return;
      const under = Math.sign(p.x - s.x) === s.fire ? 'fire' : 'frost';
      fx('signSplit', s.x, GROUND, 0.4, { fire: s.fire, worn: s.worn }); G.shake = 0.16; sfx('boom');
      G.foeEl = under === 'fire' ? 'fire' : 'water';
      if (under === s.worn) signHit(m, s, 0.9);
      if (--s.n <= 0) return signEnd(m, verdict(s));
      if (Math.random() < 0.55) s.worn = s.worn === 'fire' ? 'frost' : 'fire'; else s.fire = -s.fire;
      this.next(s, p);
    } },
  // Stones fall, then a breath no dash can pass. Only the far side of a stone is safe.
  dragon: { name: 'Cinder Fall', rule: 'Dodge the stones, then hide behind one. A dash will not save you.', lee: 120,
    start(m, s, p) { s.n = s.hard ? 2 : 1; this.drop(m, s, p); },
    drop(m, s, p) {
      const c = stageX(p, 420); s.phase = 'fall'; s.rocks = [p.x, c + (p.x < c + 60 ? 300 : -300), c + (p.x < c + 60 ? -260 : 260)].map(x => ({ x: clamp(x, arenaLeft() + 60, G.map.w - 60) })).filter(r => Math.abs(r.x - m.x) > 130);
      m.bs = 'tele'; beat(s, 1.15 * s.slow, 'Stones fall! Leave their shadows');
    },
    update(m, s, dt, p) {
      if (s.phase === 'hop') { const k = 1 - Math.max(0, s.left) / s.duration; m.x = s.from + (s.to - s.from) * k; m.y = GROUND - Math.sin(k * Math.PI) * 150; }
      else m.face = Math.sign(p.x - m.x) || m.face;
      if (s.left > 0) return;
      if (s.phase === 'fall') {
        for (const r of s.rocks) { r.down = true; fx('rockLand', r.x, GROUND, 0.35); if (Math.abs(p.x - r.x) < 52 && p.y > GROUND - 120) signHit(m, s, 0.8); }
        G.shake = 0.25; sfx('slam'); s.phase = 'inhale'; return beat(s, (s.hard ? 1.5 : 1.8) * s.slow, 'Hide behind a stone!');
      }
      if (s.phase === 'inhale') {
        const rock = s.rocks.find(r => (r.x - m.x) * (p.x - r.x) > 0 && Math.abs(p.x - r.x) < this.lee && p.y > GROUND - 70);
        fx('cinderBreath', m.x, GROUND, 0.6, { face: m.face }); G.shake = 0.35; sfx('boom');
        if (rock) fx('rockBreak', rock.x, GROUND, 0.45); else signHit(m, s, 1.2, false);
        if (!G.mons.includes(m)) return;
        if (--s.n <= 0) { s.rocks = []; return signEnd(m, verdict(s)); }
        s.rocks = []; s.phase = 'hop'; s.from = m.x; s.to = p.x < arenaCenter() ? G.map.w - 220 : arenaLeft() + 220; m.bs = 'fly'; return beat(s, 0.85, 'It takes wing. Again!');
      }
      m.y = GROUND; this.drop(m, s, p);
    } },
  // A root ties the hero to a bulb. Run until it snaps.
  matriarch: { name: 'Root Snare', rule: 'A root ties you to its bulb. Run away until it snaps, and jump the thorns.', rope: 300,
    start(m, s, p) { s.n = s.hard ? 3 : 2; s.thorns = []; this.tie(s, p); },
    tie(s, p) { s.phase = 'tied'; s.x = p.x; s.thornT = 0.7; beat(s, (s.hard ? 3 : 3.5) * s.slow, 'Root Snare! Run until the root snaps'); },
    update(m, s, dt, p) {
      m.face = Math.sign(p.x - m.x) || m.face;
      for (const t of s.thorns) if (!t.up && (t.t -= dt) <= 0) { t.up = true; t.t = -0.3; if (Math.abs(p.x - t.x) < 34 && p.y > GROUND - 46) signHit(m, s, 0.7); }
      s.thorns = s.thorns.filter(t => !t.up || (t.t += dt) < 0);
      if (s.phase === 'loose') { if (s.left <= 0) { if (--s.n > 0) this.tie(s, p); else signEnd(m, verdict(s)); } return; }
      const gap = p.x - s.x;
      if (p.evadeT <= 0 && p.dash <= 0 && Math.abs(gap) > 24) p.x -= Math.sign(gap) * (s.hard ? 78 : 58) * dt;
      if ((s.thornT -= dt) <= 0) { s.thornT = 0.85; s.thorns.push({ x: clamp(p.x + (Math.sign(p.vx) || 0) * 110, arenaLeft() + 30, G.map.w - 30), t: 0.62 }); }
      if (Math.abs(gap) >= this.rope) { fx('rootSnap', s.x, GROUND, 0.4, { to: p.x }); sfx('quest'); floatText(p.x, p.y - 74, 'Snapped!', '#9effa8'); s.phase = 'loose'; return beat(s, 0.55, 'It snaps back at her!'); }
      if (s.left > 0) return;
      fx('rootBurst', p.x, GROUND, 0.45); sfx('boom'); signHit(m, s, 1, false); s.phase = 'loose'; beat(s, 0.8, 'The root bursts. Run farther!');
    } },
  // Three moths, one of them real. Only she has a shadow.
  broodmother: { name: 'Moon Masks', rule: 'Only the true moth casts a shadow. Strike her alone.', gap: 270,
    start(m, s, p) {
      const c = stageX(p, 330), spots = [-1, 0, 1].map(i => c + i * this.gap), real = ri(0, 2);
      puff(m.x, m.y - 30, 30, 20); m.x = spots.splice(real, 1)[0]; m.y = m.hov = GROUND - 62; m.bs = 'walk'; m.hitT = 0;
      for (const x of spots) G.mons.push({ ...m, x, sign: null, seal: null, decoy: true, owner: m, d: { ...m.d, boss: false, prop: true, hp: 1 }, hp: 1, poisonStacks: 0, holyMark: 0, markUntil: 0 });
      for (const x of [m.x, ...spots]) fx('portalSpawn', x, m.y - 30, 0.4);
      beat(s, (s.hard ? 5.5 : 7) * s.slow, 'Moon Masks! Strike the one with a shadow');
    },
    update(m, s) {
      m.y = m.hov + Math.sin(s.t * 3) * 6; for (const o of G.mons) if (o.decoy) { o.y = m.y; o.ph = m.ph; }
      if (s.struck) return signEnd(m, s.hits ? 'draw' : 'win');
      if (s.left <= 0) { fx('signPulse', m.x, GROUND, 0.4, { r: 260, near: true }); sfx('boom'); signHit(m, s, 1); signEnd(m, 'lose'); }
    } },
  // Two boulders. He breaks himself on them if the hero stands on the right side.
  ironback: { name: 'Boulder Rush', rule: 'Stand so that a boulder lies between you and him. He must break both.', speed: 880,
    start(m, s, p) { const c = stageX(p, 360); s.rocks = [-1, 1].map(i => ({ x: c + i * 230, down: true })); for (const r of s.rocks) fx('rockLand', r.x, GROUND, 0.35); s.n = 5; s.broke = 0; sfx('slam'); this.paw(m, s); },
    paw(m, s) { s.phase = 'paw'; m.bs = 'tele'; m.moving = false; beat(s, (s.hard ? 1.05 : 1.35) * s.slow, 'Put a boulder between you and him!'); },
    update(m, s, dt, p) {
      if (s.phase === 'paw') {
        m.face = Math.sign(p.x - m.x) || m.face;
        if (s.left > 0) return;
        s.phase = 'run'; s.struckRun = false; s.to = m.face > 0 ? G.map.w - 70 : arenaLeft() + 70; sfx('dash'); return beat(s, Math.abs(s.to - m.x) / this.speed + 0.05, 'He charges! Jump if nothing stops him');
      }
      const done = chargeRun(m, s, dt, this.speed, 66, 60, p);
      if (!G.mons.includes(m)) return;
      const rock = s.rocks.find(r => !r.gone && Math.abs(r.x - m.x) < 62 && (r.x - m.x) * m.face > 0);
      if (rock) {
        rock.gone = true; s.broke++; m.x = rock.x - m.face * 70; fx('rockBreak', rock.x, GROUND, 0.5); G.shake = 0.35; sfx('boom'); floatText(m.x, m.y - m.d.h - 24, 'Crash!', '#ffd870');
        if (s.broke === 2) return signEnd(m, s.hits ? 'draw' : 'win');
        return this.paw(m, s);
      }
      if (!done) return;
      if (--s.n <= 0) return signEnd(m, 'lose');
      this.paw(m, s);
    } },
  // The storm hides the floor. One light moves, and the wolf runs through it.
  frostclaw: { name: 'Whiteout', rule: 'Stay inside the moving lantern light, and jump the wolf.', r: 98,
    start(m, s, p) { s.cx = stageX(p, 420); s.phase0 = Math.asin(clamp((p.x - s.cx) / 250, -1, 1)); s.lx = p.x; s.chill = 0; s.lungeT = 1.6 * s.slow; beat(s, s.hard ? 9 : 7.5, 'Whiteout! Stay in the lantern light'); },
    update(m, s, dt, p) {
      s.lx = s.cx + Math.sin(s.phase0 + s.t * (s.hard ? 0.74 : 0.62)) * 250;
      const warm = Math.abs(p.x - s.lx) < this.r;
      s.chill = clamp(s.chill + (warm ? -1.3 : 0.6) * dt, 0, 1);
      if (s.chill >= 1) { s.chill = 0.35; fx('thaw', p.x, p.y, 0.3, { w: 30, h: 50 }); signHit(m, s, 0.7, false); if (!G.mons.includes(m)) return; }
      if (s.to != null) { if (chargeRun(m, s, dt, 780, 62, 50, p)) { s.to = null; m.moving = false; s.lungeT = s.hard ? 1.5 : 1.9; } }
      else {
        m.face = Math.sign(s.lx - m.x) || m.face; m.bs = s.lungeT < 0.65 ? 'tele' : 'walk';
        if ((s.lungeT -= dt) <= 0) { s.to = clamp(s.lx + m.face * 420, arenaLeft() + 60, G.map.w - 60); s.struckRun = false; sfx('dash'); }
      }
      if (G.mons.includes(m) && s.left <= 0 && s.to == null) signEnd(m, verdict(s, 3));
    } },
  // Everything flows to its mouth, which opens on the far side of the hero, clear of the arms.
  kraken: { name: 'Maelstrom', rule: 'Swim against the pull, and leave the red rings.', r: 72,
    start(m, s, p) { const away = -Math.sign(m.x - p.x) || 1; s.x = p.x + away * 230; if (s.x < arenaLeft() + 130 || s.x > G.map.w - 130) s.x = p.x - away * 230; s.marks = []; s.markT = 1.1 * s.slow; beat(s, s.hard ? 8.5 : 7, 'Maelstrom! Run against the pull'); },
    update(m, s, dt, p) {
      const dx = p.x - s.x, k = Math.min(1, s.t / 1.2);
      if (p.evadeT <= 0 && p.dash <= 0) p.x = clamp(p.x - Math.sign(dx) * k * (s.hard ? 130 : 112) * dt, arenaLeft() + 20, G.map.w - 20);
      if (s.t > 1.2 && Math.abs(dx) < this.r && p.y > GROUND - 60) { if (signHit(m, s, 0.8)) { p.vx = (Math.sign(dx) || 1) * 520; p.vy = -420; } if (!G.mons.includes(m)) return; }
      if ((s.markT -= dt) <= 0 && s.left > 1) { s.markT = s.hard ? 1.35 : 1.7; s.marks.push({ x: p.x, t: 0.95, t0: 0.95 }); sfx('spit'); }
      for (const q of s.marks) if (q.t > 0 && (q.t -= dt) <= 0) { fx('tentacle', q.x, GROUND, 0.4); G.shake = 0.14; sfx('slam'); if (Math.abs(p.x - q.x) < 64) signHit(m, s, 0.8); if (!G.mons.includes(m)) return; }
      s.marks = s.marks.filter(q => q.t > 0);
      if (s.left <= 0) signEnd(m, verdict(s, 3));
    } },
  // The Warden shows an order once, then burns everything but the lamp whose turn it is.
  harbor: { name: 'Harbor Signal', rule: 'Remember the order of the lamps, then stand under each one in turn.', r: 64,
    start(m, s, p) {
      const c = stageX(p, 330); s.xs = [c - 205, c, c + 205]; s.order = [];
      while (s.order.length < (s.hard ? 4 : 3)) { const i = ri(0, 2); if (i !== s.order.at(-1)) s.order.push(i); else s.order.push((i + 1) % 3); }
      s.phase = 'show'; s.i = 0; beat(s, 0.8 * s.slow, 'Harbor Signal! Remember the order');
    },
    update(m, s, dt, p) {
      if (s.left > 0) return;
      if (s.phase === 'show') {
        if (++s.i < s.order.length) { sfx('coin'); return beat(s, 0.72 * s.slow); }
        s.phase = 'burn'; s.i = 0;
      } else {
        const x = s.xs[s.order[s.i]], ok = Math.abs(p.x - x) < this.r;
        fx('signalBurn', x, GROUND, 0.4, { xs: s.xs, r: this.r }); G.shake = 0.2; sfx('boom');
        if (!ok) signHit(m, s, 0.9, false);
        if (!G.mons.includes(m)) return;
        if (++s.i >= s.order.length) return signEnd(m, verdict(s));
      }
      beat(s, (s.hard ? 1.45 : 1.6) * (s.i ? 1 : 1.15) * s.slow, `Lamp ${s.i + 1} of ${s.order.length}! Stand under it`);
    } },
};
function decoyPops(o) { // a mask bursts into spores and gives the hero away
  const s = o.owner?.sign, p = G.p;
  if (!s) return;
  s.hits++; floatText(o.x, o.y - o.d.h - 14, 'A mask!', '#ffb0e0'); sfx('spit');
  const a = Math.atan2(p.y - 24 - (o.y - 30), p.x - o.x);
  for (const off of [-0.3, 0, 0.3]) G.haz.push({ k: 'shot', art: 'spore', x: o.x, y: o.y - 30, vx: Math.cos(a + off) * 250, vy: Math.sin(a + off) * 250, g: 0, life: 2, atk: o.d.atk * 0.6 });
}
