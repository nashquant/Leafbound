---
name: leafbound-animation
description: >-
  Animation, motion timing, combat feel, and VFX craft standard for Leafbound
  (`heroes.js`, `dungeons/art.js`, `sprites.js`, `effects.js`, `draw.js`, `game.js`).
  Use whenever authoring or polishing character/monster frame cycles, attack arcs,
  telegraphs, hit-stop, screen shake, trails, or skill/ambient VFX.
---

# Leafbound Animation, Combat Feel & VFX Standard

Use this skill whenever creating or refining frame cycles, weapon/attack arcs, telegraphs, hit-stop, screen shake, trails, or skill/ambient VFX.

## Gold-Standard Motion Benchmarks

- **Playable heroes (`heroes.js`):** `IDLE_F = 8`, `RUN_F = 8`, `SWING_F = 6` attack/third/finisher/evade cycles with `lerpA` easing and `DZ(ARC(...))` blade smears.
- **Bellroot cast (`dungeons/art.js`):** `pip`, `hoarfang`, `peal`, `knothop` 8-frame cycles with `wave`/`lag` 90° phase offset.
- **Animated bosses (`sprites.js`):** `MONART.dragon` wing beat & sleep settle, `MONART.kraken` undulating S-curve tentacles.
- **VFX & mantles (`effects.js`):** `setMantle`, `rarityAura`, deterministic `G.t` / `hash()` particles, and `backEffects` layering.

## The 7 Mandatory Animation & Feel Rules

1. **100% Deterministic Game Clock (`G.t` / `f`)**
   Never call `Math.random()` inside draw or VFX code (`effects.js`, `draw.js`, `wrecks.js`). Paused frames must stay frozen and reproducible.

2. **Anticipation → Impact → Follow-Through**
   Strike, cast, and rush cycles (`SWING_F = 6` for heroes, 4-frame `tele`/`charge`/`brace` for monsters) must clearly separate wind-up (`lean` back, weapon/limb tucked behind torso), impact smear (`DZ(ARC(...))` trail, bright leading edge, forward `lean`), and recoil/settle.

3. **Secondary Motion & 90° Phase Lag (`wave` vs `lag`)**
   Capes, hair, tails, scarves, leaves, ears, and hanging bells lag 90° behind primary body bob (`wave = Math.sin(a)`, `lag = Math.cos(a)`, exact pattern of `dungeons/art.js:957-958`).

4. **Volume-Preserving Squash & Stretch Anchored at `y = 0`**
   Preserve silhouette area (e.g. `sc(1.98 - h, h)` as in `pip`) and keep grounded feet planted at `y = 0` so sprites never float or clip the canvas edge.

5. **Clear Combat Telegraphing & State Contrast**
   Enemy warnings (`tele`, `brace`, `drawWarning`, `drawRite`) use high-contrast warm amber/crimson cues with visible progress fill (`1 - warn / windup`); `open`, stunned, and dazed poses visibly sag, crack, dim, or vent.

6. **Calibrated Hit Feedback & Silhouette Readability**
   Pair heavy impacts with tuned `G.freeze` (brief hit-stop), `G.shake`, `fx()`, and `burst()`. Keep ground/aura/column effects in `backEffects` (`behindHero`) so player and boss silhouettes stay readable during party runs and dash chains.

7. **Frame-by-Frame Filmstrip Review & 60 FPS Budget**
   Every animated change must pass `withinBounds` across all frames and poses (`node test.js`), be visually reviewed frame-by-frame with [render_anim.mjs](./scripts/render_anim.mjs), and stay inside `tools/bench.js` frame budget (`p95 <= 17 ms`, zero `slowDraws`).

## Mandatory Verification Workflow

1. **Capture BEFORE filmstrip:**
   ```bash
   node .agents/skills/leafbound-animation/scripts/render_anim.mjs --out <before.png> <spec...>
   ```
   Supported specs: `hero:<cls>:<state>[:<path>:<armor>]`, `cast:<id>[:<pose>]`, `mon:<id>[:<pose>]`.
2. **Implement motion/VFX edits** using the recipes in [motion-patterns.md](./references/motion-patterns.md).
3. **Validate bounds & uniqueness:** Run `node test.js` (and `node dungeons/test.js` if editing `dungeons/art.js` to confirm all 8 cast frames remain unique).
4. **Capture AFTER filmstrip & inspect every frame:** Open the PNG and check arc continuity, foot contact on `y = 0`, 90° secondary lag, onion-skin motion spacing, and zero edge clipping. Perform a polish pass if any frame snaps or pops awkwardly.
5. **Final checks:**
   ```bash
   git diff --check && node test.js && node dungeons/test.js && node tools/bench.js
   ```
