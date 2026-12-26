// door-choice.js — every room offers the same priced decision, readable in
// a still: a LOUD door (relic beyond, +1 ring toward the Warden) and a
// QUIET door (scraps, no ring). Tags are icon-first plates >=150x56 so the
// icon+number survives at 384 wide even when the words die.
import { roundRect } from './bell-counter.js';

// Second priced system, interlocked with the bell: quiet-door scraps buy
// SILENCE — 12 scraps muffle the bell by 1 ring (key G), 10 heal (key F).
// Both door tags print their price AND what the price buys, on the choice.
export const SILENCE_COST_SCRAPS = 12;
export function priceLoudDoor(relic) {
  return { kind: 'loud', rings: 1, relic, label: '+1 RING', sub: relic.name };
}
export function priceQuietDoor(floor) {
  return { kind: 'quiet', rings: 0, scraps: 3 + floor, label: 'QUIET +' + (3 + floor) + ' SCRAPS', sub: 'no ring' };
}

// Draw one priced arch label: small, ON the arch, price + next-door
// preview in two short lines. No floating callout boxes (polish7).
export function drawDoorTag(ctx, x, y, price, pulse, nextFoes) {
  const w = 196, h = 46;
  ctx.save();
  ctx.fillStyle = 'rgba(8,10,24,0.88)';
  ctx.strokeStyle = price.kind === 'loud' ? 'rgba(255,179,64,0.95)' : 'rgba(143,216,200,0.9)';
  ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, h, 10); ctx.fill(); ctx.stroke();
  if (price.kind === 'loud') drawBellIcon(ctx, x + 22, y + 23, 0.9, '#ffb340');
  else drawScrapIcon(ctx, x + 22, y + 23, 0.85, '#8fd8c8');
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff'; ctx.font = '900 17px system-ui, sans-serif';
  ctx.fillText(price.label, x + 42, y + 15);
  ctx.fillStyle = price.kind === 'loud' ? '#ffdf9e' : '#b8f1e8';
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.fillText(price.sub + (nextFoes ? ' · ' + nextFoes + ' foes' : ''), x + 42, y + 34);
  if (pulse) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
    roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 12); ctx.stroke();
  }
  ctx.restore();
  return { x, y, w, h };
}

export function drawBellIcon(ctx, cx, cy, s, color) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -15);
  ctx.quadraticCurveTo(11, -13, 12, 2);
  ctx.lineTo(16, 10); ctx.lineTo(-16, 10); ctx.lineTo(-12, 2);
  ctx.quadraticCurveTo(-11, -13, 0, -15);
  ctx.fill();
  ctx.beginPath(); ctx.arc(0, 15, 4.5, 0, 7); ctx.fill();
  ctx.fillRect(-2, -20, 4, 6);
  ctx.restore();
}

export function drawScrapIcon(ctx, cx, cy, s, color) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = color;
  for (let i = 0; i < 8; i++) {
    ctx.save(); ctx.rotate(i * Math.PI / 4);
    ctx.fillRect(-3, -17, 6, 9); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill();
  ctx.restore();
}
