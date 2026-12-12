<template>
  <div class="resource-bar glass row items-center no-wrap q-gutter-x-md">
    <div class="column">
      <div class="eyebrow nowrap">{{ t('acts.' + game.currentAct) }}</div>
      <div class="font-display year"><AnimatedNumber :value="s.year" :duration="900" /></div>
    </div>

    <div class="divider" />

    <div
      v-for="r in visible" :key="r.key"
      class="res" :class="{ danger: r.danger, bump: bumps[r.key] }"
      :style="{ '--c': `var(--c-${r.key})` }"
    >
      <div class="res-label row items-center no-wrap">
        <q-icon :name="RES_META[r.key].icon" size="13px" class="q-mr-xs" />{{ label(r.key) }}
      </div>
      <div class="res-value">
        <AnimatedNumber :value="r.value" /><span v-if="r.max" class="text-faint">/{{ r.max }}</span>
        <span v-if="r.delta" class="delta" :class="isGood(r.key, r.delta) ? 'up' : 'down'">{{ r.delta > 0 ? '+' : '' }}{{ r.delta }}</span>
      </div>
      <q-linear-progress v-if="r.max" :value="r.value / r.max" class="res-bar" track-color="transparent" instant-feedback />
      <transition-group name="pop" tag="div" class="pops">
        <span v-for="p in pops[r.key] || []" :key="p.id" class="pop" :class="isGood(r.key, p.v) ? 'up' : 'down'">
          {{ p.v > 0 ? '+' : '' }}{{ p.v }}
        </span>
      </transition-group>
      <q-tooltip>{{ help(r.key) }}<template v-if="r.delta"> ({{ r.delta > 0 ? '+' : '' }}{{ r.delta }} {{ t('hud.perTurn') }})</template></q-tooltip>
    </div>

    <template v-if="s.hiddenPlan">
      <div class="divider" />
      <div class="res plan" style="--c: var(--c-suspicion)">
        <div class="res-label">{{ t('hud.secretPlan') }}</div>
        <div class="res-value row items-center no-wrap" @mouseenter="peek = true" @mouseleave="peek = false" @click="peek = !peek">
          <q-icon :name="peek ? 'visibility' : 'visibility_off'" size="16px" class="q-mr-xs" />
          <span>{{ peek ? t('plans.' + s.hiddenPlan) : t('hud.hidden') }}</span>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGameStore } from '@/stores/game'
import AnimatedNumber from './AnimatedNumber.vue'
import { RES_META, isGood, DANGER } from '@/game/ui.js'
import { useRes } from '@/composables/useRes'

const { t } = useI18n()
const { label, help } = useRes()
const game = useGameStore()
const s = computed(() => game.s)
const peek = ref(false)
const pops = reactive({})
const bumps = reactive({})
let popId = 0

const visible = computed(() => {
  const inc = game.income || {}
  const keys = ['science', 'industry', 'unity']
  if (s.value.campaign === 'choir') keys.push('exposure', 'dawn')
  else if (s.value.flags.whisper) keys.push('exposure', 'dawn')
  if (s.value.hiddenPlan) keys.push('suspicion')
  return keys.map(k => ({
    key: k,
    value: s.value.res[k],
    max: ['science', 'industry'].includes(k) ? null : 100,
    delta: inc[k],
    danger: DANGER[k] ? DANGER[k](s.value.res[k]) : false
  }))
})

// Floating "+10" whenever a resource changes.
watch(() => ({ ...s.value?.res }), (now, before) => {
  if (!before || !now) return
  for (const k of Object.keys(now)) {
    const d = now[k] - before[k]
    if (!d) continue
    const id = ++popId
    pops[k] = [...(pops[k] || []), { id, v: d }]
    bumps[k] = true
    setTimeout(() => { pops[k] = (pops[k] || []).filter(p => p.id !== id) }, 1400)
    setTimeout(() => { bumps[k] = false }, 450)
  }
})
</script>

<style scoped lang="scss">
.resource-bar { padding: 10px 16px; overflow-x: auto; overflow-y: visible; }
.nowrap { white-space: nowrap; }
.year { font-size: 26px; font-weight: 500; line-height: 1; }
.divider { width: 1px; align-self: stretch; background: var(--line); }
.res { position: relative; min-width: 78px; cursor: default; transition: transform 0.2s; }
.res-label { font-size: 11px; color: var(--ink-dim); text-transform: uppercase; letter-spacing: 0.08em; white-space: nowrap; }
.res-value { font-size: 18px; font-weight: 600; color: var(--c); white-space: nowrap; transition: text-shadow 0.3s; }
.res-bar { height: 2px; margin-top: 3px; color: var(--c); }
.delta { font-size: 11px; margin-left: 4px; font-weight: 500; &.up { color: #5be3a4; } &.down { color: #ff7a8e; } }
.plan .res-value { font-size: 14px; cursor: pointer; user-select: none; }
.bump .res-value { text-shadow: 0 0 14px var(--c); }
.bump { transform: translateY(-1px) scale(1.04); }
.danger {
  .res-value { color: #ff5c7a; animation: danger 1.1s ease-in-out infinite; }
  .res-bar { color: #ff5c7a; }
}
@keyframes danger { 50% { opacity: 0.45; text-shadow: 0 0 12px #ff5c7a; } }

.pops { position: absolute; left: 0; top: 18px; pointer-events: none; }
.pop {
  position: absolute; left: 0; font-weight: 700; font-size: 15px; white-space: nowrap;
  animation: floatUp 1.4s ease-out forwards;
  &.up { color: #5be3a4; text-shadow: 0 0 8px rgba(91, 227, 164, 0.6); }
  &.down { color: #ff7a8e; text-shadow: 0 0 8px rgba(255, 92, 122, 0.6); }
}
@keyframes floatUp { 0% { opacity: 0; transform: translateY(6px); } 15% { opacity: 1; } 100% { opacity: 0; transform: translateY(-22px); } }
</style>
