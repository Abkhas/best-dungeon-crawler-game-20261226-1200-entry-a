// minimap-explored.js — polish4 REAL minimap: current floor as a room-node
// graph (room rectangles joined by corridors, branching layout), explored
// rooms lit teal, current amber, stair cyan, Warden boss magenta-eyed;
// other floors as mini spines. Caption FLOOR x/3 - n/36 ROOMS.
import { roundRect } from './bell-counter.js';
import { ROOMS_PER_FLOOR } from './floor-rooms.js';

// branching room layout per floor: [col,row] for 12 rooms, corridors = path
const LAYOUT = [[0,1],[1,1],[2,1],[2,0],[3,0],[4,0],[4,1],[5,1],[5,2],[6,2],[7,2],[7,1]];

export function drawMinimap(ctx, state, time) {
  const x = 12, y = 10, w = 268, h = 116;
  const cleared = (state.floor - 1) * ROOMS_PER_FLOOR + state.explored.size;
  ctx.save();
  ctx.fillStyle = 'rgba(8,12,28,0.90)'; ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff'; ctx.font = '900 19px system-ui, sans-serif';
  ctx.fillText('FLOOR ' + state.floor + '/3 · ' + cleared + '/36 ROOMS', x + 12, y + 17);
  ctx.fillStyle = '#b8f1e8'; ctx.font = '800 13px system-ui, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText('', x + w - 12, y + 17); ctx.textAlign = 'left';
  // room graph of the CURRENT floor
  const gx = x + 14, gy = y + 33, cw = 31, ch = 22, rw = 24, rh = 16;
  const pos = i => [gx + LAYOUT[i][0] * cw, gy + LAYOUT[i][1] * ch];
  // corridors (thick dark under, lit over explored path)
  for (let i = 0; i < ROOMS_PER_FLOOR - 1; i++) {
    const [ax, ay] = pos(i), [bx, by] = pos(i + 1);
    const lit = state.explored.has(i) && state.explored.has(i + 1);
    ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ax + rw / 2, ay + rh / 2); ctx.lineTo(bx + rw / 2, ay + rh / 2);
    ctx.lineTo(bx + rw / 2, by + rh / 2); ctx.stroke();
    ctx.strokeStyle = lit ? '#3d9a8a' : 'rgba(120,140,180,0.55)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(ax + rw / 2, ay + rh / 2); ctx.lineTo(bx + rw / 2, ay + rh / 2);
    ctx.lineTo(bx + rw / 2, by + rh / 2); ctx.stroke();
  }
  for (let i = 0; i < ROOMS_PER_FLOOR; i++) {
    const [rx, ry] = pos(i);
    const lit = state.explored.has(i), current = i === state.roomIndex;
    const boss = state.floor === 3 && i === ROOMS_PER_FLOOR - 1;
    const stair = i === ROOMS_PER_FLOOR - 1 && state.floor < 3;
    ctx.fillStyle = current ? '#ffb340' : boss ? '#4a1038' : lit ? '#2e8f7d' : '#1c2947';
    ctx.strokeStyle = current ? '#ffffff' : boss ? '#e34fd0' : stair ? '#b8f1e8' : 'rgba(184,241,232,0.6)';
    ctx.lineWidth = current || boss || stair ? 2.6 : 1.6;
    roundRect(ctx, rx, ry, rw, rh, 3); ctx.fill(); ctx.stroke();
    if (current) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(rx + rw / 2, ry + rh / 2, 3.4 + Math.sin(time * 6), 0, 7); ctx.fill(); }
    if (stair) { ctx.fillStyle = '#b8f1e8'; ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('▼', rx + rw / 2, ry + rh / 2 + 1); ctx.textAlign = 'left'; }
    if (boss) { ctx.fillStyle = '#ffb340'; ctx.beginPath();
      ctx.arc(rx + rw / 2 - 3.4, ry + rh / 2, 2.2, 0, 7); ctx.arc(rx + rw / 2 + 3.4, ry + rh / 2, 2.2, 0, 7); ctx.fill(); }
  }
  // other floors: labelled mini-spines with explored fill + boss/stair marks
  for (let f = 1; f <= 3; f++) {
    if (f === state.floor) continue;
    const ry = y + h - 15 - (f < state.floor ? 0 : 0);
    const sx = f === 1 ? x + 14 : x + 140;
    ctx.fillStyle = f < state.floor ? '#8fd8c8' : '#5a6d94'; ctx.font = '900 12px system-ui, sans-serif';
    ctx.fillText('F' + f, sx, ry);
    for (let i = 0; i < ROOMS_PER_FLOOR; i++) {
      const lit = f < state.floor;
      ctx.fillStyle = f === 3 && i === 11 ? '#4a1038' : lit ? '#2e8f7d' : '#1c2947';
      ctx.strokeStyle = f === 3 && i === 11 ? '#e34fd0' : 'rgba(184,241,232,0.45)'; ctx.lineWidth = 1.2;
      roundRect(ctx, sx + 22 + i * 8.2, ry - 5, 6.6, 9, 2); ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();
}
