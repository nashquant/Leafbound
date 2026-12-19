'use strict';
// Drawing for elements.js: the signs in the HUD, the light on a weapon, what each element leaves on a foe, and the elemental arts.
// The signs themselves are icons of scene.js (el_fire ...), so the HUD, the menus and the loot share them.
const NORMAL_LIGHT = { color: '#cdd6f0', rgb: '205,214,240' };
const elementLight = el => ELEMENTS[el] || NORMAL_LIGHT;
function elementSign(el, x, y, size = 0.5) { ctx.save(); ctx.translate(x, y); ctx.scale(size, size); blit(iconArt('el_' + (el || 'none')), 0, 0); ctx.restore(); }
function signBadge(el, x, y, r = 5.4) { // a sign on a dark coin, for the corner of a slot
  disc(x, y, r + 1, r + 1, INK); disc(x, y, r, r, '#20233f'); ring(x, y, r, r, elementLight(el).color, 0.9);
  elementSign(el, x, y, r / 11.5);
}

// One grain of an element: an ember, a flake, a curl of wind, a bubble, a chip, a spark, a ray or a wisp. k runs 0 to 1 over its life.
function elementGrain(el, x, y, k, s = 1, seed = 0) {
  const { color } = elementLight(el), a = Math.sin(k * Math.PI);
  if (a <= 0.02) return;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a;
  if (el === 'fire') { ctx.beginPath(); ctx.moveTo(-1.9 * s, 1.6 * s); ctx.quadraticCurveTo(-1.6 * s, -1.4 * s, 0.4 * s, -4.4 * s); ctx.quadraticCurveTo(2.6 * s, -0.6 * s, 1.6 * s, 1.8 * s); finishShape(k < 0.45 ? '#ffd45a' : color, '#b8361c', 0.7); }
  else if (el === 'water') { ctx.rotate(seed + k * 2); for (let i = 0; i < 3; i++) { ctx.rotate(TAU / 6); rect(-2.6 * s, -0.45 * s, 5.2 * s, 0.9 * s, '#e6faff'); } }
  else if (el === 'wind') { ctx.beginPath(); ctx.moveTo(-4.5 * s, 0); ctx.quadraticCurveTo(0, -2.6 * s, 4 * s, -0.4 * s); ctx.strokeStyle = '#c8ffe6'; ctx.lineWidth = 1.1 * s; ctx.stroke(); }
  else if (el === 'poison') { ring(0, 0, 2 * s, 2 * s, '#c6ff8a', 0.9 * s); disc(-0.6 * s, -0.7 * s, 0.6 * s, 0.6 * s, '#ffffff'); }
  else if (el === 'earth') { ctx.rotate(seed + k * 4); ctx.beginPath(); ctx.moveTo(-1.9 * s, 1.2 * s); ctx.lineTo(-0.4 * s, -2 * s); ctx.lineTo(2 * s, 0.9 * s); ctx.closePath(); finishShape('#f0c27a', '#5a3318', 0.6); }
  else if (el === 'spark') { ctx.rotate(seed); ctx.beginPath(); ctx.moveTo(-3 * s, -2 * s); ctx.lineTo(0.4 * s, -0.5 * s); ctx.lineTo(-0.5 * s, 0.6 * s); ctx.lineTo(3 * s, 2 * s); ctx.strokeStyle = '#fff6a8'; ctx.lineWidth = 1.1 * s; ctx.stroke(); }
  else if (el === 'holy') flashPoint(0, 0, 3.2 * s, '#fffbe0');
  else if (el === 'shadow') { disc(0, 0, 2.3 * s, 2.3 * s, '#8a45d8'); disc(0.8 * s, -0.6 * s, 1.5 * s, 1.5 * s, '#e8d0ff'); }
  else rect(-0.8 * s, -0.8 * s, 1.6 * s, 1.6 * s, '#ffffff');
  ctx.restore();
}
// The weapon keeps its own colors. Its element is light and grains that run from the hand to the tip.
const WEAPON_TIP = { knight: [25, -29], lord: [31, -44], ranger: [15, -24], assassin: [14, -15], mage: [17, -44], warlock: [16, -20] };
function weaponElement(p) {
  const el = attackElement(p);
  if (!el || p.rope) return;
  const { rgb } = ELEMENTS[el], t = G.t, busy = p.swing > 0, tip = busy ? [30, -30] : WEAPON_TIP[p.path] || WEAPON_TIP[p.cls], n = busy ? 9 : 7;
  const hx = p.face * 11, hy = -17, tx = p.face * tip[0], ty = tip[1], beat = 0.06 * Math.sin(t * 6);
  glow(() => { halo(tx, ty, busy ? 20 : 15, rgb, (busy ? 0.62 : 0.5) + beat); halo((hx + tx) / 2, (hy + ty) / 2, 15, rgb, 0.34 + beat); });
  const down = el === 'water' || el === 'earth' ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const age = t * (el === 'spark' ? 2.1 : 0.95) + i * 0.37, k = age % 1, u = (i * 0.618 + Math.floor(age) * 0.31) % 1; // a new place on the blade for each life
    elementGrain(el, lerp(hx, tx, u) + Math.sin(i * 2.4) * 3 + (el === 'wind' ? (k - 0.5) * 16 * p.face : 0), lerp(hy, ty, u) + down * k * 9, k, 1.2, i);
  }
}
// Burn and chill on a foe. Venom and the Solar Brand have their own marks in drawMon.
function foeElement(m, x, y) {
  const w = wpx(m.d.w), h = wpx(m.d.h);
  if (m.burnT > 0) {
    ctx.save(); ctx.globalAlpha = Math.min(1, m.burnT * 2);
    glow(() => halo(x, y - h * 0.4, w * 0.6 + 6, '255,120,50', 0.3 + 0.08 * Math.sin(G.t * 15)));
    for (let i = 0; i < 5; i++) { const k = (G.t * 1.5 + i / 5) % 1; elementGrain('fire', x + (i - 2) * w * 0.19 + Math.sin(G.t * 5 + i) * 1.6, y - h * (0.12 + k * 0.75), k, 1.15, i); }
    ctx.restore();
  }
  if (m.chillT > 0 && !(m.ice > 0)) {
    ctx.save(); ctx.globalAlpha = Math.min(1, m.chillT * 2) * 0.9;
    ring(x, y, w * 0.52, 3.2, '#bdefff', 1.3);
    for (let i = 0; i < 4; i++) { const k = (G.t * 0.7 + i / 4) % 1; elementGrain('water', x + Math.sin(i * 2.3 + G.t) * w * 0.46, y - h * (0.95 - k * 0.8), k, 1, i); }
    ctx.restore();
  }
}
function elementPill(el, cx, y, short) { // under the bar of a boss: what it is made of, and what beats it
  if (!isElement(el)) return;
  const best = beatenBy(el), a = short ? '' : elementName(el).toUpperCase(), b = 'WEAK TO ' + elementName(best).toUpperCase();
  const gap = short ? 21 : 30, w = tw(a) + tw(b) + gap + 16, x = cx - w / 2;
  enamel(x, y, w, 13, 4, '#181a34ee', ELEMENTS[el].color);
  elementSign(el, x + 9, y + 6.5, 0.46); ptxt(a, x + 17, y + 9.5, ELEMENTS[el].color, 0, null);
  elementSign(best, x + tw(a) + gap, y + 6.5, 0.46); ptxt(b, x + tw(a) + gap + 8, y + 9.5, '#ffffff', 0, null);
}
function drawLance(x, y, dir, s) { // Prism Lance and Dusk Arrow: a long blade of the element
  const { color, rgb } = elementLight(s.tint);
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  glow(() => { halo(0, 0, 34, rgb, 0.75); const g = ctx.createLinearGradient(-78, 0, 20, 0); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},.85)`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-78, 0); ctx.lineTo(4, -8); ctx.lineTo(4, 8); ctx.fill(); });
  for (const s1 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-34, s1 * 2); ctx.quadraticCurveTo(-8, s1 * 13, 10, s1 * 3); ctx.lineTo(-6, s1 * 2); finishShape(color, dk(color, 0.5), 0.9); }
  ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(6, -5.4); ctx.lineTo(-30, 0); ctx.lineTo(6, 5.4); ctx.closePath(); finishShape('#ffffff', dk(color, 0.45), 1.2);
  ctx.beginPath(); ctx.moveTo(27, 0); ctx.lineTo(6, 3.8); ctx.lineTo(-24, 0); ctx.fillStyle = color; ctx.globalAlpha = 0.65; ctx.fill(); ctx.globalAlpha = 1;
  flashPoint(27, 0, 7, '#ffffff');
  for (let i = 0; i < 6; i++) { const k = (G.t * 3 + i / 6) % 1; elementGrain(s.tint, 6 - k * 66, Math.sin(i * 2.6) * 9 * (0.4 + k), k, 1.2, i); }
  ctx.restore();
}
Object.assign(COMBATFX, {
  artCast(o, x, y, f) {
    const { color, rgb } = elementLight(o.el), e = ease(f); ctx.globalAlpha = 1 - f;
    glow(() => halo(x, y, 18 + 20 * e, rgb, 0.8 * (1 - f)));
    if (o.to) { const tx = X(o.to[0]), ty = Y(o.to[1]); for (let i = 0; i < 9; i++) { const k = clamp(f * 2.4 - i * 0.05, 0, 1); elementGrain(o.el, lerp(x, tx, k), lerp(y, ty, k) - Math.sin(k * Math.PI) * 26, 0.5, 1.5, i); } }
    ring(x, y, 5 + 14 * e, 9 + 17 * e, color, 2.6 * (1 - f));
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; elementGrain(o.el, x + Math.cos(a) * (8 + 22 * e), y + Math.sin(a) * (8 + 22 * e), 0.2 + f * 0.7, 1.2, a); }
  },
  fissure(o, x, y, f) { // slabs shoulder up out of the crack, hang, and sink back
    const { color, rgb } = elementLight(o.el), up = f < 0.22 ? ease(f / 0.22) : f < 0.6 ? 1 : 1 - (f - 0.6) / 0.4, big = 1 + o.n * 0.07;
    ctx.globalAlpha = f < 0.75 ? 1 : (1 - f) * 4;
    glow(() => { halo(x, y - 8, 34, rgb, 0.55 * (1 - f)); rect(x - 26, y - 1.5, 52, 3, `rgba(${rgb},${0.9 * (1 - f)})`); });
    for (const [dx, h, w, lean] of [[-15, 26, 8, -7], [13, 34, 9, 6], [-1, 50, 11, 2]]) {
      const top = y - h * up * big, l = lean * o.face;
      ctx.beginPath(); ctx.moveTo(x + dx - w, y + 1); ctx.lineTo(x + dx - w * 0.5 + l, top + h * 0.28 * up); ctx.lineTo(x + dx + l, top); ctx.lineTo(x + dx + w * 0.6 + l, top + h * 0.22 * up); ctx.lineTo(x + dx + w, y + 1); ctx.closePath(); finishShape('#a8703a', '#3d2116', 1.3);
      ctx.beginPath(); ctx.moveTo(x + dx - w * 0.5 + l, top + h * 0.28 * up); ctx.lineTo(x + dx + l, top); ctx.lineTo(x + dx - w * 0.1 + l * 0.5, y - h * 0.3 * up); ctx.closePath(); ctx.fillStyle = '#f2cb88'; ctx.fill();
    }
    for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5, r = 40 * ease(f); elementGrain(o.el, x + u * r, y - Math.sin(Math.min(1, f * 1.4) * Math.PI) * (28 + hash(i + o.n) * 26), 0.3 + f * 0.6, 1.5, i); }
    ring(x, y, 30 * ease(f) + 6, 5 * ease(f) + 1, color, 2.4 * (1 - f));
  },
  pillar(o, x, y, f) { // a thread of light marks the spot, then the pillar falls through it
    const { color, rgb } = elementLight(o.el), h = wpx(o.h), open = f < 0.16 ? 0.16 : f < 0.34 ? ease((f - 0.16) / 0.18) : 1 - ease((f - 0.34) / 0.66), w = 22 * open + 1;
    glow(() => {
      const g = ctx.createLinearGradient(0, y - h - 120, 0, y); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.35, `rgba(${rgb},${0.55 * open + 0.2})`); g.addColorStop(1, `rgba(${rgb},${0.85 * open + 0.15})`);
      rect(x - w, y - h - 120, w * 2, h + 120, g); const core = ctx.createLinearGradient(0, y - h - 120, 0, y); core.addColorStop(0, 'rgba(255,255,240,0)'); core.addColorStop(0.45, `rgba(255,255,240,${0.7 * open})`); core.addColorStop(1, `rgba(255,255,240,${0.75 * open})`);
      rect(x - w * 0.42, y - h - 120, w * 0.84, h + 120, core);
      halo(x, y - 8, 46 * open + 10, rgb, 0.85 * open + 0.1);
    });
    ctx.globalAlpha = 1 - f * f; const e = ease(Math.min(1, f * 1.6));
    ring(x, y, 34 * e, 6.5 * e, color, 3 * (1 - f) + 0.4); ring(x, y, 23 * e, 4.2 * e, '#ffffff', 1.5 * (1 - f));
    for (let i = 0; i < 8; i++) { const k = (f * 1.5 + i / 8) % 1; elementGrain(o.el, x + Math.sin(i * 2.4) * 19, y - k * h * 0.8, k, 1.3, i); }
  },
  cloud(o, x, y, f) { // rolling puffs that keep their edge, so the area reads
    const r = wpx(o.r), { color, rgb } = elementLight(o.el), t = G.t, fire = o.el === 'fire', grow = ease(Math.min(1, f * 6)), fade = f > 0.86 ? (1 - f) / 0.14 : 1;
    ctx.globalAlpha = fade; glow(() => halo(x, y, r * 1.15 * grow, rgb, 0.26 + 0.05 * Math.sin(t * 6)));
    ctx.globalAlpha = 0.5 * fade; ring(x, y, r * grow, r * 0.62 * grow, color, 1.4);
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * TAU + t * (i % 2 ? 0.5 : -0.35), d = r * grow * (0.3 + hash(i + 3) * 0.48), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.55, s = (9 + hash(i + 9) * 9) * grow * (1 + 0.1 * Math.sin(t * 4 + i));
      ctx.globalAlpha = (fire ? 0.2 : 0.34) * fade; disc(px, py, s + 1.6, (s + 1.6) * 0.84, fire ? '#a8242c' : '#24581c');
      ctx.globalAlpha = 0.5 * fade; disc(px, py, s, s * 0.8, fire ? '#ff6a2c' : '#6fc83a'); disc(px - s * 0.2, py - s * 0.24, s * 0.58, s * 0.44, fire ? '#ffd86a' : '#c4f47c');
      if (fire) glow(() => halo(px, py, s * 1.25, '255,130,40', 0.34 * fade));
    }
    ctx.globalAlpha = fade;
    for (let i = 0; i < 12; i++) { const k = (t * 0.8 + i / 12) % 1; elementGrain(o.el, x + Math.sin(i * 1.9) * r * 0.75, y + 14 - k * 46, k, 1.6, i); }
  },
  infuse(o, x, y, f, p) { // the forge: grains spiral into the hand, then the sign opens over the hero
    const { color, rgb } = elementLight(o.el), cx = p ? X(p.x) : x, cy = p ? Y(p.y) - 28 : y, e = ease(f); ctx.globalAlpha = 1 - f * f;
    glow(() => halo(cx, cy, 26 + 30 * f, rgb, 0.8 * (1 - f)));
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + f * 6, r = 46 * (1 - e) + 5; elementGrain(o.el, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, 0.5, 1.5, a); }
    ring(cx, cy, 8 + 30 * e, 8 + 30 * e, color, 2.6 * (1 - f)); elementSign(o.el, cx, cy - 46 - 8 * e, 0.9);
  },
});
