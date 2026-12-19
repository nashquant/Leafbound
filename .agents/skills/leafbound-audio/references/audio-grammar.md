# Leafbound WebAudio Grammar & Presets

Exact specification from `audio.js` and `SFX` in `game.js`.

## Scales (`SCALES`)

- `major`: `[0, 2, 4, 5, 7, 9, 11]` (bright towns & meadows)
- `minor`: `[0, 2, 3, 5, 7, 8, 10]` (caves, storms, bosses, dungeons)
- `dorian`: `[0, 2, 3, 5, 7, 9, 10]` (ancient woods, kelp forests, bilges)

## `TUNES[id]` Format

```js
id: {
  bpm: 84,           // 70..88 calm/deep, 100..126 exploration/town, 130..155 ridge/boss
  key: 293.66,       // Hz of scale degree 0
  scale: 'dorian',   // major | minor | dorian
  lead: 'triangle',  // sine | triangle | square
  drum: 0,           // 0 none | 1 soft | 2 driving
  echo: 0.25,        // optional 0..1 wet delay send
  chords: [0, 3, 0, 6, 0, 3, 4, 0], // exactly 8 bar roots
  mel: '4 - - 2 4 - 7 -|...'        // 8 bars separated by '|', 8 steps each = 64 tokens
}
```

Melody tokens: integer scale degree (`0` root, `7` octave up, negative allowed), `-` hold previous note, `.` rest.

## `AMBIENT[theme]` & `AMB_SOUND`

`{ air: [filterHz, gain], ev: [soundId, meanSeconds] }` where `soundId` is one of `bird`, `cricket`, `drip`, `gust`, `thunder`.

## `SFX[name]` Tuple (`game.js`)

`[oscType, startHz, endHz, durationSec, volume]` (e.g. `'sine' | 'triangle' | 'square' | 'sawtooth'`, ramping pitch exponentially from `startHz` to `endHz`).
