// minimap-explored.js — REAL explored minimap: current floor as a room-node
// graph (14 typed room nodes joined by corridors, branching layout),
// explored lit teal, current amber, NEXT room magenta-ringed with its foe
// count, stair cyan, Warden boss magenta-eyed; floor name, NEXT DOOR
// contents line (foes + relic + ring price vs quiet scraps), 21-floor
// spine. Caption FLOOR x/21, n/294.
import { roundRect } from './bell-counter.js';
import { FLOORS, ROOMS_PER_FLOOR, TOTAL_ROOMS, FLOOR_NAMES } from './floor-rooms.js';
import { RELIC_COUNT } from './relic-table.js';

const LAYOUT = [[0,1],[1,1],[2,1],[2,0],[3,0],[4,0],[4,1],[5,1],[5,2],[6,2],[7,2],[7,1],[8,1],[8,0]];

export function drawMinimap(ctx, state, time) {
  const x = 12, y = 10, w = 306, h = 126; // polish19 declutter: plate shrunk, playfield share up
  const cleared = (state.floor - 1) * ROOMS_PER_FLOOR + state.explored.size;
  ctx.save();
  const pg = ctx.createLinearGradient(x, y, x + w, y + h);
  pg.addColorStop(0, 'rgba(34,20,12,0.97)'); pg.addColorStop(1, 'rgba(52,32,16,0.97)'); // bronze plate, not navy
  ctx.fillStyle = pg; ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff'; ctx.font = '900 19px system-ui, sans-serif';
  ctx.fillText('FLOOR ' + state.floor + '/' + FLOORS + ' · ' + cleared + '/' + TOTAL_ROOMS + ' ROOMS', x + 12, y + 17);
  ctx.fillStyle = '#ffdf9e'; ctx.font = '900 13px system-ui, sans-serif';
  ctx.fillText(FLOOR_NAMES[state.floor - 1], x + 12, y + 36);
  ctx.fillStyle = '#b8f1e8'; ctx.textAlign = 'right';
  ctx.fillText(RELIC_COUNT + ' RELICS', x + w - 12, y + 36);
  ctx.textAlign = 'left';
  const gx = x + 14, gy = y + 44, cw = 31, ch = 16, rw = 25, rh = 13;
  const pos = i => [gx + LAYOUT[i][0] * cw, gy + LAYOUT[i][1] * ch];
  for (let i = 0; i < ROOMS_PER_FLOOR - 1; i++) {
    const [ax, ay] = pos(i), [bx, by] = pos(i + 1);
    const lit = state.explored.has(i) && state.explored.has(i + 1);
    ctx.strokeStyle = '#140a06'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ax + rw / 2, ay + rh / 2); ctx.lineTo(bx + rw / 2, ay + rh / 2);
    ctx.lineTo(bx + rw / 2, by + rh / 2); ctx.stroke();
    ctx.strokeStyle = lit ? '#3fae8f' : 'rgba(120,140,180,0.5)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(ax + rw / 2, ay + rh / 2); ctx.lineTo(bx + rw / 2, ay + rh / 2);
    ctx.lineTo(bx + rw / 2, by + rh / 2); ctx.stroke();
  }
  for (let i = 0; i < ROOMS_PER_FLOOR; i++) {
    const [rx, ry] = pos(i);
    const lit = state.explored.has(i), current = i === state.roomIndex;
    const next = i === state.roomIndex + 1;
    const boss = state.floor === FLOORS && i === ROOMS_PER_FLOOR - 1;
    const stair = i === ROOMS_PER_FLOOR - 1 && state.floor < FLOORS;
    ctx.fillStyle = current ? '#ffb340' : boss ? '#4a1038' : lit ? '#2e8a72' : next ? '#4a2a5e' : '#2a3658';
    ctx.strokeStyle = current ? '#fff3cf' : boss || next ? '#e34fd0' : stair ? '#39d5f2' : 'rgba(150,170,210,0.55)';
    ctx.lineWidth = current || boss || stair || next ? 2.6 : 1.6;
    roundRect(ctx, rx, ry, rw, rh, 3); ctx.fill(); ctx.stroke();
    if (current) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(rx + rw / 2, ry + rh / 2, 3.4 + Math.sin(time * 6), 0, 7); ctx.fill(); }
    if (next && !boss) { ctx.fillStyle = '#ffb3f2'; ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(state.rooms[i].monsterCount), rx + rw / 2, ry + rh / 2 + 1); ctx.textAlign = 'left'; }
    if (stair) { ctx.fillStyle = '#b8f1e8'; ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('▼', rx + rw / 2, ry + rh / 2 + 1); ctx.textAlign = 'left'; }
    if (boss) { ctx.fillStyle = '#ffb340'; ctx.beginPath();
      ctx.arc(rx + rw / 2 - 3.4, ry + rh / 2, 2.2, 0, 7); ctx.arc(rx + rw / 2 + 3.4, ry + rh / 2, 2.2, 0, 7); ctx.fill(); }
  }
  const nextRoom = state.rooms[state.roomIndex + 1];
  ctx.textAlign = 'left'; ctx.font = '900 12px system-ui, sans-serif'; // NEXT line fits plate
  ctx.fillStyle = '#ffb3f2';
  ctx.fillText(nextRoom
    ? 'NEXT: ' + nextRoom.monsterCount + ' FOES · ' + state.nextRelic.name + ' +1 RING / +' +
      (3 + state.floor) + ' SCRAPS'
    : 'STAIR EAST — descend to ' + (FLOOR_NAMES[state.floor] || 'ESCAPE'),
    x + 12, y + h - 27);
  const sy = y + h - 11, sw = (w - 24 - (FLOORS - 1) * 2) / FLOORS;
  for (let f = 1; f <= FLOORS; f++) {
    const sx = x + 12 + (f - 1) * (sw + 2);
    ctx.fillStyle = f < state.floor ? '#2e8a72' : f === state.floor ? '#ffb340' : f === FLOORS ? '#4a1038' : '#2a3658';
    ctx.strokeStyle = f === FLOORS ? '#e34fd0' : 'rgba(150,170,210,0.5)'; ctx.lineWidth = 1.2;
    roundRect(ctx, sx, sy - 6, sw, 12, 3); ctx.fill(); ctx.stroke();
    if (f === state.floor || f === FLOORS || f === 1) {
      ctx.fillStyle = f === state.floor ? '#3a2403' : '#cfe0f5';
      ctx.font = '900 9px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(f), sx + sw / 2, sy + 0.5); ctx.textAlign = 'left';
    }
  }
  ctx.restore();
}

export function drawFloorMap(ctx, state, time) {
  if (!state.mapOpen) return;
  const B = state.rooms[state.roomIndex].biome;
  ctx.save();
  ctx.fillStyle = 'rgba(24,32,58,0.62)'; ctx.fillRect(0, 0, 1024, 640);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffdf9e'; ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillText('FLOOR ' + state.floor + '/' + FLOORS + ' — ' + FLOOR_NAMES[state.floor - 1], 512, 52);
  ctx.fillStyle = '#b8f1e8'; ctx.font = '800 19px system-ui, sans-serif';
  const cleared = (state.floor - 1) * ROOMS_PER_FLOOR + state.explored.size;
  ctx.fillText('room ' + (state.roomIndex + 1) + '/' + ROOMS_PER_FLOOR + ' · ' + cleared + '/' +
    TOTAL_ROOMS + ' rooms · BELL ' + state.bell + '/9 · ' + (9 - state.bell) + ' rings to wake the Warden', 512, 88);
  const cw = 100, ch = 118, rw = 86, rh = 78;
  const ox = 512 - (8 * cw + rw) / 2, oy = 150;
  const pos = i => [ox + LAYOUT[i][0] * cw, oy + LAYOUT[i][1] * ch];
  for (let i = 0; i < ROOMS_PER_FLOOR - 1; i++) {
    const [ax, ay] = pos(i), [bx, by] = pos(i + 1);
    const lit = state.explored.has(i);
    ctx.strokeStyle = '#0c0a08'; ctx.lineWidth = 17; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ax + rw / 2, ay + rh / 2); ctx.lineTo(bx + rw / 2, ay + rh / 2);
    ctx.lineTo(bx + rw / 2, by + rh / 2); ctx.stroke();
    ctx.strokeStyle = lit ? '#b08a5c' : '#4a4238'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(ax + rw / 2, ay + rh / 2); ctx.lineTo(bx + rw / 2, ay + rh / 2);
    ctx.lineTo(bx + rw / 2, by + rh / 2); ctx.stroke();
  }
  for (let i = 0; i < ROOMS_PER_FLOOR; i++) {
    const [rx, ry] = pos(i);
    const room = state.rooms[i];
    const lit = state.explored.has(i), current = i === state.roomIndex;
    const next = i === state.roomIndex + 1;
    const boss = state.floor === FLOORS && i === ROOMS_PER_FLOOR - 1;
    const stair = i === ROOMS_PER_FLOOR - 1 && state.floor < FLOORS;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    roundRect(ctx, rx + 5, ry + 8, rw, rh, 8); ctx.fill();
    const g = ctx.createLinearGradient(rx, ry, rx + rw, ry + rh);
    if (current) { g.addColorStop(0, '#e0a05c'); g.addColorStop(1, '#a06a38'); }
    else if (next) { g.addColorStop(0, '#7d6a8c'); g.addColorStop(1, '#4c3c5e'); }
    else if (lit) { g.addColorStop(0, '#c09268'); g.addColorStop(1, '#8f6a4a'); }
    else { g.addColorStop(0, '#3a3a46'); g.addColorStop(1, '#24242e'); }
    ctx.fillStyle = g;
    roundRect(ctx, rx, ry, rw, rh, 8); ctx.fill();
    ctx.save(); roundRect(ctx, rx, ry, rw, rh, 8); ctx.clip();
    ctx.strokeStyle = lit || current || next ? 'rgba(20,10,6,0.55)' : 'rgba(255,255,255,0.07)';
    ctx.lineWidth = 1.6;
    for (let ty = 0; ty < 4; ty++) for (let tx = 0; tx < 4; tx++) {
      const cx = rx + 12 + tx * 22 + (ty % 2) * 11, cy = ry + 14 + ty * 18;
      ctx.beginPath(); ctx.moveTo(cx, cy - 9); ctx.lineTo(cx + 11, cy);
      ctx.lineTo(cx, cy + 9); ctx.lineTo(cx - 11, cy); ctx.closePath(); ctx.stroke();
    }
    if (current || next) { // torch pool in the room you stand in / face
      const tg = ctx.createRadialGradient(rx + rw / 2, ry + rh / 2, 4, rx + rw / 2, ry + rh / 2, 58);
      tg.addColorStop(0, 'rgba(255,196,110,0.55)'); tg.addColorStop(1, 'rgba(255,196,110,0)');
      ctx.fillStyle = tg; ctx.fillRect(rx, ry, rw, rh);
    }
    ctx.restore();
    ctx.strokeStyle = current ? '#ffb340' : next ? '#e38cff' : boss ? '#e34fd0' :
      stair ? '#7ef0e0' : lit ? 'rgba(255,223,158,0.65)' : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = current || next ? 3.5 : 2;
    roundRect(ctx, rx, ry, rw, rh, 8); ctx.stroke();
    ctx.fillStyle = lit || current || next ? B.wall : '#23232c';
    roundRect(ctx, rx, ry, rw, 13, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,228,198,0.35)'; ctx.fillRect(rx + 3, ry + 2, rw - 6, 3);
    ctx.textAlign = 'center';
    if (current) { // hero marker: amber figure + ring
      ctx.strokeStyle = '#fff3cf'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(rx + rw / 2, ry + rh / 2 + 14, 17, 6, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = '#f07f2e'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(rx + rw / 2, ry + 24);
      ctx.quadraticCurveTo(rx + rw / 2 + 15, ry + 34, rx + rw / 2 + 12, ry + 56);
      ctx.lineTo(rx + rw / 2 - 12, ry + 56);
      ctx.quadraticCurveTo(rx + rw / 2 - 15, ry + 34, rx + rw / 2, ry + 24);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe3b3';
      ctx.beginPath(); ctx.arc(rx + rw / 2, ry + 36, 8, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff3cf'; ctx.font = '900 14px system-ui, sans-serif';
      ctx.fillText('YOU', rx + rw / 2, ry + rh - 9);
    } else if (next || lit) { // foe dots = the room's real monster count
      const n = room.monsterCount;
      for (let k = 0; k < n; k++) {
        const fx = rx + 18 + (k % 3) * 25, fy = ry + 32 + Math.floor(k / 3) * 24;
        ctx.fillStyle = '#241a38'; ctx.strokeStyle = next ? '#e38cff' : 'rgba(227,140,255,0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(fx, fy, 9, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffb340';
        ctx.beginPath(); ctx.arc(fx - 3, fy - 2, 1.8, 0, 7); ctx.arc(fx + 3, fy - 2, 1.8, 0, 7); ctx.fill();
      }
      if (next) {
        ctx.fillStyle = '#e3b3ff'; ctx.font = '900 13px system-ui, sans-serif';
        ctx.fillText('NEXT: ' + n + ' FOES', rx + rw / 2, ry + rh - 9);
      }
    } else if (!lit && !boss && !stair) {
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.font = '900 24px system-ui, sans-serif';
      ctx.fillText('?', rx + rw / 2, ry + rh / 2 + 6);
    }
    if (stair) {
      ctx.fillStyle = '#7ef0e0'; ctx.font = '900 26px system-ui, sans-serif';
      ctx.fillText('▼', rx + rw / 2, ry + 42);
      ctx.font = '900 13px system-ui, sans-serif';
      ctx.fillText('STAIR DOWN', rx + rw / 2, ry + rh - 9);
    }
    if (boss) {
      ctx.fillStyle = '#ffb340';
      ctx.beginPath(); ctx.arc(rx + rw / 2 - 9, ry + 40, 4, 0, 7);
      ctx.arc(rx + rw / 2 + 9, ry + 40, 4, 0, 7); ctx.fill();
      ctx.fillStyle = '#e38cff'; ctx.font = '900 13px system-ui, sans-serif';
      ctx.fillText('THE WARDEN', rx + rw / 2, ry + rh - 9);
    }
  }
  const nextRoom = state.rooms[state.roomIndex + 1];
  ctx.fillStyle = 'rgba(8,10,24,0.92)';
  ctx.strokeStyle = 'rgba(255,179,64,0.8)'; ctx.lineWidth = 2.5;
  roundRect(ctx, 162, 528, 700, 78, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 21px system-ui, sans-serif';
  ctx.fillText(nextRoom
    ? 'Next door: ' + nextRoom.monsterCount + ' foes · ' + state.nextRelic.name + ' beyond (+1 ring)'
    : 'The stair is east — descend or fall', 512, 556);
  ctx.fillStyle = '#b8f1e8'; ctx.font = '800 17px system-ui, sans-serif';
  const debt = state.bellDebt || 0;
  ctx.fillText('quiet door +' + (3 + state.floor) + ' scraps, no ring' +
    (debt > 0 ? ' · DEBT ' + debt + ' AMBUSH WAITING ON F' + Math.min(FLOORS, state.floor + 1) + ' (+30% HP)' : '') +
    ' · V closes map', 512, 586);
  ctx.restore();
}
