'use strict';
// Skills and talents share a point budget. Read each branch from top to bottom when loading a save.
const TALENTS = [
  { name: 'Momentum', color: '#217464', nodes: [
    ['stride', 'Quickstep', 'fleet', '+2% move speed'],
    ['running', 'On the move', 'step', '+6% damage while running'],
    ['air', 'High ground', 'rain', '+9% damage in the air'],
  ] },
  { name: 'Precision', color: '#a3483f', nodes: [
    ['crit', 'Keen eye', 'eagle', '+2% critical chance'],
    ['power', 'Deadly aim', 'focus', '+10% critical damage'],
    ['break', 'Shatter', 'slam', '+10% vs exposed bosses'],
  ] },
  { name: 'Recovery', color: '#6156a2', nodes: [
    ['mana', 'Flow', 'well', '+1 MP per kill'],
    ['heart', 'Second wind', 'vigor', '+1% HP per kill'],
    ['rhythm', 'Encore', 'spark', 'Kills cut V cooldown by 0.2s'],
  ] },
];
const TALENT_MAX = 4, TALENT_GATE = 2;
const talentReady = (p, branch, i) => !i || p.talents[branch.nodes[i-1][0]] >= TALENT_GATE;
function invest(id) {
  const p = G.p;
  for (const branch of TALENTS) {
    const i = branch.nodes.findIndex(node => node[0] === id);
    if (i < 0) continue;
    if (!p.sp || !talentReady(p, branch, i) || p.talents[id] >= TALENT_MAX) return false;
    p.sp--; p.talents[id]++; calcStats(p); sfx('buy'); save(); return true;
  }
  return false;
}
function refundBuild() {
  const p = G.p;
  if (!G.map.hub) return false;
  for (const sk of CLASSES[p.cls].skills) p.skills[sk.id] = freeRank(p, sk);
  for (const id in p.talents) p.talents[id] = 0;
  for (const key in p.forks) p.forks[key] = [];
  p.sp = p.lvl - 1; calcStats(p); sfx('pick'); save(); return true;
}

// The equipped tier and rarity stay with the hero. The weapon form changes the basic attack only.
const FORMS = {
  knight: ['Sword', 'Wind Saber', 'Sun Cleaver'],
  lord: ['Lance', 'Wind Pike', 'Crown Lance'],
  ranger: ['Bow', 'Shortbow', 'Greatbow'],
  assassin: ['Fists', 'Dusk Talons', 'Titan Fists'],
  mage: ['Staff', 'Glimmer Wand', 'Astral Rod'],
  warlock: ['Tome', 'Hex Scroll', 'Doom Codex'],
};
const formsFor = p => FORMS[p.path] || FORMS[p.cls];
const closeRange = p => p.cls === 'knight' || p.path === 'assassin';
function setForm(i) {
  const p = G.p;
  if (!G.map.hub || !Number.isInteger(i) || !formsFor(p)[i] || p.form === i) return false;
  p.form = i; sfx('pick'); save(); return true;
}
// Elemental Aspects infuse skills and 3rd-chain finishers for any class; switch freely in town.
const ELEMENTS = {
  poison: { name: 'Poison', color: '#7ef248', note: 'Skills & finishers stack Venom (3x DoT, toxic burst on death).' },
  earth: { name: 'Earth', color: '#d99246', note: '+35% vs armor/wards; heavy & crit hits trigger Stone Tremor.' },
  holy: { name: 'Holy', color: '#ffe87a', note: 'Skills & finishers apply Solar Brand (+22% next hit & heal 2% HP).' },
};
function setElement(id) {
  const p = G.p;
  if (!G.map.hub || (id !== null && !Object.hasOwn(ELEMENTS, id)) || p.elem === id) return false;
  p.elem = id; sfx('pick'); save(); return true;
}
const FORM_STATS = [
  { label: 'Balanced', delay: 1, damage: 1, reach: 1, life: 0.62, icon: 'focus' },
  { label: 'Swift', delay: 0.6, damage: 0.7, reach: 0.8, life: 0.4, icon: 'fleet' },
  { label: 'Heavy', delay: 1.5, damage: 1.45, reach: 1.3, life: 0.9, icon: 'slam' },
];
const formCooldown = (p, form) => (p.path === 'assassin' ? 0.32 : CLASSES[p.cls].cd) * form.delay / (p.aspd || 1);
function basicAttack(p, finish = false) {
  const fists = p.path === 'assassin', reach = p.path === 'lord' ? 126 : fists ? 80 : 78;
  const fast = p.form === 1, heavy = p.form === 2;
  const form = FORM_STATS[p.form];
  p.atkT = formCooldown(p, form);
  const mult = (fists ? 0.78 : 1) * form.damage * (finish ? FINISH.mult : 1);
  if (closeRange(p)) {
    melee(p, reach * form.reach * (finish ? FINISH.reach : 1), (fast ? 1 : heavy ? 5 : 2) + (finish ? 2 : 0), mult);
    if (fists || p.path === 'lord') {
      fx(fists ? 'talons' : 'thrust', p.x, p.y - 28, Math.min(p.atkT, 0.22),
        { face: p.face, reach: reach * form.reach, reverse: p.motion === 'follow' });
    } else fx('slash', p.x + p.face * 40, p.y - 34, 0.2, { face: p.face, big: heavy || finish, reverse: p.motion === 'follow' });
    sfx(finish ? 'slam' : 'swing');
  } else {
    shoot(p, p.cls === 'ranger' ? 'arrow' : 'bolt', 1, mult, (heavy ? 5 : 1) + (finish ? 2 : 0));
    const shot = G.shots.at(-1);
    shot.life = form.life;
    if (finish) { shot.finisher = true; shot.style = p.path || p.cls; }
    fx(p.cls === 'ranger' ? 'loose' : 'sigil', p.x + p.face * 32, p.y - 28, 0.24,
      { face: p.face, reverse: p.motion === 'follow' });
    sfx(finish ? 'skill' : 'shoot');
  }
  if (finish) {
    fx('thirdBurst', p.x + p.face * (closeRange(p) ? 48 : 34), p.y - 30, 0.36,
      { face: p.face, style: p.path || p.cls, reach: reach * form.reach * FINISH.reach });
    if (p === G.p) G.shake = Math.max(G.shake, 0.12);
  }
}
const mastery = p => p.path && p.lvl >= MAX_LVL ? PATHS[p.path].mastery : null;
const traitLevel = p => p.legacy ? 15 : TRAIT_LVL;

// The Night Market sells looks piece by piece, for good, per hero. The hero wears one head, one pair of wings, one tail and one set of colors,
// from any outfits. They never replace an equipped item. Only the RELICS wings do more than look good.
// set: the market tab. color: the card and the light. spark: where the light glints, on both sides, or on the tail when x is negative.
// coins, crystals and horns are the base price of the outfit: PARTS says what share each piece costs.
const MARKET = [
  { id: 'tide', set: 'Classics', name: 'Tideglass', look: 6, lvl: 30, coins: 8500, crystals: 3, horns: 0, color: '#4bfce7', spark: [33, -39], parts: ['head', 'wings', 'suit'] },
  { id: 'ember', set: 'Classics', name: 'Emberfox', look: 7, lvl: 40, coins: 16000, crystals: 0, horns: 4, color: '#ff7520', spark: [-29, -27], parts: ['head', 'tail', 'suit'] },
  { id: 'eclipse', set: 'Classics', name: 'Eclipse', look: 8, lvl: 50, coins: 28000, crystals: 5, horns: 5, color: '#cd69ff', spark: [37, -44], parts: ['head', 'wings', 'suit'] },
  { id: 'petal', set: 'Grove', name: 'Petalcrown', look: 20, lvl: 20, coins: 5000, crystals: 2, horns: 0, color: '#ff7ab4', spark: [31, -32], parts: ['head', 'wings', 'suit'] },
  { id: 'stag', set: 'Grove', name: 'Autumn Stag', look: 21, lvl: 26, coins: 7500, crystals: 3, horns: 0, color: '#ff9a3c', spark: [30, -34], parts: ['head', 'wings', 'suit'] },
  { id: 'toadstool', set: 'Grove', name: 'Toadstool', look: 22, lvl: 32, coins: 10000, crystals: 4, horns: 0, color: '#ff6a55', spark: [-30, -26], parts: ['head', 'wings', 'suit'] },
  { id: 'luna', set: 'Moonlit', name: 'Lunar Moth', look: 23, lvl: 30, coins: 9500, crystals: 4, horns: 0, color: '#8ff0b8', spark: [34, -41], parts: ['head', 'wings', 'suit'] },
  { id: 'cat', set: 'Moonlit', name: 'Midnight Cat', look: 24, lvl: 36, coins: 13000, crystals: 5, horns: 0, color: '#7dffb0', spark: [-27, -35], parts: ['head', 'tail', 'suit'] },
  { id: 'stargazer', set: 'Moonlit', name: 'Stargazer', look: 25, lvl: 44, coins: 19000, crystals: 6, horns: 0, color: '#ffd35c', spark: [26, -43], parts: ['head', 'wings', 'suit'] },
  { id: 'stormram', set: 'Storm', name: 'Stormram', look: 26, lvl: 40, coins: 15000, crystals: 0, horns: 4, color: '#8fb4ff', spark: [33, -30], parts: ['head', 'wings', 'suit'] },
  { id: 'clockwork', set: 'Storm', name: 'Clockwork', look: 28, lvl: 42, coins: 18000, crystals: 0, horns: 5, color: '#ffb75a', spark: [33, -38], parts: ['head', 'wings', 'suit'] },
  { id: 'drake', set: 'Storm', name: 'Drakeheart', look: 27, lvl: 50, coins: 28000, crystals: 0, horns: 7, color: '#ff5a50', spark: [37, -34], parts: ['head', 'wings', 'tail', 'suit'] },
  { id: 'bunny', set: 'Frost', name: 'Snowbunny', look: 31, lvl: 44, coins: 16000, crystals: 0, horns: 4, color: '#ff9dbe', spark: [30, -34], parts: ['head', 'wings', 'tail', 'suit'] },
  { id: 'wolf', set: 'Frost', name: 'Snow Wolf', look: 29, lvl: 48, coins: 22000, crystals: 0, horns: 5, color: '#a9d4ff', spark: [-31, -32], parts: ['head', 'tail', 'suit'] },
  { id: 'winter', set: 'Frost', name: 'Winter Crown', look: 30, lvl: 55, coins: 32000, crystals: 0, horns: 7, color: '#6fdcff', spark: [35, -32], parts: ['head', 'wings', 'suit'] },
  { id: 'venom', set: 'Gloom', name: 'Venomfang', look: 38, lvl: 34, coins: 12000, crystals: 4, horns: 0, color: '#9be83a', spark: [34, -33], parts: ['head', 'wings', 'tail', 'suit'] },
  { id: 'bone', set: 'Gloom', name: 'Bonewalker', look: 39, lvl: 42, coins: 18000, crystals: 0, horns: 5, color: '#8fe9dc', spark: [16, -42], parts: ['head', 'wings', 'tail', 'suit'] },
  { id: 'raven', set: 'Gloom', name: 'Ravenlord', look: 33, lvl: 45, coins: 20000, crystals: 3, horns: 3, color: '#a98bff', spark: [36, -28], parts: ['head', 'wings', 'suit'] },
  { id: 'seraph', set: 'Sky', name: 'Seraph', look: 32, lvl: 55, coins: 34000, crystals: 5, horns: 5, color: '#ffe18a', spark: [34, -41], parts: ['head', 'wings', 'suit'] },
  { id: 'fallen', set: 'Sky', name: 'Fallen Angel', look: 40, lvl: 55, coins: 36000, crystals: 0, horns: 8, color: '#ff4d5e', spark: [19, -38], parts: ['head', 'wings', 'suit'] },
  { id: 'rainbow', set: 'Sky', name: 'Rainbow', look: 41, lvl: 50, coins: 30000, crystals: 8, horns: 0, color: '#c79bff', spark: [31, -34], parts: ['head', 'wings', 'tail', 'suit'] },
  { id: 'thunder', set: 'Living', name: 'Thunderborn', look: 42, lvl: 58, coins: 42000, crystals: 10, horns: 0, color: '#7fb8ff', spark: [30, -40], parts: ['head', 'wings', 'suit'] },
  { id: 'triton', set: 'Living', name: 'Triton', look: 43, lvl: 58, coins: 42000, crystals: 0, horns: 10, color: '#4fd8de', spark: [30, -40], parts: ['head', 'wings', 'suit'] },
  { id: 'phoenix', set: 'Living', name: 'Phoenix', look: 34, lvl: 60, coins: 45000, crystals: 6, horns: 6, color: '#ff8a33', spark: [34, -40], parts: ['head', 'wings', 'tail', 'suit'] },
  { id: 'honeybee', set: 'Festival', name: 'Honeybee', look: 35, lvl: 20, coins: 4000, crystals: 2, horns: 0, color: '#ffd04a', spark: [30, -31], parts: ['head', 'wings', 'tail', 'suit'] },
  { id: 'lantern', set: 'Festival', name: 'Lantern Fair', look: 36, lvl: 35, coins: 12000, crystals: 4, horns: 0, color: '#ff7a4d', spark: [31, -28], parts: ['head', 'wings', 'suit'] },
  { id: 'koi', set: 'Festival', name: 'Koi Dancer', look: 37, lvl: 50, coins: 26000, crystals: 4, horns: 4, color: '#ff9560', spark: [33, -42], parts: ['head', 'wings', 'suit'] },
];
const PARTS = { head: { name: 'Head', coins: 0.4, tokens: 0.5 }, wings: { name: 'Wings', coins: 1.5, tokens: 1.5 }, tail: { name: 'Tail', coins: 0.3, tokens: 0.4 }, suit: { name: 'Colors', coins: 0.2, tokens: 0 } };
// End-game wings. need: dungeons whose Deep run the hero has cleared, with `rank` when it is set. The powers: glide: the fastest fall while ↑ is held.
// crit, mp, speed, might (attack and health) and wrath (attack, for less health), haste: percent. tide: percent of health each second. live: animated wings (heroes.js: LIVING). dash: longer, jump: higher, as a share. ward: percent less damage taken.
const RELICS = {
  raven:   { lvl: 50, coins: 60000, crystals: 8, horns: 8, need: ['vein'], glide: 130, note: 'Hold ↑ in the air to glide.' },
  eclipse: { lvl: 50, coins: 65000, crystals: 9, horns: 9, need: ['foundry'], crit: 5, mp: 10, note: '+5% critical and +10% max MP.' },
  drake:   { lvl: 52, coins: 75000, crystals: 0, horns: 14, need: ['roost'], dash: 0.3, note: 'Your dash goes 30% farther.' },
  winter:  { lvl: 55, coins: 75000, crystals: 0, horns: 14, need: ['light'], ward: 8, note: 'Take 8% less damage.' },
  seraph:  { lvl: 55, coins: 90000, crystals: 11, horns: 11, need: ['roost'], rank: 'S', jump: 0.25, note: 'Your jump goes 25% higher.' },
  rainbow: { lvl: 55, coins: 90000, crystals: 20, horns: 0, need: ['foundry'], rank: 'S', speed: 8, note: 'You move 8% faster.' },
  fallen:  { lvl: 58, coins: 100000, crystals: 0, horns: 20, need: ['light'], rank: 'S', wrath: 10, note: '+10% attack, but -8% max HP.' },
  phoenix: { lvl: 60, coins: 120000, crystals: 14, horns: 14, need: ['vein', 'foundry', 'roost', 'light'], live: true, might: 6, note: '+6% attack and +6% max HP.' },
  thunder: { lvl: 60, coins: 150000, crystals: 30, horns: 0, need: ['foundry', 'roost'], rank: 'S', live: true, haste: 8, note: '+8% attack speed.' },
  triton:  { lvl: 60, coins: 150000, crystals: 0, horns: 30, need: ['vein', 'light'], rank: 'S', live: true, tide: 0.6, note: 'Restores 0.6% max HP each second.' },
};
const wingPower = (p, key) => RELICS[p.look?.wings]?.[key] || 0;
const relicReady = (p, it) => !it.need || it.need.every(id => { const r = p.runs[deepKey(id)]; return r && (!it.rank || r.rank === it.rank); });
function piecePrice(it, part) {
  if (part === 'wings' && RELICS[it.id]) return RELICS[it.id];
  const { coins, tokens } = PARTS[part];
  return { lvl: it.lvl, coins: Math.round(it.coins * coins / 100) * 100, crystals: Math.ceil(it.crystals * tokens), horns: Math.ceil(it.horns * tokens) };
}
const marketPiece = (id, part) => MARKET.find(it => it.id === id && it.parts.includes(part));
const ownsPiece = (p, id, part) => p.wardrobe.includes(id + ':' + part);
// The look heroes.js paints: the armor look alone, or "armor.head.wings.tail" when the hero wears market pieces.
function visibleArmor(p) {
  const look = part => marketPiece(p.look?.[part], part)?.look || 0;
  const armor = p.compArmor ?? (look('suit') || gearMeta(p.eq.armor)?.look || p.eq.armor?.t || 0);
  const worn = [look('head'), look('wings'), look('tail')];
  return worn.some(Boolean) ? [armor, ...worn].join('.') : armor;
}
const itemLevel = it => it.stars ? STAR_LVL[it.stars - 1] : it.ilvl || TIER_LVL[it.t];
function canBuyPiece(p, id, part) {
  const it = marketPiece(id, part); if (!it || G.mapId !== 'bell' || ownsPiece(p, id, part)) return false;
  const c = piecePrice(it, part);
  return p.lvl >= c.lvl && relicReady(p, c) && p.coins >= c.coins && p.crystals >= c.crystals && p.horns >= c.horns;
}
function buyPiece(id, part) {
  const p = G.p; if (!canBuyPiece(p, id, part)) return false;
  const c = piecePrice(marketPiece(id, part), part);
  p.coins -= c.coins; p.crystals -= c.crystals; p.horns -= c.horns;
  p.wardrobe.push(id + ':' + part);
  return wearPiece(part, id);
}
function wearPiece(part, id = null) { // null takes the piece off
  const p = G.p;
  if (!Object.hasOwn(PARTS, part) || (id !== null && !ownsPiece(p, id, part))) return false;
  p.look = { ...p.look, [part]: id }; calcStats(p); save(); sfx('pick'); return true;
}
function wearNothing() { G.p.look = {}; calcStats(G.p); save(); sfx('pick'); return true; }
// A save from before the pieces names whole outfits: the hero keeps every piece of them, wings included.
function loadWardrobe(p, s) {
  const list = Array.isArray(s.wardrobe) ? s.wardrobe : [], old = typeof s.look === 'string' ? s.look : null;
  for (const it of MARKET) for (const part of it.parts) {
    const whole = list.includes(it.id) && p.lvl >= it.lvl;
    if (whole || (list.includes(it.id + ':' + part) && p.lvl >= piecePrice(it, part).lvl)) p.wardrobe.push(it.id + ':' + part);
    if (whole && old === it.id) p.look[part] = it.id;
  }
  if (!old) for (const part in PARTS) if (ownsPiece(p, s.look?.[part], part)) p.look[part] = s.look[part];
}

// One independent attribute point for each level gained, including levels earned in older saves.
const ATTRS = {
  might: ['Might', 'cleave', '+1 attack before bonuses'],
  vitality: ['Vitality', 'vigor', '+8 HP before bonuses'],
  agility: ['Agility', 'fleet', '+0.5% speed and +2.5% attack speed'],
  insight: ['Insight', 'well', '+5 MP and +1% skill damage'],
  luck: ['Luck', 'eagle', '+1% critical chance'],
};
const ATTR_MAX = 25;
const pointsLeft = p => p.lvl - 1 - Object.values(p.attrs).reduce((a,b) => a+b,0);
function train(id, n) {
  const p = G.p;
  if (!Object.hasOwn(ATTRS,id) || ![1,5].includes(n) || pointsLeft(p) < n || p.attrs[id] + n > ATTR_MAX) return false;
  p.attrs[id] += n; calcStats(p); save(); sfx('buy'); return true;
}
function refundAttrs() {
  const p = G.p;
  if (!G.map.hub) return false;
  for (const id in ATTRS) p.attrs[id] = 0;
  calcStats(p); save(); sfx('pick'); return true;
}

// Each two-way fork uses one SP. Choices follow the hotkey through path changes.
const FORKS = {
  C: [
    [['swift','Rapid','-20% cooldown'], ['force','Force','+20% damage']],
    [['arc','Arc','Strike a nearby foe again'], ['flow','Frugal','Half MP cost']],
  ],
  V: [
    [['swift','Rapid','-20% cooldown'], ['flow','Frugal','Half MP cost']],
    [['link','Link','Refresh C on cast'], ['ward','Ward','Guard for 0.45s']],
  ],
  B: [
    [['force','Force','+20% damage'], ['swift','Rapid','-20% cooldown']],
    [['link','Link','Refresh C and V'], ['storm','Storm','Blast around you after 0.5s']],
  ],
  D: [
    [['swift','Rapid','-20% cooldown'], ['force','Force','+20% damage']],
    [['reset','Footwork','Return the air dash on cast'], ['storm','Storm','Blast around you after 0.5s']],
  ],
};
const FORK_RANKS = [3,6];
function chooseFork(key, tier, id) {
  const p = G.p, sk = CLASSES[p.cls].skills.find(s => s.key === key);
  if (!sk?.key || ![0,1].includes(tier) || p.skills[sk.id] < FORK_RANKS[tier] ||
      !FORKS[key][tier].some(([k]) => k === id)) return false;
  const list = p.forks[key];
  if (list.length < tier || list[tier] === id || (list[tier] ? !G.map.hub : !p.sp)) return false;
  if (!list[tier]) p.sp--;
  list[tier] = id; save(); sfx('buy'); return true;
}
const skillCost = (p, sk) => bloomOn(p, 'spring') ? 0 : p.forks[sk.key].includes('flow') ? sk.mp / 2 : sk.mp;
const skillCooldown = (p, sk) => sk.cd * (p.forks[sk.key].includes('swift') ? 0.8 : 1) * Math.max(0.7, 1 - 0.1 * hasGearPassive(p, 'skillHaste'));
const skillPower = (p, sk, rank) => skillMult(sk, rank) * (1 + (p.attrs.insight + gearAffixSum(p, 'skillPct') + setBonus(p, 'skillPct') + partyBonus(p, 'skillPct') + 12 * hasGearPassive(p, 'swiftCast')) / 100) * (p.forks[sk.key].includes('force') ? 1.2 : 1) * (p.cards.hat === 'chime' ? 1.1 : 1);
function triggerFork(p, key, mult) {
  const effect = p.forks[key][1];
  if (!effect) return;
  if (effect === 'link') {
    for (const sk of CLASSES[p.cls].skills) if (sk.key === 'C' || (key === 'B' && sk.key === 'V')) p.cdT[sk.id] = 0;
  }
  if (effect === 'reset') { if (p.airDash || !p.ground) p.dashFlash = 0.5; p.airDash = false; }
  if (effect === 'ward') raiseGuard(p, 0.45, 1, mult * 0.4);
  if (effect === 'arc') later(0.23, () => {
    const m = targets(p.x,p.y-25,320)[0];
    if (!m) return;
    fx('spark',0,0,0.25,{pts:[[p.x,p.y-40],[m.x,m.y-m.d.h/2]]});
    hitMon(m, mult * 0.7, 'spark');
  });
  if (effect === 'storm') later(0.5, () => wave(p.x,p.y-28,215,mult*0.65,'#87ddff'));
}

// Each card is a permanent unlock. Its socket follows the equipped slot when a better item drops.
const CARDS = {
  thorn:  ['weapon','+8% to all damage'],
  fox:    ['weapon','+20% vs foes above 80% HP'],
  ram:    ['weapon','+25% vs exposed bosses'],
  beetle: ['armor','+6 defense'],
  crag:   ['armor','+12% max HP'],
  golem:  ['armor','Take 20% less boss damage'],
  puff:   ['hat','Heal 2% HP per kill'],
  moth:   ['hat','+20% max MP'],
  owl:    ['hat','+15% damage in the air'],
  spore:  ['charm','Recover 4 MP per kill'],
  wisp:   ['charm','+8% move speed'],
  boar:   ['charm','+8% critical chance'],
  shade:  ['charm','+25% monster coins'],
  // Beyond Bellhaven. A palette cousin counts toward the card of the monster it is painted from.
  rime:    ['weapon','+25% back attack damage'],
  knothop: ['armor','Hits do not knock you back'],
  pip:     ['hat','Tonics restore 60%'],
  chime:   ['hat','+10% skill damage'],
  floe:    ['charm','Back attack: +25% critical'],
};
const cardGoal = id => MON[id].boss ? 2 : 8;
function recordCard(p,id) {
  if (!Object.hasOwn(CARDS,id)) return; // the rite bosses yield; they leave no card
  const n = p.defeats[id] || 0;
  if (n >= cardGoal(id)) return;
  p.defeats[id] = n + 1;
  if (p.defeats[id] === cardGoal(id)) {
    say(MON[id].name + ' card unlocked! Press I to socket it.', '#b9f1fb'); sfx('quest');
  }
}
function socketCard(id) {
  const p = G.p;
  if (!Object.hasOwn(CARDS,id) || p.defeats[id] !== cardGoal(id)) return false;
  const slot = CARDS[id][0];
  if (!p.eq[slot]) return false;
  if (p.cards[slot] === id) delete p.cards[slot]; else p.cards[slot] = id;
  calcStats(p); save(); sfx('pick'); return true;
}
// Familiars reuse existing creature sprites, follow the hero and widen loot pickup.
const FAMILIARS = [
  { id: 'cinder', art: 'fox',  name: 'Cinder',       note: 'Ember fox with a gold bell', how: 'Visit Bellhaven' },
  { id: 'puff',   art: 'puff', name: 'Mini Puff',    note: 'Bouncy meadow companion',    how: 'Earn Bumblepuff card' },
  { id: 'owl',    art: 'owl',  name: 'Pygmy Hoot',   note: 'Silent dusk flutterer',      how: 'Earn Hootling card' },
  { id: 'moth',   art: 'moth', name: 'Lantern Kin',  note: 'Warm glow in dark caves',    how: 'Earn Lantern Moth card' },
  { id: 'pip',    art: 'pip',  name: 'Nectar Pip',   note: 'Cheery grove sprite',        how: 'Earn Pip card' },
  { id: 'rime',   art: 'rime', name: 'Rime Pup',     note: 'Frosty winter tracker',      how: 'Earn Rimewolf card' },
];
function familiarUnlocked(p, id) {
  if (id === 'cinder') return !!p.bellVisited;
  return Object.hasOwn(CARDS, id) && (p.defeats[id] || 0) >= cardGoal(id);
}
function setFamiliar(id) {
  const p = G.p;
  if (id !== null && (!FAMILIARS.some(f => f.id === id) || !familiarUnlocked(p, id))) return false;
  p.fam = id;
  G.fam = id ? { x: p.x - p.face * 42, y: p.y, face: p.face, ph: 0 } : null;
  sfx('pick'); save();
  return true;
}
function restoreBuild(p, s, int) {
  for (const id in ATTRS) p.attrs[id] = int(s.attrs?.[id], 0, Math.min(ATTR_MAX, pointsLeft(p)));
  for (const [id,[slot]] of Object.entries(CARDS)) {
    const n = int(s.defeats?.[id],0,cardGoal(id));
    if (n) p.defeats[id] = n;
    if (n === cardGoal(id) && p.eq[slot] && s.cards?.[slot] === id) p.cards[slot] = id;
  }
}
