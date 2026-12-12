// Book I — Earth. The original campaign: Requiem → Whisper → The Silent Axiom.
import { START_YEAR, START_ETA, ACTS, TECHS, PROJECTS, ACTIONS, ELEVATOR_DISCOUNT } from '../data.js'
import { EVENTS, RANDOM_EVENTS, RANDOM_CHANCE } from '../events.js'
import { projectDone, beaconEnding } from '../rules.js'

const flag = (s, f) => !!s.flags[f]

export const SCENARIOS = {
  quiet: { eta: 200, res: { unity: 70, science: 16 } },
  normal: {},
  loud: { eta: 160, res: { unity: 50 }, mods: { exposure: 1, dawn: 1 } }
}

function sum (s, list, key, done) {
  return list.reduce((acc, x) => acc + (done(x) && x.perTurn?.[key] ? x.perTurn[key] : 0), 0)
}

export default {
  id: 'earth',
  startYear: START_YEAR,
  eta: START_ETA,
  res: { science: 6, industry: 10, unity: 60, exposure: 0, dawn: 0, suspicion: 0 },
  acts: ACTS,
  techs: TECHS,
  projects: PROJECTS,
  actions: ACTIONS,
  events: EVENTS,
  randomEvents: RANDOM_EVENTS,
  randomChance: RANDOM_CHANCE,
  endings: ['twoChoirs', 'deterrence', 'exodus', 'trap', 'silence', 'lastStand', 'requiem', 'dawn', 'collapse'],
  scenarios: SCENARIOS,

  discount: s => (s.techs.elevator ? ELEVATOR_DISCOUNT : 1),

  incomes (s) {
    const techSum = key => sum(s, TECHS, key, t => s.techs[t.id])
    const projSum = key => sum(s, PROJECTS, key, p => projectDone(s, p.id))
    const mods = s.mods || {}
    const science = 5 + techSum('science') + projSum('science') + (s.res.unity >= 60 ? 2 : 0)
    const industry = 6 + techSum('industry')
    let exposure = 0
    let dawn = 0
    if (flag(s, 'whisper')) {
      exposure = Math.max(1, 4 + techSum('exposureRate') + (flag(s, 'radioSilence') ? -1 : 0) + (mods.exposure || 0))
      dawn = flag(s, 'truthShared')
        ? -2
        : Math.max(0, 2 + techSum('dawnRate') + (s.res.unity < 40 ? 2 : 0) + (s.res.exposure >= 60 ? 1 : 0) + (mods.dawn || 0))
    }
    let unity = 0
    if (s.turn > 6) unity -= 1
    if (s.res.dawn >= 50) unity -= 1
    const suspicion = s.hiddenPlan ? Math.round(s.res.exposure / 20) : 0
    return { science, industry, exposure, dawn, unity, suspicion }
  },

  /** Ending id, 'battle' (Saturn), or null. */
  checkEnding (s) {
    if (s.res.unity <= 0) return 'collapse'
    if (s.res.dawn >= 100) return 'dawn'
    if (s.eta <= 0) {
      if (projectDone(s, 'beacon')) return beaconEnding(s)
      if (projectDone(s, 'ark')) return 'exodus'
      if (projectDone(s, 'fleet')) return 'battle'
      return 'silence'
    }
    return null
  },

  afterBuild (s, p) {
    // The Unspoken: building the secret plan openly leaks it; other work masks it.
    if (s.hiddenPlan && p.plan) {
      if (p.plan === s.hiddenPlan) s.res.suspicion += Math.round(14 * (1 + s.res.exposure / 100))
      else s.res.suspicion -= 6
    }
  }
}
