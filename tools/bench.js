// Run with node tools/bench.js [game directory]. Chrome uses a disposable profile and real animation frames.
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');

async function measure(hero) {
  const nextFrame = () => new Promise(requestAnimationFrame);
  let seed = 12;
  Math.random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  const times = [], frames = [], maps = {}, round = t => +t.toFixed(2);
  const missed = [], slowDraws = [];
  const key = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }));
  const render = draw;
  const first = new Promise(resolve => {
    draw = () => {
      const id = G.mapId, t = performance.now();
      render();
      const cost = round(performance.now() - t);
      if (!(id in maps)) maps[id] = cost;
      else if (!G.paused) {
        times.push(cost);
        if (cost > 16.7) slowDraws.push({ id, ms: cost });
      }
      if (G.paused) resolve(round(performance.now()));
    };
  });
  const townReadyMs = await first;
  await new Promise(resolve => setTimeout(resolve, 1000));
  document.querySelector('#ui .card').click();
  await nextFrame();
  document.querySelector('#ui [data-pic="hero:' + hero + '"]').closest('button').click();
  if (G.p?.cls !== hero || G.paused) throw Error('Hero creation failed');
  for (const id of Object.keys(MAPS)) {
    if (id !== 'town') loadMap(id, 400);
    key('ArrowRight', true);
    let prev = await nextFrame();
    for (let i = 0; i < 90; i++) {
      if (i === 8 || i === 32) key('Space', i === 8);
      if (i === 40) key('KeyX', true);
      if (i === 60 || i === 72) key('KeyC', i === 60);
      G.p.hp = G.p.maxHp; G.p.def = 1e6; // a level 1 hero walks every map: no hit may send it home before the map is drawn
      if (G.ui === 'speak') closeUI(); // story rooms open with a few lines
      const now = await nextFrame();
      if (now - prev > 25) missed.push({ id, i, ms: round(now - prev) });
      frames.push(now - prev);
      prev = now;
    }
    key('KeyX', false); key('ArrowRight', false);
  }
  for (const [code, menu] of [['KeyI', 'bag'], ['KeyK', 'skills']]) {
    key(code, true); key(code, false);
    if (G.ui !== menu || !G.paused) throw Error('Could not open ' + menu);
    key('Escape', true); key('Escape', false);
    if (G.ui || G.paused) throw Error('Could not resume after ' + menu);
  }
  const stats = a => {
    a.sort((a, b) => a - b);
    return { median: round(a[Math.floor(a.length / 2)]), p95: round(a[Math.floor(a.length * 0.95)]), max: round(a.at(-1)) };
  };
  console.log('LEAFBENCH ' + JSON.stringify({ hero, townReadyMs, firstDrawMs: maps, drawMs: stats(times), frameMs: stats(frames), over25ms: missed, slowDraws, frames: frames.length }));
}

// Run the interaction checks instead of the timing benchmark with --menus.
const menus = process.argv.includes('--menus');
const story = process.argv.includes('--story'); // reads story lines and the world map like a player
const run = menus ? require('./menus') : story ? require('./storyflow') : measure;
const base = path.resolve(!menus && !story && process.argv[2] || path.join(__dirname, '..'));
const out = path.join(__dirname, 'out');
fs.mkdirSync(out, { recursive: true });
const dir = fs.mkdtempSync(path.join(out, 'bench-'));
const page = path.join(dir, 'bench.html');
const html = fs.readFileSync(path.join(base, 'index.html'), 'utf8').replace('<head>', '<head><base href="' + pathToFileURL(base + '/') + '">');
fs.writeFileSync(page, html.replace('<script src="ui.js"></script>', '<script>(' + run + ')(' + JSON.stringify(process.env.HERO || 'knight') + ').catch(err=>console.log("LEAFBENCH " + JSON.stringify({error:err.message})))</script><script src="ui.js"></script>'));
const child = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--no-default-browser-check', '--enable-logging=stderr', '--window-size=1280,754',
   '--user-data-dir=' + path.join(dir, 'profile'), pathToFileURL(page).href]);
const timeout = setTimeout(() => child.kill(), 90000);
let result;
require('node:readline').createInterface({ input: child.stderr }).on('line', line => {
  const match = line.match(/LEAFBENCH (\{.*\})/);
  if (match) { result = JSON.parse(match[1]); child.kill(); }
  else if (line.includes('CONSOLE')) console.error(line);
});
child.on('exit', () => {
  clearTimeout(timeout);
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
  if (!result) throw Error('Chrome did not report measurements');
  if (result.error) throw Error(result.error);
  console.log(result);
});
