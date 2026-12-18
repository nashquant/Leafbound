'use strict';
const bellrootScenes = (() => {
  const tau = Math.PI*2, {sin,cos} = Math;
  const rnd = hash;
  function path(fill, line, w=1) {
    if (fill) { ctx.fillStyle=fill; ctx.fill(); }
    if (line) { ctx.strokeStyle=line; ctx.lineWidth=w; ctx.stroke(); }
  }
  function oval(x,y,rx,ry,c,l,w=1,a=0) {
    ctx.beginPath(); ctx.ellipse(x,y,rx,ry,a,0,tau); path(c,l,w);
  }
  function poly(c,...p) {
    ctx.beginPath(); ctx.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2) ctx.lineTo(p[i],p[i+1]);
    ctx.closePath(); path(c);
  }
  function curve(c,w,x,y,cx,cy,ex,ey) {
    ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(cx,cy,ex,ey); path(null,c,w);
  }
  function run(x,y,k,fn) {
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);fn();ctx.restore();
  }
  function gradient(y,h,...colors) {
    const g = ctx.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i) => g.addColorStop(i/(colors.length-1),c));
    return g;
  }
  function sparkle(x,y,r,c) {
    poly(c,x,y-r,x+r*.22,y-r*.19,x+r*.8,y,x+r*.19,y+r*.18,x,y+r,x-r*.19,y+r*.18,x-r*.8,y,x-r*.21,y-r*.19);
  }
  function notes(view) {
    rect(0,0,LW,LH,gradient(0,360,'#10142e','#273363','#111731'));
    for(let i=0;i<170;i++) oval(rnd(i)*640,rnd(i+332)*360,.35+rnd(i+200),.65,'#b0dbff66');
    const dragons = view==='dragons';
    const slots = dragons ? [[161,248,121,'55,224,186'],[478,248,121,'129,137,255']] :
      [[110,123,64,'255,127,94'],[316,123,64,'146,217,88'],[537,123,64,'255,169,45'],
       [83,302,57,'255,165,66'],[239,302,57,'247,136,93'],[401,302,57,'50,208,251'],[558,302,57,'139,124,250']];
    for (const [x,y,r,c] of slots) {
      const cy=y-r*.71-(dragons?13:0);
      halo(x,cy,r*1.46,c,.46);
      for(const f of [1,1.075]) oval(x,cy,r*f,r*f,null,'rgba('+c+',.33)',f===1?1.4:.6);
      for(let i=0;i<12;i++){
        const a=i*tau/12;
        sparkle(x+sin(a)*r*1.04,cy+cos(a)*r*1.04,i%3?2.5:5,'#ffe6a4');
      }
      oval(x,y,r*.73,6,'#11122a77');
    }
  }
  function plate(view,pose,t) {
    function show(id,title,desc,x,y,scale,ox=0,dy=0,offset=0) {
      pose(id,x+ox,y+dy,scale,false,offset);
      ctx.imageSmoothingEnabled=false;
      ptxt(title,x,y+26,'#fff3c4',.5,'#130f2c',2);
      ptxt(desc,x,y+42,'#adede9',.5,'#111731');
      ctx.imageSmoothingEnabled=true;
    }
    if(view==='cast') {
      show('pip','Pip','Nectar sprite',110,123,2.5,0,0,3);
      show('knothop','Knothop','Root mimic',316,123,1.99);
      show('peal','Peal','Bell thief',537,123,2.22,8,0,2);
      show('neri','Neri','Bell apprentice',83,302,1.95);
      show('odo','Odo','Ferryman',239,302,2.02,0,0,3);
      show('rime','Rimewolf','Pack hunter',401,302,2.04,6);
      show('floe','Floe','Ice spirit',558,302,2.03);
    } else if(view==='residents') {
      show('elder','Elder Mira','Hearthvale',110,123,1.89);
      show('shop','Shopkeeper','Trading post',316,123,1.96,0,0,3);
      show('hale','Hale','Bellhaven',537,123,2.12);
      show('clover','Clover','Meadow florist',83,302,1.78);
      show('sorrel','Sorrel','Forest scout',239,302,1.98,0,0,3);
      show('flint','Flint','Cave smith',401,302,2.02);
      show('penn','Penn','Ridge courier',558,302,1.88,3,0,4);
    } else {
      show('vesper','Vesper','Keeper of the Drowned Belfry',161,258,1.94,0,-24+sin(t*3)*5);
      show('hoarfang','Hoarfang','Warden of the Glass Pass',478,258,1.62,0,-28,2);
    }
  }
  function lantern(x,y,k) {
    rect(x-.8,0,1.6,y,'#47243c');
    run(x,y,k,() => {
      rect(-.8,8,1.6,13,'#ec6037');
      oval(0,15,2,2,'#ffcb56');
      oval(0,0,9.5,12,'#ba3040','#51213a',1.4);
      oval(0,0,7.5,11,'#ff7333');
      oval(0,0,4.2,11,'#ffce55');
      for(const yy of [-11,10]) {
        rect(-6,yy-1,12,3,'#562339');
        rect(-4,yy,8,1,'#ffde7e');
      }
      sparkle(0,0,5,'#fffcd6');
      glow(() => halo(0,0,33,'255,100,18',.53));
    });
  }
  function plant(x,y,k,shade,petals) {
    run(x,y,k,() => {
      for (let i=-2;i<=2;i++) {
        const dx=i*4.7,h=12-Math.abs(i)*3;
        ctx.beginPath();ctx.moveTo(0,0);
        ctx.quadraticCurveTo(dx*.36-4,-h*.8,dx,-h);
        ctx.quadraticCurveTo(dx*.56+4,-h*.54,0,0);
        path(i%2?shade[0]:shade[1]);
        curve(shade[2],.53,0,0,dx*.42,-h*.62,dx*.91,-h*.86);
      }
      if (!petals) return;
      for(let i=0;i<5;i++) {
        const a=i*tau/5;
        oval(sin(a)*2.5,-12-cos(a)*2.5,1.9,2.8,petals,null,0,a);
      }
      oval(0,-12,2,2,'#ffb136');
      oval(-.7,-12.6,.9,.9,'#fffcc6');
    });
  }
  const grass=['#117c64','#60bd4a','#d3eb64'];
  const fern=['#0b4954','#117065','#61b870'];
  const kelp=['#176180','#16a6ab','#74f5d4'];
  function bush(x,y,r,shades,seed) {
    for(let pass=0;pass<3;pass++) {
      const a=r*(1-pass*.11);
      oval(x,y-r*pass*.21,a,a*.65,shades[pass]);
      for(let i=0;i<15;i++){
        const t=i*tau/15, z=seed+i*7+pass*31;
        const s=a*(.12+.21*rnd(z));
        oval(x+sin(t)*a*.86,y+cos(t)*a*.56-r*pass*.23,s,s*.84,shades[pass]);
      }
    }
    for (let i=0;i<65;i++) {
      const z=seed+i*3, a=rnd(z)*tau, d=Math.sqrt(rnd(z+1));
      oval(x+cos(a)*d*r*.9,y-r*.33+sin(a)*d*r*.6,r*(.029+rnd(z+2)*.052),r*.04,i%2?shades[1]:shades[3],null,0,a);
    }
  }
  function mushroom(x,y,k) {
    run(x,y,k,() => {
      oval(0,-6,3.5,7,'#ffe39e','#512543',1.1);
      oval(0,-11,10,5,'#f38454','#5c253a');
      ctx.beginPath();ctx.moveTo(-11,-11);ctx.quadraticCurveTo(-7,-28,5,-20);
      ctx.quadraticCurveTo(11,-17,11,-11);ctx.quadraticCurveTo(-3,-8,-11,-11);
      path(gradient(-21,12,'#ffb53a','#f6532e','#a62046'),'#762739',1);
      for (const [u,v,s] of [[-5,-16,2.6],[1,-19,1.6],[5,-14,2]]) oval(u,v,s,s*.72,'#fff3c9');
    });
  }
  function ridge(y,h,k,color,seed) {
    for(let i=0;i<17;i++){
      const x=(i-1)*46, top=y-h*(.31+rnd(i+seed)*.68);
      poly(color,x-49,y,x-21,top+27*k,x,top,x+24,top+28*k,x+63,y);
    }
  }
  function trunk(x,y,k) {
    run(x,y,k,() => {
      const bark=gradient(-280,280,'#29223d','#713541','#a14f36','#592d44');
      for(const dir of [-1,1]){
        curve('#482039',24,0,-100,dir*28,-182,dir*135,-196);
        curve('#853839',14,0,-100,dir*28,-188,dir*135,-200);
        curve('#d38040',3,0,-100,dir*28,-195,dir*135,-205);
      }
      ctx.beginPath();ctx.moveTo(-96,8);ctx.quadraticCurveTo(-22,-12,-43,-109);
      ctx.quadraticCurveTo(-54,-213,-73,-291);ctx.lineTo(61,-291);
      ctx.quadraticCurveTo(24,-207,38,-122);ctx.quadraticCurveTo(19,-29,98,6);
      path(bark,'#382138',3);
      for(let i=-3;i<=3;i++){
        const u=i*11;
        curve(i%2?'#54253e':'#6f3440',5,u*1.4,-264,u*1.2,-191,u,-115);
        curve(i%2?'#723740':'#512639',5,u,-115,u*.6,-35,u*2,1);
        curve(i%2?'#cf6940':'#8c4133',2,u+4,-114,u*.6+4,-35,u*2,1);
      }
      for(let i=0;i<22;i++){
        const u=rnd(i+735)*66-33,v=-30-rnd(i+41)*175;
        oval(u,v,3,7,'#633043');
        oval(u+1,v,2,5,'#a75234');
      }
    });
  }
  function cabin(x,y,k) {
    run(x,y,k,() => {
      rect(-36,-29,72,30,'#55283b');
      for (let i=-4;i<4;i++) rect(i*8,-26,7,26,i%2?'#b56637':'#e08b45');
      for (const u of [-21,0,21]) {
        oval(u,-13,8,12,'#5c2734');
        oval(u,-13,6,10,'#ffb934');
        rect(u-4,-15,8,9,'#fff59d');
        rect(u-.7,-23,1.4,19,'#a44728');
        rect(u-6,-14,12,1.4,'#a44728');
        glow(()=>halo(u,-12,22,'255,145,17',.48));
      }
      for(let i=0;i<3;i++){
        const w=49-i*10, y=-27-i*10;
        ctx.beginPath();ctx.moveTo(-w,y);ctx.quadraticCurveTo(-7,y-12,0,-72);
        ctx.quadraticCurveTo(8,y-12,w,y);ctx.quadraticCurveTo(0,y+7,-w,y);
        path(gradient(y-28,31,'#942636','#d5342c','#ff7731'),'#71303b',1.9);
        curve('#ffcf5c',1.5,-w,y,0,y+5,w,y);
      }
      oval(0,-72,4,4,'#ffcd52','#6e3b32');
      rect(-46,-1,92,6,'#53283a');
      rect(-47,-2,94,3,'#ffc060');
      for(const u of [-38,38]) plant(u,0,1.4,grass,'#ffbace');
    });
  }
  // part 0 paints the whole study. The game asks for 1, the far layer, and 2, the near layer on a clear ground,
  // and leaves out the floor: its own ground and platforms go there.
  function grove(part) {
    const far = part !== 2, near = part !== 1;
    if (far) {
    rect(0,0,LW,LH,gradient(0,300,'#39c4dc','#9cf3da','#fff3ae','#eabe66'));
    halo(350,100,174,'255,246,159',.8);
    ridge(246,149,1,'#90d4ac',38);
    for(let i=0;i<32;i++) {
      const x=i*24-14,y=126+rnd(i+6)*102;
      rect(x-4,y,8,270-y,'#609c91');
      bush(x,y,14+rnd(i+13)*38,['#56af8c','#64bf89','#8cd684','#bcea89'],i*74);
    }
    rect(0,188,LW,128,gradient(188,115,'#ffe98600','#fce19191','#3b9497'));
    }
    if (near) {
    for(const x of [170,472]) {
      trunk(x,265,.86);
      cabin(x,145,.78);
      bush(x+(x>320?-94:94),81,42,['#42824a','#65a940','#9fcd32','#ebf367'],x);
    }
    for (const col of ['#704038','#f0ae53']) {
      const w=col==='#704038'?8:3;
      curve(col,w,153,156,322,260,474,152);
      curve(col,w*.38,153,133,322,237,474,129);
    }
    for(let i=0;i<35;i++) {
      const t=i/34;
      const x=153+321*t,y=156+208*t-212*t*t;
      rect(x,y-5,6.8,9,'#924d38');
      rect(x,y-5,6.8,2,'#edb751');
      if(i%3===0) rect(x,y-26,2.5,29,'#633a3b');
    }
    for (const [x,k] of part ? [[0,1.22],[640,1.25]] : [[40,1.22],[608,1.25]]) trunk(x,302,k); // on the seam, the mirrored copy completes the trunk
    cabin(43,190,.93);
    for(let i=0;i<17;i++){
      const x=i*43-21,y=248+sin(i*3)*29;
      bush(x,y,25+rnd(i+89)*30,['#194b5c','#247462','#3d9c58','#93ce60'],i*4);
    }
    for(let i=0;i<16;i++){
      const x=i*48-32,y=29+Math.abs(x-340)*.16+sin(i*3)*20;
      bush(x,y-28,49+rnd(i+100)*33,['#42824a','#65a940','#9fcd32','#ebf367'],i*20);
    }
    for(const x of [83,137,225,437,533,578]) {
      const h=60+rnd(x+23)*72;
      const v=u=>x+5*sin(u/20);
      for(let i=0;i<h;i+=2){
        rect(v(i),i,1.7,3,'#366434');
        if(i%8===0) oval(v(i)+(i%16?4:-3),i,3,5,'#71ac37','#2e6033',.7,i%16?.62:-.62);
      }
    }
    for(const [x,y,k] of [[121,146,.82],[227,102,.65],[482,84,.8],[544,146,1.16]]) lantern(x,y,k);
    for(let i=0;i<13;i++){
      const x=i*63-35;
      bush(x,-23+Math.abs(x-326)*.15,57+rnd(i+333)*36,['#103b49','#186153','#258441','#8ac843'],i+2);
    }
    const rays=gradient(9,245,'#fffade00','#fffade60','#fff5ac00');
    for(const x of [268,287,338,383,434]){
      const w=x%2?5:26;
      poly(rays,x,9,x+w,8,x-87+w,259,x-102,259);
    }
    glow(()=>halo(344,75,132,'255,245,130',.31));
    rect(0,0,640,260,gradient(0,260,'#09193600','#003a4a24','#12334c50'));
    }
    if (part) return;
    halo(468,151,51,'9,43,61',.68);
    function bank(x,y,w) {
      rect(x,y,w,360-y,gradient(y,360-y,'#964134','#62303c','#32273f'));
      for(let i=0;i<w/8;i++) {
        const u=x+i*8;
        rect(u,y,6,28+rnd(i+547)*72,i%3?'#64303c':'#512941');
        rect(u,y,1,55,'#ac573c');
        oval(u,y+10,11,7+11*rnd(i+383),'#205434');
        oval(u,y+5,11,6+10*rnd(i+383),'#589a29');
        oval(u,y,10,4+rnd(i+383)*4,'#a4d42c');
        oval(u,y-3,6,1.4,'#ebfa68');
        if(i%3===0) plant(u,y-1,.48+rnd(i+9)*.65,grass,i%2?'#ffe698':'#ff7393');
      }
      rect(x,y-3,w,3,'#d4ed59');
    }
    bank(0,285,642);
    // A shelf formed by a lateral root, with a hanging handhold.
    for (const [c,w] of [['#43213c',26],['#934635',19],['#c77238',9]]) curve(c,w,632,219,541,174,390,181);
    for(let x=384;x<=599;x+=7) {
      oval(x,184,10,5+rnd(x)*8,'#376737');
      oval(x,180,10,4+rnd(x)*6,'#77af32');
      oval(x,176,7,4,'#bddd41');
      if (x%3===0) plant(x,178,.76,grass,'#ff94a3');
    }
    for(const x of [401,412]) rect(x,186,1.6,97,'#ecb359');
    for(let i=0;i<10;i++) rect(400,189+i*10,15,2,'#b56831');
    for (const [x,y,k] of [[29,282,2.4],[56,284,1.1],[320,282,1.28],[593,175,1.36],[580,175,.73],[609,284,2.27]]) mushroom(x,y,k);
    for (let i=0;i<42;i++){
      const x=i*16.5, y=321+sin(x)*11+sin(x*.017)*9;
      bush(x,y+20,29,['#0b273c','#123647','#155b50','#33765c'],i*5);
      plant(x,y+12,1+rnd(i+394)*1.5,fern,i%4?null:'#ffba51');
    }
    for(const x of [18,47,525,569,622]) mushroom(x,358,1.1+rnd(x)*1.9);
  }
  function stone(x,y,w,ice) {
    const c=ice?'#454487':'#203454', high=ice?'#95baf7':'#52938e';
    rect(x,y,w,360-y,c);
    for(let row=0;row<5;row++){
      for(let i=0;i<=w/32;i++){
        const dx=x+i*32, dy=y+row*19, seed=i+42*row;
        const len=Math.min(31,x+w-dx);
        if (len<=1) continue;
        rect(dx,dy,len,18,gradient(dy,18,high,ice?'#6061b0':'#30516a',c));
        rect(dx+2,dy,len-3,2,high);
        if(i%2===0) {
          const m=dx+len*.5;
          poly(c,m,dy+2,m+6,dy+8,m,dy+15,m-6,dy+8);
          poly(high,m,dy+4,m+4,dy+8,m,dy+12,m-4,dy+8);
        }
        for(let j=0;j<6;j++) rect(dx+rnd(seed+j)*len,dy+rnd(seed+85+j)*17,2,1,c);
      }
    }
    rect(x,y,w,3,ice?'#ceffff':'#e8b764');
    rect(x,y+5,w,1,ice?'#92deff':'#c78959');
    for(let i=x;i<x+w-6;i+=6){
      const h=rnd(i+33)*15+4;
      if(ice) {
        poly('#76bdf8',i,y+1,i+2,y+h,i+6,y+1);
        poly('#eaffff',i,y+1,i+2,y+h,i+2,y+1);
        oval(i,y,6,2.3+rnd(i+3)*2,'#e0ffff');
      } else if(rnd(i)<.26) {
        curve('#195057',3,i,y+2,i+4,y+h,i-2,y+h*1.6);
        oval(i,y+2,7,3,'#43b69f');
      }
    }
  }
  function belfry(part) {
    const far = part !== 2, near = part !== 1;
    if (far) {
    rect(0,0,640,360,gradient(0,335,'#14112b','#273261','#14576b','#38bdbe','#0b1c44'));
    halo(344,143,212,'73,231,255',.6);
    for(let i=0;i<65;i++) {
      const x=rnd(i+371)*640;
      rect(x,0,.5+rnd(i+44)*4,265,'#72ffff0b');
    }
    for(let i=0;i<3;i++){
      const x=[75,344,588][i],y=i===1?132:160;
      const r=i===1?124:87;
      for(const [w,c] of [[27,'#132245'],[19,'#27607a'],[11,'#184066'],[5,'#419697'],[2,'#c8b279']]){
        ctx.beginPath();ctx.moveTo(x-r,278);ctx.lineTo(x-r,y);
        ctx.arc(x,y,r,Math.PI,2*Math.PI);
        ctx.lineTo(x+r,278);path(null,c,w);
      }
      for(let j=0;j<=16;j++) {
        const a=j*Math.PI/16;
        run(x+r*cos(a),y-r*sin(a),1,()=>{
          ctx.rotate(-a);
          rect(-13,-3,26,6,'#212941');
          rect(-13,-2,26,2,'#63827d');
          if(j%4===0) {
            poly('#172543',-18,0,0,12,19,0,0,-12);
            sparkle(0,0,9,'#ffd775');
          }
        });
      }
    }
    // Geometric inlay, like the strike lines on a bronze singing bowl.
    for(const r of [67,89,92,116]) oval(344,132,r,r,null,'#9ffff983',1.4);
    for(let i=0;i<32;i++) {
      const a=i*tau/32;
      run(344+104*cos(a),132+104*sin(a),1,()=>{
        ctx.rotate(a);
        if(i%4===0) sparkle(0,0,9,'#cffff8');
        else poly('#92eae1ab',-7,0,0,-2,7,0,0,2);
      });
    }
    for(let i=0;i<7;i++) {
      const x=295+22*i;
      poly(gradient(0,260,'#85fff937','#8dfff200'),x,0,x+9,0,x-106,279,x-142,279);
    }
    if (part) water();
    }
    if (near) {
    for(const x of part ? [0,175,511,640] : [16,175,511,637]) {
      rect(x-21,0,42,280,gradient(0,263,'#0c122d','#343260','#205375'));
      for(let i=-1;i<=1;i++) {
        rect(x+10*i-3,0,6,270,'#111f3a');
        rect(x+10*i-3,0,2,270,'#536789');
      }
      for(const h of [13,101,201,245]){
        rect(x-25,h,50,14,'#17213b');
        rect(x-26,h+3,52,3,'#b0784b');
        rect(x-24,h+12,48,2,'#619398');
        poly('#cb8b53',x,h-6,x+9,h+5,x,h+18,x-9,h+5);
        poly('#182640',x,h-3,x+6,h+5,x,h+14,x-6,h+5);
        sparkle(x,h+5,4,'#68f7fc');
      }
    }
    for(const x of [95,578]) {
      const y=x===95?57:89;
      for(let i=0;i<y;i+=7) oval(x,i,3,5,null,'#c3804c',2.5);
      run(x,y,1,()=>{
        oval(0,41,6,8,'#fa8332','#50223c',1.8);
        ctx.beginPath();ctx.moveTo(-29,37);
        ctx.quadraticCurveTo(-19,29,-18,15);ctx.quadraticCurveTo(-17,0,0,0);
        ctx.quadraticCurveTo(18,1,18,17);ctx.quadraticCurveTo(19,27,29,37);
        ctx.quadraticCurveTo(0,46,-29,37);
        path(gradient(0,41,'#f3ba53','#965233','#512345','#cf7439'),'#261938',2);
        for(const [v,w] of [[12,17],[30,22],[35,26]]) curve('#f8b151',2,-w,v,0,v+7,w,v);
        sparkle(0,24,6,'#ffea93');
        glow(()=>halo(0,24,20,'255,137,36',.4));
      });
    }
    for(const x of [33,134,528,622]) {
      const h=x%3?158:104;
      poly(gradient(0,h,'#431634','#b83a50','#651b4a'),x-13,0,x+13,0,x+13,h-13,x,h,x-13,h-13);
      for(const s of [-1,1]) {
        rect(x+10*s,0,1,h-14,'#f1a449');
        curve('#d4985f',1,x+s*11,h-16,x+s*4,h-10,x,h-5);
      }
      sparkle(x,h-35,12,'#ffca6f');
    }
    for (const [x,y,k] of [[66,167,1.14],[191,69,.91],[224,96,.65],[469,83,.85],[553,184,.73],[609,148,1.2]]) lantern(x,y,k);
    }
    // Thin cascade and a broken reflection behind the causeway.
    function water() {
    rect(0,245,640,115,gradient(245,115,'#32adae','#144165','#12254b','#081332'));
    for(let i=0;i<340;i++){
      const x=rnd(i+700)*640,y=245+115*rnd(i+331);
      rect(x,y,2+17*rnd(i+53),.32+rnd(i),i%3?'#50eae648':'#70bdd955');
    }
    for(const x of [74,194,470,550]){
      for(let j=0;j<38;j++) rect(x+rnd(j+335)*18-12,245+rnd(j)*78,3+rnd(j+12)*16,1,'#ffae5f8c');
    }
    glow(()=>halo(338,229,122,'35,235,254',.68));
    }
    if (part === 2) for(let i=0;i<14;i++) { const x=4+i*50; bush(x,-21+Math.abs(x-339)*.04,24+rnd(i+561)*20,['#0c1930','#102845','#153951','#22746c'],i*59); }
    if (part) return;
    water();
    stone(0,274,213,false);
    stone(496,274,144,false);
    for(const x of [8,31,204,520,603,628]) plant(x,275,1+rnd(x)*1.8,kelp,'#fd8ebd');
    for(let i=0;i<14;i++) {
      const x=4+i*50;
      bush(x,-21+Math.abs(x-339)*.04,24+rnd(i+561)*20,['#0c1930','#102845','#153951','#22746c'],i*59);
      if(i%3) plant(x,363,1.5+rnd(i+5)*2,kelp,'#9cfcff');
    }
    for(const x of [259,447,304,392]) {
      oval(x,308+rnd(x)*30,11,3,'#176972','#379e92');
      glow(()=>halo(x,309+rnd(x)*30,18,'53,151,241',.4));
    }
  }
  function glacier(part) {
    const far = part !== 2, near = part !== 1;
    if (far) {
    rect(0,0,640,360,gradient(0,303,'#121237','#263478','#765ab0','#ffa59e','#c3c5ff'));
    halo(207,109,125,'197,226,255',.57);
    for(let i=0;i<280;i++) {
      const x=rnd(i)*640,y=rnd(i+2)*190;
      if(i%15===0) sparkle(x,y,2.5,'#fbffff');
      else oval(x,y,rnd(i+91)*.72+.22,.61,'#c3eeff');
    }
    for(let j=0;j<2;j++){
      const c=j===0?'#83ffd8':'#49ceff';
      for(let x=0;x<=640;x+=2){
        const y=23+j*14+29*sin(.013*x-2)+12*sin(.028*x+1)+3*sin(x*.038);
        const h=89+rnd(x+48)*16;
        rect(x,y-h+26,2,h,gradient(y-h+26,h,c+'00',c+'12',c+'65',c+'00'));
      }
    }
    oval(205,93,39,39,gradient(53,80,'#ffffff','#c6efff','#f5d7ff'));
    oval(218,92,30,30,'#f5faff68');
    for(let j=0;j<26;j++) {
      const x=188+rnd(j+49)*34, y=68+rnd(j)*48;
      oval(x,y,1+4*rnd(j+110),1+rnd(j+19)*3,'#969df422');
    }
    for(let i=0;i<5;i++){
      const x=165+rnd(i+11)*110,y=108+rnd(i)*9;
      oval(x,y,20+rnd(i+6)*43,1.15,'#d1f4ffbc');
    }
    }
    function peak(x,y,w,h,near) {
      const a=near?'#393670':'#696abc',b=near?'#61549a':'#a69fe1';
      poly(a,x-w,y+h,x-w*.35,y+h*.36,x-w*.2,y+h*.25,x,y,x+w*.2,y+h*.22,x+w*.56,y+h*.5,x+w,y+h);
      poly(b,x,y,x-w*.2,y+h*.25,x-w*.35,y+h*.36,x-w,y+h,x-w*.32,y+h*.62,x-w*.21,y+h*.55,x-w*.27,y+h*.77,x+.025*w,y+h*.39,x-.09*w,y+h*.44);
      poly(near?'#92a4eb':'#d4deff',x,y,x+w*.2,y+h*.22,x+w*.5,y+h*.47,x+w*.22,y+h*.34,x+w*.27,y+h*.46,x+w*.01,y+h*.25,x-.08*w,y+h*.4,x-.12*w,y+h*.24,x-w*.3,y+h*.46,x-.22*w,y+h*.32,x-w*.49,y+h*.5,x-.2*w,y+h*.25);
      poly('#f1faff',x,y,x-.2*w,y+h*.25,x-.07*w,y+h*.2,x-.05*w,y+h*.27,x+.03*w,y+h*.12);
    }
    if (far) {
    for(const x of [35,184,268,376,485,571,326]) {
      const y=78+rnd(x)*76;
      peak(x,y,109,247-y,false);
    }
    for(const [x,y,w] of [[42,50,130],[128,95,114],[346,123,112],[587,51,154],[659,84,128]]) peak(x,y,w,276-y,true);
    rect(0,142,640,135,gradient(142,135,'#f8bdfe00','#b4aff399','#70daf4'));
    }
    function fir(x,y,h,far) {
      const d=far?'#434584':'#18204c';
      rect(x-h*.03,y-h*.75,.06*h,h*.75,d);
      for(let i=0;i<6;i++){
        const w=h*(.24-i*.03),v=y-i*.124*h-h*.12;
        poly(d,x-w,v,x-w*.49,v-.03*h,x-w*.65,v-.04*h,x,v-.26*h,x+w*.61,v-.06*h,x+w*.5,v-.05*h,x+w,v,x,v-h*.015);
        poly(far?'#8e9ddb':'#576fc5',x-w*.87,v-.02*h,x,v-.26*h,x+w*.7,v-.04*h,x,v-.093*h,x-.3*w,v-.04*h,x-.28*w,v-.08*h);
        poly(far?'#aad3ee':'#93ccfb',x-w*.76,v-.04*h,x,v-.26*h,x+w*.29,v-.16*h,x-.14*w,v-.15*h);
      }
    }
    if (near) {
    for(let i=0;i<55;i++) fir(i*14-10,251,30+rnd(i+731)*59,true);
    for(const x of [40,66,141,353,396,598]) fir(x,275,71+rnd(x)*60,false);
    }
    function crystal(x,y,k,a) {
      run(x,y,k,()=>{
        ctx.rotate(a);
        poly('#3c4ca5',-11,0,-13,-33,-3,-62,11,-41,12,-6,6,0);
        poly('#b8faff',-11,-6,-13,-33,-3,-62,-1,-35);
        poly('#799aef',-11,-6,-1,-35,9,-41,6,-7);
        poly('#55e2ff',-3,-62,-1,-35,9,-41);
        poly('#faffff',-3,-62,-6,-39,-13,-33);
        poly('#5153a5',-6,-2,9,-41,6,-5);
        sparkle(-11,-33,4,'#fff');
        glow(()=>halo(-1,-35,24,'25,221,255',.38));
      });
    }
    if (near) {
    rect(0,197,640,85,gradient(197,85,'#b3ddff00','#c1ebffad','#9baddf'));
    for(const x of [7,28,41,163,374,597,617,643]){
      crystal(x,270,.69+rnd(x)*1.88,.31*sin(x));
    }
    }
    if (part) return;
    halo(301,211,61,'19,25,75',.68);
    halo(477,191,123,'32,27,80',.54);
    stone(0,281,363,true);
    stone(362,261,278,true);
    for(const [x,y,k] of [[16,282,1.3],[193,282,.62],[337,282,.46],[397,262,.7],[579,262,.68],[625,262,1.1]]) {
      for(let i=-1;i<=1;i++) crystal(x,y,(i===0?.74:.46)*k,i*.66);
    }
    for(let i=0;i<34;i++){
      const x=i*21;
      const y=354+sin(i)*9;
      bush(x,y,30,['#151a4c','#263470','#405b92','#657dc4'],i*43);
      if (i%3===0) crystal(x,y,1.3*rnd(i+6),.31*sin(x));
    }
    for(const x of [35,100,275,289,511,618]) crystal(x,372,1.2*rnd(x+27)+.44,.4*sin(x+3));
  }
  function paint(view, part = 0) {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if(view==='grove') grove(part);
    else if(view==='belfry') belfry(part);
    else if(view==='glacier') glacier(part);
    else notes(view);
  }
  function live(view,t,pose) {
    if(view==='cast'||view==='residents'||view==='dragons') return plate(view,pose,t);
    function place(id,x,y,k,flip=false,offset=0,dy=0) {
      const big=id==='vesper'||id==='hoarfang';
      oval(x,y, k*(big?40:14),k*3,'#16122a66');
      pose(id,x,y+dy,k,flip,offset);
    }
    if(view==='grove') {
      place('neri',91,281,1.19);
      place('hero',180,281,1.1);
      place('pip',261,281,1.22,false,3);
      place('knothop',481,281,1.13,true);
      place('pip',555,281,1.04,true,6);
      place('peal',443,174,1.34,true,3);
      place('pip',517,174,.98,false,1);
    } else if(view==='belfry') {
      place('odo',76,273,1.26);
      place('hero',164,273,1.18);
      place('vesper',351,266,1.71,false,2,-12+sin(t*2.1)*5);
      for(let i=0;i<3;i++) {
        const v=(t*.51+i/3)%1;
        oval(350,266,54+v*116,6+10*v,null,'rgba(114,255,244,'+(1-v)+')',1.5);
      }
    } else {
      place('hero',100,280,1.18);
      place('rime',245,280,1.24,true,1);
      place('floe',305,219,1.04,true,2,4*sin(t*2.2));
      const beat=t%2;
      const lunge=beat>1 && beat<1.65 ? Math.sin(Math.PI*(beat-1)/.65) : 0;
      if(beat>.38 && beat<1.22) {
        const a=sin((beat-.38)*Math.PI/.84);
        glow(()=>{
          halo(444,198,24,'39,182,255',a*.78);
          halo(481,183,24,'39,182,255',a*.78);
          oval(172,280,42,3,'rgba(47,223,255,'+a+')');
        });
      }
      place('hoarfang',481-35*lunge,260,1.49);
      if(beat>1.1) {
        const x=424-(beat-1.1)*415,y=x>362?258:278;
        glow(()=>halo(x,y,32,'33,140,255',.66));
        sparkle(x,y-4,9,'#f4ffff');
        poly('#75f6ffac',x-9,y,x+12,y-3,x+49,y-2,x+15,y+1);
      }
    }
    const snow=view==='glacier';
    for (let i=0;i<(snow?125:66);i++) {
      const x=((rnd(i)*640+sin(t*.83+i)*8+t*(snow?8:2))%654+654)%654-7;
      const y=(rnd(i+455)*373+373+((snow?1:-1)*t*(5+13*rnd(i+11)))%373)%373-6;
      const r=.5+.58*rnd(i+33)+.43*sin(t*2.5+i);
      const c=snow?'#eeffffdc':view==='grove'?'#ffff95':'#94fff6';
      if(i%4||snow) oval(x,y,r,r,c);
      else sparkle(x,y,3.2*r,c);
      if(!snow && !(i%4)) glow(()=>halo(x,y,r*7,'255,203,48',.41));
    }
  }
  // Two continuous paintings for the climb. The camera reveals more sky above each tower.
  function cloudBank(x,y,k,c,edge) {
    run(x,y,k,()=>{
      oval(0,0,76,3,c);
      for(let i=0;i<9;i++) {
        const r=6+rnd(x+i)*17;
        const a=i*13-54;
        oval(a,-r*.33,r*1.23,r*.64,edge);
        oval(a,-r*.33+2,r*1.28,r*.62,c);
      }
      oval(20,6,55,1.8,c);
    });
  }
  function watch(layer) {
    if(layer===0) {
      rect(0,0,680,530,gradient(0,470,'#161741','#343075','#824890','#db6b8c','#ffba74','#fba06c'));
      for(let i=0;i<400;i++){
        const x=rnd(i+460)*680,y=rnd(i)*226;
        if(i%21) oval(x,y,rnd(i+164)*.78+.16,.64,'#ffe6d8aa');
        else sparkle(x,y,1.6+rnd(i+14)*2.6,'#fff4be');
      }
      // A pale crescent above the setting sun.
      oval(158,76,26,26,'#ffe6bd');
      oval(167,68,23,23,'#2b2962');
      halo(156,76,80,'255,188,167',.18);
      sparkle(174,77,5,'#fff8da');
      halo(503,333,174,'255,153,71',.78);
      oval(503,333,42,42,gradient(289,82,'#ffffdc','#ffda6b'));
      glow(()=>halo(503,331,91,'255,162,51',.57));
      for(let i=0;i<23;i++) {
        const y=121+rnd(91+i)*250;
        cloudBank(10+rnd(32+i)*669,y,.4+rnd(i)*1.12, y<208?'#9c669d85':'#ffad9499','#ffdfae99');
      }
      for(let i=0;i<38;i++){
        const x=i*20-29,y=282+(i%3)*29+64*rnd(i+469);
        poly('#a05e8d',x-60,470,x-19,y+25,x,y,x+33,y+44,x+60,470);
        poly('#c37697',x,y,x-19,y+25,x-30,y+69,x-8,y+39,x-11,y+63);
      }
      rect(0,300,680,220,gradient(300,220,'#ff977400','#fe9a86ab','#784f88'));
      for(let i=0;i<12;i++) cloudBank(i*67,357+51*rnd(i+61),1.35,'#ffb793','#ffe599');
      for(let i=0;i<17;i++){
        const x=i*51-42;
        const h=rnd(31+i)*82;
        poly('#714f85',x-100,530,x-14,429-h,x,419-h,x+6,427-h,x+110,530);
      }
    } else {
      function spire(x,y,k) {
        run(x,y,k,()=>{
          const c='#343062', e='#735077', gold='#e89068';
          poly(c,-29,0,-19,-104,19,-104,29,0);
          poly('#514074',-29,0,-19,-104,1,-104,-6,0);
          poly(e,11,0,15,-104,19,-104,29,0);
          for(const top of [-28,-96]) {
            rect(-30,top,60,6,c);
            rect(-30,top,60,1.4,gold);
            for(let i=-2;i<=2;i++) rect(i*13-1,top+6,2,5,e);
          }
          for(let i=0;i<4;i++) {
            const dx=i*11-16;
            oval(dx,-67,2.7,5,c);
            rect(dx-2.7,-67,5.4,17,c);
            if(i!==1) rect(dx-1.4,-67,2.8,14,'#ffb76c');
          }
          rect(-25,-135,50,38,c);
          rect(-20,-130,40,29,gradient(-130,29,'#bf5770','#ffe28c'));
          for(const dx of [-12,-4,4,12]) rect(dx,-133,2.6,33,c);
          rect(-22,-118,43,2,c);
          glow(()=>halo(0,-115,44,'255,150,63',.57));
          poly(c,-40,-133,-18,-149,0,-184,18,-149,40,-133);
          poly('#755289',0,-182,18,-149,37,-134,9,-138);
          for (let i=0;i<3;i++) curve(gold,1.45,-37+i*14,-134-i*15,0,-128-i*14,37-i*14,-134-i*15);
          rect(-1,-207,2,28,c);
          oval(0,-188,5,5,gold,c,1.2);
          poly('#c85067',1,-206,23,-205,34,-199,20,-201,28,-193,9,-196,1,-194);
          sparkle(0,-188,4,'#ffe9a7');
          for(const s of [-1,1]) {
            rect(s*32,-131,1,22,c);
            oval(s*32,-108,3.8,6,'#ffb74e',c,1.7);
            halo(s*32,-108,16,'255,158,51',.68);
          }
          poly('#493064',-66,-6,64,-6,55,11,44,19,26,67,13,59,-2,91,-13,57,-19,64,-30,27,-44,38);
          poly('#372c5a',-66,-6,-39,-4,-30,27,-44,38);
          poly('#825079',56,-4,16,7,13,59,26,67,44,19);
          for(let i=0;i<19;i++) oval(-58+i*6.4,-5-rnd(i)*6,6.4,6+rnd(i+1)*5,'#594076');
          for(let i=0;i<13;i++) {
            const u=49-i*8;
            curve('#473361',1.4,u,1,u+10,31,u,22+rnd(93+i)*41);
          }
        });
      }
      for(const [x,y,k] of [[144,244,.89],[631,345,1.21],[364,488,.66],[50,682,1.33],[625,756,1.52]]) spire(x,y,k);
      for(let i=0;i<28;i++) {
        const x=rnd(i+75)*840, y=212+rnd(179+i)*560;
        cloudBank(x,y,.46+rnd(130+i),y<417?'#b27ba09c':'#775589ab','#efa8a07d');
      }
      for(let i=0;i<24;i++) {
        const x=i*38,y=735+rnd(i+760)*53;
        poly('#473264',x-105,836,x,y-74,x+73,836);
        poly('#654172',x,y-74,x+8,y-58,x+73,836,x-4,811);
      }
    }
  }
  // Gale Steps and Starfall Crags share the parallax distances of Dusk Watch.
  function summit(layer,night) {
    const mist=night?'#898dda55':'#f7ada599', rim=night?'#baedff66':'#ffe9bdad';
    if (!layer) {
      rect(0,0,680,520,night ? gradient(0,496,'#111634','#353471','#506a99','#172d5a') :
        gradient(0,498,'#64488b','#c6627e','#f39559','#ffcb79','#ffe2a2'));
      if (night) {
        for (let i=0;i<285;i++) {
          const x=rnd(i+91)*680,y=rnd(i+701)*285;
          if (i%16) oval(x,y,.64,.72,'#d3faff'); else sparkle(x,y,1.5+2*rnd(i),'#fff8aa');
        }
        for(let j=0;j<3;j++) {
          const g=gradient(6,156,'#68ffd500','#53ebd535','#8d79f100');
          for(let x=0;x<680;x+=2) {
            const y=92+39*sin(.012*x+j*.53)+23*cos(.021*x);
            rect(x,y-83,2,84+18*rnd(x),g);
            rect(x,y,2,2,'#afffee30');
          }
        }
        halo(230,94,94,'111,227,255',.68);
        oval(230,94,35,35,'#c6ecff');
        oval(235,90,32,32,'#e2fbff');
        for(const [x,y,r] of [[218,82,6],[233,111,8],[247,105,3]]) oval(x,y,r,r,'#b5dcf5');
        oval(230,94,63,8,null,'#a8ffff',1.5,-.35);
        sparkle(176,110,6,'#fffabc');
      } else {
        halo(483,131,146,'255,199,82',.86);
        oval(483,131,37,37,'#ffeb9b'); oval(483,131,32,32,'#fffad0');
        for(let i=0;i<6;i++) {
          const x=190+i*18,y=77+Math.abs(3-i)*8;
          for(const s of [-1,1]) curve('#893c5a',1,x,y,x+3*s,y-4,x+7*s,y-3);
        }
      }
      for(let i=0;i<14;i++) cloudBank(rnd(i+102)*690,145+rnd(i+85)*314,.5+rnd(i+14),mist,rim);
      for(let j=0;j<2;j++) for(let i=0;i<11;i++) {
        const x=i*76+rnd(i+43)*28, y=194+j*88+rnd(i*3+j)*84;
        poly(night?'#323967':'#bf6672',x-112,540,x,y,x+109,540);
        poly(night?'#4a5590':'#e38370',x,y,x+109,540,x+13,434,x-7,y+43);
      }
      return;
    }
    function pinnacle(x,y,w) {
      const shade=night?'#242a55':'#74425b', lit=night?'#40518a':'#a85e5c';
      poly(shade,x-w,822,x-w*.6,y+91,x-w*.36,y+10,x,y,x+w*.34,y+7,x+w*.58,y+190,x+w,822);
      poly(lit,x,y,x+w*.34,y+7,x+w*.58,y+190,x+w,822,x+w*.3,822,x+w*.16,y+110);
      for(let i=0;i<11;i++) {
        const dx=x+(rnd(x+i)-.5)*w*.63;
        poly('#21193a45',dx,y+12,dx+7,y+50,dx+5,y+120+rnd(i)*160);
      }
      if(night) {
        for(const [off,h] of [[-18,33],[14,40],[1,78]]) run(x+off,y+21,1,()=>{
          ctx.rotate(off*.022);
          poly('#4775ba',-11,0,-10,-h*.7,0,-h,12,-h*.7,10,0);
          poly('#8ed9ef',0,-h,12,-h*.7,0,-5,-4,-h*.66);
          poly('#defaff',0,-h,10,-h*.7,2,-h*.76,-10,-h*.7);
          sparkle(0,-h,4,'#a7ffff');
        });
      } else {
        oval(x,y+5,w*.38,8,'#d08163');
        rect(x-2,y-88,4,95,'#6b384e');
        oval(x,y-88,4,4,'#ffcd72');
        poly('#bf354b',x+2,y-85,x+32,y-78,x+67,y-81,x+46,y-69,x+53,y-63,x+32,y-64,x+2,y-72);
        poly('#ffe08e',x+8,y-83,x+13,y-82,x+13,y-69,x+8,y-70);
        sparkle(x+25,y-73,6,'#ffd998');
      }
    }
    if(!night) {
      curve('#784458',3,129,265,249,377,439,198);
      curve('#784458',1,129,238,249,350,439,171);
      for(let j=0;j<17;j++){
        const t=j/17,u=1-t;
        rect(129*u*u+498*u*t+439*t*t,238*u*u+700*u*t+171*t*t,2,30,'#784458');
      }
    }
    for(const dy of [0,256,512]) {
      for(const [x,y,w] of [[122,254,128],[445,192,102],[719,295,120]]) pinnacle(x+(dy?74*sin(x+dy):0),y+dy,w+dy*.065);
      for(let i=0;i<7;i++) cloudBank(rnd(i+dy)*840,256+dy+rnd(i+234)*168,.74+rnd(i)*.88,mist,rim);
    }
  }
  // Landmarks scroll behind paths, chests and enemies.
  function road(id,t,cam) {
    if (id==='hollow') {
      for(let i=0;i<15;i++) {
        const x=i*101+20-cam*.61;
        if(x>-20 && x<660) lantern(x,94+38*sin(i*4)+3*sin(t*2+i),.85+.3*rnd(i));
      }
      return;
    }
    const x=334-(cam-(G.map.w*PXS-LW)/2)*.29;
    if(id==='race' || id==='downs') {
      run(x,GY-10,id==='race'?1.12:1.55,()=>{
        if (id==='race') {
          for(const side of [-1,1]) {
            poly('#674140',side*7,-64,side*19,14,side*30,14,side*12,-64);
            rect(side*14-3,-60,6,72,'#ae6337');
          }
          ctx.translate(0,-36);ctx.rotate(-t*.7);blit(millArt(true),0,0);
        } else {
          blit(landmarkArt('meadow'),0,0);
          ctx.translate(0,-58);ctx.rotate(t*.68);blit(sailArt(),0,0);
        }
      });
    } else if(id==='shafts') {
      run(x,0,1,()=>{
        for(const dx of [-38,38]) {
          rect(dx-2,0,4,173,'#211e38');rect(dx,0,1,173,'#b58254');
        }
        for(let j=-3;j<=3;j++) {
          const k=36+j*3;
          poly('#59bfcc',j*9-7,157,j*10,154-k,j*9+9,157);
          poly('#93ffff',j*10,154-k,j*9+7,157,j*9,157);
        }
        poly('#5b3845',-48,145,48,145,36,186,-36,186);
        for (const y of [144,174]) rect(-46,y,92,6,'#b4754d');
        for (const dx of [-36,0,36]) oval(dx,147,2,2,'#ffc463');
        halo(0,123,68,'69,227,255',.45);
      });
    } else if(id==='gallery') {
      for (let i=-2;i<=2;i++) run(x+i*120,GY,1,()=>{
        rect(-12,-180,24,180,'#244057');
        rect(-6,-178,4,170,'#426579');
        curve('#385969',16,-1,-166,61,-246,121,-166);
        rect(-18,-177,36,13,'#43667a');
        rect(-18,-154,36,4,'#c18a67');
        oval(0,-165,5,7,'#79cfc2');
      });
    } else if(id==='tidewell') {
      // Sunken cistern arches and subterranean tide-spouts pouring from the Gallery above.
      for (let i=-2;i<=2;i++) run(x+i*135,GY,1,()=>{
        rect(-14,-196,28,196,'#0e283c');
        rect(-8,-192,5,184,'#1b455e');
        curve('#173b52',18,0,-174,67,-252,135,-174);
        rect(-20,-184,40,12,'#1e4d66');
        oval(0,-172,5,6,'#52e3df');
        halo(0,-172,26,'68,230,235',.32+.08*sin(t*2+i));
        // Dripping kelp curtains hanging off the archways.
        for (let k=-1;k<=1;k+=2) {
          const sway = sin(t*1.6+i+k)*3;
          curve('#185e68',2.2,k*13,-172,k*14+sway,-130,k*12+sway*1.5,-92-Math.abs(i)*8);
        }
        if (i%2===0) {
          rect(-4,-245,8,245,'rgba(82,226,238,.18)');
          for (let j=0;j<6;j++) {
            const p=(t*1.1+j/6+Math.abs(i)*.2)%1;
            rect(-2+sin(j*3)*2,-235+p*228,2,12,'rgba(190,252,255,'+(.45*sin(p*3.14))+')');
          }
          halo(0,-14,44,'74,230,240',.26+.07*sin(t*3+i));
        }
      });
    } else if(id==='flats') {
      for(const dir of [-1,1]) run(x+dir*116,GY,1,()=>{
        poly('#282247',-32,8,-17,-143,17,-143,32,8);
        for(let i=0;i<4;i++) rect(-18-i*3,-128+i*37,36+i*6,10,'#7d5076');
        rect(-13,-173,26,31,'#ffdb8d');
        for(const dx of [-11,0,11]) rect(dx,-173,2,31,'#5d375f');
        poly('#392855',-24,-173,0,-199,24,-173);
        rect(-24,-147,48,8,'#31203f');
        halo(0,-155,58,'255,179,79',.56+.14*sin(t));
      });
    } else if(id==='thicket') {
      for (let i=-1;i<=1;i++) run(x+i*71,GY,i ? .68 : 1,()=>{
        poly('#58334c',-22,0,-12,-106,13,-106,24,0);
        for(const y of [-101,-86,-30]) rect(-19,y,38,7,'#cf7d48');
        for(let j=-2;j<=2;j++) {
          const h=67-14*Math.abs(j)+7*sin(t*4+j);
          poly('#ec4e2b',-14,-100,j*15,-100-h,19,-100);
          poly('#ffd358',-7,-100,j*9,-92-h*.75,8,-100);
        }
        poly('#482c41',-29,-106,29,-106,17,-91,-17,-91);
        halo(0,-131,55,'255,115,21',.58);
      });
    } else if(id==='vein6') { // The Pump Hall: weathered brass pump pipes & glowing pressure valves
      for (let i=-2;i<=2;i++) run(x+i*128,GY,1,()=>{
        rect(-9,-205,18,205,'#253447'); rect(-4,-205,4,205,'#45647c');
        for (const y of [-158,-96,-42]) { rect(-14,y,28,9,'#9f673c'); rect(-12,y+2,24,2,'#f2be74'); }
        oval(0,-128,9,9,'#232138'); oval(0,-128,6.5,6.5,'#75e6dd');
        halo(0,-128,24,'92,238,230',.25+.08*sin(t*3+i));
        const p = (t*.75+Math.abs(i)*.3)%1;
        halo(11,-96-p*26,10+p*12,'180,248,255',.22*(1-p));
      });
    } else if(id==='vein7') { // The Lode: raw crystal seams bursting through the mine walls
      for (let i=-2;i<=2;i++) run(x+i*122,GY,1,()=>{
        const hue = i%2 ? '#7fe3ff' : '#b79cff', hi = i%2 ? '#dfffff' : '#f1e4ff';
        poly('#1a2a40',-34,0,-22,-66,22,-66,34,0);
        poly(hue,-18,-4,-28,-84,-8,-112,6,-4);
        poly(hi,-8,-112,-14,-74,-2,-4,4,-4);
        poly(hue,4,-4,18,-96,30,-66,18,-4);
        halo(0,-72,56,i%2?'112,232,255':'185,152,255',.28+.08*sin(t*2.4+i));
      });
    } else if(id==='forge1') { // The Charcoal Yard: beehive brick kilns & glowing ember vents
      for (let i=-2;i<=2;i++) run(x+i*136,GY,1,()=>{
        rect(-9,-196,18,108,'#2e1c24'); rect(-5,-196,4,108,'#543238');
        rect(-14,-196,28,7,'#1d131a');
        ctx.beginPath(); ctx.moveTo(-42,0); ctx.quadraticCurveTo(-40,-96,0,-98);
        ctx.quadraticCurveTo(40,-96,42,0); ctx.closePath(); path('#4b2528','#1e1118',1.6);
        for (const ry of [-70,-46,-22]) rect(-34+Math.abs(ry+46)*.22,ry,68-Math.abs(ry+46)*.44,2,'#28141a');
        oval(0,-20,16,20,'#ff6a22'); oval(0,-17,11,14,'#ffc954'); oval(0,-14,6,8,'#fff6bc');
        for (let b=-10;b<=10;b+=5) rect(b-1,-38,2,38,'#24161e');
        glow(()=>halo(0,-26,56,'255,112,32',.36+.08*sin(t*4+i)));
      });
    } else if(id==='forge2') { // The Cold Store: frosted storage racks of chilled bronze bell blanks
      for (let i=-2;i<=2;i++) run(x+i*136,GY,1,()=>{
        rect(-36,-156,7,156,'#1e334d'); rect(29,-156,7,156,'#1e334d');
        for (const sy of [-128,-82,-36]) {
          rect(-40,sy,80,7,'#315275'); rect(-38,sy,76,2,'#9adfff');
          for (const bx of [-22,0,22]) {
            poly('#6b98ba',bx-9,sy,bx-7,sy-20,bx-3,sy-26,bx+3,sy-26,bx+7,sy-20,bx+9,sy);
            poly('#b6eaff',bx-3,sy-26,bx+3,sy-26,bx+6,sy-16,bx-1,sy-14);
          }
        }
        for (let k=-2;k<=2;k++) poly('#b4eeff',k*15-3,-156,k*15+3,-156,k*15,-136-Math.abs(k)*3);
        glow(()=>halo(0,-84,54,'122,220,255',.22+.06*sin(t*2.4+i)));
      });
    } else if(id==='forge3') { // The Sluice: icy iron quench-gates pouring meltwater into the pit
      for (let i=-2;i<=2;i++) run(x+i*148,GY,1,()=>{
        rect(-28,-220,10,220,'#1c3048'); rect(18,-220,10,220,'#1c3048');
        rect(-32,-176,64,18,'#2c4868'); rect(-30,-174,60,3,'#8cd8f6');
        rect(-18,-158,36,158,'rgba(116,228,255,.16)');
        for (let j=0;j<7;j++) {
          const p=(t*1.25+j/7+Math.abs(i)*.18)%1;
          rect(-12+j*4,-154+p*146,2.2,16,'rgba(208,252,255,'+(.52*sin(p*3.14))+')');
        }
        for (const s of [-1,1]) oval(s*14,-6,18,7,'rgba(190,248,255,.22)');
        glow(()=>halo(0,-14,48,'108,232,255',.24+.06*sin(t*3+i)));
      });
    } else if(id==='forge4') { // The Mould Floor: clay bell-moulds, pouring molten crucible & frost creeping right
      for (let i=-2;i<=2;i++) run(x+i*134,GY,1,()=>{
        const cold = i > 0;
        // Heavy clay-and-iron bell mould on timber trestle
        rect(-30,-14,60,14,'#2d1d24');
        poly(cold?'#3c5674':'#683834',-24,-14,-18,-78,-8,-94,8,-94,18,-78,24,-14);
        poly(cold?'#84c8eb':'#d47f44',-12,-74,0,-90,12,-74,8,-20,-8,-20);
        for (const by of [-62,-36]) rect(-22,by,44,5,'#231b2c');
        if (!cold) {
          // Overhead crucible pouring a glowing bronze ribbon into the mould
          rect(-1.5,-220,3,90,'#231926');
          poly('#32222c',-16,-132,16,-132,11,-112,-11,-112);
          rect(-2.2,-112,4.4,24,'#ffb544');
          rect(-1,-112,2,24,'#fff4b2');
          glow(()=>halo(0,-94,46,'255,134,42',.38+.08*sin(t*5+i)));
        } else {
          // Frost rime creeping over the right-hand moulds
          for (let k=-1;k<=1;k++) poly('#a8ecff',k*12-4,-14,k*12,-42-Math.abs(k)*8,k*12+4,-14);
          glow(()=>halo(0,-54,44,'126,222,255',.25+.06*sin(t*2.6+i)));
        }
      });
    } else if(id==='forge5') { // The Casting Hall: warm kilns left, frosted quench pillars right, giant unfinished Bell at center
      const cx = 320 - (cam - (arenaCenter() * PXS - LW / 2)) * 0.45;
      // Left side: warm hearth braziers & molten crucibles
      for (const dx of [-210, -125]) run(cx+dx,GY,1,()=>{
        rect(-14,-185,28,185,'#381e24'); rect(-9,-185,5,185,'#643436');
        poly('#26141b',-24,-74,24,-74,16,-54,-16,-54);
        for (let j=-2;j<=2;j++) {
          const h=34-Math.abs(j)*6+5*sin(t*5+j+dx);
          poly('#ff6a22',-14,-74,j*7,-74-h,14,-74);
          poly('#ffe27a',-7,-74,j*4,-74-h*.72,7,-74);
        }
        glow(()=>halo(0,-92,58,'255,116,34',.42+.08*sin(t*4+dx)));
      });
      // Right side: frosted quench columns & hanging glacier spikes
      for (const dx of [125, 210]) run(cx+dx,GY,1,()=>{
        rect(-14,-185,28,185,'#1d314a'); rect(-9,-185,5,185,'#3f6890');
        for (let k=-2;k<=2;k++) poly('#a6eeff',k*6-3,-185,k*6+3,-185,k*6,-142-Math.abs(k)*6);
        for (let k=-1;k<=1;k++) poly('#88dcff',k*10-4,0,k*10,-36-Math.abs(k)*8,k*10+4,0);
        glow(()=>halo(0,-92,58,'108,218,255',.36+.08*sin(t*3+dx)));
      });
      // Centerpiece: monumental unfinished Bell suspended in its cracked split-temperature mould
      run(cx,GY,1,()=>{
        // Twin heavy gantry chains holding the bell yoke
        for (const sx of [-28, 28]) {
          rect(sx-2.5,-248,5,108,'#1b182a');
          for (let cy=-240;cy<-142;cy+=10) rect(sx-4,cy,8,3,'#58526e');
        }
        rect(-42,-146,84,12,'#2c2438'); rect(-38,-144,76,3,'#9e8670');
        // Bell crown & flaring bronze skirt
        poly('#784c3c',-14,-134,14,-134,26,-106,40,-54,52,-36,-52,-36,-40,-54,-26,-106);
        // Warm molten-bronze left flank & frost-rimed right flank
        poly('#d67e3e',-14,-134,0,-134,0,-36,-52,-36,-40,-54,-26,-106);
        poly('#4e82b0',0,-134,14,-134,26,-106,40,-54,52,-36,0,-36);
        // Glowing seam cracks & rim highlights
        curve('#ffcf68',2.2,-18,-112,-28,-80,-36,-44);
        curve('#b8f4ff',2.2,18,-112,28,-80,36,-44);
        rect(-48,-40,48,4,'#ffae4a'); rect(0,-40,48,4,'#94ebff');
        // Heavy clapper & foundry pit plinth below
        oval(0,-30,8,8,'#3a2e46','#d4a86e',1.4);
        rect(-56,-10,112,10,'#221c30');
        glow(()=>{
          halo(-24,-78,66,'255,118,38',.34+.07*sin(t*3.2));
          halo(24,-78,66,'102,216,255',.34+.07*cos(t*3.2));
        });
      });
    }
  }
  return {paint,live,watch,summit,road};
})();
