// Flat id → project lookup across all campaigns (ids are unique).
import { PROJECTS } from './data.js'
import { PROJECTS as CHOIR_PROJECTS } from './campaigns/choir.js'

export const CAMPAIGN_PROJECTS = Object.fromEntries([...PROJECTS, ...CHOIR_PROJECTS].map(p => [p.id, p]))
