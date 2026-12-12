<template>
  <transition name="flash">
    <div v-if="visible" class="turn-flash" @click="visible = false">
      <div class="sweep" />
      <div class="inner column items-center">
        <div class="eyebrow">{{ t('hud.turnFlash') }}</div>
        <div class="font-display year">{{ summary.year }}</div>
        <EffectChips :effects="summary.diff" labels class="q-mt-sm justify-center" />
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import EffectChips from './EffectChips.vue'

const props = defineProps({ summary: { type: Object, default: null } })
const { t } = useI18n()
const visible = ref(false)
let timer = 0

watch(() => props.summary?.id, id => {
  if (!id) return
  visible.value = true
  clearTimeout(timer)
  timer = setTimeout(() => { visible.value = false }, 1700)
})
</script>

<style scoped lang="scss">
.turn-flash {
  position: absolute; inset: 0; z-index: 5; display: flex; align-items: center; justify-content: center;
  background: radial-gradient(ellipse at center, rgba(5, 10, 20, 0.55), rgba(2, 4, 10, 0) 65%);
  cursor: pointer;
}
.inner { animation: rise 1.7s cubic-bezier(.2, .8, .2, 1) both; }
.year { font-size: clamp(56px, 11vw, 120px); font-weight: 300; letter-spacing: 0.1em; line-height: 1;
  text-shadow: 0 0 40px rgba(127, 209, 255, 0.45); }
.sweep {
  position: absolute; left: 0; right: 0; top: 50%; height: 1px;
  background: linear-gradient(90deg, transparent, rgba(127, 209, 255, 0.8), transparent);
  animation: sweep 1.2s ease-out both;
}
@keyframes rise { 0% { opacity: 0; transform: translateY(18px) scale(0.96); letter-spacing: 0.3em; }
  25% { opacity: 1; transform: none; } 80% { opacity: 1; } 100% { opacity: 0; transform: translateY(-10px); } }
@keyframes sweep { from { transform: scaleX(0); opacity: 1; } to { transform: scaleX(1); opacity: 0; } }
.flash-leave-active { transition: opacity 0.3s; }
.flash-leave-to { opacity: 0; }
</style>
