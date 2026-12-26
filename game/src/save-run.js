// save-run.js — run seed, restart, best-run memory (local only, no network).
// Seed is shown on the help overlay; ?seed=N reproduces a run exactly,
// which is also how the screenshot states are posed from real play.
export function seedFromUrl() {
  const q = new URLSearchParams(location.search);
  const s = parseInt(q.get('seed') || '', 10);
  return Number.isFinite(s) ? s : Math.floor(Math.random() * 1e9);
}
export function shotFromUrl() {
  return new URLSearchParams(location.search).get('shot') || '';
}
export function saveBest(state) {
  try {
    const prev = JSON.parse(localStorage.getItem('belldeep-best') || '{}');
    const score = state.floor * 1000 + state.explored.size * 40 + state.scraps + state.inventory.length * 120;
    if (!prev.score || score > prev.score) {
      localStorage.setItem('belldeep-best', JSON.stringify({ score, floor: state.floor, bell: state.bell, won: state.won }));
    }
    return Math.max(score, prev.score || 0);
  } catch { return 0; }
}
export function loadBest() {
  try { return JSON.parse(localStorage.getItem('belldeep-best') || 'null'); } catch { return null; }
}
