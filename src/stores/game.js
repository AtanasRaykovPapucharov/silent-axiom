// Current playthrough. Thin reactive wrapper around the pure engine.
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as E from '@/game/engine.js'
import { TECHS, PROJECTS, ACTIONS } from '@/game/data.js'
import { EVENT_MAP } from '@/game/events.js'
import { CODEX } from '@/game/codex.js'
import { useMetaStore } from './meta.js'

const SAVE_KEY = 'silent-axiom.save'

export const useGameStore = defineStore('game', () => {
  const s = ref(null)
  const lastResult = ref(null) // { eventId, result, correct, ending }
  const freshCodex = ref([])

  // ───── persistence ─────
  function save () {
    if (!s.value) return
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(s.value)) } catch { /* ignore */ }
  }
  function hasSave () {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY))
      return !!raw && raw.v === E.SAVE_VERSION && !raw.ending
    } catch { return false }
  }
  function load () {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY))
      if (raw && raw.v === E.SAVE_VERSION) { s.value = raw; return true }
    } catch { /* ignore */ }
    return false
  }
  function clearSave () {
    try { localStorage.removeItem(SAVE_KEY) } catch { /* ignore */ }
  }

  function sync () {
    const meta = useMetaStore()
    const ids = CODEX.filter(c => c.unlock(s.value, meta.endings)).map(c => c.id)
    if (s.value.ending) {
      meta.addEnding(s.value.ending)
      if (s.value.ending === 'twoChoirs') ids.push('coda')
    }
    const fresh = meta.unlock(ids)
    if (fresh.length) freshCodex.value = [...freshCodex.value, ...fresh]
    save()
  }

  // ───── commands ─────
  function newGame () {
    s.value = E.start(E.newGame())
    lastResult.value = null
    freshCodex.value = []
    sync()
  }
  const wrap = fn => (...args) => {
    if (!s.value) return false
    const ok = fn(s.value, ...args)
    if (ok) sync()
    return ok
  }
  const act = wrap(E.doAction)
  const research = wrap(E.research)
  const build = wrap(E.build)
  const endTurn = wrap(E.endTurn)

  function choose (choiceId) {
    const id = s.value?.queue[0]
    if (!id) return null
    const res = E.resolveEvent(s.value, choiceId)
    if (res) {
      lastResult.value = { eventId: id, ...res }
      sync()
    }
    return res
  }
  function dismissResult () { lastResult.value = null }

  // ───── getters ─────
  const act_ = computed(() => (s.value ? E.currentAct(s.value) : 1))
  const currentEvent = computed(() => {
    const id = s.value?.queue[0]
    return id ? EVENT_MAP[id] : null
  })
  const currentChoices = computed(() => (currentEvent.value ? E.eventChoices(s.value, currentEvent.value.id) : []))
  const income = computed(() => (s.value ? E.incomes(s.value) : null))

  const techList = computed(() => {
    if (!s.value) return []
    return TECHS.map(t => ({
      ...t,
      done: !!s.value.techs[t.id],
      available: E.techAvailable(s.value, t),
      visible: !t.flag || !!s.value.flags[t.flag] || !!s.value.techs[t.id],
      affordable: s.value.res.science >= t.cost
    })).filter(t => t.visible)
  })

  const projectList = computed(() => {
    if (!s.value) return []
    return PROJECTS.map(p => ({
      ...p,
      progress: s.value.projects[p.id] || 0,
      done: E.projectDone(s.value, p.id),
      available: E.projectAvailable(s.value, p),
      stageCost: E.stageCost(s.value, p),
      affordable: s.value.res.industry >= E.stageCost(s.value, p),
      secret: s.value.hiddenPlan && p.plan ? (p.plan === s.value.hiddenPlan ? 'betrays' : 'masks') : null
    }))
  })

  const actionList = computed(() => {
    if (!s.value) return []
    return ACTIONS.filter(a => E.actionAvailable(s.value, a)).map(a => ({
      ...a,
      affordable: E.canAfford(s.value, a.cost)
    }))
  })

  const fleetProgress = computed(() => {
    if (!s.value) return 0
    return Math.min(1, Math.max(0, 1 - s.value.eta / 180))
  })

  return {
    s, lastResult, freshCodex,
    save, load, hasSave, clearSave,
    newGame, act, research, build, endTurn, choose, dismissResult,
    currentAct: act_, currentEvent, currentChoices, income,
    techList, projectList, actionList, fleetProgress
  }
})
