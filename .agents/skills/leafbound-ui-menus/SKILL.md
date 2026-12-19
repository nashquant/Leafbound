---
name: leafbound-ui-menus
description: >-
  DOM menu layout, enamel HUD, `data-pic` sprite badges, keyboard navigation, and
  zero-overflow verification standard for Leafbound (`ui.js`, `assets/menus.css`,
  `draw.js`, `coast.js`). Use whenever adding, editing, or auditing any menu screen,
  HUD panel, dialog box, or world atlas UI.
---

# Leafbound UI & Menus Standard

Use this skill whenever adding, changing, or auditing DOM menus (`ui.js`, `assets/menus.css`), enamel HUD elements (`draw.js`, `coast.js`), or `data-pic` sprite thumbnails.

## Core UI & Menu Rules

1. **Zero Overflow at `1280×754`**
   Every menu screen's `.body` must fit cleanly (`scrollHeight <= clientHeight + 1` and `scrollWidth <= clientWidth + 1`). Never ship a change that breaks `tools/bench.js --menus` or `tools/bench.js --story`.
2. **Safe Static Markup & Keyboard Flow**
   Build menus only from `data.js` / game state (never raw user HTML). Preserve `Enter` confirmation, `Esc` closing, arrow-key/tab focusability, and live `onclick` selectors used by `tools/menus.js`.
3. **Crisp `data-pic` Canvases & Enamel Palette**
   Render icons/portraits/doors through `paint(root)` (`data-pic="kind:id:..."`) and reuse the shared CSS tokens (`--u`, `--gold`, `--mint`, `--muted`, `.bounty`, `.huntGrid`, `.dungeonGrid`) in `assets/menus.css`.
4. **Bitmap `FONT` Discipline on Canvas HUD**
   Any text drawn via `ptxt()` on canvas HUD/labels must stick strictly to characters supported by `FONT` in `px.js`.
5. **Visual Check Mandatory**
   Always render modified screens with [render_menus.mjs](./scripts/render_menus.mjs) and open the resulting PNGs to inspect spacing, alignment, truncation, and sprite scale.

## Verification Workflow

1. Render and measure menus:
   ```bash
   node .agents/skills/leafbound-ui-menus/scripts/render_menus.mjs --out-dir /tmp/leafbound-menus hunts world forge bag
   ```
2. Check [menu-rules.md](./references/menu-rules.md) for screen IDs, panel widths, and `data-pic` formats.
3. Run `git diff --check && node tools/bench.js --menus && node tools/bench.js --story` before committing.
