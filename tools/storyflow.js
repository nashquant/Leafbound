'use strict';
// Injected into a clean Chrome profile by node tools/bench.js --story. It reads the story lines the way a player does.
module.exports = async function () {
  const check = (condition, msg) => { if (!condition) throw Error(msg); };
  const press = code => { for (const event of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(event, { code })); };
  const frame = () => new Promise(requestAnimationFrame);
  const frames = async n => { for (let i = 0; i < n; i++) await frame(); };
  const words = () => document.querySelector('#ui .body').innerText;
  const fits = () => { const b = document.querySelector('#ui .body'); return b.scrollHeight <= b.clientHeight + 1 && b.scrollWidth <= b.clientWidth + 1; };
  const meet = async (id, x) => { G.p.x = x; G.p.y = GROUND; G.p.ground = true; press('KeyE'); await frames(3); check(G.ui === 'speak' && G.paused, id + ' must speak'); };
  await frames(4);
  await new Promise(resolve => setTimeout(resolve, 1300));
  startGame(0, 'ranger');
  const p = G.p; p.lvl = 20; calcStats(p);
  loadMap('bell', 850);
  await frames(110);
  check(p.story.bellSeen && G.fx.some(o => o.k === 'ripple'), 'The first dusk must ring');
  // Wick: a narrator line, then her portrait. Next keeps the focus, Esc skips, and skipping still counts.
  await meet('Wick', 898);
  check(document.querySelector('#ui .tale') && !document.querySelector('#ui .por'), 'The narrator has no portrait');
  const first = words(); check(first.length > 20 && fits(), 'A line must fit its box');
  check(document.activeElement.classList.contains('go'), 'Next must hold the focus');
  document.activeElement.click();
  check(words() !== first && document.querySelector('#ui .por'), 'Next must show the next line and the speaker');
  check(document.activeElement.classList.contains('go'), 'Next must keep the focus');
  for (const code of ['KeyI', 'KeyK', 'KeyM', 'KeyJ']) { press(code); check(G.ui === 'speak', code + ' must not replace a story line'); }
  press('Escape'); check(!G.ui && !G.paused && p.story.wick1, 'Esc must close the scene and keep its outcome');
  // Neri: read to the end with the focused button.
  await meet('Neri', 735);
  let lines = 0, seen = new Set();
  while (G.ui === 'speak' && lines++ < 12) { check(fits(), 'A line must fit its box'); seen.add(words()); document.activeElement.click(); }
  check(seen.size === 4 && !G.ui && p.story.dusk, 'Reading every line must open the stair');
  await frames(3);
  check(G.map.portals.some(q => q.to === 'grove' && shown(q)), 'The stair must appear');
  // Every other scene must fit its box too.
  let longest = 0;
  for (const st of [{}, { dusk: 1, handbell: 1 }, { dusk: 1, handbell: 1, neriDock: 1, vesper: 1 }, { dusk: 1, handbell: 1, neriDock: 1, vesper: 1, wickLit: 1, hoarfang: 1 }]) {
    for (const f of FLAGS) p.story[f] = !!st[f];
    for (const [map, m] of Object.entries(MAPS)) for (const n of m.npcs || []) if (FOLK[n.id]) {
      const scene = sceneFor(n.id, map);
      for (let i = 0; i < scene.lines.length; i++) { speak({ lines: scene.lines }, i); longest = Math.max(longest, scene.lines[i][1].length); check(fits(), 'Overflow: ' + scene.lines[i][1]); }
      closeUI();
    }
  }
  // The world map hides places the hero has not seen, and shows them afterwards.
  for (const f of FLAGS) p.story[f] = false;
  press('KeyM'); check(G.ui === 'world' && fits(), 'The world map must fit'); press('Escape');
  for (const f of FLAGS) p.story[f] = true;
  press('KeyM'); check(G.ui === 'world' && fits(), 'The full world map must fit'); press('Escape');
  // Start the coast quest through Mira's menu, then follow the new ferry and return.
  p.lvl = COAST_LVL; calcStats(p);
  loadMap('town', 1130);
  press('KeyE'); await frames(3);
  check(G.ui === 'talk' && fits(), 'Mira has room for the coast quest');
  const start = [...document.querySelectorAll('#ui button')].find(b => b.textContent === SALT_BELL);
  check(start, 'Mira offers The Salt Bell');
  start.click();
  check(G.ui === 'speak' && words().includes('flowerpot') && fits(), 'The coast quest opens with dialogue');
  press('Escape');
  check(p.story.tideLead, 'Closing the clue records the quest');
  loadMap('tidewell', 6970);
  const guardian = G.mons.find(m => m.giant);
  hitMon(guardian, 1e6);
  check(p.story.tideClapper, 'The guardian gives the clapper');
  loadMap('town', 1245);
  await meet('Mira at the flowerpot', 1245); press('Escape');
  check(p.story.saltBell, 'Mira fits the clapper');
  loadMap('grove', 8700);
  G.mons.length = 0;
  await meet('Odo at the dock', 8700); press('Escape');
  check(p.story.coastPass, 'Odo opens the ferry');
  const useGate = async to => {
    const gate = G.map.portals.find(q => q.to === to);
    settle(p, gate.x, gate.y || GROUND);
    press('KeyE'); await frames(4);
    check(G.mapId === to, 'Enter ' + to);
  };
  await useGate('driftmoor');
  check(loadSave().home === 'driftmoor', 'The new town is saved as home');
  await useGate('slackwater');
  await useGate('buoyline');
  await useGate('slackwater');
  check(p.y === 260, 'The lower gate returns to the high deck');
  await useGate('buoyline');
  await useGate('kelpwood');
  await meet('Tide gauge', 410);
  check(words().includes('ninety winters') && fits(), 'The gauge explains the returning tide');
  press('Escape');
  await useGate('buoyline');
  check(p.y === -760, 'The forest returns to the summit');
  await useGate('kelpwood');
  await useGate('wreckline');
  await meet('Ship log',385);
  check(words().includes('Red boards') && fits(), 'The hatch hint fits');
  press('Escape');
  await useGate('blackwake');
  await useGate('wreckline');
  check(p.y === 90, 'Back from the strait on the high deck');
  settle(p,4700,383);
  G.mons = [];
  for (let i=0; i<240 && G.mapId==='wreckline'; i++) advanceFrame(1/60);
  check(G.mapId==='holds', 'Amber planks carry the hero below deck');
  await useGate('wreckline');
  const wick=G.mons.find(m=>m.type==='chartwick');
  settle(p,wick.x-60,GROUND); wick.seal.phase='open'; hitMon(wick,1e6);
  await frames(3);
  check(G.ui==='speak' && words().includes('You won') && fits(), 'Wick yields the tide chart');
  press('Escape');
  check(p.story.seaChart && loadSave().story.seaChart,'The chart survives a save');
  settle(p,10080,GROUND); press('KeyE'); await frames(4);
  check(words().includes('The Sunk Light') && fits(), 'The lighthouse party menu fits');
  press('Escape');
  await useGate('driftmoor');
  check(loadSave().seen.includes('kelpwood'), 'The forest stays on the map');
  check(loadSave().seen.includes('buoyline'), 'The climb stays on the map');
  press('KeyM'); check(G.ui === 'world' && fits(), 'The map fits with the discovered coast'); press('Escape');
  await useGate('grove');
  console.log('LEAFBENCH ' + JSON.stringify({ story: 'ok', linesRead: seen.size, longestLine: longest }));
};
