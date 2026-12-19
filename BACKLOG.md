# Backlog

Ideas that are not scheduled. The owner decides what moves into work. Newest on top.
An entry keeps the owner's idea first. Notes marked "Fable" are an agent's reading, not a decision.
This file holds no story spoilers.

## From the owner, 2026-12-18: distinct boss mechanics and open-world Hunts (Option A)

- Boss mechanics feel repeated across encounters ("invulnerable shield -> dodge -> 4s burst window", "floor burns/freezes -> climb a ledge", "jump a floor wave", and Golem/Quench sharing `shard()`).
- Hunts currently duplicate bosses (two Hunts end in the Thunder Ram; Hunt 1 reuses the Crystal Golem) and overlap with Dungeons.
- Approved direction (owner approved Option A + boss variety overhaul; rules/numbers/spawns for Fable, sprites/FX for Astra):
  - **Boss mechanical variety (one distinct primary player verb per boss):**
    1. **Crystal Golem** (*Resonance Pylons*): replace timed invulnerable shield + Shardfall with 2–3 destructible crystal pylons on ledges granting damage reduction and periodic healing; breaking a pylon triggers a chain shatter that stuns the Golem, while ignored pylons fire horizontal beams toward it.
    2. **The Bell Diver** (*Armored Front + Tide Current*): remove invulnerable shield; always damageable, but 75% front armor (super-Bulwark style). Throwing/reeling the anchor locks his facing so the hero dashes behind him for back attacks; during the Air Bell flood, a horizontal current pushes against the hero inside the dome.
    3. **Thunder Ram** (*Electrified Platforms + Deflectable Orb*): invert "floor is lava" by electrifying suspended platforms (floor is safe), and fire a slow tracking thunder orb that a heavy hit (3rd chain strike or X power) can bat back into the Ram for overload damage and stun.
    4. **Scald & Quench** (*Slippery Ice + Thermal Shock*): keep the dual-ward interrupt + synchronized kill loop, replace Quench's Golem-copied `shard()` with sliding ice blocks / low-friction floor glaze, and below 50% spawn a scalding steam wall at center when fire and ice cross (dash through to reach the open twin).
    5. **Auldcinder** (*Gale Push + Lingering Dive Crater*): keep Breath (dash through wall) and Dive (tracking shadow lock); replace Cinders ("floor burns -> climb") with wing-beat wind push toward the fire wall, and have Dive leave a burning crater for 6s so the hero chooses where to lock the shadow.
  - **Hunts rework (Option A — Open-World Biome Alphas for Cards & Forge materials):**
    - Replace recycled dungeon bosses with 4 biome Alpha hunts (no invulnerable shields), rewarding accelerated Monster Card progress, Forge essences/materials, and ★–★★★ transition gear (leaving Sets, ★★★★, and Mythic exclusive to Dungeons and the Forge):
      1. **Lv 20 — Whisperwood Alpha (*Bramble Matriarch*)**: drops slowing thorny vines on the floor; hero clears arena space with AoE attacks.
      2. **Lv 30 — Glowcave/Moonfall Alpha (*Gloom Broodmother*)**: summons Salve Moths and Cinderpuffs; hero detonates Cinderpuffs onto the boss for heavy friendly-fire damage and stun.
      3. **Lv 40 — Ember Thicket/Stormridge Alpha (*Ironback Alpha*)**: 3 layered armor plates broken by back attacks or 3rd-chain heavy strikes; each broken plate raises speed/aggression so the player paces the enrage.
      4. **Lv 50 — Glass Pass/Starfall Crags Alpha (*Rimepack Pair*)**: relentless melee frost wolf + floating ice spirit marking spots where the hero stands still >0.8s, testing constant movement and target focus.
- State: implemented and tested on `elemental-pilot` (all 5 boss mechanical overhauls, all 4 Option A Biome Alpha Hunts + exclusive drops, and the 2×2 Hunt Board UI); pure art/VFX commits remain cleanly separated on `astra-art` (`9ced731`) rebased onto `next`.

## From the owner, 2026-12-17, after playing the dungeon

### Gear sets, salvage and crafting

- Collect the pieces of one set and unlock special effects, as loot games do.
- Dissolve gear into materials. Craft other gear with them, or refine a piece. It has to be expensive, so the player cannot do it too often.
- Much more gear variety. New designs are joint work of Fable and Astra, and the outfits can change with them.
- State: built the same day. Six sets, two per dungeon, with a two-piece stat and a four-piece effect, and a forge in the bag that salvages, refines and makes gear (`README.md`, "Sets and the forge").
- State, 2026-12-18: 90 named pieces with affixes, a fifth rarity (Mythic), essences and monster materials, pieces that only the forge makes, and a codex (`gear.js`).
- Not built: a set per class.
- Open: calibration. A three-star Epic set of the new gear roughly halves the time of the dragon fight against the old gear, and Mythic gear goes further.
- Fable: the next sets should come with the next dungeons, one pair per dungeon, so each dungeon changes how a hero plays.

### Dungeons: harder, about ten minutes, and the home of the rarest drops

- The dungeon has to be a little harder and should last at least some ten minutes.
- The rarest drops belong in dungeons, and in harder dungeons. Bosses of the open world could be tied to the cards instead.
- State: The Drowned Vein has seven rooms, waves in four of them, tougher monsters and a Golem with four times the health. Estimated at 6 to 11 minutes. Not measured with a player.
- State: The Bellfoundry is the second dungeon, from level 30, behind the first clear of The Drowned Vein. It has its own two sets. Not measured with a player.
- State: The First Hearth is the third dungeon, from level 50, behind the first clear of The Bellfoundry. It has a room of beacons with a time limit, a dragon and its own two sets. Not measured with a player.
- State: every dungeon has a deep run after its first clear: tougher foes, bosses in their second phase from the start, Epic gear from every boss and its own record. Not measured with a player.
- State: The Drowned Vein has a second boss in its fifth room, the Bell Diver.
- Not built: a key or a daily limit.
- Ideas from Astra's lost round, The Split Furnace (12 rooms, level 35). The code is not in the game. The First Hearth took the idea of lighting things in order. The rest is still free for another dungeon:
  - Valve rooms. Two or three valves on ledges turn in a fixed order. The next one lights up when the last one turns, and the door opens after the valves and the patrols are done.
  - Patrols. Each bell brings a different mix of foes after a two-second warning, never on top of the hero.
  - A boss every three or four rooms: the fire mage alone, the ice mage alone, The Bell Diver (built, in The Drowned Vein), then both mages.
  - Opposite answers. Most spells ask the hero to leave a marked place. Shelter asks the hero to stand inside it.
- Solved: the owner got nothing from the Hunt bosses. The gear fell about 770 units away, off the screen, and leaving the arena erased it. It now flies to the hero, with a full bag too.

### Bosses: two mechanics each, and rooms with a pair of bosses

- Every boss should have at least two mechanics. The ones built are too easy, but in the right direction.
- The Golem and the Ram of one Hunt have little to do with each other. A boss room could hold a pair on one theme: two mages, one of ice and one of fire. A dragon is another idea.
- State: the Golem has a second mechanic and a quake that needs a jump. The Hunt that paired it with the Ram has the Ram alone.
- State: the room of the two mages is built as the boss of The Bellfoundry. One fight, two health bars, one shared rule: each wards the other, a broken spell opens the other twin, and both have to fall together.
  Their figures are Astra's fire and ice mages.
- State: the dragon is built as the boss of The First Hearth, with three attacks that each ask for another answer.
- State: the first boss of the second story has a second mechanic.
- Not built: voices for the twins.
- Fable: two Hunts now end in the same Thunder Ram. The owner's idea to tie open-world bosses to the cards could replace the third Hunt.

### Difficulty and size

- The game is far too easy and is mostly "go there and kill the monsters". The difficulty is not calibrated. That is fine while the owner tests, and it becomes work later.
- Keep the level cap at 60 for now. Continue the second world within that limit.
- The game needs much more gear, many more maps, quests and lore.

## From the owner, 2026-12-17

### Dungeons

- The game has not explored dungeons yet. The owner calls them very relevant and wants the idea refined here before any work starts.
- Fable heard the dictated word as "dungeons". If the owner meant something else, this entry is wrong.
- State: there is no dungeon. The closest things are the three Hunts, which are timed runs inside fields that already exist, and the boss rooms of the story.
  The `dungeons/` folder holds only art, despite its name.

State, 2026-12-17: the smallest first slice is built. The Drowned Vein has five fixed rooms behind a door in Glowcave: two fight rooms, a crossing, a Giant and the Crystal Golem.
The owner said to go ahead without answering the questions below, so Fable took its own proposal as the default for each: solo, free entry, three knockouts, the fourth gear star from level 55.
Two things differ from the proposal. The run takes the hero's level, with a lowest level of 15, so the owner can play it with any hero. The ranks are results (S, A, B by clock and knockouts), not difficulties.
Not built: a pool of rooms, difficulty ranks, the daily double, parties, a new boss, the tower. The questions below are still open and can change the slice.

Fable's proposal:

- What it is. A run of rooms behind a door in the world. The hero goes in, the rooms are theirs alone, and everything resets on the way out.
- Rooms. Five or six in a row, drawn from a pool so two runs differ:
  - fight rooms, where the door opens when the room is clear;
  - a crossing room over deep water (the mechanic of 2026-12-17);
  - a room with a Giant as a mid-boss;
  - the boss room, with a rite like the story bosses.
- Rules that set it apart from a field:
  - T leaves the run. There is no way back in to the same run.
  - Three knockouts end the run. A knockout before that restarts the room.
  - A clock ranks the run. It never fails it.
- Reward. Gear above the last shop tier, a chest for the first clear and a chest per run that follows the rank.
  Gear stops at the level 50 Hunt today, so dungeons can be the gear source for levels 60 to 100 (see the next entry).
- Entry. A quest reveals the door (see "New places open through quests"). Entry is free. The first clear of each day pays double.
- Ranks. Three per dungeon, like the stars of a Hunt. A higher rank raises monster stats and adds one rule to a room, for example faster monsters.
- Players together. A dungeon is the natural first place to play as a party. That needs a server that decides what happened (step 3 of the next entry).
  The room and run format stay the same, so a solo dungeon is not thrown away.
- What it needs, in order:
  1. A room format in `data.js`: a map with a door that opens on a condition.
  2. Run state. `G.hunt` already carries a run with its own monster stats and goal.
  3. One dungeon of five rooms on a theme that exists.
  4. A boss. An existing boss shape with new stats needs no art. A new boss needs art from Astra.
  5. Gear tiers above tier 5. Names are text. Icons and outfits are art from Astra.
- Smallest first slice: one dungeon, five rooms, solo, free entry, three knockouts, star gear one step above the Hunts, an existing boss shape. No new art.
- A second kind for later: a tower of floors with rising levels and a best-floor record per account.

Answered by the owner, 2026-12-17: both modes. Until multiplayer exists the game plays the other party members, at the level of the dungeon.
Built the same day: the door asks, and a party run sends one companion of each other class (`PARTY`, `companions` and `updAlly` in `encounters.js`).
Fable's choices, open to change: companions cannot be hurt and no monster aims at them, they only use the basic chain, and a party room has 80% more health.
One record covers both modes. Ideas not built: companions that use a power, a companion that can fall and be revived, a record per mode.

Open questions for the owner:

- Free entry, a key that drops in the fields nearby, or a daily limit?
- Limited knockouts, or restart the room without limit?
- Are dungeons the main gear source past level 60?
- One dungeon per region, or one tower?

### Accounts and multiplayer

- The game runs on a server. People log in, create accounts and play.
- State: there is no server and no account. A hero is saved in the browser's local storage, on the machine that plays. A friend who downloads the code starts with empty slots.
- Fable: this is three steps of very different size.
  1. A public page. The game is static files, so any static host serves it. Each player still saves in their own browser.
  2. Accounts with saves on a server. The server stores the same save data per account. Each player still plays alone.
  3. Players on the same map. The whole simulation runs in the browser today. A shared map needs a server that decides what happened, because a browser can be edited by its player.
- State, 2026-12-17: step 2 is built and runs on the owner's machine (`node server/server.js`). It is not on the internet. See "Accounts" in `README.md` for what it stores and what it lacks.
- Decisions that belong to the owner:
  - Where it runs. The server is one Node file with no packages, so any host that runs Node and keeps a disk works. It needs HTTPS in front of it.
  - Whether a public page exists at all, and who may create an account.
  - Fable: a hosted backend service would be quicker to put online. It adds an outside dependency and keys to keep, which `CONTRIBUTING.md` rules out for the game itself.
- Missing before strangers use it: password change, account deletion, a server-side check of the save, and a backup of `server/data/`.

### Levels up to 100 and more than one world

- The valley is one world of several to explore.
- A map past level 50 carries a hero toward level 100.
- A quest unlocks it. The player has to discover it.
- Does it fit the lore? Open.
- Fable: the level cap is 60 today (`MAX_LVL`). The experience curve, gear tiers, skill ranks and the wild curve all stop there, so this is a progression change before it is a map.
- Fable: gear is the blocker. Shop gear stops at level 26 and Hunt gear at level 50. Armor is the hero's only defence, so monsters past level 60 would outgrow every hero.
  The second world needs a gear source first. Dungeons can be that source, which makes these two entries one block of work.
- Fable: the maps of the second world can use deep water from their first screen. The two crossings of 2026-12-17 are the vocabulary.
- Owner, 2026-12-17: start it. Started with the design: `LORE.md` section 10 has the premise, the quest that opens it, ten places, ten monsters, three bosses and the progression to level 100.
  Owner, later the same day, kept the cap at 60. On 2026-12-18 the owner asked to start the second world.
  The Salt Bell, the coast through the Holds, Blackwake Strait and the Sunk Light are playable.
  Saltglass Pans is next on the proposed route. Progression tuning remains separate.
  A cap per attribute already exists (`ATTR_MAX`).

### Underworld

- The owner asked for a visual direction first. Review the three animated scenes in `tools/underworld.html`.
- The Bone Gate has skeleton sentries and ghosts. Banshees sing in sequence above the water.
  The horned guardian signals each chain strike with a glowing crown and a landing mark.
- The story, map connection, combat and progression remain open.

### New places open through quests

- Discovery of a new place should come from a quest, not only from a level gate.
- The owner wants to refine this later. The gates of today stay as they are until then.
- Owner, 2026-12-17: a map may open through a fall into the water, with aquatic monsters.
  Built: one span of the Sunken Gallery's water is a way down to the Tidewell (`sinks` in `data.js`). Bubbles are its only tell. The place is on no list before the first visit.
  Fable: the second world reuses the pattern (the Holds in `LORE.md` section 10), and the Tidewell is the first step of the quest that opens that world.

### Harder platforming, now that the dash exists

- Jumps between platforms are too easy on every map. Some platforms should be harder to reach.
- Reaching a higher platform should take a very good dash.
- Traps: to cross a map the hero jumps over several very narrow platforms. A hero who falls goes back to the start of the map.
- State, 2026-12-17: deep water is in the game. Two crossings use it (Millrace Stones, Sunken Gallery). The upper half of Gale Steps is now a row of gaps.
  The seven side roads before them ask for a dash at most chests and on the Starfall Crags climb. The story maps are unchanged.
- Fable: `test.js` holds a route to a skill. A chest or a portal with `dash: 1` must need a dash in the air, and `dash: 2` a dash, a jump inside it and a second dash.
- Fable: more traps that fit the same test, each a small piece of physics: a stone that falls a moment after the hero lands, a stone that moves,
  a gust that pushes the hero in the storm maps, and water that rises on a clock. None is built.
- Owner, 2026-12-17: yes, a story map may get deep water. Not built.
- Owner, 2026-12-17: a fall returns the hero to the last bank with 50% of their life. Built: the last floor outside the water the hero stood on, and half of the health they have.
  Fable read "50%" as half of the current health. A cost of half the maximum would leave a hurt hero at 1. Setting health to 50% would heal a hurt hero.
- Owner, 2026-12-17: no route may be for the Ranger alone, and no mark is needed. The reach test of `test.js` walks every route with a Knight, who has no second jump.
- Owner, 2026-12-17: every dash protects. Built: the dodge has no recharge (`evade` in `game.js`). Footwork now returns the air dash on a cast of X.
  Risk for the numbers: a chain of dashes is safe for 0.16 of every 0.25 seconds or so. The hero cannot strike inside a dash, which is the price. Boss duels did not change.

### One ability per class, on Z

- Loot is picked up by walking over it, so Z is free for something better.
- Ranger: a second jump in the air. Press ↑ twice for a higher jump than any other class.
- Knight: a defence with the shield that the other classes lack.
- Mage: hold the key to recover mana, or hold it for about 5 seconds to gain amplified magic power for a while.

State, 2026-12-17: built after the owner said "the combat is still too simple". `README.md` section "Class abilities" has the rules.
Fable's choices, all open to the owner:

- The Knight's defence is Brace: a held shield that cuts front hits by 70%, plus a timed deflect that stuns the attacker. The Paladin keeps its own guard on C and B.
- The Mage's charge takes 3 seconds, not 5. Five seconds of standing still is long at the pace of a fight. `GATHER.time` in `data.js` is the number.
- The Mage gets both halves of the idea: mana returns while the key is held, and a full charge starts the damage bonus.
- The Ranger's second jump is on ↑, not on Z. Z does nothing for a Ranger.
- The story hop of the late game still exists. A Ranger who earns it has two hops in the air.
- Z no longer reaches for loot.

Not done:

- No map was changed for the Ranger. The reach tests use a Knight, so every route still works for every class. A Ranger now skips some routes that are marked as needing a dash.
- The abilities have no pose of their own. `ASTRA_BRIEF.md` entry 1 lists the art.

### Combat depth, after the class abilities

- The owner, 2026-12-17: "I think the combat is still too simple."
- Fable's reading of the state: a fight was one held attack key, four powers on cooldown and one dodge. Monsters walked at the hero, rushed or shot. No monster asked for a specific answer.
- Fable proposed three layers. The owner liked all three, and all three are built. `README.md` section "Chains, interrupts and monsters that ask for an answer" has the rules.
  1. A third strike. Space is now a chain of three, and the third is a finisher.
  2. Monsters that ask for an answer: Bulwark Beetle (shell), Cinderpuff (blast on death), Salve Moth (heals its pack).
  3. Interrupts. A finisher or the X power on a wind-up cancels it and stuns.
- Fable's choices, all open to the owner:
  - Only a heavy hit interrupts. If every hit did, a Ranger's Volley would cancel half the attacks in the game by chance and the fields would get easier.
  - The finisher recovers 30% longer and skills wait for it. That is the price of the push. `FINISH.rest` in `data.js` is the number.
  - A Cinderpuff's blast also hits monsters, so its death can be used against its own pack.
  - The three monsters also stand in Stormridge, Amberwood and Moonfall, two or three each. The first fields of the story are unchanged.
- Not done: no boss uses the new rules. No monster punishes a braced Knight or a gathering Mage in particular. The story quests never ask for one of the three.
- Ideas that follow from this, none built:
  - A monster that grabs, so a brace does not answer everything.
  - A monster with a shield that only a deflect or an interrupt opens.
  - Finishers per weapon form: the Swift form could end on a flurry, the Heavy form on a launch.

## Parked earlier

- Mirror Arena. `LORE.md` holds an optional seed for it.
- A bank and a paid bag expansion.
- More classes.

## Designed, waiting for work

- Four residents painted by Astra have no place in the fields yet: Clover (meadow), Sorrel (forest), Flint (cave) and Penn (ridge).
  They need a spot, a few lines and a part in Elder Mira's quests.
