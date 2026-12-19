'use strict';
// Leafbound equipment catalog, snapshot drop-level scaling, affixes, passives, source-gated loot, salvaging, attuning and masterwork crafting.

const GEAR_SOURCES = {
  world:   { name: 'Field Drop',   color: '#6ee7b7', note: 'Drops from monsters in the wild.' },
  boss:    { name: 'Boss Only',    color: '#fb7185', note: 'Drops only from bosses.' },
  dungeon: { name: 'Dungeon Only', color: '#5eead4', note: 'Drops only inside dungeons.' },
  chest:   { name: 'Chest Only',   color: '#fcd34d', note: 'Found only in treasure chests.' },
  craft:   { name: 'Craft Only',   color: '#f59e0b', note: 'Forged only. Never drops.' },
  quest:   { name: 'Keepsake',     color: '#f0abfc', note: 'Earned once, from a quest. Grows with your level.' },
  shop:    { name: 'Shop',         color: '#cbd5e1', note: 'Sold in town shops or forged plain.' },
};

const GEAR_PASSIVES = {
  bossWard:    { name: 'Stoneward',     desc: 'Take 12% less damage from bosses.' },
  skillHaste:  { name: 'Resonant',      desc: '-10% skill cooldowns.' },
  critMana:    { name: 'Sparkstrike',   desc: 'Critical hits restore 3 MP.' },
  chillBane:   { name: 'Shatteredge',   desc: '+18% damage vs stunned or frozen foes.' },
  dodgeEdge:   { name: 'Slipstream',    desc: '+20% damage on X after a dodge.' },
  fortune:     { name: 'Gilded Luck',   desc: '+25% coins from monsters.' },
  skyStrike:   { name: 'Cloudborn',     desc: '+15% damage while airborne.' },
  backBite:    { name: 'Shadowfang',    desc: '+20% back attack damage.' },
  vamp:        { name: 'Lifedrinker',   desc: 'Kills restore 3% max HP.' },
  masterCraft: { name: 'Masterwork',    desc: '+8% attack and +8% max HP.' },
  firstStrike: { name: 'Ambush',        desc: '+18% damage vs foes above 75% HP.' },
  ironWill:    { name: 'Bastion',       desc: 'Take 10% less damage from hits.' },
  tonicBoost:  { name: 'Alchemist',     desc: 'Tonics restore +15% more HP and MP.' },
  thorns:      { name: 'Spiked Guard',  desc: 'Taking or blocking a hit strikes back for 80% ATK.' },
  execute:     { name: 'Finisher',      desc: '+22% damage vs foes below 35% HP.' },
  swiftCast:   { name: 'Spellweaver',   desc: '+12% skill damage.' },
  venomCoat:   { name: 'Venom Coat',    desc: 'Hits stack Poison (3x DoT; toxic burst on death).' },
  earthBreak:  { name: 'Stonebreaker',  desc: '+35% damage vs shells/wards; heavy & crit hits cause Stone Tremor.' },
  holyMark:    { name: 'Solar Brand',   desc: 'Hits brand foes (+22% next hit & heal 2% HP, 2s CD).' },
};

// Rolled secondary stats on Fine+ gear. Values scale linearly with snapshot ilvl and rarity.
const AFFIXES = {
  atk:      { label: 'ATK',        fmt: v => `+${v} ATK`,           base: 2,  per: 0.45, slots: ['weapon', 'charm', 'hat'] },
  def:      { label: 'DEF',        fmt: v => `+${v} DEF`,           base: 1,  per: 0.25, slots: ['armor', 'hat', 'charm'] },
  hp:       { label: 'Max HP',     fmt: v => `+${v} HP`,            base: 10, per: 2.8,  slots: ['armor', 'hat', 'charm'] },
  mp:       { label: 'Max MP',     fmt: v => `+${v} MP`,            base: 6,  per: 1.1,  slots: ['hat', 'charm', 'weapon'] },
  crit:     { label: 'Crit',       fmt: v => `+${v}% Crit`,         base: 2,  per: 0.14, slots: ['weapon', 'charm', 'hat'] },
  spdPct:   { label: 'Speed',      fmt: v => `+${v}% Speed`,        base: 2,  per: 0.12, slots: ['armor', 'charm', 'hat'] },
  dmgPct:   { label: 'Damage',     fmt: v => `+${v}% Damage`,       base: 2,  per: 0.16, slots: ['weapon', 'charm'] },
  aspdPct:  { label: 'Atk Speed',  fmt: v => `+${v}% Atk Speed`,    base: 3,  per: 0.16, slots: ['weapon', 'charm'] },
  backPct:  { label: 'Back Atk',   fmt: v => `+${v}% Back Atk`,     base: 4,  per: 0.28, slots: ['weapon', 'charm', 'hat'] },
  skillPct: { label: 'Skill Dmg',  fmt: v => `+${v}% Skill Dmg`,    base: 3,  per: 0.20, slots: ['weapon', 'hat', 'charm'] },
  coinPct:  { label: 'Coins',      fmt: v => `+${v}% Coins`,        base: 5,  per: 0.35, slots: ['charm', 'hat', 'armor'] },
  leech:    { label: 'HP/Kill',    fmt: v => `+${v}% HP/Kill`,      base: 1,  per: 0.06, slots: ['weapon', 'armor'] },
  resist:   { label: 'Elem Resist', fmt: v => `+${v}% Elemental Resist`, base: 4, per: 0.12, slots: ['armor', 'hat', 'charm'] },
  mpKill:   { label: 'MP/Kill',    fmt: v => `+${v} MP/Kill`,       base: 1,  per: 0.08, slots: ['hat', 'charm'] },
};
const AFFIX_KEYS = Object.keys(AFFIXES);

// Unique named equipment pieces across 6 acquisition sources.
// pal: [primary, accent, trim]. look: hero armor sprite index (0-5 base, 9-16 named outfits).
// el: the element it was made with (elements.js). style: icon silhouette drawn by scene.js. mat: regional material returned on salvage.
const GEAR_CATALOG = {
  // ---------- WORLD / BIOME FIELD DROPS (16 pieces: 4 per slot) ----------
  meadow_edge:       { s: 'weapon', src: 'world', minLvl: 1,  maxLvl: 14, name: 'Cloverleaf Edge',     style: 'leafblade',    pal: ['#8ee070', '#3d9956', '#ffe484'], biomes: ['meadow', 'downs', 'race'], mat: 'fuzz', power: 1.02 },
  bramble_fang:      { s: 'weapon', src: 'world', minLvl: 6,  maxLvl: 22, name: 'Bramblethorn Fang',   style: 'thornblade',   pal: ['#64c466', '#2c6b3a', '#e8f59a'], biomes: ['wood', 'hollow', 'watch'], mat: 'thornbit', power: 1.03 },
  glowstone_cleaver: { s: 'weapon', src: 'world', minLvl: 11, maxLvl: 32, name: 'Glowstone Cutter',    style: 'crystalblade', pal: ['#7fe3ff', '#4b68b8', '#e5ffff'], biomes: ['cave', 'shafts', 'moon', 'amber'], mat: 'ore', power: 1.04 },
  rimeglass_reaver:  { s: 'weapon', el: 'water', src: 'world', minLvl: 28, maxLvl: 60, name: 'Rimeglass Reaver',    style: 'frostblade',   pal: ['#c6f4ff', '#4e84d8', '#ffffff'], biomes: ['rise', 'packrun', 'glass', 'crags', 'stair', 'nave'], mat: 'rimefang', power: 1.05 },

  bumble_jerkin:     { s: 'armor',  src: 'world', minLvl: 1,  maxLvl: 12, name: 'Bumbleweave Jerkin',  style: 'tunic',        pal: ['#ffcf48', '#8f592c', '#fff4b8'], look: 1, biomes: ['meadow', 'downs'], mat: 'fuzz', power: 1.02 },
  carapace_vest:     { s: 'armor',  src: 'world', minLvl: 4,  maxLvl: 18, name: 'Carapace Brigandine', style: 'scale',        pal: ['#4eb862', '#265c42', '#b9f59d'], look: 2, biomes: ['meadow', 'wood', 'hollow', 'race'], mat: 'shell', power: 1.03 },
  mothsilk_coat:     { s: 'armor',  src: 'world', minLvl: 10, maxLvl: 30, name: 'Mothsilk Coat',       style: 'robe',         pal: ['#e8d89c', '#6e529e', '#fff6d4'], look: 3, biomes: ['cave', 'shafts', 'moon', 'flats', 'grove'], mat: 'dust', power: 1.04 },
  emberpelt_mail:    { s: 'armor', el: 'fire',  src: 'world', minLvl: 15, maxLvl: 60, name: 'Emberpelt Hauberk',   style: 'plate',        pal: ['#e86838', '#7a2c38', '#ffd278'], look: 4, biomes: ['amber', 'ridge', 'thicket', 'steps', 'stair', 'nave', 'rise', 'packrun', 'glass', 'crags'], mat: 'bristle', power: 1.05 },

  hoot_cap:          { s: 'hat',    src: 'world', minLvl: 6,  maxLvl: 22, name: 'Hootfeather Cap',     style: 'feathercap',   pal: ['#b57e46', '#5e3c28', '#ffe49e'], biomes: ['wood', 'hollow', 'watch', 'meadow', 'downs'], mat: 'plume', power: 1.03 },
  spore_cowl:        { s: 'hat',    src: 'world', minLvl: 10, maxLvl: 28, name: 'Sporecap Cowl',       style: 'hood',         pal: ['#8562d6', '#3d286b', '#9ff3ff'], biomes: ['cave', 'shafts', 'moon', 'grove'], mat: 'dust', power: 1.04 },
  gale_visor:        { s: 'hat',    src: 'world', minLvl: 16, maxLvl: 42, name: 'Galeplume Visor',     style: 'helm',         pal: ['#7ee8df', '#326a82', '#ffffff'], biomes: ['ridge', 'steps', 'amber', 'thicket', 'flats', 'gallery'], mat: 'feather', power: 1.05 },
  frostwolf_hood:    { s: 'hat',    src: 'world', minLvl: 30, maxLvl: 60, name: 'Frostwolf Fur Hood',  style: 'hood',         pal: ['#b5e8ff', '#3a4f8a', '#ffffff'], biomes: ['rise', 'packrun', 'glass', 'crags', 'stair', 'nave'], mat: 'rimefang', power: 1.06 },

  amber_dew:         { s: 'charm',  src: 'world', minLvl: 1,  maxLvl: 18, name: 'Amber Dewdrop',       style: 'pendant',      pal: ['#ffb648', '#9c4c24', '#fff2b0'], biomes: ['meadow', 'wood', 'amber', 'downs', 'race'], mat: 'nectar', power: 1.02 },
  firefly_jar:       { s: 'charm',  src: 'world', minLvl: 8,  maxLvl: 26, name: 'Firefly Lantern',     style: 'lantern',      pal: ['#d8ff7a', '#4a7a38', '#fffce0'], biomes: ['wood', 'hollow', 'grove', 'watch'], mat: 'dust', power: 1.03 },
  crag_shard:        { s: 'charm',  src: 'world', minLvl: 12, maxLvl: 36, name: 'Crag Crystal Shard',  style: 'crystal',      pal: ['#7fe3ff', '#3c4c7a', '#e6ffff'], biomes: ['cave', 'shafts', 'moon', 'gallery', 'tidewell'], mat: 'ore', power: 1.04 },
  storm_brooch:      { s: 'charm',  src: 'world', minLvl: 18, maxLvl: 60, name: 'Stormfeather Brooch', style: 'brooch',       pal: ['#8fe3df', '#3b5880', '#ffea94'], biomes: ['ridge', 'steps', 'flats', 'thicket', 'stair', 'nave', 'rise', 'packrun', 'glass', 'crags'], mat: 'feather', power: 1.05 },

  // 3-Element Reuse Pilot field drops (Poison, Earth, Holy) reusing existing gear icon silhouettes.
  venom_fang:        { s: 'weapon', el: 'poison', src: 'world', minLvl: 10, maxLvl: 32, name: 'Venomthorn Fang',     style: 'thornblade',   pal: ['#7ef248', '#3a2254', '#d8ff96'], biomes: ['wood', 'hollow', 'thicket', 'flats'], passive: 'venomCoat', mat: 'thornbit', power: 1.06 },
  earth_maul:        { s: 'weapon', el: 'earth', src: 'world', minLvl: 16, maxLvl: 42, name: 'Terracrag Breaker',   style: 'crystalblade', pal: ['#d99246', '#4a2b1c', '#ffe29c'], biomes: ['shafts', 'ridge', 'steps'], passive: 'earthBreak', mat: 'ore', power: 1.07 },
  earth_plate:       { s: 'armor', el: 'earth',  src: 'world', minLvl: 18, maxLvl: 46, name: 'Shalebound Plate',    style: 'crystalplate', pal: ['#9a6c4c', '#45291c', '#d99246'], look: 18, biomes: ['shafts', 'ridge', 'steps'], passive: 'ironWill', mat: 'bristle', power: 1.07 },
  holy_blade:        { s: 'weapon', el: 'holy', src: 'world', minLvl: 18, maxLvl: 52, name: 'Dawncrest Sabre',     style: 'sunblade',     pal: ['#ffe87a', '#9c601c', '#ffffff'], biomes: ['amber', 'watch', 'steps', 'crags'], passive: 'holyMark', mat: 'feather', power: 1.08 },

  // ---------- BOSS-ONLY DROPS (18 pieces across all 9 bosses — NEVER drop from mobs, chests, or shop) ----------
  golem_cleaver:     { s: 'weapon', el: 'earth', src: 'boss', boss: 'golem',    minLvl: 15, name: 'Crystalheart Cleaver', style: 'crystalblade', pal: ['#7cf0ff', '#2c5478', '#ffffff'], passive: 'chillBane', mat: 'ore', power: 1.12 },
  golem_bulwark:     { s: 'armor', el: 'earth',  src: 'boss', boss: 'golem',    minLvl: 15, name: 'Quakebound Bulwark',   style: 'crystalplate', pal: ['#8ea2b8', '#2c465e', '#7fe3ff'], look: 14, passive: 'bossWard', mat: 'ore', power: 1.12 },
  golem_visor:       { s: 'hat',    src: 'boss', boss: 'golem',    minLvl: 15, name: 'Monolith Visor',       style: 'helm',         pal: ['#9aa6b8', '#30435c', '#7fe3ff'], passive: 'thorns', mat: 'ore', power: 1.10 },

  ram_hornblade:     { s: 'weapon', el: 'spark', src: 'boss', boss: 'ram',      minLvl: 25, name: 'Tempest Hornblade',    style: 'stormblade',   pal: ['#ffd648', '#3c4478', '#fff8c4'], passive: 'execute', mat: 'feather', power: 1.13 },
  ram_crown:         { s: 'hat',    src: 'boss', boss: 'ram',      minLvl: 25, name: 'Stormcrown Crest',     style: 'horncrown',    pal: ['#e8b93a', '#353e66', '#fff6bd'], passive: 'swiftCast', mat: 'feather', power: 1.12 },
  ram_sigil:         { s: 'charm',  src: 'boss', boss: 'ram',      minLvl: 25, name: 'Thunderhoof Sigil',    style: 'sigil',        pal: ['#ffe05c', '#453c78', '#ffffff'], passive: 'skyStrike', mat: 'feather', power: 1.11 },

  peal_bell:         { s: 'charm',  src: 'boss', boss: 'peal',     minLvl: 24, name: 'Belltongue Charm',     style: 'bell',         pal: ['#f5c445', '#874c24', '#fff5b8'], passive: 'fortune', mat: 'nectar', power: 1.10 },
  peal_tunic:        { s: 'armor',  src: 'boss', boss: 'peal',     minLvl: 24, name: 'Grovewarden Coat',     style: 'coat',         pal: ['#4ca862', '#265c42', '#ffd86b'], look: 10, passive: 'vamp', mat: 'nectar', power: 1.10 },

  blackwake_helm:    { s: 'hat', src: 'boss', boss: 'kraken', minLvl: 55, name: 'Crown of the Deep', style: 'goggles', pal: ['#ac71fa', '#382455', '#77ffe2'], passive: 'ironWill', mat: 'chimebit', power: 1.13 },
  chart_mantle:      { s: 'armor', src: 'boss', boss: 'chartwick', minLvl: 55, name: "Wick's Oilskin", style: 'robe', pal: ['#eb6358', '#342254', '#ffcb6e'], look: 11, passive: 'dodgeEdge', mat: 'chimebit', power: 1.11 },
  harbor_blade:      { s: 'weapon', el: 'water', src: 'boss', boss: 'harbor', minLvl: 55, name: 'Breakwater', style: 'waveblade', pal: ['#f19a45', '#21506a', '#7df8f4'], passive: 'chillBane', mat: 'ore', power: 1.13 },
  lens_helm:         { s: 'hat', src: 'dungeon', dungeon: 'light', minLvl: 55, name: 'Fresnel Visor', style: 'goggles', pal: ['#f0c16b', '#315591', '#70ffef'], mat: 'ore', power: 1.08 },
  wick_edge:         { s: 'weapon', el: 'fire', src: 'boss', boss: 'wick',     minLvl: 32, name: "Lanternkeeper's Edge", style: 'flameblade',   pal: ['#ff9d42', '#2b3d78', '#92f4ff'], passive: 'firstStrike', mat: 'chimebit', power: 1.12 },
  wick_mantle:       { s: 'armor', el: 'fire',  src: 'boss', boss: 'wick',     minLvl: 32, name: 'Wickfire Mantle',      style: 'robe',         pal: ['#3e4a8c', '#1c1d45', '#ffaa4a'], look: 11, passive: 'dodgeEdge', mat: 'chimebit', power: 1.11 },

  vesper_diadem:     { s: 'hat',    src: 'boss', boss: 'vesper',   minLvl: 36, name: 'Tidesong Diadem',      style: 'diadem',       pal: ['#72fff4', '#225978', '#fff5cc'], passive: 'skillHaste', mat: 'chimebit', power: 1.13 },
  vesper_chime:      { s: 'charm',  src: 'boss', boss: 'vesper',   minLvl: 36, name: 'Deepshell Chime',      style: 'bell',         pal: ['#66e8e0', '#1d4c6b', '#ffe696'], passive: 'critMana', mat: 'chimebit', power: 1.13 },

  hoarfang_relic:    { s: 'weapon', el: 'water', src: 'boss', boss: 'hoarfang', minLvl: 50, name: 'Glacierfang Relic',    style: 'frostblade',   pal: ['#d8fbff', '#3a66b8', '#ffffff'], passive: 'chillBane', mat: 'rimefang', power: 1.16 },
  hoarfang_pelt:     { s: 'armor', el: 'water',  src: 'boss', boss: 'hoarfang', minLvl: 50, name: 'Winterking Pelt',      style: 'frostplate',   pal: ['#bfeaff', '#2c417d', '#fff8d4'], look: 12, passive: 'ironWill', mat: 'rimefang', power: 1.16 },

  scald_brand:       { s: 'weapon', el: 'fire', src: 'boss', boss: 'scald',    minLvl: 30, name: 'Twinflame Catalyst',   style: 'flameblade',   pal: ['#ff6e3a', '#781d38', '#ffe680'], passive: 'critMana', mat: 'chimebit', power: 1.13 },
  quench_ward:       { s: 'charm',  src: 'boss', boss: 'quench',   minLvl: 30, name: 'Crucible Ward Ring',   style: 'ring',         pal: ['#7cd8ff', '#2b3e82', '#ffaa58'], passive: 'bossWard', mat: 'rimefang', power: 1.13 },

  dragon_fang:       { s: 'weapon', el: 'fire', src: 'boss', boss: 'dragon',   minLvl: 50, name: 'Auldcinder Fang',      style: 'mythicblade',  pal: ['#ff6838', '#5c1830', '#ffe478'], passive: 'execute', mat: 'bristle', power: 1.18 },
  dragon_crest:      { s: 'hat',    src: 'boss', boss: 'dragon',   minLvl: 50, name: 'Cinderwing Crown',     style: 'horncrown',    pal: ['#ff8a48', '#4d1b30', '#fff0a4'], passive: 'masterCraft', mat: 'bristle', power: 1.17 },

  diver_anchor:      { s: 'weapon', el: 'water', src: 'boss', boss: 'diver',    minLvl: 15, name: 'Sunken Anchorblade',   style: 'waveblade',    pal: ['#e09b48', '#25425e', '#74f5f0'], passive: 'chillBane', mat: 'ore', power: 1.13 },
  diver_helm:        { s: 'hat',    src: 'boss', boss: 'diver',    minLvl: 15, name: 'Diving Bell Helm',     style: 'goggles',      pal: ['#d89144', '#28435c', '#66f2ee'], passive: 'ironWill', mat: 'ore', power: 1.13 },

  // Option A Biome Alpha Hunt exclusive drops
  matriarch_whip:    { s: 'weapon', el: 'poison', src: 'boss', boss: 'matriarch',   minLvl: 20, name: 'Briarqueen Lash',     style: 'thornblade',   pal: ['#e84a68', '#2f7f4e', '#ffe07d'], passive: 'venomCoat', mat: 'thornbit', power: 1.11 },
  broodmother_veil:  { s: 'hat',    src: 'boss', boss: 'broodmother', minLvl: 30, name: 'Gloomwing Diadem',    style: 'diadem',       pal: ['#b284ff', '#312054', '#7fe8ff'], passive: 'swiftCast', mat: 'dust', power: 1.13 },
  ironback_plate:    { s: 'armor', el: 'earth',  src: 'boss', boss: 'ironback',    minLvl: 40, name: 'Ironback Carapace',   style: 'crystalplate', pal: ['#9a6c4c', '#3d241c', '#ff9442'], look: 18, passive: 'earthBreak', mat: 'bristle', power: 1.14 },
  frostclaw_fang:    { s: 'weapon', el: 'water', src: 'boss', boss: 'frostclaw',   minLvl: 50, name: 'Frostclaw Prismblade', style: 'frostblade',  pal: ['#9aeaff', '#284282', '#ffffff'], passive: 'chillBane', mat: 'rimefang', power: 1.16 },

  // ---------- DUNGEON-ONLY DROPS (30 pieces: 24 Named Dungeon Set pieces + 6 Dungeon-Only Relics) ----------
  // Veinwarden Set (The Drowned Vein)
  warden_weapon:     { s: 'weapon', src: 'dungeon', dungeon: 'vein', set: 'warden', minLvl: 15, name: "Veinwarden's Pickblade", style: 'crystalblade', pal: ['#7fe3ff', '#345873', '#ffda88'], mat: 'ore', power: 1.09 },
  warden_armor:      { s: 'armor',  src: 'dungeon', dungeon: 'vein', set: 'warden', minLvl: 15, name: "Veinwarden's Ironclad",  style: 'crystalplate', pal: ['#7fe3ff', '#2a4a63', '#e8b068'], look: 9, mat: 'ore', power: 1.09 },
  warden_hat:        { s: 'hat',    src: 'dungeon', dungeon: 'vein', set: 'warden', minLvl: 15, name: "Veinwarden's Lamphelm",  style: 'helm',         pal: ['#b58250', '#2b3b52', '#7fe3ff'], mat: 'ore', power: 1.09 },
  warden_charm:      { s: 'charm',  src: 'dungeon', dungeon: 'vein', set: 'warden', minLvl: 15, name: "Veinwarden's Seamstone", style: 'crystal',      pal: ['#7fe3ff', '#1c4d66', '#ffffff'], mat: 'ore', power: 1.09 },

  // Tidecaller Set (The Drowned Vein)
  tide_weapon:       { s: 'weapon', el: 'water', src: 'dungeon', dungeon: 'vein', set: 'tide',   minLvl: 15, name: "Tidecaller's Undertow",  style: 'waveblade',    pal: ['#5adde2', '#1b5c78', '#e8ffff'], mat: 'dust', power: 1.09 },
  tide_armor:        { s: 'armor', el: 'water',  src: 'dungeon', dungeon: 'vein', set: 'tide',   minLvl: 15, name: "Tidecaller's Brinecoat", style: 'coat',         pal: ['#5adde2', '#174863', '#fff0a8'], look: 10, mat: 'dust', power: 1.09 },
  tide_hat:          { s: 'hat',    src: 'dungeon', dungeon: 'vein', set: 'tide',   minLvl: 15, name: "Tidecaller's Coral Crest", style: 'diadem',     pal: ['#66f0e8', '#1f5e78', '#ff9e8a'], mat: 'dust', power: 1.09 },
  tide_charm:        { s: 'charm',  src: 'dungeon', dungeon: 'vein', set: 'tide',   minLvl: 15, name: "Tidecaller's Nautilus",  style: 'pendant',      pal: ['#72f7f0', '#1c536e', '#fff5cc'], mat: 'dust', power: 1.09 },

  // Kilnheart Set (The Bellfoundry)
  kiln_weapon:       { s: 'weapon', el: 'fire', src: 'dungeon', dungeon: 'foundry', set: 'kiln', minLvl: 30, name: 'Kilnheart Emberblade',  style: 'flameblade',   pal: ['#ff9a4d', '#732236', '#fff29e'], mat: 'chimebit', power: 1.11 },
  kiln_armor:        { s: 'armor', el: 'fire',  src: 'dungeon', dungeon: 'foundry', set: 'kiln', minLvl: 30, name: 'Kilnheart Slagplate',   style: 'emberplate',   pal: ['#ff8840', '#4f1e30', '#ffe38a'], look: 11, mat: 'chimebit', power: 1.11 },
  kiln_hat:          { s: 'hat',    src: 'dungeon', dungeon: 'foundry', set: 'kiln', minLvl: 30, name: 'Kilnheart Bellows Helm', style: 'horncrown',   pal: ['#f27b38', '#472133', '#ffe588'], mat: 'chimebit', power: 1.11 },
  kiln_charm:        { s: 'charm',  src: 'dungeon', dungeon: 'foundry', set: 'kiln', minLvl: 30, name: 'Kilnheart Cinder Core', style: 'lantern',      pal: ['#ff9a4d', '#6e2330', '#fff7bd'], mat: 'chimebit', power: 1.11 },

  // Coldcast Set (The Bellfoundry)
  cold_weapon:       { s: 'weapon', el: 'water', src: 'dungeon', dungeon: 'foundry', set: 'cold', minLvl: 30, name: 'Coldcast Quenchblade',  style: 'frostblade',   pal: ['#9fdcff', '#2b4387', '#ffffff'], mat: 'rimefang', power: 1.11 },
  cold_armor:        { s: 'armor', el: 'water',  src: 'dungeon', dungeon: 'foundry', set: 'cold', minLvl: 30, name: 'Coldcast Frostmail',    style: 'frostplate',   pal: ['#9fdcff', '#253973', '#e6fbff'], look: 12, mat: 'rimefang', power: 1.11 },
  cold_hat:          { s: 'hat',    src: 'dungeon', dungeon: 'foundry', set: 'cold', minLvl: 30, name: 'Coldcast Rimevisor',    style: 'helm',         pal: ['#b2e6ff', '#2c4180', '#ffffff'], mat: 'rimefang', power: 1.11 },
  cold_charm:        { s: 'charm',  src: 'dungeon', dungeon: 'foundry', set: 'cold', minLvl: 30, name: 'Coldcast Chillseal',    style: 'sigil',        pal: ['#9fdcff', '#283d78', '#ffffff'], mat: 'rimefang', power: 1.11 },

  // Hearthguard Set (The First Hearth)
  ash_weapon:        { s: 'weapon', el: 'fire', src: 'dungeon', dungeon: 'roost',   set: 'ash',  minLvl: 50, name: 'Hearthguard Ashblade',  style: 'mythicblade',  pal: ['#ff7a5c', '#541b2c', '#ffe699'], mat: 'bristle', power: 1.14 },
  ash_armor:         { s: 'armor', el: 'fire',  src: 'dungeon', dungeon: 'roost',   set: 'ash',  minLvl: 50, name: 'Hearthguard Pyremail',  style: 'emberplate',   pal: ['#ff6e4d', '#451a2e', '#ffdd88'], look: 11, mat: 'bristle', power: 1.14 },
  ash_hat:           { s: 'hat',    src: 'dungeon', dungeon: 'roost',   set: 'ash',  minLvl: 50, name: 'Hearthguard Cinderhelm', style: 'horncrown',   pal: ['#ff7a5c', '#4a1e2e', '#fff0a8'], mat: 'bristle', power: 1.14 },
  ash_charm:         { s: 'charm',  src: 'dungeon', dungeon: 'roost',   set: 'ash',  minLvl: 50, name: 'Hearthguard Emberheart', style: 'crystal',     pal: ['#ff7a5c', '#6b2030', '#fff2a6'], mat: 'bristle', power: 1.14 },

  // Galefall Set (The First Hearth)
  gale_weapon:       { s: 'weapon', el: 'wind', src: 'dungeon', dungeon: 'roost',   set: 'gale', minLvl: 50, name: 'Galefall Pinion',       style: 'stormblade',   pal: ['#c6f0a0', '#2b6b5c', '#ffffff'], mat: 'feather', power: 1.14 },
  gale_armor:        { s: 'armor', el: 'wind',  src: 'dungeon', dungeon: 'roost',   set: 'gale', minLvl: 50, name: 'Galefall Windcoat',     style: 'coat',         pal: ['#c6f0a0', '#265c57', '#fff8c2'], look: 10, mat: 'feather', power: 1.14 },
  gale_hat:          { s: 'hat',    src: 'dungeon', dungeon: 'roost',   set: 'gale', minLvl: 50, name: 'Galefall Plume Crest',  style: 'feathercap',   pal: ['#c6f0a0', '#2c6654', '#ffffff'], mat: 'feather', power: 1.14 },
  gale_charm:        { s: 'charm',  src: 'dungeon', dungeon: 'roost',   set: 'gale', minLvl: 50, name: 'Galefall Zephyr Ring',  style: 'ring',         pal: ['#c6f0a0', '#2a6658', '#fffce0'], mat: 'feather', power: 1.14 },

  // Dungeon-Only Non-Set Relics (drop from dungeon Giants, rooms & clears)
  vein_lantern:      { s: 'charm',  src: 'dungeon', dungeon: 'vein',    minLvl: 15, name: "Sump Diver's Lantern",   style: 'lantern',      pal: ['#66edd8', '#294c5e', '#ffe082'], passive: 'tonicBoost', mat: 'ore', power: 1.10 },
  vein_mail:         { s: 'armor',  src: 'dungeon', dungeon: 'vein',    minLvl: 15, name: 'Driftwater Scale',       style: 'scale',        pal: ['#4ab5c4', '#1d3e57', '#c8ffff'], look: 9, passive: 'dodgeEdge', mat: 'ore', power: 1.10 },
  foundry_tongs:     { s: 'weapon', src: 'dungeon', dungeon: 'foundry', minLvl: 30, name: "Bellcaster's Warblade",  style: 'runeblade',    pal: ['#f0a852', '#4a293c', '#ffedb0'], passive: 'backBite', mat: 'chimebit', power: 1.12 },
  foundry_veil:      { s: 'hat',    src: 'dungeon', dungeon: 'foundry', minLvl: 30, name: 'Foundry Smoke Veil',     style: 'hood',         pal: ['#7c639e', '#281f42', '#ff9955'], passive: 'execute', mat: 'chimebit', power: 1.12 },
  roost_beacon:      { s: 'charm',  src: 'dungeon', dungeon: 'roost',   minLvl: 50, name: 'First Flame Relic',      style: 'lantern',      pal: ['#ffbd59', '#6e2332', '#fff9c4'], passive: 'vamp', mat: 'bristle', power: 1.15 },
  roost_aegis:       { s: 'armor',  src: 'dungeon', dungeon: 'roost',   minLvl: 50, name: 'Roostwarden Mantle',     style: 'astralplate',  pal: ['#f29855', '#3b2042', '#fff0b2'], look: 16, passive: 'ironWill', mat: 'feather', power: 1.15 },

  // ---------- CHEST-ONLY TREASURES (12 pieces — ONLY from hidden & parkour Treasure Chests) ----------
  // Standard / Early-Mid Chests (dash 0)
  chest_wayfarer:    { s: 'weapon', src: 'chest', chestTier: 0, minLvl: 3,  name: "Wayfarer's Lucky Blade", style: 'sunblade',     pal: ['#ffd666', '#694a2e', '#ffffff'], passive: 'fortune', mat: 'ore', power: 1.07 },
  chest_compass:     { s: 'charm',  src: 'chest', chestTier: 0, minLvl: 3,  name: 'Gilded Compass Ring',    style: 'compass',      pal: ['#f5c445', '#2a7a62', '#fff5b8'], passive: 'fortune', mat: 'ore', power: 1.07 },
  chest_hollow:      { s: 'hat',    src: 'chest', chestTier: 0, minLvl: 8,  name: 'Hollow Lantern Circlet', style: 'diadem',       pal: ['#ffb84d', '#3e6e48', '#fff4ba'], passive: 'firstStrike', mat: 'dust', power: 1.07 },
  chest_smuggler:    { s: 'armor', el: 'shadow',  src: 'chest', chestTier: 0, minLvl: 8,  name: "Smuggler's Velvet Coat", style: 'coat',         pal: ['#8c4688', '#381e4a', '#ffd978'], look: 15, passive: 'backBite', mat: 'plume', power: 1.07 },

  // Dash-1 Parkour Chests (mid-late)
  chest_skyjumper:   { s: 'hat',    src: 'chest', chestTier: 1, minLvl: 12, name: "Skyjumper's Plume Hat",  style: 'feathercap',   pal: ['#66c8ff', '#2a4a82', '#ffffff'], passive: 'skyStrike', mat: 'feather', power: 1.10 },
  chest_sunbeam:     { s: 'weapon', el: 'holy', src: 'chest', chestTier: 1, minLvl: 12, name: 'Sunbeam Sabre',          style: 'sunblade',     pal: ['#ffe16b', '#b86128', '#ffffff'], passive: 'dodgeEdge', mat: 'dust', power: 1.10 },
  chest_windrunner:  { s: 'armor', el: 'wind',  src: 'chest', chestTier: 1, minLvl: 14, name: "Windrunner's Sash",      style: 'tunic',        pal: ['#4fd4b8', '#1e5c63', '#ffe894'], look: 10, passive: 'skyStrike', mat: 'feather', power: 1.10 },
  chest_locket:      { s: 'charm',  src: 'chest', chestTier: 1, minLvl: 14, name: 'Sunken Vault Locket',    style: 'locket',       pal: ['#5ea8ff', '#26386b', '#ffe58f'], passive: 'tonicBoost', mat: 'ore', power: 1.10 },

  // Dash-2 Summit & Tidewell Secret Chests (endgame / Mythic chance)
  chest_starfall:    { s: 'armor',  src: 'chest', chestTier: 2, minLvl: 20, name: 'Starfall Aegis',         style: 'astralplate',  pal: ['#7c63e6', '#211c52', '#ffe994'], look: 15, passive: 'ironWill', mat: 'chimebit', power: 1.14 },
  chest_dawnchaser:  { s: 'hat',    src: 'chest', chestTier: 2, minLvl: 20, name: "Dawnchaser's Crown",     style: 'crown',        pal: ['#ff9c6e', '#752e4f', '#fff3a8'], passive: 'skillHaste', mat: 'feather', power: 1.14 },
  chest_tidepearl:   { s: 'charm',  src: 'chest', chestTier: 2, minLvl: 20, name: 'Tidewell Pearl Relic',   style: 'pendant',      pal: ['#9efcff', '#1f5c78', '#fff5d6'], passive: 'critMana', mat: 'chimebit', power: 1.14 },
  chest_vaultbreaker:{ s: 'weapon', src: 'chest', chestTier: 2, minLvl: 26, name: "Vaultbreaker's Blade",   style: 'mythicblade',  pal: ['#ffca45', '#522c7a', '#ffffff'], passive: 'execute', mat: 'rimefang', power: 1.15 },

  // ---------- CRAFT-ONLY MASTERWORKS (ONLY forgeable, NEVER drop anywhere!) ----------
  // Craft-Only 4pc Set: Bellsmith
  craft_bell_weapon: { s: 'weapon', src: 'craft', set: 'bellsmith', minLvl: 26, craftR: 3, name: "Bellsmith's Tuning Blade", style: 'runeblade',  pal: ['#f6c453', '#6b3b2e', '#fff7c4'], mat: 'chimebit', power: 1.13,
    recipe: { scrap: 90, coins: 1800, crystals: 1, items: { runespark: 3, chimebit: 3, brass_gear: 2 } } },
  craft_bell_armor:  { s: 'armor',  src: 'craft', set: 'bellsmith', minLvl: 26, craftR: 3, name: "Bellsmith's Brass Plate",  style: 'brassplate', pal: ['#e8ae48', '#5c342b', '#fff0a8'], look: 13, mat: 'bristle', power: 1.13,
    recipe: { scrap: 90, coins: 1800, crystals: 1, items: { runespark: 3, bristle: 3, brass_gear: 2 } } },
  craft_bell_hat:    { s: 'hat',    src: 'craft', set: 'bellsmith', minLvl: 26, craftR: 3, name: "Bellsmith's Forge Goggles", style: 'goggles',   pal: ['#f2bc4e', '#59332a', '#8cf5ff'], mat: 'dust', power: 1.13,
    recipe: { scrap: 80, coins: 1500, crystals: 1, items: { runespark: 3, dust: 4, prism_core: 1 } } },
  craft_bell_charm:  { s: 'charm',  src: 'craft', set: 'bellsmith', minLvl: 26, craftR: 3, name: "Bellsmith's Resonance Seal", style: 'bell',     pal: ['#ffcf56', '#733e29', '#fff8cc'], mat: 'ore', power: 1.13,
    recipe: { scrap: 80, coins: 1500, crystals: 1, items: { runespark: 3, ore: 4, prism_core: 1 } } },

  // Standalone Craft-Only Exclusives (early to Mythic endgame)
  craft_hearthblade: { s: 'weapon', el: 'fire', src: 'craft', minLvl: 10, craftR: 2, name: 'Hearthforged Blade',       style: 'sunblade',    pal: ['#ffad42', '#70322b', '#fff5b8'], passive: 'vamp', mat: 'ore', power: 1.09,
    recipe: { scrap: 24, coins: 400, items: { emberdust: 3, ore: 3, ember_heart: 1 } } },
  craft_thornweave:  { s: 'armor',  src: 'craft', minLvl: 12, craftR: 2, name: 'Thornweave Cuirass',       style: 'scale',       pal: ['#4eb862', '#265c3a', '#e8f59a'], look: 2, passive: 'thorns', mat: 'thornbit', power: 1.09,
    recipe: { scrap: 28, coins: 500, items: { emberdust: 3, thornbit: 3, bark_core: 1 } } },
  craft_owlglass:    { s: 'hat',    src: 'craft', minLvl: 16, craftR: 2, name: 'Owlglass Spectacles',      style: 'goggles',     pal: ['#d9b678', '#52382b', '#98f5ff'], passive: 'firstStrike', mat: 'plume', power: 1.10,
    recipe: { scrap: 36, coins: 700, items: { emberdust: 4, plume: 3, storm_pinion: 1 } } },
  craft_alchemist:   { s: 'charm',  src: 'craft', minLvl: 20, craftR: 2, name: "Alchemist's Tonic Brooch", style: 'brooch',      pal: ['#ff7fa8', '#6b2852', '#fff0b8'], passive: 'tonicBoost', mat: 'nectar', power: 1.10,
    recipe: { scrap: 48, coins: 950, items: { runespark: 2, nectar: 3, venom_gland: 1 } } },
  craft_stormforged: { s: 'weapon', el: 'spark', src: 'craft', minLvl: 34, craftR: 3, name: 'Stormforged Edge',         style: 'stormblade',  pal: ['#8cf2ec', '#2e4e85', '#ffe97a'], passive: 'swiftCast', mat: 'feather', power: 1.14,
    recipe: { scrap: 140, coins: 3600, crystals: 1, items: { voidcore: 2, feather: 5, storm_pinion: 2 } } },
  craft_dragonscale: { s: 'armor', el: 'water', src: 'craft', minLvl: 40, craftR: 3, name: 'Glacierguard Aegis',       style: 'astralplate', pal: ['#94e8ff', '#283d78', '#ffd978'], look: 16, passive: 'bossWard', mat: 'rimefang', power: 1.15,
    recipe: { scrap: 180, coins: 5200, crystals: 1, items: { voidcore: 3, rimefang: 5, glacier_shard: 2, ember_heart: 1 } } },
  craft_astralcrown: { s: 'hat',    src: 'craft', minLvl: 48, craftR: 4, name: 'Astral Crown of Hearthvale', style: 'crown',     pal: ['#ffd659', '#5a2d82', '#ffffff'], passive: 'masterCraft', mat: 'chimebit', power: 1.18,
    recipe: { scrap: 260, coins: 9500, crystals: 4, items: { voidcore: 4, mythicshard: 1, prism_core: 2, abyss_pearl: 2 } } },
  craft_eternity:    { s: 'charm',  src: 'craft', minLvl: 54, craftR: 4, name: 'Eternity Pendulum',        style: 'compass',     pal: ['#ffe169', '#4a2678', '#98ffff'], passive: 'skillHaste', mat: 'rimefang', power: 1.18,
    recipe: { scrap: 320, coins: 12000, horns: 3, items: { voidcore: 5, mythicshard: 2, brass_gear: 2, glacier_shard: 2 } } },
  craft_nightfang:   { s: 'weapon', el: 'shadow', src: 'craft', minLvl: 28, craftR: 3, name: 'Nightfang Dirk',            style: 'thornblade',  pal: ['#a98bff', '#2b1f4a', '#ffd6f2'], passive: 'backBite', mat: 'plume', power: 1.12,
    recipe: { scrap: 100, coins: 2600, crystals: 1, items: { runespark: 4, plume: 4, venom_gland: 2 } } },
  craft_luckybell:   { s: 'charm',  src: 'craft', minLvl: 28, craftR: 3, name: "Merchant's Lucky Bell",     style: 'bell',        pal: ['#ffd45c', '#8a4a24', '#fff6cf'], passive: 'fortune', mat: 'nectar', power: 1.10,
    recipe: { scrap: 90, coins: 4000, items: { runespark: 3, nectar: 3, brass_gear: 1 } } },
  craft_skywatch:    { s: 'hat',    src: 'craft', minLvl: 32, craftR: 3, name: 'Skywatch Circlet',          style: 'diadem',      pal: ['#8fe3df', '#2b5a7c', '#ffffff'], passive: 'skyStrike', mat: 'feather', power: 1.12,
    recipe: { scrap: 110, coins: 3000, crystals: 1, items: { runespark: 4, feather: 4, storm_pinion: 2 } } },
  craft_frostward:   { s: 'armor', el: 'water',  src: 'craft', minLvl: 36, craftR: 3, name: 'Frostward Mail',            style: 'frostplate',  pal: ['#b5e6ff', '#2b3e75', '#ffffff'], look: 12, passive: 'chillBane', mat: 'rimefang', power: 1.13,
    recipe: { scrap: 150, coins: 4200, items: { voidcore: 2, rimefang: 4, glacier_shard: 2 } } },
  // Mythic masterworks: two for each slot. One asks for Crystals and the other for Horns, so neither token blocks a slot.
  craft_dawnbreaker: { s: 'weapon', el: 'holy', src: 'craft', minLvl: 46, craftR: 4, name: 'Dawnbreaker',               style: 'sunblade',    pal: ['#ffe07a', '#a8482a', '#ffffff'], passive: 'execute', mat: 'feather', power: 1.16,
    recipe: { scrap: 280, coins: 11000, crystals: 4, items: { voidcore: 4, mythicshard: 1, ember_heart: 2, storm_pinion: 2 } } },
  craft_stormrend:   { s: 'weapon', el: 'spark', src: 'craft', minLvl: 50, craftR: 4, name: 'Stormrend',                 style: 'stormblade',  pal: ['#8fb4ff', '#39407f', '#ffe97a'], passive: 'critMana', mat: 'bristle', power: 1.16,
    recipe: { scrap: 280, coins: 11000, horns: 3, items: { voidcore: 4, mythicshard: 1, storm_pinion: 2, brass_gear: 2 } } },
  craft_worldroot:   { s: 'armor', el: 'earth',  src: 'craft', minLvl: 46, craftR: 4, name: 'Worldroot Plate',           style: 'crystalplate', pal: ['#7bd96f', '#3a4a2c', '#ffe29c'], look: 17, passive: 'ironWill', mat: 'ore', power: 1.16,
    recipe: { scrap: 280, coins: 10000, crystals: 4, items: { voidcore: 4, mythicshard: 1, bark_core: 2, prism_core: 2 } } },
  craft_duskveil:    { s: 'armor', el: 'shadow',  src: 'craft', minLvl: 50, craftR: 4, name: 'Duskveil Mantle',           style: 'robe',        pal: ['#8a6ce0', '#23194a', '#ffe68c'], look: 15, passive: 'dodgeEdge', mat: 'dust', power: 1.16,
    recipe: { scrap: 280, coins: 10000, horns: 3, items: { voidcore: 4, mythicshard: 1, venom_gland: 2, abyss_pearl: 2 } } },
  craft_stormcrest:  { s: 'hat',    src: 'craft', minLvl: 50, craftR: 4, name: 'Stormcaller Crest',         style: 'horncrown',   pal: ['#9fb8ff', '#39407f', '#ffe97a'], passive: 'swiftCast', mat: 'feather', power: 1.18,
    recipe: { scrap: 280, coins: 10000, horns: 3, items: { voidcore: 4, mythicshard: 1, storm_pinion: 2, glacier_shard: 2 } } },
  craft_hearthheart: { s: 'charm',  src: 'craft', minLvl: 48, craftR: 4, name: 'Heart of Hearthvale',       style: 'locket',      pal: ['#ff7a5c', '#7a2c38', '#fff0b2'], passive: 'vamp', mat: 'nectar', power: 1.18,
    recipe: { scrap: 280, coins: 10000, crystals: 4, items: { voidcore: 4, mythicshard: 1, ember_heart: 2, bark_core: 2 } } },

  // Craft-Only 4pc Pilot Set: Venomweave (Poison) + Holy Sunwarden Mantle
  craft_venom_weapon: { s: 'weapon', el: 'poison', src: 'craft', set: 'venom', minLvl: 18, craftR: 2, name: 'Venomweave Fangblade', style: 'thornblade', pal: ['#7ef248', '#381e54', '#d8ff96'], mat: 'thornbit', power: 1.10,
    recipe: { scrap: 48, coins: 900, items: { emberdust: 4, thornbit: 3, venom_gland: 1 } } },
  craft_venom_armor:  { s: 'armor', el: 'poison',  src: 'craft', set: 'venom', minLvl: 18, craftR: 2, name: 'Venomweave Scale',     style: 'scale',      pal: ['#6be342', '#321c4c', '#c8ff8c'], look: 17, mat: 'shell', power: 1.10,
    recipe: { scrap: 48, coins: 900, items: { emberdust: 4, shell: 3, venom_gland: 1 } } },
  craft_venom_hat:    { s: 'hat',    src: 'craft', set: 'venom', minLvl: 18, craftR: 2, name: 'Venomweave Hood',      style: 'hood',       pal: ['#7ef248', '#381e54', '#b86eff'], mat: 'dust', power: 1.10,
    recipe: { scrap: 42, coins: 750, items: { emberdust: 3, dust: 3, venom_gland: 1 } } },
  craft_venom_charm:  { s: 'charm',  src: 'craft', set: 'venom', minLvl: 18, craftR: 2, name: 'Venomweave Vial',      style: 'lantern',    pal: ['#8ef552', '#3c205c', '#e6ffc0'], mat: 'dust', power: 1.10,
    recipe: { scrap: 42, coins: 750, items: { emberdust: 3, thornbit: 2, venom_gland: 1 } } },
  // Craft-Only 4pc Pilot Set: Terraplate (Earth)
  craft_terra_weapon: { s: 'weapon', el: 'earth', src: 'craft', set: 'terra', minLvl: 22, craftR: 2, name: 'Terraplate Cragblade', style: 'crystalblade', pal: ['#d99246', '#4a2b1c', '#ffe29c'], mat: 'ore', power: 1.11,
    recipe: { scrap: 56, coins: 1100, items: { runespark: 2, ore: 3, prism_core: 1 } } },
  craft_terra_armor:  { s: 'armor', el: 'earth',  src: 'craft', set: 'terra', minLvl: 22, craftR: 2, name: 'Terraplate Bulwark',   style: 'crystalplate', pal: ['#9a6c4c', '#45291c', '#d99246'], look: 18, mat: 'bristle', power: 1.11,
    recipe: { scrap: 56, coins: 1100, items: { runespark: 2, bristle: 3, prism_core: 1 } } },
  craft_terra_hat:    { s: 'hat',    src: 'craft', set: 'terra', minLvl: 22, craftR: 2, name: 'Terraplate Stonehelm', style: 'helm',         pal: ['#b57b46', '#42271c', '#ffe29c'], mat: 'ore', power: 1.11,
    recipe: { scrap: 50, coins: 950, items: { runespark: 2, ore: 3, prism_core: 1 } } },
  craft_terra_charm:  { s: 'charm',  src: 'craft', set: 'terra', minLvl: 22, craftR: 2, name: 'Terraplate Core',      style: 'crystal',      pal: ['#e6a250', '#4a2c1c', '#fff0b8'], mat: 'ore', power: 1.11,
    recipe: { scrap: 50, coins: 950, items: { runespark: 2, ore: 4, prism_core: 1 } } },
  // Craft-Only 4pc Pilot Set: Sunwarden (Holy)
  craft_sun_weapon:   { s: 'weapon', el: 'holy', src: 'craft', set: 'sunwarden', minLvl: 24, craftR: 3, name: 'Sunwarden Dawnblade', style: 'sunblade',  pal: ['#ffe87a', '#9c601c', '#ffffff'], mat: 'feather', power: 1.12,
    recipe: { scrap: 75, coins: 1400, crystals: 1, items: { runespark: 2, feather: 3, storm_pinion: 1 } } },
  craft_holy_mantle:  { s: 'armor', el: 'holy',  src: 'craft', set: 'sunwarden', minLvl: 24, craftR: 3, name: 'Sunwarden Mantle',    style: 'robe',      pal: ['#fff3c4', '#9e621c', '#ffe87a'], look: 19, passive: 'holyMark', mat: 'feather', power: 1.12,
    recipe: { scrap: 75, coins: 1400, crystals: 1, items: { runespark: 2, feather: 3, storm_pinion: 1 } } },
  craft_sun_hat:      { s: 'hat',    src: 'craft', set: 'sunwarden', minLvl: 24, craftR: 3, name: 'Sunwarden Halo Crest', style: 'crown',    pal: ['#ffe87a', '#8c5218', '#ffffff'], mat: 'dust', power: 1.12,
    recipe: { scrap: 68, coins: 1250, crystals: 1, items: { runespark: 2, dust: 4, ember_heart: 1 } } },
  craft_sun_charm:    { s: 'charm',  src: 'craft', set: 'sunwarden', minLvl: 24, craftR: 3, name: 'Sunwarden Sunstone',   style: 'sigil',    pal: ['#fff096', '#9e621c', '#ffffff'], mat: 'dust', power: 1.12,
    recipe: { scrap: 68, coins: 1250, crystals: 1, items: { runespark: 2, dust: 3, storm_pinion: 1 } } },

  // ---------- KEEPSAKES (7 pieces: one per quest, earned once, and they grow with the hero) ----------
  quest_tally:       { s: 'charm',  src: 'quest', quest: 'mira1',  minLvl: 1,  name: "Grandmother's Tally",   style: 'sigil',       pal: ['#f2d9a0', '#7a4f2c', '#8ff5e6'], passive: 'critMana',   power: 1.14 },
  quest_bloom:       { s: 'hat',    src: 'quest', quest: 'clover', minLvl: 5,  name: 'Glassbloom Garland',    style: 'diadem',      pal: ['#7cc8ff', '#2f6f58', '#eafcff'], passive: 'tonicBoost', power: 1.14 },
  quest_cloak:       { s: 'armor',  src: 'quest', quest: 'sorrel', minLvl: 10, name: "Last Walker's Cloak",   style: 'coat',        pal: ['#3f8a6a', '#2c3a52', '#ffcf6e'], look: 10, passive: 'dodgeEdge', power: 1.14 },
  quest_pick:        { s: 'weapon', el: 'earth', src: 'quest', quest: 'mira2',  minLvl: 12, name: 'Forty-First Pick',      style: 'crystalblade', pal: ['#ffd27a', '#39465e', '#7fe3ff'], passive: 'earthBreak', power: 1.16 },
  quest_apron:       { s: 'armor',  src: 'quest', quest: 'flint',  minLvl: 16, name: "Bellcaster's Apron",    style: 'plate',       pal: ['#e0a040', '#5a2c28', '#ffe9a8'], look: 13, passive: 'thorns', power: 1.16 },
  quest_cap:         { s: 'hat',    src: 'quest', quest: 'penn',   minLvl: 20, name: 'Cap of the North Road', style: 'feathercap',  pal: ['#4f7fd0', '#25345e', '#ffffff'], passive: 'skillHaste', power: 1.16 },
  quest_vane:        { s: 'weapon', el: 'wind', src: 'quest', quest: 'mira3',  minLvl: 22, name: 'Clearsky Vane',         style: 'stormblade',  pal: ['#9fe6ff', '#3c4478', '#fff8c4'], passive: 'skyStrike', power: 1.18 },
};

const GEAR_IDS = Object.keys(GEAR_CATALOG);
const SET_CATALOG = {};
for (const [id, d] of Object.entries(GEAR_CATALOG)) if (d.set) SET_CATALOG[d.set + ':' + d.s] = id;

const tierForLevel = lvl => {
  const i = TIER_LVL.findLastIndex(l => l <= lvl);
  return i < 0 ? 0 : i;
};

// Resolve catalog entry for an item, also recognizing legacy { s, set } pieces seamlessly.
function gearMeta(it) {
  if (!it) return null;
  if (it.id && Object.hasOwn(GEAR_CATALOG, it.id)) return GEAR_CATALOG[it.id];
  if (it.set) {
    const id = SET_CATALOG[it.set + ':' + it.s];
    if (id) return GEAR_CATALOG[id];
  }
  return null;
}
function gearCatalogId(it) {
  if (!it) return null;
  if (it.id && Object.hasOwn(GEAR_CATALOG, it.id)) return it.id;
  if (it.set) return SET_CATALOG[it.set + ':' + it.s] || null;
  return null;
}
const gearSource = it => gearMeta(it)?.src || (it?.set ? 'dungeon' : 'shop');
const gearPassive = it => { const m = gearMeta(it); return m?.passive ? GEAR_PASSIVES[m.passive] : null; };
// Intrinsic weapon Attack Speed modifier (in percent) by weapon silhouette family.
const WEAPON_SPEED = {
  leafblade: 12, thornblade: 12, waveblade: 12, flameblade: 12,
  crystalblade: -10, stormblade: -10,
};
const weaponAspd = it => it?.s === 'weapon' ? (WEAPON_SPEED[gearMeta(it)?.style] || 0) : 0;

// Compute the value of a secondary affix for a given item level and rarity.
function affixValue(key, ilvl, r) {
  const d = AFFIXES[key];
  const rMult = [0.8, 1, 1.2, 1.45, 1.75][clamp(r, 0, 4)];
  return Math.max(1, Math.round((d.base + d.per * Math.max(1, ilvl)) * rMult));
}
function rollAffixes(slot, r, ilvl) {
  const count = RARITY[clamp(r, 0, RARITY.length - 1)]?.affixes || 0;
  if (!count) return [];
  const pool = AFFIX_KEYS.filter(k => AFFIXES[k].slots.includes(slot));
  const picked = [], out = [];
  for (let i = 0; i < count && pool.length > picked.length; i++) {
    const avail = pool.filter(k => !picked.includes(k));
    const key = avail[Math.floor(Math.random() * avail.length)];
    picked.push(key);
    // Slight per-drop variance (90%..112%) so two drops at the same level still feel organic.
    const val = Math.max(1, Math.round(affixValue(key, ilvl, r) * (0.9 + Math.random() * 0.22)));
    out.push([key, val]);
  }
  return out;
}
const describeAffix = ([k, v]) => AFFIXES[k] ? AFFIXES[k].fmt(v) : '';

// Create a stamped catalog gear item with snapshot ilvl and rolled affixes.
function makeGear(id, { r = 0, ilvl, t, stars = 0, set, noAffix = false } = {}) {
  const d = GEAR_CATALOG[id];
  if (!d) return null;
  const lvl = clamp(Math.round(ilvl ?? d.minLvl ?? 1), 1, MAX_LVL);
  const tier = t ?? tierForLevel(lvl);
  const rar = clamp(r, 0, RARITY.length - 1);
  const s = d.s;
  const aff = noAffix ? [] : rollAffixes(s, rar, lvl);
  const effSet = set || d.set;
  return {
    id, s, t: tier, r: rar, ilvl: lvl,
    ...(aff.length && { aff }),
    ...(stars > 0 && { stars }),
    ...(effSet && { set: effSet }),
  };
}

// Snapshot level scaling: an item dropped at Lv 50 is substantially stronger than the same item dropped at Lv 20.
// Legacy items without ilvl use the exact original formula so existing saves and balance remain intact.
function gearStat(it) {
  if (!it || !GEAR[it.s]) return 0;
  const meta = it.id ? GEAR_CATALOG[it.id] : null;
  const base = GEAR[it.s].base[it.t] * RARITY[it.r].mult * (1 + (it.stars || 0) * 0.15);
  const power = meta?.power || 1;
  let lvlScale = 1;
  if (it.ilvl) {
    const ref = TIER_LVL[it.t];
    lvlScale = it.ilvl >= ref
      ? 1 + (it.ilvl - ref) * 0.018
      : Math.max(0.55, 1 - (ref - it.ilvl) * 0.03);
  }
  return Math.round(base * power * lvlScale);
}

// Aggregate rolled affixes and unique passives across all equipped slots.
function gearAffixSum(p, key) {
  let sum = 0;
  for (const s of SLOTS) {
    const aff = p.eq[s]?.aff;
    if (!aff) continue;
    for (const [k, v] of aff) if (k === key) sum += v;
  }
  return sum;
}
function hasGearPassive(p, id) {
  let n = 0;
  for (const s of SLOTS) if (gearMeta(p.eq[s])?.passive === id) n++;
  return n;
}
function maxEquippedRarity(p) {
  let best = 0;
  for (const s of SLOTS) if (p.eq[s]) best = Math.max(best, p.eq[s].r || 0);
  return best;
}

// ---------- source-gated drop generators ----------
function pickOne(list) { return list[Math.floor(Math.random() * list.length)]; }

// Rarity roll by source. Only bosses, dungeons and high parkour chests can roll Mythic naturally.
function rollGearRarity(kind, lvl = 1) {
  const r = Math.random();
  if (kind === 'boss') {
    const myth = lvl >= 25 ? 0.08 : 0.03;
    return r < myth ? 4 : r < myth + 0.28 ? 3 : 2;
  }
  if (kind === 'dungeonBoss') {
    const myth = lvl >= 30 ? 0.12 : 0.05;
    return r < myth ? 4 : r < myth + 0.34 ? 3 : 2;
  }
  if (kind === 'dungeonMob') {
    return r < 0.04 ? 4 : r < 0.18 ? 3 : r < 0.55 ? 2 : 1;
  }
  if (kind === 'chest2') return r < 0.12 ? 4 : r < 0.42 ? 3 : 2;
  if (kind === 'chest1') return r < 0.03 ? 4 : r < 0.22 ? 3 : r < 0.65 ? 2 : 1;
  if (kind === 'chest0') return r < 0.08 ? 3 : r < 0.35 ? 2 : 1;
  if (kind === 'elite')  return r < 0.08 ? 3 : r < 0.32 ? 2 : 1;
  return r < 0.03 ? 3 : r < 0.14 ? 2 : r < 0.42 ? 1 : 0;
}

// World drop: ONLY pulls from src === 'world'. Never drops boss, dungeon, chest, or craft items.
function rollWorldGear(m, p) {
  const lvl = clamp(m.d.lvl, 1, MAX_LVL), mapId = G.mapId;
  const worldIds = GEAR_IDS.filter(id => GEAR_CATALOG[id].src === 'world');
  let pool = worldIds.filter(id => {
    const d = GEAR_CATALOG[id];
    return (!d.biomes || d.biomes.includes(mapId)) && lvl >= d.minLvl - 3 && lvl <= (d.maxLvl || MAX_LVL) + 8;
  });
  if (!pool.length) pool = worldIds.filter(id => lvl >= GEAR_CATALOG[id].minLvl - 5);
  if (!pool.length) pool = worldIds;
  const id = pickOne(pool);
  const r = m.d.elite ? rollGearRarity('elite', lvl) : rollGearRarity('world', lvl);
  const it = makeGear(id, { r, ilvl: lvl, t: m.d.gear });
  if (m.d.el && canInfuse(it) && !gearElement(it) && Math.random() < ELEM.gearDrop) it.el = m.d.el; // it carries the element of the monster that held it
  return it;
}

// Boss drop: ONLY pulls from src === 'boss' matching this boss (or dungeon set when inside a dungeon!).
function rollBossGear(m, p) {
  const h = runOf();
  if (h) return rollDungeonGear(h, true, null, h.deep ? Math.max(3, rollGearRarity('dungeonBoss', h.lvl)) : null);
  return rollSignature(m) || makeGear(pickOne(GEAR_IDS.filter(id => GEAR_CATALOG[id].src === 'boss')), { r: rollGearRarity('boss', m.d.lvl), ilvl: m.d.lvl, t: m.d.gear, stars: G.hunt?.stars || 0 });
}
// A piece that only this boss leaves, or null for a boss without one. least: the lowest rarity.
function rollSignature(m, least = 0) {
  const pool = GEAR_IDS.filter(id => GEAR_CATALOG[id].src === 'boss' && GEAR_CATALOG[id].boss === m.type), lvl = clamp(m.d.lvl, 1, MAX_LVL);
  return pool.length ? makeGear(pickOne(pool), { r: Math.max(least, rollGearRarity('boss', lvl)), ilvl: lvl, t: m.d.gear, stars: G.hunt?.stars || 0 }) : null;
}

// Dungeon drop: ONLY pulls from src === 'dungeon' for this dungeon.
// Boss drops a named piece of one of this dungeon's sets; dungeon elites/waves drop dungeon relics.
function rollDungeonGear(h, isBoss, forcedSlot = null, forcedRarity = null) {
  const lvl = clamp(h.lvl, 1, MAX_LVL), t = tierForLevel(lvl), stars = h.stars || 0;
  if (isBoss) {
    const setId = runSet(h), slot = forcedSlot || SLOTS[ri(0, 3)];
    const id = SET_CATALOG[setId + ':' + slot];
    const r = forcedRarity ?? rollGearRarity('dungeonBoss', lvl);
    if (id) return makeGear(id, { r, ilvl: lvl, t, stars, set: setId });
    return { s: slot, t, r, set: setId, ...(stars && { stars }) };
  }
  const relics = GEAR_IDS.filter(id => GEAR_CATALOG[id].src === 'dungeon' && !GEAR_CATALOG[id].set && GEAR_CATALOG[id].dungeon === h.id);
  const pool = relics.length ? relics : GEAR_IDS.filter(id => GEAR_CATALOG[id].src === 'dungeon' && !GEAR_CATALOG[id].set);
  return makeGear(pickOne(pool), { r: forcedRarity ?? rollGearRarity('dungeonMob', lvl), ilvl: lvl, t, stars });
}

// Chest drop: ONLY pulls from src === 'chest' matching the chest's parkour difficulty (dash 0, 1, 2).
function rollChestGear(c, p) {
  const t = G.map.wild ? shopTier(p) : c.t;
  const lvl = clamp(G.map.wild ? p.lvl : Math.max(TIER_LVL[c.t], Math.min(p.lvl, TIER_LVL[c.t] + 6)), 1, MAX_LVL);
  const tier = c.dash === 2 ? 2 : c.dash === 1 ? 1 : 0;
  const chestIds = GEAR_IDS.filter(id => GEAR_CATALOG[id].src === 'chest');
  let pool = chestIds.filter(id => GEAR_CATALOG[id].chestTier === tier);
  if (!pool.length) pool = chestIds;
  const kind = tier === 2 ? 'chest2' : tier === 1 ? 'chest1' : 'chest0';
  return makeGear(pickOne(pool), { r: rollGearRarity(kind, lvl), ilvl: lvl, t });
}

// ---------- Salvaging / Dismantling ----------
// Returns exact scrap (preserving scrapOf) PLUS salvage essences, regional material, and rare crystal recovery.
function salvageYield(it) {
  const scrap = scrapOf(it);
  const items = {};
  const add = (k, n) => { if (n > 0) items[k] = (items[k] || 0) + n; };
  const scale = Math.max(1, Math.ceil((it.t + 1) / 2));
  if (it.r >= 1) add('emberdust', Math.max(1, Math.round(scale * (it.r === 1 ? 1 : 0.7))));
  if (it.r >= 2) add('runespark', Math.max(1, Math.round(scale * (it.r >= 3 ? 1.2 : 0.8))));
  if (it.r >= 3) add('voidcore', Math.max(1, Math.floor((it.t + 2) / 3) + (it.r === 4 ? 1 : 0)));
  if (it.r >= 4 || (it.r >= 3 && (it.stars || 0) >= 3)) add('mythicshard', it.r >= 4 ? 1 : 1);
  const meta = gearMeta(it);
  if (meta?.mat && ITEMS[meta.mat]) add(meta.mat, it.r >= 2 ? 2 : 1);
  const crystals = (meta?.src === 'boss' || meta?.src === 'dungeon' || it.set) && it.r >= 3 ? 1 : 0;
  return { scrap, items, crystals };
}
function applySalvageYield(p, y) {
  p.scrap += y.scrap;
  p.crystals += y.crystals || 0;
  for (const [id, n] of Object.entries(y.items)) p.inv[id] = (p.inv[id] || 0) + n;
}
function formatYield(y) {
  const parts = [`+${y.scrap} scrap`];
  for (const [id, n] of Object.entries(y.items)) parts.push(`+${n} ${ITEMS[id].name}`);
  if (y.crystals) parts.push(`+${y.crystals} Crystal`);
  return parts.join(' · ');
}
// Safe bulk salvage: breaks down bag gear up to maxR, skipping sets, Mythic, and Boss/Craft exclusives.
const bulkEligible = (it, maxR) => it.r <= maxR && it.r < 4 && !it.set && !['boss','craft','quest'].includes(gearSource(it));
function salvageBulk(maxR = 1) {
  const p = G.p;
  if (!atForge()) return 0;
  const keep = [];
  let count = 0;
  for (const it of p.bag) {
    if (!bulkEligible(it, maxR)) keep.push(it);
    else { applySalvageYield(p, salvageYield(it)); count++; }
  }
  if (!count) return 0;
  p.bag = keep; sfx('coin'); save();
  return count;
}

// ---------- Attune (Reforge item level up to hero's current level) ----------
function attuneCost(it, p = G.p) {
  if (!it || !p) return null;
  const cur = it.ilvl || TIER_LVL[it.t];
  if (cur >= p.lvl) return null;
  const gap = p.lvl - cur;
  const rMult = [1, 1.3, 1.7, 2.3, 3][clamp(it.r, 0, 4)];
  const items = {};
  if (it.r >= 1) items.emberdust = Math.max(1, Math.ceil(gap / 10));
  if (it.r >= 2) items.runespark = Math.max(1, Math.ceil(gap / 14));
  if (it.r >= 3) items.voidcore = Math.max(1, Math.ceil(gap / 20));
  if (it.r >= 4) items.mythicshard = 1;
  return {
    scrap: Math.max(4, Math.round(gap * 2.2 * rMult)),
    coins: Math.max(50, Math.round(gap * 45 * rMult)),
    items,
  };
}
function canPayRecipe(p, c) {
  if (!c || !atForge()) return false;
  if (!(p.scrap >= (c.scrap || 0) && p.coins >= (c.coins || 0) && p.crystals >= (c.crystals || 0) && p.horns >= (c.horns || 0))) return false; // each must be a number and enough, as in canPay
  for (const [id, n] of Object.entries(c.items || {})) if ((p.inv[id] || 0) < n) return false;
  return true;
}
function payRecipe(p, c) {
  p.scrap -= c.scrap || 0;
  p.coins -= c.coins || 0;
  p.crystals -= c.crystals || 0;
  p.horns -= c.horns || 0;
  for (const [id, n] of Object.entries(c.items || {})) p.inv[id] -= n;
  sfx('quest');
}
function attuneGear(i) {
  const p = G.p, it = typeof i === 'string' ? p.eq[i] : p.bag[i], c = attuneCost(it, p);
  if (!canPayRecipe(p, c)) return false;
  const oldLvl = it.ilvl || TIER_LVL[it.t];
  payRecipe(p, c);
  it.ilvl = p.lvl;
  it.t = Math.max(it.t, tierForLevel(p.lvl));
  if (it.aff) {
    for (const pair of it.aff) {
      const oldBase = affixValue(pair[0], oldLvl, it.r), newBase = affixValue(pair[0], p.lvl, it.r);
      const ratio = oldBase > 0 ? pair[1] / oldBase : 1;
      pair[1] = Math.max(pair[1], Math.round(newBase * clamp(ratio, 0.9, 1.15)));
    }
  }
  calcStats(p); save();
  return true;
}

// ---------- Craft-Only Masterwork Recipes (NEVER drop!) ----------
const CRAFT_RECIPES = GEAR_IDS.filter(id => GEAR_CATALOG[id].src === 'craft');
function craftRecipeCost(id) { return GEAR_CATALOG[id]?.recipe || null; }
function canCraftExclusive(p, id) {
  const d = GEAR_CATALOG[id];
  if (!d || d.src !== 'craft' || !d.recipe || p.bag.length >= bagMax(p)) return false;
  return canPayRecipe(p, d.recipe);
}
function craftExclusive(id) {
  const p = G.p, d = GEAR_CATALOG[id];
  if (!canCraftExclusive(p, id)) return false;
  payRecipe(p, d.recipe);
  const lvl = clamp(Math.max(d.minLvl, p.lvl), 1, MAX_LVL);
  const it = makeGear(id, { r: d.craftR ?? 2, ilvl: lvl, t: Math.max(tierForLevel(d.minLvl), tierForLevel(lvl)) });
  p.bag.push(it);
  recordCodex(p, it);
  save();
  return it;
}

// ---------- Codex discovery ----------
function recordCodex(p, it) {
  if (!p || !it) return;
  const id = gearCatalogId(it);
  if (!id) return;
  if (!Array.isArray(p.codex)) p.codex = [];
  if (!p.codex.includes(id)) p.codex.push(id);
}
function codexProgress(p, src = null) {
  const list = src ? GEAR_IDS.filter(id => GEAR_CATALOG[id].src === src) : GEAR_IDS;
  const found = list.filter(id => p.codex?.includes(id)).length;
  return { found, total: list.length };
}

// ---------- Visual metadata for heroes.js, scene.js & draw.js ----------
const DEFAULT_PAL = ['#ceddf5', '#586990', '#ffd466'];
function gearVisual(it) {
  const meta = gearMeta(it);
  const t = it?.t || 0, s = it?.s || 'weapon';
  if (meta) return { style: meta.style, pal: meta.pal, look: meta.look, set: meta.set || it?.set };
  const tierPals = [
    ['#d8eafa', '#7388b0', '#ffbf42'],
    ['#c97848', '#753649', '#ffc35e'],
    ['#9bb4d4', '#354572', '#c5edfe'],
    ['#c5edff', '#4a69ac', '#3789e9'],
    ['#ffcf54', '#a3532e', '#fff6bc'],
    ['#8d7ce8', '#282b66', '#64fcff'],
  ];
  const fallbackStyle = { weapon: 'sword', armor: 'plate', hat: t >= 4 ? 'crown' : t >= 2 ? 'helm' : 'hat', charm: t >= 4 ? 'sigil' : t >= 2 ? 'pendant' : 'ring' }[s];
  return { style: fallbackStyle, pal: tierPals[clamp(t, 0, 5)] || DEFAULT_PAL, look: null, set: it?.set };
}

// Save/load sanitization: preserves exact minimal object shape for legacy { s, t, r } items.
function sanitizeGear(o, int) {
  if (!o || !SLOTS.includes(o.s)) return null;
  const out = { s: o.s, t: int(o.t, 0, 5), r: int(o.r, 0, RARITY.length - 1) };
  if (o.id && Object.hasOwn(GEAR_CATALOG, o.id) && GEAR_CATALOG[o.id].s === o.s) out.id = o.id;
  if (Number.isFinite(o.ilvl) && o.ilvl >= 1) out.ilvl = int(o.ilvl, 1, MAX_LVL);
  if (o.stars > 0 && o.t === 5) out.stars = int(o.stars, 0, STAR_LVL.length);
  if (Object.hasOwn(SETS, o.set)) out.set = o.set;
  if (canInfuse(out) && (isElement(o.el) || o.el === 'none')) out.el = o.el;
  if (Array.isArray(o.aff) && o.aff.length) {
    const clean = [];
    for (const pair of o.aff.slice(0, 4)) {
      if (Array.isArray(pair) && Object.hasOwn(AFFIXES, pair[0]) && Number.isFinite(pair[1])) {
        const cap = Math.max(5, Math.round(affixValue(pair[0], out.ilvl || MAX_LVL, out.r) * 1.4));
        clean.push([pair[0], int(pair[1], 1, cap)]);
      }
    }
    if (clean.length) out.aff = clean;
  }
  return out;
}
