// Shared rule helpers (no imports from engine/events → no cycles)
import { CAMPAIGN_PROJECTS } from './projects-index.js'

export const hasFlag = (s, f) => !!s.flags[f]

export function projectDone (s, id) {
  const p = CAMPAIGN_PROJECTS[id]
  return (s.projects[id] || 0) >= p.stages
}

export const PUZZLE_FLAGS = { earth: ['p1', 'p2', 'p3'], choir: ['cp1', 'cp2'] }
export const puzzleFlags = s => PUZZLE_FLAGS[s.campaign || 'earth']
export const puzzlesSolved = s => puzzleFlags(s).filter(p => hasFlag(s, p)).length

/** Outcome of holding the Beacon as a deterrent. */
export function beaconEnding (s) {
  const trueEnding =
    hasFlag(s, 'truthKnown') && hasFlag(s, 'teach') && hasFlag(s, 'elenaSleeps') &&
    puzzlesSolved(s) === 3 && s.res.unity >= 55
  return trueEnding ? 'twoChoirs' : 'deterrence'
}

/** What a missing condition for the true ending is — used for hints on the ending screen. */
export function trueEndingMissing (s) {
  const miss = []
  if (!hasFlag(s, 'truthKnown')) miss.push('truth')
  if (!hasFlag(s, 'teach')) miss.push('teach')
  if (!hasFlag(s, 'elenaSleeps')) miss.push('elena')
  if (puzzlesSolved(s) < 3) miss.push('puzzles')
  if (s.res.unity < 55) miss.push('unity')
  return miss
}

// ───── Score: rewards how well humanity came through, not only which door it took ─────
const ENDING_BASE = {
  twoChoirs: 1000, deterrence: 700, exodus: 560, trap: 500, silence: 320,
  lastStand: 220, requiem: 160, dawn: 100, collapse: 60,
  choirBridge: 1000, choirMany: 620, choirLoud: 420, choirShattered: 100, choirSilenced: 80
}

export function scoreRun (s) {
  const parts = {
    ending: ENDING_BASE[s.ending] || 0,
    unity: s.res.unity * 3,
    puzzles: puzzlesSolved(s) * 80,
    truth: s.campaign === 'choir'
      ? (hasFlag(s, 'shard') ? 80 : 0) + (hasFlag(s, 'honest') ? 70 : 0) + (hasFlag(s, 'mapInsight') ? 50 : 0)
      : (hasFlag(s, 'truthKnown') ? 100 : 0) + (hasFlag(s, 'teach') ? 50 : 0) + (hasFlag(s, 'elenaSleeps') ? 50 : 0) + (hasFlag(s, 'mapInsight') ? 30 : 0),
    scenario: s.scenario === 'loud' ? 150 : s.scenario === 'quiet' ? -100 : 0,
    secrecy: -Math.round((s.res.exposure + s.res.dawn) / 2)
  }
  const total = Math.max(0, Object.values(parts).reduce((a, b) => a + b, 0))
  const rank = total >= 1400 ? 'S' : total >= 1050 ? 'A' : total >= 750 ? 'B' : total >= 450 ? 'C' : 'D'
  return { total, rank, parts }
}
