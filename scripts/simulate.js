// Monte-Carlo smoke test of the game engine: random but legal play.
// Usage: node scripts/simulate.js [games]
import * as E from '../src/game/engine.js'
import { TECHS, PROJECTS, ACTIONS } from '../src/game/data.js'

const games = Number(process.argv[2] || 3000)
const tally = {}
let turnsSum = 0
const rnd = a => a[Math.floor(Math.random() * a.length)]

for (let g = 0; g < games; g++) {
  const s = E.start(E.newGame())
  let guard = 0
  while (!s.ending && guard++ < 2000) {
    if (s.queue.length) {
      const opts = E.eventChoices(s, s.queue[0])
      E.resolveEvent(s, rnd(opts).id)
      continue
    }
    if (s.ap > 0) {
      const moves = []
      TECHS.forEach(t => { if (E.techAvailable(s, t) && s.res.science >= t.cost) moves.push(() => E.research(s, t.id)) })
      PROJECTS.forEach(p => { if (E.projectAvailable(s, p) && !E.projectDone(s, p.id) && s.res.industry >= E.stageCost(s, p)) moves.push(() => E.build(s, p.id), () => E.build(s, p.id)) })
      ACTIONS.forEach(a => { if (E.actionAvailable(s, a) && E.canAfford(s, a.cost)) moves.push(() => E.doAction(s, a.id)) })
      if (s.res.unity < 35) moves.push(() => E.doAction(s, 'address'), () => E.doAction(s, 'address'))
      if (moves.length && Math.random() < 0.95) { rnd(moves)(); continue }
    }
    E.endTurn(s)
  }
  if (!s.ending) throw new Error('game did not end')
  tally[s.ending] = (tally[s.ending] || 0) + 1
  turnsSum += s.turn
}
console.log('games', games, 'avg turns', (turnsSum / games).toFixed(1))
console.log(Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k.padEnd(11)} ${(100 * v / games).toFixed(1)}%`).join('\n'))

// ── Scripted "ideal" run: verifies the true ending is reachable ──
function smartRun () {
  const s = E.start(E.newGame())
  const answers = { pulses: 'c', traitor: 'sun', axiom: 'hide' }
  const pref = {
    prologue: 'publish', requiem: 'reveal', fleet: 'science', loudness: 'silence', whisper: 'isolate',
    church: 'infiltrate', leak: 'confess', unspoken: 'beacon', elenaNote: 'sleep', truth: 'share',
    choirVoice: 'teach', sabotage: 'crackdown', unrest: 'bread', fleetDone: 'ok', arkDone: 'wait',
    accelerate: 'ok', planExposed: 'ok', elenaDeath: 'mourn'
  }
  const techOrder = ['decode', 'fusion', 'hibernation', 'analog', 'elevator', 'drive', 'immunity', 'sociology', 'gravity']
  let guard = 0
  while (!s.ending && guard++ < 3000) {
    if (s.queue.length) {
      const id = s.queue[0]
      const opts = E.eventChoices(s, id).map(c => c.id)
      let pick = answers[id] || pref[id]
      if (id === 'beaconDone') pick = s.flags.teach ? 'hold' : 'wait'
      if (!opts.includes(pick)) pick = opts[0]
      E.resolveEvent(s, pick)
      continue
    }
    if (s.ap > 0) {
      if (s.res.unity < 62) { E.doAction(s, 'address'); continue }
      if (s.flags.whisper && s.res.exposure > 40 && s.res.industry >= 6) { E.doAction(s, 'counter'); continue }
      if (s.flags.unspoken && s.res.suspicion > 60 && s.res.industry >= 5) { E.doAction(s, 'decoy'); continue }
      const t = techOrder.map(id => TECHS.find(x => x.id === id)).find(t => E.techAvailable(s, t))
      if (t && s.res.science >= t.cost) { E.research(s, t.id); continue }
      const b = PROJECTS.find(p => p.id === 'beacon')
      if (E.projectAvailable(s, b) && !E.projectDone(s, 'beacon') && s.res.industry >= E.stageCost(s, b) &&
          ((s.projects.beacon || 0) < 4 || s.flags.teach)) { E.build(s, 'beacon'); continue }
      if (t) { E.doAction(s, 'academy'); continue }
      E.doAction(s, 'mobilize'); continue
    }
    E.endTurn(s)
  }
  return s
}
const sm = smartRun()
console.log('\nsmart run →', sm.ending, 'turn', sm.turn, 'year', sm.year, JSON.stringify(sm.res))
