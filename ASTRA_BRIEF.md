# Leafbound · Look and UI

## Handoff to Astra, 2026-12-17

The owner calls the look the main appeal of this game. They named two shortfalls: the menus, and the starting town with its two residents.
Raise both to the level of Bellhaven and the story cast. Then give the tall map a look of its own.
You own every sprite and every screen. Fable keeps story text, builds, map geometry and balance.

## What the owner said

Translated from Portuguese. The order is the order in which it was said.

- 2026-12-16, about the local story build: "I felt we regressed in the starting town. It looked better before. You are going back to the old drawings. That must not happen."
- Then, more precisely: "Elder Mira and the shop are very different from Neri." "Bellhaven is much more polished."
- Same day: "This is a task for Astra." Fable had started a redraw of both residents and stopped. None of it is in the code.
- 2026-12-17, about the pushed build: "What is missing is more talent in the UI." Movement feels fluid and nothing regressed. "The characters are getting more interesting."
- 2026-12-17, about maps: height has to be functional. "Treasure has to be hard to reach. Portals have to stand up there."
- Still binding from earlier rounds: all art is original and drawn in code, no paid assets, and wings or shiny cosmetics attract players.
- The owner wants to discover the story by playing. Keep the plot out of chat replies. `LORE.md` and `story.js` hold it.

## State of the repository

- `main` at `c2a8ff1` is pushed. It added the story: 12 maps in four places, 9 monsters, 4 rite bosses and residents who speak through a portrait box. It also added back attacks and round damage numbers in a system font.
- This checkout holds uncommitted work on top of it: 13 changed files and this brief. Field monsters hit 1, 2 or 3 times as hard by difficulty. A tonic waits 6 seconds. From a town the hero travels to any place already entered. Maps can be tall (`top`) and level-synced (`wild`). Dusk Watch is the first such map.
- Treat that work as the baseline. If it is still uncommitted when you start, ask the owner for a commit first. Your art then lands in its own commit.
- The owner has not judged Dusk Watch or the new difficulty yet. Both may still change.
- `WORKLOG.md` has the details, newest first. `README.md` sections Code, Checks and Art describe the files and the paint pipeline.

## The list

The order is Fable's reading of the owner's words. The owner may change it.

### 1. Menus and HUD

The owner gave no detail beyond "more talent". Restyle one screen first and show it before the rest. The owner approved the hero art the same way: one hero and one monster first.

- Menus are DOM: `show`, `pixelize` and `paint` in `ui.js`, one function per screen, styles in `index.html`. Every size is a multiple of `--u`, one art pixel. The HUD and the minimap are canvas: `drawHud` in `draw.js`. The key help under the canvas is plain HTML in the browser's font.
- See a screen: `tools/shot.sh <name> knight,town,600,,30,,30,<fn>`. `fn` is one of `slots` (title), `newhero`, `bag`, `skills`, `forks` (skill tree), `tree` (talents), `stats` (attributes), `armory`, `hunts`, `shop`, `world`, `places`.
- The others: `tools/shot.sh market knight,bell,336,,40,,30,market`, `tools/shot.sh cards knight,town,700,,50,,5,album:charm`, `tools/shot.sh paths mage,bell,850,,40,,45,paths,archmage,3,fire`, `tools/shot.sh neri knight,bell,735,,20,,30,talk` (speech box).
- New since your last pass, all of it plain. Menus: the speech box with a portrait (`speak`), the travel list (`places`) and a world map that takes clicks. HUD: the tonic wait on slots 1 and 2, the tall minimap and the `▼ Look below` hint.
- World map, every place shown: `tools/shot.sh world knight,town,600,,50,,30,world,,,,,seenall+seenGrove+seenBelfry+seenRise+seenPass`. The Dusk Watch label crowds Stormridge and Glowcave. A grey label marks a place never entered.
- Travel list: `tools/shot.sh travel knight,town,600,,30,,30,places,,,,,seenall`. It is 22 plain buttons in rows.

Rules the checks enforce:

- `node tools/bench.js --menus` presses real buttons by class and by `onclick` text. Restyling is free. If you rename a class or a handler, update `tools/menus.js` in the same change.
- The body of these screens must not scroll: skills, paths, skill tree, talents, attributes, album, armory, market, world, places, hunts.
- `node tools/bench.js --story` fails when a story line or the world map leaves its box.
- Keyboard play stays: arrows move, Enter presses, the first `.go` button takes the focus, and the focus stays after an action.
- The bitmap font has 81 glyphs: `A-Z a-z 0-9 ! ? . , : + - / ' ( ) % × ↑ ◆ ★ · ▲ ▼`. Any other character leaves a gap. There is no `↓`, `"` or `;`.
- The world map is a 480x210 canvas. `paintAtlas` holds every position and returns the click targets: the label's width, from 36 above the point to 16 below. `world()` hit-tests them.

### 2. Elder Mira and the shopkeeper

They are the first two faces of the game and they stand in both towns. In Bellhaven they stand beside Neri and Wick.

- Old painter: `folk(kind, frame)` in `sprites.js`, two frames each. Cast painters: `dungeons/art.js`, read through `bellroot.frame(id, frame, pose)`, eight frames each.
- Users of `folk`: `drawNpc` in `draw.js`, the warm-up list in `preload.js`, and `paint` in `ui.js` for `data-pic="folk:elder"` (Elder Mira's menu and `VOICE.mira`).
- `node dungeons/test.js` asks for eight distinct, uncropped frames of every cast sprite.
- See all four in one frame: `tools/shot.sh bell knight,bell,850,,20,,60`. Elder Mira's portrait: `tools/shot.sh mira knight,town,1130,,20,,30,talk`.

### 3. Hearthvale

- `drawTown` against `drawBellhaven` in `draw.js`. Sprites: `houseArt`, `stallArt`, `lampArt`, `fenceArt`, `signArt` and `bellTowerArt` in `scene.js`. Palette: `town` and `bell` in `THEMES` (`data.js`).
- Bellhaven has a centrepiece, strings of lanterns and a dusk palette. Hearthvale has three houses with smoke, two lamps, a fence and a sign. Both towns use the same stall.
- See: `tools/shot.sh town knight,town,950,,20,,60` beside the Bellhaven capture above.

### 4. Dusk Watch and tall maps

Dusk Watch (`watch` in `data.js`) is 1500 world units wide. Its view climbs 1000 units above the first screen, 667 art pixels. It borrows the `meadow` theme whole, so a map named for dusk shows a noon sky.

- `drawBack` in `draw.js` keeps the sky still and sinks each layer by a share of the climb: clouds and birds 0.1, far hills 0.2, landmarks, waterfalls and mid strips 0.3. Fog, trees, bushes, roofs and canopies move with the world. A flat fill stands in for the land under the hills.
- Result: the backdrop is the one-screen meadow sliding down. The first tiers hold up. Halfway up, hills and windmills sit at the bottom edge. At the summit two thirds of the frame is plain sky, and nothing tells the height.
- See: `tools/shot.sh foot knight,watch,150,,30,,60`, `tools/shot.sh low knight,watch,1000,175,30,,60`, `tools/shot.sh mid knight,watch,800,-80,30,,60`, `tools/shot.sh top knight,watch,700,-590,30,,60`.
- Wanted: a backdrop made for height, and a look that fits the name. A new theme starts as one entry in `THEMES` and the `theme` field of the map.
- The world layer is moved by `-CAMY` as one piece. Draw world things with `X()` and `Y()`. `CAMY` is 0 on a map of one screen.
- The sign at the summit reuses the tally post (`SIGNS.count` in `draw.js`).
- Only if the owner extends these rules to the old maps: every other theme needs a tall version. Stage themes (`grove`, `belfry`, `glass`, `pass`) are painted by `drawStage`, which does not sink. Roofs (`cave`, `depths`) and giant canopies (`wood`, `amber`) stay with the first screen.

### 5. Art painted by Fable, for your review

Fable is not an artist. Treat all of this as placeholder. The first three entries were missing from the older list in `WORKLOG.md`.

- Wick, Chimeling and the Hanging Flame: `wick`, `chime` and `flame` in `dungeons/art.js`. Wick's pose is `act:light`, with the acts `raise`, `daze` and `sit` and the lights `blue`, `amber` and `out`.
  See: `tools/cast.sh cast "neri:0 odo:0 wick:0 wick:0:raise wick:0:daze wick:0:sit:out wick:0::amber chime:0 flame:0" 2`. The sheet cuts tall poles at its top edge.
- The split of your three concept scenes into far and near layers: `dungeons/scenes.js`, composed by `drawStage` in `draw.js`.
- Three item icons, Nectar Drop, Chime Shard and Rime Fang: `itemArt` in `scene.js`.
- The signs: `SIGNS` in `draw.js`, rectangles only.
- Cinder: the Ember Fox sprite with a gold square for a bell (`drawFolk` in `draw.js`).
- Four recoloured monsters, the `hue` rows of `MON`: `tools/shot.sh hues knight,meadow,600,,1,,1,hues`.
- The rite warnings, the flood and the bell ripples: `drawRite`, `drawFlood` and the `ripple` branch of `drawFx` in `draw.js`.
- The world-map places and the damage numbers: `tools/shot.sh nums knight,meadow,700,,20,,30,nums`.

### 6. Art the story still lacks

- Residents on the old fields for Elder Mira's 12 quests, so she is not the only hand-in. Number and identity are open. Fable wires the quests once the sprites exist.
- The ending dressing: `LORE.md` section 9, "Art, by priority", entry 7, and entry 6 of the older list in `WORKLOG.md`. The names stay out of this brief on purpose.

### 7. Optional, not asked by the owner

- Drawn digits for the damage numbers. They use Arial Rounded today and fall back to the browser's sans-serif (`drawTexts` in `draw.js`).
- A look for a portal with no way back. Every portal looks the same, and both ways out of Dusk Watch are one-way.

## Done means

- `node test.js`, `node dungeons/test.js`, `node tools/bench.js --menus`, `node tools/bench.js --story` and `git diff --check` pass.
- `node tools/bench.js` stays near today's numbers: 23 maps drawn, frame median 16.7 ms, draw median 1.0 ms, draw p95 1.5 ms.
- You looked at a capture of every screen and scene you changed. `tools/out/` is ignored by git.
- `WORKLOG.md` records what changed and what nobody checked by hand.

## Not yours unless the owner says so

- Map geometry (`plats`, `ropes`, `chests`, `portals`, `spawns`), `DIFF`, monster numbers, story lines and flags. `node test.js` climbs every tall map with the real jump physics, so a moved ledge can fail it. If a ledge reads badly, write it in `WORKLOG.md`.
- Taking the Dusk Watch rules to the old maps. It waits for the owner's verdict on the pilot. The rules stand in the comment above `watch` in `data.js`.
- Parked by the owner: Mirror Arena, bank and bag expansion, more classes.
