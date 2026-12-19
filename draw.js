'use strict';
// Leafbound rendering. Coordinates are art pixels on the 1280x720 canvas.

let CAM = 0, CAMY = 0; // camera, in art pixels. CAMY is 0 on a map of one screen and negative high up a tall map
const X = v => hpx((v - G.cam) * PXS), Y = v => hpx(v * PXS);
const visible = (x, margin) => x >= G.cam - margin && x <= G.cam + W + margin;
const anim = (fps, n, o = 0) => Math.floor(G.t * fps + o) % n;
function strip(s, par, y, shift = 0) { const o = ((hpx(G.cam * PXS * par + shift) % s.w) + s.w) % s.w; for (let x = -o; x < LW; x += s.w) ctx.drawImage(s.cv, x, y, s.w, s.h); }
function shadow(x, y, r) { ctx.fillStyle = 'rgba(20,16,30,.26)'; ctx.beginPath(); ctx.ellipse(x, y + 0.5, r, 1.8, 0, 0, 6.2832); ctx.fill(); }
function panel(x, y, w, h, f, edge = INK, hi) { rect(x + 1, y, w - 2, h, edge); rect(x, y + 1, w, h - 2, edge); rect(x + 1, y + 1, w - 2, h - 2, f); if (hi) rect(x + 2, y + 1, w - 4, 1, hi); }
function keycap(key, x, y, tint = '#ffe18b') { // a key as a small cap; ' ' draws the space bar
  const w = key === ' ' ? 15 : Math.max(11, tw(key) + 5);
  enamel(x, y, w, 11, 3, tint, '#412849');
  if (key === ' ') { rect(x + 4, y + 6.5, 7, 1.2, INK); rect(x + 4, y + 4.5, 1.2, 3, INK); rect(x + 9.8, y + 4.5, 1.2, 3, INK); }
  else ptxt(key, x + w / 2, y + 9, INK, 0.5, null);
  return w;
}
function hint(x, y, locked) { // the key that uses the thing below, or a padlock
  const by = y - 11 + Math.round(Math.sin(G.t * 5) * 1.5);
  glow(() => halo(x, by + 5, 14, locked ? '255,150,110' : '255,225,139', 0.35));
  if (!locked) return keycap('E', x - 5.5, by);
  ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(x, by + 3, 3, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = '#ffd9b0'; ctx.lineWidth = 1.5; ctx.stroke();
  enamel(x - 6, by + 3, 12, 9, 2.5, '#f08a69', '#ffd9b0'); rect(x - 0.75, by + 6, 1.5, 3, INK);
}
// The name of a person, under the feet. A resident has a gold plate with two studs; a hero has plain dark glass.
// A plate that would cover one already drawn in this frame steps down a line.
const plates = []; // [left, top, width]
function nameplate(name, x, y, col = '#ffffff', rim = null) {
  const w = tw(name) + (rim ? 17 : 10), l = Math.round(x - w / 2);
  let t = Math.round(y) + 4;
  while (plates.some(([pl, pt, pw]) => l < pl + pw && pl < l + w && Math.abs(t - pt) < 12)) t += 13;
  plates.push([l, t, w]);
  if (!rim) { ctx.fillStyle = 'rgba(18,14,34,.72)'; ctx.beginPath(); ctx.roundRect(l, t, w, 11, 3); ctx.fill(); }
  else {
    enamel(l, t, w, 12, 4, '#231b3aee', rim);
    rect(l + 4, t + 1.5, w - 8, .5, '#ffffff38');
    for (const sx of [l + 4.5, l + w - 4.5]) flashPoint(sx, t + 6, 2.2, rim);
  }
  ptxt(name, l + w / 2, t + (rim ? 9.5 : 9), col, 0.5, null);
}

// ---------- backdrop ----------
// A painted backdrop from the art study, in two layers. Each is mirrored to twice its width, so it tiles without a seam.
const STAGES = {};
function stageArt(view, part) {
  const key = view + part;
  if (!STAGES[key]) {
    const one = document.createElement('canvas'), cv = document.createElement('canvas'), main = ctx, wide = LW;
    LW = kit.LW; // the paintings are composed for the kit's width, then they tile
    one.width = LW * HR; one.height = cv.height = LH * HR; cv.width = one.width * 2;
    ctx = one.getContext('2d'); ctx.scale(HR, HR);
    try { bellrootScenes.paint(view, part); } finally { ctx = main; LW = wide; }
    const g = cv.getContext('2d');
    g.drawImage(one, 0, 0); g.scale(-1, 1); g.drawImage(one, -cv.width, 0);
    STAGES[key] = { cv, w: kit.LW * 2, h: LH };
  }
  return STAGES[key];
}
function drawStage(th) {
  if (typeof document === 'undefined') return;
  const shift = G.map.sx || 0, main = G.cam;
  G.cam = main + shift / PXS / 0.08; strip(stageArt(th.stage, 1), 0.08, 0);
  G.cam = main; strip(stageArt(th.stage, 2), 0.24, 0);
  const shade = G.map.shade || th.shade;
  if (shade) rect(0, 0, LW, LH, shade);
}
function drawFlood() { // shallow water over the floor: it hides the feet, and game.js slows the hero in it
  for(let i=0;i<9;i++) {
    const x=(i*83+G.t*17-(CAM*.8)%(LW+44)+2*LW)%(LW+44)-22;
    const y=GY-5+Math.sin(G.t*3+i);
    ctx.strokeStyle='rgba(200,255,248,.75)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.ellipse(x,y,14,1.7,0,Math.PI,2*Math.PI); ctx.stroke();
  }
  rect(0, GY - 5, LW, 7, 'rgba(56,208,214,.36)'); rect(0, GY - 5, LW, 1, 'rgba(196,255,250,.62)');
  for (let i = 0; i < 16; i++) { const span = LW + 40, x = (((i * 47 - CAM + Math.sin(G.t * 1.3 + i) * 7) % span) + span) % span - 20; rect(Math.round(x), GY - 4 + i % 3, 5 + i % 6, 1, 'rgba(232,255,255,.5)'); }
}
// Clip waves to the exact pit span. The first and last dry pixels still support a landing.
function drawPits() {
  const stream = G.map.theme === 'meadow', abyss = G.map.theme === 'tidewell', t = G.t, top = GY-9;
  for (const [a,b] of G.map.pits) {
    const x = X(a), end = X(b);
    if (x > LW || end < 0) continue;
    ctx.save();
    ctx.beginPath(); ctx.rect(x,top-3,end-x,LH-top+4); ctx.clip();
    const g = ctx.createLinearGradient(0,top,0,top+42);
    g.addColorStop(0,stream?'#64e2d7':abyss?'#2997b2':'#3ebdca');
    g.addColorStop(.25,stream?'#238fc2':abyss?'#114b6e':'#196387');
    g.addColorStop(1,stream?'#174d89':abyss?'#07142b':'#101d42');
    rect(x,top,end-x,LH-top,g);
    // Broken, vertical reflections of the stones. Cave pools ripple in place.
    for (const [px,py,w] of G.map.plats) {
      const cx=X(px+w/2);
      if (cx<-80 || cx>LW+80 || py<245) continue;
      for (let j=0;j<7;j++) {
        const width=wpx(w)*(.6+.4*hash(j+px));
        rect(cx-width/2+4*Math.sin(j+t*3),top+2+j*4,width,3,'#121b4c44');
      }
    }
    const flow = stream ? t*40 : 0;
    for (let j=0;j<3;j++) {
      const phase = flow*(1+j*.35)-CAM;
      for (let i=Math.floor(-phase/52); i*52+phase<LW+60; i++) {
        const u=i*52+phase+7*Math.sin(i*3+t), y=top+2+j*9+hash(i+4)*6;
        const shine = j===0 ? '#dcfffa' : '#91e9fb88';
        rect(u-12,y,6+hash(i*5)*18,1.1,shine);
        rect(u+10,y+2,3,1,shine);
        if (j===1) flashPoint(u,y,2.8*Math.max(0,Math.sin(i*23+t*3)),'#e3ffff');
      }
    }
    ctx.lineWidth=1.4; ctx.strokeStyle=stream?'#ecffff':'#98f6ff';
    ctx.beginPath();
    for (let u=0;u<=LW;u+=4) ctx.lineTo(u,top+Math.sin((u+CAM-flow)*.18)*.85);
    ctx.stroke();
    for (const side of [-1,1]) {
      ctx.save(); ctx.translate(side===1?x:end,top); ctx.scale(side,1);
      rect(0,1,5,44,'#0a284966');
      for (let j=0;j<6;j++) {
        const y=2+Math.sin(t*3+j)*2+j*.8;
        ctx.beginPath(); ctx.ellipse(3*j,y,5-j*.4,4-j*.36,0,0,6.284);
        finishShape(stream?'#a5f5e7':'#66c4da','#d9fffa',.9);
      }
      ctx.restore();
    }
    // A subtle downward eddy marks a way down: clear to a watchful eye, easy to skim past at speed.
    for (const s of G.map.sinks || []) {
      const sx = X((s.x0 + s.x1) / 2), sw = wpx(s.x1 - s.x0) * .5;
      if (sx + sw < x || sx - sw > end) continue;
      const funnel = ctx.createRadialGradient(sx, top + 6, 3, sx, top + 16, sw * 1.1);
      funnel.addColorStop(0, 'rgba(6,22,52,.64)'); funnel.addColorStop(.55, 'rgba(14,76,118,.28)'); funnel.addColorStop(1, 'rgba(14,76,118,0)');
      ctx.fillStyle = funnel; ctx.beginPath(); ctx.ellipse(sx, top + 14, sw, 26, 0, 0, 6.284); ctx.fill();
      for (let i = 0; i < 3; i++) {
        const u = (t * .55 + i / 3) % 1, r = sw * (1 - u * .72);
        ctx.strokeStyle = `rgba(170,252,255,${.48 * Math.sin(u * Math.PI)})`; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.ellipse(sx, top + 2 + u * 9, r, 1.5 + (1 - u) * 2.2, 0, 0, 6.284); ctx.stroke();
      }
      glow(() => halo(sx, top + 9, sw * .8, '94,242,255', .18 + .07 * Math.sin(t * 2.4)));
    }
    ctx.restore();
  }
  // Rising translucent pearl bubbles above a way down.
  for (const s of G.map.sinks || []) {
    const sx = X((s.x0 + s.x1) / 2), sw = wpx(s.x1 - s.x0) * .42;
    if (sx + sw < -20 || sx - sw > LW + 20) continue;
    for (let i = 0; i < 5; i++) {
      const u = (t * (.48 + (i % 3) * .11) + hash(i * 11)) % 1;
      const bx = sx + (hash(i * 7 + 3) * 2 - 1) * sw + Math.sin(t * 3 + i * 2) * 3;
      const by = top + 3 - u * 26, r = (1.5 + (i % 3) * .8) * Math.sin(Math.min(1, u * 4) * Math.PI / 2);
      ctx.save(); ctx.globalAlpha = .72 * (1 - u);
      ctx.beginPath(); ctx.arc(bx, by, r, 0, 6.284);
      ctx.fillStyle = 'rgba(130,245,255,.32)'; ctx.fill();
      ctx.strokeStyle = '#dfffff'; ctx.lineWidth = .9; ctx.stroke();
      rect(bx - r * .35, by - r * .45, 1, 1, '#ffffff');
      ctx.restore();
    }
  }
}
// The sky moves through 160 art pixels while the nearest towers move through 460.
function drawClimb(id) {
  if (typeof document === 'undefined') return;
  const climb = clamp(G.camY / G.map.top,0,1);
  for (let i=0;i<2;i++) {
    const distance = i ? 460 : 160, key = id+i;
    if (!STAGES[key]) {
      const cv=document.createElement('canvas'), main=ctx;
      cv.width=(i ? (id==='watch'?800:832) : 680)*HR; cv.height=(LH+distance)*HR;
      ctx=cv.getContext('2d');ctx.scale(HR,HR);
      try {
        if (id==='watch') bellrootScenes.watch(i);
        else bellrootScenes.summit(i,id==='crags');
      } finally { ctx=main; }
      STAGES[key]=cv;
    }
    const full = STAGES[key].width, sw = Math.min(LW*HR,full), sh = sw*LH/LW; // a view wider than the painting enlarges it
    ctx.drawImage(STAGES[key],Math.round(G.cam / (G.map.w - W) * (full - sw)),Math.round(distance*(1-climb)*HR+LH*HR-sh),sw,sh,0,0,LW,LH);
  }
  for(let i=0;i<6;i++) {
    const x=((i*193+G.t*5-CAM*.19+850)%850)-100;
    ctx.globalAlpha=.45;
    blit(cloudArt(G.map.theme,i%3),x,21+hash(i+8)*257+38*climb);
    ctx.globalAlpha=1;
  }
}
// One day of the open lands (`day` on the theme) lasts eight minutes. G.dawn is the hour the page opened at (boot).
const DAY = 480;
function nightness(t) { // 0 by day, 1 by night, between them at dusk and at dawn
  const h = (t % DAY + DAY) % DAY / DAY;
  return Math.round(64 * ease(clamp(Math.min((h - .42) / .12, (.98 - h) / .1), 0, 1))) / 64; // 64 steps: mix() keeps every colour it makes
}
const nightNow = th => th.day ? nightness(G.t + (G.dawn || 0)) : 0;
const NIGHT = '#8a97dc', DUSK = '#ffbd98'; // what the light of the sky does to the colours of the land
const tint = f => { ctx.save(); ctx.globalCompositeOperation = 'multiply'; rect(0, 0, LW, LH, f); ctx.restore(); };
const skyLight = n => n < .5 ? mix('#ffffff', DUSK, n * 2) : mix(DUSK, NIGHT, n * 2 - 1);
function drawNight(id, n) { // over the finished world: its light goes, and then lamps, windows, gates and the hero's lantern are lit
  if (!n) return;
  tint(skyLight(n));
  ctx.save(); ctx.translate(0, -CAMY);
  glow(() => {
    if (id === 'town') {
      for (const [x] of HOUSES) if (visible(x, 145)) {
        for (const side of [-29, 29]) { rect(X(x) + side - 8, GY - 59, 16, 18, `rgba(255,176,74,${.62 * n})`); halo(X(x) + side, GY - 50, 34, '255,180,90', .5 * n); }
        halo(X(x), GY - 89, 20, '255,190,100', .8 * n);
      }
      for (const x of LAMPS) if (visible(x, 90)) { halo(X(x), GY - 70, 74, '255,196,110', .6 * n); halo(X(x), GY - 6, 60, '255,180,90', .25 * n); }
    }
    for (const q of G.map.portals) if (shown(q) && visible(q.x, 146)) halo(X(q.x), Y(q.y || GROUND) - 30, 58, '110,180,255', .5 * n);
    for (const x of G.map.npcs || []) if (shown(x) && visible(x.x, 110)) halo(X(x.x), Y(x.y || GROUND) - 24, 46, '255,210,150', .26 * n);
    if (G.p) halo(X(G.p.x), Y(G.p.y) - 26, 78, '255,222,170', .2 * n);
  });
  ctx.restore();
}
// Darkness with holes of light: the hero's circle, and what shines by itself (gates, shots, lantern moths, bosses, marked attacks).
let veil;
function shade(lights) { // lights: [x, y, radius, strength] on the screen
  veil ||= typeof document === 'undefined' ? { getContext: () => ctx } : document.createElement('canvas');
  if (veil.width !== LW) { veil.width = LW; veil.height = LH; }
  const main = ctx;
  ctx = veil.getContext('2d');
  ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, LW, LH); rect(0, 0, LW, LH, '#06040fF2');
  ctx.globalCompositeOperation = 'destination-out';
  for (const [cx, cy, r, a] of lights) {
    const g = ctx.createRadialGradient(cx, cy, r * .5, cx, cy, r);
    g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); rect(cx - r, cy - r, r * 2, r * 2, g);
  }
  ctx = main;
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(veil, 0, 0, LW, LH); ctx.restore();
}
function drawVeil() {
  if (G.sight > SIGHT.open - 60) return;
  const p = G.p, dim = G.blindT > 0 ? .55 : 1, lights = []; // a blinded hero sees less of every light
  const light = (x, y, r, a = 1) => { if (x > G.cam - 200 && x < G.cam + W + 200) lights.push([X(x), Y(y) - CAMY, r, a]); };
  light(p.x, p.y - 28, wpx(G.sight) * (1 + .015 * Math.sin(G.t * 7)));
  for (const q of G.map.portals) if (shown(q)) light(q.x, (q.y || GROUND) - 40, 58 * dim, .85 * dim);
  for (const s of G.shots) light(s.x, s.y, 54 * dim, .8);
  for (const h of G.haz) if (h.x !== undefined) light(h.x, h.y ?? GROUND, (h.r ? wpx(h.r) * 1.2 : 30) * (h.r ? 1 : dim), .6);
  for (const m of G.mons) if (!m.dead && (m.d.boss || (m.d.art || m.type) === 'moth')) light(m.x, m.y - m.d.h / 2, (m.d.boss ? 74 : 52) * dim, .8 * dim);
  for (const a of runOf()?.allies || []) light(a.x, a.y - 28, 60 * dim, .7);
  shade(lights);
}
function drawBack(id, th) {
  if (['watch','steps','crags'].includes(G.mapId)) return drawClimb(G.mapId);
  const t = G.t, cam = G.cam * PXS;
  if (G.map.sea) return wreckArt.back(cam);
  if (G.tide) return kelpArt.forest(cam);
  if (id === 'coast') return coastArt.estuary(cam);
  if (th.stage) return drawStage(th);
  const n = nightNow(th), sky = (key, a) => { ctx.globalAlpha = a; ctx.drawImage(skyArt(key).cv, 0, 0, LW, LH * LW / kit.LW); ctx.globalAlpha = 1; }; // a wide view crops the foot of the sky, behind the hills
  if (n < 1) sky(id, 1);
  if (n) {
    sky('night', n);
    const wide = LW / kit.LW, [mx, my] = THEMES.night.at;
    glow(() => {
      halo(mx * wide, my * wide, 120, '150,178,255', .4 * n);
      for (let i = 0; i < 16; i++) if (Math.sin(t * 2 + i * 1.7) > .4) rect(Math.floor(hash(i * 5) * LW), Math.floor(hash(i * 5 + 50) * 190), 1, 1, `rgba(255,255,255,${n})`);
    });
    const red = ctx.createLinearGradient(0, 40, 0, GY); const k = Math.min(1, 4 * n * (1 - n)); [[0, '86,62,160', .45], [.5, '226,92,124', .7], [1, '255,186,104', .95]].forEach(([at, c, a]) => red.addColorStop(at, `rgba(${c},${a * k})`)); rect(0, 0, LW, GY, red); // the fire of dusk and dawn
  }
  // On a tall map the sky stays and every layer sinks as the camera climbs: clouds least, far hills a little, the trees with the ground.
  let sunk = 0; const sink = f => { const y = Math.round(-CAMY * f); if (y !== sunk) { ctx.translate(0, y - sunk); sunk = y; } };
  if (th.moon) { for (let i = 0; i < 12; i++) if (Math.sin(t * 2 + i * 1.7) > 0.6) rect(Math.floor(hash(i * 5) * LW), Math.floor(hash(i * 5 + 50) * 190), 1, 1, '#ffffff'); if (id === 'peak' && (t * 0.23) % 1 < 0.02) rect(0, 0, LW, LH, 'rgba(220,230,255,.25)'); }
  sink(0.2); if (th.far === 'hills') strip(stripArt(id, 2), 0.05, 0);
  sink(0.1); if (th.cloud && !th.moon) for (let i = 0; i < 3; i++) { // far birds
    const span = LW + 60, x = Math.round((((i * 250 + t * (9 + i * 2) - cam * 0.06) % span) + span) % span) - 30, y = 52 + i * 21 + Math.round(Math.sin(t * 0.8 + i) * 4), w = anim(3, 2, i) ? -1 : 1;
    ctx.globalAlpha = 0.55 * (1 - n); blit(critterArt('bird', w < 0 ? 1 : 0), x, y); ctx.globalAlpha = 1;
  }
  if (th.cloud) for (let i = 0; i < 8; i++) {
    const far = i & 1, span = LW + 200, x = (((i * 163 + t * (far ? 2.5 : 6) - cam * (far ? 0.04 : 0.1)) % span) + span) % span - 100;
    for (const [key, a] of [[id, 1 - n], ['night', n]]) if (a) { ctx.globalAlpha = a; blit(cloudArt(key, far ? 2 : i % 4 ? 1 : 0), Math.round(x), (far ? 108 : 46) + Math.round(hash(i) * 50)); }
    ctx.globalAlpha = 1;
  }
  // Continuous ceilings must stay attached to the top of the view during a climb.
  sink(th.far === 'forest' || th.far === 'cave' ? 0 : 0.3);
  if (th.far === 'hills') {
    ctx.save();
    ctx.globalAlpha = 0.79;
    if (id === 'town') blit(landmarkArt(id), 232 - hpx(cam * 0.105), 212);
    else {
      for (const [pos, y, scale] of [[237, 188, 0.9], [551, 207, 0.6]]) {
        ctx.save(); ctx.translate(pos - hpx(cam * 0.105), y); ctx.scale(scale, scale);
        blit(landmarkArt(id), 0, 0);
        ctx.translate(0, -58); ctx.rotate(t * 0.48 + pos); ctx.imageSmoothingEnabled = true;
        blit(sailArt(), 0, 0); ctx.restore();
      }
    }
    ctx.restore();
  }
  if (th.far === 'cave' && !id.startsWith('foundry')) {
    const x = (id === 'depths' ? 327 : id === 'tidewell' ? 310 : 366) - hpx(cam * 0.066);
    blit(fallsArt(id), x, 0);
    glow(() => {
      halo(x, 180, 110, '89,195,255', 0.23);
      halo(x, 195, 54, '89,235,255', 0.3 + 0.04 * Math.sin(t * 3));
      for (let i = 0; i < 19; i++) {
        const k = (hash(i) + t * (0.62 + hash(i + 11) * 0.48)) % 1;
        const dx = [-39, -26, -20, -11, 17, 31, 37][i % 7];
        rect(x + dx, 70 + k * 112, 0.7, 6 + 5 * hash(i), 'rgba(150,230,255,' + 0.35 * Math.sin(k * Math.PI) + ')');
      }
    });
  }
  // Follow the same lantern road up the mountain, starting farther along in each room.
  const offset = id === 'hearth' ? 124 * DUNGEONS.roost.rooms.indexOf(G.mapId) : 0;
  strip(stripArt(id, 0), 0.12, 0, offset*.4);
  strip(stripArt(id, 1), 0.3, 0, offset);
  if (id==='ridge' && flag('ending')) {
    // One distant track, well behind the playable platforms.
    const lead=(t*31+430-cam*.3+LW+255)%(LW+255);
    ctx.save(); ctx.globalAlpha=.83;
    for(let i=0;i<6;i++) {
      const x=lead-35*i, y=GY-85-x*.089+Math.sin(i+t*10)*1.25;
      if (x < -24 || x > LW+24) continue;
      ctx.save(); ctx.translate(x,y); ctx.scale(.48,.48);
      blit(mon('fox',anim(8,4,i)),0,0); ctx.restore();
      glow(()=>halo(x+6,y-6,9,'255,137,48',.8));
      rect(x+6,y-7,2,2,'#ffec96');
    }
    ctx.restore();
  }
  if (CAMY) rect(0, GY + 13, LW, -CAMY, dk(th.midCol, 0.1)); // the land under the hills, where the ground used to hide their feet
  if (th.far === 'forest') glow(() => { ctx.fillStyle = `rgba(255,255,200,${.07 * (1 - n)})`; for (let i = 0; i < 5; i++) { const x = 80 + i * 140 - Math.round(cam * 0.2) % 140; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 46, 0); ctx.lineTo(x - 60, GY); ctx.lineTo(x - 126, GY); ctx.fill(); } });
  const fog = a => { const g = ctx.createLinearGradient(0, 120, 0, GY); g.addColorStop(0, `rgba(${th.fog},0)`); g.addColorStop(1, `rgba(${th.fog},${a})`); rect(0, 120, LW, GY - 120, g); };
  sink(1); fog(0.5);
  if (id === 'vein') {
    const phase = hpx(cam*.49) + 63*(G.hunt?.room || 0);
    for (let i=Math.floor(phase/256); i*256-phase<LW; i++) {
      const x=i*256-phase;
      ctx.globalAlpha=.76;
      blit(mineArt(i%2===0),x,0);
      ctx.globalAlpha=1;
      for (const [dx,y] of [[55,110],[201,136]]) {
        glow(()=>halo(x+dx,y,41,'255,151,56',.35+.06*Math.sin(t*5+dx)));
      }
    }
    // Distant water stays behind the warm, dry timbers. Only a pit covers the floor.
    rect(0,254,LW,46,'#0c454c');
    for (let i=0;i<46;i++) {
      const u = (i*81+LW*2-phase%LW+3*Math.sin(i+t*2))%LW;
      rect(u,255+i%7*4,5+hash(i)*15,1,i%3?'#23737c':'#b48555');
    }
  } else if (id.startsWith('foundry')) {
    const splitX = X(arenaCenter());
    if (id === 'foundryHall') {
      const g = ctx.createLinearGradient(splitX - 240, 0, splitX + 240, 0);
      g.addColorStop(0, 'rgba(196,68,24,.28)');
      g.addColorStop(0.48, 'rgba(64,34,54,.06)');
      g.addColorStop(1, 'rgba(48,148,220,.28)');
      rect(0, 0, LW, GY, g);
    }
    const phase = hpx(cam * 0.49) + 52 * (G.hunt?.room || 0);
    for (let i = Math.floor(phase / 256); i * 256 - phase < LW; i++) {
      const x = i * 256 - phase;
      const cold = id === 'foundryCold' || (id === 'foundryHall' && x + 128 >= splitX);
      ctx.globalAlpha = 0.82;
      blit(foundryArt(cold), x, 0);
      ctx.globalAlpha = 1;
      if (!cold) {
        glow(() => {
          halo(x + 128, 212, 62, '255,118,36', 0.36 + 0.07 * Math.sin(t * 4.5 + i));
          halo(x + 74, 144, 28, '255,168,62', 0.28 + 0.05 * Math.cos(t * 3.8 + i));
        });
      } else {
        glow(() => halo(x + 128, 132, 54, '110,214,255', 0.22 + 0.05 * Math.sin(t * 2.6 + i)));
      }
    }
  }
  if (th.roof) strip(roofArt(id), 0.5, -sunk);
  const giant = th.tree === 'giant';
  for (const far of id === 'vein' || id.startsWith('foundry') ? [] : [1,0]) {
    const par = far ? 0.62 : 0.8, step = (far ? 150 : 185) * (giant ? 1.25 : 1), o = hpx(cam * par + offset*par/.3), first = Math.floor(o / step) - 1;
    for (let i = first; i < first + Math.ceil(LW / step) + 3; i++) {
      const seed = i * 7 + (far ? 0 : 3), x = Math.round(i * step + hash(seed) * step * 0.55) - o;
      if (th.tree === 'crystal') glow(() => halo(x, GY - 26, 46, ['127,227,255', '197,155,255', '143,255,216'][Math.abs(seed) % 4 % 3], 0.16 + 0.05 * Math.sin(t * 2 + seed)));
      if (th.tree === 'tide') glow(() => halo(x, GY - 20, 38, ['78,232,220', '112,200,255'][Math.abs(seed) % 2], 0.14 + 0.05 * Math.sin(t * 2.2 + seed)));
      blit(propArt(id, Math.abs(seed) % 4), x, GY + 2);
    }
    if (far) fog(0.22); // haze between the two rows of props
  }
  if (th.leaf) { const o = hpx(cam * 0.9); for (let i = Math.floor(o / 105) - 1, n = i + Math.ceil(LW / 105) + 2; i < n; i++) blit(bushArt(id, Math.abs(i) % 3), Math.round(i * 105 + hash(i + 31) * 60) - o, GY + 3); }
  if (th.far === 'hills') fog(0.18);
  ctx.save();
  ctx.globalAlpha=.78;
  bellrootScenes.road(G.mapId,t,cam);
  ctx.restore();
  if (id === 'tidewell') coastArt.tidewell(cam);
  sink(0);
  if (n) { const low = ctx.createLinearGradient(0, 70, 0, 210); low.addColorStop(0, '#ffffff'); low.addColorStop(1, skyLight(n)); tint(low); } // far hills darken more than the sky over them
  if (giant) { strip(canopyArt(id, 0), 0.5, 0); strip(canopyArt(id, 1), 0.85, -6); }
}
function drawAmbient(th) { // drifting pixels in screen space, stateless
  const t = G.t, cam = CAM, wrap = (v, m) => ((v % m) + m) % m;
  if (th.ambient === 'ash') {
    for(let i=0;i<43;i++) {
      const k = (t*(.06+hash(i+3)*.11)+hash(i))%1;
      const x = wrap(hash(i+9)*720-cam*.78+t*12+Math.sin(i+k*8)*9, LW + 40) - 20, y = GY*(1-k);
      if (i%4===0) glow(()=>halo(x,y,6,'255,118,49',.5));
      rect(x,y,1,i%4?1:2,i%4?'#ffded299':'#ffcb76');
    }
  }
  else if (th.ambient === 'petal') for (let i = 0; i < 16; i++) { const k = (t * 0.06 + hash(i)) % 1, x = Math.round(wrap(hash(i + 9) * 900 + t * 18 - cam * 0.9, LW + 60) - 30), y = Math.round(k * 300 + Math.sin(t * 2 + i) * 8); blit(critterArt('petal', anim(4, 4, i), i % 3 ? '#ffc4d6' : '#ffffff'), x, y); }
  else if (th.ambient === 'firefly') for (let i = 0; i < 20; i++) { const x = Math.round(wrap(hash(i) * 1000 - cam * 0.95 + Math.sin(t * 0.7 + i) * 20, LW + 60) - 30), y = Math.round(80 + hash(i + 4) * 200 + Math.cos(t * 0.9 + i * 2) * 14), a = Math.abs(Math.sin(t * 1.6 + i)); if (a > 0.3) { glow(() => halo(x, y, 7, '210,255,140', a * 0.7)); rect(x, y, 1, 1, '#f4ffc2'); } }
  else if (th.ambient === 'mote') for (let i = 0; i < 26; i++) { const x = Math.round(wrap(hash(i) * 1000 - cam * 0.9, LW + 60) - 30 + Math.sin(t + i) * 5), y = Math.round(wrap(hash(i + 3) * 340 - t * (5 + hash(i) * 9), 300)); rect(x, y, 1, 1, i % 2 ? '#9fdcff' : '#c8a8ff'); if (i % 5 === 0) glow(() => halo(x, y, 5, '150,220,255', 0.5)); }
  else if (th.ambient === 'drip') {
    for (let i = 0; i < 22; i++) {
      const k = (t * (.55 + hash(i + 4) * .45) + hash(i)) % 1;
      const x = Math.round(wrap(hash(i + 9) * 920 - cam * .92, LW + 40) - 20), y = Math.round(k * (GY - 8));
      rect(x, y, 1, 4 + (i % 3), 'rgba(148,242,255,.46)');
      if (k > .92) rect(x - 2, GY - 9, 5, 1, 'rgba(200,255,255,.55)');
    }
    for (let i = 0; i < 14; i++) {
      const x = Math.round(wrap(hash(i * 3) * 960 - cam * .85 + Math.sin(t + i) * 6, LW + 60) - 30);
      const y = Math.round(wrap(hash(i + 17) * 290 - t * 6, 280));
      glow(() => halo(x, y, 6, '82,240,235', .35 + .2 * Math.sin(t * 2 + i)));
      rect(x, y, 1, 1, '#c8fffc');
    }
  }
  else if (th.ambient === 'wind') for (let i = 0; i < 8; i++) { const k = (t * 0.5 + hash(i)) % 1, x = Math.round(k * (LW + 220) - 130), y = Math.round(60 + hash(i + 2) * 200), a = Math.sin(k * Math.PI) * 0.6; rect(x, y, 34, 1, `rgba(255,255,255,${a})`); rect(x + 30, y - 1, 12, 1, `rgba(255,255,255,${a})`); }
  else if (th.ambient === 'ember') for (let i = 0; i < 28; i++) {
    const x = Math.round(wrap(hash(i) * 960 - cam * 0.9 + Math.sin(t * 1.4 + i) * 10, LW + 60) - 30);
    const y = Math.round(wrap(hash(i + 5) * 320 - t * (14 + hash(i + 2) * 18), 310));
    const hot = i % 3 === 0;
    rect(x, y, hot ? 2 : 1, hot ? 2 : 1, hot ? '#fff0a6' : '#ff8c3a');
    if (i % 5 === 0) glow(() => halo(x, y, 6, '255,120,38', 0.42));
  }
  else if (th.ambient === 'foundry') {
    const splitX = X(arenaCenter());
    for (let i = 0; i < 34; i++) {
      const x = Math.round(wrap(hash(i) * 960 - cam * 0.9 + Math.sin(t * 1.3 + i) * 8, LW + 60) - 30);
      const cold = x >= splitX;
      const y = cold ? Math.round(wrap(hash(i + 5) * 320 + t * (10 + hash(i + 2) * 14), 310))
        : Math.round(wrap(hash(i + 5) * 320 - t * (14 + hash(i + 2) * 16), 310));
      rect(x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, cold ? (i % 2 ? '#dffcff' : '#96dcff') : (i % 2 ? '#ffe998' : '#ff8636'));
      if (i % 6 === 0) glow(() => halo(x, y, 6, cold ? '110,220,255' : '255,122,38', 0.38));
    }
  }
  else if (th.ambient === 'snow') for (let i = 0; i < 60; i++) { const x = Math.round(wrap(hash(i) * 900 + Math.sin(t * 0.8 + i) * 9 + t * 9 - cam * 0.9, LW + 60) - 30), y = Math.round(wrap(hash(i + 5) * 400 + t * (12 + 22 * hash(i + 2)), 330)); rect(x, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2, i % 3 ? '#eaffff' : '#bfe4ff'); }
  else if (th.ambient === 'rain') { ctx.fillStyle = 'rgba(200,215,255,.4)'; for (let i = 0; i < 70; i++) { const x = Math.round(wrap(hash(i) * 800 - t * 120 - cam, LW + 50) - 25), y = Math.round(wrap(hash(i + 7) * 400 + t * 500, 320)); ctx.fillRect(x, y, 1, 5); ctx.fillRect(x - 1, y + 5, 1, 4); } }
}

// ---------- world ----------
function drawBellhaven() {
  for (const [x, v] of [[335, 2], [1335, 1], [2200, 0], [2820, 2], [3840, 1], [4500, 2]]) if (visible(x,175)) blit(houseArt(v), X(x), GY + 1);
  for (const x of [1970, 2460, 3190, 4060, 4710]) if (visible(x,90)) {
    blit(lampArt(), X(x), GY + 1);
    glow(() => halo(X(x), GY - 70, 36, '255,194,95', .56));
  }
  const center = X(MAPS.bell.start);
  for (const side of [-1, 1]) {
    const point = i => [center + side * i * 36, GY - 165 + Math.sin(i * Math.PI / 11) * 56 + i * 3];
    for (let i = 1; i <= 11; i++) {
      const [x, y] = point(i);
      pline(...point(i - 1), x, y, '#502a4b', 1);
      if (i < 2) continue;
      const bright = i % 2;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(G.t * 1.6 + i) * 0.09);
      rect(-0.5, 0, 1, 7, '#59334b');
      panel(-5, 6, 10, 13, bright ? '#fc7953' : '#ffbe5c', '#793443', '#ffdf76');
      rect(-2, 8, 4, 9, bright ? '#ffcf63' : '#fff29c');
      rect(-1, 19, 2, 4, '#f99564'); ctx.restore();
      glow(() => halo(x, y + 12, 22, '255,145,75', 0.48 + 0.08 * Math.sin(i + G.t * 2)));
    }
    const x = center + side * 72;
    blit(lampArt(), x, GY + 1); glow(() => halo(x, GY - 70, 36, '255,194,95', 0.56));
  }
  blit(bellTowerArt(), center, GY + 1);
  if (!flag('ending')) { // a red scarf holds the clapper still
    const sway = Math.round(Math.sin(G.t * 2.2) * 1.5);
    rect(center - 3, GY - 111, 6, 4, '#e0353f'); rect(center - 3, GY - 108, 6, 1, '#9c2136');
    pline(center + 2, GY - 108, center + 5 + sway, GY - 101, '#e0353f', 2); pline(center + 5 + sway, GY - 101, center + 6 + sway * 2, GY - 95, '#b72a3a', 2);
  }
  glow(() => halo(center, GY - 124, 55, '255,160,60', 0.35 + 0.12 * Math.sin(G.t * 2)));
}
const HOUSES = [[200, 0], [1440, 2], [2220, 1], [3020, 0], [4290, 2], [4620, 1]], LAMPS = [330, 1240, 2430, 3250, 4010, 4790]; // Hearthvale
function drawTown() {
  const mx = X(960);
  const mast = X(584);
  rect(mast-2,GY-120,4,120,'#763936');
  rect(mast-1,GY-119,1,119,'#ebb560');
  enamel(mast-4,GY-123,8,8,4,'#ffd45b','#fff1ae');
  for (const [lo,hi] of [[195,584],[580,960],[960,1440]]) {
    const left=X(lo), dx=X(hi)-left;
    const height = f => GY-116-((lo===960?1-f:hi===960?f:0)*39)+Math.sin(f*Math.PI)*35;
    for (let i=1; i<=14; i++) {
      const f=i/14,x=left+f*dx,y=height(f),wave=Math.sin(G.t*2.3+i)*2;
      pline(left+(i-1)*dx/14,height((i-1)/14),x,y,'#77383d');
      if(i===14) continue;
      ctx.beginPath();ctx.moveTo(x-6,y-1);ctx.lineTo(x+6,y+1);ctx.lineTo(x+wave,y+13);ctx.closePath();
      ctx.fillStyle=['#f16162','#ffcf51','#178f92','#fff4cf'][i%4];ctx.fill();
      ctx.lineWidth=.7;ctx.strokeStyle='#783c4a';ctx.stroke();
    }
  }
  for (const [x, v] of HOUSES) {
    if (!visible(x, 145)) continue;
    ctx.fillStyle = '#fffdf0';
    for (let i = 0; i < 4; i++) {
      const q = (G.t * 0.24 + v * 0.3 + i / 4) % 1;
      ctx.globalAlpha = 0.62 * (1 - q);
      ctx.beginPath(); ctx.arc(X(x) + 27 + q * q * 25 + 3 * Math.sin(8 * q), GY - 126 - q * 53, 2.5 + 8 * q, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    blit(houseArt(v), X(x), GY + 1);
  }
  if (visible(960,210)) {
    blit(millArt(),mx,GY);
    ctx.save();ctx.translate(mx-58,GY-47);ctx.rotate(-G.t*.32);ctx.imageSmoothingEnabled=true;
    blit(millArt(true),0,0);ctx.restore();
    for (let i=0;i<13;i++) {
      const q=(hash(i)+G.t*.96)%1;
      rect(mx-55+q*22+hash(i+7)*14,GY-10-Math.sin(q*Math.PI)*hash(i+11)*13,1.5,2,'#c4ffff');
    }
  }
  for (const x of LAMPS) if (visible(x,90)) { glow(() => halo(X(x), GY - 70, 30, '255,220,140', 0.4)); blit(lampArt(), X(x), GY + 1); }
  blit(fenceArt(), X(512), GY + 1);
  if (flag('ending') && Math.floor(G.irisT)%2===0) blit(bellroot.frame('hale',anim(4,8)),X(498),GY);
  blit(signArt('MEADOW'), X(G.map.w - 240), GY + 1);
}
function tallyPost(x, y, marks) {
  blit(storyArt('post'),x,y);
  for(let i=0;i<marks;i++) {
    const dx=x+(i-(marks-1)/2)*4;
    pline(dx-1,y-28,dx+1,y-34,'#fff3b1',1.6);
  }
}
const SIGNS = {
  tally(x,y) { tallyPost(x,y,1); },
  tally2(x,y) { blit(storyArt('stone'),x,y); },
  logbook: wreckArt.logbook,
  cart: kelpArt.cart,
  gauge(x,y) {
    if (G.tide) return kelpArt.gauge(x,y);
    blit(storyArt('gauge'),x,y);
    const h=y-(flag('vesper')?3:50);
    rect(x-7,h,15,2,'#72fff4');
    glow(()=>halo(x,h,14,'114,255,244',.6));
  },
  wall(x,y) { blit(storyArt('wall'),x,y); },
  shelf(x,y) {
    blit(storyArt('shelf'),x,y);
    glow(()=>halo(x-18,y-33,18,'255,155,65',.54+.07*Math.sin(G.t*4)));
  },
  pot(x,y) {
    blit(storyArt('pot'),x,y);
    if(flag('hoarfang')) {
      for(const s of [-1,1]) {
        const dx=x+s*9, color=s<0?'114,255,244':'255,215,107';
        glow(()=>halo(dx,y-15,19,color,.44+.18*Math.sin(G.t*3)*s));
        const f=(G.t*.7+s*.25+1)%1;
        rect(dx+s*f*6,y-16-22*f,1.8,2.4,'rgba('+color+','+(1-f)+')');
      }
    }
  },
  vent(x,y) {
    const ring=(w,h,c)=>{
      ctx.fillStyle=c; ctx.beginPath(); ctx.ellipse(x,y-2,w,h,0,0,Math.PI*2); ctx.fill();
    };
    ring(30,6,'#8179c6'); ring(26,5,'#2b2c66'); ring(21,2.7,'#d95839'); ring(16,1.5,'#ffbf65');
    glow(()=>halo(x,y-6,44,'255,150,60',.4+.08*Math.sin(G.t*3)));
    for(let i=0;i<6;i++) {
      const k=(G.t*.5+i/6)%1;
      rect(x-14+i*5+Math.sin(G.t*2+i)*3,y-6-k*40,2,2,'rgba(255,'+(190-k*60)+',110,'+(1-k)+')');
    }
    for(const dx of [-44,42]) blit(mon('fox',0),x+dx,y,dx>0);
  },
  icewall(x,y) {
    ctx.save(); ctx.translate(x,y);
    ctx.beginPath(); ctx.moveTo(-47,0); ctx.lineTo(-44,-118); ctx.lineTo(-19,-161);
    ctx.lineTo(11,-143); ctx.lineTo(21,-154); ctx.lineTo(44,-114); ctx.lineTo(48,0); ctx.closePath();
    const ice=ctx.createLinearGradient(0,-158,0,0);
    ice.addColorStop(0,'#e0ffffeb'); ice.addColorStop(.6,'#6eb4ed93'); ice.addColorStop(1,'#6496d669');
    ctx.fillStyle=ice; ctx.fill(); ctx.strokeStyle='#e5ffff'; ctx.lineWidth=2; ctx.stroke(); ctx.clip();
    if(!flag('hoarfang')) {
      ctx.save(); ctx.globalAlpha=.34+.08*Math.sin(G.t*1.5);
      ctx.translate(0,-22); ctx.scale(.62,.62); blit(flashOf(bellroot.frame('hoarfang',0)),0,0,true); ctx.restore();
    }
    for(const dx of [-38,-19,11,23,37]) {
      ctx.beginPath(); ctx.moveTo(dx,-158); ctx.lineTo(dx-8,0); ctx.lineTo(dx+9,-45);
      ctx.fillStyle='#ecffff50'; ctx.fill();
    }
    for(const [a,b] of [[-38,-92],[-17,-128],[24,-61],[15,-110]]) {
      rect(a-3,b,7,1,'#ffffff'); rect(a,b-4,1,9,'#ffffff');
    }
    ctx.restore();
  },
  buoy: coastArt.mooring,
  count(x,y) { tallyPost(x,y,flag('ending')?3:flag('bellSeen')?1:2); },
  rope(x,y) {
    pline(x,y-96,x,y-26,'#c9a06a',2);
    const tail=x+21+Math.sin(G.t*2)*3;
    pline(x,y-39,x+9,y-30,'#9b1938',6);
    pline(x+9,y-30,tail,y-33,'#f23e46',5);
    pline(tail-4,y-35,tail-3,y-30,'#ffe59a');
    panel(x-4,y-42,9,7,'#f34744',INK,'#ff966e');
    panel(x-7,y-33,12,10,'#ffeab2',INK,'#fff6d1');
    rect(x-4,y-30,6,1,'#9a6941'); rect(x-4,y-28,4,1,'#9a6941');
  },
  anvil(x, y) { // glowing town forge anvil and coal brazier
    shadow(x, y + 1, 22);
    // Coal brazier on the right
    panel(x + 8, y - 15, 16, 15, '#4c3a4d', INK, '#8b7182');
    rect(x + 10, y - 16, 12, 3, '#ff6d32');
    glow(() => halo(x + 16, y - 20, 26, '255,140,60', 0.5 + 0.1 * Math.sin(G.t * 6)));
    flameTongue(x + 16, y - 15, 10, 14, 2);
    for (let i = 0; i < 3; i++) {
      const k = (G.t * 0.9 + i * 0.33) % 1;
      rect(x + 13 + Math.sin(G.t * 4 + i * 2) * 4, y - 24 - k * 18, 1.5, 1.5, '#ffe082');
    }
    // Timber stump + iron anvil on the left
    panel(x - 16, y - 12, 18, 12, '#7c4b32', INK, '#b3754a');
    panel(x - 19, y - 20, 22, 8, '#535b73', INK, '#a6bcd6');
    ctx.beginPath(); ctx.moveTo(x - 19, y - 20); ctx.lineTo(x - 26, y - 17); ctx.lineTo(x - 19, y - 13); ctx.closePath();
    finishShape('#6b7694', INK, 1.2);
    rect(x - 15, y - 21, 14, 2, '#d8ecff');
  },
};
function drawFolk(n, x, y, near) {
  const who = FOLK[n.id], p = G.p, sc = p && sceneFor(n.id);
  if (who.sign) {
    SIGNS[n.id](x, y);
    if (n.id === 'anvil') {
      nameplate('Forge', x, y, '#ffe6a5', '#e3a864');
      return near && hint(x, y - 46);
    }
    if (sc?.mark) ptxt('!', x, y - 66 + Math.round(Math.sin(G.t * 5) * 2), '#ffd23f', 0.5, INK, 2, true);
    const clearance = G.tide && n.id === 'gauge' ? 122 : sc?.mark ? 86 : 70;
    return near && hint(x, Math.max(16 + CAMY, y - clearance));
  }
  if (n.id === 'cinder') { // the fox with a bell on its collar leads, then waits
    const g = G.mapId === 'rise' && G.guide, gx = g ? X(g.x) : x, flip = g ? (g.run ? g.face < 0 : true) : true;
    shadow(gx, y + 1, 14); glow(() => halo(gx, y - 14, 26, '255,170,70', 0.35 + 0.08 * Math.sin(G.t * 3)));
    blit(mon('fox', g?.run ? anim(9, 4) : anim(1.5, 2) * 2), gx, y, flip);
    ctx.save(); ctx.translate(gx,y); ctx.scale(flip?-1:1,1);
    pline(1,-16,12,-13,'#c41c3c',2.5);
    ctx.translate(7,-14); ctx.rotate(Math.sin(G.t*(g?.run?12:4))*.29);
    panel(-2,-1,5,6,'#ffbf29','#773324','#fff6aa');
    rect(-3,3,7,1.5,'#fff2a4'); rect(0,5,1.5,1.6,'#995333');
    ctx.restore();
    nameplate(who.name, gx, y, '#ffe6a5', '#e3a864');
    return near && !g && hint(x, y - 52);
  }
  const lit = flag('wickLit'), down = n.id === 'wick' && G.mapId === 'glass' && !lit;
  const pose = n.id !== 'wick' ? '' : down ? 'sit:out' : lit ? ':amber' : '';
  const face = p && p.x < n.x; // residents look at the hero
  if (n.id === 'flint' && G.map.hub) SIGNS.anvil(x + 34, y);
  shadow(x, y + 1, 13);
  if (who.comp && COMPANIONS[who.comp]) {
    const c = COMPANIONS[who.comp];
    blit(hero(c.cls, 'idle', anim(5, IDLE_F), 5, c.path, c.armor, false, c.wcol, c.id), x, y, face);
    nameplate(c.name, x, y, c.color, c.color);
    if (near) hint(x, y - 64);
    return;
  }
  if (n.id === 'wick' && !down) glow(() => halo(x + (face ? -27 : 27), y - 58, 22, lit ? '255,170,70' : '110,220,255', 0.55 + 0.1 * Math.sin(G.t * 4)));
  ctx.save(); ctx.translate(x, y); ctx.scale(who.k, who.k); blit(bellroot.frame(n.id, down ? 0 : anim(5, 8), pose), 0, 0, face); ctx.restore();
  nameplate(who.name, x, y, '#ffe6a5', '#e3a864');
  if (sc?.mark) {
    const sym = sc.mark === '?' ? '?' : '!', col = sc.mark === '?' ? '#8dff9a' : '#ffd23f';
    const by = y - 70 + Math.round(Math.sin(G.t * 5) * 2);
    glow(() => halo(x, by - 7, 16, sc.mark === '?' ? '140,255,155' : '255,220,100', 0.5));
    ptxt(sym, x, by, col, 0.5, INK, 2, true);
  }
  if (near) hint(x, y - (sc?.mark ? 92 : 70));
}
function drawNpc(n) {
  const x = X(n.x), p = G.p, near = p && Math.abs(p.x - n.x) < (FOLK[n.id]?.sign ? 42 : 60) && p.y === (n.y || GROUND);
  if (FOLK[n.id]) return drawFolk(n, x, Y(n.y || GROUND), near);
  if (n.id === 'market') {
    // A velvet display between two lanterns marks the entrance to the atelier.
    for (const side of [-1,1]) {
      blit(lampArt(), x + side*38, GY + 1);
      glow(() => halo(x + side*38, GY-70, 27, '255,160,82', 0.45));
    }
    for (let i=-3; i<=3; i++) {
      panel(x+i*12-6, GY-72, 13, 16, i%2 ? '#753d7e' : '#483063', INK, '#a676bf');
      rect(x+i*12-1, GY-58, 2, 4, '#ffd47b');
    }
    if(flag('ending')) for(const side of [-1,1]) {
      const lx=x+side*26, ly=GY-41+Math.sin(G.t*2+side)*2;
      pline(lx,GY-56,lx,ly-7,'#edb253');
      panel(lx-5,ly-7,11,15,side<0?'#79e5ff':'#ffac41',INK,'#ffe286');
      rect(lx-1,ly-4,3,8,'#fff6ca');
      glow(()=>halo(lx,ly,16,side<0?'68,199,255':'255,145,21',.6));
    }
    panel(x-30, GY-23, 60, 24, '#472862', INK, '#fcce7c');
    for (let j = -2; j <= 2; j++) {
      const cx = x+j*11;
      pline(cx-5, GY-20, cx, GY-14, '#f6b05e', 1);
      pline(cx+5, GY-20, cx, GY-14, '#f6b05e', 1);
      rect(cx-0.5, GY-13, 1.5, 4, '#ffd477');
    }
    const cy = GY-45+Math.sin(G.t*3)*3;
    glow(() => halo(x,cy,30,'244,129,255',0.75));
    ctx.save(); ctx.translate(x,cy); ctx.scale(1.7,1.7); blit(iconArt('veil'),0,0); ctx.restore();
    panel(x-44,GY-89,88,15,'#382351',INK,'#de9048');
    ptxt('Night Market',x,GY-78,'#ffe6a5',0.5);
    if (near) hint(x, GY-95);
  } else if (n.id === 'shop') {
    blit(stallArt(0), x, GY + 1); blit(folk('shop', anim(4, 8)), x, GY - 17, p && p.x < n.x); blit(stallArt(1), x, GY + 1);
    nameplate('Merchant', x, GY, '#ffe6a5', '#e3a864');
    if (near) hint(x, GY - 122);
  } else {
    blit(folk('elder', anim(4, 8)), x, GY, p && p.x < n.x);
    const quest = p && questScene('elder')?.mark, mark = !p ? '' : quest === '?' ? '?' : quest || canAdvance(p) ? '!' : '';
    nameplate('Elder Mira', x, GY, '#ffe6a5', '#e3a864');
    if (mark) { const by = GY - 62 + Math.round(Math.sin(G.t * 5) * 2); glow(() => halo(x, by - 7, 16, '255,220,100', 0.5)); ptxt(mark, x, by, '#ffd23f', 0.5, INK, 2, true); }
    if (near) hint(x, GY - (mark ? 84 : 62));
  }
}
function drawMineDoor(q,x,y,locked) {
  const entrance=DUNGEONS[q.dungeon], door=entrance ? entrance.name : MAPS[q.to].name;
  const foundry = q.dungeon === 'foundry' || G.map.room === 'foundry';
  const tint=locked?'#ffaf87':foundry?'#ffe4a8':'#9affdf', phase=Math.sin(G.t*4);
  if (foundry) {
    glow(()=>{
      halo(x-12,y-36,42,'255,116,38',(locked?.22:.32)+phase*.05);
      halo(x+12,y-36,42,'96,216,255',(locked?.22:.32)-phase*.05);
    });
    blit(foundryDoor(locked),x,y);
    if (!locked) for (let i=0;i<6;i++) {
      const f=(i/6+G.t*.6)%1, side = i%2 ? 1 : -1;
      flashPoint(x+side*(4+Math.abs(Math.sin(i*7+f*2))*12),y-8-44*f,3*Math.sin(Math.PI*f),side<0?'#ffd26e':'#b6f6ff');
    }
  } else {
    glow(()=>halo(x,y-35,50,locked?'249,96,23':'60,251,217',.26+phase*.05));
    if ((q.dungeon || G.map.room) === 'light') wreckArt.door(x,y,locked);
    else if ((q.dungeon || G.map.room) === 'roost') blit(locked ? portalArt(0,'hearthLocked') : portalArt(anim(8,6),'hearth'),x,y);
    else blit(mineDoor(locked),x,y);
    if (!locked) for (let i=0;i<6;i++) {
      const f=(i/6+G.t*.57)%1;
      flashPoint(x+Math.sin(i*7+f*2)*14,y-7-42*f,3*Math.sin(Math.PI*f));
    }
  }
  const near = G.p && Math.abs(G.p.x-q.x)<40 && Math.abs(G.p.y-(q.y||GROUND))<4;
  const deepReady = !!(entrance && G.p?.runs[q.dungeon]);
  const name = entrance ? door+' · Lv '+entrance.level+'+' : door;
  if (!portalNear(q)) return;
  if (near) hint(x, y - 110, locked);
  const w = tw(name)+14, cx = clamp(x,w/2+4,LW-w/2-4), dy = foundry ? 6 : 0;
  if (x < -30 || x > LW+30) return;
  enamel(cx-w/2,y-108-dy,w,15,4,foundry?'#261826':'#201b32',deepReady?'#e572a4':foundry?'#eb9b52':'#e3a864');
  ptxt(name,cx,y-97-dy,'#ffe5a7',.5,null);
  if (deepReady) { enamel(cx-22,y-94-dy,44,12,3,'#461838','#ffadd0'); ptxt('◆ Deep',cx,y-85-dy,'#ffd2e6',.5,null); }
}
// A gate tells where it leads once the hero comes close, so the road ahead stays a surprise.
const portalNear = q => G.p && Math.abs(G.p.x - q.x) < 210 && Math.abs(G.p.y - (q.y || GROUND)) < 230;
function drawPortal(q) {
  const locked = G.p && !q.returning && !!portalLock(q);
  if (q.ferry) return coastArt.ferry(q, locked);
  if (q.door || q.dungeon) return drawMineDoor(q,X(q.x),Y(q.y||GROUND),locked);
  const x = X(q.x), y = Y(q.y || GROUND);
  if (x < -32 || x > LW+32) return;
  const oneWay = !q.returning && !MAPS[q.to].portals.some(r => r.to === G.mapId);
  const rem = q.returning && G.returnTrip ? Math.max(0, Math.ceil(G.returnTrip.ttl)) : null;
  const fading = rem !== null && G.returnTrip.ttl <= 10;
  const name = (q.returning ? 'T · ' : '') + (G.p && G.p.lvl < q.level ? 'Lv ' + q.level + ' · ' : '') + MAPS[q.to].name + (rem !== null ? ` (${rem}s)` : ''), w = tw(name) + 10;
  const pAlpha = fading ? 0.55 + 0.35 * Math.sin(G.t * 10) : 1;
  if (!locked) glow(() => halo(x, y - 33, 45, fading ? '255,168,108' : '108,145,255', (0.28 + 0.06 * Math.sin(G.t * 3)) * pAlpha));
  ctx.save(); ctx.globalAlpha = pAlpha;
  blit(locked ? portalArt(0,'roadLocked') : portalArt(anim(8,6)), x, y);
  ctx.restore();
  if (!locked) for (let i=0;i<5;i++) {
    const k = (G.t*.52+i/5)%1;
    flashPoint(x+Math.cos(i*4+k*3)*16,y-4-k*54,2.5*Math.sin(k*Math.PI),'#d2ffff');
  }
  if (!portalNear(q)) return;
  // The Giant crosses the space above the gate. Keep the exit sign on the stone bank.
  if (G.mapId === 'tidewell' && oneWay) {
    const caption = name + ' · One way', width = tw(caption) + 11;
    const cx = clamp(x, width/2+4, LW-width/2-4);
    enamel(cx-width/2, y+3, width, 13, 4, '#162640', '#61cbd1');
    ptxt(caption,cx,y+12,'#e6fffa',.5,null);
    if (G.p && Math.abs(G.p.x-q.x)<40 && Math.abs(G.p.y-GROUND)<4) hint(x,y-79);
    return;
  }
  // Put the label beside a high portal so it clears the top edge and the minimap.
  const half = w >> 1, top = y - CAMY;
  const byMap = x + half > LW - 148 && x - half < LW && top < (G.map.top ? 232 : 192);
  const high = top < 120 || byMap;
  const lx = byMap ? Math.min(x-half-34,LW-154-half) :
    high ? x + (x < LW/2 ? 1 : -1)*(half+34) : clamp(x,half+4,LW-half-4);
  const ly = high ? Math.max(CAMY+38, y-(G.map.theme==='coast' ? 82 : 60)) : y-(oneWay ? 107 : 96);
  if (oneWay) {
    if (!locked) for(const offset of [0,6]) {
      const h=y-12-offset-2*Math.sin(G.t*3);
      for(const side of [-1,1]) pline(x+side*5,h,x,h-4,'#ffed8d',2);
    }
    enamel(lx-22,ly+13,44,11,3,'#462545','#df8658');
    ptxt('One way',lx,ly+21,'#ffe995',.5,null);
  }
  enamel(lx-half,ly,w,13,4,'#201b39',locked || fading ? '#f08a69' : '#8adbea');
  ptxt(name,lx,ly+9,locked ? '#ffbd90' : fading ? '#ffd29c' : '#ecffff',.5,null);
  if (G.p && Math.abs(G.p.x - q.x) < 40 && Math.abs(G.p.y - (q.y || GROUND)) < 4) hint(lx, high ? ly + (oneWay ? 40 : 30) : ly - 6, locked);
}
function drawChest(c) {
  const x = X(c.x), y = Y(c.y), open = G.p && G.p.chests.includes(c.id);
  shadow(x, y + 1, 13);
  if (!open) glow(() => halo(x, y - 10, 26, '255,220,120', 0.22 + 0.1 * Math.sin(G.t * 3)));
  blit(chestArt(open ? 1 : 0), x, y + 1);
  if (!open && G.p && Math.abs(G.p.x - c.x) < 34 && G.p.y === c.y) hint(x, y - 61);
}
function drawDrop(d) {
  if (d.t < 3 && Math.floor(d.t * 8) % 2) return; // blink before vanishing
  const still = d.vy === 0 && !d.got, x = X(d.x), y = Y(d.y) - (still ? 2 + Math.round(Math.sin(G.t * 4 + d.x) * 1.5) : 0);
  if (still) shadow(x, Y(d.y) + 1, 5);
  if (d.k === 'bloom') drawBloom(d, x, y, still);
  else if (d.k === 'relic') {
    const t = G.t, bob = Math.sin(t * 4.5 + d.x * 0.05) * 3;
    glow(() => {
      if (still) {
        rect(x - 3, y - 68, 6, 62, 'rgba(206,142,255,0.22)');
        rect(x - 1, y - 68, 2, 62, 'rgba(255,232,148,0.52)');
      }
      halo(x, y - 8 + bob, 16, '214,152,255', 0.54 + 0.2 * Math.sin(t * 6 + d.x));
    });
    ctx.save(); ctx.translate(x, y - 9 + bob);
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(6, 0); ctx.lineTo(0, 8); ctx.lineTo(-6, 0); ctx.closePath();
    finishShape('#d898ff', '#fff0a8', 1.4);
    ctx.beginPath(); ctx.moveTo(0, -4.5); ctx.lineTo(3, 0); ctx.lineTo(0, 4.5); ctx.lineTo(-3, 0); ctx.closePath();
    finishShape('#fff5cc');
    ctx.restore();
    if (still) {
      const k = (t * 0.9 + (Math.abs(d.x) % 13) / 13) % 1;
      flashPoint(x + Math.sin(t * 3 + d.x) * 5, y - 10 - k * 42, 3.6 * Math.sin(k * Math.PI), '#ffe99e');
    }
  }
  else if (d.k === 'coin') blit(coinArt(anim(8, 4, d.x)), x, y);
  else if (d.k === 'gear') {
    const r = d.it.r || 0, rgb = RARITY[r]?.rgb || '210,215,225', t = G.t;
    const beamH = [0, 52, 86, 122, 164][r] || 0;
    glow(() => {
      if (r && still) {
        const w = r >= 4 ? 7 : r === 3 ? 5 : 4;
        rect(x - (w >> 1), y - beamH, w, beamH - 4, `rgba(${rgb},${r >= 4 ? 0.28 : 0.2})`);
        rect(x - 1, y - beamH, 2.5, beamH - 4, `rgba(${rgb},${r >= 4 ? 0.5 : 0.34})`);
        if (r >= 4) rect(x - 0.5, y - beamH, 1, beamH - 4, 'rgba(255,252,220,.65)');
      }
      halo(x, y - 6, 14 + r * 3, rgb, 0.52 + 0.22 * Math.sin(t * 6));
    });
    if (still && r >= 2) {
      const n = r >= 4 ? 4 : r === 3 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const k = (t * (0.7 + r * 0.12) + i / n) % 1;
        const sx = x + Math.sin(t * 3 + i * 2.2) * (5 + r * 2), sy = y - 8 - k * (beamH * 0.55);
        flashPoint(sx, sy, (r >= 4 ? 4.5 : 3.2) * Math.sin(k * Math.PI), r >= 4 ? '#fff6bd' : r === 3 ? '#f0c8ff' : '#d6f0ff');
      }
    }
    blit(gearArt(d.it.s, d.it.t, gearCatalogId(d.it), weaponIcon(G.p)), x, y);
    if (d.it.stars) ptxt('★'.repeat(d.it.stars), x, y - 21, '#fff195', 0.5);
    if (still && r >= 4) ptxt('MYTHIC', x, y - (d.it.stars ? 31 : 22), '#ffe17a', 0.5, INK);
    else if (d.it.set) ptxt('◆', x, y - (d.it.stars ? 30 : 21), SETS[d.it.set].color, .5); // a piece of a set
  } else {
    if (ITEMS[d.id]?.rare) {
      const t = G.t;
      glow(() => {
        if (still) {
          rect(x - 2, y - 72, 4, 68, 'rgba(255,224,122,0.22)');
          rect(x - 1, y - 72, 2, 68, 'rgba(255,236,156,0.45)');
        }
        halo(x, y - 6, 16, '255,224,122', 0.45 + 0.18 * Math.sin(t * 5 + d.x));
      });
      if (still) {
        const k = (t * 0.8 + (d.x % 17) / 17) % 1;
        flashPoint(x + Math.sin(t * 3 + d.x) * 4, y - 10 - k * 46, 3.2 * Math.sin(k * Math.PI), '#fff6bd');
      }
    }
    blit(itemArt(d.id), x, y);
  }
}
// What a rite shows on the floor and in the air: every warning has a shape, so nothing depends on sound.
function drawRite(m) {
  const q = m.seal, x = X(m.x), y = Y(m.y), k = 1 - Math.max(0, q.left) / q.duration, t = G.t;
  if (q.phase === 'calm') return;
  if (q.phase === 'open') {
    glow(() => halo(x, y - wpx(m.d.h) / 2, wpx(m.d.w) * 0.8 + 20, '108,255,176', 0.36));
    for (let i = 0; i < 3; i++) ptxt('★', x + Math.round(Math.cos(t * 6 + i * 2.1) * 14), y - wpx(m.d.h) - 4 + Math.round(Math.sin(t * 6 + i * 2.1) * 3), '#ffd23f', 0.5);
    return;
  }
  if (['chartwick','harbor','kraken'].includes(q.rite)) return wreckArt.rite(m,k);
  if (q.rite === 'twins') { // each twin's ward is held by the other: draw her sister's color and an arched rune tether
    const o = twinOf(m), ox = o ? X(o.x) : x, oy = o ? Y(o.y) - 34 : y - 34, cy = y - 34;
    if (q.phase === 'ward' && o) {
      const cold = o.type === 'quench', col = cold ? '#7ae4ff' : '#ff9848', hi = cold ? '#e4ffff' : '#fff0b2';
      const strain = o.seal?.casting ? 1 : 0, arch = cold ? -62 : -34;
      // Arched tether flowing from the sister (o) who holds this ward to this twin (m).
      ctx.save();
      const mx = (ox + x) / 2, my = (oy + cy) / 2 + arch + (strain ? Math.sin(t * 28) * 3 : 0);
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo(mx, my, x, cy);
      ctx.strokeStyle = `rgba(${o.d.tint},${strain ? .55 : .28})`; ctx.lineWidth = strain ? 4.5 : 3; ctx.stroke();
      ctx.strokeStyle = `rgba(${o.d.tint},${strain ? .92 : .65})`; ctx.lineWidth = 1.4;
      ctx.setLineDash([7, 5]); ctx.lineDashOffset = -t * (strain ? 68 : 34); ctx.stroke(); ctx.setLineDash([]);
      for (let i = 0; i < 6; i++) {
        const u = (t * (strain ? .75 : .42) + i / 6) % 1, inv = 1 - u;
        const px = inv * inv * ox + 2 * inv * u * mx + u * u * x;
        const py = inv * inv * oy + 2 * inv * u * my + u * u * cy;
        flashPoint(px, py, (strain ? 4 : 2.8) * Math.sin(u * Math.PI), i % 2 ? hi : col);
      }
      // Faceted hexagonal ward shell in the sister's element around this twin.
      ctx.translate(x, cy);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + t * (cold ? -.45 : .45), r = 38 + (strain ? Math.sin(t * 24 + i) * 2 : 0);
        if (i) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fillStyle = `rgba(${o.d.tint},${strain ? .18 : .11})`; ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = strain ? 2.1 : 1.5; ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + t * (cold ? -.45 : .45);
        flashPoint(Math.cos(a) * 38, Math.sin(a) * 38, strain ? 3.5 : 2.3, hi);
      }
      ctx.restore();
    }
    if (q.casting) { // vivid casting sigil around the twin winding up a spell
      const lead = q.lead || m, ck = clamp(1 - Math.max(0, lead.seal.left) / (lead.seal.duration || 1), 0, 1);
      const col = m.type === 'quench' ? '#8ef0ff' : '#ffb84d';
      ctx.save(); ctx.translate(x, cy);
      ctx.beginPath(); ctx.arc(0, 0, 44 - ck * 14, 0, 6.284);
      ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
      lightArc(32, 32, t * 7, 2.4, 2.8, col);
      ctx.restore();
    }
    if (q.phase === 'down' && q.downT <= 1.2 && o && o.seal.phase !== 'down') { // sister pulling her back up
      const k = 1 - q.downT / 1.2;
      ctx.save(); ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo((ox + x) / 2, oy - 48, x, y - 16);
      ctx.strokeStyle = `rgba(${m.d.tint},${.35 + .5 * k})`; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.restore();
    }
    return;
  }
  if (q.rite === 'peal') {
    if (q.phase === 'rings' || q.phase === 'taunt') glow(() => halo(x + 6, y - 20, 16 + 4 * Math.sin(t * 14), '255,214,90', q.phase === 'rings' ? 0.7 : 0.3));
    if (q.phase === 'slip' || q.phase === 'clang') { // green catch pad = stand here!
      const bx = X(q.bellX), r = wpx(PEAL.catch), by = q.phase === 'slip' ? 20 + (GY - 44) * k * k : GY - 11;
      if (q.phase === 'slip') {
        catchMark(bx, GY, r, k);
        // Subtle vertical drop guide from tumbling bell to the catch pad
        ctx.save(); ctx.strokeStyle = 'rgba(255,232,140,.42)'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(bx, by + 10); ctx.lineTo(bx, GY - 4); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
        const tag = 'CATCH!', tw0 = tw(tag) + 12, ty = GY - 60 + Math.round(Math.sin(t * 7) * 2);
        enamel(bx - tw0 / 2, ty - 9, tw0, 12, 4, '#113c2ce6', '#86ffba');
        ptxt(tag, bx, ty, '#c4ffd8', 0.5, null);
      } else { // clang: golden shockwave ring expanding from the dropped bell
        glow(() => halo(bx, GY - 8, 42 + k * 34, '255,214,90', 0.6 * (1 - k)));
        ctx.save(); ctx.strokeStyle = `rgba(255,224,116,${0.9 * (1 - k)})`; ctx.lineWidth = 2.4 * (1 - k) + 0.6;
        ctx.beginPath(); ctx.ellipse(bx, GY - 4, 16 + k * 54, 5 + k * 9, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      // Detailed gleaming brass handbell with turned handle, rim highlight and swinging clapper
      glow(() => halo(bx, by, 26, '255,214,90', 0.56));
      ctx.save(); ctx.translate(bx, by); ctx.rotate(q.phase === 'slip' ? Math.sin(t * 16) * 0.34 : Math.sin(t * 36) * 0.14);
      // Turned dark-wood handle & brass neck collar
      ctx.fillStyle = '#5c3128'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(-2.5, -16, 5, 8, 2); ctx.fill(); ctx.stroke();
      rect(-3.5, -9, 7, 2.5, '#ffd974');
      // Flared brass bell skirt
      ctx.beginPath(); ctx.moveTo(-10, 8); ctx.quadraticCurveTo(-7, 3, -6, -4); ctx.quadraticCurveTo(-5, -8, 0, -8);
      ctx.quadraticCurveTo(5, -8, 6, -4); ctx.quadraticCurveTo(7, 3, 10, 8); ctx.closePath();
      finishShape('#f2b93c', INK, 1.5);
      // Specular inner sheen & sound-bow rim
      ctx.beginPath(); ctx.moveTo(-4, -6); ctx.quadraticCurveTo(-3, 0, -5, 6); ctx.lineTo(-2, 6); ctx.quadraticCurveTo(-1, 0, -1.5, -6); ctx.closePath();
      ctx.fillStyle = '#fff3b8'; ctx.fill();
      pline(-8, 6, 8, 6, '#ffe892', 1.4);
      // Swinging clapper
      const clap = Math.sin(t * 22) * 3.5;
      ctx.beginPath(); ctx.arc(clap, 9.5, 2.5, 0, Math.PI * 2); finishShape('#ffe484', INK, 1.2);
      if (q.phase === 'slip') flashPoint(-5, -4, 3.2, '#ffffff');
      ctx.restore();
    }
  } else if (q.rite === 'diver') {
    if (q.phase === 'haul') {
      const a = t * 14, hx = x + m.face * 18, hy = y - 54, ax = x + Math.cos(a) * 40, ay = y - 86 + Math.sin(a) * 12;
      anchorChain(hx, hy, ax, ay, 0);
      ctx.save(); ctx.strokeStyle = 'rgba(255,212,126,.48)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(x, y - 86, 40, 12, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.translate(ax, ay); anchorShape(a + 1.2); ctx.restore();
      glow(() => halo(ax, ay, 24, '255,198,112', 0.5));
    }
    if (q.phase === 'flood' || q.phase === 'drown') { // dark rising sump flood + sculpted translucent bronze-and-glass Air Bell
      const top = q.phase === 'drown' ? 0 : GY - (GY - 10) * k * k, [ax, ay] = [X(q.air[0]), Y(q.air[1])], r = wpx(DIVER.air), domeH = 66;
      // Layered floodwater clipped outside the dry Air Bell pocket
      ctx.save(); ctx.beginPath(); ctx.rect(0, top, LW, GY - top); ctx.clip();
      ctx.beginPath(); ctx.rect(0, 0, LW, GY);
      ctx.moveTo(ax - r, ay); ctx.ellipse(ax, ay, r, domeH, 0, Math.PI, Math.PI * 2); ctx.closePath();
      const wg = ctx.createLinearGradient(0, top, 0, GY);
      wg.addColorStop(0, 'rgba(42,158,196,.44)'); wg.addColorStop(0.45, 'rgba(18,92,138,.52)'); wg.addColorStop(1, 'rgba(8,36,68,.62)');
      ctx.fillStyle = wg; ctx.fill('evenodd');
      // Subtle underwater bubbles drifting upward outside the pocket
      for (let i = 0; i < 14; i++) {
        const bx = (hash(i * 7 + 3) * LW + Math.sin(t * 2 + i) * 6) % LW, bu = (t * 0.42 + hash(i + 11)) % 1;
        const by = GY - bu * Math.max(10, GY - top);
        if (Math.abs(bx - ax) < r + 4 && by > ay - domeH && by <= ay) continue;
        ctx.strokeStyle = 'rgba(196,250,255,.55)'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.arc(bx, by, 1.8 + (i % 3) * 0.7, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      // Foaming wavy turquoise waterline
      if (top > 1) {
        ctx.save(); ctx.strokeStyle = '#c8fbff'; ctx.lineWidth = 2;
        ctx.beginPath();
        for (let u = 0; u <= LW; u += 8) { const wy = top + Math.sin(t * 6 + u * 0.08) * 2; if (u) ctx.lineTo(u, wy); else ctx.moveTo(u, wy); }
        ctx.stroke();
        ctx.strokeStyle = 'rgba(84,226,238,.55)'; ctx.lineWidth = 4;
        ctx.beginPath();
        for (let u = 0; u <= LW; u += 12) { const wy = top + 3 + Math.sin(t * 6 + u * 0.08) * 2; if (u) ctx.lineTo(u, wy); else ctx.moveTo(u, wy); }
        ctx.stroke(); ctx.restore();
      }
      // Sculpted bronze-and-glass Diving Air Bell sanctuary
      catchMark(ax, ay, r, k);
      ctx.save();
      glow(() => halo(ax, ay - domeH * 0.45, r * 1.15, '124,255,196', 0.24 + 0.06 * Math.sin(t * 5)));
      // Translucent dry glass dome interior
      const dg = ctx.createRadialGradient(ax - r * 0.25, ay - domeH * 0.65, 4, ax, ay - domeH * 0.3, r * 1.1);
      dg.addColorStop(0, 'rgba(232,255,244,.32)'); dg.addColorStop(0.65, 'rgba(128,246,204,.12)'); dg.addColorStop(1, 'rgba(128,246,204,.28)');
      ctx.beginPath(); ctx.ellipse(ax, ay, r, domeH, 0, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = dg; ctx.fill();
      ctx.strokeStyle = '#d4ffe8'; ctx.lineWidth = 2; ctx.stroke();
      // Cast-bronze crown, vertical dive-bell ribs & base skirt rivets
      ctx.strokeStyle = 'rgba(232,184,112,.72)'; ctx.lineWidth = 1.4;
      for (const frac of [-0.48, 0.48]) { ctx.beginPath(); ctx.ellipse(ax, ay, Math.abs(r * frac), domeH, 0, frac < 0 ? Math.PI : Math.PI * 1.5, frac < 0 ? Math.PI * 1.5 : Math.PI * 2); ctx.stroke(); }
      ctx.beginPath(); ctx.roundRect(ax - 12, ay - domeH - 5, 24, 7, 3); finishShape('#c87d3d', INK, 1.4);
      ctx.beginPath(); ctx.arc(ax, ay - domeH - 7, 4, 0, Math.PI * 2); finishShape('#ffd780', INK, 1.3);
      // Shimmering air bubbles rising off the outer glass rim
      for (let i = 0; i < 6; i++) {
        const u = (t * 0.9 + i / 6) % 1, side = i % 2 ? 1 : -1;
        const bx = ax + side * (r * (0.85 - u * 0.35)), by = ay - 6 - u * domeH;
        ctx.strokeStyle = `rgba(220,255,248,${0.8 * (1 - u)})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(bx, by, 2.2 * (1 - u * 0.4), 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      const tag = 'AIR BELL', tw0 = tw(tag) + 12;
      enamel(ax - tw0 / 2, ay - domeH - 22, tw0, 12, 4, '#113c2ce6', '#86ffba');
      ptxt(tag, ax, ay - domeH - 13, '#c8ffde', 0.5, null);
      if (ax < 24 || ax > LW - 24) {
        const left = ax < 24, dir = left ? '← AIR BELL' : 'AIR BELL →', dw = tw(dir) + 14, dx = left ? 10 : LW - dw - 10;
        enamel(dx, 108, dw, 18, 5, '#103b31f0', '#8affbe');
        ptxt(dir, dx + dw / 2, 120, '#c4ffd8', 0.5, null);
      }
    }
  } else if (q.rite === 'wick') {
    glow(() => halo(x + m.face * 27, y - 60, 22, '110,220,255', 0.55 + 0.1 * Math.sin(t * 4)));
    if (q.phase === 'burn') for (const f of q.flames) if (!f.dead) { // three steps: the ring closes as the flame brightens
      const fx = X(f.x), fy = Y(f.y) - 20, step = Math.min(2, Math.floor(k * 3));
      glow(() => halo(fx, fy, 26 + step * 16, '110,220,255', 0.35 + step * 0.18));
      ctx.save(); ctx.strokeStyle = ['#7fe9ff', '#ffe487', '#ff8063'][step]; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.arc(fx, fy, wpx(105), 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(fx, fy, wpx(105) * (1 - k), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      for (let i = 0; i < 3; i++) {
        ctx.save(); ctx.translate(fx-8+i*8,fy-37); ctx.rotate(Math.PI/4);
        rect(-2.5,-2.5,5,5,INK); rect(-1.7,-1.7,3.4,3.4,i<=step?'#fff6bc':'#634c82');
        ctx.restore();
      }
    }
  } else if (q.rite === 'vesper') {
    glow(() => halo(x - 12, y - 38, 26, '255,205,90', q.phase === 'draw' ? 0.5 + 0.4 * k : 0.25)); // the throat bell
    const half = m.hp <= m.d.hp / 2;
    if (q.phase === 'draw' && q.now !== 'ring') { // the waterline pulls back toward her before a wave
      const tall = q.now === 'tall', edge = x - 60 - (1 - k) * (x + 40);
      rect(Math.max(0, edge), GY - (tall ? 5 : 3), LW, tall ? 5 : 3, tall ? 'rgba(255,140,110,.85)' : 'rgba(114,255,244,.8)');
      rect(0, GY + 1, Math.max(0, edge), 2, 'rgba(10,20,50,.5)');
      for(let i=0;i<8;i++) {
        const f=(t*2+i/8)%1;
        rect(edge+f*40,GY-5-Math.sin(f*Math.PI)*(tall?11:5),2,2,tall?'#ffdf9d':'#e1fffb');
      }
      if (tall) for (const [px, py, pw] of G.map.plats) { const cx = X(px + pw / 2); ptxt('▲', cx, Y(py) - 12 + Math.round(Math.sin(t * 8) * 2), '#8dff9a', 0.5, INK, 2); }
    }
    if (q.phase === 'draw' && q.now === 'ring') for (const [px, py, pw] of G.map.plats) { // rings widen at platform height
      const cx = X(px + pw / 2), cy = Y(py) - 22;
      ctx.save(); ctx.strokeStyle = anim(8, 2) ? '#72fff4' : '#ff8063'; ctx.lineWidth = 1.5;
      for (const r of [0.45, 0.75, 1]) { ctx.beginPath(); ctx.ellipse(cx, cy, wpx(pw) * 0.6 * r * (0.5 + k * 0.5), 9 * r, 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore(); ptxt('▼', cx, Y(py) + 22 + Math.round(Math.sin(t * 8) * 2), '#8dff9a', 0.5, INK, 2);
    }
    if (half && q.phase === 'sing' && q.next) { ctx.save(); ctx.globalAlpha = 0.3; blit(q.next === 'ring' ? iconArt('veil') : waveArt(), LW / 2 - (G.t * 300 % 300), GY - (q.next === 'tall' ? 30 : 0)); ctx.restore(); } // echo first: a ghost of the next verse
  } else if (q.rite === 'hoarfang') {
    const half = m.hp <= m.d.hp / 2, line = q.phase === 'line' || q.phase === 'rush';
    if (line && !(half && q.safe != null)) { // the frost line under the tier he will cross
      const ly = Y(q.tier) + 1;
      rect(0, ly, LW, 3, anim(8, 2) ? '#f4feff' : '#64fffe'); glow(() => rect(0, ly - 12, LW, 14, 'rgba(100,255,254,.16)'));
      for (let i = 0; i < LW; i += 26) rect(i + (t * 60 % 26), ly - 5, 2, 5, '#dff6ff');
    }
    if (line && half && q.safe != null) { // whiteout: only Wick's amber flame tells the safe tier
      rect(0, 0, LW, LH, 'rgba(232,246,255,.42)');
      const fx = X(q.flameX), fy = Y(q.safe);
      glow(() => halo(fx, fy - 20, 44, '255,170,70', 0.8));
      blit(bellroot.frame('flame', anim(10, 8), 'amber'), fx, fy);
      ptxt('Safe', fx, fy - 52, '#ffd98a', 0.5);
    }
    if (q.phase === 'glaze') { rect(0, GY - 2, LW, 4, anim(10, 2) ? '#ffffff' : '#9fe6ff'); glow(() => rect(0, GY - 10 - 8 * k, LW, 12 + 8 * k, `rgba(200,240,255,${0.25 + 0.35 * k})`)); }
  } else if (q.rite === 'dragon') dragonCue(m,x,y,k);
}
function drawHuntAltar(h) {
  const x = X(h.spec.altarX), y = GY, t = G.t, pulse = 0.5 + 0.5 * Math.sin(t * 5);
  const ready = huntReadyForRitual(h), open = huntRitualOpen(h);
  const dist = G.p ? Math.abs(G.p.x - h.spec.altarX) : 999;
  shadow(x, y + 1, 22);
  if (ready || open) {
    glow(() => {
      rect(x - 10, y - 120, 20, 114, `rgba(${open ? '186,120,255' : '255,212,96'},${0.16 + 0.1 * pulse})`);
      rect(x - 3, y - 120, 6, 114, `rgba(255,244,186,${0.26 + 0.14 * pulse})`);
      halo(x, y - 34, open ? 38 : 30 + pulse * 8, open ? '194,122,255' : '255,216,102', 0.45 + 0.2 * pulse);
    });
  } else {
    glow(() => halo(x, y - 30, 18, '156,124,224', 0.24 + 0.1 * pulse));
  }
  // Carved stone plinth and steps
  panel(x - 20, y - 7, 40, 7, '#4f4a66', INK, '#8c86aa');
  panel(x - 14, y - 22, 28, 16, '#5f5a78', INK, '#a6a0c4');
  rect(x - 9, y - 18, 18, 8, '#28223d');
  rect(x - 2, y - 18, 4, 8, open ? '#d898ff' : ready ? '#ffe07d' : '#6c5a98');
  panel(x - 17, y - 26, 34, 5, '#767092', INK, '#c8c2e0');
  if (open) { // Swirling boss arena rift above the activated altar
    ctx.save(); ctx.translate(x, y - 48);
    ctx.beginPath(); ctx.ellipse(0, 0, 14 + pulse * 2, 20 + pulse * 2, 0, 0, 6.284);
    ctx.fillStyle = '#241038'; ctx.fill();
    ctx.strokeStyle = '#d898ff'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 8 + pulse, 13 + pulse, t * 1.4, 0, 6.284);
    ctx.strokeStyle = '#ffe58f'; ctx.lineWidth = 1.6; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = t * 2.8 + i * 1.047;
      flashPoint(Math.cos(a) * 14, Math.sin(a) * 19, 3.1, i % 2 ? '#ffe99e' : '#e6b8ff');
    }
    ctx.restore();
  } else { // Floating rune crystal
    const cy = y - 39 + Math.sin(t * 3.5) * 3;
    ctx.save(); ctx.translate(x, cy);
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(7, 0); ctx.lineTo(0, 10); ctx.lineTo(-7, 0); ctx.closePath();
    finishShape(ready ? '#ffe07d' : '#8a74be', ready ? '#fff9d0' : '#cab8f2', 1.4);
    ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(3.5, 0); ctx.lineTo(0, 5); ctx.lineTo(-3.5, 0); ctx.closePath();
    finishShape(ready ? '#ffffff' : '#dfd4ff');
    ctx.restore();
    if (ready) for (let i = 0; i < 4; i++) {
      const a = t * 2.6 + i * 1.571;
      flashPoint(x + Math.cos(a) * 14, cy + Math.sin(a) * 9, 2.8, i % 2 ? '#ffe888' : '#e4b4ff');
    }
  }
  if (open && dist < 80) hint(x, y - 74);
  else if (ready && dist < 80) hint(x, y - 60);
  else if (!ready && !open && dist < 70) hint(x, y - 54, true);
}
function drawIntermissionTethers(m) {
  const adds = G.mons.filter(o => o.bossAdd && !o.dead && o.owner === m);
  if (!adds.length) return;
  const x = X(m.x), y = Y(m.y) - wpx(m.d.h) * 0.5, t = G.t;
  ctx.save();
  for (const [i, a] of adds.entries()) {
    const ax = X(a.x), ay = Y(a.y) - wpx(a.d.h) * 0.5;
    const mx = (ax + x) / 2, my = Math.min(ay, y) - 24 - (i % 2) * 14;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, x, y);
    ctx.strokeStyle = 'rgba(202,126,255,0.42)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = '#f0d4ff'; ctx.lineWidth = 1.4;
    ctx.setLineDash([6, 4]); ctx.lineDashOffset = -t * 48; ctx.stroke(); ctx.setLineDash([]);
    const u = (t * 0.72 + i * 0.31) % 1, inv = 1 - u;
    const px = inv * inv * ax + 2 * inv * u * mx + u * u * x;
    const py = inv * inv * ay + 2 * inv * u * my + u * u * y;
    flashPoint(px, py, 3.8 * Math.sin(u * Math.PI) + 1, i % 2 ? '#ffe99e' : '#e6b8ff');
  }
  ctx.restore();
}
function drawIntermissionDome(m) {
  const inter = m.intermission || m.seal?.lead?.intermission;
  if (!inter) return;
  const x = X(m.x), cy = Y(m.y) - wpx(m.d.h) * 0.5;
  const r = Math.max(wpx(m.d.w), wpx(m.d.h)) * 0.62 + 12, t = G.t, pulse = 0.5 + 0.5 * Math.sin(t * 7);
  glow(() => halo(x, cy, r * 1.25, '198,120,255', 0.28 + 0.14 * pulse));
  ctx.save(); ctx.translate(x, cy);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + t * 0.65, rad = r + Math.sin(t * 10 + i) * 1.4;
    if (i) ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); else ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(182,110,255,0.16)'; ctx.fill();
  ctx.strokeStyle = '#e2b0ff'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 - t * 0.45, rad = r * 0.78;
    if (i) ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); else ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.strokeStyle = 'rgba(255,232,148,0.65)'; ctx.lineWidth = 1.2; ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + t * 0.65;
    flashPoint(Math.cos(a) * r, Math.sin(a) * r, 2.8 + pulse * 1.2, i % 2 ? '#ffe99e' : '#f2d4ff');
  }
  ctx.restore();
}
function drawSeal(m) {
  if (m.intermission || m.seal?.lead?.intermission) {
    if (m.intermission) drawIntermissionTethers(m);
    return;
  }
  if (m.sign) return drawSign(m); // the rite waits while a signature runs
  if (m.staggerT > 0) return; // no ward and no threat to show
  if (m.seal.rite) return drawRite(m);
  const q = m.seal;
  if (q.phase === 'open') {
    glow(() => halo(X(m.x), GY - 32, 78, '108,255,176', 0.36));
    return;
  }
  if (q.phase === 'quake') {
    const danger = q.left < 0.56, col = danger ? '#ff765b' : '#c0abff', spike = danger ? '#ff8e73' : '#d1c1ff';
    const h = 3 + (1 - q.left / q.duration) * 8;
    rect(0, GY, LW, 3, col);
    for (let i = 0; i < LW; i += 24) rect(i, GY - h, 2, h, spike);
    for (const [px, py, pw] of G.map.plats) { // the quake shakes every ledge too
      const lx = X(px), ly = Y(py), lw = wpx(pw);
      rect(lx, ly, lw, 2.5, col);
      for (let dx = 6; dx < lw - 4; dx += 22) rect(lx + dx, ly - h * .75, 2, h * .75, spike);
    }
  } else {
    const x = X(q.x), locked = q.phase === 'lure' ? onSeal(G.p,q) : q.locked;
    const col = locked ? '#81ffbc' : '#ffd465';
    const rgb = locked ? '82,255,161' : '255,180,61';
    glow(() => halo(x, GY - 12, 65, rgb, 0.48));
    ctx.save(); ctx.lineWidth = 1.5; ctx.strokeStyle = col;
    for (const r of [30, 36]) {
      ctx.beginPath(); ctx.ellipse(x, GY - 2, r, r / 4, 0, 0, 2 * Math.PI); ctx.stroke();
    }
    for (let i=0; i<14; i++) {
      const k = (G.t * 0.8 + hash(i)) % 1;
      rect(x - 33 + hash(i+14)*66, GY - 5 - k*34, 1.5, 3, col);
    }
    ctx.restore();
    ptxt('◆', x, GY - 80 + Math.sin(G.t * 5) * 3, col, 0.5, INK, 2);
    if (q.phase !== 'lure') {
      const tx = X(q.target);
      rect(tx - 74, GY + 9, 148, 2, '#ff827b');
      for (const dx of [-74,74]) rect(tx + dx, GY - 22, 1, 32, '#ff827b');
    }
  }
  if (m.seal?.pylonWard) { // Resonance Pylon energy links feeding the Crystal Golem
    for (const py of G.mons) if (py.type === 'pylon' && !py.dead && py.owner === m) {
      const px = X(py.x), pyy = Y(py.y) - 38, gx = X(m.x), gy = Y(m.y) - 42;
      ctx.save(); ctx.strokeStyle = 'rgba(127,232,255,.55)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(px, pyy); ctx.quadraticCurveTo((px + gx) / 2, Math.min(pyy, gy) - 24, gx, gy); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
    }
  }
  ctx.save(); ctx.strokeStyle = '#c4baff'; ctx.lineWidth = 1.5;
  ctx.fillStyle = 'rgba(125,103,255,.17)';
  if (!m.seal?.alwaysDamageable || m.seal?.pylonWard) { ctx.beginPath(); ctx.arc(X(m.x), Y(m.y)-34, 52, 0, Math.PI*2); ctx.fill(); ctx.stroke(); } ctx.restore();
}
function cue(q) {
  if (!q) return 'Jump over the charge. Watch for lightning.';
  if (q.rite) return q.cue || '';
  if (q.phase === 'open') { const mark = G.haz.find(h => h.k === 'bolt' && h.t > 0); return mark ? mark.art === 'shard' ? 'Shield down! Shards fall: keep moving' : 'Shield down! Step away from lightning' : 'Shield down! Attack now'; }
  if (q.phase === 'quake') {
    if (q.left <= 0.52) return 'Hold ↑ to jump now!';
    return q.pylonWard ? 'Break Resonance Pylons on ledges, or jump the quake!' : q.double ? 'Double quake! Prepare to jump twice' : 'Quake! Be in the air when it lands';
  }
  if (q.phase === 'lure') {
    if (G.haz.some(h => h.k === 'orb' && !h.deflected)) return 'Hit the Thunder Orb with a heavy strike (3rd hit or X)!';
    if (onSeal(G.p,q)) return 'Stay here until the mark locks';
    return (G.p.x < q.x ? 'Move right' : 'Move left') + ' to the golden seal';
  }
  if (q.phase === 'charge' || q.left < 0.2) return 'Hold ↑ to jump now!';
  return q.locked ? 'Locked! Wait for the jump cue' : 'Missed! Dodge the impact';
}
const bossCue = m => {
  const inter = m?.intermission || m?.seal?.lead?.intermission;
  if (inter) {
    const owner = m.intermission ? m : m.seal.lead;
    const left = G.mons.filter(o => o.bossAdd && !o.dead && o.owner === owner).length;
    return { rite: 'intermission', phase: 'ward', cue: `Phase ${inter.phase} Barrier! Defeat ${left} ${left === 1 ? 'add' : 'adds'}`, left: Math.max(0, inter.maxT - inter.t), duration: inter.maxT };
  }
  return m.staggerT > 0 ? { rite: 'stagger', phase: 'open', cue: 'Staggered! Spend everything now', left: m.staggerT, duration: POISE.time } : m.sign || m.seal;
};
function drawBossCue(q, cx = LW / 2) {
  const text = cue(q), w = Math.max(206, tw(text)+24);
  if (!text) return;
  const accent = q.phase === 'open' ? '#96ffbf' : text.startsWith('Hold') || /^(Tall|Glass|Blue|Whiteout)/.test(text) ? '#ff9374' : '#ffd579';
  panel(cx - w / 2, 32, w, 24, '#272648', INK, '#786c9f');
  ptxt(text, cx, 45, accent, 0.5);
  rect(cx - w / 2 + 5, 49, (w - 10) * Math.max(0, q.left / q.duration), 2, accent);
}
function drawTwinBars(bosses, cx) { // paired Foundry Twin boss bars with ward-link clasp and live state badges
  const w = 122, gap = 22, t = G.t, pulse = 0.5 + 0.5 * Math.sin(t * 7);
  const anyOpen = bosses.some(b => b.seal?.phase === 'open');
  const anyDown = bosses.some(b => b.seal?.phase === 'down');
  // Center ward-link clasp between Scald (left) and Quench (right)
  enamel(cx - 10, 9, 20, 18, 5, anyOpen ? '#123e34' : '#1b1830', anyOpen ? '#86ffbf' : anyDown ? '#ffd23f' : '#e0b484');
  ctx.save(); ctx.translate(cx, 18);
  if (anyOpen) {
    glow(() => halo(0, 0, 18 + pulse * 6, '108,255,176', 0.52));
    pline(-5, -5, -1, 0, '#ff9848', 1.6); pline(5, 5, 1, 0, '#7ae4ff', 1.6);
    flashPoint(0, 0, 5.5 + pulse * 1.5, '#caffdf');
  } else {
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(0, -5.5); ctx.lineTo(0, 5.5); ctx.closePath();
    ctx.fillStyle = bosses[0].seal?.phase === 'down' ? '#584440' : '#ff8c3e'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(0, -5.5); ctx.lineTo(0, 5.5); ctx.closePath();
    ctx.fillStyle = bosses[1].seal?.phase === 'down' ? '#3d5066' : '#6ec8ff'; ctx.fill();
    ctx.strokeStyle = '#fff3d4'; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(0, -5.5); ctx.lineTo(6, 0); ctx.lineTo(0, 5.5); ctx.lineTo(-6, 0); ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
  bosses.forEach((b, i) => {
    const right = i === 1, q = b.seal || {}, bx = right ? cx + gap / 2 : cx - gap / 2 - w;
    const cold = b.type === 'quench', open = q.phase === 'open', down = q.phase === 'down', cast = !!q.casting;
    const tag = down ? `DOWN ${Math.ceil(q.downT)}s` : open ? 'OPEN!' : cast ? 'BREAK!' : 'WARD';
    const tagCol = down ? '#ffd23f' : open ? '#8dffbe' : cast ? '#ffe27a' : cold ? '#ffaa64' : '#8ae4ff';
    const rim = open ? '#86ffbf' : cast ? '#ffd872' : down ? '#c99c4a' : cold ? '#72c6f4' : '#e88b4c';
    const fillCol = down ? '#c99a32' : cold ? '#4daef0' : '#e56f2a';
    const ratio = down ? clamp(1 - q.downT / (TWINS.revive || 12), 0, 1) : clamp(b.hp / b.d.hp, 0, 1);
    const val = down ? `RISING ${Math.ceil(q.downT)}s` : `${Math.max(0, Math.ceil(b.hp))}/${b.d.hp}`;
    if (open) glow(() => halo(bx + w / 2, 18, 56, '108,255,176', 0.24 + pulse * 0.14));
    enamel(bx - 1, 4, w + 2, 26, 5, open ? '#11332cd9' : '#181830e6', rim);
    if (!right) {
      ptxt(b.d.name.toUpperCase(), bx + 5, 13, '#fff6df', 0, null);
      ptxt(tag, bx + w - 5, 13, tagCol, 1, null);
    } else {
      ptxt(tag, bx + 5, 13, tagCol, 0, null);
      ptxt(b.d.name.toUpperCase(), bx + w - 5, 13, '#fff6df', 1, null);
    }
    const fw = Math.round((w - 8) * ratio);
    rect(bx + 4, 16, w - 8, 11, '#0f1226');
    if (fw > 0) {
      const fx = right ? bx + 4 : bx + w - 4 - fw; // deplete symmetrically toward the center clasp
      rect(fx, 16, fw, 11, fillCol);
      rect(fx, 16, fw, 1.5, lt(fillCol, 0.42));
      rect(fx, 25.5, fw, 1.5, dk(fillCol, 0.3));
    }
    ptxt(val, bx + w / 2, 24.5, '#fffdf0', 0.5, '#20152c');
  });
}
function drawTwin(m, x, y) { // her light, her name and live state: open, casting, warded or kneeling countdown
  const q = m.seal, down = q.phase === 'down', low = down && q.downT > 1.2, open = q.phase === 'open', casting = !!q.casting;
  glow(() => halo(x, y - 28, casting ? 46 + 6 * Math.sin(G.t * 12) : open ? 40 : 30, open ? '108,255,176' : m.d.tint, down ? 0.1 : casting ? 0.72 : open ? 0.52 : 0.36));
  const tag = down ? `${m.d.name} · ${Math.ceil(q.downT)}s` : open ? `${m.d.name} · OPEN!` : casting ? `${m.d.name} · BREAK!` : m.d.name;
  const col = down ? '#ffd23f' : open ? '#8dffb2' : casting ? '#ffe388' : '#ffffff';
  const ny = y - (low ? 46 : 78), w = tw(tag) + 10;
  enamel(x - w / 2, ny - 9, w, 12, 4, down ? '#2a2038dd' : open ? '#113c32e6' : casting ? '#4a2420e6' : '#181c36cc', col);
  ptxt(tag, x, ny, col, 0.5, null);
}
function drawMon(m) {
  const d = m.d, x = X(m.x), y = Y(m.y), top = y - wpx(d.h) - (d.boss ? 0 : 5);
  if (m.seal?.rite === 'twins') drawTwin(m, x, y);
  if (m.type === 'kraken') wreckArt.arms(x,y);
  if (d.champ) champMark(m,x,y);
  drawCreature(m,x,y);
  if (d.prop || m.lurk) return;
  foeElement(m,x,y);
  monCombat(m,x,y,top);
  if (m.markUntil > G.t) {
    const mx = x, my = y - wpx(d.h) * 0.56, pulse = 1 + 0.12 * Math.sin(G.t * 11);
    const rr = (d.boss ? 20 : d.elite ? 16 : 13) * pulse;
    ctx.save(); ctx.translate(mx, my);
    glow(() => halo(0, 0, rr * 1.35, '255,95,215', 0.34));
    ctx.rotate(G.t * 2.6);
    ctx.strokeStyle = 'rgba(255,155,245,.88)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, rr * 0.72, 0.3, Math.PI * 1.45); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(rr, -3); ctx.lineTo(rr - 4.5, 0); ctx.lineTo(rr, 3); ctx.lineTo(rr + 2, 0); ctx.closePath();
      finishShape('#ffe4ff', '#7b1f8c', 1);
    }
    ctx.restore();
  }
  if (m.poisonStacks > 0) {
    const cy = y - wpx(d.h) * 0.55;
    for (let i = 0; i < m.poisonStacks; i++) {
      const u = (G.t * 1.5 + i / 3) % 1, bx = x + Math.sin(G.t * 3.6 + i * 2.1) * (wpx(d.w) * 0.34), by = cy + 6 - u * 22;
      ctx.beginPath(); ctx.arc(bx, by, 2.2 * (1 - u * 0.4), 0, 6.284);
      finishShape('#94ff5c', '#26591a', 0.9);
    }
    for (let i = 0; i < m.poisonStacks; i++) {
      const px = x - (m.poisonStacks - 1) * 3 + i * 6, py = top - 2;
      ctx.beginPath(); ctx.arc(px, py, 2, 0, 6.284);
      finishShape('#7ef248', '#204819', 0.8);
    }
  }
  if (m.holyMark > 0) {
    const hy = top - 8 + Math.sin(G.t * 6) * 1.5;
    glow(() => halo(x, hy, 12, '255,232,122', 0.45));
    ctx.save(); ctx.translate(x, hy); ctx.rotate(G.t * 2.2);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(0, -1.6); ctx.lineTo(6.5, 0); ctx.lineTo(0, 1.6);
      finishShape('#fff8c4', '#c98a1c', 0.8);
    }
    ctx.restore();
  }
  if (m.ice > 0) drawIceShell(x,y,wpx(d.w),wpx(d.h),Math.min(1,m.ice*5));
  if (m.plan?.warn > 0 || m.cast > 0 || m.mendT > 0) drawWarning(m,x,y,top);
  if (m.mendT > 0) gatherSalve(x,y-wpx(d.h)/2,1-m.mendT/d.mend.time);
  if (m.stun > 0 && m.ice <= 0) drawDizzy(x,top+1);
  if ((m.hp < d.hp || d.elite || d.champ) && !d.boss) {
    const bw = d.elite || d.champ ? 40 : 26, w = Math.max(1, Math.round(bw * m.hp / d.hp)), bx = x - (bw >> 1);
    panel(bx - 1, top - 10, bw + 2, 5, '#4a2030'); rect(bx, top - 9, w, 3, '#ff5d6c'); rect(bx, top - 9, w, 1, '#ffb3ba');
    const tag = d.elite ? `★ ${d.name}` : `Lv${d.lvl} ${d.name}`, sign = isElement(d.el) ? 5 : 0;
    ptxt(tag, x + sign, top - 13, d.elite ? '#ffd23f' : d.champ ? CHAMPS[d.champ].color : '#ffffff', 0.5);
    if (sign) signBadge(d.el, x - tw(tag) / 2 - 2, top - 16.5, 4.6);
  }
}
const weaponTint = p => p.compWcol || gearMeta(p.eq.weapon)?.pal?.[0] || '';
const heroOf = (p, st, f, upper = false) => hero(p.cls, st, f, p.eq.weapon?.t || 0, p.path || p.adv, visibleArmor(p), upper, weaponTint(p), p.skin || '');
// Living wings (heroes.js) play behind the hero in every pose, and give light.
const liveLook = p => RELICS[p.look?.wings]?.live && marketPiece(p.look.wings, 'wings').look;
// One frame can take 35 ms to paint, so the first one stands still until the worker sends the others.
const liveSprite = (look, f) => actors.liveWings(look, painter?.wings(look) && !SPR.has(`live/${look}/${f}`) ? 0 : f);
function drawLiveWings(p) {
  const s = liveSprite(liveLook(p), anim(14, actors.LIVE_F)), y = p.dash > 0 && p.path === 'lord' ? -21 : 0;
  ctx.save(); if (p.look.wings === 'triton') ctx.globalAlpha *= 0.86; blit(s, 0, y, p.face < 0); ctx.restore();
  glow(() => { ctx.globalAlpha *= 0.2 + 0.1 * Math.sin(G.t * 9); blit(s, 0, y, p.face < 0); });
}
function drawPose(p) {
  const show = s => blit(s, 0, 0, p.face < 0);
  if (p.rope) { show(heroOf(p, 'climb', Math.floor(p.y / 12) & 1)); if (liveLook(p)) drawLiveWings(p); return; }
  if (liveLook(p)) drawLiveWings(p);
  if (p.plunge != null) return show(heroOf(p, 'third', Math.min(3, Math.floor((p.y - p.plunge) / 26)))); // the weapon comes down with the hero
  if (p.evadeT > 0) return show(heroOf(p, 'evade', Math.min(3, Math.floor((1 - p.evadeT/EVADE.time)*4))));
  if (p.leapT > 0) {
    const k = clamp(1 - p.leapT / PARTY.leap, 0, 1);
    return show(heroOf(p, k > .18 && k < .82 ? 'evade' : 'jump', k < .5 ? 1 : 2));
  }
  if (p.dash > 0 && p.path === 'lord') {
    const frame = anim(18, 8);
    show(actors.spiritDeer(1 + frame));
    return blit(heroOf(p, 'ride', frame), -3 * p.face, -21 + Math.round(Math.sin(G.t * 28)), p.face < 0);
  }
  if (p.dash > 0) return show(heroOf(p, 'signature', Math.min(SWING_F-1, Math.floor((1-p.dash/CHARGE_TIME)*SWING_F))));
  const move = !p.ground ? 'jump' : Math.abs(p.vx) > 10 ? 'run' : 'stance';
  const frame = move === 'jump' ? (p.vy < -320 ? 0 : p.vy < -65 ? 1 : p.vy < 190 ? 2 : 3)
    : move === 'run' ? Math.floor(p.stride / 11) % RUN_F : 0;
  if (p.brace) return show(heroOf(p, move === 'run' ? 'march' : 'shield',
    move === 'run' ? Math.floor(p.stride / 6) % IDLE_F : anim(6, IDLE_F)));
  if (p.gather) return show(heroOf(p, 'gather', Math.floor(p.gatherT * 8) % IDLE_F));
  if (p.swing > 0) {
    const swing = Math.min(SWING_F - 1, Math.floor((1 - p.swing / p.swingDuration) * SWING_F));
    const planted = move === 'stance';
    show(actors.footwork(p.cls, planted ? 'strike' : move, planted ? swing : frame, p.eq.weapon?.t || 0, p.path || p.adv, visibleArmor(p), weaponTint(p), p.skin || ''));
    return show(heroOf(p, p.motion, swing, true));
  }
  if (p.hurtT > 0.75) return show(heroOf(p, 'hurt', 0));
  if (p.cls === 'ranger' && p.hop === 1 && p.vy < -190) return show(heroOf(p, 'skyhop', 0));
  if (move !== 'stance') return show(heroOf(p, move, frame));
  const blink = (G.t * 0.9) % 3.4 < 0.14;
  show(heroOf(p, blink ? 'blink' : 'idle', blink ? 0 : anim(6, IDLE_F)));
}
function drawLookLight(p) {
  const wing = MARKET.find(o => o.id === p.look.wings), it = wing || MARKET.find(o => o.id === p.look.tail);
  if (!it) return;
  const grand = wing && RELICS[it.id] ? 1.3 : 1, [sx, sy] = wing || it.spark[0] < 0 ? it.spark.map(v => v * grand) : [-27, -14], tail = sx < 0;
  const color = hexRGB(it.color).join();
  const mounted = p.dash > 0 && p.path === 'lord';
  ctx.save();
  if (mounted) ctx.translate(-3*p.face, -21 + Math.round(Math.sin(G.t * 28)));
  ctx.scale(p.face, 1);
  glow(() => {
    for (const side of [-1,1]) {
      const t = (G.t * 0.83 + side * 0.22 + 1) % 1;
      const k = Math.sin(Math.PI*t) ** 4;
      const x = tail ? sx + side*5 : side * sx;
      const y = tail ? sy + side*9 : sy;
      halo(x,y,11 + k * 5,color,0.12 + k * 0.32);
      rect(x-4*k,y-0.5,8*k,1,'#ffeaca'); rect(x-0.5,y-5*k,1,10*k,'#fff9e3');
      rect(x-side*7,y - 4 - t*11,1+k,1+k,'rgba(' + color + ',' + k + ')');
    }
  });
  ctx.restore();
}
function drawAlly(a, i, allies) {
  const x = X(a.x), y = Y(a.y);
  if (a.leapT > 0 && a.from) { // a translucent sky-teal vault ribbon traces the companion's leap
    const k = clamp(1 - a.leapT / PARTY.leap, 0, 1), fx = X(a.from[0]), fy = Y(a.from[1]) - 18;
    const mx = (fx + x) / 2, my = (fy + y - 18) / 2 - 26;
    ctx.save(); ctx.globalAlpha = .72 * (1 - k * .5);
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(mx, my, x, y - 18);
    ctx.strokeStyle = '#3cb7db'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = '#d4ffff'; ctx.lineWidth = 1.6; ctx.stroke();
    flashPoint(x - a.face * 6, y - 16, 4.5 * (1 - k * .4), '#c8ffff');
    ctx.restore();
  }
  ctx.save(); // cool ground marker distinguishes companions from the player's golden ring
  ctx.fillStyle = 'rgba(90,210,240,.22)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 11, 2.8, 0, 0, 6.2832); ctx.fill();
  ctx.restore();
  drawHero(a);
  const spec = COMPANIONS[a.compId];
  nameplate(a.name || CLASSES[a.cls].name, x, y, spec?.color || (a.cls === 'knight' ? '#ffbe5c' : a.cls === 'ranger' ? '#6ff2c4' : '#c89eff'));
}
function drawHero(p) {
  const x = X(p.x), y = Y(p.y), floor = p.ground ? y : Y(floorAt(p.x, p.y));
  const lead = p === G.p && runOf()?.allies;
  ctx.save();
  if (!p.rope) {
    const height = clamp((floor - y) / 100, 0, 1);
    ctx.globalAlpha = 1 - height * 0.72;
    shadow(x, floor + 1, 10 - height * 5);
  }
  if (lead) { // warm gold ring under the player so they stay unmistakable among companions
    ctx.save(); ctx.translate(x, y);
    glow(() => halo(0, -1, 18, '255,212,92', .32));
    ctx.strokeStyle = '#ffdf70'; ctx.lineWidth = 1.35;
    ctx.beginPath(); ctx.ellipse(0, 1, 13, 3.2, 0, 0, 6.2832); ctx.stroke();
    ctx.restore();
  }
  // Keep the silhouette readable during invulnerability. Compress around the soles on landing.
  ctx.globalAlpha = p.hurtT > 0 && p.hurtT < 0.8 ? 0.72 + 0.26 * Math.cos(p.hurtT * 45) : 1;
  ctx.translate(x, y);
  if (p.ground && p.landing > 0) {
    const squash = Math.sin(Math.PI * p.landing / 0.12) * 0.075;
    ctx.scale(1 + squash * 0.6, 1 - squash);
  } else if (!p.ground && !p.rope && p.vy < -140) {
    const stretch = clamp(-p.vy / 650, 0, 1) * 0.065;
    ctx.scale(1 - stretch * 0.55, 1 + stretch);
  }
  if (mastery(p) && !p.look?.wings) {
    glow(() => halo(0, -22, 44, '255,202,83', 0.23));
    for (let i = 0; i < 5; i++) {
      const t = (G.t * 0.58 + i / 5) % 1;
      rect(Math.sin(G.t * 2 + i * 4) * 23, -t * 54, 1.5, 2, '#fff4a2');
    }
  }
  if (p.guardT > 0 || p.dash > 0) drawPathAura(p);
  rarityAura(p);
  starMantle(p);
  setMantle(p);
  if (p.surgeT > 0) surgeAura(p);
  if (p === G.p) heroCombat(p);
  drawPose(p);
  weaponElement(p);
  if (p === G.p) heroGuard(p);
  if ((p.look?.wings || p.look?.tail) && !p.rope && !liveLook(p)) drawLookLight(p);
  if (p.guardT > 0) {
    ctx.beginPath(); ctx.ellipse(0, -26, 28, 33, 0, 0, Math.PI * 2);
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#ffe492'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,226,118,.12)'; ctx.fill();
    for (let i = 0; i < p.guardHits; i++) ptxt('◆', i * 9 - (p.guardHits - 1) * 4.5, -57, '#ffdf71', 0.5);
  }
  if (p.deflectT > 0 && p.brace) shieldGlint(p);
  if (p.gather) gatherLight(p.gatherT / GATHER.time);
  if (lead) { // subtle golden marker over the player's own hero in party runs
    const bob = Math.sin(G.t * 5) * 1.5;
    ctx.beginPath(); ctx.moveTo(-4, -63 + bob); ctx.lineTo(4, -63 + bob); ctx.lineTo(0, -57 + bob);
    finishShape('#ffe47a', INK, 1.3);
  }
  ctx.restore();
}

// ---------- effects ----------
function zap(pts, seed, c1, c2) { // jagged lightning through the points
  const path = [pts[0]];
  for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 16)); for (let j = 1; j <= n; j++) { const k = j < n ? 1 : 0; path.push([ax + (bx - ax) * j / n + (hash(seed + i * 13 + j) - 0.5) * 18 * k, ay + (by - ay) * j / n + (hash(seed + i * 7 + j * 3) - 0.5) * 18 * k]); } }
  for (const [col, w] of [[c1, 5], [c2, 3], ['#ffffff', 1]]) for (let i = 1; i < path.length; i++) pline(path[i - 1][0], path[i - 1][1], path[i][0], path[i][1], col, w);
}
// The attack trails follow a rotating tip. Two nested ribbons taper to a point.
function lightArc(rx, ry, tip, arc, width, color) {
  for (const core of [false, true]) {
    ctx.beginPath();
    for (const side of [1,-1]) for (let i = 0; i <= 22; i++) {
      const u = side > 0 ? i/22 : 1-i/22, a = tip - u * arc;
      const w = side * width * (core ? .4 : 1) * Math.sin(Math.PI * Math.sqrt(u));
      const x = Math.cos(a)*(rx+w), y = Math.sin(a)*(ry+w);
      if (!i && side > 0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.closePath(); ctx.fillStyle = core ? '#ffffec' : color; ctx.fill();
  }
}
function flashPoint(x, y, r, color = '#fff9ca') {
  ctx.beginPath();
  for(let i=0;i<8;i++) {
    const a = i*Math.PI/4, d = i%2 ? r*.24 : r;
    ctx.lineTo(x+Math.cos(a)*d, y+Math.sin(a)*d);
  }
  ctx.closePath(); ctx.fillStyle=color; ctx.fill();
}
function drawTechnique(o, x, y, f) {
  const fade = 1 - f*f, expand = ease(f), tau = 2*Math.PI;
  ctx.save(); ctx.translate(x,y); ctx.scale(o.face || 1,1); ctx.globalAlpha = fade;
  if (o.k === 'slip') {
    const hue = o.riptide ? '#5adde2' : { knight:'#ffd168', ranger:'#77ffe3', mage:'#d2acff' }[o.cls];
    const length = clamp((X(G.p.x) - x) * o.face, 0, wpx(EVADE.distance));
    const rise = Y(G.p.y) - y;
    for(let i=0;i<8;i++) {
      const h = -22 - i * 4.7, end = length - 6 - hash(i+2)*13;
      const start = Math.max(0, end - (22 + hash(i)*45) * Math.sin(Math.PI*f));
      if (end <= start) continue;
      const tail = h + rise * start/length;
      ctx.beginPath(); ctx.moveTo(start,tail+4); ctx.lineTo(end,h+rise-1.6); ctx.lineTo(end-3,h+rise+1.9);
      ctx.fillStyle=i%2 ? hue : '#f1ffff'; ctx.fill();
      if (!(i%3)) flashPoint(start,tail+3,3.8,hue);
    }
    ctx.translate(0,-21); lightArc(8+expand*5,17+expand*12,Math.PI*1.55,Math.PI,o.riptide?3.4:2.2,hue);
    if (o.riptide) {
      glow(()=>halo(length*.5,rise*.5,28,'90,221,226',.52*(1-f)));
      lightArc(14+expand*12,21+expand*10,Math.PI*1.35,Math.PI*1.2,2.4,'#c9ffff');
    }
  } else if (o.k === 'link') {
    for(let i=0;i<10;i++) {
      const a=i*tau/10, r=16+expand*35;
      flashPoint(r*Math.cos(a),r*Math.sin(a),i%2?3:5,'#ffe889');
    }
  } else if (o.k === 'sunwheel') {
    const r=wpx(o.radius)*(.82+expand*.18);
    ctx.rotate(-.19);
    for(let i=0;i<2;i++) {
      const a = f*tau*1.35+i*Math.PI;
      lightArc(r,r*.35,a,Math.PI*1.17,9*fade+1,'#ff8644');
      lightArc(r*.79,r*.28,a-.2,2.6,3,'#ffc240');
      flashPoint(r*Math.cos(a),r*.35*Math.sin(a),8);
      glow(()=>halo(r*Math.cos(a),r*.35*Math.sin(a),19,'255,167,35',.8));
    }
    for(let i=0;i<15;i++) {
      const a=i*tau/15+.4*f;
      flashPoint((r+8)*Math.cos(a),(r*.42+3)*Math.sin(a),2+hash(i)*3,'#ffe49a');
    }
  } else if (o.k === 'frostseal') {
    const r = wpx(o.radius);
    ctx.save(); ctx.translate(0,18); ctx.scale(1,.31); ctx.rotate(f);
    for(const k of [.79,1]) {
      ctx.beginPath(); ctx.arc(0,0,r*k,0,tau);
      ctx.lineWidth=3; ctx.strokeStyle='#aaffff'; ctx.stroke();
    }
    for(let i=0;i<12;i++) {
      ctx.rotate(tau/12);
      flashPoint(r*.9,0,i%2?4:8,'#ffffff');
    }
    ctx.restore();
    for(let i=-3;i<=3;i++) {
      const h=(1-Math.abs(i)*.17)*96*ease(clamp(f*5-Math.abs(i)*.28,0,1));
      const w=12-Math.abs(i)*1.3;
      ctx.save(); ctx.translate(i*r*.26,20+Math.sin(i*3.4)*6); ctx.rotate(i*.081);
      ctx.beginPath(); ctx.moveTo(-w,0); ctx.lineTo(-w,-h*.62); ctx.lineTo(0,-h);
      ctx.lineTo(w,-h*.58); ctx.lineTo(w*.63,0); ctx.closePath();
      ctx.fillStyle='#4487ede0'; ctx.fill(); ctx.lineWidth=1.4; ctx.strokeStyle='#e8ffff'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0,-h); ctx.lineTo(-w,-h*.62); ctx.lineTo(1,-2);
      ctx.lineTo(w*.85,-h*.57); ctx.closePath(); ctx.fillStyle='#8ef8ff'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(0,-h); ctx.lineTo(-w,-h*.62); ctx.lineTo(0,-h*.45);
      ctx.fillStyle='#f8ffff'; ctx.fill();
      flashPoint(0,-h,3+hash(i)*3,'#e3ffff');
      ctx.restore();
    }
  } else if (o.k === 'crosswind' || o.k === 'loose') {
    for (const side of o.k==='crosswind' ? [-1,1] : [1]) {
      ctx.save(); ctx.scale(side,1);
      for(const s of [-1,1]) {
        ctx.save(); ctx.scale(1,s);
        lightArc(16+24*expand,9+23*expand,.2+expand*2,1.8,2.8,'#53ebb8');
        ctx.restore();
      }
      flashPoint(18+24*f,0,6);
      ctx.restore();
    }
  } else if (o.k === 'sigil') {
    ctx.rotate((o.reverse?-1:1)*f*1.5);
    const r=12+12*expand;
    for(let i=0;i<6;i++) {
      ctx.rotate(tau/6); lightArc(r,r,.68,.95,1.9,'#a372ff');
      flashPoint(0,-r,3,'#eaadff');
    }
  } else if (o.k === 'talons' || o.k === 'thrust') {
    const claw=o.k==='talons', reach=wpx(o.reach);
    ctx.translate(reach*.67,0); ctx.scale(1,o.reverse?-1:1); ctx.rotate(claw?-.48:-.1);
    for(let i=-1;i<=1;i++) {
      ctx.save(); ctx.translate(0,i*7);
      lightArc(reach*.56,claw?24:8,1.8*expand,2.6,claw?3:2,claw?'#ff68e6':'#ffae37');
      ctx.restore();
    }
    flashPoint(reach*.36,0,6);
  } else drawClassEffect(o,f);
  ctx.restore();
}
const backEffects = new Set(['die','thaw','afterimage','slip','frostseal','pact','shadowstep','sunburst','slam','skyhop','emberCrater','brambleVine','steamWall']);
const behindHero = o => backEffects.has(o.k) || (o.k === 'fang' && o.step);
function drawFx(o) {
  const f = 1 - o.t / o.t0, p = G.p, x = X(o.x), y = Y(o.y), fr = n => Math.min(n - 1, Math.floor(f * n));
  if (COMBATFX[o.k]) { ctx.save(); COMBATFX[o.k](o, x, y, f, p); ctx.restore(); return; }
  if (o.k === 'afterimage' && p) {
    ctx.save(); ctx.globalAlpha = .28 * (1-f);
    if (o.riptide) glow(() => halo(x, y - 22, 22, '90,221,226', .38 * (1 - f)));
    blit(heroOf(p,'evade',1), x,y,o.face<0); ctx.restore();
  }
  else if (o.k === 'die') drawDefeat(o.m,x,y,f);
  else if (o.k === 'thaw') iceSplinters(x,y-wpx(o.h)*.5,wpx(o.w)*.6,f);
  else if (o.k === 'quake') {
    ctx.save(); ctx.globalAlpha = 1 - f;
    for (let i = -12; i < LW + 12; i += 18) {
      const h = (11 + 10 * hash(i)) * Math.sin((0.2 + 0.8*f) * Math.PI);
      ctx.fillStyle = '#99eaff';
      ctx.beginPath(); ctx.moveTo(i - 6, y); ctx.lineTo(i + 3, y - h); ctx.lineTo(i + 6,y); ctx.fill();
      pline(i - 6, y, i + 3, y - h, '#ffffff', 1.5);
    }
    ctx.restore();
  }
  else if (o.k === 'pulse') {
    ctx.save(); ctx.globalAlpha = (1 - f) * 0.94;
    const r = wpx(o.radius) * (1 - (1 - f) ** 3);
    for (let i = 0; i < 2; i++) {
      ctx.lineWidth = (i ? 1.6 : 4) * (1 - f) + 0.5;
      ctx.strokeStyle = i ? '#fff9df' : o.color;
      ctx.beginPath(); ctx.ellipse(x, y, r * (1 - i * 0.07), r * 0.56, 0, 0, 6.2832); ctx.stroke();
    }
    ctx.restore();
  }
  else if (o.k === 'ripple') { // a bell made visible: gold from the west, teal from below, white from above
    const [rgb, cx, cy] = o.tone === 'gold' ? ['255,214,110', G.mapId === 'bell' ? X(MAPS.bell.start) : -30, G.mapId === 'bell' ? GY - 120 : 120] : o.tone === 'teal' ? ['114,255,244', LW / 2 + (o.lean ? 150 : 0), LH + 60] : ['236,248,255', LW / 2 + 120, -70];
    ctx.save(); ctx.translate(0, CAMY); ctx.lineWidth = 2; // the ripple belongs to the screen, not to the map
    for (let i = 0; i < 4; i++) {
      const q = f * 1.25 - i * 0.14;
      if (q <= 0 || q >= 1) continue;
      ctx.strokeStyle = `rgba(${rgb},${0.75 * (1 - q)})`; ctx.beginPath();
      const ox=cx+(o.lean?q*130:0),rx=40+q*520,ry=o.tone==='gold'?rx:20+q*330;
      ctx.ellipse(ox,cy,rx,ry,0,0,Math.PI*2); ctx.stroke();
      if (i===0) for(let j=0;j<24;j++) {
        const a=j*Math.PI/12+q*.21, x=ox+Math.cos(a)*rx, y=cy+Math.sin(a)*ry;
        rect(x-2,y-.5,5,1,ctx.strokeStyle); rect(x,y-3,1,6,ctx.strokeStyle);
      }
    }
    ctx.restore();
  }
  else if (o.k === 'pane') { ctx.globalAlpha = 1 - f; panel(x - 13, y + 1, 26, 4, '#bfeaff', '#f4feff', '#ffffff'); for (const dx of [-9, 0, 8]) rect(x + dx, y + 5, 1, 3 + f * 6, '#dff6ff'); ctx.globalAlpha = 1; }
  else if (o.k === 'swell') { // the wave that ends the duel
    const wx = LW + 80 - f * (LW + 260);
    ctx.save(); ctx.fillStyle = 'rgba(46,170,196,.8)'; ctx.beginPath(); ctx.moveTo(wx - 40, GY); ctx.quadraticCurveTo(wx - 10, GY - 190, wx + 60, GY - 150); ctx.quadraticCurveTo(wx + 150, GY - 90, wx + 220, GY); ctx.fill();
    ctx.fillStyle = '#eaffff'; for (let i = 0; i < 9; i++) ctx.fillRect(wx - 30 + i * 9, GY - 160 - 20 * Math.sin(i * 0.5 + G.t * 8), 6, 3); ctx.restore();
    glow(() => halo(wx + 40, GY - 100, 150, '114,255,244', 0.4));
  }
  else if (o.k === 'embers') {
    const w = wpx(o.radius);
    for (let i = 0; i < 35; i++) {
      const k = (G.t * 2.3 + hash(i + 4)) % 1;
      const ex = x + (i / 17 - 1) * w;
      rect(ex, y - k * 19, 2, 4, k < 0.5 ? '#ffb028' : '#ff7651');
      if (!(i % 3)) glow(() => halo(ex, y - 7, 21, '255,80,20', 0.4));
    }
  }
  else if (o.k === 'hit') {
    // Taper the rays away from the point of contact as the impact ring expands.
    const fade = 1-f, r = (o.crit ? 34 : 27)*ease(f);
    ctx.save(); ctx.translate(x,y); ctx.globalAlpha = fade;
    ctx.fillStyle = o.crit ? '#ffdf78' : '#8adfff';
    ctx.rotate(o.crit ? .32 : -.24);
    for (let i=0;i<8;i++) {
      ctx.rotate(Math.PI/4);
      const length = i%2 ? r : r*.73;
      ctx.beginPath(); ctx.moveTo(length*f,-2*fade); ctx.lineTo(length+5,0);
      ctx.lineTo(length*f,2*fade); ctx.lineTo(length*f*.5,0); ctx.fill();
      if(i%2) flashPoint(length,0,3*fade,'#fff');
    }
    ctx.restore();
    blit(hitArt(fr(4), o.crit ? 1 : 0), x, y);
  }
  else if (o.k === 'ghost' && p) { ctx.globalAlpha = 0.45 * (1 - f); blit(flashOf(heroOf(p, p.path === 'paladin' ? 'signature' : 'cast', SWING_F >> 1)), x, y, o.face < 0); ctx.globalAlpha = 1; }
  else if (o.k === 'meteor') {
    const k = Math.min(1, f / 0.75);
    drawMeteorSeal(x,y,f,o.element);
    if (k < 1) {
      const mx = x - Math.round(110 * (1 - k)) * o.face, my = y - 8 - Math.round(230 * (1 - k));
      drawFallingStar(mx,my,k,o);
    }
  } else if (o.k === 'boom') { glow(() => halo(x, y - 20, 80 + f * 50, '255,170,80', 0.55 * (1 - f))); blit(boomArt(fr(6)), x, y + 1); }
  else if (o.k === 'slash') {
    ctx.save(); ctx.translate(x,y); ctx.scale(o.face,o.reverse ? -1 : 1);
    blit(slashArt(fr(5), o.big ? 1 : 0),0,0);
    if (o.big) drawCleave(f);
    ctx.restore();
  }
  else if (o.k === 'nova') { glow(() => halo(x, y, 50 + f * 70, '170,120,255', 0.4 * (1 - f))); if (!o.element) blit(novaArt(fr(8)), x, y); drawNova(x,y,f,o.element); }
  else if (o.k === 'slam') { glow(() => halo(x, y - 4, 60 + f * 40, '255,220,150', 0.4 * (1 - f))); blit(slamArt(fr(6)), x, y + 1); drawSlam(x,y,f); }
  else if (o.k === 'rain') {
    launchRain(X(o.from),y-14,o.face,f);
    for (let i = 0; i < 14; i++) {
      const tg = o.hits[i % Math.max(1, o.hits.length)];
      const gx = tg ? X(tg[0]) + Math.round((hash(i) - 0.5) * 32) : x - 110 + i * 16;
      const gy = tg ? Y(tg[1]) : y, k = f * 1.5 + hash(i + 4) * 0.35;
      if (k < 1) {
        const ax = gx - Math.round(46 * (1 - k*k)) * o.face, ay = gy - Math.round(200 * (1 - k*k));
        drawArrowTrail(ax,ay,o.face,true); blit(arrowArt(1), ax, ay, o.face < 0);
      } else if (k < 1.4) blit(hitArt(Math.floor((k - 1) / 0.4 * 4), 0), gx, gy - 4);
    }
  }
  else if (o.k === 'spark') {
    const seed = Math.floor(G.t * 24), pts = o.pts.map(([a, b]) => [X(a), Y(b)]);
    glow(() => { for (let i = 1; i < pts.length; i++) halo(pts[i][0], pts[i][1], 24, '170,200,255', 0.6 * (1 - f)); });
    if (o.source) drawSpark(pts[0][0],pts[0][1],f);
    zap(pts, seed, '#5a6fe0', '#a9c4ff'); for (let i = 1; i < pts.length; i++) blit(hitArt(1 + (seed & 1), 0), pts[i][0], pts[i][1]);
  } else if (o.k === 'lvl' && p) {
    const px = X(p.x), py = Y(p.y), a = Math.min(1, o.t * 1.6), e = ease(Math.min(1, f * 3));
    glow(() => { rect(px - 12, py - 220, 24, 220, `rgba(255,235,150,${0.1 * a})`); rect(px - 6, py - 220, 12, 220, `rgba(255,245,200,${0.12 * a})`); halo(px, py - 20, 50, '255,235,150', 0.3 * a); });
    for (const k of [0, 0.33, 0.66]) { const q = (f * 1.6 + k) % 1; if (a > 0.4) for (let i = 0; i < 12; i += 1 + (q > 0.6 ? 1 : 0)) rect(px + Math.round(Math.cos(i * 0.524 + q * 3) * (22 - q * 5)), py - Math.round(q * 60) + Math.round(Math.sin(i * 0.524 + q * 3) * 5), 2, 1, '#fff1a8'); }
    if (a > 0.3) ptxt(o.s || 'LEVEL UP!', px, py - 62 - Math.round(e * 8), '#ffd23f', 0.5, INK, 2, true);
  } else drawTechnique(o,x,y,f);
}
function drawShot(s) {
  const dir = Math.sign(s.vx), x = X(s.x), y = Y(s.y);
  if (s.k === 'wind') {
    ctx.save(); ctx.translate(x,y); ctx.scale(dir,1);
    glow(()=>halo(0,0,22,'82,255,195',.55));
    for (const side of [-1,1]) {
      ctx.save(); ctx.scale(1,side);
      lightArc(24,24,1.92,2.13,4,'#40dcab');
      lightArc(16,16,2.72,2.5,2,'#8ffcee');
      ctx.restore();
    }
    flashPoint(22,0,5);
    ctx.restore();
  } else if (s.k === 'star') {
    const pts = s.trail || [[s.x, s.y]];
    if (pts.length > 1) { // tapered crescent energy ribbon along the star's path
      for (let i = 1; i < pts.length; i++) {
        const u = i / (pts.length - 1), [ax, ay] = pts[i - 1], [bx, by] = pts[i];
        ctx.save(); ctx.lineCap = 'round';
        ctx.strokeStyle = `rgba(218,87,255,${0.48 * u})`; ctx.lineWidth = 12 * u;
        ctx.beginPath(); ctx.moveTo(X(ax), Y(ay)); ctx.lineTo(X(bx), Y(by)); ctx.stroke();
        ctx.strokeStyle = `rgba(255,226,255,${0.7 * u})`; ctx.lineWidth = 4 * u;
        ctx.beginPath(); ctx.moveTo(X(ax), Y(ay)); ctx.lineTo(X(bx), Y(by)); ctx.stroke();
        ctx.restore();
      }
    }
    const apex = !s.returning && s.life < 1.18 ? 1.18 : s.returning ? 1.08 : 1;
    glow(() => halo(x, y, 28 * apex, s.returning ? '255,112,216' : '220,108,255', 0.72));
    ctx.save(); ctx.translate(x, y); ctx.scale(apex, apex); ctx.rotate(G.t * (s.returning ? -30 : 28) * (dir || 1));
    for (let i = 0; i < 2; i++) {
      ctx.rotate(Math.PI);
      lightArc(16.5, 16.5, 0.2, 2.55, 3.2, s.returning ? '#ff64cb' : '#d65aff');
      lightArc(12.5, 12.5, 0.5, 2.1, 1.5, '#fff0ff');
    }
    for (let i = 0; i < 4; i++) { // 4 razor-curved moon glaive blades
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(2, -2); ctx.quadraticCurveTo(6, -9, 14.5, -6.5);
      ctx.quadraticCurveTo(9, -1, 7.5, 2.5); ctx.lineTo(2, 2); ctx.closePath();
      finishShape('#d490ff', '#3a1562', 1.4);
      ctx.beginPath();
      ctx.moveTo(3.5, -2.5); ctx.quadraticCurveTo(7.5, -7.8, 13.8, -6.2);
      ctx.quadraticCurveTo(8.5, -3.5, 4.5, -1); ctx.closePath();
      ctx.fillStyle = '#fff6ff'; ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
    finishShape('#34154f', '#ffd86b', 1.6);
    flashPoint(0, 0, 3.8, '#fff7cc');
    ctx.restore();
  }
  else if (s.k === 'comet') drawComet(x,y,dir,s);
  else if (s.k === 'lance') drawLance(x,y,dir,s);
  else if (s.k === 'arrow' && s.volley) {
    drawArrowTrail(x,y,dir,false);
    blit(arrowArt(0), x, y, dir < 0);
  }
  else if (s.k === 'arrow') {
    if (s.finisher) glow(() => halo(x, y, 22, '110,255,196', 0.65));
    for (let k = 1; k < (s.finisher ? 8 : 5); k++) rect(x - dir * (10 + k * 5) - 2, y - (s.finisher ? 1 : 0), s.finisher ? 6 : 4, s.finisher ? 2.5 : 1, `rgba(${s.finisher ? '140,255,212' : s.mult > 1 ? '170,255,170' : '255,255,255'},${0.75 - k * 0.09})`);
    blit(arrowArt(0), x, y, dir < 0);
    if (s.finisher) flashPoint(x + dir * 6, y, 7, '#fff7a8');
  }
  else {
    glow(() => halo(x, y, s.finisher ? 28 : 16, s.finisher ? (s.style === 'warlock' ? '210,120,255' : '115,215,255') : '190,150,255', s.finisher ? 0.85 : 0.6));
    for (let k = 1; k < (s.finisher ? 7 : 5); k++) rect(x - dir * k * 6 - 1, y - 1 + Math.round(Math.sin(G.t * 30 + k) * 2), (s.finisher ? 4 : 3) - (k >> 1), (s.finisher ? 4 : 3) - (k >> 1), s.finisher ? '#fff6b8' : k < 3 ? '#d9c2ff' : '#8a63c9');
    blit(orbArt(anim(14, 2)), x, y);
  }
}
function catchMark(x, y, r, k) { // unmistakable green safe-zone ("stand here"): inward chevrons + sanctuary beam + filling disc
  const t = G.t, pulse = 0.5 + 0.5 * Math.sin(t * 8);
  ctx.save();
  // Soft vertical emerald sanctuary column so it reads instantly apart from red/orange hazard marks
  const col = ctx.createLinearGradient(0, y - 54, 0, y);
  col.addColorStop(0, 'rgba(110,255,170,0)'); col.addColorStop(1, `rgba(110,255,170,${0.18 + pulse * 0.08})`);
  rect(x - r * 0.88, y - 54, r * 1.76, 54, col);
  // Outer double safe ring & filling progress disc
  ctx.beginPath(); ctx.ellipse(x, y, r, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(32,126,88,.34)'; ctx.fill();
  ctx.lineWidth = 2.2; ctx.strokeStyle = '#8affb6'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y, r * clamp(k, 0, 1), 8 * clamp(k, 0, 1), 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(126,255,184,.32)'; ctx.fill();
  ctx.lineWidth = 1.4; ctx.strokeStyle = '#e0ffec'; ctx.stroke();
  // Inward-pointing emerald chevrons on both sides ("step IN here")
  const shift = Math.sin(t * 7) * 3;
  for (const s of [-1, 1]) {
    const cx = x + s * (r + 5 - shift);
    ctx.beginPath(); ctx.moveTo(cx, y - 10); ctx.lineTo(cx - s * 7, y - 5); ctx.lineTo(cx, y); ctx.closePath();
    finishShape('#8affb6', INK, 1.2);
  }
  ctx.restore();
}
function anchorChain(ax, ay, bx, by, sag = 6) { // interlocked cast-iron & brass anchor chain links
  const dist = Math.hypot(bx - ax, by - ay), n = Math.max(2, Math.ceil(dist / 8)), ang = Math.atan2(by - ay, bx - ax);
  ctx.save();
  for (let i = 0; i <= n; i++) {
    const u = i / n, lx = ax + (bx - ax) * u, ly = ay + (by - ay) * u + Math.sin(u * Math.PI) * sag;
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(ang);
    ctx.beginPath(); ctx.ellipse(0, 0, i % 2 ? 4.4 : 3.2, i % 2 ? 2.4 : 1.7, 0, 0, Math.PI * 2);
    ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 1.4; ctx.strokeStyle = i % 2 ? '#c88446' : '#8098b4'; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
function anchorShape(turn) { // riveted cast-iron & brass ship's anchor, drawn around 0,0
  ctx.rotate(turn); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // Top brass shackle ring
  ctx.beginPath(); ctx.arc(0, -13, 3.6, 0, Math.PI * 2);
  ctx.lineWidth = 3.2; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = 1.6; ctx.strokeStyle = '#ffd780'; ctx.stroke();
  // Cross-stock & tapered iron shank
  for (const [w, c] of [[6.5, INK], [3.6, '#39526e'], [1.5, '#86adc9']]) {
    ctx.lineWidth = w; ctx.strokeStyle = c;
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 11); ctx.stroke();
  }
  for (const [w, c] of [[5.5, INK], [3, '#c87d3d'], [1.1, '#ffd780']]) {
    ctx.lineWidth = w; ctx.strokeStyle = c;
    ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(8, -6); ctx.stroke();
  }
  // Curved flukes with barbed bronze tips
  for (const [w, c] of [[6.8, INK], [3.6, '#39526e'], [1.3, '#9ac2de']]) {
    ctx.lineWidth = w; ctx.strokeStyle = c;
    ctx.beginPath(); ctx.moveTo(-12, 3); ctx.quadraticCurveTo(-8, 12, 0, 12); ctx.quadraticCurveTo(8, 12, 12, 3); ctx.stroke();
  }
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 14, 1); ctx.lineTo(s * 12, 7); ctx.lineTo(s * 8, 4); ctx.closePath();
    finishShape('#e0a056', INK, 1.1);
  }
}
function flameTongue(x, y, w, h, seed, c = '#ff8a3c') { // one flame, standing on y
  const lean = Math.sin(G.t * 9 + seed * 2.1) * w * 0.35;
  for (const [k, col] of [[1, c], [0.58, '#ffe08a']]) {
    ctx.beginPath(); ctx.moveTo(x - w * k / 2, y); ctx.quadraticCurveTo(x - w * k * 0.6, y - h * k * 0.5, x + lean * k, y - h * k * (0.9 + 0.1 * Math.sin(G.t * 13 + seed)));
    ctx.quadraticCurveTo(x + w * k * 0.6, y - h * k * 0.45, x + w * k / 2, y); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  }
}
// Use the full damage radius throughout the warning. The moving ring counts down inside it.
function diveShadow(x,y,locked,k) {
  const r = wpx(DRAGON.reach), edge = locked ? '#ff6147' : '#ffd882';
  ctx.save(); ctx.translate(x,y);
  ctx.beginPath(); ctx.ellipse(0,0,r,9,0,0,Math.PI*2);
  finishShape(locked?'#8d1632df':'#160e2ec9',edge,1.6);
  ctx.beginPath(); ctx.ellipse(0,0,r*(1-k*.84),7,0,0,Math.PI*2);
  ctx.strokeStyle = locked?'#ffc082':'#916479'; ctx.lineWidth = 1.3; ctx.stroke();
  for (const s of [-1,1]) {
    ctx.save(); ctx.scale(s,1);
    ctx.beginPath(); ctx.moveTo(r,-17); ctx.lineTo(r,4); ctx.lineTo(r-10,-3);
    finishShape(edge,INK);
    if (locked) for(let i=0;i<3;i++) {
      const x = 21+i*18;
      ctx.beginPath(); ctx.moveTo(x-4,-5); ctx.lineTo(x,-11-i%2*5); ctx.lineTo(x+4,-4);
      finishShape('#ff8246');
    }
    ctx.restore();
  }
  ctx.restore();
}
function dragonCue(m,x,y,k) {
  const q = m.seal, t = G.t;
  if (q.phase === 'inhale') {
    const mx = x + m.face*44, my = y-61;
    glow(()=>halo(mx,my,12+20*k,'255,111,27',.43+.42*k));
    for(let i=0;i<14;i++) {
      const u = (t*1.45+hash(i))%1, a = i*2.4;
      const dx = m.face*(55+28*Math.cos(a)), dy = Math.sin(a)*45;
      const px = mx+dx*(1-u), py = my+dy*(1-u);
      pline(px,py,px+dx*.1,py+dy*.1,'#ff9d4d',1.3);
      flashPoint(px,py,3*Math.sin(u*Math.PI),'#fff3ac');
    }
  }
  function warning(side,second) {
    ctx.save(); ctx.translate(side>0?LW-19:19,GY-134); ctx.scale(-side,1);
    enamel(-14,-13,28,26,7,'#40172e','#ffac57');
    for(const dx of [-8,0]) {
      const x = dx+2*Math.sin(t*9);
      for(const s of [-1,1]) pline(x,s*6,x+6,0,second?'#ff9658':'#fff194',2.5);
    }
    flameTongue(0,-13,11,second?10:18,side);
    ctx.restore();
  }
  if (q.phase==='inhale') {
    warning(q.side,false);
    if (enraged(m)) warning(-q.side,true);
  } else if(q.phase==='breath' && q.second) warning(-q.side,false);
  if(q.phase==='cinders') {
    const g = ctx.createLinearGradient(0,GY,0,GY-12-26*k);
    g.addColorStop(0,'#ff592ec9'); g.addColorStop(1,'#ff432000');
    rect(0,GY-38,LW,38,g);
    rect(0,GY-2,LW,3,'#ffdd71');
    for (let i=0;i<40;i++) {
      const u = (t*1.4+hash(i))%1;
      flameTongue(i*16,GY,11,(5+hash(i)*23)*k,i,'#ef4731');
      rect(i*16+6,GY-u*35*k,1.5,3,'#ffe17a');
    }
    for(const [px,py,w] of G.map.plats) {
      const sy = Y(py);
      rect(X(px),sy-1,wpx(w),2,'#78ffda');
      ptxt('▲',X(px+w/2),sy-6+Math.sin(t*7)*2,'#87ffcf',.5,INK,2);
    }
  }
  if (q.phase==='shadow' || q.phase==='dive') {
    const dive = q.phase==='dive', locked = dive || q.left<=DRAGON.lock;
    diveShadow(X(q.x),GY,locked,dive?1:k);
    for (const [px,py,w] of G.map.plats) {
      if (q.x>px && q.x<px+w) diveShadow(X(q.x),Y(py),locked,dive?1:k);
    }
  }
}

// Straight hot edges bound the hit area. Flame and ash stream back from the leading edge.
function breathWall(x,h) {
  const w = wpx(h.len), t = G.t;
  if(x < -w-60 || x > LW+w+60) return;
  ctx.save(); ctx.translate(x,0); ctx.scale(-Math.sign(h.vx),1);
  ctx.beginPath(); ctx.rect(-w-24,0,2*w+84,GY); ctx.clip();
  const g = ctx.createLinearGradient(-w-20,0,w+28,0);
  for(const [stop,c] of [[0,'#ff5b2000'],[.25,'#ff682e91'],[.5,'#ff431fc2'],[1,'#ff351500']]) g.addColorStop(stop,c);
  rect(-w-20,0,2*w+48,GY,g);
  rect(-w,0,w*2,GY,'#d9321cbe');
  for(let i=0;i<27;i++) {
    const u = (t*1.8+hash(i))%1;
    const y = (hash(i+27)*(GY+60)-u*60);
    const a = 5+hash(i+3)*11;
    ctx.beginPath(); ctx.moveTo(-w,y+a);
    ctx.quadraticCurveTo(4,y-a, w+hash(i+7)*22*u,y-a*2);
    ctx.quadraticCurveTo(10,y+a,-w,y+a*2);
    finishShape(i%3?'#ff7829bb':'#ffc844b3');
    flashPoint(w+u*35,y,2.8*(1-u),'#ffdb68');
  }
  for (const [width,c] of [[20,'#ff9f21'],[13,'#ffda48'],[6,'#fff7b8']]) {
    ctx.beginPath(); ctx.moveTo(-w,0);
    for(let y=0;y<=GY+6;y+=5) {
      const wave = Math.sin(y*.087+t*10)*.25+Math.sin(y*.153-t*6)*.17;
      ctx.lineTo(-w+width*(1+wave),y);
    }
    ctx.lineTo(-w,GY+6); finishShape(c);
  }
  rect(-w,0,1.5,GY,'#fffbe3'); rect(w-1.5,0,1.5,GY,'#ffbf55');
  ctx.restore();
}

function drawBeacon(x,y,i,h) {
  const lit = i<h.lit, next = i===h.lit, low = lit && unlit() && h.burn<2;
  const color = low?'#ff6949':lit?'#ffe890':next?'#7fffee':'#998399';
  ctx.save(); ctx.translate(x,y);
  enamel(-9,-5,18,5,1,'#45354c','#bc8157');
  enamel(-4,-21,8,17,2,'#392f4d','#bc8157');
  rect(-1,-17,2,10,color);
  ctx.beginPath(); ctx.moveTo(-13,-29); ctx.quadraticCurveTo(0,-22,13,-29);
  ctx.lineTo(7,-18); ctx.lineTo(-7,-18); finishShape('#89434a',INK,2);
  pline(-9,-24,9,-24,'#f6b854',2);
  ctx.beginPath(); ctx.moveTo(0,-27); ctx.lineTo(4,-22); ctx.lineTo(0,-17); ctx.lineTo(-4,-22);
  finishShape(color,INK);
  if (lit) {
    const flame = low ? .4+.22*Math.sin(G.t*16) : 1;
    glow(()=>halo(0,-34,34,'255,150,56',.7*flame));
    flameTongue(0,-26,17,27*flame,i,low?'#f43b21':'#ff812d');
    flameTongue(-4,-26,7,16*flame,i+1);
    if (unlit()) {
      enamel(-14,-11,28,5,2,INK,color);
      rect(-12,-9,24*h.burn/G.map.burn,1.5,color);
    }
  } else if(next) {
    glow(()=>halo(0,-32,28,'56,233,240',.44+.2*Math.sin(G.t*7)));
    ptxt('▼',0,-34+Math.sin(G.t*6)*2,color,.5,INK,2);
  }
  ctx.restore();
}
function drawHaz(h) {
  const x = X(h.x);
  if (h.k === 'salt' || h.k === 'arc') return wreckArt.hazard(h);
  if (h.k === 'shot') {
    const y = Y(h.y);
    if (h.twin) { // Foundry Twins' ranged orbs in fire or frost
      const cold = h.twin === 'quench', col = cold ? '#7ae4ff' : '#ff8c3a', hi = cold ? '#ebffff' : '#fff5b8';
      glow(() => halo(x, y, 16, cold ? '110,200,255' : '255,128,56', .72));
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(h.vy, h.vx));
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-2, -6, 7, 0); ctx.quadraticCurveTo(-2, 6, -14, 0);
      finishShape(col, hi, 1.2);
      flashPoint(3, 0, 5, hi); ctx.restore();
    } else {
      if (h.art !== 'thorn') glow(() => halo(x, y, 12, '127,227,255', 0.5));
      blit(shotArt(h.art, anim(10, 2)), x, y, h.vx < 0);
    }
  }
  else if (h.art === 'firewalk') { // Scald's Firewalk: low roaring crest of foundry fire racing along the floor
    const dir = Math.sign(h.vx) || 1, y = Y(h.y), t = G.t;
    glow(() => halo(x, y - 10, 34, '255,116,32', .66));
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
    for (let i = -1; i <= 1; i++) {
      const ox = i * 9, h1 = (20 - Math.abs(i) * 4) + Math.sin(t * 28 + i * 2) * 3;
      ctx.beginPath(); ctx.moveTo(ox - 9, 1); ctx.quadraticCurveTo(ox - 12, -h1 * .6, ox - 5, -h1);
      ctx.quadraticCurveTo(ox + 6, -h1 * .65, ox + 10, 1);
      finishShape(i === 0 ? '#ff6a22' : '#ff9830', '#ffd562', 1.2);
      ctx.beginPath(); ctx.moveTo(ox - 4, 1); ctx.quadraticCurveTo(ox - 4, -h1 * .5, ox - 2, -h1 * .68);
      ctx.quadraticCurveTo(ox + 3, -h1 * .35, ox + 4, 1);
      finishShape('#fff5b5');
    }
    for (let i = 0; i < 4; i++) {
      const u = (t * 4 + i / 4) % 1;
      flashPoint(-10 - u * 22, -4 - Math.sin(u * Math.PI) * 14, 3 * (1 - u), i % 2 ? '#ffaa38' : '#fff3a8');
    }
    ctx.restore();
  }
  else if (h.art === 'anchor') { // the Bell Diver's spinning anchor, on its taut interlocked chain
    const ay = Y(h.y) - 13, mx = X(h.from.x) + h.from.face * 16, my = Y(h.from.y) - 28, dir = Math.sign(h.vx) || 1;
    anchorChain(mx, my, x, ay, Math.sin(G.t * 14) * 4);
    glow(() => halo(x, ay, 28, '124,220,255', 0.42));
    ctx.save(); ctx.translate(x, ay);
    lightArc(16, 16, G.t * 14 * dir, 2.4, 3, '#98ecff');
    anchorShape(G.t * 13 * dir);
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const u = (G.t * 5 + i / 3) % 1;
      flashPoint(x - dir * (10 + u * 22), ay + Math.sin(u * Math.PI) * -8, 2.8 * (1 - u), i % 2 ? '#ffe698' : '#b4f6ff');
    }
  }
  else if (h.art === 'ring') { // Peal's ring rolls on its edge
    const y = Y(h.y) - 13;
    glow(() => halo(x, y, 24, '255,214,90', 0.6));
    ctx.save(); ctx.translate(x, y); ctx.rotate(-G.t * 9); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = '#fff6c4'; ctx.beginPath(); ctx.arc(0, 0, 12, 0.3, 1.4); ctx.stroke(); ctx.restore();
  } else if (h.art === 'tide' || h.art === 'tall') { // Vesper's waves: a crest, and for the tall one a long body behind it
    const tall = h.art === 'tall', top = Y(h.y) - wpx(h.h), w = wpx(h.len), c = tall ? '255,150,120' : '114,255,244';
    glow(() => halo(x, top + 8, 40 + w * 0.3, c, 0.5));
    ctx.save(); ctx.fillStyle = tall ? 'rgba(46,150,190,.86)' : 'rgba(56,190,200,.86)';
    ctx.beginPath(); ctx.moveTo(x - w - 16, GY);
    ctx.quadraticCurveTo(x - w - 6, top - 6, x - w + 6, top);
    for (let i = 0; i <= 8; i++) ctx.lineTo(x - w + 6 + (2 * w - 6) * i / 8, top + 3 * Math.sin(G.t * 9 + i * 1.3));
    ctx.quadraticCurveTo(x + w + 12, top + 10, x + w + 18, GY); ctx.fill();
    ctx.fillStyle = '#eaffff'; for (let i = 0; i <= 8; i++) ctx.fillRect(x - w + 4 + (2 * w - 8) * i / 8, top - 1 + 3 * Math.sin(G.t * 9 + i * 1.3), 5, 2);
    ctx.restore();
  }
  else if (h.art === 'iceblock') { // Quench's Glacial Slide: low faceted ice block racing across the floor
    const y = Y(h.y);
    glow(() => halo(x, y - 12, 26, '128,220,255', 0.58));
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath(); ctx.moveTo(-16, 1); ctx.lineTo(-13, -20); ctx.lineTo(0, -25); ctx.lineTo(14, -18); ctx.lineTo(16, 1);
    finishShape('#6ec8f7', '#e8fbff', 1.4);
    ctx.beginPath(); ctx.moveTo(-9, -2); ctx.lineTo(-7, -17); ctx.lineTo(0, -21); ctx.lineTo(3, -2);
    finishShape('#d4f6ff'); ctx.restore();
  }
  else if (h.k === 'orb') { // Thunder Ram's deflectable Thunder Orb
    const y = Y(h.y), r = h.deflected ? 14 : 11 + Math.sin(G.t * 16) * 1.5;
    glow(() => halo(x, y, r * 2.2, h.deflected ? '130,240,255' : '255,224,112', 0.76));
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.284);
    finishShape(h.deflected ? '#7fe8ff' : '#ffd858', '#ffffff', 1.6);
    lightArc(r + 4, r + 4, G.t * 10, 2.2, 2, h.deflected ? '#ffffff' : '#8ee8ff');
    ctx.restore();
  }
  else if (h.k === 'steam' || h.k === 'crater' || h.k === 'bramble') { /* rendered via dedicated FX layer */ }
  else if (h.k === 'wave') { glow(() => halo(x, Y(h.y) - 10, 30, '127,227,255', 0.45)); blit(waveArt(), x, Y(h.y) + 1, h.vx < 0); }
  else if (h.k === 'burst') {
    if (h.t > 0) burnFuse(x,Y(h.y),wpx(h.r),1-h.t/h.t0,h.water,h.poison);
  }
  else if (h.k === 'zone') {
    const a = Math.max(0, Math.min(1, (h.t + 0.3) / 0.3));
    if (h.art === 'ring') for (const [px, py, pw] of G.map.plats) glow(() => { rect(X(px), Y(py) - 60, wpx(pw), 62, `rgba(114,255,244,${0.5 * a})`); halo(X(px + pw / 2), Y(py) - 26, wpx(pw) * 0.7, '114,255,244', 0.7 * a); });
    else if (h.art === 'flood') rect(0, 0, LW, LH, `rgba(170,235,255,${0.35 * a})`);
    else if (h.art === 'ledgeZap') { // Anti-platform-camping telegraphed Ledge Strike
      const lx = X(h.x), ly = Y(h.y), lr = wpx(h.r || 95), k = h.t > 0 ? clamp(1 - h.t / (h.t0 || 0.85), 0, 1) : 1;
      glow(() => rect(lx - lr, ly - (h.t > 0 ? 12 : 44), lr * 2, h.t > 0 ? 14 : 46, `rgba(255,116,64,${h.t > 0 ? 0.22 + 0.35 * k : 0.72 * a})`));
      rect(lx - lr, ly - 2, lr * 2, 3, h.t <= 0 || (k > 0.65 && anim(14, 2)) ? '#ffffff' : '#ff9854');
      for (let ox = -lr + 10; ox < lr - 6; ox += 18) {
        const sh = (h.t > 0 ? 6 + 12 * k : 32 * a) * (0.65 + 0.35 * hash(ox));
        pline(lx + ox, ly - 1, lx + ox + (ox % 36 ? 3 : -3), ly - sh, h.t > 0 ? '#ffd870' : '#ff7a52', 1.5);
      }
    }
    else if (h.art === 'elecPlats') { // Thunder Ram: Electrified Platforms (floor is safe; ledges spark and zap!)
      const k = h.t > 0 ? clamp(1 - h.t / (h.t0 || 1.3), 0, 1) : 1;
      for (const [px, py, pw] of G.map.plats) if (px >= arenaLeft()) {
        const lx = X(px), ly = Y(py), lw = wpx(pw);
        glow(() => rect(lx, ly - (h.t > 0 ? 10 : 38), lw, h.t > 0 ? 12 : 40, `rgba(255,224,102,${h.t > 0 ? 0.18 + 0.34 * k : 0.65 * a})`));
        rect(lx, ly - 2, lw, 3, h.t <= 0 || (k > 0.65 && anim(14, 2)) ? '#ffffff' : '#ffe270');
        for (let i = 8; i < lw - 6; i += 22) {
          const sh = (h.t > 0 ? 6 + 10 * k : 28 * a) * (0.65 + 0.35 * hash(i));
          pline(lx + i, ly - 1, lx + i + (i % 44 ? 4 : -4), ly - sh, h.t > 0 ? '#ffe87a' : '#8ee8ff', 1.4);
        }
      }
    }
    else if (h.art === 'gloom') { // a cloud of gloom gathers around the hero, then takes their sight
      const x = X(h.x), y = Y(h.y), r = wpx(h.r), k = h.t > 0 ? clamp(1 - h.t / h.t0, 0, 1) : 1;
      for (let i = 0; i < 9; i++) {
        const w = i * .7 + G.t * (i % 2 ? 1.6 : -1.3), d = r * (1 - .55 * k) * (.5 + .5 * hash(i)), s = r * (.2 + .34 * k);
        ctx.globalAlpha = (.34 + .4 * k) * a; ctx.fillStyle = i % 3 ? '#2a1746' : '#4b2a78';
        ctx.beginPath(); ctx.arc(x + Math.cos(w) * d, y + Math.sin(w) * d * .8, s, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = a; ctx.lineWidth = 1.5; ctx.strokeStyle = h.t > 0 && k > .6 && anim(14, 2) ? '#ffffff' : '#c79bff';
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = 1;
      glow(() => halo(x, y, r * 1.2, '150,90,255', .3 * a));
    }
    else if (h.art === 'ember') for (let i = 0; i * 18 < LW; i++) flameTongue(i * 18 + 9, GY + 2, 21, (29+hash(i)*29) * a, i);
    else if (h.foundry) { // Quench's foundry glaze: creeping frost crust during telegraph, then erupting ice teeth
      if (h.t > 0) {
        const k = clamp(1 - h.t / (h.t0 || 1.3), 0, 1);
        rect(0, GY - 2, LW, 4, k > .65 && anim(12, 2) ? '#ffffff' : '#80dcff');
        glow(() => rect(0, GY - 8 - 8 * k, LW, 10 + 8 * k, `rgba(128,220,255,${.16 + .28 * k})`));
        for (let i = 6; i < LW; i += 20) {
          const sh = (3 + 11 * ease(k)) * (.65 + .35 * hash(i));
          ctx.beginPath(); ctx.moveTo(i - 4, GY + 1); ctx.lineTo(i, GY - sh); ctx.lineTo(i + 4, GY + 1);
          finishShape('#7ec8f7', '#e8fbff', .9);
        }
        if (k > .45) for (const [px, py, pw] of G.map.plats) ptxt('▲', X(px + pw / 2), Y(py) - 12 + Math.round(Math.sin(G.t * 9) * 2), '#8dffb2', 0.5, INK, 2);
      } else {
        const f = clamp(-h.t / 0.3, 0, 1), fade = 1 - f * f;
        ctx.save(); ctx.globalAlpha = fade;
        glow(() => rect(0, GY - 22, LW, 24, 'rgba(96,204,255,.28)'));
        for (let i = 0; i < LW; i += 16) {
          const sh = (18 + 14 * hash(i + 5)) * fade;
          ctx.beginPath(); ctx.moveTo(i - 6, GY + 1); ctx.lineTo(i, GY - sh); ctx.lineTo(i + 6, GY + 1);
          finishShape('#74bfff', '#f2fdff', 1.1);
        }
        ctx.restore();
      }
    }
    else glow(() => rect(0, GY - 26, LW, 28, `rgba(225,246,255,${0.8 * a})`));
  }
  else if (h.art === 'shard') { // Golem Shardfall (cyan quartz) or Quench Icefall (h.ice: glacial icicle & frost rune)
    const r = wpx(36), ice = !!h.ice;
    const rgb = ice ? '125,205,255' : '98,232,255', rim = ice ? '#84c8ff' : '#7fe8ff';
    const body = ice ? '#4e8ee6' : '#49c6ef', facet = ice ? '#d4f3ff' : '#b5fbff';
    if (h.t > 0) {
      const k = clamp(1 - h.t / SHARDS.warn, 0, 1);
      const jitter = k > .72 ? Math.sin(G.t * 80) * 1.8 : 0;
      const tipY = 34 + ease(k) * 74;
      glow(() => {
        halo(x, GY - 2, r * 1.15, rgb, .18 + .32 * k);
        rect(x - .6, tipY, 1.2, GY - tipY, `rgba(${rgb},${.16 + .3 * k})`);
      });
      ctx.save();
      ctx.beginPath(); ctx.ellipse(x, GY - 1, r, 6, 0, 0, 6.284);
      ctx.fillStyle = `rgba(${rgb},${.12 + .24 * k})`; ctx.fill();
      ctx.strokeStyle = rim; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, GY - 1, r * (1 - k * .82), 6 * (1 - k * .82), 0, 0, 6.284);
      ctx.strokeStyle = '#eefbff'; ctx.lineWidth = 1.2; ctx.stroke();
      if (ice) { // six-spoke frost rune etched into the target ring
        for (let i = 0; i < 6; i++) {
          const a = i * 1.047 + G.t * 1.2;
          pline(x, GY - 1, x + Math.cos(a) * r * .9, GY - 1 + Math.sin(a) * 5.4, '#d9f4ff', .9);
        }
      }
      ctx.translate(x + jitter, tipY);
      if (ice) { // jagged 3-icicle glacial cluster
        for (const [dx, dy, len] of [[-7, -4, 22], [7, -4, 22], [0, 0, 32]]) {
          ctx.beginPath(); ctx.moveTo(dx, dy + 14); ctx.lineTo(dx - 4.5, dy - len * .3); ctx.lineTo(dx, dy - len); ctx.lineTo(dx + 4.5, dy - len * .3);
          finishShape(body, '#eefbff', 1.2);
          ctx.beginPath(); ctx.moveTo(dx, dy + 14); ctx.lineTo(dx - 3.5, dy - len * .3); ctx.lineTo(dx, dy - len);
          finishShape(facet);
        }
      } else {
        ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(-7, -8); ctx.lineTo(0, -28); ctx.lineTo(7, -8);
        finishShape(body, '#eaffff', 1.4);
        ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(-6, -8); ctx.lineTo(0, -26);
        finishShape(facet);
      }
      flashPoint(0, 14, 3 + 4 * k, '#ffffff');
      ctx.restore();
    } else {
      const f = clamp(-h.t / 0.25, 0, 1), fade = 1 - f * f;
      ctx.save(); ctx.globalAlpha = fade;
      glow(() => halo(x, GY - 10, 54, rgb, .75 * fade));
      ctx.beginPath(); ctx.moveTo(x - 11, GY + 1); ctx.lineTo(x - 6, GY - 118); ctx.lineTo(x, GY - 142); ctx.lineTo(x + 7, GY - 112); ctx.lineTo(x + 11, GY + 1);
      finishShape(body, '#eefbff', 1.6);
      ctx.beginPath(); ctx.moveTo(x - 5, GY + 1); ctx.lineTo(x - 2, GY - 134); ctx.lineTo(x + 3, GY + 1);
      finishShape('#f2fdff');
      if (ice) { // twin frost icicles flanking the central impact spire
        for (const s of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo(x + s * 9, GY + 1); ctx.lineTo(x + s * 17, GY - 56); ctx.lineTo(x + s * 22, GY + 1);
          finishShape('#74bfff', '#eefbff', 1.1);
        }
      }
      for (let i = 0; i < 6; i++) {
        const side = i % 2 ? 1 : -1, ang = -.45 - (i >> 1) * .35;
        const d = (14 + f * 38) * (1 + (i % 3) * .18), sx = x + side * Math.cos(ang) * d, sy = GY - 4 + Math.sin(ang) * d;
        ctx.beginPath(); ctx.moveTo(sx, sy - 4); ctx.lineTo(sx + side * 6, sy); ctx.lineTo(sx, sy + 3); ctx.lineTo(sx - side * 3, sy);
        finishShape(facet, '#ffffff', .8);
      }
      flashPoint(x, GY - 4, 22 * fade, '#ffffff');
      ctx.restore();
    }
  }
  else if (h.t > 0) { // telegraph: a marked spot that fills up
    const k = 1 - Math.min(1, h.t / 0.8), ph = anim(12, 2);
    glow(() => { halo(x, GY - 2, 34, '255,210,63', 0.2 + 0.3 * k); rect(x, 0, 1, GY, `rgba(255,230,120,${0.15 + 0.3 * k})`); });
  } else {
    const seed = Math.floor(G.t * 30);
    rect(0, 0, LW, LH, 'rgba(255,250,220,.1)'); glow(() => halo(x, GY - 4, 50, '255,235,150', 0.7));
    zap([[x + Math.round((hash(seed) - 0.5) * 40), -6], [x, GY]], seed, '#e0a012', '#ffe27a'); blit(hitArt(2, 1), x, GY - 4);
  }
}
function drawParts() {
  for (const q of G.parts) {
    const a = Math.min(1, q.life / q.t0 * 1.6), x = X(q.x), y = Y(q.y), c = `rgb(${q.c})`;
    if (q.k === 2) { ctx.globalAlpha = 0.75 * a; blit(puffArt(Math.max(0, Math.min(3, Math.round(q.r / 3.5)))), x, y); ctx.globalAlpha = 1; }
    else if (q.k === 1) { const s = a > 0.45 ? 2 : 1; rect(x - s, y, s * 2 + 1, 1, c); rect(x, y - s, 1, s * 2 + 1, c); rect(x, y, 1, 1, '#ffffff'); }
    else if (q.k === 3) { rect(x - 1, y - 1, 4, 4, INK); rect(x, y, 2, 2, c); }
    else { const s = a > 0.5 ? 2 : 1; rect(x, y, s, s, c); if (s > 1) rect(x, y, 1, 1, '#ffffff'); }
  }
}
// Floating numbers use the system's rounded face: round, soft digits beside the smooth sprites. The HUD uses bitmap labels at the smallest sizes.
// Arial Rounded ships with macOS. It has one weight, so no weight is asked for: a synthetic bold would smear it.
const ROUND = '"Arial Rounded MT Bold", ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
// One stroke per digit, with a second stroke for the crossbar and the dot.
// Draw all the dark edges before the inlay so adjacent strokes share their border.
const combatDigits = {
  0: [[2,0, 5,0, 7,2, 7,9, 5,11, 2,11, 0,9, 0,2, 2,0]],
  1: [[1,2, 4,0, 4,11], [1,11, 7,11]],
  2: [[0,2, 2,0, 5,0, 7,2, 7,4, 0,10, 0,11, 7,11]],
  3: [[0,0, 7,0, 4,5, 6,5, 7,7, 7,9, 5,11, 1,11, 0,10]],
  4: [[4,0, 0,7, 7,7], [6,3, 6,11]],
  5: [[7,0, 1,0, 0,5, 5,5, 7,7, 7,9, 5,11, 0,11]],
  6: [[6,0, 3,0, 0,4, 0,9, 2,11, 5,11, 7,9, 7,7, 5,5, 0,5]],
  7: [[0,0, 7,0, 2,11]],
  8: [[2,5, 0,3, 0,2, 2,0, 5,0, 7,2, 7,3, 5,5, 2,5, 0,7, 0,9, 2,11, 5,11, 7,9, 7,7, 5,5]],
  9: [[1,11, 4,11, 7,7, 7,2, 5,0, 2,0, 0,2, 0,4, 2,6, 7,6]],
  '!': [[3,0, 3,6], [3,10.5, 3,11]],
  '+': [[0,5, 7,5], [3.5,1.5, 3.5,8.5]],
  '-': [[0,5, 7,5]],
};
function drawDigits(text,x,y,pop,fill,scale = 1) {
  const k = (pop ? 1.17 : 1) * scale, x0 = x - (text.length*12 - 5)*k/2;
  ctx.save(); ctx.lineCap='round';
  ctx.beginPath();
  for (let i=0; i<text.length; i++) for (const line of combatDigits[text[i]]) {
    for (let j=0; j<line.length; j+=2) {
      const dy=line[j+1]-11, px=x0+(12*i+line[j]-dy*.09)*k, py=y+(dy-1)*k;
      if (j) ctx.lineTo(px,py); else ctx.moveTo(px,py);
    }
  }
  ctx.lineWidth=6.2*k; ctx.strokeStyle=INK; ctx.stroke();
  ctx.lineWidth=3.7*k; ctx.strokeStyle=scale<1 ? '#e2f2fc' : '#fff9e7'; ctx.stroke();
  ctx.lineWidth=2.7*k; ctx.strokeStyle=fill; ctx.stroke();
  ctx.restore();
}
function drawTexts() {
  ctx.save(); ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = INK;
  for (const o of G.texts) {
    const pop = o.t0 - o.t < 0.07, size = pop ? 21 : 18, x = X(o.x), y = Y(o.y) - (pop ? 2 : 0); // the first frames flash white and a little larger
    const fill = ctx.createLinearGradient(0, y - size * 0.72, 0, y); // top to bottom of a digit
    const damage = /^\d/.test(o.s);
    if (damage) {
      fill.addColorStop(0, o.to); fill.addColorStop(.64, o.c);
      fill.addColorStop(1, lt(o.c, pop ? .82 : .39));
    } else {
      fill.addColorStop(0, pop ? '#ffffff' : lt(o.c, 0.4)); fill.addColorStop(0.35, pop ? '#ffffff' : o.c); fill.addColorStop(1, pop ? '#fff3c4' : o.to || dk(o.c, 0.25));
    }
    const baseA = o.t < 0.12 ? 0.4 : o.t < 0.25 ? 0.7 : 1;
    ctx.globalAlpha = o.ally ? baseA * 0.8 : baseA; ctx.font = size + 'px ' + ROUND;
    if (/^[+-]?\d+!?$/.test(o.s)) drawDigits(o.s,x,y,pop,fill,o.ally ? 0.78 : 1);
    else {
      ctx.strokeText(o.s, x, y);
      ctx.fillStyle = fill; ctx.fillText(o.s, x, y);
    }
  }
  ctx.restore();
}

// ---------- HUD ----------
function enamel(x, y, w, h, radius, base, rim = '#8f91b3') {
  ctx.beginPath(); ctx.roundRect(x+.5,y+.5,w-1,h-1,radius);
  ctx.fillStyle = base; ctx.fill();
  ctx.strokeStyle = '#191531'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = rim; ctx.lineWidth = .65; ctx.stroke();
}
function bar(x, y, w, f, col, label) {
  const fw = Math.round((w-2)*clamp(f,0,1));
  enamel(x,y,w,11,4,'#101830','#777597');
  if (fw>0) {
    ctx.beginPath(); ctx.roundRect(x+1,y+1,fw,9,Math.min(3,fw/2));
    ctx.fillStyle = col; ctx.fill();
    if (fw>6) {
      rect(x+3,y+2,fw-4,1,lt(col,.48));
      rect(x+3,y+8,fw-4,1,dk(col,.28));
    }
  }
  ptxt(label,x+w/2,y+9,'#fffdf0',.5,'#241831');
}
// The same gold crest marks the arena on the road and on the minimap.
function arenaStandard() {
  const x = X(G.map.arena), t = G.t, y = GY - 120;
  const boss = arenaBoss();
  if (!boss) return;
  ctx.save();
  ctx.translate(x, y);
  rect(-3, -9, 6, 129, '#2c1e36');
  rect(-1, -9, 2, 129, '#b36b42');
  rect(-1, -9, 1, 129, '#ffd871');
  for (let j = 0; j < 3; j++) {
    const w = 9 - j * 2;
    panel(-w, 114 - j*5, w*2, 6, '#674052', INK, '#ecad62');
  }
  for (let i = 0; i < 44; i++) {
    const u = Math.sin(t * 3 - i * .16) * i * .055;
    const left = -15 + u + i * .05, w = 30 - Math.max(0,i-30)*1.5;
    rect(left, i, w, 1.5, '#5e233b');
    rect(left+2, i, w-4, 1.5, i < 4 || i > 40 ? '#ffc268' : '#bc3540');
    rect(left+4, i, 1, 1.5, '#ff9953');
    rect(left+w-5, i, 1, 1.5, '#ff9953');
  }
  for (const d of [-1,1]) {
    pline(0, 22, d*7, 13, '#ffda7b', 3);
    pline(d*7, 13, d*7, 10, '#fff2ad', 2);
  }
  ctx.save(); ctx.translate(0,23); ctx.rotate(Math.PI/4);
  panel(-5,-5,10,10,'#ffce56','#ffefa9'); rect(-2,-2,4,4,'#932e40'); ctx.restore();
  rect(-21,-2,42,4,INK); rect(-20,-1,40,2,'#f4a846');
  enamel(-4,-11,8,9,4,'#ed7837','#ffe49a');
  glow(()=>halo(0,-7,25,'255,163,56',.6));
  if (!inArena()) {
    const name = boss.seal?.rite === 'twins' ? 'Scald & Quench' : boss.d.name;
    ptxt(name,0,-22,'#ffe188',.5,INK,2);
    for (let i = 0; i < 2; i++) {
      const a = 22 + i * 8 + 2*Math.sin(t*4);
      for (const d of [-1,1]) pline(a,78+d*6,a+5,78,'#ffdf77',2);
    }
  }
  ctx.restore();
}
// The one goal the hero follows, in two short lines. The gold mark on the minimap and the journal (J) tell the rest.
function drawGoal(p, x, y, al) {
  const c = G.questClock, g = guide(p);
  if (c) {
    const w = 118, cx = 5, hot = c.t < 10;
    enamel(cx, 40, w, 20, 5, '#181a34e6', hot ? '#ff7a8a' : '#ffd23f');
    ptxt(c.t.toFixed(1) + 's', cx + w / 2, 51, hot ? '#ff9a9a' : '#ffe9a8', 0.5);
    rect(cx + 5, 54.5, (w - 10) * clamp(c.t / c.t0, 0, 1), 2, hot ? '#ff7a8a' : '#ffd23f');
  }
  if (!g) {
    const id = QUEST_IDS.find(id => questOpen(p, id));
    if (id) ptxt('! ' + PEOPLE[QUESTS[id].giver][0], x, y, '#ffd23f', al);
    return;
  }
  ptxt(g.goal, x, y, g.ready ? '#8dff9a' : g.id === 'story' ? '#8ff5e6' : '#ffffff', al);
  const next = g.map && g.map !== G.mapId && g.way?.path?.[0];
  if (next) ptxt('→ ' + MAPS[next].name, x, y + 12, '#ffcf8a', al);
}
// Things a quest asks the hero to find. Each stands on a ledge; y is the surface.
const FINDS = {
  bloom(x, y) { pline(x, y, x, y - 13, '#2f6f58', 2); pline(x - 4, y - 4, x, y - 7, '#4fa36f', 2); for (const [dx, dy] of [[-4, -15], [4, -15], [0, -20], [-3, -11], [3, -11]]) panel(x + dx - 3, y + dy - 3, 6, 6, '#7cc8ff', INK, '#eafcff'); rect(x - 1.5, y - 16.5, 3, 3, '#fff3a6'); },
  lantern(x, y, lit) { rect(x - 1.5, y - 26, 3, 26, INK); rect(x - .5, y - 26, 1, 26, '#9a6638'); rect(x, y - 27, 9, 2, INK); panel(x + 4, y - 25, 10, 13, lit ? '#ffd35e' : '#3a4058', INK, lit ? '#fff6ca' : '#6b7590'); if (lit) glow(() => halo(x + 9, y - 18, 30, '255,180,80', .8)); },
  tag(x, y) { pline(x, y - 26, x, y - 18, '#9a6638', 1); rect(x - 5, y - 27, 10, 2, INK); panel(x - 5, y - 18, 11, 13, '#e0a040', INK, '#ffe9a8'); rect(x - 2, y - 13, 5, 1, '#7a4f2c'); rect(x - 2, y - 10, 5, 1, '#7a4f2c'); },
  slag(x, y) { panel(x - 11, y - 11, 22, 11, '#5e3c3c', INK, '#8a5a52'); panel(x - 7, y - 16, 14, 7, '#6e4846', INK, '#a06a5c'); pline(x - 5, y - 4, x - 2, y - 9, '#ffb04a', 2); pline(x - 2, y - 9, x + 3, y - 9, '#ffb04a', 2); pline(x + 3, y - 9, x + 6, y - 4, '#ffb04a', 2); glow(() => halo(x, y - 8, 18, '255,130,50', .45)); },
  post(x, y, lit) { rect(x - 2, y - 28, 4, 28, INK); rect(x - 1, y - 27, 2, 27, '#b98a56'); panel(x + 1, y - 28, 13, 9, lit ? '#5fd49a' : '#3c68b8', INK, '#e6f0ff'); rect(x + 4, y - 25, 6, 3, '#ffffff'); },
  page(x, y) { const b = y - 8 + Math.sin(G.t * 3) * 2; glow(() => halo(x, b - 6, 18, '255,240,190', .5)); panel(x - 6, b - 14, 12, 15, '#fff4d6', INK, '#ffffff'); for (let i = 0; i < 4; i++) rect(x - 3, b - 11 + i * 3, i % 2 ? 5 : 7, 1, '#8a6a52'); },
  vane(x, y) { rect(x - 1.5, y - 30, 3, 30, INK); rect(x - .5, y - 30, 1, 30, '#9aa3ad'); pline(x - 11, y - 30, x + 11, y - 30, INK, 4); pline(x - 10, y - 30, x + 10, y - 30, '#b5654a', 2); pline(x + 6, y - 34, x + 11, y - 30, INK, 2); pline(x + 6, y - 26, x + 11, y - 30, INK, 2); panel(x - 13, y - 34, 6, 8, '#8fe3df', INK, '#e6ffff'); },
};
function drawQuestMarks(p) {
  const chevron = (x, y) => { const b = y + Math.sin(G.t * 5) * 2; glow(() => halo(x, b, 15, '255,210,63', .6)); for (const [w, c] of [[6, INK], [3, '#ffd23f']]) { pline(x - 5, b - 5, x, b, c, w); pline(x, b, x + 5, b - 5, c, w); } };
  for (const [id, s] of activeSteps(p)) if (s.find && s.map === G.mapId) for (const [i, [x, y]] of s.spots.entries()) {
    const got = p.quests[id].n >> i & 1, next = !s.secs || i === nextSpot(p, id);
    if (Math.abs(X(x) - LW / 2) > LW / 2 + 30 || (got && !s.secs)) continue;
    ctx.globalAlpha = got || next ? 1 : .55; ctx.save(); ctx.translate(X(x), Y(y)); ctx.scale(1.4, 1.4); FINDS[s.find](0, 0, got); ctx.restore(); ctx.globalAlpha = 1;
    if (!got && next) chevron(X(x), Y(y) - 50);
  }
  const g = guide(p), gate = g?.way?.gate;
  if (gate) chevron(X(gate.x), Y(gate.y || GROUND) - 78);
  else if (g && g.map === G.mapId && !g.who && !questStep(p, g.id)?.find && !questStep(p, g.id)?.foe && g.x !== undefined) chevron(X(g.x), Y(g.y) - 78);
}
// The minimap follows the hero and shows only the land around them: gates, people and ledges. Chests, signs and monsters stay for the hero to find.
const MINI = { w: 132, h: 50, k: .085 }; // k: art pixels per world unit, so it shows about one and a half screens
function drawMinimap(map, p) {
  const th = TH(map.theme), head = runOf() ? 0 : 14, n = nightNow(th), mw = Math.max(MINI.w, head && tw(map.name) + (th.day ? 40 : 24)), h = MINI.h, k = MINI.k;
  const mx = LW - mw - 4, top = 6 + head, vw = (mw - 4) / k, vh = h / k, low = GROUND + 70 - vh;
  const x0 = clamp(G.cam + W / 2 - vw / 2, 0, map.w - vw), y0 = map.top ? clamp(G.camY + 330 - vh / 2, map.top - 40, low) : low;
  const px = v => hpx(mx + 2 + (v - x0) * k), py = v => hpx(top + (v - y0) * k);
  const grass = lt(th.grass, .35), soil = mix(th.dirt, INK, .12), gy = py(GROUND);
  enamel(mx, 4, mw, h + head + 4, 6, '#1b1a38f0', '#e0b878');
  if (head) ptxt(map.name, mx + mw / 2, 15, '#ffe9b8', 0.5, null);
  if (head && th.day) { // the hour: a sun or a moon
    const disc = (x, r, col) => { ctx.beginPath(); ctx.arc(x, 11.5, r, 0, 6.2832); ctx.fillStyle = col; ctx.fill(); };
    disc(mx + 11, 3.6, n < .5 ? '#ffd23f' : '#dfe6ff'); if (n >= .5) disc(mx + 13, 3, '#1b1a38');
  }
  ctx.save();
  ctx.beginPath(); ctx.roundRect(mx + 2, top, mw - 4, h, 4); ctx.clip();
  const sky = ctx.createLinearGradient(0, top, 0, top + h);
  [0, 1].forEach(i => sky.addColorStop(i, mix(lt(th.sky?.[i] || (i ? th.grass : th.stone), .08), THEMES.night.sky[i], n)));
  rect(mx, top, mw, h, sky);
  if (!th.stage && map.theme !== 'coast') { ctx.globalAlpha = .5; const s = stripArt(map.theme, 1), u = h * 1.5; for (let x = mx - (x0 * k * .4) % (s.w / s.h * u); x < LW; x += s.w / s.h * u) ctx.drawImage(s.cv, x, gy - u * .82, s.w / s.h * u, u); ctx.globalAlpha = 1; }
  // The ground is one body of earth with water in its pits. A ledge is a small turf of the same colours.
  rect(mx, gy - .5, mw, h, INK); rect(mx, gy, mw, h, soil); rect(mx, gy, mw, 1.5, grass);
  for (const [a, b] of map.pits || []) { rect(px(a), gy, (b - a) * k, h, '#1d5f86'); rect(px(a), gy + 1, (b - a) * k, 1, '#7fe3ee'); }
  for (const [x, a, b] of map.ropes) rect(px(x) - .5, py(a), 1, (b - a) * k, '#e8b878aa');
  for (const [x, y, w] of map.plats) { const l = px(x), t = py(y), n = Math.max(3, w * k); rect(l - .5, t - .5, n + 1, 4.5, INK); rect(l, t, n, 3.5, soil); rect(l, t, n, 1.5, grass); }
  if (G.rafts) for (const r of G.rafts) if (r.y < GROUND) rect(px(r.x), py(r.y), r.w * k, 2, '#ff8857');
  if (G.tide) for (const [x, w] of map.pads) rect(px(x), py(G.tide.y), w * k, 2, '#adff5d');
  const spot = (x, y, r, col) => { ctx.beginPath(); ctx.arc(x, y, r + 1, 0, 6.2832); ctx.fillStyle = INK; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fillStyle = col; ctx.fill(); };
  if (arenaBoss()) { const x = px(map.arena); rect(x, gy - 11, 1, 11, '#ffdb87'); rect(x + 1, gy - 11, 6, 4, '#f04a47'); }
  for (const q of map.portals) if (shown(q)) {
    const x = px(q.x), y = py(q.y || GROUND) - 4.5;
    for (const [r, col] of [[1, INK], [0, '#66b8ff'], [-1.1, '#eafaff']]) { ctx.beginPath(); ctx.ellipse(x, y, 2.6 + r, 4 + r, 0, 0, 6.2832); ctx.fillStyle = col; ctx.fill(); }
  }
  for (const n of map.npcs || []) if (shown(n) && !FOLK[n.id]?.sign) spot(px(n.x), py(n.y || GROUND) - 3, 1.7, '#7dff9b');
  for (const m of G.mons) if (!m.dead && !m.lurk && m.d.boss) spot(px(m.x), py(m.y) - 4, 2.6, '#ff5f68');
  if (G.hunt && !G.hunt.spec.rooms && G.hunt.stage < 0 && G.mapId === G.hunt.spec.field) {
    const ax = px(G.hunt.spec.altarX), ay = py(GROUND) - 5, ar = 3.8 + Math.sin(G.t * 6) * 0.8;
    glow(() => halo(ax, ay, 8, '214,148,255', 0.72));
    ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(ax, ay - ar - 1); ctx.lineTo(ax + ar + 1, ay); ctx.lineTo(ax, ay + ar + 1); ctx.lineTo(ax - ar - 1, ay); ctx.fill();
    ctx.fillStyle = huntRitualOpen(G.hunt) || huntReadyForRitual(G.hunt) ? '#ffe48a' : '#d898ff';
    ctx.beginPath(); ctx.moveTo(ax, ay - ar); ctx.lineTo(ax + ar, ay); ctx.lineTo(ax, ay + ar); ctx.lineTo(ax - ar, ay); ctx.fill();
  }
  const g = !G.hunt && guide(p), mark = g && (g.map === G.mapId ? [g.x, g.y] : g.way?.gate && [g.way.gate.x, g.way.gate.y || GROUND]);
  if (mark && mark[0] !== undefined) { // where the goal is, or the gate that leads there, once it is near enough to be on the minimap
    const gx = px(mark[0]), gy = py(mark[1]) - 5, gem = (r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(gx, gy - r); ctx.lineTo(gx + r, gy); ctx.lineTo(gx, gy + r); ctx.lineTo(gx - r, gy); ctx.fill(); }, r = 3.4 + .8 * Math.sin(G.t * 6);
    glow(() => halo(gx, gy, 9, '255,210,63', .8)); gem(r + 1, INK); gem(r, '#ffd23f');
  }
  const x = px(p.x), y = py(p.y) - 3, beat = (G.t * .9) % 1;
  ctx.strokeStyle = `rgba(255,233,130,${1 - beat})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 3 + beat * 6, 0, 6.2832); ctx.stroke();
  spot(x, y, 2.4, '#ffe14d');
  // The land fades out where the map goes on.
  for (const [more, edge, dir] of [[x0 > 1, mx + 2, 1], [x0 < map.w - vw - 1, mx + mw - 2, -1]]) if (more) {
    const g = ctx.createLinearGradient(edge, 0, edge + dir * 20, 0); g.addColorStop(0, '#1b1a38'); g.addColorStop(1, '#1b1a3800');
    rect(dir > 0 ? edge : edge - 20, top, 20, h, g);
  }
  ctx.restore();
  return { mx, bottom: top + h + 4 };
}
const SLOT = 28;
// One slot of the action bar: an icon, its key and a light rim. Words stay in the Skills menu.
function slot(x, y, key, paint, { base = '#2b2f58e6', rim = '#8187b7', dim = false, lit = false } = {}) {
  if (lit) glow(() => halo(x + SLOT / 2, y + SLOT / 2, 23, '255,196,84', .4 + .12 * Math.sin(G.t * 6)));
  enamel(x, y, SLOT, SLOT, 5, lit ? '#8a5136' : base, lit ? '#ffe47d' : rim);
  rect(x + 4, y + 2, SLOT - 8, .7, '#ffffff30');
  if (dim) ctx.globalAlpha = .28;
  paint(x + SLOT / 2, y + SLOT / 2);
  ctx.globalAlpha = 1;
  if (key) keycap(key, x - 1, y - 3, dim ? '#a7a3bd' : '#ffe18b');
}
function slotMeter(x, y, f, col) { rect(x + 4, y + SLOT - 4, (SLOT - 8) * clamp(f, 0, 1), 1.6, col); }
function slotWait(x, y, left, whole) { // the shade drains as the power comes back
  ctx.save(); ctx.beginPath(); ctx.roundRect(x + 1, y + 1, SLOT - 2, SLOT - 2, 4); ctx.clip();
  rect(x, y, SLOT, SLOT * clamp(left / whole, 0, 1), '#0b0e22cc'); ctx.restore();
  ptxt(left < 1 ? left.toFixed(1) : Math.ceil(left), x + SLOT / 2, y + 19, '#fff2b0', .5);
}
function abilitySlot(p, own, x, y) {
  const ranger = p.cls === 'ranger', spent = ranger && !!p.hop;
  const hot = p.brace && p.deflectT > 0, surge = p.surgeT > 0, counter = p.riposteT > 0;
  const lit = p.brace || p.gather || surge || counter || (ranger && !p.ground && !p.rope && !spent);
  const trim = hot || counter ? '#ffdf70' : surge ? '#e7a5ff' : '#72f7e0';
  slot(x, y, own.key, (cx, cy) => blit(iconArt(own.icon), cx, cy + 1), { base: lit ? '#234368' : undefined, rim: lit ? trim : undefined, dim: spent });
  if (p.gather) slotMeter(x, y, p.gatherT / GATHER.time, '#95f8ff');
  else if (surge) slotMeter(x, y, p.surgeT / GATHER.surge, trim);
  else if (counter) slotMeter(x, y, p.riposteT / BRACE.riposte, trim);
  else if (p.cdT.brace > 0) slotWait(x, y, p.cdT.brace, BRACE.rest);
}
function drawRun(h) {
  const count=h.spec.rooms.length, left=roomFoes(), sealed=!h.done && roomSealed();
  const color=sealed?'#ffac8f':'#85ffdc';
  const goal=h.done?'Exit open':!sealed?'Door open':G.map.arena?'Beat the boss':left?left+(left===1?' foe':' foes'):'Light the beacons';
  const time=clock(h.t), mode=(h.deep?'Deep ':'')+(h.allies?'Party':'Solo');
  const inBossFight=inArena() && G.mons.some(m=>m.d.boss && !m.dead); // the bar of a boss needs the room
  const w=Math.max((G.map.waves||G.map.beacons) && !inBossFight?204:174,tw(G.map.name)+tw(mode)+tw(time)+36); // room for title, mode pill and clock
  enamel(5,5,w,47,5,h.deep?'#221028f0':'#15192eed',h.deep?'#df6896':'#bb825a');
  ptxt(G.map.name,11,17,h.deep?'#ffd0e4':'#ffe49f',0,null);
  const mw = tw(mode)+8, mx = w - tw(time) - mw - 8;
  enamel(mx,8,mw,11,3,h.deep?'#5a1838':h.allies?'#1a435a':'#2d2b4e',h.deep?'#ff9ac2':h.allies?'#72e0f0':'#9a8ab8');
  ptxt(mode,mx+mw/2,16,h.deep?'#ffe2ef':h.allies?'#c8fbff':'#e6e0ff',.5,null);
  ptxt(time,w-2,17,'#fff',1,null);
  rect(11,21,w-12,.65,h.deep?'#7a385a':'#655565');
  ptxt('Room '+(h.room+1)+'/'+count,11,32,'#f2f1ff',0,null);
  ptxt(goal,66,32,color,0,null);
  ptxt(h.lives+(h.lives===1?' try':' tries'),w-2,32,'#ffdad3',1,null);
  for (let i=0;i<count;i++) {
    const dx=46/count;
    rect(11+i*dx,38,dx-2,4,h.done||i<h.room?(h.deep?'#ff86b6':'#7fd9c4'):i===h.room?'#ffce69':'#555779');
  }
  if (G.map.waves && sealed && !inBossFight) ptxt('Wave '+(h.wave+1)+'/'+(G.map.waves.length+1),62,45,'#ffce69',0,null);
  if (G.map.beacons && sealed) ptxt('Beacon '+h.lit+'/'+G.map.beacons.length+(h.lit && unlit() ? ' · '+Math.ceil(h.burn)+'s' : ''),62,45,'#ffce69',0,null);
  ptxt('T Leave run',w-2,45,'#d8d9f6',1,null);
  let nextY = 56;
  if (h.done) {
    const reward='+'+h.coins+' coins · 1 Crystal', head=mode+' clear · '+h.falls+' KO';
    const rw = Math.max(w,tw(reward)+44,tw(head)+44), rh = h.prize?51:38;
    enamel(5,56,rw,rh,5,'#13283cee','#ffd281');
    enamel(12,62,23,25,7,'#553454','#ffc464');
    ptxt(h.rank,24,81,'#ffdb75',.5,INK,2,true);
    ptxt(head,42,70,'#97ffdb',0,null);
    ptxt(reward,42,84,'#fff0cc',0,null);
    if (h.prize) ptxt('First clear · Epic '+h.prize,12,100,'#e6b5ff',0,null);
    nextY = 60 + rh;
  }
  if (h.allies) { // compact party frames under the run card
    for (const [i, a] of h.allies.entries()) {
      const py = nextY + i * 24, active = a.swing > 0 || a.leapT > 0, spec = COMPANIONS[a.compId];
      const accent = spec?.color || (a.cls === 'knight' ? '#ffbe5c' : a.cls === 'ranger' ? '#6ff2c4' : '#c89eff');
      const casting = a.swing > 0 && (a.motion === 'cast' || a.motion === 'lift');
      enamel(5, py, 128, 21, 5, '#131c34e6', active ? accent : '#5685a6');
      ctx.save();
      ctx.beginPath(); ctx.arc(16, py + 10.5, 8.2, 0, Math.PI * 2); ctx.fillStyle = '#244b62'; ctx.fill();
      ctx.strokeStyle = accent; ctx.lineWidth = 1.1; ctx.stroke(); ctx.clip();
      ctx.translate(15.5, py + 27); ctx.scale(.54, .54);
      blit(heroOf(a, 'idle', 0), 0, 0); ctx.restore();
      ptxt(a.name || CLASSES[a.cls].name, 28, py + 10, '#eefaff', 0, null);
      ptxt('Lv ' + a.lvl + (a.leapT > 0 ? ' · Leap' : casting ? ' · ' + (spec?.skill || 'Skill') : a.swing > 0 ? ' · Strike' : ' · Ready'), 28, py + 18, active ? '#ffe896' : '#8fd0e6', 0, null);
    }
  }
}
const short = n => n < 1e5 ? `${n}` : n < 1e6 ? `${Math.floor(n / 1e3)}k` : `${(n / 1e6).toFixed(1)}m`;
function drawHud() {
  const p = G.p, c = CLASSES[p.cls], map = G.map, y = LH - 40, need = xpNeed(p.lvl), xp = p.lvl >= MAX_LVL ? 1 : p.xp / need;
  // Experience runs along the foot of the screen, in ten steps.
  rect(0, LH - 5, LW, 5, '#14122a'); rect(0, LH - 4, LW * xp, 3, '#f2a81d'); rect(0, LH - 4, LW * xp, 1, '#ffe483');
  for (let i = 1; i < 10; i++) rect(Math.round(LW * i / 10), LH - 5, 1, 5, '#14122a');
  // The hero: face, level, coins, health and magic.
  enamel(4, y, 190, 31, 8, '#1f1e40e8', '#e0b878');
  ctx.save();
  ctx.beginPath(); ctx.arc(20, y + 15.5, 13, 0, Math.PI * 2); ctx.fillStyle = '#388989'; ctx.fill();
  ctx.strokeStyle = '#ffe391'; ctx.lineWidth = 1.45; ctx.stroke(); ctx.clip();
  blit(heroOf(p, p.hurtT > .5 ? 'hurt' : 'idle', 0), 19, y + 47); ctx.restore();
  ptxt(`Lv ${p.lvl}`, 38, y + 14, '#ffe9a8', 0, null);
  blit(coinArt(0), 43, y + 27); ptxt(short(p.coins), 51, y + 26, '#ffd23f', 0, null);
  bar(88, y + 4, 101, p.hp / p.maxHp, '#d93a4c', `${Math.ceil(p.hp)}/${p.maxHp}`);
  bar(88, y + 16, 101, p.mp / p.maxMp, '#2f7fe0', `${Math.floor(p.mp)}/${p.maxMp}`);
  const choice = canAdvance(p) || (p.adv && p.lvl >= traitLevel(p) && !p.trait);
  if (choice || p.sp + pointsLeft(p)) { // the K key lights up when the hero has something to choose or to spend
    const rgb = choice ? '255,210,63' : '126,255,150';
    glow(() => halo(30, y + 2, 13, rgb, .45 + .25 * Math.sin(G.t * 5)));
    keycap('K', 24.5, y - 4, choice ? '#ffd23f' : '#9dffb0');
  }
  const order = Object.keys(KEYS), skills = c.skills.filter(s => s.key).sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key)); // keyboard order
  const step = SLOT + 2, sy = y + 3, left = LW - 4 - step * (skills.length + 5) + 2, at = i => left + i * step;
  const sign = (x, el) => { if (el) signBadge(el, x + SLOT - 5, sy + SLOT - 5, 4.6); }; // the element this slot strikes with
  slot(at(0), sy, ' ', (cx, cy) => blit(gearArt('weapon', p.eq.weapon.t, null, weaponIcon(p)), cx, cy + 1)); sign(at(0), strikeElement(p));
  skills.forEach((sk, i) => {
    const x = at(i + 1), key = keyName(sk), locked = !p.skills[sk.id], wait = locked ? 0 : p.cdT[sk.id], can = !locked && wait <= 0 && p.mp >= skillCost(p, sk);
    const link = sk.key === 'D' && p.linkT > 0, charged = (p.path === 'lord' && key === 'C' && p.momentum >= 1) || (p.path === 'paladin' && key === 'V' && p.radiant);
    slot(x, sy, key, (cx, cy) => blit(iconArt(skillIcon(p, sk)), cx + 1, cy + 1), { dim: locked, lit: can && (link || charged) });
    if (locked) ptxt(sk.lvl, x + SLOT / 2, sy + 19, '#d5d3ea', .5);
    if (can && link) slotMeter(x, sy, p.linkT / EVADE.window, '#ffea7d');
    if (p.path === 'lord' && key === 'C') slotMeter(x, sy, p.momentum, '#ff8a4d');
    if (wait > 0) slotWait(x, sy, wait, skillCooldown(p, sk)); else if (!locked) sign(x, strikeElement(p, sk));
  });
  const n = skills.length + 1, flash = p.dashFlash > 0 ? clamp(p.dashFlash / 0.5, 0, 1) : 0;
  if (flash) glow(() => halo(at(n) + SLOT / 2, sy + SLOT / 2, 24, '114,255,244', .68 * flash));
  slot(at(n), sy, '→→', (cx, cy) => blit(iconArt('evade'), cx, cy + 1), { base: '#196273', rim: flash ? '#fff4b0' : '#5adde2', dim: p.airDash });
  ['hp', 'mp'].forEach((pot, i) => {
    const x = at(n + 1 + i);
    slot(x, sy, `${i + 1}`, (cx, cy) => blit(itemArt(pot), cx, cy + 7), { base: '#263d58e6', dim: !p.inv[pot] });
    ptxt(p.inv[pot], x + SLOT - 2, sy + SLOT - 1, '#ffffff', 1);
    if (p.cdT[pot] > 0) slotWait(x, sy, p.cdT[pot], TONIC_CD);
  });
  abilitySlot(p, ABILITY[p.cls], at(n + 3), sy);
  drawCombatHud(p, y - 3, LW - 126);
  if (runOf()) drawRun(G.hunt);
  else coastArt.mapLabel(map);
  if (G.tide) kelpArt.meter();
  const { mx, bottom } = drawMinimap(map, p), atWell = map.theme === 'tidewell' && p.story.ending; // the right bank belongs to the Giant's health bar
  const gx = atWell ? 7 : LW - 6, gy = atWell ? 15 : bottom + 12, al = atWell ? 0 : 1;
  const wait = map.hub ? G.returnTrip?.ttl : p.combatT; // T: how long the way back stays open, or how long a fight still holds the hero
  if (wait > 0 && !runOf()) ptxt('T ' + Math.ceil(wait) + 's', mx + 6, bottom - 4, map.hub && wait > 10 ? '#ffe9b8' : '#ffa88c', 0);
  if (!G.hunt) drawGoal(p, gx, gy, al); else if (!runOf()) ptxt('★ ' + huntGoal(G.hunt), gx, gy, '#ffd579', al);
  if (p.story.vesper) ptxt(p.echoT > 0 ? 'Echo ' + Math.ceil(p.echoT) : 'Echo', LW - 8, y - 34, p.echoT > 0 ? '#7a96a8' : '#8ff5e6', 1);
  const bosses = G.mons.filter(m => m.d.boss && inArena() && m.seal?.phase !== 'calm').sort((a, b) => a.x - b.x), boss = bosses[0]?.seal?.lead || bosses[0];
  const barX = runOf() ? (LW + 24) / 2 : LW / 2; // beside the run card
  const twinPair = bosses.length === 2 && bosses[0].seal?.rite === 'twins';
  if (twinPair) {
    const tcx = barX;
    drawTwinBars(bosses, tcx);
    drawPoise(boss, tcx - 133, 30, 266);
    if (boss?.seal) drawBossCue(bossCue(boss), tcx);
    bosses.forEach((b, i) => elementPill(b.d.el, tcx + (i ? 72 : -72), 59, true));
    const openTwin = bosses.find(b => b.seal?.phase === 'open');
    if (openTwin && (X(openTwin.x) < 42 || X(openTwin.x) > LW - 42 || Math.abs(openTwin.x - p.x) > 210)) {
      const goLeft = openTwin.x < p.x, txt = goLeft ? `← ${openTwin.d.name.toUpperCase()} OPEN!` : `${openTwin.d.name.toUpperCase()} OPEN! →`;
      const aw = tw(txt) + 16, ax = goLeft ? 10 : LW - aw - 10, ay = 108 + Math.round(Math.sin(G.t * 8) * 2);
      glow(() => halo(ax + aw / 2, ay + 10, 44, '108,255,176', 0.34));
      enamel(ax, ay, aw, 20, 5, '#103b31f0', '#8affbe');
      ptxt(txt, ax + aw / 2, ay + 12, '#b8ffd6', 0.5, null);
      rect(ax + 5, ay + 15.5, (aw - 10) * clamp(openTwin.seal.left / (openTwin.seal.duration || 1), 0, 1), 2, '#8affbe');
    }
  } else {
    const bw = (260 - (bosses.length - 1) * 8) / (bosses.length || 1);
    bosses.forEach((b, i) => {
      const bx = barX - 130 + i * (bw + 8);
      const ph = BOSS_ADDS[b.type] ? bossPhase(b) : 0;
      bar(bx, 16, bw, b.hp / b.d.hp, b.d.tint ? `rgb(${b.d.tint})` : ph === 3 ? '#d93a4c' : ph === 2 ? '#e07a24' : '#d96a14', `${Math.max(0, Math.ceil(b.hp))}/${b.d.hp}`);
      drawPoise(b, bx, 27, bw);
      if (!ph) ptxt(b.d.name, bx + bw / 2, 13, '#ffffff', 0.5);
      else {
        for (const frac of [0.35, 0.7]) rect(bx + Math.round(bw * frac), 16, 1, 10, '#fff4cc');
        const liveAdds = b.intermission ? G.mons.filter(o => o.bossAdd && !o.dead && o.owner === b).length : 0;
        const tag = b.intermission ? `BARRIER ${liveAdds}` : ['PHASE I', 'PHASE II', 'PHASE III'][ph - 1];
        const tcol = b.intermission ? '#d8a6ff' : ['#c8d8f8', '#ffbe5c', '#ff7a8a'][ph - 1];
        const pw = tw(tag) + 10, nw = tw(b.d.name), l = bx + (bw - nw - 6 - pw) / 2; // the phase stands beside the name: past the end of the bar it would touch the minimap
        ptxt(b.d.name, l, 13, '#ffffff', 0);
        enamel(l + nw + 6, 3, pw, 12, 4, '#181a34e6', tcol);
        ptxt(tag, l + nw + 6 + pw / 2, 11.5, tcol, 0.5, null);
      }
    });
    if (boss?.seal) drawBossCue(bossCue(boss), barX);
    if (boss) elementPill(boss.d.el, barX, bossCue(boss) ? 59 : 33);
  }
  drawSignBanner(boss);
  const logY = y - (G.log.some(o => tw(o.s) > 440) ? 32 : 5); // a long line clears the flow bar and the active blooms
  G.log.forEach((o, i) => { ctx.globalAlpha = Math.min(1, Math.max(0, o.t)); ptxt(o.s, 8, logY - (G.log.length - 1 - i) * 10, o.c); });
  ctx.globalAlpha = 1;
}

function drawFamiliar() {
  const p = G.p, f = G.fam;
  if (!p?.fam || !f) return;
  const spec = FAMILIARS.find(o => o.id === p.fam);
  if (!spec) return;
  const x = X(f.x), y = Y(f.y), d = MON[spec.art], fly = !!d.fly;
  const bob = fly ? Math.sin(G.t * 5) * 4 : f.moving ? -Math.abs(Math.sin(f.ph * 12)) * 3.5 : 0;
  const fr = d.cast ? anim(f.moving ? 9 : 4, 8) : anim(f.moving ? 9 : 3, 4);
  const flip = f.face < 0;
  shadow(x, Y(p.y) + 1, 9);
  glow(() => halo(x, y - 12 + bob, 18, spec.id === 'cinder' ? '255,165,70' : '150,240,255', 0.24));
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(spec.id === 'cinder' ? 0.78 : 0.68, spec.id === 'cinder' ? 0.78 : 0.68);
  blit(mon(spec.art, fr), 0, 0, flip);
  if (spec.id === 'cinder') {
    ctx.scale(flip ? -1 : 1, 1);
    pline(1, -16, 12, -13, '#c41c3c', 2.5);
    panel(5, -15, 5, 6, '#ffbf29', '#773324', '#fff6aa');
  }
  ctx.restore();
}
function draw() {
  plates.length = 0;
  if (!G.p) return drawOpening();
  const p = G.p, id = G.map.theme, th = TH(id), sh = G.shake > 0 ? Math.ceil(G.shake * 14) : 0;
  CAM = hpx(G.cam * PXS); CAMY = hpx(G.camY * PXS);
  drawBack(id, th);
  ctx.save(); if (CAMY) ctx.translate(0, -CAMY); // the world layer of a tall map moves as one piece: Y() and GY stay world heights
  if (sh) ctx.translate(Math.round((hash(G.t * 60) - 0.5) * sh), Math.round((hash(G.t * 60 + 5) - 0.5) * sh));
  if (id === 'town') drawTown();
  if (id === 'bell') drawBellhaven();
  if (G.map.sea) wreckArt.banks();
  else if (G.tide) kelpArt.banks();
  else if (G.mapId === 'driftmoor') coastArt.harbor();
  else strip(groundArt(id), 1, GY - 8);
  if (G.mapId === 'slackwater') coastArt.wrecks();
  if (G.mapId === 'buoyline') coastArt.rigging();
  for (const [x,y,w] of G.map.plats) {
    if (x > G.cam + W + 20 || x + w < G.cam - 20) continue;
    if (G.map.sea) wreckArt.ledge(X(x),Y(y),wpx(w));
    else if (G.tide) kelpArt.ledge(X(x),Y(y),wpx(w));
    else if (id === 'coast') coastArt.deck(X(x),Y(y),wpx(w));
    else blit(platArt(id,wpx(w)),X(x),Y(y));
    if (G.map.pits && w<=140) {
      rect(X(x),Y(y),wpx(w),1.5,'#fff3af');
      for (const end of [x,x+w]) rect(X(end)-1,Y(y),2,4,'#ffcf66');
    }
  }
  if (th.flowers) for (let i = Math.floor(G.cam / 74) - 1, n = i + Math.ceil(W / 74) + 2; i < n; i++) { const k = hash(i + 8); if (k > 0.2 && !pitAt(i * 74 + hash(i + 21) * 50)) blit(flowerArt(k > 0.55 ? i & 3 : 4, Math.round(Math.sin(G.t * 2 + i))), X(i * 74 + hash(i + 21) * 50), GY); }
  const sway = i => th.tile === 'earth' ? Math.round(Math.sin(G.t * 2 + i)) : 0, kind = k => [0, 0, 1, 0, 2, 3, 0, 1][Math.floor(k * 8)];
  for (let i = Math.floor(G.cam / 52) - 1, n = i + Math.ceil(W / 52) + 2; i < n; i++) { const k = hash(i + 77); if (id !== 'coast' && hash(i + 8) > 0.25 && !pitAt(i * 52 + hash(i + 5) * 36)) blit(decoArt(id, kind(k), sway(i)), X(i * 52 + hash(i + 5) * 36), GY); }
  for (const [x, y, w] of G.map.plats) if (id !== 'coast' && x < G.cam + W + 40 && x+w > G.cam-40 && (!G.map.pits || w > 140)) for (let j = 0; j * 64 + 40 < w; j++) { const i = x + j * 7; blit(decoArt(id, kind(hash(i + 3)), sway(i)), X(x + 18 + j * 64 + hash(i) * 26), Y(y)); }
  if (th.flowers && th.cloud) for (let i = Math.floor(G.cam / 240) - 1, n = i + Math.ceil(W / 240) + 2; i < n; i++) { // butterflies
    const x = X(i * 240 + hash(i + 3) * 180 + Math.sin(G.t * 0.6 + i * 2) * 40), y = GY - 16 - Math.round(hash(i + 9) * 50 + Math.sin(G.t * 1.7 + i) * 8), c = ['#ffe27a', '#ff9fbd', '#9fdcff', '#ffffff'][i & 3], open = anim(7, 2, i) ? 2 : 1;
    blit(critterArt('fly', open - 1, c), x, y);
  }
  for (const [x, top, bot] of G.map.ropes) if (visible(x,20)) blit(ropeArt(wpx(bot) - wpx(top)), X(x), Y(top));
  if (G.map.arena && visible(G.map.arena,140)) arenaStandard();
  for (const q of G.map.portals) if (shown(q) && visible(q.x, q.ferry ? 400 : 146)) drawPortal(q);
  if (G.returnTrip) drawPortal({ x: G.map.start, returning: true, to: G.returnTrip.id });
  if (G.hunt && !G.hunt.spec.rooms && G.hunt.stage < 0 && G.mapId === G.hunt.spec.field && visible(G.hunt.spec.altarX, 120)) drawHuntAltar(G.hunt);
  if (p && !G.hunt) drawQuestMarks(p);
  for (const n of G.map.npcs || []) if (shown(n) && (visible(n.x, 110) || n.id === 'cinder')) drawNpc(n);
  for (const c of G.map.chests || []) if (visible(c.x, 50)) drawChest(c);
  if (runOf()) for (const [i, [x, y]] of (G.map.beacons || []).entries()) if (visible(x, 40)) drawBeacon(X(x), Y(y), i, G.hunt);
  const sleeping = G.sleeping;
  if (sleeping) {
    const x = X(sleeping.x), y = Y(sleeping.y), t = G.t - sleeping.since;
    shadow(x,y,49);
    ctx.save(); ctx.translate(x,y); ctx.scale(sleeping.face,1+.018*Math.sin(t*3));
    blit(mon('dragon',Math.min(3,Math.floor(t*7)),'sleep'),0,0);
    ctx.restore();
  }
  for (const d of G.drops) if (visible(d.x, 28)) drawDrop(d);
  for (const m of G.mons) if (m.seal && inArena()) drawSeal(m);
  for (const m of G.mons) if (visible(m.x, 114)) drawMon(m);
  for (const m of G.mons) if ((m.intermission || m.seal?.lead?.intermission) && inArena()) drawIntermissionDome(m);
  // Keep the hero and companions visible as they dash through the wall.
  for (const h of G.haz) if (h.art === 'fire') breathWall(X(h.x),h);
  for (const o of G.fx) if (behindHero(o)) drawFx(o);
  for (const [i, a] of (runOf()?.allies || []).entries()) drawAlly(a, i, runOf().allies);
  drawFamiliar();
  if (p) { drawHero(p); nameplate(p.name || CLASSES[p.cls].name, X(p.x), Y(p.y)); }
  if (flooded()) drawFlood();
  if (G.tide) kelpArt.surface();
  else if (G.map.pits) drawPits();
  if (G.map.sea) wreckArt.front();
  for (const s of G.shots) drawShot(s);
  for (const h of G.haz) if (h.art !== 'fire') drawHaz(h);
  for (const o of G.fx) if (!behindHero(o)) drawFx(o);
  for (const m of G.mons) if (m.sign && inArena()) drawSignFront(m);
  drawParts(); drawTexts();
  ctx.restore();
  const n = nightNow(th);
  drawNight(id, n);
  if (n < 1) { ctx.globalAlpha = 1 - n; drawAmbient(th); ctx.globalAlpha = 1; }
  if (n) { ctx.globalAlpha = n; drawAmbient({ ambient: 'firefly' }); ctx.globalAlpha = 1; }
  if (runOf()?.deep) { // deep run atmosphere: subtle abyssal plum-crimson edge vignette & drifting violet motes
    const v = ctx.createRadialGradient(LW / 2, LH / 2, LW * .28, LW / 2, LH / 2, LW * .68);
    v.addColorStop(0, 'rgba(32,8,34,0)'); v.addColorStop(.72, 'rgba(48,12,44,.16)'); v.addColorStop(1, 'rgba(68,14,48,.38)');
    rect(0, 0, LW, LH, v);
    const t = G.t, wrap = (n, m) => ((n % m) + m) % m;
    for (let i = 0; i < 14; i++) {
      const x = Math.round(wrap(hash(i * 9) * 860 - CAM * .8 + Math.sin(t * 1.1 + i) * 10, 680) - 20);
      const y = Math.round(wrap(hash(i + 17) * 310 - t * (9 + hash(i) * 8), 310));
      rect(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, i % 2 ? '#ff98c4' : '#c688ff');
      if (i % 4 === 0) glow(() => halo(x, y, 6, '220,96,164', .34));
    }
  }
  if (G.washT > 0) { // cold undertow vignette when deep water takes half the hero's health
    const a = ease(clamp(G.washT / 0.55, 0, 1));
    const v = ctx.createRadialGradient(LW / 2, LH / 2, LW * .24, LW / 2, LH / 2, LW * .66);
    v.addColorStop(0, 'rgba(18,74,112,0)'); v.addColorStop(.72, `rgba(24,112,158,${.24 * a})`); v.addColorStop(1, `rgba(176,34,64,${.42 * a})`);
    rect(0, 0, LW, LH, v);
  }
  if (p) { drawVeil(); drawHud(); }
  const sinkK = G.sinkT !== undefined ? (G.t - G.sinkT) / 0.48 : 2;
  if (p && sinkK < 1) { // water-plunge iris when a sink pulls the hero down
    const x = X(p.x), y = Y(p.y) - CAMY - 20, radius = Math.hypot(Math.max(x, LW - x), Math.max(y, LH - y));
    ctx.fillStyle = '#07243d'; ctx.beginPath(); ctx.rect(0, 0, LW, LH);
    ctx.arc(x, y, 24 + ease(sinkK) * radius, 0, Math.PI * 2); ctx.fill('evenodd');
    ctx.strokeStyle = `rgba(128,248,255,${.8 * (1 - sinkK)})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, 24 + ease(sinkK) * radius, 0, Math.PI * 2); ctx.stroke();
  } else {
    const k = (G.t - G.irisT) / 0.36;
    if (p && k < 1) {
      const x = X(p.x), y = Y(p.y) - CAMY - 20, radius = Math.hypot(Math.max(x, LW - x), Math.max(y, LH - y));
      ctx.fillStyle = '#14101e'; ctx.beginPath(); ctx.rect(0, 0, LW, LH);
      ctx.arc(x, y, 32 + ease(k) * radius, 0, Math.PI * 2); ctx.fill('evenodd');
    }
  }
}
