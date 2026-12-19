---
name: leafbound-boss-design
description: >-
  Boss encounter architecture, 3-Phase Boss Engine, RITES state machines, telegraphs,
  bitmap FONT glyph safety, preload wiring, and reward hooks for Leafbound
  (`encounters.js`, `story.js`, `monsters.js`, `gear.js`, `preload.js`, `draw.js`).
  Use whenever creating, reworking, or auditing any boss fight.
---

# Leafbound Boss Design & Readiness Standard

Use this skill whenever adding, reworking, or auditing a boss encounter, phase escalation, add spawn table, arena hazard, telegraph cue, or signature loot drop.

## Core Boss Design Rules

1. **Two Distinct Mechanics Minimum (Zero Passive Bags)**
   Every boss needs at least two interactive mechanics (e.g., flankable front armor, destructible pylons, deflectable orbs, sliding ice, safe-ring positioning, or jump-check swells) — never invulnerable-shield waiting games or static punching bags.
2. **3-Phase Boss Engine Integration (`encounters.js`)**
   Combat bosses belong in `BOSS_ADDS` so `tickBossEngine()` drives Phase I/II/III (`100% / 70% / 35%`), speed escalation (`1.0 / 1.22 / 1.48×`), thematic recurrent adds, and anti-platform-camping `ledgeZap`.
3. **Strict Bitmap `FONT` Safety on Combat Cues**
   Every string passed to `ritePhase()`, `riteOpen()`, `cue()`, or `floatText()` must use **only characters defined in `FONT` (`px.js`)**. Avoid `&`, curly apostrophes (`’`), and em-dashes (`—`) — use straight ASCII `'`, `-`, and `and`.
4. **Preload & Telegraph Completeness**
   Wire every boss pose (`''`, `'tele'`, `'open'`, `'charge'`, `'plate2'`, `'plate1'`, `'fly'`, `'daze'`, `'sleep'`) in `preload.js`, and give crisp visual/motion cues in `bossMotion()` (`monsters.js`) and `drawRite()` (`draw.js`).

5. **One Signature per Combat Boss (`combat.js`)**
   Every boss in `BOSS_ADDS` has an entry in `SIGNATURES` (`name`, `rule`, `start`, `update`), a `NEUTRAL` check that says when it may begin, and a drawing in `SIGNART` (`combatart.js`). It tests place, memory or timing, not only an interrupt. `test.js` plays each one twice: the `ANSWER` script that follows the cue must win without a hit, and a hero who stands still must not win.

## Verification Workflow

1. Run the boss readiness auditor:
   ```bash
   node .agents/skills/leafbound-boss-design/scripts/audit_bosses.mjs
   ```
2. Review missing `BOSS_ADDS`, signature drops, `preload.js` poses, and any unsupported bitmap font glyph in cues.
3. Consult [boss-architecture.md](./references/boss-architecture.md) for the `RITES` and `BOSS_ADDS` architecture.
4. Run `git diff --check && node test.js && node tools/balance.js --duels` before committing.
