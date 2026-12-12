<template>
  <q-page class="menu-page">
    <SpaceView :params="sceneParams" :quality="meta.quality" />
    <div class="menu-veil" />

    <div class="menu-content column items-center text-center q-px-md">
      <GlyphMark type="open" :size="64" color="#7fd1ff" class="q-mb-md glyph-anim" />
      <div class="eyebrow">{{ t('app.subtitle') }}</div>
      <h1 class="font-display title q-my-sm">{{ t('app.title') }}</h1>
      <p class="tagline text-dim">„{{ t('app.tagline') }}“</p>

      <div class="column q-gutter-sm menu-buttons q-mt-lg">
        <q-btn v-if="canContinue" unelevated color="primary" text-color="dark" size="lg" no-caps
               icon="play_arrow" :label="t('menu.continue')" @click="continueGame" />
        <q-btn :outline="canContinue" :unelevated="!canContinue" :color="canContinue ? 'primary' : 'primary'"
               :text-color="canContinue ? 'primary' : 'dark'" size="lg" no-caps icon="add"
               :label="t('menu.newGame')" @click="openNew" />
        <q-btn flat no-caps icon="today" color="warning" :label="t('menu.daily')" @click="startDaily" />
        <q-btn flat no-caps icon="auto_stories" :label="t('menu.codex')" :to="{ name: 'codex' }" />
        <q-btn v-if="meta.codex.includes('requiem')" flat no-caps icon="hub" :label="t('hud.map')" :to="{ name: 'map' }" />
        <q-btn flat no-caps icon="help_outline" :label="t('menu.howTo')" @click="howTo = true; sfx('click')" />
      </div>

      <div class="text-faint q-mt-lg text-caption row items-center q-gutter-sm justify-center">
        <span>{{ t('menu.endings', { n: meta.endings.length, max: ENDINGS.length }) }}</span>
        <span v-if="meta.runs">· {{ t('ending.runs', { n: meta.runs }) }}</span>
        <span v-if="meta.daily[todayKey]">· {{ t('menu.dailyBest', { n: meta.daily[todayKey] }) }}</span>
      </div>
      <div class="ending-dots row q-gutter-xs q-mt-sm justify-center">
        <span v-for="e in ENDINGS" :key="e" class="dot" :class="{ on: meta.endings.includes(e) }">
          <q-tooltip>{{ meta.endings.includes(e) ? t(`endings.${e}.title`) : t(`endings.${e}.hint`) }}</q-tooltip>
        </span>
      </div>
    </div>

    <!-- New game: book, scenario -->
    <q-dialog v-model="newOpen">
      <q-card class="glass new-card">
        <q-card-section>
          <div class="font-display text-h6">{{ t('menu.newGameTitle') }}</div>
          <div v-if="meta.runs > 0" class="ngplus q-mt-xs"><q-icon name="all_inclusive" /> {{ t('menu.ngPlus') }}</div>
        </q-card-section>
        <q-card-section class="q-pt-none">
          <div class="books">
            <div v-for="b in books" :key="b.id" class="book" :class="{ on: campaign === b.id, locked: b.locked }"
                 @click="!b.locked && (campaign = b.id, sfx('click'))">
              <GlyphMark :type="b.id === 'earth' ? 'open' : 'closed'" :size="28" :color="b.id === 'earth' ? '#7fd1ff' : '#ffa860'" />
              <div class="font-display q-mt-xs">{{ t('menu.' + b.label) }}</div>
              <div class="text-caption text-dim">{{ b.locked ? t('menu.book2Locked') : t('menu.' + b.label + 'd') }}</div>
              <q-icon v-if="b.locked" name="lock" class="lock" />
            </div>
          </div>
          <div class="eyebrow q-mt-md q-mb-xs">{{ t('menu.scenario') }}</div>
          <q-btn-toggle v-model="scenario" spread no-caps unelevated toggle-color="primary" toggle-text-color="dark" class="toggle"
                        :options="['quiet', 'normal', 'loud'].map(v => ({ label: t('menu.sc.' + v), value: v }))" @update:model-value="sfx('click')" />
          <div class="text-caption text-dim q-mt-xs">{{ t('menu.scd.' + scenario) }}</div>
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps :label="t('ui.back')" v-close-popup />
          <q-btn unelevated no-caps color="primary" text-color="dark" icon-right="rocket_launch" :label="t('menu.start')" @click="startNew" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="howTo">
      <q-card class="glass howto-card">
        <q-card-section>
          <div class="font-display text-h6">{{ t('howTo.title') }}</div>
        </q-card-section>
        <q-card-section class="q-pt-none">
          <p v-for="k in ['p1', 'p2', 'p3', 'p4', 'p5', 'p6']" :key="k" class="text-dim">{{ t('howTo.' + k) }}</p>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat color="primary" no-caps :label="t('ui.continue')" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import SpaceView from '@/components/SpaceView.vue'
import GlyphMark from '@/components/GlyphMark.vue'
import { useMetaStore } from '@/stores/meta'
import { useGameStore } from '@/stores/game'
import { ENDINGS } from '@/game/codex.js'
import { CAMPAIGNS } from '@/game/campaigns/index.js'
import { todaySeed } from '@/game/rng.js'
import { sfx } from '@/composables/audio'

const { t } = useI18n()
const $q = useQuasar()
const router = useRouter()
const meta = useMetaStore()
const game = useGameStore()
const howTo = ref(false)
const newOpen = ref(false)
const campaign = ref('earth')
const scenario = ref('normal')
const book1Done = computed(() => CAMPAIGNS.earth.endings.some(e => meta.endings.includes(e)))
const books = computed(() => [
  { id: 'earth', label: 'book1', locked: false },
  { id: 'choir', label: 'book2', locked: !book1Done.value }
])
const todayKey = todaySeed()

const canContinue = computed(() => (game.s && !game.s.ending) || game.hasSave())
const sceneParams = computed(() => ({ fleetProgress: 0.08, motion: true }))

function continueGame () {
  sfx('turn')
  if (!game.s || game.s.ending) game.load()
  router.push({ name: 'game' })
}

function openNew () {
  sfx('click')
  newOpen.value = true
}

function confirmThen (go) {
  if (!canContinue.value) return go()
  $q.dialog({
    message: t('menu.confirmNew'),
    dark: true,
    ok: { label: t('menu.yes'), color: 'primary', flat: true, noCaps: true },
    cancel: { label: t('menu.no'), color: 'grey', flat: true, noCaps: true }
  }).onOk(go)
}

function startDaily () {
  confirmThen(() => { sfx('event'); game.newGame({ daily: true }); router.push({ name: 'game' }) })
}

function startNew () {
  newOpen.value = false
  confirmThen(() => { sfx('event'); game.newGame({ campaign: campaign.value, scenario: scenario.value }); router.push({ name: 'game' }) })
}
</script>

<style scoped lang="scss">
.menu-page { min-height: 100vh; position: relative; overflow: hidden; }
.menu-veil {
  position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(ellipse at 50% 45%, rgba(2, 4, 10, 0.25), rgba(2, 4, 10, 0.85) 75%);
}
.menu-content {
  position: relative; z-index: 1; min-height: 100vh; justify-content: center; pointer-events: none;
  > * { pointer-events: auto; }
}
.title { font-size: clamp(36px, 7vw, 72px); font-weight: 300; line-height: 1.05; letter-spacing: 0.08em; text-transform: uppercase; }
.tagline { font-style: italic; max-width: 520px; font-size: 16px; }
.menu-buttons { width: min(320px, 90vw); }
.howto-card { max-width: 560px; }
.new-card { width: 560px; max-width: 94vw; }
.ngplus { color: #cdbfff; font-size: 13px; }
.books { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.book { position: relative; padding: 14px; border-radius: 12px; border: 1px solid var(--line); cursor: pointer; transition: all 0.25s;
  &:hover:not(.locked) { border-color: rgba(127, 209, 255, 0.5); }
  &.on { border-color: #7fd1ff; box-shadow: 0 0 24px rgba(127, 209, 255, 0.2); background: rgba(127, 209, 255, 0.05); }
  &.locked { opacity: 0.45; cursor: not-allowed; } }
.lock { position: absolute; top: 10px; right: 10px; }
.toggle { border: 1px solid var(--line); border-radius: 8px; overflow: hidden; }
@media (max-width: 520px) { .books { grid-template-columns: 1fr; } }
.menu-buttons .q-btn { transition: transform 0.15s, box-shadow 0.25s; }
.menu-buttons .q-btn:hover { transform: translateY(-1px); box-shadow: 0 0 26px rgba(127, 209, 255, 0.25); }
.dot { width: 8px; height: 8px; border-radius: 50%; border: 1px solid rgba(127, 209, 255, 0.35); cursor: help;
  &.on { background: #7fd1ff; box-shadow: 0 0 8px #7fd1ff; } }
.title { animation: titleIn 1.6s cubic-bezier(.2, .8, .2, 1) both; }
@keyframes titleIn { from { opacity: 0; letter-spacing: 0.3em; filter: blur(8px); } to { opacity: 1; filter: none; } }
.glyph-anim { animation: breathe 9.1s ease-in-out infinite; }
@keyframes breathe { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
</style>
