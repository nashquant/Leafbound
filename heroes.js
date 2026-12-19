'use strict';
// All poses share the same parts. Art coordinates are relative to the feet, facing right.
function makeHeroes(kit) {
const { at, sc, E, R, Q, P, ARC, DZ, SUB, fill, L, C, mix, lt, dk, sprite, spr } = kit;
const ink = '#301e39', gold = '#ffbf42', cream = '#fff3a2', white = '#fffdf6';
const flat = { ol: false, sh: 0 };
const paint = (shape, color) => fill(shape, color, flat);
const outline = (shape, color, inside, line = ink) => fill(shape, color, { ol: line, sh: 0, in: inside });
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
  // Night Market looks (indices 20..37), in MARKET order. Their wings and crowns are in OUTFITS.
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
function mantle(K, wave) {
  const t = K.armor;
  const flutter = Math.sin(wave * 0.85);
  if (OUTFITS[t]) return OUTFITS[t].back(flutter);
  if (t === 7) {
    for (let i = 0; i < 3; i++) at(-6,-10,0.08 + i * 0.46 + flutter * 0.1, () => {
      outline(Q(0,1, [-16,8,-28,-5], [-31,-11,-27,-15], [-25,-9,-13,-11], [-6,-12,0,1]), '#ee5032', () => {
        paint(Q(-16,-12, [-18,-5,-14,-3], [-24,-1,-31,-9], [-30,-18]), '#ffcf64');
        paint(Q(-26,-3, [-25,-6,-26,-9], [-29,-7,-28,-13], [-29,-18,-17,-14], [-24,-10,-23,-7]), cream);
        C(-21,-2,-13,1,-4,-3,'#ff9650',1.7);
        C(-29,-5,-18,5,-3,0,'#ac2642',2.6);
      },'#70203e');
    });
    return;
  }
  for (const side of [-1,1]) at(side*4,-16,side * flutter * 0.09, () => {
    sc(side,1);
    if (t === 6) {
      for (let i = 0; i < 4; i++) at(0,0,i * 0.33 - 0.17, () => {
        const x = 33 - 4*i;
        outline(Q(0,3, [x-8,6,x,-20], [x-8,-13,x-13,-13], [2,-13,0,3]), i % 2 ? '#4bcdbf' : '#a3fff0', () => {
          paint(Q(0,0, [10,0,x,-20], [10,-8,1,-7]), '#fffce5');
          C(1,1,x-9,-1,x-2,-15,'#32bfc3',1.15);
        },'#1b5570');
      });
      jewel(16,-3,2.25,'#37efff');
      star(25,-9,2.6,white);
    } else {
      outline(Q(1,4, [11,-19,22,-21], [29,-23,34,-30], [32,-19,36,-9],
        [26,-12,26,-2], [16,-6,14,5], [8,2,1,4]), '#332478', () => {
        paint(Q(1,5, [10,-17,36,-27], [27,-23,24,4], [16,-2,13,5]), '#7847d0');
        C(2,1,16,-18,34,-29,'#feaedb',1.6);
        C(26,0,24,-14,34,-29,'#ffb05d',1);
        C(13,9,17,-12,31,-24,'#e194ff',1.2);
        for (const [x,y] of [[21,-9],[13,-6],[30,-16],[21,-4]]) star(x,y,1.7,white);
      },'#321345');
      jewel(33,-28,1.8,'#ff69a5');
    }
  });
}
function headdress(K) {
  if (OUTFITS[K.armor]) return OUTFITS[K.armor].crown(K);
  if (K.armor === 6) {
    for (let i=0; i<3; i++) at(-10,-35,-1.28 + i * 0.46, () => {
      outline(Q(-1,1, [-6,-5,0,-17+i*2], [3,-7,3,-5], [3,-2,-1,1]),'#56efe2', () => {
        paint(P([0,0,-2,-8,0,-17,1,-6]),white);
      },'#17667d');
    });
    jewel(-11,-36,3.5,'#1dc3cf');
    for (let i=0;i<3;i++) paint(E(-13,-31+i*2.8,1.2),cream);
  } else if (K.armor === 7) {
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
  } else if (K.armor === 8) {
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

// Night Market looks 20 and up. back() sits behind the shoulders and beats with the cloth; crown() goes over the hair or hat.
// Keep every piece inside x -38..38 and y -66..-2, so that leaning poses stay on the canvas.
const both = (flutter, wing, x = 4, y = -16) => {
  for (const side of [-1,1]) at(side*x,y,side*flutter*0.09,() => { sc(side,1); wing(); });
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
function quills(flutter, n, width, droop, step, color, alt, light, line) { // a feathered wing: long primaries under a rounded arm
  both(flutter,() => {
    for (let i = 0; i < n; i++) at(3+i*2.6,1-i*3.1,droop-i*step,() => plume(13+i*1.5,width,i % 2 ? alt : color,light,line));
    for (let i = 0; i < n-1; i++) at(3+i*2.5,0-i*3.3,droop-0.1-i*step,() => plume(8+i*0.7,width*0.75,light,white,line));
    outline(Q(-1,4,[2,-12,15,-19],[20,-21,21,-16],[12,-10,6,4]),light,() => C(1,2,5,-11,17,-18,white,1.5),line);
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
const OUTFITS = {
  20: { // Petalcrown
    back(f) {
      both(f,() => {
        for (const [a,len,w,c] of [[0.62,21,6.5,'#ff9fc4'],[-0.02,29,8,'#ff77ad'],[-0.66,32,8.5,'#ffa9cd']]) at(0,0,a,() => outline(
          Q(0,0,[len*0.35,-w,len*0.82,-w],[len*1.06,-w*0.7,len*0.95,0],[len*1.06,w*0.6,len*0.8,w],[len*0.35,w,0,0]),c,() => {
            paint(Q(0,0,[len*0.4,-w*0.3,len*0.72,-w*0.5],[len*0.6,w*0.2,0,0]),'#fff0d2');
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
    back(f) {
      both(f,() => {
        for (const [x,y,a,n,c] of [[2,4,1.2,11,'#a6472b'],[5,3,0.72,17,'#d9602e'],[4,1,0.36,23,'#ef8a34'],[5,-3,-0.12,26,'#d9602e'],[4,-5,-0.56,27,'#f2b640'],[3,-4,-1,22,'#ef8a34'],[2,0,0.1,14,'#ffd05c'],[2,-2,-0.6,14,'#ef6a38']]) leaf(x,y,a,n,c);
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
    back(f) {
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
    back(f) {
      both(f,() => {
        bolt(-0.72,0.98); bolt(0.06,0.98); bolt(0.72,0.8);
        for (const [x,y,r,c] of [[13,-12,6.4,'#4a5293'],[16,0,5.8,'#3b417c'],[7,-13,7,'#5d67ad'],[10,-4,7.4,'#5d67ad'],[6,5,6.4,'#4a5293']]) outline(E(x,y,r),c,() => { paint(E(x-r*0.2,y-r*0.35,r*0.72,r*0.55),lt(c,0.22)); C(x-r*0.6,y-r*0.2,x-r*0.3,y-r*0.8,x+r*0.3,y-r*0.7,'#b9c6ff',0.9); },'#232651');
      });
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
    back(f) {
      at(-5,-8,f*0.1,() => {
        lash(0,0,-18,9,-25,-5,'#c8383f',4.4,'#4f142f'); C(-2,-1,-17,6,-24,-5,'#ff8a5c',1.1);
        outline(Q(-25,-3,[-33,-5,-30,-16],[-27,-11,-24,-13],[-19,-10,-21,-4]),'#ffb84d',() => C(-25,-4,-27,-8,-28,-12,cream,1),'#6b1f33');
      });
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
    back(f) {
      both(f,() => {
        for (const [a,n,c] of [[0.62,24,'#b9773f'],[0.14,29,'#d99a4c'],[-0.34,32,'#e8b25c'],[-0.8,31,'#f3c870']]) at(4,-2,a,() => outline(P([0,-2.6,n*0.8,-4.2,n,0.4,n*0.76,3.6,0,2.4]),c,() => {
          paint(P([0,-2.6,n*0.8,-4.2,n,0.4,0,-0.4]),lt(c,0.42)); L(6,1.4,n*0.8,1.8,dk(c,0.3),0.7);
          for (const x of [0.5,0.76]) { paint(E(n*x,-0.6,1.1),'#5e3a2c'); paint(E(n*x-0.2,-0.9,0.6),cream); }
        },'#4c2c2c'));
        cog(8,-2,7.4,'#d99a4c',0.15+f*0.5);
      });
    },
    crown() {
      C(-14,-35,0,-42.5,15,-37,'#3f2530',4.4); C(-14,-35.6,0,-43,15,-37.6,'#9a5b3a',2.4);
      cog(-11,-42,6.2,'#e8b25c',0.2); cog(-5,-47,3.6,'#c9814a',0.4);
      for (const [x,y,r] of [[2,-41,4.6],[11.4,-40,4]]) { outline(E(x,y,r),'#e0a24e',() => { paint(E(x,y,r*0.74),'#1f5f74'); paint(E(x,y+0.5,r*0.62,r*0.55),'#45d8dc'); paint(Q(x-r*0.5,y+0.4,[x-r*0.5,y-r*0.6,x+r*0.2,y-r*0.6],[x-r*0.2,y-r*0.2,x-r*0.5,y+0.4]),white); },'#4c2c2c'); }
    },
  },
  29: { // Snow Wolf
    back(f) {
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
    back(f) { both(f,() => { for (const [a,n,w] of [[0.95,17,4],[-1.15,25,4.4],[0.5,25,5],[-0.72,34,5.4],[0.06,31,5.6],[-0.32,37,5.8]]) shard(a,n,w,n > 30 ? '#9fe6ff' : '#78c8f5'); }); },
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
    back(f) { quills(f,6,4.6,1.05,0.34,'#fff6dc','#ffe9b4','#fffdf4','#b48a50'); },
    crown() {
      outline(SUB(E(0,-58.4,12.6,4),E(0,-58.7,9.4,2)),'#ffd457',() => { C(-12,-58.4,-6,-63,6,-62,white,1.2); C(-9,-56,0,-54,10,-56,cream,0.8); },'#8f5a26');
      for (const side of [-1,1]) at(side*12,-36,side*-0.1,() => { sc(side,1);
        for (const [a,n] of [[-0.1,8],[-0.6,10.4],[-1.1,11]]) at(0,0,a,() => plume(n,2.1,'#fff3d0',white,'#a37a3c'));
      });
      C(-12,-36,0,-42.6,13,-37,'#8f5a26',2.6); C(-12,-36.3,0,-43,13,-37.3,'#ffd457',1.4); jewel(0.8,-40.4,2,'#7fdcff');
    },
  },
  33: { // Ravenlord
    back(f) {
      quills(f,6,3.4,1.45,0.35,'#33294f','#251c3c','#5b4c86','#130c22');
      both(f,() => { for (const [x,y,a] of [[4,4,1.5],[8,4,1.2]]) at(x,y,a,() => plume(11,2.4,'#33294f','#7a66b0','#130c22')); jewel(17,-16,2,'#ff5c7a'); });
    },
    crown() {
      for (const [a,n,c] of [[-2.72,15,'#33294f'],[-2.4,19,'#3d315f'],[-2.06,20,'#33294f'],[-1.72,18,'#4b3d74']]) at(-5,-39,a,() => plume(n,2.7,c,'#7a66b0','#130c22'));
      outline(Q(-13,-35,[-4,-45,6,-43],[14,-41,20,-34],[12,-37,4,-37],[-6,-37,-13,-35]),'#3d315f',() => { C(-11,-36,-2,-44,9,-41,'#8a76c4',1.4); },'#130c22');
      outline(Q(9,-41,[16,-40,21,-33],[14,-36,8,-37.4]),'#f5b544',() => C(10,-40,15,-38.6,19,-35,cream,0.8),'#5e3128');
      paint(E(5.4,-39.8,1.9,1.7),'#130c22'); paint(E(5.6,-39.8,1.2),'#ff5c7a'); paint(E(5.2,-40.3,0.45),white);
    },
  },
  34: { // Phoenix
    back(f) {
      for (const [a,k] of [[-0.12,1],[0.32,0.94],[0.74,0.8]]) at(-5,-9,a+f*0.1,() => { sc(k);
        lash(0,0,-18,8,-27,-6,'#f0592b',2.8,'#7c1f2b'); C(-2,0,-17,5,-26,-6,'#ffd35c',1);
        outline(Q(-24,-5,[-33,-7,-29,-19],[-21,-14,-24,-5]),'#ff8a33',() => { paint(E(-27,-10,2.6,3.6),'#ffe27a'); paint(E(-27,-9.6,1.4,2),'#2bb7b0'); },'#7c1f2b');
      });
      both(f,() => outline(Q(0,5,[4,-14,15,-20],[22,-24,26,-32],[28,-25,26,-21],[31,-22,34,-26],[35,-17,29,-12],[33,-11,36,-13],[34,-4,26,-3],[28,0,31,0],[26,6,18,4],[18,7,20,9],[8,10,0,5]),'#e03a2c',() => {
        paint(Q(0,4,[7,-12,17,-17],[23,-20,25,-27],[26,-18,23,-14],[28,-15,32,-20],[29,-10,23,-7],[27,-6,30,-8],[25,0,17,0],[8,6,0,4]),'#ff8a33');
        paint(Q(0,3,[8,-8,16,-12],[21,-14,23,-19],[23,-11,18,-8],[23,-8,26,-11],[22,-3,14,-2],[7,3,0,3]),'#ffd95c'); C(2,1,8,-5,16,-9,white,1.5);
      },'#7c1f2b'));
    },
    crown() {
      for (const [x,a,k] of [[-10,-0.62,0.8],[9,0.4,0.74],[-5,-0.26,1],[5,0.1,0.94]]) at(x,-40,a,() => { sc(k);
        outline(Q(-4,3,[-7,-6,-1,-11],[1,-15,0,-19],[8,-10,4.6,3]),'#ee4a2c',() => { paint(Q(-2.6,3,[-4,-4,0,-8],[2,-11,2,-14],[6,-6,3,3]),'#ffa03a'); paint(Q(-1,3,[-1.4,-2,1,-6],[4,-2,2,3]),cream); },'#7c1f2b');
      });
      C(-13,-35.8,0,-43,14,-37,'#7c3a24',3.6); C(-13,-36.2,0,-43.4,14,-37.4,gold,2.1); jewel(0.8,-41,2.4,'#2fd0c4');
    },
  },
  35: { // Honeybee
    back(f) {
      at(-9,-9,-0.42+f*0.07,() => {
        outline(P([-18,-2.4,-24,0.4,-18,2.6]),'#4a2c22');
        outline(Q(2,-5,[-9,-10,-17,-4],[-21,0,-17,4],[-9,10,2,5]),'#ffc733',() => { paint(Q(2,-6,[-9,-11,-19,-2],[-9,-5,2,-2]),'#ffee9a'); for (const x of [-3.4,-9.4,-15]) C(x,-9,x-2.6,0,x,9,'#4a2c22',3); },'#3a2030');
      });
      both(f*1.6,() => { for (const [a,n,w] of [[0.4,23,6],[-0.5,33,9]]) at(1,-1,a,() => outline(Q(0,0,[n*0.35,-w,n*0.75,-w],[n*1.05,-w*0.8,n,0],[n*0.9,w,n*0.6,w*0.8],[n*0.25,w*0.5,0,0]),'#bfeaf5',() => {
        paint(Q(0,0,[n*0.4,-w,n*0.9,-w*0.8],[n*0.6,-w*0.1,0,0]),'#f6ffff'); C(1,0,n*0.5,w*0.2,n*0.92,-w*0.1,'#7cbcd4',0.7); C(n*0.3,0,n*0.5,w*0.7,n*0.72,w*0.6,'#7cbcd4',0.7); C(n*0.4,0,n*0.6,-w*0.7,n*0.86,-w*0.6,'#7cbcd4',0.6);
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
      both(f,() => outline(Q(0,0,[11,-4,17,4],[23,11,27,8],[22,16,14,11],[6,9,0,4]),'#f2483f',() => C(1,2,12,0,17,7,'#ffb06a',1.4),'#6d1b2d'));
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
          for (const [x,y] of [[31,-25],[32,-16],[31,-8],[25,-1],[14,3]]) C(2,1,x*0.45,y*0.8,x,y,'#e3a58c',0.6);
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
};
const dressed = armor => armor >= 6 && armor <= 8 || armor in OUTFITS;

function costume(cls, adv, armor, skin = '') {
  return { ...LOOK[cls], ...(adv && ADVANCED[cls]), ...PATH_COLORS[adv], ...(skin && SKINS[skin]), cls, adv, armor, A: armor ? (ARMOR[armor] || ARMOR[5]) : CLOTH[cls] };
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
  return spr(outfit(cls,tier,adv,armor,wcol,skin) + st + '/' + f + (upper ? '/upper' : ''), () => sprite(116, 98, 48, 76, () => {
    const K = costume(cls,adv,armor,skin), tint = wcol || BLADES[tier];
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
      at(0,k*0.6,k*0.042, () => { head(K,0,wav,true); if (dressed(armor)) headdress(K); });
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
      if (dressed(armor)) mantle(K, wav);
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
      at(-6.4,-16, -ba*0.22, () => shoulder(K.A,armor));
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
      if (dressed(armor)) headdress(K);
      if(path==='warlock'){star(-6,-14,3,tint || '#ff92e5');}
    });
  }));
}
return { spiritDeer, hero, outfit, footwork, armorIcon, SWING_F, RUN_F, IDLE_F };
}
