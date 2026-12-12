<template>
  <Teleport to="body">
  <transition name="intro">
    <div v-if="visible" class="act-intro" @click="hide">
      <div class="streaks" />
      <div class="inner column items-center text-center">
        <div class="eyebrow book">{{ t(campaign === 'choir' ? 'intro.book2' : 'intro.book1') }}</div>
        <div class="year font-display tabular">{{ shownYear }}</div>
        <div class="act font-display">{{ t('acts.' + act) }}</div>
        <div class="quote">„{{ t('intro.' + act + '.quote') }}“</div>
        <div class="skip text-caption text-faint">{{ t('intro.skip') }}</div>
      </div>
    </div>
  </transition>
  </Teleport>
</template>

<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  act: { type: [String, Number], required: true },
  year: { type: Number, required: true },
  campaign: { type: String, default: 'earth' },
  trigger: { type: Number, default: 0 }
})
const emit = defineEmits(['shown'])
const { t } = useI18n()
const visible = ref(false)
const shownYear = ref(props.year)
let timer = 0
let raf = 0

function hide () { visible.value = false; clearTimeout(timer) }

// Years "fly" from a few decades back to the current one.
function spin () {
  cancelAnimationFrame(raf)
  const to = props.year
  const from = to - 60
  const start = performance.now()
  const step = now => {
    const k = Math.min(1, (now - start) / 1800)
    shownYear.value = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 4)))
    if (k < 1) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}

watch(() => props.trigger, n => {
  if (!n) return
  visible.value = true
  spin()
  emit('shown')
  clearTimeout(timer)
  timer = setTimeout(hide, 4200)
})
onBeforeUnmount(() => { clearTimeout(timer); cancelAnimationFrame(raf) })
</script>

<style scoped lang="scss">
.act-intro {
  position: fixed; inset: 0; z-index: 7000; display: flex; align-items: center; justify-content: center; cursor: pointer;
  background: radial-gradient(ellipse at center, rgba(4, 8, 18, 0.55), rgba(2, 3, 8, 0.96) 70%);
}
.streaks {
  position: absolute; inset: 0; pointer-events: none; opacity: 0.6;
  background: repeating-conic-gradient(from 0deg at 50% 50%, rgba(191, 227, 255, 0.0) 0deg 3deg, rgba(191, 227, 255, 0.10) 3.3deg 3.6deg);
  mask-image: radial-gradient(circle at center, transparent 12%, black 70%);
  animation: zoom 4.2s cubic-bezier(.3, 0, .2, 1) both;
}
@keyframes zoom { from { transform: scale(0.4) rotate(0deg); opacity: 0; } 30% { opacity: 0.7; } to { transform: scale(2.4) rotate(12deg); opacity: 0; } }
.inner > * { animation: rise 1s cubic-bezier(.2, .8, .2, 1) both; }
.book { animation-delay: 0.1s; letter-spacing: 0.4em; }
.year { font-size: clamp(48px, 10vw, 110px); font-weight: 300; letter-spacing: 0.12em; color: #cfe9ff; text-shadow: 0 0 40px rgba(127, 209, 255, 0.5); animation-delay: 0.2s; }
.act { font-size: clamp(22px, 4vw, 40px); font-weight: 500; letter-spacing: 0.08em; animation-delay: 1.2s; }
.quote { font-style: italic; color: var(--ink-dim); max-width: 640px; margin-top: 14px; font-size: 17px; animation-delay: 1.9s; }
.skip { margin-top: 28px; animation-delay: 2.6s; }
@keyframes rise { from { opacity: 0; transform: translateY(14px); filter: blur(6px); } to { opacity: 1; transform: none; filter: none; } }
.intro-leave-active { transition: opacity 0.8s, filter 0.8s; }
.intro-leave-to { opacity: 0; filter: blur(8px); }
</style>
