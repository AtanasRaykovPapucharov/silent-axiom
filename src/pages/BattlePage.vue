<template>
  <q-page class="battle-page">
    <div class="scene"><div ref="host" class="host" /></div>

    <div v-if="game.s?.battle" class="hud">
      <div class="glass panel">
        <div class="eyebrow">{{ t('battle.round', { n: Math.min(b.round + 1, ROUNDS), max: ROUNDS }) }}</div>
        <div class="font-display text-h5 q-mb-xs">{{ t('battle.title') }}</div>
        <div v-if="!b.round && !busy" class="text-dim q-mb-sm intro">{{ t('battle.intro') }}</div>
        <div class="rule text-caption q-mb-sm">{{ t('battle.rule') }}</div>
        <div class="reads text-caption q-mb-md">
          <q-icon name="visibility" size="14px" /> {{ t('battle.reads', { n: Math.round(game.enemyReads * 100) }) }}
        </div>

        <div class="row items-center q-gutter-sm q-mb-md">
          <div class="score tabular">{{ t('battle.score', { w: b.wins, l: b.losses }) }}</div>
          <div class="pips row q-gutter-xs">
            <span v-for="(r, i) in b.rounds" :key="i" class="pip" :class="r.outcome" />
          </div>
        </div>

        <template v-if="!over">
          <div class="eyebrow q-mb-xs">{{ t('battle.choose') }}</div>
          <div class="forms">
            <q-btn v-for="(f, i) in game.formations" :key="f" outline no-caps color="primary" class="form-btn"
                   :class="{ ambush: f === 'ambush' }" :disable="busy" @click="play(f)" @mouseenter="sfx('hover')">
              <div class="column items-start text-left full-width">
                <div class="row items-center full-width no-wrap">
                  <q-icon :name="ICONS[f]" size="20px" class="q-mr-sm" />
                  <span class="text-weight-medium">{{ t('battle.f.' + f) }}</span>
                  <q-space /><span class="key">{{ i + 1 }}</span>
                </div>
                <div class="text-caption text-dim">{{ t('battle.fd.' + f) }}</div>
              </div>
            </q-btn>
          </div>
        </template>

        <transition name="rec">
          <div v-if="shownRound" :key="shownRound.round" class="round-result q-mt-md" :class="shownRound.outcome">
            <div v-if="shownRound.predicted" class="predicted text-weight-bold">⚠ {{ t('battle.predicted') }}</div>
            <div v-else class="text-dim">{{ t('battle.unpredicted') }}</div>
            <div class="q-mt-xs">{{ t('battle.enemyPlayed', { f: enemyName(shownRound.enemy) }) }}</div>
            <div class="outcome font-display">{{ t('battle.o.' + shownRound.outcome) }}</div>
          </div>
        </transition>

        <div v-if="over && !busy" class="q-mt-md">
          <div class="font-display text-h6" :class="won ? 'text-positive' : 'text-negative'">{{ won ? t('battle.victory') : t('battle.defeat') }}</div>
          <q-btn unelevated color="primary" text-color="dark" no-caps icon-right="east" class="q-mt-sm" :label="t('battle.toEnding')" @click="router.push({ name: 'ending' })" />
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useGameStore } from '@/stores/game'
import { useMetaStore } from '@/stores/meta'
import { BattleScene } from '@/three/BattleScene.js'
import { ROUNDS } from '@/game/battle.js'
import { sfx, setCrisis, setTension } from '@/composables/audio'

const { t } = useI18n()
const router = useRouter()
const game = useGameStore()
const meta = useMetaStore()
const host = ref(null)
const busy = ref(false)
const shownRound = ref(null)
let scene = null

const ICONS = { wedge: 'change_history', sphere: 'radio_button_checked', swarm: 'grain', ambush: 'visibility_off' }
const b = computed(() => game.s?.battle || { round: 0, wins: 0, losses: 0, rounds: [] })
const over = computed(() => b.value.round >= ROUNDS)
const won = computed(() => b.value.wins > b.value.losses)
const enemyName = f => (f === 'foresight' ? t('battle.foresight') : t('battle.f.' + f))

onMounted(() => {
  if (!game.s && !game.load()) return router.replace({ name: 'menu' })
  if (!game.s.battle) return router.replace({ name: game.s.ending ? 'ending' : 'game' })
  try { scene = new BattleScene(host.value, { quality: meta.quality }) } catch (e) { console.warn(e) }
  sfx('horn')
  setCrisis(true)
  setTension(0.9)
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => { scene?.dispose(); setCrisis(false); window.removeEventListener('keydown', onKey) })

async function play (f) {
  if (busy.value || over.value) return
  busy.value = true
  shownRound.value = null
  const rec = game.battleRound(f)
  if (!rec) { busy.value = false; return }
  scene?.setFormation('human', f === 'ambush' ? 'ambush' : f)
  scene?.setFormation('choir', rec.enemy === 'foresight' ? 'sphere' : rec.enemy)
  sfx('action')
  setTimeout(() => sfx('laser'), 1200)
  setTimeout(() => { sfx('explosion'); if (rec.predicted) sfx('glitch') }, 1900)
  await scene?.clash(rec.outcome)
  shownRound.value = rec
  sfx(rec.outcome === 'win' ? 'correct' : rec.outcome === 'loss' ? 'wrong' : 'choice')
  if (over.value) {
    scene?.finale(won.value)
    setTimeout(() => sfx(won.value ? 'endingGood' : 'endingBad'), 600)
  }
  busy.value = false
}

watch(() => game.s?.ending, e => { if (e) setCrisis(false) })

function onKey (e) {
  const f = game.formations[Number(e.key) - 1]
  if (f) { e.preventDefault(); play(f) }
  if (over.value && !busy.value && (e.key === 'Enter' || e.key === ' ')) router.push({ name: 'ending' })
}
</script>

<style scoped lang="scss">
.battle-page { position: relative; height: calc(100vh - 50px); overflow: hidden; }
.scene { position: absolute; inset: -50px 0 0 0; }
.host { position: absolute; inset: 0; }
.host :deep(canvas) { display: block; width: 100%; height: 100%; }
.hud { position: absolute; left: 16px; top: 8px; bottom: 16px; width: 380px; z-index: 2; display: flex; align-items: flex-start; }
.panel { padding: 16px; max-height: 100%; overflow-y: auto; width: 100%; }
.rule { color: #cfe9ff; border-left: 2px solid rgba(127, 209, 255, 0.5); padding-left: 8px; }
.reads { color: #ffb3c0; }
.score { font-size: 15px; font-weight: 600; }
.pip { width: 12px; height: 12px; border-radius: 3px; background: rgba(255, 255, 255, 0.15);
  &.win { background: #5be3a4; box-shadow: 0 0 8px #5be3a4; } &.loss { background: #ff5c7a; box-shadow: 0 0 8px #ff5c7a; } &.draw { background: #ffc65c; } }
.forms { display: grid; gap: 8px; }
.form-btn { border-radius: 10px; padding: 8px 10px; :deep(.q-btn__content) { width: 100%; } }
.form-btn.ambush { border-color: #9b8cff; color: #cdbfff !important; box-shadow: 0 0 18px rgba(155, 140, 255, 0.25); }
.key { font-size: 10px; color: var(--ink-faint); border: 1px solid var(--line); border-radius: 4px; padding: 0 5px; }
.round-result { padding: 12px; border-radius: 10px; border: 1px solid var(--line);
  &.win { border-color: rgba(91, 227, 164, 0.5); } &.loss { border-color: rgba(255, 92, 122, 0.5); } }
.predicted { color: #ff7a8e; animation: blink 0.6s steps(2) 3; }
.outcome { font-size: 26px; letter-spacing: 0.08em; margin-top: 4px; }
.win .outcome { color: #5be3a4; } .loss .outcome { color: #ff5c7a; } .draw .outcome { color: #ffc65c; }
@keyframes blink { 50% { opacity: 0.2; } }
.rec-enter-active { transition: all 0.5s cubic-bezier(.3, 1.4, .5, 1); }
.rec-enter-from { opacity: 0; transform: scale(0.9); }
@media (max-width: 700px) {
  .hud { left: 8px; right: 8px; width: auto; top: auto; bottom: 8px; max-height: 58vh; }
}
</style>
