<template>
  <q-layout view="hHh lpR fFf" class="bg-transparent">
    <q-header class="app-header">
      <q-toolbar class="q-px-md">
        <router-link to="/" class="brand row items-center no-wrap">
          <GlyphMark type="open" :size="26" color="#7fd1ff" />
          <span class="font-display q-ml-sm brand-text">{{ t('app.title') }}</span>
        </router-link>
        <q-space />
        <q-btn flat round dense icon="auto_stories" :to="{ name: 'codex' }" :aria-label="t('nav.codex')">
          <q-tooltip>{{ t('nav.codex') }}</q-tooltip>
        </q-btn>
        <q-btn flat round dense icon="tune" :to="{ name: 'settings' }" class="q-ml-xs" :aria-label="t('nav.settings')">
          <q-tooltip>{{ t('nav.settings') }}</q-tooltip>
        </q-btn>
        <q-btn-toggle
          v-model="meta.locale"
          class="q-ml-sm lang-toggle"
          dense unelevated no-caps
          toggle-color="primary"
          toggle-text-color="dark"
          :options="[{ label: 'БГ', value: 'bg' }, { label: 'EN', value: 'en' }]"
        />
      </q-toolbar>
    </q-header>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { onMounted, onBeforeUnmount, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import GlyphMark from '@/components/GlyphMark.vue'
import { useLocale } from '@/composables/useLocale'
import { startAmbient, stopAmbient } from '@/composables/ambient'

const { t } = useI18n()
const meta = useLocale()

// Browsers allow audio only after a user gesture.
function firstGesture () {
  if (meta.sound) startAmbient()
  window.removeEventListener('pointerdown', firstGesture)
}
onMounted(() => window.addEventListener('pointerdown', firstGesture))
onBeforeUnmount(() => window.removeEventListener('pointerdown', firstGesture))
watch(() => meta.sound, on => (on ? startAmbient() : stopAmbient()))
</script>

<style scoped lang="scss">
.app-header {
  background: linear-gradient(to bottom, rgba(2, 4, 10, 0.9), rgba(2, 4, 10, 0));
  color: var(--ink);
}
.brand { color: var(--ink); text-decoration: none; }
.brand-text { font-size: 17px; font-weight: 500; letter-spacing: 0.12em; text-transform: uppercase; }
.lang-toggle { border: 1px solid var(--line); border-radius: 8px; overflow: hidden; }
@media (max-width: 420px) { .brand-text { font-size: 13px; letter-spacing: 0.06em; } }
</style>
