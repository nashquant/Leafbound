# Leafbound Balance Formulas & Reference

Exact equations extracted from `data.js`, `game.js`, `builds.js`, `paths.js`, and `encounters.js`.

## 1. Leveling & XP Curve

- `xpNeed(l) = Math.round(10 + 8 * l ** 1.7)` (`game.js:25`)
- Key thresholds: `WEST_LVL = 15`, `FINISHER_LVL = 15`, `ADV_LVL = 30`, `TRAIT_LVL = 40`, `COAST_LVL = 55`, `MAX_LVL = 60` (`data.js`).
- `SKILL_MAX = 8`; players gain `+1 SP` per level (`p.sp = p.lvl - 1` budget shared between skills and talents).

## 2. Base Classes, Paths, Forms & Finishers

| Class | `hp: [base, /lvl]` | `mp: [base, /lvl]` | `atk: [base, /lvl]` | `cd` (s) | Ability (`Z` / `↑↑`) |
| --- | --- | --- | --- | --- | --- |
| `knight` | `[60, 14]` | `[20, 3]` | `[9, 2.2]` | `0.36` | Brace (`70%` front cut, `0.22s` deflect window -> `+50%` riposte) |
| `ranger` | `[45, 10]` | `[30, 5]` | `[8, 2.0]` | `0.42` | Skyhop (air double jump) |
| `mage` | `[38, 8]` | `[50, 9]` | `[7, 2.4]` | `0.50` | Gather (`3s` channel -> `+15% MP/s`, `+35%` dmg Surge for `8s`) |

- **Advancement multiplier:** `adv = p.adv ? 1.1 : 1` multiplies both `maxHp` and `atk` (`game.js:109-114`).
- **Path skill power overrides (`paths.js`):**
  - `assassin`: `power: { V: 0.68 }`, basic attack `0.24s` cd × `0.78` mult.
  - `warlock`: `power: { C: 0.6, B: 0.45 }`.
- **Weapon Forms (`builds.js:68-72`):**
  - Balanced: `delay 1.0`, `damage 1.0`, `reach 1.0`
  - Swift: `delay 0.6`, `damage 0.7`, `reach 0.8`
  - Heavy: `delay 1.5`, `damage 1.45`, `reach 1.3`
- **3rd-chain finisher:** `FINISH.mult = 1.5`, `reach 1.25`, `rest 1.3`, `push 1.8`.
- **Dash dodge:** `EVADE.time = 0.16s`, `distance = 112`, `window = 0.55s`, `bonus = +50%` on `X` (`key: 'D'`).
- **Skill damage:** `skillMult(sk, lv) = sk.base + sk.per * (lv - 1)`. Note slot key `'D'` maps to keyboard `KeyX`.

## 3. Player Stat Equations & Subtractive Armor

From `calcStats(p)` (`game.js:108-120`):

- `maxHp = round((hp0 + hp1 * lvl + gearStat(hat) + affix.hp + 8 * vitality) * (1 + (hpPct + setHpPct + 8 * masterCraft) / 100 + (cards.armor === 'crag' ? 0.12 : 0)) * adv)`
- `maxMp = round((mp0 + mp1 * lvl + affix.mp + 5 * insight) * (1 + mpPct / 100 + (cards.hat === 'moth' ? 0.2 : 0)))`
- `atk = (atk0 + atk1 * lvl + gearStat(weapon) + affix.atk + might) * (1 + (dmgPct + setDmgPct + affix.dmgPct + 8 * masterCraft) / 100) * adv * (cards.weapon === 'thorn' ? 1.08 : 1)`
- `def = round((gearStat(armor) + affix.def + (cards.armor === 'beetle' ? 6 : 0)) * (1 + partyDefPct / 100))`
- `crit = min(100, 5 + luck + (cards.charm === 'boar' ? 8 : 0) + gearStat(charm) + affix.crit + critPct + setCritPct + partyCrit + 2 * talents.crit)`
- `spd = 215 * (1 + 0.005 * agility + (cards.charm === 'wisp' ? 0.08 : 0) + (spdPct + setSpdPct + affix.spdPct + partySpdPct) / 100 + 0.02 * talents.stride)`

**CRITICAL — Subtractive armor (`hurtPlayer`, `game.js:178`):**

```js
dmg = Math.max(1, Math.round((atk - p.def) * reduction * (braced ? 1 - BRACE.cut : 1) * rnd(0.85, 1.15)));
```

Because `p.def` is subtracted **before** multipliers, raising `p.def` slightly can collapse field-mob damage down to `1`, and lowering `DIFF.mob` breaks threat curves immediately.

## 4. Difficulty, Wild, Elite & Dungeon Scaling

- **`DIFF` (`data.js:8-12`):**
  - Easy: `hp 0.75`, `atk 0.6`, `mob 1`, `xp 1.0`
  - Normal: `hp 1.0`, `atk 1.0`, `mob 2`, `xp 1.0`
  - Hard: `hp 1.5`, `atk 1.5`, `mob 3`, `xp 1.25`
- **`WILD` anchors (`encounters.js:540`):** `[lvl, hp, atk, xp, coins]`
  `[1, 18, 4, 6, 4]`, `[10, 110, 24, 42, 20]`, `[20, 360, 50, 140, 62]`, `[30, 400, 73, 320, 82]`, `[40, 500, 93, 490, 100]`, `[50, 600, 113, 680, 130]`, `[60, 700, 133, 870, 160]`
- **`ELITE` (Giant):** `size 1.4`, `hp 6×`, `atk 1.4×`, `xp 6×`, `coin 5×`.
- **`RUN` (Dungeons):** mob `hp 1.5×`, `atk 1.2×`; boss `hp 4×`, `atk 1.3×` along `wildCurve`; waves `1.2×`.
- **`DEEP` (Deep Run):** `hp 1.7×`, `atk 1.35×`, `coins 2×` on top of `RUN`.
- **3-Phase Boss Engine:** Phase I (`100–70%`), Phase II (`70–35%` or Deep Run start), Phase III (`<35%`).

## 5. Gear, Sets, Forge & Elements

- **`TIER_LVL`:** `[1, 3, 8, 14, 20, 26]`; **`STAR_LVL`:** `[30, 40, 50, 55]` (`★★★★` dungeon-only).
- **`GEAR` bases:** weapon `[4, 10, 18, 30, 46, 66]`, armor `[1, 4, 8, 14, 22, 32]`, hat `[10, 25, 50, 90, 140, 210]`, charm `[2, 4, 6, 9, 12, 15]`.
- **`RARITY` multipliers:** Common `1.0`, Fine `1.3`, Rare `1.7`, Epic `2.2`, Mythic `2.85`.
- **`SETS`:** 2pc stat bonuses range `+8%..+15%`; 4pc procs are tuned in `SET_FX` (`data.js:112`).
- **`FORGE`:** salvage `[1, 2, 4, 8, 16] * (tier + 1)`, refine `[10, 30, 80] * (tier + 1)` scrap + `[0.5, 1, 2] * price` coins, set piece `50 scrap + 2 crystals`.
- **Elements (`elements.js`, all numbers in `ELEM`):**
  - Chart: Fire → Frost (`water`) → Wind → Poison → Earth → Storm (`spark`) → Fire; Holy ⇄ Shadow. `matchup(att, def)` is `1`, `0` or `-1` (an element resists itself). Normal is `null` and always `0`.
  - Dealing: `mult *= elementFactor(el, m)`, resisted / plain / strong: field `0.6 / 1 / 1.5`, boss `0.5 / 0.85 / 1.6`. A Normal foe is always `1`. A move with its own element also carries the weapon's, and the better one counts (`hitElement`).
  - Taking: `reduction *= guard[k] * (1 - resist%) * bossHit`, guard `0.6 / 1 / 1.4`, `bossHit 1.08`, affix `resist` capped at `40%`. A Normal blow ignores all of it. `G.foeEl` holds the element of the foe or hazard that is acting.
  - Marks: burn `40%` ATK/s for 3 s, chill (foes at `0.65` speed, boss damage `0.9`), tailwind (`+12%` pace, `+15%` haste), storm arc `35%` or `1.1×` alone, shadow `1.2×` below half health, Venom, Stone Tremor `+35%` vs shells and wards, Solar Brand `+22%` and `2%` heal.
  - Infusion: 4 motes, `3 * (tier + 1)` scrap, `10%` of the tier price. Cleansing is free.
  - Arts (N, level 20): `ARTS` and `ART`. Base 300% + 20% per rank, 18 MP, 8 s. The cloud ticks 5 times at `26%`.
  - `tools/balance.js --duels` reports `normal`, `prepared` (the right weapon and armor) and `wrong` beside the old rows. Keep `react` at 30/30 for a plain hero: elements reward preparation, they never lock a fight.
