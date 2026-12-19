#!/bin/sh
# Screenshot of a game scene in headless Chrome, for checking art changes. Output: tools/out/<name>.png (default SIZE=1280,754 DPR=1).
# usage: tools/shot.sh <name> <cls,map,x,y,lvl,keys(+),frames,fn,path,armor,trait,look,flags(+)>
#   flags: story flags set before the map loads, e.g. dusk+handbell+stair. seenall: every place is on the travel list. night, sunset: the hour in the lands with a day. fn talk: speak to the nearest resident (the Elder, a shop and the market open their menus). fn talk2, talk3: the same, some lines in. fn until:<phase>:<frames>:<health>: run a rite boss to a phase, e.g. until:line:20:0.4.
#   fn: thirds (last strike of the basic combo by path)
#   fn: cue:<action>:<frames> (deflect, block, leap, break, hurt, release, fall) | recall | kill | hit | nums (a front hit, a back attack and a critical) | empty | slots | newhero | bagshot | tree | forks | stats | cards | a menu name (bag, skills, paths, talents, armory, market, world, hunts, shop, talk) | gal (hero poses) | wardrobe (six outfits) | mons (sheet of every monster) | materials (story drops) | cast:<key>:<frames> (one skill) | motion:<frames> (dash then D) | run:<room>:<frames> (a dungeon run at that room) | rite:<boss>:<phase>:<frames>:<health> (a boss up to a phase of its fight, e.g. rite:dragon:breath:40:0.4, rite:diver:flood:60 or rite:peal:slip:40) | quest:<id>:<step>:<n>:<frames> (a quest at that step, with its marks and HUD) | dragonposes (all five poses) | hues (regional monsters beside their originals) | boss (sheet of both bosses)
#   example: tools/shot.sh meadow knight,meadow,700,,3,,90
T="$(cd "$(dirname "$0")" && pwd)"; O="$T/out"; mkdir -p "$O"
python3 - "$T/.." "$O" <<'PY'
import sys
root, out = sys.argv[1], sys.argv[2]
h = open(root + '/index.html').read().replace('<head>', '<head><script>window.Worker = undefined</script><base href="file://' + root + '/">', 1)
inject = r'''<script>
(() => {
  const [cls = 'knight', map = 'meadow', x = 600, y = '', lvl = 1, ks = '', n = 90, fn = '', adv = '', armor = 0, trait = '', look = '', flags = ''] = decodeURIComponent(location.hash.slice(1)).split(',');
  if (!location.hash) return;
  let seed = 71; Math.random = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  const p = G.p = newPlayer(cls); p.lvl = +lvl; p.eq.armor.t = +armor; p.sp = +lvl - 1; calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp; p.coins = 500;
  if (fn === 'market') { p.coins = 18540; p.crystals = 3; p.horns = 2; }
  if (adv) advance(adv === 'a' ? undefined : adv);
  if (trait) chooseTrait(trait);
  for (const it of MARKET) if (it.id === look) for (const part of it.parts) { p.wardrobe.push(look + ':' + part); wearPiece(part, look); }
  if (ks.includes('KeyV')) learn(CLASSES[p.cls].skills.find(sk => sk.key === 'V').id);
  G.dawn = 0; opened = fn !== 'splash';
  for (const f of flags.split('+').filter(Boolean)) { if (f === 'night' || f === 'sunset') G.dawn = DAY * (f === 'night' ? .7 : .47); else if (f === 'seenall') p.seen = Object.keys(MAPS); else if (BRANCHES.includes(f)) p.story.branch = f; else p.story[f] = true; }
  G.log = []; loadMap(map, +x, y ? +y : GROUND); G.ui = 'game'; closeUI();
  for (const k of ks.split('+').filter(Boolean)) keys[k] = pressed[k] = true;
  for (let i = 0; i < +n; i++) advanceFrame(1 / 60);
  const near = () => G.mons.filter(m => Math.abs(m.x - p.x) < 300)[0];
  const sheet = (list, n = 6, dx = 52, dy = 58, y0 = 56, scale = 2) => { draw = () => { ctx.fillStyle = '#7fb6e6'; ctx.fillRect(0, 0, LW, LH); ctx.save(); ctx.scale(scale, scale); list.forEach((s, i) => blit(s, dx / 2 + (i % n) * dx, y0 + Math.floor(i / n) * dy)); ctx.restore(); }; };
  const F = {
    lineup() { F.slots(); choose(0); G.t += .3; }, lineupcleave() { F.slots(); choose(0); G.t += .71; }, pickmage() { G.p = null; G.ui = null; create(1, 1, 2); G.t += 1.4; }, pickranger() { G.p = null; G.ui = null; create(1, 1, 1); G.t += 1.6; },
    blinded() { blind(9); for (let i = 0; i < 60; i++) advanceFrame(1 / 60); },
    gloomdark() { F.gloom('dark'); },
    gloom(phase = 'cloud') { // the Gloom Broodmother in phase II: the marked cloud, or the fight without sight
      loadMap('peak', MAPS.peak.arena + 450); closeUI(); G.story = null; G.mons = []; p.maxHp = p.hp = 1e5; const m = spawnMon('broodmother', p.x + 170, p.x + 180); m.seal || RITES.broodmother.start(m); m.hp = m.d.hp * .6;
      for (let i = 0; i < 900 && !G.haz.some(h => h.art === 'gloom' && h.t < .5); i++) { p.hurtT = 1; advanceFrame(1 / 60); }
      if (phase === 'dark') { p.hurtT = 0; for (let i = 0; i < 90; i++) advanceFrame(1 / 60); }
    },
    fight() { G.p.combatT = 8; }, elemhud() { p.eq.weapon.el = 'fire'; for (const sk of CLASSES[p.cls].skills) p.skills[sk.id] ||= 1; for (let i = 0; i < 20; i++) advanceFrame(1 / 60); }, altar() { loadMap('town', 680); startHunt(0); G.p.x = G.hunt.spec.altarX - 30; G.p.y = GROUND; for (let i = 0; i < 60; i++) { G.p.hurtT = 1; advanceFrame(1 / 60); } }, altarready() { F.altar(); G.hunt.n = G.hunt.spec.goal; G.hunt.relics = G.hunt.spec.relics; }, splash() { G.p = null; title(); G.t = 1.1; },
    guest() { ACCOUNT.online=true; G.p=null; title(); },
    login() { accountForm('login'); },
    register() { accountForm('register'); },
    signed() { ACCOUNT.online=true; ACCOUNT.user='Player'; G.p=null; title(); },
    record() { p.oldDoor = true; p.runs.vein = { rank:'S', best:123, clears:12 }; hunts(); },
    dragonposes() { sheet(['','tele','fly','daze','sleep'].flatMap(pose=>[0,1,2,3].map(i=>mon('dragon',i,pose))),4,260,119,114,0.6); },
    rite(type, phase, frames = 10, health = 1) { // a boss up to a phase of its fight: rite:dragon:breath:40:0.4
      const id = Object.keys(MAPS).find(k => [...MAPS[k].spawns, ...(MAPS[k].waves || []).flat()].some(q => q[0] === type)), spec = DUNGEONS[MAPS[id].room], spot = (+x < (MAPS[id].arena || 0) ? MAPS[id].arena : 0) + Number(x), put = () => { p.hurtT = 1; p.x = spot; };
      p.hurtT = 0; if (spec) { startRun(MAPS[id].room); G.hunt.room = spec.rooms.indexOf(id); } loadMap(id, spot, y ? +y : GROUND, null, G.hunt); closeUI(); G.story = null; p.maxHp = p.hp = 1e5;
      const m = G.mons.find(q => q.type === type); m.hp = m.d.hp * health; for (let i = 0; i < 2400 && m.seal.phase !== phase; i++) { put(); advanceFrame(1 / 60); } p.hurtT = 0; for (let i = 0; i < +frames; i++) advanceFrame(1 / 60);
    },
    deepdoor() { p.oldDoor = true; p.runs.vein = { rank:'S', best:523, clears:3 }; p.runs['vein+'] = { rank:'A', best:811, clears:1 }; runDoor('vein', true); },
    quest(id, step = 0, n = 0, frames = 20) { p.lvl = Math.max(p.lvl, QUESTS[id].lvl); p.quests[id] = { step: +step, n: +n }; p.track = id; const f = questStep(p, id); if (f.secs && +n) G.questClock = { id, t: f.secs * 0.6, t0: f.secs }; questFoes(); for (let i = 0; i < +frames; i++) advanceFrame(1 / 60); },
    journal() { journal(); },
    recall() { townPortal(); for (let i = 0; i < 35; i++) advanceFrame(1 / 60); },
    empty() { for (let i = 0; i < HEROES; i++) localStorage.removeItem(slotKey(i)); G.p = null; title(); },
    kill() { const m = near(); if (m) { m.x = p.x + 70; m.y = GROUND; hitMon(m, 9999); for (let i = 0; i < 9; i++) advanceFrame(1 / 60); } },
    hit() { const m = near(); if (m) { m.x = p.x + 70; hitMon(m, 0.01); advanceFrame(1 / 60); advanceFrame(1 / 60); } },
    nums() { const [a, b, c] = G.mons.filter(m => !m.d.fly); if (!c) return; G.backTold = true; [a, b, c].forEach((m, i) => { m.x = p.x + 80 + i * 90; m.y = m.baseY = GROUND; m.hp = 1e6; m.face = i === 1 ? 1 : -1; p.crit = i === 2 ? 100 : 0; hitMon(m, 1 + i * 3.7); G.freeze = 0; }); for (let i = 0; i < 9; i++) advanceFrame(1 / 60); }, // a front hit, a back attack and a critical side by side
    slots() { G.slot = 0; save(); G.slot = 2; G.p = newPlayer('mage'); G.p.lvl = ADV_LVL; G.p.diff = 2; advance(); save(); G.p = null; G.ui = null; title(); },
    newhero() { G.p = null; G.ui = null; create(1, 2); },
    bagshot() { bag(); },
    stats() { for (const id of ['might','might','agility','insight','luck']) train(id,5); attributeMenu(); },
    gearset() { // a hero with three pieces of one set worn, one of another and spare gear, for the forge and the bag
      p.scrap = 900; p.crystals = 3; p.coins = 20000;
      for (const s of ['weapon', 'armor', 'hat']) p.eq[s] = { s, t: 5, r: 2, set: 'warden', stars: 1 };
      p.eq.charm = { s: 'charm', t: 5, r: 3, set: 'tide', stars: 1 };
      p.bag.push({ s: 'charm', t: 5, r: 1 }, { s: 'hat', t: 4, r: 0 }, { s: 'armor', t: 5, r: 2, stars: 2 }); calcStats(p);
    },
    forge() { F.gearset(); forge(); },
    forgecraft() { F.gearset(); forge('craft'); },
    forgemaster() { F.richgear(); forge('master'); },
    sets() { F.gearset(); bag(); },
    richgear() {
      p.lvl = 50; p.scrap = 920; p.crystals = 4; p.horns = 3; p.coins = 25000;
      p.inv.emberdust = 14; p.inv.runespark = 9; p.inv.voidcore = 5; p.inv.mythicshard = 2; p.inv.chimebit = 8; p.inv.ore = 10; p.inv.rimefang = 8; p.inv.feather = 8;
      p.eq.weapon = makeGear('dragon_fang', { r: 4, ilvl: 50 });
      p.eq.armor = makeGear('craft_bell_armor', { r: 3, ilvl: 50 });
      p.eq.hat = makeGear('vesper_diadem', { r: 3, ilvl: 45 });
      p.eq.charm = makeGear('chest_tidepearl', { r: 2, ilvl: 38 });
      p.bag = [
        makeGear('ram_hornblade', { r: 3, ilvl: 20 }),
        makeGear('ram_hornblade', { r: 3, ilvl: 50 }),
        makeGear('warden_armor', { r: 2, ilvl: 35, stars: 1 }),
        makeGear('chest_starfall', { r: 4, ilvl: 50 }),
        makeGear('meadow_edge', { r: 1, ilvl: 8 }),
      ];
      for (const it of [...SLOTS.map(s => p.eq[s]), ...p.bag]) recordCodex(p, it);
      calcStats(p);
    },
    richbag() { F.richgear(); bag(); },
    richforge() { F.richgear(); forge('gear'); },
    codexview() { F.richgear(); codex('all'); },
    drops() {
      F.richgear(); G.mons.length = 0; G.t = 1.4;
      const sample = [
        makeGear('meadow_edge', { r: 0, ilvl: 5 }),
        makeGear('bumble_jerkin', { r: 1, ilvl: 10 }),
        makeGear('chest_compass', { r: 2, ilvl: 22 }),
        makeGear('golem_cleaver', { r: 3, ilvl: 36 }),
        makeGear('dragon_fang', { r: 4, ilvl: 50, stars: 3 }),
      ];
      sample.forEach((it, i) => G.drops.push({ k: 'gear', it, x: p.x + 85 + i * 54, y: GROUND, vx: 0, vy: 0, fy: GROUND, t: 30 }));
    },
    shards() { const b = G.mons.find(m => m.d.boss); if (b) { openShield(b); shard(b, p.x - 60); G.haz.at(-1).t = -0.05; shard(b, p.x + 85); G.haz.at(-1).t = 0.25; } },
    dashflash() { p.airDash = false; p.dashFlash = 0.42; },
    dashused() { p.airDash = true; p.ground = false; p.y = GROUND - 80; },
    forks() {
      for (const sk of CLASSES[p.cls].skills.filter(sk => sk.key)) while (p.skills[sk.id] < 6 && learn(sk.id)) {}
      chooseFork('C',0,'swift'); chooseFork('C',1,'arc'); chooseFork('V',0,'flow'); chooseFork('V',1,'link'); skillTree();
    },
    cards() {
      for (const id of ['fox','thorn']) p.defeats[id] = cardGoal(id);
      p.defeats.ram = 1; socketCard('fox'); album();
    },
    tree() { for (const id of ['stride','stride','running','crit','crit','crit','power','power','break','break','mana']) invest(id); talents(); },
    gal() { const h = (st, f) => hero(cls, st, f, +lvl > 9 ? 3 : 0, p.path, +armor); sheet([h('idle', 0), h('idle', 2), h('blink', 0), h('hurt', 0), ...[0, 1, 2, 3].map(i => h('jump', i)), ...Array.from({ length: RUN_F }, (_, i) => h('run', i)), ...Array.from({ length: SWING_F }, (_, i) => h('atk', i)), ...Array.from({ length: SWING_F }, (_, i) => h('cast', i)), h('climb', 0), h('climb', 1)], 6, 104, 70, 64, 1); },
    wardrobe() {
      draw = () => {
        ctx.fillStyle = '#1b1a33'; ctx.fillRect(0, 0, LW, LH);
        GEAR.armor.names.forEach((name, t) => {
          const x = 110 + (t % 3) * 210, y = 134 + Math.floor(t / 3) * 175;
          ctx.fillStyle = ['#3a2e48','#25364d','#252944'][t % 3];
          ctx.fillRect(x-95, y-123, 189, 167);
          ctx.fillStyle = '#131328'; ctx.beginPath(); ctx.ellipse(x, y+1, 36, 6, 0, 0, 2*Math.PI); ctx.fill();
          ctx.save(); ctx.translate(x,y); ctx.scale(2,2);
          blit(hero(cls,'idle',0,t,p.path,t),0,0); ctx.restore();
          ptxt(name, x, y+24, '#ffecba', 0.5, INK, 1.5);
        });
      };
    },
    boss() { sheet([mon('golem', 0), mon('golem', 1, 'tele'), mon('ram', 0), mon('ram', 1, 'tele'), mon('ram', 0, 'charge')], 3, 104, 88, 86); },
    diver_poses() { sheet([mon('diver', 0, ''), mon('diver', 1, 'tele'), mon('diver', 0, 'open'), mon('diver', 1, 'open'), mon('diver', 2, 'open'), mon('diver', 3, 'open')], 3, 140, 128, 114, 1); },
    deep_door() { p.oldDoor = true; p.runs.vein = { clears: 2, best: 245, rank: 'S' }; runDoor('vein', true); },
    deep_room() { p.oldDoor = true; p.runs.vein = { clears: 2, best: 245, rank: 'S' }; startRun('vein', true, true); loadMap('vein1', 700, GROUND, null, G.hunt); for (let i = 0; i < 30; i++) advanceFrame(1 / 60); },
    roost_fx() { p.x = 600; G.mons = []; fx('lastember', 460, GROUND - 28, 0.55); fx('downdraft', 620, GROUND, 0.36, { radius: SET_FX.gust }); fx('resonance', 790, GROUND - 28, 0.42, { radius: SET_FX.resRadius }); for (let i = 0; i < 8; i++) advanceFrame(1 / 60); },
    alphas() {
      const list = [
        ['Matriarch', alphaArt('matriarch', 0, '')], ['Matriarch · tele', alphaArt('matriarch', 1, 'tele')], ['Matriarch · open', alphaArt('matriarch', 0, 'open')],
        ['Broodmother', alphaArt('broodmother', 0, '')], ['Brood · tele', alphaArt('broodmother', 1, 'tele')], ['Brood · open', alphaArt('broodmother', 0, 'open')],
        ['Ironback 3p', alphaArt('ironback', 0, '')], ['Ironback 2p', alphaArt('ironback', 1, 'plate2')], ['Ironback 1p', alphaArt('ironback', 0, 'plate1')], ['Ironback 0p', alphaArt('ironback', 0, 'open')],
        ['Frostclaw', alphaArt('frostclaw', 0, '')], ['Frost · charge', alphaArt('frostclaw', 1, 'charge')],
        ['Pylon', alphaArt('pylon', 0, '')], ['Pylon · hurt', alphaArt('pylon', 1, 'hurt')],
      ];
      draw = () => {
        ctx.fillStyle = '#181a30'; ctx.fillRect(0, 0, LW, LH);
        list.forEach(([label, s], i) => {
          const x = 64 + (i % 5) * 128, y = 112 + Math.floor(i / 5) * 116;
          ctx.fillStyle = '#242947'; ctx.fillRect(x - 58, y - 98, 116, 108);
          blit(s, x, y - 4);
          ptxt(label, x, y + 7, '#ffeab8', 0.5, INK);
        });
      };
    },
    boss_vfx() {
      p.x = 600; G.mons = [];
      fx('brambleVine', 340, GROUND, 5, { r: 85 });
      fx('pylonShatter', 450, GROUND, 0.45);
      fx('orbDeflect', 560, GROUND - 45, 0.35, { face: 1 });
      fx('steamWall', 670, GROUND, 2, { w: 72, h: 210 });
      fx('emberCrater', 790, GROUND, 6, { r: 85 });
      fx('galePush', 620, GROUND, 0.65, { face: -1, span: 260 });
      for (let i = 0; i < 8; i++) advanceFrame(1 / 60);
    },
    set_wings() {
      const sets = Object.keys(SETS), lookFor = { warden: 9, tide: 10, kiln: 11, cold: 12, ash: 11, gale: 10, bellsmith: 13, venom: 17, terra: 18, sunwarden: 19 };
      draw = () => {
        ctx.fillStyle = '#16182c'; ctx.fillRect(0, 0, LW, LH);
        sets.forEach((id, i) => {
          const x = 66 + (i % 5) * 126, y = 148 + Math.floor(i / 5) * 168;
          ctx.fillStyle = '#222644'; ctx.fillRect(x - 58, y - 122, 116, 148);
          const dummy = newPlayer(cls); dummy.lvl = 50; dummy.face = 1; dummy.ground = true; dummy.x = 0; dummy.y = 0;
          for (const s of SLOTS) dummy.eq[s] = { s, t: 5, r: 3, set: id, look: s === 'armor' ? lookFor[id] : undefined };
          ctx.save(); ctx.translate(x, y - 12); ctx.scale(1.45, 1.45);
          setMantle(dummy);
          blit(hero(cls, 'idle', 0, 5, '', lookFor[id]), 0, 0);
          ctx.restore();
          ptxt(SETS[id].name, x, y + 14, SETS[id].color, 0.5, INK);
        });
      };
    },
    hunts_new() { p.lvl = 55; p.oldDoor = true; p.runs.vein = { clears: 2, best: 245, rank: 'S' }; p.runs.foundry = { clears: 1, best: 310, rank: 'A' }; hunts(); },
    boss_golem() { p.eq.weapon.el = 'earth'; loadMap('depths', MAPS.depths.arena + 240, GROUND); p.eq.armor = makeGear('craft_terra_armor', { r: 3, ilvl: 30 }); p.eq.weapon = makeGear('craft_terra_weapon', { r: 3, ilvl: 30 }); p.eq.hat = makeGear('craft_terra_hat', { r: 3, ilvl: 30 }); p.eq.charm = makeGear('craft_terra_charm', { r: 3, ilvl: 30 }); calcStats(p); for (let i = 0; i < 35; i++) advanceFrame(1 / 60); },
    boss_ram() { p.eq.weapon.el = 'earth'; loadMap('peak', MAPS.peak.arena + 260, GROUND); const r = G.mons.find(m => m.type === 'ram'); if (r) { r.seal.orbT = 0.25; r.seal.elecT = 0.25; } for (let i = 0; i < 35; i++) advanceFrame(1 / 60); },
    alpha_fight() { p.eq.weapon.el = 'holy'; loadMap('depths', MAPS.depths.arena + 240, GROUND); G.mons = []; p.eq.weapon = makeGear('craft_sun_weapon', { r: 3, ilvl: 30 }); p.eq.armor = makeGear('craft_holy_mantle', { r: 3, ilvl: 30 }); p.eq.hat = makeGear('craft_sun_hat', { r: 3, ilvl: 30 }); p.eq.charm = makeGear('craft_sun_charm', { r: 3, ilvl: 30 }); calcStats(p); const m = spawnMon('matriarch', MAPS.depths.arena + 560, MAPS.depths.arena + 560, GROUND); m.seal.vineT = 0.25; for (let i = 0; i < 35; i++) advanceFrame(1 / 60); },
    boss_phase3() { p.eq.weapon.el = 'poison'; loadMap('depths', MAPS.depths.arena + 350, 345); const g = G.mons.find(m => m.type === 'golem'); if (g) { g.hp = Math.round(g.d.hp * 0.30); g.phase = 2; g.campT = 1.45; } for (let i = 0; i < 35; i++) advanceFrame(1 / 60); },
    elem_mons() {
      const list = [
        ['Venompuff', mon('venompuff', 0)], ['Blightspore', mon('blightspore', 0)], ['Mire Beetle', mon('mirebeetle', 0)], ['Mire · exp', mon('mirebeetle', 0, 'exposed')],
        ['Terracrag', mon('terracrag', 0)], ['Shaleboar', mon('shaleboar', 0)], ['Shale · exp', mon('shaleboar', 0, 'exposed')],
        ['Solmoth', mon('solmoth', 0)], ['Dawn Wisp', mon('dawnwisp', 0)], ['Poison Shot', shotArt('poison', 0)], ['Holy Shot', shotArt('holy', 0)],
      ];
      draw = () => {
        ctx.fillStyle = '#16192e'; ctx.fillRect(0, 0, LW, LH);
        list.forEach(([label, s], i) => {
          const x = 80 + (i % 4) * 160, y = 104 + Math.floor(i / 4) * 114;
          ctx.fillStyle = '#232846'; ctx.fillRect(x - 72, y - 82, 144, 98);
          ctx.save(); ctx.translate(x, y - 8); ctx.scale(1.35, 1.35);
          blit(s, 0, 0); ctx.restore();
          ptxt(label, x, y + 10, '#ffeab8', 0.5, INK);
        });
      };
    },
    elem_fx() {
      p.x = 520; G.mons = []; G.cam = 180;
      p.eq.weapon = makeGear('craft_venom_weapon', { r: 2, ilvl: 25 });
      p.eq.armor = makeGear('craft_venom_armor', { r: 2, ilvl: 25 });
      p.eq.hat = makeGear('craft_venom_hat', { r: 2, ilvl: 25 });
      p.eq.charm = makeGear('craft_venom_charm', { r: 2, ilvl: 25 });
      calcStats(p);
      const m1 = spawnMon('mirebeetle', 640, 640, GROUND); m1.poisonStacks = 3; m1.poisonT = 3.5; m1.hp = Math.round(m1.d.hp * 0.65);
      const m2 = spawnMon('terracrag', 760, 760, GROUND); m2.holyMark = 3.5; m2.hp = Math.round(m2.d.hp * 0.72);
      const m3 = spawnMon('dawnwisp', 850, 850, 320); m3.poisonStacks = 2; m3.poisonT = 3; m3.hp = Math.round(m3.d.hp * 0.8);
      fx('poisonBurst', 640, GROUND - 26, 0.42, { radius: 105 });
      fx('earthTremor', 760, GROUND, 0.36, { radius: 92 });
      fx('holyBrand', 850, 310, 0.36);
      for (let i = 0; i < 6; i++) advanceFrame(1 / 60);
    },
    elem_armory() { p.eq.weapon.el = 'poison'; armory(); },
    infuse() { p.scrap = 400; p.coins = 50000; for (const el of ELEMENT_IDS) p.inv[ELEMENTS[el].mote] = 6; forge('infuse'); },
    aura(el, n = 30) { p.eq.weapon.el = el; for (let i = 0; i < +n; i++) advanceFrame(1 / 60); },
    elem_gear() {
      const ids = ['venom_fang', 'earth_maul', 'earth_plate', 'holy_blade', 'craft_venom_weapon', 'craft_venom_armor', 'craft_venom_hat', 'craft_venom_charm', 'craft_holy_mantle'];
      draw = () => {
        ctx.fillStyle = '#16192e'; ctx.fillRect(0, 0, LW, LH);
        ids.forEach((id, i) => {
          const d = GEAR_CATALOG[id], x = 112 + (i % 3) * 208, y = 78 + Math.floor(i / 3) * 86;
          ctx.fillStyle = '#242947'; ctx.fillRect(x - 94, y - 34, 188, 72);
          ctx.save(); ctx.translate(x - 62, y); ctx.scale(1.6, 1.6);
          blit(gearArt(d.s, 3, id), 0, 0); ctx.restore();
          ptxt(d.name, x + 16, y - 6, d.pal[0], 0.5, INK);
          ptxt(d.set ? 'Set: Venomweave' : d.passive ? GEAR_PASSIVES[d.passive].name : d.src, x + 16, y + 12, '#d8e4ff', 0.5, INK);
        });
        [17, 18, 19].forEach((look, i) => {
          const x = 160 + i * 160, y = 338;
          ctx.save(); ctx.translate(x, y); ctx.scale(1.4, 1.4);
          blit(hero('knight', 'idle', 0, 3, '', look), 0, 0); ctx.restore();
          ptxt(['Venomweave', 'Terraplate', 'Sunwarden'][i], x, y + 14, ['#7ef248', '#d99246', '#ffe87a'][i], 0.5, INK);
        });
      };
    },
    twins_poses() { sheet(['', 'tele', 'open', 'down', 'rise'].flatMap(ps => [mon('scald', 1, ps), mon('quench', 1, ps)]), 5, 118, 124, 114, 1); },
    twins_ward() { p.oldDoor = true; p.runs.vein = { clears: 1, best: 300, rank: 'A' }; startRun('foundry'); G.hunt.room = 4; loadMap('forge5', 600, GROUND, null, G.hunt); for (let i = 0; i < 150; i++) { p.hp = p.maxHp; advanceFrame(1 / 60); } },
    twins_open() { F.twins_ward(); const s = G.mons.find(m => m.type === 'scald'), q = G.mons.find(m => m.type === 'quench'); if (s && q) { for (let i = 0; i < 400 && !s.seal.casting && !q.seal.casting; i++) { p.hp = p.maxHp; advanceFrame(1 / 60); } const c = s.seal.casting ? s : q; p.x = c.x + (c === s ? 45 : -45); G.heavy = true; hitMon(c, 1); G.heavy = false; for (let i = 0; i < 10; i++) advanceFrame(1 / 60); } },
    twins_haz() { F.twins_ward(); const s = G.mons.find(m => m.type === 'scald'), q = G.mons.find(m => m.type === 'quench'); if (s && q) { p.x = 750; G.cam = 270; G.haz.push({ k: 'wave', art: 'firewalk', x: 540, y: GROUND, vx: 220, w: 46, h: 30, dmg: 20, t: 3, t0: 3 }); G.haz.push({ k: 'shot', twin: 'scald', x: 630, y: GROUND - 42, vx: 200, vy: 0, dmg: 10, life: 2 }); G.haz.push({ k: 'shot', twin: 'quench', x: 960, y: GROUND - 42, vx: -200, vy: 0, dmg: 10, life: 2 }); shard(q, 830); G.haz.at(-1).t = 0.25; shard(q, 930); G.haz.at(-1).t = -0.05; zone(1.3, 20, 'glaze', hero => hero.y > GROUND - 8, { foundry: true }); G.haz.at(-1).t = 0.32; } },
    twins_glaze() { F.twins_ward(); p.x = 580; p.y = 345; G.cam = 270; zone(1.3, 20, 'glaze', hero => hero.y > GROUND - 8, { foundry: true }); G.haz.at(-1).t = -0.04; },
    twins_down() { F.twins_ward(); const s = G.mons.find(m => m.type === 'scald'); if (s) { s.seal.phase = 'down'; s.seal.downT = 7.4; s.hp = 1; p.x = 640; for (let i = 0; i < 6; i++) advanceFrame(1 / 60); } },
    twins_rise() { F.twins_ward(); const s = G.mons.find(m => m.type === 'scald'); if (s) { s.seal.phase = 'down'; s.seal.downT = 0.5; s.hp = 1; p.x = 640; for (let i = 0; i < 6; i++) advanceFrame(1 / 60); } },
    twins_fall() { F.twins_ward(); const s = G.mons.find(m => m.type === 'scald'), q = G.mons.find(m => m.type === 'quench'); if (s && q) { p.x = 750; G.cam = 270; s.seal.phase = 'open'; q.seal.phase = 'down'; q.seal.downT = 5; s.hp = 1; hitMon(s, 999); for (let i = 0; i < 16; i++) advanceFrame(1 / 60); } },
    fdoor_open() { p.runs.vein = { clears: 1, best: 300, rank: 'A' }; p.lvl = 35; loadMap('thicket', 1430, GROUND); G.mons = []; for (let i = 0; i < 10; i++) advanceFrame(1 / 60); },
    forge_sets() { p.scrap = 1200; p.crystals = 4; p.coins = 30000; for (const s of ['weapon', 'armor', 'hat']) p.eq[s] = { s, t: 5, r: 2, set: 'kiln', stars: 2 }; p.eq.charm = { s: 'charm', t: 5, r: 3, set: 'cold', stars: 2 }; p.bag.push({ s: 'charm', t: 5, r: 2, set: 'kiln', stars: 1 }, { s: 'hat', t: 5, r: 2, set: 'cold', stars: 1 }); calcStats(p); bag(); },
    set_fx() { p.x = 560; for (const s of SLOTS) p.eq[s] = { s, t: 5, r: 3, set: 'kiln', stars: 2 }; calcStats(p); fx('backdraft', 470, GROUND - 24, 0.38, { radius: SET_FX.flare }); fx('coldsnap', 660, GROUND - 24, 0.38); G.drops.push({ k: 'gear', x: 560, y: GROUND, vx: 0, vy: 0, fy: GROUND, t: 30, it: { s: 'weapon', t: 5, r: 3, set: 'kiln', stars: 2 } }, { k: 'gear', x: 610, y: GROUND, vx: 0, vy: 0, fy: GROUND, t: 30, it: { s: 'hat', t: 5, r: 3, set: 'cold', stars: 2 } }); for (let i = 0; i < 8; i++) advanceFrame(1 / 60); },
    mons() { sheet(Object.keys(MON).filter(t => !MON[t].boss && !MON[t].cast).flatMap(t => [mon(t, 0), mon(t, 2)])); },
    ripple() { fx('ripple',0,0,1,{ tone:'gold' }); for(let i=0;i<23;i++) advanceFrame(1/60); },
    materials() { sheet(['nectar','chimebit','rimefang'].map(itemArt), 3, 35, 40, 36, 6); },
    thirds() {
      const paths = ['', ...Object.keys(PATHS).filter(id => PATHS[id].cls===cls)];
      sheet(paths.flatMap(path => Array.from({length:6},(_,i)=>hero(cls,'third',i,4,path,4))),6,104,100,92,1);
    },
    hues() { sheet(Object.keys(MON).filter(t => MON[t].hue).flatMap(t => [mon(MON[t].art, 0), mon(t, 0), mon(t, 2)]), 6, 104, 88, 86, 1); },
    talk(skip = 0) { const n = (G.map.npcs || []).filter(shown).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (n) (n.id === 'market' ? market : n.id === 'shop' ? shop : n.id === 'elder' ? talk : () => talkTo(n))(); for (let i = 1; i <= skip && SPEECH; i++) speak(SPEECH, Math.min(i, SPEECH.lines.length - 1)); },
    talk2() { F.talk(1); }, talk3() { F.talk(2); },
  };
  if (fn.startsWith('stars:')) {
    const [, count, menu] = fn.split(':');
    for (const [i,s] of SLOTS.entries()) p.eq[s]={ s, t:5, r:3, stars:menu?i+1:+count };
    if (menu) bag();
  }
  if (fn.startsWith('cue:')) { // Advance from the first input to a second event, then capture its response.
    const [, action, extra] = fn.split(':');
    if (action === 'leap') pressed.ArrowUp = true;
    if (action === 'break') keys.ArrowRight = true;
    if (action === 'release') keys.KeyZ = false;
    if (action === 'fall') { p.x = G.map.pits[0][0] + 65; p.y = GROUND - 1; p.ground = false; p.vy = 340; }
    if (['deflect','block','hurt'].includes(action)) hurtPlayer(50, -p.face);
    for (let i=0; i<+extra; i++) advanceFrame(1/60);
  }
  if (fn.startsWith('cast:')) {
    const [, key, count, el] = fn.split(':'); // cast:N:20:poison puts an element on the weapon first
    if (el) p.eq.weapon.el = el;
    if (key === 'V') learn(CLASSES[p.cls].skills.find(sk => sk.key === 'V').id);
    pressed[KEYS[key]] = true;
    for (let i=0; i<+count; i++) advanceFrame(1/60);
  }
  if (fn.startsWith('motion:')) {
    const [, count, key = 'KeyX'] = fn.split(':');
    for (let i=0; i<+count; i++) {
      if (i < 2) pressed.ArrowRight = true; // two taps dash
      if (i===6) pressed[key] = true;
      advanceFrame(1/60);
    }
  }
  if (fn.startsWith('until:')) { // until:<phase>:<extra frames>:<boss health 0..1> runs a rite to one of its phases
    const [, phase, extra = 0, hp = 1] = fn.split(':'), m = G.mons.find(m => m.seal);
    if (m && !inArena()) settle(p, G.map.arena + Number(x), p.y);
    if (m) { m.hp = Math.floor(m.d.hp * +hp); for (let i = 0; i < 1800 && m.seal.phase !== phase; i++) { p.hp = p.maxHp; advanceFrame(1 / 60); } for (let i = 0; i < +extra; i++) advanceFrame(1 / 60); }
  }
  if (fn.startsWith('quest:')) F.quest(...fn.split(':').slice(1));
  if (fn.startsWith('rite:')) F.rite(...fn.split(':').slice(1));
  if (fn.startsWith('run:')) { // run:<room>:<frames>[:world|party|door] starts the dungeon whose room this map is, at that room. world opens the map menu there. party: with companions. door: the menu of the door.
    const [, room, extra, menu] = fn.split(':'), id = MAPS[map].room, spec = DUNGEONS[id];
    p.oldDoor = true; startRun(id, menu === 'party'); G.hunt.room = +room; loadMap(spec.rooms[+room], +x, y ? +y : GROUND, null, G.hunt);
    for (let i = 0; i < +extra; i++) advanceFrame(1 / 60);
    if (menu === 'door') runDoor(id);
    if (menu==='clear') {
      const boss=G.mons.find(m=>m.d.boss);
      boss.seal.phase='open'; boss.hp=1; hitMon(boss,1);
      for(let i=0; i<60; i++) advanceFrame(1/60);
    } else if (menu === 'world') world();
  }
  if (fn.startsWith('aura:')) F.aura(...fn.split(':').slice(1)); // aura:<element>:<frames>
  if (fn.startsWith('album:')) { for (const id in CARDS) p.defeats[id] = cardGoal(id); album(fn.slice(6)); } // album:<slot> shows that tab with every card earned
  else if (F[fn]) F[fn](); else if (SCREENS[fn]) SCREENS[fn]();
  G.paused = true; draw();
  const bounds = document.getElementById('wrap').getBoundingClientRect();
  if (bounds.top < -0.1 || bounds.left < -0.1 || bounds.right > innerWidth + 0.1 || bounds.bottom > innerHeight + 0.1) throw Error('Clipped game viewport');
})();
</script>'''
open(out + '/scene.html', 'w').write(h.replace('</body>', inject + '</body>'))
PY
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --enable-logging=stderr --hide-scrollbars --user-data-dir="$O/profile" --window-size="${SIZE:-1280,754}" --force-device-scale-factor="${DPR:-1}" --virtual-time-budget=1500 --screenshot="$O/$1.png" "file://$O/scene.html#$2" 2>"$O/shot.log" || exit 1
if grep -E "Uncaught|SyntaxError" "$O/shot.log"; then exit 1; fi
echo "$O/$1.png"
