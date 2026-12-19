#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

function usage() {
  console.error('Usage: node .agents/skills/leafbound-animation/scripts/render_anim.mjs --out <pngPath> <spec1> [spec2 ...]');
  console.error('Specs: hero:<cls>:<state>[:<path>:<armor>] | cast:<id>[:<pose>] | mon:<id>[:<pose>]');
  process.exit(1);
}

const args = process.argv.slice(2);
let outPath = null;
const specs = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out' && i + 1 < args.length) outPath = path.resolve(args[++i]);
  else if (args[i] === '-h' || args[i] === '--help') usage();
  else specs.push(args[i]);
}
if (!outPath || !specs.length) usage();

const repoRoot = process.cwd();
const indexPath = path.join(repoRoot, 'index.html');
if (!fs.existsSync(indexPath)) {
  console.error(`Expected Leafbound index.html in cwd (${repoRoot})`);
  process.exit(1);
}

const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'leafbound-anim-'));
const htmlFile = path.join(tmpDir, 'anim.html');

try {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const html = fs.readFileSync(indexPath, 'utf8');
  const script = `
addEventListener('load', () => {
  document.getElementById('wrap').style.display = 'none';
  const help = document.getElementById('help'); if (help) help.style.display = 'none';
  const specs = ${JSON.stringify(specs)};
  const HERO_FRAMES = { idle: 8, blink: 1, run: 8, jump: 4, atk: 6, cast: 6, lift: 6, evade: 4, follow: 6, finisher: 6, third: 6, climb: 2, hurt: 1 };

  const rows = specs.map(raw => {
    const parts = raw.split(':');
    const kind = parts[0];
    if (kind === 'hero') {
      const cls = parts[1] || 'knight';
      const state = parts[2] || 'idle';
      const pathId = parts[3] || '';
      const armor = parts[4] !== undefined && parts[4] !== '' ? +parts[4] : 0;
      const n = HERO_FRAMES[state] || 6;
      const adv = pathId || Boolean(pathId);
      return {
        label: raw + ' (' + n + 'f)',
        frames: Array.from({ length: n }, (_, f) => ({ f, s: hero(cls, state, f, 3, adv, armor) })),
      };
    }
    if (kind === 'cast') {
      const id = parts[1];
      const pose = parts.slice(2).join(':');
      return {
        label: raw + ' (8f)',
        frames: Array.from({ length: 8 }, (_, f) => ({ f, s: bellroot.frame(id, f, pose) })),
      };
    }
    if (kind === 'mon') {
      const id = parts[1];
      const pose = parts.slice(2).join(':');
      if (!MON[id]) throw new Error('Unknown monster: ' + id);
      const n = MON[id].cast ? 8 : 4;
      return {
        label: raw + ' (' + n + 'f)',
        frames: Array.from({ length: n }, (_, f) => ({ f, s: mon(id, f, pose) })),
      };
    }
    throw new Error('Unsupported spec: ' + raw);
  });

  const width = 1280;
  const headerH = 24;
  const rowH = 166;
  const rowPad = 14;
  const height = 22 + rows.length * (headerH + rowH + rowPad);

  const cv = document.createElement('canvas');
  cv.width = width;
  cv.height = height;
  document.body.appendChild(cv);
  const g = cv.getContext('2d');
  g.fillStyle = '#181c30';
  g.fillRect(0, 0, width, height);

  let y = 16;
  for (const row of rows) {
    g.fillStyle = '#ffd98a';
    g.font = 'bold 13px system-ui, -apple-system, sans-serif';
    g.fillText(row.label, 20, y + 14);
    y += headerH;

    const n = row.frames.length;
    const padX = 20;
    const gap = 8;
    const cw = (width - padX * 2 - gap * (n - 1)) / n;
    const f0 = row.frames[0].s;

    row.frames.forEach(({ f, s }, i) => {
      const x = padX + i * (cw + gap);
      const cx = x + cw / 2;
      const base = y + rowH - 26;

      g.fillStyle = '#232945';
      g.fillRect(x, y, cw, rowH);
      g.strokeStyle = i === 0 ? '#6e7db3' : '#434f78';
      g.lineWidth = 1;
      g.strokeRect(x + 0.5, y + 0.5, cw - 1, rowH - 1);

      const scale = Math.min(2.0, (cw - 14) / s.w, (rowH - 40) / s.h);
      g.save();
      g.setLineDash([3, 3]);
      // Ground baseline y = 0 and center crosshair x = 0
      g.strokeStyle = 'rgba(255, 217, 138, 0.32)';
      g.beginPath(); g.moveTo(x + 8, base); g.lineTo(x + cw - 8, base); g.stroke();
      g.strokeStyle = 'rgba(130, 175, 225, 0.22)';
      g.beginPath(); g.moveTo(cx, y + 8); g.lineTo(cx, base + 6); g.stroke();
      // Dashed buffer bounds
      g.strokeStyle = 'rgba(130, 175, 225, 0.18)';
      g.strokeRect(cx - s.ax * scale, base - s.ay * scale, s.w * scale, s.h * scale);
      g.restore();

      // Translucent frame-0 onion-skin ghost behind f1..fN-1
      if (i > 0) {
        g.save();
        g.globalAlpha = 0.12;
        g.translate(cx, base);
        g.scale(scale, scale);
        g.drawImage(f0.cv, -f0.ax, -f0.ay, f0.w, f0.h);
        g.restore();
      }

      g.save();
      g.translate(cx, base);
      g.scale(scale, scale);
      g.drawImage(s.cv, -s.ax, -s.ay, s.w, s.h);
      g.restore();

      g.fillStyle = '#dce8ff';
      g.font = '11px ui-monospace, SFMono-Regular, monospace';
      g.textAlign = 'center';
      g.fillText('f' + f, cx, y + rowH - 8);
      g.textAlign = 'left';
    });

    y += rowH + rowPad;
  }
});`;

  const injected = html
    .replace('<head>', `<head><base href="${pathToFileURL(repoRoot + '/').href}">`)
    .replace('<body>', '<body style="background:#181c30;margin:0;overflow:hidden">')
    .replace('</body>', `<script>${script}</script></body>`);
  fs.writeFileSync(htmlFile, injected);

  const estHeight = 22 + specs.length * (24 + 166 + 14);
  execFileSync(chrome, [
    '--headless=new',
    '--mute-audio',
    '--no-first-run',
    '--no-default-browser-check',
    `--window-size=1280,${Math.max(240, estHeight)}`,
    '--virtual-time-budget=1500',
    `--screenshot=${outPath}`,
    pathToFileURL(htmlFile).href,
  ], { stdio: 'pipe' });

  console.log(outPath);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
