# Leafbound Boss Architecture Reference

Key contracts from `encounters.js`, `story.js`, `monsters.js`, `preload.js`, and `px.js`.

## 3-Phase Boss Engine (`encounters.js`)

- `bossPhase(m)`: `1` (`> 70%` HP), `2` (`35%..70%` or Deep Run), `3` (`<= 35%` HP).
- `bossSpdMult(m)`: `[1, 1.22, 1.48][bossPhase(m) - 1]`.
- `BOSS_ADDS[bossId]`: array of 3 thematic monster types spawned at `0.55×` HP on phase transitions and every `15s / 12s / 9s` (capped at `2` adds in Phases I–II, `3` in Phase III; cleaned up automatically when the boss dies).
- **Anti-camping (`ledgeZap`):** standing on an elevated arena platform for `2.3s / 1.9s / 1.5s` spawns a telegraphed `Ledge Strike!` hazard on that platform.

## `RITES` Lifecycle (`story.js`)

- `riteShut(m)`: closes vulnerable window, enables ward/pattern state.
- `ritePhase(m, phase, duration, cueText)`: sets `m.seal.phase`, countdown `left`/`duration`, and top banner cue text.
- `riteOpen(m, duration, cueText)`: opens vulnerable burst window (`open`).
- `enraged(m)`: true at `<= 50%` HP or in a Deep Run.

## Bitmap `FONT` Character Rules (`px.js`)

Strings painted via `ptxt()` (boss cues, damage callouts, HUD badges, map labels) silently skip missing glyphs. Always stick to:
- Letters `A-Z`, `a-z`, digits `0-9`
- Punctuation/symbols in `FONT`: `! ? . , : + - / ' ( ) % × ↑ ◆ ★ · ▲ ▼ ← →`
- Never use `&`, `’`, `“`, `”`, `—`, or accented letters inside `ptxt()` strings.
