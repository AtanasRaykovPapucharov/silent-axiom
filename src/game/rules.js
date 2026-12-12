// Shared rule helpers (no imports from engine/events → no cycles)
import { PROJECTS } from './data.js'

export const hasFlag = (s, f) => !!s.flags[f]

export function projectDone (s, id) {
  const p = PROJECTS.find(x => x.id === id)
  return (s.projects[id] || 0) >= p.stages
}

export const puzzlesSolved = s => ['p1', 'p2', 'p3'].filter(p => hasFlag(s, p)).length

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
