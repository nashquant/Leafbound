# Leafbound · Look and UI

## Drawing list for Astra, 2026-12-17 (third handoff)

Your round of the second handoff is in `next`: the commit "Draw class abilities, crossings, dungeon runs and combat cues".
`git log -- ASTRA_BRIEF.md` keeps the text of that list. This list replaces it. It holds what is new since then and what is left.
Everything in entries 1 to 3 runs today, on art that exists or on plain shapes that Fable drew as placeholders.
You own every sprite and every screen. Fable keeps story text, builds, map geometry, combat rules and balance.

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

## State of the repository

- One agent per checkout. Yours is `~/projects/maple-story-art` on branch `astra-art`. Fable's is `~/projects/maple-story` on branch `next`.
- The history of `main` and `next` was rewritten on 2026-12-17: a personal e-mail left the author field. The trees are the same and every hash is new.
  Your commit `d5b91c6` is `60539c3` now. Fable moved `astra-art` to the new `next` once and will not touch your checkout again.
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

- `LORE.md` section 10 is its design. It has ten places with a theme line each, ten monsters by what they ask, three bosses and the town. It contains spoilers.
- Nothing of it is built. You may draw from the list now. Start with what does not wait for geometry:
  the town on rafts (Driftmoor), the backdrop of the Slackwater, the first two monsters (a shelled walker with an `exposed` pose, and a diver) and the wings of level 100.
- The wings are one pair per path, a look with no stats. The owner said twice that wings attract players. They are the reward at the end of the road.
- Built already: the level cap is 100, and a dungeon pays stars 5 to 8 at levels 65, 75, 85 and 95.
  A badge and a name write them as `★5` to `★8` (`starText` in `game.js`). `starMantle` in `effects.js` stops at four plumes, by Fable's hand. Nobody looked at a fan of eight.
  Decide the mark of stars five to eight on the icon, in the drop label and on the hero.
- Gear tiers 6, 7 and 8: Fable writes the names. Icons and outfits are yours.
- Fable builds the maps. Do not add geometry. Write what a theme needs from the geometry in `WORKLOG.md`.

### 5. Left from the second handoff

- The boss of the dungeon still borrows the Crystal Golem. Fable owes its mechanic first.
- Traps are not built: decks that sink, floes that drift, gusts and rising water. Section 10 of `LORE.md` places each one. There is nothing to draw yet.
- Clover, Sorrel, Flint and Penn are drawn and wait for a place in the fields. That part is Fable's.

### 6. Review of Fable's work

The owner's standing request. Play it, capture it and write in `WORKLOG.md` what reads badly or plays badly. Fable decides rules and numbers.

- A dash with no recharge: does a fight stay readable when the hero chains dashes?
- The fall for half the health: is the price clear before the first fall, or only after it?
- Companions in a crowded room: can the player still find their own hero and the wind-up of a monster?
- The Tidewell: does a new player understand how they got there and how to leave?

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
