'use strict';
// Each path keeps its base class's skill IDs, ranks and cooldowns. Traits describe their changes by key.
const PATHS = {
  paladin: {
    mastery: ['Sunwarden', 'Dawn Guard ends with a blast of holy light.'],
    cls: 'knight', name: 'Paladin', color: '#275ba5',
    icons: { B: 'guard', N: 'judgment' },
    C: ['Sun Parry', 'Cleave and guard for 0.3s. A block empowers V.'],
    V: ['Radiant Slam', 'Spend a block to add a wide holy burst.'],
    B: ['Dawn Guard', 'Dash, then block one hit and counter with light.'],
    N: ['Judgment', 'Holy pillars fall on up to three foes nearby.'],
    traits: {
      bastion: { C: 'Guard for 0.7s.', B: 'Block twice over 3s.' },
      reprisal: { V: 'Repeat the shockwave.', B: 'Block in 0.6s for a second pulse.' },
    },
  },
  lord: {
    mastery: ['Stag King', 'Stag Rush leaves three bursts in its wake.'],
    cls: 'knight', name: 'Lord', color: '#ad414c',
    weapons: ['Ash Lance', 'Iron Lance', 'Lion Lance', 'Ruby Pike', 'Sunspike', 'Skyhorn'],
    icons: { X: 'lance', C: 'lance', N: 'stoneedge' },
    C: ['Lance Sweep', 'Run to charge a second sweep. Hit up to six foes.'],
    B: ['Stag Rush', 'Ride a spirit stag through the pack.'],
    N: ['Faultline', 'Split the ground ahead. Earth damage, and foes stagger.'],
    traits: {
      gallop: { C: 'Sweep 33% farther.', B: 'Extend the rush on up to four hits.' },
      skybound: { V: 'Catch high fliers.', B: 'Jump mid-rush to slam on landing.' },
    },
  },
  marksman: {
    mastery: ['Starcaller', 'A second Comet Arrow follows the first.'],
    cls: 'ranger', name: 'Marksman', color: '#237563',
    icons: { N: 'duskarrow' },
    B: ['Comet Arrow', 'Fire a giant arrow through every foe in line.'],
    N: ['Dusk Arrow', 'A shadow arrow that pierces every foe in line.'],
    traits: {
      pierce: { C: 'Pierce the full line.', B: 'Gain 15% damage per target, up to 60%.' },
      split: { C: 'Fork to one foe per arrow.', B: 'Fork to two nearby foes.' },
    },
  },
  assassin: {
    mastery: ['Phantom', 'Shadow Step leaves a blast at the starting point.'],
    cls: 'ranger', name: 'Assassin', color: '#773c96',
    weapons: ['Silk Wraps', 'Iron Fists', 'Dusk Claws', 'Ghost Grips', 'Nightfall', 'Twin Moons'],
    power: { V: 0.68 },
    icons: { X: 'fists', C: 'fists', V: 'shuriken', B: 'step', N: 'nightshade' },
    C: ['Twin Fang', 'Strike twice. Consume a star mark for an extra hit.'],
    V: ['Moon Shuriken', 'A returning star marks foes for Twin Fang.'],
    B: ['Shadow Step', 'Blink behind a foe and strike the group.'],
    N: ['Nightshade', 'Leave a poison cloud where you stand.'],
    traits: {
      echo: { C: 'Repeat the combo.', B: 'A shadow repeats the strike.' },
      rebound: { C: 'Spring back after striking.', B: 'Return to your starting point.' },
    },
  },
  archmage: {
    mastery: ['Astromancer', 'A second meteor lands at your feet.'],
    cls: 'mage', name: 'Archmage', color: '#445db7',
    C: ['Elemental Nova', 'Burst outward with your chosen element.'],
    B: ['Meteor', 'Call down a meteor infused with your element.'],
    N: ['Prism Lance', 'A piercing lance in the element of your weapon.'],
    traits: {
      fire: { C: 'Leave burning ground.', B: 'Burn a larger area for 3s.' },
      water: { C: 'Freeze foes for 1s.', B: 'Freeze foes for 2.5s.' },
      wind: { C: 'Lift and push foes.', B: 'Launch foes away from the impact.' },
    },
  },
  warlock: {
    mastery: ['Soulbinder', 'Night Pact binds up to three foes.'],
    cls: 'mage', name: 'Warlock', color: '#503683',
    weapons: ['Old Tome', 'Bound Tome', 'Hex Codex', 'Rune Book', 'Lost Pages', 'Black Sun'],
    power: { C: 0.52, B: 0.35 },
    icons: { X: 'tome', C: 'veil', B: 'pact', N: 'soulfire' },
    C: ['Hex', 'Curse nearby foes for two pulses.'],
    B: ['Night Pact', 'Curse the nearest foe for four strong pulses.'],
    N: ['Soulfire', 'Set the ground under a foe on fire.'],
    traits: {
      siphon: { C: 'Heal 1% per pulse.', B: 'Heal 4% per pulse.' },
      contagion: { C: 'Spread on each pulse.', B: 'Spread farther on each pulse.' },
    },
  },
};
const skillIcon = (p, sk) => PATHS[p.path]?.icons?.[sk.key] || sk.id;
const weaponIcon = p => PATHS[p.path]?.icons?.X || p.cls;
const pathsFor = cls => Object.keys(PATHS).filter(id => PATHS[id].cls === cls);
const traitName = id => id[0].toUpperCase() + id.slice(1);
function chooseTrait(id) {
  const p = G.p;
  if (!p.path || p.lvl < traitLevel(p) || !Object.hasOwn(PATHS[p.path].traits, id) ||
      p.trait === id || (p.trait && !G.map.hub)) return false;
  p.trait = id; sfx('quest'); say(traitName(id) + ' learned!', '#ffd571'); save();
  return true;
}

// Delays run on game time, pause with menus and expire when the player leaves the map.
// What a power sets off later keeps the element of the power.
function later(t, run) { const el = G.el; G.pending.push({ t, run: el ? () => withElement(el, run) : run }); }
function pulse(x, y, radius, color, t = 0.32) {
  fx('pulse', x, y, t, { radius, color });
}
function targets(x, y, radius) {
  const dist = m => Math.hypot(m.x - x, m.y - m.d.h / 2 - y);
  return G.mons.filter(m => activeFoe(m) && dist(m) < radius + m.d.w / 2)
    .sort((a, b) => dist(a) - dist(b));
}
function wave(x, y, radius, mult, color) {
  pulse(x, y, radius, color);
  for (const m of targets(x, y, radius)) hitMon(m, mult);
}
function raiseGuard(p, duration, charges, mult) {
  if (p.guardT >= duration && p.guardHits) return;
  p.guardT = duration; p.guardHits = charges; p.guardMult = mult; p.guardStart = G.t;
}
function block(p) {
  const x = p.x, y = p.y - 28, mult = p.guardMult;
  if (!--p.guardHits) p.guardT = 0;
  p.hurtT = 0.55;
  if (p.path === 'paladin') {
    p.radiant = true;
    p.cdT.slam = 0;
    floatText(x, y - 64, 'Radiance!', '#ffef95');
    fx('sunburst', x, y, .38);
  }
  const light = p.path === 'paladin' ? 'holy' : null;
  withElement(light, () => wave(x, y, 142, mult, '#ffda64'));
  floatText(x, y - 45, 'Block!', '#ffe788');
  if (p.trait === 'reprisal' && G.t - p.guardStart <= 0.6)
    withElement(light, () => later(0.24, () => wave(x, y, 188, mult, '#fff1ac')));
}
function forkShot(s, m) {
  const n = s.k === 'comet' ? 2 : 1;
  for (const foe of targets(m.x, m.y - 24, 235).filter(q => q !== m && !s.hit.has(q)).slice(0, n)) {
    fx('spark', 0, 0, 0.22, { pts: [[m.x, m.y - 24], [foe.x, foe.y - foe.d.h / 2]] });
    hitMon(foe, s.mult * 0.55, s.el || attackElement(G.p) || 'spark');
  }
  s.split = false;
}
function blink(p, x, y) {
  const from = p.x, fromY = p.y;
  fx('ghost', from, fromY, 0.3, { face: p.face });
  p.x = clamp(x, leftBound() + 20, G.map.w - 20); p.y = y; p.vx = p.vy = 0; p.rope = null;
  fx('shadowstep', p.x, y, .34, { from, fromY });
  p.hurtT = Math.max(p.hurtT, 0.24); p.ground = floorAt(p.x, y) === y;
  pulse(p.x, y - 30, 52, '#eb99ff'); sfx('dash');
}
function shadowStrike(p, mult, step) {
  const { x, y, face, trait } = p;
  if (step) {
    const foe = targets(x, y - 24, 325).find(m => (m.x - x) * face > 0 && Math.abs(m.y - y) < 80);
    blink(p, foe ? foe.x + face * 40 : x + face * 145, y);
    if (foe) p.face = -face;
  }
  const cx = p.x + p.face * (step ? 0 : 46), cy = p.y - 28;
  const strike = factor => {
    const hit = reverse => {
      fx('fang', cx, cy, .27, {face: p.face, reverse, step});
      for (const m of targets(cx, cy, step ? 106 : 64)) hitMon(m, mult * factor);
    };
    hit(false);
    if (!step) later(0.095, () => hit(true));
  };
  strike(1);
  if (!step) for (const m of targets(cx, cy, 64)) if (m.markUntil > G.t) {
    m.markUntil = 0;
    hitMon(m, mult * 1.3);
    pulse(m.x, m.y - m.d.h / 2, 58, '#ff83cc');
  }
  if (trait === 'echo') later(0.26, () => { fx('ghost', cx, y, 0.26, { face }); strike(0.6); });
  if (trait === 'rebound') later(0.25, () => { blink(p, step ? x : x - face * 85, y); p.face = face; });
}
function infuse(x, y, big, mult) {
  const trait = G.p.trait, radius = big ? 206 : 170;
  if (!trait) return;
  if (trait === 'fire') {
    const n = big ? 6 : 3;
    fx('embers', x, y + 26, n * 0.5, { radius });
    for (let i = 1; i <= n; i++) later(i * 0.5, () => {
      for (const m of targets(x, y, radius)) if (Math.abs(m.y - y) < 78) hitMon(m, mult * 0.14, 'fire');
    });
  } else {
    pulse(x, y, radius, trait === 'water' ? '#77dfff' : '#8affcf', 0.5);
    for (const m of targets(x, y, radius)) if (!m.d.boss) {
      if (trait === 'water') m.stun = m.ice = Math.max(m.stun, big ? 2.5 : 1);
      else { m.lift = 0.55; m.kbv = (Math.sign(m.x - x) || G.p.face) * (big ? 1350 : 850); }
    }
  }
}
function curse(p, big, mult) {
  const group = targets(p.x, p.y - 26, big ? 390 : 170), trait = p.trait;
  if (big) group.splice(mastery(p) ? 3 : 1);
  fx('pact', p.x, p.y - 26, big ? 1.96 : .94, { big, group });
  const count = big ? 4 : 2;
  for (let i = 0; i < count; i++) {
    const tick = () => {
      const live = group.filter(m => !m.dead);
      if (!live.length) return;
      if (trait === 'siphon') {
        const amount = Math.round(p.maxHp * (big ? 0.04 : 0.01));
        p.hp = Math.min(p.maxHp, p.hp + amount);
        floatText(p.x, p.y - 70, '+' + amount, '#95ffc1');
      }
      if (trait === 'contagion') {
        for (const src of live) {
          const next = targets(src.x, src.y - 24, big ? 275 : 155).find(m => !group.includes(m));
          if (!next) continue;
          group.push(next); live.push(next);
          fx('spark', 0, 0, 0.3, { pts: [[src.x, src.y - 25], [next.x, next.y - 25]] });
          break;
        }
      }
      for (const m of live) {
        fx('hex', m.x, m.y - m.d.h/2, .38, {big});
        hitMon(m, mult * PATHS.warlock.power[big ? 'B' : 'C'], 'shadow');
      }
    };
    if (i) later(i * 0.5, tick); else tick();
  }
}
function castSkill(p, sk, mult) {
  const { path, trait, x, y, face } = p, key = sk.key;
  // D stays with the base class on both paths, including Assassin and Warlock.
  if (key === 'D') return SKILLFX[sk.id](p, mult);
  if (key === 'N') return castArt(p, mult);
  if (key === 'B' && mastery(p)) {
    if (path === 'assassin') later(0.22, () => wave(x, y - 28, 134, mult * 0.8, '#ed8cff'));
    if (path === 'archmage') later(0.28, () => fx('meteor', x, floorAt(x, y - 2), 0.6, { face, mult: mult * 0.72, element:trait }));
    if (path === 'marksman') later(0.28, () => {
      SKILLFX.comet({ x, y, face }, mult * 0.7);
      if (trait === 'split') G.shots.at(-1).split = true;
    });
    if (path === 'lord') for (const t of [0.1, 0.23, 0.36]) later(t, () => wave(p.x, p.y - 30, 85, mult * 0.4, '#ffca63'));
    if (path === 'paladin') later(0.3, () => wave(p.x, p.y - 28, 195, mult * 0.85, '#fff291'));
  }
  if (path === 'assassin') {
    if (key === 'V') {
      shoot(p, 'star', 1, mult * PATHS.assassin.power.V, 99);
      const s = G.shots.at(-1);
      s.life = s.t0 = 1.55; s.vx = s.vx0 = face * 860; s.trail = [[s.x, s.y]];
      fx('shurikenCast', p.x + face * 16, p.y - 26, 0.24, { face });
      burst(p.x + face * 20, p.y - 26, 7, { k: 1, c: '245,148,255', dir: face > 0 ? 0 : Math.PI, spread: 0.7, v0: 90, v1: 260, g: 0, l0: 0.14, l1: 0.28, r0: 1.5, r1: 3 });
    }
    else shadowStrike(p, mult, key === 'B');
    return;
  }
  if (path === 'warlock' && key !== 'V') return curse(p, key === 'B', mult);
  if (path === 'lord' && key === 'C') {
    const reach = trait === 'gallop' ? 240 : 180;
    melee(p, reach, 6, mult); fx('sweep', x, y-32, .32, { face, reach });
    if (p.momentum >= 1) {
      p.momentum = 0;
      later(0.19, () => {
        fx('sweep', p.x, p.y-33, .32, { face, reach:reach*1.27, reverse:true });
        wave(p.x + face * reach * 0.55, p.y - 33, reach * 0.72, mult * 0.8, '#ff7347');
      });
    }
    return;
  }
  const firstShot = G.shots.length;
  SKILLFX[sk.id](p, mult);
  if (path === 'lord' && key === 'B') p.dash = 0.42;
  if (path === 'paladin' && key === 'C') raiseGuard(p, trait === 'bastion' ? 0.7 : 0.3, 1, mult * 0.6);
  if (path === 'paladin' && key === 'V' && p.radiant) {
    p.radiant = false;
    withElement('holy', () => wave(x, y - 30, 258, mult, '#ffed87'));
    burst(x, y - 24, 22, {k: 1, c: '255,223,87', v1: 260});
  }
  if (trait === 'reprisal' && key === 'V') later(0.32, () => wave(x, y - 24, 180, mult * 0.65, '#ffd273'));
  if (path === 'archmage' && key === 'C') infuse(x, y - 30, false, mult);
  for (let i = firstShot; i < G.shots.length; i++) {
    const s = G.shots[i];
    if (trait === 'split') s.split = true;
    if (trait === 'pierce') { s.pierce = 99; s.life = 1.2; }
  }
}

// The returning star slows cleanly into a crescent apex, flashes, then whips back through foes to the Assassin.
function steerStar(s, p, dt) {
  if (!s.trail) s.trail = [];
  s.trail.push([s.x, s.y]);
  if (s.trail.length > 7) s.trail.shift();
  const vx0 = s.vx0 || s.vx || 860;
  if (!s.returning) {
    const out = clamp((s.life - 1.07) / 0.48, 0, 1);
    s.vx = vx0 * (0.18 + 0.82 * out * out);
    if (s.life <= 1.07) {
      s.returning = true; s.hit.clear(); s.retT = 0;
      fx('shurikenTurn', s.x, s.y, 0.24, { face: Math.sign(vx0) || 1 });
      burst(s.x, s.y, 10, { k: 1, c: '255,155,245', v0: 70, v1: 220, g: 0, l0: 0.16, l1: 0.34, r0: 1.5, r1: 3.2 });
    }
    return;
  }
  s.retT = (s.retT || 0) + dt;
  const dx = p.x - s.x, dy = p.y - 26 - s.y, d = Math.hypot(dx, dy);
  if (d < 18) {
    fx('shurikenCatch', p.x, p.y - 26, 0.2);
    s.life = 0; return;
  }
  const spd = 620 + Math.min(1, s.retT * 4.2) * 340;
  s.vx = dx * spd / d;
  s.y += dy * spd / d * dt;
}
