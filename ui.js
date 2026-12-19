'use strict';
// Leafbound menus (DOM overlay) and boot. All text here comes from data.js, never from user input.
// Menu text is selectable. Only the title uses bitmap lettering.

function paintTitle(heading) {
  const word = heading.textContent, cv = document.createElement('canvas'), main = ctx;
  cv.width = tw(word) + 2; cv.height = 11; cv.className = 't';
  cv.style.width = 'calc(var(--u) * ' + cv.width * 5 + ')';
  cv.style.height = 'calc(var(--u) * 55)';
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', word);
  ctx = cv.getContext('2d'); ptxt(word, 1, 9, '#ffdb73', 0, INK, 1, true); ctx = main;
  heading.replaceChildren(cv);
}
function paint(root) { // <canvas data-pic="kind:id"> shows a game sprite
  for (const cv of root.querySelectorAll('canvas[data-pic]')) {
    const [kind, id, variant, tier, armor, skin] = cv.dataset.pic.split(':'), g = cv.getContext('2d'); let w, h; // size in art pixels
    if (kind === 'card') {
      const s = mon(id);
      w = 94; h = 64; cv.width = 2*w; cv.height = 2*h;
      const scale = MON[id].boss ? 0.65 : 1.18;
      g.translate(w,2*h-12); g.scale(scale,scale); g.drawImage(s.cv,-s.ax*s.k,-s.ay*s.k);
    } else if (kind === 'look') {
      const s = hero(id, 'idle', 0, +tier, variant || false, +armor);
      w = 112; h = 85; cv.width = w * 2; cv.height = h * 2;
      g.translate(w, 156); g.scale(1.19,1.19);
      g.drawImage(s.cv, -s.ax*s.k, -s.ay*s.k);
    } else if (kind === 'door') {
      w = 32; h = 35; cv.width = w * 2; cv.height = h * 2;
      if (id === 'light') {
        const main = ctx; ctx = g;
        try {
          g.save(); g.lineJoin = g.lineCap = 'round';
          g.translate(w, h * 2 - 4); g.scale(0.84, 0.84);
          wreckArt.door(0, 0, variant === 'sealed');
          g.restore();
        } finally { ctx = main; }
      } else {
        const s = id === 'foundry' ? foundryDoor(variant === 'sealed') : id === 'roost' ? portalArt(0, variant === 'sealed' ? 'hearthLocked' : 'hearth') : mineDoor(id === 'sealed');
        g.drawImage(s.cv, 0, 0, cv.width, cv.height);
      }
    } else if (kind === 'boss') {
      const s = mon(id);
      w = 44; h = 46; cv.width = w * 2; cv.height = h * 2;
      g.translate(w, h * 2 - 4); g.scale(-0.47, 0.47);
      g.drawImage(s.cv, -s.ax*s.k, -s.ay*s.k);
    } else if (kind === 'cast') { // a story resident: feet on the bottom edge
      const s = bellroot.frame(id, 0, tier ? variant + ':' + tier : variant || ''); // the pose is "act:light"
      w = id === 'wick' ? 82 : 64; h = 72; cv.width = w * s.k; cv.height = h * s.k; g.drawImage(s.cv, (w / 2 - s.ax) * s.k, (70 - s.ay) * s.k);
    } else if (kind === 'hero' || kind === 'folk') { // standing figures: feet on the bottom edge
      const wcol = skin && COMPANIONS[skin] ? COMPANIONS[skin].wcol : '';
      const s = kind === 'folk' ? folk(id, 0) : id ? hero(id, 'idle', 0, +tier || 0, variant || false, +armor || 0, false, wcol, skin || '') : heroOf(G.p, 'idle', 0);
      const a = id ? +armor || 0 : (G.p ? visibleArmor(G.p) : 0);
      w = a >= 6 && a <= 8 || a >= 20 ? 82 : 64; h = 64; cv.width = w * s.k; cv.height = h * s.k; g.drawImage(s.cv, (w / 2 - 2 - s.ax) * s.k, (62 - s.ay) * s.k);
    } else {
      const s = kind === 'gear' ? gearArt(id, +variant || 0, tier || null) : kind === 'item' ? itemArt(id) : kind === 'coin' ? coinArt(0) : iconArt(id);
      w = h = kind === 'coin' ? 12 : 22; cv.width = cv.height = w * s.k; g.drawImage(s.cv, ((w - s.w) >> 1) * s.k, ((h - s.h) >> 1) * s.k);
    }
    cv.style.width = `calc(var(--u) * ${w})`; cv.style.height = `calc(var(--u) * ${h})`;
  }
}
const pic = (id, color) => `<canvas class="pic" data-pic="${id}"${color ? ` style="border-color:${color}"` : ''}></canvas>`;
const live = () => [...document.querySelectorAll('#ui button:not(:disabled)')];
function show(html, kind, close = 'Close', extra = '') { // close: label of the button under the scrolling part, or '' for none
  const u = document.getElementById('ui'), body = () => u.querySelector('.body'), same = G.ui === kind && body(), top = same ? body().scrollTop : 0;
  const was = same ? [...u.querySelectorAll('button')].indexOf(document.activeElement) : -1; // keep the place after an action redraws the menu
  clearInput(); G.paused = true; G.ui = kind; u.hidden = false;
  u.dataset.screen = kind;
  u.innerHTML = `<div class="panel"><div class="body">${html}</div>${close ? `<div class="foot">${extra}<button class="big" onclick="closeUI()">${close} (Esc)</button></div>` : ''}</div>`;
  if (kind === 'title') paintTitle(u.querySelector('h1'));
  paint(u); body().scrollTop = top;
  const all = [...u.querySelectorAll('button')], next = was < 0 ? null : all.slice(was).find(b => !b.disabled);
  (next || u.querySelector('.cards:not(.roster) button') || u.querySelector('.go:not(:disabled)') || u.querySelector('.card') || all.at(-1)).focus({ preventScroll: true });
}
function closeUI() {
  if (!G.ui || G.ui === 'title') return;
  if (G.ui === 'create' || G.ui === 'account') return title();
  const key = document.getElementById('classKey');
  if (key && G.p) key.textContent = ABILITY[G.p.cls].key;
  document.getElementById('ui').hidden = true; G.ui = null; G.paused = false;
  const scene = SPEECH; SPEECH = null;
  scene?.then?.(); save();
}
// ---------- story lines ----------
// One line at a time, low on the screen so the scene stays in view. Closing early still runs scene.then: skipping loses nothing.
const VOICE = {
  neri: ['Neri', 'cast:neri', '#9c5a12'], wick: ['Wick', 'cast:wick', '#b83a2e'], odo: ['Odo', 'cast:odo', '#23727c'], mira: ['Elder Mira', 'folk:elder', '#3f8344'],
  clover: ['Clover', 'cast:clover', '#d4486a'], sorrel: ['Sorrel', 'cast:sorrel', '#1e8268'], flint: ['Smith Flint', 'cast:flint', '#b85c34'], penn: ['Penn', 'cast:penn', '#3c68b8'],
  sable: ['Sable', 'hero:ranger:assassin:5:15:sable', '#c45be0'], bryn: ['Sir Bryn', 'hero:knight:paladin:5:13:bryn', '#5298e8'],
};
let SPEECH = null;
function speak(scene, i = 0) {
  if (typeof document === 'undefined') return scene.then?.(); // headless: only the outcome
  SPEECH = scene;
  const [who, text] = scene.lines[i], [name, pic, color] = VOICE[who] || [], last = i === scene.lines.length - 1;
  const art = who !== 'wick' ? pic : flag('wickLit') ? pic + '::amber' : G.mapId === 'glass' ? pic + ':sit:out' : pic;
  let extra = last ? '' : btn('Next (Enter)', `speak(SPEECH, ${i + 1})`, true, 'go');
  if (last && scene.offer) extra += btn('Accept quest', `SPEECH=null;questAccept('${scene.offer}');closeUI()`, true, 'go');
  if (scene.forgeBtn) extra += btn('Open Forge', `SPEECH=null;forge()`, true, last && !scene.offer && !scene.ask ? 'go' : '');
  const ask = last && scene.ask ? `<div class="answers"><b>${scene.ask[0]}</b>${scene.ask[2].map((label, n) => btn(label, `SPEECH=null;questAnswer('${scene.id}',${n})`)).join('')}</div>` : '';
  show((who ? `<div class="who"><canvas class="por" data-pic="${art}"></canvas><div class="say"><b style="--tone:${color}">${name}</b><p>${text}</p></div></div>` : `<p class="tale">${text}</p>`) + ask,
    'speak', last ? 'Close' : 'Skip', extra);
}


const classCards = act => `<div class="cards">${Object.entries(CLASSES).map(([id, c]) => `<button class="card" onclick="${act(id)}"><canvas data-pic="hero:${id}"></canvas><b>${c.name}</b><span>${c.blurb}</span><i>${c.skills.filter(k => k.key && !k.adv).map(k => k.name).join(' · ')}</i>
  <span class="innate"><canvas data-pic="icon:${ABILITY[id].icon}"></canvas>${ABILITY[id].name}<kbd>${ABILITY[id].key}</kbd></span></button>`).join('')}</div>`;
function title() {
  const key = document.getElementById('classKey');
  if (key) key.textContent = 'Z / ↑↑';
  const saves = Array.from({ length: HEROES }, (_, i) => loadSave(i));
  const slots = saves.map((s, i) => {
    const cls = s?.cls || Object.keys(CLASSES)[i];
    const portrait = `<span class="stage"><canvas data-pic="hero:${cls}:${s?.path || ''}:${s?.eq.weapon?.t || 0}:${s ? visibleArmor(s) : 0}"></canvas></span>`;
    if (!s) return `<button class="card slot empty" onclick="create(${i})">
      <small>Slot ${i + 1}</small>${portrait}<b>New hero</b><span class="play">Create</span></button>`;
    return `<div class="card slot"><small>Slot ${i + 1}</small>${portrait}<b>Lv ${s.lvl} ${className(s)}</b>
      ${btn('Play', `startGame(${i})`, true, 'go play')}
      <div class="btns">${btn(DIFF[s.diff].name, `cycleDiff(${i})`)}${btn('Delete', `dropHero(${i})`, true, 'delete')}</div></div>`;
  });
  show(`<h1>Leafbound</h1><div class="cards roster">${slots.join('')}</div>
    <p class="guide">Arrows choose · Enter confirms${saves.some(Boolean) ? ' · Gold buttons change difficulty' : ''}</p>${accountLine()}`, 'title', '');
}
function create(i, diff = 1) {
  const first = G.ui !== 'create';
  show(`<h2>New hero</h2><div class="btns mid">${DIFF.map((d, k) => btn(d.name, `create(${i},${k})`, true, k === diff ? 'go' : '')).join('')}</div><p class="sub">${DIFF[diff].note}</p>
    ${classCards(id => `startGame(${i},'${id}',${diff})`)}<p>${btn('Back', 'title()')}</p>`, 'create', '');
  if (first) document.querySelectorAll('#ui .card')[i]?.focus({ preventScroll: true });
}
function cycleDiff(i) { G.slot = i; G.p = loadSave(i); if (G.p) { G.p.diff = (G.p.diff + 1) % DIFF.length; save(); } G.p = null; title(); }
function dropHero(i) { if (!confirm('Delete this hero? This cannot be undone.')) return; try { localStorage.removeItem(slotKey(i)); if (ACCOUNT.user) accountPush(i); } catch { /* storage is unavailable: nothing to delete */ } title(); }
function startGame(i, cls, diff = 1) { // cls: start a new hero in slot i; without it, continue the saved one
  G.slot = i;
  const p = cls ? newPlayer(cls) : loadSave(i);
  if (!p) return;
  if (cls) p.diff = diff;
  G.p = p; G.log = []; loadMap(p.home, MAPS[p.home].start); G.ui = 'game'; closeUI();
  say(cls ? 'Welcome to Hearthvale! Talk to Elder Mira (E), then head east.' : 'Welcome back to ' + G.map.name + '.', '#ffd23f');
  storyHint();
}

// ---------- gear rows shared by bag, forge and shop ----------
const dismantleAll = maxR => salvageBulk(maxR);
function gearIconBadge(it, p) {
  const catId = gearCatalogId(it);
  const picId = catId ? `gear:${it.s}:${it.t}:${catId}` : (it.s === 'weapon' && ICONART[weaponIcon(p)] ? 'icon:' + weaponIcon(p) : 'gear:' + it.s + ':' + it.t);
  const r = it.r || 0, col = RARITY[r].color;
  const icon = `<span class="gearIcon r${r}" style="--rc:${col}">${pic(picId, col)}</span>`;
  const mark = it.set ? `<span class="insignia ${it.set}" style="--set:${SETS[it.set].color}">${icon}</span>` : icon;
  return it.stars ? `<div class="starGear" aria-hidden="true">${mark}<i>${'★'.repeat(it.stars)}</i></div>` : mark;
}
function gearRow(it, button = '') {
  const p = G.p, cur = p.eq[it.s], diff = cur && cur !== it ? gearStat(it) - gearStat(cur) : 0, low = p.lvl < itemLevel(it);
  const r = it.r || 0, meta = gearMeta(it), srcKey = gearSource(it), src = GEAR_SOURCES[srcKey];
  const srcTag = meta ? `<i class="srcTag" style="--src:${src.color}">${src.name}</i>` : '';
  const affLine = it.aff?.length ? `<small class="affLine">${it.aff.map(describeAffix).join(' · ')}</small>` : '';
  const pasObj = gearPassive(it);
  const pasLine = pasObj ? `<small class="pasLine">✦ <b>${pasObj.name}</b>: ${pasObj.desc}</small>` : '';
  return `<div class="row gearRow r${r}" style="--rc:${RARITY[r].color}">${gearIconBadge(it, p)}<span><span class="gearTitle"><span style="--tone:${RARITY[r].color}">${gearName(it, p)}</span> <em>Lv ${itemLevel(it)}</em>${srcTag}${gearElement(it) ? elemTag(gearElement(it)) : ''}</span>
    <small>${it.set ? `<b style="--tone:${SETS[it.set].color}">${SETS[it.set].name}</b> · ` : ''}${cur === it && p.cards[it.s] ? '◆ ' + MON[p.cards[it.s]].name + ' · ' : ''}+${gearStat(it)} ${GEAR[it.s].label}${weaponAspd(it) ? ` · ${weaponAspd(it) > 0 ? 'Fast +' : 'Heavy '}${weaponAspd(it)}%` : ''}${diff ? ` <b class="${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '▲' : '▼'} ${Math.abs(diff)}</b>` : ''}${low ? ` · level too low` : ''}</small>${affLine}${pasLine}</span>${button}</div>`;
}
const signPic = el => `<canvas class="sign" data-pic="icon:el_${el || 'none'}" style="--tone:${ELEMENTS[el]?.color || '#aab2c8'}" aria-hidden="true"></canvas>`;
const elemTag = el => `<b class="elemTag" style="--tone:${ELEMENTS[el]?.color || '#c3cbe0'}">${signPic(el)}${elementName(el)}</b>`;
const foeTag = d => isElement(d.el) ? `${elemTag(d.el)} <span class="weak">weak to ${elemTag(beatenBy(d.el))}</span>` : elemTag(null);
const btn = (label, act, ok = true, cls = '') => `<button class="${cls}" ${ok ? '' : 'disabled'} onclick="${act}">${label}</button>`;
const row = (label, note, button, icon = '') => `<div class="row">${icon}<span>${label}<small>${note}</small></span><div class="btns">${button}</div></div>`;
const price = n => `<canvas class="coin" data-pic="coin:0"></canvas>${n}`;

function bag() {
  const p = G.p, prog = codexProgress(p), bestR = maxEquippedRarity(p);
  const items = Object.keys(ITEMS).filter(id => p.inv[id]).map(id => `<span class="chip${ITEMS[id].forge ? ' essence' : ''}">${pic('item:' + id)}<b>×${p.inv[id]}</b><em>${ITEMS[id].name}</em></span>`).join('');
  show(`<h2>Equipment</h2><div class="book"><aside>
    <div class="portrait r${bestR}" style="--rc:${RARITY[bestR].color}"><canvas data-pic="hero:"></canvas><b>${className(p)}</b><small>Level ${p.lvl} · ${DIFF[p.diff].name}</small></div><div class="grid"><span>Attack</span><b>${Math.round(p.atk)}</b><span>Defense</span><b>${p.def}</b><span>Max HP</span><b>${p.maxHp}</b><span>Max MP</span><b>${p.maxMp}</b>
    <span>Critical</span><b>${p.crit}%</b><span>Back attack</span><b>+${Math.round(backBonus(p) * 100)}%</b><span>Coins</span><b class="gold">${p.coins}</b></div></aside><section>
    <div class="btns mid">${btn('Forms · ' + formsFor(p)[p.form], 'armory()')}${btn('Elements · ' + elementName(gearElement(p.eq.weapon)), "forge('infuse')")}${btn('Monster cards', 'album()')}${btn(G.mapId === 'bell' ? 'Night Market' : 'Wardrobe', 'market()')}${btn('Familiars' + (p.fam ? ' ★' : ''), 'familiars()')}${btn('Forge · ' + p.scrap, 'forge()')}${btn(`Codex · ${prog.found}/${prog.total}`, 'codex()')}</div>
    <h3>Equipped</h3><div class="equipped">${SLOTS.map(s => p.eq[s] ? gearRow(p.eq[s]) : row(`<em>No ${s}</em>`, 'Empty slot', '', pic('gear:' + s, '#b9a57a'))).join('')}
    </div>${setLines(p)}<h3>Bag gear (${p.bag.length} / ${BAG_MAX})</h3>${p.bag.map((it, i) => gearRow(it, btn('Equip', `act(equip,${i})`, p.lvl >= itemLevel(it)))).join('') || '<p class="sub">No spare gear. Monsters, chests, bosses and dungeons drop it.</p>'}
    <h3>Items & Essences</h3><div class="chips">${items || '<p class="sub">Empty</p>'}</div>
    </section></div>`, 'bag', 'Close', btn('Change hero', 'save();location.reload()'));
}
// What the sets the hero wears give: two pieces a stat, all four an effect.
const setLines = p => {
  const active = Object.entries(SETS).filter(([id]) => setCount(p, id));
  if (!active.length) return '';
  return `<div class="setList">${active.map(([id, d]) => {
    const n = setCount(p, id);
    const pips = Array.from({ length: SLOTS.length }, (_, i) => `<i${i < n ? ' class="lit"' : ''}></i>`).join('');
    return `<div class="setCard" style="--set:${d.color}">
      <div class="setHead"><b style="--tone:${d.color}">${d.name}</b><span class="pips">${pips}</span><em>${n}/${SLOTS.length}</em></div>
      <small><span class="${n >= 2 ? 'up' : ''}">2pc: ${d.two[2]}</span> · <span class="${n === SLOTS.length ? 'up' : ''}">4pc: ${d.four[0]} — ${d.four[1]}</span></small>
    </div>`;
  }).join('')}</div>`;
};
function recipeTags(p, c) {
  const tag = (ok, text) => `<i class="matTag ${ok ? 'ok' : 'no'}">${text}</i>`;
  const list = [];
  if (c.scrap) list.push(tag(p.scrap >= c.scrap, `${c.scrap} scrap`));
  if (c.coins) list.push(tag(p.coins >= c.coins, `${c.coins}g`));
  if (c.crystals) list.push(tag(p.crystals >= c.crystals, `${c.crystals}◆`));
  if (c.horns) list.push(tag(p.horns >= c.horns, `${c.horns} Horn`));
  for (const [id, n] of Object.entries(c.items || {})) list.push(tag((p.inv[id] || 0) >= n, `${n} ${ITEMS[id].name}`));
  return list.join('');
}
let forgeTab = 'gear';
function forge(tab) {
  if (tab) forgeTab = tab;
  else if (G.ui !== 'forge') forgeTab = 'gear';
  const p = G.p, town = G.map.hub, t = craftTier(p);
  const costText = c => `${c.scrap}s` + (c.coins ? ` · ${c.coins}g` : '') + (c.crystals ? ` · ${c.crystals}◆` : '');
  const refineBtn = (it, i) => {
    const c = refineCost(it);
    if (c) return btn(`<span>${RARITY[it.r + 1].name}</span><small>${costText(c)}</small>`, `act(refine,${typeof i === 'string' ? `'${i}'` : i})`, canPay(p, c), 'temper');
    return `<em class="maxTag${it.r >= 4 ? ' mythic' : ''}">${RARITY[it.r].name}</em>`;
  };
  const attuneBtn = (it, i) => {
    const c = attuneCost(it, p);
    if (!c) return '';
    return btn(`<span>Lv ${p.lvl}</span><small>${c.scrap}s · ${c.coins}g</small>`, `act(attuneGear,${typeof i === 'string' ? `'${i}'` : i})`, canPayRecipe(p, c), 'temper attune');
  };
  const wallet = `<div class="forgeWallet"><span><b>${p.scrap}</b> scrap</span><span class="essG"><b>${p.inv.emberdust || 0}</b> Dust</span><span class="essB"><b>${p.inv.runespark || 0}</b> Ess</span><span class="essP"><b>${p.inv.voidcore || 0}</b> Core</span><span class="essM"><b>${p.inv.mythicshard || 0}</b> Prism</span><span class="crys">◆<b>${p.crystals}</b></span><span class="gold">${price(p.coins)}</span></div>`;
  const bar = `<div class="forgeBar"><div class="btns">${btn('Salvage & Refine', "forge('gear')", true, forgeTab === 'gear' ? 'go' : '')}${btn('Craft Exclusives', "forge('master')", true, forgeTab === 'master' ? 'go' : '')}${btn('Plain & Sets', "forge('craft')", true, forgeTab === 'craft' ? 'go' : '')}${btn('Elements', "forge('infuse')", true, forgeTab === 'infuse' ? 'go' : '')}</div>${wallet}</div>`;
  let body;
  if (forgeTab === 'gear') {
    const worn = SLOTS.filter(s => p.eq[s]).map(s => gearRow(p.eq[s], `<div class="forgeActs"><div class="btns">${attuneBtn(p.eq[s], s)}${refineBtn(p.eq[s], s)}</div></div>`)).join('');
    const bulkCount = maxR => p.bag.filter(it => it.r <= maxR && it.r < 4 && !it.set && !['boss', 'craft'].includes(gearSource(it))).length;
    const c0 = bulkCount(0), c1 = bulkCount(1);
    const bulkBar = p.bag.length ? `<div class="bulkBar"><span>Dismantle (keeps sets, Boss, Craft & Mythic):</span><div class="btns">${btn(`Common (${c0})`, 'act(dismantleAll,0)', town && c0 > 0)}${btn(`≤ Fine (${c1})`, 'act(dismantleAll,1)', town && c1 > 0)}</div></div>` : '';
    const spare = p.bag.map((it, i) => {
      const y = salvageYield(it);
      const mats = Object.values(y.items).reduce((a, b) => a + b, 0);
      const sub = [mats ? `+${mats} mat${mats > 1 ? 's' : ''}` : '', y.crystals ? `+${y.crystals}◆` : ''].filter(Boolean).join(' ');
      const title = formatYield(y);
      const salvBtn = `<button class="temper" title="${title}" ${town ? '' : 'disabled'} onclick="act(salvage,${i})"><span>+${y.scrap} scrap</span>${sub ? `<small>${sub}</small>` : ''}</button>`;
      return gearRow(it, `<div class="forgeActs"><div class="btns">${salvBtn}${attuneBtn(it, i)}${refineBtn(it, i)}</div></div>`);
    }).join('') || '<p class="sub">No spare gear to salvage.</p>';
    body = `<div class="forgeCols"><div><h3>Worn</h3>${worn}</div><div><h3>Bag gear (${p.bag.length} / ${BAG_MAX})</h3>${bulkBar}${spare}</div></div>`;
  } else if (forgeTab === 'master') {
    const bell = SETS.bellsmith;
    const renderRecipe = id => {
      const d = GEAR_CATALOG[id], r = d.craftR ?? 2, lvl = clamp(Math.max(d.minLvl, p.lvl), 1, MAX_LVL);
      const preview = { id, s: d.s, t: Math.max(tierForLevel(d.minLvl), tierForLevel(lvl)), r, ilvl: lvl, ...(d.set && { set: d.set }) };
      const pasObj = d.passive ? GEAR_PASSIVES[d.passive] : null;
      const ok = canCraftExclusive(p, id);
      return `<div class="row gearRow r${r} recipeRow" style="--rc:${RARITY[r].color}">${gearIconBadge(preview, p)}<span>
        <span class="gearTitle"><span style="--tone:${RARITY[r].color}">${RARITY[r].name} ${d.name}</span> <em>Lv ${lvl}</em><i class="srcTag" style="--src:${GEAR_SOURCES.craft.color}">Craft Only</i></span>
        <small>+${gearStat(preview)} ${GEAR[d.s].label}${d.set ? ` · <b style="--tone:${SETS[d.set].color}">${SETS[d.set].name}</b>` : ''}${pasObj ? ` · <b class="pasText">✦ ${pasObj.name}</b>: ${pasObj.desc}` : ''}</small>
        <div class="matList">${recipeTags(p, d.recipe)}</div></span>
        ${btn(p.bag.length >= BAG_MAX ? 'Bag full' : 'Forge', `act(craftExclusive,'${id}')`, ok, ok ? 'go' : '')}</div>`;
    };
    const bellIds = CRAFT_RECIPES.filter(id => GEAR_CATALOG[id].set === 'bellsmith');
    const soloIds = CRAFT_RECIPES.filter(id => !GEAR_CATALOG[id].set);
    body = `<div class="blueprint" style="--set:${bell.color}"><div class="setHead"><b style="--tone:${bell.color}">Craft-Only Set · ${bell.name}</b><em>${setCount(p, 'bellsmith')}/4 worn</em><i class="srcTag" style="--src:${GEAR_SOURCES.craft.color}">Never Drops</i></div>
      <small>2pc: ${bell.two[2]} · 4pc: ${bell.four[0]} — ${bell.four[1]}</small></div>
      <div class="recipeGrid">${bellIds.map(renderRecipe).join('')}</div>
      <h3>Masterwork Exclusives · Craft Only</h3>
      <div class="recipeGrid">${soloIds.map(renderRecipe).join('')}</div>`;
  } else if (forgeTab === 'infuse') body = infuseBody(p);
  else {
    const room = p.bag.length < BAG_MAX, plain = craftCost(p);
    const make = (slot, set) => btn(GEAR[slot].names?.[t] || 'Weapon', `act(craft,'${slot}'${set ? `,'${set}'` : ''})`, room && canPay(p, craftCost(p, set)));
    const blueprints = Object.entries(SETS).filter(([, d]) => !d.craftOnly).map(([id, d]) => {
      const found = ownsSet(p, id), n = setCount(p, id), c = craftCost(p, id);
      const dung = Object.values(DUNGEONS).find(q => q.sets.includes(id));
      return `<div class="blueprint ${found ? '' : 'locked'}" style="--set:${d.color}">
        <div class="setHead"><b style="--tone:${d.color}">${d.name} · Rare</b><em>${n}/${SLOTS.length} worn</em><span class="recipe">${costText(c)} each</span></div>
        <small>2pc: ${d.two[2]} · 4pc: ${d.four[0]} — ${d.four[1]}</small>
        ${found ? `<div class="btns">${SLOTS.map(s => make(s, id)).join('')}</div>` : `<small class="sub">Find a piece from the boss of ${dung ? dung.name : 'a dungeon'} to unlock set crafting.</small>`}
      </div>`;
    }).join('');
    body = `<h3>Make common · Tier ${t + 1}</h3>${row('<b>Common gear</b> · scales to your level', costText(plain) + ' each', SLOTS.map(s => make(s)).join(''))}
      <h3>Dungeon set blueprints</h3>${blueprints}`;
  }
  show(`<h2>Forge</h2>${bar}${body}
    <p class="sub">${town ? (forgeTab === 'gear' ? 'Dismantle spare gear for scrap, essences and materials. Attune raises item level; Refine caps at Epic.' : forgeTab === 'master' ? 'Masterworks are Forge-exclusive and never drop. They scale to your level when forged.' : forgeTab === 'infuse' ? '' : 'Dungeon sets drop from dungeon bosses. Craft missing pieces once found.') : 'The forge works in a town.'}</p>`,
    'forge', 'Close', btn('Bag (I)', 'bag()') + btn('Gear Codex', 'codex()'));
}
// The Elements tab: what the hero strikes and stands with on the left, the chart and the motes on the right.
const moteFoes = el => Object.values(MON).filter(d => d.el === el && !d.boss && !d.prop).sort((a, b) => a.lvl - b.lvl).slice(0, 3).map(d => `${d.name} ${d.lvl}`).join(' · ');
function infuseBody(p) {
  const slot = (s, title, note) => {
    const it = p.eq[s];
    if (!it) return `<div class="infuse"><h3>${title}</h3><p class="sub">Wear one first.</p></div>`;
    const now = gearElement(it), c = infuseCost(it, ELEMENT_IDS.find(el => el !== now));
    const picks = [null, ...ELEMENT_IDS].map(el => {
      const cost = infuseCost(it, el), on = el === now, have = el ? p.inv[ELEMENTS[el].mote] : 0;
      return btn(`${signPic(el)}<span>${elementName(el)}</span><small>${on ? 'Worn' : el ? `${have}/${ELEM.motes}` : 'Free'}</small>`, `act(infuseGear,'${s}',${el ? `'${el}'` : null})`, !on && canPayRecipe(p, cost), 'elem' + (on ? ' active' : ''));
    }).join('');
    return `<div class="infuse" style="--tone:${ELEMENTS[now]?.color || '#8d97b5'}"><h3>${title} · ${elemTag(now)}</h3><p>${gearName(it, p)} <small>${note} · a change costs ${ELEM.motes} motes, ${c.scrap} scrap, ${c.coins}g</small></p><div class="elemGrid">${picks}</div></div>`;
  };
  const chart = ELEMENT_IDS.map(el => {
    const d = ELEMENTS[el];
    return `<div class="elemRow" style="--tone:${d.color}">${signPic(el)}<span><b>${d.name}</b> beats <b style="--tone:${ELEMENTS[d.beats].color}">${elementName(d.beats)}</b> · weak to <b style="--tone:${ELEMENTS[beatenBy(el)].color}">${elementName(beatenBy(el))}</b>
      <small>${d.effect}</small><small class="from">Motes: ${moteFoes(el)}</small></span><i>${pic('item:' + d.mote)}×${p.inv[d.mote]}</i></div>`;
  }).join('');
  return `<div class="infuseCols"><div>${slot('weapon', 'Weapon', 'strikes with it')}${slot('armor', 'Armor', 'defends with it')}
    <div class="elemRule"><b>Weapon vs a boss with an element</b> strong ×${ELEM.boss[2]} · any other ×${ELEM.boss[1]} · resisted ×${ELEM.boss[0]}<br><b>Armor</b> strong or same ×${ELEM.guard[0]} damage · weak ×${ELEM.guard[2]}<br>Normal is free, never weak and never strong.<br>A change keeps the look and the stats of the piece.</div></div><div class="elemChart">${chart}</div></div>`;
}
let codexFilter = 'all';
function codexHint(d) {
  if (d.src === 'boss') return `Drops only from ${MON[d.boss]?.name || 'a boss'}`;
  if (d.src === 'dungeon') return `${DUNGEONS[d.dungeon]?.name || 'Dungeon'}${d.set ? ` · ${SETS[d.set].name} Set` : ' Relic'}`;
  if (d.src === 'chest') return ['Treasure chests across the valley', 'Dash-jump parkour chests', 'Summit & Tidewell secret chests'][d.chestTier || 0];
  if (d.src === 'quest') return `Reward of the quest ${QUESTS[d.quest].name}`;
  if (d.src === 'craft') return `Forge exclusive · Lv ${d.minLvl}+${d.set ? ` · ${SETS[d.set].name} Set` : ''}`;
  const places = (d.biomes || []).slice(0, 3).map(k => MAPS[k]?.name).filter(Boolean).join(', ');
  return places ? `Wild drops in ${places}` : 'Field monster drops';
}
function codex(filter) {
  if (filter) codexFilter = filter;
  else if (G.ui !== 'codex') codexFilter = 'all';
  const p = G.p, total = codexProgress(p);
  const filters = [['all', 'All'], ['world', 'Field'], ['boss', 'Boss Only'], ['dungeon', 'Dungeon Only'], ['chest', 'Chest Only'], ['craft', 'Craft Only']];
  const tabs = filters.map(([k, label]) => {
    const pr = codexProgress(p, k === 'all' ? null : k);
    return btn(`${label} · ${pr.found}/${pr.total}`, `codex('${k}')`, true, codexFilter === k ? 'go' : '');
  }).join('');
  const list = GEAR_IDS.filter(id => codexFilter === 'all' || GEAR_CATALOG[id].src === codexFilter);
  const cards = list.map(id => {
    const d = GEAR_CATALOG[id], found = p.codex?.includes(id), src = GEAR_SOURCES[d.src];
    const r = d.craftR ?? QUESTS[d.quest]?.r ?? (d.src === 'boss' || d.src === 'dungeon' ? 3 : d.src === 'chest' && d.chestTier === 2 ? 4 : 2);
    const sample = { id, s: d.s, t: tierForLevel(d.minLvl), r, ilvl: d.minLvl, ...(d.set && { set: d.set }) };
    const pasObj = d.passive ? GEAR_PASSIVES[d.passive] : null;
    return `<div class="codexItem ${found ? 'found' : 'unseen'} r${r}" style="--rc:${RARITY[r].color};--src:${src.color}">
      ${gearIconBadge(sample, p)}
      <div class="codexInfo">
        <span class="gearTitle"><b style="--tone:${found ? RARITY[r].color : '#8b95a5'}">${d.name}</b><i class="srcTag" style="--src:${src.color}">${src.name}</i></span>
        <small>${traitName(d.s)}${d.el ? ' · ' + elementName(d.el) : ''} · ${codexHint(d)}</small>
        ${pasObj ? `<small class="pasLine">✦ <b>${pasObj.name}</b>: ${pasObj.desc}</small>` : d.set ? `<small class="affLine">Set: ${SETS[d.set].name} (${SETS[d.set].two[2]})</small>` : ''}
      </div></div>`;
  }).join('');
  show(`<h2>Gear Codex</h2>
    <p class="sub">Discovered <b class="up">${total.found} / ${total.total}</b> unique pieces · Equipment stats scale to the level at which you drop or forge them.</p>
    <div class="btns mid codexTabs">${tabs}</div>
    <div class="codexGrid">${cards}</div>`,
    'codex', 'Close', btn('Bag (I)', 'bag()') + btn('Forge', 'forge()'));
}
function skills() {
  const p = G.p, c = CLASSES[p.cls], path = PATHS[p.path], trait = path?.traits[p.trait];
  const label = p.trait ? 'Paths · ' + traitName(p.trait) : path ? 'Paths and traits' : 'Class paths';
  const list = c.skills.map(sk => {
    const lv = p.skills[sk.id], open = sk.adv ? p.adv : p.lvl >= sk.lvl;
    const [name, desc] = path?.[sk.key] || [sk.name, sk.desc];
    const factor = path?.power?.[sk.key] || 1;
    const repeat = factor === 1 ? '' : p.path === 'assassin' ? ' per pass' : ' per pulse';
    const now = sk.key ? Math.round(skillPower(p, sk, Math.max(1,lv))*factor*100) + '% damage' + repeat +
      ' · ' + skillCost(p,sk) + ' MP · ' + (+skillCooldown(p,sk).toFixed(2)) + 's' + (sk.interrupt ? ' · Interrupt' : '') : 'Passive';
    const lock = sk.adv ? 'Choose a path at level ' + sk.lvl : 'Unlocks at level ' + sk.lvl;
    const bonus = trait?.[sk.key] ? `<span class="up">★ ${trait[sk.key]}</span>` : '';
    const marks = Array.from({length:SKILL_MAX}, (_,i) => '<i' + (i<lv?' class="lit"':'') + '></i>').join('');
    const title = sk.adv && !path ? 'Path skill' : name;
    return '<div class="lesson ' + (open?'':'locked') + '">' + pic('icon:' + skillIcon(p,sk)) +
      '<div class="ability"><b>' + title + '</b>' + '<kbd>' + (sk.key ? keyName(sk) : 'Passive') + '</kbd>' + (sk.key ? elemTag(strikeElement(p, sk)) : '') +
      '<small>' + (sk.adv && !path ? 'Your path unlocks a new skill on B.' : desc) + '</small>' +
      (open && !sk.key ? '' : '<small class="effect">' + (open?now:lock) + (bonus && ' · ' + bonus) + '</small>') + '</div>' +
      '<div class="level">' + lv + ' / ' + SKILL_MAX + '<div class="ranks">' + marks + '</div></div>' +
      btn(lv===SKILL_MAX?'Max':'+1', "act(learn,'" + sk.id + "')", open && p.sp>0 && lv<SKILL_MAX) + '</div>';
  }).join('');
  const own = ABILITY[p.cls];
  const technique = `<div class="lesson innate">${pic('icon:' + own.icon)}
    <div class="ability"><b>${own.name}</b><kbd>${own.key}</kbd><small>${own.desc}</small></div></div>`;
  show('<h2>Skills</h2><div class="book"><aside><div class="portrait"><canvas data-pic="hero:"></canvas>' +
    '<b>' + className(p) + '</b><small>Level ' + p.lvl + '</small></div>' +
    '<strong class="points">✦ &nbsp;' + p.sp + ' skill points</strong>' +
    btn(label,'paths()',true,'go') + btn('Skill tree','skillTree()') + btn('Passive tree','talents()') +
    btn('Attributes · ' + pointsLeft(p),'attributeMenu()') +
    `<div class="dashHelp"><b>Dash · ← ← or → →</b><br>Every dash is a dodge<br>X after a dodge · +${EVADE.bonus*100}%</div>
    </aside><section>${technique}${list}</section></div>`, 'skills', 'Close',
    path ? `<small class="${mastery(p)?'up':'sub'}">★ ${path.mastery[0]} · Lv ${MAX_LVL} · ${path.mastery[1]}</small>` : '');
}
function paths() {
  const p = G.p, path = PATHS[p.path], canSwitch = G.map.hub;
  const cards = pathsFor(p.cls).map(id => {
    const spec = PATHS[id], active = id === p.path;
    const ready = p.adv ? canSwitch : p.lvl >= ADV_LVL;
    return `<div class="path ${active ? 'selected' : ''}" style="--accent:${spec.color}">
      <div class="banner"><canvas data-pic="hero:${p.cls}:${id}:${p.eq.weapon?.t || 0}:${visibleArmor(p)}"></canvas>
        <div><b>${spec.name}</b><br>B · ${spec.B[0]}</div></div>
      <div class="detail">${spec.B[1]}<br><b style="--tone:${spec.color}">Lv ${MAX_LVL} · ${spec.mastery[0]}</b></div>
      ${btn(active ? 'Active' : path ? 'Switch' : 'Choose', `act(advance,'${id}')`, !active && ready, active ? 'active' : ready ? 'go' : '')}
    </div>`;
  }).join('');
  const choices = path ? Object.entries(path.traits).map(([id, mods]) => {
    const active = p.trait === id, ready = p.lvl >= traitLevel(p) && (!p.trait || canSwitch);
    return row(`<b>${traitName(id)}</b>`, Object.entries(mods).map(([key, note]) => `<b>${key}</b> ${note}`).join(' · '),
      btn(active ? 'Active' : p.trait ? 'Switch' : 'Choose', `act(chooseTrait,'${id}')`, !active && ready, active ? 'active' : ''));
  }).join('') : '';
  const note = !path ? `Level ${ADV_LVL} · +10% attack and max HP · Free skill on B`
    : canSwitch ? 'Switch freely in town. Keep skill ranks and pick a new trait.' : 'Visit either town to change your path or trait.';
  show(`<h2>${CLASSES[p.cls].name} paths</h2><p>${note}</p>
    <div class="cards">${cards}</div>
    <h3>Traits · Level ${traitLevel(p)}</h3>${choices || '<p>Choose a path to see its traits.</p>'}`,
    'paths', 'Close', btn('Skills (K)', 'skills()'));
}

function talents() {
  const p = G.p;
  const columns = TALENTS.map(branch => {
    const cards = branch.nodes.map(([id, name, icon, note], i) => {
      const rank = p.talents[id], ready = talentReady(p, branch, i), max = rank === TALENT_MAX;
      const dots = Array.from({ length: TALENT_MAX }, (_, j) => '<i' + (j < rank ? ' class="lit"' : '') + '></i>').join('');
      const locked = !ready ? 'locked' : rank ? 'lit' : '';
      return `<button class="talent ${locked}" onclick="act(invest,'${id}')" ${!ready || !p.sp || max ? 'disabled' : ''}>
        <span class="node">${pic('icon:' + icon)}<b>${name}<br><span class="ranks">${dots}</span></b>
        <span class="number">${rank}/${TALENT_MAX}</span></span>
        <span class="benefit">${note}</span></button>`;
    }).join('');
    return `<div class="branch" style="--accent:${branch.color}"><div class="band">${branch.name}</div>${cards}</div>`;
  }).join('');
  show(`<h2>Passive tree</h2><p>${p.sp} skill points · Each rank costs 1 · Rank ${TALENT_GATE} unlocks the next talent</p>
    <div class="tree">${columns}</div><p>Bonuses stack per rank. Skills and talents share points.</p>`,
    'talents', 'Close', btn('Skills (K)', 'skills()') + btn(G.map.hub ? 'Reset points' : 'Reset in town', 'resetMenu()', G.map.hub && p.sp < p.lvl - 1));
}
function resetMenu(attrs = false) {
  const from = attrs ? 'attributeMenu' : G.ui === 'talents' ? 'talents' : 'skillTree';
  const action = attrs ? 'refundAttrs' : 'refundBuild';
  const message = attrs ? 'Refund all attribute points. Keep your skill ranks and talents.' :
    'Refund all skill ranks, tree choices and talents. Keep free skills, attributes, path and trait.';
  show('<h2>Reset points?</h2><p>' + message + '</p>' +
    btn('Refund points', `if (${action}()) ${from}()`) + btn('Cancel', from+'()', true, 'go'), 'reset', '');
}
function attributeMenu() {
  const p = G.p, left = pointsLeft(p);
  const rows = Object.entries(ATTRS).map(([id,[name,icon,note]]) => {
    const rank = p.attrs[id];
    const amounts = [1,5].map(n => btn('+' + n, `act(train,'${id}',${n})`, left >= n && rank+n <= ATTR_MAX)).join('');
    return row(`<b>${name}</b> · ${rank} / ${ATTR_MAX}`, note, amounts, pic('icon:' + icon));
  }).join('');
  show(`<h2>Attributes</h2><p>${left} points left · Earn one per level · Bonuses per point</p>
    <div class="statline">ATK ${Math.round(p.atk)} · HP ${p.maxHp} · MP ${p.maxMp} · SPD ${Math.round(p.spd)} · ASPD ${(1 / formCooldown(p, FORM_STATS[p.form])).toFixed(2)}/s · CRIT ${p.crit}%</div>
    ${rows}<p class="sub">Attribute points are separate from skill points.</p>`,
    'attributes', 'Close', btn('Skills (K)', 'skills()') + btn(G.map.hub ? 'Reset attributes' : 'Reset in town', 'resetMenu(true)', G.map.hub && left < p.lvl - 1));
}
function skillTree() {
  const p = G.p;
  const columns = CLASSES[p.cls].skills.filter(sk => sk.key).map((sk,index) => {
    const k = sk.key, rank = p.skills[sk.id], picks = p.forks[k];
    const name = PATHS[p.path]?.[k]?.[0] || (sk.adv ? 'Path skill' : sk.name);
    const tiers = FORKS[k].map((pair,i) => {
      const ready = rank >= FORK_RANKS[i] && picks.length >= i;
      const choices = pair.map(([id,label,note]) => {
        const active = picks[i] === id, ok = !active && ready && (picks[i] ? G.map.hub : p.sp > 0);
        return btn((active ? '★ ' : '') + label + '<br><span>' + note + '</span>',
          `act(chooseFork,'${k}',${i},'${id}')`, ok, active ? 'chosen' : '');
      }).join('');
      return `<div class="fork"><b>Rank ${FORK_RANKS[i]} · ${picks[i] ? 'Learned' : ready ? 'Choose one' : 'Locked'}</b>${choices}</div>`;
    }).join('');
    const available = (sk.adv ? p.adv : p.lvl >= sk.lvl) && rank < SKILL_MAX && p.sp;
    return `<div class="branch" style="--accent:${TALENTS[index]?.color || '#225f91'}">
      <div class="band">${keyName(sk)} · ${name}</div>
      <div class="root">${pic('icon:' + skillIcon(p,sk))} ${rank}/${SKILL_MAX}
        ${btn(sk.adv && !p.path ? 'Path' : !sk.adv && p.lvl < sk.lvl ? 'Lv '+sk.lvl : '+1', `act(learn,'${sk.id}')`, available)}</div>${tiers}</div>`;
  }).join('');
  show(`<h2>Skill tree</h2><p>${p.sp} skill points · 1 point per rank or choice · Switch choices freely in town</p>
    <div class="tree">${columns}</div>`, 'skillTree', 'Close',
    btn('Skills (K)', 'skills()') + btn('Passive tree', 'talents()') + btn(G.map.hub ? 'Reset points' : 'Reset in town','resetMenu()',G.map.hub && p.sp < p.lvl-1));
}
function album(slot = 'weapon') {
  const p = G.p;
  const tabs = SLOTS.map(s => btn(traitName(s), `album('${s}')`, s !== slot, slot === s ? 'active' : '')).join('');
  const list = Object.entries(CARDS).filter(([, [s]]) => s === slot).map(([id, [, note]]) => {
    const n = p.defeats[id] || 0, goal = cardGoal(id), earned = n === goal, active = p.cards[slot] === id;
    const where = Object.values(MAPS).find(map => map.spawns.some(([type]) => type === id)).name;
    const label = !earned ? n + ' / ' + goal + ' defeated' : active ? 'Remove' : p.eq[slot] ? 'Socket' : 'Equip ' + slot;
    return `<div class="monsterCard ${active ? 'socketed' : earned ? '' : 'missing'}">
      <div class="scene"><canvas data-pic="card:${id}"></canvas></div>
      <b>${MON[id].name}</b><small>${where}</small><span>${note}</span>
      ${btn(label,`socketCard('${id}');album('${slot}')`,earned && !!p.eq[slot], active ? 'active' : earned && p.eq[slot] ? 'go' : '')}</div>`;
  }).join('');
  const socket = p.cards[slot];
  const item = p.eq[slot] ? gearName(p.eq[slot],p) : 'No ' + slot + ' equipped';
  show(`<h2>Monster cards</h2><div class="btns mid">${tabs}</div>
    <p>${item} · ${socket ? MON[socket].name + ' card' : 'Empty socket'}</p>
    <div class="cards album">${list}</div>
    <p>Defeat each monster to earn its card. Each slot holds one card.</p>
    <p class="sub">Changing gear keeps the card. Swap or remove it for free.</p>`, 'album', 'Close', btn('Bag (I)', 'bag()'));
}

let marketTab;
function market(tab) {
  const p = G.p, here = G.mapId === 'bell';
  if (tab) marketTab = tab;
  else if (G.ui !== 'market') marketTab = (MARKET.find(it => it.id === p.look) || MARKET[0]).set;
  const tabs = [...new Set(MARKET.map(it => it.set))].map(set => {
    const all = MARKET.filter(it => it.set === set), n = all.filter(it => p.wardrobe.includes(it.id)).length;
    return btn(`${set} ${n}/${all.length}`, `market('${set}')`, set !== marketTab, set === marketTab ? 'active' : '');
  }).join('');
  const short = it => { // what is still missing, so that the button says what to collect
    const need = [['crystals', 'Crystal'], ['horns', 'Horn']].map(([k, name]) => [it[k] - p[k], name]).filter(([n]) => n > 0);
    return 'Need ' + (need.map(([n, name]) => `${n} ${name}${n > 1 ? 's' : ''}`).join(' + ') || it.coins - p.coins + ' coins');
  };
  const from = token => HUNTS.filter(h => h.token === token).map(h => `${h.name} (Lv ${h.level})`).join(' or ');
  const cards = MARKET.filter(it => it.set === marketTab).map(it => {
    const owned = p.wardrobe.includes(it.id), wearing = p.look === it.id;
    const cost = [it.crystals && it.crystals + ' Crystals', it.horns && it.horns + ' Horns'].filter(Boolean).join(' + ');
    const buy = canBuyLook(p,it);
    const button = owned
      ? btn(wearing ? 'Remove' : 'Wear', `act(wearLook,${wearing ? 'null' : "'" + it.id + "'"})`, true, wearing ? 'active' : 'go')
      : btn(p.lvl < it.lvl ? 'Requires Lv ' + it.lvl : buy ? 'Buy and wear' : here ? short(it) : 'Visit Bellhaven', `act(buyLook,'${it.id}')`, buy, buy ? 'go' : '');
    return `<div class="look ${it.id}" style="--hue:${it.color}">
      <div class="showcase"><canvas data-pic="look:${p.cls}:${p.path || ''}:${p.eq.weapon.t}:${it.look}"></canvas></div>
      <b>${it.name}</b><span class="quality">Outfit · Lv ${it.lvl}</span>
      <span class="desc">${it.note}</span>
      <span class="cost">${owned ? (wearing ? 'Equipped' : 'In wardrobe') : price(it.coins) + '<br>' + cost}</span>${button}</div>`;
  }).join('');
  show(`<h2>${here ? 'Night Market' : 'Wardrobe'}</h2>
    <p class="wallet">Lv ${p.lvl} · ${price(p.coins)} · ${p.crystals} Crystals · ${p.horns} Horns · ${p.wardrobe.length} / ${MARKET.length} outfits</p>
    <div class="btns mid">${tabs}</div>
    <div class="collection">${cards}</div>
    <p><b>Horns:</b> hunt ${from('Horn')}.<br><b>Crystals:</b> hunt ${from('Crystal')}, or clear a dungeon.</p>
    <p class="marketTip">${here ? 'Permanent outfits for this hero. Your equipment stats stay the same.' : 'Buy outfits at the Night Market in Bellhaven. Wear them anywhere.'}</p>`,
    'market', 'Close', btn('Bag (I)', 'bag()') + (G.map.hub ? btn('Hunt board', 'hunts()') : ''));
}

function armory() {
  const p = G.p, melee = closeRange(p);
  const rows = formsFor(p).map((name,i) => {
    const form = FORM_STATS[i], active = i === p.form, count = i === 2 ? 5 : !i && melee ? 2 : 1;
    const note = ['Normal range', 'Short range', 'Long range'][i] + ' · ' + count + (count === 1 ? ' target' : ' targets');
    const stats = Math.round(form.damage * 100) + '% of base damage every ' + +formCooldown(p,form).toFixed(2) + 's';
    return row(`<b>${name}</b> · ${form.label}`, note + '<br>' + stats,
      btn(active ? 'Active' : 'Equip', `act(setForm,${i})`, G.map.hub && !active, active ? 'active' : ''), pic('icon:' + form.icon));
  }).join('');
  show(`<h2>Weapon forms</h2><p>${gearName(p.eq.weapon, p)} · +${gearStat(p.eq.weapon)} attack</p>
    ${rows}<p class="sub">Element: ${elemTag(gearElement(p.eq.weapon))}. The forge can change it.</p>`, 'armory', 'Close', btn('Bag (I)', 'bag()') + btn('Elements', "forge('infuse')"));
}
// The bosses behind a door, in order: what they are made of, so the hero can prepare before walking in.
const runBosses = id => DUNGEONS[id].rooms.flatMap(room => MAPS[room].spawns.map(([type]) => type)).filter(type => MON[type].boss);
const runFoes = id => [...new Set(runBosses(id).map(type => MON[type].el || null))].map(el => foeTag({ el })).join(' · ');
function hunts() {
  const p = G.p;
  const cards = HUNTS.map((h,i) => {
    const ready = p.lvl >= h.level && G.map.hub;
    const stars = Math.min(3, STAR_LVL.filter(l => l <= h.level).length);
    const reward = `+1 ${h.token} · ${stars ? '★'.repeat(stars) : 'Rare+'} · +5 ${MON[h.card].name} Card`;
    return `<div class="bounty alpha"><div class="scene hunt${i}">${h.bosses.map(id => '<canvas data-pic="boss:' + id + '"></canvas>').join('')}</div>
      <div class="contract"><b>${h.name}</b> · Lv ${h.level}<br>
      ${MAPS[h.field].name} · ${h.elite ? 'Giant' : h.goal + ' foes'}<br>
      <small>${foeTag(MON[h.bosses[0]])}</small><br><small class="gold">${reward}</small></div>
      <div>${btn(ready ? 'Hunt' : 'Lv ' + h.level, `if (startHunt(${i})) closeUI()`, ready, ready ? 'go' : '')}</div></div>`;
  }).join('');
  const doors = Object.keys(DUNGEONS).map(id => { // a dungeon is entered on foot: the board only says where its door is
    const d = DUNGEONS[id], m = Object.values(MAPS).find(m => m.portals.some(q => q.dungeon === id)), r = p.runs[id];
    const gate = m.portals.find(q => q.dungeon === id), locked = portalLock(gate);
    const picId = id === 'vein' ? 'door:open' : `door:${id}:open`;
    const why = gate.need === 'seaChart' && !p.story.seaChart ? "Win Wick's chart" : gate.after && portalLock(gate) ? 'Finish ' + QUESTS[gate.after].name : gate.cleared && !p.runs[gate.cleared] ? 'Clear ' + DUNGEONS[gate.cleared].name : 'Reach level ' + gate.level;
    return `<div class="bounty dungeon"><div class="scene"><canvas data-pic="${picId}"></canvas></div><div class="contract"><b>${d.name}</b> · Lv ${d.level}+<br>
      <small>${d.rooms.length} rooms · door in ${m.name}</small><br><small>${runFoes(id)}</small><br>
      <strong class="${locked ? 'gold' : 'up'}">${locked ? why : r ? `Best ${clock(r.best)} · Rank ${r.rank} · ${r.clears}×` : 'Enter on foot'}</strong></div></div>`;
  }).join('');
  show(`<h2>Hunt board</h2><p>Finish the field goal, open the map (M) and enter the boss arena. The boss gives the reward shown.</p>
    <div class="huntGrid">${cards}</div><div class="dungeonGrid">${doors}</div>
    <p class="sub">Sets, ★★★★, and Mythic gear stay exclusive to Dungeons and the Forge. ${G.returnTrip ? 'Starting a hunt closes your return portal.' : 'T lets you pause a hunt.'}</p>`,
    'hunts', 'Close', btn('Map (M)', 'world()'));
}

// Navigation uses the playable portals as its source of truth.
// A node of the world map stands for a place: a region is entered through its first room.
const atlasPlace = id => MAPS[id] ? id : Object.keys(MAPS).find(k => MAPS[k].zone === id);
function world() {
  const p = G.p, trip = G.returnTrip;
  const hint = !G.map.hub ? 'Press T to visit ' + MAPS[p.home].name + ' and T again to return.'
    : trip ? 'T returns to ' + MAPS[trip.id].name + '. Leaving town closes this portal.' : 'Click a place you have entered to travel there. Small marks are side roads.';
  const hunt = G.hunt;
  const board = btn('Travel list', 'places()', true, G.map.hub ? 'go' : '') + (G.map.hub ? btn('Hunt board · Lv ' + ADV_LVL, 'hunts()', true, 'go')
    : hunt && !hunt.spec.rooms && hunt.n === hunt.spec.goal ? btn('Enter boss arena', 'if (enterArena()) closeUI()', true, 'go') : '');
  const coastTip = {
    driftmoor: 'Head east through the Slackwater. Take the upper gate on the far bank to climb Buoy Line.',
    slackwater: 'The high gate on the last deck leads to Buoy Line. The lower gate leads home.',
    buoyline: 'Follow the gold ropes up. At the top, head left for Kelpwood or right for Driftmoor.',
    kelpwood: 'Ride a leaf to the crowns. Follow the broken cart to the high gate on the last bank.',
    wreckline: 'Red boards sink. Drop through the amber hatch or keep to the high road for Wick.',
    blackwake: 'Leave the red rings before the tentacles rise. Jump the swell and hit the exposed eye.',
    holds: 'Climb the middle mast for the vaults. The east exit leads to the bow of the Wreckline.'
  }[G.mapId];
  show(`<h2>World map</h2><p>${coastTip ? COAST_NAME + ' · ' : ''}${G.map.name} · Lv ${p.lvl} ${className(p)}</p>
    <canvas id="atlas" width="960" height="420" aria-label="World map"></canvas>
    <p>${p.lvl < WEST_LVL ? 'Both west gates open at level ' + WEST_LVL + '.' : tracked(p) ? `◆ ${goalOf(p).title}: ${goalOf(p).goal}` : coastTip || 'Climb the ropes in Amberwood for a shortcut to Moonfall.'}</p>
    <p id="atlasTip">${hunt ? huntGoal(hunt) : hint}</p>`, 'world', 'Close', board + (G.mapId === 'bell' ? btn('Night Market', 'market()') : ''));
  const atlas = document.getElementById('atlas'), main = ctx;
  let points = {};
  ctx = atlas.getContext('2d');
  try { ctx.scale(2, 2); points = paintAtlas(); } finally { ctx = main; }
  const at = e => {
    const r = atlas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 480, y = (e.clientY - r.top) / r.height * 210;
    // A node with art has its picture above the point and its label below. A small mark is the point itself.
    const mid = id => points[id][1] - (points[id][2] ? 10 : 0), distance = id => Math.hypot(points[id][0] - x, mid(id) - y);
    // Let the closest marker win when two click targets overlap.
    return Object.keys(points).filter(id => Math.abs(points[id][0] - x) < points[id][4] / 2 && Math.abs(mid(id) - y) < (points[id][2] ? 26 : 9))
      .sort((a, b) => distance(a) - distance(b))[0];
  };
  // The small marks have no label: pointing at any place names it.
  const tip = document.getElementById('atlasTip'), rest = tip.textContent;
  atlas.onmousemove = e => { const id = at(e); tip.textContent = id ? placeNote(id) : rest; };
  atlas.onmouseleave = () => { tip.textContent = rest; };
  if (!G.map.hub) return;
  atlas.classList.add('go'); // in a town the map is a travel list too
  atlas.onclick = e => { const hit = at(e); if (hit && travel(atlasPlace(hit))) closeUI(); };
}
// Where the gate of a place stands: the first map with a road there.
const gateOf = id => Object.values(MAPS).find(m => m.portals.some(q => q.to === id) || m.sinks?.some(q => q.to === id)).name;
const placeNote = id => {
  const place = atlasPlace(id), seen = G.p.seen.includes(place);
  if (ZONES[id] && !seen) return 'A place you have not found yet.';
  const gate = Object.values(MAPS).flatMap(m => m.portals).find(q => q.to === place)?.level;
  return (ZONES[id]?.[0] || MAPS[place].name) + (seen ? '' : ' · not entered yet · the gate is in ' + gateOf(place) + (G.p.lvl < gate ? ' and opens at level ' + gate : ''));
};
// Every place the hero has entered, rooms of a region too: towns first, then the order of the map table. The band tells where a hero of this level belongs.
// A field not entered yet is listed after them with the map that holds its gate. The story's own places stay out until the hero finds them.
function places() {
  const band = m => { const l = m.spawns.map(([type]) => MON[type]).filter(d => !d.prop).map(d => d.lvl), a = Math.min(...l), b = Math.max(...l); return m.wild ? ' · Lv ' + m.wild + '+' : l.length ? ' · Lv ' + a + (b > a ? '-' + b : '') : ''; };
  const open = id => G.p.seen.includes(id);
  const list = Object.keys(MAPS).filter(id => id !== G.mapId && !MAPS[id].room && (open(id) || !(MAPS[id].zone || MAPS[id].hidden))).sort((a, b) => open(b) - open(a) || !!MAPS[b].hub - !!MAPS[a].hub);
  const note = id => !open(id) ? 'via ' + gateOf(id) : MAPS[id].hub ? 'Town' : band(MAPS[id]).slice(3) || 'Explore';
  show(`<h2>Travel</h2><p>${G.map.hub ? 'Travel to any place you have entered.' : 'Travel leaves from a town.'} A place you have not entered shows where its gate is.</p>
    <div class="btns places">${list.map(id => btn('<span>' + MAPS[id].name + '</span><small>' + note(id) + '</small>', `if (travel('${id}')) closeUI()`, G.map.hub && open(id), MAPS[id].hub && open(id) ? 'go' : '')).join('')}</div>`, 'places', 'Close', btn('World map', 'world()'));
}
function paintAtlas() {
  const points = {
    bell: [88, 130, bellTowerArt(), 0.14], moon: [128, 74, mon('shade'), 0.76],
    amber: [140, 179, mon('fox'), 0.83], town: [222, 179, houseArt(0), 0.22],
    meadow: [310, 179, mon('puff'), 0.95], wood: [416, 179, mon('owl'), 0.78],
    cave: [424, 121, mon('spore'), 0.8], depths: [428, 57, mon('golem'), 0.36],
    ridge: [283, 122, mon('wisp'), 0.84], peak: [285, 52, mon('ram'), 0.38], watch: [356, 89, mon('moth'), 0.8],
  };
  // Beyond Bellhaven: the rooms of one place share a node, and a place appears once the hero has been there.
  const far = { grove: [45, 179], belfry: [44, 86], rise: [205, 56], pass: [120, 32] }, node = id => MAPS[id].zone || (MAPS[id].room ? 'cave' : id); // a dungeon room stands under the place that holds its door
  for (const z in far) points[z] = flag(seenFlag(z)) ? [...far[z], mon(ZONES[z][1]), 0.62] : [...far[z], null]; // unknown until then: a mark with no name
  // Side roads hang off the main map as small marks. Their names are in the hint line and in the travel list.
  const side = { downs: [264, 152], hollow: [363, 152], shafts: [460, 152], steps: [247, 107], crags: [368, 22], thicket: [178, 150], flats: [152, 116], race: [317, 145], gallery: [206, 117] };
  if (G.p.seen.includes('driftmoor')) points.driftmoor = [52, 47, houseArt(1), 0.21];
  if (G.p.seen.includes('slackwater')) side.slackwater = [78, 25];
  if (G.p.seen.includes('buoyline')) side.buoyline = [24, 20];
  if (G.p.seen.includes('kelpwood')) side.kelpwood = [14, 46];
  if (G.p.seen.includes('wreckline')) side.wreckline = [16, 72];
  if (G.p.seen.includes('blackwake')) side.blackwake = [45, 94];
  if (G.p.seen.includes('holds')) side.holds = [17, 103];
  if (G.p.seen.includes('tidewell')) side.tidewell = [206, 133]; // a hidden place has no mark until the hero has been there
  for (const id in side) points[id] = [...side[id], null];
  const sky = ctx.createLinearGradient(0, 0, 0, 210);
  sky.addColorStop(0, '#131831'); sky.addColorStop(1, '#315979'); rect(0, 0, 480, 210, sky);
  for (let i = 0; i < 150; i++) rect(hash(i) * 480, hash(i + 83) * 210, 1, 1, i % 6 ? '#6e70a1' : '#aeaeda');
  halo(92, 139, 104, '24,185,153', .28);
  halo(375, 62, 129, '154,81,208', .31);
  for (let i=0; i<2; i++) {
    ctx.beginPath(); ctx.moveTo(0,210);
    for (let x=0; x<=480; x+=12)
      ctx.lineTo(x, 176 + i*23 - 26*hash(x+i) + 17*Math.sin(x/32));
    ctx.lineTo(480,210); ctx.fillStyle = i ? '#162642' : '#29376090'; ctx.fill();
  }
  const drawn = new Set();
  for (const [id, m] of Object.entries(MAPS)) for (const q of m.portals) {
    const a = node(id), b = node(q.to), road = a < b ? a + b : b + a; // a road with no way back is still one road
    if ((q.ferry && !shown(q)) || a === b || !points[a] || !points[b] || drawn.has(road)) continue;
    drawn.add(road);
    const [x,y] = points[a], [tx,ty] = points[b];
    const gate = q.level || MAPS[q.to].portals.find(r => node(r.to) === a)?.level, locked = G.p.lvl < gate;
    const n = Math.ceil(Math.hypot(x-tx, y-ty) / 5);
    for (let i = 1; i < n; i++) rect(x + (tx-x)*i/n, y + (ty-y)*i/n, 2, 2, gate && locked ? '#ff9989' : '#bfb6e9');
    if (gate && locked && !side[a] && !side[b]) { // a side road is short: its level is in the hint line
      const cx = (x+tx)/2, cy = (y+ty)/2;
      panel(cx - 15, cy - 7, 30, 12, '#703e50');
      ptxt('Lv ' + gate, cx, cy + 2, '#ffda8b', 0.5, null);
    }
  }
  for (const [id, [x,y,art,k]] of Object.entries(points)) {
    const here = id === node(G.mapId), hub = MAPS[id]?.hub, name = ZONES[id]?.[0] || MAPS[id].name;
    const color = here ? '#ffdf66' : !G.p.seen.includes(atlasPlace(id)) ? '#8d90b5' : hub ? '#83efbe' : '#ffffff'; // grey: not entered yet
    const seen = G.p.seen.includes(atlasPlace(id));
    if (!art) { // a side road, or a place the story has not shown yet
      if (here) glow(() => halo(x, y, 17, '255,180,51', .7));
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI*2);
      ctx.fillStyle = here ? '#ffc951' : seen ? '#8acdc9' : '#202242'; ctx.fill();
      ctx.strokeStyle = here ? '#fff1ac' : seen ? '#e2fff8' : '#8d90b5'; ctx.lineWidth = 1.15; ctx.stroke();
      if (ZONES[id]) ptxt('?', x, y + 4, '#8d90b5', 0.5, null);
      else {
        const line=seen||here?'#152c48':'#9cacc4';
        if (MAPS[id].top) {
          pline(x-3,y+2,x,y-2,line); pline(x,y-2,x+3,y+2,line);
        } else if (MAPS[id].pits || MAPS[id].flood) {
          for (const dy of [-1,1]) rect(x-2.5,y+dy,5,1,line);
        } else flashPoint(x,y,3.3,line);
        if (here) ptxt('▲', x, y - 8, color, 0.5);
      }
      points[id][4] = 20;
      continue;
    }
    ctx.save(); ctx.translate(x,y);
    if (here) glow(() => halo(0,-12,31,'255,180,51',.65));
    ctx.beginPath(); ctx.arc(0,-11,15,0,Math.PI*2);
    ctx.fillStyle = here?'#a26140':'#202242'; ctx.fill();
    ctx.strokeStyle = here?'#ffdd8d':seen?'#8acdc9':'#565881'; ctx.lineWidth=1.15; ctx.stroke();
    if (!seen) ctx.globalAlpha=.61;
    ctx.scale(k,k); blit(art, 0, 0); ctx.restore();
    const w = points[id][4] = tw(name) + 10; // the label's width is the width of the click target
    panel(x - w/2, y + 2, w, 14, here ? '#ffc951' : '#232440', here ? '#fff1ac' : '#171934');
    ptxt(name, x, y + 12, here ? '#33233f' : color, 0.5, null);
    if (here) ptxt('▲', x, y + 25, color, 0.5);
  }
  const goal = !G.hunt && G.p && guide(G.p)?.map, spot = goal && points[node(goal)];
  if (spot) { glow(() => halo(spot[0], spot[1] - (spot[2] ? 28 : 8), 14, '255,210,63', .7)); ptxt('◆', spot[0], spot[1] - (spot[2] ? 25 : 8), '#ffd23f', 0.5); }
  return points;
}
function shop() {
  const p = G.p, t = shopTier(p), v = matValue(p);
  let h = `<h2>${G.map.name} Shop</h2><p class="sub">You have <b class="gold">${p.coins}</b> coins</p><h3>Buy</h3>`;
  for (const id of ['hp', 'mp']) {
    const c = ITEMS[id].buy;
    h += row(`${ITEMS[id].name} <em>×${p.inv[id]}</em>`, `Restores 40% ${id.toUpperCase()} · Ready again after ${TONIC_CD}s`, btn(price(c), `act(buy,'${id}')`, p.coins >= c) + btn(`×5 ${price(c * 5)}`, `act(buy,'${id}',5)`, p.coins >= c * 5), pic('item:' + id));
  }
  for (const s of SLOTS) h += gearRow({ s, t, r: 0 }, btn(price(gearPrice(s, t)), `act(buyGear,'${s}')`, p.coins >= gearPrice(s, t) && p.bag.length < BAG_MAX));
  h += `<h3>Sell</h3>` + row('All monster materials', 'No quest needs them. The Forge may: check before you sell', btn(`+${price(v)}`, 'act(sellMats)', v > 0), pic('item:fuzz'));
  h += p.bag.map((it, i) => gearRow(it, btn(`+${price(gearValue(it))}`, `act(sellGear,${i})`))).join('');
  show(h, 'shop', 'Leave', btn(G.mapId === 'bell' ? 'Night Market' : 'Preview Night Market', 'market()'));
}
const elder = body => `<h2>Elder Mira</h2><div class="who"><canvas class="por" data-pic="folk:elder"></canvas><div class="say">${body}</div></div><p>${btn('Class paths', 'paths()')}${G.mapId === 'town' && coastMiraScene() ? btn(SALT_BELL, 'speak(coastMiraScene())', true, 'go') : ''}</p>`;
function talk() {
  const sc = questScene('elder'), q = sc && QUESTS[sc.id];
  if (!q) return show(elder('<p>One for the town and one for the deep. Count them both or lose your sleep.</p><p class="sub">Mira has no task for you now. The journal (J) shows who does.</p>'), 'talk');
  show(elder(`<h3>${q.name}</h3><p>${sc.mark ? q.why : sc.lines[0][1]}</p>${sc.mark ? btn(sc.offer ? 'Hear her out' : 'Talk about the quest', "speak(questScene('elder'))", true, 'go') : ''}`), 'talk');
}
// ---------- journal ----------
const whoPic = id => id === 'elder' ? 'folk:elder' : id === 'peal' || id === 'cinder' ? 'card:' + (id === 'cinder' ? 'fox' : id) : 'cast:' + id;
const homesOf = id => Object.values(MAPS).filter(m => m.npcs?.some(n => n.id === id && shown(n))).map(m => m.name);
function whoRow(id) { // who this is, what they do and where they stand
  const [name, role, at, bio] = PEOPLE[id] || [];
  if (!name) return '';
  const homes = id === 'peal' ? ['Bellroot Grove'] : homesOf(id);
  return `<div class="person"><canvas class="por" data-pic="${whoPic(id)}"></canvas><span><b>${name}</b> · ${role}<small>${homes.length ? `<b class="up">${homes.join(', ')}</b>, ${at}` : 'Not seen around now'}</small><small>${bio}</small></span></div>`;
}
function wayLine(p, g) {
  if (!g.map) return '';
  if (g.map === G.mapId) return `<b class="up">On this map</b>.${g.id && g.id === tracked(p) && g.x !== undefined ? ' The gold mark on the minimap shows the spot.' : ''}`;
  const way = wayTo(p, g.map), name = MAPS[g.map].name;
  if (!way) return `<b class="up">${name}</b>`;
  const quick = p.seen.includes(g.map) && !MAPS[g.map].room ? ' Or travel there from any town with the map (M).' : '';
  return `<b class="up">${name}</b>. From here: ${way.path.map(id => MAPS[id].name).join(' → ')}.${quick}${way.lock ? ` <b class="gold">${way.lock}</b>` : ''}`;
}
function payLine(p, id) {
  const pay = questPay(p, id);
  return `<div class="pay">${gearIconBadge(pay.it, p)}<span><b style="--tone:${RARITY[pay.it.r].color}">${RARITY[pay.it.r].name} ${GEAR_CATALOG[pay.it.id].name}</b> · ${gearPassive(pay.it).desc}
    <small>Keepsake: grows with your level · ${pay.xp.toLocaleString('en')} EXP · ${pay.coins.toLocaleString('en')} coins · ${pay.crystals} Crystal${pay.crystals > 1 ? 's' : ''} · ${pay.scrap} scrap · ${Object.entries(pay.items).map(([k, n]) => `${n} ${ITEMS[k].name}`).join(' · ')}</small></span></div>`;
}
function journal(pick, page = 'task') {
  const p = G.p, all = [...(storyGoal(p) ? ['story'] : []), ...QUEST_IDS];
  const id = all.includes(pick) ? pick : tracked(p) || QUEST_IDS.find(id => questOpen(p, id)) || QUEST_IDS[0], q = QUESTS[id], on = id === 'story' || questOn(p, id), done = questDone(p, id);
  const list = all.map(k => {
    const o = QUESTS[k], state = k === 'story' ? 'Story' : questDone(p, k) ? 'Done' : questOn(p, k) ? `${p.quests[k].step + 1}/${o.steps.length}` : questOpen(p, k) ? 'New' : 'Lv ' + o.lvl;
    const title = k === 'story' ? goalOf(p, k).title : o.name;
    return btn(`<span>${k === tracked(p) ? '◆ ' : ''}${title}</span><small>${state}</small>`, `journal('${k}')`, true, k === id ? 'chosen' : questDone(p, k) ? 'done' : '');
  }).join('');
  const g = on ? goalOf(p, id) : null, notes = q ? questNotes(p, id) : [];
  const steps = !q ? '' : `<div class="steps">${q.steps.map((s, i) => `<i class="${done || i < p.quests[id]?.step ? 'lit' : on && i === p.quests[id].step ? 'now' : ''}"></i>`).join('')}</div>`;
  let body;
  if (page === 'notes') body = `<h3>What you know</h3>${notes.map(n => `<p class="note">${n}</p>`).join('') || '<p class="sub">No notes yet. Every clue that you find is written down here.</p>'}`;
  else if (on) body = `${q ? `<p>${q.why}</p>` : ''}<div class="now"><b>Now: ${g.goal}</b><small>${g.hint}</small><small>${wayLine(p, g)}</small></div>${g.who ? whoRow(g.who) : ''}${q && q.giver !== g.who ? whoRow(q.giver) : ''}${q ? payLine(p, id) : ''}`;
  else if (done) body = `<p>${q.truth}</p><p class="sub">Finished. ${GEAR_CATALOG[q.gear].name} is yours.</p>`;
  else {
    const why = q.after && !questDone(p, q.after) ? `Opens after ${QUESTS[q.after].name}${p.lvl < q.lvl ? ', at level ' + q.lvl : ''}.` : p.lvl < q.lvl ? `Opens at level ${q.lvl}.` : `Talk to ${PEOPLE[q.giver][0]} to start it.`;
    const giver = { map: [G.mapId, ...Object.keys(MAPS)].find(m => MAPS[m].npcs?.some(n => n.id === q.giver)) };
    body = `<p>${q.why}</p><div class="now"><b>${why}</b><small>${wayLine(p, giver)}</small></div>${whoRow(q.giver)}${payLine(p, id)}`;
  }
  show(`<h2>Journal</h2><div class="log"><aside>${list}</aside><section><h3>${q ? q.name : g.title}</h3>${steps}${body}</section></div>`, 'journal', 'Close',
    (q && (on || done) ? page === 'notes' ? btn(done ? 'The truth' : 'Task', `journal('${id}')`) : btn(`Notes (${notes.length})`, `journal('${id}','notes')`) : '') +
    (on ? btn(tracked(p) === id ? 'On screen' : 'Show on screen', `track('${id}')`, tracked(p) !== id, 'go') : '') + btn('Map (M)', 'world()'));
}
function track(id) { G.p.track = id; save(); journal(id); }
function questReward(id, got) { // the moment the work pays off
  const p = G.p, q = QUESTS[id];
  const prize = (art, n, label) => `<div class="prize">${art}<b>${n.toLocaleString('en')}</b><small>${label}</small></div>`;
  show(`<h2>Quest complete</h2><h3>${q.name}</h3><p class="truth">${q.truth}</p>
    ${gearRow(got.it)}<p class="sub">This keepsake grows with your level. There is only one.</p>
    <div class="prizes">${prize(pic('icon:nova'), got.xp, p.lvl > got.from ? `EXP · Lv ${got.from} to ${p.lvl}` : 'EXP')}${prize(pic('coin:0'), got.coins, 'Coins')}${prize(pic('item:ore'), got.crystals, 'Crystals')}${prize(pic('icon:ironskin'), got.scrap, 'Scrap')}${Object.entries(got.items).map(([k, n]) => prize(pic('item:' + k), n, ITEMS[k].name)).join('')}</div>`,
  'reward', 'Close', btn('Bag (I)', 'bag()') + btn('Journal (J)', `journal('${id}')`));
}
function familiars() {
  const p = G.p;
  const list = FAMILIARS.map(f => {
    const ok = familiarUnlocked(p, f.id), on = p.fam === f.id;
    return `<div class="monsterCard ${on ? 'socketed' : ok ? '' : 'missing'}">
      <div class="scene"><canvas data-pic="card:${f.art}"></canvas></div>
      <b>${f.name}</b><small>${ok ? f.note : f.how}</small><span>Wider loot pickup</span>
      ${btn(on ? 'Dismiss' : ok ? 'Summon' : 'Locked', `setFamiliar(${on ? 'null' : `'${f.id}'`});familiars()`, ok, on ? 'active' : ok ? 'go' : '')}</div>`;
  }).join('');
  show(`<h2>Familiars</h2><p>A familiar follows you across towns, fields and dungeons, widening loot pickup.</p>
    <div class="cards album">${list}</div>
    <p class="sub">Unlock familiars by visiting Bellhaven or earning Monster Cards.</p>`, 'familiars', 'Close', btn('Bag (I)', 'bag()'));
}
const SCREENS = { bag, forge, codex, familiars, skills, paths, skillTree, talents, attributes: attributeMenu, armory, market, world, places, hunts, shop, talk };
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
    if (e.target.tagName === 'INPUT') { if (e.code === 'Escape') title(); return; } // typing a name: no game key, no menu key
    audioOn();
    if (e.repeat && /^(KeyI|KeyJ|KeyK|KeyM|KeyS|Escape)$/.test(e.code)) return;
    if (G.ui) { // menus: arrow keys move between buttons; Enter or Space presses the focused one
      const b = live(), d = /Down|Right/.test(e.code) ? 1 : /Up|Left/.test(e.code) ? -1 : 0;
      if (d) { e.preventDefault(); if (b.length && !e.repeat) b[(b.indexOf(document.activeElement) + d + b.length) % b.length].focus(); }
    } else {
      if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
      if (!e.repeat) { pressed[e.code] = true; keys[e.code] = true; }
    }
    if (e.code === 'Escape') closeUI();
    if (e.code === 'KeyI') { if (['armory', 'market', 'album', 'forge', 'codex', 'familiars'].includes(G.ui)) bag(); else toggle('bag', bag); }
    if (e.code === 'KeyJ') { if (G.ui === 'world' || G.ui === 'reward') journal(); else toggle('journal', journal); }
    if (e.code === 'KeyK') { if (['paths', 'talents', 'armory', 'skillTree', 'attributes'].includes(G.ui)) skills(); else toggle('skills', skills); }
    if (e.code === 'KeyM') { if (['hunts', 'places', 'journal'].includes(G.ui)) world(); else toggle('world', world); }
    if (e.code === 'KeyS' && !e.repeat) { const st = ((G.muted ? 2 : G.noMusic ? 1 : 0) + 1) % 3; G.noMusic = st === 1; G.muted = st === 2; say(['Sound on', 'Music off', 'Sound off'][st]); }
  });
  addEventListener('pointerdown', audioOn);
  addEventListener('keyup', e => { keys[e.code] = false; });
  addEventListener('blur', clearInput);
  setInterval(() => { if (!G.paused) save(); }, 10000);
  let last = performance.now(), lastDraw = -Infinity, prevMap, prevGear, prevArmor, prevAdv, prevLook;
  requestAnimationFrame(function frame(now) {
    const dt = clamp((now - last) / 1000, 0, 0.05); last = now;
    requestAnimationFrame(frame);
    if (painter?.starting()) return;
    if (!G.paused) advanceFrame(dt);
    else if (!G.p) G.t += dt;
    if (G.map !== prevMap || G.p?.eq.weapon !== prevGear || G.p?.eq.armor !== prevArmor || G.p?.path !== prevAdv || G.p?.look !== prevLook) {
      if (G.p) selectOutfit(G.p);
      painter?.prepare(G.mapId, G.p);
      prevMap = G.map; prevGear = G.p?.eq.weapon; prevArmor = G.p?.eq.armor; prevAdv = G.p?.path; prevLook = G.p?.look;
    }
    // In menus the world stands still. The animated title only needs 24 frames per second.
    if (!G.paused || lastDraw === -Infinity || (!G.p && now - lastDraw >= 1000 / 24)) {
      draw(); lastDraw = now;
    }
    music();
  });
  // A page from the account server waits for the answer, so a signed-in player never starts a guest's hero by mistake.
  if (location.protocol === 'file:') title(); else accountInit().finally(title);
}
if (typeof document !== 'undefined') boot();
