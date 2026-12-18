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
    const [kind, id, variant, tier, armor] = cv.dataset.pic.split(':'), g = cv.getContext('2d'); let w, h; // size in art pixels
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
      const s = id === 'foundry' ? foundryDoor(variant === 'sealed') : mineDoor(id === 'sealed');
      w = 32; h = 35; cv.width = w*2; cv.height = h*2;
      g.drawImage(s.cv, 0, 0, cv.width, cv.height);
    } else if (kind === 'boss') {
      const s = mon(id);
      w = 44; h = 46; cv.width = w * 2; cv.height = h * 2;
      g.translate(w, h * 2 - 4); g.scale(-0.47, 0.47);
      g.drawImage(s.cv, -s.ax*s.k, -s.ay*s.k);
    } else if (kind === 'cast') { // a story resident: feet on the bottom edge
      const s = bellroot.frame(id, 0, tier ? variant + ':' + tier : variant || ''); // the pose is "act:light"
      w = id === 'wick' ? 82 : 64; h = 72; cv.width = w * s.k; cv.height = h * s.k; g.drawImage(s.cv, (w / 2 - s.ax) * s.k, (70 - s.ay) * s.k);
    } else if (kind === 'hero' || kind === 'folk') { // standing figures: feet on the bottom edge
      const s = kind === 'folk' ? folk(id, 0) : id ? hero(id, 'idle', 0, +tier || 0, variant || false, +armor || 0) : heroOf(G.p, 'idle', 0);
      w = +armor >= 6 || (!id && G.p && visibleArmor(G.p) >= 6) ? 82 : 64; h = 64; cv.width = w * s.k; cv.height = h * s.k; g.drawImage(s.cv, (w / 2 - 2 - s.ax) * s.k, (62 - s.ay) * s.k);
    } else {
      const s = kind === 'gear' ? gearArt(id, +variant || 0) : kind === 'item' ? itemArt(id) : kind === 'coin' ? coinArt(0) : iconArt(id);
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
const VOICE = { neri: ['Neri', 'cast:neri', '#9c5a12'], wick: ['Wick', 'cast:wick', '#b83a2e'], odo: ['Odo', 'cast:odo', '#23727c'], mira: ['Elder Mira', 'folk:elder', '#3f8344'] };
let SPEECH = null;
function speak(scene, i = 0) {
  if (typeof document === 'undefined') return scene.then?.(); // headless: only the outcome
  SPEECH = scene;
  const [who, text] = scene.lines[i], [name, pic, color] = VOICE[who] || [], last = i === scene.lines.length - 1;
  const art = who !== 'wick' ? pic : flag('wickLit') ? pic + '::amber' : G.mapId === 'glass' ? pic + ':sit:out' : pic;
  show(who ? `<div class="who"><canvas class="por" data-pic="${art}"></canvas><div class="say"><b style="--tone:${color}">${name}</b><p>${text}</p></div></div>` : `<p class="tale">${text}</p>`,
    'speak', last ? 'Close' : 'Skip', last ? '' : btn('Next (Enter)', `speak(SPEECH, ${i + 1})`, true, 'go'));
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

// ---------- gear rows shared by bag and shop ----------
function gearRow(it, button = '') {
  const p = G.p, cur = p.eq[it.s], diff = cur && cur !== it ? gearStat(it) - gearStat(cur) : 0, low = p.lvl < itemLevel(it);
  const icon = pic(it.s === 'weapon' && ICONART[weaponIcon(p)] ? 'icon:' + weaponIcon(p) : 'gear:' + it.s + ':' + it.t, RARITY[it.r].color);
  const mark = it.set ? `<span class="insignia ${it.set}" style="--set:${SETS[it.set].color}">${icon}</span>` : icon;
  const badge = it.stars ? `<div class="starGear" aria-hidden="true">${mark}<i>${'★'.repeat(it.stars)}</i></div>` : mark;
  return `<div class="row">${badge}<span><span style="--tone:${RARITY[it.r].color}">${gearName(it, p)}</span> <em>Lv ${itemLevel(it)}</em>
    <small>${it.set ? `<b style="--tone:${SETS[it.set].color}">${SETS[it.set].name}</b> · ` : ''}${cur === it && p.cards[it.s] ? '◆ ' + MON[p.cards[it.s]].name + ' · ' : ''}+${gearStat(it)} ${GEAR[it.s].label}${diff ? ` <b class="${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '▲' : '▼'} ${Math.abs(diff)}</b>` : ''}${low ? ` · level too low` : ''}</small></span>${button}</div>`;
}
const btn = (label, act, ok = true, cls = '') => `<button class="${cls}" ${ok ? '' : 'disabled'} onclick="${act}">${label}</button>`;
const row = (label, note, button, icon = '') => `<div class="row">${icon}<span>${label}<small>${note}</small></span><div class="btns">${button}</div></div>`;
const price = n => `<canvas class="coin" data-pic="coin:0"></canvas>${n}`;

function bag() {
  const p = G.p;
  const items = Object.keys(ITEMS).filter(id => p.inv[id]).map(id => `<span class="chip">${pic('item:' + id)}<b>×${p.inv[id]}</b><em>${ITEMS[id].name}</em></span>`).join('');
  show(`<h2>Equipment</h2><div class="book"><aside>
    <div class="portrait"><canvas data-pic="hero:"></canvas><b>${className(p)}</b><small>Level ${p.lvl} · ${DIFF[p.diff].name}</small></div><div class="grid"><span>Attack</span><b>${Math.round(p.atk)}</b><span>Defense</span><b>${p.def}</b><span>Max HP</span><b>${p.maxHp}</b><span>Max MP</span><b>${p.maxMp}</b>
    <span>Critical</span><b>${p.crit}%</b><span>Back attack</span><b>+${Math.round(backBonus(p) * 100)}%</b><span>Coins</span><b class="gold">${p.coins}</b></div></aside><section>
    <div class="btns mid">${btn('Forms · ' + formsFor(p)[p.form], 'armory()')}${btn('Monster cards', 'album()')}${btn(G.mapId === 'bell' ? 'Night Market' : 'Wardrobe', 'market()')}${btn('Forge · ' + p.scrap, 'forge()')}</div>
    <h3>Equipped</h3><div class="equipped">${SLOTS.map(s => p.eq[s] ? gearRow(p.eq[s]) : row(`<em>No ${s}</em>`, 'Empty slot', '', pic('gear:' + s, '#b9a57a'))).join('')}
    </div>${setLines(p)}<h3>Bag gear (${p.bag.length} / ${BAG_MAX})</h3>${p.bag.map((it, i) => gearRow(it, btn('Equip', `act(equip,${i})`, p.lvl >= itemLevel(it)))).join('') || '<p class="sub">No spare gear. Monsters drop it now and then.</p>'}
    <h3>Items</h3><div class="chips">${items || '<p class="sub">Empty</p>'}</div>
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
let forgeTab = 'gear';
function forge(tab) {
  if (tab) forgeTab = tab;
  else if (G.ui !== 'forge') forgeTab = 'gear';
  const p = G.p, town = G.map.hub, t = craftTier(p);
  const costText = c => `${c.scrap} scrap` + (c.coins ? ` · ${c.coins}g` : '') + (c.crystals ? ` · ${c.crystals}◆` : '');
  const refineBtn = (it, i) => {
    const c = refineCost(it);
    return c ? btn(`<span>${RARITY[it.r + 1].name}</span><small>${costText(c)}</small>`, `act(refine,${typeof i === 'string' ? `'${i}'` : i})`, canPay(p, c), 'temper') : '<em class="maxTag">Epic</em>';
  };
  const wallet = `<div class="forgeWallet"><span><b>${p.scrap}</b> scrap</span><span class="gold">${price(p.coins)}</span><span class="crys">◆ <b>${p.crystals}</b></span></div>`;
  const bar = `<div class="forgeBar"><div class="btns">${btn('Refine & salvage', "forge('gear')", true, forgeTab === 'gear' ? 'go' : '')}${btn('Make & sets', "forge('craft')", true, forgeTab === 'craft' ? 'go' : '')}</div>${wallet}</div>`;
  let body;
  if (forgeTab === 'gear') {
    const worn = SLOTS.filter(s => p.eq[s]).map(s => gearRow(p.eq[s], refineBtn(p.eq[s], s))).join('');
    const spare = p.bag.map((it, i) => gearRow(it, `<div class="btns">${btn(`+${scrapOf(it)} scrap`, `act(salvage,${i})`, town)}${refineBtn(it, i)}</div>`)).join('')
      || '<p class="sub">No spare gear to salvage.</p>';
    body = `<div class="forgeCols"><div><h3>Worn</h3>${worn}</div><div><h3>Bag gear (${p.bag.length} / ${BAG_MAX})</h3>${spare}</div></div>`;
  } else {
    const room = p.bag.length < BAG_MAX, plain = craftCost(p);
    const make = (slot, set) => btn(GEAR[slot].names?.[t] || 'Weapon', `act(craft,'${slot}'${set ? `,'${set}'` : ''})`, room && canPay(p, craftCost(p, set)));
    const blueprints = Object.entries(SETS).map(([id, d]) => {
      const found = ownsSet(p, id), n = setCount(p, id), c = craftCost(p, id);
      return `<div class="blueprint ${found ? '' : 'locked'}" style="--set:${d.color}">
        <div class="setHead"><b style="--tone:${d.color}">${d.name} · Rare</b><em>${n}/${SLOTS.length} worn</em><span class="recipe">${costText(c)} each</span></div>
        <small>2pc: ${d.two[2]} · 4pc: ${d.four[0]} — ${d.four[1]}</small>
        ${found ? `<div class="btns">${SLOTS.map(s => make(s, id)).join('')}</div>` : `<small class="sub">Find a piece from the boss of ${Object.values(DUNGEONS).find(q => q.sets.includes(id)).name} to unlock set crafting.</small>`}
      </div>`;
    }).join('');
    body = `<h3>Make common · Tier ${t + 1}</h3>${row('<b>Common gear</b> · scales to your level', costText(plain) + ' each', SLOTS.map(s => make(s)).join(''))}
      <h3>Dungeon set blueprints</h3>${blueprints}`;
  }
  show(`<h2>Forge</h2>${bar}${body}
    <p class="sub">${town ? (forgeTab === 'gear' ? 'Salvage spare pieces for scrap. Refining keeps stars and set.' : 'Set gear drops from dungeon bosses. Craft missing pieces once found.') : 'The forge works in a town.'}</p>`,
    'forge', 'Close', btn('Bag (I)', 'bag()'));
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
  show(`<h2>Weapon forms</h2><p>${gearName(p.eq.weapon, p)} · +${gearStat(p.eq.weapon)} attack</p>
    ${rows}<p>Forms change the Space attack. Skills, weapon tier and rarity stay the same.</p>
    <p class="sub">Switch freely in either town.</p>`, 'armory', 'Close', btn('Bag (I)', 'bag()'));
}
function hunts() {
  const p = G.p;
  const cards = HUNTS.map((h,i) => {
    const ready = p.lvl >= h.level && G.map.hub;
    const names = h.bosses.map(id => MON[id].name).join(' + ');
    return `<div class="bounty"><div class="scene hunt${i}">${h.bosses.map(id => '<canvas data-pic="boss:' + id + '"></canvas>').join('')}</div>
      <div class="contract"><b>${h.name}</b> · Lv ${h.level}<br>
      ${MAPS[h.field].name} · ${h.elite ? 'Defeat the Giant' : 'Defeat ' + h.goal + ' foes'}<br>
      <small>${names}</small></div>
      <div><span class="gold">${'★'.repeat(i+1)} Gear</span><br>
      ${btn(ready ? 'Start hunt' : 'Lv ' + h.level, `if (startHunt(${i})) closeUI()`, ready, ready ? 'go' : '')}</div></div>`;
  }).join('');
  const doors = Object.keys(DUNGEONS).map(id => { // a dungeon is entered on foot: the board only says where its door is
    const d = DUNGEONS[id], m = Object.values(MAPS).find(m => m.portals.some(q => q.dungeon === id)), r = p.runs[id];
    const gate = m.portals.find(q => q.dungeon === id), locked = portalLock(gate);
    const why = gate.after && p.q.i <= QUESTS.findIndex(o => o.name === gate.after) ? 'Finish ' + gate.after : gate.cleared && !p.runs[gate.cleared] ? 'Clear ' + DUNGEONS[gate.cleared].name : 'Reach level ' + gate.level;
    return `<div class="contract"><b>${d.name}</b> · Lv ${d.level}+<br>
      <small>${d.rooms.length} rooms · door in ${m.name}</small><br>
      <strong class="${locked ? 'gold' : 'up'}">${locked ? 'Sealed · ' + why : r ? `Best ${clock(r.best)} · Rank ${r.rank} · ${r.clears}×` : 'Enter on foot'}</strong></div>`;
  }).join('');
  show(`<h2>Hunt board</h2><p>Clear the field goal, then press N to face the boss.</p>
    ${cards}<div class="bounty dungeon"><div class="scene"><canvas data-pic="door:open"></canvas><canvas data-pic="door:foundry:open"></canvas></div>${doors}</div>
    <p class="sub">Each star adds 15% to a gear stat. Only dungeons drop set gear, and ★★★★ gear at level ${STAR_LVL[3]}+. ${G.returnTrip ? 'Starting a hunt closes your return portal.' : 'T lets you take a break from a hunt.'}</p>`,
    'hunts', 'Close', btn('Map (N)', 'world()'));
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
  show(`<h2>World map</h2><p>${G.map.name} · Lv ${p.lvl} ${className(p)}</p>
    <canvas id="atlas" width="960" height="420" aria-label="World map"></canvas>
    <p>${p.lvl < WEST_LVL ? 'Both west gates open at level ' + WEST_LVL + '.' : storyGoal(p) ? '◆ ' + storyGoal(p) : 'Climb the ropes in Amberwood for a shortcut to Moonfall.'}</p>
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
const gateOf = id => MAPS[Object.keys(MAPS).find(k => MAPS[k].portals.some(q => q.to === id))].name;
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
    if (a === b || !points[a] || !points[b] || drawn.has(road)) continue;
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
  h += `<h3>Sell</h3>` + row('All monster materials', 'Keeps what your quest still needs', btn(`+${price(v)}`, 'act(sellMats)', v > 0), pic('item:fuzz'));
  h += p.bag.map((it, i) => gearRow(it, btn(`+${price(gearValue(it))}`, `act(sellGear,${i})`))).join('');
  show(h, 'shop', 'Leave', btn(G.mapId === 'bell' ? 'Night Market' : 'Preview Night Market', 'market()'));
}
const elder = body => `<h2>Elder Mira</h2><div class="who"><canvas class="por" data-pic="folk:elder"></canvas><div class="say">${body}</div></div><p>${btn("Class paths", "paths()")}</p>`;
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
const SCREENS = { bag, forge, skills, paths, skillTree, talents, attributes: attributeMenu, armory, market, world, places, hunts, shop, talk };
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
    if (e.repeat && /^(KeyI|KeyK|KeyN|KeyM|Escape)$/.test(e.code)) return;
    if (G.ui) { // menus: arrow keys move between buttons; Enter or Space presses the focused one
      const b = live(), d = /Down|Right/.test(e.code) ? 1 : /Up|Left/.test(e.code) ? -1 : 0;
      if (d) { e.preventDefault(); if (b.length && !e.repeat) b[(b.indexOf(document.activeElement) + d + b.length) % b.length].focus(); }
    } else {
      if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
      if (!e.repeat) { pressed[e.code] = true; keys[e.code] = true; }
    }
    if (e.code === 'Escape') closeUI();
    if (e.code === 'KeyI') { if (['armory', 'market', 'album', 'forge'].includes(G.ui)) bag(); else toggle('bag', bag); }
    if (e.code === 'KeyK') { if (['paths', 'talents', 'armory', 'skillTree', 'attributes'].includes(G.ui)) skills(); else toggle('skills', skills); }
    if (e.code === 'KeyN') { if (G.ui === 'hunts' || G.ui === 'places') world(); else toggle('world', world); }
    if (e.code === 'KeyM' && !e.repeat) { const st = ((G.muted ? 2 : G.noMusic ? 1 : 0) + 1) % 3; G.noMusic = st === 1; G.muted = st === 2; say(['Sound on', 'Music off', 'Sound off'][st]); }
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
