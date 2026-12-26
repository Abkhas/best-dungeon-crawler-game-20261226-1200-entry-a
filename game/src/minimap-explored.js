// minimap-explored.js — polish5 REAL minimap: current floor as a room-node
// graph (14 room rectangles joined by corridors, branching layout),
// explored lit teal, current amber, stair cyan, Warden boss magenta-eyed;
// floor name + 9-floor spine row + scale line. Caption FLOOR x/9, n/126.
import { roundRect } from './bell-counter.js';
import { FLOORS, ROOMS_PER_FLOOR, TOTAL_ROOMS, FLOOR_NAMES } from './floor-rooms.js';
import { RELIC_COUNT } from './relic-table.js';

// branching room layout per floor: [col,row] for 14 rooms, corridors = path
const LAYOUT = [[0,1],[1,1],[2,1],[2,0],[3,0],[4,0],[4,1],[5,1],[5,2],[6,2],[7,2],[7,1],[8,1],[8,0]];

export function drawMinimap(ctx, state, time) {
  const x = 12, y = 10, w = 292, h = 138;
  const cleared = (state.floor - 1) * ROOMS_PER_FLOOR + state.explored.size;
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,10,0.92)'; ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff'; ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText('FLOOR ' + state.floor + '/' + FLOORS + ' · ' + cleared + '/' + TOTAL_ROOMS + ' ROOMS', x + 12, y + 18);
  ctx.fillStyle = '#ffdf9e'; ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillText(FLOOR_NAMES[state.floor - 1], x + 12, y + 38);
  ctx.fillStyle = '#b8f1e8'; ctx.textAlign = 'right';
  ctx.fillText(RELIC_COUNT + ' RELICS', x + w - 12, y + 38);
  ctx.textAlign = 'left';
  // room graph of the CURRENT floor
  const gx = x + 12, gy = y + 50, cw = 30, ch = 21, rw = 23, rh = 15;
  const pos = i => [gx + LAYOUT[i][0] * cw, gy + LAYOUT[i][1] * ch];
  for (let i = 0; i < ROOMS_PER_FLOOR - 1; i++) {
    const [ax, ay] = pos(i), [bx, by] = pos(i + 1);
    const lit = state.explored.has(i) && state.explored.has(i + 1);
    ctx.strokeStyle = '#140a06'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ax + rw / 2, ay + rh / 2); ctx.lineTo(bx + rw / 2, ay + rh / 2);
    ctx.lineTo(bx + rw / 2, by + rh / 2); ctx.stroke();
    ctx.strokeStyle = lit ? '#3d9a8a' : 'rgba(200,170,140,0.5)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(ax + rw / 2, ay + rh / 2); ctx.lineTo(bx + rw / 2, ay + rh / 2);
    ctx.lineTo(bx + rw / 2, by + rh / 2); ctx.stroke();
  }
  for (let i = 0; i < ROOMS_PER_FLOOR; i++) {
    const [rx, ry] = pos(i);
    const lit = state.explored.has(i), current = i === state.roomIndex;
    const boss = state.floor === FLOORS && i === ROOMS_PER_FLOOR - 1;
    const stair = i === ROOMS_PER_FLOOR - 1 && state.floor < FLOORS;
    ctx.fillStyle = current ? '#ffb340' : boss ? '#4a1038' : lit ? '#2e8f7d' : '#3a2a20';
    ctx.strokeStyle = current ? '#ffffff' : boss ? '#e34fd0' : stair ? '#b8f1e8' : 'rgba(255,223,158,0.55)';
    ctx.lineWidth = current || boss || stair ? 2.6 : 1.6;
    roundRect(ctx, rx, ry, rw, rh, 3); ctx.fill(); ctx.stroke();
    if (current) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(rx + rw / 2, ry + rh / 2, 3.4 + Math.sin(time * 6), 0, 7); ctx.fill(); }
    if (stair) { ctx.fillStyle = '#b8f1e8'; ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('▼', rx + rw / 2, ry + rh / 2 + 1); ctx.textAlign = 'left'; }
    if (boss) { ctx.fillStyle = '#ffb340'; ctx.beginPath();
      ctx.arc(rx + rw / 2 - 3.4, ry + rh / 2, 2.2, 0, 7); ctx.arc(rx + rw / 2 + 3.4, ry + rh / 2, 2.2, 0, 7); ctx.fill(); }
  }
  // 9-floor spine: one segment per floor, filled = descended past
  const sy = y + h - 16, sw = (w - 24 - (FLOORS - 1) * 4) / FLOORS;
  for (let f = 1; f <= FLOORS; f++) {
    const sx = x + 12 + (f - 1) * (sw + 4);
    ctx.fillStyle = f < state.floor ? '#2e8f7d' : f === state.floor ? '#ffb340' : f === FLOORS ? '#4a1038' : '#3a2a20';
    ctx.strokeStyle = f === FLOORS ? '#e34fd0' : 'rgba(255,223,158,0.5)'; ctx.lineWidth = 1.4;
    roundRect(ctx, sx, sy - 6, sw, 12, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = f === state.floor ? '#3a2403' : '#ffdf9e';
    ctx.font = '900 10px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(f), sx + sw / 2, sy + 0.5); ctx.textAlign = 'left';
  }
  ctx.restore();
}
