// floor-rooms.js — 9 floors x 14 rooms = 126 rooms, counted in code.
// Nine floors for nine rings: each floor is named, grows darker and
// tougher, and tempts louder. Rooms are seeded so a run is reproducible.
export const FLOORS = 9;
export const ROOMS_PER_FLOOR = 14;
export const TOTAL_ROOMS = FLOORS * ROOMS_PER_FLOOR; // 126
export const FLOOR_NAMES = ['THE ASH VESTRY','THE QUIET GALLERY','THE MOTH STAIR',
  'THE DROWNED CHOIR','THE CRACKED CHOIR','THE EMBER VAULT','THE BONE ORCHARD',
  'THE LAST CONFESSIONAL','THE WARDEN\'S THROAT'];
const TINTS = ['#8a5f4a','#855a48','#7d5546','#76503f','#6e4a3c','#654438','#5c3e34','#52362e','#482e2a'];

export function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function generateFloor(floor, seed) {
  const rnd = seededRandom(seed + floor * 7919);
  const rooms = [];
  for (let i = 0; i < ROOMS_PER_FLOOR; i++) {
    rooms.push({
      floor, index: i, name: FLOOR_NAMES[floor - 1],
      gridX: i % 5, gridY: Math.floor(i / 5),
      // fewer, bigger foes: 3 early, 5 deep — combat reads at a glance
      monsterCount: Math.min(3 + Math.floor((floor - 1) / 3) + Math.floor(i / 6), 5),
      torchRadius: Math.max(225, 340 - floor * 13),   // thinner light deeper
      hpScale: 1 + (floor - 1) * 0.2 + i * 0.02,      // tougher deeper
      loudRich: rnd() < Math.min(0.8, 0.3 + floor * 0.05),
      hasStair: i === ROOMS_PER_FLOOR - 1,
      tint: TINTS[floor - 1],
      rubbleSeed: Math.floor(rnd() * 1e9),
    });
  }
  return rooms;
}

export function descendStair(state) {
  if (state.floor >= FLOORS) { state.won = true; state.over = true; return 'escaped'; }
  state.floor += 1;
  state.roomIndex = 0;
  state.explored = new Set([0]);
  state.rooms = generateFloor(state.floor, state.seed);
  return 'descended';
}
