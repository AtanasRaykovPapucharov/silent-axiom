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
  const codex = ref(saved.codex || [])
  const endings = ref(saved.endings || [])

  function persist () {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        locale: locale.value, quality: quality.value, sound: sound.value,
        motion: motion.value, codex: codex.value, endings: endings.value
      }))
    } catch { /* storage unavailable — play on without persistence */ }
  }
  watch([locale, quality, sound, motion, codex, endings], persist, { deep: true })

  function unlock (ids) {
    const fresh = ids.filter(id => !codex.value.includes(id))
    if (fresh.length) codex.value = [...codex.value, ...fresh]
    return fresh
  }

  function addEnding (id) {
    if (!endings.value.includes(id)) endings.value = [...endings.value, id]
  }

  function resetProgress () {
    codex.value = []
    endings.value = []
  }

  return { locale, quality, sound, motion, codex, endings, unlock, addEnding, resetProgress }
})
