// hud-health-inventory.js — HP plate (788,16,220,84) numerals >=32px +
// 8-segment bar whose missing segments match the numbers; inventory
// (744,548) 4 tiles 60x60 icons only, newest gear amber glow + raised rim,
// scrap count with the same gear icon as floor loot labels.
import { roundRect } from './bell-counter.js';
import { drawScrapIcon, drawBellIcon } from './door-choice.js';

export function drawHealthPlate(ctx, state) {
  const x = 788, y = 16, w = 220, h = 84, hero = state.hero;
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
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('HP ' + Math.ceil(hero.hp) + '/' + hero.maxHp, x + 58, y + 27);
  // 8-segment bar; filled segments = ceil(hp/max*8), last one red when critical
  const segs = 8, filled = Math.ceil(hero.hp / hero.maxHp * segs);
  for (let i = 0; i < segs; i++) {
    const sx = x + 16 + i * 24;
    ctx.fillStyle = i < filled ? (hero.hp / hero.maxHp <= 0.25 ? '#ff5f4d' : '#7ee08a') : '#1c2947';
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5;
    roundRect(ctx, sx, y + 54, 20, 16, 4); ctx.fill(); ctx.stroke();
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

export function drawInventory(ctx, state) {
  const x = 744, y = 512;
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const tx = x + i * 66, newest = i === state.inventory.length - 1 && state.inventory.length > 0;
    const item = state.inventory[i];
    ctx.fillStyle = 'rgba(8,12,28,0.92)';
    ctx.strokeStyle = newest ? '#ffb340' : 'rgba(184,241,232,0.5)';
    ctx.lineWidth = newest ? 4 : 2;
    roundRect(ctx, tx, y - (newest ? 5 : 0), 60, 60, 11); ctx.fill(); ctx.stroke();
    if (newest) {
      ctx.strokeStyle = 'rgba(255,179,64,0.45)'; ctx.lineWidth = 8;
      roundRect(ctx, tx - 3, y - 8, 66, 66, 13); ctx.stroke();
    }
    if (item && ICON_DRAW[item.icon]) ICON_DRAW[item.icon](ctx, tx + 30, y + 30 - (newest ? 5 : 0));
    else if (!item) {
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(tx + 30, y + 30, 13, 0, 7); ctx.stroke();
    }
  }
  // scrap purse above the tiles: count + what silence costs, priced
  ctx.fillStyle = 'rgba(8,12,28,0.92)';
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2.5;
  roundRect(ctx, x - 44, y - 46, 308, 40, 11); ctx.fill(); ctx.stroke();
  drawScrapIcon(ctx, x - 20, y - 26, 0.9, '#ffd94d');
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 23px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(state.scraps + ' SCRAPS', x, y - 25);
  ctx.fillStyle = '#b8f1e8';
  ctx.font = '800 18px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('-1 RING: 12', x + 252, y - 25);
  ctx.restore();
}

// Named gear worn/held, plate tied to the hero by a leader line: swing
// gear first (it is in his hand), then worn pieces, name + priced effect.
export function drawGearPlate(ctx, state) {
  const x = 376, y = 486, w = 312, h = 92;
  const swing = state.inventory.filter(r => r.swing);
  const worn = state.inventory.filter(r => !r.swing).reverse();
  const gear = [...swing, ...worn].slice(0, 3);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,179,64,0.75)'; ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(Math.max(x + 30, Math.min(x + w - 30, state.hero.x)), y);
  ctx.lineTo(state.hero.x, state.hero.y + 46);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(8,12,28,0.94)';
  ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 13); ctx.fill(); ctx.stroke();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  if (!gear.length) {
    ctx.fillStyle = '#b8f1e8';
    ctx.font = '800 19px system-ui, sans-serif';
    ctx.fillText('NO GEAR YET', x + 18, y + 30);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('loud door pays relics', x + 18, y + 60);
  }
  gear.forEach((item, i) => {
    const ly = y + 18 + i * 28;
    if (ICON_DRAW[item.icon]) ICON_DRAW[item.icon](ctx, x + 26, ly);
    ctx.fillStyle = item.swing ? '#ffdf9e' : '#ffffff';
    ctx.font = '900 20px system-ui, sans-serif';
    ctx.fillText(item.name, x + 52, ly);
    const nw = ctx.measureText(item.name).width;
    ctx.fillStyle = '#b8f1e8';
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.fillText(item.tag || item.blurb, x + 60 + nw, ly);
  });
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
  const parts = [['3', ' FLOORS  \u00b7  '], ['36', ' ROOMS  \u00b7  '],
                 ['18', ' RELICS  \u00b7  '], ['5', ' FOES + '], ['WARDEN', '']];
  ctx.font = '900 33px system-ui, sans-serif';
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
