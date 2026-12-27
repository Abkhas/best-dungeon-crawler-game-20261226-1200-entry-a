// minimap-explored.js — explored room-node minimap + NEXT door preview
// (foe count, relic, ring price vs quiet scraps); full map names the
// next room's actual foes. Spine/42-RELICS cut polish20 (footer carries).
import { roundRect } from './bell-counter.js';
import { FLOORS, ROOMS_PER_FLOOR, TOTAL_ROOMS, FLOOR_NAMES } from './floor-rooms.js';
import { roomFoeKinds } from './monster-ai.js';

const LAYOUT = [[0,1],[1,1],[2,1],[2,0],[3,0],[4,0],[4,1],[5,1],[5,2],[6,2],[7,2],[7,1],[8,1],[8,0]];

export function drawMinimap(ctx, state, time) {
  // polish22 class change: the minimap is a parchment chart pinned to the
  // back wall of every room (in-world), not a stacked HUD panel. Scope
  // counts live only in the footer strip; the chart carries the floor
  // name, explored nodes, YOU, and the NEXT-room preview plaque.
  const x = 26, y = 58, w = 282, h = 128;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-0.018); ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  roundRect(ctx, 7, 10, w, h, 6); ctx.fill(); // cast shadow on the wall
  const pg = ctx.createLinearGradient(0, 0, w, h);
  pg.addColorStop(0, '#eeddab'); pg.addColorStop(0.55, '#e3cd96'); pg.addColorStop(1, '#cdb27c');
  ctx.fillStyle = pg; ctx.strokeStyle = '#5a3d1e'; ctx.lineWidth = 3;
  roundRect(ctx, 0, 0, w, h, 6); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,86,40,0.55)'; ctx.lineWidth = 1.6;
  roundRect(ctx, 7, 7, w - 14, h - 14, 4); ctx.stroke();
  for (let i = 0; i < 26; i++) { // parchment speckle / age spots
    ctx.fillStyle = i % 3 ? 'rgba(140,105,55,0.16)' : 'rgba(255,250,230,0.25)';
    ctx.beginPath();
    ctx.ellipse(14 + (i * 67) % (w - 28), 12 + (i * 41) % (h - 24), 5 + (i % 4) * 3, 3 + (i % 3) * 2, i, 0, 7);
    ctx.fill();
  }
  for (const [tx, ty] of [[13, 12], [w - 13, 12], [13, h - 12], [w - 13, h - 12]]) { // iron tacks
    ctx.fillStyle = '#3a2c1c'; ctx.beginPath(); ctx.arc(tx, ty, 5.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#c9a35f'; ctx.beginPath(); ctx.arc(tx - 1.6, ty - 1.6, 2.2, 0, 7); ctx.fill();
  }
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = '#4a3013'; ctx.font = '900 16px Georgia, serif';
  ctx.fillText(FLOOR_NAMES[state.floor - 1], 16, 22);
  ctx.textAlign = 'right'; ctx.font = '900 12px Georgia, serif'; ctx.fillStyle = '#7a5a28';
  ctx.fillText('CHART', w - 16, 22); ctx.textAlign = 'left';
  const gx = 18, gy = 46, cw = 28.5, ch = 19, rw = 23, rh = 16;
  const pos = i => [gx + LAYOUT[i][0] * cw, gy + LAYOUT[i][1] * ch];
  for (let i = 0; i < ROOMS_PER_FLOOR - 1; i++) {
    const [ax, ay] = pos(i), [bx, by] = pos(i + 1);
    const lit = state.explored.has(i) && state.explored.has(i + 1);
    ctx.strokeStyle = lit ? '#8a5a20' : 'rgba(110,86,50,0.45)';
    ctx.lineWidth = lit ? 4.5 : 3; ctx.lineCap = 'round';
    ctx.setLineDash(lit ? [] : [5, 5]);
    ctx.beginPath(); ctx.moveTo(ax + rw / 2, ay + rh / 2); ctx.lineTo(bx + rw / 2, ay + rh / 2);
    ctx.lineTo(bx + rw / 2, by + rh / 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  for (let i = 0; i < ROOMS_PER_FLOOR; i++) {
    const [rx, ry] = pos(i);
    const lit = state.explored.has(i), current = i === state.roomIndex;
    const next = i === state.roomIndex + 1;
    const boss = state.floor === FLOORS && i === ROOMS_PER_FLOOR - 1;
    const stair = i === ROOMS_PER_FLOOR - 1 && state.floor < FLOORS;
    ctx.fillStyle = current ? '#ffb340' : boss ? '#5e1a4a' : lit ? '#3f9a7d' : next ? '#7d4a9e' : 'rgba(96,78,52,0.35)';
    ctx.strokeStyle = current ? '#7a4a08' : boss || next ? '#5e1a4a' : stair ? '#1a6a7a' : 'rgba(90,64,32,0.8)';
    ctx.lineWidth = current || next || boss ? 3 : 2;
    roundRect(ctx, rx, ry, rw, rh, 4); ctx.fill(); ctx.stroke();
    if (current) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(rx + rw / 2, ry + rh / 2, 4.2 + Math.sin(time * 6) * 0.8, 0, 7); ctx.fill();
      ctx.fillStyle = '#4a3013'; ctx.font = '900 10px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('YOU', rx + rw / 2, ry - 7); ctx.textAlign = 'left'; }
    if (next && !boss) { ctx.fillStyle = '#fff'; ctx.font = '900 12px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(state.rooms[i].monsterCount), rx + rw / 2, ry + rh / 2 + 1); ctx.textAlign = 'left'; }
    if (stair) { ctx.fillStyle = '#0e4a5a'; ctx.font = '900 12px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('\u25bc', rx + rw / 2, ry + rh / 2 + 1); ctx.textAlign = 'left'; }
    if (boss) { ctx.fillStyle = '#ffb340'; ctx.beginPath();
      ctx.arc(rx + rw / 2 - 4, ry + rh / 2, 2.6, 0, 7); ctx.arc(rx + rw / 2 + 4, ry + rh / 2, 2.6, 0, 7); ctx.fill(); }
  }
  const nextRoom = state.rooms[state.roomIndex + 1];
  ctx.fillStyle = '#4a3013'; ctx.font = '900 13.5px system-ui, sans-serif';
  ctx.fillText(nextRoom
    ? 'NEXT: ' + nextRoom.monsterCount + ' FOES \u00b7 ' + state.nextRelic.name + ' +1 RING'
    : 'STAIR EAST \u2014 descend to ' + (FLOOR_NAMES[state.floor] || 'ESCAPE'),
    16, h - 15);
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
  const foeNames = nextRoom ? roomFoeKinds(nextRoom).map(k => k.name) : [];
  ctx.fillText(nextRoom
    ? 'Next door: ' + foeNames.slice(0, 2).join(', ') + (foeNames.length > 2 ? ' +' + (foeNames.length - 2) : '') +
      ' · ' + state.nextRelic.name + ' (+1 ring)'
    : 'The stair is east — descend or fall', 512, 556);
  ctx.fillStyle = '#b8f1e8'; ctx.font = '800 17px system-ui, sans-serif';
  const debt = state.bellDebt || 0;
  ctx.fillText('quiet +' + (3 + state.floor) + ' scraps, no ring' +
    (debt > 0 ? ' · DEBT ' + debt + ' AMBUSH ON F' + Math.min(FLOORS, state.floor + 1) + ' (+30% HP)' : '') +
    ' · shades \u00bd dmg in shadow, toll exposes', 512, 586);
  ctx.restore();
}
