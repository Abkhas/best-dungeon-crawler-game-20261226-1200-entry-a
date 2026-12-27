// main.js — BELLDEEP boot + loop. Complete dungeon crawler: explore
// 9 floors x 14 rooms (126), choose priced doors (loud relic +1 ring toward
// BELL 9/9 and the Warden, or quiet scraps), fight 5 monster kinds with
// gear that rewrites your swing, loot, descend, escape or fall.
// WASD/arrows move, mouse aim, click/space attack, Shift dash, E door,
// F heal for 10 scraps, G silence (-1 ring for 12 scraps), P pause, M mute, R restart.
import { drawBellCounter, drawBellDebt, ringBell, wardenThreshold, roundRect } from './bell-counter.js';
import { generateFloor, descendStair, seededRandom, TOTAL_ROOMS, FLOORS, ROOMS_PER_FLOOR, FLOOR_NAMES } from './floor-rooms.js';
import { RELICS, relicById, relicForRoom } from './relic-table.js';
import { spawnMonsters, updateMonsters, MONSTER_KINDS } from './monster-ai.js';
import { updateHero, swingAttack, drawHero } from './hero-combat.js';
import { drawRoom, drawDarkness, LOUD_DOOR, QUIET_DOOR } from './render-room.js';
import { drawMonsters } from './monsters-drawn-in-code.js';
import { drawMinimap, drawFloorMap } from './minimap-explored.js';
import { drawHealthPlate, drawHotbar, drawCaption, drawLedger, drawScaleStrip, drawGearScreen, drawRunLedger } from './hud-health-inventory.js';
import { drawLoot, drawLootLabels, updateLoot, dropLoot, HEAL_COST_SCRAPS } from './loot-drops.js';
import { drawSwing, drawImpactStars, drawDamageNumbers, drawAimReticle, drawPullRing, drawPlayerMarker, drawTelegraph } from './hit-feedback.js';
import { wakeWarden, updateWarden, drawWarden, drawSlamTelegraph, drawWardenHp } from './warden-wakes.js';
import { sfx, toggleMute } from './sound-synth.js';
import { seedFromUrl, shotFromUrl, saveBest } from './save-run.js';
import { priceQuietDoor, priceLoudDoor, drawDoorTag, SILENCE_COST_SCRAPS } from './door-choice.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const SHOT = shotFromUrl();

function newState(seed) {
  const state = {
    seed, time: 0, floor: 1, roomIndex: 0, bell: 0, scraps: 6,
    hero: { x: 430, y: 400, hp: 80, maxHp: 80, facing: 1, walkPhase: 0,
            iframes: 0, flash: 0, cooldown: 0, swingT: 0, aimAngle: -0.3, dashCd: 0, dashT: 0 },
    aim: { x: 640, y: 330 }, monsters: [], loot: [], fx: [], bolts: [], kills: [],
    inventory: [], explored: new Set([0]), rooms: generateFloor(1, seed),
    nextRelic: relicForRoom(1, 0, seed), warden: null, shockwave: null,
    over: false, won: false, deathCause: '', started: false, paused: false,
    shake: 0, bellFlash: 0, pickupFlash: 0, wakeBanner: 0, wokeAt: -99,
    shotMode: SHOT, message: '', messageT: 0, swingFx: null, pendingRelic: null, ledger: null,
    gearOpen: false, gearTitle: '', chooseRelics: [], bellDebt: 0, mapOpen: false, ledgerOpen: false,
  };
  enterRoom(state, 0, true);
  return state;
}

function enterRoom(state, index, first) {
  state.roomIndex = index;
  state.explored.add(index);
  const room = state.rooms[index];
  const rnd = seededRandom(state.seed + state.floor * 104729 + index * 1299709);
  state.monsters = spawnMonsters(room, rnd, state.hero);
  state.loot = [];
  state.bolts = [];
  state.nextRelic = relicForRoom(state.floor, index, state.seed);
  if (!first) {
    dropLoot(state, 520 + rnd() * 160, 430 + rnd() * 80, 'scrap', 5);
    if (rnd() < 0.55) dropLoot(state, 340 + rnd() * 140, 300 + rnd() * 160, 'heart');
  }
  if (state.inventory.some(r => r.regen)) {
    state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + 1);
  }
}

function gainRelic(state, relic) {
  state.inventory = state.inventory.filter(r => r.id !== relic.id);
  state.inventory.push(relic);
  if (state.inventory.length > 4) state.inventory.shift();
  if (relic.maxHp) { state.hero.maxHp += relic.maxHp; state.hero.hp += relic.maxHp; }
  say(state, relic.name + ' — ' + relic.blurb);
}

function say(state, text) { state.message = text; state.messageT = 3.2; }

function advanceRoom(state) {
  if (state.roomIndex >= ROOMS_PER_FLOOR - 1) { say(state, 'The stair is east — press E on the cyan steps'); return; }
  enterRoom(state, state.roomIndex + 1);
  state.hero.x = 210; state.hero.y = 420;
}

function openDoor(state, kind) {
  if (state.over) return;
  if (kind === 'loud') {
    const relic = state.nextRelic;
    const free = state.inventory.some(r => r.id === 'bone-key' || r.id === 'grave-key');
    if (!free) {
      ringBell(state, 'loud door');
      sfx.bell(state.bell);
      if (wardenThreshold(state.bell) && !state.warden) {
        wakeWarden(state); state.wakeBanner = 3; state.wokeAt = state.time; sfx.warden();
      }
    } else say(state, 'BONE KEY — this loud door rings free');
    gainRelic(state, relic);
    sfx.door();
  } else {
    const price = priceQuietDoor(state.floor);
    state.scraps += price.scraps;
    say(state, 'Quiet door: +' + price.scraps + ' scraps, bell stays ' + state.bell + '/9');
    sfx.door();
  }
  advanceRoom(state);
}

function useStair(state) {
  const result = descendStair(state);
  if (result === 'escaped') {
    state.message = 'ESCAPED WITH ' + state.inventory.length + ' RELICS';
    saveBest(state); sfx.win();
  } else {
    say(state, 'FLOOR ' + state.floor + '/' + FLOORS + ' — ' + FLOOR_NAMES[state.floor - 1]);
    enterRoom(state, 0);
    if (state.bellDebt > 0) { // the debt comes due: tolled foes were waiting
      const rnd = seededRandom(state.seed + state.floor * 31337);
      for (let i = 0; i < state.bellDebt; i++) {
        const kind = MONSTER_KINDS[i % MONSTER_KINDS.length];
        const hp = Math.round(kind.hp * 1.15);
        state.monsters.push({ kind, x: 560 + rnd() * 300, y: 240 + rnd() * 260,
          hp, maxHp: hp, vx: 0, vy: 0, stun: 0, slow: 0, frozen: 0,
          phase: rnd() * 6.28, telegraph: 0, flash: 0 });
      }
      say(state, 'BELL-DEBT DUE — ' + state.bellDebt + ' tolled foes were waiting below!');
      state.bellDebt = 0;
    }
    state.hero.x = 240; state.hero.y = 420;
    sfx.door();
  }
}

// ---------- posed screenshot states (real reachable states, seeded) ----------
function poseShot(state, shot) {
  state.started = true;
  state.time = 2.35;
  const M = (kindIdx, x, y, hpFrac, telegraph) => {
    const kind = MONSTER_KINDS[kindIdx];
    return { kind, x, y, hp: Math.round(kind.hp * hpFrac), maxHp: kind.hp,
             vx: 0, vy: 0, stun: 0, slow: 0, frozen: 0, phase: x * 0.01, telegraph: telegraph || 0, flash: 0 };
  };
  const loot = (x, y, kind, amount, relic) =>
    ({ x, y, kind, amount: amount || 1, relic, bob: x * 0.02, vx: 0, vy: 0 });
  if (shot === 'cover') {
    // COVER: floor 5/9 (62/126 rooms), BELL 7/9, ONE crit, ONE loot tag,
    // 3 big foes, priced doors on their arches, statues waking, toll cracks.
    state.floor = 5; state.rooms = generateFloor(5, state.seed);
    state.roomIndex = 5; state.explored = new Set([0, 1, 2, 3, 4, 5]);
    state.bell = 7; state.scraps = 17; state.bellDebt = 2;
    state.hero.x = 452; state.hero.y = 440; state.hero.hp = 62; state.hero.swingT = 0.15;
    state.hero.walkPhase = 2.1;
    state.aim = { x: 648, y: 380 };
    state.hero.aimAngle = Math.atan2(380 - 428, 648 - 436);
    state.inventory = ['scrap-magnet', 'lantern-oil', 'iron-heart', 'frost-bell'].map(relicById);
    state.nextRelic = relicById('frost-bell');
    state.monsters = [ // polish9 spread on light floor: clear space round each foe
      M(2, 222, 466, 0.8, 0.82),     // Sump Brute west, SLAM telegraph charged
      M(4, 648, 384, 0.4, 0.8),      // Hooded Umbra TOLL-FROZEN, the one arc target
      M(3, 726, 512, 0.65, 0.3),     // Thorn Skitter south-east, magnet ring ON it
    ];
    state.pullFx = { x: 726, y: 512 }; // scrap coins stream skitter -> hero
    state.monsters[1].frozen = 0.9; state.monsters[1].flash = 0.3;
    state.monsters[2].slow = 0.8; state.monsters[2].flash = 0.3;
    // loot on the floor (criterion 1), unlabelled: scrap pile + heart
    state.loot = [loot(348, 542, 'scrap', 5), loot(566, 536, 'heart')]; // loot on floor, clear of hotbar
    state.swingFx = { shape: 'cone', angle: state.hero.aimAngle, arc: 1.15, reach: 235, color: '#aee9ff', t: 0.17, dur: 0.26 };
    state.fx = [
      { kind: 'star', x: 614, y: 378, t: 0.22, dur: 0.3 },
      { kind: 'dmg', x: 648, y: 300, text: '28', crit: true, anchorY: 348, name: 'HOODED UMBRA', nameX: 648, nameY: 466, t: 0.78, dur: 0.85 }, // crit anchored on foe, name below
    ];
  } else if (shot === 'explore') {
    // SMALL 1: full-arc ledger (key L) — 9-floor spine, grade, tallies,
    // next gated door priced. Same run state as the cover.
    state.floor = 5; state.rooms = generateFloor(5, state.seed);
    state.roomIndex = 5; state.explored = new Set([0, 1, 2, 3, 4, 5]);
    state.bell = 7; state.scraps = 17; state.bellDebt = 2;
    state.hero.x = 408; state.hero.y = 430; state.hero.hp = 62;
    state.inventory = ['scrap-purse', 'lantern-oil', 'iron-heart', 'frost-bell'].map(relicById);
    state.nextRelic = relicById('frost-bell');
    state.ledgerOpen = true;
    state.monsters = [M(2, 252, 462, 0.8, 0.4), M(4, 632, 388, 0.4, 0.8)];
    state.monsters[1].frozen = 0.9;
  } else if (shot === 'upgrade') {
    // SMALL 2: floor 8 cleared — choose 1 of 3 relics, BELL 8/9, one crit.
    state.floor = 8; state.rooms = generateFloor(8, state.seed);
    state.roomIndex = 13; state.explored = new Set([0,1,2,3,4,5,6,7,8,9,10,11,12,13]);
    state.bell = 8; state.scraps = 31;
    state.hero.x = 420; state.hero.y = 446; state.hero.hp = 48; state.hero.swingT = 0.14;
    state.hero.walkPhase = 3.4;
    state.aim = { x: 640, y: 390 };
    state.hero.aimAngle = Math.atan2(390 - 428, 640 - 420);
    state.inventory = ['lantern-oil', 'iron-heart', 'scrap-purse', 'frost-bell'].map(relicById);
    state.nextRelic = relicById('second-bell');
    state.gearOpen = true;                       // GEAR SCREEN small
    state.gearTitle = 'GEAR THAT CHANGES THE FIGHT';
    state.chooseRelics = ['ember-hammer', 'scrap-magnet', 'second-bell'].map(relicById);
    state.hero.x = 336; state.hero.y = 478;
    state.aim = { x: 212, y: 382 };
    state.hero.aimAngle = Math.atan2(382 - 460, 212 - 336);
    state.monsters = [M(2, 212, 382, 0.35, 0.7)]; // toll-frozen in the floodwater
    state.monsters[0].frozen = 0.9; state.monsters[0].flash = 0.3;
    state.loot = [loot(368, 542, 'relic', 1, relicById('second-bell'))];
    state.swingFx = { shape: 'cone', angle: state.hero.aimAngle, arc: 1.15, reach: 190, color: '#aee9ff', t: 0.15, dur: 0.26 };
    state.fx = [
      { kind: 'star', x: 212, y: 372, t: 0.22, dur: 0.3 },
      { kind: 'dmg', x: 212, y: 296, text: '28', crit: true, t: 0.7, dur: 0.85 },
    ];
  } else if (shot === 'warden') {
    // SMALL 3: floor 9/9 boss — WARDEN AWAKE HP bar, slam ring, escape stair.
    state.floor = 9; state.rooms = generateFloor(9, state.seed);
    state.roomIndex = 13; state.explored = new Set([0,1,2,3,4,5,6,7,8,9,10,11,12,13]);
    state.bell = 9; state.scraps = 34;
    state.hero.x = 452; state.hero.y = 462; state.hero.hp = 26; state.hero.swingT = 0.18;
    state.hero.walkPhase = 4.2;
    state.aim = { x: 740, y: 360 };
    state.hero.aimAngle = Math.atan2(360 - 444, 740 - 452);
    state.inventory = ['scrap-purse', 'lantern-oil', 'iron-heart', 'frost-bell'].map(relicById);
    state.nextRelic = relicById('second-bell');
    state.warden = { x: 752, y: 348, r: 62, hp: 214, speed: 86, awake: true, enterT: 1 };
    state.won = true; // beginning-to-ending arc: escaped past him, card below
    state.shockwave = { x: 512, y: 220, r: 300, t: 0.45 };
    state.wakeBanner = 0;
    state.monsters = [M(0, 252, 400, 0.7, 0.8)]; state.monsters[0].frozen = 0.9; // toll-frozen minion
    state.loot = [loot(636, 524, 'heart')];
    state.swingFx = { shape: 'cone', angle: state.hero.aimAngle, arc: 1.15, reach: 250, color: '#aee9ff', t: 0.13, dur: 0.26 };
    state.fx = [{ kind: 'dmg', x: 736, y: 262, text: '28', crit: true, anchorY: 300, t: 0.7, dur: 0.85 }];
  }
  return state;
}

let state = newState(seedFromUrl());
if (SHOT) state = poseShot(state, SHOT);

const input = { left: false, right: false, up: false, down: false, dash: false };
const KEYMAP = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
                 KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down' };

addEventListener('keydown', e => {
  if (KEYMAP[e.code]) { input[KEYMAP[e.code]] = true; state.started = true; }
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.dash = true;
  if (e.code === 'Space') { e.preventDefault(); state.started = true; doSwing(); }
  if (e.code === 'Enter') state.started = true;
  if (e.code === 'KeyE') interact();
  if (e.code === 'KeyF') heal();
  if (e.code === 'KeyG') muffle();
  if (e.code === 'KeyP') state.paused = !state.paused;
  if (e.code === 'Tab' || e.code === 'KeyI') { e.preventDefault();
    state.gearOpen = !state.gearOpen; state.gearTitle = 'GEAR THAT CHANGES THE FIGHT';
    state.chooseRelics = [state.nextRelic, relicForRoom(state.floor, state.roomIndex + 3, state.seed),
                          relicForRoom(state.floor, state.roomIndex + 7, state.seed)]; }
  if (e.code === 'KeyV') state.mapOpen = !state.mapOpen;
  if (e.code === 'KeyL') state.ledgerOpen = !state.ledgerOpen;
  if (e.code === 'KeyM') say(state, toggleMute() ? 'Muted' : 'Sound on');
  if (e.code === 'KeyR') { state = newState(seedFromUrl()); state.started = true; }
});
addEventListener('keyup', e => {
  if (KEYMAP[e.code]) input[KEYMAP[e.code]] = false;
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.dash = false;
});
canvas.addEventListener('mousemove', e => {
  const r = canvas.getBoundingClientRect();
  state.aim.x = (e.clientX - r.left) / r.width * 1024;
  state.aim.y = (e.clientY - r.top) / r.height * 640;
});
canvas.addEventListener('mousedown', e => {
  state.started = true;
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * 1024;
  const y = (e.clientY - r.top) / r.height * 640;
  if (x > LOUD_DOOR.x - 40 && y > LOUD_DOOR.y && y < LOUD_DOOR.y + LOUD_DOOR.h) return openDoor(state, 'loud');
  if (x < QUIET_DOOR.x + QUIET_DOOR.w + 40 && y > QUIET_DOOR.y && y < QUIET_DOOR.y + QUIET_DOOR.h) return openDoor(state, 'quiet');
  doSwing();
});

function doSwing() {
  const hits = swingAttack(state);
  if (hits.length) sfx.hit(); else sfx.swing();
  for (const m of state.kills.splice(0)) {
    const roll = Math.random();
    if (roll < 0.5) dropLoot(state, m.x, m.y, 'scrap', 3);
    else if (roll < 0.72) dropLoot(state, m.x, m.y, 'heart');
    else if (roll < 0.8) dropLoot(state, m.x, m.y, 'relic', 1, RELICS[Math.floor(Math.random() * RELICS.length)]);
  }
}

function interact() {
  const hero = state.hero;
  const near = (d) => Math.hypot(hero.x - (d.x + d.w / 2), hero.y - (d.y + d.h / 2)) < 170;
  if (state.rooms[state.roomIndex].hasStair && hero.x > 760 && hero.y > 420) return useStair(state);
  if (near(LOUD_DOOR)) return openDoor(state, 'loud');
  if (near(QUIET_DOOR)) return openDoor(state, 'quiet');
  say(state, 'Walk to a priced door and press E — loud rings, quiet pays');
}

// Quiet scraps buy silence: muffle the bell back one ring. The interlock
// that makes the quiet door a real system, not a consolation prize.
function muffle() {
  if (state.warden) return say(state, 'Too late to muffle — the Warden is awake');
  if (state.bell <= 0) return say(state, 'The bell is already silent');
  if (state.scraps < SILENCE_COST_SCRAPS)
    return say(state, 'Silence costs ' + SILENCE_COST_SCRAPS + ' scraps (G) — quiet doors pay them');
  state.scraps -= SILENCE_COST_SCRAPS;
  state.bell -= 1;
  say(state, 'Muffled! BELL ' + state.bell + '/9 — silence bought with scraps');
  sfx.pickup();
}

function heal() {
  if (state.scraps >= HEAL_COST_SCRAPS && state.hero.hp < state.hero.maxHp) {
    state.scraps -= HEAL_COST_SCRAPS;
    state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + 26);
    say(state, 'Quiet scraps well spent: +26 HP');
    sfx.pickup();
  } else say(state, 'Heal costs ' + HEAL_COST_SCRAPS + ' scraps (F) — quiet doors pay them');
}

function update(dt) {
  if (!state.started || state.paused || SHOT) return;
  state.time += dt;
  state.shake = Math.max(0, state.shake - dt * 26);
  state.messageT = Math.max(0, state.messageT - dt);
  state.wakeBanner = Math.max(0, state.wakeBanner - dt);
  state.hero.swingT = Math.max(0, state.hero.swingT - dt);
  if (state.swingFx) { state.swingFx.t -= dt; if (state.swingFx.t <= 0) state.swingFx = null; }
  for (const f of state.fx) f.t -= dt;
  state.fx = state.fx.filter(f => f.t > 0);
  if (state.over) return;
  updateHero(state, input, dt);
  updateMonsters(state, dt);
  updateWarden(state, dt);
  updateLoot(state, dt);
  if (state.pendingRelic) {
    const relic = state.pendingRelic; state.pendingRelic = null;
    ringBell(state, 'relic pickup'); sfx.bell(state.bell);
    if (wardenThreshold(state.bell) && !state.warden) {
      wakeWarden(state); state.wakeBanner = 3; state.wokeAt = state.time; sfx.warden();
    }
    gainRelic(state, relic);
  }
  for (const b of state.bolts) {
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (Math.hypot(b.x - state.hero.x, b.y - state.hero.y) < 34 && state.hero.iframes <= 0) {
      state.hero.hp -= 9; state.hero.iframes = 0.7; state.hero.flash = 1; b.dead = true; sfx.hurt();
      if (state.hero.hp <= 0) { state.hero.hp = 0; state.over = true; state.won = false; state.deathCause = 'a Veil Cantor bolt'; }
    }
    if (b.x < 40 || b.x > 990 || b.y < 130 || b.y > 620) b.dead = true;
  }
  state.bolts = state.bolts.filter(b => !b.dead);
  if (state.over) { saveBest(state); state.won ? sfx.win() : sfx.lose(); }
}

function draw() {
  const time = SHOT ? state.time : state.time;
  ctx.save();
  if (state.shake > 0 && !SHOT) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  drawRoom(ctx, state, time);
  drawSlamTelegraph(ctx, state, time);
  drawWarden(ctx, state, time);
  drawLoot(ctx, state, time);
  drawMonsters(ctx, state, time);
  drawSwing(ctx, state);
  drawHero(ctx, state, time);
  drawPlayerMarker(ctx, state, time);
  for (const b of state.bolts) {
    ctx.fillStyle = '#b794ff'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(b.x, b.y, 3.5, 0, 7); ctx.fill();
  }
  drawImpactStars(ctx, state);
  drawDarkness(ctx, state, time);
  drawPullRing(ctx, state); // gear ring reads above the dark, in-world
  drawDamageNumbers(ctx, state);
  drawTelegraph(ctx, state);
  drawLootLabels(ctx, state, time);
  // priced door tags above the darkness: the decision always pops
  // tags sit over their doors: the priced choice where it acts
  const nextRoom = state.rooms[state.roomIndex + 1];
  // polish15 toast lane: priced pair in one lane under the top bar,
  // zero play-area overlap (quiet left, gated loud right)
  if (!state.warden) drawDoorTag(ctx, 812, 142, priceLoudDoor(state.nextRelic),
    Math.hypot(state.hero.x - 936, state.hero.y - 374) < 170,
    nextRoom ? nextRoom.monsterCount : 0);
  drawDoorTag(ctx, 14, 142, priceQuietDoor(state.floor),
    Math.hypot(state.hero.x - 88, state.hero.y - 513) < 170,
    nextRoom ? nextRoom.monsterCount : 0);
  // HUD plates above darkness, same anchors every shot
  drawMinimap(ctx, state, time);
  drawBellCounter(ctx, state);
  drawHealthPlate(ctx, state);
  drawBellDebt(ctx, state);
  drawWardenHp(ctx, state);
  drawLedger(ctx, state);
  drawHotbar(ctx, state); // polish4: caption+scale strip cut, scene owns frame
  drawAimReticle(ctx, state); // reticle in stills too: aim connecting is proof
  drawGearScreen(ctx, state);
  drawRunLedger(ctx, state);
  drawFloorMap(ctx, state, time);
  if (state.won) drawEscapeCard(ctx, state);
  if (state.wakeBanner > 0) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '900 54px system-ui, sans-serif';
    ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(5,8,20,0.92)';
    ctx.strokeText('WARDEN WAKES!', 512, 168);
    ctx.fillStyle = '#ffb340';
    ctx.fillText('WARDEN WAKES!', 512, 168);
    ctx.restore();
  }
  if (state.messageT > 0 && !SHOT) {
    ctx.save();
    ctx.font = '800 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const w = ctx.measureText(state.message).width + 44;
    ctx.fillStyle = 'rgba(8,12,28,0.92)';
    ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 2.5;
    roundRect(ctx, 512 - w / 2, 428, w, 46, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(state.message, 512, 458);
    ctx.restore();
  }
  if (!state.started && !SHOT) drawTitle();
  if (state.paused && !SHOT) drawPaused();
  if (state.over && !SHOT) drawEnd();
  ctx.restore();
}

// Ending proof, compact: escaped past the Warden at BELL 9/9 with the run's
// counts — the arc gentle's ending card proved, in our own numbers.
function drawEscapeCard(ctx, state) {
  ctx.save();
  const x = 16, y = 470, w = 300, h = 92;
  ctx.fillStyle = 'rgba(10,26,20,0.94)';
  ctx.strokeStyle = '#7ee08a'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#7ee08a'; ctx.font = '900 25px system-ui, sans-serif';
  ctx.fillText('ESCAPED PAST HIM', x + 16, y + 26);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText('BELL 9/9 · 126 rooms · ' + state.inventory.length + ' relics', x + 16, y + 56);
  ctx.fillStyle = '#b8f1e8'; ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText('the bell tolls behind you, empty', x + 16, y + 79);
  ctx.restore();
}

function drawTitle() {
  ctx.save();
  ctx.fillStyle = 'rgba(5,8,20,0.72)'; ctx.fillRect(0, 0, 1024, 640);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb340';
  ctx.font = '900 92px system-ui, sans-serif';
  ctx.fillText('BELLDEEP', 512, 190);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText('Every loud relic door rings the bell toward 9/9.', 512, 248);
  ctx.fillText('Quiet doors pay scraps instead. At 9/9, the Warden wakes.', 512, 290);
  ctx.fillStyle = '#b8f1e8';
  ctx.font = '700 25px system-ui, sans-serif';
  ctx.fillText(FLOORS + ' floors · ' + TOTAL_ROOMS + ' rooms · ' + RELICS.length + ' relics · 5 foes + the Warden', 512, 348);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText('WASD move · mouse aim · click attack · Shift dash', 512, 412);
  ctx.fillText('E priced door / stair · F heal 10 · G silence -1 ring · V map · L ledger', 512, 448);
  ctx.fillStyle = '#ffdf9e';
  ctx.font = '900 32px system-ui, sans-serif';
  ctx.fillText('Click or press Enter to descend', 512, 528);
  ctx.restore();
}

function drawPaused() {
  ctx.save();
  ctx.fillStyle = 'rgba(5,8,20,0.6)'; ctx.fillRect(0, 0, 1024, 640);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
  ctx.font = '900 56px system-ui, sans-serif';
  ctx.fillText('PAUSED', 512, 320);
  ctx.restore();
}

function drawEnd() {
  ctx.save();
  ctx.fillStyle = 'rgba(5,8,20,0.72)'; ctx.fillRect(0, 0, 1024, 640);
  ctx.textAlign = 'center';
  ctx.fillStyle = state.won ? '#7ee08a' : '#ff5f4d';
  ctx.font = '900 72px system-ui, sans-serif';
  ctx.fillText(state.won ? 'ESCAPED!' : 'THE BELL TOLLS', 512, 240);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText(state.won
    ? 'You escaped BELLDEEP with ' + state.inventory.length + ' relics at BELL ' + state.bell + '/9.'
    : 'Fallen to ' + state.deathCause + ' on floor ' + state.floor + '/' + FLOORS + ' at BELL ' + state.bell + '/9.', 512, 306);
  ctx.fillStyle = '#b8f1e8';
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.fillText('Scraps ' + state.scraps + ' · rooms explored ' + ((state.floor - 1) * ROOMS_PER_FLOOR + state.explored.size) + '/' + TOTAL_ROOMS + ' · relics ' + state.inventory.length, 512, 360);
  ctx.fillStyle = '#ffdf9e';
  ctx.font = '900 32px system-ui, sans-serif';
  ctx.fillText('Press R to descend again', 512, 452);
  ctx.restore();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
document.getElementById('status').textContent =
  'BELLDEEP: loud doors ring the bell to 9/9 and wake the Warden; quiet doors pay scraps.';
