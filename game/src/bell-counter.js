// bell-counter.js — the priced decision made giant: loud relic doors ring
// the dungeon bell toward 9/9, and at 9/9 the Warden wakes and hunts you.
// Palette (all art drawn in code, no external assets): ink-blue #14213d room,
// amber #ffb340 lantern/pips/frames only, bone-cyan #b8f1e8 highlights,
// hero warm #ffdf9e core, monsters cool hues with pale rims.
// Pace constants: hero 235 px/s, swing windup 70ms active 130ms recovery
// 210ms, dash 150ms with 220ms i-frames, monster hit-stun 180ms.
export const BELL_MAX = 9;
export const HERO_SPEED_PX_S = 235;
export const SWING_WINDUP_MS = 70, SWING_ACTIVE_MS = 130, SWING_RECOVERY_MS = 210;
export const DASH_MS = 150, DASH_IFRAMES_MS = 220, HIT_STUN_MS = 180;

export function wardenThreshold(bell) { return bell >= BELL_MAX; }

export function ringBell(state, why) {
  state.bell = Math.min(BELL_MAX, state.bell + 1);
  state.bellFlash = 1;
  for (const m of state.monsters || []) if (m.hp > 0) m.frozen = Math.max(m.frozen || 0, 1.2);
  if (state.bell > 5 && state.bell < BELL_MAX) state.bellDebt = (state.bellDebt || 0) + 1;
  state.lastRingWhy = why;
  return state.bell;
}

export function drawBellCounter(ctx, state) {
  const x = 344, y = 10, w = 336, h = 68;
  ctx.save();
  ctx.fillStyle = 'rgba(8,12,28,0.97)';
  ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffdf9e';
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('BELL ' + state.bell + '/9', x + 16, y + 24);
  ctx.fillStyle = state.bell >= 9 ? '#ffb340' : '#ffdf9e';
  ctx.font = '900 ' + (state.tollCharge > 0 ? 15 : 19) + 'px system-ui, sans-serif';
  const left = 9 - state.bell;
  ctx.fillText(state.bell >= 9 ? 'WARDEN AWAKE!' : left + (left === 1 ? ' RING' : ' RINGS') +
    (state.tollCharge > 0 ? ' TO WAKE HIM · TOLL +' + 6 * state.tollCharge : ' TO WAKE THE WARDEN'), x + 18, y + 52);
  for (let i = 0; i < 9; i++) {
    const px = x + w - 56 + (i % 3) * 24;
    const py = y + 16 + Math.floor(i / 3) * 21;
    ctx.beginPath();
    ctx.moveTo(px, py - 11); ctx.lineTo(px + 9, py + 7); ctx.lineTo(px - 9, py + 7);
    ctx.closePath();
    if (i < state.bell) {
      ctx.fillStyle = '#ffb340'; ctx.fill();
      ctx.fillStyle = '#fff3cf';
      ctx.beginPath(); ctx.arc(px, py - 1, 3.2, 0, 7); ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(255,179,64,0.6)'; ctx.lineWidth = 2.2; ctx.stroke();
    }
  }
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBellDebt(ctx, state) {
  const debt = state.bellDebt || 0;
  if (debt <= 0) return;
  const x = 784, y = 76, w = 228, h = 40;
  ctx.save();
  ctx.fillStyle = 'rgba(10,10,26,0.92)';
  ctx.strokeStyle = 'rgba(227,140,255,0.85)'; ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, h, 12); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff'; ctx.font = '900 14px system-ui, sans-serif';
  ctx.fillText('DEBT ' + debt + ' below: ambush +30% HP', x + 12, y + 21);
  ctx.restore();
}
