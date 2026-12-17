'use strict';
// Leafbound content tables. Loaded first; game.js, draw.js and ui.js share this global scope.

const W = 960, H = 540, GROUND = 430, GRAV = 1800, MAX_LVL = 60, BAG_MAX = 24, SKILL_MAX = 8;
const SAVE_KEY = 'leafbound-save-v2', HEROES = 3; // hero slots; slot 0 keeps the key of the older single save
// Difficulty is chosen per hero and scales monsters when they spawn. atk scales a boss's hits, mob a field monster's.
// Armor is subtracted from a hit, so at mob 1 a geared hero lost 2 to 4% of health per hit and the field could not hurt.
const DIFF = [
  { name: 'Easy', note: 'Monsters are weaker and hit softer.', hp: 0.75, atk: 0.6, mob: 1, xp: 1 },
  { name: 'Normal', note: 'The intended balance.', hp: 1, atk: 1, mob: 2, xp: 1 },
  { name: 'Hard', note: 'Monsters are tougher and hit harder. +25% EXP.', hp: 1.5, atk: 1.5, mob: 3, xp: 1.25 },
];
const WEST_LVL = 15, TRAIT_LVL = 40;
// Shift is a movement skill. Lion Charge still owns p.dash and all contact damage.
const EVADE = { time: 0.16, distance: 112, cd: 1.25, window: 0.55, bonus: 0.5 };
const FINISHER_LVL = 15;
const CHARGE_TIME = 0.3; // duration of Dawn Guard's forward rush
const SWING = 0.26; // seconds an attack pose lasts
const ADV_LVL = 30; // Choose a path from Skills or Elder Mira. The first choice unlocks B.
const TONIC_CD = 6; // seconds before the same tonic can be drunk again: health is a resource, not a button
const ELITE = { chance: 0.06, name: 'Giant', size: 1.4, hp: 6, atk: 1.4, xp: 6, coin: 5 }; // rare big version of a normal monster, at most one per map

// Skills: `key` marks an active skill (damage = base + per * (level - 1)); `passive` is a bonus per level; `adv` needs the class advancement.
const CLASSES = {
  knight: { name: 'Knight', blurb: 'Tough melee fighter with wide sword swings.', hp: [60, 14], mp: [20, 3], atk: [9, 2.2], cd: 0.36,
    weapons: ['Training Sword', 'Iron Blade', 'Steel Claymore', 'Rune Greatsword', 'Dawnbreaker', 'Stormcleaver'],
    skills: [
      { id: 'cleave', name: 'Cleave', key: 'C', lvl: 1, mp: 6, cd: 1, base: 1.8, per: 0.12, desc: 'Wide slash that hits up to 6 enemies.' },
      { id: 'ironskin', name: 'Iron Skin', lvl: 4, passive: { hpPct: 6 }, desc: '+6% max HP per level.' },
      { id: 'slam', name: 'Slam', key: 'V', lvl: 8, mp: 14, cd: 4, base: 2.4, per: 0.18, desc: 'Shockwave on both sides that stuns enemies.' },
      { id: 'vigor', name: 'Battle Vigor', lvl: 12, passive: { leech: 1.5 }, desc: 'Each kill heals 1.5% max HP per level.' },
      { id: 'charge', name: 'Lion Charge', key: 'B', lvl: ADV_LVL, adv: true, mp: 16, cd: 5, base: 3.0, per: 0.2, desc: 'Dash through enemies. Nothing can hurt you on the way.' },
      { id: 'sunwheel', name: 'Sunwheel', key: 'D', lvl: FINISHER_LVL, mp: 12, cd: 4, base: 2.2, per: 0.17, desc: 'Spin a blade of light through foes on both sides.' },
    ] },
  ranger: { name: 'Ranger', blurb: 'Quick archer who hits from far away.', hp: [45, 10], mp: [30, 5], atk: [8, 2.0], cd: 0.42,
    weapons: ['Twig Bow', 'Hunter Bow', 'Longbow', 'Gale Bow', 'Skypiercer', 'Thunderstring'],
    skills: [
      { id: 'volley', name: 'Volley', key: 'C', lvl: 1, mp: 8, cd: 1, base: 1.1, per: 0.08, desc: 'Three piercing arrows.' },
      { id: 'eagle', name: 'Eagle Eye', lvl: 4, passive: { critPct: 3 }, desc: '+3% critical chance per level.' },
      { id: 'rain', name: 'Rain', key: 'V', lvl: 8, mp: 16, cd: 4, base: 2.0, per: 0.15, desc: 'Arrows fall on every enemy ahead of you.' },
      { id: 'fleet', name: 'Fleet Foot', lvl: 12, passive: { spdPct: 3 }, desc: '+3% movement speed per level.' },
      { id: 'comet', name: 'Comet Arrow', key: 'B', lvl: ADV_LVL, adv: true, mp: 20, cd: 5, base: 3.4, per: 0.22, desc: 'One huge arrow that pierces every enemy in its path.' },
      { id: 'crosswind', name: 'Crosswind', key: 'D', lvl: FINISHER_LVL, mp: 14, cd: 4, base: 1.95, per: 0.16, desc: 'Fire piercing wind blades in both directions.' },
    ] },
  mage: { name: 'Mage', blurb: 'Fragile caster with big area magic.', hp: [38, 8], mp: [50, 9], atk: [7, 2.4], cd: 0.5,
    weapons: ['Twig Wand', 'Oak Staff', 'Crystal Staff', 'Rune Staff', 'Starcaller', 'Tempest Rod'],
    skills: [
      { id: 'nova', name: 'Nova', key: 'C', lvl: 1, mp: 12, cd: 1, base: 2.2, per: 0.15, desc: 'Burst that hits everything around you.' },
      { id: 'focus', name: 'Focus', lvl: 4, passive: { dmgPct: 4 }, desc: '+4% damage per level.' },
      { id: 'spark', name: 'Spark', key: 'V', lvl: 8, mp: 20, cd: 4, base: 1.9, per: 0.14, desc: 'Lightning that jumps to the 5 nearest enemies.' },
      { id: 'well', name: 'Mana Well', lvl: 12, passive: { mpPct: 8 }, desc: '+8% max MP per level.' },
      { id: 'meteor', name: 'Meteor', key: 'B', lvl: ADV_LVL, adv: true, mp: 28, cd: 6, base: 4.0, per: 0.25, desc: 'A meteor falls ahead of you and explodes.' },
      { id: 'frostseal', name: 'Frost Seal', key: 'D', lvl: FINISHER_LVL, mp: 18, cd: 5, base: 2.1, per: 0.18, desc: 'Freeze a group near the closest foe. Bosses resist ice.' },
    ] },
};

// Gear: an item is { s: slot, t: tier 0-5, r: rarity 0-3 }. Its stat is base[t] * rarity mult.
const SLOTS = ['weapon', 'armor', 'hat', 'charm'];
const RARITY = [{ name: 'Common', color: '#6b7280', mult: 1 }, { name: 'Fine', color: '#2f8f3a', mult: 1.3 }, { name: 'Rare', color: '#2f7fd6', mult: 1.7 }, { name: 'Epic', color: '#9b51e0', mult: 2.2 }];
const TIER_LVL = [1, 3, 8, 14, 20, 26], TIER_COST = [15, 80, 300, 1100, 2800, 6500];
const GEAR = {
  weapon: { label: 'attack', base: [4, 10, 18, 30, 46, 66], price: 1 },
  armor: { label: 'defense', base: [1, 4, 8, 14, 22, 32], price: 0.8, names: ['Cloth Tunic', 'Leather Vest', 'Chain Mail', 'Plate Armor', 'Aegis Plate', 'Stormguard'] },
  hat: { label: 'max HP', base: [10, 25, 50, 90, 140, 210], price: 0.6, names: ['Straw Hat', 'Leather Cap', 'Iron Helm', 'Horned Helm', 'Ember Crown', 'Skylord Crest'] },
  charm: { label: '% critical', base: [2, 4, 6, 9, 12, 15], price: 0.7, names: ['Acorn Charm', 'Clover Pin', 'Glow Pendant', 'Ore Ring', 'Feather Talisman', 'Thunder Sigil'] },
};
const ITEMS = {
  hp: { name: 'Red Tonic', buy: 25, color: '#e5484d' },
  mp: { name: 'Blue Tonic', buy: 35, color: '#3e8ee6' },
  fuzz: { name: 'Fuzz Tuft', sell: 3, color: '#f7c531' },
  shell: { name: 'Beetle Shell', sell: 7, color: '#3fa34d' },
  thornbit: { name: 'Bramble Thorn', sell: 12, color: '#2f6b3a' },
  plume: { name: 'Owl Plume', sell: 17, color: '#d9c2a0' },
  dust: { name: 'Glow Dust', sell: 22, color: '#ffe27a' },
  ore: { name: 'Ore Chip', sell: 32, color: '#7fe3ff' },
  feather: { name: 'Storm Feather', sell: 48, color: '#8fe3df' },
  bristle: { name: 'Iron Bristle', sell: 70, color: '#9aa3ad' },
  nectar: { name: 'Nectar Drop', sell: 60, color: '#ff7fa8' },
  chimebit: { name: 'Chime Shard', sell: 95, color: '#ffba35' },
  rimefang: { name: 'Rime Fang', sell: 130, color: '#9fe6ff' },
};
// shot: a ranged attack. cd seconds between shots, v speed, range. Default flies level; `lob` arcs to where you stand; `aim` flies straight at you.
const MON = {
  puff: { name: 'Bumblepuff', lvl: 1, hp: 18, atk: 4, xp: 6, coin: [2, 6], spd: 38, w: 40, h: 36, mat: 'fuzz', gear: 0 },
  beetle: { name: 'Clover Beetle', lvl: 3, hp: 36, atk: 8, xp: 12, coin: [4, 10], spd: 52, w: 54, h: 34, mat: 'shell', gear: 1 },
  thorn: { name: 'Thornling', lvl: 6, hp: 62, atk: 14, xp: 22, coin: [8, 16], spd: 50, w: 48, h: 46, mat: 'thornbit', gear: 1, shot: { k: 'thorn', cd: 3.4, v: 250, range: 360 } },
  owl: { name: 'Hootling', lvl: 8, hp: 85, atk: 19, xp: 32, coin: [10, 22], spd: 66, w: 50, h: 48, mat: 'plume', gear: 2, fly: true },
  moth: { name: 'Lantern Moth', lvl: 10, hp: 110, atk: 24, xp: 42, coin: [14, 26], spd: 60, w: 46, h: 44, mat: 'dust', gear: 2, fly: true },
  spore: { name: 'Sporecap', lvl: 11, hp: 130, atk: 27, xp: 50, coin: [16, 30], spd: 28, w: 46, h: 46, mat: 'dust', gear: 2, shot: { k: 'spore', cd: 3, lob: true, range: 400 } },
  crag: { name: 'Cragling', lvl: 13, hp: 170, atk: 30, xp: 62, coin: [20, 38], spd: 44, w: 56, h: 54, mat: 'ore', gear: 3 },
  golem: { name: 'Crystal Golem', lvl: 15, hp: 1800, atk: 44, xp: 900, coin: [250, 400], spd: 45, w: 108, h: 114, gear: 3, boss: true, ai: 'slam' },
  wisp: { name: 'Gale Wisp', lvl: 17, hp: 240, atk: 40, xp: 95, coin: [30, 55], spd: 75, w: 46, h: 48, mat: 'feather', gear: 4, fly: true, shot: { k: 'gust', cd: 3.6, v: 290, aim: true, range: 400 } },
  boar: { name: 'Ironhide Boar', lvl: 20, hp: 360, atk: 50, xp: 140, coin: [45, 80], spd: 70, w: 72, h: 50, mat: 'bristle', gear: 4 },
  fox: { name: 'Ember Fox', lvl: 15, hp: 196, atk: 34, xp: 80, coin: [24, 44], spd: 86, w: 55, h: 46, mat: 'bristle', gear: 3 },
  shade: { name: 'Moon Jelly', lvl: 18, hp: 255, atk: 42, xp: 113, coin: [36, 60], spd: 61, w: 50, h: 56, fly: true, shot: { k: 'gust', cd: 3.3, v: 254, aim: true, range: 380 }, mat: 'dust', gear: 4 },
  ram: { name: 'Thunder Ram', lvl: 25, hp: 5000, atk: 72, xp: 3000, coin: [600, 900], spd: 80, w: 128, h: 100, gear: 5, boss: true, ai: 'charge' },
  // Beyond Bellhaven. cast: painted by dungeons/art.js at this scale, with an eight-frame cycle. art, size, hue: a palette cousin of an older monster.
  // spare: the boss yields instead of dying. prop: a thing a boss leaves in the room, with no loot.
  pip: { name: 'Pip', lvl: 19, hp: 300, atk: 46, xp: 128, coin: [40, 70], spd: 66, w: 46, h: 40, mat: 'nectar', gear: 4, cast: 1.05 },
  knothop: { name: 'Knothop', lvl: 22, hp: 430, atk: 56, xp: 172, coin: [50, 86], spd: 54, w: 44, h: 62, mat: 'nectar', gear: 4, cast: 1, lurk: true },
  peal: { name: 'Peal', lvl: 24, hp: 9000, atk: 150, xp: 2600, coin: [320, 480], spd: 0, w: 54, h: 66, gear: 4, boss: true, ai: 'peal', cast: 1.2, spare: true },
  chime: { name: 'Chimeling', lvl: 29, hp: 400, atk: 72, xp: 300, coin: [60, 100], spd: 60, w: 40, h: 44, mat: 'chimebit', gear: 5, cast: 1 },
  brine: { name: 'Tide Jelly', lvl: 31, hp: 440, atk: 76, xp: 335, coin: [66, 108], spd: 64, w: 54, h: 60, fly: true, shot: { k: 'gust', cd: 3.1, v: 265, aim: true, range: 390 }, mat: 'chimebit', gear: 5, art: 'shade', size: 1.08, hue: [-95, 1.1, 0.03] },
  wick: { name: 'Wick', lvl: 32, hp: 12000, atk: 190, xp: 4200, coin: [500, 700], spd: 150, w: 44, h: 70, gear: 5, boss: true, ai: 'wick', cast: 1.08, spare: true },
  flame: { name: 'Hanging Flame', lvl: 32, hp: 420, atk: 0, xp: 0, coin: [0, 0], spd: 0, w: 46, h: 64, fly: true, cast: 1.15, prop: true },
  vesper: { name: 'Vesper', lvl: 36, hp: 26000, atk: 215, xp: 9500, coin: [900, 1300], spd: 0, w: 210, h: 150, gear: 5, boss: true, ai: 'vesper', cast: 1.5, spare: true },
  snowpuff: { name: 'Snowpuff', lvl: 38, hp: 470, atk: 88, xp: 430, coin: [70, 112], spd: 46, w: 46, h: 42, mat: 'rimefang', gear: 5, art: 'puff', size: 1.15, hue: [150, 0.8, 0.14] },
  rime: { name: 'Rimewolf', lvl: 41, hp: 580, atk: 98, xp: 520, coin: [84, 132], spd: 96, w: 74, h: 52, mat: 'rimefang', gear: 5, cast: 1.12 },
  floe: { name: 'Floe', lvl: 44, hp: 540, atk: 102, xp: 560, coin: [88, 140], spd: 68, w: 44, h: 48, fly: true, shot: { k: 'gust', cd: 3, v: 285, aim: true, range: 410 }, mat: 'rimefang', gear: 5, cast: 0.95 },
  sleet: { name: 'Sleet Wisp', lvl: 45, hp: 500, atk: 104, xp: 580, coin: [90, 144], spd: 80, w: 46, h: 48, fly: true, shot: { k: 'gust', cd: 3.2, v: 300, aim: true, range: 410 }, mat: 'feather', gear: 5, art: 'wisp', hue: [60, 0.7, 0.1] },
  glasscrag: { name: 'Glass Crag', lvl: 47, hp: 820, atk: 110, xp: 660, coin: [100, 160], spd: 46, w: 66, h: 64, mat: 'ore', gear: 5, art: 'crag', size: 1.18, hue: [-20, 1.8, 0.16] },
  hoarfang: { name: 'Hoarfang', lvl: 50, hp: 36000, atk: 280, xp: 15000, coin: [1500, 2200], spd: 0, w: 200, h: 130, gear: 5, boss: true, ai: 'hoarfang', cast: 1.35, spare: true },
};

// plats: [left x, top y, width] one-way platforms. ropes: [x, top y, bottom y]. spawns: [type, count, x0, x1]. portals lead one way: most maps hold the way back.
// chests: { id, x, y, t: gear tier }, opened once per hero.
// Tiers 430 / 345 / 260 are one jump apart; ledges at 130 need a rope.
const MAPS = {
  town: { name: 'Hearthvale', hub: true, start: 300, w: 1700, theme: 'town', plats: [[380, 345, 200], [1300, 345, 200]], ropes: [],
    npcs: [{ id: 'neri', x: 560, if: 'ending' }, { id: 'shop', x: 760 }, { id: 'elder', x: 1130 }, { id: 'pot', x: 1185 }], portals: [{ x: 75, to: 'amber', tx: 2040, level: WEST_LVL }, { x: 1630, to: 'meadow', tx: 130 }], spawns: [] },
  meadow: { name: 'Sunny Meadow', w: 2600, theme: 'meadow',
    plats: [[260, 345, 240], [620, 260, 260], [1000, 345, 260], [1500, 345, 300], [1750, 260, 260], [1780, 130, 220], [2150, 345, 260]], ropes: [[1860, 130, 260]], chests: [{ id: 'meadow1', x: 1950, y: 130, t: 1 }],
    npcs: [{ id: 'wick', x: 380, y: 345, if: 'walk3' }],
    portals: [{ x: 60, to: 'town', tx: 1540 }, { x: 2540, to: 'wood', tx: 130 }, { x: 1810, y: 130, to: 'watch', tx: 150, level: 10 }], spawns: [['puff', 9, 180, 1350], ['beetle', 7, 1350, 2450]] },
  wood: { name: 'Whisperwood', w: 2800, theme: 'wood',
    plats: [[220, 345, 260], [560, 260, 240], [620, 130, 200], [900, 345, 220], [1200, 260, 280], [1560, 345, 260], [1900, 260, 240], [2000, 130, 220], [2260, 345, 280]],
    ropes: [[700, 130, 260], [2080, 130, 260]], chests: [{ id: 'wood1', x: 770, y: 130, t: 2 }, { id: 'wood2', x: 2170, y: 130, t: 2 }],
    npcs: [{ id: 'wick', x: 1690, y: 345, if: 'walk2', not: 'walk3' }],
    portals: [{ x: 60, to: 'meadow', tx: 2450 }, { x: 2740, to: 'cave', tx: 130 }], spawns: [['thorn', 9, 180, 1500], ['owl', 7, 1300, 2650]] },
  cave: { name: 'Glowcave', w: 2800, theme: 'cave',
    plats: [[240, 345, 280], [560, 260, 220], [900, 345, 300], [1300, 260, 260], [1340, 130, 220], [1640, 345, 240], [1960, 260, 300], [2360, 345, 260]], ropes: [[1400, 130, 260]],
    npcs: [{ id: 'wick', x: 1050, y: 345, if: 'walk1', not: 'walk2' }],
    portals: [{ x: 60, to: 'wood', tx: 2650 }, { x: 2740, to: 'ridge', tx: 130 }, { x: 1500, y: 130, to: 'depths', tx: 130 }],
    spawns: [['moth', 8, 180, 1500], ['spore', 4, 700, 2100], ['crag', 7, 1600, 2650]] },
  depths: { name: 'Crystal Depths', w: 1400, theme: 'depths', plats: [[240, 345, 220], [940, 345, 220]], ropes: [],
    portals: [{ x: 60, to: 'cave', tx: 1440, ty: 130 }], spawns: [['golem', 1, 800, 1000], ['crag', 2, 400, 1300]] },
  ridge: { name: 'Stormridge', w: 2800, theme: 'ridge',
    plats: [[300, 345, 220], [600, 260, 240], [940, 345, 240], [1300, 260, 240], [1640, 345, 300], [2000, 260, 240], [2040, 130, 200], [2340, 345, 260]], ropes: [[2120, 130, 260]], chests: [{ id: 'ridge1', x: 2200, y: 130, t: 4 }],
    npcs: [{ id: 'tally2', x: 2150, y: 130, if: 'vesper' }, { id: 'wick', x: 2470, y: 345, if: 'ending', not: 'walk1' }],
    portals: [{ x: 1710, y: 345, to: 'moon', tx: 170, level: WEST_LVL }, { x: 60, to: 'cave', tx: 2650 }, { x: 2740, to: 'peak', tx: 130 }, { x: 2070, y: 130, to: 'rise', tx: 130, if: 'vesper', level: 36 }], spawns: [['wisp', 9, 180, 1500], ['boar', 7, 1400, 2650]] },
  amber: { name: 'Amberwood', w: 2200, theme: 'amber',
    plats: [[230,345,320],[370,260,305],[445,130,190],[800,345,300],[1030,260,360],[1140,130,245],[1430,345,320],[1690,260,240],[1870,345,210]],
    ropes: [[505,130,260],[1180,130,260]], chests: [{ id: 'amber1', x: 597, y: 130, t: 3 }],
    portals: [{ x: 75, to: 'bell', tx: 1490 }, { x: 1310, y: 130, to: 'moon', tx: 930, ty: 130 }, { x: 2130, to: 'town', tx: 175 }],
    spawns: [['fox', 6, 230, 1900], ['crag', 3, 340, 1570], ['wisp', 2, 760, 1850]] },
  bell: { name: 'Bellhaven', hub: true, start: 850, w: 1650, theme: 'bell',
    plats: [[280,345,220],[1200,345,200]], ropes: [],
    npcs: [{ id: 'market', x: 336 }, { id: 'shop', x: 602 }, { id: 'neri', x: 735, not: 'handbell' }, { id: 'neri', x: 735, if: 'vesper', not: 'ending' }, { id: 'wick', x: 898, not: 'dusk' }, { id: 'rope', x: 898, if: 'ending' }, { id: 'elder', x: 1070 }],
    portals: [{ x: 80, to: 'moon', tx: 1990 }, { x: 1570, to: 'amber', tx: 160 }, { x: 978, to: 'grove', tx: 150, if: 'dusk' }], spawns: [] },
  moon: { name: 'Moonfall', w: 2160, theme: 'moon',
    plats: [[220,345,260],[360,260,300],[490,130,190],[790,260,350],[890,130,250],[1100,345,290],[1460,345,320],[1610,260,290],[1650,130,200]],
    ropes: [[570,130,260],[1060,130,260],[1800,130,260]], chests: [{ id: 'moon1', x: 1690, y: 130, t: 4 }],
    portals: [{ x: 70, to: 'ridge', tx: 1810, ty: 345 }, { x: 985, y: 130, to: 'amber', tx: 1250, ty: 130 }, { x: 2080, to: 'bell', tx: 175 }, { x: 640, y: 130, to: 'landing', tx: 1230, if: 'vesper' }],
    spawns: [['shade', 5, 220, 1930], ['fox', 4, 250, 1380], ['boar', 3, 1390, 1900]] },
  peak: { name: 'Thunder Peak', w: 1400, theme: 'peak', plats: [[240, 345, 200], [960, 345, 200]], ropes: [],
    portals: [{ x: 60, to: 'ridge', tx: 2650 }], spawns: [['ram', 1, 800, 1000]] },
  // Beyond Bellhaven. if / not: a story flag that shows or hides a portal or a resident. need: a flag that unlocks a portal.
  // zone: the place shown on the world map. safe: rest like in town. retry: where a knocked-out hero wakes, with no coins lost.
  // sx: shifts the painted backdrop, in art pixels. flood: shallow water slows the hero on the floor.
  // A fifth spawn entry is a story flag that retires that pack.
  grove: { name: 'Bellroot Grove', w: 3000, theme: 'grove', zone: 'grove', tune: 'wood',
    plats: [[260,345,240],[560,260,260],[900,345,280],[1240,345,220],[1500,345,260],[1720,260,260],[1760,130,240],[2080,345,240]],
    ropes: [[1840,130,260]], chests: [{ id: 'grove1', x: 1795, y: 130, t: 4 }],
    npcs: [{ id: 'neri', x: 2560, if: 'handbell', not: 'vesper' }, { id: 'odo', x: 2700 }, { id: 'wick', x: 2800, if: 'handbell', not: 'race' }, { id: 'tally', x: 2800, if: 'race' }],
    portals: [{ x: 80, to: 'bell', tx: 978 }, { x: 1955, y: 130, to: 'perch', tx: 130 }, { x: 2910, to: 'landing', tx: 170, need: 'handbell', level: 26 }],
    spawns: [['pip', 9, 250, 1500], ['knothop', 6, 1100, 2350], ['pip', 3, 1500, 2300]] },
  // The four rite rooms are one screen wide, so the whole fight stays in view.
  perch: { name: "Peal's Perch", w: 960, theme: 'grove', zone: 'grove', tune: 'boss', retry: ['grove', 1955, 130],
    plats: [[740,260,200]], ropes: [], portals: [{ x: 70, to: 'grove', tx: 1955, ty: 130 }], spawns: [['peal', 1, 845, 845]] },
  landing: { name: 'Belfry Landing', w: 1300, theme: 'belfry', zone: 'belfry', tune: 'cave', safe: true,
    plats: [[430,345,200]], ropes: [], npcs: [{ id: 'odo', x: 300 }, { id: 'gauge', x: 470 }],
    portals: [{ x: 90, to: 'grove', tx: 2910 }, { x: 640, to: 'stair', tx: 130, branch: 'stair' }, { x: 900, to: 'nave', tx: 130, branch: 'nave' },
      { x: 1100, to: 'sounding', tx: 130, if: 'ladder' }, { x: 1230, to: 'moon', tx: 640, ty: 130, if: 'vesper' }], spawns: [] },
  stair: { name: "Ringers' Stair", w: 1700, theme: 'belfry', zone: 'belfry', tune: 'cave', retry: ['landing', 300], sx: 320,
    plats: [[220,345,240],[480,260,240],[520,130,220],[840,345,260],[1100,260,260],[1140,130,260],[1420,345,200]],
    ropes: [[600,130,260],[1220,130,260]], chests: [{ id: 'stair1', x: 700, y: 130, t: 5 }], npcs: [{ id: 'wall', x: 960 }],
    portals: [{ x: 70, to: 'landing', tx: 640 }, { x: 1340, y: 130, to: 'sounding', tx: 130 }],
    spawns: [['chime', 10, 200, 1600], ['brine', 2, 500, 1500]] },
  nave: { name: 'Flooded Nave', w: 1900, theme: 'belfry', zone: 'belfry', tune: 'cave', retry: ['landing', 300], flood: true, shade: 'rgba(4,30,72,.3)',
    plats: [[240,345,260],[560,345,220],[820,260,260],[1120,345,260],[1420,260,240],[1460,130,220],[1700,345,140]],
    ropes: [[1540,130,260]], chests: [{ id: 'nave1', x: 1640, y: 130, t: 5 }], npcs: [{ id: 'shelf', x: 990 }],
    portals: [{ x: 70, to: 'landing', tx: 900 }, { x: 1830, to: 'sounding', tx: 130 }],
    spawns: [['brine', 7, 250, 1750], ['chime', 5, 300, 1700]] },
  sounding: { name: 'Sounding Room', w: 960, theme: 'belfry', zone: 'belfry', tune: 'boss', retry: ['landing', 300], sx: 320, shade: 'rgba(20,8,52,.3)',
    plats: [[90,345,220],[370,260,220],[650,345,220]], ropes: [],
    portals: [{ x: 70, to: 'landing', tx: 1100 }, { x: 890, to: 'chamber', tx: 130, need: 'duel' }], spawns: [['wick', 1, 700, 700, 'duel']] },
  chamber: { name: 'Bell Chamber', w: 960, theme: 'belfry', zone: 'belfry', tune: 'boss', retry: ['landing', 300], sx: -207,
    plats: [[110,345,210],[400,345,210]], ropes: [], portals: [{ x: 60, to: 'sounding', tx: 800 }], spawns: [['vesper', 1, 790, 790]] },
  rise: { name: 'Foxstep Rise', w: 2800, theme: 'glass', zone: 'rise', tune: 'ridge',
    plats: [[280,345,240],[600,260,240],[920,345,260],[1260,260,260],[1300,130,220],[1620,345,280],[1980,260,240],[2300,345,240]],
    ropes: [[1380,130,260]], chests: [{ id: 'rise1', x: 1470, y: 130, t: 5 }], npcs: [{ id: 'cinder', x: 250 }],
    portals: [{ x: 70, to: 'ridge', tx: 2070, ty: 130 }, { x: 2730, to: 'foxdoor', tx: 130 }],
    spawns: [['snowpuff', 8, 300, 1300], ['rime', 6, 1000, 2600], ['floe', 4, 1400, 2600]] },
  foxdoor: { name: 'The Fox Door', w: 1200, theme: 'pass', zone: 'pass', tune: 'cave', safe: true,
    plats: [[420,345,220]], ropes: [], npcs: [{ id: 'vent', x: 330 }, { id: 'icewall', x: 900 }],
    portals: [{ x: 70, to: 'rise', tx: 2650 }, { x: 1120, to: 'packrun', tx: 130 }], spawns: [] },
  packrun: { name: 'The Pack Run', w: 2400, theme: 'pass', zone: 'pass', tune: 'ridge', retry: ['foxdoor', 300],
    plats: [[260,345,300],[640,260,280],[1000,345,300],[1380,260,280],[1740,345,300],[2080,260,220]], ropes: [],
    portals: [{ x: 70, to: 'foxdoor', tx: 1040 }, { x: 2330, to: 'glass', tx: 130 }], spawns: [['rime', 11, 300, 2250], ['sleet', 3, 600, 2200]] },
  glass: { name: 'The Hanging Glass', w: 2300, theme: 'pass', zone: 'pass', tune: 'ridge', retry: ['foxdoor', 300],
    plats: [[240,345,220],[520,260,220],[560,130,200],[860,345,240],[1160,260,240],[1460,345,240],[1760,260,220]],
    ropes: [[640,130,260]], chests: [{ id: 'glass1', x: 720, y: 130, t: 5 }], npcs: [{ id: 'wick', x: 2050, not: 'hoarfang' }, { id: 'cinder', x: 2110, not: 'hoarfang' }],
    portals: [{ x: 70, to: 'packrun', tx: 2250 }, { x: 2230, to: 'hall', tx: 130, need: 'wickLit' }], spawns: [['floe', 8, 300, 1900], ['glasscrag', 5, 400, 1900]] },
  hall: { name: 'Horn Hall', w: 960, theme: 'pass', zone: 'pass', tune: 'boss', retry: ['foxdoor', 300],
    plats: [[250,345,180],[530,345,180],[390,260,180]], ropes: [],
    portals: [{ x: 60, to: 'glass', tx: 2150 }], spawns: [['hoarfang', 1, 840, 840]] },
  // A tall map. top: the highest world y the view reaches. Keep it 240 above the highest ledge, so a full jump there stays in view.
  // wild: every monster there stands at this level, or at the hero's when that is higher, and its chests pay at the hero's level.
  // A spawn names its surface or flying height (sixth entry) and may ask for the Giant (seventh): a random surface could be the summit.
  // Height has to matter. The ways onward stand high and have no way back. No rope leads to a chest: each one needs a jump with a short moment to press,
  // and a miss at the lower chest costs the upper half of the climb. The main way up asks for no such jump, and a fall from it costs a few tiers, never the whole climb.
  watch: { name: 'Dusk Watch', w: 1500, top: -1000, wild: 10, theme: 'watch', tune: 'meadow', retry: ['watch', 150],
    plats: [[300,345,220],[440,260,420],[900,175,220],[1130,90,350], [1010,5,110],[1140,-80,120],[580,-80,420], [1240,-165,240],[1040,-165,90],[800,-165,150],[1435,-295,45],
      [20,-250,680],[930,-250,200],[640,-335,210],[330,-335,160], [130,-420,140],[300,-505,200],[1150,-505,85],[520,-590,620],[410,-675,60],[570,-760,100]],
    ropes: [[1390,-165,90],[410,-505,-335]],
    chests: [{ id: 'watch1', x: 1458, y: -295, t: 3 }, { id: 'watch2', x: 625, y: -760, t: 4 }], npcs: [{ id: 'count', x: 820, y: -590 }],
    portals: [{ x: 70, to: 'meadow', tx: 1810, ty: 130 }, { x: 200, y: -420, to: 'wood', tx: 2030, ty: 130 }, { x: 1010, y: -590, to: 'cave', tx: 1440, ty: 130 }],
    spawns: [['owl', 1, 700, 1000, null, -640, true], ['beetle', 2, 520, 1400, null, 430], ['beetle', 1, 640, 780, null, 260], ['thorn', 1, 960, 1080, null, 175], ['beetle', 1, 1200, 1340, null, 90],
      ['moth', 2, 620, 1100, null, 160], ['wisp', 2, 1150, 1440, null, -60], ['moth', 1, 1340, 1460, null, -340], ['thorn', 1, 830, 920, null, -165], ['beetle', 1, 960, 1100, null, -250], ['beetle', 2, 60, 620, null, -250],
      ['beetle', 1, 670, 820, null, -335], ['wisp', 2, 380, 800, null, -470], ['moth', 2, 60, 300, null, -480]] },
};
// Scenery per map. sky: gradient top to horizon. sun/fog: "r,g,b". far: backdrop style. tree: prop style. tile: ground style.
const THEMES = {
  amber: { sky: ['#af4764','#ff9861','#ffda9c'], sun: '255,240,164', far: 'forest', farCol: '#984c57', midCol: '#c28262', fog: '255,200,115', tree: 'giant', leaf: ['#e57830','#b3403d','#ffa540'], trunk: '#632e3b', tile: 'earth', grass: '#dea243', dirt: '#824041', stone: '#b79a80', ambient: 'petal', flowers: true },
  bell: { sky: ['#352e79','#be77b3','#ffbc89'], moon: true, cloud: '#875e9d', far: 'peaks', farCol: '#6e518d', midCol: '#764866', fog: '249,183,199', tree: 'leaf', leaf: ['#b05083','#e78993','#785697'], trunk: '#532c58', tile: 'earth', grass: '#688981', dirt: '#764058', stone: '#997391', ambient: 'firefly' },
  moon: { sky: ['#071930','#243160','#625898'], moon: true, far: 'cave', farCol: '#222054', midCol: '#422864', fog: '126,133,245', tree: 'crystal', tile: 'stone', grass: '#a190db', dirt: '#2e2152', stone: '#573987', ambient: 'mote' },
  watch: { stage: 'watch', moon: true, sky:['#161741','#824890','#ffba74'], cloud: '#ca8abc', grass:'#ffbf73', dirt:'#544074', tile:'stone', stone:'#835d94', ambient:'firefly' },
  town: { sky: ['#4196d5', '#91e4e7', '#ffebad'], sun: '255,244,190', cloud: '#ffffff', far: 'hills', farCol: '#8cd3ba', midCol: '#91c974', fog: '236,250,255', tree: 'leaf', leaf: ['#3c9869', '#ef8792', '#82b936'], trunk: '#9a6638', tile: 'earth', grass: '#62c545', dirt: '#b5804c', stone: '#cdbda6', ambient: 'petal', flowers: true },
  meadow: { sky: ['#409be1', '#98def2', '#fff5cd'], sun: '255,244,190', cloud: '#ffffff', far: 'hills', farCol: '#83ccaa', midCol: '#93ce69', fog: '226,246,255', tree: 'leaf', leaf: ['#5ba95b', '#82bd51', '#389c70'], trunk: '#9a6638', tile: 'earth', grass: '#58bf3c', dirt: '#b07a48', stone: '#c9b9a0', ambient: 'petal', flowers: true },
  wood: { sky: ['#1c5560', '#4a9682', '#c4ebbd'], sun: '240,255,210', far: 'forest', farCol: '#3f8a6a', midCol: '#2c6a52', fog: '190,236,200', tree: 'giant', leaf: ['#2b6a4a', '#34805a', '#245a41'], trunk: '#4d3828', tile: 'earth', grass: '#3f9a45', dirt: '#6f4e37', stone: '#8f937c', ambient: 'firefly', flowers: true },
  cave: { sky: ['#120d24', '#241a42', '#3a2a5c'], far: 'cave', farCol: '#211839', midCol: '#2c2249', fog: '70,50,120', tree: 'crystal', roof: '#1b1432', tile: 'stone', grass: '#6b7ba0', dirt: '#3d3557', stone: '#585279', ambient: 'mote' },
  depths: { sky: ['#08131f', '#0f2a3a', '#17384c'], far: 'cave', farCol: '#0f2836', midCol: '#173a4d', fog: '30,90,110', tree: 'crystal', roof: '#0b1c28', tile: 'stone', grass: '#5a9aac', dirt: '#243f52', stone: '#34586c', ambient: 'mote' },
  ridge: { sky: ['#d5583c', '#f6a355', '#ffe3ad'], sun: '255,240,200', cloud: '#ffe6cf', far: 'peaks', farCol: '#bfa6c2', midCol: '#8c7a9b', fog: '255,220,180', tree: 'pine', leaf: ['#3f5a4a', '#4e6b58', '#35503f'], trunk: '#5e4d43', tile: 'earth', grass: '#9aa85a', dirt: '#7a6658', stone: '#9a8c84', ambient: 'wind' },
  peak: { sky: ['#141a2b', '#2d3650', '#6b7590'], moon: true, cloud: '#3a4058', far: 'peaks', farCol: '#59627d', midCol: '#444c66', fog: '110,120,150', tree: 'rock', tile: 'stone', grass: '#96a0b8', dirt: '#4a4f5f', stone: '#5d6478', ambient: 'rain' },
  // stage: a painted backdrop from dungeons/scenes.js stands in for the sky, hills and props. shade: a wash over it for indoor rooms.
  grove: { stage: 'grove', tile: 'earth', grass: '#a4d42c', dirt: '#8a4236', stone: '#c98a58', leaf: ['#65a940', '#9fcd32', '#3d9c58'], ambient: 'firefly', flowers: true },
  belfry: { stage: 'belfry', tile: 'stone', grass: '#5aa39b', dirt: '#2a4560', stone: '#3c6a78', ambient: 'mote' },
  glass: { stage: 'glacier', tile: 'stone', grass: '#cfefff', dirt: '#5a5cae', stone: '#93b6f2', ambient: 'snow' },
  pass: { stage: 'glacier', shade: 'rgba(14,16,62,.42)', tile: 'stone', grass: '#cfefff', dirt: '#4a4a98', stone: '#7f9fe0', ambient: 'snow' },
};

// One quest chain, given by Elder Mira. type: kill (mon), collect (item, handed in), visit (map).
const QUESTS = [
  { name: 'First Steps', type: 'kill', mon: 'puff', n: 5, xp: 30, coins: 40, items: { hp: 3 },
    text: 'Welcome, traveler. Bumblepuffs are raiding our flower beds. Thin them out in the Sunny Meadow, east of town.' },
  { name: 'Soft Stuffing', type: 'collect', item: 'fuzz', n: 4, xp: 50, coins: 60, gear: { s: 'hat', t: 1, r: 1 },
    text: 'The innkeeper needs Fuzz Tufts for new pillows. Bumblepuffs drop them. Bring me four.' },
  { name: 'Shell Game', type: 'kill', mon: 'beetle', n: 8, xp: 120, coins: 100, items: { mp: 3 },
    text: 'Clover Beetles are chewing through the far side of the meadow. Drive off eight of them.' },
  { name: 'Whispers in the Wood', type: 'visit', map: 'wood', xp: 120, coins: 80, gear: { s: 'charm', t: 1, r: 1 },
    text: 'Travelers hear rustling beyond the meadow. Walk east to Whisperwood, then tell me what you saw.' },
  { name: 'Prickly Problem', type: 'kill', mon: 'thorn', n: 10, xp: 320, coins: 200,
    text: 'So the Thornlings have woken. They choke the old paths. Cut down ten of them.' },
  { name: 'Night Watch', type: 'collect', item: 'plume', n: 5, xp: 450, coins: 260, gear: { s: 'armor', t: 2, r: 1 },
    text: 'Hootlings snatch our lanterns at dusk. Bring five Owl Plumes as proof that they have learned manners.' },
  { name: 'Lights Below', type: 'kill', mon: 'moth', n: 10, xp: 650, coins: 350,
    text: 'Past the wood lies the Glowcave. Lantern Moths swarm its mouth. Clear ten so the miners can return.' },
  { name: 'Ore for the Forge', type: 'collect', item: 'ore', n: 6, xp: 900, coins: 500, gear: { s: 'weapon', t: 3, r: 2 },
    text: 'Our smith can forge you something better. Craglings carry Ore Chips. Bring six.' },
  { name: 'Heart of the Cave', type: 'kill', mon: 'golem', n: 1, xp: 1500, coins: 800, gear: { s: 'hat', t: 3, r: 2 },
    text: 'A rope in the Glowcave leads up to a hidden door. Behind it sleeps the Crystal Golem. It must not wake fully.' },
  { name: 'Storm Feathers', type: 'collect', item: 'feather', n: 6, xp: 1800, coins: 900,
    text: 'The storm on the ridge is no weather. Gale Wisps carry its mark. Bring six Storm Feathers so I can read it.' },
  { name: 'Boar Hunt', type: 'kill', mon: 'boar', n: 12, xp: 2400, coins: 1200, gear: { s: 'armor', t: 4, r: 2 },
    text: 'The feathers point to the peak. Ironhide Boars guard the way. Clear twelve and the path opens.' },
  { name: 'The Thunder Ram', type: 'kill', mon: 'ram', n: 1, xp: 5000, coins: 3000, gear: { s: 'weapon', t: 5, r: 3 }, end: true,
    text: 'The Thunder Ram waits on the peak, and the storm is its breath. End it, and Hearthvale sleeps safe.' },
];
