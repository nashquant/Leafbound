#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = process.cwd();
const files = ['data', 'gear', 'game', 'paths', 'encounters', 'builds', 'elements', 'story', 'quests', 'combat', 'px'];
for (const f of files) {
  if (!fs.existsSync(path.join(repoRoot, `${f}.js`))) {
    console.error(`Expected Leafbound ${f}.js in cwd (${repoRoot})`);
    process.exit(1);
  }
}

const source = files.map(f => fs.readFileSync(path.join(repoRoot, `${f}.js`), 'utf8')).join('\n');
const noopStore = { getItem: () => null, setItem() {}, removeItem() {} };
const g = new Function('localStorage', `${source}
  return { MON, BOSS_ADDS, RITES, GEAR_CATALOG, FONT };
`)(noopStore);

const preloadSrc = fs.readFileSync(path.join(repoRoot, 'preload.js'), 'utf8');
const monstersSrc = fs.readFileSync(path.join(repoRoot, 'monsters.js'), 'utf8');
const storySrc = fs.readFileSync(path.join(repoRoot, 'story.js'), 'utf8');
const encSrc = fs.readFileSync(path.join(repoRoot, 'encounters.js'), 'utf8');
const drawSrc = fs.readFileSync(path.join(repoRoot, 'draw.js'), 'utf8');
const combatSrc = fs.readFileSync(path.join(repoRoot, 'combat.js'), 'utf8');

const bosses = Object.keys(g.MON).filter(id => g.MON[id].boss).sort((a, b) => g.MON[a].lvl - g.MON[b].lvl || a.localeCompare(b));
const gearByBoss = {};
for (const [gid, meta] of Object.entries(g.GEAR_CATALOG)) {
  if (meta.boss) (gearByBoss[meta.boss] ||= []).push(gid);
}

const pad = (v, w, r = false) => r ? String(v).padStart(w) : String(v).padEnd(w);
console.log('=== LEAFBOUND BOSS READINESS MATRIX ===');
console.log(`${pad('BOSS', 12)}  ${pad('LVL', 3, true)}  ${pad('SPARE', 5)}  ${pad('RITE', 4)}  ${pad('ADDS', 4)}  ${pad('PRELOAD', 7)}  ${pad('MOTION', 6)}  DROPS`);

const advisories = [];
for (const id of bosses) {
  const b = g.MON[id];
  const hasRite = Boolean(g.RITES[id] || g.RITES[b.ai] || (id === 'quench' && g.RITES.twins));
  const hasAdds = Boolean(g.BOSS_ADDS[id]);
  const inPreload = preloadSrc.includes(`'${id}'`) || preloadSrc.includes(`'${b.ai}'`) || !['dragon', 'diver', 'harbor', 'kraken', 'twins', 'twin', 'charge', 'chartwick'].includes(b.ai);
  const hasMotion = monstersSrc.includes(`'${id}'`) || monstersSrc.includes(`'${b.ai}'`) || b.ai === 'slam' || b.ai === 'charge';
  const drops = gearByBoss[id] || [];
  console.log(`${pad(id, 12)}  ${pad(b.lvl, 3, true)}  ${pad(b.spare ? 'yes' : 'no', 5)}  ${pad(hasRite ? 'yes' : 'ai', 4)}  ${pad(hasAdds ? 'yes' : 'NO', 4)}  ${pad(inPreload ? 'ok' : 'CHECK', 7)}  ${pad(hasMotion ? 'yes' : 'base', 6)}  ${drops.join(', ') || '(none)'}`);
  if (!b.spare && !hasAdds && id !== 'quench') advisories.push(`${id}: missing from BOSS_ADDS (no phase transitions / recurrent adds / Ledge Strike)`);
  if (!drops.length && !b.spare && id !== 'quench') advisories.push(`${id}: no signature boss drops in GEAR_CATALOG`);
}

// Scan ritePhase / riteOpen / cue / floatText literal strings against FONT glyphs.
const allowed = new Set([...Object.keys(g.FONT), ' ']);
const glyphIssues = [];
const scanFiles = [['story.js', storySrc], ['encounters.js', encSrc], ['combat.js', combatSrc], ['draw.js', drawSrc]];
const patterns = [
  /ritePhase\([^,]+,[^,]+,[^,]+,\s*(['"])((?:\\.|(?!\1).)*)\1/g,
  /riteOpen\([^,]+,[^,]+,\s*(['"])((?:\\.|(?!\1).)*)\1/g,
  /floatText\([^,]+,[^,]+,\s*(['"])((?:\\.|(?!\1).)*)\1/g,
];
for (const [fname, src] of scanFiles) {
  for (const re of patterns) {
    let m;
    while ((m = re.exec(src))) {
      const str = m[2];
      const bad = [...new Set([...str].filter(ch => !allowed.has(ch)))];
      if (bad.length) {
        const line = src.slice(0, m.index).split('\n').length;
        glyphIssues.push(`${fname}:${line} unsupported glyph(s) ${JSON.stringify(bad)} in "${str}"`);
      }
    }
  }
}

console.log(`\nAdvisories (${advisories.length}):`);
for (const a of advisories) console.log('  WARN:', a);
console.log(`\nBitmap FONT Cue Check (${glyphIssues.length} issue(s)):`);
for (const gi of glyphIssues) console.log('  FONT:', gi);
if (!glyphIssues.length) console.log('  OK: all scanned ritePhase/riteOpen/floatText literals use supported FONT glyphs.');
