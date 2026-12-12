<template>
  <div class="game-panel glass column no-wrap">
    <q-tabs v-model="tab" dense no-caps active-color="primary" indicator-color="primary" class="text-dim" align="justify">
      <q-tab name="actions" icon="gavel" :label="t('tabs.actions')" />
      <q-tab name="research" icon="science" :label="t('tabs.research')">
        <q-badge v-if="researchReady" floating rounded color="primary" />
      </q-tab>
      <q-tab name="projects" icon="architecture" :label="t('tabs.projects')" />
      <q-tab name="chronicle" icon="history_edu" :label="t('tabs.chronicle')" />
    </q-tabs>
    <q-separator dark />

    <q-tab-panels v-model="tab" animated class="bg-transparent col scroll-thin panels">
      <!-- Decrees -->
      <q-tab-panel name="actions" class="q-pa-sm">
        <div class="action-grid">
          <q-btn
            v-for="a in game.actionList" :key="a.id"
            flat no-caps class="action-card"
            :disable="noAp || !a.affordable"
            @click="game.act(a.id)"
          >
            <div class="column items-start full-width text-left">
              <q-icon :name="a.icon" size="22px" color="primary" />
              <div class="text-weight-medium q-mt-xs">{{ t(`actions.${a.id}.name`) }}</div>
              <div class="text-caption text-dim">{{ t(`actions.${a.id}.desc`) }}</div>
            </div>
          </q-btn>
        </div>
      </q-tab-panel>

      <!-- Science -->
      <q-tab-panel name="research" class="q-pa-sm">
        <div v-for="tc in game.techList" :key="tc.id" class="item" :class="{ done: tc.done, locked: !tc.done && !tc.available }">
          <div class="row items-center no-wrap">
            <div class="col">
              <div class="text-weight-medium">{{ t(`techs.${tc.id}.name`) }}</div>
              <div class="text-caption text-dim">{{ t(`techs.${tc.id}.desc`) }}</div>
              <div v-if="!tc.done && !tc.available" class="text-caption text-faint q-mt-xs">
                {{ t('ui.requires', { list: tc.req.map(r => t(`techs.${r}.name`)).join(', ') }) }}
              </div>
            </div>
            <div class="q-ml-sm text-right">
              <q-icon v-if="tc.done" name="check_circle" color="positive" size="22px" />
              <q-btn v-else dense unelevated no-caps size="sm" color="primary" text-color="dark"
                     :disable="noAp || !tc.available || !tc.affordable" @click="game.research(tc.id)">
                <q-icon name="science" size="14px" class="q-mr-xs" />{{ tc.cost }}
              </q-btn>
            </div>
          </div>
        </div>
      </q-tab-panel>

      <!-- Projects -->
      <q-tab-panel name="projects" class="q-pa-sm">
        <div v-for="p in visibleProjects" :key="p.id" class="item" :class="{ done: p.done, locked: !p.available }">
          <div class="row items-start no-wrap">
            <div class="col">
              <div class="row items-center q-gutter-xs">
                <span class="text-weight-medium">{{ t(`projects.${p.id}.name`) }}</span>
                <q-icon v-if="p.secret === 'betrays'" name="visibility" color="negative" size="16px">
                  <q-tooltip>{{ t('ui.planBetrays') }}</q-tooltip>
                </q-icon>
                <q-icon v-else-if="p.secret === 'masks'" name="visibility_off" color="positive" size="16px">
                  <q-tooltip>{{ t('ui.planMasks') }}</q-tooltip>
                </q-icon>
              </div>
              <div class="text-caption text-dim">{{ t(`projects.${p.id}.desc`) }}</div>
              <div v-if="!p.available" class="text-caption text-faint q-mt-xs">
                {{ t('ui.requires', { list: p.req.map(r => t(`techs.${r}.name`)).join(', ') }) }}
              </div>
              <div class="row items-center q-mt-sm">
                <div v-for="i in p.stages" :key="i" class="pip" :class="{ on: i <= p.progress }" />
                <span class="text-caption text-faint q-ml-sm">{{ t('ui.stage', { n: p.progress, max: p.stages }) }}</span>
              </div>
            </div>
            <div class="q-ml-sm">
              <q-icon v-if="p.done" name="check_circle" color="positive" size="22px" />
              <q-btn v-else dense unelevated no-caps size="sm" color="warning" text-color="dark"
                     :disable="noAp || !p.available || !p.affordable" @click="game.build(p.id)">
                <q-icon name="construction" size="14px" class="q-mr-xs" />{{ p.stageCost }}
              </q-btn>
            </div>
          </div>
        </div>
      </q-tab-panel>

      <!-- Chronicle -->
      <q-tab-panel name="chronicle" class="q-pa-sm">
        <div v-for="(e, i) in game.s.log" :key="i" class="log-line row no-wrap">
          <span class="log-year tabular text-faint">{{ e.year }}</span>
          <span class="col">{{ logText(e) }}</span>
        </div>
      </q-tab-panel>
    </q-tab-panels>

    <q-separator dark />
    <div class="row items-center q-pa-sm no-wrap">
      <div class="row items-center q-gutter-xs">
        <div v-for="i in 3" :key="i" class="ap-dot" :class="{ on: i <= game.s.ap }" />
        <span class="text-caption text-dim q-ml-sm">{{ t('res.ap') }}</span>
      </div>
      <q-space />
      <q-btn unelevated no-caps color="primary" text-color="dark" icon-right="fast_forward"
             :label="t('hud.endTurn')" :disable="!!game.s.queue.length || !!game.s.ending" @click="endTurn">
        <q-tooltip>{{ t('hud.endTurnHint') }}</q-tooltip>
      </q-btn>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGameStore } from '@/stores/game'
import { blip } from '@/composables/ambient'

const { t } = useI18n()
const game = useGameStore()
const tab = ref('actions')

const noAp = computed(() => game.s.ap < 1)
const researchReady = computed(() => !noAp.value && game.techList.some(x => !x.done && x.available && x.affordable))
// Large projects appear only once the Council authorises them (or they are buildable).
const visibleProjects = computed(() => game.projectList.filter(p => !p.flag || game.s.flags[p.flag]))

function logText (e) {
  const refs = Object.fromEntries(Object.entries(e.refs || {}).map(([k, v]) => [k, t(v)]))
  return t(e.key, { ...(e.params || {}), ...refs })
}

function endTurn () {
  if (game.endTurn()) blip(330)
}
</script>

<style scoped lang="scss">
.game-panel { height: 100%; overflow: hidden; }
.panels { min-height: 0; overflow-y: auto; }
.action-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.action-card {
  border: 1px solid var(--line); border-radius: 10px; padding: 10px; align-items: flex-start;
  :deep(.q-btn__content) { align-items: flex-start; }
}
.item {
  padding: 10px 10px; border-bottom: 1px solid var(--line);
  &.done { opacity: 0.6; }
  &.locked { opacity: 0.5; }
}
.pip { width: 18px; height: 5px; border-radius: 2px; margin-right: 3px; background: rgba(255, 255, 255, 0.1);
  &.on { background: var(--c-industry); } }
.ap-dot { width: 10px; height: 10px; border-radius: 50%; border: 1px solid var(--c-science);
  &.on { background: var(--c-science); box-shadow: 0 0 8px var(--c-science); } }
.log-line { padding: 5px 4px; font-size: 13px; border-bottom: 1px dashed rgba(255, 255, 255, 0.05); }
.log-year { width: 44px; flex: none; }
</style>
