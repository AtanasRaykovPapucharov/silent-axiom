import earth from './earth.js'
import choir from './choir.js'

export const CAMPAIGNS = { earth, choir }
export const campaignOf = s => CAMPAIGNS[s?.campaign || 'earth']

const maps = {}
for (const c of Object.values(CAMPAIGNS)) {
  maps[c.id] = Object.fromEntries([...c.events, ...c.randomEvents].map(e => [e.id, e]))
}
export const eventOf = (s, id) => maps[s?.campaign || 'earth'][id]
export const ALL_EVENTS = Object.values(CAMPAIGNS).flatMap(c => [...c.events, ...c.randomEvents])
export const ALL_ENDINGS = Object.values(CAMPAIGNS).flatMap(c => c.endings)
