'use strict';
// The Salt Bell. All moving parts use the game clock so a paused scene stays still.
const coastArt = (() => {
  const ink = '#30233f', brass = '#ffbb59', cream = '#fff0bb', horizon = 172;
  const wrap = (x, period) => ((x % period) + period) % period;
  const cache = new Map();
  // Cache just the painted layers and props. A camera position or a time never becomes a key.
  function stamp(key, x, y, w, h, paint) {
    if (typeof document === 'undefined') return;
    if (!cache.has(key)) {
      const main = ctx, cv = document.createElement('canvas');
      cv.width = w * HR; cv.height = h * HR;
      ctx = cv.getContext('2d');
      ctx.scale(HR, HR); ctx.lineJoin = ctx.lineCap = 'round';
      try { paint(); } finally { ctx = main; }
      cache.set(key, cv);
    }
    ctx.drawImage(cache.get(key), x, y, w, h);
  }
  function at(x, y, paint, scale = 1, angle = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    if (angle) ctx.rotate(angle);
    paint(); ctx.restore();
  }
  function ramp(y, end, ...colors) {
    const g = ctx.createLinearGradient(0, y, 0, end);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    return g;
  }
  function path(d, fill, stroke, width = 1) {
    if (typeof Path2D === 'undefined') return;
    const p = new Path2D(d);
    if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
    if (stroke) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(p); }
  }
  function line(x, y, u, v, color, width = 1) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(u, v);
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  }
  function oval(x, y, rx, ry, fill, edge, width) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    finishShape(fill, edge, width);
  }
  function box(x, y, w, h, color, edge = ink, radius = 1, width = 1) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, radius);
    finishShape(color, edge, width);
  }
  function windFlag(x, y, scale, color, t) {
    at(x, y, () => {
      const a = 3 * Math.sin(t * 4), b = 4 * Math.sin(t * 4 - 1.7);
      path(`M0 0 Q-9 ${a - 3} -17 ${a} T-39 ${b - 2} L-31 ${b + 4} -41 ${b + 9} Q-31 ${b + 12} -17 ${a + 9} T0 10Z`, color, ink, 1.2);
      path(`M-2 2 Q-9 ${a} -17 ${a + 2} T-33 ${b + 1}`, null, '#ffd07e', 1.3);
      path('M-5 2 L-9 5 -5 8 -2 5Z', cream);
    }, scale);
  }
  function gildedBell(x, y, scale, swing, clapper) {
    at(x, y, () => {
      oval(0, 2, 2.7, 3.4, '#814237', ink, 1.4);
      line(0, 0, 0, 4, brass, 2);
      path('M-11 21 Q-7 17 -7 11 Q-7 4 0 4 Q7 4 7 11 Q7 17 11 21Z', '#be632b', ink, 1.5);
      path('M-9 20 Q-6 15 -6 10 Q-4 4 2 6 Q5 9 3 14 L6 20Z', '#ffbb43');
      path('M-5 12 Q-5 7 -1 7 L-3 14 -6 17Z', cream);
      path('M-7 14 Q0 12 7 14 M-6 8 Q0 6 6 8', null, '#ffeb80', 1.1);
      oval(0, 21, 11.5, 3.3, '#ffcb56', ink, 1.4);
      oval(0, 22, 8.7, 1.6, '#6d3542');
      if (clapper) oval(swing * 9, 23, 2.6, 2.8, '#ffad30', ink, 1.2);
    }, scale, swing);
  }
  function lantern(x, y, s, phase) {
    at(x, y, () => {
      line(0, -9, 0, -5, ink, 1.5);
      box(-4, -5, 8, 11, '#e5632b', ink, 3, 1.3);
      oval(0, 0, 3.4, 4.8, '#ffd259');
      oval(-.6, -.5, 1.7, 3.4, '#fff9cd');
      for (const v of [-6, 5]) box(-3.5, v, 7, 1.8, '#934430');
      line(0, 7, 0, 10, '#b52f37', 1.5);
      glow(() => halo(0, 0, 19, '255,146,48', .53 + .11 * Math.sin(G.t * 3 + phase)));
    }, s, .08 * Math.sin(G.t * 2 + phase));
  }

  // Upper cloud bank, sunset and the unbroken reflection beneath the sun.
  function sunset(sun, port) {
    const sky = port ? ['#25316b','#7362a0','#e28195','#ffb078','#ffe9a2']
      : ['#141f4c','#494983','#935e97','#ef8899','#ffcb89'];
    rect(0, 0, LW, horizon, ramp(0, horizon, ...sky));
    for (let i = 0; i < 96; i++) {
      const x = hash(61 + i) * LW, y = hash(i + 211) * 89;
      if (i % 10 === 0) flashPoint(x, y, 1.8, '#ffecd9c9');
      else oval(x, y, .2 + .45 * hash(i), .55, '#fff5ecbb');
    }
    halo(sun, 138, 173, '255,149,76', .46);
    halo(sun, 138, 79, '255,224,127', .74);
    for (const r of [42, 52]) oval(sun, 137, r, r, '#ffcd8e12', '#ffe8ac44', .65);
    oval(sun, 137, 32, 32, ramp(105, 172, '#ffffe9', '#fff8b7', '#ffd386'));
    for (let i = 0; i < 44; i++) {
      const y = 94 + hash(i + 20) * 77;
      oval(hash(i * 7) * LW, y, hash(i + 10) * 48 + 3, .25 + hash(i) * 1.2, '#ffedbd4d');
    }
    rect(0, horizon, LW, LH - horizon, ramp(horizon, 302, '#ffbf90', '#b68298', '#726d9a', '#395d83', '#194263', '#122d4d'));
    rect(0, horizon, LW, 1, '#fff1cc');
    for (let i = 0; i < 220; i++) {
      const d = hash(i + 17) ** 1.35 * 115;
      const x = sun + (hash(i + 232) - .5) * (67 + d);
      oval(x, horizon + d, 3 + hash(i) * 21, .4 + hash(i + 5) * 1.3, d < 37 ? '#ffe39595' : '#ffb57755');
    }
  }
  function clouds() {
    // Different silhouettes on either side of the opening over the water.
    for (const [x, y, size] of [[106,75,1],[262,94,.35],[480,96,.65],[699,60,1.34],[840,113,.65]]) {
      at(x, y, () => {
        path('M-118 1 Q-106 -4 -73 -4 Q-71 -16 -50 -16 Q-40 -35 -17 -29 C-12 -59 38 -50 36 -22 Q59 -27 65 -10 Q82 -11 89 -4 L131 0 Q73 7 30 4 L-52 6Z', '#ffc19b');
        path('M-105 0 Q-61 -5 -57 -12 Q-50 -20 -34 -17 Q-25 -32 -10 -29 C-1 -53 33 -43 32 -21 Q54 -24 64 -8 Q76 -8 89 0 Q17 -3 -8 3Z', ramp(-46,4,'#80588b','#ca7394','#fb9d93'));
        path('M-60 -4 Q-27 -5 -22 -13 Q-6 -9 4 -21 Q17 -26 23 -11 Q37 -14 43 -7 L53 -4Z', '#ec91a2');
        oval(35, 8, 62, 1.1, '#ffd9a085'); oval(-63, 12, 25, .7, '#ffd99faa');
      }, size);
    }
  }
  function headlands() {
    for (let i = -1; i < 18; i++) {
      const x = i * 57, high = 7 + 26 * hash(8 + i);
      at(x, 173, () => {
        path('M-62 0 Q-37 -5 -23 -17 L-13 -19 -6 -31 6 -34 13 -25 18 -25 26 -10 57 0Z', '#955e85');
        path('M-62 0 L-22 -16 -12 -17 -6 -30 4 -34 -3 -28 -2 -17 -10 -7Z', '#c2758c');
        for (let j = 0; j < 7; j++) {
          const u = j * 4 - 15, h = hash(i * 30 + j) * 14;
          rect(u, -18 - h, 3.8, h + 12, '#955e85');
        }
      }, high / 35);
    }
  }
  function cottage(x, y, s) {
    at(x, y, () => {
      rect(-10,-17,20,18,'#484470');
      path('M-14 -16 L-7 -26 8 -27 14 -16Z', '#393960');
      path('M-14 -16 L-7 -26 0 -16Z', '#745575');
      line(-14,-16,-7,-26,'#ef9e85',1);
      for (const dx of [-7,1,5]) rect(dx,-12,2.4,4,'#f9b57a');
      rect(5,-29,2,7,'#393960');
    }, s);
  }
  function beacon() {
    // The lighthouse stands on its own rock, with its lamp at (0,-114).
    path('M-109 0 L-88 -9 -80 -9 -66 -24 -40 -26 -28 -36 21 -39 43 -26 56 -25 80 -8 104 0Z', '#474471');
    path('M-99 -1 L-67 -24 -53 -23 -62 -18 -67 -7 -36 -24 -48 -5Z M-47 -25 L-28 -36 17 -39 -18 -33 -31 -21Z', '#93607b');
    path('M-20 -33 L-12 -104 H12 L20 -33Z', '#e6a894', '#393961', 2);
    path('M-18 -55 L15 -79 17 -61 -19 -37Z M-14 -89 L5 -104 12 -103 13 -91 -16 -71Z', '#bb536a');
    path('M2 -33 L2 -104 12 -104 20 -33Z', '#43396877');
    for (const y of [-48,-72,-94]) box(-4,y,4,7,'#ffcd75','#514063',2);
    box(-19,-107,38,5,'#534063','#353452');
    box(-10,-120,20,13,'#ffd176','#483a5a');
    for (const x of [-16,-9,-4,5,9,16]) line(x,-106,x,Math.abs(x)>10?-113:-121,'#433655',1.6);
    line(-17,-113,17,-113,'#684056',1);
    path('M-15 -120 Q-6 -125 0 -135 Q6 -125 15 -120Z','#854366','#393857',1.5);
    line(0,-133,0,-142,'#523953',1.6); oval(0,-142,1.9,1.9,'#ffde85');
    cottage(29,-26,1.04); cottage(-36,-19,.8);
    for (let i = 0; i < 3; i++) cottage(39+i*11,-14+i*5,.73-i*.07);
    for (let i = 0; i < 18; i++) oval(hash(i+7)*147-73,-hash(i)*9,6,3,'#393e66');
  }
  function waterfront() {
    // Walkways drop between the rooflines, well behind the playable pier.
    for (let i = 0; i < 4; i++) {
      const x = i * 61 - 122;
      for (const dx of [0, 5]) path(`M${x} -49 Q${x+30.5} ${-15+dx} ${x+61} -49`, null, '#635279', 1);
      for (let j = 1; j < 7; j++) oval(x+61*j/7,-49+68*(j/7)*(1-j/7),1.1,1.3,'#ffd57f');
      rect(x-1,-58,2,57,'#564a73');
    }
    rect(121,-58,2,57,'#564a73');
    for (let i = 0; i < 17; i++) cottage(i * 15 - 125, -6, .62 + hash(i+4) * 1.08);
    rect(-142,-8,284,4,'#45436b');
    for (let i = 0; i < 28; i++) rect(i*10-137,-6,3,6,'#443d67');
  }
  function seaArch() {
    path('M-130 0 L-103 -11 -93 -32 -82 -36 -67 -66 -50 -64 -38 -88 -22 -80 -8 -81 1 -69 25 -60 42 -30 53 -33 64 -10 93 0 H15 Q9 -45 -18 -42 Q-43 -39 -45 0Z','#4f4774');
    path('M-117 -3 L-92 -32 -82 -35 -67 -66 -59 -63 -70 -49 -75 -33 -92 -18Z M-60 -44 L-40 -87 -22 -80 -39 -76 -39 -64Z M-14 -42 Q13 -44 20 -3 L15 0 Q7 -40 -14 -42','#a06081');
    path('M63 0 L82 -19 88 -18 101 -60 114 -48 120 -11 139 0Z M-158 0 L-142 -10 -139 -18 -130 -19 -125 0Z','#62517e');
    path('M-53 -66 L-38 -89 -29 -87 -30 -83 -47 -66Z M80 -8 L99 -60 105 -53 99 -50Z','#e88a85');
    for (let j = 0; j < 11; j++) oval(hash(j)*57-49,-68-hash(j+8)*12,5,5,'#52436d');
  }
  function skiff() {
    path('M-34 -9 Q-9 -6 31 -10 L23 -1 Q-6 2 -26 -1Z', '#32355c');
    line(-6,-2,-6,-60,'#3a3861',1.6);
    path('M-3 -56 Q19 -45 22 -16 Q10 -12 -3 -13Z', '#eb9689','#664369',1.1);
    path('M-2 -49 Q11 -39 18 -19 L14 -18 Q10 -34 -2 -37Z', '#ffc78d');
    path('M-10 -46 Q-26 -30 -29 -14 L-10 -15Z','#925c80');
    path('M-6 -59 L-19 -57 -6 -54Z','#bc5771');
    for (let i = 0; i < 4; i++) rect(-17+i*8,-6,2,2,'#ffbf6b');
  }
  function reflected(key, x, y, w, h, s, paint) {
    if (x < -w*s/2 || x > LW+w*s/2) return;
    at(x,y,() => {
      const layer = () => stamp(key,-w/2,-h,w,h,() => at(w/2,h,paint));
      layer();
      ctx.scale(1,-.62); ctx.globalAlpha = .27;
      layer();
    },s);
  }
  function estuary(cam) {
    const t = G.t, port = G.map.hub, sun = port ? 318 : 418;
    ctx.save();
    stamp(port?'sunPort':'sunSlack',0,0,LW,LH,() => sunset(sun,port));
    for (const [name, speed, drift, paint] of [['clouds',.04,t*2.5,clouds],['isles',.085,0,headlands]]) {
      const x = hpx(wrap(drift-cam*speed,960));
      for (const u of [x-960,x]) if (u<LW && u>-960) stamp(name,u,0,960,174,paint);
    }
    for (let i=0;i<6;i++) {
      const x = wrap(127*i+t*11-cam*.12,740)-50, y = 54+17*(i%4)+6*Math.sin(i+t*.74);
      const v = Math.sin(4*t+i)*3.4;
      path(`M${x-7} ${y+v} q4 -2 7 ${-v+2} q2 ${v-4} 7 ${v-2} q-4 0 -7 ${-v+3}Z`,'#423963','#423963',.7);
    }
    const offset = cam*.185 + (port ? 0 : 372);
    for (let i = Math.floor((offset-180)/900); i*900-offset < LW+180; i++) {
      const x = i*900-offset;
      if (port) reflected('wharf',x+90,185,330,70,.96,waterfront);
      else reflected('arch',x+85,185,326,107,1.04,seaArch);
      const bx = x+(port ? 565 : 497), by = 185;
      reflected('light',bx,by,224,150,.89,beacon);
      const lx = bx, ly = by-114*.89, beam = Math.sin(t*.84);
      if (lx > -234 && lx < LW+234) {
        at(lx,ly,() => {
          ctx.scale(beam,1);
          const g = ctx.createLinearGradient(0,0,235,0);
          g.addColorStop(0,'#fff8bf8a'); g.addColorStop(1,'#ffe59400');
          path('M0 -3 L235 -23 V18 L0 3Z',g);
        });
        glow(() => halo(lx,ly,29,'255,168,66',.57+.33*Math.cos(t*.84)));
        flashPoint(lx,ly,5+2*Math.cos(t*.84),'#ffffcb');
      }
    }
    for (let i=0;i<4;i++) {
      const x = wrap(i*243+134-cam*.31+t*(2+i*.8),962)-48;
      reflected('skiff',x,192+i*12+.75*Math.sin(t*1.4+i),76,66,.44+i*.16,skiff);
    }
    // Fine, broken highlights across the reflections keep the sea glassy.
    for (let i=0;i<252;i++) {
      const d = hash(800+i)**1.27*122;
      const x = wrap(hash(i+28)*700-cam*(.14+d*.003)+3*Math.sin(t*1.4+i),700)-30;
      const y = horizon+1+d, light = Math.abs(x-sun)<33+d*.55;
      const speed = Math.sin(t*2.1+i*15);
      const w = (3+hash(i)*12+d*.06)*(1+speed*.32);
      oval(x,y,w,.28+d*.005,light ? '#ffe7aaab' : i%3 ? '#ffdfbf54' : '#384b7863');
      if (light && i%4===0 && speed>.1) flashPoint(x,y,speed*2.9,'#fffef1');
    }
    ctx.restore();
  }

  // Odo's ferry. The hull rides behind the walking surface at both berths.
  function cabin() {
    path('M-89 -31 L-86 -67 -28 -67 -25 -31Z',ramp(-67,-31,'#803e42','#c86c3e','#643942'),ink,2);
    for (let j=0;j<4;j++) line(-85,-57+j*6,-27,-57+j*6,'#7c443f',1);
    for (const x of [-85,-62,-33]) box(x,-63,5,31,'#844039');
    for (const x of [-72,-45]) {
      oval(x,-50,9.7,10,'#743342',ink,1.2);
      oval(x,-50,8,8,ramp(-58,-42,'#ffaf35','#fff99e'),brass,1.8);
      line(x,-58,x,-42,'#904132',1.8); line(x-8,-50,x+8,-50,'#904132',1.4);
      path(`M${x-6} -54 l3 -2`,null,'#ffffe0',1.8);
    }
    // Curved, overlapping courses of roof tiles.
    path('M-98 -65 Q-79 -66 -65 -85 L-46 -85 Q-34 -68 -15 -66 Q-38 -57 -98 -61Z','#106579',ink,2);
    for (const y of [-67,-73,-79]) {
      const u = (y+79)*1.75;
      path(`M${-70-u} ${y} q${12+u} 5 ${29+u*2} 0`,null,'#2fb2ac',2);
    }
    path('M-97 -65 Q-54 -58 -16 -66 L-21 -61 Q-59 -55 -94 -61Z',brass,'#653139',1.4);
    box(-69,-87,26,4,'#f18b36',ink,2);
    line(-65,-86,-47,-86,cream,1.5);
    oval(-56,-88,3.5,3.5,'#ffb535',ink,1.5);
    for (const x of [-90,-22]) line(x,-61,x,-43,'#69343c',1.6);
  }
  function hull() {
    path('M-107 -46 C-65 -32 32 -19 101 -49 Q91 -14 61 -3 Q-4 4 -79 -4 Q-98 -11 -107 -46Z',ramp(-46,0,'#ef8447','#ac463e','#643342','#362840'),ink,2.6);
    for (let i=0;i<3;i++) {
      const y = -26+i*7;
      path(`M${-97+i*5} ${y} Q-6 ${y+20} ${91-i*6} ${y-3}`,null,'#4c2b40',1.6);
      path(`M${-95+i*5} ${y+1} Q-6 ${y+21} ${89-i*6} ${y-2}`,null,'#bd6448',.9);
    }
    for (const i of [-2,-1,0,1,2]) line(i*34,-24,i*30,-4,'#3b2a42',3);
    path('M-107 -46 Q-4 -15 101 -49 L97 -36 Q3 -6 -103 -33Z','#116075',ink,1.5);
    path('M-104 -36 Q-4 -6 97 -39 M-89 -13 Q-3 7 78 -15',null,brass,2);
    path('M-110 -47 Q-5 -17 101 -51',null,ink,6);
    path('M-110 -47 Q-5 -17 101 -51',null,'#ffa446',3.4);
    path('M-108 -48 Q-5 -18 100 -52',null,cream,1.1);
    for (let j=-4;j<=4;j++) {
      const x=j*18, y=-27-x*x*.0016;
      oval(x,y,1.5,1.4,'#ffd66b');
      if (j%2) {
        oval(x,y+12,5.1,5.1,'#dd8445',ink,1);
        oval(x,y+12,3.4,3.4,'#165268','#f6b85e',1);
        oval(x-1,y+11,1.2,1.2,'#ccf9ef');
      }
    }
    // A carved, curled leaf over the prow.
    path('M63 -20 Q82 -34 80 -56 Q91 -54 93 -47 C99 -65 112 -60 118 -74 Q123 -50 105 -43 Q98 -22 63 -20Z','#e17830',ink,2);
    path('M73 -24 Q94 -38 87 -50 L94 -44 Q104 -59 116 -65 Q112 -48 101 -47 L97 -40 Q89 -27 73 -24Z','#ffda59');
    path('M80 -29 Q92 -26 107 -52 Q95 -50 99 -42 Q102 -39 103 -44',null,cream,1.6);
    oval(92,-40,6.2,6.2,'#28c2be','#70313c',1.6);
    oval(91,-42,2.7,2.1,'#eaffd6');
    path('M-99 -44 Q-85 -13 -61 -19 T-23 -32',null,'#352039',3.5);
    path('M-99 -44 Q-85 -13 -61 -19 T-23 -32',null,'#e6a55a',1.7);
    // Tied life ring.
    oval(-66,-24,11.5,11.5,'#622e3b',ink,2);
    for (let j=0;j<8;j++) {
      ctx.beginPath(); ctx.arc(-66,-24,8.5,j*Math.PI/4,(j+1)*Math.PI/4+.03);
      ctx.lineWidth=5.3; ctx.strokeStyle=j%2?'#ff5538':'#fff0c9'; ctx.stroke();
    }
    line(-70,-34,-69,-39,brass,2); line(-63,-34,-62,-38,brass,2);
  }
  function canvasSail(t) {
    const billow = Math.sin(2.5*t)*3, hem = Math.sin(2.5*t-1.4)*2;
    const tip = 60+billow, foot = 57+hem;
    path(`M-8 -126 Q${tip} -112 ${foot} -46 Q22 -49 -12 -39 Q1 -83 -8 -126Z`,ramp(-127,-43,'#ffe597','#fff6c9','#ffd788','#e39854'),ink,2.2);
    path(`M-8 -126 Q${tip} -112 ${foot} -46 L${foot-8} -47 Q${tip-9} -104 -8 -119Z`,'#d94839');
    path(`M-9 -52 Q27 ${-65+hem} ${foot-1} -56 L${foot} -46 Q22 -49 -12 -39Z`,'#dd4839', '#773245',1);
    path(`M-6 -48 Q25 ${-61+hem} ${foot-1} -52`,null,'#ffbf58',1.8);
    path(`M-5 -120 Q${34+billow} -91 35 -56 M-6 -118 Q7 -88 4 -56`,null,'#b9654266',1);
    path('M-5 -122 Q4 -71 -7 -50',null,'#fff8d9',2);
    // The salt bell crest repeats on the map and on the mooring posts.
    at(19+billow*.45,-81,() => {
      oval(0,0,14,14,'#16797c','#c26339',1.2);
      oval(0,0,12,12,'#165268','#60d5c1',1.3);
      gildedBell(0,-10,.72,0,true);
      path('M-14 8 Q-9 4 0 8 T15 7 Q10 15 0 12 T-14 8Z','#1d9391','#fff4c9',1);
    },1,-.13);
    line(-18,-39,62,-47,ink,4); line(-18,-39,62,-47,'#bd6740',2);
    for (let j=0;j<6;j++) line(-9+j*13,-42-j*1.2,-8+j*13,-38-j*1.2,cream,1.5);
  }
  function vessel(t, arriving) {
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.imageSmoothingEnabled = true;
    const mast = -12;
    path('M-99 -41 Q-39 -61 -12 -130 Q35 -64 89 -45 M-12 -116 Q-24 -62 -70 -35', null,ink,1.5);
    path('M-99 -40 Q-38 -60 -12 -129',null,'#ffd086',.75);
    for (const [x,y] of [[-68,-55],[-51,-72],[-31,-94]]) lantern(x,y,.68,x);
    box(mast-3,-137,6,110,'#97482b',ink,2,1.7);
    rect(mast-2,-136,1.6,99,'#ffc05c');
    windFlag(mast,-136,1.1,'#e44a36',t);
    oval(mast,-138,4.2,4.2,'#ffae32',ink,1.6); oval(mast-1,-139,2,2,cream);
    for (const y of [-123,-119,-114,-109]) box(-17,y,10,3,'#e7a356');
    canvasSail(t);
    stamp('cabin',-101,-94,92,68,() => at(101,94,cabin));
    for (const x of [-90,-22]) lantern(x,-50,1.1,x);
    box(67,-83,5,48,'#ac5932',ink,2,1.6);
    line(70,-67,84,-80,ink,4); line(70,-67,84,-80,brass,2);
    box(62,-85,32,5,'#ef9940',ink,2,1.4);
    windFlag(69,-94,.65,'#198a83',t+.9);
    line(69,-94,69,-85,'#683545',2);
    gildedBell(85,-81,.89,Math.sin(2*t)*.1+arriving*.36*Math.sin(12*t),true);
    glow(() => halo(84,-69,20,'255,162,51',.34+arriving*.32));
    stamp('hull',-114,-77,240,84,() => at(114,77,hull));
  }
  function river(x) {
    // A stretch of water behind the grass makes a berth in Bellroot Grove.
    at(x,GY,() => {
      path('M-187 0 Q-153 -33 -72 -39 Q33 -52 132 -31 L172 0Z',ramp(-45,0,'#225965','#329996','#65d2ba'));
      for (let i=0;i<41;i++) {
        const u = hash(i)*302-151+3*Math.sin(i+G.t*2);
        oval(u,-hash(i+51)*22-3,hash(i+5)*10,.6,'#abffd578');
      }
      for (const side of [-1,1]) {
        ctx.save(); ctx.scale(side,1);
        for (let j=0;j<14;j++) {
          const u=119+j*4;
          path(`M${u} -2 q-2 -14 ${hash(j)*18-10} ${-12-hash(j)*25} L${u+4} -1Z`,j%2?'#216453':'#528c40');
          if (j%4===0) oval(u,-28,2.8,7,'#ab6131',ink,.8);
        }
        ctx.restore();
      }
    });
  }
  function ferry(q, locked) {
    const x = X(q.x), y = Y(q.y || GROUND), t = G.t;
    const port = G.mapId === 'driftmoor', face = port ? 1 : -1;
    const wake = clamp(1-(t-G.ferryT)/1.15,0,1);
    if (!port) river(x);
    const slide = face * 100 * wake * wake;
    at(x-slide,y-13+1.65*Math.sin(t*1.95),() => {
      ctx.scale(face,1);
      oval(0,2,108,5,'#1b284c99');
      at(0,0,() => vessel(t,wake),1,.019*Math.sin(t*1.95-.6));
      for (let j=0;j<26;j++) {
        const u = j*8-100+Math.sin(j+t*2)*4;
        oval(u,3+Math.sin(j+t*3)*1.5,hash(j)*9+1,.8,j%2?'#a9f6e7':'#fff0bd');
      }
      if (wake>0) for(let i=0;i<15;i++) {
        const k = (t*1.7+hash(i))%1;
        oval(77+32*k,-(8+hash(i+3)*16)*Math.sin(k*Math.PI)*wake,1+hash(i),1.2,'#d9fffa');
      }
    });
    for (const side of [-1,1]) {
      const end = x+side*110;
      ctx.save(); ctx.globalAlpha=clamp(1.7-4*wake,0,1);
      path(`M${end} ${y-20} Q${x+side*92} ${y+2} ${x+side*63-slide} ${y-34}`,null,'#633741',3);
      path(`M${end} ${y-21} Q${x+side*92} ${y+1} ${x+side*63-slide} ${y-35}`,null,'#e3a45b',1.6);
      ctx.restore();
      bollard(end,y);
    }
    if (x < -75 || x > LW+75) return;
    const title = MAPS[q.to].name + ' Ferry', w = tw(title)+21;
    const cx = clamp(x,w/2+4,LW-w/2-4), top = y-181;
    enamel(cx-w/2,top,w,16,5,'#1e2845f5','#ffcb73');
    for (const side of [-1,1]) flashPoint(cx+side*(w/2-5),top+8,2.2,'#ffc25c');
    ptxt(title,cx,top+11.5,'#ffedbf',.5,null);
    if (G.p && Math.abs(G.p.x-q.x)<40 && Math.abs(G.p.y-(q.y || GROUND))<4) hint(locked ? 'Locked' : 'E Board',cx,top-8);
  }

  function bollard(x,y) {
    box(x-5,y-20,10,21,'#7a463a',ink,2,1.5);
    rect(x-3,y-18,2,17,'#c97d48');
    oval(x,y-20,5.5,2.3,'#edaa64',ink,1.3);
    for (const v of [9,12,15]) box(x-6,y-v,12,3,'#e7b367','#744036',1);
  }
  function mooring(x,y) {
    at(x,y,() => {
      box(6,-63,9,63,'#6b3a3c',ink,2,2);
      rect(7.5,-62,2.5,58,'#cc7741');
      line(11,-34,-12,-57,ink,6); line(11,-34,-12,-57,'#a85537',3);
      box(-28,-61,50,6,'#a85a3a',ink,2,1.5);
      rect(-26,-60,45,1.5,brass);
      for (const dx of [3,7,11,15]) line(dx,-63,dx+1,-53,'#edb668',2);
      oval(10,-65,4,4,'#48d3ca',ink,1.6);
      gildedBell(-14,-56,1.23,Math.sin(G.t*1.36)*.045,false);
      bollard(10,0);
    });
  }
  function beam(x, y, u, v, w) {
    line(x,y,u,v,ink,w+2);
    line(x,y,u,v,'#794449',w);
    line(x-1,y,u-1,v,'#b56d49',w*.42);
  }
  function barrel(x, y, s) {
    at(x,y,() => {
      path('M-9 -24 Q-13 -11 -9 0 Q0 2 9 0 Q13 -11 9 -24Z','#9d5635',ink,1.5);
      for (const dx of [-6,-2,3,7]) line(dx,-22,dx,-2,dx<0?'#cf8342':'#6c3839',1.6);
      for (const dy of [-19,-6]) box(-11,dy,22,3,'#627589',ink,1);
      oval(0,-24,9.1,2.8,'#cf8c53',ink,1.3);
      oval(0,-24,6.2,1.3,'#7a4042');
    },s);
  }
  function grass(x, y, s) {
    at(x,y,() => {
      for(let j=-3;j<=3;j++) {
        const u = j*5, h = hash(j+31)*10;
        path(`M-3 0 Q${u-5} ${-16+h} ${u*1.4} ${-21+h} Q${u} -8 4 0Z`,j%2?'#3d9b85':'#247176','#28435b',.8);
      }
      for (let j=0;j<5;j++) oval(j*4-9,-4-hash(j+8)*4,2,2,j%2?'#ffc44a':'#ff8064','#8e4651',.6);
    },s);
  }
  function roundWindow(x,y,s) {
    at(x,y,() => {
      oval(0,0,13,13,'#a86440',ink,1.7);
      oval(0,0,10.2,10.2,ramp(-11,11,'#ff923a','#ffe47a'), '#ffe2a0',1.4);
      line(0,-10,0,10,'#734047',2); line(-10,0,10,0,'#734047',2);
      path('M-8 -3 Q-7 -6 -4 -7',null,cream,1.8);
      halo(0,0,25,'255,152,62',.22);
    },s);
  }
  function boathouse(style) {
    const blue = style===0;
    const roof = blue ? ['#205375','#21858e','#48baad'] : ['#873747','#be5045','#ff8852'];
    // Posts run down behind the dry ledges. The shop and the sail loft share the same timber frame.
    for (const x of [-53,47]) {
      beam(x,-78,x,0,10);
      beam(x,-20,x-Math.sign(x)*25,-49,5);
    }
    box(-58,-99,116,92,ramp(-101,0,'#77404d','#bd6951','#693d4c'),ink,2,1.7);
    for (let j=0;j<9;j++) {
      line(-57,-13-j*10,57,-13-j*10,'#6e3848',1.4);
      rect(-56,-12-j*10,112,1,'#f895585e');
    }
    for (const x of [-55,-25,20,53]) box(x,-100,6,94,'#603948','#392b44');
    box(-24,-47,42,42,'#442c44',ink,5,2);
    box(-20,-44,34,39,'#237079',ink,4);
    for (let j=0;j<4;j++) rect(-16+j*8,-42,1,37,'#17465e');
    oval(8,-22,2.5,2.5,brass,ink);
    box(-25,-10,45,6,'#be7051'); box(-29,-5,53,5,'#df985a');
    for (const x of [-39,38]) for(const y of [-74,-28]) roundWindow(x,y,.81);
    box(-15,-91,27,29,'#492f45',ink,9);
    for(let i=0;i<3;i++) box(-12+i*7,-87,5,20,ramp(-86,-66,'#ffb64a','#fff2a0'),'#ab513a',2);
    box(31,-147,15,40,'#814249',ink,2,1.7);
    for (let i=0;i<4;i++) rect(33,-142+i*7,11,1.4,'#ba6950');
    box(28,-147,21,6,'#b55a42',ink);
    path('M-75 -94 Q-55 -103 -35 -136 H29 Q48 -105 72 -97 Q39 -86 -75 -94Z',roof[0],ink,2.4);
    for (let i=0;i<5;i++) {
      const y=-99-i*8, span=63-i*7;
      path(`M${-span-3} ${y} q${span} 5 ${span*2} 0`,null,roof[1],6);
      for (let j=-span+4;j<span-7;j+=9) {
        const d = 1-j*j/(span*span);
        path(`M${j-2} ${y+1+3*d} q4 4 9 0`,null,roof[2],1.3);
      }
    }
    box(-39,-139,74,6,roof[2],ink,2,1.5);
    path('M-74 -96 Q0 -88 71 -98 L67 -92 Q0 -84 -70 -91Z','#dc864d',ink,1.5);
    path('M-33 -95 L-6 -138 24 -95Z','#a14c40',ink,1.5);
    path('M-37 -95 Q-22 -109 -6 -144 Q10 -112 29 -95',null,ink,7);
    path('M-37 -95 Q-22 -109 -6 -144 Q10 -112 29 -95',null,brass,3);
    roundWindow(-5,-111,.9);
    oval(-6,-144,4,4,'#ffca64',ink,1.7);
    for (const x of [-53,51]) grass(x,-8,.69);
    barrel(-66,-1,1.12); barrel(59,-1,.84);
  }
  function stall() {
    for (const x of [-70,70]) beam(x,0,x,-86,6);
    box(-69,-62,138,54,'#512d40',ink);
    for(let i=0;i<10;i++) {
      const x=-60+i*13;
      line(x,-58,x,-34,'#d3915a');
      oval(x,-36,3,6,i%2?'#74bcc3':'#e98555',ink);
      path(`M${x} -40 l-4 -6 h8Z`,cream,ink);
    }
    box(-76,-24,152,24,'#913d35',ink,3,1.6);
    for(let i=0;i<4;i++) {
      const x=-69+i*35;
      box(x,-21,31,18,'#bd6f49');
      for(let j=0;j<5;j++) oval(x+5+j*5.2,-23-hash(j+i*6)*4,4.4,4.5,['#f55631','#f6b831','#7aba49','#f7884a'][i],ink,.8);
    }
    for(let i=0;i<10;i++) {
      const x=i*16-80;
      path(`M${x*.78} -86 h12.48 L${x+16} -64 v6 q-8 9 -16 0 v-6Z`,i%2?'#dc483a':'#ffe19f',ink,1.2);
      rect(x+1,-63,14,1.4,'#fff5bd');
    }
    box(-68,-88,136,5,'#844249',ink);
    barrel(77,-1,.9);
  }
  function garland(x,y,end,depth) {
    const w=end-x;
    if (end < -20 || x > LW+20) return;
    path(`M${x} ${y} q${w*.5} ${depth*2} ${w} 0`,null,'#49324a',1.8);
    const n = Math.round(w/25);
    for(let i=1;i<n;i++) {
      const u = i/n, sx = x+w*u, sy = y+4*depth*u*(1-u);
      if (!(i%3)) lantern(sx,sy+8,1,i);
      else at(sx,sy,() => {
        path('M-6 0 H6 L1 13Z',i%2?'#ec6542':'#21a69d',ink,.9);
        line(-4,3,4,3,'#ffe591',1.4);
      },1,Math.atan(4*depth*(1-2*u)/w)+.1*Math.sin(G.t*3+i));
    }
  }
  function harbor() {
    for (const [a,b,y] of [[705,995,123],[995,1430,123],[1880,2260,129],[2440,2820,153],[3370,3780,139],[3780,4035,139]]) {
      garland(X(a)-4,y,X(b)-4,26);
    }
    for (const pos of [995,2440,4035]) if (visible(pos,64)) {
      const x=X(pos);
      beam(x-4,GY,x-4,112,5);
      windFlag(x-4,110,.82,'#d54f40',G.t+pos);
      oval(x-4,110,3,3,brass,ink);
      lantern(x+10,164,1.3,pos);
      beam(x-3,155,x+14,155,3);
    }
    for (const [pos, style] of [[705,0],[1430,1],[1880,0],[2260,1],[2820,0],[3370,1],[3780,0]]) if(visible(pos,195)) {
      const x=X(pos);
      line(x-4,122,x-4,146,ink,2.4);
      oval(x-4,122,2.5,2.5,brass,ink);
      stamp('hut'+style,x-92,GY-154,184,156,()=>at(92,154,()=>boathouse(style)));
      lantern(x-60,GY-82,1.24,pos); lantern(x+59,GY-82,1.24,pos+1);
      for(let i=0;i<5;i++) {
        const k=(G.t*.22+i/5+pos*.1)%1;
        oval(x+38-29*k+Math.sin(G.t*2+i)*4,GY-148-56*k,4+k*8,4+k*6,`rgba(255,219,197,${.27*(1-k)})`);
      }
    }
    for(const pos of [2060,3165]) if(visible(pos,148)) {
      const x=X(pos);
      stamp('stall',x-90,GY-95,180,96,()=>at(90,95,stall));
      for (const dx of [-68,68]) lantern(x+dx,GY-47,1.04,pos+dx);
    }
    for (const pos of [1350, 3000, 4090]) if (visible(pos,64)) mooring(X(pos),GY);
    for (const pos of [940,1555,1750,2580,3240,3990]) if (visible(pos,85)) {
      grass(X(pos),GY,.9); barrel(X(pos+29),GY,1);
    }
    deck(X(0),GY,wpx(G.map.w),true);
  }

  // The light edge is always the exact collision surface, including over a wreck.
  function deck(x,y,w,pier=false) {
    const left = Math.max(-60,x), right = Math.min(LW+60,x+w);
    if (pier) for(let i=Math.max(0,Math.floor(-x/66)-1); x+i*66<right;i++) {
      const u=x+i*66;
      box(u+3,y+9,60,18,'#79434b',ink,6,1.7);
      rect(u+6,y+15,54,2,'#442e47');
      for(const dx of [11,45]) box(u+dx,y+9,7,19,'#385068',ink,2);
      oval(u+25,y+29,19,1,'#89ced4aa');
    }
    const count=Math.max(1,Math.round(w/28)), plank=w/count;
    rect(left,y,right-left,12,'#30273d');
    rect(left+2,y+6,right-left-4,4,'#804141');
    for(let i=Math.max(0,Math.floor((left-x)/plank));i<count && x+i*plank<right;i++) {
      const u=x+i*plank;
      box(u,y,plank,7,['#b85c39','#9b503a','#cd7441'][i%3],ink,1.5,1.25);
      rect(u+.5,y,plank-1,1.7,'#ffda8a');
      rect(u+6,y+3,5+hash(i)*10,.8,'#ffc07098');
      oval(u+3,y+4,1,1,'#573242');
      if(i%4===1) box(u+9,y+7,7,5,'#405269',ink,1);
    }
    if (pier) return;
    for(const side of [1,-1]) {
      at(side>0?x:x+w,y,() => {
        ctx.scale(side,1);
        path('M4 9 L27 9 13 22 7 22Z','#81413b',ink,1.2);
        box(6,-3,11,22,'#934634',ink,2,1.4);
        oval(11.5,-3,5.6,1.7,'#edb36a',ink);
        for(let i=0;i<3;i++) box(4,3+i*3.6,15,3.5,'#e89a47','#713941',1.4);
        if(!G.map.hub) {
          line(12,15,12,22,'#472a42',1.5);
          oval(12,24+Math.sin(G.t*2+x*.01),3.5,5,'#ef6344',ink,1);
          rect(9,23+Math.sin(G.t*2+x*.01),6,2,cream);
        }
      });
    }
  }

  function sunkenHull() {
    // A raised stern cabin, two missing ribs and the broken bowsprit.
    path('M-148 -48 L-92 -45 -81 -21 -28 -15 -23 -8 -18 -17 32 -17 50 0 48 -20 69 -20 77 -14 85 -24 128 -39 Q122 -12 93 17 H-112 Q-139 1 -148 -48Z',ramp(-44,9,'#97534c','#703e4b','#413451','#2d354f'),'#352940',2.4);
    path('M-143 -34 Q-94 2 110 -21 M-136 -15 Q-16 9 101 -8 M-142 -26 Q-77 -3 108 -17',null,'#b47562',1.1);
    path('M-149 -48 L-91 -45 -82 -23 -28 -15 M-18 -16 L32 -17 M80 -22 Q113 -32 135 -45 L155 -52',null,'#352e46',6);
    path('M-149 -49 L-91 -46 -82 -24 -28 -16 M-18 -17 L32 -18 M80 -23 Q113 -33 135 -46 L155 -53',null,'#d19964',2.3);
    for (let i=-5;i<=4;i++) {
      const x=i*22, y=-6-i*i*.52;
      if (i===2 || i===3) continue;
      oval(x,y,5.1,5,'#242e48','#995753',2.3);
      path(`M${x-4} ${y} q2 -6 8 -2`,null,'#e2a06b',1.2);
      line(x-9,y-7,x-5,12,'#38273b',3);
    }
    path('M-135 -47 L-141 -74 -98 -68 -94 -46Z','#653c4f','#352d46',2);
    for (let i=0;i<3;i++) {
      const u=-133+i*12;
      box(u,-68+i*1.5,9,14,i===1?'#613d50':'#dc8658','#302640',3,1.6);
      line(u,-62+i*1.5,u+9,-61+i*1.5,'#5e394d',1.4);
    }
    path('M-150 -73 L-137 -84 -125 -79 -121 -85 -109 -79 -95 -76 -87 -65Z','#32556a','#342d47',2.4);
    path('M-148 -75 L-120 -71 -118 -73 -87 -67',null,'#b78167',1.6);
    path('M-107 -44 Q-109 -29 -93 -18 L-100 -37 -90 -33 -95 -44Z M53 -24 L59 -8 62 -19 67 -9 73 -22Z','#216165');
    for (const dx of [-130,-102,-69,-42,78,114]) {
      const y = -9-hash(dx)*9;
      for(let i=0;i<5;i++) oval(dx+hash(i+dx)*14,y+hash(i+5)*9,2.2,2.7,'#839499','#324260',.9);
    }
  }
  function wreckFrame(tall,h) {
    const u = tall ? 128 : 92;
    for (const side of [-1,1]) {
      const x = side*u, foot = x - side*12;
      beam(foot,6,x,-h,5);
      line(foot,3,-x,-h+10,'#513749',1.5);
      line(foot,4,-x,-h+11,'#cb936f',.7);
      for(let i=0;i<3;i++) line(x-5,-h+i*4,x+5,-h+i*4,'#d79d61',2);
    }
    // These ropes sag and run diagonally, distinct from the gold climbing ropes.
    path(`M-127 -72 Q-60 -57 -34 ${-h-55} Q19 -59 129 -40 M-134 -67 Q-62 -48 4 ${-h-21}`,null,'#45364d',1.65);
    path(`M-121 -64 Q-60 -50 -31 ${-h-51} Q21 -52 123 -41`,null,'#b9856b',.9);
    beam(8,-4,-35,-h-55,8);
    path(`M-40 ${-h-53} l-1 -14 8 10 3 -6 2 9Z`,'#b67e5e','#423042',1.1);
    at(-25,-h-26,() => {
      beam(-59,-8,54,7,5);
      for(const x of [-7,-3,1,5]) line(x,-6,x+1,5,'#edb977',2.4);
    });
    if (tall) {
      at(66,-70,()=> {
        beam(0,49,10,-42,5);
        beam(-31,-27,42,-36,3);
        path('M-27 -26 L39 -34 Q19 -11 29 10 L11 4 6 10 5 -7 -3 0 -5 -12 -15 -7 -17 6 -25 -1 Q-14 -9 -27 -26Z', '#a97675','#533752',1.5);
        path('M-21 -22 L34 -29 M-19 -18 L30 -25',null,'#e4a572',1.7);
      });
    }
    sunkenHull();
  }
  function wrecks() {
    for (let i=Math.floor(G.cam/68);i*68<G.cam+W+68;i++) {
      const x=i*68+hash(i)*24+17;
      if (pitAt(x) || pitAt(x+38) || pitAt(x-38)) continue;
      if (i%5===1) barrel(X(x),GY,.78);
      else if (hash(i+27)>.38) grass(X(x),GY,.55+hash(i)*.57);
      for(let j=0;j<1+i%3;j++) {
        const r=hash(i+j)*4+1.8;
        oval(X(x)+14+j*6,GY-r*.38,r,r*.52,'#ceb698','#544563',1);
      }
    }
    for (const [start,y,w,dir] of G.map.plats) {
      if (!dir) continue;
      const x = start + w/2, tall = y === 175;
      if (!visible(x,w/2+90)) continue;
      const h = GY-Y(y)-9, t = G.t;
      at(X(x),GY-9,() => {
        ctx.scale(dir,1);
        stamp('wreck'+start,-165,-235,330,256,()=>at(165,235,()=>wreckFrame(tall,h)));
        const flap = 3*Math.sin(t*2.3 + start);
        at(-25,-h-24,() => {
          path(`M-54 -7 L-8 -2 Q-21 9 -14 37 L-29 26 -30 33 -35 15 -41 24 -42 16 -52 30 Q${-41+flap} 3 -54 -7Z`, '#ca896e','#553749',1.4);
          path(`M7 0 L51 6 Q${40+flap} 15 52 49 L33 37 30 25 27 41 15 31 10 14Z`,'#a85e61','#533049',1.4);
          path('M-48 0 L-13 4 M11 6 L46 11',null,'#ffcd8b',2);
          path('M-44 4 L-15 7 M12 10 L45 15',null,'#f5b275',.9);
        });
        windFlag(-34,-h-53,.91,tall?'#216f73':'#b7434c',t);
        lantern(-132,-34,.92,start);
        for(let j=0;j<13;j++) oval(-127+j*19+3*Math.sin(t+j),-2+Math.sin(t+j)*1.5,hash(j)*9+1,1.1,'#a5f6ef9f');
      });
    }
  }

  // A sunken bell frame marks the Giant's bank. Its empty crown echoes the crest on the sail.
  function cistern() {
    const blue = '#153552', rim = '#318299', gold = '#9d8365';
    path('M-113 5 V-107 Q-113 -186 0 -231 Q113 -186 113 -107 V5 H88 V-105 Q86 -174 0 -206 Q-87 -174 -88 -105 V5Z',blue,'#0b2136',4);
    path('M-108 -106 Q-107 -181 0 -225 Q107 -181 108 -106 M-92 -105 Q-92 -172 0 -210 Q92 -172 92 -105',null,rim,2);
    line(0,-210,0,-155,'#092237',7);
    for (const dx of [-3,1]) line(dx,-207,dx,-154,gold,1);
    for (const side of [1,-1]) {
      ctx.save(); ctx.scale(side,1);
      for (let i=0;i<6;i++) {
        const a=i*.22;
        line(90*Math.cos(a),-106-98*Math.sin(a),109*Math.cos(a),-106-118*Math.sin(a),'#0f273e',2);
      }
      box(82,-110,36,112,blue,'#091f34',2,2);
      for(const dx of [88,96,104]) rect(dx,-107,3,110,'#22526c');
      for(const dy of [-120,-109,-38]) box(78,dy,44,9,rim,'#122640',2,2);
      box(80,-84,40,4,gold,'#163854');
      oval(100,-110,9,12,'#154358',gold,2);
      path('M100 -118 L105 -109 100 -101 95 -109Z','#4bdbd0');
      ctx.restore();
    }
    path('M0 -235 L16 -216 0 -192 -16 -216Z','#195469',gold,2);
    path('M0 -226 L8 -216 0 -205 -8 -216Z','#79e0d4');
    oval(0,-152,9,11,'#132c43','#766960',4);
    path('M-56 -73 Q-34 -87 -34 -119 Q-34 -145 0 -145 Q34 -145 34 -119 Q34 -87 56 -73Z',ramp(-145,-70,'#816653','#416364','#205568','#766551'),'#101f35',3);
    path('M-44 -79 Q-29 -95 -29 -117 Q-29 -138 -9 -141 Q-22 -128 -16 -117 Q-19 -90 -24 -81Z','#68ad9c88');
    path('M-33 -121 Q0 -131 33 -121 M-36 -99 Q1 -108 36 -99 M-47 -83 Q0 -92 47 -83',null,gold,2);
    oval(0,-72,57,10,'#846452','#10243c',2.6);
    oval(0,-70,49,6,'#0b2a42','#aa8868',1.6);
    path('M0 -124 L15 -104 0 -83 -15 -104Z','#21415c','#ad8a60',2.4);
    path('M0 -116 L8 -104 0 -92 -8 -104Z','#4ad8c8','#daf7c266',2);
    path('M24 -114 L17 -103 24 -101 18 -80',null,'#102938',2);
    for (const dx of [-48,-34,32,40]) path(`M${dx} -80 q-6 21 0 35 q-1 -19 8 -34Z`,'#206063');
  }
  function tidewell(cam) {
    const t=G.t, endCam=G.map.w*PXS-LW;
    for (let i=0;i<5;i++) {
      const x=wrap(i*191-cam*.25,955)-85;
      const end=x-95+Math.sin(t*.6+i)*11;
      path(`M${x} -8 h42 L${end+95} 278 H${end}Z`,ramp(0,280,'#61dfee00','#4ecad51b','#76e6ed02'));
      path(`M${x+52} 0 h7 L${end+113} 242 h-25Z`,ramp(0,242,'#71eeeb00','#6ef5ea1d','#76e6ed00'));
    }
    const bellX=347+(endCam-cam)*.47;
    if (bellX<LW+150) {
      halo(bellX,185,173,'23,223,203',.24);
      stamp('cistern',bellX-125,GY-239,250,244,()=>at(125,239,cistern));
      const light=.36+.12*Math.sin(2*t);
      glow(()=> {
        halo(bellX,GY-104,54,'64,253,213',light);
        for (const dx of [-100,100]) halo(bellX+dx,GY-109,28,'50,225,219',light);
      });
    }
    // Small shoals stay darker than targetable monsters.
    for(let i=0;i<3;i++) {
      const x=wrap(249*i+18*t-cam*.42,847)-70, y=109+i*54+14*Math.sin(t*.65+i);
      for(let j=0;j<6;j++) {
        const u=x-hash(j+15)*71, v=y+hash(11*j)*24+2*Math.sin(t*3+j);
        oval(u,v,5,1.9,'#0a3248');
        const tail=u-8+Math.sin(t*10+j)*1.4;
        path(`M${u-3} ${v} L${tail} ${v-3} v6Z`,'#0a3248');
        oval(u+2,v-.3,.55,.55,'#6dbec1');
      }
    }
    const shift=cam*.69;
    for (let j=Math.floor(shift/153)-1;j*153-shift<LW+45;j++) {
      const x=j*153-shift+hash(j)*77;
      if(x<-40 || x>LW+40) continue;
      at(x,GY,()=> {
        for(const side of [-1,1]) {
          ctx.save(); ctx.scale(side,1);
          const sway = 3+Math.sin(t*1.9+j)*3;
          path(`M3 0 Q-5 -26 ${sway} -41 L10 -57 15 -62 13 -45 24 -55 25 -48 13 -34 11 -25 27 -32 34 -47 37 -42 32 -26 13 -13 11 0Z`,side===1?'#126775':'#154960','#092744',1.4);
          for (const [dx,dy] of [[13,-61],[24,-53],[35,-45]]) oval(dx,dy,2.5,3,'#48aba9','#155571');
          ctx.restore();
        }
        halo(0,-42,36,'43,237,191',.15);
      },.54+hash(5*j)*.72);
      for(let i=0;i<7;i++) {
        const k = (t*.18+hash(j*7+i))%1;
        const u=x-4+Math.sin(i+k*7)*8, v=GY-49-k*133;
        ctx.save(); ctx.globalAlpha=.63*Math.sin(k*Math.PI);
        oval(u,v,2+i%3,2+i%3,'#3acddd26','#86fff7',.7);
        oval(u-1,v-1,1,.74,'#d6f4ff');
        ctx.restore();
      }
    }
  }

  function mapLabel(map,guide) {
    const w = Math.max(tw(map.name)+43,tw(guide)+44);
    enamel(5,5,w,30,6,'#15213df2','#e5ae67');
    oval(21,20,11.6,11.6,'#166273','#ffcf75',1);
    gildedBell(21,10,.72,.06*Math.sin(G.t*1.9),true);
    ptxt(map.name,37,17,'#fff3ca',0,null);
    ptxt(guide,37,29,'#9ee8ee',0,null);
    const age = G.t-G.landedT;
    if (age>2.55 || G.hunt || age<.2) return;
    if (Y(G.p.y)<98 || G.texts.some(o => Y(o.y)<62 && Math.abs(X(o.x)-LW/2)<132)) return;
    const k = clamp(Math.min((age-.2)*2.8,(2.55-age)*2),0,1);
    const name = map.name, half = tw(name)+40;
    ctx.save(); ctx.globalAlpha=k;
    at(LW/2,23-8*(1-ease(k)),() => {
      const shade = ctx.createLinearGradient(-half,0,half,0);
      shade.addColorStop(0,'#141b3700'); shade.addColorStop(.24,'#181c3bcc');
      shade.addColorStop(.76,'#181c3bcc'); shade.addColorStop(1,'#141b3700');
      rect(-half,-19,half*2,41,shade);
      for (const side of [-1,1]) {
        const tip = side*half*ease(k);
        line(side*6,-14,tip,-14,'#ffc875',.8);
        line(side*8,13,tip,13,'#ffa557',.7);
        flashPoint(tip,-14,2.8,cream);
      }
      flashPoint(0,-14,4,brass);
      path('M-11 12 Q-7 9 -3 12 T5 12 T13 12 M-7 16 Q-4 14 0 16 T8 16',null,'#74e4e8',1.3);
      ptxt(name,0,7,'#fff4ca',.5,'#231938',2,true);
    });
    ctx.restore();
  }
  return { estuary, ferry, mooring, mapLabel, harbor, deck, wrecks, tidewell };
})();
