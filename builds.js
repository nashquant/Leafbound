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

// Night Market outfits are permanent wardrobe unlocks per hero. They never replace an equipped item or change a stat.
// set: the market tab. color: the card and the light. spark: where the light glints, on both sides, or on the tail when x is negative.
const MARKET = [
  { id: 'tide', set: 'Classics', name: 'Tideglass', look: 6, lvl: 30, coins: 8500, crystals: 3, horns: 0, color: '#4bfce7', spark: [33, -39], note: 'Seafoam wings and a pearl crest' },
  { id: 'ember', set: 'Classics', name: 'Emberfox', look: 7, lvl: 40, coins: 16000, crystals: 0, horns: 4, color: '#ff7520', spark: [-29, -27], note: 'Fox ears and three fiery tails' },
  { id: 'eclipse', set: 'Classics', name: 'Eclipse', look: 8, lvl: 50, coins: 28000, crystals: 5, horns: 5, color: '#cd69ff', spark: [37, -44], note: 'A crescent moon and starry wings' },
  { id: 'petal', set: 'Grove', name: 'Petalcrown', look: 20, lvl: 20, coins: 5000, crystals: 2, horns: 0, color: '#ff7ab4', spark: [31, -32], note: 'A flower crown and petal wings' },
  { id: 'stag', set: 'Grove', name: 'Autumn Stag', look: 21, lvl: 26, coins: 7500, crystals: 3, horns: 0, color: '#ff9a3c', spark: [24, -58], note: 'Tall antlers and a mantle of fallen leaves' },
  { id: 'toadstool', set: 'Grove', name: 'Toadstool', look: 22, lvl: 32, coins: 10000, crystals: 4, horns: 0, color: '#ff6a55', spark: [-30, -26], note: 'A spotted cap with a garden on the back' },
  { id: 'luna', set: 'Moonlit', name: 'Lunar Moth', look: 23, lvl: 30, coins: 9500, crystals: 4, horns: 0, color: '#8ff0b8', spark: [34, -41], note: 'Feathered antennae and moth wings' },
  { id: 'cat', set: 'Moonlit', name: 'Midnight Cat', look: 24, lvl: 36, coins: 13000, crystals: 5, horns: 0, color: '#7dffb0', spark: [-27, -35], note: 'Cat ears, a bell and two ghost-lit tails' },
  { id: 'stargazer', set: 'Moonlit', name: 'Stargazer', look: 25, lvl: 44, coins: 19000, crystals: 6, horns: 0, color: '#ffd35c', spark: [26, -43], note: 'A star tiara and a brass astrolabe' },
  { id: 'stormram', set: 'Storm', name: 'Stormram', look: 26, lvl: 40, coins: 15000, crystals: 0, horns: 4, color: '#8fb4ff', spark: [33, -30], note: 'Curled horns and a thundercloud mantle' },
  { id: 'clockwork', set: 'Storm', name: 'Clockwork', look: 28, lvl: 42, coins: 18000, crystals: 0, horns: 5, color: '#ffb75a', spark: [33, -38], note: 'Brass goggles and geared wings' },
  { id: 'drake', set: 'Storm', name: 'Drakeheart', look: 27, lvl: 50, coins: 28000, crystals: 0, horns: 7, color: '#ff5a50', spark: [37, -34], note: 'Dragon horns, wings and a barbed tail' },
  { id: 'bunny', set: 'Frost', name: 'Snowbunny', look: 31, lvl: 44, coins: 16000, crystals: 0, horns: 4, color: '#ff9dbe', spark: [30, -34], note: 'One ear up, one down, and a giant bow' },
  { id: 'wolf', set: 'Frost', name: 'Snow Wolf', look: 29, lvl: 48, coins: 22000, crystals: 0, horns: 5, color: '#a9d4ff', spark: [-31, -32], note: 'Wolf ears and a great snowy tail' },
  { id: 'winter', set: 'Frost', name: 'Winter Crown', look: 30, lvl: 55, coins: 32000, crystals: 0, horns: 7, color: '#6fdcff', spark: [35, -32], note: 'A crown and wings of clear ice' },
  { id: 'raven', set: 'Sky', name: 'Ravenlord', look: 33, lvl: 45, coins: 20000, crystals: 3, horns: 3, color: '#a98bff', spark: [36, -28], note: 'A raven hood and black wings' },
  { id: 'seraph', set: 'Sky', name: 'Seraph', look: 32, lvl: 55, coins: 34000, crystals: 5, horns: 5, color: '#ffe18a', spark: [34, -41], note: 'A golden halo and white wings' },
  { id: 'phoenix', set: 'Sky', name: 'Phoenix', look: 34, lvl: 60, coins: 45000, crystals: 6, horns: 6, color: '#ff8a33', spark: [34, -40], note: 'A crest of fire and burning wings' },
  { id: 'honeybee', set: 'Festival', name: 'Honeybee', look: 35, lvl: 20, coins: 4000, crystals: 2, horns: 0, color: '#ffd04a', spark: [30, -31], note: 'Bobbing antennae and a striped tail' },
  { id: 'lantern', set: 'Festival', name: 'Lantern Fair', look: 36, lvl: 35, coins: 12000, crystals: 4, horns: 0, color: '#ff7a4d', spark: [31, -28], note: 'A paper fan and two glowing lanterns' },
  { id: 'koi', set: 'Festival', name: 'Koi Dancer', look: 37, lvl: 50, coins: 26000, crystals: 4, horns: 4, color: '#ff9560', spark: [33, -42], note: 'A lucky koi and flowing fins' },
];
const visibleArmor = p => p.compArmor ?? (MARKET.find(it => it.id === p.look)?.look || gearMeta(p.eq.armor)?.look || p.eq.armor?.t || 0);
const itemLevel = it => it.stars ? STAR_LVL[it.stars - 1] : it.ilvl || TIER_LVL[it.t];
function canBuyLook(p, it) {
  return G.mapId === 'bell' && p.lvl >= it.lvl && !p.wardrobe.includes(it.id) &&
    p.coins >= it.coins && p.crystals >= it.crystals && p.horns >= it.horns;
}
function buyLook(id) {
  const it = MARKET.find(o => o.id === id), p = G.p;
  if (!it || !canBuyLook(p, it)) return false;
  p.coins -= it.coins; p.crystals -= it.crystals; p.horns -= it.horns;
  p.wardrobe.push(id); p.look = id;
  save(); sfx('quest'); return true;
}
function wearLook(id) {
  const p = G.p;
  if (id !== null && !p.wardrobe.includes(id)) return false;
  p.look = id; save(); sfx('pick'); return true;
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
