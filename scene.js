'use strict';
// Leafbound scenery and objects, painted once with the pixel kit and cached: sky, parallax strips, ground, platforms, props, town, portals, loot, effects.

function makeScene(kit, actors, { THEMES, ITEMS, GROUND, GEAR_CATALOG = {} }) {
const { LW, LH, wpx, INK, hash, hash2, ease, dith, rgbHex, mix, lt, dk, u32, sc, at, scan, E, R, P, Q, BL, ARC,
  U, SUB, AND, DZ, fill, D, L, C, spk, PT, hfield, rows, sprite, spr, tw, btxt } = kit;
const { EYE, WOOD, GOLD, off } = actors;
const GY = wpx(GROUND), TAU = 6.2832;
const TH = id => THEMES[id];

// ---------- sky ----------
function skyArt(id) {
  return spr('sky' + id, () => sprite(LW, LH, 0, 0, () => {
    const th = TH(id), ramp = [], sx = 480, sy = 70;
    for (let i = 0; i < 14; i++) { const t = i / 13; ramp.push(t < 0.55 ? mix(th.sky[0], th.sky[1], t / 0.55) : mix(th.sky[1], th.sky[2], (t - 0.55) / 0.45)); }
    rows(y => { const p = Math.min(1, y / GY) * 13, i = Math.floor(p); return mix(ramp[i], ramp[Math.min(13, i + 1)], Math.round((p - i) * 8) / 8); });
    if (id === 'hearth') {
      for(let i=0;i<75;i++) D(hash(i)*LW,hash(i+16)*95,'#ffcea0',i%8?1:2);
      for(const r of [80,65,51]) fill(DZ(E(345,129,r),.11),'#ffbc6c',off);
      fill(E(345,129,40),'#ffdf94',{ol:false,hi:4,sh:0});
      for(let i=0;i<34;i++) {
        const x = hash(i)*680, y = 57+hash(i+85)*103;
        fill(DZ(E(x,y,17+hash(i+1)*62,1+hash(i+2)*3),.36),'#ef8c77',off);
        fill(DZ(E(x+18,y+4,25,1),.44),'#ffc580',off);
      }
    }
    if (th.sun) {
      const c = rgbHex(th.sun);
      // A soft disk of warm light. Blend against the sky at each height to avoid concentric bands.
      const base = Array.from({ length: 92 }, (_, i) => {
        const v = i * 2 / (GY * 0.55);
        return v < 1 ? mix(th.sky[0], th.sky[1], v) : mix(th.sky[1], th.sky[2], (v - 1) * 0.55 / 0.45);
      });
      const glow = base.map(col => Array.from({ length: 64 }, (_, i) => u32(mix(col, c, (1 - i / 64) ** 3))));
      hfield(x => Math.abs(x - sx) < 110 ? 0 : LH, (x, y) => {
        const r2 = (x - sx) ** 2 + (y - sy) ** 2;
        return r2 >= 12100 ? 0 : glow[y >> 1][Math.floor(Math.max(0, Math.sqrt(r2) - 20) * 0.7)];
      });
      fill(E(sx, sy, 21), '#fffef1', off);
    }
    if (th.far === 'hills') {
      // High wisps and a low cloud bank behind the mountain silhouettes.
      for (let i = 0; i < 12; i++) {
        const x = hash(i + 72) * LW, y = 23 + hash(i) * 88;
        fill(DZ(E(x, y, 8 + hash(i + 9) * 28, 0.6 + hash(i) * 1.3), 0.22), '#ffffff', off);
      }
      for (let i = 0; i < 28; i++) {
        const x = i * 24, y = 155 + Math.sin(i * 0.52) * 10, r = 14 + hash(i) * 22;
        fill(E(x, y, r * 1.6, r), '#dcf4fa', off);
        fill(E(x + 8, y - r * 0.46, r * 0.65, r * 0.52), '#ecfbff', off);
      }
    }
    if (th.moon) {
      for (let i = 0; i < 80; i++) { const x = Math.floor(hash(i) * LW), y = Math.floor(hash(i + 50) * 190); D(x, y, i % 4 ? '#aab6dd' : '#ffffff'); if (i % 11 === 0) { D(x - 1, y, '#dfe6ff', 3, 1); D(x, y - 1, '#dfe6ff', 1, 3); } }
      fill(E(sx, sy, 40), mix(th.sky[0], '#c8d7ff', 0.12), off); fill(E(sx, sy, 30), mix(th.sky[0], '#c8d7ff', 0.28), off);
      fill(E(sx, sy, 21), '#e9eefa', { ol: false, sh: 4, shc: '#8f9bc0', in: () => { fill(E(sx - 6, sy - 5, 4, 3), '#cfd7e8', off); fill(E(sx + 7, sy + 4, 5, 4), '#cfd7e8', off); fill(E(sx + 2, sy - 9, 2), '#cfd7e8', off); } });
    }
  }));
}
function cloudArt(id, v) {
  return spr(`cl${id}${v}`, () => sprite(126, 50, 63, 40, () => {
    const th = TH(id), c = th.cloud;
    const set = [[[0, -10, 13], [-16, -7, 10], [17, -8, 11], [-6, -18, 10], [9, -19, 9], [30, -5, 7], [-29, -5, 7]], [[0, -9, 11], [-13, -6, 8], [14, -6, 9], [2, -17, 8], [25, -4, 6]], [[0, -8, 9], [-11, -5, 7], [11, -5, 7], [-2, -14, 7]]][v];
    const x0 = Math.min(...set.map(q => q[0] - q[2])), x1 = Math.max(...set.map(q => q[0] + q[2]));
    const sky = th.moon ? th.sky[1] : mix(th.sky[0], '#a197db', 0.32);
    fill(E(-4, -1, x1 + 12, 2.5), mix(c, sky, 0.14), off);
    fill(U(...set.map(([x, y, r]) => E(x, y, r)), R(x0 + 3, -8, x1 - x0 - 6, 8, 4)), c, { sh: 5, shc: sky, shf: 0.2, ol: false, in: () => {
      for (const [x, y, r] of set) fill(E(x + 2, y - 2, r * 0.78), mix(c, '#ffffff', th.moon ? 0.04 : 0.7), off);
    } });
    for (const [x, y, w] of [[x0 - 6, -6, 5], [x1, 2, 6], [x0 + 7, 4, 10]]) fill(E(x, y, w, 0.9), c, off);

  }));
}

// Distant landmarks scroll with the back hill, behind the playable platforms.
function landmarkArt(id) {
  return spr('landmark' + id, () => sprite(248, 265, 124, 180, () => {
    const roof = '#6689b8', shadow = '#94afca', sun = '#ffedcc', wall = '#e7d9c1', window = '#637fa4';
    if (id === 'town') {
      for (const side of [-1, 1]) at(0, 0, 0, () => {
        sc(side, 1);
        for (let j = 0; j < 3; j++) {
          const x = 38 + j * 26;
          fill(SUB(R(x, -29, 26, 66), U(E(x + 13, -9, 10, 13), R(x + 3, -9, 20, 49))), shadow, off);
          fill(R(x, -29, 26, 2), '#ecdfc8', off);
          for (let i = 0; i < 4; i++) fill(R(x + i * 6, -31, 3, 2), wall, off);
        }
      });
      for (let j = 0; j < 10; j++) {
        const x = j * 11 - 50, y = -40 + hash(j) * 11;
        fill(P([x - 11, y, x + 11, y, x + 5, 40, x - 6, 40]), j & 1 ? '#75a8b0' : '#80b8b2', off);
        fill(E(x, y, 14, 8), '#7ec3a5', off);
      }
      for (const x of [-29, -23, 18]) fill(R(x, -40, x === -29 ? 5 : 2, 78), '#b9e5f0', off);
      const tower = (x, y, r, h, flag) => {
        fill(R(x - r, y, r * 2, -y - 36), wall, off);
        fill(R(x - r, y, r * 0.67, -y - 36), shadow, off);
        fill(R(x + r * 0.5, y, r * 0.5, -y - 36), sun, off);
        for (let k = y + 6; k < -47; k += 12) {
          for (const dir of [-1, 1]) fill(R(x + dir * r * 0.4 - 0.9, k, 1.8, 5, 0.9), window, off);
          fill(R(x - r - 1, k + 7, r * 2 + 2, 1.5), shadow, off);
        }
        fill(R(x - r - 1, y + 1, r * 2 + 2, 3), '#f9dfb5', off);
        fill(P([x - r - 4, y + 1, x - r * 0.7, y - 6, x, y - h, x + r * 0.8, y - 6, x + r + 4, y + 1]), roof, off);
        fill(P([x, y - h, x + r * 0.8, y - 6, x + r + 4, y + 1, x + 1, y]), '#86b7d0', off);
        if (flag) {
          L(x, y - h + 1, x, y - h - 12, window, 0.85);
          fill(P([x, y - h - 11, x + 7, y - h - 9, x + 15, y - h - 10, x + 7, y - h - 5, x, y - h - 6]), '#e37e71', off);
          fill(E(x, y - h - 12, 1.3), '#f5bd73', off);
        }
      };
      tower(-12, -92, 8, 26); tower(19, -89, 7, 22); tower(3, -112, 11, 33, true);
      tower(-31, -73, 8, 25, true); tower(33, -68, 8, 21); tower(-7, -75, 13, 20);
      fill(R(-39, -52, 79, 12), wall, off);
      for (let i = -39; i < 39; i += 6) fill(R(i, -55, 3, 4), sun, off);
      for (let j = 0; j < 15; j++) fill(E(-49 + j * 7, -37 + hash(j) * 3, 8, 5 + hash(10 + j) * 7), j & 1 ? '#78ba9a' : '#9dcb8b', off);
    } else {
      fill(E(0, 60, 84, 65), '#8ac6a3', off);
      fill(P([-20, 0, -11, -62, 11, -62, 20, 0]), '#fff0ce', off);
      fill(P([-20, 0, -11, -62, 0, -62, -8, 0]), '#c5b8af', off);
      fill(R(-19, -27, 38, 3), '#ad8980', off);
      fill(R(-5, -16, 10, 17, 5), '#957c83', off);
      fill(R(2, -44, 5, 8, 2.5), window, off);
      fill(P([-18, -58, -10, -72, 0, -79, 10, -72, 18, -58]), '#c87364', off);
      fill(P([0, -79, 10, -72, 18, -58, 8, -58]), '#ffa272', off);
      for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
        const x = side * (13 + 8 * i), y = -2 + 0.13 * Math.abs(x);
        fill(E(x, y, 10, 5 + hash(i + side) * 6), i & 1 ? '#80bc8c' : '#9ccf7e', off);
      }
    }
  }));
}
function sailArt() {
  return spr('sail', () => sprite(90, 90, 45, 45, () => {
    for (let i = 0; i < 4; i++) at(0, 0, i * Math.PI / 2, () => {
      fill(P([0, -10, 0, -41, 9, -39, 5, -12]), '#fffae0', off);
      L(0, 0, 0, -42, '#966e6a', 1.7);
      L(0, -37, 8, -35.5, '#e49a70', 2);
      for (let j = 1; j < 4; j++) L(0, -10 - j * 6, 5 + j, -9 - j * 6, '#d2ac8c', 0.7);
    });
    fill(E(0, 0, 4), '#b35f4f', { ol: '#ffedbc' });
  }));
}

// A distant waterfall sits behind both rows of pillars. Only the glints and mist move.
function fallsArt(id) {
  return spr('falls' + id, () => sprite(192, 291, 96, 0, () => {
    const th = TH(id), base = th.sky[1], light = id === 'depths' ? '#53eedc' : id === 'tidewell' ? '#3fd9e0' : '#70bfff';
    const water = mix(base, light, 0.37), edge = mix(base, light, 0.52);
    for (const [x, y, w] of [[-42, 0, 6], [-32, 0, 16], [-12, 0, 3], [13, 0, 7], [26, 0, 15]]) {
      fill(R(x, y, w, 200), water, off);
      fill(R(x, y, 1, 200), edge, off);
      fill(R(x + w - 2, y, 1, 200), mix(water, base, 0.22), off);
    }
    fill(P([-96, 0, -13, 0, -32, 33, -45, 42, -42, 72, -57, 80, -61, 119, -83, 132, -96, 184]), base, off);
    fill(P([96, 0, -2, 0, 9, 38, 33, 50, 31, 72, 52, 95, 74, 145, 96, 206]), base, off);
    for (let i = 0; i < 16; i++) {
      const x = -53 + i * 7, r = 3 + hash(i) * 9;
      fill(E(x, 197, r * 1.6, r), edge, off);
    }
    fill(P([-94, 210, 94, 210, 71, 246, 92, 291, -92, 291, -73, 254]), th.midCol, off);
    fill(E(0, 211, 95, 14), water, off);
    for (let i = 0; i < 26; i++) fill(E(hash(i) * 110 - 55, 200 + hash(i + 42) * 18, 3 + hash(i + 11) * 12, 0.65), edge, off);
    for (const s of [-1, 1]) for (let j = 0; j < 6; j++) {
      const x = s * (29 + j * 11), y = 214 + 6 * hash(j), h = 21 + 48 * hash(22 + j * s);
      fill(P([x - 9, y, x - 8, y - h + 17, x + s * 6, y - h, x + 9, y - h + 20, x + 11, y]), dk(water, 0.46), off);
      fill(P([x - 8, y - h + 17, x + s * 6, y - h, x, y - 12]), mix(water, base, 0.32), off);
    }
  }));
}

// ---------- far parallax strips (tile horizontally) ----------
// The abandoned lantern road. Successive layers share the angle of the sunset.
function hearthRidge(layer, col, bot) {
  if (!layer) {
    for (let i=0;i<10;i++) for(const shift of [-LW,0,LW]) {
      const x = i*64+shift, y = 88+hash(i+11)*91, w = 56+hash(i)*62, h = bot-y;
      at(x,y,0,()=>{
        fill(P([-w,h,-w*.6,h*.36,-w*.42,h*.42,-w*.25,h*.16,-w*.2,h*.19,0,0,w*.32,h*.27,w*.42,h*.24,w,h]),col,{...off,in:()=>{
          fill(P([0,-1,7,24,-2,38,20,64,34,h,w,h,w,0]),'#ae6876',off);
          fill(P([-40,9,0,-3,50,23,19,21,28,39,7,24,4,33,-3,18,-20,34,-13,16,-34,31]),'#ffb17c',off);
          fill(P([-2,1,-11,17,-8,15,-19,33,-2,20]),'#e78f75',off);
        }});
      });
    }
    return;
  }
  // A distant procession of stone arches with suspended lanterns.
  for(let x=0;x<LW;x+=80) {
    fill(Q(x,bot,[x,186],[x+80,186],[x+80,bot],[x+70,bot],[x+70,245],
      [x+70,199,x+40,199],[x+10,199,x+10,245],[x+10,bot]),col,off);
    fill(R(x,182,80,4),'#805364',off);
    for(let j=0;j<4;j++) fill(R(x+j*20,177,7,6),col,off);
    L(x+40,196,x+40,214,col,1.5);
    fill(P([x+36,215,x+40,211,x+44,215,x+40,225]),'#ffd28a',{ol:col});
  }
  for(const x of [80,400,560]) at(x,182,0,()=>{
    const h = x===400 ? 65 : 36;
    fill(R(-15,-h,30,h),col,off);
    fill(R(9,-h,6,h),'#985e6b',off);
    for (let i=0;i<2;i++) at(0,-h-16*i,0,()=>{
      fill(R(-10,-14,20,14),col,off);
      fill(Q(-24,0,[-9,-2,0,-19],[7,-3,24,0],[19,4],[-19,4]),col,off);
      C(0,-19,7,-3,24,0,'#f9a271',1.2);
    });
    for (const dx of [-8,-1,6]) fill(R(dx,-h+8,3,11,1),'#ffa565',off);
    L(0,-h-49,0,-h-32,col,1.4);
    fill(P([0,-h-48,20,-h-44,0,-h-41]),'#bd5656',off);
  });
}
function stripArt(id, layer) {
  return spr(`st${id}${layer}`, () => sprite(LW, GY + 14, 0, 0, () => {
    const th = TH(id), col = layer ? th.midCol : th.farCol, far = th.far, bot = GY + 14;
    if (far === 'hearth') return hearthRidge(layer,col,bot);
    if (far === 'hills' && layer === 2) { // distant mountains, close to the colour of the sky
      const c = mix(th.sky[1], '#6f7fc4', 0.42), PI = Math.PI, h = x => 206 - 58 * Math.abs(Math.sin(PI * 2 * x / LW + 0.5)) - 24 * Math.abs(Math.sin(PI * 5 * x / LW + 1)) - 7 * Math.abs(Math.sin(PI * 13 * x / LW));
      const tone2 = [c, lt(c, 0.2)].map(k => [u32(k), u32(mix(k, th.sky[2], 0.55))]), snow = [u32('#cddcf6'), u32('#f6faff')];
      hfield(h, (x, y, t) => { // the sun is on the right: faces that fall to the right are lit, and only the high peaks carry snow
        const d = y - t; if (d >= 64) return tone2[0][1]; // the foot fades into the sky
        const xs = x - d * 0.45, lit = h(xs + 3) > h(xs - 3) ? 1 : 0;
        if (d / 64 > dith(x, y)) return tone2[lit][1];
        return t < 142 && d < (142 - t) * 0.55 + Math.sin(x * 1.9) + Math.sin(x * 0.7) ? snow[lit] : tone2[lit][0];
      });
    } else if (far === 'hills') {
      const base = layer ? 238 : 208, h = x => base - Math.sin(x / LW * TAU * (layer ? 3 : 2) + layer * 2) * (layer ? 20 : 28) - Math.sin(x / LW * TAU * (layer ? 7 : 5) + 1) * (layer ? 7 : 9);
      const rim = u32(lt(col, 0.3)), low = u32(dk(col, 0.1)), mid = u32(col);
      hfield(h, (x, y, t) => y < t + 2 ? rim : (y - t) / 80 > dith(x, y) ? low : mid);
      const n = layer ? 9 : 16;
      for (let k = 0; k < n; k++) {
        const x = Math.round((k + 0.15 + hash(k + layer * 9) * 0.7) * LW / n), y = h(x);
        if (x < 16 || x > LW - 16) continue;
        const cy = y + 22 + hash(k) * 10, top = h(x + 20) + 8;
        fill(scan(x - 10, cy - 5, x + 50, cy + 5, (u, v) => v >= top && ((u - x - 20) / 30) ** 2 + ((v - cy) / 5) ** 2 <= 1), lt(col, 0.14), off);
        if (layer) { fill(R(x - 1, y - 8, 2, 10), dk(col, 0.45), off); foliage([[x, y - 16, 8], [x - 7, y - 10, 6], [x + 7, y - 10, 6], [x, y - 9, 6]], dk(col, 0.14), k, { ol: false }); }
        else foliage([[x, y - 4, 5], [x + 6, y - 2, 4], [x - 6, y - 2, 4]], dk(col, 0.1), k, { ol: false });
      }
    } else if (far === 'forest') {
      const low = u32(dk(col, 0.1)); hfield(x => GY - 26 - layer * 10 - Math.sin(x / LW * TAU * 4 + layer) * 6, () => low);
      const n = layer ? 6 : 9;
      for (let k = 0; k < n; k++) {
        const x = Math.round((k + 0.2 + hash(k * 3 + layer) * 0.5) * LW / n), w = (layer ? 14 : 8) + Math.round(hash(k + 5) * (layer ? 9 : 5));
        fill(R(x, 0, w, bot), col, { ol: false, sh: 0, in: () => { fill(R(x, 0, 2, bot), lt(col, 0.14), off); fill(R(x + w - 3, 0, 3, bot), dk(col, 0.16), off); } });
      }
      const top = [];
      for (let k = -1; k <= 20; k++) { const q = (k + 20) % 20; top.push(E(k * 32 + 16 + (hash(q + layer * 7) - 0.5) * 12, (layer ? 12 : 30) + hash(q * 2 + layer) * 14, 20 + hash(q * 5) * 8)); }
      fill(U(...top, R(0, 0, LW, layer ? 14 : 30)), layer ? dk(col, 0.12) : col, { ol: false, sh: 4 });
    } else if (far === 'peaks') {
      const low = u32(dk(col, 0.08)); hfield(x => bot - 28 - Math.sin(x / LW * TAU * 3 + layer) * 9 - Math.sin(x / LW * TAU * 8 + 2) * 4, () => low);
      const n = layer ? 4 : 3;
      for (let k = 0; k < n; k++) for (const ox of [-LW, 0, LW]) {
        const x = Math.round((k + 0.5) * LW / n + (hash(k + layer * 4) - 0.5) * 40) + ox, h = (layer ? 112 : 168) * (0.7 + hash(k * 7 + layer) * 0.45), w = h * 0.8;
        fill(P([x - w, bot, x - w * 0.35, bot - h * 0.62, x - w * 0.2, bot - h * 0.58, x, bot - h, x + w * 0.3, bot - h * 0.55, x + w * 0.42, bot - h * 0.6, x + w, bot]), col, { ol: false, sh: 0, in: () => {
          fill(P([x, bot - h, x + w * 0.3, bot - h * 0.55, x + w * 0.42, bot - h * 0.6, x + w, bot, x + w * 0.2, bot, x + w * 0.08, bot - h * 0.5]), lt(col, 0.13), off);
          fill(P([x - w * 0.2, bot - h * 0.74, x, bot - h - 2, x + w * 0.2, bot - h * 0.72, x + w * 0.1, bot - h * 0.64, x + w * 0.02, bot - h * 0.7, x - w * 0.08, bot - h * 0.62, x - w * 0.14, bot - h * 0.68]), lt(col, 0.62), off);
        } });
      }
    } else { // cave pillars
      const n = layer ? 3 : 4;
      for (let k = 0; k < n; k++) {
        const x = Math.round((k + 0.5) * LW / n + (hash(k + layer * 5) - 0.5) * 50), w = (layer ? 34 : 22) + hash(k) * 16;
        fill(P([x - w, 0, x - w * 0.45, 60, x - w * 0.4, GY - 70, x - w * 0.9, bot, x + w * 0.9, bot, x + w * 0.4, GY - 70, x + w * 0.45, 60, x + w, 0]), col, { ol: false, sh: 0, in: () => { fill(R(x - w * 0.3, 0, Math.max(2, w * 0.16), bot), lt(col, 0.1), off); fill(R(x + w * 0.2, 0, w, bot), dk(col, 0.14), off); } });
      }
    }
  }));
}
function roofArt(id) { // stalactites along the cave ceiling
  return spr('rf' + id, () => sprite(LW, 84, 0, 0, () => {
    const c = TH(id).roof;
    fill(R(0, 0, LW, 7), c, off);
    for (let k = 0; k < 16; k++) { const x = 20 + k * 38 + hash(k) * 16, h = 18 + hash(k + 7) * 56, w = 6 + hash(k + 2) * 8; fill(P([x - w, 5, x + w, 5, x + 1, h]), c, { ol: lt(c, 0.12), sh: 0, in: () => fill(P([x, 5, x + w, 5, x + 1, h]), lt(c, 0.09), off) }); }
  }));
}
function canopyArt(id, layer) { // leaf ceiling of the wood
  return spr(`cn${id}${layer}`, () => sprite(LW, 70, 0, 0, () => {
    const c = TH(id).leaf[layer ? 0 : 2], list = [];
    for (let k = -1; k <= 20; k++) { const q = (k + 20) % 20; list.push([k * 32 + 16 + (hash(q + layer * 3) - 0.5) * 10, (layer ? 2 : 14) + hash(q * 3 + layer) * 12, 19 + hash(q * 7 + layer) * 8, q]); }
    foliage(list, c, layer + 3, { extra: [R(0, 0, LW, layer ? 8 : 18)], ol: layer ? undefined : false });
  }));
}

// ---------- props ----------
// A canopy has a cool underside, overlapping leaf clusters, and leaf pairs catching the light.
function foliage(list, c, seed = 0, o = {}) {
  const pink = c === '#e98794', shade = mix(c, pink ? '#90496d' : '#14495e', 0.51);
  const mid = mix(c, shade, 0.46), sun = mix(c, pink ? '#ffcda4' : '#d7ec65', 0.46), tip = lt(sun, 0.5);
  if (o.ol === false && list[0][2] <= 8) { // treetops on distant hills
    for (const [x, y, r] of list) fill(E(x, y, r), c, { ol: false, sh: 1.4, hi: 1.4, hif: 0.2, shf: 0.1 });
    return;
  }
  const crown = [], leaves = [];
  list.forEach(([x, y, r, id], i) => {
    const q = seed * 67 + (id ?? i) * 19;
    crown.push(E(x, y, r, r * 0.94));
    for (let j = 0; j < 10; j++) {
      const a = j * TAU / 10, u = Math.cos(a), v = Math.sin(a);
      const lx = x + u * r * 0.87, ly = y + v * r * 0.79, size = r * (0.23 + hash(q + j) * 0.22);
      crown.push(E(lx, ly, size, size * 0.94));
      if (v < 0.4) leaves.push([lx, ly, size, v - u * 0.28 < -0.55]);
    }
  });
  fill(U(...crown, ...(o.extra || [])), shade, { sh: 0, ol: o.ol ?? mix(shade, INK, 0.22), in: () => {
    for (const [x, y, r, lit] of leaves) fill(E(x, y, r, r * 0.94), lit ? sun : mid, off);
    list.forEach(([x, y, r, id], i) => {
      const q = seed * 37 + (id ?? i) * 13;
      fill(E(x, y - r * 0.1, r, r * 0.87), mid, off);
      for (let j = 0; j < 5; j++) {
        const lx = x + (j - 2) * r * 0.35, ly = y - r * (0.14 + hash(q + j) * 0.24);
        fill(E(lx, ly, r * 0.47, r * 0.55), c, off);
        fill(E(lx + 0.1 * r, ly - r * 0.38, r * 0.34, r * (0.16 + 0.16 * hash(q + j + 4))), sun, off);
      }
      if (r < 9) return;
      for (let j = 0; j < r * 0.72; j++) {
        const lx = x + (hash(q + j * 5) - 0.5) * r * 1.74, v = hash(q + j * 7 + 11) * 1.47 - 0.85, ly = y + v * r;
        const col = v < -0.36 ? tip : v < 0.08 ? sun : mid;
        fill(P([lx - 3, ly - 1, lx - 1, ly - 1, lx, ly + 0.5, lx + 1.2, ly - 1.4, lx + 2.7, ly - 1.6, lx + 1.5, ly + 0.4, lx, ly + 1, lx - 2, ly + 0.6]), col, off);
      }
    });
  } });
}
const PROP = {
  cairn(th,v) {
    return sprite(110,156,55,152,()=>{
      const dark = '#322841', face = '#544057', bronze = '#ac6054';
      for (const [x,w,h] of [[-26,15,26+v*6],[18,20,23+v*4],[0,22,55+v*16]]) {
        at(x,0,0,()=>{
          fill(P([-w,2,-w*.55,-h+7,2,-h,w*.56,-h+6,w,2]),face,{ol:dark,sh:4,in:()=>{
            fill(P([-w,0,-w,-h,3,-h,-1,-h*.7,4,-h*.5,-4,0]),dark,off);
            L(3,-h,w*.55,-h+6,'#ef9263',2);
            L(3,-h*.57,8,-h*.25,bronze,1);
          }});
          if (x || v!==3) return;
          fill(R(-17,-h,34,6,1),bronze,{ol:dark,hi:1});
          for(const s of [-1,1]) {
            fill(Q(0,-h,[s*17,-h-4,s*23,-h-20],[s*24,-h-6,s*15,-h+1]),bronze,{hi:1});
            fill(R(s*7-1,-h-25,2,24),dark,off);
          }
          fill(Q(-14,-h-22,[0,-h-25,0,-h-36],[4,-h-26,14,-h-22]),face,{ol:dark,hi:1});
          fill(P([0,-h-20,5,-h-10,0,-h-3,-5,-h-10]),'#ff955e',{ol:dark,hi:1});
          fill(E(0,-h-10,1.8,4),'#ffe29b',off);
        });
      }
    });
  },

  leaf(th, v) { // v: 0 round, 1 tall, 2 wide with apples, 3 big
    const big = v === 3;
    return sprite(big ? 126 : 96, big ? 172 : 134, big ? 63 : 48, big ? 166 : 128, () => {
      if (big) sc(1.3);
      const tk = th.trunk, c = th.leaf[v % 3], tall = v & 1 ? 12 : 0, cy = -61 - tall, top = -44 - tall;
      fill(P([4, top + 16, 18, top + 2, 19, top + 5, 5, top + 22]), tk); fill(P([-3, top + 24, -17, top + 12, -18, top + 15, -4, top + 30]), tk);
      fill(P([-13, 0, -6, -6, -4, top, -9, top - 12, -6, top - 14, 0, top - 4, 6, top - 16, 9, top - 14, 4, top, 6, -8, 14, 0, 7, -3, 0, 0, -6, -3]), tk, { sh: 2, in: () => {
        fill(R(-4, top, 2, -top - 6), lt(tk, 0.22), off);
        for (let k = 0; k < 9; k++) { const x = -2 + (k % 4) * 2, y = -8 - hash(k + v * 5) * (-top - 14); L(x, y, x, y - 3 - hash(k) * 5, dk(tk, 0.35)); }
        fill(E(1, top + 14, 2, 3), dk(tk, 0.5), off);
      } });
      const list = v === 2 ? [[-8, cy - 12, 15], [10, cy - 11, 15], [-24, cy + 2, 12], [25, cy + 3, 12], [-11, cy + 8, 14], [10, cy + 9, 14]]
        : [...(tall ? [[1, cy - 25, 12]] : []), [0, cy - 12, 17], [-15, cy - 5, 14], [15, cy - 7, 13], [-19, cy + 9, 12], [19, cy + 8, 13], [0, cy + 6, 16]];
      foliage(list, c, v);
      if (v === 2) for (const [x, y] of [[-20, cy + 2], [4, cy - 14], [22, cy + 6], [-5, cy + 12], [-12, cy - 14], [13, cy - 2]]) { fill(E(x, y, 2.6), '#ff5d5d', { sh: 1, ol: '#8a2f3a' }); D(x - 1, y - 2, '#ffffff'); }
      for (const [x, h] of [[-10, 4], [-8, 6], [9, 5], [11, 3]]) L(x, 0, x + (x < 0 ? -1 : 1), -h, th.grass);
    });
  },
  giant(th, v) {
    const H = GY + 26 + wpx(360); // extend the trunks above the highest forest camera
    return sprite(130, H + 6, 65, H, () => {
      const tk = th.trunk, s = v & 1 ? 1 : -1, by = -150 - (v % 3) * 30, c = th.leaf[1];
      fill(P([s * 9, by, s * 42, by - 17, s * 42, by - 22, s * 9, by - 10]), tk);
      const list = [[s * 46, by - 24, 13], [s * 33, by - 29, 10], [s * 57, by - 20, 9], [s * 45, by - 36, 9]];
      foliage(list, c, v);
      fill(P([-24, 0, -12, -12, -10, -H, 11, -H, 13, -12, 26, 0]), tk, { sh: 4, in: () => {
        fill(R(-10, -H, 3, H - 16), lt(tk, 0.14), off);
        for (let k = 0; k < 34; k++) { const x = -7 + (k % 6) * 3, y = -18 - hash(k + v * 9) * (H - 40); L(x, y, x, y - 8 - hash(k) * 16, dk(tk, 0.3)); }
        fill(E(1, -118 - v * 22, 4, 6), dk(tk, 0.5), off); fill(E(-14, -5, 9, 5), '#3f8a4a', off); fill(E(13, -3, 10, 4), '#35793f', off); fill(E(-6, -60 - v * 30, 5, 9), '#3f8a4a', off);
      } });
      for (const [vx, top, len] of [[-s * 7, -H + 30, 46 + v * 8], [s * 44, by - 14, 34]]) { C(vx, top, vx + 3, top + len * 0.5, vx - 1, top + len, '#2f7a3c'); for (let k = 1; k < 5; k++) D(vx + (k & 1 ? 1 : -2), top + len * k / 5, '#58b85c', 2, 1); }
    });
  },
  pine(th, v) {
    return sprite(72, 126, 36, 120, () => {
      fill(R(-3, -22, 6, 22), th.trunk, { sh: 1 });
      for (let j = 0; j < 4; j++) {
        const w = 26 - j * 5, y = -14 - j * 21, c = th.leaf[(j + v) % 3];
        fill(P([0, y - 34, w, y, w * 0.55, y - 3, w * 0.25, y + 3, 0, y - 2, -w * 0.3, y + 3, -w * 0.6, y - 3, -w, y]), c, { sh: 3, in: () => { fill(P([-1, y - 30, -w * 0.45, y - 8, -w * 0.2, y - 9, 1, y - 22]), lt(c, 0.22), off); spk(-w, y - 30, w * 2, 30, dk(c, 0.3), 0.03, j + v, 2, 1); } });
      }
    });
  },
  crystal(th, v) {
    return sprite(84, 96, 42, 90, () => {
      const c = ['#7fe3ff', '#c59bff', '#8fffd8'][v % 3];
      fill(E(0, -3, 22, 6), th.stone, { sh: 2 });
      const gem = (p, col, lx) => fill(P(p), col, { sh: 2, in: () => { fill(P([p[0], p[1], p[2], p[3], p[4], p[5], lx, 0]), lt(col, 0.35), off); } });
      gem([-17, -2, -21, -22, -14, -29, -8, -2], dk(c, 0.15), -13); gem([6, -2, 10, -30, 17, -37, 22, -22, 17, -2], lt(c, 0.1), 11); gem([-9, -2, -13, -44, -4, -58, 5, -42, 7, -2], c, -3);
      D(-7, -46, '#ffffff', 1, 6); D(12, -30, '#ffffff', 1, 4);
    });
  },
  tide(th, v) {
    return sprite(88, 104, 44, 98, () => {
      const h = 44 + (v % 3) * 14, coral = ['#4ee8dc', '#ff9080', '#70c8ff', '#72f5c0'][v % 4];
      fill(E(0, -3, 24, 6), '#10273b', { sh: 2 });
      // Wet sea-carved basalt spire with dripping ledges and barnacles.
      fill(P([-18, -2, -14, -h * 0.68, -5, -h, 6, -h * 0.85, 14, -h * 0.45, 19, -2]), '#1a3f56', { sh: 3, in: () => {
        fill(P([-12, -2, -10, -h * 0.65, -4, -h + 2, 1, -2]), '#2b617a', off);
        for (let k = 0; k < 5; k++) D(-8 + k * 4, -8 - (k * 9) % Math.max(12, h - 14), '#57b8c9', 2, 1);
      } });
      // Swaying bioluminescent kelp fronds rising behind the stone.
      for (const [kx, kh] of [[-12, h + 10], [11, h * 0.78 + 8]]) {
        C(kx, -4, kx + (v & 1 ? 6 : -6), -kh * 0.55, kx + (v & 1 ? -4 : 4), -kh, '#1b7a78', 3);
        C(kx, -4, kx + (v & 1 ? 6 : -6), -kh * 0.55, kx + (v & 1 ? -4 : 4), -kh, '#5de6d4', 1.2);
      }
      // Sea-coral fan & glowing pearl nodules at the wet base.
      for (const [cx, cy, r] of [[-11, -11, 4], [-5, -16, 4.5], [10, -12, 3.8], [15, -7, 3]]) {
        fill(E(cx, cy, r, r * 0.8), coral, { ol: '#113047', sh: 1 });
        D(cx - 1, cy - 1, '#eaffff');
      }
    });
  },
  rock(th, v) {
    return sprite(96, 126, 48, 120, () => {
      const h = 62 + v * 13, c = th.stone;
      fill(P([-36, 0, -22, -h * 0.6, -7, -h, 8, -h * 0.62, 23, -h * 0.8, 38, 0]), c, { sh: 4, in: () => {
        fill(P([-7, -h, 8, -h * 0.62, 3, 0, -16, 0]), lt(c, 0.16), off); fill(P([-14, -h * 0.82, -7, -h - 1, 2, -h * 0.84, -3, -h * 0.74, -9, -h * 0.8]), '#e8eef8', off);
        L(-18, -h * 0.4, -12, -h * 0.2, dk(c, 0.35)); L(12, -h * 0.4, 17, -h * 0.15, dk(c, 0.35));
      } });
    });
  },
};
const propArt = (id, v) => spr(`pr${id}${v}`, () => PROP[TH(id).tree](TH(id), v));
function bushArt(id, v) {
  return spr(`bu${id}${v}`, () => sprite(56, 36, 28, 32, () => {
    const th = TH(id), c = th.leaf[v % 3], list = [[-13, -6, 9], [0, -11, 12], [13, -7, 10], [-5, -4, 8], [7, -3, 8]];
    foliage(list, c, v + 20, { extra: [R(-20, -5, 40, 5)] });
    if (th.flowers) [[-12, -10], [3, -17], [14, -9]].forEach(([x, y], i) => { const f = ['#ff7fa8', '#ffd23f', '#ffffff'][(i + v) % 3]; D(x - 1, y, f, 3, 1); D(x, y - 1, f, 1, 3); D(x, y, '#e0913a'); });
  }));
}
function flowerArt(v, f) { // small plants on the ground line; f sways them
  return spr(`fl${v}${f}`, () => sprite(14, 22, 7, 20, () => {
    if (v > 3) { for (const [x, h] of [[-3, 5], [0, 8], [3, 6]]) L(x, 0, x + (h > 6 ? f : 0), -h, '#3f9a45'); return; }
    const c = ['#ff7fa8', '#ffd23f', '#ffffff', '#b79bff'][v], h = 9 + v;
    L(0, 0, f, -h, '#2f7a3c'); D(1, -4, '#3f9a45', 2, 1);
    D(f - 1, -h - 1, c, 3, 1); D(f, -h - 2, c, 1, 3); D(f, -h - 1, '#e0913a');
    for (const [i, j] of [[-2, -1], [2, -1], [0, -3], [0, 1]]) D(f + i, -h + j, mix(c, INK, 0.45));
    D(f - 1, -h - 1, c, 3, 1); D(f, -h - 2, c, 1, 3); D(f, -h - 1, '#e0913a');
  }));
}

function decoArt(id, v, f) { // small things on the ground line: v 0..3, f sways the plants
  return spr(`de${id}${v}${f}`, () => sprite(26, 24, 13, 22, () => {
    const th = TH(id), g = th.grass;
    if (th.tile === 'earth') {
      if (v === 0) for (const [x, h] of [[-6, 5], [-4, 9], [-2, 6], [0, 11], [2, 7], [4, 9], [6, 4]]) L(x, 0, x + (h > 6 ? f : 0), -h, h > 8 ? lt(g, 0.25) : x & 2 ? g : dk(g, 0.15));
      else if (v === 1) { for (const s of [-1, 1]) for (const [dx, dy] of [[7, -5], [5, -9], [2, -12]]) { C(0, 0, s * dx * 0.4, dy, s * dx + f, dy, dk(g, 0.2)); fill(E(s * dx + f, dy, 2.6, 1.6), s < 0 ? lt(g, 0.2) : g, { sh: 0 }); } }
      else if (v === 2) { fill(R(-1, -5, 3, 5), '#f3e6d0', { sh: 0 }); fill(AND(E(0, -5, 6, 5), R(-7, -11, 14, 6)), th.leaf ? '#e5484d' : '#9a8ad9', { sh: 1, in: () => { D(-3, -8, '#ffffff', 2, 1); D(2, -9, '#ffffff'); } }); fill(R(4, -3, 2, 3), '#f3e6d0', { sh: 0 }); fill(AND(E(5, -3, 3, 3), R(1, -7, 8, 4)), '#e5484d', { sh: 0 }); }
      else { fill(BL([-7, 0, -6, -5, -1, -8, 5, -6, 7, 0]), th.stone, { sh: 2, in: () => fill(E(-2, -6, 3, 1.5), lt(th.stone, 0.35), off) }); for (const x of [-8, 7, 9]) L(x, 0, x, -4, g); }
    } else if (v === 1 && th.tree === 'crystal') { for (const [x, h, c] of [[-3, 9, '#7fe3ff'], [2, 13, '#c59bff'], [6, 7, '#8fffd8']]) fill(P([x - 2, 0, x, -h, x + 2, 0]), c, { sh: 1, hi: 1 }); }
    else if (v === 1 && th.tree === 'tide') { for (const [x, h, c] of [[-4, 8, '#4be6da'], [1, 11, '#7ff6ff'], [5, 6, '#ff9885']]) { L(x, 0, x, -h, '#145568', 2); fill(E(x, -h, 2.2), c, { ol: '#113047', sh: 0 }); } }
    else { for (const [x, r] of v === 0 ? [[-5, 3], [1, 4], [6, 2.5]] : v === 2 ? [[0, 5], [-7, 2.5]] : [[-3, 2.5], [4, 3]]) fill(AND(E(x, 0, r, r * 0.9), R(-13, -12, 26, 12)), th.stone, { sh: 1, in: () => D(x - 1, -r * 0.6, lt(th.stone, 0.4)) }); }
  }));
}
function critterArt(k, f, c = '#ffffff') { // small life drawn every frame: k is fly (butterfly), bird or petal
  return spr(`cr${k}${f}${c}`, () => sprite(12, 10, 6, 5, () => {
    if (k === 'fly') { const w = f ? 2.6 : 1.2; for (const s of [-1, 1]) { fill(E(s * (w * 0.5 + 0.4), -0.8, w * 0.5, 1.7), c, { ol: mix(c, INK, 0.5), sh: 0 }); fill(E(s * (w * 0.4 + 0.4), 1.2, w * 0.4, 1), dk(c, 0.12), off); } fill(R(-0.4, -1.6, 0.8, 3.4, 0.4), INK, off); }
    else if (k === 'bird') { const u = f ? -1.6 : 1.2; C(-4, u, -2, -1.2, 0, 0, '#2c365e', 0.6); C(0, 0, 2, -1.2, 4, u, '#2c365e', 0.6); }
    else at(0, 0, f * 0.8, () => fill(E(0, 0, 1.6, 0.9), c, { ol: false, sh: 0.4, shc: '#ff9fbd', shf: 0.6 }));
  }));
}
function poofArt(f) { // a defeated monster bursts into this, 5 frames
  return spr('pfx' + f, () => sprite(60, 60, 30, 30, () => {
    const r = 5 + f * 4.5, pr = Math.max(1.5, 7.5 - f * 1.5), lvl = f < 3 ? 1 : f < 4 ? 0.6 : 0.3;
    if (!f) fill(E(0, 0, 9), '#ffffff', { ol: false, sh: 2, shc: '#b9b3c9' });
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3; fill(DZ(E(Math.cos(a) * r, Math.sin(a) * r * 0.9, pr), lvl), '#ffffff', { ol: false, sh: lvl === 1 ? 1 : 0, shc: '#b9b3c9' }); }
    if (f > 0 && f < 4) for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.8 + f * 0.2; at(Math.cos(a) * (r + 7), Math.sin(a) * (r + 7), 0, () => star(4 - f * 0.6, '#fff1a8')); }
  }));
}

// ---------- ground and platforms ----------
// One bank for the continuous floor and the floating ledges. All detail stays in the sprite cache.
function bank(th, w, floor) {
  const g = th.grass, earth = th.dirt;
  const soil = mix(earth, '#342436', .26), seam = dk(earth, .53);
  const moss = mix(g, '#143e37', .48), shade = mix(moss, INK, .36);
  const lime = mix(g, '#fff973', .40), tip = mix(lime, '#fffbd4', .42);
  const seed = w * .9, width = w + (floor ? 0 : 6), left = floor ? 0 : -3;
  const n = Math.round(width / 14), unit = width / n;
  // Offset shelves of stone. The ledge ends curve back under the sod.
  const face = [];
  for (let i = n - 1; !floor && i >= 0; i--) {
    const x = left + i * unit, bottom = 18 + hash(seed+i)*4;
    face.push([x+unit*.85,bottom+1,x+unit*.35,bottom], [x+unit*.12,bottom,x,16+hash(i)*2]);
  }
  if (floor) rows(y => y < 9 ? null : y < 36 ? soil : dk(earth, .38));
  const edge = floor ? R(0,4,w,30) : Q(left,4,[w+3,4],[w+3,12,w,17],...face,[left,10]);
  fill(edge, soil, { ol: floor ? false : seam, sh: floor ? 0 : 3, shf:.44, in: () => {
    for (let row=0; row < (floor ? 3 : 2); row++) for(let i=-1; i<n; i++) {
      const r = i + row * 89 + seed, x = left + (i + (row%2)*.5)*unit;
      const a = x-2 + hash(r+6)*6, b = x+unit-2 + hash(r+7)*6;
      const y = 4 + row*8 + hash(r+1)*4, h = 7 + hash(r)*5;
      const rock = hash(r) > .67 ? mix(earth, th.stone, .22) : hash(r) > .3 ? earth : dk(earth,.15);
      fill(Q(a,y+2, [b-4,y-2,b,y], [b+1,y+h*.52], [b-3,y+h], [a+2,y+h-1], [a-2,y+h*.58,a,y+2]),
        floor ? dk(rock,.17) : rock, { ol:false, sh:1.8, shf:.26, hi:.9, hif:.12 });
      if(hash(r+21) > .54) {
        L(a+2,y+3,a+5,y+2,lt(rock,.22),1.3);
        D(a+2,y+5,dk(rock,.25),1.6);
      }
    }
    for(let i=0; i<n; i+=2) {
      const x = left + (i+.4+hash(i+seed))*unit;
      C(x,6,x-6,14,x-4,16,dk(earth,.45),1.75);
      C(x,6,x-5,12,x-4,15,mix(earth,g,.22),1);
      if(hash(i+5)>.46) C(x-3,10,x+2,14,x+2,17,dk(earth,.33));
    }
    fill(R(left,3,width,6),seam,off);
  }});
  // Low vines give the underside an occasional asymmetrical silhouette.
  if(!floor) for(let i=1;i<n;i+=3+Math.floor(hash(i+seed)*4)) {
    const x = (i + hash(i+seed)) * unit, length = 13 + hash(i*6+seed)*16;
    C(x,5,x-3,16,x+1,length,shade,1.3);
    for(let y=9, j=0;y<length;y+=3.7,j++){
      const s = j%2 ? -1 : 1, u = x-1+(y/length)**3;
      fill(Q(u,y,[u+s*3,y-1,u+s*3.7,y+2.6],[u,y+3,u,y]), j%3 ? moss : g, {ol:false,sh:.75});
    }
  }
  const lip = [], rim = [];
  for(let x=left+width;x>left+1;x-=5) {
    const a = Math.max(left,x-5), h = 5+hash(x+seed)*4;
    lip.push([x-1,h+2,a,h-.9]);
    rim.push([x-3,h-1,a,h-2.5]);
  }
  fill(Q(left,1,[left+width,1],[left+width,5],...lip),moss,{ol:floor?false:shade,sh:1.4});
  fill(Q(left,0,[left+width,0],[left+width,3],...rim),g,off);
  L(left,1,left+width,1,lime,2);
  // Tufts blend the crisp landing line into the hanging grass.
  for(let x=left+1;x<left+width;x+=2.4){
    const h = hash(x+seed), lean = Math.sin(x*.31)*2.3;
    const high = 1.2 + h*3.7, low = 3 + hash(x*2+seed)*4;
    fill(P([x-1,1,x+lean,-high,x+1.6,1]), h>.54 ? lime : g,off);
    fill(P([x-1,2,x+lean,low,x+1,1]),h>.6 ? lime : h<.26 ? moss : g,off);
    if(h>.67) L(x-.7,.5,x+lean,-high,tip,.65);
  }
}
function groundArt(id) {
  return spr('gr' + id, () => sprite(LW, LH - GY + 8, 0, 8, () => {
    const th = TH(id), g = th.grass, dirt = th.dirt;
    const soil = y => mix(dirt, dk(dirt, 0.26), Math.round(Math.min(1, Math.max(0, (y - 12) / 56)) * 10) / 10); // the soil darkens with depth
    if (th.tile === 'earth') {
      bank(th, LW, true);
    } else {
      rows(py => { const y = py - 8; return y < 0 ? null : y < 8 ? g : y < 11 ? dk(dirt, 0.32) : soil(y); });
      fill(R(0, 0, LW, 2), lt(g, 0.36), off); fill(R(0, 8, LW, 1), mix(g, INK, 0.62), off);
      for (let x = 0; x < LW; x += 30) { fill(R(x, 3, 1, 2), dk(g, 0.3), off); fill(R(x + 12, 5, 1, 3), dk(g, 0.3), off); }
      for (let r = 0, y = 11; y < LH - GY; r++, y += 13) { // courses of stone blocks
        fill(R(0, y, LW, 1), dk(soil(y), 0.28), off); fill(R(0, y + 1, LW, 1), lt(soil(y), 0.12), off);
        for (let x = r & 1 ? 13 : 0; x < LW; x += 26) fill(R(x, y, 1, 13), dk(soil(y + 6), 0.28), off);
      }
    }
    for (let k = 0; k < 12; k++) { const x = 24 + k * 52 + hash(k) * 22, y = 18 + hash(k + 3) * 36; fill(E(x, y, 3 + hash(k + 1) * 3, 2 + hash(k + 2) * 2), th.stone, { sh: 1 }); D(x - 1, y - 1, lt(th.stone, 0.4)); }
  }));
}
function platArt(id, w) {
  return spr(`pl${id}${w}`, () => sprite(w + 12, 42, 6, 10, () => {
    const th = TH(id), g = th.grass, dirt = th.dirt, n = Math.max(2, Math.round(w / 30)), q = w / n;
    if (th.tile === 'earth') {
      bank(th, w, false);
    } else {
      fill(P([2, 6, w - 2, 6, w - 8, 13, w * 0.5, 17, 8, 13]), dirt, { sh: 2 });
      fill(R(-4, 0, w + 8, 8, 2), g, { sh: 2, hi: 1, in: () => { for (let x = 14; x < w; x += 22) L(x, 2, x + 2, 7, dk(g, 0.3)); } });
      if (id==='hearth') {
        L(-2,1,w+2,1,'#ffd697',1.6);
        for (const x of [3,w-3]) fill(P([x-3,1,x+3,1,x+3,7,x,11,x-3,7]),'#d6874e',{hi:1});
        fill(P([w/2-4,8,w/2,4,w/2+4,8,w/2,13]),'#ffbd69',{hi:1});
      }
      if (id==='vein') {
        L(0,1,w,1,'#ffe1a6',1.6);
        for (let x=5;x<w;x+=24) {
          fill(R(x-3,1,7,9,1),'#534053',{hi:1});
          fill(E(x,4,1.55),'#ffd273',off);
        }
      }
      if(id==='watch') {
        L(-1,2,w+1,2,'#fff1b0',1.2);
        for(let i=0;i<n;i++) at((i+.5)*q,9,0,()=>{
          fill(P([-4,0,0,-3.5,4,0,0,4]),'#d87558');
          fill(E(0,.1,1.5),'#ffe47f',off);
        });
      }
    }
  }));
}
function ropeArt(h) {
  return spr('rp' + h, () => sprite(18, h + 18, 9, 14, () => {
    const outline = '#493138', cord = '#dca858', lit = '#ffdf91';
    fill(R(-1.65,-3,3.3,h-1),cord,{ ol:outline,sh:.8 });
    for (let y = 0; y < h-5; y += 4) {
      L(-1.4,y+2,1.4,y,'#895132',1.2);
      L(-1.4,y+3.2,.6,y+1.6,lit,.9);
    }
    fill(E(0,h-4,2.9,3.3),cord,{ ol:outline,sh:1 });
    L(-2,h-4,1.6,h-5,lit);
    at(0,-5,.13,() => {
      fill(R(-4,-5,8,11,1.4),'#915338',{ol:outline,sh:2});
      fill(E(0,-5,4.5,1.9),'#f8c282',{ol:outline,sh:.7});
      L(-1,-5,1,-5,'#ad6944');
      for(const y of [0,2.8]){
        fill(R(-5,y-1,10,2.35,1),cord,{ol:'#704533',sh:.7});
        L(-3,y-.2,1,y-.2,lit,.65);
      }
    });
  }));
}

// ---------- town ----------
// Bellhaven's blue tiled belfry, brass bell and stone arch.
function bellTowerArt() {
  return spr('belfry', () => sprite(178, 236, 89, 231, () => {
    const gold = '#ffbe56', lit = '#ffefab', beam = '#63324a', edge = '#352442';
    const box = (x,y,w,h,col) => fill(R(x,y,w,h), col);
    const roof = (y, w, h) => {
      for (const side of [-1,1]) at(0, y, 0, () => {
        sc(side, 1);
        fill(P([0,-h, w*0.48,-h*0.36, w*0.83,-7, w,-9, w-6,0, 0,3]), side < 0 ? '#5467a6' : '#353973');
        for (let j = 1; j < 5; j++) {
          const u = j / 5;
          L(0, -h * (1-u), w*u*0.8, -h*(1-u)*0.88, side < 0 ? '#8297d4' : '#5762a3', 1.6);
        }
        L(0,0,w-4,-4,gold,2.5);
        fill(E(w-2,-8,2.4),lit);
      });
      fill(P([0,-15, 9,-4, 0,6, -9,-4]),gold);
      fill(P([0,-11, 5,-4, 0,2, -5,-4]),'#f65358',off);
    };
    box(-49,-88,98,87,'#ba817d');
    for (let j=0;j<9;j++) {
      D(-48,-84+10*j,'#895770',96,1);
      for (let i=-2;i<2;i++) D(22*i+10*(j%2),-83+10*j,'#945970',1,9);
    }
    fill(R(-30,-72,60,95,30),beam);
    fill(R(-25,-66,50,90,25),'#422845');
    for (let i=-3;i<=3;i++) D(i*7,-53,'#68334e',1,53);
    for (const side of [-1,1]) {
      const x=side*39;
      box(x-5,-171,10,91,beam); D(x-3,-164,'#dc865b',2,77);
      for (const y of [-158,-114,-96,-69,-14]) box(x-7,y,14,5,gold);
      box(x-4,-61,8,39,'#832948');
      D(x-1,-57,lit,2,30);
      box(x-9,-9,18,8,'#9e6472');
      L(x,-140,0,-168,beam,6);
    }
    box(-47,-172,94,11,beam); box(-3,-166,6,20,edge);
    fill(E(0,-111,6),'#ed7843');
    fill(Q(-25,-114,[-15,-120,-16,-136],[-15,-149,0,-150],[15,-149,16,-136],[15,-120,25,-114]),gold,{in:()=>{
      fill(E(14,-134,12,24),'#c35a45',off);
      fill(E(-8,-134,4,11),lit,off); D(-23,-120,'#ffe891',45,2);
    }});
    fill(R(-25,-116,50,5,2),gold);
    D(-22,-115,lit,31,1);
    box(-1,-220,2,25,beam);
    fill(P([0,-228,3,-221,10,-218,3,-216,0,-210,-3,-216,-10,-218,-3,-221]),lit);
    roof(-166,64,43); roof(-85,73,22);
  }));
}
// Hearthvale's mill. Its wheel has a separate anchor so it can turn without repainting the building.
function millArt(wheel = false) {
  const timber = '#7a3840', light = '#ffcf76', cream = '#fff3c3', brick = '#cc5f43', pine = '#177677';
  const paint = (s,c) => fill(s,c,off);
  if (wheel) return spr('mill/wheel',()=>sprite(100,100,50,50,()=>{
    for(let i=0;i<12;i++) at(0,0,i*TAU/12,()=>{
      fill(R(-2.4,-39,4.8,38,1),timber);
      paint(R(-1.4,-38,1.3,28),'#cf7936');
      fill(R(-8,-46,16,6,1),'#a35436',{hi:1});
    });
    fill(SUB(E(0,0,41),E(0,0,33)),'#ce7235',{hi:1.4});
    for(let i=0;i<12;i++) at(0,0,i*TAU/12,()=>fill(E(0,-37,1.6),light));
    fill(E(0,0,12),timber);fill(E(0,0,9),GOLD,{hi:1});fill(E(0,0,5),pine,{hi:1.4});
  }));
  return spr('mill',()=>sprite(208,226,91,220,()=>{
    function roof(y,w,h) {
      fill(Q(-w,y,[-w*.46,y-h*.26,0,y-h],[w*.5,y-h*.25,w,y],[0,y+10,-w,y]),brick,{sh:3,hi:1.5,in:()=>{
        paint(Q(-w,y,[-w*.46,y-h*.26,0,y-h],[-6,y-8,-w,y]),'#ff9d45');
        for(let i=0;i<4;i++) {
          const dy=y-h*i*.191-3;
          C(-w,dy-9,0,dy+11,w,dy-9,'#9a4242',1.7);
          C(-w,dy-11,0,dy+9,w,dy-11,'#ffac5b',1);
        }
      }});
      C(-w,y,0,y+10,w,y,timber,5); C(-w,y-1,0,y+9,w,y-1,light,2);
      for (const s of [-1,1]) fill(E(w*s,y,3),GOLD,{hi:1});
    }
    function window(x,y) {
      fill(U(E(x,y,9),R(x-9,y,18,18)),timber);
      fill(U(E(x,y,7),R(x-7,y,14,17)),light,{sh:1.5,in:()=>{
        paint(P([x-9,y+9,x+7,y-9,x+8,y-3,x-9,y+15]),cream);
        L(x,y-9,x,y+17,timber,1.2);L(x-8,y+3,x+8,y+3,timber,1.2);
      }});
      fill(R(x-13,y+16,26,4,1),timber);
      for(let i=-2;i<=2;i++) {
        paint(E(x+i*4.2,y+15+Math.abs(i),3,2.4),pine);
        paint(E(x+i*4.2,y+13+Math.abs(i),2.3),i%2?'#ff6580':'#fff4ad');
      }
    }
    fill(R(-72,-86,140,86,3),'#dec197',{sh:3});
    for(let i=-4;i<5;i++) fill(R(i*16-7,-17,15,17,2),'#b78665');
    fill(R(-40,-149,80,112),cream,{sh:4,in:()=>{
      for (let i=-1;i<2;i++) paint(R(i*32-2,-145,4,98),timber);
      for (let i=-1;i<=1;i+=2) L(0,-89,i*35,-128,timber,4);
    }});
    fill(R(-1,-211,2,36),timber);
    fill(Q(1,-208,[10,-213,29,-202],[24,-199,17,-200],[21,-196],[7,-201,1,-195]),'#eb4650',{hi:1});
    fill(E(0,-211,3),GOLD);
    roof(-141,55,49);
    fill(E(0,-117,24),timber,{hi:2});
    fill(E(0,-117,21),GOLD);fill(E(0,-117,18),cream);
    for(let i=0;i<12;i++) at(0,-117,i*TAU/12,()=>paint(R(-.89,-17,1.8,3),timber));
    L(0,-117,8,-126,pine,2.5);L(0,-117,-8,-121,pine,2.6);
    fill(E(0,-117,2.4),'#ea6140');
    for(const x of [-54,54])fill(R(x-3,-85,6,82),timber);
    roof(-68,79,30);
    fill(R(-51,-63,102,49,1),cream,{sh:2});
    for(const x of [-49,-16,16,49])fill(R(x-1.75,-64,3.5,52),timber);
    for(const x of [-32,32])window(x,-44);
    fill(U(E(0,-37,14),R(-14,-37,28,37)),timber);
    fill(U(E(0,-37,11),R(-11,-37,22,37)),pine,{in:()=>{
      for(let x=-8;x<11;x+=5) L(x,-48,x,0,'#125060',.8);
      paint(E(0,-34,6),light);
      L(0,-40,0,-28,timber,1);L(-6,-34,6,-34,timber,1);
      paint(E(6,-16,2),GOLD);
    }});
    fill(R(-20,-5,40,6,2),'#dc9e72');
    for(const x of [-64,39,53])for(let i=0;i<16;i++){
      const u=x+8*Math.sin(i*.54),v=-66+i*(x===39?1.4:2.8);
      paint(E(u,v,3.5,3.4),i%3?'#248459':'#8dd245');
      if(i%4===2){paint(E(u,v,2.6),'#ff7c84');paint(E(u-.4,v-.5,1.1),cream);}
    }
    fill(R(-85,-9,76,10,2),'#357a9d');
    fill(R(-86,-11,80,3,1),'#99ffef');
  }));
}
// Small props are cached independently of their moving lights and counters.
function storyArt(id) {
  return spr('story/' + id, () => sprite(82, 80, 41, 76, () => {
    const gilt='#e8a443', light='#fff1ab', iron='#375578', jade='#57e8ce';
    if (id==='pot') {
      fill(R(-9,-4,18,4,2),iron);
      fill(Q(-12,-19,[-7,-14,-8,-9],[-7,-2,0,-2],[7,-2,8,-9],[7,-14,12,-19]),'#ce7534',{sh:2,in:()=>{
        fill(E(-2,-14,6.5,9.5),gilt,off);
        L(-4,-14,-4,-9,light,1.5); C(-9,-8,0,-3,9,-8,light,1);
        L(3,-17,1,-12,INK); L(1,-12,4,-10,INK); L(4,-10,2,-4,INK);
      }});
      fill(R(-13,-21,26,5,2),gilt,{hi:1});
      for (const [x,y,c] of [[-8,-26,'#ff7197'],[-1,-32,'#fff9ee'],[7,-27,'#ffab49']]) {
        C(0,-20,x,-22,x,y,'#287547',1.6);
        fill(E(x+2,y+5,3,1.9),'#84cc42',{ol:'#27564a'});
        at(x,y,0,()=>{
          for(let i=0;i<5;i++) at(0,0,i*1.257,()=>fill(E(0,2.6,2,2.3),c,{ol:'#bb4751',sh:0}));
          fill(E(0,0,1.8),GOLD,off);
        });
      }
    } else if (id==='post') {
      fill(R(-5,-44,10,44,2),WOOD,{sh:2,in:()=>L(-3,-40,-3,-1,'#eda755')});
      fill(P([-9,-43,0,-51,9,-43,7,-40,-7,-40]),'#853848',{hi:1});
      fill(E(0,-44,2.5),gilt);
      fill(R(-13,-38,26,14,2),'#ae5e37',{sh:2,hi:1});
      for(const side of [-1,1]) {
        fill(E(side*10,-31,1.25),light,off);
        fill(P([side*4,-6,side*10,-5,side*12,0,side*3,0]),iron,{hi:1});
      }
      for(const y of [-17,-12,-7]) for(const x of [-2,1]) L(x,y,x+1,y-3,'#f4bb79');
      fill(R(-6,-23,12,3,1),'#c33b40');
    } else if (id==='stone') {
      fill(P([-16,0,-13,-20,-6,-24,10,-22,15,-17,16,0]),'#667ebc',{hi:2,sh:2});
      fill(P([-15,-17,-13,-21,-6,-25,10,-23,15,-17,7,-19,-5,-18]),'#dffbff',{ol:'#788cc6'});
      for(const x of [-7,-3,5]) L(x,-10,x+2,-15,light,1.6);
      L(-9,-6,9,-7,'#96e4ff');
    } else if (id==='gauge') {
      fill(R(-4,-60,8,60,2),iron,{sh:1.3,hi:1});
      fill(P([-6,-58,0,-69,6,-58,0,-53]),gilt);
      fill(E(0,-60,2.9),jade);
      for(let i=0;i<9;i++) L(-1,-6-i*6,i%3?5:8,-6-i*6,light,1.4);
    } else if (id==='wall') {
      fill(R(-35,-64,70,62,4),iron,{hi:2,sh:3});
      fill(R(-31,-58,62,53,1),'#192847');
      for(const x of [-33,33]) {
        fill(R(x-3,-59,6,58,1),iron,{hi:1});
        for(const y of [-60,-8]) fill(R(x-5,y,10,5,1),gilt);
      }
      fill(P([-35,-63,0,-74,35,-63,35,-60,-35,-60]),iron,{hi:1});
      fill(E(0,-66,5),gilt); fill(E(0,-66,3),jade);
      for(let c=0;c<9;c++) for(let r=0;r<(c===6?15:4+hash(c)*8);r++)
        D(-29+c*7,-12-r*3,c===6?light:'#96c3c1',4,1.2);
    } else if(id==='shelf') {
      fill(R(-30,-26,60,6,2),'#458586',{hi:1});
      for (const x of [-23,23]) {
        fill(R(x-2,-21,5,21,1),iron);
        C(x,-9,x,-19,x*.46,-20,gilt,2);
      }
      fill(R(-23,-41,10,15,3),'#ff883c',{hi:1});
      fill(E(-18,-33,2.1,5),light,off);
      for(const y of [-42,-28]) fill(R(-24,y,12,2.5,1),gilt);
      fill(R(-7,-34,13,6,2),'#d34848'); fill(R(-4,-38,6,5,1),jade);
      for(const x of [-4,3]) fill(E(x,-28,2.3),WOOD);
      fill(U(R(11,-37,6,10,2),R(11,-32,12,6,3)),'#a9593e',{hi:1});
      L(11,-36,17,-36,light,2);
    }
  }));
}
function houseArt(v) {
  return spr('ho' + v, () => sprite(136, 146, 68, 140, () => {
    const wall = ['#f7e6c4', '#eaf0f7', '#f9ecd2'][v], roof = ['#d15a42', '#4f86c4', '#5d9e58'][v], stone = '#b9ab98';
    fill(R(22, -122, 11, 28), '#b07f60', { in: () => { for (let y = -120; y < -94; y += 4) L(22, y, 33, y, '#8a5f46'); } }); fill(R(20, -125, 15, 4, 1), '#8a5f46');
    fill(R(-46, -68, 92, 68, 2), wall, { sh: 3, in: () => {
      fill(R(-48, -14, 96, 14), stone, off); L(-48, -14, 48, -14, dk(stone, 0.3)); L(-48, -7, 48, -7, dk(stone, 0.25));
      for (let x = -40; x < 48; x += 14) { L(x, -14, x, -7, dk(stone, 0.25)); L(x + 7, -7, x + 7, 0, dk(stone, 0.25)); }
      fill(R(-48, -42, 96, 3), WOOD, off); spk(-46, -66, 92, 50, dk(wall, 0.1), 0.012, v, 3, 1);
    } });
    fill(R(-48, -69, 5, 56), WOOD); fill(R(43, -69, 5, 56), WOOD);
    fill(P([-60, -64, 60, -64, 40, -114, -40, -114]), roof, { sh: 3, in: () => {
      for (let r = 0; r < 6; r++) for (let k = -8; k < 9; k++) { const x = k * 9 + (r & 1 ? 4 : 0), y = -108 + r * 8; C(x, y, x + 4, y + 6, x + 9, y, dk(roof, 0.3)); }
      fill(R(-60, -114, 120, 2), lt(roof, 0.3), off);
    } });
    fill(R(-43, -118, 86, 5, 2), dk(roof, 0.25));
    // A round attic window with carved bargeboards and brass finial.
    fill(P([-16,-77,-16,-96,0,-112,16,-96,16,-77]),wall,{sh:2});
    for (const side of [-1,1]) {
      L(0,-115,side*21,-92,'#623039',6);
      L(0,-115,side*21,-92,lt(roof,.38),3.3);
      L(side*15,-90,side*15,-78,WOOD,2.6);
      L(side*17,-64,side*41,-42,WOOD,3.5);
    }
    fill(E(0,-116,3.8),GOLD,{hi:1});
    fill(E(0,-90,9),WOOD); fill(E(0,-90,7.4),'#66bde9',{in:()=>{
      L(-8,-90,8,-90,'#fff4ce',1.5); L(0,-100,0,-81,'#fff4ce',1.6);
      L(-5,-90,-2,-94,'#afffff',1.3);
    }});
    fill(R(-18,-79,36,4,1),WOOD);
    fill(R(-58,-66,116,3,1),'#8d413b');
    for(let i=-2;i<=2;i++) {
      fill(E(i*5,-38+i*i*1.3,3.5,3.3),'#40854f');
      fill(E(i*5-1,-38+i*i*1.3,1.6),i%2?'#ff7982':'#ffd161',off);
    }
    fill(U(E(0, -28, 10), R(-10, -28, 20, 28)), '#9a6638', { sh: 2, in: () => { L(-4, -38, -4, 0, '#7a4a2a'); L(3, -38, 3, 0, '#7a4a2a'); } }); D(5, -16, GOLD, 2, 2);
    fill(R(-14, -3, 28, 3, 1), stone);
    for (const s of [-1, 1]) {
      const x = s * 29;
      fill(R(x - 14, -60, 5, 19), '#5c9a58', { in: () => { for (let y = -57; y < -42; y += 4) L(x - 14, y, x - 9, y, '#3f7a45'); } });
      fill(R(x + 9, -60, 5, 19), '#5c9a58', { in: () => { for (let y = -57; y < -42; y += 4) L(x + 9, y, x + 14, y, '#3f7a45'); } });
      fill(R(x - 8, -60, 16, 19, 1), '#8fd3ff', { sh: 0, in: () => { fill(P([x - 8, -48, x + 2, -60, x + 6, -60, x - 8, -42]), '#d6f1ff', off); L(x, -60, x, -41, '#f6f1e4'); L(x - 8, -51, x + 8, -51, '#f6f1e4'); } });
      fill(R(x - 10, -41, 20, 4, 1), WOOD);
      for (const [dx, c] of [[-7, '#ff7fa8'], [-1, '#ffd23f'], [5, '#ff7fa8']]) { D(x + dx, -44, '#3f9a45', 3, 3); D(x + dx, -46, c, 3, 2); }
    }
  }));
}
function stallArt(front) { // back: posts and barrel; front: counter, awning and sign (the shopkeeper stands between them)
  return spr('sh' + front, () => sprite(140, 128, 70, 120, () => {
    if (!front) {
      fill(R(-48, -92, 5, 92), WOOD); fill(R(43, -92, 5, 92), WOOD);
      fill(R(-68, -18, 15, 18, 3), '#a9713f', { sh: 2, in: () => { fill(R(-70, -14, 20, 2), '#5a3d28', off); fill(R(-70, -6, 20, 2), '#5a3d28', off); } });
      return;
    }
    fill(R(-50, -28, 100, 28, 2), '#c08a55', { sh: 3, in: () => { fill(R(-52, -12, 104, 12), '#a9713f', off); for (let x = -34; x < 50; x += 17) L(x, -28, x, 0, '#93653a'); } });
    fill(R(-54, -33, 108, 6, 2), '#dba86a', { sh: 1 });
    at(-34, -33, 0, () => ITEMART.hp('#e5484d')); at(-22, -33, 0, () => ITEMART.mp('#3f7fd9')); at(22, -40, 0, GEARART.armor); at(36, -41, 0, GEARART.weapon);
    const sc = [];
    for (let k = 0; k < 9; k++) sc.push(E(-56 + k * 14, -74, 7));
    fill(U(R(-62, -92, 124, 18), ...sc), '#fbf6ea', { sh: 2, shc: '#b9a58a', in: () => { for (let k = 0; k < 9; k += 2) fill(R(-63 + k * 14, -92, 14, 30), '#e5484d', off); } });
    fill(R(-63, -96, 126, 5, 2), '#a63d3d');
    for(const x of [-48,48]) {
      fill(R(x-1,-71,2,18),GOLD);
      fill(E(x,-58,4.5,6.5),'#fb8038',{hi:1.2});
      fill(E(x,-58,2.5,5.4),'#fff199',off);
      fill(R(x-4,-52,8,2),WOOD);
      fill(R(x-1,-50,2,6),'#dd3744');
    }
    for(const x of [-36,36]) {
      fill(R(x-4,-25,8,23),dk(WOOD,.1));fill(E(x,-20,1.7),GOLD);
    }
    fill(R(-25,-27,50,20,3),'#1d6665',{hi:1});
    btxt('SHOP',-11,-14,'#fff1b2');
    D(-13, -103, INK, 1, 8); D(12, -103, INK, 1, 8);
    fill(R(-22, -118, 44, 16, 3), '#9a6638', { sh: 2 }); fill(E(0,-110,6),GOLD,{hi:1.5});fill(E(0,-110,3),'#ef872e',off);
    for(const dx of [-1,1])fill(P([7*dx,-110,16*dx,-114,14*dx,-108,8*dx,-107]),'#aff268');
  }));
}
function lampArt() {
  return spr('lamp', () => sprite(30, 90, 15, 84, () => {
    fill(R(-2, -64, 4, 64), '#3a3f52'); fill(R(-6, -3, 12, 3, 1), '#3a3f52');
    fill(P([-5, -64, 5, -64, 7, -76, -7, -76]), '#ffe9a8', { sh: 0, in: () => fill(R(-2, -75, 3, 9), '#ffffff', off) }); fill(R(-8, -80, 16, 4, 1), '#3a3f52');
  }));
}
function signArt(s) {
  return spr('sg' + s, () => sprite(80, 60, 40, 54, () => {
    const w = tw(s) + 12;
    fill(R(-2, -44, 4, 44), WOOD);
    fill(P([-w / 2, -50, w / 2 - 4, -50, w / 2 + 4, -42, w / 2 - 4, -34, -w / 2, -34]), '#d9a066', { sh: 2 }); btxt(s, -w / 2 + 5, -38, '#5a3d28');
  }));
}
function fenceArt() {
  return spr('fence', () => sprite(110, 30, 4, 24, () => {
    fill(R(-2, -15, 104, 3), '#c79a5c'); fill(R(-2, -8, 104, 3), '#c79a5c');
    for (let k = 0; k < 5; k++) fill(P([k * 24, 0, k * 24, -19, k * 24 + 2, -22, k * 24 + 4, -19, k * 24 + 4, 0]), '#d9ac6e');
  }));
}

// ---------- world objects ----------
// The Drowned Vein. Repeat the mine supports behind the playfield, never at platform height.
function mineArt(hoist) {
  return spr('mine/'+hoist,()=>sprite(256,300,0,0,()=>{
    const wood='#393044', edge='#674549', rivet='#b0754d';
    for (const x of [17,239]) {
      fill(R(x-9,0,18,300),wood,{sh:3});
      for (let j=-6;j<9;j+=5) L(x+j,0,x+j,300,edge,1);
      for (let y=26;y<288;y+=70) {
        fill(R(x-11,y,22,10,1),'#1e2839');
        for (const dx of [-7,7]) fill(E(x+dx,y+4,1.4),rivet,off);
      }
      const s=x===17?1:-1;
      for (const y of [53,249]) {
        L(x,y+(y<100?56:-56),x+s*53,y,wood,13);
        L(x,y+(y<100?56:-56),x+s*53,y,edge,2);
      }
    }
    for (const y of [41,53,248]) {
      fill(R(0,y,256,10),wood,{sh:2,ol:false});
      L(0,y+1,256,y+1,edge,1.4);
      for (let i=8;i<256;i+=24) fill(E(i,y+5,1.3),rivet,off);
    }
    for (let i=0;i<3;i++) C(18,40,128,128+i*21,237,40,'#131b30',1.8);
    for (const [x,h] of [[55,101],[201,127]]) {
      L(x,59,x,h,'#101a2a',2);
      fill(R(x-6,h,12,19,3),'#ec843d',{ol:wood,sh:3});
      fill(R(x-3,h+3,6,12,2),'#ffe698',off);
      for (const y of [h,h+17]) fill(R(x-8,y,16,3,1),edge);
    }
    if (!hoist) {
      for (let i=0;i<8;i++) {
        const dx=63+i*18, top=176+hash(i)*33;
        fill(P([dx,252,dx-7,top+19,dx+5,top,dx+15,top+26,dx+13,252]),'#276271',{ol:'#192d48',sh:3});
        L(dx+4,top+6,dx+1,241,'#44909a',2);
      }
      return;
    }
    // Counterweight and a slack hoist line.
    for (const x of [98,114]) L(x,0,x,160,'#172739',2);
    fill(E(106,157,10),edge,{ol:wood,sh:2});
    fill(E(106,157,5),rivet,off);
    C(106,164,103,186,116,174,wood,4);
    C(106,164,103,185,116,174,rivet,1);
    for (let i=0;i<10;i++) fill(P([169+i*6,244,171+i*6,225-hash(i)*10,181+i*6,244]),'#488a8a',{ol:wood,sh:2});
    fill(P([161,226,237,226,227,242,172,242]),edge,{ol:wood,sh:3});
    for (const x of [182,216]) {
      fill(E(x,243,6),wood); fill(E(x,243,2.5),rivet,off);
    }
  }));
}

function mineDoor(sealed) {
  return spr('mineDoor/'+sealed,()=>sprite(80,88,40,82,()=>{
    const bronze='#c4763d', light=sealed?'#ff7042':'#4cffe0', iron='#32314e';
    fill(P([-28,0,-28,-49,-16,-65,16,-65,28,-49,28,0]),'#091229',{sh:1});
    if (sealed) {
      for (let x=-20;x<=20;x+=8) {
        fill(R(x-3,-51,6,50),iron,{sh:1});
        L(x-2,-51,x-2,-1,'#787695',1);
      }
    } else {
      for (let i=0;i<5;i++) {
        const w=22-3*i;
        fill(R(-w,-54+i*4,2*w,54-i*6,6),mix('#173a56','#69ffe5',i*.2),off);
      }
      for (let i=0;i<4;i++) {
        const w=7+i*5;
        fill(P([-w,-15+i*4,w,-15+i*4,w+4,-11+i*4,-w-4,-11+i*4]),iron,{hi:1});
      }
    }
    for (const s of [-1,1]) at(0,0,0,()=>{
      sc(s,1);
      fill(P([21,-2,21,-48,11,-59,0,-60,0,-69,16,-69,32,-51,32,0]),bronze,{hi:2,sh:3});
      fill(P([24,-2,24,-47,13,-62,0,-62,0,-66,15,-66,29,-50,29,0]),'#743745',off);
      for (const y of [-51,-26,-9]) {
        fill(R(20,y,14,9,1),iron,{hi:1});
        fill(E(27,y+4,2),GOLD,{sh:1});
      }
      fill(P([25,-3,32,-19,36,-14,33,-2]),light,{hi:2});
      if (sealed) for (let i=-5;i<=5;i++) at(i*4,-32+i*3,.62,()=>{
        fill(SUB(E(0,0,4.5,2.7),E(0,0,2.4,1)),i%2?'#aa754a':'#edba6d',{ol:'#321f35',sh:0});
      });
    });
    fill(P([-12,-63,0,-78,12,-63,0,-50]),bronze,{hi:2});
    fill(P([-7,-63,0,-73,7,-63,0,-54]),light,{hi:2,sh:3});
    if (sealed) {
      fill(SUB(E(0,-37,7,9),E(0,-37,4,6)),GOLD);
      fill(R(-10,-36,20,17,3),bronze,{hi:2,sh:3});
      fill(R(-8,-34,16,12,2),light,off);
      fill(U(E(0,-30,3),R(-1.5,-30,3,7)),iron,off);
    }
  }));
}

function foundryArt(cold) { // Bellfoundry interior bay: iron gantries, chains, kiln firebox (warm) or frosted quench pipes (cold)
  return spr('foundry/' + cold, () => sprite(256, 300, 0, 0, () => {
    const iron = cold ? '#233248' : '#32222c', edge = cold ? '#4e6f92' : '#6c4240';
    const rivet = cold ? '#9ad4ee' : '#d68c4c', brick = cold ? '#1c2b40' : '#4a262a';
    // Vertical cast-iron gantry columns & bolted flanges
    for (const x of [18, 238]) {
      fill(R(x - 10, 0, 20, 300), iron, { sh: 3 });
      for (let j = -6; j <= 6; j += 6) L(x + j, 0, x + j, 300, edge, 1);
      for (let y = 30; y < 280; y += 64) {
        fill(R(x - 12, y, 24, 9, 1), '#161728');
        for (const dx of [-8, 0, 8]) fill(E(x + dx, y + 4, 1.3), rivet, off);
      }
      const s = x === 18 ? 1 : -1;
      for (const y of [46, 248]) {
        L(x, y + (y < 100 ? 48 : -48), x + s * 48, y, iron, 11);
        L(x, y + (y < 100 ? 48 : -48), x + s * 48, y, edge, 1.8);
      }
    }
    // Overhead crane truss & floor runner beam
    for (const y of [32, 46, 248]) {
      fill(R(0, y, 256, 9), iron, { sh: 2, ol: false });
      L(0, y + 1, 256, y + 1, edge, 1.4);
      for (let i = 10; i < 256; i += 22) fill(E(i, y + 4, 1.2), rivet, off);
    }
    for (let i = 28; i < 228; i += 26) L(i, 36, i + 13, 47, edge, 1.4);
    // Heavy overhead chains
    for (const cx of [74, 182]) {
      for (let y = 55; y < 145; y += 7) fill(SUB(E(cx, y, 3.2, 4.5), E(cx, y, 1.3, 2.2)), edge, { ol: '#121322', sh: 0 });
    }
    if (!cold) {
      // Brick kiln flue & glowing firebox arch
      fill(P([90, 248, 96, 86, 160, 86, 166, 248]), brick, { sh: 3 });
      for (let y = 102; y < 244; y += 16) {
        L(96, y, 160, y, '#25141c', 1.2);
        for (let x = 104 + ((y >> 4) % 2) * 10; x < 154; x += 20) L(x, y, x, y + 16, '#25141c', 1);
      }
      fill(R(88, 82, 80, 9, 1), iron, { hi: 1 });
      for (let x = 96; x <= 160; x += 16) fill(E(x, 86, 1.3), rivet, off);
      // Glowing hearth opening with iron grate bars
      fill(U(E(128, 198, 22, 22), R(106, 198, 44, 50)), '#ff6a22', { ol: '#251218', sh: 0 });
      fill(U(E(128, 204, 16, 16), R(112, 204, 32, 44)), '#ffb942', off);
      fill(U(E(128, 212, 10, 10), R(118, 212, 20, 36)), '#fff1a6', off);
      for (let x = 112; x <= 144; x += 8) fill(R(x - 1, 180, 2.5, 68), iron, off);
      fill(R(105, 208, 46, 3), iron, off);
      // Suspended crucible ladle on left chain
      fill(P([61, 142, 87, 142, 82, 162, 66, 162]), iron, { hi: 1, sh: 2 });
      fill(R(63, 140, 22, 4, 1), '#ff9c3a', off);
      fill(R(66, 140, 16, 2), '#fff1a6', off);
    } else {
      // Frosted quench pipes & stacked chilled bell-metal ingots
      for (const px of [104, 128, 152]) {
        fill(R(px - 7, 54, 14, 194), '#2c4666', { hi: 1, sh: 2 });
        L(px - 4, 54, px - 4, 248, '#7ab6db', 1.6);
        for (const fy of [96, 154, 210]) {
          fill(R(px - 10, fy, 20, 7, 1), iron, { hi: 1 });
          fill(E(px, fy + 3, 1.3), rivet, off);
        }
      }
      // Hanging icicles off the overhead crane beam
      for (let i = 0; i < 11; i++) {
        const ix = 32 + i * 19 + hash(i) * 4, ih = 14 + hash(i + 7) * 26;
        fill(P([ix - 3.5, 54, ix + 3.5, 54, ix, 54 + ih]), '#a8e9ff', { ol: '#274c74', sh: 0 });
        L(ix - 1, 55, ix, 52 + ih * 0.7, '#effeff', 1);
      }
      // Chilled ingot pallet & frost crust at base
      fill(R(164, 218, 46, 30, 2), iron, { hi: 1 });
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
        fill(R(168 + i * 13, 222 + j * 8, 11, 6, 1), j === 0 ? '#9ed8f2' : '#5e96ba', { ol: '#1d334c', sh: 0 });
      }
    }
  }));
}

function foundryDoor(sealed) { // Bellfoundry entrance & room gate: split bronze-fire / glacier-iron arch with bell keystone
  return spr('foundryDoor/' + sealed, () => sprite(84, 92, 42, 86, () => {
    const bronze = '#c9763c', frost = '#5f90bc', iron = '#26243b';
    const warmGlow = sealed ? '#ff642c' : '#ff983c', coldGlow = sealed ? '#58c4ff' : '#7ae8ff';
    // Recessed portal arch interior
    fill(U(E(0, -46, 27, 26), R(-27, -46, 54, 46)), '#100e1c', { sh: 1 });
    if (sealed) {
      // Heavy wrought-iron furnace grate bars
      for (let x = -20; x <= 20; x += 8) {
        fill(R(x - 2.5, -58, 5, 57), iron, { sh: 1 });
        L(x - 1.5, -56, x - 1.5, -2, x < 0 ? '#8c5c4c' : '#6f90b0', 1);
      }
      for (const y of [-40, -18]) fill(R(-26, y, 52, 4), iron, { hi: 1 });
    } else {
      // Open split ember-left / frost-right gateway glow
      for (let i = 0; i < 4; i++) {
        const w = 22 - i * 4;
        fill(R(-w, -56 + i * 4, w, 56 - i * 5, 4), mix('#541f1c', '#ffaa4a', i * 0.28), off);
        fill(R(0, -56 + i * 4, w, 56 - i * 5, 4), mix('#163452', '#82eeff', i * 0.28), off);
      }
      fill(R(-3, -46, 6, 46), '#fff4dc', off);
      for (let i = 0; i < 4; i++) {
        const w = 8 + i * 5;
        fill(P([-w, -14 + i * 4, w, -14 + i * 4, w + 4, -10 + i * 4, -w - 4, -10 + i * 4]), iron, { hi: 1 });
      }
    }
    // Left warm kiln-bronze pillar & right frosted iron-slate pillar
    for (const s of [-1, 1]) at(0, 0, 0, () => {
      sc(s, 1);
      const col = s < 0 ? bronze : frost, inner = s < 0 ? '#6e3230' : '#2c4a6b', vein = s < 0 ? warmGlow : coldGlow;
      fill(P([21, 0, 21, -48, 12, -62, 0, -64, 0, -73, 17, -71, 33, -52, 33, 0]), col, { hi: 2, sh: 3 });
      fill(P([24, 0, 24, -47, 14, -64, 0, -66, 0, -70, 15, -68, 30, -50, 30, 0]), inner, off);
      for (const y of [-50, -26, -9]) {
        fill(R(20, y, 14, 8, 1), iron, { hi: 1 });
        fill(E(27, y + 4, 1.8), s < 0 ? GOLD : '#bceeff', { sh: 1 });
      }
      // Side accents: ember flue on left, jagged icicle cluster on right
      if (s < 0) fill(P([25, -4, 32, -20, 36, -14, 33, -3]), vein, { hi: 2 });
      else {
        fill(P([24, -48, 30, -48, 27, -33]), '#a4ecff', { ol: '#274b74', sh: 0 });
        fill(P([28, -24, 35, -24, 32, -8]), '#84dcff', { ol: '#274b74', sh: 0 });
      }
      if (sealed) for (let i = -4; i <= 4; i++) at(i * 4.5, -32 + i * 3, 0.58, () => {
        fill(SUB(E(0, 0, 4.4, 2.5), E(0, 0, 2.2, 1)), s < 0 ? '#e39954' : '#85c8eb', { ol: '#261b2e', sh: 0 });
      });
    });
    // Cast-bronze bell keystone crowning the arch
    fill(P([-11, -60, -8, -73, -4, -80, 4, -80, 8, -73, 11, -60, 14, -56, -14, -56]), bronze, { hi: 2, sh: 3 });
    fill(P([0, -80, 4, -80, 8, -73, 11, -60, 14, -56, 0, -56]), mix(bronze, frost, 0.48), off);
    fill(E(0, -81, 3.5, 2.5), GOLD, { sh: 1 });
    fill(E(0, -54, 3), sealed ? iron : '#fff4be', { ol: '#3b242a', sh: 0 });
    L(-7, -64, 7, -64, '#fff0b2', 1);
    if (sealed) {
      // Split ember/frost bell-seal lock at center
      fill(R(-11, -37, 22, 18, 3), iron, { hi: 1, sh: 2 });
      fill(R(-9, -35, 9, 14, 2), warmGlow, off);
      fill(R(0, -35, 9, 14, 2), coldGlow, off);
      fill(P([-4, -24, -3, -32, 3, -32, 4, -24]), iron, off);
      fill(E(0, -23, 1.5), GOLD, off);
    }
  }));
}

// The copper lintel and glass inlay are shared by the road gates and the summit sanctuary.
function portalArt(f, kind = 'road') {
  return spr('po/'+kind+'/'+f, () => sprite(80,88,40,82,()=>{
    const hearth = kind.startsWith('hearth'), shut = kind.endsWith('Locked');
    const ink = '#27203f', stone = hearth ? '#5d425a' : '#766f9d', edge = hearth ? '#a95b43' : '#b7b7de';
    const metal = {ol:ink,hi:1.2,sh:1.6}, gold = '#e99943', light = '#ffea9f';
    const gem = shut ? '#ff7946' : hearth ? '#ffe277' : '#62fff4';
    const arch = r => U(E(0,-42,r),R(-r,-42,2*r,42));
    fill(arch(26),stone,{...metal,sh:3,in:()=>{
      for(let i=-4;i<=4;i++) at(0,-42,i*Math.PI/9,()=>{
        fill(P([-4,-25,4,-25,2,-16,-2,-16]),edge,{ol:ink,hi:1,sh:2});
      });
    }});
    fill(arch(19),gold,metal);
    fill(arch(17),ink,{sh:0,ol:ink});
    if (shut) {
      for(const side of [-1,1]) at(0,0,0,()=>{
        sc(side,1);
        fill(Q(1,-58,[16,-57,16,-42],[16,0],[1,0]),'#473551',metal);
        for (const y of [-45,-16]) fill(P([1,y,16,y-4,16,y+1,1,y+5]),stone,metal);
      });
      fill(SUB(E(0,-35,6,8),E(0,-35,3.5,5.5)),light,metal);
      fill(R(-9,-34,18,14,3),gold,metal);
      fill(U(E(0,-29,2.4),P([0,-29,-2,-23,2,-23])),ink,off);
    } else {
      const colors = hearth ? ['#441e48','#822d4b','#cb4740','#ff843e','#ffe77a'] :
        ['#221955','#36309e','#5b51d1','#3cbde5','#a2fffa'];
      PT(arch(16), (x,y)=>{
        const v = (y+30)*.55, r = Math.hypot(x,v), a = Math.atan2(v,x);
        const wave = Math.sin(2*a+r*.63-f*TAU/6);
        const index = Math.floor(.3+r*.12+wave*.8+Math.max(0,y+19)*.1);
        return colors[Math.max(0,Math.min(4,index))];
      });
      for(let i=0;i<16;i++) {
        const x = hash(i+2)*27-13.5, y = -6-((hash(i+29)*42+f*7)%42);
        fill(E(x,y,.45+hash(i)*.55),'#fff',off);
      }
      at(0,-31+Math.sin(f*TAU/6)*1.5,0,()=>{
        fill(P([0,-10,1.8,-2,7,0,1.8,2,0,10,-1.8,2,-7,0,-1.8,-2]),gem,off);
        fill(P([0,-6,1,-1,5,0,1,1,0,6,-1,1,-5,0,-1,-1]),'#fff',off);
      });
    }
    for (const s of [-1,1]) at(0,0,0,()=>{
      sc(s,1);
      fill(R(18,-43,9,42),stone,metal);
      fill(R(20,-37,2,28),edge,off);
      fill(R(16,-46,13,6,1),gold,metal);
      fill(P([16,0,16,-6,20,-13,25,-13,30,-6,30,0]),stone,metal);
      fill(R(15,-4,16,4,1),edge,metal);
      fill(P([23,-19,26,-13,23,-9,20,-13]),gem,metal);
      fill(P([23,-37,25,-31,23,-24,21,-31]),gold,metal);
      // Swept horns over the hearth, small feathered wings over the roads.
      if (hearth) {
        fill(Q(13,-57,[29,-57,35,-76],[36,-55,24,-49]),gold,metal);
        fill(Q(20,-55,[29,-59,35,-76],[32,-59,20,-55]),light,off);
      } else {
        fill(Q(2,-63,[15,-63,22,-70],[21,-63,16,-61],[20,-62],[16,-55,5,-58]),gold,metal);
        C(6,-61,14,-62,19,-66,light,1.4);
      }
    });
    fill(R(-18,-3,36,3,1),shut ? stone : gem,metal);
    fill(P([0,-78,9,-66,0,-56,-9,-66]),gold,metal);
    fill(P([0,-74,5,-66,0,-60,-5,-66]),gem,metal);
    fill(P([0,-73,0,-66,-4,-66]),'#fff',off);
  }));
}
function chestArt(open) {
  return spr('ch' + open, () => sprite(34, 34, 17, 30, () => {
    const w1 = '#b1763f', w2 = '#c98f55';
    if (open) {
      fill(P([-11, -14, 11, -14, 9, -26, -9, -26]), '#7a4a2a', { sh: 1 });
      fill(R(-12, -14, 24, 14, 2), w1, { sh: 2, in: () => { fill(R(-12, -14, 24, 4), '#2a1d14', off); for (const x of [-9, 7]) fill(R(x, -14, 3, 14), GOLD, off); } });
    } else {
      fill(R(-12, -13, 24, 13, 2), w1, { sh: 2 });
      fill(U(E(0, -13, 13, 9), R(-13, -13, 26, 1)), w2, { sh: 2, in: () => fill(R(-14, -14, 28, 2), dk(w1, 0.3), off) });
      for (const x of [-9, 7]) fill(R(x, -22, 3, 22), GOLD, off);
      fill(R(-3, -16, 6, 7, 1), GOLD, { sh: 1 }); D(-1, -13, INK, 2, 2);
    }
  }));
}
const bottle = c => { fill(R(-2, -11, 4, 4), '#e8eef5', { sh: 0 }); fill(R(-3, -13, 6, 3, 1), WOOD, { sh: 0 }); fill(R(-4, -8, 8, 8, 3), '#eaf6ff', { sh: 0, in: () => { fill(R(-5, -5, 10, 6), c, off); D(-3, -4, lt(c, 0.6), 1, 3); } }); };
const ITEMART = {
  hp: bottle, mp: bottle,
  fuzz(c) { fill(U(E(-2, -4, 3.5), E(3, -5, 4), E(0, -8, 3.5)), c, { sh: 2 }); },
  shell(c) { fill(AND(E(0, -1, 6, 8), R(-7, -10, 14, 9)), c, { sh: 2, in: () => { L(0, -9, 0, -1, dk(c, 0.3)); D(-3, -6, lt(c, 0.5), 2, 1); } }); },
  thornbit(c) { fill(P([-5, -1, 4, -3, 6, -11]), c, { sh: 1 }); },
  plume(c) { fill(BL([-4, -1, -5, -8, 4, -11, 3, -3]), c, { sh: 1, in: () => L(-4, -1, 3, -10, dk(c, 0.35)) }); },
  dust(c) { fill(P([0, -11, 5, -6, 0, -1, -5, -6]), c, { hi: 1 }); D(4, -11, '#ffffff'); D(-5, -3, '#ffffff'); },
  ore(c) { fill(P([-6, -2, -4, -9, 2, -11, 6, -6, 4, -1]), c, { sh: 2, hi: 1 }); D(-1, -7, lt(c, 0.6), 2, 1); },
  feather(c) { fill(BL([-4, -1, -6, -8, 5, -11, 4, -3]), c, { sh: 1, in: () => L(-4, -1, 4, -10, '#ffffff') }); },
  bristle(c) { for (const x of [-3, 0, 3]) L(x, -1, x + 3, -11, c, 2); D(-3, -2, dk(c, 0.4), 8, 2); },
  nectar(c) {
    fill(Q(0,-13,[3,-9,5,-6],[6,0,0,0],[-6,0,-5,-6],[-2,-10,0,-13]),c,{sh:1.4,hi:.9});
    fill(Q(-1,-10,[-6,-8,-7,-13],[-2,-14,-1,-10]),'#89d943');
    fill(E(-1.9,-5,1.3,1.8),'#fffde4',off); D(1,-3,'#ffeba5',2,1);
  },
  chimebit(c) {
    fill(E(0,-11,2.5),GOLD); fill(E(0,-1,1.5),'#f2842a');
    fill(Q(-6,-2,[-3,-5,-4,-9],[0,-12,3,-9],[2,-7,6,-4],[1,-2,-6,-2]),c,{sh:1.2,hi:1});
    L(-5,-3,5,-4,'#ffe58b',1.6); L(-2,-9,-2,-6,'#ffffff');
    L(2,-9,0,-7,'#8a443d'); L(0,-7,2,-5,'#8a443d');
  },
  rimefang(c) {
    fill(Q(-6,-10,[0,-13,5,-10],[5,-3,-5,0],[-1,-6,-6,-10]),c,{sh:1.4,hi:1});
    C(-2,-10,2,-7,-3,-2,'#ffffff',1.4);
    fill(P([-6,-10,-4,-13,4,-13,5,-10,0,-8]),'#6f98ef',{in:()=>L(-5,-12,2,-12,'#eeffff')});
  },
  emberdust(c) { // Temper Dust: glowing verdant crystal shards
    fill(P([-6,-1,-4,-7,0,-12,4,-7,6,-1]),c,{sh:1.5,hi:1,in:()=>{ fill(P([0,-12,4,-7,0,-1,-2,-6]),'#d9ffe2',off); }});
    fill(P([-5,-1,-7,-5,-3,-6,-2,-1]),'#40b566',{sh:1});
    D(-1,-9,'#ffffff',2,2); D(4,-10,'#d9ffe2');
  },
  runespark(c) { // Arcane Essence: sapphire diamond rune
    fill(P([0,-13,6,-6,0,0,-6,-6]),c,{sh:1.5,hi:1,in:()=>{ fill(P([0,-13,0,0,-6,-6]),'#b5e0ff',off); fill(P([0,-9,3,-6,0,-3,-3,-6]),'#ffffff',off); }});
    D(-6,-11,'#c7ebff'); D(5,-10,'#ffffff');
  },
  voidcore(c) { // Aether Core: royal violet energy orb
    fill(E(0,-6,6),c,{sh:2,ol:'#3b1866',in:()=>{ fill(E(-1,-7,3.5),'#e6c2ff',off); fill(E(-2,-8,1.5),'#ffffff',off); }});
    C(-7,-4,0,-11,7,-8,'#f2d6ff',1.2);
  },
  mythicshard(c) { // Radiant Prism: golden-prismatic star shard
    fill(P([0,-14,4,-8,7,-6,4,-4,0,0,-4,-4,-7,-6,-4,-8]),c,{sh:1.5,ol:'#7a3d10',in:()=>{ fill(P([0,-14,0,0,-4,-8]),'#fff6b8',off); fill(P([0,-10,3,-6,0,-2,-3,-6]),'#ffffff',off); }});
    D(-6,-11,'#fff9cc'); D(6,-11,'#fff9cc');
  },
  venom_gland(c) { // Venom Gland: glowing green-violet venom sac
    fill(Q(0,-13,[3,-10,6,-6],[5,-1,0,-1],[-5,-1,-6,-6],[-3,-10,0,-13]),c,{sh:1.4,ol:'#28183a',in:()=>{ fill(E(-1.5,-7,2.2,2.8),'#d8ff9a',off); D(-2,-8,'#ffffff',1,2); fill(E(2,-3,1.6,1.2),'#6c35a8',off); }});
    fill(P([-2,-12,2,-12,1,-13,-1,-13]),'#9b5ce6',off);
  },
  bark_core(c) { // Living Barkcore: warm bark ring framing an emerald sap gem
    fill(E(0,-7,6), '#7d4d2f', { sh: 1.5, ol: '#2e1c14', in: () => { L(-4,-9,2,-11,'#b57a4a',1.2); L(3,-4,4,-8,'#4f2e1d',1.2); } });
    fill(P([0,-11,4,-7,0,-3,-4,-7]), c, { ol: '#1c4028', sh: 0, in: () => { fill(P([0,-11,0,-3,-4,-7]), '#cbff9c', off); D(-1,-8,'#ffffff'); } });
  },
  ember_heart(c) { // Ember Heart: volcanic obsidian-rimmed heart stone glowing orange/gold
    fill(P([0,-12,5,-8,6,-3,0,-1,-6,-3,-5,-8]),'#3b232a',{ol:'#1d1016',sh:0,in:()=>{ fill(P([0,-10,4,-6,0,-2,-4,-6]),c,off); fill(P([0,-8,2,-5,0,-3,-2,-5]),'#ffe885',off); D(-1,-7,'#ffffff'); }});
    D(5,-11,'#ffb85c'); D(-5,-10,'#ff7a3c');
  },
  storm_pinion(c) { // Storm Pinion: swept cyan quill with bright lightning vane
    fill(BL([-5,-1,-4,-9,5,-12,3,-3]),c,{ol:'#173d59',sh:1,in:()=>{ L(-4,-1,4,-11,'#e6ffff',1.4); L(-1,-4,2,-8,'#ffe87a',1.1); }});
    D(5,-12,'#fff9cc');
  },
  prism_core(c) { // Glassprism Core: tall hexagonal sky-glass crystal
    fill(P([0,-13,5,-9,5,-4,0,-1,-5,-4,-5,-9]),c,{ol:'#1c4569',sh:1.2,in:()=>{ fill(P([0,-13,0,-1,-5,-4,-5,-9]),'#e4fbff',off); L(0,-12,0,-2,'#ffffff',1.1); D(-2,-9,'#ffffff'); }});
    D(5,-12,'#d4f6ff');
  },
  brass_gear(c) { // Automaton Gear: toothed brass cogwheel with dark center bore
    for (const [x,y] of [[-5,-8],[3,-8],[-5,-4],[3,-4],[-1,-13],[-1,-2]]) fill(R(x,y,2,2),c,{ol:'#523018',sh:0});
    fill(E(0,-7,5),c,{ol:'#523018',sh:1.2,in:()=>{ fill(E(-1,-8,2),'#fff0a8',off); fill(E(0,-7,2),'#2c1b29',off); }});
  },
  glacier_shard(c) { // Glacier Shard: jagged ice-blue crystal cluster
    fill(P([-5,-2,-3,-10,0,-13,4,-9,6,-2]),c,{ol:'#1c3e6b',sh:1.2,in:()=>{ fill(P([-3,-10,0,-13,1,-2,-4,-2]),'#ebfbff',off); L(-1,-11,-1,-3,'#ffffff',1.2); }});
    fill(P([-6,-1,-5,-6,-2,-6,-1,-1]),'#6baee8',{ol:'#1c3e6b',sh:0});
  },
  abyss_pearl(c) { // Abyssal Pearl: teal shell cradle holding a luminous pearl
    fill(Q(-6,-6,[-5,-2,0,-1],[5,-2,6,-6],[0,-4,-6,-6]),'#246a73',{ol:'#13323b',sh:1});
    fill(E(0,-7,4.2),c,{ol:'#1a4d5c',sh:1,in:()=>{ fill(E(-1,-8,2.2),'#e8ffff',off); D(-2,-9,'#ffffff'); }});
  },
  ...Object.fromEntries(Object.entries(ITEMS).filter(([, it]) => it.mote).map(([id, it]) => [id, c => { // a mote: a bead of light that holds the sign of its element
    fill(E(0,-7,7),dk(c,0.62),{ol:'#181a34',sh:0,in:()=>fill(E(0,-6,5.6),dk(c,0.42),off)});
    at(0,-7,0,()=>{ sc(0.66,0.66); ICONART['el_'+it.mote](); });
    C(-5,-9,-3,-13,1,-13.4,'#ffffff',1);
  }])),
};
const GEARART = {
  weapon() { at(0, -6, 0.78, () => { fill(R(-1, 2, 2, 5), '#7a4a2a', { sh: 0 }); fill(R(-4, 1, 8, 2), GOLD, { sh: 0 }); fill(P([-2, 1, 2, 1, 2, -8, 0, -11, -2, -8]), '#e8eef5', { in: () => L(-1, -7, -1, 0, '#ffffff') }); }); },
  armor() { fill(R(-7, -11, 4, 6, 1), '#8a95a1'); fill(R(3, -11, 4, 6, 1), '#8a95a1'); fill(R(-4, -12, 8, 11, 2), '#b9c6d6', { sh: 2, in: () => fill(R(-1, -12, 2, 11), GOLD, off) }); },
};
// Paint in a 44 px tile, centred on (0,0). Leave the outside pixels clear for loot on the ground.
const enamel = '#241735', gilt = '#ffbd47', ivory = '#fff8d4', snow = '#ffffff';
const paintPart = (shape, color) => fill(shape, color, off);
const rim = (shape, color, inside, ol = enamel) => fill(shape, color, { ol, sh: 0, in: inside });
const pair = fn => { for (const side of [-1, 1]) at(0, 0, 0, () => { sc(side, 1); fn(side); }); };
const gleam = (x,y,r=3) => at(x,y,0,()=>paintPart(P([0,-r,1,-1,r,0,1,1,0,r,-1,1,-r,0,-1,-1]),snow));
function jewel(x,y,r,a,b) {
  at(x,y,0,()=>{
    rim(P([-r,-r*.32,-r*.55,-r,r*.52,-r,r,-r*.32,r*.8,r*.4,0,r*1.22,-r*.8,r*.4]),dk(a,.6),()=>{
      paintPart(P([-r,-r,-r,0,0,r,r,-r]),a);
      paintPart(P([-r,-r,r,-r,r,-r*.36,-r,-r*.36]),lt(a,.55));
      paintPart(P([0,r,-r*.5,-r*.32,r*.5,-r*.32]),b);
      L(-r*.62,-r*.48,-r*.28,-r*.72,snow,1.6);
    });
  });
}
function plume(x,y,k,angle,a,b) {
  at(x,y,angle,()=>{
    sc(k);
    rim(Q(0,0,[-1,-9,5,-14],[6,-10],[7,-18,21,-21],[20,-13,14,-9],[18,-10],[13,-3,7,-3],[9,-5]),b,()=>{
      paintPart(Q(-1,0,[6,-14,22,-22],[12,-23,-3,-14]),a);
      C(0,0,10,-8,20,-20,lt(a,.45),1.6);
      L(8,-10,9,-15,snow,1.2);
    });
    L(-2,3,10,-10,ivory,1);
  });
}
function blaze(x,y,k,a='#ff542c',c='#fff593') {
  at(x,y,0,()=>{
    sc(k);
    rim(Q(0,0,[-13,-3,-8,-16],[-7,-12,-5,-12],[-7,-17,2,-26],[0,-17,5,-15],[8,-11,6,-8],[9,-10,10,-14],[12,-1,0,0]),a,()=>{
      paintPart(Q(0,0,[-8,-3,-4,-10],[-3,-6,-2,-6],[-3,-9,1,-17],[1,-11,6,-8],[8,-3,0,0]),'#ffb32e');
      paintPart(Q(0,1,[-4,-3,0,-10],[7,-3,0,1]),c);
    },'#8d2436');
  });
}
function wing(x,y,k,a,b) {
  at(x,y,0,()=>{
    sc(k);
    rim(Q(0,0,[2,-7,16,-13],[16,-7,11,-5],[15,-6],[12,-1,8,0],[11,0],[6,5,0,3]),dk(a,.42),()=>{
      paintPart(Q(-1,2,[4,-9,18,-14],[14,-6,4,0]),a);
      C(3,-4,12,-8,16,-13,ivory,2); C(3,0,7,0,13,-5,b,2);
    });
  });
}
function headgear(style,[a,b,c],hot,ice) {
  if (style==='feathercap'||style==='straw') {
    const straw = style==='straw';
    rim(Q(-14,4,[-11,-8,-3,-10],[3,-12,13,3],[13,6,-14,7]),dk(a,.42),()=>{
      paintPart(Q(-15,2,[-8,-14,0,-11],[6,-6,9,4]),a);
      C(-11,-4,-7,-10,-2,-9,lt(a,.65),2);
      if (straw) for(let i=-10;i<=8;i+=4) L(i,-1,i+3,-7,'#b46435',1);
    });
    rim(Q(-14,1,[-4,-2,12,1],[14,5],[-14,7]),b,()=>C(-13,2,-4,-1,12,2,c,1));
    rim(Q(-17,7,[0,-1,17,6],[14,14,-6,12],[-11,12,-17,7]),dk(b,.29),()=>{
      paintPart(Q(-17,8,[-1,1,17,6],[10,9,-17,9]),a);
      C(-15,7,-1,3,14,5,lt(a,.65),1.6);
    });
    if (!straw) plume(3,1,.77,-.07,c,lt(a,.08));
    jewel(6,3,3,gilt,ivory);
  } else if(style==='hood') {
    rim(Q(-16,13,[-13,6,-13,-3],[-9,-15,3,-16],[12,-11,14,3],[14,9,17,14],[7,11,0,16],[-6,11,-16,13]),dk(a,.4),()=>{
      paintPart(Q(-17,10,[-13,-16,4,-17],[13,-10,13,6],[1,-6,-17,10]),a);
      C(-12,-2,-10,-12,2,-14,lt(a,.55),2);
      paintPart(Q(-11,10,[-9,-1,0,-6],[11,-1,11,10],[0,15,-11,10]),b);
      C(-12,10,-10,-2,0,-6,c,2); C(0,-6,10,-2,12,10,c,2);
      if(ice) pair(()=>paintPart(P([4,9,12,4,10,10,15,8,12,16]),snow));
    });
    jewel(0,-6,3,c,ivory);
  } else if (style==='goggles') {
    rim(Q(-17,-8,[0,-4,17,-8],[17,2],[0,0,-17,3]),b);
    pair(()=>{
      rim(E(8,1,8.5),a,()=>C(1,2,5,-11,15,-2,ivory,2));
      rim(E(8,1,5.5),dk(c,.55),()=>{
        paintPart(E(7,-1,5),c); L(3,2,10,-5,snow,2); L(7,4,12,0,lt(c,.4),1);
      });
    });
    L(-2,-1,2,-1,gilt,3); gleam(-10,-3);
  } else if(style==='crown'||style==='diadem'||style==='crest') {
    if (hot) blaze(0,5,.88);
    if (style!=='crown') pair(()=>wing(2,0,.95,c,a));
    rim(Q(-15,-8,[-7,-1],[-4,-6],[0,-13],[5,-4],[8,-1],[15,-8],[12,9],[0,15,-12,9]),b,()=>{
      paintPart(Q(-16,-11,[1,-17,16,-11],[12,4],[0,10,-13,4]),a);
      pair(()=>{ L(0,-12,7,2,lt(a,.62),2); L(14,-7,10,5,c,2); D(8,3,ivory,2,2); });
      C(-14,7,0,13,14,7,a,2);
    });
    jewel(0,2,5,c,hot?'#ff6335':a); gleam(-3,-2);
  } else {
    const horns=style==='horncrown';
    if (hot) blaze(0,1,.76);
    else if(!horns) plume(-2,-5,.61,.1,c,b);
    rim(Q(-13,7,[-14,-12,0,-12],[14,-12,13,7],[9,13,0,15],[-9,13,-13,7]),dk(a,.48),()=>{
      paintPart(Q(-13,1,[-11,-15,1,-13],[8,-7,9,3]),a);
      C(-11,-2,-8,-10,1,-11,lt(a,.66),2.4);
      pair(()=>{
        paintPart(P([0,3,12,-1,9,6,1,8]),enamel);
        L(3,5,8,3,c,1.6); L(5,8,10,7,a,1.6);
        L(9,9,4,13,c,1.6);
      });
      paintPart(P([-3,-11,3,-11,2,8,0,14,-2,8]),a);
      L(0,-10,0,10,c,1.5);
    });
    if(horns) pair(()=>rim(Q(9,-3,[14,-5,17,-14],[21,1,11,5]),hot?gilt:c,()=>{
      C(11,3,17,-2,17,-12,dk(a,.4),3); L(10,-2,15,-7,ivory,2);
    }));
    jewel(0,-3,3,hot?'#ff5734':c,ivory);
  }
}
function charmArt(style,[a,b,c],hot,ice,id) {
  if (style==='ring') {
    at(0,2,.38,()=>{
      rim(SUB(E(0,1,13,14),E(0,1,7,9)),'#a54b2b',()=>{
        paintPart(SUB(E(0,0,12,14),E(0,0,9,11)),gilt);
        C(-12,-5,-15,6,-5,13,ivory,2); C(11,2,11,8,5,12,'#ffda59',2);
        L(-11,4,-7,7,snow,2);
      });
      pair(()=>{rim(Q(4,-6,[9,-13,15,-10],[13,-4,7,-3]),gilt,()=>L(6,-6,14,-10,ivory,2));});
      if (id==='gale_charm') {
        plume(-4,-8,.56,-2.13,c,a);
        plume(2,-9,.45,.23,c,a);
      }
      jewel(0,-11,6,a,c); gleam(-4,-14,4);
    });
  } else if (style==='brooch'||style==='feather') {
    if(style==='feather') plume(-9,10,1.25,.05,a,b);
    else pair(()=>wing(1,1,1,a,c));
    jewel(0,4,7,gilt,ivory); jewel(0,4,4,style==='feather'?b:a,c);
  } else if(style==='bell'||style==='lantern') {
    const bell=style==='bell';
    rim(SUB(E(0,-12,5),E(0,-12,2)),gilt);
    rim(E(0,12,4),c);
    rim(Q(-12,10,[-7,3,-8,-6],[0,-16,8,-6],[8,3,12,10],[1,15,-12,10]),bell?dk(a,.48):b,()=>{
      if(bell){
        paintPart(Q(-10,9,[-10,-14,3,-11],[2,4,7,9]),a); C(-6,4,-7,-5,-2,-8,ivory,2);
        C(-12,7,0,10,12,7,c,2);
      } else {
        paintPart(E(0,1,6,8),a);
        if(hot) blaze(0,8,.58,'#ff6426',ivory); else jewel(0,0,4,c,snow);
        pair(()=>L(6,-6,8,9,gilt,1.5));
      }
      C(-12,10,0,14,12,10,a,2);
    });
    rim(Q(-11,-7,[0,-17,11,-7],[0,-4,-11,-7]),a,()=>L(-8,-8,1,-11,c,2));
  } else if(style==='crystal') {
    pair(()=>wing(1,5,.88,dk(a,.28),c));
    jewel(0,-2,11,a,c); gleam(-6,-9,5);
    if(hot) blaze(0,6,.6);
  } else if(style==='clover'){
    at(0,0,.78,()=>{ for(let n=0;n<4;n++)at(0,0,n*1.57,()=>{
      rim(Q(0,0,[-15,-10,-5,-15],[0,-16,0,-12],[7,-19,9,-10],[9,-6,0,0]),a,()=>{
        paintPart(P([0,1,0,-17,10,-10]),b); L(-5,-12,-7,-9,c,2);
      });
    }); });
    jewel(0,0,4,gilt,ivory);
  } else if(style==='acorn'){
    plume(0,-5,.65,.28,'#95df5a','#46a745');
    rim(Q(-10,-5,[11,-5],[11,10,0,16],[-10,11,-10,-5]),'#b45431',()=>{
      paintPart(E(-4,0,10,12),a); C(-7,1,-6,8,-3,8,c,2);
    });
    rim(Q(-13,-2,[-12,-11,0,-11],[12,-11,13,-2],[0,2,-13,-2]),b,()=>{
      for(let i=-12;i<14;i+=5)L(i,-2,i+5,-9,a,2);
    });
  } else {
    const chain=style==='locket'||style==='pendant', y=chain?3:0;
    if(chain) pair(()=>{C(0,-6,8,-9,13,-16,enamel,5);C(0,-6,8,-9,13,-16,gilt,2);for(let i=1;i<4;i++)D(i*3,-7-i*2,ivory,2,2);});
    at(0,y,0,()=>{
      const metal = chain?gilt:a;
      if(style==='sigil') pair(()=>wing(2,-3,.94,c,a));
      rim(E(0,0,12,chain?13:12),dk(metal,.5),()=>{
        paintPart(E(-1,-1,12),metal); C(-10,2,-11,-9,0,-11,ivory,2);
        paintPart(E(0,0,9),b); C(-8,1,-6,12,7,5,a,2);
      });
      if(style==='locket'){
        pair(()=>C(0,6,2,0,7,-3,a,2.5));
        jewel(0,-2,4,c,ivory);
        gleam(0,5,2);
      } else if(style==='compass'||ice){
        for(let i=0;i<4;i++)at(0,0,.46+1.57*i,()=>{
          paintPart(P([0,-10,3,0,-3,0]),i%2?a:c);
          paintPart(P([0,-10,0,0,-3,0]),snow);
        });
      } else if(style==='sigil') paintPart(P([1,-8,-6,1,0,1,-3,9,6,-2,1,-2,5,-8]),c);
      else jewel(0,0,6,a,c);
      gleam(-6,-7,4);
    });
  }
}
function coatArt(style,[a,b,c],hot) {
  const robe=style==='robe'||style==='coat', cloth=robe||style==='tunic', scale=style==='scale';
  if(!cloth) pair(()=>{
    if(hot) at(10,-2,.25,()=>blaze(0,0,.67));
    else if(style==='astralplate'||style==='frostplate') wing(4,-4,.85,c,a);
  });
  rim(Q(-10,-12,[0,-17,10,-12],[7,1,robe?14:10,12],[0,18,-(robe?14:10),12],[-7,2,-10,-12]),b,()=>{
    pair(()=>{
      paintPart(Q(1,-5,[11,-12],[7,3,14,14],[6,15],[2,7,1,-5]),a);
      C(1,0,3,10,9,15,c,1.6);
    });
    if(!robe) for(const y of [12,7,2]){
      paintPart(Q(-10,y-5,[0,y+1,10,y-5],[10,y-2],[0,y+5,-10,y-2]),dk(a,.28));
      C(-9,y-2,0,y+5,9,y-2,c,1.4);
    }
  });
  pair(side=>{
    const point=style==='crystalplate'||style==='emberplate';
    rim(Q(6,-10,[11,-14,point?17:14,point?-15:-10],[16,-9,18,-2],[13,-4,9,1]),b,()=>{
      paintPart(Q(6,-10,[17,-17],[15,-9,18,-5],[12,-7,6,-1]),a);
      C(8,-9,12,-9,16,point?-14:-8,side<0?snow:c,2);
      L(11,-2,15,-4,c,1.5);
    });
  });
  rim(Q(-10,-9,[0,-13,10,-9],[10,0,8,3],[0,8],[-8,3],[-10,0,-10,-9]),dk(a,.42),()=>{
    paintPart(Q(-11,-11,[11,-11],[11,0,0,4],[-11,1,-11,-11]),a);
    paintPart(Q(-9,-7,[-2,-10,0,-7],[0,4],[-10,2,-9,-7]),lt(a,.36));
    if(scale) for(let y=-5;y<=3;y+=4) for(let x=-9;x<=8;x+=6) C(x,y,x+3,y+5,x+6,y,b,1.6);
    if(cloth) {
      paintPart(P([-9,-9,9,2,9,6,-9,-5]),b);
      L(-9,-9,8,2,c,1.3);
    } else C(-11,-2,0,10,11,-2,c,1.8);
    D(-7,-4,snow,3,1);
  });
  rim(Q(-9,-12,[-5,-17,7,-14],[11,-12],[0,-4]),b,()=>C(-8,-12,0,-3,8,-12,c,2));
  if(hot) blaze(0,6,.59);
  else if(cloth||scale) {
    rim(Q(-9,5,[0,7,9,5],[9,8],[0,11,-9,8]),b);
    jewel(0,7,3,gilt,c);
  } else jewel(0,-2,style==='brassplate'?5:3,b,c);
}
function weaponArt(style,[a,b,c],hot) {
  if(style==='ranger'){
    at(0,0,.53,()=>{
      L(-8,-15,-8,16,snow,1.5);
      for(const s of [-1,1]) at(0,0,0,()=>{
        sc(1,s);
        rim(Q(3,1,[6,-11,-9,-14],[-7,-18],[1,-16,6,-10],[6,-14],[13,-5,7,2]),b,()=>{
          C(6,1,11,-12,-10,-16,a,4); C(7,0,12,-11,-9,-17,c,1.5);
          L(3,-9,8,-5,gilt,2);
        });
      });
      L(-13,0,15,0,ivory,1.8);
      rim(P([18,0,11,-4,12,0,11,4]),c);
      jewel(5,0,4,gilt,c);
    });
    return;
  }
  if(style==='tome') {
    at(0,0,.26,()=>{
      rim(R(-12,-14,24,28,3),gilt,()=>{
        paintPart(R(-10,-12,20,21),b); L(-7,-12,-7,13,a,2);
        L(-5,11,11,11,ivory,3);
      });
      jewel(2,-2,7,a,c); gleam(0,-6,4);
    });
    return;
  }
  if(style==='fists') {
    at(0,0,.53,()=>{
      for(let i=-1;i<=1;i++)rim(Q(i*8-4,0,[i*8,-13+Math.abs(i)*2,i*8+4,-16],[i*8+2,-6,i*8+2,0]),c,()=>L(i*8,-3,i*8+3,-13,snow,2));
      rim(Q(-12,-3,[0,-8,12,-3],[7,12],[0,17,-7,12]),a,()=>L(-10,2,8,10,b,5));
      jewel(0,4,5,b,c);
    });
    return;
  }
  at(0,0,.75,()=>{
    const pole=style==='lance'||style==='mage', h=pole?-4:7;
    rim(R(-2,h-1,4,21-h,1),b,()=>{ for(let y=h;y<19;y+=4)L(-2,y+2,2,y,gilt,1.3); });
    rim(E(0,19,2.6),gilt);
    if(style==='mage'){
      pair(()=>wing(0,-5,.61,a,c)); jewel(0,-12,7,a,c); gleam(-4,-16);return;
    }
    const edge=style==='thornblade'||style==='stormblade'||style==='frostblade', broad=style==='crystalblade'||style==='mythicblade';
    if(hot) {at(-5,5,-.28,()=>blaze(0,0,.77));at(4,4,.4,()=>blaze(0,0,.72));}
    const blade = edge ? P([-4,7,-7,-3,-4,-2,-6,-13,-3,-11,0,-22,6,-7,3,-8,6,4,3,7])
      : style==='waveblade'||style==='leafblade' ? Q(-3,7,[-9,-4,4,-21],[9,-7,3,7])
      : P([-4,h,-(broad?8:5),-12,0,-22,broad?8:5,-12,4,h]);
    rim(blade,a,()=>{
      paintPart(P([0,-23,11,-12,9,8,0,8]),dk(a,.48));
      paintPart(P([0,-22,-2,-10,-1,h,-5,h,-8,-10]),lt(a,.6));
      L(-1,-16,-1,h,c,1.6);
      if (style==='stormblade') paintPart(P([2,-17,-4,-5,0,-5,-2,4,5,-9,1,-9]),c);
      else if (style==='leafblade') { C(-2,4,4,-7,4,-20,c,1.7); L(1,-5,-4,-9,ivory); L(2,-9,6,-13,ivory); }
      else if(style==='runeblade') for(let i=-10;i<6;i+=5)jewel(0,i,1.5,b,c);
      else if (hot) blaze(0,5,.6);
      else paintPart(P([-8,-4,7,-14,7,-11,-8,-1]),snow);
    });
    pair(()=>rim(Q(0,h,[7,h-3,11,h-7],[10,h+2,1,h+4]),gilt,()=>{
      C(0,h+3,8,h,11,h-7,b,3);L(3,h,10,h-6,c,1.5);
    }));
    jewel(0,h,3.6,a,c);
  });
  gleam(6,-12);
}
const plainArmor=['tunic','coat','scale','plate','astralplate','frostplate'];
const mailColors=[['#fff1c7','#713849','#ffcb56'],['#be6237','#542440','#ffe181'],['#aec2dd','#243959','#fcffff'],['#638ee9','#273666','#8be5ff'],['#ffac44','#923849','#fffa97'],['#7e70cd','#282254','#47faff']];
const plainHats=['straw','feathercap','helm','horncrown','crown','crest'];
const plainCharms=['acorn','clover','pendant','ring','feather','sigil'];
const metals=[['#ffbe54','#883d29','#fff8b8'],['#65c355','#19544d','#eaff92'],['#8edbff','#374682','#fbfeff'],['#56dffb','#334bb2','#eeffff'],['#ffb83b','#8d3036','#fff7a5'],['#9d83ff','#363179','#65ffff']];
const itemArt = id => spr('it' + id, () => sprite(18, 18, 9, 16, () => ITEMART[id](ITEMS[id].color)));
function gearArt(slot, tier = 0, id = null, weapon = 'knight', large = false) {
  const meta = id && GEAR_CATALOG[id];
  const style = meta?.style || {hat:plainHats[tier], charm:plainCharms[tier], armor:plainArmor[tier], weapon}[slot];
  const pal = meta?.pal || (slot === 'armor' ? mailColors : metals)[tier];
  const hot = meta ? /^(kiln_|ash_|dragon_|scald_|wick_|roost_|emberpelt_|craft_hearth)/.test(id) : slot==='hat' && tier===4;
  const ice = meta && /^(cold_|frost|hoarfang)/.test(id);
  // Rerasterize the selected item at double resolution for the forge.
  const k = large ? 2 : 1, key = meta ? 'gc/' + id : 'ge/' + style + tier;
  return spr(key + '/' + k, () => sprite(22*k,22*k,11*k,18*k,()=>at(0,-7*k,0,()=>{
    sc(.5*k);
    if (slot === 'hat') headgear(style,pal,hot,ice);
    if (slot === 'charm') charmArt(style,pal,hot,ice,id);
    if (slot === 'armor') coatArt(style,pal,hot);
    if (slot === 'weapon') weaponArt(style,pal,hot);
  })));
}
function coinArt(f) { // spinning coin, 4 frames
  return spr('co' + f, () => sprite(12, 12, 6, 11, () => {
    const w = [5, 3.4, 1.2, 3.4][f];
    fill(E(0, -5, w, 5), '#ffc928', { sh: w > 2 ? 2 : 0, ol: '#a8690f', in: () => { if (w > 3) { fill(E(0, -5, w - 2, 3), '#e0a012', off); D(-1, -7, '#fff1a8', 1, 4); } } });
  }));
}

// ---------- effects ----------
const star = (r, c) => fill(P([0, -r, 1.5, -1.5, r, 0, 1.5, 1.5, 0, r, -1.5, 1.5, -r, 0, -1.5, -1.5]), c, off);
function hitArt(f, crit) { // impact star, 4 frames
  return spr(`hit${f}${crit}`, () => sprite(40, 40, 20, 20, () => {
    const r = [5, 10, 14, 16][f], lvl = [1, 1, 0.6, 0.3][f], c = crit ? '#ffd23f' : '#bfe6ff';
    if (f) fill(DZ(ARC(0, 0, r - 1, r + 1, 0, TAU), lvl), c, off);
    at(0, 0, 0.785, () => fill(DZ(P([0, -r * 0.7, 1.5, -1.5, r * 0.7, 0, 1.5, 1.5, 0, r * 0.7, -1.5, 1.5, -r * 0.7, 0, -1.5, -1.5]), lvl), c, off));
    fill(DZ(P([0, -r, 2, -2, r, 0, 2, 2, 0, r, -2, 2, -r, 0, -2, -2]), lvl), c, off);
    if (f < 3) star(r * 0.6, '#ffffff');
  }));
}
function slashArt(f, big) { // crescent sweep in front of the knight, 5 frames
  const Rr = big ? 46 : 30;
  return spr(`sl${f}${big}`, () => sprite(Rr * 2 + 24, Rr * 2 + 24, Rr + 12, Rr + 12, () => {
    const c = big ? '#ffc861' : '#9fd8ff', a1 = [1.2, 2.2, 3.1, 3.1, 3.1][f], a0 = [0.1, 0.1, 0.1, 0.9, 1.9][f], lvl = [1, 1, 1, 0.6, 0.3][f];
    const cres = (r, k) => AND(SUB(E(-Rr * 0.25, 0, r), E(-Rr * (0.25 + k), 0, r * 0.94)), ARC(-Rr * 0.25, 0, 0, r + 2, a0, a1));
    fill(DZ(cres(Rr, 0.42), lvl), c, { ol: big ? '#e0913a' : '#5b9fe0', sh: 0 });
    fill(DZ(cres(Rr - 2, 0.26), lvl), mix(c, '#ffffff', 0.6), off); fill(DZ(cres(Rr - 3, 0.13), lvl), '#ffffff', off);
  }));
}
function novaArt(f) { // expanding ring, 8 frames
  return spr('nv' + f, () => sprite(260, 260, 130, 130, () => {
    const r = 16 + ease(f / 7) * 106, lvl = f < 4 ? 1 : [0.75, 0.5, 0.3, 0.15][f - 4], th = Math.max(3, 12 - f);
    fill(DZ(E(0, 0, r - th), 0.12 * lvl), '#c59bff', off);
    fill(DZ(ARC(0, 0, r - th, r, 0, TAU), lvl), '#b79bff', { ol: lvl === 1 ? '#6a4fc1' : false, sh: 0 });
    fill(DZ(ARC(0, 0, r - th + 2, r - 2, 0, TAU), lvl), '#e9dcff', off); fill(DZ(ARC(0, 0, r - th + 4, r - 4, 0, TAU), lvl), '#ffffff', off);
    for (let i = 0; i < 8; i++) at(Math.cos(i * 0.785 + f * 0.2) * r, Math.sin(i * 0.785 + f * 0.2) * r, 0, () => star(Math.max(2, 6 - f * 0.5), '#ffffff'));
    if (f < 3) fill(E(0, 0, 14 - f * 4), '#ffffff', off);
  }));
}
function slamArt(f) { // rock spikes bursting from the ground, 6 frames
  return spr('sm' + f, () => sprite(300, 64, 150, 56, () => {
    const e = ease(Math.min(1, (f + 1) / 4)), c = '#c9a57a';
    for (const s of [-1, 1]) for (let k = 3; k >= 0; k--) {
      const x = s * (14 + k * 26) * (0.5 + e * 0.6), h = (40 - k * 7) * Math.sin(Math.min(1, (f + 1) / 6 + k * 0.05) * Math.PI);
      if (h > 3) fill(P([x - 7, 0, x + 7, 0, x + s * 3, -h]), c, { sh: 2, in: () => fill(P([x - 7, 0, x - 1, 0, x + s * 3, -h]), lt(c, 0.25), off) });
    }
    fill(DZ(R(-110 * e, -2, 220 * e, 3), f > 3 ? 0.5 : 1), '#fff3d6', off);
  }));
}
function arrowArt(down) {
  return spr('ar' + down, () => sprite(30, 30, 15, 15, () => at(0, 0, down ? 1.35 : 0, () => {
    L(-11, 0, 6, 0, '#7a5a34', 3); L(-11, 0, 6, 0, '#e2cba6'); fill(P([6, -3, 11, 0, 6, 3]), '#e8eef5', { sh: 0 });
    fill(P([-12, 0, -8, -3, -6, 0, -8, 3]), '#e5484d', { sh: 0 });
  })));
}
function orbArt(f) { return spr('orb' + f, () => sprite(22, 22, 11, 11, () => { fill(E(0, 0, 6 + f), '#b79bff', { ol: '#6a4fc1', sh: 2 }); fill(E(-1, -1, 3), '#ffffff', off); star(9 + f, '#e9dcff'); fill(E(0, 0, 3), '#ffffff', off); })); }
function waveArt() {
  return spr('wave', () => sprite(64, 44, 32, 40, () => {
    for (const [x, h, c] of [[-20, 16, '#5fc9ea'], [-8, 26, '#7fe3ff'], [6, 34, '#a8f0ff']]) fill(P([x - 7, 0, x + 6, -h, x + 9, 0]), c, { sh: 2, hi: 1 });
  }));
}
function shotArt(k, f) { // what ranged monsters fire, 2 frames
  return spr(`sh${k}${f}`, () => sprite(24, 24, 12, 12, () => {
    if (k === 'thorn') { fill(P([-7, -2, 3, -3, 9, 0, 3, 3, -7, 2]), '#e2ee9a', { sh: 1, ol: '#4a7a2f' }); D(-8 - f * 2, -1 + f, '#c9f7cb', 2, 1); }
    else if (k === 'salt' || k === 'spark') {
      fill(E(0,0,5+f), k === 'salt' ? '#63dfff' : '#a784ff', {ol:'#283784',sh:2});
      fill(P([-1,-6, 4,-6, 1,-1, 4,-1, -3,6, -1,1, -5,1]), '#fffde7', off);
    }
    else if (k === 'spore') { fill(E(0, 0, 5 + f), '#7fe3ff', { ol: '#3a6fb0', sh: 2 }); fill(E(-1, -2, 2), '#ffffff', off); for (const [x, y] of [[-7, 3], [6, -6], [7, 5]]) D(x + f, y - f, '#c9f7ff'); }
    else if (k === 'poison') { fill(E(0, 0, 5 + f), '#7ef248', { ol: '#2b581e', sh: 2 }); fill(E(-1.5, -1.5, 2), '#eeffc8', off); for (const [x, y] of [[-7, 3], [6, -5], [6, 5]]) D(x + f, y - f, '#b96eff', 2, 2); }
    else if (k === 'holy') { fill(P([0, -9 - f, 2.5, -2.5, 9 + f, 0, 2.5, 2.5, 0, 9 + f, -2.5, 2.5, -9 - f, 0, -2.5, -2.5]), '#ffe87a', { ol: '#b8761c', sh: 0 }); fill(E(0, 0, 2.5), '#ffffff', off); }
    else { fill(SUB(E(0, 0, 8), E(-4 - f, 0, 8)), '#d2fff8', { ol: '#2a8fa8', sh: 0 }); fill(SUB(E(-6, 0, 6), E(-9 - f, 0, 6)), '#7fe9e0', { ol: false, sh: 0 }); }
  }));
}
function cometArt(f) { // the Marksman's giant arrow, 2 frames
  return spr('cm' + f, () => sprite(80, 30, 62, 15, () => {
    fill(DZ(P([-58, 0, -10, -7 - f, 6, 0, -10, 7 + f]), 0.5), '#7ee081', off); fill(P([-40, 0, -6, -4, 8, 0, -6, 4]), '#c9f7cb', off);
    L(-26, 0, 8, 0, '#ffffff', 3); fill(P([6, -6, 17, 0, 6, 6, 9, 0]), '#ffffff', { ol: '#2f8f3a', sh: 0 });
    for (const [x, y] of [[-30, -6], [-44, 5], [-18, 7]]) D(x - f * 3, y, '#ffffff');
  }));
}
function meteorArt(f) { // falling rock with a flame tail, 2 frames; it travels down and to the right
  return spr('mt' + f, () => sprite(80, 80, 60, 60, () => {
    fill(DZ(P([-52, -56, -8, -18, 8, -4, -22, -6]), 0.5), '#ffb347', off); fill(P([-36 - f * 4, -40, -6, -14, 6, -4, -16, -8]), '#ff8a1f', off);
    fill(P([-22, -24, -4, -10, 4, -4, -10, -8]), '#ffe27a', off);
    fill(BL([-8, -6, -2, -12, 8, -9, 12, 0, 6, 9, -4, 8]), '#6b4a3f', { sh: 3, in: () => { fill(E(4, 2, 5), '#ff8a1f', off); fill(E(5, 3, 2.5), '#ffe27a', off); D(-3, -5, '#3a2620', 2, 2); } });
  }));
}
function boomArt(f) { // explosion, 6 frames
  return spr('bm' + f, () => sprite(220, 150, 110, 132, () => {
    const e = ease((f + 1) / 6), r = 18 + e * 72, lvl = [1, 1, 1, 0.7, 0.45, 0.2][f];
    const dome = (a, b) => scan(-a, -b, a, 2, (x, y) => y <= 2 && (x / a) ** 2 + (y / b) ** 2 <= 1);
    fill(DZ(dome(r, r * 0.9), lvl), '#ff8a1f', { ol: lvl === 1 ? '#a8401a' : false, sh: 0 });
    fill(DZ(dome(r * 0.76, r * 0.66), lvl), '#ffc247', off);
    if (f < 4) fill(dome(r * (0.5 - f * 0.1), r * (0.42 - f * 0.08)), '#fff6d0', off);
    for (let i = 0; i < 7; i++) { const a = -2.7 + i * 0.4, d = r + 6 + f * 3; at(Math.cos(a) * d, Math.sin(a) * d, 0, () => star(Math.max(1.5, 5 - f * 0.6), '#ffe27a')); }
    fill(DZ(R(-r - 14, -2, r * 2 + 28, 3), lvl), '#fff3d6', off);
  }));
}
function puffArt(k) { return spr('pf' + k, () => sprite(16, 16, 8, 8, () => fill(E(0, 0, 2 + k * 1.5), '#ffffff', { ol: false, sh: 1, shc: '#b9b3c9' }))); } // dust puff, 4 sizes
const ICONART = { // HUD and menu icons
  // The signs of the elements. Each has a silhouette of its own, so the color never carries the meaning alone.
  el_none() { fill(E(0,0,6),'#aab2c8',{ol:'#2b3150',sh:1.5,in:()=>fill(E(0,0,2.4),'#4d5674',off)}); },
  el_fire() {
    fill(Q(0,9,[-9,8,-7,0],[-6,-4,-3,-3],[-4,-8,2,-10],[2,-6,5,-4],[10,3,0,9]),'#ff6a2c',{ol:'#6b1420',sh:0,in:()=>{
      fill(Q(0,8,[-5,7,-4,2],[-2,-1,0,-3],[2,0,4,2],[5,7,0,8]),'#ffd35a',off); fill(E(0,5.5,1.6,2),'#fffbe0',off);
    }});
  },
  el_water() {
    for(let i=0;i<6;i++) at(0,0,i*Math.PI/3,()=>{ L(0,0,0,-8.4,'#1d4a86',3.4); L(-3,-7,0,-4.4,'#1d4a86',3); L(3,-7,0,-4.4,'#1d4a86',3); });
    for(let i=0;i<6;i++) at(0,0,i*Math.PI/3,()=>{ L(0,0,0,-8,'#9be8ff',1.7); L(-2.7,-6.7,0,-4.4,'#e8fbff',1.3); L(2.7,-6.7,0,-4.4,'#e8fbff',1.3); });
    fill(E(0,0,2),'#ffffff',off);
  },
  el_wind() {
    for (const [w,c] of [[4.2,'#12604f'],[2,'#8bf5c9']]) { C(-9,-2,-2,-3,3,-3,c,w); C(3,-3,8,-4,5,-8,c,w); C(5,-8,2,-9,2,-6,c,w); C(-7,3,0,2,6,3,c,w); C(6,3,10,5,6,8,c,w); C(6,8,3,8,3.6,6,c,w); }
  },
  el_poison() {
    fill(Q(0,-10,[6,-2,6,3],[6,9,0,9],[-6,9,-6,3],[-6,-2,0,-10]),'#7ee038',{ol:'#1d4a1c',sh:1.5,in:()=>{ for (const s of [-1,1]) fill(E(2.6*s,2,1.7,2),'#173c1a',off); L(-1.5,6.4,1.5,6.4,'#173c1a',1.4); }});
    C(-3.6,0,-3,-4,-0.8,-6.6,'#e8ffc4',1.2);
  },
  el_earth() {
    fill(P([-9,7,-6,-1,-2,-3,1,-9,6,-4,9,7]),'#c98a3c',{ol:'#4a2a18',sh:0,in:()=>{ fill(P([1,-9,6,-4,9,7,2,7,0,-1]),'#8f5a2b',off); fill(P([-6,-1,-2,-3,-1,2,-5,4]),'#f0c27a',off); fill(P([1,-9,3,-5,0,-2,-2,-3]),'#ffe3a8',off); }});
  },
  el_spark() { fill(P([2,-10,-7,1.4,-1.4,1.4,-3,10,7,-2.6,1.2,-2.6]),'#ffdf3c',{ol:'#6e4708',sh:0,in:()=>fill(P([2,-10,-4,-0.6,0,-0.6,0,-4]),'#fffbd0',off)}); },
  el_holy() {
    for(let i=0;i<8;i++) at(0,0,i*Math.PI/4,()=>fill(P([-1.9,-5,0,i%2?-8.2:-10.4,1.9,-5]),'#ffe27a',{ol:'#8a5a12',sh:0}));
    fill(E(0,0,4.6),'#fff6c4',{ol:'#8a5a12',sh:0}); fill(E(-1,-1,2),'#ffffff',off);
  },
  el_shadow() {
    fill(SUB(E(-0.5,0,9),E(3.6,-2,7.4)),'#a760f0',{ol:'#2a0f4a',sh:0,in:()=>fill(SUB(E(-0.5,0,9),E(1.4,-1,8.4)),'#e2c2ff',off)});
    at(4.4,-2.4,0,()=>star(3,'#f4e2ff'));
  },
  stoneedge() {
    for (const [x,h,c] of [[-6,7,'#b87a3c'],[0,15,'#e0a050'],[6,10,'#c98a44']]) fill(P([x-3.4,8,x-1,8-h*0.7,x+1,8-h,x+3.4,8]),c,{ol:'#4a2a18',sh:1});
    L(-9,8.4,9,8.4,'#ffe3a8',1.6);
  },
  judgment() {
    fill(P([-3.6,-10,3.6,-10,5,6,-5,6]),'#ffe07a',{ol:'#9a6a1a',sh:0,in:()=>fill(R(-1.4,-10,2.8,16),'#fffdf0',off)});
    fill(E(0,7,8,2.4),'#ffc84a',{ol:'#8a5a12',sh:0}); L(-4.6,-3,4.6,-3,'#fffdf0',1.8);
  },
  venomarrow() {
    L(-8,7,3,-4,'#e8ffc4',2); fill(P([9,-9,6.6,-1.4,1.4,-6.6]),'#8ef248',{ol:'#1d4a1c',sh:0});
    for (const [x,y,r] of [[-3,-5,2.6],[5,5,3],[-1,7,1.8]]) fill(E(x,y,r),'#6fd032',{ol:'#1d4a1c',sh:0});
  },
  nightshade() {
    for (const [x,y,r] of [[-4,2,5.4],[4,3,5],[0,-3,5.6]]) fill(E(x,y,r),'#6fc83a',{ol:'#1d4a1c',sh:1.4});
    for (const s of [-1,1]) fill(E(2.6*s,-2.4,1.5,1.9),'#1a1035',off); L(-1.6,2,1.6,2,'#1a1035',1.4);
  },
  duskarrow() {
    L(-9,5,2,-1.4,'#7a3cc8',4); L(-8,4.6,3,-2,'#f0d8ff',1.4);
    fill(P([10,-6,3.6,3,0.6,-5]),'#b070ff',{ol:'#2a0f4a',sh:0,in:()=>fill(P([10,-6,3,-1,0.6,-5]),'#f0d8ff',off)}); at(-4,-5,0,()=>star(3,'#e2c2ff'));
  },
  prismlance() {
    L(-9,8,1,-1,'#8fa4ff',3); fill(P([9,-9,4.6,1.6,-1.6,-4.6]),'#dff4ff',{ol:'#3a4a9a',sh:0});
    L(5,3,9,5,'#ff8a5a',1.8); L(2,5,5,9,'#7df0c0',1.8); L(-5,-3,-7,-7,'#c084ff',1.8);
  },
  soulfire() {
    fill(Q(0,9,[-10,8,-7,-1],[-5,-3,-3,-2],[-4,-8,1,-10],[2,-5,5,-4],[10,4,0,9]),'#ff7a3c',{ol:'#4a1050',sh:0,in:()=>fill(Q(0,9,[-6,8,-4,1],[0,-4,4,1],[6,8,0,9]),'#ffd86a',off)});
    for (const s of [-1,1]) fill(E(2.1*s,3.4,1.3,1.8),'#4a1050',off);
  },
  scrap() {
    at(-2,-1,-.55,()=>{
      rim(Q(-5,6,[-5,-6],[2,-8],[5,-6],[5,6]),'#66789c',()=>{
        paintPart(Q(-5,-7,[2,-9],[2,6],[-5,6]),'#bfdbef');
        L(-4,-5,-4,5,snow); L(-3,-1,1,-4,'#7992b8');
      });
    });
    rim(SUB(E(3,3,5),E(3,3,2)),gilt,()=>C(-1,3,0,-2,5,-1,ivory,1.6));
  },
  crystal() { sc(.5); jewel(0,0,14,'#1ac5ff','#91ffff'); gleam(-8,-9,5); },
  horn() {
    rim(Q(-7,5,[5,0,6,-8],[11,6,-3,8]),'#e69b64',()=>{
      paintPart(Q(-7,5,[5,0,6,-8],[6,2,-6,7]),ivory);
      L(1,0,3,5,'#ac5251',1);
    });
    rim(Q(-8,4,[-5,1],[-1,7],[-4,9]),gilt);
  },
  anvil() {
    at(-2,0,0,()=>blaze(0,0,.33));
    rim(Q(-9,-2,[9,-2],[6,2,3,2],[1,4,6,6],[6,8],[-7,8],[-7,6],[-2,4,-5,2],[-8,2,-9,-2]),'#596b99',()=>{
      L(-9,-1,9,-1,'#c0eaff',2);L(-6,6,5,6,'#c0eaff');L(-3,2,1,2,gilt);
    });
    gleam(6,-5,2.5);
  },
  brace() {
    fill(Q(0,-9,[5,-6,8,-6],[8,4,0,9],[-8,4,-8,-6],[-5,-6,0,-9]),'#ffbd45',{sh:1,in:()=>{
      fill(Q(0,-7,[4,-4,6,-5],[6,3,0,7],[-6,3,-6,-5],[-4,-4,0,-7]),'#218fad',off);
      fill(P([0,-7,0,7,-5,2,-6,-5]),'#294579',off);
      star(5,'#fff6a2'); star(2,'#fff');
    }});
  },
  skyhop() {
    for (const s of [-1,1]) at(0,0,0,()=>{
      sc(s,1);
      fill(Q(1,6,[1,-2,9,-7],[9,1,5,1],[7,0,9,0],[6,6,1,6]),'#74f5c6',{ol:'#193959',sh:0});
      C(2,4,5,-2,8,-4,'#fffdda',1.5);
    });
    fill(P([0,-9,5,-4,0,-6,-5,-4]),'#ffda65',off);
  },
  gather() {
    fill(P([0,-9,6,0,0,9,-6,0]),'#9455eb',{ol:'#ffd79a',sh:0,in:()=>{
      fill(P([0,-9,6,0,0,0]),'#d9bcff',off);
      fill(P([-6,0,0,0,0,9]),'#6ceaff',off);
      star(4,'#fff');
    }});
    for (const s of [-1,1]) at(7*s,4*s,0,()=>star(2.5,'#bafaff'));
  },
  evade() {
    for (const x of [-8,-2,4]) fill(P([x,-6,x+6,0,x,6,x+2,0]),x===4?'#fff4b4':'#65f7ee',{ol:'#153265',sh:0});
  },
  sunwheel() {
    for (const s of [-1,1]) at(0,0,s*1.57,()=>{
      fill(Q(-9,2,[-7,-12,8,-6],[0,-6,-2,-2],[-5,-3,-9,2]),'#ff9a3a',{ol:'#883147',hi:1});
    });
    star(5,'#fff499'); star(3,'#ffffff');
  },
  crosswind() {
    for(const side of [-1,1]) at(0,0,side*1.57,()=>{
      fill(P([0,-10,6,-2,0,-5,-6,-2]),'#8dffd0',{ol:'#147176',hi:1});
      L(0,-7,0,0,'#fffcd9',1.6);
    });
  },
  frostseal() {
    for(let i=0;i<6;i++) at(0,0,i*Math.PI/3,()=>{
      fill(P([0,-9,1.7,-5,0,0,-1.7,-5]),'#90f4ff',{ol:'#2958aa',sh:0});
      L(-2.5,-6,0,-4,'#f0ffff'); L(2.5,-6,0,-4,'#f0ffff');
    });
    star(4,'#ffffff');
  },
  lance() {
    L(-6, 7, 5, -4, '#d8554c', 2); fill(P([8,-8, 5,1, 0,-3]), '#fff1af', { ol: '#d78032', sh: 0 });
    L(-1,-2, 3,2, GOLD, 2);
  },
  guard() {
    fill(P([-7,-6, 0,-8, 7,-6, 6,3, 0,8, -6,3]), '#417ad7', { ol: GOLD, sh: 2 }); star(5, '#ffffbc');
  },
  shuriken() {
    for (let i = 0; i < 4; i++) at(0,0,i*Math.PI/2, () => {
      fill(P([-3,1, -3,-5, 2,-9, 1,-4, 5,-2, 2,1]), '#ce9eff', { ol: '#431b76', sh: 0 });
      fill(P([-2,-4, 1,-8, 0,-4, -3,0]), '#fff6ff', off);
    });
    fill(E(0,0,2.5),'#3c234c',{ol:'#ffdb64',sh:0});
  },
  fists() {
    fill(R(-5,-1,11,8,3), '#7939a3');
    for (let i = 0; i < 4; i++) fill(R(-6+i*3,-6+Math.abs(2-i),3,8,1), '#e088ff');
    L(-3,4,4,4,GOLD,1);
  },
  veil() { fill(SUB(E(0,0,8), E(3,-3,7)), '#eea1ff', { sh: 0 }); star(3, '#fff8bf'); },
  step() {
    for (const x of [-7,-2,3]) fill(P([x,-6, x+5,0, x,6, x+2,0]), x === 3 ? '#fff5db' : '#d980fe', off);
  },
  tome() { fill(R(-6,-7,12,15,1), '#8654b0', { sh: 2 }); L(-4,-6,-4,6,GOLD); star(4,'#fff0ac'); },
  pact() { fill(E(0,0,7),'#371653',{ ol: '#dd85ff', sh: 0 }); star(5, '#ff9be1'); },

  cleave() { fill(SUB(E(-3, 0, 7), E(-6, 0, 6.4)), '#fff7c2', { ol: '#e0913a', sh: 0 }); },
  slam() { for (const [x, h] of [[-4, 7], [1, 11], [5, 8]]) fill(P([x - 3, 5, x + 3, 5, x, 5 - h]), '#d9b48a', { sh: 1 }); },
  volley() { for (const y of [-5, 0, 5]) { L(-7, y, 4, y, '#c9f7cb'); fill(P([4, y - 2, 8, y, 4, y + 3]), '#ffffff', off); } },
  rain() { for (const x of [-5, 0, 5]) { L(x - 2, -7, x, 3, '#c9f7cb'); fill(P([x - 2, 3, x + 3, 3, x + 1, 7]), '#ffffff', off); } },
  nova() { fill(ARC(0, 0, 5, 7.5, 0, TAU), '#d9c2ff', { sh: 0, ol: '#6a4fc1' }); star(4, '#ffffff'); },
  spark() { fill(P([1, -8, -5, 1, -1, 1, -3, 8, 5, -2, 1, -2]), '#ffe27a', { sh: 0, ol: '#b58a2a' }); },
  charge() { for (const [x, c] of [[-7, '#7a8bb0'], [-3, '#b9c6e0']]) fill(P([x, -5, x + 5, 0, x, 5, x + 2, 0]), c, off); fill(P([1, -6, 9, 0, 1, 6, 4, 0]), '#fff7c2', { ol: '#e0913a', sh: 0 }); },
  comet() { fill(P([-9, 0, -1, -4, 4, 0, -1, 4]), '#7ee081', off); L(-5, 0, 4, 0, '#ffffff', 2); fill(P([3, -5, 9, 0, 3, 5, 5, 0]), '#ffffff', { ol: '#2f8f3a', sh: 0 }); },
  meteor() { fill(P([-9, -9, 0, -4, 3, 1, -4, -1]), '#ff8a1f', off); fill(P([-5, -6, 0, -3, 2, 0, -3, -2]), '#ffe27a', off); fill(E(3, 3, 5), '#6b4a3f', { sh: 2, in: () => fill(E(4, 4, 2), '#ff8a1f', off) }); },
  ironskin() { fill(P([-6, -7, 6, -7, 6, 1, 0, 8, -6, 1]), '#b9c6d6', { sh: 2, in: () => fill(R(-1, -7, 2, 15), GOLD, off) }); },
  vigor() { fill(U(E(-3, -3, 4), E(3, -3, 4), P([-7, -1, 7, -1, 0, 8])), '#ff5d6c', { sh: 1 }); D(-4, -5, '#ffffff', 2, 1); },
  eagle() { fill(E(0, 0, 8, 5), '#fff7c2', { ol: '#b58a2a', sh: 0 }); fill(E(0, 0, 3), '#3f9a45', off); D(-1, -1, EYE, 2, 2); },
  fleet() { fill(P([-8, 4, -5, -6, 0, -2, 3, -7, 4, -1, 8, -3, 5, 4, -2, 6]), '#c9f7cb', { sh: 1 }); L(-5, 2, 3, -1, '#7ee081'); },
  focus() { fill(P([0, -8, 6, 0, 0, 8, -6, 0]), '#b79bff', { hi: 1, sh: 1 }); star(3, '#ffffff'); },
  well() { fill(U(E(0, 2, 5), P([-4, 0, 0, -8, 4, 0])), '#3f9bff', { sh: 2 }); D(-2, 1, '#ffffff', 1, 2); },
  ranger() { fill(ARC(-4, 0, 7, 9, 0.4, 2.74), '#c08a55', { sh: 0 }); L(-1, -8, -1, 8, '#f4f7fa'); L(-5, 0, 6, 0, '#e2cba6'); fill(P([6, -2, 9, 0, 6, 3]), '#ffffff', off); },
  mage() { L(-5, 7, 2, -3, WOOD, 2); fill(E(4, -5, 3.5), '#b79bff', { sh: 1 }); D(3, -7, '#ffffff'); },
};
const iconArt = id => spr('ic' + id, () => sprite(22, 22, 11, 11, ICONART[id]));

return { GY, TH, mineArt, mineDoor, foundryArt, foundryDoor, skyArt, cloudArt, landmarkArt, sailArt, fallsArt, stripArt, roofArt, canopyArt, propArt, bushArt, flowerArt, decoArt, critterArt,
  poofArt, groundArt, platArt, ropeArt, millArt, storyArt, houseArt, bellTowerArt, stallArt, lampArt, signArt, fenceArt, portalArt, chestArt, itemArt,
  gearArt, coinArt, hitArt, slashArt, novaArt, slamArt, arrowArt, orbArt, waveArt, shotArt, cometArt, meteorArt, boomArt, puffArt, ICONART, iconArt };
}

const scene = makeScene(kit, actors, { THEMES, ITEMS, GROUND, GEAR_CATALOG });
const { GY, TH, mineArt, mineDoor, foundryArt, foundryDoor, skyArt, cloudArt, landmarkArt, sailArt, fallsArt, stripArt, roofArt, canopyArt, propArt, bushArt, flowerArt, decoArt, critterArt,
  poofArt, groundArt, platArt, ropeArt, millArt, storyArt, houseArt, bellTowerArt, stallArt, lampArt, signArt, fenceArt, portalArt, chestArt, itemArt,
  gearArt, coinArt, hitArt, slashArt, novaArt, slamArt, arrowArt, orbArt, waveArt, shotArt, cometArt, meteorArt, boomArt, puffArt, ICONART, iconArt } = scene;
