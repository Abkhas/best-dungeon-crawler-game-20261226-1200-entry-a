// hit-feedback.js — attacks land where aimed and a still proves it:
// swing shape toward the cursor, impact star on contact, damage numbers
// >=28px, hit flash, knockback offset, aim reticle on the aim line.
export function drawSwing(ctx, state) {
  const hero = state.hero, s = state.swingFx;
  if (!s || s.t <= 0) return;
  const p = 1 - s.t / s.dur;                 // 0..1 through the swing
  ctx.save();
  ctx.translate(hero.x, hero.y - 18);
  if (s.shape === 'magnet') {
    ctx.strokeStyle = 'rgba(255,217,77,' + (0.85 * (1 - p)) + ')';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, 0, 40 + p * 180, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.6 * (1 - p)) + ')';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 30 + p * 150, 0, 7); ctx.stroke();
  } else {
    const sweep = s.angle - s.arc / 2 + s.arc * Math.min(1, p * 1.25);
    // filled cone/arc wedge, brightest at the leading edge
    const grad = ctx.createRadialGradient(0, 0, 20, 0, 0, s.reach);
    grad.addColorStop(0, hexA(s.color, 0.10));
    grad.addColorStop(0.75, hexA(s.color, 0.36 * (1 - p * 0.45)));
    grad.addColorStop(1, hexA(s.color, 0.05));
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.arc(0, 0, s.reach, s.angle - s.arc / 2, sweep);
    ctx.closePath(); ctx.fill();
    // bright crescent trail along the sweep edge (frozen mid-action)
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, s.reach * 0.86, Math.max(s.angle - s.arc / 2, sweep - 0.85), sweep); ctx.stroke();
    ctx.strokeStyle = hexA(s.color, 0.95); ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, 0, s.reach * 0.7, Math.max(s.angle - s.arc / 2, sweep - 0.7), sweep); ctx.stroke();
    ctx.strokeStyle = hexA(s.color, 0.95);
    ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(Math.cos(sweep) * 44, Math.sin(sweep) * 44);
    ctx.lineTo(Math.cos(sweep) * s.reach, Math.sin(sweep) * s.reach);
    ctx.stroke();
    if (s.shape === 'cone') {                 // frost shards inside cone
      ctx.fillStyle = 'rgba(235,250,255,0.85)';
      for (let i = 0; i < 9; i++) {
        const a = s.angle - s.arc / 2 + (i / 9) * s.arc * Math.min(1, p * 1.3);
        const r = 60 + ((i * 53) % 150);
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a);
        ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -5); ctx.lineTo(-8, 5); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
  }
  ctx.restore();
}

export function drawImpactStars(ctx, state) {
  for (const f of state.fx) {
    if (f.kind !== 'star') continue;
    const p = 1 - f.t / f.dur;
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(p * 0.7);
    ctx.fillStyle = 'rgba(255,243,207,' + (1 - p * 0.6) + ')';
    ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 9 : 21 * (1 + p * 0.5);
      const a = i * Math.PI / 5;
      i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // spark particles bursting off the hit
    ctx.strokeStyle = 'rgba(255,230,160,0.95)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + p * 1.4, r0 = 30 + p * 26, r1 = r0 + 20;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawDamageNumbers(ctx, state) {
  ctx.save(); ctx.textAlign = 'center';
  for (const f of state.fx) {
    if (f.kind !== 'dmg') continue;
    const p = 1 - f.t / f.dur;
    ctx.font = '900 ' + (f.crit ? 46 : 36) + 'px system-ui, sans-serif';
    ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(5,8,20,0.92)';
    const y = f.y - p * 34;
    const label = f.crit ? '-' + f.text + ' CRIT!' : '-' + f.text;
    ctx.save(); if (f.crit) { ctx.translate(f.x, y); ctx.rotate(-0.06); ctx.translate(-f.x, -y); }
    ctx.strokeText(label, f.x, y);
    ctx.fillStyle = f.crit ? '#ffd94d' : '#ffffff';
    ctx.fillText(label, f.x, y); ctx.restore();
  }
  ctx.restore();
}

export function drawAimReticle(ctx, state) {
  if (state.shotMode) { /* still shown: proves attacks land where aimed */ }
  const { x, y } = state.aim;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 24, y); ctx.lineTo(x - 8, y);
  ctx.moveTo(x + 8, y); ctx.lineTo(x + 24, y);
  ctx.moveTo(x, y - 24); ctx.lineTo(x, y - 8);
  ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 24);
  ctx.stroke();
  ctx.fillStyle = '#ffb340';
  ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fill();
  ctx.restore();
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
}
