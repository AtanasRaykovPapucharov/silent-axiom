// ─────────────────────────────────────────────────────────────
//  The Battle of Saturn — three rounds of hidden formations.
//  Wedge beats Swarm, Swarm beats Sphere, Sphere beats Wedge.
//  The Whisper reads your orders: the higher Exposure, the more
//  often the Choir answers with the perfect counter.
//  Ambush (only for an unexposed Trap) wins unless it is foreseen.
// ─────────────────────────────────────────────────────────────
import { rand } from './rng.js'

export const FORMATIONS = ['wedge', 'sphere', 'swarm']
export const BEATS = { wedge: 'swarm', swarm: 'sphere', sphere: 'wedge' }
export const COUNTER = { swarm: 'wedge', sphere: 'swarm', wedge: 'sphere' }
export const ROUNDS = 3

export function newBattle () {
  return { round: 0, wins: 0, losses: 0, ambushUsed: false, rounds: [] }
}

export function readChance (s) {
  const p = 0.2 + s.res.exposure * 0.006 + (s.flags.planExposed ? 0.2 : 0) - (s.techs.immunity ? 0.08 : 0)
  return Math.max(0.15, Math.min(0.9, p))
}

export function canAmbush (s) {
  return s.hiddenPlan === 'trap' && !s.flags.planExposed && !s.battle?.ambushUsed
}

export function availableFormations (s) {
  return canAmbush(s) ? [...FORMATIONS, 'ambush'] : FORMATIONS
}

/** Plays one round. Returns the round record. */
export function playRound (s, you) {
  const b = s.battle
  if (!b || b.round >= ROUNDS) return null
  if (!availableFormations(s).includes(you)) return null
  const p = readChance(s)
  const predicted = rand(s) < (you === 'ambush' ? p / 2 : p)
  let enemy
  if (you === 'ambush') {
    enemy = predicted ? 'foresight' : FORMATIONS[Math.floor(rand(s) * 3)]
    b.ambushUsed = true
  } else {
    enemy = predicted ? COUNTER[you] : FORMATIONS[Math.floor(rand(s) * 3)]
  }
  let outcome
  if (you === 'ambush') outcome = predicted ? 'loss' : 'win'
  else if (enemy === you) outcome = (s.res.unity >= 60 || s.flags.fleetReady) && rand(s) < 0.5 ? 'win' : 'draw'
  else outcome = BEATS[you] === enemy ? 'win' : 'loss'
  if (outcome === 'win') b.wins++
  if (outcome === 'loss') b.losses++
  b.round++
  const rec = { round: b.round, you, enemy, predicted, outcome }
  b.rounds.push(rec)
  return rec
}

export const battleOver = s => !!s.battle && s.battle.round >= ROUNDS
export const battleWon = s => s.battle.wins > s.battle.losses
