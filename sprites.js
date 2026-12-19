'use strict';
// Leafbound sprites, painted with the pixel kit in px.js. Each one faces right and stands on y = 0; the renderer mirrors it.

function makeActors(kit, { MON, ELITE }) {
const { wpx, mix, lt, dk, tr, sc, at, E, R, P, Q, BL, ARC, U, SUB, AND, DZ, fill, D, L, C, sprite, spr, recolor } = kit;
const cast = makeBellroot(kit); // the Beyond Bellhaven cast, painted by dungeons/art.js
const EYE = '#33252b', BLUSH = '#ff9a8f', WOOD = '#8a5a30', GOLD = '#f2c94c';
const off = { ol: false, sh: 0 }; // flat paint: no outline, no shadow
const flat = (s, c) => fill(s, c, off);
const cel = (s, c, inside, ol = '#301e39', o = {}) => fill(s, c, { ol, sh: 0, ...o, in: inside });
const glint = (x, y, r, col = '#fffef1') => flat(P([x, y - r, x + r * .23, y - r * .2, x + r * .8, y, x + r * .23, y + r * .2,
  x, y + r, x - r * .23, y + r * .2, x - r * .8, y, x - r * .23, y - r * .2]), col);
// Tapered cubic ribbon: the strip between a and b (-1..1 across the width) of a limb whose radius runs from r0 to r1.
function ribbon([x0, y0, x1, y1, x2, y2, x3, y3], r0, r1, a = -1, b = 1) {
  const near = [], far = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14, u = 1 - t, r = r0 + (r1 - r0) * t;
    const x = u*u*u*x0 + 3*u*u*t*x1 + 3*u*t*t*x2 + t*t*t*x3, y = u*u*u*y0 + 3*u*u*t*y1 + 3*u*t*t*y2 + t*t*t*y3;
    const tx = u*u*(x1-x0) + 2*u*t*(x2-x1) + t*t*(x3-x2), ty = u*u*(y1-y0) + 2*u*t*(y2-y1) + t*t*(y3-y2), n = Math.hypot(tx, ty) || 1;
    near.push(x - ty/n*r*a, y + tx/n*r*a); far.unshift(x - ty/n*r*b, y + tx/n*r*b);
  }
  return P(near.concat(far));
}
const along = ([x0, y0, x1, y1, x2, y2, x3, y3], t) => { const u = 1 - t; return [u*u*u*x0 + 3*u*u*t*x1 + 3*u*t*t*x2 + t*t*t*x3, u*u*u*y0 + 3*u*u*t*y1 + 3*u*t*t*y2 + t*t*t*y3]; };
const frond = (x, y, a, k, color = '#62bf4a', shade = '#23794a') => at(x, y, a, () => { // the Bellroot leaf, in any colour
  sc(k);
  cel(Q(0,0,[-3,-6,9,-10],[10,-1,0,0]), color, () => { flat(Q(0,0,[5,-4,9,-10],[12,1,0,0]), shade); C(0,0,3,-5,7,-8,'#e6ff8b',.8); }, '#18383a');
});
const rose = (x, y, a, k, wilt) => at(x, y, a, () => { // layered briar blossom
  sc(k);
  for (const [n, r, turn, c, hi, line] of [[5, 1, 0, '#c92f5c', '#f0567a', '#6b1c44'], [5, .62, .6, '#f0567a', '#ffa3b4', '#9c2850']])
    for (let i = 0; i < n; i++) at(0, 0, turn + i*6.2832/n, () => {
      sc(r, r*(wilt ? .8 : 1));
      cel(Q(0,1,[-7,-2,-5,-7],[-2,-10,0,-8],[3,-10,5,-7],[7,-2,0,1]), wilt ? dk(c,.25) : c, () => flat(E(-1,-5.6,3,2.3), wilt ? c : hi), line);
    });
  cel(E(0,0,2.1), '#ffb93c', () => flat(E(-.6,-.7,1), '#fff3b4'), '#9c4a2b');
});
const prism = (x, y, a, k, ol = '#231f4a') => at(x, y, a, () => { // faceted crystal: lit face, side face, shadowed root
  sc(k);
  cel(P([-4,3,-5,-7,-1,-20,4.6,-9,4,3]), '#48c4f2', () => {
    flat(P([-1,-20,0,-6,-5,-7]), '#eafcff'); flat(P([-1,-20,4.6,-9,0,-6]), '#94fff2');
    flat(P([0,-6,4.6,-9,4,4,0,4]), '#474cae'); flat(P([-5,-7,0,-6,0,4,-4,4]), '#63b2f0');
    L(-1,-19,0,-6,'#fffffa',1); L(-4,-7,0,-6,'#fffffa',.8);
  }, ol);
});
// A layered eye for small faces: lash, white, two-tone iris, pupil and catchlights. side is -1 for the eye left of the nose.
function gaze(x, y, k, dark, light, pose, side, ink = EYE) {
  at(x, y, 0, () => {
    sc(k);
    if (pose === 'hurt' || pose === 'blink') { sc(1.55); squint(0, 0, pose, side, ink); return; }
    flat(E(0,0,2.7,3.5), ink); flat(E(.1,.3,2.1,2.8), '#fffaf0');
    flat(E(.5,.3,1.75,2.6), dark); flat(E(.5,1.5,1.45,1.3), light); flat(E(.6,.2,.85,1.5), ink);
    flat(E(-.35,-1.1,.95,1.05), '#ffffff'); flat(E(1.3,1.6,.5), '#ffffff');
    if (pose === 'brace') L(side*3,-3.4,-side*2.6,-1.4,ink,2.2);
  });
}
// Eyes pinch toward the nose on contact and narrow before an attack.
function squint(x,y,pose,side,c = EYE) {
  if (pose === 'hurt') {
    for (const dy of [-1.5,1.5]) L(x+side*1.35,y+dy,x-side*1.25,y,c,1.25);
    return true;
  }
  if (pose === 'blink') {
    C(x-1.45,y,x,y-1.5,x+1.45,y,c,1.1);
    return true;
  }
  return false;
}
function eye(x, y, h, pose, side) {
  if (squint(x+1,y+h/2,pose,side)) return;
  if (pose === 'brace') L(x+1+side*1.9,y-1,x+1-side*1.3,y+1.1,EYE,1.3);
  fill(E(x + 1, y + h / 2, 1.5, h / 2 + 0.3), EYE, off); fill(E(x + 0.55, y + h * 0.3, 0.7), '#ffffff', off); fill(E(x + 1.45, y + h * 0.8, 0.35), '#ffffff', off);
}
const blush = (x, y, c = BLUSH) => fill(E(x + 1, y + 0.5, 1.6, 0.9), c, off);

// ---------- townsfolk ----------
const folk = (kind, frame) => cast.frame(kind, frame);

// ---------- monsters ----------
// Brass, glass and cloth use separate silhouettes even at Hunt-board scale (recovered from Astra's WIP).
function kilnMage(f,pose,cold) {
  const lit=cold?'#b8fbff':'#ffdf75', mid=cold?'#619edb':'#ef5733', shadow=cold?'#333981':'#8a2443';
  const dim=cold?'#5879a8':'#8c4c48';
  const wind=pose==='tele', open=pose==='open', down=pose==='down', rise=pose==='rise';
  if (down) { // kneeling on the foundry floor, robes pooled and weapon lowered
    const breath=[0,.6,1,.4][f];
    fill(Q(-25,0,[-20,-12,-6,-14],[8,-14,22,-10],[27,0],[0,2],[-25,0]),shadow);
    fill(Q(-18,-2,[-13,-24,0,-28],[12,-27,18,-10],[14,0],[-14,0],[-18,-2]),mid,{in:()=>{
      fill(P([-10,-24,0,-16,10,-23,4,-8,-5,-8]),shadow,off);
      L(-7,-19,-9,-4,dim,1.4); L(7,-18,10,-4,dim,1.4);
    }});
    at(4,breath,0.22,()=>{
      fill(P([-14,-25,0,-21,13,-26,8,-17,0,-15,-8,-17]),dim);
      fill(E(0,-31,13,12),shadow);
      fill(E(3,-30,9,7),'#231d40');
      for (const x of [-1,7]) C(x-1.8,-30,x,-28.3,x+1.8,-30,dim,1.2);
      if (cold) {
        for(let i=-2;i<=2;i++) {
          const x=i*5.5;
          fill(P([x-3.5,-38,x*1.4,-54+Math.abs(i)*5,x+3.5,-37,x,-35]),i%2?shadow:mid);
        }
      } else {
        fill(Q(-13,-34,[-22,-47,-26,-46],[-10,-49,-4,-52],[6,-54,11,-39]),shadow);
        fill(Q(-19,-32,[-12,-41,10,-40],[19,-38,18,-34],[0,-37,-19,-32]),mid);
        L(-9,-38,6,-40,dim,1.5);
      }
    });
    // Arms braced downward; Scald leans on her planted staff, Quench's shards rest dimmed.
    L(-6,-22,-15,-6,shadow,6); fill(E(-16,-5,3.6),dim);
    L(10,-20,20,-9,shadow,6); fill(E(21,-8,3.6),dim);
    if (cold) {
      for (const [cx,cy] of [[-21,-13],[19,-18],[25,-8]]) fill(P([cx-2.5,cy,cx,cy-5,cx+2.5,cy,cx,cy+5]),mid);
    } else {
      L(20,0,26,-36,'#612438',3.8); L(21,-1,26,-35,dim,1.1);
      fill(E(26,-38,3.2,4.2),mid); fill(E(26,-38,1.5,2),lit,off);
    }
    return;
  }
  const riseY = rise ? [8,5,2,-1][f] : 0;
  const z = open ? 2+(f&1) : rise ? riseY : [0,-2,-4,-1][f]-(wind?4:0);
  const lean = open ? -.16 : rise ? .12*(1-f/3) : 0;
  at(open ? -3 : 0, z, lean, ()=>{
    for(const s of [-1,1]) {
      at(0,-38,s*(open?.34:rise?.26:.19),()=>{
        fill(Q(0,-4,[s*21,1],[s*(23+f),27],[s*12,21],[s*5,33]),shadow);
        L(s*18,3,s*19,20,mid,2);
      });
    }
    fill(Q(-9,-40,[11,-39],[14,-19,20,-7],[4,-12],[0,-3],[-9,-14],[-19,-8],[-10,-22,-9,-40]),mid,{in:()=>{
      fill(P([-8,-38,0,-30,9,-38,3,-19,0,-8,-4,-20]),shadow,off);
      for(const s of [-1,1]) L(s*7,-31,s*12,-11,lit,1.6);
    }});
    at(0,0,open?-.14:0,()=>{
      fill(E(0,-46,14,14),shadow);
      fill(E(3,-45,10,8),'#231d40');
      for (const x of [-1,8]) {
        if (open) { fill(E(x,-45,2.2,2.7),lit,off); fill(E(x,-45,1,1.3),'#ffffff',off); }
        else fill(E(x,-45,1.7,wind||rise?3.5:2.3),lit,off);
      }
      if (cold) {
        for(let i=-2;i<=2;i++) {
          const x=i*6;
          fill(P([x-4,-54,x*1.55,-75+Math.abs(i)*6,x+4,-53,x,-50]),i%2?mid:lit);
        }
      } else {
        fill(Q(-14,-49,[-24,-66,-29,-66],[-12,-68,-6,-72],[6,-74,12,-56]),shadow);
        fill(Q(-22,-46,[-15,-57,12,-56],[22,-54,21,-49],[0,-53,-22,-46]),mid);
        L(-11,-54,8,-57,lit,2);
      }
    });
    fill(P([-17,-39,0,-34,16,-40,10,-29,0,-25,-11,-29]),open?mid:lit);
    fill(E(0,-32,4),open?shadow:mid);
    for(const s of [-1,1]) {
      const y = open ? -17+s*2 : rise ? (s<0?-16:-36-f*2) : -26-(wind?14:0)+s*f;
      const ax = open ? s*24 : s*20;
      L(s*8,-33,ax,y,shadow,8);
      fill(E(ax+s,y,4.6),open?mid:lit);
    }
    if (cold) {
      const n = wind ? 4 : 3, rad = wind ? 11 : open ? 13 : 8, cy = open ? -34 : wind ? -56 : -52;
      for(let i=0;i<n;i++) {
        const a=i*(6.283/n)+f*(wind?.45:.22), x=24+rad*Math.cos(a), y=cy+rad*Math.sin(a);
        fill(P([x-3,y,x,y-7,x+3,y,x,y+7]),open?mid:lit);
      }
    } else {
      const tilt = open ? 9 : 0;
      L(23,-7+tilt,25+tilt,-47+tilt,'#612438',4); L(24,-8+tilt,26+tilt,-47+tilt,open?dim:lit,1.3);
      if (!open) {
        const flameY = wind ? -72 : -68;
        fill(Q(25,-43,[12,-49,21,-62],[23,-55],[29,flameY],[29,-58,34,-56],[36,-46,25,-43]),mid);
        fill(E(25,-51,wind?5:4,wind?7.5:6),lit,off);
      } else {
        fill(E(25+tilt,-48+tilt,3.2,4),mid);
      }
    }
  });
}
const MONART = {
  kiln(f,pose) { kilnMage(f,pose,false); },
  hoar(f,pose) { kilnMage(f,pose,true); },
  foreman(f,pose) {
    const brass='#c87d3d', lit='#ffd780', dark='#28435c', step=[0,2,0,-2][f], up=pose==='tele', open=pose==='open';
    if (open) { // staggered & tangled in his own anchor chain, helmet dim and hissing air bubbles
      const bob = [0, 1.5, 0.5, 2][f];
      for (const s of [-1, 1]) {
        fill(R(s * 14 - 8, -14, 17, 13, 4), dark);
        fill(R(s * 14 - 8, -8, 20, 8, 3), brass);
      }
      at(1, 7 + bob, 0.08, () => {
        fill(R(-29, -49, 13, 34, 5), dark);
        // Loose detached air hose hissing bubbles
        C(-23, -45, -34, -64 + bob * 2, -26, -71, brass, 4);
        for (let i = 0; i < 3; i++) fill(E(-26 + i * 3, -72 - i * 3 + (f % 2), 2.2 - i * 0.4), '#c4fbff', { ol: dark, sh: 0 });
        fill(R(-23, -46, 47, 34, 9), dark);
        for (let i = 0; i < 3; i++) fill(R(-19, -37 + i * 8, 42, 5, 2), brass);
        // Wrapped heavy anchor chains binding his torso and arms
        for (let i = -3; i <= 3; i++) {
          at(i * 7, -30 + i * 3.5, 0.42, () => fill(SUB(E(0, 0, 5.2, 3), E(0, 0, 2.3, 1.2)), i % 2 ? '#8f5d38' : '#e0b068', { ol: '#182436', sh: 0 }));
          at(i * 7, -20 - i * 2.5, -0.35, () => fill(SUB(E(0, 0, 5.2, 3), E(0, 0, 2.3, 1.2)), i % 2 ? '#e0b068' : '#7b5438', { ol: '#182436', sh: 0 }));
        }
        // Slumped helmet with dim flickering glass & jagged crack
        at(4, 3, 0.16, () => {
          fill(E(2, -50, 22, 21), brass);
          fill(E(7, -50, 15.5), lit);
          fill(E(7, -50, 12.5), '#0e1d36');
          fill(E(8, -51, 9, 7), f % 2 ? '#2b6a7c' : '#1b475c', off);
          L(2, -57, 8, -51, '#c8f8ff', 1.4); L(8, -51, 5, -45, '#c8f8ff', 1.2); L(8, -51, 14, -49, '#c8f8ff', 1.2);
          for (const x of [1, 7, 13]) L(x, -61, x, -40, dark, 2);
          L(-5, -50, 19, -50, dark, 2);
        });
        fill(R(-25, -35, 52, 6, 2), lit);
        // Arms pinned low & bound forward
        for (const s of [-1, 1]) {
          L(s * 18, -28, s * 22, -10 + bob, dark, 12);
          fill(E(s * 22, -9 + bob, 10, 11), brass);
          for (const dx of [-4, 0, 4]) fill(R(s * 22 + dx - 1.5, -13 + bob, 3.5, 9, 1.5), lit);
        }
      });
      return;
    }
    for(const s of [-1,1]) {
      fill(R(s*14-8,-19,16,17,4),dark);
      fill(R(s*14-8,-9,20,9-Math.max(0,s*step),3),brass);
    }
    at(0,up?-4:step*.6,0,()=>{
      fill(R(-29,-53,13,38,5),dark);
      C(-22,-48,-32,-79,-6,-66,brass,5);
      fill(R(-23,-47,47,36,9),dark);
      for(let i=0;i<3;i++) fill(R(-19,-38+i*8,42,5,2),brass);
      fill(E(2,-51,23,22),brass);
      fill(E(7,-51,16),lit);
      fill(E(7,-51,13),'#102344');
      fill(E(9,-53,10,8),up?'#ff7540':'#56e1e0',off);
      for(const x of [1,7,13]) L(x,-62,x,-40,dark,2);
      L(-5,-51,19,-51,dark,2);
      fill(R(-25,-36,53,6,2),lit);
      for(const s of [-1,1]) {
        const y=up?-53+s*step:-17+s*step;
        L(s*19,-30,s*31,y,dark,13);
        fill(E(s*30,y,11,12),brass);
        for (const dx of [-5,0,5]) fill(R(s*30+dx-2,y-5,4,11,2),lit);
      }
    });
  },
  mimic(f, pose) { // Buoy Mimic: a channel buoy whose float is a mouth, ringing its own bells for company
    const ink = '#281f42', dark = '#171230', redDeep = '#7c2348', red = '#c73c52', redLit = '#ee6d5c', peach = '#ffb389', creamDeep = '#c9a58a', cream = '#fbe7bd', snow = '#fffdf0';
    const iron = '#3b3d68', steel = '#6d7ba6', shine = '#b4c8dc', goldDeep = '#9a5a2e', gold = '#eeb243', goldLit = '#ffe694';
    const brace = pose === 'brace', hurt = pose === 'hurt', rock = [0,.05,0,-.05][f], lag = [1,0,-1,0][f], gape = brace ? 7+(f&1) : hurt ? 2.4 : [0,.6,1.2,.6][f];
    const lamp = brace ? '#ff8b3d' : '#63f0e4', core = brace ? '#fff0a0' : '#e4fff6';
    const bell = (x, y, a, far) => at(x,y,a,() => { // a brass bell on a short chain
      cel(Q(-1.8,0,[-5.4,2,-5.4,7.4],[-7.4,9.4,0,9.6],[7.4,9.4,5.4,7.4],[5.4,2,1.8,0],[0,-1.4,-1.8,0]), far ? goldDeep : gold, () => { if (!far) { flat(Q(-1.6,.6,[-4.6,2,-4.6,8],[-2,8,0,.6]), goldLit); D(-3,3,snow,1,2); } C(-5.4,7,0,8.6,5.4,7,far ? '#6d3a2c' : goldDeep,1); }, ink);
      cel(E(.4+lag*.6,10,1.6), far ? iron : steel, undefined, ink);
    });
    const chain = p => { flat(ribbon(p,2,1.6),ink); for (let i = 0; i < 5; i++) { const [x,y] = along(p,.1+i*.2); flat(E(x,y,1.1,.8), i&1 ? steel : shine); } };
    const swing = brace ? (f&1 ? .55 : -.4) : lag*.14, lift = brace ? -13 : 0;
    const farArm = [13,-21, 19,-27+lift*.6, 24,-27+lift, 25,-20+lift]; chain(farArm); bell(25,-20+lift,swing,true);
    at(0,0,rock*.5,() => {
      // Float: the lower jaw
      cel(Q(-20,-11,[-22,-1,-11,-.6],[0,.6,11,-.6],[22,-1,21,-11],[0,-15,-20,-11]), redDeep, () => {
        flat(Q(-20,-10,[-21,-2,-11,-2],[0,-1,8,-3],[15,-6,14,-12],[0,-15,-20,-10]), red);
        flat(Q(-19,-10,[-19,-4.6,-12,-4],[-6,-5,-6,-11],[-14,-13,-19,-10]), redLit);
        C(-19,-4.6,0,-1.6,20,-4.6,creamDeep,2.2); C(-17,-5,-6,-3,2,-3.2,cream,1.6);
        for (const [x,y,r] of [[13,-5.4,1.9],[16.4,-7.4,1.4],[10,-3.4,1.2]]) { flat(E(x,y,r+.7),ink); flat(E(x,y,r),creamDeep); flat(E(x,y,r*.45),ink); } // barnacles
      }, ink);
    });
    at(-4,-11,(brace ? -.13 : hurt ? -.1 : 0)+rock,() => {
      tr(4,11-gape);
      // Maw
      at(0,0,0,() => {
        flat(Q(-19,-13,[0,-18,20,-13],[21,-8+gape,12,-5+gape],[0,-4+gape,-12,-5+gape],[-20,-8+gape,-19,-13]), dark);
        flat(Q(-10,-6+gape,[-6,-11,3,-9.4],[13,-9,13,-5.6+gape],[1,-4+gape,-10,-6+gape]), '#b23a63'); C(-5,-8+gape*.5,1,-9.4+gape*.4,7,-7.6+gape*.5,'#ef7c93',1.3);
      });
      for (const x of [-14,-6.4,1.4,9,15.6]) cel(Q(x-2.6,-12.6+Math.abs(x)*.06,[x-1.4,-8,x+.4,-6.4],[x+1.8,-9,x+2.6,-12.6+Math.abs(x)*.06]), cream, () => L(x-1.2,-12,x-.2,-8.6,snow,1), ink);
      // Hull collar over the teeth
      cel(Q(-20.4,-13,[-22,-21,-12,-21.4],[0,-23,13,-21.4],[23,-21,21.4,-13],[0,-8.6,-20.4,-13]), redDeep, () => {
        flat(Q(-20,-13.6,[-21,-20.4,-12,-21],[0,-22.4,11,-21],[16,-19,14,-13],[0,-10,-20,-13.6]), red);
        flat(Q(-19,-15,[-19,-20,-12,-20.4],[-2,-21.6,4,-21],[0,-17,-19,-15]), redLit); C(-17,-17.4,-14,-19.6,-7,-20,peach,1.5);
        for (const x of [-16,-9,9.4,16.6]) { flat(E(x,-13.6,1.7),ink); flat(E(x-.2,-13.8,1.1),goldLit); }
      }, ink);
      // Tapered tower with painted bands
      cel(Q(-14,-19,[-11,-30,-8,-38.6],[1,-41,10,-38.6],[13,-30,16,-19],[1,-15.6,-14,-19]), red, () => {
        flat(P([9,-40,17,-17,7,-16,5,-40]), redDeep); flat(P([-9,-40,-15,-18,-8,-17,-3,-40]), redLit);
        flat(Q(-14,-24,[1,-20.6,16,-24],[14,-30,13,-33],[1,-29.4,-12,-33]), cream); flat(Q(8,-22,[14,-22.6,17,-25],[14,-31,12,-33],[8,-31.4,6.6,-31]), creamDeep); flat(Q(-13,-25,[-12,-30,-11,-32],[-7,-30.6,-5.6,-30.8],[-8,-25,-8.4,-23]), snow);
        C(-11.4,-24,-9.6,-31,-7.6,-37,peach,1);
        // A shadowed slot for the eyes
        flat(Q(-7.4,-23,[-8,-29.6,2,-30],[13.6,-30,13,-23],[12,-17,2,-17],[-6.6,-17.4,-7.4,-23]), ink);
      }, ink);
      for (const [x,s] of [[-1.4,-1],[7.4,1]]) {
        if (hurt || pose === 'blink') at(x,-23,0,() => { sc(1.6); squint(0,0,pose,s,lamp); });
        else { flat(E(x,-23.2,3.6,3.9),'#235d7c'); flat(E(x,-23.2,3,3.3),lamp); flat(E(x,-22,2,1.8),core); flat(E(x+.8,-23,1,2),dark); flat(E(x-1,-24.6,1,1),'#ffffff'); if (brace) L(x+s*3.4,-27.4,x-s*2.6,-25.4,ink,2.2); }
      }
      // Lantern and lifting ring
      for (const [w,c] of [[3.4,ink],[1.6,steel]]) C(-3,-46.6,1,-53.6,5,-46.6,c,w);
      cel(Q(-5.6,-38.4,[-6.6,-46,1,-47],[8.6,-46,7.6,-38.4],[1,-36.8,-5.6,-38.4]), lamp, () => { flat(E(0,-42,3.4+(f&1)*.5,3.6),core); flat(E(-1.2,-43.2,1.1,1.3),'#ffffff'); for (const x of [-2.6,4.6]) L(x,-47,x,-38,iron,1.2); }, ink);
      cel(Q(-7.4,-38,[1,-35.4,9.4,-38],[9.6,-40,8,-40.2],[1,-38,-6,-40.2],[-7.6,-40,-7.4,-38]), gold, () => C(-5,-38.6,-1,-37.8,2,-37.8,goldLit,1), ink);
      cel(Q(-5.4,-45,[-4,-49,1,-49],[6,-49,7.4,-45],[1,-46.6,-5.4,-45]), steel, () => C(-3,-46.4,-1,-48,2,-48,shine,1), ink);
    });
    if (brace) for (const s of [-1,1]) for (const r of [8,11.4]) C(s*r-5,-48-gape,s*(r+2.4)-5,-44-gape,s*r-5,-40-gape,goldLit,1.3); // the call goes out
    const nearArm = [-14,-19, -21,-24+lift*.6, -25,-25+lift, -24,-18+lift]; chain(nearArm); bell(-24,-18+lift,-swing,false);
  },
  rustguard(f, pose) { // Rustguard: an empty suit of harbour plate, still on duty with a riveting hammer
    const ink = '#27203f', iron = '#343762', steel = '#5f6f9c', shine = '#a6bbd4', rustDeep = '#6f2f3a', rust = '#b4533a', rustLit = '#e0844a', sun = '#ffc07a', snow = '#fff6df';
    const goldDeep = '#9c5a2d', gold = '#f0ad45', goldLit = '#ffe59a', dark = '#171230', weed = '#3f8f63', weedLit = '#86cf7a';
    const brace = pose === 'brace', hurt = pose === 'hurt', step = [0,1,0,-1][f], b = [0,.9,0,.9][f], lag = [-1,0,1,0][f], ember = brace ? '#ff8a3c' : '#ffd86a', hot = brace ? '#fff0b0' : '#fffbe0';
    const rivet = (x, y, r = 1.3) => { flat(E(x,y,r+.7),ink); flat(E(x,y,r),gold); flat(E(x-.4,y-.4,r*.45),snow); };
    const leg = (x, ph, far) => at(x+ph*step*1.8, -Math.max(0,ph*step)*2, 0, () => {
      cel(Q(-5,-13,[-6,-8,-5,-4],[6,-4],[6.4,-9,5,-14],[0,-16,-5,-13]), far ? ink : iron, () => { if (!far) flat(Q(-5,-13,[-6,-8,-4.6,-4],[0,-4],[-1,-10,0,-15],[-4,-15,-5,-13]), steel); }, ink);
      cel(Q(-7.6,-4.6,[-7.6,-8,0,-8],[8,-8,9.6,-3.6],[10,0,8,0],[-7,0],[-9,-.6,-7.6,-4.6]), far ? '#4d2538' : rustDeep, () => { if (!far) { flat(Q(-7.6,-4,[-7,-7.4,0,-7.4],[5,-7,6,-4],[0,-2.4,-7.6,-4]), rust); C(-5.6,-5,-3,-6.6,1,-6.4,rustLit,1.3); } L(-8,-1.6,9,-1.6,ink,.9); }, ink);
    });
    // Riveting hammer: the shaft runs through the fist, the head is banded brass
    const hammer = () => {
      cel(R(-1.9,-25,3.8,33,1.4), goldDeep, () => { L(-.8,-24,-.8,7,gold,1.2); for (const y of [0,3,6]) L(-2,y,2,y-1.4,ink,.9); }, ink);
      cel(E(0,8.6,2.6), steel, () => flat(E(-.7,7.8,1),shine), ink);
      at(0,-27,0,() => {
        cel(Q(-12.4,-7,[-13.6,0,-12.4,7],[0,9,11,7],[12.6,0,11,-7],[0,-9.4,-12.4,-7]), iron, () => {
          flat(Q(-12.4,-6.6,[-13,0,-12,3],[0,4.6,11,2],[11.6,-4,10.6,-6.6],[0,-9,-12.4,-6.6]), steel); flat(Q(-12,-6.4,[-12.4,-3,-12,-2],[0,-.6,10.6,-3],[10.4,-6,0,-8.6]), shine);
          for (const x of [-9.4,6.4]) { flat(Q(x-1,-9,[x-2.4,0,x-1,9],[x+3,9],[x+1.6,0,x+3,-9]), rustDeep); flat(Q(x-1,-9,[x-2.4,0,x-1,4],[x+1.4,4],[x+.4,0,x+1.4,-9]), gold); L(x,-7,x-.4,-2,goldLit,1); }
        }, ink);
        cel(E(-.6,0,3), brace ? '#ff8a3c' : rust, () => flat(E(-1,-.8,1.5),brace ? hot : sun), ink);
      });
    };
    const fist = (far) => cel(Q(-4.6,-2,[-5,-6,0,-6],[5.4,-5.6,5.4,-.4],[5,4.6,0,4.6],[-4.6,4,-4.6,-2]), far ? rustDeep : iron, () => { flat(Q(-4.6,-2,[-4.4,-5.4,0,-5.4],[3,-5,2,-1],[-2,1,-4.6,-2]), far ? rust : steel); for (const y of [-2.4,.2,2.6]) L(.6,y,5,y+.4,ink,1); }, ink);
    leg(12,-1,true); leg(-8.6,1,false);
    at(0, b+(brace ? 1 : 0), hurt ? -.08 : brace ? -.07 : 0, () => {
      // Barrel cuirass, hollow at the neck
      cel(Q(-17,-16,[-22,-30,-15,-40],[0,-46,16,-40],[22,-30,17,-15],[12,-10,0,-9.6],[-13,-10,-17,-16]), rustDeep, () => {
        flat(Q(-17,-17,[-21,-30,-15,-39.4],[-2,-45,12,-40],[15,-28,10,-16],[-4,-11,-17,-17]), rust);
        flat(Q(-16,-25,[-17,-34,-12,-39],[-4,-43,4,-41],[4,-30,-4,-25],[-12,-21,-16,-25]), rustLit); C(-14,-28,-14,-35,-8,-39,sun,1.8);
        flat(Q(-19,-20,[0,-13.6,20,-20],[19,-12,0,-8],[-18,-10,-19,-20]), iron); C(-17,-18,0,-12.6,17,-18,steel,2.2); C(-15,-18.4,-6,-15.4,2,-15.2,shine,1); // belt
        C(6,-42,10,-28,7,-14,rustDeep,1.4); C(12,-24,10,-20,12,-17,'#4d2538',1.4);
        for (const [x,y] of [[1,-33],[4,-30]]) flat(E(x,y,2.6,1.5),rustDeep); // rust blooms
        C(17,-34,18.6,-26,16,-18,'#8f66a8',1.3);
      }, ink);
      for (const [x,y] of [[-13,-21.4],[-5.6,-19.4],[3,-19],[12,-20.6]]) rivet(x,y);
      cel(Q(-2,-18.4,[2,-20.4,6,-18.4],[7,-13,2,-10.6],[-3,-13,-2,-18.4]), gold, () => { flat(Q(-1,-18,[1,-19.4,3,-18],[2,-14,1,-12]), goldLit); }, ink); // buckle
      // Far arm and hammer
      at(brace ? 22 : 18, brace ? -43 : -25-b*.5, brace ? .14+(f&1)*.05 : hurt ? .5 : .16+lag*.02, () => hammer());
      const elbow = brace ? [14,-34, 23,-30, 26,-36, 22,-42] : [13,-34, 21,-33, 22,-28, 18.4,-24];
      cel(ribbon(elbow,4.4,3.6), iron, () => flat(ribbon(elbow,4.4,3.6,-1,0), steel), ink);
      at(brace ? 22 : 18, brace ? -43 : -24.6, .16, () => fist(true));
      // Helm
      at(2,-41,brace ? .1 : hurt ? -.14 : lag*.02,() => {
        cel(Q(-12,1,[-15,-9,-9,-14.6],[0,-20,9.6,-14.6],[15.6,-9,13.6,0],[12,5,2,5],[-10,5,-12,1]), rustDeep, () => {
          flat(Q(-12,0,[-14.6,-9,-9,-14.4],[-1,-19,7,-15],[10,-8,8,2],[-4,4,-12,0]), rust);
          flat(Q(-11.6,-4,[-12,-12,-5,-15],[0,-17,3,-16],[-1,-10,-4,-4],[-8,0,-11.6,-4]), rustLit); C(-10,-6,-9,-12,-4,-14.4,sun,1.7);
        }, ink);
        // Visor slot with two lamps burning behind it
        cel(Q(-4.4,-4.4,[-4,-9.4,5,-9.4],[14.6,-9,14,-3],[13,2.4,5,2.4],[-4,2.4,-4.4,-4.4]), dark, () => C(-3,1,5,3,12,.6,'#43305f',1.2), gold);
        for (const [x,s] of [[1.4,-1],[9,1]]) {
          if (hurt || pose === 'blink') at(x,-3.6,0,() => { sc(1.5); squint(0,0,pose,s,ember); });
          else { flat(E(x,-3.6,3.1,3.3),'#8a3a34'); flat(E(x,-3.6,2.5,2.7),ember); flat(E(x+.4,-3,1.5,1.7),hot); flat(E(x-.9,-4.7,.8),'#ffffff'); if (brace) L(x+s*3.2,-7.6,x-s*2.6,-5.2,dark,2.4); }
        }
        cel(Q(-14,-8.6,[-1,-15,14.6,-9.6],[16,-8,14.6,-6.6],[0,-11,-13,-5.6],[-15,-6,-14,-8.6]), gold, () => { C(-12,-8.2,-2,-11.8,8,-10.8,goldLit,1.2); }, ink); // brim
        cel(Q(-9.6,-13.6,[-12,-18,-13.4,-20],[-4,-25,5,-20],[9,-17,9.4,-12.8],[0,-17,-9.6,-13.6]), iron, () => { flat(Q(-9.6,-14,[-11,-17.6,-12,-19],[-4,-24,4,-19.6],[0,-18,-9.6,-14]), steel); C(-10,-18.6,-4,-22,3,-19.8,shine,1.1); for (const x of [-6,-1,4]) L(x,-22,x+.6,-13,ink,.9); }, ink); // swept comb
        for (const x of [-9.6,11.4]) rivet(x,-1.6+(x > 0 ? -5 : 0),1);
      });
      // Near pauldron, arm and gauntlet, hung with weed
      const arm = [-15,-33, -22,-28, -22,-21, -19+lag*.4,-15];
      at(brace ? 1.4 : 0,brace ? -2 : 0,0,() => {
        cel(ribbon(arm,5,4.2), iron, () => flat(ribbon(arm,5,4.2,0,1), steel), ink);
        at(-19+lag*.4,-12.6,.25,() => { sc(1.22); fist(false); });
        cel(Q(-25,-18,[-19,-21.4,-13.4,-17.6],[-13,-15,-14.4,-14],[-19,-17,-24,-14.6],[-26,-16,-25,-18]), gold, () => C(-23,-17.6,-20,-18.6,-17,-18.2,goldLit,1), ink);
        cel(Q(-27,-29,[-29,-41,-16,-42],[-5,-42,-6,-31],[-7,-25,-12,-26],[-20,-29,-24,-24.6],[-27,-25,-27,-29]), rustDeep, () => {
          flat(Q(-26.6,-29,[-28,-40.4,-16,-41.4],[-8,-41,-9,-32],[-14,-31,-26.6,-29]), rust); flat(Q(-25.6,-32,[-25,-40,-16,-40.6],[-11,-40,-13,-36],[-20,-35,-25.6,-32]), rustLit); C(-23.6,-34,-22,-38.6,-16,-39.2,sun,1.6);
          C(-27,-28.6,-17,-33,-6,-29.4,goldDeep,2.4); C(-26,-29,-17,-33,-8,-30.4,gold,1.3);
        }, ink);
        rivet(-20.6,-34.6); rivet(-12,-35);
        for (const [x,l] of [[-23,7],[-20.6,5]]) cel(Q(x-1.2,-27,[x-2.6+lag*.5,-27+l*.6,x+lag,-27+l],[x+2+lag*.4,-27+l*.4,x+1.4,-27.6]), weed, () => L(x,-26,x+lag*.6,-28+l,weedLit,.9), '#1c3f3c');
      });
    });
  },
  saltwisp(f, pose) { // Salt Wisp: a drowned ember crusted over, hooded and winged in salt crystal
    const ink = '#232a5e', deep = '#34509c', mid = '#5a94e0', lit = '#9be0fa', pale = '#e2fbff', snow = '#ffffff', dark = '#1a1a44', warm = '#ffb07a', gold = '#fff0b0';
    const brace = pose === 'brace', hurt = pose === 'hurt', b = [0,-1.6,-2.4,-.8][f], lag = [1,.3,-1,-.3][f], fan = brace ? .34 : hurt ? -.3 : lag*.09, heart = brace ? warm : '#7df3ff';
    const shard = (x, y, a, k, far) => at(x,y,a,() => { // wing feather: long crystal blade
      sc(k);
      cel(P([-3.4,1,-4.4,-8,0,-24,4.4,-10,3,1]), far ? '#2f4690' : deep, () => {
        flat(P([0,-24,-4.4,-8,-3.4,1,-.6,1,-.4,-8]), far ? deep : mid); flat(P([0,-24,-4.4,-8,-.4,-8]), far ? mid : pale); flat(P([0,-24,4.4,-10,-.4,-8]), far ? '#4a74c4' : lit);
        if (!far) L(-3,-8.6,-.4,-20,snow,1);
      }, ink);
    });
    at(0,b,hurt ? -.12 : brace ? -.05 : 0,() => {
      for (const [a,k] of [[1.78,.56],[1.26,.78],[.74,.86]]) shard(10,-19,a+fan*(1.9-a),k,true);
      // Skirt of brine trailing to a hook
      const tail = [1,-13, 2,-5, -6,-1, -12-lag*1.4,-5+lag];
      cel(ribbon(tail,9,.5), deep, () => { flat(ribbon(tail,9,.5,-.3,1), mid); flat(ribbon(tail,8,.4,.35,.9), lit); }, ink);
      for (const [x,y,a,k] of [[8,-11,2.5,.42],[2.4,-7,2.95,.46],[-5,-9,3.5,.4]]) prism(x,y,a+lag*.05,k,ink);
      for (const [a,k] of [[-1.86,.66],[-1.3,.92],[-.74,1]]) shard(-9,-19,a-fan*(1.9+a),k,false);
      // Faceted hood
      cel(P([-13.6,-15,-15,-25,-8,-34,2,-43,10,-35,16,-25,14.4,-14,6,-8,-5,-8.6]), deep, () => {
        flat(P([-15,-25,-8,-34,2,-43,0,-30,-7,-22,-13.6,-15]), lit); flat(P([2,-43,10,-35,16,-25,8,-25,0,-30]), mid);
        flat(P([-8,-34,2,-43,0,-30]), pale); flat(P([-15,-25,-13.6,-15,-5,-8.6,-4,-14,-7,-22]), mid); flat(P([6,-8,-5,-8.6,-4,-14,6,-13]), '#4674c8');
        L(1.8,-42,.2,-30.6,snow,1.4); L(-14,-24.6,-8,-33,snow,1.4); L(0,-30,8,-25.4,pale,1);
      }, ink);
      // Hollow face lit from inside
      cel(Q(-7,-20,[-6,-28,3,-28],[13,-28,13.4,-19.6],[12.6,-12,4,-11.8],[-6,-12,-7,-20]), dark, () => { flat(E(4,-12.4,7,3.4),brace ? '#8a3d4c' : '#2a4f94'); }, ink);
      for (const [x,s] of [[0,-1],[8.2,1]]) {
        if (hurt || pose === 'blink') at(x,-20,0,() => { sc(1.6); squint(0,0,pose,s,heart); });
        else { gaze(x,-20.2,1.04,brace ? '#d8641e' : '#2f6fc8',heart,'',s,'#0e0e2c'); if (brace) L(x+s*3.6,-24.8,x-s*2.8,-22.2,'#0e0e2c',2.4); }
      }
      if (brace) { flat(E(4.4,-14.2,1.9,1.7),'#0e0e2c'); flat(E(4.4,-13.6,1.1,.8),warm); } else if (hurt) C(2.8,-13.8,4.4,-15.6,6,-13.8,heart,1.1); else C(3,-15,4.4,-13.4,5.8,-15,heart,1.1);
      // Salt heart on a collar of small crystals
      for (const [x,y,a] of [[-7,-9.6,-.5],[-2,-8,-.15],[9,-9.4,.4]]) prism(x,y,a,.3,ink);
      cel(P([0,-9.6,3.4,-12.4,6.8,-9.6,3.4,-4.6]), heart, () => { flat(P([0,-9.6,3.4,-12.4,3.4,-8]), snow); }, ink);
      if (brace) { const s = f&1 ? 1.12 : 1; at(3,-50,f*.5,() => { sc(s); cel(P([0,-6,2,-2,6,0,2,2,0,6,-2,2,-6,0,-2,-2]), warm, () => flat(P([0,-5,1.4,-1.4,0,1,-1.4,-1.4,-5,0]), gold), '#8f3d4a'); }); } // the lump it will lob
    });
    for (let i = 0; i < 3; i++) { const a = f*.52+i*2.1, x = 1+Math.cos(a)*23, y = -5+Math.sin(a)*4+b; flat(P([x-1.3,y,x,y-1.6,x+1.3,y,x,y+1.6]), i ? pale : heart); } // grains in orbit
  },
  stormjelly(f, pose) { // Storm Jelly: a thunderhead caught under glass, trailing live wires
    const ink = '#2a1a4c', deep = '#4a2f8c', mid = '#7a4fd0', lit = '#a981f0', pale = '#dcc4ff', snow = '#fffcff', cyan = '#6ff2f4', cyanDeep = '#2f8fb8', gold = '#ffc93c', goldLit = '#fff2a6';
    const brace = pose === 'brace', hurt = pose === 'hurt', b = [0,-1.4,-2,-.6][f], lag = [1,.2,-1,-.2][f], pulse = [0,.05,.02,-.04][f]+(brace ? -.05 : 0), bead = brace ? '#ffb45a' : cyan;
    const arm = (x, len, r, ph, far) => { // a tapering wire with a spark at the tip
      const s = lag*ph*2.6+(hurt ? ph*3 : 0), p = [x,-19, x*1.15-s,-19+len*.4, x*.8+s*1.4,-19+len*.7, x*1.1+s*.6+(brace ? Math.sign(x||1)*3.4 : 0),-19+len-(brace ? 2.6 : 0)];
      cel(ribbon(p,r,.9), far ? deep : mid, () => { if (!far) flat(ribbon(p,r,.9,-1,-.2), lit); for (const t of [.35,.6]) { const [u,v] = along(p,t); flat(E(u,v,1),far ? mid : pale); } }, ink);
      cel(E(p[6],p[7],2.2), far ? cyanDeep : bead, () => flat(E(p[6]-.5,p[7]-.6,.9),snow), ink);
    };
    at(0,b,hurt ? -.12 : lag*.025,() => {
      arm(-9,17,2.2,1,true); arm(1.4,20,2.2,-1,true); arm(11,17,2.2,1,true);
      // Dark body tucked under the bell
      cel(Q(-12,-26,[-14,-13.6,0,-12.6],[15,-12.6,14,-26]), deep, () => { flat(Q(-11,-24,[-11,-15,-1,-14.4],[6,-15,5,-24]), '#5f3fa8'); }, ink);
      arm(-12.6,14,2.6,-1,false); arm(-4.6,18,2.8,1,false); arm(6,18,2.6,-1,false); arm(14,13,2.2,1,false);
      at(0,-24,0,() => {
        sc(1+pulse,1-pulse); tr(0,24);
        cel(Q(-20,-24,[-23,-36,-13,-43],[0,-51,14,-43],[24,-36,21,-24],[1,-19,-20,-24]), deep, () => {
          flat(Q(-20,-25,[-22,-36,-13,-42.6],[0,-50,12,-43],[18,-34,14,-25],[0,-22,-20,-25]), mid);
          flat(Q(-18.6,-29,[-19,-37,-11,-42],[-2,-48,6,-44.6],[-4,-40,-7,-31],[-13,-26,-18.6,-29]), lit);
          // Storm cloud inside the glass
          flat(U(E(-7,-33,6,4),E(1,-36,7.4,5.4),E(9,-33,6,4.2),R(-9,-33.6,20,4.4,2)), '#3b2678'); flat(U(E(-6.4,-34.4,4.6,2.6),E(1,-38,5.6,3.2),E(8,-35,4,2.2)), '#6f55b8');
          C(-17,-32,-16.6,-39,-9,-43,snow,2.1); C(-16.4,-28.6,-17,-29.6,-17,-30.4,snow,1.6); C(19,-28,19,-36,13,-41,'#5fb6ea',1.5);
        }, ink);
      });
      // Bolt, the heart of the storm
      if (brace) flat(E(2,-35,10,10.6),'#8d5fe0');
      cel(P([1,-46,8.4,-46,4.6,-38.4,9.4,-38.4,-1.6,-26.6,1.4,-34.6,-3.8,-34.6]), gold, () => { flat(P([1.6,-45.4,5,-45.4,1.6,-37.6,4.6,-37.6,0,-30,2.4,-36,-2.4,-35.4]), brace ? snow : goldLit); }, '#8a4a2c');
      // Frill: scalloped, beaded
      for (let i = 0; i < 6; i++) { const x = -17.4+i*7, y = -22.6+Math.sin((i+.5)/6*3.1416)*2.6; cel(Q(x-4.2,y-2.6,[x-4.8,y+3+(i&1 ? lag : -lag)*.6,x,y+3.2],[x+4.8,y+3,x+4.2,y-2.6],[x,y-4,x-4.2,y-2.6]), mid, () => { flat(Q(x-3.6,y-2.4,[x-4,y+2,x-.6,y+2.2],[x,y-1,x,y-3]), pale); }, ink); flat(E(x,y+3.2,2),ink); flat(E(x,y+3.2,1.4),bead); D(x-.8,y+2.4,snow,1,1); }
      // Face
      cel(Q(-8.4,-22,[-8,-28,2,-28.4],[13.6,-28.4,13.4,-21.4],[13,-14.6,3,-14.4],[-7.6,-14.4,-8.4,-22]), '#2c1b52', () => C(-4,-16.4,3,-14.8,10,-16.8,'#5c3f9c',1.4), ink);
      for (const [x,s] of [[-1,-1],[7.6,1]]) {
        if (hurt || pose === 'blink') at(x,-21.6,0,() => { sc(1.6); squint(0,0,pose,s,bead); });
        else { gaze(x,-21.8,1.04,brace ? '#d8641e' : '#2778b8',bead,'',s,'#150d30'); if (brace) L(x+s*3.6,-26.2,x-s*2.8,-23.8,'#150d30',2.4); }
      }
      if (hurt) C(2,-16,3.6,-17.8,5.2,-16,bead,1); else if (brace) { flat(P([1,-17.4,6.4,-17.4,5.4,-15.2,3.8,-16.6,2.2,-15.2]),snow); } else C(2,-17.4,3.5,-15.8,5,-17.4,bead,1.1);
      if (brace) { // current jumps between the wires
        const z = f&1 ? 1.4 : -1.4; for (const [w,c] of [[2.6,gold],[1.1,snow]]) { L(-13,-6,-9+z,-3.4,c,w); L(-9+z,-3.4,-7,-7,c,w); L(-7,-7,-4,-2.6+z*.4,c,w); L(5,-3,9,-6-z,c,w); L(9,-6-z,11,-2.6,c,w); L(11,-2.6,14.6,-6,c,w); }
      }
    });
  },
  tidemoth(f, pose) { // Tide Moth: wings like breaking waves around a cowrie hood
    const ink = '#1f2f5c', navy = '#24508a', deep = '#1f7f94', mid = '#36b8a6', lit = '#84ecbe', foam = '#f2fff0', pearl = '#fff3c4', snow = '#ffffff';
    const coralDeep = '#a8415a', coral = '#ee7a62', coralLit = '#ffb48c', shellDeep = '#c9966c', shell = '#f3d6a0', shellLit = '#fff4d4', gold = '#f2b845';
    const brace = pose === 'brace', hurt = pose === 'hurt', b = [0,-1.6,0,1.4][f], lag = [1,0,-1,0][f], flap = hurt ? .42 : brace ? -.34 : [-.1,.16,.44,.14][f];
    const wing = far => at(far ? 5 : -3,-19,0,() => {
      sc(far ? .82 : hurt ? -.9 : -1,far ? .94 : 1);
      const c = far ? [navy,'#1f6a88','#2f9a98'] : [deep,mid,lit];
      at(0,2,flap*.18-.06,() => cel(Q(0,-2,[9,-3,15,2],[19,6,16,11],[20,14,18,20],[13,18,11,13],[4,13,0,3]), c[0], () => { // swallowtail hind wing
        flat(Q(0,-1,[9,-2,13.6,3],[15,8,12,11],[5,10,0,-1]), c[1]); C(16.4,11,17.4,15,17.6,18.6,far ? lit : foam,1.1); C(2,2,8,3,12,8,c[2],1.2);
        flat(E(10,6,2.6),ink); flat(E(10,6,1.8),coral); flat(E(9.6,5.6,.8),pearl);
      }, ink));
      at(0,0,flap,() => cel(Q(0,2,[1,-13,12,-21],[19,-26,27,-21],[23,-19,24,-14],[25,-10,21,-7],[21,-3,15,-1],[8,4,0,2]), c[0], () => { // forewing: a curling breaker
        flat(Q(0,2,[2,-12,12,-20],[18,-24,23,-20.6],[20,-12,16,-6],[8,1,0,2]), c[1]); flat(Q(0,1,[2,-11,12,-19],[17,-22.6,20,-20],[13,-13,0,1]), c[2]);
        // Foam along the curl, then ripples running to the root
        for (const [x,y,r] of [[24.6,-20.4,2.6],[23.6,-15.4,2.9],[22.8,-10.4,2.8],[19.4,-5.4,2.9],[14.4,-1.4,2.5]]) flat(E(x,y,r),far ? '#a8dccc' : foam);
        for (const k of [.5,.72]) C(6*k*2,-19*k,20*k,-12*k,12*k,1-k,far ? c[2] : foam,.9);
        flat(E(13.4,-11.4,4.2),ink); flat(E(13.4,-11.4,3.3),gold); flat(E(13.2,-11.6,2.3),pearl); flat(E(12.4,-12.6,1),snow);
        if (!far) C(3,-8,7,-15.6,13,-18.8,snow,1.4);
      }, ink));
    });
    at(0,b-(hurt ? 2.6 : 1),hurt ? -.12 : brace ? .06 : 0,() => {
      wing(true);
      // Coral abdomen, banded like a whelk
      at(1,-13,lag*.09,() => cel(Q(-5,0,[-7.4,6,-3,10.6],[-.6,13.6,1.4,15],[4,11,5,8],[7,4,5,0]), coralDeep, () => {
        flat(Q(-5,0,[-7,6,-3,10],[2,11,3,0]), coral); flat(Q(-4,0,[-5.4,5,-3,8],[-1,5,-.6,0]), coralLit); for (const y of [3.4,6.8,10]) C(-7,y-1,0,y+1.8,7,y-1,y === 6.8 ? gold : coralDeep,1.2);
      }, ink));
      wing(false);
      for (const [x,y,a] of [[-1.4,-13,.4],[5.4,-13,-.34]]) at(x,y,a+lag*.06,() => cel(Q(-1.1,0,[-1.8,4,0,5.4],[1.8,4,1.1,0]), navy, undefined, ink));
      // Curled feelers with pearl tips
      for (const [p,far] of [[[6,-29, 7,-38, 10,-43, 14,-40+lag],true],[[0,-29, 0,-38, -4,-43, -8,-40+lag],false]]) { if (hurt) p[7] += 4; flat(ribbon(p,1.9,1.5),ink); flat(ribbon(p,1,.6),far ? deep : mid); cel(E(p[6],p[7],2.2), far ? gold : pearl, () => flat(E(p[6]-.6,p[7]-.7,.9),snow), ink); }
      // Foam ruff
      cel(U(E(-5,-13.6,3.4,3),E(-.4,-12,3.6,3.2),E(4.6,-12,3.6,3.2),E(8.4,-14,3,2.8),E(1.6,-15,8,3)), '#b9e6da', () => { flat(U(E(-5.4,-14.4,2.8,2.2),E(-.8,-13,3,2.2),E(4.2,-13,2.8,2),E(1,-16,8,3)), snow); }, ink);
      // Cowrie hood around a sea-glass face
      cel(Q(-9.4,-22,[-11,-32,1,-33],[13.6,-33,14,-22],[14,-13.6,3,-13.4],[-8,-13.4,-9.4,-22]), shellDeep, () => {
        flat(Q(-9.4,-22,[-10.6,-31.4,1,-32.4],[10,-32.4,11,-23],[8,-15,0,-14.6],[-8,-15,-9.4,-22]), shell); flat(Q(-8.6,-23,[-8,-30.6,1,-31.6],[6,-31,7,-29],[-2,-28,-5,-21],[-7.6,-19,-8.6,-23]), shellLit); C(-7,-25,-5.6,-29.4,0,-30.6,snow,1.5);
        for (const [x,y] of [[-6.6,-19],[-7.4,-22.4],[0,-28.6],[5,-29.6],[9.6,-27.4]]) flat(E(x,y,.9),shellDeep);
      }, ink);
      cel(Q(-4.6,-21,[-4,-27,4,-27],[12.6,-27,12.6,-20.6],[12,-14.8,4,-14.8],[-4,-15,-4.6,-21]), brace ? '#9feed0' : '#6fd0c4', () => { flat(Q(-4,-21,[-3,-26.4,4,-26.4],[9,-26,10,-23],[0,-24,-4,-21]), '#c6fbe6'); }, ink);
      const calm = brace ? 'blink' : pose; // it mends with its eyes closed
      gaze(1.2,-20.6,.98,'#1f5f9c','#5fd8f0',calm,-1,ink); gaze(8.4,-20.6,.9,'#1f5f9c','#5fd8f0',calm,1,ink);
      blush(-2.4,-17.2,'#ff9d8c'); blush(8.8,-17.2,'#ff9d8c');
      if (hurt) C(3.6,-15.8,5,-17.4,6.4,-15.8,ink,1); else C(3.6,-17,5,-15.6,6.4,-17,ink,1);
    });
    if (brace) for (let i = 0; i < 4; i++) { const a = i*1.571+f*.39; glint(2+Math.cos(a)*15,-20+Math.sin(a)*19,2,lit); } // mending spray
    else { flat(E(-16+lag,-2-f,1),lit); flat(E(14-lag,-5+f*.6,.9),foam); }
  },
  // Harbor Warden (The Sunk Light boss): 3/4 weathered brass-and-iron lighthouse automaton facing right.
  harbor(f, pose) {
    const ink = '#2c1b36', navy = '#1a2d4c', slate = '#2f5378', teal = '#3a8c99', verdi = '#6ed4c5';
    const bronze = '#8b4a33', brass = '#d9833a', gold = '#ffc459', cream = '#fff2b2', snow = '#fffef4';
    const steel = '#507294', steelHi = '#9bc9e6', rope = '#e8c488';
    const open = pose === 'open', hot = pose === 'tele';
    const lamp = open ? '#7cf7c4' : hot ? '#fff79e' : '#68f2ff';
    const lampMid = open ? '#2e8c7a' : hot ? '#ffa834' : '#1fa4cc';
    const lampDeep = open ? '#1a4752' : hot ? '#b8422c' : '#154b75';
    const bob = [0, 1.8, 0, -1.5][f], stride = open ? 0 : [0, 2.2, 0, -2.2][f];

    // Layer 1: far armored sea-boot (planted on y <= -2 so outlines stay clear of the buffer edge)
    at(11 + stride, -2, 0, () => {
      cel(Q(-11, 0, [-13, -11, -9, -24], [6, -25, 10, -14], [16, -9, 14, 0], [4, 1, -11, 0]), '#15223a', () => {
        flat(Q(-8, -22, [4, -22, 9, -12], [11, -3, -6, -3]), navy);
        flat(Q(1, -11, [12, -10, 14, -1], [-1, -1]), bronze);
        flat(Q(2, -10, [10, -10, 12, -5], [2, -5]), brass);
        C(-9, -4, 4, -5, 13, -4, '#5a3228', 1.4);
      }, ink);
    });

    // Layer 2: tattered sea-pennant / cape tail sweeping left for strong 3/4 silhouette
    at(-10, -48 + (open ? 4 : bob), open ? 0.08 : [0, 0.04, 0.02, -0.03][f], () => {
      cel(Q(0, -10, [-14, -4, -24, 14], [-28, 28, -27, 36], [-19, 29, -14, 34], [-9, 25, -4, 32], [4, 15, 0, -10]), '#15394d', () => {
        flat(Q(-2, -6, [-14, 2, -22, 22], [-12, 24, -2, 10]), '#22657a');
        C(-24, 29, -15, 25, -4, 29, brass, 2.2);
        C(-24, 27.4, -15, 23.4, -4, 27.4, gold, 1.1);
      }, ink);
    });

    // Layer 3: near armored sea-boot & domed brass knee-guard
    at(-9 - stride, -2, 0, () => {
      cel(Q(-12, 0, [-14, -13, -9, -27], [7, -28, 12, -14], [18, -9, 15, 0], [3, 1, -12, 0]), navy, () => {
        flat(Q(-11, -24, [3, -24, 8, -11], [6, -3, -9, -3]), slate);
        flat(Q(-10, -22, [-2, -23, 2, -14], [-6, -12, -10, -22]), teal);
        flat(Q(2, -11, [14, -10, 16, -1], [-1, -1]), bronze);
        flat(Q(3, -10, [13, -10, 14, -4], [2, -4]), brass);
        C(-12, -3.6, 2, -4.6, 14, -3.4, '#5a3228', 1.4);
        C(4, -9.2, 10, -9.5, 13, -6, cream, 1.3);
      }, ink);
      cel(Q(-6, -17, [-6, -24, 4, -24], [10, -22, 9, -16], [3, -13, -6, -17]), bronze, () => {
        flat(Q(-4, -22, [3, -23, 7, -18], [0, -16, -4, -22]), brass);
        flat(E(-1, -20.5, 3, 1.5), cream);
      }, ink);
    });

    // Main upper torso group (gentle slump in open; boots remain planted)
    at(open ? 2 : 0, open ? 4 : bob, open ? 0.08 : hot ? -0.04 : 0, () => {
      // Layer 4: far arm + forged Ship's Anchor-Halberd
      at(29, -56, open ? 0.24 : hot ? -0.28 : 0.06 + [0, 0.03, 0, -0.03][f], () => {
        // Far dark pauldron & gripping gauntlet
        cel(Q(-9, -6, [-6, -14, 7, -11], [12, -3, 8, 6], [-2, 6, -9, -6]), '#592e24', () => {
          flat(Q(-5, -10, [5, -9, 8, -2], [1, -1, -5, -10]), bronze);
        }, ink);
        cel(Q(-3, -2, [8, -4, 11, 8], [10, 16, 1, 16], [-3, 10, -3, -2]), '#182642', () => {
          flat(Q(0, 6, [8, 5, 9, 13], [2, 14, 0, 6]), bronze);
        }, ink);
        // Anchor-halberd shaft (kept inside x <= 49, y >= -114, y <= -4 across all poses)
        const wy0 = hot ? -48 : open ? -34 : -42, wy1 = hot ? 30 : open ? 36 : 36;
        L(7, wy0, 7, wy1, ink, 7.6);
        L(7, wy0, 7, wy1, '#294059', 4.4);
        L(5.8, wy0 + 2, 5.8, wy1 - 2, steelHi, 1.3);
        // Rope lashing around grip & neck
        for (const ry of [2, 6, -24, -20]) {
          cel(Q(2, ry, [7, ry - 1.5, 12, ry], [12, ry + 3, 2, ry + 3]), '#a87d4a', () => {
            C(3, ry + 0.5, 7, ry, 11, ry + 1.2, rope, 1.1);
          }, ink);
        }
        // Overlapping gripping brass gauntlet wrapping across the anchor shaft
        cel(Q(1, 2, [2, -1, 12, -1], [14, 4, 13, 12], [5, 14, 1, 10], [0, 5, 1, 2]), bronze, () => {
          flat(Q(2.5, 2.5, [7, 1, 12, 3], [12, 10, 4, 11], [2, 6, 2.5, 2.5]), brass);
          for (const fy of [3.5, 6.8, 10]) {
            C(3, fy, 7.5, fy - 0.8, 12, fy + 0.6, gold, 1.4);
            C(2.5, fy + 1.4, 7.5, fy + 0.8, 12, fy + 1.8, ink, 0.9);
          }
          C(4, 2.2, 7.5, 1.5, 11, 2.5, cream, 1.1);
        }, ink);
        // Shackle ring & luminous beacon pommel
        cel(E(7, wy0 - 5, 6.2, 5.4), bronze, () => {
          flat(E(6, wy0 - 6, 4.2, 3.6), brass);
          flat(E(7, wy0 - 5, 2.7), lamp);
          flat(E(6, wy0 - 6.2, 1.2), snow);
        }, ink);
        // Massive beveled crescent anchor flukes + crossbar stock
        cel(Q(-6, wy0 + 7, [7, wy0 + 4, 20, wy0 + 7], [20, wy0 + 11, 7, wy0 + 12], [-6, wy0 + 11, -6, wy0 + 7]), bronze, () => {
          flat(Q(-4, wy0 + 6.8, [7, wy0 + 5, 18, wy0 + 7.2], [7, wy0 + 9, -4, wy0 + 6.8]), gold);
        }, ink);
        cel(Q(-9, wy1 - 14, [-12, wy1 - 2, -2, wy1 + 7], [7, wy1 + 10, 17, wy1 + 5], [22, wy1 - 4, 21, wy1 - 15],
          [16, wy1 - 9, 13, wy1 - 2], [7, wy1 + 2, 0, wy1 - 3], [-4, wy1 - 9, -9, wy1 - 14]), steel, () => {
          flat(Q(-8, wy1 - 12, [-10, wy1 - 2, 0, wy1 + 4], [7, wy1 + 6, 15, wy1 + 2], [11, wy1 + 1, -2, wy1 + 1]), steelHi);
          C(-9, wy1 - 8, -7, wy1 + 1, 7, wy1 + 5, '#e8f8ff', 1.4);
          L(17, wy1 - 11, 14, wy1 - 2, '#223854', 1.2);
        }, ink);
        glint(7, wy0 - 6, 3.6, hot ? '#fff7b0' : snow);
      });

      // Layer 5: lower armored belt fauld & tasset plates
      cel(Q(-22, -32, [0, -28, 22, -31], [23, -19, 14, -18], [0, -15, -18, -18], [-25, -21, -22, -32]), navy, () => {
        for (const tx of [-12, -1, 10]) {
          flat(Q(tx - 5, -29, [tx + 5, -29, tx + 6, -18], [tx - 4, -18, tx - 5, -29]), tx < 4 ? slate : '#244163');
          L(tx - 3, -27, tx + 3, -27, teal, 1.3);
          flat(E(tx, -21, 1.5), gold);
        }
        flat(Q(-22, -32, [0, -28, 22, -31], [22, -26, 0, -24], [-22, -27, -22, -32]), bronze);
        flat(Q(-20, -31, [0, -28, 16, -30], [10, -27.5, -18, -28.5]), brass);
      }, ink);

      // Layer 6: barrel-chested nautical breastplate
      cel(Q(-24, -61, [-16, -70, 6, -70], [22, -68, 25, -52], [26, -36, 18, -29],
        [2, -26, -17, -29], [-27, -37, -24, -61]), navy, () => {
        flat(Q(-22, -59, [-14, -68, 6, -68], [20, -64, 21, -48], [16, -34, -14, -33], [-23, -44, -22, -59]), slate);
        flat(Q(-20, -58, [-13, -67, 2, -67], [4, -56, -8, -42], [-20, -45, -20, -58]), teal);
        // Curved hammered brass pectoral harness bands
        cel(Q(-24, -58, [0, -63, 25, -57], [24, -51, 0, -55], [-24, -52, -24, -58]), bronze, () => {
          flat(Q(-22, -57, [0, -61.5, 22, -56], [16, -54, -20, -55]), brass);
          C(-18, -57, -2, -60, 14, -57.5, cream, 1.3);
        }, ink);
        for (const [rx, ry] of [[-16, -38], [-16, -48], [20, -38], [20, -50]]) flat(E(rx, ry, 1.4), gold);
        // Moss/verdigris tuft on upper-left collar
        cel(Q(-21, -63, [-16, -70, -8, -68], [-7, -63, -15, -60], [-22, -61, -21, -63]), '#256b5e', () => {
          flat(Q(-18, -64, [-14, -68, -10, -66], [-13, -63, -18, -64]), verdi);
        }, ink);
      }, ink);

      // Central 3/4 Porthole Compass Lens (heart of the Warden)
      const lx = 7, ly = -44;
      cel(E(lx, ly, 13.8, 14.8), bronze, () => {
        flat(E(lx - 1.2, ly - 1.5, 12.2, 13.2), brass);
        flat(ARC(lx, ly, 10.5, 13.6, -2.5, 0.7), gold);
        C(lx - 8, ly - 9, lx - 2, ly - 13, lx + 4, ly - 12, cream, 1.5);
      }, ink);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.3;
        flat(E(lx + Math.cos(a) * 11.4, ly + Math.sin(a) * 12.2, 1.4), i < 2 ? cream : gold);
      }
      cel(E(lx + 0.8, ly, 9.6, 10.6), lampDeep, () => {
        flat(E(lx + 0.2, ly - 0.8, 7.8, 8.6), lampMid);
        flat(E(lx - 0.4, ly - 1.4, 5.4, 6.2), lamp);
        if (open) {
          L(lx - 5, ly - 6, lx + 2, ly + 1, ink, 1.4);
          L(lx + 2, ly + 1, lx - 2, ly + 7, ink, 1.2);
          L(lx + 2, ly + 1, lx + 7, ly - 1, '#ff7847', 1.2);
        } else {
          flat(E(lx + 0.6, ly, 2.2, hot ? 3.2 : 5.6), ink);
          C(lx - 6, ly + 4, lx + 0.5, ly + 8, lx + 7, ly + 3, lamp, 1.1);
        }
        C(lx - 6, ly - 2, lx - 4, ly - 7.5, lx + 2, ly - 7.5, snow, 1.4);
        flat(E(lx - 3, ly - 4.2, 2.1, 1.3), snow);
      }, ink);
      if (!open) glint(lx + 4, ly - 5, hot ? 3.4 : 2.4, hot ? '#fff8b8' : snow);

      // Layer 7: Curved 3D Domed Fresnel Lighthouse Turret Head
      at(open ? 3 : 1, -67 + (open ? 4 : 0), open ? 0.14 : 0, () => {
        // Riveted gorget collar
        cel(Q(-22, -4, [0, 3, 22, -3], [21, 5, 0, 9], [-21, 5, -22, -4]), bronze, () => {
          flat(Q(-19, -2, [0, 3.5, 19, -2], [15, 2, -16, 2]), brass);
          C(-16, -0.5, -2, 3, 12, 0.5, cream, 1.2);
        }, ink);
        // Glass Fresnel lantern drum
        cel(Q(-18, -3, [-20, -17, -17, -30], [0, -33, 19, -29], [22, -17, 19, -3], [0, 1, -18, -3]), lampDeep, () => {
          flat(Q(-14, -4, [-16, -17, -13, -29], [0, -31, 13, -28], [15, -17, 13, -4], [0, -1, -14, -4]), lampMid);
          flat(Q(-8, -5, [-9, -18, -7, -28], [2, -30, 8, -27], [10, -18, 8, -5], [0, -3, -8, -5]), lamp);
          // Vertical glowing Fresnel beam core + curved horizontal prism ridges
          flat(E(2, -17, hot ? 7 : 5.2, 11.5), open ? '#ff7c48' : snow);
          if (open) flat(E(2, -17, 3.2, 7.2), '#ffe896');
          for (const py of [-23, -17, -11]) C(-17, py, 2, py + 2.5, 19, py - 0.5, open ? '#331d2c' : snow, open ? 1.3 : 1.1);
          if (open) {
            L(-9, -25, 2, -16, ink, 1.5); L(2, -16, -3, -6, ink, 1.3); L(2, -16, 12, -19, ink, 1.3);
          } else if (hot) glint(-2, -17, 4.2, snow);
          // 3/4-spaced curved brass vertical cage ribs wrapping the round glass
          for (const [rx, curve] of [[-12, -4], [-2, -2], [9, 2], [16, 4]]) {
            C(rx, -31, rx + curve, -17, rx, -2, ink, 3.4);
            C(rx, -31, rx + curve, -17, rx, -2, rx < 10 ? brass : bronze, 1.7);
          }
        }, ink);
        // Steam vents puffing up in open state
        if (open) {
          for (const [sx, sy, sr] of [[-14, -36, 4.2], [-20, -43, 3.2], [15, -35, 3.8]]) {
            cel(E(sx, sy + (f % 2), sr, sr * 0.8), '#d6fff0', () => flat(E(sx - 1, sy - 1 + (f % 2), sr * 0.5), snow), '#2e7d78');
          }
        }
        // Conical riveted verdigris cupola roof & flared brass eave brim
        cel(Q(-25, -28, [0, -25, 26, -28], [24, -33, 0, -31], [-24, -33, -25, -28]), bronze, () => {
          flat(Q(-22, -29.5, [0, -27.2, 22, -29.5], [16, -31.5, -18, -31.5]), brass);
          C(-18, -30.5, -3, -29, 12, -30.5, cream, 1.2);
        }, ink);
        cel(Q(-21, -31, [-13, -44, 0, -46], [14, -44, 21, -31], [0, -29, -21, -31]), '#1e4a5e', () => {
          flat(Q(-18, -32, [-11, -43, 0, -44.5], [8, -42, 10, -32], [-18, -32]), teal);
          flat(Q(-15, -33, [-9, -41.5, -1, -43], [-2, -35, -15, -33]), verdi);
          C(-12, -33.5, -7, -40, -1, -42.5, cream, 1.3);
          for (const rx of [-11, 2, 13]) flat(E(rx, -33.5, 1.2), gold);
        }, ink);
        // Brass finial spire orb (peak stays around y = -117 even at bob = -1.5)
        cel(E(0, -48.5, 4.4, 4.2), bronze, () => {
          flat(E(-1, -49.5, 2.8), lamp);
          flat(E(-1.5, -50.2, 1.1), snow);
        }, ink);
        if (!open) glint(1, -50, 2.6, hot ? '#fff8b8' : snow);
      });

      // Layer 8: near domed brass pauldron & heavy articulated gauntlet
      at(-23, -55 + (open ? 4 : 0), open ? 0.22 : hot ? -0.18 : [0, -0.05, 0, 0.05][f], () => {
        // Upper arm & forearm curving forward into heavy diving gauntlet
        cel(Q(-6, 4, [-12, 16, -9, 28], [0, 31, 6, 25], [7, 14, 5, 4]), navy, () => {
          flat(Q(-7, 6, [-10, 16, -6, 24], [0, 22, 2, 6]), slate);
          flat(Q(-8, 16, [2, 15, 4, 21], [-7, 21]), teal);
        }, ink);
        cel(Q(-10, 20, [-12, 31, -2, 36], [7, 35, 8, 26], [6, 19, -10, 20]), bronze, () => {
          flat(Q(-8, 21, [-9, 29, -2, 32], [5, 30, 4, 21]), brass);
          C(-8, 23, -2, 21, 5, 23, cream, 1.2);
          for (const kx of [-5, -1, 3]) flat(R(kx, 28, 3, 5, 1.2), gold);
          flat(E(-2, 25, 2.2), lamp);
        }, ink);
        // Sculpted domed brass pauldron
        cel(Q(-14, 4, [-14, -10, 2, -13], [13, -10, 14, 3], [4, 10, -14, 4]), bronze, () => {
          flat(Q(-11, 2, [-11, -8, 1, -10.5], [10, -8, 9, 2], [-11, 2]), brass);
          flat(Q(-9, -1, [-8, -7, 0, -9], [2, -4, -9, -1]), gold);
          C(-8, -6, -1, -9.5, 7, -6.5, cream, 1.4);
          for (const rx of [-7, 0, 7]) flat(E(rx, 2.5, 1.3), gold);
        }, ink);
      });
    });
  },
  // The Kraken (Blackwake Strait boss): colossal 3/4 abyssal leviathan with S-curve tentacles, swept fins & glowing 3rd eye.
  kraken(f, pose) {
    const ink = '#24143b', abyss = '#341b5c', plum = '#5b2e88', orchid = '#924cad';
    const lilac = '#cf82db', sheen = '#fae0ff', coral = '#e46974', peach = '#ffa796', cup = '#ffe4c4';
    const teal = '#38d9cf', mint = '#a2fff0', amber = '#ffaa30', gold = '#ffe678', snow = '#fffef4';
    const hot = pose === 'tele', open = pose === 'open';
    const b = [0, 2.5, 0, -2.5][f];

    // Smooth tapered cubic-Bezier S-curve tentacle with coral-peach underside, glossy wet dorsal rim & diminishing suction cups.
    function tentacle(x0, y0, x1, y1, x2, y2, x3, y3, r0, r1, cups, far, bellySide = 1) {
      const N = 18, Lpts = [], Rpts = [], Cpts = [], Bpts = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N, u = 1 - t;
        const x = u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3;
        const y = u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3;
        const tx = 3 * u * u * (x1 - x0) + 6 * u * t * (x2 - x1) + 3 * t * t * (x3 - x2);
        const ty = 3 * u * u * (y1 - y0) + 6 * u * t * (y2 - y1) + 3 * t * t * (y3 - y2);
        const len = Math.hypot(tx, ty) || 1, nx = -ty / len, ny = tx / len;
        const r = r0 * Math.pow(1 - t, 1.15) + r1 * t;
        Lpts.push(x + nx * r, y + ny * r);
        Rpts.unshift(x - nx * r, y - ny * r);
        Cpts.push([x, y, nx, ny, r, t]);
        Bpts.push([
          x + nx * bellySide * r * 0.25, y + ny * bellySide * r * 0.25,
          x + nx * bellySide * r * 1.03, y + ny * bellySide * r * 1.03,
        ]);
      }
      const poly = Lpts.concat(Rpts);
      const belly = Bpts.map(p => [p[0], p[1]]).concat(Bpts.slice().reverse().map(p => [p[2], p[3]])).flat();
      cel(P(poly), far ? abyss : plum, () => {
        if (!far) {
          const mid = Cpts.map(([x, y, nx, ny, r]) => [x - nx * bellySide * r * 0.16, y - ny * bellySide * r * 0.16])
            .concat(Cpts.slice().reverse().map(([x, y, nx, ny, r]) => [x - nx * bellySide * r * 0.96, y - ny * bellySide * r * 0.96])).flat();
          flat(P(mid), orchid);
          for (let i = 1; i < N - 1; i++) {
            const [x, y, nx, ny, r] = Cpts[i], [x2p, y2p, nx2, ny2, r2] = Cpts[i + 1];
            L(x - nx * bellySide * r * 0.62, y - ny * bellySide * r * 0.62,
              x2p - nx2 * bellySide * r2 * 0.62, y2p - ny2 * bellySide * r2 * 0.62,
              i < N * 0.55 ? lilac : sheen, Math.max(1.0, r * 0.24));
          }
        }
        flat(P(belly), far ? '#7d3757' : coral);
        if (!far) {
          const strip = Bpts.map(([x, y]) => [x, y]).concat(Bpts.slice().reverse().map(([x, y, x2, y2]) => [x * 0.42 + x2 * 0.58, y * 0.42 + y2 * 0.58])).flat();
          flat(P(strip), peach);
        }
      }, ink);
      for (let i = 1; i <= cups; i++) {
        const idx = Math.min(N - 1, Math.round((i / (cups + 1)) * N * 0.86 + 0.7));
        const [x, y, nx, ny, r, t] = Cpts[idx];
        const cr = Math.max(1.6, r * 0.4 * (1 - t * 0.22));
        const cx = x + nx * bellySide * r * 0.72, cy = y + ny * bellySide * r * 0.72;
        cel(E(cx, cy, cr, cr * 0.78), far ? '#632948' : '#943d5e', () => {
          flat(E(cx - cr * 0.12, cy - cr * 0.12, cr * 0.58, cr * 0.44), far ? coral : cup);
        }, ink);
      }
    }

    // Layer 1: far sweeping background S-curve tentacles (curling upward/outward inside x [-84..84], y [-112..-5])
    tentacle(-30, -68, -74, -46 + b, -46, -80 + b, -81, -96 + b * 1.3, 14, 2.1, 5, true, -1);
    tentacle(34, -64, 78, -42 - b, 52, -74 - b, 81, -88 - b * 1.2, 13.5, 2.1, 5, true, 1);

    // Mantle, swept spear fins, fierce brow & eyes (gentle hover; open shifts only +3)
    at(0, b * 0.8 + (open ? 3 : 0), open ? 0.03 : 0, () => {
      // Far high swept arrowhead mantle fin tucked behind upper-right crest
      cel(Q(4, -142, [26, -158, 56, -162], [44, -144, 52, -132], [38, -124, 18, -118], [6, -128, 4, -142]), abyss, () => {
        flat(Q(8, -140, [26, -152, 48, -156], [39, -142, 45, -133], [32, -127, 16, -122]), plum);
        C(12, -143, 30, -149, 48, -155, teal, 1.8);
        C(14, -132, 30, -136, 46, -134, '#2a8f96', 1.4);
      }, ink);

      // Layer 2: Sleek spear-crowned 3/4 cephalopod mantle (tapered apex at (-16, -166))
      cel(Q(-44, -92, [-58, -128, -32, -154], [-18, -166, -12, -166], [8, -156, 36, -132],
        [52, -104, 50, -78], [46, -54, 24, -46], [2, -43, -28, -50], [-46, -58, -44, -92]), abyss, () => {
        // Rich plum mid-volume
        flat(Q(-42, -90, [-52, -124, -29, -150], [-16, -160, -10, -160], [6, -150, 30, -126],
          [39, -98, 37, -76], [28, -56, 2, -50], [-36, -56, -42, -90]), plum);
        // Bright orchid upper-left dome swell
        flat(Q(-36, -94, [-46, -124, -26, -148], [-15, -156, -6, -146], [14, -122, 4, -94],
          [-18, -86, -36, -94]), orchid);
        // Glossy wet lilac & sleek sheen moonlight streak
        flat(Q(-32, -112, [-38, -134, -22, -152], [-12, -154, -10, -142], [-18, -132, -26, -112]), lilac);
        flat(Q(-26, -130, [-28, -142, -18, -148], [-15, -144, -18, -130]), sheen);
        flat(E(-28, -124, 2.5, 1.5), snow);
        // Opposite-edge cool teal/violet rim bounce on right flank
        C(42, -118, 47, -96, 44, -74, '#4e7eb5', 2.2);
        // Sculpted crown ridge creases echoing the V-brow below
        C(-30, -116, -4, -104, 24, -112, abyss, 2.4);
        C(-28, -118, -4, -107, 22, -115, lilac, 1.1);
        // 5 glowing bioluminescent crown pearls in a sleek V-chevron curving over the brow
        const pearls = [[-28, -130, 4.4], [-13, -122, 5.0], [3, -118, 5.4], [19, -122, 5.0], [34, -129, 4.2]];
        for (const [sx, sy, sr] of pearls) {
          flat(E(sx, sy, sr * 1.18, sr * 1.0), abyss);
          flat(E(sx, sy, sr * 0.85, sr * 0.72), hot ? '#d94826' : teal);
          flat(E(sx - sr * 0.12, sy - sr * 0.1, sr * 0.5, sr * 0.4), hot ? gold : mint);
          flat(E(sx - sr * 0.25, sy - sr * 0.25, 1.2), snow);
        }
      }, ink);

      // Layer 3: near high swept arrowhead mantle fin (dragon-wing silhouette off upper-left crown)
      cel(Q(-24, -148, [-52, -162, -82, -160], [-66, -142, -76, -128], [-58, -124, -48, -112],
        [-36, -118, -28, -128], [-22, -136, -24, -148]), plum, () => {
        flat(Q(-28, -145, [-50, -156, -73, -155], [-60, -140, -67, -129], [-53, -126, -46, -117], [-34, -126, -28, -145]), orchid);
        C(-30, -147, -54, -156, -76, -155, lilac, 2.2);
        C(-32, -137, -52, -140, -70, -131, teal, 2.0);
        C(-34, -126, -47, -126, -54, -118, mint, 1.5);
        flat(E(-58, -150, 4.0, 1.6), sheen);
      }, ink);

      // Layer 4: carved V-crest & iconic 3rd Abyssal Eye (high on brow at ex3 = 20, ey3 = -108)
      const ex3 = 20, ey3 = -108;
      if (open) {
        for (const a of [-0.65, 0.65]) C(ex3 - 22, ey3 + a * 26, ex3, ey3 + a * 32, ex3 + 22, ey3 + a * 24, '#7cf7e4', 1.5);
      }
      cel(E(ex3, ey3, open ? 20.5 : 15.8, open ? 18.5 : hot ? 7.2 : 10.6), '#522254', () => {
        flat(E(ex3 - 0.8, ey3 - 0.8, open ? 18.2 : 13.8, open ? 16.4 : hot ? 5.6 : 8.8), coral);
        if (open) {
          flat(E(ex3, ey3, 15.8, 14.6), gold);
          flat(E(ex3, ey3, 12.8, 11.8), teal);
          flat(E(ex3, ey3, 9.0, 8.6), mint);
          flat(E(ex3 + 0.8, ey3, 4.2, 7.6), ink);
          flat(E(ex3 - 4.4, ey3 - 4.5, 3.6, 2.8), snow);
          flat(E(ex3 + 4.2, ey3 + 3.8, 1.6), snow);
        } else if (hot) {
          flat(E(ex3, ey3, 13.2, 3.8), '#ff5938');
          flat(E(ex3, ey3, 9.4, 2.2), gold);
          flat(E(ex3 + 1, ey3, 2.2, 3.0), ink);
          for (const s of [-1, 1]) flat(P([ex3 + s * 13, ey3, ex3 + s * 22, ey3 - 5, ex3 + s * 17, ey3 + 2]), gold);
        } else {
          flat(E(ex3, ey3, 12.0, 7.2), '#c9442b');
          flat(E(ex3 + 0.4, ey3 + 0.5, 9.8, 5.4), amber);
          flat(E(ex3 + 0.6, ey3 + 1.8, 7.4, 2.8), gold);
          flat(E(ex3 + 0.8, ey3, 2.6, 5.8), ink);
          flat(E(ex3 - 3.2, ey3 - 2.3, 2.2, 1.6), snow);
          flat(E(ex3 + 3.2, ey3 + 1.9, 1.0), snow);
        }
      }, ink);
      if (open) { glint(ex3 - 9, ey3 - 10, 4.6, snow); glint(ex3 + 12, ey3 + 6, 3.4, mint); }

      // Two fierce angular 3/4 predator eyes (outer corner high, inner bridge plunged low)
      for (const [ex, ey, sx, side] of [[43, -76, 0.74, -1], [3, -74, 1.0, 1]]) {
        at(ex, ey, 0, () => {
          sc(sx, 1);
          if (open) {
            // Sharp grimacing > / < wince creases (zero mustache look)
            const inward = side * 9;
            L(-9 * side, -8, inward, 0, ink, 4.2);
            L(-9 * side, 8, inward, 0, ink, 4.2);
            L(-8 * side, -7, inward - side * 1.5, 0, lilac, 1.3);
            L(-9 * side, -12, inward * 0.7, -5, abyss, 2.2);
            return;
          }
          // Sharp angular downward-slanted almond/diamond socket
          const sock = side === 1
            ? Q(-15, -10, [-3, -10, 13, -1], [10, 8, -2, 10], [-14, 5, -15, -10])
            : Q(14, -10, [3, -10, -13, -1], [-10, 8, 2, 10], [14, 5, 14, -10]);
          cel(sock, ink, () => {
            flat(E(side * 1, 1.5, 12.2, hot ? 6.6 : 9.4), hot ? '#d93829' : '#c9442b');
            flat(E(side * 1.4, 2.0, 10.2, hot ? 4.8 : 7.6), hot ? '#ff7c2e' : amber);
            flat(E(side * 1.6, 4.2, 7.6, 3.4), gold);
            flat(E(side * 2.2, 1.2, 2.8, hot ? 5.2 : 7.8), ink);
            flat(E(-side * 3.8, -2.6, 2.6, 1.9), snow);
            flat(E(side * 4.8, 3.6, 1.2), '#fff7bf');
          }, ink);
          // Heavy angry V-slanted overhanging brow ridge plunging low toward the inner bridge
          const brow = side === 1
            ? Q(-18, -11, [-4, -16, 15, -3], [16, 2, 11, 2], [-3, -5, -17, -7], [-18, -11])
            : Q(18, -11, [4, -16, -15, -3], [-16, 2, -11, 2], [3, -5, 17, -7], [18, -11]);
          cel(brow, plum, () => {
            L(-14 * side, -11, 11 * side, -3, orchid, 2.8);
            L(-12 * side, -12.5, 7 * side, -5.5, lilac, 1.2);
          }, ink);
        });
      }

      // Layer 5a: dark recessed abyssal maw collar & compact sharp hooked dark-ivory beak
      cel(Q(-6, -56, [18, -60, 38, -54], [35, -42, 18, -39], [-2, -41, -6, -56]), ink, () => {
        flat(Q(2, -54, [18, -57, 32, -52], [29, -45, 16, -44], [4, -46, 2, -54]), '#3b1536');
        // Sharp compact hooked upper beak
        cel(Q(11, -55, [22, -56, 30, -47], [29, -40, 24, -39], [22, -45, 16, -46], [9, -50, 11, -55]), '#9c7154', () => {
          flat(Q(13, -53.5, [21, -54.5, 27, -46.5], [22, -45.5, 13, -53.5]), '#d9b589');
          flat(Q(15, -52.5, [20, -53.2, 24, -48.5], [19, -48.5, 15, -52.5]), '#fff5d6');
        }, ink);
        // Smaller tucked lower beak barb
        cel(Q(14, -44, [21, -42.5, 25, -45], [23, -39.5, 17, -40], [14, -42, 14, -44]), '#7a5240', () => {
          flat(E(19.5, -42, 2.8, 1.3), '#d9b589');
        }, ink);
      }, ink);
    });

    // Layer 5b: 4 lush grounded foreground cubic S-curve tentacles (strictly inside x [-84..84], y [-110..-4])
    const rise = hot ? -22 : open ? 4 : 0;
    tentacle(-30, -56, -56, -24 + b, -62, -16 + rise * 0.4, -81, -46 + rise * 0.8, 16.5, 2.5, 6, false, -1);
    tentacle(-14, -48, -32, -26 - b * 0.6, -44, -14, -32, -26, 12.0, 2.3, 4, false, -1);
    tentacle(24, -46, 40, -24 + b * 0.6, 48, -14, 38, -26, 11.5, 2.3, 4, false, 1);
    tentacle(34, -54, 60, -22 - b, 68, -16 + rise * 0.5, 82, -52 + rise, 16.0, 2.5, 6, false, 1);
  },
  glowfin(f, pose) { // Glowfin: a lantern fish that leaps for whatever its own light attracts
    const ink = '#1d2f58', deep = '#1f5a94', mid = '#2b93b8', lit = '#4fdcc8', pale = '#c6fff0', snow = '#ffffff', bellyDeep = '#d9ac86', belly = '#ffe9bf', finDeep = '#b23c44', fin = '#ff7a44', finLit = '#ffbe58', lemon = '#fff0a0';
    const brace = pose === 'brace', hurt = pose === 'hurt', flick = [0,1,0,-1][f], lag = [1,0,-1,0][f], b = [0,-1.2,0,1][f];
    const rayFin = (pts, rays) => cel(pts, finDeep, () => { flat(pts, fin); for (const [a,bb,c,d] of rays) { L(a,bb,c,d,finLit,1.6); L(a+.6,bb+1.4,c+.6,d+1.8,finDeep,.8); } }, ink);
    at(0,b-1.6,hurt ? .12 : brace ? -.2 : flick*.02,() => {
      at(-11,-13,.22*flick+(hurt ? .3 : 0),() => rayFin(Q(2,-3,[-5,-6,-9,-12],[-14,-12.6,-16,-10.6],[-13,-8,-13.6,-6],[-11,-3.6,-10.4,.6],[-12,4,-11.6,6.4],[-13,8,-15,10.6],[-9,11.6,-6.4,8.4],[-3,4,2,3]),[[-2,-2,-13,-10],[-2,0,-9,-3],[-2,2,-12,8],[-2,1,-9,3]])); // tail
      at(-2,-22,flick*.06,() => rayFin(Q(-9,5,[-10.6,-1,-14,-5.4],[-10,-6.6,-8,-6],[-7,-8.4,-4.6,-8.6],[-2.4,-7.6,-1.4,-6.4],[1,-7,3,-5.4],[5,-1,7,4],[0,7,-9,5]),[[-7,3,-12,-4],[-3,3,-6,-7],[1,3,-1.4,-5],[4,3,2.4,-4]])); // dorsal
      at(5,-5,.5+lag*.16,() => rayFin(Q(-2,-2,[-5,2,-5,6],[-1,6.6,2.6,3],[4,0,3,-2]),[[0,-1,-3.6,4.4],[1,-1,0,4]]));
      cel(Q(-15,-13,[-12,-23.6,2,-24.6],[16,-25,18.4,-13.6],[19,-9.6,17,-7.6],[12,-1.6,2,-1.8],[-11,-2,-15,-13]), deep, () => {
        flat(Q(-15,-13.4,[-11,-23,2,-24],[14,-24,16,-14],[2,-9,-15,-13.4]), mid); flat(Q(-13,-15,[-9,-22.6,2,-23.6],[10,-23.6,12,-19.6],[0,-19,-5,-15],[-9,-13,-13,-15]), lit); C(-9,-17.4,-5,-21.4,2,-22,snow,1.7);
        flat(Q(-14,-10,[-2,-6,4,-9.6],[10,-11,19,-9],[16,-1,2,-1],[-11,-1,-14,-10]), bellyDeep); flat(Q(-11,-8,[-2,-5,4,-8.6],[10,-9.4,15,-8],[10,-3.6,2,-3.8],[-7,-4,-11,-8]), belly);
        for (const [x,y] of [[-9,-13],[-5,-12],[-1,-12.6],[-7,-16],[-3,-15.8]]) C(x-1.8,y-1.6,x+1.4,y,x-1.4,y+1.8,deep,1);
        for (const [x,y,r] of [[-10.4,-10.4,1.2],[-6,-9,1.3],[-1.4,-9,1.2]]) { flat(E(x,y,r+.7),deep); flat(E(x,y,r),brace ? snow : lemon); } // photophores
        C(17,-16,18.4,-10,14,-5,'#8fd4e8',1.1);
      }, ink);
      at(-2,-10,-.4*flick+(hurt ? -.7 : brace ? .5 : .1),() => cel(Q(2,-2.6,[-4,-6,-10.6,-4.6],[-9.6,-2,-11,-.6],[-8.6,.6,-8.6,2.8],[-3,4.4,2,2]), mid, () => { flat(Q(1,-2.2,[-4,-5,-10,-4],[-5,-1,1,0]), lit); for (const y of [-3,-.6,1.6]) L(-1,y*.4,-8.6,y,deep,.9); C(-1,-2.8,-4,-4,-7.6,-3.8,pale,1); }, ink));
      // Jaw: an underbite with three proud teeth
      cel(Q(10,-8.4,[14.6,-6,18.6,-8.8],[21.4,-9.6,21,-6.6],[19.6,-2.4,14,-2.6],[9.6,-3.4,10,-8.4]), bellyDeep, () => flat(Q(10.4,-8,[14.6,-5.6,18.6,-8],[20.6,-8.6,20,-6.6],[16,-4,11,-5]), belly), ink);
      for (const [x,y] of [[13,-7],[16,-7.4],[19,-8.4]]) cel(P([x-1.2,y+.6,x,y-3.2,x+1.2,y+.4]), snow, undefined, ink);
      // One great eye, lit by its own lamp
      cel(E(9.4,-14.6,6,6.3), bellyDeep, () => flat(E(9,-15,5.4,5.7),'#fffbe6'), ink);
      if (hurt || pose === 'blink') at(9.8,-14.4,0,() => { sc(2.1); squint(0,0,pose,1,ink); });
      else { flat(E(10.2,-14.4,3.9,4.5),'#1b4f94'); flat(E(10.4,-12.6,3.2,2.5),'#52cdf0'); flat(E(10.6,-14.4,1.9,2.7),ink); flat(E(8.8,-16.4,1.5,1.6),snow); flat(E(12,-12,.8),snow); if (brace) L(3.6,-20.6,15,-17.4,ink,2.4); else C(4,-19.4,9,-22,14.4,-19,deep,1.4); }
      blush(3,-8.4); blush(3.6,-8.2);
      // Lure
      const tx = brace ? 22 : 19+lag*.7, ty = (brace ? -35 : hurt ? -26 : -32)+flick*1.2, rod = [3,-23, 4,ty-5, 13,ty-8, tx,ty-3];
      cel(ribbon(rod,1.7,1), mid, () => flat(ribbon(rod,1.7,1,-1,0), lit), ink);
      const r = brace ? 5.2 : 3.9; if (brace) for (let i = 0; i < 8; i++) at(tx,ty+1,i*.785+f*.2,() => L(0,-7,0,-9,lemon,1.3));
      cel(E(tx,ty+1,r), finDeep, () => { flat(E(tx-.4,ty+.6,r*.9),fin); flat(E(tx-.2,ty+1,r*.68),finLit); flat(E(tx,ty+1.2,r*.42),snow); flat(E(tx-r*.4,ty-r*.2,r*.22),snow); }, ink);
      cel(Q(tx-2,ty-2,[tx-1.6,ty-4.6,tx,ty-4.6],[tx+1.8,ty-4.4,tx+2,ty-2],[tx,ty-1.2,tx-2,ty-2]), deep, () => L(tx-1,ty-3,tx,ty-3.6,lit,.9), ink);
    });
  },
  kelpling(f, pose) { // Kelpling: a holdfast sprite that passes for weed until you step over it
    const ink = '#14403f', deep = '#136a5c', mid = '#1fa07a', lit = '#5fe0a0', pale = '#c6ffb4', face = '#dcffc0', faceDeep = '#93dd9a', snow = '#ffffff', podDeep = '#b8485a', pod = '#ff8a64', podLit = '#ffd98a';
    const root = pose === 'root', brace = pose === 'brace', hurt = pose === 'hurt', step = [0,1,0,-1][f], lag = [1,0,-1,0][f], b = brace ? 1.4 : -Math.abs(step)*.9;
    const blade = (x, y, a, k, far) => at(x,y,a+lag*.08*(far ? -1 : 1),() => { // ruffled kelp blade with a pale midrib
      sc(k);
      cel(Q(-1.4,1,[-6,-3,-4.6,-7],[-7.6,-10,-5,-14],[-5.6,-18,-1,-24],[1.4,-21,4.6,-19],[3,-16,5.4,-12],[3,-9,4.8,-5],[2.6,-2,1.4,1]), far ? deep : mid, () => {
        if (!far) flat(Q(-1,0,[-5,-3,-4,-7],[-6.4,-10,-4.4,-14],[-4,-18,-1,-23],[-1,-12,0,0]), lit); else flat(Q(-1,0,[-4,-5,-3.4,-10],[-4,-17,-1,-22],[-1,-10,0,0]), mid);
        C(0,0,-1.4,-11,1,-20,far ? mid : pale,1.1); for (const y of [-6,-11,-15.6]) { L(-.6,y,-4,y-2,far ? ink : deep,.8); L(-.4,y,3.4,y-2.4,far ? ink : deep,.8); }
      }, ink);
    });
    const bladder = (x, y, r = 3.4) => cel(E(x,y,r,r*1.15), podDeep, () => { flat(E(x-.4,y-.5,r*.86,r),pod); flat(E(x-.6,y-.6,r*.55,r*.66),podLit); flat(E(x-r*.4,y-r*.5,r*.24),snow); }, '#6b2c48');
    if (root) { // lying in wait: only weed and two float pods
      blade(-1,0,-.14,1.1,true); blade(4,0,.5,.92,true); blade(-5,0,-.78,.86,false); blade(5,0,.96,.7,false); blade(0,0,.12,1.02,false);
      cel(Q(-10,-1,[-7,-5,-1,-4],[6,-5.4,10.4,-1],[8,1,0,.8],[-8,1,-10,-1]), deep, () => C(-7,-1.6,0,-3.6,7,-1.8,mid,1.6), ink); bladder(-6,-9.6); bladder(6.4,-6.8,3); return;
    }
    const foot = (x, ph, far) => at(x+ph*step*1.8,-Math.max(0,ph*step)*1.8,0,() => cel(Q(-4.6,-3,[-3.6,-6.4,.4,-6],[5,-6,6.6,-2],[7,0,5,0],[-4,0],[-6.4,-.4,-4.6,-3]), far ? deep : mid, () => { if (!far) { flat(E(-.8,-4,2.6,1.4),lit); for (const t of [1,3.6]) L(t,-2,t+.4,0,ink,.9); } }, ink));
    foot(brace ? 9 : 7,-1,true);
    at(0,b,hurt ? -.12 : 0,() => {
      blade(5,-25,.5+(brace ? .5 : 0),.86,true); blade(-1,-27,-.04-(brace ? .5 : 0),.7,true); blade(11.6,-12,(brace ? .7 : hurt ? 2 : 1.34)-step*.1,.6,true);
      cel(Q(-12.6,-10,[-15,-20,-8.6,-26],[-3,-31.6,4,-30.4],[13,-28.6,14.4,-17],[15.4,-7.6,10,-4.6],[2,-1.4,-6,-3.4],[-11.4,-5,-12.6,-10]), deep, () => {
        flat(Q(-12.6,-11,[-14.4,-20,-8.6,-25.6],[-3,-31,4,-30],[11,-27,11.6,-17],[6,-6,-4,-5.6],[-11,-6.4,-12.6,-11]), mid); flat(Q(-12,-14,[-12.6,-21,-7,-25.4],[-2,-30,3,-28.8],[0,-25,-5,-20],[-8,-14,-12,-14]), lit); C(-10,-17,-9.4,-22,-4,-26,snow,1.6);
        C(-11,-8,-6,-12,-7,-19,deep,1.2); C(-7,-5,-3.4,-8,-4.4,-12,deep,1);
        // Pale face
        flat(Q(-4,-13,[-4,-22.4,4.6,-22.6],[13.6,-22.6,13.4,-13],[13,-5.4,5,-5.4],[-4,-5.4,-4,-13]), faceDeep); flat(Q(-3.4,-13.6,[-3.4,-21.8,4.4,-22],[12,-22,11.8,-13.4],[10.4,-7,4,-7],[-3.4,-7,-3.4,-13.6]), face);
        for (const x of [-1,3.6,8.2]) { flat(E(x,-25.4+Math.abs(x-3.6)*.22,1.5),deep); flat(E(x,-25.4+Math.abs(x-3.6)*.22,1),podLit); }
      }, ink);
      gaze(1,-14.6,1.02,'#1a7a66','#68efb0',pose,-1,ink); gaze(8.6,-14.6,.94,'#1a7a66','#68efb0',pose,1,ink);
      blush(-2.8,-10.4); blush(9.6,-10.4);
      if (hurt) C(3.2,-8.6,4.8,-10.4,6.4,-8.6,ink,1.1); else if (brace) { flat(Q(2.6,-10.2,[4.8,-9.2,7,-10.2],[6.6,-7,4.8,-7],[3,-7,2.6,-10.2]),ink); flat(E(4.8,-7.6,1.1,.6),pod); } else C(3.2,-10.2,4.8,-8.4,6.4,-10.2,ink,1.1);
      // Near arm, fringe and float pods
      blade(-11,-12,(brace ? -.6 : hurt ? -2 : -1.28)+step*.1,.66,false);
      blade(-5,-25.6,-.74-(brace ? .4 : 0),.72,false);
      bladder(-7.4,-27.4); bladder(-1.6,-30.4,3.1);
    });
    foot(brace ? -8.4 : -5.4,1,false);
  },
  dunecrab(f, pose) { // Dune Crab: a hermit with a house on its back and one claw too many sizes up
    const ink = '#452036', deep = '#a82c45', mid = '#e6503f', lit = '#ff8a5a', sun = '#ffc48a', creamDeep = '#d9a87c', cream = '#ffefc4', snow = '#fffdf0', shellInk = '#1c3a5a', shellDeep = '#1f6180', shell = '#36a3a6', shellLit = '#86e0c4', foam = '#f2ffe8';
    const soft = pose === 'exposed', brace = pose === 'brace', hurt = pose === 'hurt' || soft, step = [0,1,0,-1][f], lag = [-1,0,1,0][f], b = soft ? 2 : brace ? 1 : (f & 1)*-.8;
    const leg = (x, dir, ph, far) => { // a jointed pick of a leg
      const u = soft ? 0 : ph*step, kx = x+dir*(soft ? 5 : 3.6), ky = soft ? -3 : -9.4-Math.max(0,u)*1.4, fx = x+dir*(soft ? 9 : 6.4)+u*1.8, fy = soft ? -1 : -Math.max(0,u)*1.8;
      cel(U(ribbon([x,-8+b, x+dir,-9+b, kx-dir,ky, kx,ky],2,1.8),Q(kx-1.8,ky-1.2,[kx+dir*3,ky-1,fx,fy],[kx-dir*.4,ky+3,kx-1.6,ky+1.6])), far ? deep : mid, () => { if (!far) C(x,-9+b,kx-dir,ky-1.4,kx+dir,ky-.4,lit,1.1); }, ink);
    };
    for (const [x,d,p] of [[-8,-1,1],[5,1,1]]) leg(x,d,p,true);
    at(0,b,0,() => {
      // Shell: a whelk coil, banded and worn pale along the ridge
      at(-5,-12,soft ? -.22 : lag*.015,() => {
        cel(Q(-14,5,[-19,-4,-14,-11],[-9,-20,2,-18.6],[13,-17,15,-4],[15,3,11,6.4],[-2,9,-14,5]), shellDeep, () => {
          flat(Q(-14,4,[-18,-4,-13.4,-11],[-8.6,-19,2,-18],[10,-16.6,11,-5],[8,2,-2,3.4],[-9,4.6,-14,4]), shell);
          flat(Q(-13,-2,[-14,-11,-7,-15],[0,-19,5,-15.4],[-2,-13,-5,-6],[-8,0,-13,-2]), shellLit); C(-11,-5,-10.4,-11,-5,-14.4,foam,1.6);
          for (const [w,c] of [[3.4,shellDeep],[1.8,foam]]) { C(11,3,12,-9,3,-12,c,w); C(3,-12,-7,-13,-7.4,-5,c,w); C(-7.4,-5,-7,1,-1,.6,c,w); C(-1,.6,4,0,3,-4.4,c,w); C(3,-4.4,1.4,-7.4,-2,-5.4,c,w); }
          C(-14,5.4,-2,8.4,10.6,5.4,creamDeep,2.2); C(13,-9,14.6,-2,11,4,'#5a7fc0',1.2);
        }, shellInk);
        for (const [x,y,r] of [[-10.6,-12.6,2.4],[-7,-16,2.9],[-13,-8.4,1.8]]) { cel(Q(x-r,y+r*.8,[x-r*.8,y-r,x,y-r],[x+r*.8,y-r,x+r,y+r*.8],[x,y+r*1.2,x-r,y+r*.8]), cream, () => flat(E(x-r*.4,y-r*.1,r*.5),snow), ink); flat(E(x,y-r*.6,r*.5,r*.3),ink); }
      });
      // Body plate and pale belly
      cel(Q(-8,-8,[-6,-14,4,-14],[15,-14,15.6,-8],[14,-2,4,-2],[-7,-2,-8,-8]), deep, () => { flat(Q(-8,-8.6,[-6,-13.6,4,-13.6],[13,-13.6,13,-8.6],[2,-6,-8,-8.6]), mid); flat(Q(-5,-10,[-3,-13,3,-13],[7,-12.6,5,-11],[0,-10,-5,-10]), lit); flat(Q(-6,-5.4,[4,-8.6,14.6,-5.6],[12,-2,4,-2],[-5,-2,-6,-5.4]), cream); C(-3,-3.6,4,-2.2,11,-3.8,creamDeep,1.2); }, ink);
      // Eyes on stalks droop when the shell is knocked loose
      for (const [x,s] of [[8,1],[-.4,-1]]) {
        const tx = x+(soft ? s*3 : lag*.4), ty = soft ? -16.4 : brace ? -21 : -23.4+lag*s*.5;
        for (const [w,c] of [[4.4,ink],[2.4,mid],[1,lit]]) C(x-s*.6,-11.6,x-s,(ty-11)*.5,tx,ty+2,c,w);
        cel(E(tx,ty,4.3,4.7), creamDeep, () => flat(E(tx-.4,ty-.5,3.8,4.1),cream), ink); gaze(tx+.3,ty,.84,'#a4462c','#ffb14a',soft ? 'hurt' : pose,s,ink);
        if (soft || pose === 'blink') C(tx-4,ty-1.8,tx,ty-5.4,tx+4,ty-1.8,lit,1.6);
      }
      if (hurt) C(2.4,-7,4,-8.8,5.6,-7,ink,1.2); else { C(1.4,-8.2,4,-6,6.6,-8.2,ink,1.2); for (const x of [2.8,5.2]) flat(P([x-.8,-7.8,x+.8,-7.8,x,-6]),snow); }
      blush(-2,-8.2); blush(9,-8.2);
      // Small claw
      at(-5,-6,soft ? -.7 : brace ? .5 : lag*.12,() => { cel(Q(1,-2,[-5,-4,-7.6,-.6],[-9.6,2,-6,3],[-3,2,1,2]), mid, () => flat(Q(0,-1.6,[-5,-3.4,-7,-.4],[-3,0,0,0]), lit), ink); L(-9,1,-5.6,.6,ink,1); });
    });
    for (const [x,d,p] of [[-13,-1,-1],[-4,-1,1],[10,1,-1]]) leg(x,d,p,false);
    // The great claw
    at(soft ? 11 : brace ? 15 : 14,-8+b-(soft ? 3 : brace ? 5 : 0),soft ? .95 : brace ? -.12 : hurt ? .34 : .06+lag*.05,() => {
      cel(ribbon([-4,1, 0,3, 3,2, 4,-2],3.2,3), deep, () => C(-3,0,1,2,3.4,-1.6,mid,1.8), ink);
      const gap = brace ? .3 : soft ? .05 : .12;
      at(9.6,-9,gap,() => cel(Q(-2.6,4,[4,-1,3,-12],[9,-7,7.4,1],[5.4,7,-1,7],[-3,6,-2.6,4]), deep, () => { flat(Q(-1,4,[4.4,0,4,-9],[7,-4,5,2]), mid); for (const [x,y] of [[2.6,-5],[2.6,-1.6],[1,1.4]]) flat(E(x,y,1.1),cream); }, ink)); // thumb
      cel(Q(0,-1,[-5.6,-9,0,-17],[2,-21.4,7.4,-22.6],[6.4,-18,9,-14],[8.4,-11,9,-8],[14,-5,12,1],[8,6.4,3,3.6],[1,2,0,-1]), mid, () => {
        flat(Q(8,-3,[13,-4,11.6,1],[8,6,3,3.6],[7,1,8,-3]), deep); flat(Q(.4,-3,[-4,-10,1,-16.6],[3,-20.6,6.6,-21.6],[4,-15,5,-9],[4,-5,.4,-3]), lit); C(.6,-7,-.8,-12,2.6,-16.6,sun,1.8); C(1.2,-8,.6,-11,1.8,-13,snow,1);
        for (const [x,y] of [[7,-17.4],[7.8,-13.4],[7.6,-9.8]]) flat(E(x,y,1.2),cream); for (const [x,y,r] of [[5,-1.4,1.2],[8,1,.9],[3.4,-5,.8]]) flat(E(x,y,r),deep);
      }, ink);
    });
    if (soft) for (let i = 0; i < 3; i++) { const a = f*1.57+i*2.1; glint(8+Math.cos(a)*10,-26+Math.sin(a)*2.4,1.9,'#ffe9a8'); }
  },
  gullet(f, pose) { // Gullet: a pelican with a pouch bigger than its plans
    const ink = '#2b2c52', deep = '#3a4a80', mid = '#4587b4', lit = '#7cc7de', shade = '#a9c6dc', white = '#fff8e4', snow = '#ffffff', goldDeep = '#b9652e', gold = '#f6ad3c', goldLit = '#ffe08a', pouchDeep = '#d2543a', pouch = '#ff8a4c', pouchLit = '#ffb987';
    const brace = pose === 'brace', hurt = pose === 'hurt', b = [0,-1.4,0,1.2][f], lag = [1,0,-1,0][f];
    const sweep = brace ? -1.05 : hurt ? .5 : [-.66,-.16,.46,.02][f];
    const wing = far => at(far ? 3 : -4,far ? -17 : -16,0,() => {
      sc(far ? -.9 : -1,far ? .9 : 1);
      at(0,0,sweep-(far ? .42 : 0),() => {
        const c = far ? ['#272a54','#34437a','#3f6c9c'] : [deep,mid,lit];
        for (let i = 4; i >= 0; i--) at(3+i*.6,1,.74-i*.2,() => cel(Q(0,-2.2,[9,-4.6,16+i*1.5,-1.4],[12,2.4,5,2.4],[1,2.4,0,1.6]), i > 2 ? ink : c[0], () => { flat(Q(0,-2,[9,-4,15+i*1.4,-1.4],[8,0,0,0]), i > 2 ? c[0] : c[1]); L(3,-.6,11+i,-1.2,c[2],.8); }, ink));
        cel(Q(-2,2,[-3,-5.4,4,-6],[11,-6.4,15,-2.6],[12.6,-.4,11,-.4],[10,2.6,7,2],[5,5,1.6,4.6],[-2,4.6,-2,2]), c[1], () => { flat(Q(-2,1,[-2.6,-5,4,-5.6],[10,-6,13.6,-2.8],[6,-2,-2,1]), c[2]); if (!far) { C(0,-3.2,4,-4.8,9,-4,snow,1.3); for (const [x,y] of [[2,1.4],[6.4,0]]) C(x-1.8,y-1.2,x,y+1.3,x+2,y-1.4,deep,1); } }, ink);
      });
    });
    at(0,b-1.4,hurt ? .1 : brace ? .18 : 0,() => {
      wing(true);
      cel(Q(-9,-9,[-16,-11,-22,-15+lag],[-21,-11,-23,-8.6+lag],[-20,-8,-21.4,-4+lag],[-14,-4,-8,-5]), deep, () => { flat(Q(-9,-8.6,[-15,-10,-21,-14+lag],[-17,-8,-8,-6]), mid); L(-12,-7,-20,-8+lag,ink,.9); }, ink); // tail
      for (const [x,far] of [[2,true],[-3,false]]) at(x,-3,(brace ? .7 : .25)+lag*.08,() => { L(0,-1,-1,3,ink,2.8); L(0,-1,-1,3,far ? goldDeep : gold,1.3); cel(Q(-1.6,2.2,[-4.6,3,-5.4,5.4],[-2.4,5.8,.6,5],[1,3,-.2,2]), far ? goldDeep : gold, undefined, ink); });
      cel(Q(-12,-9,[-13,-17,-3,-19],[9,-20,12,-12],[12.6,-4,4,-2.6],[-9,-1.8,-12,-9]), shade, () => { flat(Q(-12,-10,[-12.4,-17,-3,-18.6],[8,-19.4,10,-12],[8,-6,0,-5.4],[-9,-5.4,-12,-10]), white); flat(Q(-10,-12,[-8,-17,-2,-17.4],[0,-13,-6,-11]), snow); for (const [x,y] of [[-5,-5.6],[0,-5],[4.6,-6]]) C(x-1.8,y-1.2,x,y+1.4,x+1.8,y-1.2,'#86a9cc',1); }, ink);
      wing(false);
      // Neck and head
      at(7,-18,brace ? .16 : hurt ? .3 : lag*.03,() => {
        cel(Q(-6,9,[-8,3,-7,-3],[-9,-4,-10.6,-8],[-7.4,-7.6,-6.6,-9.4],[-7.6,-11,-7.4,-13.4],[-3.4,-12,0,-11.6],[8.6,-11,8.6,-3],[8.4,4,4,8]), shade, () => {
          flat(Q(-5.4,9,[-7.4,3,-6.4,-3],[-5,-10,0,-11],[7,-10.4,6.6,-3],[4,4,0,8]), white);
          flat(Q(-11,-8,[-6,-14,0,-12.6],[8,-12,9.6,-5],[3,-9.4,-2,-6.4],[-6,-5,-11,-8]), deep); C(-5,-9,-1,-11,4,-9.6,mid,1.5);
        }, ink);
        flat(E(-1.4,8.6,4.2,2.8),white);
        // The pouch sags, swells and swings; a supper tail still shows
        const full = brace ? 4 : hurt ? -1 : lag*.5+1;
        if (!brace && !hurt) at(12.6,-2.6,.5+lag*.1,() => cel(Q(-1.4,2,[-1,-2,-3.6,-5.4],[-1,-5,.4,-3.6],[2,-5.4,4.4,-4.8],[2,-2,1.6,2]), lit, () => L(0,1,.2,-3,mid,.9), ink));
        cel(Q(1.6,1.6,[2,8+full,8.6,9+full],[15,8+full,17.6,2.4],[9,.4,1.6,1.6]), pouchDeep, () => { flat(Q(2,1.6,[2.6,7+full,8,7.6+full],[12.6,7+full,14,2]), pouch); flat(Q(3,2,[3.4,5+full*.6,7,5.6+full*.6],[8,4,8.6,2]), pouchLit); for (const x of [6,10,13.4]) C(x,2.4,x+.6,5,x-.6,7+full*.8,'#e06a40',.8); }, ink);
        cel(Q(.8,-1.4,[4,-4.6,9,-3.4],[16,-2.4,20.6,.4],[22,2.4,20.4,5.8],[18.6,3.2,15.6,3],[8,3.4,1,2.6],[-.4,.6,.8,-1.4]), goldDeep, () => { flat(Q(1,-1.2,[4,-4,9,-3],[16,-2,20.4,.8],[19,2,16,1.4],[8,1.4,1,1.2]), gold); C(3,-1.4,8,-2.8,15,-1,goldLit,1.4); flat(E(6.4,-.8,1,.6),goldDeep); }, ink);
        gaze(1.6,-4.4,.96,'#2f5f9c','#7fd8f0',pose,-1,ink); if (!hurt && !brace) L(-1.6,-8.6,4,-7.4,ink,1.4);
        blush(-2.6,-.4);
      });
    });
    if (brace) for (const y of [-27,-20,-12]) L(-22-f%2*2,y,-15,y+1.6,'#d8f2ff',1.1); // wind off the stoop
  },
  matriarch(f, pose) { // Bramble Matriarch (Whisperwood Lv 20 Alpha): a root-gowned dryad queen crowned in briar roses
    const ink = '#2f1a2e', deep = '#4b2836', bark = '#7b413f', lit = '#b06440', sun = '#eba258';
    const moss = '#18383a', pine = '#1d5a47', green = '#2f8a4c', lime = '#62bf4a', dew = '#c9ea55';
    const up = pose === 'tele', open = pose === 'open', sway = [0,1,0,-1][f], lag = [-1,0,1,0][f];
    const amber = open ? '#b3552f' : up ? '#ffd24a' : '#ff9a2e', core = open ? '#ee9a4c' : up ? '#fffbd0' : '#ffe27a';
    // Root gown: braided roots plant their toes on the ground and never take part in the slump.
    const root = (x, ex, r, far, toe = 1) => {
      const p = [x,-38, x*1.5,-20, ex*.62,-.5, ex,-2.5-toe];
      cel(ribbon(p,r,1.5), far ? deep : bark, () => {
        if (far) return flat(ribbon(p,r,1.5,-.2,.5),'#613440');
        flat(ribbon(p,r,1.5,ex < 0 ? -.75 : -.9,ex < 0 ? .5 : .1),lit);
        flat(ribbon(p,r,1.5,ex < 0 ? .05 : -.75,ex < 0 ? .4 : -.4),sun);
      },ink);
    };
    cel(Q(-12,-40,[-15,-16,-27,-3],[0,-.5,27,-3],[15,-16,12,-40]),'#33192c',undefined,ink);
    root(-9,-36,5,true,2); root(10,37,5,true,2); root(-3,-14,5,true); root(5,17,5,true);
    root(-8,-27,5.6,false,1); root(8,28,5.4,false,1); root(2,-2,5.6,false,-.5);
    // A thorned vine binds the braid, with a few buds caught in it
    for (const [c,w] of [[moss,4.4],[green,2.6],[lime,1]]) { C(-13,-25,1,-14,16,-24,c,w); C(-19,-11,-9,-19,3,-18,c,w); }
    rose(-17,-13,-.4,.42,open); rose(13,-22,.5,.5,open);
    for (const [x,y,a,k] of [[-21,-12,-1.5,.6],[17,-21,.3,.62],[-12,-25,-1.4,.6],[3,-18,2.2,.55]]) frond(x,y,a+lag*.06,k,lime);

    at(0, open ? 5 : -Math.abs(sway)*.7, open ? .1 : sway*.018, () => {
      const whip = s => {
        const tip = lag*2.2*s;
        const p = up ? [s*13,-53, s*46,-42, s*14,-74, s*37,-86+tip] : open ? [s*13,-52, s*36,-48, s*20,-18, s*35,-16] : [s*13,-54, s*43,-60, s*13,-22, s*38,-33+tip];
        const far = s > 0;
        for (const [t,side] of [[.24,-1],[.42,1],[.58,-1],[.74,1],[.88,-1]]) {
          const [x,y] = along(p,t), [u,v] = along(p,t+.03), n = Math.hypot(u-x,v-y), r = 4.8-3.3*t, nx = -(v-y)/n*side, ny = (u-x)/n*side;
          cel(P([x-(u-x)/n*2.4+nx*r*.6,y-(v-y)/n*2.4+ny*r*.6, x+nx*(r+4.2)+(u-x)/n*1.6,y+ny*(r+4.2)+(v-y)/n*1.6, x+(u-x)/n*2.4+nx*r*.6,y+(v-y)/n*2.4+ny*r*.6]),far ? '#d8a04c' : '#ffe596',undefined,ink);
        }
        cel(ribbon(p,4.8,1.5),far ? '#174a41' : pine,() => {
          flat(ribbon(p,4.8,1.5,s < 0 ? -.35 : -.9,s < 0 ? .95 : .35),far ? '#256b48' : green);
          flat(ribbon(p,4.8,1.5,s < 0 ? .25 : -.75,s < 0 ? .75 : -.3),far ? green : lime);
        },moss);
        const [tx,ty] = along(p,1);
        rose(tx,ty,s*.5+lag*.08,.5,open);
        for (const [x,y,a,k,c] of [[11,-55,.5,.9,green],[13,-52,1.1,.95,lime],[10,-58,-.1,.85,'#9bd84a']]) frond(s*x,y,s > 0 ? a : -a-1.45,k,far ? green : c);
      };
      whip(1);
      // Foliage hair behind the mask, falling down her back
      const hair = U(E(-18,-58,11,14),E(-22,-70,11,11),E(-12,-81,13,10),E(4,-84,14,9),E(17,-77,11,10),E(22,-65,8,10),E(-21,-46,8,9),E(0,-70,20,14));
      cel(hair,pine,() => {
        for (const [x,y,rx,ry] of [[-24,-73,10,8],[-14,-85,12,7],[3,-88,12,6],[16,-81,9,6],[-21,-60,9,7],[-22,-48,6,5],[21,-69,6,5]]) flat(E(x,y,rx,ry),green);
        for (const [x,y,rx,ry] of [[-26,-76,7,4.5],[-15,-88,9,3.6],[2,-90.5,8,2.8],[-23,-63,5.5,3.6],[-24,-50,3.6,2.6]]) flat(E(x,y,rx,ry),lime);
        for (const [x,y,a] of [[-27,-66,-2.4],[-18,-71,-2.2],[-28,-77,-1.9],[-20,-83,-1.5],[-17,-58,-2.5],[-24,-52,-2.6],[-9,-88,-1.1],[21,-74,.6],[23,-65,1.1],[17,-82,.2]]) { // leaves picked out of the mass
          const [u,v] = [Math.sin(a),-Math.cos(a)];
          flat(Q(x,y,[x+u*4-v*3,y+v*4+u*3,x+u*8,y+v*8],[x+u*3+v*3.6,y+v*3-u*3.6,x,y]),x < 0 ? dew : lime); L(x,y,x+u*6,y+v*6,green,.8);
        }
      },moss);
      for (const [x,y,a,k] of [[-25,-71,-1.9,.8],[-27,-61,-2.3,.8],[-24,-52,-2.5,.8],[-21,-43,-2.7,.86],[-15,-39,-3.1,.7],[-22,-80,-1.2,.8],[22,-72,.9,.72],[23,-62,1.4,.72]]) frond(x,y,a+lag*.07,k,x < 0 ? lime : green,x < 0 ? '#2f8a4c' : pine);

      // Bark bodice around the heartwood hollow
      cel(Q(-11,-37,[-10,-46,-16,-54],[-10,-62,3,-60],[16,-61,17,-53],[11,-45,13,-37],[1,-32,-11,-37]),deep,() => {
        flat(Q(-11,-37,[-9,-46,-15,-55],[-4,-62,9,-59],[9,-46,8,-36]),bark);
        flat(Q(-10,-40,[-9,-47,-14,-54],[-9,-59,-3,-58],[-7,-46,-6,-37]),lit);
        C(-12,-54,-7,-47,-8,-38,sun,1.5); C(13,-53,9,-46,10,-38,'#9a4b4c',1.4);
        C(-3,-57,-3,-53,-6,-50,deep,1.1);
      },ink);
      cel(Q(2,-57,[-7,-52,-5,-44],[-2,-37,3,-38],[10,-40,9,-47],[9,-53,2,-57]),lit,() => {
        flat(Q(2,-55,[-5,-50,-3,-44],[0,-38,4,-40],[8,-43,7,-48],[7,-52,2,-55]),'#7b2c2c');
        flat(Q(2,-53,[-3,-49,-1.6,-44],[1,-40,4,-42],[6.5,-45,5.6,-48],[5,-51,2,-53]),amber);
        flat(E(2.4,-46,2.5,up ? 4.6 : 3.4),core);
        if (open) { L(-1,-51,3,-46,ink,1.2); L(3,-46,1,-41,ink,1.2); L(3,-46,6,-48,ink,1); }
        else C(-2.6,-48,-1,-51,1.6,-52.4,'#fff6d0',1);
      },ink);
      for (let i = 0; i < 5; i++) frond(-12+i*6.4,-56+Math.abs(i-2)*-1.1,2.75-i*.2,.66,i%2 ? lime : '#9bd84a');
      whip(-1);

      // Mask: living bark with a carved, lit hollow
      at(5,-66+(open ? 3 : 0),open ? .16 : lag*.025,() => {
        for (const s of [-1,1]) cel(Q(s*9,-9,[s*12,-18,s*8,-25],[s*15,-23,s*14,-17],[s*21,-19,s*22,-24],[s*22,-13,s*14,-7]),s < 0 ? bark : deep,() => {
          if (s < 0) { C(-12,-9,-14,-17,-10,-23,sun,1.4); C(-15,-13,-19,-15,-21,-21,lit,1.4); } else C(12,-9,14,-17,10,-23,bark,1.4);
        },ink);
        cel(Q(-14,-8,[-6,-14,5,-13],[15,-12,16,-4],[17,5,11,10],[6,16,1,16],[-9,13,-13,6],[-17,-1,-14,-8]),bark,() => {
          flat(Q(-14,-8,[-6,-14,5,-13],[12,-12,12,-4],[12,6,2,14],[-10,12,-14,5],[-17,-1,-14,-8]),lit);
          flat(Q(-14,-7,[-6,-13,3,-12],[-8,-8,-10,0],[-12,6,-7,11],[-15,4,-14,-7]),sun);
          C(-3,15,1,12,6,14,bark,1.1); C(13,-3,15,3,11,8,'#c97248',1.2);
        },ink);
        flat(Q(-9.5,-1,[-7,-7,2,-3],[10,-8,14,-2],[14,6,8,9],[2,12,-4,9],[-11,6,-9.5,-1]),'#2a1428');
        flat(Q(-8,2,[-7,9,2,10],[10,9,12,2],[10,7,2,8],[-5,7,-8,2]),'#4b1f34');
        for (const [x,s] of [[-3.6,1],[8,-1]]) {
          if (open) { L(x-s*2.6,-.6,x+s*1.8,1.6,'#ffc062',1.5); L(x-s*2.6,3.6,x+s*1.8,1.6,'#ffc062',1.5); continue; }
          flat(Q(x-s*4,-2.4,[x+s*1,-1.8,x+s*3.6,1],[x+s*2.6,5,x-s*.6,4.6],[x-s*4.6,3,x-s*4,-2.4]),up ? '#ffe45c' : '#ff8f26');
          flat(Q(x-s*3,.6,[x,1.4,x+s*2.6,1.4],[x+s*1.8,4.4,x-s*.6,4],[x-s*3.4,3,x-s*3,.6]),up ? '#fffbd0' : '#ffd95e');
          if (!up) flat(E(x+.3,1.4,1,2),ink);
          flat(E(x-1.5,.2,1),'#fffef1');
        }
        // Heavy carved brows meet in a V
        cel(Q(-12,-6,[-5,-7,2,-1],[-1,0,-4,-2],[-8,-4,-12,-6]),sun,undefined,ink);
        cel(Q(15,-6,[9,-7,3,-1],[6,0,9,-2],[12,-4,15,-6]),lit,undefined,ink);
        if (up) flat(P([-5,5.6,-2,7,.4,6,2.4,7.4,4.8,6,7,7,10,5.4,8,10.4,6,9.4,4.4,12,2.4,10.2,.4,12,-1.4,9.4,-3.6,10.2]),'#ffd75a');
        else if (open) C(-1,9,2,6.4,5.6,8.6,'#ffc062',1.3);
        else flat(P([-4.4,6.4,-2,7.8,0,7,2.2,8.4,4.6,7,6.6,7.8,9.4,6,7.4,9.2,5.4,8.6,3.8,10.4,2,9,.2,10.4,-1.6,8.8,-3.2,9]),'#ffa53a');
        // Briar-rose crown
        const drop = open ? 1.5 : 0;
        for (const [x,y,a,k] of [[-16,-10,-2.2,.78],[-10,-15,-1.1,.7],[10,-15,.4,.7],[17,-9,1.2,.7]]) frond(x,y+drop,a+lag*.05,k,x < 0 ? dew : lime);
        rose(14,-11+drop,.5,.72,open); rose(-12,-12+drop,-.4,.86,open); rose(1,-16+drop,lag*.06,1.12,open);
        if (!open) glint(-4,-21,2.8);
      });
    });
  },
  broodmother(f, pose) { // Gloom Broodmother (Glowcave/Moonfall Lv 30 Alpha): a velvet moth-queen who carries the lantern she was born from
    const ink = '#21123d', deep = '#33206a', plum = '#5a3aa6', violet = '#8c62d8', lilac = '#c4a1f7', cream = '#f6eaff';
    const rust = '#8b4a33', brass = '#d9933a', gold = '#ffd56b', snow = '#fffef4';
    const up = pose === 'tele', open = pose === 'open', beat = [0,1,0,-1][f], lag = [-1,0,1,0][f];
    const [glassDeep, glass, lamp] = up ? ['#b8542c','#ffb23a','#ffeb8a'] : open ? ['#152d4c','#27597a','#4d93a6'] : ['#14466e','#1fa4cc','#7ff4ff'];
    const turn = open ? -.55 : up ? .2+beat*.05 : beat*.1, reach = open ? .84 : up ? 1 : 1-.05*Math.abs(beat);
    // One pair of wings. They are painted on her left; the far pair is the same wing mirrored in shadow.
    const wing = far => {
      const [edge, body, lit, vein] = far ? ['#241650','#40297e','#5a3aa6','#7c57c4'] : [deep,plum,violet,lilac];
      at(far ? 9 : -3,-45,0,() => {
        sc(far ? -.72 : .92,far ? .84 : .92);
        at(0,3,turn*.5 + (open ? .1 : 0),() => {
          sc(reach,1);
          cel(Q(1,-2,[-14,-7,-31,0],[-40,5,-35,15],[-39,21,-36,32],[-30,27,-27,20],[-22,25,-16,21],[-5,17,1,6]),edge,() => {
            flat(Q(0,-1,[-14,-5,-29,2],[-35,7,-30,14],[-22,20,-15,17],[-5,13,0,-1]),body);
            flat(Q(0,-1,[-14,-4,-25,3],[-20,9,-9,7],[0,-1]),lit);
            for (const [x,y] of [[-32,8],[-28,15],[-13,14]]) C(0,2,x*.5,y*.3,x,y,vein,1);
            flat(E(-24,10,4.6,4),ink); flat(E(-24,10,3.3,2.8),glass); flat(E(-25,9.2,1.5,1.1),snow);
            L(-35,29,-31,19,vein,1.4);
          },ink);
        });
        at(0,0,turn,() => {
          sc(reach,1);
          cel(Q(0,2,[-6,-24,-36,-35],[-46,-38,-46,-30],[-41,-25,-46,-17],[-39,-15,-41,-6],[-33,-6,-32,3],[-25,0,-20,7],[-8,9,0,2]),edge,() => {
            flat(Q(-1,0,[-8,-22,-35,-31],[-41,-32,-40,-27],[-35,-23,-39,-16],[-33,-13,-34,-6],[-28,-5,-26,0],[-12,6,-1,0]),body);
            flat(Q(-1,-3,[-9,-23,-35,-31],[-39,-30,-36,-26],[-26,-20,-19,-10],[-10,-3,-1,-3]),lit);
            for (const [x,y] of [[-38,-26],[-37,-13],[-30,-3],[-18,2]]) C(0,0,x*.45,y*.75-3,x,y,vein,1);
            for (const [x,y] of [[-43,-27],[-42.4,-12],[-35.6,-1.6],[-23,3.6]]) flat(E(x,y,1.5),far ? lilac : cream); // pollen moons along the hem
            // A crescent moon looks out of each eyespot
            flat(E(-27,-16,8.2,7.6),ink); flat(E(-27,-16,7,6.4),far ? '#7c57c4' : lilac); flat(E(-27,-16,5.8,5.2),glassDeep); flat(E(-27,-16,4.7,4.2),glass);
            flat(SUB(E(-27,-16,4,3.6),E(-25.2,-17,3.3,3)),far ? lamp : snow);
            if (!far) flat(E(-30,-20,1.4,1),snow);
          },ink);
          cel(Q(1,1,[-5,-25,-35,-35],[-44,-38,-46,-32],[-36,-34,-22,-24],[-8,-13,-3,3]),far ? '#5a3aa6' : violet,() => C(-1,-3,-8,-25,-42,-34,far ? violet : cream,1.5),ink);
        });
      });
    };
    at(open ? -1 : 0, open ? 3 : up ? -1+beat*1.4 : -2+beat*2.2, open ? .06 : up ? -.04 : 0, () => {
      wing(true);
      // Lantern abdomen: blown glass held by a brass cage
      at(-1,-34,(open ? -.12 : .2)+lag*.05,() => {
        cel(Q(-7,2,[-17,6,-15,17],[-13,28,0,30],[13,28,15,17],[17,6,7,2]),glassDeep,() => {
          flat(Q(-7,2,[-16,6,-14,17],[-12,26,-1,27],[9,26,11,15],[12,6,6,2]),glass);
          flat(Q(-5,4,[-11,8,-10,17],[-8,24,-1,24],[6,23,7,15],[7,7,4,4]),lamp);
          flat(E(-1,16,up ? 5.6 : open ? 2 : 4.2,up ? 8 : open ? 3 : 6),up || !open ? snow : '#9fe0d8');
          C(14,11,14,22,6,28,up ? '#ffe9a0' : '#5fd3e6',1.2);
        },ink);
        for (const [x,c] of [[-13,rust],[0,brass],[13,rust]]) { C(x*.35,2,x*1.16,16,x*.3,29,ink,2.8); C(x*.35,2,x*1.16,16,x*.3,29,c,1.4); }
        C(-14,11,0,16,14,11,ink,2.8); C(-14,11,0,16,14,11,brass,1.4); C(-12,11.2,-6,13.4,-2,13.4,gold,.9);
        C(-10,20,-9,11,-5,7,snow,1.7); flat(E(-9.4,22.6,1.1),snow);
        if (open) for (const l of [[3,6,6,13],[6,13,2,18],[2,18,5,24],[6,13,11,15]]) L(...l,ink,1.2);
        cel(Q(-9,3,[-8,-4,0,-5],[8,-4,9,3],[0,6,-9,3]),rust,() => { flat(Q(-8,2,[-7,-3,0,-4],[5,-3,5,2],[0,4,-8,2]),brass); C(-6,0,-4,-2.6,1,-3,gold,1.2); },ink);
        cel(Q(-5,28,[0,25.6,5,28],[3,32,0,34],[-3,32,-5,28]),brass,() => flat(E(-1.2,29,1.6,1.1),gold),ink);
        if (up) { glint(-6,10,4.4); glint(7,21,3); }
      });
      wing(false);
      // Thorax and small folded hands
      cel(Q(-9,-42,[-12,-52,2,-54],[14,-53,13,-42],[11,-33,2,-32],[-7,-33,-9,-42]),deep,() => { flat(Q(-8,-42,[-10,-51,2,-52],[9,-50,7,-41],[3,-35,-3,-35]),plum); flat(E(-3,-44,4,4.6),violet); },ink);
      for (const [x,y,u,v] of open ? [[7,-36,15,-27],[2,-35,7,-24]] : up ? [[8,-39,21,-46],[6,-36,19,-37]] : [[8,-38,15,-33],[4,-35,11,-30]]) {
        C(x,y,x+7,y+4,u,v,ink,4.2); C(x,y,x+7,y+4,u,v,violet,2.2); flat(E(u,v,1.7),cream);
      }
      // Ruff: two tiers of plush tufts fanned below the chin
      const ruff = (n,r,c,shade) => {
        const turn = i => -2.05+i*4.1/n, at0 = (a,k) => [5+Math.sin(a)*k*1.06,-50+Math.cos(a)*k*.92], tufts = [];
        for (let i = 0; i < n; i++) tufts.push([...at0(turn(i+.15),r*1.02),...at0(turn(i+.62),r*(i%2 ? 1.12 : 1.22))],[...at0(turn(i+.8),r*.92),...at0(turn(i+1),r*.8)]);
        cel(Q(...at0(turn(0),r*.8),...tufts,[5,-60]),c,() => { for (let i = 0; i < n; i++) { const [x,y] = at0(turn(i+.2),r*.5), [u,v] = at0(turn(i+.62),r*1.1); C(x,y,(x+u)/2,(y+v)/2,u,v,shade,1.2); } },ink);
      };
      ruff(7,14.5,lilac,violet); ruff(5,10.5,cream,'#d3b9f8');
      at(7,-59,(open ? .24 : up ? -.1 : 0)+lag*.03,() => {
        // Feathered antennae
        for (const s of [1,-1]) at(s*4+1,-8,0,() => {
          const p = open ? [0,0, s*6,-8, s*17,-8, s*20,2+lag] : [0,0, s*2,-9, s*9,-16, s*20,-12+lag*1.2];
          const far = s > 0;
          for (let i = 2; i < 11; i++) { const [x,y] = along(p,i/11), [u,v] = along(p,i/11+.02), n = Math.hypot(u-x,v-y), h = Math.sin(i/11*3)*5.4; for (const q of [-1,1]) { const X = x+(u-x)/n*3-(v-y)/n*q*h, Y = y+(v-y)/n*3+(u-x)/n*q*h; L(x,y,X,Y,ink,2.6); } }
          for (let i = 2; i < 11; i++) { const [x,y] = along(p,i/11), [u,v] = along(p,i/11+.02), n = Math.hypot(u-x,v-y), h = Math.sin(i/11*3)*5; for (const q of [-1,1]) L(x,y,x+(u-x)/n*3-(v-y)/n*q*h,y+(v-y)/n*3+(u-x)/n*q*h,far ? brass : gold,1.1); }
          flat(ribbon(p,1.5,.8),far ? rust : brass);
        });
        // Plush head
        cel(Q(-12,-1,[-13,-11,-1,-12],[12,-13,14,-2],[15,0,17.5,3],[14,4.4,15.4,8],[10,7.6,7,10.4],[4,12,1,10.4],[-4,10.6,-9,12],[-10.4,8.8,-16,8.6],[-12.6,4.8,-16.4,2],[-12.4,1,-12,-1]),violet,() => {
          flat(Q(-11,-2,[-12,-10,-1,-11],[9,-11,10,-5],[0,-3,-5,4],[-11,5,-11,-2]),lilac);
          flat(Q(-9,-4,[-9,-9,-1,-9.6],[-3,-6,-6,-1],[-9,0,-9,-4]),cream);
          flat(Q(-4,5,[2,1,10,4],[10,9,4,11],[-2,10,-4,5]),cream);
          flat(E(-8,5.4,2.4,1.3),'#e77fc0'); flat(E(12.6,5,1.8,1.2),'#e77fc0');
        },ink);
        // Jewel eyes under a fierce brow
        for (const [x,r,s] of [[-2.6,4.8,1],[9,4,-1]]) {
          if (open) { for (const d of [-3,3]) L(x-s*3,d,x+s*2.6,0,ink,1.7); continue; }
          flat(E(x,0,r,5.8),ink); flat(E(x+.2,.7,r*.78,4.5),up ? '#e8662c' : '#2a49b8'); flat(E(x+.3,1.9,r*.68,3.1),up ? '#ffb23a' : '#2fa6e0'); flat(E(x+.3,3.1,r*.5,1.6),up ? '#fff2a0' : '#9ffaff');
          flat(E(x+.5,.2,r*.28,2.5),ink); flat(E(x-r*.34,-2,1.5),snow); flat(E(x+r*.4,2,.7),snow);
          flat(P([x-s*6,-7.4,x+s*5.4,-2.4,x+s*4.6,-5.4,x-s*4,-9]),ink);
        }
        if (open) C(2.6,8,4.4,6.2,6.4,7.8,ink,1.2);
        else { C(2,6.6,4.4,8.6,7,6.4,ink,1.2); flat(P([2.8,7.2,4.2,7.9,3.2,10]),snow); flat(P([5,7.9,6.4,7.2,6.2,9.8]),snow); }
        // Moon diadem
        cel(Q(-8,-9,[2,-13,12,-8.6],[12,-6.6,2,-10,-7,-6.4]),brass,() => C(-6,-8.6,2,-11.4,9,-8.8,gold,1),ink);
        cel(SUB(E(2.4,-14.4,4.8),E(2.4,-16.8,3.7,3.5)),gold,() => flat(E(0,-12,1.6,2),snow),'#6b3a2c');
        cel(E(2.4,-14.4,1.9),glassDeep,() => { flat(E(2.2,-14.6,1.4),lamp); flat(E(1.8,-15,.6),snow); },ink);
      });
      if (!open) for (const [x,y,r] of [[-36,-25+lag*2,1.6],[34,-21-lag*2,1.4],[-20,-12+beat*2,1.2]]) glint(x,y,r,up ? '#fff2a0' : '#b9f7ff');
    });
  },
  ironback(f, pose) { // Ironback Alpha (Ember Thicket/Stormridge Lv 40 Alpha): a furnace-hearted war boar under three dorsal plates that peel off
    const ink = '#2c1726', hideDeep = '#472633', hide = '#74403f', lit = '#a4614a', sun = '#d8905a', mane = '#2f1d33';
    const iron = '#3c4a6c', steel = '#65809f', shine = '#a9cbe0', snow = '#fffef4', rust = '#8b4a33', brass = '#d9933a', gold = '#ffd56b';
    const ember = '#c4342b', hot = '#ff7a2c', fire = '#ffc04a', white = '#fff6b8', tuskDeep = '#c9975a', tusk = '#fff0c0';
    const plates = pose === 'plate2' ? 2 : pose === 'plate1' ? 1 : pose === 'open' || pose === 'plate0' ? 0 : 3;
    const tele = pose === 'tele', bare = plates === 0, step = [0,1,0,-1][f], lag = [-1,0,1,0][f];
    // Legs stay on the ground; only the body above them leans.
    const leg = (x, ph, far, hind) => {
      const dx = tele ? (hind ? -3 : far ? 5 : 1) : ph*step*2.6, up = tele ? (hind || far ? 0 : 5+step) : Math.max(0,ph*step)*1.6;
      at(x+dx,-up,tele && !hind && !far ? -.2 : 0,() => {
        if (hind) cel(Q(-9,-30,[-15,-18,-8,-12],[-9,-8,-7,-3],[6,-3],[5,-9,8,-13],[14,-24,7,-31],[2,-38,-5,-36],[-10,-35,-9,-30]),far ? hideDeep : hide,() => {
          if (!far) { flat(Q(-9,-30,[-13,-18,-6,-12],[1,-13,3,-30],[0,-36,-5,-35],[-9,-34,-9,-30]),lit); C(-9,-26,-11,-18,-6,-13,sun,1.6); }
        },ink);
        else cel(Q(-7,-30,[-10,-16,-6,-3],[6,-3],[6,-12,9,-27],[7,-36,0,-35],[-7,-35,-7,-30]),far ? hideDeep : hide,() => {
          if (!far) { flat(Q(-7,-30,[-9,-16,-5,-6],[1,-6],[0,-16,3,-28],[2,-34,-1,-34],[-6,-34,-7,-30]),lit); C(-6,-24,-7,-15,-4,-9,sun,1.5); }
        },ink);
        // An iron-shod hoof under shaggy fetlock fur
        cel(Q(-6,-5,[-8,-2,-8,0],[8,0],[9,-3,6,-5],[0,-3,-6,-5]),far ? '#2c3552' : iron,() => { if (!far) { flat(Q(-6,-4,[-7,-2,-7,-1],[1,-1],[0,-3,-6,-4]),steel); L(-5,-3.4,-2,-3,shine,1); } L(2,-4,2,0,ink,1); },ink);
        cel(Q(-8,-8,[-7,-14,0,-13],[8,-13,8,-8],[9,-5,9.6,-2.6],[7,-3.4,5.6,-5],[4.6,-3,3.4,-1.6],[1.6,-3,.6,-5],[-1.4,-3,-3,-1.6],[-4.4,-3,-5,-5],[-7,-3.4,-9.6,-2.6],[-8,-5,-8,-8]),far ? mane : '#55303f',() => {
          if (!far) { flat(Q(-7,-8,[-6,-13,0,-12],[2,-9,-1,-6],[-5,-7,-7,-8]),'#7b4a52'); C(-5,-9,-5,-7,-6.6,-4.6,lit,1.1); C(0,-10,0,-7,-1.6,-4.6,lit,1.1); }
        },ink);
      });
    };
    leg(-19,-1,true,true); leg(19,1,true,false);

    const body = fn => at(-1, tele ? 6 : 4-Math.abs(step)*.8, tele ? .07 : step*.012, fn);
    body(() => {
      // Rope tail with a singed tuft
      const tail = [-30,-40, -40,-41, -31,-54, -37,-57+lag];
      cel(ribbon(tail,2.6,1.3),hide,undefined,ink);
      at(-37,-57+lag,-.35+lag*.1,() => cel(Q(-3,2,[-6,-5,-1,-12],[0,-8,3,-10],[5,-3,3,2],[0,4,-3,2]),bare ? hot : mane,() => { if (bare) flat(Q(-1,1,[-2,-4,0,-8],[3,-3,1,1]),fire); },ink));

      // Barrel body: high shoulder, tucked waist
      cel(Q(-34,-38,[-37,-54,-20,-60],[-2,-68,16,-62],[33,-58,33,-40],[32,-22,16,-19],[4,-15,-8,-19],[-32,-18,-34,-38]),hideDeep,() => {
        flat(Q(-34,-40,[-35,-54,-20,-60],[0,-68,16,-61],[28,-52,22,-32],[4,-22,-12,-25],[-30,-24,-34,-40]),hide);
        flat(Q(-33,-44,[-33,-54,-18,-58],[2,-62,10,-54],[2,-42,-14,-40],[-27,-35,-33,-44]),lit);
        C(-24,-20,-2,-15,20,-21,'#94505a',1.8);
        for (const [x,y] of [[-22,-29],[-15,-25],[-4,-23],[5,-25]]) C(x-2.5,y-2,x,y+1.6,x+3,y-1.6,hideDeep,1.3); // coarse hair on the flank
        C(-28,-34,-24,-28,-20,-30,sun,1.2); L(-9,-35,-4,-30,'#e3a487',1.3); L(-6,-36,-2,-32,'#e3a487',1.1); // old scars
        if (plates < 3) { // the furnace under the plates: glowing rock, then white cracks
          const x1 = [20,9,-7][plates];
          flat(Q(-35,-40,[-38,-64,-10,-68],[x1-4,-68,x1,-58],[x1-4,-50,x1-9,-45],[x1-13,-49,x1-17,-43],[-18,-45,-22,-39],[-28,-44,-35,-40]),ember);
          flat(Q(-32,-45,[-34,-61,-12,-64],[x1-6,-64,x1-3,-57],[x1-8,-52,x1-12,-49],[x1-18,-52,x1-21,-46],[-24,-50,-32,-45]),hot);
          flat(Q(-28,-52,[-26,-60,-12,-62],[x1-12,-62,x1-7,-57],[-14,-54,-28,-52]),fire);
          for (const [a,b,c,d,e,g] of [[-28,-41,-24,-47,-27,-54],[-24,-47,-18,-50,-15,-57],[-16,-42,-13,-47,-8,-50],[-8,-50,-7,-55,-2,-60],[-2,-44,2,-50,9,-52],[9,-52,8,-56,13,-60]]) if (Math.max(a,c,e) < x1) { L(a,b,c,d,'#8a2432',2); L(c,d,e,g,'#8a2432',2); }
        }
      },ink);
      const vents = [[-23,-59],[-8,-62],[7,-64]].slice(0,3-plates).concat(tele && plates ? [[-17,-59],[1,-69],[18,-66]].slice(3-plates) : []);
      vents.forEach(([x,y],i) => { // heat licks off every bared section, and between the plates before a charge
        const h = 8+[0,3,1,2][(f+i)%4];
        cel(Q(x-5,y+2,[x-7,y-h*.5,x-2+lag,y-h],[x-1,y-h*.55,x+2,y-h*.7],[x+7,y-2,x+4,y+2],[x,y+4,x-5,y+2]),hot,() => flat(Q(x-3,y+2,[x-3,y-h*.3,x-1+lag,y-h*.6],[x+4,y-1,x+2,y+2]),white),ember);
      });

      // Dorsal plates, painted back to front so each lip rides over the next
      const plate = (x, y, a, k) => at(x,y,a,() => {
        sc(k);
        cel(Q(-13,13,[-18,-2,-10,-12],[-2,-19,9,-14],[16,-9,14,3],[13,12,9,19],[1,15,-13,13]),iron,() => {
          flat(Q(-13,10,[-16,-3,-9,-11],[-2,-17,8,-13],[12,-7,10,4],[0,10,-13,10]),steel);
          flat(Q(-12,0,[-13,-7,-7,-11],[0,-15,6,-12],[2,-6,-12,0]),shine);
          C(-10,-5,-6,-11,2,-12.4,snow,1.5);
          L(-4,-3,2,4,iron,1.3); L(2,4,0,8,iron,1.2); L(-3,-3.6,3,3.2,shine,.8); // a blade's old groove
          // Brass lip
          flat(Q(-14,9,[0,10,10,14],[14,4,14,-2],[17,2,12,20],[0,16,-14,14]),rust);
          flat(Q(-14,10,[0,11,9.6,15],[12,10,13.4,3],[14,9,10.4,17.6],[0,13.6,-14,12.6]),brass);
          C(-12,10.6,0,11.6,9,15,gold,1);
        },ink);
        for (const [u,v] of [[-9,5],[1,7],[9,0]]) { flat(E(u,v,2.2),ink); flat(E(u,v,1.6),brass); flat(E(u-.5,v-.5,.7),snow); }
        // A cast horn on the crest
        cel(Q(-5,-13,[-5,-17,-9,-21],[0,-21,4,-15],[0,-11,-5,-13]),brass,() => flat(Q(-4,-13,[-4,-17,-7,-20],[-1,-18,0,-14]),gold),ink);
      });
      if (plates > 2) plate(-23,-48,-.34,.86);
      if (plates > 1) plate(-8,-54,-.08,.96);
      if (plates > 0) plate(8,-54,.14,1);
      // Shoulder muscle in front of the plates
      cel(Q(9,-44,[18,-50,26,-42],[31,-30,22,-21],[12,-18,8,-27],[5,-36,9,-44]),hide,() => {
        flat(Q(9,-43,[17,-49,23,-42],[20,-30,10,-27],[6,-35,9,-43]),lit); C(10,-40,15,-45,20,-42,sun,1.6); C(12,-24,19,-22,24,-28,hideDeep,1.4);
      },ink);

    });
    leg(-21,1,false,true); leg(15,-1,false,false);
    body(() => { // the head hangs in front of the legs: low, broad, and all tusk
      at(21,-38+(tele ? 1 : 0),(tele ? .2 : bare ? -.07 : 0)+lag*.025,() => {
        // Far ear, far tusk
        cel(Q(1,-11,[4,-21,13,-22],[12,-14,9,-8]),hideDeep,undefined,ink);
        cel(Q(14,5,[24,7,23,-3],[22,-8,19,-11],[27,-8,27,1],[28,11,14,10]),tuskDeep,undefined,ink);
        // Bristled mane breaks over the brow
        cel(Q(-9,15,[-18,13,-20,7],[-16,8,-13,5],[-21,2,-21,-5],[-16,-2,-13,-4],[-20,-10,-18,-17],[-12,-12,-8,-13],[-8,-20,-3,-25],[-2,-17,2,-16],[5,-20,9,-20],[7,-12,9,-8],[0,6,-9,15]),mane,() => {
          for (const [a,b,c,d] of [[-15,-13,-10,-7],[-3,-21,-2,-13],[-18,-2,-11,0],[-17,9,-11,7]]) L(a,b,c,d,'#6a4768',1.6);
          if (tele || bare) for (const [a,b,c,d] of [[-13,-16,-10,-11],[-4,-21,-3,-15],[7,-18,4,-12]]) L(a,b,c,d,hot,1.6);
        },ink);
        // Skull runs into a long, heavy snout
        cel(Q(-11,0,[-12,-12,0,-14],[9,-14,14,-6],[18,-3,23,-3],[25,4,23,11],[14,13,9,14],[4,18,-3,15],[-11,12,-11,0]),hide,() => {
          flat(Q(-11,0,[-11,-11,0,-13],[8,-13,13,-5],[17,-2,23,-2],[23,4,12,5],[2,9,-4,7],[-10,6,-11,0]),lit);
          flat(Q(-8,-4,[-7,-11,1,-11.6],[6,-11,11,-4],[17,0,20,-.4],[10,3,2,-3],[-4,-1,-8,-4]),sun);
          C(-8,8,-3,14,5,13.6,hideDeep,1.6); for (const x of [13,16]) C(x,-3,x+2,-1,x+1.4,1.6,hide,1.2);
        },ink);
        // Snout disc and brass nose ring
        cel(Q(20,-5,[25,-6,27,0],[28.4,7,24.6,11.4],[20.6,12,19.4,6],[18.4,0,20,-5]),'#c77a62',() => {
          flat(Q(20.4,-4,[24,-5,26,0],[26,5,21,6],[19.4,1,20.4,-4]),'#f0a987'); flat(E(22.4,1.6,1.1,2.1),ink); flat(E(25.6,1.8,.8,1.9),ink); C(21,-3.6,23.6,-4.6,25.4,-1.6,'#ffd9bd',1);
        },ink);
        C(22,6,20.4,14,24,13.6,ink,3); C(24,13.6,27,12.6,26,6.6,ink,3); C(22,6,20.4,14,24,13.6,brass,1.5); C(24,13.6,27,12.6,26,6.6,gold,1.5);
        // Near ear, notched
        cel(Q(-8,-8,[-16,-13,-16,-22],[-11,-20,-9,-18],[-8,-19.6,-6,-20],[0,-16,0,-10]),hide,() => flat(Q(-7,-9,[-13,-13,-13,-19],[-5,-17,-3,-10]),'#c4686a'),ink);
        // Near battle tusk, banded in brass
        cel(Q(3,9,[8,12,10,5],[10.6,0,8.4,-5],[15.6,-2,15.4,5],[15,17,5,17],[0,15,3,9]),tuskDeep,() => {
          flat(Q(3,9,[9,13,11.4,5],[12,0,8.4,-5],[14.6,-2,14,5],[12,15,4,15]),tusk); C(7,13.4,12.4,12,12.6,2,snow,1.3);
          flat(Q(3,9,[6,11,8,9.4],[10,14,8,18],[3,17,1,14]),brass); L(5,10.6,5,16,gold,1.2);
        },ink);
        // Eye under an iron brow
        if (bare) { flat(E(4.6,-4.2,4.4,4),ink); flat(E(4.8,-3.9,3.5,3.2),hot); flat(E(5,-3.4,3,2.4),fire); flat(E(5.2,-2.6,2.4,1.4),white); flat(E(5.6,-3.8,.7,1.6),ink); flat(E(3.4,-5,1),snow); }
        else { flat(E(4.6,-4.2,4.4,4),ink); flat(E(4.8,-3.8,3.3,3),ember); flat(E(5,-3.2,2.8,2.1),hot); flat(E(5.2,-2.4,2,1.1),white); flat(E(5.6,-3.8,.95,2.1),ink); flat(E(3.4,-5,1.1),snow); }
        cel(Q(-3,-10.4,[5,-11,12,-3.6],[10,-3.4,9,-4.4],[3,-7.6,-3.4,-7.4]),tele || bare ? mane : '#573043',undefined,ink);
      });
    });
    if (bare) for (const [x,y,r] of [[-30,-70-lag*2,1.8],[-9,-78+lag*2,2.2],[12,-73-step*2,1.6]]) glint(x,y,r,fire);
    if (tele) for (const [x,y,r] of [[6,-2,3],[1,-8+step*2,2],[-2,-3-step,1.5]]) glint(x,y,r,fire); // the pawing hoof strikes sparks
  },
  frostclaw(f, pose) { // Frostclaw Alpha (Glass Pass/Starfall Crags Lv 50 Alpha): the dire wolf whose mane froze into prisms
    const ink = '#231f4a', navy = '#2c3a7c', coat = '#4468b8', lit = '#6fa6ea', pale = '#b4e2fb', frost = '#eafcff', snow = '#fffffa';
    const mint = '#94fff2', indigo = '#474cae', violet = '#8d86ee';
    const tele = pose === 'tele', leap = pose === 'charge', step = [0,1,0,-1][f], lag = [-1,0,1,0][f];
    // Each leg: upper mass, hock or wrist, then a broad paw with ice claws
    const leg = (x, ph, far, hind) => {
      const dx = leap ? (hind ? -15 : 13) : tele ? (hind ? -4 : 6) : ph*step*4, up = leap ? (hind ? 7 : 11) : Math.max(0,ph*step)*3;
      const top = leap ? -32 : tele ? -24 : -29, fx = x+dx, fy = -up, kx = hind ? x-7+dx*.45 : x+2+dx*.6, ky = hind ? -13-up*.7 : -14-up*.8;
      const [a,b,c] = far ? [navy,'#35499a','#5f7fc8'] : [coat,lit,frost];
      cel(Q(x-(hind ? 10 : 6),top,[kx-(hind ? 8 : 6),ky-7,kx-4,ky],[fx-5,fy-6,fx-4,fy-2],[fx+4,fy-2],[fx+3,fy-7,kx+4.6,ky+1],[x+(hind ? 14 : 9),top+10,x+(hind ? 10 : 7),top-1],[x+(hind ? 5 : 3),top-(hind ? 11 : 8),x-(hind ? 4 : 2),top-(hind ? 10 : 7)],[x-(hind ? 11 : 7),top-7,x-(hind ? 10 : 6),top]),a,() => {
        flat(Q(x-(hind ? 10 : 6),top,[kx-(hind ? 8 : 6),ky-7,kx-4,ky],[fx-5,fy-6,fx-4,fy-2],[fx-1,fy-2],[kx,ky,x+(hind ? 4 : 2),top],[x+(hind ? 3 : 2),top-9,x-(hind ? 4 : 2),top-(hind ? 9 : 6)],[x-(hind ? 10 : 6),top-6,x-(hind ? 10 : 6),top]),b);
        flat(Q(kx-5,ky+4,[kx,ky+1,kx+6,ky+5],[fx+6,fy],[fx-7,fy]),far ? '#5f7fc8' : pale);
        if (!far) C(x-(hind ? 7 : 4),top+3,kx-(hind ? 5 : 4),ky-6,kx-2,ky,pale,1.3);
      },ink);
      at(fx,fy,leap ? (hind ? .5 : -.35) : 0,() => {
        for (const u of [0,3.6,7]) cel(P([u,-3,u+3.4,-2,u+3.6,0,u+.6,0]),far ? '#7cc9ee' : mint,undefined,ink);
        cel(Q(-6,0,[-7,-6,-1,-7],[7,-7,8,-1],[7,0,5,0]),far ? '#5f7fc8' : pale,() => { if (!far) flat(Q(-5,-2,[-5,-6,0,-6],[5,-6,6,-3]),frost); C(2,-4,3,-2,2.6,0,ink,.9); C(5.2,-4,6,-2,5.6,0,ink,.9); },ink);
      });
    };
    if (leap) for (const [y,x,l] of [[-10,-45,20],[-20,-47,17],[-60,-40,16],[-67,-30,13]]) { L(x,y,x+l,y,mint,1.6); L(x+3,y+1.6,x+l-2,y+1.6,violet,1); }
    leg(-15,-1,true,true); leg(18,1,true,false);

    at(leap ? 2 : 0, tele ? 4 : leap ? -5 : -Math.abs(step)*.8, tele ? .09 : leap ? -.1 : step*.012, () => {
      // Plume tail: three overlapping tongues of fur
      at(-25,-36,(leap ? .16 : tele ? .34 : .06)+lag*.07,() => {
        cel(Q(4,6,[-10,8,-16,0],[-20,2,-22,0],[-19,-5,-19,-9],[-23,-9,-25,-13],[-19,-17,-17,-23],[-20,-25,-20,-30],[-10,-28,-7,-18],[-3,-14,3,-6]),coat,() => {
          flat(Q(3,3,[-8,4,-14,-3],[-17,-12,-12,-20],[-8,-18,2,-5]),lit);
          flat(Q(-18,2,[-14,-6,-15,-12],[-13,-18,-19,-32],[-30,-20,-26,0]),frost);
          flat(Q(-21,-12,[-17,-13,-15,-17],[-16,-25,-20,-31],[-24,-22,-24,-12]),snow);
          C(-10,-1,-13,-9,-9,-17,pale,1.5); C(0,3,-6,2,-9,-4,navy,1.2);
        },ink);
      });
      // Haunch to chest, tucked at the waist
      cel(Q(-29,-32,[-30,-46,-16,-46],[0,-45,10,-52],[26,-54,30,-40],[31,-25,19,-20],[10,-18,4,-24],[-6,-27,-14,-22],[-27,-18,-29,-32]),coat,() => {
        flat(Q(-28,-34,[-28,-45,-16,-45],[0,-44,10,-51],[20,-50,18,-40],[2,-34,-8,-35],[-22,-29,-28,-34]),lit);
        flat(Q(-25,-39,[-22,-44.5,-14,-44],[-6,-43,-2,-41],[-14,-39,-25,-39]),pale);
        C(-10,-24,0,-27,9,-21,navy,2.2); C(-16,-35,-9,-31,-11,-25,navy,1.4);
        for (const [x,y] of [[-5,-33],[1,-31],[-2,-38]]) C(x-2,y-2,x,y+2,x+3,y-1,coat,1.3);
      },ink);
      // Prism mane rises from nape to loin; the biggest stand over the shoulder
      for (const [x,y,a,k] of [[-19,-43,-.75,.66],[-10,-43,-.6,.85],[0,-45,-.45,1.08],[9,-49,-.28,1.28]]) prism(x,y,a-(tele ? .04 : leap ? .22 : 0)+lag*.012,k*(tele ? 1.06 : 1));
      // Ruff: shaggy chest fur in two tiers
      cel(Q(6,-50,[16,-58,28,-50],[36,-42,33,-32],[34,-28,32,-23],[28,-25,26,-22],[25,-17,20,-14],[18,-19,15,-20],[12,-17,8,-18],[8,-24,6,-27],[2,-27,0,-30],[5,-34,3,-38],[0,-41,-1,-44],[4,-45,6,-50]),pale,() => {
        flat(Q(8,-48,[20,-54,28,-46],[33,-38,30,-30],[28,-28,26,-26],[22,-22,20,-19],[17,-24,13,-25],[12,-30,8,-33],[10,-40,8,-48]),frost);
        for (const [x,y,u,v] of [[10,-40,12,-31],[17,-37,18,-27],[25,-36,24,-27],[6,-33,8,-27]]) C(x,y,x+3,(y+v)/2,u,v,violet,1.2);
      },ink);

      at(23,-50+(tele ? 3 : 0),(tele ? .2 : leap ? .08 : 0)+lag*.022,() => {
        // Ears
        cel(Q(1,-8,[4,-20,13,-25],[14,-15,10,-7]),navy,() => flat(Q(4,-9,[7,-17,11,-21],[11,-14,9,-8]),indigo),ink);
        // Cheek tufts and skull
        cel(Q(-12,0,[-14,-12,-2,-14],[8,-15,12,-8],[14,-3,10,6],[4,12,0,15],[-1,10,-4,10],[-8,13,-13,13],[-11,8,-12,6],[-16,7,-20,5],[-15,2,-12,0]),lit,() => {
          flat(Q(-21,5,[-12,4,-9,2],[-4,8,10,4],[8,16,-1,17],[-18,17,-21,5]),frost);
          flat(P([-8,-14,1,-1,8,-14]),coat); flat(P([-3,-15,1.4,-5,5,-15]),mint);
          C(-11,-3,-11,-10,-4,-12,pale,1.6); C(-15,6,-9,7,-7,4,violet,1.1);
        },ink);
        // Near ear with a frost-bitten notch
        cel(Q(-12,-5,[-15,-16,-11,-27],[-7,-24,-6,-21],[-4,-21,-3,-19],[0,-14,0,-9]),lit,() => { flat(Q(-9,-7,[-11,-16,-9,-22],[-4,-17,-3,-9]),indigo); C(-11,-8,-13,-16,-10.6,-24,frost,1.4); },ink);
        // Muzzle; the jaw drops for the howl and the bite
        const gape = tele ? 8 : leap ? 5 : 2.6;
        cel(Q(2,6,[9,10,17,6],[18,8+gape*.5,14,8+gape],[6,11+gape,1,10]),frost,() => { flat(Q(4,6,[10,9,16,6],[15,6+gape,12,7+gape],[6,8+gape,4,6]),'#3a1f52'); if (gape > 4) flat(E(9.6,6.6+gape,4.4,2),'#ff7f9d'); C(2,10,7,10.6+gape,14,8+gape,violet,1.1); },ink);
        for (const [x,y] of [[12.6,7+gape],[8.4,8+gape]]) flat(P([x-1.2,y+.6,x+1.2,y+.4,x+.2,y-3]),snow);
        cel(Q(1,-3,[9,-7,15,-3],[20,-2,20.6,1],[20,6,14,7],[7,9.6,0,7],[-3,2,1,-3]),frost,() => {
          flat(Q(1,-4,[9,-8,15,-3.6],[18,-2,18,0],[9,-2,3,2]),pale); C(2,5.4,9,8,17,5,violet,1.1);
          for (const x of [7,10.4]) C(x,-3,x+1.4,-1.6,x+3,-2.6,violet,1.2); // snarl creases
        },ink);
        flat(Q(16,-3.4,[20,-4,21.6,-.8],[20,2,17.6,.6],[15.6,-1.4,16,-3.4]),ink); flat(E(18.4,-2.2,1.1,.6),violet);
        for (const [x,y,h] of [[15.6,5,5.6],[11,6.4,3.6],[7.4,7,2.8]]) cel(P([x-1.5,y,x+1.5,y-.4,x+.3,y+h]),snow,undefined,ink);
        // Glacier eye beneath a hard brow
        flat(Q(-5.4,-4.6,[1,-4,5.4,.6],[3,4.4,-1.4,3.4],[-5.4,2,-5.4,-4.6]),ink);
        flat(Q(-4.2,-2.8,[.4,-2.4,3.8,.8],[2,3.2,-1,2.4],[-4,1.4,-4.2,-2.8]),tele ? mint : '#ffb52e');
        flat(Q(-3.4,.2,[0,1,3.6,.8],[2,3,-1,2.2],[-3.4,1.6,-3.4,.2]),tele ? snow : '#fff2a0');
        if (!tele) flat(E(.5,-.3,.9,1.9),ink);
        flat(E(-1.7,-1.1,1),snow);
        cel(Q(-8,-8,[-1,-8.4,6,-1.4],[4,-1,2.6,-1.8],[-3,-5.4,-8,-5.4]),navy,undefined,ink);
        for (const [x,y] of [[-9,3],[-11.6,.4]]) flat(E(x,y,.9),mint); // frost freckles
        prism(-1,-11,.06,.58);
        if (tele) { // gathered breath
          cel(Q(11,12,[15,7,18,9],[22.6,8,22,12],[23,15,19.6,16],[18,19.6,15,17.4],[11,17,11,12]),pale,() => { flat(Q(12,12.6,[15,9,19.6,10.6],[20.6,13,17,14.6],[13,16,12,12.6]),frost); C(13,15.4,16.6,17.6,19.6,14.4,mint,1.2); },'#4a6fc0');
          prism(21,17.4+step*.6,2.2,.3); prism(14,19.6-step*.6,3,.28); glint(15.6,12.4,2.6);
        }
      });
    });
    leg(-18,1,false,true); leg(13,-1,false,false);
    if (!leap) for (const [x,y,r] of [[-35,-22+lag*2,1.5],[-6,-71-lag,1.8]]) glint(x,y,r,'#d6ffff');
    else for (const [x,y,r] of [[-35,-22+lag*2,1.5],[-6,-71-lag,1.8]]) glint(x,y,r,'#d6ffff');
  },
  pylon(f, pose) { // Resonance Pylon (Crystal Golem destructible spire prop): cyan diamond obelisk with floating gold rune ring
    const hurt = pose === 'hurt', bob = [0, -2, -3, -1][f];
    // Dark basalt plinth on ground
    fill(P([-18, 0, -14, -14, 14, -14, 18, 0]), '#2b3452', { hi: 1, sh: 2 });
    fill(R(-14, -16, 28, 4, 1), '#5c729c', { sh: 1 });
    // Floating faceted crystal obelisk
    at(0, bob, hurt ? 0.08 : 0, () => {
      fill(P([0, -72, 14, -44, 10, -20, 0, -14, -10, -20, -14, -44]), hurt ? '#ff9876' : '#40b4e8', { ol: '#1d365a', sh: 2, in: () => {
        fill(P([0, -72, -14, -44, -10, -20, 0, -14]), hurt ? '#ffd6b4' : '#8ef0ff', off);
        fill(P([0, -70, -6, -44, 0, -22, 4, -44]), '#f0ffff', off);
        if (hurt) { L(-8, -46, 4, -38, '#281834', 1.8); L(4, -38, -3, -28, '#281834', 1.6); L(4, -38, 10, -34, '#281834', 1.4); }
      } });
      // Orbiting cast-gold resonance collar
      const tilt = hurt ? 0.25 : Math.sin(f * 1.57) * 0.08;
      at(0, -44, tilt, () => {
        fill(SUB(E(0, 0, 20, 6), E(0, 0, 15, 3.5)), hurt ? '#ffaa54' : '#ffd870', { ol: '#3b2434', sh: 0 });
      });
    });
  },
  bulwark(f, pose) { // Bulwark Beetle: a pillbug in tournament plate
    const ink = '#22243f', iron = '#39426e', steel = '#5b7ba8', lit = '#8fb9d6', shine = '#dcf2fa', snow = '#ffffff', goldDeep = '#9c6430', gold = '#e9b04e', goldLit = '#ffe9a8', softDeep = '#b0502f', soft = '#f08a4b', softLit = '#ffc083', dark = '#171831';
    const down = pose === 'exposed', brace = pose === 'brace', hurt = pose === 'hurt' || down, step = [0,1,0,-1][f], lag = [-1,0,1,0][f], b = down ? 1.4 : brace ? 1 : (f & 1)*-.7;
    const leg = (x, ph, far) => { const u = ph*step, fx = x+u*2-.6, fy = -.8-Math.max(0,u)*1.6; for (const [w,c] of far ? [[2.2,'#7c3a3c']] : [[3.8,ink],[2,soft]]) { L(x,-6,x+1,-3.6,c,w); L(x+1,-3.6,fx,fy,c,w*.9); } if (!far) L(fx-.6,fy,fx+1.8,fy,ink,2); };
    for (const [x,ph] of [[-11,1],[-4,-1],[3,1],[9,-1]]) leg(x,ph,true);
    at(0,b,0,() => {
      cel(Q(-19,-6,[-18,-11,-4,-11],[12,-12,14,-6],[8,-2,-3,-2],[-16,-2,-19,-6]), softDeep, () => { flat(Q(-18,-7,[-14,-10,-4,-10],[10,-11,11,-7],[0,-4,-18,-7]), soft); for (const x of [-12,-6,0,6]) L(x,-9,x-1,-3,softDeep,1); }, ink);
      // Back plates lap from tail to shoulder; each has a gilt lip
      const open = down ? 1 : 0;
      [[-15.4,-5.6,8.4,9,-.34],[-9.4,-5.4,10,13,-.18],[-2.4,-5.2,11.4,16.4,-.05]].forEach(([x,y,w,h,a],i) => at(x,y-open*(i+1)*.8,a+open*(i-2.4)*.09,() => {
        cel(Q(-w*.72,1,[-w*.9,-h*.72,-w*.1,-h],[w*.7,-h*1.04,w*.86,-h*.3],[w*.9,0,w*.7,2.6],[0,1.4,-w*.72,1]), iron, () => {
          flat(Q(-w*.7,0,[-w*.86,-h*.7,-w*.1,-h*.96],[w*.5,-h,w*.5,-h*.3],[w*.3,0,-w*.7,0]), steel); flat(Q(-w*.62,-h*.28,[-w*.7,-h*.7,-w*.1,-h*.92],[w*.2,-h*.9,w*.24,-h*.66],[-w*.2,-h*.6,-w*.62,-h*.28]), lit); C(-w*.5,-h*.46,-w*.44,-h*.74,-w*.06,-h*.84,snow,1.3);
          C(w*.4,-h*.98,w*.82,-h*.6,w*.7,2,goldDeep,3); C(w*.44,-h*.98,w*.84,-h*.6,w*.74,2,gold,1.5); C(-w*.8,.6,0,.2,w*.7,1.8,goldDeep,1.6);
        }, ink);
        flat(E(-w*.3,-h*.16,1.6),ink); flat(E(-w*.3,-h*.16,1.1),goldLit);
      }));
    });
    for (const [x,ph] of [[-14,-1],[-7,1],[0,-1],[6,1]]) leg(x,ph,false);
    at(9, -9+b-(brace ? 2.4 : 0), down ? .06 : brace ? .2 : hurt ? -.16 : [0,.05,0,-.05][f], () => {
      // Soft face behind the steel
      cel(Q(-5,0,[-5.6,-8,3,-8.6],[12,-8.6,12.4,0],[12,6.4,4,6.6],[-4.6,6.6,-5,0]), down ? softDeep : dark, () => { if (down) { flat(Q(-5,-.6,[-5,-7.6,3,-8],[10,-8,10,0],[7,4.6,2,4.6],[-4,4.4,-5,-.6]), soft); flat(Q(-3,-2,[-2,-7,3,-7],[5,-4,0,-1]), softLit); } }, ink);
      for (const [x,s] of [[3.4,-1],[9.4,1]]) {
        if (hurt || pose === 'blink') at(x,-.6,0,() => { sc(1.35); squint(0,0,hurt ? 'hurt' : pose,s,down ? ink : '#ffde5e'); });
        else { flat(E(x,-.6,2.2,2.8),'#b5622c'); flat(E(x,-.4,1.6,2.2),'#ffd04e'); flat(E(x+.2,.2,1,1.3),'#fff6c0'); flat(E(x-.5,-1.6,.6),snow); }
      }
      if (down) { blush(0,2.6); blush(10,2.6); C(5,4.6,6.4,3,7.8,4.6,ink,1.1); }
      // Helm: crest, brow, hinged chin guard. A stun knocks it back off the face.
      at(down ? -3 : 0, down ? -6 : 0, down ? -.95 : 0, () => {
        cel(Q(-8,3,[-10,-9,-1,-13.4],[9,-15,14,-5.4],[15.4,-2.4,14,-1.4],[9,-4.6,4,-3.4],[.6,-2.4,.6,2],[.4,6,-2,7.6],[-7,7,-8,3]), iron, () => {
          flat(Q(-8,2,[-9.4,-9,-1,-13],[8,-14,12,-6],[5,-7,0,-4],[-3,0,-3,5],[-7,5,-8,2]), steel); flat(Q(-7,-2,[-7.4,-9.4,-1,-12.4],[5,-13,8,-9.4],[-1,-9,-4,-2],[-5,1,-7,-2]), lit); C(-5.6,-4,-5,-9,0,-11.2,snow,1.4);
          C(.8,7,-.6,-1,4,-3.2,goldDeep,2.6); C(4,-3.2,9,-4.6,15,-1.4,goldDeep,2.6); C(.4,7,-1,-1.4,4,-3.8,gold,1.2); C(4,-3.8,9,-5.2,15,-2.2,gold,1.2);
        }, ink);
        for (const [x,y] of [[-4,3],[-4.6,-2]]) { flat(E(x,y,1.5),ink); flat(E(x,y,1),goldLit); }
        cel(Q(4,-11,[10,-11,14,-21.4],[17.6,-13,12,-6.6],[8,-5.6,4,-11]), gold, () => { flat(Q(5,-10.6,[11,-11.4,14,-20],[12,-12,9,-8]), goldLit); L(10.4,-9,12.6,-12.4,goldDeep,.9); L(8.6,-8,10,-10.4,goldDeep,.9); }, ink); // horn
        if (!down) cel(Q(-1.4,4,[4,3,8,4.6],[11.6,3.6,15,2.6],[14.6,8,7,9.2],[0,9.4,-1.4,4]), steel, () => { flat(Q(-1,4.2,[4,3.6,8,5],[11,4.6,14,3.4],[10,7,2,6.8]), lit); for (const x of [4,7,10]) L(x,5.4,x-.2,8,ink,1); }, ink); // chin guard
      });
    });
    if (down) for (let i = 0; i < 3; i++) { const a = f*1.57+i*2.1; glint(15+Math.cos(a)*9,-23+Math.sin(a)*2.4,1.9,goldLit); }
    if (brace) for (const [x,y] of [[-24,-1.8],[-27,-4.4],[-21,-3.6]]) flat(E(x-f,y-f*.7,1.8-f*.24),'#c9c2a8');
  },
  cinder(f, pose) { // Cinderpuff: a hop-happy coal with a lit fuse and nothing to lose
    const ink = '#241629', deep = '#33203a', coal = '#4d3350', lit = '#785069', ash = '#b08a96', emberDeep = '#b5322c', hot = '#ff6a2c', fire = '#ffb13c', white = '#fff4ac', brassDeep = '#8c4432', brass = '#d8824a';
    const hurt = pose === 'hurt', brace = pose === 'brace', hop = [0,-2,-4,-1][f], lag = [1,-.4,-1,.6][f], k = brace ? .88 : [.94,1.02,1.05,.98][f], vein = brace ? white : f&1 ? fire : hot;
    const foot = (x, far) => cel(Q(x-3.4,hop-1.6,[x-3.6,hop-5,x,hop-5],[x+4.2,hop-4.8,x+4.4,hop-1.2],[x+4,hop,x+2.6,hop],[x-2.6,hop],[x-4,hop-.2,x-3.4,hop-1.6]), far ? emberDeep : '#d2503a', () => { if (!far) { flat(E(x-.6,hop-3.2,2,1.1),fire); L(x+1.6,hop-2,x+1.6,hop,emberDeep,.9); } }, ink);
    foot(6.6,true);
    at(0,0,hurt ? -.12 : 0,() => {
      sc(2-k,k);
      const horn = (x, y, a, far) => at(x,y+hop,a+(hurt ? Math.sign(a)*.5 : lag*.06),() => cel(Q(-3.4,2,[-5,-5,-1,-11],[.4,-6,3.6,2],[0,4,-3.4,2]), far ? hot : fire, () => { flat(Q(-2.4,2,[-3.4,-4,-1,-8],[-.6,-3,0,2]), far ? fire : white); }, '#7a2a2c')); // flame ears
      horn(9.6,-19,.5,true);
      // Coal body, split by heat
      cel(Q(-12.6,-9+hop,[-14.6,-18+hop,-8,-22.6+hop],[-1,-26+hop,7.6,-22.6+hop],[14.6,-19+hop,13.6,-10+hop],[12,-1+hop,1,-.8+hop],[-10,-.6+hop,-12.6,-9+hop]), deep, () => {
        flat(Q(-12.6,-10+hop,[-14,-18+hop,-8,-22+hop],[-1,-25+hop,6,-22+hop],[11,-17+hop,9,-9+hop],[4,-3+hop,-4,-4+hop],[-11,-5+hop,-12.6,-10+hop]), coal);
        flat(P([-13,-14+hop,-8,-22.6+hop,1,-25+hop,4,-21.6+hop,-3,-20+hop,-6,-14.6+hop,-11,-12+hop]), lit); C(-10.6,-16.6+hop,-8.6,-20.4+hop,-4,-22+hop,ash,1.5);
        // Magma cracks, widest at the belly
        for (const [w,c] of [[3,emberDeep],[1.5,vein]]) { L(-9.6,-13+hop,-5.4,-10+hop,c,w); L(-5.4,-10+hop,-7,-5+hop,c,w); L(-5.4,-10+hop,-2,-12.6+hop,c,w); L(-7,-5+hop,-2.6,-2+hop,c,w); L(-7,-5+hop,-11,-5.4+hop,c,w); }
        C(-4,-1.6+hop,6,-.2+hop,12.6,-8+hop,emberDeep,3); C(-3,-1.4+hop,6,-.4+hop,12.6,-7+hop,hot,1.5); flat(E(-5.4,-10+hop,1.2),white);
      }, ink);
      horn(-7.4,-20,-.5,false);
      // Face
      for (const [x,s] of [[2.8,-1],[9.2,1]]) {
        if (hurt || pose === 'blink') at(x,-13+hop,0,() => { sc(1.5); squint(0,0,pose,s,fire); });
        else { flat(E(x,-13+hop,3,3.6),ink); flat(E(x,-12.8+hop,2.3,2.9),hot); flat(E(x,-12.2+hop,1.9,2),fire); flat(E(x+.5,-12.8+hop,.9,1.6),ink); flat(E(x-.7,-14.4+hop,.9),'#ffffff'); flat(E(x+1.1,-11.2+hop,.5),white); }
      }
      if (!hurt) { L(-.4,-18+hop,4,-16.8+hop,ink,1.7); L(12,-18+hop,8.2,-16.8+hop,ink,1.6); }
      if (hurt) flat(E(6.4,-7.4+hop,1.8,1.6),hot);
      else cel(Q(2.4,-8.8+hop,[6.4,-7.4+hop,10.4,-9+hop],[9.6,-4.4+hop,6.4,-4.4+hop],[3,-4.4+hop,2.4,-8.8+hop]), hot, () => { flat(E(6.4,-4.8+hop,2.6,1.6),white); for (const x of [4.4,8]) flat(P([x-1.1,-9+hop,x+1.1,-9+hop,x,-6.6+hop]),'#ffe6c4'); }, ink);
      // Brass cap, fuse and its flame
      cel(Q(-5.4,-21.6+hop,[-5.8,-25.8+hop,-4,-26+hop],[0,-27.4+hop,4.4,-26+hop],[6.4,-25.6+hop,6,-21.6+hop],[0,-19.6+hop,-5.4,-21.6+hop]), brassDeep, () => { flat(Q(-5,-22+hop,[-5.4,-25+hop,-4,-25.6+hop],[-1,-26.6+hop,2,-26+hop],[1,-23+hop,0,-21+hop]), brass); C(-4,-24.4+hop,-1.6,-25.6+hop,1,-25.4+hop,'#ffcf8a',1); for (const x of [-2.4,2.6]) flat(E(x,-22.6+hop,.8),'#ffcf8a'); }, ink);
      const tx = -5+lag, ty = -31+hop;
      for (const [w,c] of [[3,ink],[1.4,ash]]) C(0,-26+hop,1,-31.6+hop,tx,ty,c,w);
      at(tx,ty,-lag*.12,() => {
        const h = [9,11,12.4,10][f];
        cel(Q(-3.6,1.4,[-6.6,-3,-3,-h*.62],[-2.4,-h*.5,-1.6,-h*.46],[-1,-h*.8,1.8,-h],[1.4,-h*.6,3.6,-h*.44],[6,-1.6,3.4,1.6],[0,3.6,-3.6,1.4]), hot, () => { flat(Q(-2.6,1.6,[-4.4,-2,-1.6,-h*.4],[.6,-h*.7,1.4,-h*.74],[1.4,-h*.4,2.6,-h*.2],[3.6,0,2,2]), fire); flat(E(0,-.6,1.6,2.6),white); }, '#8e2b2b');
      });
    });
    foot(-5.6,false);
    for (const [x,y] of [[-13,-26],[11,-30],[-15,-9]]) { const r = (f*2.2+x*x)%7; flat(E(x+lag*.5,y-r*.8,1.05-r*.09),r > 3 ? hot : fire); } // sparks
  },
  foam(f, pose) { // Foampuff: a wave that rolled itself into a ball and kept the froth
    const ink = '#17406b', deep = '#1c6c9c', mid = '#2fb2d0', lit = '#74e6ee', pale = '#c8fbfa', snow = '#ffffff', frothDeep = '#8fd0e6', froth = '#e6fcff', pink = '#ff9ea8';
    const hurt = pose === 'hurt', hop = [0,-2,-4,-1][f], lag = [1,-.4,-1,.6][f], k = [.94,1.02,1.06,.98][f];
    const foot = (x, far) => cel(Q(x-3.4,hop-1.6,[x-3.8,hop-4.8,x,hop-4.8],[x+4.2,hop-4.8,x+4.8,hop-1],[x+4,hop,x+2.6,hop],[x-2.6,hop],[x-4,hop-.2,x-3.4,hop-1.6]), far ? '#1a5586' : deep, () => { if (!far) flat(E(x-.6,hop-3,2,1.1),mid); }, ink);
    const bub = (x, y, r, far) => { cel(E(x,y,r), far ? frothDeep : froth, () => { if (!far) { flat(SUB(E(x,y,r),E(x-r*.25,y-r*.3,r*.95)), frothDeep); flat(E(x-r*.35,y-r*.4,r*.32),snow); } }, '#2f82ac'); };
    foot(6.8,true);
    at(0,0,hurt ? -.12 : 0,() => {
      sc(2-k,k);
      const fin = (x, a, far) => at(x,-12+hop,a+(hurt ? -Math.sign(x)*.6 : lag*.14*Math.sign(x)),() => { sc(Math.sign(x),1); cel(Q(0,-3,[5,-7,9.6,-5.4],[8.4,-3,9.4,-1],[7,0,7.4,2.6],[3,3.6,0,2.6]), far ? deep : mid, () => { if (!far) flat(Q(0,-2.6,[5,-6,9,-5],[5,-2,0,0]), lit); L(1,-1,7.4,-3.4,far ? ink : deep,.9); L(1,.4,6,1.2,far ? ink : deep,.9); }, ink); });
      fin(11.6,0,true);
      for (const [x,y,r] of [[10.4,-21,3.2],[5.6,-24,3.8],[-9.6,-21.4,3.2]]) bub(x,y+hop,r,true);
      // Body: a rolled breaker, darkest where it curls under
      cel(Q(-13,-10+hop,[-14.6,-19+hop,-7,-23+hop],[0,-26+hop,8,-22.6+hop],[15,-18.6+hop,13.8,-9.6+hop],[12,-.8+hop,1,-.8+hop],[-11,-.6+hop,-13,-10+hop]), deep, () => {
        flat(Q(-13,-11+hop,[-14,-19+hop,-7,-22.4+hop],[0,-25.4+hop,6.6,-22+hop],[13,-17+hop,10.4,-9+hop],[6,-3.4+hop,-3,-4+hop],[-11,-5+hop,-13,-11+hop]), mid);
        flat(Q(-12,-13+hop,[-12,-19+hop,-6,-21.6+hop],[0,-24+hop,4,-21.6+hop],[-1,-17+hop,-4,-12+hop],[-7,-8.6+hop,-12,-13+hop]), lit); C(-10,-15+hop,-9,-18.6+hop,-5,-20.2+hop,snow,1.7);
        // The curl of the wave across the flank
        C(-13,-7+hop,-4,-1.6+hop,3,-5+hop,pale,1.3); C(3,-5+hop,5,-7+hop,2.8,-7.6+hop,pale,1.1); C(-10.6,-4+hop,0,-.4+hop,9.6,-4+hop,'#3f9fca',1.2);
        for (const [x,y,r] of [[-8.4,-9.6,1.3],[-5.6,-6.6,.9],[-10.4,-6.8,.8]]) { flat(E(x,y+hop,r),pale); flat(E(x+.2,y+.2+hop,r*.55),mid); }
        C(12.4,-9+hop,11,-3+hop,4,-2+hop,'#54c8e4',1.2);
      }, ink);
      // Pale face
      flat(Q(-.6,-12+hop,[0,-18+hop,6.4,-18+hop],[13,-18+hop,12.8,-12+hop],[12,-6.6+hop,6,-6.6+hop],[-.4,-6.6+hop,-.6,-12+hop]), pale);
      gaze(3,-12.4+hop,.92,'#165c94','#4fd6ea',pose,-1,ink); gaze(9.2,-12.4+hop,.84,'#165c94','#4fd6ea',pose,1,ink);
      blush(-.8,-8.6+hop,pink); blush(10.2,-8.6+hop,pink);
      if (hurt) { flat(E(6.2,-7.6+hop,1.6,1.7),ink); flat(E(6.2,-7+hop,.9,.8),pink); } else { flat(Q(4.4,-9.2+hop,[6.2,-8.4+hop,8,-9.2+hop],[7.6,-6.4+hop,6.2,-6.4+hop],[4.8,-6.4+hop,4.4,-9.2+hop]),ink); flat(E(6.2,-7+hop,1,.7),pink); }
      // Froth crown, with one bubble that will not settle
      for (const [x,y,r] of [[-6.4,-23.4,3.6],[8.8,-21.6,2.8],[3.6,-23.6,3.4],[-1.4,-25.8,4.3],[-10.8,-19,2.4]]) bub(x,y+hop,r);
      bub(1+lag*1.6,-32+hop-[0,1,2,.6][f],2.4);
      fin(-11.8,0,false);
    });
    foot(-5.6,false);
    for (const [x,y,r] of [[-17,-16,1.5],[16.4,-24,1.2]]) { const u = [0,2,4,3][f]; flat(E(x,y-u,r+.5),'#2f82ac'); flat(E(x,y-u,r),pale); flat(E(x-.4,y-.5-u,.5),snow); }
  },
  salve(f, pose) { // Salve Moth: a hedge healer with sage-leaf wings and a dew lamp held in both hands
    const ink = '#1f4a4a', deep = '#127a74', mid = '#25a88d', lit = '#8ff0b4', pale = '#d8ffd2', snow = '#fffff0', vein = '#1c8c7c', furDeep = '#c9c08c', fur = '#f4f0c8', gold = '#ffd35c', goldDeep = '#b9822f', dew = '#b6fff0';
    const brace = pose === 'brace', hurt = pose === 'hurt', b = [0,-1.5,0,1.3][f], lag = [1,0,-1,0][f], flap = hurt ? .5 : brace ? -.4 : [-.12,.14,.42,.12][f];
    const wing = far => at(far ? 4 : -2,-16,0,() => {
      sc(far ? .8 : hurt ? -.84 : -.94,far ? .94 : 1);
      const c = far ? ['#145f66',deep,mid] : [deep,mid,lit];
      at(0,3,flap*.4,() => cel(Q(0,-2,[9,-4,14,1],[17.4,5,15,11],[11,13,7,11],[2,9,0,2]), c[0], () => { // hind leaf
        flat(Q(0,-2,[8,-3,12.4,1.4],[13,7,9,9],[3,7,0,-2]), c[1]); C(1,0,7,2,13.4,9.4,c[0],1); flat(E(9,4.6,2.2),goldDeep); flat(E(9,4.4,1.5),gold);
      }, ink));
      at(0,0,flap,() => cel(Q(0,2,[1,-12,11,-17.4],[17,-20,24.6,-18.6],[23.6,-15,24.4,-11.4],[22,-10,21.4,-6],[18.6,-5,16.4,-1],[8,3.4,0,2]), c[1], () => { // fore leaf, toothed along the trailing edge
        flat(Q(0,2,[1,-12,11,-17],[17,-19,23,-18],[12,-9,0,2]), c[2]); flat(Q(4,-8,[8,-15,14,-16.6],[18,-17.6,20,-17],[12,-12,4,-8]), far ? lit : pale);
        C(0,1,11,-6,23,-17,vein,1.3); for (const [x,y,u,v] of [[6,-3,9,1.4],[11,-7,16,-3],[16,-11,21,-9],[8,-5,8,-13],[13,-9,14,-17]]) L(x,y,u,v,vein,.9);
        // The healer's mark
        flat(E(13.2,-8.6,5),ink); flat(E(13.2,-8.6,4.1),deep); at(13.2,-8.6,-.12,() => { flat(R(-3,-1,6,2,.6),snow); flat(R(-1,-3,2,6,.6),snow); });
        if (!far) C(3,-8,6.6,-13.6,12,-15.8,snow,1.2);
      }, ink));
    });
    at(0,b-1.4,hurt ? -.12 : brace ? .05 : 0,() => {
      wing(true);
      // Leaf-wrapped abdomen
      at(1,-11,lag*.09,() => cel(Q(-4.6,0,[-7,6,-2,10.4],[0,12.4,1,14],[3,11.6,4.4,9],[6.6,5,4.4,0]), deep, () => { flat(Q(-4.6,0,[-6,6,-1.6,9.6],[1.6,7,1.4,0]), mid); flat(Q(-2,0,[-3.4,5,0,8],[1,4,1,0]), '#c9ff87'); for (const y of [4,7.4]) C(-6,y-1.4,0,y+1.4,6,y-1.4,ink,.9); }, ink));
      wing(false);
      cel(Q(-6.4,-14,[-8,-10.6,-4.6,-8.8],[-2.6,-9.8,-1.6,-7.6],[.6,-9.4,2.4,-7.6],[3.6,-9.8,6.4,-9],[9.6,-11,7.6,-15],[0,-18,-6.4,-14]), furDeep, () => flat(Q(-6.2,-14,[-7.4,-11,-4,-10],[1,-9,5,-13.6],[0,-18,-6.2,-14]), snow), ink); // ruff
      // Feelers: two unfurling sprigs
      for (const [x,a,far] of [[5.6,.62,true],[-.4,-.62,false]]) at(x,-25,a+(hurt ? Math.sign(a)*.5 : brace ? .1*Math.sign(a) : lag*.06),() => {
        for (const [w,c] of [[2.5,ink],[1.1,far ? deep : mid]]) L(0,1,0,-9,c,w); for (const [y,s] of [[-4,-1],[-6.4,1]]) cel(Q(0,y+1,[s*2,y+1,s*4,y-2.4],[s*.6,y-2.6,0,y+1]), far ? mid : lit, undefined, ink);
        cel(E(0,-10.4,2.1), gold, () => flat(E(-.6,-11,.9),snow), ink); });
      // Head under a folded leaf cap
      cel(Q(-6.4,-19.6,[-7.4,-27,1.6,-27.4],[10.6,-27.4,10.8,-19.4],[10.4,-13,2.6,-12.8],[-5.6,-12.8,-6.4,-19.6]), furDeep, () => { flat(Q(-6.4,-19.6,[-7,-26.6,1.6,-27],[8.6,-27,8.4,-20],[7,-14.6,0,-14.2],[-5.4,-14.4,-6.4,-19.6]), fur); flat(Q(-5,-21,[-4,-26,2,-26],[4,-22,0,-19]), snow); }, ink);
      cel(Q(-7.4,-20,[-9,-28,0,-30],[2,-33,5.6,-33.4],[4.6,-31,6,-29.4],[12,-27,11.6,-20.6],[8,-25.4,3,-22.8],[-3,-25.4,-7.4,-20]), mid, () => { flat(Q(-7.4,-20.6,[-8,-28,0,-29.4],[2,-32,5,-32.8],[3,-28,2.6,-23.4],[-3,-25.6,-7.4,-20.6]), lit); C(3,-23,2.4,-28,5,-32.6,vein,1); C(-5.4,-24,-3.6,-27.4,0,-28.4,snow,1.2); }, ink);
      const calm = brace ? 'blink' : pose; // it mends with its eyes closed
      gaze(.8,-18.4,.92,'#1b7f72','#6ff0b8',calm,-1,ink); gaze(7.4,-18.4,.84,'#1b7f72','#6ff0b8',calm,1,ink);
      blush(-2.6,-15); blush(8,-15);
      if (hurt) C(2.8,-13.8,4.2,-15.4,5.6,-13.8,ink,1); else C(2.8,-15,4.2,-13.8,5.6,-15,ink,1);
      // Dew lamp, raised when it mends
      const ly = brace ? -8.6 : -6.4+lag*.3, r = brace ? 4.2+(f&1)*.5 : 3.3;
      for (const [x0,x1] of [[-2.4,1.2],[7.6,5.8]]) for (const [w,c] of [[2.6,ink],[1.2,furDeep]]) L(x0,-11,x1,ly+.6,c,w);
      if (brace) flat(E(3.6,ly,r+2.2),'#5fdcae');
      cel(E(3.6,ly,r), brace ? snow : dew, () => { flat(SUB(E(3.6,ly,r),E(2.8,ly-.9,r*.95)), '#58d0b4'); flat(E(2.4,ly-1.2,1),snow); if (brace) { flat(R(1.4,ly-.7,4.4,1.5),mid); flat(R(2.9,ly-2.2,1.5,4.4),mid); } }, goldDeep);
    });
    if (brace) for (let i = 0; i < 4; i++) { const a = i*1.571+f*.39; glint(3+Math.cos(a)*17,-16+Math.sin(a)*16,2,lit); } else glint(-15+lag,-1-f,1.2,lit);
  },
  fox(f, pose) { // Ember Fox: a kit whose brush is already alight
    const ink = '#47202f', deep = '#a8382c', coat = '#e4632b', lit = '#ff9442', sun = '#ffc26a', creamDeep = '#e0b98a', cream = '#fff0cc', snow = '#fffdf0', sock = '#54283a', sockLit = '#844450', hot = '#ff7a2c', fire = '#ffc445', white = '#fff7c0';
    const brace = pose === 'brace', hurt = pose === 'hurt', step = [0,1,0,-1][f], lag = [-1,0,1,0][f], b = (f & 1)*-.9+(brace ? 2 : 0);
    const leg = (x, ph, far, hind) => at(x+(brace ? (hind ? -2 : 2) : ph*step*2.2), brace ? 0 : -Math.max(0,ph*step)*1.6, 0, () => {
      cel(hind ? Q(-5,-8,[-4.8,-12.6,-.4,-12.6],[4.8,-12.4,4.2,-7.4],[3.4,-4.4,2.4,-2.6],[4.8,-1.4,3.4,0],[-3,0],[-1.6,-2,-2.6,-3.6],[-4.8,-5,-5,-8]) : Q(-2.8,-9,[-2.8,-11.4,0,-11.4],[3,-11.4,3,-9],[2.2,-6,2.6,-2.4],[4.6,-1.4,3.4,0],[-2.6,0],[-2.8,-5,-2.8,-9]), far ? deep : coat, () => {
        if (!far && hind) flat(E(-1.6,-9,2.4,2.6), lit); flat(Q(-5,-5.4,[-1,-4,4,-5.8],[6,0],[-5,0]), far ? '#3c1c30' : sock); if (!far) { C(-1.6,-3.6,-1.8,-2,-1.2,-1,sockLit,1); L(1.8,-1.4,1.8,0,ink,.8); }
      }, ink);
    });
    // Brush: fur at the root, flame at the tip
    at(brace ? -7 : -9,-9+b,brace ? -.2 : hurt ? .34 : lag*.13,() => {
      cel(Q(2,3,[-9,6,-14,-2],[-17,-8,-14.6,-13],[-17.4,-13,-19.4,-17],[-13.6,-17.6,-11.8,-23],[-9.6,-19.4,-7,-19.6],[-1.6,-15,-2.4,-8],[0,-6,4,-5]), deep, () => {
        flat(Q(1,2,[-9,4,-12.4,-3],[-15,-9,-12,-15],[-4,-17,-4,-9],[-2,-5,3,-4]), coat); flat(Q(-1,0,[-8,1,-10.6,-5],[-12,-10,-9,-13],[-5,-12,-6,-7],[-5,-3,-1,0]), lit);
        flat(P([-22,-24,-4,-25,-1,-15,-4,-12.6,-6,-15,-8,-10.6,-10.6,-14,-13,-9.6,-16,-12]), hot); flat(P([-20,-18.6,-11.8,-24,-4,-19,-5,-16,-7.4,-18,-9,-14,-11,-17,-13.4,-13]), fire); flat(Q(-15.6,-15.4,[-12,-16,-11.4,-20],[-9,-18,-9.6,-15.6],[-11,-14.4,-13,-12.6]), white);
      }, ink);
    });
    leg(7.4,-1,true,false); leg(-5,1,true,true);
    at(0,b,0,() => {
      cel(Q(-11,-9,[-12.6,-17,-3,-17],[7,-18.6,11,-12],[12,-5.6,6,-4.6],[-2,-4,-8,-4],[-11,-5,-11,-9]), deep, () => { flat(Q(-11,-10,[-12,-16.6,-3,-16.6],[6,-18,8,-11],[2,-7,-9,-7]), coat); flat(Q(-10,-11,[-9.6,-15.6,-3,-15.8],[0,-13,-5,-10.6]), lit); }, ink);
    });
    leg(-8,-1,false,true); leg(4,1,false,false);
    at(0,b,0,() => {
      cel(Q(1,-13,[0,-9,2,-7.6],[3,-8.4,4.4,-4.4],[6.2,-7.4,8,-6],[8.6,-8.4,11,-8.6],[12.6,-13,10,-16]), creamDeep, () => flat(Q(1,-13,[1,-9,3,-8.6],[5,-8,6.6,-8],[9,-10,9,-15]), cream), ink); // bib
      at(6,-14,brace ? .08 : hurt ? -.14 : lag*.02,() => {
        const ear = (x, y, a, far) => at(x,y,a+(hurt ? Math.sign(a)*.62 : brace ? Math.sign(a)*.34 : lag*.05),() => cel(Q(-4.6,3,[-5.6,-6,-1.4,-12.4],[3.6,-7,4.8,2]), far ? deep : coat, () => {
          flat(Q(-3,3,[-3.4,-4,-1,-8.6],[2.6,-5,3,2]), '#6b2c3c'); flat(Q(-2,3,[-1.4,-2,-.6,-5],[1.8,-2,2.2,2]), '#ffb28a'); flat(P([-5,-8.6,-1.4,-14,4,-8,0,-9.6]), sock); if (!far) C(-4,1,-4.2,-4,-2.8,-7.6,sun,1);
        }, ink));
        ear(7,-13,.36,true); ear(-6.6,-13,-.36,false);
        cel(Q(-12.6,-3.6,[-10.4,-6,-10.6,-9],[-9,-16.6,1,-17],[11,-16.8,12,-8.6],[12.4,-6,15,-3.4],[12,-2.8,11.6,-1.4],[8,3.2,3,3.2],[-5,3.4,-8.6,-1],[-10,-2.6,-12.6,-3.6]), deep, () => {
          flat(Q(-12.6,-4,[-10,-7,-10,-9.4],[-8.4,-16,1,-16.6],[9.4,-16,9.6,-8],[8,0,0,0],[-8,0,-12.6,-4]), coat); flat(Q(-9.4,-9,[-8,-15.6,0,-16],[5,-16,5,-13],[-3,-13,-5,-7]), lit); C(-7.4,-11,-5.6,-14.4,-1,-15,sun,1.4);
          // Cream mask sweeping out into the cheek tufts
          flat(Q(-13,-3.6,[-6,-6,-3,-3],[1,-7,4,-7],[6.6,-7,8.6,-3.6],[11,-5.4,15.6,-3.4],[11,4,3,4],[-6,4,-13,-3.6]), creamDeep); flat(Q(-11.6,-3.6,[-6,-5.4,-3,-2.4],[1,-6.4,4,-6.4],[6,-6,7.6,-3],[7,2.4,2,2.4],[-6,2.6,-11.6,-3.6]), cream);
          flat(P([1,-18,3.4,-11.6,6,-18,5,-13.4,7.6,-16,3.6,-8.6,-.8,-16,1.8,-13.6]), fire); // blaze
        }, ink);
        gaze(-1.8,-6,.94,'#9a3a1e','#ffb03a',pose,-1,ink); gaze(7.8,-6,.86,'#9a3a1e','#ffb03a',pose,1,ink);
        blush(-6.4,-2.6); blush(9.8,-2.6);
        cel(Q(2.2,-3,[3.8,-4.4,5.4,-3],[5,-1.2,3.8,-1],[2.6,-1.2,2.2,-3]), ink, () => D(3,-3,'#c98a96',1,1), false);
        if (hurt) C(2.4,1.6,3.8,0,5.2,1.6,ink,1); else { C(1.6,-.4,2.8,1,3.8,-.6,ink,1); C(3.8,-.6,4.8,1,6,-.4,ink,1); if (brace) flat(P([5,.2,6.4,0,5.8,1.8]),snow); }
      });
    });
    for (const [x,y] of [[-25,-24],[-19,-30],[-28,-14]]) { const r = (f*2+y*y)%6; flat(E(x+lag*.6,y-r*.7,1.05-r*.1),r > 2 ? hot : fire); }
  },
  shade(f, pose) { // Moon Jelly: a slice of night sky for a bell, trailing veils of moonlight
    const ink = '#2a1f5c', deep = '#4b3fa0', mid = '#5f7fe0', lit = '#6fc6f6', pale = '#c4f6ff', snow = '#fafeff', moon = '#fff2a8', moonDeep = '#e9b95e', veil = '#9c8cf2', veilDeep = '#5a48b4', bodyDeep = '#3a2b80', body = '#5a48ac', pink = '#f59dfe';
    const brace = pose === 'brace', hurt = pose === 'hurt', b = [0,-1.4,-2,-.6][f], lag = [1,.2,-1,-.2][f], pulse = brace ? .07 : [0,.05,.02,-.04][f];
    const ribbonVeil = (x, len, r, ph, far) => { // a frilled veil, wide at the hem and gone to a thread at the tip
      const s = lag*ph*2.4, back = brace ? -7 : hurt ? ph*3 : 0;
      const p = [x,-17, x-2+s,-17+len*.34, x+3.4-s*1.3+back*.5,-17+len*.68, x-1+s*.8+back,-17+len];
      cel(ribbon(p,r,.5), far ? veilDeep : veil, () => { if (!far) { flat(ribbon(p,r,.4,-1,-.2), pale); flat(ribbon(p,r*.9,.3,.45,1), veilDeep); } else flat(ribbon(p,r,.4,-1,-.1), '#7766cc'); }, ink);
      flat(E(p[6],p[7]+.2,1.7),ink); flat(E(p[6],p[7],1.1),far ? lit : snow);
    };
    at(0,b,hurt ? .1 : brace ? -.16 : lag*.03,() => {
      ribbonVeil(-5,15,2.8,-1,true); ribbonVeil(4,17,2.8,1,true); ribbonVeil(8,13,2.4,-1,true); ribbonVeil(0,16,2.6,-1,true);
      cel(Q(-11,-21,[-13,-10,-1,-8.6],[13,-8,13.4,-21],[1,-25,-11,-21]), bodyDeep, () => {
        flat(Q(-11,-21,[-12,-11.4,-1,-10],[9,-10,9.6,-21]), body); flat(Q(-10,-20,[-10,-14,-4,-12.6],[-3,-17,-4,-21]), '#7a68cc'); C(2,-9.6,10,-10.6,12,-16,'#8f7ae6',1.2);
      }, ink);
      ribbonVeil(-9.6,13,3,1,false); ribbonVeil(13.4,13.4,2.2,1,false);
      // Face
      flat(Q(-5,-15,[-5,-20.6,3,-20.6],[11.6,-20.6,11.4,-14.6],[10.6,-9.6,3,-9.6],[-4.6,-9.6,-5,-15]), '#46358f');
      for (const [x,s] of [[-.4,-1],[7,1]]) {
        if (hurt || pose === 'blink') at(x,-15,0,() => { sc(1.45); squint(0,0,pose,s,pale); });
        else gaze(x,-15.2,.92,'#4a3ab0','#8fe9ff',pose,s,'#1c1444');
      }
      blush(-4.4,-12,pink); blush(8.6,-12,pink);
      if (brace) { flat(E(3.4,-11.2,1.6,1.5),'#1c1444'); flat(E(3.4,-10.7,.9,.7),pink); } else if (hurt) C(2,-10.6,3.4,-12.2,4.8,-10.6,pale,1); else C(2.2,-12,3.4,-10.6,4.6,-12,pale,1);
      at(0,-20,0,() => {
        sc(1+pulse,1-pulse); tr(0,20);
        // Bell: dusk at the hem, moonlit at the crown, with a scalloped edge
        cel(Q(-18,-18.6,[-20.6,-31,-10,-37],[0,-41.6,11,-37],[21,-31,19,-18.6],[16.6,-15,13,-19.4],[9.6,-15.4,5.6,-19.8],[1.4,-15.8,-3,-19.8],[-7,-15.4,-10.6,-19.4],[-14.6,-15,-18,-18.6]), deep, () => {
          flat(Q(-18,-20,[-20,-31,-10,-36.6],[0,-41,10,-37],[17,-30,14,-21],[0,-17,-18,-20]), mid);
          flat(Q(-17,-25,[-17,-32,-9.4,-36.2],[0,-40.6,6,-37.6],[12,-31,7,-27],[-4,-21,-17,-25]), lit);
          flat(Q(-15,-29,[-13.6,-34,-8,-36],[-2,-38.6,2,-37.6],[-2,-33,-8,-30],[-12,-27.6,-15,-29]), pale); C(-13.6,-31,-11.4,-34.4,-6.4,-36.2,snow,1.5);
          C(17.6,-22,18,-29,12,-34.4,'#8fb2ff',1.3);
          C(-18,-20.6,-7,-23.4,1,-22.6,'#7e6fe0',1.2); C(1,-22.6,10,-22,19,-20.6,'#7e6fe0',1.2);
          for (const [x,y,r] of [[-11.4,-24.6,1.1],[-7.4,-27.4,.8],[13,-25,1.1],[10.6,-31,.8]]) flat(E(x,y,r),'#efdcff');
          glint(-3,-25.4,1.7,snow);
        }, ink);
        // Crescent
        cel(SUB(E(4,-29.6,5.4),E(6.6,-31.4,4.6)), moon, () => flat(SUB(E(4,-29.6,5.4),E(4.6,-30.4,5)), moonDeep), '#8a6a5c');
      });
      if (brace) for (let i = 0; i < 3; i++) { const a = f*.7+i*2.1; glint(3+Math.cos(a)*20,-22+Math.sin(a)*12,1.9,moon); } // moonlight gathering
    });
    if (!brace) { glint(-20+lag,-12-f,1.3,pale); glint(21-lag,-25+f,1.1,moon); }
  },
  puff(f, pose) { // Bumblepuff: a ball of pollen-dusted fluff that hops because its wings are too small
    const ink = '#4a2a35', deep = '#c97a2b', mid = '#f7b733', lit = '#ffd95a', sun = '#fff0a0', snow = '#fffdf0', bark = '#6b4038', barkLit = '#99624a', wingInk = '#5c78ab';
    const hurt = pose === 'hurt', b = [0,-1,-3,-2][f], buzz = f & 1 ? -.34 : .12, k = [.94,1,1.05,1][f];
    const fur = (x, y, rx, ry, n, amp, turn = 0) => { // a ring of soft tufts
      const p = (i, r) => { const a = turn+i*6.2832/n; return [x+Math.cos(a)*rx*r, y+Math.sin(a)*ry*r]; };
      return Q(...p(0,1+amp),...Array.from({ length: n }, (_, i) => [...p(i+.42,.97),...p(i+1,1+amp)]));
    };
    const paw = (x, far) => cel(Q(x-2.8,b-1.6,[x-3,b-4.4,x,b-4.4],[x+3.4,b-4.2,x+3.6,b-1.2],[x+3.4,b,x+2,b],[x-2,b],[x-3.2,b-.2,x-2.8,b-1.6]), far ? bark : barkLit, () => { if (!far) flat(E(x-.6,b-2.8,1.6,1),'#c98b62'); }, ink);
    const wing = (x, a, far) => at(x,-19.6+b,a+(hurt ? -.5 : buzz),() => cel(Q(0,1,[-6,-1,-9.4,-8],[-10.6,-14,-5.4,-14],[1,-13,2.2,0]), far ? '#a9c4ea' : '#dcedff', () => {
      flat(Q(-.6,0,[-5,-2,-8,-8],[-8.6,-12.6,-5,-12.6],[-2,-9,-.6,0]), far ? '#c2d8f4' : snow); C(0,0,-3,-5,-5,-11.6,'#8fb2e4',.9); C(-.6,-2,-5,-5,-8,-7,'#8fb2e4',.8);
    }, wingInk));
    paw(5.4,true);
    at(0,0,hurt ? -.1 : 0,() => {
      sc(2-k,k);
      wing(2.6,.62,true);
      cel(Q(-11,-13+b,[-15,-13+b,-18,-9.6+b],[-14,-8+b,-10.6,-8+b]), bark, () => L(-12,-11.6+b,-16,-10+b,'#d49a6a',1), ink); // stinger
      cel(fur(0,-12+b,12,10.8,17,.1,.1), deep, () => {
        flat(fur(-1.4,-13+b,11.6,10.4,17,.09,.1), mid);
        // Stripes follow the ball and fray at the edges
        for (const [x,w] of [[-9.6,3.4],[-2.4,3.8]]) { const y = -12+b; flat(Q(x+1.6,y-12,[x-3,y,x+1.6,y+12],[x+w+1.4,y+12],[x+w-3,y+8,x+w-1,y+5],[x+w-3.8,y+3,x+w-2,y],[x+w-3.6,y-3,x+w-1.2,y-5],[x+w-2,y-8,x+w+1.8,y-12]), bark); C(x+1.6,y-7,x-.4,y-2,x+.1,y+3,barkLit,1.1); }
        flat(Q(-10,-15+b,[-8,-22+b,0,-22.4+b],[7,-22+b,8,-19+b],[0,-20+b,-4,-17+b],[-8,-16+b,-10,-15+b]), lit);
        C(-8.6,-17+b,-6,-20.6+b,-1,-21.2+b,snow,1.5);
        C(-8,-3.4+b,0,-.6+b,8,-4+b,'#e8935a',1.3);
      }, ink);
      wing(-3.4,-.06,false);
      // Pollen muzzle and face
      cel(fur(6.2,-11.4+b,6.9,6.6,11,.07), lit, () => { flat(E(5.6,-12.6+b,5.8,5),sun); flat(E(6.6,-8+b,3.6,2.2),snow); }, '#b8702c', { ol: false });
      gaze(3.4,-13+b,.9,'#5a3428','#d98a3a',pose,-1,ink); gaze(9.6,-13+b,.82,'#5a3428','#d98a3a',pose,1,ink);
      blush(-.6,-9+b); blush(10.4,-9+b);
      if (hurt) C(5.2,-7.2+b,6.6,-8.8+b,8,-7.2+b,ink,1); else { C(5,-9+b,5.9,-7.6+b,6.7,-9+b,ink,1); C(6.7,-9+b,7.5,-7.6+b,8.4,-9+b,ink,1); }
      for (const [x,tx,s] of [[2.6,0,1],[8,12.6,-1]]) { const ty = -29.6+b+(hurt ? 3.6 : [0,.8,1.4,-.6][f]); for (const [w,c] of [[2.5,ink],[1.1,barkLit]]) C(x,-20.6+b,x-s*.4,ty+3,tx,ty,c,w); cel(E(tx,ty,2), lit, () => flat(E(tx-.6,ty-.6,.8),snow), ink); }
    });
    paw(-3.4,false);
    if (f === 2 && !hurt) for (const [x,y] of [[-13,-3],[-9,-.6],[11,-2]]) flat(E(x,y,.9),lit); // pollen shaken loose
  },
  beetle(f, pose) { // Clover Beetle: a meadow tank with a lucky leaf pressed into each wing case
    const ink = '#17332f', deep = '#1d6149', mid = '#37a04f', lit = '#74cf57', sun = '#c9f27e', snow = '#fbffe8', gold = '#f0b93f', goldDeep = '#a86b2c';
    const headDeep = '#24443f', head = '#3a6d5c', headLit = '#69a384', soft = '#f3d6a0', softDeep = '#cf9a6b';
    const exp = pose === 'exposed', brace = pose === 'brace', hurt = pose === 'hurt' || exp, step = [0,1,0,-1][f], lag = [-1,0,1,0][f], b = exp ? 1 : brace ? 1.2 : (f & 1)*.7;
    const leg = (x, ph, far) => { const u = ph*step, kx = x+(x > 4 ? 3.4 : -2.4), fx = x+(x > 4 ? 4.6 : x < -8 ? -5 : -1.6)+u*1.8, fy = -.8-Math.max(0,u)*1.8;
      for (const [w,c] of [[3.6,ink],[1.9,far ? headDeep : head]]) { L(x,-6,kx,-5.4,c,w); L(kx,-5.4,fx,fy,c,w*.86); L(fx,fy,fx+1.8,fy,c,w*.72); } };
    for (const [x,ph] of [[-9,1],[-1,-1],[8,1]]) leg(x,ph,true);
    const clover = (x, y, a, k, c, hi) => at(x,y,a,() => { sc(k); C(0,0,1,3,-.6,5.4,c,1.2); for (let i = 0; i < 4; i++) at(0,0,i*1.571+.785,() => { flat(Q(0,0,[-3.6,-1.6,-2.8,-4.2],[-1.4,-5.8,0,-4.4],[1.4,-5.8,2.8,-4.2],[3.6,-1.6,0,0]), c); L(0,-.6,0,-3.2,hi,.8); }); });
    at(0,b,0,() => {
      // Soft body, seen under the rim and in full when the case flips open
      cel(Q(-18,-6,[-18,exp ? -17 : -10,-4,exp ? -19 : -10],[10,-18,12,-6],[4,-1.6,-6,-1.6],[-16,-2,-18,-6]), softDeep, () => { flat(Q(-17,-7,[-16,-16,-4,-18],[8,-16,9,-8],[-4,-4,-17,-7]), soft); for (const x of [-12,-6,0,6]) C(x,-17,x-2.4,-9,x,-2,softDeep,1.2); if (exp) C(-13,-12,-9,-16,-2,-16.6,snow,1.4); }, ink);
      const shell = far => at(9,-15, exp ? (far ? 1.02 : .72) : hurt ? .04 : 0, () => { // hinged at the shoulders
        tr(-9,15);
        cel(Q(-20,-5.6,[-22.6,-15,-13,-21],[-3,-26.6,7,-20.4],[13.6,-15,12.6,-5],[-4,-1.6,-20,-5.6]), far ? headDeep : deep, () => {
          if (far) return;
          flat(Q(-20,-7,[-21.6,-15,-13,-20.6],[-3,-26,6,-20],[10.6,-15,8,-8],[-6,-4,-20,-7]), mid);
          flat(Q(-19,-10,[-18,-17,-11,-20],[-3,-24,4,-20],[2,-15,-6,-14],[-14,-13,-19,-10]), lit);
          C(-17,-13,-14,-18,-8,-20.4,sun,1.9); C(-5,-21.4,-3,-22,-.6,-21.6,snow,1.3);
          clover(-6.6,-12,.2,1.06,deep,'#2f8850'); clover(-6.9,-12.5,.2,.92,sun,lit); clover(-16,-8.4,-.3,.5,sun,lit);
          C(2,-23,7,-14,4.4,-4,ink,1.3); C(3.2,-22.4,8.2,-14,5.8,-4.6,lit,1); // the split between the cases
          clover(10,-11,.35,.56,sun,lit);
          flat(Q(-21,-7,[-4,-3,13,-6.4],[13,-2,-4,-1],[-20,-3,-21,-7]), goldDeep); C(-20,-6.4,-4,-2.6,13,-5.8,gold,1.5); C(-15,-5,-9,-3.8,-4,-3.8,'#fff0a8',.9);
        }, ink);
      });
      if (exp) {
        shell(true);
        for (const a of [.34,.04]) at(4,-16,a+lag*.06,() => cel(Q(0,0,[-10,-8,-19,-5],[-23,-1,-18,2],[-9,4,0,0]), '#bfeee0', () => { flat(Q(0,0,[-10,-7,-18,-4],[-9,-2,0,0]), '#f2fff6'); L(-2,0,-18,-1,'#6fb8ac',.9); L(-8,-1,-15,2,'#6fb8ac',.8); }, ink)); // crumpled flight wings
      }
      shell(false);
    });
    for (const [x,ph] of [[-12,-1],[-4,1],[5,-1]]) leg(x,ph,false);
    at(9, -7+(brace ? .4 : b), brace ? .1 : hurt ? -.2 : [0,.06,0,-.06][f], () => {
      tr(brace ? -10.4 : -9,7);
      const feeler = (x, dx, c, hi) => { // an antenna ending in a four-leaf clover
        const tx = x+dx+(brace ? -3 : hurt ? -1 : lag*.7), ty = hurt ? -19 : brace ? -20.6 : -24.6+lag*.5;
        for (const [w,k] of [[2.8,ink],[1.3,head]]) C(x,-13,x-.6,ty+5,tx,ty,k,w);
        at(tx,ty,.2+lag*.1,() => { for (let i = 0; i < 4; i++) at(0,0,i*1.571+.785,() => cel(Q(0,.6,[-3.6,-1,-3,-4],[-1.6,-6,0,-4.4],[1.6,-6,3,-4],[3.6,-1,0,.6]), c, () => { flat(E(-1.4,-3.6,1.4,1.5),hi); L(0,0,0,-3,deep,.8); }, ink)); });
      };
      feeler(18.4,7,mid,lit);
      cel(Q(7.4,-6,[6.4,-15,14,-16],[23.6,-16.4,23.6,-7.4],[23,-1.4,15,-1.2],[8,-1,7.4,-6]), headDeep, () => {
        flat(Q(8,-6,[7,-14.4,14,-15.4],[22,-15.6,21.4,-8],[19,-3,14,-3],[9,-3,8,-6]), head);
        flat(Q(9,-10,[10,-14.8,15,-14.8],[20,-14.6,20,-12.4],[14,-13,9,-10]), headLit); C(11,-13,13,-14.4,16,-14.2,snow,1);
      }, ink);
      feeler(13,-.6,lit,sun);
      flat(Q(10.6,-9,[12,-12.6,17,-11.6],[22.4,-12,22.4,-7],[20,-3.6,15,-3.8],[10,-4,10.6,-9]), '#f0dcae'); // pale mask
      gaze(14,-7.8,.86,'#35508c','#6cc4f0',exp ? 'hurt' : pose,-1,ink); gaze(20,-7.8,.76,'#35508c','#6cc4f0',exp ? 'hurt' : pose,1,ink);
      C(16,-4.6,17.4,-3.6,18.8,-4.8,ink,1);
      for (const [x,s] of [[13.4,1],[21,-1]]) cel(Q(x-1.4*s,-3.4,[x-1.6*s,-.6,x+2.6*s,-.2],[x+1.2*s,-1.6,x+1.4*s,-3.6]), gold, undefined, ink); // mandibles
    });
    if (brace) for (const [x,y] of [[-22,-1.6],[-25,-4],[-19,-3.4]]) flat(E(x-f*1.1,y-f*.7,1.7-f*.22),'#d8cfa4');
  },
  thorn(f, pose) { // Thornling: a round young cactus, all temper, with one proud blossom
    const ink = '#1c3836', deep = '#1f6b4f', mid = '#3f9f55', lit = '#7fcd5c', sun = '#c9f084', snow = '#fbffe6', spine = '#fff2b4', spineInk = '#8c6a3c';
    const pinkInk = '#8a2f5e', pinkDeep = '#d9528d', pink = '#ff86b4', pinkLit = '#ffc2d4', gold = '#ffd552';
    const brace = pose === 'brace', hurt = pose === 'hurt', step = [0,1,0,-1][f], lag = [-1,0,1,0][f], b = (f & 1)*.8+(brace ? 1.2 : 0);
    const foot = (x, ph, far) => at(x+ph*step*1.6, -Math.max(0,ph*step)*1.6, 0, () => cel(Q(-4,-4,[-3,-6.4,0,-6],[4,-6,5.6,-2],[6,0,4.6,0],[-4.4,0],[-6,-.6,-4,-4]), far ? '#5a3f36' : '#8a5f43', () => { if (!far) { flat(Q(-4,-3,[-3,-6,0,-5.4],[3,-4,0,-2.6]), '#b98a5c'); for (const t of [0,2.8]) L(t,-2,t+.4,0,'#4a2f32',.9); } }, '#4a2f32'));
    const needle = (x, y, a, n) => at(x,y,a,() => cel(Q(-1.8,1,[-1,-n*.5,0,-n],[1,-n*.5,1.8,1]), spine, () => flat(P([.2,1,0,-n,1.8,1]),'#d9b870'), spineInk));
    const arm = (x, y, a, far) => at(x,y,a+lag*.07,() => { // leaf mitt with a hooked tip
      cel(Q(1,-2.6,[-5,-6.4,-10,-4],[-13.4,-2,-14,2.6],[-10,3.4,-7,4.2],[-2,5,1,2.4]), far ? deep : mid, () => {
        if (!far) { flat(Q(1,-2,[-5,-6,-10,-3.6],[-12,-2,-13,1],[-6,0,1,0]), lit); C(-3,-3.6,-7,-4.2,-10,-2.4,sun,1.1); }
        C(0,0,-6,-.6,-12.6,1.4,far ? ink : deep,1);
      }, ink);
      for (const [u,v,t] of [[-5,-5,-.4],[-10,-4,-.9]]) needle(u,v,t,brace ? 4.4 : 3);
    });
    foot(6.4,-1,true); foot(-5,1,false);
    at(0, b-1.6, hurt ? -.1 : brace ? -.07 : 0, () => {
      at(11.6,-11,0,() => { sc(-1,1); arm(0,0,brace ? .95 : hurt ? .6 : -.1,true); });
      for (const a of [-1.95,-1.4,-.86,.8,1.3,1.8]) needle(Math.sin(a)*11.6+.6,-13-Math.cos(a)*11,a,brace ? 8+(f&1) : 5.4);
      cel(Q(-11.4,-6,[-15,-13,-11.6,-19.6],[-7,-26,1,-25.6],[10,-26,12.8,-18.6],[15.4,-10,10.6,-4],[7,-1.4,0,-1.4],[-8,-1.4,-11.4,-6]), deep, () => {
        flat(Q(-11.4,-7,[-14.6,-13,-11.4,-19.4],[-7,-25.4,1,-25],[8.6,-25,10,-18],[11.6,-10,6.6,-5],[-5,-2.6,-11.4,-7]), mid);
        flat(Q(-11,-9,[-13.6,-14,-10.6,-19.4],[-7,-24.6,0,-24.4],[-5,-18,-6,-12],[-6.4,-8,-11,-9]), lit);
        C(-10.8,-13,-10,-19.6,-5,-22.6,sun,1.8); C(-8.6,-20,-7,-22.4,-4.6,-23.2,snow,1);
        for (const [x0,x1,x2] of [[-.6,-9,-5.6],[1,-3,-1.4],[3,12,8]]) C(x0,-25,x1,-13,x2,-2,'#2a7d4c',1.4); // ribs
        C(13,-9,11,-4,4,-2.6,'#4fb894',1.2);
      }, ink);
      for (const [x,y,a] of [[-9.4,-17,-.9],[-9.6,-7,-1.5],[-4,-20.6,-.4],[-4,-4.6,-2.4]]) needle(x,y,a,3.2);
      flat(Q(-1,-13,[0,-18,6,-17.8],[13,-18,13,-12],[12,-7,6,-6.8],[-1,-7,-1,-13]), '#a5e072'); // face patch
      gaze(3,-12.8,.94,'#7a2f52','#ff7a9c',pose,-1,ink); gaze(9.6,-12.8,.86,'#7a2f52','#ff7a9c',pose,1,ink);
      if (!brace) { L(.2,-18,4.6,-16.4,ink,1.4); L(12.2,-17.8,8.2,-16.4,ink,1.3); }
      blush(-.6,-8.8); blush(10.6,-8.8);
      if (brace) { flat(E(6.4,-7.6,2,1.9),ink); flat(E(6.4,-7,1.2,.9),'#ff9fa8'); }
      else if (hurt) C(4.8,-7,6.4,-8.8,8,-7,ink,1.1); else { C(4.2,-7.6,6.4,-9,8.6,-7.6,ink,1.1); flat(P([7,-8.2,8.4,-8,7.8,-6.4]),snow); }
      arm(-10.6,-11,brace ? 1.1 : hurt ? .7 : -.24,false);
      // The blossom nods a beat late and folds forward to aim
      at(1,-25,hurt ? -.5 : brace ? .5 : lag*.1,() => {
        sc(.9);
        for (const s of [-1,1]) cel(Q(0,1.6,[s*5,1.4,s*8.6,-2.4],[s*4,-3.4,0,0]), mid, () => C(0,.6,s*4,-.4,s*7,-2,sun,.8), ink);
        for (const [n,r,turn,c,h] of [[6,1,0,pinkDeep,pink],[5,.66,.5,pink,pinkLit]]) for (let i = 0; i < n; i++) at(0,-4.4,turn+i*6.2832/n,() => { sc(r*(brace ? .86 : 1)); cel(Q(0,0,[-4.4,-2.4,-3.2,-6.6],[-1.6,-8.6,0,-7],[1.6,-8.6,3.2,-6.6],[4.4,-2.4,0,0]), c, () => { flat(E(-.7,-5.4,2,2.2),h); L(0,-1,0,-4,c,.8); }, pinkInk); });
        cel(E(0,-4.4,2.2), gold, () => flat(E(-.6,-5,1),snow), '#a35a2c');
      });
    });
    if (f === 2 && !brace && !hurt) flat(E(13,-30,1.2,.8),pink);
  },
  owl(f, pose) { // Hootling: an owlet in a moss hood, all eyes and oversized wings
    const ink = '#3d2432', deep = '#6d3f35', mid = '#a3683f', lit = '#d19a57', sun = '#f2cc85', cream = '#fbe9c2', snow = '#fffcec', shade = '#d6b184', beak = '#ff9f36', beakLit = '#ffd27a';
    const brace = pose === 'brace', hurt = pose === 'hurt', b = [0,-1.2,0,1.2][f], lag = [1,0,-1,0][f];
    const sweep = brace ? -1.02 : hurt ? .62 : [-.62,-.1,.56,.06][f];
    const wing = far => at(far ? 8 : -6,-17,0,() => {
      sc(far ? .86 : -1,1);
      at(0,0,sweep,() => {
        const c = far ? ['#57323a','#7d4c3a','#96623f'] : [deep,mid,lit];
        // Long primaries first, then two rows of coverts
        for (let i = 4; i >= 0; i--) at(2+i*.8,1,.92-i*.27,() => cel(Q(0,-2.4,[8,-4.4,14.4+i*.9,-2],[17.4+i*.9,.6,13+i*.8,2],[6,3,0,2.2]), i&1 ? c[1] : c[0], () => { flat(Q(0,-2,[8,-4,14+i*.9,-1.6],[8,-.6,0,0]), i&1 ? c[2] : c[1]); L(9,2.4,10.4,-3,far ? c[0] : '#5a3332',1.2); }, ink));
        cel(Q(-2,2,[-3,-6,4,-6.6],[11,-6.4,14,-2.4],[12.6,.6,10,.4],[9.6,3.6,6.4,3],[5,6,1,5.4],[-2,5,-2,2]), c[1], () => {
          flat(Q(-2,1,[-3,-6,4,-6],[10,-6,13,-2.6],[6,-2,-2,1]), c[2]); if (!far) C(0,-3.4,4,-5.6,9,-4.2,sun,1.4);
          for (const [x,y] of [[2,2],[6,.6]]) C(x-1.8,y-1.4,x,y+1.4,x+2,y-1.6,c[0],1);
        }, ink);
      });
    });
    const foot = (x, far) => at(x,-1.4,brace ? -.5 : lag*.1,() => { for (const t of [-2.4,2.4,0]) cel(Q(t*.6-1.3,-2,[t-1.6,1.4,t+.4,3.4],[t+2,1,t*.6+1.3,-2]), far ? '#c26a2c' : beak, () => { if (!far) D(t-.4,-1,beakLit,1,1); }, ink); });
    at(0,b-1.6,hurt ? -.12 : brace ? .16 : 0,() => {
      wing(true);
      cel(Q(-6,-7,[-12,-3,-14,1.6+lag],[-10,1,-9,3+lag],[-6,1.6,-5,3.4+lag],[-2,0,0,-5]), deep, () => { L(-5,-5,-11,1,mid,1.2); L(-3,-4,-7,2,mid,1.2); }, ink); // tail
      foot(6.4,true); foot(-1.6,false);
      cel(Q(-9.6,-9,[-11,-20,-3,-21],[8,-22,11.6,-13],[12,-5,6,-2.6],[0,-.8,-5,-3],[-9,-5,-9.6,-9]), deep, () => {
        flat(Q(-9.6,-10,[-11,-19,-3,-20],[6,-20,8,-12],[4,-4,-3,-4.6],[-8,-6,-9.6,-10]), mid); C(-8.6,-9,-9,-13,-7,-16,lit,1.6);
        flat(Q(-2,-7,[-3,-15,4,-15],[12,-15,11.4,-8],[9,-2,4,-2.2],[-1,-3,-2,-7]), cream); // bib
        for (const [x,y] of [[1,-10],[5,-10],[9,-9.6],[3,-6.6],[7,-6.4]]) C(x-1.5,y-1,x,y+1.3,x+1.5,y-1,shade,1.1);
      }, ink);
      wing(false);
      // Head: a broad hood with two swept tufts
      const tuft = (x, a, far) => at(x,-30,a+(hurt ? Math.sign(a)*.5 : brace ? -.3 : lag*.06),() => cel(Q(-4,3,[-6.4,-4,-5.4,-11],[-2.4,-8.4,.6,-5.4],[3.6,-3,4,2]), far ? deep : mid, () => { flat(Q(-3,2,[-5.2,-4,-4.8,-8.6],[-1.6,-5,-.6,2]), far ? mid : lit); }, ink));
      tuft(10.4,.42,true);
      cel(Q(-10.4,-22,[-12,-32,-1,-33.4],[12,-34.4,14.4,-24],[15.4,-14.6,4,-13.6],[-9,-13.6,-10.4,-22]), deep, () => {
        flat(Q(-10.4,-22,[-11.6,-31.6,-1,-33],[10,-33,12,-25],[6,-18,-4,-15.6],[-10,-17,-10.4,-22]), mid);
        flat(Q(-9.6,-24,[-9.6,-31,-1,-32.4],[6,-33,8,-29],[0,-30,-4,-25],[-7,-21,-9.6,-24]), lit); C(-8,-26,-6.6,-30.4,-1,-31.4,sun,1.5);
      }, ink);
      tuft(-5.6,-.42,false);
      // Heart-shaped facial disc
      cel(Q(3.4,-28,[-3,-31,-5.6,-25],[-7,-17.6,3.4,-15],[14,-17,13.4,-25],[10,-31,3.4,-28]), shade, () => { flat(Q(3,-27.4,[-3,-30,-5,-25],[-6,-18.4,3,-16],[11.6,-17.6,11.6,-25],[9,-30,3,-27.4]), cream); C(-3.6,-21,-3,-18,0,-16.8,shade,1); }, deep);
      for (const [x,s] of [[-.6,-1],[8,1]]) { if (!hurt && pose !== 'blink') { flat(E(x,-23,4.1,4.4),'#e0a94e'); flat(E(x,-23.2,3.4,3.7),'#fff0b4'); } gaze(x+.2,-23,1.04,'#e07a1e','#ffd84a',pose,s,ink); }
      if (!brace && !hurt) { L(-4.6,-28.4,1.8,-26.6,deep,1.4); L(12,-28.4,6,-26.6,deep,1.4); }
      cel(Q(2,-21.4,[3.8,-23.4,5.8,-21.4],[6,-18.6,4,-brace*1.4-16.6],[2,-18.4,2,-21.4]), beak, () => flat(Q(2.4,-21,[3.6,-22.8,4.4,-21.4],[3.6,-19.6,3.4,-18.4]), beakLit), ink);
      blush(-3.8,-18.6); blush(10,-18.6);
      // Moss scarf with a leaf clasp
      cel(Q(-8,-16.4,[2,-12,12.4,-16],[13,-13,10.4,-12],[2,-9.4,-7,-12.6],[-9.4,-14,-8,-16.4]), '#4f8f4a', () => { flat(Q(-8,-16,[2,-12,12,-15.6],[2,-11.4,-8,-14]), '#86c45a'); }, '#24433c');
      frond(1,-12.4,.9+lag*.08,.62);
    });
  },
  moth(f, pose) { // Lantern Moth: a powder-soft moth that carries its own lamp
    const ink = '#4a2834', deep = '#8c5a45', shade = '#c99a5c', mid = '#ecd190', lit = '#fbeec4', snow = '#fffdf0', amber = '#f08a2c', glow = '#ffc544', hot = '#fff3a6';
    const brace = pose === 'brace', hurt = pose === 'hurt', b = [0,-1.4,0,1.2][f], lag = [1,0,-1,0][f];
    const flap = hurt ? .4 : brace ? -.42 : [-.12,.14,.46,.12][f];
    const wing = far => {
      const c = far ? ['#6f4440','#a8794e','#cfa869'] : [shade,mid,lit];
      at(far ? 4 : -2, -17, 0, () => {
        sc(far ? .8 : hurt ? -.88 : -1, far ? .92 : 1);
        at(0,3,flap*.6,() => cel(Q(0,-2,[9,-3,14,3],[17,9,13,13],[11,11,9.6,14],[7,11,5,12],[1,8,0,-2]), c[0], () => { // hind wing
          flat(Q(0,-2,[8,-3,12.6,3],[14,8,11,10],[4,8,0,-2]), c[1]); for (const [x,y] of [[12,6],[8,9]]) L(1,0,x,y,c[0],.9);
          flat(E(9.6,5.6,2),deep); flat(E(9.6,5.6,1.1),glow);
        }, ink));
        at(0,0,flap,() => cel(Q(0,2,[2,-12,13,-17],[21,-20,24,-13],[22,-11,23,-8],[20.6,-6.6,21,-4],[18,-3,17.4,0],[9,4,0,2]), c[0], () => { // forewing
          flat(Q(0,2,[2,-11,13,-16],[20,-18.6,21.6,-12.6],[19,-5,13,-1],[7,3,0,2]), c[1]);
          flat(Q(0,1,[3,-10,13,-15.4],[19,-18,20.6,-14],[12,-12,0,1]), c[2]);
          for (const [x,y] of [[20,-6],[16,-1.6]]) C(1,1,x*.6,y-2,x,y,c[0],.9);
          flat(E(13.6,-8.2,4.1,3.9),deep); flat(E(13.6,-8.2,3.1,3),amber); flat(E(13.3,-8.6,2,2),hot); flat(E(13.9,-8,1.1,1.3),ink); if (!far) D(12.4,-10,snow,1,1);
          if (!far) C(3,-6,7,-12.6,13,-15,snow,1.3);
        }, ink));
      });
    };
    at(0, b-2, hurt ? -.12 : brace ? .14 : 0, () => {
      wing(true);
      // The lamp swings a beat behind the body
      at(1,-9,lag*.1+(brace ? .5 : 0),() => {
        cel(Q(-4.4,0,[-7,7,-2,11.4],[0,13.6,2,11.4],[7,7,4.4,0]), amber, () => {
          flat(Q(-4,0,[-6,7,-1,10.6],[3,9,3,0]), glow); flat(E(-.6,5.4,2.7,brace ? 4.4 : 3.4+(f&1)*.5), hot); flat(E(-1.2,4.6,1.3,1.9),'#ffffff');
          C(-5.6,3.4,0,5.4,5.6,3.4,deep,1.1); C(-5,8,0,9.6,5,8,deep,1.1); C(2.6,0,5,5,1.6,11,'#d06a2a',1);
        }, ink);
        cel(Q(-1.8,10.4,[0,15,1.8,10.4],[0,11,-1.8,10.4]), shade, undefined, ink);
      });
      wing(false);
      for (const [x,y,a] of [[-1,-12,.35],[4.6,-12,-.3]]) at(x,y,a+lag*.06,() => cel(Q(-1.1,0,[-1.8,4,0,5.6],[1.8,4,1.1,0]), deep, undefined, ink)); // tucked forelegs
      // Powder ruff
      cel(Q(-6,-15,[-8.4,-12,-5.6,-9.6],[-4,-10,-3.4,-8],[-1,-9.4,.4,-7],[2,-9.4,4.4,-8],[4.6,-10,7,-10],[9,-13,7,-16],[0,-20,-6,-15]), mid, () => { flat(Q(-6,-15,[-8,-12,-5,-10],[0,-11,6,-15],[0,-20,-6,-15]), snow); for (const x of [-3,1,4.6]) L(x,-11.6,x-.3,-9.4,shade,1); }, ink);
      const plume = (x, y, a, c, hi) => at(x,y,a+(hurt ? .5 : brace ? .18 : lag*.06)*Math.sign(a),() => { // feathered antenna
        L(0,1,0,-4,ink,2.6); L(0,1,0,-4,c,1.2);
        cel(Q(0,-2,[-4.4,-6,-2.6,-12],[-2,-14.4,1.6,-15.6],[3.6,-10,2.4,-5],[1.6,-3,0,-2]), c, () => { flat(Q(0,-2,[-4,-6,-2.4,-12],[-1.6,-14,1.2,-15],[0,-8,0,-2]), hi); for (const v of [-5,-8,-11]) { L(.2,v,-3.4,v-2.6,deep,.8); L(.2,v,3.4,v-2.2,deep,.8); } C(0,-2,.4,-8,1.2,-15,ink,.9); }, ink);
      });
      plume(5.6,-27,.62,shade,mid);
      plume(0,-27,-.66,mid,snow);
      // Head
      cel(Q(-7,-21,[-8,-29,2,-29.6],[11,-30,11.4,-21],[11,-14.6,3,-14.4],[-6,-14.4,-7,-21]), mid, () => {
        flat(Q(-7,-21,[-7.6,-28.6,2,-29],[8.6,-29,8.6,-22],[7,-16.4,0,-16],[-6,-16,-7,-21]), lit);
        flat(Q(-5,-23,[-4,-28.4,2,-28.4],[4,-25,-5,-23]), snow);
        for (const [x,y] of [[-6,-18],[-5,-16]]) C(x,y,x+1.6,y+1,x+2,y-1.4,shade,1);
      }, ink);
      flat(Q(-3.4,-28,[-2.4,-31.4,.4,-30.4],[2,-33,4,-30.6],[7,-31,7.4,-27.4],[5.4,-28,4.6,-25.4],[2.6,-27,1.4,-25.8],[0,-27.4,-3.4,-28]), snow); C(-2,-28.6,0,-30,1,-29,shade,.8); C(2.6,-30,4,-30,5,-28.4,shade,.8); // fluff
      gaze(1.4,-21.4,.94,'#8a3a24','#ff9d36',pose,-1,ink); gaze(8,-21.4,.86,'#8a3a24','#ff9d36',pose,1,ink);
      blush(-2.6,-17.6); blush(8.4,-17.6);
      if (hurt) C(3.4,-16.4,4.8,-18,6.2,-16.4,ink,1); else C(3.6,-17.6,4.8,-16.4,6,-17.6,ink,1);
    });
    if (brace || f !== 1) { glint(-9+f*2,-4+b*2,1.5+(f&1)*.6,hot); glint(11-f,-2-b,1.3,hot); } // shed powder
  },
  spore(f, pose) { // Sporecap: a stout toadstool under a lantern-spotted cap, with a sprout riding its foot
    const ink = '#33224c', deep = '#4b3791', mid = '#7558cf', lit = '#a287ee', sun = '#d2bffb', snow = '#ffffff', glow = '#9ff3ff', blue = '#43b5e4';
    const stemInk = '#57394a', stemDeep = '#b48f86', stem = '#e6d0b6', cream = '#fbf1da', gill = '#c9a2c4';
    const brace = pose === 'brace', hurt = pose === 'hurt', step = [0,1,0,-1][f], b = [0,.8,0,.8][f], sway = [0,.07,0,-.07][f];
    const foot = (x, ph, far) => at(x+ph*step*1.6, -Math.max(0,ph*step)*1.6, 0, () => cel(Q(-4,-2.6,[-3.6,-5.4,0,-5.4],[4.4,-5,5,-1.6],[4.6,0,3,0],[-3.4,0],[-5,-.6,-4,-2.6]), far ? stemDeep : stem, () => { if (!far) flat(Q(-4,-2.4,[-3,-5,0,-5],[3,-4,1,-2.4]), cream); }, stemInk));
    const spot = (x, y, r, sq = 1) => { flat(E(x,y,r*sq+.9,r+.9),deep); flat(E(x,y,r*sq,r),blue); flat(E(x-.3,y-.4,r*sq*.8,r*.78),glow); flat(E(x-r*.35,y-r*.42,r*.34,r*.3),snow); };
    foot(6,-1,true); foot(-4,1,false);
    // Far nub of an arm
    at(10,-9+b,(brace ? -.9 : hurt ? -.6 : .2)+sway,() => cel(Q(-2,-2,[4,-3.4,6,0],[6,3,3,3],[-1,2.6,-2,-2]), stemDeep, undefined, stemInk));
    cel(Q(-8,-5,[-10.4,-11,-7,-20],[2,-23,9,-20],[12.6,-11,10.4,-4.6],[8,-1,1,-1],[-6,-1,-8,-5]), stemDeep, () => {
      flat(Q(-8,-5,[-10,-11,-7,-20],[2,-22,8,-20],[10.6,-11,8,-5],[2,-2,-8,-5]), stem);
      flat(Q(-7,-7,[-8.6,-12,-6,-20],[0,-21,5,-20],[6,-9,0,-5],[-4,-4,-7,-7]), cream);
      for (const [x,y] of [[-6,-5],[-3.4,-3.6]]) L(x,y,x+.4,y-3,stemDeep,1);
      flat(Q(-9,-21,[0,-13.6,12,-20],[12,-14,0,-12.4],[-8,-13,-9,-21]), '#d2aea4'); // shade under the cap
    }, stemInk);
    gaze(2,-8.8,.84,'#5a3aa6','#a67bff',pose,-1,stemInk); gaze(8,-8.8,.78,'#5a3aa6','#a67bff',pose,1,stemInk);
    blush(-2.4,-5.6); blush(9.2,-5.6);
    if (brace) { flat(E(5,-4.4,1.6,1.5),stemInk); flat(E(5,-3.9,.9,.7),'#ff9fa8'); } else if (hurt) C(3.6,-4,5,-5.6,6.4,-4,stemInk,1.1); else C(3.6,-5,5,-3.6,6.4,-5,stemInk,1.1);
    at(-8,-8.6+b,(brace ? .9 : hurt ? .7 : .1)-sway,() => cel(Q(1.6,-2.4,[-4,-3,-6,1],[-6.4,4,-3,3.6],[1,3,1.6,-2.4]), stem, () => flat(Q(1,-2,[-4,-2.6,-5.6,1],[-2,1.6,1,-2]), cream), stemInk));
    // The cap nods on the stalk and swells before it fires
    at(0, -17+b+(brace ? 1.4 : 0), hurt ? -.24 : brace ? .06 : sway, () => {
      sc(brace ? 1.07 : 1, brace ? .9+(f&1)*.05 : 1);
      cel(Q(-17,-2,[0,-8,18,-1],[12,4.4,1,4.4],[-12,4,-17,-2]), '#8b5f9c', () => { flat(Q(-14,-1,[0,-7,15,0],[8,3,0,3],[-9,3,-14,-1]), gill); for (let i = -3; i <= 4; i++) L(i*2.2,-4,i*4,4,'#8b5f9c',1); }, ink);
      cel(Q(-19,.4,[-21,-11,-11,-17],[-1,-23.6,10,-17.4],[21.4,-11,20,1],[18,2.4,15,.4],[2,-3.6,-13,-.4],[-17,2,-19,.4]), deep, () => {
        flat(Q(-19,0,[-20,-11,-11,-16.6],[-1,-23,9,-17],[17,-12,16,-3],[2,-7,-14,-2],[-17,0,-19,0]), mid);
        flat(Q(-17,-4,[-17,-12,-9,-16],[0,-21.6,7,-16.6],[0,-13,-6,-8],[-11,-3,-17,-4]), lit);
        C(-14,-9,-11,-14.6,-4,-17,sun,2); C(-15.4,-5,-15.4,-6.4,-14.8,-7.6,sun,1.4);
        C(19,-1,18,-8,13,-13.4,'#8f7af0',1.3);
        spot(-9,-8.6,2.9); spot(1.4,-13.4,3.5,1.05); spot(10.6,-8,2.8,.9); spot(-1.6,-5.4,1.7); spot(17,-3.2,1.6,.7); spot(-16.2,-2.4,1.3,.7);
        C(-17.4,.6,0,-5,18.4,1,ink,.8);
      }, ink);
      if (brace) for (let i = 0; i < 5; i++) { const t = (i*1.7+f)%4; flat(E(-9+i*5,-19-t*2.4,1.7-t*.25),i&1 ? glow : lit); }
    });
    // Sprout
    at(-11,0,sway*1.6,() => {
      cel(Q(-1.3,0,[-1.6,-3,-1,-5],[1.2,-5],[1,-2,1.5,0]), cream, undefined, stemInk);
      cel(Q(-4,-3.6,[-4,-8.6,.2,-8.6],[4.4,-8.6,4.2,-3.6],[0,-5,-4,-3.6]), mid, () => { flat(Q(-4,-4,[-4,-8,0,-8.2],[0,-6,-4,-4]), lit); flat(E(1.2,-6,1),glow); }, ink);
    });
    if (!brace) { const r = [0,2,4,6][f]; flat(E(-22+step,-16-r,1),glow); flat(E(21-step,-11-r*.7,.9),lit); }
  },
  crag(f, pose) { // Cragling: a boulder cub whose back split open into a geode
    const ink = '#2b2340', deep = '#4b4470', stone = '#756e9c', lit = '#9f98bf', sun = '#cbc4dc', snow = '#f9f5ff', dark = '#1c1633', glow = '#63d8fb', hot = '#d8fbff';
    const brace = pose === 'brace', hurt = pose === 'hurt', b = f & 1, step = [0,1,0,-1][f];
    const foot = (x, ph, far) => at(x+ph*step*1.4, -Math.max(0,ph*step)*1.5, 0, () => {
      cel(Q(-6,-4,[-7,-9,0,-9],[6,-9,6.6,-4],[8,-2,7,0],[-6.4,0],[-7.4,-2,-6,-4]), far ? deep : stone, () => {
        if (far) return;
        flat(Q(-6,-3,[-6,-8,0,-8],[3,-8,1,-4],[-2,-2,-6,-3]), lit);
        for (const t of [1.4,4.2]) L(t,-2.6,t,0,ink,.9);
      }, ink);
    });
    // One arm: shoulder boulder, forearm, then a fist nearly as big as the head
    const arm = (x, y, a, far) => at(x, y, a, () => {
      const c = far ? ['#3b355c',deep,'#615a88'] : [deep,stone,lit];
      cel(Q(-3.6,0,[-5,6,-3.4,9],[3.6,9],[5,4,3.6,0]), c[0], () => flat(Q(-3.6,0,[-5,6,-3,9],[0,9],[0,4,1,0]), c[1]), ink);
      cel(Q(-6.6,11,[-8,5,-3,5],[4,4,6.6,7],[8,12,5,16],[-1,18,-5,16],[-7,14,-6.6,11]), c[0], () => {
        flat(Q(-6.6,11,[-7,6,-3,5.6],[3,5,4.6,8],[4,13,0,14],[-5,15,-6.6,11]), c[1]);
        flat(P([-6,10,-3,6,3.4,6,1,9,-3,11]), c[2]);
        if (!far) { L(-5,9,-2.6,6.6,snow,1); for (const t of [-2.6,.6,3.6]) L(t,12.4,t+.3,16.4,ink,1); }
      }, ink);
      cel(Q(-5,1,[-6.4,-5,0,-5.6],[6,-5,5.4,1],[3,5,-2,4.4],[-5,4,-5,1]), c[1], () => {
        flat(P([-5,0,-4,-4,1,-5.6,3,-4,-.6,-1]), c[2]); flat(P([1,4.6,5.6,-1,6,5]), c[0]); if (!far) L(-3.6,-2.2,0,-4,snow,1);
      }, ink);
    });
    foot(8.5,-1,true); foot(-7,1,false);
    at(0, b-2+(brace ? 1 : 0), hurt ? -.07 : brace ? .06 : 0, () => {
      arm(13,-18,brace ? -2.15 : hurt ? -.5 : -.2-step*.16,true);
      prism(-12,-25,-.78,.52,ink); prism(3,-31,.34,.6,ink); prism(-6,-29,-.22,.86,ink);
      cel(Q(-15,-5,[-20,-13,-17,-22],[-16,-28,-11,-29],[-7,-35,1,-34],[9,-35,12,-30],[18,-26,17,-18],[19,-10,14,-5],[0,-1,-15,-5]), deep, () => {
        flat(Q(-15,-6,[-19,-13,-16,-22],[-15,-28,-11,-29],[-7,-34,1,-33],[8,-34,10,-28],[14,-18,9,-9],[0,-5,-15,-6]), stone);
        flat(P([-18,-12,-17,-23,-11,-30,-1,-35,10,-33,4,-27,-3,-25,-6,-17,-12,-14]), lit);
        flat(P([-17,-21,-11,-30,-1,-35,8,-34,1,-29,-5,-28,-10,-22]), sun);
        C(-15,-22,-12,-27,-8,-29,snow,1.3);
        // Geode light leaking down the cracks
        for (const [w,c] of [[2.3,ink],[1.1,f&1 ? hot : glow]]) { L(-7,-28,-4,-22,c,w); L(-4,-22,-6,-17,c,w); L(-4,-22,0,-19,c,w); }
        C(13,-6,17,-10,16.6,-17,'#8f7fc4',1.3); // bounce light under the chin
      }, ink);
      // Face: glowing eyes in a hollow under one heavy brow, over a jutting jaw
      flat(Q(-.6,-21,[8,-25,17.6,-20],[18.6,-13,14,-10],[6,-9,.6,-12],[-2,-16,-.6,-21]), ink);
      flat(Q(.6,-20,[8,-23,16.6,-19],[17,-14,13.6,-11.4],[6,-10.6,1.6,-13],[-.4,-16,.6,-20]), dark);
      [[4.8,-1],[12,1]].forEach(([x,side]) => {
        if (hurt || pose === 'blink') { at(x,-15.6,0,() => { sc(1.5); squint(0,0,pose,side,glow); }); return; }
        flat(E(x,-15.8,3,2.9),'#22628f'); flat(E(x,-15.8,2.3,2.3),glow); flat(E(x+.3,-15.4,1.4,1.5),hot); flat(E(x-.8,-16.7,.75),'#ffffff');
      });
      const drop = brace ? 1.6 : 0;
      cel(Q(-1.6,-22+drop*.3,[-1,-27,6,-27],[15,-28,18.4,-22],[19,-19,17.4,-17.6+drop],[12,-20+drop,8.6,-18+drop],[4,-20.6+drop,-.6,-18.6+drop],[-2.4,-20,-1.6,-22+drop*.3]), stone, () => {
        flat(Q(-1.6,-21,[-1,-26,6,-26.4],[14,-27,16,-23],[8,-23,-1.6,-21]), lit); C(1,-24,6,-25.8,12,-25,snow,1.1); L(8.4,-26,9.4,-22,ink,.9);
      }, ink);
      cel(Q(.6,-11.4,[7,-8.6,14.6,-11],[17,-11,16.4,-7],[14,-3,8,-3],[1,-3,-.6,-7],[-1,-11,.6,-11.4]), stone, () => {
        flat(Q(.6,-11,[7,-8,14,-10.4],[10,-6,1,-7]), lit); flat(Q(2,-5,[9,-4,16,-9],[16,-2,8,-2]), deep); L(10,-9,9,-5.6,ink,.9);
      }, ink);
      for (const x of [4,11.6]) cel(P([x-1.7,-10,x,-13.4,x+1.7,-10]), sun, undefined, ink); // underbite
      arm(-11,-19,brace ? .95 : hurt ? .55 : .12+step*.16,false);
    });
    if (f === 2 && !brace) glint(-7,-44,2.4);
  },
  golem(f, pose) { // Crystal Golem (Crystal Depths): a walking cairn grown around a geode heart
    const ink = '#26203f', deep = '#454a76', stone = '#717ea6', lit = '#a6b8d0', sun = '#e4efec', snow = '#fffffa';
    const moss = '#2b6b52', leafy = '#4fae5a', dew = '#a5e063';
    const tele = pose === 'tele', step = [0,1,0,-1][f], lag = [-1,0,1,0][f];
    const [glowDeep, glow, core] = tele ? ['#2a7fc0','#6ff0ff','#fffffa'] : ['#1d5f9e','#37c3f2','#b9fbff'];
    const seam = (...p) => { for (let i = 0; i+3 < p.length; i += 2) L(p[i],p[i+1],p[i+2],p[i+3],ink,2.8); for (let i = 0; i+3 < p.length; i += 2) L(p[i],p[i+1],p[i+2],p[i+3],glow,1.3); }; // light leaking through a joint
    const tuft = (x, y, w) => { // moss cushion with hanging tongues
      cel(Q(x-w,y,[x-w*.9,y-w*.55,x-w*.2,y-w*.5],[x+w*.7,y-w*.6,x+w,y],[x+w*.8,y+w*.5,x+w*.5,y+w*.2],[x+w*.2,y+w*.75,x-w*.1,y+w*.25],[x-w*.5,y+w*.6,x-w,y]),moss,() => {
        flat(Q(x-w*.9,y-w*.05,[x-w*.8,y-w*.5,x-w*.2,y-w*.45],[x+w*.6,y-w*.5,x+w*.8,y-w*.05],[x,y+w*.2,x-w*.9,y-w*.05]),leafy);
        flat(E(x-w*.35,y-w*.25,w*.34,w*.13),dew);
      },'#1c3b40');
    };
    // Legs: stacked stones on broad slab feet, always on the floor
    const leg = (x, far, up) => {
      const [a,b,c] = far ? ['#343862','#494f7e','#646f99'] : [deep,stone,lit];
      cel(Q(x-9,-29,[x-13,-18,x-9,-8],[x+9,-8],[x+13,-18,x+9,-29]),a,() => { flat(Q(x-8,-28,[x-12,-18,x-8,-9],[x+3,-9],[x+5,-18,x+2,-28]),b); if (!far) flat(P([x-8,-27,x-2,-27,x-5,-12,x-10,-15]),c); },ink);
      seam(x-9,-17,x-2,-15.4,x+9,-17.6);
      cel(Q(x-13,-up,[x-15,-8-up,x-9,-11-up],[x+2,-13-up,x+11,-10-up],[x+16,-6-up,x+15,-up],[x,1-up,x-13,-up]),a,() => {
        flat(Q(x-12,-3-up,[x-13,-8-up,x-8,-10-up],[x+2,-12-up,x+9,-9-up],[x+8,-4-up,x-12,-3-up]),b);
        if (!far) { flat(Q(x-11,-6-up,[x-10,-9-up,x-6,-9.6-up],[x+1,-11-up,x+5,-9.4-up],[x-2,-7-up,x-11,-6-up]),c); C(x-9,-8-up,x-5,-10-up,x,-10-up,sun,1.1); }
        L(x-2,-4-up,x-3,-up,ink,1.2); L(x+6,-5-up,x+6,-up,ink,1.2);
      },ink);
    };
    leg(14,true,step > 0 ? 2 : 0); leg(-13,false,step < 0 ? 2 : 0);

    at(0, tele ? -1 : -Math.abs(step)*.9, tele ? -.03 : step*.014, () => {
      // Geode spines break through the back
      for (const [x,y,a,k] of [[21,-72,.55,1],[-21,-69,-.66,1.4],[-9,-76,-.28,1.4]]) prism(x,y,a,k*(tele ? 1.08 : 1),ink);

      const arm = far => {
        const s = far ? 1 : -1, [a,b,c,d] = far ? ['#343862','#494f7e','#646f99','#8c9bbb'] : [deep,stone,lit,sun];
        const sx = far ? 27 : -27, sy = -62;
        // [elbow x, y, fist x, y]
        const [ex,ey,hx,hy] = tele ? [s*38,-74,s*(far ? 30 : 33),-95+step] : [s*35,-42+lag*.6,s*(far ? 37 : 36),-20+lag];
        cel(ribbon([sx,sy,sx+s*6,sy+6*(tele ? -1 : 1),ex,ey,ex,ey],8,7),a,() => flat(ribbon([sx,sy,sx+s*6,sy+6*(tele ? -1 : 1),ex,ey,ex,ey],8,7,-.8,.2),b),ink);
        for (const [u,v,q,k] of tele ? [] : [[3.4,1,.42,.78]]) prism(ex+s*u,ey+v,s*q,k,ink); // growth along the forearm
        // Forearm widens into a boulder fist
        const dx = hx-ex, dy = hy-ey, n = Math.hypot(dx,dy), turn = Math.atan2(dy,dx)-Math.PI/2;
        at(ex,ey,turn,() => {
          cel(Q(-8,-5,[0,-9,8,-5],[12,n*.4,11,n-5],[0,n-1,-11,n-5],[-12,n*.4,-8,-5]),a,() => {
            flat(Q(-7,-5,[0,-8,5,-5],[6,n*.4,5,n-4],[-10,n-4],[-11,n*.4,-7,-5]),b);
            flat(tele ? P([7,-5,9,n*.5,6,n-6,3,n*.4]) : P([-7,-4,-1,-6,-4,n*.5,-9,n-6,-10,n*.4]),c);
          },ink);
          seam(0,0,0,n*.34,-3.4,n*.52,3,n*.62);
        });
        at(hx,hy,(tele ? Math.PI : 0)+s*.06,() => {
          const m = tele ? -1 : 1; // keep the light above when the fist is turned over
          cel(Q(-12,-3,[-11,-11,0,-11],[11,-11,12,-3],[13,7,6,10],[0,11.6,-6,10],[-13,7,-12,-3]),a,() => {
            flat(Q(-11,-3*m,[-10,-10*m,0,-10*m],[8,-10*m,8,-3*m],[7,5*m,-2,7*m],[-11,5*m,-11,-3*m]),b);
            flat(m > 0 ? P([-10,-4,-5,-10,4,-10,0,-3,-8,2]) : P([10,4,5,10,-4,10,0,3,8,-2]),c); if (!far) C(-8*m,-5*m,-5*m,-9*m,2*m,-9*m,d,1.3);
            for (const u of [-5,1,7]) L(u,2,u-.6,10,ink,1.3);
          },ink);
        });
        // Shoulder boulder
        cel(Q(sx-13,sy+3,[sx-15,sy-8,sx-5,sy-14],[sx+6,sy-16,sx+12,sy-7],[sx+16,sy+4,sx+8,sy+11],[sx-3,sy+15,sx-13,sy+3]),a,() => {
          flat(Q(sx-12,sy+2,[sx-14,sy-8,sx-5,sy-13],[sx+5,sy-15,sx+9,sy-7],[sx+9,sy+3,sx,sy+7],[sx-8,sy+9,sx-12,sy+2]),b);
          flat(P([sx-12,sy-1,sx-5,sy-13,sx+5,sy-12,sx+1,sy-4,sx-6,sy+3]),c); flat(P([sx-10,sy-4,sx-5,sy-12,sx+1,sy-12,sx-3,sy-6]),d);
          L(sx+3,sy-3,sx+6,sy+3,ink,1.2); L(sx+6,sy+3,sx+4,sy+8,ink,1.1);
        },ink);
      };
      arm(true);

      // Waist stones
      cel(Q(-17,-34,[-19,-24,-12,-20],[0,-17,13,-20],[20,-24,18,-34]),deep,() => { flat(Q(-16,-33,[-17,-25,-11,-22],[0,-20,6,-22],[8,-28,6,-34]),stone); L(-4,-32,-5,-20,ink,1.3); L(8,-32,9,-20,ink,1.3); flat(P([-15,-32,-6,-32,-7,-24,-13,-25]),lit); },ink);
      seam(-16,-33,-5,-30.6,6,-31,17,-33.6);
      // Torso: one cracked boulder, cut in planes
      cel(Q(-20,-35,[-29,-48,-27,-64],[-23,-76,-8,-78],[8,-81,21,-75],[30,-66,28,-52],[26,-40,19,-35],[0,-29,-20,-35]),deep,() => {
        flat(Q(-19,-36,[-28,-48,-26,-63],[-22,-75,-8,-77],[8,-80,18,-74],[23,-64,19,-50],[14,-38,0,-34],[-10,-33,-19,-36]),stone);
        flat(P([-27,-60,-22,-72,-8,-78,5,-78,-2,-66,-14,-60,-20,-46,-24,-46]),lit);
        flat(P([-25,-62,-20,-72,-8,-77,0,-77,-7,-69,-17,-65]),sun);
        flat(P([21,-74,28,-60,26,-46,20,-37,21,-54]),'#4c5584'); C(27,-60,27,-46,20,-37,'#7f8fc4',1.4);
        for (const l of [[-22,-52,-16,-48],[-16,-48,-18,-41],[18,-70,15,-64],[15,-64,19,-58]]) L(...l,ink,1.3);
        for (const l of [[-21,-51,-15,-47],[16,-70,13.6,-65]]) L(...l,sun,.8);
      },ink);
      // Geode heart: a broken rim, banded agate, crystals around a light
      const hx = 5, hy = -53;
      cel(P([hx-13,hy-3,hx-9,hy-11,hx-1,hy-14,hx+8,hy-11,hx+13,hy-3,hx+11,hy+7,hx+4,hy+13,hx-5,hy+12,hx-12,hy+6]),'#47406f',() => {
        flat(P([hx-12,hy-3,hx-8,hy-10,hx-1,hy-13,hx+5,hy-11,hx-2,hy-9,hx-8,hy-2,hx-9,hy+5]),'#8b7fc0');
      },ink);
      flat(P([hx-10,hy-2,hx-7,hy-8.6,hx-.6,hy-11,hx+6.4,hy-8.6,hx+10,hy-2,hx+8.6,hy+5.4,hx+3,hy+10,hx-4,hy+9.4,hx-9.4,hy+4.4]),glowDeep);
      flat(E(hx,hy,8.2),glow); flat(E(hx-.4,hy-.6,5.6),core);
      for (let i = 0; i < 7; i++) at(hx,hy,i*.8976+.2,() => { flat(P([-2.6,-11,2.6,-11,.4,-5.4]),i%2 ? '#8ff3ff' : glowDeep); L(-.8,-10.6,.2,-6,snow,.8); });
      flat(E(hx-2,hy-2.4,2.2,1.5),snow);
      glint(hx+5,hy-6,tele ? 4.4 : 2.8); seam(hx-13,hy+2,hx-19,hy+5,hx-21,hy+11); seam(hx+11,hy+6,hx+15,hy+9,hx+14,hy+14); seam(hx-2,hy+12.6,hx-4,hy+17);
      tuft(-15,-74.5,8.5); tuft(16,-75,6);

      // Head: a capstone with a heavy brow, sunk between the shoulders
      at(8,-80,(tele ? -.08 : 0)+lag*.015,() => {
        prism(-6,-13,-.35,.8,ink); prism(7,-13,.35,.66,ink);
        cel(Q(-12,1,[-14,-9,-9,-14],[0,-19,9,-15],[15,-10,14,0],[13,8,7,10],[0,12,-7,9],[-11,7,-12,1]),deep,() => {
          flat(Q(-11,1,[-13,-9,-8,-13],[0,-18,7,-14],[11,-9,10,0],[8,8,0,9],[-9,8,-11,1]),stone);
          flat(P([-12,-4,-8,-13,1,-17,8,-14,2,-10,-6,-8]),lit); flat(P([-10,-7,-7,-13,0,-16,3,-15,-3,-11]),sun);
        },ink);
        flat(Q(-7.6,-4,[2,-6,13,-4],[13.4,2,11,3.4],[2,4.6,-6,3],[-8.4,1,-7.6,-4]),'#1a1634');
        for (const [x,s] of [[-1.8,1],[8,-1]]) {
          flat(Q(x-s*3.6,-2.8,[x+s*1,-2.2,x+s*3,.2],[x+s*2,2.8,x-s*1,2.4],[x-s*3.8,1.6,x-s*3.6,-2.8]),glow);
          flat(Q(x-s*2.6,0,[x,.2,x+s*2.4,.4],[x+s*1.4,2.2,x-s*1,1.8],[x-s*2.8,1.4,x-s*2.6,0]),core); flat(E(x-.9,-1,.9),snow);
        }
        // Brow slab splits into a V over the nose
        cel(Q(-13,-7,[-6,-9.6,3.4,-2.6],[10,-8,15,-6.4],[15,-3.4,13.4,-2.6],[8,-3.6,3.6,.6],[-4,-4.4,-12.4,-3]),lit,() => flat(Q(-12,-7,[-6,-9,2,-3.4],[-5,-6,-12,-5]),sun),ink);
        cel(Q(-6,5,[2,3.6,10.6,5],[11,10,7,12],[1,13.6,-4,11.4],[-7,9,-6,5]),stone,() => { flat(Q(-5.4,5.6,[0,4.6,5,5],[4,9,-4,9.6]),lit); L(-1,8.4,-1.6,12,ink,1.1); L(5,8,5.4,11.6,ink,1.1); },ink); // jaw block
        tuft(-8,-11.6,4.4);
      });
      arm(false);
      frond(-27,-76,.2+lag*.08,.66,'#8ed65a'); frond(-28,-75,-1.5+lag*.08,.58,leafy);
    });
    if (tele) for (const [x,y,r] of [[-46,-62,2],[46,-58,2.2],[-20,-12,1.6]]) glint(x,y+step*2,r,'#b9fbff');
  },
  wisp(f, pose) { // Gale Wisp: a knot of wind with a swept crest, a curling tail and two loose mitts
    const ink = '#17455f', far = '#2b86a3', deep = '#37a6b4', mid = '#5fd6d0', lit = '#a3f3e4', pale = '#e0fff4', snow = '#ffffff';
    const brace = pose === 'brace', hurt = pose === 'hurt', w = [0,1,0,-1][f], v = [1,0,-1,0][f], b = [0,-1,-2,-1][f];
    const lock = (p, r0, c, hi) => { // one streamer of wind with its lit upper edge
      cel(ribbon(p,r0,.4), c, () => { flat(ribbon(p,r0,.4,-1,-.1), hi); }, ink);
    };
    const mitt = (x, y, a, back) => at(x, y, a, () => cel(Q(-4,0,[-5,-4,0,-4.4],[4.6,-4.4,4.6,0],[4.6,4,0,4],[-2,4.4,-7,6.4],[-5,3,-4,0]), back ? deep : mid, () => {
      if (!back) { flat(Q(-4,0,[-4.6,-4,0,-4],[3,-4,2,-1],[-1,1.4,-4,0]), lit); C(-2,-2,-.6,-3.2,1,-2.8,snow,1); }
      C(3.6,1.6,1.6,2.4,1.4,.4,ink,.9);
    }, ink));
    at(0, b, hurt ? -.1 : 0, () => {
      // Tail: two streamers peel off behind the body and curl up at the tips
      lock([-3,-8, -12,-1+w, -20,-2, -21,-10+v*2],4.2,far,deep);
      lock([-6,-15, -16,-9-w, -25,-13+w, -23,-21+w*2],4.6,deep,mid);
      mitt(brace ? 17 : 14+w*.6, brace ? -14 : -5+v, brace ? -.1 : .3, true);
      // Crest, back lock first
      lock([-2,-20, -11,-19, -18,-23-w, -18,-31+v],5,deep,mid);
      lock([0,-23, -7,-27, -12,-30+w, -9,-38+v],5.6,mid,lit);
      cel(Q(-8,-17,[-9,-27,2,-29],[4,-33,1,-37+v*.6],[10,-34,11,-27],[18,-22,16,-14],[14,-4,3,-4],[-4,-3,-11,-6],[-8,-10,-8,-17]), deep, () => {
        flat(Q(-8,-17,[-9,-27,2,-29],[4,-33,1,-37+v*.6],[9,-33,9,-27],[15,-22,14,-15],[10,-7,1,-7],[-4,-6,-11,-6],[-8,-10,-8,-17]), mid);
        flat(Q(-7,-17,[-7,-26,3,-28],[5,-32,3,-35],[9,-31,7,-27],[0,-25,-2,-18],[-4,-12,-7,-11]), lit);
        // Wind turning inside the body
        C(-8,-9,0,-4,9,-7,lit,1.3); C(-4,-12,0,-8,4,-9,pale,1);
        C(15,-18,15.6,-10,8,-6,'#86e6ef',1.2);
        C(-5,-20,-4,-25,1,-26.6,snow,1.6); flat(E(5,-31,.9,1.6),snow);
      }, ink);
      // Face
      flat(Q(0,-15,[0,-22,8,-21.6],[16,-22,15.6,-15],[14,-8,8,-8],[1,-8,0,-15]), pale);
      gaze(4.2,-15.6,.98,'#1c6f96','#54d9e6',pose,-1,ink); gaze(11.6,-15.6,.9,'#1c6f96','#54d9e6',pose,1,ink);
      if (!brace) { L(1.4,-21.6,5.6,-20.2,ink,1.3); L(13.8,-21.4,10.4,-20.2,ink,1.2); }
      blush(.6,-11.4,'#7fdcd6'); blush(12.6,-11.4,'#7fdcd6');
      if (brace) { flat(E(8.4,-10.2,1.9,2),ink); flat(E(8.4,-9.5,1.1,.9),'#ff9fa8'); } // cheeks full, ready to blow
      else if (hurt) C(6.6,-9.6,8.4,-11.4,10.2,-9.6,ink,1.1); else C(6.8,-11,8.4,-9.4,10,-11,ink,1.1);
      mitt(brace ? 12 : -1+w*.5, brace ? -4.4 : -4-v, brace ? .5 : .15, false);
      if (brace) at(22.4,-9.4,f*1.57,() => { cel(ARC(0,0,3.2,5.4,0,4.4),lit,undefined,ink); flat(ARC(0,0,4.2,5.4,0,2.6),snow); cel(ARC(0,0,0,1.9,0,6.28),snow,undefined,ink); }); // the gust it is about to throw
    });
    D(-27+w,-6+v,pale,1,1); D(-25-w,-28-v,pale,1,1);
  },
  boar(f, pose) { // Ironhide Boar: a bristling tusker under one riveted iron saddle
    const ink = '#2f1c2a', deep = '#4d3136', hide = '#7f5847', lit = '#aa7d5c', sun = '#d9ac7c', mane = '#3b2732', tuft = '#614049';
    const iron = '#4b5875', steel = '#8391aa', shine = '#c2d0dd', snow = '#fffef4', rust = '#8f5636', brass = '#d79c47', gold = '#ffdf85', tuskDeep = '#cc9b66', tusk = '#fff4d2';
    const exp = pose === 'exposed', hurt = pose === 'hurt' || exp, brace = pose === 'brace', step = [0,1,0,-1][f], lag = [-1,0,1,0][f], b = f & 1;
    const leg = (x, ph, far) => {
      const paw = brace && !far && x > 0;
      at(x+(paw ? 2 : ph*step*2.2), paw ? -2-b*1.4 : -Math.max(0,ph*step)*1.6, paw ? -.3 : 0, () => {
        cel(Q(-5,-13,[-6,-7,-3.4,-3],[3.6,-3],[3.4,-7,6,-12],[1,-18,-5,-13]), far ? deep : hide, () => { if (!far) flat(Q(-5,-13,[-6,-7,-3,-3],[0,-3],[-1.6,-8,2,-15],[-2,-17,-5,-13]), lit); }, ink);
        cel(Q(-3.6,-5,[-5.4,-2,-4.8,0],[5,0],[5.6,-2,3.8,-5],[0,-3.6,-3.6,-5]), far ? mane : '#5d4650', () => { if (!far) { flat(Q(-3.6,-4,[-5,-2,-4,-1],[.4,-1],[0,-3.4,-3.6,-4]), '#99808a'); L(1.4,-3.6,1.4,0,ink,1); } }, ink);
      });
    };
    leg(-11,-1,true); leg(12,1,true);
    const dip = brace ? 1.4 : b*.8, lean = brace ? .05 : 0, planted = (x, ph) => at(0,-dip,-lean,() => leg(x,ph,false)); // hooves ignore the body's bob
    at(0, dip, lean, () => {
      const tail = [-20,-21, -26,-23, -28,-18, -25,-14+lag*1.6];
      cel(ribbon(tail,1.7,1), hide, undefined, ink);
      at(-25,-14+lag*1.6,lag*.15,() => cel(Q(-2,-1,[-4,4,-1,7],[0,4,2,5],[3,1,1.6,-1]), mane, () => L(-1,0,-1.4,4,tuft,1), ink));
      // Bristle mane, standing up before a charge
      for (const [x,y,a] of [[-13,-28,-.5],[-6,-30,-.36],[1,-31,-.24],[8,-30,-.1]]) at(x,y,a+(brace ? .34 : 0)+lag*.03,() => cel(Q(-5,4,[-5,-3,-4,brace ? -10 : -7.6],[-1.6,-4,0,-6],[4,-4,5,4]), mane, () => C(-3.4,2,-3.4,-3,-3.2,-5,tuft,1.2), ink));
      cel(Q(-21,-16,[-24,-28,-11,-31],[2,-34,13,-30],[21,-24,17,-12],[9,-5,-5,-6.4],[-19,-6,-21,-16]), deep, () => {
        flat(Q(-21,-17,[-23,-28,-11,-30],[2,-33,12,-29],[18,-22,12,-13],[2,-9,-8,-10],[-19,-9,-21,-17]), hide);
        flat(Q(-20,-17,[-21,-24,-14,-25],[-6,-18,-10,-13],[-18,-11,-20,-17]), lit); C(-19,-18,-18,-22,-14,-23,sun,1.5);
        for (const [x,y] of [[-5,-11],[1,-12],[-11,-9],[7,-11]]) C(x-2,y-1.6,x,y+1.2,x+2.4,y-1.4,deep,1.1); // shaggy belly
        C(-12,-7.6,-2,-5.6,8,-7.6,'#8d5a5c',1.3);
        if (exp) { flat(Q(-19,-19,[-20,-30,-8,-32],[4,-33,7,-28],[4,-20,-6,-18],[-14,-16,-19,-19]), '#c9736a'); C(-16,-21,-12,-28,-3,-29,'#f0a68e',1.8); for (const x of [-12,-6,0]) L(x,-25,x+2,-20,'#8d4350',1.2); } // raw hide where the saddle sat
      }, ink);
      // Saddle: two overlapping iron plates on a brass-bound rim; a hard hit cracks it and throws it up
      at(-5, exp ? -28 : -23, exp ? -.24 : 0, () => {
        cel(Q(-15,3,[-17,-6,-7,-9.6],[2,-12,11,-9],[15,-3,11,5],[0,10,-15,3]), iron, () => {
          flat(Q(-15,2,[-16,-6,-7,-9],[2,-11,9,-8],[11,-2,7,4],[-2,7,-15,2]), steel);
          flat(Q(-14,0,[-14,-6,-6,-8.4],[2,-10,7,-8],[2,-3,-14,0]), shine); C(-12,-3,-9,-7,-2,-8.4,snow,1.4);
          C(0,-11,5,-4,1,8,ink,1.1); C(1.4,-10,6,-4,2.4,7,shine,.9);
          L(-9,-1,-6,2.6,iron,1.1); L(-6.8,-2,-4.6,.8,iron,.9);
          flat(Q(-16,1,[-2,7,12,2],[13,9,0,11],[-12,8,-16,1]), rust); flat(Q(-16,1.4,[-2,7,12,2.6],[12,6,0,8.6],[-10,7,-16,1.4]), brass); C(-14,2.4,-4,6.4,6,5,gold,1);
          if (exp) for (const [w,c] of [[2.6,ink],[1,'#ffb45e']]) { L(-3,-11,-6,-5,c,w); L(-6,-5,-2,-1,c,w); L(-2,-1,-5,6,c,w); }
        }, ink);
        for (const [x,y] of [[-11,-2.4],[-3,-5.6],[8,-5],[8.6,.6]]) { flat(E(x,y,1.7),ink); flat(E(x,y,1.2),gold); D(x-.8,y-.8,snow,1,1); }
      });
      planted(-13,1);
      // Head, hung low off a heavy neck
      at(8, -17, brace ? .24 : hurt ? -.26 : [0,.05,0,-.05][f], () => {
        tr(-8,17);
        const ear = (x, y, a, back) => at(x,y,a+lag*.06,() => cel(Q(-4,2,[-6,-6,-3,-10],[4,-7,4.6,1],[0,4,-4,2]), back ? deep : hide, () => { if (!back) { flat(Q(-2,1,[-4,-4,-2.4,-7],[2,-4,2.4,1]), '#d98a7c'); C(-3.6,0,-4.6,-5,-2.8,-8,lit,1.1); } }, ink));
        ear(18,-24,brace ? -.2 : .42,true);
        cel(Q(3,-15,[2,-26,12,-27],[20,-28,24,-19],[30,-18,30,-12],[30,-6,24,-6],[16,-2,9,-5],[4,-8,3,-15]), deep, () => {
          flat(Q(4,-15,[3,-25,12,-26.4],[19,-27,23,-18.6],[28,-17,28,-12],[25,-8,18,-8],[6,-6,4,-15]), hide);
          flat(Q(7,-17,[6,-25,13,-25.6],[19,-26,22,-18.6],[26,-17.4,27,-15],[20,-14,17,-17],[12,-16,7,-17]), lit); C(9,-22,12,-25,17,-23.6,sun,1.5); C(23,-17,26,-16.6,27,-15,sun,1.2);
          for (const y of [-14,-10,-7]) flat(P([1,y-3,9,y,2,y+2]), mane); // cheek ruff
        }, ink);
        cel(Q(27,-18.4,[31.6,-19,32,-12.4],[32,-6.6,28.4,-6.4],[25.4,-7,25.4,-12.4],[25.4,-18,27,-18.4]), '#c97f74', () => { flat(Q(27,-18,[30.6,-18,30.4,-12],[29.6,-9,27,-9],[25,-14,27,-18]), '#efb3a0'); D(27.6,-16.6,'#ffe1d2',1,1); }, ink);
        flat(E(28,-13.8,.9,1.5),ink); flat(E(29,-9.6,.9,1.4),ink);
        ear(7.6,-23,brace ? -.75 : hurt ? -1 : -.28,false);
        gaze(17,-17.4,.9,'#a33226','#ff9a45',exp ? 'hurt' : pose,-1,ink);
        if (!hurt) at(0,pose === 'blink' ? -1.6 : 0,0,() => cel(Q(11.4,-22.6,[16,-23.4,21.4,-18.6],[16,-19,12,-19.6]), mane, undefined, ink)); // brow tuft
        C(17,-6.6,21,-5.6,25,-8,ink,1.1);
        cel(Q(17.6,-7.6,[18,-3.6,23,-5.4],[27,-8,26,-15.4],[23,-11,20.6,-9.6],[19,-9.6,17.6,-7.6]), tusk, () => { flat(Q(17.6,-6.6,[20,-5,23,-7],[26,-9,26,-15],[28,-6,20,-3]), tuskDeep); }, ink);
      });
      planted(8,-1);
    });
    if (brace) { const s = f*1.3; for (const [x,y] of [[-24,-2],[-27,-6],[-21,-5]]) flat(E(x-s,y-s*.6,1.9-f*.25),'#d8c0a4'); } // kicked-up dust
  },
  ram(f, pose) { // Thunder Ram (Thunder Peak): a thunderhead for a fleece, with the storm wound into its horns
    const ink = '#262046', hideDeep = '#2a2c5c', hide = '#3f4a86', lit = '#6478b4', pale = '#9db4dc', snow = '#fffef4';
    const storm = '#5d589c', haze = '#9790d2', wool = '#d3cdf2', bright = '#f6f2ff', cream = '#fffef0';
    const hornDeep = '#9a5230', horn = '#dc9436', hornLit = '#ffd063', gold = '#ffd23f', bolt = '#fff7b0', spark = '#8fe9ff';
    const tele = pose === 'tele', charge = pose === 'charge', step = [0,1,0,-1][f], lag = [-1,0,1,0][f];
    const zap = (x, y, a, k, c = gold) => at(x,y,a,() => { // one forked bolt
      sc(k);
      cel(P([1,-12,-6,1,-1.4,0,-4,11,6,-3,1.2,-2.4,6,-11]),c,() => flat(P([1.4,-11,-4,0,0,-1,-2,6,2,-3.6,-1,-3.4,3,-11]),snow),'#a4562c');
    });
    const leg = (x, ph, far, hind) => {
      const paw = tele && !hind && !far, dx = charge ? (hind ? -10 : 12)+step*3*(far ? -1 : 1) : paw ? 4 : ph*step*2.6, up = paw ? 9+step*2 : charge ? (hind ? 4 : 7) : Math.max(0,ph*step)*2;
      const fx = x+dx, fy = -up, kx = x+dx*.45+(hind ? -3 : 2), ky = -14-up*.5;
      cel(Q(x-(hind ? 9 : 7),-30,[kx-(hind ? 8 : 6),ky-5,kx-4,ky],[fx-4,fy-5],[fx+4,fy-5],[fx+3.6,fy-9,kx+4.4,ky],[x+10,-22,x+(hind ? 9 : 7),-30]),far ? hideDeep : hide,() => {
        if (far) return;
        flat(Q(x-(hind ? 9 : 7),-30,[kx-(hind ? 8 : 6),ky-5,kx-4,ky],[fx-4,fy-5],[fx-.6,fy-5],[kx+1,ky,x+2,-30]),lit); C(kx-3.4,ky-6,kx-3,ky,fx-2.8,fy-7,pale,1.2);
      },ink);
      // Woolly cuff and a cloven hoof of storm-gold
      cel(U(E(fx-3.4,fy-7.4,3,2.6),E(fx+.4,fy-8,3.2,2.8),E(fx+3.8,fy-7.2,2.8,2.5)),far ? haze : wool,() => { if (!far) flat(U(E(fx-4,fy-8.6,2.2,1.4),E(fx,fy-9.4,2.4,1.4)),cream); },ink);
      cel(Q(fx-5,fy-5,[fx-7,fy-2,fx-6.4,fy],[fx+7,fy],[fx+7.6,fy-3,fx+5,fy-5],[fx,fy-3.6,fx-5,fy-5]),far ? hornDeep : horn,() => { if (!far) { flat(Q(fx-5,fy-4.4,[fx-6,fy-2,fx-5.6,fy-1],[fx,fy-1],[fx-1,fy-3.6,fx-5,fy-4.4]),hornLit); } L(fx+1.6,fy-4,fx+2,fy,ink,1.1); },ink);
      if (charge || paw) glint(fx-7,fy-1,2.4,spark);
    };
    if (charge) for (const [x,y,l] of [[-55,-16,16],[-56,-62,15],[-52,-71,14]]) { L(x,y,x+l,y,spark,1.8); L(x+4,y+2,x+l-2,y+2,haze,1); }
    leg(-19,-1,true,true); leg(19,1,true,false); leg(-26,1,false,true); leg(11,-1,false,false); // the fleece hangs over every thigh
    at(charge ? -1 : 0, tele ? 2 : charge ? -3+step : -Math.abs(step)*1.1, tele ? -.05 : charge ? .07 : step*.01, () => {
      // Bolt tail
      at(-43,-44,-.9+lag*.12,() => { zap(0,-5,0,.78); });
      // The thunderhead: dark anvil below, sunlit towers above. Each lobe carries its own light.
      const puff = lag*.5;
      const lobes = [[-30,-33,11,9],[-14,-29,13,9],[4,-28,13,9],[19,-31,11,9],[-37,-42,10,11],[24,-39,12,12],[-27,-53,14,13],[17,-55,14,13],[-9,-61+puff,17,14],[6,-64-puff*.6,13,11],[-14,-42,17,14],[7,-43,16,14]];
      cel(U(...lobes.map(l => E(...l))),storm,() => {
        lobes.forEach(([x,y,rx,ry],i) => {
          const low = i < 4;
          flat(E(x,y,rx,ry),low ? storm : haze);
          flat(E(x-rx*.1,y-ry*.13,rx*.88,ry*.86),low ? haze : wool);
          if (low) return flat(E(x-rx*.2,y-ry*.4,rx*.56,ry*.4),wool);
          flat(E(x-rx*.2,y-ry*.3,rx*.68,ry*.62),bright);
          flat(E(x-rx*.32,y-ry*.5,rx*.36,ry*.28),cream);
        });
        // Wool curls
        for (const [x,y,k] of [[-31,-48,1],[-15,-38,1.15],[8,-39,1.05],[-11,-59,1.1],[15,-56,.95],[-21,-31,.8],[6,-29,.8]]) { C(x-4*k,y+2*k,x-3*k,y-5*k,x+2*k,y-3*k,haze,1.3); C(x+2*k,y-3*k,x+5*k,y+1*k,x+.6*k,y+1.4*k,haze,1.3); }
        // Lightning crawling inside the cloud
        const lines = [[[-34,-34,-27,-40],[-27,-40,-29,-44],[-29,-44,-20,-50]],[[2,-30,9,-35],[9,-35,6,-40],[6,-40,17,-47]],[[-12,-52,-5,-56],[-5,-56,-7,-61],[-7,-61,3,-69]],[[-18,-22,-11,-28],[-11,-28,-13,-32],[-13,-32,-4,-37]]];
        const lit2 = tele ? lines : charge ? [lines[f%4],lines[(f+2)%4]] : [lines[f]];
        for (const l of lit2) { for (const s of l) L(...s,gold,3); for (const s of l) L(...s,snow,1.3); }
      },ink);
      zap(-10,-44,.1,1.02);

      at(charge ? 27 : 30, -52+(charge ? 10 : tele ? -2 : 0), (charge ? .42 : tele ? -.12 : 0)+lag*.022, () => {
        // Horns grow ring by ring, tip first, so every ridge overlaps the last
        const curl = (x, y, k, far) => at(x,y,0,() => {
          sc(k);
          for (let i = 0; i <= 17; i++) {
            const t = i/17, a = 5.5-5.9*t, r = 5.4+8.6*Math.pow(t,1.15), w = 1.5+5.2*Math.pow(t,.8);
            const X = -Math.sin(a)*r, Y = -Math.cos(a)*r*.96;
            cel(E(X,Y,w,w),far ? hornDeep : horn,() => {
              if (far) return flat(E(X-w*.3,Y-w*.3,w*.6),'#bd7432');
              flat(E(X-w*.24,Y-w*.28,w*.74),hornLit); flat(E(X-w*.42,Y-w*.46,w*.34),cream); if (Y > 3) flat(E(X+w*.4,Y+w*.5,w*.5),hornDeep);
            },ink);
          }
        });
        at(11,-8,0,() => { sc(-.6,.74); curl(0,0,1,true); });
        // Far ear, then a long noble face
        cel(Q(8,-7,[17,-13,20,-7],[16,-2,8,-2]),hideDeep,undefined,ink);
        cel(Q(-9,-8,[-6,-17,4,-16],[13,-15,14,-5],[15,0,21,4],[25,8,22,14],[18,19,11,17],[3,15,-2,9],[-10,4,-9,-8]),hide,() => {
          flat(Q(-8,-8,[-5,-16,4,-15],[11,-14,11,-5],[12,1,18,5],[21,8,16,10],[6,7,0,5],[-8,2,-8,-8]),lit);
          flat(Q(-1,-13,[5,-15,9,-10],[9,-3,14,3],[16,6,12,5],[4,-1,-1,-13]),pale);
          C(1,10,8,16,16,16,hideDeep,1.6);
        },ink);
        // Pale muzzle, flared nostrils, a mouth set hard
        flat(Q(10,8,[13,2,20,4],[25,7,22.6,13],[18,18,12,16],[7,13,10,8]),lit); flat(Q(12,6,[16,3,20.4,5],[23,8,21,9.6],[16,10,12,6]),pale);
        flat(Q(18.4,6.4,[21.6,6,21.6,9],[19.4,9.4,18.4,6.4]),ink); flat(Q(14,7.4,[16.6,7,16.8,10],[14.4,10,14,7.4]),ink);
        C(9,14.4,13,11.6,17.4,13,ink,1.5); C(17.4,13,20,12.6,22,11.2,ink,1.5); L(17.4,10.6,17.4,13,ink,1);
        // Beard of wool, forelock of cloud
        cel(Q(5,14,[4,20,7,26],[10,23,11,20],[13,23,16,22],[16,18,15,16],[10,17,5,14]),wool,() => flat(Q(5,14,[5,19,7.4,24],[10,19,10,16]),bright),ink);
        // Eye: storm light under a straight, hard brow
        flat(Q(2,-7.6,[9,-7.4,12.4,-2.6],[10,2,5.4,1.2],[1.6,-1,2,-7.6]),ink);
        flat(Q(3.2,-5.8,[8.4,-5.6,11,-2.4],[9.4,.8,5.8,.2],[3,-1.4,3.2,-5.8]),tele || charge ? spark : '#ffae2e');
        flat(Q(3.8,-2.6,[7,-1.6,10.6,-2.4],[9,.6,5.8,.2],[4,-.8,3.8,-2.6]),tele || charge ? snow : '#fff0a0');
        if (!tele && !charge) flat(E(7.6,-2.8,1,2.3),ink);
        flat(E(5,-4.2,1.2),snow);
        cel(Q(-.6,-10.6,[7,-10.6,14.4,-4],[12.4,-3,11,-3.8],[6,-7.6,-.6,-7.4]),hideDeep,undefined,ink);
        curl(-9,-2,1.04,false);
        cel(U(E(-7,-14.6,6.4,5.6),E(1,-17,7,6),E(8.6,-13.6,5,4.4)),haze,() => { for (const [x,y,r] of [[-8,-16,5],[0,-18.6,5.6],[8,-14.8,3.6]]) flat(E(x,y,r,r*.8),bright); for (const [x,y] of [[-9,-17.6],[-1,-20.6]]) flat(E(x,y,2.2,1.2),cream); },ink);
        glint(-20,-11,3.2,tele ? spark : snow);
        // A near ear pokes through the coil
        cel(Q(-8,1,[-15,3,-17,9],[-10,10,-5,5]),hide,() => flat(Q(-8,3,[-13,4,-15,8],[-10,8,-7,5]),'#b56a8c'),ink);
        if (tele) for (const l of [[-12,-19,-6,-25,-9,-27,-1,-34],[10,-18,13,-25,10,-27,17,-34]]) for (const [c,w] of [['#4b8fd8',3.2],[snow,1.4]]) { L(l[0],l[1],l[2],l[3],c,w); L(l[2],l[3],l[4],l[5],c,w); L(l[4],l[5],l[6],l[7],c,w); }
        if (charge) for (const s of [[17,-11,23,-7,21,-2],[15,20,20,22,24,18]]) { L(s[0],s[1],s[2],s[3],spark,2); L(s[2],s[3],s[4],s[5],spark,2); }
      });
    });
  },
  // Auldcinder. The neck, folded wing and jaw settle at different rates as the guardian lies down.
  dragon(f, pose) {
    const air = pose === 'fly', inhale = pose === 'tele', tired = pose === 'daze', sleep = pose === 'sleep';
    const rest = sleep ? (f + 1) / 4 : 0, bow = sleep ? .62 + .38 * rest : tired ? .62 : 0;
    const beat = [0, 1, 0, -1][f], lift = air ? 6 : sleep ? -8 * rest : beat * (inhale ? 2 : 1);
    const ink = '#401f38', wine = '#72263c', red = '#b83b31', copper = '#ec6033', rim = '#ffab50';
    const bone = '#ffebaf', brass = '#f5a337', fire = '#fffbb8', shade = '#913244';
    const plate = { ol: ink, hi: 1, sh: 2.5, shc: wine, shf: .6 };
    const horn = (x,y,r) => at(x,y,0,()=>{
      sc(r);
      fill(Q(3,2,[-12,2,-24,-17],[-13,-10,-1,-10],[5,-5,3,2]), '#d48347', { ol: ink, hi: 1, in:()=>{
        fill(Q(-25,-18,[-11,-6,4,-11],[3,-6],[-10,-2,-25,-18]), bone, off);
        for (const a of [-10,-5,0]) C(a,-11,a+2,-6,a-3,-1,'#9b543c',.9);
      } });
    });
    function wing(far) {
      const flap = air ? [1.12,.7,.3,.82][f] : .88 - bow*.47 + beat*.04;
      at(far ? 3 : -6,-36-(far ? lift : 0),far ? .32 : 0,()=>{
        sc(far ? .83 : 1, flap);
        fill(Q(0,0,[5,-26,-16,-46],[-24,-53,-52,-54],[-38,-47,-52,-30],[-41,-31,-48,-14],[-32,-21,-32,-6],[-17,-15,0,0]),far ? wine : red, {ol:ink,sh:3,in:()=>{
          for (const [x,y] of [[-52,-54],[-52,-30],[-48,-14],[-32,-6]]) {
            fill(Q(-16,-42,[x+6,y-9,x,y],[-31,-35,-16,-42]),far ? shade : '#ff8940',off);
            C(-16,-43,-33,-34,x,y,ink,2.6);
            C(-16,-44,-33,-35,x,y-1,far ? shade : copper,1.4);
          }
          fill(Q(-1,1,[-24,-22,-19,-45],[-15,-52,-2,-42]),wine,off);
        }});
        fill(Q(0,2,[-2,-28,-19,-43],[-33,-51,-54,-53],[-21,-57,-13,-48],[10,-32,5,-4]),far ? shade : copper,plate);
        fill(Q(-18,-44,[-24,-51,-17,-60],[-18,-53,-10,-47]),bone,{ol:ink});
        for (let i=0;i<3;i++) fill(Q(-3-i*2,-8-i*6,[-15-i*2,-10-i*6,-16-i*2,-21-i*6],[-6-i*2,-20-i*6,-3-i*2,-8-i*6]),far ? shade : red,plate);
      });
    }
    wing(true);
    const tip = -28 - lift - [2,0,-2,0][f] + rest*2;
    fill(Q(-16,-35-lift,[-41,-12,-49,-16],[-57,-16,-56,tip],[-66,tip+21,-41,-6],[-26,-3,-12,-16]),red,{...plate,in:()=>{
      C(-57,tip,-59,4,-23,-16,rim,4);
      for(let i=0;i<4;i++) L(-49+i*5,-19,-51+i*5,-10,wine,1.3);
    }});
    fill(Q(-56,tip+4,[-69,tip-5,-60,tip-18],[-60,tip-11,-56,tip-10],[-52,tip-13,-53,tip-20],[-43,tip-7,-56,tip+4]),copper,{ol:ink,in:()=>{
      fill(Q(-56,tip+5,[-63,tip-5,-55,tip-9],[-54,tip-4,-51,tip-5],[-52,tip,-56,tip+5]),fire,off);
    }});
    function paw(x,far) {
      at(x,air ? -9+beat*2 : 0,air ? .4 : 0,()=>{
        fill(Q(-8,-14,[-11,-22,0,-22],[9,-21,6,-13],[5,-8],[13,-6,10,0],[-5,0],[-10,-2,-8,-14]),far ? wine : red,plate);
        if (!far) for (const v of [-17,-13]) C(-6,v,-2,v+4,5,v-1,rim,1.2);
        for (const u of [-3,2,7]) fill(Q(u-2,0,[u-3,-5,u,-6],[u+4,-5,u+4,0]),far ? '#cf8558' : bone,{ol:ink,sh:1.5});
      });
    }
    paw(-11,true); paw(28,true);
    at(0,-lift,0,()=>{
      const nx = 26 + bow*10 - (inhale ? 6 : 0), ny = -58 + bow*34 - (inhale ? 9 : 0);
      fill(Q(-35,-22,[-27,-51,0,-45],[10,-44,nx-13,ny],[nx+9,ny-3],[39,-10,10,-7],[-28,-3,-35,-22]),red,{...plate,sh:4,in:()=>{
        fill(Q(-14,-6,[21,-31,nx-4,ny],[nx+16,ny-2],[42,-1,2,-3]),inhale ? '#ffdc68' : rim,off);
        for(let i=0;i<7;i++) C(2+i*2,-12-i*6,16+i,-7-i*6,36,-12-i*6,'#be5130',1.6);
      }});
      wing(false);
      fill(E(-22,-20,14,13),red,{...plate,in:()=>{
        for(const [x,y] of [[-30,-24],[-23,-26],[-17,-22],[-26,-18]]) C(x-3,y-2,x,y+3,x+3,y-2,rim,1.2);
      }});
    });
    paw(-23,false); paw(10,false);
    // A dark woven cord and the first bell, split from the lip.
    at(23,-32-lift+bow*8,.1*beat-.28*bow,()=>{
      C(-17,-12,-10,0,3,1,ink,4); C(-17,-12,-10,0,3,1,'#59b8b2',1.8);
      fill(E(4,0,3.2),brass,plate); fill(E(5,15,3),brass,plate);
      fill(Q(-5,13,[-2,10,-2,6],[4,-3,10,6],[10,10,14,13],[4,17,-5,13]),brass,{...plate,in:()=>{
        fill(E(2,7,2,4),bone,off); C(-5,11,5,14,14,10,fire,1.6);
        L(7,15,5,10,ink,1.6); L(5,10,8,9,ink,1.4); L(8,9,6,5,ink,1.4);
      }});
    });
    const hx = 28+bow*9-(inhale ? 6 : 0), hy = -59-lift+bow*34-(inhale ? 8 : 0);
    at(hx,hy,inhale ? -.24 : bow*.19,()=>{
      horn(10,-10,.84);
      for(const [x,y] of [[-9,-10],[-14,-3],[-15,5]]) {
        fill(Q(x+8,y+8,[x-9,y+7,x-16,y-5],[x-6,y-2,x+3,y-8]),copper,plate);
      }
      fill(Q(-15,5,[-21,-12,-5,-17],[10,-22,17,-5],[22,12,4,15],[-9,17,-15,5]),copper,plate);
      horn(-10,-9,1.15);
      fill(Q(-10,-4,[-19,-14,-29,-9],[-21,-6,-19,0],[-17,3,-10,-4]),red,plate);
      C(-23,-8,-18,-8,-14,-4,rim,1.4);
      const gape = inhale ? 8+beat : tired ? 3 : 0;
      fill(Q(0,7,[23,4],[22,15+gape,11,15+gape],[1,16+gape,0,7]),bone,{ol:ink,sh:2});
      if (gape) {
        fill(Q(3,6,[23,3],[20,11+gape,15,11+gape],[7,10+gape,3,6]),wine,{ol:ink});
        fill(E(16,9+gape*.55,5,gape*.55),inhale ? fire : '#ff8462',off);
      }
      fill(Q(5,1,[11,0,17,-3],[26,-6,26,3],[27,9,18,10],[7,11,3,7]),'#ff8950',{...plate,in:()=>{
        fill(E(21,1,2.1,1.6),wine,off); L(16,-1,19,-2,bone,1.5);
      }});
      if(!sleep) fill(P([8,9,12,10,10,14]),bone,{ol:ink});
      fill(Q(-14,2,[-5,6,1,5],[-3,13,-13,15],[-11,12,-10,10],[-16,10,-19,5],[-14,6,-14,2]),rim,plate);
      if(tired || sleep) C(-5,-3,0,2,6,-4,ink,2.4);
      else {
        fill(E(1,-4,6.2,6.8),'#fff6bd',{ol:ink,sh:1.5});
        fill(E(2,-4,4.8,6),'#ffab25',off); fill(E(3,-5,2.7,5.6),ink,off);
        fill(E(1,-7,1.9),'#fff',off); fill(E(4,-2,.85),fire,off);
      }
      fill(Q(-11,-8,[-6,-16,2,-12],[7,-9,9,-10],[7,-6,2,-8],[-5,-11,-11,-8]),bone,{ol:ink,sh:1.2});
      fill(P([9,-15,13,-12,11,-7,7,-11]),'#61e4d2',{hi:1});
      for(const [x,y] of [[-10,-3],[-7,1],[-4,4]]) fill(E(x,y,1),bone,off);
    });
  },
};
// Palette cousins reuse a painter with the hue turned: [degrees, saturation factor, lightness shift].
function tint([turn, sat = 1, light = 0]) {
  const memo = new Map();
  return v => {
    let o = memo.get(v);
    if (o !== undefined) return o;
    const r = (v & 255) / 255, g = (v >> 8 & 255) / 255, b = (v >> 16 & 255) / 255, max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
    let h = !d ? 0 : max === r ? (g - b) / d % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = ((h * 60 + turn) % 360 + 360) % 360;
    const l2 = Math.min(1, Math.max(0, l + light)), c = (1 - Math.abs(2 * l2 - 1)) * Math.min(1, (d ? d / (1 - Math.abs(2 * l - 1) || 1) : 0) * sat);
    const x = c * (1 - Math.abs(h / 60 % 2 - 1)), m = l2 - c / 2, q = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    o = ((v >>> 24 << 24) | (Math.round((q[2] + m) * 255) << 16) | (Math.round((q[1] + m) * 255) << 8) | Math.round((q[0] + m) * 255)) >>> 0;
    memo.set(v, o);
    return o;
  };
}
// The four regional cousins carry different shapes even in silhouette.
function regionalMarks(type, f, pose) {
  const b = [0,1,0,-1][f], ice = '#96edff', line = '#423c79';
  const crystal = (x,y,a,k) => at(x,y,a,() => {
    sc(k);
    fill(P([-3,0,-4,-5,0,-12,4,-5,3,0]), '#4385d8', { ol: line, in: () => {
      fill(P([-4,-5,0,-12,0,0,-3,-1]),ice,off);
      L(-2,-5,0,-10,'#ffffff',1.1);
    } });
  });
  if(type==='brine') at(0,b-5,0,()=>{
    for (const side of [-1,1]) at(side*7,-32,side*.35+b*.09,()=>{
      for(const [x,y] of [[0,-9],[4,-6],[-3,-5]]) {
        L(0,1,x,y,'#6e365a',3.6); L(0,1,x,y,'#ff9580',2);
        fill(E(x,y,1.45),'#ffe2b3',off);
      }
    });
    fill(E(0,-33,3.4),'#fff4b7',{ol:'#267c73',in:()=>D(-1,-35,'#ffffff',2,2)});
  });
  if(type==='snowpuff') at(0,[0,-1,-2,-1][f],0,()=>{
    fill(U(E(-1,-22,4.6,2.4),E(4.6,-23.4,4.6,3.6),E(9.4,-21.6,3.6,2.2)), '#fcffff',{ol:'#45538c',shc:'#b5e3ff'});
    for(const a of [0,1.047,2.094]) L(-5-Math.cos(a)*3,-9-Math.sin(a)*3,-5+Math.cos(a)*3,-9+Math.sin(a)*3,'#ffffff',1.25);
  });
  if(type==='sleet') {
    crystal(-8,-19,-1.02+.12*b,1.04); crystal(-6,-25,-.5+.09*b,.95);
    crystal(-13,-9,-1.3+.1*b,.75);
  }
  if(type==='glasscrag') {
    crystal(-9,-28+(f&1),-.58,1.46); crystal(-1,-31+(f&1),.13,1.8);
    crystal(9,-32+(f&1),.71,1.16); crystal(-14,-22+(f&1),-1.05,.9);
  }
  // 3-Element Reuse Pilot silhouettes: acid bubbles, ore seams, and solar halos.
  if (type === 'venompuff') at(0, [0, -1, -2, -1][f], 0, () => {
    fill(E(-12, -19, 3.2), '#8cf652', { ol: '#254a1a', in: () => D(-13, -20, '#f0ffd0') });
    fill(E(-15.4, -13, 2.5), '#b86cff', { ol: '#381e54', in: () => D(-16, -14, '#f4dcff') });
    fill(E(-17, -22 - (f & 1), 2), '#9cff62', { ol: '#254a1a' });
  });
  if (type === 'blightspore') at(0, b, 0, () => {
    for (const [x, y, r, c] of [[-10, -32, 2.4, '#8ef552'], [-1, -37 - (f & 1), 2.8, '#b86eff'], [8, -34, 2.2, '#8ef552']]) {
      fill(E(x, y, r), c, { ol: '#24471d', in: () => D(x - 1, y - 1, '#eeffc8') });
    }
  });
  if (type === 'mirebeetle') {
    at(9, -14.4, pose === 'exposed' ? .72 : 0, () => { // warts ride the wing case
      for (const [x, y, r] of [[-23, -4, 2], [-15.6, -8, 2.4], [-7.4, -7.6, 1.9]]) fill(E(x, y, r), '#b86eff', { ol: '#2d1c44', in: () => D(x - 1, y - 1, '#f0dcff') });
    });
    if (pose !== 'hurt' && pose !== 'exposed') fill(Q(19,-13,[26,-12,28,-19],[29,-11,22.6,-8.6]), '#8ef552', { ol: '#254b1b', in: () => C(21,-12,26,-12,27.4,-16,'#e0ffb0',1) });
  }
  if (type === 'terracrag') at(0, f & 1, 0, () => {
    for (const [x, y, a, s] of [[-9, -28, -0.5, 1.1], [0, -32, 0.1, 1.3], [9, -31, 0.65, 0.9]]) {
      at(x, y, a, () => { sc(s); fill(P([-3, 0, -4, -6, 0, -11, 4, -5, 3, 0]), '#d99246', { ol: '#47281a', in: () => L(-1, -4, 0, -9, '#ffe29c', 1.2) }); });
    }
  });
  if (type === 'shaleboar') at(-5, (f & 1)*.8 - (pose === 'exposed' ? 28 : 23), pose === 'exposed' ? -.24 : 0, () => { // riding the saddle
    tr(5, 23);
    for (const [x, y, h] of [[-15, -27, 6], [-8, -30, 9], [0, -30.5, 8]]) {
      fill(P([x - 3.5, y, x, y - h, x + 3.5, y]), '#c47b3a', { ol: '#3e2318', in: () => L(x, y - h + 1, x + 1, y - 1, '#ffe0a0', 1) });
    }
  });
  if (type === 'solmoth') at(2, -b*1.4 - 8, 0, () => {
    fill(E(0, -29, 7, 2.2), '#ffe87a', { ol: '#a86a18', in: () => fill(E(0, -29, 4.2, 1), '#fffbe0', off) });
    for (const s of [-1, 1]) D(s * 9, -29, '#fff9c4', 2, 2);
  });
  if (type === 'dawnwisp') at(0, b, 0, () => {
    at(1, -38, f * 0.2, () => {
      sc(.8);
      fill(P([0, -8, 2, -2, 8, 0, 2, 2, 0, 8, -2, 2, -8, 0, -2, -2]), '#ffe87a', { ol: '#a86a18', in: () => fill(E(0, 0, 2), '#ffffff', off) });
    });
  });
}
// mon(type, f, pose, big): f 0..3, or 0..7 for the cast; pose is '' | 'tele' | 'charge' (bosses) or a cast pose; big paints the elite size
function mon(type, f = 0, pose = '', big = false) {
  return spr(`m${type}${f}${pose}${big ? 'e' : ''}`, () => {
    const d = MON[type], art = d.art || type, e = big ? ELITE.size : 1, k = e * (d.cast || d.size || 1);
    const paint = fn => () => { sc(k,k); fn(); if (d.hue) { recolor(tint(d.hue)); regionalMarks(type, f, pose); } };
    if (d.cast) { const [w, h, ax, ay] = cast.box(art).map(v => Math.ceil(v * k * 1.14)); return sprite(w, h, ax, ay, paint(() => cast.paint(art, f, pose))); }
    if (art === 'dragon') return sprite(144,128,72,121,paint(() => MONART.dragon(f,pose)));
    const w = Math.round((wpx(d.w) + 34) * e), h = Math.round((wpx(d.h) + 44) * e);
    return sprite(w, h, w >> 1, h - Math.round(6 * e), paint(() => MONART[art](f, pose)));
  });
}

function alphaArt(art, f = 0, pose = '') { // showcase/ready painter for biome Alphas & boss props before MON wiring
  return spr(`al${art}${f}${pose}`, () => sprite(112, 112, 56, 104, () => MONART[art](f, pose)));
}

return { ...makeHeroes(kit), folk, mon, alphaArt, cast, EYE, WOOD, GOLD, off };
}

const actors = makeActors(kit, { MON, ELITE });
const { hero, folk, mon, alphaArt, cast: bellroot, SWING_F, RUN_F, IDLE_F } = actors; // bellroot: story figures and creatures with eight-frame cycles
