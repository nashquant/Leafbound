'use strict';
// Poses are cached per species. Move them around the feet or the centre of flight.
// All the timings below follow the simulation, including its pause and hit stop.
function monSprite(m) {
  const d = m.d, active = m.moving || d.fly;
  let pose = '', frame = 0;
  if (m.seal?.rite === 'twins') {
    const q = m.seal;
    pose = q.phase === 'down' ? (q.downT <= 1.2 ? 'rise' : 'down') : q.phase === 'open' ? 'open' : q.casting ? 'tele' : '';
    frame = Math.floor(m.ph * (pose === 'tele' ? 8 : pose === 'rise' ? 6 : 5)) % 4;
  } else if (m.seal?.rite === 'diver') {
    pose = m.seal.phase === 'open' ? 'open' : m.bs === 'walk' ? '' : m.bs;
    frame = Math.floor(m.ph * (pose === 'tele' ? 8 : pose === 'open' ? 5 : 4)) % 4;
  } else if (d.boss || d.prop) {
    if (m.type === 'pylon') pose = m.hitT > 0.08 ? 'hurt' : '';
    else if (m.type === 'ironback') pose = m.bs === 'tele' ? 'tele' : (m.plates === 2 ? 'plate2' : m.plates === 1 ? 'plate1' : m.plates === 0 ? 'open' : '');
    else pose = m.seal?.casting ? 'tele' : m.bs === 'walk' ? '' : m.bs;
    frame = Math.floor(m.ph * (m.bs === 'charge' ? 17 : 5)) % (d.cast ? 8 : 4);
  } else if (m.type === 'kelpling' && m.lurk) {
    pose = 'root'; frame = Math.floor(m.ph * 4) % 4;
  } else if (d.shell && (m.stun > 0 || m.ice > 0 || m.lift > 0)) pose = 'exposed';
  else if (m.hitT > .09 || m.stun > 0 || m.lift > 0 || (d.dive && m.recover > 0)) pose = 'hurt';
  else if (m.cast > 0 || m.mendT > 0 || m.plan?.warn > 0) pose = 'brace';
  else if (!m.lurk && m.listen <= 0) {
    if (!d.cast && !m.plan && m.ph % 3.4 < .115) pose = 'blink';
    else {
      const speed = m.plan ? 18 : active ? (d.cast ? 10 : 8) : d.cast ? 5 : 3;
      frame = Math.floor(m.ph * speed) % (d.cast ? 8 : 4);
    }
  }
  if (m.type === 'chartwick') pose += ':amber';
  return mon(m.type,frame,pose,d.elite);
}

function drawCreature(m,x,y) {
  const d = m.d, s = monSprite(m), w = wpx(d.w), h = wpx(d.h);
  const rise = (m.lift > 0 || m.plan?.progress || m.bs === 'fly') && !d.fly ? wpx(m.baseY - m.y) : 0;
  if (!m.decoy) shadow(x, (d.fly ? GY : y + rise) + 1, w * (d.fly ? .3 : .42) / (1+rise/80));
  if (d.elite) glow(() => halo(x,y-h/2,w,'255,200,90',.24+.08*Math.sin(G.t*4)));
  ctx.save(); ctx.translate(x,y); ctx.scale(m.face,1);
  if ((m.lurk && m.type !== 'kelpling') || m.emerge > 0) {
    const q = m.lurk ? 0 : 1-m.emerge/.28;
    ctx.beginPath(); ctx.rect(-w,-2*h,2*w,2*h); ctx.clip();
    ctx.translate(0,19*(1-ease(q))-5*Math.sin(Math.PI*q));
  }
  if (d.boss || d.prop) {
    if (d.boss || m.decoy) bossMotion(m.decoy ? m.owner : m); // a mask moves like the one it copies
  } else if (!m.lurk && m.ice <= 0 && m.listen <= 0) {
    if (m.lift > 0) {
      const arc = Math.sin(Math.PI*m.lift/.55);
      ctx.translate(0,-h*.5); ctx.rotate(m.face*Math.sign(m.kbv)*.85*arc); ctx.translate(0,h*.5);
      lightArc(.66*w,5,G.t*15,4.2,2,'#59edc3');
    } else if (m.stun > 0) ctx.rotate(.095*Math.sin(m.ph*7));
    else if (m.plan) rushMotion(m,w,h);
    else if (m.cast > 0) {
      const q = ease(1-m.cast/MON_CAST_TIME);
      ctx.translate(-3*q,0); ctx.rotate(-q*.14);
      ctx.scale(1+q*.13,1-q*.12);
    } else if (m.recoil > 0) {
      const q = Math.sin(Math.PI*Math.sqrt(1-m.recoil/.21));
      ctx.translate(-3*q,0); ctx.rotate(.23*q); ctx.scale(1-q*.12,1+q*.095);
    } else if (m.recover > 0) {
      const q = Math.min(1,m.recover*4);
      ctx.scale(1+.1*q,1-q*(.15+.055*Math.sin(m.ph*19)));
    } else if (d.fly) ctx.rotate(.085*Math.sin(m.ph*4)+(m.moving ? .08 : 0));
    else if (!d.cast && m.moving) {
      const step = Math.sin(m.ph*4*Math.PI);
      ctx.translate(0,-Math.abs(step)*(m.type === 'fox' ? 3 : 1.3));
      ctx.rotate(.045*step);
    } else if (!d.cast) {
      const breath = .031*Math.sin(m.ph*4);
      ctx.scale(1-breath*.62,1+breath);
    }
    if (m.hitT > 0) recoilPose(m,h);
  }
  blit(s,0,0);
  // Brief translucent highlights preserve faces, silhouettes and boss tells.
  if (m.hitT > 0) {
    const flash = 1-(MON_HIT_TIME-m.hitT)/.073;
    if (flash > 0) {
      ctx.globalAlpha = (d.boss ? .38 : .83)*flash;
      blit(flashOf(s),0,0);
    }
  }
  ctx.restore();
  if (m.cast > 0 && m.d.shot) chargeShot(m,x,y);
  if (!d.boss && !d.prop && m.hitT > 0 && m.ice <= 0) hitAccent(m,x,y-h*.48,w);
}

function recoilPose(m,h) {
  const f = 1-m.hitT/MON_HIT_TIME, d = m.d;
  const force = (d.elite ? .65 : 1)*(m.heavyHit ? 1.42 : 1);
  const kick = Math.sin(Math.PI*Math.sqrt(f)), side = m.hitDir*m.face;
  const bend = Math.sin(2*Math.PI*f)*(1-f)*force;
  const squash = Math.cos(3*Math.PI*f)*(1-f)**2*force;
  ctx.translate(side*kick*force*2,-kick*force*(d.fly ? 5 : 3));
  ctx.translate(0,-h*.42);
  ctx.rotate(side*(.28*bend+.13*kick*force));
  ctx.scale(1+.18*squash,1-.19*squash);
  ctx.translate(0,h*.42);
}

function rushMotion(m,w,h) {
  const q = m.plan, fly = m.d.fly;
  if (m.d.breach && q.warn <= 0) {
    ctx.translate(0,-h/2); ctx.rotate(1.22*Math.tanh((q.progress-.5)*6)); ctx.translate(0,h/2);
    return;
  }
  if (q.warn > 0) {
    const k = ease(1-q.warn/q.windup);
    ctx.translate(-k*4+Math.sin(G.t*53)*k*.6,fly ? -k*5 : 0);
    ctx.rotate((fly ? -.18 : .12)*k);
    ctx.scale(1+.12*k,1-.2*k);
    return;
  }
  const lunge = Math.sin(Math.PI*q.progress);
  const color = m.type === 'rime' || m.type === 'glasscrag' ? '#a6fbff' : '#ffe09b';
  if (fly) ctx.rotate(Math.atan2(q.y-q.fromY,Math.abs(q.x-q.fromX))*lunge);
  ctx.save(); ctx.translate(-w*.23,-h*.44); ctx.globalAlpha = lunge*.8;
  for (let i=0;i<5;i++) {
    const py = h*(i-2)*.15;
    const len = (14+hash(i+12)*24)*lunge;
    ctx.beginPath(); ctx.moveTo(0,py-1.2); ctx.lineTo(-len,py); ctx.lineTo(0,py+1.2);
    finishShape(i%2 ? '#fff' : color);
  }
  ctx.restore();
  ctx.scale(1+.14*lunge,1-.1*lunge);
}

// Build the actual projectile at its launch anchor. An interrupted cast leaves no orb behind.
function chargeShot(m,x,y) {
  const k = 1-m.cast/MON_CAST_TIME, sh = m.d.shot.k;
  const hue = sh === 'thorn' ? '#d7fa72' : sh === 'spore' ? '#acb5ff' : '#8efff0';
  ctx.save(); ctx.translate(x+m.face*wpx(m.d.w*.4),y-wpx(m.d.h*.55));
  ctx.scale(m.face,1);
  glow(()=>halo(0,0,11+10*k,sh === 'thorn' ? '174,250,66' : '100,196,255',k*.7));
  for (let i=0;i<5;i++) {
    const a = i*1.257+k*3, r = 5+(1-k)*16;
    flashPoint(r*Math.cos(a),r*Math.sin(a),1.2+1.4*k,hue);
  }
  const size = .16+.84*ease(k);
  ctx.scale(size,size); blit(shotArt(sh,anim(10,2)),0,0);
  ctx.restore();
}

function bossMotion(m) {
  const q = m.seal;
  const calm = q?.phase === 'calm' || q?.phase === 'down' || m.bs === 'sleep';
  const ph = bossPhase(m);
  if (!calm) {
    // Universal subtle breathing anchored at y = 0 (stronger cadence in Phases II/III)
    const br = Math.sin(m.ph * (2.6 + ph * 0.6)) * (0.016 + ph * 0.005);
    ctx.scale(1 - br * 0.6, 1 + br);
    // Phase III enraged heat shimmer & rising crimson-gold sparks (deterministic G.t)
    if (ph >= 3 && q?.phase !== 'open') {
      const bw = wpx(m.d.w), bh = wpx(m.d.h);
      glow(() => halo(0, -bh * 0.45, bw * 0.6, '255,105,65', 0.14 + 0.05 * Math.sin(G.t * 6)));
      for (let i = 0; i < 4; i++) {
        const u = (G.t * 1.4 + i / 4) % 1;
        const sx = Math.sin(G.t * 3 + i * 2.2) * bw * 0.34, sy = -8 - u * bh * 0.92;
        flashPoint(sx, sy, 2.6 * (1 - u * 0.6), i % 2 ? '#ff6f48' : '#ffd87a');
      }
    }
    // Tactile boss hit recoil so strikes feel weighty without breaking telegraphs
    if (m.hitT > 0) {
      const f = 1 - m.hitT / MON_HIT_TIME;
      const kick = Math.sin(Math.PI * Math.sqrt(f)) * (m.heavyHit ? 1.35 : 0.9);
      const sq = Math.cos(3 * Math.PI * f) * (1 - f) ** 2 * 0.055;
      ctx.translate(m.hitDir * m.face * kick * 1.6, 0);
      ctx.scale(1 + sq, 1 - sq * 1.1);
    }
  }
  if (q?.rite === 'diver') {
    if (q.phase === 'open') { // tangled in chain / gasping air bubbles out of his brass helmet
      ctx.translate(Math.sin(G.t * 18) * 1.1, 0);
      for (let i = 0; i < 4; i++) {
        const u = (G.t * 1.4 + i / 4) % 1;
        const bx = -10 + Math.sin(G.t * 5 + i * 2.1) * 9, by = -44 - u * 34;
        ctx.save(); ctx.globalAlpha = .75 * (1 - u);
        ctx.beginPath(); ctx.arc(bx, by, 2.4 * (1 - u * .4), 0, 6.284);
        ctx.fillStyle = 'rgba(130,245,255,.35)'; ctx.fill();
        ctx.strokeStyle = '#dfffff'; ctx.lineWidth = .9; ctx.stroke();
        ctx.restore();
      }
    }
    return;
  }
  if (q?.rite === 'twins') {
    if (q.phase === 'open') ctx.translate(Math.sin(G.t * 34) * 1.2, 0);
    else if (q.phase === 'down' && q.downT <= 1.2) { // rising back up: ember or frost wisps lift around her
      const k = 1 - q.downT / 1.2, cold = m.type === 'quench';
      glow(() => halo(0, -24, 24 + 18 * k, m.d.tint, .25 + .45 * k));
      for (let i = 0; i < 6; i++) {
        const u = (G.t * 2.4 + i / 6) % 1;
        flashPoint(Math.sin(i * 3.1 + G.t * 4) * 18, -4 - u * 48, 3.2 * (1 - u), cold ? '#c8fbff' : '#ffdf78');
      }
    } else if (q.casting) {
      ctx.translate(0, -2 + Math.sin(G.t * 14) * 1.4);
    }
    return;
  }
  if (q?.rite === 'kraken') {
    const k = q.duration ? clamp(1 - q.left / q.duration, 0, 1) : 0;
    if (q.phase === 'coil') {
      ctx.scale(1 + 0.045 * k, 1 - 0.06 * k);
      for (let i = 0; i < 5; i++) {
        const u = (G.t * 1.8 + i / 5) % 1;
        flashPoint((i - 2) * 22 + Math.sin(G.t * 4 + i) * 6, -14 - u * 90, 3 * (1 - u * 0.5), i % 2 ? '#cf82db' : '#ffba52');
      }
    } else if (q.phase === 'strike') {
      ctx.scale(0.95, 1.07);
    } else if (q.phase === 'swell') {
      ctx.scale(1 + 0.05 * Math.sin(k * Math.PI), 1 - 0.055 * Math.sin(k * Math.PI));
      for (let i = 0; i < 6; i++) {
        const a = G.t * 4 + i * 1.047, r = 56 + 14 * Math.sin(G.t * 3 + i);
        flashPoint(Math.cos(a) * r, -54 + Math.sin(a) * 16, 2.8, i % 2 ? '#80fff3' : '#d8ffff');
      }
    } else if (q.phase === 'open') {
      ctx.translate(Math.sin(G.t * 24) * 1.4, 0);
      glow(() => halo(20, -108, 28, '105,255,232', 0.34 + 0.12 * Math.sin(G.t * 10)));
    }
    return;
  }
  if (q?.rite === 'harbor') {
    if (q.phase === 'sweep' || q.phase === 'focus') {
      glow(() => halo(4, -84, 28, '255,216,110', 0.35 + 0.1 * Math.sin(G.t * 12)));
      ctx.rotate(0.035);
    } else if (q.phase === 'open') {
      ctx.translate(Math.sin(G.t * 26) * 1.1, 0);
      for (let i = 0; i < 4; i++) {
        const u = (G.t * 1.45 + i / 4) % 1;
        const sx = -12 + i * 8 + Math.sin(G.t * 4 + i * 1.7) * 5, sy = -96 - u * 40;
        ctx.save(); ctx.globalAlpha = 0.72 * (1 - u);
        ctx.beginPath(); ctx.arc(sx, sy, 3.2 + u * 3.8, 0, 6.284);
        ctx.fillStyle = '#e0fff4'; ctx.fill();
        ctx.strokeStyle = '#6ed4c5'; ctx.lineWidth = 0.8; ctx.stroke();
        ctx.restore();
      }
    }
    return;
  }
  if (q?.rite === 'chartwick') {
    if (q.phase === 'trace') {
      ctx.rotate(-0.07);
      for (let i = 0; i < 3; i++) {
        const u = (G.t * 2.2 + i / 3) % 1;
        flashPoint(18 + Math.sin(i * 2.1 + G.t * 5) * 8, -40 - u * 26, 2.4 * (1 - u), '#ffcf66');
      }
    } else if (q.phase === 'dash') {
      ctx.rotate(0.14);
      for (let i = 0; i < 4; i++) {
        const t = (G.t * 5.5 + hash(i)) % 1;
        pline(-18 - 44 * t, -10 - i * 11, -8 - 14 * t, -10 - i * 11, i % 2 ? '#ffd26b' : '#fff7c4', 1.4);
      }
    } else if (q.phase === 'open' || m.bs === 'daze') {
      ctx.translate(Math.sin(G.t * 16) * 1.0, 0);
    }
    return;
  }
  if (m.type === 'matriarch') {
    if (m.bs === 'tele') {
      ctx.scale(0.95, 1.06);
      for (let i = 0; i < 4; i++) {
        const a = G.t * 3.5 + i * 1.57;
        flashPoint(Math.cos(a) * 34, -46 + Math.sin(a) * 20, 2.8, i % 2 ? '#ff6b8b' : '#8ef26e');
      }
    } else if (q?.phase === 'open') {
      ctx.rotate(Math.sin(G.t * 8) * 0.05);
      glow(() => halo(3, -36, 16, '255,180,70', 0.25 + 0.14 * Math.sin(G.t * 15)));
    }
    return;
  }
  if (m.type === 'broodmother') {
    ctx.translate(Math.sin(G.t * 2.4) * 2.5, Math.sin(G.t * 4.8) * 2.2);
    for (let i = 0; i < 3; i++) {
      const u = (G.t * 0.9 + i / 3) % 1;
      flashPoint(Math.sin(G.t * 2.1 + i * 2.4) * 30, -14 - u * 52, 2.2 * Math.sin(u * Math.PI), i % 2 ? '#7fe8ff' : '#d9b8ff');
    }
    if (m.bs === 'tele') {
      ctx.translate(0, -3);
      glow(() => halo(-2, -22, 22, '127,232,255', 0.34 + 0.12 * Math.sin(G.t * 14)));
    } else if (q?.phase === 'open') {
      ctx.rotate(Math.sin(G.t * 14) * 0.07);
    }
    return;
  }
  if (m.type === 'ironback') {
    if (m.bs === 'tele') {
      ctx.scale(1.07, 0.91);
      for (let i = 0; i < 4; i++) {
        const u = (G.t * 3.8 + i / 4) % 1;
        flashPoint(-28 - u * 22, -4 - u * 10, 2.8 * (1 - u), i % 2 ? '#ff944d' : '#ffe88a');
      }
    }
    if (m.plates < 3) {
      for (let i = 0; i < 3 - m.plates; i++) {
        const u = (G.t * 2.1 + i * 0.37) % 1;
        flashPoint(-10 + i * 10 + Math.sin(G.t * 5 + i) * 5, -42 - u * 28, 2.4 * (1 - u), i % 2 ? '#ff7634' : '#ffe478');
      }
    }
    return;
  }
  if (m.type === 'frostclaw') {
    if (m.bs === 'tele') {
      ctx.scale(1.08, 0.89);
      for (let i = 0; i < 4; i++) {
        const u = (G.t * 2.6 + i / 4) % 1;
        flashPoint(32 + u * 20, -38 + Math.sin(G.t * 6 + i) * 4, 2.8 * (1 - u), i % 2 ? '#a8f8ff' : '#ffffff');
      }
    } else if (m.bs === 'charge') {
      ctx.rotate(0.1);
      for (let i = 0; i < 5; i++) {
        const t = (G.t * 6 + hash(i + 3)) % 1;
        pline(-22 - 52 * t, -8 - i * 9, -12 - 14 * t, -8 - i * 9, i % 2 ? '#98f2ff' : '#ffffff', 1.6);
      }
    }
    return;
  }
  if (!q || q.rite) return;
  if (m.bs === 'tele') {
    const k = clamp(1-q.left/.85,0,1);
    if (m.type === 'golem') {
      ctx.scale(1-k*.035,1+k*.035);
      for (const side of [-1,1]) {
        glow(()=>halo(side*28,-76,22,'52,211,255',.68*k));
        flashPoint(side*29,-84,7*k,'#c7fbff');
      }
    } else {
      ctx.translate(-4*k,0); ctx.scale(1+.045*k,1-.1*k);
      for (let i=0;i<4;i++) {
        const u=(G.t*3+i/4)%1;
        flashPoint(-24-u*18,-u*8,3*(1-u)*k);
      }
    }
  } else if (m.bs === 'charge') {
    ctx.rotate(.065);
    for (let i=0;i<6;i++) {
      const t = (G.t*5+hash(i))%1;
      pline(-23-56*t,-6-i*7,-15-16*t,-6-i*7,i%2 ? '#ffe792' : '#fff',1.5);
    }
  }
}

function dazedStar(x,y,r,a) {
  ctx.beginPath();
  for (let i=0;i<10;i++) {
    const b=a+i*Math.PI/5, len=i%2 ? r*.48 : r;
    ctx.lineTo(x+len*Math.cos(b),y+len*Math.sin(b));
  }
  finishShape('#ffdc48','#b96125',1);
  flashPoint(x-.2*r,y-.16*r,.47*r,'#fffbe0');
}
function drawDizzy(x,y) {
  ctx.save(); ctx.translate(x,y);
  lightArc(15,3,G.t*5,4.8,.9,'#ffae36');
  for (let i=0;i<3;i++) {
    const a = G.t*5+i*Math.PI*2/3;
    dazedStar(15*Math.cos(a),3*Math.sin(a),3.3+Math.sin(a),a*.8);
  }
  ctx.restore();
}

const IMPACT_HUE = {fire:'#ff892b',wind:'#42eab9',water:'#83e8ff',spark:'#6dbaff',shadow:'#db76ff',poison:'#7ef248',earth:'#d99246',holy:'#ffe87a'};
function hitAccent(m,x,y,w) {
  const f = 1-m.hitT/MON_HIT_TIME, r = w*.53;
  ctx.save(); ctx.translate(x,y); ctx.scale(m.hitDir,1); ctx.globalAlpha = 1-f*f;
  if (m.impact === 'spark') {
    shockArcs(r,f);
  } else if (m.impact === 'fire') {
    for (let i=0;i<3;i++) flameTongue((i-1)*r*.76,r*.63-f*r,5,9+6*Math.sin(Math.PI*f),i+f*6);
  } else if (m.impact === 'shadow' || m.impact === 'wind') {
    lightArc(r*1.3,r*.72,5*f,3.4,2.6,IMPACT_HUE[m.impact]);
  } else {
    for (let i=-1;i<=1;i++) {
      const a = i*.58-.54, d = r*.64+14*ease(f);
      const dx=d*Math.cos(a), dy=d*Math.sin(a)+8*f*f;
      if (m.heavyHit && i) dazedStar(dx,dy,4.4*(1-f*.5),4*f);
      else flashPoint(dx,dy,3.3*(1-f*.6),IMPACT_HUE[m.impact] || '#fff9ab');
    }
  }
  ctx.restore();
}

// The same facets grow cracks before a thaw and break apart on a lethal ice hit.
function drawIceShell(x,y,w,h,remain) {
  const r = w*.63, top = h+6;
  ctx.save(); ctx.translate(x,y); ctx.globalAlpha *= Math.min(1,remain*2.5);
  ctx.beginPath(); ctx.moveTo(-r*.68,0); ctx.lineTo(-r,-top*.65);
  ctx.lineTo(-r*.19,-top); ctx.lineTo(r*.8,-top*.77);
  ctx.lineTo(r,-top*.27); ctx.lineTo(r*.62,0);
  finishShape('#54d4ff69','#d7ffff',1.5);
  ctx.beginPath(); ctx.moveTo(-r,-top*.65); ctx.lineTo(-r*.19,-top);
  ctx.lineTo(r*.8,-top*.77); ctx.lineTo(-r*.45,-top*.73);
  ctx.lineTo(-r*.68,0); finishShape('#e1ffffad');
  ctx.beginPath(); ctx.moveTo(r*.8,-top*.77); ctx.lineTo(r*.62,0);
  ctx.lineTo(-r*.68,0); ctx.lineTo(r*.36,-top*.18); finishShape('#508bff99');
  if (remain<1) {
    const progress = Math.min(1,(1-remain)*2);
    for (let i=0;i<4;i++) {
      const a = i*Math.PI/2+.35;
      ctx.beginPath(); ctx.moveTo(0,-top*.48);
      for (let j=1;j<=4;j++) {
        const k = j*progress*.21, b = a+(j%2 ? .3 : 0);
        ctx.lineTo(Math.cos(b)*k*r,(Math.sin(b)*k-1)*top*.48);
      }
      ctx.lineWidth = 1.25; ctx.strokeStyle = '#f5ffff'; ctx.stroke();
    }
  }
  flashPoint(r*.76,-top*.76,3.6+Math.sin(G.t*15));
  flashPoint(-r*.65,-top*.21,2.5);
  ctx.restore();
}
function iceSplinters(x,y,r,f) {
  ctx.save(); ctx.translate(x,y); ctx.globalAlpha *= 1-f*f;
  for (let i=0;i<11;i++) {
    const a = i*2.4, speed = (.85+.8*hash(i))*r;
    const dx = Math.cos(a)*speed*(.42+1.65*f);
    const dy = Math.sin(a)*r*(.48+f*.68)+speed*f*(2.35*f-2.4);
    ctx.save(); ctx.translate(dx,dy); ctx.rotate(a+f*(i%2 ? 5 : -6));
    const len = (5+r*.34)*(.45+hash(i+4))*(1-f*.74);
    ctx.beginPath(); ctx.moveTo(0,-len); ctx.lineTo(len*.45,0);
    ctx.lineTo(-len*.13,len*.57); ctx.lineTo(-len*.48,0);
    finishShape('#61caff','#edffff',1.1);
    ctx.beginPath(); ctx.moveTo(0,-len); ctx.lineTo(-len*.15,len*.48);
    ctx.lineTo(-len*.44,0); finishShape('#baffff');
    if (i%2) flashPoint(0,-len,3.3,'#fff');
    ctx.restore();
  }
  ctx.restore();
}

function flameTongue(x,y,r,h,phase) {
  const curl = Math.sin(phase)*r;
  ctx.beginPath(); ctx.moveTo(x,y);
  ctx.bezierCurveTo(x-r*1.8,y-h*.12,x-r*.4,y-h*.48,x+curl,y-h);
  ctx.bezierCurveTo(x+curl*.42,y-h*.58,x+r*1.9,y-h*.26,x,y);
  finishShape('#ff8822','#ec4732',1.25);
  ctx.beginPath(); ctx.moveTo(x,y);
  ctx.quadraticCurveTo(x-r,y-h*.14,x+curl*.4,y-h*.66);
  ctx.quadraticCurveTo(x+r*.91,y-h*.13,x,y);
  finishShape('#fff18d');
}
function shockArcs(r,f) {
  const phase = Math.floor(f*12);
  for (const side of [-1,1]) {
    ctx.save(); ctx.scale(side,side);
    ctx.beginPath(); ctx.moveTo(-r,-r*.57);
    for (let i=1;i<=6;i++) {
      const a = i*.47-2.52;
      const d = (i%2 ? 1.36 : .94)*r;
      ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d+hash(phase+i)*r*.31);
    }
    ctx.lineWidth = 3.4; ctx.strokeStyle = '#355bf6'; ctx.stroke();
    ctx.lineWidth = 1.35; ctx.strokeStyle = '#e0ffff'; ctx.stroke();
    ctx.restore();
  }
}

// Render from the last contact point. The live enemy has already left the simulation.
function drawDefeat(m,x,y,f) {
  const d=m.d, w=wpx(d.w), h=wpx(d.h), r=Math.max(12,(w+h)*.25);
  if (x < -w-100 || x > LW+w+100) return;
  const body = mon(m.type,0,d.boss ? '' : 'hurt',d.elite);
  ctx.save(); ctx.translate(x,y-h*.5);
  const show = (opacity = 1) => {
    ctx.save(); ctx.globalAlpha *= opacity;
    blit(body,0,h*.5,m.face<0);
    if (f<.11) {
      ctx.globalAlpha *= .88*(1-f/.11);
      blit(flashOf(body),0,h*.5,m.face<0);
    }
    ctx.restore();
  };
  if (m.type === 'scald' || m.type === 'quench') { // the fall of both twins: kneel and dissolve in foundry fire or frost
    const cold = m.type === 'quench', downBody = mon(m.type, 0, 'down');
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - f * f);
    blit(downBody, 0, h * .5, m.face < 0);
    ctx.restore();
    glow(() => halo(0, 0, r * (1.2 + f * 1.3), m.d.tint, .72 * (1 - f)));
    for (let i = 0; i < 2; i++) {
      ctx.beginPath(); ctx.ellipse(0, h * .45, (14 + f * 58) * (1 - i * .22), 7 + f * 10, 0, 0, 6.284);
      ctx.strokeStyle = i ? '#fff7d4' : cold ? '#7ae4ff' : '#ff984a';
      ctx.lineWidth = (2.8 - i) * (1 - f) + .4; ctx.stroke();
    }
    for (let i = 0; i < 14; i++) {
      const a = i * .45 + f * 2.2, d = (10 + f * 48) * (.55 + .45 * hash(i));
      const px = Math.cos(a) * d, py = h * .25 - f * 62 - hash(i + 7) * 28;
      if (cold) {
        ctx.save(); ctx.translate(px, py); ctx.rotate(a);
        ctx.beginPath(); ctx.moveTo(0, -4 * (1 - f)); ctx.lineTo(2.5 * (1 - f), 0); ctx.lineTo(0, 4 * (1 - f)); ctx.lineTo(-2.5 * (1 - f), 0);
        finishShape('#d4ffff', '#52b8ec', .8); ctx.restore();
      } else {
        flashPoint(px, py, 4.5 * (1 - f * .7), i % 2 ? '#ffaa44' : '#fff3a8');
      }
    }
    ctx.restore();
    return;
  }
  if (m.impact === 'water') {
    if (f<.36) {
      const shake = Math.sin(f*81)*f*5;
      ctx.translate(shake,0);
      show();
      drawIceShell(0,h*.5,w,h,1-.61*ease(f/.36));
    } else {
      const t=(f-.36)/.64;
      glow(()=>halo(0,0,2*r,'86,211,255',.75*(1-t)));
      iceSplinters(0,0,r,t);
    }
  } else if (m.impact === 'fire') {
    const p=clamp((f-.14)/.58,0,1), edge=h*(.57-1.28*p);
    if (p<1) {
      ctx.save();
      ctx.beginPath(); ctx.rect(-w,-2*h,2*w,2*h+edge); ctx.clip();
      ctx.rotate(m.hitDir*.17*Math.sin(f*9)); show(1-p*.48);
      ctx.restore();
    }
    ctx.globalAlpha = Math.min(1,(1-f)*3);
    glow(()=>halo(0,edge,r*2.1,'255,109,17',.82));
    for (let i=-2;i<=2;i++) {
      const k = Math.sin(Math.PI*f)*(.84+.17*Math.sin(f*23+i));
      flameTongue(i*r*.37,edge+7,r*.56*k,r*(1.84-.32*Math.abs(i))*k,i+f*17);
    }
    for (let i=0;i<12;i++) {
      const t = (f+hash(i))%1;
      flashPoint((hash(i+1)-.5)*w*1.42+Math.sin(i+f*8)*4,edge-t*h,3*(1-t*.7),i%2 ? '#ffb527' : '#fffec2');
    }
  } else if (m.impact === 'wind') {
    const rise = ease(f)*h*1.34;
    ctx.translate(m.hitDir*17*ease(f),-rise*.72);
    ctx.save(); ctx.rotate(m.hitDir*f*5.9);
    ctx.scale(1-f*f,1-f*f); show(1-f**3); ctx.restore();
    ctx.globalAlpha = 1-f**3;
    for (let i=0;i<3;i++) {
      ctx.save(); ctx.translate(0,(i-1)*r*.72); ctx.rotate(-.23*m.hitDir);
      const width = r*(1.78-i*.38);
      lightArc(width,r*.42,14*f+i,5.2,2.8,'#20d6ac');
      ctx.restore();
    }
    for (let i=0;i<6;i++) {
      const a=i*2.4+f*7;
      feather(Math.cos(a)*r*1.6,(i/3-1)*r+Math.sin(a)*r*.55,11,6,a,'#a7f76a','#2f9d78');
    }
  } else if (m.impact === 'spark') {
    const t = clamp((f-.4)/.45,0,1);
    ctx.translate(Math.sin(f*99)*2,-6*Math.sin(f*Math.PI));
    if (t<1) {
      ctx.save(); ctx.scale(1-t,1+.4*t); show(1-t); ctx.restore();
    }
    ctx.globalAlpha=1-f*f;
    shockArcs(r*(1+.45*t),f);
    if (t>0) {
      ctx.scale(.51,1.5);
      flashPoint(0,0,2.3*r*Math.sin(Math.PI*t),'#99ecff');
      flashPoint(0,0,1.6*r*Math.sin(Math.PI*t),'#fff');
    }
  } else if (m.impact === 'shadow') {
    const k = Math.sin(Math.PI*Math.sqrt(f)), size = (1-f)**2;
    ctx.rotate(-5*f);
    ctx.beginPath(); ctx.arc(0,0,r*1.32*k,0,Math.PI*2);
    finishShape('#271042e6','#db7afa',2);
    ctx.save(); ctx.scale(size,size); show(); ctx.restore();
    for (let i=0;i<3;i++) {
      ctx.rotate(2*Math.PI/3);
      lightArc(r*1.59*k,r*1.35*k,1,2.4,2.6*k,'#df4eff');
      flashPoint(r*k,0,4*k,'#ffdfff');
    }
  } else {
    // A heavy target tumbles less than a small flier. Material scatters at the top of the arc.
    const t = Math.min(1,f/.46), mass = d.boss ? .34 : d.elite ? .68 : 1;
    ctx.translate(m.hitDir*(m.heavyHit ? 24 : 14)*t*mass, -mass*(d.fly ? 17 : 12)*Math.sin(t*2));
    if (t<1) {
      const squash = Math.sin(t*Math.PI*3)*.12;
      ctx.save(); ctx.rotate(m.hitDir*t*(m.heavyHit ? 1.45 : .84)*mass);
      ctx.scale(1+squash,1-squash); show(Math.min(1,(1-t)*4)); ctx.restore();
    }
    if (f>.31) physicalBurst(m,(f-.31)/.69,r);
  }
  ctx.restore();
}

function physicalBurst(m,t,r) {
  const type = m.d.art || m.type, big = m.d.boss || m.d.elite;
  const crystal = type === 'crag' || type === 'golem' || m.type === 'floe' || m.type === 'rime';
  if (crystal) {
    iceSplinters(0,0,r*.88,t);
    return;
  }
  const cloud = poofArt(Math.min(4,Math.floor(5*t)));
  ctx.save(); ctx.scale(r/17,r/17); ctx.globalAlpha = .76*(1-t*t);
  blit(cloud,0,0);
  ctx.restore();
  const n = big ? 12 : 7;
  ctx.globalAlpha = Math.min(1,(1-t)*3);
  for (let i=0;i<n;i++) {
    const a=i*Math.PI*2/n+.35, speed=r*(.8+hash(i+17)*.8);
    const x=Math.cos(a)*speed*(.4+1.35*t), y=Math.sin(a)*speed*(.4+t)+r*t*(2.24*t-2.38);
    ctx.save(); ctx.translate(x,y); ctx.rotate(a+4*t);
    if (type === 'owl' || type === 'moth' || type === 'wisp') {
      feather(-6,0,13,7,0,type === 'owl' ? '#efba77' : '#b3ffff',type === 'owl' ? '#88452d' : '#5487aa');
    } else if (type === 'thorn' || type === 'beetle' || type === 'knothop') {
      ctx.beginPath(); ctx.moveTo(-6,0); ctx.quadraticCurveTo(-2,-8,6,0);
      ctx.quadraticCurveTo(-1,8,-6,0);
      const petal = type !== 'beetle' && i%2;
      finishShape(petal ? '#ff88ab' : '#baf15c',petal ? '#c54769' : '#2b965d');
      pline(-5,0,2,0,'#fffaaf');
    } else if (type === 'shade' || type === 'spore' || type === 'pip') {
      const radius=3+hash(i+2)*4;
      ctx.beginPath(); ctx.arc(0,0,radius,0,Math.PI*2);
      finishShape(type === 'pip' ? '#ff86aab0' : '#77ddffac','#e7ffff');
      flashPoint(-radius*.4,-radius*.37,2,'#fff');
    } else dazedStar(0,0,(big ? 6 : 4)*(1-.55*t),a);
    ctx.restore();
  }
}

// The warning follows the same locked destination and jump arc as the actual rush.
function drawWarning(m,x,y,top) {
  if (m.d.breach && G.tide) return kelpArt.warning(m);
  if (m.d.slam || m.d.call) return wreckArt.warning(m,x,y);
  const q=m.plan, healing=!q && m.mendT>0 && m.d.mend;
  const maxT=q ? q.windup : healing ? m.d.mend.time : (m.castMax || MON_CAST_TIME);
  const t=clamp(q ? 1-q.warn/maxT : healing ? 1-m.mendT/maxT : 1-m.cast/maxT,0,1);
  const kind=q ? (m.d.slam ? 'dodge' : 'block') : (m.castKind || 'interrupt');
  const label=q ? (m.d.slam ? 'SLAM' : m.d.call ? 'CALL' : 'RUSH') : healing ? 'HEAL' : (m.castName || 'CAST');
  const pal={ interrupt:['#6ef0ff',t>.7?'#ffe375':'#9ef6ff'], block:['#ffb84d','#fff0a8'], dodge:['#ff5a5f','#ffbd97'] }[kind];
  const color=pal[0], rim=pal[1];
  const tx=X(q?.x ?? m.aimX), ty=Y(q?.y ?? m.aimY);
  if (q) {
    const count = Math.max(4,Math.round(Math.hypot(tx-x,ty-y)/9));
    for (let j=1;j<count;j++) {
      const k=(j+(t*3)%1)/count;
      const dx=x+(tx-x)*k, dy=y+(ty-y)*k-wpx(rushArc(m.type,k))-3;
      rect(dx-2,dy-1.5,4,3,'#602341'); rect(dx-1.5,dy-1,3,2,color);
    }
  }
  if (q || m.d.shot?.lob || m.d.shot?.aim) {
    ctx.beginPath(); ctx.ellipse(tx,ty-1,12,3,0,0,Math.PI*2);
    ctx.lineWidth=3; ctx.strokeStyle='#602341'; ctx.stroke();
    ctx.lineWidth=1.5; ctx.strokeStyle=color; ctx.stroke();
  }
  if (m.cast > 0 && m.d.castSkill) {
    const rr = wpx(m.d.castSkill.r);
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, y - 4, rr, rr * 0.24, 0, 0, Math.PI * 2);
    ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y - 4, rr * t, rr * 0.24 * t, 0, 0, Math.PI * 2);
    ctx.fillStyle = kind === 'dodge' ? 'rgba(255,90,95,.22)' : 'rgba(110,240,255,.22)'; ctx.fill();
    ctx.restore();
  }
  const tagged = m.hp < m.d.hp || m.d.elite;
  const bw = 44, bh = 6, bx = Math.round(x - bw / 2), by = Math.round(top - (tagged ? 28 : 16));
  panel(bx - 1, by - 1, bw + 2, bh + 2, '#1c1830');
  rect(bx, by, Math.max(1, Math.round(bw * t)), bh, color);
  rect(bx, by, Math.max(1, Math.round(bw * t)), 2, rim);
  ptxt(label, x, by - 3, rim, 0.5, '#1c1830', 1);
}
