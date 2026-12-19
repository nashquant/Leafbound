# Leafbound Menu Screens & `data-pic` Reference

Conventions extracted from `ui.js` and `assets/menus.css`.

## Screen Width Tiers (`assets/menus.css`)

- `title`: `428 * var(--u)`
- `speak`: `446 * var(--u)` (top-aligned overlay so scene stays visible)
- `talents`, `hunts`, `armory`, `paths`: `524 * var(--u)`
- `market`, `bag`, `shop`, `skillTree`, `album`: `561 * var(--u)`
- `skills`: `567 * var(--u)`

## Screen IDs (`G.ui`)

`title`, `create`, `account`, `speak`, `skills`, `paths`, `talents`, `skillTree`, `attributes`, `bag`, `armory`, `album`, `forge`, `shop`, `market`, `hunts`, `world`, `places`, `rundoor`, `talk`.

## `data-pic` Formats (`paint(root)` in `ui.js`)

| Syntax | Source | Notes |
| --- | --- | --- |
| `hero:<cls>[:<path>:<tier>:<armor>:<skin>]` | `hero()` / `heroOf()` | Standing hero portrait, feet on bottom edge |
| `cast:<id>[:<pose>:<light>]` | `bellroot.frame()` | Story resident (`wick` uses wider `82` box) |
| `folk:<id>` | `folk()` | Town NPC |
| `card:<monId>` | `mon()` | Album card art (scaled `0.65` for bosses, `1.18` mobs) |
| `boss:<monId>` | `mon()` | Hunt board boss thumbnail (mirrored) |
| `door:<id>[:open\|sealed]` | `mineDoor` / `foundryDoor` / `portalArt` / `wreckArt.door` | Dungeon door icons (`open`, `foundry:open`, `roost:open`, `light:open`) |
| `look:<cls>:<variant>:<tier>:<armor>` | `hero()` | Night Market outfit preview |
| `gear:<slot>:<tier>[:<catalogId>]` | `gearArt()` | Equipment icon |
| `item:<itemId>` / `coin:0` / `icon:<id>` | `itemArt()` / `coinArt()` / `iconArt()` | Consumables, materials, coins, skill icons |
