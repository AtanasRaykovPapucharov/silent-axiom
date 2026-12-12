// ─────────────────────────────────────────────────────────────
//  Static game data. All human-readable text lives in src/i18n,
//  keyed by the ids below (techs.<id>, projects.<id>, actions.<id>).
// ─────────────────────────────────────────────────────────────

export const START_YEAR = 2031
export const YEARS_PER_TURN = 5
export const START_ETA = 180
export const AP_PER_TURN = 3

// Act boundaries (by turn)
export const ACTS = [
  { id: 1, from: 1 },   // Реквием / Requiem
  { id: 2, from: 10 },  // Шепот / Whisper
  { id: 3, from: 24 }   // Тихата аксиома / The Silent Axiom
]

/**
 * Technologies — bought with Science.
 * req: other tech ids; flag: story flag that must be set to see it.
 * perTurn: passive modifiers; onDone: one-off effects.
 */
export const TECHS = [
  { id: 'decode', cost: 8, req: [], perTurn: { science: 2 } },
  { id: 'fusion', cost: 14, req: [], perTurn: { industry: 3 } },
  { id: 'hibernation', cost: 18, req: ['fusion'] },
  { id: 'analog', cost: 12, req: [], flag: 'whisper', perTurn: { exposureRate: -2 } },
  { id: 'elevator', cost: 22, req: ['fusion'], perTurn: { industry: 4 } },
  { id: 'drive', cost: 26, req: ['fusion'] },
  { id: 'immunity', cost: 30, req: ['analog'], perTurn: { exposureRate: -2, dawnRate: -1 }, onDone: { dawn: -10 } },
  { id: 'sociology', cost: 28, req: ['decode'], flag: 'hint1' },
  { id: 'gravity', cost: 40, req: ['elevator', 'drive'], flag: 'hint1' }
]

/**
 * Projects — built stage by stage with Industry.
 * plan: which secret plan of the Unspoken this project betrays.
 */
export const PROJECTS = [
  { id: 'shelters', stages: 3, cost: 10, req: [], onDone: { unity: 10 }, place: 'close' },
  { id: 'mars', stages: 3, cost: 14, req: ['fusion'], onDone: { unity: 5 }, perTurn: { science: 3 }, place: 'mars' },
  { id: 'fleet', stages: 6, cost: 20, req: ['drive'], flag: 'unspoken', plan: 'trap', place: 'belt' },
  { id: 'ark', stages: 6, cost: 24, req: ['drive', 'hibernation'], flag: 'unspoken', plan: 'exodus', place: 'beacon' },
  { id: 'beacon', stages: 5, cost: 26, req: ['gravity'], flag: 'unspoken', plan: 'beacon', place: 'beacon' }
]

/** Council decrees — cost 1 action point each. */
export const ACTIONS = [
  { id: 'academy', icon: 'school', gain: { science: 10 } },
  { id: 'mobilize', icon: 'precision_manufacturing', gain: { industry: 10, unity: -4 } },
  { id: 'address', icon: 'campaign', gain: { unity: 8 }, whisperGain: { exposure: 3 } },
  { id: 'counter', icon: 'policy', flag: 'whisper', cost: { industry: 6 }, gain: { exposure: -10, dawn: -6 } },
  { id: 'decoy', icon: 'theater_comedy', flag: 'unspoken', cost: { industry: 5 }, gain: { suspicion: -15 } }
]

export const PLANS = ['beacon', 'exodus', 'trap']

export const ELEVATOR_DISCOUNT = 0.8
