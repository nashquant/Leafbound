---
name: leafbound-balance
description: >-
  Class balance, leveling curve, gear/set power budget, and boss/dungeon tuning
  standard for Leafbound (`data.js`, `game.js`, `builds.js`, `paths.js`, `gear.js`,
  `encounters.js`). Use whenever adjusting class stats, skills, traits, XP curves,
  monster/boss HP or ATK, difficulty multipliers, loot/forge costs, or progression pacing.
---

# Leafbound Balance & Progression Standard

Use this skill whenever changing class stats, skill ratios, traits, XP curves, monster/boss HP or ATK, difficulty multipliers, gear/set budgets, or economy/forge costs.

## Core Balance Pillars & Red Lines

1. **Level Cap & Milestones Stay Fixed:** `MAX_LVL = 60`, `ADV_LVL = 30`, `TRAIT_LVL = 40`, `COAST_LVL = 55`. Do not raise or shift progression caps without explicit owner approval.
2. **Exclusive Loot Boundaries:** Sets, `★★★★`, and Mythic gear stay exclusive to Dungeons and the Forge — never open-world Hunts or common town shops.
3. **Tonics Are a Resource:** Keep `TONIC_CD = 6` and percentage heals bounded so survival rewards dodging, bracing, and positioning rather than potion spam.
4. **Boss Duel Skill-Check Integrity (`tools/balance.js`):** On the deterministic 60 Hz Ram duel simulation, `ignore` mode must fail (`0/30` wins) while `react` mode must succeed cleanly (`30/30` across Knight, Ranger, and Mage).
5. **Class/Path Identity & Parity:**
   - **Knight (`paladin` / `lord`):** durable melee frontline with Brace/deflect.
   - **Ranger (`marksman` / `assassin`):** mobile ranged/burst striker with Skyhop.
   - **Mage (`archmage` / `warlock`):** fragile high-AoE caster with Gather/Surge.
   - Target single-target rotation DPS within **`±20%` of the peer median** at matching level and gear (trading durability, range, or AoE fairly so no path is dominant or unplayable).
6. **Strict Economy & Input Invariants:** Never allow `NaN`, negative quantities, or infinite-coin/scrap loops in `buy()`, `sell*()`, `salvage()`, `refine()`, or `craft()`.

## Data-Driven Tuning Workflow

1. **Capture baseline diagnostics BEFORE editing:**
   ```bash
   node .agents/skills/leafbound-balance/scripts/audit_balance.mjs
   node tools/balance.js --duels
   ```
   When changing XP curves or Lv 1–30 pacing, also run `node tools/balance.js` (includes Lv 1→30 patrol timings).
2. **Check live formulas before changing numbers:** Read [formulas.md](./references/formulas.md) — especially subtractive armor `(atk - p.def)` in `hurtPlayer()` before adjusting `DEF`, `DIFF.mob`, `WILD`, or `RUN`.
3. **Make minimal, table-driven edits** in `data.js`, `paths.js`, `builds.js`, `gear.js`, or `encounters.js`. Avoid scattering magic numbers inside combat handlers.
4. **Re-run diagnostics and compare BEFORE vs AFTER explicitly:** Quote DPS spread vs median, EHP / hits-to-KO, solo boss TTK, duel win rates, and XP-to-cap.
5. **Verify & lock invariants:** Add or update assertions in `test.js` for any new rule or economy guard, then run:
   ```bash
   git diff --check && node test.js && node dungeons/test.js && node server/test.js
   ```
