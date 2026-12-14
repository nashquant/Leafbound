'use strict';
// Leafbound menus (DOM overlay) and boot. All text here comes from data.js, never from user input.

function show(html, kind) {
  const u = document.getElementById('ui');
  G.paused = true; G.ui = kind; u.innerHTML = `<div class="panel">${html}</div>`; u.hidden = false;
}
function closeUI() {
  if (!G.ui || G.ui === 'title') return;
  document.getElementById('ui').hidden = true; G.ui = null; G.paused = false; save();
}
const done = (label = 'Close') => `<button class="big" onclick="closeUI()">${label} (Esc)</button>`;

function title() {
  const s = loadSave();
  show(`<h1>Leafbound</h1><p class="sub">A small side-scrolling RPG</p>
    ${s ? `<button class="big" onclick="startGame()">Continue: Lv ${s.lvl} ${CLASSES[s.cls].name}</button><p class="sub">or start a new hero</p>` : '<p class="sub">Choose your class</p>'}
    <div class="cards">${Object.entries(CLASSES).map(([id, c]) => `<button class="card" onclick="startGame('${id}')"><canvas width="48" height="62" data-cls="${id}"></canvas><b>${c.name}</b><span>${c.blurb}</span><i>${c.skills.filter(k => k.key).map(k => k.name).join(' · ')}</i></button>`).join('')}</div>`, 'title');
  for (const cv of document.querySelectorAll('.card canvas')) cv.getContext('2d').drawImage(hero(cv.dataset.cls, 'idle', 0, 0).cv, 22 - 44, 60 - 80); // class portraits
}
function startGame(cls) {
  let p = loadSave();
  if (cls) {
    if (p && !confirm('Start over? This replaces your saved hero.')) return;
    p = newPlayer(cls);
  }
  if (!p) return;
  G.p = p; G.log = []; loadMap('town', 300); G.ui = 'game'; closeUI();
  say(cls ? 'Welcome to Hearthvale! Talk to Elder Mira (↑), then head east.' : 'Welcome back to Hearthvale.', '#ffd23f');
}

// ---------- gear rows shared by bag and shop ----------
function gearRow(it, cls, button = '') {
  const p = G.p, cur = p.eq[it.s], diff = cur && cur !== it ? gearStat(it) - gearStat(cur) : 0, low = p.lvl < TIER_LVL[it.t];
  return `<div class="row"><span><span style="color:${RARITY[it.r].color}">${gearName(it, cls)}</span>
    <small>+${gearStat(it)} ${GEAR[it.s].label}${diff ? ` <b class="${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '▲' : '▼'} ${Math.abs(diff)}</b>` : ''}${low ? ` · needs Lv ${TIER_LVL[it.t]}` : ''}</small></span>${button}</div>`;
}
const btn = (label, act, ok = true) => `<button ${ok ? '' : 'disabled'} onclick="${act}">${label}</button>`;
const row = (label, note, button) => `<div class="row"><span>${label}<small>${note}</small></span><div class="btns">${button}</div></div>`;

function bag() {
  const p = G.p, c = CLASSES[p.cls];
  const items = Object.keys(ITEMS).filter(id => p.inv[id]).map(id => `<span>${ITEMS[id].name}</span><b>×${p.inv[id]}</b>`).join('');
  show(`<h2>${c.name}, level ${p.lvl}</h2>
    <div class="grid"><span>Attack</span><b>${Math.round(p.atk)}</b><span>Defense</span><b>${p.def}</b><span>Max HP</span><b>${p.maxHp}</b><span>Max MP</span><b>${p.maxMp}</b>
    <span>Critical</span><b>${p.crit}%</b><span>Coins</span><b class="gold">${p.coins}</b></div>
    <h3>Equipped</h3>${SLOTS.map(s => p.eq[s] ? gearRow(p.eq[s], p.cls) : row(`<em>No ${s}</em>`, 'Empty slot', '')).join('')}
    <h3>Bag gear (${p.bag.length} / ${BAG_MAX})</h3>${p.bag.map((it, i) => gearRow(it, p.cls, btn('Equip', `act(equip,${i})`, p.lvl >= TIER_LVL[it.t]))).join('') || '<p class="sub">No spare gear. Monsters drop it now and then.</p>'}
    <h3>Items</h3><div class="grid">${items || '<span>Empty</span><b></b>'}</div>${done()}`, 'bag');
}
function skills() {
  const p = G.p, c = CLASSES[p.cls];
  show(`<h2>Skills</h2><p class="sub">Skill points: <b class="gold">${p.sp}</b> · one per level</p>
    ${c.skills.map(sk => {
      const lv = p.skills[sk.id], open = p.lvl >= sk.lvl;
      const now = sk.key ? `${Math.round(skillMult(sk, Math.max(1, lv)) * 100)}% damage · ${sk.mp} MP · key ${sk.key}` : 'Passive';
      return row(`${sk.name} <em>${lv} / ${SKILL_MAX}</em>`, `${sk.desc}<br>${open ? now : `Unlocks at level ${sk.lvl}`}`, btn('+1', `act(learn,'${sk.id}')`, open && p.sp > 0 && lv < SKILL_MAX));
    }).join('')}${done()}`, 'skills');
}
function shop() {
  const p = G.p, t = shopTier(p), v = matValue(p);
  let h = `<h2>Hearthvale Shop</h2><p class="sub">You have <b class="gold">${p.coins}</b> coins</p><h3>Buy</h3>`;
  for (const id of ['hp', 'mp']) {
    const c = ITEMS[id].buy;
    h += row(`${ITEMS[id].name} <em>×${p.inv[id]}</em>`, `Restores 40% ${id.toUpperCase()}`, btn(`${c}`, `act(buy,'${id}')`, p.coins >= c) + ' ' + btn(`×5 ${c * 5}`, `act(buy,'${id}',5)`, p.coins >= c * 5));
  }
  for (const s of SLOTS) h += gearRow({ s, t, r: 0 }, p.cls, btn(`${gearPrice(s, t)}`, `act(buyGear,'${s}')`, p.coins >= gearPrice(s, t) && p.bag.length < BAG_MAX));
  h += `<h3>Sell</h3>` + row('All monster materials', 'Keeps what your quest still needs', btn(`+${v}`, 'act(sellMats)', v > 0));
  h += p.bag.map((it, i) => gearRow(it, p.cls, btn(`+${gearValue(it)}`, `act(sellGear,${i})`))).join('');
  show(h + done('Leave'), 'shop');
}
function talk() {
  const p = G.p, q = QUESTS[p.q.i];
  if (!q) return show(`<h2>Elder Mira</h2><p>The storm has passed and Hearthvale sleeps safe. The valley is yours to roam, hero.</p>${done()}`, 'talk');
  const reward = `<p class="sub">Reward: ${q.xp} EXP · ${q.coins} coins${Object.keys(q.items || {}).map(id => ` · ${q.items[id]} ${ITEMS[id].name}`).join('')}${q.gear ? ` · <span style="color:${RARITY[q.gear.r].color}">${gearName(q.gear, p.cls)}</span>` : ''}</p>`;
  const body = p.q.st === 'new' ? `<p>${q.text}</p>${reward}${btn('Accept quest', 'act(questAccept)')}`
    : questReady(p) ? `<p>Well done. You have earned this.</p>${reward}${btn('Complete quest', 'finishQuest()')}`
    : `<p>${q.text}</p><p class="sub">Progress: ${questCount(p)} / ${questGoal(q)}</p>`;
  show(`<h2>Elder Mira</h2><h3>${q.name} <em>(${p.q.i + 1} of ${QUESTS.length})</em></h3>${body}<br>${done()}`, 'talk');
}
function finishQuest() {
  const q = questComplete();
  if (q && q.end) show(`<h1>The storm has passed</h1><p>The Thunder Ram is gone and the sky over Hearthvale is clear. You finished the story of Leafbound.</p>
    <p class="sub">You can keep exploring. The bosses return, and better gear still drops.</p>${done('Keep playing')}`, 'talk');
  else talk();
}
const SCREENS = { bag, skills, shop, talk };
function act(fn, ...args) { fn(...args); if (SCREENS[G.ui]) SCREENS[G.ui](); } // run a game action, then redraw the open menu

// ---------- boot ----------
function boot() {
  const cv = document.getElementById('game');
  cv.width = LW; cv.height = LH; ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
  const fit = () => { // show the art at a whole number of screen pixels per art pixel, so it stays crisp
    const dpr = window.devicePixelRatio || 1, k = Math.max(1, Math.floor(Math.min(innerWidth, (innerHeight - 34) * 16 / 9) * dpr / LW));
    document.getElementById('wrap').style.width = LW * k / dpr + 'px';
  };
  fit(); addEventListener('resize', fit);
  const toggle = (kind, open) => { if (G.ui === kind) closeUI(); else if (!G.ui && G.p) open(); };
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey) return;
    if (!keys[e.code]) pressed[e.code] = true;
    keys[e.code] = true;
    if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
    if (e.code === 'Escape') closeUI();
    if (e.code === 'KeyI') toggle('bag', bag);
    if (e.code === 'KeyK') toggle('skills', skills);
    if (e.code === 'KeyM' && !e.repeat) { G.muted = !G.muted; say(G.muted ? 'Sound off' : 'Sound on'); }
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  setInterval(() => { if (!G.paused) save(); }, 10000);
  let last = performance.now();
  requestAnimationFrame(function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    if (!G.paused) update(dt); else G.t += dt;
    draw();
    for (const k in pressed) delete pressed[k];
    requestAnimationFrame(frame);
  });
  title();
}
if (typeof document !== 'undefined') boot();
