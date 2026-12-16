<img src="assets/icon.svg" width="64" height="64" alt="">

# Leafbound

A small side-scrolling action RPG that runs in the browser. It is an original game in the classic 2D platformer-MMO style: pick a class, fight monsters, pick up the loot they drop, level up, buy gear, follow a quest line and beat two bosses.

Created in [T3 Code](https://t3.codes).

## Play

Open `index.html` in a browser (`open index.html`). There is no build step, server or dependency. Progress saves in the browser's local storage: the title screen keeps up to 3 heroes, each with its own difficulty (Easy, Normal or Hard).

| Key | Action |
| --- | --- |
| ← → | Move |
| Space | Tap for a short hop or hold to jump higher. Press ↓ + Space to drop through a platform. |
| ↑ | Enter a portal, talk, open a chest, grab a rope |
| ↑ ↓ | Climb a rope (Space jumps off) |
| X | Tap to attack or hold to repeat |
| C, V, B | Class skills (V unlocks at level 8, B with the class advancement at level 10) |
| Z | Pick up loot from a little farther (walking over loot picks it up) |
| 1, 2 | Red Tonic (HP), Blue Tonic (MP) |
| I | Bag and equipment |
| K | Spend skill points |
| M | Sound: all on, music off, all off |

In a menu, the arrow keys move between buttons, Enter presses one and Esc closes it. The mouse works too.

You can start a jump just after leaving a ledge or press Space just before landing.
Tap a skill near the end of an attack to queue it, even if you keep holding X.

## What is in the game

- 3 classes (Knight, Ranger, Mage), each with 2 active and 2 passive skills, 8 levels per skill.
- A class advancement at level 10, given by Elder Mira: Paladin, Marksman or Archmage, with a new look, a third active skill, and +10% damage and max HP.
- 7 maps, 9 monster types, 2 bosses, level cap 30. Three monster types attack from a distance; they warn before each shot.
- Giant monsters: a rare big version of a normal monster, at most one per map, that always drops gear.
- Music and ambience for every map, synthesized in the browser.
- Gear in 4 slots, 6 tiers and 4 rarities; monsters, chests and quests give it, the shop sells the common version.
- Each armor tier changes the hero's outfit, the portrait in the bag and the saved character on the title screen.
- A 12-quest story given by Elder Mira in town.
- Knockout sends you back to town and costs 10% of your coins.
- 3 hero slots and 3 difficulty levels. The difficulty scales monster HP, attack and EXP, and can change from the title screen (bag menu, "Change hero").

## Code

| File | Role |
| --- | --- |
| `data.js` | Content tables: classes, skills, gear, monsters, maps, quests. Tune the game here. |
| `game.js` | Logic: player, combat, monsters, loot, quests, shop, save. No DOM. |
| `audio.js` | Music sequencer (one tune per map, written as note tables) and ambience, on WebAudio. |
| `px.js` | Paint kit: a software rasterizer (shapes, shading, outlines, see-through fills), the sprite cache and the bitmap font. |
| `heroes.js` | Animated heroes, clothing, armor icons and equipment palettes. |
| `sprites.js` | Townsfolk, monsters and bosses. |
| `scene.js` | Scenery and objects: sky, parallax layers, ground, platforms, trees, town, portals, loot, skill-effect frames, HUD icons. |
| `draw.js` | Composes the cached sprites each frame: backdrop, world, effects, particles, HUD. |
| `preload.js` | Prepares neighboring maps, character animations and effects in a Web Worker. |
| `ui.js` | Menus (DOM buttons and rows, drawn with the bitmap font and the game's sprites), keyboard, game loop. |
| `test.js` | Headless self-check: `node test.js`. |

The ten game files load in the order above as classic scripts. The worker uses the same paint functions as the main thread.
It sends finished pixels to the sprite cache. If workers are unavailable or a sprite is missing, the main thread paints it on demand.

## Checks

- `node test.js` checks gameplay, saves, and jump behavior at 30, 60, 90, 120 and 144 simulated frames per second.
- `node tools/bench.js` runs a seeded route through all seven maps in headless Chrome with a disposable profile.
  It creates a Knight, runs, jumps, attacks, uses a skill and checks the bag and skills menus.
  Set `HERO=mage` or `HERO=ranger` for the other classes. Set `CHROME` to override the macOS executable path.
  The optional directory argument selects a different copy of the game for comparison.
  First draw measures main-thread JavaScript time. Frame intervals use animation timestamps and include stalls.
  These measurements do not establish the frame rate on a physical display.
- `tools/shot.sh village knight,town,305,,1,ArrowRight+Space,24` writes a deterministic screenshot in `tools/out/`.
  Use `tools/shot.sh gear knight,town,600,,26,,0,wardrobe,a` for the six Paladin outfits.
  Use `tools/shot.sh poses ranger,town,600,,26,,0,gal,,5` for the Ranger in Stormguard.
  It uses the synchronous fallback. Set `SIZE=1440,900` or `DPR=2` to check other window sizes and display scales.

## Art

The game draws its sprites in code and synthesizes audio. The title and browser tab share a small SVG leaf. Art code works in a 640x360 grid of art pixels. Every sprite (scenery, characters, items, effects) is painted four times finer and averaged down to a 1280x720 canvas, which gives smooth edges. Only the bitmap font of the HUD and menus keeps hard pixels. The game caches each sprite in `SPR`. For example, `hero/knight/0/0/3/run/3` identifies the class, weapon tier, advancement flag, armor tier, action and frame.
Switching equipment clears the previous outfit's animations. Attacks draw the upper body over a separate stride or jump pose.
The same armor tier selects the outfit and its icon. Hat and charm stats still work independently of the art.

Game logic never touches the art, so drawn image files can replace it later one sprite at a time: put `{ cv, w, h, ax, ay, k }` in `SPR` under the same key before the first frame (`cv` is the image, `w, h` its size and `ax, ay` its anchor in art pixels, `k` the image pixels per art pixel; monsters also need `fl`, a white silhouette for the hit flash). No loader for this exists yet.
