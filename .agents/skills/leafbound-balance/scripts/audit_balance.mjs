#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const jsonMode = process.argv.includes('--json');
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
  return {
    G, CLASSES, PATHS, SLOTS, GEAR, RARITY, TIER_LVL, STAR_LVL, SETS, DIFF,
    MON, DUNGEONS, RUN, DEEP, WILD, MAX_LVL, ADV_LVL, TRAIT_LVL, COAST_LVL, SKILL_MAX,
    FORM_STATS, FINISH, formCooldown, skillMult, gearStat, shopTier, xpNeed, wildCurve,
    newPlayer, calcStats, advance, learn, maps: MAPS,
  };
`)(noopStore);

const r1 = n => Math.round(n * 10) / 10;
const r2 = n => Math.round(n * 100) / 100;
const cumXp = lvl => {
  let total = 0;
  for (let i = 1; i < lvl; i++) total += g.xpNeed(i);
  return total;
};
const median = arr => {
  const s = arr.slice().sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

// Build a representative hero at a given level with realistic gear and skill ranks.
function buildHero(cls, pathId, lvl) {
  g.G.muted = true;
  g.G.map = { hub: true, name: 'Hearthvale', portals: [] };
  const p = g.G.p = g.newPlayer(cls);
  p.lvl = lvl;
  p.diff = 1;
  const rarity = lvl >= 55 ? 3 : lvl >= 30 ? 2 : lvl >= 15 ? 1 : 0;
  const stars = lvl >= 55 ? 4 : lvl >= 50 ? 3 : lvl >= 40 ? 2 : lvl >= 30 ? 1 : 0;
  const t = Math.min(5, g.TIER_LVL.findLastIndex(v => v <= lvl));
  for (const s of g.SLOTS) {
    p.eq[s] = stars ? { s, t: 5, r: rarity, stars } : { s, t, r: rarity };
  }
  if (pathId && lvl >= g.ADV_LVL) {
    p.path = pathId;
    p.adv = true;
  }
  // Allocate SP cleanly: prioritize active skills (C, V, B, D) then passives up to SKILL_MAX.
  p.sp = Math.max(0, lvl - 1);
  const active = g.CLASSES[cls].skills.filter(s => s.key && (!s.adv || p.adv) && lvl >= s.lvl);
  const passives = g.CLASSES[cls].skills.filter(s => !s.key && lvl >= s.lvl);
  for (const sk of [...active, ...passives]) {
    while (p.sp > 0 && p.skills[sk.id] < g.SKILL_MAX && g.learn(sk.id)) {}
  }
  g.calcStats(p);
  return p;
}

function dpsStats(p) {
  const critMult = 1 + (p.crit / 100) * 0.5; // base crit +50%
  const fists = p.path === 'assassin';
  const basicHit = p.atk * (fists ? 0.78 : 1) * critMult * ((2 + g.FINISH.mult) / 3);
  const basic = {};
  g.FORM_STATS.forEach((fm, idx) => {
    const cd = g.formCooldown(p, fm) * ((2 + g.FINISH.rest) / 3);
    basic[fm.label.toLowerCase()] = r1((basicHit * fm.damage) / cd);
  });
  // Estimate sustained single-target rotation DPS: active skills on CD + filler balanced attacks.
  // Respects PATHS[path].power overrides and accounts for multi-hit / chain filler cadence.
  const powerOver = g.PATHS[p.path]?.power || {};
  let skillDps = 0;
  let castTimeShare = 0;
  const skills = g.CLASSES[p.cls].skills.filter(s => s.key && (!s.adv || p.adv) && p.lvl >= s.lvl);
  for (const sk of skills) {
    const lv = Math.max(1, p.skills[sk.id]);
    let mult = g.skillMult(sk, lv) * (powerOver[sk.key] ?? 1);
    // Approximate multi-hit skill totals where base is per-arrow/pulse.
    if (p.path === 'assassin' && sk.key === 'C') mult *= 2.32;       // Twin Fang: 2 hits + avg Star Mark proc per V cycle
    else if (p.path === 'assassin' && sk.key === 'V') mult *= 2.0;   // Moon Shuriken: outgoing + returning hit (hit set clears on turn)
    else if (sk.id === 'volley') mult *= 2.5;                        // 3 piercing arrows (~2.5 avg vs boss/mid target)
    else if (p.path === 'warlock' && sk.key === 'C') mult *= 2.0;    // Hex: 2 pulses
    else if (p.path === 'warlock' && sk.key === 'B') mult *= 4.0;    // Night Pact: 4 pulses
    if (sk.id === 'spark') mult *= 1.0;        // single-target bounce value
    const cd = sk.cd;
    skillDps += (p.atk * mult * critMult) / cd;
    castTimeShare += 0.28 / cd;
  }
  const fillerShare = Math.max(0.25, 1 - Math.min(0.75, castTimeShare));
  const rotDps = r1(skillDps + basic.balanced * fillerShare);
  const wildAtk = g.wildCurve(p.lvl)[2] * g.DIFF[1].mob;
  const avgMobDmg = Math.max(1, wildAtk - p.def);
  const ehpHits = r1(p.maxHp / avgMobDmg);
  return { basic, rotDps, avgMobDmg: r1(avgMobDmg), ehpHits };
}

// 1. XP & Leveling Curve
const milestones = [1, 10, 15, 20, 25, 30, 40, 50, 55, 60];
const xpTable = milestones.map(lvl => {
  const need = g.xpNeed(lvl);
  const cum = cumXp(lvl);
  const mobXp = r1(g.wildCurve(lvl)[3]);
  return { lvl, xpNeed: need, cumXp: cum, mobXp, killsForLvl: r1(need / mobXp) };
});

// 2. Class & Path Power Matrix
const tiers = [
  { lvl: 15, entries: Object.keys(g.CLASSES).map(cls => ({ cls, path: null, label: cls })) },
  ...([30, 45, 60].map(lvl => ({
    lvl,
    entries: Object.keys(g.PATHS).map(id => ({ cls: g.PATHS[id].cls, path: id, label: id })),
  }))),
];
const classMatrix = tiers.map(({ lvl, entries }) => {
  const rows = entries.map(({ cls, path: pathId, label }) => {
    const p = buildHero(cls, pathId, lvl);
    const d = dpsStats(p);
    return {
      label, cls, lvl,
      maxHp: p.maxHp, atk: r1(p.atk), def: p.def, crit: r1(p.crit),
      basicBal: d.basic.balanced, basicSwift: d.basic.swift, basicHeavy: d.basic.heavy,
      rotDps: d.rotDps, ehpHits: d.ehpHits,
    };
  });
  const medDps = median(rows.map(r => r.rotDps));
  for (const r of rows) {
    r.vsMedianPct = r1(((r.rotDps - medDps) / medDps) * 100);
    r.outlier = Math.abs(r.vsMedianPct) > 20;
  }
  return { lvl, medianRotDps: r1(medDps), rows };
});

// 3. Combat Boss Threat & TTK Table
const combatBosses = Object.keys(g.MON).filter(id => g.MON[id].boss && !g.MON[id].spare && g.MON[id].hp > 0);
const bossRows = combatBosses.map(id => {
  const b = g.MON[id];
  const lvl = b.lvl;
  const peers = lvl >= g.ADV_LVL
    ? Object.keys(g.PATHS).map(pid => buildHero(g.PATHS[pid].cls, pid, lvl))
    : Object.keys(g.CLASSES).map(cls => buildHero(cls, null, lvl));
  const peerDps = median(peers.map(p => dpsStats(p).rotDps));
  const medHp = median(peers.map(p => p.maxHp));
  const medDef = median(peers.map(p => p.def));
  const hitDmg = Math.max(1, b.atk * g.DIFF[1].atk - medDef);
  const inDungeon = id === 'quench' || Object.values(g.DUNGEONS).some(d => d.rooms.some(rm =>
    g.maps[rm]?.spawns?.some(sp => sp[0] === id)
  ));
  const runHp = inDungeon ? Math.round(b.hp * g.RUN.boss) : null;
  const runAtk = inDungeon ? Math.round(b.atk * 1.3) : null;
  const effectiveHp = runHp ?? b.hp;
  return {
    id, name: b.name, lvl,
    hp: b.hp, runHp,
    p2Hp: Math.round(effectiveHp * 0.7),
    p3Hp: Math.round(effectiveHp * 0.35),
    atk: b.atk, runAtk,
    heroHitDmg: r1(runAtk ? Math.max(1, runAtk - medDef) : hitDmg),
    hitsToKo: r1(medHp / Math.max(1, runAtk ? runAtk - medDef : hitDmg)),
    soloTtkSec: r1(effectiveHp / peerDps),
    dungeon: inDungeon,
  };
}).sort((a, b) => a.lvl - b.lvl || a.id.localeCompare(b.id));

// 4. Gear & Set Monotonicity Check
const gearAnomalies = [];
const gearSamples = {};
for (const s of ['weapon', 'armor', 'hat', 'charm']) {
  const vals = [];
  for (let t = 0; t < g.TIER_LVL.length; t++) {
    const v = g.gearStat({ s, t, r: 0 });
    vals.push({ label: `T${t} Common`, val: v });
  }
  for (let r = 1; r < g.RARITY.length; r++) {
    vals.push({ label: `T5 ${g.RARITY[r].name}`, val: g.gearStat({ s, t: 5, r }) });
  }
  for (let st = 1; st <= 4; st++) {
    vals.push({ label: `${'★'.repeat(st)} Rare`, val: g.gearStat({ s, t: 5, r: 2, stars: st }) });
  }
  for (let i = 1; i < vals.length; i++) {
    const prev = vals[i - 1], cur = vals[i];
    // Only require monotonicity within each series (T0..T5, T5 rarities, ★..★★★★).
    const sameSeries = (prev.label.startsWith('T') && cur.label.startsWith('T') && prev.label.includes('Common') === cur.label.includes('Common'))
      || (prev.label.startsWith('★') && cur.label.startsWith('★'));
    if (sameSeries && cur.val <= prev.val) {
      gearAnomalies.push(`${s}: ${prev.label} (${prev.val}) >= ${cur.label} (${cur.val})`);
    }
  }
  gearSamples[s] = vals;
}

const report = { xpTable, classMatrix, bossRows, gearAnomalies, gearSamples };
if (jsonMode) {
  console.log(JSON.stringify(report, null, 2));
  process.exit(0);
}

const pad = (v, w, right = false) => {
  const s = String(v);
  return right ? s.padStart(w) : s.padEnd(w);
};

console.log('=== 1. XP & LEVELING CURVE ===');
console.log(`${pad('LVL', 4, true)}  ${pad('XP NEED', 9, true)}  ${pad('CUM XP', 9, true)}  ${pad('WILD XP', 8, true)}  ${pad('KILLS/LVL', 9, true)}`);
for (const r of xpTable) {
  console.log(`${pad(r.lvl, 4, true)}  ${pad(r.xpNeed, 9, true)}  ${pad(r.cumXp, 9, true)}  ${pad(r.mobXp, 8, true)}  ${pad(r.killsForLvl, 9, true)}`);
}

console.log('\n=== 2. CLASS & PATH POWER MATRIX (Normal, peer gear, ±20% flag) ===');
for (const tier of classMatrix) {
  console.log(`\n-- Level ${tier.lvl} (median est. rotation DPS: ${tier.medianRotDps}) --`);
  console.log(`${pad('CLASS/PATH', 11)}  ${pad('HP', 5, true)}  ${pad('ATK', 6, true)}  ${pad('DEF', 4, true)}  ${pad('CRIT%', 6, true)}  ${pad('BAL', 6, true)}  ${pad('SWF', 6, true)}  ${pad('HVY', 6, true)}  ${pad('ROT DPS', 7, true)}  ${pad('VS MED', 7, true)}  ${pad('EHP HIT', 7, true)}`);
  for (const r of tier.rows) {
    const flag = r.outlier ? ' !' : '';
    console.log(`${pad(r.label, 11)}  ${pad(r.maxHp, 5, true)}  ${pad(r.atk, 6, true)}  ${pad(r.def, 4, true)}  ${pad(r.crit, 6, true)}  ${pad(r.basicBal, 6, true)}  ${pad(r.basicSwift, 6, true)}  ${pad(r.basicHeavy, 6, true)}  ${pad(r.rotDps, 7, true)}  ${pad((r.vsMedianPct >= 0 ? '+' : '') + r.vsMedianPct + '%', 7, true)}  ${pad(r.ehpHits, 7, true)}${flag}`);
  }
}

console.log('\n=== 3. COMBAT BOSS THREAT & SOLO TTK (Normal, native level) ===');
console.log(`${pad('BOSS', 12)}  ${pad('LVL', 3, true)}  ${pad('MODE', 7)}  ${pad('EFF HP', 7, true)}  ${pad('P2/P3 HP', 13, true)}  ${pad('EFF ATK', 7, true)}  ${pad('DMG/HIT', 7, true)}  ${pad('HITS KO', 7, true)}  ${pad('TTK(s)', 7, true)}`);
for (const b of bossRows) {
  const effHp = b.runHp ?? b.hp;
  const effAtk = b.runAtk ?? b.atk;
  console.log(`${pad(b.id, 12)}  ${pad(b.lvl, 3, true)}  ${pad(b.dungeon ? 'dungeon' : 'open', 7)}  ${pad(effHp, 7, true)}  ${pad(`${b.p2Hp}/${b.p3Hp}`, 13, true)}  ${pad(effAtk, 7, true)}  ${pad(b.heroHitDmg, 7, true)}  ${pad(b.hitsToKo, 7, true)}  ${pad(b.soloTtkSec, 7, true)}`);
}

console.log('\n=== 4. GEAR & SET MONOTONICITY CHECK ===');
if (!gearAnomalies.length) console.log('OK: all weapon/armor/hat/charm tier, rarity, and star series are strictly increasing.');
else for (const a of gearAnomalies) console.log('ANOMALY:', a);
