// ─────────────────────────────────────────────────────────────
//  Pure game engine. Every function mutates a plain state object
//  (reactive inside Pinia, plain in tests) and never touches the UI.
// ─────────────────────────────────────────────────────────────

import {
  START_YEAR, YEARS_PER_TURN, START_ETA, AP_PER_TURN, ACTS,
  TECHS, PROJECTS, ACTIONS, ELEVATOR_DISCOUNT
} from './data.js'
import { EVENTS, EVENT_MAP, RANDOM_EVENTS, RANDOM_CHANCE } from './events.js'
import { projectDone, beaconEnding } from './rules.js'

export { projectDone }

export const SAVE_VERSION = 1

export function newGame () {
  return {
    v: SAVE_VERSION,
    turn: 1,
    year: START_YEAR,
    ap: AP_PER_TURN,
    eta: START_ETA,
    res: { science: 6, industry: 10, unity: 60, exposure: 0, dawn: 0, suspicion: 0 },
    techs: {},
    projects: {},
    flags: {},
    hiddenPlan: null,
    seen: [],
    lastFired: {},
    queue: [],
    log: [{ turn: 1, year: START_YEAR, key: 'log.start' }],
    history: [],
    ending: null
  }
}

// ───────── helpers ─────────
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const flag = (s, f) => !!s.flags[f]

export function currentAct (s) {
  let act = 1
  for (const a of ACTS) if (s.turn >= a.from) act = a.id
  return act
}

function sumPerTurn (s, key) {
  return TECHS.reduce((acc, t) => acc + (s.techs[t.id] && t.perTurn?.[key] ? t.perTurn[key] : 0), 0)
}

export function incomes (s) {
  const science = 5 + sumPerTurn(s, 'science') + (s.res.unity >= 60 ? 2 : 0)
  const industry = 6 + sumPerTurn(s, 'industry')
  let exposure = 0
  let dawn = 0
  if (flag(s, 'whisper')) {
    exposure = Math.max(1, 4 + sumPerTurn(s, 'exposureRate') + (flag(s, 'radioSilence') ? -1 : 0))
    if (flag(s, 'truthShared')) {
      dawn = -2
    } else {
      dawn = Math.max(0, 2 + sumPerTurn(s, 'dawnRate') + (s.res.unity < 40 ? 2 : 0) + (s.res.exposure >= 60 ? 1 : 0))
    }
  }
  let unity = 0
  if (s.turn > 6) unity -= 1
  if (s.res.dawn >= 50) unity -= 1
  const suspicion = s.hiddenPlan ? Math.round(s.res.exposure / 20) : 0
  return { science, industry, exposure, dawn, unity, suspicion }
}

function normalize (s) {
  s.res.unity = clamp(Math.round(s.res.unity), 0, 100)
  s.res.exposure = clamp(Math.round(s.res.exposure), 0, 100)
  s.res.dawn = clamp(Math.round(s.res.dawn), 0, 100)
  s.res.suspicion = clamp(Math.round(s.res.suspicion), 0, 100)
  s.res.science = Math.max(0, Math.round(s.res.science))
  s.res.industry = Math.max(0, Math.round(s.res.industry))
}

export function applyEffects (s, eff = {}) {
  for (const [k, v] of Object.entries(eff)) {
    if (k === 'eta') s.eta += v
    else if (k in s.res) s.res[k] += v
  }
}

function log (s, key, params, refs) {
  s.logId = (s.logId || 0) + 1
  s.log.unshift({ id: s.logId, turn: s.turn, year: s.year, key, params, refs })
  if (s.log.length > 120) s.log.length = 120
}

// ───────── availability ─────────
export function techAvailable (s, t) {
  if (s.techs[t.id]) return false
  if (t.flag && !flag(s, t.flag)) return false
  return t.req.every(r => s.techs[r])
}

export function projectAvailable (s, p) {
  if (p.flag && !flag(s, p.flag)) return false
  return p.req.every(r => s.techs[r])
}

export function stageCost (s, p) {
  return Math.round(p.cost * (s.techs.elevator ? ELEVATOR_DISCOUNT : 1))
}

export function actionAvailable (s, a) {
  if (a.flag && !flag(s, a.flag)) return false
  return true
}

export function canAfford (s, cost = {}) {
  return Object.entries(cost).every(([k, v]) => s.res[k] >= v)
}

// ───────── player commands ─────────
export function doAction (s, id) {
  const a = ACTIONS.find(x => x.id === id)
  if (!a || s.ending || s.ap < 1 || !actionAvailable(s, a) || !canAfford(s, a.cost)) return false
  for (const [k, v] of Object.entries(a.cost || {})) s.res[k] -= v
  applyEffects(s, a.gain)
  if (a.whisperGain && flag(s, 'whisper')) applyEffects(s, a.whisperGain)
  s.ap -= 1
  normalize(s)
  log(s, 'log.action', null, { name: `actions.${id}.name` })
  afterChange(s)
  return true
}

export function research (s, id) {
  const t = TECHS.find(x => x.id === id)
  if (!t || s.ending || s.ap < 1 || !techAvailable(s, t) || s.res.science < t.cost) return false
  s.res.science -= t.cost
  s.techs[id] = s.turn
  s.ap -= 1
  if (t.onDone) applyEffects(s, t.onDone)
  normalize(s)
  log(s, 'log.research', null, { name: `techs.${id}.name` })
  afterChange(s)
  return true
}

export function build (s, id) {
  const p = PROJECTS.find(x => x.id === id)
  if (!p || s.ending || s.ap < 1 || !projectAvailable(s, p) || projectDone(s, id)) return false
  const cost = stageCost(s, p)
  if (s.res.industry < cost) return false
  s.res.industry -= cost
  s.projects[id] = (s.projects[id] || 0) + 1
  s.ap -= 1

  // The Unspoken: building the secret plan openly leaks it; other work masks it.
  if (s.hiddenPlan && p.plan) {
    if (p.plan === s.hiddenPlan) s.res.suspicion += Math.round(14 * (1 + s.res.exposure / 100))
    else s.res.suspicion -= 6
  }

  const done = projectDone(s, id)
  if (done && p.onDone) applyEffects(s, p.onDone)
  normalize(s)
  log(s, done ? 'log.projectDone' : 'log.build', { n: s.projects[id], max: p.stages }, { name: `projects.${id}.name` })
  afterChange(s)
  return true
}

export function endTurn (s) {
  if (s.ending || s.queue.length) return false
  const inc = incomes(s)
  s.res.science += inc.science
  s.res.industry += inc.industry
  s.res.exposure += inc.exposure
  s.res.dawn += inc.dawn
  s.res.unity += inc.unity
  s.res.suspicion += inc.suspicion

  s.history.push({ turn: s.turn, year: s.year, ...s.res, eta: s.eta })
  s.turn += 1
  s.year += YEARS_PER_TURN
  s.eta -= YEARS_PER_TURN
  s.ap = AP_PER_TURN
  normalize(s)
  log(s, 'log.turn', { year: s.year })
  afterChange(s, true)
  return true
}

// ───────── events ─────────
export function eventChoices (s, id) {
  const ev = EVENT_MAP[id]
  return ev.choices.filter(c => !c.if || c.if(s))
}

export function resolveEvent (s, choiceId) {
  const id = s.queue[0]
  if (!id) return null
  const ev = EVENT_MAP[id]
  const c = ev.choices.find(x => x.id === choiceId)
  if (!c || (c.if && !c.if(s))) return null

  s.queue.shift()
  applyEffects(s, ev.effects)
  for (const f of ev.flags || []) s.flags[f] = true
  applyEffects(s, c.effects)
  for (const f of c.flags || []) s.flags[f] = true
  if (c.plan) s.hiddenPlan = c.plan
  let ending = c.ending || null
  if (c.run) ending = c.run(s) || ending
  normalize(s)

  const result = ev.puzzle ? (c.correct ? 'correct' : 'wrong') : c.id
  log(s, 'log.event', null, { name: `events.${id}.title`, choice: ev.puzzle ? `events.${id}.r.${result}T` : `events.${id}.c.${c.id}` })

  if (ending) finish(s, ending)
  else afterChange(s)
  return { result, correct: !!c.correct, ending }
}

function queueEvents (s, newTurn = false) {
  for (const ev of EVENTS) {
    if (ev.random) continue
    if (s.queue.includes(ev.id)) continue
    const already = s.seen.includes(ev.id)
    if (already && !ev.repeat) continue
    if (already && ev.repeat && s.turn - (s.lastFired[ev.id] ?? -99) < ev.cooldown) continue
    if (!ev.when(s)) continue
    s.queue.push(ev.id)
    if (!already) s.seen.push(ev.id)
    s.lastFired[ev.id] = s.turn
  }
}

// ───────── endings ─────────
export function arrivalEnding (s) {
  if (projectDone(s, 'beacon')) return beaconEnding(s)
  if (projectDone(s, 'ark')) return 'exodus'
  if (projectDone(s, 'fleet')) {
    return s.hiddenPlan === 'trap' && !flag(s, 'planExposed') ? 'trap' : 'lastStand'
  }
  return 'silence'
}

function finish (s, ending) {
  s.ending = ending
  s.queue = []
  log(s, 'log.ending', null, { name: `endings.${ending}.title` })
}

function checkEndings (s) {
  if (s.res.unity <= 0) return finish(s, 'collapse')
  if (s.res.dawn >= 100) return finish(s, 'dawn')
  if (s.eta <= 0) return finish(s, arrivalEnding(s))
}

// At most one random "minor" event at the start of a turn, each once per game.
function queueRandom (s, rnd) {
  const pool = RANDOM_EVENTS.filter(ev => !s.seen.includes(ev.id) && ev.when(s))
  if (!pool.length || rnd() > RANDOM_CHANCE) return
  const ev = pool[Math.floor(rnd() * pool.length)]
  s.queue.push(ev.id)
  s.seen.push(ev.id)
  s.lastFired[ev.id] = s.turn
}

function afterChange (s, newTurn = false) {
  checkEndings(s)
  if (s.ending) return
  queueEvents(s)
  if (newTurn) queueRandom(s, Math.random)
}

/** Call once after newGame() to queue the prologue. */
export function start (s) {
  afterChange(s)
  return s
}
