// ─────────────────────────────────────────────────────────────
//  Pure game engine. Every function mutates a plain state object
//  (reactive inside Pinia, plain in tests) and never touches the UI.
//  Campaign-specific rules live in ./campaigns/*.
// ─────────────────────────────────────────────────────────────

import { YEARS_PER_TURN, AP_PER_TURN } from './data.js'
import { campaignOf, eventOf } from './campaigns/index.js'
import { projectDone } from './rules.js'
import { rand } from './rng.js'
import * as B from './battle.js'

export { projectDone }
export const SAVE_VERSION = 2

/**
 * opts: { campaign: 'earth'|'choir', scenario: 'quiet'|'normal'|'loud', seed, daily, ngPlus }
 */
export function newGame (opts = {}) {
  const campaign = opts.campaign || 'earth'
  const s0 = { campaign }
  const C = campaignOf(s0)
  const sc = C.scenarios[opts.scenario || 'normal'] || {}
  const year = C.startYear
  const s = {
    v: SAVE_VERSION,
    campaign,
    scenario: opts.scenario || 'normal',
    daily: opts.daily || null,
    rng: (opts.seed ?? Math.floor(Math.random() * 2 ** 32)) >>> 0,
    mods: { ...(sc.mods || {}) },
    turn: 1,
    year,
    ap: AP_PER_TURN,
    eta: sc.eta ?? C.eta,
    startEta: sc.eta ?? C.eta,
    res: { ...C.res, ...(sc.res || {}) },
    techs: {},
    projects: {},
    flags: opts.ngPlus ? { ngPlus: true } : {},
    hiddenPlan: null,
    seen: [],
    lastFired: {},
    queue: [],
    log: [{ id: 0, turn: 1, year, key: campaign === 'choir' ? 'log.startChoir' : 'log.start' }],
    history: [],
    battle: null,
    ending: null
  }
  return s
}

// ───────── helpers ─────────
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const flag = (s, f) => !!s.flags[f]

export const techsOf = s => campaignOf(s).techs
export const projectsOf = s => campaignOf(s).projects
export const actionsOf = s => campaignOf(s).actions
export const getEvent = (s, id) => eventOf(s, id)

export function currentAct (s) {
  let act = campaignOf(s).acts[0].id
  for (const a of campaignOf(s).acts) if (s.turn >= a.from) act = a.id
  return act
}

export function incomes (s) {
  return campaignOf(s).incomes(s)
}

function normalize (s) {
  for (const k of ['unity', 'exposure', 'dawn', 'suspicion']) s.res[k] = clamp(Math.round(s.res[k]), 0, 100)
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
  return Math.round(p.cost * campaignOf(s).discount(s))
}

export function actionAvailable (s, a) {
  return !(a.flag && !flag(s, a.flag))
}

export function canAfford (s, cost = {}) {
  return Object.entries(cost).every(([k, v]) => s.res[k] >= v)
}

const busy = s => !!s.ending || !!s.battle

// ───────── player commands ─────────
export function doAction (s, id) {
  const a = actionsOf(s).find(x => x.id === id)
  if (!a || busy(s) || s.ap < 1 || !actionAvailable(s, a) || !canAfford(s, a.cost)) return false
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
  const t = techsOf(s).find(x => x.id === id)
  if (!t || busy(s) || s.ap < 1 || !techAvailable(s, t) || s.res.science < t.cost) return false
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
  const p = projectsOf(s).find(x => x.id === id)
  if (!p || busy(s) || s.ap < 1 || !projectAvailable(s, p) || projectDone(s, id)) return false
  const cost = stageCost(s, p)
  if (s.res.industry < cost) return false
  s.res.industry -= cost
  s.projects[id] = (s.projects[id] || 0) + 1
  s.ap -= 1
  campaignOf(s).afterBuild(s, p)
  const done = projectDone(s, id)
  if (done && p.onDone) applyEffects(s, p.onDone)
  normalize(s)
  log(s, done ? 'log.projectDone' : 'log.build', { n: s.projects[id], max: p.stages }, { name: `projects.${id}.name` })
  afterChange(s)
  return true
}

export function endTurn (s) {
  if (busy(s) || s.queue.length) return false
  const inc = incomes(s)
  for (const k of Object.keys(inc)) s.res[k] += inc[k]
  campaignOf(s).onTurn?.(s)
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

// ───────── requiem map ─────────
/** The player saw the wave with their own eyes on the requiem map. */
export function mapInsight (s) {
  if (!s || flag(s, 'mapInsight')) return false
  s.flags.mapInsight = true
  s.res.science += 10
  log(s, 'log.mapInsight')
  return true
}

export function discoverEcho (s, id) {
  const f = 'echo_' + id
  if (!s || flag(s, f)) return false
  s.flags[f] = true
  s.res.science += 3
  log(s, 'log.echo', null, { name: `codex.entries.${id}.title` })
  return true
}

// ───────── events ─────────
export function eventChoices (s, id) {
  return getEvent(s, id).choices.filter(c => !c.if || c.if(s))
}

export function resolveEvent (s, choiceId) {
  const id = s.queue[0]
  if (!id) return null
  const ev = getEvent(s, id)
  const c = ev.choices.find(x => x.id === choiceId)
  if (!c || (c.if && !c.if(s))) return null

  s.queue.shift()
  applyEffects(s, ev.effects)
  for (const f of ev.flags || []) s.flags[f] = true
  applyEffects(s, c.effects)
  for (const f of c.flags || []) s.flags[f] = true
  if (c.plan) s.hiddenPlan = c.plan
  let ending = c.ending || null
  let result = ev.puzzle ? (c.correct ? 'correct' : 'wrong') : c.id
  if (c.run) {
    const out = c.run(s)
    if (typeof out === 'string') ending = out
    else if (out?.result) result = out.result
  }
  normalize(s)

  const choiceKey = ev.puzzle ? `events.${id}.r.${result}T` : `events.${id}.c.${c.id}`
  log(s, 'log.event', null, { name: `events.${id}.title`, choice: choiceKey })

  if (ending) finish(s, ending)
  else afterChange(s)
  return { result, correct: !!c.correct, ending }
}

function queueEvents (s) {
  for (const ev of campaignOf(s).events) {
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

// At most one random "minor" event at the start of a turn, each once per game.
function queueRandom (s) {
  const C = campaignOf(s)
  const pool = C.randomEvents.filter(ev => !s.seen.includes(ev.id) && ev.when(s))
  if (!pool.length || rand(s) > C.randomChance) return
  const ev = pool[Math.floor(rand(s) * pool.length)]
  s.queue.push(ev.id)
  s.seen.push(ev.id)
  s.lastFired[ev.id] = s.turn
}

// ───────── battle of Saturn ─────────
export function battleRound (s, formation) {
  if (!s.battle || s.ending) return null
  const rec = B.playRound(s, formation)
  if (!rec) return null
  log(s, 'log.battle', { n: rec.round }, { name: `battle.f.${formation}`, outcome: `battle.o.${rec.outcome}` })
  if (B.battleOver(s)) finish(s, B.battleWon(s) ? 'trap' : 'lastStand')
  return rec
}

// ───────── endings ─────────
function finish (s, ending) {
  s.ending = ending
  s.queue = []
  log(s, 'log.ending', null, { name: `endings.${ending}.title` })
}

function checkEndings (s) {
  if (s.battle) return
  const e = campaignOf(s).checkEnding(s)
  if (e === 'battle') {
    s.battle = B.newBattle()
    s.queue = []
    log(s, 'log.battleStart')
  } else if (e) finish(s, e)
}

function afterChange (s, newTurn = false) {
  checkEndings(s)
  if (s.ending || s.battle) return
  queueEvents(s)
  if (newTurn) queueRandom(s)
}

/** Call once after newGame() to queue the prologue. */
export function start (s) {
  afterChange(s)
  return s
}
