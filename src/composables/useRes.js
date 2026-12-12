import { useI18n } from 'vue-i18n'
import { useGameStore } from '@/stores/game'

/** Resource names depend on the book: in Book II "science" is Memory, etc. */
export function useRes () {
  const { t } = useI18n()
  const game = useGameStore()
  const choir = () => game.s?.campaign === 'choir'
  return {
    label: k => t((choir() ? 'resChoir.' : 'res.') + k),
    help: k => t((choir() ? 'resHelpChoir.' : 'resHelp.') + k)
  }
}
