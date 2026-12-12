<template>
  <!-- The requiem symbol: closed curve = "silenced", open curve = "listening" -->
  <svg :width="size" :height="size" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path
      v-if="type === 'open'"
      d="M38 14 C32 6, 16 6, 10 16 C4 27, 12 41, 24 41 C33 41, 39 34, 39 27"
      :stroke="color" stroke-width="2.4" stroke-linecap="round"
    />
    <path
      v-else
      d="M24 7 C36 7, 41 17, 41 24 C41 34, 33 41, 24 41 C13 41, 7 33, 7 24 C7 14, 14 7, 24 7 Z"
      :stroke="color" stroke-width="2.4"
    />
    <circle cx="24" cy="24" r="2.4" :fill="color" />
  </svg>
</template>

<script setup>
defineProps({
  type: { type: String, default: 'open' },
  size: { type: [Number, String], default: 28 },
  color: { type: String, default: 'currentColor' }
})
</script>
