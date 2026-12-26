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
  return { kind: 'loud', rings: 1, relic, label: 'BELL DOOR +1 RING', sub: relic.name + ' beyond' };
}
export function priceQuietDoor(floor) {
  return { kind: 'quiet', rings: 0, scraps: 3 + floor, label: 'QUIET DOOR +' + (3 + floor) + ' SCRAPS', sub: SILENCE_COST_SCRAPS + ' buy -1 RING' };
}

// Draw one priced tag plate. loud = amber bell icon; quiet = scrap gear icon.
export function drawDoorTag(ctx, x, y, price, pulse) {
  const w = 224, h = 50;
  ctx.save();
  ctx.fillStyle = 'rgba(8,12,28,0.94)';
  ctx.strokeStyle = price.kind === 'loud' ? '#ffb340' : '#8fd8c8';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 12); ctx.fill(); ctx.stroke();
  // icon medallion
  ctx.beginPath(); ctx.arc(x + 27, y + 27, 20, 0, 7);
  ctx.fillStyle = price.kind === 'loud' ? '#ffb340' : '#2c6e63'; ctx.fill();
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3; ctx.stroke();
  if (price.kind === 'loud') drawBellIcon(ctx, x + 27, y + 27, 1.0, '#3a2403');
  else drawScrapIcon(ctx, x + 27, y + 27, 0.95, '#dff7ef');
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 20px system-ui, sans-serif';
  while (ctx.measureText(price.label).width > w - 62) {
    const px = parseInt(ctx.font.match(/(\d+)px/)[1], 10) - 1;
    ctx.font = '900 ' + px + 'px system-ui, sans-serif';
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(price.label, x + 54, y + 19);
  ctx.fillStyle = price.kind === 'loud' ? '#ffdf9e' : '#b8f1e8';
  ctx.font = '800 15px system-ui, sans-serif';
  while (ctx.measureText(price.sub).width > w - 62) {
    const px = parseInt(ctx.font.match(/(\d+)px/)[1], 10) - 1;
    ctx.font = '800 ' + px + 'px system-ui, sans-serif';
  }
  ctx.fillText(price.sub, x + 54, y + 40);
  if (pulse) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
    roundRect(ctx, x - 4, y - 4, w + 8, h + 8, 14); ctx.stroke();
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
