---
name: leafbound-level-design
description: >-
  Map geometry, platforming reachability, ropes, pits, sinking rafts, rising tides,
  hidden sinks, chests, dungeon room flow, and world atlas standard for Leafbound
  (`data.js`, `game.js`, `ui.js`). Use whenever creating, editing, or auditing maps,
  portals, arenas, dungeon rooms, or traversal mechanics.
---

# Leafbound Level Design & Geometry Standard

Use this skill whenever adding, changing, or auditing maps, platforms, ropes, pits, rafts, tide pads, chests, dungeon rooms, or world atlas nodes.

## Core Level Design Rules

1. **Standard Vertical Tiers (No Ranger-Only Skyhop Routes)**
   `GROUND = 430` and `GRAV = 1800`. Standard ledges step by `85 px` (`345, 260, 175, 90, 5, -80, ...`), well within a single normal jump (`~110 px`). Every portal, chest, and dungeon beacon must be reachable by **Knight, Ranger, and Mage** without Skyhop.
2. **Clear Hidden-Passage Rules (`sinks`)**
   Every `sink` entry must sit over a `pit`, target a map marked `hidden: true`, and keep the drop below any raft hatch (`DECK.y - 96`) unobstructed by solid platforms.
3. **Arena & Retry Discipline**
   Any boss map with `arena` must define `arena < w`, a valid `retry` destination `[mapId, x]`, and at least one boss spawn inside `[arena, w]`.
4. **Dungeon Room Contract**
   Dungeon rooms set `room: '<dungeonId>'`, chain via `door: true` portals, and seal the exit until `waves` and/or `beacons` clear (unless `clear: false`).
5. **World Atlas Sync**
   Every open-world map has one entry in `REGIONS` (`ui.js`): its sheet, its spot and its emblem; a gate into another region also needs that region's `exits` entry. The atlas draws its roads from `MAPS` portals, so never list a connection by hand. Hidden maps stay absent from the atlas and travel list until the hero discovers them (`p.seen`). The layout test in `test.js` fails when two marks touch or two roads cross.

## Verification Workflow

1. Run the automated geometry auditor:
   ```bash
   node .agents/skills/leafbound-level-design/scripts/audit_maps.mjs
   ```
2. Fix any hard errors (broken portals, unreachable elevated objectives, invalid sinks or arenas).
3. Consult [geometry-rules.md](./references/geometry-rules.md) when designing vertical climbs, raft crossings, or tide cycles.
4. Run `git diff --check && node test.js && node tools/bench.js --story && node tools/bench.js` before committing.
