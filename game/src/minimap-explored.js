// minimap-explored.js — room-node minimap (16,12,238,122): the descent as
// a connected node graph, 3 floors x 12 rooms = 36 nodes. Explored nodes
// lit teal, current node amber and pulsing, each floor's stair node ringed
// cyan, the Warden's node magenta-eyed at the end of floor 3. Caption
// reads FLOOR x/3 - n/36 ROOMS so depth is a number, not pips.
import { roundRect } from './bell-counter.js';
import { ROOMS_PER_FLOOR } from './floor-rooms.js';

export function drawMinimap(ctx, state, time) {
  const x = 16, y = 12, w = 254, h = 122;
  const cleared = (state.floor - 1) * ROOMS_PER_FLOOR + state.explored.size;
  ctx.save();
  ctx.fillStyle = 'rgba(8,12,28,0.88)';
  ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('FLOOR ' + state.floor + '/3 · ' + cleared + '/36 ROOMS', x + 13, y + 20);
  // descent spine linking the three floor rows
  ctx.strokeStyle = 'rgba(184,241,232,0.5)'; ctx.lineWidth = 3;
  ctx.setLineDash([4, 5]);
  ctx.beginPath(); ctx.moveTo(x + 30, y + 42); ctx.lineTo(x + 30, y + h - 16); ctx.stroke();
  ctx.setLineDash([]);
  for (let f = 1; f <= 3; f++) {
    const ry = y + 46 + (f - 1) * 28;
    ctx.fillStyle = f === state.floor ? '#ffb340' : f < state.floor ? '#8fd8c8' : '#5a6d94';
    ctx.font = '900 16px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('F' + f, x + 9, ry + 1);
    const nx = i => x + 46 + i * 16.4;
    // path through this floor's rooms
    ctx.strokeStyle = 'rgba(184,241,232,0.35)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(nx(0), ry); ctx.lineTo(nx(ROOMS_PER_FLOOR - 1), ry); ctx.stroke();
    for (let i = 0; i < ROOMS_PER_FLOOR; i++) {
      const lit = f < state.floor || (f === state.floor && state.explored.has(i));
      const current = f === state.floor && i === state.roomIndex;
      const boss = f === 3 && i === ROOMS_PER_FLOOR - 1;
      const stair = i === ROOMS_PER_FLOOR - 1 && f < 3;
      ctx.beginPath(); ctx.arc(nx(i), ry, current ? 8 : 6.2, 0, 7);
      ctx.fillStyle = current ? '#ffb340' : boss ? '#3a1030' : lit ? '#3d9a8a' : '#141f3a';
      ctx.fill();
      ctx.strokeStyle = current ? '#ffffff' : boss ? '#e34fd0' : stair ? '#b8f1e8' : 'rgba(184,241,232,0.55)';
      ctx.lineWidth = current || boss || stair ? 2.5 : 1.5;
      ctx.stroke();
      if (current) {
        const p = 3 + Math.sin(time * 6) * 1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(nx(i), ry, p, 0, 7); ctx.fill();
      }
      if (boss) { // Warden eyes in the deepest node
        ctx.fillStyle = state.warden ? '#ff5f4d' : '#ffb340';
        ctx.beginPath();
        ctx.arc(nx(i) - 2.4, ry - 1, 1.7, 0, 7); ctx.arc(nx(i) + 2.4, ry - 1, 1.7, 0, 7);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}
