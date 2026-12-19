'use strict';
// Injected into a clean Chrome profile by node tools/bench.js --menus.
module.exports = async function () {
  const check = (condition, msg) => { if (!condition) throw Error(msg); };
  const press = code => {
    for (const event of ['keydown','keyup']) window.dispatchEvent(new KeyboardEvent(event, {code}));
  };
  const click = selector => {
    const btn = document.querySelector('#ui ' + selector);
    check(btn && !btn.disabled, 'Missing button ' + selector);
    btn.click();
  };
  const frame = () => new Promise(requestAnimationFrame);
  const visit = async id => { const n = G.map.npcs.find(n => n.id === id), q = G.p; q.x = n.x; q.y = n.y || GROUND; q.ground = true; q.vx = q.vy = 0; press('KeyE'); await frame(); };
  const checkMenu = type => {
    const b = document.querySelector('#ui .body');
    check(G.ui === type && G.paused, type + ' must be open');
    if (b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1)
      throw Error('Layout overflow in ' + G.p.path + ' ' + type);
  };
  // The game skips input until the painter is ready. Synchronize with the first title draw.
  await new Promise(resolve => {
    const render = draw;
    draw = () => { draw = render; render(); resolve(); };
  });
  await frame();
  const observed = [];
  for (const [n, cls] of Object.keys(CLASSES).entries()) {
    startGame(n, cls);
    const p = G.p;
    p.lvl = 60; p.sp = 59; calcStats(p);
    p.hp = p.maxHp; p.mp = p.maxMp;
    press('Space'); await frame(); check(p.ground && p.atkT > 0,'Space must attack and leave the hero still');
    p.atkT = 0;
    press('ArrowUp'); await frame(); check(!p.ground && p.vy < 0,'Jump with Up');
    press('ArrowRight'); await frame(); press('ArrowRight'); press('KeyX'); await frame();
    check(p.evadeT > 0 && p.airDash,'Air dash');
    for (let j = 0; j < 80 && p.evadeT > 0; j++) await frame();
    const finisher = CLASSES[cls].skills.find(sk => sk.key === 'D');
    check(p.cdT[finisher.id] > 0 && p.motion === 'finisher' && p.linkT <= 0,'Dash into X');
    loadMap('town', MAPS.town.start);
    press('KeyK'); checkMenu('skills');
    click('.go'); checkMenu('paths');
    for (const id of pathsFor(cls)) {
      click('[onclick*="advance,\'' + id + '\'"]');
      check(p.path === id, 'Could not advance to ' + id);
      for (const trait of Object.keys(PATHS[id].traits)) {
        click('[onclick*="chooseTrait,\'' + trait + '\'"]');
        checkMenu('paths'); check(p.trait === trait, 'Missing trait ' + trait);
        press('KeyK'); checkMenu('skills'); click('.go');
        observed.push(trait);
      }
      press('Escape'); await frame(); await frame();
      check(!G.paused && currentOutfit.includes(id), 'Outfit cache ' + id);
      press('KeyK'); click('.go');
    }
    press('Escape');
    p.x = 75; press('KeyE'); await frame(); check(G.mapId === 'amber','West gate');
    p.x = 75; press('KeyE'); await frame(); check(G.mapId === 'bell','Bellhaven gate');
    p.coins = 250; await visit('shop'); check(G.ui === 'shop','Bellhaven shop');
    click('[onclick*="buy,"]'); check(p.inv.hp === 6,'Tonic purchase');
    press('Escape'); await visit('elder'); check(G.ui === 'talk','Elder');
    click('[onclick="paths()"]'); checkMenu('paths'); press('Escape');
    p.crystals = 2; p.coins = 3400; await visit('market');
    checkMenu('market');
    for (const tab of ['wings','relics','living','look','sets']) { click(`[onclick="market('${tab}')"]`); checkMenu('market'); if (tab === 'living') check(document.querySelectorAll('canvas[data-live]').length === 3,'Living wings must be painted'); }
    click('.tide button'); check(p.look.head === 'tide' && !p.crystals && p.coins === 0,'Buy a piece');
    press('KeyI'); click('[onclick="market()"]'); click('.tide button'); check(!p.look.head,'Take off');
    click('.tide button'); check(p.look.head === 'tide','Reequip');
    press('Escape'); await frame(); await frame();
    check(/\.6\.0\.0\/$/.test(currentOutfit),'Sprite worker');
    press('KeyK'); click('[onclick="talents()"]'); checkMenu('talents');
    click('.branch button'); click('.branch button'); click('.branch .talent:nth-child(3)');
    check(p.sp === 56 && p.talents.running === 1,'Talent ranks');
    click('[onclick="resetMenu()"]'); click('[onclick*="refundBuild"]');
    check(p.sp === 59 && Number.isFinite(p.crit),'Refund');
    press('KeyK'); click('[onclick="skillTree()"]'); checkMenu('skillTree');
    for(let j=0;j<5;j++)click('.root button');
    click('.fork button'); click('.branch .fork:nth-child(4) button');
    check(p.forks.C.join(',')==='swift,arc','Skill choices');
    for(let j=0;j<5;j++)click('.branch:nth-child(4) .root button');
    click('.branch:nth-child(4) .fork button'); click('.branch:nth-child(4) .fork:nth-child(4) button');
    check(p.forks.D.join(',')==='swift,reset','Dash skill choices');
    for(let j=0;j<5;j++)click('.branch:nth-child(5) .root button');
    click('.branch:nth-child(5) .fork button'); check(p.forks.N.length===1,'Element skill choices');
    press('KeyK'); click('[onclick="attributeMenu()"]'); checkMenu('attributes');
    click('.row button:nth-child(2)'); check(p.attrs.might === 5,'Train');
    click('[onclick="resetMenu(true)"]'); click('[onclick*="refundAttrs"]'); check(!p.attrs.might,'Reset stats');
    press('Escape'); press('KeyI'); p.defeats.fox=8;
    click('[onclick="album()"]'); checkMenu('album');
    click('.monsterCard:nth-child(2) button'); check(p.cards.weapon === 'fox','Insert card');
    for(const slot of SLOTS.slice(1)){click('[onclick*=\''+slot+'\']');checkMenu('album');}
    press('KeyI'); click('[onclick="armory()"]'); checkMenu('armory');
    click('[onclick*="setForm,2"]'); check(p.form === 2,'Heavy'); press('Escape');
    p.bag.push({ s: 'hat', t: 0, r: 0 }); press('KeyI'); click('[onclick="forge()"]'); checkMenu('forge'); check(document.querySelector('button.salvage').disabled, 'Away from the anvil the forge is a preview'); press('Escape');
    await visit('anvil'); check(G.ui === 'forge' && G.paused, 'Forge');
    checkMenu('forge'); click('button.salvage'); checkMenu('salvage');
    check(p.bag.length === 1 && !p.scrap && document.activeElement.textContent === 'Cancel (Esc)', 'Review before destruction');
    click('.go'); checkMenu('forge'); click('button.salvage'); click('[onclick*="salvage"]'); check(p.scrap === 1 && G.ui === 'forge', 'Salvage');
    click('[onclick*="forge(\'infuse\')"]'); checkMenu('forge'); p.scrap = 99; p.coins += 5000; p.inv.embermote = 8; forge('infuse');
    click('[onclick*="\'weapon\',\'fire\'"]'); check(gearElement(p.eq.weapon) === 'fire' && p.inv.embermote === 4, 'Infuse the weapon');
    click('[onclick*="\'armor\',\'fire\'"]'); check(guardElement(p) === 'fire' && !p.inv.embermote, 'Infuse the armor'); checkMenu('forge');
    click('[onclick*="\'weapon\',null"]'); check(!gearElement(p.eq.weapon), 'Clean the weapon'); p.scrap = 1;
    press('KeyI'); check(G.ui === 'bag', 'I returns to the bag'); press('Escape');
    p.x = 80; p.y = GROUND; p.ground = true; press('KeyE'); await frame(); check(G.mapId === 'moon','West exit');
    press('KeyT'); await frame(); check(G.mapId === 'bell' && G.returnTrip?.id === 'moon','T recall');
    press('KeyM'); checkMenu('world'); press('KeyM');
    press('KeyT'); await frame(); check(G.mapId === 'moon', 'T return');
    press('KeyT'); await frame(); press('KeyM'); click('[onclick="places()"]'); checkMenu('places'); click('[onclick*="travel("]'); await frame();
    check(G.mapId === 'town' && !G.returnTrip, 'Travel to Hearthvale');
    press('KeyM'); click('[onclick="places()"]'); click('[onclick*="travel("]'); await frame(); check(G.mapId === 'bell','Travel to Bellhaven');
    const atlasClick = (x, y) => { const a = document.getElementById('atlas'), r = a.getBoundingClientRect(); a.dispatchEvent(new MouseEvent('click', { clientX: r.left + x / 480 * r.width, clientY: r.top + y / 210 * r.height })); };
    const atlasMark = (id, dy = 0) => { const n = atlasLayout(world.view).nodes.find(n => n.id === id); atlasClick(n.x, n.cy + dy); }; // dy reaches down to the name plate
    press('KeyM'); check(world.view === 'west', 'M opens the region the hero stands in');
    atlasMark(Object.keys(REGIONS.west.places).find(id => !p.seen.includes(id) && !MAPS[id].hidden)); await frame(); check(G.mapId === 'bell' && G.ui === 'world', 'A place never entered stays closed');
    atlasMark('town'); await frame(); check(world.view === 'valley' && G.ui === 'world', 'A signpost opens the region behind its gate'); checkMenu('world');
    atlasMark('town'); await frame(); check(G.mapId === 'town' && !G.ui, 'Click the map to travel');
    press('KeyM'); click('[onclick="world(\'world\')"]'); checkMenu('world'); atlasMark('west'); await frame(); check(world.view === 'west', 'Click an island to open its map');
    atlasMark('bell', 16); await frame(); check(G.mapId === 'bell', 'Click a label to travel back');
    p.seen = Object.keys(MAPS); press('KeyM'); click('[onclick="places()"]'); checkMenu('places'); press('KeyM'); checkMenu('world'); press('KeyM'); // the longest list still fits
    press('KeyM'); checkMenu('world'); click('[onclick="hunts()"]'); checkMenu('hunts');
    click('[onclick*="startHunt(1)"]');
    check(G.hunt && G.mapId === 'moon', 'Hunt field');
    hitMon(G.mons.find(m=>m.d.elite),1000);
    for (const d of G.drops) if (d.k === 'relic') collect(d);
    p.x = G.hunt.spec.altarX; p.y = GROUND; p.ground = true; press('KeyE'); await frame();
    check(G.hunt.ritualDone, 'Hunt Ritual Altar unlocked');
    press('KeyM'); checkMenu('world'); click('[onclick*="enterArena()"]'); await frame();
    check(G.mapId === 'peak' && G.hunt.stage === 0,'Hunt arena');
    press('KeyT'); await frame();
    // A quest by hand: hear it, accept it, read it, answer it wrong, answer it right.
    if (G.mapId !== 'town') loadMap('town', 680);
    const elder = async () => { p.x = 1130; p.y = GROUND; p.ground = true; press('KeyE'); await frame(); checkMenu('talk'); click('.say .go'); checkMenu('speak'); for (let j = 0; j < 12 && document.querySelector('#ui [onclick^="speak(SPEECH"]'); j++) { click('[onclick^="speak(SPEECH"]'); checkMenu('speak'); } };
    await elder(); click('[onclick*="questAccept"]'); check(questOn(p, 'mira1') && !G.ui && !G.paused, 'Accept a quest');
    press('KeyJ'); checkMenu('journal'); press('KeyJ'); check(!G.ui, 'J closes the journal'); press('KeyJ'); click('[onclick="world()"]'); checkMenu('world'); press('Escape');
    const at = QUESTS.mira1.steps.length - 1, right = QUESTS.mira1.steps[at].ask[1]; p.quests.mira1 = { step: at, n: 0 };
    await elder(); click(`[onclick*="questAnswer('mira1',${(right + 1) % 3})"]`); checkMenu('speak'); check(questOn(p, 'mira1'), 'A wrong answer keeps the quest'); press('Escape');
    await elder(); click(`[onclick*="questAnswer('mira1',${right})"]`); checkMenu('reward'); check(questDone(p, 'mira1') && p.bag.some(it => it.id === 'quest_tally'), 'The right answer pays'); press('Escape'); check(!G.ui && !G.paused, 'The reward closes');
    for (const id of QUEST_IDS) { // every page of the journal and every scene fits its box
      journal(id); checkMenu('journal');
      for (const [step, s] of QUESTS[id].steps.entries()) { p.quests[id] = { step, n: 0 }; journal(id); checkMenu('journal'); for (const lines of [s.lines, s.tale]) for (const j in lines || []) { speak({ lines, ...(s.ask && lines === s.lines && { ask: s.ask, id }) }, +j); checkMenu('speak'); } }
      journal(id, 'notes'); checkMenu('journal'); p.quests[id] = { done: true }; for (const page of ['task', 'notes']) { journal(id, page); checkMenu('journal'); }
    }
    for (const id in p.story) if (p.story[id] === true) { journal('story'); checkMenu('journal'); break; }
    press('Escape'); p.home = 'bell'; // the visit to Mira moved it
    loadMap('cave', 2080, 260); press('KeyE'); await frame(); checkMenu('rundoor');
    press('Escape'); p.runs.vein = { rank: 'S', best: 523, clears: 3 }; press('KeyE'); await frame(); checkMenu('rundoor'); click('[onclick="runDoor(\'vein\',true)"]'); checkMenu('rundoor');
    click('[onclick*="startRun(\'vein\',true,true)"]');
    check(runOf()?.deep && runOf().allies.length === 2 && !G.paused && G.mapId === 'vein1', 'Party run');
    for (let j = 0; j < 40; j++) await frame();
    check(runOf().allies.every(a => Math.abs(a.x - p.x) < 400), 'Companions keep up');
    press('KeyT'); await frame(); check(!G.hunt, 'T leaves the party run');
    title(); click('.slot:nth-child(' + (n+1) + ') .play');
    check(G.p !== p && G.p.look.head === 'tide' && G.p.form === 2 && G.p.cards.weapon === 'fox' && G.p.forks.C.length === 2 && G.p.forks.D.length === 2 && G.p.trait === p.trait && G.p.home === 'bell' && G.mapId === 'bell','Load saved hero');
    await frame();
  }
  const p = G.p;
  loadMap('bell', 4040, 260); // at the anvil
  p.eq.armor = makeGear('kiln_armor', {r: 3});
  p.eq.charm = makeGear('chest_locket', {r: 3});
  p.cards.charm = 'boar'; p.defeats.boar = cardGoal('boar');
  p.bag = ['kiln_weapon','kiln_weapon','kiln_hat'].map(id=>makeGear(id, {r: 1}));
  while (p.bag.length < BAG_MAX) p.bag.push({s:'charm',t:3,r:0});
  p.scrap = 5000; p.coins = 50000; p.crystals = 10;
  for (const key of Object.keys(ITEMS)) p.inv[key] = 20;
  bag(); checkMenu('bag');
  check(document.querySelector('.equipped').textContent.includes('Card · Ironhide Boar · +8% critical chance'), 'Card name and effect');
  click('.bagTabs button:nth-child(2)'); checkMenu('bag');
  check(document.querySelector('.setHead').textContent.includes('1/4 equipped · 3/4 owned'), 'Do not count duplicate pieces');
  click('.setHead button'); checkMenu('forge');
  check(document.querySelectorAll('.piece').length === 4 && document.querySelector('.piece:last-child').textContent.includes('Missing'), 'Missing set slot');
  click('.forgeBar button'); click('.bulkBar button'); checkMenu('salvage');
  click('button.salvage'); checkMenu('forge'); check(p.bag.length===3, 'Bulk salvage protects set gear');
  click('[onclick*="act(refine"]'); check(p.bag[0].r===2, 'Refine selected item');
  click('[onclick*="act(attuneGear"]'); check(p.bag[0].ilvl===p.lvl, 'Attune selected item');
  click('[onclick*="equipAtForge"]'); checkMenu('forge');
  check(document.querySelectorAll('.setCard .up').length===1 && !document.querySelector('button.salvage'), 'Two worn activate the first bonus. Equipped gear is safe.');
  click('.forgeBar button:nth-child(2)'); checkMenu('forge');
  check(document.querySelector('.recipePane h3').textContent.startsWith('Mythic') && /Replaces .*You lose/.test(document.querySelector('.recipePane').textContent), 'A recipe says what the hero gives up');
  click('.forgeBar button:nth-child(3)'); checkMenu('forge');
  for (const key of Object.keys(SETS)) {
    click(`[onclick="forge('craft','${key}')"]`); checkMenu('forge');
    check(document.querySelector('.setCard').textContent.includes(SETS[key].four[0]), 'Show full bonus for '+key);
  }
  click('[onclick*="craft_sun_hat"]'); check(p.bag.at(-1).id==='craft_sun_hat', 'Craft-only set recipe');
  codex(); checkMenu('codex'); shop(); checkMenu('shop'); press('Escape');
  // The bank and the wheel, reached through their residents.
  localStorage.removeItem(vaultKey());
  loadMap('town', 680); p.bagUp = 0; p.coins = 50000; p.bag.length = Math.min(p.bag.length, 20); await visit('banker'); checkMenu('bank');
  const stored = p.bag[0]; click('[onclick="act(storeGear,0)"]'); check(loadVault().gear.length === 1 && !p.bag.includes(stored), 'Store a piece');
  click('[onclick="act(takeGear,0)"]'); check(!loadVault().gear.length && p.bag.at(-1).t === stored.t, 'Take it back');
  click('[onclick="act(moveCoins,10000)"]'); check(p.coins === 40000 && loadVault().coins === 10000, 'Deposit'); click('[onclick="act(moveCoins,-10000)"]'); check(p.coins === 50000, 'Withdraw');
  click('[onclick="act(growBag)"]'); click('[onclick="act(growVault)"]'); check(bagMax(p) === BAG_MAX + BAG_UP.step && vaultMax(loadVault()) === VAULT.size + VAULT.step, 'More room'); checkMenu('bank'); press('Escape');
  p.bagUp = BAG_UP.cost.length; while (p.bag.length < bagMax(p) + 4) p.bag.push({ s: 'hat', t: 3, r: 0 }); forge(); checkMenu('forge'); bag(); checkMenu('bag'); press('Escape');
  await visit('dealer'); checkMenu('wheel');
  for (const i of [1, 2, 0]) { click(`[onclick="wheel(${i})"]`); checkMenu('wheel'); }
  const purse = p.coins, random = Math.random; Math.random = () => .02; click('[onclick="startSpin()"]'); Math.random = random;
  check(p.coins === purse - WHEEL[0].stake && (SPIN.run || matchMedia('(prefers-reduced-motion: reduce)').matches), 'The wheel turns');
  if (SPIN.run) { check(!document.querySelector('#ui section button:enabled'), 'One spin at a time'); SPIN.run.t0 -= 9000; for (let i = 0; i < 9 && SPIN.run; i++) await frame(); }
  check(!SPIN.run && document.querySelector('.won').textContent.includes('Arcane Essence'), 'The wheel tells the prize'); checkMenu('wheel');
  click('[onclick="startSpin()"]'); press('Escape'); for (let i = 0; i < 3; i++) await frame(); check(!G.ui && !G.paused && !SPIN.run, 'Leaving in mid-spin ends it');
  loadMap('meadow',400); forge('gear',0); checkMenu('forge');
  check(!document.querySelector('.operations button:enabled,.bulkBar button:enabled'), 'Field forge is preview only');
  console.log('LEAFBENCH ' + JSON.stringify({observed, slots: HEROES}));
};
