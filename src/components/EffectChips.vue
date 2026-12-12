<template>
  <div class="effect-chips row q-gutter-xs">
    <span v-for="e in list" :key="e.key" class="chip" :class="e.good ? 'good' : 'bad'" :style="{ '--c': `var(--c-${e.key})` }">
      <q-icon :name="RES_META[e.key].icon" size="13px" />
      <span class="tabular">{{ e.v > 0 ? '+' : '' }}{{ e.v }}</span>
      <span v-if="labels" class="lbl">{{ label(e.key) }}</span>
    </span>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RES_META, isGood } from '@/game/ui.js'
import { useRes } from '@/composables/useRes'

const props = defineProps({
  effects: { type: Object, default: () => ({}) },
  labels: { type: Boolean, default: false }
})
useI18n()
const { label } = useRes()
const list = computed(() => Object.entries(props.effects || {})
  .filter(([k, v]) => v && RES_META[k])
  .map(([k, v]) => ({ key: k, v, good: isGood(k, v) })))
</script>

<style scoped lang="scss">
.chip {
  display: inline-flex; align-items: center; gap: 3px;
  font-size: 12px; font-weight: 600; padding: 2px 7px; border-radius: 999px;
  color: var(--c); background: color-mix(in srgb, var(--c) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--c) 30%, transparent);
  &.bad { box-shadow: inset 0 0 0 1px rgba(255, 92, 122, 0.25); }
}
.lbl { font-weight: 500; opacity: 0.85; }
</style>
