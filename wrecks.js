'use strict';
// The wrecks and the Sunk Light. Parallax is in screen space. The rails, ropes and warning lines use world space.
const wreckArt = (({stamp, at, ramp, path, line, oval, box, wrap, lantern}) => {
  const ink='#17162f', gold='#ffc565', foam='#a3fff4', red='#fb6948';
  const iron=()=>G.map.room==='light';
  function ring(x,y,r,col,width=1) { oval(x,y,r,r,null,col,width); }
  function disc(x,y,r,c,edge=ink,w=1) { oval(x,y,r,r,c,edge,w); }
  function light(x,y,r,tone,k) { glow(()=>halo(x,y,r,tone,k)); }
  function pennant(x,y,s,clr) {
    const a=5*Math.sin(G.t*4+x*.02), b=4*Math.sin(G.t*3+2);
    at(x,y,()=>{
      path(`M0 0 Q-20 ${a-6} -37 ${a} T-71 ${b} L-57 ${b+7} -67 ${b+12} Q-40 ${a+8} -30 ${a+14} T0 13Z`,clr,ink);
      path(`M-3 4 Q-26 ${a} -36 ${a+5} T-57 ${b+4}`,null,gold);
    },s);
  }
  function sky(night) {
    rect(0,0,LW,LH,ramp(0,229,...(night?['#1d173e','#633b78','#cc6876','#ffb062']:['#1c244d','#505789','#e18688','#ffe6a1'])));
    for(let i=0;i<86;i++) disc(hash(i+1)*LW,hash(i*3+22)*139,.3+hash(i+35)*.8,'#ffefcf89',null);
    const mx=night?441:177;
    disc(mx,97,43,'#ffc579',null); disc(mx,94,40,'#fff4c9',null);
    for(let i=0;i<13;i++) oval(mx-30+hash(i)*60,74+hash(i+31)*42,1+i%4,1+i%3,'#f7cb9196');
    for(let i=0;i<5;i++) {
      const x=hash(44+i)*660, y=126+i*11;
      path(`M${x-238} ${y} q53 -2 74 -17 t110 -1 q42 0 52 13 l110 8Z`,'#fff8c445');
    }
    for(let i=0;i<32;i++) {
      const x=i*22, y=145+hash(i)*51;
      path(`M${x-35} 205 L${x-16} ${y+20} l6 -14 14 -7 15 5 6 21 25 29 Z`,'#564776');
    }
  }
  function bankCloud() {
    for(let i=0;i<23;i++) {
      const x=16+i*38, y=hash(11+i)*48-19;
      oval(x,y+7,75,35,'#ffc7b839');
      oval(x,y,78,34,'#453d70');
      oval(x,y-11,79,36,'#30315d');
      oval(x-18,y-13,47,39,'#202647');
    }
  }
  // A cracked hull, two snapped yards and the ribs of a third mast. Each sail has its own torn edge.
  function hulk() {
    const wood='#412c45', edge='#9e5a50';
    path('M-163 -74 L-113 -70 -105 -45 4 -36 42 -44 74 -40 111 -64 169 -84 125 -42 102 -7 61 16 -103 22 -110 4 -143 -14Z',
      ramp(-78,14,'#964d54','#492d47','#1e2541'),ink,3);
    for(let i=0;i<6;i++) path(`M-137 ${-45+i*8} Q-19 ${-15+i*7} 110 ${-44+i*8}`,null,i%2?wood:edge,2.1);
    for(let i=0;i<9;i++) {
      const x=-117+i*26, y=-33+12*Math.sin(i*.35);
      box(x,y,13,11,ink,edge,2,1.4);
      if(i%3!==1) box(x+2,y+2,8,6,'#ed8a4c',null,1);
      line(x+7,y,x+7,y+11,wood,1.3);
    }
    path('M-156 -75 l3 -25 48 3 10 48 -52 -7Z','#59304c',ink,2);
    for(let i=0;i<4;i++) box(-149+11*i,-90,7,17,i%3?'#ffc268':'#8c5363',ink,2);
    line(-163,-99,-97,-96,'#ca7856',4);
    line(74,-42,196,-110,ink,6); line(74,-44,196,-112,edge,2);
    for (const [mx,h,scale] of [[-100,125,.55],[62,154,.69],[-26,198,.95]]) {
      at(mx,-h,()=>{
        for(const x of [-71,-55,50,74]) path('M0 4 Q-5 82 '+x+' 155',null,ink,1.3);
        path('M-7 161 L-4 12 -1 17 1 -6 7 7 7 165Z',wood,ink,2);
        line(-2,24,-1,162,edge,2);
        for (let j=0;j<2;j++) at(0,j*62+24,()=>{
          line(-69,0,60,0,ink,6); line(-65,-1,60,-1,edge,2);
          path('M-58 0 Q-76 20 -69 58 L-54 48 -51 56 -25 43 -17 17 -16 45 1 42 6 55 12 49 21 52 18 39 28 54 38 50 35 29 44 61 Q35 26 52 0Z',
            j?'#835169':'#b67673',wood,1.6);
          path('M-51 3 Q-69 27 -62 45 Q-36 15 46 3Z','#f9c28966');
          for(const u of [-38,-12,23]) path(`M${u} 1 q-8 22 -3 37`,null,'#532c50a0',1.5);
          path('M-35 11 l7 9 -4 11 -5 -5Z M11 14 l-4 9 5 -5Z',wood);
        },j?1.18:1,j?.16:-.1);
        path('M-14 12 l4 12 22 0 4 -11Z',edge,ink,2);
      },scale);
    }
  }
  function tower(x,y,k,turn) {
    at(x,y,()=>{
      const dir=Math.cos(turn);
      path('M-46 0 L-21 -168 20 -168 44 0Z',ramp(-171,0,'#f9c7a1','#bb725d','#343456'),ink,2);
      for(let i=0;i<3;i++) {
        const r=21+7*i;
        path(`M${-r} ${-150+53*i} l${2*r} -14 4 23 ${-2*r-8} 16Z`,'#903347');
        box(-5,-137+i*49,10,17,'#331e42',gold,5,1.5);
      }
      path('M5 -168 L20 -168 44 0 12 0Z','#251c4585');
      box(-24,-206,48,37,'#f9c365',ink,4,3);
      for(let i=-2;i<=2;i++) line(i*11,-206,i*11,-170,ink,2.5);
      box(-36,-170,72,6,'#643454',ink,2,2);
      path('M-33 -205 Q-28 -219 -3 -226 L0 -239 4 -225 Q23 -221 33 -205Z','#394267',ink,2);
      for(let i=-3;i<=3;i++) line(11*i,-170,11*i,-183,ink,1.6);
      line(-34,-184,34,-184,ink,2);
      path(`M0 -194 L${dir*790} ${-278+Math.sin(turn)*58} l0 117 L0 -181Z`,'#fff5ac52');
      disc(0,-189,11,'#fffbcf',gold,2); light(0,-189,60,'255,193,77',.62);
    },k);
  }
  // The pale whale makes a complete pass through the channel, breathes and dives.
  function whale(cam,t) {
    const u=wrap(t/28+.564+cam*.00009,1), x=LW+172-u*(LW+350), surf=Math.sin(Math.PI*u);
    if (x < -170 || x > LW+104) return;
    const y=254-81*surf+3*Math.sin(t*.92), stroke=t*1.91;
    const edge='#293653', white='#fffef5';
    at(x,y,()=>{
      // The tail rises after the back. Its flukes flex independently of the stock.
      const swing=.25*Math.sin(stroke-.65);
      const tx=72+70*Math.cos(swing)+21*Math.sin(swing), ty=5+70*Math.sin(swing)-21*Math.cos(swing);
      at(tx,ty,()=>{
        path('M-5 0 Q-7 -21 -33 -33 Q-10 -36 3 -20 Q19 -32 42 -26 Q15 -19 7 2',
          ramp(-33,1,white,'#bedfe5','#89abc0'),edge,2);
        path('M-23 -32 Q-6 -27 1 -10 L0 -21Z M9 -21 Q18 -27 33 -26 Q16 -22 5 -10Z',white);
        line(-3,-14,2,-2,'#7197ae');
      },1,swing+.13*Math.sin(stroke-1.3));
      path(`M-104 8 C-109 -25 -103 -45 -87 -45 Q-68 -46 -42 -32 Q-36 -29 -31 -31 Q8 -34 39 -18 Q47 -20 50 -26 L55 -13 C94 6 121 5 ${tx-5} ${ty-2} L${tx+7} ${ty+1} Q127 38 24 40 L-54 47 Q-98 45 -104 8Z`,
        ramp(-44,36,'#fff5d9',white,'#e3f3f3','#afcdda','#5987aa'),edge,2);
      path('M-101 -14 Q-103 -45 -83 -42 Q-75 -42 -59 -36 Q-87 -39 -96 -12Z',white);
      path('M-100 -8 Q-97 -22 -87 -26 L-89 -12 -95 -4Z M-26 -29 Q11 -32 32 -19 L-3 -25Z',white);
      path('M-105 5 Q-75 15 -50 2 Q-37 12 -16 8 L-6 6 -17 15 Q15 16 36 6 L28 14 Q53 7 60 1 L55 8 Q75 7 91 3 Q76 35 3 39 L-51 44 Q-94 38 -101 17Z','#83a9c3');
      path(`M68 18 Q122 14 ${tx} ${ty} Q130 18 66 29Z`,'#7c9db7');
      path('M-102 12 Q-83 21 -52 8 Q-62 22 -76 26 Q-94 26 -102 12Z','#f8f7e4');
      path('M-103 5 Q-78 13 -54 2 Q-72 20 -102 11Z','#324469');
      for(let j=0;j<6;j++) path(`M${-91+j*6} ${15-j*.67} q5 8 16 10`,null,'#62829f',.9);
      path('M-58 -4 Q-49 -12 -37 -7 Q-44 -7 -51 1Z','#7996af');
      disc(-48,-1,5.3,'#273550','#f1cf8e',1.2);
      disc(-48,-2,3,'#16192f',null);disc(-50,-3,1.8,white,null);
      path('M-56 -5 Q-51 -11 -41 -6',null,edge,1.4);
      for(let j=0;j<3;j++) {
        const sx=-31+j*6;
        path(`M${sx} -25 l-8 12 5 -2 -5 9`,null,'#fff',2.5);
        path(`M${sx} -25 l-8 12 5 -2 -5 9`,null,'#a67482',1.35);
      }
      for(let j=0;j<17;j++) {
        const dx=hash(j*3+73)*46;
        disc(4+dx,-16+hash(j+38)*12+.15*dx,.6+hash(35+j)*1.16,'#89a3be9c',null);
      }
      at(-15,5,()=>{
        path('M-4 5 Q-5 -4 5 -8 Q20 -6 48 30 Q21 40 -4 5Z',
          ramp(-8,34,'#f5faf7','#a3c5d3','#55799b'),edge,1.5);
        path('M0 3 Q5 -15 35 18 Q14 3 0 3Z',white);
      },1,.32*Math.sin(stroke+.67));
      // The plume rises in one breath and breaks into windblown droplets.
      const spout=clamp(1-Math.abs(u-.594)*10,0,1);
      if(spout>0) at(-38,-31,()=>{
        ctx.scale(.55+.45*spout,spout);
        path('M-1 1 Q-5 -44 -25 -54 Q-8 -53 0 -35 Q8 -66 33 -65 Q7 -59 2 1Z','#d9faff95');
        for(let j=0;j<34;j++) {
          const a=wrap(t*.84+j*.079,1), dx=(j%2?1:-1)*(18+hash(j)*30);
          const h=(183*a-131*a*a)*(.79+.31*hash(29+j));
          oval(dx*a*a+7*a,-h,1.7-a*.7,3-a*1.7,j%3?'#f5fffcec':'#bbeafaac');
        }
      });
    },.81,.25*(.5-u));
    if(y<213) for(let j=0;j<22;j++) {
      const a=wrap(t*.7+j*.14,1), dx=hash(j+13)*226-96;
      oval(x+dx+32*a,207+3*Math.sin(dx*.05+t)-Math.sin(Math.PI*a)*5,1.5+6*a,1.2,'#cdfcf6aa');
    }
  }
  function ocean(cam,sea) {
    const t=G.t, night=sea==='kraken', reef=sea==='reef';
    stamp('squall'+night,0,0,LW,LH,()=>sky(night));
    const wind=wrap(cam*.075+t*6,810);
    for(const x of [-wind,810-wind]) stamp('scud',x,0,810,108,bankCloud);
    const bolt=wrap(t+4.3,9.4);
    if(bolt<.46) {
      const a=(1-bolt/.46)*.54;
      ctx.save();ctx.globalAlpha=a;
      rect(0,0,LW,202,'#dddfff75');
      at(wrap(349-cam*.2,680),7,()=>{
        path('M0 0 L-22 33 -11 39 -41 95 -12 78 -62 154 M-24 65 L10 54 26 28',null,'#98defb',4);
        path('M0 0 L-22 33 -11 39 -41 95 -12 78 -62 154',null,'#fff',1.4);
      });
      ctx.restore();
    }
    for(let i=0;i<6;i++) {
      const x=wrap(i*147-cam*.15,880)-90;
      at(x,197,()=>path('M-72 -20 L-38 -16 -31 -54 -30 -16 -9 -18 -10 -90 -7 -93 0 -19 40 -13 80 -42 52 -7 18 7 -62 4Z M-7 -82 L-39 -45 -7 -48Z','#34355d'),.51+hash(i)*.42,.4*Math.sin(i*39));
    }
    if(!night) tower(reef?550-cam*.083:wrap(504-cam*.12,902)-50,208,reef?.84:.62,t*.72);
    rect(0,196,LW,LH-196,ramp(196,LH,'#39889d','#224574','#131d42'));
    if(!reef) whale(cam,t);
    for(let j=0;j<6;j++) {
      const y=207+j*16, phase=t*(1+j*.26)+cam*.008;
      ctx.beginPath();ctx.moveTo(-4,LH);
      for(let x=-4;x<LW+5;x+=5) ctx.lineTo(x,y+Math.sin(phase+x*.05)*4+Math.cos(x*.092-phase)*1.4);
      ctx.lineTo(LW+5,LH);ctx.closePath();ctx.fillStyle=['#428ba5','#3d7696','#2c658b','#25527a','#274569','#152949'][j];ctx.fill();
      for(let i=0;i<17;i++) {
        const x=wrap(i*64-cam*.27-23*phase,800)-63;
        oval(x,y+5+Math.sin(phase+x*.05)*4,5+hash(i+j)*16,.9,'#b7f3ef85');
      }
    }
    for(let i=0;i<2;i++) {
      const x=wrap(675+i*625-cam*.49,1250)-196, y=254+Math.cos(t*1.3+i)*2;
      if(x<-220 || x>LW+220 || (night && inArena())) continue;
      at(x,y,()=>{
        stamp('stormShip',-185,-228,395,258,()=>at(185,228,hulk));
        pennant(-28,-198,.7,i?'#bc374e':'#205779');
      },reef?.62:i?1.08:.82,(i?-.24:.22)+.012*Math.sin(t*.9));
    }
    rect(0,192,LW,145,ramp(192,337,'#39346300','#1e2b5670','#0e2541'));
    if(night) rect(0,0,LW,LH,'#29133643');
  }
  function wheel(x,y,r,t,bright) {
    const rim=bright?'#db9154':'#544058', core=bright?'#874a37':'#2f2945';
    at(x,y,()=>{
      const n=16;
      for(let i=0;i<n;i++) at(0,0,()=>{
        box(-7,-53,14,12,rim,ink,1,1.8);
        if(i%2===0) box(-4,-44,8,43,core,ink,1,2);
      },1,Math.PI*2*i/n);
      ring(0,0,40,ink,14);ring(0,0,40,core,11);ring(0,0,43,rim,3);
      for(let i=0;i<8;i++) disc(39*Math.cos(i*.785),39*Math.sin(i*.785),2,rim,ink,.6);
      disc(0,0,14,core,ink,2);disc(0,0,8,rim,ink,1.4);disc(0,0,4,ink);
    },r/53,t);
  }
  function chain(x,y,h) {
    for(let j=0;j<h;j+=11) {
      oval(x,y+j,3.4,6.8,null,ink,3.2);
      oval(x,y+j,3,6,null,'#af6851',1.4);
      line(x,y+j+2,x,y+j+9,'#432940',2.3);
    }
  }
  function hatch() {
    disc(0,0,91,'#422f43',ink,4);
    ring(0,0,83,'#bb7845',6);ring(0,0,70,'#251d36',12);
    disc(0,0,68,ramp(-65,65,'#289caa','#155d81','#19294c'),ink,2);
    for (let j=0;j<14;j++) {
      const a=j*Math.PI/7, x=83*Math.cos(a), y=83*Math.sin(a);
      disc(x,y,3.4,'#79504d');disc(x-1,y-1,1.5,'#ffc784',null);
    }
    path('M-58 -29 Q-25 -80 21 -62 L-46 42 Q-60 19 -63 8Z M33 -56 L45 -47 -19 60 -33 54Z','#b7fff32e');
    path('M-55 32 Q-29 20 -25 42 Q-6 31 5 53 L15 42 24 48 Q39 17 51 38 Q-5 99 -55 32Z','#0c3654');
    path('M-49 33 l-4 -25 M-51 22 l10 -11 M34 37 l-12 -22 M25 22 l7 -16',null,'#eb8078',3);
  }
  function timbers() {
    rect(0,0,318,295,ramp(0,295,'#261e36','#553345','#211d38'));
    for(let i=0;i<12;i++) {
      line(0,i*25,318,i*25,ink,2);line(0,i*25+1,318,i*25+1,'#84524e',1);
      for(let j=0;j<4;j++) oval(hash(j+i*4)*296,i*25+hash(i*2+j)*15+4,11,.85,'#261b30');
    }
    for(const s of [-1,1]) at(s<0?12:306,0,()=>{
      line(0,0,0,295,ink,26);line(0,0,0,295,'#80413b',20);
      line(-5,0,-5,295,'#ab6548',2);
      for (let i=0;i<4;i++) {
        box(-12,i*76+9,24,14,'#393047',ink,1,2);disc(0,i*76+16,3,'#b66947');
      }
      path(`M0 0 l${s*-93} 0 Q${s*-27} 36 0 130Z`,'#422337',ink,3);
      line(0,191,-s*86,294,ink,15);
      line(0,191,-s*86,294,'#975143',9);
    });
    at(159,139,hatch);
    box(0,273,318,22,'#472633',ink,2,2);line(0,276,318,276,'#a95d3d',2);
    for(let j=0;j<10;j++) disc(17+j*32,285,3,'#af6e4b');
  }
  function hold(cam,t) {
    const base=wrap(-CAMY*.52,295), offset=wrap(-cam*.42,318);
    for(let x=offset-318;x<LW;x+=318) for(let y=base-295;y<LH;y+=295) {
      stamp('holdTimber',x,y,318,295,timbers);
      at(x+159,y+139,()=>{
        for(let i=0;i<5;i++) {
          const u=wrap(i*23+t*18,96)-48, v=-16+13*Math.sin(i*31)+i*7;
          at(u,v,()=>path('M-6 0 Q-1 -5 7 -1 Q0 5 -6 0 L-9 -3 -9 3Z','#153454'),.78);
          ring(Math.cos(t*.58+i)*25,wrap(i*17-t*9,90)-45,i%3+1,'#d0fffb9c',.8);
        }
        light(0,0,124,'24,199,224',.18);
      });
    }
    rect(0,0,LW,LH,'#251b3c49');
    for(let i=0;i<4;i++) {
      const x=wrap(89+i*244-cam*.68,976)-104, h=wrap(114+i*59-CAMY*.56,181)+30;
      const a=Math.sin(t*1.32+i*3)*.13;
      at(x,-10,()=>{
        chain(0,0,h);
        lantern(0,h+9,1.8,1);light(0,h+9,96,'255,118,40',.46);
      },1,a);
      path(`M${x} 0 l-224 360 h91 L${x+57} 0Z`,'#ffe0ae0a');
    }
    for(let i=0;i<45;i++) {
      const x=wrap(i*53-cam*.43+Math.sin(t+i)*24,680)-19;
      disc(x,wrap(13*i-CAMY*.72-t*(8+i%6),360),.5+hash(i),i%2?'#ffdb7f87':'#60e8ff91',null);
    }
  }
  function prism(x,y,t,k) {
    at(x,y,()=>{
      const beam=Math.sin(t*.92), mag=Math.abs(beam);
      for(let d of [-1,1]) path(`M0 -12 L${d*900*beam} ${-113+d*55*Math.cos(t)} l0 210 L0 12Z`,'#fcef9740');
      light(0,0,172,'255,219,100',.4+mag*.16);
      for(const d of [-1,1]) {
        box(-81,d*91-6,162,12,'#98553a',ink,3,3);
        box(-70,d*78-6,140,12,gold,ink,3,3);
        for(let j=0;j<6;j++) {
          const w=57-j*4, v=14+10*j;
          box(-w,d*v-4,w*2,9,d===1?'#55aabe':'#8bddda','#1d3350',3,1.2);
          line(-w+4,d*v-3,w-4,d*v-3,'#ffffc6',1.8);
        }
        line(d*65,-76,d*65,76,ink,8);line(d*65,-76,d*65,76,'#e6a348',4);
      }
      disc(0,0,37,'#144967',ink,3);
      for(let j=0;j<5;j++) ring(0,0,35-5*j,j%2?gold:'#75f9ff',3);
      disc(beam*11,0,14,'#fffed5',gold,2);
      light(beam*11,0,59,'255,220,76',.76);
    },k);
  }
  function towerRoom(cam,t,lens) {
    rect(0,0,LW,LH,ramp(0,LH,'#17213b','#603858','#0c4059'));
    for(let i=0;i<5;i++) {
      const x=wrap(i*196-cam*.22,980)-140;
      box(x-5,-25,151,366,'#322537','#9b5d50',74,7);
      box(x+8,-8,125,330,ramp(0,299,'#24416d','#a56578','#ffb667','#427c96'),ink,62,4);
      for(const u of [38,101]) line(x+u,17,x+u,278,'#372e4f',3);
      for(let j=0;j<4;j++) line(x+7,j*67+66,x+133,j*67+66,'#392a44',5);
      path(`M${x+88} 47 l-60 176 h25 l55 -176Z`,'#fff5cd29');
    }
    for(let j=0;j<6;j++) {
      const x=wrap(112+j*243-cam*.45,1458)-169, y=wrap(j*86-CAMY*.37,470)-46;
      wheel(x,y,103,t*.18,false); wheel(x+109,y+103,59,-t*.32,true);
      if(!(j%2)) chain(x+47,0,365);
    }
    rect(0,0,LW,LH,'#1416376b');
    if(lens) prism(clamp(X(arenaCenter())*.54+156,172,466),137,t,1.16);
    else for(let i=0;i<3;i++) {
      const x=wrap(i*378-cam*.67,1134)-134,y=wrap(i*137-CAMY*.64,393);
      wheel(x,y,90,-t*.44,true); wheel(x-91,y-88,49,t*.8,true);
      light(x,y,58,'255,154,60',.22);
    }
  }
  function back(cam) {
    const t=G.t, sea=G.map.sea;
    if(sea==='hold') hold(cam,t);
    else if(sea==='lens'||sea==='gears') towerRoom(cam,t,sea==='lens');
    else ocean(cam,sea);
  }
  function ledge(x,y,w) {
    const metal=iron(), n=Math.round(w/32), gap=w/n;
    stamp('bulwark'+w+metal,x-4,y-9,w+8,49,()=>at(4,9,()=>{
      box(0,0,w,17,metal?'#233e56':'#542939',ink,4,2);
      for(let i=0;i<n;i++) {
        const u=gap*i;
        box(u,1,gap,12,metal?'#38607a':i%2?'#a35037':'#804039',ink,2,1.2);
        line(u+4,5,u+gap-5,5,metal?'#6cc2cf':'#cf7752',1);
        if(i%3===0 || i===n-1) {
          path(`M${u} 13 h${gap} l-9 12 h-13Z`,metal?'#314559':'#623345',ink,1.4);
          box(u+gap/2-5,-2,10,19,'#344051',ink,2);
          disc(u+gap/2,10,2.6,gold);
        } else line(u+5,8,u+gap*.6,10,'#4a2c42');
      }
      box(-1,-2,w+2,5,metal?'#f7ad51':'#f5a34f',ink,2,1.6);
      rect(1,-1,w-2,1.6,'#ffed9d');
      for(const a of [1,w-10]) {
        box(a,-6,9,24,metal?'#22718e':'#5f3741',ink,2,1.3);
        box(a-1,-7,11,5,gold,ink,2);disc(a+4,9,2.6,'#ffc676');
      }
    }));
  }
  function raft(r) {
    const x=X(r.x),y=Y(r.y),w=wpx(r.w);
    if (x>LW || x+w<0 || r.y>GROUND+26) return;
    const f=clamp(r.t/DECK.hold,0,1), n=Math.round(w/28);
    const hatch=G.map.sinks?.some(s=>r.x>s.x0 && r.x<s.x1);
    at(x,y,()=>{
      for(let j=0;j<n;j++) {
        const a=w*j/n, dy=Math.sin(G.t*4+j)*f*2;
        box(a,dy,w/n+1,14+j%3*3,hatch?'#e69637':j%2?'#994140':'#bd5242',ink,2,1.5);
        line(a+4,dy+6,a+w/n-5,dy+6,'#723441');
      }
      rect(0,0,w,2.6,'#fff0b2');rect(0,2.6,w,2,'#ff7651');
      if (f) rect(0,0,w*f,4,'#ff302f');
      for(const u of [11,w-18]) for(let i=0;i<3;i++) line(u+i*4,-2,u+i*4,20,'#40253a',3);
      for(const u of [w/2-20,w/2,w/2+20])
        path(`M${u-6} 6 l6 4 6 -4`,null,hatch?'#fffbb1':'#ffd8bb',2.1);
      if(hatch) {
        light(w/2,7,68,'255,159,46',.5);
        ptxt('▼ HATCH ▼',w/2,-11,'#ffe076',.5);
      }
    });
  }
  function banks() {
    const metal=iron();
    for(let i=Math.floor(G.cam/120);i<=Math.ceil((G.cam+W)/120);i++) {
      const x=X(i*120);
      if(!pitAt(i*120+60)) {
        stamp('quay'+metal,x,GY-2,80,87,()=>{
          rect(0,2,80,84,ramp(2,84,metal?'#345376':'#743b41','#16182d'));
          for(let j=0;j<5;j++) {
            line(0,15+j*13,80,15+j*13,ink,2);
            line(0,16+j*13,80,16+j*13,metal?'#42617c':'#905040',1);
          }
          box(16,2,14,81,metal?'#1a3853':'#462739',ink,2,2);
          for(let j=0;j<4;j++)disc(23,9+j*17,3,gold);
        });
      }
    }
    let last=0;
    for (const [a,b] of [...(G.map.pits||[]),[G.map.w]]) {
      const x=X(last), w=wpx(a-last);
      if(x<LW && x+w>0) {
        rect(x,GY,w,89,'#1c203532');
        rect(x,GY,w,4,'#ffcd76');rect(x,GY+4,w,2,ink);
        for(const end of [x,x+w]) box(end-3,GY-4,7,27,gold,ink,2);
      }
      last=b;
    }
    if(G.rafts) for(const r of G.rafts) raft(r);
  }
  function logbook(x,y) {
    line(x,y-36,x,y,'#22182c',8);line(x,y-35,x,y,'#8c4536',4);
    box(x-17,y-43,34,25,'#743644',ink,3,2);
    for(const s of [-1,1]) {
      path(`M${x} ${y-40} l${s*14} -5 v20 l${-s*14} 4Z`,'#ffe5ad',ink,1);
      for(let i=0;i<4;i++)line(x+s*3,y-36+i*3,x+s*11,y-39+i*3,'#99574b');
    }
    lantern(x-19,y-32,.82,1);
  }
  function door(x,y,locked) {
    at(x,y,()=>{
      const c=locked?'#fb7855':foam;
      box(-27,-65,54,68,'#33273a',ink,15,2.4);
      box(-21,-59,42,58,ramp(-57,0,locked?'#8a3a48':'#1c9a9d','#1c1b36'),gold,12,2);
      for(let j=0;j<4;j++)line(-20,-8-j*12,20,-8-j*12,ink,1.7);
      wheel(0,-35,26,G.t*.24,true);disc(0,-35,9,c,ink,2);
      light(0,-35,34,locked?'255,60,33':'40,255,222',.65);
      if(locked) box(-5,-38,10,9,ink,gold,2);
      else flashPoint(0,-35,8,'#ffffee');
      box(-33,-68,66,7,gold,ink,3,1.6);
      for(const s of [-1,1]) { box(s*28-4,-63,8,63,'#286487',ink,2);lantern(27*s,-54,.9,1); }
    });
  }
  function arm(x,y,h,bend,t) {
    const sway=Math.sin(t*2.4+x*.02)*12;
    at(x,y,()=>{
      const c=bend+sway;
      const d=`M-21 4 C-35 ${-h*.57} ${c-16} ${-h*.63} ${c-10} ${-h+24} q-7 -29 -19 -9 q7 -38 31 -14 C${c+33} ${-h*.69} 6 ${-h*.57} 22 4Z`;
      path(d,ramp(-h,0,'#924cad','#5b2e88','#341b5c'),'#24143b',3);
      path(`M-15 0 C-27 ${-h*.52} ${c-11} ${-h*.6} ${c-6} ${-h+21}`,null,'#cf82db',3);
      path(`M12 2 C-4 ${-h*.55} ${c+22} ${-h*.63} ${c-1} ${-h+11}`,null,'#ffa796',9);
      path(`M14 2 C-1 ${-h*.55} ${c+24} ${-h*.63} ${c+1} ${-h+11}`,null,'#e46974',3.5);
      for(let j=0;j<10;j++) {
        const u=j/10,v=1-u;
        const dx=12*v**3-12*v*v*u+3*(c+22)*v*u*u+(c-1)*u**3;
        const dy=-h*(1.65*v*v*u+1.89*v*u*u+u**3)+11*u**3;
        disc(dx,dy,4.5-u*2,'#943d5e','#ffe4c4',1.4);
      }
    });
  }
  function arms(x,y) {
    light(x,y-62,161,'191,48,196',.36);
    for(const side of [-1,1]) {
      arm(x+77*side,y,106+Math.sin(G.t*1.7+side)*18,38*side,G.t);
      arm(x+107*side,y,61+Math.cos(G.t*2+side)*11,45*side,G.t);
    }
  }
  function mark(x,r,k,c) {
    const w=wpx(r), u=X(x);
    rect(u-w,GY-159,2*w,160,ramp(GY-159,GY,'#ff5a2800','#fc41436b'));
    for(const s of [-1,1]) line(u+w*s,GY-4,u+w*s,GY-89,c,1.6);
    oval(u,GY,w,7,'#e92a408c',c,2);
    oval(u,GY,w*(1-k),5,null,'#ffffad',2);
    ptxt('!',u,GY-105,c,.5,ink,2);
  }
  function rite(m,k) {
    const q=m.seal, x=X(m.x), y=Y(m.y), t=G.t;
    if(q.rite==='kraken') {
      if(q.phase==='coil') for(const u of q.marks) {
        mark(u,66,k,'#ffca82');
        oval(X(u),GY+5,18*k,4,'#b75879','#ffbd97',1.3);
      }
      if(q.phase==='strike') for(const u of q.marks)
        arm(X(u),GY,188*Math.min(1,.12+Math.sin(k*Math.PI)*2),18,t);
      if(q.phase==='swell') for(const s of [-1,1]) {
        line(x+65*s,y-21,x+250*s,y-21,gold,3);
        flashPoint(x+(65+k*186)*s,y-21,9,foam);
      }
    } else if(q.rite==='chartwick') {
      light(x+23*m.face,y-58,35,'255,163,65',.76);
      if(q.phase==='trace'||q.phase==='dash') {
        const a=X(q.from), b=X(q.to);
        line(a,GY-6,b,GY-6,'#983040',10);
        line(a,GY-6,a+(b-a)*(q.phase==='dash'?1:k),GY-6,gold,4);
        for(let j=1;j<7;j++) {
          const tx=a+(b-a)*j/7;
          path(`M${tx} ${GY-30} l${8*m.face} 6 ${-8*m.face} 6`,null,gold,2);
        }
      } else if(q.phase==='flare') for(const u of q.marks) {
        mark(u,98,k,gold); lantern(X(u),GY-74,1.7,1);
      }
    } else if(q.phase==='sweep'||q.phase==='flash') {
      const h=q.high?131:37, py=GY-37-(q.high?h:0), fired=q.phase==='flash';
      rect(0,py,LW,h,fired?'#fff9b78c':'#ff945535');
      for(const edge of [py,py+h]) rect(0,edge,LW,2,'#ffba55');
      for(let j=0;j<12;j++) {
        const u=wrap(j*65+t*56,780)-50;
        line(u,py+2,u-h*.5,py+h-2,'#ffe37e7d',3);
      }
      rect(0,py+h*.5-2,LW,4,fired?'#fffce3':'#ff9e47');
      light(x,y-56,58,'255,170,61',.44+k*.43);
    } else if(q.phase==='focus') for(const u of q.marks) {
      mark(u,63,k,gold);line(X(u),0,X(u),GY,'#ffe99091',2+k*9);
    }
  }
  function warning(m,x,y) {
    const k=1-m.plan.warn/m.plan.windup;
    if(m.d.call) {
      for(let i=0;i<3;i++) ring(x,y-23,15+wrap(k*62+i*18,54),gold,1.4);
      ptxt('CALL!',x,y-74,gold,.5);
    } else {
      const r=wpx(152);
      rect(x-r,y-31,r*2,31,'#ff572442');
      oval(x,y,r,7,'#ff493853','#ffc168',2);
      oval(x,y,r*k,6,null,'#ffffca',2);
      ptxt('SLAM!',x,y-76,'#ffbd58',.5);
    }
  }
  function hazard(h) {
    const x=X(h.x), y=Y(h.y);
    if(h.k==='salt') {
      const r=wpx(h.r);
      oval(x,y,r,5,'#76e7ff75',foam,1.3);
      for(let j=0;j<15;j++) {
        const a=x-r+8*j+3,b=5+10*hash(j+6)*Math.min(1,h.life);
        path(`M${a-4} ${y} l3 ${-b} 5 ${b}Z`,'#9dfaff','#31779a',1);
      }
    } else {
      const u=X(h.ally.x),v=Y(h.ally.y-23);
      for(let j=0;j<8;j++) {
        const a=i=>x+(u-x)*i/8,b=i=>y+(v-y)*i/8+Math.sin(i*7+G.t*40)*9;
        line(a(j),b(j),a(j+1),b(j+1),'#bb77ff',6);
        line(a(j),b(j),a(j+1),b(j+1),'#fff',1.6);
      }
      flashPoint(u,v,11,'#ead7ff');
    }
  }
  function front() {
    const t=G.t;
    if(G.map.sea==='wreck'||G.map.sea==='reef'||G.map.sea==='kraken') {
      for(let j=0;j<85;j++) {
        const x=wrap(hash(j+37)*728-t*128-CAM*.86,728)-42,y=wrap(j*37+t*326,420)-35;
        line(x,y,x-4,y+10+hash(j)*6,'#d7e7ff53',.76);
      }
      for (const r of G.rafts||[]) if(r.y>GROUND && r.t>DECK.reset-.77) {
        const k=(DECK.reset-r.t)/.77;
        oval(X(r.x+r.w/2),GY+8,wpx(r.w)*.5*(1-k),3,null,foam,1.4);
      }
    }
  }
  return {back,banks,ledge,front,rite,arms,logbook,warning,hazard,door};
})(coastArt.paint);
