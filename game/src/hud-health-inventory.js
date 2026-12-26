// hud-health-inventory.js — slim HP plate + named hotbar + caption +
// ledger; HP numerals >=32px +
// 8-segment bar whose missing segments match the numbers; inventory
// (744,548) 4 tiles 60x60 icons only, newest gear amber glow + raised rim,
// scrap count with the same gear icon as floor loot labels.
import { roundRect } from './bell-counter.js';
import { drawScrapIcon, drawBellIcon } from './door-choice.js';

export function drawHealthPlate(ctx, state) {
  const x = 788, y = 12, w = 220, h = 66, hero = state.hero;
  ctx.save();
  ctx.fillStyle = 'rgba(8,12,28,0.92)';
  ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14); ctx.fill(); ctx.stroke();
  // heart glyph
  ctx.fillStyle = '#ff5f7a'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 42);
  ctx.bezierCurveTo(x + 6, y + 24, x + 14, y + 6, x + 30, y + 18);
  ctx.bezierCurveTo(x + 46, y + 6, x + 54, y + 24, x + 30, y + 42);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('HP ' + Math.ceil(hero.hp) + '/' + hero.maxHp, x + 58, y + 22);
  // 8-segment bar; filled segments = ceil(hp/max*8), last one red when critical
  const segs = 8, filled = Math.ceil(hero.hp / hero.maxHp * segs);
  for (let i = 0; i < segs; i++) {
    const sx = x + 16 + i * 24;
    ctx.fillStyle = i < filled ? (hero.hp / hero.maxHp <= 0.25 ? '#ff5f4d' : '#7ee08a') : '#1c2947';
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5;
    roundRect(ctx, sx, y + 42, 20, 15, 4); ctx.fill(); ctx.stroke();
  }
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

// Slim named hotbar along the foot: 4 gear slots (icon + name + priced
// tag, swing gear highlighted as ACTIVE) plus the scrap purse chip whose
// price buys silence. One strip replaces the old gear plate + tile grid,
// so the room, not panels, fills the frame.
export function drawHotbar(ctx, state) {
  const y = 518, h = 58, slotW = 150, gap = 5, chipW = 142;
  const totalW = chipW + gap + 4 * slotW + 3 * gap;
  const x = 218; // caption owns the bottom-left floor
  ctx.save();
  // scrap purse chip: count + what silence costs, priced
  ctx.fillStyle = 'rgba(8,12,28,0.92)';
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, chipW, h, 12); ctx.fill(); ctx.stroke();
  drawScrapIcon(ctx, x + 22, y + 29, 0.95, '#ffd94d');
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 18px system-ui, sans-serif';
  ctx.fillText(state.scraps + ' SCRAPS', x + 42, y + 20);
  ctx.fillStyle = '#b8f1e8';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText('-1 RING: 12', x + 42, y + 42);
  for (let i = 0; i < 4; i++) {
    const tx = x + chipW + gap + i * (slotW + gap);
    const item = state.inventory[i];
    const active = !!(item && item.swing);
    ctx.fillStyle = active ? 'rgba(58,36,3,0.95)' : 'rgba(8,12,28,0.92)';
    ctx.strokeStyle = active ? '#ffb340' : 'rgba(184,241,232,0.45)';
    ctx.lineWidth = active ? 3.5 : 2;
    roundRect(ctx, tx, y, slotW, h, 12); ctx.fill(); ctx.stroke();
    if (item && ICON_DRAW[item.icon]) {
      ctx.save(); ctx.translate(tx + 27, y + 29); ctx.scale(0.92, 0.92);
      ICON_DRAW[item.icon](ctx, 0, 0); ctx.restore();
      ctx.fillStyle = active ? '#ffdf9e' : '#ffffff';
      ctx.font = '900 15px system-ui, sans-serif';
      ctx.fillText(item.name, tx + 47, y + 20);
      ctx.fillStyle = '#b8f1e8';
      ctx.font = '800 13px system-ui, sans-serif';
      ctx.fillText(active ? '★ ' + (item.tag || '') : (item.tag || item.blurb), tx + 47, y + 42);
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(tx + 27, y + 29, 12, 0, 7); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.font = '800 14px system-ui, sans-serif';
      ctx.fillText('empty slot', tx + 47, y + 29);
    }
  }
  ctx.restore();
}

// One-line mechanic caption, bottom-left over the floor (not a panel):
// the whole game in a sentence a still can carry.
export function drawCaption(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(5,8,20,0.72)';
  roundRect(ctx, 14, 528, 196, 48, 10); ctx.fill();
  ctx.fillStyle = '#ffdf9e';
  ctx.font = 'italic 800 16px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('Every ring you take', 24, 543);
  ctx.fillText('wakes the Warden.', 24, 563);
  ctx.restore();
}

// Room-cleared ledger chip (boss/escape proof), under the HP plate.
export function drawLedger(ctx, state) {
  if (!state.ledger) return;
  ctx.save();
  ctx.font = '900 19px system-ui, sans-serif';
  const w = ctx.measureText(state.ledger).width + 36;
  const x = 16, y = 142;
  ctx.fillStyle = 'rgba(8,12,28,0.94)';
  ctx.strokeStyle = '#7ee08a'; ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, 40, 11); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d9ffd9';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.ledger, x + w / 2, y + 21);
  ctx.restore();
}

// Giant scale strip along the foot of every frame: the whole game's size
// in one line, numbers amber, readable at 384 wide.
export function drawScaleStrip(ctx) {
  const y = 584, h = 56;
  ctx.save();
  ctx.fillStyle = 'rgba(5,8,20,0.96)';
  ctx.fillRect(0, y, 1024, h);
  ctx.fillStyle = '#ffb340';
  ctx.fillRect(0, y, 1024, 4);
  const parts = [['3', ' FLOORS · '], ['36', ' ROOMS · '], ['18', ' RELICS · '],
                 ['3', ' SWING-REWRITES · '], ['5', ' FOES + '], ['WARDEN', '']];
  ctx.font = '900 25px system-ui, sans-serif';
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let total = 0;
  for (const [n, t] of parts) total += ctx.measureText(n + t).width;
  let cx = (1024 - total) / 2;
  for (const [n, t] of parts) {
    ctx.fillStyle = '#ffb340';
    ctx.fillText(n, cx, y + h / 2 + 3);
    cx += ctx.measureText(n).width;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(t, cx, y + h / 2 + 3);
    cx += ctx.measureText(t).width;
  }
  ctx.restore();
}
