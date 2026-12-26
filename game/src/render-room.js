// render-room.js — the living room: ink-blue stone tiles >=64px with
// cracks/rubble, raised north/east walls, loud east door with the relic
// visible beyond, quiet south-west door, north-east Warden arch, giant
// hanging bell prop carrying the same 9 pips as the counter (cracked at
// 7/9), torch pools + literal shadow falloff outside the lantern light.
import { seededRandom } from './floor-rooms.js';
import { drawDoorTag, priceLoudDoor, priceQuietDoor, drawBellIcon } from './door-choice.js';
import { roundRect } from './bell-counter.js';

export const LOUD_DOOR = { x: 884, y: 286, w: 104, h: 176 };
export const QUIET_DOOR = { x: 36, y: 438, w: 104, h: 150 };
export const ARCH = { x: 664, y: 112, w: 176, h: 212 };

export function drawRoom(ctx, state, time) {
  const room = state.rooms[state.roomIndex];
  const rnd = seededRandom(room.rubbleSeed);
  // floor tiles
  ctx.fillStyle = '#14213d'; ctx.fillRect(0, 0, 1024, 640);
  const tile = 92;
  for (let ty = 0; ty < 9; ty++) for (let tx = 0; tx < 14; tx++) {
    const x = tx * tile - 10, y = ty * tile - 6;
    const v = rnd();
    ctx.fillStyle = v > 0.72 ? '#31497a' : v > 0.4 ? room.tint : '#1f3052';
    ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
    ctx.strokeStyle = 'rgba(5,8,20,0.75)'; ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, y + 2, tile - 4, tile - 4);
    if (v > 0.82) {                            // crack
      ctx.strokeStyle = 'rgba(5,8,20,0.8)'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + 14, y + 20); ctx.lineTo(x + 34, y + 38); ctx.lineTo(x + 30, y + 58);
      ctx.stroke();
    }
    if (v < 0.16) {                            // rubble pebbles
      ctx.fillStyle = 'rgba(184,241,232,0.16)';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(x + 14 + rnd() * 46, y + 14 + rnd() * 46, 3 + rnd() * 4, 0, 7);
        ctx.fill();
      }
    }
  }
  // carpet runner toward loud door (warm thread through the blue)
  ctx.fillStyle = 'rgba(122,44,54,0.55)';
  ctx.fillRect(430, 352, 520, 74);
  ctx.strokeStyle = 'rgba(255,179,64,0.5)'; ctx.lineWidth = 3;
  ctx.strokeRect(430, 352, 520, 74);
  ctx.fillStyle = 'rgba(255,223,158,0.5)';
  for (let x = 452; x < 930; x += 44) { ctx.beginPath(); ctx.arc(x, 389, 5, 0, 7); ctx.fill(); }

  // depth falloff: far floor sinks dark, near floor catches warm light
  const depth = ctx.createLinearGradient(0, 120, 0, 640);
  depth.addColorStop(0, 'rgba(3,5,14,0.32)');
  depth.addColorStop(0.45, 'rgba(3,5,14,0)');
  depth.addColorStop(1, 'rgba(255,150,60,0.10)');
  ctx.fillStyle = depth; ctx.fillRect(0, 120, 1024, 520);
  // bell light: cone + pooling glow under the hanging bell
  const cone = ctx.createLinearGradient(0, 190, 0, 470);
  cone.addColorStop(0, 'rgba(255,190,90,0.20)');
  cone.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(548, 196); ctx.lineTo(644, 196); ctx.lineTo(740, 470); ctx.lineTo(452, 470);
  ctx.closePath(); ctx.fill();
  const pool = ctx.createRadialGradient(596, 430, 10, 596, 430, 230);
  pool.addColorStop(0, 'rgba(255,190,90,0.26)');
  pool.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = pool;
  ctx.beginPath(); ctx.ellipse(596, 430, 230, 90, 0, 0, 7); ctx.fill();

  drawWalls(ctx, state, time);
  drawArch(ctx, state);
  drawBellProp(ctx, state, time);
  drawDoors(ctx, state, time);
  if (room.hasStair || state.shotMode === 'warden') drawStair(ctx, state, time);
  drawTorches(ctx, time);
  drawForeground(ctx);
}

// Foreground layer: near-black pillars + arch shadow at the frame edges,
// so the room reads as a space you look INTO, not a flat board.
function drawForeground(ctx) {
  ctx.save();
  for (const px of [0, 994]) {
    const g = ctx.createLinearGradient(px, 0, px + 30, 0);
    g.addColorStop(0, 'rgba(2,4,12,0.92)');
    g.addColorStop(1, 'rgba(2,4,12,0.55)');
    ctx.fillStyle = g;
    ctx.fillRect(px, 360, 30, 280);
    ctx.fillRect(px - 4, 348, 38, 26);          // capital
    ctx.strokeStyle = 'rgba(255,179,64,0.4)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px === 0 ? 30 : 994, 374); ctx.lineTo(px === 0 ? 30 : 994, 640);
    ctx.stroke();
  }
  // top arch shadow
  const arch = ctx.createRadialGradient(512, -260, 300, 512, -260, 780);
  arch.addColorStop(0, 'rgba(2,4,12,0)');
  arch.addColorStop(0.82, 'rgba(2,4,12,0)');
  arch.addColorStop(1, 'rgba(2,4,12,0.55)');
  ctx.fillStyle = arch; ctx.fillRect(0, 0, 1024, 640);
  ctx.restore();
}

function drawWalls(ctx, state, time) {
  // north wall band with stone blocks + banners
  const grad = ctx.createLinearGradient(0, 0, 0, 150);
  grad.addColorStop(0, '#36497a'); grad.addColorStop(1, '#1d2c4c');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1024, 104);
  ctx.strokeStyle = 'rgba(5,8,20,0.8)'; ctx.lineWidth = 3;
  for (let x = 0; x < 1024; x += 92) { ctx.strokeRect(x + 3, 6, 86, 44); ctx.strokeRect(x + 46, 54, 86, 44); }
  ctx.fillStyle = '#0a1122'; ctx.fillRect(0, 100, 1024, 10);
  ctx.fillStyle = 'rgba(255,179,64,0.35)'; ctx.fillRect(0, 98, 1024, 3);
  // side wall hints
  ctx.fillStyle = 'rgba(22,35,63,0.9)';
  ctx.fillRect(0, 104, 36, 536); ctx.fillRect(988, 104, 36, 536);
  ctx.strokeStyle = 'rgba(5,8,20,0.8)';
  for (let y = 112; y < 640; y += 76) { ctx.strokeRect(4, y, 28, 68); ctx.strokeRect(992, y, 28, 68); }
  // bell banners
  for (const bx of []) { // banners removed: plates own the top row
    ctx.fillStyle = '#5c2436';
    ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx, 0); ctx.lineTo(bx + 64, 0); ctx.lineTo(bx + 64, 96);
    ctx.lineTo(bx + 32, 78); ctx.lineTo(bx, 96);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    drawBellIcon(ctx, bx + 32, 42, 1.25, '#ffb340');
  }
}

function drawArch(ctx, state) {
  const { x, y, w, h } = ARCH;
  ctx.save();
  // shaft glow spilling from the deep arch + receding arch outlines
  const shaft = ctx.createRadialGradient(x + w / 2, y + 90, 8, x + w / 2, y + 90, 210);
  shaft.addColorStop(0, 'rgba(227,79,208,0.30)');
  shaft.addColorStop(0.55, 'rgba(122,44,140,0.16)');
  shaft.addColorStop(1, 'rgba(122,44,140,0)');
  ctx.fillStyle = shaft;
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 110, 190, 170, 0, 0, 7); ctx.fill();
  for (let i = 3; i >= 1; i--) {
    const inset = i * 15;
    ctx.strokeStyle = 'rgba(65,89,140,' + (0.25 + i * 0.14) + ')';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x - inset, y + h); ctx.lineTo(x - inset, y + 70);
    ctx.quadraticCurveTo(x + w / 2, y - 46 - inset * 1.4, x + w + inset, y + 70);
    ctx.lineTo(x + w + inset, y + h); ctx.stroke();
  }
  // dark opening
  ctx.fillStyle = '#05080f';
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 70);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  // stone frame
  ctx.strokeStyle = '#41598c'; ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(x - 4, y + h); ctx.lineTo(x - 4, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 56, x + w + 4, y + 70);
  ctx.lineTo(x + w + 4, y + h); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,179,64,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + h); ctx.lineTo(x + 10, y + 72);
  ctx.quadraticCurveTo(x + w / 2, y - 30, x + w - 10, y + 72);
  ctx.lineTo(x + w - 10, y + h); ctx.stroke();
  // the Warden looms in the deep even asleep: huge shoulders, amber eyes
  if (!state.warden) {
    ctx.fillStyle = '#0d0a1e';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h + 26, 74, 92, 0, Math.PI, 0);
    ctx.fill();
    ctx.beginPath(); ctx.arc(x + w / 2, y + 92, 40, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(227,79,208,0.5)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(x + w / 2, y + 92, 40, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    const eyeGlow = 0.65 + state.bell * 0.04;
    ctx.fillStyle = 'rgba(255,179,64,' + eyeGlow + ')';
    ctx.beginPath();
    ctx.arc(x + w / 2 - 15, y + 88, 5.6, 0, 7);
    ctx.arc(x + w / 2 + 15, y + 88, 5.6, 0, 7);
    ctx.fill();
  }
  // bars until waking
  if (!state.warden) {
    ctx.strokeStyle = 'rgba(120,140,180,0.75)'; ctx.lineWidth = 6;
    for (let i = 1; i < 5; i++) {
      const bx = x + i * w / 5;
      ctx.beginPath(); ctx.moveTo(bx, y + 26); ctx.lineTo(bx, y + h); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(x, y + 96); ctx.lineTo(x + w, y + 96); ctx.stroke();
  }
  ctx.restore();
}

function drawBellProp(ctx, state, time) {
  // giant hanging bell, centre-north, same 9 pips, cracked from 7/9
  const cx = 596, top = 152, sway = Math.sin(time * 1.3) * (2 + state.bell);
  ctx.save();
  ctx.strokeStyle = '#8a97b8'; ctx.lineWidth = 5;
  ctx.setLineDash([9, 7]);
  ctx.beginPath(); ctx.moveTo(cx, 100); ctx.lineTo(cx + sway, top); ctx.stroke();
  ctx.setLineDash([]);
  ctx.translate(cx + sway, top);
  ctx.rotate(Math.sin(time * 1.3) * 0.02 * (1 + state.bell * 0.4));
  const grad = ctx.createLinearGradient(-58, 0, 58, 0);
  grad.addColorStop(0, '#8a5a14'); grad.addColorStop(0.45, '#ffb340');
  grad.addColorStop(0.62, '#ffdf9e'); grad.addColorStop(1, '#8a5a14');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.quadraticCurveTo(50, 2, 54, 52);
  ctx.lineTo(68, 84); ctx.lineTo(-68, 84); ctx.lineTo(-54, 52);
  ctx.quadraticCurveTo(-50, 2, 0, -6);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a2403';
  ctx.beginPath(); ctx.arc(0, 96, 13, 0, 7); ctx.fill();
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3; ctx.stroke();
  // pip row engraved on the bell: 9, lit = rung (matches counter exactly)
  for (let i = 0; i < 9; i++) {
    const px = -48 + i * 12;
    ctx.beginPath(); ctx.arc(px, 66, 5.6, 0, 7);
    if (i < state.bell) { ctx.fillStyle = '#fff3cf'; ctx.fill(); }
    else { ctx.strokeStyle = 'rgba(58,36,3,0.8)'; ctx.lineWidth = 2; ctx.stroke(); }
  }
  if (state.bell >= 7) {                       // crack, glowing at 9/9
    ctx.strokeStyle = state.bell >= 9 ? '#fff3cf' : '#3a2403';
    ctx.lineWidth = state.bell >= 9 ? 5 : 4;
    ctx.beginPath();
    ctx.moveTo(18, 6); ctx.lineTo(8, 30); ctx.lineTo(22, 48); ctx.lineTo(12, 78);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(8, 30); ctx.lineTo(-12, 42); ctx.stroke();
  }
  ctx.restore();
}

function drawDoors(ctx, state, time) {
  // LOUD east door: amber frame, next room tint + relic silhouette beyond
  const d = LOUD_DOOR;
  ctx.save();
  ctx.fillStyle = '#3a2403'; ctx.fillRect(d.x - 10, d.y - 14, d.w + 20, d.h + 14);
  const beyond = ctx.createLinearGradient(d.x, d.y, d.x + d.w, d.y);
  beyond.addColorStop(0, '#4a2c5c'); beyond.addColorStop(1, '#1c1030');
  ctx.fillStyle = beyond; ctx.fillRect(d.x, d.y, d.w, d.h);
  // relic pedestal silhouette beyond the doorway
  ctx.fillStyle = '#120a24';
  ctx.fillRect(d.x + 22, d.y + 96, 36, 54);
  ctx.fillStyle = '#e34fd0';
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(d.x + 40, d.y + 38); ctx.lineTo(d.x + 60, d.y + 66);
  ctx.lineTo(d.x + 50, d.y + 96); ctx.lineTo(d.x + 30, d.y + 96); ctx.lineTo(d.x + 20, d.y + 66);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  drawBellIcon(ctx, d.x + 40, d.y + 68, 0.8, '#fff0fb');
  ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 6;
  ctx.strokeRect(d.x - 4, d.y - 8, d.w + 8, d.h + 8);
  // sound rings off the loud door
  ctx.strokeStyle = 'rgba(255,179,64,' + (0.5 + Math.sin(time * 5) * 0.25) + ')';
  ctx.lineWidth = 4;
  for (const r of [26, 46]) {
    ctx.beginPath(); ctx.arc(d.x - 6, d.y + 60, r, Math.PI * 0.65, Math.PI * 1.35); ctx.stroke();
  }
  ctx.restore();

  // QUIET south-west door: teal, scraps visible in a nook
  const q = QUIET_DOOR;
  ctx.save();
  ctx.fillStyle = '#0e2e2a'; ctx.fillRect(q.x - 8, q.y - 12, q.w + 16, q.h + 12);
  ctx.fillStyle = '#123b36'; ctx.fillRect(q.x, q.y, q.w, q.h);
  ctx.strokeStyle = '#8fd8c8'; ctx.lineWidth = 5;
  ctx.strokeRect(q.x - 3, q.y - 6, q.w + 6, q.h + 6);
  ctx.fillStyle = '#ffd94d';
  for (const [gx, gy, gr] of [[24, 96, 13], [48, 104, 10], [36, 82, 8]]) {
    ctx.beginPath(); ctx.arc(q.x + gx, q.y + gy, gr, 0, 7); ctx.fill();
    ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
}

function nearHero(state, door) {
  return Math.hypot(state.hero.x - (door.x + door.w / 2), state.hero.y - (door.y + door.h / 2)) < 150;
}

function drawStair(ctx, state, time) {
  // bone-cyan stair-down, beacon so the descend goal reads in a still
  const x = 838, y = 470;
  ctx.save();
  const pulse = 0.55 + Math.sin(time * 4) * 0.2;
  ctx.fillStyle = 'rgba(184,241,232,' + pulse * 0.35 + ')';
  ctx.beginPath(); ctx.ellipse(x + 46, y + 62, 78, 26, 0, 0, 7); ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#9fd8ce' : '#b8f1e8';
    ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
    ctx.fillRect(x + i * 9, y + i * 15, 92 - i * 9, 15);
    ctx.strokeRect(x + i * 9, y + i * 15, 92 - i * 9, 15);
  }
  ctx.strokeStyle = 'rgba(184,241,232,0.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 46, y - 44); ctx.lineTo(x + 46, y - 12);
  ctx.moveTo(x + 28, y - 30); ctx.lineTo(x + 46, y - 10); ctx.lineTo(x + 64, y - 30);
  ctx.stroke();
  ctx.restore();
}

function drawTorches(ctx, time) {
  for (const [x, y] of [[236, 168], [884, 168], [120, 330]]) {
    ctx.save();
    ctx.fillStyle = '#3a2403'; ctx.fillRect(x - 5, y, 10, 34);
    const flick = Math.sin(time * 11 + x) * 3;
    const grad = ctx.createRadialGradient(x, y - 12, 2, x, y - 12, 44);
    grad.addColorStop(0, 'rgba(255,243,207,0.95)');
    grad.addColorStop(0.4, 'rgba(255,154,60,0.75)');
    grad.addColorStop(1, 'rgba(255,122,40,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.ellipse(x, y - 14 + flick * 0.4, 20, 30 + flick, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
}

// Lantern pool + shadow falloff: darkness everywhere except hero light,
// torch glows and the loud door. Literal torchlight-and-shadow mood.
export function drawDarkness(ctx, state, time) {
  const room = state.rooms[state.roomIndex];
  const lightR = room.torchRadius + state.inventory.reduce((s, r) => s + (r.light || 0), 0);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 1024, 640);
  ctx.arc(state.hero.x, state.hero.y - 10, lightR, 0, 7, true);
  ctx.fillStyle = 'rgba(4,7,18,0.30)';
  ctx.fill('evenodd');
  // warm pool gradient over the lit area
  const grad = ctx.createRadialGradient(state.hero.x, state.hero.y - 10, 30, state.hero.x, state.hero.y - 10, lightR);
  grad.addColorStop(0, 'rgba(255,190,90,0.30)');
  grad.addColorStop(0.55, 'rgba(255,160,60,0.13)');
  grad.addColorStop(1, 'rgba(255,140,50,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(state.hero.x, state.hero.y - 10, lightR, 0, 7); ctx.fill();
  // pool rim so the light edge reads at thumbnail size
  ctx.strokeStyle = 'rgba(255,179,64,0.17)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(state.hero.x, state.hero.y - 10, lightR - 4, 0, 7); ctx.stroke();
  // bell glow + arch shaft glow + torch pools burn through the dark
  const bellGlow = ctx.createRadialGradient(596, 205, 6, 596, 205, 190);
  bellGlow.addColorStop(0, 'rgba(255,205,110,0.34)');
  bellGlow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = bellGlow;
  ctx.beginPath(); ctx.arc(596, 205, 190, 0, 7); ctx.fill();
  const archGlow = ctx.createRadialGradient(752, 218, 6, 752, 218, 185);
  archGlow.addColorStop(0, 'rgba(227,79,208,0.20)');
  archGlow.addColorStop(1, 'rgba(227,79,208,0)');
  ctx.fillStyle = archGlow;
  ctx.beginPath(); ctx.arc(752, 218, 185, 0, 7); ctx.fill();
  for (const [tx, ty] of [[236, 156], [884, 156], [120, 318]]) {
    const tg = ctx.createRadialGradient(tx, ty, 4, tx, ty, 105);
    tg.addColorStop(0, 'rgba(255,170,80,0.30)');
    tg.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.arc(tx, ty, 105, 0, 7); ctx.fill();
  }
  // vignette: corners sink, centre holds
  const vig = ctx.createRadialGradient(512, 320, 300, 512, 320, 720);
  vig.addColorStop(0, 'rgba(2,4,12,0)');
  vig.addColorStop(1, 'rgba(2,4,12,0.36)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, 1024, 640);
  ctx.restore();
}
