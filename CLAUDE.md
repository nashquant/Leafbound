# Leafbound — Agent Instructions

## Cross-Agent Skills

Read and follow the matching skill before starting work (canonical files live under `.agents/skills/`, symlinked under `.claude/skills/` for Claude Code discovery):

| Skill | Path | When to Use |
| --- | --- | --- |
| `leafbound-sprite-art` | `.claude/skills/leafbound-sprite-art/SKILL.md` | Creating, reworking, or polishing any monster, boss, NPC, familiar, or character sprite (`sprites.js`, `heroes.js`, `dungeons/art.js`, `wrecks.js`). Includes `render_sheet.mjs` and the mandatory 2-pass visual loop. |
| `leafbound-balance` | `.claude/skills/leafbound-balance/SKILL.md` | Adjusting class stats, skills, traits, XP curves, monster/boss HP or ATK, difficulty multipliers, loot/forge costs, or progression pacing (`data.js`, `game.js`, `builds.js`, `paths.js`, `gear.js`, `encounters.js`). Includes `audit_balance.mjs`. |
| `leafbound-animation` | `.claude/skills/leafbound-animation/SKILL.md` | Authoring or polishing frame cycles, attack arcs, telegraphs, hit-stop, screen shake, trails, or skill/ambient VFX (`heroes.js`, `dungeons/art.js`, `sprites.js`, `effects.js`, `draw.js`, `game.js`). Includes `render_anim.mjs`. |

## Core Project Constraints

- Dependency-free classic browser JS loaded directly from `index.html` — no build step, frameworks, or npm packages.
- All art is original and painted procedurally with `px.js` (no external assets or MCPs).
- Code, comments, commit messages, and `WORKLOG.md` are strictly in English.
- **Never reveal story plot spoilers in chat.** Keep plot twists and dialogue inside `LORE.md` and `story.js`.
- **Never run `git reset --hard` or delete untracked files.** Preserve uncommitted work in every worktree.

## Verification

- Always run `git diff --check && node test.js` after code or sprite changes.
- Run the matching checks before finishing: `node dungeons/test.js` (`dungeons/`), `node server/test.js` (`server/`), `node tools/accounts.js` (accounts/saves), `node tools/bench.js --menus` (`ui.js`/CSS), `node tools/bench.js --story` (story/dialog), `node tools/balance.js --duels` (balance), and `node tools/bench.js` (full map/perf benchmark).
