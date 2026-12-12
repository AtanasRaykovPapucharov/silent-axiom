// Seeded RNG (mulberry32) whose state lives inside the save, so a run
// — and the daily challenge — replays identically for the same choices.
export function rand (s) {
  if (typeof s.rng !== 'number') s.rng = (Math.random() * 2 ** 32) >>> 0
  s.rng = (s.rng + 0x6D2B79F5) >>> 0
  let t = s.rng
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/** Stateless deterministic hash → [0,1), e.g. for "does the advisor lie this turn". */
export function hash01 (...nums) {
  let h = 2166136261
  for (const n of nums) {
    h ^= n | 0
    h = Math.imul(h, 16777619)
  }
  h ^= h >>> 13
  h = Math.imul(h, 0x5bd1e995)
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296
}

export function todaySeed (d = new Date()) {
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
}
