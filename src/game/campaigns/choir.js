// ─────────────────────────────────────────────────────────────
//  Book II — The Choir. The same centuries, seen from Morena.
//  Resource keys are reused, but mean different things here:
//    science  → Memory        industry → Thrust
//    unity    → Harmony (0 = the Choir shatters)
//    exposure → Brightness (100 = the Gardeners hear you)
//    dawn     → The Separate (minds that think "I"; 100 = the Choir becomes many)
//    eta      → years until the Gardeners' wave reaches Morena
// ─────────────────────────────────────────────────────────────
import { rand } from '../rng.js'

const F = (s, f) => !!s.flags[f]
const T = (s, id) => !!s.techs[id]
const P = (s, id) => (s.projects[id] || 0) >= PROJECTS.find(p => p.id === id).stages

export const TECHS = [
  { id: 'cLattice', cost: 8, req: [], perTurn: { science: 2 } },
  { id: 'cSail', cost: 14, req: [], perTurn: { industry: 3 } },
  { id: 'cDamp', cost: 16, req: [], perTurn: { exposureRate: -2 } },
  { id: 'cQuiet', cost: 22, req: ['cDamp'], flag: 'earthHeard', perTurn: { unityRate: 1 } },
  { id: 'cDrive', cost: 26, req: ['cSail'], flag: 'goal' }
]

export const PROJECTS = [
  { id: 'cCradle', stages: 3, cost: 12, req: ['cLattice'], onDone: { unity: 10 }, perTurn: { unityRate: 1 }, place: 'choirWorld' },
  { id: 'cFleet', stages: 5, cost: 18, req: ['cDrive'], flag: 'routeChosen', place: 'choirWorld' }
]

export const ACTIONS = [
  { id: 'cListen', icon: 'hearing', gain: { science: 10 } },
  { id: 'cBurn', icon: 'local_fire_department', gain: { industry: 10, exposure: 5 } },
  { id: 'cHush', icon: 'do_not_disturb_on', gain: { exposure: -10, unity: -5 } },
  { id: 'cSeparate', icon: 'call_split', gain: { dawn: 8, unity: -5, exposure: -3 } },
  { id: 'cChorus', icon: 'graphic_eq', gain: { unity: 9, dawn: -4, exposure: 3 } }
]

export function launchEnding (s) {
  const quietEnough = s.res.dawn >= 35 && s.res.dawn <= 85 && s.res.exposure < 60 && s.res.unity >= 30
  return quietEnough && F(s, 'shard') ? 'choirBridge' : 'choirLoud'
}

export const EVENTS = [
  // ═════════════ I — THE WAVE ═════════════
  {
    id: 'cWake', act: 'c1',
    when: s => s.turn >= 1,
    choices: [
      { id: 'watch', effects: { science: 6 } },
      { id: 'sing', effects: { unity: 6, exposure: 4 } }
    ]
  },
  {
    id: 'cCatalog', act: 'c1',
    when: s => s.turn >= 3,
    flags: ['requiemBegun'],
    choices: [
      { id: 'catalog', effects: { science: 10 } },
      { id: 'mourn', effects: { unity: 8 } }
    ]
  },
  {
    id: 'cSpeed', act: 'c1', puzzle: true,
    when: s => s.turn >= 5 && F(s, 'requiemBegun'),
    choices: [
      { id: 'half', effects: { science: 3 } },
      { id: 'light', correct: true, effects: { science: 12 }, flags: ['cp1'] },
      { id: 'double', effects: { science: 3 } },
      { id: 'tenth', effects: { science: 3 } }
    ]
  },

  // ═════════════ II — THE NOISE ═════════════
  {
    id: 'cNoise', act: 'c2',
    when: s => s.turn >= 6,
    flags: ['earthHeard'],
    choices: [
      { id: 'study', effects: { science: 12 } },
      { id: 'pity', effects: { unity: 5, dawn: 3 } }
    ]
  },
  {
    id: 'cShard', act: 'c2',
    when: s => s.turn >= 8 && F(s, 'earthHeard'),
    choices: [
      { id: 'reabsorb', effects: { dawn: -10, unity: 6 } },
      { id: 'letLive', effects: { dawn: 12 }, flags: ['shard'] },
      { id: 'listen', effects: { science: 8, dawn: 6 }, flags: ['shard'] }
    ]
  },
  {
    id: 'cShadow', act: 'c2',
    when: s => s.turn >= 10 && F(s, 'earthHeard'),
    flags: ['goal'],
    choices: [
      { id: 'go', effects: { industry: 8 } },
      { id: 'doubt', effects: { science: 8 } }
    ]
  },

  // ═════════════ III — EXODUS ═════════════
  {
    id: 'cSignal', act: 'c3',
    when: s => s.turn >= 11 && F(s, 'goal'),
    choices: [
      { id: 'deceive', effects: { science: 10, exposure: 4 }, flags: ['whisperMade'] },
      { id: 'honest', effects: { unity: 6 }, flags: ['honest'] }
    ]
  },
  {
    id: 'cRoutes', act: 'c3', puzzle: true,
    when: s => s.turn >= 13 && F(s, 'goal'),
    flags: ['routeChosen'],
    choices: [
      { id: 'north', effects: { exposure: 6 } },
      { id: 'south', correct: true, effects: { industry: 10, exposure: -8 }, flags: ['cp2'] },
      { id: 'west', effects: { exposure: 6 } }
    ]
  },

  // ═════════════ SYSTEMIC ═════════════
  {
    id: 'cDissonance', repeat: true, cooldown: 4,
    when: s => s.res.unity < 25,
    choices: [
      { id: 'chorus', effects: { unity: 12, dawn: -8 } },
      { id: 'endure', effects: { unity: 4, science: -5 } }
    ]
  },
  {
    id: 'cGlimpse', repeat: true, cooldown: 4,
    when: s => s.res.exposure >= 75,
    choices: [
      { id: 'hush', effects: { exposure: -15, industry: -8 } },
      { id: 'ignore', effects: { science: 5 } }
    ]
  },
  {
    id: 'cLaunch',
    when: s => P(s, 'cFleet'),
    choices: [
      { id: 'launch', endsGame: true, run: s => launchEnding(s) },
      { id: 'wait', effects: { unity: -3 } }
    ]
  }
]

export const RANDOM_EVENTS = [
  {
    id: 'cEcho',
    when: s => s.turn >= 2,
    choices: [
      { id: 'keep', effects: { science: 8, exposure: 3 } },
      { id: 'release', effects: { unity: 4 } }
    ]
  },
  {
    id: 'cGlitch',
    when: s => s.turn >= 3,
    choices: [
      { id: 'retune', effects: { unity: -6, science: 6 } },
      { id: 'wait', effects: { unity: -3 } }
    ]
  },
  {
    id: 'cChild',
    when: s => s.turn >= 4,
    choices: [
      { id: 'embrace', effects: { dawn: 5, unity: 2 } },
      { id: 'harmonize', effects: { dawn: -4, unity: 3 } }
    ]
  }
].map(e => ({ ...e, random: true }))

export const SCENARIOS = {
  quiet: { eta: 125, res: { unity: 75 } },
  normal: {},
  loud: { eta: 95, res: { exposure: 25 }, mods: { exposure: 1 } }
}

function sum (list, key, done) {
  return list.reduce((acc, x) => acc + (done(x) && x.perTurn?.[key] ? x.perTurn[key] : 0), 0)
}

export default {
  id: 'choir',
  startYear: 1956,
  eta: 110,
  res: { science: 6, industry: 6, unity: 70, exposure: 30, dawn: 0, suspicion: 0 },
  acts: [{ id: 'c1', from: 1 }, { id: 'c2', from: 6 }, { id: 'c3', from: 11 }],
  techs: TECHS,
  projects: PROJECTS,
  actions: ACTIONS,
  events: EVENTS,
  randomEvents: RANDOM_EVENTS,
  randomChance: 0.3,
  endings: ['choirBridge', 'choirMany', 'choirLoud', 'choirShattered', 'choirSilenced'],
  scenarios: SCENARIOS,
  discount: () => 1,

  incomes (s) {
    const t = key => sum(TECHS, key, x => T(s, x.id))
    const p = key => sum(PROJECTS, key, x => P(s, x.id))
    const mods = s.mods || {}
    return {
      science: 5 + t('science'),
      industry: 5 + t('industry'),
      exposure: Math.max(0, 3 + t('exposureRate') + (s.res.unity > 70 ? 1 : 0) + (mods.exposure || 0)),
      dawn: F(s, 'shard') ? 1 : 0,
      unity: -Math.floor(s.res.dawn / 25) + t('unityRate') + p('unityRate'),
      suspicion: 0
    }
  },

  checkEnding (s) {
    if (s.res.unity <= 0) return 'choirShattered'
    if (s.res.dawn >= 100) return 'choirMany'
    if (s.res.exposure >= 100 || s.eta <= 0) return 'choirSilenced'
    return null
  },

  afterBuild () {},
  // Brightness flickers with the pulsar — a little noise each turn.
  onTurn (s) { s.res.exposure += rand(s) < 0.3 ? 2 : 0 }
}
