# Leafbound — Agent Instructions

## Sprite & Art Standard

For ANY task creating, reworking, or polishing a monster, boss, NPC, familiar, or character sprite (`sprites.js`, `heroes.js`, `dungeons/art.js`, `wrecks.js`), read and follow `.claude/skills/leafbound-sprite-art/SKILL.md` (canonical source: `.agents/skills/leafbound-sprite-art/SKILL.md`), including its bundled `render_sheet.mjs` studio comparison script and mandatory 2-pass visual review loop.

## Core Project Constraints

- Dependency-free classic browser JS loaded directly from `index.html` — no build step, frameworks, or npm packages.
- All art is original and painted procedurally with `px.js` (no external assets or MCPs).
- Code, comments, commit messages, and `WORKLOG.md` are strictly in English.
- **Never reveal story plot spoilers in chat.** Keep plot twists and dialogue inside `LORE.md` and `story.js`.
- **Never run `git reset --hard` or delete untracked files.** Preserve uncommitted work in every worktree.

## Verification

- Always run `git diff --check && node test.js` after code or sprite changes.
- Run the matching checks before finishing: `node dungeons/test.js` (`dungeons/`), `node server/test.js` (`server/`), `node tools/accounts.js` (accounts/saves), `node tools/bench.js --menus` (`ui.js`/CSS), `node tools/bench.js --story` (story/dialog), and `node tools/bench.js` (full map/perf benchmark).
