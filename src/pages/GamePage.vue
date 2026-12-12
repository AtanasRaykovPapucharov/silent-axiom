<template>
  <q-page v-if="game.s" class="game-page">
    <div class="scene-wrap">
      <SpaceView ref="view" :params="sceneParams" :quality="meta.quality" />
    </div>

    <div class="hud-top">
      <ResourceBar />
    </div>

    <div class="hud-side">
      <GamePanel />
    </div>

    <q-btn round flat icon="my_location" class="fleet-btn" color="accent" v-if="game.s.flags.fleetKnown"
           @click="view?.focusFleet()">
      <q-tooltip>{{ t('res.eta') }}</q-tooltip>
    </q-btn>

    <EventDialog :result="resultView" @choose="onChoose" @dismiss="onDismiss" />
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import SpaceView from '@/components/SpaceView.vue'
import ResourceBar from '@/components/ResourceBar.vue'
import GamePanel from '@/components/GamePanel.vue'
import EventDialog from '@/components/EventDialog.vue'
import { useGameStore } from '@/stores/game'
import { useMetaStore } from '@/stores/meta'
import { EVENT_MAP } from '@/game/events.js'
import { blip } from '@/composables/ambient'

const { t, te } = useI18n()
const $q = useQuasar()
const router = useRouter()
const game = useGameStore()
const meta = useMetaStore()
const view = ref(null)

onMounted(() => {
  if (!game.s && !game.load()) game.newGame()
  if (game.s.ending && !game.lastResult) router.replace({ name: 'ending' })
})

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

// What to show after a choice: the consequence text, if there is one.
const resultView = computed(() => {
  const r = game.lastResult
  if (!r) return null
  const ev = EVENT_MAP[r.eventId]
  const key = `events.${r.eventId}.r.${r.result}`
  if (!te(key) && !te(key, 'en')) return null
  return { eventId: r.eventId, puzzle: !!ev.puzzle, correct: r.correct, textKey: key }
})

function onChoose (id) {
  const res = game.choose(id)
  if (!res) return
  blip(res.correct ? 660 : 440)
  if (!resultView.value) onDismiss()
}

function onDismiss () {
  game.dismissResult()
  if (game.s.ending) router.push({ name: 'ending' })
}

// Announce newly unlocked archive entries.
watch(() => game.freshCodex.length, n => {
  if (!n) return
  const ids = game.freshCodex.splice(0)
  ids.forEach(id => $q.notify({
    icon: 'auto_stories', color: 'dark', textColor: 'primary',
    message: `${t('ending.codexUnlocked')}: ${t(`codex.entries.${id}.title`)}`
  }))
})
</script>

<style scoped lang="scss">
.game-page { position: relative; height: calc(100vh - 50px); overflow: hidden; }
.scene-wrap { position: absolute; inset: -50px 0 0 0; }
.hud-top { position: absolute; top: 8px; left: 16px; right: 448px; z-index: 2; }
.hud-side { position: absolute; top: 8px; right: 16px; bottom: 16px; width: 416px; z-index: 2; }
.fleet-btn { position: absolute; left: 16px; bottom: 16px; z-index: 2; }

@media (max-width: 900px) {
  .game-page { height: auto; min-height: 100vh; overflow: visible; }
  .scene-wrap { position: relative; inset: auto; height: 42vh; }
  .hud-top { position: relative; top: 0; left: 0; right: 0; margin: -56px 8px 8px; }
  .hud-side { position: relative; top: 0; right: 0; bottom: 0; width: auto; margin: 0 8px 8px; height: 60vh; }
  .fleet-btn { top: calc(42vh - 110px); bottom: auto; }
}
</style>
