'use strict';
// Leafbound sprites, painted with the pixel kit in px.js. Each one faces right and stands on y = 0; the renderer mirrors it.

const LOOK = {
  knight: { skin: '#ffd9b3', hair: '#f0bd58', top: '#c3cfdd', sleeve: '#56678f', trim: '#f2c94c', pants: '#3d4a6b', shoe: '#7a5236', accent: '#e0524f', iris: '#3f7fd0' },
  ranger: { skin: '#ffd9b3', hair: '#c4622e', top: '#55ad5c', sleeve: '#55ad5c', trim: '#f2c94c', pants: '#7a5c3c', shoe: '#5a4030', accent: '#f09a3a', iris: '#3f9a45' },
  mage: { skin: '#ffe2c6', hair: '#cdb6f5', top: '#7256cc', sleeve: '#7256cc', trim: '#f2c94c', pants: '#3a2f6b', shoe: '#4a3a7a', accent: '#5a3fb0', iris: '#8a5fe0' },
};
const LOOK2 = { // after the class advancement
  knight: { top: '#f1f4fa', sleeve: '#c9a23a', accent: '#3d6fe0', pants: '#2f3f7a' },
  ranger: { top: '#2f9a94', sleeve: '#2f9a94', accent: '#ffd23f', pants: '#4a3f5c' },
  mage: { top: '#f1ecff', sleeve: '#f1ecff', accent: '#2f3f9a', pants: '#2a2f6b', hair: '#ffd9f0' },
};
const TIER_TINT = ['#dfe7ee', '#dfe7ee', '#cfe3ff', '#a9ecff', '#ffe7a3', '#d3b3ff']; // weapon look by tier
const EYE = '#33252b', BLUSH = '#ff9a8f', WOOD = '#8a5a30', GOLD = '#f2c94c';
const off = { ol: false, sh: 0 }; // flat paint: no outline, no shadow
function eye(x, y, h = 4) { // a round shiny eye; (x, y) is the top-left corner of the 2 x h block it fills
  fill(E(x + 1, y + h / 2, 1.5, h / 2 + 0.3), EYE, off); fill(E(x + 0.55, y + h * 0.3, 0.7), '#ffffff', off); fill(E(x + 1.45, y + h * 0.8, 0.35), '#ffffff', off);
}
const blush = (x, y, c = BLUSH) => fill(E(x + 1, y + 0.5, 1.6, 0.9), c, off);
const lerpA = (a, t) => { const i = Math.max(0, Math.min(a.length - 2, Math.floor(t))); return a[i] + (a[i + 1] - a[i]) * (t - i); }; // a value along a list of key poses

// ---------- hero rig ----------
function hLeg(hx, ang, K) { at(hx, -7, -ang, () => {
  fill(R(-2, 0, 4, 5), K.pants);
  fill(R(-2.3, 3.4, 6.6, 3.6, 1.4), K.shoe, { in: () => { fill(R(-2.3, 3.4, 4.6, 1.1), lt(K.shoe, 0.3), off); fill(R(-2.3, 6.3, 6.6, 0.7), dk(K.shoe, 0.4), off); } }); // boot with a cuff and a sole
}); }
function hArm(sx, sy, al, sleeve, skin, held) { // al: arm direction, 0 hangs down, positive swings forward
  at(sx, sy, -al, () => { fill(R(-2, -1, 4, 7, 1.4), sleeve, { in: () => fill(R(-2, 4.3, 4, 1.7), lt(sleeve, 0.38), off) }); if (held) at(0, 7, al, held); fill(E(0, 7, 2.3), skin, { sh: 0.5 }); });
}
function hSword(tint, th) { // th: blade direction, 0 points up, positive tilts forward
  at(0, 0, th, () => {
    fill(R(-1, -1, 2, 5.5, 0.8), '#7a4a2a', { sh: 0 }); fill(E(0, 5, 1.5), GOLD, { sh: 0.5 });
    fill(P([-1.9, -3.5, 1.9, -3.5, 1.9, -19, 0, -23, -1.9, -19]), tint, { sh: 0, in: () => { // two faces, an edge light and a glint
      fill(P([0.2, -3.5, 1.9, -3.5, 1.9, -19, 0.2, -22.6]), dk(tint, 0.2), off); fill(R(-1.4, -19, 0.6, 14.5), '#ffffff', off); fill(P([-1.9, -12, 1.9, -15.2, 1.9, -13.6, -1.9, -10.4]), '#ffffff', off);
    } });
    fill(R(-4.2, -4.3, 8.4, 2.3, 1), GOLD, { sh: 0.5 }); fill(E(0, -3.15, 0.85), '#e5484d', off);
  });
}
function hBow(tint, th, pull, arrow) {
  at(0, 0, th, () => {
    L(-3, -9, -3 - pull, 0, '#e8eef5', 0.4); L(-3 - pull, 0, -3, 9, '#e8eef5', 0.4);
    fill(ARC(-7, 0, 9, 11, 0.42, 2.72), mix('#a9713f', tint, 0.3), { sh: 0, in: () => { fill(ARC(-7, 0, 10.3, 11, 0.42, 2.72), lt(mix('#a9713f', tint, 0.3), 0.4), off); fill(ARC(-7, 0, 9, 11, 1.32, 1.82), '#5a3d28', off); } });
    for (const y of [-9.1, 9.1]) fill(E(-2.9, y, 1.2), GOLD, { sh: 0 });
    if (arrow) { L(-3 - pull, 0, 11 - pull, 0, '#e2cba6'); fill(P([10 - pull, -2, 14 - pull, 0, 10 - pull, 2]), '#e8eef5', { sh: 0 }); }
  });
}
function hStaff(tint, th, flare) {
  at(0, 0, th, () => {
    fill(R(-1, -24, 2, 38), WOOD, { sh: 0, in: () => fill(R(-1, -24, 0.7, 38), lt(WOOD, 0.35), off) }); fill(R(-2, -26, 4, 2), GOLD, { sh: 0 }); fill(R(-1.6, -8, 3.2, 1.4), GOLD, off);
    if (flare) { fill(E(0, -30, 5 + flare * 2), '#e9dcff', off); for (const [x, y] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) L(x * 6, -30 + y * 6, x * (8 + flare * 3), -30 + y * (8 + flare * 3), '#ffffff'); }
    fill(E(0, -30, 4), mix('#7fe3ff', tint, 0.35), { sh: 2, in: () => { fill(E(-1.4, -31.6, 1.5, 1.1), '#ffffff', off); fill(E(1.6, -28.2, 0.6), '#ffffff', off); } });
  });
}
function hFace(look, iris, skin) { // look: 0 open, 1 closed, 2 hurt, 3 fierce
  fill(E(0.2, -23.4, 1.9, 1), mix(skin, BLUSH, 0.7), off); fill(E(9, -23.4, 1.1, 0.9), mix(skin, BLUSH, 0.7), off);
  for (const x of [2.9, 8]) {
    const near = x < 5, rx = near ? 1.7 : 1.5;
    if (look === 1) C(x - 1.6, -26, x, -24.8, x + 1.6, -26, EYE, 0.6);
    else if (look === 2) { const s = near ? 1 : -1; L(x - s * 1.4, -27.6, x + s * 1.1, -26, EYE, 0.6); L(x + s * 1.1, -26, x - s * 1.4, -24.5, EYE, 0.6); }
    else {
      fill(E(x, -26, rx, 2.6), EYE, off); fill(AND(E(x, -26, rx - 0.3, 2.3), E(x, -24.2, rx, 1.7)), iris, off); // the iris shows as a colour glow in the lower half
      fill(E(x - 0.5, -27.2, 0.8), '#ffffff', off); fill(E(x + 0.55, -24.9, 0.35), '#ffffff', off);
      if (look === 3) { const s = near ? 1 : -1; L(x - s * 1.9, -30.3, x + s * 1.7, -29.3, EYE, 0.7); }
    }
  }
  if (look >= 2) { fill(E(5.4, -22.2, 1.4, 1.5), '#7a2f33', off); fill(E(5.4, -21.5, 0.9, 0.7), '#e8707a', off); } else C(4.5, -22.9, 5.4, -22.1, 6.3, -22.9, '#a8553f', 0.5);
}
function hHeadBack(cls, K, wav) { // hair and cloth that sit behind the head
  if (cls === 'knight') { fill(P([-9, -35, -15 - wav, -37, -16 - wav, -34, -10, -33]), K.accent); fill(P([-9, -34, -14 - wav, -31, -13 - wav, -28, -9, -32]), K.accent); }
  if (cls === 'ranger') fill(BL([-8, -31, -13, -28, -14 - wav, -21, -11 - wav, -18, -8, -24]), K.hair);
  if (cls === 'mage') fill(P([-11, -32, -5, -34, -4, -15, -8 - wav, -12, -12 - wav, -15]), K.hair, { sh: 2 });
}
function hHead(cls, K, eye, back) {
  const bangs = cls === 'knight' ? [-10, -27, -10, -34, -6, -38, 3, -39, 8, -38, 11, -34, 11, -30, 9, -32, 7, -29, 4, -32, 1, -29, -2, -32, -5, -29, -7, -32, -8, -25, -10, -25]
    : [-10, -27, -10, -33, 11, -33, 11, -30, 8, -29, 5, -31, 2, -29, -1, -31, -4, -29, -7, -31, -8, -25, -10, -25];
  fill(R(-9, -37, 19, 18, 8), back ? K.hair : K.skin, { sh: 2, in: () => { if (!back) at(0.4, 1.5, 0, () => fill(P(bangs), mix(K.skin, '#b5654a', 0.32), off)); } }); // the hair casts a shadow on the forehead
  if (!back) {
    fill(P(bangs), K.hair, { in: () => {
      fill(E(1, -37.2, 5.5, 0.9), lt(K.hair, 0.55), off); for (const x of [-6, -0.5, 5.5]) L(x, -32.5, x + 0.8, -30.2, dk(K.hair, 0.22), 0.5);
      if (cls === 'knight') { fill(R(-12, -35.2, 24, 2.4), K.accent, off); fill(R(-12, -35.2, 24, 0.7), lt(K.accent, 0.4), off); }
    } });
    hFace(eye, K.iris, K.skin);
  } else if (cls === 'knight') fill(R(-10, -35, 21, 2), K.accent, off);
  if (cls === 'ranger') {
    fill(BL([-1.5, -40, -6.5, -45, -9.5, -52, -5.5, -53, 0.5, -47, 2.5, -41]), K.accent, { in: () => { C(0, -40.5, -3, -46, -7.5, -52, dk(K.accent, 0.3), 0.5); C(1.2, -43, -1.5, -48, -5.5, -52.3, lt(K.accent, 0.4), 0.5); } });
    fill(P([-10, -34, -8, -39, 0, -42, 7, -40, 10, -36, 15, -34, 10, -33]), K.top, { in: () => { fill(R(-12, -36, 30, 2), dk(K.top, 0.3), off); fill(E(-1, -39.6, 4.5, 0.9), lt(K.top, 0.45), off); } });
  }
  if (cls === 'mage') {
    fill(P([-8, -35, 10, -35, 6, -42, 1, -49, -5, -53, -9, -51, -4, -47, -6, -41]), K.accent, { sh: 2, in: () => fill(R(-10, -38, 22, 2), GOLD, off) });
    fill(E(1, -34, 15, 3), K.accent, { sh: 1 });
    fill(E(1.5, -43.5, 0.6, 1.9), GOLD, off); fill(E(1.5, -43.5, 1.9, 0.6), GOLD, off); L(-5.5, -49.5, -3, -45, lt(K.accent, 0.35), 0.6);
  }
}
function hTorso(cls, K, back) {
  const belt = () => { fill(R(-8, -10, 16, 2), '#5a3d28', off); if (!back) fill(R(-0.2, -10.4, 2.4, 2.8, 0.6), K.trim, off); };
  if (cls === 'mage') fill(P([-6, -19, 6, -19, 8, -2, -8, -2]), K.top, { sh: 2, in: () => { belt(); fill(R(-9, -4, 18, 1), K.trim, off); if (!back) L(0, -8, 0, -5, lt(K.top, 0.3)); } });
  else fill(R(-6, -19, 12, 12, 3), K.top, { sh: 2, in: () => { belt(); if (cls === 'knight' && !back) { fill(R(-6, -19, 12, 2), dk(K.top, 0.2), off); fill(E(-2.4, -15, 2.7, 1.7), lt(K.top, 0.6), off); L(1, -16.6, 1, -10.6, dk(K.top, 0.22), 0.5); fill(E(3.4, -14.2, 1.1), K.trim, off); } if (cls === 'ranger') L(-6, -19, 5, -11, WOOD); } });
}
const SWING_F = 6, RUN_F = 8, IDLE_F = 8; // frames in an attack, a run cycle and an idle breath
const hBig = fn => at(0, -19, 0, () => { sc(1.12); tr(0, 19); fn(); }); // the head is drawn a little larger than the body, around the neck
// hero(cls, st, f, tier, adv): st is idle | blink | run | jump | atk | cast | climb | hurt; adv is the advanced-class look
function hero(cls, st, f = 0, tier = 0, adv = false) {
  return spr(`h${cls}${st}${f}${tier}${adv ? 'a' : ''}`, () => sprite(96, 92, 44, 80, () => {
    const K = adv ? { ...LOOK[cls], ...LOOK2[cls] } : LOOK[cls], tint = TIER_TINT[tier];
    let bob = 0, la = 0, lb = 0, ba = 0.15, fa = { knight: 0.3, ranger: 0.45, mage: 0.75 }[cls], th = { knight: 0.65, ranger: 0.1, mage: 0.05 }[cls];
    let wav = 0, eye = 0, dx = 0, trail = null, pull = 0, arrow = false, flare = 0;
    if (st === 'idle' || st === 'blink') { const a = f / IDLE_F * 6.2832; bob = 0.45 - 0.45 * Math.cos(a); wav = 0.5 - 0.5 * Math.cos(a - 0.9); eye = st === 'blink' ? 1 : 0; }
    if (st === 'run') { const a = f / RUN_F * 6.2832; la = Math.sin(a) * 0.95; lb = -la; bob = Math.abs(Math.sin(a)) * 1.1 - 0.2; ba = -Math.sin(a) * 0.9; fa += Math.sin(a) * 0.3; wav = 2.5 + Math.sin(a * 2) * 0.6; dx = 1; }
    if (st === 'jump') { la = f ? 0.35 : 0.85; lb = f ? -0.4 : -0.5; ba = f ? 1.5 : 2.3; wav = f ? -2 : 1; if (cls !== 'mage') fa += 0.4; }
    if (st === 'hurt') { eye = 2; ba = 2.2; fa = 1.6; dx = -1; la = 0.4; lb = -0.3; wav = 2; }
    if (st === 'atk' || st === 'cast') {
      const t = f / (SWING_F - 1), q = t * 3, TH = [-0.9, 0.5, 1.9, 2.5]; // q runs along four key poses
      eye = 3; dx = Math.sin(t * Math.PI) * 1.2;
      if (cls === 'knight') { fa = lerpA([3.5, 2.3, 1.4, 0.9], q); th = lerpA(TH, q); trail = f ? [lerpA(TH, Math.max(0, q - 0.9)) - (f > 1 ? 0.3 : 0), th] : null; lb = -0.3; la = 0.3; }
      if (cls === 'ranger') { fa = 1.55; th = 0; ba = lerpA([1.2, 1.5, 0.9, 0.5], q); arrow = q < 1.4; pull = arrow ? 3 + q * 2.2 : 0; }
      if (cls === 'mage') { fa = lerpA([1.0, 1.5, 1.75, 1.3], q); th = lerpA([0.3, 0.9, 1.15, 0.7], q); flare = lerpA([0, 1, 2, 1], q) + (st === 'cast' ? 1 : 0); ba = 0.6; }
    }
    if (st === 'climb') { // seen from behind, hands on the rope
      const k = f ? 1 : -1;
      fill(R(-5, -7 + k, 4, 5), K.pants); fill(R(-5, -3 + k, 5, 3, 1), K.shoe); fill(R(1, -7 - k, 4, 5), K.pants); fill(R(1, -3 - k, 5, 3, 1), K.shoe);
      hTorso(cls, K, true);
      if (cls === 'knight') fill(P([-6, -19, 6, -19, 8, -5, 0, -3, -8, -5]), K.accent, { sh: 2 });
      if (cls === 'ranger') { fill(R(-3, -20, 6, 13, 2), WOOD); for (const x of [-2, 1]) D(x, -23, '#e5484d', 2, 3); }
      for (const s of [-1, 1]) { const y = -40 + s * k * 2 - (cls === 'knight' ? 0 : 6); fill(R(s * 4 - 2, y, 4, 12), K.sleeve); fill(E(s * 4, y - 1, 2.4), K.skin, { sh: 0 }); }
      hBig(() => hHead(cls, K, 0, true));
      if (cls === 'mage') fill(R(-8, -24, 16, 12, 3), K.hair, { sh: 2 });
      return;
    }
    at(dx, bob, 0, () => {
      if (cls === 'knight') fill(P([-4, -19, -8, -17, -12 - wav, -10, -14 - wav * 1.5, -3 - Math.max(0, -wav) * 3, -8 - wav, -4, -5, -9]), K.accent, { sh: 2, in: () => { L(-7, -15, -11 - wav * 1.2, -4, dk(K.accent, 0.3), 0.6); L(-9.5, -13.5, -13.5 - wav * 1.4, -4, lt(K.accent, 0.3), 0.5); } });
      if (cls === 'ranger') at(-7, -14, -0.35, () => { fill(R(-2, -5, 5, 11, 2), WOOD); for (const x of [-2, 1]) D(x, -8, '#e5484d', 2, 3); });
      hBig(() => hHeadBack(cls, K, wav));
      hArm(-5, -17, ba, dk(K.sleeve, 0.22), dk(K.skin, 0.12));
    });
    hLeg(-3, lb, { pants: dk(K.pants, 0.2), shoe: dk(K.shoe, 0.2) }); hLeg(2, la, K);
    at(dx, bob, 0, () => {
      const held = cls === 'knight' ? () => hSword(tint, th) : cls === 'ranger' ? () => hBow(tint, th, pull, arrow) : () => hStaff(tint, th, flare);
      const arm = () => hArm(5, -17, fa, K.sleeve, K.skin, held), behind = cls === 'knight' && (st === 'atk' || st === 'cast') && f === 0; // the wind-up holds the sword behind the head
      hTorso(cls, K); if (behind) arm(); hBig(() => hHead(cls, K, eye));
      if (trail) { // the sweep left behind the blade
        const r1 = st === 'cast' ? 33 : 27, c = st === 'cast' ? '#ffe9a8' : '#eaf6ff', [a0, a1] = trail, m = a0 + (a1 - a0) * 0.45;
        const lvl = f === SWING_F - 1 ? 0.5 : 1;
        fill(DZ(ARC(5, -17, 17, r1, a0, m), 0.5 * lvl), c, off); fill(DZ(ARC(5, -17, 16, r1, m, a1), lvl), c, off); fill(DZ(ARC(5, -17, 21, r1 - 2, m + 0.2, a1), lvl), '#ffffff', off);
      }
      if (!behind) arm();
      if (cls === 'knight') fill(E(5, -17, 3.2), K.top, { sh: 1, in: () => fill(E(4.1, -18.1, 1.3, 0.8), '#ffffff', off) });
    });
  }, true));
}

// ---------- townsfolk ----------
function folk(kind, f = 0) {
  return spr(`n${kind}${f}`, () => sprite(64, 72, 30, 64, () => {
    const b = f & 1, skin = '#ffd9b3';
    if (kind === 'shop') {
      const K = { pants: '#6b4a32', shoe: '#4a3324' };
      hLeg(-3, 0, K); hLeg(2, 0, K);
      at(0, b, 0, () => {
        hArm(-5, -17, 0.2, '#f4f1e8', skin);
        fill(R(-6, -19, 12, 12, 3), '#f4f1e8', { sh: 2, in: () => fill(R(-4, -16, 9, 12), '#4f9a58', off) });
        fill(R(-9, -37, 19, 18, 8), skin, { sh: 2 });
        fill(P([-10, -27, -10, -33, -5, -38, 5, -38, 11, -33, 11, -30, 6, -32, 0, -31, -6, -32, -8, -26]), '#7a4a2a');
        for (const x of [2, 7]) { eye(x, -28, 3); }
        blush(-1, -24); blush(9, -24); D(2, -24, '#7a4a2a', 7, 1); D(1, -23, '#7a4a2a', 2, 1); D(8, -23, '#7a4a2a', 2, 1);
        hArm(5, -17, f ? 2.4 : 0.5, '#f4f1e8', skin);
      });
    } else {
      at(0, b, 0, () => {
        fill(P([-11, -30, -4, -33, -3, -14, -12, -12]), '#f1f1f6', { sh: 2 });
        fill(P([-6, -19, 6, -19, 9, 0, -9, 0]), '#8a63c9', { sh: 3, in: () => { fill(R(-10, -2, 20, 2), GOLD, off); fill(P([-7, -19, 7, -19, 4, -13, 0, -11, -4, -13]), '#e9dcff', off); } });
        fill(R(-9, -37, 19, 18, 8), '#ffe2c6', { sh: 2 });
        fill(P([-10, -27, -10, -33, -6, -38, 6, -38, 11, -33, 11, -29, 7, -32, 1, -33, -5, -31, -8, -25]), '#f1f1f6');
        fill(E(0, -41, 5, 4), '#f1f1f6', { sh: 1 });
        for (const x of [2, 7]) { D(x - 1, -26, EYE, 3, 1); D(x - 1, -27, EYE); D(x + 1, -27, EYE); }
        blush(-1, -24); blush(9, -24); D(4, -23, '#b0604a', 2, 1);
        hArm(6, -17, 0.9, '#8a63c9', '#ffe2c6', () => { fill(R(-1, -26, 2, 40), WOOD, { sh: 0 }); fill(P([0, -34, 4, -29, 0, -24, -4, -29]), '#7ee081', { hi: 1 }); });
      });
    }
  }, true));
}

// ---------- monsters ----------
const MONART = {
  puff(f) {
    const b = [0, -1, -2, -1][f], w = f & 1 ? -2 : 0, D2 = '#5a3d28';
    fill(E(-5, -22 + b + w, 5, 3), '#eaf6ff', { ol: '#7d9cc4', shc: '#8fb6e8' }); fill(E(4, -23 + b + w, 4, 3), '#ffffff', { ol: '#7d9cc4', sh: 0 });
    fill(P([-11, -11 + b, -16, -9 + b, -11, -7 + b]), D2);
    fill(E(0, -11 + b, 12, 10), '#ffcf3a', { sh: 3, in: () => { for (const cx of [-3, 4]) fill(SUB(E(cx - 10, -11 + b, 12, 13), E(cx - 13, -11 + b, 12, 13)), D2, off); fill(E(-4, -17 + b, 4, 2), '#ffe98a', off); } });
    for (const x of [5, 9]) { eye(x, -14 + b, 4); }
    blush(3, -9 + b); blush(10, -9 + b); D(7, -9 + b, D2);
    L(4, -20 + b, 5, -25 + b, D2, 0.6); fill(E(5.5, -26 + b, 1.3), D2, off); L(9, -19 + b, 12, -23 + b, D2, 0.6); fill(E(12.5, -24 + b, 1.3), D2, off);
    if (b === 0) { D(-5, -1, D2, 3, 1); D(3, -1, D2, 3, 1); }
  },
  beetle(f) {
    const s = f & 1, G1 = '#52c25c';
    [-10, -3, 4].forEach((x, i) => { const o = (i ^ s) & 1 ? 1 : -1; L(x, -4, x + o, -1, '#26372f', 2); });
    fill(E(12, -7, 6, 6), '#3d7256', { sh: 2 });
    for (const x of [11, 15]) { eye(x, -10, 3); }
    D(13, -5, '#26372f', 2, 1);
    C(12, -12, 13, -18, 17, -18, '#26372f'); D(17, -19, '#26372f', 2, 2); C(15, -12, 18, -16, 21, -15, '#26372f'); D(21, -16, '#26372f', 2, 2);
    fill(AND(E(-3, -3, 15, 15), R(-20, -20, 40, 17)), G1, { sh: 3, in: () => {
      L(-3, -18, -3, -3, dk(G1, 0.3)); fill(R(-20, -5, 40, 2), dk(G1, 0.28), off);
      for (const [x, y] of [[-10, -10], [4, -11]]) { for (const [i, j] of [[-2, 0], [2, 0], [0, -2]]) fill(E(x + i, y + j, 2), lt(G1, 0.5), off); D(x, y, '#ffffff'); }
    } });
  },
  thorn(f) {
    const b = f & 1, G1 = '#5cba5a';
    fill(E(-5, -1 - (f === 1 ? 1 : 0), 3, 2), '#6b4a2f'); fill(E(5, -1 - (f === 3 ? 1 : 0), 3, 2), '#6b4a2f');
    fill(P([-9, -10 + b, -17, -14 + b, -15, -6 + b]), '#3f9a45'); fill(P([9, -10 + b, 17, -14 + b, 15, -6 + b]), '#3f9a45');
    for (const a of [-2.0, -1.35, -0.7, 0.7, 1.35, 2.0]) at(0, -11 + b, a, () => fill(P([-2, -8, 2, -8, 0, -15]), '#e2ee9a', { sh: 0 }));
    L(0, -20 + b, 0, -25 + b, '#2f7a3c', 2);
    for (const [x, y] of [[-3, -27], [2, -27], [0, -30], [0, -25]]) fill(E(x, y + b, 2.2), '#ff7fb0', { sh: 0 });
    D(-1, -28 + b, '#ffd23f', 2, 2);
    fill(E(0, -11 + b, 11, 10), G1, { sh: 3, in: () => fill(E(-3, -16 + b, 4, 2), lt(G1, 0.4), off) });
    for (const x of [2, 7]) { eye(x, -14 + b, 3); }
    L(0, -17 + b, 3, -16 + b, EYE); L(6, -16 + b, 9, -17 + b, EYE);
    D(4, -8 + b, EYE, 3, 1); D(3, -7 + b, EYE); D(7, -7 + b, EYE);
  },
  owl(f) {
    const b = [0, -1, 0, 1][f], up = f < 2, B1 = '#a9743f';
    if (up) { fill(P([-8, -19 + b, -21, -28 + b, -19, -17 + b, -10, -12 + b]), dk(B1, 0.25)); fill(P([8, -19 + b, 21, -28 + b, 19, -17 + b, 10, -12 + b]), dk(B1, 0.25)); }
    else { fill(P([-8, -17 + b, -21, -11 + b, -17, -6 + b, -9, -10 + b]), dk(B1, 0.25)); fill(P([8, -17 + b, 21, -11 + b, 17, -6 + b, 9, -10 + b]), dk(B1, 0.25)); }
    fill(P([-9, -22 + b, -9, -31 + b, -3, -25 + b]), B1); fill(P([9, -22 + b, 9, -31 + b, 3, -25 + b]), B1);
    fill(E(0, -14 + b, 11, 13), B1, { sh: 3, in: () => { fill(E(1, -8 + b, 7, 8), '#f3dfb5', off); for (const [x, y] of [[-2, -8], [2, -6], [5, -9], [-1, -4], [4, -3]]) { D(x, y + b, '#c9a878', 2, 1); } } });
    for (const x of [-4, 5]) { fill(E(x, -18 + b, 5, 5), '#fff3d6', { sh: 0, ol: dk(B1, 0.4) }); fill(E(x + 1, -18 + b, 3, 3), '#ffd23f', off); fill(E(x + 1, -18 + b, 1.7), EYE, off); fill(E(x + 0.4, -18.7 + b, 0.7), '#ffffff', off); }
    fill(P([-1, -15 + b, 3, -15 + b, 1, -11 + b]), '#ff9d2e', { sh: 0 });
    D(-5, -1 + b, '#ff9d2e', 3, 2); D(3, -1 + b, '#ff9d2e', 3, 2);
  },
  moth(f) {
    const k = [0, 1, 2, 1][f], W1 = '#f6e7b0';
    for (const s of [-1, 1]) {
      fill(BL([s * 2, -13, s * 12, -11, s * 11, -4 - k, s * 4, -7]), '#e6d08e', { sh: 1 });
      fill(BL([s * 2, -18, s * 13, -29 + k * 3, s * 18, -19 + k, s * 9, -12]), W1, { sh: 2, in: () => { fill(E(s * 11, -20 + k, 3, 3), '#ff9d2e', off); fill(E(s * 11, -20 + k, 1.5), '#5a3d28', off); } });
    }
    fill(E(0, -6, 4, 5), '#ffe27a', { ol: '#b58a2a' }); D(-1, -8, '#ffffff', 2, 2);
    fill(E(0, -15, 5, 6), '#f4ead0', { sh: 2 });
    for (const x of [-1, 3]) { eye(x, -18, 3); }
    C(-1, -21, -4, -27, -7, -26, '#8a6a3a'); C(2, -21, 5, -27, 8, -26, '#8a6a3a');
  },
  spore(f) {
    const b = f & 1, C1 = '#7a5fd0', S1 = '#f3e6d0';
    fill(E(-5, -1 - (f === 1 ? 1 : 0), 3, 2), '#c9b592'); fill(E(5, -1 - (f === 3 ? 1 : 0), 3, 2), '#c9b592');
    fill(R(-7, -15 + b, 14, 14, 5), S1, { sh: 2 });
    for (const x of [1, 6]) { eye(x, -10 + b, 3); }
    blush(-2, -6 + b); blush(8, -6 + b); D(3, -5 + b, EYE, 3, 1);
    fill(AND(E(0, -13 + b, 15, 15), R(-16, -29 + b, 32, 16)), C1, { sh: 3, in: () => {
      for (const [x, y, r] of [[-7, -19, 3], [4, -23, 2.5], [10, -17, 2], [-1, -16, 1.5]]) { fill(E(x, y + b, r), '#9ff3ff', off); D(x - 1, y - 1 + b, '#ffffff'); }
      fill(R(-16, -15 + b, 32, 2), dk(C1, 0.3), off);
    } });
  },
  crag(f) {
    const b = f & 1, S1 = '#8f89ad';
    fill(R(-11, -5 - (f === 1 ? 1 : 0), 8, 5, 2), dk(S1, 0.3)); fill(R(4, -5 - (f === 3 ? 1 : 0), 8, 5, 2), dk(S1, 0.3));
    fill(P([-9, -28 + b, -13, -40 + b, -5, -33 + b]), '#7fe3ff', { hi: 1 }); fill(P([-4, -33 + b, -2, -43 + b, 2, -34 + b]), '#a8f0ff', { hi: 1 });
    fill(E(-15, -12 + b, 4, 5), dk(S1, 0.15));
    fill(P([-14, -5, -16, -18 + b, -11, -29 + b, -2, -34 + b, 8, -32 + b, 15, -22 + b, 16, -9, 11, -4, -9, -4]), S1, { sh: 3, in: () => {
      fill(P([-11, -29 + b, -2, -34 + b, 8, -32 + b, 4, -27 + b, -6, -25 + b]), lt(S1, 0.3), off);
      L(-8, -20 + b, -4, -14 + b, dk(S1, 0.35)); L(-4, -14 + b, -7, -9, dk(S1, 0.35)); L(9, -12, 12, -7, dk(S1, 0.35));
    } });
    fill(R(1, -23 + b, 12, 7, 2), '#2a2440', { sh: 0 }); D(3, -21 + b, '#7fe3ff', 3, 3); D(9, -21 + b, '#7fe3ff', 3, 3); D(3, -21 + b, '#ffffff'); D(9, -21 + b, '#ffffff');
    fill(E(16, -12 + b, 4, 5), S1);
  },
  golem(f, pose) {
    const b = f & 1, up = pose === 'tele', S1 = '#9aa0ad', C1 = '#7fe3ff';
    fill(R(-21, -17 - (f === 1 ? 1 : 0), 15, 17, 3), dk(S1, 0.3), { sh: 3 }); fill(R(6, -17 - (f === 3 ? 1 : 0), 15, 17, 3), dk(S1, 0.3), { sh: 3 });
    for (const p of [[-24, -56, -30, -76, -15, -62], [-10, -63, -7, -82, 2, -65], [12, -62, 19, -77, 23, -59]]) fill(P(p.map((v, i) => i & 1 ? v + b : v)), C1, { hi: 2 });
    const arm = (s, col) => {
      fill(E(s * 27, -49 + b, 10, 10), col, { sh: 3 });
      if (up) { fill(R(s * 27 - 5, -74 + b, 11, 24, 4), col, { sh: 2 }); fill(E(s * 28, -76 + b, 9, 9), lt(col, 0.1), { sh: 3 }); }
      else { fill(R(s * 28 - 5, -46 + b, 11, 22, 4), col, { sh: 2 }); fill(E(s * 30, -20 + b, 9, 9), lt(col, 0.1), { sh: 3 }); }
    };
    arm(-1, dk(S1, 0.2));
    fill(BL([-24, -50 + b, -18, -62 + b, 0, -66 + b, 20, -62 + b, 26, -50 + b, 24, -28, 16, -14, -16, -14, -24, -28]), S1, { sh: 4, in: () => {
      fill(P([-18, -62 + b, 0, -66 + b, 20, -62 + b, 12, -54 + b, -10, -53 + b]), lt(S1, 0.3), off);
      L(-14, -44, -8, -34, dk(S1, 0.35)); L(-8, -34, -13, -24, dk(S1, 0.35)); L(16, -30, 20, -22, dk(S1, 0.35));
      fill(E(4, -38 + b, 8, 8), '#143848', off); fill(E(4, -38 + b, 6, 6), C1, off); fill(E(3, -40 + b, 2.5), '#ffffff', off);
    } });
    fill(R(-5, -80 + b, 24, 19, 6), lt(S1, 0.12), { sh: 3 });
    fill(R(1, -73 + b, 17, 7, 2), '#1b2434', { sh: 0 }); D(4, -71 + b, up ? '#ffffff' : C1, 4, 3); D(12, -71 + b, up ? '#ffffff' : C1, 4, 3);
    arm(1, S1);
  },
  wisp(f) {
    const k = [0, 1, 2, 1][f], W1 = '#7fe9e0';
    fill(BL([-3, -7, -15, -4 - k, -23, -11 + k * 2, -12, -17, -6, -23]), '#5fd3cf', { sh: 2, shc: '#2a8fa8' });
    fill(P([0, -26, 3, -34 - k, 7, -26]), W1, { sh: 0 });
    fill(E(3, -16, 11, 12), W1, { sh: 4, shc: '#2a8fa8', in: () => fill(E(0, -20, 6, 5), '#d2fff8', off) });
    for (const x of [4, 10]) { eye(x, -18, 4); }
    L(2, -22, 6, -20, EYE); L(9, -20, 13, -22, EYE); D(7, -11, EYE, 2, 2);
  },
  boar(f) {
    const s = f & 1, B1 = '#8f6f5c', IR = '#a3acbb';
    [-15, -8, 6, 13].forEach((x, i) => { const u = (i ^ s) & 1; fill(R(x, -7 - u, 4, 7), '#4a3a34'); D(x, -1 - u, '#2a2020', 4, 1); });
    C(-20, -19, -26, -23, -24, -14, '#4a3a34', 2);
    for (let i = 0; i < 6; i++) fill(P([-14 + i * 5, -27, -12 + i * 5, -34, -9 + i * 5, -27]), '#4a3a34', { sh: 0 });
    fill(E(-2, -17, 20, 13), B1, { sh: 4, in: () => fill(E(0, -8, 14, 4), lt(B1, 0.25), off) });
    fill(P([-18, -22, -12, -30, 5, -31, 10, -24, 6, -19, -15, -18]), IR, { sh: 2, hi: 1, in: () => { for (const [x, y] of [[-12, -25], [-3, -27], [5, -25], [-8, -21], [2, -21]]) D(x, y, dk(IR, 0.45), 2, 2); } });
    fill(P([9, -22, 8, -30, 15, -24]), dk(B1, 0.25));
    fill(E(15, -14, 10, 10), lt(B1, 0.1), { sh: 3 });
    fill(R(21, -14, 7, 8, 3), '#dfa690', { sh: 1 }); D(25, -12, '#6b3a34', 1, 2); D(25, -9, '#6b3a34', 1, 2);
    fill(P([18, -6, 21, -13, 23, -6]), '#fff8e8', { sh: 0 });
    eye(14, -18, 3); L(12, -21, 17, -19, EYE);
  },
  ram(f, pose) {
    const s = f & 1, low = pose === 'charge' ? 7 : pose === 'tele' ? 3 : 0, N1 = '#3b4466', W1 = '#f6eedd', H1 = '#e8b93a';
    [-27, -15, 8, 20].forEach((x, i) => { const u = (i ^ s) & 1; fill(R(x, -15 - u, 7, 15, 2), N1, { sh: 2 }); D(x, -2 - u, '#1b2030', 7, 2); });
    fill(U(E(-23, -31, 14), E(-8, -40, 16), E(10, -40, 15), E(23, -30, 13), E(0, -24, 23, 14), E(-27, -21, 10), E(24, -20, 9)), W1, { sh: 5, shc: '#7a6a9a', shf: 0.3, in: () => {
      for (const [x, y] of [[-20, -35], [-4, -45], [14, -43], [-28, -21], [6, -25], [-12, -23], [22, -25]]) C(x - 4, y, x, y - 5, x + 4, y, dk(W1, 0.25));
      fill(P([-5, -42, -14, -29, -8, -29, -12, -18, 1, -33, -5, -33, 0, -42]), '#ffd23f', { sh: 0, ol: '#b58a2a' });
    } });
    at(33, -30 + low, low * 0.04, () => {
      fill(R(-8, -13, 19, 24, 7), N1, { sh: 3 }); fill(R(3, 2, 10, 9, 3), lt(N1, 0.22), { sh: 1 }); D(10, 5, '#1b2030', 1, 2); D(7, 8, '#1b2030', 4, 1);
      D(4, -5, pose ? '#ffffff' : '#ffd23f', 3, 3); L(2, -8, 8, -6, '#1b2030');
      fill(ARC(-7, -8, 4, 12, -2.3, 2.9), H1, { sh: 2, hi: 1, in: () => { for (let a = -2.0; a < 2.8; a += 0.55) L(-7 + Math.sin(a) * 5, -8 - Math.cos(a) * 5, -7 + Math.sin(a) * 12, -8 - Math.cos(a) * 12, dk(H1, 0.3)); } });
      fill(P([-4, 3, 1, 1, 3, 6]), lt(H1, 0.2));
      if (pose === 'tele') for (const [x, y, u, v] of [[-18, -20, -23, -26], [8, -22, 12, -29], [-22, -2, -29, 0], [-6, -24, -5, -31]]) L(x, y, u, v, '#fff7c2', 2);
    });
  },
};
// mon(type, f, pose, big): f 0..3; pose is '' | 'tele' | 'charge' (bosses); big paints the elite size
function mon(type, f = 0, pose = '', big = false, sq = 0) { // sq: 1 squashed, 2 stretched (the reaction to a hit)
  return spr(`m${type}${f}${pose}${big ? 'e' : ''}${sq || ''}`, () => {
    const d = MON[type], k = big ? ELITE.size : 1, w = Math.round((wpx(d.w) + 34) * k), h = Math.round((wpx(d.h) + 30) * k);
    return sprite(w, h, w >> 1, h - Math.round(6 * k), () => { sc(k * [1, 1.14, 0.92][sq], k * [1, 0.84, 1.1][sq]); MONART[type](f, pose); }, true);
  });
}
