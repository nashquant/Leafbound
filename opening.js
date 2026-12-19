'use strict';
// The opening: the scene behind the title and the lettering of the name. Every evening the bell of the town rings and its light crosses the valley.

const RING = 5.4; // seconds between two strokes of the bell
const hillY = x => { const u = x / LW; return 266 + 34 * Math.sin(u * 3.1) ** 2 - 16 * u + 2 * Math.sin(u * 23); }; // the near hill, from the heroes on the left to the tower on the right
function drawOpening() {
  if (!veil) shade([[LW / 2, LH / 2, 60, 1]]); // the browser takes half a second to prepare the first veil: better here, under the sky, than at the mouth of a cave
  const t = G.t, beat = t % RING, tx = Math.round(LW * .84), ty = Math.round(hillY(tx)) + 4, bx = tx, by = ty - 150;
  CAM = CAMY = 0;
  const sky = skyArt('bell'), wide = 1.12 * LW / kit.LW; // the moon of this sky stands behind the tower
  ctx.drawImage(sky.cv, 0, -14, kit.LW * wide, LH * wide);
  glow(() => {
    halo(tx, 70 * wide - 14, 130, '196,190,255', .34);
    for (let i = 0; i < 26; i++) { const a = Math.sin(t * 1.6 + i * 1.7); if (a > 0) rect(Math.floor(hash(i * 5) * LW), Math.floor(hash(i * 5 + 50) * 150), 1, 1, `rgba(255,255,255,${a})`); }
  });
  for (let i = 0; i < 9; i++) {
    const far = i & 1, span = LW + 200, x = (i * 173 + t * (far ? 2.5 : 5.5)) % span - 100;
    ctx.globalAlpha = .9; blit(cloudArt('bell', far ? 2 : i % 4 ? 1 : 0), Math.round(x), (far ? 132 : 78) + Math.round(hash(i) * 56)); ctx.globalAlpha = 1;
  }
  for (let i = 0; i < 4; i++) blit(critterArt('bird', anim(3, 2, i) ? 1 : 0), Math.round((t * (9 + i) + 60 + i * 34) % (LW + 80)) - 40, 96 + i * 9 + Math.round(Math.sin(t + i) * 4));
  strip(stripArt('bell', 0), 0, 0, t * 1.2);
  strip(stripArt('bell', 1), 0, 0, t * 2.6 + 90);
  const haze = ctx.createLinearGradient(0, 150, 0, 290); haze.addColorStop(0, 'rgba(255,186,150,0)'); haze.addColorStop(1, 'rgba(255,178,150,.5)'); rect(0, 150, LW, 150, haze);
  // The town around the tower, far enough to be small.
  for (const [u, v, k] of [[.62, 1, .5], [.71, 2, .62], [.955, 0, .68]]) {
    const x = Math.round(LW * u), y = Math.round(hillY(x)) + 5;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); blit(houseArt(v), 0, 0); ctx.restore();
    glow(() => { for (const s of [-29, 29]) { rect(x + (s - 8) * k, y - 60 * k, 16 * k, 18 * k, 'rgba(255,170,70,.6)'); halo(x + s * k, y - 50 * k, 24, '255,176,90', .5); } });
  }
  blit(bellTowerArt(true), tx, ty);
  ctx.save(); ctx.translate(bx, by); ctx.rotate(.36 * Math.exp(-beat * .5) * Math.sin(beat * 4.4)); ctx.imageSmoothingEnabled = true; blit(bellArt(), 0, 0); ctx.restore();
  glow(() => {
    halo(bx, by + 24, 60 + 30 * Math.exp(-beat * 2), '255,176,84', .4 + .4 * Math.exp(-beat * 1.6));
    for (const [i, col] of ['255,214,120', '126,255,232', '255,255,255'].entries()) { // one ring of light for each bell of the rhyme
      const q = (beat - i * .34) / (RING - 1.2); if (q <= 0 || q >= 1) continue;
      ctx.lineWidth = 3.4 * (1 - q) + .5; ctx.strokeStyle = `rgba(${col},${.62 * (1 - q) ** 1.5})`;
      ctx.beginPath(); ctx.arc(bx, by + 24, 12 + ease(q) * LW * .8, 0, 6.2832); ctx.stroke();
    }
  });
  // The near hill: one dark body of earth with a lit edge and grass that leans in the wind.
  for (const [u, v] of [[.03, 1], [.36, 2]]) blit(propArt('bell', v), Math.round(LW * u), Math.round(hillY(LW * u)) + 6);
  const soil = ctx.createLinearGradient(0, 260, 0, LH); soil.addColorStop(0, '#5f4668'); soil.addColorStop(.35, '#3b2c50'); soil.addColorStop(1, '#17122c');
  ctx.beginPath(); ctx.moveTo(0, LH); for (let x = 0; x <= LW + 4; x += 4) ctx.lineTo(x, hillY(x)); ctx.lineTo(LW + 4, LH); ctx.closePath(); ctx.fillStyle = soil; ctx.fill();
  for (let x = 0; x < LW; x += 2) {
    const y = Math.round(hillY(x)), k = hash(x), lean = Math.round(Math.sin(t * 1.8 + x * .05) * 1.2);
    rect(x, y - 1, 2, 4 + k * 3, '#5d8a86'); rect(x, y - 2, 2, 1.5, '#a9d8ac');
    if (k > .55) { const h = 3 + k * 5; rect(x, y - h, 1, h, '#6fa196'); rect(x + lean, y - h - 2, 1, 2, '#c8eeb4'); }
    if (k > .965) rect(x + lean, y - 9, 2, 2, ['#ffd166', '#ff8fa8', '#fff3d0'][x % 3]);
  }
  for (const u of [.44, .56]) { const x = Math.round(LW * u), y = Math.round(hillY(x)) + 2; blit(lampArt(), x, y); glow(() => halo(x, y - 71, 40, '255,194,95', .6)); }
  // Three heroes look at the tower.
  [['mage', .105], ['knight', .195], ['ranger', .285]].forEach(([cls, u], i) => {
    const x = Math.round(LW * u), y = Math.round(hillY(x)) + 1;
    shadow(x, y, 11);
    ctx.save(); ctx.translate(x, y); ctx.scale(1.2, 1.2); blit(hero(cls, 'idle', anim(6, IDLE_F, i * 3), 4), 0, 0); ctx.restore();
  });
  drawAmbient({ ambient: 'firefly' }); drawAmbient({ ambient: 'petal' });
  const foot = ctx.createLinearGradient(0, 290, 0, LH); foot.addColorStop(0, 'rgba(18,12,38,0)'); foot.addColorStop(1, 'rgba(18,12,38,.8)'); rect(0, 290, LW, LH - 290, foot);
}

// The name of the game: carved letters in the colours of dusk under a bell. Two canvas pixels for each art pixel, like the rest of the art.
function paintTitle(heading) {
  const word = heading.textContent, w = 340, h = 134, cv = document.createElement('canvas'), main = ctx;
  const layer = () => { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2); g.lineJoin = 'round'; g.textBaseline = 'alphabetic'; return [c, g]; };
  cv.width = w * 2; cv.height = h * 2; cv.className = 't';
  cv.style.width = `calc(var(--u) * ${w})`; cv.style.height = `calc(var(--u) * ${h})`;
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', word);
  const g = cv.getContext('2d'); g.scale(2, 2); g.lineJoin = 'round';
  const font = i => `900 ${i ? 64 : 82}px Georgia, "Times New Roman", serif`;
  const wide = [...word].map((c, i) => { g.font = font(i); return g.measureText(c).width + 1; }), full = wide.reduce((a, b) => a + b, 0);
  const each = (g, draw) => { // the letters stand on a gentle arch
    let x = (w - full) / 2;
    [...word].forEach((c, i) => {
      const u = (x + wide[i] / 2 - w / 2) / (w / 2);
      g.save(); g.translate(x + wide[i] / 2, 102 + 9 * u * u); g.rotate(u * .09); g.font = font(i); g.textAlign = 'center'; draw(g, c); g.restore(); x += wide[i];
    });
  };
  const edge = (width, col, dy = 0) => each(g, (g, c) => { g.lineWidth = width; g.strokeStyle = col; g.strokeText(c, 0, dy); });
  const grad = (g, stops, y0 = -50, y1 = 4) => { const f = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([at, col]) => f.addColorStop(at, col)); return f; };
  ctx = g; // the shared pen draws the bell
  glow(() => { halo(w / 2, 26, 26, '255,206,120', .8); });
  g.lineWidth = 1.6; for (const [r, a] of [[30, .7], [42, .4], [54, .2]]) for (const s of [0, Math.PI]) { g.strokeStyle = `rgba(150,255,236,${a})`; g.beginPath(); g.arc(w / 2, 24, r, s - .42, s + .42); g.stroke(); }
  edge(17, '#140d2b', 4); edge(15, '#2a1a4c'); edge(9, '#8f4a35', 1.5);
  each(g, (g, c) => { g.lineWidth = 7.5; g.strokeStyle = grad(g, [[0, '#fff4c4'], [.45, '#ffc95c'], [1, '#c9713a']]); g.strokeText(c, 0, 0); });
  edge(2.6, '#4a1f4c');
  const [face, f] = layer();
  each(f, (f, c) => { f.fillStyle = grad(f, [[0, '#fffdf0'], [.3, '#ffe79a'], [.58, '#ff9d63'], [.82, '#d9578a'], [1, '#6d3aa6']]); f.fillText(c, 0, 0); });
  f.globalCompositeOperation = 'source-atop'; // a band of light across the upper half of each letter
  each(f, f => { f.fillStyle = 'rgba(255,255,255,.34)'; f.beginPath(); f.ellipse(-4, -44, 46, 20, -.12, 0, 6.2832); f.fill(); });
  for (let i = 0; i < 46; i++) { f.fillStyle = i % 3 ? 'rgba(255,255,255,.55)' : 'rgba(255,240,190,.9)'; f.fillRect(hash(i + 3) * w, 74 + hash(i + 40) * 36, 1, 1); } // the first stars, low in the letters
  g.drawImage(face, 0, 0, w, h);
  blit(bellArt(), w / 2, 4);
  for (const [x, y, r] of [[(w - full) / 2 + 12, 46, 7], [(w + full) / 2 - 8, 58, 5.5], [w / 2 + 46, 50, 4]]) flashPoint(x, y, r, '#fffbe0');
  ptxt('One for the town and one for the deep', w / 2, 130, '#ffe9c2', .5);
  ctx = main;
  heading.replaceChildren(cv);
}
