# Leafbound Motion Patterns & Frame Contracts

Concrete recipes extracted directly from `heroes.js`, `dungeons/art.js`, `sprites.js`, and `effects.js`.

## 1. Keyframe Easing (`lerpA`, `heroes.js:821`)

For `SWING_F = 6` attack, follow, finisher, and third-chain strikes, drive arm/weapon/lean/bob angles through 4 keyframes with normalized progress `q = f * 3 / (SWING_F - 1)`:

```js
const q = f * 3 / (SWING_F - 1);
const key = (...values) => lerpA(values, q);
bob  = key(1.4, -1, 2.1, 0.4);   // dip -> lift -> impact drop -> settle
dx   = key(-1, -0.5, 3, 0);      // pull back -> snap forward -> recover
lean = key(-0.09, -0.13, 0.21, 0.02);
fa   = key(3.07, 2.52, 1.36, 0.97); // wind-up -> release -> follow-through
```

## 2. Secondary Motion & 90° Phase Lag (`dungeons/art.js:957-958`)

Every 8-frame Bellroot cycle derives primary and lagged oscillation from one angle:

```js
const a = (f & 7) * Math.PI / 4;
const wave = Math.sin(a); // primary body/limb beat
const lag  = Math.cos(a); // 90° delayed capes, ears, leaves, tails, bells
```

Drive torso bob with `wave` and hair/cape/tail/leaf tilt with `lag` so parts ripple sequentially instead of moving as a stiff cutout.

## 3. Volume-Preserving Squash & Stretch (`pip`, `dungeons/art.js:62-65`)

```js
const lift = [0, 0, 4, 10, 13, 10, 4, 0][f];
at(0, -lift, 0, () => {
  const h = [0.86, 1.05, 1.16, 1.08, 1, 0.99, 1.08, 0.91][f];
  sc(1.98 - h, h); // keeps apparent area nearly constant across anticipation, apex, and landing
  // ...draw body with feet anchored at local y = 0
});
```

## 4. Two-Opacity Blade Smear Arcs (`heroes.js:917-923`)

Only paint trails on active swing frames (`f > 1 && f < 5`), stepping opacity from tail to a bright white leading edge:

```js
if (trail) {
  const r = st === 'cast' || finisher ? 36 : 31;
  const c = st === 'cast' || finisher ? '#ffe9a8' : '#bcf3ff';
  const [a0, a1] = trail, mid = a0 + (a1 - a0) * 0.45, lvl = f === SWING_F - 1 ? 0.5 : 1;
  paint(DZ(ARC(6, -16, 22, r, a0, mid), 0.43 * lvl), c);
  paint(DZ(ARC(6, -16, 21, r, mid, a1), 0.84 * lvl), c);
  paint(DZ(ARC(6, -16, r - 4, r - 1, mid, a1), lvl), '#fffdf6');
}
```

## 5. Deterministic VFX & Layering (`effects.js`, `draw.js`)

- Use `G.t` and deterministic `hash(seed)` for pulsing glows, drifting motes, sparks, and waves — never `Math.random()` inside render functions.
- Register wide ground circles, steam walls, craters, bramble patches, and ambient halos in `backEffects` (`behindHero`) so player and boss silhouettes stay crisp.
- Wrap additive glows inside `glow(() => halo(...))`.

## 6. Tested Frame Counts & Pose Contracts

| Actor | Tested by | Frames / Poses |
| --- | --- | --- |
| Heroes (`heroes.js`) | `test.js` (`withinBounds`) | `idle:8`, `blink:1`, `run:8`, `jump:4`, `atk:6`, `cast:6`, `lift:6`, `evade:4`, `follow:6`, `finisher:6`, `third:6`, `climb:2`, `hurt:1` |
| Bellroot cast (`dungeons/art.js`) | `dungeons/test.js` | **8 unique frames** per cast figure & pose |
| Monsters & bosses (`sprites.js`) | `test.js` + `preload.js` | **4 frames** (`0..3`) per pose (`''`, `'tele'`, `'open'`, `'charge'`, `'plate2'`, `'plate1'`, `'brace'`, `'exposed'`, `'fly'`, `'daze'`, `'sleep'`) |
