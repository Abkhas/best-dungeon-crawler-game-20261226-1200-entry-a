// relic-table.js — 18 relics. The first three REWRITE your swing (frost
// cone, ember arc, scrap magnet); the rest visibly change numbers/effects.
// Title counts are counted from this table: 18 relics, 3 swing-rewrites.
export const RELICS = [
  { id: 'frost-bell',   name: 'FROST BELL',   icon: 'frost',  swing: 'cone',   blurb: 'swing becomes a freezing cone' },
  { id: 'ember-hammer', name: 'EMBER HAMMER', icon: 'ember',  swing: 'arc',    blurb: 'wide burning arc + knockback' },
  { id: 'scrap-magnet', name: 'SCRAP MAGNET', icon: 'magnet', swing: 'magnet', blurb: 'pulls loot in, chips monsters' },
  { id: 'bell-clapper', name: 'BELL CLAPPER', icon: 'bell',   dmg: 4,  blurb: '+4 damage, louder hits' },
  { id: 'lantern-oil',  name: 'LANTERN OIL',  icon: 'flame',  light: 70, blurb: 'bigger lantern pool' },
  { id: 'quiet-shoes',  name: 'QUIET SHOES',  icon: 'boot',   speed: 28, blurb: '+28 px/s, softer steps' },
  { id: 'iron-heart',   name: 'IRON HEART',   icon: 'heart',  maxHp: 20, blurb: '+20 max health' },
  { id: 'scrap-purse',  name: 'SCRAP PURSE',  icon: 'scrap',  scrapBonus: 2, blurb: '+2 scraps per pickup' },
  { id: 'warden-eye',   name: 'WARDEN EYE',   icon: 'eye',    crit: 0.18, blurb: '18% crit, double numbers' },
  { id: 'frost-vein',   name: 'FROST VEIN',   icon: 'frost',  slow: 0.35, blurb: 'hits slow monsters 35%' },
  { id: 'ember-soles',  name: 'EMBER SOLES',  icon: 'flame',  dashTrail: true, blurb: 'dash leaves burning trail' },
  { id: 'magnet-glove', name: 'MAGNET GLOVE', icon: 'magnet', pull: 90, blurb: 'loot flies to you from afar' },
  { id: 'bone-key',     name: 'BONE KEY',     icon: 'key',    blurb: 'one loud door rings free' },
  { id: 'second-bell',  name: 'SECOND BELL',  icon: 'bell',   blurb: 'at 9/9, Warden pauses 4s' },
  { id: 'glass-dagger', name: 'GLASS DAGGER', icon: 'blade',  dmg: 7, blurb: '+7 damage, fragile pride' },
  { id: 'moss-cloak',   name: 'MOSS CLOAK',   icon: 'leaf',   regen: 1, blurb: 'regrow 1 HP per room' },
  { id: 'echo-chime',   name: 'ECHO CHIME',   icon: 'bell',   echo: true, blurb: 'every 5th swing echoes' },
  { id: 'stair-compass',name: 'STAIR COMPASS',icon: 'compass',blurb: 'stair always marked cyan' },
];
export const RELIC_COUNT = RELICS.length; // 18
export const SWING_REWRITES = RELICS.filter(r => r.swing).length; // 3

export function relicForRoom(floor, roomIndex, seed) {
  const i = Math.abs(seed * 31 + floor * 7 + roomIndex * 13) % RELICS.length;
  return RELICS[i];
}
export function relicById(id) { return RELICS.find(r => r.id === id); }
