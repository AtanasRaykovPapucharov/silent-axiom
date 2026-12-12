<template>
  <div class="game-panel glass column no-wrap">
    <q-tabs v-model="tab" dense no-caps active-color="primary" indicator-color="primary" class="text-dim" align="justify" @update:model-value="sfx('click')">
      <q-tab name="actions" icon="gavel" :label="t('tabs.actions')" />
      <q-tab name="research" icon="science" :label="t('tabs.research')">
        <q-badge v-if="researchReady" floating rounded color="primary" class="ping" />
      </q-tab>
      <q-tab name="projects" icon="architecture" :label="t('tabs.projects')">
        <q-badge v-if="buildReady" floating rounded color="warning" class="ping" />
      </q-tab>
      <q-tab name="chronicle" icon="history_edu" :label="t('tabs.chronicle')" />
    </q-tabs>
    <q-separator dark />

    <q-tab-panels v-model="tab" animated class="bg-transparent col panels">
      <!-- Decrees -->
      <q-tab-panel name="actions" class="q-pa-sm">
        <div class="action-grid">
          <q-btn
            v-for="(a, i) in game.actionList" :key="a.id"
            flat no-caps class="action-card"
            :class="{ off: noAp || !a.affordable }"
            @mouseenter="sfx('hover')"
            @click="doAction(a)"
          >
            <div class="column items-start full-width text-left">
              <div class="row items-center full-width no-wrap">
                <q-icon :name="a.icon" size="22px" color="primary" />
                <q-space />
                <span class="key">{{ i + 1 }}</span>
              </div>
              <div class="text-weight-medium q-mt-xs">{{ t(`actions.${a.id}.name`) }}</div>
              <EffectChips :effects="actionEffects(a)" class="q-mt-xs" />
            </div>
            <q-tooltip>{{ t(`actions.${a.id}.desc`) }}<template v-if="reason(a)"> — {{ reason(a) }}</template></q-tooltip>
          </q-btn>
        </div>
      </q-tab-panel>

      <!-- Science -->
      <q-tab-panel name="research" class="q-pa-sm">
        <div v-for="tc in game.techList" :key="tc.id" class="item" :class="{ done: tc.done, locked: !tc.done && !tc.available, ready: canResearch(tc) }">
          <div class="row items-center no-wrap">
            <div class="col">
              <div class="text-weight-medium">{{ t(`techs.${tc.id}.name`) }}</div>
              <div class="text-caption text-dim">{{ t(`techs.${tc.id}.desc`) }}</div>
              <div v-if="!tc.done && !tc.available" class="text-caption text-faint q-mt-xs">
                <q-icon name="lock" size="12px" /> {{ t('ui.requires', { list: tc.req.map(r => t(`techs.${r}.name`)).join(', ') }) }}
              </div>
            </div>
            <div class="q-ml-sm text-right">
              <q-icon v-if="tc.done" name="check_circle" color="positive" size="22px" />
              <q-btn v-else dense unelevated no-caps size="sm" color="primary" text-color="dark"
                     :disable="!canResearch(tc)" @click="doResearch(tc)">
                <q-icon name="science" size="14px" class="q-mr-xs" />{{ tc.cost }}
                <q-tooltip v-if="!canResearch(tc)">{{ techReason(tc) }}</q-tooltip>
              </q-btn>
            </div>
          </div>
        </div>
      </q-tab-panel>

      <!-- Projects -->
      <q-tab-panel name="projects" class="q-pa-sm">
        <div v-for="p in visibleProjects" :key="p.id" class="item" :class="{ done: p.done, locked: !p.available, ready: canBuild(p) }">
          <div class="row items-start no-wrap">
            <div class="col">
              <div class="row items-center q-gutter-xs">
                <span class="text-weight-medium">{{ t(`projects.${p.id}.name`) }}</span>
                <q-btn v-if="p.place" flat round dense size="xs" icon="travel_explore" color="primary" @click="$emit('focus', p.place)">
                  <q-tooltip>{{ t('ui.show') }}</q-tooltip>
                </q-btn>
                <q-icon v-if="p.secret === 'betrays'" name="visibility" color="negative" size="16px">
                  <q-tooltip>{{ t('ui.planBetrays') }}</q-tooltip>
                </q-icon>
                <q-icon v-else-if="p.secret === 'masks'" name="visibility_off" color="positive" size="16px">
                  <q-tooltip>{{ t('ui.planMasks') }}</q-tooltip>
                </q-icon>
              </div>
              <div class="text-caption text-dim">{{ t(`projects.${p.id}.desc`) }}</div>
              <div v-if="!p.available" class="text-caption text-faint q-mt-xs">
                <q-icon name="lock" size="12px" /> {{ t('ui.requires', { list: p.req.map(r => t(`techs.${r}.name`)).join(', ') }) }}
              </div>
              <div class="row items-center q-mt-sm">
                <div v-for="i in p.stages" :key="i" class="pip" :class="{ on: i <= p.progress }" />
                <span class="text-caption text-faint q-ml-sm">{{ t('ui.stage', { n: p.progress, max: p.stages }) }}</span>
              </div>
            </div>
            <div class="q-ml-sm">
              <q-icon v-if="p.done" name="check_circle" color="positive" size="22px" />
              <q-btn v-else dense unelevated no-caps size="sm" color="warning" text-color="dark"
                     :disable="!canBuild(p)" @click="doBuild(p)">
                <q-icon name="construction" size="14px" class="q-mr-xs" />{{ p.stageCost }}
                <q-tooltip v-if="!canBuild(p)">{{ projectReason(p) }}</q-tooltip>
              </q-btn>
            </div>
          </div>
        </div>
      </q-tab-panel>

      <!-- Chronicle -->
      <q-tab-panel name="chronicle" class="q-pa-sm">
        <transition-group name="log" tag="div">
          <div v-for="(e, i) in game.s.log" :key="e.id ?? 'old' + i" class="log-line row no-wrap">
            <span class="log-year tabular text-faint">{{ e.year }}</span>
            <span class="col">{{ logText(e) }}</span>
          </div>
        </transition-group>
      </q-tab-panel>
    </q-tab-panels>

    <!-- Advisor -->
    <transition name="advisor" mode="out-in">
      <div :key="advice.key" class="advisor row no-wrap items-start" :class="[advice.level, { lie: advice.lie }]">
        <q-icon :name="advice.level === 'warn' ? 'warning_amber' : 'tips_and_updates'" size="18px" class="q-mr-sm q-mt-xs" />
        <div class="col text-caption">{{ advice.text }}</div>
      </div>
    </transition>

    <q-separator dark />
    <div class="row items-center q-pa-sm no-wrap">
      <div class="row items-center q-gutter-xs">
        <div v-for="i in 3" :key="i" class="ap-dot" :class="{ on: i <= game.s.ap }" />
        <span class="text-caption text-dim q-ml-sm">{{ t('res.ap') }}</span>
      </div>
      <q-space />
      <q-btn unelevated no-caps color="primary" text-color="dark" icon-right="fast_forward"
             class="end-turn" :class="{ glow: game.s.ap === 0 }"
             :label="t('hud.endTurn')" :disable="!!game.s.queue.length || !!game.s.ending" @click="$emit('end-turn')">
        <q-tooltip>{{ t('hud.endTurnHint') }} · {{ t('hud.keyHint') }}</q-tooltip>
      </q-btn>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGameStore } from '@/stores/game'
import EffectChips from './EffectChips.vue'
import { sfx } from '@/composables/audio'
import { DANGER } from '@/game/ui.js'
import { hash01 } from '@/game/rng.js'

defineEmits(['end-turn', 'focus'])
const { t } = useI18n()
const game = useGameStore()
const tab = ref('actions')

const noAp = computed(() => game.s.ap < 1)
const canResearch = tc => !tc.done && !noAp.value && tc.available && tc.affordable
const canBuild = p => !p.done && !noAp.value && p.available && p.affordable
const researchReady = computed(() => game.techList.some(canResearch))
const buildReady = computed(() => visibleProjects.value.some(canBuild))
// Large projects appear only once the Council authorises them.
const visibleProjects = computed(() => game.projectList.filter(p => !p.flag || game.s.flags[p.flag]))

function actionEffects (a) {
  const e = { ...(a.gain || {}) }
  for (const [k, v] of Object.entries(a.cost || {})) e[k] = (e[k] || 0) - v
  if (a.whisperGain && game.s.flags.whisper) for (const [k, v] of Object.entries(a.whisperGain)) e[k] = (e[k] || 0) + v
  return e
}

const reason = a => (noAp.value ? t('ui.needAp') : !a.affordable ? t('ui.needIndustry') : '')
const techReason = tc => (noAp.value ? t('ui.needAp') : !tc.available ? t('ui.needReq') : t('ui.needScience'))
const projectReason = p => (noAp.value ? t('ui.needAp') : !p.available ? t('ui.needReq') : t('ui.needIndustry'))

function deny () { sfx('wrong') }
function doAction (a) {
  if (noAp.value || !a.affordable) return deny()
  game.act(a.id)
}
function doResearch (tc) { if (!game.research(tc.id)) deny() }
function doBuild (p) { if (!game.build(p.id)) deny() }

function logText (e) {
  const refs = Object.fromEntries(Object.entries(e.refs || {}).map(([k, v]) => [k, t(v)]))
  return t(e.key, { ...(e.params || {}), ...refs })
}

// ───── Advisor: one short, context-aware hint ─────
const advice = computed(() => {
  const s = game.s
  const r = s.res
  const say = (key, level = 'info', params = {}) => ({ key, level, text: t('advisor.' + key, params) })
  if (s.campaign === 'choir') {
    if (s.turn === 1 && s.ap === 3) return say('cWelcome')
    if (r.unity < 25) return say('cLowHarmony', 'warn')
    if (r.exposure >= 70) return say('cBright', 'warn')
    if (r.dawn >= 80) return say('cSeparate', 'warn')
    if (s.eta <= 30) return say('cWave', 'warn', { n: s.eta })
    if (noAp.value) return say('endTurn')
    if (s.flags.goal && r.dawn < 35) return say('cNeedSeparate')
  }
  // The Whisper sometimes speaks through the advisor. Attentive players notice the glitch.
  if (s.campaign !== 'choir' && s.flags.whisper && r.exposure >= 55 && hash01(s.turn, s.startEta || 1) < 0.35) {
    const k = 1 + Math.floor(hash01(s.turn, 7) * 4)
    return { ...say('lie' + k), lie: true }
  }
  if (s.turn === 1 && s.ap === 3) return say('welcome')
  if (DANGER.unity(r.unity)) return say('lowUnity', 'warn')
  if (s.flags.whisper && DANGER.dawn(r.dawn)) return say('highDawn', 'warn')
  if (s.flags.whisper && r.exposure >= 65) return say('highExposure', 'warn')
  if (s.hiddenPlan && r.suspicion >= 70) return say('highSuspicion', 'warn')
  if (noAp.value) return say('endTurn')
  if (s.eta <= 30) return say('arrivalSoon', 'warn', { n: s.eta })
  if (s.flags.beaconReady) return say('beaconWaiting')
  const tc = game.techList.find(canResearch)
  if (tc) return say('research', 'info', { name: t(`techs.${tc.id}.name`) })
  const p = visibleProjects.value.find(canBuild)
  if (p) return say('build', 'info', { name: t(`projects.${p.id}.name`) })
  return say(s.turn % 2 ? 'saveUp' : 'quiet')
})

// ───── keyboard: 1–5 decrees ─────
function onKey (e) {
  if (e.defaultPrevented || game.s.queue.length || game.lastResult || e.target.closest?.('input, textarea')) return
  const i = Number(e.key) - 1
  const a = game.actionList[i]
  if (a) { e.preventDefault(); doAction(a) }
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped lang="scss">
.game-panel { height: 100%; overflow: hidden; }
.panels { min-height: 0; overflow-y: auto; }
.action-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.action-card {
  border: 1px solid var(--line); border-radius: 10px; padding: 10px; align-items: flex-start;
  transition: border-color 0.2s, box-shadow 0.2s, transform 0.12s, opacity 0.2s;
  :deep(.q-btn__content) { align-items: flex-start; }
  &:hover:not(.off) { border-color: rgba(127, 209, 255, 0.45); box-shadow: 0 0 18px rgba(127, 209, 255, 0.12); }
  &:active:not(.off) { transform: scale(0.97); }
  &.off { opacity: 0.4; }
}
.key {
  font-size: 10px; color: var(--ink-faint); border: 1px solid var(--line); border-radius: 4px; padding: 0 5px;
}
.item {
  padding: 10px 10px; border-bottom: 1px solid var(--line); border-left: 2px solid transparent; transition: background 0.2s, border-color 0.2s;
  &.done { opacity: 0.6; }
  &.locked { opacity: 0.5; }
  &.ready { border-left-color: rgba(127, 209, 255, 0.6); background: linear-gradient(90deg, rgba(127, 209, 255, 0.06), transparent 60%); }
}
.pip { width: 18px; height: 5px; border-radius: 2px; margin-right: 3px; background: rgba(255, 255, 255, 0.1); transition: background 0.4s, box-shadow 0.4s;
  &.on { background: var(--c-industry); box-shadow: 0 0 6px rgba(255, 198, 92, 0.6); } }
.ap-dot { width: 10px; height: 10px; border-radius: 50%; border: 1px solid var(--c-science); transition: all 0.3s;
  &.on { background: var(--c-science); box-shadow: 0 0 8px var(--c-science); } }
.log-line { padding: 5px 4px; font-size: 13px; border-bottom: 1px dashed rgba(255, 255, 255, 0.05); }
.log-year { width: 44px; flex: none; }
.log-enter-active { transition: all 0.4s; }
.log-enter-from { opacity: 0; transform: translateX(-8px); }

.advisor {
  margin: 0 8px 8px; padding: 8px 10px; border-radius: 10px; color: #cfe9ff;
  background: rgba(127, 209, 255, 0.07); border: 1px solid rgba(127, 209, 255, 0.18);
  &.warn { color: #ffd2da; background: rgba(255, 92, 122, 0.08); border-color: rgba(255, 92, 122, 0.3); }
  &.lie { color: #c9ffe0; border-color: rgba(99, 255, 158, 0.3); background: rgba(99, 255, 158, 0.05); animation: lieGlitch 3.2s steps(1) infinite; }
}
@keyframes lieGlitch {
  0%, 86%, 100% { transform: none; clip-path: none; filter: none; }
  87% { transform: translateX(-3px); clip-path: inset(10% 0 55% 0); filter: hue-rotate(60deg); }
  89% { transform: translateX(3px); clip-path: inset(50% 0 10% 0); }
  91% { transform: translateX(-1px); filter: blur(0.6px); }
}
.advisor-enter-active, .advisor-leave-active { transition: all 0.25s; }
.advisor-enter-from { opacity: 0; transform: translateY(4px); }
.advisor-leave-to { opacity: 0; }

.end-turn.glow { animation: glow 1.6s ease-in-out infinite; }
@keyframes glow { 50% { box-shadow: 0 0 0 4px rgba(127, 209, 255, 0.15), 0 0 26px rgba(127, 209, 255, 0.55); } }
.ping { animation: ping 1.8s ease-out infinite; }
@keyframes ping { 0% { box-shadow: 0 0 0 0 rgba(127, 209, 255, 0.7); } 100% { box-shadow: 0 0 0 8px rgba(127, 209, 255, 0); } }
</style>
