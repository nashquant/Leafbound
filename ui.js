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
const wingLook = dress => +String(dress || 0).split('.')[2] || 0, liveFrame = () => Math.floor(performance.now() / 70) % actors.LIVE_F;
function paint(root, only = 'canvas[data-pic]') { // <canvas data-pic="kind:id"> shows a game sprite; living wings are painted again and again (data-live)
  for (const cv of root.querySelectorAll(only)) {
    const [kind, id, variant, tier, armor, skin] = cv.dataset.pic.split(':'), g = cv.getContext('2d'); let w, h; // size in art pixels
    if (kind === 'card') {
      const s = mon(id);
      w = 94; h = 64; cv.width = 2*w; cv.height = 2*h;
      const scale = MON[id].boss ? 0.65 : 1.18;
      g.translate(w,2*h-12); g.scale(scale,scale); g.drawImage(s.cv,-s.ax*s.k,-s.ay*s.k);
    } else if (kind === 'look') {
      const s = hero(id, 'idle', 0, +tier, variant || false, armor), look = wingLook(armor), live = MARKET.some(it => it.look === look && RELICS[it.id]?.live) && liveSprite(look, liveFrame()), room = live ? 172 : s.w > 150 ? 158 : s.w > 116 ? 112 : 94; // great wings need the room
      w = room; h = Math.round(room * 85 / 112); cv.width = w * 2; cv.height = h * 2; cv.toggleAttribute('data-live', !!live);
      g.translate(w, h * 1.835);
      if (live) g.drawImage(live.cv, -live.ax * live.k, -live.ay * live.k);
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
      const s = kind === 'folk' ? folk(id, 0) : id ? hero(id, 'idle', 0, +tier || 0, variant || false, armor || 0, false, wcol, skin || '') : heroOf(G.p, 'idle', 0);
      const a = String(id ? armor || 0 : G.p ? visibleArmor(G.p) : 0);
      w = s.w > 150 ? 104 : a.includes('.') ? 82 : 64; h = 64; cv.width = w * s.k; cv.height = h * s.k; g.drawImage(s.cv, (w / 2 - 2 - s.ax) * s.k, (62 - s.ay) * s.k);
    } else {
      const s = kind === 'gear' ? gearArt(id, +variant || 0, tier || null, armor || 'knight', skin === 'large') : kind === 'item' ? itemArt(id) : kind === 'coin' ? coinArt(0) : iconArt(id);
      w = h = kind === 'coin' ? 12 : kind === 'gear' ? s.w : 22; cv.width = cv.height = w * s.k; g.drawImage(s.cv, ((w - s.w) >> 1) * s.k, ((h - s.h) >> 1) * s.k);
    }
    cv.style.width = `calc(var(--u) * ${w})`; cv.style.height = `calc(var(--u) * ${h})`;
  }
}
const pic = (id, color) => `<canvas class="pic" data-pic="${id}"${color ? ` style="border-color:${color}"` : ''}></canvas>`;
const live = () => [...document.querySelectorAll('#ui button:not(:disabled)')];
function show(html, kind, close = 'Close', extra = '') { // close: label of the button under the scrolling part, or '' for none
  const u = document.getElementById('ui'), body = () => u.querySelector('.body'), same = G.ui === kind && body(), top = same ? body().scrollTop : 0;
  const was = same ? [...u.querySelectorAll('button')].indexOf(document.activeElement) : -1; // keep the place after an action redraws the menu
  const lists = () => [...u.querySelectorAll('.stock,.recipePane,.bagTiles,.shopStock section')], old = same ? lists().map(l => [l.scrollTop, l.dataset.list]) : [];
  clearInput(); G.paused = true; G.ui = kind; u.hidden = false;
  u.dataset.screen = kind;
  u.innerHTML = `<div class="panel"><div class="body">${html}</div>${close ? `<div class="foot">${extra}<button class="big" onclick="closeUI()">${close} (Esc)</button></div>` : ''}</div>`;
  if (kind === 'title') paintTitle(u.querySelector('h1'));
  paint(u); body().scrollTop = top;
  lists().forEach((l, i) => { if (old[i]?.[0] && old[i][1] === l.dataset.list) l.scrollTop = old[i][0]; });
  const all = [...u.querySelectorAll('button')], next = was < 0 ? null : all.slice(was).find(b => !b.disabled);
  (next || u.querySelector('.forgeBar .active,.cards:not(.roster) button') || u.querySelector('.go:not(:disabled)') || u.querySelector('.card') || all.at(-1)).focus({ preventScroll: true });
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
  banker: ['Tilda', 'cast:banker', '#2f7f86'], dealer: ['Jinks', 'cast:dealer', '#b8323f'], baker: ['Dilly', 'cast:baker', '#a8642a'], fiddler: ['Reed', 'cast:fiddler', '#4c8a3c'], tot: ['Button', 'cast:tot', '#c98a12'],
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

// ---------- equipment shared by the bag, forge, shop and codex ----------
const btn = (label, act, ok = true, cls = '') => `<button class="${cls}" ${ok ? '' : 'disabled'} onclick="${act}">${label}</button>`;
const row = (label, note, button, icon = '') => `<div class="row">${icon}<span>${label}<small>${note}</small></span><div class="btns">${button}</div></div>`;
const amount = n => n.toLocaleString('en-US');
const price = n => `<canvas class="coin" data-pic="coin:0"></canvas>${amount(n)}`;
const baseName = (it,p) => gearName({...it, r:0, stars:0},p);
const gearLevel = it => it.ilvl || TIER_LVL[it.t];
const statLabel = (it,n) => it.s==='charm' ? n+'% critical' : n+' '+GEAR[it.s].label;
function gearIconBadge(it, p, large=false) {
  const catId = gearCatalogId(it);
  const picId = `gear:${it.s}:${it.t}:${catId || ''}:${it.s === 'weapon' ? weaponIcon(p) : ''}${large?':large':''}`;
  const r = it.r || 0, col = RARITY[r].color;
  const icon = `<span class="gearIcon r${r}" style="--rc:${col}">${pic(picId, col)}</span>`;
  const mark = it.set ? `<span class="insignia ${it.set}" style="--set:${SETS[it.set].color}">${icon}</span>` : icon;
  return it.stars ? `<span class="starGear" aria-label="${it.stars} stars">${mark}<i>${'★'.repeat(it.stars)}</i></span>` : mark;
}
function gearRow(it, button = '', detail = false) {
  const p = G.p, cur = p.eq[it.s], diff = cur && cur !== it ? gearStat(it) - gearStat(cur) : 0;
  const r = it.r || 0, meta = gearMeta(it), src = GEAR_SOURCES[gearSource(it)], pas = gearPassive(it);
  const card = cur === it && p.cards[it.s], set = it.set && SETS[it.set];
  const srcTag = meta ? `<i class="srcTag" style="--src:${src.color}">${src.name}</i>` : '';
  const delta = diff ? ` <b class="${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '▲' : '▼'} ${Math.abs(diff)}</b>` : '';
  const speed = weaponAspd(it) ? ` · ${weaponAspd(it) > 0 ? 'Fast +' : 'Heavy '}${weaponAspd(it)}%` : '';
  const req = p.lvl < itemLevel(it) ? ` · <b class="down">Requires Lv ${itemLevel(it)}</b>`
    : itemLevel(it) !== gearLevel(it) ? ` · Wear at Lv ${itemLevel(it)}` : '';
  return `<div class="row gearRow r${r}" style="--rc:${RARITY[r].color}">${gearIconBadge(it, p, detail)}<span>
    <span class="gearTitle"><b style="--tone:${RARITY[r].color}">${baseName(it,p)}</b>${srcTag}</span>
    <small>${detail ? traitName(it.s)+' · ' : ''}${RARITY[r].name} · Lv ${gearLevel(it)} · <b>+${statLabel(it,gearStat(it))}</b>${speed}${delta}${req}</small>
    ${it.aff?.length ? `<small class="affLine">${it.aff.map(describeAffix).join(' · ')}</small>` : ''}
    ${pas ? `<small class="pasLine">✦ ${pas.name} · ${pas.desc}</small>` : ''}
    ${set && !detail ? `<small style="--tone:${set.color}">${set.name} set · ${setCount(p,it.set)}/4 equipped</small>` : ''}
    ${card ? `<small class="cardEffect">Card · ${MON[card].name} · ${CARDS[card][1]}</small>` : ''}
    </span>${button}</div>`;
}

const tokenHunts = token => HUNTS.filter(h => h.token === token).map(h => `${h.name} (Lv ${h.level})`).join(' or ');
// Count distinct slots. Spare copies of a weapon never advance a set.
function setProgress(p,id) {
  const pieces = SLOTS.map(s => p.eq[s]?.set === id ? 'Equipped' : p.bag.some(it=>it.set===id && it.s===s) ? 'In bag' : 'Missing');
  return { pieces, worn:setCount(p,id), owned:pieces.filter(state=>state!=='Missing').length };
}
function setCard(p,id,link=true) {
  const d = SETS[id], {worn,owned} = setProgress(p,id);
  const pips = SLOTS.map((s,i)=>`<i class="${i<worn?'lit':i<owned?'held':''}"></i>`).join('');
  const bonus = (n,label) => `<small class="${worn>=n?'up':''}"><b>${n} pieces${worn>=n?' · Active':''}</b> · ${label}</small>`;
  return `<div class="setCard" style="--set:${d.color}">
    <div class="setHead"><b style="--tone:${d.color}">${d.name}</b><span class="pips">${pips}</span>
      <em>${worn}/4 equipped · ${owned}/4 owned</em>${link ? btn('View set',`forge('craft','${id}')`) : ''}</div>
    ${bonus(2,d.two[2])}${bonus(4,`<b>${d.four[0]}</b> · ${d.four[1]}`)}
  </div>`;
}
let bagTab;
function bag(tab) {
  if (tab || G.ui!=='bag') bagTab = tab || 'gear';
  const p = G.p, prog = codexProgress(p), bestR = maxEquippedRarity(p);
  const sets = Object.keys(SETS).filter(id=>ownsSet(p,id));
  const tabs = [['gear',`Bag gear · ${p.bag.length}/${bagMax(p)}`],['sets',`My sets · ${sets.length}`],['items','Items & essences']];
  let list;
  if (bagTab==='sets') {
    list = sets.map(id=>setCard(p,id)).join('') || '<p>Equip 2 or 4 pieces of a set to activate its bonuses.</p>';
    list += btn('Browse all sets',"forge('craft')");
  } else if (bagTab==='items') {
    list = `<div class="chips">${Object.keys(ITEMS).filter(id=>p.inv[id]).map(id=>`<span class="chip${ITEMS[id].forge?' essence':''}">${pic('item:'+id)}<b>×${p.inv[id]}</b><em>${ITEMS[id].name}</em></span>`).join('') || 'Empty'}</div>`;
  } else {
    list = p.bag.map((it,i)=>gearRow(it,btn('Forge',`forge('gear',${i})`)+btn('Equip',`act(equip,${i})`,p.lvl>=itemLevel(it)))).join('') || '<p class="sub">No spare gear yet. Find gear in chests and monster drops.</p>';
  }
  show(`<h2>Equipment</h2><div class="book"><aside>
    <div class="portrait r${bestR}" style="--rc:${RARITY[bestR].color}"><canvas data-pic="hero:"></canvas><b>${className(p)}</b><small>Level ${p.lvl} · ${DIFF[p.diff].name}</small></div>
    <div class="grid"><span>Attack</span><b>${Math.round(p.atk)}</b><span>Defense</span><b>${p.def}</b><span>Max HP</span><b>${p.maxHp}</b><span>Max MP</span><b>${p.maxMp}</b>
    <span>Critical</span><b>${p.crit}%</b><span>Back attack</span><b>+${Math.round(backBonus(p)*100)}%</b><span>Coins</span><b class="gold">${price(p.coins)}</b></div>
    ${btn('Open Forge','forge()',true,'go')}
    <small>${G.map.hub ? 'Salvage, refine and craft gear.' : 'Return to town to work on gear.'}</small>
</aside><section>
    <div class="btns mid">${btn('Forms · '+formsFor(p)[p.form]+(p.elem?' · '+ELEMENTS[p.elem].name:''),'armory()')}${btn('Monster cards','album()')}${btn(G.mapId==='bell'?'Night Market':'Wardrobe','market()')}${btn('Familiars'+(p.fam?' ★':''),'familiars()')}${btn(`Codex · ${prog.found}/${prog.total}`,'codex()')}</div>
    <h3>Equipped · ${SLOTS.filter(s=>p.eq[s]).length}/4</h3>
    <div class="equipped">${SLOTS.map(s=>p.eq[s]?gearRow(p.eq[s]):row(`<em>${traitName(s)}</em>`,'Empty slot','',pic('gear:'+s,'#b9a57a'))).join('')}</div>
    <div class="btns bagTabs">${tabs.map(([id,label])=>btn(label,`bag('${id}')`,true,id===bagTab?'active':'')).join('')}</div>
    <div class="stock" data-list="${bagTab}" tabindex="0">${list}</div></section></div>`, 'bag', 'Close', '<small>Gear saves when you close the menu.</small>'+btn('Change hero','save();location.reload()'));
}

const forgeResources = {
  scrap:['Scrap','icon:scrap','#c1e0ff'], emberdust:['Dust','item:emberdust'], runespark:['Essence','item:runespark'],
  voidcore:['Core','item:voidcore'], mythicshard:['Prism','item:mythicshard'], crystals:['Crystals','icon:crystal','#80efff'],
  horns:['Horns','icon:horn','#ffbd91'], coins:['Coins','coin:0','#ffd36b']
};
const balanceOf = (p,k) => ITEMS[k] ? p.inv[k] || 0 : p[k];
function resource(k,n,mode='cost') {
  const [label,icon,color] = forgeResources[k] || [ITEMS[k].name,'item:'+k];
  const have = balanceOf(G.p,k), short = mode==='cost' && have<n;
  const caption = ITEMS[k]?.name || label;
  const name = n===1 && mode!=='wallet' && ['coins','horns','crystals'].includes(k) ? label.slice(0,-1) : label;
  return `<span class="resource${short?' short':''}" title="${caption} · ${amount(have)} held" style="--mat:${color || ITEMS[k].color}">
    <canvas data-pic="${icon}"></canvas><span><b>${mode==='gain'?'+':''}${amount(n)}</b> ${name}${short?` <strong>(${amount(n-have)} short)</strong>`:''}</span></span>`;
}
function materials(cost,mode) {
  const { items,...currency } = cost;
  return `<div class="materials">${Object.entries({...currency,...items}).filter(([,n])=>n).map(([k,n])=>resource(k,n,mode)).join('')}</div>`;
}
function gearTile(it, action, selected, label='') {
  const name = `${gearName(it,G.p)} · Lv ${gearLevel(it)} · +${statLabel(it,gearStat(it))}`;
  return `<button class="gearTile" title="${name}" aria-label="${name}${label?' · '+label:''}" aria-pressed="${selected}" onclick="${action}">
    ${gearIconBadge(it,G.p)}${label?`<span>${label}</span>`:it.stars?'':`<i class="tileLvl">${gearLevel(it)}</i>`}</button>`;
}
function gearRack(p,selected) {
  const slots = SLOTS.map(s=>p.eq[s]?gearTile(p.eq[s],`forge('gear','${s}')`,selected===s,traitName(s)):`<span class="vacant">Empty<br>${s}</span>`);
  const bag = Array.from({length:Math.max(bagMax(p),p.bag.length)},(_,i)=>p.bag[i]?gearTile(p.bag[i],`forge('gear',${i})`,selected===i):'<span class="vacant"></span>');
  const bulk = [0,1].map(r=>{
    const n = p.bag.filter(it=>bulkEligible(it,r)).length;
    return btn(`${r?'Common + Fine':'Common'} (${n})`,`reviewSalvage(${r})`,!!G.map.hub && n>0);
  });
  return `<div class="rack">
    <h3>Equipped <small>${SLOTS.filter(s=>p.eq[s]).length}/4</small></h3><div class="wornTiles">${slots.join('')}</div>
    <h3>Bag gear <small>${p.bag.length}/${bagMax(p)}</small></h3><div class="bagTiles">${bag.join('')}</div>
    <div class="bulkBar"><div class="btns">Bulk salvage ${bulk.join('')}</div><small>Keeps sets, boss drops, craft exclusives and Mythic gear.</small></div>
  </div>`;
}
function forgeAction(label,details,button) {
  return `<div class="forgeAction"><div><b>${label}</b>${details}</div>${button}</div>`;
}
function gearDetail(p,i) {
  const equipped = typeof i==='string', it = equipped ? p.eq[i] : p.bag[i], key = equipped?`'${i}'`:i;
  const cost = refineCost(it), attune = attuneCost(it,p);
  const change = preview => `${gearStat(it)} → ${statLabel(it,gearStat(preview))}`;
  const refineRow = cost ? forgeAction(`${RARITY[it.r].name} → ${RARITY[it.r+1].name} · ${change({...it,r:it.r+1})}`, materials(cost),btn('Refine',`act(refine,${key})`,canPayRecipe(p,cost),'upgrade'))
    : '<div class="limit">Refine · Epic limit reached.</div>';
  const attuneRow = attune ? forgeAction(`Lv ${gearLevel(it)} → ${p.lvl} · ${change({...it,t:Math.max(it.t,tierForLevel(p.lvl)),ilvl:p.lvl})}`, materials(attune),btn('Attune',`act(attuneGear,${key})`,canPayRecipe(p,attune),'upgrade'))
    : '<div class="limit">Attune · Already at or above your level.</div>';
  const salvageRow = equipped ? '<div class="limit">Salvage · Equip a replacement first. Only spare gear can be destroyed.</div>'
    : forgeAction('Destroy this piece to recover',materials(salvageYield(it),'gain'),btn('Salvage','reviewSalvage()',!!G.map.hub,'salvage'));
  return `<section class="forgeDetail">
    ${gearRow(it,equipped?'<small class="up">Equipped</small>':btn('Equip',`equipAtForge(${i})`,p.lvl>=itemLevel(it)),true)}${it.set?setCard(p,it.set):''}
    <div class="operations">${refineRow}${attuneRow}${salvageRow}</div></section>`;
}
function equipAtForge(i) {
  const slot = G.p.bag[i].s;
  if(equip(i)) forge('gear',slot);
}
function reviewSalvage(maxR) {
  const p=G.p, bulk=maxR!==undefined;
  const pieces=bulk ? p.bag.filter(it=>bulkEligible(it,maxR)) : [p.bag[forgePick]];
  const gain={scrap:0,crystals:0,items:{}};
  for(const it of pieces) {
    const y=salvageYield(it);
    gain.scrap+=y.scrap; gain.crystals+=y.crystals;
    for(const [k,n] of Object.entries(y.items)) gain.items[k]=(gain.items[k]||0)+n;
  }
  const lastPiece = !bulk && pieces[0].set && !SETS[pieces[0].set].craftOnly &&
    ![...Object.values(p.eq),...p.bag].some(it=>it!==pieces[0] && it?.set===pieces[0].set);
  const action = bulk ? `act(salvageBulk,${maxR})` : `act(salvage,${forgePick})`;
  show(`<h2>Salvage ${pieces.length===1?'this item':pieces.length+' items'}?</h2><p class="down">This permanently destroys the gear below.</p>
    ${lastPiece?`<p class="gold">This is your last ${SETS[pieces[0].set].name} piece. You'll need another to craft this set again.</p>`:''}
    <div class="stock" tabindex="0">${pieces.map(it=>gearRow(it)).join('')}</div><h3>You receive</h3>${materials(gain,'gain')}
    <div class="foot">${btn('Cancel (Esc)',"forge('gear',forgePick)",true,'go')}${btn('Confirm salvage',action,!!G.map.hub,'salvage')}</div>`, 'salvage','');
}

// The set book covers dungeon blueprints and every craft-only set in the catalog.
function setBook(p,id) {
  const entries = Object.entries(SETS).sort(([a],[b])=>setCount(p,b)-setCount(p,a) || +ownsSet(p,b)-ownsSet(p,a));
  id ||= entries[0][0];
  const buttons = entries.map(([key,d])=>{
    const {worn,owned}=setProgress(p,key), icon=SET_CATALOG[key+':hat'];
    return btn(`${pic('gear:hat:0:'+icon)}<span><b style="--tone:${d.color}">${d.name}</b><small>${worn}/4 equipped<br>${owned}/4 owned</small></span>`, `forge('craft','${key}')`,true, key===id?'active':'');
  });
  const {pieces,owned} = setProgress(p,id), crafted=SETS[id].craftOnly;
  const dungeon=Object.values(DUNGEONS).find(q=>q.sets.includes(id));
  const note = crafted ? 'Craft these pieces here. They never drop.' : owned ? 'Keep one piece to craft more. Each new piece is Rare.' : `Find a piece in ${dungeon.name} to unlock crafting.`;
  const rows=SLOTS.map((s,i)=>{
    const key=SET_CATALOG[id+':'+s], d=GEAR_CATALOG[key], cost=crafted?d.recipe:craftCost(p,id);
    const unlocked=crafted||owned, full=p.bag.length>=bagMax(p);
    const action = crafted?`act(craftExclusive,'${key}')`:`act(craft,'${s}','${id}')`;
    const ok = crafted?canCraftExclusive(p,key):unlocked&&!full&&canPayRecipe(p,cost);
    return `<div class="piece">${pic(`gear:${s}:0:${key}`)}<span><b>${d.name}</b> · <em class="${pieces[i]!=='Missing'?'up':''}">${pieces[i]}</em>
      <small>${traitName(s)} · ${RARITY[d.craftR??2].name}${crafted?' · Lv '+Math.max(p.lvl,d.minLvl):''}</small>
      ${unlocked?materials(cost):''}</span>${btn(!unlocked?'Locked':full?'Bag full':'Craft',action,ok,ok?'upgrade':'')}</div>`;
  });
  return `<div class="setMenu"><h3>Gear sets <small>Only equipped pieces activate bonuses</small></h3>
    <div class="setChoices">${buttons.join('')}</div></div>
    <section class="forgeDetail">${setCard(p,id,false)}<p class="sub">${note}</p>${rows.join('')}</section>`;
}
function craftBook(p) {
  const tier = craftTier(p), full = p.bag.length>=bagMax(p);
  function recipe(it,cost,action,ok) {
    return `<div class="recipe">${gearRow(it)}<div>${materials(cost)}${btn(full?'Bag full':'Craft',action,!full&&ok,ok?'upgrade':'')}</div></div>`;
  }
  const basics = SLOTS.map(s=>recipe({s,t:tier,r:0},craftCost(p),`act(craft,'${s}')`,canPayRecipe(p,craftCost(p))));
  const unique = CRAFT_RECIPES.filter(id=>!GEAR_CATALOG[id].set).map(id=>{
    const d=GEAR_CATALOG[id], lvl=Math.max(d.minLvl,p.lvl);
    const it={id,s:d.s,t:tierForLevel(lvl),ilvl:lvl,r:d.craftR??2};
    return recipe(it,d.recipe,`act(craftExclusive,'${id}')`,canCraftExclusive(p,id));
  });
  return `<section class="recipePane" tabindex="0"><h3>Craft exclusives <small>New pieces go into your bag</small></h3>
    <div class="recipeGrid">${unique.join('')}</div><h3>Common gear · Tier ${tier+1}</h3>
    <div class="recipeGrid">${basics.join('')}</div></section>`;
}
let forgeTab, forgePick;
function forge(tab,pick) {
  const p=G.p;
  if (tab || G.ui!=='forge') {
    forgeTab=tab || 'gear';
    forgePick=pick;
  }
  const tabs = [['gear','Salvage & Refine'],['master','Craft gear'],['craft','Gear sets']];
  const actions=tabs.map(([id,name])=>btn(name,`forge('${id}')`,true,forgeTab===id?'active':'')).join('');
  const wallet = Object.keys(forgeResources).map(k=>resource(k,balanceOf(p,k),'wallet')).join('');
  const instructions = {gear:'Refine raises rarity. Attune raises level. Salvage destroys spare gear.',master:'Craft individual pieces here. Open Gear sets for matching pieces.',craft:'Collect different pieces. Duplicates count once.'};
  const guide = G.map.hub ? instructions[forgeTab] : 'Preview only · Return to town to salvage, upgrade or craft gear.';
  let body;
  if (forgeTab==='gear') {
    if (forgePick==null || (typeof forgePick==='number' && !p.bag[forgePick])) forgePick=p.bag.length?0:'weapon';
    body=gearRack(p,forgePick)+gearDetail(p,forgePick);
  } else if(forgeTab==='master') body=craftBook(p);
  else body=setBook(p,forgePick);
  show(`<header class="forgeBar"><h2><canvas data-pic="icon:anvil"></canvas>Forge</h2>
    <div class="btns">${actions}</div><span>${forgeTab==='gear'?(G.map.hub?G.map.name:'Away from town'):`${p.bag.length}/${bagMax(p)} in bag`}</span></header>
    <div class="forgeWallet">${wallet}</div>
    <p class="${G.map.hub?'sub':'gold'}">${guide}</p><div class="workbench">${body}</div>`,
    'forge','Close',btn('Bag (I)','bag()')+btn('Gear Codex','codex()'));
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
        <small>${traitName(d.s)} · ${codexHint(d)}</small>
        ${pasObj ? `<small class="pasLine">✦ <b>${pasObj.name}</b>: ${pasObj.desc}</small>` : d.set ? `<small class="affLine">${setCount(p,d.set)}/4 equipped · ${setProgress(p,d.set).owned}/4 owned · 2 pieces give ${SETS[d.set].two[2]}</small>` : ''}
      </div></div>`;
  }).join('');
  show(`<h2>Gear Codex</h2>
    <p class="sub">Discovered <b class="up">${total.found} / ${total.total}</b> unique pieces · Equipment stats scale to the level at which you drop or forge them.</p>
    <div class="btns mid codexTabs">${tabs}</div>
    <div class="codexGrid" tabindex="0">${cards}</div>`,
    'codex', 'Close', btn('Bag (I)', 'bag()') + btn('Forge', 'forge()') + btn('Gear sets', "forge('craft')"));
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

let marketTab = 'sets', marketSet = MARKET[0].set, lookSlot = 'head';
const lookPic = (p, look) => `<div class="showcase"><canvas data-pic="look:${p.cls}:${p.path || ''}:${p.eq.weapon?.t || 0}:${visibleArmor({ ...p, look })}"></canvas></div>`;
const tokens = c => [[c.crystals, 'Crystal'], [c.horns, 'Horn']].filter(([n]) => n > 0).map(([n, name]) => `${n} ${name}${n > 1 ? 's' : ''}`).join(' + ');
// The button of one market piece: wear it, take it off, buy it, or what is still missing.
function pieceButton(p, it, part) {
  if (ownsPiece(p, it.id, part)) return p.look[part] === it.id ? btn('Take off', `act(wearPiece,'${part}')`, true, 'active') : btn('Wear', `act(wearPiece,'${part}','${it.id}')`, true, 'go');
  const c = piecePrice(it, part), ok = canBuyPiece(p, it.id, part);
  const short = tokens({ crystals: c.crystals - p.crystals, horns: c.horns - p.horns }) || c.coins - p.coins + ' coins';
  return btn(p.lvl < c.lvl ? 'Lv ' + c.lvl : !relicReady(p, c) ? 'Locked' : ok ? 'Buy' : G.mapId === 'bell' ? 'Need ' + short : 'In Bellhaven', `act(buyPiece,'${it.id}','${part}')`, ok, ok ? 'go' : '');
}
const pieceCost = (p, it, part) => {
  if (ownsPiece(p, it.id, part)) return p.look[part] === it.id ? 'Worn' : 'Owned';
  const c = piecePrice(it, part);
  return price(c.coins) + (tokens(c) ? ' · ' + tokens(c) : '');
};
function market(tab, set) {
  const p = G.p, here = G.mapId === 'bell';
  if (tab) marketTab = tab; else if (G.ui !== 'market') marketTab = here ? 'sets' : 'look';
  if (set && marketTab === 'sets') marketSet = set;
  const count = list => `${list.filter(([it, part]) => ownsPiece(p, it.id, part)).length}/${list.length}`;
  const all = MARKET.flatMap(it => it.parts.map(part => [it, part])), winged = all.filter(([, part]) => part === 'wings');
  const live = winged.filter(([it]) => RELICS[it.id]?.live), relic = winged.filter(([it]) => RELICS[it.id] && !RELICS[it.id].live), plain = winged.filter(([it]) => !RELICS[it.id]);
  const tabs = [['look', 'My look'], ['sets', 'Outfits ' + count(all.filter(([, part]) => part !== 'wings'))], ['wings', 'Wings ' + count(plain)], ['relics', 'Relic wings ' + count(relic)], ['living', '✦ Living wings ' + count(live)]]
    .map(([id, name]) => btn(name, `market('${id}')`, id !== marketTab, id === marketTab ? 'active' : '')).join('');
  const card = (it, look, body, cls = '') => `<div class="look ${it.id} ${cls}" style="--hue:${it.color}">${lookPic(p, look)}${body}</div>`;
  let body;
  if (marketTab === 'look') {
    if (Object.hasOwn(PARTS, set || '')) lookSlot = set;
    const worn = part => MARKET.find(it => it.id === p.look[part])?.name || 'None', on = p.look[lookSlot] || null;
    const slots = Object.entries(PARTS).map(([part, { name }]) => btn(`<span>${name}</span><small>${worn(part)}</small>`, `market('look','${part}')`, part !== lookSlot, part === lookSlot ? 'active' : '')).join('');
    const owned = MARKET.filter(it => ownsPiece(p, it.id, lookSlot)), power = lookSlot === 'wings' && RELICS[on];
    const rows = `<div class="btns slots">${slots}</div><div class="slotRow"><div class="btns">${btn('None', `act(wearPiece,'${lookSlot}')`, !!on, on ? '' : 'active')}
      ${owned.map(it => btn(it.name, `act(wearPiece,'${lookSlot}','${it.id}')`, it.id !== on, it.id === on ? 'active' : '')).join('')}</div>
      ${power ? `<small class="up">✦ ${power.note}</small>` : owned.length ? '' : '<small class="sub">You own none yet. Buy them in the other tabs.</small>'}</div>`;
    body = `<div class="myLook"><div class="look" style="--hue:#8fb4ff">${lookPic(p, p.look)}<b>${className(p)}</b>${btn('Take everything off', 'act(wearNothing)', Object.values(p.look).some(Boolean))}</div><section>${rows}</section></div>
      <p>Mix pieces from any outfits. Only Relic and Living wings change your stats.</p>`;
  } else if (marketTab === 'sets') {
    const sets = [...new Set(MARKET.map(it => it.set))].map(id => btn(id, `market('sets','${id}')`, id !== marketSet, id === marketSet ? 'active' : '')).join('');
    body = `<div class="btns mid setTabs">${sets}</div><div class="collection">${MARKET.filter(it => it.set === marketSet).map(it => {
      const parts = it.parts.filter(part => part !== 'wings');
      return card(it, Object.fromEntries(parts.map(part => [part, it.id])), `<b>${it.name}</b>${parts.map(part => `<div class="piece ${part}"><span><em>${PARTS[part].name}</em><small class="cost">${pieceCost(p, it, part)}</small></span>${pieceButton(p, it, part)}</div>`).join('')}`);
    }).join('')}</div>`;
  } else {
    const relics = marketTab !== 'wings', list = { wings: plain, relics: relic, living: live }[marketTab];
    body = `<div class="collection ${{ wings: 'wingGrid', relics: 'relics', living: 'relics living' }[marketTab]}">${list.map(([it]) => {
      const c = piecePrice(it, 'wings'), where = c.need?.map(id => DUNGEONS[id].name);
      const need = relics && !ownsPiece(p, it.id, 'wings') ? `<small class="${relicReady(p, c) ? 'up' : 'down'}">${relicReady(p, c) ? '✓ ' : ''}Deep run${c.rank ? `, rank ${c.rank}` : ''}: ${where.length === 4 ? 'all four dungeons' : where.join(' and ')}</small>` : '';
      return card(it, { ...p.look, wings: it.id }, `<div class="wing"><b>${it.name}</b>${relics ? `<span class="power">✦ ${c.note}</span>${need}` : ''}<div class="pay"><small class="cost">${pieceCost(p, it, 'wings')}</small>${pieceButton(p, it, 'wings')}</div></div>`);
    }).join('')}</div>`;
  }
  show(`<h2>${here ? 'Night Market' : 'Wardrobe'}</h2>
    <p class="wallet">Lv ${p.lvl} · ${price(p.coins)} · ${p.crystals} Crystals · ${p.horns} Horns</p>
    <div class="btns mid">${tabs}</div>${body}
    <p class="marketTip"><b>Horns:</b> hunt ${tokenHunts('Horn')}. <b>Crystals:</b> hunt ${tokenHunts('Crystal')}, or clear a dungeon.${here ? '' : '<br>Buy pieces in Bellhaven. Wear them anywhere.'}</p>`,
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
    const reward = `+1 ${h.token} · ${stars ? '★'.repeat(stars) : 'Rare+'} · +5 ${MON[h.card].name} Card`;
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
    const why = gate.need === 'seaChart' && !p.story.seaChart ? "Win Wick's chart" : gate.after && portalLock(gate) ? 'Finish ' + QUESTS[gate.after].name : gate.cleared && !p.runs[gate.cleared] ? 'Clear ' + DUNGEONS[gate.cleared].name : 'Reach level ' + gate.level;
    return `<div class="bounty dungeon"><div class="scene"><canvas data-pic="${picId}"></canvas></div><div class="contract"><b>${d.name}</b> · Lv ${d.level}+<br>
      <small>${d.rooms.length} rooms · door in ${m.name}</small><br>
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
  let h = `<h2>${G.map.name} Shop</h2><p class="wallet">${price(p.coins)} coins · Bag ${p.bag.length}/${bagMax(p)}</p><div class="shopStock"><section><h3>Buy</h3>`;
  for (const id of ['hp', 'mp']) {
    const c = ITEMS[id].buy;
    h += row(`${ITEMS[id].name} <em>×${p.inv[id]}</em>`, `Restores 40% ${id.toUpperCase()} · ${TONIC_CD}s cooldown`, btn(price(c), `act(buy,'${id}')`, p.coins >= c) + btn(`×5 ${price(c * 5)}`, `act(buy,'${id}',5)`, p.coins >= c * 5), pic('item:' + id));
  }
  for (const s of SLOTS) h += gearRow({ s, t, r: 0 }, btn(price(gearPrice(s, t)), `act(buyGear,'${s}')`, p.coins >= gearPrice(s, t) && p.bag.length < bagMax(p)));
  h += `</section><section><h3>Sell</h3>` + row('All monster materials', 'No quest needs them, the Forge may', btn(`Sell ${price(v)}`, 'act(sellMats)', v > 0), pic('item:fuzz'));
  h += p.bag.map((it, i) => gearRow(it, btn(`Sell ${price(gearValue(it))}`, `act(sellGear,${i})`))).join('');
  show(h + '</section></div>', 'shop', 'Leave', btn(G.mapId === 'bell' ? 'Night Market' : 'Preview Night Market', 'market()'));
}
// ---------- town services ----------
const servicePitch = id => `<p class="pitch"><canvas class="por" data-pic="cast:${id}"></canvas><span><b>${FOLK[id].name}</b> ${SCENES[id]().lines[0][1]}</span></p>`;
function bank() {
  const p = G.p, v = loadVault(), bagRoom = v.gear.length < vaultMax(v), vaultRoom = p.bag.length < bagMax(p);
  const coins = (n, sign) => [1000, 10000].map(k => btn(amount(k), `act(moveCoins,${sign * k})`, n >= k)).join('') + btn('All', `act(moveCoins,${sign * n})`, n > 0);
  const grow = (title, now, step, cost, action, icon) => row(title, cost ? `${now} places, ${now + step} after this` : `${now} places, the most there is`,
    cost ? btn(price(cost), `act(${action})`, p.coins >= cost, 'upgrade') : '', pic(icon));
  const side = (title, count, max, money, moneyRow, growRow, list, empty) => `<section><h3>${title} <small>${count}/${max}</small></h3>
    ${row(`${price(money)} coins`, moneyRow[0], moneyRow[1], pic('icon:' + moneyRow[2]))}${growRow}${list.join('') || `<p class="sub">${empty}</p>`}</section>`;
  show(`<h2>Counting House</h2>${servicePitch('banker')}<div class="shopStock">
    ${side('Your bag', p.bag.length, bagMax(p), p.coins, ['Put coins in the vault', coins(p.coins, 1), 'scrap'], grow('Bigger bag', bagMax(p), BAG_UP.step, BAG_UP.cost[p.bagUp], 'growBag', 'gear:armor'),
      p.bag.map((it, i) => gearRow(it, btn('Store', `act(storeGear,${i})`, bagRoom))), 'No spare gear to store.')}
    ${side('Shared vault', v.gear.length, vaultMax(v), v.coins, ['Safe from a knockout', coins(v.coins, -1), 'crystal'], grow('Bigger vault', vaultMax(v), VAULT.step, VAULT.cost[v.up], 'growVault', 'gear:charm'),
      v.gear.map((it, i) => gearRow(it, btn('Take', `act(takeGear,${i})`, vaultRoom))), 'Gear you store here waits for all of your heroes.')}</div>`, 'bank', 'Leave');
}

const prizeName = ([k, n] = []) => !k ? 'Nothing' : ITEMS[k] ? `${ITEMS[k].name} ×${n}` : `${amount(n)} ${n === 1 ? k.replace(/s$/, '') : k}`;
const prizePic = k => k === 'coins' ? 'coin:0' : k === 'crystals' ? 'icon:crystal' : k === 'horns' ? 'icon:horn' : k === 'scrap' ? 'icon:scrap' : 'item:' + k;
const SPIN = { tier: 0, turn: 0, run: null, won: undefined }; // turn: the wheel's angle. run: { from, to, t0, at } while it turns. won: the last prize, null for none
function wheel(tier) {
  const p = G.p;
  if (SPIN.run) return;
  if (Number.isInteger(tier) && tier !== SPIN.tier) { SPIN.tier = tier; SPIN.won = undefined; }
  else if (G.ui !== 'wheel') SPIN.won = undefined;
  const w = WHEEL[SPIN.tier], counts = new Map();
  for (const q of w.prizes) { const k = JSON.stringify(q); counts.set(k, [q, (counts.get(k)?.[1] || 0) + 1]); }
  const worth = ([q]) => !q ? -1 : q[0] === 'coins' ? q[1] : q === w.prizes[0] ? 1e9 : 1e6; // the top prize, the materials, the coins, nothing
  const odds = [...counts.values()].sort((a, b) => worth(b) - worth(a)).map(([q, n]) => `<span class="${q ? '' : 'none'}">${q ? `<canvas data-pic="${prizePic(q[0])}"></canvas>` : '<i></i>'}<b>${prizeName(q || [])}</b><em>${n} in ${w.prizes.length}</em></span>`).join('');
  const result = SPIN.won === undefined ? 'Every wedge is the same size.' : SPIN.won ? `You won ${prizeName(SPIN.won)}!` : 'Nothing this time.';
  show(`<h2>The Lucky Bell</h2><div class="luck"><canvas id="wheel" width="640" height="664" role="img" aria-label="Prize wheel with ${w.prizes.length} equal wedges"></canvas><section>
    ${servicePitch('dealer')}
    <div class="btns bagTabs">${WHEEL.map((q, i) => btn(`${q.name} ${amount(q.stake)}`, `wheel(${i})`, true, i === SPIN.tier ? 'active' : '')).join('')}</div>
    <div class="odds">${odds}</div>
    <p class="won${SPIN.won ? ' gold' : ''}" role="status">${result}</p>
    <div class="spinBar"><span class="wallet" id="purse">${price(p.coins)}</span>${btn(`Spin for ${price(w.stake)}`, 'startSpin()', p.coins >= w.stake, 'go')}</div>
    </section></div>`, 'wheel', 'Leave');
  const cv = document.getElementById('wheel'); requestAnimationFrame(now => turnWheel(now, cv));
}
function startSpin() {
  if (SPIN.run) return;
  const before = G.p.coins, w = WHEEL[SPIN.tier], at = spinWheel(SPIN.tier); // the prize is already safe in the save; the rest is show
  if (at < 0) return;
  const tau = Math.PI * 2, wedge = tau / w.prizes.length, to = -at * wedge + (hash(G.t + at) - .5) * wedge * .7;
  SPIN.won = w.prizes[at];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { SPIN.turn = to; return endSpin(); }
  SPIN.run = { from: SPIN.turn, to: to + tau * (Math.ceil((SPIN.turn - to) / tau) + 6), t0: performance.now() };
  for (const b of document.querySelectorAll('#ui section button')) b.disabled = true;
  document.getElementById('purse').innerHTML = price(before - w.stake); paint(document.getElementById('purse'));
  document.querySelector('#ui .won').textContent = 'Round it goes...';
  sfx('buy');
}
function endSpin() {
  SPIN.run = null;
  say(SPIN.won ? `The Lucky Bell pays ${prizeName(SPIN.won)}.` : 'The Lucky Bell pays nothing.', SPIN.won ? '#ffd23f' : '#c1cae7');
  sfx(!SPIN.won ? 'pick' : SPIN.won === WHEEL[SPIN.tier].prizes[0] ? 'bellGold' : 'quest');
  if (G.ui === 'wheel') wheel();
}
function turnWheel(now, cv) { // one frame; each drawing of the menu has its own canvas and its own loop
  const r = SPIN.run;
  if (!cv.isConnected || G.ui !== 'wheel') return r && endSpin(); // left early: the prize was paid at the start
  if (r) {
    const k = clamp((now - r.t0) / 4200, 0, 1), was = SPIN.turn, wedge = Math.PI * 2 / WHEEL[SPIN.tier].prizes.length;
    SPIN.turn = r.from + (r.to - r.from) * (1 - (1 - k) ** 3.4);
    if (Math.floor(SPIN.turn / wedge + .5) !== Math.floor(was / wedge + .5)) { if (now - (SPIN.tick || 0) > 45) sfx('tick'); SPIN.tick = now; }
    if (k === 1) return endSpin();
  }
  const main = ctx; ctx = cv.getContext('2d');
  try { drawWheel(WHEEL[SPIN.tier], SPIN.turn, now, SPIN.won !== undefined && !r); } finally { ctx = main; }
  if (r || !matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(next => turnWheel(next, cv));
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
const SCREENS = { bag, forge, salvage: () => forge('gear',forgePick), codex, familiars, skills, paths, skillTree, talents, attributes: attributeMenu, armory, market, world, places, hunts, shop, talk, bank, wheel };
function act(fn, ...args) { fn(...args); if (SCREENS[G.ui]) SCREENS[G.ui](); } // run a game action, then redraw the open menu

// ---------- boot ----------
function boot() {
  painter = startPainter();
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
    if (e.code === 'Escape') { if (G.ui === 'salvage') forge('gear',forgePick); else closeUI(); }
    if (e.code === 'KeyI') { if (['armory', 'market', 'album', 'forge', 'salvage', 'codex', 'familiars'].includes(G.ui)) bag(); else toggle('bag', bag); }
    if (e.code === 'KeyJ') { if (G.ui === 'world' || G.ui === 'reward') journal(); else toggle('journal', journal); }
    if (e.code === 'KeyK') { if (['paths', 'talents', 'armory', 'skillTree', 'attributes'].includes(G.ui)) skills(); else toggle('skills', skills); }
    if (e.code === 'KeyM') { if (['hunts', 'places', 'journal'].includes(G.ui)) world(); else toggle('world', world); }
    if (e.code === 'KeyS' && !e.repeat) { const st = ((G.muted ? 2 : G.noMusic ? 1 : 0) + 1) % 3; G.noMusic = st === 1; G.muted = st === 2; say(['Sound on', 'Music off', 'Sound off'][st]); }
  });
  addEventListener('pointerdown', audioOn);
  addEventListener('keyup', e => { keys[e.code] = false; });
  addEventListener('blur', clearInput);
  setInterval(() => { if (!G.paused) save(); }, 10000);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let last = performance.now(), lastDraw = -Infinity, lastLive = 0, prevMap, prevGear, prevArmor, prevAdv, prevLook;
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
    if (G.ui === 'market' && !still.matches && now - lastLive > 70) { paint(document.getElementById('ui'), 'canvas[data-live]'); lastLive = now; }
    if (!G.paused || lastDraw === -Infinity || (!G.p && now - lastDraw >= 1000 / 24)) {
      draw(); lastDraw = now;
    }
    music();
  });
  // A page from the account server waits for the answer, so a signed-in player never starts a guest's hero by mistake.
  if (location.protocol === 'file:') title(); else accountInit().finally(title);
}
if (typeof document !== 'undefined') boot();
