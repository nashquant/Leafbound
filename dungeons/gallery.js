'use strict';
(() => {
  const art = makeBellroot(kit), heroes = makeHeroes(kit);
  const canvas = document.querySelector('canvas');
  const motion = document.querySelector('#motion');
  const tabs = Array.from(document.querySelectorAll('[data-view]'));
  const notes = {
    grove: ['Bellroot Grove', 'Neri heard a chime in the canopy. Someone up there is trying very hard to look innocent.'],
    belfry: ['The Drowned Belfry', 'Odo knows the way beneath the tower. Tonight the echo arrives before the bell.'],
    glacier: ['The Glass Pass', 'When the pack falls silent, watch the color of the ice under your feet.'],
    cast: ['Field notes', 'Pip skips across the water. Knothop hides among the roots. Peal steals anything that rings.'],
    residents: ['Residents', 'Clover gathers meadow blooms. Look for Penn’s pennant above the mountain trail.'],
    dragons: ['The elder dragons', 'Vesper sends ripples across the floor. Hoarfang folds its wings before a rush.'],
  };
  let view, ticker, time = 0, last = 0, paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const screen = canvas.getContext('2d');
  screen.scale(HR,HR);
  const layer = document.createElement('canvas');
  layer.width = canvas.width;
  layer.height = canvas.height;
  const back = layer.getContext('2d');
  back.scale(HR,HR);

  function pose(id,x,y,scale=1,flip=false,offset=0) {
    let frame = Math.floor(time*(id==='pip'?8:5) + offset) % 8;
    // A short rest follows each ice trail.
    if (id==='hoarfang') frame = Math.min(7, Math.floor(time*5)%10);
    const s = id==='hero' ? heroes.hero('ranger','idle',frame,4,'marksman','6.6.6') : art.frame(id,frame);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    blit(s,0,0,flip);
    ctx.restore();
  }
  function draw() {
    ctx = screen;
    ctx.drawImage(layer,0,0,LW,LH);
    bellrootScenes.live(view, time, pose);
  }
  function show(name) {
    view = Object.hasOwn(notes,name) ? name : 'grove';
    const [title, text] = notes[view];
    canvas.setAttribute('aria-label', title + '. ' + text);
    document.querySelector('strong').textContent = title + '  ·  ';
    document.querySelector('span').textContent = text;
    tabs.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.view===view)));
    ctx = back;
    back.clearRect(0,0,LW,LH);
    bellrootScenes.paint(view);
    draw();
  }
  function tick(now) {
    if (paused) return;
    if (now-last>=1000/30-1) {
      time += Math.min((now-last)/1000,.1);
      last = now;
      draw();
    }
    ticker = requestAnimationFrame(tick);
  }
  function play() {
    motion.textContent = paused ? 'Play' : 'Pause';
    cancelAnimationFrame(ticker);
    if (!paused) { last = performance.now(); ticker = requestAnimationFrame(tick); }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(ticker);
    else play();
  });
  motion.onclick = () => { paused = !paused; play(); };
  tabs.forEach(b => b.onclick = () => show(b.dataset.view));
  show(location.hash.slice(1));
  play();
})();
