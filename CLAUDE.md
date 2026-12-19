# Leafbound — Agent Instructions

## Cross-Agent Skills

Read and follow the matching skill before starting work (canonical files live under `.agents/skills/`, symlinked under `.claude/skills/` for Claude Code discovery):

| Skill | Path | Bundled Script | When to Use |
| --- | --- | --- | --- |
| `leafbound-multi-agent` | `.claude/skills/leafbound-multi-agent/SKILL.md` | — | Every change to this repo. Worktrees, owners of pending edits, waiting for other T3 threads, conflicts, and landing on `main`. |
| `leafbound-sprite-art` | `.claude/skills/leafbound-sprite-art/SKILL.md` | `render_sheet.mjs` | Creating, reworking, or polishing any monster, boss, NPC, familiar, or character sprite (`sprites.js`, `heroes.js`, `dungeons/art.js`, `wrecks.js`). Mandatory 2-pass visual loop. |
| `leafbound-balance` | `.claude/skills/leafbound-balance/SKILL.md` | `audit_balance.mjs` | Adjusting class stats, skills, traits, XP curves, boss/mob HP or ATK, difficulty multipliers, loot/forge costs, or progression pacing (`data.js`, `game.js`, `builds.js`, `paths.js`, `gear.js`, `encounters.js`). |
| `leafbound-animation` | `.claude/skills/leafbound-animation/SKILL.md` | `render_anim.mjs` | Authoring or polishing frame cycles, attack arcs, telegraphs, hit-stop, screen shake, trails, or skill/ambient VFX (`heroes.js`, `dungeons/art.js`, `sprites.js`, `effects.js`, `draw.js`, `game.js`). |
| `leafbound-level-design` | `.claude/skills/leafbound-level-design/SKILL.md` | `audit_maps.mjs` | Creating, editing, or auditing maps, platforms, ropes, pits, rafts, tides, hidden sinks, chests, dungeon rooms, or world atlas placement (`data.js`, `game.js`, `ui.js`). |
| `leafbound-boss-design` | `.claude/skills/leafbound-boss-design/SKILL.md` | `audit_bosses.mjs` | Creating, reworking, or auditing boss encounters, `RITES`, `BOSS_ADDS`, phase transitions, `FONT`-safe cues, preload wiring, or signature drops (`encounters.js`, `story.js`, `monsters.js`, `gear.js`, `preload.js`). |
| `leafbound-ui-menus` | `.claude/skills/leafbound-ui-menus/SKILL.md` | `render_menus.mjs` | Adding, editing, or auditing DOM menus, enamel HUD, `data-pic` sprite badges, keyboard navigation, or overflow checks (`ui.js`, `assets/menus.css`, `draw.js`, `coast.js`). |
| `leafbound-audio` | `.claude/skills/leafbound-audio/SKILL.md` | `audit_audio.mjs` | Composing or auditing procedural WebAudio tunes, scales, map bindings, ambient beds, or `SFX` synthesis (`audio.js`, `game.js`). |

## Core Project Constraints

- Dependency-free classic browser JS loaded directly from `index.html` — no build step, frameworks, or npm packages.
- All art and audio are original and synthesized in code (`px.js`, `audio.js`, `SFX`) — no external assets or MCPs.
- Code, comments, commit messages, and `WORKLOG.md` are strictly in English.
- **Never reveal story plot spoilers in chat.** Keep plot twists and dialogue inside `LORE.md` and `story.js`.
- **Never run `git reset --hard` or delete untracked files.** Preserve uncommitted work in every worktree.

## Verification

- Always run `git diff --check && node test.js` after code or sprite changes.
- Run the matching checks before finishing: `node dungeons/test.js` (`dungeons/`), `node server/test.js` (`server/`), `node tools/accounts.js` (accounts/saves), `node tools/bench.js --menus` (`ui.js`/CSS), `node tools/bench.js --story` (story/dialog), `node tools/balance.js --duels` (balance), and `node tools/bench.js` (full map/perf benchmark).
