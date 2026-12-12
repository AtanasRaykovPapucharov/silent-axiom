<template>
  <div class="arrival-track glass row items-center no-wrap">
    <div class="end column items-center">
      <GlyphMark type="closed" :size="14" :color="wave ? '#b08cff' : '#9bb8ff'" />
      <span>{{ wave ? t('hud.wave') : t('hud.morena') }}</span>
    </div>
    <div class="line col">
      <div class="trail" :style="{ width: pct + '%' }" />
      <div v-for="m in marks" :key="m" class="mark" :style="{ left: m + '%' }" />
      <div class="ship" :style="{ left: pct + '%' }">
        <q-icon name="navigation" size="14px" style="transform: rotate(90deg)" />
      </div>
    </div>
    <div class="end column items-center">
      <span class="earth-dot" :class="{ morena: wave }" />
      <span>{{ wave ? t('hud.morena') : t('hud.earth') }}</span>
    </div>
    <div class="eta q-ml-sm tabular" :class="{ hot: eta <= 30 }">{{ t('hud.years', { n: Math.max(0, eta) }) }}</div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import GlyphMark from './GlyphMark.vue'

const props = defineProps({ progress: { type: Number, default: 0 }, eta: { type: Number, default: 180 }, wave: { type: Boolean, default: false } })
const { t } = useI18n()
const pct = computed(() => Math.round(Math.min(1, Math.max(0, props.progress)) * 100))
const marks = [25, 50, 75]
</script>

<style scoped lang="scss">
.arrival-track { padding: 6px 12px; gap: 10px; font-size: 10px; color: var(--ink-dim); text-transform: uppercase; letter-spacing: 0.08em; }
.line { position: relative; height: 2px; background: rgba(255, 255, 255, 0.08); margin: 0 6px; min-width: 120px; }
.trail { position: absolute; left: 0; top: 0; bottom: 0; background: linear-gradient(90deg, transparent, var(--c-eta)); transition: width 1.2s ease; }
.mark { position: absolute; top: -3px; width: 1px; height: 8px; background: rgba(255, 255, 255, 0.15); }
.ship { position: absolute; top: -8px; margin-left: -7px; color: var(--c-eta); transition: left 1.2s ease;
  filter: drop-shadow(0 0 6px var(--c-eta)); animation: blink 2.2s ease-in-out infinite; }
.earth-dot { width: 10px; height: 10px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #8fd0ff, #1d5d86); box-shadow: 0 0 8px #4aa8ff; }
.earth-dot.morena { background: radial-gradient(circle at 35% 35%, #ffd0a8, #8a4a2a); box-shadow: 0 0 8px #ff9a5a; }
.eta { font-size: 13px; color: var(--c-eta); font-weight: 600; &.hot { animation: blink 1s infinite; } }
@keyframes blink { 50% { opacity: 0.55; } }
</style>
