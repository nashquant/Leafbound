'use strict';
// Skill animation uses game time. Drawing a paused frame consumes no random rolls.
function finishShape(fill, rim, width = 1) {
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  if (rim) { ctx.strokeStyle = rim; ctx.lineWidth = width; ctx.stroke(); }
}
function feather(x, y, length, width, angle, fill, edge) {
  ctx.save(); ctx.translate(x,y); ctx.rotate(angle);
  ctx.beginPath(); ctx.moveTo(0,0);
  ctx.quadraticCurveTo(length*.5, -width, length, -width*.65);
  ctx.quadraticCurveTo(length*.51, width*.86, 0, 0);
  finishShape(fill,edge,1.2);
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(length*.82,-width*.46);
  ctx.lineTo(length*.35,-width*.32); finishShape('#fffce3');
  ctx.restore();
}
// Equipment rarity shine on the hero: subtle sapphire glints for Rare, violet sparks for Epic, radiant golden-prismatic aura for Mythic.
function rarityAura(p) {
  const best = maxEquippedRarity(p);
  if (best < 2 || p.rope || p.dash > 0) return;
  const t = G.t;
  ctx.save();
  if (best === 2) { // Rare: crisp sapphire glints near shoulders and weapon
    const pulse = Math.sin(t * 2.8) ** 4;
    if (pulse > 0.15) {
      glow(() => {
        halo(p.face * 10, -24, 16, '90,175,255', 0.16 * pulse);
        flashPoint(p.face * 13, -24 - Math.sin(t * 1.9) * 5, 4.5 * pulse, '#d6eeff');
      });
    }
  } else if (best === 3) { // Epic: royal-violet shimmer + rising amethyst motes
    glow(() => halo(0, -24, 30, '185,105,255', 0.18 + 0.06 * Math.sin(t * 3.5)));
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.55 + i / 3) % 1;
      const sx = Math.sin(t * 2.4 + i * 2.1) * 18, sy = -6 - k * 42;
      const a = Math.sin(k * Math.PI);
      flashPoint(sx, sy, 3.8 * a, i === 0 ? '#ffffff' : '#dfb3ff');
    }
  } else { // Mythic: radiant solar-gold halo, orbiting shimmer arc and rising prismatic stars
    glow(() => halo(0, -26, 38, '255,205,70', 0.25 + 0.08 * Math.sin(t * 4)));
    ctx.save(); ctx.translate(0, -24); ctx.scale(1, 0.38);
    lightArc(22, 22, t * 2.6, 2.2, 2, '#ffe17a');
    lightArc(22, 22, t * 2.6 + Math.PI, 1.5, 1.6, '#fff6cc');
    ctx.restore();
    for (let i = 0; i < 5; i++) {
      const k = (t * 0.72 + i / 5) % 1;
      const sx = Math.sin(t * 2.7 + i * 1.6) * 22, sy = -4 - k * 52;
      const a = Math.sin(k * Math.PI);
      flashPoint(sx, sy, (i % 2 ? 3.5 : 5) * a, i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#ffe478' : '#9ff5ff');
    }
  }
  ctx.restore();
}
// One trailing plume per star on the highest-rated piece. Keep the equipment and cosmetic silhouettes intact.
function starMantle(p) {
  let stars=0;
  for (const s of SLOTS) stars=Math.max(stars,p.eq[s]?.stars || 0);
  if (!stars || p.rope || p.dash>0 || (!p.look?.wings && activeSet(p))) return;
  ctx.save(); ctx.scale(p.face,1);
  ctx.translate(p.look?.wings?-22:-9,-19);
  const beat=Math.sin(G.t*4)*.09;
  for (let i=stars-1;i>=0;i--) {
    const a=.39+beat-i*.229, n=28+i*3, x=-n*Math.cos(a), y=-n*Math.sin(a);
    glow(()=>halo(x,y,9,'255,193,49',.48));
    feather(-1,0,n-4,5.4,Math.PI+a+.117,i===3?'#80fff3':'#fff2a0','#ce783e');
    flashPoint(x,y,5,'#be5530'); flashPoint(x,y,3.7,'#ffffbc');
  }
  ctx.restore();
}
function activeSet(p) {
  if (!p?.eq) return null;
  for (const id in SETS) if (setFull(p, id)) return id;
  return null;
}
// Bespoke full-set wings & back mantles for all 7 sets when wearing all 4 pieces (hidden under Night Market wings).
function setMantle(p) {
  const id = activeSet(p);
  if (!id || p.look?.wings || p.rope || p.dash > 0) return;
  const t = G.t, beat = Math.sin(t * 3.8);
  ctx.save(); ctx.translate(0, -24);
  if (id === 'warden') { // Veinwarden: faceted quartz prism-wings & orbiting crystal motes
    glow(() => halo(0, -4, 34, '127,227,255', 0.24 + 0.05 * beat));
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s, 1); ctx.rotate(beat * 0.06);
      for (const [len, ang, col] of [[30, -0.58, '#4cc2eb'], [26, -0.15, '#82ecff'], [20, 0.26, '#c8fbff']]) {
        ctx.save(); ctx.translate(6, -2); ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(0, -3.5); ctx.lineTo(len * 0.72, -5.5); ctx.lineTo(len, 0); ctx.lineTo(len * 0.68, 4.5); ctx.lineTo(0, 3);
        finishShape(col, '#1c3e62', 1.1);
        ctx.beginPath(); ctx.moveTo(2, -2); ctx.lineTo(len * 0.7, -3.8); ctx.lineTo(len * 0.92, 0); ctx.lineTo(2, 0);
        finishShape('#f2ffff'); ctx.restore();
      }
      ctx.restore();
    }
    for (let i = 0; i < 3; i++) {
      const a = t * 2.2 + i * 2.094;
      flashPoint(Math.cos(a) * 26, -6 + Math.sin(a) * 10, 3.2, '#d8ffff');
    }
  } else if (id === 'tide') { // Tidecaller: translucent seafoam fin-wings & curling wave ribbons
    glow(() => halo(0, -2, 34, '90,221,226', 0.25 + 0.05 * beat));
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s, 1); ctx.rotate(beat * 0.09);
      ctx.beginPath(); ctx.moveTo(5, -6); ctx.bezierCurveTo(18, -22, 32, -16, 36, -6 + beat * 2);
      ctx.quadraticCurveTo(28, 1, 32, 8); ctx.quadraticCurveTo(22, 6, 24, 15); ctx.quadraticCurveTo(12, 12, 5, 6);
      finishShape('rgba(64,218,224,.72)', '#d8fffa', 1.2);
      for (const [ex, ey] of [[34, -5], [30, 7], [22, 13]]) pline(6, -1, ex, ey, 'rgba(220,255,252,.65)', 1);
      ctx.restore();
    }
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.7 + i / 4) % 1;
      ctx.strokeStyle = `rgba(216,255,252,${0.75 * (1 - u)})`; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.arc(Math.sin(t * 2 + i * 2) * 24, 6 - u * 34, 1.8, 0, 6.284); ctx.stroke();
    }
  } else if (id === 'kiln') { // Kilnheart: hammered bellbrass wing-ribs framing roaring molten flame plumes
    glow(() => halo(0, -4, 36, '255,146,66', 0.28 + 0.06 * Math.sin(t * 6)));
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s, 1); ctx.rotate(beat * 0.07);
      for (let i = 0; i < 3; i++) {
        const len = 30 - i * 4, ang = -0.52 + i * 0.36 + Math.sin(t * 8 + i) * 0.05;
        feather(7, -2 + i * 2, len, 8.5 - i, ang, i === 0 ? '#ff6a24' : '#ffa63a', '#6e2328');
      }
      // Hammered bronze wing strut
      ctx.beginPath(); ctx.moveTo(4, -4); ctx.quadraticCurveTo(18, -18, 28, -16); ctx.quadraticCurveTo(18, -10, 6, 0);
      finishShape('#c9763c', '#2a1824', 1.2);
      ctx.restore();
    }
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.95 + i / 4) % 1;
      flashPoint((i % 2 ? 1 : -1) * (14 + i * 4), 4 - u * 38, 3 * (1 - u), i % 2 ? '#ffe688' : '#ff8a3a');
    }
  } else if (id === 'cold') { // Coldcast: rimeglass crystalline ice-prism feather wings
    glow(() => halo(0, -4, 34, '159,220,255', 0.26 + 0.05 * beat));
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s, 1); ctx.rotate(beat * 0.05);
      for (let i = 0; i < 4; i++) {
        const len = 32 - i * 4.5, ang = -0.68 + i * 0.34;
        ctx.save(); ctx.translate(6, -3 + i * 1.5); ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * 0.55, -4.2); ctx.lineTo(len, 0); ctx.lineTo(len * 0.55, 3.6);
        finishShape(i % 2 ? '#8edaff' : '#58a8e8', '#f2ffff', 1); ctx.restore();
      }
      ctx.restore();
    }
    for (let i = 0; i < 4; i++) flashPoint(Math.sin(t * 2.4 + i * 1.6) * 26, -12 + Math.cos(t * 2 + i) * 14, 2.8, '#ffffff');
  } else if (id === 'ash') { // Hearthguard: sweeping phoenix-ember coral & gold feathered fire-wings
    glow(() => halo(0, -6, 38, '255,122,92', 0.3 + 0.06 * Math.sin(t * 5)));
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s, 1); ctx.rotate(beat * 0.08);
      for (let i = 3; i >= 0; i--) {
        const len = 34 - i * 4.5, ang = -0.66 + i * 0.3;
        feather(5, -3 + i * 1.5, len, 9.5 - i * 1.2, ang, i < 2 ? '#ff7a5c' : '#ffba52', '#752236');
      }
      ctx.restore();
    }
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.85 + i / 4) % 1;
      flashPoint(Math.sin(t * 3 + i * 2) * 24, 6 - u * 42, 3.4 * (1 - u), i % 2 ? '#fff2aa' : '#ff7a5c');
    }
  } else if (id === 'gale') { // Galefall: sleek mint-emerald & white windswept sky-pinions
    glow(() => halo(0, -4, 34, '198,240,160', 0.24 + 0.05 * beat));
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s, 1); ctx.rotate(beat * 0.1);
      for (let i = 3; i >= 0; i--) {
        const len = 35 - i * 4, ang = -0.62 + i * 0.26;
        feather(5, -4 + i * 1.6, len, 8 - i * 0.8, ang, i % 2 ? '#f4fff0' : '#b8f09c', '#2a725e');
      }
      ctx.restore();
    }
    lightArc(24, 9, t * 4.5, 2.2, 1.5, '#d8ffbe');
  } else if (id === 'bellsmith') { // Bellsmith: floating gilded chime-halo & twin golden tuning-wings
    glow(() => halo(0, -10, 38, '246,196,83', 0.28 + 0.06 * beat));
    // Ornate floating bronze chime-halo behind the head
    ctx.save(); ctx.translate(0, -16 + beat * 1.5);
    ctx.strokeStyle = '#f6c453'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 0, 18, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke();
    ctx.strokeStyle = '#fff8cc'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, 0, 15, Math.PI * 0.92, Math.PI * 2.08); ctx.stroke();
    for (const a of [-2.4, -1.57, -0.74]) flashPoint(Math.cos(a) * 18, Math.sin(a) * 18, 3.8, '#fff7c4');
    ctx.restore();
    // Twin stylized gilded tuning-wings
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s, 1); ctx.rotate(beat * 0.05);
      for (const [len, ang] of [[28, -0.42], [22, 0.08]]) {
        ctx.save(); ctx.translate(7, -3); ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(len, -4.5); ctx.lineTo(len - 4, 0); ctx.lineTo(len, 4.5); ctx.lineTo(0, 3);
        finishShape('#f2bc4e', '#59332a', 1.1);
        pline(3, 0, len - 5, 0, '#fff9d0', 1.2); ctx.restore();
      }
      ctx.restore();
    }
  } else if (id === 'venom') { // Venomweave: drifting acid-green & dark plum thorny vine-wings + toxic spores
    glow(() => halo(0, -6, 36, '126,242,72', 0.25 + 0.06 * beat));
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s, 1); ctx.rotate(beat * 0.08);
      for (const [len, ang, col] of [[32, -0.56, '#7ef248'], [26, -0.1, '#a6ff6e'], [20, 0.34, '#9c44d6']]) {
        ctx.save(); ctx.translate(6, -2); ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(len * 0.55, -7, len, -1);
        ctx.quadraticCurveTo(len * 0.6, 6, 0, 3);
        finishShape(col, '#28183c', 1.1);
        pline(3, 0, len - 5, -0.5, '#e8ffd0', 1);
        ctx.restore();
      }
      ctx.restore();
    }
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.8 + i / 4) % 1;
      ctx.beginPath(); ctx.arc(Math.sin(t * 2.5 + i * 2) * 24, 6 - u * 34, 2.2 * (1 - u * 0.5), 0, 6.284);
      finishShape(i % 2 ? '#a8ff6e' : '#c07aff', '#234a1c', 0.8);
    }
  } else if (id === 'terra') { // Terraplate: faceted amber-stone & gold-veined basalt bastion-wings
    glow(() => halo(0, -4, 34, '217,146,70', 0.25 + 0.05 * beat));
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s, 1); ctx.rotate(beat * 0.04);
      for (const [len, ang, col] of [[30, -0.5, '#8f6548'], [26, -0.05, '#c47b3a'], [20, 0.36, '#e6a650']]) {
        ctx.save(); ctx.translate(6, -2); ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(len * 0.65, -6.5); ctx.lineTo(len, -1); ctx.lineTo(len * 0.72, 5); ctx.lineTo(0, 3.5);
        finishShape(col, '#3a2219', 1.2);
        pline(3, -1, len - 5, -1, '#ffe29c', 1.2);
        ctx.restore();
      }
      ctx.restore();
    }
    for (let i = 0; i < 3; i++) {
      const a = t * 1.9 + i * 2.094;
      flashPoint(Math.cos(a) * 25, -4 + Math.sin(a) * 9, 3, '#ffe29c');
    }
  } else if (id === 'sunwarden') { // Sunwarden: sweeping radiant ivory & solar-gold seraph wings + sun halo
    glow(() => halo(0, -8, 40, '255,232,122', 0.32 + 0.06 * beat));
    ctx.save(); ctx.translate(0, -18 + beat * 1.4);
    ctx.strokeStyle = '#ffe87a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, 6.284); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + t * 0.6;
      pline(Math.cos(a) * 14, Math.sin(a) * 14, Math.cos(a) * 19, Math.sin(a) * 19, '#fffbe0', 1.1);
    }
    ctx.restore();
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s, 1); ctx.rotate(beat * 0.08);
      for (let i = 3; i >= 0; i--) {
        const len = 36 - i * 4.5, ang = -0.66 + i * 0.28;
        feather(5, -3 + i * 1.6, len, 9 - i * 1.1, ang, i % 2 ? '#fffbe0' : '#ffe47a', '#9c621c');
      }
      ctx.restore();
    }
  }
  ctx.restore();
}
function drawPathAura(p) {
  ctx.save();
  if (p.path === 'lord') {
    ctx.scale(p.face,1);
    glow(() => halo(-12,-24,61,'255,134,32',.44));
    for (let i=0; i<13; i++) {
      const q = (G.t*3.1+hash(i))%1, x = 11-120*q, y = -3-hash(i+42)*34-12*q*q;
      ctx.globalAlpha = 1-q;
      feather(x,y,22+hash(i+1)*29,3.6,Math.PI+.22*q,'#ffc644','#f0712e');
      if (i%2) flashPoint(x-9,y-3,5);
    }
    ctx.globalAlpha = 1;
    lightArc(52,10,.06,2.7,2.6,'#ffa027');
    flashPoint(23,-54,5+2*Math.sin(G.t*28));
  } else if (p.path === 'paladin') {
    const rush = p.dash > 0;
    const open = rush ? ease(1-p.dash/CHARGE_TIME) : Math.min(1,p.guardT*6);
    const beat = Math.sin(G.t*6);
    ctx.globalAlpha *= open;
    ctx.translate(0,-24);
    ctx.scale(.44+.56*open,.8+.2*open);
    glow(() => halo(0,-8,74,'255,188,36',.47));
    for (const side of [-1,1]) {
      ctx.save(); ctx.scale(side,1);
      ctx.rotate(-.08*beat+.58*(1-open));
      for (let j=6; j>=0; j--) {
        const angle = -.75 + j*(.13+.07*open) + .045*Math.sin(G.t*6-j*.53), length = 75-j*6;
        feather(6,-2,length,17,angle,'#ffe28a','#cc742d');
        feather(7,-3,length*.89,14,angle-.045,'#fffdf0','#f8c259');
      }
      for (let j=0; j<4; j++) feather(4,-1,44-j*4,13,-.58+j*.29,'#ffeca0','#eaa03c');
      flashPoint(30,-12,6,'#fff');
      ctx.restore();
      for (let j=1; j<=5; j++) {
        const t = (G.t*.94+hash(j))%1;
        flashPoint(side*(29+hash(j+12)*39),12-t*58,4*Math.sin(t*Math.PI));
      }
    }
    ctx.translate(0,-45-beat*2); ctx.rotate(-.09);
    lightArc(23,5,G.t*3,Math.PI*2,2,'#ffba26');
    flashPoint(-18,3,4);
  }
  ctx.restore();
}
function drawCleave(f) {
  const a = -1.5 + 3.55*ease(f);
  ctx.globalAlpha = 1-f*f;
  lightArc(54,38,a,2.25,3.5,'#ffc449');
  flashPoint(54*Math.cos(a),38*Math.sin(a),6);
}
function drawSlam(x,y,f) {
  ctx.save(); ctx.translate(x,y);
  for (const side of [1,-1]) for (let i=0;i<5;i++) {
    const q = f*1.55-i*.12;
    if (q<0 || q>1) continue;
    const h = (i%2 ? 38 : 55)*Math.sin(Math.PI*Math.sqrt(q));
    ctx.save(); ctx.translate(side*(26+i*21),0); ctx.scale(side,1);
    ctx.globalAlpha = 1-q*q;
    ctx.beginPath(); ctx.moveTo(-8,0); ctx.lineTo(-1,-h*.64);
    ctx.lineTo(h*.39,-h); ctx.lineTo(10,0); finishShape('#ffad3a','#bb5b2c');
    ctx.beginPath(); ctx.moveTo(-4,0); ctx.lineTo(h*.39,-h); ctx.lineTo(5,0); finishShape('#fff9b9');
    flashPoint(h*.39,-h,5);
    ctx.restore();
  }
  ctx.restore();
}
function launchRain(x,y,face,f) {
  if (f>.38) return;
  const q = f/.38;
  ctx.save(); ctx.translate(x,y); ctx.scale(face,1);
  ctx.globalAlpha = 1-q*q;
  for (const angle of [-1.36,-1.12,-.88]) {
    ctx.save(); ctx.rotate(angle);
    const r = 23+q*134;
    ctx.beginPath(); ctx.moveTo(18+q*q*120,0); ctx.lineTo(r,-2); ctx.lineTo(r+8,0); ctx.lineTo(r,2);
    finishShape('#e6ffe2','#34c69c'); flashPoint(r,0,4);
    ctx.restore();
  }
  ctx.restore();
}
function drawArrowTrail(x,y,dir,rain) {
  ctx.save(); ctx.translate(x,y); ctx.scale(dir,1);
  if (rain) ctx.rotate(1.345);
  const len = rain ? 48 : 63;
  ctx.beginPath(); ctx.moveTo(-len,0); ctx.lineTo(-2,-2.5); ctx.lineTo(7,0); ctx.lineTo(-2,2.5);
  finishShape('#47e2bb','#238d8c',.7);
  pline(-len*.74,0,7,0,'#eaffef',1.3);
  flashPoint(5,0,rain ? 2.5 : 4);
  ctx.restore();
}
function drawComet(x,y,dir,s) {
  const age = .9-s.life, flap = Math.sin(age*19);
  const spread = ease(clamp(age/.14,0,1));
  ctx.save(); ctx.translate(x,y); ctx.scale(dir,1);
  ctx.scale(.48+.52*spread,.48+.52*spread);
  glow(() => halo(-10,0,55,'54,255,182',.68));
  for (const side of [-1,1]) {
    ctx.save(); ctx.scale(1,side);
    ctx.translate(-6,0);
    ctx.save(); ctx.scale(clamp(age/.20,0,1),1);
    ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(-34,-21,-113,-10+flap*6);
    ctx.quadraticCurveTo(-45,-8,0,3); finishShape('#5efadb','#207582');
    ctx.restore();
    for (let j=4;j>=0;j--) {
      const a = -2.06-.19*j + .32*flap;
      feather(-j*3,1,52-j*5,14,a,'#74fbd2','#166179');
      feather(-j*3,1,39-j*4,12,a,'#fffbd6','#1caa95');
    }
    ctx.restore();
  }
  blit(cometArt(anim(16,2)),0,0);
  // The arrowhead becomes the beak of the hunting bird.
  ctx.beginPath(); ctx.moveTo(-30,-6); ctx.lineTo(-12,-5); ctx.quadraticCurveTo(4,-16,13,-2);
  ctx.lineTo(8,4); ctx.lineTo(-12,7); ctx.lineTo(-7,2); finishShape('#fffddf','#10647c',1.5);
  ctx.beginPath(); ctx.moveTo(-16,-5); ctx.lineTo(9,-2); ctx.lineTo(-2,2); finishShape('#135576');
  ctx.beginPath(); ctx.moveTo(10,-4); ctx.quadraticCurveTo(22,-1,16,6);
  ctx.lineTo(14,2); ctx.lineTo(7,2); finishShape('#ffd34f','#83431b');
  flashPoint(3,-1,2.4,'#fff078');
  for (let i=0;i<8;i++) {
    const q = (G.t*3+hash(i))%1;
    flashPoint(-30-84*q, (i%2 ? -1 : 1)*(4+hash(i+1)*19), 4*(1-q));
  }
  ctx.restore();
}

const ELEMENT_LIGHT = { fire:'#ff782d', water:'#58ceff', wind:'#41deb2' };
function drawMeteorSeal(x,y,f,element) {
  const r = 76*ease(Math.min(1,f*2.4)), hue = ELEMENT_LIGHT[element] || '#ff7d36';
  ctx.save(); ctx.translate(x,y-2); ctx.scale(1,.27); ctx.rotate(-f*2.6);
  ctx.globalAlpha = Math.min(1,(1-f)*4);
  ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); finishShape('#66245359',hue,4);
  for (let i=0;i<8;i++) {
    ctx.rotate(Math.PI/4);
    lightArc(r*.87,r*.87,0,.65,4,hue);
    flashPoint(r,0,i%2 ? 7 : 12);
  }
  ctx.restore();
}
function drawFallingStar(x,y,k,o) {
  const hue = ELEMENT_LIGHT[o.element] || '#ff803d';
  ctx.save(); ctx.translate(x,y); ctx.scale(o.face,1);
  glow(() => halo(0,0,52,'255,170,60',.7));
  ctx.save(); ctx.rotate(-2.02);
  for (let i=-2;i<=2;i++) {
    const length = 92-20*Math.abs(i)+15*Math.sin(15*k+i);
    ctx.beginPath(); ctx.moveTo(0,i*6-6); ctx.lineTo(length,i*12);
    ctx.lineTo(0,i*6+6); finishShape(i%2 ? '#fff3ac' : hue);
    flashPoint(length+7,i*12,3);
  }
  ctx.restore();
  ctx.scale(1.36,1.36); blit(meteorArt(anim(12,2)),0,0);
  ctx.rotate(-.44); lightArc(26,7,8*k,5.4,2.2,hue);
  flashPoint(Math.cos(8*k)*26,Math.sin(8*k)*7,4);
  ctx.restore();
}
function drawNova(x,y,f,element) {
  const r = 16+100*ease(f), hue = ELEMENT_LIGHT[element] || '#af69ff';
  ctx.save(); ctx.translate(x,y); ctx.rotate(1.7*f);
  ctx.globalAlpha = 1-f*f;
  for (let i=0;i<8;i++) {
    ctx.rotate(Math.PI/4);
    lightArc(r,r,0,.75,element==='wind' ? 7 : 4,hue);
    if (element === 'water') {
      ctx.beginPath(); ctx.moveTo(r-17,0); ctx.lineTo(r,-6); ctx.lineTo(r+19,0); ctx.lineTo(r,6);
      finishShape('#9eeaff','#447edf');
      pline(r-8,1,r+17,0,'#fff',2);
    } else if (element === 'fire') {
      feather(r,0,25,14,-1.9,'#ffae38','#fc5337');
    } else if (element === 'wind') lightArc(r*.85,r*.85,.19,.59,2,hue);
    flashPoint(r,0,6);
  }
  ctx.restore();
}
function drawSpark(x,y,f) {
  ctx.save(); ctx.translate(x,y);
  const r = 10+16*ease(f);
  ctx.rotate(f*2); ctx.globalAlpha = 1-f*f;
  glow(() => halo(0,0,38,'76,155,255',.87));
  for (let i=0;i<4;i++) {
    ctx.rotate(Math.PI/2); lightArc(r,r,0,1.26,2,'#6f9cff');
    flashPoint(r,0,4); flashPoint(r*.62,r*.62,2);
  }
  flashPoint(0,0,14,'#fff');
  ctx.restore();
}

// Each pulse travels along the same tether, including enemies added by Contagion.
function drawPact(o) {
  const t = o.t0-o.t, phase = (t*2)%1;
  const y = (o.big ? -56 : -45) + 3*Math.cos(8*t);
  ctx.globalAlpha = Math.min(1,o.t*5);
  for (const m of o.group) if (!m.dead) {
    const dx = wpx(m.x-o.x), dy = wpx(m.y-m.d.h/2-o.y);
    const bow = 14*Math.sin(t*9)+12;
    ctx.beginPath(); ctx.moveTo(0,y); ctx.quadraticCurveTo(dx*.5,(y+dy)*.5+bow,dx,dy);
    ctx.lineWidth=3; ctx.strokeStyle='#491872'; ctx.stroke();
    ctx.lineWidth=1.3; ctx.strokeStyle='#f190ff'; ctx.stroke();
    for (let i=0;i<7;i++) {
      const u = (i+phase)/7;
      flashPoint(dx*u,y+(dy-y)*u+2*u*(1-u)*bow,2.6,'#ffc8ff');
    }
  }
  const size = (o.big ? 1 : .63)*ease(Math.min(1,t*7));
  ctx.translate(0,y); ctx.scale(size,size);
  glow(()=>halo(0,0,55,'168,38,255',.74));
  for (const side of [-1,1]) {
    ctx.save(); ctx.scale(side,1); ctx.translate(15,1);
    ctx.rotate(.21*Math.sin(t*9)-.09);
    ctx.beginPath(); ctx.moveTo(0,-6); ctx.quadraticCurveTo(14,-10,15,-19);
    ctx.quadraticCurveTo(31,-23,44,-9); ctx.quadraticCurveTo(31,-12,32,2);
    ctx.quadraticCurveTo(19,-3,20,9); ctx.quadraticCurveTo(9,3,3,10);
    finishShape('#421563','#ffa1ff',1.4);
    ctx.beginPath(); ctx.moveTo(0,-2); ctx.lineTo(16,-16); ctx.lineTo(30,-10);
    ctx.lineTo(17,-12); ctx.lineTo(18,3); ctx.lineTo(12,-8); finishShape('#bf57ee');
    ctx.restore();
  }
  ctx.rotate(Math.PI/4);
  rect(-15,-15,30,30,'#ffc57b'); rect(-13,-13,26,26,'#411549');
  ctx.rotate(-Math.PI/4);
  flashPoint(0,-23,5); flashPoint(0,23,4);
  ctx.scale(1,.3+.7*Math.sin(Math.PI*(phase*.82+.18))**2);
  ctx.beginPath(); ctx.moveTo(-23,0); ctx.quadraticCurveTo(0,-24,23,0);
  ctx.quadraticCurveTo(0,24,-23,0); finishShape('#fff2ce','#1d132f',2);
  ctx.beginPath(); ctx.arc(0,0,8,0,Math.PI*2); finishShape('#fb4099','#761a84',1.5);
  ctx.beginPath(); ctx.ellipse(0,0,2.8,8,0,0,Math.PI*2); finishShape('#180e27');
  flashPoint(4,-4,3,'#fff');
}

// The leading edge stays white only while the next blow can be deflected.
function shieldGlint(p) {
  ctx.save();
  ctx.scale(p.face,1); ctx.translate(20,-16);
  glow(()=>halo(4,-2,24,'255,184,42',.72));
  ctx.beginPath(); ctx.moveTo(0,-16); ctx.lineTo(10,-12); ctx.quadraticCurveTo(11,6,0,16);
  ctx.strokeStyle='#fffacc'; ctx.lineWidth=2.6; ctx.stroke();
  flashPoint(10,13-25*p.deflectT/BRACE.deflect,7);
  flashPoint(0,-1,6,'#fff');
  ctx.restore();
}
// Three cut stones draw in light, then fly apart on an interruption.
function focusStone(x,y,r,amount) {
  ctx.save(); ctx.translate(x,y); ctx.scale(r,r);
  ctx.beginPath(); ctx.moveTo(0,-1); ctx.lineTo(.72,0); ctx.lineTo(0,1); ctx.lineTo(-.72,0);
  finishShape('#39235e','#fff2aa',.2);
  ctx.clip();
  rect(-1,1-amount*2,2,2,'#c07cff');
  rect(0,1-amount*2,1,2,'#72f5ff');
  if (amount >= 1) flashPoint(0,0,.92,'#fff');
  ctx.restore();
}
function gatherLight(charge) {
  const pulse = Math.sin(G.t*6);
  glow(()=>halo(0,-66,18+charge*16,'157,92,255',.38+charge*.36));
  for (const side of [-1,1]) for (let i=0;i<6;i++) {
    const t = (G.t*.92+i/6)%1, sweep = Math.sin(Math.PI*t);
    const x = side*(16*(1-t)+sweep*(18+4*Math.cos(9*t+G.t*4)));
    flashPoint(x,-3-64*t,(2+charge*3)*sweep,i%2?'#fff0fc':'#8afcff');
  }
  for (let i=0;i<3;i++) {
    const x = (i-1)*12, y = -68+Math.abs(i-1)*3+pulse;
    const amount = clamp(charge*3-i,0,1);
    focusStone(x,y,5.5+amount*1.6,amount);
  }
}
function surgeAura(p) {
  ctx.save(); ctx.globalAlpha *= Math.min(1,p.surgeT*2);
  ctx.translate(0,-25);
  for (let i=0;i<3;i++) {
    const a = G.t*3.1+i*2*Math.PI/3, x = Math.cos(a)*36, y = Math.sin(a)*28;
    lightArc(36,28,a,1.54,3,'#b25aff');
    glow(()=>halo(x,y,17,'158,91,255',.95));
    focusStone(x,y,6,1);
  }
  ctx.restore();
}

// Keep the entire damage boundary visible while the lit tip travels down the fuse (or swells for a Foampuff).
function burnFuse(x,y,r,k,water = false,poison = false) {
  ctx.save(); ctx.translate(x,y);
  const tau = 2*Math.PI, a = k*tau-Math.PI/2;
  if (water || poison) {
    const swell = 8 + 7 * ease(k) + Math.sin(G.t * 36) * k * 1.4;
    ctx.beginPath(); ctx.arc(0,0,r,0,tau);
    ctx.fillStyle = (poison ? 'rgba(98,214,48,' : 'rgba(28,176,214,')+(.10+.17*k)+')'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = poison ? '#244d1e' : '#154969'; ctx.stroke();
    ctx.lineWidth = 1.5; ctx.strokeStyle = poison ? '#8cf656' : '#6fe8f5'; ctx.stroke();
    if (k>0) {
      ctx.beginPath(); ctx.arc(0,0,r,-Math.PI/2,a);
      ctx.strokeStyle = poison ? '#e6ffbe' : '#e4ffff'; ctx.lineWidth = 2.6; ctx.stroke();
      flashPoint(Math.cos(a)*r,Math.sin(a)*r,5,poison ? '#d8ffa8' : '#dfffff');
    }
    glow(()=>halo(0,0,swell*2.1,poison ? '126,242,72' : '78,236,255',.52+.35*k));
    ctx.beginPath(); ctx.arc(0,0,swell,0,tau); finishShape(poison ? 'rgba(130,242,76,.74)' : 'rgba(104,232,248,.68)',poison ? '#eeffd2' : '#e8ffff',2);
    ctx.beginPath(); ctx.ellipse(-swell*.32,-swell*.32,swell*.32,swell*.18,-.5,0,tau);
    finishShape('#ffffff');
    for (let i=0;i<5;i++) {
      const ang = G.t*4 + i*tau/5, d = swell + 4 + (1-k)*12;
      ctx.beginPath(); ctx.arc(Math.cos(ang)*d,Math.sin(ang)*d,1.8+k,0,tau);
      finishShape(poison ? '#c8ff8c' : '#c8ffff',poison ? '#397c1e' : '#1f7fa3',.9);
    }
    ctx.restore();
    return;
  }
  const tip = -8-26*(1-k);
  ctx.beginPath(); ctx.arc(0,0,r,0,tau);
  ctx.fillStyle = 'rgba(230,59,26,'+(.09+.16*k)+')'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#6e2834'; ctx.stroke();
  ctx.lineWidth = 1.5; ctx.strokeStyle = '#ff9758'; ctx.stroke();
  if (k>0) {
    ctx.beginPath(); ctx.arc(0,0,r,-Math.PI/2,a);
    ctx.strokeStyle = '#fff7ab'; ctx.lineWidth = 2.5; ctx.stroke();
    flashPoint(Math.cos(a)*r,Math.sin(a)*r,5);
  }
  ctx.beginPath(); ctx.moveTo(0,-5); ctx.lineTo(tip*.5,tip);
  ctx.lineWidth=4; ctx.strokeStyle='#451e36'; ctx.stroke();
  ctx.lineWidth=1.5; ctx.strokeStyle='#ffda88'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0,0,9,0,tau); finishShape('#442639','#ff8144',2);
  flashPoint(0,0,4+k*4,'#ff9943');
  glow(()=>halo(tip*.5,tip,12+8*k,'255,108,12',.93));
  flashPoint(tip*.5,tip,10+2*Math.sin(G.t*62));
  ctx.restore();
}

function salveCross(x,y,r) {
  for (const [pad,c] of [[1.3,'#076858'],[0,'#efffcf']]) {
    const w=r*.34+pad;
    rect(x-w,y-r-pad,w*2,2*(r+pad),c); rect(x-r-pad,y-w,2*(r+pad),w*2,c);
  }
}
function gatherSalve(x,y,k) {
  glow(()=>halo(x,y,25+12*k,'57,249,151',.27+.29*k));
  for (let i=0;i<3;i++) {
    const a=G.t*3+i*2.094, r=35-14*k;
    salveCross(x+r*Math.cos(a),y+r*.67*Math.sin(a),3+2*k);
  }
}

function drawCombatEffect(o,f) {
  const k = 1-(1-f)**3;
  if (o.k==='mend') {
    const m=o.source, ox=wpx(m.x-o.x), oy=wpx(m.y-m.d.h/2-o.y);
    ctx.translate(ox,oy);
    for (const ally of o.group) {
      if (ally.dead) continue;
      const x=wpx(ally.x-o.x)-ox, y=wpx(ally.y-ally.d.h/2-o.y)-oy;
      if (ally!==m) {
        ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(x/2,y/2-36,x,y);
        ctx.strokeStyle='#128571'; ctx.lineWidth=4; ctx.stroke();
        ctx.strokeStyle='#afff9b'; ctx.lineWidth=2; ctx.stroke();
        flashPoint(x*k,y*k-72*k*(1-k),7);
      }
      glow(()=>halo(x,y,24,'60,235,143',.68));
      salveCross(x,y-18*f,7);
    }
  } else if (o.k==='detonate') {
    const r = wpx(o.radius), reach = (.19+.81*k)*r;
    if (o.water || o.poison) {
      glow(()=>halo(0,0,reach*1.22,o.poison ? '126,242,72' : '58,220,255',1-f));
      for (let i=0;i<12;i++) {
        const a = i*Math.PI/6, d = reach*(.68+.28*hash(i));
        ctx.save(); ctx.rotate(a);
        ctx.beginPath(); ctx.ellipse(d*.82,0,Math.max(2,d*.26*(1-f*.5)),3.5*(1-f*.4),0,0,6.284);
        finishShape(o.poison ? (i%2 ? '#8ef552' : '#c678ff') : (i%2 ? '#72f0ff' : '#dffeff'),o.poison ? '#2b5e1c' : '#1c7fa8',1.3);
        flashPoint(d+2,0,3.6*(1-f),o.poison ? '#e6ffc0' : '#e8ffff'); ctx.restore();
      }
      for (let i=0;i<3;i++) lightArc(reach,reach,i*2.094+f*1.4,2.15,3,o.poison ? '#7ef248' : '#48d2f0');
      flashPoint(0,0,reach*.85*(1-f),o.poison ? '#f0ffd6' : '#ebffff');
    } else {
      glow(()=>halo(0,0,reach*1.27,'255,90,19',1-f));
      for (let i=0;i<12;i++) {
        const a = i*Math.PI/6, d = reach*(.7+.26*hash(i));
        ctx.save(); ctx.rotate(a);
        ctx.beginPath(); ctx.moveTo(d*f,-4); ctx.lineTo(d*.73,-6);
        ctx.lineTo(d,0); ctx.lineTo(d*.66,5); ctx.lineTo(d*f,3);
        finishShape(i%2 ? '#ffad27' : '#ffdf63','#f34625',1.8);
        flashPoint(d+2,0,4*(1-f)); ctx.restore();
      }
      for (let i=0;i<3;i++) lightArc(reach,reach,i*2.094+f,2.07,3,'#ff571f');
      flashPoint(0,0,reach*(1-f),'#fff6ac');
    }
  } else if (o.k==='glance') {
    // A short blue ricochet follows the facing side of the shell.
    lightArc(5+k*5,15,-.3,1.43,2,'#85f4ff');
    for (let i=0;i<4;i++) {
      const a=-1.29+i*.52;
      feather(Math.cos(a)*k*24,Math.sin(a)*k*24,10*(1-f),2.6*(1-f),a,'#e1ffff','#51cde9');
    }
  } else if (o.k==='interrupt') {
    // Split the warning ring and throw both halves away from the interrupted foe.
    for (const side of [-1,1]) {
      ctx.save(); ctx.scale(side,1); ctx.translate(3+17*k,side*6*k);
      ctx.rotate(side*k*.58);
      lightArc(18,18,1.41,2.82,3.6,'#ff7936');
      for (let j=-1;j<2;j++) flashPoint(12+12*k,19*j*k,5*(1-f));
      ctx.restore();
    }
    ctx.beginPath(); ctx.moveTo(8,-31); ctx.lineTo(-9,1); ctx.lineTo(0,1);
    ctx.lineTo(-8,30); ctx.lineTo(11,-5); ctx.lineTo(2,-5);
    finishShape('#fff7df','#e66035',1.6);
  }
}

function drawClassEffect(o,f) {
  const expand = ease(f);
  if (o.k === 'splash') {
    ctx.translate(0,-9);
    for (const side of [-1,1]) {
      ctx.save(); ctx.scale(side,1);
      for (let i=0;i<8;i++) {
        const u = (i+1)/8, x = (7+u*43)*f, y = Math.min(1,f*(f-.93)*(180-70*u));
        ctx.beginPath(); ctx.ellipse(x,y,2.6*(1-f),4.6*(1-f),u*.84,0,6.284);
        finishShape('#58cee2','#edffff');
      }
      lightArc(4+f*48,6,0,Math.PI,2,'#6ed6ff');
      ctx.restore();
    }
  } else if (o.k === 'wash') {
    // The camera can jump an entire room. Bring foam in from the side of the fall.
    for (let i=0;i<3;i++) {
      const u=clamp(f*1.5-i*.17,0,1);
      ctx.save(); ctx.translate(125*(1-u)**3,-6-i*6);
      lightArc(35+u*12,8+i*3,Math.PI*.93+u*4,3.4,4*(1-u),'#42c8ea');
      flashPoint((1-u)*32,-10*u,5*(1-u),'#eeffff');
      ctx.restore();
    }
  } else if (o.k === 'shieldHit' || o.k === 'deflect') {
    const perfect = o.k === 'deflect', length = perfect ? 38 : 16;
    ctx.translate(29,-17);
    glow(()=>halo(0,0,length,'255,203,60',.88*(1-f)));
    if (perfect) {
      flashPoint(0,0,24*(1-f),'#fff');
      lightArc(12+expand*17,20+expand*17,1.42,2.84,2.5,'#ffd25c');
    }
    for (let i=0;i<7;i++) {
      const a = (i-3)*.49, d = (1-(1-f)**3)*length*(i%2 ? 1 : .68);
      feather(d*Math.cos(a),d*Math.sin(a)+f*f*9,13*(1-f),3*(1-f),a,
        perfect?'#fffed5':'#ffd588',perfect?'#ffcb52':'#e96522');
    }
  } else if (o.k === 'scatter' || o.k === 'surge') {
    const complete = o.k === 'surge';
    for (let i=-1;i<=1;i++) {
      const x = i*(12+expand*30), y = -68+(complete ? 42*expand : 32*f*f)+Math.abs(i)*4;
      if (complete) {
        flashPoint(x,y,13*(1-f),'#ffbaff'); flashPoint(x,y,8*(1-f),'#fff');
      } else if (f<1) focusStone(x,y,5*(1-f),clamp(o.charge*3-i-1,0,1));
    }
    if (complete) {
      ctx.translate(0,-24);
      for (let i=0;i<3;i++) lightArc(56*expand,44*expand,i*2.094+f*3,1.9,4,'#bf80ff');
    }
  } else if (o.k === 'skyhop') {
    const spread = 1-(1-f)**5;
    for (const side of [-1,1]) {
      ctx.save(); ctx.scale(side,1);
      for (let i=3;i>=0;i--) {
        const a = -.85+i*.33+f*.94, x = 3+f*f*30;
        feather(x,2+f*12,(12+spread*26-i*5)*(1-f*f),8*(1-f),a,i%2?'#64e8b5':'#dbfff0','#16979d');
        flashPoint(9+spread*(20+i*4),-6+i*7+f*f*12,3*(1-f));
      }
      ctx.restore();
    }
  } else if (o.k === 'mend' || o.k === 'detonate' || o.k === 'glance' || o.k === 'interrupt') drawCombatEffect(o,f);
  else if (o.k === 'aftershock') { // Veinwarden 4pc: crystalline shock ring & ground shards on the third strike
    const r = wpx(o.radius) * (.25 + .75 * expand);
    glow(() => halo(0, -8, r * .9, '127,227,255', .42 * (1 - f)));
    ctx.beginPath(); ctx.ellipse(0, -2, r, r * .22, 0, 0, 6.284);
    ctx.strokeStyle = '#7fe3ff'; ctx.lineWidth = 3.2 * (1 - f) + .6; ctx.stroke();
    ctx.strokeStyle = '#ecffff'; ctx.lineWidth = 1.4 * (1 - f) + .3; ctx.stroke();
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      const u = clamp(f * 1.6 - i * .14, 0, 1);
      if (u <= 0 || u >= 1) continue;
      const sx = side * (22 + i * 24), h = (26 - i * 4) * Math.sin(Math.PI * Math.sqrt(u));
      ctx.beginPath(); ctx.moveTo(sx - 5, 0); ctx.lineTo(sx + side * 3, -h); ctx.lineTo(sx + 6, 0);
      finishShape('#7fe3ff', '#e8ffff', 1.1);
      flashPoint(sx + side * 3, -h, 3.5 * (1 - u), '#ffffff');
    }
  } else if (o.k === 'wardBreak') { // shattered twin ward & snapping tether back to its caster
    const col = o.cold ? '#7be3ff' : '#ff9848', hi = o.cold ? '#e8ffff' : '#fff2b0';
    const fx = wpx(o.fromX - o.x), fy = wpx(o.fromY - o.y), arch = o.cold ? -58 : -34;
    glow(() => halo(0, 0, 48 + expand * 34, o.cold ? '110,200,255' : '255,128,56', .75 * (1 - f)));
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + f * .45, d = 26 + expand * 38;
      ctx.save(); ctx.translate(Math.cos(a) * d, Math.sin(a) * d); ctx.rotate(a + f * 1.6);
      ctx.beginPath(); ctx.moveTo(-7, -3); ctx.lineTo(7, 0); ctx.lineTo(-4, 4);
      finishShape(col, hi, 1.3); ctx.restore();
    }
    for (let i = 0; i < 8; i++) {
      const u = (i + .5) / 8, inv = 1 - u;
      const sx = inv * inv * fx + 2 * inv * u * (fx * .5), sy = inv * inv * fy + 2 * inv * u * (fy * .5 + arch) + f * (hash(i + 3) - .3) * 32;
      flashPoint(sx, sy, 4.5 * (1 - f), i % 2 ? hi : col);
    }
  } else if (o.k === 'backdraft') { // Kilnheart 4pc: fiery detonation ring & spiraling flame tongues on crits
    const r = wpx(o.radius) * (.22 + .78 * expand);
    glow(() => halo(0, 0, r * 1.05, '255,122,42', .62 * (1 - f)));
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.284);
    ctx.strokeStyle = '#ff6a22'; ctx.lineWidth = 4 * (1 - f) + .7; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * .76, 0, 6.284);
    ctx.strokeStyle = '#ffe07d'; ctx.lineWidth = 2.2 * (1 - f) + .4; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + f * 1.4, dist = r * (.42 + .52 * f);
      ctx.save(); ctx.translate(Math.cos(a) * dist, Math.sin(a) * dist); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(-8, -4 * (1 - f)); ctx.quadraticCurveTo(4, -7 * (1 - f), 12 * (1 - f * .4), 0);
      ctx.quadraticCurveTo(4, 7 * (1 - f), -8, 4 * (1 - f));
      finishShape('#ff8430', '#fff1a6', 1.1); ctx.restore();
      flashPoint(Math.cos(a + .3) * (r * .92), Math.sin(a + .3) * (r * .92), 3.6 * (1 - f), '#fff3b8');
    }
  } else if (o.k === 'coldsnap') { // Coldcast 4pc: snapping frost-star & hexagonal glacier lock on back attacks
    const r = 14 + expand * 28;
    glow(() => halo(0, 0, r * 1.25, '135,222,255', .68 * (1 - f)));
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 - f * .5, rad = r * .78;
      if (i) ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); else ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.strokeStyle = '#9fdcff'; ctx.lineWidth = 2.2 * (1 - f) + .5; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + .52;
      ctx.save(); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(r * .58, -3.2 * (1 - f)); ctx.lineTo(r * 1.08, 0); ctx.lineTo(r * .58, 3.2 * (1 - f));
      finishShape('#8ee6ff', '#f0ffff', 1); ctx.restore();
      flashPoint(Math.cos(a) * r, Math.sin(a) * r, 3.4 * (1 - f), '#ffffff');
    }
    flashPoint(0, 0, 10 * (1 - f), '#ffffff');
  } else if (o.k === 'lastember') { // Hearthguard 4pc: phoenix-ember wing flare & glowing rebirth shield ring
    const r = 18 + expand * 44;
    glow(() => halo(0, -4, r * 1.35, '255,122,92', .74 * (1 - f)));
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s, 1);
      for (let i = 0; i < 3; i++) {
        const spread = 14 + expand * (26 + i * 11), rise = -6 - i * 11 - expand * 18;
        ctx.beginPath(); ctx.moveTo(4, -2); ctx.quadraticCurveTo(spread * .65, rise - 10, spread, rise);
        ctx.quadraticCurveTo(spread * .55, rise + 12, 4, 8 - i * 2); ctx.closePath();
        finishShape(i === 0 ? '#ff6446' : i === 1 ? '#ff9e48' : '#ffe892', '#fff7cc', 1);
      }
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, -4, r, 0, 6.284);
    ctx.strokeStyle = '#ff8a5c'; ctx.lineWidth = 3.2 * (1 - f) + .6; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -4, r * .72, 0, 6.284);
    ctx.strokeStyle = '#fff0b2'; ctx.lineWidth = 1.6 * (1 - f) + .4; ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * .785 + f * 1.2;
      flashPoint(Math.cos(a) * r * .92, -4 + Math.sin(a) * r * .92 - f * 14, 3.8 * (1 - f), i % 2 ? '#ffe699' : '#ff7a5c');
    }
  } else if (o.k === 'downdraft') { // Galefall 4pc: downward wind-shear shockwave & sweeping mint gale blades
    const r = wpx(o.radius) * (.22 + .78 * expand);
    glow(() => halo(0, -6, r * .88, '198,240,160', .44 * (1 - f)));
    ctx.beginPath(); ctx.ellipse(0, -2, r, r * .2, 0, 0, 6.284);
    ctx.strokeStyle = '#c6f0a0'; ctx.lineWidth = 3.2 * (1 - f) + .5; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -4, r * .72, r * .14, 0, 0, 6.284);
    ctx.strokeStyle = '#f2ffe6'; ctx.lineWidth = 1.6 * (1 - f) + .3; ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s, 1);
      for (let i = 0; i < 3; i++) {
        const dx = 14 + expand * (r * (.45 + i * .22)), dy = -4 - i * 8 - f * 10;
        ctx.beginPath(); ctx.moveTo(dx - 12, dy + 4); ctx.quadraticCurveTo(dx + 4, dy - 7, dx + 14 * (1 - f * .35), dy - 1);
        ctx.quadraticCurveTo(dx + 2, dy + 4, dx - 12, dy + 4);
        finishShape(i % 2 ? '#c6f0a0' : '#7ae8c8', '#ffffff', .9);
      }
      ctx.restore();
    }
  } else if (o.k === 'resonance') { // Bellsmith 4pc: golden concentric bell-chime soundwave rings
    const r = wpx(o.radius) * (.2 + .8 * expand);
    glow(() => halo(0, 0, r * .95, '246,196,83', .52 * (1 - f)));
    for (const k of [1, .72, .45]) {
      ctx.beginPath(); ctx.arc(0, 0, r * k, 0, 6.284);
      ctx.strokeStyle = k > .8 ? '#f6c453' : k > .6 ? '#ffe894' : '#fffbe0';
      ctx.lineWidth = (3.4 * k) * (1 - f) + .4; ctx.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + f * 1.6;
      flashPoint(Math.cos(a) * r * .86, Math.sin(a) * r * .86, 4.2 * (1 - f), i % 2 ? '#fff9d6' : '#f6c453');
    }
  } else if (o.k === 'pylonShatter') { // Golem Resonance Pylon shatter & chain-stun shockwave
    const r = 18 + expand * 52;
    glow(() => halo(0, -18, r * 1.2, '127,232,255', .72 * (1 - f)));
    ctx.beginPath(); ctx.arc(0, -18, r, 0, 6.284);
    ctx.strokeStyle = '#7fe8ff'; ctx.lineWidth = 3.2 * (1 - f) + .5; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -18, r * .68, 0, 6.284);
    ctx.strokeStyle = '#ffe484'; ctx.lineWidth = 2 * (1 - f) + .4; ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * .785 + f * .8, d = 10 + expand * 46;
      ctx.save(); ctx.translate(Math.cos(a) * d, -18 + Math.sin(a) * d); ctx.rotate(a + f * 3);
      ctx.beginPath(); ctx.moveTo(-6, -2.5); ctx.lineTo(7, 0); ctx.lineTo(-4, 3);
      finishShape(i % 2 ? '#8ef0ff' : '#ffd870', '#ffffff', 1); ctx.restore();
    }
  } else if (o.k === 'orbDeflect') { // Thunder Ram deflectable orb batted back by a heavy hit
    const r = 14 + expand * 36;
    glow(() => halo(0, 0, r * 1.3, '255,224,112', .78 * (1 - f)));
    lightArc(r, r * .65, 0, 2.2, 4 * (1 - f) + 1, '#ffe478');
    lightArc(r * .72, r * .48, 0, 1.8, 2.4 * (1 - f) + .6, '#8ee8ff');
    for (let i = -2; i <= 2; i++) {
      const a = i * .26, d = 8 + expand * 42;
      pline(4, 0, Math.cos(a) * d, Math.sin(a) * d, i % 2 ? '#8ee8ff' : '#fff8c4', 2 * (1 - f) + .6);
    }
  } else if (o.k === 'steamWall') { // Scald & Quench Thermal Shock center steam column
    const w = wpx(o.w || 74), h = wpx(o.h || 220), a = Math.sin(Math.min(1, f * 6) * Math.PI / 2) * (1 - clamp((f - .82) / .18, 0, 1));
    ctx.save(); ctx.globalAlpha = a;
    glow(() => { halo(-w * .3, -h * .4, w * .9, '255,134,56', .34); halo(w * .3, -h * .4, w * .9, '110,218,255', .34); });
    for (let i = 0; i < 8; i++) {
      const u = (G.t * 1.4 + i / 8) % 1, bx = Math.sin(G.t * 4 + i * 2.3) * (w * .32), by = -u * h;
      const rad = (12 + (i % 3) * 6) * Math.sin(u * Math.PI);
      ctx.beginPath(); ctx.arc(bx, by, rad, 0, 6.284);
      ctx.fillStyle = i % 2 ? 'rgba(242,248,255,.46)' : 'rgba(255,232,210,.36)'; ctx.fill();
    }
    ctx.restore();
  } else if (o.k === 'galePush') { // Auldcinder directional wing-beat wind currents
    const span = wpx(o.span || 260);
    for (let i = 0; i < 7; i++) {
      const u = (f * 1.6 + i * .14) % 1, y = -12 - i * 22, x0 = -span * .4 + u * span * .8;
      ctx.beginPath(); ctx.moveTo(x0 - 24, y); ctx.quadraticCurveTo(x0, y - 5, x0 + 28, y);
      ctx.strokeStyle = `rgba(255,238,196,${.72 * Math.sin(u * Math.PI)})`; ctx.lineWidth = i % 2 ? 2.2 : 1.3; ctx.stroke();
    }
  } else if (o.k === 'emberCrater') { // Auldcinder lingering magma crater after Dive
    const r = wpx(o.r || 95), fade = 1 - clamp((f - .85) / .15, 0, 1);
    ctx.save(); ctx.globalAlpha = fade;
    glow(() => halo(0, -4, r * 1.05, '255,104,36', .36 + .08 * Math.sin(G.t * 7)));
    ctx.beginPath(); ctx.ellipse(0, 0, r, 8, 0, 0, 6.284);
    finishShape('#3a1822', '#ff7a34', 1.5);
    ctx.beginPath(); ctx.ellipse(0, 0, r * .72, 4.5, 0, 0, 6.284);
    finishShape('#ff9438');
    for (let i = 0; i < 5; i++) {
      const u = (G.t * 1.1 + i / 5) % 1;
      flashPoint((hash(i + 3) - .5) * r * 1.4, -2 - u * 26, 3.2 * (1 - u), i % 2 ? '#ffe688' : '#ff6824');
    }
    ctx.restore();
  } else if (o.k === 'brambleVine') { // Bramble Matriarch slowing thorny floor patch
    const r = wpx(o.r || 90), fade = 1 - clamp((f - .85) / .15, 0, 1);
    ctx.save(); ctx.globalAlpha = fade;
    ctx.beginPath(); ctx.ellipse(0, 0, r, 7, 0, 0, 6.284);
    finishShape('rgba(28,68,46,.52)', '#48a45c', 1.4);
    for (let i = -3; i <= 3; i++) {
      const bx = i * (r * .26), h = 6 + (Math.abs(i) % 2) * 5;
      ctx.beginPath(); ctx.moveTo(bx - 6, 1); ctx.quadraticCurveTo(bx, -h, bx + 7, 1);
      ctx.strokeStyle = '#2c7848'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx - 1, -h * .6); ctx.lineTo(bx + 2, -h - 3); ctx.lineTo(bx + 3, -h * .5);
      finishShape('#ffe07d', '#2b1b2e', .8);
    }
    ctx.restore();
  } else if (o.k === 'poisonBurst') { // Venom Burst: bubbling acid-green & violet toxic mist ring on poisoned death
    const r = wpx(o.radius || 105) * (.22 + .78 * expand);
    glow(() => halo(0, 0, r * 1.1, '126,242,72', .58 * (1 - f)));
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.284);
    ctx.strokeStyle = '#7ef248'; ctx.lineWidth = 3.4 * (1 - f) + .6; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * .72, 0, 6.284);
    ctx.strokeStyle = '#b96eff'; ctx.lineWidth = 2 * (1 - f) + .4; ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * .785 + f * .8, dist = r * (.45 + .52 * f);
      ctx.beginPath(); ctx.arc(Math.cos(a) * dist, Math.sin(a) * dist - f * 8, (4.2 - f * 2.4) * (i % 2 ? 1 : .75), 0, 6.284);
      finishShape(i % 2 ? '#9cff5e' : '#c07aff', '#274d1c', 1);
    }
  } else if (o.k === 'earthTremor') { // Earth Stone Tremor: jagged amber-stone ground spikes & dust shockwave
    const r = wpx(o.radius || 92) * (.26 + .74 * expand);
    glow(() => halo(0, -6, r * .88, '217,146,70', .44 * (1 - f)));
    ctx.beginPath(); ctx.ellipse(0, -2, r, r * .22, 0, 0, 6.284);
    ctx.strokeStyle = '#d99246'; ctx.lineWidth = 3.2 * (1 - f) + .6; ctx.stroke();
    ctx.strokeStyle = '#ffe2a8'; ctx.lineWidth = 1.4 * (1 - f) + .3; ctx.stroke();
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      const u = clamp(f * 1.55 - i * .13, 0, 1);
      if (u <= 0 || u >= 1) continue;
      const sx = side * (16 + i * 20), h = (24 - i * 4) * Math.sin(Math.PI * Math.sqrt(u));
      ctx.beginPath(); ctx.moveTo(sx - 6, 0); ctx.lineTo(sx - 1, -h * .72); ctx.lineTo(sx + side * 3, -h); ctx.lineTo(sx + 6, 0);
      finishShape(i % 2 ? '#c47b3a' : '#8a624a', '#3d241c', 1.2);
      ctx.beginPath(); ctx.moveTo(sx - 1, -h * .72); ctx.lineTo(sx + side * 3, -h); ctx.lineTo(sx + 3, 0);
      finishShape('#f6d28a');
    }
  } else if (o.k === 'holyBrand') { // Holy Solar Brand detonation: radiant 8-point gold sunburst & rising light motes
    const r = 16 + expand * 34;
    glow(() => halo(0, 0, r * 1.35, '255,232,122', .74 * (1 - f)));
    ctx.beginPath(); ctx.arc(0, 0, r * .85, 0, 6.284);
    ctx.strokeStyle = '#ffe87a'; ctx.lineWidth = 2.6 * (1 - f) + .5; ctx.stroke();
    ctx.save(); ctx.rotate(f * .7);
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      const len = r * (i % 2 ? .72 : 1.15);
      ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(2.4, -len * .6); ctx.lineTo(0, -len); ctx.lineTo(-2.4, -len * .6);
      finishShape('#fffbe0', '#e09d2c', .9);
    }
    ctx.restore();
    flashPoint(0, 0, 13 * (1 - f), '#ffffff');
  } else if (o.k === 'portalSpawn') { // Boss reinforcement summon vortex
    const r = 10 + expand * 28;
    glow(() => halo(0, 0, r * 1.3, '196,128,255', .72 * (1 - f)));
    ctx.beginPath(); ctx.ellipse(0, 0, r * .72, r, 0, 0, 6.284);
    ctx.strokeStyle = '#c87aff'; ctx.lineWidth = 3 * (1 - f) + .6; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, r * .46, r * .72, 0, 0, 6.284);
    ctx.strokeStyle = '#ffe89a'; ctx.lineWidth = 1.6 * (1 - f) + .4; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + f * 3.2;
      flashPoint(Math.cos(a) * r * .7, Math.sin(a) * r, 3.4 * (1 - f), i % 2 ? '#ffe89a' : '#e0b0ff');
    }
  } else if (o.k === 'ritualOpen') { // Ritual altar seal shatter & boss rift opening
    const r = 18 + expand * 74, pillarH = 140 * (1 - f * 0.35), pillarW = (18 + 10 * (1 - f)) * (1 - f * 0.5);
    glow(() => {
      halo(0, 0, r * 1.05, '196,128,255', 0.62 * (1 - f));
      rect(-pillarW / 2, -pillarH + 30, pillarW, pillarH, `rgba(218,164,255,${0.32 * (1 - f)})`);
      rect(-pillarW / 4, -pillarH + 30, pillarW / 2, pillarH, `rgba(255,238,164,${0.48 * (1 - f)})`);
    });
    ctx.beginPath(); ctx.ellipse(0, 26, r, r * 0.28, 0, 0, 6.284);
    ctx.strokeStyle = '#c87aff'; ctx.lineWidth = 3.2 * (1 - f) + 0.6; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 26, r * 0.72, r * 0.2, 0, 0, 6.284);
    ctx.strokeStyle = '#ffe68c'; ctx.lineWidth = 2 * (1 - f) + 0.4; ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + f * 2.8;
      const sx = Math.cos(a) * (14 + expand * 52), sy = -10 + Math.sin(a) * (18 + expand * 28) - f * 28;
      flashPoint(sx, sy, (4.8 - (i % 2) * 1.4) * (1 - f), i % 2 ? '#ffe896' : '#e4b8ff');
    }
    flashPoint(0, -10, 15 * (1 - f), '#fff9db');
  }
  else if (o.k === 'pact') drawPact(o);
  else if (o.k === 'hex' || o.k === 'sunburst') {
    const gold = o.k === 'sunburst', r = (gold ? 91 : o.big ? 40 : 29)*expand;
    ctx.rotate(f*.9);
    for (let i=0;i<8;i++) {
      ctx.rotate(Math.PI/4);
      ctx.beginPath(); ctx.moveTo(0,-r*.53); ctx.lineTo(3,-r*.86);
      ctx.lineTo(0,-r*(i%2 ? 1 : 1.32)); ctx.lineTo(-3,-r*.86);
      finishShape(gold ? '#fffbd2' : '#ffadff',gold ? '#ffa135' : '#9620b2');
      if (i%2) flashPoint(0,-r,4);
    }
  } else if (o.k === 'shadowstep') {
    const x = wpx(o.from-o.x), y = wpx(o.fromY-o.y);
    ctx.translate(0,-21);
    for (let i=-2;i<=2;i++) {
      ctx.beginPath(); ctx.moveTo(0,0);
      ctx.quadraticCurveTo(x*.4,y*.6+i*(7+17*f),x,y+i*4);
      ctx.quadraticCurveTo(x*.5,y*.5+i*(12+17*f)+6,0,0);
      finishShape(i%2 ? '#8d3fcb' : '#341454','#fc98f3');
    }
    for (let i=0;i<13;i++) {
      const u = hash(i+16);
      ctx.save(); ctx.translate(x*u,y*u+(hash(i)-.5)*77*expand);
      ctx.rotate(4*f+i);
      ctx.beginPath(); ctx.moveTo(-7,0); ctx.quadraticCurveTo(-2,-6,5,0);
      ctx.quadraticCurveTo(1,6,-7,0); finishShape(i%2 ? '#ff6da9' : '#652984','#ffaff0');
      ctx.restore();
    }
  } else if (o.k === 'fang') {
    const r = o.step ? 82 : 49;
    for (let i=0;i<(o.step ? 2 : 1);i++) {
      ctx.save(); ctx.rotate((i || o.reverse ? 1 : -1)*.69);
      const head = r*(2*ease(Math.min(1,f*2.7))-1);
      ctx.scale(1,1-f*f);
      ctx.beginPath(); ctx.moveTo(-r,0); ctx.quadraticCurveTo(0,-24,head,0);
      ctx.quadraticCurveTo(0,6,-r,0); finishShape('#301845','#e044be',2);
      ctx.beginPath(); ctx.moveTo(-r,-1); ctx.quadraticCurveTo(0,-18,head,0);
      ctx.quadraticCurveTo(0,-7,-r,-1); finishShape('#fff1fa','#ff8cdf');
      flashPoint(head,0,7);
      ctx.restore();
    }
  } else if (o.k === 'sweep') {
    const r = wpx(o.reach);
    ctx.scale(1,o.reverse ? -1 : 1); ctx.translate(r*.3,0);
    const a = -.86+3*expand;
    lightArc(r*.7,31,a,2.65,6,'#f86923');
    lightArc(r*.6,24,a+.18,2.32,2,'#ffbd40');
    flashPoint(r*.7*Math.cos(a),31*Math.sin(a),7);
  } else if (o.k === 'shurikenCast') {
    const a = -0.7 + expand * 1.9;
    glow(() => halo(10, 0, 20 * (1 - f), '232,120,255', 0.65 * (1 - f)));
    lightArc(22 + expand * 12, 14 + expand * 6, a, 2.2, 3.6 * (1 - f * 0.5), '#e26eff');
    lightArc(16 + expand * 9, 10 + expand * 4, a + 0.15, 1.8, 1.8, '#fff2ff');
    flashPoint(14 + expand * 24, -4 + expand * 6, 7 * (1 - f), '#fff5ff');
  } else if (o.k === 'shurikenTurn') {
    const r = 14 + expand * 26;
    glow(() => halo(0, 0, r * 1.1, '255,115,220', 0.75 * (1 - f)));
    for (let i = 0; i < 2; i++) {
      ctx.save(); ctx.rotate(i * Math.PI + f * 3.8);
      lightArc(r, r * 0.78, 0.4, 2.6, 3.4 * (1 - f * 0.4), '#ff74d8');
      ctx.restore();
    }
    flashPoint(0, 0, 12 * (1 - f), '#fff6d6');
  } else if (o.k === 'shurikenCatch') {
    const r = 22 * (1 - expand * 0.65);
    glow(() => halo(0, 0, 22 * (1 - f), '215,120,255', 0.6 * (1 - f)));
    lightArc(r, r, f * 5, 3.2, 2.6 * (1 - f * 0.5), '#e498ff');
    flashPoint(0, 0, 9 * (1 - f), '#ffffff');
  } else if (o.k === 'fan') {
    ctx.translate(18,0); ctx.scale(.34,1);
    for (let i=0;i<3;i++) {
      ctx.rotate(Math.PI*2/3); lightArc(12+18*expand,12+18*expand,2*f,1.82,3,'#4be3b6');
      flashPoint(0,-12-18*expand,6);
    }
  } else if (o.k === 'perfectDodge') {
    const r = 16 + 26 * expand;
    glow(() => halo(0, 0, r * 1.1, '255,230,120', 0.68 * (1 - f)));
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#fff399'; ctx.lineWidth = 3.2 * (1 - f) + 0.6; ctx.stroke();
    flashPoint(0, 0, 14 * (1 - f), '#ffffff');
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + f * 1.2;
      flashPoint(Math.cos(a) * r, Math.sin(a) * r, 4.5 * (1 - f), '#ffe478');
    }
  } else if (o.k === 'thirdBurst') {
    const st = o.style, r = Math.min(46, wpx(o.reach || 100) * 0.56);
    if (st === 'knight' || st === 'paladin') {
      glow(() => halo(0, 0, r * (st === 'paladin' ? 1.15 : 0.95), '255,222,120', 0.62 * (1 - f)));
      lightArc(r * (0.45 + 0.55 * expand), r * 0.72, -1.15 + f * 0.85, 2.55, 5.2 * (1 - f * 0.55), '#ffe47a');
      lightArc(r * (0.35 + 0.48 * expand), r * 0.58, -1.0 + f * 0.9, 2.15, 2.2, '#ffffff');
      if (st === 'paladin') {
        ctx.beginPath(); ctx.arc(0, 0, r * (0.35 + 0.62 * expand), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,244,168,${0.85 * (1 - f)})`; ctx.lineWidth = 2.2; ctx.stroke();
      }
      for (let i = 0; i < 5; i++) {
        const a = -0.9 + i * 0.42;
        flashPoint(Math.cos(a) * r * (0.4 + 0.65 * expand), Math.sin(a) * r * (0.4 + 0.65 * expand), 4.5 * (1 - f), '#fff5c2');
      }
    } else if (st === 'lord') {
      glow(() => halo(10, 0, r * 0.95, '255,112,72', 0.56 * (1 - f)));
      ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(r * (0.65 + 0.55 * expand), 0); ctx.lineTo(-14, 4);
      finishShape('#fff5d6', '#ff6440', 1.6);
      for (let i = 0; i < 3; i++) {
        const u = clamp(expand - i * 0.14, 0, 1);
        ctx.save(); ctx.translate(i * 12 + u * 8, 0); ctx.scale(0.32, 1);
        ctx.beginPath(); ctx.arc(0, 0, (12 + i * 5) * (0.5 + 0.6 * u), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,190,104,${0.9 * (1 - f)})`; ctx.lineWidth = 2.6; ctx.stroke();
        ctx.restore();
      }
    } else if (st === 'ranger' || st === 'marksman') {
      glow(() => halo(0, 0, r * 0.85, '98,255,192', 0.55 * (1 - f)));
      for (let i = 0; i < 2; i++) {
        ctx.save(); ctx.translate(i * 10 * expand, 0); ctx.scale(0.36, 1);
        ctx.beginPath(); ctx.arc(0, 0, (12 + 18 * expand) + i * 6, 0, Math.PI * 2);
        ctx.strokeStyle = i ? '#ffe87a' : '#6effcf'; ctx.lineWidth = 2.8 * (1 - f * 0.5); ctx.stroke();
        ctx.restore();
      }
      for (const s of [-1, 1]) feather(-6, s * 6, 18 * (1 - f * 0.35), 4.5 * (1 - f * 0.4), s * 0.42, '#8affd4', '#167a6e');
    } else if (st === 'assassin') {
      glow(() => halo(0, 0, r * 0.9, '232,102,255', 0.64 * (1 - f)));
      for (const s of [-1, 1]) {
        ctx.save(); ctx.rotate(s * 0.72);
        lightArc(r * 0.78, 12, -0.4 + expand * 1.1, 2.2, 4.4 * (1 - f * 0.5), s > 0 ? '#ff6ee0' : '#d898ff');
        flashPoint(r * 0.45 * expand, 0, 5.5 * (1 - f), '#fff5ff');
        ctx.restore();
      }
    } else if (st === 'warlock') {
      glow(() => halo(0, 0, r * 0.95, '168,98,255', 0.62 * (1 - f)));
      ctx.save(); ctx.rotate(f * 2.4);
      const rr = 14 + 22 * expand;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        lightArc(rr, rr, 0.2, 1.05, 3 * (1 - f * 0.45), i % 2 ? '#ff8ef0' : '#8e5aff');
        flashPoint(0, -rr, 4 * (1 - f), '#f6ddff');
      }
      ctx.restore();
      flashPoint(0, 0, 12 * (1 - f), '#e8c4ff');
    } else {
      glow(() => halo(0, 0, r * 0.95, '124,205,255', 0.62 * (1 - f)));
      ctx.save(); ctx.rotate(-f * 1.6);
      const rr = 12 + 24 * expand;
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(rr, 0); ctx.lineTo(0, 3);
        finishShape(i % 2 ? '#8ce8ff' : '#d4b8ff', '#ffffff', 0.9);
      }
      ctx.restore();
      flashPoint(0, 0, 14 * (1 - f), '#ffffff');
    }
  } else if (o.k === 'portalClose') {
    const k = 1 - f, r = Math.max(1, 34 * k);
    glow(() => halo(0, 0, r * 1.45, '124,205,255', 0.65 * k));
    ctx.save(); ctx.rotate(f * 5.2);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.62, r, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(176,245,255,${0.9 * k})`; ctx.lineWidth = 3 * k + 0.5; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.4, r * 0.72, 0.5, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,222,132,${0.85 * k})`; ctx.lineWidth = 2 * k + 0.4; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + f * 4.5, sr = r * 1.08;
      flashPoint(Math.cos(a) * sr, Math.sin(a) * sr, 4.5 * k, i % 2 ? '#ffe999' : '#d6ffff');
    }
    ctx.restore();
    flashPoint(0, 0, (f > 0.65 ? 18 * (1 - (f - 0.65) / 0.35) : 6 + 10 * f), '#ffffff');
  } else if (o.k === 'warcry') {
    const rad = wpx(o.radius || 360) * 0.45 * expand;
    glow(() => halo(0, 0, Math.min(85, rad * 0.75), '255,214,104', 0.42 * (1 - f)));
    for (let i = 0; i < 2; i++) {
      const rr = Math.max(4, rad - i * 18);
      ctx.beginPath(); ctx.ellipse(0, 0, rr, rr * 0.46, 0, 0, Math.PI * 2);
      ctx.strokeStyle = i ? `rgba(255,244,188,${0.85 * (1 - f)})` : `rgba(255,184,78,${0.9 * (1 - f)})`;
      ctx.lineWidth = (i ? 2.1 : 3.4) * (1 - f * 0.55); ctx.stroke();
    }
    for (const s of [-1, 1]) {
      const cx = s * Math.min(92, 16 + rad * 0.6);
      lightArc(10, 14, s > 0 ? -0.9 : Math.PI - 0.9, 1.8, 2.8 * (1 - f * 0.4), '#ffe98a');
      flashPoint(cx, 0, 5.5 * (1 - f), '#fff6d0');
    }
  } else if (o.k === 'packClear') {
    const r = 18 + 34 * expand;
    glow(() => halo(0, 0, r * 1.1, '255,222,110', 0.58 * (1 - f)));
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,240,148,${0.92 * (1 - f)})`; ctx.lineWidth = 3 * (1 - f) + 0.5; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + f * 2.1;
      flashPoint(Math.cos(a) * r, Math.sin(a) * r, 5.5 * (1 - f), i % 2 ? '#ffffff' : '#ffd86b');
    }
  }
}
