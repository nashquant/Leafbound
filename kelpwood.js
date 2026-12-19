'use strict';
// Kelpwood. Only the distant grove and masonry are cached. The leaves, gauge and water follow the physics clock.
const kelpArt = (({ stamp, at, ramp, path, line, oval, box, wrap, lantern }) => {
  const ink = '#0a2135', gold = '#ffcf70', pearl = '#e6ffcb', cyan = '#83fff1';
  const wave = (y, a, phase) => y + Math.sin(G.t*1.7 + phase)*a;

  // Long ribbon blades with a folded edge and a scattering of light on the vein.
  function blade(x,y,k,a,light) {
    at(x,y,()=>{
      path('M0 1 Q-25 -20 -10 -50 T-10 -103 Q-4 -98 0 -83 Q1 -93 -3 -108 Q21 -88 8 -50 Q0 -30 0 -21 L7 -33 Q10 -10 0 1Z',
        light ? ramp(-103,0,'#a6e575','#2ad09c','#168f80','#115265') : '#134f5d',light?'#124d55':null,1.2);
      path('M0 0 Q-15 -26 -2 -50 Q7 -77 -6 -99 Q10 -77 2 -50 Q-9 -22 0 0Z',light?'#b2ff94':'#227170');
      path('M-9 -50 Q-21 -22 -3 -6 Q-14 -23 -2 -44 M6 -57 Q18 -84 0 -102 Q14 -81 6 -57',
        light?'#4ac9aa':'#226662');
      if (light) for (let i=0;i<5;i++) oval(4-i*i*.42,-69+i*7,1.4-i*.15,1.7,'#efffa6');
    },k,a);
  }
  function bulb(x,y,k,coral=false) {
    at(x,y,()=>{
      const a=coral?'#ff7876':'#23efc8', b=coral?'#ffc45a':'#b9ff76';
      halo(0,-7,21,coral?'255,134,61':'104,255,165',.42);
      path('M0 0 C-12 -6 -2 -16 0 -19 C1 -15 12 -6 0 0Z',a,ink,1);
      oval(0,-7,3.6,5.6,b); oval(-1,-7,1.55,3,pearl);
      path('M-6 -7 L0 -1 6 -7 3 0 0 2 -4 0Z','#10897c',ink,.8);
    },k);
  }
  function fronds(x,y,k,phase) {
    const sway=.09*Math.sin(G.t*1.5+phase);
    at(x,y,()=>{
      for (const side of [-1,1]) {
        blade(0,0,.39,side*.72+sway,true);
        blade(0,0,.51,side*.36+sway*.6,true);
      }
      blade(0,0,.7,sway,true);
      bulb(-6,-7,.78,true); bulb(6,-3,.62,true);
    },k);
  }
  function deepGrove() {
    rect(0,0,1000,LH,ramp(0,LH,'#0a334b','#12817e','#32947d','#11676e','#0d344e','#081e39'));
    for (const x of [190,630,849]) {
      halo(x,80,200,'143,255,181',.64);
      halo(x+33,123,113,'209,255,165',.5);
    }
    for(let i=0;i<47;i++) {
      const x=i*22+hash(i+115)*24, a=(hash(i)-.5)*108;
      const color=i%3 ? '#14616966':'#18566a96';
      path(`M${x} 320 q-38 -73 ${a} -158 q${-a} -73 -8 -192 h${9+i%11} q-26 132 16 184 q${-a} 85 22 166Z`,color);
      for(let j=0;j<4;j++) {
        const y=122+hash(i*98+j)*116;
        path(`M${x+a} ${y} q-31 -15 -29 -53 q14 38 32 23Z`,color);
      }
    }
    for (let i=0;i<26;i++) {
      const x=i*41, h=hash(321+i)*65;
      oval(x,0,44,14+h,'#0b41568c');
      for(let j=0;j<4;j++) oval(x+9*j,h,12,4+11*hash(j+i),'#195a609c');
    }
    for(let i=0;i<82;i++) {
      const x=i*13, y=252+hash(i+41)*44;
      blade(x,y,.48+hash(i)*.61,(hash(i+68)-.5)*.94,false);
    }
    rect(0,171,1000,189,ramp(171,360,'#5bffcb00','#12687260','#0c1f42'));
  }

  // A row of collapsed tide gates behind the channels.
  function shrine() {
    const dark='#123a51', stone='#266368', lit='#5c9a83';
    for(const s of [-1,1]) at(0,0,()=>{
      ctx.scale(s,1);
      path('M54 0 L58 -116 93 -116 97 0Z',dark);
      for(let i=0;i<5;i++) {
        const u=57-i%2*2,v=-25*i;
        box(u,v-24,36,23,stone,dark,2,1.6);
        rect(u+2,v-23,6,21,lit); rect(u+22,v-22,11,18,'#1a505e');
      }
      box(48,-127,53,13,stone,dark,2,2);
      box(53,-114,43,6,lit,dark,1,1);
      path('M72 -118 L89 -129 90 -157 99 -159 103 -119 93 -108Z','#195854');
      for(let i=0;i<5;i++) at(0,-126,()=>{
        path('M0 -92 L27 -87 18 -60 1 -62Z',i===2?'#1c515d':stone,dark,1.6);
        path('M1 -91 L26 -86 24 -82 1 -87Z',lit);
        line(1,-64,16,-62,'#69c5a2',1.8);
      },1,.316*i);
      for(let i=0;i<5;i++) {
        const x=55+8*i,h=21+hash(i+87)*67;
        path(`M${x} -130 q-11 ${h/2} 0 ${h}`,null,'#104752',3.5);
        for(let j=0;j<5;j++) oval(x-4,-125+j*h*.18,4,2.3,i%2?'#208477':'#165d5c');
      }
    });
    // A spiral inlay at the keystone repeats the shell motif on the gauge.
    oval(0,-205,26,26,'#1a4c57',dark,3);
    oval(0,-205,21,21,'#123951','#83c4a3',2);
    halo(0,-205,38,'62,255,192',.52);
    path('M-9 -191 C-37 -214 13 -236 15 -206 C17 -186 -13 -191 -9 -207 C-6 -217 7 -214 5 -205 Q4 -200 0 -204',null,'#a4fcd0',2.6);
    for(let i=0;i<7;i++) {
      const x=-104+i*35;
      blade(x,-2,.54+hash(43+i)*.72,(i-3)*.22,false);
    }
  }
  function bough() {
    path('M-35 0 Q-61 -44 -25 -117 C6 -184 -57 -212 -24 -335 L21 -335 Q-16 -249 19 -177 Q41 -133 21 -79 Q8 -35 60 0Z',
      ramp(-312,0,'#0c3143','#124d56','#123e4b','#0b2236'),ink,2);
    path('M-21 -331 C-53 -203 13 -200 -20 -112 Q-46 -51 -36 -18 Q-40 -58 -7 -117 C20 -198 -35 -224 -9 -330Z','#22746c');
    path('M-4 -305 C-30 -187 57 -190 10 -94 Q-16 -33 33 -5 Q-31 -38 0 -108 C38 -185 -35 -207 -4 -305Z','#0d3649');
    for(let i=0;i<7;i++) {
      const s=i%2?1:-1,y=-39-42*i+9*Math.sin(i*13);
      if(i===2 || i===5) continue;
      at(0,y,()=>{
        ctx.scale(s,1);
        path('M9 9 Q-42 6 -76 -40 Q-28 -10 7 -11Z','#184f58');
        path('M9 9 Q-42 6 -76 -40 Q-38 -7 9 9Z','#257667');
        for(let j=0;j<4;j++) blade(-17-j*12,-6-j*6,.43+j*.051,-.1-j*.38,j===2);
        for(let j=0;j<4;j++) oval(-17-j*8,-3-j*3,6-j,5-j*.5,'#319279');
      });
    }
  }
  // A distant filter feeder. The tail follows the wave down the spine, with a slower stroke in the fins.
  function leviathan(x,y,t,k) {
    const tail=12*Math.sin(t*2.1-1), fork=19*Math.sin(t*2.1-1.9);
    at(x,y,()=>{
      ctx.globalAlpha=.8;
      path('M-31 -8 Q-67 -40 -62 -49 Q-43 -43 -5 -19Z','#12676c');
      path('M-5 -14 Q-28 -27 -29 -38 Q-12 -38 11 -17Z','#144b5c');
      path(`M-99 ${tail-6} Q-118 ${fork-3} -144 ${fork-39} Q-145 ${fork-13} -126 ${fork+2} Q-140 ${fork+14} -140 ${fork+28} Q-113 ${fork+6} -99 ${tail+6}Z`,'#104659','#286e72',1);
      path(`M-111 ${tail} Q-72 ${tail-4} -29 -17 C4 -26 47 -28 70 -12 Q90 -1 66 13 C44 24 0 24 -32 11 Q-66 ${tail+3} -111 ${tail+5}Z`,
        ramp(-24,23,'#1e7983','#104761','#1d6370'),'#0d5461',1.3);
      path('M-37 6 Q1 20 19 10 Q43 18 75 4 Q68 18 41 20 Q-8 24 -37 6Z','#6bc5a3');
      path('M-21 -18 Q42 -33 70 -11 Q48 -26 -21 -15Z','#93e5c1');
      for(let i=0;i<35;i++) {
        const u=hash(i)*84-42,v=Math.sin(u*.061)*4-6+hash(i+73)*12-7;
        oval(u,v,.7+hash(i+46)*1.45,1.1,'#84ecd1b5');
      }
      for(let i=0;i<4;i++) path(`M${30+i*4} 0 q-5 6 0 11`,null,'#79c8ae',1.15);
      at(9,9,()=>{
        path('M-13 -5 Q-29 8 -61 34 Q-20 35 11 1Z','#135366','#286568',1.4);
        path('M-58 33 Q-19 32 4 5 Q-20 36 -58 33Z','#7bdab3');
      },1,.23*Math.sin(t*1.45));
      oval(57,-2,4,3.2,'#0b3c50');
      oval(58,-2,1.8,1.8,'#bdffce');
      halo(58,-2,10,'103,249,200',.56);
      path('M60 5 Q75 6 78 -2',null,'#0c4855',1.2);
    },k,.04*Math.sin(t*1.1));
  }
  function forest(cam) {
    const t=G.t;
    const offset=hpx(wrap(-cam*.095,1000));
    for(const x of [offset-1000,offset]) stamp('deepGrove',x,0,1000,LH,deepGrove);
    // Sun shafts move at a different speed from the hanging canopy.
    for(let i=0;i<10;i++) {
      const x=wrap(i*319-cam*.16,890)-90, end=x-94+16*Math.sin(t*.56+i);
      const w=9+hash(i+16)*35;
      path(`M${x} 0 h${w} L${end+w*2} 280 H${end}Z`,ramp(0,280,'#daffa954','#c7ffac22','#b6ffea00'));
    }
    const whale=wrap(320+t*25-cam*.245,1280)-170;
    leviathan(whale,wave(112,5,1)+16*Math.sin(t*.39),t,.92);
    for(const [u,k] of [[316,1],[1054,.75],[1480,1.2],[2110,.93]]) {
      const x=u-cam*.29;
      if (x< -150 || x>LW+150) continue;
      at(x,267,()=>stamp('shrine',-140,-244,280,244,()=>at(140,244,shrine)),k);
      flashPoint(x,267-205*k,3.5+1.6*Math.cos(t*2+u),pearl);
    }
    for(let i=0;i<14;i++) {
      const x=wrap(41*i+18*Math.sin(i)+cam*-.34+t*13,800)-50, y=152+Math.sin(t*1.4+i)*6+hash(i+243)*52;
      at(x,y,()=>path('M-6 0 L-10 -4 -9 4 -6 1 Q0 6 7 0 Q0 -5 -6 0Z','#0b4d5db0'),.42+hash(i)*.65);
    }
    for(let i=0;i<9;i++) {
      const x=32+i*472+hash(i+71)*145-cam*.5;
      if(x< -180 || x>LW+180) continue;
      at(x,318,()=>{
        if(i%2) ctx.scale(-1,1);
        stamp('bough',-156,-338,312,338,()=>at(156,338,bough));
        for(const s of [-1,1]) {
          const y=s===1?-89:-133;
          path(`M0 ${y+29} q${s*24} -28 ${s*62} -35 q${-s*39} 22 ${-s*62} 47Z`,'#144a51');
          blade(s*49,y,.85,s*.65+.095*Math.sin(t*1.25+i),true);
          for(let j=0;j<3;j++) bulb(s*(37+j*7),y+5*Math.sin(i+j),.6+.22*j,j===2);
        }
      },1+hash(i+143)*.16);
    }
    for(let i=0;i<48;i++) {
      const x=wrap(hash(i)*700-cam*.66+9*Math.sin(t*.6+i*4),700)-30;
      const y=278-wrap(hash(i+71)*300+t*(3+i%7),300), pulse=.58+.41*Math.cos(t*2+i);
      if(i%3===0) halo(x,y,11,'135,255,143',.36*pulse);
      oval(x,y,.5+pulse,.5+pulse,i%4?'#c8ffadbb':'#ffeb91');
    }
    for(let i=0;i<13;i++) {
      const x=wrap(i*119-cam*.76,830)-54, y=hash(i+3)*61;
      path(`M${x-16} -4 q-2 ${y+9} 18 ${y+6} q8 -14 6 ${-y-5}Z`,'#09283f');
      const f=5*Math.sin(t*1.4+i);
      path(`M${x} ${y} q11 14 ${f} 36`,null,'#10374a',1.5);
      bulb(x+f,y+40,.58,i%4===0);
    }
  }

  function moss(w,bank) {
    const n=Math.round(w/34), tile=w/n;
    for(let i=0;i<n;i++) {
      const a=i*tile, h=bank?85:14+hash(i)*12;
      path(`M${a} 0 h${tile} v${h-6} l-6 6 h${-tile+10} l-5 -6Z`,i%3?'#21405a':'#2a4961',ink,1.4);
      path(`M${a+1} 8 h${tile-3} l-7 7 h-11 l-7 4Z`,'#467179');
      if (!bank && !(i%3)) {
        const len=8+hash(i+51)*25;
        path(`M${a+6} 8 q9 13 1 ${len}`,null,'#145e5b',2);
        for(let j=0;j<3;j++) oval(a+9+j%2*4,10+j*len/4,3,4,'#329c68',ink,.9);
        bulb(a+7,13+len,.42);
      }
      box(a,0,tile,9,'#278363',ink,3,1.1);
      for(let j=0;j<4;j++) oval(a+4+j*(tile-8)/3,4+hash(i*8+j)*3,5,2+hash(i+j)*4,j%2?'#55b567':'#86ce62');
      if(i%3===1) {
        for(let j=0;j<3;j++) blade(a+tile*.5,0,.11+j*.026,(j-1)*.82,true);
        bulb(a+tile*.5+4,-2,.62,true);
      }
    }
    rect(0,0,w,2.2,'#b6f477');
    rect(1,0,w-2,1,'#fff9ad');
  }
  function ledge(x,y,w,bank=false) {
    // The same width uses the same paint, irrespective of camera position.
    stamp('kelpLedge'+w+bank,x-9,y-26,w+18,bank?113:85,()=>at(9,26,()=>moss(w,bank)));
    for (const u of [x+4,x+w-4]) {
      oval(u,y+5,3,3,pearl,ink,1);
      halo(u,y+5,11,'166,255,126',.42);
    }
  }
  function leaf(x,y,w) {
    const c=x+w/2;
    for (const s of [-1,1]) {
      const a=c+s*w*.29, drift=Math.sin(G.t*1.64+a)*9;
      path(`M${a} ${y+8} q${drift-14} 31 ${drift} 58 t-7 63`,null,'#174353',4);
      for(let j=0;j<3;j++) blade(a+drift*.3,y+31+j*19,.27,s*.69+.12*Math.sin(G.t+j),true);
    }
    at(c,y,()=>{
      ctx.scale(w/260,1);
      path('M-130 1 Q-113 26 -59 23 L-65 19 Q-10 36 13 24 Q91 31 130 1 Q93 -4 0 2 Q-104 -5 -130 1Z',
        ramp(0,29,'#83e038','#32aa66','#126660'),ink,2);
      for (const s of [-1,1]) at(0,0,()=>{
        ctx.scale(s,1);
        for(let j=0;j<4;j++) {
          const u=12+26*j;
          path(`M${u} 2 q4 9 24 ${18-j*2} l-11 0 q-12 -7 -13 -18Z`,'#b8f775');
        }
        path('M8 16 Q61 4 122 3 Q52 5 14 21Z','#207458');
        path('M107 1 Q117 -11 130 -4 L124 3Z','#a4e85b',ink,1.25);
        bulb(116,0,.67);
      });
      box(-129,-1,258,6,'#8ada43',ink,2,1.4);
      rect(-126,0,252,2,pearl);
      oval(0,17,11,10,'#086860','#c9fe80',1.7);
      path('M-6 19 L0 13 6 19',null,'#eaffe3',2.4);
    });
    glow(()=>halo(c,y+16,22,'93,253,117',.4+.14*Math.sin(G.t*3)));
  }
  function banks() {
    const { water, y }=G.tide;
    const top=Y(water);
    rect(0,top,LW,LH-top,ramp(top,LH,'#08647899','#0c4060bf','#06162f'));
    for(let i=0;i<12;i++) {
      const x=wrap(hash(i+202)*800-CAM*.6,800)-90;
      path(`M${x} ${top} l24 0 -72 124 -49 0Z`,ramp(top,LH,'#90fff132','#6de2f100'));
    }
    let start=0;
    for (const [a,b] of G.map.pits) {
      if (X(start)<LW && X(a)>0) ledge(X(start),GY,wpx(a-start),true);
      start=b;
    }
    if(X(start)<LW) ledge(X(start),GY,wpx(G.map.w-start),true);
    for (const [x,w] of G.map.pads) if (X(x)<LW && X(x+w)>0) leaf(X(x),Y(y),wpx(w));
    for (const x of [302,552,785,2540,2830,3490,3950,5810,6220,6440,8120,8720,8830])
      if (visible(x,120)) fronds(X(x),GY,.61+hash(x)*.81,x);
    for(const [x,h,w] of G.map.plats)
      if(visible(x+w*.16,80)) fronds(X(x+w*.16),Y(h),.4+hash(x)*.28,x);
  }

  function surface() {
    const top=Y(G.tide.water), p=G.p, t=G.t;
    // A translucent wash leaves combat, loot and the safe stone edges readable below the surface.
    rect(0,top,LW,LH-top,ramp(top,LH,'#35ffe52b','#1880bc36','#07397969'));
    for(let i=0;i<64;i++) {
      const x=wrap(hash(i)*680-CAM+Math.sin(i+t*2)*7,680)-20;
      const y=top+hash(i+34)**2*(LH-top);
      oval(x,y,3+hash(i+151)*14,.6,y<top+7?'#e8ffecaf':'#5deee852');
    }
    for(let i=0;i<22;i++) {
      const x=wrap(hash(i+300)*682-CAM+Math.sin(t*3+i)*4,682)-21;
      const y=top+wrap(i*31-t*(8+i%9),146);
      if(y<LH) oval(x,y,1+i%3,1+i%3,null,'#b5ffff85',.8);
    }
    for(let i=0;i<2;i++) {
      ctx.beginPath();
      for (let x=-4;x<=LW+4;x+=5)
        ctx.lineTo(x,top+i*2+1.2*Math.sin((x+CAM)*.12+t*2+i*2)+.78*Math.cos(.04*(x+CAM)-t));
      ctx.strokeStyle=i?'#4adee481':'#b3fff2'; ctx.lineWidth=i?.8:1.45; ctx.stroke();
    }
    for(const ch of G.map.pits) for(const end of ch) if(visible(end,40)) {
      const x=X(end);
      for(let j=0;j<4;j++) oval(x+Math.sin(t*2+j)*7,GY+2-j*3,5-j*.6,2.5,'#70b4c2','#b5fbef',.7);
    }
    if(p.y>=G.tide.water && !p.rope) {
      const x=X(p.x);
      for (let j=0;j<3;j++) {
        const u=wrap(t*1.9+j/3,1);
        oval(x-p.face*(6+15*u),Y(p.y)-u*12,3*u+1,1.6,null,'#ccfff398',1);
      }
    }
  }
  function warning(m) {
    const x=X(m.plan.x),y=Y(G.tide.water), q=1-m.plan.warn/m.plan.windup;
    const r=wpx(m.d.w/2+10);
    glow(()=>halo(x,y+2,45+12*q,'255,110,23',.58+.4*q));
    oval(x,y,r,5,'#e46239ad',gold,1.5);
    oval(x,y,r*(1-q),3,null,'#fffddd',1.3);
    // Clear the helmet and show both edges even if the hero is standing right on the mark.
    for (const side of [-1,1]) for (let i=0;i<5;i++) {
      const h=14+13*i+10*q;
      line(x+side*r,y-h,x+side*r,y-h-5,ink,3.5);
      line(x+side*r,y-h,x+side*r,y-h-5,q>.75?'#ff6239':gold,1.9);
    }
    at(x,y-88,()=>{
      oval(0,0,9,9,'#962337',ink,2);
      ctx.beginPath(); ctx.arc(0,0,8,-Math.PI/2,(2*q-.5)*Math.PI);
      ctx.strokeStyle=gold; ctx.lineWidth=2.4; ctx.stroke();
      ptxt('!',0,5,pearl,.5,null,1.3);
    });
  }
  function gauge(x,y) {
    const v=Y(G.tide.water);
    box(x-6,y-108,12,108,'#35606c',ink,4,2);
    for(let i=0;i<10;i++) rect(x-5,y-i*9-10,i%2?6:10,1.5,gold);
    oval(x,y-101,13,13,'#136668',gold,1.6);
    at(x,y-101,()=>path('M-5 7 C-21 -11 14 -16 8 1 Q2 13 -4 2 Q-6 -5 2 -3',null,pearl,1.7));
    box(x-10,v-3,20,6,cyan,ink,2,1.25);
    glow(()=>halo(x,v,19,'54,255,228',.53));
  }
  function cart(x,y) {
    at(x,y,()=>{
      line(-12,-20,-56,-6,ink,6); line(-12,-20,-56,-6,'#b26b47',3);
      for(let j=0;j<3;j++) box(-27-j*2,-17-j*7,55+j*3,8,j===1?'#a75537':'#d4864a',ink,2,1.5);
      for(const u of [-24,20]) box(u,-34,5,25,'#586986',ink,1,1.3);
      oval(-5,-11,11,11,'#59413b',ink,2);
      for(let i=0;i<4;i++) at(-5,-11,()=>line(0,-10,0,10,'#dc9957',2),1,Math.PI*i/4);
      oval(-5,-11,4,4,'#435573',gold,1.4);
      path('M-15 -35 L10 -38 15 -18 -10 -15Z','#ffedad',ink,1.3);
      path('M-7 -29 L-3 -26 3 -31 9 -27 M0 -24 l5 4 M0 -20 l4 -5',null,'#af4351',1.35);
      line(24,-33,24,-57,ink,3);
      lantern(24,-54,.94,1);
    },1,.086);
  }
  function meter() {
    const { level, phase, remaining }=G.tide, label=['Low tide','Rising','High tide','Falling'][phase];
    const y=G.hunt?38:5;
    enamel(5,y,108,21,5,'#09283bee','#52e4ca');
    ptxt(label,12,y+11,pearl,0,null);
    ptxt(Math.ceil(remaining)+'s',105,y+11,gold,1,null);
    rect(12,y+14,93,3,'#041427');
    rect(12,y+14,93*level,3,'#51dfd8');
    oval(12+93*level,y+15.5,2,2,pearl);
  }
  return { forest, banks, ledge, surface, gauge, cart, meter, warning };
})(coastArt.paint);
