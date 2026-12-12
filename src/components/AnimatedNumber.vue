<template><span class="tabular">{{ shown }}</span></template>

<script setup>
import { ref, watch, onBeforeUnmount } from 'vue'

const props = defineProps({ value: { type: Number, default: 0 }, duration: { type: Number, default: 650 } })
const shown = ref(props.value)
let raf = 0

watch(() => props.value, (to) => {
  cancelAnimationFrame(raf)
  const from = shown.value
  const start = performance.now()
  const step = now => {
    const k = Math.min(1, (now - start) / props.duration)
    const e = 1 - Math.pow(1 - k, 3)
    shown.value = Math.round(from + (to - from) * e)
    if (k < 1) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
})
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>
