'use strict';
// Leafbound paint kit. A small software rasterizer paints every sprite pixel by pixel. Art code works in "art pixels"
// (the screen is 640x360 of them); sprites are painted HR * SS times finer and averaged down, which gives smooth edges
// at HR real pixels per art pixel. Only the bitmap font stays at one pixel per art pixel. Finished sprites are cached by key in SPR.
// To use drawn image files later, fill the same SPR keys with { cv, w, h, ax, ay, k } before the generator runs.

// The main thread and the background painter share exactly the same sprite generators.
function makePaintKit() {
const LW = 640, LH = 360, PXS = 2 / 3; // the screen is 640x360 art pixels; PXS converts world units to art pixels
const HR = 2, SS = 2; // the canvas holds HR x HR real pixels per art pixel; sprites are painted SS times larger still, then averaged
const wpx = v => Math.round(v * PXS);
const hpx = v => Math.round(v * HR) / HR; // snap to a real pixel, so that scrolling moves in real-pixel steps
const INK = '#2b2136', SHADE = '#1a1030', LIGHT = '#fffbe8';
const hash = i => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };
const hash2 = (x, y) => hash(x * 0.731 + y * 57.13 + 0.17);
const ease = v => 1 - (1 - v) * (1 - v);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; // ordered-dither threshold, 0..1
const dith = (x, y) => bayer(Math.floor(x * B.s), Math.floor(y * B.s)); // the same threshold for a point in art pixels, at the buffer's resolution

// ---------- colour ----------
const hexRGB = h => { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; };
const rgbHex = s => toHex(...s.split(',').map(Number)); // "r,g,b" to #rrggbb
const toHex = (r, g, b) => '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
const mixes = new Map();
function mix(a, b, f) {
  const k = a + b + f; let v = mixes.get(k);
  if (!v) { const p = hexRGB(a), q = hexRGB(b); v = toHex(...p.map((c, i) => Math.round(c + (q[i] - c) * f))); mixes.set(k, v); }
  return v;
}
const dk = (c, f = 0.22) => mix(c, SHADE, f), lt = (c, f = 0.3) => mix(c, LIGHT, f); // shadows lean purple, lights lean warm
const u32s = new Map();
function u32(h) { // '#rrggbb' or '#rrggbbaa' as a little-endian RGBA word
  let v = u32s.get(h);
  if (v === undefined) { const [r, g, b] = hexRGB(h), a = h.length > 7 ? parseInt(h.slice(7, 9), 16) : 255; v = ((a << 24) | (b << 16) | (g << 8) | r) >>> 0; u32s.set(h, v); }
  return v;
}
const tones = new Map();
function tone(v, to, f) { // move a packed pixel toward a colour
  const k = v + to + f; let o = tones.get(k);
  if (o === undefined) { const q = hexRGB(to), c = [v & 255, (v >> 8) & 255, (v >> 16) & 255].map((c, i) => Math.round(c + (q[i] - c) * f)); o = ((v & 0xff000000) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; tones.set(k, o); }
  return o;
}

// ---------- target buffer and transform ----------
let B = null; // { w, h, s: buffer pixels per art pixel, d: Uint32Array, m: affine [a,b,c,d,e,f], st: saved transforms, clip: mask or null, pool: spare masks, depth: masks in use }
const sv = () => B.st.push(B.m.slice()), rs = () => { B.m = B.st.pop(); };
function tr(x, y) { const m = B.m; m[4] += m[0] * x + m[2] * y; m[5] += m[1] * x + m[3] * y; }
function ro(a) { const m = B.m, c = Math.cos(a), s = Math.sin(a), [a0, b0, c0, d0] = m; m[0] = a0 * c + c0 * s; m[1] = b0 * c + d0 * s; m[2] = c0 * c - a0 * s; m[3] = d0 * c - b0 * s; }
const sc = (kx, ky = kx) => { const m = B.m; m[0] *= kx; m[1] *= kx; m[2] *= ky; m[3] *= ky; }; // scale or squash: shapes are rasterized again at the new size, so outlines stay one pixel
const at = (x, y, a, fn) => { sv(); tr(x, y); if (a) ro(a); fn(); rs(); };
const tp = (x, y) => { const m = B.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; };

// ---------- shapes: each returns the list of pixel indices it covers ----------
function scan(x0, y0, x1, y1, inside) {
  const [a, b, c, d, e, f] = B.m, det = a * d - b * c, w = B.w, out = [];
  let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9;
  for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { const X = a * x + c * y + e, Y = b * x + d * y + f; X0 = Math.min(X0, X); X1 = Math.max(X1, X); Y0 = Math.min(Y0, Y); Y1 = Math.max(Y1, Y); }
  X0 = Math.max(0, Math.floor(X0)); Y0 = Math.max(0, Math.floor(Y0)); X1 = Math.min(w - 1, Math.ceil(X1)); Y1 = Math.min(B.h - 1, Math.ceil(Y1));
  for (let py = Y0; py <= Y1; py++) for (let px = X0; px <= X1; px++) {
    const X = px + 0.5 - e, Y = py + 0.5 - f;
    if (inside((d * X - c * Y) / det, (a * Y - b * X) / det)) out.push(py * w + px);
  }
  return out;
}
const E = (x, y, rx, ry = rx) => scan(x - rx, y - ry, x + rx, y + ry, (u, v) => ((u - x) / rx) ** 2 + ((v - y) / ry) ** 2 <= 1);
const R = (x, y, w, h, r = 0) => scan(x, y, x + w, y + h, (u, v) => {
  if (u < x || u > x + w || v < y || v > y + h) return false;
  if (!r) return true;
  const dx = Math.max(x + r - u, u - (x + w - r), 0), dy = Math.max(y + r - v, v - (y + h - r), 0);
  return dx * dx + dy * dy <= r * r;
});
function P(p) { // polygon, even-odd
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); }
  return scan(x0, y0, x1, y1, (u, v) => {
    let c = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > v) !== (p[j + 1] > v) && u < (p[j] - p[i]) * (v - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c;
    return c;
  });
}
// Closed path with line [x, y] and quadratic [cx, cy, x, y] segments.
// Scan the edges once, so a long lock of hair costs little more than a triangle.
function Q(x, y, ...segments) {
  const rows = [], out = [];
  let [x0, y0] = tp(x, y);
  function edge(x1, y1) {
    const lo = Math.max(0, Math.ceil(Math.min(y0, y1) - 0.5));
    const hi = Math.min(B.h, Math.ceil(Math.max(y0, y1) - 0.5));
    for (let j = lo; j < hi; j++) {
      const cross = x0 + (j + 0.5 - y0) * (x1 - x0) / (y1 - y0);
      (rows[j] ||= []).push(Math.ceil(cross - 0.5));
    }
    x0 = x1; y0 = y1;
  }
  for (const piece of segments) {
    if (piece.length === 2) { edge(...tp(...piece)); continue; }
    const [cx, cy] = tp(piece[0], piece[1]), [ex, ey] = tp(piece[2], piece[3]);
    const sx = x0, sy = y0;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      edge(u*u*sx + 2*u*t*cx + t*t*ex, u*u*sy + 2*u*t*cy + t*t*ey);
    }
  }
  edge(...tp(x, y));
  rows.forEach((row, j) => {
    row.sort((a, b) => a - b);
    for (let i = 0; i < row.length; i += 2)
      for (let k = Math.max(0, row[i]); k < Math.min(B.w, row[i + 1]); k++) out.push(j * B.w + k);
  });
  return out;
}
function BL(p) { // blob: a smooth closed curve through the points (Catmull-Rom)
  const n = p.length / 2, out = [], g = (i, k) => p[((i % n) + n) % n * 2 + k];
  for (let i = 0; i < n; i++) for (let s = 0; s < 6; s++) {
    const t = s / 6, t2 = t * t, t3 = t2 * t;
    for (const k of [0, 1]) out.push(0.5 * (2 * g(i, k) + (g(i + 1, k) - g(i - 1, k)) * t + (2 * g(i - 1, k) - 5 * g(i, k) + 4 * g(i + 1, k) - g(i + 2, k)) * t2 + (3 * g(i, k) - g(i - 1, k) - 3 * g(i + 1, k) + g(i + 2, k)) * t3));
  }
  return P(out);
}
// ring sector around (cx, cy); angles are measured from straight up, clockwise
const ARC = (cx, cy, r0, r1, a0, a1) => scan(cx - r1, cy - r1, cx + r1, cy + r1, (u, v) => {
  const q = (u - cx) ** 2 + (v - cy) ** 2;
  if (q < r0 * r0 || q > r1 * r1) return false;
  let a = Math.atan2(u - cx, cy - v) - a0; a -= Math.floor(a / 6.2832) * 6.2832;
  return a <= a1 - a0;
});
const U = (...l) => [].concat(...l);
const SUB = (a, b) => { const s = new Set(b); return a.filter(i => !s.has(i)); };
const AND = (a, b) => { const s = new Set(b); return a.filter(i => s.has(i)); };
// a see-through version of a shape, for fades: fill() blends it at opacity lvl. In a one-to-one sprite it is a dithered subset instead.
const DZ = (pts, lvl) => { if (B.s === 1) return pts.filter(i => bayer(i % B.w, (i / B.w) | 0) < lvl); const q = pts.slice(); q.a = lvl; return q; };
function over(v, c, a) { // colour c painted over pixel v at opacity a
  const da = (v >>> 24) / 255, oa = a + da * (1 - a), ch = s => Math.round((((c >> s) & 255) * a + ((v >> s) & 255) * da * (1 - a)) / oa);
  return oa ? ((Math.round(oa * 255) << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0 : 0;
}

// fill: paint a shape. o.in paints details clipped to it; o.sh is the width of the lower-right shadow, o.hi of the upper-left light; o.ol the outline colour (false for none)
function fill(pts, col, o = {}) {
  const b = B, w = b.w, d = b.d, n = d.length, clip = b.clip, c = u32(col), list = [], S = b.s, A = pts.a;
  const M = b.pool[b.depth] || (b.pool[b.depth] = new Uint8Array(n)); b.depth++; // masks are reused: a big sprite takes hundreds of fills
  for (const i of pts) if (!M[i] && (!clip || clip[i])) { M[i] = 1; d[i] = A === undefined ? c : over(d[i], c, A); list.push(i); }
  if (o.in) { b.clip = M; o.in(); b.clip = clip; }
  const sh = Math.round((o.sh ?? 1) * S), hi = Math.round((o.hi ?? 0) * S);
  if (hi) for (const i of list) { const j = i - hi * (w + 1); if (i % w < hi || j < 0 || !M[j]) d[i] = tone(d[i], LIGHT, o.hif ?? 0.32); }
  if (sh) for (const i of list) { const j = i + sh * (w + 1); if (i % w + sh >= w || j >= n || !M[j]) d[i] = tone(d[i], o.shc || SHADE, o.shf ?? 0.26); }
  const ol = o.ol === undefined ? (A === undefined && mix(col, INK, 0.74)) : o.ol, ring = [];
  if (ol) {
    const oc = u32(ol); let edge = list; // grow the outline one ring per buffer pixel of thickness; odd rings take the diagonals too, for round corners
    for (let t = 0; t < S; t++) {
      const next = [], put = j => { if (!M[j] && (!clip || clip[j])) { M[j] = 2; d[j] = oc; next.push(j); ring.push(j); } };
      for (const i of edge) {
        const x = i % w, l = x > 0, r = x < w - 1, u = i >= w, dn = i + w < n;
        if (l) put(i - 1); if (r) put(i + 1); if (u) put(i - w); if (dn) put(i + w);
        if (t & 1) { if (l && u) put(i - w - 1); if (r && u) put(i - w + 1); if (l && dn) put(i + w - 1); if (r && dn) put(i + w + 1); }
      }
      edge = next;
    }
  }
  for (const i of list) M[i] = 0; for (const i of ring) M[i] = 0; b.depth--;
  return list;
}
function set(x, y, c) { const b = B; if (x < 0 || y < 0 || x >= b.w || y >= b.h) return; const i = y * b.w + x; if (!b.clip || b.clip[i]) b.d[i] = c; }
function D(x, y, col, w = 1, h = 1) { // a block of pixels at a transformed point
  const [X, Y] = tp(x, y), bx = Math.floor(X + 1e-6), by = Math.floor(Y + 1e-6), c = u32(col);
  w = Math.max(1, Math.round(w * Math.hypot(B.m[0], B.m[1]))); h = Math.max(1, Math.round(h * Math.hypot(B.m[2], B.m[3])));
  const r = B.s > 1 ? Math.min(w, h) >> 2 : 0; // on a fine buffer the block loses its corners, so a dot reads as a round mark
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (Math.min(i, w - 1 - i) + Math.min(j, h - 1 - j) >= r) set(bx + i, by + j, c);
}
function L(x0, y0, x1, y1, col, w = 1) { // pixel line
  let [X0, Y0] = tp(x0, y0), [X1, Y1] = tp(x1, y1); w = Math.max(1, Math.round(w * Math.hypot(B.m[0], B.m[1]))); const c = u32(col), o = (w - 1) >> 1;
  X0 = Math.floor(X0 + 1e-6); Y0 = Math.floor(Y0 + 1e-6); X1 = Math.floor(X1 + 1e-6); Y1 = Math.floor(Y1 + 1e-6);
  const dx = Math.abs(X1 - X0), dy = -Math.abs(Y1 - Y0), sx = X0 < X1 ? 1 : -1, sy = Y0 < Y1 ? 1 : -1; let err = dx + dy;
  if (!Number.isFinite(dx + dy)) throw Error('Invalid sprite line coordinates');
  for (;;) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X0 + i - o, Y0 + j - o, c);
    if (X0 === X1 && Y0 === Y1) break;
    const e2 = 2 * err; if (e2 >= dy) { err += dy; X0 += sx; } if (e2 <= dx) { err += dx; Y0 += sy; }
  }
}
function C(x0, y0, cx, cy, x1, y1, col, w = 1) { // quadratic curve as a pixel line
  let px = x0, py = y0;
  for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1; L(px, py, x, y, col, w); px = x; py = y; }
}
function spk(x, y, w, h, col, dens, seed = 0, pw = 1, ph = 1) { // random specks inside a local rectangle
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (hash2(i + seed * 31.7, j + seed * 3.3) < dens) D(x + i, y + j, col, pw, ph);
}
function PT(pts, fn) { const b = B, s = b.s; for (const i of pts) if (!b.clip || b.clip[i]) { const c = fn((i % b.w + 0.5 - b.m[4]) / s, (((i / b.w) | 0) + 0.5 - b.m[5]) / s); if (c) b.d[i] = u32(c); } } // per-pixel painter over a shape, in local art pixels
function each(fn) { const b = B, s = b.s; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const c = fn((x + 0.5) / s, (y + 0.5) / s); if (c) b.d[y * b.w + x] = u32(c); } } // per-pixel painter, in art pixels from the buffer's corner
// paint below the curve y = h(x), column by column: fn(x, y, top) returns a packed pixel (see u32) or 0. Much faster than each() for wide backdrops.
function hfield(h, fn) {
  const b = B, s = b.s;
  for (let x = 0; x < b.w; x++) { const ax = (x + 0.5) / s, t = h(ax); for (let y = Math.max(0, Math.round(t * s)); y < b.h; y++) { const c = fn(ax, (y + 0.5) / s, t); if (c) b.d[y * b.w + x] = c; } }
}
function recolor(fn) { const d = B.d; for (let i = 0; i < d.length; i++) if (d[i] >>> 24) d[i] = fn(d[i]); } // remap every painted pixel, for palette cousins of a monster
function rows(fn) { const b = B; for (let y = 0; y < b.h; y++) { const c = fn((y + 0.5) / b.s); if (c) b.d.fill(u32(c), y * b.w, (y + 1) * b.w); } } // one colour per row, for vertical gradients

// ---------- sprites ----------
function bake(d, w, h, ax, ay, k = 1) { // w, h and the anchor are in art pixels; the pixel data is k times finer
  let cv = null;
  if (typeof document !== 'undefined') { cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k; cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer), w * k, h * k), 0, 0); if (w * h > 40000) d = null; } // the canvas is enough for backdrops
  return { cv, d, w, h, ax, ay, k };
}
function shrink(d, W, H, n) { // average n x n blocks, weighted by alpha, so edges come out smooth
  const w = W / n, h = H / n, o = new Uint32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (n === 2) { // Most of a backdrop is flat colour or transparent.
      const i = 2 * (y * W + x), v = d[i];
      if (d[i + 1] === v && d[i + W] === v && d[i + W + 1] === v) { o[y * w + x] = v; continue; }
    }
    let a = 0, r = 0, g = 0, b = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = d[(y * n + j) * W + x * n + i], q = v >>> 24; a += q; r += (v & 255) * q; g += (v >> 8 & 255) * q; b += (v >> 16 & 255) * q; }
    if (a) o[y * w + x] = ((Math.round(a / (n * n)) << 24) | (Math.round(b / a) << 16) | (Math.round(g / a) << 8) | Math.round(r / a)) >>> 0;
  }
  return o;
}
// paint a new sprite; (ax, ay) is its anchor and the origin for fn. fine = false paints one pixel per art pixel, with hard edges (the font).
function sprite(w, h, ax, ay, fn, fine = true) {
  const s = fine ? HR * SS : 1, W = w * s, H = h * s, prev = B;
  B = { w: W, h: H, s, d: new Uint32Array(W * H), m: [s, 0, 0, s, ax * s, ay * s], st: [], clip: null, pool: [], depth: 0 };
  fn(); const d = fine ? shrink(B.d, W, H, SS) : B.d; B = prev;
  return bake(d, w, h, ax, ay, fine ? HR : 1);
}
const SPR = new Map();
const spr = (key, make) => SPR.get(key) || (SPR.set(key, make()), SPR.get(key));
function flashOf(s) { // white silhouette for hit flashes
  if (s.fl) return s.fl;
  if (s.d) return s.fl = bake(s.d.map(v => v >>> 24 ? (v | 0xffffff) >>> 0 : 0), s.w, s.h, s.ax, s.ay, s.k);
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); // large sprites keep only their canvas
  cv.width = s.cv.width; cv.height = s.cv.height; g.drawImage(s.cv, 0, 0);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
  return s.fl = { ...s, cv };
}
// ---------- bitmap font, 5x7 with descenders ----------
const FONT = {};
(`A .###./#...#/#...#/#####/#...#/#...#/#...#|B ####./#...#/#...#/####./#...#/#...#/####.|C .###./#...#/#..../#..../#..../#...#/.###.|D ####./#...#/#...#/#...#/#...#/#...#/####.
E #####/#..../#..../####./#..../#..../#####|F #####/#..../#..../####./#..../#..../#....|G .###./#...#/#..../#.###/#...#/#...#/.###.|H #...#/#...#/#...#/#####/#...#/#...#/#...#
I ###/.#./.#./.#./.#./.#./###|J ..###/...#./...#./...#./...#./#..#./.##..|K #...#/#..#./#.#../##.../#.#../#..#./#...#|L #..../#..../#..../#..../#..../#..../#####
M #...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#|N #...#/##..#/#.#.#/#..##/#...#/#...#/#...#|O .###./#...#/#...#/#...#/#...#/#...#/.###.|P ####./#...#/#...#/####./#..../#..../#....
Q .###./#...#/#...#/#...#/#.#.#/#..#./.##.#|R ####./#...#/#...#/####./#.#../#..#./#...#|S .####/#..../#..../.###./....#/....#/####.|T #####/..#../..#../..#../..#../..#../..#..
U #...#/#...#/#...#/#...#/#...#/#...#/.###.|V #...#/#...#/#...#/#...#/#...#/.#.#./..#..|W #...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#|X #...#/#...#/.#.#./..#../.#.#./#...#/#...#
Y #...#/#...#/.#.#./..#../..#../..#../..#..|Z #####/....#/...#./..#../.#.../#..../#####
0 .###./#...#/#..##/#.#.#/##..#/#...#/.###.|1 .#./##./.#./.#./.#./.#./###|2 .###./#...#/....#/...#./..#../.#.../#####|3 ####./....#/....#/.###./....#/....#/####.
4 ...#./..##./.#.#./#..#./#####/...#./...#.|5 #####/#..../####./....#/....#/#...#/.###.|6 .###./#..../#..../####./#...#/#...#/.###.|7 #####/....#/...#./..#../..#../..#../..#..
8 .###./#...#/#...#/.###./#...#/#...#/.###.|9 .###./#...#/#...#/.####/....#/....#/.###.
a ...../...../.###./....#/.####/#...#/.####|b #..../#..../####./#...#/#...#/#...#/####.|c ..../..../.###/#.../#.../#.../.###|d ....#/....#/.####/#...#/#...#/#...#/.####
e ...../...../.###./#...#/#####/#..../.###.|f ..##/.#../###./.#../.#../.#../.#..|g ...../...../.####/#...#/#...#/.####/....#/.###.|h #..../#..../####./#...#/#...#/#...#/#...#
i #/./#/#/#/#/#|j ..#/.../..#/..#/..#/..#/#.#/.#.|k #.../#.../#..#/#.#./##../#.#./#..#|l #/#/#/#/#/#/#
m ...../...../##.#./#.#.#/#.#.#/#.#.#/#.#.#|n ...../...../####./#...#/#...#/#...#/#...#|o ...../...../.###./#...#/#...#/#...#/.###.|p ...../...../####./#...#/#...#/####./#..../#....
q ...../...../.####/#...#/#...#/.####/....#/....#|r ..../..../#.##/##../#.../#.../#...|s ..../..../.###/#.../.##./...#/###.|t .#../.#../###./.#../.#../.#../..##
u ...../...../#...#/#...#/#...#/#...#/.####|v ...../...../#...#/#...#/#...#/.#.#./..#..|w ...../...../#...#/#...#/#.#.#/#.#.#/.#.#.|x ...../...../#...#/.#.#./..#../.#.#./#...#
y ...../...../#...#/#...#/#...#/.####/....#/.###.|z ...../...../#####/...#./..#../.#.../#####
! #/#/#/#/#/./#|? .###./#...#/....#/...#./..#../...../..#..|. ././././././#|, ../../../../../../.#/#.|: ././#/././#/.|+ ...../..#../..#../#####/..#../..#../.....
- ..../..../..../####/..../..../....|/ ....#/...#./...#./..#../.#.../.#.../#....|' #/#/././././.|( .#/#./#./#./#./#./.#|) #./.#/.#/.#/.#/.#/#.|% ##..#/##.#./...#./..#../.#.../.#.##/#..##
× .../.../#.#/.#./#.#/.../...|↑ ..#../.###./#.#.#/..#../..#../..#../..#..|◆ ...../..#../.###./#####/.###./..#../.....|★ ...../..#../..#../#####/.###./.#.#./.....|· ./././#/././.|▲ ...../..#../..#../.###./.###./#####/.....|▼ ...../#####/.###./.###./..#../..#../.....|← ...../..#../.#.../#####/.#.../..#../.....|→ ...../..#../...#./#####/...#./..#../.....`)
  .split(/[|\n]/).forEach(g => { const rows = g.slice(2).split('/'); FONT[g[0]] = { rows, w: Math.max(...rows.map(r => r.length)) }; });
const tw = s => { let w = -1; for (const ch of s) w += (FONT[ch] ? FONT[ch].w : 3) + 1; return Math.max(0, w); };
function glyph(ch, col, ol, grad) {
  return spr(`f${ch}${col}${ol}${grad}`, () => { const g = FONT[ch]; return sprite(g.w + 2, g.rows.length + 2, 1, 1, () => {
    const on = (x, y) => g.rows[y] && g.rows[y][x] === '#';
    if (ol) for (let y = 0; y < g.rows.length; y++) for (let x = 0; x < g.w; x++) if (on(x, y)) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) D(x + i, y + j, ol);
    for (let y = 0; y < g.rows.length; y++) for (let x = 0; x < g.w; x++) if (on(x, y)) D(x, y, grad ? (y < 3 ? lt(col, 0.55) : y > 4 ? dk(col, 0.3) : col) : col);
  }, false); });
}
function btxt(s, x, y, col) { // text painted into the current sprite; y is the baseline
  for (const ch of s) { const g = FONT[ch]; if (g) g.rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') D(x + i, y - 7 + j, col); }); x += (g ? g.w : 3) + 1; }
}
return { LW, LH, HR, PXS, wpx, hpx, INK, hash, hash2, ease, dith, hexRGB, rgbHex, mix, toHex, lt, dk, u32, tr, sc, at,
    scan, E, R, P, Q, BL, ARC, U, SUB, AND, DZ, fill, D, L, C, spk, PT, hfield, rows, recolor, sprite, SPR, spr, bake, flashOf, FONT, tw, glyph, btxt };
}

const kit = makePaintKit();
let { LW } = kit; // the width of the screen, set from the shape of the window. Painted art keeps the 640 of the kit
const { LH, HR, PXS, wpx, hpx, INK, hash, ease, hexRGB, toHex, lt, dk, mix, sprite, fill, E, SPR, bake, flashOf, FONT, tw, glyph } = kit;
let ctx; // the canvas everything is composed on, scaled so that drawing code works in art pixels
function blit(s, x, y, flip) {
  if (flip) { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(s.cv, -s.ax, -s.ay, s.w, s.h); ctx.restore(); } else ctx.drawImage(s.cv, x - s.ax, y - s.ay, s.w, s.h);
}
const rect = (x, y, w, h, f) => { ctx.fillStyle = f; ctx.fillRect(x, y, w, h); };
const glow = f => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); }; // additive light
function halo(x, y, r, col, a = 1) { // soft radial light; col is "r,g,b"
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function pline(x0, y0, x1, y1, col, w = 1) { // pixel line drawn straight on the screen (lightning, ropes of light)
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); ctx.fillStyle = col;
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, o = (w - 1) >> 1; let err = dx + dy;
  for (;;) { ctx.fillRect(x0 - o, y0 - o, w, w); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
}

// ptxt: y is the baseline. al: 0 left, 0.5 centre, 1 right. k: integer scale. grad: two-tone letters for marks and banners.
function ptxt(s, x, y, col = '#ffffff', al = 0, ol = INK, k = 1, grad = false) {
  s = String(s); x = Math.round(x - tw(s) * k * al); y = Math.round(y);
  for (const ch of s) {
    const g = FONT[ch];
    if (g) { const q = glyph(ch, col, ol, grad); ctx.drawImage(q.cv, x - k, y - 8 * k, q.w * k, q.h * k); }
    x += ((g ? g.w : 3) + 1) * k;
  }
}
