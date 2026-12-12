<template>
  <q-page v-if="game.s" class="game-page" :class="{ shake }">
    <div class="scene-wrap">
      <SpaceView ref="view" :params="sceneParams" :quality="meta.quality" />
    </div>
    <div class="vignette" :class="{ on: danger }" />

    <div class="hud-top">
      <ResourceBar />
    </div>

    <div class="hud-side">
      <GamePanel @end-turn="endTurn" />
    </div>

    <div v-if="game.s.flags.fleetKnown" class="hud-bottom row items-center no-wrap q-gutter-sm">
      <q-btn round flat dense icon="my_location" color="accent" @click="focus('fleet')">
        <q-tooltip>{{ t('hud.fleetTrack') }}</q-tooltip>
      </q-btn>
      <q-btn round flat dense icon="public" color="primary" @click="focus('home')" />
      <ArrivalTrack :progress="game.fleetProgress" :eta="game.s.eta" class="track" />
    </div>

    <TurnFlash :summary="game.turnSummary" />
    <EventDialog :result="resultView" @choose="onChoose" @dismiss="onDismiss" />
  </q-page>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import SpaceView from '@/components/SpaceView.vue'
import ResourceBar from '@/components/ResourceBar.vue'
import GamePanel from '@/components/GamePanel.vue'
import EventDialog from '@/components/EventDialog.vue'
import TurnFlash from '@/components/TurnFlash.vue'
import ArrivalTrack from '@/components/ArrivalTrack.vue'
import { useGameStore } from '@/stores/game'
import { useMetaStore } from '@/stores/meta'
import { EVENT_MAP } from '@/game/events.js'
import { DANGER, EVENT_CAMERA } from '@/game/ui.js'
import { sfx, setTension } from '@/composables/audio'

const { t, te } = useI18n()
const $q = useQuasar()
const router = useRouter()
const game = useGameStore()
const meta = useMetaStore()
const view = ref(null)
const shake = ref(false)

onMounted(() => {
  if (!game.s && !game.load()) game.newGame()
  if (game.s.ending && !game.lastResult) router.replace({ name: 'ending' })
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

const sceneParams = computed(() => {
  const s = game.s
  if (!s) return {}
  return {
    fleetProgress: s.flags.fleetKnown ? game.fleetProgress : 0,
    exposure: s.res.exposure,
    dawn: s.res.dawn,
    whisper: !!s.flags.whisper,
    shadow: !!s.flags.truthKnown,
    beacon: s.projects.beacon || 0,
    beaconStages: 5,
    ark: s.projects.ark || 0,
    shield: s.projects.fleet || 0,
    motion: meta.motion
  }
})

const danger = computed(() => {
  const r = game.s?.res
  if (!r) return false
  return DANGER.unity(r.unity) || (game.s.flags.whisper && (DANGER.dawn(r.dawn) || DANGER.exposure(r.exposure))) ||
    (game.s.hiddenPlan && DANGER.suspicion(r.suspicion))
})

// What to show after a choice: the consequence text, if there is one.
const resultView = computed(() => {
  const r = game.lastResult
  if (!r) return null
  const ev = EVENT_MAP[r.eventId]
  const key = `events.${r.eventId}.r.${r.result}`
  if (!te(key) && !te(key, 'en')) return null
  return { eventId: r.eventId, puzzle: !!ev.puzzle, correct: r.correct, textKey: key, diff: r.diff }
})

const focus = name => view.value?.focus(name)
const pulse = (color, size) => view.value?.pulse(color, size)
function bump () {
  shake.value = false
  requestAnimationFrame(() => { shake.value = true; setTimeout(() => { shake.value = false }, 500) })
}

function endTurn () {
  if (game.endTurn()) return
  sfx('wrong')
}

function onChoose (id) {
  const res = game.choose(id)
  if (!res) return
  const ev = EVENT_MAP[game.lastResult?.eventId]
  if (ev?.puzzle) {
    sfx(res.correct ? 'correct' : 'wrong')
    if (res.correct) pulse(0x9b8cff, 1.5)
    else bump()
  }
  if (!resultView.value) onDismiss()
}

function onDismiss () {
  game.dismissResult()
  if (game.s.ending) return router.push({ name: 'ending' })
  if (!game.s.queue.length) focus('home')
}

// ───── FX director: reacts to whatever just happened in the chronicle ─────
watch(() => game.s?.log[0]?.id, (id, prev) => {
  if (!id || !prev) return
  const e = game.s.log[0]
  switch (e.key) {
    case 'log.action': sfx('action'); pulse(0x7fd1ff, 0.3); break
    case 'log.research': sfx('research'); pulse(0x7fd1ff, 1); break
    case 'log.build': sfx('build'); pulse(0xffc65c, 0.6); break
    case 'log.projectDone': sfx('complete'); pulse(0xffc65c, 2); pulse(0xffffff, 1.2); break
    case 'log.turn': sfx('turn'); pulse(0x9bb8ff, 1.6); break
  }
})

// A new story beat: sound + camera.
watch(() => game.currentEvent?.id, id => {
  if (!id) return
  const ev = EVENT_MAP[id]
  setTimeout(() => sfx(ev.puzzle ? 'puzzle' : 'event'), 120)
  if (EVENT_CAMERA[id]) focus(EVENT_CAMERA[id])
  if (['sabotage', 'unrest', 'planExposed', 'accelerate', 'quake', 'leak'].includes(id)) bump()
}, { immediate: true })

// Warning tone the moment something becomes dangerous.
watch(danger, (on, was) => { if (on && !was) { sfx('warning'); bump() } })

// Ambient tension follows the story.
watch(() => {
  const s = game.s
  if (!s) return 0
  const r = s.res
  return 0.15 * (game.currentAct - 1) + 0.35 * game.fleetProgress + (danger.value ? 0.25 : 0) + r.exposure / 600
}, v => setTension(v), { immediate: true })

// Announce newly unlocked archive entries.
watch(() => game.freshCodex.length, n => {
  if (!n) return
  const ids = game.freshCodex.splice(0)
  sfx('codex')
  $q.notify({
    icon: 'auto_stories', color: 'dark', textColor: 'primary', classes: 'codex-notify',
    message: `${t('ending.codexUnlocked')}: ${ids.map(id => t(`codex.entries.${id}.title`)).join(' · ')}`
  })
})

// Space / Enter ends the turn (dialogs handle their own keys).
function onKey (e) {
  if (e.defaultPrevented || (e.key !== ' ' && e.key !== 'Enter')) return
  if (!game.s || game.s.queue.length || game.lastResult || e.target.closest?.('button, input, textarea')) return
  e.preventDefault()
  endTurn()
}
</script>

<style scoped lang="scss">
.game-page { position: relative; height: calc(100vh - 50px); overflow: hidden; }
.scene-wrap { position: absolute; inset: -50px 0 0 0; }
.hud-top { position: absolute; top: 8px; left: 16px; right: 448px; z-index: 2; }
.hud-side { position: absolute; top: 8px; right: 16px; bottom: 16px; width: 416px; z-index: 2; }
.hud-bottom { position: absolute; left: 16px; right: 448px; bottom: 16px; z-index: 2; }
.track { flex: 1; max-width: 560px; }

.vignette {
  position: absolute; inset: 0; pointer-events: none; z-index: 1; opacity: 0; transition: opacity 1s;
  background: radial-gradient(ellipse at center, transparent 55%, rgba(255, 40, 80, 0.28) 100%);
  &.on { opacity: 1; animation: vign 2.4s ease-in-out infinite; }
}
@keyframes vign { 50% { opacity: 0.45; } }

.shake { animation: shake 0.45s cubic-bezier(.36, .07, .19, .97); }
@keyframes shake {
  10%, 90% { transform: translate(-1px, 0); }
  20%, 80% { transform: translate(2px, 1px); }
  30%, 50%, 70% { transform: translate(-4px, -1px); }
  40%, 60% { transform: translate(4px, 1px); }
}

@media (max-width: 900px) {
  .game-page { height: auto; min-height: 100vh; overflow: visible; }
  .scene-wrap { position: relative; inset: auto; height: 42vh; }
  .hud-top { position: relative; top: 0; left: 0; right: 0; margin: -56px 8px 8px; }
  .hud-side { position: relative; top: 0; right: 0; bottom: 0; width: auto; margin: 0 8px 8px; height: 64vh; }
  .hud-bottom { top: calc(42vh - 110px); bottom: auto; right: 8px; left: 8px; }
}
</style>
