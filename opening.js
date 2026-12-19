'use strict';
// The opening: twilight over the valley, the stage where the heroes stand, and the lettering of the name.

// Twilight: one sky with the last sun on the left and the night with its moon on the right.
const nearY = x => { const u = x / LW; return 264 + 48 * ease(clamp((u - .34) / .42, 0, 1)) + 2.5 * Math.sin(u * 21); }; // the near hill falls toward the lake
function drawTwilight() {
  const t = G.t, sx = Math.round(LW * .2), mx = LW * .8, shore = 246;
  CAM = CAMY = 0;
  const sky = ctx.createLinearGradient(0, 0, LW, 40);
  for (const [at, c] of [[0, '#e8705f'], [.3, '#a44d86'], [.62, '#41307c'], [1, '#11143f']]) sky.addColorStop(at, c);
  rect(0, 0, LW, LH, sky);
  const low = ctx.createLinearGradient(0, 60, 0, shore); low.addColorStop(0, 'rgba(255,176,112,0)'); low.addColorStop(1, 'rgba(255,190,122,.85)'); rect(0, 60, LW, shore - 60, low);
  const night = ctx.createLinearGradient(LW * .35, 0, LW, 0); night.addColorStop(0, 'rgba(22,22,78,0)'); night.addColorStop(1, 'rgba(20,24,84,.86)'); rect(0, 0, LW, LH, night);
  glow(() => {
    for (let i = 0; i < 110; i++) { // the stars come out from the right
      const u = 1 - hash(i * 3) ** 1.7 * .78, a = (.35 + .65 * Math.max(0, Math.sin(t * 1.3 + i))) * clamp((u - .25) * 1.7, 0, 1), s = i % 13 ? 1 : 2;
      rect(Math.round(u * LW), Math.round(hash(i + 70) * 178), s, s, `rgba(226,236,255,${a})`);
    }
    halo(sx, 214, 190, '255,150,70', .75); halo(sx, 214, 84, '255,226,140', .8); halo(mx, 66, 120, '140,168,255', .5);
    const q = (t % 11) / 11, hx = LW * (.98 - .52 * q), hy = 18 + 92 * q, a = Math.sin(Math.PI * q); // a comet crosses from the night to the day
    const tail = ctx.createLinearGradient(hx, hy, hx + 130, hy - 33); tail.addColorStop(0, `rgba(196,255,250,${.9 * a})`); tail.addColorStop(1, 'rgba(120,150,255,0)');
    ctx.fillStyle = tail; ctx.beginPath(); ctx.moveTo(hx - 2, hy); ctx.lineTo(hx + 132, hy - 37); ctx.lineTo(hx + 128, hy - 28); ctx.fill(); halo(hx, hy, 14, '190,255,250', a);
  });
  ctx.fillStyle = '#fff2c4'; ctx.beginPath(); ctx.arc(sx, 218, 26, 0, 6.2832); ctx.fill();
  ctx.fillStyle = '#eef2ff'; ctx.beginPath(); ctx.arc(mx, 66, 20, 0, 6.2832); ctx.fill();
  for (const [dx, dy, r] of [[-7, -5, 4.5], [7, 4, 5], [1, -10, 2.4], [-5, 9, 3]]) { ctx.fillStyle = '#c9d3f0'; ctx.beginPath(); ctx.arc(mx + dx, 66 + dy, r, 0, 6.2832); ctx.fill(); }
  for (let i = 0; i < 9; i++) {
    const far = i & 1, span = LW + 200, x = (i * 173 + t * (far ? 2.5 : 5.5)) % span - 100;
    ctx.globalAlpha = .75; blit(cloudArt(x > LW * .55 ? 'night' : 'bell', far ? 2 : i % 4 ? 1 : 0), Math.round(x), (far ? 128 : 74) + Math.round(hash(i) * 50)); ctx.globalAlpha = 1;
  }
  // Mountains and a far castle, then the lake that holds both lights.
  const land = (base, height, step, col, seed) => {
    ctx.beginPath(); ctx.moveTo(0, shore);
    for (let x = 0; x <= LW + 4; x += 4) ctx.lineTo(x, base - height * (.5 + .3 * Math.sin(x / step + seed) + .2 * Math.sin(x / step * 2.7 + seed * 2)) - hash(Math.round(x / 4) + seed) * 2);
    ctx.lineTo(LW + 4, shore); ctx.fillStyle = col; ctx.fill();
  };
  const ridge = (a, b) => { const g = ctx.createLinearGradient(0, 0, LW, 0); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  land(shore - 14, 92, 74, ridge('#b4607c', '#2a2c6e'), 1.4);
  ctx.save(); ctx.globalAlpha = .62; ctx.translate(LW * .53, shore - 26); ctx.scale(.62, .62); blit(landmarkArt('town'), 0, 0); ctx.restore();
  land(shore - 2, 46, 52, ridge('#8a4468', '#1d2058'), 4.2);
  const water = ridge('#e98f72', '#222a70'); rect(0, shore, LW, LH - shore, water);
  glow(() => { for (let i = 0; i < 70; i++) {
    const sun = i % 2, c = sun ? sx : mx, y = shore + 2 + hash(i) * 56, w = (6 + hash(i + 9) * 26) * (1 + (y - shore) / 60), x = c + (hash(i + 31) - .5) * (30 + (y - shore) * 1.6) + Math.sin(t * 1.4 + i) * 3;
    rect(x - w / 2, Math.round(y), w, 1, `rgba(${sun ? '255,214,130' : '176,198,255'},${.25 + .35 * Math.max(0, Math.sin(t * 2 + i * 1.7))})`);
  } });
  rect(0, shore, LW, 1, 'rgba(255,236,206,.5)');
}
function drawNearHill() {
  const t = G.t;
  blit(propArt('bell', 1), Math.round(LW * .04), Math.round(nearY(LW * .04)) + 6);
  const soil = ctx.createLinearGradient(0, 260, 0, LH); soil.addColorStop(0, '#57335c'); soil.addColorStop(.4, '#2f2148'); soil.addColorStop(1, '#130f28');
  ctx.beginPath(); ctx.moveTo(0, LH); for (let x = 0; x <= LW + 4; x += 4) ctx.lineTo(x, nearY(x)); ctx.lineTo(LW + 4, LH); ctx.fillStyle = soil; ctx.fill();
  for (let x = 0; x < LW; x += 2) {
    const y = Math.round(nearY(x)), k = hash(x), lean = Math.round(Math.sin(t * 1.8 + x * .05) * 1.4), far = x / LW;
    rect(x, y - 1, 2, 4 + k * 3, mix('#b4687a', '#3a4a8c', Math.round(far * 16) / 16)); rect(x, y - 2, 2, 1.5, mix('#ffc08e', '#7d92dc', Math.round(far * 16) / 16));
    if (k > .5) { const h = 3 + k * 6; rect(x, y - h, 1, h, mix('#d98080', '#5566b4', Math.round(far * 16) / 16)); rect(x + lean, y - h - 2, 1, 2, mix('#ffd9a0', '#a9bcf6', Math.round(far * 16) / 16)); }
  }
}

// ---------- the stage ----------
// Three heroes stand on the stage. The chosen one steps forward into the light and fights; the others wait. `look` is a saved hero or a plain one.
const SPOTS = [.2, .5, .8], FLOORS = { title: 236, create: 206 }; // the new-hero screen has a sheet below the stage
const LIGHTS = { knight: ['255,196,96', '#ffcf6e'], ranger: ['110,240,170', '#86f2b4'], mage: ['190,140,255', '#c8a2ff'] };
// What each class shows: a pose, its effect and how long it takes. x and y are art pixels from the soles.
const SHOW = {
  knight: [['atk', .42, [['slash', 27, -23, .2, {}]]], ['follow', .42, [['slash', 27, -23, .2, { reverse: true }]]], ['third', .6, [['slash', 35, -23, .28, { big: true }]]]],
  ranger: [['atk', .42, [['arrows', 0, 0, .5, { n: 1 }]]], ['follow', .42, [['arrows', 0, 0, .5, { n: 1 }]]], ['cast', .62, [['arrows', 0, 0, .6, { n: 3 }]]]],
  mage: [['atk', .46, [['orb', 0, 0, .55, {}]]], ['follow', .46, [['orb', 0, 0, .55, {}]]], ['cast', .7, [['nova', 0, -20, .6, {}]]]],
};
let stage = null; // { kind, looks, empty, chosen, last, at }
function setStage(kind, looks, empty, chosen) {
  const same = stage?.kind === kind;
  if (same && stage.chosen === chosen) Object.assign(stage, { looks, empty });
  else stage = { kind, looks, empty, chosen, last: same ? stage.chosen : -1, at: G.t };
}
function showPose(p, t) { // the combo starts half a second after the hero steps forward and comes back every five seconds
  let k = (t - .45) % 5.2; if (t < .45) return null;
  for (const [pose, time, effects] of SHOW[p.cls]) { if (k < time) return { pose, f: Math.min(5, Math.floor(k / Math.min(time, .42) * 6)), k, effects }; k -= time; }
  return null;
}
function showEffect([kind, x, y, time, o], k) {
  const f = k / time; if (f >= 1) return;
  if (kind === 'arrows') for (let i = 0; i < o.n; i++) { const a = (i - (o.n - 1) / 2) * .2, d = 14 + f * 30; ctx.save(); ctx.globalAlpha = 1 - f ** 3; ctx.translate(4, -21); ctx.rotate(a); drawArrowTrail(d, 0, 1); blit(arrowArt(0), d, 0); ctx.restore(); }
  else if (kind === 'orb') { const d = 18 + f * 56; ctx.save(); ctx.globalAlpha = 1 - f ** 3; glow(() => halo(d, -25, 26, '176,130,255', .7)); blit(orbArt(anim(10, 2)), d, -25 + Math.sin(f * 9) * 2); ctx.restore(); }
  else if (kind === 'nova') { ctx.save(); ctx.translate(x, y); ctx.scale(.3, .3); drawFx({ k: kind, x: 0, y: 0, t: time - k, t0: time, face: 1 }); ctx.restore(); } // smaller than in a fight, so it stays on its own stage
  else drawFx({ k: kind, x: x / PXS, y: y / PXS, t: time - k, t0: time, face: 1, ...o });
}
function drawLineup() {
  const { looks, empty, chosen, last, at } = stage, q = ease(clamp((G.t - at) / .26, 0, 1));
  rect(0, 0, LW, LH, 'rgba(20,12,44,.34)');
  for (const i of [0, 1, 2].sort((a, b) => (a === chosen) - (b === chosen))) { // the chosen one is in front
    const p = looks[i], on = i === chosen ? q : i === last ? 1 - q : 0, x = Math.round(LW * SPOTS[i]), y = FLOORS[stage.kind] + Math.round(8 * on), [rgb, hue] = LIGHTS[p.cls], wide = 42 + 16 * on, k = 1.7 + .8 * on;
    if (on) glow(() => { // a shaft of light
      const g = ctx.createLinearGradient(0, 40, 0, y); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${.36 * on})`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 20, 40); ctx.lineTo(x + 20, 40); ctx.lineTo(x + wide, y); ctx.lineTo(x - wide, y); ctx.fill();
      halo(x, y - 48, 100, rgb, .3 * on);
    });
    const oval = (w, h, dy, fillStyle) => { ctx.beginPath(); ctx.ellipse(x, y + dy, w, h, 0, 0, 6.2832); ctx.fillStyle = fillStyle; ctx.fill(); };
    oval(wide + 3, 12, 7, '#120d26'); oval(wide, 11, 5, '#3a2d5c'); oval(wide, 11, 1, on > .5 ? '#6d5a96' : '#4b3d70'); oval(wide - 6, 8, 1, '#31264f');
    ctx.lineWidth = 1.4; ctx.strokeStyle = `rgba(${rgb},${.35 + .65 * on})`; ctx.beginPath(); ctx.ellipse(x, y + 1, wide - 3, 9.4, 0, 0, 6.2832); ctx.stroke();
    glow(() => { // runes turn on the rim, sparks rise
      for (let j = 0; j < 12; j++) { const a = j * .5236 + G.t * (.25 + .5 * on); rect(x + Math.cos(a) * (wide - 9) - 1, y + 1 + Math.sin(a) * 6.6, 2, 1, `rgba(${rgb},${.3 + .7 * on})`); }
      if (on) for (let j = 0; j < 14; j++) { const u = (G.t * (.25 + hash(j) * .3) + hash(j + 5)) % 1; rect(x + (hash(j + 9) - .5) * wide * 1.8, y - u * 110, 1.5, 2, `rgba(${rgb},${(1 - u) * on})`); }
    });
    const show = i === chosen && !empty[i] && q === 1 ? showPose(p, G.t - at) : null, blink = (G.t * .9 + i) % 3.4 < .14;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    if (empty[i]) { // a place that waits for a hero
      ctx.globalAlpha = .2 + .16 * on + .05 * Math.sin(G.t * 2.4); blit(flashOf(heroOf(p, 'idle', 0)), 0, 0); ctx.globalAlpha = 1;
      ptxt('+', 0, -17, hue, .5, INK, 2, true);
    } else {
      shadow(0, 1, 12);
      if (liveLook(p)) drawLiveWings(p);
      blit(show ? heroOf(p, show.pose, show.f) : heroOf(p, blink ? 'blink' : 'idle', blink ? 0 : anim(6, IDLE_F, i * 3)), 0, 0);
      if (show) for (const e of show.effects) showEffect(e, show.k);
    }
    ctx.restore();
  }
}
function drawOpening() {
  G.cam = 0; // effects are placed from the camera, and the last map leaves its own behind
  if (!veil) shade([[LW / 2, LH / 2, 60, 1]]); // the browser takes half a second to prepare the first veil: better here, under the sky, than at the mouth of a cave
  const lineup = opened && stage && G.ui === stage.kind;
  drawTwilight();
  if (lineup) {
    const ground = ctx.createLinearGradient(0, 226, 0, LH); ground.addColorStop(0, 'rgba(24,16,48,0)'); ground.addColorStop(.3, '#21183c'); ground.addColorStop(1, '#100c22'); rect(0, 226, LW, LH - 226, ground);
    drawLineup();
  } else {
    drawNearHill();
    if (!opened) [['mage', .13], ['knight', .22], ['ranger', .31]].forEach(([cls, u], i) => {
      const x = Math.round(LW * u), y = Math.round(nearY(x)) + 1;
      shadow(x, y, 15); ctx.save(); ctx.translate(x, y); ctx.scale(1.5, 1.5); blit(hero(cls, 'idle', anim(6, IDLE_F, i * 3), 4), 0, 0); ctx.restore();
    });
  }
  drawAmbient({ ambient: 'firefly' }); if (!lineup) drawAmbient({ ambient: 'petal' });
}

// The name of the game: letters that go from the gold of the day to the blue of the night, over a disc that is half sun and half moon.
let logo;
function paintTitle(heading) {
  logo ||= makeLogo(heading.textContent);
  heading.replaceChildren(logo);
}
function makeLogo(word) {
  const w = 340, h = 138, base = 98, cv = document.createElement('canvas'), main = ctx;
  const pen = c => { c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2); g.lineJoin = 'round'; return g; };
  cv.className = 't'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', word);
  const g = pen(cv), face = document.createElement('canvas'), f = pen(face);
  const font = i => `900 ${i ? 62 : 84}px Georgia, "Times New Roman", serif`;
  const wide = [...word].map((c, i) => { g.font = font(i); return g.measureText(c).width + 1; }), full = wide.reduce((a, b) => a + b, 0), x0 = (w - full) / 2;
  const each = (g, draw) => { let x = x0; [...word].forEach((c, i) => { g.save(); g.font = font(i); draw(g, c, x); g.restore(); x += wide[i]; }); };
  const edge = (width, col, dy = 0) => each(g, (g, c, x) => { g.lineWidth = width; g.strokeStyle = col; g.strokeText(c, x, base + dy); });
  const across = (g, stops) => { const q = g.createLinearGradient(x0, 0, x0 + full, 0); stops.forEach(([at, c]) => q.addColorStop(at, c)); return q; };
  const cx = w / 2 + 6, cy = 46, r = 37;
  ctx = g;
  for (const [side, rgb, col, rim] of [[-1, '255,170,80', '#ffd877', '#fff3c0'], [1, '150,180,255', '#dfe7ff', '#ffffff']]) {
    g.save(); g.beginPath(); g.rect(side < 0 ? 0 : cx, 0, side < 0 ? cx : w - cx, h); g.clip();
    glow(() => halo(cx, cy, 46, rgb, .9));
    g.beginPath(); g.arc(cx, cy, r, 0, 6.2832); g.fillStyle = col; g.fill(); g.lineWidth = 2; g.strokeStyle = rim; g.stroke();
    if (side > 0) for (const [dx, dy, q] of [[12, -14, 6], [22, 4, 5], [8, 10, 3.4], [25, -10, 2.6]]) { g.fillStyle = '#b9c5ee'; g.beginPath(); g.arc(cx + dx, cy + dy, q, 0, 6.2832); g.fill(); }
    g.restore();
  }
  for (let i = 0; i < 7; i++) { const a = Math.PI * (.62 + i * .127); g.lineWidth = 3; g.lineCap = 'round'; g.strokeStyle = '#ffc45e'; g.beginPath(); g.moveTo(cx + Math.cos(a) * 41.5, cy + Math.sin(a) * 41.5); g.lineTo(cx + Math.cos(a) * 45, cy + Math.sin(a) * 45); g.stroke(); }
  edge(16, '#0f0a26', 4); edge(14, '#21154a'); edge(8.5, across(g, [[0, '#fff0b8'], [.45, '#ffb27a'], [1, '#a9c2ff']])); edge(3, '#2b1650');
  each(f, (f, c, x) => { f.fillStyle = across(f, [[0, '#ffd45c'], [.28, '#ff8f5a'], [.55, '#d8559a'], [.78, '#7a55d8'], [1, '#4d8cf0']]); f.fillText(c, x, base); });
  f.globalCompositeOperation = 'source-atop';
  const shine = f.createLinearGradient(0, base - 56, 0, base + 14); [[0, 'rgba(255,255,255,.85)'], [.42, 'rgba(255,255,255,.22)'], [.44, 'rgba(255,255,255,0)'], [1, 'rgba(30,6,70,.42)']].forEach(([at, c]) => shine.addColorStop(at, c)); f.fillStyle = shine; f.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { f.fillStyle = 'rgba(255,255,255,.8)'; f.fillRect(x0 + full * (.45 + hash(i) * .55), base - 36 + hash(i + 40) * 34, 1, 1); } // stars in the night half
  g.drawImage(face, 0, 0, w, h);
  flashPoint(x0 + 9, 42, 7, '#fffbe0'); flashPoint(x0 + full - 5, 62, 5, '#eaf2ff');
  ptxt('Who walks there, at dusk?', w / 2, 131, '#ffe9c2', .5);
  ctx = main;
  return cv;
}
