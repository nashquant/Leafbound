'use strict';
// Elements: what a hit, a monster and a piece of gear are made of. Rules only. elementart.js draws them.
// The keys are the impact keys of monsters.js, so a defeat already knows its color. No element (null) is Normal: it is never weak and never strong.

// Fire melts Frost, Frost stills Wind, Wind scatters Poison, Poison rots Earth, Earth grounds Storm, Storm drowns Fire. Holy and Shadow break each other.
const ELEMENTS = {
  fire: { name: 'Fire', color: '#ff7a3c', rgb: '255,122,60', beats: 'water', mote: 'embermote', effect: 'Burns for 3s.' },
  water: { name: 'Frost', color: '#6fd4ff', rgb: '111,212,255', beats: 'wind', mote: 'frostmote', effect: 'Slows foes. Chilled bosses hit 10% softer.' },
  wind: { name: 'Wind', color: '#7df0c0', rgb: '125,240,192', beats: 'poison', mote: 'galemote', effect: 'You move and attack faster for 3s.' },
  poison: { name: 'Poison', color: '#8ef248', rgb: '142,242,72', beats: 'earth', mote: 'venommote', effect: 'Stacks Venom. It bursts on death.' },
  earth: { name: 'Earth', color: '#dda050', rgb: '221,160,80', beats: 'spark', mote: 'stonemote', effect: '+35% vs shells and wards. Shakes foes nearby.' },
  spark: { name: 'Storm', color: '#ffe04a', rgb: '255,224,74', beats: 'fire', mote: 'stormmote', effect: 'Jumps to a second foe, or hits one 10% harder.' },
  holy: { name: 'Holy', color: '#fff0a0', rgb: '255,240,160', beats: 'shadow', mote: 'dawnmote', effect: 'Brands a foe: +22% on the next hit, and it heals.' },
  shadow: { name: 'Shadow', color: '#c084ff', rgb: '192,132,255', beats: 'holy', mote: 'duskmote', effect: '+20% vs foes below half health.' },
};
const ELEMENT_IDS = Object.keys(ELEMENTS);
// strong / plain / resisted. A boss with an element asks for the right one: anything else works badly, and its own element hits harder.
const ELEM = {
  field: [0.6, 1, 1.5], boss: [0.5, 0.9, 1.6], guard: [0.6, 1, 1.4], bossHit: 1.05, resistCap: 40,
  motes: 4, scrap: 3, coins: 0.1, moteDrop: 0.25, gearDrop: 0.35,
  burn: { time: 3, share: 0.4 }, chill: { time: 3, slow: 0.65, soft: 0.9 }, tail: { time: 3, pace: 0.12, haste: 0.15 }, arc: { share: 0.35, r: 170, lone: 1.1 }, gloom: 1.2,
};
const isElement = el => typeof el === 'string' && Object.hasOwn(ELEMENTS, el);
const elementName = el => isElement(el) ? ELEMENTS[el].name : 'Normal';
const beatenBy = el => ELEMENT_IDS.find(id => ELEMENTS[id].beats === el);
// 1: the attack beats the defender. -1: the same element, or the defender beats the attack. 0: the two do not meet.
function matchup(att, def) {
  if (!isElement(att) || !isElement(def)) return 0;
  return ELEMENTS[att].beats === def ? 1 : att === def || ELEMENTS[def].beats === att ? -1 : 0;
}
// An infusion replaces the element a piece was made with. 'none' is a cleansed piece.
const gearElement = it => { const el = it?.el || gearMeta(it)?.el; return isElement(el) ? el : null; };
const attackElement = p => p.compId ? COMPANIONS[p.compId].el : gearElement(p.eq.weapon);
const guardElement = p => gearElement(p.eq.armor);

// ---------- dealing a hit ----------
const elementFactor = (el, m) => !isElement(m.d.el) || m.d.prop ? 1 : ELEM[m.d.boss ? 'boss' : 'field'][matchup(el, m.d.el) + 1];
// A move with an element of its own also carries the weapon's, and the better one counts. So a prepared weapon lifts every power.
// own: the hit brings its element with it, whatever the weapon is. A burst that follows a hit never borrows the weapon.
function hitElement(p, element, m) {
  const own = isElement(element) ? element : !G.by && isElement(G.el) ? G.el : null;
  const worn = G.detonateHit || G.flare || G.tremor || G.venomPop || G.arcing ? null : attackElement(p);
  if (!own) return { el: worn, own: false };
  return worn && elementFactor(worn, m) > elementFactor(own, m) ? { el: worn, own: true } : { el: own, own: true };
}
function withElement(el, act) {
  const was = G.el;
  G.el = el;
  try { return act(); } finally { G.el = was; }
}
function elementLabel(m, el) { // one label for a burst of hits, and one line per boss for the wrong element
  const k = matchup(el, m.d.el);
  if (k && G.t >= (G.elT || 0)) {
    G.elT = G.t + 0.7;
    floatText(m.x, m.y - m.d.h - 62, k > 0 ? 'Weak!' : 'Resist', k > 0 ? ELEMENTS[el].color : '#c8d4e6', k > 0 ? '#ffffff' : '#7f8da6');
  }
  if (!m.d.boss || k > 0 || G.elTold === m.type || !isElement(m.d.el)) return;
  G.elTold = m.type;
  say(`${m.d.name} is ${elementName(m.d.el)}. ${elementName(beatenBy(m.d.el))} beats it: infuse your weapon at the forge.`, ELEMENTS[m.d.el].color);
}
function applyBurn(m, atk) {
  if (m.dead || m.d.prop) return;
  m.burnT = ELEM.burn.time; m.burnDps = Math.max(m.burnDps || 0, atk * ELEM.burn.share);
  if (!(m.burnTick > 0)) m.burnTick = 0.5;
}
// Poison and fire eat away every half second. True when the monster fell to it.
function eatAway(m, kind, perTick, dt) {
  const time = kind + 'T', tick = kind + 'Tick', fire = kind === 'burn', el = fire ? 'fire' : 'poison';
  m[time] -= dt; m[tick] -= dt;
  while (m[tick] <= 0 && perTick > 0 && !m.dead) {
    m[tick] += 0.5;
    let n = Math.max(1, Math.round(perTick * elementFactor(el, m)));
    if (m.seal && m.seal.phase !== 'open') n = Math.max(0, Math.min(n, m.hp - m.seal.floor));
    const inter = m.intermission || m.seal?.lead?.intermission; // the barrier between two phases
    if (inter) n = Math.max(0, Math.min(n, m.hp - inter.floor));
    n = held(m, n);
    if (n <= 0) continue;
    m.hp -= n;
    floatText(m.x + rnd(-10, 10), m.y - m.d.h - (m.hp > 0 && !m.d.boss ? 42 : 14), String(n), fire ? '#ffb05a' : '#8eff5e', fire ? '#b83a1c' : '#3a8f28');
    burst(m.x, m.y - m.d.h * 0.5, 4, { k: 0, c: fire ? '255,150,60' : '132,244,82', v0: 25, v1: 95, g: -60, l0: 0.22, l1: 0.45, r0: 1.5, r1: 3 });
    if (m.hp <= 0 && !(m.d.ai?.startsWith('twin') && twinFalls(m))) { m.impact = el; killMon(m); return true; }
  }
  return false;
}
function stormArc(m, mult) { // the second foe a Storm hit jumps to
  const next = targets(m.x, m.y - m.d.h / 2, ELEM.arc.r).find(o => o !== m && !o.d.prop);
  if (!next) return false;
  G.arcing = true;
  try {
    fx('spark', 0, 0, 0.25, { pts: [[m.x, m.y - m.d.h / 2], [next.x, next.y - next.d.h / 2]] });
    hitMon(next, mult * ELEM.arc.share, 'spark');
  } finally { G.arcing = false; }
  return true;
}

// ---------- taking a hit ----------
// G.foeEl is the element of whatever is acting right now: the monster in its own turn, or the hazard in flight (see update).
function elementGuard(p, boss) {
  const el = G.foeEl, k = matchup(el, guardElement(p));
  if (!isElement(el)) return { k: 0, cut: 1 };
  const worn = 1 - Math.min(ELEM.resistCap, gearAffixSum(p, 'resist')) / 100;
  return { k, cut: ELEM.guard[k + 1] * worn * (boss || arenaBoss()?.d.el === el ? ELEM.bossHit : 1) };
}
function stampHazards(el) { for (const h of G.haz) if (h.el === undefined) h.el = el ?? null; }

// ---------- the forge: give a weapon or an armor an element, change it, or take it away ----------
const canInfuse = it => !!it && (it.s === 'weapon' || it.s === 'armor');
function infuseCost(it, el) {
  if (!canInfuse(it) || gearElement(it) === el) return null;
  if (el === null) return {}; // a Normal piece costs nothing
  return isElement(el) ? { scrap: (it.t + 1) * ELEM.scrap, coins: Math.round(TIER_COST[it.t] * ELEM.coins), items: { [ELEMENTS[el].mote]: ELEM.motes } } : null;
}
function infuseGear(slot, el) { // only a worn piece: the look stays, the element changes
  const p = G.p, it = SLOTS.includes(slot) ? p.eq[slot] : null, c = infuseCost(it, el);
  if (!canPayRecipe(p, c)) return false;
  payRecipe(p, c);
  if (el === (gearMeta(it)?.el ?? null)) delete it.el; else it.el = el ?? 'none';
  fx('infuse', p.x, p.y - 28, 0.6, { el }); save();
  return true;
}
function dropMotes(d, drop) {
  if (!isElement(d.el) || d.prop) return;
  const n = d.boss ? 4 : d.elite || d.champ ? 2 : Math.random() < ELEM.moteDrop ? 1 : 0;
  for (let i = 0; i < n; i++) drop({ k: 'item', id: ELEMENTS[d.el].mote });
}

// ---------- powers with an element of their own ----------
// By path, then by base power. Everything else strikes with the element of the weapon.
const POWER_ELEMENT = {
  paladin: { B: 'holy' }, lord: { V: 'earth' }, assassin: { V: 'shadow', B: 'shadow' }, warlock: { C: 'shadow', B: 'shadow' },
  spark: 'spark', frostseal: 'water', crosswind: 'wind', meteor: 'fire', sunwheel: 'holy',
};
// The elemental art sits on N. form: how it strikes. el: null takes the element of the weapon.
const ART_LVL = 20;
const ARTS = {
  knight: { form: 'fissure', el: 'earth' }, lord: { form: 'fissure', el: 'earth' }, paladin: { form: 'pillars', el: 'holy' },
  ranger: { form: 'cloud', el: 'poison' }, assassin: { form: 'cloud', el: 'poison', self: true }, marksman: { form: 'lance', el: 'shadow' },
  mage: { form: 'lance', el: null }, archmage: { form: 'lance', el: null }, warlock: { form: 'cloud', el: 'fire' },
};
const artOf = p => ARTS[p.path] || ARTS[p.cls];
function skillElement(p, sk) {
  if (sk.key === 'N') return artOf(p).el || gearElement(p.eq.weapon);
  if (p.path === 'archmage' && (sk.key === 'C' || sk.key === 'B') && isElement(p.trait)) return p.trait;
  return POWER_ELEMENT[p.path]?.[sk.key] || (p.path === 'warlock' && sk.key === 'B' ? null : POWER_ELEMENT[sk.id]) || null;
}
const strikeElement = (p, sk) => (sk && skillElement(p, sk)) || gearElement(p.eq.weapon); // what a slot of the HUD shows
const ART = { step: 72, steps: 5, reach: 46, stun: 0.6, pillars: 3, sight: 340, r: 64, ticks: 5, tick: 0.45, cloud: 112, tickShare: 0.26 };
function castArt(p, mult) {
  const art = artOf(p), el = G.el, { x, y, face } = p;
  if (art.form === 'lance') {
    G.shots.push({ k: 'lance', tint: el, x: x + face * 24, y: y - 28, vx: face * 980, life: 0.62, mult, pierce: 99, hit: new Set() });
    fx('artCast', x + face * 26, y - 28, 0.3, { el, face }); G.shake = Math.max(G.shake, 0.1);
  } else if (art.form === 'fissure') { // the ground breaks open ahead, one step after another
    const struck = new Set();
    for (let i = 1; i <= ART.steps; i++) later(0.04 + i * 0.055, () => {
      const sx = x + face * ART.step * (i - 0.3);
      if (sx < leftBound() + 10 || sx > G.map.w - 10) return;
      fx('fissure', sx, y, 0.5, { el, face, n: i }); G.shake = Math.max(G.shake, 0.12);
      for (const m of G.mons) if (activeFoe(m) && !struck.has(m) && Math.abs(m.x - sx) < ART.reach + m.d.w / 2 && m.y > y - 80 && m.y - m.d.h < y + 10) {
        struck.add(m); hitMon(m, mult, null, face);
        if (!m.d.boss && !m.d.prop) m.stun = Math.max(m.stun, ART.stun);
      }
    });
  } else if (art.form === 'pillars') { // light falls on the nearest foes, and on the ground ahead when there are none
    const foes = targets(x, y - 26, ART.sight).filter(m => !m.d.prop).slice(0, ART.pillars), struck = new Set();
    const spots = foes.length ? foes : [{ x: x + face * 110, y }];
    for (const [i, m] of spots.entries()) later(0.12 + i * 0.1, () => {
      const px = m.x, py = floorAt(px, m.y - 2);
      fx('pillar', px, py, 0.46, { el, h: Math.max(150, py - m.y + 150) }); G.shake = Math.max(G.shake, 0.12);
      for (const o of G.mons) if (activeFoe(o) && !struck.has(o) && Math.abs(o.x - px) < ART.r + o.d.w / 2 && o.y > py - 260 && o.y - o.d.h < py + 10) { struck.add(o); hitMon(o, mult); }
    });
  } else {
    const foe = art.self ? null : targets(x, y - 26, ART.sight).find(m => !m.d.prop && (m.x - x) * face > -20);
    const cx = foe ? foe.x : art.self ? x : x + face * 140, cy = foe ? foe.y - Math.min(40, foe.d.h / 2) : y - 28;
    if (!art.self) fx('artCast', x + face * 26, y - 28, 0.3, { el, face, to: [cx, cy] });
    fx('cloud', cx, cy, ART.ticks * ART.tick + 0.15, { el, r: ART.cloud });
    for (let i = 0; i < ART.ticks; i++) later(0.1 + i * ART.tick, () => { for (const m of targets(cx, cy, ART.cloud)) hitMon(m, mult * ART.tickShare); });
  }
}
