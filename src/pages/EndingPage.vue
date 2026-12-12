<template>
  <q-page class="ending-page row justify-center q-pa-md" :class="openEnding ? 'good' : 'bad'">
    <div v-if="s && s.ending" class="ending-wrap q-mt-xl">
      <div class="text-center reveal" style="--d: 0s">
        <GlyphMark :type="openEnding ? 'open' : 'closed'" :size="64" :color="openEnding ? '#7fd1ff' : '#ff7a59'" class="glyph" />
        <div class="eyebrow q-mt-md">{{ t('ending.header') }} · {{ t('ending.year', { year: s.year }) }}</div>
        <h2 class="font-display title q-my-sm">{{ t(`endings.${s.ending}.title`) }}</h2>
      </div>

      <div class="glass q-pa-lg q-mt-md">
        <p v-for="(para, i) in paragraphs" :key="i" class="story-text reveal" :style="{ '--d': (0.6 + i * 1.1) + 's' }">{{ para }}</p>
        <div class="coda-sep q-my-lg reveal" :style="{ '--d': codaDelay + 's' }"><GlyphMark type="open" :size="20" color="#56627a" /></div>
        <div :class="{ thaw: s.ending === 'twoChoirs' }" :style="{ '--d': codaDelay + 's' }">
          <p v-for="(para, i) in codaParas" :key="'c' + i" class="story-text coda reveal" :style="{ '--d': (codaDelay + 0.6 + i * 1.2) + 's' }">{{ para }}</p>
        </div>
      </div>

      <!-- Score -->
      <div v-if="score" class="glass q-pa-md q-mt-md reveal" :style="{ '--d': (codaDelay + 1.5) + 's' }">
        <div class="row items-center no-wrap q-gutter-md">
          <div class="rank font-display" :class="'r-' + score.rank">{{ score.rank }}</div>
          <div class="col">
            <div class="eyebrow">{{ t('ending.score') }}</div>
            <div class="text-h4 tabular font-display"><AnimatedNumber :value="shownScore" :duration="1800" /></div>
            <div v-if="score.newBest" class="new-best text-weight-bold">★ {{ t('ending.newBest') }}</div>
            <div v-else-if="meta.best[s.ending]" class="text-caption text-dim">{{ t('ending.best', { n: meta.best[s.ending] }) }}</div>
            <div v-if="s.daily" class="text-caption text-warning">{{ t('ending.dailyBest', { n: meta.daily[s.daily] || score.total }) }}</div>
          </div>
          <div class="parts gt-xs">
            <div v-for="(v, k) in score.parts" :key="k" class="row justify-between text-caption">
              <span class="text-dim q-mr-md">{{ t('ending.parts.' + k) }}</span>
              <span class="tabular" :class="v < 0 ? 'text-negative' : ''">{{ v > 0 ? '+' : '' }}{{ v }}</span>
            </div>
          </div>
        </div>

        <q-separator dark class="q-my-md" />
        <div class="row q-col-gutter-md">
          <div v-for="k in ['science', 'industry', 'unity', 'exposure', 'dawn']" :key="k" class="col-6 col-sm-2">
            <div class="text-caption text-dim">{{ t('res.' + k) }}</div>
            <div class="text-h6 tabular" :style="{ color: `var(--c-${k})` }">{{ s.res[k] }}</div>
          </div>
          <div class="col-6 col-sm-2">
            <div class="text-caption text-dim">{{ t('ending.puzzles') }}</div>
            <div class="text-h6 tabular">{{ solved }}/3</div>
          </div>
        </div>

        <q-expansion-item v-if="s.campaign !== 'choir' && s.ending !== 'twoChoirs'" dense dense-toggle class="q-mt-md" icon="key"
                          :label="t('ending.missingTitle')" header-class="text-dim">
          <ul class="text-dim q-my-sm">
            <li v-for="m in missing" :key="m">{{ t('ending.missing.' + m) }}</li>
          </ul>
        </q-expansion-item>
      </div>

      <!-- What else is out there -->
      <div v-if="undiscovered.length" class="glass q-pa-md q-mt-md reveal" :style="{ '--d': (codaDelay + 2) + 's' }">
        <div class="eyebrow q-mb-sm">{{ t('ending.otherEndings') }} · {{ undiscovered.length }}</div>
        <div v-for="e in undiscovered" :key="e" class="hint row no-wrap items-center">
          <GlyphMark type="closed" :size="14" color="#56627a" class="q-mr-sm" />
          <span class="text-dim">{{ t(`endings.${e}.hint`) }}</span>
        </div>
      </div>

      <div class="row justify-center q-gutter-sm q-my-lg reveal" :style="{ '--d': (codaDelay + 2.2) + 's' }">
        <q-btn unelevated color="primary" text-color="dark" no-caps icon="replay" size="lg" class="again" :label="t('ending.newRun')" @click="again" />
        <q-btn outline color="primary" no-caps icon="auto_stories" :label="t('nav.codex')" :to="{ name: 'codex' }" />
        <q-btn flat no-caps :label="t('ui.toMenu')" :to="{ name: 'menu' }" />
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import GlyphMark from '@/components/GlyphMark.vue'
import AnimatedNumber from '@/components/AnimatedNumber.vue'
import { useGameStore } from '@/stores/game'
import { useMetaStore } from '@/stores/meta'
import { puzzlesSolved, trueEndingMissing } from '@/game/rules.js'
import { CAMPAIGNS } from '@/game/campaigns/index.js'
import { sfx } from '@/composables/audio'

const { t } = useI18n()
const router = useRouter()
const game = useGameStore()
const meta = useMetaStore()
const shownScore = ref(0)

const s = computed(() => game.s)
const openEnding = computed(() => ['twoChoirs', 'deterrence', 'exodus', 'choirBridge', 'choirMany'].includes(s.value?.ending))
const solved = computed(() => (s.value ? puzzlesSolved(s.value) : 0))
const missing = computed(() => (s.value ? trueEndingMissing(s.value) : []))
const score = computed(() => game.runResult)
const paragraphs = computed(() => (s.value?.ending ? t(`endings.${s.value.ending}.text`).split('\n\n') : []))
const codaParas = computed(() => (s.value?.ending ? t(`endings.${s.value.ending}.coda`).split('\n\n') : []))
const codaDelay = computed(() => 0.8 + paragraphs.value.length * 1.1)
const undiscovered = computed(() => CAMPAIGNS[s.value?.campaign || 'earth'].endings.filter(e => e !== s.value?.ending && !meta.endings.includes(e)))

onMounted(() => {
  if (!game.s) game.load()
  if (!game.s?.ending) return router.replace({ name: 'menu' })
  sfx(openEnding.value ? 'endingGood' : 'endingBad')
  if (game.s.ending === 'twoChoirs') setTimeout(() => sfx('frost'), codaDelay.value * 1000)
  setTimeout(() => {
    shownScore.value = score.value?.total || 0
    if (score.value?.newBest) setTimeout(() => sfx('correct'), 1800)
  }, (codaDelay.value + 1.6) * 1000)
})

function again () {
  sfx('event')
  game.newGame()
  router.push({ name: 'game' })
}
</script>

<style scoped lang="scss">
.ending-page { min-height: 100vh; background: radial-gradient(ellipse at top, #0b1424, #02040a 70%); }
.ending-page.bad { background: radial-gradient(ellipse at top, #1a0d12, #02040a 70%); }
.ending-wrap { width: 720px; max-width: 100%; }
.title { font-size: clamp(30px, 5vw, 52px); font-weight: 300; letter-spacing: 0.06em; }
.coda { font-style: italic; color: #b9c5d8; }
.coda-sep { display: flex; justify-content: center; }
.glyph { animation: breathe 4s ease-in-out infinite; }
@keyframes breathe { 50% { filter: drop-shadow(0 0 14px currentColor); transform: scale(1.06); } }

.reveal { animation: reveal 1.2s cubic-bezier(.2, .8, .2, 1) backwards; animation-delay: var(--d); }
@keyframes reveal { from { opacity: 0; transform: translateY(10px); filter: blur(5px); } to { opacity: 1; transform: none; filter: none; } }

.rank {
  width: 72px; height: 72px; border-radius: 16px; display: flex; align-items: center; justify-content: center;
  font-size: 40px; font-weight: 700; border: 1px solid currentColor;
  &.r-S { color: #ffd76a; box-shadow: 0 0 30px rgba(255, 215, 106, 0.4); }
  &.r-A { color: #7fd1ff; box-shadow: 0 0 24px rgba(127, 209, 255, 0.35); }
  &.r-B { color: #5be3a4; }
  &.r-C { color: #ffc65c; }
  &.r-D { color: #ff7a8e; }
}
.parts { min-width: 200px; }
.new-best { color: #ffd76a; animation: pulse 1.4s ease-in-out infinite; }
@keyframes pulse { 50% { opacity: 0.5; } }
.thaw { position: relative; }
.thaw::before {
  content: ''; position: absolute; inset: -12px; border-radius: 12px; pointer-events: none;
  background: radial-gradient(ellipse at center, rgba(200, 235, 255, 0.0), rgba(200, 235, 255, 0.35));
  box-shadow: inset 0 0 40px rgba(200, 235, 255, 0.5);
  animation: thaw 6s ease-out both; animation-delay: var(--d);
}
@keyframes thaw { from { opacity: 1; backdrop-filter: blur(6px); } to { opacity: 0; backdrop-filter: blur(0); } }
.hint { padding: 4px 0; font-size: 13.5px; font-style: italic; }
.again { animation: glow 2s ease-in-out infinite; }
@keyframes glow { 50% { box-shadow: 0 0 28px rgba(127, 209, 255, 0.5); } }
</style>
