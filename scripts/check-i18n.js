// Verifies that BG and EN have the same keys, and that every game id has text.
import { bg, en } from '../src/i18n/index.js'
import { TECHS, PROJECTS, ACTIONS } from '../src/game/data.js'
import { EVENTS } from '../src/game/events.js'
import { CODEX, ENDINGS } from '../src/game/codex.js'

const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) =>
  typeof v === 'object' ? flat(v, p + k + '.') : [p + k])
const B = new Set(flat(bg)); const N = new Set(flat(en))
const errors = []
for (const k of B) if (!N.has(k)) errors.push('missing in en: ' + k)
for (const k of N) if (!B.has(k)) errors.push('missing in bg: ' + k)

const need = []
TECHS.forEach(t => need.push(`techs.${t.id}.name`, `techs.${t.id}.desc`))
PROJECTS.forEach(p => need.push(`projects.${p.id}.name`, `projects.${p.id}.desc`))
ACTIONS.forEach(a => need.push(`actions.${a.id}.name`, `actions.${a.id}.desc`))
EVENTS.forEach(e => {
  need.push(`events.${e.id}.title`, `events.${e.id}.text`)
  e.choices.forEach(c => need.push(`events.${e.id}.c.${c.id}`))
  if (e.puzzle) need.push(`events.${e.id}.r.correct`, `events.${e.id}.r.wrong`, `events.${e.id}.r.correctT`, `events.${e.id}.r.wrongT`)
})
CODEX.forEach(c => need.push(`codex.entries.${c.id}.title`, `codex.entries.${c.id}.text`))
ENDINGS.forEach(e => need.push(`endings.${e}.title`, `endings.${e}.text`, `endings.${e}.coda`, `endings.${e}.hint`))
EVENTS.filter(e => !e.puzzle).forEach(e => e.choices.forEach(c => { if (!c.ending && !c.endsGame) need.push(`events.${e.id}.r.${c.id}`) }))
for (const k of need) { if (!B.has(k)) errors.push('bg lacks ' + k); if (!N.has(k)) errors.push('en lacks ' + k) }

const bad = [...flat(bg).map(k => ['bg', k]), ...flat(en).map(k => ['en', k])].filter(([l, k]) => {
  const v = k.split('.').reduce((o, x) => o[x], l === 'bg' ? bg : en)
  return /[|@]/.test(v)
})
bad.forEach(([l, k]) => errors.push(`forbidden char in ${l}:${k}`))

console.log(errors.length ? errors.join('\n') : `i18n OK — ${B.size} keys per language`)
process.exit(errors.length ? 1 : 0)
