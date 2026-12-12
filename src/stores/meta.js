// Persistent, cross-playthrough settings and progress (codex, endings).
import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const KEY = 'silent-axiom.meta'

function read () {
  try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} }
}

export const useMetaStore = defineStore('meta', () => {
  const saved = read()
  const browserBg = typeof navigator !== 'undefined' && /^bg/i.test(navigator.language || '')
  const locale = ref(saved.locale || (browserBg ? 'bg' : 'en'))
  const quality = ref(saved.quality || 'high')
  const sound = ref(saved.sound ?? false)
  const motion = ref(saved.motion ?? true)
  const sfx = ref(saved.sfx ?? true)
  const volume = ref(saved.volume ?? 0.8)
  const runs = ref(saved.runs || 0)
  const best = ref(saved.best || {}) // ending id → best score
  const daily = ref(saved.daily || {}) // 'YYYYMMDD' → best score that day
  const codex = ref(saved.codex || [])
  const endings = ref(saved.endings || [])

  function persist () {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        locale: locale.value, quality: quality.value, sound: sound.value,
        motion: motion.value, codex: codex.value, endings: endings.value,
        sfx: sfx.value, volume: volume.value, runs: runs.value, best: best.value, daily: daily.value
      }))
    } catch { /* storage unavailable — play on without persistence */ }
  }
  watch([locale, quality, sound, motion, codex, endings, sfx, volume, runs, best, daily], persist, { deep: true })

  function unlock (ids) {
    const fresh = ids.filter(id => !codex.value.includes(id))
    if (fresh.length) codex.value = [...codex.value, ...fresh]
    return fresh
  }

  function addEnding (id) {
    if (!endings.value.includes(id)) endings.value = [...endings.value, id]
  }

  /** Records a finished run; returns true if it is a new personal best for that ending. */
  function recordRun (ending, score, dailySeed = null) {
    runs.value += 1
    if (dailySeed && score > (daily.value[dailySeed] || 0)) daily.value = { ...daily.value, [dailySeed]: score }
    const prev = best.value[ending] || 0
    if (score > prev) {
      best.value = { ...best.value, [ending]: score }
      return true
    }
    return false
  }

  function resetProgress () {
    codex.value = []
    endings.value = []
    best.value = {}
    daily.value = {}
    runs.value = 0
  }

  return { locale, quality, sound, motion, sfx, volume, runs, best, daily, codex, endings, unlock, addEnding, recordRun, resetProgress }
})
