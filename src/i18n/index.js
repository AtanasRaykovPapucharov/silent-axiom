import bgBase from './bg/index.js'
import bgExtra from './bg/extra.js'
import enBase from './en/index.js'
import enExtra from './en/extra.js'

function merge (a, b) {
  const out = { ...a }
  for (const [k, v] of Object.entries(b)) {
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && a[k] ? merge(a[k], v) : v
  }
  return out
}

export const bg = merge(bgBase, bgExtra)
export const en = merge(enBase, enExtra)

export default { bg, en }
