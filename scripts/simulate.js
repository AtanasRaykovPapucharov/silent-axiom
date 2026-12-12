// Monte-Carlo smoke test of the game engine: random but legal play in both books.
// Usage: node scripts/simulate.js [games]
import * as E from '../src/game/engine.js'
import { availableFormations } from '../src/game/battle.js'

const games = Number(process.argv[2] || 3000)
const rnd = a => a[Math.floor(Math.random() * a.length)]

function randomRun (opts) {
  const s = E.start(E.newGame(opts))
  let guard = 0
  while (!s.ending && guard++ < 3000) {
    if (s.battle) { E.battleRound(s, rnd(availableFormations(s))); continue }
    if (s.queue.length) {
      E.resolveEvent(s, rnd(E.eventChoices(s, s.queue[0])).id)
      continue
    }
    if (s.ap > 0) {
      const moves = []
      E.techsOf(s).forEach(t => { if (E.techAvailable(s, t) && s.res.science >= t.cost) moves.push(() => E.research(s, t.id)) })
      E.projectsOf(s).forEach(p => { if (E.projectAvailable(s, p) && !E.projectDone(s, p.id) && s.res.industry >= E.stageCost(s, p)) moves.push(() => E.build(s, p.id), () => E.build(s, p.id)) })
      E.actionsOf(s).forEach(a => { if (E.actionAvailable(s, a) && E.canAfford(s, a.cost)) moves.push(() => E.doAction(s, a.id)) })
      if (Math.random() < 0.05) E.mapInsight(s)
      if (moves.length && Math.random() < 0.95) { rnd(moves)(); continue }
    }
    E.endTurn(s)
  }
  if (!s.ending) throw new Error('game did not end: ' + JSON.stringify({ c: s.campaign, t: s.turn, q: s.queue, b: s.battle }))
  return s
}

for (const campaign of ['earth', 'choir']) {
  for (const scenario of ['quiet', 'normal', 'loud']) {
    const tally = {}; let turns = 0; const n = Math.round(games / 6)
    for (let g = 0; g < n; g++) {
      const s = randomRun({ campaign, scenario, ngPlus: g % 2 === 0 })
      tally[s.ending] = (tally[s.ending] || 0) + 1
      turns += s.turn
    }
    console.log(`\n${campaign}/${scenario}: ${n} games, avg turns ${(turns / n).toFixed(1)}`)
    console.log(Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([k, v]) => `  ${k.padEnd(15)} ${(100 * v / n).toFixed(1)}%`).join('\n'))
  }
}

// Determinism: same seed + same choices → same run.
const det = () => {
  const s = E.start(E.newGame({ seed: 20261212 }))
  for (let i = 0; i < 60 && !s.ending; i++) {
    while (s.queue.length) E.resolveEvent(s, E.eventChoices(s, s.queue[0])[0].id)
    if (s.battle) { E.battleRound(s, 'wedge'); continue }
    E.doAction(s, 'academy'); E.endTurn(s)
  }
  return JSON.stringify([s.seen, s.res, s.ending])
}
console.log('\ndeterministic seed:', det() === det() ? 'OK' : 'MISMATCH')

// ── Scripted ideal Earth run: the true ending must be reachable ──
function smartEarth () {
  const s = E.start(E.newGame())
  const pick = {
    prologue: 'publish', pulses: 'c', requiem: 'reveal', fleet: 'science', loudness: 'silence', whisper: 'isolate',
    church: 'infiltrate', leak: 'confess', traitor: 'sun', unspoken: 'beacon', elenaNote: 'sleep', axiom: 'hide',
    truth: 'share', choirVoice: 'teach', sabotage: 'crackdown', unrest: 'bread', oort: 'watch'
  }
  const order = ['decode', 'fusion', 'hibernation', 'analog', 'elevator', 'drive', 'immunity', 'sociology', 'gravity']
  let guard = 0
  while (!s.ending && guard++ < 3000) {
    if (s.queue.length) {
      const id = s.queue[0]; const opts = E.eventChoices(s, id).map(c => c.id)
      let p = pick[id]; if (id === 'beaconDone') p = s.flags.teach ? 'hold' : 'wait'
      E.resolveEvent(s, opts.includes(p) ? p : opts[opts.length - 1]); continue
    }
    if (s.ap > 0) {
      if (s.res.unity < 62) { E.doAction(s, 'address'); continue }
      if (s.flags.whisper && s.res.exposure > 40 && s.res.industry >= 6) { E.doAction(s, 'counter'); continue }
      if (s.flags.unspoken && s.res.suspicion > 60 && s.res.industry >= 5) { E.doAction(s, 'decoy'); continue }
      const t = order.map(id => E.techsOf(s).find(x => x.id === id)).find(t => E.techAvailable(s, t))
      if (t && s.res.science >= t.cost) { E.research(s, t.id); continue }
      const b = E.projectsOf(s).find(p => p.id === 'beacon')
      if (E.projectAvailable(s, b) && !E.projectDone(s, 'beacon') && s.res.industry >= E.stageCost(s, b) && ((s.projects.beacon || 0) < 4 || s.flags.teach)) { E.build(s, 'beacon'); continue }
      E.doAction(s, t ? 'academy' : 'mobilize'); continue
    }
    E.endTurn(s)
  }
  return s
}

// ── Scripted ideal Choir run ──
function smartChoir () {
  const s = E.start(E.newGame({ campaign: 'choir' }))
  const pick = { cWake: 'watch', cCatalog: 'catalog', cSpeed: 'light', cNoise: 'study', cShard: 'listen', cShadow: 'go', cSignal: 'honest', cRoutes: 'south', cDissonance: 'chorus', cGlimpse: 'hush', cLaunch: 'launch' }
  const order = ['cDamp', 'cLattice', 'cSail', 'cQuiet', 'cDrive']
  let guard = 0
  while (!s.ending && guard++ < 3000) {
    if (s.queue.length) {
      const id = s.queue[0]; const opts = E.eventChoices(s, id).map(c => c.id)
      E.resolveEvent(s, opts.includes(pick[id]) ? pick[id] : opts[0]); continue
    }
    if (s.ap > 0) {
      if (s.res.exposure > 45) { E.doAction(s, 'cHush'); continue }
      if (s.res.unity < 45) { E.doAction(s, 'cChorus'); continue }
      if (s.res.dawn < 45 && s.flags.earthHeard) { E.doAction(s, 'cSeparate'); continue }
      const t = order.map(id => E.techsOf(s).find(x => x.id === id)).find(t => E.techAvailable(s, t))
      if (t && s.res.science >= t.cost) { E.research(s, t.id); continue }
      const f = E.projectsOf(s).find(p => p.id === 'cFleet')
      if (E.projectAvailable(s, f) && !E.projectDone(s, 'cFleet') && s.res.industry >= E.stageCost(s, f)) { E.build(s, 'cFleet'); continue }
      E.doAction(s, t && s.res.science < t.cost ? 'cListen' : 'cBurn'); continue
    }
    E.endTurn(s)
  }
  return s
}

const a = smartEarth(); console.log('\nsmart earth →', a.ending, 'turn', a.turn, JSON.stringify(a.res))
const b = smartChoir(); console.log('smart choir →', b.ending, 'turn', b.turn, JSON.stringify(b.res))
