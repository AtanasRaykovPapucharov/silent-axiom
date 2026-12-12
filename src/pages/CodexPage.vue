<template>
  <q-page class="codex-page q-pa-md">
    <div class="codex-wrap q-mx-auto q-mt-xl">
      <div class="eyebrow">{{ t('codex.subtitle') }}</div>
      <h2 class="font-display title q-my-sm">{{ t('codex.title') }}</h2>
      <div class="text-dim q-mb-lg">{{ meta.codex.length }} / {{ CODEX.length }}</div>

      <template v-for="book in [1, 2, 3]" :key="book">
      <h3 class="font-display text-h6 q-mt-lg q-mb-sm book-title">{{ t('codex.book' + book) }}</h3>
      <div class="codex-grid">
        <q-card v-for="c in CODEX.filter(x => x.book === book)" :key="c.id" class="glass entry" :class="{ locked: !unlocked(c.id) }" flat>
          <q-card-section>
            <div class="row items-center no-wrap q-mb-xs">
              <GlyphMark :type="unlocked(c.id) ? 'open' : 'closed'" :size="18" :color="unlocked(c.id) ? '#7fd1ff' : '#56627a'" />
              <div class="font-display text-subtitle1 q-ml-sm">
                {{ unlocked(c.id) ? t(`codex.entries.${c.id}.title`) : t('codex.locked') }}
              </div>
            </div>
            <div class="text-body2" :class="unlocked(c.id) ? 'text-dim' : 'text-faint'">
              {{ unlocked(c.id) ? t(`codex.entries.${c.id}.text`) : t('codex.lockedHint') }}
            </div>
          </q-card-section>
        </q-card>
      </div>
      </template>

      <h3 class="font-display text-h6 q-mt-xl q-mb-sm">{{ t('codex.endingsTitle') }} · {{ meta.endings.length }}/{{ ENDINGS.length }}</h3>
      <div class="row q-gutter-sm q-mb-xl">
        <q-chip v-for="e in ENDINGS" :key="e" :outline="!meta.endings.includes(e)"
                :color="meta.endings.includes(e) ? 'primary' : 'grey-8'"
                :text-color="meta.endings.includes(e) ? 'dark' : 'grey-5'">
          {{ meta.endings.includes(e) ? t(`endings.${e}.title`) : '? ? ?' }}
          <span v-if="meta.best[e]" class="q-ml-xs text-caption">· {{ meta.best[e] }}</span>
          <q-tooltip>{{ meta.endings.includes(e) ? t(`endings.${e}.title`) : t('ending.tryHint') + ': ' + t(`endings.${e}.hint`) }}</q-tooltip>
        </q-chip>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import GlyphMark from '@/components/GlyphMark.vue'
import { useMetaStore } from '@/stores/meta'
import { CODEX, ENDINGS } from '@/game/codex.js'

const { t } = useI18n()
const meta = useMetaStore()
const unlocked = id => meta.codex.includes(id)
</script>

<style scoped lang="scss">
.codex-page { min-height: 100vh; background: radial-gradient(ellipse at top, #0b1424, #02040a 70%); }
.codex-wrap { max-width: 1040px; }
.title { font-size: clamp(28px, 4vw, 42px); font-weight: 300; letter-spacing: 0.06em; }
.codex-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 12px; }
.entry.locked { opacity: 0.55; }
.book-title { letter-spacing: 0.08em; color: var(--ink-dim); }
.entry { transition: transform 0.2s, box-shadow 0.25s, border-color 0.25s; animation: cardIn 0.5s ease-out backwards; }
.entry:not(.locked):hover { transform: translateY(-2px); border-color: rgba(127, 209, 255, 0.4); box-shadow: 0 0 30px rgba(127, 209, 255, 0.12); }
@for $i from 1 through 20 { .entry:nth-child(#{$i}) { animation-delay: #{$i * 35}ms; } }
@keyframes cardIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
</style>
