// floor-rooms.js — 3 floors x 12 rooms = 36 rooms, counted in code.
// Each floor grows harder: darker/thinner torch, denser+tougher monster
// mixes, more loud temptation. Rooms are seeded so a run is reproducible.
export const FLOORS = 3;
export const ROOMS_PER_FLOOR = 12;
export const TOTAL_ROOMS = FLOORS * ROOMS_PER_FLOOR; // 36

export function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function generateFloor(floor, seed) {
  const rnd = seededRandom(seed + floor * 7919);
  const rooms = [];
  for (let i = 0; i < ROOMS_PER_FLOOR; i++) {
    rooms.push({
      floor, index: i,
      gridX: i % 4, gridY: Math.floor(i / 4),
      monsterCount: Math.min(3 + floor + Math.floor(i / 3), 8),
      torchRadius: 290 - floor * 28,               // thinner light deeper
      hpScale: 1 + (floor - 1) * 0.45 + i * 0.03,  // tougher deeper
      loudRich: rnd() < 0.35 + floor * 0.15,
      hasStair: i === ROOMS_PER_FLOOR - 1,
      tint: ['#1b2a4a', '#16263f', '#101d33'][floor - 1],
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
