// monster-ai.js — 12 foe kinds + Warden, each name = its mechanic (trait
// consumed in combat/AI below), art = drawn archetype in monsters-drawn.
export const MONSTER_KINDS = [
  { id:'swarm',   art:'swarm',   name:'Gloam Pup',    r:26, hp:18, speed:118, dmg:6,  color:'#3fa7a0', intent:'chase' },
  { id:'caster',  art:'caster',  name:'Veil Cantor',  r:34, hp:26, speed:62,  dmg:9,  color:'#7a5fd0', intent:'cast' },
  { id:'brute',   art:'brute',   name:'Sump Brute',   r:52, hp:78, speed:44,  dmg:14, color:'#2e5fa3', intent:'slam' },
  { id:'lunger',  art:'lunger',  name:'Thorn Skitter',r:30, hp:24, speed:92,  dmg:10, color:'#69b36a', intent:'lunge' },
  { id:'stalker', art:'stalker', name:'Hooded Umbra', r:36, hp:34, speed:104, dmg:11, color:'#7a3fd1', intent:'flank', trait:'shadow' },
  { id:'clapper', art:'swarm',   name:'Clapper Imp',  r:24, hp:22, speed:138, dmg:7,  color:'#c9862e', intent:'chase', trait:'freezeResist' },
  { id:'deaf',    art:'caster',  name:'Deaf Cantor',  r:34, hp:38, speed:58,  dmg:10, color:'#8a8f6a', intent:'cast',  trait:'freezeProof' },
  { id:'vest',    art:'brute',   name:'Bronze Vest',  r:44, hp:96, speed:40,  dmg:13, color:'#a06a38', intent:'slam',  trait:'armored' },
  { id:'ringer',  art:'caster',  name:'Ringer Acolyte',r:32,hp:30, speed:66,  dmg:8,  color:'#b05a8a', intent:'cast',  trait:'stackTax' },
  { id:'snuffer', art:'stalker', name:'Snuffer Shade',r:34, hp:30, speed:112, dmg:12, color:'#3a3f6e', intent:'flank', trait:'shadow' },
  { id:'hound',   art:'lunger',  name:'Patina Hound', r:30, hp:28, speed:98,  dmg:10, color:'#4f9a8a', intent:'lunge', trait:'regen' },
  { id:'husk',    art:'swarm',   name:'Choir Husk',   r:38, hp:54, speed:52,  dmg:9,  color:'#9a7a4a', intent:'chase', trait:'regen' },
];
export const MONSTER_KIND_COUNT = MONSTER_KINDS.length; // 12
const ORDER = [2,4,6,0,9,7,3,10,1,11,5,8];
export function roomFoeKinds(room) { // the room's real roster, spawn + map agree
  const out = [];
  for (let i = 0; i < room.monsterCount; i++)
    out.push(MONSTER_KINDS[ORDER[(i + room.index * 3 + (room.floor || 1)) % ORDER.length]]);
  return out;
}

export function spawnMonsters(room, rnd, avoid) {
  const out = [];
  const kinds = roomFoeKinds(room);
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
    if (m.kind.trait === 'regen') m.hp = Math.min(m.maxHp, m.hp + dt * 1.6); // patina/husk regrow
    const shadowed = m.kind.trait === 'shadow' && m.shadowed; // set in combat light check
    const sp = m.kind.speed * (m.slow > 0 ? 0.55 : 1) * (shadowed ? 1.3 : m.kind.trait === 'shadow' ? 0.75 : 1);
    m.slow = Math.max(0, m.slow - dt);
    let mx = dx / d, my = dy / d;
    if (m.kind.intent === 'cast') {           // keeps range, telegraphs casts
      if (d < 260) { mx = -mx; my = -my; }
      m.telegraph = d < 420 ? Math.min(1, m.telegraph + dt * 1.4) : 0;
      if (m.telegraph >= 1) { m.telegraph = 0; state.bolts.push({ x: m.x, y: m.y - 30, vx: dx / d * 260, vy: dy / d * 260, r: 9 });
        if (m.kind.trait === 'stackTax' && state.tollCharge > 0) { // Ringer tolls your stack away
          state.tollCharge--; state.message = 'RINGER TOLLED — TOLL STACK -1'; state.messageT = 2; } }
    }
    if (m.kind.intent === 'flank') {          // flanks: orbits toward hero's side
      const px = -my, py = mx, side = Math.sin(state.time * 0.9 + m.phase) > 0 ? 1 : -1;
      mx = mx * 0.55 + px * side * 0.85; my = my * 0.55 + py * side * 0.85;
      const n = Math.hypot(mx, my) || 1; mx /= n; my /= n;
    }
    if (m.kind.intent === 'lunge') {           // pauses, telegraphs, dashes
      m.telegraph = d < 300 ? Math.min(1, m.telegraph + dt * 1.8) : Math.max(0, m.telegraph - dt);
      if (m.telegraph >= 1) { m.vx = dx / d * 520; m.vy = dy / d * 520; m.stun = 0.32; m.telegraph = 0; }
    }
    if (m.kind.intent === 'slam') m.telegraph = d < 150 ? Math.min(1, m.telegraph + dt * 1.2) : 0;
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
