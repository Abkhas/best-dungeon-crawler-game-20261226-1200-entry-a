// floor-rooms.js — 21 floors x 14 rooms = 294 rooms, counted in code.
// Every floor is named and generated with its own biome palette + props;
// the bell's 9 rings are the Warden clock, independent of floor count.
// Rooms are seeded so a run is reproducible.
export const FLOORS = 21;
export const ROOMS_PER_FLOOR = 14;
export const TOTAL_ROOMS = FLOORS * ROOMS_PER_FLOOR; // 294
export const FLOOR_NAMES = ['THE ASH CRYPT', 'THE MOSS GALLERY', 'THE MOTH STAIR', 'THE DROWNED CHOIR', 'THE EMBER VAULT', 'THE BONE ORCHARD', 'THE VERDIGRIS NAVE', 'THE SILT CHAPEL', 'THE IRON CHOIR', 'THE GLASS BELFRY', 'THE CRACKED CHOIR', 'THE TOLLING DEEP', 'THE BRONZE NAVE', 'THE CINDER CHOIR', 'THE FLOODED STAIR', 'THE SALT BELFRY', 'THE FLOODED VAULT', 'THE HOLLOW CHOIR', 'THE EMBER BELFRY', 'THE LAST NAVE', 'EMBER WARDEN HALL'];
export const BIOMES = [
 { id:'f1', tiles:['#c9c6bc', '#bab6aa', '#d4d0c4', '#aca79b'], wall:'#3e465e', wallDark:'#22283e', accent:'#cfd4d8', banner:'#3c4652', prop:'crypt' },
 { id:'f2', tiles:['#a8b98a', '#9aad7c', '#b4c496', '#93a471'], wall:'#55624a', wallDark:'#2e3628', accent:'#d8f0b8', banner:'#33502e', prop:'moss' },
 { id:'f3', tiles:['#b3a3cc', '#a491bd', '#c0b1d6', '#9987b0'], wall:'#574a68', wallDark:'#2c2438', accent:'#e6d9ff', banner:'#4a3060', prop:'moth' },
 { id:'f4', tiles:['#8fb4c9', '#7fa6bd', '#9ec2d4', '#7499ae'], wall:'#3a5068', wallDark:'#1c2a3a', accent:'#c8ecf8', banner:'#1e3a50', prop:'flooded' },
 { id:'f5', tiles:['#e0b48f', '#d4a67e', '#eac09c', '#c99a72'], wall:'#5c2e3a', wallDark:'#331a24', accent:'#ff9a3c', banner:'#5c1e14', prop:'ember' },
 { id:'f6', tiles:['#cbbfa3', '#bcae90', '#d8cbb0', '#b0a084'], wall:'#8a7c64', wallDark:'#4a4032', accent:'#f7eed2', banner:'#5c5240', prop:'bone' },
 { id:'f7', tiles:['#a9cdb8', '#98bfa8', '#b8d8c4', '#8ab29a'], wall:'#2e5a4a', wallDark:'#18362c', accent:'#aef0d0', banner:'#14503c', prop:'moss' },
 { id:'f8', tiles:['#d8c9a3', '#cbb98f', '#e4d4ae', '#bfae84'], wall:'#6a5a3a', wallDark:'#3e341e', accent:'#ffe9b0', banner:'#5c4a1e', prop:'crypt' },
 { id:'f9', tiles:['#b9c2d4', '#a8b3c6', '#c6cede', '#9aa7bc'], wall:'#3a4460', wallDark:'#202840', accent:'#dbe6ff', banner:'#2c3654', prop:'choir' },
 { id:'f10', tiles:['#c4e2e0', '#b0d4d2', '#d2eae8', '#a2c6c4'], wall:'#2e5a66', wallDark:'#183842', accent:'#b8fff4', banner:'#14505c', prop:'moth' },
 { id:'f11', tiles:['#eecf96', '#e2ba76', '#f6ddaa', '#d6ab5e'], wall:'#5c3a54', wallDark:'#33202f', accent:'#ffb340', banner:'#7a2438', prop:'choir' }, // polish19 bronze bell-metal floor/wall, bright,
 { id:'f12', tiles:['#c9b8dc', '#b8a4cc', '#d6c8e6', '#ab97be'], wall:'#4a3060', wallDark:'#2a1a3e', accent:'#e3b3ff', banner:'#3c1e5c', prop:'moth' },
 { id:'f13', tiles:['#e3c298', '#d6b184', '#eccda6', '#c9a476'], wall:'#6e4a1e', wallDark:'#402a10', accent:'#ffd94d', banner:'#7a4c0e', prop:'choir' },
 { id:'f14', tiles:['#e0aa8a', '#d29c7c', '#eab696', '#c48e6e'], wall:'#5c2e3a', wallDark:'#331a24', accent:'#ff9a3c', banner:'#5c1e14', prop:'ember' },
 { id:'f15', tiles:['#9fc8c0', '#8db8b0', '#aed4cc', '#7fa8a2'], wall:'#2e5a5e', wallDark:'#183638', accent:'#aef0e0', banner:'#14504c', prop:'flooded' },
 { id:'f16', tiles:['#e6e0d2', '#d8d0be', '#efe9da', '#ccc2ac'], wall:'#7a7264', wallDark:'#4a4438', accent:'#ffffff', banner:'#5c5546', prop:'bone' },
 { id:'f17', tiles:['#7fc4c2', '#6db3b5', '#8fd0cb', '#5fa6ad'], wall:'#24505e', wallDark:'#122e3a', accent:'#7ef0e0', banner:'#14505c', prop:'flooded' },
 { id:'f18', tiles:['#d3c2e0', '#c2aed2', '#e0d0ea', '#b49ec4'], wall:'#4a3060', wallDark:'#2a1a3e', accent:'#e3b3ff', banner:'#3c1e5c', prop:'choir' },
 { id:'f19', tiles:['#e8b48a', '#daa67c', '#f0c096', '#cc986e'], wall:'#5c2e3a', wallDark:'#331a24', accent:'#ffb340', banner:'#5c1e14', prop:'ember' },
 { id:'f20', tiles:['#e8dcbc', '#dfd0aa', '#efe3c4', '#d5c298'], wall:'#2c3560', wallDark:'#181f3e', accent:'#ffb340', banner:'#6e2438', prop:'choir' },
 { id:'f21', tiles:['#c99a7d', '#bb8a6e', '#d4a888', '#ae7c62'], wall:'#4a2438', wallDark:'#2c1424', accent:'#ff7a3c', banner:'#4a140e', prop:'ember' },
];
const TINTS = Array.from({ length: FLOORS }, (_, i) =>
  ['#8a5f4a','#7d6a4a','#6a5a7d','#4a6a7d','#8a5a3a'][i % 5]);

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
      monsterCount: Math.min(3 + Math.floor((floor - 1) / 4) + Math.floor(i / 6), 5),
      torchRadius: Math.max(235, 340 - floor * 5),    // thinner light deeper
      hpScale: 1 + (floor - 1) * 0.11 + i * 0.02,     // tougher deeper
      loudRich: rnd() < Math.min(0.8, 0.3 + floor * 0.025),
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
