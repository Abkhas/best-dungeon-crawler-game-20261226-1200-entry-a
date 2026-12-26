// main.js — BELLDEEP boot + loop. Complete dungeon crawler: explore
// 3 floors x 12 rooms, choose priced doors (loud relic +1 ring toward
// BELL 9/9 and the Warden, or quiet scraps), fight 5 monster kinds with
// gear that rewrites your swing, loot, descend, escape or fall.
// WASD/arrows move, mouse aim, click/space attack, Shift dash, E door,
// F heal for 10 scraps, G silence (-1 ring for 12 scraps), P pause, M mute, R restart.
import { drawBellCounter, ringBell, wardenThreshold, roundRect } from './bell-counter.js';
import { generateFloor, descendStair, seededRandom, TOTAL_ROOMS } from './floor-rooms.js';
import { RELICS, relicById, relicForRoom } from './relic-table.js';
import { spawnMonsters, updateMonsters, MONSTER_KINDS } from './monster-ai.js';
import { updateHero, swingAttack, drawHero } from './hero-combat.js';
import { drawRoom, drawDarkness, LOUD_DOOR, QUIET_DOOR } from './render-room.js';
import { drawMonsters } from './monsters-drawn-in-code.js';
import { drawMinimap } from './minimap-explored.js';
import { drawHealthPlate, drawHotbar, drawCaption, drawLedger, drawScaleStrip } from './hud-health-inventory.js';
import { drawLoot, drawLootLabels, updateLoot, dropLoot, HEAL_COST_SCRAPS } from './loot-drops.js';
import { drawSwing, drawImpactStars, drawDamageNumbers, drawAimReticle } from './hit-feedback.js';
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
  if (state.roomIndex >= 11) { say(state, 'The stair is east — press E on the cyan steps'); return; }
  enterRoom(state, state.roomIndex + 1);
  state.hero.x = 210; state.hero.y = 420;
}

function openDoor(state, kind) {
  if (state.over) return;
  if (kind === 'loud') {
    const relic = state.nextRelic;
    const free = state.inventory.some(r => r.id === 'bone-key');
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
    say(state, 'FLOOR ' + state.floor + '/3 — darker, denser, louder temptation');
    enterRoom(state, 0);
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
             vx: 0, vy: 0, stun: 0, slow: 0, phase: x * 0.01, telegraph: telegraph || 0, flash: 0 };
  };
  const loot = (x, y, kind, amount, relic) =>
    ({ x, y, kind, amount: amount || 1, relic, bob: x * 0.02, vx: 0, vy: 0 });
  if (shot === 'cover') {
    // COVER: floor 2 mid-fight, BELL 7/9 (2 rings to wake), loot + priced
    // doors in-world, Warden looming with slam telegraph on the hero.
    state.floor = 2; state.rooms = generateFloor(2, state.seed);
    state.roomIndex = 5; state.explored = new Set([0, 1, 2, 3, 4, 5]);
    state.bell = 7; state.scraps = 17;
    state.hero.x = 392; state.hero.y = 408; state.hero.hp = 62; state.hero.swingT = 0.15;
    state.hero.walkPhase = 2.1;
    state.aim = { x: 640, y: 320 };
    state.hero.aimAngle = Math.atan2(320 - 374, 640 - 408);
    state.inventory = ['scrap-purse', 'lantern-oil', 'iron-heart', 'frost-bell'].map(relicById);
    state.nextRelic = relicById('frost-bell');
    state.monsters = [
      M(0, 588, 316, 0.4, 0.8),      // swarm frozen in the cone, recoiling
      M(3, 618, 448, 0.65, 0.9),     // lunger knocked back, intent >>
      M(2, 196, 308, 0.8, 0.4),      // brute west, wide silhouette
      M(1, 300, 262, 1, 0.85),       // caster charging, star
      M(4, 252, 502, 0.9, 0.2),      // stalker flanking close
    ];
    state.monsters[0].slow = 1.2; state.monsters[0].flash = 0.3;
    state.monsters[1].slow = 0.8; state.monsters[1].flash = 0.3;
    // loot IN the room: scrap pile + relic pedestal, priced where it lies
    state.loot = [loot(492, 528, 'scrap', 5),
                  loot(788, 500, 'relic', 1, relicById('frost-bell'))];
    state.swingFx = { shape: 'cone', angle: state.hero.aimAngle, arc: 1.15, reach: 235, color: '#aee9ff', t: 0.17, dur: 0.26 };
    state.fx = [
      { kind: 'star', x: 588, y: 300, t: 0.22, dur: 0.3 },
      { kind: 'star', x: 618, y: 430, t: 0.18, dur: 0.3 },
      { kind: 'dmg', x: 640, y: 252, text: '18', crit: false, t: 0.78, dur: 0.85 },
      { kind: 'dmg', x: 646, y: 424, text: '28', crit: true, t: 0.78, dur: 0.85 },
    ];
  } else if (shot === 'door') {
    // SMALL 1 proof: floor 1 quiet room, first relic choice, BELL 2/9.
    state.floor = 1; state.rooms = generateFloor(1, state.seed);
    state.roomIndex = 2; state.explored = new Set([0, 1, 2]);
    state.bell = 2; state.scraps = 9;
    state.hero.x = 452; state.hero.y = 404; state.hero.hp = 74; state.hero.swingT = 0.16;
    state.hero.walkPhase = 1.2;
    state.aim = { x: 610, y: 356 };
    state.hero.aimAngle = Math.atan2(356 - 386, 610 - 452);
    state.inventory = ['scrap-purse', 'quiet-shoes'].map(relicById);
    state.nextRelic = relicById('ember-hammer');
    state.monsters = [M(0, 600, 338, 0.55, 0.7), M(1, 310, 288, 1, 0.6)];
    state.monsters[0].flash = 0.9;
    state.loot = [loot(660, 464, 'relic', 1, relicById('ember-hammer')),
                  loot(336, 486, 'scrap', 4), loot(552, 478, 'heart')];
    state.swingFx = { shape: 'arc', angle: state.hero.aimAngle, arc: 2.5, reach: 185, color: '#ff9a3c', t: 0.16, dur: 0.26 };
    state.fx = [
      { kind: 'star', x: 600, y: 328, t: 0.22, dur: 0.3 },
      { kind: 'dmg', x: 600, y: 282, text: '24', crit: false, t: 0.7, dur: 0.85 },
    ];
  } else if (shot === 'frost') {
    // SMALL 2 proof: floor 3, swing-rewrite firing (FROST BELL freeze cone
    // on a brute), HP low, BELL 8/9 — one ring from waking.
    state.floor = 3; state.rooms = generateFloor(3, state.seed);
    state.roomIndex = 7; state.explored = new Set([0, 1, 2, 3, 4, 5, 6, 7]);
    state.bell = 8; state.scraps = 21;
    state.hero.x = 386; state.hero.y = 378; state.hero.hp = 31; state.hero.swingT = 0.14;
    state.hero.walkPhase = 3.4;
    state.aim = { x: 612, y: 330 };
    state.hero.aimAngle = Math.atan2(330 - 360, 612 - 386);
    state.inventory = ['lantern-oil', 'iron-heart', 'scrap-purse', 'frost-bell'].map(relicById);
    state.nextRelic = relicById('second-bell');
    state.monsters = [M(2, 612, 352, 0.45, 0.7), M(0, 536, 462, 0.4, 0.8),
                      M(1, 280, 288, 0.85, 0.9), M(4, 722, 486, 0.9, 0.3)];
    state.monsters[0].slow = 1.4; state.monsters[0].flash = 0.3;
    state.monsters[1].slow = 1.0;
    state.loot = [loot(462, 492, 'scrap', 5), loot(196, 486, 'heart')];
    state.swingFx = { shape: 'cone', angle: state.hero.aimAngle, arc: 1.15, reach: 250, color: '#aee9ff', t: 0.15, dur: 0.26 };
    state.fx = [
      { kind: 'star', x: 612, y: 340, t: 0.22, dur: 0.3 },
      { kind: 'dmg', x: 612, y: 272, text: '18', crit: false, t: 0.7, dur: 0.85 },
      { kind: 'dmg', x: 536, y: 408, text: '28', crit: true, t: 0.6, dur: 0.85 },
    ];
  } else if (shot === 'warden') {
    // SMALL 3 proof: WARDEN WAKES boss fight — awake Warden with HP bar,
    // slam telegraph on the hero, floor-cleared ledger, escape stair lit.
    state.floor = 3; state.rooms = generateFloor(3, state.seed);
    state.roomIndex = 11; state.explored = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    state.bell = 9; state.scraps = 31;
    state.hero.x = 470; state.hero.y = 446; state.hero.hp = 18; state.hero.swingT = 0.18;
    state.hero.walkPhase = 4.2;
    state.aim = { x: 740, y: 330 };
    state.hero.aimAngle = Math.atan2(330 - 428, 740 - 470);
    state.inventory = ['scrap-purse', 'lantern-oil', 'iron-heart', 'frost-bell'].map(relicById);
    state.nextRelic = relicById('second-bell');
    state.warden = { x: 752, y: 332, r: 62, hp: 214, speed: 86, awake: true, enterT: 1 };
    state.shockwave = { x: 596, y: 205, r: 330, t: 0.5 };
    state.wakeBanner = 0; // plate already reads WARDEN AWAKE!
    state.ledger = 'FLOOR CLEARED · +17 SCRAPS';
    state.monsters = [M(0, 336, 332, 0.7, 0.8), M(1, 306, 456, 0.9, 0.7)];
    state.loot = [loot(636, 496, 'heart'), loot(932, 500, 'scrap', 5)];
    state.swingFx = { shape: 'cone', angle: state.hero.aimAngle, arc: 1.15, reach: 250, color: '#aee9ff', t: 0.13, dur: 0.26 };
    state.fx = [{ kind: 'dmg', x: 736, y: 262, text: '18', crit: false, t: 0.7, dur: 0.85 }];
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
  for (const b of state.bolts) {
    ctx.fillStyle = '#b794ff'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(b.x, b.y, 3.5, 0, 7); ctx.fill();
  }
  drawImpactStars(ctx, state);
  drawDarkness(ctx, state, time);
  drawDamageNumbers(ctx, state);
  drawLootLabels(ctx, state, time);
  // priced door tags above the darkness: the decision always pops
  // tags sit over their doors: the priced choice where it acts
  drawDoorTag(ctx, 748, 196, priceLoudDoor(state.nextRelic),
    Math.hypot(state.hero.x - 936, state.hero.y - 374) < 170);
  drawDoorTag(ctx, 16, 372, priceQuietDoor(state.floor),
    Math.hypot(state.hero.x - 88, state.hero.y - 513) < 170);
  // HUD plates above darkness, same anchors every shot
  drawMinimap(ctx, state, time);
  drawBellCounter(ctx, state);
  drawHealthPlate(ctx, state);
  drawWardenHp(ctx, state);
  drawLedger(ctx, state);
  drawHotbar(ctx, state); // polish4: caption+scale strip cut, scene owns frame
  drawAimReticle(ctx, state);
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
  ctx.fillText('3 floors · ' + TOTAL_ROOMS + ' rooms · 18 relics · 5 foes + the Warden', 512, 348);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText('WASD move · mouse aim · click attack · Shift dash', 512, 412);
  ctx.fillText('E priced door / stair · F heal 10 · G silence -1 ring for 12 scraps', 512, 448);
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
    : 'Fallen to ' + state.deathCause + ' on floor ' + state.floor + '/3 at BELL ' + state.bell + '/9.', 512, 306);
  ctx.fillStyle = '#b8f1e8';
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.fillText('Scraps ' + state.scraps + ' · rooms explored ' + state.explored.size + '/12 · relics ' + state.inventory.length, 512, 360);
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
