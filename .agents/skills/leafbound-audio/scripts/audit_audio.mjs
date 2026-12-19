#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = process.cwd();
const files = ['data', 'gear', 'game', 'paths', 'encounters', 'builds', 'elements', 'story', 'quests', 'combat', 'audio'];
for (const f of files) {
  if (!fs.existsSync(path.join(repoRoot, `${f}.js`))) {
    console.error(`Expected Leafbound ${f}.js in cwd (${repoRoot})`);
    process.exit(1);
  }
}

const source = files.map(f => fs.readFileSync(path.join(repoRoot, `${f}.js`), 'utf8')).join('\n');
const noopStore = { getItem: () => null, setItem() {}, removeItem() {} };
const g = new Function('localStorage', `${source}
  return { SCALES, TUNES, MAP_TUNE, AMBIENT, AMB_SOUND, MAPS, SFX };
`)(noopStore);

const errors = [];
const warnings = [];

// 1. Validate every tune in TUNES
for (const [id, T] of Object.entries(g.TUNES)) {
  if (!g.SCALES[T.scale]) errors.push(`TUNES.${id}: invalid scale '${T.scale}'`);
  if (!Array.isArray(T.chords) || T.chords.length !== 8) errors.push(`TUNES.${id}: expected 8 chords, got ${T.chords?.length}`);
  const tokens = String(T.mel || '').trim().split(/[ |]+/).filter(Boolean);
  if (tokens.length !== 64) errors.push(`TUNES.${id}: expected 64 melody tokens, got ${tokens.length}`);
  const bad = tokens.filter(tok => tok !== '-' && tok !== '.' && !/^-?\d+$/.test(tok));
  if (bad.length) errors.push(`TUNES.${id}: invalid token(s) ${JSON.stringify(bad)}`);
  if (T.drum != null && ![0, 1, 2].includes(T.drum)) warnings.push(`TUNES.${id}: unexpected drum=${T.drum}`);
}

// 2. Validate every map resolves to a valid tune & ambient bed
for (const [id, m] of Object.entries(g.MAPS)) {
  const tuneId = g.MAP_TUNE[id] || m.tune;
  if (!tuneId || !g.TUNES[tuneId]) errors.push(`MAPS.${id}: unresolved tune '${tuneId}'`);
  const amb = g.AMBIENT[m.theme];
  if (!amb) errors.push(`MAPS.${id}: missing AMBIENT entry for theme '${m.theme}'`);
  else if (!g.AMB_SOUND[amb.ev?.[0]]) errors.push(`MAPS.${id}: AMBIENT.${m.theme} references missing AMB_SOUND '${amb.ev?.[0]}'`);
}

// 3. Scan static sfx('...') calls across all root & dungeons/*.js files
const jsFiles = fs.readdirSync(repoRoot).filter(f => f.endsWith('.js')).map(f => path.join(repoRoot, f));
const dungDir = path.join(repoRoot, 'dungeons');
if (fs.existsSync(dungDir)) {
  for (const f of fs.readdirSync(dungDir).filter(x => x.endsWith('.js'))) jsFiles.push(path.join(dungDir, f));
}
const sfxUsed = new Set();
const sfxRe = /\bsfx\(\s*(['"])([^'"]+)\1/g;
for (const fp of jsFiles) {
  const src = fs.readFileSync(fp, 'utf8');
  let m;
  while ((m = sfxRe.exec(src))) {
    const key = m[2];
    sfxUsed.add(key);
    if (!Object.hasOwn(g.SFX, key)) {
      const rel = path.relative(repoRoot, fp);
      const line = src.slice(0, m.index).split('\n').length;
      errors.push(`${rel}:${line} calls unknown sfx('${key}')`);
    }
  }
}

console.log('=== LEAFBOUND AUDIO AUDIT ===');
console.log(`TUNES: ${Object.keys(g.TUNES).length} · AMBIENT themes: ${Object.keys(g.AMBIENT).length} · SFX defined: ${Object.keys(g.SFX).length} · SFX called statically: ${sfxUsed.size}`);
console.log(`Errors: ${errors.length} · Warnings: ${warnings.length}`);
for (const w of warnings) console.log('  WARN:', w);
for (const e of errors) console.log('  ERROR:', e);
if (errors.length) process.exit(1);
console.log('OK: all tunes, map bindings, ambient themes, and static sfx() calls are valid.');
