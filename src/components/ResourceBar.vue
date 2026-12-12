<template>
  <div class="resource-bar glass row items-center no-wrap q-gutter-x-md">
    <div class="column">
      <div class="eyebrow nowrap">{{ t('acts.' + game.currentAct) }}</div>
      <div class="font-display year tabular">{{ s.year }}</div>
    </div>

    <div class="divider" />

    <div v-for="r in visible" :key="r.key" class="res" :style="{ '--c': `var(--c-${r.key})` }">
      <div class="res-label">{{ t('res.' + r.key) }}</div>
      <div class="res-value tabular">
        {{ r.value }}<span v-if="r.max" class="text-faint">/{{ r.max }}</span>
        <span v-if="r.delta" class="delta" :class="r.good ? 'up' : 'down'">{{ r.delta > 0 ? '+' : '' }}{{ r.delta }}</span>
      </div>
      <q-linear-progress v-if="r.max" :value="r.value / r.max" class="res-bar" track-color="transparent" />
      <q-tooltip>{{ t('resHelp.' + r.key) }}</q-tooltip>
    </div>

    <div class="divider" />

    <div class="res" style="--c: var(--c-eta)">
      <div class="res-label">{{ t('res.eta') }}</div>
      <div class="res-value tabular">{{ t('hud.years', { n: Math.max(0, s.eta) }) }}</div>
      <q-tooltip>{{ t('resHelp.eta') }}</q-tooltip>
    </div>

    <div v-if="s.hiddenPlan" class="res plan" style="--c: var(--c-suspicion)">
      <div class="res-label">{{ t('hud.secretPlan') }}</div>
      <div class="res-value row items-center no-wrap" @mouseenter="peek = true" @mouseleave="peek = false" @click="peek = !peek">
        <q-icon :name="peek ? 'visibility' : 'visibility_off'" size="16px" class="q-mr-xs" />
        <span>{{ peek ? t('plans.' + s.hiddenPlan) : t('hud.hidden') }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGameStore } from '@/stores/game'

const { t } = useI18n()
const game = useGameStore()
const s = computed(() => game.s)
const peek = ref(false)

const visible = computed(() => {
  const inc = game.income || {}
  const list = [
    { key: 'science', value: s.value.res.science, delta: inc.science, good: true },
    { key: 'industry', value: s.value.res.industry, delta: inc.industry, good: true },
    { key: 'unity', value: s.value.res.unity, max: 100, delta: inc.unity, good: inc.unity > 0 }
  ]
  if (s.value.flags.whisper) {
    list.push({ key: 'exposure', value: s.value.res.exposure, max: 100, delta: inc.exposure, good: inc.exposure < 0 })
    list.push({ key: 'dawn', value: s.value.res.dawn, max: 100, delta: inc.dawn, good: inc.dawn < 0 })
  }
  if (s.value.hiddenPlan) {
    list.push({ key: 'suspicion', value: s.value.res.suspicion, max: 100, delta: inc.suspicion, good: inc.suspicion < 0 })
  }
  return list
})
</script>

<style scoped lang="scss">
.resource-bar { padding: 10px 16px; overflow-x: auto; scrollbar-width: none; }
.nowrap { white-space: nowrap; }
.year { font-size: 26px; font-weight: 500; line-height: 1; }
.divider { width: 1px; align-self: stretch; background: var(--line); }
.res { min-width: 74px; cursor: default; }
.res-label { font-size: 11px; color: var(--ink-dim); text-transform: uppercase; letter-spacing: 0.08em; white-space: nowrap; }
.res-value { font-size: 18px; font-weight: 600; color: var(--c); white-space: nowrap; }
.res-bar { height: 2px; margin-top: 3px; color: var(--c); }
.delta { font-size: 11px; margin-left: 4px; font-weight: 500; &.up { color: #5be3a4; } &.down { color: #ff7a8e; } }
.plan .res-value { font-size: 14px; cursor: pointer; user-select: none; }
</style>
