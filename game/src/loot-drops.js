// loot-drops.js — loot on the floor that reads as loot at a glance:
// >=44px pieces, black outline, off-palette glint, floating label whose
// icon matches the inventory slot it will light. Scraps matter: H buys
// a heal for 10, so the quiet door is a real choice, not a fake one.
import { drawScrapIcon, drawBellIcon } from './door-choice.js';

export const HEAL_COST_SCRAPS = 10;

export function dropLoot(state, x, y, kind, amount) {
  state.loot.push({ x, y, kind, amount: amount || 1, bob: Math.random() * 6.28, vx: (Math.random() - 0.5) * 90, vy: -60 - Math.random() * 60 });
}

export function updateLoot(state, dt) {
  const hero = state.hero;
  for (const l of state.loot) {
    l.x += (l.vx || 0) * dt; l.y += (l.vy || 0) * dt;
    l.vx *= 0.88; l.vy = (l.vy || 0) * 0.88 + 30 * dt;
    const pull = state.inventory.some(r => r.pull) ? 190 : 78;
    const d = Math.hypot(hero.x - l.x, hero.y - l.y);
    if (d < pull && d > 6) { l.x += (hero.x - l.x) / d * 260 * dt; l.y += (hero.y - l.y) / d * 260 * dt; }
    if (d < 42 && !l.taken) {
      l.taken = true;
      if (l.kind === 'scrap') state.scraps += l.amount + (state.inventory.some(r => r.scrapBonus) ? 2 : 0);
      if (l.kind === 'heart') hero.hp = Math.min(hero.maxHp, hero.hp + 14);
      if (l.kind === 'relic') state.pendingRelic = l.relic;
      state.pickupFlash = 1;
    }
  }
  state.loot = state.loot.filter(l => !l.taken);
}

export function drawLoot(ctx, state, time) {
  for (const l of state.loot) {
    const bob = Math.sin(time * 3 + l.bob) * 4;
    ctx.save(); ctx.translate(l.x, l.y + bob);
    // highlight ring + glint sparkle
    ctx.strokeStyle = 'rgba(255,217,77,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 24, 30, 10, 0, 0, 7); ctx.stroke();
    if (l.kind === 'scrap') {
      // a PILE of scrap gears on the floor, not one coin icon
      for (const [px, py, pr] of [[-20, 10, 17], [18, 12, 15], [0, -6, 21]]) {
        ctx.beginPath(); ctx.arc(px, py, pr, 0, 7);
        ctx.fillStyle = '#ffd94d'; ctx.fill();
        ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 4; ctx.stroke();
        drawScrapIcon(ctx, px, py, pr / 22, '#7a5410');
      }
    } else if (l.kind === 'heart') {
      ctx.fillStyle = '#ff5f7a'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 20);
      ctx.bezierCurveTo(-30, -2, -20, -26, 0, -12);
      ctx.bezierCurveTo(20, -26, 30, -2, 0, 20);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(-9, -10, 5, 0, 7); ctx.fill();
    } else { // relic on a stone pedestal: magenta bell-gem, off-palette
      ctx.fillStyle = '#41598c'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-26, 44); ctx.lineTo(-16, 18); ctx.lineTo(16, 18); ctx.lineTo(26, 44);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5a76ad'; ctx.fillRect(-30, 12, 60, 9); ctx.strokeRect(-30, 12, 60, 9);
      ctx.fillStyle = '#e34fd0'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -28); ctx.lineTo(22, -4); ctx.lineTo(12, 24); ctx.lineTo(-12, 24); ctx.lineTo(-22, -4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      drawBellIcon(ctx, 0, 0, 0.85, '#fff0fb');
    }
    // glint
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    const gx = 20, gy = -22;
    ctx.beginPath();
    ctx.moveTo(gx - 8, gy); ctx.lineTo(gx + 8, gy);
    ctx.moveTo(gx, gy - 8); ctx.lineTo(gx, gy + 8);
    ctx.stroke();
    ctx.restore();
  }
}

// Floating loot labels drawn as a top pass (above sprites and darkness)
// so a price is never occluded by the hero or a monster standing on it.
export function drawLootLabels(ctx, state, time) {
  // polish5 declutter: only the relic carries a price tag in-world
  for (const l of state.loot.filter(l => l.kind === 'relic')) {
    const bob = Math.sin(time * 3 + l.bob) * 4;
    ctx.save(); ctx.translate(l.x, l.y + bob);
    // floating label, icon matches lit inventory slot
    ctx.font = '900 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const multi = state.loot.filter(x => x.kind === 'relic').length > 1;
    const label = multi ? l.relic.name : '+1 RING · ' + l.relic.name;
    const lw = ctx.measureText(label).width + 22;
    ctx.fillStyle = 'rgba(8,12,28,0.88)';
    ctx.beginPath(); ctx.roundRect(-lw / 2, -62, lw, 30, 9); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(5,8,20,0.9)';
    ctx.strokeText(label, 0, -40);
    ctx.fillStyle = '#ffffff'; ctx.fillText(label, 0, -40);
    ctx.restore();
  }
}
