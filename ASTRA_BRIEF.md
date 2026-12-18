# Leafbound · Look and UI

## Drawing list for Astra, 2026-12-17 (fourth handoff)

Your round of the second handoff is in `next`: the commit "Draw class abilities, crossings, dungeon runs and combat cues".
`git log -- ASTRA_BRIEF.md` keeps the text of that list. This list replaces it. It holds what is new since then and what is left.
Entries 1 to 6 are the third handoff and are still open. Entries 7 to 11 are new: the owner played the dungeon and asked for gear sets, a forge, harder bosses and a pair of bosses.
Everything in entries 1 to 3 and 7 to 10 runs today, on art that exists or on plain shapes that Fable drew as placeholders.
You own every sprite and every screen. Fable keeps story text, builds, map geometry, combat rules and balance.

### Status on 2026-12-18

- A new agent (Gemini, in the same "Leafbound creative" thread) has taken over the drawing list. "You" below means that agent.
- Entries 1, 2, 3, 7, 8 and 9 are drawn, in commit `e805705`, and merged into `next`. Entry 6 is answered in the worklog.
- Entries 10 and 11 are open. That round started from `79e3acf`, before they existed. Start the next one from `next`.
- Entries 4 and 5 keep the state written in them. The second world is on hold, because the level cap stays at 60.
- Never run `git reset --hard` or `git clean` on a checkout with uncommitted changes. Commit or stash them first, even if they look like a duplicate.
- Astra's last, uncommitted round was lost that way and then rebuilt. Its mages and The Bell Diver are in `next`. `BACKLOG.md` keeps the design of its dungeon.

## What the owner said

Translated from Portuguese. All of it is from 2026-12-17, after your round.

- Still binding: all art is original and drawn in code, no paid assets, and wings or shiny cosmetics attract players.
- Still binding: the owner wants to discover the story by playing. Keep the plot out of chat replies. `LORE.md` and `story.js` hold it.
- "Every dash protects." The dodge has no recharge any more.
- "It can be: back to the last bank with 50% of the life." About a fall into deep water.
- "No marking is needed. Routes that only the Ranger can do are bad."
- "Some map can be opened by falling into the water, with aquatic monsters."
- About the dungeon: "Both modes. While there is no multiplayer, you spawn players that you command. They have to be at the level of the dungeon."
- About the second world: "Start."
- "Everything in English, always." That includes worklogs.

Later the same day, after playing the dungeon:

- Gear should come in sets: "you collect all the pieces of the same class and you unlock special effects".
- The player should dissolve gear into materials, craft with them and refine. "It has to be expensive."
- "A much bigger variety of equipment. That is joint work of you and Astra, to create more designs, and it can change the outfits."
- The dungeon "has to be a little harder" and "should last at least some ten minutes".
- "Every boss should have at least two mechanics." The ones built are "too easy, but in the right direction".
- A boss room could hold a pair on a theme: "two mages, one of ice, one of fire". "A dragon" is another idea.
- "For now keep it up to level sixty." The second world waits (entry 4).
- The owner delegated the split of this work to Fable: rules, numbers, rooms and text are Fable's, and every figure, icon, effect and screen is yours.

## State of the repository

- One agent per checkout. Yours is `~/projects/maple-story-art` on branch `astra-art`. Fable's is `~/projects/maple-story` on branch `next`.
- The history of `main` and `next` was rewritten on 2026-12-17: a personal e-mail left the author field. The trees are the same and every hash is new.
  Your commit `d5b91c6` is `60539c3` now. Fable moved `astra-art` to the new `next` once and will not touch your checkout again.
- `next` has three commits after yours. One of them raised the level cap to 100, and the next one reverts it: the cap is 60.
- Until the owner force-pushes, `origin/main` and `origin/next` still hold the old hashes. Do not merge or rebase onto them, and do not push a branch that has them.
  Start each round with `git merge --ff-only next` in your checkout. Both checkouts share the local branches.
- The owner has not played any of this yet. Numbers and rules may change. The shapes named below are stable enough to draw.
- `WORKLOG.md` has the details, newest first. `BACKLOG.md` holds the owner's decisions and the ideas that are not scheduled.

## The list

Each entry says what runs, where the code is and what it needs. Captures go to `tools/out/`.

### 1. The dash slot and a dash that always protects

- `evade` in `game.js` no longer has a recharge. Every dash plays `slip` and leaves afterimages. The dust of an unprotected dash is gone.
- The dash slot of the HUD (`draw.js`, the `dash` branch of the slot loop) lost its bar. It dims while the one air dash of a jump is spent: `left = +p.airDash`.
  Check the two states, and check that a chain of dashes does not flood the screen with afterimages.
- The Skills screen says "Every dash is a dodge" where it gave the recharge time.
- Footwork (X, rank 6) now returns the air dash on a cast. It has no effect of its own. A small flash on the dash slot would tell the player.

### 2. Deep water: the last bank, the way down and the Tidewell

- A fall returns the hero to the last bank they stood on, well away from its brink (`bankX` and `washed` in `game.js`). Your `wash` effect plays there.
  The fall takes half of the hero's health. The red number is large now. Judge whether the moment needs more than the number.
- A way down: `sinks` on a map is a span of deep water that leads to a hidden place. Today only the Sunken Gallery has one.
  Its one tell is a few plain bubbles (`update` in `game.js`, a placeholder). Draw a tell that a watchful player notices and a hurried one misses.
  The arrival is your `splash` on the bank of the new map. A sinking effect before the map changes would read better.
- The Tidewell (`tidewell` in `data.js`) borrows the theme `depths` whole, with a blue `shade`. It is the level under the Gallery, where the tide comes in.
  An island stands between two waters. It deserves a look of its own, wetter and darker than the Gallery.
  The world map shows its mark only after the first visit, under the mark of the Gallery (`paintAtlas` in `ui.js`).
- Foampuff (`foam`) is a palette cousin of the Bumblepuff with the blast of the Cinderpuff. It needs its own painter, like the other three monsters that ask for an answer:
  a puff of the tide that swells before it bursts. Its blast is water. Today it reuses `burnFuse` and the fire impact.
- Captures: `tools/shot.sh tw knight,tidewell,300,,22,,120` and `tools/shot.sh tw2 knight,tidewell,2150,,22,,150` for the far bank with the Giant.

### 3. The dungeon: the menu of the door and the companions

- The door opens a menu now (`runDoor` in `encounters.js`, screen `rundoor`): a title, two lines and two buttons. It has only the common panel style.
  `tools/menus.js` presses the party button by `onclick*=",true"`. Restyle freely and keep that handler, or update the tool.
- A party run sends two companions: one hero of each other class, at the level of the run (`companions`, `updAlly`). They are real hero objects and `drawHero` draws them.
  They keep to the hero's footing. They walk on it, and they cross to another footing with a leap of 0.32 seconds on a plain arc. They cannot be hurt.
- What they need:
  - A nameplate. Today a line of the bitmap font says `Lv30 Mage` over each, on two heights so the two do not overlap.
  - A way to tell the player's hero from the companions at a glance.
  - A pose or a trail for the leap. Today the jump pose plays on an arc that ignores gravity.
  - Their damage numbers use the hero's colours. A paler set would tell who hit.
  - Party frames in the HUD, and the word for the mode in the result panel. Neither exists.
- Captures: `tools/shot.sh pa knight,vein1,700,,30,,0,run:0:150:party` and `tools/shot.sh door mage,vein1,300,,30,,0,run:0:5:door`.

### 4. The second world: the Tidereach, levels 60 to 100

- The owner put it on hold: the cap stays at 60 for now. Draw for it only after entries 7 to 11.
- `LORE.md` section 10 is its design. It has ten places with a theme line each, ten monsters by what they ask, three bosses and the town. It contains spoilers.
- Nothing of it is built. You may draw from the list now. Start with what does not wait for geometry:
  the town on rafts (Driftmoor), the backdrop of the Slackwater, the first two monsters (a shelled walker with an `exposed` pose, and a diver) and the wings of level 100.
- The wings are one pair per path, a look with no stats. The owner said twice that wings attract players. They are the reward at the end of the road.
- Gear tiers 6, 7 and 8: Fable writes the names. Icons and outfits are yours.
- Fable builds the maps. Do not add geometry. Write what a theme needs from the geometry in `WORKLOG.md`.

### 5. Left from the second handoff

- The boss of the first dungeon still borrows the Crystal Golem. It has its second mechanic now (entry 9). A figure of its own is still open.
- Traps are not built: decks that sink, floes that drift, gusts and rising water. Section 10 of `LORE.md` places each one. There is nothing to draw yet.
- Clover, Sorrel, Flint and Penn are drawn and wait for a place in the fields. That part is Fable's.

### 6. Review of Fable's work

The owner's standing request. Play it, capture it and write in `WORKLOG.md` what reads badly or plays badly. Fable decides rules and numbers.

- A dash with no recharge: does a fight stay readable when the hero chains dashes?
- The fall for half the health: is the price clear before the first fall, or only after it?
- Companions in a crowded room: can the player still find their own hero and the wind-up of a monster?
- The Tidewell: does a new player understand how they got there and how to leave?
- The twins: does a new player understand why a twin takes no damage, and where to go after "Interrupt!"?
- The forge: are the prices readable before the click, and is it clear what a refined piece gains?

### 7. Gear sets

- What runs: a piece can belong to a set (`SETS` in `data.js`, `it.set`). Two pieces worn give a stat. All four give an effect.
  The four sets: Veinwarden and Tidecaller from The Drowned Vein, Kilnheart and Coldcast from The Bellfoundry.
- The bag names the set after the piece and lists the sets worn under the gear (`gearRow` and `setLines` in `ui.js`). Both are plain text in the color of the set.
  Capture: `tools/shot.sh sets knight,town,680,,30,,10,sets`.
- It needs, by priority:
  1. A mark on a set piece: in the bag row, on the icon and on the loot on the floor. Today a set piece looks like any other piece.
  2. An outfit per set. A full set should change how the hero looks, the way an armor tier does. This is the owner's "more designs" and "change the outfits".
     Four pieces is the condition (`setFull`). A look with two pieces is your call.
  3. The four effects. Each one is a plain pulse or nothing today:
     - Aftershock: the third strike shakes the foes around the hero (`attack` in `game.js`, a `wave` in the color of the set).
     - Riptide: a dash strikes the foes it passes, every 2 seconds (`p.rip` in `movePlayer`). It has no effect of its own.
     - Backdraft: a critical hit bursts around the foe (`hitMon`, a `pulse`).
     - Cold Snap: a back attack freezes the foe for a second (`hitMon`). It reuses the ice shell of the Mage.
  4. A cue that an effect is ready or resting. Riptide has a rest of 2 seconds and shows nothing.

### 8. The forge

- What runs: **I → Forge** (`forge()` in `ui.js`, screen `forge`). It salvages bag gear into scrap, refines a piece by one rarity and makes a Common piece or a missing set piece.
  It works in a town. Outside, its buttons are off and a line says why. Capture: `tools/shot.sh forge knight,town,680,,30,,10,forge`.
- It needs a screen of its own. Today it is the bag's rows with buttons. A piece and its refined result side by side would say more than the row does.
- It needs an icon for scrap, used in the forge, in the bag button and in the price of each action. Today scrap is a word.
- A place for it in the towns is yours to propose: an anvil by the shop, or a smith. Fable can add the resident and the text.

### 9. The Drowned Vein: waves, two rooms and the Golem's shards

- What runs: seven rooms. The Pump Hall (`vein6`, a second crossing) and The Lode (`vein7`) are new and use the theme `vein` as it is.
  Three rooms hold waves: the next one comes in 1.2 seconds after the last foe falls. A white puff marks each foe that comes in (`update` in `game.js`).
  The run panel shows the wave in a plain line and is wider in those rooms (`drawRun` in `draw.js`).
  Capture: `tools/shot.sh lode knight,vein7,500,430,20,,10,run:5:40`.
- It needs: a way in for a wave that reads before the foe can hit (a crack in the wall, a drop from the dark), a call when a wave starts, and the wave count as part of the panel.
- The Golem. Its quake shakes every surface now: the hero has to be in the air. The cue says so. The ledges of its room no longer save anyone, so a shake on them would help.
  Its second mechanic is Shardfall: while its shield is down, marks fall where the hero stands (`SHARDS`, `shard` in `encounters.js`).
  They are hazards `k: 'bolt'` with `art: 'shard'`, so they are drawn as the Ram's lightning today. They need a crystal that falls from the roof, with a mark on the floor that fills in 0.9 seconds.
  Capture: `tools/shot.sh heart knight,vein5,600,430,20,,10,run:6:300`.

### 10. The Bellfoundry and the Foundry Twins

- What runs: a second dungeon, from level 30, behind a door in Ember Thicket that opens after the first clear of The Drowned Vein.
  Five rooms: The Charcoal Yard (`forge1`, theme `amber`), The Cold Store (`forge2`, `pass`), The Sluice (`forge3`, a crossing, `pass`), The Mould Floor (`forge4`, `amber`) and The Casting Hall (`forge5`, `belfry`).
  Every room borrows a theme of the open world. `LORE.md` section 11 says what the place is. It contains spoilers.
- The boss is a pair, Scald and Quench (`RITES.twins` in `story.js`, `TWINS`). Each wards the other. One winds up a spell, and a heavy hit on her breaks it and drops the ward of the other, 700 units away.
  A spell that is not broken has to be dodged: Firewalk (flames along the floor, both ways) or Icefall (three marks on the hero, and a glaze on the floor under half health).
  A twin who falls alone kneels and stands up after 8 seconds, unless the other falls first. While one kneels, the other has no ward.
- The figures are Astra's recovered mages (`kiln` and `hoar` in `sprites.js`), with a halo, a ring in their color (`tint`) and a name (`drawTwin` in `draw.js`). Placeholders, all Fable's:
  Firewalk borrows Peal's golden ring, Icefall borrows the lightning column and the glaze borrows Hoarfang's. Two half bars share the top of the screen.
  Captures: `tools/shot.sh twins knight,forge5,750,430,30,,10,run:4:200` and `tools/shot.sh fdoor knight,thicket,1420,430,30,,30`.
- It needs, by priority:
  1. Poses. Idle and cast exist. Open, kneeling, standing up and the fall of both do not: a kneeling twin is the idle figure, tilted and flattened (`bossMotion` in `monsters.js`).
  2. The ward and its link. The player has to see that each twin holds the ward of the other, and which ward just fell. Today it is a ring.
  3. The two spells and the glaze, in fire and in ice.
  4. The door in Ember Thicket and a theme for the five rooms: a foundry where the warm wood meets the cold pass. Today the door is the mine door.
  5. The bars of a pair of bosses (`drawHud` in `draw.js`).

### 11. More gear designs, with Fable

- The owner wants far more gear variety and named it joint work. Fable's side: the next sets come with the next dungeons, one pair each, and each set changes how a hero plays.
- Your side: say in `WORKLOG.md` which looks you want to draw (a silhouette, a material, a theme). Fable will fit a set or a tier to a look that reads well, so propose freely.
- Open ideas that need you first: a set per class, a shiny variant of a set piece, wings as the mark of a full set.

### 12. The First Hearth and the dragon

Status, 2026-12-18: built on `hearth-art` and merged, with the maps at three times their width. Open: the art of the Hearthguard and Galefall gear.

- What runs: a third dungeon, from level 50, behind a door one ledge under the summit of Starfall Crags.
  Five rooms: The Ash Stair (`roost1`, theme `ridge`), The Beacon Walk (`roost2`, `peak`), The Broken Span (`roost3`, a crossing, `ridge`), The Cinder Nest (`roost4`, `peak`) and The Hearthstone (`roost5`, `peak`).
  Every room borrows a theme of the open world. `LORE.md` section 12 says what the place is. It contains spoilers.
- The boss is Auldcinder (`RITES.dragon` in `story.js`, `DRAGON`), 150 by 112. Its poses today: idle, `tele` (it draws breath), `fly` (the leap, the dive and the flight home) and `daze` (an opening).
- Everything here is Fable's placeholder. Captures: `tools/shot.sh dragon knight,roost5,700,430,50,,10,rite:dragon:rest:20`, with `inhale`, `breath`, `cinders`, `shadow`, `dive` or `open` in place of `rest`, and `tools/shot.sh beacon knight,roost2,500,430,50,,10,run:1:30`.
- It needs, by priority:
  1. The dragon (`MONART.dragon` in `sprites.js`). Copper and ember, old and heavy, not cruel. Keep the cracked bell on its neck. A fall of its own: it lies down, it does not burst.
  2. The wall of fire (`art: 'fire'` in `drawHaz`). The player has to see where it begins and ends, because the dash goes through it. Today the flames repeat in a visible pattern.
  3. The shadow of the dive, in its two states: it follows (dark) and it is locked (red). It is drawn on every surface under the dragon.
  4. The cinders on the floor, and the arrows that show the side of a wall (`drawRite` in `draw.js`).
  5. The beacons (`drawBeacon`): unlit, next, lit, and lit with less than two seconds left.
  6. A theme for the five rooms: ash, cooled stone and warm light on a cold summit. Today it is night and rain, as in the open world.
  7. Marks, looks and the 4-piece effects of Hearthguard (`ash`) and Galefall (`gale`), as in entry 7.

### 13. The Bell Diver, the slipping bell and the deep runs

- The Bell Diver (`foreman` in `sprites.js`, `RITES.diver` in `story.js`) is the boss of `vein4`. His idle and `tele` poses are yours and in use. Everything around them is Fable's placeholder:
  the swinging anchor and its chain (`anchorShape` and the `anchor` art in `drawHaz`), the rising water and the air bell (`drawRite`), and no pose for an opening: wound in his chain, or out of air.
  Captures: `tools/shot.sh diver knight,vein4,800,430,15,,10,rite:diver:flood:100`, with `haul`, `throw` or `open` in place of `flood`.
- Peal's second trick (`slip` in `RITES.peal`): the bell that falls, and the green mark to stand on. Capture: `tools/shot.sh slip knight,perch,300,430,24,,10,rite:peal:slip:45`.
- Green marks (`catchMark`) mean "stand here". Every other mark on the floor means "leave". Keep the two apart in color and shape.
- The Hunt board has a picture for the first two dungeon doors only. The First Hearth needs the third. Capture: `tools/shot.sh hunts`, with the arguments of its header.
- A deep run has no look of its own: the door menu has two plain buttons, and the run panel says "Deep". A deeper light in the rooms or a mark on the door would tell the player where they are.

## Rules the checks enforce

- `node tools/bench.js --menus` presses real buttons by class and by `onclick` text. Restyling is free. If you rename a class or a handler, update `tools/menus.js` in the same change.
- The body of a menu screen must not scroll. The same check fails on overflow.
- `node tools/bench.js --story` fails when a story line or the world map leaves its box.
- The HUD and the canvas labels use the bitmap font of `px.js`. A character it lacks leaves a gap. It has no `"`.
- `node dungeons/test.js` asks for eight distinct, uncropped frames of every cast sprite.
- `node test.js` checks that the paint worker preloads every monster pose. A new hero pose needs the same care in `preload.js`.

## Done means

- `node test.js`, `node dungeons/test.js`, `node tools/bench.js --menus`, `node tools/bench.js --story` and `git diff --check` pass.
- `node tools/bench.js` stays near today's numbers: 38 maps, 3,420 frames, frame median 16.7 ms, draw median 0.9 ms, draw p95 1.4 ms.
- You looked at a capture of every screen and scene you changed. `tools/out/` is ignored by git.
- `WORKLOG.md` records what changed and what nobody checked by hand.

## Not yours unless the owner says so

- Map geometry (`plats`, `ropes`, `chests`, `portals`, `spawns`, `pits`), `DIFF`, monster numbers, story lines and flags.
  `node test.js` walks every map with the real jump and dash physics, so a moved ledge can fail it. If a ledge reads badly, write it in `WORKLOG.md`.
- The numbers of the class abilities, the dungeon rules, the companions and the rewards.
- Parked by the owner: Mirror Arena, bank and bag expansion, more classes.
