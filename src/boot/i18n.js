import { defineBoot } from '#q-app'
import { createI18n } from 'vue-i18n'
import messages from '@/i18n'
import { useMetaStore } from '@/stores/meta'

export const i18n = createI18n({
  legacy: false,
  locale: 'bg',
  fallbackLocale: 'en',
  globalInjection: true,
  messages
})

export default defineBoot(({ app, store }) => {
  app.use(i18n)
  const meta = useMetaStore(store)
  i18n.global.locale.value = meta.locale
  document.documentElement.lang = meta.locale
})
