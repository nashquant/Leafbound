# Leafbound · Agent Collaboration Rules

Multiple agents and contributors work on this repository in parallel. Follow these rules on every session.

## 1. Worktree & Branch Isolation

- **One agent per worktree.** Never edit files in another agent's checkout.
  - Engineering / strategy (Fable): `~/projects/maple-story` on branch `next`.
  - Art / UI / creative design (Astra): `~/projects/maple-story-art` on branch `astra-art`.
  - Any additional agent or parallel task must use its own dedicated worktree and branch (`git worktree add`).
- **Start every round by checking state first:** run `git status -sb` and `git log -n 5 --oneline` in your own worktree before touching git refs or files.
- **Sync non-destructively:** use `git merge --ff-only next` (only when your working tree is clean) or `git merge next`. Never rewrite shared local branches.

## 2. Never Destroy Uncommitted or Another Agent's Work

- **NEVER run destructive git commands without explicit owner approval:**
  - `git reset --hard`
  - `git checkout -- <path>` / `git restore` on dirty files you did not write
  - `git clean -fd`
  - `git push --force` / `--force-with-lease`
  - `git branch -D` on unmerged branches
- **If you enter a worktree that already has uncommitted edits or unmerged commits:**
  1. **STOP and preserve them first.** Save them to a dedicated backup branch (e.g. `git checkout -b wip/<name>-<date> && git add -A && git commit -m "WIP backup"`) or `git stash push -u -m "..."` before doing anything else.
  2. Never assume dirty files are safe to discard, even if another branch has similar features.
  3. Tell the owner what was already in the working tree if you had to set it aside.

## 3. Ownership Boundaries

- **Creative / Art / UI agents** own sprites, animations, backdrops, visual effects, icons, HUD, and menu layouts (`sprites.js`, `heroes.js`, `scene.js`, `dungeons/scenes.js`, `effects.js`, `draw.js`, `ui.js`, `assets/menus.css`, `preload.js`).
- **Engineering / Strategy agents** own map geometry (`plats`, `ropes`, `chests`, `portals`, `spawns`, `pits`), monster numbers, combat rules, balance, and story lines (`LORE.md`, `story.js`, `BACKLOG.md`).
- Read `ASTRA_BRIEF.md`, `FABLE_BRIEF.md`, `WORKLOG.md`, and `BACKLOG.md` before starting a round.

## 4. Language, Spoilers & Verification

- **Everything in English, always** in code, comments, commit messages, and `WORKLOG.md`.
- **No story spoilers in chat replies.** The owner wants to discover the plot by playing.
- **Zero external runtime dependencies.** All art is original and drawn in code.
- Before committing, run:
  - `git diff --check`
  - `node test.js`
  - `node dungeons/test.js`
  - `node tools/bench.js --menus` and `node tools/bench.js --story` (for UI/story changes)
  - `node tools/bench.js` (for rendering/asset changes)
