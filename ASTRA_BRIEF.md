# Leafbound · Look and UI

## Drawing list for Astra, 2026-12-17 (second handoff)

The first handoff of this date is done: commit `d2248fa` and the animation commits after it. `git log -- ASTRA_BRIEF.md` keeps that text.
This list replaces it. It holds what the work since then needs from an artist.
Everything below runs today. It uses art that already exists, or plain shapes that Fable drew as placeholders.
You own every sprite and every screen. Fable keeps story text, builds, map geometry, combat rules and balance.

## What the owner said

Translated from Portuguese. The order is the order in which it was said.

- Still binding from earlier rounds: all art is original and drawn in code, no paid assets, and wings or shiny cosmetics attract players.
- The owner wants to discover the story by playing. Keep the plot out of chat replies. `LORE.md` and `story.js` hold it.
- 2026-12-17, about maps: "Treasure has to be hard to reach. Portals have to stand up there." A crossing is a row of very thin platforms. A hero who falls goes back to the start.
- 2026-12-17, about dungeons: they are "very relevant". The first one is built.
- 2026-12-17: "Record what Astra has to draw. Map creation and game strategy continue here." Here means Fable's side.
- 2026-12-17, about combat: "I think the combat is still too simple." The class abilities of entry 1 are the first answer. More combat changes may follow.
- 2026-12-17, after reading this list: "Ask him to review your work too." Entry 10 is that request.
- Same message: the owner liked Fable's three ideas for combat depth. Entry 11 lists what they need.

## State of the repository

- Branch `next` is pushed at `5b0528d`, four commits ahead of `main` (`1615f7d`). It holds the dungeon, the class abilities and this list.
- Two agents share this checkout. Since the push, Fable has uncommitted combat work in `data.js`, `game.js`, `builds.js`, `draw.js`, `monsters.js`, `preload.js`, `test.js` and the documents (entry 11).
  Your uncommitted art for entry 1 sits in some of the same files. Stage only your own hunks, and do not revert a hunk you did not write. Fable does the same.
- The owner has not played the crossings, the dungeon, the class abilities or the new combat rules yet. Numbers and rules may change. The shapes named below are stable enough to draw.
- `WORKLOG.md` has the details, newest first. `BACKLOG.md` holds the ideas that are not scheduled. `README.md` sections Code, Checks and Art describe the files and the paint pipeline.

## The list

The order is Fable's reading of what a player sees most. The owner may change it.

### 1. Class abilities

One ability per class, outside the skill list: `ABILITY`, `BRACE` and `GATHER` in `data.js`. The placeholders are in `drawHero` in `draw.js`.

- Knight, Brace. The Knight holds Z on the ground. The shield is up, the walk is slow and there is no attack. A hit that lands within 0.22 seconds of raising the shield is a deflect.
  - Today: the idle pose with a gold arc in front of the hero. The arc is thicker and whiter during the deflect window. `Deflect!` borrows the `link` effect.
  - Wanted: a shield-up pose for the Knight, the Paladin and the Lord, with a slow walk behind the shield. A flash for the deflect. An impact for a braced hit.
  - The Paladin's Dawn Guard keeps its own ellipse and aura (`p.guardT`). The two must read as different things.
  - Your monster wind-up pose is also named `brace` in `monsters.js`. Rename neither. The hero pose can take another name.
- Mage, Gather. The Mage holds Z and stands still. Mana returns fast. Three seconds fill a charge and start a Surge of 8 seconds with more damage. A step or a hit ends the charge.
  - Today: the idle pose, a ring over the head that fills, four rising motes, and a violet halo during the Surge. `Surge!` borrows the `pulse` effect.
  - Wanted: a looping pose for the Mage, the Archmage and the Warlock. A charge that reads without the ring. A Surge aura that differs from the mastery glow and from `drawPathAura`.
- Ranger, Skyhop. The Ranger presses jump again in the air.
  - Today: the jump pose and the common `dust` puff. The story hop of the late game keeps its `pane` effect.
  - Wanted: a puff or a feather burst of its own. A tucked second-jump pose is optional.
- HUD. The last slot shows the ability (`drawHud` in `draw.js`). Its icons are borrowed from `ICONART` in `scene.js`: `ironskin`, `fleet` and `well`. The labels `SKYHOP` and `GATHER` touch the slot edge. The Ranger's key chip reads `↑↑`.
  - Wanted: three icons and a slot that fits a six-letter label.
- Skills menu (`skills` in `ui.js`). The ability is one line under the dash help. The full text sits only in a tooltip, because the aside is full: one more line fails `node tools/bench.js --menus`.
  - Wanted: a designed place for the name, the key and the description.
- Class cards on the new-hero screen (`classCards` in `ui.js`) only add the ability name to the skill line.
- See: `tools/shot.sh brace knight,gallery,150,,20,KeyZ,20`, `tools/shot.sh gather mage,town,600,,20,KeyZ,100`, `tools/shot.sh surge mage,town,600,,20,KeyZ,200`, `tools/shot.sh hop ranger,town,600,,20,ArrowUp,14`, `tools/shot.sh skills mage,town,600,,30,,30,skills`.

### 2. Deep water

A map with `pits` has water in place of the floor. A hero who falls in returns to where they entered the map (`washed` in `game.js`).
Three maps use it: Millrace Stones, Sunken Gallery and The Flooded Drift.

- Today: `drawPits` in `draw.js` paints one gradient band for every theme. The fall is a burst of white dots. The return has no effect at all: the hero is simply back at the entrance.
- Wanted: water per theme (a mill stream in the meadow, still water in the cave). An edge where the floor meets the water. A splash. Something that shows the hero being carried back.
- The minimap band is enough.
- See: `tools/shot.sh race knight,race,200,,10,,60`, `tools/shot.sh gallery knight,gallery,150,,20,,60`.

### 3. The dungeon, The Drowned Vein

Five rooms behind a door in Glowcave: `DUNGEONS` in `encounters.js`, rooms `vein1` to `vein5` in `data.js`.

- The door. It is the common portal with another label (`drawPortal` in `draw.js`). Sealed, it is dimmed like any locked portal.
  The doors between rooms (`door: true`) are the same portal. They stay sealed while foes remain.
  - Wanted: a door of its own with a sealed state and an open state. The same for the doors between rooms.
- The rooms borrow the `cave` and `depths` themes whole, so the dungeon looks like Glowcave and Crystal Depths.
  - Wanted: one theme for a flooded mine. A theme is one entry in `THEMES` and the `theme` field of a map.
- The boss is the Crystal Golem with other numbers.
  - Wanted: a boss of its own, with the pose set the Golem has. Fable writes its mechanic first. Ask before you draw.
- The goal line and the result are text: `huntGoal` in `encounters.js`, shown by the HUD. The end of a run is the line `Clear! Rank S`.
  - Wanted: a result panel with the rank, the clock, the knockouts and the reward. Fable wires it.
- The Hunt board shows one text line per dungeon (`hunts` in `ui.js`).
- See: `tools/shot.sh door knight,cave,2080,260,20,,30`, `tools/shot.sh room knight,vein5,300,,34,,0,run:4:60`, `tools/shot.sh board knight,town,600,,40,,30,hunts`.

### 4. Gear above the shop tiers

- An item can carry one to four stars (`STAR_LVL` in `data.js`). Hunts give up to three. The dungeon gives the fourth from level 55.
- A star piece uses the art of its tier: `gearArt(slot, tier)` for the icon and `outfit(cls, tier, adv, armor)` in `heroes.js` for the hero. A four-star piece looks like the piece from the shop.
- Wanted: a visible step per star on the icon and on the hero. Trim, a glow or wings fit here.
- Later, with the second world: tiers above 5. Names are text. Icons and outfits are art.

### 5. Side roads that borrow a theme whole

Nine maps reuse the theme of the place they branch from. Fable changed no art for them.

| Map | Theme | Note |
| --- | --- | --- |
| Windmill Downs | `meadow` | |
| Millrace Stones | `meadow` | deep water |
| Lantern Hollow | `wood` | |
| Glimmer Shafts | `cave` | |
| Sunken Gallery | `depths` | deep water |
| Gale Steps | `ridge` | tall |
| Ember Thicket | `amber` | |
| Tidewater Flats | `moon` | |
| Starfall Crags | `peak` | tall |

- Wanted first: a tall backdrop for Gale Steps and Starfall Crags. They slide the one-screen `ridge` and `peak` strips down, the fault Dusk Watch had before your pass.
- Wanted next: one landmark per side road, so it does not read as its parent map.
- The world map has a mark for each of them (`paintAtlas` in `ui.js`). Fable placed the marks with icons that exist. Review positions, icons and labels.
- See: `tools/shot.sh steps knight,steps,700,-590,30,,60`, `tools/shot.sh crags knight,crags,1350,-760,50,,60`, and the world map with `tools/shot.sh world knight,town,600,,50,,30,world,,,,,seenall+seenGrove+seenBelfry+seenRise+seenPass`.

### 6. Accounts

- `account.js` builds the account line of the title screen and the sign-in form. Its styles are functional lines in `assets/menus.css`.
- They show only when the game is served by `node server/server.js`. Opened as a file, the game has no account line.
- Wanted: the look of the other menus.
- `node tools/accounts.js` fills `#accName` and `#accPass` and presses the buttons by their text. Keep those, or update the tool in the same change.

### 7. Not started: a second world, levels 60 to 100

- It is not designed. Do not draw for it before Fable adds its place list to `LORE.md`.
- Expected size, for planning only: one town, four or five themes, about ten monsters with the pose set of today, two or three bosses, and the gear tiers of entry 4.

### 8. Not started: traps

- Ideas in `BACKLOG.md`: a stone that falls after the hero lands, a stone that moves, a gust in the storm maps, water that rises on a clock.
- Each needs a small sprite or effect when Fable builds it. There is nothing to draw yet.

### 9. Left from the first handoff

- Optional: drawn digits for the damage numbers. They use a system font (`drawTexts` in `draw.js`).
- Clover, Sorrel, Flint and Penn are drawn and wait for a place in the fields. That part is Fable's.

### 10. Review of Fable's work

The owner asked for this review. Fable is not an artist and judged none of it by eye in play.

- Everything Fable painted or laid out since your last pass. Treat it as placeholder and replace what reads badly:
  - the shield arc, the charge ring, the motes and the Surge halo (`drawHero` in `draw.js`);
  - the water band (`drawPits` in `draw.js`) and the white burst of a fall (`washed` in `game.js`);
  - the ability slot and the wide key chip of the HUD (`drawHud` in `draw.js`);
  - the dash and ability lines in the skills aside, and the ability name on the class cards (`ui.js`);
  - the dungeon line of the Hunt board, the run line of the HUD and the dungeon door label;
  - the marks of the nine side roads on the world map (`paintAtlas` in `ui.js`);
  - the account line and the sign-in form (`account.js`, `assets/menus.css`).
- The new mechanics, read as a designer. Play each once and write what does not read on screen. Do not change a rule or a number: write the finding in `WORKLOG.md` and Fable changes it.
  - Brace: can a player see the deflect window, and tell a deflect from a braced hit?
  - Gather: can a player see the charge end when they move or get hit?
  - Skyhop: can a player see that the second jump is spent?
  - Deep water: can a player tell water from floor before the first fall? Do the thin stones of a crossing read as places to stand?
  - The dungeon: does a sealed door read as sealed? Does the run line (`Room 2/5 · 3 foes · 3 tries · 1:23`) read at a glance?
- Text. Fable wrote every label, hint and menu line of these features. Flag any that is too long for its box or reads badly beside your lettering.

### 11. Combat depth: a third strike, interrupts and three monsters

Built after this list was first written. `README.md` section "Chains, interrupts and monsters that ask for an answer" has the rules.

- Three monsters are palette cousins (`art`, `size`, `hue` in `MON`): Bulwark Beetle from the Clover Beetle, Cinderpuff from the Bumblepuff, Salve Moth from the Lantern Moth.
  - Wanted: a silhouette of its own for each, because each asks the player for a different answer on sight. The beetle's shell must read as armour on the front. The Cinderpuff must read as about to burst. The moth must read as a healer.
  - See all three beside their parents: `tools/shot.sh hues knight,meadow,600,,1,,1,hues`.
- The shell. A hit from the front shows a small number and the grey label `Shell` (`hitMon` in `game.js`). Nothing is drawn on the monster.
  - Wanted: a glance of the hit off the shell, and a way to see the shell is down while the monster is stunned.
- The blast. A dying Cinderpuff leaves a ring that fills for 0.75 seconds: the `burst` branch of `drawHaz` in `draw.js`, a circle and a halo. The blast itself borrows the `boom` effect of the meteor.
  - Wanted: a fuse on the spot and a blast of its own.
- The heal. A Salve Moth winds up for 0.9 seconds with a green halo (`drawMon` in `draw.js`) and its `brace` pose. The heal borrows the `pulse` effect and green numbers.
  - Wanted: a wind-up that reads as a heal, not as an attack, and a link to the monsters it heals.
- The finisher. The third strike of a chain reuses the hero's `finisher` pose, the pose of the X power, with the big slash.
  - Wanted: a third-strike pose per class and path, so the X power keeps its own.
- The interrupt. It is the white and orange label `Interrupt!` and the common stun wobble.
  - Wanted: a break effect on the monster at the moment the wind-up is cancelled.

## Rules the checks enforce

- `node tools/bench.js --menus` presses real buttons by class and by `onclick` text. Restyling is free. If you rename a class or a handler, update `tools/menus.js` in the same change.
- The body of a menu screen must not scroll. The same check fails on overflow.
- `node tools/bench.js --story` fails when a story line or the world map leaves its box.
- The HUD and the canvas labels use the bitmap font of `px.js`. A character it lacks leaves a gap. It has no `"`.
- `node dungeons/test.js` asks for eight distinct, uncropped frames of every cast sprite.
- `node test.js` checks that the paint worker preloads every monster pose. A new hero pose needs the same care in `preload.js`.

## Done means

- `node test.js`, `node dungeons/test.js`, `node tools/bench.js --menus`, `node tools/bench.js --story` and `git diff --check` pass.
- `node tools/bench.js` stays near today's numbers: 37 maps, 3,330 frames, frame median 16.7 ms, draw median 1.1 ms, draw p95 1.5 ms.
- You looked at a capture of every screen and scene you changed. `tools/out/` is ignored by git.
- `WORKLOG.md` records what changed and what nobody checked by hand.

## Not yours unless the owner says so

- Map geometry (`plats`, `ropes`, `chests`, `portals`, `spawns`, `pits`), `DIFF`, monster numbers, story lines and flags.
  `node test.js` walks every map with the real jump and dash physics, so a moved ledge can fail it. If a ledge reads badly, write it in `WORKLOG.md`.
- The numbers of the class abilities, the dungeon rules and its rewards.
- Parked by the owner: Mirror Arena, bank and bag expansion, more classes.
