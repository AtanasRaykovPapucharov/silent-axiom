// ─────────────────────────────────────────────────────────────
//  Story events. Order = priority. Text: i18n `events.<id>.*`
//
//  when(s)      – trigger condition
//  flags        – flags set when the event resolves (any choice)
//  effects      – effects applied when the event resolves
//  repeat       – may fire again after `cooldown` turns
//  puzzle       – choices are answers; the one with `correct: true` wins
//  choice.if(s) – choice is only available when true
//  choice.run(s)– custom logic; may return an ending id
// ─────────────────────────────────────────────────────────────

import { PROJECTS } from './data.js'
import { beaconEnding } from './rules.js'
import { rand } from './rng.js'

const F = (s, f) => !!s.flags[f]
const T = (s, id) => !!s.techs[id]
const P = (s, id) => {
  const p = PROJECTS.find(x => x.id === id)
  return (s.projects[id] || 0) >= p.stages
}
const seen = (s, id) => s.seen.includes(id)

export const EVENTS = [
  // ═════════════ ACT I — REQUIEM ═════════════
  {
    id: 'prologue',
    act: 1,
    when: s => s.turn >= 1,
    choices: [
      { id: 'publish', effects: { unity: 5, science: 4 }, flags: ['public'] },
      { id: 'classify', effects: { science: 8, unity: -2 }, flags: ['classified'] },
      // New Game+: Elena dreams of a world that already ended once
      { id: 'remember', if: s => F(s, 'ngPlus'), effects: { science: 12, unity: 3 }, flags: ['remember', 'classified'] }
    ]
  },
  {
    id: 'pulses',
    act: 1,
    puzzle: true,
    when: s => s.turn >= 2,
    choices: [
      { id: 'a', effects: { science: 3 } },
      { id: 'b', effects: { science: 3 } },
      { id: 'c', correct: true, effects: { science: 12 }, flags: ['p1'] },
      { id: 'd', effects: { science: 3 } }
    ]
  },
  {
    id: 'requiem',
    act: 1,
    when: s => s.turn >= 4 && (T(s, 'decode') || s.turn >= 6),
    choices: [
      { id: 'reveal', effects: { unity: -8, science: 8 }, flags: ['requiemPublic'] },
      { id: 'hide', effects: { industry: 5 }, flags: ['requiemHidden'] }
    ]
  },
  {
    id: 'fleet',
    act: 1,
    when: s => s.turn >= 6 && seen(s, 'requiem'),
    flags: ['fleetKnown'],
    choices: [
      { id: 'shield', effects: { industry: 12, unity: 4 }, flags: ['doctrineShield'] },
      { id: 'science', effects: { science: 15 }, flags: ['doctrineScience'] },
      { id: 'dialogue', effects: { science: 6, dawn: 6 }, flags: ['doctrineDialogue'] }
    ]
  },
  {
    id: 'loudness',
    act: 1,
    when: s => s.turn >= 8 && F(s, 'fleetKnown'),
    choices: [
      { id: 'silence', effects: { industry: -8, unity: -4 }, flags: ['radioSilence'] },
      { id: 'futile', effects: { unity: 3 } }
    ]
  },

  // ═════════════ ACT II — WHISPER ═════════════
  {
    id: 'whisper',
    act: 2,
    when: s => s.turn >= 10,
    flags: ['whisper'],
    effects: { exposure: 10 },
    choices: [
      { id: 'isolate', effects: { industry: -10, exposure: -5, unity: -5 } },
      { id: 'study', effects: { science: 12, exposure: 10 }, flags: ['whisperStudied'] }
    ]
  },
  {
    id: 'church',
    act: 2,
    when: s => s.turn >= 12 && F(s, 'whisper'),
    flags: ['church'],
    effects: { dawn: 10 },
    choices: [
      { id: 'ban', effects: { dawn: -12, unity: -10 } },
      { id: 'talk', effects: { dawn: 4, unity: 5 }, flags: ['lukasTalk'] },
      { id: 'infiltrate', effects: { industry: -8, dawn: -4 }, flags: ['infiltrated'] }
    ]
  },
  {
    id: 'leak',
    act: 2,
    when: s => s.turn >= 13 && F(s, 'whisper') && F(s, 'requiemHidden'),
    choices: [
      { id: 'confess', effects: { unity: -10, dawn: 5 } },
      { id: 'deny', effects: { unity: -4, dawn: 12, exposure: 5 } }
    ]
  },
  {
    id: 'traitor',
    act: 2,
    puzzle: true,
    when: s => s.turn >= 14 && F(s, 'church'),
    choices: [
      { id: 'holm', effects: { unity: -10, dawn: 6 } },
      { id: 'mbeki', effects: { unity: -10, dawn: 6 } },
      { id: 'sun', correct: true, effects: { dawn: -15, exposure: -10 }, flags: ['p2'] },
      { id: 'rojas', effects: { unity: -10, dawn: 6 } }
    ]
  },
  {
    id: 'unspoken',
    act: 2,
    when: s => s.turn >= 16 && F(s, 'whisper'),
    flags: ['unspoken'],
    choices: [
      { id: 'beacon', plan: 'beacon' },
      { id: 'exodus', plan: 'exodus' },
      { id: 'trap', plan: 'trap' }
    ]
  },
  {
    id: 'elenaNote',
    act: 2,
    when: s => s.turn >= (F(s, 'remember') ? 17 : 20) && F(s, 'unspoken'),
    flags: ['hint1'],
    choices: [
      { id: 'sleep', if: s => T(s, 'hibernation'), effects: { unity: 3 }, flags: ['elenaSleeps'] },
      { id: 'work', effects: { science: 15 }, flags: ['elenaWorks'] }
    ]
  },

  // ═════════════ ACT III — THE SILENT AXIOM ═════════════
  {
    id: 'axiom',
    act: 3,
    puzzle: true,
    when: s => s.turn >= 24 && F(s, 'hint1'),
    choices: [
      { id: 'speak', effects: { science: 5 } },
      { id: 'hide', correct: true, effects: { science: 15 }, flags: ['p3'] },
      { id: 'mirror', effects: { science: 5 } },
      { id: 'depends', effects: { science: 5 } }
    ]
  },
  {
    id: 'elenaDeath',
    act: 3,
    when: s => s.turn >= 26 && F(s, 'elenaWorks'),
    flags: ['elenaDead'],
    choices: [{ id: 'mourn', effects: { unity: 4, science: 6 } }]
  },
  {
    id: 'truth',
    act: 3,
    when: s => s.turn >= 26 && F(s, 'hint1') && (F(s, 'p3') || T(s, 'sociology')),
    flags: ['truthKnown'],
    choices: [
      {
        id: 'share',
        flags: ['truthShared'],
        run: s => {
          s.res.unity += s.res.unity >= 40 ? 10 : -10
          s.res.dawn -= 25
        }
      },
      { id: 'secret', effects: { exposure: -8 }, flags: ['truthSecret'] }
    ]
  },
  {
    id: 'choirVoice',
    act: 3,
    when: s => s.turn >= 29 && F(s, 'truthKnown'),
    choices: [
      { id: 'teach', effects: { dawn: -10, exposure: 8 }, flags: ['teach'] },
      { id: 'refuse', effects: { unity: 6 }, flags: ['refuse'] }
    ]
  },

  {
    id: 'oort',
    act: 2,
    when: s => s.turn >= 18 && F(s, 'fleetKnown') && T(s, 'drive'),
    choices: [
      {
        id: 'strike',
        results: ['win', 'lose'],
        run: s => {
          const win = rand(s) < 0.7 - s.res.exposure / 180
          if (win) { s.res.science += 14; s.eta += 10; s.flags.oortWin = true } else { s.res.industry -= 10; s.res.unity -= 4 }
          return { result: win ? 'win' : 'lose' }
        }
      },
      { id: 'watch', effects: { science: 8 } }
    ]
  },

  // ═════════════ CONDITIONAL / SYSTEMIC ═════════════
  {
    id: 'accelerate',
    when: s => s.res.exposure >= 80,
    flags: ['accelerated'],
    effects: { eta: -20 },
    choices: [{ id: 'ok' }]
  },
  {
    id: 'planExposed',
    when: s => !!s.hiddenPlan && s.res.suspicion >= 100,
    flags: ['planExposed'],
    choices: [
      {
        id: 'ok',
        run: s => {
          const pr = PROJECTS.find(p => p.plan === s.hiddenPlan)
          if (pr) s.projects[pr.id] = Math.floor((s.projects[pr.id] || 0) / 2)
          s.res.unity -= 8
          s.res.suspicion = 40
        }
      }
    ]
  },
  {
    id: 'sabotage',
    repeat: true,
    cooldown: 4,
    when: s => s.res.dawn >= 60,
    choices: [
      { id: 'crackdown', effects: { dawn: -10, unity: -8 } },
      { id: 'absorb', effects: { industry: -12, unity: -2 } }
    ]
  },
  {
    id: 'unrest',
    repeat: true,
    cooldown: 5,
    when: s => s.res.unity < 25,
    choices: [
      { id: 'bread', if: s => s.res.industry >= 10, effects: { industry: -10, unity: 12 } },
      { id: 'iron', effects: { unity: 6, dawn: 8 } }
    ]
  },
  {
    id: 'fleetDone',
    when: s => P(s, 'fleet'),
    flags: ['fleetReady'],
    choices: [{ id: 'ok', effects: { unity: 4 } }]
  },
  {
    id: 'arkDone',
    when: s => P(s, 'ark'),
    flags: ['arkReady'],
    choices: [
      { id: 'launch', ending: 'exodus' },
      { id: 'wait', effects: { unity: -4 } }
    ]
  },
  {
    id: 'beaconDone',
    when: s => P(s, 'beacon'),
    choices: [
      { id: 'hold', endsGame: true, run: s => beaconEnding(s) },
      { id: 'wait', flags: ['beaconReady'] },
      { id: 'press', ending: 'requiem' }
    ]
  }
]

// ═════════════ RANDOM MINOR EVENTS — a different mix every game ═════════════
export const RANDOM_CHANCE = 0.3
const RANDOM = [
  {
    id: 'flare',
    when: s => s.turn >= 3,
    choices: [
      { id: 'shield', effects: { industry: -8, unity: 3 } },
      { id: 'study', effects: { science: 10, unity: -5 } }
    ]
  },
  {
    id: 'prodigy',
    when: s => s.turn >= 3,
    choices: [
      { id: 'fund', if: s => s.res.industry >= 6, effects: { industry: -6, science: 16 } },
      { id: 'free', effects: { science: 4, unity: 2 } }
    ]
  },
  {
    id: 'quake',
    when: s => s.turn >= 4,
    choices: [
      { id: 'aid', if: s => s.res.industry >= 10, effects: { industry: -10, unity: 9 } },
      { id: 'minimal', effects: { unity: -6 } }
    ]
  },
  {
    id: 'comet',
    when: s => s.turn >= 5,
    choices: [
      { id: 'festival', effects: { unity: 7, industry: -4 } },
      { id: 'probe', effects: { science: 9 } }
    ]
  },
  {
    id: 'strike',
    when: s => !!s.flags.fleetKnown,
    choices: [
      { id: 'concede', if: s => s.res.industry >= 8, effects: { industry: -8, unity: 6 } },
      { id: 'break', effects: { industry: 6, unity: -8, dawn: 3 } }
    ]
  },
  {
    id: 'ghost',
    when: s => !!s.flags.whisper,
    choices: [
      { id: 'debunk', effects: { science: -6, dawn: -6, unity: -3 } },
      { id: 'allow', effects: { unity: 6, dawn: 9 } }
    ]
  },
  {
    id: 'defector',
    when: s => !!s.flags.church,
    choices: [
      { id: 'trust', effects: { dawn: -10, exposure: 6 } },
      { id: 'reject', effects: { unity: 2 } }
    ]
  },
  {
    id: 'notebook',
    when: s => !!s.hiddenPlan,
    choices: [
      { id: 'search', if: s => s.res.industry >= 6, effects: { industry: -6, suspicion: -8 } },
      { id: 'ignore', effects: { suspicion: 15 } }
    ]
  },
  {
    id: 'symphony',
    when: s => s.turn >= 8,
    choices: [
      { id: 'broadcast', effects: { unity: 9, exposure: 4 } },
      { id: 'private', effects: { unity: 4 } }
    ]
  }
].map(e => ({ ...e, random: true }))

EVENTS.push(...RANDOM)
export const RANDOM_EVENTS = RANDOM
export const EVENT_MAP = Object.fromEntries(EVENTS.map(e => [e.id, e]))
