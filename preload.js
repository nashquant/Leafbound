'use strict';
// A Blob keeps the same painters usable from file:// without a server or a second copy of the art code.
function paintWorker() {
  let kit, actors, scene, towns, maps, monsters, rushes;
  const prepared = new Set();
  function sendFrames() {
    for (const [key, s] of kit.SPR) postMessage({ key, s }, [s.d.buffer]);
    kit.SPR.clear();
  }
  self.onmessage = ({ data }) => {
    if (data.maps) {
      maps = data.maps; monsters = data.MON; rushes = data.RUSH;
      kit = makePaintKit();
      actors = makeActors(kit, data);
      scene = makeScene(kit, actors, data);
      towns = makeTowns(kit, data.GROUND);
    }
    const { map, player, wings } = data;
    const frames = (n, paint) => { for (let i = 0; i < n; i++) paint(i); };
    if (wings) frames(actors.LIVE_F, i => { actors.liveWings(wings, i); sendFrames(); });
    if (map) {
      const { theme: id, plats, ropes, spawns, chests } = maps[map], th = scene.TH(id);
      if (maps[map].room === 'roost' || maps[map].portals.some(q => q.dungeon === 'roost')) {
        if (!prepared.has('hearthGate')) {
          prepared.add('hearthGate');
          scene.portalArt(0,'hearthLocked');
          frames(6, i => scene.portalArt(i,'hearth'));
        }
      }
      if (id === 'watch') frames(3, i => scene.cloudArt(id, i));
      if (!th.stage && id !== 'coast') { // painted backdrops are made on the main thread
        scene.skyArt(id);
        if (th.day) { scene.skyArt('night'); frames(3, i => scene.cloudArt('night', i)); }
        frames(th.far === 'hills' ? 3 : 2, i => scene.stripArt(id, i));
        if (th.far === 'hills') { scene.landmarkArt(id); if (id === 'meadow') scene.sailArt(); }
        if (th.cloud) frames(3, i => scene.cloudArt(id, i));
        if (th.roof) scene.roofArt(id);
        if (th.far === 'cave' && !id.startsWith('foundry')) scene.fallsArt(id);
        if (th.tree === 'giant') frames(2, i => scene.canopyArt(id, i));
        if (id !== 'vein' && !id.startsWith('foundry')) frames(4, i => scene.propArt(id, i));
        if (th.leaf) frames(3, i => scene.bushArt(id, i));
      }
      if (map === 'race') scene.millArt(true);
      if (id === 'vein') { scene.mineArt(false); scene.mineArt(true); }
      if (id === 'foundryWarm' || id === 'foundryHall') scene.foundryArt(false);
      if (id === 'foundryCold' || id === 'foundryHall') scene.foundryArt(true);
      if (maps[map].portals.some(q => (q.door && maps[map].room !== 'foundry') || (q.dungeon && q.dungeon !== 'foundry'))) { scene.mineDoor(true); scene.mineDoor(false); }
      if (maps[map].portals.some(q => q.dungeon === 'foundry') || maps[map].room === 'foundry') { scene.foundryDoor(true); scene.foundryDoor(false); }
      if (map !== 'driftmoor' && !maps[map].pads) scene.groundArt(id);
      if (id !== 'coast') for (const [, , w] of plats) scene.platArt(id, kit.wpx(w));
      for (const [, top, bot] of ropes) scene.ropeArt(kit.wpx(bot) - kit.wpx(top));
      if (chests) frames(2, scene.chestArt);
      if (maps[map].hub) {
        if (id === 'bell') scene.bellTowerArt();
        else if (id === 'town') { scene.millArt(); scene.millArt(true); }
        frames(3, scene.houseArt);
        frames(2, scene.stallArt);
        frames(8, i => { actors.folk('shop', i); actors.folk('elder', i); });
        scene.lampArt(); scene.fenceArt();
        towns.prepare(map, scene.houseArt, scene.signArt);
      }
      // Signs and scenery can contain figures that never spawn as monsters on this map.
      for (const { id: prop } of maps[map].npcs || []) {
        if (prop === 'icewall') actors.cast.frame('hoarfang', 0);
        else if (prop === 'vent' || prop === 'cinder') frames(4, i => actors.mon('fox', i));
        else if (prop === 'tally' || prop === 'count') scene.storyArt('post');
        else if (prop === 'tally2') scene.storyArt('stone');
        else if (['wall', 'shelf', 'pot', 'gauge'].includes(prop)) scene.storyArt(prop);
        else if (['neri', 'wick', 'odo', 'clover', 'sorrel', 'flint', 'penn', 'banker', 'dealer', 'baker', 'fiddler', 'tot'].includes(prop) && !prepared.has(prop)) {
          frames(8, i => actors.cast.frame(prop, i));
          prepared.add(prop);
        }
      }
      if (!prepared.has('portal')) {
        prepared.add('portal');
        frames(6, scene.portalArt);
        scene.portalArt(0,'roadLocked');
      }
      const twins = spawns.some(([type]) => monsters[type].ai === 'twins') ? [['quench']] : []; // the second twin joins when the fight starts
      const extras = [...twins];
      if (spawns.some(([type]) => type === 'golem')) extras.push(['pylon']);
      if (map === 'town' && !prepared.has('alphas')) {
        prepared.add('alphas');
        for (const [id, poses] of [['matriarch', ['', 'tele', 'open']], ['broodmother', ['', 'tele', 'open']], ['ironback', ['', 'plate2', 'plate1', 'open', 'tele']], ['frostclaw', ['', 'tele', 'charge']]]) {
          for (const ps of poses) frames(4, i => actors.mon(id, i, ps));
        }
      }
      for (const [type] of [...spawns, ...(maps[map].waves || []).flat(), ...extras]) {
        const d = monsters[type], n = d.cast ? 8 : 4;
        frames(n, i => actors.mon(type, i));
        if (type === 'chartwick') for (const pose of [':amber','raise:amber','daze:amber']) frames(8, i => actors.mon(type,i,pose));
        if (type === 'pylon') frames(4, i => actors.mon('pylon', i, 'hurt'));
        if (!d.boss && !d.prop && !prepared.has('mob/'+type)) {
          prepared.add('mob/'+type);
          for (const elite of [false,true]) {
            actors.mon(type,0,'hurt',elite);
            if (type === 'kelpling') frames(4, i => actors.mon(type,i,'root',elite));
            if (d.shell) actors.mon(type,0,'exposed',elite);
            if (!d.cast) actors.mon(type,0,'blink',elite);
            if (d.shot || d.mend || d.breach || d.call || d.slam || d.castSkill || rushes[type]) actors.mon(type,0,'brace',elite);
          }
          if (d.shot) frames(2, i => scene.shotArt(d.shot.k,i));
        }
        if (d.cast) { // story bosses have their own poses; their flames and helpers arrive with them
          if (type === 'wick') { for (const pose of ['raise', 'daze']) frames(8, i => actors.mon(type, i, pose)); frames(8, i => actors.mon('flame', i)); }
          else if (!d.boss) frames(n, i => actors.mon(type, i, '', true));
        } else if (d.boss) {
          frames(4, i => actors.mon(type, i, 'tele'));
          if (d.ai === 'dragon') for (const pose of ['fly', 'daze', 'sleep']) frames(4, i => actors.mon(type, i, pose));
          if (d.ai === 'charge') frames(4, i => actors.mon(type, i, 'charge'));
          if (['diver','harbor','kraken'].includes(d.ai)) frames(4, i => actors.mon(type, i, 'open'));
          if (d.ai === 'twins' || d.ai === 'twin') for (const pose of ['open', 'down', 'rise']) frames(4, i => actors.mon(type, i, pose));
        } else frames(4, i => actors.mon(type, i, '', true));
      }
    }
    if (player) {
      const { cls, tier, adv, armor, wcol = '' } = player;
      for (const [state, count] of [['run', actors.RUN_F], ['jump', 4], ['idle', actors.IDLE_F], ['evade', 4], ['atk', actors.SWING_F], ['cast', actors.SWING_F], ['hurt', 1], ['blink', 1], ['climb', 2]]) {
        frames(count, i => actors.hero(cls, state, i, tier, adv, armor, state === 'atk' || state === 'cast', wcol));
        if (state === 'run' || state === 'jump') frames(count, i => actors.footwork(cls, state, i, tier, adv, armor, wcol));
      }
      sendFrames();
      frames(actors.SWING_F, i => {
        actors.footwork(cls, 'strike', i, tier, adv, armor, wcol);
        actors.hero(cls, 'follow', i, tier, adv, armor, true, wcol);
        actors.hero(cls, 'lift', i, tier, adv, armor, true, wcol);
        if (adv && adv !== 'lord') actors.hero(cls, 'signature', i, tier, adv, armor, cls !== 'knight', wcol);
        actors.hero(cls, 'finisher', i, tier, adv, armor, true, wcol);
        actors.hero(cls, 'third', i, tier, adv, armor, true, wcol);
      });
      const poses = cls === 'knight' ? ['shield','march'] : cls === 'mage' ? ['gather'] : ['skyhop'];
      for (const pose of poses) frames(pose === 'skyhop' ? 1 : actors.IDLE_F, i => actors.hero(cls, pose, i, tier, adv, armor, false, wcol));
      if (adv === 'assassin') actors.hero(cls, 'cast', actors.SWING_F >> 1, tier, adv, armor, false, wcol);
      if (adv === 'lord') {
        frames(8, i => {
          actors.hero(cls, 'ride', i, tier, adv, armor, false, wcol);
          actors.spiritDeer(i + 1);
        });
      }
      sendFrames(); // movement can play while the larger effects are still being painted
      if (!prepared.has(cls)) {
        prepared.add(cls);
        if (cls === 'mage') frames(8, scene.novaArt);
        if (cls === 'ranger') { frames(2, scene.arrowArt); frames(2, scene.cometArt); }
        if (cls === 'knight') {
          frames(5, i => { scene.slashArt(i, 0); scene.slashArt(i, 1); });
          frames(6, scene.slamArt);
        }
      }
      if (adv && cls === 'mage' && !prepared.has('meteor')) {
        prepared.add('meteor');
        sendFrames();
        frames(2, scene.meteorArt);
        frames(6, scene.boomArt);
      }
    }
    sendFrames();
    if (map === 'town') postMessage({ ready: map });
  };
}

// Keep only the current outfit's animation frames. A late worker response may belong to the previous outfit.
let currentOutfit, painter; // painter: the background worker, started by boot()
function selectOutfit(p) {
  const key = actors.outfit(p.cls, p.eq.weapon?.t || 0, p.path || p.adv, visibleArmor(p), weaponTint(p));
  if (key === currentOutfit) return;
  currentOutfit = key;
  for (const k of SPR.keys()) if (k.startsWith('hero/') && !k.startsWith(key)) SPR.delete(k);
}

function startPainter() {
  if (typeof Worker === 'undefined') return null;
  const src = [makePaintKit, makeHeroes, makeBellroot, makeActors, makeScene, makeTowns, paintWorker].join('\n') + '\npaintWorker();';
  const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  let worker;
  try { worker = new Worker(url); } catch { return null; }
  finally { URL.revokeObjectURL(url); }
  const requested = new Set(['town']);
  let failed = false, starting = true, requestedOutfit;
  worker.onerror = () => { failed = true; worker.terminate(); }; // draw() can always create missing sprites locally
  worker.onmessage = ({ data: { ready: map, key, s } }) => {
    if (map === 'town') starting = false;
    else if (s && key.startsWith('hero/') && !key.startsWith(currentOutfit)) return;
    else if (s && !SPR.has(key)) SPR.set(key, bake(s.d, s.w, s.h, s.ax, s.ay, s.k));
  };
  worker.postMessage({ maps: MAPS, map: 'town', THEMES, GROUND, MON, ELITE, ITEMS, RUSH, GEAR_CATALOG });
  return {
    starting: () => !failed && starting,
    wings(look) { // true while the worker can paint these living wings
      if (!failed && !requested.has('live' + look)) { requested.add('live' + look); worker.postMessage({ wings: look }); }
      return !failed;
    },
    prepare(id, p) { // id: the map the hero is on
      const map = MAPS[id];
      if (failed) return;
      if (p && currentOutfit !== requestedOutfit) {
        const player = { cls: p.cls, tier: p.eq.weapon?.t || 0, adv: p.path || p.adv, armor: visibleArmor(p), wcol: weaponTint(p) };
        requestedOutfit = currentOutfit;
        worker.postMessage({ player });
      }
      for (const { to } of [{ to: id }, ...map.portals, ...(map.sinks || [])]) if (!requested.has(to)) {
        requested.add(to);
        worker.postMessage({ map: to });
      }
    },
  };
}
