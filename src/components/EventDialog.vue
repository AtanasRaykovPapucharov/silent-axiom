<template>
  <q-dialog :model-value="open" persistent transition-show="jump-up" transition-hide="fade">
    <q-card class="glass event-card scroll-thin" :class="tone">
      <div class="scanline" />

      <!-- Phase 1: the event itself -->
      <template v-if="!result && event">
        <q-card-section class="q-pb-sm">
          <div class="row items-center q-gutter-sm">
            <div class="eyebrow">{{ eyebrow }}</div>
            <q-badge v-if="event.puzzle" color="secondary" text-color="dark" :label="t('ui.puzzle')" />
            <q-badge v-if="event.random" outline color="warning" :label="t('ui.random')" />
          </div>
          <div class="font-display text-h5 q-mt-xs title-in">{{ t(`events.${event.id}.title`) }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none" @click="finishTyping">
          <div class="story-text typed">{{ shownText }}<span v-if="typing" class="caret">▍</span></div>
          <div v-if="typing" class="text-caption text-faint q-mt-sm">{{ t('ui.skip') }}</div>
        </q-card-section>

        <q-card-section class="q-pt-sm">
          <div :class="event.puzzle ? 'puzzle-grid' : 'column q-gutter-sm'">
            <q-btn
              v-for="(c, i) in event.choices" :key="c.id"
              outline no-caps color="primary" class="choice-btn"
              :class="{ shown: !typing }"
              :style="{ transitionDelay: (i * 90) + 'ms' }"
              :disable="typing || !available(c.id)"
              @mouseenter="hover"
              @click="choose(c.id)"
            >
              <span class="key">{{ i + 1 }}</span>
              <span class="text-left col">{{ t(`events.${event.id}.c.${c.id}`) }}</span>
              <EffectChips v-if="!event.puzzle && preview(c)" :effects="preview(c)" class="q-ml-sm no-wrap" />
            </q-btn>
          </div>
        </q-card-section>
      </template>

      <!-- Phase 2: consequence -->
      <template v-else-if="result">
        <q-card-section>
          <div class="row items-center q-gutter-sm">
            <div class="eyebrow">{{ t(`events.${result.eventId}.title`) }}</div>
            <q-badge v-if="result.puzzle" :color="result.correct ? 'positive' : 'negative'" text-color="dark"
                     :label="result.correct ? t('ui.correct') : t('ui.wrong')" class="verdict" />
          </div>
          <div class="story-text q-mt-md result-in">{{ t(result.textKey) }}</div>
          <div v-if="hasDiff" class="q-mt-md result-in delay">
            <div class="eyebrow q-mb-xs">{{ t('ui.consequences') }}</div>
            <EffectChips :effects="result.diff" labels />
          </div>
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn unelevated color="primary" text-color="dark" no-caps icon-right="east" :label="t('ui.continue')" @click="$emit('dismiss')" />
        </q-card-actions>
      </template>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGameStore } from '@/stores/game'
import EffectChips from './EffectChips.vue'
import { sfx } from '@/composables/audio'

const props = defineProps({ result: { type: Object, default: null } })
const emit = defineEmits(['choose', 'dismiss'])
const { t, locale } = useI18n()
const game = useGameStore()

const event = computed(() => game.currentEvent)
const open = computed(() => !!event.value || !!props.result)
const eyebrow = computed(() => (event.value?.act ? t('acts.' + event.value.act) : t('hud.year') + ' ' + game.s.year))
const availableIds = computed(() => game.currentChoices.map(c => c.id))
const available = id => availableIds.value.includes(id)
const hasDiff = computed(() => props.result?.diff && Object.keys(props.result.diff).some(k => k !== 'eta' || props.result.diff.eta))
const tone = computed(() => {
  if (props.result?.puzzle) return props.result.correct ? 'tone-good' : 'tone-bad'
  const id = event.value?.id
  if (!id) return ''
  if (event.value.puzzle) return 'tone-puzzle'
  if (['sabotage', 'unrest', 'leak', 'planExposed', 'accelerate', 'quake'].includes(id)) return 'tone-bad'
  return ''
})

// Visible consequences of ordinary choices (puzzles stay a surprise).
const preview = c => {
  const e = { ...(c.effects || {}) }
  return Object.keys(e).length ? e : null
}

// ───── typewriter ─────
const fullText = computed(() => (event.value ? t(`events.${event.value.id}.text`) : ''))
const n = ref(0)
const typing = computed(() => n.value < fullText.value.length)
const shownText = computed(() => fullText.value.slice(0, n.value))
let raf = 0
let last = 0

function run (now) {
  if (!last) last = now
  const chars = Math.max(1, Math.floor((now - last) / 7))
  if (chars >= 1 && n.value < fullText.value.length) {
    const before = n.value
    n.value = Math.min(fullText.value.length, n.value + chars)
    last = now
    if (Math.floor(n.value / 9) !== Math.floor(before / 9)) sfx('type')
  }
  if (n.value < fullText.value.length) raf = requestAnimationFrame(run)
}
function startTyping () {
  cancelAnimationFrame(raf)
  n.value = 0
  last = 0
  raf = requestAnimationFrame(run)
}
function finishTyping () {
  cancelAnimationFrame(raf)
  n.value = fullText.value.length
}
watch(() => event.value?.id, id => { if (id) startTyping() }, { immediate: true })
watch(locale, () => { if (event.value) finishTyping() })

function hover () { if (!typing.value) sfx('hover') }
function choose (id) {
  sfx('choice')
  emit('choose', id)
}

// ───── keyboard: 1–4 choose, space/enter skip or continue ─────
function onKey (e) {
  if (!open.value) return
  // the dialog owns the keyboard while it is open
  e.stopImmediatePropagation()
  if (props.result) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); emit('dismiss') }
    return
  }
  if (typing.value && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); finishTyping(); return }
  const i = Number(e.key) - 1
  const c = event.value?.choices[i]
  if (!typing.value && c && available(c.id)) { e.preventDefault(); choose(c.id) }
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); cancelAnimationFrame(raf) })
</script>

<style scoped lang="scss">
.event-card { width: 680px; max-width: 94vw; max-height: 88vh; overflow-y: auto; position: relative;
  box-shadow: 0 0 0 1px rgba(127, 209, 255, 0.08), 0 30px 80px rgba(0, 0, 0, 0.6), 0 0 60px rgba(127, 209, 255, 0.08); }
.tone-puzzle { border-color: rgba(155, 140, 255, 0.45); box-shadow: 0 0 60px rgba(155, 140, 255, 0.18); }
.tone-bad { border-color: rgba(255, 92, 122, 0.4); box-shadow: 0 0 60px rgba(255, 92, 122, 0.15); }
.tone-good { border-color: rgba(91, 227, 164, 0.45); box-shadow: 0 0 60px rgba(91, 227, 164, 0.18); }

.scanline {
  position: absolute; left: 0; right: 0; top: 0; height: 2px; pointer-events: none;
  background: linear-gradient(90deg, transparent, rgba(127, 209, 255, 0.9), transparent);
  animation: scan 1.6s ease-out both;
}
@keyframes scan { from { transform: translateY(0); opacity: 1; } to { transform: translateY(260px); opacity: 0; } }

.title-in { animation: titleIn 0.7s cubic-bezier(.2, .8, .2, 1) both; }
@keyframes titleIn { from { opacity: 0; letter-spacing: 0.25em; filter: blur(4px); } to { opacity: 1; filter: none; } }
.typed { cursor: pointer; min-height: 3em; }
.caret { color: var(--c-science); animation: caret 0.8s steps(1) infinite; margin-left: 1px; }
@keyframes caret { 50% { opacity: 0; } }

.puzzle-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.choice-btn { opacity: 0; transform: translateY(8px); transition: opacity 0.4s, transform 0.4s, background 0.2s, box-shadow 0.2s; }
.choice-btn.shown { opacity: 1; transform: none; }
.choice-btn:not(.q-btn--disable):hover { box-shadow: 0 0 22px rgba(127, 209, 255, 0.25); background: rgba(127, 209, 255, 0.06); }
.key {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  width: 20px; height: 20px; margin-right: 10px; border-radius: 5px; font-size: 11px;
  border: 1px solid rgba(127, 209, 255, 0.4); color: var(--ink-dim);
}
.result-in { animation: resultIn 0.6s ease-out both; &.delay { animation-delay: 0.25s; } }
@keyframes resultIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
.verdict { animation: verdict 0.5s cubic-bezier(.3, 1.6, .5, 1) both; }
@keyframes verdict { from { transform: scale(0.3); opacity: 0; } to { transform: none; opacity: 1; } }
</style>
