<template>
  <q-layout view="hHh lpR fFf" class="bg-transparent">
    <q-header class="app-header">
      <q-toolbar class="q-px-md">
        <!-- обратно към Game Book Hub (на телефон – само логото) -->
        <gbh-hub-link class="q-mr-sm" style="flex: none"></gbh-hub-link>
        <router-link to="/" class="brand row items-center no-wrap" @click="sfx('click')">
          <GlyphMark type="open" :size="26" color="#7fd1ff" class="brand-glyph" />
          <span class="font-display q-ml-sm brand-text">{{ t('app.title') }}</span>
        </router-link>
        <q-space />
        <q-btn flat round dense icon="auto_stories" :to="{ name: 'codex' }" :aria-label="t('nav.codex')" @click="sfx('click')">
          <q-tooltip>{{ t('nav.codex') }}</q-tooltip>
        </q-btn>
        <q-btn flat round dense :icon="meta.sfx ? 'volume_up' : 'volume_off'" class="q-ml-xs" :aria-label="t('settings.sfx')"
               @click="meta.sfx = !meta.sfx">
          <q-tooltip>{{ t('settings.sfx') }}</q-tooltip>
        </q-btn>
        <q-btn flat round dense icon="tune" :to="{ name: 'settings' }" class="q-ml-xs" :aria-label="t('nav.settings')" @click="sfx('click')">
          <q-tooltip>{{ t('nav.settings') }}</q-tooltip>
        </q-btn>
        <q-btn-toggle
          v-model="meta.locale"
          class="q-ml-sm lang-toggle"
          dense unelevated no-caps
          toggle-color="primary"
          toggle-text-color="dark"
          :options="[{ label: 'БГ', value: 'bg' }, { label: 'EN', value: 'en' }]"
          @update:model-value="sfx('click')"
        />
      </q-toolbar>
    </q-header>

    <q-page-container>
      <router-view v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import GlyphMark from '@/components/GlyphMark.vue'
import { useLocale } from '@/composables/useLocale'
import { startAmbient, stopAmbient, unlockAudio, setVolume, setSfxEnabled, sfx } from '@/composables/audio'

const { t } = useI18n()
const meta = useLocale()
const route = useRoute()

// <title> and description follow the language and the current page.
watch([() => meta.locale, () => route.name], () => {
  const page = route.name && route.name !== 'menu' ? t('nav.' + route.name) : t('app.subtitle')
  document.title = `${t('app.title')} · ${page}`
  document.querySelector('meta[name="description"]')?.setAttribute('content', `${t('app.title')} — ${t('app.subtitle')}. ${t('app.tagline')}`)
}, { immediate: true })

// Browsers allow audio only after a user gesture.
function firstGesture () {
  unlockAudio()
  if (meta.sound) startAmbient()
  window.removeEventListener('pointerdown', firstGesture)
  window.removeEventListener('keydown', firstGesture)
}
onMounted(() => {
  window.addEventListener('pointerdown', firstGesture)
  window.addEventListener('keydown', firstGesture)
})
onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', firstGesture)
  window.removeEventListener('keydown', firstGesture)
})
watch(() => meta.sound, on => (on ? startAmbient() : stopAmbient()))
watch(() => meta.volume, v => setVolume(v), { immediate: true })
watch(() => meta.sfx, on => { setSfxEnabled(on); if (on) sfx('click') }, { immediate: true })
</script>

<style scoped lang="scss">
.app-header {
  background: linear-gradient(to bottom, rgba(2, 4, 10, 0.9), rgba(2, 4, 10, 0));
  color: var(--ink);
}
.brand { color: var(--ink); text-decoration: none; }
.brand-glyph { animation: breathe 9.1s ease-in-out infinite; }
@keyframes breathe { 0%, 100% { opacity: 0.6; } 50% { opacity: 1; filter: drop-shadow(0 0 6px #7fd1ff); } }
.brand-text { font-size: 17px; font-weight: 500; letter-spacing: 0.12em; text-transform: uppercase; }
.lang-toggle { border: 1px solid var(--line); border-radius: 8px; overflow: hidden; }
@media (max-width: 420px) { .brand-text { font-size: 13px; letter-spacing: 0.06em; } }
</style>
