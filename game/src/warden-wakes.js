// warden-wakes.js — at BELL 9/9 the giant bell cracks, a shockwave rolls
// out, and the Warden (~2.5x a monster, ember eyes) enters through the
// north-east arch and hunts the hero. The stair becomes escape pressure:
// descend/escape past it to win, or it (or HP 0) ends the run.
export function wakeWarden(state) {
  state.warden = { x: 820, y: 235, r: 62, hp: 320, speed: 86, awake: true, enterT: 0 };
  state.shockwave = { x: 596, y: 205, r: 30, t: 1 };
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
  const w = state.warden || { x: 772, y: 252, r: 62, awake: false, enterT: 0 };
  const scale = w.awake ? 0.75 + w.enterT * 0.45 : 1;
  ctx.save();
  ctx.translate(w.x, w.y + Math.sin(time * 1.6) * 4);
  ctx.scale(scale, scale);
  // shadow pool
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath(); ctx.ellipse(0, 86, 66, 16, 0, 0, 7); ctx.fill();
  // cloak bulk
  const grad = ctx.createLinearGradient(0, -95, 0, 90);
  grad.addColorStop(0, w.awake ? '#2a1638' : '#141b30');
  grad.addColorStop(1, '#070a18');
  ctx.fillStyle = grad;
  ctx.strokeStyle = w.awake ? '#e34fd0' : 'rgba(184,241,232,0.4)';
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
  // hood void + ember eyes
  ctx.fillStyle = '#03050d';
  ctx.beginPath(); ctx.ellipse(0, -58, 34, 38, 0, 0, 7); ctx.fill();
  const glow = w.awake ? 1 : 0.75 + Math.sin(time * 2.4) * 0.25;
  for (const ex of [-14, 14]) {
    ctx.fillStyle = 'rgba(255,122,40,' + glow + ')';
    ctx.beginPath(); ctx.arc(ex, -62, w.awake ? 7 : 5.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.arc(ex, -62, 2.4, 0, 7); ctx.fill();
  }
  // long arms with claws when awake
  if (w.awake) {
    ctx.strokeStyle = '#1c1130'; ctx.lineWidth = 17; ctx.lineCap = 'round';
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
      ctx.strokeStyle = '#1c1130'; ctx.lineWidth = 17;
    }
  }
  ctx.restore();
  if (!w.awake) {
    // nameplate under the arch: the boss is NAMED on the cover, not a blob
    ctx.save();
    ctx.fillStyle = 'rgba(8,12,28,0.94)';
    ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(680, 334, 184, 38, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffdf9e';
    ctx.font = '900 25px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('THE WARDEN', 772, 354);
    ctx.restore();
  }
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
