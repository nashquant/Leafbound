#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = process.cwd();
const files = ['data', 'gear', 'game', 'paths', 'encounters', 'builds', 'elements', 'story', 'quests', 'combat'];
for (const f of files) {
  if (!fs.existsSync(path.join(repoRoot, `${f}.js`))) {
    console.error(`Expected Leafbound ${f}.js in cwd (${repoRoot})`);
    process.exit(1);
  }
}

const source = files.map(f => fs.readFileSync(path.join(repoRoot, `${f}.js`), 'utf8')).join('\n');
const noopStore = { getItem: () => null, setItem() {}, removeItem() {} };
const g = new Function('localStorage', `${source}
  return { MAPS, MON, DUNGEONS, GROUND, DECK, TIDE };
`)(noopStore);

const { MAPS, MON, GROUND, DECK, TIDE } = g;
const MAX_STEP = 112; // single normal jump height comfort threshold (px)
const errors = [];
const warnings = [];

let openCount = 0, townCount = 0, hiddenCount = 0, dungeonCount = 0;

function surfacesFor(m) {
  const list = [{ x0: 0, x1: m.w, y: GROUND, kind: 'ground' }];
  for (const [x, y, w] of m.plats || []) list.push({ x0: x, x1: x + w, y, kind: 'plat' });
  for (const [x, w] of m.rafts || []) list.push({ x0: x, x1: x + w, y: DECK.y, kind: 'raft' });
  for (const [x, w] of m.pads || []) {
    list.push({ x0: x, x1: x + w, y: TIDE.low, kind: 'pad-low' });
    list.push({ x0: x, x1: x + w, y: TIDE.high, kind: 'pad-high' });
  }
  return list;
}

function reachableYLevels(m) {
  const surfs = surfacesFor(m);
  const ropes = m.ropes || [];
  const reached = new Set([GROUND]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const s of surfs) {
      if (reached.has(s.y)) continue;
      const byJump = [...reached].some(ry => ry >= s.y && ry - s.y <= MAX_STEP);
      const byRope = ropes.some(([rx, y0, y1]) => rx >= s.x0 - 28 && rx <= s.x1 + 28 && Math.abs(y0 - s.y) <= MAX_STEP && [...reached].some(ry => ry >= y0 - 20 && ry <= y1 + 30));
      if (byJump || byRope) { reached.add(s.y); changed = true; }
    }
    // Also allow rope-to-rope climbing reaching platforms below/above within step.
    for (const [rx, y0, y1] of ropes) {
      const fromReached = [...reached].some(ry => ry >= y0 - 24 && ry <= y1 + 30);
      if (!fromReached) continue;
      for (const s of surfs) {
        if (!reached.has(s.y) && rx >= s.x0 - 30 && rx <= s.x1 + 30 && s.y >= y0 - MAX_STEP && s.y <= y1 + 24) {
          reached.add(s.y); changed = true;
        }
      }
    }
  }
  return reached;
}

for (const [id, m] of Object.entries(MAPS)) {
  if (m.hub) townCount++;
  else if (m.room) dungeonCount++;
  else if (m.hidden) hiddenCount++;
  else openCount++;

  // 1. Validate portals
  for (const q of m.portals || []) {
    if (!MAPS[q.to]) errors.push(`${id}: portal target '${q.to}' does not exist in MAPS`);
    else if (q.tx < 0 || q.tx > MAPS[q.to].w) errors.push(`${id}: portal to '${q.to}' has out-of-range tx=${q.tx} (w=${MAPS[q.to].w})`);
  }

  // 2. Validate sinks sit inside pits and target hidden maps
  for (const s of m.sinks || []) {
    if (!MAPS[s.to]) errors.push(`${id}: sink target '${s.to}' does not exist in MAPS`);
    else if (!MAPS[s.to].hidden) errors.push(`${id}: sink target '${s.to}' is not marked hidden: true`);
    const overPit = (m.pits || []).some(([a, b]) => s.x0 >= a && s.x1 <= b);
    if (!overPit) errors.push(`${id}: sink [${s.x0}, ${s.x1}] does not lie inside any pit`);
    const hatch = m.rafts?.find(([x, w]) => x >= s.x0 && x + w <= s.x1);
    const clearFrom = hatch ? DECK.y - 96 : -Infinity;
    const blocked = (m.plats || []).some(([x, y, w]) => y >= clearFrom && x < s.x1 && x + w > s.x0);
    if (blocked) errors.push(`${id}: sink [${s.x0}, ${s.x1}] has a blocking platform below ${clearFrom}`);
  }

  // 3. Validate arena & retry
  if (m.arena != null) {
    if (m.arena <= 0 || m.arena >= m.w) errors.push(`${id}: invalid arena=${m.arena} (w=${m.w})`);
    if (!m.retry || !MAPS[m.retry[0]]) warnings.push(`${id}: arena map missing valid retry destination`);
    const bossInArena = (m.spawns || []).some(([type, , x0, x1]) => MON[type]?.boss && (x0 >= m.arena || x1 >= m.arena));
    if (!bossInArena) warnings.push(`${id}: arena map has no boss spawn inside [arena=${m.arena}, w=${m.w}]`);
  }

  // 4. Vertical reachability of chests, beacons, and elevated portals
  const levels = reachableYLevels(m);
  const checkHeight = (kind, y, x) => {
    if (y === undefined || y === GROUND) return;
    const ok = [...levels].some(ly => Math.abs(ly - y) <= 24);
    if (!ok) errors.push(`${id}: ${kind} at (${x}, y=${y}) has no vertically reachable tier from GROUND`);
  };
  for (const c of m.chests || []) checkHeight(`chest '${c.id}'`, c.y ?? GROUND, c.x);
  for (const [bx, by] of m.beacons || []) checkHeight('beacon', by, bx);
  for (const q of m.portals || []) if (q.y != null) checkHeight(`portal->${q.to}`, q.y, q.x);
}

console.log('=== LEAFBOUND MAP AUDIT ===');
console.log(`Total MAPS: ${Object.keys(MAPS).length} (towns: ${townCount}, open: ${openCount}, hidden: ${hiddenCount}, dungeon rooms: ${dungeonCount})`);
console.log(`Errors: ${errors.length} · Warnings: ${warnings.length}`);
for (const w of warnings) console.log('  WARN:', w);
for (const e of errors) console.log('  ERROR:', e);
if (errors.length) process.exit(1);
console.log('OK: all portals, sinks, arenas, and vertical objective tiers passed.');
