<template>
  <div ref="host" class="space-view" />
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { SpaceScene } from '@/three/SpaceScene.js'

const props = defineProps({
  params: { type: Object, default: () => ({}) },
  quality: { type: String, default: 'high' }
})

const host = ref(null)
let scene = null

function create () {
  scene?.dispose()
  try {
    scene = new SpaceScene(host.value, { quality: props.quality })
    scene.update(props.params)
  } catch (e) {
    console.warn('WebGL unavailable', e)
    scene = null
  }
}

onMounted(create)
onBeforeUnmount(() => scene?.dispose())
watch(() => props.params, p => scene?.update(p), { deep: true })
watch(() => props.quality, create)

defineExpose({
  focus: name => scene?.focus(name),
  pulse: (color, size) => scene?.pulse(color, size),
  warp: d => scene?.warp(d),
  timelapse: () => scene?.timelapse(),
  oortSkirmish: () => scene?.oortSkirmish()
})
</script>

<style scoped>
.space-view { position: absolute; inset: 0; overflow: hidden; }
.space-view :deep(canvas) { display: block; width: 100%; height: 100%; touch-action: none; }
</style>
