---
name: leafbound-sprite-art
description: >-
  Tier-S procedural sprite art standard and iterative visual review workflow for
  Leafbound (`sprites.js`, `heroes.js`, `dungeons/art.js`, `wrecks.js`). Use whenever
  creating, reworking, or polishing any monster, boss, NPC, familiar, or character
  sprite so it matches the quality bar of the playable heroes, Bellroot cast, and Auldcinder.
---

# Leafbound Tier-S Sprite Art Standard

Every sprite in Leafbound is painted procedurally with the software rasterizer in `px.js` (no external assets or MCPs). Use this skill whenever creating, reworking, or polishing any monster, boss, NPC, familiar, or character sprite.

## Gold-Standard Benchmarks

Always inspect and compare visually against these Tier-S references before shipping:

- Playable heroes: `heroes.js` (`hero:knight`, `hero:ranger`)
- Bellroot cast: `dungeons/art.js` (`hoarfang`, `peal`, `knothop`, `pip`, `wick`)
- Benchmark boss: `MONART.dragon` in `sprites.js`

## The 7 Mandatory Tier-S Craft Rules

1. **Organic `Q()` Bezier Silhouettes**
   Sculpt every torso, limb, wing, fin, head, crown, armor plate, and weapon using multi-segment `Q()` curves. Never use raw `R()` boxes or bare `E()` ovals for primary anatomy.

2. **3/4 Side-Scrolling Perspective & Depth Separation**
   Paint facing right (`+x`) with feet resting at `y = 0` (the renderer mirrors dynamically via `m.face`). Always draw far limbs, wings, fins, and tentacles first in a deeper hue-shifted shadow color behind the main torso.

3. **Hand-Painted 4-5-Tone Cel-Shading (`in: () =>`)**
   Set `sh: 0` via the `cel()` helper and paint explicit clipped tonal bands inside `in: () =>`:
   - deep shadow base
   - rich mid-body volume
   - warm upper-left light plane
   - opposite-edge bounce/rim light
   - crisp glossy white highlight + optional 4-point `glint()`

4. **Harmonized Colored Outlines**
   Use rich material-tinted dark outlines (`#301e39`, `#341c3a`, `#24143b`, `#401f38`, `#24433c`, `#342855`, `#572435`, `#b43960`) instead of flat black or muddy grey.

5. **Layered Expressive Eyes**
   Build eyes with dark socket/lash (`Q()`), sclera/rim, two-tone gradient iris, crisp pupil or slit, lower bright iris crescent, large upper-left white catchlight, and small lower-right sparkle dot. Vary eyes meaningfully in `'hurt'`, `'blink'`, `'tele'`, and `'open'`.

6. **Complexity Budget & Pose Storytelling**
   Budget **100-160 lines per boss** and **55-90 lines per regular mob** (never 25-40 line placeholder geometry). Every combat pose (`''`, `'tele'`, `'open'`, `'charge'`, `'plate2'`/`'plate1'`/`'plate0'`, `'brace'`) must read clearly at gameplay scale: flaring/coiled in `'tele'`, slumped/cracked/exposed/venting in `'open'`.

7. **Strict Canvas Bounds & Preload Safety**
   Never touch the outer 1-pixel border of the sprite canvas (`withinBounds` in `test.js`) across all frames (`0..3`), all poses, and `elite = true/false`. See [craft-patterns.md](./references/craft-patterns.md) for exact safe boxes, helper recipes, and the grounded-limb offset pitfall.

## Visual Rejection Checklist (Learned from Reviews)

- **No cartoon ear fins:** Mid-head rounded fins read as cartoon ears — place aquatic/cephalopod fins high and swept-back as pointed arrowheads.
- **No surprised brows or mustache winces:** Never use upward-curved brows on fierce bosses or U-curved `open` wince arcs under a central eye (reads like a surprised face or a mustache) — use sharp downward-slanted V-brows and crisp `>`/`<` wince creases.
- **No pipe or banana tentacles:** Never paint tentacles or tails as uniform-width `C()` tubes or single-bend quadratic bananas — use tapered cubic-Bezier S-curves (`r0 * Math.pow(1 - t, 1.15) + r1 * t`) that curl dynamically at the tip.
- **No floating weapon shafts:** Never let held weapons pass cleanly behind/beside a body — always draw an overlapping foreground gripping hand/gauntlet across the shaft.
- **Never stop at Pass #1:** Always inspect BOTH `render_sheet.mjs --poses` AND a live in-game arena screenshot before committing.

## Mandatory Iterative Visual Verification Loop

1. **Small batch size:** Work on at most **1-2 bosses** (or **2-3 regular mobs**) per round so craft quality stays high.
2. **Capture BEFORE:** Run [render_sheet.mjs](./scripts/render_sheet.mjs):
   ```bash
   node .agents/skills/leafbound-sprite-art/scripts/render_sheet.mjs --poses --out <before.png> <monId...>
   ```
3. **Implement & check bounds:** Write/rework the painter(s) in `sprites.js` (and matching scenery/hazard palettes such as `wrecks.js` if applicable), then run `node test.js` to confirm `withinBounds` passes on every frame, pose, and elite variant.
4. **Capture AFTER + live in-game shots:** Run `render_sheet.mjs --poses` to compare all poses directly below the Tier-S benchmarks (`hero:knight`, `hero:ranger`, `dragon`, `hoarfang`, `peal`, `knothop`), and capture live in-game screenshots showing scale, arena lighting, and HUD readability.
5. **Visual critique & refinement pass:** Inspect every PNG carefully against the 7 rules (silhouette appeal, cel-shading depth, eye expressiveness, pose contrast, outline harmony, zero boxy stiffness) and perform **at least one refinement pass** before finishing.
6. **Final verification:** Run:
   ```bash
   git diff --check && node test.js && node dungeons/test.js && node server/test.js && node tools/accounts.js && node tools/bench.js --menus && node tools/bench.js --story && node tools/bench.js
   ```
