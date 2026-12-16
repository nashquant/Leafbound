#!/bin/sh
# Screenshot of a game scene in headless Chrome, for checking art changes. Output: tools/out/<name>.png (1280x754).
# usage: tools/shot.sh <name> <cls,map,x,y,lvl,keys(+),frames,fn,adv>
#   fn: kill | hit | slots | newhero | bagshot | gal (sheet of every hero frame) | mons (sheet of every monster)
#   example: tools/shot.sh meadow knight,meadow,700,,3,,90
T="$(cd "$(dirname "$0")" && pwd)"; O="$T/out"; mkdir -p "$O"
python3 - "$T/.." "$O" <<'PY'
import sys
root, out = sys.argv[1], sys.argv[2]
h = open(root + '/index.html').read().replace('<head>', '<head><base href="file://' + root + '/">', 1)
inject = r'''<script>
(() => {
  const [cls = 'knight', map = 'meadow', x = 600, y = '', lvl = 1, ks = '', n = 90, fn = '', adv = ''] = decodeURIComponent(location.hash.slice(1)).split(',');
  if (!location.hash) return;
  const p = G.p = newPlayer(cls); p.lvl = +lvl; p.sp = 0; calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp; p.coins = 500;
  if (adv) advance();
  G.log = []; loadMap(map, +x, y ? +y : GROUND); G.ui = 'game'; closeUI();
  for (const k of ks.split('+').filter(Boolean)) keys[k] = pressed[k] = true;
  for (let i = 0; i < +n; i++) { update(1 / 60); for (const k in pressed) delete pressed[k]; }
  const near = () => G.mons.filter(m => Math.abs(m.x - p.x) < 300)[0];
  const sheet = list => { draw = () => { ctx.fillStyle = '#7fb6e6'; ctx.fillRect(0, 0, LW, LH); ctx.save(); ctx.scale(2, 2); list.forEach((s, i) => blit(s, 26 + (i % 6) * 52, 56 + Math.floor(i / 6) * 58)); ctx.restore(); }; };
  const F = {
    kill() { const m = near(); if (m) { m.x = p.x + 70; m.y = GROUND; hitMon(m, 9999); for (let i = 0; i < 9; i++) update(1 / 60); } },
    hit() { const m = near(); if (m) { m.x = p.x + 70; hitMon(m, 0.01); update(1 / 60); update(1 / 60); } },
    slots() { G.slot = 0; save(); G.slot = 2; G.p = newPlayer('mage'); G.p.lvl = 12; G.p.diff = 2; advance(); save(); G.p = null; G.ui = null; title(); },
    newhero() { G.p = null; G.ui = null; create(1, 2); },
    bagshot() { bag(); },
    gal() { const h = (st, f) => hero(cls, st, f, +lvl > 9 ? 3 : 0, !!adv); sheet([h('idle', 0), h('idle', 2), h('blink', 0), h('hurt', 0), h('jump', 0), h('jump', 1), ...Array.from({ length: RUN_F }, (_, i) => h('run', i)), ...Array.from({ length: SWING_F }, (_, i) => h('atk', i)), ...Array.from({ length: SWING_F }, (_, i) => h('cast', i)), h('climb', 0), h('climb', 1)]); },
    mons() { sheet(Object.keys(MON).filter(t => !MON[t].boss).flatMap(t => [mon(t, 0), mon(t, 2)])); },
  };
  if (F[fn]) F[fn]();
  G.paused = true;
})();
</script>'''
open(out + '/scene.html', 'w').write(h.replace('</body>', inject + '</body>'))
PY
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$O/profile" --window-size=1280,754 --virtual-time-budget=1500 --screenshot="$O/$1.png" "file://$O/scene.html#$2" >/dev/null 2>&1
echo "$O/$1.png"
