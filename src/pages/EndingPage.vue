<template>
  <q-page class="ending-page row justify-center q-pa-md">
    <div v-if="s && s.ending" class="ending-wrap q-mt-xl">
      <div class="text-center">
        <GlyphMark :type="openEnding ? 'open' : 'closed'" :size="56" :color="openEnding ? '#7fd1ff' : '#ff7a59'" />
        <div class="eyebrow q-mt-md">{{ t('ending.header') }} · {{ t('ending.year', { year: s.year }) }}</div>
        <h2 class="font-display title q-my-sm">{{ t(`endings.${s.ending}.title`) }}</h2>
      </div>

      <div class="glass q-pa-lg q-mt-md">
        <div class="story-text">{{ t(`endings.${s.ending}.text`) }}</div>
        <div class="coda-sep q-my-lg"><GlyphMark type="open" :size="20" color="#56627a" /></div>
        <div class="story-text coda">{{ t(`endings.${s.ending}.coda`) }}</div>
      </div>

      <div class="glass q-pa-md q-mt-md">
        <div class="eyebrow q-mb-sm">{{ t('ending.stats') }}</div>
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

        <q-expansion-item v-if="s.ending !== 'twoChoirs'" dense dense-toggle class="q-mt-md" icon="key"
                          :label="t('ending.missingTitle')" header-class="text-dim">
          <ul class="text-dim q-my-sm">
            <li v-for="m in missing" :key="m">{{ t('ending.missing.' + m) }}</li>
          </ul>
        </q-expansion-item>
      </div>

      <div class="row justify-center q-gutter-sm q-my-lg">
        <q-btn unelevated color="primary" text-color="dark" no-caps icon="replay" :label="t('ending.newRun')" @click="again" />
        <q-btn outline color="primary" no-caps icon="auto_stories" :label="t('nav.codex')" :to="{ name: 'codex' }" />
        <q-btn flat no-caps :label="t('ui.toMenu')" :to="{ name: 'menu' }" />
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import GlyphMark from '@/components/GlyphMark.vue'
import { useGameStore } from '@/stores/game'
import { puzzlesSolved, trueEndingMissing } from '@/game/rules.js'

const { t } = useI18n()
const router = useRouter()
const game = useGameStore()

onMounted(() => {
  if (!game.s) game.load()
  if (!game.s?.ending) router.replace({ name: 'menu' })
})

const s = computed(() => game.s)
const openEnding = computed(() => ['twoChoirs', 'deterrence', 'exodus'].includes(s.value?.ending))
const solved = computed(() => (s.value ? puzzlesSolved(s.value) : 0))
const missing = computed(() => (s.value ? trueEndingMissing(s.value) : []))

function again () {
  game.newGame()
  router.push({ name: 'game' })
}
</script>

<style scoped lang="scss">
.ending-page { min-height: 100vh; background: radial-gradient(ellipse at top, #0b1424, #02040a 70%); }
.ending-wrap { width: 720px; max-width: 100%; }
.title { font-size: clamp(30px, 5vw, 48px); font-weight: 300; letter-spacing: 0.06em; }
.coda { font-style: italic; color: #b9c5d8; }
.coda-sep { display: flex; justify-content: center; }
</style>
