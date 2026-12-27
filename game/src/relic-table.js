// relic-table.js — 42 relics. The first three REWRITE your swing (frost
// cone, ember arc, scrap magnet); the rest visibly change numbers/effects
// (dmg/crit/speed/light/maxHp/scrap/regen/pull all consumed in code).
// Title counts are counted from this table: 42 relics, 3 swing-rewrites.
export const RELICS = [
 { id: 'frost-bell', name: 'FROST BELL', icon: 'frost', swing: 'cone', blurb: 'swing becomes a freezing cone', tag: 'freeze cone' },
 { id: 'ember-hammer', name: 'EMBER HAMMER', icon: 'ember', swing: 'arc', blurb: 'wide burning arc + knockback', tag: 'burning arc' },
 { id: 'scrap-magnet', name: 'SCRAP MAGNET', icon: 'magnet', swing: 'magnet', blurb: 'pulls loot in, chips monsters', tag: 'pull + chip' },
 { id: 'bell-clapper', name: 'BELL CLAPPER', icon: 'bell', dmg: 4, blurb: '+4 damage, louder hits', tag: '+4 damage' },
 { id: 'lantern-oil', name: 'BELLFOUNDER OIL', icon: 'flame', light: 70, blurb: 'pool +70, shades exposed', tag: '+70 light' },
 { id: 'quiet-shoes', name: 'QUIET SHOES', icon: 'boot', speed: 28, blurb: '+28 px/s, softer steps', tag: '+28 speed' },
 { id: 'iron-heart', name: 'CLAPPER HEART', icon: 'heart', maxHp: 20, blurb: '+20 max health', tag: '+20 HP' },
 { id: 'scrap-purse', name: 'TITHE PURSE', icon: 'scrap', scrapBonus: 2, blurb: '+2 scraps per pickup', tag: '+2 / pickup' },
 { id: 'warden-eye', name: 'WARDEN EYE', icon: 'eye', crit: 0.18, blurb: '18% crit, double numbers', tag: '18% crit x2' },
 { id: 'frost-vein', name: 'FROST VEIN', icon: 'frost', slow: 0.35, blurb: 'hits slow monsters 35%', tag: 'hits slow 35%' },
 { id: 'ember-soles', name: 'EMBER SOLES', icon: 'flame', dashTrail: true, blurb: 'dash leaves burning trail', tag: 'dash burns trail' },
 { id: 'magnet-glove', name: 'MAGNET GLOVE', icon: 'magnet', pull: 90, blurb: 'loot flies to you from afar', tag: 'loot flies to you' },
 { id: 'bone-key', name: 'BONE KEY', icon: 'key', blurb: 'one loud door rings free', tag: '1 loud door free' },
 { id: 'second-bell', name: 'SECOND BELL', icon: 'bell', blurb: 'at 9/9, Warden pauses 4s', tag: 'Warden pauses 4s' },
 { id: 'glass-dagger', name: 'GLASS DAGGER', icon: 'blade', dmg: 7, blurb: '+7 damage, fragile pride', tag: '+7 damage' },
 { id: 'moss-cloak', name: 'MOSS CLOAK', icon: 'leaf', regen: 1, blurb: 'regrow 1 HP per room', tag: '+1 HP / room' },
 { id: 'echo-chime', name: 'ECHO CHIME', icon: 'bell', echo: true, blurb: 'every 5th swing echoes', tag: '5th swing echoes' },
 { id: 'stair-compass',name: 'STAIR COMPASS',icon: 'compass',blurb: 'stair always marked cyan', tag: 'stair marked cyan' },
 { id: 'toll-hammer', name: 'TOLL HAMMER', icon: 'bell', dmg: 5, blurb: '+5 damage, bell-deep hits', tag: '+5 damage' },
 { id: 'cinder-heart', name: 'CINDER HEART', icon: 'heart', maxHp: 14, blurb: '+14 max health, warm core', tag: '+14 HP' },
 { id: 'gilded-purse', name: 'GILDED PURSE', icon: 'scrap', scrapBonus: 3, blurb: '+3 scraps per pickup', tag: '+3 / pickup' },
 { id: 'swift-heels', name: 'SWIFT HEELS', icon: 'boot', speed: 22, blurb: '+22 px/s between doors', tag: '+22 speed' },
 { id: 'sun-lantern', name: 'SUN LANTERN', icon: 'flame', light: 55, blurb: 'wider torchlight pool', tag: '+55 light' },
 { id: 'keen-eye', name: 'KEEN EYE', icon: 'eye', crit: 0.12, blurb: 'crits come twice as often', tag: 'more crits x2' },
 { id: 'thorn-mail', name: 'THORN MAIL', icon: 'leaf', regen: 1, blurb: 'regrow 1 HP per room', tag: '+1 HP / room' },
 { id: 'grave-key', name: 'GRAVE KEY', icon: 'key', blurb: 'one loud door rings free', tag: '1 loud door free' },
 { id: 'echo-blade', name: 'ECHO BLADE', icon: 'blade', dmg: 4, blurb: '+4 damage, ringing edge', tag: '+4 damage' },
 { id: 'bronze-clapper',name:'BRONZE CLAPPER',icon:'bell', dmg: 5, blurb: '+5 damage, bell-metal hits', tag: '+5 damage' },
 { id: 'choir-pipe', name: 'CHOIR PIPE', icon: 'flame', light: 60, blurb: 'choir-light widens the pool', tag: '+60 light' },
 { id: 'nave-boots', name: 'NAVE BOOTS', icon: 'boot', speed: 26, blurb: '+26 px/s down the nave', tag: '+26 speed' },
 { id: 'toll-ward', name: 'TOLL WARD', icon: 'heart', maxHp: 16, blurb: '+16 max health, warded', tag: '+16 HP' },
 { id: 'scrap-choir', name: 'SCRAP CHOIR', icon: 'scrap', scrapBonus: 2, blurb: '+2 scraps per pickup', tag: '+2 / pickup' },
 { id: 'keen-clapper', name: 'KEEN CLAPPER', icon: 'eye', crit: 0.14, blurb: '14% crit, bell-sharp', tag: '14% crit x2' },
 { id: 'frost-choir', name: 'FROST CHOIR', icon: 'frost', dmg: 3, crit: 0.08, blurb: '+3 damage, 8% crit', tag: '+3 dmg, crit' },
 { id: 'ember-choir', name: 'EMBER CHOIR', icon: 'ember', dmg: 6, blurb: '+6 damage, choir of embers', tag: '+6 damage' },
 { id: 'magnet-choir', name: 'MAGNET CHOIR', icon: 'magnet', pull: 90, blurb: 'loot flies to you from afar', tag: 'loot flies to you' },
 { id: 'bone-bell', name: 'BONE BELL', icon: 'bell', maxHp: 12, dmg: 2, blurb: '+12 HP, +2 damage', tag: '+12 HP, +2 dmg' },
 { id: 'quiet-choir', name: 'QUIET CHOIR', icon: 'boot', speed: 18, light: 40, blurb: '+18 speed, +40 light', tag: 'swift + lit' },
 { id: 'gilded-clapper',name:'GILDED CLAPPER',icon:'scrap', scrapBonus: 2, blurb: '+2 scraps per pickup', tag: '+2 / pickup' },
 { id: 'warden-tooth', name: 'WARDEN TOOTH', icon: 'blade', crit: 0.16, blurb: '16% crit, his own tooth', tag: '16% crit x2' },
 { id: 'moss-bell', name: 'MOSS BELL', icon: 'leaf', regen: 1, blurb: 'regrow 1 HP per room', tag: '+1 HP / room' },
 { id: 'echo-choir', name: 'ECHO CHOIR', icon: 'bell', dmg: 4, crit: 0.06, blurb: '+4 damage, 6% crit', tag: '+4 dmg, crit' },
];
export const RELIC_COUNT = RELICS.length; // 42
export const SWING_REWRITES = RELICS.filter(r => r.swing).length; // 3

export function relicForRoom(floor, roomIndex, seed) {
 const i = Math.abs(seed * 31 + floor * 7 + roomIndex * 13) % RELICS.length;
 return RELICS[i];
}
export function relicById(id) { return RELICS.find(r => r.id === id); }
