#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

function usage() {
  console.error('Usage: node .agents/skills/leafbound-ui-menus/scripts/render_menus.mjs --out-dir <dir> <screen1> [screen2 ...]');
  console.error('Screens: hunts world places bag forge elements rundoor shop skills paths talents skillTree market album armory journal notes offer truth talk ask reward bank wheel wheelgold bigbag forgeaway');
  process.exit(1);
}

const args = process.argv.slice(2);
let outDir = null;
const screens = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out-dir' && i + 1 < args.length) outDir = path.resolve(args[++i]);
  else if (args[i] === '-h' || args[i] === '--help') usage();
  else screens.push(args[i]);
}
if (!outDir || !screens.length) usage();

const repoRoot = process.cwd();
const indexPath = path.join(repoRoot, 'index.html');
if (!fs.existsSync(indexPath)) {
  console.error(`Expected Leafbound index.html in cwd (${repoRoot})`);
  process.exit(1);
}

const OPENS = {
  hunts: 'hunts();',
  world: 'world();',
  places: 'places();',
  bag: 'bag();',
  forge: "loadMap('bell', 4040, 260); forge();",
  forgeaway: 'forge();',
  elements: "loadMap('bell', 4040, 260); forge('infuse');",
  rundoor: "p.runs.vein = { rank: 'S', best: 523, clears: 3 }; runDoor('vein', true);",
  shop: 'shop();',
  bank: "for (const t of [0, 1, 2, 3, 4, 5]) p.bag.push({ s: 'weapon', t, r: t % 4 }); growVault(); growBag(); moveCoins(12000); for (let i = 0; i < 4; i++) storeGear(0); bank();",
  wheel: 'SPIN.won = WHEEL[0].prizes[0]; G.ui = "wheel"; wheel();',
  wheelgold: 'wheel(2);',
  bigbag: "p.bagUp = 4; while (p.bag.length < bagMax(p) + 4) p.bag.push({ s: 'hat', t: 3, r: p.bag.length % 4 }); loadMap('bell', 4040, 260); forge();",
  skills: 'skills();',
  paths: 'paths();',
  talents: 'talents();',
  skillTree: 'skillTree();',
  market: 'market();',
  album: 'album();',
  armory: 'armory();',
  journal: 'journal();',
  notes: "journal('penn', 'notes');",
  offer: "journal('clover');",
  truth: "journal('mira1');",
  talk: 'talk();',
  ask: "p.quests.penn.step = 4; speak(questScene('penn', 'ridge'), 1);",
  reward: "p.quests.flint = { step: 4, n: 0 }; p.lvl = 30; questAnswer('flint', 1);",
};

const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const html = fs.readFileSync(indexPath, 'utf8');
fs.mkdirSync(outDir, { recursive: true });
let hasOverflow = false;

for (const screen of screens) {
  if (!OPENS[screen]) {
    console.error(`Unknown screen '${screen}'. Supported: ${Object.keys(OPENS).join(', ')}`);
    process.exit(1);
  }
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `leafbound-menu-${screen}-`));
  const htmlFile = path.join(tmpDir, `${screen}.html`);
  const pngFile = path.join(outDir, `menu_${screen}.png`);
  try {
    const script = `
addEventListener('load', () => {
  const p = G.p = newPlayer('ranger'); G.slot = 0; p.lvl = 60; p.sp = 59; p.home = 'bell';
  p.quests.mira1 = { done: true }; p.quests.penn = { step: 3, n: 0 }; p.track = 'penn'; p.seen = Object.keys(MAPS); p.coins = 50000; p.scrap = 400; p.crystals = 10; p.horns = 10;
  for (const f of [...FLAGS, ...COAST_FLAGS]) p.story[f] = true;
  p.story.seaChart = true;
  p.runs.vein = { best: 125, rank: 'S', clears: 2 };
  p.runs.foundry = { best: 210, rank: 'A', clears: 1 };
  p.eq.weapon = { s: 'weapon', t: 5, r: 2, ilvl: 55 };
  p.eq.armor = { s: 'armor', t: 5, r: 2, ilvl: 55 };
  p.bag.push({ s: 'hat', t: 3, r: 1 }, { s: 'charm', t: 4, r: 2 });
  p.defeats.fox = 10; p.defeats.puff = 12;
  G.muted = true; advance('marksman'); chooseTrait('pierce'); G.muted = false;
  calcStats(p); loadMap('bell', MAPS.bell.start);
  ${OPENS[screen]}
  const b = document.querySelector('#ui .body');
  const metrics = b ? {
    screen: ${JSON.stringify(screen)},
    ui: G.ui,
    scrollH: b.scrollHeight, clientH: b.clientHeight,
    scrollW: b.scrollWidth, clientW: b.clientWidth,
    overflow: b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1,
  } : { screen: ${JSON.stringify(screen)}, ui: G.ui, overflow: true, missingBody: true };
  console.log('LEAFMENU ' + JSON.stringify(metrics));
});`;
    const injected = html
      .replace('<head>', `<head><base href="${pathToFileURL(repoRoot + '/').href}">`)
      .replace('</body>', `<script>${script}</script></body>`);
    fs.writeFileSync(htmlFile, injected);
    const res = spawnSync(chrome, [
      '--headless=new', '--mute-audio', '--no-first-run', '--no-default-browser-check',
      '--enable-logging=stderr', '--window-size=1280,754', '--virtual-time-budget=1400',
      `--screenshot=${pngFile}`, pathToFileURL(htmlFile).href,
    ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    if (res.status !== 0) {
      console.error(`Chrome failed for '${screen}' (exit ${res.status}):\n${res.stderr}`);
      process.exit(1);
    }
    const m = (res.stderr || '').match(/LEAFMENU (\{.*\})/);
    if (m) {
      const info = JSON.parse(m[1]);
      if (info.overflow) hasOverflow = true;
      console.log(`${info.overflow ? 'OVERFLOW' : 'OK'} ${screen}: H=${info.scrollH}/${info.clientH} W=${info.scrollW}/${info.clientW} -> ${pngFile}`);
    } else {
      console.log(`SAVED ${screen} -> ${pngFile}`);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

if (hasOverflow) process.exit(1);
