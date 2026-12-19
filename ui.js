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
      w = a >= 6 && a <= 8 ? 82 : 64; h = 64; cv.width = w * s.k; cv.height = h * s.k; g.drawImage(s.cv, (w / 2 - 2 - s.ax) * s.k, (62 - s.ay) * s.k);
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
  if (last && scene.contract) {
    const c = scene.contract;
    if (c.mode === 'accept') extra += btn('Accept contract', `sideAccept('${c.id}');closeUI()`, true, 'go');
    else if (c.mode === 'claim') extra += btn('Claim reward', `sideComplete('${c.id}');closeUI()`, true, 'go');
  }
  if (scene.forgeBtn) extra += btn('Open Forge', `SPEECH=null;forge()`, true, last && !scene.contract?.mode ? 'go' : '');
  show(who ? `<div class="who"><canvas class="por" data-pic="${art}"></canvas><div class="say"><b style="--tone:${color}">${name}</b><p>${text}</p></div></div>` : `<p class="tale">${text}</p>`,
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
  return `<div class="row gearRow r${r}" style="--rc:${RARITY[r].color}">${gearIconBadge(it, p)}<span><span class="gearTitle"><span style="--tone:${RARITY[r].color}">${gearName(it, p)}</span> <em>Lv ${itemLevel(it)}</em>${srcTag}</span>
    <small>${it.set ? `<b style="--tone:${SETS[it.set].color}">${SETS[it.set].name}</b> · ` : ''}${cur === it && p.cards[it.s] ? '◆ ' + MON[p.cards[it.s]].name + ' · ' : ''}+${gearStat(it)} ${GEAR[it.s].label}${diff ? ` <b class="${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '▲' : '▼'} ${Math.abs(diff)}</b>` : ''}${low ? ` · level too low` : ''}</small>${affLine}${pasLine}</span>${button}</div>`;
}
const btn = (label, act, ok = true, cls = '') => `<button class="${cls}" ${ok ? '' : 'disabled'} onclick="${act}">${label}</button>`;
const row = (label, note, button, icon = '') => `<div class="row">${icon}<span>${label}<small>${note}</small></span><div class="btns">${button}</div></div>`;
const price = n => `<canvas class="coin" data-pic="coin:0"></canvas>${n}`;

function bag() {
  const p = G.p, prog = codexProgress(p), bestR = maxEquippedRarity(p);
  const items = Object.keys(ITEMS).filter(id => p.inv[id]).map(id => `<span class="chip${ITEMS[id].forge ? ' essence' : ''}">${pic('item:' + id)}<b>×${p.inv[id]}</b><em>${ITEMS[id].name}</em></span>`).join('');
  show(`<h2>Equipment</h2><div class="book"><aside>
    <div class="portrait r${bestR}" style="--rc:${RARITY[bestR].color}"><canvas data-pic="hero:"></canvas><b>${className(p)}</b><small>Level ${p.lvl} · ${DIFF[p.diff].name}</small></div><div class="grid"><span>Attack</span><b>${Math.round(p.atk)}</b><span>Defense</span><b>${p.def}</b><span>Max HP</span><b>${p.maxHp}</b><span>Max MP</span><b>${p.maxMp}</b>
    <span>Critical</span><b>${p.crit}%</b><span>Back attack</span><b>+${Math.round(backBonus(p) * 100)}%</b><span>Coins</span><b class="gold">${p.coins}</b></div></aside><section>
    <div class="btns mid">${btn('Forms · ' + formsFor(p)[p.form] + (p.elem ? ' · ' + ELEMENTS[p.elem].name : ''), 'armory()')}${btn('Monster cards', 'album()')}${btn(G.mapId === 'bell' ? 'Night Market' : 'Wardrobe', 'market()')}${btn('Familiars' + (p.fam ? ' ★' : ''), 'familiars()')}${btn('Forge · ' + p.scrap, 'forge()')}${btn(`Codex · ${prog.found}/${prog.total}`, 'codex()')}</div>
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
  const bar = `<div class="forgeBar"><div class="btns">${btn('Salvage & Refine', "forge('gear')", true, forgeTab === 'gear' ? 'go' : '')}${btn('Craft Exclusives', "forge('master')", true, forgeTab === 'master' ? 'go' : '')}${btn('Plain & Sets', "forge('craft')", true, forgeTab === 'craft' ? 'go' : '')}</div>${wallet}</div>`;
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
  } else {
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
    <p class="sub">${town ? (forgeTab === 'gear' ? 'Dismantle spare gear for scrap, essences and materials. Attune raises item level; Refine caps at Epic.' : forgeTab === 'master' ? 'Masterworks are Forge-exclusive and never drop. They scale to your level when forged.' : 'Dungeon sets drop from dungeon bosses. Craft missing pieces once found.') : 'The forge works in a town.'}</p>`,
    'forge', 'Close', btn('Bag (I)', 'bag()') + btn('Gear Codex', 'codex()'));
}
let codexFilter = 'all';
function codexHint(d) {
  if (d.src === 'boss') return `Drops only from ${MON[d.boss]?.name || 'a boss'}`;
  if (d.src === 'dungeon') return `${DUNGEONS[d.dungeon]?.name || 'Dungeon'}${d.set ? ` · ${SETS[d.set].name} Set` : ' Relic'}`;
  if (d.src === 'chest') return ['Treasure chests across the valley', 'Dash-jump parkour chests', 'Summit & Tidewell secret chests'][d.chestTier || 0];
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
    const r = d.craftR ?? (d.src === 'boss' || d.src === 'dungeon' ? 3 : d.src === 'chest' && d.chestTier === 2 ? 4 : 2);
    const sample = { id, s: d.s, t: tierForLevel(d.minLvl), r, ilvl: d.minLvl, ...(d.set && { set: d.set }) };
    const pasObj = d.passive ? GEAR_PASSIVES[d.passive] : null;
    return `<div class="codexItem ${found ? 'found' : 'unseen'} r${r}" style="--rc:${RARITY[r].color};--src:${src.color}">
      ${gearIconBadge(sample, p)}
      <div class="codexInfo">
        <span class="gearTitle"><b style="--tone:${found ? RARITY[r].color : '#8b95a5'}">${d.name}</b><i class="srcTag" style="--src:${src.color}">${src.name}</i></span>
        <small>${traitName(d.s)} · ${codexHint(d)}</small>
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
      ' · ' + skillCost(p,sk) + ' MP · ' + (+skillCooldown(p,sk).toFixed(2)) + 's' : 'Passive';
    const lock = sk.adv ? 'Choose a path at level ' + sk.lvl : 'Unlocks at level ' + sk.lvl;
    const bonus = trait?.[sk.key] ? '<small class="up">' + traitName(p.trait) + ' · ' + trait[sk.key] + '</small>' : '';
    const marks = Array.from({length:SKILL_MAX}, (_,i) => '<i' + (i<lv?' class="lit"':'') + '></i>').join('');
    const title = sk.adv && !path ? 'Path skill' : name;
    return '<div class="lesson ' + (open?'':'locked') + '">' + pic('icon:' + skillIcon(p,sk)) +
      '<div class="ability"><b>' + title + '</b>' + '<kbd>' + (sk.key ? keyName(sk) : 'Passive') + '</kbd>' +
      '<small>' + (sk.adv && !path ? 'Your path unlocks a new skill on B.' : desc) + '</small>' +
      bonus + (open && !sk.key ? '' : '<small class="effect">' + (open?now:lock) + '</small>') + '</div>' +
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
    <div class="statline">ATK ${Math.round(p.atk)} · HP ${p.maxHp} · MP ${p.maxMp} · SPD ${Math.round(p.spd)} · CRIT ${p.crit}%</div>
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

function market() {
  const p = G.p, here = G.mapId === 'bell';
  const cards = MARKET.map(it => {
    const owned = p.wardrobe.includes(it.id), wearing = p.look === it.id;
    const cost = [it.crystals && it.crystals + ' Crystals', it.horns && it.horns + ' Horns'].filter(Boolean).join(' + ');
    const buy = canBuyLook(p,it);
    const button = owned
      ? btn(wearing ? 'Remove' : 'Wear', `act(wearLook,${wearing ? 'null' : "'" + it.id + "'"})`, true, wearing ? 'active' : 'go')
      : btn(p.lvl < it.lvl ? 'Requires Lv ' + it.lvl : buy ? 'Buy and wear' : here ? 'Collect more' : 'Visit Bellhaven', `act(buyLook,'${it.id}')`, buy, buy ? 'go' : '');
    return `<div class="look ${it.id}">
      <div class="showcase"><canvas data-pic="look:${p.cls}:${p.path || ''}:${p.eq.weapon.t}:${it.look}"></canvas></div>
      <b>${it.name}</b><span class="quality">Rare · Item Lv ${it.lvl}</span>
      <span class="desc">${it.note}</span>
      <span class="cost">${owned ? (wearing ? 'Equipped' : 'In wardrobe') : price(it.coins) + '<br>' + cost}</span>${button}</div>`;
  }).join('');
  show(`<h2>${here ? 'Night Market' : 'Wardrobe'}</h2>
    <p class="wallet">Lv ${p.lvl} · ${price(p.coins)} · ${p.crystals} Crystals · ${p.horns} Horns</p>
    <div class="collection">${cards}</div>
    <p>Hunt bosses drop materials. Crystal Golem gives Crystals. Thunder Ram gives Horns.</p>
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
  const aspects = [[null, 'None'], ...Object.entries(ELEMENTS).map(([id, d]) => [id, d.name])].map(([id, label]) => {
    const active = p.elem === id;
    const call = id ? `act(setElement,'${id}')` : 'act(setElement,null)';
    return btn(label, call, G.map.hub && !active, active ? 'active' : '');
  }).join('');
  const aspectTip = p.elem ? `<span style="--tone:${ELEMENTS[p.elem].color}"><b>${ELEMENTS[p.elem].name}:</b> ${ELEMENTS[p.elem].note}</span>`
    : 'Infuse skills & 3rd-chain finishers with Poison, Earth, or Holy. Switch freely in town.';
  show(`<h2>Weapon forms</h2><p>${gearName(p.eq.weapon, p)} · +${gearStat(p.eq.weapon)} attack</p>
    ${rows}<h3>Elemental aspect</h3><div class="btns mid">${aspects}</div><p class="sub">${aspectTip}</p>`, 'armory', 'Close', btn('Bag (I)', 'bag()'));
}
function hunts() {
  const p = G.p;
  const cards = HUNTS.map((h,i) => {
    const ready = p.lvl >= h.level && G.map.hub;
    const stars = Math.min(3, STAR_LVL.filter(l => l <= h.level).length);
    const reward = `${stars ? '★'.repeat(stars) : 'Rare+'} · +5 ${MON[h.card].name} Card`;
    return `<div class="bounty alpha"><div class="scene hunt${i}">${h.bosses.map(id => '<canvas data-pic="boss:' + id + '"></canvas>').join('')}</div>
      <div class="contract"><b>${h.name}</b> · Lv ${h.level}<br>
      ${MAPS[h.field].name} · ${h.elite ? 'Giant' : h.goal + ' foes'}<br>
      <small class="gold">${reward}</small></div>
      <div>${btn(ready ? 'Hunt' : 'Lv ' + h.level, `if (startHunt(${i})) closeUI()`, ready, ready ? 'go' : '')}</div></div>`;
  }).join('');
  const doors = Object.keys(DUNGEONS).map(id => { // a dungeon is entered on foot: the board only says where its door is
    const d = DUNGEONS[id], m = Object.values(MAPS).find(m => m.portals.some(q => q.dungeon === id)), r = p.runs[id];
    const gate = m.portals.find(q => q.dungeon === id), locked = portalLock(gate);
    const picId = id === 'vein' ? 'door:open' : `door:${id}:open`;
    const why = gate.need === 'seaChart' && !p.story.seaChart ? "Win Wick's chart" : gate.after && p.q.i <= QUESTS.findIndex(o => o.name === gate.after) ? 'Finish ' + gate.after : gate.cleared && !p.runs[gate.cleared] ? 'Clear ' + DUNGEONS[gate.cleared].name : 'Reach level ' + gate.level;
    return `<div class="bounty dungeon"><div class="scene"><canvas data-pic="${picId}"></canvas></div><div class="contract"><b>${d.name}</b> · Lv ${d.level}+<br>
      <small>${d.rooms.length} rooms · door in ${m.name}</small><br>
      <strong class="${locked ? 'gold' : 'up'}">${locked ? why : r ? `Best ${clock(r.best)} · Rank ${r.rank} · ${r.clears}×` : 'Enter on foot'}</strong></div></div>`;
  }).join('');
  show(`<h2>Hunt board</h2><p>Biome Alpha Hunts grant Monster Cards, Forge essences, and ★–★★★ gear.</p>
    <div class="huntGrid">${cards}</div><div class="dungeonGrid">${doors}</div>
    <p class="sub">Sets, ★★★★, and Mythic gear stay exclusive to Dungeons and the Forge. ${G.returnTrip ? 'Starting a hunt closes your return portal.' : 'T lets you pause a hunt.'}</p>`,
    'hunts', 'Close', btn('Map (N)', 'world()'));
}

// ---------- world atlas ----------
// Two levels, like a road atlas: the world shows the regions, and a region shows its places.
// Roads are not written here. They are read from the portals of MAPS, so the map cannot show a road that the game does not have.
// at: the middle of the region's island on the world sheet (the island itself is painted by atlasArt.isle), and half its width and height. tone: its colour on signposts.
// places: [x, y, emblem, 1 for a side road]. exits: where the gate to a place of another region stands.
// bends: the corners of a road that cannot run straight, under the two place names in alphabetical order. Every sheet is 480 x 210.
const REGIONS = {
  valley: { name: 'Hearth Valley', at: [386, 150, 82, 36], tone: '#63b36f',
    places: { town: [114, 104, 'house'], meadow: [200, 104, 'puff'], wood: [286, 104, 'owl'], cave: [372, 104, 'spore'], depths: [425, 44, 'golem'],
      watch: [243, 40, 'moth', 1], downs: [128, 160, 'thorn', 1], race: [216, 192, 'beetle', 1], hollow: [304, 160, 'venompuff', 1], shafts: [392, 192, 'terracrag', 1] },
    exits: { amber: [40, 104], ridge: [440, 104], steps: [48, 186] } },
  west: { name: 'The West Road', at: [196, 150, 82, 36], tone: '#e0a04c',
    places: { moon: [100, 62, 'shade'], amber: [350, 62, 'fox'], bell: [232, 118, 'tower'],
      gallery: [136, 190, 'crag', 1], flats: [246, 190, 'mirebeetle', 1], thicket: [350, 190, 'cinder', 1], tidewell: [46, 180, 'foam', 1] },
    exits: { town: [426, 62], ridge: [40, 122], grove: [225, 70], landing: [152, 22] } },
  heights: { name: 'Storm Heights', at: [392, 44, 82, 36], tone: '#9a8fe0',
    places: { ridge: [150, 100, 'wisp'], peak: [290, 100, 'ram'], crags: [420, 100, 'sleet'], steps: [220, 172, 'boar', 1] },
    exits: { cave: [45, 100], moon: [60, 40], gallery: [62, 160], rise: [160, 28], downs: [352, 172] } },
  beyond: { name: 'Beyond Bellhaven', at: [204, 44, 82, 36], tone: '#59c9c0',
    places: { rise: [119, 40, 'snowpuff'], foxdoor: [197, 56, 'gate'], packrun: [277, 40, 'rime'], glass: [368, 56, 'floe'], hall: [448, 40, 'hoarfang'],
      perch: [125, 108, 'peal'], grove: [125, 160, 'pip'], landing: [225, 160, 'gate'], stair: [320, 128, 'chime'], nave: [320, 192, 'brine'],
      sounding: [410, 160, 'wick'], chamber: [428, 104, 'vesper'] },
    exits: { ridge: [40, 40], bell: [40, 160], moon: [225, 196], driftmoor: [110, 196] } },
  tide: { name: COAST_NAME, at: [58, 100, 54, 24], tone: '#6aa8e8', sea: 1, // its roads are sea lanes
    places: { driftmoor: [235, 118, 'dock'], slackwater: [105, 150, 'foam'], buoyline: [120, 52, 'dunecrab'], kelpwood: [270, 36, 'kelpling'],
      wreckline: [385, 100, 'rustguard'], blackwake: [428, 40, 'kraken'], holds: [400, 178, 'mimic'] },
    exits: { grove: [235, 186] } },
};
const seen = id => G.p.seen.includes(id);
// A dungeon room stands under the place that holds its door.
const doorMap = id => MAPS[id].room ? Object.keys(MAPS).find(k => MAPS[k].portals.some(q => q.dungeon === MAPS[id].room)) : id;
const regionOf = id => Object.keys(REGIONS).find(r => REGIONS[r].places[doorMap(id)]);
// The gates of a place that the hero can know of. A hidden place gives its gate away only to a hero who has been there.
const gates = id => [...MAPS[id].portals, ...(MAPS[id].sinks || [])].filter(q => !q.dungeon && !q.door && shown(q) && (!MAPS[q.to].hidden || seen(q.to)));
const charted = id => !MAPS[id].hidden || seen(id); // a hidden place has no mark until the hero has been there
// A place of the story has a name once the hero has entered it, or has stood in a place with a gate to it. Until then it is a "?".
const known = id => seen(id) || (!MAPS[id].zone && !MAPS[id].hidden) || Object.keys(MAPS).some(k => seen(k) && gates(k).some(q => q.to === id));
const found = r => Object.keys(REGIONS[r].places).some(seen), listed = r => Object.keys(REGIONS[r].places).some(charted);
const regionLow = r => Math.min(...Object.keys(REGIONS[r].places).map(k => parseInt(levelBand(MAPS[k]).slice(3))).filter(Boolean)); // the level of its easiest field
function levelBand(m) { // where a hero of this level belongs, or '' for a place with no monsters
  const l = m.spawns.map(([type]) => MON[type]).filter(d => !d.prop).map(d => d.lvl), a = Math.min(...l), b = Math.max(...l);
  return m.wild ? 'Lv ' + m.wild + '+' : l.length ? 'Lv ' + a + (b > a ? '-' + b : '') : '';
}
// Every road the hero can know of, once. both: it has a gate at each end. lock: why a gate on it will not open. level: the level that opens it.
function atlasRoads() {
  const roads = {};
  for (const a of Object.keys(MAPS)) if (!MAPS[a].room && charted(a)) for (const q of gates(a)) {
    if (!known(a) && known(q.to)) continue; // a gate the hero has never seen is no road into a place they know
    const b = q.to, r = roads[a < b ? a + ' ' + b : b + ' ' + a] ||= { a, b, both: false, lock: null, level: 0 };
    if (r.a !== a) r.both = true;
    r.lock ||= portalLock(q);
    if (G.p.lvl < q.level) r.level = q.level;
  }
  return Object.values(roads);
}
// The shortest way on foot, gate by gate: { path, lock }. Open gates come first. When they do not reach, the way through closed gates, with the reason the first one gives.
function routeTo(to, from = doorMap(G.mapId)) {
  for (const open of [true, false]) {
    const prev = { [from]: null }, queue = [from];
    for (const id of queue) {
      if (id === to) {
        const path = []; let lock = null;
        for (let k = id; k; k = prev[k]?.[0]) { path.unshift(k); if (prev[k]) lock = portalLock(prev[k][1]) || lock; }
        return { path, lock };
      }
      for (const q of gates(id)) if (!(q.to in prev) && !(open && portalLock(q))) { prev[q.to] = [id, q]; queue.push(q.to); }
    }
  }
  return null;
}
// Where everything of one sheet stands. Painting and the layout test both read this, so what the test measures is what the player sees.
// A node is { id, kind: place | exit | unknown | region, x, y, cx, cy, r, w, box: [x0, y0, x1, y1] }. A road is { a, b, pts, both, lock, level }.
function atlasLayout(view) {
  const nodes = [], roads = [], at = {};
  const add = n => { nodes.push(at[n.id] = n); return n; };
  if (view === 'world') {
    for (const r in REGIONS) {
      const [x, y, hw, hh] = REGIONS[r].at, name = listed(r) ? REGIONS[r].name : '?', w = tw(name) + 14; // an island no chart shows has no name
      add({ id: r, kind: 'region', x, y, cx: x, cy: y, r: hh, w, name, box: [x - hw, y - hh, x + hw, y + hh + 18] });
    }
    const links = {};
    for (const o of atlasRoads()) {
      const a = regionOf(o.a), b = regionOf(o.b);
      if (a === b) continue;
      const l = links[a < b ? a + ' ' + b : b + ' ' + a] ||= { a, b, both: true, lock: o.lock, level: o.level, pts: [[at[a].cx, at[a].cy], [at[b].cx, at[b].cy]] };
      if (!o.lock) l.lock = null, l.level = 0; // one open road is enough to cross
    }
    return { nodes, roads: Object.values(links) };
  }
  const R = REGIONS[view];
  for (const id in R.places) if (charted(id)) {
    const [x, y, , side] = R.places[id], r = side ? 10 : 15;
    if (!known(id)) { add({ id, kind: 'unknown', x, y: y - 8, cx: x, cy: y - 8, r: 6, w: 20, box: [x - 9, y - 17, x + 9, y + 1] }); continue; }
    const w = tw(MAPS[id].name) + 12, half = Math.max(w / 2, r + 2);
    add({ id, kind: 'place', x, y, cx: x, cy: y - r + 4 - (side ? 2 : 0), r, w, side, box: [x - half, y - 2 * r + 2 - (side ? 2 : 0), x + half, y + (side ? 16 : 17)] });
  }
  for (const o of atlasRoads()) {
    const inA = !!R.places[o.a], inB = !!R.places[o.b];
    if (!inA && !inB) continue;
    for (const id of inA && inB ? [] : [inA ? o.b : o.a]) if (!at[id] && R.exits[id] && charted(id)) { // a gate to another region: a signpost with the name of the place behind it
      const [x, y] = R.exits[id], name = known(id) ? MAPS[id].name : '?', w = tw(name) + 28, face = x < R.places[inA ? o.a : o.b][0] ? -1 : 1; // the post stands at the end nearest the place it serves, and points away from it
      add({ id, kind: 'exit', x, y, cx: x - face * (w / 2 - 8), cy: y, r: 6, w, face, name, box: [x - w / 2, y - 9, x + w / 2, y + 8] });
    }
    if (!at[o.a] || !at[o.b]) continue;
    const bend = R.bends?.[o.a < o.b ? o.a + ' ' + o.b : o.b + ' ' + o.a] || [], way = [[at[o.a].cx, at[o.a].cy], ...(o.a < o.b ? bend : [...bend].reverse()), [at[o.b].cx, at[o.b].cy]];
    roads.push({ ...o, pts: way });
  }
  return { nodes, roads };
}
function emblem(kind, r) { // the picture of a place and its scale, for a ring of radius r
  const own = { house: () => [houseArt(0), .22], dock: () => [houseArt(1), .21], tower: () => [bellTowerArt(), .14], gate: () => [portalArt(0), .38] }[kind];
  if (own) { const [s, k] = own(); return [s, k * r / 15]; }
  const d = MON[kind];
  return [mon(kind), (d.boss ? 46 : d.cast ? 30 : 40) / (d.cast || d.size || 1) / Math.max(d.w, d.h) * r / 15]; // a boss stands a little out of its ring
}
function world(view) {
  const p = G.p, here = doorMap(G.mapId), home = regionOf(here), trip = G.returnTrip, hunt = G.hunt, was = G.ui === 'world' ? world.view : null;
  if (view !== 'world' && !(REGIONS[view] && listed(view))) view = home; // M opens the region the hero stands in
  world.view = view;
  const step = storyStep(p), goal = step && charted(step[1]) ? step[1] : null;
  const hint = !G.map.hub ? 'Press T to visit ' + MAPS[p.home].name + ' and T again to return.'
    : trip ? 'T returns to ' + MAPS[trip.id].name + '. Leaving town closes this portal.' : view === 'world' ? 'Click a region to open its map.' : 'Click a place you have entered to travel there.';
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
  const tabs = ['world', ...Object.keys(REGIONS).filter(listed)].map(r => btn((r === home ? '▲ ' : '') + (r === 'world' ? 'World' : REGIONS[r].name), `world('${r}')`, true, r === view ? 'active' : '')).join('');
  // Opening a region grows out of its spot on the world sheet, and the world shrinks back around the region the player leaves.
  const zoom = !was || was === view ? '' : view === 'world' ? ['out', ...REGIONS[was].at] : ['in', ...(was === 'world' ? REGIONS[view].at : [240, 105])];
  show(`<h2>World map</h2><div class="btns mid atlasTabs">${tabs}</div>
    <div class="atlasBox"><canvas id="atlas" width="960" height="420" aria-label="${view === 'world' ? 'World map' : 'Map of ' + REGIONS[view].name}"${zoom ? ` class="zoom ${zoom[0]}" style="transform-origin:${zoom[1] / 4.8}% ${zoom[2] / 2.1}%"` : ''}></canvas></div>
    <p>${p.lvl < WEST_LVL ? 'Both west gates open at level ' + WEST_LVL + '.' : step ? '◆ ' + step[0] : coastTip || 'Climb the ropes in Amberwood for a shortcut to Moonfall.'}</p>
    <p id="atlasTip">${hunt ? huntGoal(hunt) : hint}</p>`, 'world', 'Close', board + (G.mapId === 'bell' ? btn('Night Market', 'market()') : ''));
  const atlas = document.getElementById('atlas'), main = ctx, sheet = atlasLayout(view);
  const repaint = to => { ctx = atlas.getContext('2d'); try { ctx.setTransform(2, 0, 0, 2, 0, 0); paintAtlas(view, sheet, to, goal); } finally { ctx = main; } };
  repaint(goal);
  const at = e => {
    const r = atlas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 480, y = (e.clientY - r.top) / r.height * 210;
    // Let the closest marker win when two click targets touch.
    return sheet.nodes.filter(n => x >= n.box[0] - 2 && x <= n.box[2] + 2 && y >= n.box[1] - 2 && y <= n.box[3] + 2).sort((a, b) => Math.hypot(a.cx - x, a.cy - y) - Math.hypot(b.cx - x, b.cy - y))[0];
  };
  // Pointing at a place names it, and shows the road to it from where the hero stands.
  const tip = document.getElementById('atlasTip'), rest = tip.textContent;
  let last = null;
  const point = n => { if (n === last) return; last = n; tip.textContent = n ? atlasNote(n) : rest; atlas.classList.toggle('go', !!n && (n.kind !== 'place' || (G.map.hub && seen(n.id) && n.id !== here))); repaint(n && n.kind !== 'region' ? n.id : goal); };
  atlas.onmousemove = e => point(at(e));
  atlas.onmouseleave = () => point(null);
  atlas.onclick = e => { // a region or a signpost opens another sheet; in a town, a place the hero has entered is a journey
    const n = at(e);
    if (!n) return;
    if (n.kind === 'region') { if (listed(n.id)) world(n.id); else point(n); }
    else if (n.kind === 'exit') world(regionOf(n.id));
    else if (n.kind === 'place' && travel(n.id)) closeUI();
    else point(n);
  };
}
// One line about the thing the player points at.
function atlasNote(n) {
  const id = n.id, here = doorMap(G.mapId), names = l => l.map(k => known(k) ? MAPS[k].name : '?').join(' → ');
  if (n.kind === 'region') {
    const all = Object.keys(REGIONS[id].places).filter(charted);
    if (!all.length) return 'Waters no chart of yours shows yet.';
    return REGIONS[id].name + ' · Lv ' + regionLow(id) + '+ · ' + all.filter(seen).length + ' of ' + all.length + ' places entered' + (id === regionOf(here) ? ' · you are here' : '');
  }
  if (n.kind === 'unknown') return 'A place you have not found yet.';
  const m = MAPS[id], band = levelBand(m), base = m.name + (n.kind === 'exit' ? ' · ' + REGIONS[regionOf(id)].name : '') + (band ? ' · ' + band : m.hub ? ' · Town' : '');
  if (id === here) return base + ' · you are here · gates: ' + (gates(id).map(q => MAPS[q.to].name).filter((v, i, l) => l.indexOf(v) === i).join(', ') || 'none');
  const door = m.portals.find(q => q.dungeon), way = routeTo(id);
  return base + (seen(id) ? '' : ' · not entered yet') + (door ? ' · door of ' + DUNGEONS[door.dungeon].name : '')
    + (way ? ' · route: ' + names(way.path.slice(1)) + (way.lock ? ' · ' + way.lock : '') : ' · no road you know leads there');
}
// Where the gate of a place stands: the first map with a road there.
const gateOf = id => Object.values(MAPS).find(m => m.portals.some(q => q.to === id) || m.sinks?.some(q => q.to === id)).name;
// Every place the hero has entered, rooms of a region too: towns first, then the order of the map table. The band tells where a hero of this level belongs.
// A field not entered yet is listed after them with the map that holds its gate. The story's own places stay out until the hero finds them.
function places() {
  const open = seen;
  const list = Object.keys(MAPS).filter(id => id !== G.mapId && !MAPS[id].room && (open(id) || !(MAPS[id].zone || MAPS[id].hidden))).sort((a, b) => open(b) - open(a) || !!MAPS[b].hub - !!MAPS[a].hub);
  const note = id => !open(id) ? 'via ' + gateOf(id) : MAPS[id].hub ? 'Town' : levelBand(MAPS[id]) || 'Explore';
  show(`<h2>Travel</h2><p>${G.map.hub ? 'Travel to any place you have entered.' : 'Travel leaves from a town.'} A place you have not entered shows where its gate is.</p>
    <div class="btns places">${list.map(id => btn('<span>' + MAPS[id].name + '</span><small>' + note(id) + '</small>', `if (travel('${id}')) closeUI()`, G.map.hub && open(id), MAPS[id].hub && open(id) ? 'go' : '')).join('')}</div>`, 'places', 'Close', btn('World map', 'world()'));
}
// A name on a plate of enamel, like the HUD: the dark base, an ink edge, and a thin rim in the colour that says what the place is.
function atlasPlate(name, x, y, color, rim, base = '#1d1e3c', sub = '', subColor = '#bfe9ff') {
  const w = Math.max(tw(name), tw(sub)) + 12;
  enamel(x - w / 2, y, w, sub ? 23 : 13, 4, base, rim);
  ptxt(name, x, y + 9, color, 0.5, null);
  if (sub) { rect(x - w / 2 + 4, y + 11.5, w - 8, .5, rim); ptxt(sub, x, y + 20, subColor, 0.5, null); }
}
// to: the place whose road is lit, the story's next place or the one the player points at. goal: where the story's next step happens.
// The pictures come from atlasArt (scene.js). This function only sets them on the sheet.
function paintAtlas(view, sheet = atlasLayout(view), to = null, goal = null) {
  const here = doorMap(G.mapId), home = regionOf(here), way = to && to !== here ? routeTo(to) : null, lit = new Set(), node = {};
  for (const n of sheet.nodes) node[n.id] = n;
  for (let i = 1; i < (way?.path.length || 0); i++) { const [a, b] = [way.path[i - 1], way.path[i]].map(k => view === 'world' ? regionOf(k) : k); lit.add(a + ' ' + b).add(b + ' ' + a); }
  const set = (s, x, y, a = 0) => { if (!a) return blit(s, Math.round(x), Math.round(y)); ctx.save(); ctx.translate(x, y); ctx.rotate(a); blit(s, 0, 0); ctx.restore(); };
  blit(view === 'world' ? atlasArt.sea() : atlasArt.sheet(view), 0, 0);
  // On land a road is a paved ribbon with stones down its middle, at sea a line of stones only: pale, gold on the way the hero should take, red behind a closed gate.
  const tone = o => lit.has(o.a + ' ' + o.b) ? 'lit' : o.lock ? 'shut' : '';
  for (const [kind, gap] of view === 'world' || REGIONS[view].sea ? [['stone', 5]] : [['bed', 2], ['pave', 2], ['stone', 7]]) for (const o of [...sheet.roads].sort((a, b) => (tone(a) === 'lit') - (tone(b) === 'lit'))) { // every bed first, so that no road cuts another; the lit one last
    const mark = atlasArt.mark(kind, tone(o));
    for (let i = 1; i < o.pts.length; i++) {
      const [x, y] = o.pts[i - 1], [tx, ty] = o.pts[i], n = Math.max(2, Math.round(Math.hypot(tx - x, ty - y) / gap));
      for (let j = 1; j < n; j++) set(mark, x + (tx - x) * j / n, y + (ty - y) * j / n);
    }
  }
  if (view === 'world') for (const r in REGIONS) set(atlasArt.isle(r, found(r) ? 'lit' : listed(r) ? 'shade' : 'fog'), node[r].x, node[r].y);
  else atlasPlate(REGIONS[view].name, 12 + tw(REGIONS[view].name) / 2, 5, lt(REGIONS[view].tone, .5), REGIONS[view].tone);
  for (const o of sheet.roads) { // after the islands, so that a lock in a narrow strait stays in sight
    const on = lit.has(o.a + ' ' + o.b);
    const [px, py] = o.pts.at(-2), [tx, ty] = o.pts.at(-1), a = Math.atan2(ty - py, tx - px), mx = (px + tx) / 2, my = (py + ty) / 2;
    if (!o.both) for (const k of [-4.5, 4.5]) set(atlasArt.mark('arrow', tone(o)), mx + Math.cos(a) * k, my + Math.sin(a) * k, a); // a gate at one end only: arrows say which way the road runs
    if (o.lock && !on) {
      set(atlasArt.mark('lock'), mx - (o.level ? 14 : 0), my + 1);
      if (o.level) atlasPlate('Lv ' + o.level, mx + 7, my - 6, '#ffda8b', '#f08a69', '#3b1f38');
    }
  }
  for (const n of sheet.nodes) {
    const { id, x, y, cx, cy, r, w } = n, at = n.kind === 'region' ? id === home : id === here, mark = !!goal && goal !== here && (n.kind === 'region' ? regionOf(goal) === id : id === goal);
    let gem = null; // where the story's gem hangs
    if (n.kind === 'region') {
      const top = y + r - 8, known = listed(id); // the plate hangs on the island's south shore
      if (at) glow(() => halo(x, top + 10, 50, '255,190,70', .4));
      atlasPlate(n.name, x, top, at ? '#3a2440' : known ? (found(id) ? '#ffffff' : '#aab0d6') : '#8d90b5', at ? '#fff1ac' : mark ? '#ffd866' : known ? REGIONS[id].tone : '#565881', at ? '#ffc951' : '#1d1e3c',
        !known ? '' : at ? 'You are here' : found(id) ? 'Lv ' + regionLow(id) + '+' : 'Not entered yet', at ? '#6b3a1c' : found(id) ? '#bfe9ff' : '#9aa3cc');
      if (at) set(atlasArt.mark('pin'), x, y - r - 2);
      gem = [x - w / 2 - 5, top + 7];
    } else if (n.kind === 'unknown') { // a place the story has not shown yet
      set(atlasArt.medal('dim', 6), cx, cy); ptxt('?', cx, cy + 4, '#a9acd0', 0.5, null);
    } else if (n.kind === 'exit') { // a signpost in the colour of the region behind the gate, pointing away from the place it serves
      const tone = REGIONS[regionOf(id)].tone, on = sheet.roads.some(o => (o.a === id || o.b === id) && lit.has(o.a + ' ' + o.b)), face = n.face;
      enamel(x + face * 8 - (w - 16) / 2, y - 6, w - 16, 13, 4, '#1d1e3c', on ? '#ffd866' : tone);
      ptxt(n.name, x + face * 8, y + 3, lt(tone, .55), 0.5, null);
      set(atlasArt.post(tone, face), cx, y + 8);
      gem = [cx, y - 12];
    } else {
      const m = MAPS[id], dim = !seen(id), kind = at ? 'here' : dim ? 'dim' : m.hub ? 'town' : m.arena ? 'arena' : 'road', [art, k] = emblem(REGIONS[view].places[id][2], r);
      if (at) glow(() => halo(cx, cy, r * 2.3, '255,180,51', .6));
      set(atlasArt.medal(kind, r), cx, cy);
      ctx.save(); ctx.translate(x, y - (n.side ? 2 : 0)); if (dim) ctx.globalAlpha = .55; ctx.scale(k, k); blit(art, 0, 0); ctx.restore();
      if (m.portals.some(q => q.dungeon)) set(atlasArt.mark('door'), cx + r - 1, cy - r + 4); // a dungeon door stands here
      atlasPlate(m.name, x, y + (n.side ? 3 : 4), at ? '#3a2440' : dim ? '#9a9dc4' : m.hub ? '#9ff5cf' : '#ffffff', at ? '#fff1ac' : mark ? '#ffd866' : dim ? '#4a4d78' : m.hub ? '#3fa07a' : '#7f83b0', at ? '#ffc951' : '#1d1e3c'); // grey: not entered yet
      if (at) set(atlasArt.mark('pin'), cx, cy - r - 9);
      gem = [cx + r + 1, cy - r + 1];
    }
    if (mark) { glow(() => halo(gem[0], gem[1], 11, '255,216,102', .55)); set(atlasArt.mark('gem'), gem[0], gem[1]); }
  }
}
function shop() {
  const p = G.p, t = shopTier(p), v = matValue(p);
  let h = `<h2>${G.map.name} Shop</h2><p class="sub">You have <b class="gold">${p.coins}</b> coins</p><h3>Buy</h3>`;
  for (const id of ['hp', 'mp']) {
    const c = ITEMS[id].buy;
    h += row(`${ITEMS[id].name} <em>×${p.inv[id]}</em>`, `Restores 40% ${id.toUpperCase()} · Ready again after ${TONIC_CD}s`, btn(price(c), `act(buy,'${id}')`, p.coins >= c) + btn(`×5 ${price(c * 5)}`, `act(buy,'${id}',5)`, p.coins >= c * 5), pic('item:' + id));
  }
  for (const s of SLOTS) h += gearRow({ s, t, r: 0 }, btn(price(gearPrice(s, t)), `act(buyGear,'${s}')`, p.coins >= gearPrice(s, t) && p.bag.length < BAG_MAX));
  h += `<h3>Sell</h3>` + row('All monster materials', 'Keeps what your quest still needs', btn(`+${price(v)}`, 'act(sellMats)', v > 0), pic('item:fuzz'));
  h += p.bag.map((it, i) => gearRow(it, btn(`+${price(gearValue(it))}`, `act(sellGear,${i})`))).join('');
  show(h, 'shop', 'Leave', btn(G.mapId === 'bell' ? 'Night Market' : 'Preview Night Market', 'market()'));
}
const elder = body => `<h2>Elder Mira</h2><div class="who"><canvas class="por" data-pic="folk:elder"></canvas><div class="say">${body}</div></div><p>${btn('Class paths', 'paths()')}${G.mapId === 'town' && coastMiraScene() ? btn(SALT_BELL, 'speak(coastMiraScene())', true, 'go') : ''}</p>`;
function talk() {
  const p = G.p, q = QUESTS[p.q.i];
  if (!q) return show(elder('<p>The storm has passed and Hearthvale sleeps safe. The valley is yours to roam, hero.</p>'), 'talk');
  const reward = `<p class="sub">Reward: ${q.xp} EXP · ${q.coins} coins${Object.keys(q.items || {}).map(id => ` · ${q.items[id]} ${ITEMS[id].name}`).join('')}${q.gear ? ` · <span style="--tone:${RARITY[q.gear.r].color}">${gearName(q.gear, p)}</span>` : ''}</p>`;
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
    if (e.repeat && /^(KeyI|KeyK|KeyM|KeyS|Escape)$/.test(e.code)) return;
    if (G.ui) { // menus: arrow keys move between buttons; Enter or Space presses the focused one
      const b = live(), d = /Down|Right/.test(e.code) ? 1 : /Up|Left/.test(e.code) ? -1 : 0;
      if (d) { e.preventDefault(); if (b.length && !e.repeat) b[(b.indexOf(document.activeElement) + d + b.length) % b.length].focus(); }
    } else {
      if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
      if (!e.repeat) { pressed[e.code] = true; keys[e.code] = true; }
    }
    if (e.code === 'Escape') closeUI();
    if (e.code === 'KeyI') { if (['armory', 'market', 'album', 'forge', 'codex', 'familiars'].includes(G.ui)) bag(); else toggle('bag', bag); }
    if (e.code === 'KeyK') { if (['paths', 'talents', 'armory', 'skillTree', 'attributes'].includes(G.ui)) skills(); else toggle('skills', skills); }
    if (e.code === 'KeyM') { if (G.ui === 'hunts' || G.ui === 'places') world(); else toggle('world', world); }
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
