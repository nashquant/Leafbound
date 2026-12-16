'use strict';
// Leafbound menus (DOM overlay) and boot. All text here comes from data.js, never from user input.
// The menus are real buttons and rows, but pixelize() swaps their text for the game's bitmap font and paint() draws the icons.

function pixelize(root) { // every word becomes a small canvas, so text wraps like text and looks like the HUD
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
  while (walk.nextNode()) nodes.push(walk.currentNode);
  for (const n of nodes) {
    const cs = getComputedStyle(n.parentElement), k = +cs.getPropertyValue('--k') || 1, big = k > 2, frag = document.createDocumentFragment();
    const col = toHex(...cs.color.match(/\d+/g).slice(0, 3).map(Number));
    for (const word of n.data.split(/\s+/).filter(Boolean)) {
      const cv = document.createElement('canvas'), w = tw(word) + 2, main = ctx;
      cv.width = w; cv.height = 11; cv.className = 't'; cv.style.width = `calc(var(--u) * ${w * k})`; cv.style.height = `calc(var(--u) * ${11 * k})`;
      cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', word);
      ctx = cv.getContext('2d'); ptxt(word, 1, 9, col, 0, big ? INK : null, 1, big); ctx = main;
      frag.append(cv, ' ');
    }
    n.replaceWith(frag);
  }
}
function paint(root) { // <canvas data-pic="kind:id"> shows a game sprite
  for (const cv of root.querySelectorAll('canvas[data-pic]')) {
    const [kind, id, variant, tier, armor] = cv.dataset.pic.split(':'), g = cv.getContext('2d'); let w, h; // size in art pixels
    if (kind === 'hero' || kind === 'folk') { // standing figures: feet on the bottom edge
      const s = kind === 'folk' ? folk(id, 0) : id ? hero(id, 'idle', 0, +tier || 0, !!variant, +armor || 0) : heroOf(G.p, 'idle', 0);
      w = 64; h = 64; cv.width = w * s.k; cv.height = h * s.k; g.drawImage(s.cv, (30 - s.ax) * s.k, (62 - s.ay) * s.k);
    } else {
      const s = kind === 'gear' ? gearArt(id, +variant || 0) : kind === 'item' ? itemArt(id) : kind === 'coin' ? coinArt(0) : iconArt(id);
      w = h = kind === 'coin' ? 12 : 22; cv.width = cv.height = w * s.k; g.drawImage(s.cv, ((w - s.w) >> 1) * s.k, ((h - s.h) >> 1) * s.k);
    }
    cv.style.width = `calc(var(--u) * ${w})`; cv.style.height = `calc(var(--u) * ${h})`;
  }
}
const pic = (id, color) => `<canvas class="pic" data-pic="${id}"${color ? ` style="border-color:${color}"` : ''}></canvas>`;
const live = () => [...document.querySelectorAll('#ui button:not(:disabled)')];
function show(html, kind, close = 'Close') { // close: label of the button under the scrolling part, or '' for none
  const u = document.getElementById('ui'), body = () => u.querySelector('.body'), same = G.ui === kind && body(), top = same ? body().scrollTop : 0;
  const was = same ? [...u.querySelectorAll('button')].indexOf(document.activeElement) : -1; // keep the place after an action redraws the menu
  clearInput(); G.paused = true; G.ui = kind; u.hidden = false;
  u.dataset.screen = kind;
  u.innerHTML = `<div class="panel"><div class="body">${html}</div>${close ? `<div class="foot"><button class="big" onclick="closeUI()">${close} (Esc)</button></div>` : ''}</div>`;
  pixelize(u); paint(u); body().scrollTop = top;
  const all = [...u.querySelectorAll('button')], next = was < 0 ? null : all.slice(was).find(b => !b.disabled);
  (next || u.querySelector('.cards:not(.roster) button') || u.querySelector('.go:not(:disabled)') || u.querySelector('.card') || all.at(-1)).focus({ preventScroll: true });
}
function closeUI() {
  if (!G.ui || G.ui === 'title') return;
  if (G.ui === 'create') return title();
  document.getElementById('ui').hidden = true; G.ui = null; G.paused = false; save();
}

const classCards = act => `<div class="cards">${Object.entries(CLASSES).map(([id, c]) => `<button class="card" onclick="${act(id)}"><canvas data-pic="hero:${id}"></canvas><b>${c.name}</b><span>${c.blurb}</span><i>${c.skills.filter(k => k.key && !k.adv).map(k => k.name).join(' · ')}</i></button>`).join('')}</div>`;
function title() {
  const saves = Array.from({ length: HEROES }, (_, i) => loadSave(i));
  const slots = saves.map((s, i) => {
    const cls = s?.cls || Object.keys(CLASSES)[i];
    const portrait = `<span class="stage"><canvas data-pic="hero:${cls}:${s?.adv ? 'a' : ''}:${s?.eq.weapon?.t || 0}:${s?.eq.armor?.t || 0}"></canvas></span>`;
    if (!s) return `<button class="card slot empty" onclick="create(${i})">
      <small>Slot ${i + 1}</small>${portrait}<b>New hero</b><span class="play">Create</span></button>`;
    return `<div class="card slot"><small>Slot ${i + 1}</small>${portrait}<b>Lv ${s.lvl} ${className(s)}</b>
      ${btn('Play', `startGame(${i})`, true, 'go play')}
      <div class="btns">${btn(DIFF[s.diff].name, `cycleDiff(${i})`)}${btn('Delete', `dropHero(${i})`, true, 'delete')}</div></div>`;
  });
  show(`<h1>Leafbound</h1><div class="cards roster">${slots.join('')}</div>
    <p class="guide">Arrows choose · Enter confirms${saves.some(Boolean) ? ' · Gold buttons change difficulty' : ''}</p>`, 'title', '');
}
function create(i, diff = 1) {
  const first = G.ui !== 'create';
  show(`<h2>New hero</h2><div class="btns mid">${DIFF.map((d, k) => btn(d.name, `create(${i},${k})`, true, k === diff ? 'go' : '')).join('')}</div><p class="sub">${DIFF[diff].note}</p>
    ${classCards(id => `startGame(${i},'${id}',${diff})`)}<p>${btn('Back', 'title()')}</p>`, 'create', '');
  if (first) document.querySelectorAll('#ui .card')[i]?.focus({ preventScroll: true });
}
function cycleDiff(i) { G.slot = i; G.p = loadSave(i); if (G.p) { G.p.diff = (G.p.diff + 1) % DIFF.length; save(); } G.p = null; title(); }
function dropHero(i) { if (!confirm('Delete this hero? This cannot be undone.')) return; try { localStorage.removeItem(slotKey(i)); } catch { /* storage is unavailable: nothing to delete */ } title(); }
function startGame(i, cls, diff = 1) { // cls: start a new hero in slot i; without it, continue the saved one
  G.slot = i;
  const p = cls ? newPlayer(cls) : loadSave(i);
  if (!p) return;
  if (cls) p.diff = diff;
  G.p = p; G.log = []; loadMap('town', 300); G.ui = 'game'; closeUI();
  say(cls ? 'Welcome to Hearthvale! Talk to Elder Mira (↑), then head east.' : 'Welcome back to Hearthvale.', '#ffd23f');
}

// ---------- gear rows shared by bag and shop ----------
function gearRow(it, cls, button = '') {
  const p = G.p, cur = p.eq[it.s], diff = cur && cur !== it ? gearStat(it) - gearStat(cur) : 0, low = p.lvl < TIER_LVL[it.t];
  return `<div class="row">${pic(it.s === 'weapon' && ICONART[cls] ? 'icon:' + cls : 'gear:' + it.s + ':' + it.t, RARITY[it.r].color)}<span><span style="color:${RARITY[it.r].color}">${gearName(it, cls)}</span>
    <small>+${gearStat(it)} ${GEAR[it.s].label}${diff ? ` <b class="${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '▲' : '▼'} ${Math.abs(diff)}</b>` : ''}${low ? ` · needs Lv ${TIER_LVL[it.t]}` : ''}</small></span>${button}</div>`;
}
const btn = (label, act, ok = true, cls = '') => `<button class="${cls}" ${ok ? '' : 'disabled'} onclick="${act}">${label}</button>`;
const row = (label, note, button, icon = '') => `<div class="row">${icon}<span>${label}<small>${note}</small></span><div class="btns">${button}</div></div>`;
const price = n => `<canvas class="coin" data-pic="coin:0"></canvas>${n}`;

function bag() {
  const p = G.p, c = CLASSES[p.cls];
  const items = Object.keys(ITEMS).filter(id => p.inv[id]).map(id => `<span class="chip">${pic('item:' + id)}<b>×${p.inv[id]}</b><em>${ITEMS[id].name}</em></span>`).join('');
  show(`<h2>${className(p)}, level ${p.lvl} · ${DIFF[p.diff].name}</h2>
    <div class="who"><canvas class="por" data-pic="hero:"></canvas><div class="grid"><span>Attack</span><b>${Math.round(p.atk)}</b><span>Defense</span><b>${p.def}</b><span>Max HP</span><b>${p.maxHp}</b><span>Max MP</span><b>${p.maxMp}</b>
    <span>Critical</span><b>${p.crit}%</b><span>Coins</span><b class="gold">${p.coins}</b></div></div>
    <h3>Equipped</h3>${SLOTS.map(s => p.eq[s] ? gearRow(p.eq[s], p.cls) : row(`<em>No ${s}</em>`, 'Empty slot', '', pic('gear:' + s, '#b9a57a'))).join('')}
    <h3>Bag gear (${p.bag.length} / ${BAG_MAX})</h3>${p.bag.map((it, i) => gearRow(it, p.cls, btn('Equip', `act(equip,${i})`, p.lvl >= TIER_LVL[it.t]))).join('') || '<p class="sub">No spare gear. Monsters drop it now and then.</p>'}
    <h3>Items</h3><div class="chips">${items || '<p class="sub">Empty</p>'}</div>
    <p>${btn('Change hero', 'save();location.reload()')}</p>`, 'bag');
}
function skills() {
  const p = G.p, c = CLASSES[p.cls];
  show(`<h2>Skills</h2><p class="sub">Skill points: <b class="gold">${p.sp}</b> · one per level</p>
    ${c.skills.map(sk => {
      const lv = p.skills[sk.id], open = p.lvl >= sk.lvl && (!sk.adv || p.adv);
      const now = sk.key ? `${Math.round(skillMult(sk, Math.max(1, lv)) * 100)}% damage · ${sk.mp} MP · key ${sk.key}` : 'Passive';
      const lock = sk.adv ? `Needs the class advancement (level ${sk.lvl}, Elder Mira)` : `Unlocks at level ${sk.lvl}`;
      return row(`${sk.name} <em>${lv} / ${SKILL_MAX}</em>`, `${sk.desc}<br>${open ? now : lock}`, btn('+1', `act(learn,'${sk.id}')`, open && p.sp > 0 && lv < SKILL_MAX), pic('icon:' + sk.id, open ? '' : '#b9a57a'));
    }).join('')}`, 'skills');
}
function shop() {
  const p = G.p, t = shopTier(p), v = matValue(p);
  let h = `<h2>Hearthvale Shop</h2><p class="sub">You have <b class="gold">${p.coins}</b> coins</p><h3>Buy</h3>`;
  for (const id of ['hp', 'mp']) {
    const c = ITEMS[id].buy;
    h += row(`${ITEMS[id].name} <em>×${p.inv[id]}</em>`, `Restores 40% ${id.toUpperCase()}`, btn(price(c), `act(buy,'${id}')`, p.coins >= c) + btn(`×5 ${price(c * 5)}`, `act(buy,'${id}',5)`, p.coins >= c * 5), pic('item:' + id));
  }
  for (const s of SLOTS) h += gearRow({ s, t, r: 0 }, p.cls, btn(price(gearPrice(s, t)), `act(buyGear,'${s}')`, p.coins >= gearPrice(s, t) && p.bag.length < BAG_MAX));
  h += `<h3>Sell</h3>` + row('All monster materials', 'Keeps what your quest still needs', btn(`+${price(v)}`, 'act(sellMats)', v > 0), pic('item:fuzz'));
  h += p.bag.map((it, i) => gearRow(it, p.cls, btn(`+${price(gearValue(it))}`, `act(sellGear,${i})`))).join('');
  show(h, 'shop', 'Leave');
}
const elder = body => `<h2>Elder Mira</h2><div class="who"><canvas class="por" data-pic="folk:elder"></canvas><div class="say">${body}</div></div>`;
function talk() {
  const p = G.p, q = QUESTS[p.q.i], c = CLASSES[p.cls];
  if (canAdvance(p)) return show(elder(`<p>You have grown strong, ${c.name}. Take the oath of the ${c.adv} and you will fight as one.</p>
    <p class="sub">New look · new skill on B: ${c.skills.find(k => k.adv).name} · +10% damage and max HP</p>${btn(`Advance to ${c.adv}`, 'act(advance)', true, 'go')}`), 'talk');
  if (!q) return show(elder('<p>The storm has passed and Hearthvale sleeps safe. The valley is yours to roam, hero.</p>'), 'talk');
  const reward = `<p class="sub">Reward: ${q.xp} EXP · ${q.coins} coins${Object.keys(q.items || {}).map(id => ` · ${q.items[id]} ${ITEMS[id].name}`).join('')}${q.gear ? ` · <span style="color:${RARITY[q.gear.r].color}">${gearName(q.gear, p.cls)}</span>` : ''}</p>`;
  const body = p.q.st === 'new' ? `<p>${q.text}</p>${reward}${btn('Accept quest', 'act(questAccept)', true, 'go')}`
    : questReady(p) ? `<p>Well done. You have earned this.</p>${reward}${btn('Complete quest', 'finishQuest()', true, 'go')}`
    : `<p>${q.text}</p><p class="sub">Progress: ${questCount(p)} / ${questGoal(q)}</p>`;
  show(elder(`<h3>${q.name} <em>(${p.q.i + 1} of ${QUESTS.length})</em></h3>${body}`), 'talk');
}
function finishQuest() {
  const q = questComplete();
  if (q && q.end) show(`<h1>The storm has passed</h1><p>The Thunder Ram is gone and the sky over Hearthvale is clear. You finished the story of Leafbound.</p>
    <p class="sub">You can keep exploring. The bosses return, and better gear still drops.</p>`, 'talk', 'Keep playing');
  else talk();
}
const SCREENS = { bag, skills, shop, talk };
function act(fn, ...args) { fn(...args); if (SCREENS[G.ui]) SCREENS[G.ui](); } // run a game action, then redraw the open menu

// ---------- boot ----------
function boot() {
  const painter = startPainter();
  const cv = document.getElementById('game');
  cv.width = LW * HR; cv.height = LH * HR; ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; ctx.scale(HR, HR);
  const fit = () => {
    const dpr = window.devicePixelRatio || 1, available = innerHeight - document.getElementById('help').getBoundingClientRect().height;
    const k = Math.max(1, Math.floor(Math.min(innerWidth, available * LW / LH) * dpr)) / LW;
    const wrap = document.getElementById('wrap');
    wrap.style.width = LW * k / dpr + 'px';
    wrap.style.setProperty('--u', k / dpr + 'px');
    cv.style.imageRendering = k % HR ? 'auto' : 'pixelated';
  };
  fit(); addEventListener('resize', fit);
  const toggle = (kind, open) => { if (G.ui === kind) closeUI(); else if (!G.ui && G.p) open(); };
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey) return;
    audioOn();
    if (e.repeat && /^(KeyI|KeyK|KeyM|Escape)$/.test(e.code)) return;
    if (G.ui) { // menus: arrow keys move between buttons; Enter or Space presses the focused one
      const b = live(), d = /Down|Right/.test(e.code) ? 1 : /Up|Left/.test(e.code) ? -1 : 0;
      if (d) { e.preventDefault(); if (b.length && !e.repeat) b[(b.indexOf(document.activeElement) + d + b.length) % b.length].focus(); }
    } else {
      if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
      if (!e.repeat) { pressed[e.code] = true; keys[e.code] = true; }
    }
    if (e.code === 'Escape') closeUI();
    if (e.code === 'KeyI') toggle('bag', bag);
    if (e.code === 'KeyK') toggle('skills', skills);
    if (e.code === 'KeyM' && !e.repeat) { const st = ((G.muted ? 2 : G.noMusic ? 1 : 0) + 1) % 3; G.noMusic = st === 1; G.muted = st === 2; say(['Sound on', 'Music off', 'Sound off'][st]); }
  });
  addEventListener('pointerdown', audioOn);
  addEventListener('keyup', e => { keys[e.code] = false; });
  addEventListener('blur', clearInput);
  setInterval(() => { if (!G.paused) save(); }, 10000);
  let last = performance.now(), lastDraw = -Infinity, prevMap, prevGear, prevArmor, prevAdv;
  requestAnimationFrame(function frame(now) {
    const dt = clamp((now - last) / 1000, 0, 0.05); last = now;
    requestAnimationFrame(frame);
    if (painter?.starting()) return;
    if (!G.paused) advanceFrame(dt);
    else if (!G.p) G.t += dt;
    if (G.map !== prevMap || G.p?.eq.weapon !== prevGear || G.p?.eq.armor !== prevArmor || G.p?.adv !== prevAdv) {
      if (G.p) selectOutfit(G.p);
      painter?.prepare(G.map, G.p);
      prevMap = G.map; prevGear = G.p?.eq.weapon; prevArmor = G.p?.eq.armor; prevAdv = G.p?.adv;
    }
    // In menus the world stands still. The animated title only needs 24 frames per second.
    if (!G.paused || lastDraw === -Infinity || (!G.p && now - lastDraw >= 1000 / 24)) {
      draw(); lastDraw = now;
    }
    music();
  });
  title();
}
if (typeof document !== 'undefined') boot();
