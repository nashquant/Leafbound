'use strict';
// Leafbound quests: a few long ones instead of many errands. Each teaches a rule of the fight and a piece of the valley's past,
// ends on a question that only the clues answer, and pays with a keepsake that grows with the hero.
// Like game.js, nothing here touches the DOM or the canvas. ui.js shows the journal; draw.js paints the marks.

// The people a journal entry can name. at: the words after the map's name. The map itself comes from MAPS.
const PEOPLE = {
  elder: ['Elder Mira', 'Elder of Hearthvale', 'by the cracked bell with flowers in it', 'She keeps the old rhyme of the town, and half of what it means. She also teaches the class paths.'],
  clover: ['Clover', 'Gardener of Sunny Meadow', 'by the town gate', 'She tends the flower beds outside Hearthvale. Her family came with the first walkers.'],
  sorrel: ['Sorrel', 'Scout of Whisperwood', 'on the first ledge from the meadow', 'Sorrel hangs the trail lanterns, loses them to the Hootlings and hangs them again.'],
  flint: ['Smith Flint', 'Smith of Hearthvale', 'at the forge, and on the first ledge of Glowcave', 'Flint works the ore of Glowcave. His grandmother was a miner there before the doors were sealed.'],
  penn: ['Penn', 'Courier of Stormridge', 'on the first ledge, next to the Glowcave gate', 'Penn carries the letters between Hearthvale and Bellhaven over the ridge, storm or shine. Nobody knows the old roads better.'],
  neri: ['Neri', 'Bell apprentice of Bellhaven', 'at the bell tower', 'The bell passes to him at the festival. He hears what is wrong with it better than anyone.'],
  wick: ['Wick', 'Lamplighter, and your rival', 'one step ahead of you', "Neri's older sister. She wants the bell silent. She calls you Meadow and keeps the score."],
  odo: ['Odo', 'Ferryman of Bellroot Grove', 'at the dock on the far side of the Grove', 'He tuned bells until there was nothing left to tune. Now he rows the ferry.'],
  peal: ['Peal', 'Bell monkey of Bellroot Grove', 'on the old branch, above the first ropes', "He steals Neri's practice bell whenever Neri practises badly."],
  cinder: ['Cinder', 'Ember fox with a bell collar', 'always one stop ahead', 'The lead fox of the old ember road. It waits where the ground is safe.'],
};
// A step is one of: talk (npc, map, lines, ask), kill (type, n, how), act (n interrupts), find (spots, secs), foe (a named Giant), clear (a dungeon).
// how: what the last blow must be: finish (third strike or X), back, open (back or stunned), air, blast (a Cinderpuff), clean (no hit taken).
// goal: the HUD line. hint: how, for the journal. tale: a scene when the step ends. note: what the hero learned; the journal keeps it.
const QUESTS = {
  mira1: { name: 'The Pairs on the Post', giver: 'elder', lvl: 1, levels: 3, gear: 'quest_tally', r: 3, crystals: 1, scrap: 60, items: { emberdust: 8, runespark: 3, hp: 10 },
    why: 'Hearthvale has a rhyme about counting, and nobody left who knows what was counted. A post on the hill of Dusk Watch is covered in marks. Mira wants to know who made them.',
    pitch: [['mira', 'You came by the east road, so you do not know our rhyme. Count them both or lose your sleep.'],
      ['mira', 'We all say it. Not one of us knows what it counts. There is a post on Dusk Watch that might.'],
      ['mira', 'I am too old for that hill, and you are too green. Learn to fight on the way up. Clover is at the meadow gate.']],
    steps: [
      { talk: 'clover', map: 'meadow', goal: 'Talk to Clover in Sunny Meadow', hint: 'Walk east out of Hearthvale. Clover stands right behind the gate.',
        lines: [['clover', 'Mira sent you up the hill? Then hold still and listen. Do not hammer away. Count your strikes.'],
          ['clover', 'One, two, three. The third one is a finisher. It hits harder and it throws them back.'],
          ['clover', 'The Bumblepuffs are in my beds again. Show me eight of them falling to a third strike.']] },
      { kill: 'puff', n: 8, how: 'finish', map: 'meadow', goal: 'Finish Bumblepuffs on the third strike', hint: 'Attack three times in a row. Only a blow from the third strike, or the X power, counts.' },
      { talk: 'clover', map: 'meadow', goal: 'Return to Clover', hint: 'She is next to the Hearthvale gate.',
        lines: [['clover', 'Good. Now the beetles. A beetle picks a spot, pulls back and runs at it. It cannot turn on the way.'],
          ['clover', 'So do not be on that spot. Step aside, or dash right through it, and strike its back.'],
          ['clover', 'My mother planted this slope. Her mother walked here from the west with nothing but seeds in her coat.']],
        note: 'The families of Hearthvale walked here from the west. They did not come from this land.' },
      { kill: 'beetle', n: 8, how: 'back', map: 'meadow', goal: 'Defeat Clover Beetles from behind', hint: 'Tap an arrow twice to dash through a charge. A blow from behind shows "Back!".' },
      { talk: 'sorrel', map: 'wood', goal: 'Find Sorrel in Whisperwood', hint: 'Cross the whole meadow to its east gate. Sorrel waits on the first ledge of the wood.',
        lines: [['sorrel', 'Up to the watch? Then you will meet the one that nests there. It drinks the light out of my lanterns.'],
          ['sorrel', 'Everything in this wood draws back before it strikes. That moment is yours. Land a third strike in it.'],
          ['sorrel', 'They drop like a stone. Stop six of them and I will believe you can make that climb.']] },
      { act: 'interrupt', n: 6, map: 'wood', goal: 'Interrupt attacks', hint: 'Hit a monster with your third strike, or the X power, while it winds up. Thornlings and Hootlings warn you clearly.' },
      { talk: 'count', map: 'watch', goal: 'Read the post on Dusk Watch', hint: 'The gate is on the high terrace of Sunny Meadow and opens at level 10. The post stands near the summit. Every tier is a jump.',
        lines: [['', 'The marks cover the whole post, always in pairs. One for the town and one for the deep.'],
          ['', 'The lowest pairs sit at the height of a child. They climb a little every year, all cut by the same left hand.'],
          ['', 'The highest pairs are shaky. Above them the wood is bare.'],
          ['', 'The light of your lamp goes thin. Something has landed behind you.']],
        note: 'The marks are pairs. The lowest sit at the height of a child, the highest at the height of a grown hand. One left hand cut them all.' },
      { foe: { mon: 'owl', name: 'Dimmerel, Drinker of Lamps', map: 'watch', at: [3400, 3640, -640], hp: 18, atk: 1.1, with: [['moth', 2]] }, goal: 'Defeat Dimmerel', hint: 'It hunts around the summit of Dusk Watch. It draws back before each dive: interrupt it.',
        note: 'Dimmerel only ever drank the lamps that were left on the summit. Someone used to leave one there every night.' },
      { talk: 'elder', map: 'town', goal: 'Tell Mira what the post says', hint: 'She wants an answer. Read your notes in the journal first.',
        lines: [['mira', 'Pairs. One for the town and one for the deep. So there were two of them to count.'], ['mira', 'But who stood up there every dusk to do it? What did the marks tell you?']],
        ask: ['Who kept the count on the post?', 0, ['One person, from childhood to old age', 'A new keeper every night', 'The Hootlings, to mark their nests'], 'No. Think of how high the marks begin, and how many hands cut them.'],
        note: 'One person kept the count for a whole life: the grandmother of Mira.' },
    ],
    truth: "She was left-handed. Mira's grandmother walked out of the west as a girl, with a cracked bell in her arms. Every dusk of her life she climbed the hill and listened for two bells. She never told anyone how often she heard only one." },

  clover: { name: 'The Flood Line', giver: 'clover', lvl: 5, levels: 2.5, gear: 'quest_bloom', r: 3, crystals: 1, scrap: 60, items: { emberdust: 8, runespark: 4, hp: 10 },
    why: 'One flower in the valley only grows along a single line, over hills and rivers, always at the same height. Clover thinks that the line is older than any garden.',
    pitch: [['clover', 'Do you see this blue one? I never planted it. Nobody did. It only grows on one line.'],
      ['clover', 'Over the Downs, over the Millrace, always at the same height. Flowers do not do that by themselves.'],
      ['clover', 'Follow it for me. The roots will show which way it came. The good ones grow where only a dash will take you.']],
    steps: [
      { find: 'bloom', map: 'downs', spots: [[1660, 175], [2020, 175], [2500, 175], [3900, 130], [5800, 175]], goal: 'Follow the glassblooms on Windmill Downs', hint: 'The gate stands on the high terrace in the east of Hearthvale. Jump, then tap an arrow twice in the air to dash. The blooms grow on the skyway.',
        tale: [['', 'Five blooms, five clumps of silt. Every root points east, as if a hand had combed them all.']],
        note: 'On the Downs, every root of the glassblooms is combed toward the east.' },
      { find: 'bloom', map: 'race', spots: [[1015, 175], [1915, 260], [3828, 175], [6300, 110]], goal: 'Follow the glassblooms over the Millrace', hint: 'The way in is a ledge on Windmill Downs, near the Hearthvale gate. Deep water costs half of your health.',
        tale: [['', 'The silt is the same grey here. You cut through it with a thumbnail. One single band, with no layers.'], ['', 'On the middle bank a millstone rolls over in its sleep. Then it stands up.']],
        note: 'The silt under the blooms is one single band, with no layers. It came once.' },
      { foe: { mon: 'bulwark', name: 'Old Grindle, the Millstone', map: 'race', at: [2400, 2650, 430], hp: 11, atk: 1.15, shell: 0.15 }, goal: 'Defeat Old Grindle', hint: 'It sleeps on the first bank of Millrace Stones. Its front is stone: hit its back, or interrupt the charge.',
        tale: [['', 'Pressed into the shell is a child\'s wooden boat. The name on it is spelled the way they spell it in Bellhaven.']],
        note: 'A toy boat from the west was stuck in the shell of Old Grindle, far uphill from any river.' },
      { talk: 'clover', map: 'meadow', goal: 'Show Clover what the roots say', hint: 'She wants an answer. Read your notes in the journal first.',
        lines: [['clover', 'Combed east, one grey band, and a boat on a hill. I think I know. Say it first, so I am not the only one.']],
        ask: ['What drew the line?', 1, ['The millrace. A little water every spring', 'A flood from the west, in a single night', 'The storm. Rain from the ridge'], 'That does not fit. Which way do the roots point, and how many bands of silt are there?'],
        note: 'The glassblooms mark the edge of a flood that came from the west in one night.' },
    ],
    truth: 'The line is a shore. One night the water rose out of the west and stopped here, and it carried seeds from the gardens it had drowned. The families of Hearthvale did not choose this hill for its view. It was the first dry ground.' },

  sorrel: { name: 'The Road of Lanterns', giver: 'sorrel', lvl: 10, levels: 2.5, gear: 'quest_cloak', r: 3, crystals: 2, scrap: 90, items: { emberdust: 8, runespark: 5, hp: 12 },
    why: "The Hootlings steal Sorrel's lanterns, and everybody calls them thieves. But they always hang them again, in one row, over the same old trees of Lantern Hollow.",
    pitch: [['sorrel', 'Thieves, says Mira. Then why do they hang every lantern up again?'],
      ['sorrel', 'Always in Lantern Hollow, always in one row from west to east. I want to see that row burning once.'],
      ['sorrel', 'You will need to fight in the trees, not under them. Show me that you can.']],
    steps: [
      { kill: 'owl', n: 8, how: 'air', map: 'wood', goal: 'Strike down Hootlings in the air', hint: 'Jump, and land the last blow before your feet touch the ground. Hootlings fly low after a dive.' },
      { find: 'lantern', map: 'hollow', secs: 50, spots: [[500, 90], [1600, 90], [2650, 90], [3800, 90], [5200, 90], [6300, 175]], goal: 'Light the row of old lanterns', hint: 'The gate is in the crowns of Whisperwood. The first lantern starts the clock. Touch the rest from west to east before the first one dies. Stay up in the trees.',
        tale: [['', 'For a moment the whole row burns. From the first lantern you can see the second, and never the third.'], ['', 'Each one hangs low, at the height of a hand that holds another hand.'], ['', 'The trees go quiet. Then the mother of all of them comes down to see who lit her road.']],
        note: 'From each lantern you can see the next one and no farther. They hang low, for people who walk hand in hand.' },
      { foe: { mon: 'solmoth', name: 'Gloam, Keeper of the Row', map: 'hollow', at: [6500, 7000, 330], hp: 26, atk: 1.5, with: [['owl', 2], ['salve', 1]] }, goal: 'Outlast Gloam', hint: 'It waits in the east of Lantern Hollow and mends itself and its friends. A third strike during the glow stops the healing.',
        note: 'Gloam did not attack the lanterns. It stood between them and you.' },
      { talk: 'clover', map: 'meadow', goal: 'Ask Clover about the walk', hint: 'Her family came with the first walkers. She is by the Hearthvale gate.',
        lines: [['clover', 'Lanterns in a row? Grandmother told it like this. Forty families, and they could not all walk at one pace.'],
          ['clover', 'So the first ones hung a light at every stop and left it burning. For whoever was still behind.'],
          ['clover', 'She said the owls flew with them. I thought that part was for children.']],
        note: 'The first families left a burning lantern at every stop for whoever was still behind. The owls flew with them.' },
      { talk: 'sorrel', map: 'wood', goal: 'Tell Sorrel why the owls steal', hint: 'Sorrel wants an answer. Read your notes in the journal first.',
        lines: [['sorrel', 'I saw it from here. The whole row, burning. I have hung lanterns all my life and I never made anything like it.'], ['sorrel', 'So tell me. What are they doing with my lanterns?']],
        ask: ['Why do the Hootlings hang the lanterns?', 2, ['To light their nests', 'To lure travelers into the trees', 'To keep the road lit for whoever is still behind'], 'Hm. Then why in a row, and why so low? Who was that row for?'],
        note: 'The Hootlings still light the road of the walkers, for people who never arrived.' },
    ],
    truth: 'Half of the people never came. They stayed close to the water and built another town. Nobody told the owls that the walk was over. Ninety winters later they still hang a light at every stop, so that the last ones will find the way.' },

  mira2: { name: 'The Forty-First Tag', giver: 'elder', lvl: 12, after: 'mira1', levels: 3, gear: 'quest_pick', r: 3, crystals: 3, scrap: 120, items: { runespark: 6, voidcore: 3, hp: 15 },
    why: 'The miners of Glowcave sealed a door and never spoke of it. Something behind the crystal has started to stir at dusk. Mira wants to know what they left behind before she lets anyone open it.',
    pitch: [['mira', 'My grandmother counted two bells. Under Glowcave, something answers when only one of them rings.'],
      ['mira', 'The miners left in one night and sealed a door behind them. They would not say what they left.'],
      ['mira', 'Find out before the thing wakes up fully. Start with Flint. His grandmother held the hammer that closed that door.']],
    steps: [
      { talk: 'flint', map: 'cave', goal: 'Ask Flint about the sealed door', hint: 'He is on the first ledge of Glowcave, past Whisperwood.',
        lines: [['flint', 'The door. Yes. Grandmother never worked metal again after that night, and she never said why.'],
          ['flint', 'Look in Glimmer Shafts. The crew slept there. But the Bulwarks moved in, and you will not get through a Bulwark from the front.'],
          ['flint', 'Break its charge and it sits there with its shell open. Do that five times and the rest will keep their distance.']] },
      { kill: 'bulwark', n: 5, how: 'open', map: 'shafts', goal: 'Break Bulwark Beetles', hint: 'The gate to Glimmer Shafts is on a low ledge in Glowcave. A third strike during the wind-up stuns a Bulwark and opens its shell.' },
      { find: 'tag', map: 'shafts', spots: [[700, 260], [1385, 175], [2200, 90], [3700, 130], [5300, 90], [6200, 175]], goal: "Find the crew's brass tags", hint: 'Six tags hang on the upper ledges of Glimmer Shafts. The minimap shows the next one.',
        tale: [['', 'Five tags with five names. Each one is crossed out twice: once going down, once coming up.'], ['', 'The sixth tag says Foreman. It is crossed out three times. Down. Up. Down.'], ['', 'On the back, in a hurry: 41 went in. I count 40.']],
        note: 'Every tag is crossed out twice, down and up. The tag of the foreman is crossed out three times: down, up, down. On its back: 41 went in. I count 40.' },
      { kill: 'golem', n: 1, map: 'depths', goal: 'Silence the Crystal Golem', hint: 'The rope above the first gallery of Glowcave leads to Crystal Depths. Break the pylons that feed it.',
        tale: [['', 'The crystal goes dark. In the silence you hear it at last: a slow knocking, from behind the sealed door.'], ['', 'It knocks forty-one times. Then it starts again.']],
        note: 'Something behind the sealed door knocks forty-one times, and starts again.' },
      { talk: 'elder', map: 'town', goal: 'Tell Mira who is behind the door', hint: 'She wants an answer. Read your notes in the journal first.',
        lines: [['mira', 'So the crew got out. All of them slept in their beds that night, and all of them kept quiet.'], ['mira', 'Nobody seals a door on an empty room. Who is still down there?']],
        ask: ['Who is behind the sealed door?', 0, ['The foreman. He went back for one he had not counted', 'The whole crew. Nobody got out', 'Nobody. The knocking is the crystal'], 'Look at the tags again. How often did each of them go down, and how often did they come up?'],
        note: 'The foreman went back down for the one he missed. The crew sealed the door behind him when the water came.' },
    ],
    truth: 'Forty-one went in, and the foreman counted forty, because he forgot to count himself. He went back for a miner who did not exist. When the water rose the crew had to seal the door, and they never told anyone whose name was on the last tag. The door is open now. He is still counting.' },

  flint: { name: 'Bell Metal', giver: 'flint', lvl: 16, after: 'mira2', levels: 2.5, gear: 'quest_apron', r: 4, crystals: 5, scrap: 300, items: { runespark: 8, voidcore: 6, mythicshard: 2 },
    why: 'The ore of Glowcave was never meant for swords. Flint found an old order book: every cart went to a foundry that no map shows. He wants to know what it was for.',
    pitch: [['flint', 'You opened the door, so you have earned this. My grandmother kept the order book. Nine carts in ten went west.'],
      ['flint', 'To a foundry in Ember Thicket. No map has it. The last order was never collected, and never cancelled.'],
      ['flint', 'I want to know what was in it. It is hard work, and I pay for hard work. I will open my own stores for this one.']],
    steps: [
      { kill: null, n: 6, how: 'blast', map: 'thicket', goal: 'Defeat foes with Cinderpuff blasts', hint: 'The gate to Ember Thicket is on the high branch in the west of Amberwood. A Cinderpuff explodes a moment after it falls. Drop it in the middle of a pack and step out of the ring.',
        note: 'The Cinderpuffs of the Thicket burn with furnace slag. There is a fire nearby that nobody feeds with wood.' },
      { find: 'slag', map: 'thicket', spots: [[2340, 260], [3500, 90], [5560, 175], [7000, 90], [8400, 130]], goal: 'Trace the old casting marks', hint: 'Five marked stones lie on the high branches of Ember Thicket, from west to east.',
        tale: [['', 'Each stone carries a mould mark: a curve, a lip, a crown. Together they draw one shape. It is not a sword.'], ['', 'The last stone is warm. Someone has swept it.']],
        note: 'The mould marks draw one shape with a lip and a crown. The last stone was warm, and somebody had swept it.' },
      { foe: { mon: 'boar', name: 'Slagjaw, Eater of Carts', map: 'thicket', at: [7300, 7700, 430], hp: 15, atk: 1.15, shell: 0.2, with: [['cinder', 3]] }, goal: 'Defeat Slagjaw', hint: 'It roams below the last marked stone. Its hide is slag: break the charge, strike its back, or use the Cinderpuffs around it.',
        note: 'Slagjaw had a cart plate in its teeth. The plate says: for the low belfry, one bell, to be tuned on arrival.' },
      { clear: 'vein', map: 'cave', goal: 'Clear The Drowned Vein', hint: 'The door that you opened above the lower gallery of Glowcave. The first time, its seal asks for a Glassprism Core and 3 '+ITEMS.dust.name+': the Craglings and Sporecaps there drop them. Bring companions if you like. The metal for the order is still down there.',
        tale: [['', 'In the last room stands a cart, loaded and ready. On the tag: Last of the metal. Tell the twins to pour without me.']],
        note: 'The last cart never left the mine. Its tag says: Last of the metal. Tell the twins to pour without me.' },
      { talk: 'flint', map: 'town', goal: 'Tell Flint about the order', hint: 'He is at the forge in Hearthvale, and also on the first ledge of Glowcave. Read your notes in the journal first.', any: true,
        lines: [['flint', 'One bell, to be tuned on arrival. All that ore, and all they ever made of it was bells.'], ['flint', 'The order never left the mine, and nobody has asked for it in ninety winters. So what is warm up there?']],
        ask: ['Why is the casting stone still warm?', 1, ['The Cinderpuffs sleep on it', 'Someone kept the furnace lit and waits for the metal', 'It lies in the sun'], 'A Cinderpuff does not sweep. Who was told to pour?'],
        note: 'Two people were told to pour the last bell. They still keep the furnace lit.' },
    ],
    truth: 'All the ore of Glowcave became bells, because one bell had to be heard through a whole mountain range. The last one was never poured. Two apprentices were told to wait for the metal, and nobody has ever told them to stop. Their door is in Ember Thicket.' },

  penn: { name: 'The Last Letter', giver: 'penn', lvl: 20, levels: 2.5, gear: 'quest_cap', r: 4, crystals: 4, scrap: 200, items: { runespark: 8, voidcore: 6, mythicshard: 1 },
    why: 'A courier never leaves a letter undelivered. Penn inherited one that is ninety winters old. It was lost on Gale Steps by the last courier who ever came down from the north.',
    pitch: [['penn', 'Every courier of this ridge hands the bag to the next one. Mine came with a debt. One letter, never delivered.'],
      ['penn', 'The last courier from the north ran down Gale Steps in the dark and lost the pages. The frozen road behind her never opened again.'],
      ['penn', 'I have searched for nine years. I am too slow for those ledges. Run my route once, and I will know if you are fast enough.']],
    steps: [
      { find: 'post', map: 'ridge', secs: 60, spots: [[620, 345], [800, 130], [1500, 45], [1900, -120], [2800, 45], [3450, -40], [4500, 175], [6560, 175], [7900, 90]], goal: "Run Penn's route over Stormridge", hint: 'The first post starts the clock. Touch all nine posts from west to east before the time runs out. Stay high: the floor is slower, and a hit costs more than a detour.',
        note: "Penn's route stays on the high ledges. It was laid out by couriers who were expected at the top, from the north." },
      { find: 'page', map: 'steps', spots: [[3900, 175], [4100, -80], [3410, -250], [2910, -420], [3560, -590]], goal: 'Gather the pages on Gale Steps', hint: 'The gate is on the skyway of Windmill Downs. From the seventh ledge up every step is a gap. Dash in the air.',
        tale: [['', 'Page one: The pass went to glass this morning. It was so quiet that I thought I had gone deaf.'],
          ['', 'Page two: I shouted at it. Nothing came back. I rang the courier bell. Nothing came back.'],
          ['', 'Page three: Whoever tunes the bell at the low dock, please tune it louder. I do not think that he can hear you any more.']],
        note: 'The letter says: The pass went to glass this morning. Nothing comes back when I shout. Tune the bell louder. I do not think that he can hear you any more.' },
      { foe: { mon: 'boar', name: 'Rustmane of the Switchback', map: 'ridge', at: [7280, 7900, 90], hp: 16, atk: 1.1, with: [['wisp', 2]] }, goal: 'Take the road back from Rustmane', hint: 'It holds the high ledge at the east end of Stormridge, above the road to Thunder Peak. Interrupt the charge or dash through it.',
        note: 'Rustmane wore the bell of a courier on a torn strap. It is engraved: to the north and back.' },
      { talk: 'odo', map: 'grove', goal: 'Deliver the letter to the low dock', hint: 'Odo keeps the dock at the far end of Bellroot Grove. The stair is under the bell tower of Bellhaven. If it is closed, talk to Neri there first.',
        lines: [['odo', 'For the tuner at the low dock. That was the teacher of my teacher. So I suppose that it is for me.'],
          ['odo', 'We always tuned to a note that came down from the north. One winter there was no note. They tuned to the silence instead.'],
          ['odo', 'Louder, she says. They thought that the bell was wrong. They never thought about the one who was listening.'],
          ['odo', 'Thank Penn for me. Ninety years late is still delivered.']],
        note: 'The tuners of the low dock took their note from the north. One winter it stopped, and nobody asked why.' },
      { talk: 'penn', map: 'ridge', goal: 'Tell Penn that it is delivered', hint: 'Penn is on the first ledge of Stormridge, next to the Glowcave gate. Read your notes in the journal first.',
        lines: [['penn', 'Delivered. I have to sit down. Nine years, and all the ones before me.'], ['penn', 'She was the last one down. So what happened to the north road? Did she say?']],
        ask: ['What cut off the north?', 2, ['The boars took the road', 'The couriers gave up', 'The pass froze over, and no sound crosses it'], 'That is what we always told the new couriers. But what does the letter say about that morning?'],
        note: 'The north is shut by ice that no sound can cross. Somebody behind it used to listen.' },
    ],
    truth: 'The letter was not a farewell. It was a warning: somebody in the north was listening to the bell, and on that morning he stopped hearing it. It reached the right dock, three tuners too late. But now somebody has read it.' },

  mira3: { name: 'Where the Storm Comes From', giver: 'elder', lvl: 22, after: 'mira2', levels: 3, gear: 'quest_vane', r: 4, crystals: 6, scrap: 350, items: { runespark: 10, voidcore: 8, mythicshard: 3 },
    why: 'The storm over Stormridge has never moved. Storms move. The Thunder Ram lives in it and grows with it. Mira wants to know what holds the storm there before you take its ram.',
    pitch: [['mira', 'You have earned the hard one. The storm on the ridge stood there when my grandmother was a girl.'],
      ['mira', 'Storms pass. This one does not. The ram on the peak breathes it in, and every year it is larger.'],
      ['mira', 'You could just go up and fight it. First find out what you are fighting. Penn knows the wind.']],
    steps: [
      { talk: 'penn', map: 'ridge', goal: 'Ask Penn about the wind', hint: 'Penn is on the first ledge of Stormridge, next to the Glowcave gate.',
        lines: [['penn', 'Where does it come from? Everybody asks where it goes. It goes nowhere. It leans on the ridge like a drunk.'],
          ['penn', 'The old couriers set four wind vanes on the crowns of Moonfall, out of the storm. Go and read them. All four.'],
          ['penn', 'And learn to cross a herd without a scratch. The peak does not forgive the first mistake, never mind the second.']] },
      { find: 'vane', map: 'moon', spots: [[900, -110], [1900, -110], [4000, 90], [5200, 130]], goal: 'Read the four wind vanes of Moonfall', hint: 'The west gate of Stormridge, or the high branches of Amberwood, lead to Moonfall. The vanes stand on its crowns.',
        tale: [['', 'All four vanes are rusted in place, and all four point at the same thing: the frozen peaks in the north.'], ['', 'The wind runs up to them and turns around. You can feel it come back, colder.']],
        note: 'All four vanes point to the frozen peaks. The wind runs up to them and comes back.' },
      { kill: 'boar', n: 6, how: 'clean', map: 'ridge', goal: 'Defeat Ironhide Boars without being hit', hint: 'Six in a row. One hit and the count starts again. The charge is marked on the ground: leave the mark, then strike.' },
      { kill: 'ram', n: 1, map: 'peak', goal: 'Defeat the Thunder Ram', hint: 'Thunder Peak is past the east gate of Stormridge. A heavy blow bats the thunder orb back at the ram.',
        tale: [['', 'The ram goes down on its knees, and the storm lets go of it. For the first time you can see north.'], ['', 'There is a wall up there, clear as a window. The clouds are stacked against it like driftwood.']],
        note: 'Behind the storm stands a wall, clear as a window. The clouds are stacked against it.' },
      { talk: 'elder', map: 'town', goal: 'Tell Mira where the storm comes from', hint: 'She wants an answer. Read your notes in the journal first.',
        lines: [['mira', 'I saw it from the square. The sky opened. I am an old woman and I had never seen the peaks.'], ['mira', 'But you are not smiling. Tell me. What was the storm?']],
        ask: ['Why did the storm never leave?', 1, ['The ram called it and held it', 'The north is shut, and the weather piles up against it', 'The sea sends it every year'], 'The ram breathed it. That is not the same as making it. Where did the vanes point?'],
        note: 'The weather has nowhere to go. Something shut the north, and the storm is what piled up against it.' },
    ],
    truth: 'The ram was never the storm. It was an animal that lived in the place where the weather got stuck. The sky over Hearthvale is clear now, and it will fill up again, because the north is still shut. My grandmother counted two bells, says Mira. I think you should go to Bellhaven and listen for the second one.', end: true },
};
const QUEST_IDS = Object.keys(QUESTS);

// ---------- state ----------
// p.quests[id]: { step, n } while it runs, { done: true } afterwards. n counts kills, or holds one bit per spot found.
const questOn = (p, id) => !!p.quests[id] && !p.quests[id].done;
const questDone = (p, id) => !!p.quests[id]?.done;
const questOpen = (p, id) => !p.quests[id] && p.lvl >= QUESTS[id].lvl && (!QUESTS[id].after || questDone(p, QUESTS[id].after));
const questStep = (p, id) => questOn(p, id) ? QUESTS[id].steps[p.quests[id].step] : null;
const questNotes = (p, id) => QUESTS[id].steps.slice(0, questDone(p, id) ? undefined : p.quests[id]?.step || 0).map(s => s.note).filter(Boolean);
const bits = n => { let c = 0; for (; n; n &= n - 1) c++; return c; };
const stepTotal = s => s.n || s.spots?.length || 0;
const stepCount = (p, id) => { const s = questStep(p, id); return s?.find ? bits(p.quests[id].n) : p.quests[id]?.n || 0; };
const activeSteps = p => QUEST_IDS.filter(id => questOn(p, id)).map(id => [id, questStep(p, id)]);

function questAccept(id) {
  const p = G.p;
  if (!Object.hasOwn(QUESTS, id) || !questOpen(p, id)) return false;
  p.quests[id] = { step: 0, n: 0 }; p.track = id;
  say('Quest started: ' + QUESTS[id].name + '. Press J to read it.', '#ffd23f'); sfx('quest');
  questFoes(); save();
  return true;
}
function questAdvance(id) {
  const p = G.p, q = QUESTS[id], s = questStep(p, id);
  if (!s) return;
  p.quests[id] = { step: p.quests[id].step + 1, n: 0 };
  G.questClock = null;
  if (p.quests[id].step >= q.steps.length) return questFinish(id);
  fx('pulse', p.x, p.y - 30, 0.5, { radius: 90, color: '#ffd23f' }); sfx('quest');
  say((s.note ? 'New note in your journal. ' : '') + 'Next: ' + questStep(p, id).goal + '.', '#ffd23f');
  if (s.tale) later(0.7, () => speak({ lines: s.tale }));
  questFoes(); save();
}
function questProgress(id) {
  const p = G.p, s = questStep(p, id), st = p.quests[id];
  if (++st.n >= s.n) questAdvance(id); else say(`${QUESTS[id].name}: ${st.n}/${s.n}`, '#ffe9a8');
}
// The pay follows the hero's level, so a quest is worth the same effort whenever it is done.
function questPay(p, id) {
  const q = QUESTS[id], lvl = Math.max(p.lvl, q.lvl);
  return { xp: Math.round(xpNeed(lvl) * q.levels), coins: Math.round(wildCurve(lvl)[4] * 45), crystals: q.crystals, scrap: q.scrap, items: q.items, it: makeGear(q.gear, { r: q.r, ilvl: lvl, noAffix: true }) };
}
function questFinish(id) {
  const p = G.p, q = QUESTS[id], pay = questPay(p, id), from = p.lvl;
  p.quests[id] = { done: true };
  if (p.track === id) p.track = null;
  const it = makeGear(q.gear, { r: q.r, ilvl: Math.max(p.lvl, q.lvl) });
  p.coins += pay.coins; p.crystals += pay.crystals; p.scrap += pay.scrap;
  for (const k in pay.items) p.inv[k] += pay.items[k];
  p.bag.push(it); recordCodex(p, it); // a quest reward may overflow the bag on purpose
  for (const m of Object.values(MAPS)) if (m.portals.some(o => o.after === id)) say('A sealed door has opened in ' + m.name + '.', '#ffd23f');
  gainXp(p, pay.xp); sfx('level');
  for (const c of ['255,220,110', '130,255,220', '255,160,200']) burst(p.x, p.y - 40, 16, { k: 1, c, v0: 120, v1: 380, g: 200, l0: 0.7, l1: 1.4, r0: 2, r1: 5 });
  say('Quest complete: ' + q.name + '!', '#ffd23f'); save();
  if (typeof document !== 'undefined') questReward(id, { ...pay, it, from });
}
// A keepsake keeps pace with the hero: it never turns into scrap.
function growKeepsakes(p) {
  for (const it of [...SLOTS.map(s => p.eq[s]), ...p.bag]) if (gearSource(it) === 'quest' && it.ilvl < p.lvl) {
    it.ilvl = p.lvl; it.t = tierForLevel(p.lvl);
    if (it.aff) it.aff = it.aff.map(([k, v]) => [k, Math.max(v, affixValue(k, p.lvl, it.r))]);
  }
}
function restoreQuests(p, s, int) { // saved data is untrusted
  for (const id of QUEST_IDS) {
    const o = s.quests?.[id];
    if (!o) continue;
    if (o.done === true) p.quests[id] = { done: true };
    else {
      const step = int(o.step, 0, QUESTS[id].steps.length - 1), st = QUESTS[id].steps[step];
      p.quests[id] = { step, n: int(o.n, 0, st.find ? 2 ** st.spots.length - 2 : Math.max(0, (st.n || 1) - 1)) };
    }
  }
  if ((QUEST_IDS.includes(s.track) && questOn(p, s.track)) || s.track === 'story') p.track = s.track;
  p.oldDoor = s.oldDoor === true || s.q?.i > 8; // the quests of an older save opened the mine: it stays open
}

// ---------- what counts ----------
function questKill(m) {
  const p = G.p, blow = m.blow || {};
  for (const [id, s] of activeSteps(p)) {
    if (m.questFoe === id && s.foe) questAdvance(id);
    else if (s.kill !== undefined && (s.kill === null || s.kill === m.type) && (!s.how || s.how === 'clean' || blow[s.how])) questProgress(id);
  }
}
function questAct(kind) { for (const [id, s] of activeSteps(G.p)) if (s.act === kind) questProgress(id); }
function questClear(dungeon) { for (const [id, s] of activeSteps(G.p)) if (s.clear === dungeon) questAdvance(id); }
function questHurt() {
  const p = G.p;
  for (const [id, s] of activeSteps(p)) if (s.how === 'clean' && p.quests[id].n) { p.quests[id].n = 0; say('You were hit. The count starts again.', '#ff9a9a'); }
}
// A named foe waits on its map for as long as its step is open. A knockout reloads the map, and it is whole again.
function questFoes() {
  const p = G.p;
  if (G.hunt) return;
  for (const [id, { foe }] of activeSteps(p)) if (foe?.map === G.mapId && !G.mons.some(m => m.questFoe === id && !m.dead)) {
    const [x0, x1, y] = foe.at, lvl = Math.max(p.lvl, QUESTS[id].lvl), k = DIFF[p.diff], el = ELITE;
    G.mons = G.mons.filter(m => !(m.d.elite && Math.abs(m.x - (x0 + x1) / 2) < 900)); // one Giant at a time
    const m = spawnMon(foe.mon, x0, x1, y), d = wildStats(MON[foe.mon], lvl);
    m.d = { ...d, elite: true, name: foe.name, hp: Math.round(d.hp * foe.hp * k.hp), atk: Math.round(d.atk * foe.atk * k.mob), xp: d.xp * el.xp, coin: d.coin.map(c => c * el.coin),
      w: Math.round(d.w * el.size), h: Math.round(d.h * el.size), ...(foe.shell && { shell: foe.shell }) };
    Object.assign(m, { hp: m.d.hp, questFoe: id, summoned: true });
    for (const [type, n] of foe.with || []) for (let i = 0; i < n; i++) Object.assign(spawnMon(type, x0, x1, MON[type].fly ? y - 30 : y), { summoned: true });
  }
}
const nextSpot = (p, id) => { const s = questStep(p, id); return s?.find ? s.spots.findIndex((_, i) => !(p.quests[id].n >> i & 1)) : -1; };
function questTick(dt) {
  const p = G.p, c = G.questClock;
  if (c && (c.t -= dt) <= 0) {
    G.questClock = null; p.quests[c.id].n = 0;
    say('Too slow. Start again at the first mark.', '#ff9a9a'); sfx('down');
  }
  for (const [id, s] of activeSteps(p)) if (s.find && s.map === G.mapId && !G.hunt) {
    const st = p.quests[id];
    if (s.secs && st.n && G.questClock?.id !== id) st.n = 0; // the hero left the map or the game in the middle of the run
    for (const [i, [x, y]] of s.spots.entries()) {
      if (st.n >> i & 1 || Math.abs(p.x - x) > 30 || Math.abs(p.y - y) > 40 || (s.secs && i !== nextSpot(p, id))) continue;
      if (s.secs && !st.n) { G.questClock = { id, t: s.secs, t0: s.secs }; say(`Go! ${s.secs} seconds.`, '#ffd23f'); }
      st.n |= 1 << i; sfx('pick'); fx('pulse', x, y - 24, 0.45, { radius: 70, color: '#8ff5e6' });
      burst(x, y - 20, 14, { k: 1, c: '150,255,230', v0: 60, v1: 200, g: -40, l0: 0.3, l1: 0.8, r0: 2, r1: 4 });
      if (bits(st.n) === s.spots.length) questAdvance(id); else { say(`${QUESTS[id].name}: ${bits(st.n)}/${s.spots.length}`, '#ffe9a8'); if (!s.secs) save(); }
      break;
    }
  }
}

// ---------- conversations ----------
const npcIs = (s, npc, map) => s.talk === npc && (s.map === map || s.any || npc === 'elder'); // Mira is in both towns
function questScene(npc, map = G.mapId) {
  const p = G.p;
  for (const [id, s] of activeSteps(p)) if (npcIs(s, npc, map))
    return { id, mark: '?', lines: s.lines, ...(s.ask ? { ask: s.ask, who: npc } : { then: () => questAdvance(id) }) };
  const id = QUEST_IDS.find(id => QUESTS[id].giver === npc && questOpen(p, id));
  if (id) return { id, mark: true, lines: QUESTS[id].pitch, offer: id };
  const on = activeSteps(p).find(([id]) => QUESTS[id].giver === npc);
  return on ? { id: on[0], lines: [[npc === 'elder' ? 'mira' : npc, on[1].goal + '. ' + on[1].hint]] } : null;
}
function questAnswer(id, i) {
  const s = questStep(G.p, id);
  if (!s?.ask) return false;
  if (i === s.ask[1]) { questAdvance(id); return true; }
  speak({ lines: [[s.talk === 'elder' ? 'mira' : s.talk, s.ask[3]]] });
  return false;
}

// ---------- the way there ----------
// What the HUD and the journal follow: a running quest, or the story.
function tracked(p) {
  if (questOn(p, p.track)) return p.track;
  if (p.track === 'story' && storyGoal(p)) return 'story';
  return activeSteps(p)[0]?.[0] || (storyGoal(p) ? 'story' : null);
}
function npcSpot(npc, map) { const n = MAPS[map]?.npcs?.find(n => n.id === npc && shown(n)) || MAPS[map]?.npcs?.find(n => n.id === npc); return n ? [n.x, n.y || GROUND] : []; }
function goalOf(p, id = tracked(p)) { // { title, goal, hint, map, x, y, who, ready }
  if (id === 'story') {
    const [goal, map, who, hint, at] = storyStep(p);
    const [x, y] = at || npcSpot(who, map);
    return { id, title: p.story.ending ? SALT_BELL : 'Beyond Bellhaven', goal, hint, map, who, x, y };
  }
  const s = questStep(p, id);
  if (!s) return null;
  const total = stepTotal(s), out = { id, title: QUESTS[id].name, goal: s.goal + (total > 1 ? ` ${stepCount(p, id)}/${total}` : ''), hint: s.hint, map: s.map || s.foe?.map, who: s.talk, ready: !!s.ask };
  if (s.talk) {
    if (MAPS[G.mapId].npcs?.some(n => n.id === s.talk && shown(n)) && npcIs(s, s.talk, G.mapId)) out.map = G.mapId;
    [out.x, out.y] = npcSpot(s.talk, out.map);
  } else if (s.find) [out.x, out.y] = s.spots[nextSpot(p, id)];
  else if (s.foe) {
    const m = G.mapId === out.map && G.mons.find(m => m.questFoe === id && !m.dead);
    [out.x, out.y] = m ? [m.x, m.y] : [(s.foe.at[0] + s.foe.at[1]) / 2, s.foe.at[2]];
  } else if (s.clear) { const q = MAPS[s.map].portals.find(q => q.dungeon === s.clear); out.x = q.x; out.y = q.y || GROUND; }
  return out;
}
// The shortest walk from this map to another: { path, gate, lock }. A closed gate on the only way is named instead of hidden.
function wayTo(p, to) {
  if (!MAPS[to] || MAPS[G.mapId].room) return null;
  for (const strict of [true, false]) {
    const from = { [G.mapId]: null }, queue = [G.mapId];
    while (queue.length && !(to in from)) {
      const id = queue.shift();
      for (const q of [...MAPS[id].portals, ...(MAPS[id].sinks || []).map(s => ({ x: (s.x0 + s.x1) / 2, y: GROUND, to: s.to }))])
        if (!(q.to in from) && !MAPS[q.to].room && (!strict || (shown(q) && !portalLock(q, p)))) { from[q.to] = [id, q]; queue.push(q.to); }
    }
    if (!(to in from)) continue;
    const path = [], gates = [];
    for (let id = to; from[id]; id = from[id][0]) { path.unshift(id); gates.unshift(from[id][1]); }
    const shut = gates.find(q => !shown(q) || portalLock(q, p));
    return { path, gate: gates[0], lock: shut ? portalLock(shut, p) || 'Part of this road is still closed.' : null };
  }
  return null;
}
function guide(p) { // the tracked goal with the way to it, worked out twice a second
  const id = tracked(p), key = [id, G.mapId, Math.floor(G.t * 2), p.quests[id]?.step, p.quests[id]?.n].join();
  if (G.guideKey !== key) {
    G.guideKey = key;
    const goal = id && goalOf(p, id);
    G.guideTo = goal && { ...goal, way: goal.map && goal.map !== G.mapId ? wayTo(p, goal.map) : null };
  }
  return G.guideTo;
}
