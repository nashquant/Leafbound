# Worklog

Newest first, one entry per day.

## 2026-12-16
User feedback after delivery 5: the look still needs much more care (the look is the main appeal), wants difficulty levels, several heroes with saved progress. Music is fine. More classes come later.

**Delivery 6**
- Art pass: one `foliage()` painter (lit leaf balls over a dark base, scalloped edge) now draws every tree, bush and canopy; leaf trees have forked trunks and four shapes; a distant mountain layer with snow behind the hills; sunlit fields and small trees on the hills; ground decorations (grass tufts, ferns, mushrooms, stones, crystals) on the ground and on platforms; far birds and butterflies.
- Feedback: monsters squash and stretch when hit (`sc(kx, ky)` in the rasterizer, cached frames) and burst into smoke and stars when defeated; a round opening on the hero after each map change.
- Tried and removed: a dark foreground layer under the ground line. It read as bushes growing inside the soil.
- 3 hero slots on the title screen (play, delete, change difficulty). Slot 0 keeps the key `leafbound-save-v2`, so the older save still loads; slots 1 and 2 use `-1` and `-2`. The bag menu has "Change hero".
- Difficulty per hero (Easy, Normal, Hard) in `DIFF` (`data.js`): scales monster HP, attack and EXP when a monster spawns. It can change at any time from the title screen.
- Verified: `node test.js` (slots independent, difficulty stats, unknown difficulty falls back to Normal); screenshots of all 7 maps, the defeat burst, the title, new-hero and bag menus in headless Chrome.
- Not verified: hand play, Safari, the squash frames in motion, the bag's "Change hero" button (below the scrolled view in the screenshot).
- Deliveries 5 and 6 committed and pushed on request: `870852a` on `main`.

**Open-source sprite research** (user asked what exists and how it would look; user also sent a screenshot of the reference game: high-resolution drawn sprites, not pixel art)
- CC0, licence read on the page: "Adventurer and Slime game Sprites" by Segel2D (OpenGameArt; high-resolution chibi hero and one slime; idle, run, slash, jump, air slash, hurt, dead) and "Knight Hero Platformer Animation Pack" (OpenGameArt; 24 px pixel knight, smaller than our hero).
- CC0 by the itch.io listing, not downloaded: LuizMelo "Hero Knight". His other packs: licence not confirmed.
- No free pack covers 3 classes with advanced looks plus 11 monsters and 2 bosses in one style.
- Two mock screenshots built outside the repo with the Segel2D sprites in the meadow (smooth at 1280x720, and drawn into the 640x360 canvas). Nothing from the packs is in the repo.
- Decision (user): redraw the characters at a higher resolution with generated art, tested on one hero and one monster first.

**Delivery 7 (`cc3801e`) — fine character sprites**
- The canvas is now 1280x720 real pixels (`HR = 2`) under a 2x transform, so all drawing code still works in 640x360 art pixels and the scenery looks exactly as before (sprite checksums identical before and after).
- `sprite(..., fine)`: characters are painted by the same rasterizer at 4x and averaged down to 2x (`SS = 2`), which gives smooth edges. `fill()` scales outline, shadow and light widths with the buffer, so the outline keeps the weight of the scenery's one-pixel line.
- Heroes, monsters and townsfolk are fine sprites. Monsters got round shiny eyes and soft blush through two shared helpers (`eye`, `blush`).
- Knight redrawn in detail: eyes with iris and highlights, brows, mouth, forehead shadow, hair shine and strands, armour shine and emblem, cuffs, boots, cape folds, a two-faced sword with a gem. Ranger and Mage share the new face and limbs; after the user approved the test they also got a feather, hat shine, a bow with grip, gold tips and a thin string, and a staff with rings and a round orb shine.
- More frames: run 6 to 8, idle 4 to 8 (smooth breathing), attack 4 to 6 (key poses interpolated). The head is drawn 12% larger.
- Cost: about 3 ms to paint a hero or monster frame once (8 ms for a boss); frames are cached.
- `tools/shot.sh` (new, in the repo): headless Chrome screenshot of any scene, sprite sheets of hero frames and monsters. Output in `tools/out/` (ignored by git). It replaces the scratch scripts that were lost twice.
- User played the test: it works. Only complaint: loot needed the Z key, which he did not find. Loot that has landed is now picked up by walking over it; Z still works, from farther and in the air. A full bag leaves gear on the ground.
- Not done: scenery, items, effects and the HUD are still 1x pixel art, so two pixel densities share the screen. Bosses use the fine renderer but were not redrawn in detail.
- The Knight's wind-up frame now holds the sword behind the head.
- Not verified: hand play, Safari, odd display scales (the canvas falls back to browser smoothing there).

**Delivery 8 — fine scenery, detailed bosses** (user: "push, then go on with the bosses and the scenery"; delivery 7 pushed as `cc3801e`)
- `sprite()` now paints fine by default, so scenery, items, effects and HUD icons have the same smooth edges as the characters. Only the bitmap font stays one-to-one (`sprite(..., false)`). The two pixel densities on screen are gone, except for the font.
- Rasterizer changes for this: dithered fills became see-through fills on fine buffers (`DZ` sets an opacity, `fill` blends); painters get art-pixel coordinates (`each`, `PT`, `dith`); `rows` paints one colour per row (smooth sky gradient); `hfield` paints below a curve column by column (hills, mountains); `fill` reuses its masks. Sprites over 40000 art px2 drop their pixel array in the browser to save memory.
- `groundArt` rewritten: soil gradient, soil marks, cracks, a wavy turf edge, grass blades. Birds, butterflies and petals are sprites (`critterArt`). Ground shadows are canvas ellipses.
- Both bosses redrawn in detail. Crystal Golem: kneecaps, knuckles, forearm runes, moss, a glowing core with rays, rounded visor eyes. Thunder Ram: shaded legs and hooves, tail tuft, wool highlights, slit-pupil eye with brow, horn highlight.
- Scrolling moves in real-pixel steps (`hpx`), half an art pixel, instead of whole art pixels. The round opening after a map change is a smooth circle.
- Weapon rows in the bag and shop show a bow for the Ranger and a staff for the Mage (they showed a sword).
- Cost, measured in node: the first draw of a map takes 100 to 280 ms (town 278, meadow 194, wood 199, cave 120, depths 101, ridge 145, peak 109); it was 15 to 96 ms. The first version took about 1 s; `hfield` with precomputed colours and a small clip rectangle per hill tree fixed that. Later frames only blit cached sprites.
- `tools/shot.sh`: `boss` sheet; any menu name (`bag`, `skills`, `shop`, `talk`) as `fn`.
- Verified: `node test.js`; screenshots of all 7 maps, both boss rooms, the Mage nova, the Paladin charge, a kill burst with drops, the title, bag, shop and skills menus.
- Not verified: hand play of this delivery, Safari, frame rate on the real GPU, how the first-visit pause of a map feels in the browser, odd display scales.

**Delivery 9 — motion, art and browser performance**
- Kept the handoff changes from delivery 8. Progression, difficulty settings and save format remain unchanged. The previous release was `cc3801e`.
- Split each display frame into steps of at most 1/120 s. Added acceleration, braking, camera lead and distance-based running poses. A tap jumps lower than a hold. Jump input works 90 ms after leaving a ledge and 115 ms before landing. The last 100 ms of an attack accept a follow-up action. Fixed rope reattachment, platform drops and stuck keys.
- Added airborne poses, landing compression, projected shadows, a castle, windmills, cave waterfalls, foliage details, illustrated hero slots and a new leaf icon. Fixed canvas fitting, signs and HUD contrast.
- Moved neighboring scenery, actor frames and effects into a shared painter running in a Web Worker. The same painters handle missing frames locally. Paused menus reuse the last draw. The game still runs directly from `index.html`.
- Added `tools/bench.js` and expanded gameplay and screenshot checks. Reviewed screenshots across seven maps and several viewport sizes. `node test.js` passed, including simulated jumps at 30, 60, 90, 120 and 144 Hz.
- Headless Chrome, one seeded run per build with the Knight, 90 intervals per map. The slowest first draw on the main thread across six destinations went from 219.8 to 12.4 ms. Time to first town draw at startup went from 315.7 to 335.8 ms. Intervals over 25 ms went from 7/630 to 0/630.
- The new build also recorded 0/630 intervals over 25 ms for the Mage and 1/630 for the Ranger (33.4 ms in town). These are animation callback timings with scripted keys and direct map loads. Manual play, visible display timing and Safari remain unverified. Tests used separate profiles. The uncommitted delivery 8 comparison copy lives in ignored `tools/out/base/`.

**Delivery 10 — hero art and equipment**
- Drew original heroes and their advanced forms in `heroes.js`. The Knight now has layered hair, a gold leaf clasp, a moving cape, gloves and detailed boots. The Ranger has a swept feather and ponytail. The Mage keeps the lilac palette and gains a crescent hat and a glowing orb. No asset packs or new dependencies.
- Added quadratic paths to the shared painter. Combat draws the upper body separately so running and jumping continue through attacks. Adjusted boot contact, bow placement and the Mage's spell bounds.
- Connected the existing six armor tiers to each hero's outfit, gear icons, drops, bag and saved portraits. The painter discards outdated frames when gear changes. Stats, progression, character builds, hats, charms and save format are unchanged.
- Added pose and outfit sheets to `tools/shot.sh`. Reviewed poses for all classes and checked the title, the bag and gameplay at native size. `node test.js` passed, including equipment, save reload, cache invalidation and sprite bounds.
- A separate headless Chrome check for each class verified worker preloading, switching to Stormguard and back, moving attacks and saved portrait restoration. The final scripted benchmark on all seven maps recorded 0/1,890 animation intervals above 25 ms. Maximum interval was 16.8 ms for each class. Manual play and Safari remain unverified.
- The comparison copy of delivery 9 and the temporary browser check are in ignored `tools/out/d9/` and `tools/out/equip-test.js`.
- The user approved the artwork and requested publication. Deliveries 8–10 ship together on `main` in `Polish hero art, armor, movement and browser rendering`.

## 2026-12-14
- Project created in T3 Code. Folder moved from `~/.t3/projects/maple-story` to `~/projects/maple-story`; the T3 project points at the new folder.
- The game session started in the old folder and kept writing there after the move. Its files were moved here afterwards; the old folder is empty.

User request: a 2D platformer RPG in the style of a game he played as a child, simplified, running in the Mac browser. No game engine.

**Decisions**
- Original game, not a recreation: its own name (Leafbound), characters, monsters, maps and art. Only the genre and mechanics come from the request (classes, loot on the ground, coins, shop, ropes, portals).
- No engine and no dependencies: Canvas 2D and classic scripts (`data.js`, `game.js`, `audio.js`, `px.js`, `sprites.js`, `scene.js`, `draw.js`, `ui.js`) opened over `file://`. Reason: it runs with `open index.html`, with no server and no build.
- No image files: all art is generated by code (pixel art since delivery 4). Sound is synthesized (WebAudio).
- Menus are a DOM overlay; the world and the HUD are on the canvas.
- Progression simplified on request: about 3 to 11 kills per level, tonics restore a percentage, 1 skill point per level, no attribute allocation.
- A gear item is `{ s, t, r }` (slot, tier, rarity) and its stat is derived. Reason: small save, simple validation.
- The save is untrusted data: `loadSave` rebuilds every field with clamps.
- "Continue" always resumes in town; the map is not saved.

**Deliveries**
1. Core: 3 classes, combat, loot picked up with Z, coins, shop, levels, 5 maps, a boss, save.
2. RPG: gear in 4 slots, 6 tiers and 4 rarities; 4 skills per class (2 active, 2 passive); a 12-quest chain with an ending; ropes; 7 maps, 8 monsters, 2 bosses with their own attacks (ground wave, charge, lightning); chests; minimap; sound; screen shake.

3. Art overhaul, after the user judged the first look too crude (flat shapes, poor trees, weak skill animations):
   - New `sprites.js`: a cartoon kit (ink outline, two-tone shading, additive glow) and animated sprites for the 3 heroes, 2 townsfolk and 10 monsters. Heroes have run, jump, climb, attack and hurt poses; monsters squash and flash white when hit.
   - `draw.js` rewritten: layered parallax backdrops per theme (hills, forest, cave, peaks), detailed trees, floating-island platforms, town houses and shop stall, stone portals, loot icons, ambient particles (petals, fireflies, motes, wind, rain).
   - Combat feel in `game.js`: particles, short hit-stop (slow motion), loot flies to the hero, monsters fade out, damage numbers pop. Each skill has its own effect.
   - HUD redrawn: portrait, gauges, skill slots with icons and cooldown, map name. The title screen shows the three heroes.
   - `THEMES` in `data.js` has a new schema; monster hitboxes grew about 20% to match the sprites.
   - Decision: still no image files and no engine. Sky and giant tree trunks are painted once to an offscreen canvas (`stamp`), because repainting them cost most of the frame.
   - Draw cost, measured in headless Chrome at 2x scale with software raster: meadow 15 → 5 ms, forest 27 → 13 ms per frame.

4. Pixel-art rewrite, after the user judged the vector look still far from the genre's commercial games:
   - Options discussed: recreate the reference game's art (declined: the game stays original), adopt an engine (adds nothing to the look), free or paid asset packs (the user does not want to pay now), or keep generating the art. The user chose generated art, and wants a later swap to bought art to stay cheap.
   - New `px.js`: a software rasterizer that paints sprites pixel by pixel into a buffer (shapes, clipped inner paint, hue-shifted shadow band, one-pixel outline, Bayer dithering), a sprite cache keyed by name, and a 5x7 bitmap font.
   - `sprites.js` rewritten as frame animation: heroes have idle, blink, run (6 frames), jump, attack and cast (4 each), climb and hurt; 8 monsters and 2 bosses have 4 frames plus boss poses.
   - New `scene.js`: dithered skies, tiling parallax strips, ground and platform tiles, trees, crystals, town buildings, portal, chest, loot, and frame-by-frame skill effects.
   - `draw.js` rewritten: it only composes cached sprites, plus additive light, particles and the HUD in the bitmap font.
   - The canvas is now 640x360, scaled by a whole number of device pixels (`image-rendering: pixelated`). World units stay 960x540, so `data.js` and `game.js` did not change.
   - Decision: art stays swappable. Logic never reads the art, and every sprite sits in `SPR` under a stable key, so an image file can take the same slot later. No loader exists yet.
   - Draw cost in headless Chrome with software raster: under 1 ms per frame on every map measured (meadow, forest, cave, peak). The vector version took 5 to 13 ms.
   - The vector version is kept in `git stash` ("vector art version, before pixel art rewrite").

5. Menus, music and combat variety. The user asked for all three before playing for the first time.
   - Combat: three monsters now attack from a distance (Thornling fires level thorns, the new Sporecap lobs spores, Gale Wisp aims gusts). Each one stops and shows a "!" for 0.55 s first, and only one monster on the map may start a wind-up every 0.9 s. Reason: shots must be possible to dodge, and nobody has tested the difficulty by hand.
   - Giant monsters (`ELITE` in `data.js`): 6% of normal spawns, at most one per map, 6x HP, 1.4x attack, 6x EXP, 5x coins, always drop gear of Fine rarity or better. In practice a map nearly always has one. They are painted again at 1.4x by the rasterizer (new `sc` in `px.js`), not stretched, so outlines stay one pixel.
   - Class advancement at level 10 (`ADV_LVL`): Elder Mira offers it. Paladin, Marksman, Archmage. It changes the hero's colours, gives +10% damage and max HP, and unlocks a third active skill on B with its first level free: Lion Charge (invulnerable dash), Comet Arrow (pierces everything), Meteor (delayed area blast). The save stores `adv`; a tampered save cannot advance below level 10.
   - Menus: still DOM buttons and rows (so mouse, focus and scrolling work), but `pixelize()` swaps every word for a canvas in the bitmap font and `paint()` draws item, gear, skill and character sprites. Every size is a multiple of `--u`, one art pixel. Menus now work from the keyboard: arrows move, Enter presses, and the focus stays in place after an action.
   - Music: new `audio.js`. Six tunes (town, meadow, wood, cave, ridge, boss) written as tables of scale degrees, played by a lookahead sequencer with lead, bass, arpeggio and drums; plus an ambience bed and events per theme (birds, crickets, drips, wind, rain, thunder). M cycles all on, music off, all off; both flags are saved.
   - The HUD has 7 slots; the EXP bar is shorter to make room.

**Balance** (table generated by a script: hero at the monster's level with common shop gear)
- Basic hits to kill: 2 to 4. Bosses: 9 to 20 s of continuous damage.
- Monster attack went up about 25% after the first table: the Mage died in 11 to 29 touches, which made armor and tonics irrelevant.
- Coins: a full gear tier costs more than a hero earns before the next tier without quests and loot sales. This is intended: it forces a choice between weapon, armor and tonics.

**Verification**
- `node test.js`: map consistency, all 3 classes on every map (logic and drawing), combat, loot, rope, chest, skills, shop, quests, knockout, both bosses, and intact, tampered and corrupt saves.
- Delivery 5: `node test.js` also covers the advancement, Lion Charge, the three ranged monsters, elites, the tune tables and the sequencer against a stand-in audio clock. Screenshots: the five menus, an elite, the ranged attacks and the three new skills. In Chrome: menu keyboard navigation (focus order, buy, focus kept, Esc), the sequencer on a real `AudioContext` without errors, and an offline render of each map's music: peak 0.12 to 0.16, RMS about 0.025, no clipping. Every melody note on a strong beat is a chord tone except two passing notes. Nobody has listened to the music: whether it sounds good is unknown.
- Draw cost stays near 1 ms per frame.
- Headless Chrome screenshots of every map, both bosses, the menus and the title, for the vector and the pixel versions. Pixel version: cleave, slam, volley, rain, nova, spark and level-up were shot; drops, chest opening and rope climbing were checked only in the sprite gallery. Nobody has played it by hand: jump feel, difficulty and sound are not yet judged by a person. Safari is untested.

**Open**
- The game is committed and pushed to the private GitHub repo `nashquant/maple-story` (created by the user on 2026-12-14 with a one-line README; merged, not overwritten). The vector version exists only in the local `git stash`.
- Delivery 5 is not committed.
- Open questions for the first hand play: jump feel, difficulty with ranged monsters, how the music sounds.
- The key help under the canvas and the "start over" confirmation still use the browser's own font and dialog.
- Possible next deliveries: an end-game zone (levels 26 to 30), class specialization at level 10, monsters with ranged attacks, music.
