import bgBase from './bg/index.js'
import bgExtra from './bg/extra.js'
import bgBook2 from './bg/book2.js'
import enBase from './en/index.js'
import enExtra from './en/extra.js'
import enBook2 from './en/book2.js'

function merge (a, b) {
  const out = { ...a }
  for (const [k, v] of Object.entries(b)) {
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && a[k] ? merge(a[k], v) : v
  }
  return out
}

export const bg = merge(merge(bgBase, bgExtra), bgBook2)
export const en = merge(merge(enBase, enExtra), enBook2)

export default { bg, en }
