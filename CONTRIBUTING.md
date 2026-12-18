# Contributing to Leafbound

Thanks for helping. This file says how to propose a change and how it gets merged.

## Who decides

- @nashquant maintains the project. Only the maintainer approves and merges pull requests.
- `main` is protected. Every change from a contributor goes through a pull request and needs the maintainer's approval.
- Reviews from other people are welcome, but they do not count toward the merge.

## Before you start

- For anything larger than a small fix, open an issue first and describe the idea. Wait for a reply before you put in hours of work.
- One pull request does one thing. A new skill, a bug fix and a balance pass are three pull requests.
- The game stays dependency-free: no build step, no npm packages, no frameworks. It must run by opening `index.html`.
- Art is drawn in code. Do not add image, audio or font files without asking first.
- Only contribute work you made yourself, or work under a license that allows it. Do not copy art, music, names or text from existing games.
- By opening a pull request, you agree to license your contribution under the MIT License in `LICENSE`.

## Workflow

1. Fork the repository and create a branch from `main` (for example `fix-rope-jump` or `add-ice-cave`).
2. Make the change. Follow the style of the code around it: small functions, plain browser JavaScript, content in the `data.js` tables.
3. Run the checks below.
4. Open a pull request against `main` and fill in the template.
5. Answer review comments with new commits on the same branch. Do not force-push after a review starts, so the history of the review stays readable.
6. The maintainer resolves every review thread, approves and merges. Pull requests are usually squash-merged.

## Checks

Every pull request must pass:

```sh
node test.js
```

Run the extra checks that match your change. The README section "Checks" describes each one.

| You changed | Also run |
| --- | --- |
| Sprites in `dungeons/` | `node dungeons/test.js` |
| Menus or `ui.js` | `node tools/bench.js --menus` |
| Story text | `node tools/bench.js --story` |
| Combat numbers or balance | `node tools/balance.js --duels` |

Play the change in a browser too. Add screenshots for any change you can see.

## Style

- Code, comments, commit messages and game text are in English.
- Commit messages: a short imperative subject, for example `Fix double jump off ropes`.
- Comment only what the code cannot show: the reason, not the action.
- Update `README.md` when you change controls, files or checks.
- Do not edit `WORKLOG.md`, `*_BRIEF.md` or `LORE.md`. The maintainer keeps them.

## Bugs and ideas

Open an issue. For a bug, include the steps, what you expected, what happened, the browser and any console errors.

## Security

Do not open a public issue for a security problem. Use "Report a vulnerability" in the repository's Security tab.

## Conduct

Be kind and specific. Criticize the change, not the person. The maintainer may close pull requests or issues, or block users, who ignore this.
