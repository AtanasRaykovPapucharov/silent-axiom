import { watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useMetaStore } from '@/stores/meta'

/** Keeps vue-i18n, <html lang> and the persisted setting in sync. */
export function useLocale () {
  const { locale } = useI18n({ useScope: 'global' })
  const meta = useMetaStore()
  watch(() => meta.locale, l => {
    locale.value = l
    document.documentElement.lang = l
  }, { immediate: true })
  return meta
}
