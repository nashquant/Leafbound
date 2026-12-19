<img src="assets/icon.svg" width="64" height="64" alt="">

# Leafbound

A small side-scrolling action RPG that runs in the browser. It is an original game in the classic 2D platformer-MMO style: pick a class, fight monsters, pick up the loot they drop, level up, buy gear, follow two stories and face nine bosses.

Created in [T3 Code](https://t3.codes).

## Play

Open `index.html` in a browser (`open index.html`). There is no build step and no dependency, and no server is needed. Progress saves in the browser's local storage: the title screen keeps up to 3 heroes, each with its own difficulty (Easy, Normal or Hard).
Heroes saved this way stay in that browser. To keep them in an account and play from another browser, see [Accounts](#accounts).
The difficulty sets how hard a field monster hits (1, 2 or 3 times its attack) and how tough monsters and bosses are.

| Key | Action |
| --- | --- |
| ← → | Move |
| ↑ | Tap for a short hop or hold to jump higher. Run past a rope to jump through it. |
| ↓ | Tap to drop through a platform. Hold still on a tall map to look below. |
| ↑ ↓ at a rope | Stand still and press ↑ at the base or ↓ at the top. Climb with ↑ ↓ and jump off with ← or →. |
| ← ← or → → | Tap an arrow twice to dash that way. No wait on the ground, once per jump in the air. |
| E | Enter a portal, talk, read a sign or open a chest |
| Space | Tap to attack or hold for a chain of three strikes. The third hits harder and pushes. |
| X, C, V, B, N | Class skills. C from the start, V from level 8, X at level 15, N at level 20 and B on advancement at level 30. |
| Z | Class ability: the Knight braces, the Mage gathers. The Ranger's ability is a second press of ↑ in the air. |
| ↓ + Space in the air | Plunge: a fast fall that strikes everything where you land. |
| 1, 2 | Red Tonic (HP), Blue Tonic (MP). Each kind is ready again after 6 seconds. |
| 3 | Drink the Blooms in your flask |
| I | Bag, weapon forms, monster cards and wardrobe |
| J | Journal: what to do now, where it is, who is involved and the clues you have found |
| K | Skills, passive tree, attributes, class paths and free resets in town |
| M | World map, travel, hunts and the Night Market in Bellhaven |
| T | Visit the last town, then press T again to return to the field |
| S | Sound: all on, music off, all off |

In a menu, the arrow keys move between buttons, Enter presses one and Esc closes it. The mouse works too.

You can start a jump just after leaving a ledge or press ↑ just before landing.
Tap a skill near the end of an attack to queue it, even if you keep holding Space.

A hit on a monster's back deals 25% more and shows **Back!**. A monster that chases you stops for a moment to turn around.
Slow monsters turn slowly. Dodge a rush, jump over the monster, dash through it or stun it to reach its back.
Damage numbers are round and blend two colours: yellow for a normal hit, orange for a back attack and red for a critical hit.

## Class abilities

Each class has one ability outside its skill list. It costs no skill point and no mana, and it is there from level 1.
Walking over loot picks it up, so Z no longer reaches for loot.

- **Knight · Brace.** Hold Z on the ground to brace behind the shield. A hit from the front loses 70% of its damage and does not push you.
  A braced Knight walks at 40% speed and cannot attack. The shield does not cover the back.
  Brace no more than 0.22 seconds before a hit and you **deflect** it: no damage, the attacker is stunned for 1.2 seconds, and your hits deal 50% more for 1.5 seconds.
  A boss is not stunned. A shield that just went down needs 0.6 seconds before it can deflect again.
- **Ranger · Skyhop.** Press ↑ again in the air for a second jump, once per jump. Two jumps clear two tiers of platforms.
- **Mage · Gather.** Hold Z on the ground and stand still. Mana returns at 15% of the maximum per second.
  Three seconds without a step or a hit start a **Surge**: 35% more damage for 8 seconds. Gathering again refreshes it.

The last slot of the HUD shows the ability. The first use explains it in one line.

## Chains, interrupts and monsters that ask for an answer

Hold Space for a chain of three strikes. The third is a **finisher**: 50% more damage, a longer reach, two more targets and a hard push.
It takes 30% longer to recover from, and a skill waits for that too. A pause of a quarter of a second starts the chain again.

A **heavy hit** is a finisher or the X power. A heavy hit on a monster that is winding up **interrupts** it:
the rush, the shot or the heal is cancelled and the monster is stunned for 1.2 seconds. A plain hit does not interrupt. Bosses cannot be interrupted.

Three monsters ask for a specific answer. Each is a palette cousin of an older monster.

| Monster | What it does | Answers |
| --- | --- | --- |
| Bulwark Beetle | Its shell lets only a quarter of a hit from the front through. | Strike its back: dash through it, jump over it or wait for it to turn. Or stun, freeze or interrupt it: a monster that cannot act has no shell. |
| Cinderpuff | Fast and frail. When it dies a ring fills for 0.75 seconds and then blasts everything inside. | Kill it from a distance, or step, dash or brace out of the blast. The blast also hits its own pack. |
| Salve Moth | Keeps its distance. Every 5 seconds it winds up and heals a fifth of the health of each hurt monster near it. | Kill it first, or interrupt the wind-up. |

They live on the side roads, in the dungeon and, in small numbers, in Stormridge, Amberwood and Moonfall.
Foampuff, a cousin of the Cinderpuff, lives in one place only.

## Place, flow and blooms

**Sweet spot.** Every class has a distance that pays 20% more damage. Gold marks at a foe's feet say you stand in it.
The Knight strikes with the tip of the blade, the Lord with the tip of the lance and the Assassin from point blank.
The Ranger and the Marksman shoot from far away, and the Mage casts from the middle distance.

**Flow.** The bar above the skills fills when you use a move that is not one of your last two. A repeat adds almost nothing.
The third strike of a combo pays too, but only up to the first step. A fallen foe adds a little.
The sweet spot, a heavy hit and a back attack add more to a fresh move. A perfect dodge, a deflect or an interrupt adds the most.
Flow pays 8%, 16% and then 25% more damage. A hit you take removes 22% of the bar, and five idle seconds start to drain it.
At full Flow the X power hits 60% harder and spends the bar. Save it for an opening.

**Plunge.** Press Space while you hold ↓ in the air. The landing is a heavy hit, so it interrupts, and a higher fall hits harder.

**Blooms** are temporary power. A monster drops one 8% of the time, a Giant or a champion always, and a helper of a boss 35% of the time.
Walk over a Bloom to put it in the flask, which holds two. Press 3 to drink everything in it. A third Bloom pushes the oldest out, and you drink it on the spot.
Blooms stay out of the bag and out of the save.

| Bloom | Effect |
| --- | --- |
| Fury | 40% more damage for 10 seconds |
| Gale | 30% more attack speed and 20% more speed for 12 seconds |
| Star | 35 points of critical chance for 10 seconds |
| Ward | Stops two hits within 20 seconds |
| Spring | Free skills that return twice as fast for 8 seconds |

**Champions.** From level 4, one monster in ten of the open world is a champion, at most two on a map. Hunts and dungeons have none.
A Warding one halves the damage its pack takes and a Rallying one makes its pack faster. A Storming one calls lightning on your spot.

## Dash and follow-up attacks

Tap ← or → twice within 0.25 seconds to dash, from level 1. A dash travels 112 world units in 0.16 seconds and preserves your jump arc.
The dash never waits on the ground, and a jump can start inside it. In the air you get one dash per jump.
The dash deals no damage. After a hit, a dash stops horizontal knockback. You still take the hit.

Every dash is also a **dodge**: it leaves afterimages and you pass through enemies safely until it ends.
You cannot strike inside a dash. The dash slot of the HUD dims while the air dash of a jump is spent.

Level 15 grants the first rank of the **X** power for free, including on returning heroes.
You can use X on its own. For 50% extra damage, press X during a dodge or within 0.55 seconds after it.
The slot glows gold while the bonus is available. A queued attack fires once the dash and the previous attack finish.

- **Knight · Sunwheel** sweeps a blade of light in a circle.
- **Ranger · Crosswind** sends a piercing wind blade in each direction. A foe caught between them takes one hit.
- **Mage · Frost Seal** freezes a group around the closest enemy for 1.25 seconds. Bosses take damage and keep moving.

Both paths keep their class skill. At rank 6, Footwork returns the air dash when you cast X in the air.
Storm adds a delayed blast instead.

## Building a hero

Each level after the first grants one skill point and one attribute point. Previous heroes receive all earned attribute points.

- **K → Skill tree** has two choices at rank 3 and another pair at rank 6 for each of X, C, V, B and N.
  Pay one skill point per choice. For example, give Volley a shorter cooldown and a follow-up lightning strike.
- **K → Passive tree** shares points with skill ranks and choices. Invest two ranks to unlock the next node.
  Momentum rewards movement, Precision rewards critical hits and shield breaks, and Recovery sustains a long fight.
- **K → Attributes** offers Might, Vitality, Agility, Insight and Luck. Each accepts up to 25 points.
- Change an unlocked choice freely in town. Reset either point pool separately for free in either town.
  Resetting skills also refunds passives and choices. It keeps free ranks in X, C, B and N, the path and the trait.
- **I → Weapon forms** switches the basic attack between balanced, quick single-target and heavy multi-target forms.
  Change forms freely in town. The weapon keeps its tier and rarity.
- **I → Monster cards** tracks 18 species. Defeat eight of one species or a boss twice to unlock its card.
  A recoloured cousin counts toward the card of the monster it resembles. Five cards come from beyond Bellhaven.
  Two of them reward back attacks. Each occupied equipment slot accepts one compatible card. Upgrade gear without losing the card.
  Swapping or removing cards costs nothing. The collection starts when the new version first runs.

## Elements

There are eight elements. Anything else is Normal, and Normal is never weak and never strong.

```
Fire → Frost → Wind → Poison → Earth → Storm → Fire      Holy ⇄ Shadow
```

An arrow means "beats". An element also resists itself.

- **Your weapon** has an element or is Normal. Against a monster with an element, the right one deals 50% more and the wrong one 40% less.
  A boss is stricter: the right element deals 60% more, any other or a Normal weapon 10% less, and the wrong one 50% less.
- **Your armor** works the same way. The right element or the same one takes 40% less from an elemental blow, the wrong one 40% more.
  Elemental blows of a boss hit 5% harder. The Elemental Resist affix on armor, hats and charms cuts up to 40% of them.
- **Look before you go.** The Hunt board, the door of a dungeon, the nameplate of a monster and the bar of a boss show the element and what beats it.
- **I → Elements** opens the forge tab that infuses the weapon and the armor you wear. The change itself needs an anvil in reach. The look and the stats stay.
  A change costs four motes, some scrap and some coins. Going back to Normal is free.
- **Motes** drop from monsters of that element. Giants and champions leave two and bosses four. The tab names who leaves which.
- Some named weapons and armors come with an element, and a monster with an element may leave a piece that carries it.
  Loot never replaces on its own a piece whose element is different from the new one.

A power, or the third strike of a chain, also leaves the mark of its element:

| Element | Mark |
| --- | --- |
| Fire | Burns for 3 seconds. |
| Frost | Slows the foe. A chilled boss hits 10% softer. |
| Wind | You move and attack faster for 3 seconds. |
| Poison | Stacks Venom up to three times. It bursts on death. |
| Earth | Deals 35% more to shells and wards. A heavy hit shakes the foes nearby. |
| Storm | Jumps to a second foe, or hits a lone one 10% harder. |
| Holy | Brands the foe: the next hit deals 22% more and heals you. |
| Shadow | Deals 20% more to foes below half health. |

**N is the elemental art**, unlocked at level 20. A path changes it.

| Class | Art | Paths |
| --- | --- | --- |
| Knight | Stone Edge (Earth) breaks the ground ahead and stuns | Paladin: Judgment (Holy), pillars on three foes. Lord: Faultline (Earth). |
| Ranger | Venom Arrow (Poison) leaves a cloud | Marksman: Dusk Arrow (Shadow) pierces the line. Assassin: Nightshade (Poison), a cloud around you. |
| Mage | Prism Lance takes the element of the weapon | Archmage: Prism Lance. Warlock: Soulfire (Fire), a burning cloud. |

Other powers have an element too: X is Holy for the Knight, Wind for the Ranger and Frost for the Mage.
A power with its own element also carries the one of the weapon, and the better of the two counts. So a prepared weapon lifts every power.
The sign on each slot of the HUD shows the element it strikes with.

## Paths and traits

Pick one of two paths at level 30 through **K → Class paths** or Elder Mira.
Your first advancement grants +10% attack, +10% max HP and one free rank in B.
At level 40, choose one trait. Each trait changes two skills. The Skills menu lists the changes under each skill.

| Class | Path | B skill | Traits |
| --- | --- | --- | --- |
| Knight | Paladin | Dawn Guard counters after a dash | Bastion, Reprisal |
| Knight | Lord | Stag Rush summons a mount during the rush | Gallop, Skybound |
| Ranger | Marksman | Comet Arrow pierces the line | Pierce, Split |
| Ranger | Assassin | Shadow Step blinks behind a target | Echo, Rebound |
| Mage | Archmage | Meteor infuses the impact with an element | Fire, Water, Wind |
| Mage | Warlock | Night Pact curses an enemy for four pulses | Siphon, Contagion |

Make the first choice anywhere. Change paths or traits for free in either town.
Switching paths keeps skill ranks and gear. Pick a new trait for the new path.
Heroes already advanced in older saves keep their path, B ranks and level 15 trait eligibility.
At level 60 your path grants a mastery automatically. Check K for its effect on B.

- Paladin can parry with C. A successful block refreshes V and charges a second blast.
- Lord charges a second C sweep by running or riding.
- Assassin throws a returning shuriken with V. Use C on a marked target within three seconds for an extra strike.

## Finding your way

The minimap shows the entire route. The pale rectangle follows the visible area.
Gold marks chests, violet marks portals and red marks enemies.
Sunny Meadow, Whisperwood, Glowcave, Stormridge, Amberwood and Moonfall scroll vertically as well as horizontally.
Look for ropes on broad platforms. The high routes lead to treasure and side roads.
In a dungeon, watch for the next wave farther along the road. Dry banks break up the longer crossings.

## Bosses, hunts and the Night Market

Follow the red flag on the minimap. Guards patrol the approach on the ground and on platforms.
You can fight them or slip past. Crossing the flag starts the fight and closes the way back until the boss falls or yields.
Guards stay outside. The boss cannot hit you or take damage before you enter.
**T** still takes you to town. In a dungeon, it ends the run.

The Crystal Golem telegraphs its quake. Be in the air when it lands, or block it. A ledge shakes too, and a dash along the floor does not escape it.
Watch for two strikes below half health. While its shield is down, shards fall where you stand: keep moving. Below half health they fall in pairs.
Stand on the Thunder Ram's golden seal until it locks. Hold ↑ on the jump cue, then attack during the four-second opening.
Move out of the lightning zone on later breaks. A shielded boss survives even the strongest hit.

At levels 30, 40 and 50, **N → Hunt board** in town unlocks repeatable hunts at fixed difficulty tiers.
Meet the field goal, press N and follow the guarded road to the arena. What a hunt boss drops flies to you at once, even with a full bag.
Hunts reuse existing maps. The ordinary routes keep their original monsters and XP.
Use T to pause a hunt in town. Leaving through a regular gate, starting another hunt, a knockout or reloading ends it.
Gear from hunt bosses has one to three stars. Each star adds 15% to the gear stat.
A hunt Golem always grants one Crystal. A hunt Ram always grants one Horn.

Open **I → Wardrobe** anywhere to preview outfits. Buy them at **Bellhaven → N → Night Market** or the stall on the first terrace above the shop.
Each Rare outfit stays with its hero and leaves combat stats unchanged.

| Outfit | Item level | Coins | Crystals | Horns |
| --- | ---: | ---: | ---: | ---: |
| Tideglass | 30 | 8,500 | 3 | 0 |
| Emberfox | 40 | 16,000 | 0 | 4 |
| Eclipse | 50 | 28,000 | 5 | 5 |

### Poise and signatures

The thin gold bar under a boss is its **poise**. Heavy hits, back attacks, the sweet spot and fresh moves fill it. Plain repeats do not.
When it is full the boss is **staggered**: for 4.2 seconds it cannot act, its ward is down and it takes 50% more damage. Every stagger makes the next one harder to reach.

From phase II on, every boss below has a **signature**: a move of its own that stops the rest of the fight. Its name and its rule appear on the screen.
No burst skips it: the boss stands firm at 36% health until its first signature, and at 13% until the harder one of phase III. The twins of the foundry have no such line.
Answer it without a scratch and the boss is staggered and leaves a Bloom. Fail it and the boss hits 20% harder for 8 seconds, or heals.

| Boss | Signature | Answer |
| --- | --- | --- |
| Crystal Golem | Crystal Pulse | Blasts strike near it or far from it. Change sides in time. |
| Thunder Ram | Storm Brand | Carry the mark to the Ram, then dash out as it bursts. |
| The Bell Diver | Stolen Air | Touch the bubbles before they reach him. |
| Foundry Twins | Fire and Frost | Stand on the half of the floor you do not wear. |
| Auldcinder | Cinder Fall | Dodge the stones, then hide behind one. |
| Bramble Matriarch | Root Snare | Run until the root snaps, and jump the thorns. |
| Gloom Broodmother | Moon Masks | Strike only the moth that casts a shadow. |
| Ironback Alpha | Boulder Rush | Keep a boulder between you and him, twice. |
| Frostclaw Alpha | Whiteout | Stay in the moving light and jump the wolf. |
| The Kraken | Maelstrom | Run against the pull and leave the red rings. |
| Harbor Warden | Harbor Signal | Remember the order of the lamps. |

## Exploring the west

At level 15, take the left portal out of Hearthvale or the raised portal in Stormridge.
Amberwood leads to Bellhaven. The upper portal in Amberwood connects directly to Moonfall.
Bellhaven offers the shop, quests, class changes and fast recovery.
The last town you visited becomes your home.

A town leads to every place you have entered. Press **M** in a town and click the place on the world map.
**Travel list** shows every place by name, rooms of a region too, with its level band. You arrive where the road enters the place.
A session starts in your home town, so this is the way back to where you stopped. A place you have not entered is grey on the map.
The list also names every field you have not entered and the map that holds its gate. It opens from the world map in the field too.
A small mark on the map is a side road, and a mark with **?** is a place the story has not shown yet. Point at any place to read its name.

Use **T** in the field to take a break. Your return portal keeps your position, monsters, drops and respawn timers.
It closes when you use it, leave town by another route, switch heroes or reload the page.
Projectiles and delayed skills end on map changes.

## Dusk Watch

At level 10, the portal on the rope ledge of Sunny Meadow leads to a hill twelve jumps high.
The view follows you up, and its monsters take your level, so the climb stays a fight at level 10 and at level 60.

- The main way up has two branches and asks for no hard jump. A fall or a knockback costs height: a few platforms, not the whole climb.
- Two portals stand high and lead onward, one near the top and one on it. Neither has a way back.
- No rope leads to a chest. Each chest needs a jump with a short moment to press, and a miss at the lower one costs the upper half of the climb.
  Hold **↓** on a ledge to see where a jump lands. The chests pay at your level.
- A Giant waits at the top on every visit.
- A knockout costs nothing here. You wake at the foot of the hill.

## Side roads

Nine more fields branch off the main roads. Their monsters take your level, with a lowest level each, so they stay worth a visit.
Most of their chests ask for a dash in the air. The best ones ask for a dash on the ground, a jump inside it and a second dash in the air.
The test suite holds every chest and every marked way out to the skill named here.

Two of them are crossings. Deep water lies under their stones, and a hero who falls in comes back to the last bank they stood on.
The fall takes half of the health they have and never knocks them out.
One span of deep water somewhere is a way down. It costs nothing, and no map shows the place under it before you have been there. Loot that would fall in the water flies to the hero. The banks hold no monsters.

| Place | Lowest level | Gate | What it asks |
| --- | --- | --- | --- |
| Windmill Downs | 3 | Upper portal in Hearthvale, at level 3 | A long field with big packs. Two dash jumps in a row along the skyway reach the chest. |
| Lantern Hollow | 8 | East end of the Downs, or the upper walk in Whisperwood | Three great trees. A dash from the second crown lands on the nest. |
| Glimmer Shafts | 12 | East end of the Hollow, or the lower gallery of Glowcave | The top ledges have no way up from inside. The portal on the Hollow's third crown lands there. |
| Millrace Stones | 5 | Second platform of the Downs, or the middle of the Hollow | The first crossing: plain jumps onto narrow stones. A shortcut past most of the Downs. The high stones ask for a dash, then for the full dash jump. |
| Gale Steps | 17 | Rope ledge of the Downs, at level 15 | A second climb. The lower half is a stair. Above it every step is a gap, and a miss costs the climb. The portal to Stormridge asks for the dash. The summit, with the portal to Thunder Peak, asks for the full dash jump. Neither has a way back. |
| Sunken Gallery | 18 | Platform in Stormridge, or the third island of the Flats | The second crossing: a dash at every other gap, onto stones as narrow as the hero. The chest on the high line asks twice for the full dash jump. |
| Ember Thicket | 16 | West ledge of Amberwood | You arrive high. Six jumps in a row, each wider, reach the first chest. A miss means the walk back to the rope. |
| Tidewater Flats | 20 | East end of the Thicket, or the platform in Bellhaven | The floor is flooded and slow. A dash jump from island to island keeps you dry. |
| Starfall Crags | 50 | Platform in Thunder Peak, at level 50 | The last climb. The way up needs the dash, and the far chest needs a dash, a jump inside it and a second dash. |

## Quests

There are seven quests, and each one is long. None of them is needed to level.
Elder Mira gives three. Clover (Sunny Meadow), Sorrel (Whisperwood), Smith Flint (Hearthvale) and Penn (Stormridge) give one each.

| Quest | Level | Giver | Trains | Keepsake |
| --- | ---: | --- | --- | --- |
| The Pairs on the Post | 1 | Elder Mira | Third strike, back attack, interrupt, climbing | Epic charm |
| The Flood Line | 5 | Clover | Dash jumps, shells | Epic hat |
| The Road of Lanterns | 10 | Sorrel | Fighting in the air, a run against the clock | Epic armor |
| The Forty-First Tag | 12 | Elder Mira | Breaking a Bulwark, the Crystal Golem | Epic weapon |
| Bell Metal | 16 | Smith Flint | Cinderpuff blasts, The Drowned Vein | Mythic armor |
| The Last Letter | 20 | Penn | A route against the clock, Gale Steps | Mythic hat |
| Where the Storm Comes From | 22 | Elder Mira | A clean fight, the Thunder Ram | Mythic charm |

- A quest ends on a question about what happened. The clues in the journal answer it. A wrong answer costs nothing.
- Five quests have a named Giant at your level. It stays on its map until you beat it.
- The pay follows your level: two and a half to three levels of EXP, coins, Crystals, scrap and forge materials. The keepsake grows with you and salvage all leaves it alone.
- **J** opens the journal. It names the task, the place, the gates on the way and the people: who they are, what they do and where they stand. The story beyond Bellhaven has its page there too.
- The screen shows one quest at a time with its place. A gold mark shows the spot, or the gate that leads to it, in the field, on the minimap and on the world map.

Flint's anvil in Hearthvale and the Town Forges in Bellhaven and Driftmoor open the forge. Salvage, refine, attune and craft work only there.

### Town services

The street leads from gate to gate. The services stand on terraces above it, and each one needs jumps and a rope. Signs on the street point to them.

- **Counting House** (Tilda, all three towns): a vault that your heroes share. It holds 24 pieces of gear, and up to 60 after three payments of 2,500, 10,000 and 30,000 coins.
  Coins in the vault are safe from a knockout. With an account, the vault follows you to other browsers.
- **Bigger bag**, also at the Counting House: 6 more places for 1,500, 6,000, 18,000 and 45,000 coins, for this hero only. The bag grows from 24 to 48.
- **The Lucky Bell** (Jinks, in Hearthvale and Bellhaven): a wheel with 20 wedges of one size, for 100, 500 or 2,500 coins. It pays coins, forge materials, tonics or nothing (6 wedges in 20).
  Only game coins go in. The menu shows the odds of every prize. The coins that come back are 54% of the stake on average; the rest buys the chance at a rare material.
  The prize is saved when the wheel starts, so leaving early loses nothing.

## Familiars

**I → Familiars** shows six small creatures that follow you and widen your loot pickup. Visiting Bellhaven unlocks the first, and monster cards unlock the others.

## Dungeons

A dungeon is a run of rooms behind a door. The rooms start over when you leave.
The door asks how you go in: alone, or with a party.

A party run sends two companions with you, at the level of the run and in plain gear of that level.
Pick any two of six at the door: Sir Bryn, Vespera, Kestrel, Sable, Lyra and Corvus. Each has one active skill and one bonus for you while the run lasts.
The game plays them until other players can join. They keep to your footing, strike what comes near and cannot be hurt.
Their hits use their own attack. The kill, its loot and its EXP are yours. The monsters of a party run have 80% more health.

**The Drowned Vein** is behind a sealed door above the lower gallery of Glowcave. Elder Mira's quest "The Forty-First Tag" opens it.
The Hunt board in town says where the door is and keeps your best time and rank.

- Monsters take your level when the run starts, and never stand below level 15.
- There are seven rooms. A door stays sealed until its room is clear.
- A run is harder than the wild at the same level: its monsters have 50% more health and 20% more attack.
- Three rooms hold waves. In a boss room the guards can be passed: the door waits for the boss alone. The next wave walks in when the last foe falls, and the door waits for the last wave.
- The second and fourth rooms are crossings over deep water. Their doors are open, and a fall returns you to the last bank.
- The fifth room ends with the Bell Diver. Jump his anchor on its way out and on its way back. When the water rises, stand in the air bell. Under half health a second bell follows the first. The sixth room holds a Giant with two Salve Moths that mend it.
- The last room holds the Crystal Golem, grown to your level with four times the health and 1.3 times the attack.
- A knockout starts the room again. The third knockout ends the run and costs nothing else.
- **T** leaves the run. There is no way back in to the same run.
- The clock never fails a run. It sets the rank: S with no knockout in 10 minutes, A with one knockout at most in 15 minutes, B otherwise.
- A clear pays coins by rank, double at S, and a Crystal for the Night Market. The first clear also puts an Epic set piece in your bag.
- The boss drops gear with one star per Hunt level you have reached (30, 40, 50). From level 55 it drops ★★★★ gear, which no Hunt gives.
- Every piece the boss drops belongs to a set. No other place drops set gear.

**The Bellfoundry** is the second dungeon, from level 30. Its door is in Ember Thicket and opens after your first clear of The Drowned Vein.

- It has five rooms under the same rules: two rooms with waves, a crossing, a Giant with two Salve Moths, and the Casting Hall.
- The Casting Hall holds two bosses, Scald and Quench. Each wards the other: a twin under her ward takes almost no damage.
- One of them winds up a spell. A heavy hit on her (your third strike or the X power) breaks it, and the other twin loses her ward for 5.5 seconds, across the hall.
- A spell you do not break has to be dodged. Jump the flames of Firewalk. Step out of the marks of Icefall. Under half health the spells grow, and the twin who is not casting shoots.
- A twin who falls alone kneels and stands up after 8 seconds with 30% of her health. While she kneels, the other has no ward. The run ends when both are down.
- Each twin drops a piece of a set of this dungeon.

**The First Hearth** is the third dungeon, from level 50. Its door is near the top of Starfall Crags and opens after your first clear of The Bellfoundry.

- It has five rooms under the same rules: two rooms with waves, a room with beacons, a crossing and The Hearthstone.
- The Beacon Walk has six beacons. Touch them in order. Reach the next one within eight seconds or start again. The door waits for the beacons and for the foes.
- The Hearthstone holds Auldcinder, a dragon. It takes little damage until you answer one of its attacks without being hit.
  - Breath: a wall of fire crosses the room from floor to roof. Only a dash goes through it. An arrow at the edge of the screen shows the side it comes from. A clean dash leaves the dragon out of breath.
  - Dive: its shadow follows you and turns red when it stops. Leave it. A clean escape leaves its claws stuck.
  - Under half health the breath has two walls, the dive comes twice, and cinders burn the floor: climb a ledge, then leave it, because the dive follows at once.

**The Sunk Light** is the fourth dungeon. At level 55, win Wick's chart on the Wreckline to open both doors.
One stands on the wreck's bow. The other stands on the upper deck in eastern Driftmoor.

1. Cross **Breaker Causeway** on sinking boards or take the high route. You can pass the guards.
2. Fight through both waves in the **Flooded Magazine**. Stay on the platforms to avoid wading.
3. Climb **The Escapement**. Touch all seven beacons in order, with 24 seconds between them. Clear the guards to open the door.
4. At **The Great Lens**, jump the Harbor Warden's low beam. Stay grounded for the high beam.
   Leave the columns of light, then strike while the lens overheats.

**Deep runs.** After your first clear of a dungeon, its door also offers a deep run.

- Foes have 70% more health and hit 35% harder than in a standard run.
- Every boss fights from the start as it does under half health.
- Every boss leaves two pieces, Epic at least: one of a set of the dungeon and one that only this boss has. A clear pays double coins. A deep run keeps its own best time and rank.

## Equipment, sets and the forge

The Gear Codex lists 121 pieces across four slots and five rarities.
Each entry shows the source of the item. Use the source filters to narrow the list.

- **Snapshot item level (`ilvl`).** When a piece drops or is forged, its item level locks to the level of the encounter or hero. The same named weapon dropped at level 50 rolls much stronger primary stats and secondary affixes than a copy dropped at level 20.
- **Secondary affixes & unique passives.** Fine and higher gear rolls 1 to 3 secondary stats (ATK, DEF, HP, MP, Crit, Speed, Damage, Back Attack, Skill Damage, Coins, HP/MP on kill). Exclusive pieces also carry unique passives (e.g. *Stoneward*, *Resonant*, *Sparkstrike*, *Shatteredge*, *Finisher*, *Lifedrinker*).
- **Rarity shines & visuals.** Rare, Epic and Mythic gear carry animated shimmers and glints in the menus, rising loot pillars on the ground, custom armor outfits & weapon tints on the hero, and subtle in-world rarity auras (sapphire glints, violet motes, radiant solar-gold arcs).

| Source | Pieces | Where to find them |
| --- | --- | --- |
| Field Drop | 20 | Regular monsters and Giants in the listed areas |
| Boss Only | 27 | Specific bosses, including dungeon bosses on deep runs |
| Dungeon Only | 31 | Six dungeon sets and seven relics |
| Chest Only | 12 | Treasure chests, including hidden and high chests |
| Craft Only | 24 | Eight individual recipes and four complete sets |

Press **I** and open **My sets**. The bag counts each slot once, even if you own two copies.
Only equipped pieces activate bonuses. **View set** shows which pieces you wear, carry or still need.

Monster cards stay with their slot when you swap gear. For example, the Ironhide Boar card adds 8% critical chance to the charm slot.
The gold line on an item describes its own passive effect.

| Set | Source | 2 pieces | 4 pieces |
| --- | --- | --- | --- |
| Veinwarden | The Drowned Vein, The Sunk Light | +15% max HP | **Aftershock**: your third strike shakes every foe around you. |
| Tidecaller | The Drowned Vein, The Sunk Light | +8% move speed | **Riptide**: every 2 seconds, a dash strikes the foes it passes. |
| Kilnheart | The Bellfoundry | +8% damage | **Backdraft**: a critical hit bursts in flame around the foe. |
| Coldcast | The Bellfoundry | +6% critical chance | **Cold Snap**: a back attack freezes the foe for a moment. |
| Hearthguard | The First Hearth | +10% damage | **Last Ember**: a knockout blow leaves you at 30% HP, once every 90s. |
| Galefall | The First Hearth | +8% critical chance | **Downdraft**: landing from a jump strikes foes around you, once a second. |
| Bellsmith | **Craft Only** | +10% skill damage | **Resonance**: casting a skill restores 8% max MP and rings a golden pulse. |
| Venomweave | **Craft Only** | +8% damage | **Plaguebloom** stacks Poison on hit. Poisoned foes burst when they die. |
| Terraplate | **Craft Only** | +12% max HP | **Quakeplate** adds 35% damage against armor and wards. Heavy and critical hits trigger Stone Tremor. |
| Sunwarden | **Craft Only** | +10% skill damage | **Solaris** applies Solar Brand on hit. Detonating the brand restores 3% of max HP. |

Stand at an anvil in a town and press **E**. Anywhere else, **I → Preview Forge** shows gear and costs, and changes nothing.
The wallet shows what you have. Each action lists its materials and highlights shortages.
Closing the menu saves your gear. **I → Codex** shows where to find each named piece.

- **Refine** raises rarity by one step, up to Epic.
- **Attune** raises item level to your hero's level and scales existing affixes.
- **Salvage** permanently destroys spare gear. Review the exact rewards before confirming. Press Esc to cancel.
- **Bulk salvage** covers Common gear or Common and Fine together. It skips sets, boss drops, craft exclusives and Mythic gear.
- **Craft gear** makes individual exclusives and Common gear.
- Use **Gear sets** for craft-only sets and Rare dungeon pieces. Keep at least one piece to craft more of that dungeon set.

## Beyond Bellhaven

A second story starts the first time you enter Bellhaven. Talk to residents and read signs with **E**.
The HUD shows the next step under the minimap. Residents hand over each reward where the job ends.

The road opens in stages: a stair under the bell tower, a ferry at level 26 and a north gate on Stormridge at level 36.
New places appear on the world map after your first visit.

The four bosses of this story are rites. Full damage lands only while the boss is open, and a clean dodge opens it.
Read the line under the boss bar. A rite can be repeated, except one.
A knockout in these rooms costs no coins. You wake at the last rest stop.

A bell rings across the valley every 80 seconds, and every monster stops to listen for a moment.
Each half of the story ends with a lasting reward. The valley keeps a few scenes for heroes who return after the ending.

`LORE.md`, `story.js` and `dungeons/index.html` contain spoilers.

## The Salt Bell

"The Salt Bell" opens at level 55 after the end of Beyond Bellhaven. Look for the option in Elder Mira's Hearthvale menu.
The flowerpot beside her leads to the same conversation.

Mira points to the bubbles between the first stones of Sunken Gallery. Drop through the current to enter the Tidewell.
The Giant Tide Jelly guards its last dry bank. Defeating it records the clapper immediately, even with a full bag.
Take it back to Mira, then bring the repaired bell to Odo at the Bellroot Grove dock.
The new ferry runs both ways. Driftmoor becomes your home when you arrive.

Driftmoor is a safe raft town with a shop, a bank and a forge on its upper decks. The east gate leads to the Slackwater, a field with two deep-water crossings, three dry banks and a chest on the last deck. Its monsters scale from level 55, and the level cap remains 60.

### The Tidereach

The upper gate on the last Slackwater deck opens Buoy Line. The lower gate still leads home.
Cross both channels and follow the gold ropes up the masts. Read the first mooring bell before crossing.
Jump when the boards beneath a hanging bell flash red. A dash through the gust also works.

- Stun a Dune Crab or get behind its claw. A frontal hit deals a quarter of its normal damage.
- Let a Gullet mark your position, step aside, then attack while it recovers on the deck.
- Look for a chest at the western turn. At the summit, dash left across the gap for the second chest.
- At the summit, the left gate opens Kelpwood and the right gate returns to Driftmoor.
- After your first visit to either field, you can travel there directly from town.

**Kelpwood** has three channels and six broad leaves. The tide holds low, rises, holds high and falls, four seconds each.
Read the gauge at the entrance or watch the countdown below the map name.

- Cross on the leaves at low tide. Stay aboard as the water rises, then jump to the high branches for two chests.
- Take the stone bridge across the middle channel to avoid the fish. Wading slows you down most at high tide.
- Step out of the orange marks before a Glowfin leaps. Attack it as it falls back into the water.
- A Kelpling hides among the fronds until you approach its branch or land a hit. A Giant guards the eastern crown.
- Inspect the broken cart above the last bank. The upper gate leads to the Wreckline. The lower gate returns to Driftmoor.

**The Wreckline** spans three channels. Look for the scarred white whale surfacing among the wrecks.

- Red boards sink just over a second after you land. Cross quickly or follow the spars overhead.
- Over the middle channel, ride the amber hatch down into **The Holds**. The drop costs no health.
  Look for two chests high among the ropes and a third near the bilge. The eastern exit skips the last channel.
- Above the third channel, take the high gate to **Blackwake Strait**. The Kraken guards the eastern exit.
  Stand between the red rings, jump the swell and attack when its eye opens.
- At the bow, jump Wick's dash and leave the lantern marks. Win her chart to unlock **The Sunk Light**.
  The Kraken is optional. The chart stays with your hero.

### Practice and art studies

Open [coast practice](tools/coast.html) for a level 60 Marksman and seven starting points.
Select **Kraken**, **Wick** or **Warden** and walk right past the flag to begin a fight.
Practice keeps its saves in memory. Reload to restart the selected scene.

[Underworld](tools/underworld.html) is a separate animated art study. Use the buttons or arrow keys to switch scenes.
It has no campaign entrance or combat yet.

## Accounts

Accounts are optional. Without them the game works as before, and heroes stay in the browser that made them.

```
node server/server.js
```

Then open `http://localhost:8080`. The server needs Node and no packages.

- The title screen offers **Create account** and **Sign in**. A new account adopts the heroes already in that browser.
- The game sends a hero slot to the server a few seconds after each save, and again when the page closes. Sign in from another browser and the heroes are there.
- Names are 3 to 20 letters, digits or `_`. Passwords are 8 characters or more.
- The server keeps one JSON file per account in `server/data/`, which git ignores. It stores passwords as scrypt hashes and sessions as hashes of a random token. The token lives in an HttpOnly cookie for 30 days.
- Settings: `PORT` (8080), `DATA` (the data folder), `SECURE=1` behind HTTPS, `TRUST_PROXY=1` behind one reverse proxy of your own.

What it does not do yet:

- It listens on every network interface and speaks plain HTTP. On plain HTTP a password travels unencrypted. Put it behind HTTPS before people outside your own network use it.
- No password reset, password change or account deletion. The server stores no e-mail address.
- The server trusts the save a browser sends. A player can edit their own hero, and nobody else's.
- When two browsers play the same hero at once, the last save wins.
- Players do not see each other. Shared maps are an idea in `BACKLOG.md`.

## Map design standard for the next world

Use the first world's playable distances as the reference. A viewport spans 960 world units.
Keep movement, sprite scale and camera zoom consistent across regions.

| Route | Reference width | Layout |
| --- | ---: | --- |
| Town | 5,200–7,400 | Keep services apart: at least 900 units between shop, forge, bank and wheel, each on its own terrace with a climb. Keep the street a clear way from gate to gate. |
| Rest stop | 3,600–5,100 | Keep the keeper and the gates together. Keep the ground safe. |
| Main field | 6,480–9,000 | Connect a continuous ground route with broad upper paths. Put a branch or treasure above the road. |
| Side road or climb | 4,500–12,000 | Teach a traversal skill, then combine it with a pack, a climb or a crossing. |
| Dungeon room | 4,200–7,200 | Move waves toward the exit. Give long water crossings dry banks and timed routes reachable intermediate goals. |
| Boss map | 2,880–4,500 | Put guards on at least two levels. Reserve the final 960–1,500 units for the fight. |

- Aim for 500 units of standing room on a typical platform. Use longer decks for fighting and narrow landings for precision jumps.
- Allow 85 units of rise and about 100 units of gap for an ordinary uphill jump. Use ropes for larger rises.
- Keep 240 units above the highest platform on a scrolling climb. Check the camera at both ends.
- Set `arena` to the flag's world coordinate. Base attacks on `arenaLeft()`, `arenaCenter()` and `arenaWidth()`.
- Keep treasure IDs stable. Check inbound landings, exits, monster patrols and the required dash level with `node test.js`.

Hearthvale is the size reference for a town. `towns.js` holds its buildings, props and the supports under each terrace; `test.js` checks that no ledge cuts through them. The Slackwater uses the dry banks in Millrace Stones.
Buoy Line follows the height of Dusk Watch. Use The Hearthstone for Lull's Rest.

## What is in the game

- 3 classes (Knight, Ranger, Mage), each with 4 active and 2 passive skills, 8 levels per skill, and one class ability.
- Six paths and 13 traits. Each path has its own appearance.
- 61 maps including 21 dungeon rooms, 40 regular monster types, 17 bosses, level cap 60. Twelve maps scroll vertically. Seventeen scale monsters with the hero's level. The Tidewell is hidden beneath the Sunken Gallery.
- Monsters approach, retreat, dive or rush. Dodge the marked destination and counter during recovery, or interrupt the wind-up with a heavy hit.
- Some monsters have shells, some explode when defeated and some heal their pack.
- Ranged enemies commit to their aim during the warning.
- Giant monsters: a rare big version of a normal monster, at most one per map, that always drops gear.
- Music and ambience for every map, synthesized in the browser.
- 121 named pieces of gear in 4 slots, 6 tiers and 5 rarities. Seven of them are quest rewards. The Gear Codex tracks discoveries.
- Each armor tier changes the hero's outfit, the portrait in the bag and the saved character on the title screen.
- Seven long quests about the past of the valley, with a journal, and a story told by the residents beyond Bellhaven.
- Knockout sends you to your last town and costs 10% of your coins.
- Four dungeons of four to seven rooms. Enter alone or with two companions. Each has a clock, three tries and a deep run after the first clear.
- Six dungeon sets and four craft-only sets, each with a two-piece bonus and a four-piece effect. The forge salvages, refines and makes gear.
- Optional accounts: a small server keeps each player's heroes, so they follow the player to another browser.
- 3 hero slots and 3 difficulty levels. The difficulty scales monster HP, attack and EXP, and can change from the title screen (bag menu, "Change hero").

## Code

| File | Role |
| --- | --- |
| `data.js` | Content tables: classes, skills, gear, monsters, maps. Tune the game here. |
| `gear.js` | Equipment catalog (121 named pieces), snapshot item-level scaling, affixes, passives, source-gated loot, multi-material salvage, attuning, masterwork crafting and Codex. |
| `game.js` | Logic: player, combat, monsters, loot, shop, save. No DOM. |
| `services.js` | The shared vault, bag and vault upgrades, and the wheel: prices, prizes and odds. Rules only. |
| `paths.js` | Class paths, trait modifiers, skill effects and equipment names. |
| `encounters.js` | Boss attack phases, shield openings, hunts and dungeon runs. |
| `builds.js` | Attributes, skills, talents, weapon forms, monster cards and wardrobe. |
| `combat.js` | Combat depth: sweet spot, flow, plunge, blooms, champions, poise and boss signatures. Rules only. |
| `combatart.js` | Draws everything in `combat.js`. |
| `elements.js` | The element dimension: the chart, dealing and taking, infusion, motes and the arts on N. Rules only. |
| `elementart.js` | Draws everything in `elements.js`. |
| `story.js` | Beyond Bellhaven: story flags, residents and their lines, the dusk bell and the boss rites. |
| `quests.js` | The quests: people, steps, clues, pay, the named Giants and the way to the next goal. |
| `audio.js` | Music sequencer (shared themes written as note tables) and ambience, on WebAudio. |
| `px.js` | Paint kit: a software rasterizer (shapes, shading, outlines, see-through fills), the sprite cache and the bitmap font. |
| `dungeons/art.js`, `dungeons/scenes.js` | Town and field residents, story creatures, three story backdrops and the Dusk Watch skyline. See the Residents tab in `dungeons/index.html` for the animated cast. |
| `heroes.js` | Animated heroes, clothing, armor icons and equipment palettes. |
| `sprites.js` | Town sprite lookup, monsters, regional details and bosses. |
| `scene.js` | Scenery and objects: sky, parallax layers, ground, platforms, trees, town, portals, loot, skill-effect frames, HUD icons. |
| `towns.js` | The streets of the three towns: buildings, terraces, props, lanterns, and the wheel in the menu. |
| `effects.js` | Animates class skills, projectiles, auras and trails in sync with combat. |
| `monsters.js` | Monster movement, attack cues, hit reactions and defeat animations. |
| `coast.js` | Odo’s ferry, the floating harbor, shipwrecks, coastal parallax and arrival titles. |
| `kelpwood.js` | Drowned forest, moving leaves, tide display and Glowfin warnings. |
| `wrecks.js` | Wrecks, white whale, sinking rafts, flooded holds, lighthouse and coastal boss effects. |
| `draw.js` | Composes the cached sprites each frame: backdrop, world, effects, particles, HUD. |
| `preload.js` | Prepares neighboring maps, character animations and effects in a Web Worker. |
| `account.js` | Sign-up, sign-in and the sync of hero slots with the account server. Does nothing when the game is opened as a file. |
| `ui.js` | Menu markup, portraits, the world map, keyboard navigation and the game loop. Menu styles live in `assets/menus.css`. |
| `test.js` | Headless self-check: `node test.js`. |
| `server/server.js` | Optional account server: serves the game and keeps each account's heroes. `server/test.js` checks it. |

The game files load in the order above as classic scripts. The worker uses the same paint functions as the main thread.
It sends finished pixels to the sprite cache. If workers are unavailable or a sprite is missing, the main thread paints it on demand.

## Checks

- `node test.js` checks gameplay, both western gates, return portals, trait effects, saves, jump height and dash distance at 30, 60, 90, 120 and 144 simulated frames per second.
  It walks every level-synced map with the real jump and dash physics, from each way in: every portal and platform must be reachable, and each chest and marked portal must need exactly the skill its `dash` mark names.
  It checks deep water: the fall and its price, the last bank, the return portal, loot, the way down, and that no way in, way out or walking monster stands in it.
  It checks the dungeon: the quest that opens the door, the level of a run, sealed doors, knockouts, T, the reward, the record in a save, and that every room's door can be reached.
  It checks a party run: the class and level of the companions, the health of its monsters, that they follow the hero, and that their kill pays the hero.
  It checks the class abilities: the deflect window and its rest, a braced hit from the front and from the back, mana and the Surge of a gathering Mage, and the Ranger's second jump.
  It checks the chain of three strikes, which hits interrupt which wind-ups, the shell, the blast and the heal of the three new monsters.
  It checks travel, level-synced monsters and the view of a tall map.
  It also plays the second story from the first dusk to the scenes after the ending, and checks back attacks and cards.
  It fails when `tools/trial.html` or `tools/balance.js` stop loading a game file that `index.html` loads.
- `node server/test.js` starts the account server on a spare port. It checks which files are public, account rules, stored hashes, the save routes, the size limit, the origin check and the rate limit.
  It also runs the real `account.js` as two browsers that share one account.
- `node tools/accounts.js` plays the account flow in headless Chrome against a throwaway server: guest hero, sign-up, sync, sign-out, wrong password, sign-in and a reload.
- `node tools/bench.js --menus` tests real buttons, keyboard shortcuts, ranks, refunds, cards, purchases, travel by the map and by the list, hunts, the dungeon door with a party run and saved heroes in disposable Chrome profiles.
- `node tools/bench.js --story` reads story lines in Chrome and checks that every line and the world map fit their boxes.
- `node dungeons/test.js` checks eight distinct, uncropped frames for each cast sprite and the special combat and dialogue poses.
- `node tools/balance.js --duels` compares seeded combat scripts. `--explore` follows a Ranger to level 30.
- Open `tools/trial.html` to try both versions of the Ram encounter without loading or writing a campaign save.
- `node tools/bench.js` runs a seeded route through every map in headless Chrome with a disposable profile.
  It creates a Knight, runs, jumps, attacks, uses a skill and checks the bag and skills menus.
  Set `COMBO=1` to try an air dash into X on each map at level 15. Each sample resets mana and both cooldowns.
  Set `HERO=mage` or `HERO=ranger` for the other classes. Set `CHROME` to override the macOS executable path.
  The optional directory argument selects a different copy of the game for comparison.
  First draw measures main-thread JavaScript time. Frame intervals use animation timestamps and include stalls.
  These measurements do not establish the frame rate on a physical display.
- `tools/shot.sh village knight,town,305,,1,ArrowRight+ArrowUp,24` writes a deterministic screenshot in `tools/out/`.
  Use `tools/shot.sh combo ranger,meadow,680,,24,,34,motion:18,,3` for Crosswind after a dash.
  Use `tools/shot.sh gear knight,town,600,,30,,0,wardrobe,a` for the six Paladin outfits.
  Use `tools/shot.sh poses ranger,town,600,,26,,0,gal,,5` for the Ranger in Stormguard.
  Use `tools/shot.sh paths mage,bell,850,,40,,45,paths,archmage,3,fire` to inspect the trait menu.
  Use `tools/shot.sh materials knight,town,600,,30,,30,materials` for the three story drops.
  Use `tools/shot.sh nums knight,meadow,700,,20,,30,nums` for a normal hit, a back attack and a critical hit side by side.
  Use `tools/shot.sh cards knight,town,700,,50,,5,album:charm` for one tab of the card album with every card unlocked.
  Use `tools/shot.sh travel ranger,town,680,,30,,30,places,,5,,,seenall` for the travel list with every place, and `tools/shot.sh watch ranger,watch,620,-590,30,,60,,,5` for the top of the tall map.
  Use `tools/shot.sh room knight,vein5,300,,34,,0,run:4:60` for a dungeon run at its fifth room. End it with `:party` for a party run or `:door` for the menu of the door.
  Use `tools/shot.sh dragon knight,roost5,500,430,50,,10,rite:dragon:breath:60` for one phase of the dragon (rest, inhale, breath, cinders, shadow, dive, open). A last `:0.4` sets its health to 40%.
  The thirteenth field sets story flags, for example `dusk+handbell`. `tools/cast.sh` draws a sheet of cast poses.
  It uses the synchronous fallback. Set `SIZE=1440,900` or `DPR=2` to check other window sizes and display scales.

## Art

The game draws its sprites in code and synthesizes audio. The title and browser tab share a small SVG leaf. Art code works in a 640x360 grid of art pixels. Every sprite (scenery, characters, items, effects) is painted four times finer and averaged down to a 1280x720 canvas, which gives smooth edges. The title, map and HUD use bitmap lettering. Menus use live text with system fonts and illustrated portraits. Floating combat numbers use the system's rounded font (Arial Rounded on macOS). The game caches each sprite in `SPR`. For example, `hero/knight/0/0/3/run/3` identifies the class, weapon tier, path or zero, armor tier, action and frame.
Switching equipment clears the previous outfit's animations. Attacks draw the upper body over a separate stride or jump pose.
The same armor tier selects the outfit and its icon. Hat and charm stats still work independently of the art.

Game logic never touches the art, so drawn image files can replace it later one sprite at a time: put `{ cv, w, h, ax, ay, k }` in `SPR` under the same key before the first frame (`cv` is the image, `w, h` its size and `ax, ay` its anchor in art pixels, `k` the image pixels per art pixel; monsters also need `fl`, a white silhouette for the hit flash). No loader for this exists yet.

## License

MIT. See [LICENSE](LICENSE).
