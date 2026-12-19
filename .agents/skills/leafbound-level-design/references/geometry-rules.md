# Leafbound Level Geometry Reference

Exact coordinate and schema conventions from `data.js`, `game.js`, and `ui.js`.

## Coordinate System

- `GROUND = 430` (main floor y), `GRAV = 1800` (gravity px/s²).
- Standard horizontal jump comfort gap: `<= 190 px` flat, `<= 110 px` upward step.
- Standard platform tier heights: `345, 260, 175, 90, 5, -80, -165, -250, -335, -420` (`85 px` steps).
- Tall climbing maps declare `top` (negative y, e.g. `holds: -710`, `light3: -770`) so the camera can pan overhead.

## Map Table Keys (`MAPS[id]`)

| Key | Format | Purpose |
| --- | --- | --- |
| `w` | integer | Total map width in world units |
| `plats` | `[x, y, w][]` | One-way ledges reachable from below and droppable with `↓` |
| `ropes` | `[x, y0, y1][]` | Vertical climbable ropes connecting `y0` (top) to `y1` (bottom) |
| `pits` | `[a, b][]` | Water gaps where falling returns to last bank for 50% HP (unless over `sinks`) |
| `rafts` | `[x, w][]` | Breakaway sinking boards (`DECK.y = 383`, hold `1.12s`, fall `0.55s`, reset `3.65s`) |
| `pads` | `[x, w][]` | Floating tide leaves cycling along `TIDE` |
| `sinks` | `{ x0, x1, to, tx }[]` | Open-water or hatch drop leading to a `hidden` map |
| `beacons` | `[x, y][]` | Dungeon room switches that must be visited before the exit door unlocks |
| `portals` | `{ x, y?, to, tx, ty?, door?, dungeon?, need?, after?, cleared?, level? }[]` | Map exits and dungeon doors |
| `arena` / `retry` | `number` / `[id, x]` | Locks boss fight to `[arena, w]` and sets respawn point |
| `hidden` | `boolean` | Keeps place hidden from travel list and atlas until discovered |
| `room` | `string` | Associates room with `DUNGEONS[room]` |
