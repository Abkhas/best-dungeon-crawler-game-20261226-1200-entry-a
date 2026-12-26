// gear-changes-fight.js — gear that visibly rewrites the swing, not +2
// stat sticks: FROST BELL = freezing cone, EMBER HAMMER = wide burning
// arc + knockback, SCRAP MAGNET = pull field that chips monsters and
// drags loot in. Pickup swaps attack shape in the very next frame.
export const SWINGS = {
  blade:  { name: 'LANTERN BLADE', shape: 'arc',    reach: 150, arc: 1.7, dmg: 16, color: '#ffdf9e' },
  cone:   { name: 'FROST BELL',    shape: 'cone',   reach: 235, arc: 1.15, dmg: 14, color: '#aee9ff' },
  arc:    { name: 'EMBER HAMMER',  shape: 'arc',    reach: 185, arc: 2.5, dmg: 24, color: '#ff9a3c' },
  magnet: { name: 'SCRAP MAGNET',  shape: 'magnet', reach: 215, arc: 6.29, dmg: 9, color: '#ffd94d' },
};

export function currentSwing(state) {
  const gear = state.inventory.find(r => r.swing);
  return SWINGS[gear ? gear.swing : 'blade'];
}

export function frostCone(state, angle) { return swingHits(state, angle, SWINGS.cone, m => { m.slow = 1.6; m.frozen = Math.max(m.frozen || 0, 0.9); }); }
export function emberArc(state, angle) {
  return swingHits(state, angle, SWINGS.arc, m => {
    const d = Math.hypot(m.x - state.hero.x, m.y - state.hero.y) || 1;
    m.vx = (m.x - state.hero.x) / d * 380; m.vy = (m.y - state.hero.y) / d * 380; m.stun = 0.22;
  });
}
export function scrapMagnet(state) {
  const hits = swingHits(state, 0, SWINGS.magnet, m => {
    const d = Math.hypot(state.hero.x - m.x, state.hero.y - m.y) || 1;
    m.x += (state.hero.x - m.x) / d * 26; m.y += (state.hero.y - m.y) / d * 26;
  });
  for (const loot of state.loot) {           // loot visibly flies to hero
    const d = Math.hypot(state.hero.x - loot.x, state.hero.y - loot.y);
    if (d < 300 && d > 8) { loot.x += (state.hero.x - loot.x) / d * 14; loot.y += (state.hero.y - loot.y) / d * 14; }
  }
  return hits;
}

function swingHits(state, angle, swing, extra) {
  const hero = state.hero, hits = [];
  const bonus = state.inventory.reduce((s, r) => s + (r.dmg || 0), 0);
  for (const m of state.monsters) {
    if (m.hp <= 0) continue;
    const dx = m.x - hero.x, dy = m.y - hero.y;
    const d = Math.hypot(dx, dy);
    if (d > swing.reach + m.kind.r) continue;
    let da = Math.abs(((Math.atan2(dy, dx) - angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    if (swing.shape !== 'magnet' && da > swing.arc / 2 + 0.25) continue;
    const crit = Math.random() < 0.06 + state.inventory.reduce((s, r) => s + (r.crit || 0), 0);
    const dmg = Math.round((swing.dmg + bonus) * (crit ? 2 : 1) * (0.9 + Math.random() * 0.25));
    m.hp -= dmg; m.flash = 1; m.stun = Math.max(m.stun, 0.18);
    if (extra) extra(m);
    hits.push({ monster: m, dmg, crit, x: m.x, y: m.y - m.kind.r - 8 });
  }
  return hits;
}
