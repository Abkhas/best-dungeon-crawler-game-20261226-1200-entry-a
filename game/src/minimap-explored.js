// minimap-explored.js — DESCENT SHAFT plate (16,16,216,172): all 3 floors
// stacked at once, 12 room cells per floor (36 rooms total), rooms lit as
// cleared, current room amber pulse, Warden eyes waiting on floor 3. The
// whole descent is visible in one still — depth proof, not one flat map.
import { roundRect } from './bell-counter.js';
import { ROOMS_PER_FLOOR } from './floor-rooms.js';

export function drawMinimap(ctx, state, time) {
  const x = 16, y = 16, w = 216, h = 172;
  const cleared = (state.floor - 1) * ROOMS_PER_FLOOR + state.explored.size;
  ctx.save();
  ctx.fillStyle = 'rgba(8,12,28,0.92)';
  ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 23px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('FLOOR ' + state.floor + '/3', x + 13, y + 23);
  ctx.fillStyle = '#ffdf9e';
  ctx.font = '900 21px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(cleared + '/36', x + w - 12, y + 23);
  // shaft spine linking the three floors
  ctx.strokeStyle = 'rgba(184,241,232,0.55)'; ctx.lineWidth = 3;
  ctx.setLineDash([5, 5]);
  ctx.beginPath(); ctx.moveTo(x + 24, y + 44); ctx.lineTo(x + 24, y + h - 18); ctx.stroke();
  ctx.setLineDash([]);
  for (let f = 1; f <= 3; f++) {
    const ry = y + 44 + (f - 1) * 42;
    ctx.fillStyle = f === state.floor ? '#ffb340' : f < state.floor ? '#8fd8c8' : '#5a6d94';
    ctx.font = '900 19px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('F' + f, x + 10, ry + 11);
    for (let i = 0; i < ROOMS_PER_FLOOR; i++) {
      const cx = x + 42 + i * 13.6;
      const lit = f < state.floor || (f === state.floor && state.explored.has(i));
      const current = f === state.floor && i === state.roomIndex;
      ctx.fillStyle = current ? '#ffb340' : lit ? '#3d7a8a' : '#10182e';
      ctx.strokeStyle = current ? '#ffffff' : 'rgba(184,241,232,0.4)';
      ctx.lineWidth = current ? 2.5 : 1.2;
      roundRect(ctx, cx, ry, 11.5, 21, 3); ctx.fill(); ctx.stroke();
      if (current) {
        const p = 3.4 + Math.sin(time * 6) * 1.1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(cx + 5.75, ry + 10.5, p, 0, 7); ctx.fill();
      }
    }
    if (f === 3) { // Warden eyes in the last cell of the deepest floor
      const ex = x + 42 + 11 * 13.6 + 5.75;
      ctx.fillStyle = state.warden ? '#ff5f4d' : '#ffb340';
      ctx.beginPath(); ctx.arc(ex - 3, ry + 9, 1.9, 0, 7); ctx.arc(ex + 3, ry + 9, 1.9, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}
