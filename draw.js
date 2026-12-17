'use strict';
// Leafbound rendering. Coordinates are art pixels on the 1280x720 canvas.

let CAM = 0; // camera, in art pixels
const X = v => hpx((v - G.cam) * PXS), Y = v => hpx(v * PXS);
const visible = (x, margin) => x >= G.cam - margin && x <= G.cam + W + margin;
const anim = (fps, n, o = 0) => Math.floor(G.t * fps + o) % n;
function strip(s, par, y) { const o = ((hpx(G.cam * PXS * par) % s.w) + s.w) % s.w; ctx.drawImage(s.cv, -o, y, s.w, s.h); ctx.drawImage(s.cv, s.w - o, y, s.w, s.h); }
function shadow(x, y, r) { ctx.fillStyle = 'rgba(20,16,30,.26)'; ctx.beginPath(); ctx.ellipse(x, y + 0.5, r, 1.8, 0, 0, 6.2832); ctx.fill(); }
function panel(x, y, w, h, f, edge = INK, hi) { rect(x + 1, y, w - 2, h, edge); rect(x, y + 1, w, h - 2, edge); rect(x + 1, y + 1, w - 2, h - 2, f); if (hi) rect(x + 2, y + 1, w - 4, 1, hi); }
function hint(s, x, y) { // speech bubble above something you can use
  const w = tw(s) + 9, by = y + Math.round(Math.sin(G.t * 5));
  panel(x - (w >> 1), by - 12, w, 13, '#fffdf5'); rect(x - 1, by, 3, 1, '#fffdf5'); rect(x - 1, by + 1, 3, 1, INK); rect(x, by + 1, 1, 1, '#fffdf5'); rect(x, by + 2, 1, 1, INK);
  ptxt(s, x, by - 3, INK, 0.5, null);
}

// ---------- backdrop ----------
function drawBack(id, th) {
  const t = G.t, cam = G.cam * PXS;
  ctx.drawImage(skyArt(id).cv, 0, 0, LW, LH);
  if (th.moon) { for (let i = 0; i < 12; i++) if (Math.sin(t * 2 + i * 1.7) > 0.6) rect(Math.floor(hash(i * 5) * LW), Math.floor(hash(i * 5 + 50) * 190), 1, 1, '#ffffff'); if (id === 'peak' && (t * 0.23) % 1 < 0.02) rect(0, 0, LW, LH, 'rgba(220,230,255,.25)'); }
  if (th.far === 'hills') strip(stripArt(id, 2), 0.05, 0);
  if (th.cloud && !th.moon) for (let i = 0; i < 3; i++) { // far birds
    const span = LW + 60, x = Math.round((((i * 250 + t * (9 + i * 2) - cam * 0.06) % span) + span) % span) - 30, y = 52 + i * 21 + Math.round(Math.sin(t * 0.8 + i) * 4), w = anim(3, 2, i) ? -1 : 1;
    ctx.globalAlpha = 0.55; blit(critterArt('bird', w < 0 ? 1 : 0), x, y); ctx.globalAlpha = 1;
  }
  if (th.cloud) for (let i = 0; i < 8; i++) {
    const far = i & 1, span = LW + 200, x = (((i * 163 + t * (far ? 2.5 : 6) - cam * (far ? 0.04 : 0.1)) % span) + span) % span - 100;
    blit(cloudArt(id, far ? 2 : i % 4 ? 1 : 0), Math.round(x), (far ? 108 : 46) + Math.round(hash(i) * 50));
  }
  if (th.far === 'hills') {
    ctx.save();
    ctx.globalAlpha = 0.79;
    if (id === 'town') blit(landmarkArt(id), 337 - hpx(cam * 0.105), 212);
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
  if (th.far === 'cave') {
    const x = (id === 'depths' ? 327 : 366) - hpx(cam * 0.066);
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
  strip(stripArt(id, 0), 0.12, 0); strip(stripArt(id, 1), 0.3, 0);
  if (th.far === 'forest') glow(() => { ctx.fillStyle = 'rgba(255,255,200,.07)'; for (let i = 0; i < 5; i++) { const x = 80 + i * 140 - Math.round(cam * 0.2) % 140; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 46, 0); ctx.lineTo(x - 60, GY); ctx.lineTo(x - 126, GY); ctx.fill(); } });
  const fog = a => { const g = ctx.createLinearGradient(0, 120, 0, GY); g.addColorStop(0, `rgba(${th.fog},0)`); g.addColorStop(1, `rgba(${th.fog},${a})`); rect(0, 120, LW, GY - 120, g); };
  fog(0.5);
  if (th.roof) strip(roofArt(id), 0.5, 0);
  const giant = th.tree === 'giant';
  for (const far of [1, 0]) {
    const par = far ? 0.62 : 0.8, step = (far ? 150 : 185) * (giant ? 1.25 : 1), o = hpx(cam * par), first = Math.floor(o / step) - 1;
    for (let i = first; i < first + Math.ceil(LW / step) + 3; i++) {
      const seed = i * 7 + (far ? 0 : 3), x = Math.round(i * step + hash(seed) * step * 0.55) - o;
      if (th.tree === 'crystal') glow(() => halo(x, GY - 26, 46, ['127,227,255', '197,155,255', '143,255,216'][Math.abs(seed) % 4 % 3], 0.16 + 0.05 * Math.sin(t * 2 + seed)));
      blit(propArt(id, Math.abs(seed) % 4), x, GY + 2);
    }
    if (far) fog(0.22); // haze between the two rows of props
  }
  if (th.leaf) { const o = hpx(cam * 0.9); for (let i = Math.floor(o / 105) - 1, n = i + 9; i < n; i++) blit(bushArt(id, Math.abs(i) % 3), Math.round(i * 105 + hash(i + 31) * 60) - o, GY + 3); }
  if (th.far === 'hills') fog(0.18);
  if (giant) { strip(canopyArt(id, 0), 0.5, 0); strip(canopyArt(id, 1), 0.85, -6); }
}
function drawAmbient(th) { // drifting pixels in screen space, stateless
  const t = G.t, cam = CAM, wrap = (v, m) => ((v % m) + m) % m;
  if (th.ambient === 'petal') for (let i = 0; i < 16; i++) { const k = (t * 0.06 + hash(i)) % 1, x = Math.round(wrap(hash(i + 9) * 900 + t * 18 - cam * 0.9, 700) - 30), y = Math.round(k * 300 + Math.sin(t * 2 + i) * 8); blit(critterArt('petal', anim(4, 4, i), i % 3 ? '#ffc4d6' : '#ffffff'), x, y); }
  else if (th.ambient === 'firefly') for (let i = 0; i < 20; i++) { const x = Math.round(wrap(hash(i) * 1000 - cam * 0.95 + Math.sin(t * 0.7 + i) * 20, 700) - 30), y = Math.round(80 + hash(i + 4) * 200 + Math.cos(t * 0.9 + i * 2) * 14), a = Math.abs(Math.sin(t * 1.6 + i)); if (a > 0.3) { glow(() => halo(x, y, 7, '210,255,140', a * 0.7)); rect(x, y, 1, 1, '#f4ffc2'); } }
  else if (th.ambient === 'mote') for (let i = 0; i < 26; i++) { const x = Math.round(wrap(hash(i) * 1000 - cam * 0.9, 700) - 30 + Math.sin(t + i) * 5), y = Math.round(wrap(hash(i + 3) * 340 - t * (5 + hash(i) * 9), 300)); rect(x, y, 1, 1, i % 2 ? '#9fdcff' : '#c8a8ff'); if (i % 5 === 0) glow(() => halo(x, y, 5, '150,220,255', 0.5)); }
  else if (th.ambient === 'wind') for (let i = 0; i < 8; i++) { const k = (t * 0.5 + hash(i)) % 1, x = Math.round(k * 860 - 130), y = Math.round(60 + hash(i + 2) * 200), a = Math.sin(k * Math.PI) * 0.6; rect(x, y, 34, 1, `rgba(255,255,255,${a})`); rect(x + 30, y - 1, 12, 1, `rgba(255,255,255,${a})`); }
  else if (th.ambient === 'rain') { ctx.fillStyle = 'rgba(200,215,255,.4)'; for (let i = 0; i < 70; i++) { const x = Math.round(wrap(hash(i) * 800 - t * 120 - cam, 690) - 25), y = Math.round(wrap(hash(i + 7) * 400 + t * 500, 320)); ctx.fillRect(x, y, 1, 5); ctx.fillRect(x - 1, y + 5, 1, 4); } }
}

// ---------- world ----------
function drawBellhaven() {
  for (const [x, v] of [[335, 2], [1335, 1]]) blit(houseArt(v), X(x), GY + 1);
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
  glow(() => halo(center, GY - 124, 55, '255,160,60', 0.35 + 0.12 * Math.sin(G.t * 2)));
}
function drawTown() {
  for (const [x, v] of [[200, 0], [960, 1], [1440, 2]]) {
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
  for (const x of [330, 1240]) { glow(() => halo(X(x), GY - 70, 30, '255,220,140', 0.4)); blit(lampArt(), X(x), GY + 1); }
  blit(fenceArt(), X(512), GY + 1); blit(signArt('MEADOW'), X(1560), GY + 1);
}
function drawNpc(n) {
  const x = X(n.x), p = G.p, near = p && Math.abs(p.x - n.x) < 60 && p.y === GROUND;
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
    if (near) hint('↑ Browse outfits', x, GY-95);
  } else if (n.id === 'shop') {
    blit(stallArt(0), x, GY + 1); blit(folk('shop', anim(1.5, 2)), x, GY - 21); blit(stallArt(1), x, GY + 1);
    if (near) hint('↑ Trade', x, GY - 122);
  } else {
    blit(folk('elder', anim(1.5, 2)), x, GY);
    const mark = !p ? '' : canAdvance(p) ? '!' : !QUESTS[p.q.i] ? '' : p.q.st === 'new' ? '!' : questReady(p) ? '?' : '';
    ptxt('Elder Mira', x, GY - 60, '#ffffff', 0.5);
    if (mark) { const by = GY - 72 + Math.round(Math.sin(G.t * 5) * 2); glow(() => halo(x, by - 7, 16, '255,220,100', 0.5)); ptxt(mark, x, by, '#ffd23f', 0.5, INK, 2, true); }
    if (near) hint('↑ Talk', x, GY - (mark ? 94 : 72));
  }
}
function drawPortal(q) {
  const locked = G.p && G.p.lvl < q.level;
  const x = X(q.x), y = Y(q.y || GROUND), name = (q.returning ? 'T · ' : '') + (locked ? 'Lv ' + q.level + ' · ' : '') + MAPS[q.to].name, w = tw(name) + 10;
  glow(() => halo(x, y - 36, 44, '150,120,255', 0.28 + 0.06 * Math.sin(G.t * 3)));
  if (locked) ctx.globalAlpha = 0.47;
  blit(portalArt(anim(9, 6)), x, y + 1);
  ctx.globalAlpha = 1;
  // Put the label beside a high portal so it clears the top edge and the minimap.
  const high = y < 120, half = w >> 1;
  const lx = high ? x + (x < LW / 2 ? 1 : -1) * (half + 34) : clamp(x, half + 3 - CAM, wpx(G.map.w) - CAM - half - 3);
  const ly = high ? (lx + half >= LW - 126 || lx - half < 112 ? y - 19 : y - 60) : y - 96;
  panel(lx - half, ly, w, 13, '#9a6638', INK, '#b98252'); ptxt(name, lx, ly + 9, '#ffe9a8', 0.5, '#5a3d28');
  if (G.p && Math.abs(G.p.x - q.x) < 40 && Math.abs(G.p.y - (q.y || GROUND)) < 4) hint(locked ? 'Locked' : '↑ Enter', lx, high ? ly + 30 : ly - 6);
}
function drawChest(c) {
  const x = X(c.x), y = Y(c.y), open = G.p && G.p.chests.includes(c.id);
  shadow(x, y + 1, 13);
  if (!open) glow(() => halo(x, y - 10, 26, '255,220,120', 0.22 + 0.1 * Math.sin(G.t * 3)));
  blit(chestArt(open ? 1 : 0), x, y + 1);
  if (!open && G.p && Math.abs(G.p.x - c.x) < 34 && G.p.y === c.y) hint('↑ Open', x, y - 61);
}
function drawDrop(d) {
  if (d.t < 3 && Math.floor(d.t * 8) % 2) return; // blink before vanishing
  const still = d.vy === 0 && !d.got, x = X(d.x), y = Y(d.y) - (still ? 2 + Math.round(Math.sin(G.t * 4 + d.x) * 1.5) : 0);
  if (still) shadow(x, Y(d.y) + 1, 5);
  if (d.k === 'coin') blit(coinArt(anim(8, 4, d.x)), x, y);
  else if (d.k === 'gear') {
    const rgb = ['210,215,225', '110,220,120', '110,170,255', '200,130,255'][d.it.r];
    glow(() => { if (d.it.r && still) { rect(x - 2, y - 90, 5, 84, `rgba(${rgb},.22)`); rect(x - 1, y - 90, 3, 84, `rgba(${rgb},.3)`); } halo(x, y - 6, 15, rgb, 0.55 + 0.2 * Math.sin(G.t * 6)); });
    blit(gearArt(d.it.s, d.it.t), x, y);
  } else blit(itemArt(d.id), x, y);
}
const monSprite = m => mon(m.type, m.stun > 0 || m.cast > 0 ? 0 : Math.floor(m.ph * (m.d.fly || m.moving ? 7 : 3)) % 4, m.d.boss && m.bs !== 'walk' ? m.bs : '', m.d.elite, m.d.boss || m.hitT <= 0 ? 0 : m.hitT > 0.08 ? 1 : 2);
function drawSeal(m) {
  const q = m.seal;
  if (q.phase === 'open') {
    glow(() => halo(X(m.x), GY - 32, 78, '108,255,176', 0.36));
    return;
  }
  if (q.phase === 'quake') {
    const danger = q.left < 0.56;
    rect(0, GY, LW, 3, danger ? '#ff765b' : '#c0abff');
    for (let i = 0; i < LW; i += 24) {
      const h = 3 + (1 - q.left / q.duration) * 8;
      rect(i, GY - h, 2, h, danger ? '#ff8e73' : '#d1c1ff');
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
  ctx.save(); ctx.strokeStyle = '#c4baff'; ctx.lineWidth = 1.5;
  ctx.fillStyle = 'rgba(125,103,255,.17)';
  ctx.beginPath(); ctx.arc(X(m.x), Y(m.y)-34, 52, 0, Math.PI*2); ctx.fill(); ctx.stroke(); ctx.restore();
}
function cue(q) {
  if (!q) return 'Jump over the charge. Watch for lightning.';
  if (q.phase === 'open') return G.haz.some(h => h.k === 'bolt' && h.t > 0)
    ? 'Shield down! Step away from lightning' : 'Shield down! Attack now';
  if (q.phase === 'quake') {
    if (q.left <= 0.52) return 'Hold SPACE now!';
    return q.double ? 'Double quake! Prepare to jump twice' : 'Quake! Jump or climb to higher ground';
  }
  if (q.phase === 'lure') {
    if (onSeal(G.p,q)) return 'Stay here until the mark locks';
    return (G.p.x < q.x ? 'Move right' : 'Move left') + ' to the golden seal';
  }
  if (q.phase === 'charge' || q.left < 0.2) return 'Hold SPACE now!';
  return q.locked ? 'Locked! Wait for the jump cue' : 'Missed! Dodge the impact';
}
function drawBossCue(q) {
  const text = cue(q), w = Math.max(206, tw(text)+24);
  const accent = q.phase === 'open' ? '#96ffbf' : text.startsWith('Hold') ? '#ff9374' : '#ffd579';
  panel((LW-w)/2, 31, w, 24, '#272648', INK, '#786c9f');
  ptxt(text, LW/2, 44, accent, 0.5);
  rect((LW-w)/2+5, 48, (w-10)*Math.max(0,q.left/q.duration), 2, accent);
}
function drawMon(m) {
  const d = m.d, s = monSprite(m), x = X(m.x), y = Y(m.y), top = y - wpx(d.h);
  shadow(x, d.fly ? GY + 1 : y + 1, Math.round(wpx(d.w) * (d.fly ? 0.3 : 0.42)));
  if (d.elite) glow(() => halo(x, y - (wpx(d.h) >> 1), wpx(d.w), '255,200,90', 0.24 + 0.08 * Math.sin(G.t * 4)));
  blit(m.hitT > 0.07 ? flashOf(s) : s, x - (m.hitT > 0 ? m.face : 0) + (m.cast > 0 ? anim(24, 2) : 0), y, m.face < 0);
  if (m.markUntil > G.t) {
    ctx.save(); ctx.translate(x, top - (d.boss ? 12 : 30)); ctx.scale(0.7,0.7);
    ctx.rotate(G.t * 2); blit(iconArt('shuriken'),0,0); ctx.restore();
  }
  if (m.ice > 0) {
    ctx.save(); ctx.globalAlpha = 0.58;
    panel(x - 14, top + 1, 28, y - top, '#91eaff', '#ecffff', '#e1fffa'); ctx.restore();
  }
  if (m.plan?.warn > 0 || m.cast > 0) {
    const tx = X(m.plan?.x ?? m.aimX), ty = Y(m.plan?.y ?? m.aimY);
    const color = anim(5, 2) ? '#ff8063' : '#ffe487';
    if (m.plan) {
      for (let j = 1; j < 10; j++) rect(x + (tx - x) * j / 10, y + (ty - y) * j / 10 - 2, 3, 1.5, color);
    }
    if (m.plan || d.shot.lob || d.shot.aim) {
      ctx.beginPath(); ctx.ellipse(tx, ty - 1, 12, 3, 0, 0, Math.PI * 2);
      ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }
  if (m.cast > 0 || m.plan?.warn > 0) ptxt('!', x, top - (m.hp < d.hp || d.elite ? 24 : 3), '#ff5d6c', 0.5, INK, 2); // about to fire
  if (m.stun > 0) for (let i = 0; i < 3; i++) ptxt('★', x + Math.round(Math.cos(G.t * 6 + i * 2.1) * 12), top - 2 + Math.round(Math.sin(G.t * 6 + i * 2.1) * 3), '#ffd23f', 0.5);
  if ((m.hp < d.hp || d.elite) && !d.boss) {
    const bw = d.elite ? 40 : 26, w = Math.max(1, Math.round(bw * m.hp / d.hp)), bx = x - (bw >> 1);
    panel(bx - 1, top - 10, bw + 2, 5, '#4a2030'); rect(bx, top - 9, w, 3, '#ff5d6c'); rect(bx, top - 9, w, 1, '#ffb3ba');
    ptxt(d.elite ? `★ ${d.name}` : `Lv${d.lvl} ${d.name}`, x, top - 13, d.elite ? '#ffd23f' : '#ffffff', 0.5);
  }
}
const heroOf = (p, st, f, upper = false) => hero(p.cls, st, f, p.eq.weapon?.t || 0, p.path || p.adv, visibleArmor(p), upper);
function drawPose(p) {
  const show = s => blit(s, 0, 0, p.face < 0);
  if (p.rope) return show(heroOf(p, 'climb', Math.floor(p.y / 12) & 1));
  if (p.dash > 0 && p.path === 'lord') {
    show(actors.spiritDeer(1 + anim(18, 8)));
    return blit(heroOf(p, 'ride', 0), -3 * p.face, -21 + Math.round(Math.sin(G.t * 28)), p.face < 0);
  }
  if (p.dash > 0) return show(heroOf(p, 'cast', SWING_F >> 1));
  const move = !p.ground ? 'jump' : Math.abs(p.vx) > 10 ? 'run' : 'stance';
  const frame = move === 'jump' ? (p.vy < -320 ? 0 : p.vy < -65 ? 1 : p.vy < 190 ? 2 : 3)
    : move === 'run' ? Math.floor(p.stride / 11) % RUN_F : 0;
  if (p.swing > 0) {
    show(actors.footwork(p.cls, move, frame, p.eq.weapon?.t || 0, p.path || p.adv, visibleArmor(p)));
    const swing = Math.min(SWING_F - 1, Math.floor((1 - p.swing / SWING) * SWING_F));
    return show(heroOf(p, p.big ? 'cast' : 'atk', swing, true));
  }
  if (p.hurtT > 0.75) return show(heroOf(p, 'hurt', 0));
  if (move !== 'stance') return show(heroOf(p, move, frame));
  const blink = (G.t * 0.9) % 3.4 < 0.14;
  show(heroOf(p, blink ? 'blink' : 'idle', blink ? 0 : anim(6, IDLE_F)));
}
function drawLookLight(p) {
  const fox = p.look === 'ember', moon = p.look === 'eclipse';
  const color = fox ? '255,117,32' : moon ? '205,105,255' : '75,252,231';
  const mounted = p.dash > 0 && p.path === 'lord';
  ctx.save();
  if (mounted) ctx.translate(-3*p.face, -21 + Math.round(Math.sin(G.t * 28)));
  ctx.scale(p.face, 1);
  glow(() => {
    for (const side of [-1,1]) {
      const t = (G.t * 0.83 + side * 0.22 + 1) % 1;
      const k = Math.sin(Math.PI*t) ** 4;
      const x = fox ? -29 + side*5 : side * (moon ? 37 : 33);
      const y = fox ? -27 + side*9 : moon ? -44 : -39;
      halo(x,y,11 + k * 5,color,0.12 + k * 0.32);
      rect(x-4*k,y-0.5,8*k,1,'#ffeaca'); rect(x-0.5,y-5*k,1,10*k,'#fff9e3');
      rect(x-side*7,y - 4 - t*11,1+k,1+k,'rgba(' + color + ',' + k + ')');
    }
  });
  ctx.restore();
}
function drawHero(p) {
  const x = X(p.x), y = Y(p.y), floor = p.ground ? y : Y(floorAt(p.x, p.y));
  ctx.save();
  if (!p.rope) {
    const height = clamp((floor - y) / 100, 0, 1);
    ctx.globalAlpha = 1 - height * 0.72;
    shadow(x, floor + 1, 10 - height * 5);
  }
  // Keep the silhouette readable during invulnerability. Compress around the soles on landing.
  ctx.globalAlpha = p.hurtT > 0 && p.hurtT < 0.8 ? 0.72 + 0.26 * Math.cos(p.hurtT * 45) : 1;
  ctx.translate(x, y);
  if (p.ground && p.landing > 0) {
    const squash = Math.sin(Math.PI * p.landing / 0.12) * 0.075;
    ctx.scale(1 + squash * 0.6, 1 - squash);
  }
  if (mastery(p) && !p.look) {
    glow(() => halo(0, -22, 44, '255,202,83', 0.23));
    for (let i = 0; i < 5; i++) {
      const t = (G.t * 0.58 + i / 5) % 1;
      rect(Math.sin(G.t * 2 + i * 4) * 23, -t * 54, 1.5, 2, '#fff4a2');
    }
  }
  drawPose(p);
  if (p.look && !p.rope) drawLookLight(p);
  if (p.guardT > 0) {
    ctx.beginPath(); ctx.ellipse(0, -26, 28, 33, 0, 0, Math.PI * 2);
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#ffe492'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,226,118,.12)'; ctx.fill();
    for (let i = 0; i < p.guardHits; i++) ptxt('◆', i * 9 - (p.guardHits - 1) * 4.5, -57, '#ffdf71', 0.5);
  }
  ctx.restore();
}

// ---------- effects ----------
function zap(pts, seed, c1, c2) { // jagged lightning through the points
  const path = [pts[0]];
  for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 16)); for (let j = 1; j <= n; j++) { const k = j < n ? 1 : 0; path.push([ax + (bx - ax) * j / n + (hash(seed + i * 13 + j) - 0.5) * 18 * k, ay + (by - ay) * j / n + (hash(seed + i * 7 + j * 3) - 0.5) * 18 * k]); } }
  for (const [col, w] of [[c1, 5], [c2, 3], ['#ffffff', 1]]) for (let i = 1; i < path.length; i++) pline(path[i - 1][0], path[i - 1][1], path[i][0], path[i][1], col, w);
}
function drawFx(o) {
  const f = 1 - o.t / o.t0, p = G.p, x = X(o.x), y = Y(o.y), fr = n => Math.min(n - 1, Math.floor(f * n));
  if (o.k === 'die') { // a white squashed flash, then a burst of smoke and stars
    const m = o.m, d = m.d, mx = X(m.x), cy = Y(m.y) - (wpx(d.h) >> 1), wide = wpx(d.w) >> 2;
    if (f < 0.22) blit(flashOf(mon(m.type, 0, '', d.elite, d.boss ? 0 : 1)), mx, Y(m.y), m.face < 0);
    else { const s = poofArt(Math.min(4, Math.floor((f - 0.22) / 0.78 * 5))); blit(s, mx, cy); if (wide > 10) { blit(s, mx - wide, cy + 5, true); blit(s, mx + wide, cy - 4); } }
  }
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
  else if (o.k === 'embers') {
    const w = wpx(o.radius);
    for (let i = 0; i < 35; i++) {
      const k = (G.t * 2.3 + hash(i + 4)) % 1;
      const ex = x + (i / 17 - 1) * w;
      rect(ex, y - k * 19, 2, 4, k < 0.5 ? '#ffb028' : '#ff7651');
      if (!(i % 3)) glow(() => halo(ex, y - 7, 21, '255,80,20', 0.4));
    }
  }
  else if (o.k === 'hit') blit(hitArt(fr(4), o.crit ? 1 : 0), x, y);
  else if (o.k === 'ghost' && p) { ctx.globalAlpha = 0.45 * (1 - f); blit(flashOf(heroOf(p, 'cast', SWING_F >> 1)), x, y, o.face < 0); ctx.globalAlpha = 1; }
  else if (o.k === 'meteor') {
    const k = Math.min(1, f / 0.75), ph = anim(12, 2);
    if (k < 1) { // a marked spot, then the rock comes down at an angle
      for (let i = 0; i < 16; i++) if ((i + ph) & 1) rect(x + Math.round(Math.cos(i * 0.393) * 40), y - 1 + Math.round(Math.sin(i * 0.393) * 5), 2, 1, '#ff8a1f');
      const mx = x - Math.round(110 * (1 - k)) * o.face, my = y - 8 - Math.round(230 * (1 - k));
      glow(() => halo(mx, my, 34, '255,150,60', 0.5)); blit(meteorArt(ph), mx, my, o.face < 0);
    }
  } else if (o.k === 'boom') { glow(() => halo(x, y - 20, 80 + f * 50, '255,170,80', 0.55 * (1 - f))); blit(boomArt(fr(6)), x, y + 1); }
  else if (o.k === 'slash') blit(slashArt(fr(5), o.big ? 1 : 0), x, y, o.face < 0);
  else if (o.k === 'nova') { glow(() => halo(x, y, 50 + f * 70, '170,120,255', 0.4 * (1 - f))); blit(novaArt(fr(8)), x, y); }
  else if (o.k === 'slam') { glow(() => halo(x, y - 4, 60 + f * 40, '255,220,150', 0.4 * (1 - f))); blit(slamArt(fr(6)), x, y + 1); }
  else if (o.k === 'rain') for (let i = 0; i < 14; i++) {
    const tg = o.hits[i % Math.max(1, o.hits.length)], gx = tg ? X(tg[0]) + Math.round((hash(i) - 0.5) * 32) : x - 110 + i * 16, gy = tg ? Y(tg[1]) : y, k = f * 1.5 + hash(i + 4) * 0.35, q = Math.min(1, k) ** 2;
    if (k < 1) { const ax = gx - Math.round(46 * (1 - q)) * o.face, ay = gy - Math.round(200 * (1 - q)); pline(ax - 6 * o.face, ay - 26, ax - 2 * o.face, ay - 6, 'rgba(190,255,200,.55)'); blit(arrowArt(1), ax, ay, o.face < 0); }
    else if (k < 1.4) blit(hitArt(Math.floor((k - 1) / 0.4 * 4), 0), gx, gy - 4);
  }
  else if (o.k === 'spark') {
    const seed = Math.floor(G.t * 24), pts = o.pts.map(([a, b]) => [X(a), Y(b)]);
    glow(() => { for (let i = 1; i < pts.length; i++) halo(pts[i][0], pts[i][1], 24, '170,200,255', 0.6 * (1 - f)); });
    zap(pts, seed, '#5a6fe0', '#a9c4ff'); for (let i = 1; i < pts.length; i++) blit(hitArt(1 + (seed & 1), 0), pts[i][0], pts[i][1]);
  } else if (o.k === 'lvl' && p) {
    const px = X(p.x), py = Y(p.y), a = Math.min(1, o.t * 1.6), e = ease(Math.min(1, f * 3));
    glow(() => { rect(px - 12, py - 220, 24, 220, `rgba(255,235,150,${0.1 * a})`); rect(px - 6, py - 220, 12, 220, `rgba(255,245,200,${0.12 * a})`); halo(px, py - 20, 50, '255,235,150', 0.3 * a); });
    for (const k of [0, 0.33, 0.66]) { const q = (f * 1.6 + k) % 1; if (a > 0.4) for (let i = 0; i < 12; i += 1 + (q > 0.6 ? 1 : 0)) rect(px + Math.round(Math.cos(i * 0.524 + q * 3) * (22 - q * 5)), py - Math.round(q * 60) + Math.round(Math.sin(i * 0.524 + q * 3) * 5), 2, 1, '#fff1a8'); }
    if (a > 0.3) ptxt(o.s || 'LEVEL UP!', px, py - 62 - Math.round(e * 8), '#ffd23f', 0.5, INK, 2, true);
  }
}
function drawShot(s) {
  const dir = Math.sign(s.vx), x = X(s.x), y = Y(s.y);
  if (s.k === 'star') {
    glow(() => halo(x, y, 24, '236,113,255', 0.7));
    ctx.save(); ctx.translate(x,y); ctx.rotate(G.t * 20); blit(iconArt('shuriken'),0,0); ctx.restore();
    for (let i = 1; i < 5; i++) rect(x - i*s.vx/90, y + Math.sin(G.t*23+i)*3, 3, 1.5, '#f5baff');
  }
  else if (s.k === 'comet') { glow(() => { halo(x, y, 26, '150,255,170', 0.6); rect(dir > 0 ? x - 70 : x, y - 1, 70, 3, 'rgba(150,255,170,.25)'); }); blit(cometArt(anim(16, 2)), x, y, dir < 0); }
  else if (s.k === 'arrow') { for (let k = 1; k < 5; k++) rect(x - dir * (10 + k * 5) - 2, y, 4, 1, `rgba(${s.mult > 1 ? '170,255,170' : '255,255,255'},${0.6 - k * 0.12})`); blit(arrowArt(0), x, y, dir < 0); }
  else { glow(() => halo(x, y, 16, '190,150,255', 0.6)); for (let k = 1; k < 5; k++) rect(x - dir * k * 6 - 1, y - 1 + Math.round(Math.sin(G.t * 30 + k) * 2), 3 - (k >> 1), 3 - (k >> 1), k < 3 ? '#d9c2ff' : '#8a63c9'); blit(orbArt(anim(14, 2)), x, y); }
}
function drawHaz(h) {
  const x = X(h.x);
  if (h.k === 'shot') { if (h.art !== 'thorn') glow(() => halo(x, Y(h.y), 12, '127,227,255', 0.5)); blit(shotArt(h.art, anim(10, 2)), x, Y(h.y), h.vx < 0); }
  else if (h.k === 'wave') { glow(() => halo(x, Y(h.y) - 10, 30, '127,227,255', 0.45)); blit(waveArt(), x, Y(h.y) + 1, h.vx < 0); }
  else if (h.t > 0) { // telegraph: a marked spot that fills up
    const k = 1 - Math.min(1, h.t / 0.8), ph = anim(12, 2);
    glow(() => { halo(x, GY - 2, 34, '255,210,63', 0.2 + 0.3 * k); rect(x, 0, 1, GY, `rgba(255,230,120,${0.15 + 0.3 * k})`); });
    for (let i = 0; i < 16; i++) if ((i + ph) & 1) rect(x + Math.round(Math.cos(i * 0.393) * 24), GY - 1 + Math.round(Math.sin(i * 0.393) * 4), 2, 1, '#ffd23f');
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
function drawTexts() {
  for (const o of G.texts) { const pop = o.t0 - o.t < 0.07; ctx.globalAlpha = o.t < 0.12 ? 0.4 : o.t < 0.25 ? 0.7 : 1; ptxt(o.s, X(o.x), Y(o.y) - (pop ? 2 : 0), pop ? '#ffffff' : o.c, 0.5, INK, 2, true); }
  ctx.globalAlpha = 1;
}

// ---------- HUD ----------
function bar(x, y, w, f, col, label) {
  panel(x, y, w, 11, '#1b1930');
  const fw = Math.round((w - 2) * Math.min(1, Math.max(0, f)));
  if (fw > 0) { rect(x + 1, y + 1, fw, 9, col); rect(x + 1, y + 1, fw, 1, lt(col, 0.45)); rect(x + 1, y + 9, fw, 1, dk(col, 0.25)); }
  ptxt(label, x + w / 2, y + 9.5, '#291d43', 0.5, null);
  ptxt(label, x + w / 2, y + 9, '#ffffff', 0.5, null);
}
function drawHud() {
  const p = G.p, c = CLASSES[p.cls], map = G.map, y = LH - 41;
  panel(3, y, LW - 6, 38, '#25253e', '#19172d', '#938094');
  rect(6, y + 1, LW - 12, 0.5, '#e7c28e');
  rect(6, y + 36, LW - 12, 0.5, '#574465');
  panel(7, y + 4, 30, 30, '#3d3a66', INK, '#55518a');
  ctx.save(); ctx.beginPath(); ctx.rect(8, y + 5, 28, 28); ctx.clip(); blit(heroOf(p, p.hurtT > 0.5 ? 'hurt' : 'idle', 0), 22, y + 51); ctx.restore();
  const available = p.sp + pointsLeft(p);
  ptxt(className(p), 42, y + (available ? 12 : 16), '#ffffff'); ptxt(`Lv ${p.lvl}`, 42, y + (available ? 22 : 28), '#ffd23f');
  if (available) ptxt(`K  +${available} pts`, 42, y + 32, anim(2.5, 2) ? '#7ee081' : '#d6ffd8');
  bar(100, y + 5, 116, p.hp / p.maxHp, '#d93a4c', `HP ${Math.ceil(p.hp)}/${p.maxHp}`);
  bar(100, y + 21, 116, p.mp / p.maxMp, '#2f7fe0', `MP ${Math.floor(p.mp)}/${p.maxMp}`);
  const need = xpNeed(p.lvl), max = p.lvl >= MAX_LVL;
  bar(222, y + 5, 94, max ? 1 : p.xp / need, '#c98a12', max ? 'EXP MAX' : `EXP ${p.xp}/${need}`);
  blit(coinArt(0), 229, y + 33); ptxt(`${p.coins}`, 238, y + 31, '#ffd23f');
  const slots = [['X'], ...c.skills.filter(s => s.key).map(s => [s.key, s]), ['1', null, 'hp'], ['2', null, 'mp'], ['Z']];
  slots.forEach(([key, sk, pot], i) => {
    const x = 322 + i * 45, off2 = sk && !p.skills[sk.id], cx = x + 26, cy = y + 19;
    panel(x, y + 4, 42, 30, off2 ? '#1e1b32' : '#3d3a66', INK, off2 ? '#2a2745' : '#55518a');
    if (sk) { if (off2) ptxt(`Lv ${sk.lvl}`, cx - 5, cy + 11, '#6d6a94', 0.5, null); else blit(iconArt(skillIcon(p, sk)), cx, cy); }
    else if (pot) { blit(itemArt(pot), cx - 7, cy + 7); ptxt(`×${p.inv[pot]}`, cx, cy + 5, '#ffffff'); }
    else if (key === 'X') blit(weaponIcon(p) === 'knight' ? gearArt('weapon') : iconArt(weaponIcon(p)), cx, cy + (weaponIcon(p) === 'knight' ? 7 : 0));
    else { blit(coinArt(0), cx, cy + 3); ptxt('LOOT', cx, cy + 12, '#9a97c0', 0.5, null); }
    if (sk && !off2 && p.cdT[sk.id] > 0) rect(x + 1, y + 5, 40, Math.round(28 * Math.min(1, p.cdT[sk.id] / skillCooldown(p, sk))), 'rgba(15,12,30,.72)');
    panel(x + 2, y + 6, 11, 11, off2 ? '#9995bc' : '#ffd23f'); ptxt(key, x + 7.5, y + 15, INK, 0.5, null);
  });
  if (p.path === 'lord') {
    bar(368, y - 10, 86, p.momentum, '#c34632', p.momentum >= 1 ? 'C  Double sweep' : 'Momentum');
  } else if (p.path === 'paladin' && p.radiant) ptxt('V  Radiance ready', 442, y-4, '#ffdf75', 0.5);
  // map name
  const nw = tw(map.name) + 20;
  panel(4, 4, nw, 14, '#26233f', INK, '#3d3a66'); rect(9, 10, 5, 1, '#7ee081'); rect(10, 9, 3, 3, '#7ee081'); rect(11, 8, 1, 5, '#7ee081'); ptxt(map.name, 18, 14, '#ffffff', 0, null);
  const destination = G.returnTrip?.id || (!map.hub && p.home);
  ptxt((map.hub && p.lvl >= ADV_LVL ? 'N Map / Hunts' : 'N Map') + (destination ? '   T ' + MAPS[destination].name : ''), 6, 30, '#fff2c9');
  // minimap
  const mw = 120, mx = LW - mw - 4, s = (mw - 10) / map.w, my = v => 13 + Math.round((v - 110) / (GROUND - 110) * 20), mxx = v => mx + 5 + Math.round(v * s);
  panel(mx, 4, mw, 36, '#26233f', INK, '#3d3a66'); rect(mx + 5, my(GROUND), mw - 10, 1, '#7a77a8');
  for (const [qx, qy, qw] of map.plats) rect(mxx(qx), my(qy), Math.max(1, Math.round(qw * s)), 1, '#7a77a8');
  for (const [rx, top, bot] of map.ropes) rect(mxx(rx), my(top), 1, my(bot) - my(top), '#c79a5c');
  for (const q of map.portals) rect(mxx(q.x) - 1, my(q.y || GROUND) - 5, 3, 5, '#b79bff');
  for (const n of map.npcs || []) rect(mxx(n.x) - 1, my(GROUND) - 3, 2, 2, '#7ee081');
  for (const ch of map.chests || []) if (!p.chests.includes(ch.id)) rect(mxx(ch.x) - 1, my(ch.y) - 3, 3, 3, '#f2c94c');
  for (const m of G.mons) { const b = m.d.boss ? 3 : 1; rect(mxx(m.x) - (b >> 1), my(m.y) - b - 1, b, b, '#ff6b7a'); }
  rect(mxx(p.x) - 1, my(p.y) - 4, 3, 3, INK); rect(mxx(p.x), my(p.y) - 3, 1, 1, '#ffffff'); rect(mxx(p.x) - 1, my(p.y) - 3, 3, 1, '#ffffff'); rect(mxx(p.x), my(p.y) - 4, 1, 3, '#ffffff');
  // quest tracker
  const q = QUESTS[p.q.i], adv = canAdvance(p) || (p.adv && p.lvl >= traitLevel(p) && !p.trait), ty = adv ? 63 : 52;
  if (adv) ptxt(p.adv ? '★ K   Choose a trait' : '★ K   Choose a path', LW - 5, 52, '#8dff9a', 1);
  if (G.hunt) {
    ptxt('★ ' + G.hunt.spec.name, 6, 45, '#ffd579');
    ptxt(huntGoal(G.hunt), 6, 57, '#ffffff');
  } else if (q && p.q.st === 'active') {
    const what = q.type === 'kill' ? `Defeat ${MON[q.mon].name}` : q.type === 'collect' ? `Collect ${ITEMS[q.item].name}` : `Reach ${MAPS[q.map].name}`, ok = questReady(p);
    ptxt(`◆ ${q.name}`, LW - 5, ty, '#ffd23f', 1); ptxt(ok ? 'Return to Elder Mira' : `${what} ${questCount(p)}/${questGoal(q)}`, LW - 5, ty + 11, ok ? '#8dff9a' : '#ffffff', 1);
  } else if (q) ptxt('◆ Elder Mira has a task', LW - 5, ty, '#ffd23f', 1);
  const boss = G.mons.find(m => m.d.boss);
  if (boss) { ptxt(boss.d.name, LW / 2, 13, '#ffffff', 0.5); bar(LW / 2 - 130, 16, 260, boss.hp / boss.d.hp, '#d96a14', `${Math.max(0, Math.ceil(boss.hp))}/${boss.d.hp}`); }
  if (boss?.seal) drawBossCue(boss.seal);
  G.log.forEach((o, i) => { ctx.globalAlpha = Math.min(1, Math.max(0, o.t)); ptxt(o.s, 8, y - 5 - (G.log.length - 1 - i) * 10, o.c); });
  ctx.globalAlpha = 1;
}

function draw() {
  const p = G.p, id = G.map.theme, th = TH(id), sh = G.shake > 0 ? Math.ceil(G.shake * 14) : 0;
  CAM = hpx(G.cam * PXS);
  drawBack(id, th);
  ctx.save(); if (sh) ctx.translate(Math.round((hash(G.t * 60) - 0.5) * sh), Math.round((hash(G.t * 60 + 5) - 0.5) * sh));
  if (id === 'town') drawTown();
  if (id === 'bell') drawBellhaven();
  strip(groundArt(id), 1, GY - 8);
  for (const [x, top, bot] of G.map.ropes) blit(ropeArt(wpx(bot) - wpx(top)), X(x), Y(top) + 2);
  for (const [x, y, w] of G.map.plats) blit(platArt(id, wpx(w)), X(x), Y(y));
  if (th.flowers) for (let i = Math.floor(G.cam / 74) - 1, n = i + 15; i < n; i++) { const k = hash(i + 8); if (k > 0.2) blit(flowerArt(k > 0.55 ? i & 3 : 4, Math.round(Math.sin(G.t * 2 + i))), X(i * 74 + hash(i + 21) * 50), GY); }
  const sway = i => th.tile === 'earth' ? Math.round(Math.sin(G.t * 2 + i)) : 0, kind = k => [0, 0, 1, 0, 2, 3, 0, 1][Math.floor(k * 8)];
  for (let i = Math.floor(G.cam / 52) - 1, n = i + 21; i < n; i++) { const k = hash(i + 77); if (hash(i + 8) > 0.25) blit(decoArt(id, kind(k), sway(i)), X(i * 52 + hash(i + 5) * 36), GY); }
  for (const [x, y, w] of G.map.plats) for (let j = 0; j * 64 + 40 < w; j++) { const i = x + j * 7; blit(decoArt(id, kind(hash(i + 3)), sway(i)), X(x + 18 + j * 64 + hash(i) * 26), Y(y)); }
  if (th.flowers && th.cloud) for (let i = Math.floor(G.cam / 240) - 1, n = i + 6; i < n; i++) { // butterflies
    const x = X(i * 240 + hash(i + 3) * 180 + Math.sin(G.t * 0.6 + i * 2) * 40), y = GY - 16 - Math.round(hash(i + 9) * 50 + Math.sin(G.t * 1.7 + i) * 8), c = ['#ffe27a', '#ff9fbd', '#9fdcff', '#ffffff'][i & 3], open = anim(7, 2, i) ? 2 : 1;
    blit(critterArt('fly', open - 1, c), x, y);
  }
  for (const q of G.map.portals) if (visible(q.x, 146)) drawPortal(q);
  if (G.returnTrip) drawPortal({ x: G.map.start, returning: true, to: G.returnTrip.id });
  for (const n of G.map.npcs || []) if (visible(n.x, 110)) drawNpc(n);
  for (const c of G.map.chests || []) if (visible(c.x, 50)) drawChest(c);
  for (const d of G.drops) if (visible(d.x, 28)) drawDrop(d);
  for (const m of G.mons) if (m.seal) drawSeal(m);
  for (const m of G.mons) if (visible(m.x, 114)) drawMon(m);
  for (const o of G.fx) if (o.k === 'die') drawFx(o);
  if (p) drawHero(p);
  for (const s of G.shots) drawShot(s);
  for (const h of G.haz) drawHaz(h);
  for (const o of G.fx) if (o.k !== 'die') drawFx(o);
  drawParts(); drawTexts();
  ctx.restore();
  drawAmbient(th);
  if (p) drawHud();
  const k = (G.t - G.irisT) / 0.36;
  if (p && k < 1) {
    const x = X(p.x), y = Y(p.y) - 20, radius = Math.hypot(Math.max(x, LW - x), Math.max(y, LH - y));
    ctx.fillStyle = '#14101e'; ctx.beginPath(); ctx.rect(0, 0, LW, LH);
    ctx.arc(x, y, 32 + ease(k) * radius, 0, Math.PI * 2); ctx.fill('evenodd');
  }
}
