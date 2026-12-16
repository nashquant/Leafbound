'use strict';
// Leafbound scenery and objects, painted once with the pixel kit and cached: sky, parallax strips, ground, platforms, props, town, portals, loot, effects.

const GY = wpx(GROUND), TAU = 6.2832;
const TH = id => THEMES[id];

// ---------- sky ----------
function skyArt(id) {
  return spr('sky' + id, () => sprite(LW, LH, 0, 0, () => {
    const th = TH(id), ramp = [], sx = 480, sy = 70;
    for (let i = 0; i < 14; i++) { const t = i / 13; ramp.push(t < 0.55 ? mix(th.sky[0], th.sky[1], t / 0.55) : mix(th.sky[1], th.sky[2], (t - 0.55) / 0.45)); }
    each((x, y) => { const p = Math.min(1, y / GY) * 13, i = Math.floor(p); return ramp[Math.min(13, i + (p - i > bayer(x, y) ? 1 : 0))]; }); // dithered bands
    if (th.sun) {
      const c = rgbHex(th.sun);
      const base = mix(th.sky[0], th.sky[1], 0.44); // sky tone at the sun's height
      fill(E(sx, sy, 56), mix(base, c, 0.14), off); fill(E(sx, sy, 43), mix(base, c, 0.32), off); fill(E(sx, sy, 32), mix(base, c, 0.6), off);
      fill(E(sx, sy, 23), c, off); fill(E(sx - 4, sy - 4, 15), mix(c, '#ffffff', 0.6), off);
    }
    if (th.moon) {
      for (let i = 0; i < 80; i++) { const x = Math.floor(hash(i) * LW), y = Math.floor(hash(i + 50) * 190); D(x, y, i % 4 ? '#aab6dd' : '#ffffff'); if (i % 11 === 0) { D(x - 1, y, '#dfe6ff', 3, 1); D(x, y - 1, '#dfe6ff', 1, 3); } }
      fill(E(sx, sy, 40), mix(th.sky[0], '#c8d7ff', 0.12), off); fill(E(sx, sy, 30), mix(th.sky[0], '#c8d7ff', 0.28), off);
      fill(E(sx, sy, 21), '#e9eefa', { ol: false, sh: 4, shc: '#8f9bc0', in: () => { fill(E(sx - 6, sy - 5, 4, 3), '#cfd7e8', off); fill(E(sx + 7, sy + 4, 5, 4), '#cfd7e8', off); fill(E(sx + 2, sy - 9, 2), '#cfd7e8', off); } });
    }
  }));
}
function cloudArt(id, v) {
  return spr(`cl${id}${v}`, () => sprite(100, 46, 50, 40, () => {
    const th = TH(id), c = th.cloud;
    const set = [[[0, -10, 13], [-16, -7, 10], [17, -8, 11], [-6, -18, 10], [9, -19, 9], [30, -5, 7], [-29, -5, 7]], [[0, -9, 11], [-13, -6, 8], [14, -6, 9], [2, -17, 8], [25, -4, 6]], [[0, -8, 9], [-11, -5, 7], [11, -5, 7], [-2, -14, 7]]][v];
    const x0 = Math.min(...set.map(q => q[0] - q[2])), x1 = Math.max(...set.map(q => q[0] + q[2]));
    fill(U(...set.map(([x, y, r]) => E(x, y, r)), R(x0 + 3, -8, x1 - x0 - 6, 8, 4)), c, { sh: 4, shc: th.sky[1], shf: 0.42, ol: mix(c, th.sky[0], 0.5), in: () => { for (const [x, y, r] of set) fill(E(x - 2, y - 3, r * 0.5), mix(c, '#ffffff', 0.7), off); } });
  }));
}

// ---------- far parallax strips (tile horizontally) ----------
function stripArt(id, layer) {
  return spr(`st${id}${layer}`, () => sprite(LW, GY + 14, 0, 0, () => {
    const th = TH(id), col = layer ? th.midCol : th.farCol, far = th.far, bot = GY + 14;
    if (far === 'hills' && layer === 2) { // distant mountains, close to the colour of the sky
      const c = mix(th.sky[1], '#6f7fc4', 0.42), PI = Math.PI, h = x => 206 - 58 * Math.abs(Math.sin(PI * 2 * x / LW + 0.5)) - 24 * Math.abs(Math.sin(PI * 5 * x / LW + 1)) - 7 * Math.abs(Math.sin(PI * 13 * x / LW));
      each((x, y) => { // the sun is on the right: faces that fall to the right are lit, and only the high peaks carry snow
        const t = h(x); if (y < t) return null;
        const d = y - t, xs = x - d * 0.45, lit = h(xs + 3) > h(xs - 3), k = lit ? lt(c, 0.2) : c;
        if (d / 64 > bayer(x, y)) return mix(k, th.sky[2], 0.55);
        return t < 142 && d < (142 - t) * 0.55 + hash(x >> 1) * 3 ? (lit ? '#f6faff' : '#cddcf6') : k;
      });
    } else if (far === 'hills') {
      const base = layer ? 238 : 208, h = x => Math.round(base - Math.sin(x / LW * TAU * (layer ? 3 : 2) + layer * 2) * (layer ? 20 : 28) - Math.sin(x / LW * TAU * (layer ? 7 : 5) + 1) * (layer ? 7 : 9));
      each((x, y) => { const t = h(x); return y < t ? null : y < t + 2 ? lt(col, 0.3) : (y - t) / 80 > bayer(x, y) ? dk(col, 0.1) : col; });
      const n = layer ? 9 : 16;
      for (let k = 0; k < n; k++) {
        const x = Math.round((k + 0.15 + hash(k + layer * 9) * 0.7) * LW / n), y = h(x);
        if (x < 16 || x > LW - 16) continue;
        fill(AND(E(x + 20, y + 22 + hash(k) * 10, 30, 5), R(0, h(x + 20) + 8, LW, 60)), lt(col, 0.14), off); // a sunlit field
        if (layer) { fill(R(x - 1, y - 8, 2, 10), dk(col, 0.45), off); foliage([[x, y - 16, 8], [x - 7, y - 10, 6], [x + 7, y - 10, 6], [x, y - 9, 6]], dk(col, 0.14), k, { ol: false }); }
        else foliage([[x, y - 4, 5], [x + 6, y - 2, 4], [x - 6, y - 2, 4]], dk(col, 0.1), k, { ol: false });
      }
    } else if (far === 'forest') {
      each((x, y) => y > GY - 26 - layer * 10 - Math.sin(x / LW * TAU * 4 + layer) * 6 ? dk(col, 0.1) : null);
      const n = layer ? 6 : 9;
      for (let k = 0; k < n; k++) {
        const x = Math.round((k + 0.2 + hash(k * 3 + layer) * 0.5) * LW / n), w = (layer ? 14 : 8) + Math.round(hash(k + 5) * (layer ? 9 : 5));
        fill(R(x, 0, w, bot), col, { ol: false, sh: 0, in: () => { fill(R(x, 0, 2, bot), lt(col, 0.14), off); fill(R(x + w - 3, 0, 3, bot), dk(col, 0.16), off); } });
      }
      const top = [];
      for (let k = -1; k <= 20; k++) { const q = (k + 20) % 20; top.push(E(k * 32 + 16 + (hash(q + layer * 7) - 0.5) * 12, (layer ? 12 : 30) + hash(q * 2 + layer) * 14, 20 + hash(q * 5) * 8)); }
      fill(U(...top, R(0, 0, LW, layer ? 14 : 30)), layer ? dk(col, 0.12) : col, { ol: false, sh: 4 });
    } else if (far === 'peaks') {
      each((x, y) => y > bot - 28 - Math.sin(x / LW * TAU * 3 + layer) * 9 - Math.sin(x / LW * TAU * 8 + 2) * 4 ? dk(col, 0.08) : null);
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
// foliage: leaf masses painted as lit balls over a dark base, with a scalloped leafy edge. list: [x, y, r, id?] clumps, back to front.
function foliage(list, c, seed = 0, o = {}) {
  const bumps = [], dark = dk(c, 0.34), light = lt(c, 0.2), hi = lt(c, 0.44);
  list.forEach(([x, y, r, id], i) => { for (let k = 0; k < 7; k++) { const a = k * 0.9 + hash(seed * 7 + (id ?? i) * 13 + k) * 0.6; bumps.push([x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r * 0.88, r * 0.3, Math.cos(a) + Math.sin(a) < 0.5]); } });
  fill(U(...list.map(([x, y, r]) => E(x, y, r)), ...bumps.map(([x, y, r]) => E(x, y, r)), ...(o.extra || [])), dark, { sh: 0, ol: o.ol, in: () => {
    for (const [x, y, r, lit] of bumps) if (lit) fill(E(x, y, r), c, off);
    list.forEach(([x, y, r, id], i) => {
      fill(E(x - r * 0.08, y - r * 0.12, r * 0.92), c, off); // the dark base stays visible as a crescent under each ball
      fill(DZ(E(x - r * 0.2, y - r * 0.24, r * 0.7), 0.5), light, off); fill(E(x - r * 0.27, y - r * 0.32, r * 0.5), light, off);
      fill(DZ(E(x - r * 0.33, y - r * 0.4, r * 0.34), 0.5), hi, off); fill(E(x - r * 0.37, y - r * 0.45, r * 0.2), hi, off);
      const q = seed * 5 + (id ?? i) * 3;
      for (let k = 0; k < r * 0.9; k++) { const a = hash(q + k) * TAU, d = Math.sqrt(hash(q + k + 50)) * r * 0.9, lx = x + Math.cos(a) * d, ly = y + Math.sin(a) * d; D(lx, ly, Math.cos(a) + Math.sin(a) < 0 ? hi : dark, 2, 1); }
    });
  } });
}
const PROP = {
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
    const H = GY + 26;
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
    else { for (const [x, r] of v === 0 ? [[-5, 3], [1, 4], [6, 2.5]] : v === 2 ? [[0, 5], [-7, 2.5]] : [[-3, 2.5], [4, 3]]) fill(AND(E(x, 0, r, r * 0.9), R(-13, -12, 26, 12)), th.stone, { sh: 1, in: () => D(x - 1, -r * 0.6, lt(th.stone, 0.4)) }); }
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
function groundArt(id) {
  return spr('gr' + id, () => sprite(LW, LH - GY + 8, 0, 8, () => {
    const th = TH(id), g = th.grass, dirt = th.dirt;
    if (th.tile === 'earth') {
      const fr = x => 3 + Math.floor(hash((x >> 1) + 7) * 4), blade = x => hash(x * 3 + 1) < 0.24 ? 1 + Math.floor(hash(x + 40) * 3) : 0;
      each((x, py) => {
        const y = py - 8, f = fr(x);
        if (y < 0) return -y <= blade(x) ? (hash(x) > 0.5 ? lt(g, 0.3) : g) : null;
        if (y < 2) return lt(g, 0.34);
        if (y < 2 + f) return y > 3 ? dk(g, 0.12) : g;
        if (y === 2 + f) return mix(g, INK, 0.62);
        if (y < 5 + f) return dk(dirt, 0.3);
        const n = hash2(x >> 1, y);
        let c = n < 0.05 ? dk(dirt, 0.2) : n > 0.965 ? lt(dirt, 0.22) : dirt;
        if ((y - 14) / 64 > bayer(x, y)) c = dk(c, 0.24);
        return c;
      });
      for (let k = 0; k < 9; k++) { const x = 30 + k * 68 + hash(k) * 20, y = 20 + hash(k + 5) * 34; C(x - 16, y, x, y - 3, x + 16, y - 1, dk(dirt, 0.22)); }
    } else {
      each((x, py) => {
        const y = py - 8;
        if (y < 0) return null;
        if (y < 2) return lt(g, 0.36);
        if (y < 8) return x % 30 === (y > 4 ? 12 : 0) && y > 2 ? dk(g, 0.3) : g;
        if (y === 8) return mix(g, INK, 0.62);
        if (y < 11) return dk(dirt, 0.32);
        const r = (y - 11) % 13, o = Math.floor((y - 11) / 13) & 1 ? 13 : 0;
        let c = r === 0 || (x + o) % 26 === 0 ? dk(dirt, 0.28) : r === 1 ? lt(dirt, 0.12) : hash2(x >> 1, y) < 0.04 ? dk(dirt, 0.15) : dirt;
        if ((y - 14) / 64 > bayer(x, y)) c = dk(c, 0.24);
        return c;
      });
    }
    for (let k = 0; k < 12; k++) { const x = 24 + k * 52 + hash(k) * 22, y = 18 + hash(k + 3) * 36; fill(E(x, y, 3 + hash(k + 1) * 3, 2 + hash(k + 2) * 2), th.stone, { sh: 1 }); D(x - 1, y - 1, lt(th.stone, 0.4)); }
  }));
}
function platArt(id, w) {
  return spr(`pl${id}${w}`, () => sprite(w + 12, 42, 6, 10, () => {
    const th = TH(id), g = th.grass, dirt = th.dirt, n = Math.max(2, Math.round(w / 30)), q = w / n;
    if (th.tile === 'earth') {
      const p = [-2, 3, w + 2, 3, w + 1, 9];
      for (let k = n - 1; k >= 0; k--) { const cx = (k + 0.5) * q, d = 14 + hash(k + w) * 5; p.push(cx + q * 0.36, d, cx - q * 0.36, d); if (k) p.push(k * q, 12); }
      p.push(-1, 9);
      for (let k = 0; k < n; k += 2) { const x = (k + 0.5) * q; L(x, 13, x + 1, 20 + hash(k + w) * 6, dk(dirt, 0.35)); }
      fill(P(p), dirt, { sh: 2, in: () => { spk(-4, 3, w + 8, 20, dk(dirt, 0.2), 0.04, w, 2, 1); for (let k = 0; k < n; k++) { const x = (k + 0.3 + hash(k + w * 3) * 0.4) * q; fill(E(x, 10, 2.6, 2), th.stone, { sh: 1 }); } } });
      const c = [-4, 0, w + 4, 0, w + 4, 4];
      for (let x = w + 2; x > -4; x -= 3) c.push(x, 4 + (hash(x + w) > 0.5 ? 3 : 1));
      c.push(-4, 4);
      fill(P(c), g, { sh: 0, in: () => fill(R(-5, 0, w + 10, 2), lt(g, 0.34), off) });
      for (let x = 0; x < w; x++) if (hash(x * 3 + w) < 0.2) { const h = 1 + Math.floor(hash(x + w) * 3); D(x, -h, hash(x) > 0.5 ? lt(g, 0.3) : g, 1, h); }
    } else {
      fill(P([2, 6, w - 2, 6, w - 8, 13, w * 0.5, 17, 8, 13]), dirt, { sh: 2 });
      fill(R(-4, 0, w + 8, 8, 2), g, { sh: 2, hi: 1, in: () => { for (let x = 14; x < w; x += 22) L(x, 2, x + 2, 7, dk(g, 0.3)); } });
    }
  }));
}
function ropeArt(h) {
  return spr('rp' + h, () => sprite(9, h + 6, 4, 0, () => {
    fill(R(-1, 0, 3, h - 3), '#c79a5c', { sh: 0, in: () => { for (let y = 0; y < h; y += 4) L(-1, y + 2, 1, y, '#8a5a30'); } });
    fill(E(0.5, h - 2, 2.6, 3), '#c79a5c'); fill(R(-2, 0, 5, 3, 1), '#8a5a30');
  }));
}

// ---------- town ----------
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
    D(-13, -103, INK, 1, 8); D(12, -103, INK, 1, 8);
    fill(R(-22, -118, 44, 16, 3), '#9a6638', { sh: 2 }); btxt('SHOP', -11, -106, '#ffe9a8');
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
function portalArt(f) {
  return spr('po' + f, () => sprite(64, 90, 32, 82, () => {
    const st = '#8d8a9c';
    fill(U(E(0, -46, 24), R(-24, -46, 48, 46)), st, { sh: 3, in: () => {
      for (let y = -6; y > -46; y -= 10) L(-24, y, 24, y, dk(st, 0.3));
      for (let a = -1.4; a < 1.5; a += 0.35) L(Math.sin(a) * 15, -46 - Math.cos(a) * 15, Math.sin(a) * 25, -46 - Math.cos(a) * 25, dk(st, 0.3));
      fill(R(-24, -70, 3, 70), lt(st, 0.2), off);
    } });
    const inner = U(E(0, -45, 15), R(-15, -45, 30, 45));
    fill(inner, '#1b1238', { sh: 0, ol: dk(st, 0.5) });
    PT(inner, (x, y) => { const dx = x + 0.5, dy = y + 38, r = Math.hypot(dx, dy * 0.75), v = Math.atan2(dy, dx) / TAU + r * 0.045 - f / 6; return ['#2a1a6b', '#4a35b8', '#3f8fe0', '#8fe6ff'][Math.floor((v - Math.floor(v)) * 4)]; });
    PT(inner, (x, y) => hash2(x * 3 + f * 7, y) > 0.985 ? '#ffffff' : null);
    fill(P([0, -78, 5, -71, 0, -65, -5, -71]), '#b79bff', { hi: 1 });
    for (const s of [-1, 1]) fill(U(E(s * 22, -3, 5), E(s * 28, -2, 4)), '#3f9a45', { sh: 1 });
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
};
const GEARART = {
  weapon() { at(0, -6, 0.78, () => { fill(R(-1, 2, 2, 5), '#7a4a2a', { sh: 0 }); fill(R(-4, 1, 8, 2), GOLD, { sh: 0 }); fill(P([-2, 1, 2, 1, 2, -8, 0, -11, -2, -8]), '#e8eef5', { in: () => L(-1, -7, -1, 0, '#ffffff') }); }); },
  armor() { fill(R(-7, -11, 4, 6, 1), '#8a95a1'); fill(R(3, -11, 4, 6, 1), '#8a95a1'); fill(R(-4, -12, 8, 11, 2), '#b9c6d6', { sh: 2, in: () => fill(R(-1, -12, 2, 11), GOLD, off) }); },
  hat() { fill(AND(E(0, -4, 6, 7), R(-7, -12, 14, 8)), '#d9a066', { sh: 1, in: () => fill(R(-7, -6, 14, 2), '#a63d3d', off) }); fill(R(-8, -4, 16, 3, 1), '#c08a55'); },
  charm() { fill(SUB(E(0, -5, 5), E(0, -5, 3)), GOLD, { sh: 1 }); fill(P([0, -13, 3, -10, 0, -7, -3, -10]), '#7fe3ff', { hi: 1 }); },
};
const itemArt = id => spr('it' + id, () => sprite(18, 18, 9, 16, () => ITEMART[id](ITEMS[id].color)));
const gearArt = slot => spr('ge' + slot, () => sprite(20, 20, 10, 17, GEARART[slot]));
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
    else if (k === 'spore') { fill(E(0, 0, 5 + f), '#7fe3ff', { ol: '#3a6fb0', sh: 2 }); fill(E(-1, -2, 2), '#ffffff', off); for (const [x, y] of [[-7, 3], [6, -6], [7, 5]]) D(x + f, y - f, '#c9f7ff'); }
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
    fill(DZ(AND(E(0, 0, r, r * 0.9), R(-110, -130, 220, 132)), lvl), '#ff8a1f', { ol: lvl === 1 ? '#a8401a' : false, sh: 0 });
    fill(DZ(AND(E(0, 0, r * 0.76, r * 0.66), R(-110, -130, 220, 132)), lvl), '#ffc247', off);
    if (f < 4) fill(AND(E(0, 0, r * (0.5 - f * 0.1), r * (0.42 - f * 0.08)), R(-110, -130, 220, 132)), '#fff6d0', off);
    for (let i = 0; i < 7; i++) { const a = -2.7 + i * 0.4, d = r + 6 + f * 3; at(Math.cos(a) * d, Math.sin(a) * d, 0, () => star(Math.max(1.5, 5 - f * 0.6), '#ffe27a')); }
    fill(DZ(R(-r - 14, -2, r * 2 + 28, 3), lvl), '#fff3d6', off);
  }));
}
function puffArt(k) { return spr('pf' + k, () => sprite(16, 16, 8, 8, () => fill(E(0, 0, 2 + k * 1.5), '#ffffff', { ol: false, sh: 1, shc: '#b9b3c9' }))); } // dust puff, 4 sizes
const ICONART = { // HUD slot icons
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
