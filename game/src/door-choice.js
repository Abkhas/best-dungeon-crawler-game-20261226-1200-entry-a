// door-choice.js — every room offers the same priced decision, readable in
// a still: a LOUD door (relic beyond, +1 ring toward the Warden) and a
// QUIET door (scraps, no ring). Tags are icon-first plates >=150x56 so the
// icon+number survives at 384 wide even when the words die.
import { roundRect } from './bell-counter.js';

export const SILENCE_COST_SCRAPS = 12;
export function priceLoudDoor(relic) {
  return { kind: 'loud', rings: 1, relic, label: '+1 RING', sub: relic.name + ' · gated' };
}
export function priceQuietDoor(floor) {
  return { kind: 'quiet', rings: 0, scraps: 3 + floor, label: '+' + (3 + floor) + ' SCRAPS', sub: 'quiet · no ring' };
}

export function drawDoorTag(ctx, cx, cy, price, pulse, nextFoes) {
  // polish19 declutter: priced door = icon+number medallion ON the arch
  // (in-world), not a stacked text plate. Full price text lives in the
  // NEXT line on the cover plate and on the map/gear smalls.
  const r = 27;
  ctx.save();
  ctx.fillStyle = 'rgba(34,20,12,0.94)';
  ctx.strokeStyle = price.kind === 'loud' ? '#ffb340' : '#8fd8c8';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,223,158,0.55)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(cx, cy, r - 5, 0, 7); ctx.stroke();
  if (price.kind === 'loud') drawBellIcon(ctx, cx, cy - 8, 0.72, '#ffb340');
  else drawScrapIcon(ctx, cx, cy - 8, 0.68, '#8fd8c8');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff'; ctx.font = '900 17px system-ui, sans-serif';
  ctx.fillText(price.kind === 'loud' ? '+1' : '+' + price.scraps, cx, cy + 15);
  if (pulse) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, 7); ctx.stroke();
  }
  ctx.restore();
  return { x: cx - r, y: cy - r, w: r * 2, h: r * 2 };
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
