// monster-ai.js — 5 monster kinds, distinct silhouette + scale + behaviour,
// plus the Warden. Intent icons (intent-icons.js) telegraph each behaviour
// so a still frame reads as tactics, not blobs.
export const MONSTER_KINDS = [
  { id: 'swarm',   name: 'Gloam Pup',    r: 26, hp: 18, speed: 118, dmg: 6,  color: '#3fa7a0', intent: 'chase' },
  { id: 'caster',  name: 'Veil Cantor',  r: 34, hp: 26, speed: 62,  dmg: 9,  color: '#7a5fd0', intent: 'cast' },
  { id: 'brute',   name: 'Sump Brute',   r: 52, hp: 78, speed: 44,  dmg: 14, color: '#2e5fa3', intent: 'slam' },
  { id: 'lunger',  name: 'Thorn Skitter',r: 30, hp: 24, speed: 92,  dmg: 10, color: '#69b36a', intent: 'lunge' },
  { id: 'stalker', name: 'Hooded Umbra', r: 36, hp: 34, speed: 104, dmg: 11, color: '#7a3fd1', intent: 'flank' },
];
export const MONSTER_KIND_COUNT = MONSTER_KINDS.length; // 5

export function spawnMonsters(room, rnd, avoid) {
  const out = [];
  const kinds = [];
  const order = [0, 3, 1, 4, 2, 0, 3, 4, 1, 2];
  for (let i = 0; i < room.monsterCount; i++) kinds.push(MONSTER_KINDS[order[(i + room.index) % order.length]]);
  for (const k of kinds) {
    let x = 0, y = 0, tries = 0;
    do {
      x = 150 + rnd() * 730; y = 190 + rnd() * 360; tries++;
    } while (Math.hypot(x - avoid.x, y - avoid.y) < 190 && tries < 20);
    const hp = Math.round(k.hp * room.hpScale);
    out.push({ kind: k, x, y, hp, maxHp: hp, vx: 0, vy: 0, stun: 0, slow: 0,
               phase: rnd() * 6.28, telegraph: 0, flash: 0, frozen: 0 });
  }
  return out;
}

export function updateMonsters(state, dt) {
  const hero = state.hero;
  for (const m of state.monsters) {
    if (m.hp <= 0) continue;
    m.flash = Math.max(0, m.flash - dt * 6);
    if (m.frozen > 0) { m.frozen -= dt; continue; } // bell toll froze it solid
    if (m.stun > 0) { m.stun -= dt; m.x += m.vx * dt; m.y += m.vy * dt; m.vx *= 0.86; m.vy *= 0.86; continue; }
    const dx = hero.x - m.x, dy = hero.y - m.y;
    const d = Math.hypot(dx, dy) || 1;
    const sp = m.kind.speed * (m.slow > 0 ? 0.55 : 1);
    m.slow = Math.max(0, m.slow - dt);
    let mx = dx / d, my = dy / d;
    if (m.kind.id === 'caster') {           // keeps range, telegraphs casts
      if (d < 260) { mx = -mx; my = -my; }
      m.telegraph = d < 420 ? Math.min(1, m.telegraph + dt * 1.4) : 0;
      if (m.telegraph >= 1) { m.telegraph = 0; state.bolts.push({ x: m.x, y: m.y - 30, vx: dx / d * 260, vy: dy / d * 260, r: 9 }); }
    }
    if (m.kind.id === 'stalker') {          // flanks: orbits toward hero's side
      const px = -my, py = mx, side = Math.sin(state.time * 0.9 + m.phase) > 0 ? 1 : -1;
      mx = mx * 0.55 + px * side * 0.85; my = my * 0.55 + py * side * 0.85;
      const n = Math.hypot(mx, my) || 1; mx /= n; my /= n;
    }
    if (m.kind.id === 'lunger') {           // pauses, telegraphs, dashes
      m.telegraph = d < 300 ? Math.min(1, m.telegraph + dt * 1.8) : Math.max(0, m.telegraph - dt);
      if (m.telegraph >= 1) { m.vx = dx / d * 520; m.vy = dy / d * 520; m.stun = 0.32; m.telegraph = 0; }
    }
    if (m.kind.id === 'brute') m.telegraph = d < 150 ? Math.min(1, m.telegraph + dt * 1.2) : 0;
    if (d > m.kind.r + 26) { m.x += mx * sp * dt; m.y += my * sp * dt; }
    m.x = Math.max(90, Math.min(950, m.x));
    m.y = Math.max(170, Math.min(590, m.y));
    if (m.telegraph < 0.2) m.tollPaid = false;
    if (d < m.kind.r + 30 && hero.dashT > 0 && m.telegraph > 0.55 && !m.tollPaid && !state.over) {
      m.tollPaid = true; m.telegraph = 0; m.stun = Math.max(m.stun, 0.35);
      state.tollCharge = Math.min(3, (state.tollCharge || 0) + 1);
      state.message = 'DODGED — +1 TOLL (next swing +6)'; state.messageT = 2;
    } else if (d < m.kind.r + 30 && hero.iframes <= 0 && !state.over) {
      if (m.telegraph > 0.55) state.bellDebt = (state.bellDebt || 0) + 1;
      hero.hp -= m.kind.dmg; hero.iframes = 0.7; hero.flash = 1;
      state.shake = Math.max(state.shake, 5);
      if (hero.hp <= 0) { hero.hp = 0; state.over = true; state.won = false; state.deathCause = m.kind.name; }
    }
  }
  state.monsters = state.monsters.filter(m => m.hp > 0 || m.flash > 0);
}
