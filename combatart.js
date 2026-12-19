'use strict';
// Drawing for combat.js: sweet spot, flow, blooms, champions, poise and the boss signatures.
// Every warning has a shape of its own: spikes rise where it hurts, a green floor is safe. Colour never carries the meaning alone.
const TAU = Math.PI * 2;
const lerp = (a, b, k) => a + (b - a) * k;
function ring(x, y, rx, ry, color, width = 1.5) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); }
function disc(x, y, rx, ry, color) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU); ctx.fillStyle = color; ctx.fill(); }

// ---------- blooms ----------
// Five silhouettes: flame petals, a pinwheel, a star, a shield rosette and a bell with drops.
function bloomHead(id, r, t = 0) {
  const { color, rgb } = BLOOMS[id], dark = dk(color, 0.42), light = lt(color, 0.5);
  const petal = (n, shape, turn = 0) => { for (let i = 0; i < n; i++) { ctx.save(); ctx.rotate(turn + i / n * TAU); ctx.beginPath(); shape(); finishShape(i % 2 ? color : lt(color, 0.14), dark, 1); ctx.restore(); } };
  glow(() => halo(0, 0, r * 2.1, rgb, 0.46 + 0.14 * Math.sin(t * 5)));
  if (id === 'fury') petal(5, () => { ctx.moveTo(-r * 0.36, 0); ctx.quadraticCurveTo(-r * 0.62, -r * 0.7, r * 0.12, -r * 1.2); ctx.quadraticCurveTo(r * 0.1, -r * 0.72, r * 0.5, -r * 0.56); ctx.quadraticCurveTo(r * 0.5, -r * 0.1, 0, 0); });
  else if (id === 'gale') petal(4, () => { ctx.moveTo(0, 0); ctx.quadraticCurveTo(-r * 0.75, -r * 0.5, -r * 0.1, -r * 1.12); ctx.quadraticCurveTo(r * 0.85, -r * 0.95, r * 0.55, -r * 0.2); ctx.quadraticCurveTo(r * 0.2, -r * 0.5, 0, 0); }, t * 1.6);
  else if (id === 'star') petal(8, () => { const l = r * 1.16; ctx.moveTo(-r * 0.24, 0); ctx.lineTo(0, -l); ctx.lineTo(r * 0.24, 0); }, t * 0.4);
  else if (id === 'ward') petal(6, () => { ctx.moveTo(-r * 0.3, 0); ctx.lineTo(-r * 0.46, -r * 0.72); ctx.lineTo(0, -r * 1.02); ctx.lineTo(r * 0.46, -r * 0.72); ctx.lineTo(r * 0.3, 0); });
  else petal(5, () => { ctx.moveTo(0, 0); ctx.bezierCurveTo(-r * 0.8, -r * 0.3, -r * 0.6, -r * 1.12, 0, -r); ctx.bezierCurveTo(r * 0.6, -r * 1.12, r * 0.8, -r * 0.3, 0, 0); }, 0.3);
  disc(0, 0, r * 0.4, r * 0.4, dark); disc(-r * 0.04, -r * 0.05, r * 0.3, r * 0.3, light); disc(-r * 0.12, -r * 0.14, r * 0.12, r * 0.12, '#ffffff');
}
function bloomIcon(id, x, y, r) { ctx.save(); ctx.translate(x, y); bloomHead(id, r, G.t); ctx.restore(); }
function drawBloom(d, x, y, still) {
  const t = G.t, { rgb, color, name } = BLOOMS[d.id], lift = still ? 15 + Math.sin(t * 3 + d.x) * 1.5 : 6;
  if (still) {
    glow(() => {
      const g = ctx.createLinearGradient(0, y - 70, 0, y);
      g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},.34)`); rect(x - 7, y - 70, 14, 70, g);
      halo(x, y, 18, rgb, 0.4);
    });
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3, y - lift / 2, x, y - lift); ctx.strokeStyle = '#2f6b42'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.strokeStyle = '#7fd083'; ctx.lineWidth = 1; ctx.stroke();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.quadraticCurveTo(x + s * 4, y - 9, x + s * 9, y - 6); ctx.quadraticCurveTo(x + s * 5, y - 1, x, y - 2); finishShape('#54ad63', '#1f4b33', 0.9); }
    for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i / 3) % 1; flashPoint(x + Math.sin(t * 2 + i * 2.1) * 9, y - 14 - k * 34, 3 * Math.sin(k * Math.PI), lt(color, 0.5)); }
    if (Math.abs(G.p.x - d.x) < 44) ptxt(name, x, y - 38, color, 0.5);
  }
  ctx.save(); ctx.translate(x, y - lift); if (!still) ctx.rotate(t * 9); else ctx.rotate(Math.sin(t * 2 + d.x) * 0.1);
  bloomHead(d.id, 9.5, t); ctx.restore();
}

// ---------- the hero ----------
function heroCombat(p) { // behind the sprite, around its feet
  const t = G.t, rank = flowRank(p);
  if (p.plunge != null) glow(() => { for (let i = 0; i < 5; i++) { const x = (i - 2) * 7, h = 30 + hash(i + 3) * 34; const g = ctx.createLinearGradient(0, -30 - h, 0, -8); g.addColorStop(0, 'rgba(255,220,130,0)'); g.addColorStop(1, 'rgba(255,220,130,.75)'); rect(x - 1.2, -30 - h, 2.4, h + 22, g); } });
  if (rank >= 2) {
    glow(() => halo(0, -24, rank === 3 ? 40 : 30, '110,235,255', (rank === 3 ? 0.34 : 0.18) + 0.06 * Math.sin(t * 7)));
    for (let i = 0; i < rank * 2; i++) { // light climbs around the hero, faster at full flow
      const k = (t * (rank === 3 ? 1.5 : 0.9) + i / (rank * 2)) % 1, a = k * 5 + i * 2.1;
      rect(Math.cos(a) * 17 - 0.75, 2 - k * 50, 1.5, 5 * Math.sin(k * Math.PI), rank === 3 ? '#d8ffff' : '#7fe4ff');
    }
  }
  const on = bloomIds.filter(id => bloomOn(p, id));
  on.forEach((id, i) => { // one petal ring per bloom that still works. It blinks before it ends
    const b = BLOOMS[id], left = p.blooms[id];
    if (left < 2 && Math.floor(t * 8) % 2) return;
    glow(() => halo(0, -22, 30, b.rgb, 0.22));
    for (let j = 0; j < 3; j++) {
      const a = t * (2.2 + i * 0.4) + j / 3 * TAU + i * 1.1;
      ctx.save(); ctx.translate(Math.cos(a) * 20, -8 - i * 8 + Math.sin(a) * 5); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-3.5, 0); ctx.quadraticCurveTo(0, -3, 3.5, 0); ctx.quadraticCurveTo(0, 3, -3.5, 0); finishShape(b.color, dk(b.color, 0.35), 0.7); ctx.restore();
    }
  });
}
function heroGuard(p) { // in front of the sprite: the Ward bubble, one plate for every hit left
  if (!(p.wardN > 0)) return;
  disc(0, -24, 24, 31, 'rgba(124,200,255,.13)'); ring(0, -24, 24, 31, '#bfe6ff', 1.4);
  for (let i = 0; i < p.wardN; i++) { ctx.save(); ctx.translate((i - (p.wardN - 1) / 2) * 9, -60); ctx.beginPath(); ctx.moveTo(-3, -3); ctx.lineTo(3, -3); ctx.lineTo(3, 1); ctx.lineTo(0, 4); ctx.lineTo(-3, 1); finishShape('#8fd4ff', '#1f3f68', 1); ctx.restore(); }
}

// ---------- monsters ----------
function champMark(m, x, y) { // the reach of a champion, and its ties to the foes it helps
  const c = CHAMPS[m.d.champ], r = wpx(CHAMP.r), t = G.t, near = Math.abs(G.p.x - m.x) < 460;
  ctx.save(); ctx.setLineDash([7, 5]); ctx.lineDashOffset = -t * 14;
  if (near && m.d.champ !== 'storm') ring(x, y, r, 9, `rgba(${c.rgb},.55)`, 1.4);
  ctx.setLineDash([]);
  glow(() => halo(x, y - wpx(m.d.h) / 2, wpx(m.d.w) * 0.95, c.rgb, 0.36 + 0.1 * Math.sin(t * 5)));
  ring(x, y + 1, wpx(m.d.w) * 0.62, 4, c.color, 1.8);
  if (near && m.stun <= 0 && m.d.champ !== 'storm') for (const o of G.mons) if (o !== m && !o.dead && !o.d.boss && !o.d.prop && Math.hypot(o.x - m.x, o.y - m.y) < CHAMP.r) {
    const ox = X(o.x), oy = Y(o.y) - wpx(o.d.h) * 0.5, ay = y - wpx(m.d.h) * 0.6;
    ctx.beginPath(); ctx.moveTo(x, ay); ctx.quadraticCurveTo((x + ox) / 2, Math.min(ay, oy) - 16, ox, oy); ctx.strokeStyle = `rgba(${c.rgb},.6)`; ctx.lineWidth = 1.6; ctx.stroke();
    if (m.d.champ === 'ward') { ring(ox, oy, wpx(o.d.w) * 0.55, wpx(o.d.h) * 0.6, `rgba(${c.rgb},.75)`, 1.2); }
    else flashPoint(ox, Y(o.y) - wpx(o.d.h) - 2, 3.5 + Math.sin(t * 14), c.color);
  }
  ctx.restore();
}
function champCrest(m, x, top) { // ward: a shield. rally: a horned banner. storm: a bolt
  const { color } = CHAMPS[m.d.champ]; ctx.save(); ctx.translate(x, top - 26 + Math.sin(G.t * 4) * 1.2); ctx.beginPath();
  if (m.d.champ === 'ward') { ctx.moveTo(-5, -5); ctx.lineTo(5, -5); ctx.lineTo(5, 1); ctx.lineTo(0, 6); ctx.lineTo(-5, 1); }
  else if (m.d.champ === 'rally') { ctx.moveTo(-5, 5); ctx.lineTo(-5, -6); ctx.lineTo(6, -3); ctx.lineTo(-2.5, 0.5); ctx.lineTo(-2.5, 5); }
  else { ctx.moveTo(1.5, -7); ctx.lineTo(-4.5, 1); ctx.lineTo(-0.5, 1); ctx.lineTo(-2, 7); ctx.lineTo(4.5, -1.5); ctx.lineTo(0.5, -1.5); }
  finishShape(color, INK, 1.4); ctx.restore();
}
function monCombat(m, x, y, top) { // over a monster: sweet spot, stagger and fury
  const p = G.p, t = G.t;
  if ((m.aggro > 0 || m.d.boss) && m.seal?.phase !== 'calm' && (m.x - p.x) * p.face > 0 && Math.abs(p.y - m.y) < 90 && Math.abs(m.x - p.x) < 480 && inSpot(p, m)) { // the hero stands where this hit pays
    const w = wpx(m.d.w) * 0.5 + 5;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * (w + 4), y - 4); ctx.lineTo(x + s * w, y - 1); ctx.lineTo(x + s * (w + 4), y + 2); finishShape('#ffe27a', INK, 1); }
  }
  if (m.d.champ) champCrest(m, x, top);
  if (m.staggerT > 0) {
    const h = wpx(m.d.h), k = clamp(m.staggerT / POISE.time, 0, 1);
    glow(() => halo(x, y - h / 2, wpx(m.d.w) * 0.8 + 16, '255,214,110', 0.34 + 0.1 * Math.sin(t * 12)));
    ctx.beginPath(); ctx.arc(x, y - h - 12, 8, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.stroke(); ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 2.4; ctx.stroke();
    ptxt('150%', x, y - h - 25, '#fff3a8', 0.5);
  }
  if (m.furyT > 0) {
    glow(() => halo(x, y - wpx(m.d.h) / 2, wpx(m.d.w) * 0.85, '255,60,70', 0.3 + 0.1 * Math.sin(t * 16)));
    for (let i = 0; i < 5; i++) { const k = (t * 1.3 + i / 5) % 1; flameTongue(x + (i - 2) * wpx(m.d.w) * 0.22, y - k * wpx(m.d.h) * 0.5, 7 * (1 - k), 16 * (1 - k), i, '#ff4a4a'); }
  }
}

// ---------- HUD ----------
function drawCombatHud(p, y) {
  const rank = flowRank(p), x = 456, w = 70, t = G.t, full = rank === 3;
  if (full) glow(() => halo(x + w / 2, y - 6, 48, '110,235,255', 0.3 + 0.1 * Math.sin(t * 8)));
  bar(x, y - 11, w, p.flow, full ? '#1fb6d8' : ['#4a6c9a', '#3b86c0', '#2f9fd0'][rank], full ? 'X  Flow Break' : rank ? `Flow +${Math.round(FLOW.bonus[rank] * 100)}%` : 'Flow');
  for (const k of FLOW.marks.slice(0, 2)) rect(x + w * k, y - 10, 1, 9, '#e8fbff');
  enamel(x + w + 2, y - 12, 11, 11, 3, '#ffe18b', '#412849'); ptxt('3', x + w + 7.5, y - 3, INK, 0.5, null);
  for (let i = 0; i < BLOOM.flask; i++) {
    const cx = x + w + 21 + i * 15, id = p.flask[i];
    disc(cx, y - 6, 6.6, 6.6, '#1a1c38'); ring(cx, y - 6, 6.6, 6.6, id ? BLOOMS[id].color : '#5a5f8c', 1.2);
    if (id) bloomIcon(id, cx, y - 6, 4.6);
  }
  bloomIds.filter(id => bloomOn(p, id)).forEach((id, i) => { // what works now, and for how long
    const b = BLOOMS[id], bx = x + i * 34;
    enamel(bx, y - 27, 32, 13, 4, '#181a34e6', b.color); bloomIcon(id, bx + 8, y - 20.5, 4);
    ptxt(id === 'ward' ? '×' + p.wardN : Math.ceil(p.blooms[id]) + 's', bx + 22, y - 17, b.color, 0.5, null);
  });
}
function drawPoise(m, x, y, w) {
  if (!hasPoise(m)) return;
  const k = m.staggerT > 0 ? m.staggerT / POISE.time : m.poise || 0;
  rect(x, y, w, 3, INK); rect(x + 0.5, y + 0.5, (w - 1) * clamp(k, 0, 1), 2, m.staggerT > 0 ? '#fff3a8' : k > 0.8 && Math.floor(G.t * 8) % 2 ? '#ffffff' : '#ffc23d');
}
function drawSignBanner(m) { // the name and the rule of a signature, for the first seconds of it
  const s = m?.sign, age = G.t - (G.signT ?? -9);
  if (!s || age > 3) return;
  const sign = SIGNATURES[s.id], w = Math.max(tw(sign.rule), tw(sign.name) + 20) + 22, x = LW / 2 - w / 2, a = Math.min(1, age * 5, (3 - age) * 3);
  ctx.save(); ctx.globalAlpha = a;
  enamel(x, 60, w, 27, 6, '#2a1638f2', '#ff9fd0');
  ptxt(sign.name.toUpperCase(), LW / 2, 72, '#ffd0ea', 0.5, null); ptxt(sign.rule, LW / 2, 82, '#ffffff', 0.5, null);
  ctx.restore();
}

// ---------- signatures: the floor ----------
function band(x0, x1, k, bad, rgb = bad ? '255,84,84' : '96,240,160') { // a stretch of floor, in world units. Spikes: it strikes here. Flat green: it does not
  const a = Math.max(-12, X(x0)), b = Math.min(LW + 12, X(x1)); if (b <= a) return;
  const h = bad ? 26 + 58 * k : 34, g = ctx.createLinearGradient(0, GY - h, 0, GY);
  g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${bad ? 0.34 + 0.36 * k : 0.34})`);
  rect(a, GY - h, b - a, h, g); rect(a, GY - 1, b - a, 3, `rgb(${rgb})`);
  if (bad) { ctx.fillStyle = `rgb(${rgb})`; const start = Math.ceil((x0 - 1) / 26) * 26; for (let wx = start; wx < x1; wx += 26) { const sx = X(wx); if (sx < a || sx > b) continue; const sh = 6 + 15 * k * (0.75 + 0.25 * Math.sin(G.t * 16 + wx)); ctx.beginPath(); ctx.moveTo(sx - 4, GY); ctx.lineTo(sx, GY - sh); ctx.lineTo(sx + 4, GY); ctx.fill(); } }
}
function boulder(x, y, seed, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); disc(0, 1, 24, 3.4, 'rgba(20,14,28,.34)');
  const pts = [[-21, 0], [-24, -13], [-17, -27], [-6, -35], [9, -33], [20, -23], [24, -9], [20, 0]].map(([a, b], i) => [a + (hash(seed + i) - 0.5) * 4, b + (b ? (hash(seed + i + 9) - 0.5) * 4 : 0)]);
  ctx.beginPath(); pts.forEach(([a, b]) => ctx.lineTo(a, b)); finishShape('#6f6478', INK, 1.8);
  ctx.beginPath(); for (const q of [pts[2], pts[3], pts[4], [4, -20], [-9, -15]]) ctx.lineTo(...q); finishShape('#a89bb0');
  ctx.beginPath(); for (const q of [pts[5], pts[6], pts[7], [5, 0], [4, -20], pts[4]]) ctx.lineTo(...q); finishShape('#4c4358');
  ctx.beginPath(); ctx.moveTo(-12, -24); ctx.lineTo(-3, -31); ctx.lineTo(5, -30); ctx.strokeStyle = '#dcd2e2'; ctx.lineWidth = 1.6; ctx.stroke();
  pline(-9, -15, -13, -5, '#3a3246', 1.3); pline(4, -20, 1, -8, '#3a3246', 1.3); pline(1, -8, 7, -2, '#3a3246', 1);
  for (let i = 0; i < 4; i++) disc(-15 + i * 9, -1, 4, 2.4, i % 2 ? '#4f8a57' : '#6cab68');
  ctx.restore();
}
function lampPost(x, lit, n, t) {
  rect(x - 2, GY - 62, 4, 62, INK); rect(x - 1, GY - 62, 2, 62, '#6a7a94'); rect(x - 8, GY - 3, 16, 4, INK); rect(x - 7, GY - 3, 14, 2, '#8a9ab4');
  if (lit) glow(() => { halo(x, GY - 72, 46 + 4 * Math.sin(t * 12), '255,214,110', 0.85); const g = ctx.createLinearGradient(0, GY - 70, 0, GY); g.addColorStop(0, 'rgba(255,220,130,.5)'); g.addColorStop(1, 'rgba(255,220,130,.1)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 6, GY - 66); ctx.lineTo(x + 6, GY - 66); ctx.lineTo(x + 34, GY); ctx.lineTo(x - 34, GY); ctx.fill(); });
  ctx.beginPath(); ctx.moveTo(x - 8, GY - 64); ctx.lineTo(x - 10, GY - 78); ctx.lineTo(x, GY - 85); ctx.lineTo(x + 10, GY - 78); ctx.lineTo(x + 8, GY - 64); finishShape(lit ? '#ffe89a' : '#31405c', INK, 1.8);
  pline(x, GY - 84, x, GY - 64, lit ? '#fffbe0' : '#51648a', 1.2);
  if (lit && n) ptxt(String(n), x, GY - 92, '#fff3a8', 0.5, INK, 2);
}
const worn = { fire: ['255,112,44', '#ff8a3c', '#ffe6a0'], frost: ['92,190,255', '#7ad0ff', '#f0fdff'] };
const SIGNART = {
  golem(m, s, k) { const r = SIGNATURES.golem.r, l = arenaLeft(); band(m.x - r, m.x + r, k, s.near); band(l, m.x - r, k, !s.near); band(m.x + r, G.map.w, k, !s.near); for (const d of [-1, 1]) { const x = X(m.x + d * r); rect(x - 1, GY - 46, 2, 46, '#ffffff'); ctx.beginPath(); ctx.moveTo(x - 4, GY - 46); ctx.lineTo(x, GY - 54); ctx.lineTo(x + 4, GY - 46); finishShape('#c9b8ff', INK, 1); } },
  ram(m, s, k) {
    const p = G.p, x = X(p.x), caught = Math.abs(m.x - p.x) < SIGNATURES.ram.r + m.d.w / 2, col = caught ? '#8affb6' : '#ffd465', rgb = caught ? '110,255,170' : '255,190,70', t = G.t;
    disc(x, GY, wpx(SIGNATURES.ram.r), 9, `rgba(${rgb},.2)`); ring(x, GY, wpx(SIGNATURES.ram.r), 9, col, 1.8); ring(x, GY, wpx(SIGNATURES.ram.r) * k, 9 * k, '#ffffff', 1.2);
    const tx = X(m.x), d = Math.sign(tx - x) || 1; if (!caught) for (let i = 0; i < 4; i++) { const u = (t * 1.6 + i / 4) % 1, ax = x + d * (26 + u * Math.min(130, Math.abs(tx - x) - 40)); ctx.beginPath(); ctx.moveTo(ax, GY - 16); ctx.lineTo(ax + d * 7, GY - 11); ctx.lineTo(ax, GY - 6); finishShape(col, INK, 1); }
  },
  diver(m, s) { for (const o of s.motes) if (!o.done) { const x = X(o.x), y = Y(o.y) + Math.sin(G.t * 4 + o.i) * 2, d = Math.sign(m.x - o.x); for (let i = 1; i < 4; i++) ring(x - d * (8 + i * 6), y + Math.sin(G.t * 5 + i) * 2, 3 - i * 0.6, 3 - i * 0.6, `rgba(190,245,255,${0.6 - i * 0.13})`, 1); glow(() => halo(x, y, 20, '130,230,255', 0.5)); disc(x, y, 9, 9, 'rgba(120,215,240,.4)'); ring(x, y, 9, 9, '#dcfbff', 1.6); ctx.beginPath(); ctx.arc(x, y, 6, 3.5, 4.6); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8; ctx.stroke(); } },
  scald(m, s, k) {
    for (const side of [-1, 1]) { const el = side === s.fire ? 'fire' : 'frost', a = side < 0 ? arenaLeft() : s.x, b = side < 0 ? s.x : G.map.w, bad = el === s.worn; band(a, b, bad ? k : 0.1, bad, worn[el][0]); for (let i = 0; i < 9; i++) { const wx = s.x + side * (30 + i * 46), x = X(wx); if (wx < arenaLeft() || wx > G.map.w || x < -10 || x > LW + 10) continue; if (el === 'fire') flameTongue(x, GY, 8, 13 + 5 * Math.sin(G.t * 9 + i), i, '#ff8a3c'); else { ctx.beginPath(); ctx.moveTo(x - 4, GY); ctx.lineTo(x - 1, GY - 11 - 5 * hash(i)); ctx.lineTo(x + 4, GY); finishShape('#a9e6ff', '#2c6fa8', 1); } } }
    const x = X(s.x); rect(x - 1, GY - 70, 2, 70, 'rgba(255,255,255,.75)');
  },
  dragon(m, s, k) {
    for (const r of s.rocks) { const x = X(r.x); if (!r.down) { disc(x, GY, 34 * (0.4 + 0.6 * k), 6, 'rgba(60,10,20,.55)'); ring(x, GY, 34, 6, '#ff6a5a', 1.8); if (k > 0.5) boulder(x, GY - 230 * (1 - (k - 0.5) * 2), r.x); } else { boulder(x, GY, r.x, 1.15); if (s.phase === 'inhale') { const d = Math.sign(r.x - m.x), a = r.x, b = r.x + d * SIGNATURES.dragon.lee; band(Math.min(a, b), Math.max(a, b), k, false); ptxt('Safe', X((a + b) / 2), GY - 34, '#b8ffd2', 0.5); } } }
    if (s.phase === 'inhale') glow(() => { const x = X(m.x) + m.face * 38, y = Y(m.y) - 46; halo(x, y, 26 + 34 * k, '255,120,40', 0.5 + 0.4 * k); for (let i = 0; i < 10; i++) { const u = 1 - (G.t * 1.5 + i / 10) % 1; flashPoint(x + m.face * u * 90, y + (hash(i) - 0.5) * 80 * u, 3.5 * (1 - u) + 1, '#ffd08a'); } });
  },
  matriarch(m, s, k) {
    const p = G.p, R = SIGNATURES.matriarch.rope;
    for (const t of s.thorns) { const x = X(t.x); if (!t.up) { disc(x, GY, 22, 4, 'rgba(255,80,90,.28)'); ring(x, GY, 22 * (1 - t.t / 0.62), 4, '#ff7a7a', 1.6); } else for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * 8 - 4, GY); ctx.quadraticCurveTo(x + i * 8 - 2, GY - 16, x + i * 10, GY - 30 + Math.abs(i) * 6); ctx.lineTo(x + i * 8 + 4, GY); finishShape(i % 2 ? '#8a3f6a' : '#b4557f', '#36152e', 1.2); } }
    if (s.phase !== 'tied') return;
    const x = X(s.x), hx = X(p.x), hy = Y(p.y) - 16, pull = clamp(Math.abs(p.x - s.x) / R, 0, 1);
    for (const d of [-1, 1]) { const wx = s.x + d * R; if (wx < arenaLeft() + 20 || wx > G.map.w - 20) continue; const fx0 = X(wx); rect(fx0 - 1, GY - 34, 2, 34, '#d9ffe6'); ctx.beginPath(); ctx.moveTo(fx0, GY - 34); ctx.lineTo(fx0 + d * 13, GY - 29); ctx.lineTo(fx0, GY - 23); finishShape('#6cf0a0', INK, 1.2); }
    ctx.beginPath(); ctx.moveTo(x, GY - 8); ctx.quadraticCurveTo((x + hx) / 2, GY - 4 + 14 * (1 - pull), hx, hy); ctx.strokeStyle = '#36152e'; ctx.lineWidth = 7 - 2.5 * pull; ctx.stroke(); ctx.strokeStyle = pull > 0.75 ? '#ffd08a' : '#b06a86'; ctx.lineWidth = 4 - 2 * pull; ctx.stroke();
    const pulse = 1 + 0.12 * Math.sin(G.t * (6 + 12 * k)); disc(x, GY, 17 * pulse, 5, '#4a1f3c'); disc(x, GY - 7, 12 * pulse, 10 * pulse, '#36152e'); disc(x, GY - 7.5, 10 * pulse, 8.4 * pulse, '#c24f7c'); disc(x - 3, GY - 11, 3.4, 2.4, '#ffb7cf');
    ctx.beginPath(); ctx.arc(hx, Y(p.y) - 26, 24, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k)); ctx.strokeStyle = '#ff9a7a'; ctx.lineWidth = 2; ctx.stroke();
  },
  broodmother(m) { const x = X(m.x); disc(x, GY + 1, wpx(m.d.w) * 0.62, 5.5, 'rgba(14,8,26,.78)'); },
  ironback(m, s, k) {
    for (const r of s.rocks) if (!r.gone) boulder(X(r.x), GY, r.x, 1.15);
    if (s.phase !== 'paw') return;
    const stop = s.rocks.filter(r => !r.gone && (r.x - m.x) * m.face > 0).sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0], end = stop ? stop.x : m.face > 0 ? G.map.w : arenaLeft();
    band(Math.min(m.x, end), Math.max(m.x, end), k, true); if (stop) { const far = stop.x + m.face * 170; band(Math.min(stop.x, far), Math.max(stop.x, far), k, false); }
  },
  frostclaw(m, s) { const x = X(s.lx); disc(x, GY, wpx(SIGNATURES.frostclaw.r), 8, 'rgba(255,200,110,.3)'); ring(x, GY, wpx(SIGNATURES.frostclaw.r), 8, '#ffd98a', 1.8); },
  kraken(m, s) {
    const x = X(s.x), t = G.t, r = wpx(SIGNATURES.kraken.r);
    for (let i = 0; i < 16; i++) { const d = i % 2 ? 1 : -1, u = 1 - (t * 0.7 + hash(i)) % 1, lx = x + d * (r + u * 260), y = GY - 3 - hash(i + 20) * 26; ctx.globalAlpha = 0.75 * Math.sin(u * Math.PI); pline(lx, y, lx - d * 18, y + 1, i % 3 ? '#7fe0f0' : '#e2feff', 1.6); } ctx.globalAlpha = 1;
    disc(x, GY, r + 5, 11, '#0b1c33'); disc(x, GY, r, 9, '#05101f'); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(x, GY, r * (1 - i * 0.2), 9 * (1 - i * 0.2), 0, t * 4 + i, t * 4 + i + 3.6); ctx.strokeStyle = i % 2 ? '#3ba9c4' : '#a9f2ff'; ctx.lineWidth = 2; ctx.stroke(); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI, sx = x + Math.cos(a) * (r + 1), sy = GY + Math.sin(a) * 7; ctx.beginPath(); ctx.moveTo(sx - 3.5, sy + 1); ctx.lineTo(sx, sy - 9 - 3 * Math.sin(t * 8 + i)); ctx.lineTo(sx + 3.5, sy + 1); finishShape('#f4ead0', '#3d2a3a', 1); }
    for (const q of s.marks) { const mx = X(q.x), k = 1 - q.t / q.t0; disc(mx, GY, 43, 7, 'rgba(255,70,90,.25)'); ring(mx, GY, 43, 7, '#ff6a78', 1.8); ring(mx, GY, 43 * k, 7 * k, '#ffd0d4', 1.6); rect(mx - 2, GY - 90 * (1 - k) - 14, 4, 12, '#ff8a94'); }
  },
  harbor(m, s, k) { const show = s.phase === 'show'; if (!show) band(arenaLeft(), G.map.w, k * 0.7, true); s.xs.forEach((wx, i) => { const x = X(wx); if (!show) ring(x, GY, wpx(SIGNATURES.harbor.r), 7, '#d8e4ff', 1.6); lampPost(x, show && s.order[s.i] === i && s.left > 0.12, show ? s.i + 1 : 0, G.t); }); },
};
function drawSign(m) { const s = m.sign; ctx.save(); SIGNART[s.id](m, s, 1 - clamp(s.left / s.duration, 0, 1)); ctx.restore(); }

// ---------- signatures: in front of everything that moves ----------
const SIGNFRONT = {
  ram(m, s, k) { // the brand over the hero
    const p = G.p, x = X(p.x), y = Y(p.y) - 66, t = G.t, hot = s.left < 0.75;
    glow(() => halo(x, y, 24, '255,220,90', 0.55 + 0.3 * k)); ctx.beginPath(); ctx.arc(x, y, 12, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k)); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = hot && Math.floor(t * 12) % 2 ? '#ffffff' : '#ffd23f'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.beginPath(); for (const [a, b] of [[1.5, -8], [-5, 1], [-0.5, 1], [-2, 8], [5, -2], [0.5, -2]]) ctx.lineTo(x + a, y + b); finishShape('#fff3a0', '#a35a10', 1.2);
  },
  scald(m, s, k) { const p = G.p, x = X(p.x), y = Y(p.y) - 66, [rgb, col, hi] = worn[s.worn]; glow(() => halo(x, Y(p.y) - 26, 34, rgb, 0.55)); ring(x, y, 11, 11, INK, 4); ring(x, y, 11, 11, col, 2); if (s.worn === 'fire') flameTongue(x, y + 7, 9, 15, 2, col); else for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + G.t; pline(x - Math.cos(a) * 7, y - Math.sin(a) * 7, x + Math.cos(a) * 7, y + Math.sin(a) * 7, hi, 1.6); } },
  frostclaw(m, s) {
    const x = X(s.lx), y = GY - 34, r = wpx(SIGNATURES.frostclaw.r), a = clamp(s.t / 0.8, 0, 1) * clamp(s.left / 0.5 + 0.4, 0, 1), t = G.t;
    const g = ctx.createRadialGradient(x, y, r * 0.75, x, y, r * 2.3); g.addColorStop(0, 'rgba(214,232,250,0)'); g.addColorStop(0.5, `rgba(206,226,246,${0.5 * a})`); g.addColorStop(1, `rgba(190,212,238,${0.8 * a})`); rect(0, CAMY, LW, LH, g);
    for (let i = 0; i < 46; i++) { const sx = ((hash(i) * 900 - t * (260 + hash(i + 5) * 200)) % 700 + 700) % 700 - 30, sy = CAMY + hash(i + 9) * 320 + Math.sin(t * 2 + i) * 5; pline(sx, sy, sx + 13, sy - 2, `rgba(255,255,255,${0.75 * a})`, 1.4); }
    glow(() => { halo(x, y - 34, r * 1.1, '255,190,90', 0.5); halo(x, y - 50, 18, '255,240,190', 0.9); }); ctx.beginPath(); ctx.moveTo(x - 6, y - 42); ctx.lineTo(x - 7, y - 54); ctx.lineTo(x, y - 61); ctx.lineTo(x + 7, y - 54); ctx.lineTo(x + 6, y - 42); finishShape('#ffe08a', '#5a3420', 1.6);
    const mx = X(m.x) + m.face * 26, my = Y(m.y) - 34, tell = m.bs === 'tele' || s.to != null; glow(() => halo(mx, my, tell ? 26 : 14, '90,200,255', 0.9)); for (const d of [-3, 4]) disc(mx + d, my, 2.4, tell ? 2.4 : 1.4, '#ffffff'); // his eyes stay visible through the snow
    if (m.bs === 'tele') { const d = m.face; for (let i = 0; i < 4; i++) { const ax = mx + d * (20 + i * 16); ctx.beginPath(); ctx.moveTo(ax, GY - 20); ctx.lineTo(ax + d * 9, GY - 13); ctx.lineTo(ax, GY - 6); finishShape('#ff7a7a', INK, 1); } }
    const p = G.p, px = X(p.x), py = Y(p.y) - 64; if (s.chill > 0.02) { ctx.beginPath(); ctx.arc(px, py, 8, -Math.PI / 2, -Math.PI / 2 + TAU * s.chill); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = s.chill > 0.65 ? '#ff8a8a' : '#4ec0ff'; ctx.lineWidth = 2.8; ctx.stroke(); }
  },
};
function drawSignFront(m) { const s = m.sign, art = s && SIGNFRONT[s.id]; if (!art) return; ctx.save(); art(m, s, 1 - clamp(s.left / s.duration, 0, 1)); ctx.restore(); }

// ---------- effects ----------
const shards = (x, y, n, r, f, color, seed = 0) => { for (let i = 0; i < n; i++) { const a = (i + hash(i + seed)) / n * TAU, d = r * (1 - (1 - f) ** 2) * (0.5 + hash(i + seed + 7) * 0.6); ctx.save(); ctx.translate(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8 + 26 * f * f); ctx.rotate(a + f * 6); const s = 5 * (1 - f); ctx.beginPath(); ctx.moveTo(-s, s * 0.6); ctx.lineTo(0, -s); ctx.lineTo(s, s * 0.5); finishShape(color, INK, 0.8); ctx.restore(); } };
const COMBATFX = {
  flowUp(o, x, y, f, p) { const c = X(p.x), g = Y(p.y); ctx.globalAlpha = 1 - f; for (let i = 0; i <= o.rank; i++) ring(c, g - f * 44 + i * 7, 22 * (1 - f * 0.3), 5, i ? '#8ff0ff' : '#ffffff', 2.4 * (1 - f)); },
  flowBreak(o, x, y, f) { ctx.globalAlpha = 1 - f; const e = 1 - (1 - f) ** 3; glow(() => halo(x, y, 30 + 70 * e, '110,235,255', 0.8 * (1 - f))); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r0 = 14 + 46 * e, r1 = r0 + 26 * (1 - f); pline(x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.7, x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 0.7, i % 2 ? '#ffffff' : '#6fe6ff', 3 * (1 - f)); } ring(x, y, 60 * e, 42 * e, '#c6fbff', 3 * (1 - f)); },
  spot(o, x, y, f) { ctx.globalAlpha = 1 - f; ctx.translate(x, y); for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2 + Math.PI / 4); const d = 18 - 9 * ease(f); ctx.beginPath(); ctx.moveTo(d, 0); ctx.lineTo(d + 7, -3.4); ctx.lineTo(d + 7, 3.4); finishShape('#ffe27a', INK, 1); ctx.restore(); } flashPoint(0, 0, 9 * (1 - f), '#fff6c9'); },
  plunge(o, x, y, f) { // anticipation is the fall. Here: the crack, the ring and the stones thrown up
    const e = 1 - (1 - f) ** 3, r = wpx(o.radius), [rgb, col] = { knight: ['255,206,104', '#ffd46a'], lord: ['255,206,104', '#ffd46a'], ranger: ['112,255,180', '#8affc0'], assassin: ['206,130,255', '#d79bff'], mage: ['160,150,255', '#b8a8ff'] }[CLASSES[o.style] ? o.style : PATHS[o.style]?.cls] || ['255,206,104', '#ffd46a'];
    ctx.globalAlpha = 1 - f; glow(() => { halo(x, y - 8, 34 + 40 * e, rgb, 0.9 * (1 - f)); const g = ctx.createLinearGradient(0, y - 110 * (1 - f), 0, y); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},.8)`); rect(x - 9 * (1 - f), y - 110 * (1 - f), 18 * (1 - f), 110 * (1 - f), g); });
    ring(x, y, r * e, 12 * e, col, 5 * (1 - f) + 0.5); ring(x, y, r * 0.8 * e, 8 * e, '#ffffff', 2 * (1 - f));
    for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, h = (26 + 22 * o.power) * Math.sin(Math.min(1, f * 1.5) * Math.PI) * (1 - Math.abs(u) * 0.55), bx = x + u * r * 0.85 * e; ctx.beginPath(); ctx.moveTo(bx - 5, y); ctx.lineTo(bx + u * 7, y - h); ctx.lineTo(bx + 5, y); finishShape(i % 2 ? col : '#fff6d8', INK, 0.9); }
  },
  bloomPop(o, x, y, f) { const b = BLOOMS[o.id]; ctx.globalAlpha = 1 - f; glow(() => halo(x, y, 18 + 26 * f, b.rgb, 0.9)); shards(x, y, 8, 34, f, b.color); },
  bloomDrink(o, x, y, f, p) { const b = BLOOMS[o.id], c = X(p.x), g = Y(p.y); ctx.globalAlpha = 1 - f * f; glow(() => halo(c, g - 24, 46 * (1 - f) + 18, b.rgb, 0.85 * (1 - f))); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + f * 5, r = 34 * (1 - f) + 6; ctx.save(); ctx.translate(c + Math.cos(a) * r, g - 24 + Math.sin(a) * r * 0.7 - 14 * f); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-5, 0); ctx.quadraticCurveTo(0, -4, 5, 0); ctx.quadraticCurveTo(0, 4, -5, 0); finishShape(b.color, dk(b.color, 0.4), 0.8); ctx.restore(); } },
  wardPop(o, x, y, f) { ctx.globalAlpha = 1 - f; ring(x, y, 24 + 20 * f, 31 + 18 * f, '#d8f1ff', 3 * (1 - f)); shards(x, y, 10, 48, f, '#8fd4ff'); },
  stagger(o, x, y, f) { const e = 1 - (1 - f) ** 3; ctx.globalAlpha = 1 - f; glow(() => halo(x, y, 40 + 60 * e, '255,214,110', 0.9 * (1 - f))); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 20 + 80 * e; flashPoint(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.65, (i % 2 ? 9 : 6) * (1 - f), i % 2 ? '#ffe27a' : '#ffffff'); } shards(x, y, 12, 90, f, '#ffc23d', 4); },
  signPulse(o, x, y, f) { ctx.globalAlpha = 1 - f; const r = wpx(o.r); for (let i = 0; i < 30; i++) { const u = i / 29, dx = o.near ? lerp(-r, r, u) : (u < 0.5 ? -1 : 1) * (r + (u < 0.5 ? u : 1 - u) * 560), h = 70 * Math.sin(Math.min(1, f * 1.7) * Math.PI) * (0.5 + hash(i) * 0.6); ctx.beginPath(); ctx.moveTo(x + dx - 6, y); ctx.lineTo(x + dx + 3, y - h); ctx.lineTo(x + dx + 7, y); finishShape(i % 3 ? '#b79aff' : '#f0e6ff', '#4a2f8c', 1.2); } },
  brandBurst(o, x, y, f) { ctx.globalAlpha = 1 - f; const r = wpx(o.r), e = 1 - (1 - f) ** 3; glow(() => halo(x, y - 24, r * (0.6 + e * 0.6), '255,220,100', 1 - f)); for (let i = 0; i < 5; i++) zap([[x + (i - 2) * r * 0.32, y - 190], [x + (i - 2) * r * 0.42 * (0.5 + e), y]], i + Math.floor(f * 8), '#c97a1c', '#ffe27a'); ring(x, y, r * e, 11 * e, '#fff3b0', 4 * (1 - f)); },
  mote(o, x, y, f) { ctx.globalAlpha = 1 - f; ring(x, y, 9 + 12 * f, 9 + 12 * f, '#dcfbff', 2 * (1 - f)); shards(x, y, 6, 22, f, '#a9eeff'); },
  signSplit(o, x, y, f) { const side = o.worn === 'fire' ? o.fire : -o.fire, [rgb, col, hi] = worn[o.worn]; ctx.globalAlpha = 1 - f; glow(() => rect(side < 0 ? 0 : x, y - 120 * (1 - f), side < 0 ? Math.max(0, x) : LW - x, 120 * (1 - f), `rgba(${rgb},.5)`)); for (let i = 0; i < 16; i++) { const px = x + side * (12 + i * 28), h = 64 * Math.sin(Math.min(1, f * 1.7) * Math.PI) * (0.6 + hash(i) * 0.5); if (o.worn === 'fire') flameTongue(px, y, 14, h, i, col); else { ctx.beginPath(); ctx.moveTo(px - 8, y); ctx.lineTo(px + 2, y - h); ctx.lineTo(px + 9, y); finishShape(col, hi, 1.2); } } },
  rockLand(o, x, y, f) { ctx.globalAlpha = 1 - f; ring(x, y, 24 + 30 * f, 5 + 5 * f, '#e8dccb', 3 * (1 - f)); for (let i = 0; i < 8; i++) { const a = Math.PI * (i + 0.5) / 8; disc(x - Math.cos(a) * (22 + 30 * f), y - Math.sin(a) * 22 * f - 3, 7 * (1 - f) + 1, 5 * (1 - f) + 1, i % 2 ? '#cdbfb4' : '#a59a9c'); } },
  rockBreak(o, x, y, f) { ctx.globalAlpha = 1 - f * f; glow(() => halo(x, y - 18, 44 * (1 - f) + 10, '255,214,150', 0.8 * (1 - f))); shards(x, y - 18, 14, 74, f, '#8c7f94', 2); shards(x, y - 12, 8, 50, f, '#c9bcd0', 11); },
  cinderBreath(o, x, y, f) { const d = o.face, len = LW, e = Math.min(1, f * 3); ctx.globalAlpha = f < 0.7 ? 1 : (1 - f) / 0.3; glow(() => { const g = ctx.createLinearGradient(x, 0, x + d * len, 0); g.addColorStop(0, 'rgba(255,200,90,.85)'); g.addColorStop(1, 'rgba(255,70,30,.45)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + d * 34, y - 52); ctx.lineTo(x + d * len * e, y - 120); ctx.lineTo(x + d * len * e, y); ctx.lineTo(x + d * 34, y - 30); ctx.fill(); }); for (let i = 0; i < 26; i++) { const u = i / 26; if (u > e) break; flameTongue(x + d * (44 + u * len), y, 22, 26 + 60 * u * (0.6 + 0.4 * Math.sin(f * 40 + i)), i, i % 2 ? '#ff6a2a' : '#ffb04a'); } },
  rootSnap(o, x, y, f) { ctx.globalAlpha = 1 - f; const b = X(o.to), k = 1 - f; ctx.strokeStyle = '#b06a86'; ctx.lineWidth = 3 * k; for (const [from, dir] of [[x, 1], [b, -1]]) { const s = Math.sign(b - x) * dir; ctx.beginPath(); ctx.moveTo(from, y - 10); ctx.quadraticCurveTo(from + s * 40 * k, y - 34, from + s * 60 * k, y - 8 + 10 * Math.sin(f * 20)); ctx.stroke(); } flashPoint((x + b) / 2, y - 14, 16 * k, '#d9ffe6'); },
  rootBurst(o, x, y, f) { ctx.globalAlpha = 1 - f; for (let i = -4; i <= 4; i++) { const h = 62 * Math.sin(Math.min(1, f * 1.8) * Math.PI) * (1 - Math.abs(i) * 0.12); ctx.beginPath(); ctx.moveTo(x + i * 9 - 5, y); ctx.quadraticCurveTo(x + i * 9, y - h * 0.6, x + i * 13, y - h); ctx.lineTo(x + i * 9 + 5, y); finishShape(i % 2 ? '#8a3f6a' : '#c0618c', '#36152e', 1.2); } },
  tentacle(o, x, y, f) { const h = 118 * Math.sin(Math.min(1, f * 1.5) * Math.PI); ctx.globalAlpha = f < 0.75 ? 1 : (1 - f) * 4; ctx.beginPath(); ctx.moveTo(x - 17, y); ctx.bezierCurveTo(x - 22, y - h * 0.5, x + 10, y - h * 0.7, x - 4, y - h); ctx.bezierCurveTo(x + 24, y - h * 0.72, x + 8, y - h * 0.4, x + 17, y); finishShape('#8a3b63', '#2c1230', 2); for (let i = 1; i < 6; i++) disc(x + 5 + Math.sin(i) * 3, y - h * i / 7, 4.4 - i * 0.5, 3.4 - i * 0.4, '#f0a8bc'); for (let i = 0; i < 9; i++) { const a = Math.PI * (i + 0.5) / 9; disc(x - Math.cos(a) * (20 + 40 * f), y - Math.sin(a) * 46 * Math.sin(f * Math.PI), 3.4 * (1 - f) + 0.6, 3.4 * (1 - f) + 0.6, i % 2 ? '#e8ffff' : '#8fe0f0'); } },
  signalBurn(o, x, y, f) { ctx.globalAlpha = 1 - f; const a = x - wpx(o.r), b = x + wpx(o.r), h = 130 * (1 - f); glow(() => { rect(-10, y - h, a + 10, h, 'rgba(255,96,60,.55)'); rect(b, y - h, LW + 10 - b, h, 'rgba(255,96,60,.55)'); }); for (let i = 0; i < 24; i++) { const px = i * 28; if (px > a - 6 && px < b + 6) continue; flameTongue(px, y, 16, 60 * Math.sin(Math.min(1, f * 1.7) * Math.PI) * (0.6 + hash(i) * 0.5), i, i % 2 ? '#ff7a3a' : '#ffb85a'); } lampPost(x, true, 0, G.t); },
};
