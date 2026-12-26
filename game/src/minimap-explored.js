// minimap-explored.js — plate (16,16,192,148): FLOOR x/3 header >=24px,
// explored cells >=14px chunky, current room amber pulse, stair marker
// bone-cyan, unexplored near-black. It visibly grows across the sheet.
import { roundRect } from './bell-counter.js';
import { ROOMS_PER_FLOOR } from './floor-rooms.js';

export function drawMinimap(ctx, state, time) {
  const x = 16, y = 16, w = 192, h = 148;
  ctx.save();
  ctx.fillStyle = 'rgba(8,12,28,0.92)';
  ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('FLOOR ' + state.floor + '/3', x + 14, y + 24);
  ctx.fillStyle = '#b8f1e8';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.explored.size + '/' + ROOMS_PER_FLOOR, x + w - 12, y + 24);
  // 4x3 room grid
  const gx = x + 16, gy = y + 46, cw = 38, ch = 28, gap = 5;
  for (let i = 0; i < ROOMS_PER_FLOOR; i++) {
    const cx = gx + (i % 4) * (cw + gap), cy = gy + Math.floor(i / 4) * (ch + gap);
    const seen = state.explored.has(i);
    const current = i === state.roomIndex;
    ctx.fillStyle = current ? '#ffb340' : seen ? '#3d5a8a' : '#10182e';
    ctx.strokeStyle = current ? '#ffffff' : 'rgba(184,241,232,0.35)';
    ctx.lineWidth = current ? 3 : 1.5;
    roundRect(ctx, cx, cy, cw, ch, 5); ctx.fill(); ctx.stroke();
    if (i === ROOMS_PER_FLOOR - 1) {           // stair-down marker, bone-cyan
      ctx.fillStyle = seen || state.inventory.some(r => r.id === 'stair-compass') ? '#b8f1e8' : 'rgba(184,241,232,0.4)';
      for (let s = 0; s < 3; s++) ctx.fillRect(cx + 8 + s * 7, cy + 6 + s * 6, 16 - s * 3, 4);
    }
    if (current) {                             // hero dot, pulsing
      const p = 5 + Math.sin(time * 6) * 1.6;
      ctx.fillStyle = '#0a0f22';
      ctx.beginPath(); ctx.arc(cx + cw / 2, cy + ch / 2, p + 2.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx + cw / 2, cy + ch / 2, p, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}
