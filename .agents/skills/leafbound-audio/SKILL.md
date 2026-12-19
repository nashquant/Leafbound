---
name: leafbound-audio
description: >-
  Procedural WebAudio music, biome ambience, and SFX standard for Leafbound
  (`audio.js`, `SFX` in `game.js`). Use whenever composing or editing tunes, scales,
  map-to-tune assignments, ambient sound beds, or synthesized sound effects.
---

# Leafbound Procedural Audio & Music Standard

Leafbound synthesizes 100% of its music, biome ambience, and SFX in WebAudio (`audio.js` and `SFX` in `game.js`) — zero external audio files.

## Core Audio Rules

1. **8-Bar × 8-Step Tune Grammar (`TUNES` in `audio.js`)**
   Every tune uses a valid `scale` (`major`, `minor`, `dorian`), `chords.length === 8`, and `mel` containing exactly `64` space/pipe-separated tokens (integer scale degree, `-` hold, or `.` rest).
2. **Complete Map Coverage**
   Every `MAPS[id]` entry must resolve via `MAP_TUNE[id] || map.tune` to an existing `TUNES` key, and every `map.theme` must resolve to an `AMBIENT` entry whose `ev[0]` exists in `AMB_SOUND`.
3. **Valid `SFX` Targets**
   Every `sfx('<name>')` call across game scripts must reference a key present in `SFX` (`game.js`).
4. **Ear Comfort & Master Mix**
   Keep `lead: 'square'` soft (`<= 0.03` gain), reserve `echo` (`0.2..0.55`) for cavernous/forest/coastal moods, and avoid harsh high-frequency sustained tones.

## Verification Workflow

1. Run the audio integrity auditor:
   ```bash
   node .agents/skills/leafbound-audio/scripts/audit_audio.mjs
   ```
2. Consult [audio-grammar.md](./references/audio-grammar.md) for token syntax, biome mood presets, and `SFX` tuple format.
3. Run `git diff --check && node test.js` before committing.
