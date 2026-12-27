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
  state.tollLightT = 2.5; // toll flare: lantern pool widens, shades exposed
  for (const m of state.monsters || []) if (m.hp > 0 && m.kind.trait !== 'freezeProof')
    m.frozen = Math.max(m.frozen || 0, m.kind.trait === 'freezeResist' ? 0.45 : 1.2);
  if (state.bell > 5 && state.bell < BELL_MAX) state.bellDebt = (state.bellDebt || 0) + 1;
  state.lastRingWhy = why;
  return state.bell;
}

export function drawBellCounter(ctx, state) {
  // polish22: BELL readout merged into the single slim top strip
  // (hud-health-inventory drawHealthPlate) — no stacked centre panel.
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
  // polish19 declutter: DEBT line merged into the HP plate (one status
  // block); full ambush text stays on the map small. No separate pill.
}
