<template>
  <q-page v-if="game.s" class="game-page" :class="{ shake, whispering: glitch > 0.3 }">
    <div class="scene-wrap">
      <SpaceView ref="view" :params="sceneParams" :quality="meta.quality" />
    </div>
    <div class="vignette" :class="{ on: danger }" />

    <div class="hud-top">
      <ResourceBar />
    </div>

    <div class="hud-side">
      <GamePanel @end-turn="endTurn" @focus="focus" />
    </div>

    <div class="hud-bottom row items-center no-wrap q-gutter-xs">
      <div class="views glass row no-wrap">
        <q-btn v-for="v in views" :key="v.id" flat round dense :icon="v.icon" :color="v.color" @click="focus(v.id)">
          <q-tooltip>{{ t('hud.' + v.label) }}</q-tooltip>
        </q-btn>
        <q-btn v-if="mapOpen" flat round dense icon="hub" color="secondary" :to="{ name: 'map' }">
          <q-tooltip>{{ t('hud.map') }}</q-tooltip>
        </q-btn>
      </div>
      <ArrivalTrack v-if="game.s.flags.fleetKnown || isChoir" :progress="game.fleetProgress" :eta="game.s.eta" :wave="isChoir" class="track" :class="{ wave: isChoir }" />
    </div>

    <TurnFlash :summary="game.turnSummary" />
    <ActIntro :act="game.currentAct" :year="game.s.year" :campaign="game.campaign" :trigger="introTick" />
    <FrostJump :trigger="frostTick" :from="game.s.year" :to="game.s.year + game.s.eta" />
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
import ActIntro from '@/components/ActIntro.vue'
import FrostJump from '@/components/FrostJump.vue'
import { useGameStore } from '@/stores/game'
import { useMetaStore } from '@/stores/meta'
import { DANGER, EVENT_CAMERA } from '@/game/ui.js'
import { sfx, setTension, setAct, setCrisis } from '@/composables/audio'

const { t, te } = useI18n()
const $q = useQuasar()
const router = useRouter()
const game = useGameStore()
const meta = useMetaStore()
const view = ref(null)
const shake = ref(false)
const introTick = ref(0)
const frostTick = ref(0)

const isChoir = computed(() => game.campaign === 'choir')

onMounted(() => {
  if (!game.s && !game.load()) game.newGame()
  if (game.s.battle && !game.s.ending) return router.replace({ name: 'battle' })
  if (game.s.ending && !game.lastResult) return router.replace({ name: 'ending' })
  window.addEventListener('keydown', onKey)
  // Opening cinematic on a fresh game.
  if (game.s.turn === 1 && game.s.ap === 3 && !game.lastResult) setTimeout(playIntro, 900)
  setAct(game.currentAct)
})
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); setCrisis(false) })

const mapOpen = computed(() => game.s?.seen.includes('requiem') || game.s?.flags.requiemBegun)
const views = computed(() => isChoir.value
  ? [
      { id: 'choirWorld', icon: 'public', color: 'primary', label: 'viewChoir' },
      { id: 'choirWide', icon: 'blur_on', color: 'secondary', label: 'viewSystem' }
    ]
  : [
      { id: 'home', icon: 'public', color: 'primary', label: 'viewHome' },
      ...(game.s.flags.fleetKnown
        ? [{ id: 'fleet', icon: 'my_location', color: 'accent', label: 'viewFleet' }, { id: 'fromFleet', icon: 'visibility', color: 'accent', label: 'viewFromFleet' }]
        : []),
      { id: 'system', icon: 'blur_on', color: 'secondary', label: 'viewSystem' }
    ])

const glitch = computed(() => {
  const s = game.s
  if (!s || isChoir.value || !s.flags.whisper) return 0
  return Math.max(0, (s.res.exposure - 50) / 50)
})

const sceneParams = computed(() => {
  const s = game.s
  if (!s) return {}
  const choir = s.campaign === 'choir'
  return {
    campaign: s.campaign,
    fleetProgress: !choir && s.flags.fleetKnown ? game.fleetProgress : 0,
    exposure: choir ? 0 : s.res.exposure,
    dawn: choir ? 0 : s.res.dawn,
    whisper: !choir && !!s.flags.whisper,
    shadow: !!s.flags.truthKnown || !!s.flags.goal,
    beacon: s.projects.beacon || 0,
    beaconStages: 5,
    ark: s.projects.ark || 0,
    shield: s.projects.fleet || 0,
    mars: s.projects.mars || 0,
    choirLight: choir ? Math.max(0.05, 1 - s.res.dawn / 110) * (0.4 + s.res.exposure / 160) : (s.flags.teach ? 0.35 : 1),
    wave: choir ? game.fleetProgress : 0,
    glitch: glitch.value,
    motion: meta.motion
  }
})

const danger = computed(() => {
  const s = game.s
  const r = s?.res
  if (!r) return false
  if (s.campaign === 'choir') return r.unity < 25 || r.exposure >= 75 || r.dawn >= 80 || s.eta <= 20
  return DANGER.unity(r.unity) || (s.flags.whisper && (DANGER.dawn(r.dawn) || DANGER.exposure(r.exposure))) ||
    (s.hiddenPlan && DANGER.suspicion(r.suspicion))
})

// What to show after a choice: the consequence text, if there is one.
const resultView = computed(() => {
  const r = game.lastResult
  if (!r) return null
  const ev = game.getEvent(r.eventId)
  const key = `events.${r.eventId}.r.${r.result}`
  if (!te(key) && !te(key, 'en')) return null
  return { eventId: r.eventId, puzzle: !!ev?.puzzle, correct: r.correct, textKey: key, diff: r.diff }
})

const focus = name => view.value?.focus(name)
const pulse = (color, size) => view.value?.pulse(color, size)
function bump () {
  shake.value = false
  requestAnimationFrame(() => { shake.value = true; setTimeout(() => { shake.value = false }, 500) })
}

function playIntro () {
  introTick.value++
  sfx('warp')
  view.value?.warp(2.8)
}

function endTurn () {
  if (game.endTurn()) return
  sfx('wrong')
}

function onChoose (id) {
  const res = game.choose(id)
  if (!res) return
  const r = game.lastResult
  const ev = game.getEvent(r?.eventId)
  if (ev?.puzzle) {
    sfx(res.correct ? 'correct' : 'wrong')
    if (res.correct) pulse(0x9b8cff, 1.5)
    else bump()
  }
  if (r?.eventId === 'oort' && id === 'strike') { view.value?.oortSkirmish(); sfx('explosion'); focus('fleet') }
  if (r?.eventId === 'elenaNote' && id === 'sleep') { frostTick.value++; sfx('frost') }
  if (r?.eventId === 'cLaunch' && id === 'launch') { view.value?.warp(3); sfx('warp') }
  if (!resultView.value) onDismiss()
}

function onDismiss () {
  game.dismissResult()
  if (game.s.ending) return router.push({ name: 'ending' })
  if (game.s.battle) return router.push({ name: 'battle' })
  if (!game.s.queue.length) focus('home')
}

// ───── FX director: reacts to whatever just happened in the chronicle ─────
watch(() => game.s?.log[0]?.id, (id, prev) => {
  if (!id || !prev) return
  const e = game.s.log[0]
  switch (e.key) {
    case 'log.action': sfx('action'); pulse(isChoir.value ? 0xffa860 : 0x7fd1ff, 0.3); break
    case 'log.research': sfx('research'); pulse(0x7fd1ff, 1); break
    case 'log.build': sfx('build'); pulse(0xffc65c, 0.6); break
    case 'log.projectDone': sfx('complete'); pulse(0xffc65c, 2); pulse(0xffffff, 1.2); break
    case 'log.turn': sfx('turn'); pulse(0x9bb8ff, 1.6); view.value?.timelapse(); break
    case 'log.battleStart': sfx('horn'); break
  }
})

// Act change → cinematic jump through time, new musical colour.
watch(() => game.currentAct, (a, was) => {
  if (!was || a === was) return
  setAct(a)
  setTimeout(playIntro, 200)
})

// A new story beat: sound + camera.
watch(() => game.currentEvent?.id, id => {
  if (!id) return
  const ev = game.currentEvent
  setTimeout(() => sfx(ev.puzzle ? 'puzzle' : 'event'), 120)
  const cam = isChoir.value ? (['cShadow', 'cLaunch', 'cRoutes'].includes(id) ? 'choirWide' : 'choirWorld') : EVENT_CAMERA[id]
  if (cam) focus(cam)
  if (['sabotage', 'unrest', 'planExposed', 'accelerate', 'quake', 'leak', 'cDissonance', 'cGlimpse'].includes(id)) bump()
}, { immediate: true })

// Warning tone + heartbeat while something is dangerous.
watch(danger, (on, was) => {
  setCrisis(on)
  if (on && !was) { sfx('warning'); bump() }
}, { immediate: true })

// The Whisper scratches at the interface.
let glitchTimer = 0
watch(glitch, g => {
  clearInterval(glitchTimer)
  if (g > 0.3) glitchTimer = setInterval(() => { if (Math.random() < g * 0.5) sfx('glitch') }, 7000)
}, { immediate: true })
onBeforeUnmount(() => clearInterval(glitchTimer))

// Ambient tension follows the story.
watch(() => {
  const s = game.s
  if (!s) return 0
  const actIdx = ['1', 'c1'].includes(String(game.currentAct)) ? 0 : ['2', 'c2'].includes(String(game.currentAct)) ? 1 : 2
  return 0.15 * actIdx + 0.35 * game.fleetProgress + (danger.value ? 0.25 : 0) + s.res.exposure / 600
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
.views { padding: 2px 4px; border-radius: 999px; }
.track { flex: 1; max-width: 560px; }
.track.wave :deep(.ship) { color: #b08cff; filter: drop-shadow(0 0 6px #b08cff); }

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

// The Whisper in the interface: headings occasionally tear.
.whispering :deep(.font-display), .whispering :deep(.eyebrow) { animation: tear 5.3s steps(1) infinite; }
@keyframes tear {
  0%, 92%, 100% { transform: none; text-shadow: none; }
  93% { transform: translateX(2px); text-shadow: -2px 0 rgba(99, 255, 158, 0.8), 2px 0 rgba(255, 92, 122, 0.6); }
  95% { transform: translateX(-2px) skewX(8deg); }
  97% { transform: none; text-shadow: 1px 0 rgba(99, 255, 158, 0.6); }
}

@media (max-width: 900px) {
  .game-page { height: auto; min-height: 100vh; overflow: visible; }
  .scene-wrap { position: relative; inset: auto; height: 42vh; }
  .hud-top { position: relative; top: 0; left: 0; right: 0; margin: -56px 8px 8px; }
  .hud-side { position: relative; top: 0; right: 0; bottom: 0; width: auto; margin: 0 8px 8px; height: 64vh; }
  .hud-bottom { top: calc(42vh - 110px); bottom: auto; right: 8px; left: 8px; }
}
</style>
