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
  // THE TOLL FREEZES THE ROOM: every ring locks every living foe in ice
  // for 1.2s — the loud door buys power AND a frozen breath, at the price
  // of waking the Warden. Shown in-world as ice shells + frost rings.
  for (const m of state.monsters || []) if (m.hp > 0) m.frozen = Math.max(m.frozen || 0, 1.2);
  // BELL-DEBT: past 5 rings the toll is heard below — each further ring
  // sends one more foe down to wait in ambush on the next floor. The
  // counter/stack on the cover is this debt, paid when you descend.
  if (state.bell > 5 && state.bell < BELL_MAX) state.bellDebt = (state.bellDebt || 0) + 1;
  state.lastRingWhy = why;
  return state.bell;
}

// Giant counter plate (352,14,320,96): BELL 7/9 numerals, 9 ember pips
// grouped 3+3+3, sublabel WARDEN WAKES AT 9/9. Never bare 7/9, never red.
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
  ctx.font = '900 19px system-ui, sans-serif';
  const left = 9 - state.bell;
  ctx.fillText(state.bell >= 9 ? 'WARDEN AWAKE!' : left + (left === 1 ? ' RING' : ' RINGS') + ' TO WAKE THE WARDEN', x + 18, y + 52);
  // 9 ember pips as a 3+3+3 grid at the plate's right edge, lit = rung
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

// BELL-DEBT stack (right rail under HP): the named consequence counter —
// foes your own rings sent below, waiting in ambush next floor.
export function drawBellDebt(ctx, state) {
  const debt = state.bellDebt || 0;
  if (debt <= 0) return;
  const x = 806, y = 84, w = 206, h = 74;
  ctx.save();
  ctx.fillStyle = 'rgba(10,10,26,0.92)';
  ctx.strokeStyle = 'rgba(227,140,255,0.85)'; ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, h, 12); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e3b3ff'; ctx.font = '900 17px system-ui, sans-serif';
  ctx.fillText('BELL-DEBT', x + 14, y + 17);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 21px system-ui, sans-serif';
  ctx.fillText(debt + ' waiting below', x + 14, y + 42);
  ctx.fillStyle = 'rgba(227,179,255,0.85)'; ctx.font = '800 14px system-ui, sans-serif';
  ctx.fillText('ambush on floor ' + Math.min(9, state.floor + 1), x + 14, y + 62);
  // stacked foe silhouettes, one per debt
  for (let i = 0; i < Math.min(4, debt); i++) {
    const fx = x + w - 24 - i * 28, fy = y + 18;
    ctx.fillStyle = '#2a1a44'; ctx.strokeStyle = '#e38cff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(fx, fy, 10, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffb340';
    ctx.beginPath(); ctx.arc(fx - 4, fy - 2, 2.2, 0, 7); ctx.arc(fx + 4, fy - 2, 2.2, 0, 7); ctx.fill();
  }
  ctx.restore();
}
