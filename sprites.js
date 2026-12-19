'use strict';
// Leafbound sprites, painted with the pixel kit in px.js. Each one faces right and stands on y = 0; the renderer mirrors it.

function makeActors(kit, { MON, ELITE }) {
const { wpx, mix, lt, dk, tr, sc, at, E, R, P, Q, BL, ARC, U, SUB, AND, DZ, fill, D, L, C, sprite, spr, recolor } = kit;
const cast = makeBellroot(kit); // the Beyond Bellhaven cast, painted by dungeons/art.js
const EYE = '#33252b', BLUSH = '#ff9a8f', WOOD = '#8a5a30', GOLD = '#f2c94c';
const off = { ol: false, sh: 0 }; // flat paint: no outline, no shadow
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
  mimic(f,pose) {
    const a=pose==='brace', b=[0,1,0,-1][f], iron='#26244a', red=a?'#ff633a':'#cc3d56';
    for (const s of [-1,1]) {
      fill(E(10*s,-4+s*b,7,3),iron);
      C(s*9,-16,s*26,-6+b,s*21,-20,iron,4);
      fill(E(s*21,-21+b,4),'#c77a42');
    }
    at(0,b,a?.12*b:0,()=>{
      fill(E(0,-36,6),GOLD); fill(E(0,-36,2.7),iron,off);
      fill(P([-17,-13,-9,-34,10,-34,18,-13]),red);
      fill(P([-13,-23,-10,-30,11,-30,14,-23]),'#fff1b4',off);
      fill(R(-18,-22,36,14,5),iron);
      for (const x of [-5,6]) {
        fill(E(x,-16,4,3.5),a?'#ff8d32':'#88fff4',off);
        eye(x,-18,4,pose,Math.sign(x));
      }
      fill(R(-21,-11,42,7,3),red); fill(R(-17,-10,34,2),GOLD,off);
      for(const x of [-11,-4,4,11]) fill(P([x-2,-8,x+2,-8,x,-3]),'#fff6d9',off);
      fill(E(0,-31,3.5),a?'#fff296':'#ff7859');
    });
  },
  rustguard(f,pose) {
    const rust='#bc573c', rim='#ffad55', iron='#343057', b=[0,1,0,-1][f], a=pose==='brace';
    for(const d of [-1,1]) fill(R(d*10-7,-10,15,9+d*b,3),iron);
    at(0,b,0,()=>{
      fill(R(-19,-32,36,24,6),'#88403c');
      for(let i=0;i<3;i++) fill(R(-15,-28+6*i,30,6,2),i===1?rust:iron);
      fill(E(0,-39,14,13),rust);
      fill(R(-8,-44,23,10,4),iron);
      for(const x of [-2,8]) {
        fill(E(x,-39,4),a?'#ff8141':'#ffec95',off);
        eye(x,-42,5,pose,1);
      }
      fill(R(-15,-48,29,4,2),rim); fill(R(-1,-53,5,6,1),rim);
      fill(E(-15,-26,10,9),rust); L(-23,-26,-9,-26,rim,2);
      fill(R(-25,-21,14,12,4),iron); fill(R(-25,-18,14,3),rim,off);
      const u=a?-19:b;
      L(13,-11,25,-28+u,iron,6); L(13,-11,25,-28+u,rim,2);
      fill(R(14,-35+u,21,15,3),iron); fill(R(17,-34+u,4,13),rust,off);
      fill(R(27,-34+u,5,13),rim,off); fill(E(24,-28+u,2),a?'#fff7b5':'#ff815a',off);
      fill(E(12,-16,6),rust);
    });
  },
  saltwisp(f,pose) {
    const b=[0,2,0,-2][f], a=pose==='brace';
    for(const s of [-1,1]) {
      fill(P([s*6,-24,s*22,-35+b*s,s*19,-17,s*13,-10]),'#568ee1');
      L(s*10,-18,s*20,-31+b*s,'#b3fffe',2);
    }
    fill(P([0,-40,15,-20,0,-3,-14,-20]),a?'#ffba93':'#81f6ff');
    fill(P([0,-39,3,-22,11,-21]),'#ffffff',off);
    fill(E(1,-18,12,7),'#375099');
    for(const x of [-4,5]) {fill(E(x,-18,3.7),'#fafdda',off);eye(x,-21,5,pose,1);}
    fill(P([-5,-9,1,-1,6,-10]),'#fff4b4');
    for (const s of [-1,1]) fill(E(15*s,-7+b*s,2.5),'#c4ffff');
  },
  stormjelly(f,pose) {
    const a=pose==='brace', b=[0,2,0,-2][f];
    for(let i=-2;i<=2;i++) {
      const x=i*6, u=(i%2?-1:1)*b*2, end=-5-(i*i);
      C(x,-24,x+u*2,-14,x-u,end,'#382477',4);
      C(x,-24,x+u*2,-14,x-u,end,'#d67eff',2);
      fill(E(x-u,end,2.3),'#79fffb');
    }
    fill(E(0,-29,20,15+b),'#905edd');
    fill(E(-5,-36-b,9,4),'#cca4ff',off);
    fill(E(-8,-37-b,3,2),'#fffaff',off);
    fill(R(-21,-28,43,10,5),'#61399c');
    for (const x of [-14,-7,0,7,14]) fill(E(x,-20,4,3),a?'#ffb163':'#98fafa');
    fill(E(2,-29,13,7),'#322653');
    for(const x of [-3,7]) {fill(E(x,-29,3.7),'#ffffff',off);eye(x,-32,5,pose,1);}
    fill(P([-1,-46,7,-46,2,-40,6,-40,-2,-33,0,-39,-5,-39]),GOLD);
  },
  tidemoth(f,pose) {
    const b=[0,4,0,-4][f], a=pose==='brace';
    for(const s of [-1,1]) {
      const x=s*(21+b);
      fill(Q(s*3,-19,[x,-49,x+s*2,-37],[x+s*7,-23,s*5,-13]),a?'#ffe4a4':'#4edbad');
      fill(E(s*14,-11,9,7),'#278d9e');
      fill(E(x,-30,4,6),'#32829b'); fill(E(x,-30,2,3),'#fef6ba',off);
      C(s*4,-27,s*4,-38,s*9,-38,'#262352',1.5); fill(E(s*9,-38,2),GOLD);
      fill(E(s*15,-11,4,3),'#83f7c5',off);
    }
    fill(E(0,-13,6,11),'#ef8363'); fill(E(0,-12,6,3),GOLD);
    fill(E(0,-21,11,10),'#fff1ac'); fill(E(2,-22,9,6),'#549e9d');
    for (const x of [-2,5]) {fill(E(x,-22,3.2),'#fffbea',off);eye(x,-25,5,pose,1);}
  },
  harbor(f,pose) {
    const iron='#182644', sea='#327687', brass='#d6853d', edge='#ffdd81';
    const open=pose==='open', hot=pose==='tele', lamp=open?'#94ffc2':hot?'#fff699':'#60e7ff', b=[0,2,0,-2][f];
    for(const s of [-1,1]) {
      fill(R(s*16-11,-28,22,24,5),sea);
      fill(R(s*16-12,-17,25,14,4),iron);
      fill(R(s*16-12,-11,27,7,2),brass);
    }
    at(0,b+(open?8:0),open?.09:0,()=>{
      for(const s of [-1,1]) {
        C(0,-51,54*s,-98,21*s,-94,iron,8);
        C(0,-51,54*s,-98,21*s,-94,brass,4);
      }
      fill(R(-26,-71,52,49,11),iron);
      for(let i=0;i<4;i++) fill(R(-22,-47+6*i,44,6,2),i%2?sea:brass);
      fill(R(-23,-98,46,38,13),brass); fill(R(-20,-93,40,30,8),iron);
      for(let i=0;i<8;i++) fill(R(-17+i*4.6,-89,3,19,1),lamp,off);
      fill(P([-29,-96,-7,-109,8,-109,29,-96]),'#2a556e');
      fill(R(-29,-98,58,5,2),edge); fill(E(0,-111,5),lamp);
      fill(R(-25,-68,50,8,3),brass); fill(E(4,-56,17),edge);
      fill(E(4,-56,14),sea); fill(E(4,-56,10),lamp);
      fill(E(5,-56,4,open?2:8),iron,off); fill(E(0,-61,3),'#fff9db',off);
      for(const s of [-1,1]) {
        const x=s*31, y=-57+(s===1&&hot?-15:0);
        fill(R(x-10,y,21,33,6),iron); fill(E(x,y,14,12),brass);
        fill(R(x-14,y-2,28,5,2),edge); fill(E(x,y,5),sea);
        fill(R(x-11,y+16,22,17,5),sea);
        for(let i=-1;i<=1;i++) fill(R(x+i*6-3,y+21,6,12,2),brass);
      }
      L(39,-80,39,-16,iron,7); L(39,-80,39,-16,edge,3);
      fill(E(39,-83,9),brass); fill(E(39,-83,5),lamp);
      C(24,-30,39,-8,52,-30,iron,7); C(24,-30,39,-8,52,-30,brass,4);
    });
  },
  kraken(f,pose) {
    const ink='#281744', dusk='#52337e', skin='#9e529d', coral='#ff9074', hot=pose==='tele', open=pose==='open';
    const b=[0,3,0,-3][f];
    for (const s of [-1,1]) for(let i=0;i<2;i++) {
      const x=(60+i*11)*s, y=-12-i*26+s*b;
      C(s*21,-71,107*s,-13-i*35,x,y,ink,24);
      C(s*21,-71,107*s,-13-i*35,x,y,skin,19);
      C(s*21,-71,99*s,-16-i*35,x,y,coral,7);
      fill(E(x,y,8),dusk); fill(E(x,y,4),coral);
    }
    at(0,b+(open?5:0),0,()=>{
      for (const s of [-1,1]) {
        fill(P([s*25,-118,s*75,-143,s*57,-106,s*80,-116,s*62,-79,s*26,-71]),skin);
        for(let i=0;i<4;i++) L(s*32,-94+i*6,s*(60+i*2),-127+i*11,coral,3);
      }
      fill(Q(-54,-73,[-73,-123,-4,-165],[61,-148,57,-77],[49,-38,0,-37],[-42,-37,-54,-73]),dusk);
      fill(Q(-48,-89,[-48,-130,-3,-157],[47,-139,48,-98],[9,-126,-48,-89]),skin,off);
      for(let i=-3;i<=3;i++) {
        const x=i*12, y=-128+Math.abs(i)*7;
        fill(E(x,y,6,7),dusk,off);fill(E(x,y,3,4),hot?'#ffb94f':'#78ebdc',off);
      }
      for (const s of [-1,1]) {
        fill(P([s*6,-83,s*45,-108,s*64,-99,s*42,-66,s*11,-62]),ink);
        fill(E(32*s,-83,19,14),hot?'#ff713b':'#ffba52');
        fill(E(32*s+4,-83,4,12),ink,off);fill(E(32*s+1,-89,3),'#fffbe6',off);
        L(s*12,-87,s*52,-98,dusk,7);
      }
      fill(E(0,-55,32,20),ink);
      for(let i=-2;i<=2;i++) fill(P([i*10-4,-65,i*10+4,-65,i*10,-55+(i%2)*3]),'#ffe7b8');
      fill(E(0,-103,20,hot?7:open?18:11),coral);
      fill(E(0,-103,14,hot?4:open?14:8),open?'#a6ffe2':'#fbd55b',off);
      fill(E(1,-103,open?8:4,hot?4:open?12:8),ink,off);
      fill(E(-3,-107,3),'#fffdf4',off);
      for(let i=-2;i<=2;i++) {
        const x=i*17;
        C(i*9,-49,x+b*3,-25,x,-17+Math.abs(i)*2,ink,14);
        C(i*9,-49,x+b*3,-25,x,-17+Math.abs(i)*2,skin,10);
        fill(E(x,-17+Math.abs(i)*2,4.2),coral);
      }
    });
  },
  glowfin(f, pose) {
    const flick=[0,1,0,-1][f], orange='#ff7342', lemon='#ffe674', lagoon='#266196', teal='#42decf';
    const flare=pose==='brace';
    at(-9,-12,.24*flick,()=>{
      fill(Q(1,0,[-9,-12,-19,-11],[-13,-4,-15,0],[-19,8],[-4,9,1,0]),orange,{ in:()=>{
        C(-17,-9,-10,-9,-4,-2,lemon,2.4);
        C(-6,0,-9,5,-16,6,'#ffb446',2.6);
        L(-15,-1,-10,-1,'#b23954',2);
      }});
    });
    fill(Q(-9,-18,[-14,-27,-18,-29],[-4,-30,5,-22],[1,-14]),orange);
    fill(E(1,-13,16,11),lagoon,{ in:()=>{
      fill(E(5,-8,14,7),'#ffe5ac',off);
      C(-12,-16,-2,-27,12,-19,teal,3);
      for(const x of [-10,-6,-2]) fill(E(x,-15,1.35,1.65),lemon,off);
    }});
    at(-2,-10,-.34*flick,()=>{
      fill(Q(1,-1,[-5,-6,-12,0],[-6,5,1,0]),teal);
      L(-9,0,-4,-1,'#c1fff1',1.5);
    });
    fill(E(9,-14,5.8,6.3),'#fff5d4');
    eye(9,-17,6,pose,1);
    blush(6,-8);
    fill(Q(13,-9,[19,-5,20,-11],[20,-6,15,-5],[11,-6]),orange);
    const tip=flare ? -38 : -33+2*flick;
    C(4,-23,6,tip-4,17,tip,'#252542',3.2);
    C(4,-23,6,tip-4,17,tip,teal,1.45);
    fill(E(18,tip,flare?6:4.6),orange);
    fill(E(18,tip,flare?4:2.7),lemon,off);
    fill(E(17,tip-1,1.4),'#fffadd',off);
  },
  kelpling(f, pose) {
    const hide=pose==='root', sway=[0,1,0,-1][f], jade='#17876f', mint='#68f2a5', seed='#ffe781';
    const frond=(x,y,angle,k)=>at(x,y,angle,()=>{
      sc(k,k);
      fill(Q(0,1,[-9,-8,-4,-13],[1,-16,-2,-23],[8,-19,5,-11],[1,-5,0,1]),jade,{ in:()=>{
        C(-4,-5,-5,-12,1,-14,mint,3);
        C(1,0,-2,-9,3,-14,'#8eef84',1.2);
      }});
    });
    const bud=(x,y)=>{ fill(E(x,y,3.4,4.1),'#ff8264'); fill(E(x-.3,y-.6,2.2,2.5),seed,off); };
    if(hide) {
      for(const s of [-1,1]) frond(2*s,-1,s*.72+sway*.09,.83);
      frond(0,-1,sway*.12,1.16);
      bud(-6,-9); bud(6,-6); return;
    }
    const hop=pose==='brace' ? 3 : -Math.abs(sway);
    for(const s of [-1,1]) {
      fill(E(s*7,-3,5,3),jade);
      frond(s*7,-9,s*(1.08+sway*.12),.84);
    }
    at(0,hop,0,()=>{
      frond(-5,-21,-.68+sway*.1,.9);
      frond(3,-24,.45+sway*.1,1.02);
      fill(Q(-13,-10,[-15,-26,0,-31],[17,-26,14,-12],[11,-4,1,-3],[-10,-4,-13,-10]),jade,{in:()=>{
        fill(E(3,-13,11,9),'#c2ffae',off);
        C(-13,-21,0,-35,14,-20,mint,4);
        for (const x of [-7,-2,3,8]) fill(E(x,-23,1.4),seed,off);
      }});
      for (const s of [-1,1]) {
        eye(2+s*5,-17,5,pose,s);
        blush(2+s*8,-11);
      }
      C(2,-11,3,-9,5,-11,'#304447',1);
      bud(-8,-27); bud(-2,-30);
    });
  },
  dunecrab(f, pose) {
    const soft = pose === 'exposed', step = [0,1,0,-1][f], coral = '#ff6954', claw = '#ed493e';
    const ivory = '#ffefb2', dark = '#38233e', turquoise = '#45b7b1';
    for (let i=0; i<6; i++) {
      const x = -14+i*5, foot = x+(i<3?-4:4)+step*(i%2?2:-2);
      fill(P([x-3,-9,foot-2,-5,foot,-1,foot+2,-4,x+4,-8]),i%2 ? coral : '#cc3648');
    }
    at(-3,soft ? 1 : -Math.abs(step),0,() => {
      fill(E(-2,-13,15,10),coral);
      fill(E(2,-10,11,5),ivory,off);
      // A weathered spiral shell, with two barnacles along the rim.
      fill(Q(-17,-9,[-22,-24,-10,-27],[4,-31,8,-16],[1,-11],[-9,-9]),'#28748b',{ in:()=>{
        C(-18,-12,-17,-30,-5,-25,turquoise,5);
        C(-16,-13,-13,-24,-6,-21,ivory,1.6);
        C(-6,-21,0,-15,-9,-14,ivory,1.6);
        C(-9,-14,-12,-16,-8,-18,ivory,1.6);
      } });
      for (const [x,y] of [[-16,-23],[-12,-26]]) {
        fill(E(x,y,2.8,2.6),ivory); fill(E(x,y-1,1.4,1),dark,off);
      }
      for (const side of [-1,1]) {
        const x=8+side*4, y=soft ? -14 : -23+side*step;
        L(x,-11,x,y,dark,4); L(x,-11,x,y,coral,2);
        fill(E(x,y,4,4.5),ivory); eye(x,y-2,4,soft?'hurt':pose,side);
      }
      // The large forward pincer folds clear of the belly when the crab is stunned.
      at(14,-8,soft ? 1.37 : pose==='brace' ? -.36 : .12+.07*step,() => {
        fill(Q(-3,1,[-8,-9,0,-15],[2,-9],[7,-17],[14,-11,10,-3],[6,3,-3,1]),claw,{ in:()=>{
          C(-3,-3,-5,-7,0,-13,'#ffab5d',3);
          L(3,-8,8,-16,ivory,2); L(-1,0,9,-3,'#a12547',2);
        } });
        fill(E(6,-6,1.6),'#ffbd66',off);
      });
    });
  },
  gullet(f, pose) {
    const white='#fff6dc', dusk='#384067', blue='#4a92ba', gold='#ffbd43';
    const folded=pose==='hurt', flap=folded ? -.38 : pose==='brace' ? 1.1 : [.28,.98,.25,-.55][f];
    const wing = (x,y,a,back) => at(x,y,a,() => {
      fill(Q(1,2,[-10,6,-18,-1],[-13,-2],[-22,-5],[-16,-6],[-25,-12],[-11,-11,0,-5]),back?dusk:blue,{in:()=>{
        L(-22,-10,-8,-8,dusk,3);
        C(-13,-8,-6,-6,-3,-4,white,2);
        L(-16,-4,-8,-3,'#99e2e0',1.7);
      }});
    });
    wing(5,-16,flap+.35,true);
    fill(P([-7,-11,-24,-17,-21,-10,-24,-7,-11,-7]),dusk);
    for (const x of [-8,0]) fill(P([x,-8,x+2,-1,x+7,-1,x+4,-7]),gold);
    fill(E(-2,-12,14,10),white,{in:()=>C(-15,-11,-4,-2,7,-8,'#8fc6de',4)});
    wing(-4,-15,flap,false);
    at(8,folded ? -10 : -19,pose==='brace' ? .26 : 0,() => {
      fill(Q(-8,3,[-12,-5,-16,-8],[-8,-7],[-11,-12],[-2,-10],[10,-9,10,3],[3,11,-8,3]),white);
      fill(Q(-8,-6,[-1,-11,7,-6],[9,-2],[2,-5,-8,-2]),dusk,off);
      fill(Q(-1,4,[5,17,14,5],[8,4]),'#ff7c40');
      fill(Q(1,2,[9,-1,17,5],[15,9],[13,6],[3,6,-1,4]),gold);
      L(5,3,11,4,'#ffeba0',1.4);
      eye(-2,-3,5,pose,-1); blush(-5,3);
    });
  },
  matriarch(f, pose) { // Bramble Matriarch (Whisperwood Lv 20 Alpha): braided root treant with crimson blossom crown & briar whips
    const bark = '#59333f', lit = '#8d534d', leaf = '#2f7f4e', hi = '#6cd262', rose = '#e84a68', pink = '#ff9bb4';
    const sway = [0, 1.5, 0, -1.5][f], up = pose === 'tele', open = pose === 'open';
    // Gnarled root legs
    for (const s of [-1, 1]) {
      const lx = s * 13 + (open ? 0 : s * sway * 0.8);
      fill(P([s * 6, -24, s * 17, -18, lx + s * 8, 0, lx - s * 4, 0, s * 3, -14]), bark, { sh: 2 });
      L(s * 9, -20, lx + s * 2, -2, lit, 1.6);
    }
    at(0, open ? 8 : -Math.abs(sway) * 0.6, open ? 0.14 : sway * 0.02, () => {
      // Twin thorny briar whip tendrils
      for (const s of [-1, 1]) {
        const wy = up ? -66 + s * sway * 2 : open ? -12 : -30 + s * sway * 2;
        C(s * 16, -42, s * 36, wy - 10, s * 40, wy + (up ? -8 : 12), '#1f4d36', 6);
        C(s * 16, -42, s * 36, wy - 10, s * 40, wy + (up ? -8 : 12), leaf, 3);
        for (const [tx, ty] of [[s * 28, wy - 4], [s * 37, wy + 2]]) fill(P([tx, ty - 4, tx + s * 4, ty, tx, ty + 3]), '#ffe07d', { ol: '#2b1b2e', sh: 0 });
      }
      // Braided bark torso with glowing amber heartwood core
      fill(P([-18, -16, -22, -48, -10, -64, 12, -64, 22, -46, 17, -16]), bark, { sh: 3, in: () => {
        for (const x of [-11, 0, 11]) L(x, -60, x + 2, -18, lit, 1.6);
      } });
      fill(E(3, -36, up ? 9.5 : 7.5, up ? 11.5 : 9.5), '#ff9c34', { ol: '#3b1c26', sh: 0 });
      fill(E(3, -37, up ? 6 : 4.5, up ? 7.5 : 6), '#fff3a8', off);
      // Mossy canopy shoulders
      for (const [cx, cy, r] of [[-18, -54, 11], [18, -54, 11], [0, -64, 14]]) {
        fill(E(cx, cy, r, r * 0.8), leaf, { sh: 2 });
        fill(E(cx + 2, cy - 3, r * 0.55, r * 0.45), hi, off);
      }
      // Bark mask face with fierce glowing amber eyes
      fill(E(4, -56, 12, 10), '#381e2b', { ol: '#22121d', sh: 0 });
      for (const ex of [0, 9]) {
        if (open) L(ex - 2, -56, ex + 2, -56, '#ffd26a', 1.6);
        else fill(E(ex, -57, 2.4, up ? 3.2 : 2.2), up ? '#fff6a6' : '#ffb842', off);
      }
      // Crown of crimson-rose bramble blossoms
      for (const [bx, by, br] of [[-11, -72, 6.5], [1, -78, 8], [13, -71, 6.5]]) {
        const dy = open ? 6 : 0;
        fill(E(bx, by + dy, br), rose, { sh: 1 });
        fill(E(bx - 1, by - 1.5 + dy, br * 0.55), pink, off);
        fill(E(bx, by + dy, 2.2), '#ffe684', off);
      }
    });
  },
  broodmother(f, pose) { // Gloom Broodmother (Glowcave/Moonfall Lv 30 Alpha): luminescent velvet moth-queen with lantern abdomen
    const deep = '#2b1c52', plum = '#5c3c9e', glowC = '#7fe8ff', lilac = '#d9b8ff', gold = '#ffe48a';
    const flap = [0, -1, 0, 1][f], up = pose === 'tele', open = pose === 'open';
    const hover = open ? 6 : -14 + flap * 3;
    at(0, hover, open ? 0.12 : 0, () => {
      // Four sweeping crescent moth wings with cyan moon-eyespots
      for (const s of [-1, 1]) at(s * 6, -46, s * (open ? 0.58 : up ? -0.35 : flap * 0.22), () => {
        // Upper wing
        fill(Q(0, 0, [s * 18, -28, s * 39, -18], [s * 38, 2, s * 18, 6], [s * 6, 4, 0, 0]), plum, { sh: 2, in: () => {
          fill(E(s * 24, -10, 7.5, 5.5), deep, off);
          fill(E(s * 24, -10, 4.8, 3.4), up ? '#fff5a6' : glowC, off);
          fill(E(s * 25, -11, 2), '#ffffff', off);
          L(s * 6, -4, s * 32, -16, lilac, 1.4);
        } });
        // Lower wing lobe
        fill(Q(0, 4, [s * 26, 4, s * 30, 19], [s * 16, 26, s * 4, 16], [0, 10, 0, 4]), deep, { sh: 1, in: () => {
          fill(E(s * 17, 15, 4), lilac, off);
          fill(E(s * 17, 15, 2), glowC, off);
        } });
      });
      // Glowing glass-lantern abdomen (pulsing with spore energy)
      fill(E(-2, -22, 13, 16), '#1f365c', { sh: 2 });
      fill(E(-2, -21, 9.5, 12), up ? '#fff49e' : glowC, { ol: '#1a2444', sh: 0 });
      fill(E(-3, -24, 4.5, 6), '#ffffff', off);
      for (const ry of [-28, -20, -13]) L(-13, ry, 9, ry, '#3b2868', 2);
      // Plush velvet thorax & cream-lilac collar ruff
      fill(E(2, -46, 14, 13), plum, { sh: 2 });
      for (let i = -2; i <= 2; i++) fill(E(2 + i * 5, -54, 5.5, 4.5), lilac, { sh: 1 });
      // Head, fierce glowing eyes & feathered antennae
      fill(E(5, -60, 10, 9), deep, { sh: 1 });
      for (const ex of [2, 10]) {
        if (open) L(ex - 2, -60, ex + 2, -60, gold, 1.6);
        else fill(E(ex, -61, 2.6, 3.2), up ? '#fff8b8' : glowC, off);
      }
      for (const s of [-1, 1]) {
        C(5 + s * 4, -67, 5 + s * 14, -80 + flap * 2, 5 + s * 20, -76 + flap * 2, gold, 2.2);
        fill(E(5 + s * 20, -76 + flap * 2, 2.4), glowC, off);
      }
    });
  },
  ironback(f, pose) { // Ironback Alpha (Ember Thicket/Stormridge Lv 40 Alpha): juggernaut with 3 peelable dorsal armor plates
    const hide = '#59373f', hot = '#ff7634', steel = '#586c88', rim = '#a6c4e2', tusk = '#fff1c4';
    const plates = pose === 'plate2' ? 2 : pose === 'plate1' ? 1 : (pose === 'open' || pose === 'plate0') ? 0 : 3;
    const step = [0, 2, 0, -2][f], tele = pose === 'tele';
    // Heavy iron-shod legs
    for (const [lx, ph] of [[-24, 1], [-10, -1], [10, 1], [24, -1]]) {
      const dx = tele ? 0 : ph * step * 1.4;
      fill(R(lx - 5 + dx, -18, 10, 18, 3), hide, { sh: 2 });
      fill(R(lx - 6 + dx, -5, 12, 5, 1.5), '#2c2538', { hi: 1 });
    }
    at(tele ? -3 : 0, tele ? 3 : -Math.abs(step) * 0.6, tele ? 0.08 : 0, () => {
      // Broad scarred boar torso (glows hot ember on the back as armor plates break off!)
      fill(E(0, -34, 34, 22), hide, { sh: 3, in: () => {
        if (plates < 3) { // exposed molten-ember hide where plates shattered
          fill(E(-6, -45, 22 - plates * 5, 9), hot, off);
          fill(E(-8, -46, 14 - plates * 3, 4.5), '#ffe88a', off);
        }
      } });
      // Up to 3 overlapping riveted iron dorsal plates (rear plate breaks first, then middle, then front!)
      const specs = [[8, -47, 15], [-6, -50, 16], [-20, -47, 14]]; // index 0 = front, 1 = mid, 2 = rear
      for (let i = plates - 1; i >= 0; i--) {
        const [px, py, pw] = specs[i];
        fill(P([px - pw, py + 14, px - pw * 0.8, py - 4, px + pw * 0.3, py - 9, px + pw, py + 6, px + pw * 0.6, py + 16]), i === 0 ? '#6e84a4' : steel, { hi: 2, sh: 2, in: () => {
          L(px - pw * 0.6, py - 2, px + pw * 0.2, py - 6, rim, 2);
          for (const rx of [-5, 3]) fill(E(px + rx, py + 5, 1.8), '#ffd574', off);
        } });
      }
      // Snout, glowing ember eye, and massive curved battle tusks
      fill(E(28, -32, 11, 10), '#7a4b4f', { sh: 2 });
      fill(E(34, -30, 5, 6), '#3c2330', off);
      fill(E(22, -39, 3.2, 2.6), plates === 0 ? '#fff6a6' : hot, { ol: '#241422', sh: 0 });
      fill(P([26, -26, 38, -28, 44, -44, 39, -34, 28, -32]), tusk, { sh: 1 });
      fill(P([20, -24, 31, -24, 35, -36, 30, -29, 21, -28]), '#e6d2a2', { sh: 1 });
      // Curly iron-ring tail
      C(-32, -34, -42, -40, -37, -46, '#2b2030', 3.5);
    });
  },
  frostclaw(f, pose) { // Frostclaw Alpha (Glass Pass/Starfall Crags Lv 50 Alpha): giant glacial wolf with prism-ice mane
    const coat = '#36588c', lit = '#6ca8df', ruff = '#dcf9ff', ice = '#8ceaff';
    const step = [0, 3, 0, -3][f], tele = pose === 'tele', leap = pose === 'charge';
    // Sweeping frosted plume tail
    at(-26, leap ? -34 : -28, (leap ? -0.2 : step * 0.05), () => {
      fill(Q(0, 0, [-14, -14, -22, -28], [-12, -22, -4, -10], [2, -4, 0, 0]), lit, { sh: 2 });
      fill(Q(-6, -8, [-14, -18, -20, -26], [-12, -20, -6, -12]), ruff, off);
    });
    // Muscular prowling wolf legs
    for (const [lx, ph] of [[-22, 1], [-10, -1], [12, 1], [24, -1]]) {
      const dx = leap ? (lx > 0 ? 9 : -9) : ph * step * 1.8, dy = leap ? -6 : 0;
      fill(P([lx - 4, -24 + dy, lx + 4, -24 + dy, lx + dx + 4, dy, lx + dx - 4, dy]), coat, { sh: 2 });
      fill(R(lx + dx - 5, -4 + dy, 10, 4, 1.5), ruff, { ol: '#25395c', sh: 0 });
    }
    at(leap ? 3 : 0, tele ? 5 : leap ? -8 : -Math.abs(step) * 0.5, tele ? 0.1 : leap ? -0.1 : 0, () => {
      // Lean wolf torso & frost-white chest ruff
      fill(E(-2, -32, 30, 15), coat, { sh: 3, in: () => fill(E(10, -29, 15, 11), ruff, off) });
      // Jagged prism-ice dorsal mane
      for (const [sx, sy, sh] of [[-16, -44, 16], [-4, -46, 22], [8, -48, 25], [18, -45, 18]]) {
        fill(P([sx - 6, sy + 5, sx - 2, sy - sh, sx + 6, sy + 5]), ice, { ol: '#244572', sh: 1 });
        fill(P([sx - 2, sy - sh, sx + 2, sy - sh * 0.3, sx - 1, sy + 4, sx - 5, sy + 4]), '#f4ffff', off);
      }
      // Fierce lupine head, swept crystal ears & glowing glacier eyes
      fill(E(24, -44, 14, 12), lit, { sh: 2 });
      fill(P([30, -45, 44, -41, 43, -34, 28, -35]), ruff, { sh: 1 });
      fill(P([16, -52, 11, -67, 24, -55]), coat, { sh: 1 });
      fill(P([24, -52, 22, -66, 32, -52]), lit, { sh: 1 });
      // Crystalline fangs & fierce frost-gold eye
      fill(P([36, -36, 38, -29, 41, -36]), '#ffffff', { ol: '#264470', sh: 0 });
      fill(E(28, -46, 3, tele ? 3.5 : 2.5), tele ? '#8cfffe' : '#ffe478', { ol: '#1a2748', sh: 0 });
    });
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
  bulwark(f, pose) {
    const down = pose === 'exposed', step = [0,1,0,-1][f], rim = '#ffe19a', dark = '#292c51';
    for (const x of [-13,-6,1,8]) {
      const dx = x % 2 ? step*2 : -step*2;
      L(x,-6,x+dx,-1,dark,3);
      D(x+dx-1,-2,'#e67447',3,1);
    }
    at(0,down ? 1 : -Math.abs(step),0,() => {
      // Three overlapping plates, with a warm, unarmoured belly facing the player when stunned.
      fill(E(-3,-9,14,6),'#bf593b');
      for (const i of [0,1,2]) {
        const x = -18+i*7, y = -13-i*3;
        fill(Q(x,-5,[x,y,x+9,y-3],[x+16,y-1],[x+8,-5]), ['#505382','#56769a','#73a0c1'][i], { in: () => {
          L(x+1,-6,x+7,-6,rim,2);
          C(x+1,-10,x+3,y-2,x+9,y-2,'#daf7ff',1.4);
          fill(E(x+5,-9,1.3),dark,off);
        } });
      }
      fill(E(11,-10,8,7),down ? '#ff9e55' : dark);
      for (const side of [-1,1]) {
        const x = 13+side*3;
        if (!squint(x,-11,down ? 'hurt' : pose,side,dark)) fill(E(x,-11,1.2,2),'#ffde5e',off);
      }
      // The visor swings off the face, leaving the eyes and jaw exposed.
      at(down ? 6 : 11,down ? -11 : -13,down ? -1.18 : pose === 'brace' ? .27 : 0,() => {
        fill(Q(-9,-6,[-3,-13,6,-7],[9,-2],[1,-3],[-1,4],[-6,5]),'#6596c1',{in:()=>{
          L(-6,-8,7,-5,'#d5f7ff',2);
          L(-4,-2,-3,3,'#ffcf63',2);
        }});
        fill(P([0,-6,7,-10,11,-15,10,-8,6,-4]),rim);
        if (!down) fill(P([-3,6,6,5,10,3,8,8,1,12,-4,10]),'#91bdd5');
      });
    });
  },
  cinder(f, pose) {
    const hop = [0,-2,-4,-1][f], dark = '#34223e', hot = '#ff6530';
    at(0,hop,0,() => {
      for (const s of [-1,1]) {
        fill(E(s*6,-2,3,2),'#ab3e37');
        at(s*7,-15,s*(pose==='hurt' ? 1.4 : .57+.24*hop),() => {
          fill(Q(0,0,[-6,-6,-2,-12],[3,-9,2,0]),'#ffa33e');
          L(0,-2,-1,-8,'#fff290',1.6);
        });
      }
      fill(E(0,-12,13,11),dark,{ in:()=>{
        for (const i of [0,1]) {
          const x=-11+i*5;
          fill(P([x,-22,x+3,-14,x+1,-12,x+5,-5,x+4,-11,x+6,-14]),hot,off);
        }
        C(-6,-20,-2,-23,4,-20,'#9c6b95',2);
        C(-6,-4,4,-1,12,-8,hot,1.5);
      }});
      for(const side of [-1,1]) {
        const x=5+side*3;
        if (!squint(x,-13,pose,side,'#ffdb59')) fill(E(x,-13,1.5,2.4),'#ffeb7c',off);
      }
      fill(E(6,-8,1.6),hot,off);
      fill(R(-4,-25,8,4,1),'#a34f41');
      C(0,-25,0,-30,-5,-29,dark,2.2);
      const x=-5+Math.sin(f*1.57);
      fill(Q(x,-27,[x-7,-29,x-4,-35],[x-2,-32],[x+2,-37],[x+1,-34,x+4,-32],[x+5,-28,x,-27]),hot);
      fill(E(x,-30,2,2.5),'#fff071',off);
    });
  },
  foam(f, pose) {
    // A buoyant tide-bubble creature that swells on its bob and bursts in seafoam.
    const hop = [0, -2, -4, -1][f], swell = [0, .5, 1.2, .4][f], deep = '#14496d', teal = '#34b9ce', foam = '#dffeff';
    at(0, hop, 0, () => {
      for (const s of [-1, 1]) {
        fill(E(s * 6, -2, 3.2, 2), '#1e6e8f');
        at(s * 11, -13, s * (pose === 'hurt' ? 1.15 : .38 + .18 * hop), () => {
          fill(Q(0, 0, [s * 7, -4, s * 8, 3], [s * 3, 6, 0, 2]), '#5ee2ea', { ol: deep });
          L(s * 1, 0, s * 5, 1, foam, 1.2);
        });
      }
      fill(E(0, -13, 13.5 + swell, 11.5 + swell * .7), teal, { ol: deep, in: () => {
        fill(E(-3, -16, 10, 7.5), '#7bf2f6', off);
        fill(E(-6, -19, 4.2, 2.3), '#ffffff', off);
        C(-10, -7, 0, -3, 11, -8, '#17678a', 2.4);
        fill(E(1, -11, 5.5, 4.2), '#b8ffff', off);
      } });
      // Frothy seafoam collar and swelling bubble crest on the crown.
      for (const [bx, by, r] of [[-9, -20, 3.2], [-3, -24 - swell * .6, 4.2], [4, -23, 3.6], [10, -19, 2.8]]) {
        fill(E(bx, by, r), foam, { ol: '#257c9c', sh: 0 });
        D(bx - 1, by - 1, '#ffffff');
      }
      fill(E(-4 + Math.sin(f * 1.57) * 1.4, -30 - swell, 2.6), '#b8fbff', { ol: '#257c9c', sh: 0 });
      D(-5 + Math.sin(f * 1.57) * 1.4, -31 - swell, '#ffffff');
      for (const side of [-1, 1]) {
        const x = 4.5 + side * 3.2;
        if (!squint(x, -13.5, pose, side, deep)) {
          fill(E(x, -13.5, 1.5, 2.3), deep, off);
          fill(E(x - .4, -14.4, .65), '#ffffff', off);
        }
      }
      blush(0, -9.5, '#ff9ea8'); blush(9, -9.5, '#ff9ea8');
      fill(E(5, -9.5, pose === 'hurt' ? 2.1 : 1.3, pose === 'hurt' ? 2.4 : 1.2), deep, off);
    });
  },
  salve(f, pose) {
    const beat = pose === 'brace' ? -.34 : pose === 'hurt' ? .85 : [0,.31,.5,.2][f];
    const leaf = '#149789', light = '#a8ffc3', snow = '#ffffde';
    for (const s of [-1,1]) {
      at(0,-14,-s*beat,() => {
        fill(Q(0,0,[s*19,-5,s*15,5],[s*13,13,s*6,8]),leaf);
        fill(E(s*11,4,2.6,2.3),'#ffe468',off);
      });
      at(0,-14,s*beat,() => {
        fill(Q(0,-2,[s*9,-19,s*19,-16],[s*24,-6,s*16,0],[s*12,5,0,1]),light,{in:()=>{
          fill(E(s*13,-7,6.5,6.5),leaf,off);
          D(s*13-4,-8,snow,8,2); D(s*13-1,-11,snow,2,8);
        }});
      });
      C(0,-19,s*2,-26,s*8,-26,'#336254',1.6);
      fill(E(s*8,-26,2),'#ffd866');
    }
    fill(Q(-4,-13,[0,-17,5,-13],[6,-4,0,-1],[-6,-5,-4,-13]),leaf);
    fill(E(0,-7,2.2,3.2),'#c9ff87',off);
    fill(E(1,-16,6.5,6),snow);
    for (const s of [-1,1]) {
      const x=2+s*3;
      if (pose === 'brace') C(x-1,-16,x,-14,x+1,-16,'#115962',1.3);
      else eye(x-1,-18,3.6,pose,s);
      blush(x-1,-13);
    }
    fill(P([-2,-22,1,-26,4,-22,1,-20]),'#69efa7');
  },
  fox(f, pose) {
    const step = [0, 1, 0, -1][f], coat = '#ef6a27', cream = '#fff0bf', dark = '#612940';
    at(-5, -8, pose === 'brace' ? -.52 : pose === 'hurt' ? .39 : -.23*step, () => {
      fill(Q(2, 2, [-18, 5, -15, -11], [-14, -16, -19, -18], [-3, -18, -3, -9], [0, -13], [4, -8, 2, 2]), '#c93a32', { in: () => {
        fill(E(-7, -10, 7.5, 10), '#ff962b', off);
        fill(Q(-20, -20, [-12, -14], [-10, -8], [-7, -12], [-3, -7], [-4, -18], [-14, -23]), cream, off);
      } });
    });
    for (const side of [-1, 1]) fill(R(side * (6 + 2 * step) - 2, -7, 5, 6 - side * step, 2), dark);
    at(1, -Math.abs(step), 0, () => {
      fill(E(-1, -8, 10, 6), coat);
      fill(Q(1, -11, [-2, -6], [0, -7], [4, -3], [8, -10]), cream);
      for (const side of [-1, 1]) at(3 + 7 * side, -20, side * (pose === 'hurt' ? 1.21 : pose === 'brace' ? .86 : .36+.08*step), () => {
        fill(Q(-5, 1, [-2, -11, 0, -11], [3, -10, 5, 1]), dark, { in: () => {
          fill(P([-4, 0, 0, -8, 4, 1]), '#ff8965', off);
          fill(P([-3, 1, 0, -5, 3, 1]), '#ffe7a4', off);
        } });
      });
      fill(Q(-8, -16, [-8, -24, 2, -25], [13, -26, 14, -16], [17, -15], [14, -10, 4, -9], [-6, -9, -11, -15]), coat, { in: () => {
        fill(Q(-13, -16, [-4, -17, 6, -12], [12, -17, 19, -16], [16, -6], [-9, -6]), cream, off);
        fill(P([2, -24, 5, -20, 7, -24, 6, -19, 4, -18]), '#ffbf4b', off);
        eye(0,-18,4,pose,-1); eye(10,-18,4,pose,1); blush(-3, -14); blush(12, -14);
        fill(E(7, -13, 1.25, 0.83), dark, off);
      } });
    });
  },
  shade(f, pose) {
    const sway = pose === 'brace' ? -1.8 : [0, 1, 0, -1][f], moon = '#caffff';
    for (let i = -2; i <= 2; i++) {
      const x = i * 5, y = -4 - (i * i % 3) * 2 + (i % 2 ? sway : -sway) * 2;
      C(x, -17, x - 5 + 3 * sway, y - 2, x + sway * 3, y, '#342378', 3.5);
      C(x, -17, x - 5 + 3 * sway, y - 2, x + sway * 3, y, '#ab9bff', 1.7);
      fill(E(x + sway * 3, y, 1.56), moon, off);
    }
    at(0, sway, pose === 'brace' ? -.24 : 0, () => {
      fill(E(1, -17, 12, 9), '#564499');
      for (const x of [-3, 6]) {
        if (squint(x,-15,pose,Math.sign(x),moon)) continue;
        fill(E(x, -15, 1.6, 2.6), '#362766', off);
        fill(E(x, -16, 1, 1.7), moon, off);
      }
      blush(-7, -13, '#f59dfe'); blush(8, -13, '#f59dfe');
      fill(Q(-17, -20, [-14, -35, 0, -35], [14, -35, 17, -20], [11, -16, 6, -20], [0, -16, -5, -20], [-11, -16, -17, -20]), '#7798f2', { in: () => {
        fill(E(-3, -29, 15, 7), '#71e0fa', off);
        fill(E(-6, -31, 4, 1.7), moon, off);
        for (const x of [-12, -9, 10]) fill(E(x, -24 + x % 2, 1.35), '#ead3ff', off);
        fill(SUB(E(2, -26, 5), E(4, -28, 4.4)), '#fff4ac', off);
      } });
    });
  },
  puff(f, pose) {
    const b = [0, -1, -3, -2][f], w = f & 1 ? -2 : 0, D2 = '#5a3d28';
    for (const side of [1,-1]) at(-1,-18+b,side*(pose === 'hurt' ? 1.51 : .32-w*.42),() => {
      fill(E(0,-5,3.1,6), '#eaf6ff', {ol:'#7390ba',shc:'#8fb6e8'});
      C(-1,-9,-2,-6,0,-2,'#ffffff',1.2);
    });
    fill(P([-11, -11 + b, -16, -9 + b, -11, -7 + b]), D2);
    fill(E(0, -11 + b, 12, 10), '#ffcf3a', { sh: 3, in: () => { for (const cx of [-3, 4]) fill(SUB(E(cx - 10, -11 + b, 12, 13), E(cx - 13, -11 + b, 12, 13)), D2, off); fill(E(-4, -17 + b, 4, 2), '#ffe98a', off); } });
    for (const x of [5, 9]) { eye(x, -14 + b, 4, pose, x === 5 ? -1 : 1); }
    blush(3, -9 + b); blush(10, -9 + b); D(7, -9 + b, D2);
    L(4, -20 + b, 5, -25 + b, D2, 0.6); fill(E(5.5, -26 + b, 1.3), D2, off); L(9, -19 + b, 12, -23 + b, D2, 0.6); fill(E(12.5, -24 + b, 1.3), D2, off);
    if (b === 0) { D(-5, -1, D2, 3, 1); D(3, -1, D2, 3, 1); }
  },
  beetle(f, pose) {
    const s = f & 1, G1 = '#52c25c', exp = pose === 'exposed';
    [-10, -3, 4].forEach((x, i) => { const o = (i ^ s) & 1 ? 1 : -1; L(x, -4, x + o, -1, '#26372f', 2); });
    const antenna = pose === 'hurt' || exp ? -3 : pose === 'brace' ? 5 : [0,2,1,-1][f];
    fill(E(12, -7, 6, 6), '#3d7256', { sh: 2 });
    for (const x of [11, 15]) { eye(x, -10, 3, exp ? 'hurt' : pose, x === 11 ? -1 : 1); }
    D(13, -5, '#26372f', 2, 1);
    for (const x of [12,15]) {
      const y = x-30+antenna;
      C(x,-12,x+2,y-2,x+6,y,'#26372f',1.2);
      fill(E(x+6,y,1.5),'#a7ed68',{ol:'#26372f'});
    }
    if (exp) fill(E(-2, -6, 12, 6), '#c8f09c', { sh: 1 });
    at(0, exp ? -3 : 0, exp ? -0.22 : 0, () => {
      fill(AND(E(-3, -3, 15, 15), R(-20, -20, 40, 17)), G1, { sh: 3, in: () => {
        L(-3, -18, -3, -3, dk(G1, 0.3)); fill(R(-20, -5, 40, 2), dk(G1, 0.28), off);
        for (const [x, y] of [[-10, -10], [4, -11]]) { for (const [i, j] of [[-2, 0], [2, 0], [0, -2]]) fill(E(x + i, y + j, 2), lt(G1, 0.5), off); D(x, y, '#ffffff'); }
      } });
    });
  },
  thorn(f, pose) {
    const b = f & 1, G1 = '#5cba5a';
    fill(E(-5, -1 - (f === 1 ? 1 : 0), 3, 2), '#6b4a2f'); fill(E(5, -1 - (f === 3 ? 1 : 0), 3, 2), '#6b4a2f');
    fill(P([-9, -10 + b, -17, -14 + b, -15, -6 + b]), '#3f9a45'); fill(P([9, -10 + b, 17, -14 + b, 15, -6 + b]), '#3f9a45');
    for (const a of [-2.0, -1.35, -0.7, 0.7, 1.35, 2.0]) at(0, -11 + b, a, () => fill(P([-2, -8, 2, -8, 0, -15]), '#e2ee9a', { sh: 0 }));
    at(0,-20+b,pose === 'hurt' ? -.88 : pose === 'brace' ? .52 : [0,.22,.04,-.22][f],() => {
      L(0,0,0,-6,'#2f7a3c',2);
      for (const [x,y] of [[-3,-7],[3,-7],[0,-10],[0,-5]]) fill(E(x,y,2.2),'#ff7fb0',{sh:0});
      fill(E(0,-7,1.9),'#ffdb4d',off);
    });
    fill(E(0, -11 + b, 11, 10), G1, { sh: 3, in: () => fill(E(-3, -16 + b, 4, 2), lt(G1, 0.4), off) });
    for (const x of [2, 7]) { eye(x, -14 + b, 3, pose, x === 2 ? -1 : 1); }
    L(0, -17 + b, 3, -16 + b, EYE); L(6, -16 + b, 9, -17 + b, EYE);
    if (pose === 'brace') fill(E(6,-8+b,2.1,2.5),EYE,off);
    else C(3,-7+b,5,-10+b,8,-7+b,EYE,1.1);
  },
  owl(f, pose) {
    const b = [0,-1,0,1][f], B1 = '#a9743f';
    const sweep = pose === 'brace' ? -1.21 : pose === 'hurt' ? .97 : [-.88,-.13,.76,.05][f];
    for (const side of [-1,1]) at(side*7,-16+b,side*sweep,() => {
      sc(side,1);
      for (let i=2;i>=0;i--) {
        const tip=17-3*i;
        fill(Q(0,3, [1,-4,tip,i*4-7], [tip-2,i*4+1,0,5]), i === 0 ? B1 : '#86523b');
        C(3,0,tip-4,i*4-1,tip-2,i*4-5,'#f6c57e',.86);
      }
    });
    fill(P([-9, -22 + b, -9, -31 + b, -3, -25 + b]), B1); fill(P([9, -22 + b, 9, -31 + b, 3, -25 + b]), B1);
    fill(E(0, -14 + b, 11, 13), B1, { sh: 3, in: () => { fill(E(1, -8 + b, 7, 8), '#f3dfb5', off); for (const [x, y] of [[-2, -8], [2, -6], [5, -9], [-1, -4], [4, -3]]) { D(x, y + b, '#c9a878', 2, 1); } } });
    for (const x of [-4,5]) {
      fill(E(x,-18+b,5,5),'#fff3d6',{sh:0,ol:dk(B1,.4)});
      if (squint(x+1,-18+b,pose,Math.sign(x))) continue;
      fill(E(x+1,-18+b,3,3),'#ffd23f',off);
      fill(E(x+1,-18+b,1.7),EYE,off);
      fill(E(x+.4,-18.7+b,.7),'#ffffff',off);
    }
    fill(P([-1, -15 + b, 3, -15 + b, 1, -11 + b]), '#ff9d2e', { sh: 0 });
    D(-5, -1 + b, '#ff9d2e', 3, 2); D(3, -1 + b, '#ff9d2e', 3, 2);
  },
  moth(f, pose) {
    const k = pose === 'hurt' ? 3 : pose === 'brace' ? -1 : [0, 1, 2.6, .7][f], W1 = '#f6e7b0';
    for (const s of [-1, 1]) {
      fill(BL([s * 2, -13, s * 12, -11, s * 11, -4 - k, s * 4, -7]), '#e6d08e', { sh: 1 });
      fill(BL([s * 2, -18, s * 13, -29 + k * 3, s * 18, -19 + k, s * 9, -12]), W1, { sh: 2, in: () => { fill(E(s * 11, -20 + k, 3, 3), '#ff9d2e', off); fill(E(s * 11, -20 + k, 1.5), '#5a3d28', off); } });
    }
    fill(E(0, -6, 4, 5), '#ffe27a', { ol: '#b58a2a' }); D(-1, -8, '#ffffff', 2, 2);
    fill(E(0, -15, 5, 6), '#f4ead0', { sh: 2 });
    for (const x of [-1, 3]) { eye(x, -18, 3, pose, x === -1 ? -1 : 1); }
    C(-1, -21, -4, -27, -7, -26, '#8a6a3a'); C(2, -21, 5, -27, 8, -26, '#8a6a3a');
  },
  spore(f, pose) {
    const b = f & 1, C1 = '#7a5fd0', S1 = '#f3e6d0';
    fill(E(-5, -1 - (f === 1 ? 1 : 0), 3, 2), '#c9b592'); fill(E(5, -1 - (f === 3 ? 1 : 0), 3, 2), '#c9b592');
    fill(R(-7, -15 + b, 14, 14, 5), S1, { sh: 2 });
    for (const x of [1, 6]) { eye(x, -10 + b, 3, pose, x === 1 ? -1 : 1); }
    blush(-2, -6 + b); blush(8, -6 + b); D(3, -5 + b, EYE, 3, 1);
    at(0,-13+b,pose === 'hurt' ? -.37 : pose === 'brace' ? .23 : [0,.1,0,-.1][f],() => {
      tr(0,13-b);
      fill(AND(E(0, -13 + b, 15, 15), R(-16, -29 + b, 32, 16)), C1, { sh: 3, in: () => {
        for (const [x, y, r] of [[-7, -19, 3], [4, -23, 2.5], [10, -17, 2], [-1, -16, 1.5]]) { fill(E(x, y + b, r), '#9ff3ff', off); D(x - 1, y - 1 + b, '#ffffff'); }
        fill(R(-16, -15 + b, 32, 2), dk(C1, 0.3), off);
      } });
    });
  },
  crag(f, pose) {
    const b = f & 1, S1 = '#8f89ad';
    fill(R(-11, -5 - (f === 1 ? 1 : 0), 8, 5, 2), dk(S1, 0.3)); fill(R(4, -5 - (f === 3 ? 1 : 0), 8, 5, 2), dk(S1, 0.3));
    fill(P([-9, -28 + b, -13, -40 + b, -5, -33 + b]), '#7fe3ff', { hi: 1 }); fill(P([-4, -33 + b, -2, -43 + b, 2, -34 + b]), '#a8f0ff', { hi: 1 });
    fill(E(-15, -12 + b, 4, 5), dk(S1, 0.15));
    fill(P([-14, -5, -16, -18 + b, -11, -29 + b, -2, -34 + b, 8, -32 + b, 15, -22 + b, 16, -9, 11, -4, -9, -4]), S1, { sh: 3, in: () => {
      fill(P([-11, -29 + b, -2, -34 + b, 8, -32 + b, 4, -27 + b, -6, -25 + b]), lt(S1, 0.3), off);
      L(-8, -20 + b, -4, -14 + b, dk(S1, 0.35)); L(-4, -14 + b, -7, -9, dk(S1, 0.35)); L(9, -12, 12, -7, dk(S1, 0.35));
    } });
    fill(R(1, -23 + b, 12, 7, 2), '#2a2440', { sh: 0 });
    for (const x of [3,9]) if (!squint(x+1.5,-19.5+b,pose,x===3 ? -1 : 1,'#a8fbff')) {
      D(x,-21+b,'#7fe3ff',3,3); D(x,-21+b,'#ffffff');
    }
    fill(E(16, -12 + (pose === 'brace' ? -9 : [0,3,0,-3][f]), 4, 5), S1);
  },
  golem(f, pose) {
    const b = f & 1, up = pose === 'tele', S1 = '#9aa0ad', C1 = '#7fe3ff';
    for (const [x, u] of [[-21, f === 1 ? 1 : 0], [6, f === 3 ? 1 : 0]]) fill(R(x, -17 - u, 15, 17, 3), dk(S1, 0.3), { sh: 3, in: () => { fill(R(x + 2, -15 - u, 11, 4, 2), dk(S1, 0.1), off); fill(R(x, -4 - u, 15, 1, 0), dk(S1, 0.5), off); } });
    for (const p of [[-24, -56, -30, -76, -15, -62], [-10, -63, -7, -82, 2, -65], [12, -62, 19, -77, 23, -59]]) fill(P(p.map((v, i) => i & 1 ? v + b : v)), C1, { hi: 2 });
    const arm = (s, col) => {
      const fist = (x, y) => fill(E(x, y, 9, 9), lt(col, 0.1), { sh: 3, in: () => { fill(E(x - 3, y - 5, 3.4, 1.7), lt(col, 0.4), off); for (const k of [-3, 0, 3]) L(x + k, y + 3, x + k, y + 6, dk(col, 0.32), 0.6); } });
      const rune = (x, y) => { fill(R(x - 2, y, 4, 10, 2), '#143848', off); fill(R(x - 1, y + 1, 2, 8, 1), C1, off); }; // a glowing seam on the forearm
      fill(E(s * 27, -49 + b, 10, 10), col, { sh: 3, in: () => { fill(E(s * 27 - 3, -54 + b, 4.5, 2.2), lt(col, 0.4), off); if (s > 0) { fill(E(30, -57 + b, 6, 3), '#4f9a58', off); fill(E(28.5, -58 + b, 2.8, 1.3), '#86d68a', off); } } });
      if (up) { fill(R(s * 27 - 5, -74 + b, 11, 24, 4), col, { sh: 2, in: () => rune(s * 27 + 0.5, -68 + b) }); fist(s * 28, -76 + b); }
      else { fill(R(s * 28 - 5, -46 + b, 11, 22, 4), col, { sh: 2, in: () => rune(s * 28 + 0.5, -41 + b) }); fist(s * 30, -20 + b); }
    };
    arm(-1, dk(S1, 0.2));
    fill(BL([-24, -50 + b, -18, -62 + b, 0, -66 + b, 20, -62 + b, 26, -50 + b, 24, -28, 16, -14, -16, -14, -24, -28]), S1, { sh: 4, in: () => {
      fill(P([-18, -62 + b, 0, -66 + b, 20, -62 + b, 12, -54 + b, -10, -53 + b]), lt(S1, 0.3), off);
      L(-14, -44, -8, -34, dk(S1, 0.35)); L(-8, -34, -13, -24, dk(S1, 0.35)); L(16, -30, 20, -22, dk(S1, 0.35));
      fill(E(-13, -58 + b, 8, 3.2), '#4f9a58', off); fill(E(-15, -59 + b, 3.6, 1.4), '#86d68a', off); // moss on the shoulder
      C(-16, -22, 0, -18, 17, -23, dk(S1, 0.3), 0.7);
      fill(E(4, -38 + b, 11, 11), dk(S1, 0.22), off); fill(E(4, -38 + b, 8, 8), '#143848', off); fill(E(4, -38 + b, 6, 6), C1, off); fill(E(4, -38 + b, 3.6), lt(C1, 0.5), off); fill(E(2.4, -40.4 + b, 2.2, 1.6), '#ffffff', off);
      for (const a of [0.6, 2.2, 3.8, 5.4]) L(4 + Math.cos(a) * 9, -38 + b + Math.sin(a) * 9, 4 + Math.cos(a) * 12.5, -38 + b + Math.sin(a) * 12.5, C1, 0.8);
    } });
    fill(R(-5, -80 + b, 24, 19, 6), lt(S1, 0.12), { sh: 3, in: () => { fill(R(-5, -80 + b, 24, 4.5), lt(S1, 0.36), off); L(14, -64 + b, 17, -62.5 + b, dk(S1, 0.35), 0.6); } });
    fill(R(1, -73 + b, 17, 7, 2), '#1b2434', { sh: 0, in: () => fill(R(1, -73 + b, 17, 1.6), '#33405c', off) });
    for (const x of [6, 14]) { fill(E(x, -69.3 + b, 2.4, 1.8), up ? '#ffffff' : C1, off); fill(E(x - 0.8, -69.9 + b, 0.8, 0.6), '#ffffff', off); }
    arm(1, S1);
  },
  wisp(f, pose) {
    const k = [0, 1, 2, 1][f], W1 = '#7fe9e0';
    fill(BL([-3, -7, -15, -4 - k, -23, -11 + k * 2, -12, -17, -6, -23]), '#5fd3cf', { sh: 2, shc: '#2a8fa8' });
    fill(P([0, -26, 3, -34 - k, 7, -26]), W1, { sh: 0 });
    fill(E(3, -16, 11, 12), W1, { sh: 4, shc: '#2a8fa8', in: () => fill(E(0, -20, 6, 5), '#d2fff8', off) });
    for (const x of [4, 10]) { eye(x, -18, 4, pose, x === 4 ? -1 : 1); }
    L(2, -22, 6, -20, EYE); L(9, -20, 13, -22, EYE); D(7, -11, EYE, 2, 2);
  },
  boar(f, pose) {
    const s = f & 1, B1 = '#8f6f5c', IR = '#a3acbb', exp = pose === 'exposed';
    [-15, -8, 6, 13].forEach((x, i) => { const u = (i ^ s) & 1; fill(R(x, -7 - u, 4, 7), '#4a3a34'); D(x, -1 - u, '#2a2020', 4, 1); });
    C(-20,-19,-26,-23,-24,-16+[0,4,1,-3][f],'#4a3a34',2);
    for (let i = 0; i < 6; i++) fill(P([-14 + i * 5, -27, -12 + i * 5, -34, -9 + i * 5, -27]), '#4a3a34', { sh: 0 });
    fill(E(-2, -17, 20, 13), B1, { sh: 4, in: () => fill(E(0, -8, 14, 4), lt(B1, 0.25), off) });
    at(0, exp ? -3 : 0, exp ? -0.16 : 0, () => {
      fill(P([-18, -22, -12, -30, 5, -31, 10, -24, 6, -19, -15, -18]), IR, { sh: 2, hi: 1, in: () => {
        for (const [x, y] of [[-12, -25], [-3, -27], [5, -25], [-8, -21], [2, -21]]) D(x, y, dk(IR, 0.45), 2, 2);
        if (exp) { L(-6, -30, -2, -21, '#2b1c24', 1.4); L(-2, -21, 3, -27, '#2b1c24', 1.2); }
      } });
    });
    at(9,-14,pose === 'brace' ? .27 : pose === 'hurt' || exp ? -.39 : [0,.08,0,-.08][f],() => {
      tr(-9,14);
      fill(P([9, -22, 8, -30, 15, -24]), dk(B1, 0.25));
      fill(E(15, -14, 10, 10), lt(B1, 0.1), { sh: 3 });
      fill(R(21, -14, 7, 8, 3), '#dfa690', { sh: 1 }); D(25, -12, '#6b3a34', 1, 2); D(25, -9, '#6b3a34', 1, 2);
      fill(P([18, -6, 21, -13, 23, -6]), '#fff8e8', { sh: 0 });
      eye(14, -18, 3, exp ? 'hurt' : pose, -1); L(12, -21, 17, -19, EYE);
    });
  },
  ram(f, pose) {
    const s = f & 1, low = pose === 'charge' ? 7 : pose === 'tele' ? 3 : 0, N1 = '#3b4466', W1 = '#f6eedd', H1 = '#e8b93a';
    [-27, -15, 8, 20].forEach((x, i) => { const u = (i ^ s) & 1; fill(R(x, -15 - u, 7, 15, 2), i & 1 ? N1 : dk(N1, 0.2), { sh: 2, in: () => { fill(R(x, -3.2 - u, 7, 3.4), '#1b2030', off); fill(R(x, -4 - u, 7, 0.8), lt(N1, 0.3), off); } }); });
    fill(E(-37, -27, 5.5, 5), W1, { sh: 2, shc: '#7a6a9a', shf: 0.3 });
    fill(U(E(-23, -31, 14), E(-8, -40, 16), E(10, -40, 15), E(23, -30, 13), E(0, -24, 23, 14), E(-27, -21, 10), E(24, -20, 9)), W1, { sh: 5, shc: '#7a6a9a', shf: 0.3, in: () => {
      for (const [x, y] of [[-20, -35], [-4, -45], [14, -43], [-28, -21], [6, -25], [-12, -23], [22, -25]]) C(x - 4, y, x, y - 5, x + 4, y, dk(W1, 0.25));
      for (const [x, y, r] of [[-23, -31, 14], [-8, -40, 16], [10, -40, 15], [23, -30, 13]]) fill(DZ(E(x - r * 0.3, y - r * 0.42, r * 0.5, r * 0.3), 0.75), '#ffffff', off); // light on the top of each tuft
      fill(P([-5, -42, -14, -29, -8, -29, -12, -18, 1, -33, -5, -33, 0, -42]), '#ffd23f', { sh: 0, ol: '#b58a2a', in: () => fill(P([-5, -42, -14, -29, -11.5, -29, -3, -41]), '#fff3a8', off) });
    } });
    at(33, -30 + low, low * 0.04, () => {
      fill(R(-8, -13, 19, 24, 7), N1, { sh: 3, in: () => fill(E(3, -10.5, 6, 2.6), lt(N1, 0.16), off) });
      fill(R(3, 2, 10, 9, 3), lt(N1, 0.22), { sh: 1, in: () => fill(R(3, 2, 10, 2), lt(N1, 0.4), off) }); fill(E(10.4, 5.6, 0.8, 1.2), '#1b2030', off); L(6.5, 8.6, 10.5, 8.6, '#1b2030', 0.6);
      fill(E(5.4, -3.8, 2.6, 2.3), pose ? '#ffffff' : '#ffd23f', { ol: '#1b2030', sh: 0 }); fill(E(5.9, -3.8, 0.9, 1.9), '#1b2030', off); fill(E(4.6, -4.8, 0.7), '#ffffff', off); L(1.6, -8.2, 9, -6.4, '#1b2030', 1); // a slit pupil under a heavy brow
      fill(ARC(-7, -8, 4, 12, -2.3, 2.9), H1, { sh: 2, hi: 1, in: () => { fill(ARC(-7, -8, 10, 11.2, -2.1, 1.4), lt(H1, 0.5), off); for (let a = -2.0; a < 2.8; a += 0.55) L(-7 + Math.sin(a) * 5, -8 - Math.cos(a) * 5, -7 + Math.sin(a) * 12, -8 - Math.cos(a) * 12, dk(H1, 0.3), 0.6); } });
      fill(P([-4, 3, 1, 1, 3, 6]), lt(H1, 0.2));
      if (pose === 'tele') for (const [x, y, u, v] of [[-18, -20, -23, -26], [8, -22, 12, -29], [-22, -2, -29, 0], [-6, -24, -5, -31]]) L(x, y, u, v, '#fff7c2', 2);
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
function regionalMarks(type, f) {
  const b = [0,1,0,-1][f], ice = '#96edff', line = '#423c79';
  const crystal = (x,y,a,k) => at(x,y,a,() => {
    sc(k);
    fill(P([-3,0,-4,-5,0,-12,4,-5,3,0]), '#4385d8', { ol: line, in: () => {
      fill(P([-4,-5,0,-12,0,0,-3,-1]),ice,off);
      L(-2,-5,0,-10,'#ffffff',1.1);
    } });
  });
  if(type==='brine') at(0,b,0,()=>{
    for (const side of [-1,1]) at(side*7,-32,side*.35+b*.09,()=>{
      for(const [x,y] of [[0,-9],[4,-6],[-3,-5]]) {
        L(0,1,x,y,'#6e365a',3.6); L(0,1,x,y,'#ff9580',2);
        fill(E(x,y,1.45),'#ffe2b3',off);
      }
    });
    fill(E(0,-33,3.4),'#fff4b7',{ol:'#267c73',in:()=>D(-1,-35,'#ffffff',2,2)});
  });
  if(type==='snowpuff') at(0,[0,-1,-2,-1][f],0,()=>{
    fill(U(E(-4,-18,5.6,3.5),E(1,-20,5,4.8),E(6,-19,4.5,3)), '#fcffff',{ol:'#45538c',shc:'#b5e3ff'});
    for(const a of [0,1.047,2.094]) L(-5-Math.cos(a)*3,-9-Math.sin(a)*3,-5+Math.cos(a)*3,-9+Math.sin(a)*3,'#ffffff',1.25);
  });
  if(type==='sleet') {
    crystal(-5,-18,-.91+.12*b,1.04); crystal(-4,-22,-.43+.09*b,.95);
    crystal(-12,-10,-1.3+.1*b,.75);
  }
  if(type==='glasscrag') {
    crystal(-9,-25+(f&1),-.58,1.46); crystal(-2,-27+(f&1),.21,1.8);
    crystal(7,-28+(f&1),.71,1.16); crystal(-5,-8,-.12,.9);
    for(const x of [4,10]) fill(E(x,-20+(f&1),1.65),'#68fffe',off);
  }
  // 3-Element Reuse Pilot silhouettes: acid bubbles, ore seams, and solar halos.
  if (type === 'venompuff') at(0, [0, -1, -2, -1][f], 0, () => {
    fill(E(-5, -20, 3.2), '#8cf652', { ol: '#254a1a', in: () => D(-6, -21, '#f0ffd0') });
    fill(E(5, -19, 2.5), '#b86cff', { ol: '#381e54', in: () => D(4, -20, '#f4dcff') });
    fill(E(1, -24 - (f & 1), 2), '#9cff62', { ol: '#254a1a' });
  });
  if (type === 'blightspore') at(0, b, 0, () => {
    for (const [x, y, r, c] of [[-7, -23, 2.4, '#8ef552'], [0, -27 - (f & 1), 2.8, '#b86eff'], [8, -22, 2.2, '#8ef552']]) {
      fill(E(x, y, r), c, { ol: '#24471d', in: () => D(x - 1, y - 1, '#eeffc8') });
    }
  });
  if (type === 'mirebeetle') at(0, b, 0, () => {
    fill(P([11, -11, 20, -19, 17, -11, 22, -12, 13, -7]), '#8ef552', { ol: '#254b1b' });
    for (const [x, y] of [[-8, -17], [0, -19], [6, -16]]) fill(E(x, y, 2), '#b86eff', { ol: '#2d1c44' });
  });
  if (type === 'terracrag') at(0, f & 1, 0, () => {
    for (const [x, y, a, s] of [[-8, -25, -0.45, 1.1], [2, -28, 0.25, 1.3], [9, -23, 0.65, 0.9]]) {
      at(x, y, a, () => { sc(s); fill(P([-3, 0, -4, -6, 0, -11, 4, -5, 3, 0]), '#d99246', { ol: '#47281a', in: () => L(-1, -4, 0, -9, '#ffe29c', 1.2) }); });
    }
    L(-6, -15, 2, -11, '#ffcf70', 1.4); L(2, -11, 8, -16, '#d99246', 1.2);
  });
  if (type === 'shaleboar') at(0, b, 0, () => {
    for (const [x, y, h] of [[-12, -21, 8], [-4, -23, 10], [4, -22, 9], [11, -20, 7]]) {
      fill(P([x - 3.5, y, x, y - h, x + 3.5, y]), '#c47b3a', { ol: '#3e2318', in: () => L(x, y - h + 1, x + 1, y - 1, '#ffe0a0', 1) });
    }
  });
  if (type === 'solmoth') at(0, b, 0, () => {
    fill(E(0, -29, 7, 2.2), '#ffe87a', { ol: '#a86a18', in: () => fill(E(0, -29, 4.2, 1), '#fffbe0', off) });
    for (const s of [-1, 1]) D(s * 9, -29, '#fff9c4', 2, 2);
  });
  if (type === 'dawnwisp') at(0, b, 0, () => {
    at(0, -27, f * 0.2, () => {
      fill(P([0, -8, 2, -2, 8, 0, 2, 2, 0, 8, -2, 2, -8, 0, -2, -2]), '#ffe87a', { ol: '#a86a18', in: () => fill(E(0, 0, 2), '#ffffff', off) });
    });
  });
}
// mon(type, f, pose, big): f 0..3, or 0..7 for the cast; pose is '' | 'tele' | 'charge' (bosses) or a cast pose; big paints the elite size
function mon(type, f = 0, pose = '', big = false) {
  return spr(`m${type}${f}${pose}${big ? 'e' : ''}`, () => {
    const d = MON[type], art = d.art || type, e = big ? ELITE.size : 1, k = e * (d.cast || d.size || 1);
    const paint = fn => () => { sc(k,k); fn(); if (d.hue) { recolor(tint(d.hue)); regionalMarks(type, f); } };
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
