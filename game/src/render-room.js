// render-room.js — bright bronze iso room: diamond bell-metal tiles,
// riveted wall, priced doors, statues, braziers, lantern pool ring.
import { seededRandom } from './floor-rooms.js';
import { drawBellIcon } from './door-choice.js';
import { lightRadius } from './gear-changes-fight.js';

export const LOUD_DOOR = { x: 884, y: 286, w: 104, h: 196 };
export const QUIET_DOOR = { x: 36, y: 438, w: 104, h: 150 };
export const ARCH = { x: 664, y: 112, w: 176, h: 212 };



export function drawRoom(ctx, state, time) {
  const room = state.rooms[state.roomIndex];
  const B = room.biome;
  const rnd = seededRandom(room.rubbleSeed);
  ctx.fillStyle = B.wallDark; ctx.fillRect(0, 0, 1024, 640);
  const TW = 112, TH = 56;
  const lights = [[104, 250, 330, 1.0], [884, 230, 330, 1.0], [512, 320, 430, 0.85],
                  [state.hero.x, state.hero.y, 330, 0.9]];
  for (let row = -1; row < 23; row++) for (let col = -1; col < 12; col++) {
    const cx = col * TW + (row % 2 ? TW / 2 : 0), cy = 104 + row * (TH / 2);
    const v = rnd();
    const base = shade(B.tiles[Math.floor(v * B.tiles.length)], ((row + col) % 2 ? 13 : -13));
    const dia = () => { ctx.beginPath();
      ctx.moveTo(cx, cy - TH / 2); ctx.lineTo(cx + TW / 2, cy);
      ctx.lineTo(cx, cy + TH / 2); ctx.lineTo(cx - TW / 2, cy); ctx.closePath(); };
    const g = ctx.createLinearGradient(cx - TW / 2, cy - TH / 2, cx + TW / 2, cy + TH / 2);
    g.addColorStop(0, shade(base, 34)); g.addColorStop(0.5, shade(base, 10)); g.addColorStop(1, shade(base, -18));
    ctx.fillStyle = g; dia(); ctx.fill();
    ctx.save(); dia(); ctx.clip();
    for (let i = 0; i < 4; i++) {
      const px = cx + (rnd() - 0.5) * TW * 0.8, py = cy + (rnd() - 0.5) * TH * 0.8;
      ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,244,214,' + (0.04 + rnd() * 0.07) + ')'
                                  : 'rgba(90,70,50,' + (0.03 + rnd() * 0.06) + ')';
      ctx.beginPath(); ctx.ellipse(px, py, 14 + rnd() * 26, 6 + rnd() * 11, rnd() * 0.8 - 0.4, 0, 7); ctx.fill();
    }
    for (let i = 0; i < 16; i++) {
      const px = cx + (rnd() - 0.5) * TW * 0.9, py = cy + (rnd() - 0.5) * TH * 0.85;
      ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,240,210,0.16)' : 'rgba(110,88,62,0.14)';
      ctx.beginPath(); ctx.ellipse(px, py, 1.2 + rnd() * 3.2, 0.9 + rnd() * 1.8, 0, 0, 7); ctx.fill();
    }
    let warm = 0;
    for (const [lx, ly, lr, la] of lights) {
      const d = Math.hypot(cx - lx, (cy - ly) * 1.7);
      warm += la * Math.max(0, 1 - d / lr) ** 1.6;
    }
    warm = Math.min(1.15, warm);
    if (warm > 0.03) { ctx.fillStyle = 'rgba(255,176,92,' + (warm * 0.30) + ')'; ctx.fillRect(cx - TW/2, cy - TH/2, TW, TH); }
    if (warm < 0.8) { ctx.fillStyle = 'rgba(70,130,150,' + ((0.8 - warm) * 0.18) + ')'; ctx.fillRect(cx - TW/2, cy - TH/2, TW, TH); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(90,52,20,0.9)'; ctx.lineWidth = 2.8; dia(); ctx.stroke(); // bronze grout
    ctx.strokeStyle = 'rgba(255,228,196,0.38)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - TW / 2 + 3, cy); ctx.lineTo(cx, cy - TH / 2 + 2); ctx.lineTo(cx + TW / 2 - 3, cy); ctx.stroke();
    ctx.strokeStyle = 'rgba(10,5,4,0.55)';
    ctx.beginPath(); ctx.moveTo(cx - TW / 2 + 3, cy); ctx.lineTo(cx, cy + TH / 2 - 2); ctx.lineTo(cx + TW / 2 - 3, cy); ctx.stroke();
    if (v > 0.55) { // lathe-turned bronze: concentric inlay + patina crevice
      ctx.strokeStyle = 'rgba(146,90,32,0.5)'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy - TH / 2 + 9); ctx.lineTo(cx + TW / 2 - 17, cy);
      ctx.lineTo(cx, cy + TH / 2 - 9); ctx.lineTo(cx - TW / 2 + 17, cy);
      ctx.closePath(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,226,190,0.16)'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy - TH / 2 + 12); ctx.lineTo(cx + TW / 2 - 20, cy);
      ctx.lineTo(cx, cy + TH / 2 - 12); ctx.lineTo(cx - TW / 2 + 20, cy);
      ctx.closePath(); ctx.stroke();
    }
    if (v > 0.93) { // bronze bell medallion stamped in the tile, sparse
      ctx.save(); ctx.translate(cx, cy);
      ctx.strokeStyle = 'rgba(146,90,32,0.85)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 17, 9, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(85,97,63,0.55)'; ctx.lineWidth = 2; // patina ring
      ctx.beginPath(); ctx.ellipse(0, 0, 21, 11, 0, 0, 7); ctx.stroke();
      drawBellIcon(ctx, 0, -1, 0.42, 'rgba(170,104,36,0.95)'); ctx.restore();
    } else if (v > 0.84) { // hairline crack
      ctx.strokeStyle = 'rgba(20,10,6,0.7)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(cx - 24, cy - 6); ctx.lineTo(cx - 3, cy + 3); ctx.lineTo(cx + 19, cy - 2);
      ctx.moveTo(cx - 3, cy + 3); ctx.lineTo(cx + 5, cy + 13); ctx.stroke();
    }
  }
  const wash = ctx.createRadialGradient(512, 400, 60, 512, 400, 620);
  wash.addColorStop(0, 'rgba(255,180,90,0.12)'); wash.addColorStop(0.6, 'rgba(120,220,230,0.05)');
  wash.addColorStop(1, 'rgba(20,40,70,0.20)');
  ctx.fillStyle = wash; ctx.fillRect(0, 96, 1024, 544);
  ctx.save(); ctx.translate(512, 468);
  ctx.strokeStyle = 'rgba(20,10,6,0.85)'; ctx.lineCap = 'round';
  const crackRnd = seededRandom(4242);
  for (let i = 0; i < state.bell * 2; i++) {
    const ang = crackRnd() * Math.PI * 2, len = 60 + state.bell * 26 + crackRnd() * 70;
    ctx.lineWidth = 3.4 - Math.min(1.6, i * 0.08);
    ctx.beginPath(); ctx.moveTo(0, 0);
    let px = 0, py = 0;
    for (let seg = 1; seg <= 4; seg++) {
      px = Math.cos(ang + (crackRnd() - 0.5) * 0.5) * len * seg / 4;
      py = Math.sin(ang + (crackRnd() - 0.5) * 0.5) * len * seg / 4 * 0.42;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,170,80,' + (0.16 + state.bell * 0.03) + ')'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(px, py); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,10,6,0.85)';
  }
  ctx.strokeStyle = 'rgba(255,179,64,' + (0.25 + state.bell * 0.06) + ')'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, 0, 120 + state.bell * 9, 34 + state.bell * 2.6, 0, 0, 7); ctx.stroke();
  ctx.restore();
  {
    const disc = ctx.createRadialGradient(512, 468, 20, 512, 468, 330);
    disc.addColorStop(0, 'rgba(246,208,138,0.5)'); disc.addColorStop(0.55, 'rgba(192,138,70,0.34)');
    disc.addColorStop(1, 'rgba(138,90,46,0)');
    ctx.fillStyle = disc; ctx.beginPath(); ctx.ellipse(512, 468, 340, 108, 0, 0, 7); ctx.fill();
  }
  ctx.save(); ctx.translate(512, 468);
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = 'rgba(154,102,32,' + (0.55 - i * 0.07) + ')';
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 128 + i * 26, 38 + i * 8, 0, 0, 7); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,179,64,0.75)'; ctx.lineWidth = 4; ctx.setLineDash([16, 11]);
  ctx.beginPath(); ctx.ellipse(0, 0, 292 + state.bell * 7, 90 + state.bell * 2.2, 0, 0, 7); ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 9; i++) { // bell glyphs riding the ghost ring, lit = rung
    const a = i / 9 * Math.PI * 2 + 0.35;
    drawBellIcon(ctx, Math.cos(a) * (292 + state.bell * 7), Math.sin(a) * (90 + state.bell * 2.2),
      0.62, i < state.bell ? '#ffb340' : 'rgba(120,90,50,0.55)');
  }
  ctx.restore();
  const cone = ctx.createLinearGradient(0, 190, 0, 480);
  cone.addColorStop(0, 'rgba(255,200,110,0.22)'); cone.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = cone;
  ctx.beginPath(); ctx.moveTo(456, 196); ctx.lineTo(568, 196); ctx.lineTo(672, 480); ctx.lineTo(352, 480);
  ctx.closePath(); ctx.fill();

  drawWalls(ctx, time, B);
  { // wall-base contact shadow: depth where wall meets floor
    const bs = ctx.createLinearGradient(0, 138, 0, 196);
    bs.addColorStop(0, 'rgba(12,6,10,0.42)'); bs.addColorStop(1, 'rgba(12,6,10,0)');
    ctx.fillStyle = bs; ctx.fillRect(0, 138, 1024, 58);
  }
  drawChoirBanners(ctx, state, time, B);
  drawArch(ctx, state);
  drawStatues(ctx, state, time);
  drawBellProp(ctx, state, time);
  drawDoors(ctx, state, time);
  if (room.hasStair || state.shotMode === 'warden') drawStair(ctx, state, time);
  drawProps(ctx, time);
  drawBiomeProps(ctx, state, time, B);
  drawBraziers(ctx, time);
  drawCastShadows(ctx, state);
  { // lantern pool boundary: inside = shades exposed, outside = shadow
    const lr = lightRadius(state);
    ctx.save();
    const pool = ctx.createRadialGradient(state.hero.x, state.hero.y, 30, state.hero.x, state.hero.y, lr);
    pool.addColorStop(0, 'rgba(255,196,110,0.20)'); pool.addColorStop(0.85, 'rgba(255,176,92,0.07)');
    pool.addColorStop(1, 'rgba(255,176,92,0)');
    ctx.fillStyle = pool;
    ctx.beginPath(); ctx.ellipse(state.hero.x, state.hero.y, lr, lr * 0.62, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,205,130,0.85)'; ctx.lineWidth = 3.5; ctx.setLineDash([14, 10]);
    ctx.beginPath(); ctx.ellipse(state.hero.x, state.hero.y, lr, lr * 0.62, 0, 0, 7); ctx.stroke();
    ctx.setLineDash([]); ctx.restore();
  }
}

function drawCastShadows(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(40,52,90,0.16)';
  const streak = (x, y, w, len) => { ctx.beginPath();
    ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w / 2 + len, y + len * 0.42); ctx.lineTo(x - w / 2 + len * 0.7, y + len * 0.42);
    ctx.closePath(); ctx.fill(); };
  streak(312, 150, 58, 230); streak(644, 150, 58, 230);      // pillars
  streak(372, 382, 74, 190); streak(636, 382, 74, 190);      // statues
  streak(104, 282, 44, 150); streak(884, 262, 44, 150);      // braziers
  const base = ctx.createLinearGradient(0, 138, 0, 238);
  base.addColorStop(0, 'rgba(16,26,52,0.20)'); base.addColorStop(1, 'rgba(2,2,8,0)');
  ctx.fillStyle = base; ctx.fillRect(60, 138, 904, 100);
  ctx.fillStyle = 'rgba(255,205,110,0.5)'; ctx.fillRect(60, 136, 904, 3); // lit wall lip
  ctx.restore();
}

function drawWalls(ctx, time, B) {
  const grad = ctx.createLinearGradient(0, 0, 0, 150);
  grad.addColorStop(0, B.wall); grad.addColorStop(0.7, shade(B.wall, -22)); grad.addColorStop(1, B.wallDark);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1024, 132);
  const wrnd = seededRandom(9917);
  for (let row = 0; row < 4; row++) {
    const y = row * 34;
    for (let x = -40 + (row % 2) * 46; x < 1024; x += 92) {
      const bv = wrnd();
      const bg = ctx.createLinearGradient(x, y, x + 92, y + 34);
      bg.addColorStop(0, shade(B.wall, 16 + bv * 30 - 15));
      bg.addColorStop(1, shade(B.wall, -30 - bv * 22));
      ctx.fillStyle = bg; ctx.fillRect(x + 3, y + 3, 86, 28);
      for (let i = 0; i < 7; i++) { // stone grain + pits per brick
        ctx.fillStyle = wrnd() < 0.5 ? 'rgba(255,226,196,0.15)' : 'rgba(12,7,5,0.22)';
        ctx.beginPath();
        ctx.ellipse(x + 8 + wrnd() * 76, y + 6 + wrnd() * 22, 1.5 + wrnd() * 4, 1 + wrnd() * 2.2, 0, 0, 7);
        ctx.fill();
      }
      if (bv > 0.78) { // damp stain streak running down the brick
        const sx2 = x + 14 + wrnd() * 60;
        const st = ctx.createLinearGradient(0, y, 0, y + 90);
        st.addColorStop(0, 'rgba(14,18,26,0.4)'); st.addColorStop(1, 'rgba(14,18,26,0)');
        ctx.fillStyle = st; ctx.fillRect(sx2, y + 3, 7 + wrnd() * 8, 90);
      }
      if (bv > 0.6) { // bronze rivet studs: bell-metal wall identity
        for (const rx of [x + 14, x + 78]) {
          ctx.fillStyle = '#c08a46'; ctx.strokeStyle = 'rgba(42,26,16,0.8)'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(rx, y + 17, 4.2, 0, 7); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,240,210,0.85)';
          ctx.beginPath(); ctx.arc(rx - 1.4, y + 15.6, 1.5, 0, 7); ctx.fill();
        }
      }
      ctx.fillStyle = 'rgba(255,228,198,0.28)'; ctx.fillRect(x + 3, y + 3, 86, 3.5);
      ctx.fillStyle = 'rgba(8,4,4,0.5)'; ctx.fillRect(x + 3, y + 27.5, 86, 3.5);
      ctx.strokeStyle = 'rgba(10,6,5,0.85)'; ctx.lineWidth = 2.5; ctx.strokeRect(x + 3, y + 3, 86, 28);
    }
  }
  for (const [gx, gy] of [[104, 200], [884, 182], [512, 150]]) {
    const gg = ctx.createRadialGradient(gx, gy, 8, gx, gy, 260);
    gg.addColorStop(0, 'rgba(255,178,96,0.34)'); gg.addColorStop(1, 'rgba(255,178,96,0)');
    ctx.fillStyle = gg; ctx.fillRect(0, 0, 1024, 170);
  }
  for (const ex of [0, 1024]) {
    const eg = ctx.createRadialGradient(ex, 60, 10, ex, 60, 380);
    eg.addColorStop(0, 'rgba(16,24,52,0.5)'); eg.addColorStop(1, 'rgba(16,24,52,0)');
    ctx.fillStyle = eg; ctx.fillRect(0, 0, 1024, 170);
  }
  ctx.fillStyle = shade(B.wall, 18); ctx.fillRect(0, 126, 1024, 12);
  ctx.fillStyle = 'rgba(255,205,110,0.65)'; ctx.fillRect(0, 126, 1024, 3);
  ctx.fillStyle = 'rgba(4,7,18,0.55)'; ctx.fillRect(0, 138, 1024, 16);
  for (const px of [286, 618]) drawPillar(ctx, px, 0, 150, B);
  for (const s of [0, 1]) {
    ctx.save();
    const x0 = s ? 1024 : 0, x1 = s ? 958 : 66;
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, B.wallDark); g.addColorStop(1, shade(B.wall, -16));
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
}

function drawPillar(ctx, x, y, h, B) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x + 8, y + h, 52, 14); // cast shadow
  ctx.fillStyle = shade(B.wall, -34); ctx.fillRect(x + 38, y + 18, 16, h - 18);    // side face
  const g = ctx.createLinearGradient(x, 0, x + 40, 0);
  g.addColorStop(0, shade(B.wall, 42)); g.addColorStop(0.5, B.wall); g.addColorStop(1, shade(B.wall, -28));
  ctx.fillStyle = g; ctx.fillRect(x, y + 18, 40, h - 18);                // front face
  ctx.strokeStyle = 'rgba(6,10,24,0.7)'; ctx.lineWidth = 2.5;
  for (let yy = y + 48; yy < y + h; yy += 34) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + 54, yy - 6); ctx.stroke(); }
  ctx.fillStyle = shade(B.wall, 52); ctx.fillRect(x - 6, y + 8, 64, 16);          // capital top
  ctx.fillStyle = B.wall; ctx.fillRect(x - 6, y + 24, 64, 8);
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3; ctx.strokeRect(x - 6, y + 8, 64, 24);
  ctx.restore();
}

function drawChoirBanners(ctx, state, time, B) {
  for (const bx of [330, 650]) {
    ctx.save();
    const sway = Math.sin(time * 1.1 + bx) * 3;
    ctx.fillStyle = B.banner; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx, 138); ctx.lineTo(bx + 46, 138);
    ctx.lineTo(bx + 46 + sway, 246); ctx.lineTo(bx + 23 + sway, 228);
    ctx.lineTo(bx + sway, 246); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,179,64,0.85)'; ctx.lineWidth = 2.5;
    ctx.strokeRect(bx + 5, 144, 36, 86);
    drawBellIcon(ctx, bx + 23 + sway * 0.5, 188, 1.5, '#ffb340');
    ctx.strokeStyle = 'rgba(85,97,63,0.6)'; ctx.lineWidth = 2; // patina hem
    ctx.beginPath(); ctx.moveTo(bx + sway, 238); ctx.lineTo(bx + 23 + sway, 222); ctx.lineTo(bx + 46 + sway, 238); ctx.stroke();
    ctx.restore();
  }
}

function drawArch(ctx, state) {
  const { x, y, w, h } = ARCH;
  ctx.save();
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
  const frame = (off, style, lw) => {
    ctx.strokeStyle = style; ctx.lineWidth = lw; ctx.beginPath();
    ctx.moveTo(x - off, y + h); ctx.lineTo(x - off, y + 74);
    ctx.quadraticCurveTo(x + w / 2, y - 48 - off * 1.6, x + w + off, y + 74);
    ctx.lineTo(x + w + off, y + h); ctx.stroke();
  };
  frame(14, '#241612', 26); frame(6, '#8a6248', 18); frame(-4, 'rgba(255,205,110,0.8)', 4);
  ctx.fillStyle = '#b98a64'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w / 2 - 16, y - 34); ctx.lineTo(x + w / 2 + 16, y - 34);
  ctx.lineTo(x + w / 2 + 11, y + 2); ctx.lineTo(x + w / 2 - 11, y + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  const spill = ctx.createRadialGradient(x + w / 2, y + h, 8, x + w / 2, y + h, 180);
  spill.addColorStop(0, 'rgba(227,79,208,0.28)'); spill.addColorStop(1, 'rgba(227,79,208,0)');
  ctx.fillStyle = spill; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 26, 170, 52, 0, 0, 7); ctx.fill();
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
  const cx = 512, top = 116, sway = Math.sin(time * 1.3) * (2 + state.bell);
  ctx.save();
  ctx.strokeStyle = '#aebfe2'; ctx.lineWidth = 6; ctx.setLineDash([10, 7]);
  ctx.beginPath(); ctx.moveTo(cx, 96); ctx.lineTo(cx + sway, top); ctx.stroke(); ctx.setLineDash([]);
  ctx.translate(cx + sway, top); ctx.scale(0.74, 0.74); ctx.rotate(Math.sin(time * 1.3) * 0.02 * (1 + state.bell * 0.4));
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
  ctx.fillStyle = '#8a6248'; ctx.fillRect(d.x - 14, d.y + d.h - 4, d.w + 28, 14);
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
  const shadow = (x, y, rx) => { ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.28, 0, 0, 7); ctx.fill(); };
  ctx.save();
  shadow(884, 560, 40);
  ctx.fillStyle = '#7a4c2c'; ctx.strokeStyle = '#140a06'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(884, 512, 30, 12, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillRect(854, 512, 60, 42); ctx.strokeRect(854, 512, 60, 42);
  ctx.fillStyle = '#96683e'; ctx.fillRect(862, 512, 14, 42);
  ctx.strokeStyle = '#3a2403'; ctx.lineWidth = 5;
  for (const yy of [522, 542]) { ctx.beginPath(); ctx.moveTo(854, yy); ctx.lineTo(914, yy); ctx.stroke(); }
  shadow(196, 352, 62);
  ctx.save(); ctx.translate(196, 336); ctx.rotate(0.1);
  const cg = ctx.createLinearGradient(0, -17, 0, 17);
  cg.addColorStop(0, '#b98a64'); cg.addColorStop(1, '#6e4a34');
  ctx.fillStyle = cg; ctx.strokeStyle = '#140a06'; ctx.lineWidth = 3.5;
  ctx.fillRect(-56, -16, 112, 32); ctx.strokeRect(-56, -16, 112, 32);
  ctx.fillStyle = 'rgba(255,230,200,0.35)'; ctx.fillRect(-56, -16, 112, 8);
  ctx.strokeStyle = 'rgba(20,10,6,0.55)'; ctx.lineWidth = 3;
  for (let x = -36; x < 56; x += 23) { ctx.beginPath(); ctx.moveTo(x, -16); ctx.lineTo(x, 16); ctx.stroke(); }
  ctx.restore();
  ctx.restore();
}

function drawBraziers(ctx, time) {
  for (const [x, y] of [[104, 226], [884, 206]]) {
    ctx.save();
    const pool = ctx.createRadialGradient(x, y + 44, 6, x, y + 44, 130);
    pool.addColorStop(0, 'rgba(255,170,80,0.38)'); pool.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = pool; ctx.beginPath(); ctx.ellipse(x, y + 48, 130, 46, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(x, y + 52, 34, 10, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 20, y + 52); ctx.lineTo(x - 8, y + 22);
    ctx.moveTo(x + 20, y + 52); ctx.lineTo(x + 8, y + 22); ctx.moveTo(x, y + 54); ctx.lineTo(x, y + 24); ctx.stroke();
    ctx.fillStyle = '#4a3220'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(x - 34, y + 6); ctx.quadraticCurveTo(x, y + 34, x + 34, y + 6);
    ctx.quadraticCurveTo(x, y - 6, x - 34, y + 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffb340'; ctx.beginPath(); ctx.ellipse(x, y + 4, 30, 8, 0, 0, 7); ctx.fill();
    const flick = Math.sin(time * 11 + x) * 4;
    for (const [w, h, col] of [[19, 50, 'rgba(255,122,40,0.85)'], [12, 38, 'rgba(255,170,60,0.95)'], [6, 24, '#fff3cf']]) {
      ctx.fillStyle = col; ctx.beginPath();
      ctx.moveTo(x - w, y + 2);
      ctx.quadraticCurveTo(x - w * 0.7, y - h * 0.6, x + flick, y - h - Math.abs(flick));
      ctx.quadraticCurveTo(x + w * 0.7, y - h * 0.6, x + w, y + 2);
      ctx.quadraticCurveTo(x, y + 10, x - w, y + 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,205,110,0.9)';
    for (let i = 0; i < 5; i++) {
      const ey = y - 30 - ((time * 26 + i * 17 + x) % 44);
      ctx.beginPath(); ctx.arc(x + Math.sin(time * 3 + i * 2.1) * 14, ey, 2.4, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
}


function drawStatues(ctx, state, time) {
  for (const sx of [372, 636]) {
    ctx.save(); ctx.translate(sx, 310); ctx.scale(0.92, 0.92);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(0, 66, 40, 11, 0, 0, 7); ctx.fill();
    const g = ctx.createLinearGradient(-30, -70, 30, 66);
    g.addColorStop(0, '#7d8aa8'); g.addColorStop(0.45, '#55637f'); g.addColorStop(1, '#333d55');
    ctx.fillStyle = g; ctx.strokeStyle = '#140a06'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -78);
    ctx.quadraticCurveTo(34, -70, 36, -6);
    ctx.quadraticCurveTo(38, 40, 28, 64);
    ctx.lineTo(-28, 64);
    ctx.quadraticCurveTo(-38, 40, -36, -6);
    ctx.quadraticCurveTo(-34, -70, 0, -78);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(20,13,9,0.35)';
    ctx.beginPath(); ctx.ellipse(-24, -22, 13, 20, 0.4, 0, 7); ctx.ellipse(24, -22, 13, 20, -0.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#6e5844'; ctx.strokeStyle = '#140a06'; ctx.lineWidth = 3;
    for (const hx of [-19, 19]) { ctx.beginPath(); ctx.ellipse(hx, 34, 10, 8, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    for (let i = 0; i < 14; i++) { // weathered stone speckle
      ctx.fillStyle = i % 2 ? 'rgba(255,236,205,0.14)' : 'rgba(10,6,4,0.25)';
      ctx.beginPath(); ctx.ellipse(Math.sin(i * 47.9) * 26, -52 + (i * 37 % 104), 3.6, 2.2, 0.4, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(20,10,6,0.55)'; ctx.lineWidth = 3;
    for (const fx of [-16, 0, 16]) { ctx.beginPath(); ctx.moveTo(fx, -6); ctx.quadraticCurveTo(fx * 1.3, 30, fx * 1.5, 62); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,190,110,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-32, -46); ctx.quadraticCurveTo(-38, 6, -27, 56); ctx.stroke();
    ctx.fillStyle = '#1c110c';
    ctx.beginPath(); ctx.ellipse(0, -46, 19, 23, 0, 0, 7); ctx.fill();
    const lit = state.bell / 9;
    for (const ex of [-8, 8]) {
      ctx.fillStyle = 'rgba(255,120,40,' + (0.12 + lit * 0.88) + ')';
      ctx.beginPath(); ctx.arc(ex, -48, 3.6 + lit * 3 + Math.sin(time * 3 + sx) * 0.4, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#4a3428'; ctx.strokeStyle = '#140a06'; ctx.lineWidth = 3;
    ctx.fillRect(-34, 64, 68, 13); ctx.strokeRect(-34, 64, 68, 13);
    ctx.fillStyle = 'rgba(255,224,190,0.35)'; ctx.fillRect(-34, 64, 68, 4);
    ctx.restore();
  }
}

function shade(hex, amt) {
  const c = v => Math.max(0, Math.min(255, Math.round(v + amt)));
  if (hex.startsWith('rgb')) {
    const [r, g, b] = hex.match(/\d+/g).map(Number);
    return 'rgb(' + c(r) + ',' + c(g) + ',' + c(b) + ')';
  }
  const n = parseInt(hex.slice(1), 16);
  return 'rgb(' + c(n >> 16 & 255) + ',' + c(n >> 8 & 255) + ',' + c(n & 255) + ')';
}

export function drawDarkness(ctx, state, time) {
  const room = state.rooms[state.roomIndex];
  const lightR = room.torchRadius + state.inventory.reduce((s, r) => s + (r.light || 0), 0);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, 1024, 640);
  ctx.arc(state.hero.x, state.hero.y - 10, lightR, 0, 7, true);
  ctx.fillStyle = 'rgba(12,16,40,0.22)'; ctx.fill('evenodd');
  const grad = ctx.createRadialGradient(state.hero.x, state.hero.y - 10, 30, state.hero.x, state.hero.y - 10, lightR);
  grad.addColorStop(0, 'rgba(255,195,100,0.30)'); grad.addColorStop(0.55, 'rgba(255,165,70,0.12)');
  grad.addColorStop(1, 'rgba(255,140,50,0)');
  ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(state.hero.x, state.hero.y - 10, lightR, 0, 7); ctx.fill();
  const vig = ctx.createRadialGradient(512, 320, 340, 512, 320, 760);
  vig.addColorStop(0, 'rgba(10,20,44,0)'); vig.addColorStop(0.62, 'rgba(10,20,44,0.05)'); vig.addColorStop(1, 'rgba(6,10,30,0.42)'); // polish22 mood vignette
  ctx.fillStyle = vig; ctx.fillRect(0, 0, 1024, 640);
  ctx.globalCompositeOperation = 'lighter';
  for (const [lx, ly, lr, la] of [[104, 250, 200, 0.42], [884, 230, 200, 0.42], [512, 300, 260, 0.20]] /* 2-3 warm pools only */) {
    const pool = ctx.createRadialGradient(lx, ly, 8, lx, ly, lr);
    pool.addColorStop(0, 'rgba(255,170,80,' + la + ')'); pool.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = pool; ctx.beginPath(); ctx.arc(lx, ly, lr, 0, 7); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  for (const [cx, cy] of [[0, 640], [1024, 640], [0, 120], [1024, 120]]) {
    const corner = ctx.createRadialGradient(cx, cy, 10, cx, cy, 380);
    corner.addColorStop(0, 'rgba(6,10,30,0.26)'); corner.addColorStop(1, 'rgba(8,16,38,0)');
    ctx.fillStyle = corner; ctx.fillRect(0, 0, 1024, 640);
  }
  // polish22 depth stack: dark foreground pillars frame the room,
  // warm rim on the lit inner edge — scene reads lit, not flat.
  for (const side of [0, 1]) {
    const px = side ? 1024 - 30 : 0;
    const g = ctx.createLinearGradient(px, 0, px + 30, 0);
    if (side) { g.addColorStop(0, 'rgba(10,8,16,0)'); g.addColorStop(0.45, 'rgba(10,8,16,0.88)'); g.addColorStop(1, 'rgba(6,5,12,0.97)'); }
    else { g.addColorStop(0, 'rgba(6,5,12,0.97)'); g.addColorStop(0.55, 'rgba(10,8,16,0.88)'); g.addColorStop(1, 'rgba(10,8,16,0)'); }
    ctx.fillStyle = g; ctx.fillRect(px, 0, 30, 640);
    ctx.fillStyle = 'rgba(255,180,120,0.30)';
    ctx.fillRect(side ? 1024 - 32 : 30, 0, 2.5, 640);
  }
  ctx.restore();
}

function drawBiomeProps(ctx, state, time, B) {
  ctx.save();
  const shadow = (x, y, rx) => { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(x + 10, y, rx, rx * 0.26, 0, 0, 7); ctx.fill(); };
  if (B.prop === 'crypt' || B.prop === 'bone') {
    for (const [x, y, s] of [[196, 268, 1], [806, 262, 0.85], [300, 232, 0.7]]) {
      shadow(x, y + 34 * s, 34 * s);
      const g = ctx.createLinearGradient(x - 26 * s, 0, x + 26 * s, 0);
      g.addColorStop(0, '#b8b4ac'); g.addColorStop(0.6, '#8a867e'); g.addColorStop(1, '#5c5952');
      ctx.fillStyle = g; ctx.strokeStyle = '#1c1a16'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(x - 26 * s, y + 34 * s); ctx.lineTo(x - 26 * s, y - 18 * s);
      ctx.quadraticCurveTo(x, y - 52 * s, x + 26 * s, y - 18 * s); ctx.lineTo(x + 26 * s, y + 34 * s);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(28,26,22,0.7)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, y - 30 * s); ctx.lineTo(x, y + 8 * s);
      ctx.moveTo(x - 13 * s, y - 16 * s); ctx.lineTo(x + 13 * s, y - 16 * s); ctx.stroke();
      ctx.fillStyle = 'rgba(200,205,210,0.5)';
      ctx.beginPath(); ctx.ellipse(x, y + 40 * s, 44 * s, 9 * s, 0, 0, 7); ctx.fill(); // ash drift
    }
    for (const [x, y] of [[150, 360], [862, 356]]) { // urns
      shadow(x, y + 30, 26);
      ctx.fillStyle = '#7a766e'; ctx.strokeStyle = '#1c1a16'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(x - 10, y - 34); ctx.lineTo(x + 10, y - 34);
      ctx.quadraticCurveTo(x + 28, y - 6, x + 18, y + 28); ctx.lineTo(x - 18, y + 28);
      ctx.quadraticCurveTo(x - 28, y - 6, x - 10, y - 34); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,240,220,0.35)'; ctx.beginPath(); ctx.ellipse(x - 10, y - 4, 6, 18, 0.2, 0, 7); ctx.fill();
    }
  } else if (B.prop === 'flooded') {
    for (const [x, y, rx] of [[300, 520, 210], [720, 300, 170], [210, 300, 120], [620, 540, 190]]) {
      const g = ctx.createRadialGradient(x, y - 8, 8, x, y, rx);
      g.addColorStop(0, 'rgba(126,240,224,0.42)'); g.addColorStop(0.7, 'rgba(46,160,175,0.30)'); g.addColorStop(1, 'rgba(20,90,105,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.30, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(200,255,248,0.55)'; ctx.lineWidth = 2.5;
      for (let i = 0; i < 3; i++) {
        const rr = rx * (0.35 + i * 0.22) + Math.sin(time * 2 + x + i) * 4;
        ctx.beginPath(); ctx.ellipse(x, y, rr, rr * 0.30, 0, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,220,170,0.35)'; // torch reflection streak
      ctx.beginPath(); ctx.ellipse(x - rx * 0.3, y + 4, rx * 0.28, 5, 0, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = '#2e6e4e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const [x, y] of [[150, 470], [880, 430], [240, 250], [800, 540]]) {
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(x + i * 9, y + 26);
        ctx.quadraticCurveTo(x + i * 13, y - 14, x + i * 17, y - 38 - Math.abs(i) * -6); ctx.stroke();
      }
    }
  } else if (B.prop === 'ember') {
    const rnd = seededRandom(777);
    for (let i = 0; i < 9; i++) {
      const x = 140 + rnd() * 740, y = 230 + rnd() * 330;
      ctx.strokeStyle = 'rgba(255,110,40,0.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(255,90,30,0.9)'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.moveTo(x - 52, y); ctx.lineTo(x - 14, y + 10); ctx.lineTo(x + 24, y - 6); ctx.lineTo(x + 58, y + 8); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,210,130,0.95)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 40, y + 2); ctx.lineTo(x, y + 8); ctx.lineTo(x + 44, y + 4); ctx.stroke();
      ctx.shadowBlur = 0;
    }
    for (const [x, y] of [[180, 300], [850, 320]]) { // ember pools
      const g = ctx.createRadialGradient(x, y, 4, x, y, 74);
      g.addColorStop(0, 'rgba(255,190,90,0.95)'); g.addColorStop(0.55, 'rgba(240,100,40,0.75)'); g.addColorStop(1, 'rgba(160,40,20,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, 74, 24, 0, 0, 7); ctx.fill();
    }
  } else if (B.prop === 'moss') {
    ctx.fillStyle = 'rgba(120,180,90,0.35)';
    for (const [x, y, r] of [[220, 300, 90], [780, 480, 110], [560, 250, 70]]) {
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.32, 0, 0, 7); ctx.fill();
    }
  } else if (B.prop === 'moth') {
    ctx.fillStyle = 'rgba(230,215,255,0.8)';
    for (let i = 0; i < 14; i++) {
      const x = 160 + (i * 61) % 700, y = 210 + ((i * 47) % 180) + Math.sin(time * 3 + i * 2) * 8;
      ctx.beginPath(); ctx.ellipse(x - 6, y, 7, 4, -0.5, 0, 7); ctx.ellipse(x + 6, y, 7, 4, 0.5, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}
