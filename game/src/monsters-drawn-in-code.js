// monsters-drawn-in-code.js — 12 kinds drawn in code over 5 archetypes,
// gradient bodies, bronze clapper bell on every foe (one bell-metal
// family), shadow veil + crescent on shades outside the lantern pool.

import { isShadowed } from './gear-changes-fight.js';
export function drawMonsters(ctx, state, time) {
  const sorted = [...state.monsters].sort((a, b) => a.y - b.y);
  for (const m of sorted) {
    if (m.hp <= 0) continue;
    ctx.save();
    ctx.translate(m.x, m.y + Math.sin(time * 5 + m.phase) * 3);
    ctx.scale(1.46, 1.46);
    if (m.flash > 0.25) ctx.rotate(0.16); // knockback recoil pose
    ctx.fillStyle = 'rgba(0,0,0,0.62)';
    ctx.beginPath(); ctx.ellipse(m.kind.r * 0.3, m.kind.r * 1.02, m.kind.r * 1.18, 12, 0.1, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath(); ctx.moveTo(-m.kind.r * 0.5, m.kind.r * 0.95); ctx.lineTo(m.kind.r * 0.9, m.kind.r * 0.95);
    ctx.lineTo(m.kind.r * 2.5, m.kind.r * 1.75); ctx.lineTo(m.kind.r * 0.4, m.kind.r * 1.75); ctx.closePath(); ctx.fill();
    if (m.frozen > 0) { // frost ring on the floor: the toll's freeze, in-world
      ctx.strokeStyle = 'rgba(174,233,255,0.95)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(0, m.kind.r * 0.95, m.kind.r * 1.5, m.kind.r * 0.42, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(220,248,255,0.6)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, m.kind.r * 0.95, m.kind.r * 1.85, m.kind.r * 0.54, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = 'rgba(174,233,255,0.20)';
      ctx.beginPath(); ctx.ellipse(0, m.kind.r * 0.95, m.kind.r * 1.5, m.kind.r * 0.42, 0, 0, 7); ctx.fill();
    }
    let body = m.kind.color;
    if (m.flash > 0.35) body = '#ffffff';
    else {
      const bg = ctx.createRadialGradient(-m.kind.r * 0.35, -m.kind.r * 0.7, 6, 0, 0, m.kind.r * 1.65);
      bg.addColorStop(0, lighten(m.kind.color, 34));
      bg.addColorStop(0.55, m.kind.color);
      bg.addColorStop(1, lighten(m.kind.color, -72));
      body = bg;
    }
    ({ swarm: drawSwarm, caster: drawCaster, brute: drawBrute,
       lunger: drawLunger, stalker: drawStalker })[m.kind.art](ctx, m, body, time);
    { // cast-bronze clapper bell at the throat: every foe is bell-metal kin
      const by = m.kind.r * 0.52;
      ctx.fillStyle = '#c9862e'; ctx.strokeStyle = '#140a06'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-9, by + 8); ctx.quadraticCurveTo(-8, by - 8, 0, by - 10);
      ctx.quadraticCurveTo(8, by - 8, 9, by + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5a3a10'; ctx.beginPath(); ctx.arc(0, by + 11, 3.4, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,200,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-3, by - 2, 5, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
    }
    if (isShadowed(state, m) && !(m.frozen > 0)) { // in shadow: veil + crescent, half damage
      ctx.fillStyle = 'rgba(16,14,44,0.34)';
      ctx.beginPath(); ctx.ellipse(0, -4, m.kind.r * 1.12, m.kind.r * 1.28, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#cfd8ff';
      ctx.beginPath(); ctx.arc(m.kind.r * 0.72, -m.kind.r - 16, 11, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(30,26,64,0.95)';
      ctx.beginPath(); ctx.arc(m.kind.r * 0.72 + 6, -m.kind.r - 19, 9.5, 0, 7); ctx.fill();
    }
    for (let i = 0; i < 18; i++) {
      const a2 = i * 2.399, rr2 = m.kind.r * (0.25 + (i * 37 % 60) / 100);
      ctx.fillStyle = i % 2 ? 'rgba(255,240,215,0.13)' : 'rgba(8,6,14,0.20)';
      ctx.beginPath();
      ctx.ellipse(Math.cos(a2) * rr2, -4 + Math.sin(a2) * rr2 * 0.92, 4.2, 2.6, a2, 0, 7);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,214,150,0.98)'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(0, -4, m.kind.r * 0.94, Math.PI * 1.08, Math.PI * 1.62); ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,215,0.34)';
    ctx.beginPath(); ctx.ellipse(-m.kind.r * 0.34, -m.kind.r * 0.58, m.kind.r * 0.36, m.kind.r * 0.2, -0.6, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(10,6,10,0.28)';
    ctx.beginPath(); ctx.ellipse(m.kind.r * 0.3, m.kind.r * 0.55, m.kind.r * 0.5, m.kind.r * 0.3, -0.5, 0, 7); ctx.fill();
    if (m.slow > 0 && !(m.frozen > 0)) {       // frost shell (slowed)
      ctx.strokeStyle = 'rgba(174,233,255,0.9)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, -6, m.kind.r + 7, 0, 7); ctx.stroke();
    }
    if (m.frozen > 0) { // TOLL-FROZEN: solid ice shell, icicles, pale wash
      ctx.fillStyle = 'rgba(190,238,255,0.42)';
      ctx.strokeStyle = 'rgba(230,252,255,0.95)'; ctx.lineWidth = 4;
      ctx.beginPath();
      const fr = m.kind.r + 13;
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2 - Math.PI / 2, rr = fr * (i % 2 ? 0.88 : 1.06);
        const px = Math.cos(a) * rr, py = -8 + Math.sin(a) * rr * 1.12;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(235,252,255,0.9)';
      for (const ix of [-0.6, -0.25, 0.15, 0.55]) { // icicles
        ctx.beginPath();
        ctx.moveTo(ix * fr - 6, fr * 0.72); ctx.lineTo(ix * fr + 6, fr * 0.72);
        ctx.lineTo(ix * fr, fr * 0.72 + 24); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; // snowflake crown
        ctx.beginPath();
        ctx.moveTo(-Math.cos(a) * 13, -fr - 26 - Math.sin(a) * 13);
        ctx.lineTo(Math.cos(a) * 13, -fr - 26 + Math.sin(a) * 13); ctx.stroke(); }
    }
    ctx.restore();
    drawHpPips(ctx, m);
  }
}

function drawHpPips(ctx, m) {
  const w = Math.max(52, m.kind.r * 1.55), x = m.x - w / 2, y = m.y + m.kind.r * 1.22 + 14;
  ctx.save();
  ctx.fillStyle = 'rgba(8,12,28,0.9)'; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, 10, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = m.hp / m.maxHp <= 0.3 ? '#ff5f4d' : '#7ee08a';
  ctx.beginPath(); ctx.roundRect(x + 2, y + 2, (w - 4) * Math.max(0.04, m.hp / m.maxHp), 6, 3); ctx.fill();
  ctx.restore();
}

function eyes(ctx, dx, dy, r, color) {
  ctx.fillStyle = color || '#ffffff';
  ctx.beginPath(); ctx.arc(-dx, dy, r, 0, 7); ctx.arc(dx, dy, r, 0, 7); ctx.fill();
  ctx.fillStyle = '#0a0f22';
  ctx.beginPath(); ctx.arc(-dx, dy, r * 0.45, 0, 7); ctx.arc(dx, dy, r * 0.45, 0, 7); ctx.fill();
}

function drawSwarm(ctx, m, body, time) {       // small round pup, big teeth
  ctx.fillStyle = body; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#dff7ef';                   // ears
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 14, -20); ctx.lineTo(s * 30, -40); ctx.lineTo(s * 32, -14);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  eyes(ctx, 10, -8, 6.5);
  ctx.fillStyle = '#ffffff';                   // teeth
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 11 - 5, 8); ctx.lineTo(i * 11 + 5, 8); ctx.lineTo(i * 11, 20);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 4, 16, 0.25, Math.PI - 0.25); ctx.stroke();
  feet(ctx, 16, 26, time, m.phase);
}

function drawCaster(ctx, m, body, time) {      // tall hooded cantor + staff
  ctx.fillStyle = body; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.quadraticCurveTo(30, -50, 32, 6);
  ctx.quadraticCurveTo(34, 36, 24, 50);
  ctx.lineTo(8, 40); ctx.lineTo(-6, 52); ctx.lineTo(-22, 50);
  ctx.quadraticCurveTo(-34, 30, -32, 2);
  ctx.quadraticCurveTo(-30, -50, 0, -58);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#17102e';                   // hood void
  ctx.beginPath(); ctx.ellipse(0, -34, 19, 22, 0, 0, 7); ctx.fill();
  eyes(ctx, 8, -36, 4.5, '#d9c8ff');
  ctx.strokeStyle = '#8a97b8'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(34, 44); ctx.lineTo(46, -52); ctx.stroke();
  const charge = m.telegraph || 0;             // orb grows as cast charges
  const orbR = 8 + charge * 7 + Math.sin(time * 7) * 2;
  const grad = ctx.createRadialGradient(48, -62, 2, 48, -62, orbR + 14);
  grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.45, '#b794ff'); grad.addColorStop(1, 'rgba(122,95,208,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(48, -62, orbR + 14, 0, 7); ctx.fill();
  ctx.fillStyle = '#e6dcff'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(48, -62, orbR, 0, 7); ctx.fill(); ctx.stroke();
}

function drawBrute(ctx, m, body, time) {       // wide sump brute, huge fists
  ctx.fillStyle = body; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(0, 2, 54, 50, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8e2cc'; ctx.strokeStyle = '#140a06'; ctx.lineWidth = 3.5;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 30, -42); ctx.quadraticCurveTo(s * 58, -58, s * 62, -84);
    ctx.quadraticCurveTo(s * 44, -66, s * 40, -44); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(10,16,28,0.55)'; ctx.lineWidth = 3.5;
  for (const [px, py, pr] of [[-30, -18, 17], [28, -22, 15], [-8, -34, 14], [36, 8, 13], [-38, 10, 13]]) {
    ctx.beginPath(); ctx.arc(px, py, pr, Math.PI * 0.9, Math.PI * 2.05); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(223,247,239,0.22)';    // belly plate
  ctx.beginPath(); ctx.ellipse(0, 18, 32, 28, 0, 0, 7); ctx.fill();
  for (const s of [-1, 1]) {                   // fists
    ctx.fillStyle = body; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(s * 56, 30 + Math.sin(time * 4 + m.phase) * 4, 20, 0, 7);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(10,15,34,0.6)'; ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(s * 56 + i * 9, 18); ctx.lineTo(s * 56 + i * 9, 34); ctx.stroke();
    }
  }
  eyes(ctx, 15, -24, 7);
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-24, -38); ctx.lineTo(-6, -30); ctx.stroke();  // angry brows
  ctx.beginPath(); ctx.moveTo(24, -38); ctx.lineTo(6, -30); ctx.stroke();
  ctx.fillStyle = '#ffffff';                   // underbite tusks
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 16 - 5, 2); ctx.lineTo(s * 16 + 5, 2); ctx.lineTo(s * 16, -14);
    ctx.closePath(); ctx.fill();
  }
  feet(ctx, 28, 50, time, m.phase);
}

function drawLunger(ctx, m, body, time) {      // spiky thorn skitter
  ctx.fillStyle = body; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 4;
  for (let i = 0; i < 9; i++) {                // thorn ring
    const a = i / 9 * Math.PI * 2 + Math.sin(time * 3 + m.phase) * 0.08;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 22, Math.sin(a) * 22 - 4);
    ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44 - 4);
    ctx.lineTo(Math.cos(a + 0.5) * 22, Math.sin(a + 0.5) * 22 - 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(0, -4, 27, 0, 7); ctx.fill(); ctx.stroke();
  eyes(ctx, 10, -12, 6);
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(0, 2, 13, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 9 - 4, 7); ctx.lineTo(i * 9 + 4, 7); ctx.lineTo(i * 9, 16);
    ctx.closePath(); ctx.fill();
  }
  feet(ctx, 18, 28, time, m.phase);
}

function drawStalker(ctx, m, body, time) {     // hooded umbra, crescent blade
  ctx.fillStyle = body; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.quadraticCurveTo(34, -44, 34, 8);
  ctx.quadraticCurveTo(34, 38, 22, 50);
  ctx.lineTo(6, 40); ctx.lineTo(-8, 52); ctx.lineTo(-24, 50);
  ctx.quadraticCurveTo(-36, 34, -34, 4);
  ctx.quadraticCurveTo(-34, -44, 0, -52);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#16404f';
  ctx.beginPath(); ctx.ellipse(0, -28, 20, 23, 0, 0, 7); ctx.fill();
  eyes(ctx, 9, -30, 6, '#b8f1e8');
  ctx.strokeStyle = '#dff7ef'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(44, 6, 26, -1.2, 1.5); ctx.stroke();
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(44, 6, 30, -1.2, 1.5); ctx.stroke();
}

function feet(ctx, dx, y, time, phase) {
  ctx.fillStyle = '#0a0f22';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(s * dx, y + Math.max(0, Math.sin(time * 9 + phase + (s > 0 ? 3.14 : 0))) * -4, 11, 6, 0, 0, 7);
    ctx.fill();
  }
}

function lighten(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = v => Math.max(0, Math.min(255, v + amt));
  return 'rgb(' + c(n >> 16 & 255) + ',' + c(n >> 8 & 255) + ',' + c(n & 255) + ')';
}
