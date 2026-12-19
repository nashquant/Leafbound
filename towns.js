'use strict';
// The streets of the three towns. PLAN places every building, support and prop; data.js holds the ledges, ropes and residents they stand on.
// PLAN uses world units, like the maps. Sizes inside a painter are art pixels. The paint worker runs makeTowns on its own.

function makeTowns(kit, GROUND) {
const { wpx, hash, mix, lt, dk, at, E, R, P, Q, U, SUB, fill, D, L, C, sprite, spr, btxt, sc } = kit;
const WOOD = '#8a5a30', GOLD = '#f2c94c', CREAM = '#fff3c3', off = { ol: false, sh: 0 };
const flat = (s, c) => fill(s, c, off);
const PAL = {
  town: { wall: '#f7e6c4', stone: '#d8c09a', deep: '#a98468', roof: '#cf5a40', roof2: '#4f86c4', beam: '#7a3840', lit: '#ffe9a8', cloth: '#e5484d', cloth2: '#fbf6ea', back: '#d9c7a4', backDeep: '#a98f7c', moss: '#6fb052' },
  bell: { wall: '#e6c6d4', stone: '#a98099', deep: '#6d4a6c', roof: '#4f5aa8', roof2: '#8a4f94', beam: '#4b2a4f', lit: '#ffcf63', cloth: '#7a4aa8', cloth2: '#ffe3bd', back: '#8f6a92', backDeep: '#5d4370', moss: '#5f8a80' },
  coast: { wall: '#d69a68', stone: '#8d7f92', deep: '#57495f', roof: '#238d88', roof2: '#c9573f', beam: '#5b3040', lit: '#ffe08a', cloth: '#d54f40', cloth2: '#fff0d0', back: '#8a5348', backDeep: '#55334a', moss: '#4f8f86' },
};

// build: [kind, x, y, variant]. under: the ledges that rest on something, [x, y, w, kind]; arcade is open, wall is solid, pile is timber over water.
// lamps and signs: [x, y] and [text, x, y]. cord: [x0, y0, x1, y1, sag], from a roof or a lamp to the next: bunting by day, lanterns by night.
const PLAN = {
  town: {
    under: [[5880, -165, 880, 'arcade'], [3620, -80, 520, 'arcade'], [2920, 90, 900, 'arcade'], [6480, 90, 420, 'arcade'], [2440, 175, 420, 'arcade'], [4620, 175, 900, 'arcade'],
      [2960, 260, 380, 'wall'], [4340, 260, 360, 'wall'], [6380, 260, 360, 'wall'], [220, 345, 360, 'wall'], [1480, 345, 1060, 'wall'], [2620, 345, 420, 'wall'], [3880, 345, 520, 'wall'], [6680, 345, 400, 'wall']],
    build: [['arch', 75, 430], ['tall', 690, 430, 0], ['tall', 1380, 430, 1], ['bakery', 2060, 345], ['house', 2350, 345, 1], ['house', 3480, 430, 2], ['tall', 3700, 430, 0], ['smithy', 3300, 90],
      ['tall', 4040, -80, 1], ['house', 4820, 430, 0], ['house', 5300, 430, 1], ['bank', 4960, 175], ['tall', 5640, 430, 2], ['tall', 6250, 430, 0], ['hall', 6320, -165], ['arch', 7320, 430]],
    props: [['planter', 800, 430], ['crates', 1560, 345], ['cart', 3125, 430], ['crates', 3080, 90], ['crates', 3600, 430], ['board', 3250, 430],
      ['planter', 3960, 345], ['planter', 4760, 175], ['planter', 5330, 175], ['cart', 5060, 430], ['bench', 5780, 430], ['fountain', 5960, 430], ['bench', 6120, 430], ['planter', 5980, -165], ['planter', 6600, -165], ['crates', 6840, 90], ['cart', 7150, 430]],
    lamps: [[600, 430], [1300, 430], [1880, 345], [2580, 430], [3860, 430], [4560, 430], [4660, 175], [5460, 175], [5520, 430], [6420, 430], [6060, -165], [6560, -165], [7232, 430], [3160, 90]],
    signs: [['MARKET', 1430, 430], ['FORGE', 2470, 345], ['BANK', 4448, 430], ['WHEEL', 6460, 430]],
    cord: [[1380, 180, 2060, 215, 44], [2060, 215, 2440, 190, 26], [5640, 180, 6250, 180, 46], [4660, 58, 4830, 40, 14], [5090, 40, 5460, 58, 34]],
  },
  bell: {
    under: [[5860, -80, 820, 'arcade'], [3060, -80, 400, 'arcade'], [2600, 90, 760, 'arcade'], [6480, 90, 300, 'arcade'], [3320, 175, 360, 'arcade'], [4820, 175, 860, 'arcade'],
      [2300, 260, 360, 'wall'], [3620, 260, 680, 'wall'], [4600, 260, 300, 'wall'], [6420, 260, 320, 'wall'], [1500, 345, 880, 'wall'], [4240, 345, 460, 'wall']],
    build: [['arch', 80, 430], ['bakery', 400, 430], ['tall', 620, 430, 1], ['tall', 1390, 430, 0], ['house', 2040, 345, 0], ['house', 2860, 430, 1], ['tall', 3120, 430, 2], ['house', 3480, 430, 2], ['smithy', 3860, 260], ['tall', 3390, -80, 0],
      ['house', 5040, 430, 0], ['house', 5460, 430, 1], ['bank', 5180, 175], ['tall', 5820, 430, 2], ['tall', 6310, 430, 0], ['hall', 6300, -80], ['arch', 6820, 430]],
    props: [['planter', 250, 430], ['bench', 1290, 430], ['crates', 1580, 345], ['planter', 1860, 345], ['cart', 2460, 430], ['bench', 2230, 345], ['crates', 2700, 90], ['planter', 3200, 90], ['board', 2740, 430], ['cart', 3280, 430],
      ['crates', 3680, 260], ['planter', 4560, 345], ['planter', 5390, 175], ['planter', 5600, 175], ['bench', 5940, 430], ['fountain', 6090, 430], ['planter', 5980, -80], ['planter', 6620, -80], ['crates', 5250, 430]],
    lamps: [[200, 430], [1630, 345], [2560, 430], [2660, 90], [3340, 430], [4180, 260], [4215, 430], [4830, 430], [5600, 430], [4860, 175], [5460, 175], [5900, -80], [6440, -80], [6600, 430]],
    signs: [['MARKET', 1450, 430], ['FORGE', 3580, 430], ['BANK', 4750, 430], ['WHEEL', 6390, 430]],
    cord: [[1390, 180, 2040, 180, 46], [2040, 180, 2660, -24, 40], [2660, -24, 3060, -60, 40], [4860, 58, 5050, 40, 16], [5310, 40, 5460, 58, 16], [5820, 180, 6310, 180, 44]],
  },
  driftmoor: {
    under: [[2560, 5, 700, 'pile'], [3180, 90, 360, 'pile'], [1820, 175, 820, 'pile'], [3460, 175, 560, 'pile'], [1500, 260, 400, 'pile'], [3960, 260, 320, 'pile'], [1000, 345, 560, 'pile'], [4220, 345, 520, 'pile']],
    build: [['bank', 2180, 175], ['smithy', 3700, 175]],
    props: [['crates', 1080, 345], ['crates', 1930, 175], ['planter', 2460, 175], ['crates', 2660, 5], ['crates', 3500, 430], ['bench', 1730, 430], ['bench', 3980, 430], ['board', 1440, 345], ['planter', 4700, 345]],
    lamps: [[960, 430], [1960, 430], [2540, 430], [3320, 430], [3860, 430], [2580, 175], [3220, 5]],
    signs: [['BANK', 1610, 430], ['FORGE', 4020, 430]],
    cord: [],
  },
};
// Half the width and the height of everything that stands, in art pixels: test.js checks that each has floor under it and that no ledge cuts through it.
const SIZE = { lamp: [8, 78], sign: [30, 60], cart: [44, 58], board: [24, 54], fountain: [50, 74], bench: [22, 25], crates: [32, 38], planter: [22, 28], house: [60, 116], tall: [44, 178], bakery: [62, 122], smithy: [80, 150], bank: [86, 168], hall: [92, 166], arch: [44, 128] };
const palOf = map => PAL[map === 'driftmoor' ? 'coast' : map];

// ---------- shared masonry ----------
function blocks(x, y, w, h, c, seed = 0, bh = 8, bw = 17) { // courses of dressed stone; call it inside a fill
  for (let j = 0; j * bh < h; j++) {
    L(x, y + j * bh, x + w, y + j * bh, dk(c, .24), .9);
    for (let i = -1; i * bw < w; i++) {
      const u = x + i * bw + (j & 1) * bw / 2, k = hash(i * 7 + j * 13 + seed);
      L(u, y + j * bh, u, y + (j + 1) * bh, dk(c, .24), .9);
      if (k > .7) flat(R(u + 1, y + j * bh + 1, bw - 1.6, bh - 1.4), k > .86 ? lt(c, .26) : dk(c, .1));
    }
  }
}
function pane(x, y, w, h, p, box) { // a lit window with a frame, a sill and, with box, flowers
  fill(R(x - w / 2 - 2, y - h - 2, w + 4, h + 4, 2), p.beam);
  fill(R(x - w / 2, y - h, w, h, 1), p.lit, { sh: 0, in: () => {
    flat(P([x - w / 2, y - h * .3, x + w * .1, y - h, x + w * .4, y - h, x - w / 2, y]), '#fffdf0');
    L(x, y - h, x, y, p.beam, 1.2); L(x - w / 2, y - h * .5, x + w / 2, y - h * .5, p.beam, 1.2);
  } });
  fill(R(x - w / 2 - 4, y + 1, w + 8, 3.4, 1), p.beam, { hi: 1 });
  if (box) for (let i = -2; i <= 2; i++) { flat(E(x + i * w * .22, y, 3, 2.4), '#3f9a55'); flat(E(x + i * w * .22, y - 1.8, 1.9), ['#ff7fa8', '#fff4ad', '#ff6a5c'][(i + 5) % 3]); }
}
function door(x, w, h, p, c) {
  fill(U(E(x, -h + w / 2, w / 2 + 3), R(x - w / 2 - 3, -h + w / 2, w + 6, h - w / 2)), p.beam);
  fill(U(E(x, -h + w / 2, w / 2), R(x - w / 2, -h + w / 2, w, h - w / 2)), c, { in: () => {
    for (let i = -w / 2 + 4; i < w / 2; i += 4.4) L(x + i, -h, x + i, 0, dk(c, .3), .9);
    flat(E(x, -h + w * .55, w * .22), p.lit); for (const y of [-h * .52, -5]) flat(R(x - w / 2, y, w * .6, 2), '#3a3047');
    flat(E(x + w * .3, -h * .38, 1.7), GOLD);
  } });
}
const tiles = (x0, x1, y0, y1, c) => { for (let j = 0, y = y0; y < y1; y += 7, j++) for (let x = x0 - (j & 1) * 5; x < x1; x += 10) C(x, y, x + 5, y + 6.4, x + 10, y, dk(c, .3), 1); };

// ---------- supports under the terraces ----------
const TH = 57; // one tier of 85 units, in art pixels
function wallArt(map, v) { // 64 wide and one tier tall. v: 0 and 1 plain, 2 a lit window, 3 a cellar door
  const p = palOf(map);
  return spr(`tw/wall${map}${v}`, () => sprite(64, TH + 1, 0, 0, () => {
    flat(R(0, 0, 64, TH + 1), p.back); blocks(0, 0, 64, TH + 1, p.back, v * 11, 9.5, 16);
    flat(R(0, 0, 64, 7), dk(p.back, .34)); flat(R(0, 7, 64, 3), dk(p.back, .18));
    if (v === 1) for (let i = 0; i < 9; i++) { const x = 8 + i * 6 + hash(i) * 3, n = 2 + hash(i + 9) * 5; for (let j = 0; j < n; j++) flat(E(x + Math.sin(j * 1.4 + i) * 2, 3 + j * 4, 2.6, 2.2), j % 3 ? p.moss : lt(p.moss, .25)); }
    if (v === 2) at(32, 42, 0, () => pane(0, 0, 15, 19, p, true));
    if (v === 3) { fill(U(E(32, 30, 13), R(19, 30, 26, 28)), p.beam); fill(U(E(32, 30, 10.6), R(21.4, 30, 21.2, 28)), dk(p.beam, .42), { in: () => { for (let x = 24; x < 43; x += 4.4) L(x, 18, x, 58, dk(p.beam, .62), 1); flat(R(20, 38, 25, 2.2), '#8f93a8'); } }); flat(E(40, 43, 1.5), GOLD); }
  }));
}
function quoinArt(map) { // the dressed corner at each end of a wall
  const p = palOf(map);
  return spr('tw/quoin' + map, () => sprite(14, TH + 2, 7, 0, () => { for (let j = 0; j < 5; j++) { const w = j % 2 ? 9 : 12; fill(R(-w / 2, j * 11.5, w, 11.6, 1), lt(p.back, .2), { sh: 1.4, hi: .8 }); } }));
}
function pierArt(map) { // one tier of a pier of the arcade
  const p = palOf(map);
  return spr('tw/pier' + map, () => sprite(22, TH + 1, 11, 0, () => {
    flat(R(-9, 0, 18, TH + 1), dk(p.backDeep, .45)); flat(R(-8, 0, 16, TH + 1), p.back); blocks(-8, 0, 16, TH + 1, p.back, 3, 9.5, 11);
    flat(R(4, 0, 4, TH + 1), dk(p.back, .2)); flat(R(-8, 0, 2.2, TH + 1), lt(p.back, .24));
  }));
}
function archArt(map, w) { // the arch between two piers: w is the distance between their centres
  const p = palOf(map), r = w / 2 - 8, top = 12, h = Math.round(top + Math.min(r, 46) + 8);
  return spr(`tw/span${map}${w}`, () => sprite(w + 2, h + 2, 1, 0, () => {
    const hole = E(w / 2, h, r, h - top), ring = SUB(E(w / 2, h, r + 5, h - top + 5), hole);
    fill(SUB(R(0, 0, w, h), hole), p.back, { ol: false, sh: 0, in: () => { blocks(0, 0, w, h, p.back, 5, 9.5, 16); flat(R(0, 0, w, 7), dk(p.back, .34)); } });
    fill(ring, lt(p.back, .16), { ol: false, sh: 0, in: () => { for (let i = 0; i <= 14; i++) { const a = Math.PI * (1 + i / 14); L(w / 2 + Math.cos(a) * (r - 1), h + Math.sin(a) * (h - top - 1), w / 2 + Math.cos(a) * (r + 7), h + Math.sin(a) * (h - top + 7), dk(p.back, .3), 1); } } });
    fill(P([w / 2 - 5, 5, w / 2 + 5, 5, w / 2 + 3.4, 18, w / 2 - 3.4, 18]), lt(p.back, .34), { sh: 1 });
  }));
}
function pileArt() { // one tier of the timber frames over the harbor
  const c = PAL.coast.back, d = PAL.coast.backDeep;
  return spr('tw/pile', () => sprite(72, TH + 2, 0, 0, () => {
    L(5, 2, 67, TH - 4, d, 4.4); L(67, 2, 5, TH - 4, d, 4.4); L(5, 1, 67, TH - 5, c, 2); L(67, 1, 5, TH - 5, c, 2);
    fill(R(0, TH - 9, 72, 6), c, { ol: false, sh: 1.6, hi: 1 }); flat(R(0, TH - 3.4, 72, 1.6), d);
    for (const x of [0, 72]) { flat(R(x - 5, 0, 10, TH + 2), d); flat(R(x - 4, 0, 8, TH + 2), c); flat(R(x - 3, 0, 2, TH + 2), lt(c, .2)); for (const y of [12, 34]) flat(R(x - 5, y, 10, 2.6), '#3f4b66'); }
  }));
}

// ---------- buildings ----------
function tallArt(map, v) { // a narrow town house: stone below, timber above, its gable to the street
  const p = palOf(map), wall = [p.wall, lt(p.wall, .35), mix(p.wall, '#f2a77c', .35)][v], roof = [p.roof, p.roof2, map === 'bell' ? '#3f8190' : '#5d9e58'][v];
  return spr(`tw/tall${map}${v}`, () => sprite(116, 192, 58, 186, () => {
    fill(R(17, -164, 12, 40), '#a9705a', { sh: 2, in: () => blocks(17, -164, 12, 40, '#a9705a', 2, 5, 8) }); fill(R(14, -168, 18, 5, 1), p.beam);
    fill(R(-35, -50, 70, 50, 1), p.stone, { sh: 3, in: () => blocks(-35, -50, 70, 50, p.stone, v * 5) });
    fill(R(-40, -108, 80, 60, 1), wall, { sh: 3 });
    for (const x of [-38, -13, 13, 38]) fill(R(x - 2, -107, 4, 58), p.beam, { hi: .8 });
    for (const s of [-1, 1]) { L(s * 15, -51, s * 36, -70, p.beam, 3.4); for (let i = 0; i < 3; i++) fill(R(s * (12 + i * 12) - 3, -51, 6, 6, 1), p.beam, { hi: .8 }); }
    fill(R(-42, -52, 84, 5, 1), p.beam, { hi: 1 });
    pane(0, -62, 17, 25, p, true); for (const s of [-1, 1]) pane(s * 26, -76, 9, 17, p);
    // the gable, with a round window and carved bargeboards
    fill(P([-40, -106, 0, -158, 40, -106]), wall, { sh: 2 }); L(-30, -116, 30, -116, p.beam, 3.4);
    fill(E(0, -130, 10), p.beam, { hi: 1 }); fill(E(0, -130, 7.6), p.lit, { sh: 0, in: () => { flat(P([-8, -126, 3, -139, 6, -138, -6, -122]), '#fffdf0'); L(0, -139, 0, -121, p.beam, 1.2); L(-9, -130, 9, -130, p.beam, 1.2); } });
    for (const s of [-1, 1]) at(0, 0, 0, () => { sc(s, 1);
      fill(P([0, -174, 52, -103, 47, -98, 0, -160]), roof, { sh: s > 0 ? 3 : 1, hi: 1.4, in: () => { for (let i = 0; i < 9; i++) { const u = i / 9; L(52 * u, -174 + 71 * u, 47 * u - 1, -160 + 62 * u, dk(roof, .34), 1.2); } } });
      fill(E(48, -99, 3.4), GOLD, { hi: 1 }); });
    fill(P([0, -184, 4, -172, 0, -164, -4, -172]), GOLD, { hi: 1.4 });
    door(-13, 19, 33, p, ['#2d7f86', '#b4553a', '#5c6bb0'][v]); pane(18, -14, 18, 17, p, true);
    fill(R(-26, -3, 27, 3, 1), lt(p.stone, .2));
    fill(R(3, -37, 2, 6), '#3a3f52'); fill(R(.6, -32, 7, 9, 2), '#3a3f52'); flat(R(2, -30.6, 4.2, 6), '#ffe9a8');
  }));
}
function bakeryArt(map) { // a round-roofed bakery with bread in the window
  const p = palOf(map), thatch = map === 'bell' ? '#b06a78' : '#e0a14c';
  return spr('tw/bakery' + map, () => sprite(156, 138, 74, 132, () => {
    fill(R(26, -128, 20, 54, 2), p.deep, { sh: 3, in: () => blocks(26, -128, 20, 54, p.deep, 4, 6, 9) }); fill(R(23, -130, 26, 6, 2), p.beam, { hi: 1 });
    fill(R(-54, -68, 108, 68, 2), p.wall, { sh: 3, in: () => { flat(R(-54, -13, 108, 13), p.stone); blocks(-54, -13, 108, 13, p.stone, 8, 6.5, 15); } });
    for (const x of [-52, 50]) fill(R(x - 2, -68, 5, 56), p.beam, { hi: .8 });
    fill(Q(-64, -60, [-58, -104, -14, -114], [0, -118, 14, -114], [58, -104, 64, -60], [0, -72, -64, -60]), thatch, { sh: 4, hi: 2, in: () => {
      for (let i = -9; i <= 9; i++) C(i * 3.4, -116, i * 6.6, -92, i * 7.6, -58, dk(thatch, .2 + .1 * (i & 1)), 1.3);
      for (const y of [-84, -72]) C(-66, y + 6, 0, y - 10, 66, y + 6, lt(thatch, .32), 2);
    } });
    C(-63, -60, 0, -73, 63, -60, dk(thatch, .42), 3); fill(R(-15, -119, 30, 6, 3), dk(thatch, .2), { hi: 1.2 });
    // shop window, its shelves full
    fill(R(-44, -50, 52, 37, 2), p.beam); fill(R(-41, -47, 46, 31, 1), '#ffdf9a', { sh: 0, in: () => {
      flat(R(-42, -47, 50, 9), '#ffeec4'); for (const y of [-31, -17]) flat(R(-42, y, 50, 2.4), '#9a5b36');
      for (let i = 0; i < 5; i++) { const x = -36 + i * 9; fill(E(x, -34.4, 4, 3.2), ['#d98238', '#e9a452'][i & 1], { sh: 1 }); if (i < 4) fill(Q(x, -18, [x - 1, -26, x + 4, -26], [x + 9, -26, x + 8, -18]), ['#c9702f', '#f0b45c'][i & 1], { sh: 1 }); }
    } });
    const cloth = []; for (let k = 0; k < 6; k++) cloth.push(E(-44 + k * 10.8, -47, 5.6, 6));
    fill(U(P([-46, -63, 10, -63, 15, -47, -51, -47]), ...cloth), p.cloth2, { sh: 2, in: () => { for (let k = 0; k < 6; k += 2) flat(P([-46 + k * 9.4, -64, -37 + k * 9.4, -64, -38 + k * 11, -38, -50 + k * 11, -38]), p.cloth); } });
    door(31, 21, 37, p, '#3f7f5c'); fill(R(17, -3, 28, 3, 1), lt(p.stone, .25));
    // a hanging pretzel
    L(54, -56, 70, -56, '#3a3f52', 2.2); L(66, -56, 66, -50, '#3a3f52', 1.2);
    for (const s of [-1, 1]) { C(66, -36, 66 + s * 13, -42, 66 + s * 7, -50, '#6e3826', 5); C(66 + s * 7, -50, 66, -54, 66 - s * 4, -38, '#6e3826', 4.4); }
    for (const s of [-1, 1]) { C(66, -36, 66 + s * 13, -42, 66 + s * 7, -50, '#e39a48', 3); C(66 + s * 7, -50, 66, -54, 66 - s * 4, -38, '#f0b45c', 2.6); }
    for (const [x, k] of [[-62, 1], [-70, .8]]) at(x, 0, 0, () => { sc(k); fill(Q(-8, 0, [-11, -12, -5, -17], [0, -13, 5, -17], [11, -12, 8, 0]), '#e9d5ae', { sh: 2 }); L(-5, -15, 5, -15, '#b3563c', 1.8); });
  }));
}
function smithyArt(map) { // an open forge under a heavy roof: the fire is the sign
  const p = palOf(map), slate = map === 'town' ? '#5d6b8c' : map === 'bell' ? '#54497f' : '#3f6476', c = p.deep;
  return spr('tw/smithy' + map, () => sprite(186, 166, 92, 160, () => {
    fill(R(26, -146, 30, 92), c, { sh: 4, in: () => blocks(26, -146, 30, 92, c, 6, 8, 13) }); fill(R(21, -152, 40, 8, 2), lt(c, .2), { hi: 1.4 }); fill(R(27, -156, 28, 5), '#33283f');
    fill(R(-66, -66, 132, 66, 1), c, { sh: 3, in: () => blocks(-66, -66, 132, 66, c, 9, 9, 18) });
    for (const x of [-63, 63]) fill(R(x - 5, -67, 10, 67, 1), lt(c, .16), { sh: 1.6, in: () => blocks(x - 5, -67, 10, 67, lt(c, .16), 1, 11, 20) });
    // the hearth
    const mouth = U(E(-16, -34, 29, 24), R(-45, -34, 58, 34));
    fill(U(E(-16, -34, 34, 29), R(-50, -34, 68, 34)), lt(c, .3), { sh: 1.5, in: () => { for (let i = 0; i <= 12; i++) { const a = Math.PI * (1 + i / 12); L(-16 + 26 * Math.cos(a), -34 + 22 * Math.sin(a), -16 + 36 * Math.cos(a), -34 + 31 * Math.sin(a), dk(c, .2), 1); } } });
    fill(mouth, '#2a1728', { sh: 0, in: () => {
      flat(E(-16, 0, 33, 33), '#6b2130'); flat(E(-16, 4, 27, 27), '#c8452f'); flat(E(-16, 6, 20, 20), '#ff9438'); flat(E(-16, 8, 12, 14), '#ffe18a');
      for (let i = 0; i < 9; i++) fill(P([-46 + i * 7, 0, -44 + i * 7, -6 - hash(i) * 5, -39 + i * 7, -7, -36 + i * 7, 0]), ['#3a2233', '#f0622f', '#4c2a3a'][i % 3], { sh: 0 });
    } });
    fill(R(-54, -65, 76, 6, 1), p.beam, { hi: 1.2 });
    door(43, 22, 40, p, '#7c4b32');
    // roof of slate with a torn edge of light
    fill(P([-86, -62, -66, -110, 62, -110, 84, -62]), slate, { sh: 4, hi: 1.6, in: () => { tiles(-90, 90, -108, -60, slate); flat(P([-86, -62, -66, -110, -52, -110, -70, -62]), lt(slate, .16)); } });
    fill(R(-69, -114, 134, 7, 2), dk(slate, .2), { hi: 1.4 }); fill(R(-88, -64, 174, 5, 2), p.beam, { hi: 1.2 });
    for (const x of [-69, 65]) fill(E(x, -111, 4.6), GOLD, { hi: 1.2 });
    // tools under the eaves
    for (const [x, k] of [[26, 0], [60, 1]]) at(x, -50, .1, () => { fill(R(-1, 0, 2.4, 17), '#b9783c'); if (k) fill(P([-5, 0, 5, 0, 6, -5, -6, -5]), '#c6d3e8', { hi: 1 }); else fill(R(-5, -6, 11, 7, 1), '#8fa0bf', { hi: 1 }); });
    // the hanging anvil
    L(-64, -58, -84, -58, '#33283f', 2.4); for (const x of [-82, -70]) L(x, -58, x, -50, '#33283f', 1);
    fill(R(-89, -50, 26, 19, 3), '#f0c672', { sh: 2, hi: 1 }); flat(P([-86, -45, -67, -45, -70, -41, -74, -40, -73, -36, -82, -36, -80, -40, -84, -41]), '#3b3555');
    fill(R(-64, -17, 16, 17, 3), '#7c4b32', { sh: 2, in: () => { for (const y of [-14, -5]) flat(R(-66, y, 20, 2.4), '#8c93ad'); } }); flat(E(-56, -17, 7, 2), '#7fd3ee');
  }));
}
function bankArt(map) { // columns, a pediment and the round door everybody trusts
  const p = palOf(map), c = map === 'town' ? '#f1e7cf' : map === 'bell' ? '#cdb3cf' : '#c8b7ab', roof = map === 'coast' ? p.roof : map === 'bell' ? '#3d7f88' : '#2f8580';
  return spr('tw/bank' + map, () => sprite(190, 184, 95, 178, () => {
    fill(R(-19, -150, 38, 30, 1), c, { sh: 3 }); for (const x of [-11, 0, 11]) fill(U(E(x, -138, 3.6), R(x - 3.6, -138, 7.2, 14)), p.beam, { sh: 0 });
    fill(Q(-23, -149, [-21, -166, 0, -169], [21, -166, 23, -149], [0, -145, -23, -149]), roof, { sh: 3, hi: 1.6, in: () => { for (const x of [-12, 0, 12]) C(x * .2, -170, x, -160, x * 1.6, -146, dk(roof, .3), 1.2); } });
    L(0, -168, 0, -175, GOLD, 2); fill(E(0, -174, 2.8), GOLD, { hi: 1 });
    fill(R(-72, -92, 144, 80, 1), c, { sh: 3, in: () => blocks(-72, -92, 144, 80, c, 12, 10, 21) });
    // the vault door
    fill(U(E(0, -50, 31), R(-31, -50, 62, 38)), dk(c, .34)); fill(E(0, -45, 27), '#8a4f36', { hi: 2, sh: 2 }); fill(E(0, -45, 23), '#cf8a3f', { hi: 2, sh: 2 });
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; fill(E(25 * Math.cos(a), -45 + 25 * Math.sin(a), 1.7), GOLD, { sh: 0 }); }
    fill(E(0, -45, 18), '#8592b5', { hi: 2, sh: 3, in: () => { flat(E(-6, -52, 11, 7), '#aab7d4'); C(-16, -39, 0, -28, 16, -39, '#5a6588', 2); } });
    for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + .4; L(-13 * Math.cos(a), -45 - 13 * Math.sin(a), 13 * Math.cos(a), -45 + 13 * Math.sin(a), '#4a3049', 4.6); L(-13 * Math.cos(a), -45 - 13 * Math.sin(a), 13 * Math.cos(a), -45 + 13 * Math.sin(a), GOLD, 2.4); }
    fill(E(0, -45, 4.8), GOLD, { hi: 1.4 }); flat(E(-1.4, -46.4, 1.6), '#fffbe0');
    // columns with fluting and scrolls
    for (const x of [-64, -40, 40, 64]) {
      fill(R(x - 7, -84, 14, 72, 1), lt(c, .4), { sh: 3, in: () => { for (const u of [-3, 1]) L(x + u, -84, x + u, -12, dk(c, .16), 1.2); } });
      fill(R(x - 10, -90, 20, 7, 2), GOLD, { hi: 1.2, sh: 1.4 }); fill(R(x - 10, -17, 20, 6, 1), lt(c, .2), { sh: 1.4 });
    }
    for (const x of [-52, 52]) { fill(R(x - 4.6, -72, 9.2, 28, 2), p.beam); fill(R(x - 3, -70, 6, 24, 1), p.lit, { sh: 0, in: () => { for (const y of [-64, -56, -50]) L(x - 4, y, x + 4, y, p.beam, 1.2); } }); }
    // entablature and pediment
    fill(R(-82, -100, 164, 11, 1), lt(c, .3), { sh: 2, hi: 1 }); fill(R(-24, -99, 48, 12, 2), '#1d5b66', { hi: 1 }); btxt('BANK', -11, -90, '#fff1b2');
    fill(P([-88, -99, 0, -132, 88, -99]), roof, { sh: 2, hi: 1.6 }); fill(P([-66, -102, 0, -126, 66, -102]), lt(c, .3), { sh: 2 });
    fill(E(0, -110, 9), '#b26a2d', { hi: 1 }); fill(E(0, -110, 7), GOLD, { hi: 1.6 }); flat(P([0, -115.4, 3.4, -110, 0, -104.6, -3.4, -110]), '#fff7cf');
    for (const s of [-1, 1]) { C(s * 12, -107, s * 24, -115, s * 40, -105, '#d49b4d', 2.4); fill(E(s * 84, -101, 3.6), GOLD, { hi: 1 }); }
    fill(R(-80, -12, 160, 6, 1), lt(c, .12), { sh: 1.5, hi: 1 }); fill(R(-88, -6, 176, 6, 1), c, { sh: 1.5, hi: 1 });
  }));
}
function hallArt(map) { // the pavilion of the Lucky Bell. The wheel over its door is hubArt, so it can turn
  const p = palOf(map), a = map === 'bell' ? '#7b3fa4' : '#d93f4c', b = map === 'bell' ? '#ffdca8' : '#fff3d8', gold = '#ffc24a';
  return spr('tw/hall' + map, () => sprite(204, 180, 102, 174, () => {
    fill(R(-76, -78, 152, 72), dk(a, .3), { sh: 0, in: () => {
      for (let i = 0; i < 12; i++) { const x = -76 + i * 12.7; flat(Q(x, -78, [x + 9, -40, x + 1, 0], [x + 8, 0], [x + 13, -40, x + 8, -78]), i & 1 ? dk(a, .1) : a); }
    } });
    for (const s of [-1, 1]) { fill(Q(s * 72, -76, [s * 70, -42, s * 40, -34], [s * 56, -26, s * 62, -6], [s * 76, -6], [s * 78, -40, s * 72, -76]), b, { sh: 2, in: () => C(s * 70, -70, s * 66, -38, s * 48, -32, dk(b, .16), 2) }); fill(R(s * 55 - 4, -31, 8, 5, 2), gold, { hi: 1 }); }
    // the way in
    fill(U(E(0, -42, 25), R(-25, -42, 50, 38)), gold, { hi: 1.6, sh: 1.6 }); fill(U(E(0, -42, 20), R(-20, -42, 40, 38)), '#2b1638', { sh: 0, in: () => { flat(E(0, -2, 22, 18), '#7a2c52'); flat(E(0, 0, 15, 11), '#ffb24d'); for (const s of [-1, 1]) flat(Q(s * 22, -64, [s * 17, -30, s * 11, -24], [s * 20, -12, s * 22, 0]), dk(a, .12)); } });
    for (const x of [-72, 72]) { fill(R(x - 5, -82, 10, 78, 2), gold, { sh: 2.4, hi: 1.4, in: () => { for (let y = -80; y < 0; y += 12) L(x - 6, y + 8, x + 6, y, '#c5722a', 3); } }); fill(E(x, -8, 7, 4), '#8a4b34', { hi: 1 }); }
    // the big top
    const N = 10, peak = -158, rim = -80, top = [];
    for (let i = 0; i < N; i++) { const u = i / N * 2 - 1, v = (i + 1) / N * 2 - 1; top.push([u, v]); }
    fill(Q(-90, rim, [-34, -106, 0, peak], [34, -106, 90, rim], [0, rim + 12, -90, rim]), b, { sh: 3, in: () => { for (const [i, [u, v]] of top.entries()) if (i & 1) flat(Q(0, peak, [u * 34, -106, u * 92, rim + 8], [v * 92, rim + 8], [v * 34, -106, 0, peak]), a); C(-60, -88, -20, -110, -3, -150, '#ffffff', 2); } });
    for (const [i, [u, v]] of top.entries()) { const x = (u + v) / 2 * 88, y = rim + 5 * (1 - ((u + v) / 2) ** 2); fill(U(R(x - 8.8, y - 3, 17.6, 8), E(x, y + 5, 8.8, 7)), i & 1 ? b : a, { sh: 1.6 }); fill(E(x, y + 12.4, 2), gold, { sh: 0 }); }
    C(-90, rim - 2, 0, rim + 9, 90, rim - 2, '#8a4b34', 5); C(-90, rim - 3, 0, rim + 8, 90, rim - 3, gold, 2.6);
    fill(P([0, -172, 3.4, -164, 11, -162, 4, -158, 6, -150, 0, -155, -6, -150, -4, -158, -11, -162, -3.4, -164]), gold, { hi: 1.4 });
    fill(R(-86, -6, 172, 6, 2), '#9a5a3c', { hi: 1.4, sh: 1.4 });
  }));
}
function hubArt() { // the turning sign: eight wedges around a small bell
  return spr('tw/hub', () => sprite(64, 64, 32, 32, () => {
    fill(E(0, 0, 29), '#8a3b3a', { hi: 2 }); fill(E(0, 0, 26.6), GOLD, { hi: 2 });
    const cols = ['#e5484d', '#fff3d8', '#2aa39a', '#ffcf51']; const disc = E(0, 0, 23);
    fill(disc, '#fff3d8', { sh: 0, in: () => { for (let i = 0; i < 8; i++) at(0, 0, i * Math.PI / 4, () => { flat(P([0, 0, -10, -25, 10, -25]), cols[i % 4]); L(0, 0, -10, -25, '#5d2b3d', 1.2); flat(E(0, -16.6, 2.2), i % 4 === 1 ? '#e5484d' : '#fffbe8'); }); } });
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; flat(E(25 * Math.cos(a), 25 * Math.sin(a), 1.2), '#fff7cf'); }
    fill(E(0, 0, 8.4), '#8a3b3a', { hi: 1 }); fill(Q(-5, 3.4, [-3, 1, -3.4, -1.6], [-3, -5.6, 0, -5.6], [3, -5.6, 3.4, -1.6], [3, 1, 5, 3.4], [0, 5, -5, 3.4]), GOLD, { hi: 1 }); fill(E(0, 4.8, 1.5), '#ff9024', { sh: 0 });
  }));
}
function gateArt(map) { // the gate at the edge of town; the portal stands under it
  const p = palOf(map);
  return spr('tw/gate' + map, () => sprite(118, 136, 59, 130, () => {
    for (const s of [-1, 1]) {
      const x = s * 40; fill(R(x - 9, -92, 18, 92, 1), p.stone, { sh: 3, in: () => blocks(x - 9, -92, 18, 92, p.stone, s + 4, 9, 13) });
      fill(R(x - 13, -8, 26, 8, 2), lt(p.stone, .16), { sh: 1.6 }); fill(R(x - 12, -98, 24, 8, 2), lt(p.stone, .2), { hi: 1.2 });
      fill(P([x - 10, -98, x, -112, x + 10, -98]), p.roof, { sh: 2, hi: 1 }); fill(E(x, -113, 2.8), GOLD, { hi: 1 });
      fill(P([x - 6, -84, x + 6, -84, x + 6, -48, x, -54, x - 6, -48]), p.cloth, { sh: 2 }); fill(E(x, -70, 3.8), GOLD, { hi: 1 });
    }
    fill(Q(-46, -92, [0, -126, 46, -92], [46, -82], [0, -114, -46, -82]), p.beam, { sh: 2, hi: 1.6 });
    fill(E(0, -110, 13), p.beam, { hi: 1.2 }); fill(E(0, -110, 10.4), GOLD, { hi: 1.6 });
    if (map === 'bell') { fill(Q(-6, -105, [-3.6, -109, -4, -112], [-3, -117, 0, -117], [3, -117, 4, -112], [3.6, -109, 6, -105], [0, -103, -6, -105]), '#c8632c', { hi: 1 }); flat(E(0, -103, 1.7), '#8a3a24'); }
    else { fill(Q(0, -103, [-9, -107, -4, -118], [7, -116, 5, -107], [3, -103, 0, -103]), '#5fae4a', { hi: 1 }); L(0, -103, 1, -114, '#dff6a0', 1); }
  }));
}

// ---------- props ----------
const PROP = {
  bench(p) { for (const x of [-14, 14]) fill(R(x - 2, -10, 4, 10), '#3f4259', { hi: .8 }); fill(R(-20, -12, 40, 4, 1), '#c58645', { hi: 1 }); fill(R(-20, -23, 40, 4, 1), '#c58645', { hi: 1 }); for (const x of [-15, 15]) fill(R(x - 1.4, -24, 3, 14), '#3f4259'); },
  crates(p) {
    const box = (x, y, s, c) => fill(R(x, y - s, s, s, 1), c, { sh: 2, in: () => { L(x, y - s, x + s, y, dk(c, .3), 2); flat(R(x, y - s, s, 2.6), lt(c, .25)); flat(R(x, y - 2.6, s, 2.6), dk(c, .25)); } });
    box(-20, 0, 17, '#b9783c'); box(-1, 0, 15, '#a9683a'); box(-13, -17, 14, '#cf9350');
    fill(Q(16, 0, [14, -10, 17, -17], [27, -17], [30, -10, 28, 0]), '#8a5230', { sh: 2, in: () => { for (const y of [-14, -5]) flat(R(13, y, 20, 2), '#8c93ad'); } }); flat(E(22, -17, 5, 1.6), '#5a3524');
    for (const [x, c] of [[-10, '#f0555f'], [-5, '#ffb13d'], [-7.4, '#ff7a55']]) fill(E(x, -33 + (x === -7.4 ? -3 : 0), 3), c, { hi: .8 });
  },
  planter(p) {
    fill(R(-18, -10, 36, 10, 2), p.stone, { sh: 2, hi: 1 }); fill(R(-20, -12, 40, 4, 1), lt(p.stone, .2), { hi: .8 });
    for (let i = 0; i < 8; i++) fill(E(-15 + i * 4.3, -15 - hash(i) * 4, 4.6, 4), i & 1 ? '#3f9a55' : '#62b84a', { sh: 1, ol: '#24503e' });
    for (let i = 0; i < 8; i++) { const x = -15 + i * 4.3, y = -18 - hash(i + 4) * 6; fill(E(x, y, 2.5), ['#ff7fa8', '#fff4ad', '#ff6a5c', '#b99bff'][i % 4], { sh: 0, ol: '#7c3552' }); flat(E(x, y, .9), '#fffbe0'); }
  },
  cart(p) { // a flower cart
    L(22, -13, 42, -20, '#8a5230', 3); fill(R(-26, -20, 50, 10, 1), '#b9783c', { sh: 2, in: () => { for (let x = -20; x < 24; x += 9) L(x, -20, x, -10, '#8a5230', 1); } });
    for (const x of [-24, 22]) L(x, -20, x, -48, '#7a3840', 2.6);
    const sc0 = []; for (let k = 0; k < 6; k++) sc0.push(E(-25 + k * 9.6, -44, 5)); fill(U(P([-26, -56, 24, -56, 29, -44, -31, -44]), ...sc0), p.cloth2, { sh: 2, in: () => { for (let k = 0; k < 6; k += 2) flat(P([-27 + k * 8.6, -57, -18 + k * 8.6, -57, -20 + k * 10, -36, -30 + k * 10, -36]), p.cloth); } });
    for (let i = 0; i < 9; i++) { fill(E(-21 + i * 5.2, -23 - hash(i) * 3, 4, 3.4), '#4ea653', { sh: 0, ol: '#24503e' }); fill(E(-21 + i * 5.2, -27 - hash(i + 3) * 4, 3), ['#ff7fa8', '#ffd161', '#ff6a5c', '#ffffff', '#b99bff'][i % 5], { sh: 0, ol: '#7c3552' }); }
    for (const x of [-14, 14]) { fill(E(x, -8, 8), '#7a3840'); fill(SUB(E(x, -8, 8), E(x, -8, 5.4)), '#c58645'); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; L(x - 6 * Math.cos(a), -8 - 6 * Math.sin(a), x + 6 * Math.cos(a), -8 + 6 * Math.sin(a), '#e3ab62', 1.2); } fill(E(x, -8, 2), GOLD); }
  },
  board(p) { // the notice board
    for (const x of [-19, 19]) fill(R(x - 2, -40, 4, 40), p.beam, { hi: .8 }); fill(R(-22, -42, 44, 27, 1), '#c99257', { sh: 2 }); fill(P([-27, -41, 0, -52, 27, -41, 27, -38, -27, -38]), p.roof, { hi: 1 });
    for (const [x, y, w, h, c] of [[-19, -36, 11, 13, CREAM], [-6, -37, 13, 10, '#ffe0d8'], [9, -36, 10, 14, CREAM], [-5, -25, 11, 8, '#d9efff']]) { fill(R(x, y, w, h), c, { sh: .8 }); for (let j = 3; j < h - 2; j += 2.6) L(x + 2, y + j, x + w - 2, y + j, '#a98a78', .8); flat(E(x + w / 2, y + 1, 1), '#e5484d'); }
  },
  fountain(p) { // three bowls; towns.js draws the moving water
    fill(Q(-46, -13, [-48, 0, -38, 0], [38, 0], [48, 0, 46, -13]), p.stone, { sh: 3, in: () => blocks(-48, -13, 96, 13, p.stone, 3, 7, 14) }); fill(E(0, -13, 46, 7), lt(p.stone, .24), { hi: 1 }); fill(E(0, -13, 41, 5), '#49b8dc', { sh: 0, in: () => flat(E(-8, -14, 28, 2.4), '#a6ecf7') });
    fill(Q(-7, -13, [-4, -26, -6, -38], [6, -38], [4, -26, 7, -13]), p.stone, { sh: 2, hi: 1 });
    fill(Q(-23, -42, [-18, -31, 0, -31], [18, -31, 23, -42]), lt(p.stone, .12), { sh: 2, hi: 1 }); fill(E(0, -42, 23, 4), lt(p.stone, .3)); fill(E(0, -42, 19, 2.6), '#6fd0ea', { sh: 0 });
    fill(R(-3, -58, 6, 16, 1), p.stone, { sh: 1.4 }); fill(Q(-11, -60, [-8, -53, 0, -53], [8, -53, 11, -60]), lt(p.stone, .12), { sh: 1.4 }); fill(E(0, -60, 11, 2.4), '#8fe0f2', { sh: 0 });
    fill(Q(-4.6, -61, [-2.6, -64, -3, -67], [-2, -71, 0, -71], [2, -71, 3, -67], [2.6, -64, 4.6, -61], [0, -59.6, -4.6, -61]), GOLD, { hi: 1 });
  },
};
const propArt = (map, kind) => spr(`tw/${kind}${map}`, () => sprite(100, 80, 50, 76, () => PROP[kind](palOf(map))));
const buildArt = (map, kind, v) => kind === 'tall' ? tallArt(map, v) : { bakery: bakeryArt, smithy: smithyArt, bank: bankArt, hall: hallArt, arch: gateArt }[kind](map);
const spanOf = w => { const art = wpx(w), n = Math.max(1, Math.round(art / 112)); return [n, Math.round(art / n)]; };
function prepare(map, houseArt, signArt) { // everything one town shows, for the worker
  const q = PLAN[map]; if (!q) return;
  for (const [, , w, kind] of q.under) if (kind === 'pile') pileArt(); else if (kind === 'wall') { for (let v = 0; v < 4; v++) wallArt(map, v); quoinArt(map); } else { pierArt(map); archArt(map, spanOf(w)[1]); }
  for (const [kind, , , v] of q.build) if (kind === 'house') houseArt(v); else { buildArt(map, kind, v); if (kind === 'hall') hubArt(); }
  for (const [kind] of q.props) propArt(map, kind);
  for (const [s] of q.signs) signArt(s);
}
return { PLAN, SIZE, TH, wallArt, quoinArt, pierArt, archArt, pileArt, hubArt, propArt, buildArt, spanOf, prepare };
}
const towns = makeTowns(kit, GROUND);

// ---------- drawing ----------
function drawStreets() { // the town behind its ledges, from the farthest layer to the nearest
  const id = G.mapId, q = towns.PLAN[id], night = id !== 'town';
  const near = (x, half) => x + half > G.cam - 20 && x - half < G.cam + W + 20, top = CAMY - 20, low = CAMY + LH + 20;
  for (const [x, y, w, kind] of q.under) {
    if (!near(x + w / 2, w / 2)) continue;
    const x0 = X(x), y0 = Y(y) + 6, wide = wpx(w), tiers = Math.ceil((GY - y0) / towns.TH);
    if (kind === 'arcade') {
      const [n, span] = towns.spanOf(w), s = towns.archArt(id, span), pier = towns.pierArt(id);
      for (let i = 0; i <= n; i++) { // the piers stand just inside the ends
        const px = x0 + clamp(i * span, 8, wide - 8);
        if (px > -14 && px < LW + 14) for (let j = 0; j < tiers; j++) { const py = y0 + j * towns.TH; if (py < low && py + towns.TH > top) blit(pier, px, py); }
      }
      for (let i = 0; i < n; i++) if (x0 + i * span < LW && x0 + (i + 1) * span > 0) for (let j = 0; j < tiers - 1; j += 3) blit(s, x0 + i * span, y0 + j * towns.TH);
    } else {
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, wide, GY - y0 + 4); ctx.clip();
      const step = kind === 'pile' ? 72 : 64;
      for (let i = Math.max(0, Math.floor(-x0 / step)); i * step < wide && x0 + i * step < LW; i++) for (let j = 0; j < tiers; j++) {
        const v = [0, 2, 1, 0, 3, 1, 2][(i + j * 3) % 7];
        blit(kind === 'pile' ? towns.pileArt() : towns.wallArt(id, v === 3 && j < tiers - 1 ? 0 : v), x0 + i * step, y0 + j * towns.TH);
      }
      ctx.restore();
      if (kind === 'wall') for (const e of [x0 + 5, x0 + wide - 5]) for (let j = 0; j < tiers; j++) blit(towns.quoinArt(id), e, y0 + j * towns.TH);
    }
  }
  for (const [x0, y0, x1, y1, sag] of q.cord) if (near((x0 + x1) / 2, (x1 - x0) / 2 + 20)) {
    const n = Math.max(6, Math.round((x1 - x0) / 34)), at = f => [X(x0 + (x1 - x0) * f), Y(y0 + (y1 - y0) * f) + Math.sin(f * Math.PI) * sag];
    for (let i = 1; i <= n; i++) {
      const [ax, ay] = at((i - 1) / n), [x, y] = at(i / n); pline(ax, ay, x, y, night ? '#502a4b' : '#77383d');
      if (i === n) continue;
      if (night) { panel(x - 4, y + 2, 8, 11, i % 2 ? '#fc7953' : '#ffbe5c', '#793443', '#ffdf76'); rect(x - 1.5, y + 4, 3, 7, '#fff29c'); glow(() => halo(x, y + 7, 18, '255,145,75', .44)); continue; }
      const wave = Math.sin(G.t * 2.3 + i) * 2;
      ctx.beginPath(); ctx.moveTo(x - 6, y - 1); ctx.lineTo(x + 6, y + 1); ctx.lineTo(x + wave, y + 13); ctx.closePath();
      ctx.fillStyle = ['#f16162', '#ffcf51', '#178f92', '#fff4cf'][i % 4]; ctx.fill(); ctx.lineWidth = .7; ctx.strokeStyle = '#783c4a'; ctx.stroke();
    }
  }
  for (const [kind, x, y, v] of q.build) {
    const size = towns.SIZE[kind]; if (!near(x, size[0] * 1.5 + 20)) continue;
    const bx = X(x), by = Y(y) + 1;
    const smoke = (dx, dy, n = 4, hot) => { for (let i = 0; i < n; i++) { const k = (G.t * .24 + x * .01 + i / n) % 1; ctx.globalAlpha = .6 * (1 - k); ctx.fillStyle = hot ? '#d9cfe0' : '#fffdf0'; ctx.beginPath(); ctx.arc(bx + dx + k * k * 25 + 3 * Math.sin(8 * k), by + dy - k * 48, 2.5 + 8 * k, 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = 1; };
    if (kind === 'house') { smoke(27, -126); blit(houseArt(v), bx, by); if (night) glow(() => { for (const s of [-1, 1]) halo(bx + s * 29, by - 50, 20, '255,196,96', .3); }); continue; }
    if (kind === 'tall') smoke(23, -170);
    if (kind === 'bakery') smoke(36, -132);
    if (kind === 'smithy') smoke(41, -158, 6, true);
    blit(towns.buildArt(id, kind, v), bx, by);
    if (kind === 'smithy') glow(() => { const f = .5 + .12 * Math.sin(G.t * 9) + .06 * Math.sin(G.t * 23); halo(bx - 16, by - 18, 58, '255,130,48', f); for (let i = 0; i < 7; i++) { const k = (G.t * .7 + i / 7) % 1; rect(bx - 34 + i * 6 + Math.sin(G.t * 3 + i) * 3, by - 8 - k * 34, 1.5, 1.5, `rgba(255,214,120,${1 - k})`); } });
    if (kind === 'bank') glow(() => halo(bx - 7, by - 53, 26, '255,236,180', .2 + .08 * Math.sin(G.t * 1.6)));
    if (kind === 'hall') {
      ctx.save(); ctx.translate(bx, by - 104); ctx.rotate(G.t * .5); ctx.imageSmoothingEnabled = true; blit(towns.hubArt(), 0, 0); ctx.restore();
      ctx.beginPath(); ctx.moveTo(bx - 5, by - 139); ctx.lineTo(bx + 5, by - 139); ctx.lineTo(bx, by - 127); ctx.closePath(); finishShape('#ffe27a', INK, 1.4);
      for (let i = 0; i < 18; i++) { // the running lights on the rim
        const u = i / 17 * 2 - 1, on = (i + Math.floor(G.t * 7)) % 3 === 0, x = bx + u * 86, y = by - 79 + 5.5 * (1 - u * u);
        rect(x - 1.5, y - 1.5, 3, 3, on ? '#fffbe0' : '#e08b3a'); if (on) glow(() => halo(x, y, 9, '255,214,120', .7));
      }
      glow(() => halo(bx, by - 30, 46, '255,170,80', .34)); ptxt('Lucky Bell', bx, by - 66, '#ffe9a6', .5);
    }
    if (night && kind !== 'arch') glow(() => halo(bx, by - 60, 46, '255,190,96', .16));
  }
  for (const [kind, x, y] of q.props) if (near(x, 70)) {
    const px = X(x), py = Y(y) + 1; blit(towns.propArt(id, kind), px, py);
    if (kind === 'fountain') {
      for (let i = 0; i < 26; i++) { // two falls of water, thrown from each bowl into the next
        const s = i & 1 ? 1 : -1, small = i % 4 > 1, k = (G.t * 1.15 + hash(i)) % 1, r0 = small ? 9 : 20, r1 = small ? 15 : 36, y0 = small ? -60 : -42, y1 = small ? -42 : -14;
        rect(px + s * (r0 + (r1 - r0) * k), py + y0 + (y1 - y0) * k * k, 1.5, 3, i % 3 ? '#d9fbff' : '#8fe3f5');
      }
      for (let i = 0; i < 3; i++) { const k = (G.t * .5 + i / 3) % 1; ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#d9fbff'; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(px, py - 13, 12 + 26 * k, 1 + 3.4 * k, 0, 0, Math.PI * 2); ctx.stroke(); } ctx.globalAlpha = 1;
    }
  }
  for (const [s, x, y] of q.signs) if (near(x, 70)) blit(signArt(s), X(x), Y(y) + 1);
  for (const [x, y] of q.lamps) if (near(x, 60)) { glow(() => halo(X(x), Y(y) - 70, night ? 36 : 30, night ? '255,194,95' : '255,220,140', night ? .56 : .4)); blit(lampArt(), X(x), Y(y) + 1); }
}

function drawWheel(w, turn, now, done) { // the wheel in the menu: 160x166 art pixels, four real pixels each
  const n = w.prizes.length, tau = Math.PI * 2, wedge = tau / n, R = 70, cols = { none: ['#322a4e', '#2a2444'], coins: ['#f3b64a', '#ffd272'], item: ['#2a9d98', '#38b6a6'] };
  ctx.setTransform(4, 0, 0, 4, 0, 0); ctx.clearRect(0, 0, 160, 166); ctx.imageSmoothingEnabled = true;
  ctx.save(); ctx.translate(80, 88);
  const disc = (r, c) => { ctx.beginPath(); ctx.arc(0, 0, r, 0, tau); ctx.fillStyle = c; ctx.fill(); };
  disc(78, INK); disc(76.5, '#8a3b3a'); disc(74, '#f2c94c'); disc(71.4, '#8a3b3a');
  ctx.save(); ctx.rotate(turn);
  for (const [i, q] of w.prizes.entries()) {
    const hit = done && w.prizes[i] === SPIN.won && Math.abs(((i * wedge + turn) % tau + tau + Math.PI) % tau - Math.PI) < wedge / 2;
    ctx.save(); ctx.rotate(i * wedge);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, -Math.PI / 2 - wedge / 2, -Math.PI / 2 + wedge / 2); ctx.closePath();
    ctx.fillStyle = !q ? cols.none[i & 1] : i === 0 ? '#e2455c' : q[0] === 'coins' ? cols.coins[i & 1] : cols.item[i & 1]; ctx.fill();
    if (hit) { ctx.fillStyle = `rgba(255,255,230,${.35 + .25 * Math.sin(now / 110)})`; ctx.fill(); }
    ctx.lineWidth = .9; ctx.strokeStyle = INK; ctx.stroke();
    if (q) {
      const s = q[0] === 'coins' ? coinArt(0) : Object.hasOwn(ITEMS, q[0]) ? itemArt(q[0]) : iconArt({ crystals: 'crystal', horns: 'horn', scrap: 'scrap' }[q[0]]), k = q[0] === 'coins' ? 1 : .72;
      ctx.save(); ctx.translate(0, -59); ctx.scale(k, k); ctx.drawImage(s.cv, -s.w / 2, -s.h / 2, s.w, s.h); ctx.restore();
      ctx.save(); ctx.translate(0, -49); ctx.rotate(Math.PI / 2); ptxt(q[0] === 'coins' ? q[1] : '×' + q[1], 0, 4, q[0] === 'coins' ? '#5a2a1c' : '#fffbe8', 0, null); ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
  for (let i = 0; i < 20; i++) { // bulbs on the still rim
    const a = (i + .5) * tau / 20, on = SPIN.run ? (i + Math.floor(now / 70)) % 4 === 0 : done && SPIN.won ? Math.floor(now / 160 + i) % 2 === 0 : (i + Math.floor(now / 420)) % 4 === 0;
    const x = Math.cos(a) * 73.6, y = Math.sin(a) * 73.6; ctx.beginPath(); ctx.arc(x, y, 2, 0, tau); ctx.fillStyle = on ? '#fffbe0' : '#d97a35'; ctx.fill(); ctx.lineWidth = .6; ctx.strokeStyle = '#7c3552'; ctx.stroke();
    if (on) glow(() => halo(x, y, 8, '255,214,120', .75));
  }
  ctx.save(); ctx.scale(.56, .56); blit(towns.hubArt(), 0, 0); ctx.restore(); ctx.restore();
  ctx.save(); ctx.translate(80, 6); ctx.rotate(-.34 * Math.max(0, 1 - (now - (SPIN.tick || 0)) / 90)); // the pointer flicks at each wedge
  ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.lineTo(0, 17); ctx.closePath(); finishShape('#ffe27a', INK, 1.6); ctx.restore();
}
