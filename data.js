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
// A double tap of an arrow dashes. The dash never waits and every dash is a dodge: no damage, and a bonus on the X power.
// Lion Charge still owns p.dash and all contact damage.
const EVADE = { time: 0.16, distance: 112, window: 0.55, bonus: 0.5, tap: 0.25 };
// A skill's `key` names its slot in saves, forks and paths. KEYS maps a slot to the key that fires it: the fourth power sits on X.
const ATTACK = 'Space', KEYS = { D: 'KeyX', C: 'KeyC', V: 'KeyV', B: 'KeyB' };
// One ability per class, outside the skill list. The Knight and the Mage hold CLASS_KEY on the ground (Brace, Gather). The Ranger presses jump again in the air.
const CLASS_KEY = 'KeyZ';
const BRACE = { cut: 0.7, slow: 0.4, deflect: 0.22, rest: 0.6, stun: 1.2, riposte: 1.5, bonus: 0.5 }; // deflect: seconds after the shield goes up; rest: seconds the shield must stay down before the next deflect
const GATHER = { time: 3, mp: 0.15, surge: 8, bonus: 0.35 }; // mp: share of max MP per second
// The third strike of a chain hits harder and wider, pushes, and takes longer to recover from. It is a heavy hit, like the X power.
const FINISH = { mult: 1.5, reach: 1.25, rest: 1.3, push: 1.8 };
// A heavy hit that lands on a wind-up (a rush, a shot or a heal about to happen) cancels it and stuns.
const INTERRUPT = { stun: 1.2 };
const ABILITY = {
  knight: { name: 'Brace', key: 'Z', icon: 'brace', tip: 'Hold Z to block front hits. Raise the shield just before impact to deflect.',
    desc: `Hold Z to cut front damage by ${BRACE.cut*100}% and stop knockback. Deflect just before impact to take no damage and deal ${BRACE.bonus*100}% more for ${BRACE.riposte}s.` },
  ranger: { name: 'Skyhop', key: '↑↑', icon: 'skyhop', tip: 'Press ↑ again in midair to jump once more.',
    desc: 'Press ↑ again in midair for a second jump. Land to use Skyhop again.' },
  mage: { name: 'Gather', key: 'Z', icon: 'gather', tip: 'Hold Z while standing still. Moving or taking a hit breaks the charge.',
    desc: `Hold Z and stand still to restore MP. After ${GATHER.time}s, Surge boosts damage by ${GATHER.bonus*100}% for ${GATHER.surge}s. Moving or taking a hit interrupts the charge.` },
};
const keyName = sk => KEYS[sk.key].slice(3);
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

// Gear: an item is { s: slot, t: tier 0-5, r: rarity 0-4 }. Named pieces in gear.js also carry id, ilvl and rolled affixes.
const SLOTS = ['weapon', 'armor', 'hat', 'charm'];
const RARITY = [
  { name: 'Common', color: '#8b95a5', rgb: '210,215,225', mult: 1, affixes: 0 },
  { name: 'Fine', color: '#32a852', rgb: '95,225,130', mult: 1.3, affixes: 1 },
  { name: 'Rare', color: '#3b8ef2', rgb: '90,175,255', mult: 1.7, affixes: 1 },
  { name: 'Epic', color: '#a855f7', rgb: '195,120,255', mult: 2.2, affixes: 2 },
  { name: 'Mythic', color: '#f59e0b', rgb: '255,205,70', mult: 2.85, affixes: 3 },
];
const TIER_LVL = [1, 3, 8, 14, 20, 26], TIER_COST = [15, 80, 300, 1100, 2800, 6500];
const STAR_LVL = [30, 40, 50, 55]; // the level a star asks for. The first three match the Hunts. The fourth drops only in a dungeon.
const GEAR = {
  weapon: { label: 'attack', base: [4, 10, 18, 30, 46, 66], price: 1 },
  armor: { label: 'defense', base: [1, 4, 8, 14, 22, 32], price: 0.8, names: ['Cloth Tunic', 'Leather Vest', 'Chain Mail', 'Plate Armor', 'Aegis Plate', 'Stormguard'] },
  hat: { label: 'max HP', base: [10, 25, 50, 90, 140, 210], price: 0.6, names: ['Straw Hat', 'Leather Cap', 'Iron Helm', 'Horned Helm', 'Ember Crown', 'Skylord Crest'] },
  charm: { label: '% critical', base: [2, 4, 6, 9, 12, 15], price: 0.7, names: ['Acorn Charm', 'Clover Pin', 'Glow Pendant', 'Ore Ring', 'Feather Talisman', 'Thunder Sigil'] },
};
// Sets. A piece of gear may belong to one (it.set). Two pieces worn give `two`: a stat of calcStats, in percent. All four give `four`: an effect in game.js.
// Dungeon sets drop only from the boss of a dungeon (DUNGEONS[id].sets). Craft-only sets (craftOnly) are forged only and never drop.
const SETS = {
  warden: { name: 'Veinwarden', color: '#7fe3ff', two: ['hpPct', 15, '+15% max HP'], four: ['Aftershock', 'Your third strike shakes every foe around you.'] },
  tide: { name: 'Tidecaller', color: '#5adde2', two: ['spdPct', 8, '+8% move speed'], four: ['Riptide', 'Every 2 seconds, a dash strikes the foes it passes.'] },
  kiln: { name: 'Kilnheart', color: '#ff9a4d', two: ['dmgPct', 8, '+8% damage'], four: ['Backdraft', 'A critical hit bursts in flame around the foe.'] },
  cold: { name: 'Coldcast', color: '#9fdcff', two: ['critPct', 6, '+6% critical chance'], four: ['Cold Snap', 'A back attack freezes the foe for a moment.'] },
  ash: { name: 'Hearthguard', color: '#ff7a5c', two: ['dmgPct', 10, '+10% damage'], four: ['Last Ember', 'A blow that would knock you out leaves you at 30% health, once every 90 seconds.'] },
  gale: { name: 'Galefall', color: '#c6f0a0', two: ['critPct', 8, '+8% critical chance'], four: ['Downdraft', 'Landing from a jump strikes every foe around you, once a second.'] },
  bellsmith: { name: 'Bellsmith', color: '#f6c453', craftOnly: true, two: ['skillPct', 10, '+10% skill damage'], four: ['Resonance', 'Casting a skill restores 8% max MP and rings a golden pulse.'] },
};
// backdraft: the share of a hit that the burst deals to the foes around, within `flare`. snap: seconds a foe stays frozen. thaw: seconds before the same foe can freeze again.
// ember: the share of health Last Ember leaves. again: its rest in seconds. downdraft: the damage of a landing, within `gust`. calm: its rest.
// resonance: MP share restored and golden wave damage / radius / rest for Bellsmith 4pc.
const SET_FX = { aftershock: 0.6, reach: 150, riptide: 1.2, rest: 2, backdraft: 0.5, flare: 110, snap: 1, thaw: 4, ember: 0.3, again: 90, downdraft: 0.9, gust: 130, calm: 1, resMp: 0.08, resDmg: 0.75, resRadius: 140, resCd: 2.5 };
// The forge works in a town. Salvage turns spare gear into scrap and essences. Refining raises the rarity of a piece by one step up to Epic.
// scrap: what a piece yields by rarity, times its tier + 1. refine: scrap for each step, times the tier + 1. coins: the share of the piece's price for each step.
// The last step also takes a Crystal. craft: scrap for a Common piece, times the tier + 1. set: the price of a missing set piece, for a hero who owns one piece of that set.
const FORGE = { scrap: [1, 2, 4, 8, 16], refine: [10, 30, 80], coins: [0.5, 1, 2], craft: 8, set: { scrap: 50, crystals: 2 } };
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
  // Salvage & forge essences: obtained by dismantling gear, never sold by Sell All Materials.
  emberdust: { name: 'Temper Dust', color: '#78e08f', forge: true },
  runespark: { name: 'Arcane Essence', color: '#63b3ff', forge: true },
  voidcore: { name: 'Aether Core', color: '#c084fc', forge: true },
  mythicshard: { name: 'Radiant Prism', color: '#ffd166', forge: true },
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
  // Monsters that ask for an answer, each with a painter of its own in sprites.js. shell: the share of a hit from the front that gets through, unless the monster is stunned, frozen or lifted.
  // burst: after the death, a ring of radius r fills for t seconds and then blasts the hero (atk times the monster's attack) and every monster inside.
  // mend: every cd seconds, after a wind-up of `time`, it heals `share` of the health of each hurt monster within r.
  bulwark: { name: 'Bulwark Beetle', lvl: 14, hp: 210, atk: 31, xp: 70, coin: [22, 40], spd: 40, w: 62, h: 39, mat: 'shell', gear: 3, shell: 0.25 },
  cinder: { name: 'Cinderpuff', lvl: 16, hp: 150, atk: 33, xp: 84, coin: [26, 46], spd: 78, w: 44, h: 40, mat: 'fuzz', gear: 3, burst: { r: 100, t: 0.75, atk: 1.7, mult: 2 } },
  foam: { name: 'Foampuff', lvl: 19, hp: 215, atk: 42, xp: 122, coin: [38, 64], spd: 70, w: 46, h: 42, mat: 'fuzz', gear: 4, burst: { r: 100, t: 0.75, atk: 1.7, mult: 2 } },
  // The Foundry Twins. tint: the color of their ward. See RITES.twins in story.js.
  scald: { name: 'Scald', lvl: 30, hp: 2200, atk: 70, xp: 1900, coin: [300, 450], spd: 0, w: 56, h: 84, gear: 5, boss: true, ai: 'twins', art: 'kiln', size: 0.85, tint: '255,128,56' },
  quench: { name: 'Quench', lvl: 30, hp: 2200, atk: 70, xp: 1900, coin: [300, 450], spd: 0, w: 56, h: 84, gear: 5, boss: true, ai: 'twin', art: 'hoar', size: 0.85, tint: '110,200,255' },
  // Halfway down The Drowned Vein. See RITES.diver in story.js.
  diver: { name: 'The Bell Diver', lvl: 15, hp: 1000, atk: 42, xp: 500, coin: [150, 240], spd: 62, w: 72, h: 78, gear: 3, boss: true, ai: 'diver', art: 'foreman' },
  // The dragon of The First Hearth. See RITES.dragon in story.js.
  dragon: { name: 'Auldcinder', lvl: 50, hp: 10000, atk: 220, xp: 7200, coin: [1000, 1500], spd: 0, w: 150, h: 112, gear: 5, boss: true, ai: 'dragon' },
  salve: { name: 'Salve Moth', lvl: 18, hp: 230, atk: 38, xp: 105, coin: [32, 56], spd: 62, w: 46, h: 44, mat: 'dust', gear: 4, fly: true, mend: { r: 240, share: 0.2, cd: 5, time: 0.9 } },
  hoarfang: { name: 'Hoarfang', lvl: 50, hp: 36000, atk: 280, xp: 15000, coin: [1500, 2200], spd: 0, w: 200, h: 130, gear: 5, boss: true, ai: 'hoarfang', cast: 1.35, spare: true },
};

// plats: [left x, top y, width] one-way platforms. ropes: [x, top y, bottom y]. spawns: [type, count, x0, x1]. portals lead one way: most maps hold the way back.
// chests: { id, x, y, t: gear tier }, opened once per hero.
// Tiers 430 / 345 / 260 are one jump apart; ledges at 130 need a rope.
const MAPS = {
  town: { name: 'Hearthvale', hub: true, start: 300, w: 1700, theme: 'town', plats: [[380, 345, 200], [1300, 345, 200]], ropes: [],
    npcs: [{ id: 'neri', x: 560, if: 'ending' }, { id: 'shop', x: 760 }, { id: 'elder', x: 1130 }, { id: 'pot', x: 1185 }], portals: [{ x: 75, to: 'amber', tx: 2040, level: WEST_LVL }, { x: 1630, to: 'meadow', tx: 130 }, { x: 1400, y: 345, to: 'downs', tx: 150, level: 3 }], spawns: [] },
  meadow: { name: 'Sunny Meadow', w: 2600, theme: 'meadow',
    plats: [[260, 345, 240], [620, 260, 260], [1000, 345, 260], [1500, 345, 300], [1750, 260, 260], [1780, 130, 220], [2150, 345, 260]], ropes: [[1860, 130, 260]], chests: [{ id: 'meadow1', x: 1950, y: 130, t: 1 }],
    npcs: [{ id: 'wick', x: 380, y: 345, if: 'walk3' }],
    portals: [{ x: 60, to: 'town', tx: 1540 }, { x: 2540, to: 'wood', tx: 130 }, { x: 1810, y: 130, to: 'watch', tx: 150, level: 10 }], spawns: [['puff', 9, 180, 1350], ['beetle', 7, 1350, 2450]] },
  wood: { name: 'Whisperwood', w: 2800, theme: 'wood',
    plats: [[220, 345, 260], [560, 260, 240], [620, 130, 200], [900, 345, 220], [1200, 260, 280], [1560, 345, 260], [1900, 260, 240], [2000, 130, 220], [2260, 345, 280]],
    ropes: [[700, 130, 260], [2080, 130, 260]], chests: [{ id: 'wood1', x: 770, y: 130, t: 2 }, { id: 'wood2', x: 2170, y: 130, t: 2 }],
    npcs: [{ id: 'wick', x: 1690, y: 345, if: 'walk2', not: 'walk3' }],
    portals: [{ x: 60, to: 'meadow', tx: 2450 }, { x: 2740, to: 'cave', tx: 130 }, { x: 650, y: 130, to: 'hollow', tx: 600, ty: 90 }], spawns: [['thorn', 9, 180, 1500], ['owl', 7, 1300, 2650]] },
  cave: { name: 'Glowcave', w: 2800, theme: 'cave',
    plats: [[240, 345, 280], [560, 260, 220], [900, 345, 300], [1300, 260, 260], [1340, 130, 220], [1640, 345, 240], [1960, 260, 300], [2360, 345, 260]], ropes: [[1400, 130, 260]],
    npcs: [{ id: 'wick', x: 1050, y: 345, if: 'walk1', not: 'walk2' }],
    portals: [{ x: 60, to: 'wood', tx: 2650 }, { x: 2740, to: 'ridge', tx: 130 }, { x: 1500, y: 130, to: 'depths', tx: 130 }, { x: 1760, y: 345, to: 'shafts', tx: 2250 },
      { x: 2080, y: 260, to: 'vein1', tx: 130, dungeon: 'vein', after: 'Heart of the Cave' }], // dungeon: this door starts a run. after: it opens once that quest is done
    spawns: [['moth', 8, 180, 1500], ['spore', 4, 700, 2100], ['crag', 7, 1600, 2650]] },
  depths: { name: 'Crystal Depths', w: 1400, theme: 'depths', plats: [[240, 345, 220], [940, 345, 220]], ropes: [],
    portals: [{ x: 60, to: 'cave', tx: 1440, ty: 130 }], spawns: [['golem', 1, 800, 1000], ['crag', 2, 400, 1300]] },
  ridge: { name: 'Stormridge', w: 2800, theme: 'ridge',
    plats: [[300, 345, 220], [600, 260, 240], [940, 345, 240], [1300, 260, 240], [1640, 345, 300], [2000, 260, 240], [2040, 130, 200], [2340, 345, 260]], ropes: [[2120, 130, 260]], chests: [{ id: 'ridge1', x: 2200, y: 130, t: 4 }],
    npcs: [{ id: 'tally2', x: 2150, y: 130, if: 'vesper' }, { id: 'wick', x: 2470, y: 345, if: 'ending', not: 'walk1' }],
    portals: [{ x: 1710, y: 345, to: 'moon', tx: 170, level: WEST_LVL }, { x: 60, to: 'cave', tx: 2650 }, { x: 2740, to: 'peak', tx: 130 }, { x: 2070, y: 130, to: 'rise', tx: 130, if: 'vesper', level: 36 }, { x: 1050, y: 345, to: 'gallery', tx: 130 }], spawns: [['wisp', 9, 180, 1500], ['boar', 7, 1400, 2650], ['salve', 2, 600, 2400]] },
  amber: { name: 'Amberwood', w: 2200, theme: 'amber',
    plats: [[230,345,320],[370,260,305],[445,130,190],[800,345,300],[1030,260,360],[1140,130,245],[1430,345,320],[1690,260,240],[1870,345,210]],
    ropes: [[505,130,260],[1180,130,260]], chests: [{ id: 'amber1', x: 597, y: 130, t: 3 }],
    portals: [{ x: 75, to: 'bell', tx: 1490 }, { x: 1310, y: 130, to: 'moon', tx: 930, ty: 130 }, { x: 2130, to: 'town', tx: 175 }, { x: 470, y: 130, to: 'thicket', tx: 150, ty: 175 }],
    spawns: [['fox', 6, 230, 1900], ['crag', 3, 340, 1570], ['wisp', 2, 760, 1850], ['cinder', 3, 400, 1800, null, 430]] },
  bell: { name: 'Bellhaven', hub: true, start: 850, w: 1650, theme: 'bell',
    plats: [[280,345,220],[1200,345,200]], ropes: [],
    npcs: [{ id: 'market', x: 336 }, { id: 'shop', x: 602 }, { id: 'neri', x: 735, not: 'handbell' }, { id: 'neri', x: 735, if: 'vesper', not: 'ending' }, { id: 'wick', x: 898, not: 'dusk' }, { id: 'rope', x: 898, if: 'ending' }, { id: 'elder', x: 1070 }],
    portals: [{ x: 80, to: 'moon', tx: 1990 }, { x: 1570, to: 'amber', tx: 160 }, { x: 978, to: 'grove', tx: 150, if: 'dusk' }, { x: 1300, y: 345, to: 'flats', tx: 3250 }], spawns: [] },
  moon: { name: 'Moonfall', w: 2160, theme: 'moon',
    plats: [[220,345,260],[360,260,300],[490,130,190],[790,260,350],[890,130,250],[1100,345,290],[1460,345,320],[1610,260,290],[1650,130,200]],
    ropes: [[570,130,260],[1060,130,260],[1800,130,260]], chests: [{ id: 'moon1', x: 1690, y: 130, t: 4 }],
    portals: [{ x: 70, to: 'ridge', tx: 1810, ty: 345 }, { x: 985, y: 130, to: 'amber', tx: 1250, ty: 130 }, { x: 2080, to: 'bell', tx: 175 }, { x: 640, y: 130, to: 'landing', tx: 1230, if: 'vesper' }],
    spawns: [['shade', 5, 220, 1930], ['fox', 4, 250, 1380], ['boar', 3, 1390, 1900], ['bulwark', 2, 500, 1800, null, 430]] },
  peak: { name: 'Thunder Peak', w: 1400, theme: 'peak', plats: [[240, 345, 200], [960, 345, 200]], ropes: [],
    portals: [{ x: 60, to: 'ridge', tx: 2650 }, { x: 1060, y: 345, to: 'crags', tx: 130, level: 50 }], spawns: [['ram', 1, 800, 1000]] },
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
  // Side roads. Each one is wild, so it stays worth a visit, and each asks for something of its own.
  // A jump crosses about 150 on one level and 110 up a tier. A dash in the air adds about 80.
  // `dash` in a chest: 1 needs a dash in the air, 2 needs a dash on the ground, a jump inside it and a second dash. test.js holds each chest to its mark.
  // Windmill Downs: a long field with big packs. The skyway above asks for two dash jumps in a row.
  downs: { name: 'Windmill Downs', w: 4000, wild: 3, theme: 'meadow', tune: 'meadow',
    plats: [[240,345,260],[560,260,220],[900,345,300],[1240,260,260],[1560,175,200],[1950,175,140],[2290,175,140],[1820,345,280],[2460,345,280],[2800,260,260],[3160,345,260],[3480,260,260],[3520,130,200],[3780,345,160]],
    ropes: [[3570,130,260]], chests: [{ id: 'downs1', x: 2385, y: 175, t: 2, dash: 1 }],
    portals: [{ x: 70, to: 'town', tx: 1400, ty: 345 }, { x: 3930, to: 'hollow', tx: 130 }, { x: 3670, y: 130, to: 'steps', tx: 150, level: 15 }, { x: 1000, y: 345, to: 'race', tx: 130 }],
    spawns: [['puff', 10, 200, 1500], ['beetle', 10, 1300, 3000], ['thorn', 1, 1260, 1480, null, 260], ['thorn', 1, 2820, 3040, null, 260], ['owl', 5, 2600, 3850], ['beetle', 3, 3000, 3850], ['bulwark', 2, 1500, 2800, null, 430]] },
  // Lantern Hollow: three great trees. The nest hangs where only a dash from the second crown lands.
  hollow: { name: 'Lantern Hollow', w: 3400, wild: 8, theme: 'wood', tune: 'wood',
    plats: [[220,345,240],[520,260,260],[560,90,200],[900,345,260],[1240,260,240],[1560,345,240],[1640,175,180],[1660,90,200],[2080,175,120],[1960,345,260],[2420,260,220],[2460,90,200],[2740,345,240],[3060,260,220]],
    ropes: [[700,90,260],[1700,175,345],[2540,90,260]], chests: [{ id: 'hollow1', x: 2150, y: 175, t: 3, dash: 1 }],
    portals: [{ x: 70, to: 'downs', tx: 3850 }, { x: 600, y: 90, to: 'wood', tx: 650, ty: 130 }, { x: 2500, y: 90, to: 'shafts', tx: 350, ty: 90 }, { x: 3330, to: 'shafts', tx: 130 }, { x: 1620, y: 345, to: 'race', tx: 2470 }],
    spawns: [['thorn', 5, 200, 1500], ['thorn', 1, 540, 760, null, 260], ['thorn', 1, 1660, 1800, null, 175], ['thorn', 1, 2440, 2620, null, 260], ['moth', 7, 400, 3200], ['knothop', 5, 900, 3200, null, 430], ['owl', 4, 1800, 3300], ['salve', 3, 700, 3100]] },
  // Glimmer Shafts: the high ledge on the left has no way up from inside. Its chest belongs to whoever comes in from the Hollow's third crown.
  shafts: { name: 'Glimmer Shafts', w: 2400, wild: 12, theme: 'cave', tune: 'cave',
    plats: [[220,90,180],[600,90,110],[910,90,110],[260,345,200],[540,260,180],[820,345,220],[1120,260,180],[1300,175,120],[1400,345,180],[1500,90,140],[1660,260,160],[1700,175,120],[1900,345,200],[1900,90,140],[2080,260,160]],
    ropes: [[1740,175,260]], chests: [{ id: 'shafts1', x: 270, y: 90, t: 3 }, { id: 'shafts2', x: 965, y: 90, t: 3, dash: 1 }],
    portals: [{ x: 70, to: 'hollow', tx: 3240 }, { x: 2330, to: 'cave', tx: 1760, ty: 345 }],
    spawns: [['moth', 8, 200, 2200], ['spore', 1, 560, 700, null, 260], ['spore', 1, 1140, 1280, null, 260], ['spore', 1, 1680, 1800, null, 260], ['spore', 1, 2100, 2220, null, 260], ['crag', 7, 300, 2200, null, 430], ['bulwark', 3, 400, 2100, null, 430], ['cinder', 2, 500, 2000, null, 430]] },
  // Gale Steps: the second climb. The lower half is a stair. From the seventh ledge up every step is a gap, and a miss costs the climb back from far below.
  // The road to Stormridge asks for the dash. The summit, with the door to Thunder Peak, asks for the dash, the jump and the second dash. Neither way out has a way back.
  steps: { name: 'Gale Steps', w: 1600, top: -915, wild: 17, theme: 'ridge', tune: 'ridge', retry: ['steps', 150],
    plats: [[240,345,240],[520,260,260],[840,175,320],[1100,90,300],[1300,5,220],[1040,-80,300],[760,-165,320],[560,-250,120],[300,-335,90],[80,-420,120],[340,-505,90],[590,-590,230],[1070,-675,170],
      [560,90,130],[560,-420,70]],
    ropes: [], chests: [{ id: 'steps1', x: 595, y: -420, t: 4, dash: 1 }, { id: 'steps2', x: 625, y: 90, t: 4 }, { id: 'steps3', x: 1200, y: -675, t: 5, dash: 2 }],
    portals: [{ x: 70, to: 'downs', tx: 3670, ty: 130 }, { x: 700, y: -590, to: 'ridge', tx: 2180, ty: 130 }, { x: 1130, y: -675, to: 'peak', tx: 130, dash: 2 }],
    spawns: [['boar', 1, 880, 1120, null, 175, true], ['boar', 2, 300, 1500, null, 430], ['boar', 1, 1120, 1380, null, 90], ['boar', 1, 1080, 1300, null, -80], ['boar', 1, 800, 1040, null, -165],
      ['wisp', 2, 900, 1450, null, 40], ['wisp', 2, 300, 1000, null, -300], ['wisp', 2, 300, 900, null, -560], ['owl', 2, 100, 600, null, -380]] },
  // Starfall Crags: the last climb, for a hero who has seen the pass. The way up itself asks for the dash. The far chest asks for a dash, a jump and a dash.
  crags: { name: 'Starfall Crags', w: 1500, top: -1000, wild: 50, theme: 'peak', tune: 'ridge', retry: ['crags', 130],
    plats: [[200,345,220],[480,260,200],[740,175,200],[1000,90,220],[1180,5,240],[830,-80,200],[560,-165,220],[240,-250,240],[40,-335,180],[150,-420,180],[480,-505,200],[760,-590,220],[1060,-675,200],[1240,-760,220],[715,-760,110]],
    ropes: [], chests: [{ id: 'crags1', x: 1400, y: -760, t: 5, dash: 1 }, { id: 'crags2', x: 770, y: -760, t: 5, dash: 2 }],
    portals: [{ x: 60, to: 'peak', tx: 1060, ty: 345 },
      { x: 1110, y: -675, to: 'roost1', tx: 130, dungeon: 'roost', cleared: 'foundry', level: 50 }], // the door stands one ledge under the summit: the climb is part of the way in, and the Giant up there does not wait for whoever comes out
    spawns: [['glasscrag', 1, 1260, 1380, null, -760, true], ['rime', 3, 300, 1400, null, 430], ['glasscrag', 1, 1020, 1200, null, 90], ['rime', 1, 580, 760, null, -165], ['rime', 1, 260, 460, null, -250], ['glasscrag', 1, 780, 960, null, -590],
      ['sleet', 2, 600, 1400, null, 30], ['floe', 2, 200, 900, null, -200], ['sleet', 2, 300, 1100, null, -460], ['floe', 2, 700, 1400, null, -700]] },
  // Ember Thicket: the hero arrives high. Six jumps in a row, each a little wider, lead to the first chest. A miss means the long walk back to the rope.
  thicket: { name: 'Ember Thicket', w: 3200, wild: 16, theme: 'amber', tune: 'wood',
    plats: [[60,175,220],[60,345,240],[360,175,160],[600,175,140],[840,175,140],[1090,175,140],[1350,175,140],[1620,175,160],[700,345,260],[1280,345,260],[1900,345,260],[2220,260,240],[2540,345,260],[2620,175,120],[2900,260,200]],
    ropes: [[110,175,345]], chests: [{ id: 'thicket1', x: 1720, y: 175, t: 4 }, { id: 'thicket2', x: 2680, y: 175, t: 4, dash: 1 }],
    portals: [{ x: 190, y: 175, to: 'amber', tx: 470, ty: 130 }, { x: 3130, to: 'flats', tx: 130 },
      { x: 1500, to: 'forge1', tx: 130, dungeon: 'foundry', cleared: 'vein', level: 30 }], // cleared: the door opens to a hero who has cleared that dungeon
    spawns: [['fox', 9, 300, 3000, null, 430], ['crag', 4, 600, 2900, null, 430], ['wisp', 4, 400, 1800, null, 150], ['fox', 1, 2240, 2440, null, 260], ['wisp', 2, 2000, 3000], ['cinder', 5, 500, 2900, null, 430], ['bulwark', 2, 900, 2600, null, 430]] },
  // Tidewater Flats: the water is always in. Wading is slow under fire, and a dash jump from island to island keeps the hero dry.
  flats: { name: 'Tidewater Flats', w: 3400, wild: 20, theme: 'moon', tune: 'cave', flood: 'always',
    plats: [[200,345,260],[650,345,220],[1060,345,260],[1510,345,220],[1920,345,260],[2370,345,220],[2780,345,260],[1500,260,150],[1810,175,110],[2800,260,180],[2840,175,180]],
    ropes: [], chests: [{ id: 'flats1', x: 1865, y: 175, t: 4, dash: 1 }],
    portals: [{ x: 70, to: 'thicket', tx: 3040 }, { x: 3330, to: 'bell', tx: 1300, ty: 345 }, { x: 2960, y: 175, to: 'moon', tx: 930, ty: 130 }, { x: 1190, y: 345, to: 'gallery', tx: 2870 }],
    spawns: [['shade', 6, 300, 3100], ['brine', 6, 300, 3100], ['chime', 1, 220, 440, null, 345], ['chime', 1, 1080, 1300, null, 345], ['chime', 1, 1940, 2160, null, 345], ['chime', 1, 2800, 3020, null, 345], ['fox', 4, 400, 3000, null, 430], ['salve', 2, 600, 2800], ['cinder', 3, 500, 2900, null, 430]] },
  // Crossings. pits: spans of the floor under deep water. A hero who falls in comes back to the last bank they stood on (game.js: washed).
  // Millrace Stones: the first crossing. The low line asks for plain jumps onto narrow stones.
  // The high line asks for a dash, and its last stone for the dash, the jump and the second dash.
  race: { name: 'Millrace Stones', w: 2600, wild: 5, theme: 'meadow', tune: 'meadow', pits: [[300, 2300]],
    plats: [[360,345,60],[530,345,60],[680,260,60],[860,260,50],[1020,345,60],[1190,345,240],[1540,345,60],[1690,260,60],[1870,260,50],[2030,345,60],[2180,345,50],
      [990,175,50],[1240,175,60],[1540,90,60]],
    ropes: [], chests: [{ id: 'race1', x: 1270, y: 175, t: 2, dash: 1 }, { id: 'race2', x: 1570, y: 90, t: 3, dash: 2 }],
    portals: [{ x: 70, to: 'downs', tx: 1000, ty: 345 }, { x: 2530, to: 'hollow', tx: 1620, ty: 345 }],
    spawns: [['beetle', 2, 1220, 1400, null, 345], ['owl', 4, 500, 2100]] }, // the banks stay quiet: a hero who fell needs the breath
  // Sunken Gallery: an old mine between the ridge and the tide, which took its floor. The low line asks for a dash at every other gap.
  // The high line starts from the tallest stone and asks twice for the dash, the jump and the second dash.
  // sinks: a span of the deep water that is a way down. A hero who falls in there arrives in another map and pays nothing.
  gallery: { name: 'Sunken Gallery', w: 3000, wild: 18, theme: 'depths', tune: 'cave', pits: [[280, 2720]], sinks: [{ x0: 660, x1: 760, to: 'tidewell', tx: 160 }],
    plats: [[350,345,70],[600,345,60],[760,260,60],[1010,260,50],[1170,175,60],[1400,260,70],[1590,345,200],[1980,345,60],[2140,260,50],[2380,260,60],[2550,345,60],
      [1640,175,60],[870,90,50],[520,90,60]],
    ropes: [], chests: [{ id: 'gallery1', x: 1670, y: 175, t: 4, dash: 1 }, { id: 'gallery2', x: 550, y: 90, t: 5, dash: 2 }],
    portals: [{ x: 70, to: 'ridge', tx: 1050, ty: 345 }, { x: 2930, to: 'flats', tx: 1190, ty: 345 }],
    spawns: [['crag', 2, 1620, 1760, null, 345], ['moth', 4, 400, 2600], ['wisp', 2, 900, 2300]] },
  // The Tidewell: the level under the Gallery, where the tide comes in. No road leads here and no map shows it before the hero has found it (hidden).
  // An island stands between its two waters. The island is quiet. The far bank is not: a Giant keeps the best chest.
  tidewell: { name: 'The Tidewell', w: 2400, wild: 18, theme: 'tidewell', tune: 'cave', hidden: true, pits: [[400, 1000], [1400, 2000]],
    plats: [[470,345,60],[710,345,60],[870,260,60],[1470,345,60],[1640,260,60],[1890,260,50],
      [1100,175,60],[2190,175,60]],
    ropes: [], chests: [{ id: 'tidewell1', x: 1130, y: 175, t: 4, dash: 1 }, { id: 'tidewell2', x: 2220, y: 175, t: 5, dash: 2 }],
    portals: [{ x: 2330, to: 'gallery', tx: 150 }],
    spawns: [['shade', 4, 450, 1950], ['brine', 3, 450, 1950], ['foam', 3, 2040, 2300, null, 430], ['brine', 1, 2050, 2330, null, 250, true]] },
  // The Drowned Vein: the rooms of a dungeon (encounters.js: DUNGEONS). room: the dungeon it belongs to. A room is no place on the map and never on the travel list.
  // door: the way on. It is sealed until the room is clear, unless the room says clear: false. Monsters take the level of the run.
  // waves: more rows of foes, one list per wave. Each comes in when the wave before it is down, and the door waits for the last.
  vein1: { name: 'The Adit', w: 1600, theme: 'vein', tune: 'cave', room: 'vein',
    plats: [[300,345,220],[640,260,200],[980,345,240],[1260,260,180]], ropes: [],
    portals: [{ x: 1530, to: 'vein2', tx: 130, door: true }],
    spawns: [['crag', 4, 500, 1400, null, 430], ['moth', 3, 500, 1400], ['spore', 1, 660, 820, null, 260], ['bulwark', 2, 600, 1300, null, 430]],
    waves: [[['cinder', 2, 600, 1400, null, 430], ['crag', 3, 500, 1400, null, 430], ['wisp', 2, 600, 1400]]] },
  // The crossing room. Its door is open: the water is the lock. A fall goes back to the last bank.
  vein2: { name: 'The Flooded Drift', w: 2200, theme: 'vein', tune: 'cave', room: 'vein', clear: false, pits: [[280, 1920]],
    plats: [[350,345,70],[530,260,60],[780,260,50],[950,345,60],[1120,345,150],[1450,345,50],[1600,260,60],[1790,345,60]], ropes: [],
    portals: [{ x: 2130, to: 'vein3', tx: 130, door: true }],
    spawns: [['wisp', 2, 700, 1700], ['moth', 2, 500, 1800]] },
  vein3: { name: 'The Crystal Gallery', w: 1700, theme: 'vein', tune: 'cave', room: 'vein',
    plats: [[280,345,200],[560,260,180],[820,175,200],[1100,260,180],[1360,345,200]], ropes: [],
    portals: [{ x: 1630, to: 'vein6', tx: 130, door: true }],
    spawns: [['spore', 1, 580, 720, null, 260], ['spore', 1, 840, 1000, null, 175], ['spore', 1, 1120, 1260, null, 260], ['crag', 4, 500, 1500, null, 430], ['wisp', 2, 600, 1400], ['salve', 1, 700, 1300], ['cinder', 2, 600, 1400, null, 430]],
    waves: [[['bulwark', 2, 600, 1400, null, 430], ['moth', 3, 500, 1500], ['salve', 1, 700, 1300]],
      [['cinder', 3, 600, 1400, null, 430], ['spore', 1, 580, 720, null, 260], ['spore', 1, 1120, 1260, null, 260], ['wisp', 2, 600, 1400]]] },
  // The second crossing is longer, most of its gaps ask for the dash, and two Sporecaps hold the wide ledges.
  vein6: { name: 'The Pump Hall', w: 2400, theme: 'vein', tune: 'cave', room: 'vein', clear: false, pits: [[280, 2120]],
    plats: [[340,345,60],[580,345,60],[760,260,120],[1060,260,50],[1230,345,140],[1550,345,60],[1730,260,60],[1930,345,60]], ropes: [],
    portals: [{ x: 2330, to: 'vein4', tx: 130, door: true }],
    spawns: [['spore', 1, 800, 840, null, 260], ['spore', 1, 1270, 1330, null, 345], ['wisp', 3, 700, 1900], ['moth', 2, 500, 2000]] },
  vein4: { name: 'The Sump', w: 1400, theme: 'vein', tune: 'cave', room: 'vein',
    plats: [[300,345,200],[600,260,200],[900,345,200]], ropes: [],
    portals: [{ x: 1330, to: 'vein7', tx: 130, door: true }],
    spawns: [['crag', 3, 500, 1200, null, 430], ['bulwark', 2, 500, 1200, null, 430], ['moth', 3, 500, 1200], ['salve', 1, 600, 1100]],
    waves: [[['diver', 1, 1100, 1100, null, 430]]] }, // the Bell Diver comes up when the room is quiet
  // The last room before the Heart. Two Salve Moths mend the Giant: they go first.
  vein7: { name: 'The Lode', w: 1500, theme: 'vein', tune: 'cave', room: 'vein',
    plats: [[300,345,200],[650,260,200],[1000,345,200]], ropes: [],
    portals: [{ x: 1430, to: 'vein5', tx: 130, door: true }],
    spawns: [['bulwark', 1, 700, 900, null, 430, true], ['salve', 2, 600, 1200]],
    waves: [[['cinder', 3, 500, 1300, null, 430], ['wisp', 2, 600, 1200]],
      [['crag', 4, 500, 1300, null, 430], ['spore', 1, 690, 810, null, 260], ['moth', 3, 500, 1300]]] },
  // The last room has the floor and ledges of Crystal Depths, because the Golem's rite is laid out for them. Its door leads out.
  vein5: { name: 'The Heart of the Vein', w: 1400, theme: 'vein', tune: 'cave', room: 'vein',
    plats: [[240,345,220],[940,345,220]], ropes: [],
    portals: [{ x: 1330, to: 'cave', tx: 2080, ty: 260, door: true }],
    spawns: [['golem', 1, 800, 1000], ['crag', 2, 400, 1300]] },
  // The Bellfoundry: the second dungeon. Warm kilns on one side, cold quench rooms on the other, meeting in the Casting Hall.
  forge1: { name: 'The Charcoal Yard', w: 1700, theme: 'foundryWarm', tune: 'wood', room: 'foundry',
    plats: [[300,345,220],[640,260,200],[980,345,240],[1280,260,180]], ropes: [],
    portals: [{ x: 1630, to: 'forge2', tx: 130, door: true }],
    spawns: [['fox', 5, 500, 1500, null, 430], ['cinder', 3, 600, 1400, null, 430], ['bulwark', 2, 600, 1400, null, 430]],
    waves: [[['boar', 3, 500, 1500, null, 430], ['cinder', 3, 600, 1400, null, 430], ['wisp', 2, 600, 1400]]] },
  forge2: { name: 'The Cold Store', w: 1700, theme: 'foundryCold', tune: 'ridge', room: 'foundry',
    plats: [[280,345,200],[560,260,180],[820,175,200],[1100,260,180],[1360,345,200]], ropes: [],
    portals: [{ x: 1630, to: 'forge3', tx: 130, door: true }],
    spawns: [['rime', 4, 500, 1500, null, 430], ['snowpuff', 3, 600, 1400, null, 430], ['floe', 2, 600, 1400]],
    waves: [[['glasscrag', 2, 600, 1400, null, 430], ['sleet', 2, 600, 1400], ['rime', 3, 500, 1500, null, 430]]] },
  // The crossing: the meltwater that cools the bells. Floes and Sleet Wisps hold the air over it.
  forge3: { name: 'The Sluice', w: 2400, theme: 'foundryCold', tune: 'ridge', room: 'foundry', clear: false, pits: [[280, 2120]],
    plats: [[340,345,60],[580,345,50],[760,260,60],[1000,260,50],[1180,345,120],[1480,345,50],[1660,260,60],[1900,260,50],[2020,345,50]], ropes: [],
    portals: [{ x: 2330, to: 'forge4', tx: 130, door: true }],
    spawns: [['floe', 3, 600, 1900], ['sleet', 2, 700, 2000]] },
  // Both sides meet here. Two Salve Moths mend the Giant: they go first.
  forge4: { name: 'The Mould Floor', w: 1600, theme: 'foundryWarm', tune: 'wood', room: 'foundry',
    plats: [[300,345,200],[650,260,220],[1020,345,200]], ropes: [],
    portals: [{ x: 1530, to: 'forge5', tx: 130, door: true }],
    spawns: [['boar', 1, 700, 900, null, 430, true], ['salve', 2, 600, 1200]],
    waves: [[['cinder', 4, 500, 1400, null, 430], ['fox', 3, 500, 1400, null, 430]],
      [['glasscrag', 2, 600, 1300, null, 430], ['rime', 3, 500, 1400, null, 430], ['floe', 2, 600, 1300]]] },
  // The twins stand at the two ends, 700 apart: the way between them is the fight. Its door leads out.
  forge5: { name: 'The Casting Hall', w: 1500, theme: 'foundryHall', tune: 'boss', room: 'foundry',
    plats: [[480,345,200],[820,345,200]], ropes: [],
    portals: [{ x: 1430, to: 'thicket', tx: 1500, door: true }],
    spawns: [['scald', 1, 400, 400]] },
  // The First Hearth: the third dungeon, near the summit of Starfall Crags.
  roost1: { name: 'The Ash Stair', w: 1800, theme: 'ridge', tune: 'ridge', room: 'roost',
    plats: [[280,345,180],[540,260,180],[800,175,220],[1110,260,180],[1380,345,220]], ropes: [],
    portals: [{ x: 1730, to: 'roost2', tx: 130, door: true }],
    spawns: [['cinder', 5, 500, 1600, null, 430], ['boar', 3, 600, 1500, null, 430], ['wisp', 3, 600, 1500]],
    waves: [[['glasscrag', 2, 700, 1400, null, 430], ['fox', 4, 500, 1600, null, 430], ['salve', 1, 700, 1400]]] },
  // beacons: [x, y] in the order they have to be lit. burn: seconds a flame lasts. The next one has to be lit before it dies, or the walk starts again.
  roost2: { name: 'The Beacon Walk', w: 2000, theme: 'peak', tune: 'ridge', room: 'roost', burn: 6,
    plats: [[280,345,180],[540,260,170],[790,175,170],[1060,260,170],[1330,175,160],[1580,90,180]], ropes: [],
    beacons: [[370,345],[875,175],[1145,260],[1670,90]],
    portals: [{ x: 1930, to: 'roost3', tx: 130, door: true }],
    spawns: [['floe', 3, 600, 1700], ['sleet', 2, 700, 1700], ['rime', 3, 500, 1700, null, 430]] },
  roost3: { name: 'The Broken Span', w: 2400, theme: 'ridge', tune: 'ridge', room: 'roost', clear: false, pits: [[280, 2120]],
    plats: [[340,345,60],[560,260,60],[785,175,50],[1020,260,50],[1180,345,120],[1460,260,50],[1670,175,60],[1920,260,50]], ropes: [],
    portals: [{ x: 2330, to: 'roost4', tx: 130, door: true }],
    spawns: [['floe', 2, 600, 1800], ['sleet', 2, 700, 2000], ['wisp', 2, 800, 1700]] },
  roost4: { name: 'The Cinder Nest', w: 1600, theme: 'peak', tune: 'ridge', room: 'roost',
    plats: [[260,345,200],[620,260,320],[1120,345,200]], ropes: [],
    portals: [{ x: 1530, to: 'roost5', tx: 130, door: true }],
    spawns: [['glasscrag', 1, 700, 900, null, 430, true], ['salve', 2, 600, 1200]],
    waves: [[['cinder', 6, 500, 1400, null, 430], ['wisp', 2, 600, 1300]],
      [['boar', 3, 500, 1400, null, 430], ['bulwark', 2, 600, 1300, null, 430], ['sleet', 3, 600, 1300]]] },
  // Two low ledges, one on each side: the cinders burn the floor, and the fire wall burns everything.
  roost5: { name: 'The Hearthstone', w: 1400, theme: 'peak', tune: 'boss', room: 'roost',
    plats: [[300,345,200],[900,345,200]], ropes: [],
    portals: [{ x: 1330, to: 'crags', tx: 1110, ty: -675, door: true }],
    spawns: [['dragon', 1, 1180, 1180]] },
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
  vein: { sky: ['#091328','#09333c','#197377'], far: 'cave', farCol: '#112836', midCol: '#16444b', fog: '39,123,120', tree: 'crystal', roof: '#0b1928', tile: 'stone', grass: '#bd8959', dirt: '#2e2b3e', stone: '#755155', ambient: 'mote' },
  foundryWarm: { sky: ['#140a10','#2d141a','#58231c'], far: 'cave', farCol: '#241219', midCol: '#381b20', fog: '188,78,36', tree: 'rock', roof: '#170c12', tile: 'stone', grass: '#d48244', dirt: '#2c1e26', stone: '#5e3c3c', ambient: 'ember' },
  foundryCold: { sky: ['#071222','#102744','#1e466a'], far: 'cave', farCol: '#10233a', midCol: '#193554', fog: '84,168,214', tree: 'rock', roof: '#0a182b', tile: 'stone', grass: '#a8dcf0', dirt: '#203049', stone: '#486284', ambient: 'snow' },
  foundryHall: { sky: ['#161022','#261c36','#3a2a46'], far: 'cave', farCol: '#1f182e', midCol: '#2e243e', fog: '112,98,136', tree: 'rock', roof: '#120d1c', tile: 'stone', grass: '#c4a17a', dirt: '#242034', stone: '#524964', ambient: 'foundry' },
  depths: { sky: ['#08131f', '#0f2a3a', '#17384c'], far: 'cave', farCol: '#0f2836', midCol: '#173a4d', fog: '30,90,110', tree: 'crystal', roof: '#0b1c28', tile: 'stone', grass: '#5a9aac', dirt: '#243f52', stone: '#34586c', ambient: 'mote' },
  tidewell: { sky: ['#030b17', '#071c30', '#0c364b'], far: 'cave', farCol: '#071b2d', midCol: '#0b2d42', fog: '16,96,130', tree: 'tide', roof: '#04101e', tile: 'stone', grass: '#3b9aa8', dirt: '#142d42', stone: '#224960', ambient: 'drip' },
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
