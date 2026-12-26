# BELLDEEP

[![make.fun](https://make.fun/badge/best-dungeon-crawler-game-20261226-1200.svg)](https://make.fun/c/best-dungeon-crawler-game-20261226-1200)
[![rank](https://make.fun/badge/best-dungeon-crawler-game-20261226-1200/Abkhas/best-dungeon-crawler-game-20261226-1200-entry-a/rank.svg)](https://make.fun/c/best-dungeon-crawler-game-20261226-1200)
[![reward](https://make.fun/badge/best-dungeon-crawler-game-20261226-1200/Abkhas/best-dungeon-crawler-game-20261226-1200-entry-a/reward.svg)](https://make.fun/c/best-dungeon-crawler-game-20261226-1200)

**BELLDEEP: every relic ring you loot tolls the bell toward the Warden —
quiet door +5 scraps or bell door +1 ring at 7/9, 2 rings to wake him at
9/9. 3 floors, 36 rooms, 18 relics, 3 swing-rewrites, 5 foes and the
Warden.**

A complete original top-down dungeon crawler. Explore each room, then
choose: the **loud door** (+1 RING, a named relic beyond it) or the
**quiet door** (+scraps, no ring). Scraps are the second priced system,
interlocked with the bell: **12 scraps buy silence** (G muffles the bell
back one ring) and 10 buy a heal (F), so quiet doors can undo loud ones. The giant **BELL x/9** counter and the pips
engraved on the hanging bell prop always agree. At **9/9 the Warden
wakes**, cracks the bell, and hunts you — the cyan stair becomes escape
pressure. Descend 3 floors and escape past it to win; fall to it or to
HP 0 and the bell tolls.

A room-node minimap graphs all 3 floors (36 room nodes, lit as explored,
current node pulsing, Warden eyes in the deepest node) under a
**FLOOR x/3 · n/36 ROOMS** caption, the bell plate counts down the loss
(**2 RINGS TO WAKE THE WARDEN**), loot lies priced in the room (scrap
piles, relic pedestals at +1 RING), the priced doors are labelled over
the doors themselves, a slim named hotbar feet the frame (swing gear
starred), and a scale strip closes every frame: **3 FLOORS · 36 ROOMS ·
18 RELICS · 3 SWING-REWRITES · 5 FOES + WARDEN**. From BELL 7/9 the
Warden's slam telegraph is already marked on the floor around you:
*every ring you take wakes the Warden.* Gear changes the fight, visibly: **Frost Bell** turns your swing into a
freezing cone, **Ember Hammer** into a wide burning arc with knockback,
**Scrap Magnet** into a pull field that chips monsters and drags loot
in. 18 relics total, 5 monster kinds (Gloam Pup swarm, Veil Cantor
caster, Sump Brute, Thorn Skitter lunger, Hooded Umbra stalker) with
intent icons telegraphing every behaviour, floors that grow darker,
denser and tougher as they go.

## Play

Open `game/index.html` in desktop Chrome (static files, no network, no
build step), or serve the repo with `node serve.ts` and open
http://localhost:8080.

- **WASD / arrows** move (235 px/s), **mouse** aim, **click / space** attack
- **Shift** dash (i-frames), **E** open priced door / take stair
- **F** heal for 10 scraps, **G** silence: -1 ring for 12 scraps, **P** pause, **M** mute, **R** restart
- `?seed=N` reproduces a run; `?shot=cover|door|frost|warden&seed=7` poses screenshot states

## Structure — one file, one job

`game/src/` holds single-job modules named for what they do:
`bell-counter` (ringBell, the giant BELL x/9 plate), `door-choice`
(priceLoudDoor / priceQuietDoor, icon-first tags), `warden-wakes`,
`floor-rooms` (generateFloor, descendStair; 3x12=36 rooms),
`hero-combat` (swingAttack, aimAtCursor), `monster-ai` (5 behaviours),
`gear-changes-fight` (frostCone, emberArc, scrapMagnet),
`relic-table` (18 relics), `minimap-explored`, `hud-health-inventory`,
`loot-drops`, `hit-feedback`, `intent-icons`, `render-room`,
`monsters-drawn-in-code`, `sound-synth`, `save-run`, `main`.

All sprites, tiles and sounds are drawn/synthesised in code — no
external assets. Palette: ink-blue `#14213d` room, amber `#ffb340`
lantern/pips/frames only, bone-cyan `#b8f1e8` highlights, warm hero,
cool monsters. Pace: hero 235 px/s, swing 70ms windup / 130ms active /
210ms recovery, dash 150ms with 220ms i-frames, hit-stun 180ms.

MIT licensed. Original names, art and sounds throughout.
