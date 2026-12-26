// warden-wakes.js — at BELL 9/9 the giant bell cracks, a shockwave rolls
// out, and the Warden (~2.5x a monster, ember eyes) enters through the
// north-east arch and hunts the hero. The stair becomes escape pressure:
// descend/escape past it to win, or it (or HP 0) ends the run.
export function wakeWarden(state) {
  state.warden = { x: 820, y: 235, r: 62, hp: 320, speed: 86, awake: true, enterT: 0 };
  state.shockwave = { x: 530, y: 205, r: 30, t: 1 };
  state.shake = 9;
}

export function updateWarden(state, dt) {
  const w = state.warden;
  if (state.shockwave) {
    state.shockwave.r += 620 * dt;
    state.shockwave.t -= dt * 1.4;
    if (state.shockwave.t <= 0) state.shockwave = null;
  }
  if (!w || !w.awake || state.over) return;
  w.enterT = Math.min(1, w.enterT + dt * 0.7);
  const hero = state.hero;
  const dx = hero.x - w.x, dy = hero.y - w.y, d = Math.hypot(dx, dy) || 1;
  const pause = state.inventory.some(r => r.id === 'second-bell') && state.time - state.wokeAt < 4;
  if (!pause && w.enterT > 0.35) {
    w.x += dx / d * w.speed * dt;
    w.y += dy / d * w.speed * dt;
  }
  if (d < w.r + 30 && hero.iframes <= 0) {
    hero.hp -= 22; hero.iframes = 0.9; hero.flash = 1; state.shake = 10;
    if (hero.hp <= 0) { hero.hp = 0; state.over = true; state.won = false; state.deathCause = 'the Warden'; }
  }
}

// Silhouette behind/through the arch: dark hooded bulk, ember eyes,
// bell-shaped crown. Before waking it looms as threat, not boss fight.
export function drawWarden(ctx, state, time) {
  const w = state.warden || { x: 752, y: 262, r: 62, awake: false, enterT: 0 };
  const scale = w.awake ? 0.85 + w.enterT * 0.35 : 1.02;
  ctx.save();
  // bell-glow halo: warm crown light against the cold arch shadow
  const halo = ctx.createRadialGradient(w.x, w.y - 90 * scale, 8, w.x, w.y - 90 * scale, 190 * scale);
  halo.addColorStop(0, w.awake ? 'rgba(255,190,90,0.42)' : 'rgba(255,190,90,0.26)');
  halo.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(w.x, w.y - 90 * scale, 190 * scale, 0, 7); ctx.fill();
  ctx.translate(w.x, w.y + Math.sin(time * 1.6) * 4);
  ctx.scale(scale, scale);
  // shadow pool
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath(); ctx.ellipse(0, 86, 66, 16, 0, 0, 7); ctx.fill();
  // cloak bulk
  const grad = ctx.createLinearGradient(0, -95, 0, 90);
  grad.addColorStop(0, w.awake ? '#6e3a8c' : '#4a3a7c');
  grad.addColorStop(0.55, '#34245e');
  grad.addColorStop(1, '#181030');
  ctx.fillStyle = grad;
  ctx.strokeStyle = w.awake ? 'rgba(227,79,208,0.9)' : 'rgba(16,8,28,0.95)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -98);
  ctx.quadraticCurveTo(58, -84, 62, -10);
  ctx.quadraticCurveTo(66, 52, 48, 88);
  ctx.lineTo(28, 74); ctx.lineTo(10, 90); ctx.lineTo(-8, 74); ctx.lineTo(-28, 90); ctx.lineTo(-48, 88);
  ctx.quadraticCurveTo(-66, 52, -62, -10);
  ctx.quadraticCurveTo(-58, -84, 0, -98);
  ctx.fill(); ctx.stroke();
  // bell crown
  ctx.fillStyle = w.awake ? '#ffb340' : '#6b5a33';
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -128);
  ctx.quadraticCurveTo(26, -124, 28, -102);
  ctx.lineTo(36, -92); ctx.lineTo(-36, -92); ctx.lineTo(-28, -102);
  ctx.quadraticCurveTo(-26, -124, 0, -128);
  ctx.fill(); ctx.stroke();
  // robe shading: lit left fold + magenta rim (never a dark blob)
  ctx.strokeStyle = 'rgba(255,170,240,0.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-56, -58); ctx.quadraticCurveTo(-64, 10, -48, 82); ctx.stroke();
  ctx.strokeStyle = 'rgba(184,241,232,0.5)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(56, -58); ctx.quadraticCurveTo(64, 10, 48, 82); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.ellipse(-24, -6, 18, 62, 0.18, 0, 7); ctx.fill();
  // cloak folds + worn speckle: shaded cloth, not flat purple
  ctx.strokeStyle = 'rgba(10,6,24,0.6)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const fx of [-38, -16, 14, 38]) {
    ctx.beginPath(); ctx.moveTo(fx * 0.6, -30);
    ctx.quadraticCurveTo(fx, 26, fx * 1.1, 82); ctx.stroke();
  }
  for (let i = 0; i < 22; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(220,180,255,0.13)' : 'rgba(6,4,16,0.25)';
    ctx.beginPath();
    ctx.ellipse(Math.sin(i * 41.3) * 46, -40 + (i * 53 % 118), 4.5, 2.8, 0.5, 0, 7);
    ctx.fill();
  }
  // pale bell-mask face with horns: readable face, not a void
  ctx.strokeStyle = '#e8e2cc'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 26, -88);
    ctx.quadraticCurveTo(s * 58, -104, s * 62, -138); ctx.stroke(); }
  ctx.fillStyle = '#e8e2cc'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, -58, 31, 38, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(120,90,160,0.35)';
  ctx.beginPath(); ctx.ellipse(12, -52, 15, 30, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(70,52,40,0.75)'; ctx.lineWidth = 2.2; // mask cracks
  ctx.beginPath(); ctx.moveTo(8, -92); ctx.lineTo(3, -74); ctx.lineTo(10, -60);
  ctx.moveTo(-16, -84); ctx.lineTo(-11, -68); ctx.stroke();
  // fanged grin carved in the mask
  ctx.strokeStyle = '#241243'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, -38, 17, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (const fx of [-11, 0, 11]) { ctx.beginPath(); ctx.moveTo(fx - 4, -30); ctx.lineTo(fx + 4, -30); ctx.lineTo(fx, -18); ctx.closePath(); ctx.fill(); }
  const glow = w.awake ? 1 : 0.75 + Math.sin(time * 2.4) * 0.25;
  for (const ex of [-14, 14]) {
    ctx.fillStyle = 'rgba(255,90,30,' + glow + ')';
    ctx.beginPath(); ctx.arc(ex, -62, w.awake ? 7 : 5.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.arc(ex, -62, 2.4, 0, 7); ctx.fill();
  }
  // one claw raised even asleep: half-risen, about to slam
  if (!w.awake) {
    ctx.strokeStyle = '#5c3a86'; ctx.lineWidth = 19; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-52, -20);
    ctx.quadraticCurveTo(-102, -52, -92, -92);
    ctx.stroke();
    ctx.strokeStyle = '#b8f1e8'; ctx.lineWidth = 4.5;
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.moveTo(-92 + c * 10, -92);
      ctx.lineTo(-98 + c * 15, -114);
      ctx.stroke();
    }
  }
  // long claw arms always visible (lit sleeves, pale claws)
  if (true) {
    ctx.strokeStyle = '#4a2c6e'; ctx.lineWidth = 19; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 52, -20);
      ctx.quadraticCurveTo(s * 92, 18, s * 84, 62);
      ctx.stroke();
      ctx.strokeStyle = '#b8f1e8'; ctx.lineWidth = 4;
      for (let c = -1; c <= 1; c++) {
        ctx.beginPath();
        ctx.moveTo(s * 84 + c * 9, 62);
        ctx.lineTo(s * 88 + c * 13, 84);
        ctx.stroke();
      }
      ctx.strokeStyle = '#4a2c6e'; ctx.lineWidth = 19;
    }
  }
  ctx.restore();
  if (state.shockwave) {
    const s = state.shockwave;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,179,64,' + Math.max(0, s.t) + ')';
    ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,' + Math.max(0, s.t * 0.8) + ')';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 0.86, 0, 7); ctx.stroke();
    ctx.restore();
  }
}

// Slam telegraph: from BELL 7/9 the Warden's next slam is already marked
// on the floor around the hero — dashed amber ring + shrinking inner ring,
// so the loss clock has a shape in the room, not just a number on a plate.
export function drawSlamTelegraph(ctx, state, time) {
  if (!state.warden && state.bell < 7) return;
  const { x, y } = state.hero;
  ctx.save();
  const pulse = 0.65 + Math.sin(time * 6) * 0.3;
  ctx.strokeStyle = 'rgba(255,95,77,' + pulse + ')';
  ctx.lineWidth = 6; ctx.setLineDash([16, 11]);
  ctx.beginPath(); ctx.ellipse(x, y + 46, 120, 38, 0, 0, 7); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(255,179,64,' + pulse * 0.8 + ')';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(x, y + 46, 74, 24, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = 'rgba(255,95,77,0.15)';
  ctx.beginPath(); ctx.ellipse(x, y + 46, 120, 38, 0, 0, 7); ctx.fill();
  ctx.restore();
}

// Boss HP bar over the awake Warden, named, so the boss small proves a
// boss fight with a health pool — not another room with a bigger blob.
export function drawWardenHp(ctx, state) {
  const w = state.warden;
  if (!w || !w.awake) return;
  const bw = 260, x = Math.max(16, Math.min(1024 - bw - 16, w.x - bw / 2)), y = Math.max(104, w.y - 196);
  ctx.save();
  ctx.fillStyle = 'rgba(8,12,28,0.94)';
  ctx.strokeStyle = '#e34fd0'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, bw, 46, 11); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffb3ec';
  ctx.font = '900 19px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('THE WARDEN', x + 14, y + 15);
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'right';
  ctx.fillText(Math.ceil(w.hp) + '/320', x + bw - 14, y + 15);
  ctx.fillStyle = '#2a1638';
  ctx.beginPath(); ctx.roundRect(x + 12, y + 27, bw - 24, 11, 5); ctx.fill();
  ctx.fillStyle = '#e34fd0';
  ctx.beginPath(); ctx.roundRect(x + 12, y + 27, (bw - 24) * Math.max(0, w.hp / 320), 11, 5); ctx.fill();
  ctx.restore();
}
