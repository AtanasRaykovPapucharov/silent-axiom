<template>
  <q-page class="map-page">
    <div class="scene"><div ref="host" class="host" /></div>

    <div class="hud glass">
      <div class="eyebrow">{{ t('requiemCount') }}</div>
      <div class="font-display text-h5">{{ t('map.title') }}</div>
      <div class="text-dim text-caption q-mb-sm">{{ t('map.subtitle') }}</div>

      <q-btn-toggle v-model="mode" spread no-caps unelevated toggle-color="primary" toggle-text-color="dark" class="q-mb-sm toggle"
                    :options="[{ label: t('map.modeIndex'), value: 'index' }, { label: t('map.modeTime'), value: 'time' }]"
                    @update:model-value="sfx('click')" />
      <q-btn unelevated no-caps color="secondary" text-color="dark" class="full-width" :icon="playing ? 'stop' : 'play_arrow'"
             :label="playing ? t('map.pause') : t('map.play')" @click="toggle" />
      <q-linear-progress v-if="playing || progress > 0" :value="progress" color="secondary" class="q-mt-sm" />
      <div class="text-caption text-faint q-mt-xs">{{ t('map.years', { n: Math.round((1 - progress) * 890) }) }}</div>

      <div class="legend q-mt-md">
        <div><span class="dot sun" />{{ t('map.legendSun') }}</div>
        <div><span class="dot morena" />{{ t('map.legendMorena') }}</div>
        <div><span class="dot front" />{{ t('map.legendFront') }}</div>
      </div>

      <transition name="ins">
        <div v-if="insight" class="insight q-mt-md">
          <q-icon name="auto_awesome" /> {{ t('map.insight') }}
          <div class="text-caption q-mt-xs">{{ t('map.insightReward') }}</div>
        </div>
        <div v-else-if="mode === 'index'" class="text-caption text-faint q-mt-md">{{ t('map.hintMode') }}</div>
      </transition>

      <div class="text-caption q-mt-md echoes">
        <q-icon name="graphic_eq" /> {{ t('map.echoes', { n: found, max: ECHOES.length }) }}
      </div>

      <q-btn flat no-caps color="primary" icon="west" class="q-mt-sm" :label="game.s && !game.s.ending ? t('map.back') : t('ui.toMenu')"
             @click="router.push({ name: game.s && !game.s.ending ? 'game' : 'menu' })" />
    </div>

    <q-dialog v-model="echoOpen">
      <q-card v-if="echoId" class="glass echo-card">
        <q-card-section>
          <div class="eyebrow">{{ t('map.echoOpen') }}</div>
          <div class="font-display text-h6 q-mt-xs">{{ t(`codex.entries.${echoId}.title`) }}</div>
          <div class="story-text q-mt-sm">{{ t(`codex.entries.${echoId}.text`) }}</div>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat no-caps color="primary" :label="t('ui.continue')" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { useGameStore } from '@/stores/game'
import { useMetaStore } from '@/stores/meta'
import { RequiemMap } from '@/three/RequiemMap.js'
import { ECHOES } from '@/game/codex.js'
import { sfx } from '@/composables/audio'

const { t } = useI18n()
const $q = useQuasar()
const router = useRouter()
const game = useGameStore()
const meta = useMetaStore()
const host = ref(null)
const mode = ref('index')
const playing = ref(false)
const progress = ref(0)
const insight = ref(false)
const echoOpen = ref(false)
const echoId = ref(null)
let map = null

const found = computed(() => ECHOES.filter(id => meta.codex.includes(id)).length)

onMounted(() => {
  if (!game.s) game.load()
  try {
    map = new RequiemMap(host.value, {
      quality: meta.quality,
      onEcho: id => {
        echoId.value = id
        echoOpen.value = true
        const isNew = !meta.codex.includes(id)
        game.discoverEcho(id)
        sfx(isNew ? 'codex' : 'click')
      },
      onInsight: () => {
        insight.value = true
        sfx('complete')
        if (game.s && !game.s.ending) game.mapInsight()
        $q.notify({ icon: 'auto_awesome', color: 'dark', textColor: 'secondary', message: t('map.insight') })
      },
      onProgress: p => {
        progress.value = p
        if (p >= 1) playing.value = false
      }
    })
  } catch (e) { console.warn(e) }
  if (game.s?.flags.mapInsight) insight.value = true
})
onBeforeUnmount(() => map?.dispose())

watch(mode, m => map?.setMode(m))

function toggle () {
  if (playing.value) { map?.stop(); playing.value = false; progress.value = 0; return }
  sfx('warp')
  map?.play()
  playing.value = true
}
</script>

<style scoped lang="scss">
.map-page { position: relative; height: calc(100vh - 50px); overflow: hidden; }
.scene { position: absolute; inset: -50px 0 0 0; }
.host { position: absolute; inset: 0; }
.host :deep(canvas) { display: block; width: 100%; height: 100%; cursor: grab; }
.hud { position: absolute; left: 16px; top: 8px; width: 330px; padding: 16px; z-index: 2; max-height: calc(100% - 24px); overflow-y: auto; }
.toggle { border: 1px solid var(--line); border-radius: 8px; overflow: hidden; }
.legend { font-size: 12.5px; color: var(--ink-dim); display: grid; gap: 4px; }
.dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 8px; vertical-align: middle;
  &.sun { background: #ffd76a; box-shadow: 0 0 8px #ffd76a; } &.morena { background: #8fb8ff; box-shadow: 0 0 8px #8fb8ff; }
  &.front { border: 1px solid #b08cff; box-shadow: 0 0 8px #b08cff; } }
.insight { padding: 10px; border-radius: 10px; border: 1px solid rgba(176, 140, 255, 0.5); color: #e5dcff; background: rgba(176, 140, 255, 0.08);
  box-shadow: 0 0 24px rgba(176, 140, 255, 0.2); }
.echoes { color: #fff; opacity: 0.8; }
.echo-card { max-width: 520px; }
.ins-enter-active { transition: all 0.6s; }
.ins-enter-from { opacity: 0; transform: translateY(8px); }
@media (max-width: 700px) { .hud { left: 8px; right: 8px; width: auto; top: auto; bottom: 8px; max-height: 50vh; } }
</style>
