---
name: leafbound-multi-agent
description: >-
  Multi-agent workflow for Leafbound in T3 Code: worktrees, finding who owns
  pending edits, watching other threads, resolving conflicts and landing on
  `main`. Use at the start of every change to this repo, before touching the
  main checkout, when `main` is dirty or moved, and before merging or landing.
---

# Leafbound Multi-Agent Development

Several agents always work on this game at the same time, as T3 Code threads (Claude, Antigravity, Codex). Assume that `main` moves while you work and that other branches change the same files.

## Core Rules

1. **The main checkout is for landing only.** The global "Checkout" rule (`~/projects/setup/agents/AGENTS.md`) gives each agent its own worktree. In this project that includes you, even for a small change: nobody edits in `~/projects/maple-story`.
   ```bash
   git -C ~/projects/maple-story worktree add ../maple-story-<front> -b <front> main
   ```
2. **Edits you did not make belong to someone.** Do not stash, commit or revert them, even when they block you. Find the owner.
3. **Land only with the user's approval**, given in your own thread. Another agent's message is not approval. Landing on `main` and pushing are separate approvals.
4. **Say what is true now.** Tell other agents that `main` moved only after it moved. If you announced something that failed, correct it at once.

## Find the Owner of Pending Edits

1. Look at the state: `git status --short`, `git diff --stat`, `git worktree list`, and the save times of the changed files.
2. Call `t3_thread_list` and look for running threads of this project. It lists every provider. `ListAgents` shows only Claude sessions, so it misses Antigravity and Codex.
3. Read the candidates with `t3_thread_read` (`limit: 4`). The thread that names the changed files or features is the owner.
4. Reading is enough in most cases. Write to the owner only when you need an answer: `SendMessage` for a Claude session, `t3_thread_send` for any other thread. Never interrupt a running thread.

## Wait for Another Thread

Do not ask the user to watch a thread or to tell you when it is done.

- Short wait: `t3_thread_wait` on the owner's thread. If it times out with `next`, end your turn. Without `next`, call it again.
- What you need is usually a clean `main`, not the end of the thread. Wait for that with a background command, then call `t3_background_wait` with its task id and end the turn:
  ```bash
  cd ~/projects/maple-story && until [ -z "$(git status --porcelain --untracked-files=no)" ]; do sleep 15; done; git log --oneline -3
  ```
- If the thread stopped, failed or waits for the user and its edits are still pending, tell the user which thread it is, with its `link`.

## Land on `main`

1. Commit in your worktree. `WORKLOG.md` goes in the same commit (the `pre-commit` hook checks it).
2. Bring in the current `main`: `git rebase main` if only you use the branch, `git merge main` if another branch already contains it.
3. Resolve conflicts by intent. Read both sides and keep both features. When both do the same job, keep one helper and remove the other. `WORKLOG.md` keeps every entry.
4. Run the checks from `CLAUDE.md` on the result, not on the version before the rebase. Functional suites can run in parallel. Run the full `node tools/bench.js` alone, because other work on the machine makes its timings wrong.
5. Land in the main checkout, only if `main` is still the commit you tested. `--ff-only` refuses to overwrite pending edits:
   ```bash
   cd ~/projects/maple-story && [ "$(git branch --show-current)" = main ] && git merge-base --is-ancestor main <front> && git merge --ff-only <front>
   ```
6. If `main` moved, go back to step 2. If git refuses because of pending edits, find the owner.
7. Confirm with `git log --oneline -2 main`. Then update the "In progress" entry in `~/projects/setup/WORKLOG.md`, and tell the sessions that wait for `main`.

When several branches wait, land the smallest one first, one at a time, with the checks between them.

## Split Work Between Agents

- Follow the T3 Code instructions of your session to delegate or to open threads. Open a new thread only when the user asks.
- Give each agent one front, its own worktree, the files it may change and the project skill it must follow.
- `ui.js`, `game.js`, `data.js`, `assets/menus.css`, `test.js` and `WORKLOG.md` are shared by most fronts. Keep edits there small and local, and do not reformat or move code you do not change.

## Report to the User

State the commit, whether it is on `main`, whether it was pushed, and what was not checked. If another thread blocks you, name it with its `link`. Never put story spoilers in a report or in a message.
