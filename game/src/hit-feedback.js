// hit-feedback.js — swing shape, impact star, damage numbers, reticle,
// telegraph chip with live TOLL stack pips.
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
    const grad = ctx.createRadialGradient(0, 0, 20, 0, 0, s.reach);
    grad.addColorStop(0, hexA(s.color, 0.10));
    grad.addColorStop(0.75, hexA(s.color, 0.36 * (1 - p * 0.45)));
    grad.addColorStop(1, hexA(s.color, 0.05));
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.arc(0, 0, s.reach, s.angle - s.arc / 2, sweep);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, s.reach * 0.86, Math.max(s.angle - s.arc / 2, sweep - 0.85), sweep); ctx.stroke();
    ctx.strokeStyle = hexA(s.color, 0.95); ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, 0, s.reach * 0.7, Math.max(s.angle - s.arc / 2, sweep - 0.7), sweep); ctx.stroke();
    for (const [rr, aa, ww] of [[0.94, 0.82, 8], [0.80, 0.62, 6], [0.64, 0.45, 5]]) {
      ctx.strokeStyle = 'rgba(10,40,60,' + (aa * 0.55) + ')'; ctx.lineWidth = ww + 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, s.reach * rr, sweep - 0.95, sweep); ctx.stroke();
      ctx.strokeStyle = 'rgba(110,225,255,' + aa + ')'; ctx.lineWidth = ww;
      ctx.beginPath(); ctx.arc(0, 0, s.reach * rr, sweep - 0.95, sweep); ctx.stroke();
    }
    ctx.strokeStyle = hexA(s.color, 0.95);
    ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(Math.cos(sweep) * 44, Math.sin(sweep) * 44);
    ctx.lineTo(Math.cos(sweep) * s.reach, Math.sin(sweep) * s.reach);
    ctx.stroke();
    if (s.shape === 'cone') {                 // frost shards inside cone
      ctx.fillStyle = 'rgba(235,250,255,0.65)';
      for (let i = 0; i < 6; i++) {
        const a = s.angle - s.arc / 2 + (i / 6) * s.arc * Math.min(1, p * 1.3);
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

export function drawPullRing(ctx, state) {
  const p = state.pullFx; if (!p) return;
  ctx.save(); ctx.translate(p.x, p.y);
  for (const [rx, a, w] of [[86, 0.95, 6], [62, 0.7, 4.5], [40, 0.5, 3.5]]) {
    ctx.strokeStyle = 'rgba(255,190,40,' + a + ')'; ctx.lineWidth = w;
    ctx.beginPath(); ctx.ellipse(0, 30, rx, rx * 0.34, 0, 0, 7); ctx.stroke();
  }
  ctx.strokeStyle = '#8a5a00'; ctx.fillStyle = '#8a5a00'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.4;
    const x1 = Math.cos(a) * 100, y1 = 30 + Math.sin(a) * 34, x2 = Math.cos(a) * 68, y2 = 30 + Math.sin(a) * 23;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x2, y2, 5, 0, 7); ctx.fill(); }
  ctx.restore();
  const hx = state.hero.x, hy = state.hero.y - 6;
  for (let i = 0; i < 6; i++) {
    const t = 0.10 + i * 0.15;
    const x = p.x + (hx - p.x) * t, y = p.y - 10 + (hy - p.y) * t - Math.sin(t * Math.PI) * 26;
    ctx.save();
    ctx.fillStyle = '#ffd94d'; ctx.strokeStyle = '#7a4c00'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, 11 - t * 4, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(x - 2.5, y - 2.5, 2.4, 0, 7); ctx.fill();
    ctx.restore();
  }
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
    ctx.font = '900 ' + (f.crit ? 42 : 34) + 'px system-ui, sans-serif';
    ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(20,16,8,0.92)';
    const y = f.y - p * 30;
    const label = f.crit ? '-' + f.text + ' CRIT!' : '-' + f.text;
    ctx.save(); if (f.crit) { ctx.translate(f.x, y); ctx.rotate(-0.06); ctx.translate(-f.x, -y); }
    ctx.strokeText(label, f.x, y);
    ctx.fillStyle = f.crit ? '#ffb400' : '#ffffff';
    ctx.fillText(label, f.x, y); ctx.restore();
    if (f.crit && f.anchorY) { // anchored crit: chevron points at the struck foe
      ctx.fillStyle = '#ffb400'; ctx.strokeStyle = 'rgba(20,16,8,0.92)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(f.x - 13, y + 12); ctx.lineTo(f.x + 13, y + 12);
      ctx.lineTo(f.x, Math.min(f.anchorY, y + 34)); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (f.name) {
      ctx.font = '900 16px system-ui, sans-serif';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,16,8,0.9)';
      ctx.strokeText(f.name, f.nameX || f.x, f.nameY || (f.y + 120));
      ctx.fillStyle = '#fff3cf';
      ctx.fillText(f.name, f.nameX || f.x, f.nameY || (f.y + 120));
    }
  }
  ctx.restore();
}

export function drawAimReticle(ctx, state) {
  const { x, y } = state.aim, h = state.hero;
  ctx.save();
  ctx.setLineDash([10, 8]); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(6,30,44,0.75)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(h.x + 34, h.y - 18); ctx.lineTo(x, y); ctx.stroke();
  ctx.strokeStyle = 'rgba(110,225,255,0.95)'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(h.x + 34, h.y - 18); ctx.lineTo(x, y); ctx.stroke();
  ctx.setLineDash([]);
  const r = 34, c = 14;
  for (const [lw, col] of [[9, 'rgba(6,30,44,0.9)'], [5, '#39d5f2']]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      ctx.beginPath();
      ctx.moveTo(x + sx * r, y + sy * (r - c)); ctx.lineTo(x + sx * r, y + sy * r);
      ctx.lineTo(x + sx * (r - c), y + sy * r); ctx.stroke();
    }
  }
  ctx.fillStyle = '#ffb340'; ctx.strokeStyle = 'rgba(6,30,44,0.9)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawPlayerMarker(ctx, state, time) {
  const h = state.hero;
  ctx.save();
  ctx.strokeStyle = 'rgba(6,30,44,0.9)'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.ellipse(h.x, h.y + 74, 70, 21, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#39d5f2'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(h.x, h.y + 74, 70, 21, 0, 0, 7); ctx.stroke();
  // polish19: player chevron cut (clutter); cyan ground ring alone marks the hero
  ctx.restore();
}

export function drawTelegraph(ctx, state) {
  let m = null;
  for (const c of state.monsters) if (c.hp > 0 && !c.frozen && c.telegraph > 0.55 &&
      (!m || c.telegraph > m.telegraph)) m = c;
  if (!m) return;
  const rate = m.kind.id === 'lunger' ? 1.8 : m.kind.id === 'caster' ? 1.4 : 1.2;
  const secs = Math.max(0.1, (1 - m.telegraph) / rate);
  const verb = { slam: 'SLAM', lunge: 'LUNGE', cast: 'BOLT', flank: 'STRIKE', chase: 'BITE' }[m.kind.intent] || 'STRIKE';
  ctx.save();
  ctx.strokeStyle = 'rgba(40,6,6,0.9)'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(m.x, m.y - m.kind.r - 34, 21, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#ff5f4d'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(m.x, m.y - m.kind.r - 34, 21, -Math.PI / 2,
    -Math.PI / 2 + m.telegraph * Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 17px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(secs.toFixed(1), m.x, m.y - m.kind.r - 33);
  const charge = state.tollCharge || 0; // live stack: pips + next-swing value
  const pips = '\u25cf'.repeat(charge) + '\u25cb'.repeat(3 - charge);
  // polish22: no chip panel — the telegraph lives in the world: a red
  // slam ring on the floor under the foe, the verb floating over it,
  // and the dodge payoff floating over the hero it threatens.
  ctx.strokeStyle = 'rgba(255,60,40,0.9)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(m.x, m.y + m.kind.r * 1.38, m.kind.r * 1.9, m.kind.r * 0.55, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = 'rgba(255,60,40,0.16)';
  ctx.beginPath(); ctx.ellipse(m.x, m.y + m.kind.r * 1.38, m.kind.r * 1.9 * m.telegraph, m.kind.r * 0.55 * m.telegraph, 0, 0, 7); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(30,4,4,0.92)';
  const slam = verb + ' -' + m.kind.dmg + '!';
  ctx.strokeText(slam, m.x, m.y - m.kind.r - 66);
  ctx.fillStyle = '#ff7a5c'; ctx.fillText(slam, m.x, m.y - m.kind.r - 66);
  const h = state.hero;
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(8,10,24,0.92)';
  const dodge = 'SHIFT dodge +1 TOLL ' + pips + (charge > 0 ? ' +' + 6 * charge + ' SWING' : '');
  ctx.strokeText(dodge, h.x - 30, h.y - 126);
  ctx.fillStyle = '#ffe9b8'; ctx.fillText(dodge, h.x - 30, h.y - 126);
  ctx.restore();
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
}
