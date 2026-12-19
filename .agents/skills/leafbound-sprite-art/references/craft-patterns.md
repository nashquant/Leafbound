# Leafbound Craft Patterns & Safe Bounds

## Reusable Helpers (`sprites.js`)

Place right after `const off = { ol: false, sh: 0 };`:

```js
const flat = (s, c) => fill(s, c, off);
const cel = (s, c, inside, ol = '#301e39', o = {}) => fill(s, c, { ol, sh: 0, ...o, in: inside });
const glint = (x, y, r, col = '#fffef1') => flat(P([
  x, y - r, x + r * .23, y - r * .2, x + r * .8, y, x + r * .23, y + r * .2,
  x, y + r, x - r * .23, y + r * .2, x - r * .8, y, x - r * .23, y - r * .2,
]), col);
```

## 4-5-Tone Cel-Shading Recipe

Instead of relying on automatic `sh: 2`, paint clipped light planes inside `in: () =>`:

```js
cel(bodyQ, shadowBase, () => {
  flat(midPlaneQ, midColor);          // main sunlit volume
  flat(litUpperLeftQ, lightColor);    // upper-left warm key light
  C(rx0, ry0, rcx, rcy, rx1, ry1, rimColor, 1.8); // opposite-edge bounce/rim
  flat(E(hx, hy, 3.2, 1.6), '#fffef4');           // glossy specular highlight
  glint(gx, gy, 2.6);                             // optional metallic/wet/magic star
}, '#2c1b36');
```

## Layered Expressive Eye Recipe

```js
// Outer hooded socket / lash, sclera, gradient iris, slit/pupil, crescent, 2 catchlights
flat(hoodQ, ink);
flat(E(ex, ey, rx, ry), '#c9442b');                 // deep iris tone
flat(E(ex + 0.3, ey + 0.4, rx * 0.85, ry * 0.8), '#ffaa30'); // mid iris
flat(E(ex + 0.4, ey + 1.6, rx * 0.68, ry * 0.45), '#ffe678'); // lower bright crescent
flat(E(ex + 0.5, ey, pw, ry * 0.82), ink);          // vertical slit or round pupil
flat(E(ex - rx * 0.3, ey - ry * 0.38, 1.9), '#fffef4'); // large upper-left catchlight
flat(E(ex + rx * 0.34, ey + ry * 0.32, 0.8), '#fff6b8'); // small sparkle dot
```

In `'open'` or `'hurt'`, switch to squinted `C()` arcs or cracked/dimmed lenses so combat states read instantaneously.

## Reusable Secondary Props (from `dungeons/art.js`)

- **Faceted crystal shard:** outer polygon filled with base cyan/blue, clipped upper-left pale triangle, upper-right mint triangle, lower-right deep indigo shadow facet, and crisp white ridge `L()`.
- **5-petal blossom:** rotate 5 `Q()` petals around `(0,0)` with warm cream outer edge, coral-pink inner fill, darker rose outline, and honey-gold stamen center.
- **Organic leaf:** tapered `Q()` curve with lower shaded half in deep emerald, curved pale-lime central vein `C()`, and forest-green outline.

## Canvas Sizing Formula & Boss Safe Boxes

In `sprites.js` (`mon()`), non-`cast`, non-`dragon` sprites allocate:

```js
const w = Math.round((wpx(d.w) + 34) * e);
const h = Math.round((wpx(d.h) + 44) * e);
const ax = w >> 1;
const ay = h - Math.round(6 * e);
// where wpx(v) = Math.round(v * 2 / 3)
```

Because `test.js` runs `withinBounds` across all frames, poses, and `elite = true/false`, leave margin inside the `1x` art-pixel bounding box (do not touch the outermost 1 px ring):

| Boss ID | `MON[id].w × h` | Approx. `w × h` (`1x`) | Safe Drawing Box (`x`, `y`) |
| --- | --- | --- | --- |
| `kraken` | `238 × 214` | `193 × 187` | `x: [-88, +88]`, `y: [-172, 0]` |
| `harbor` | `125 × 136` | `117 × 135` | `x: [-52, +52]`, `y: [-122, 0]` |
| `matriarch` | `96 × 102` | `98 × 112` | `x: [-43, +43]`, `y: [-96, 0]` |
| `broodmother` | `96 × 86` | `98 × 101` | `x: [-43, +43]`, `y: [-87, 0]` |
| `ironback` | `106 × 84` | `105 × 100` | `x: [-46, +46]`, `y: [-86, 0]` |
| `frostclaw` | `108 × 82` | `106 × 99` | `x: [-47, +47]`, `y: [-85, 0]` |
| `ram` | `128 × 100` | `119 × 111` | `x: [-56, +56]`, `y: [-100, 0]` |
| `golem` | `108 × 114` | `106 × 120` | `x: [-49, +49]`, `y: [-110, 0]` |
| `diver` | `72 × 78` | `82 × 96` | `x: [-37, +37]`, `y: [-86, 0]` |

## Common Pitfall: Grounded-Limb Downward Shift

Never wrap grounded legs, boots, or bottom tentacles in a large positive downward offset such as `at(0, open ? 8 : 0, ...)` without keeping bottom geometry above `y = -10`. Because `ay = h - 6`, even a few pixels of outline below `y = +4` will touch the bottom edge of the buffer and fail `withinBounds`. Keep grounded limbs outside vertical body-slump transforms (slump only the torso/head/arms) so feet always stay planted on `y = 0`.
