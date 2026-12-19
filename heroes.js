'use strict';
// All poses share the same parts. Art coordinates are relative to the feet, facing right.
function makeHeroes(kit) {
const { at, sc, E, R, Q, P, ARC, DZ, SUB, fill, mix, lt, dk, sprite, spr } = kit;
const ink = '#301e39', gold = '#ffbf42', cream = '#fff3a2', white = '#fffdf6';
const flat = { ol: false, sh: 0 };
let far = false; // the far wing is painted in a cool shadow
const tone = c => far ? mix(c,'#2b2556',0.17) : c;
const paint = (shape, color) => fill(shape, tone(color), flat);
const outline = (shape, color, inside, line = ink) => fill(shape, tone(color), { ol: tone(line), sh: 0, in: inside });
const L = (x0, y0, x1, y1, color, w) => kit.L(x0,y0,x1,y1,tone(color),w);
const C = (x0, y0, cx, cy, x1, y1, color, w) => kit.C(x0,y0,cx,cy,x1,y1,tone(color),w);
const LOOK = {
  knight: { hair: '#f59332', shade: '#b34a26', light: '#ffca50', shine: '#fff396', iris: '#218cec', coat: '#f6f0d8', sash: '#e93542', deep: '#98233b', boots: '#79413a' },
  ranger: { hair: '#cd5431', shade: '#812743', light: '#ff8b39', shine: '#ffd776', iris: '#14b38a', coat: '#4fc572', sash: '#238862', deep: '#135267', boots: '#794330' },
  mage: { hair: '#caa4f8', shade: '#8150b7', light: '#f1ceff', shine: '#fff5ff', iris: '#a259ed', coat: '#7958d6', sash: '#5933a4', deep: '#362463', boots: '#56348a' },
};
const ADVANCED = {
  knight: { coat: '#fff9e4', sash: '#2874ed', deep: '#303391' },
  ranger: { coat: '#69e2bd', sash: '#139598', deep: '#193861' },
  mage: { coat: '#fff2fd', hair: '#ffd2ee', shade: '#c178be', light: '#fff2fa', sash: '#3d469f', deep: '#22215e' },
};
const BLADES = ['#d8eafa', '#f6daaa', '#a4cbfe', '#77edff', '#ffd26b', '#be96ff'];
const ARMOR = [
  { plate: '#ceddf5', edge: '#7388b0', trim: '#ffbf42' }, // cloth with a single clasp
  { plate: '#bb5738', edge: '#753649', trim: '#ffc35e' },
  { cape: '#3266b1', plate: '#7e99b9', edge: '#354572', trim: '#c5edfe' },
  { cape: '#347ed8', plate: '#c5edff', edge: '#4a69ac', trim: '#3789e9' },
  { cape: '#ed4840', plate: '#ffcf54', edge: '#a3532e', trim: '#fff6bc' },
  { cape: '#5344be', plate: '#5854bc', edge: '#282b66', trim: '#64fcff' },
  { cape: '#17878f', plate: '#dbfff3', edge: '#17879b', trim: '#fee692' },
  { cape: '#cf253e', plate: '#ff733d', edge: '#852043', trim: '#ffe29a' },
  { cape: '#361565', plate: '#8648cd', edge: '#311451', trim: '#ffb66c' },
  // Named dungeon, boss, chest and masterwork armor palettes (indices 9..16).
  { cape: '#1e5e78', plate: '#7fe3ff', edge: '#264663', trim: '#ffd984', gem: '#7fe3ff' }, // 9: Veinwarden / Driftwater
  { cape: '#176e82', plate: '#5adde2', edge: '#1a4966', trim: '#fff0a8', gem: '#66f7ec' }, // 10: Tidecaller / Windrunner / Galefall
  { cape: '#8f2438', plate: '#47283c', edge: '#261428', trim: '#ff9a4d', gem: '#ff6e38' }, // 11: Kilnheart / Hearthguard / Wickfire
  { cape: '#2a468c', plate: '#b5e6ff', edge: '#2b3e75', trim: '#e8fbff', gem: '#78d8ff' }, // 12: Coldcast / Winterking
  { cape: '#7d342b', plate: '#f0b848', edge: '#633728', trim: '#fff5b8', gem: '#7ef5ff' }, // 13: Bellsmith Brass (Craft-Only Set)
  { cape: '#2d4d66', plate: '#8fa2b8', edge: '#324259', trim: '#7fe3ff', gem: '#6cf2ff' }, // 14: Quakebound Bulwark (Golem Boss)
  { cape: '#4a2678', plate: '#6e52c9', edge: '#23194a', trim: '#ffe68c', gem: '#ffe16b' }, // 15: Starfall Aegis / Smuggler Velvet
  { cape: '#2a407a', plate: '#d4f2ff', edge: '#334d8a', trim: '#ffd666', gem: '#94f2ff' }, // 16: Glacierguard / Roostwarden
  { cape: '#341e54', plate: '#2d5c38', edge: '#1e342b', trim: '#7ef248', gem: '#b86eff' }, // 17: Venomweave (Poison Pilot Set)
  { cape: '#5c3424', plate: '#8f6548', edge: '#40261d', trim: '#d99246', gem: '#ffcf70' }, // 18: Terraplate (Earth Armor)
  { cape: '#a86b24', plate: '#fff3d4', edge: '#8a5926', trim: '#ffe87a', gem: '#fffbe0' }, // 19: Sunwarden (Holy Mantle)
  // Night Market looks (indices 20..43). Their wings and crowns are in OUTFITS.
  { cape: '#d9588f', plate: '#ffd9e6', edge: '#a83a6c', trim: '#9be36a', gem: '#ff7fb0' }, // 20: Petalcrown
  { cape: '#8a4a24', plate: '#e39a45', edge: '#6b3420', trim: '#ffe08a', gem: '#e8552f' }, // 21: Autumn Stag
  { cape: '#b5302f', plate: '#fff0d8', edge: '#9c3a34', trim: '#ff6a55', gem: '#8fe06a' }, // 22: Toadstool
  { cape: '#3f8f7a', plate: '#d8ffd8', edge: '#3a7a6a', trim: '#ffe48f', gem: '#b9a0ff' }, // 23: Lunar Moth
  { cape: '#2a2140', plate: '#4b3b68', edge: '#1f1733', trim: '#ffcf4d', gem: '#7dff8a' }, // 24: Midnight Cat
  { cape: '#24337a', plate: '#4f69c9', edge: '#1d2558', trim: '#ffe28a', gem: '#a8e4ff' }, // 25: Stargazer
  { cape: '#39407f', plate: '#f0e6c8', edge: '#4a4f88', trim: '#ffd23f', gem: '#8fe9ff' }, // 26: Stormram
  { cape: '#7a1f3c', plate: '#d8434a', edge: '#5c1834', trim: '#ffb84d', gem: '#ffd75e' }, // 27: Drakeheart
  { cape: '#6b4a34', plate: '#d9a05a', edge: '#5e3a2c', trim: '#ffe6a0', gem: '#63e6e0' }, // 28: Clockwork
  { cape: '#5877a8', plate: '#eef6ff', edge: '#5a78a8', trim: '#a8d8ff', gem: '#62c8ff' }, // 29: Snow Wolf
  { cape: '#2f62b8', plate: '#c9f0ff', edge: '#3a68b0', trim: '#ffffff', gem: '#5adcff' }, // 30: Winter Crown
  { cape: '#e0728f', plate: '#fff6f2', edge: '#b8647c', trim: '#ffb3c7', gem: '#ff6f96' }, // 31: Snowbunny
  { cape: '#d8b04a', plate: '#fffdf0', edge: '#b08a3a', trim: '#ffe28a', gem: '#9fe8ff' }, // 32: Seraph
  { cape: '#231b38', plate: '#43385f', edge: '#19122b', trim: '#b58cff', gem: '#ff5c7a' }, // 33: Ravenlord
  { cape: '#c7341f', plate: '#ff9a3d', edge: '#8c2326', trim: '#fff0a0', gem: '#ffdf57' }, // 34: Phoenix
  { cape: '#5a3a1c', plate: '#ffd23f', edge: '#4a2c22', trim: '#fff4b0', gem: '#ff9a2e' }, // 35: Honeybee
  { cape: '#b0222f', plate: '#f2483f', edge: '#7c1a2c', trim: '#ffd76a', gem: '#ffcf4d' }, // 36: Lantern Fair
  { cape: '#e8622e', plate: '#fff4e6', edge: '#c24a2c', trim: '#ff8a4a', gem: '#4ad8e0' }, // 37: Koi Dancer
  { cape: '#3b1f57', plate: '#5f9e3a', edge: '#2c2148', trim: '#b8ff4a', gem: '#d05cff' }, // 38: Venomfang
  { cape: '#2b2d3f', plate: '#ece2c6', edge: '#4a4658', trim: '#c9b88f', gem: '#63f0e0' }, // 39: Bonewalker
  { cape: '#5c1226', plate: '#3a3444', edge: '#1a141f', trim: '#e2334a', gem: '#ff4d5e' }, // 40: Fallen Angel
  { cape: '#7a5cf0', plate: '#ffffff', edge: '#8a7fd0', trim: '#ffd84f', gem: '#ff7ac0' }, // 41: Rainbow
  { cape: '#2b2f86', plate: '#dfe9ff', edge: '#2a2a6e', trim: '#6fe6ff', gem: '#b98cff' }, // 42: Thunderborn
  { cape: '#0f5a86', plate: '#63d4d8', edge: '#12486e', trim: '#ffe29a', gem: '#ff8f7a' }, // 43: Triton
];
const CLOTH = {
  knight: ARMOR[0],
  ranger: { plate: '#74c546', edge: '#318354', trim: '#fff099' },
  mage: { plate: '#bc97fd', edge: '#613ab5', trim: '#ffdf78' },
};
function jewel(x, y, r, color = '#19dce5') {
  paint(E(x, y, r + 0.7), '#7a3629');
  paint(E(x, y, r + 0.3), gold);
  paint(E(x, y, r), dk(color, 0.5));
  paint(E(x, y + 0.23 * r, r * 0.78, r * 0.67), color);
  paint(E(x - r * 0.3, y - r * 0.4, r * 0.37), white);
}
function star(x, y, r, col) {
  paint(P([x, y-r, x+r*0.22, y-r*0.22, x+r*0.8, y, x+r*0.22, y+r*0.22,
    x, y+r, x-r*0.22, y+r*0.22, x-r*0.8, y, x-r*0.22, y-r*0.22]), col);
}
function face(K, expression) {
  const skin = '#ffe3bd';
  outline(Q(-10,-31, [-8,-41,5,-39], [13,-39,12.6,-27], [13.1,-20,4,-19.7], [-7,-19.5,-10,-27]), skin, () => {
    paint(Q(-10,-32, [2,-27,13,-31], [15,-40], [-9,-40]), '#f4af8e');
    paint(Q(-11,-29, [-5,-19,10,-21], [9,-18], [-10,-18]), '#f9b496');
    for (const x of [-3.5, 11.7]) {
      paint(E(x,-23.4,2.2,1.15), '#ff9886');
      for (const dx of [-0.6, 0.4]) L(x+dx,-23.7,x+dx-0.35,-23.1,'#f5666e',0.3);
    }
  });
  outline(E(-8.1,-26,2.8,3.1), skin, () => C(-9.4,-26,-8.5,-28.4,-7.2,-25,'#c97366',0.8), '#723031');
  for (const [x, scale] of [[0.1,1], [9,0.79]]) at(x, -27, 0, () => {
    const side = x < 4 ? 1 : -1;
    sc(scale, 1);
    if (expression === 1) { C(-2.35,0,0,1.8,2.35,0,ink,0.92); return; }
    if (expression === 2) {
      L(-2 * side,-1.6,1.5 * side,0.2,ink,1);
      L(1.5 * side,0.2,-2 * side,1.8,ink,1); return;
    }
    paint(E(0,0,2.9,3.72), white);
    paint(E(0.34,-0.2,2.39,3.63), '#271936');
    paint(E(0.38,0.24,2.06,2.95), dk(K.iris,0.25));
    paint(E(0.45,1.52,1.85,1.51), K.iris);
    paint(E(0.48,-0.67,1.41,2.32), '#231833');
    C(-0.64,2,0.45,2.98,1.58,2.05,lt(K.iris,0.5),0.55);
    paint(Q(-3.4,-2.6, [-1.4,-4.95,1.36,-3.66], [2.65,-3.15,2.7,-1.25], [1,-3.6,-2.36,-1.93]), ink);
    paint(E(-0.61,-1.76,1.02,1.13),white); paint(E(1.53,0.63,0.45),white);
    const tilt = expression === 3 ? 1.36 : K.cls === 'knight' ? 0.57 : -0.15;
    C(-2.25*side,-4.74-tilt,0,-5.76,2.16*side,-4.88+tilt,'#773331',0.81);
  });
  if (expression >= 2) {
    paint(E(5,-22.25,1.55,1.5), '#852740'); paint(E(5,-21.57,1.11,0.7), '#ff7977');
  } else C(3.3,-22.87,4.95,-21.37,6.34,-23,'#a23e3e',0.63);
}

// The head is in three-quarter view. Keep the eyes clear even during the downswing.
function knightHair(K, wave, back) {
  const tip = wave * 0.21;
  const crown = Q(-12,-25, [-14,-27,-13,-31], [-17,-30], [-14,-33,-13,-37],
    [-17,-37], [-13,-41,-9,-42], [-11,-44,-12,-46], [-6,-45,-4,-45],
    [-5,-48,-8,-50+tip], [-1,-50,2,-46], [4,-49,10,-49-tip], [7,-47,6,-44],
    [13,-43,14,-38], [16,-36,16,-31], [13,-32,11,-35], [11,-33,12,-30.5],
    [7,-31,5,-36], [5,-32,3,-29.6], [2,-33,0,-35], [-1,-31,-5,-29],
    [-4.3,-31.6,-5,-33.5], [-6,-31,-6.4,-24], [-9,-26,-9,-29], [-10,-26]);
  outline(crown, K.hair, () => {
    paint(Q(-17,-44, [-7,-34,-4,-44], [-3,-38,-10,-36], [-4,-35,-1,-39],
      [-1,-34,-6,-29], [-4,-21], [-16,-21]), K.shade);
    paint(Q(-3,-49, [0,-43,4,-45], [6,-48,11,-49], [6,-43], [12,-41,15,-35],
      [10,-40,5,-39], [6,-37,8,-35], [3,-36,2,-41], [0,-38,-5,-37],
      [-2,-40,-2,-42], [-6,-39,-12,-42], [-8,-41,-5,-44]), K.light);
    paint(Q(0,-35, [2,-36,2,-39], [3,-34,5,-33], [6,-30], [7,-35], [10,-32,15,-33],
      [12,-37,11,-40], [19,-34], [14,-27], [-1,-27]), K.shade);
    paint(Q(-10,-34, [-6,-35,-5,-38], [-4,-34,-10,-30]), K.hair);
    paint(Q(-11,-39, [-6,-41,-4,-40], [-6,-39,-8,-38]), K.shine);
    paint(Q(-2,-41, [1,-43,3,-42], [1,-41,0,-40]), K.shine);
    paint(E(5.6,-41.3,1.22,0.71), K.shine); paint(E(8,-40.4,0.55), white);
    C(-7,-46,-2,-45,-1,-43.4,K.shade,0.55);
    C(3,-45,5,-46,7,-46.7,K.shine,0.58);
  }, '#572435');
  if (back) return;
  paint(Q(-14,-33, [-10,-33,-6,-36], [-6,-34], [-10,-30,-13,-30]), K.sash);
  // A gold leaf clasp becomes a pair of ivory wings on advancement.
  const wing = K.adv ? white : gold;
  outline(Q(-10,-29, [-15,-30,-17,-37], [-12,-36,-9,-31],
    [-10,-33,-9,-35], [-6,-32,-8,-28]), wing, () => {
    C(-16,-36,-14,-32,-9,-30,K.adv ? '#8acbfc' : '#e17a29',1);
    C(-15,-35.6,-11,-34,-10,-31,white,0.6);
  }, '#683333');
  if (K.adv) outline(Q(-11,-30, [-17,-30,-19,-33], [-14,-33,-10,-31]), white, null, '#735039');
  jewel(-9.1,-29.3,1.75);
}
function hairBack(K, wave) {
  if (K.cls === 'knight') {
    outline(Q(-12,-32, [0,-41,10,-33], [10,-24,5,-21], [-3,-21,-8,-18.5], [-8,-20,-8,-22],
      [-11,-20,-14,-21], [-12,-23,-12,-25], [-15,-24,-16,-26], [-13,-28,-12,-32]), K.shade, () => {
      paint(Q(-15,-28, [-13,-24,-9,-27], [-12,-25,-13,-21], [-8,-22,-7,-26], [-7,-19], [-15,-19]),K.hair);
    });
  } else if (K.cls === 'ranger') {
    at(-10,-32,0.1 * wave, () => {
      outline(Q(0,0, [-10,-3,-11,7], [-12,13,-15,13], [-11,15,-8,13], [-9,16,-13,17],
        [-1,18,0,6]), K.shade, () => {
        paint(Q(-1,1, [-11,-1,-10,10], [-9,6,-6,6], [-8,11,-12,13], [-4,12,-1,1]), K.hair);
        C(-9,6,-8,2,-5,2,K.light,1.5);
      });
    });
  } else {
    const tip = -13 - wave;
    outline(Q(-12,-35, [11,-37], [13,-13], [9,-16], [2,-10,-7,-12],
      [tip,-10,tip-3,-15], [tip,-14,tip,-19]), K.shade, () => {
      paint(Q(-12,-32, [-6,-30], [-7,-20,tip+4,-15], [tip,-14,tip-1,-13]), K.hair);
      C(-10,-24,-11,-17,tip,-16,K.light,0.85);
    });
  }
}
function fringe(K) {
  const long = K.cls === 'mage' ? -19 : -23;
  outline(Q(-13,-38, [0,-45,12,-39], [15,-35,13,-29], [10,-30,8,-35],
    [7,-32,4,-31], [5,-34,4,-36], [2,-32,-3,-31], [-2,-33,-2,-35],
    [-5,-33,-5,-28], [-5,long,-9,long+1], [-8,-25,-10,-28], [-12,-26,-13,-23], [-15,-32,-13,-38]),
  K.hair, () => {
    paint(Q(-16,-34, [0,-40,14,-36], [13,-41], [-15,-42]), K.shade);
    paint(Q(-9,-23, [-12,-31,-8,-35], [-9,-31,-7,-27], [-7,-33,-4,-35],
      [-6,-30,-6,-24], [-9,-20]), K.light);
    paint(Q(-5,-33, [-1,-38,2,-36], [-1,-33,-5,-33]), K.light);
    paint(E(7,-35,1.7,0.6), K.shine); paint(E(-10.7,-32,1.38,0.7), K.shine);
  }, dk(K.shade,0.5));
}
function rangerCap(K, wave) {
  outline(Q(-15,-35, [-16,-39,-10,-43], [-4,-49,4,-44], [9,-43,11,-39],
    [14,-38,17,-38], [14,-34,6,-35], [-2,-38,-13,-33]), K.sash, () => {
    paint(Q(-14,-39, [-5,-48,3,-44], [6,-42], [-2,-45,-11,-38]), lt(K.sash,0.36));
    paint(Q(-12,-34, [-8,-40,12,-40], [19,-39], [9,-33]), K.deep);
    C(-11,-35,-3,-41,13,-39,K.adv ? '#b0ffff' : gold,1.28);
    C(0,-37,8,-36,16,-38,lt(K.sash,0.45),0.7);
  });
  at(-9,-37,-wave * 0.03, () => {
    outline(Q(0,0, [-1,-9,-12,-14], [-12,-10,-10,-7], [-7,-6], [-10,-6], [-7,-1,0,0]), '#ff962d', () => {
      paint(Q(0,0, [-6,-9,-13,-14], [-4,-16,0,-1]), cream);
      C(-10,-12,-4,-6,0,0,'#bf512b',0.6);
      C(-9,-9,-9,-3,-3,-2,gold,1.35);
    }, '#623138');
    if (K.adv) outline(Q(-1,-1, [-10,0,-14,-7], [-6,-7,-1,-1]), '#9ffeff');
    jewel(0,0,1.98, '#ff4e39');
  });
}
function mageHat(K, wave) {
  const tip = -13 - wave*0.36;
  outline(Q(-13,-35, [-10,-40,-7,-48], [-7,-51,tip,-52], [tip+4,-57,-1,-54],
    [6,-51,12,-37]), K.sash, () => {
    paint(Q(-14,-37, [-4,-47,-6,-52], [0,-50,3,-40], [4,-45,3,-48], [15,-34]), K.deep);
    paint(Q(-13,-53, [-4,-57,1,-49], [-6,-53,-9,-51]), lt(K.sash,0.35));
    C(-10,-40,1,-45,10,-40,gold,2.3);
    C(-10,-41,1,-46,10,-41,cream,0.63);
    star(-1,-47.8,2.5,cream); star(3.8,-45.7,0.95,white);
  });
  outline(Q(-18,-35, [-9,-42,8,-40], [17,-40,19,-35.8], [12,-38,1,-35.6],
    [-19,-29,-18,-35]), K.sash, () => {
    paint(Q(-19,-34, [-3,-40,21,-37], [15,-31], [-16,-30]), K.deep);
    C(-19,-34,-1,-42,19,-37,K.adv ? '#abf6ff' : gold,1.25);
    C(-12,-36,-7,-40,7,-39.6,lt(K.sash,0.52),0.7);
  });
  const moon = SUB(E(-10,-38,4.25),E(-8.25,-39.6,3.7));
  outline(moon,gold,() => C(-13.4,-40,-15,-35,-9,-34.5,cream,1.1),'#683341');
  star(-8.8,-38.6,2.42,cream);
  jewel(-11.8,-34.8,1.41);
  if (K.adv) for (const x of [5,10,15]) star(x,-38,1.4,white);
}
function head(K, expression, wave, back = false) {
  if (!back) face(K,expression);
  else outline(E(0,-30,12,10),K.hair);
  if (K.cls === 'knight') knightHair(K,wave,back);
  else {
    if (!back) fringe(K);
    if (K.adv === 'assassin') hood();
    else if (K.cls === 'ranger') rangerCap(K,wave);
    else mageHat(K,wave);
  }
  if (back) {
    outline(Q(-12,-35, [1,-40,12,-35], [13,-23,10,-21], [9,-25], [6,-19,2,-20],
      [4,-22], [-2,-18,-5,-20], [-9,-19,-12,-24]), K.hair, () => {
      paint(Q(-14,-28, [-9,-23,-5,-25], [-2,-27], [-3,-24], [5,-25,9,-31], [8,-27], [13,-33], [11,-19], [-11,-17]), K.shade);
      C(-10,-31,-5,-28,4,-31,K.light,1.52); C(6,-31,8,-31,9,-32,K.light,1.32);
    },dk(K.shade,0.48));
    if (K.cls !== 'knight') hairBack(K,wave);
  }
}

// Cloth and leather stay close to the shoulder. Higher tiers add larger overlapping plates.
function shoulder(A, t) {
  if (!t && A === CLOTH.mage) {
    outline(Q(-4,1, [-3,-4,1,-3], [2,1,4,3], [-2,5,-4,1]), A.plate,
      () => C(-4,0,-1,3,4,1,A.edge,1.6));
    star(-1,-0.5,1.7,cream);
    return;
  }
  if (!t && A === CLOTH.ranger) {
    outline(Q(-5,3, [-5,-4,3,-3], [3,3,-5,3]), A.plate,
      () => C(-4,2,-3,-1,2,-2,A.trim,0.9));
    return;
  }
  const w = [3.7,4,4.5,5.4,6.3,6.15][Math.min(5,t)];
  outline(Q(3.3,1, [2,-4.6,-1,-3.5], [-w,-2,-w,1.7], [-w+1,3.9,2,3.3]), A.plate, () => {
    paint(Q(-w,-2, [-w+1,1,3,-1], [5,5], [-w,4]), A.edge);
    paint(E(-1.3,-1.76,1.95,0.78),white);
    C(-w,1.05,-3,2.9,3,1.5,A.trim,1.02);
  });
  if (t === 1) for (const x of [-2.5,0]) paint(E(x,0.8,0.55),gold);
  if (t === 2) for (const x of [-3.2,-1.4,0.4]) C(x,0,x+0.9,1.5,x+1.8,0,A.trim,0.62);
  if (t >= 3) {
    outline(Q(1,0, [-1,-3,-w-0.9,t === 3 ? -1 : -4.4], [-w+1,2,0,2]), A.plate, () => {
      C(-w,-2,-4,1,0,1,A.trim,0.88);
    },A.edge);
    if (t > 3) {
      outline(Q(0,-1, [-4,-2,-w,-6.2], [-1,-5,1,0]), A.trim, null, A.edge);
      jewel(0,0,1.35,A.gem || (t === 4 ? '#f84240' : '#44edff'));
    }
  }
}
function torso(K, back = false) {
  const { armor: t, A } = K, robe = K.cls === 'mage', hem = robe ? -3.7 : -7.2;
  outline(Q(-6,-20, [6,-20], [5,-12,robe ? 10 : 8,hem-1], [3,hem+1,-9,hem], [-5,-12,-6,-20]), t ? A.plate : K.coat, () => {
    paint(P([-8,-20,2,-13,-1,-4,-10,-1]), K.deep);
    C(-10,hem-1.9,0,hem,10,hem-2.55,A.trim,1.24);
    if (robe) {
      paint(P([-2,-12,3,-12,6,-2,-3,-2]),t ? A.edge : K.sash);
      star(1.4,-6,2.35,cream);
    }
    if (t) {
      paint(Q(-7,-19, [7,-19], [7,-11], [2,-9], [-7,-12]),A.plate);
      paint(P([-7,-18,1,-13,7,-16,7,-11,1,-10,-7,-12]),A.edge);
      if (t === 2) for (let i = -4; i < 5; i += 2) C(i,-15,i+0.9,-13,i+2,-15,A.trim,0.6);
      if (t >= 3) {
        paint(P([-6,-17,2,-14,7,-17,2,-12]),A.trim);
        L(2,-17,2,-12,white,0.7);
      }
    }
    if (!t || t === 1) { L(-5,-18,4,-11,'#784036',2.65); L(-4,-18,5,-11,'#d47c43',1.1); }
    C(-7,-11,0,-9,7,-11,'#47203a',2.85);
    C(-7,-11.4,0,-10,7,-11.4,'#995333',1.05);
    if (!back) {
      paint(R(0.6,-11.55,3.5,3,0.5),gold); paint(R(1.5,-10.75,1.9,1.4),ink);
    }
  });
  outline(Q(-7,-21, [6,-21], [7,-18], [3,-14,-6,-17]), K.sash, () => {
    C(-5,-18,0,-15.6,7,-18.6,K.deep,1.4);
    C(-6,-19,1,-17,5,-19,lt(K.sash,0.34),0.82);
  });
  if (!back) jewel(1.8,-17.2,1.45, K.A.gem || (K.cls === 'ranger' || t === 4 ? '#ff6747' : '#2ceaf1'));
}
function cape(K, wave, flying) {
  const t = Math.min(5, K.armor);
  const x = -17 - t * 1.25 - Math.max(0,wave) * 1.6;
  const y = -5 - (flying ? 5 : 0) - Math.abs(wave)*1.32;
  const cloth = K.A.cape || K.sash;
  const color = K.adv ? mix(cloth,K.sash,0.65) : cloth;
  if (t >= 3) {
    outline(Q(-6,-18, [x+8,y-12,x-2,y-9], [x+4,y-3,-6,-13]),K.A.edge, () => {
      C(x-2,y-9,x+7,y-7,-6,-15,K.A.trim,1.5);
    });
  }
  outline(Q(-3,-20, [-12,-21,x+6,y-7], [x+3,y-4,x-1,y-5], [x,y-1,x+4,y],
    [x+1,y+2], [-10,y+4,-4,-9]), color, () => {
    paint(Q(-6,-17, [x+4,y+1,x-4,y-2], [x,y+7], [-5,-4]), dk(color,0.44));
    paint(Q(-6,-18, [-12,-16,x+2,y-5], [x+7,y-4,-6,-18]),lt(color,0.38));
    C(x+1,y+0.4,-9,y+3,-5,-13,t >= 2 ? K.A.trim : '#ff995b',1);
    if (K.adv || t >= 4) star(x+7,y-2,2,K.A.trim);
  });
}
function leg(x, angle, lift, K, far) {
  // Pivot at the hip, then raise the boot enough that its corner clears the ground.
  const corner = angle < 0 ? 5.25 : 2.65;
  const rise = Math.max(0, 7.5 * (Math.cos(angle) - 1) + corner * Math.abs(Math.sin(angle)));
  at(x,-8-lift-rise,-angle,() => {
    const shade = c => far ? dk(c,0.31) : c, t = K.armor;
    outline(R(-2.55,-1,5.1,6.4,1.7), shade('#42406a'));
    outline(Q(-2.7,2.5, [2.5,2.5], [2.6,4.6], [5.3,4.5,5.25,7.5], [-2.55,7.5]), shade(t >= 3 ? K.A.edge : K.boots), () => {
      paint(R(-3,6.45,9,1.35), '#39213c');
      paint(R(-3,3,6,1.5), shade(t > 1 ? K.A.plate : '#c8723d'));
      paint(E(0.15,4,0.96), shade(K.A.trim));
      if (t > 1) paint(E(4.2,6.1,2.6,1.44), shade(K.A.plate));
      paint(E(3.5,5.55,1.08,0.5),shade(t > 1 ? white : '#f6be74'));
    });
  });
}
function arm(K, x, angle, held) {
  const archer = held && K.cls === 'ranger';
  at(x + (archer ? 1.3 : 0),archer ? -17 : -16,-angle,() => {
    outline(R(-2.44,-1,4.88,7.35,1.4),K.deep,() => {
      paint(R(-3,2,6,2.9),K.armor ? K.A.plate : K.coat);
      paint(R(-3,4,6,1),K.A.trim);
    });
    if (held) at(0,7.65,angle,held);
    outline(E(0,7.4,2.8,2.7),K.armor >= 3 ? K.A.edge : '#683440',() => {
      paint(E(-0.5,6.5,2.3,1.6), K.armor >= 3 ? K.A.plate : '#b86640');
      paint(E(-0.8,5.98,1.1,0.53), K.armor >= 3 ? white : '#f9b363');
    });
  });
}
function armorIcon(t) {
  const A = ARMOR[t];
  return spr('armor'+t, () => sprite(22,22,11,18,() => {
    outline(Q(-6,-13, [6,-13], [5,-6,6,-1], [0,0,-6,-1]), t ? A.plate : '#f7ecce', () => {
      paint(P([-6,-11,0,-8,6,-11,6,-7,0,-5,-6,-7]),A.edge);
      paint(R(-6,-4,12,1.9),'#633142'); paint(R(-1.5,-4.2,3,2.4),gold);
      if (t > 1) star(0,-8,3.2,A.trim);
    });
    for (const s of [-1,1]) at(4.25*s,-11.7,0,() => { sc(-s*0.73,0.86); shoulder(A,t); });
    outline(E(0,-13.6,3.6,1.5),A.edge,null,A.trim);
  }));
}
function sword(tint, angle, adv) {
  at(0,0,angle, () => {
    outline(R(-1.15,-3.4,2.3,8.6,0.8),'#5c2842');
    outline(E(0,5.2,1.8),gold);
    outline(P([-2.7,-4,-3,-21,0,-27,3,-21,2.7,-4]), tint, () => {
      paint(P([0,-27,3.2,-19,3,-4,0,-4]),mix(tint,'#4a539e',0.62));
      paint(P([-3,-21,0,-27,-1.4,-20,-1.4,-4,-3,-4]),white);
      paint(P([-3,-14,3,-20,3,-17,-3,-11]), '#ffffff');
      L(0,-8,0,-20,'#fffbdc',0.55);
      paint(P([0,-6,-1.45,-8,0,-12,1.45,-8]),adv ? '#008cc7' : '#466bba');
      star(0,-8,1.56,'#a7ffff');
    });
    outline(Q(-6.3,-7.6, [-3,-4.9,0,-5.25], [3,-4.9,6.3,-7.6], [5.5,-2.8,0,-2.6],
      [-5.5,-2.8,-6.3,-7.6]), gold, () => {
      C(-5.9,-6,0,-2,5.9,-6,cream,1.15);
    });
    jewel(0,-4.6,2);
  });
}
function bow(tint, angle, pull, arrow) {
  at(0,0,angle, () => {
    sc(1,0.91);
    L(-4,-12,-4-pull,0,white,0.5); L(-4-pull,0,-4,12,white,0.5);
    for (const s of [1,-1]) at(0,0,0,() => {
      sc(1,s);
      outline(Q(-1,0, [0,-6,-4,-12], [4,-10,2,-5], [1,-2,1,0]), mix('#ab5224',tint,0.25),() => {
        C(1,-1,2,-7,-4,-12,gold,1);
        paint(P([-3,-12,3,-10,2,-7]),tint);
      });
      jewel(-3.75,-11.8,1);
    });
    if (arrow) {
      L(-5-pull,0,13-pull,0,'#482133',1.65); L(-5-pull,0,13-pull,0,cream,0.79);
      outline(P([10-pull,-2.5,15-pull,0,10-pull,2.5]),tint);
    }
  });
}
function staff(tint, angle, flare) {
  at(0,0,angle, () => {
    outline(R(-1.18,-25,2.36,34.2,0.8),'#864040', () => {
      L(-0.62,9,-0.62,-25,'#f18a48',0.68);
      for (const y of [7,-5,-21]) paint(R(-2,y,4,1.45),gold);
    });
    if (flare) {
      paint(DZ(E(0,-30,7+flare*2),0.58),'#f8cdff');
      for (const x of [-1,1]) star(x*(7+flare),-30+x*3,3+flare,white);
    }
    outline(SUB(E(0,-30,6.44), E(1,-32,5.9)),gold, () => {
      C(-6,-32,-7,-25,2,-25,cream,1.11);
    });
    outline(E(0.75,-31.8,4.3),mix('#0cc3ff',tint,0.15), () => {
      paint(E(1,-30.2,4.5,3.8),'#2671d0');
      paint(E(1,-29.1,3.9,1.4),'#64ffff');
      star(-0.55,-33,2.5,white); paint(E(2,-31,0.6),white);
    });
    jewel(0,-24.2,1.59,'#ff5eaf');
  });
}
const lerpA = (a, t) => { const i = Math.max(0, Math.min(a.length - 2, Math.floor(t))); return a[i] + (a[i + 1] - a[i]) * (t - i); }; // a value along a list of key poses

const SWING_F = 6, RUN_F = 8, IDLE_F = 8; // frames in an attack, a run cycle and an idle breath

// Equipment and mount for advanced paths
function guard() {
  at(-10,-12,0.17,()=>{
    outline(Q(0,-11,[-5,-7,-10,-7],[-10,6,0,12],[10,6,10,-7],[5,-7,0,-11]),gold,()=> {
      paint(Q(0,-9,[-4,-6,-8,-6],[-8,5,0,10],[8,5,8,-6],[4,-6,0,-9]),'#2c53ae');
      paint(P([0,-8,7.7,-5,6,2,0,9]),'#193478');
      C(-8,-7,-7,6,0,10,cream,1);
      paint(P([0,-7,1.4,-2,7,-1,1.45,0,0,8,-1.4,0,-7,-1,-1.2,-2]),cream);
      jewel(0,-1,2.1);
      for(const x of [-6.4,6.4]) paint(E(x,-4.3,0.7),white);
    });
  });
}
// A forward-facing kite shield. The crest changes with the path, the gold rim marks the blocking side.
function kiteShield(K) {
  const lord = K.adv === 'lord', paladin = K.adv === 'paladin';
  const enamel = lord ? '#c43349' : paladin ? '#2857cb' : '#177b99';
  outline(Q(0,-16, [5,-12,10,-12], [11,7,0,16], [-11,7,-10,-12], [-5,-12,0,-16]),gold,()=>{
    paint(P([-11,-12,0,-16,11,-12,10,-9,0,-12,-10,-9]),cream);
    paint(Q(0,-13,[4,-10,8,-10],[8,5,0,13],[-8,5,-8,-10],[-4,-10,0,-13]),enamel);
    paint(Q(0,-13,[-4,-10,-8,-10],[-8,5,0,13]),dk(enamel,.46));
    C(9,-10,9,4,0,14,cream,1);
    for (const side of [-1,1]) at(0,0,0,()=>{
      sc(side,1);
      paint(P([0,-2,7,-7,6,-2,1,2]),cream);
      paint(P([1,2,6,0,2,5]),gold);
      paint(E(7.6,-10.7,.9),white);
    });
    paint(P([0,-10,2.2,-3,0,10,-2.2,-3]),gold);
    if (lord) paint(P([-5,-10,-3,-8,0,-11,3,-8,5,-10,4,-6,-4,-6]),cream);
    if (paladin) star(0,-8,4,white);
    jewel(0,-1,2.65,lord?'#ff6046':paladin?'#69ffff':'#8fffc9');
  });
}
function lance(angle, tint) {
 at(0,0,angle,()=>{
   const bevel = tint ? mix('#e98a35', tint, 0.48) : '#e98a35';
   const banner = tint ? mix('#d62e40', tint, 0.38) : '#d62e40';
   const gem = tint || '#ed3558';
   outline(R(-1.22,-31,2.44,41,0.8),'#af4734',()=>{ L(-0.55,-24,-0.55,9,'#ffbd70',0.62); for(const y of [-25,-10,-6,6,8])paint(R(-2,y,5,1.7),gold);});
   outline(Q(-1,-27,[-10,-26,-9,-19],[-7,-21,-5,-20],[-4,-24,0,-22]),banner,()=>C(-8,-20,-6,-26,0,-25,lt(banner,0.35),0.84));
   outline(P([0,-47,4.35,-31,2,-26,-2,-26,-4.35,-31]),cream,()=>{
     paint(P([0,-46,4,-31,1,-27,0,-26]),bevel);
     paint(P([0,-44,-0.9,-31,-3.8,-31]),white);
   });
   outline(P([-5,-31,0,-28,5,-31,3,-26,0,-24,-3,-26]),gold);
   jewel(0,-28,1.8,gem); jewel(0,9,1.45,gem);
 });
}
function coronet(){
 outline(Q(-6,-43,[-9,-50],[-3,-47],[0,-53],[3,-47],[8,-50],[6,-43],[1,-40,-6,-43]),gold,()=>{
   paint(P([-6,-48,-2,-45,0,-50,2,-45,6,-48,5,-45,0,-43,-5,-45]),cream);
   C(-7,-44,0,-41,7,-44,'#c25631',1.2);
 });
 jewel(0,-44.4,1.82,'#f94857');
}
function gauntlet(x,y,d,tint) {
 at(x,y,d,()=>{
   const body = tint ? mix('#352265', tint, 0.25) : '#352265';
   const plate = tint ? mix('#8662dc', tint, 0.5) : '#8662dc';
   const claw = tint ? mix('#f995ff', tint, 0.45) : '#f995ff';
   outline(Q(-5,2,[-5,-5,2,-5],[6,-5,6,1],[5,6,-1,5]),body,()=>{
     paint(P([-5,1,-3,-4,2,-4,4,-1,1,2]),plate);
     for(const a of [0,2.5,5])L(a,-4,a+1.1,-1.6,claw,1.15);
     paint(R(-5,1,12,1.4),'#2d1d4d');
   });
   jewel(-2,0,1.6,tint || '#fa43e0');
 });
}
function hood() {
 outline(Q(-12,-24,[-17,-24,-18,-36],[-20,-48,-10,-48],[-5,-55,5,-48],[13,-46,15,-34],
   [9,-37,5,-37],[-5,-38,-8,-31],[-8,-26,-12,-24]),'#312554',()=>{
   paint(Q(-18,-39,[-10,-49,1,-49],[8,-46,13,-38],[-4,-47,-14,-34]),'#57458c');
   paint(Q(-15,-42,[-12,-49,-4,-48],[-8,-47,-15,-42]),'#a097ed');
   C(-12,-24,-7,-45,17,-34,'#c785ff',1.5);
   C(-15,-26,-6,-48,11,-39,'#8563c6',0.75);
 });
 outline(Q(-8,-24,[1,-20,12,-24],[9,-18,1,-19],[-6,-19,-8,-24]),'#392342',()=>{
   paint(P([-9,-24,2,-22,6,-23,3,-21,-9,-22]),'#773577');
 });
 jewel(-11,-32,1.85,'#fd59e4');
}
function tome(page = 0, tint){
 at(0,-6,-0.15,()=>{
   const cover = tint ? mix('#472375', tint, 0.32) : '#472375';
   const rune = tint ? mix('#e5a7ff', tint, 0.55) : '#e5a7ff';
   outline(Q(-8,-5,[-5,-6,0,-3],[4,-6,8,-5],[8,4],[4,3,0,6],[-5,3,-8,4]),cover,()=>{
     if (page) {
       const tip = 7*Math.cos(page), rise = 7*Math.sin(page);
       paint(Q(0,-3,[tip*.4,-5-rise,tip,-5-rise],[tip,1-rise],[0,3]),cream);
       C(0,-3,tip*.4,-5-rise,tip,-5-rise,rune,1);
     }
     C(-7,-4,0,-2,7,-4,cream,1.15);
     C(-7,3,-1,4,0,5,gold,1.3); C(0,5,1,4,7,3,gold,1.3);
     L(0,-3,0,6,gold,1); star(4,0,3,rune); L(-7,-1,-3,0,rune,1);
   });
 });
}
function spiritDeer(i) {
 return spr('mount'+i,()=>sprite(94,66,42,60,()=>{
   const stride=i===0?0:Math.sin((i-1)*Math.PI/4), rose='#d15b32', coat='#f6a452', bone='#fff1c9', dark='#653142';
   function hoof(x,a,far) {
     at(x,-15,-a,()=>{
       outline(Q(-3,-1,[3,-1],[1,10],[3,14],[-2,14]),far?'#96373c':coat,()=>{
         paint(R(-4,6,7,6),far?'#c95441':bone);
         paint(R(-4,11,8,5),dark); L(-2,9.5,1,9.5,gold,1.27);
       });
     });
   }
   hoof(-13,stride*0.94-0.22,true);hoof(9,-stride*0.83+0.2,true);
   outline(Q(-15,-20,[-27,-18,-33,-33],[-27,-28,-22,-31],[-13,-29,-15,-20]),rose,()=>{
     paint(Q(-33,-33,[-29,-24,-22,-25],[-26,-28,-22,-33]),bone);
   });
   outline(Q(-21,-22,[-18,-31,-4,-27],[6,-26,15,-37],[23,-35,19,-22],[14,-8,0,-11],[-13,-10,-20,-14],[-22,-18,-21,-22]),coat,()=>{
     paint(Q(-19,-15,[7,-12,16,-29],[18,-19],[8,-6,-18,-10]),bone);
     for(const [x,y] of [[-18,-21],[-15,-24],[-14,-19]])paint(E(x,y,1.12),bone);
   });
   hoof(-15,-stride*0.92+0.15,false);hoof(12,stride-0.24,false);
   outline(Q(-13,-27,[4,-24,11,-29],[7,-17],[-3,-13,-13,-16]),'#ac1f40',()=>{
     C(-13,-17,-7,-14,9,-18,gold,1.6);L(-5,-23,-6,-15,'#ff8258',2.1);
   });
   outline(Q(10,-27,[9,-32,15,-34],[27,-34,22,-23],[19,-15,14,-13],[14,-18],[10,-16],[12,-21],[7,-21]),bone,()=>{
     paint(P([8,-28,23,-27,20,-23,13,-21]),'#ffd477');
     C(9,-27,16,-21,24,-26,'#b62842',2.8);
   });
   jewel(17,-23.5,1.93,'#ff4a40');
   at(22,-33,0.035*stride,()=>{
     const antler=(x,y,s)=>at(x,y,0,()=>{
       sc(s,1);
       outline(Q(0,0,[-7,-8,-4,-16],[-3,-10,-1,-9],[2,-14],[1,-6],[5,-8],[2,-1]),gold,()=>{
         C(-4,-15,-3,-6,1,-2,cream,1.35);
       },'#753337');
     });
     antler(6,-5,-1);antler(0,-6,1);
     outline(Q(-4,-4,[-8,-12,-16,-10],[-13,0,-4,-1]),coat,()=>paint(Q(-6,-3,[-12,-9,-14,-9],[-12,-3,-6,-3]),'#eb6254'));
     outline(Q(-8,-2,[-6,-12,5,-9],[10,-8,11,-2],[17,3,13,7],[8,11,-2,7],[-9,6,-8,-2]),coat,()=>{
       paint(E(10,5,8,5.4),bone);
       paint(E(2,0,2.15,3.1),ink);paint(E(1.3,-1.2,0.89),white);
       paint(E(12,2,1.55,1.06),dark);
       paint(E(-1,3,2.2,0.8),'#fa7260');
       C(10,6,11,7,13,5.5,dark,0.62);
       C(-8,-7,-3,-5,-4,8,'#a2313c',1.5);
     });
     outline(Q(-6,-6,[0,-11,8,-10],[8,-6,6,-4],[5,-6],[3,-3,-2,-3],[0,-6],[-4,-4,-6,-6]),bone,null,'#8e412a');
     jewel(-5,-2,1.55);
   });
 }));
}

function outfit(cls, tier, adv, armor, wcol = '', skin = '') {
  return `hero/${cls}/${tier}${wcol ? '~' + wcol.slice(1) : ''}/${adv || 0}/${armor}${skin ? '@' + skin : ''}/`;
}
const PATH_COLORS = {
  lord: { sash: '#df293e', deep: '#7e183a' },
  assassin: { sash: '#9733a4', hair: '#b5a6ff', light: '#e4e2ff', shade: '#513e8b', shine: '#fff9ff', iris: '#e238b4', boots: '#453156' },
  warlock: { sash: '#362057', deep: '#180d39', hair: '#9b8df6', shade: '#533690', light: '#d6cbff', iris: '#f13cc8' },
};
// Distinct visual palettes for named dungeon companions, reusing the hero pipeline without extra sprite rigs.
const SKINS = {
  bryn:    { hair: '#dde7f7', shade: '#7b8eb0', light: '#ffffff', shine: '#ffffff', iris: '#30b8ff', coat: '#fff8df', sash: '#2d76e8', deep: '#1e3c78', boots: '#6d4b3b' },
  vespa:   { hair: '#d93d5a', shade: '#7d1b39', light: '#ff7d8c', shine: '#ffcfd8', iris: '#ffb53d', coat: '#3c2135', sash: '#d43343', deep: '#5e1429', boots: '#4d2432' },
  kestrel: { hair: '#45c79e', shade: '#1c6d63', light: '#96f7d6', shine: '#e2fff5', iris: '#ffd24a', coat: '#2b7c74', sash: '#1c6662', deep: '#123e4a', boots: '#574238' },
  sable:   { hair: '#f2e6ff', shade: '#8d7bb0', light: '#ffffff', shine: '#ffffff', iris: '#ff4a98', coat: '#32204a', sash: '#c42b78', deep: '#211338', boots: '#3a2248' },
  lyra:    { hair: '#ffbe70', shade: '#b5633c', light: '#ffe3a8', shine: '#fff9db', iris: '#2ee0d4', coat: '#e8f6ff', sash: '#3e84d6', deep: '#224478', boots: '#4b558a' },
  corvus:  { hair: '#4a4375', shade: '#241f45', light: '#877cc4', shine: '#cfc7ff', iris: '#e26eff', coat: '#2a1d4a', sash: '#6e2ea8', deep: '#170d33', boots: '#2f1c45' },
};
// The market pieces sit behind the shoulders and over the hair, leaving class equipment readable.
// K.head, K.wings and K.tail each name the look they come from, so a hero can mix them. 0 is none.
function breaker(a) { // a breaking wave with claws of foam; a moves the crest
  const lift = a ? 2.4*Math.sin(a) : 0, curl = a ? 2*Math.cos(a) : 0;
  outline(Q(0,7,[2,-14,14,-25],[24,-35+lift,36,-30+lift],[46+curl,-25+lift,43+curl,-13],[41,-19,36,-20],[29,-20,29,-12],[29,-4,38,0],[34,10,20,11],[8,12,0,7]),'#12688c',() => {
    paint(Q(1,6,[3,-13,15,-24],[24,-33,35,-29],[26,-28,23,-17],[20,-4,30,3],[20,9,1,6]),'#1f9fb0'); paint(Q(3,2,[6,-12,16,-22],[23,-29,31,-28],[20,-24,17,-13],[14,-1,20,5],[10,6,3,2]),'#4fe0d4'); paint(Q(6,-5,[10,-15,17,-21],[21,-25,26,-26],[16,-19,13,-10],[10,-3,6,-5]),'#c9fff4');
    for (const [p,b,c,d,e,g] of [[5,6,18,10,32,4],[9,3,19,7,33,1],[14,0,20,4,30,-1]]) C(p,b,c+2*Math.sin(a+b),d,e,g,'#8ff4ea',0.8);
    C(24,-13,25,-2,35,0.4,'#0d4f70',1.3);
  },'#0f4560');
  for (const [x,y,r] of [[15,-25,2.3],[19.6,-28.6,2.9],[25,-31.4,3.3],[31,-32,3.6],[37,-30.4,3.6],[41.6,-26,3.3],[43.6,-20,2.8],[43.4,-14,2.1]]) outline(E(x+curl*(x-14)/30,y+lift*(x-14)/26+0.7*Math.sin(a+x),r),'#e9fffb',() => { const u = x+curl*(x-14)/30, v = y+lift*(x-14)/26+0.7*Math.sin(a+x); C(u-r,v+r*0.5,u,v+r,u+r,v+r*0.4,'#8fdfe0',0.9); },'#0f4560');
  for (const [x,y,r] of [[18,-26,2],[25,-29.6,2.6],[31,-30,3],[37,-28.6,3],[41,-24.6,2.6]]) paint(E(x+curl*(x-14)/30,y+lift*(x-14)/26+0.7*Math.sin(a+x),r),white);
  for (const [x,y,turn] of [[40,-19,1.9],[36.4,-21,2.2],[32.6,-21.4,2]]) at(x+curl*0.8,y+lift*0.6,turn+0.12*Math.sin(a+x),() => outline(Q(-1.8,0,[0,-2.6,5,-0.4],[0,2,-1.8,0]),white,null,'#0f4560'));
  for (const [x,y,r] of [[35,-15,1.3],[33,-9,1],[40,-8,1.2],[29,-38,1.2],[46,-31,1]]) { paint(E(x,y,r+0.6),'#0f4560'); paint(E(x,y,r),'#d8fffb'); }
  outline(Q(-1,8,[2,2,9,4],[16,6,13,11],[4,14,-1,8]),'#e9fffb',() => C(0,9,6,12,12,10,'#8fdfe0',1.2),'#0f4560');
}
function wings(t, wave) {
  const flutter = Math.sin(wave * 0.85);
  if (OUTFITS[t]) return OUTFITS[t].back(flutter);
  if (t === 6) return both(flutter,() => breaker(0));
  both(flutter,() => {
    outline(Q(1,4,[11,-19,22,-21],[29,-23,35,-32],[33,-19,38,-9],[28,-13,27,-1],[17,-7,15,7],[8,2,1,4]),'#24175a',() => {
      paint(Q(1,5,[10,-17,35,-30],[30,-22,30,-9],[18,-9,14,5]),'#4d2fa3'); paint(Q(2,3,[11,-16,23,-19],[30,-22,33,-27],[24,-14,21,-6],[12,-4,2,3]),'#7847d0'); paint(Q(5,-2,[13,-16,24,-18],[16,-12,12,-5],[8,-3,5,-2]),'#b184f2');
      C(2,1,16,-18,34,-30,'#feaedb',1.7); for (const [x,y,cx,cy] of [[37,-11,31,-21],[27,-2,25,-16],[15,6,17,-9]]) { C(x,y,cx,cy,34,-30,'#24143f',2.3); C(x,y,cx,cy,34,-30,'#ffb05d',1.1); }
      const sky = [[11,-5],[16,-11],[22,-9],[25,-15],[31,-16]]; sky.forEach(([x,y],i) => { if (i) L(sky[i-1][0],sky[i-1][1],x,y,'#d9b8ff',0.5); }); for (const [x,y] of sky) star(x,y,1.8,white);
      for (const [x,y] of [[8,-1],[19,-4],[34,-18],[29,-9]]) paint(E(x,y,0.6),cream);
    },'#24143f');
    jewel(34,-30,2.2,'#ff69a5'); outline(SUB(E(8,-13,5),E(10.4,-14.6,4.3)),gold,() => C(3.6,-14,5,-8.6,10,-9,cream,0.9),'#5e2f3c');
  });
}
function tail(t, wave) {
  const flutter = Math.sin(wave * 0.85);
  if (OUTFITS[t]) return OUTFITS[t].tail(flutter);
  for (let i = 0; i < 3; i++) at(-6,-10,0.08 + i * 0.46 + flutter * 0.1, () => {
    outline(Q(0,1, [-16,8,-28,-5], [-31,-11,-27,-15], [-25,-9,-13,-11], [-6,-12,0,1]), '#ee5032', () => {
      paint(Q(-16,-12, [-18,-5,-14,-3], [-24,-1,-31,-9], [-30,-18]), '#ffcf64');
      paint(Q(-26,-3, [-25,-6,-26,-9], [-29,-7,-28,-13], [-29,-18,-17,-14], [-24,-10,-23,-7]), cream);
      C(-21,-2,-13,1,-4,-3,'#ff9650',1.7);
      C(-29,-5,-18,5,-3,0,'#ac2642',2.6);
    },'#70203e');
  });
}
// The end-game wings are painted larger. The shapes are drawn again at that size, so their outlines stay thin.
const GRAND = { 8: 1.3, 27: 1.34, 30: 1.3, 32: 1.32, 33: 1.3, 40: 1.36, 41: 1.3 };
function mantle(K, wave) {
  if (K.wings && !LIVING[K.wings]) at(0,-16,0,() => { sc(GRAND[K.wings] || 1); at(0,16,0,() => wings(K.wings,wave)); });
  if (K.tail) tail(K.tail,wave);
}
function headdress(K) {
  if (OUTFITS[K.head]) return OUTFITS[K.head].crown(K);
  if (K.head === 6) {
    for (let i=0; i<3; i++) at(-10,-35,-1.28 + i * 0.46, () => {
      outline(Q(-1,1, [-6,-5,0,-17+i*2], [3,-7,3,-5], [3,-2,-1,1]),'#56efe2', () => {
        paint(P([0,0,-2,-8,0,-17,1,-6]),white);
      },'#17667d');
    });
    jewel(-11,-36,3.5,'#1dc3cf');
    for (let i=0;i<3;i++) paint(E(-13,-31+i*2.8,1.2),cream);
  } else if (K.head === 7) {
    for (const side of [-1,1]) at(side*10-2,-43,side*0.26, () => {
      outline(Q(-6,3, [-7,-8,0,-15], [8,-8,6,4]),'#ee5531',()=>{
        paint(P([-3,0,0,-11,4,1]),'#8d2337');
        paint(P([-4,2,-2,-5,0,-3,2,-6,4,1]),'#fff0bc');
      });
    });
    at(-12,-34,0,()=>{
      for (let i=0;i<5;i++) at(0,0,i*1.2566,()=>outline(E(0,-3,2,3),'#fc5656',null,'#a32242'));
      jewel(0,0,2,'#ffaf31');
      L(-1,3,-3,10,gold,1.1); star(-3,11,2.7,cream);
    });
  } else if (K.head === 8) {
    outline(SUB(E(-10,-46,9),E(-6,-50,8)),gold,()=>{
      C(-17,-51,-19,-39,-7,-39,cream,1.2);
    },'#703054');
    star(-8,-48,4,white);
    jewel(-14,-40,2.45,'#ff6ea0');
    C(-14,-38,-13,-31,3,-37,'#ffcd78',1);
    for (const [x,y] of [[-12,-35],[-9,-34.5],[-5,-34.5]]) paint(E(x,y,0.92),cream);
    star(0,-36,2.6,cream);
  }
}

// Night Market looks 20 and up. back() is the wings and tail() the tail: both sit behind the shoulders and beat with the cloth. crown() goes over the hair or hat.
// Keep every piece inside x -38..38 and y -66..-2, so that leaning poses stay on the canvas.
const both = (flutter, wing, x = 4, y = -16) => { // the far wing first, darker and a little narrower
  for (const side of [1,-1]) at(side*x,y,side*flutter*0.09,() => { far = side > 0; sc(far ? 0.93 : -1,far ? 0.97 : 1); wing(); far = false; });
};
const lash = (x0, y0, cx, cy, x1, y1, color, w, line = ink) => { C(x0,y0,cx,cy,x1,y1,line,w+1.7); C(x0,y0,cx,cy,x1,y1,color,w); };
function plume(len, w, color, light, line) { // one feather or petal along +x
  outline(Q(0,0,[len*0.3,-w,len*0.8,-w*0.9],[len*1.02,-w*0.6,len,0],[len*0.7,w,0,0]),color,() => {
    paint(Q(0,0,[len*0.4,-w*1.2,len,-w*0.8],[len*0.6,-w*0.1,0,0]),light);
    C(1,0,len*0.6,w*0.1,len-1.5,-w*0.1,dk(color,0.25),0.6);
  },line);
}
function brush(turn, size, color, light, tip, line) { // a full fur tail swept up behind the hero
  at(-6,-9,turn,() => { sc(size);
    outline(Q(0,1,[-9,8,-20,2],[-31,-5,-26,-19],[-25,-25,-19,-27],[-20,-22,-17,-19],[-13,-20,-12,-16],[-9,-9,0,-5]),color,() => {
      paint(Q(0,-5,[-9,-9,-12,-16],[-14,-22,-20,-27],[-24,-13,-17,-6],[-10,0,0,-5]),light);
      paint(Q(-29,-12,[-25,-15,-23,-13],[-22,-17,-19,-15],[-17,-19,-14,-18],[-16,-30,-30,-30]),tip);
      C(-25,-6,-18,3,-5,1,dk(color,0.3),2);
    },line);
  });
}
function flower(x, y, r, color, heart = gold) {
  at(x,y,0,() => {
    for (let i = 0; i < 5; i++) at(0,0,i*1.2566,() => outline(E(0,-r*0.72,r*0.5,r*0.62),color,() => paint(E(-r*0.12,-r,r*0.24,r*0.3),lt(color,0.6)),dk(color,0.5)));
    paint(E(0,0,r*0.42),dk(heart,0.2)); paint(E(-r*0.08,-r*0.1,r*0.3),heart);
  });
}
function leaf(x, y, turn, len, color) {
  at(x,y,turn,() => outline(Q(0,0,[len*0.35,-len*0.42,len,0],[len*0.45,len*0.36,0,0]),color,() => {
    paint(Q(0,0,[len*0.35,-len*0.5,len,0]),lt(color,0.35)); L(0,0,len*0.8,0,dk(color,0.32),0.6);
  },dk(color,0.55)));
}
function ears(K, w, h, fur, inner, line, spread = 10, turn = 0.24) {
  for (const side of [-1,1]) at(side*spread-1,-42,side*turn,() => outline(Q(-w,3,[-w,-h*0.5,side*1.4,-h],[w,-h*0.5,w,3]),fur,() => {
    paint(Q(-w*0.5,3,[-w*0.4,-h*0.35,side,-h*0.72],[w*0.55,-h*0.3,w*0.55,3]),inner);
    C(-w+0.7,1,-w+0.4,-h*0.5,side,-h+1.3,lt(fur,0.45),0.9);
  },line));
}
function bolt(turn, size) {
  at(5,-3,turn,() => { sc(size);
    outline(P([0,-3,14,-11,12,-4,27,-12,15,5,16,-1,3,6]),gold,() => paint(P([1,-2,13,-9,11,-2,25,-11,15,2,15,-3,3,3]),cream),'#7c4a2c');
  });
}
function shard(turn, len, w, color) { // faceted ice
  at(0,0,turn,() => outline(P([0,-w*0.5,len*0.72,-w,len,0,len*0.66,w*0.8,0,w*0.5]),color,() => {
    paint(P([0,-w*0.5,len*0.72,-w,len,0,0,0]),lt(color,0.62));
    paint(P([len*0.4,0,len,0,len*0.66,w,0,w]),mix(color,'#3b62c4',0.42));
    L(1,0,len-1,0,white,0.6);
  },'#2b4f93'));
}
function cog(x, y, r, color, turn = 0) {
  at(x,y,turn,() => {
    const teeth = []; for (let i = 0; i < 32; i++) { const a = i*Math.PI/16, q = i % 4 < 2 ? r : r*0.76; teeth.push(q*Math.sin(a),-q*Math.cos(a)); }
    outline(P(teeth),color,() => { paint(E(-r*0.2,-r*0.3,r*0.55,r*0.4),lt(color,0.4)); paint(E(0,0,r*0.36),'#4c2f34'); paint(E(0,0,r*0.2),'#63e6e0'); },'#4c2c2c');
  });
}
function feather(len, w, bend, o) { // a curved vane along +x: shadow under the shaft, light over it
  outline(Q(0,-w*0.3,[len*0.34,-w,len*0.74,-w*0.72+bend*0.45],[len*0.97,-w*0.42+bend*0.8,len,bend],[len*0.95,w*0.5+bend*0.75,len*0.68,w*0.8+bend*0.36],[len*0.3,w*0.85,0,w*0.35]),o.color,() => {
    paint(Q(0,0,[len*0.5,w*0.1+bend*0.1,len,bend],[len*0.9,w+bend,len*0.6,w+bend*0.36],[len*0.3,w,0,w*0.4]),o.shade || mix(o.color,o.line,0.3));
    paint(Q(len*0.1,-w*0.5,[len*0.4,-w*0.95,len*0.76,-w*0.62+bend*0.45],[len*0.5,-w*0.34+bend*0.15,len*0.1,-w*0.5]),o.light || lt(o.color,0.5));
    if (o.tip) paint(Q(len*0.74,-w+bend*0.45,[len*0.82,bend*0.6,len*0.7,w+bend*0.4],[len,w+bend,len+2,bend],[len,-w+bend*0.6,len*0.74,-w+bend*0.45]),o.tip);
    C(0,0,len*0.5,bend*0.08,len*0.93,bend*0.86,o.shaft || lt(o.color,0.66),0.6);
  },o.line);
}
// A wing: long flight feathers from the body to the wrist, two rows of coverts over them, then the arm. o.vane swaps the feather for a blade of another material.
function icicle(len, w, bend, o) { // a faceted crystal blade with a bright core and a hairline crack
  const tip = bend*0.7;
  outline(P([0,-w*0.35,len*0.2,-w*0.8,len*0.74,-w*0.74+tip*0.5,len,tip,len*0.8,w*0.62+tip*0.5,len*0.28,w*0.78,0,w*0.35]),o.color,() => {
    paint(P([0,0,len*0.3,w*0.16,len,tip,len*0.8,w+tip*0.5,len*0.28,w,0,w]),o.shade);
    paint(P([len*0.3,w*0.16,len*0.62,w*0.1+tip*0.3,len*0.8,w+tip*0.5,len*0.44,w]),mix(o.shade,'#8f9dff',0.4));
    paint(P([len*0.06,-w*0.5,len*0.2,-w*0.8,len*0.74,-w*0.74+tip*0.5,len*0.6,-w*0.26+tip*0.3,len*0.26,-w*0.2]),o.light);
    paint(P([len*0.74,-w*0.74+tip*0.5,len,tip,len*0.62,tip*0.3]),white);
    L(0,0,len*0.3,w*0.1,o.shaft,0.6); L(len*0.3,w*0.1,len*0.95,tip,o.shaft,0.8); L(len*0.42,-w*0.5,len*0.5,w*0.3,white,0.5);
  },o.line);
}
function oakLeaf(len, w, bend, o) { // a lobed leaf: warm tip, veins, one dry spot
  const b = bend, up = [0.16,0.4,0.64], q = [0,-0.4];
  for (const x of up) q.push([len*(x-0.02),-w*1.25+b*x,len*(x+0.12),-w*0.95+b*x],[len*(x+0.16),-w*0.5+b*x,len*(x+0.15),-w*0.5+b*x]);
  q.push([len*0.94,-w*0.7+b,len,b],[len*0.92,w*0.8+b,len*0.79,w*0.5+b*0.8]);
  for (const x of up.slice().reverse()) q.push([len*(x+0.12),w*1.3+b*x,len*x,w*0.95+b*x],[len*(x-0.05),w*0.5+b*x,len*(x-0.04),w*0.45+b*x]);
  q.push([0,0.4]);
  outline(Q(...q),o.color,() => {
    paint(Q(0,0,[len*0.5,b*0.3,len,b],[len*0.9,w*2+b,len*0.5,w*2],[0,w*2,0,0]),o.shade); paint(Q(len*0.5,-w*2+b*0.5,[len*0.7,b*0.5,len*0.6,w*2+b*0.6],[len*1.2,w*2,len*1.1,-w*2+b],[len*0.8,-w*3,len*0.5,-w*2+b*0.5]),o.tip);
    C(0,0,len*0.5,b*0.2,len*0.95,b,o.shaft,0.9); for (const x of [0.22,0.46,0.7]) { L(len*x,b*x*0.6,len*(x+0.12),-w*0.75+b*x,o.shaft,0.5); L(len*x,b*x*0.6,len*(x+0.08),w*0.75+b*x,o.shaft,0.5); }
    C(len*0.1,-w*0.5,len*0.2,-w*1.05,len*0.3,-w*0.8+b*0.2,o.light,0.9);
  },o.line);
}
function boltVane(len, w, bend, o) { // a lightning blade
  const b = bend;
  outline(P([0,-w*0.4,len*0.4,-w+b*0.3,len*0.37,-w*0.3+b*0.3,len*0.72,-w*0.8+b*0.6,len*0.68,-w*0.12+b*0.6,len,b,len*0.6,w*0.8+b*0.5,len*0.64,w*0.2+b*0.5,len*0.3,w*0.85+b*0.2,len*0.34,w*0.25+b*0.2,0,w*0.5]),o.color,() => {
    paint(P([0,-w*0.4,len*0.4,-w+b*0.3,len*0.36,0,len*0.72,-w*0.8+b*0.6,len*0.66,b*0.5,len,b,len*0.3,w*0.2+b*0.3,0,0]),o.light); L(1,0,len*0.34,b*0.2,white,0.8); L(len*0.36,b*0.2,len*0.9,b*0.94,white,0.7);
  },o.line);
}
// A tapered strip along a cubic curve. a(t) and b(t) are its two edges, measured across the curve.
const cubic = (x0, y0, x1, y1, x2, y2, x3, y3) => t => {
  const u = 1-t, dx = 3*(u*u*(x1-x0)+2*u*t*(x2-x1)+t*t*(x3-x2)), dy = 3*(u*u*(y1-y0)+2*u*t*(y2-y1)+t*t*(y3-y2)), n = Math.hypot(dx,dy) || 1;
  return [u*u*u*x0+3*u*u*t*x1+3*u*t*t*x2+t*t*t*x3,u*u*u*y0+3*u*u*t*y1+3*u*t*t*y2+t*t*t*y3,-dy/n,dx/n];
};
function strip(curve, a, b, end = 1) {
  const top = [], low = [];
  for (let i = 0; i <= 16; i++) { const t = end*i/16, [x,y,nx,ny] = curve(t), p = a(t), q = b(t); top.push([x+nx*p,y+ny*p]); low.unshift([x+nx*q,y+ny*q]); }
  return P([...top,...low].flat());
}
function puff(x, y, r, color, line) { // a storm cloud lobe, lit from above
  outline(E(x,y,r,r*0.92),color,() => { paint(E(x-r*0.15,y-r*0.3,r*0.86,r*0.66),lt(color,0.2)); paint(E(x-r*0.3,y-r*0.5,r*0.5,r*0.32),lt(color,0.52)); C(x-r*0.7,y+r*0.5,x,y+r,x+r*0.75,y+r*0.4,dk(color,0.35),1); },line);
}
function pinions(flutter, o) {
  both(flutter,() => {
    const row = (n, len, w, look, spread) => { for (let i = 0; look && i < n; i++) {
      const t = i/(n-1), size = len*(0.46+0.54*Math.sin(0.1+t*1.5));
      at(2+12*t,3-19*t-2.4*Math.sin(t*Math.PI),(o.from ?? 0.86)-(o.sweep || 1.66)*spread*t-flutter*0.07*t,() => (o.vane || feather)(size,w*(0.8+0.2*t),-size*0.16*(t*1.5-0.5),{ line: o.line, ...look(t,i) }));
    } };
    row(o.n || 9,o.len || 31,o.w || 4.6,o.flight,1); row(o.n - 2 || 7,(o.len || 31)*0.62,(o.w || 4.6)*0.94,o.cover,0.97); row(6,(o.len || 31)*0.36,(o.w || 4.6)*0.8,o.down,0.94);
    outline(Q(-1,5,[1,-9,9,-18],[12,-22,17,-21],[19,-18,16,-14],[10,-8,6,5]),o.arm,() => {
      paint(Q(1,6,[6,-6,17,-17],[18,-12,8,6]),mix(o.arm,o.line,0.28)); C(1.4,1,4,-10,14,-19.6,o.gleam || white,1.5);
      for (const [x,y] of [[5,-4],[8,-9],[12,-14]]) C(x-1,y+3,x+2.4,y+2,x+2.4,y-1,mix(o.arm,o.line,0.34),0.6);
    },o.line);
    if (o.extra) o.extra();
  });
}
function lantern(x, y, color) {
  at(x,y,0,() => {
    L(0,-9,0,-5,'#4a2430',1);
    outline(Q(-3.4,-5,[3.4,-5],[8,0,3.4,6],[-3.4,6],[-8,0,-3.4,-5]),color,() => {
      paint(E(0,0.5,4,4.6),'#ffb03f'); paint(E(0,1,2.2,3.2),cream);
      for (const s of [-1,1]) C(s*2.2,-5,s*5.4,0.5,s*2.2,6,dk(color,0.2),0.6);
    },'#6d1b2d');
    paint(R(-3.6,-6.2,7.2,1.8,0.5),gold); paint(R(-3.6,5,7.2,1.8,0.5),gold);
    L(0,7,0,11,'#ff6a4d',1.5);
  });
}
const RAINBOW = ['#8b5cf6', '#3f8cff', '#35cf7a', '#ffd93b', '#ff9436', '#ff4f6d'];
const OUTFITS = {
  20: { // Petalcrown
    back(f) {
      both(f,() => {
        for (const [a,len,w,c] of [[0.62,21,6.5,'#ff9fc4'],[-0.02,29,8,'#ff77ad'],[-0.66,32,8.5,'#ffa9cd']]) at(0,0,a,() => outline(
          Q(0,0,[len*0.35,-w,len*0.82,-w],[len*1.06,-w*0.7,len*0.95,0],[len*1.06,w*0.6,len*0.8,w],[len*0.35,w,0,0]),c,() => {
            paint(Q(0,1,[len*0.5,w*0.5,len,w*0.2],[len*0.9,w*1.4,len*0.6,w*1.2],[len*0.2,w,0,1]),mix(c,'#c23a80',0.34));
            paint(Q(len*0.3,-w*0.6,[len*0.6,-w*1.1,len*0.92,-w*0.5],[len*0.7,-w*0.5,len*0.3,-w*0.6]),lt(c,0.62)); paint(Q(0,0,[len*0.4,-w*0.3,len*0.72,-w*0.5],[len*0.6,w*0.2,0,0]),'#fff0d2');
            for (const y of [-0.62,-0.2,0.24,0.62]) C(len*0.2,y,len*0.5,w*y,len*0.84,w*y*1.1,'#f06aa6',0.5);
            paint(E(len*0.7,w*0.3,1.1),'#ffd3ec'); paint(E(len*0.7-0.3,w*0.3-0.3,0.5),white);
            C(len*0.5,w*1.1,len*0.9,w*0.9,len*0.95,0,'#e24f92',1.5);
            for (const y of [-2,1.4]) L(len*0.3,y*0.4,len*0.62,y,'#e24f92',0.5);
          },'#8f2f62'));
        leaf(3,4,1.15,14,'#5cc46a');
      });
    },
    crown() {
      leaf(-12,-35,2.7,9,'#5cc46a'); leaf(12,-37,-0.5,8,'#5cc46a'); leaf(-4,-42,-1.9,8,'#7bd96f');
      for (const [x,y,r,c] of [[-12,-36,4,'#ff8fbd'],[11,-39,3.4,'#ffd3e6'],[6,-42,4,'#ff77ad'],[-6,-41.5,4.2,'#fff0e8'],[0,-43,5,'#ff5f9c']]) flower(x,y,r,c);
    },
  },
  21: { // Autumn Stag
    back(f) { // branches that still hold their leaves
      both(f,() => {
        const twig = (x0,y0,x1,y1,x2,y2,x3,y3,w) => { const c = cubic(x0,y0,x1,y1,x2,y2,x3,y3), r = t => w*(1-t*0.82); outline(strip(c,t => -r(t),r),'#8d5a3a',() => { paint(strip(c,t => -r(t),t => -r(t)*0.25),'#c98f58'); for (const t of [0.2,0.45,0.7]) { const [x,y] = c(t); C(x-1,y-0.6,x,y+0.8,x+1.4,y,'#5c3428',0.6); } },'#472420'); };
        twig(5,2,16,6,24,2,34,5,1.7); twig(0,5,4,-12,16,-18,27,-34,2.7); twig(8,-9,18,-10,26,-18,39,-15,1.9); twig(15,-20,13,-27,17,-32,14,-39,1.5);
        const hues = { r: '#c9472c', o: '#ef8a34', y: '#f2bb42', g: '#9aa63f' };
        for (const [x,y,a,n,h] of [[14,-38,-1.9,11,'r'],[14,-33,-0.5,10,'y'],[13,-30,-2.6,9,'o'],[27,-33,-0.9,13,'o'],[24,-30,-1.9,10,'y'],[24,-29,0.1,13,'r'],[38,-15,-0.1,12,'r'],[33,-16,-0.95,11,'y'],[32,-15,0.9,12,'o'],[24,-13,0.7,11,'g'],[20,-12,-0.8,9,'r'],[34,5,0.1,12,'o'],[28,4,-0.8,11,'y'],[26,4,0.9,10,'r'],[16,4,0.75,9,'g'],[6,-8,0.2,9,'y']])
          at(x,y,a+f*0.12,() => oakLeaf(n*1.12,n*0.27,-0.6,{ color: hues[h], shade: mix(hues[h],'#7d2a2a',0.34), tip: lt(hues[h],0.14), light: lt(hues[h],0.55), shaft: mix(hues[h],'#6b2626',0.5), line: '#5c2a24' }));
        for (const [x,y] of [[19,-24],[21.4,-22.4],[12,3],[14,5]]) { outline(E(x,y,1.8),'#d9322f',() => paint(E(x-0.6,y-0.7,0.7),white),'#5c1a24'); }
      });
    },
    crown() {
      for (const side of [-1,1]) at(side*8-1,-43,0,() => { sc(side,1);
        for (const [c,w] of [['#4a2a2c',3.9],['#d9ab72',2.2]]) { C(0,2,9,-5,8,-18,c,w); C(4.5,-4,1,-8,1,-13,c,w*0.82); C(8,-9,14,-11,14.5,-17,c,w*0.82); }
        C(-0.4,1,7.4,-6,7.3,-17,'#fff0c4',0.7);
      });
      leaf(-11,-37,2.8,9,'#ef8a34'); leaf(10,-39,-0.3,8,'#d9602e');
      for (const [x,y] of [[-10,-38],[-7.4,-39.4],[9,-40]]) { paint(E(x,y,1.9),'#8f1f2d'); paint(E(x-0.3,y-0.3,1.4),'#f0473f'); paint(E(x-0.6,y-0.8,0.5),white); }
    },
  },
  22: { // Toadstool
    back(f) {
      const cap = (x,y,k,turn,c) => at(x,y,turn,() => { sc(k);
        outline(Q(-2.6,1,[-1.6,-6,-2.4,-11],[2.4,-11],[1.6,-5,3,1]),'#fff0d8',() => paint(R(0.6,-11,3,13),'#dcb9a6'),'#7a4a4a');
        outline(Q(-10,-9,[-9,-20,0,-20],[9,-20,10,-9],[0,-6,-10,-9]),c,() => {
          paint(Q(-10,-11,[-8,-20,2,-20],[-4,-15,-10,-11]),lt(c,0.35));
          for (const [u,v,r] of [[-4,-14,2],[3,-16,1.6],[6,-11,1.5]]) paint(E(u,v,r,r*0.8),'#fff5e2');
        },'#7c2232');
      });
      both(f,() => { for (const [a,n] of [[0.9,18],[0.45,24],[0,26],[-0.45,23]]) leaf(2,3,a,n,a > 0.3 ? '#3f9b5c' : '#63c063'); });
      at(-9,-15,f*0.07,() => { cap(-12,-4,1.05,-0.52,'#ee4b40'); cap(-20,7,0.78,-0.85,'#ff8a4a'); });
      at(9,-15,-f*0.07,() => cap(14,0,0.86,0.6,'#ee4b40'));
    },
    crown(K) {
      const lift = K.cls === 'mage' ? -3 : 0;
      outline(Q(-13,-36,[0,-33,13,-37],[12,-33],[0,-30.6,-12,-32.6]),'#ffe9cf',() => { for (let x = -11; x < 13; x += 2.6) L(x,-37,x*0.9,-31,'#d9ab98',0.7); },'#7a4a4a');
      outline(Q(-18,-36,[-20,-52+lift,-2,-57+lift],[17,-57+lift,18,-38],[8,-33.5,-1,-34.6],[-12,-32.6,-18,-36]),'#e83f3c',() => {
        paint(Q(-18,-40,[-15,-56+lift,4,-56+lift],[-6,-50,-9,-42],[-14,-38,-18,-40]),'#ff7a5e');
        C(-17,-35.6,2,-32,18,-38,'#a3223c',2.6);
        for (const [x,y,r] of [[-9,-43,3.1],[1,-50,3.6],[10,-44,2.7],[2,-40,2],[-14,-38,1.5]]) { paint(E(x,y+0.4,r,r*0.82),'#e9b9a8'); paint(E(x,y,r*0.92,r*0.72),'#fff8ea'); }
      },'#6f1d33');
    },
  },
  23: { // Lunar Moth
    back(f) {
      both(f,() => {
        outline(Q(1,2,[12,-2,19,3],[24,8,21,11],[23,14,20,16],[16,12,13,9],[6,9,1,2]),'#8fe0b4',() => { paint(Q(1,2,[10,0,18,5],[12,8,1,2]),'#dcffd6'); C(12,9,19,11,20,15,'#c79bff',1.3); },'#2d6b61');
        outline(Q(0,2,[5,-18,21,-27],[31,-31,34,-24],[31,-19,32,-11],[24,-4,14,2],[6,5,0,2]),'#a6efbf',() => {
          paint(Q(0,1,[7,-16,24,-25],[20,-12,10,-1]),'#e9ffdc');
          C(1,0,8,-19,33,-28,'#c79bff',2.1); C(14,2,26,-4,32,-12,'#5fc1a1',1.5);
          for (const a of [[12,-8,27,-12],[14,-13,28,-19]]) L(4,-2,a[2],a[3],'#78cfa4',0.5);
          paint(E(22,-16,4.3,3.7),'#5a3f94'); paint(E(22,-16,3.2,2.7),'#ffe48f'); paint(E(22,-15.6,1.9),'#33204f'); paint(E(21.2,-16.8,0.8),white);
        },'#2d6b61');
      });
    },
    crown() {
      for (const [x,s] of [[-5,-1],[6,1]]) {
        lash(x,-44,x+s*2,-56,x+s*11,-59,'#ffe48f',1.3,'#5d4a6b');
        for (let i = 1; i < 6; i++) { const t = i/5.5, u = 1-t, px = u*u*x+2*u*t*(x+s*2)+t*t*(x+s*11), py = u*u*-44+2*u*t*-56+t*t*-59; L(px,py,px+s*2.4,py+3,'#fff5c4',0.8); L(px,py,px-s*1.6,py-3,'#fff5c4',0.8); }
      }
      for (const [x,y,r] of [[-9,-40,2],[-4,-42.6,2.4],[7,-42,2]]) jewel(x,y,r,'#b99bff');
      star(1.4,-43.6,4.2,cream);
    },
  },
  24: { // Midnight Cat
    tail(f) {
      for (const [a,k] of [[-0.12,1],[0.5,0.86]]) at(-5,-8,a+f*0.1,() => { sc(k);
        for (const [c,w] of [['#150e26',7],['#43345f',5.2]]) { C(0,0,-16,9,-23,-7,c,w); C(-23,-7,-27,-18,-19,-25,c,w); }
        C(-3,-0.6,-15,6,-21.6,-7,'#7a63a6',1.2); C(-22,-9,-25,-18,-18.6,-24,'#7a63a6',1.2);
        for (const [x,y,t] of [[-21.6,-2,0.9],[-24,-13,-0.1]]) at(x,y,t,() => { paint(R(-3.6,-1.3,7.2,2.6,0.8),'#7c4a2c'); paint(R(-3.2,-0.8,6.4,1.5,0.5),gold); });
        paint(E(-18,-30,3.6,4.2),'#2f9c86'); paint(Q(-21,-28.6,[-21,-33,-17,-37],[-17.6,-33,-15,-30],[-16,-25.4,-21,-28.6]),'#7dffb0'); paint(E(-18,-29.4,1.5,2.2),white);
      });
    },
    crown(K) {
      ears(K,6.4,14,'#3a2d55','#ff9ab8','#150e26');
      outline(Q(9,-41,[2,-47,1,-41],[2,-36,9,-40]),'#ff5c86',() => C(3,-42,5,-43,8,-41,'#ffc1d0',1),'#7d1f45');
      outline(Q(9,-41,[16,-47,17,-41],[16,-36,9,-40]),'#ff5c86',() => C(11,-42,14,-44,16,-42,'#ffc1d0',1),'#7d1f45');
      outline(E(9,-39.4,2.7),gold,() => { paint(E(8.2,-40.3,1),white); L(7,-39,11,-39,'#8f4a28',0.7); paint(E(9,-38,0.7),'#5c2c2c'); },'#7c4a2c');
    },
  },
  25: { // Stargazer
    back(f) {
      at(-1,-27,f*0.12,() => {
        outline(SUB(E(0,0,28),E(0,0,24)),'#e6a93c',() => { paint(ARC(0,0,26.2,28,-1.6,0.5),cream); for (let i = 0; i < 24; i++) at(0,0,i*Math.PI/12,() => L(0,-24,0,i % 3 ? -25.4 : -27,'#85502c',0.7)); },'#5a2f45');
        at(0,0,-0.62,() => { outline(SUB(E(0,0,30,11),E(0,0,27.8,9)),'#9cc6ff',() => paint(E(-14,-9,14,4),white),'#2b3778'); });
        for (const [a,r,c] of [[-1.05,4,'#ff8a5c'],[0.95,3.2,'#7ff0dc'],[2.4,3.6,'#b48bff'],[-2.3,2.6,'#ffe28a']]) { const x = 26*Math.sin(a), y = -26*Math.cos(a); outline(E(x,y,r),c,() => paint(E(x-r*0.3,y-r*0.4,r*0.45),white),'#33265c'); }
        for (const [x,y,r] of [[-17,4,2.6],[15,8,2.2],[-12,-15,2]]) star(x,y,r,white);
      });
    },
    crown() {
      C(-13,-36,0,-44,14,-37,'#5a2f45',3.4); C(-13,-36.4,0,-44.4,14,-37.4,'#ffcf5c',1.8);
      for (const [x,y,r] of [[-11,-40,3.6],[12,-41,3.4],[-5.6,-44,4.6],[7,-44.6,4.4]]) { star(x,y,r+1.5,'#5a2f45'); star(x,y,r,'#ffe28a'); }
      star(0.8,-48.6,9.4,'#5a2f45'); star(0.8,-48.6,7.8,'#ffd866'); star(0.8,-48.6,4.6,white);
    },
  },
  26: { // Stormram
    back(f) { // lightning for feathers, storm clouds for coverts
      pinions(f,{ vane: boltVane, n: 6, len: 30, w: 4.4, line: '#7c4a2c', arm: '#3b417c', gleam: '#8f9ae0', flight: t => ({ color: mix('#ffab2e','#ffd23f',t), light: '#fff3a2' }), extra: () => {
        for (const [x,y,r,c] of [[6,8,5,'#3f4684'],[14,5,5,'#3f4684'],[18,-2,5.2,'#4a5293'],[10,-1,6.4,'#4a5293'],[19,-10,5.4,'#5d67ad'],[17,-18,5.4,'#6b76bf'],[11,-11,6.6,'#5d67ad'],[5,-6,5.6,'#5d67ad']]) puff(x,y,r,c,'#22264f');
        C(7,2,12,-2,10,-7,'#fff3a2',0.9); C(10,-7,15,-9,15,-14,'#fff3a2',0.9); for (const [x,y] of [[10,-7],[15,-14]]) star(x,y,1.8,white);
      } });
    },
    crown() {
      for (const side of [-1,1]) at(side*14-0.5,-37,0,() => { sc(side,1);
        for (let i = 11; i >= 0; i--) { // tip first, so that each ring overlaps the last
          const a = -2.5+i*0.47, r = 9-i*0.3, x = r*Math.cos(a), y = r*Math.sin(a), w = 4.4-i*0.27;
          outline(E(x,y,w),i % 2 ? '#b98f74' : '#e6cda4',() => paint(E(x-w*0.2,y-w*0.4,w*0.6,w*0.42),'#fff6dc'),'#4d3242');
        }
      });
      outline(P([0,-51,5,-51,2.6,-45.6,6.4,-45.8,-1.6,-36.6,0.4,-42.6,-3,-42.6]),gold,() => paint(P([1,-50,3,-50,0.6,-44.6,-1.8,-43.4]),white),'#7c4a2c');
    },
  },
  27: { // Drakeheart
    tail(f) {
      at(-5,-8,f*0.1,() => {
        lash(0,0,-18,9,-25,-5,'#c8383f',4.4,'#4f142f'); C(-2,-1,-17,6,-24,-5,'#ff8a5c',1.1);
        outline(Q(-25,-3,[-33,-5,-30,-16],[-27,-11,-24,-13],[-19,-10,-21,-4]),'#ffb84d',() => C(-25,-4,-27,-8,-28,-12,cream,1),'#6b1f33');
      });
    },
    back(f) {
      both(f,() => {
        outline(Q(0,4,[6,-14,16,-26],[28,-27,34,-16],[28,-16,30,-5],[23,-8,21,3],[15,-3,10,7],[5,3,0,4]),'#a8263c',() => {
          paint(Q(0,4,[8,-13,17,-25],[27,-24,34,-16],[22,-18,12,-4]),'#ef5b4a');
          paint(Q(9,7,[14,-6,21,3],[22,-8,30,-5],[31,4,9,9]),'#7c1a38');
          C(16,-26,26,-22,33,-16,'#ffb07a',1.2); C(16,-26,25,-16,30,-5,'#ffb07a',1.1); C(16,-26,20,-10,21,3,'#ffb07a',1.1); C(16,-26,10,-8,10,7,'#ffb07a',1.1);
        },'#4f142f');
        lash(0,3,5,-15,16,-26,'#d8434a',3,'#4f142f'); C(1,1,5,-13,15,-25,'#ffa070',1);
        outline(Q(14,-26,[15,-31,20,-32],[17,-29,18,-25]),cream,null,'#6b3a3a');
      });
    },
    crown() {
      for (const side of [-1,1]) at(side*9-0.5,-41,0,() => { sc(side,1);
        outline(Q(-4,2,[-3,-6,4,-10],[8,-13,6,-20],[14,-13,10,-6],[7,0,3,3]),'#7d2740',() => {
          paint(Q(3,-8,[8,-13,5,-21],[17,-16,12,-7],[7,-5,3,-8]),'#e9a85c'); paint(Q(7,-13,[8,-16,5,-21],[14,-17,11,-11]),cream);
          for (const [a,b] of [[-1,-4],[2,-7],[5.4,-10]]) L(a,b,a+4.4,b+3,'#4f142f',0.8); C(-2,0,-1,-5,4,-9,'#d4566a',1);
        },'#4f142f');
      });
      outline(Q(-9,-39,[0,-47,12,-40],[8,-38,5,-37],[2,-39,0,-36],[-3,-39,-9,-39]),'#d8434a',() => { C(-7,-41,1,-46,10,-41,'#ff9470',1.4); },'#4f142f');
      jewel(1.4,-41,2,'#ffdf57');
    },
  },
  28: { // Clockwork
    back(f) { // steel-edged blades that hang from a jointed rail
      both(f,() => {
        for (let i = 0; i < 6; i++) { const x = 40-i*6, y = -27+i*1.9+(i > 3 ? (i-3)*3 : 0), n = [25,30,29,25,21,16][i], c = i % 2 ? '#c9814a' : '#e0a24e';
          at(x,y,0.12+i*0.05+f*0.06,() => outline(P([-2.8,0,2.8,0,3.6,n*0.72,0.6,n,-3,n*0.8]),c,() => {
            paint(P([-2.8,0,-0.6,0,-0.6,n,-3.4,n*0.8]),lt(c,0.5)); paint(P([1.5,0,4,0,4,n*0.7,0.6,n]),dk(c,0.3)); paint(P([-4,n*0.74,4,n*0.64,4,n+1,-4,n+1]),'#b9c9d2'); paint(P([-4,n*0.74,-0.4,n*0.69,-0.4,n+1,-4,n+1]),white); L(-3.4,n*0.72,3.8,n*0.63,'#4c2c2c',0.8);
            L(0.4,4,0.4,n*0.5,'#4c2c2c',2); L(0.4,4.6,0.4,n*0.48,'#63e6e0',1); paint(E(0.3,n*0.6,1.1),'#5e3a2c'); paint(E(0,n*0.6-0.3,0.6),cream);
          },'#4c2c2c')); }
        const rail = cubic(0,6,4,-8,14,-25,43,-28); outline(strip(rail,() => -2.1,() => 2.1),'#8a5a42',() => { paint(strip(rail,() => -2.1,() => -0.5),'#e8b25c'); },'#4c2c2c');
        for (let i = 0; i < 6; i++) { const x = 40-i*6, y = -27+i*1.9+(i > 3 ? (i-3)*3 : 0); outline(E(x,y,1.6),'#ffe6a0',() => paint(E(x+0.4,y+0.4,0.8),'#8a5a42'),'#4c2c2c'); }
        outline(P([41,-31,49,-29.4,42,-25.6]),'#b9c9d2',() => paint(P([41,-31,49,-29.4,41,-28.6]),white),'#4c2c2c');
        cog(13,-19,6.6,'#e8b25c',0.15+f*0.5); cog(4,-7,4.8,'#c9814a',-f*0.6); cog(22,-27,3.8,'#d99a4c',f*0.7);
      });
    },
    crown() {
      C(-14,-35,0,-42.5,15,-37,'#3f2530',4.4); C(-14,-35.6,0,-43,15,-37.6,'#9a5b3a',2.4);
      cog(-11,-42,6.2,'#e8b25c',0.2); cog(-5,-47,3.6,'#c9814a',0.4);
      for (const [x,y,r] of [[2,-41,4.6],[11.4,-40,4]]) { outline(E(x,y,r),'#e0a24e',() => { paint(E(x,y,r*0.74),'#1f5f74'); paint(E(x,y+0.5,r*0.62,r*0.55),'#45d8dc'); paint(Q(x-r*0.5,y+0.4,[x-r*0.5,y-r*0.6,x+r*0.2,y-r*0.6],[x-r*0.2,y-r*0.2,x-r*0.5,y+0.4]),white); },'#4c2c2c'); }
    },
  },
  29: { // Snow Wolf
    tail(f) {
      brush(0.16+f*0.1,1.16,'#9fbfe8','#e6f3ff',white,'#3a5588');
      both(f,() => outline(Q(-2,3,[2,-8,10,-9],[12,-5,16,-5],[14,-1,17,2],[12,3,12,7],[8,5,5,9],[2,5,-2,3]),'#e6f3ff',() => { C(1,2,7,6,15,0,'#9fbfe8',2); C(2,-3,6,-7,10,-7,white,1.6); },'#3a5588'));
    },
    crown(K) {
      ears(K,7,15.5,'#c4dcf7','#6b8cc4','#3a5588',10.5,0.3);
      for (const s of [-1,1]) at(s*10.5-1,-42,s*0.3,() => outline(Q(-5.6,4,[-3,-3,-1.5,1],[0.5,-5,2,1],[4,-2,5.6,4]),white,null,'#7d9ccb'));
      L(-9,-38,-12,-28,'#4c6ea6',1.1); for (const [x,y,r] of [[-9.6,-36,1.5],[-10.8,-32,1.3]]) jewel(x,y,r,'#62c8ff');
      outline(Q(-12,-29,[-15,-25,-12.4,-20],[-9.6,-25,-12,-29]),cream,null,'#6d5566');
    },
  },
  30: { // Winter Crown
    back(f) { // a frozen bough: crystals stand on it and icicles hang from it
      both(f,() => {
        const cold = t => ({ color: mix('#5fa8f0','#93e4ff',t), shade: mix('#3f6fd0','#5aa2ea',t), light: '#dcf8ff', shaft: '#f2feff', line: '#28478c' }), bough = cubic(0,6,10,-8,24,-2,44,-19);
        for (const [t,a,n,w] of [[0.16,1.5,10,2.4],[0.3,1.36,15,2.8],[0.44,1.5,11,2.3],[0.56,1.3,18,3],[0.7,1.42,12,2.4],[0.82,1.24,16,2.7],[0.94,1.34,9,2]]) { const [x,y] = bough(t); at(x,y,a+f*0.05,() => icicle(n,w,0,cold(0.2))); }
        for (const [t,a,n,w] of [[0.97,-0.6,10,3.2],[0.86,-1.02,18,4],[0.1,-1.75,15,3.6],[0.7,-0.86,25,5],[0.28,-1.5,23,4.6],[0.5,-1.16,32,6]]) { const [x,y] = bough(t); at(x,y,a+f*0.04,() => icicle(n,w,0,cold(0.95))); }
        for (const [t,a,n,w] of [[0.6,-0.62,12,2.8],[0.4,-1.5,14,3],[0.8,-1.3,9,2.4]]) { const [x,y] = bough(t); at(x,y,a,() => icicle(n,w,0,{ ...cold(1), color: '#c4f1ff', shade: '#7cc0f2' })); }
        outline(strip(bough,t => -2.9+t*1.7,t => 2.9-t*1.9),'#4f7fd4',() => { paint(strip(bough,t => -2.9+t*1.7,() => 0.2),'#f4fbff'); paint(strip(bough,() => 0.1,() => 0.9),'#9fd2f6'); },'#28478c');
        for (const [t,r] of [[0.2,2.6],[0.36,2.2],[0.64,2]]) { const [x,y] = bough(t); outline(Q(x-r*1.3,y-1,[x-r,y-r*1.6,x,y-r*1.4],[x+r,y-r*1.6,x+r*1.3,y-1.4],[x,y+0.6,x-r*1.3,y-1]),white,() => C(x-r,y-0.8,x,y,x+r,y-1.2,'#bfe2fb',0.9),'#28478c'); }
        for (const [x,y,r] of [[42,-32,2.6],[32,-41,2],[47,-9,1.7]]) star(x,y,r,white);
      });
    },
    crown() {
      for (const [x,y,a,n,w] of [[-12,-37,-0.62,13,3],[13,-38,0.56,12,2.8],[-7,-40,-0.28,17,3.6],[8,-41,0.26,16,3.4],[0.6,-41,0,22,4.2]]) at(x,y,a-Math.PI/2,() => shard(0,n,w,'#a4ebff'));
      C(-14,-35.4,0,-42.6,15,-36.6,'#2b4f93',4.6); C(-14,-36,0,-43.2,15,-37.2,'#e8fbff',2.8); C(-13,-35,0,-41.6,14,-36,'#8fc8f5',0.9);
      jewel(0.8,-40.6,2.6,'#3f9dff'); for (const x of [-8,9]) paint(E(x,-38.8,1.2),'#4fb6f5');
    },
  },
  31: { // Snowbunny
    back(f) {
      both(f,() => {
        outline(Q(1,1,[10,6,15,17],[10,15.4,8,19],[4,10,-1,4]),'#ff9dba',() => C(2,3,7,8,9,17,'#e06590',1.4),'#8c3458');
        outline(Q(0,0,[9,-19,24,-20],[33,-17,30,-4],[27,6,17,5],[6,5,0,0]),'#ff9dba',() => {
          paint(Q(0,-1,[10,-18,25,-19],[19,-12,0,-1]),'#ffd9e4'); paint(Q(4,0,[16,-8,25,-7],[25,2,16,3]),'#e06590'); C(5,0,14,-4,23,-5,'#ffb9cd',1);
          for (const [x,y] of [[14,-14],[20,-16],[26,-14]]) paint(E(x,y,1),white);
        },'#8c3458');
      });
    },
    tail() {
      for (const [x,y,r] of [[-12,-8,5],[-16,-10,4.6],[-13,-12.6,5]]) outline(E(x,y,r),'#fffaf7',() => C(x-r,y+1,x,y+r,x+r,y+1,'#e9cbd8',1.6),'#8d7590');
    },
    crown() {
      const ear = (x,a,fold) => at(x,-43,a,() => {
        outline(fold ? Q(-4,3,[-6,-8,-2,-15],[4,-17,8,-13],[5,-8,4.4,3]) : Q(-4.2,3,[-6.4,-12,0,-21],[6.4,-12,4.2,3]),'#fffaf7',() => {
          paint(fold ? Q(-2,3,[-3,-7,0,-12],[3,-8,2.4,3]) : Q(-2.2,2,[-3,-10,0,-17],[3,-10,2.2,2]),'#ffb3c7'); },'#8d7590');
        if (fold) outline(Q(-2,-15,[6,-20,11,-12],[13,-6,11,-3],[6,-5,4,-11]),'#fffaf7',() => C(0,-14,7,-15,10,-7,'#e9cbd8',1.4),'#8d7590');
      });
      ear(-8,-0.2,false); ear(6.4,0.2,true);
      outline(Q(-13,-36,[0,-44,14,-37.4],[14,-33.6],[0,-39,-13,-32]),'#fffaf7',() => C(-12,-33,0,-39.6,13,-34.4,'#e9cbd8',1.2),'#8d7590');
      flower(-11,-36,4,'#ff7ea5','#ffe06c');
    },
  },
  32: { // Seraph
    back(f) { // six wings
      const soft = { line: '#9a7350', color: '#ffffff', shade: '#cfd8f2', light: white, shaft: '#f0d9a6' };
      const wing = (turn,k,n) => at(1,0,turn,() => { sc(k);
        for (let i = 0; i < n; i++) at(5+i*3,3-i*0.5,0.95-i*0.95/(n-1),() => feather(17+i*2.3,4.5,-1.6-i*0.3,{ ...soft, tip: '#ffe9a8' }));
        for (let i = 0; i < 5; i++) at(4+i*3.2,1.4-i*0.4,0.8-i*0.2,() => feather(11+i*1.2,3.7,-1,soft));
        outline(Q(-2,3,[4,-5,16,-4.6],[25,-4.6,26,-1],[20,0,14,1.6],[6,3.6,-2,3]),'#fffdf8',() => { C(0,2,10,0.6,24,-1.6,'#cfd8f2',1.5); for (const x of [6,10.6,15]) C(x-1.4,-1.4,x+0.4,1,x+2.2,-1.2,'#e3c596',0.7); },'#9a7350');
      });
      both(-f,() => wing(0.72,0.74,5)); both(f*0.5,() => wing(0.02,0.94,6)); both(f,() => { wing(-0.78,1.02,7); jewel(3,-1,2.5,'#7fdcff'); for (const [x,y,r] of [[33,-33,2.2],[43,-14,1.8],[38,10,1.6]]) star(x,y,r,'#fff0b0'); });
    },
    crown() {
      outline(SUB(E(0,-58.4,12.6,4),E(0,-58.7,9.4,2)),'#ffd457',() => { C(-12,-58.4,-6,-63,6,-62,white,1.2); C(-9,-56,0,-54,10,-56,cream,0.8); },'#8f5a26');
      for (const side of [-1,1]) at(side*12,-36,side*-0.1,() => { sc(side,1);
        for (const [a,n] of [[-0.1,8],[-0.6,10.4],[-1.1,11]]) at(0,0,a,() => plume(n,2.1,'#fff3d0',white,'#a37a3c'));
      });
      C(-12,-36,0,-42.6,13,-37,'#8f5a26',2.6); C(-12,-36.3,0,-43,13,-37.3,'#ffd457',1.4); jewel(0.8,-40.4,2,'#7fdcff');
    },
  },
  33: { // Ravenlord
    back(f) { // folded like a mantle: high shoulders, long feathers that fall
      const sheen = ['#4f86c4','#7a66d8','#a05cc4'], night = { line: '#120b22', shade: '#191230', shaft: '#8f7fd0' };
      both(f,() => {
        for (let i = 0; i < 9; i++) at(19-i*1.9,-21+i*1.9,0.2+i*0.15-f*0.05,() => feather([29,33,34,32,29,26,23,19,15][i],4,4.4-i*0.4,{ ...night, color: '#33294f', light: sheen[i % 3] }));
        for (let i = 0; i < 7; i++) at(18-i*2.2,-21+i*2.3,0.34+i*0.16,() => feather(19-i*0.9,3.8,2.4,{ ...night, color: '#473a70', shade: '#2a2049', light: lt(sheen[(i+1) % 3],0.25) }));
        for (let i = 0; i < 5; i++) at(17-i*2.8,-21+i*3.2,0.5+i*0.17,() => feather(11,3.5,1.2,{ ...night, color: '#5d4e90', shade: '#3a2f5c', light: '#a794e0' }));
        for (const [a,n] of [[-0.5,11],[-0.95,15],[-1.42,13],[-1.9,9]]) at(14,-21,a,() => feather(n,2.5,-1,{ ...night, color: '#33294f', light: '#7a66d8' }));
        outline(Q(-1,5,[0,-13,10,-22],[16,-27,20,-21],[17,-16,10,-12],[6,-4,5,5]),'#5d4e90',() => { paint(Q(2,6,[6,-8,20,-20],[14,-10,6,6]),'#33294f'); C(1,0,3,-13,13,-22,'#c3b1f5',1.5); },'#120b22');
        jewel(14.4,-20,2.7,'#ff5c7a'); L(14,-17,10,-6,'#d9cfee',0.8); for (const [x,y] of [[12.6,-13],[11.2,-9.4]]) paint(E(x,y,1.1),'#ff5c7a');
      });
      for (const [x,y,a] of [[-43,-9,2],[41,-12,1.2]]) at(x,y+f*2,a,() => feather(8,1.9,1,{ ...night, color: '#473a70', light: '#7a66d8' }));
    },
    crown() {
      for (const [a,n,c] of [[-2.72,15,'#33294f'],[-2.4,19,'#3d315f'],[-2.06,20,'#33294f'],[-1.72,18,'#4b3d74']]) at(-5,-39,a,() => plume(n,2.7,c,'#7a66b0','#130c22'));
      outline(Q(-13,-35,[-4,-45,6,-43],[14,-41,20,-34],[12,-37,4,-37],[-6,-37,-13,-35]),'#3d315f',() => { C(-11,-36,-2,-44,9,-41,'#8a76c4',1.4); },'#130c22');
      outline(Q(9,-41,[16,-40,21,-33],[14,-36,8,-37.4]),'#f5b544',() => C(10,-40,15,-38.6,19,-35,cream,0.8),'#5e3128');
      paint(E(5.4,-39.8,1.9,1.7),'#130c22'); paint(E(5.6,-39.8,1.2),'#ff5c7a'); paint(E(5.2,-40.3,0.45),white);
    },
  },
  34: { // Phoenix
    tail(f) {
      for (const [a,k] of [[-0.12,1],[0.32,0.94],[0.74,0.8]]) at(-5,-9,a+f*0.1,() => { sc(k);
        lash(0,0,-18,8,-27,-6,'#f0592b',2.8,'#7c1f2b'); C(-2,0,-17,5,-26,-6,'#ffd35c',1);
        outline(Q(-24,-5,[-33,-7,-29,-19],[-21,-14,-24,-5]),'#ff8a33',() => { paint(E(-27,-10,2.6,3.6),'#ffe27a'); paint(E(-27,-9.6,1.4,2),'#2bb7b0'); },'#7c1f2b');
      });
    },
    crown() {
      for (const [x,a,k] of [[-10,-0.62,0.8],[9,0.4,0.74],[-5,-0.26,1],[5,0.1,0.94]]) at(x,-40,a,() => { sc(k);
        outline(Q(-4,3,[-7,-6,-1,-11],[1,-15,0,-19],[8,-10,4.6,3]),'#ee4a2c',() => { paint(Q(-2.6,3,[-4,-4,0,-8],[2,-11,2,-14],[6,-6,3,3]),'#ffa03a'); paint(Q(-1,3,[-1.4,-2,1,-6],[4,-2,2,3]),cream); },'#7c1f2b');
      });
      C(-13,-35.8,0,-43,14,-37,'#7c3a24',3.6); C(-13,-36.2,0,-43.4,14,-37.4,gold,2.1); jewel(0.8,-41,2.4,'#2fd0c4');
    },
  },
  35: { // Honeybee
    tail(f) {
      at(-9,-9,-0.42+f*0.07,() => {
        outline(P([-18,-2.4,-24,0.4,-18,2.6]),'#4a2c22');
        outline(Q(2,-5,[-9,-10,-17,-4],[-21,0,-17,4],[-9,10,2,5]),'#ffc733',() => { paint(Q(2,-6,[-9,-11,-19,-2],[-9,-5,2,-2]),'#ffee9a'); for (const x of [-3.4,-9.4,-15]) C(x,-9,x-2.6,0,x,9,'#4a2c22',3); },'#3a2030');
      });
    },
    back(f) {
      both(f*1.6,() => { for (const [a,n,w] of [[0.5,26,7],[-0.5,37,10]]) at(1,-1,a,() => outline(Q(0,0,[n*0.35,-w,n*0.75,-w],[n*1.05,-w*0.8,n,0],[n*0.9,w,n*0.6,w*0.8],[n*0.25,w*0.5,0,0]),'#bfeaf5',() => {
        paint(Q(n*0.1,w*0.1,[n*0.6,w*0.2,n,0],[n*0.9,w*1.2,n*0.5,w]),'#86cfe6'); paint(Q(0,0,[n*0.4,-w,n*0.9,-w*0.8],[n*0.6,-w*0.1,0,0]),'#f6ffff'); for (const [x,v] of [[0.42,-0.5],[0.62,-0.62],[0.8,-0.5],[0.52,0.4],[0.72,0.36]]) L(n*x,w*v,n*(x+0.05),0,'#7cbcd4',0.6); paint(Q(n*0.8,-w*0.8,[n*0.98,-w*0.7,n*0.96,-w*0.1],[n*0.9,-w*0.4,n*0.8,-w*0.8]),'#ffd98a'); C(1,0,n*0.5,w*0.2,n*0.92,-w*0.1,'#7cbcd4',0.7); C(n*0.3,0,n*0.5,w*0.7,n*0.72,w*0.6,'#7cbcd4',0.7); C(n*0.4,0,n*0.6,-w*0.7,n*0.86,-w*0.6,'#7cbcd4',0.6);
      },'#48809c')); });
    },
    crown() {
      for (const [x,s] of [[-4,-1],[6,1]]) { lash(x,-44,x+s,-55,x+s*7,-57,'#6b4330',1.2,'#3a2030'); outline(E(x+s*8,-57.4,3.1),'#ffc733',() => paint(E(x+s*8-0.8,-58.6,1.2),white),'#3a2030'); }
      C(-14,-35.4,0,-43,15,-37,'#3a2030',5); C(-14,-36,0,-43.6,15,-37.6,'#ffc733',3);
      for (const [x,y] of [[-8,-38.6],[-1,-40.2],[6,-40]]) L(x,y-1.7,x+0.6,y+1.7,'#4a2c22',1.7);
      flower(-11,-38,4.4,'#fffaf0','#ffb52e');
    },
  },
  36: { // Lantern Fair
    back(f) {
      for (const [c,w] of [['#4a2430',3.8],['#c98a45',2]]) { C(-31,-39,-16,-52,0,-18,c,w); C(31,-39,16,-52,0,-18,c,w); }
      both(f,() => at(2,5,1.02,() => {
        outline(ARC(0,0,6,31,-1.02-f*0.03,1.06),'#d92f39',() => {
          for (let i = -3; i < 4; i++) paint(ARC(0,0,6,31,i*0.3-0.08,i*0.3+0.08),'#f5604a');
          paint(ARC(0,0,26.4,31,-1.2,1.2),'#ffcf5c'); paint(ARC(0,0,29.4,31,-1.2,1.2),'#fff3b0'); paint(ARC(0,0,25.2,26.4,-1.2,1.2),'#7c1a2c');
          for (const a of [-0.66,0,0.66]) at(0,0,a,() => { for (const [x,y,r] of [[-2.2,-17,2],[2.2,-17,2],[0,-19.4,2.4]]) paint(E(x,y,r),'#ffe9c9'); paint(E(0,-17.4,1.1),'#ff9a3c'); C(-3.4,-13,0,-11.4,3.4,-13,'#ffcf5c',0.8); });
          for (let i = -3; i < 4; i++) at(0,0,i*0.3+0.15,() => L(0,-6,0,-31,'#8f1f30',0.7));
        },'#6d1b2d');
        for (const a of [-0.9,-0.45,0,0.45,0.9]) at(0,0,a,() => outline(P([-1,0,1,0,0.8,-9,-0.8,-9]),'#c98a45',null,'#4a2430')); jewel(0,-1,2.4,'#ffcf4d');
      }));
      at(-31,-39,f*0.09,() => lantern(0,10,'#f2483f')); at(31,-39,f*0.09,() => lantern(0,10,'#f2483f'));
    },
    crown() {
      at(-8,-37,-0.42,() => {
        outline(ARC(0,0,4,17,-1.05,1.05),'#e33a3a',() => { for (let i = -3; i < 4; i++) at(0,0,i*0.3,() => L(0,-4,0,-17,i % 2 ? '#ff8a5c' : '#a3223c',0.9)); paint(ARC(0,0,14.4,17,-1.1,1.1),gold); paint(ARC(0,0,15.8,17,-1.1,0.1),cream); },'#6d1b2d');
        star(0,-10,3.4,'#ffe28a'); jewel(0,-2,2.6,'#ff7a4d');
      });
      flower(-3,-38,3.6,'#ffe9c9','#f2483f'); L(-12,-34,-13,-24,gold,0.9); outline(Q(-14.6,-25,[-11.4,-25],[-11,-19],[-15,-19]),'#f2483f',null,'#6d1b2d');
    },
  },
  37: { // Koi Dancer
    back(f) {
      both(f,() => {
        outline(Q(0,4,[10,4,17,14],[22,12,21,7],[17,1,6,-1]),'#ff8a4a',() => C(3,3,13,3,19,11,white,1.4),'#8a3330');
        outline(Q(0,3,[4,-14,18,-24],[28,-30,33,-27],[28,-22,34,-17],[28,-13,34,-7],[26,-6,27,1],[18,-1,14,5],[6,6,0,3]),'#fff4e6',() => {
          paint(Q(16,-25,[30,-33,36,-27],[29,-22,36,-17],[27,-18,16,-25]),'#f2602e'); paint(Q(22,-8,[30,-12,37,-7],[28,-5,28,3],[21,0,22,-8]),'#f2602e'); paint(Q(5,-7,[12,-17,17,-12],[15,-4,7,-2]),'#f2602e');
          paint(Q(1,3,[8,-4,18,-3],[22,2,12,6],[6,6,1,3]),'#ffd2b0'); for (const [x,y] of [[7,-3],[10.4,-6],[13.8,-9.4],[10,-1],[13.6,-4],[17.4,-7.4],[17.6,-13]]) C(x-1.8,y,x,y+2.4,x+1.8,y-0.4,'#d98a6a',0.7);
          for (const [x,y] of [[31,-25],[32,-16],[31,-8],[25,-1],[14,3]]) { C(2,1,x*0.45,y*0.8,x,y,'#e3a58c',0.8); L(x*0.8,y*0.86,x,y,white,0.6); }
        },'#8a3330');
      });
      for (const [x,y,r] of [[-32,-42,2.2],[30,-46,1.8],[-27,-47,1.4]]) { paint(E(x,y,r),'#4ab8d8'); paint(E(x,y,r*0.68),'#bff6ff'); }
    },
    crown() {
      at(-3,-46,-0.2,() => {
        outline(Q(-11,0,[-15,-8,-21,-7],[-18,-1,-20,4],[-14,5,-11,0]),'#ff8a4a',() => C(-12,0,-16,-3,-19,-5,white,1),'#8a3330');
        outline(Q(-3,-5,[0,-12,7,-9],[5,-6,6,-4]),'#ff8a4a',null,'#8a3330');
        outline(Q(-13,0,[-4,-9,7,-6],[14,-4,15,0],[12,6,4,6],[-5,6,-13,0]),'#fffaf0',() => { paint(Q(-10,-1,[-4,-9,1,-6],[2,-1,-4,1]),'#f2602e'); paint(Q(5,-7,[13,-6,14,-2],[9,-1,5,-7]),'#f2602e'); C(-10,1,0,7,12,3,'#e9c3ae',1.5); paint(E(9.6,-0.4,1.7),'#2a1b33'); paint(E(9.1,-1,0.6),white); },'#8a3330');
        outline(Q(0,3,[-4,10,-8,9],[-6,5,-4,2]),'#ffb37a',null,'#8a3330');
      });
      for (const [x,y,r] of [[14,-50,1.9],[17,-55,1.3]]) { paint(E(x,y,r),'#4ab8d8'); paint(E(x,y,r*0.66),'#d5fbff'); }
    },
  },
  38: { // Venomfang
    back(f) { // two hooded cobras on each side
      const snake = (curve, w, k, x, y, turn) => {
        const r = t => w*(1-t*0.42);
        outline(strip(curve,t => -r(t),r),'#3f8a2c',() => {
          paint(strip(curve,t => -r(t),t => -r(t)*0.1),'#7fd032'); paint(strip(curve,t => r(t)*0.42,r),'#e6f2a0'); paint(strip(curve,t => -r(t)*0.86,t => -r(t)*0.52),'#cff76a');
          for (let t = 0.06; t < 0.96; t += 0.075) { const [a,b,nx,ny] = curve(t), q = r(t); L(a+nx*q*0.42,b+ny*q*0.42,a+nx*q,b+ny*q,'#a4b45c',0.6); if (Math.round(t*40) % 2) paint(P([a-1.5,b,a-nx*1.7,b-ny*1.7,a+1.5,b,a+nx*1.5,b+ny*1.5]),'#6a3f96'); }
        },'#1b1232');
        at(x,y,turn,() => { sc(k);
          outline(Q(-3,11,[-12,4,-9,-5],[-6,-12,2,-10],[9,-9,8,0],[7,7,2,11]),'#4f9a2c',() => { paint(Q(-3,10,[-11,3,-8,-5],[-5,-11,1,-9],[-6,-2,-3,10]),'#8fdc38'); paint(Q(1,10,[8,4,6,-4],[1,-6,0,0],[-1,6,1,10]),'#e6f2a0'); for (const v of [-1,2,5]) L(0.4,v,6,v-0.6,'#a4b45c',0.7); outline(E(-5,-1,1.8,2.4),'#6a3f96',() => paint(E(-5,-1,0.8,1.2),'#ffe14d'),'#1b1232'); },'#1b1232');
          outline(Q(1,-1,[2,1.6,10,1.4],[13,1,13,-0.6],[6,-2,1,-1]),'#c2395a',null,'#1b1232'); for (const v of [8.6,11]) outline(P([v-0.8,-2.4,v+0.8,-2.4,v,2]),white,null,'#1b1232');
          outline(Q(-4,-6,[-2,-13,6,-12],[13,-11,15,-5.6],[14,-2.4,9,-2.6],[2,-1,-2,-2],[-4,-3,-4,-6]),'#57a82e',() => { paint(Q(-4,-7,[-1,-13,6,-12],[12,-11,14,-7],[6,-9,-4,-6]),'#c5ff62'); C(2,-3,9,-3.4,14,-4.6,'#2f6f2b',0.9); paint(E(12.6,-7,0.6),'#1b1232'); },'#1b1232');
          outline(Q(3,-7.4,[6,-10.4,9.4,-7.6],[6,-5,3,-7.4]),'#ffe14d',() => paint(E(6.4,-7.5,0.7,1.8),'#1b1232'),'#1b1232'); L(2.4,-9.4,8.6,-9.2,'#1b1232',1);
          C(13,0,17,1,18,-1.6,'#ff4f8a',0.9); C(13,0,17,1,19,2,'#ff4f8a',0.9);
        });
      };
      both(f,() => {
        snake(cubic(2,4,14,16,30,12,33,-1+f),2.7,0.62,34,-5+f,0.18);
        snake(cubic(0,7,36,10,2,-20,24,-23+f),3.9,0.96,26,-29+f,-0.06);
        for (const [x,y,r] of [[36.4,-21,1.4],[38,-15,1],[41.4,1,1.2]]) outline(Q(x,y-r*1.5,[x+r*1.5,y+r,x,y+r*1.2],[x-r*1.5,y+r,x,y-r*1.5]),'#b8ff4a',() => paint(E(x-r*0.3,y,r*0.34),white),'#2f6f2b');
      });
    },
    tail(f) { // a scorpion sting
      at(-5,-7,f*0.1,() => {
        for (const [x,y,r] of [[-21,-19,3.1],[-24.6,-13.4,3.6],[-24.4,-6.6,4],[-20,-0.8,4.4],[-13,2.4,4.7],[-5.4,1.6,4.8]]) outline(E(x,y,r),'#6a3f96',() => { paint(E(x-r*0.2,y-r*0.35,r*0.66,r*0.5),'#a878db'); },'#1f1637');
        outline(Q(-21,-21,[-23,-28,-16,-29],[-9,-29,-8,-20],[-12,-24,-15,-21],[-17,-17,-21,-21]),'#9be83a',() => C(-20,-23,-17,-27.6,-11,-25,'#efffc9',1.2),'#1f1637');
        outline(E(-8,-16.6,1.5,2),'#b8ff4a',() => paint(E(-8.4,-17.3,0.6),white),'#2d6a28');
      });
    },
    crown() { // a serpent around the brow
      outline(Q(-15,-34.6,[-15.6,-38,-12,-40],[0,-45.6,13,-40.4],[17.4,-38.4,16.6,-35],[14,-34.6,12.6,-36],[0,-40.4,-11.6,-35],[-13.4,-33.4,-15,-34.6]),'#3f8a2c',() => {
        paint(Q(-15,-38,[0,-47,16,-39],[0,-43.6,-14,-36.4]),'#8fdc38'); C(-12,-35.6,0,-41,13,-36.6,'#d7f59a',1.1);
        for (const [x,y] of [[-10,-38.6],[-5,-40.4],[0,-41],[5,-40.8],[10,-39.6]]) paint(P([x-1.6,y,x,y-1.5,x+1.6,y,x,y+1.5]),'#8a57bd');
      },'#1f1637');
      lash(-13,-36,-19,-43,-11,-47,'#4f9a2c',3.6,'#1f1637'); lash(-11,-47,-3,-50,1,-46,'#4f9a2c',3.8,'#1f1637'); C(-13,-47.4,-5,-50.6,0,-47.4,'#9be83a',1.2);
      outline(Q(-2,-49,[3,-56,12,-52],[17,-49,15,-45.6],[9,-43,3,-43.6],[-3,-44,-2,-49]),'#6dbb33',() => { paint(Q(-1,-49,[4,-55,12,-51.4],[6,-50,-1,-49]),'#c5ff62'); C(5,-45,11,-45,15,-46.4,'#1f1637',0.9); },'#1f1637');
      outline(E(7,-49.6,2,1.8),'#ffe14d',() => paint(E(7.5,-49.6,0.7,1.6),'#1f1637'),'#1f1637');
      for (const x of [10,13]) paint(P([x-0.9,-45.4,x+0.9,-45.6,x,-41.6]),white);
      C(15,-45.6,18,-45,19.6,-47,'#ff4f8a',0.9); C(15,-45.6,18,-45,20,-43.6,'#ff4f8a',0.9);
    },
  },
  39: { // Bonewalker
    back(f) { // great ribs that close like claws, with soul fire on their points
      both(f,() => {
        const rib = (i, x0, y0, x1, y1, x2, y2, x3, y3, w) => {
          const c = cubic(x0,y0,x1,y1,x2,y2,x3,y3+f), r = t => w*(0.72+0.5*Math.sin(Math.PI*Math.min(1,t*1.15)))*(1-t**3);
          outline(Q(x3-3.4,y3+1+f,[x3-5,y3-6,x3-0.6+f*2,y3-12],[x3,y3-7,x3+3,y3-8],[x3+5,y3-2,x3+2.6,y3+2],[x3,y3+4,x3-3.4,y3+1+f]),'#1fa89e',() => { paint(Q(x3-2,y3+1,[x3-3,y3-4,x3-0.4,y3-8],[x3+3,y3-3,x3+1.6,y3+1]),'#7dfbe8'); paint(E(x3,y3-0.6,1.1,1.9),white); },'#12505c');
          outline(strip(c,t => -r(t),r),'#efe5c9',() => { paint(strip(c,t => r(t)*0.2,r),'#b9a583'); paint(strip(c,t => -r(t)*0.75,t => -r(t)*0.3),'#fffdf2'); const [u,v] = c(0.42+i*0.05); L(u-1,v-2,u+0.6,v,'#6d6072',0.6); L(u+0.6,v,u-0.4,v+1.8,'#6d6072',0.6); },'#33293f');
        };
        rib(0,3,6,16,16,32,14,35,3,2.1); rib(1,4,1,20,10,40,4,40,-11,2.5); rib(2,6,-5,22,3,40,-8,36,-25,2.8); rib(3,8,-11,20,-6,33,-18,26,-35,2.5);
        for (const [x,y,r] of [[2,7,2.7],[3.4,1.6,3],[5.2,-4.4,3.3],[7.4,-10.6,3.4]]) { outline(P([x-5.6,y-1.4,x,y-2.4,x,y+1.4]),'#c9b88f',null,'#33293f'); outline(E(x,y,r),'#fff8e0',() => { paint(E(x+0.8,y+1.2,r*0.74),'#c9b88f'); paint(E(x-0.8,y-0.8,r*0.5),white); },'#33293f'); }
        at(15.5,-17,0.2,() => { sc(1.12); // a small skull keeps the joint
          outline(Q(-5,0,[-6,-9,1,-9],[8,-9,7,-1],[5,1,4.4,4],[0,5.4,-2.4,4],[-2.6,1,-5,0]),'#f6edd4',() => { paint(Q(-4,-3,[-4,-8,1,-8],[2,-5,-4,-3]),white); for (const x of [-1.4,3.6]) { paint(E(x,-2.4,1.8),'#33293f'); paint(E(x,-2.2,0.8),'#63f0e0'); } for (const x of [-0.6,1,2.6]) L(x,2.4,x,5,'#33293f',0.6); paint(P([0.6,0.6,1.2,-1,1.8,0.6]),'#33293f'); },'#33293f');
        });
      });
    },
    tail(f) {
      at(-6,-8,f*0.1,() => {
        [[-27,-15],[-28,-10],[-26.4,-5],[-22.4,-1],[-17,1.4],[-11,2],[-5,1]].forEach(([x,y],i) => { const r = 2+i*0.36;
          outline(P([x-r*0.5,y-r,x,y-r*2.1,x+r*0.5,y-r]),'#c9b88f',null,'#3b3346'); outline(E(x,y,r*1.15,r),'#f3ead0',() => paint(E(x+0.4,y+r*0.5,r*0.7,r*0.4),'#b8a684'),'#3b3346'); });
        outline(P([-29,-17,-27,-26,-24.6,-17]),'#fff8e0',null,'#3b3346');
      });
    },
    crown(K) { // a beast skull pushed up over the hair
      const lift = K.cls === 'mage' ? -3 : 0;
      for (const side of [-1,1]) outline(Q(side*9,-44+lift,[side*17,-45+lift,side*18,-56+lift],[side*21,-44+lift,side*11,-39+lift]),'#c9b88f',() => C(side*11,-43+lift,side*17,-45+lift,side*18,-53+lift,'#fff8e0',1.1),'#3b3346');
      outline(Q(-13,-37,[-15,-54+lift,1,-55+lift],[17,-54+lift,15,-38],[11,-35,8,-37],[1,-34,-6,-36.6],[-10,-34,-13,-37]),'#efe5c9',() => {
        paint(Q(-12,-42,[-12,-53+lift,1,-54+lift],[8,-53+lift,2,-49],[-7,-48,-12,-42]),'#fffaf0'); C(-12,-37.4,1,-35.4,15,-38.6,'#b8a684',1.8);
        for (const x of [-5,7.4]) { paint(E(x,-43.4,3.9,4),'#3b3346'); paint(E(x,-43,1.7),'#1fa89e'); paint(E(x,-43.4,0.95),'#b8fff4'); }
        paint(P([0,-41,1.3,-44.4,2.6,-41]),'#3b3346'); C(8,-54+lift,6,-51,9,-49,'#6d6072',0.8);
      },'#3b3346');
      for (const x of [-8,-4,0,4,8]) outline(P([x-1.3,-37,x+1.5,-37,x,-32.8]),'#fff8e0',null,'#3b3346');
    },
  },
  40: { // Fallen Angel
    back(f) { // white at the shoulder, burnt black toward the ends, with embers still in the tips
      pinions(f,{ n: 10, len: 34, w: 4.7, sweep: 1.7, line: '#140c18', arm: '#efe6ee', gleam: white,
        flight: (t,i) => ({ color: '#2a2029', shade: '#17101a', light: '#55404f', tip: i % 3 === 1 ? '#ff6a3c' : '#b81f35', shaft: '#ff4d5e' }),
        cover: t => ({ color: '#5d4c5b', shade: '#392c39', light: '#93808f', tip: '#2a2029', shaft: '#a8939f' }), down: () => ({ color: '#cbbdca', shade: '#8f7d8e', light: '#f6eef4', tip: '#6d5b6b', shaft: '#f6eef4' }),
        extra: () => { jewel(14,-18,2.3,'#ff3d50'); for (const [x,y,r] of [[42,-26,1.9],[44,-14,1.5],[31,-38,1.6]]) star(x,y,r,'#ff9a5c'); } });
    },
    crown() { // the halo is cracked open
      at(1,-58,0.14,() => {
        outline(SUB(SUB(E(0,0,13,4.4),E(0,-0.3,9.4,2.1)),P([4,-8,8.4,-8,10.6,0,7,0.6])),'#5b4757',() => { paint(Q(-13,0,[-12,-5,0,-4.6],[-8,-3,-11,1]),'#b9a3b4'); C(-10.6,2.4,0,5.4,11,2.2,'#e2334a',1.2); C(-6,3.2,0,4.4,5,3.6,'#ff8a5c',0.6); },'#140c18');
        at(8.4,-6.4,0.5,() => outline(P([-2,-1.4,2,-1.6,2.4,1,-1.6,1.4]),'#5b4757',() => L(-1.4,1,2,0.6,'#ff6a5c',0.8),'#140c18'));
      });
      for (const side of [-1,1]) at(side*9,-40,0,() => { sc(side,1); outline(Q(-3,2,[-1,-6,6,-11],[7,-5,3.6,2.6]),'#2c2431',() => C(-1,1,0,-4,5,-9,'#e2334a',1.2),'#0c080f'); });
      C(-13,-35.6,0,-42.6,14,-37,'#0c080f',3.8); C(-13,-36,0,-43,14,-37.4,'#6a5465',1.9); jewel(0.8,-40.8,2.5,'#ff4d5e');
    },
  },
  41: { // Rainbow
    back(f) { // six streams of light that leave the clouds, each a little shorter than the last
      both(f,() => {
        const stream = (curve, w, c) => { const r = t => w*(0.5+0.62*Math.sin(Math.PI*t*0.8))*Math.sqrt(Math.max(0,1-(Math.max(0,t-0.72)/0.28)**2));
          outline(strip(curve,t => -r(t),r),c,() => { paint(strip(curve,t => r(t)*0.36,r),mix(c,'#4d3f86',0.3)); paint(strip(curve,t => -r(t)*0.8,t => -r(t)*0.3),lt(c,0.62)); paint(strip(curve,t => -r(t)*0.06,t => r(t)*0.12),lt(c,0.3)); },mix(c,'#3a2a70',0.62)); };
        for (let i = 0; i < 4; i++) stream(cubic(1,3+i*1.4,10,10+i*0.8,20,3+i*3,[35,32,27,21][i],[10,14,16.4,17][i]-f),1.9,lt(RAINBOW[[5,3,2,0][i]],0.36));
        for (let i = 0; i < 6; i++) stream(cubic(1+i*0.5,4-i*0.9,3-i*0.5,-3-i*4.6,16+i*0.6,-5-i*6.8,[29,35,40,44,47,48][i],[1,-5,-11,-17,-23,-30][i]+f*1.5),3.4,RAINBOW[i]);
        for (const [x,y,r] of [[45,-35,2.8],[50,-22,2],[43,-11,2.2],[30,-40,1.8]]) star(x,y,r,white); for (const [x,y,c] of [[48,-29,'#ff9ab0'],[44,-5,'#8fd0ff'],[38,-38,'#ffe27a']]) paint(E(x,y,1),c);
        for (const [x,y,r] of [[1,7,4.4],[9,8,4.6],[-1,1,4],[5,2,5.2],[11,3,3.6]]) outline(E(x,y,r),white,() => { C(x-r,y+r*0.5,x,y+r,x+r,y+r*0.3,'#bcc9ff',1.5); C(x-r*0.6,y+r*0.7,x,y+r*1.1,x+r,y+r*0.6,'#ffc9e6',0.8); },'#6d68a8');
      });
    },
    tail(f) {
      RAINBOW.forEach((c,i) => { const k = i*2.1; lash(-5,-12+i*0.9,-19,6-k*0.5+f*2,-29+i*0.8,-14+k+f,c,2.6,i === 0 || i === 5 ? dk(c,0.5) : c); });
      C(-7,-10,-18,2+f*2,-27,-10+f,white,0.8); star(-29,-13+f,2.8,white);
    },
    crown() { // an arch that rests on two clouds
      outline(ARC(0.6,-37,10.4,20,-1.5,1.5),'#ffffff',() => RAINBOW.forEach((c,i) => paint(ARC(0.6,-37,18.2-i*1.5,20-i*1.5,-1.6,1.6),c)),'#4d3f86');
      C(-15,-47,-8,-56,2,-56,'rgba(255,255,255,.75)',1);
      for (const side of [-1,1]) for (const [x,y,r] of [[10.6,-37,3.8],[18,-36.6,3.6],[14.4,-39,4.6]]) outline(E(side*x+0.6,y,r),white,() => C(side*x-r+0.6,y+1,side*x+0.6,y+r,side*x+r+0.6,y+1,'#c9d3ff',1.5),'#6d68a8');
    },
  },
  42: { // Thunderborn
    crown() { // a ring of current and three standing bolts
      C(-14,-35.4,0,-43,15,-37,'#1d1b5c',4.4); C(-14,-36,0,-43.6,15,-37.6,'#8fa2ff',2.6); C(-12,-37.6,0,-44.6,12,-39.4,white,0.9);
      for (const [x,a,k] of [[-9.5,-0.34,0.82],[9.6,0.36,0.82],[0.4,0,1.2]]) at(x,-42,a,() => { sc(k);
        outline(P([1,-17,6,-17,2.6,-9.6,7,-9.8,-2,3,0.4,-5.6,-4,-5.6]),'#59b8ff',() => { paint(P([2,-17,5,-17,1,-8.6,3,-8.4,-1,0,0.6,-6.6,-3,-6.6]),'#d4f6ff'); L(2.6,-15,-0.6,-7.4,white,0.9); },'#1d1b5c'); });
      jewel(0.8,-40.6,2.6,'#b98cff'); for (const [x,y] of [[-15,-46],[16,-47],[7,-57]]) star(x,y,2.4,'#a8f0ff');
    },
  },
  43: { // Triton
    crown() { // coral, pearls and a fin on each side
      for (const side of [-1,1]) at(side*12.4,-36,0,() => { sc(side,1);
        outline(Q(-1,4,[2,-5,9,-13],[8.6,-8,13,-6.6],[9.6,-3.6,12,0],[7.4,0.4,8,4.6],[3,3,-1,4]),'#2aa7b4',() => { paint(Q(0,3,[3,-5,8,-10],[6,-3,0,3]),'#8ff4e6'); for (const [x,y] of [[12,-6.4],[11,-0.4],[7,4]]) L(1,2,x,y,'#12607e',0.8); },'#0f3f5c'); });
      for (const [x,a,n] of [[-9,-0.5,9],[9.6,0.5,9],[-4.6,-0.22,13],[5.6,0.22,13],[0.6,0,17]]) at(x,-40,a,() => outline(Q(-2.2,3,[-1.4,-n*0.4,-2.8,-n*0.62],[-1.6,-n*0.7,0,-n],[1.6,-n*0.7,2.8,-n*0.62],[1.4,-n*0.4,2.2,3]),'#ff8f7a',() => { paint(Q(-2,3,[-1.2,-n*0.4,0,-n],[-0.2,-n*0.4,-0.4,3]),'#ffd2bd'); },'#8a2f46'));
      C(-13,-35.6,0,-43,14,-37,'#7c4a2c',4); C(-13,-36,0,-43.4,14,-37.4,gold,2.4); for (const x of [-9,-4.6,5.6,10]) { outline(E(x,-39.6+Math.abs(x)*0.18,1.5),'#fff8f0',() => paint(E(x-0.4,-40+Math.abs(x)*0.18,0.6),white),'#7c4a2c'); } jewel(0.6,-41,2.6,'#37e0e8');
    },
  },
};

// Living wings move in a layer of their own behind the hero, so they never stop, whatever the pose. One turn of `a` is one loop,
// so every motion uses whole multiples of it.
const LIVE_F = 16;
const LIVING = {
  34: (a, f) => { // Phoenix: tongues of fire that stretch, let go and turn to sparks
    both(0,() => { far = false; sc(1.5);
      const lick = (x,y,k,n) => [x+k*1.3*Math.sin(a+n*1.9),y-k*1.9*Math.sin(a*(n%2+1)+n*1.3)];
      const blaze = (k,tips,c) => { const q = [0,5-k]; tips.forEach(([cx,cy,x,y,dx,dy],i) => { const [u,v] = lick(x,y,1,i+k*2); q.push([cx,cy,u,v]); if (dx !== undefined) q.push([(u+dx)/2+1.5,(v+dy)/2+2,dx,dy]); }); return [Q(...q),c]; };
      for (const [x,y,n,t,i] of [[13,-17,13,-1.5,0],[20,-22,11,-1.25,1],[29,-14,12,-0.35,2],[27,-4,11,0.1,3]]) at(x,y,t+0.16*Math.sin(a+i*2),() => { const m = n*(0.86+0.24*Math.sin(a*2+i*1.7)); outline(Q(-2,3.4,[m*0.5,4,m,0],[m*0.6,-1.6,-2,-3.4]),'#c92a2a',() => paint(Q(-2,2,[m*0.4,2.2,m*0.72,0],[m*0.4,-1,-2,-2]),'#ff6a2c'),'#7c1f2b'); });
      let [shape,c] = blaze(0,[[4,-14,15,-20],[22,-24,26,-33,26,-21],[31,-22,35,-28,29,-12],[33,-11,38,-13,26,-3],[28,0,33,1,18,4],[18,7,21,10,0,5]],'#e03a2c');
      outline(shape,c,() => {
        for (const [k,tips,tone2] of [[1,[[7,-12,17,-17],[23,-20,25,-28,23,-14],[28,-15,33,-21,23,-7],[27,-6,32,-8,17,0],[8,6,0,4]],'#ff7a2b'],[2,[[8,-10,16,-14],[21,-16,23.4,-22,19,-9],[23,-9,28,-12,16,-3],[19,-1,23,-1,8,3],[4,4,0,4]],'#ffb63d'],[3,[[8,-7,15,-10],[18,-11,20,-15,14,-5],[17,-5,20,-6,6,1],[3,3,0,3]],'#ffe56e']]) { [shape,c] = blaze(k,tips,tone2); paint(shape,c); }
        C(2,1,8,-5,15+Math.sin(a),-9,white,1.6);
      },'#7c1f2b');
      for (let i = 0; i < 7; i++) { const u = (f/LIVE_F+i/7)%1, x = [14,20,27,33,24,31,18][i]+3*Math.sin(a+i*2), y = [-20,-26,-24,-14,-8,-4,-16][i]-u*17, r = 1.5*(1-u)+0.3;
        outline(Q(x-r*0.8,y,[x-r,y-r*1.4,x+r*0.2,y-r*2.6],[x+r*1.2,y-r,x+r*0.8,y],[x,y+r,x-r*0.8,y]),u < 0.4 ? '#ffd95c' : '#ff7a2b',null,'#b32a28'); }
    });
  },
  42: (a, f) => { // Thunderborn: nothing but lightning, reaching out and pulling back
    both(0,() => { far = false;
      const bolts = [[-1.12,74,5.2],[-0.8,84,6.2],[-0.46,80,5.8],[-0.12,68,5],[0.22,50,4.2],[0.62,30,3.2]], ends = [];
      const path = (len, i, wob, seg) => Array.from({ length: seg+1 },(_,k) => { const t = k/seg; return [len*t,k && k < seg ? (k%2 ? 1 : -1)*wob*(1.1-t*0.5)+1.7*Math.sin(a*(1+k%2)+k*2.4+i*1.3) : 0]; });
      const blade = (pts, w) => { const up = [], down = [], n = pts.length-1; pts.forEach(([x,y],k) => { const r = w*(1-(k/n)**1.3)+0.12; up.push([x+(k%2 ? 0.8 : -0.8)*r*0.5,y-r]); down.unshift([x+(k%2 ? 0.8 : -0.8)*r*0.5,y+r]); }); return P([...up,...down].flat()); };
      const bolt = (pts, w) => outline(blade(pts,w),'#4a55f0',() => { paint(blade(pts,w*0.7),'#46c8ff'); paint(blade(pts,w*0.36),white); },'#1d1b5c');
      bolts.forEach(([turn,n,w],i) => { const len = n*(0.84+0.16*Math.sin(a+i*0.9)), dir = turn+0.05*Math.sin(a*2+i); ends.push([len*Math.cos(dir),len*Math.sin(dir)]);
        at(0,0,dir,() => { const pts = path(len,i,4.2,6);
          for (const [k,side] of [[3,-1],[5,1]]) { const grow = 0.45+0.55*Math.sin(a+i*1.7+k); if (grow > 0.4) at(pts[k][0],pts[k][1],side*0.72,() => bolt(path(len*0.26*grow,i+k,1.7,3),w*0.5)); }
          bolt(pts,w); }); });
      ends.forEach(([x,y],i) => { if (i && (f+i*3)%8 < 3) { const [u,v] = ends[i-1], m = 0.66; C(u*m,v*m,(u+x)*0.39,(v+y)*0.39+3*Math.sin(a+i),x*m,y*m,'#8fdcff',0.9); } star(x,y,2+1.2*Math.sin(a*2+i*1.4),'#e6fbff'); });
      outline(E(0,0,7.4),'#3b3fd0',() => { paint(E(-0.6,-0.8,4.8),'#5fd0ff'); paint(E(-1,-1.4,2.8),white); },'#1d1b5c'); for (let i = 0; i < 3; i++) at(0,0,a+i*2.094,() => C(5,-5,9,0,5,5,'#c8b4ff',1));
    });
  },
  43: (a, f) => { // Triton: the sea spirit stands up behind the hero
    const bob = 1.6*Math.sin(a), deep = '#0f4f7c', mid = '#1c86ae', light = '#4fd0da', foam = '#e6fffb', line = '#0c3352';
    const drop = (x,y,r) => outline(Q(x,y-r*1.6,[x+r*1.4,y+r*0.6,x,y+r*1.2],[x-r*1.4,y+r*0.6,x,y-r*1.6]),light,() => paint(E(x-r*0.3,y,r*0.4),white),line);
    const surf = (c, w, skin, edge) => { const r = t => w*(1-t*0.66); outline(strip(c,t => -r(t),r),skin,() => { paint(strip(c,t => r(t)*0.25,r),mix(skin,line,0.36)); paint(strip(c,t => -r(t)*0.82,t => -r(t)*0.34),edge); },line); };
    const muscle = (x0, y0, x1, y1, w0, w1, skin, edge) => { const n = Math.hypot(x1-x0,y1-y0); at(x0,y0,Math.atan2(y1-y0,x1-x0),() => outline(Q(0,-w0*0.8,[n*0.4,-w0*1.5,n,-w1],[n+w1*1.1,0,n,w1],[n*0.45,w0*1.35,0,w0*0.8],[-w0*0.9,0,0,-w0*0.8]),skin,() => {
      paint(Q(0,w0*0.2,[n*0.45,w0*0.5,n,w1*0.2],[n,w1*2,n*0.4,w0*2],[0,w0*1.4,0,w0*0.2]),mix(skin,line,0.34)); paint(Q(n*0.08,-w0*0.7,[n*0.4,-w0*1.4,n*0.8,-w1*1.1],[n*0.5,-w0*0.5,n*0.08,-w0*0.7]),edge); },line)); };
    for (const d of [1,-1]) { far = d > 0; // two breaking waves on each side make the wings
      at(d*12,-4,0,() => { sc(d*1.62,1.42); breaker(a+0.001); }); at(d*10,3,0,() => { sc(d*1.02,0.8); breaker(a+2.1); }); }
    far = false;
    at(0,bob,0,() => {
      for (let i = 0; i < 5; i++) { const x = -13+i*6.4; surf(cubic(x*0.8,-84,x*1.5-5,-74,x*1.7+4*Math.sin(a+i),-64,x*2-5+3*Math.sin(a+i*1.2),-52),3.6,i%2 ? mid : deep,light); } // hair
      outline(Q(-11,0,[-22,-18,-31,-50],[-27,-64,-9,-64],[0,-61,9,-64],[27,-64,31,-50],[22,-18,11,0]),mid,() => { // chest and the column of water under it
        paint(Q(8,-66,[36,-64,32,-48],[22,-18,11,2],[2,-2,4,-30],[14,-46,8,-66]),deep); paint(Q(-27,-56,[-18,-65,-5,-62],[-2,-50,-12,-46],[-25,-45,-27,-56]),light); paint(Q(4,-61,[16,-65,24,-58],[25,-48,14,-46],[3,-48,4,-61]),'#2f9fbd');
        C(-25,-48,-12,-41,-1,-48,line,1.2); C(1,-48,12,-41,25,-48,line,1.2); C(-24,-58,-17,-63,-9,-61,white,1.3);
        for (let i = 0; i < 6; i++) { const u = (f/LIVE_F+i/6)%1, x = [-17,-9,-3,5,12,19][i]*(1-u*0.4), y = -44+u*42; C(x,y,x*0.94,y+4,x*0.88,y+9,i%2 ? foam : light,1); }
      },line);
      // the near arm lifts the trident, the far one carries a whirl of water
      at(-49,-58,-0.12+0.03*Math.sin(a),() => {
        outline(R(-1.5,-28,3,72,1.2),'#e0a63c',() => { L(-0.6,-28,-0.6,44,cream,0.8); for (const y of [-16,8,26]) paint(R(-2,y,4,2),'#8a4f2c'); },'#5a2f2c');
        outline(Q(-11,-46,[-10,-32,-1.6,-28],[0,-27,1.6,-28],[10,-32,11,-46],[7.4,-42,7,-36],[4,-32.6,2,-33],[2.6,-42,0,-52],[-2.6,-42,-2,-33],[-4,-32.6,-7,-36],[-7.4,-42,-11,-46]),'#ffd35c',() => { paint(Q(-11,-46,[-9,-33,-1,-29],[-5,-35,-11,-46]),cream); L(-0.6,-48,-0.6,-30,white,1); },'#5a2f2c');
        jewel(0,-28,2.6,'#ff8f7a');
      });
      muscle(-41,-41,-48,-51,5,3.6,mid,light); muscle(-25,-56,-41,-41,7.4,5,mid,light); outline(E(-48.4,-53,4.8,4.4),light,() => { paint(E(-49,-54.6,3,2),foam); for (const y of [-55,-53,-51]) L(-52,y,-47.6,y+0.4,deep,0.8); },line);
      muscle(42,-44,51,-54,4.8,3.4,'#176f98',mid); muscle(25,-56,42,-44,7,4.8,'#176f98',mid); for (const [x,c] of [[-25,mid],[25,'#176f98']]) outline(E(x,-57,8.6,7.6),c,() => { paint(E(x-1.6,-59.4,6,4),x < 0 ? light : mid); C(x-5,-61,x-1,-63.4,x+3,-62,foam,1); },line); outline(Q(47,-57,[50,-62,55,-62],[58,-60,55,-57],[53,-52,47,-53]),mid,() => C(49,-58,52,-61,55,-60,light,1),line);
      at(57,-74,0,() => { for (let i = 0; i < 3; i++) at(0,0,a+i*2.094,() => surf(cubic(2,0,8,-3,11,3,6,9),2.6,i ? light : mid,foam)); outline(E(0,0,5),mid,() => { paint(E(-0.8,-1,3.6),light); paint(E(-1.4,-1.8,1.6),white); },line); });
      // head
      outline(Q(-10.6,-80,[-12,-94,0,-95],[12,-94,11,-80],[10,-70,1,-68],[-9,-70,-10.6,-80]),mid,() => { paint(Q(-10,-82,[-10,-94,1,-94],[6,-90,2,-82],[-4,-78,-10,-82]),light); paint(Q(5,-92,[13,-88,11,-78],[9,-70,2,-68],[8,-78,5,-92]),deep); },line);
      for (const [x,s] of [[-4.2,1],[5.4,-1]]) { outline(Q(x-3.2,-82.4,[x,-85,x+3.2,-82],[x,-79.6,x-3.2,-82.4]),'#e9ffff',() => paint(E(x+0.6,-82.2,1.2),'#7ffcff'),line); L(x-3.4*s,-86.6,x+3*s,-84.4,line,1.5); }
      paint(Q(-0.4,-82,[1.4,-79,2.4,-77],[0.6,-76,-1,-77]),'#8ff0ee'); paint(Q(-2.6,-74.6,[1,-76,4.6,-74.6],[1,-72.4,-2.6,-74.6]),line);
      for (let i = 0; i < 5; i++) { const x = -8+i*4.3, n = [-60,-54,-48,-53,-61][i]; surf(cubic(x,-75+(i === 2 ? 4 : 0),x*1.1,-66,x*0.9+2.4*Math.sin(a+i),-62,x*0.5+2.6*Math.sin(a+i*0.9),n),3.1,i%2 ? '#8fe9e6' : foam,white); } // beard
      for (const [x,t,n] of [[-9,-0.5,11],[-4.6,-0.22,15],[0.6,0,19],[5.8,0.22,15],[10,0.5,11]]) at(x,-91,t,() => outline(Q(-2.5,4,[-1.6,-n*0.5,0,-n],[1.6,-n*0.5,2.5,4]),'#ffd35c',() => paint(Q(-2.2,4,[-1.4,-n*0.4,0,-n],[0,-n*0.3,-0.4,4]),cream),'#5a2f2c'));
      C(-11,-87,0,-93,12,-87.4,'#5a2f2c',4.2); C(-11,-87.4,0,-93.4,12,-87.8,'#ffd35c',2.6); jewel(0.6,-90.6,2.3,'#ff8f7a');
    });
    for (let i = 0; i < 8; i++) { const u = (f/LIVE_F+i/8)%1; drop([-70,-56,-34,-20,22,36,56,71][i]+3*Math.sin(a+i),-14-u*54,(1-u)*2+0.5); }
    for (const d of [1,-1]) for (let i = 0; i < 4; i++) outline(E(d*(5+i*8),3+Math.sin(a+i)*0.8,5.4-i*0.7,4-i*0.4),foam,() => paint(E(d*(5+i*8)-1,2,3-i*0.4,1.6),white),line);
  },
};
const liveWings = (look, f) => LIVING[look] && spr('live/' + look + '/' + f, () => sprite(190, 136, 95, 118, () => LIVING[look](f/LIVE_F*Math.PI*2,f)));

function costume(cls, adv, dress, skin = '') { // dress: an armor look, or "armor.head.wings.tail" with market pieces (builds.js: visibleArmor)
  const [armor, head = 0, wings = 0, tail = 0] = String(dress).split('.').map(Number);
  return { ...LOOK[cls], ...(adv && ADVANCED[cls]), ...PATH_COLORS[adv], ...(skin && SKINS[skin]), cls, adv, armor, head, wings, tail, A: armor ? (ARMOR[armor] || ARMOR[5]) : CLOTH[cls] };
}
// The same stride drives both the normal pose and the feet under a moving attack.
function legs(K, state, f) {
  if (state === 'shield' || state === 'march') {
    const phase = f * Math.PI / 4, walking = state === 'march';
    const step = walking ? Math.sin(phase) : 0, lift = walking ? 2.1*Math.cos(phase) : 0;
    leg(4+step*2,.32+step*.4,Math.max(0,lift),K,true);
    leg(-5-step*2,-.45-step*.36,Math.max(0,-lift),K,false);
  } else if (state === 'skyhop') {
    leg(2,1.1,3.5,K,true);
    leg(-3,-1.05,2,K,false);
  } else if (state === 'run') {
    const a = f / RUN_F * Math.PI * 2, step = Math.sin(a), lift = 3.5 * Math.cos(a);
    leg(1.2 + 2.6*step, step*0.9, Math.max(0,lift), K, true);
    leg(-1.8 - 2.6*step, -step*0.9, Math.max(0,-lift), K, false);
  } else if (state === 'evade') {
    const bend = [0.48, 1, 0.84, 0.35][f];
    leg(3, 0.94*bend, 1.4*bend, K, true);
    leg(-4, -1.29*bend, 0.36, K, false);
  } else if (state === 'strike') {
    const weight = Math.sin(f * Math.PI / (SWING_F-1));
    leg(4.6+weight, 0.25+0.43*weight, 0, K, true);
    leg(-4.6, -0.21-0.46*weight, 0, K, false);
  } else if (state === 'jump') {
    leg(3, [0.7,1.05,0.63,0.22][f], [0,2.1,1.4,0][f], K, true);
    leg(-4, [-0.8,-0.65,-0.5,-0.36][f], [0,0.2,0.5,0.1][f], K, false);
  } else {
    const angle = state === 'hurt' ? 0.4 : state === 'stance' && K.cls === 'knight' ? 0.3 : 0;
    leg(4.5,angle,0,K,true);
    leg(-5.45,-angle,0,K,false);
  }
}
function footwork(cls, state, f, tier, adv, armor, wcol = '', skin = '') {
  return spr(outfit(cls,tier,adv,armor,wcol,skin) + 'feet/' + state + f,
    () => sprite(36, 22, 18, 18, () => legs(costume(cls,adv,armor,skin),state,f)));
}

// Use a separate cache key per outfit so an equipment change updates every pose.
function hero(cls, st, f = 0, tier = 0, adv = false, armor = 0, upper = false, wcol = '', skin = '') {
  const path = adv;
  return spr(outfit(cls,tier,adv,armor,wcol,skin) + st + '/' + f + (upper ? '/upper' : ''), () => { const K = costume(cls,adv,armor,skin), wide = GRAND[K.wings] ? 38 : (K.wings && !LIVING[K.wings]) || K.tail ? 16 : 0; return sprite(116 + wide * 1.5, 98 + (wide > 16 && 26), 48 + wide, 76 + (wide > 16 && 18), () => {
    const tint = wcol || BLADES[tier];
    let bob = 0, ba = -0.29, fa = { knight: 0.54, ranger: 1.26, mage: 1.05 }[cls], th = { knight: 0.71, ranger: 0.37, mage: 0.14 }[cls];
    let wav = 0, eye = 0, dx = 0, trail = null, pull = 0, arrow = false, flare = 0, lean = 0;
    if (st === 'idle' || st === 'blink') { const a = f / IDLE_F * 6.2832; bob = 0.45 - 0.45 * Math.cos(a); wav = 0.5 - 0.5 * Math.cos(a - 0.9); eye = st === 'blink' ? 1 : 0; }
    if (st === 'run') {
      const a = f / RUN_F * Math.PI * 2, step = Math.sin(a);
      bob = 0.25 - step * step * 1.7; ba = step * 1.2; fa -= step * 0.43;
      wav = 3.5 + Math.sin(a * 2 - 0.8) * 1.4; lean = 0.085;
      th += Math.sin(a - 0.4) * 0.14;
    }
    if (st === 'jump') {
      ba = [-0.65, -1.12, -1.3, -0.92][f];
      lean = [0.09, 0.04, -0.02, -0.04][f]; wav = [2, 3.3, 1.1, -2.3][f];
      fa += [0.12, 0.55, 0.78, 0.44][f]; th += [0.08, 0.12, 0.03, -0.13][f];
    }
    if (st === 'hurt') { eye = 2; ba = 2.2; fa = 1.6; dx = -1; wav = 2; }
    const follow = st === 'follow', finisher = st === 'finisher', third = st === 'third';
    const lift = st === 'lift', signature = st === 'signature';
    const striking = st === 'atk' || st === 'cast' || follow || finisher || third || lift || signature;
    if (striking) {
      const t = f / (SWING_F - 1), q = t * 3, TH = [-1.25, 0.63, 1.72, 1.96]; // q runs along four key poses
      eye = 3; dx = Math.sin(t * Math.PI) * 2.2; lean = lerpA([-0.11,0.04,0.16,0.07], q); wav = 3 * Math.sin(t * Math.PI);
      if (cls === 'knight') { fa = f === 1 ? 2.53 : lerpA([4.15, 2.4, 1.72, 1.3], q); th = f === 1 ? 0.27 : lerpA(TH, q); trail = f ? [lerpA(TH, Math.max(0, q - 0.9)) - (f > 1 ? 0.3 : 0), th] : null; }
      if (cls === 'ranger') { fa = 1.55; th = 0.18; ba = lerpA([1.2, 1.5, 0.9, 0.5], q); arrow = q < 1.4; pull = arrow ? 3 + q * 2.2 : 0; }
      if (cls === 'mage') { fa = lerpA([1.0, 1.5, 1.75, 1.3], q); th = lerpA([0.3, 0.9, 1.15, 0.7], q); flare = lerpA([0, 1, 2, 1], q) + (st === 'cast' ? 1 : 0); ba = 0.6; }
      if (follow || finisher) {
        const power = Math.sin(t*Math.PI);
        lean = lerpA([0.16,-0.09,-0.14,0.06],q);
        bob = 1.7 - 3.5*power; dx = 1 + 2.4*power; wav = 4.7*power;
        if (cls === 'knight') {
          const arc = [2.06,1.57,0.02,-0.67];
          fa = lerpA([0.89,1.65,2.24,2.86],q);
          th = lerpA(arc,q);
          trail = f ? [th,lerpA(arc,Math.max(0,q-0.9))] : null;
        } else if (cls === 'ranger') {
          th = lerpA([-0.12,-0.36,-0.15,0.2],q);
          fa = 1.29 + 0.55*power;
          ba = finisher ? -1.4*power : 1.5-1.95*power;
          arrow = f < 2 && !finisher; pull = arrow ? 6-f : 0;
        } else {
          th = lerpA([1.22,0.65,-0.24,0.23],q);
          fa = lerpA([1.4,1.76,2.12,1.2],q);
          ba = -0.85*power; flare = 3*power;
        }
      }
    }
    if (st === 'climb') {
      const k = f ? 1 : -1;
      for (const s of [-1,1]) {
        leg(s*3,0,1+s*k,K,false);
        const y = -47 + s*k*4 - (cls === 'mage' ? 5 : 0);
        outline(R(s*2-2,y,4,-y-19),K.sash);
        outline(E(s*2,y-1,2.65),K.boots, () => paint(E(s*2-0.5,y-2,1.42,0.78),'#e59651'));
      }
      torso(K,true);
      if (cls === 'knight') {
        outline(Q(-7,-20, [7,-20], [9,-6], [0,-1,-9,-6]), K.sash, () => {
          C(-9,-8,0,-4,9,-8,K.A.trim,1);
          star(0,-12,3.4,K.A.trim);
        });
      }
      at(0,k*0.6,k*0.042, () => { head(K,0,wav,true); headdress(K); });
      return;
    }
    if (path === 'lord') {
      const thrust = striking ? Math.sin(f / (SWING_F - 1) * Math.PI) : 0;
      th = 0.59 + thrust * (follow ? 1.06 : 0.8); fa = 0.68 + thrust * 0.48; trail = null;
    }
    if (path === 'assassin') {
      const punch = striking ? Math.sin(f / (SWING_F - 1) * Math.PI) : 0;
      if (follow) {
        fa = 0.95 - punch * 0.62; ba = -0.35 + punch * 2.18; dx += punch * 2.4; lean += 0.06 + punch * 0.14;
      } else {
        fa = 1.06 + punch * 1.18; ba = -0.45 - punch * 0.56; dx += punch * 2.0; lean += 0.05 + punch * 0.12;
      }
    }
    if (path === 'warlock') { fa = 1.3; th = 0.25; }
    if (lift || signature || st === 'cast') {
      const q = f * 3 / (SWING_F - 1), accent = Math.sin(q * Math.PI / 3);
      const arc = (...angles) => lerpA(angles, q);
      if (lift || signature) {
        trail = null;
        wav = arc(1,6,3,.5); dx = arc(-1,2,3,0);
        bob = arc(1,-1.9,-.8,0); lean = arc(-.12,.04,.12,0);
      }
      if (cls === 'knight' && lift) { // Drive the hilt down, then rise out of the crouch.
        fa = arc(2.45,1.65,.81,1.06);
        th = arc(.5,1.98,2.18,1.05);
        if (path==='lord') th = arc(.37,1.68,1.71,.66);
        bob = arc(-2,3.3,2,0); lean = arc(-.12,.24,.19,0);
        ba = arc(-.5,-1.3,-.53,-.36);
      } else if (cls === 'knight' && signature) {
        fa = arc(1.8,1.34,1.18,.78); th = arc(1.3,1.1,.85,.65);
        lean = arc(.14,.27,.22,.03); wav = arc(2,5,6,1);
        ba = -1.4; bob = 1.4*accent;
      } else if (path === 'assassin') {
        // Sidearm whip-throw for Moon Shuriken (lift), rapid double claw beats (cast) and low cross cut (signature).
        if (lift) {
          fa = arc(0.32, 1.56, 1.98, 1.12);
          ba = arc(0.86, -0.42, -1.32, -0.42);
          lean = arc(-0.1, 0.14, 0.24, 0.04);
          dx = arc(-0.8, 2.2, 3.0, 0.2);
          bob = arc(-0.4, 1.4, 0.9, 0);
        } else {
          fa = arc(2.32, 1.48, 0.42, 1.08);
          ba = signature ? arc(-1.45, 1.9, 2.04, -0.55) : arc(-0.8, -1.15, 1.72, -0.24);
          lean = arc(-0.12, 0.24, 0.36, 0.05);
          bob = signature ? 3.6 * accent : -1.2 * accent;
        }
      } else if (cls === 'ranger') {
        // Aim Rain upwards. Comet Arrow throws the archer's weight onto the back foot.
        const up = lift ? .91 : 0;
        fa = 1.6+up-.23*accent; th = -up+arc(.05,-.09,0,.23);
        ba = arc(1.6,-1.21,-.68,.31)+up;
        arrow = f===0; pull = arrow ? 8 : 0;
        dx = (signature ? -2 : -1)*accent; lean = (signature ? -.12 : -.09)*accent;
      } else if (cls === 'mage') {
        const high = lift || signature;
        fa = high ? arc(1.6,2.32,2,1.18) : arc(1.8,1.49,.86,1.05);
        ba = arc(-.7,-2.65,-1.65,-.37);
        th = high ? arc(.55,.31,.37,.68) : arc(.15,1.34,1.07,.4);
        lean = high ? -.11*accent : .14*accent;
        flare = arc(1,3,1.8,.15);
        bob = -(signature ? 4 : 1.8)*accent;
      }
    }
    // The last basic swing lands low. X retains its rising cut or overhead release.
    if (third) {
      const q = f*3/(SWING_F-1), key = (...values) => lerpA(values,q);
      bob = key(1.8,-3.5,2.4,.3); dx = key(-.9,-.5,3.6,.2);
      lean = key(-.09,-.13,.25,.03); wav = key(1.5,5,7,.6); eye = 3;
      if (path === 'lord') {
        // Braced lance coil back into an explosive forward lunge thrust.
        fa = key(.1,.55,1.82,.85); ba = key(-.6,.2,-1.35,-.25);
        th = key(.25,.85,1.48,.72); bob = key(1.6,.5,2.0,.3);
        dx = key(-.9,-.5,3.6,.3); lean = key(-.09,-.09,.22,.02);
        trail = null;
      } else if (cls === 'knight') {
        // Deep crouch raise into a massive overhead cleave arc.
        const swing = path === 'paladin' ? [-1.15,-.45,1.62,1.15] : [-1.35,-.62,1.92,1.28];
        fa = key(3.15,2.62,1.32,.95); ba = key(.48,.82,-1.55,-.45);
        th = lerpA(swing,q); trail = f>=1 && f<5 ? [lerpA(swing,Math.max(0,q-.95)),th] : null;
      } else if (path === 'assassin') {
        // Coiled leaping cross-slash across the torso.
        fa = key(2.75,2.25,.22,1.08); ba = key(-1.05,.25,2.22,-.14);
        bob = key(1.2,-3.5,3.2,.4); lean = key(-.09,.12,.34,.05);
      } else if (cls === 'ranger') {
        // Taut power-draw lean back, snapping the bow cleanly on release.
        fa = key(1.16,1.82,1.64,1.28); ba = key(1.2,.45,-2.0,.28);
        th = key(-.48,-.14,.32,.11); arrow = f<3; pull = arrow ? 7+f*2.2 : 0;
        lean = key(.08,.16,-.22,0); dx = key(1.2,1.4,-2.4,0);
        if (path === 'marksman') th -= .22;
      } else {
        // Dramatic levitating staff channel or Warlock tome ritual release.
        fa = key(2.38,2.78,1.12,1.04); ba = key(-.35,1.35,-1.28,-.38);
        th = path === 'warlock' ? key(-1.05,-1.32,1.32,.52) : key(-.45,.08,1.38,.55);
        flare = key(1.1,3.2,4.4,.7); bob = key(.5,-5.2,-1.8,0);
        if (path === 'warlock') { bob = key(1.2,-3.2,1.6,0); flare = key(1.0,3.0,4.2,.6); }
        if (path === 'archmage') {
          bob = key(.1,-5.5,-3.2,0); ba = key(-.65,-2.85,-1.95,-.2);
          th = key(.4,.68,1.12,.37);
        }
      }
    }
    const shield = st === 'shield' || st === 'march', gather = st === 'gather';
    if (shield) {
      const phase = f*Math.PI/4;
      bob = 1.3 + (st === 'march' ? .65*Math.cos(phase*2) : .45*Math.sin(phase));
      lean = .135; dx = -.6; eye = 3; wav = 2+Math.cos(phase);
      ba = -.85; fa = 1.83; th = path === 'lord' ? -.15 : -.36;
    } else if (gather) {
      const phase = f*Math.PI/4;
      bob = -4.7 + 1.7*Math.cos(phase); lean = -.035; wav = 2 + 1.6*Math.sin(phase);
      eye = 1; ba = -1.82 + .18*Math.sin(phase); fa = 1.91 - .14*Math.sin(phase);
      th = .3 + .06*Math.cos(phase); flare = .72 + .38*Math.sin(phase);
    } else if (st === 'skyhop') {
      lean = -.21; dx = 2; wav = 5; ba = -1.86; fa = 1.86; th = .54;
    }
    if (st === 'ride') {
      const stride = f*Math.PI/4;
      th = 1.26 + .095*Math.sin(stride); fa = 1.16 + .11*Math.cos(stride);
      lean = .17+.042*Math.sin(stride); bob = -1.65*Math.sin(stride)**2;
      wav = 4.5+Math.cos(stride); eye = 3; ba = .79;
    }
    if (st === 'evade') {
      const push = [0.56,1,0.83,0.33][f];
      lean = 0.38*push; dx = 1.8*push; bob = 2*push;
      wav = 5.1*push; eye = 3; ba = -1.46*push; fa = 0.63 + push*0.37;
      th = cls === 'knight' ? 1.44 - lean : 0.53;
    }
    const pose = fn => at(dx,bob,lean,fn);
    pose(() => {
      if (cls === 'knight') cape(K,wav,st === 'run' || st === 'jump' || st === 'evade' || st === 'ride' || signature);
      if(path==='assassin'){
        outline(Q(-3,-18,[-27,-26,-34,-15],[-26,-17,-26,-14],[-18,-21,-5,-14]),'#c62d76',()=>C(-30,-17,-19,-21,-9,-16,'#ff6f92',1.6));
        outline(Q(-7,-16,[-24,-17,-28,-7],[-20,-12,-6,-13]),'#8e1e60');
      }
      if(path==='warlock')cape(K,wav,true);
      mantle(K, wav);
      if(path!=='assassin')hairBack(K,wav);
    });
    if (st === 'ride') {
      outline(Q(-4,-9,[7,-10,6,-3],[1,2],[0,5],[-5,4],[-2,-3]),'#753032',()=>{
        paint(R(-5,-4,11,1.9),'#e68846');
        paint(E(3,-6,2.5,2),gold);
      });
      outline(Q(-4,0,[0,0],[1,3,4,3],[5,6],[-5,6]),'#653142',()=>{
        paint(R(-5,0,6,1.3),gold);paint(R(-5,4.3,10,1.3),'#e8ad46');
        paint(E(2.4,3.6,1.6,0.62),cream);
      });
    }
    else if (gather) pose(() => {
      leg(3,.45,1.25,K,true);
      leg(-4,-.32,.35,K,false);
    });
    else if (!upper) legs(K,striking ? 'strike' : st,f);
    pose(() => {
      const held = () => {
        if (path === 'lord') lance(th, tint);
        else if (path === 'warlock') at(0,0,striking ? (th-.55)*.35 : 0,() => tome(striking ? Math.PI*f/(SWING_F-1) : gather ? Math.PI*f/8 : 0, tint));
        else if (cls === 'knight') sword(tint,th,adv);
        else if (cls === 'mage') staff(tint,th,flare);
        else if (path !== 'assassin') bow(tint,th,pull,arrow);
      };
      const windup = path !== 'lord' && cls === 'knight' && (st === 'atk' || st === 'cast') && f <= 1;
      if (windup) arm(K,6.5,fa,held);
      torso(K);
      arm(K,-6.3,ba,shield ? held : path === 'assassin' ? () => gauntlet(0,0,Math.max(-1.1,Math.min(1.1,1.3-ba)),tint) : null);
      at(-6.4,-16, -ba*0.22, () => shoulder(K.A,K.armor));
      head(K,eye,wav);
      if (trail) {
        const r = st === 'cast' || finisher ? 36 : 31, c = st === 'cast' || finisher ? '#ffe9a8' : '#bcf3ff';
        const [a0,a1] = trail, mid = a0 + (a1-a0)*0.45, lvl = f === SWING_F-1 ? 0.5 : 1;
        paint(DZ(ARC(6,-16,22,r,a0,mid),0.43*lvl),c);
        paint(DZ(ARC(6,-16,21,r,mid,a1),0.84*lvl),c);
        paint(DZ(ARC(6,-16,r-4,r-1,mid,a1),lvl),white);
      }
      if (!windup) arm(K,6.5,fa,shield ? null : path === 'assassin' ? () => gauntlet(0,0,Math.max(-1.1,Math.min(1.1,1.3-fa)),tint) : gather && path === 'warlock' ? () => at(4,4,0,held) : held);
      if (shield) at(18,-19,-.1,()=>kiteShield(K));
      else if(path==='paladin') {
        if (signature) at(-2,-4,-.24,guard); else guard();
      }
      if(path==='lord')coronet();
      headdress(K);
      if(path==='warlock'){star(-6,-14,3,tint || '#ff92e5');}
    });
  }); });
}
return { spiritDeer, liveWings, LIVE_F, hero, outfit, footwork, armorIcon, SWING_F, RUN_F, IDLE_F };
}
