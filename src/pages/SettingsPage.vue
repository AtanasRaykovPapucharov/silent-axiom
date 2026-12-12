<template>
  <q-page class="settings-page q-pa-md">
    <div class="settings-wrap q-mx-auto q-mt-xl">
      <h2 class="font-display title q-mb-lg">{{ t('settings.title') }}</h2>

      <q-list class="glass" separator dark>
        <q-item>
          <q-item-section>{{ t('settings.language') }}</q-item-section>
          <q-item-section side>
            <q-btn-toggle v-model="meta.locale" no-caps unelevated toggle-color="primary" toggle-text-color="dark"
                          :options="[{ label: 'Български', value: 'bg' }, { label: 'English', value: 'en' }]" />
          </q-item-section>
        </q-item>
        <q-item>
          <q-item-section>{{ t('settings.quality') }}</q-item-section>
          <q-item-section side>
            <q-btn-toggle v-model="meta.quality" no-caps unelevated toggle-color="primary" toggle-text-color="dark"
                          :options="[{ label: t('settings.qualityLow'), value: 'low' }, { label: t('settings.qualityHigh'), value: 'high' }]" />
          </q-item-section>
        </q-item>
        <q-item tag="label">
          <q-item-section>{{ t('settings.sfx') }}</q-item-section>
          <q-item-section side><q-toggle v-model="meta.sfx" color="primary" /></q-item-section>
        </q-item>
        <q-item>
          <q-item-section>{{ t('settings.volume') }}</q-item-section>
          <q-item-section side class="row no-wrap items-center" style="width: 220px; flex-direction: row">
            <q-slider v-model="meta.volume" :min="0" :max="1" :step="0.05" color="primary" class="col q-mr-sm" @change="sfx('research')" />
            <q-btn flat dense round icon="play_arrow" color="primary" @click="sfx('complete')">
              <q-tooltip>{{ t('settings.test') }}</q-tooltip>
            </q-btn>
          </q-item-section>
        </q-item>
        <q-item tag="label">
          <q-item-section>{{ t('settings.sound') }}</q-item-section>
          <q-item-section side><q-toggle v-model="meta.sound" color="primary" /></q-item-section>
        </q-item>
        <q-item tag="label">
          <q-item-section>{{ t('settings.motion') }}</q-item-section>
          <q-item-section side><q-toggle v-model="meta.motion" color="primary" /></q-item-section>
        </q-item>
        <q-item>
          <q-item-section>
            <q-btn flat no-caps color="negative" icon="delete_forever" :label="t('settings.reset')" class="self-start" @click="reset" />
          </q-item-section>
        </q-item>
      </q-list>
    </div>
  </q-page>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { useMetaStore } from '@/stores/meta'
import { sfx } from '@/composables/audio'

const { t } = useI18n()
const $q = useQuasar()
const meta = useMetaStore()

function reset () {
  $q.dialog({
    message: t('settings.resetConfirm'), dark: true,
    ok: { label: t('menu.yes'), color: 'negative', flat: true, noCaps: true },
    cancel: { label: t('menu.no'), color: 'grey', flat: true, noCaps: true }
  }).onOk(() => {
    meta.resetProgress()
    $q.notify({ message: t('settings.resetDone'), color: 'dark', textColor: 'primary' })
  })
}
</script>

<style scoped lang="scss">
.settings-page { min-height: 100vh; background: radial-gradient(ellipse at top, #0b1424, #02040a 70%); }
.settings-wrap { max-width: 640px; }
.title { font-size: clamp(28px, 4vw, 40px); font-weight: 300; letter-spacing: 0.06em; }
</style>
