#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

function usage() {
  console.error('Usage: node .agents/skills/leafbound-sprite-art/scripts/render_sheet.mjs --out <pngPath> [--poses] <monId1> [monId2 ...]');
  process.exit(1);
}

const args = process.argv.slice(2);
let outPath = null;
let forcePoses = false;
const monIds = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out' && i + 1 < args.length) outPath = path.resolve(args[++i]);
  else if (args[i] === '--poses') forcePoses = true;
  else if (args[i] === '-h' || args[i] === '--help') usage();
  else monIds.push(args[i]);
}
if (!outPath || !monIds.length) usage();

const repoRoot = process.cwd();
const indexPath = path.join(repoRoot, 'index.html');
if (!fs.existsSync(indexPath)) {
  console.error(`Expected Leafbound index.html in cwd (${repoRoot})`);
  process.exit(1);
}

const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'leafbound-sheet-'));
const htmlFile = path.join(tmpDir, 'sheet.html');

try {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const showPoses = forcePoses || monIds.length <= 3;
  const html = fs.readFileSync(indexPath, 'utf8');
  const script = `
addEventListener('load', () => {
  document.getElementById('wrap').style.display = 'none';
  const help = document.getElementById('help'); if (help) help.style.display = 'none';
  const ids = ${JSON.stringify(monIds)};
  const showPoses = ${JSON.stringify(showPoses)};
  const posesFor = id => {
    if (!showPoses) return [''];
    if (id === 'dragon') return ['', 'tele', 'fly', 'daze', 'sleep'];
    if (id === 'ironback') return ['', 'plate2', 'plate1', 'open', 'tele'];
    if (id === 'frostclaw' || id === 'ram') return ['', 'tele', 'charge'];
    if (['kraken', 'harbor', 'diver', 'matriarch', 'broodmother'].includes(id)) return ['', 'tele', 'open'];
    if (MON[id]?.ai === 'twins' || MON[id]?.ai === 'twin') return ['', 'tele', 'open', 'down'];
    if (MON[id]?.boss) return ['', 'tele', 'open'];
    if (MON[id]?.shell) return ['', 'exposed'];
    if (MON[id]?.shot || MON[id]?.breach || MON[id]?.call || MON[id]?.slam || RUSH[id]) return ['', 'brace'];
    return [''];
  };

  const rows = [
    {
      label: 'TIER-S BENCHMARKS (heroes.js · dragon · dungeons/art.js)',
      cells: [
        { label: 'hero:knight', get: () => hero('knight', 'idle', 0, 3, true, 4) },
        { label: 'hero:ranger', get: () => hero('ranger', 'idle', 0, 3, true, '6.6.6') },
        { label: 'mon:dragon', get: () => mon('dragon', 0, '') },
        { label: 'cast:hoarfang', get: () => bellroot.frame('hoarfang', 0, '') },
        { label: 'cast:peal', get: () => bellroot.frame('peal', 0, '') },
        { label: 'cast:knothop', get: () => bellroot.frame('knothop', 0, '') },
      ],
    },
  ];

  for (const id of ids) {
    if (!MON[id]) {
      rows.push({ label: 'UNKNOWN MONSTER: ' + id, cells: [] });
      continue;
    }
    const poses = posesFor(id);
    rows.push({
      label: MON[id].name + ' (' + id + ' · ' + MON[id].w + 'x' + MON[id].h + ')',
      cells: poses.map(p => ({ label: id + (p ? ':' + p : ':idle'), get: () => mon(id, 0, p) })),
    });
  }

  const width = 1280;
  const headerH = 26;
  const rowPad = 18;
  const cellH = 216;
  const benchH = 192;
  const height = 22 + rows.reduce((sum, r, i) => sum + headerH + (i === 0 ? benchH : cellH) + rowPad, 0);

  const cv = document.createElement('canvas');
  cv.width = width;
  cv.height = height;
  document.body.appendChild(cv);
  const g = cv.getContext('2d');
  g.fillStyle = '#181c30';
  g.fillRect(0, 0, width, height);

  let y = 18;
  rows.forEach((row, rIdx) => {
    const ch = rIdx === 0 ? benchH : cellH;
    g.fillStyle = '#ffd98a';
    g.font = 'bold 14px system-ui, -apple-system, sans-serif';
    g.fillText(row.label, 24, y + 14);
    y += headerH;

    const n = Math.max(1, row.cells.length);
    const padX = 20;
    const gap = 10;
    const cw = (width - padX * 2 - gap * (n - 1)) / n;
    row.cells.forEach((cell, i) => {
      const x = padX + i * (cw + gap);
      const cx = x + cw / 2;
      const base = y + ch - 30;
      g.fillStyle = '#232945';
      g.fillRect(x, y, cw, ch);
      g.strokeStyle = rIdx === 0 ? '#5b6796' : '#4a5580';
      g.lineWidth = 1;
      g.strokeRect(x + 0.5, y + 0.5, cw - 1, ch - 1);

      let s;
      try { s = cell.get(); } catch (err) {
        g.fillStyle = '#ff8a8a';
        g.font = '11px monospace';
        g.textAlign = 'center';
        g.fillText('ERR: ' + err.message, cx, y + ch / 2);
        g.textAlign = 'left';
        return;
      }

      // Faint safe-box guide ticks
      const maxH = ch - 46;
      const maxW = cw - 20;
      const scale = Math.min(rIdx === 0 ? 1.85 : 2.1, maxW / s.w, maxH / s.h);
      const bw = s.w * scale;
      const bh = s.h * scale;
      g.save();
      g.setLineDash([4, 4]);
      g.strokeStyle = 'rgba(130, 175, 225, 0.22)';
      g.strokeRect(cx - s.ax * scale, base - s.ay * scale, bw, bh);
      g.beginPath();
      g.moveTo(x + 12, base);
      g.lineTo(x + cw - 12, base);
      g.strokeStyle = 'rgba(255, 217, 138, 0.28)';
      g.stroke();
      g.restore();

      g.save();
      g.translate(cx, base);
      g.scale(scale, scale);
      g.drawImage(s.cv, -s.ax, -s.ay, s.w, s.h);
      g.restore();

      g.fillStyle = '#dce8ff';
      g.font = '12px ui-monospace, SFMono-Regular, monospace';
      g.textAlign = 'center';
      g.fillText(cell.label, cx, y + ch - 10);
      g.textAlign = 'left';
    });

    y += ch + rowPad;
  });

  window.__SHEET_HEIGHT__ = height;
});`;

  const injected = html
    .replace('<head>', `<head><base href="${pathToFileURL(repoRoot + '/').href}">`)
    .replace('<body>', '<body style="background:#181c30;margin:0;overflow:hidden">')
    .replace('</body>', `<script>${script}</script></body>`);
  fs.writeFileSync(htmlFile, injected);

  const rowCount = 1 + monIds.length;
  const estHeight = 22 + (26 + 192 + 18) + (rowCount - 1) * (26 + 216 + 18);
  execFileSync(chrome, [
    '--headless=new',
    '--mute-audio',
    '--no-first-run',
    '--no-default-browser-check',
    `--window-size=1280,${Math.max(480, estHeight)}`,
    '--virtual-time-budget=1500',
    `--screenshot=${outPath}`,
    pathToFileURL(htmlFile).href,
  ], { stdio: 'pipe' });

  console.log(outPath);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
