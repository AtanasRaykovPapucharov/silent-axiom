// =====================================================================
// Game Book Hub – прогрес и резултати в профила на читателя (хъб → Профил → Прогрес).
// Слуша хранилищата на книгата и праща към хъба: „докъде си стигнал“ (gbh.status),
// откритите краища (gbh.ending), стигнатите глави и задачите, завършването (gbh.complete).
// Кодът на книгата не зависи от това: без хъба (директно отваряне) нищо не се праща.
// Вика се от src/boot/gbh.js, след като книгата е тръгнала.
// =====================================================================
import { watch } from 'vue'
import { useGameStore } from './stores/game'
import { useMetaStore } from './stores/meta'
import { CAMPAIGNS } from './game/campaigns/index.js'
import messages from './i18n'

// ---- общо за всички книги: безопасно извикване (книгата никога не спира заради хъба) ----
export const safe = (fn) => {
  try {
    const r = fn()
    if (r && typeof r.catch === 'function') r.catch(() => {})
  } catch {
    /* книгата продължава */
  }
}

/** краят се праща към хъба само веднъж (SDK-то помни откритите краища на устройството) */
export const endingOnce = (gbh, id) => {
  if (!id) return
  const seen = gbh.localEndings?.() ?? []
  if (seen.includes(String(id))) return
  safe(() => gbh.ending(String(id)))
}

/** „Докъде си стигнал“ – само ако се е променило (иначе нищо не се праща) */
let lastStatus = ''
export const statusIfChanged = (gbh, s) => {
  const key = JSON.stringify(s)
  if (key === lastStatus) return
  lastStatus = key
  safe(() => gbh.status(s))
}

export function connectHub ({ store, gbh }) {
  const game = useGameStore(store)
  const meta = useMetaStore(store)

  // действието и ходът; процентът – колко от действията на кампанията са зад гърба ти
  const sendStatus = () => {
    const s = game.s
    if (!s || s.ending) return
    const acts = CAMPAIGNS[game.campaign]?.acts ?? []
    const act = game.currentAct
    const i = Math.max(0, acts.findIndex((a) => a.id === act))
    const name = (lang) => messages[lang]?.acts?.[act] || ''
    statusIfChanged(gbh, {
      label: `${name('bg')} · ход ${s.turn}`,
      label_en: `${name('en')} · turn ${s.turn}`,
      percent: acts.length ? Math.round((i / acts.length) * 100) : undefined
    })
  }
  sendStatus()
  watch(() => [game.s?.turn, game.currentAct, game.campaign], sendStatus)

  // финалите – и откритите преди връзката с хъба
  watch(
    () => (meta.endings || []).join(','),
    () => (meta.endings || []).forEach((id) => endingOnce(gbh, id)),
    { immediate: true }
  )
  // завършена кампания: резултатът (точките, до ~1500) като 0–100
  watch(
    () => game.runResult?.total,
    (total) => {
      if (total === undefined || total === null || !game.s?.ending) return
      safe(() => gbh.complete(Math.max(0, Math.min(100, Math.round(total / 15)))))
    }
  )
}
