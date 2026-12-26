// render-room.js — polish4 look rebuild: 2.5D room. Raised north wall with
// brick courses + extruded pillars, perspective side walls, beveled varied
// stone floor with inlay/cracks/rubble, braziers with real flame pools,
// crates/barrels/broken columns, arched priced doors with stone thickness
// and light spill, lit Warden arch, giant shaded bell. Scene owns frame.
import { seededRandom } from './floor-rooms.js';
import { drawBellIcon } from './door-choice.js';

export const LOUD_DOOR = { x: 884, y: 286, w: 104, h: 196 };
export const QUIET_DOOR = { x: 36, y: 438, w: 104, h: 150 };
export const ARCH = { x: 664, y: 112, w: 176, h: 212 };

const TILE_TINTS = ['#4a6396', '#576fa8', '#435d90', '#5f7ab2', '#506aa0', '#405a8c'];

export function drawRoom(ctx, state, time) {
  const room = state.rooms[state.roomIndex];
  const rnd = seededRandom(room.rubbleSeed);
  ctx.fillStyle = '#1a2745'; ctx.fillRect(0, 0, 1024, 640);
  // ---- beveled stone floor (varied tint, top-light bevel, grout) ----
  const tile = 86;
  for (let ty = 0; ty < 8; ty++) for (let tx = 0; tx < 13; tx++) {
    const x = tx * tile - 14, y = 96 + ty * tile;
    const v = rnd();
    ctx.fillStyle = TILE_TINTS[Math.floor(v * TILE_TINTS.length)];
    ctx.fillRect(x, y, tile, tile);
    // bevel: light top/left, dark bottom/right -> tiles have thickness
    ctx.fillStyle = 'rgba(210,228,255,0.20)'; ctx.fillRect(x, y, tile, 5); ctx.fillRect(x, y, 5, tile);
    ctx.fillStyle = 'rgba(4,7,18,0.42)'; ctx.fillRect(x, y + tile - 6, tile, 6); ctx.fillRect(x + tile - 6, y, 6, tile);
    ctx.strokeStyle = 'rgba(6,10,24,0.85)'; ctx.lineWidth = 3; ctx.strokeRect(x + 1, y + 1, tile - 2, tile - 2);
    if (v > 0.86) { // diamond inlay
      ctx.save(); ctx.translate(x + tile / 2, y + tile / 2); ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = 'rgba(255,205,110,0.4)'; ctx.lineWidth = 3; ctx.strokeRect(-15, -15, 30, 30);
      ctx.fillStyle = 'rgba(184,241,232,0.28)'; ctx.fillRect(-5, -5, 10, 10); ctx.restore();
    } else if (v > 0.74) { // crack
      ctx.strokeStyle = 'rgba(6,10,24,0.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + 16, y + 18); ctx.lineTo(x + 38, y + 40); ctx.lineTo(x + 30, y + 64);
      ctx.moveTo(x + 38, y + 40); ctx.lineTo(x + 58, y + 52); ctx.stroke();
    } else if (v < 0.15) { // rubble + pebble highlights
      for (let i = 0; i < 5; i++) {
        const px = x + 14 + rnd() * 56, py = y + 14 + rnd() * 56, pr = 3 + rnd() * 5;
        ctx.fillStyle = 'rgba(8,12,28,0.5)'; ctx.beginPath(); ctx.ellipse(px, py + 3, pr, pr * 0.5, 0, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(200,220,255,0.4)'; ctx.beginPath(); ctx.arc(px, py, pr * 0.8, 0, 7); ctx.fill();
      }
    }
  }
  // warm/cool floor washes so floor is lit, not flat
  const wash = ctx.createRadialGradient(512, 400, 60, 512, 400, 620);
  wash.addColorStop(0, 'rgba(255,180,90,0.20)'); wash.addColorStop(0.6, 'rgba(120,90,200,0.06)');
  wash.addColorStop(1, 'rgba(4,7,18,0.30)');
  ctx.fillStyle = wash; ctx.fillRect(0, 96, 1024, 544);
  // patterned carpet runner hero -> loud door, fringed edge
  ctx.save();
  ctx.fillStyle = '#7c2b3e'; ctx.fillRect(428, 356, 520, 82);
  ctx.fillStyle = '#93354a'; ctx.fillRect(428, 366, 520, 62);
  ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 3; ctx.strokeRect(436, 364, 504, 66);
  ctx.fillStyle = 'rgba(255,223,158,0.75)';
  for (let x = 462; x < 930; x += 46) {
    ctx.save(); ctx.translate(x, 397); ctx.rotate(Math.PI / 4); ctx.fillRect(-7, -7, 14, 14); ctx.restore();
  }
  ctx.restore();
  // glowing rune circle under the bell (the tolling ground)
  ctx.save(); ctx.translate(530, 452);
  ctx.strokeStyle = 'rgba(255,179,64,0.55)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, 0, 168, 46, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(184,241,232,0.4)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 0, 132, 35, 0, 0, 7); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2;
    ctx.fillStyle = i < state.bell ? '#ffb340' : 'rgba(255,179,64,0.3)';
    ctx.beginPath(); ctx.arc(Math.cos(a) * 150, Math.sin(a) * 41, 6, 0, 7); ctx.fill();
  }
  ctx.restore();
  // bell light cone + pool
  const cone = ctx.createLinearGradient(0, 190, 0, 480);
  cone.addColorStop(0, 'rgba(255,200,110,0.22)'); cone.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = cone;
  ctx.beginPath(); ctx.moveTo(474, 200); ctx.lineTo(586, 200); ctx.lineTo(690, 480); ctx.lineTo(370, 480);
  ctx.closePath(); ctx.fill();

  drawWalls(ctx, time);
  drawArch(ctx, state);
  drawBellProp(ctx, state, time);
  drawDoors(ctx, state, time);
  if (room.hasStair || state.shotMode === 'warden') drawStair(ctx, state, time);
  drawProps(ctx, time);
  drawBraziers(ctx, time);
}

function drawWalls(ctx, time) {
  // north wall: brick courses, gradient shade, ledge with thickness
  const grad = ctx.createLinearGradient(0, 0, 0, 150);
  grad.addColorStop(0, '#54679c'); grad.addColorStop(0.7, '#3a4d7c'); grad.addColorStop(1, '#2a3a63');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1024, 132);
  for (let row = 0; row < 4; row++) {
    const y = row * 34;
    for (let x = -40 + (row % 2) * 46; x < 1024; x += 92) {
      ctx.fillStyle = (row + x) % 3 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.10)';
      ctx.fillRect(x + 3, y + 3, 86, 28);
      ctx.fillStyle = 'rgba(220,235,255,0.16)'; ctx.fillRect(x + 3, y + 3, 86, 4);
      ctx.strokeStyle = 'rgba(6,10,24,0.7)'; ctx.lineWidth = 2.5; ctx.strokeRect(x + 3, y + 3, 86, 28);
    }
  }
  // ledge / cornice with lit top face + shadow under
  ctx.fillStyle = '#6d82b4'; ctx.fillRect(0, 126, 1024, 12);
  ctx.fillStyle = 'rgba(255,205,110,0.65)'; ctx.fillRect(0, 126, 1024, 3);
  ctx.fillStyle = 'rgba(4,7,18,0.55)'; ctx.fillRect(0, 138, 1024, 16);
  // extruded pillars (front + side face + capital) flanking the room
  for (const px of [286, 618]) drawPillar(ctx, px, 0, 150);
  // perspective side walls
  for (const s of [0, 1]) {
    ctx.save();
    const x0 = s ? 1024 : 0, x1 = s ? 958 : 66;
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, '#232f52'); g.addColorStop(1, '#3d5484');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x0, 96); ctx.lineTo(x1, 150); ctx.lineTo(x1, 640); ctx.lineTo(x0, 640);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(6,10,24,0.65)'; ctx.lineWidth = 3;
    for (let y = 190; y < 640; y += 76) {
      ctx.beginPath(); ctx.moveTo(x0, y - 22); ctx.lineTo(x1, y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,205,110,0.45)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x1, 150); ctx.lineTo(x1, 640); ctx.stroke();
    ctx.restore();
  }
  // hanging banners with bell sigil between pillars
  for (const bx of [348, 612]) {
    ctx.save();
    ctx.fillStyle = '#6e2438'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(bx, 96); ctx.lineTo(bx + 52, 96); ctx.lineTo(bx + 52, 176);
    ctx.lineTo(bx + 26, 158); ctx.lineTo(bx, 176); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(bx + 6, 96, 10, 74);
    drawBellIcon(ctx, bx + 26, 128, 1.05, '#ffb340');
    ctx.restore();
  }
}

function drawPillar(ctx, x, y, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x + 8, y + h, 52, 14); // cast shadow
  ctx.fillStyle = '#2c3d68'; ctx.fillRect(x + 38, y + 18, 16, h - 18);    // side face
  const g = ctx.createLinearGradient(x, 0, x + 40, 0);
  g.addColorStop(0, '#7d92c2'); g.addColorStop(0.5, '#54679c'); g.addColorStop(1, '#3a4d7c');
  ctx.fillStyle = g; ctx.fillRect(x, y + 18, 40, h - 18);                // front face
  ctx.strokeStyle = 'rgba(6,10,24,0.7)'; ctx.lineWidth = 2.5;
  for (let yy = y + 48; yy < y + h; yy += 34) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + 54, yy - 6); ctx.stroke(); }
  ctx.fillStyle = '#8ba2cf'; ctx.fillRect(x - 6, y + 8, 64, 16);          // capital top
  ctx.fillStyle = '#54679c'; ctx.fillRect(x - 6, y + 24, 64, 8);
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3; ctx.strokeRect(x - 6, y + 8, 64, 24);
  ctx.restore();
}

function drawArch(ctx, state) {
  const { x, y, w, h } = ARCH;
  ctx.save();
  // lit interior (violet depth, not a black hole) with receding rings
  const inner = ctx.createRadialGradient(x + w / 2, y + 120, 10, x + w / 2, y + 130, 190);
  inner.addColorStop(0, '#5c2f74'); inner.addColorStop(0.55, '#331c4e'); inner.addColorStop(1, '#160e2c');
  ctx.fillStyle = inner;
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + 74);
  ctx.quadraticCurveTo(x + w / 2, y - 48, x + w, y + 74); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  for (let i = 1; i <= 3; i++) {
    const inset = i * 20;
    ctx.strokeStyle = 'rgba(227,140,255,' + (0.34 - i * 0.08) + ')'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x + inset, y + h); ctx.lineTo(x + inset, y + 80);
    ctx.quadraticCurveTo(x + w / 2, y - 40 + inset, x + w - inset, y + 80);
    ctx.lineTo(x + w - inset, y + h); ctx.stroke();
  }
  // stone frame with thickness: outer dark, mid stone, lit inner edge
  const frame = (off, style, lw) => {
    ctx.strokeStyle = style; ctx.lineWidth = lw; ctx.beginPath();
    ctx.moveTo(x - off, y + h); ctx.lineTo(x - off, y + 74);
    ctx.quadraticCurveTo(x + w / 2, y - 48 - off * 1.6, x + w + off, y + 74);
    ctx.lineTo(x + w + off, y + h); ctx.stroke();
  };
  frame(14, '#141f3a', 26); frame(6, '#5a76ad', 18); frame(-4, 'rgba(255,205,110,0.8)', 4);
  // keystone
  ctx.fillStyle = '#8ba2cf'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w / 2 - 16, y - 34); ctx.lineTo(x + w / 2 + 16, y - 34);
  ctx.lineTo(x + w / 2 + 11, y + 2); ctx.lineTo(x + w / 2 - 11, y + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  // light spill from arch onto floor
  const spill = ctx.createRadialGradient(x + w / 2, y + h, 8, x + w / 2, y + h, 180);
  spill.addColorStop(0, 'rgba(227,79,208,0.28)'); spill.addColorStop(1, 'rgba(227,79,208,0)');
  ctx.fillStyle = spill; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 26, 170, 52, 0, 0, 7); ctx.fill();
  // bars until waking, with highlights
  if (!state.warden) {
    for (let i = 1; i < 5; i++) {
      const bx = x + i * w / 5;
      ctx.strokeStyle = 'rgba(10,15,34,0.75)'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(bx, y + 30); ctx.lineTo(bx, y + h); ctx.stroke();
      ctx.strokeStyle = 'rgba(174,191,226,0.8)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(bx - 1, y + 30); ctx.lineTo(bx - 1, y + h); ctx.stroke();
    }
    ctx.strokeStyle = '#8a97b8'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x, y + 104); ctx.lineTo(x + w, y + 104); ctx.stroke();
  }
  ctx.restore();
}

function drawBellProp(ctx, state, time) {
  const cx = 530, top = 148, sway = Math.sin(time * 1.3) * (2 + state.bell);
  ctx.save();
  ctx.strokeStyle = '#aebfe2'; ctx.lineWidth = 6; ctx.setLineDash([10, 7]);
  ctx.beginPath(); ctx.moveTo(cx, 96); ctx.lineTo(cx + sway, top); ctx.stroke(); ctx.setLineDash([]);
  ctx.translate(cx + sway, top); ctx.rotate(Math.sin(time * 1.3) * 0.02 * (1 + state.bell * 0.4));
  const grad = ctx.createLinearGradient(-64, 0, 64, 0);
  grad.addColorStop(0, '#7a4c0e'); grad.addColorStop(0.35, '#e89a28'); grad.addColorStop(0.52, '#ffe9b0');
  grad.addColorStop(0.68, '#ffb340'); grad.addColorStop(1, '#7a4c0e');
  ctx.fillStyle = grad; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(56, 0, 60, 56);
  ctx.lineTo(76, 92); ctx.lineTo(-76, 92); ctx.lineTo(-60, 56);
  ctx.quadraticCurveTo(-56, 0, 0, -8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-24, 34, 11, 30, 0.25, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(58,36,3,0.85)'; ctx.fillRect(-76, 80, 152, 12);
  ctx.fillStyle = '#3a2403'; ctx.beginPath(); ctx.arc(0, 106, 14, 0, 7); ctx.fill();
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const px = -52 + i * 13;
    ctx.beginPath(); ctx.arc(px, 68, 6, 0, 7);
    if (i < state.bell) { ctx.fillStyle = '#fff3cf'; ctx.fill(); }
    else { ctx.strokeStyle = 'rgba(58,36,3,0.85)'; ctx.lineWidth = 2.2; ctx.stroke(); }
  }
  if (state.bell >= 7) {
    ctx.strokeStyle = state.bell >= 9 ? '#fff3cf' : '#3a2403'; ctx.lineWidth = state.bell >= 9 ? 5 : 4;
    ctx.beginPath(); ctx.moveTo(20, 4); ctx.lineTo(9, 32); ctx.lineTo(24, 52); ctx.lineTo(13, 84); ctx.stroke();
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(9, 32); ctx.lineTo(-14, 46); ctx.stroke();
  }
  ctx.restore();
}

function archedDoor(ctx, d, frame, glow) {
  // stone surround with thickness + step + floor light spill
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(d.x + d.w / 2, d.y + d.h + 8, d.w * 0.72, 14, 0, 0, 7); ctx.fill();
  const spill = ctx.createRadialGradient(d.x + d.w / 2, d.y + d.h, 6, d.x + d.w / 2, d.y + d.h, 150);
  spill.addColorStop(0, glow); spill.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spill; ctx.beginPath(); ctx.ellipse(d.x + d.w / 2, d.y + d.h + 20, 130, 40, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#141f3a'; ctx.lineWidth = 24; ctx.beginPath();
  ctx.moveTo(d.x - 6, d.y + d.h); ctx.lineTo(d.x - 6, d.y + 52);
  ctx.quadraticCurveTo(d.x + d.w / 2, d.y - 42, d.x + d.w + 6, d.y + 52);
  ctx.lineTo(d.x + d.w + 6, d.y + d.h); ctx.stroke();
  ctx.strokeStyle = frame; ctx.lineWidth = 13; ctx.beginPath();
  ctx.moveTo(d.x - 2, d.y + d.h); ctx.lineTo(d.x - 2, d.y + 52);
  ctx.quadraticCurveTo(d.x + d.w / 2, d.y - 36, d.x + d.w + 2, d.y + 52);
  ctx.lineTo(d.x + d.w + 2, d.y + d.h); ctx.stroke();
  ctx.fillStyle = '#5a76ad'; ctx.fillRect(d.x - 14, d.y + d.h - 4, d.w + 28, 14);
  ctx.fillStyle = 'rgba(220,235,255,0.35)'; ctx.fillRect(d.x - 14, d.y + d.h - 4, d.w + 28, 4);
}

function drawDoors(ctx, state, time) {
  const d = LOUD_DOOR;
  ctx.save();
  const beyond = ctx.createLinearGradient(d.x, d.y, d.x + d.w, d.y + d.h);
  beyond.addColorStop(0, '#6e3a8c'); beyond.addColorStop(0.6, '#3c2060'); beyond.addColorStop(1, '#1c1030');
  ctx.fillStyle = beyond; ctx.beginPath();
  ctx.moveTo(d.x, d.y + d.h); ctx.lineTo(d.x, d.y + 52);
  ctx.quadraticCurveTo(d.x + d.w / 2, d.y - 30, d.x + d.w, d.y + 52);
  ctx.lineTo(d.x + d.w, d.y + d.h); ctx.closePath(); ctx.fill();
  // glowing relic on pedestal beyond, haloed
  const halo = ctx.createRadialGradient(d.x + 52, d.y + 78, 4, d.x + 52, d.y + 78, 74);
  halo.addColorStop(0, 'rgba(255,150,240,0.75)'); halo.addColorStop(1, 'rgba(255,150,240,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(d.x + 52, d.y + 78, 74, 0, 7); ctx.fill();
  ctx.fillStyle = '#241243'; ctx.fillRect(d.x + 30, d.y + 112, 44, 62);
  ctx.fillStyle = '#e34fd0'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(d.x + 52, d.y + 34); ctx.lineTo(d.x + 76, d.y + 68);
  ctx.lineTo(d.x + 64, d.y + 112); ctx.lineTo(d.x + 40, d.y + 112); ctx.lineTo(d.x + 28, d.y + 68);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath();
  ctx.moveTo(d.x + 52, d.y + 40); ctx.lineTo(d.x + 64, d.y + 66); ctx.lineTo(d.x + 50, d.y + 66); ctx.closePath(); ctx.fill();
  drawBellIcon(ctx, d.x + 52, d.y + 80, 0.95, '#fff0fb');
  archedDoor(ctx, d, '#ffb340', 'rgba(255,179,64,0.32)');
  ctx.strokeStyle = 'rgba(255,205,110,' + (0.65 + Math.sin(time * 5) * 0.3) + ')'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const r of [30, 54]) { ctx.beginPath(); ctx.arc(d.x - 8, d.y + 66, r, Math.PI * 0.62, Math.PI * 1.38); ctx.stroke(); }
  ctx.restore();

  const q = QUIET_DOOR;
  ctx.save();
  const qb = ctx.createLinearGradient(q.x, q.y, q.x + q.w, q.y + q.h);
  qb.addColorStop(0, '#1d5a50'); qb.addColorStop(1, '#0c2b28');
  ctx.fillStyle = qb; ctx.beginPath();
  ctx.moveTo(q.x, q.y + q.h); ctx.lineTo(q.x, q.y + 46);
  ctx.quadraticCurveTo(q.x + q.w / 2, q.y - 26, q.x + q.w, q.y + 46);
  ctx.lineTo(q.x + q.w, q.y + q.h); ctx.closePath(); ctx.fill();
  // scrap heap glinting in the quiet nook
  for (const [gx, gy, gr] of [[30, 108, 16], [58, 118, 13], [44, 90, 11], [72, 100, 9]]) {
    ctx.fillStyle = '#ffd94d'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(q.x + gx, q.y + gy, gr, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.beginPath(); ctx.arc(q.x + gx - 4, q.y + gy - 5, 3.5, 0, 7); ctx.fill();
  }
  archedDoor(ctx, q, '#8fd8c8', 'rgba(143,216,200,0.26)');
  ctx.restore();
}

function drawStair(ctx, state, time) {
  const x = 838, y = 470;
  ctx.save();
  const pulse = 0.55 + Math.sin(time * 4) * 0.2;
  ctx.fillStyle = 'rgba(184,241,232,' + pulse * 0.35 + ')';
  ctx.beginPath(); ctx.ellipse(x + 46, y + 62, 82, 27, 0, 0, 7); ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#9fd8ce' : '#c9f5ec'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
    ctx.fillRect(x + i * 9, y + i * 15, 92 - i * 9, 15); ctx.strokeRect(x + i * 9, y + i * 15, 92 - i * 9, 15);
    ctx.fillStyle = 'rgba(10,15,34,0.35)'; ctx.fillRect(x + i * 9, y + i * 15 + 10, 92 - i * 9, 5);
  }
  ctx.strokeStyle = 'rgba(184,241,232,0.95)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 46, y - 46); ctx.lineTo(x + 46, y - 12);
  ctx.moveTo(x + 27, y - 31); ctx.lineTo(x + 46, y - 10); ctx.lineTo(x + 65, y - 31); ctx.stroke();
  ctx.restore();
}

function drawProps(ctx, time) {
  // crates, barrel, broken column, bones — set dressing with shadows
  const shadow = (x, y, rx) => { ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.28, 0, 0, 7); ctx.fill(); };
  ctx.save();
  shadow(176, 528, 52);
  for (const [x, y, s] of [[138, 478, 54], [182, 492, 42]]) {
    ctx.fillStyle = '#8a5f36'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3.5;
    ctx.fillRect(x, y, s, s); ctx.strokeRect(x, y, s, s);
    ctx.fillStyle = '#a87848'; ctx.fillRect(x, y, s, 12);
    ctx.strokeStyle = 'rgba(10,15,34,0.65)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s, y + s); ctx.moveTo(x + s, y); ctx.lineTo(x, y + s); ctx.stroke();
  }
  shadow(884, 560, 40);
  ctx.fillStyle = '#7a4c2c'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(884, 512, 30, 12, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillRect(854, 512, 60, 42); ctx.strokeRect(854, 512, 60, 42);
  ctx.fillStyle = '#96683e'; ctx.fillRect(862, 512, 14, 42);
  ctx.strokeStyle = '#3a2403'; ctx.lineWidth = 5;
  for (const yy of [522, 542]) { ctx.beginPath(); ctx.moveTo(854, yy); ctx.lineTo(914, yy); ctx.stroke(); }
  // broken column lying west, capital beside it
  shadow(238, 356, 66);
  ctx.save(); ctx.translate(238, 338); ctx.rotate(0.1);
  ctx.fillStyle = '#7d92c2'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3.5;
  ctx.fillRect(-58, -17, 116, 34); ctx.strokeRect(-58, -17, 116, 34);
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-58, -17, 116, 9);
  ctx.strokeStyle = 'rgba(10,15,34,0.55)'; ctx.lineWidth = 3;
  for (let x = -38; x < 58; x += 24) { ctx.beginPath(); ctx.moveTo(x, -17); ctx.lineTo(x, 17); ctx.stroke(); }
  ctx.restore();
  // scattered bones + coins
  ctx.strokeStyle = '#e8e2cc'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const [x, y, a] of [[330, 540, 0.5], [700, 548, -0.4], [250, 452, 1.1]]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.stroke();
    ctx.fillStyle = '#e8e2cc';
    for (const s of [-16, 16]) for (const o of [-5, 5]) { ctx.beginPath(); ctx.arc(s, o, 5, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
}

function drawBraziers(ctx, time) {
  for (const [x, y] of [[96, 222], [884, 206], [664, 540]]) {
    ctx.save();
    // floor light pool first
    const pool = ctx.createRadialGradient(x, y + 44, 6, x, y + 44, 130);
    pool.addColorStop(0, 'rgba(255,170,80,0.38)'); pool.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = pool; ctx.beginPath(); ctx.ellipse(x, y + 48, 130, 46, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(x, y + 52, 34, 10, 0, 0, 7); ctx.fill();
    // tripod bowl
    ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 20, y + 52); ctx.lineTo(x - 8, y + 22);
    ctx.moveTo(x + 20, y + 52); ctx.lineTo(x + 8, y + 22); ctx.moveTo(x, y + 54); ctx.lineTo(x, y + 24); ctx.stroke();
    ctx.fillStyle = '#4a3220'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(x - 34, y + 6); ctx.quadraticCurveTo(x, y + 34, x + 34, y + 6);
    ctx.quadraticCurveTo(x, y - 6, x - 34, y + 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffb340'; ctx.beginPath(); ctx.ellipse(x, y + 4, 30, 8, 0, 0, 7); ctx.fill();
    // layered flame
    const flick = Math.sin(time * 11 + x) * 4;
    for (const [w, h, col] of [[19, 50, 'rgba(255,122,40,0.85)'], [12, 38, 'rgba(255,170,60,0.95)'], [6, 24, '#fff3cf']]) {
      ctx.fillStyle = col; ctx.beginPath();
      ctx.moveTo(x - w, y + 2);
      ctx.quadraticCurveTo(x - w * 0.7, y - h * 0.6, x + flick, y - h - Math.abs(flick));
      ctx.quadraticCurveTo(x + w * 0.7, y - h * 0.6, x + w, y + 2);
      ctx.quadraticCurveTo(x, y + 10, x - w, y + 2); ctx.fill();
    }
    // embers
    ctx.fillStyle = 'rgba(255,205,110,0.9)';
    for (let i = 0; i < 5; i++) {
      const ey = y - 30 - ((time * 26 + i * 17 + x) % 44);
      ctx.beginPath(); ctx.arc(x + Math.sin(time * 3 + i * 2.1) * 14, ey, 2.4, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
}

// Gentle lantern warmth + vignette only — polish4 scene is lit, not murked.
export function drawDarkness(ctx, state, time) {
  const room = state.rooms[state.roomIndex];
  const lightR = room.torchRadius + state.inventory.reduce((s, r) => s + (r.light || 0), 0);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, 1024, 640);
  ctx.arc(state.hero.x, state.hero.y - 10, lightR, 0, 7, true);
  ctx.fillStyle = 'rgba(4,7,18,0.13)'; ctx.fill('evenodd');
  const grad = ctx.createRadialGradient(state.hero.x, state.hero.y - 10, 30, state.hero.x, state.hero.y - 10, lightR);
  grad.addColorStop(0, 'rgba(255,195,100,0.26)'); grad.addColorStop(0.55, 'rgba(255,165,70,0.10)');
  grad.addColorStop(1, 'rgba(255,140,50,0)');
  ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(state.hero.x, state.hero.y - 10, lightR, 0, 7); ctx.fill();
  const vig = ctx.createRadialGradient(512, 320, 340, 512, 320, 760);
  vig.addColorStop(0, 'rgba(2,4,12,0)'); vig.addColorStop(1, 'rgba(2,4,12,0.30)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, 1024, 640);
  ctx.restore();
}
