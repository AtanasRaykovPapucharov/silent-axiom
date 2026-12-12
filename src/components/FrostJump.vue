<template>
  <Teleport to="body">
  <transition name="frost">
    <div v-if="visible" class="frost" @click="visible = false">
      <div class="crystals" />
      <div class="inner column items-center text-center">
        <q-icon name="ac_unit" size="42px" class="snow" />
        <div class="font-display title">{{ t('frost.title') }}</div>
        <div class="years font-display tabular">{{ from }} → {{ shown }}</div>
        <div class="text-dim q-mt-sm">{{ t('frost.sub') }}</div>
      </div>
    </div>
  </transition>
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({ trigger: { type: Number, default: 0 }, from: { type: Number, default: 2131 }, to: { type: Number, default: 2211 } })
const { t } = useI18n()
const visible = ref(false)
const shown = ref(props.from)

watch(() => props.trigger, n => {
  if (!n) return
  visible.value = true
  const start = performance.now()
  const step = now => {
    const k = Math.min(1, (now - start) / 2600)
    shown.value = Math.round(props.from + (props.to - props.from) * k * k)
    if (k < 1 && visible.value) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
  setTimeout(() => { visible.value = false }, 4200)
})
</script>

<style scoped lang="scss">
.frost {
  position: fixed; inset: 0; z-index: 7000; display: flex; align-items: center; justify-content: center; cursor: pointer;
  background: radial-gradient(ellipse at center, rgba(200, 230, 255, 0.12), rgba(170, 210, 240, 0.55) 80%);
  backdrop-filter: blur(6px) saturate(0.4);
}
.crystals {
  position: absolute; inset: 0; pointer-events: none; opacity: 0.55;
  background:
    repeating-conic-gradient(from 15deg at 20% 30%, rgba(255, 255, 255, 0.0) 0deg 8deg, rgba(255, 255, 255, 0.35) 8.4deg 9deg),
    repeating-conic-gradient(from 40deg at 80% 70%, rgba(255, 255, 255, 0.0) 0deg 11deg, rgba(255, 255, 255, 0.3) 11.4deg 12deg);
  mask-image: radial-gradient(circle at center, transparent 30%, black 85%);
  animation: freeze 4.2s ease-out both;
}
@keyframes freeze { from { opacity: 0; transform: scale(1.15); } 30% { opacity: 0.6; } to { opacity: 0.35; transform: scale(1); } }
.inner { color: #eef7ff; text-shadow: 0 0 24px rgba(127, 209, 255, 0.8); animation: rise 1s ease-out both; }
.title { font-size: 30px; letter-spacing: 0.2em; text-transform: uppercase; }
.years { font-size: clamp(40px, 8vw, 84px); font-weight: 300; }
.snow { animation: spin 6s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes rise { from { opacity: 0; filter: blur(8px); } to { opacity: 1; filter: none; } }
.frost-leave-active { transition: opacity 1.2s, backdrop-filter 1.2s; }
.frost-leave-to { opacity: 0; }
</style>
