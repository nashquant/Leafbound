'use strict';
// Beyond Bellhaven: story flags, residents and their lines, the dusk count, and the boss rites.
// Like game.js, nothing here touches the DOM or the canvas. ui.js shows the lines; draw.js paints the scenes.

const FLAGS = ['bellSeen', 'wick1', 'dusk', 'handbell', 'neriDock', 'race', 'fork', 'ladder', 'duel', 'chamber', 'vesper', 'tally2', 'wickLit', 'hallSeen', 'hoarfang', 'ending', 'walk1', 'walk2', 'walk3',
  'seenGrove', 'seenBelfry', 'seenRise', 'seenPass'];
const COAST_NAME = 'The Tidereach';
const COAST_FLAGS = ['tideLead', 'tideClapper', 'saltBell', 'coastPass', 'seaChart'];
const SALT_BELL = 'The Salt Bell';
const coastReady = p => p.lvl >= COAST_LVL && p.story.ending;
const coastMap = id => MAPS[id]?.theme === 'coast';
const BRANCHES = ['stair', 'nave'];
const FERRY_LVL = 26, NORTH_LVL = 36;
const WALK = ['ridge', 'cave', 'wood', 'meadow']; // after the ending Wick walks home the long way, one old road at a time
const walkStop = s => WALK[[s.walk1, s.walk2, s.walk3].filter(Boolean).length]; // where she waits now
const flag = id => !!G.p?.story[id];
const flooded = () => G.map.flood === 'always' || (!!G.map.flood && !flag('vesper')); // the belfry's tide falls once Vesper is in tune
const shown = o => (!o.if || flag(o.if)) && (!o.not || !flag(o.not)); // residents, portals and packs that depend on the story
function setFlag(id, note) {
  if (flag(id)) return;
  G.p.story[id] = true;
  if (note) { say(note, '#ffd23f'); sfx('quest'); }
  save();
}
function restoreStory(p, s) { // saved data is untrusted: only known flags, only booleans
  for (const id of [...FLAGS, ...COAST_FLAGS]) p.story[id] = s?.[id] === true;
  const story = p.story;
  story.tideLead &&= coastReady(p);
  story.tideClapper &&= coastReady(p);
  story.saltBell &&= story.tideClapper;
  story.coastPass &&= story.saltBell;
  story.seaChart &&= story.coastPass;
  p.story.branch = BRANCHES.includes(s?.branch) ? s.branch : null;
}
// A save from before the travel list: where has this hero certainly been? The first pack of an old field proves a visit; story flags tell the rest.
function seenBefore(p, id) {
  const m = MAPS[id], s = p.story;
  if (coastMap(id)) return id === 'driftmoor' && s.coastPass && p.home === id;
  if (m.hub) return id === 'town' || p.bellVisited;
  if (m.wild || m.room) return false; // wild places are newer than any such save, and a dungeon room is no place
  const proof = { perch: s.handbell, stair: s.branch === 'stair' || s.vesper, nave: s.branch === 'nave' || s.vesper, sounding: s.ladder, chamber: s.chamber, packrun: s.wickLit, glass: s.wickLit, hall: s.hallSeen }[id];
  if (proof !== undefined) return !!proof;
  if (m.zone) return !!s[seenFlag(m.zone)];
  const first = m.spawns[0]?.[0]; // a place with no monsters and no flag proves nothing, and must not break the load
  return !!first && p.defeats[MON[first].art || first] > 0;
}
// Why a portal will not open, or null when it does.
function portalLock(q, p = G.p) {
  const s = p.story;
  if (q.after && !questDone(p, q.after) && !p.oldDoor) return 'The miners sealed this door. Finish the quest ' + QUESTS[q.after].name + ' first.';
  if (q.cleared && !p.runs[q.cleared]) return 'This door opens to a hero who has cleared ' + DUNGEONS[q.cleared].name + '.';
  if (q.door && runOf() && !G.hunt.done && roomSealed()) return G.map.arena ? 'The door is sealed until the boss falls.' : roomFoes() ? 'The door is sealed until the room is clear.' : 'The door is sealed until every beacon burns.';
  if (coastMap(q.to) && !s.coastPass) return 'Odo needs the salt bell to find the coast.';
  if (q.afterKraken && G.mons.some(m => !m.dead && m.type === 'kraken')) return 'The Kraken blocks the strait.';
  if (q.need === 'seaChart' && !s.seaChart) return 'Win the tide chart from Wick on the Wreckline.';
  if (q.need && !s[q.need]) return q.to === 'landing' ? 'Odo will not row without the handbell.' : q.to === 'chamber' ? 'Wick bars the way.' : q.to === 'hall' ? 'Someone is buried in the drift. Help her first.' : 'This way is not open yet.';
  if (q.branch && s.branch && s.branch !== q.branch && !s.duel) return "Wick's lamp is already down there. Take your own way.";
  if (p.lvl < q.level) return q.to === 'landing' ? 'Odo: Tide would have you. Come back heavier. (Level ' + q.level + ')' : 'This road opens at level ' + q.level + '.';
  return null;
}
// What the story asks for next: [HUD line, map, resident, why and how for the journal, place if no resident stands there].
function storyStep(p) {
  const s = p.story;
  if (s.ending) return coastStep(p);
  if (!s.bellSeen) return null;
  if (!s.dusk) return ['Ask Neri about the bell', 'bell', 'neri', 'A bell rang from far below, and the tower of Bellhaven stayed silent. Neri rings that bell. He will know that something is wrong.'];
  if (!s.handbell) return ['Find Peal high in Bellroot Grove', 'perch', 'peal', "Peal took Neri's practice bell, and Odo will not row without it. Take the stair under the bell tower down to Bellroot Grove. Climb the first ropes to the old branch. Jump the rings that Peal sends, and stand under the bell when it slips."];
  if (!s.neriDock) return ['Bring the handbell to the Grove dock', 'grove', 'neri', 'Neri ran down to the dock at the far end of Bellroot Grove. The practice bell is his.'];
  if (!s.branch) return p.lvl < FERRY_LVL ? ['Reach level ' + FERRY_LVL + ' for the ferry', 'grove', 'odo', 'Odo says the tide would take you as you are now. Hunts, side roads and the quests of the residents make you heavier.']
    : s.seenBelfry ? ['Pick a way down: the Stair or the Nave', 'landing', 'odo', 'The Stair is dry and tall. The Nave is wet and wide. Wick takes the way that you leave. Both lead to the Sounding Room.', [875, GROUND]]
    : ['Take the ferry at the Grove dock', 'landing', 'odo', 'The second ring comes from the low river. Odo rows you there from the far end of Bellroot Grove.'];
  if (!s.duel) return ['Go down to the Sounding Room', 'sounding', 'wick', 'Both ways through the belfry meet there. Wick wants the ringing to end, and she will not let you pass.', [2400, GROUND]];
  if (!s.vesper) return ['Enter the Bell Chamber', 'chamber', '', 'The second ring comes from the chamber behind the Sounding Room. Whatever rings it has kept time for ninety winters.', [2400, GROUND]];
  if (!s.seenRise) return p.lvl < NORTH_LVL ? ['Reach level ' + NORTH_LVL + ' for the north gate', 'ridge', '', 'The deep bell leans north now. The gate on the high ledge of Stormridge leads there, but the cold would stop you.', [6430, 175]]
    : ['Climb to the north gate on Stormridge', 'rise', 'cinder', 'The deep bell leans north. A new gate stands on a high ledge in the east of Stormridge. A fox with a bell on its collar waits behind it.'];
  if (!s.wickLit) return ['Follow Cinder up the Glass Pass', 'glass', 'wick', 'The fox knows the old ember road. Wick went ahead alone, and nobody has seen her light since.'];
  if (!s.hoarfang) return ['Enter Horn Hall', 'hall', '', 'What should answer the deep bell is behind the clear ice. Wick marks the safe ground with her flame.', [2400, GROUND]];
  return ['Return to Bellhaven at dusk', 'bell', 'neri', 'Neri stands at the rope of the great bell. Go and listen with him.'];
}
function coastStep(p) {
  const s = p.story;
  if (!coastReady(p) || s.coastPass) return null;
  if (s.saltBell) return ['Bring the bell to Odo in Bellroot Grove', 'grove', 'odo', 'Odo rowed the whole river and never had a note to steer by past its mouth. This bell comes from the coast.'];
  if (s.tideClapper) return ['Show the clapper to Mira in Hearthvale', 'town', 'elder', 'The clapper might fit the cracked bell by her door, the one with the flowers in it.'];
  if (!s.tideLead) return ['Ask Mira about the bell in Hearthvale', 'town', 'elder', 'The cracked bell by her door hums again at dusk, but one note is missing.'];
  return p.seen.includes('tidewell') ? ['Defeat the Giant Tide Jelly in the Tidewell', 'tidewell', '', 'The jelly on the far bank keeps the clapper of the flowerpot bell.', [6900, GROUND]]
    : ['Follow the bubbles in Sunken Gallery', 'gallery', '', 'Mira saw that salt ate the pin of the bell. Look for bubbles between the first stones of Sunken Gallery and let the current take you down.', [710, GROUND]];
}
const storyGoal = p => storyStep(p)?.[0] || null;
const tidewellGuardian = m => G.mapId === 'tidewell' && m.type === 'brine' && m.giant && m.d.elite;
function tidewellPrize(m) {
  if (tidewellGuardian(m) && coastReady(G.p))
    setFlag('tideClapper', 'Salt-crusted bell clapper recovered. Show it to Mira.');
}

// ---------- residents ----------
// sign: a thing to read, not a person. k: sprite scale.
// The lands of the story: [name, its creature]. A place in one of them is a "?" on the world map until the hero has been there or has stood at a gate to it (known, ui.js).
const ZONES = { grove: ['Bellroot Grove', 'pip'], belfry: ['Sunken Belfry', 'chime'], rise: ['Foxstep Rise', 'rime'], pass: ['Glass Pass', 'floe'] };
const seenFlag = zone => 'seen' + zone[0].toUpperCase() + zone.slice(1);
const FOLK = {
  neri: { name: 'Neri', k: 1.05 }, odo: { name: 'Odo', k: 1.12 }, wick: { name: 'Wick', k: 1.08 }, cinder: { name: 'Cinder' },
  clover: { name: 'Clover', k: 1.05 }, sorrel: { name: 'Sorrel', k: 1.08 }, flint: { name: 'Smith Flint', k: 1.08 }, penn: { name: 'Penn', k: 1.08 },
  sable: { name: 'Sable', comp: 'sable' }, bryn: { name: 'Sir Bryn', comp: 'bryn' },
  banker: { name: 'Tilda', k: 1.08 }, dealer: { name: 'Jinks', k: 1.1 }, baker: { name: 'Dilly', k: 1.05 }, fiddler: { name: 'Reed', k: 1.05 }, tot: { name: 'Button', k: 0.8 },
  anvil: { name: 'Town Forge', sign: true },
  logbook: { name: "Ship's log", sign: true },
  buoy: { name: 'Mooring bell', sign: true }, cart: { name: 'Broken cart', sign: true },
  tally: { name: 'Scratched post', sign: true }, tally2: { name: 'Scratched stone', sign: true }, gauge: { name: 'Tide gauge', sign: true },
  wall: { name: "Keepers' wall", sign: true }, shelf: { name: 'Dry shelf', sign: true }, pot: { name: 'Cracked bell', sign: true },
  vent: { name: 'Warm vent', sign: true }, icewall: { name: 'Clear ice', sign: true }, rope: { name: 'Bell rope', sign: true }, count: { name: 'Counting post', sign: true },
};
const N = ''; // narrator
// Each scene is { lines: [[speaker, text]], then, mark }. mark shows "!" over a resident who moves the story.
const SCENES = {
  neri(s, map) {
    if (map === 'town') return { lines: [['neri', 'So that is Sunny Meadow. Mother kept the bell thirty years and never saw it.'], ['neri', 'I think I will just look at it for a while.']] };
    if (map === 'grove') {
      if (!s.neriDock) return { mark: true, then: neriReward, lines: [
        ['neri', 'You got it back! I ran down when I heard him drop it.'],
        ['neri', "Wick thinks I can't hear what's wrong with the bell. I heard it before she did."],
        ['neri', 'The second ring comes from the low river. Odo can take you. Take this for the road.']] };
      return { lines: [['neri', 'Odo is slow but honest. So is his ferry.']] };
    }
    if (s.hoarfang) return { mark: true, then: ending, lines: [
      [N, 'Dusk in Bellhaven. Neri stands at the rope and does not pull.'],
      [N, 'Teal rises from below. White answers from the north. The bell hums between them, untouched.'],
      ['neri', 'Nobody pulled it.'],
      [N, 'Then he lets go of the rope.']] };
    if (s.vesper) return { lines: [['neri', 'The flood stones are dry. The low lanterns are lit for the first time.'], ['neri', 'It still calls at dusk. But it leans north now. Something up there is not answering.']] };
    if (!s.dusk) return { mark: true, then: () => setFlag('dusk', 'The stair under the bell tower is open.'), lines: [
      ['neri', 'You heard it too? The answer came before the bell. It never comes first.'],
      ['neri', "I can't even ring tonight. My sister tied the clapper. And Peal took my practice bell again."],
      ['neri', 'He only takes it when I practise badly. He takes it a lot.'],
      ['neri', 'The stair under the tower goes down to Bellroot Grove. Could you get my handbell back?']] };
    return { lines: [['neri', 'Peal nests high in the Grove. Look for a rope to the old branch.']] };
  },
  wick(s, map) {
    const stop = WALK.indexOf(map);
    if (stop >= 0) return { mark: stop < 3, then: () => stop < 3 && walkOn(stop), lines: [
      [['wick', 'Foxes on the north road, each one carrying an ember. First time in ninety winters.'],
        ['wick', 'I am going home the long way round. The east road, all of it.'], ['wick', 'Keep up or do not, Meadow.']],
      [['wick', 'A cave full of moths that light themselves. Nobody climbs a pole. Nobody is thanked.'], ['wick', 'I have decided not to take it personally.']],
      [['wick', 'Hootlings steal lanterns at dusk here. Mira calls it a problem. I call it initiative.'],
        ['wick', 'We never finished, you and I. Rematch some day. No waves this time.']],
      [['wick', 'He is down in the square, just looking at it. Thirty years late and right on time.'], ['wick', 'Still the meadow. I respect it.']],
    ][stop] };
    if (map === 'bell') return { mark: !s.wick1, then: () => setFlag('wick1'), lines: s.wick1 ? [['wick', 'Go on, Meadow. Ask the boy. He will send you after a monkey.']] : [
      [N, 'A red scarf is knotted around the clapper of the great bell.'],
      ['wick', 'It rang without us, Meadow. So tell me why he has to pull the rope.'],
      ['wick', 'Meadow. That is you. I watched you flatten Bumblepuffs for a week.'],
      ['wick', 'My brother takes the rope at the festival. Thirty years of dusks, like our mother. Not if I can help it.']] };
    if (map === 'grove') return { mark: true, then: () => setFlag('race'), lines: [
      ['wick', "First to the ferry. That's one to me."],
      ['wick', 'The ringing comes from under the tower. I mean to end it. You mean to mend it.'],
      ['wick', 'Row fast, Meadow.']] };
    if (!s.wickLit) return { mark: true, then: () => { setFlag('wickLit', 'Her flame burns amber now. The way to Horn Hall is open.'); fx('pulse', MAPS.glass.npcs.find(n => n.id === 'wick').x, GROUND - 40, 0.6, { radius: 120, color: '#ffb347' }); }, lines: [
      [N, 'Wick is half buried in the drift. Her lantern glass is broken and the flame is out.'],
      ['wick', 'I had it. I had the hook on the horn.'],
      ['wick', 'It looked at me like I was late.'],
      ['wick', "Don't. Don't say a number."],
      [N, 'Cinder pads over and breathes on the wick. The flame comes back. It burns amber.'],
      ['wick', 'Fine. Together. I will mark the safe ground. You keep the big one busy.']] };
    return { lines: [['wick', 'When the hall goes white, stand by my flame.']] };
  },
  odo(s, map) {
    if (map === 'driftmoor') return { lines: [
      ['odo', 'Welcome to Driftmoor. The town rises on rafts when the river comes in.'],
      ['odo', 'Follow the mooring bells east to the Slackwater. Take the high gate on the far shore for Buoy Line.']] };
    if (map === 'grove') {
      if (s.coastPass) return { lines: [['odo', 'Driftmoor or the Belfry? The west berth goes to the coast.']] };
      if (s.saltBell) return { mark: true, then: () => setFlag('coastPass', 'The ferry to Driftmoor is open.'), lines: [
        ['odo', 'Strike it once. Hear that? There is an answer all the way past the river mouth.'],
        ['odo', 'Driftmoor. I can take you there now. Take the west berth when you are ready.']] };
      if (s.ending) return { lines: [
        ['odo', 'The river is keeping time again. Past the mouth, I still have nothing to steer by.'],
        ['odo', 'Ask Mira about the bell in her flowerpot.']] };
      if (!s.handbell) return { lines: [['odo', 'Ferry is for folk with business below. You have a monkey to see first.'], ['odo', "Echoes don't get louder when you row toward them. This one does."]] };
      if (G.p.lvl < FERRY_LVL) return { lines: [['odo', 'Tide would have you. Come back heavier.'], [N, 'The ferry leaves at level ' + FERRY_LVL + '.']] };
      return { mark: !s.fork, then: () => setFlag('fork'), lines: [
        ['odo', 'I tuned bells once. Then there was nothing left to tune, so I row.'],
        ['odo', 'Take my fork. Strike it near water. Watch which way the rings lean.'],
        ['odo', 'Step aboard when you are ready.']] };
    }
    if (s.vesper) return { lines: [['odo', 'The tide dropped. A door opened behind the Moonfall. Use it when you like.'], ['odo', 'Vesper drifts out of tune by dusk. Sing the Tuning again whenever you want.']] };
    if (!s.branch) return { mark: true, lines: [
      ['odo', 'Two ways down. The Stair is dry and tall. The Nave is wet and wide.'],
      ['odo', 'The lamplighter landed before you. Whichever door you pick, she takes the other.'],
      ['odo', 'If the water takes you, I will fish you out here. No charge.']] };
    return { lines: [['odo', s.duel ? 'She came up soaked and would not say who won.' : 'Both ways meet in the Sounding Room. Mind the floor.']] };
  },
  cinder(s, map) {
    return { lines: [[N, map === 'glass' ? 'Cinder sits by the lantern and watches the hall door.' : 'The fox wears a bell on its collar. It looks at you, then north, and trots ahead.']] };
  },
  clover: () => ({ lines: [['clover', 'The meadow blooms are thick today. My basket is nearly full, and the breeze feels lucky.']] }),
  sorrel: () => ({ lines: [['sorrel', 'Quiet steps in Whisperwood. The high branches hide chests, and Lantern Hollow waits past the north rope.']] }),
  flint: (s, map) => ({ forgeBtn: map === 'town', lines: [['flint', map === 'town' ? 'Bring me spare gear and I will melt it into scrap, essences and masterworks. A good blade earns its keep.' : 'Fine crystal ore down here. The forge in Hearthvale takes all you can carry.']] }),
  penn: () => ({ lines: [['penn', 'Letters still climb Stormridge, storm or shine. Watch the gusts on the high steps and keep your footing.']] }),
  banker: () => ({ lines: [['banker', 'Every hero of yours shares one vault. Coins in here stay here when a Giant sits on you.']] }), // the menus open with these two lines
  dealer: () => ({ lines: [['dealer', 'Twenty wedges, all the same size. I painted them myself, so I know who wins. Mostly me.']] }),
  baker: (s, map) => ({ lines: map === 'bell' ? [['baker', 'I bake here at dusk and in Hearthvale at dawn. The ridge is uphill both ways, I have checked.'], ['baker', 'The Night Market took the good corner, so the smell has to climb. It manages.']]
    : [['baker', 'Forge upstairs, vault across town, wheel at the very top. Somebody built this place to sell buns.'], ['baker', 'Nobody climbs to the Lucky Bell on an empty stomach. Nobody walks back down with a full purse.']] }),
  fiddler: (s, map) => ({ lines: map === 'driftmoor' ? [['fiddler', 'Boards up here are warped just right. Stamp on the third one and you get a drum.'], ['fiddler', 'The tide keeps bad time. I have told it so.']]
    : [['fiddler', 'Up here you only hear the lanterns. Down there you only hear the prices.'], ['fiddler', 'I know one tune about a smith, one about a miner and forty about the rain.']] }),
  tot: (s, map) => ({ lines: map === 'bell' ? [['tot', 'I ran the whole way from Hearthvale! Do not tell Dilly. She thinks I am at the fountain.'], ['tot', 'I am at a fountain. So it is not a lie.']]
    : [['tot', 'Bet you cannot get from the mill to the Lucky Bell without touching the street!'], ['tot', 'I did it once. Nobody saw. It counts.']] }),
  sable: () => ({ lines: [
    ['sable', 'Need a fast blade for a dungeon run? Call on me at any dungeon door.'],
    ['sable', 'My Moon Shuriken marks targets on the way out and back, and my pace keeps the whole party moving quick.'],
  ] }),
  bryn: () => ({ lines: [
    ['bryn', 'Six of us answer the dungeon doors now: Sir Bryn, Vespera, Kestrel, Sable, Lyra and Corvus.'],
    ['bryn', 'Pick any two before you step inside. Each brings a signature skill and a passive aura for the whole run.'],
  ] }),
  anvil: () => ({ lines: [[N, 'A warm brass anvil beside a low coal brazier. Spare gear can be dismantled, attuned or forged here.']], forgeBtn: true }),
  tally: () => ({ lines: [[N, 'Scratched into the dock post: W 1 · M 0'], [N, 'The second number has been left room to grow.']] }),
  tally2: s => ({ then: () => setFlag('tally2'), mark: !s.tally2, lines: [[N, 'Frost marks the ledge where a wolf pack fell. Scratched beside the gate: W 2 · M 1'], [N, 'And under it, smaller: you were busy']] }),
  logbook: (s, map) => ({ lines: map === 'holds' ? [
    [N, 'Forty clappers, wrapped in sailcloth. Beneath that, a list of names. One for every boat that missed the bar.'],
    [N, 'The ink is still wet. I left you the rope above the middle mast. Bring a light. W']
  ] : [
    [N, 'Red boards give way underfoot. There is a sound road across the spars above them.'],
    [N, 'An amber hatch hangs under the middle crossing. Ride its boards down to reach the Holds.'],
    ['wick', 'Last one to the bow gives up the chart. Keep up, Meadow.']
  ] }),
  cart: () => ({ lines: [
    [N, 'The axle snapped at the high water mark. Forty round dents line the bed of the cart.'],
    [N, 'A tide chart lies under the wheel. Someone has circled a cluster of wrecks and written two words in red.'],
    [N, 'Still ringing.']
  ] }),
  gauge: (s, map) => map === 'kelpwood' ? { lines: [
    [N, 'A fresh green line crosses the old marks. The water has moved for the first time in ninety winters.'],
    [N, 'Ride the broad leaves up to the treetops. Watch the water below your feet. An orange glow means a fish is about to leap.']
  ] } : ({ lines: [[N, s.vesper ? 'The water sits well below the lowest mark. The stone there has never been dry before.' : 'Ninety marks, one for each winter. The water stands above every one of them.']] }),
  wall: () => ({ lines: [[N, 'Ninety years of names and tallies. Every dusk, a keeper made a mark.'], [N, "Hale's column is the longest. Thirty years. It has no gaps."]] }),
  shelf: () => ({ lines: [[N, 'Lanterns. Wooden toys. One small shoe. Each carried out of the flood and set down dry.'], [N, 'Something large and careful has been keeping them.']] }),
  buoy: (s, map) => map === 'buoyline' ? { lines: [
    [N, 'The bell has no clapper. A gust pulls the rope taut. The whole deck shudders.'],
    [N, 'When the boards flash red, jump! Follow the gold ropes up to the home gate.']
  ] } : ({ lines: [[N, 'The buoy is bolted to a mooring post. A brass slot where its clapper once hung is polished smooth.'], ['odo', 'We keep the posts on the rafts. Even if the sandbars shift, we know the way home.']] }),
  pot: s => coastMiraScene() || ({ lines: [[N, 'A cracked bell with flowers growing in it. ' + (s.hoarfang ? 'It hums in two colours now.' : 'At dusk it hums, very quietly.')], ['mira', 'My grandmother carried it uphill. She never said from where.'], ['mira', 'One for the town and one for the deep. Count them both or lose your sleep.']] }),
  vent: () => ({ lines: [[N, 'Warm air rises from the vent. Foxes sleep in a ring around it.'], [N, 'Old prints in the ice lead north. The foxes used to carry embers up this road.']] }),
  icewall: s => ({ lines: [[N, s.hoarfang ? 'The wall is clear and still. Far off, the hall is empty and the wind sings through it.' : 'Through the clear ice a vast shape folds its wings, far off. Its horns flash once.'], [N, s.hoarfang ? '' : 'It folds before it moves. Remember that.']].filter(l => l[1]) }),
  rope: (s, map) => map === 'buoyline' ? { lines: [
    [N, 'A strand of red wool holds a scrap of tide chart to the rope. The ink is still wet.'],
    [N, 'Forty bells. They took every last clapper. I saw the cart tracks leading into Kelpwood. W']
  ] } : ({ lines: [[N, 'A red scarf is tied to the idle bell rope. Nobody has taken it down.'], [N, 'A note is pinned under it: Gone to see ' + MAPS[walkStop(s)].name + '. Do not ring. W']] }),
  count: s => ({ lines: [[N, 'A post stands at the top of the hill, worn smooth at shoulder height.'], [N, 'Tally marks cover it, always in pairs. One for the town and one for the deep.'],
    [N, s.ending ? 'The newest row has three marks. Whoever keeps this count has started over.' : s.bellSeen ? 'The newest row has one mark. Whoever keeps this count was here tonight.' : 'The lowest pairs sit at the height of a child.']] }),
};
function coastMiraScene(p = G.p) {
  if (!coastReady(p) || p.story.coastPass) return null;
  const s = p.story;
  if (s.saltBell) return { lines: [['mira', 'Odo will know the note. Take the bell to his dock in Bellroot Grove.']] };
  if (s.tideClapper) return { mark: true, then: () => setFlag('saltBell', 'Mira fitted the clapper. Bring the bell to Odo.'), lines: [
    [N, 'Mira sets the salt-crusted clapper inside the flowerpot bell. The pin fits.'],
    ['mira', 'This is a bell from the coast. I remember my grandmother striking it when she missed the sea.'],
    ['mira', 'Take it to Odo. He knows what to do when he hears it.']] };
  return { mark: !s.tideLead, then: () => setFlag('tideLead', SALT_BELL + ' started.'), lines: [
    ['mira', 'The flowerpot hums again, but there is a note missing. See where the salt ate through the pin?'],
    ['mira', 'Look for bubbles between the first stones of Sunken Gallery. Let the current take you down.'],
    ['mira', 'A Giant Tide Jelly keeps the far bank. Look for my clapper there.']] };
}
// The story speaks first where it has something to do. Otherwise a quest does.
function sceneFor(id, map = G.mapId) {
  const own = SCENES[id]?.(G.p.story, map), quest = own?.mark ? null : questScene(id, map);
  return quest ? { ...quest, forgeBtn: own?.forgeBtn } : own || null;
}
function talkTo(n) { const sc = sceneFor(n.id); if (sc) speak(sc); } // speak() lives in ui.js
function neriReward() {
  const p = G.p;
  setFlag('neriDock');
  p.coins += 1500; p.inv.hp += 5; p.bag.push({ s: 'charm', t: 4, r: 2 }); // like quest rewards, this may overflow the bag
  gainXp(p, 3000); say("Neri's thanks: 1500 coins, 5 Red Tonic and a rare charm.", '#ffd23f'); save();
}
function ending() {
  setFlag('ending');
  for (const [i, tone] of ['teal', 'white', 'gold'].entries()) later(0.3 + i * 0.5, () => ripple(tone));
  later(2.2, () => speak({ lines: [[N, 'The Dusk Count is whole again. Nobody has to ring it.'], [N, 'You finished Beyond Bellhaven. The valley is still yours to roam, and old friends turn up on old roads.']] }));
}

// ---------- the dusk count ----------
// Every ring draws a ripple, and the whole valley listens for a moment.
const DUSK_EVERY = 80;
function ripple(tone) {
  fx('ripple', 0, 0, 2.8, { tone, lean: tone === 'teal' && flag('vesper') && !flag('hoarfang') });
  sfx(tone === 'gold' ? 'bellGold' : tone === 'teal' ? 'bellTeal' : 'bellWhite');
}
function ringDusk() {
  const s = G.p.story;
  // The town bell stops on the first dusk. The deep answers alone until the pass opens.
  const tones = s.hoarfang ? ['teal', 'white', 'gold'] : s.bellSeen ? ['teal'] : ['gold', 'teal'];
  tones.forEach((tone, i) => later(i * (s.hoarfang ? 0.45 : 1.1), () => ripple(tone)));
  if (!G.duskTold) { // once per session, say what the ripple is
    G.duskTold = true;
    say(s.hoarfang ? 'Dusk. Three bells ring in turn across the valley.' : s.vesper ? 'Dusk. The deep bell rings, and its echo leans north.' : s.bellSeen ? 'Dusk. A bell rings from far below. The tower stays silent.' : 'Dusk. Far to the west a bell rings, and an echo answers it.', '#8ff5e6');
  }
  for (const m of G.mons) if (!m.d.boss && !m.d.prop) { m.listen = 0.6; m.face = -1; m.lurk = false; }
}
function storyTick(dt) {
  const guide = (G.map.npcs || []).find(n => n.id === 'cinder' && G.mapId === 'rise');
  if (guide) { // the fox keeps one stop ahead and waits
    const stop = Math.min(G.map.w - 190, Math.max(guide.x, Math.ceil((G.p.x + 70) / 430) * 430));
    G.guide = G.guide || { x: guide.x };
    const step = clamp(stop - G.guide.x, -330 * dt, 330 * dt);
    G.guide.x += step; G.guide.run = Math.abs(stop - G.guide.x) > 1; G.guide.face = Math.sign(step) || -1;
  }
  if (G.map.hub && G.mapId !== 'bell') return;
  if (G.awaitingIntro && inArena()) {
    G.awaitingIntro = false;
    arenaIntro(G.mapId, G.p.story);
  }
  if (arenaBoss() && inArena()) return;
  if ((G.dusk -= dt) <= 0) { G.dusk = DUSK_EVERY; ringDusk(); }
}
// Called at the end of loadMap.
function storyEnter(id) {
  const p = G.p, s = p.story, zone = MAPS[id].zone;
  G.guide = null;
  if (zone) setFlag(seenFlag(zone));
  if (id === 'bell' && !s.bellSeen) { // the first dusk: the deep rings, and the tower does not
    G.dusk = DUSK_EVERY;
    later(1.3, () => { ripple('teal'); setFlag('bellSeen'); say('A bell rings from far below. The tower bell stays silent.', '#8ff5e6'); });
  }
  if ((id === 'stair' || id === 'nave') && !s.branch) { s.branch = id; save(); }
  if (id === 'landing' && s.handbell) setFlag('race');
  G.awaitingIntro = !!G.map.arena;
  if (id === 'ridge' && s.vesper && !s.tally2) say('Frost marks the high ledge. Something is scratched by a new gate.', '#bfe9ff');
}
// Show the first encounter when the boss is visible.
function arenaIntro(id, s) {
  if (id === 'sounding') {
    if (s.ladder && !s.duel) say('Wick: Back for more, Meadow?', '#ffb9a8');
    if (!s.ladder) later(0.8, () => speak({ lines: [
      ['wick', s.branch === 'stair' ? 'It keeps their shoes, Meadow. What kind of monster keeps the shoes?' : 'Thirty years. Not one gap. She had a fever for two of them.'],
      ['wick', 'Tune that bell and my brother rings it until he is old.'],
      ['wick', 'So no. You do not get past me.']] }));
    setFlag('ladder');
  }
  if (id === 'chamber' && !s.chamber) later(0.8, () => { setFlag('chamber'); speak({ lines: [
    [N, 'The gold bell of the first belfry hangs at the throat of a dragon.'],
    [N, 'Vesper does not bare her teeth. She lifts her head, and the water begins to keep time.']] }); });
  if (id === 'hall' && !s.hallSeen) later(0.8, () => { setFlag('hallSeen'); speak({ lines: [
    [N, 'Hoarfang fills the hall. Behind him, three curtains of clear ice seal the pass.'],
    ['wick', 'He cannot hear a thing through that glass. Ninety winters of nothing.'],
    ['wick', 'Break the curtains. I will hang my flame where it is safe.']] }); });
}
function storyHint() { // a returning hero learns where the new road starts
  const p = G.p;
  if (p.bellVisited && !p.story.bellSeen) say('Travelers say the Bellhaven bell rang out of turn last night.', '#8ff5e6');
}

// ---------- lasting rewards ----------
const ECHO_CD = 9;
// Echo Charm: now and then a skill rings twice, at half strength.
function echoCast(p, sk, mult) {
  if (!p.story.vesper || p.echoT > 0) return;
  p.echoT = ECHO_CD;
  later(0.32, () => { if (G.p !== p) return; fx('pulse', p.x, p.y - 30, 0.4, { radius: 70, color: '#74ffe9' }); castSkill(p, sk, mult * 0.5); sfx('bellTeal'); });
}
// One short hop in mid-air. A Ranger has one from the first level (Skyhop). Glass Step gives every hero one more, on a pane of frost.
const hops = p => (p.cls === 'ranger') + !!p.story.hoarfang;
function glassStep(p) {
  if (p.hop >= hops(p) || p.ground || p.rope || p.grace > 0 || p.hurtT >= 0.75) return false;
  const own = p.cls === 'ranger' && !p.hop;
  p.hop = (p.hop || 0) + 1; p.vy = -540; p.jumping = true; p.jumpBuffer = 0;
  if (own) { fx('skyhop', p.x, p.y, 0.46); teach(p); } else fx('pane', p.x, p.y, 0.4);
  sfx('jump');
  return true;
}

// ---------- rites: bosses that are answered, not slain ----------
// A rite keeps the seal contract of encounters.js: full damage lands only while m.seal.phase is 'open',
// and a clean dodge is what opens it. m.seal.cue is the line under the boss bar.
function ritePhase(m, phase, seconds, cue) { const q = m.seal; q.phase = phase; q.left = q.duration = seconds; if (cue !== undefined) q.cue = cue; }
function riteShut(m) { m.seal.floor = m.seal.alwaysDamageable ? 0 : Math.ceil(m.hp / 2); } // a new verse renews the shield
function riteOpen(m, seconds, cue) {
  ritePhase(m, 'open', seconds + Math.min(2, Math.abs(G.p.x - m.x) / 320), cue); // the walk to the boss is not part of the window
  burst(m.x, m.y - m.d.h / 2, 26, { k: 1, c: '255,219,99' });
  floatText(m.x, m.y - m.d.h, 'Break!', '#92ffbe'); sfx('quest');
}
const surface = p => p.ground || p.rope ? Math.min(GROUND, p.y) : floorAt(p.x, p.y); // the tier under the hero
function tide(m, tall) { // Vesper's waves cross the whole floor
  G.haz.push(tall ? { k: 'wave', art: 'tall', x: m.x - 20, y: GROUND, vx: -400, life: 3, atk: m.d.atk * 1.2, h: 80, len: 150 }
    : { k: 'wave', art: 'tide', x: m.x - 90, y: GROUND, vx: -430, life: 2.4, atk: m.d.atk, h: 34, len: 30 });
  sfx('dash'); G.shake = tall ? 0.25 : 0.12;
}
function zone(t, atk, art, hit, o) { G.haz.push({ k: 'zone', t, t0: t, life: t + 0.3, atk, art, hit, ...o }); }
const VERSES = [['tide', 'tide', 'tall'], ['tide', 'ring', 'tall'], ['tall', 'ring', 'tide'], ['ring', 'tide', 'tall']];
const VERSES2 = [['tall', 'ring', 'tide', 'tide'], ['ring', 'tall', 'ring', 'tide'], ['tide', 'tall', 'ring', 'tall']];
const VERSE_CUE = { tide: 'Tide wave! Jump it or climb', tall: 'Tall wave! Only a platform is safe', ring: 'Ringfall! Drop to the floor' };
const TIERS = [GROUND, 345, 260];
// Peal's second trick. away: how far the bell falls from the hero. slip: seconds to get there. catch: how close is close enough.
const PEAL = { away: 210, slip: 1.6, catch: 46, clang: 0.5 };
const RITES = {
  // Peal: jump every ring of a set and he laughs himself off the branch. Between sets he lets the handbell slip: catch it and he comes down after it.
  peal: {
    start(m) { m.y = m.baseY = 260; m.face = -1; m.seal = { rite: 'peal', turn: 0 }; riteShut(m); ritePhase(m, 'taunt', 2.6, 'Peal rings the handbell. Jump the golden rings!'); },
    update(m, dt) {
      const q = m.seal, p = G.p, k = m.hp / m.d.hp;
      q.left -= dt;
      if (q.phase === 'taunt') {
        m.y += clamp(260 - m.y, -700 * dt, 700 * dt); m.x += clamp(m.zone[0] - m.x, -700 * dt, 700 * dt);
        if (q.left > 0 || m.y !== 260) return;
        if (q.turn++ % 2) { q.bells = k > 0.5 ? 1 : 2; return this.slip(m); }
        q.n = k > 0.66 ? 3 : k > 0.33 ? 4 : 5; q.gap = 0; q.mark = p.hurtN;
        ritePhase(m, 'rings', q.n * 0.85 + 3.4, 'Jump the rings!');
      } else if (q.phase === 'slip') { // the one mark in his fight to stand on, not to leave
        if (q.left > 0) return;
        if (p.ground && Math.abs(p.x - q.bellX) < PEAL.catch) {
          sfx('coin'); if (--q.bells > 0) return this.slip(m);
          return ritePhase(m, 'fall', 0.4, 'You caught it! He jumps down after it');
        }
        sfx('bellTeal'); G.shake = 0.15; ritePhase(m, 'clang', PEAL.clang, 'Clang! Jump the rings');
      } else if (q.phase === 'clang') {
        if (q.left > 0) return;
        for (const dir of [-1, 1]) G.haz.push({ k: 'wave', art: 'ring', x: q.bellX, y: GROUND, vx: dir * 330, life: 3, atk: m.d.atk, h: 30, len: 20 });
        ritePhase(m, 'taunt', 2.2, 'Peal hauls the bell back up. Again!');
      } else if (q.phase === 'rings') {
        q.gap -= dt;
        if (q.n > 0 && q.gap <= 0) {
          const pair = k <= 0.33 && q.n === 2; // the last two of a late set come as a pair: one long jump
          G.haz.push({ k: 'wave', art: 'ring', x: G.map.w - 20, y: GROUND, vx: -(k > 0.5 ? 330 : 370), life: 3.6, atk: m.d.atk, h: 30, len: 20 });
          q.n--; q.gap = pair ? 0.2 : k > 0.5 ? 0.85 : 0.72; sfx('coin');
        }
        if (q.n > 0 || G.haz.some(h => h.art === 'ring' && h.x > arenaLeft() - 20)) return;
        if (p.hurtN !== q.mark) return ritePhase(m, 'taunt', 1.5, 'Peal cackles. Again!');
        q.fall = 0; ritePhase(m, 'fall', 0.4, 'He laughs so hard he slips!');
      } else if (q.phase === 'fall') {
        m.y = Math.min(GROUND, 260 + (1 - Math.max(0, q.left) / q.duration) ** 2 * (GROUND - 260)); m.x = m.zone[0] - (1 - Math.max(0, q.left) / q.duration) * 210;
        if (q.left > 0) return;
        m.y = GROUND; dust(m.x, m.y, 6); G.shake = 0.15;
        riteOpen(m, 4.6, 'Peal slipped! Attack now');
      } else if (q.left <= 0) { riteShut(m); ritePhase(m, 'taunt', 1.6, 'Back up the branch. Jump the rings!'); }
    },
    slip(m) { // it falls a run away from the hero, on the side with more room
      const q = m.seal, p = G.p, left = arenaLeft(), side = p.x < left + 360 ? 1 : -1;
      q.bellX = clamp(p.x + side * PEAL.away, left + 90, left + 640); riteShut(m); sfx('spit');
      ritePhase(m, 'slip', PEAL.slip, q.bells > 1 ? 'The bell slips, and slips again! Catch both' : 'The handbell slips! Be under it');
    },
    yield(m) {
      const again = flag('handbell');
      setFlag('handbell', 'You have the handbell. Neri is waiting at the dock, east of the Grove.');
      speak({ then: () => leave(m), lines: [
        [N, 'Peal holds the handbell out with both paws, very politely, as if he had only been minding it.'],
        [N, again ? 'Then he bows and is gone into the leaves. He will want a rematch.' : 'You take it. He bows and is gone into the leaves.']] });
    },
  },
  // Wick: Hang and Swap. Snuff her flame and she stumbles. Let it burst and she trades places with it.
  // Wick keeps her amber flame this time. She draws a line on the deck, then runs the marked lane.
  chartwick: {
    start(m) {
      m.face = -1; m.seal = { rite:'chartwick', n:0 }; riteShut(m);
      ritePhase(m,'watch',2.1,'Wick has the tide chart. Watch her lantern!');
    },
    update(m,dt) {
      const q=m.seal, p=G.p;
      q.left -= dt;
      if (q.phase === 'dash') {
        const f=clamp(1-q.left/q.duration,0,1);
        m.x=q.from+(q.to-q.from)*f;
        if (!safe(p) && Math.abs(p.x-m.x)<53 && p.y>GROUND-58) hurtPlayer(m.d.atk,m.face,true);
      }
      if (q.left>0) return;
      if (q.phase === 'watch' || q.phase === 'open') {
        riteShut(m); q.from=m.x;
        m.face=Math.sign(p.x-m.x) || -1; m.bs='raise';
        q.to=clamp(p.x+m.face*170,arenaLeft()+75,G.map.w-75);
        ritePhase(m,'trace',1.14,'Amber line! Jump her dash or take a spar');
        sfx('spit');
      } else if (q.phase === 'trace') {
        m.bs='walk'; m.moving=true; sfx('dash');
        ritePhase(m,'dash',.22+Math.abs(q.to-q.from)/1350);
      } else if (q.phase === 'dash') {
        m.moving=false; m.bs='raise';
        q.marks=[p.x]; if (enraged(m)) q.marks.push(p.x+(p.x<arenaCenter()?226:-226));
        ritePhase(m,'flare',1.18,'Leave the lantern light before it flares!');
      } else {
        for (const x of q.marks) {
          fx('pulse',x,GROUND-30,.41,{radius:98,color:'#ffbb59'});
          if (!safe(p) && Math.abs(p.x-x)<98) hurtPlayer(m.d.atk,Math.sign(p.x-x)||1,true);
        }
        m.bs='daze'; sfx('boom'); riteOpen(m,2.85,'Wick dropped the chart. Strike!');
      }
    },
    yield(m) {
      setFlag('seaChart','The Sunk Light is open here and in Driftmoor.');
      speak({then:()=>leave(m),lines:[
        ['wick', 'You won. Take it. And stop looking at my feet.'],
        [N, 'Wick has tied her boots together with a length of red cord.'],
        ['wick', 'Forty ships followed that light, Meadow. All forty are under us.'],
        ['wick', 'Take the chart to the tower. I will stay here and turn the next one back.']
      ]});
    }
  },
  kraken: {
    start(m) {
      m.seal={rite:'kraken', n:0, marks:[]}; riteShut(m);
      ritePhase(m,'sound',1.9,'Watch the water under the boards');
    },
    update(m,dt) {
      const q=m.seal, p=G.p;
      m.face=Math.sign(p.x-m.x)||m.face;
      if (q.phase==='sound'||q.phase==='strike') {
        const tx=clamp(p.x,arenaLeft()+260,G.map.w-260), diff=tx-m.x;
        if (Math.abs(diff)>36) { m.x+=Math.sign(diff)*Math.min(Math.abs(diff),95*bossSpdMult(m)*dt); m.moving=true; }
        else m.moving=false;
      } else m.moving=false;
      if ((q.left-=dt*(m.phase>=3?1.22:m.phase===2?1.1:1))>0) return;
      if (q.phase === 'sound' || q.phase === 'open' || (q.phase==='strike' && q.n< (enraged(m)?3:2))) {
        if (q.phase!=='strike') { riteShut(m); q.n=0; }
        q.n++; m.bs='tele'; q.marks=[p.x];
        for (const d of [-1,1]) {
          const x=p.x+d*(enraged(m)?238:295);
          if (x>arenaLeft() && x<G.map.w) q.marks.push(x);
        }
        sfx('spit'); ritePhase(m,'coil',enraged(m)?.96:1.22,'Tentacles! Get between the red rings');
      } else if (q.phase==='coil') {
        for(const x of q.marks) {
          fx('splash',x,GROUND,.4);
          if (!safe(p) && Math.abs(p.x-x)<66) hurtPlayer(m.d.atk,Math.sign(p.x-x)||m.face,true);
        }
        sfx('boom'); G.shake=.27; ritePhase(m,'strike',.62,'Watch for the next ring');
      } else if (q.phase==='strike') {
        ritePhase(m,'swell',1.08,'Jump the swell or climb to a spar!');
      } else {
        for (const d of [-1,1]) G.haz.push({k:'wave',art:'tide',x:m.x,y:GROUND,vx:d*445,h:39,len:32,life:2.1,atk:m.d.atk});
        if (bossPhase(m)>=2 && p.y<GROUND-20)
          G.haz.push({k:'shot',art:'salt',x:m.x,y:m.y-90,vx:(p.x-m.x)/0.85,vy:((p.y-24)-(m.y-90)-0.5*520*0.85*0.85)/0.85,g:520,life:1.4,floor:Math.min(floorAt(p.x,p.y),GROUND),atk:m.d.atk*0.85});
        m.bs='open'; sfx('dash'); riteOpen(m,3.6,'The eye is open. Strike!');
      }
    }
  },
  harbor: {
    start(m) {
      m.face=-1; m.seal={rite:'harbor', n:0}; riteShut(m);
      ritePhase(m,'track',2.4,'Watch the lens. Follow its light');
    },
    update(m,dt) {
      const q=m.seal,p=G.p, dx=p.x-m.x;
      if(q.phase==='track') {
        m.face=Math.sign(dx)||m.face;
        m.moving=Math.abs(dx)>115;
        if(m.moving) m.x=clamp(m.x+m.face*m.d.spd*bossSpdMult(m)*dt,arenaLeft()+70,G.map.w-70);
      } else if(q.phase==='sweep') {
        m.x=clamp(m.x+m.face*m.d.spd*0.35*bossSpdMult(m)*dt,arenaLeft()+70,G.map.w-70);
        m.moving=true;
      } else m.moving=false;
      if ((q.left-=dt*(m.phase>=3?1.2:m.phase===2?1.1:1))>0) return;
      if(q.phase==='track') {
        m.bs='tele'; q.high=!!(q.n++%2);
        ritePhase(m,'sweep',1.55,q.high?'High beam! Stay on the floor':'Low beam! Jump or take a platform');
      } else if(q.phase==='sweep') {
        if(!safe(p) && (q.high ? p.y<GROUND-55 : p.y>GROUND-55)) hurtPlayer(m.d.atk,m.face,true);
        sfx('boom'); G.shake=.2; ritePhase(m,'flash',.32,'Watch the falling light');
      } else if(q.phase==='flash') {
        q.marks=[p.x];
        if(enraged(m)) q.marks.push(p.x-220,p.x+220);
        ritePhase(m,'focus',1.12,'Step out of the columns of light!');
      } else if(q.phase==='focus') {
        for(const x of q.marks) {
          if(!safe(p) && Math.abs(x-p.x)<63) hurtPlayer(m.d.atk,m.face,true);
          fx('pulse',x,GROUND,.5,{radius:96,color:'#fff298'});
        }
        m.bs='open'; sfx('boom'); riteOpen(m,3.5,'Lens overheated. Strike the Warden!');
      } else {
        riteShut(m); m.bs='walk'; ritePhase(m,'track',1.6,'The lens turns again');
      }
    }
  },
  wick: {
    start(m) { m.face = -1; m.seal = { rite: 'wick', n: 0, flames: [] }; riteShut(m); ritePhase(m, 'stalk', 2.4, 'Wick hangs her flame. Strike it out before it bursts!'); },
    update(m, dt) {
      const q = m.seal, p = G.p, half = m.hp <= m.d.hp / 2, dx = p.x - m.x;
      q.left -= dt;
      m.y = Math.min(floorAt(m.x, m.y - 2), m.y + 700 * dt); // she drops off a ledge like anyone else
      if (q.phase === 'stalk') { // keeps a lamp's length away
        const want = Math.abs(dx) < 170 ? -Math.sign(dx) : Math.abs(dx) > 320 ? Math.sign(dx) : 0;
        m.x = clamp(m.x + want * m.d.spd * dt, arenaLeft() + 60, G.map.w - 60); m.moving = !!want; m.face = Math.sign(dx) || m.face; m.bs = 'walk';
        if (q.left <= 0) { m.moving = false; m.bs = 'raise'; ritePhase(m, 'hang', 0.5, 'Blue flame! Strike it out, or get clear'); sfx('spit'); }
      } else if (q.phase === 'hang') {
        if (q.left > 0) return;
        const tier = surface(p), spots = [[p.x + p.face * 46, q.n++ % 2 ? otherTier(p.x, tier) : tier]]; // in front of the hero, in plain sight
        if (half) spots.push([clamp(p.x + (p.x < arenaCenter() ? 230 : -230), arenaLeft() + 80, G.map.w - 80), GROUND]);
        q.flames = spots.map(([x, y]) => { const f = spawnMon('flame', x, x); f.x = clamp(x, arenaLeft() + 60, G.map.w - 60); f.y = f.hov = f.baseY = y; f.face = 1; return f; });
        q.mark = p.hurtN; m.bs = 'walk';
        ritePhase(m, 'burn', half ? 1.8 : 2.15);
      } else if (q.phase === 'burn') {
        if (q.flames.every(f => f.dead)) { m.bs = 'daze'; return riteOpen(m, 3.2, 'Snuffed! She stumbles. Attack now'); }
        if (Math.floor(q.left / 0.6) !== Math.floor((q.left + dt) / 0.6)) sfx('pick'); // three rising ticks
        if (q.left > 0) return;
        const alive = q.flames.filter(f => !f.dead), to = alive[0];
        for (const f of alive) {
          f.dead = true; G.shake = 0.2; sfx('boom');
          fx('pulse', f.x, f.y - 30, 0.4, { radius: 105, color: '#7fe9ff' }); burst(f.x, f.y - 30, 18, { k: 1, c: '127,233,255', v0: 120, v1: 320, g: 0, l0: 0.25, l1: 0.5 });
          if (!safe(p) && Math.hypot(p.x - f.x, p.y - f.y) < 105) hurtPlayer(m.d.atk, Math.sign(p.x - f.x) || 1, true);
        }
        fx('pulse', m.x, m.y - 30, 0.3, { radius: 50, color: '#7fe9ff' });
        m.x = to.x; m.y = to.y; m.face = Math.sign(p.x - m.x) || m.face; // the swap
        if (p.hurtN === q.mark) { m.bs = 'daze'; riteOpen(m, 1.5, 'She landed off balance. Strike!'); }
        else ritePhase(m, 'stalk', 1.5, 'She swapped places with it. Watch the next flame');
      } else if (q.left <= 0) { riteShut(m); m.bs = 'walk'; ritePhase(m, 'stalk', half ? 1.1 : 1.6, half ? 'Two flames now. Snuff both!' : 'Strike the flame out before it bursts!'); }
    },
    yield(m) {
      for (const f of m.seal.flames || []) f.dead = true;
      G.shake = 0.6; sfx('boom'); fx('swell', 0, GROUND, 1.6);
      setFlag('duel', 'The way to the Bell Chamber is open.');
      later(1.1, () => speak({ then: () => leave(m), lines: [
        [N, 'The floor heaves. A wave as tall as the room rolls through, and both of you jump it.'],
        ['wick', "That doesn't count. Nobody won that."],
        ['wick', 'It heard us. Fine. Go and look at it, Meadow. Then tell me I am wrong.']] }));
    },
  },
  // Vesper: the Tuning. Each verse is a few waves. Every one answered well lengthens the rest that follows.
  vesper: {
    start(m) { m.y = m.baseY = GROUND - 26; m.face = -1; m.seal = { rite: 'vesper', n: 0, set: [], good: 0 }; riteShut(m); ritePhase(m, 'sing', 2.6, 'The Tuning begins. Watch the water.'); },
    update(m, dt) {
      const q = m.seal, p = G.p, half = m.hp <= m.d.hp / 2;
      q.left -= dt;
      p.x = Math.min(p.x, m.x - 120); // her coils fill the far end of the room: no waiting out the song behind her
      const rest = q.phase === 'open' ? GROUND - 2 : GROUND - 26 + Math.sin(G.t * 1.7) * 6;
      m.y += (rest - m.y) * Math.min(1, 5 * dt);
      if (q.left > 0) return;
      if (q.phase === 'sing') {
        if (!q.set.length) { q.set = [...(half ? VERSES2 : VERSES)[q.n++ % (half ? VERSES2 : VERSES).length]]; q.good = 0; riteShut(m); }
        q.now = q.set.shift(); q.next = q.set[0]; q.mark = p.hurtN;
        ritePhase(m, 'draw', half ? 1.15 : 1.5, VERSE_CUE[q.now]); sfx('spit');
      } else if (q.phase === 'draw') {
        if (q.now === 'ring') { zone(0.05, m.d.atk * 1.1, 'ring', hero => hero.y < GROUND - 30); sfx('bellTeal'); }
        else tide(m, q.now === 'tall');
        ritePhase(m, 'release', q.now === 'ring' ? 0.6 : q.now === 'tall' ? 2.9 : 2.2);
      } else if (q.phase === 'release') {
        if (p.hurtN === q.mark) q.good++;
        if (q.set.length) ritePhase(m, 'sing', half ? 0.3 : 0.7, half ? 'Echo first: ' + VERSE_CUE[q.next].split('!')[0] + ' comes next' : undefined);
        else if (q.good) riteOpen(m, 1.2 + q.good * 1.4, 'In tune! Vesper rests her fins. Attack now');
        else ritePhase(m, 'sing', 1.6, 'Out of tune. Listen again.');
      } else ritePhase(m, 'sing', 1.2, 'The song turns. Watch the water.');
    },
    yield(m) {
      const again = flag('vesper');
      setFlag('vesper', 'Echo Charm: now and then, your skill rings twice.');
      later(0.9, () => speak({ then: () => { ripple('teal'); if (!again) say('The tide is falling. A door opens behind the Moonfall, and frost creeps along Stormridge.', '#8ff5e6'); }, lines: [
        [N, 'Vesper bows her head. The gold bell hangs within reach.'],
        [N, 'You strike it. The ring does not climb toward the town. It leans north.'],
        ['odo', 'Well. It was never talking to us.'],
        [N, again ? 'Vesper hums, in tune again until the next dusk.' : 'Vesper presses something small and bright into your hand: the Echo Charm.']] }));
    },
  },
  // Hoarfang: Fold and Rush. He marks a tier with frost, then crosses it. A clean dodge leaves him stunned at the wall.
  hoarfang: {
    start(m) { m.y = m.baseY = GROUND; m.face = -1; m.seal = { rite: 'hoarfang', n: 0, side: -1 }; riteShut(m); ritePhase(m, 'brace', 2.6, 'Hoarfang folds his wings. Watch for the frost line.'); },
    update(m, dt) {
      const q = m.seal, p = G.p, half = m.hp <= m.d.hp / 2;
      q.left -= dt;
      if (q.phase === 'rush') {
        m.x = q.from + (q.to - q.from) * (1 - Math.max(0, q.left) / q.duration); m.moving = true;
        if (!q.struck && !safe(p) && Math.abs(p.x - m.x) < 110 && p.y <= q.tier + 4 && p.y > q.tier - 70) { q.struck = true; hurtPlayer(m.d.atk, q.side, true); }
        if (q.left > 0) return;
        m.moving = false; q.side = -q.side; m.face = q.side; G.shake = 0.3; sfx('slam');
        if (q.second != null) { q.tier = q.second; q.second = null; m.y = q.tier; return ritePhase(m, 'line', 0.55); }
        m.y = GROUND; q.safe = null;
        if (p.hurtN === q.mark) riteOpen(m, 3.6, 'He hit the wall! Attack now');
        else ritePhase(m, 'brace', 1.3, 'He shakes it off. Watch the frost line.');
      } else if (q.left > 0) return;
      else if (q.phase === 'brace') {
        q.mark = p.hurtN; riteShut(m);
        if (q.n++ % 3 === 2) return ritePhase(m, 'glaze', half ? 1.25 : 1.6, 'Glass breath! Get off the floor');
        q.tier = surface(p) > 345 ? GROUND : surface(p) > 260 ? 345 : 260; q.second = q.safe = null;
        if (half) { // whiteout: two rushes, and Wick hangs her flame over the one tier he leaves alone
          const rest = TIERS.filter(t => t !== q.tier); q.safe = rest[q.n % 2]; q.second = rest[1 - q.n % 2];
          const near = G.map.plats.filter(s => s[0] >= arenaLeft() && s[1] === q.safe).map(s => s[0] + s[2] / 2).sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x))[0];
          q.flameX = near ?? clamp(p.x + 70, arenaLeft() + 80, G.map.w - 80);
        }
        m.y = q.tier;
        ritePhase(m, 'line', half ? 1.7 : 1.5, half ? "Whiteout! Stand by Wick's amber flame" : 'Frost line! Leave that tier');
        sfx('spit');
      } else if (q.phase === 'line') {
        q.from = m.x; q.to = q.side < 0 ? arenaLeft() + 120 : G.map.w - 120; q.struck = false;
        ritePhase(m, 'rush', 0.75); sfx('dash');
      } else if (q.phase === 'glaze') {
        zone(0.05, m.d.atk * 0.9, 'glaze', hero => hero.y > GROUND - 8); sfx('boom');
        ritePhase(m, 'brace', 0.9, 'The glaze shatters. Watch for the frost line.');
      } else ritePhase(m, 'brace', 1.1, 'He folds his wings again.');
    },
    yield(m) {
      const again = flag('hoarfang');
      setFlag('hoarfang', 'Glass Step! Press ↑ in midair for one more hop.');
      later(0.9, () => speak({ then: () => { ripple('white'); later(0.6, () => ripple('teal')); }, lines: [
        [N, 'The last curtain falls. Hoarfang kneels with a cracked horn, and Wick sets her hook on it.'],
        [N, 'One pull would silence the valley for good. Then a low note comes up through the open pass, from far below.'],
        ['wick', "Ninety winters calling and nobody answered. I'd have gone down there too."],
        [N, 'She lowers the pole. Hoarfang lifts his head and answers, and the whole pass rings.'],
        ['wick', "Call it even. Don't tell Neri I was counting."],
        [N, again ? 'Hoarfang settles. He likes a race, now and then.' : 'Frost gathers under your feet and holds: the Glass Step.']] }));
    },
  },
};
// The Foundry Twins: two bosses, one fight. Each wards the other, so a twin under her ward takes almost nothing.
// One of them winds up a spell. A heavy hit on her breaks it, and the ward she holds falls: the other twin is open for a moment, across the room.
// A spell that is not broken has to be dodged. A twin who falls alone stands up again, unless the other falls within `down` seconds. While one is down, the other has no ward.
// cast, window, rest, down: seconds. back: the share of health a twin stands up with. shot: seconds between the shots of the twin who is not casting, once either is under half.
const TWINS = { cast: 2.6, window: 5.5, rest: 1.4, down: 8, back: 0.3, shot: 2.2 };
const twinOf = m => (m.seal.lead || m).seal.pair.find(t => t !== m);
function twinStep(q, step, seconds, cue) { q.step = step; q.left = q.duration = seconds; if (cue) q.cue = cue; }
function twinFalls(m) { // true: she kneels and the fight goes on. false: the other is down already, so both fall for good
  const o = twinOf(m);
  if (o.seal.phase === 'down') { killMon(o); return false; }
  m.hp = 0; m.phase = 3; m.intermission = null; m.seal.phase = 'down'; m.seal.floor = 0; m.seal.casting = false; m.seal.downT = TWINS.down;
  floatText(m.x, m.y - m.d.h - 20, 'Down!', '#ffd23f'); sfx('slam'); G.shake = 0.3;
  say(`${m.d.name} is down. Bring ${o.d.name} down before she stands up again!`, '#ffd23f');
  return true;
}
function twinSpell(m, hard) { // returns how long the spell lasts and how to answer it
  const atk = m.d.atk;
  if (m.type === 'scald') { // Firewalk: flames run along the floor (and hero's ledge tier if elevated), both ways
    const walk = () => {
      const ty = surface(G.p);
      for (const dir of [-1, 1]) G.haz.push({ k: 'wave', art: 'firewalk', el: 'fire', x: m.x, y: GROUND, vx: dir * 360, life: 3.4, atk, h: 30, len: 20 });
      if (ty < GROUND - 20) for (const dir of [-1, 1]) G.haz.push({ k: 'wave', art: 'firewalk', el: 'fire', x: m.x, y: ty, vx: dir * 340, life: 3.2, atk: atk * 0.9, h: 30, len: 20 });
      sfx('dash');
    };
    walk(); if (hard) later(0.7, walk);
    return [hard ? 2.6 : 1.9, hard ? 'Firewalk, twice! Jump the flames' : 'Firewalk! Jump the flames'];
  }
  // Quench Glacial Slide: sliding ice blocks along the floor (and elevated tier if camped) + low-friction floor glaze
  const slide = () => {
    const ty = surface(G.p);
    for (const dir of [-1, 1]) G.haz.push({ k: 'wave', art: 'iceblock', el: 'water', x: m.x, y: GROUND, vx: dir * 320, life: 3.4, atk: atk * 0.9, h: 32, len: 24 });
    if (ty < GROUND - 20) for (const dir of [-1, 1]) G.haz.push({ k: 'wave', art: 'iceblock', el: 'water', x: m.x, y: ty, vx: dir * 300, life: 3.2, atk: atk * 0.85, h: 32, len: 24 });
    sfx('dash');
  };
  slide();
  later(0.85, () => zone(1.3, atk * 0.85, 'glaze', hero => hero.y > GROUND - 8, { foundry: true, slip: true, el: 'water' }));
  if (hard) later(1.2, slide);
  return [hard ? 3 : 2.2, hard ? 'Glacial Slide and slippery glaze! Jump the ice' : 'Glacial Slide! Jump the ice and watch the glaze'];
}
RITES.twin = { start(m) { m.seal = { rite: 'twins', phase: 'ward' }; }, update() {} }; // the second twin: the first one runs the fight
RITES.twins = {
  start(m) {
    const mirror = 2 * arenaCenter() - m.x;
    const o = spawnMon('quench', mirror, mirror);
    m.seal = { rite: 'twins', phase: 'ward', pair: [m, o], n: 0, shotT: TWINS.shot }; o.seal.lead = m;
    for (const t of [m, o]) { t.y = t.baseY = GROUND; riteShut(t); }
    twinStep(m.seal, 'rest', 2.8, 'Each wards the other. A heavy hit breaks a spell.');
  },
  update(m, dt) {
    const q = m.seal, p = G.p, pair = q.pair, hard = pair.some(enraged);
    for (const t of pair) {
      const s = t.seal, o = twinOf(t);
      t.face = Math.sign(p.x - t.x) || t.face;
      if (s.phase === 'down') {
        t.moving = false;
        if ((s.downT -= dt) > 0) continue;
        t.hp = Math.round(t.d.hp * TWINS.back); s.phase = 'ward'; riteShut(t);
        floatText(t.x, t.y - t.d.h - 20, 'She stands up!', '#ff9a9a'); sfx('spit');
        continue;
      }
      if (q.step === 'rest' && q.n > 0 && s.phase === 'ward') { // gently pace each twin on her side after the opening cast
        const side = t.type === 'scald' ? -1 : 1, base = arenaCenter() + side * 280;
        const wantX = clamp(base + Math.sin(G.t * 1.1 + side) * 140, arenaLeft() + 100, G.map.w - 100);
        if (Math.abs(wantX - o.x) >= 180 && Math.abs(wantX - t.x) > 8) {
          t.x = clamp(t.x + Math.sign(wantX - t.x) * 58 * bossSpdMult(m) * dt, arenaLeft() + 100, G.map.w - 100);
          t.moving = true;
        } else t.moving = false;
      } else t.moving = false;
      const open = o.seal.phase === 'down' || (q.step === 'window' && q.target === t);
      if (open && s.phase !== 'open') {
        s.phase = 'open'; burst(t.x, t.y - 30, 22, { k: 1, c: '255,219,99' }); floatText(t.x, t.y - t.d.h - 20, 'Break!', '#92ffbe'); sfx('quest');
        fx('wardBreak', t.x, t.y - 32, 0.5, { fromX: o.x, fromY: o.y - 32, cold: o.type === 'quench' });
      }
      if (!open && s.phase === 'open') { s.phase = 'ward'; riteShut(t); }
    }
    const up = pair.filter(t => t.seal.phase !== 'down');
    q.left -= dt;
    if (q.step === 'cast') {
      const c = q.caster, o = twinOf(c);
      if (c.seal.phase === 'down') return twinStep(q, 'rest', TWINS.rest);
      if (hard && o.seal.phase !== 'down' && (q.shotT -= dt) <= 0) { // the twin who is not casting keeps the hero busy
        q.shotT = TWINS.shot; const x = o.x + o.face * 16, y = o.y - 40, dx = p.x - x, dy = p.y - 24 - y, n = Math.hypot(dx, dy) || 1;
        G.haz.push({ k: 'shot', art: 'gust', twin: o.type, el: o.d.el, x, y, vx: dx / n * 300, vy: dy / n * 300, g: 0, life: 2.6, atk: o.d.atk * 0.6 }); sfx('spit');
      }
      if (c.seal.broken) {
        c.seal.casting = c.seal.broken = false; floatText(c.x, c.y - c.d.h - 30, 'Interrupt!', '#ffffff', '#ffb347'); sfx('quest');
        if (o.seal.phase === 'down') return twinStep(q, 'rest', TWINS.rest + 1.2, `${c.d.name}'s spell breaks. Strike her!`);
        q.target = o;
        if (hard && !G.haz.some(h => h.k === 'steam')) { // Thermal Shock steam wall at center: dash through to reach open twin
          G.haz.push({ k: 'steam', el: null, x: arenaCenter(), w: 72, life: 4.5, atk: c.d.atk * 0.85 });
          fx('steamWall', arenaCenter(), GROUND, 4.5, { w: 72, h: 220 });
        }
        return twinStep(q, 'window', TWINS.window, hard ? `${o.d.name} lost her ward! Dash through the steam wall` : `${o.d.name} lost her ward! Cross the room and strike`);
      }
      if (q.left > 0) return;
      c.seal.casting = false;
      const [time, answer] = twinSpell(c, hard);
      return twinStep(q, 'rest', TWINS.rest + time, answer);
    }
    if (q.left > 0) return;
    if (q.step === 'window') { q.target = null; return twinStep(q, 'rest', TWINS.rest, 'The ward is back.'); }
    const c = up.length > 1 ? pair[q.n++ % 2] : up[0]; // they take turns, and one alone casts every time
    if (!c) return;
    if (bossPhase(m) >= 2 && up.length === 2) { // Phase II+: Twins actively blink-reposition across the arena
      const fx0 = c.x, fy0 = c.y, o = twinOf(c);
      const nx = clamp(2 * arenaCenter() - c.x + (Math.random() < 0.5 ? -80 : 80), arenaLeft() + 120, G.map.w - 120);
      if (Math.abs(nx - o.x) > 120) {
        c.x = nx; fx('shadowstep', c.x, c.y, 0.36, { from: fx0, fromY: fy0 }); sfx('dash');
      }
    }
    q.caster = c; c.seal.casting = true; c.seal.broken = false; sfx('spit');
    twinStep(q, 'cast', TWINS.cast * (hard ? 0.8 : 1), `${c.d.name} casts ${c.type === 'scald' ? 'Firewalk' : 'Glacial Slide'}. Break it with a heavy hit!`);
  },
};
// Auldcinder, the dragon: three answers, and each is a different move. A clean answer to the first two opens it.
// Breath: a wall of fire crosses the whole room, floor to roof. Only a dash goes through it. Under half health a second wall comes from the other side.
// Dive: its shadow follows the hero, locks, and it falls there. Under half health it dives twice.
// Cinders (under half health): the floor burns, so climb. The dive follows at once, and a ledge is no place to stay.
// All times are in seconds. lock: how long before the dive the shadow stops. reach: how far from the dive its claws strike. wall: the speed of the fire.
const DRAGON = { inhale: 1.6, wall: 430, gap: 1.2, rise: 0.6, mark: 1.3, lock: 0.45, dive: 0.16, reach: 125, cinders: 1.7, home: 0.8, rest: 1.1, spent: 4.5, stuck: 3.6 };
function fireWall(m, side) { G.haz.push({ k: 'wave', art: 'fire', x: side > 0 ? G.map.w : arenaLeft(), y: GROUND, vx: -side * DRAGON.wall, life: arenaWidth() / DRAGON.wall, atk: m.d.atk, h: 900, len: 24 }); sfx('boom'); G.shake = 0.2; }
RITES.dragon = {
  start(m) { m.y = m.baseY = GROUND; m.face = -1; m.seal = { rite: 'dragon', side: 1, n: 0 }; riteShut(m); ritePhase(m, 'rest', 2.8, 'Auldcinder wakes. Watch its breath.'); },
  home(m) { // it flies to the side that is farther from the hero
    const q = m.seal; q.from = m.x; q.side = G.p.x < arenaCenter() ? 1 : -1; q.to = q.side > 0 ? G.map.w - 220 : arenaLeft() + 220;
    m.bs = 'fly'; m.face = Math.sign(q.to - m.x) || -q.side; ritePhase(m, 'home', DRAGON.home, 'It takes wing.'); sfx('dash');
  },
  dive(m, n) { m.seal.dives = n; m.bs = 'fly'; ritePhase(m, 'rise', DRAGON.rise, 'It leaps! Find its shadow'); sfx('dash'); },
  update(m, dt) {
    const q = m.seal, p = G.p, hard = enraged(m), clean = p.hurtN === q.mark;
    q.left -= dt * (m.phase >= 3 && ['rest', 'inhale', 'shadow'].includes(q.phase) ? 1.15 : 1);
    const k = 1 - Math.max(0, q.left) / q.duration;
    if (q.phase === 'home') { m.x = q.from + (q.to - q.from) * k; m.y = GROUND - Math.sin(k * Math.PI) * 150; }
    else if (q.phase === 'rise') m.y = GROUND - k * 620;
    else if (q.phase === 'shadow') { if (q.left > DRAGON.lock) q.x = clamp(p.x, arenaLeft() + 110, G.map.w - 110); }
    else if (q.phase === 'dive') m.y = GROUND - (1 - k) * 620;
    else if (q.phase === 'gale') { // Gale Push: directional wing-beat wind pushing the hero across the room
      if (!safe(p)) p.x = clamp(p.x - q.side * 150 * dt, arenaLeft() + 20, G.map.w - 20);
    }
    else if (q.phase === 'breath') {
      if (q.second && k >= q.second) { q.second = 0; fireWall(m, -q.side); }
      if (G.haz.some(h => h.art === 'fire')) return;
      m.bs = 'walk'; q.left = 0;
    } else if (q.phase === 'rest') {
      m.face = Math.sign(p.x - m.x) || m.face;
      if (q.settle > 0) { q.settle -= dt; m.moving = false; }
      else if (Math.abs(p.x - m.x) > 110) { // Auldcinder prowls aggressively toward the hero between moves
        m.x = clamp(m.x + m.face * 135 * bossSpdMult(m) * dt, arenaLeft() + 120, G.map.w - 120);
        m.moving = true;
      } else m.moving = false;
    }
    if (q.left > 0) return;
    if (q.phase === 'rest') {
      const move = (hard ? ['breath', 'gale', 'dive'] : ['breath', 'dive'])[q.n++ % (hard ? 3 : 2)];
      riteShut(m); q.mark = p.hurtN;
      if (move === 'dive') return this.dive(m, hard ? 2 : 1);
      m.bs = 'tele'; m.face = -q.side; sfx('spit');
      if (move === 'gale') {
        fx('galePush', arenaCenter(), GROUND, DRAGON.cinders, { face: -q.side, span: 480 });
        return ritePhase(m, 'gale', DRAGON.cinders, 'Gale push! Brace against the wind');
      }
      return ritePhase(m, 'inhale', DRAGON.inhale, hard ? 'It draws breath. Two walls: dash through both!' : 'It draws breath. Dash through the fire!');
    }
    if (q.phase === 'inhale') {
      fireWall(m, q.side); const time = arenaWidth() / DRAGON.wall + (hard ? DRAGON.gap : 0);
      q.second = hard ? DRAGON.gap / time : 0;
      return ritePhase(m, 'breath', time, hard ? 'Two walls of fire! Dash through both' : 'A wall of fire! Dash through it');
    }
    if (q.phase === 'breath') { if (!clean) return this.home(m); m.bs = 'daze'; return riteOpen(m, DRAGON.spent, 'It is out of breath! Attack now'); }
    if (q.phase === 'gale') { fireWall(m, q.side); return this.dive(m, 1); }
    if (q.phase === 'rise') { q.x = clamp(p.x, arenaLeft() + 110, G.map.w - 110); m.x = q.x; return ritePhase(m, 'shadow', DRAGON.mark, 'Its shadow is on you. Get away!'); }
    if (q.phase === 'shadow') { m.x = q.x; m.face = Math.sign(p.x - m.x) || m.face; return ritePhase(m, 'dive', DRAGON.dive); }
    if (q.phase === 'dive') {
      m.y = GROUND; G.shake = 0.35; sfx('slam'); fx('slam', m.x, m.y, 0.5);
      G.haz.push({ k: 'crater', x: m.x, r: 90, life: 6, atk: m.d.atk * 0.75 });
      fx('emberCrater', m.x, GROUND, 6, { r: 90 });
      if (hard && p.y < GROUND - 20) {
        const ang = Math.atan2((p.y - 24) - (m.y - 50), p.x - m.x);
        for (const off of [-0.12, 0.12])
          G.haz.push({ k: 'shot', art: 'gust', x: m.x, y: m.y - 50, vx: Math.cos(ang + off) * 310, vy: Math.sin(ang + off) * 310, g: 0, life: 2.5, atk: m.d.atk * 0.7 });
      }
      if (!safe(p) && Math.abs(p.x - m.x) < DRAGON.reach) hurtPlayer(m.d.atk * 1.2, Math.sign(p.x - m.x) || 1, true);
      if (!G.mons.includes(m)) return; // the blow ended the try, and the room started again
      if (--q.dives > 0) return this.dive(m, q.dives);
      if (p.hurtN !== q.mark) return this.home(m);
      m.bs = 'daze'; return riteOpen(m, DRAGON.stuck, 'Its claws are stuck! Attack now');
    }
    if (q.phase === 'open') { riteShut(m); return this.home(m); }
    m.y = GROUND; m.bs = 'walk'; q.settle = 0.12; ritePhase(m, 'rest', hard ? DRAGON.rest * 0.7 : DRAGON.rest, 'Watch its breath.'); // home
  },
};
function otherTier(x, tier) { // a surface near x that is not the one the hero stands on
  const here = [GROUND, ...G.map.plats.filter(q => x > q[0] + 20 && x < q[0] + q[2] - 20).map(q => q[1])].filter(y => y !== tier && y > 200);
  return here.length ? here[0] : tier;
}
// The Bell Diver keeps the Sump, halfway down The Drowned Vein. Two answers: jump his anchor on the way out and on the way back, and stand in the air bell while the water is up.
// Under half health a second air bell follows the first. throw: the speed of the anchor. far: where it turns. near: how close he walks. air: the half width of an air bell.
const DIVER = { rest: 1.4, haul: 0.95, throw: 500, far: 620, near: 190, flood: 2.7, again: 2.2, air: 62, wound: 3.8, breath: 3.4 };
RITES.diver = {
  start(m) { m.y = m.baseY = GROUND; m.seal = { rite: 'diver', n: 0, alwaysDamageable: true, floor: 0 }; ritePhase(m, 'rest', 2.6, 'Armored front! Dash behind him when he throws his anchor.'); },
  cast(m, dir) { // the anchor flies along the tier the hero stands on; facing stays locked so hero can flank
    const q = m.seal, from = dir === q.side ? m.x : q.end, to = dir === q.side ? q.end : m.x, time = Math.abs(to - from) / DIVER.throw;
    G.haz.push({ k: 'wave', art: 'anchor', from: m, x: from, y: surface(G.p), vx: dir * DIVER.throw, life: time, atk: m.d.atk, h: 30, len: 22 }); sfx('dash');
    ritePhase(m, dir === q.side ? 'throw' : 'pull', time + 0.02, dir === q.side ? 'Jump the anchor or dash behind him!' : 'It comes back! Jump again');
  },
  flood(m, seconds, cue) { // a spot the hero can run to, and never the one where they stand
    const q = m.seal, p = G.p, spots = [...G.map.plats.filter(s => s[0] >= arenaLeft() && s[1] === 345).map(s => [s[0] + s[2] / 2, 345]), ...[0.4, 0.6].map(k => [arenaLeft() + arenaWidth() * k, GROUND])];
    const near = spots.map(s => [Math.abs(s[0] - p.x), s]).sort((a, b) => a[0] - b[0]).filter(([d]) => d > 130);
    q.air = near[q.k++ % 2][1]; m.bs = 'tele'; sfx('spit'); ritePhase(m, 'flood', seconds, cue);
  },
  update(m, dt) {
    const q = m.seal, p = G.p, dx = p.x - m.x;
    q.left -= dt;
    if (q.phase === 'rest') {
      m.face = Math.sign(dx) || m.face; m.moving = Math.abs(dx) > 85;
      if (m.moving) m.x = clamp(m.x + m.face * m.d.spd * bossSpdMult(m) * dt, arenaLeft() + 60, G.map.w - 60);
    } else if (q.phase === 'flood' && q.air && !safe(p) && Math.abs(p.x - q.air[0]) > DIVER.air - 8) { // tide current pushes against the hero outside the Air Bell shelter
      const pushDir = Math.sign(p.x - q.air[0]) || 1;
      p.x = clamp(p.x + pushDir * 58 * dt, arenaLeft() + 20, G.map.w - 20);
    }
    if (q.left > 0) return;
    if (q.phase === 'rest') {
      m.moving = false; riteShut(m); q.mark = p.hurtN;
      if (q.n++ % 2) { q.floods = enraged(m) ? 2 : 1; q.k = q.n >> 1; return this.flood(m, DIVER.flood, 'The water rises! Stand in the air bell'); }
      m.bs = 'tele'; sfx('pick'); return ritePhase(m, 'haul', DIVER.haul, 'He swings his anchor. It comes back!');
    }
    if (q.phase === 'haul') {
      m.bs = 'walk'; q.side = Math.sign(dx) || m.face; m.face = q.side; q.end = clamp(m.x + q.side * DIVER.far, arenaLeft() + 20, G.map.w - 20);
      return this.cast(m, q.side);
    }
    if (q.phase === 'throw') return this.cast(m, -q.side);
    if (q.phase === 'pull') return p.hurtN === q.mark ? riteOpen(m, DIVER.wound, 'The chain winds around him! Attack now') : ritePhase(m, 'rest', DIVER.rest, 'He coils the chain again.');
    if (q.phase === 'flood') {
      const [x, y] = q.air; zone(0.05, m.d.atk * 1.2, 'flood', hero => Math.abs(hero.x - x) > DIVER.air || Math.abs(hero.y - y) > 60); sfx('boom');
      return ritePhase(m, 'drown', 0.35);
    }
    if (q.phase === 'drown') {
      if (--q.floods > 0 && p.hurtN === q.mark) return this.flood(m, DIVER.again, 'That bell is empty. Find the next one!');
      m.bs = 'walk';
      return p.hurtN === q.mark ? riteOpen(m, DIVER.breath, 'He is out of air too! Attack now') : ritePhase(m, 'rest', DIVER.rest, 'The water falls. Watch his anchor.');
    }
    riteShut(m); ritePhase(m, 'rest', enraged(m) ? DIVER.rest * 0.6 : DIVER.rest, 'He gets up. Watch his anchor.');
  },
};
// Option A Biome Alpha Hunt Rites (no invulnerable shields; each tests a clear combat verb).
RITES.matriarch = {
  start(m) { m.y = m.baseY = GROUND; m.seal = { rite: 'matriarch', phase: 'active', alwaysDamageable: true, floor: 0, vineT: 2.2, shotT: 3.4, left: 3, duration: 3, cue: 'Bramble Matriarch! Heavy hits clear her thorny vines.' }; },
  update(m, dt) {
    const q = m.seal, p = G.p, dx = p.x - m.x;
    m.face = Math.sign(dx) || m.face;
    if (m.stun > 0) { m.bs = 'open'; return; }
    m.bs = q.vineT < 0.7 ? 'tele' : 'walk';
    if (Math.abs(dx) > 80) { m.x = clamp(m.x + m.face * m.d.spd * bossSpdMult(m) * dt, arenaLeft() + 60, G.map.w - 60); m.moving = true; } else m.moving = false;
    if ((q.vineT -= dt) <= 0) {
      q.vineT = enraged(m) ? 4.2 : 5.4;
      for (const ox of [-95, 95]) {
        const vx = clamp(p.x + ox * (Math.random() < 0.5 ? 1 : -1), arenaLeft() + 90, G.map.w - 90);
        G.haz.push({ k: 'bramble', x: vx, r: 85, life: 9 });
        fx('brambleVine', vx, GROUND, 9, { r: 85 });
      }
      sfx('spit');
    }
    if ((q.shotT -= dt) <= 0) {
      q.shotT = enraged(m) ? 2.6 : 3.5;
      const sx = m.x + m.face * 32, sy = m.y - 54, ang = Math.atan2((p.y - 24) - sy, p.x - sx);
      for (const off of (enraged(m) ? [-0.14, 0.14] : [0]))
        G.haz.push({ k: 'shot', art: 'thorn', x: sx, y: sy, vx: Math.cos(ang + off) * 310, vy: Math.sin(ang + off) * 310, g: 0, life: 2.4, atk: m.d.atk * 0.8 });
      sfx('spit');
    }
  },
};
RITES.broodmother = {
  start(m) { m.y = m.baseY = m.hov = 290; m.seal = { rite: 'broodmother', phase: 'active', alwaysDamageable: true, floor: 0, addT: 2.0, shotT: 3.0, gloomT: 1.5, left: 3, duration: 3, cue: 'Gloom Broodmother! Detonate Cinderpuffs onto her!' }; },
  update(m, dt) {
    const q = m.seal, p = G.p, dx = p.x - m.x;
    m.face = Math.sign(dx) || m.face;
    if (m.stun > 0) { m.bs = 'open'; m.y = Math.min(GROUND - 48, m.y + 180 * dt); return; }
    m.bs = q.addT < 0.7 ? 'tele' : 'walk';
    m.hov = clamp(p.y - 110, 150, 300) + Math.sin(m.ph * 2.1) * 24;
    m.y += (m.hov - m.y) * Math.min(1, 4 * dt);
    const tx = clamp(p.x + Math.sin(m.ph * 1.35) * 180, arenaLeft() + 100, G.map.w - 100);
    m.x = clamp(m.x + Math.sign(tx - m.x) * Math.min(Math.abs(tx - m.x), m.d.spd * bossSpdMult(m) * dt), arenaLeft() + 100, G.map.w - 100);
    if ((q.addT -= dt) <= 0) {
      q.addT = enraged(m) ? 6.2 : 8.0;
      const adds = G.mons.filter(o => !o.dead && !o.d.boss && !o.d.prop && o.x >= arenaLeft());
      if (adds.length < 3) {
        const c1 = spawnMon('cinder', clamp(m.x - 90, arenaLeft() + 60, G.map.w - 60), clamp(m.x + 90, arenaLeft() + 60, G.map.w - 60), GROUND);
        c1.hp = Math.max(40, Math.round(m.d.hp * 0.06));
        if (adds.length < 2) {
          const sm = spawnMon('salve', clamp(m.x - 120, arenaLeft() + 80, G.map.w - 80), clamp(m.x + 120, arenaLeft() + 80, G.map.w - 80), 260);
          sm.hp = Math.max(50, Math.round(m.d.hp * 0.07));
        }
        sfx('spit');
      }
    }
    if ((q.shotT -= dt) <= 0) {
      q.shotT = enraged(m) ? 2.4 : 3.2;
      const dy = p.y - 24 - (m.y - 36), n = Math.hypot(dx, dy) || 1;
      G.haz.push({ k: 'shot', art: 'spore', x: m.x, y: m.y - 36, vx: dx / n * 280, vy: dy / n * 280, g: 0, life: 2.5, atk: m.d.atk * 0.8 });
      sfx('spit');
    }
    if (bossPhase(m) > 1 && (q.gloomT -= dt) <= 0) { // Gloom: from phase II she puts out the hero's sight. Any kill brings it back.
      q.gloomT = enraged(m) ? 6.5 : 9; q.cue = 'Gloom takes your sight! Strike down her brood to see.';
      const x = p.x, y = p.y - 28, r = 105;
      G.haz.push({ k: 'zone', art: 'gloom', x, y, r, t: 1.1, t0: 1.1, atk: m.d.atk * 0.4, blind: 7, hit: h => Math.hypot(h.x - x, h.y - 28 - y) < r });
      sfx('gust');
    }
  },
};
RITES.ironback = {
  start(m) { m.y = m.baseY = GROUND; m.plates = 3; m.seal = { rite: 'ironback', phase: 'active', alwaysDamageable: true, floor: 0, chargeT: 2.4, charge: 0, left: 3, duration: 3, cue: 'Ironback Alpha! Heavy hits and back attacks peel his 3 armor plates.' }; },
  update(m, dt) {
    const q = m.seal, p = G.p, dx = p.x - m.x, pace = 1 + (3 - (m.plates ?? 3)) * 0.22, spd = bossSpdMult(m);
    if (m.stun > 0) { q.charge = 0; m.y = GROUND; m.bs = 'walk'; return; }
    if (q.charge > 0) {
      q.charge -= dt; m.bs = 'walk'; m.moving = true;
      m.x = clamp(m.x + m.face * m.d.spd * 3.8 * pace * dt, arenaLeft() + 50, G.map.w - 50);
      const dur = q.chargeDur || 0.55;
      m.y = q.leapY < GROUND ? GROUND + (q.leapY - GROUND) * Math.sin((1 - Math.max(0, q.charge) / dur) * Math.PI) : GROUND;
      if (q.charge <= 0) {
        m.y = GROUND; m.moving = false;
        G.haz.push({ k: 'wave', x: m.x, y: GROUND, vx: m.face * 320, life: 1.1, atk: m.d.atk * 0.85 });
        if (q.leapY < GROUND - 24) G.haz.push({ k: 'wave', x: m.x, y: q.leapY, vx: m.face * 320, life: 1.1, atk: m.d.atk * 0.85 });
        q.chargeT = Math.max(1.4, 3.0 / pace);
      }
      return;
    }
    m.face = Math.sign(dx) || m.face;
    q.chargeT -= dt * spd;
    if (q.chargeT < 0.7) { m.bs = 'tele'; m.moving = false; }
    else { m.bs = 'walk'; m.moving = Math.abs(dx) > 95; if (m.moving) m.x = clamp(m.x + m.face * m.d.spd * pace * spd * dt, arenaLeft() + 50, G.map.w - 50); }
    if (q.chargeT <= 0) {
      q.leapY = p.y < GROUND - 24 ? p.y : GROUND;
      q.chargeDur = q.charge = 0.55;
      if (p.y < GROUND - 110) {
        const ddx = p.x - m.x, ddy = (p.y - 24) - (m.y - 46), len = Math.hypot(ddx, ddy) || 1;
        G.haz.push({ k: 'shot', art: 'spore', x: m.x, y: m.y - 46, vx: ddx / len * 300, vy: ddy / len * 300, g: 0, life: 2.4, atk: m.d.atk * 0.8 });
      }
      sfx('dash');
    }
  },
};
RITES.frostclaw = {
  start(m) {
    m.y = m.baseY = GROUND;
    const mate = spawnMon('floe', arenaCenter() + 180, arenaCenter() + 180, 260);
    mate.hp = Math.max(200, Math.round(m.d.hp * 0.22));
    m.seal = { rite: 'frostclaw', phase: 'active', alwaysDamageable: true, floor: 0, mate, lungeT: 2.2, lunge: 0, stillX: G.p.x, stillT: 0, left: 3, duration: 3, cue: "Rimepack Alpha! Keep moving to avoid Floe's ice marks." };
  },
  update(m, dt) {
    const q = m.seal, p = G.p, dx = p.x - m.x;
    // Floe partner marks spots where hero stands still > 0.8s
    if (q.mate && !q.mate.dead) {
      if (Math.abs(p.x - q.stillX) < 24) {
        if ((q.stillT += dt) >= 0.8) { q.stillT = 0; shard(q.mate, p.x); sfx('spit'); }
      } else { q.stillX = p.x; q.stillT = 0; }
    }
    if (m.stun > 0) { q.lunge = 0; m.bs = 'walk'; return; }
    if (q.lunge > 0) {
      q.lunge -= dt; m.bs = 'charge'; m.moving = true;
      m.x = clamp(m.x + m.face * m.d.spd * 3.2 * dt, arenaLeft() + 50, G.map.w - 50);
      if (p.y > m.y + 30) m.y = m.baseY = GROUND;
      if (q.lunge <= 0) { m.moving = false; q.lungeT = enraged(m) ? 1.8 : 2.5; }
      return;
    }
    m.face = Math.sign(dx) || m.face;
    q.lungeT -= dt * bossSpdMult(m);
    if (q.lungeT < 0.55) { m.bs = 'tele'; m.moving = false; }
    else {
      m.bs = 'walk'; m.moving = Math.abs(dx) > 75;
      if (m.moving) m.x = clamp(m.x + m.face * m.d.spd * bossSpdMult(m) * dt, arenaLeft() + 50, G.map.w - 50);
      // Frostclaw leaps onto the hero's platform if they camp above!
      if (p.ground && p.y < m.y - 30 && Math.abs(dx) < 260) { m.y = m.baseY = p.y; dust(m.x, m.y, 6); sfx('jump'); }
      else if (p.y > m.y + 30) { m.y = m.baseY = GROUND; }
    }
    if (q.lungeT <= 0) { q.lunge = 0.42; sfx('dash'); }
  },
};
function beginRite(m) { m.behavior = (b, dt) => { if (b.seal.phase !== 'calm') RITES[b.d.ai].update(b, dt); }; RITES[m.d.ai].start(m); }
// The boss is beaten but stays in the room, calm. The dragons rest there until the hero leaves.
function spare(m) {
  m.hp = 0; m.bs = 'walk'; m.moving = false;
  m.seal = { rite: m.seal.rite, phase: 'calm', floor: Infinity, left: 1, duration: 1, cue: '' };
  G.haz = [];
  RITES[m.d.ai].yield(m);
}
const puff = (x, y, rx, ry) => burst(x, y, 16, { k: 2, c: '255,255,255', v0: 30, v1: 140, g: -40, l0: 0.3, l1: 0.7, r0: 4, r1: 9, rx, ry });
function leave(m) { m.dead = true; puff(m.x, m.y - m.d.h / 2, m.d.w / 3, m.d.h / 3); } // Peal and Wick slip away when their scene ends
function walkOn(stop) { // she is gone from this road, and the note says which one comes next
  const n = G.map.npcs.find(n => n.id === 'wick');
  puff(n.x, (n.y || GROUND) - 30, 12, 22);
  setFlag('walk' + (stop + 1), 'Wick takes the road to ' + MAPS[WALK[stop + 1]].name + '.');
}
