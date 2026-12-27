// hud-health-inventory.js — HP plate (DEBT merged), 6-tile hotbar (swing
// verb + scraps + keys; passives live on the gear screen), gear screen
// with numeric deltas, choir ledger, computed scale footer.
import { roundRect } from './bell-counter.js';
import { drawScrapIcon, drawBellIcon } from './door-choice.js';
import { FLOORS, TOTAL_ROOMS, FLOOR_NAMES, ROOMS_PER_FLOOR } from './floor-rooms.js';
import { RELIC_COUNT, SWING_REWRITES } from './relic-table.js';
import { MONSTER_KIND_COUNT, MONSTER_KINDS } from './monster-ai.js';
import { SWINGS, currentSwing } from './gear-changes-fight.js';

export function drawHealthPlate(ctx, state) {
  // polish22: ONE slim top strip carries HP + BELL + DEBT + scraps —
  // the three stacked top panels (minimap / BELL / HP) are gone; the
  // map is in-world parchment, scope counts footer-only.
  const hero = state.hero, debt = state.bellDebt || 0, left = 9 - state.bell;
  ctx.save();
  ctx.fillStyle = 'rgba(16,10,8,0.88)';
  ctx.fillRect(0, 0, 1024, 46);
  ctx.fillStyle = 'rgba(255,179,64,0.85)'; ctx.fillRect(0, 46, 1024, 2.5);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  // HP: heart + bar + number
  ctx.fillStyle = '#ff5f7a'; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(34, 36);
  ctx.bezierCurveTo(14, 22, 20, 6, 34, 16);
  ctx.bezierCurveTo(48, 6, 54, 22, 34, 36);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(ctx, 62, 14, 150, 18, 8); ctx.fill();
  ctx.fillStyle = hero.hp / hero.maxHp <= 0.25 ? '#ff5f4d' : '#7ee08a';
  roundRect(ctx, 62, 14, Math.max(14, 150 * hero.hp / hero.maxHp), 18, 8); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 23px system-ui, sans-serif';
  ctx.fillText('HP ' + Math.ceil(hero.hp) + '/' + hero.maxHp, 222, 24);
  // BELL centre: the priced decision, still giant
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffdf9e'; ctx.font = '900 31px system-ui, sans-serif';
  ctx.fillText('BELL ' + state.bell + '/9', 470, 24);
  for (let i = 0; i < 9; i++) {
    const px = 566 + i * 21, py = 23;
    ctx.beginPath();
    ctx.moveTo(px, py - 11); ctx.lineTo(px + 8.5, py + 8); ctx.lineTo(px - 8.5, py + 8);
    ctx.closePath();
    if (i < state.bell) { ctx.fillStyle = '#ffb340'; ctx.fill(); }
    else { ctx.strokeStyle = 'rgba(255,179,64,0.55)'; ctx.lineWidth = 2.2; ctx.stroke(); }
  }
  ctx.fillStyle = state.bell >= 9 ? '#ffb340' : '#ffdf9e';
  ctx.font = '900 15px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(state.bell >= 9 ? 'WARDEN AWAKE!' : left + (left === 1 ? ' RING' : ' RINGS') + ' TO WAKE HIM', 762, 15);
  // DEBT + scraps right, one line each inside the strip
  if (debt > 0) {
    ctx.fillStyle = '#e3b3ff'; ctx.font = '900 15px system-ui, sans-serif';
    ctx.fillText('DEBT ' + debt + ' \u00b7 ambush +30%', 762, 35);
  }
  drawScrapIcon(ctx, 952, 23, 0.85, '#ffd94d');
  ctx.fillStyle = '#ffffff'; ctx.font = '900 23px system-ui, sans-serif';
  ctx.fillText(String(state.scraps), 972, 24);
  ctx.restore();
}

const ICON_DRAW = {
  frost: (ctx, x, y) => { ctx.strokeStyle = '#aee9ff'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3;
      ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 16, y - Math.sin(a) * 16);
      ctx.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); ctx.stroke(); } },
  ember: (ctx, x, y) => { ctx.fillStyle = '#ff9a3c'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y - 20);
    ctx.quadraticCurveTo(x + 16, y - 2, x + 10, y + 14);
    ctx.quadraticCurveTo(x, y + 22, x - 10, y + 14);
    ctx.quadraticCurveTo(x - 16, y - 2, x, y - 20); ctx.fill(); ctx.stroke(); },
  magnet: (ctx, x, y) => { ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.arc(x, y - 2, 14, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 19, y - 4, 10, 16); ctx.fillRect(x + 9, y - 4, 10, 16); },
  bell: (ctx, x, y) => drawBellIcon(ctx, x, y, 1.15, '#ffb340'),
  flame: (ctx, x, y) => ICON_DRAW.ember(ctx, x, y),
  heart: (ctx, x, y) => { ctx.fillStyle = '#ff5f7a';
    ctx.beginPath(); ctx.moveTo(x, y + 17);
    ctx.bezierCurveTo(x - 24, y - 2, x - 15, y - 20, x, y - 8);
    ctx.bezierCurveTo(x + 15, y - 20, x + 24, y - 2, x, y + 17); ctx.fill(); },
  scrap: (ctx, x, y) => drawScrapIcon(ctx, x, y, 1.15, '#ffd94d'),
  eye: (ctx, x, y) => { ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(x, y, 19, 12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#e34fd0'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); },
  boot: (ctx, x, y) => { ctx.fillStyle = '#8fd8c8';
    ctx.fillRect(x - 8, y - 18, 15, 26); ctx.fillRect(x - 8, y + 4, 26, 11); },
  key: (ctx, x, y) => { ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x - 9, y - 6, 9, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x + 17, y + 17);
    ctx.moveTo(x + 9, y + 9); ctx.lineTo(x + 17, y + 5); ctx.stroke(); },
  blade: (ctx, x, y) => { ctx.fillStyle = '#dff7ef';
    ctx.beginPath(); ctx.moveTo(x + 16, y - 20); ctx.lineTo(x + 4, y + 8); ctx.lineTo(x - 6, y + 2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x - 4, y + 4); ctx.lineTo(x - 15, y + 17); ctx.stroke(); },
  leaf: (ctx, x, y) => { ctx.fillStyle = '#69b36a';
    ctx.beginPath(); ctx.ellipse(x, y, 11, 19, 0.6, 0, 7); ctx.fill(); },
  compass: (ctx, x, y) => { ctx.strokeStyle = '#b8f1e8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.stroke();
    ctx.fillStyle = '#ff5f4d';
    ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x + 6, y + 4); ctx.lineTo(x - 6, y + 4);
    ctx.closePath(); ctx.fill(); },
};

export function drawHotbar(ctx, state) {
  // polish22: 4 small tiles only (swing verb + heal/silence/gear keys);
  // scraps moved to the top strip, MAP key gone — the chart is in-world.
  const slot = 46, gap = 6, n = 4;
  const w = n * slot + (n - 1) * gap + 16, h = slot + 24;
  const x = (1024 - w) / 2, y = 640 - h - 36; // footer counts strip below
  ctx.save();
  ctx.fillStyle = 'rgba(16,10,8,0.82)';
  ctx.strokeStyle = 'rgba(255,223,158,0.4)'; ctx.lineWidth = 1.8;
  roundRect(ctx, x, y, w, h, 11); ctx.fill(); ctx.stroke();
  const item = state.inventory.find(r => r.swing) || state.inventory[0];
  const tx0 = x + 8, ty = y + 6;
  ctx.fillStyle = 'rgba(74,44,8,0.95)'; ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 2.6;
  roundRect(ctx, tx0, ty, slot, slot, 8); ctx.fill(); ctx.stroke();
  if (item && ICON_DRAW[item.icon]) {
    ctx.save(); ctx.translate(tx0 + slot / 2, ty + 17); ctx.scale(0.72, 0.72);
    ICON_DRAW[item.icon](ctx, 0, 0); ctx.restore();
    const VERB = { cone: 'FREEZE', arc: 'BURN', magnet: 'PULL' };
    ctx.fillStyle = '#ffb340'; ctx.font = '900 10px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(item.swing ? VERB[item.swing] + ' \u2605' : 'RELIC', tx0 + slot / 2, ty + slot + 1);
  }
  const KEYS = [['F', 'HEAL 10'], ['G', 'SILENCE 12'], ['TAB', 'GEAR']];
  for (let i = 0; i < 3; i++) {
    const tx = x + 8 + (1 + i) * (slot + gap);
    ctx.fillStyle = 'rgba(14,20,42,0.92)';
    ctx.strokeStyle = 'rgba(57,213,242,0.55)'; ctx.lineWidth = 1.8;
    roundRect(ctx, tx, ty, slot, slot, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 ' + (KEYS[i][0].length > 1 ? 14 : 20) + 'px system-ui, sans-serif';
    ctx.fillText(KEYS[i][0], tx + slot / 2, ty + 17);
    ctx.fillStyle = '#b8f1e8'; ctx.font = '900 9.5px system-ui, sans-serif';
    ctx.fillText(KEYS[i][1], tx + slot / 2, ty + slot + 1);
  }
  ctx.restore();
}

export function drawLedger(ctx, state) {
  if (!state.ledger) return;
  ctx.save();
  ctx.font = '900 19px system-ui, sans-serif';
  const w = ctx.measureText(state.ledger).width + 36;
  const x = 16, y = 158;
  ctx.fillStyle = 'rgba(8,12,28,0.94)';
  ctx.strokeStyle = '#7ee08a'; ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, 40, 11); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d9ffd9';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.ledger, x + w / 2, y + 21);
  ctx.restore();
}

export function drawScaleStrip(ctx) {
  const y = 608, h = 32;
  ctx.save();
  ctx.fillStyle = 'rgba(26,15,8,0.97)'; // bronze footer
  ctx.fillRect(0, y, 1024, h);
  ctx.fillStyle = '#ffb340';
  ctx.fillRect(0, y, 1024, 3);
  const parts = [[String(FLOORS), ' NAMED FLOORS · '], [String(TOTAL_ROOMS), ' ROOMS · '],
                 [String(RELIC_COUNT), ' RELICS · '], [String(SWING_REWRITES), ' SWING-REWRITES · '],
                 [String(MONSTER_KIND_COUNT), ' FOES + '], ['WARDEN', '']];
  ctx.font = '900 21px system-ui, sans-serif';
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let total = 0;
  for (const [n, t] of parts) total += ctx.measureText(n + t).width;
  let cx = (1024 - total) / 2;
  for (const [n, t] of parts) {
    ctx.fillStyle = '#ffb340';
    ctx.fillText(n, cx, y + h / 2 + 2);
    cx += ctx.measureText(n).width;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(t, cx, y + h / 2 + 2);
    cx += ctx.measureText(t).width;
  }
  ctx.restore();
}

export function drawGearScreen(ctx, state) {
  if (!state.gearOpen) return;
  const x = 462, y = 92, w = 546, h = 452;
  ctx.save();
  ctx.fillStyle = 'rgba(16,24,48,0.38)'; ctx.fillRect(0, 0, 1024, 640);
  ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  ctx.fillStyle = 'rgba(9,14,30,0.97)';
  ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 3.5;
  roundRect(ctx, x, y, w, h, 18); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffdf9e'; ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText(state.gearTitle || 'GEAR', x + 26, y + 34);
  ctx.fillStyle = '#b8f1e8'; ctx.font = '900 18px system-ui, sans-serif';
  const left = 9 - state.bell;
  ctx.fillText(state.scraps + ' SCRAPS · BELL ' + state.bell + '/9 · ' +
    (left > 0 ? left + (left === 1 ? ' RING' : ' RINGS') + ' TO WAKE THE WARDEN' : 'WARDEN AWAKE'),
    x + 26, y + 68);
  ctx.strokeStyle = 'rgba(255,179,64,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 26, y + 88); ctx.lineTo(x + w - 26, y + 88); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 19px system-ui, sans-serif';
  ctx.fillText('EQUIPPED RELICS', x + 26, y + 108);
  for (let i = 0; i < 4; i++) {
    const ry = y + 120 + i * 44, item = state.inventory[i];
    ctx.fillStyle = item && item.swing ? 'rgba(58,36,3,0.95)' : 'rgba(20,30,56,0.9)';
    ctx.strokeStyle = item && item.swing ? '#ffb340' : 'rgba(184,241,232,0.4)';
    ctx.lineWidth = item && item.swing ? 3 : 2;
    roundRect(ctx, x + 26, ry, w - 52, 40, 10); ctx.fill(); ctx.stroke();
    if (item) {
      if (ICON_DRAW[item.icon]) { ctx.save(); ctx.translate(x + 56, ry + 22); ctx.scale(0.85, 0.85); ICON_DRAW[item.icon](ctx, 0, 0); ctx.restore(); }
      ctx.fillStyle = '#ffffff'; ctx.font = '900 18px system-ui, sans-serif';
      ctx.fillText(item.name + (item.swing ? '  ★' : ''), x + 88, ry + 22);
      ctx.fillStyle = '#b8f1e8'; ctx.font = '800 16px system-ui, sans-serif';
      ctx.textAlign = 'right'; ctx.fillText(item.blurb, x + w - 42, ry + 22); ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.font = '800 18px system-ui, sans-serif';
      ctx.fillText('empty slot', x + 88, ry + 22);
    }
  }
  const cy = y + 120 + 4 * 44 + 14;
  ctx.fillStyle = '#7ee08a'; ctx.font = '900 21px system-ui, sans-serif';
  ctx.fillText('CHOOSE 1 UPGRADE', x + 26, cy);
  const choices = state.chooseRelics || [];
  for (let i = 0; i < choices.length; i++) {
    const cw = (w - 52 - 20) / 3, cx = x + 26 + i * (cw + 10);
    ctx.fillStyle = 'rgba(16,42,34,0.95)'; ctx.strokeStyle = '#7ee08a'; ctx.lineWidth = 2.5;
    roundRect(ctx, cx, cy + 14, cw, 100, 12); ctx.fill(); ctx.stroke();
    if (ICON_DRAW[choices[i].icon]) { ctx.save(); ctx.translate(cx + cw / 2, cy + 36); ctx.scale(0.9, 0.9); ICON_DRAW[choices[i].icon](ctx, 0, 0); ctx.restore(); }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff'; ctx.font = '900 16px system-ui, sans-serif';
    ctx.fillText(choices[i].name, cx + cw / 2, cy + 64);
    ctx.fillStyle = '#b8f1e8'; ctx.font = '800 14px system-ui, sans-serif';
    ctx.fillText(choices[i].tag, cx + cw / 2, cy + 82);
    const cur = currentSwing(state), nxt = choices[i].swing ? SWINGS[choices[i].swing] : null;
    const delta = nxt ? 'DMG ' + cur.dmg + '\u2192' + nxt.dmg + ' · reach ' + nxt.reach
      : choices[i].id === 'second-bell' ? 'pause 0s\u21924s at BELL 9/9' : choices[i].blurb;
    ctx.fillStyle = '#7ee08a'; ctx.font = '900 12.5px system-ui, sans-serif';
    ctx.fillText(delta, cx + cw / 2, cy + 100);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillText(MONSTER_KIND_COUNT + ' foes incl. Deaf Cantor · Bronze Vest · Ringer Acolyte · Snuffer Shade', x + 26, y + h - 14);
  ctx.restore();
}

export function gradeRun(state) {
  const cleared = (state.floor - 1) * ROOMS_PER_FLOOR + state.explored.size;
  const score = Math.round(cleared / TOTAL_ROOMS * 55 + state.inventory.length * 6 +
    state.hero.hp / state.hero.maxHp * 15 + state.bell * 1.5 - (state.bellDebt || 0) * 2);
  const letter = score >= 85 ? 'S' : score >= 70 ? 'A' : score >= 55 ? 'B' :
    score >= 40 ? 'C' : score >= 25 ? 'D' : 'E';
  return { cleared, score, letter };
}

export function drawRunLedger(ctx, state) {
  if (!state.ledgerOpen) return;
  const g = gradeRun(state);
  ctx.save();
  ctx.fillStyle = 'rgba(10,14,30,0.55)'; ctx.fillRect(0, 0, 1024, 640);
  const x = 172, y = 54, w = 680, h = 520;
  ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  ctx.fillStyle = 'rgba(9,14,30,0.98)'; ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 3.5;
  roundRect(ctx, x, y, w, h, 18); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffdf9e';
  ctx.font = '900 32px system-ui, sans-serif';
  ctx.fillText('THE CHOIR LEDGER', x + 28, y + 36);
  ctx.fillStyle = '#b8f1e8'; ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText('floor ' + state.floor + '/' + FLOORS + ' · ' + g.cleared + '/' + TOTAL_ROOMS +
    ' rooms · BELL ' + state.bell + '/9 · debt ' + (state.bellDebt || 0) + ' below', x + 28, y + 66);
  ctx.fillStyle = 'rgba(74,44,8,0.95)'; ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + w - 66, y + 50, 40, 0, 7); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffb340';
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText(g.letter, x + w - 66, y + 44);
  ctx.fillStyle = '#ffdf9e'; ctx.font = '900 13px system-ui, sans-serif';
  ctx.fillText('GRADE ' + g.score, x + w - 66, y + 74);
  const colW = (w - 56 - 14) / 2;
  for (let i = 0; i < FLOORS; i++) {
    const col = i < 11 ? 0 : 1, row = i < 11 ? i : i - 11;
    const rx = x + 28 + col * (colW + 14), ry = y + 92 + row * 27, f = i + 1;
    const here = f === state.floor, done = f < state.floor, boss = f === FLOORS;
    ctx.fillStyle = here ? 'rgba(74,44,8,0.95)' : done ? 'rgba(16,42,34,0.9)' : 'rgba(20,30,56,0.75)';
    ctx.strokeStyle = here ? '#ffb340' : boss ? '#e34fd0' : 'rgba(150,170,210,0.4)';
    ctx.lineWidth = here || boss ? 2.5 : 1.5;
    roundRect(ctx, rx, ry, colW, 24, 7); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'left'; ctx.font = '900 13.5px system-ui, sans-serif';
    ctx.fillStyle = here ? '#ffdf9e' : done ? '#7ee08a' : '#cfe0f5';
    ctx.fillText((done ? '✓ ' : here ? '▶ ' : '· ') + 'F' + f + ' ' +
      FLOOR_NAMES[i].replace(/^THE /, ''), rx + 10, ry + 13);
    ctx.textAlign = 'right'; ctx.font = '800 12.5px system-ui, sans-serif';
    ctx.fillStyle = boss ? '#e38cff' : '#b8f1e8';
    ctx.fillText(boss ? 'WARDEN' : done ? '14/14' : here ? state.explored.size + '/14' : '14 rm',
      rx + colW - 10, ry + 13);
  }
  const ty = y + 92 + 11 * 27 + 14;
  const cells = [[state.inventory.length + ' held', 'RELICS / ' + RELIC_COUNT],
    [String(state.scraps), 'SCRAPS'], [Math.ceil(state.hero.hp) + '/' + state.hero.maxHp, 'HP KEPT']];
  for (let i = 0; i < 3; i++) {
    const cw = (w - 56 - 20) / 3, cx = x + 28 + i * (cw + 10);
    ctx.fillStyle = 'rgba(20,30,56,0.92)'; ctx.strokeStyle = 'rgba(255,179,64,0.55)'; ctx.lineWidth = 2;
    roundRect(ctx, cx, ty, cw, 52, 10); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
    ctx.font = '900 24px system-ui, sans-serif';
    ctx.fillText(cells[i][0], cx + cw / 2, ty + 20);
    ctx.fillStyle = '#b8f1e8'; ctx.font = '900 12px system-ui, sans-serif';
    ctx.fillText(cells[i][1], cx + cw / 2, ty + 41);
  }
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffdf9e';
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.fillText('NEXT: NEED +1 RING ' + state.nextRelic.name +
    ' · quiet +' + (3 + state.floor) + ' scraps', x + w / 2, ty + 76);
  ctx.restore();
}
