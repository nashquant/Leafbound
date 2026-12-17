#!/bin/sh
# Sheet of Bellroot cast poses in headless Chrome, for checking sprite changes. Output: tools/out/<name>.png
# usage: tools/cast.sh <name> "id:frame:pose id:frame:pose ..." [scale]
T="$(cd "$(dirname "$0")" && pwd)"; O="$T/out"; mkdir -p "$O"
cat > "$O/cast.html" <<HTML
<!doctype html><meta charset="utf-8"><body style="margin:0;background:#26304f"><canvas id="c" width="1280" height="720"></canvas>
<script src="file://$T/../px.js"></script><script src="file://$T/../dungeons/art.js"></script>
<script>
const art = makeBellroot(kit), list = decodeURIComponent(location.hash.slice(1)).split(' '), k = +"${3:-3}";
ctx = document.getElementById('c').getContext('2d'); ctx.imageSmoothingEnabled = false;
const step = 60 * k, per = Math.floor(1280 / step);
list.forEach((it, i) => { const [id, f, a, b] = it.split(':'), pose = b ? a + ':' + b : a || ''; const x = step / 2 + (i % per) * step, y = 40 * k + 20 + Math.floor(i / per) * (48 * k + 10);
  ctx.fillStyle = '#3c4a74'; ctx.fillRect(x - step / 2 + 2, y + 1, step - 4, 2);
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); blit(art.frame(id, +f || 0, pose), 0, 0); ctx.restore(); });
</script>
HTML
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$O/profile" --window-size=1280,720 --virtual-time-budget=4000 --screenshot="$O/$1.png" "file://$O/cast.html#$2" 2>"$O/cast.log" || exit 1
echo "$O/$1.png"
