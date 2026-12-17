'use strict';
// No menu or save loader runs on this page. No changes reach the campaign.
save = () => {};
// Keep the arena on screen after a knockout. The campaign would return the hero to town.
const enterMap = loadMap;
loadMap = function(id, ...args) {
  if (id === 'peak') enterMap(id, ...args);
  else { G.p.hp = 0; setState('Knocked out'); }
};
const canvas = document.querySelector('#game'), play = document.querySelector('#play');
ctx = canvas.getContext('2d');
ctx.scale(HR, HR); ctx.imageSmoothingEnabled = false;
let cls = 'knight', mode = 'seals', state, ram, elapsed, hits, wins, last;
const buttons = document.querySelectorAll('button[data-hero],button[data-mode]');
const challenge = () => mode === 'seals';
const playing = () => state === 'Fight';
function setState(next) {
  state = next; G.paused = !playing(); clearInput();
  play.textContent = playing() ? 'Pause' : state === 'Ready' ? 'Start' : state === 'Paused' ? 'Resume' : 'Retry';
}
function reset() {
  setState('Ready'); elapsed = hits = wins = 0;
  G.log = []; G.t = 0.32; G.muted = true;
  const p = G.p = newPlayer(cls);
  p.lvl = MON.ram.lvl; p.sp = p.lvl - 1;
  for (const s of SLOTS) p.eq[s] = { s, r: 0, t: shopTier(p) };
  for (const sk of CLASSES[cls].skills.slice(0,2)) while (learn(sk.id)) {}
  calcStats(p); p.hp = p.maxHp; p.mp = p.maxMp;
  loadMap('peak', MAPS.ridge.portals.find(q => q.to === 'peak').tx);
  G.map = { ...G.map, portals: [] };
  ram = G.mons.find(m => m.type === 'ram');
  ram.x = 900; ram.face = -1;
  if (challenge()) beginSeal(ram, true); else useOriginalRam(ram);
  G.log = []; G.irisT = -1; G.cam = 44;
  for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.hero === cls || b.dataset.mode === mode));
  draw();
}
function toggle() {
  if (playing()) setState('Paused');
  else {
    if (state !== 'Ready' && state !== 'Paused') reset();
    setState('Fight'); G.muted = false; sfx('pick');
  }
  draw();
}
for (const b of buttons) b.onclick = () => {
  cls = b.dataset.hero || cls; mode = b.dataset.mode || mode;
  b.blur(); reset();
};
play.onclick = () => { play.blur(); toggle(); };
canvas.onclick = toggle;
addEventListener('keydown', e => {
  if (e.metaKey || e.altKey || e.ctrlKey) return;
  if (e.code === 'Enter' && document.activeElement.tagName === 'BUTTON') return;
  if (!['Enter','Escape','ArrowUp','ArrowDown','ShiftLeft','ShiftRight','KeyD','KeyR','ArrowLeft','ArrowRight','KeyX','KeyC'].includes(e.code)) return;
  e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'KeyR') { reset(); toggle(); return; }
  if (e.code === 'Enter' || e.code === 'Escape' && (playing() || state === 'Paused')) return toggle();
  if (playing()) keys[e.code] = pressed[e.code] = true;
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { if (playing()) toggle(); });

drawHud = function() {
  const p = G.p, q = ram.seal, c = CLASSES[p.cls].skills[0];
  const accent = q?.phase === 'open' ? '#96ffbf' : '#ffd579';
  panel(142, 7, 356, 34, '#191b32', INK, '#59537a');
  ptxt('Thunder Ram', LW/2, 20, '#fff3d4', 0.5);
  bar(151,24,338,ram.hp/ram.d.hp,'#dc6041',Math.max(0,ram.hp)+' / '+ram.d.hp);
  ptxt(elapsed.toFixed(1) + 's', LW-10, 21, '#fff', 1);
  ptxt(challenge() ? 'Storm seals' : 'Original', 10, 21, accent);
  panel(6, LH-42, LW-12, 35, '#1b1e38', INK, '#686190');
  ptxt(className(p), 16, LH-26, '#fff3d4'); ptxt('Lv 25',16,LH-14,accent);
  bar(88,LH-36,145,p.hp/p.maxHp,'#df4d57','HP '+Math.ceil(p.hp));
  bar(88,LH-22,145,p.mp/p.maxMp,'#457bdd','MP '+Math.floor(p.mp));
  blit(iconArt(c.id), 263, LH-25);
  ptxt('C   '+c.name,280,LH-26,'#fff');
  ptxt(p.mp < c.mp ? 'Low mana' : p.cdT[c.id] > 0 ? p.cdT[c.id].toFixed(1)+'s' : 'Ready',280,LH-14,accent);
  const skill = CLASSES[p.cls].skills.find(sk => sk.key === 'D');
  ptxt('Shift  ' + (p.cdT.evade>0 ? p.cdT.evade.toFixed(1)+'s' : 'Dash'),380,LH-26,'#9cfff3');
  ptxt('D  '+(p.cdT[skill.id]>0 ? p.cdT[skill.id].toFixed(1)+'s' : skill.name),380,LH-14,p.linkT>0?'#fff598':'#ffffff');
  ptxt('Hits taken  '+hits, LW-20,LH-26,'#fff',1);
  ptxt(challenge() ? 'Seals broken  '+wins : 'Practice', LW-20,LH-14,accent,1);
  if (playing()) {
    const text = cue(q), w = Math.max(212,tw(text)+24);
    panel((LW-w)/2,49,w,23,'#272648');
    ptxt(text,LW/2,62,accent,0.5);
    if (q) rect((LW-w)/2+5,66,(w-10)*Math.max(0,q.left/q.duration),2,accent);
    return;
  }
  const ready = state === 'Ready', label = ready ? challenge() ? 'Storm seals' : 'Original fight' : state;
  const line = ready ? challenge() ? 'Lure the Ram onto the gold seal. Jump when prompted.' : 'Dodge charges and lightning. Defeat the Ram.'
    : state === 'Paused' ? 'Your run is paused.' : elapsed.toFixed(1)+'s   ·   '+hits+' hits taken';
  panel(125,74,390,82,'#18192f',INK,'#776e94');
  ptxt(label,LW/2,100,accent,0.5,INK,2);
  ptxt(line,LW/2,121,'#fff',0.5);
  ptxt('Press Enter to '+play.textContent.toLowerCase(),LW/2,142,'#95ffcc',0.5);
};
function frame(now) {
  const dt = Math.min((now - last)/1000 || 0, 0.05); last = now;
  if (playing()) {
    elapsed += dt;
    const before = G.p.hp, phase = ram.seal?.phase;
    advanceFrame(dt);
    if (phase !== 'open' && ram.seal?.phase === 'open') wins++;
    if (G.p.hp < before) hits++;
    if (ram.dead && playing()) setState('Victory');
    draw();
  }
  requestAnimationFrame(frame);
}
reset();
requestAnimationFrame(frame);
