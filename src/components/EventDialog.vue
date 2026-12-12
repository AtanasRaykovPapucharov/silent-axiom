<template>
  <q-dialog :model-value="open" persistent transition-show="fade" transition-hide="fade">
    <q-card class="glass event-card scroll-thin">
      <!-- Phase 1: the event itself -->
      <template v-if="!result && event">
        <q-card-section class="q-pb-sm">
          <div class="row items-center q-gutter-sm">
            <div class="eyebrow">{{ eyebrow }}</div>
            <q-badge v-if="event.puzzle" color="secondary" text-color="dark" :label="t('ui.puzzle')" />
          </div>
          <div class="font-display text-h5 q-mt-xs">{{ t(`events.${event.id}.title`) }}</div>
        </q-card-section>
        <q-card-section class="q-pt-none">
          <div class="story-text">{{ t(`events.${event.id}.text`) }}</div>
        </q-card-section>
        <q-card-section class="q-pt-sm">
          <div :class="event.puzzle ? 'puzzle-grid' : 'column q-gutter-sm'">
            <q-btn
              v-for="c in event.choices" :key="c.id"
              outline no-caps color="primary" class="choice-btn"
              :disable="!available(c.id)"
              @click="choose(c.id)"
            >
              <span class="text-left">{{ t(`events.${event.id}.c.${c.id}`) }}</span>
            </q-btn>
          </div>
        </q-card-section>
      </template>

      <!-- Phase 2: consequence -->
      <template v-else-if="result">
        <q-card-section>
          <div class="row items-center q-gutter-sm">
            <div class="eyebrow">{{ t(`events.${result.eventId}.title`) }}</div>
            <q-badge v-if="result.puzzle" :color="result.correct ? 'positive' : 'negative'" text-color="dark"
                     :label="result.correct ? t('ui.correct') : t('ui.wrong')" />
          </div>
          <div class="story-text q-mt-md">{{ t(result.textKey) }}</div>
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn unelevated color="primary" text-color="dark" no-caps :label="t('ui.continue')" @click="$emit('dismiss')" />
        </q-card-actions>
      </template>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGameStore } from '@/stores/game'

defineProps({ result: { type: Object, default: null } })
const emit = defineEmits(['choose', 'dismiss'])
const { t } = useI18n()
const game = useGameStore()

const event = computed(() => game.currentEvent)
const open = computed(() => !!event.value || !!game.lastResult)
const eyebrow = computed(() => (event.value?.act ? t('acts.' + event.value.act) : t('hud.year') + ' ' + game.s.year))
const availableIds = computed(() => game.currentChoices.map(c => c.id))
const available = id => availableIds.value.includes(id)
const choose = id => emit('choose', id)
</script>

<style scoped lang="scss">
.event-card { width: 640px; max-width: 94vw; max-height: 88vh; overflow-y: auto; }
.puzzle-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
</style>
