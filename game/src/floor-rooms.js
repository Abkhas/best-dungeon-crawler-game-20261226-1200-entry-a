// floor-rooms.js — 9 floors x 14 rooms = 126 rooms, counted in code.
// Nine floors for nine rings: each floor is named, grows darker and
// tougher, and tempts louder. Rooms are seeded so a run is reproducible.
export const FLOORS = 9;
export const ROOMS_PER_FLOOR = 14;
export const TOTAL_ROOMS = FLOORS * ROOMS_PER_FLOOR; // 126
export const FLOOR_NAMES = ['THE ASH CRYPT','THE MOSS GALLERY','THE MOTH STAIR',
  'THE DROWNED CHOIR','THE CRACKED CHOIR','THE EMBER VAULT','THE BONE ORCHARD',
  'THE FLOODED VAULT','EMBER WARDEN HALL'];
// polish6: every floor is a real biome — palette + props + light, not a tint.
// F1 ash-grey crypt / F5 terracotta choir / F8 teal flooded vault /
// F9 ember Warden hall read as different places at sheet size.
export const BIOMES = [
 { id:'crypt',   tiles:['#c9c6bc','#bab6aa','#d4d0c4','#aca79b','#c0bcb0','#cec9bc'], wall:'#3e465e', wallDark:'#22283e', accent:'#cfd4d8', banner:'#3c4652', prop:'crypt' },
 { id:'moss',    tiles:['#6d7a52','#5f6e4a','#77855c','#556544','#687653'], wall:'#55624a', wallDark:'#2e3628', accent:'#b8d89a', banner:'#33502e', prop:'moss' },
 { id:'moth',    tiles:['#6a5a7d','#5d4f70','#75648a','#52455f','#655674'], wall:'#574a68', wallDark:'#2c2438', accent:'#d9c8ff', banner:'#4a3060', prop:'moth' },
 { id:'drowned', tiles:['#3e5a74','#36506a','#47667f','#2f465e','#3d5a70'], wall:'#3a5068', wallDark:'#1c2a3a', accent:'#9fd8e8', banner:'#1e3a50', prop:'flooded' },
 { id:'choir',   tiles:['#e8dcbc','#dfd0aa','#efe3c4','#d5c298','#e3d4b2','#ecdfc0'], wall:'#35406e', wallDark:'#1c2447', accent:'#ffb340', banner:'#6e2438', prop:'choir' },
 { id:'ember',   tiles:['#d0a583','#c29473','#dab08d','#b88868','#caa07e'], wall:'#5c2e3a', wallDark:'#331a24', accent:'#ff9a3c', banner:'#5c1e14', prop:'ember' },
 { id:'bone',    tiles:['#a89a80','#9c8e74','#b4a68c','#8f8068','#a2947a'], wall:'#8a7c64', wallDark:'#4a4032', accent:'#f0e6cc', banner:'#5c5240', prop:'bone' },
 { id:'flooded', tiles:['#7fc4c2','#6db3b5','#8fd0cb','#5fa6ad','#76bcba','#96d6cf'], wall:'#24505e', wallDark:'#122e3a', accent:'#7ef0e0', banner:'#14505c', prop:'flooded' },
 { id:'warden',  tiles:['#c99a7d','#bb8a6e','#d4a888','#ae7c62','#c29072'], wall:'#4a2438', wallDark:'#2c1424', accent:'#ff7a3c', banner:'#4a140e', prop:'ember' },
];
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
      tint: TINTS[floor - 1], biome: BIOMES[floor - 1],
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
