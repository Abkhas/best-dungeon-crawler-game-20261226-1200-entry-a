// hero-combat.js — snappy movement that reads clearly: WASD/arrows at
// 235 px/s, mouse aim, click/space swing toward the cursor, Shift dash
// with i-frames. The hero is the only warm figure in an ink-blue room:
// amber cloak, near-white core, black outline, lantern in the off hand.
import { HERO_SPEED_PX_S } from './bell-counter.js';
import { currentSwing, frostCone, emberArc, scrapMagnet } from './gear-changes-fight.js';

export function updateHero(state, input, dt) {
  const hero = state.hero;
  hero.iframes = Math.max(0, hero.iframes - dt);
  hero.flash = Math.max(0, hero.flash - dt * 5);
  hero.cooldown = Math.max(0, hero.cooldown - dt);
  let mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let my = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const n = Math.hypot(mx, my) || 1;
  const speed = HERO_SPEED_PX_S + state.inventory.reduce((s, r) => s + (r.speed || 0), 0);
  const dashing = input.dash && hero.dashCd <= 0 && (mx || my);
  if (dashing) { hero.dashT = 0.15; hero.dashCd = 0.85; hero.iframes = Math.max(hero.iframes, 0.22); }
  hero.dashCd = Math.max(0, (hero.dashCd || 0) - dt);
  hero.dashT = Math.max(0, (hero.dashT || 0) - dt);
  const mult = hero.dashT > 0 ? 3.1 : 1;
  if (mx || my) {
    hero.x += mx / n * speed * mult * dt;
    hero.y += my / n * speed * mult * dt;
    hero.walkPhase += dt * 11;
    hero.facing = mx < 0 ? -1 : mx > 0 ? 1 : hero.facing;
  }
  hero.x = Math.max(80, Math.min(955, hero.x));
  hero.y = Math.max(185, Math.min(595, hero.y));
  hero.aimAngle = Math.atan2(state.aim.y - (hero.y - 18), state.aim.x - hero.x);
}

export function swingAttack(state) {
  const hero = state.hero;
  if (hero.cooldown > 0 || state.over) return [];
  const swing = currentSwing(state);
  hero.cooldown = 0.41;                       // 70+130+210ms, pace never drags
  hero.swingT = 0.26;
  state.swingFx = { shape: swing.shape, angle: hero.aimAngle, arc: swing.arc,
                    reach: swing.reach, color: swing.color, t: 0.26, dur: 0.26 };
  let hits;
  if (swing.shape === 'cone') hits = frostCone(state, hero.aimAngle);
  else if (swing.shape === 'magnet') hits = scrapMagnet(state);
  else if (swing.name === 'EMBER HAMMER') hits = emberArc(state, hero.aimAngle);
  else hits = emberArcSoft(state, hero.aimAngle);
  for (const h of hits) {
    state.fx.push({ kind: 'star', x: h.monster.x, y: h.monster.y - 10, t: 0.3, dur: 0.3 });
    state.fx.push({ kind: 'dmg', x: h.x, y: h.y, text: String(h.dmg), crit: h.crit, t: 0.85, dur: 0.85 });
    if (h.monster.hp <= 0) state.kills.push(h.monster);
  }
  if (hits.length) state.shake = Math.max(state.shake, 3);
  return hits;
}

function emberArcSoft(state, angle) {
  // base lantern blade: same arc test, gentler knockback (in gear file terms)
  const before = state.monsters.map(m => m.hp);
  const hits = emberArc(state, angle);
  state.monsters.forEach((m, i) => { if (before[i] !== m.hp) { m.vx *= 0.45; m.vy *= 0.45; } });
  return hits;
}

// Hero >=96px tall, mid-swing pose driven by swingT, lantern pool anchor.
export function drawHero(ctx, state, time) {
  const hero = state.hero;
  const bob = Math.sin(hero.walkPhase) * 3;
  const swingP = hero.swingT > 0 ? 1 - hero.swingT / 0.26 : 0;
  ctx.save();
  ctx.translate(hero.x, hero.y + bob);
  ctx.scale(1.3, 1.3); // polish7: hero LARGE, never shrunk
  // shadow + bone-cyan ground ring: hero separates from monsters at 384
  ctx.fillStyle = 'rgba(0,0,0,0.66)'; // polish8 ground ellipse + long SE cast shadow
  ctx.beginPath(); ctx.ellipse(10, 57, 54, 14, 0.1, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.beginPath(); ctx.moveTo(-34, 54); ctx.lineTo(44, 54); ctx.lineTo(128, 92); ctx.lineTo(8, 92); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(184,241,232,0.95)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, 52, 46, 14, 0, 0, 7); ctx.stroke();
  if (hero.iframes > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.55;
  // cloak (warm amber, the only warm figure)
  const cloak = ctx.createLinearGradient(0, -58, 0, 54);
  cloak.addColorStop(0, hero.flash > 0.4 ? '#ffffff' : '#ffb340');
  cloak.addColorStop(0.55, '#f07f2e');
  cloak.addColorStop(1, '#b44a1e');
  ctx.fillStyle = cloak;
  const cloakPath = () => {
    ctx.beginPath();
    ctx.moveTo(0, -62);
    ctx.quadraticCurveTo(48, -54, 50, -4);
    ctx.quadraticCurveTo(52, 36, 38, 56);
    ctx.lineTo(18, 43); ctx.lineTo(0, 58); ctx.lineTo(-18, 43); ctx.lineTo(-38, 56);
    ctx.quadraticCurveTo(-52, 36, -50, -4);
    ctx.quadraticCurveTo(-48, -54, 0, -62);
    ctx.closePath();
  };
  // bright rim first (lantern halo), then fill + black edge inside it
  cloakPath();
  ctx.strokeStyle = 'rgba(255,220,160,0.85)'; ctx.lineWidth = 7; ctx.stroke();
  cloakPath(); ctx.fill();
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 5; ctx.stroke();
  // painterly cloak folds: shaded seams down the amber cloth
  ctx.strokeStyle = 'rgba(120,48,14,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const fx of [-34, -18, 20, 36]) {
    ctx.beginPath(); ctx.moveTo(fx * 0.55, -34);
    ctx.quadraticCurveTo(fx, 8, fx * 0.9, 48); ctx.stroke();
  }
  // woven-cloth texture: deterministic speckle over the cloak
  for (let i = 0; i < 26; i++) {
    const tx2 = Math.sin(i * 37.7) * 40, ty2 = -44 + (i * 29 % 92);
    ctx.fillStyle = i % 2 ? 'rgba(255,226,170,0.20)' : 'rgba(110,44,12,0.22)';
    ctx.beginPath(); ctx.ellipse(tx2, ty2, 3.4, 2, 0.4, 0, 7); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,240,200,0.35)';
  ctx.beginPath(); ctx.ellipse(-24, -30, 15, 30, 0.35, 0, 7); ctx.fill();
  // near-white core tunic
  ctx.fillStyle = '#fff6dd';
  ctx.beginPath();
  ctx.moveTo(0, -34); ctx.lineTo(22, 8); ctx.lineTo(13, 44); ctx.lineTo(-13, 44); ctx.lineTo(-22, 8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(10,15,34,0.55)'; ctx.lineWidth = 3; ctx.stroke();
  // belt + bell buckle
  ctx.fillStyle = '#3a2403'; ctx.fillRect(-22, 16, 44, 9);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(0, 20, 7, 0, 7); ctx.fill();
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 2.5; ctx.stroke();
  // worn gear shows on the body: IRON HEART emblem on the chest
  if (state.inventory.some(r => r.id === 'iron-heart')) {
    ctx.fillStyle = '#ff5f7a'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-13, -6, -7, -18, 0, -10);
    ctx.bezierCurveTo(7, -18, 13, -6, 0, 6);
    ctx.fill(); ctx.stroke();
  }
  // hood + face
  ctx.fillStyle = '#f07f2e';
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, -46, 27, 0, 7); ctx.fill(); ctx.stroke();
  // hood shadow: face in warm darkness, amber eyes — painterly, not cartoon
  const face = ctx.createRadialGradient(-6, -54, 4, 0, -44, 24);
  face.addColorStop(0, '#8a5a34'); face.addColorStop(0.6, '#4a2e1a'); face.addColorStop(1, '#241408');
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(0, -46, 21, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,130,0.8)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -46, 24, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke(); // hood rim light
  ctx.fillStyle = '#ffcf7a';
  ctx.shadowColor = 'rgba(255,180,80,0.95)'; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.arc(-6.5, -45, 2.9, 0, 7); ctx.arc(6.5, -45, 2.9, 0, 7); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,223,170,0.5)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-4, -33); ctx.lineTo(5, -33); ctx.stroke();
  // scarf tail
  ctx.fillStyle = '#e34f6a';
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -28);
  ctx.quadraticCurveTo(-44, -18 + Math.sin(time * 5) * 5, -52, 4);
  ctx.quadraticCurveTo(-30, 2, -16, -12);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // lantern arm (left)
  ctx.strokeStyle = '#b44a1e'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-30, -14); ctx.quadraticCurveTo(-52, 2, -54, 22); ctx.stroke();
  // lantern: bright core + cage
  ctx.fillStyle = '#fff3cf';
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 4;
  roundBox(ctx, -72, 16, 34, 42, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffb340';
  const oilBoost = state.inventory.some(r => r.id === 'lantern-oil') ? 5 : 0;
  ctx.beginPath(); ctx.arc(-55, 37, 10 + oilBoost + Math.sin(time * 9) * 1.2, 0, 7); ctx.fill();
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-72, 29); ctx.lineTo(-38, 29); ctx.moveTo(-72, 45); ctx.lineTo(-38, 45); ctx.stroke();
  ctx.beginPath(); ctx.arc(-55, 14, 9, Math.PI, 0); ctx.stroke();
  // sword arm (right), rotated by aim + swing sweep
  const armA = hero.aimAngle + (hero.swingT > 0 ? -0.9 + swingP * 1.8 : 0.35);
  ctx.save();
  ctx.translate(30, -16); ctx.rotate(armA);
  ctx.strokeStyle = '#f07f2e'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(30, 0); ctx.stroke();
  // blade tinted by current gear
  const swing = currentSwing(state);
  ctx.fillStyle = swing.color;
  ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(30, -6); ctx.lineTo(96, -2); ctx.lineTo(108, 2); ctx.lineTo(96, 7); ctx.lineTo(30, 7);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a2403'; ctx.fillRect(24, -10, 8, 21);
  // held gear charm at the guard: frost bell / ember head / magnet ring
  const held = state.inventory.find(r => r.swing);
  if (held && held.id === 'frost-bell') {
    ctx.fillStyle = '#aee9ff'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(28, 12); ctx.quadraticCurveTo(38, 14, 39, 24);
    ctx.lineTo(42, 30); ctx.lineTo(22, 30); ctx.lineTo(25, 24);
    ctx.quadraticCurveTo(26, 14, 28, 12);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(32, 34, 3.5, 0, 7); ctx.fill();
  } else if (held && held.id === 'ember-hammer') {
    ctx.fillStyle = '#ff9a3c'; ctx.strokeStyle = '#0a0f22'; ctx.lineWidth = 3;
    ctx.fillRect(88, -16, 26, 30); ctx.strokeRect(88, -16, 26, 30);
  } else if (held && held.id === 'scrap-magnet') {
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(96, 0, 13, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

function roundBox(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
