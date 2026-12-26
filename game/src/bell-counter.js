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
  state.lastRingWhy = why;
  return state.bell;
}

// Giant counter plate (352,14,320,96): BELL 7/9 numerals, 9 ember pips
// grouped 3+3+3, sublabel WARDEN WAKES AT 9/9. Never bare 7/9, never red.
export function drawBellCounter(ctx, state) {
  const x = 320, y = 12, w = 384, h = 84;
  ctx.save();
  ctx.fillStyle = 'rgba(8,12,28,0.97)';
  ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffdf9e';
  ctx.font = '900 48px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('BELL ' + state.bell + '/9', x + 16, y + 31);
  ctx.fillStyle = state.bell >= 9 ? '#ffb340' : '#ffdf9e';
  ctx.font = '900 21px system-ui, sans-serif';
  const left = 9 - state.bell;
  ctx.fillText(state.bell >= 9 ? 'WARDEN AWAKE!' : left + (left === 1 ? ' RING' : ' RINGS') + ' TO WAKE THE WARDEN', x + 18, y + 66);
  // 9 ember pips as a 3+3+3 grid at the plate's right edge, lit = rung
  for (let i = 0; i < 9; i++) {
    const px = x + w - 56 + (i % 3) * 24;
    const py = y + 20 + Math.floor(i / 3) * 24;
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
