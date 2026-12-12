// Codex (lore archive). Entries unlock permanently across playthroughs.
// unlock(s, endings) receives the game state and the endings seen so far.
import { ALL_ENDINGS } from './campaigns/index.js'

const f = (s, x) => !!s?.flags?.[x]
const seen = (s, id) => !!s?.seen?.includes(id)

export const ECHOES = ['echoGlass', 'echoTide', 'echoChoirOfTwo', 'echoLast', 'echoGarden']

export const CODEX = [
  // Book I
  { id: 'elena', book: 1, unlock: s => s?.campaign !== 'choir' },
  { id: 'belmeken', book: 1, unlock: s => s?.campaign !== 'choir' },
  { id: 'morena', book: 1, unlock: s => seen(s, 'pulses') || seen(s, 'cWake') },
  { id: 'requiem', book: 1, unlock: s => seen(s, 'requiem') || f(s, 'requiemBegun') },
  { id: 'choir', book: 1, unlock: s => f(s, 'fleetKnown') || s?.campaign === 'choir' },
  { id: 'loudness', book: 1, unlock: s => seen(s, 'loudness') || f(s, 'earthHeard') },
  { id: 'whisper', book: 1, unlock: s => f(s, 'whisper') || f(s, 'whisperMade') },
  { id: 'church', book: 1, unlock: s => f(s, 'church') },
  { id: 'council', book: 1, unlock: s => seen(s, 'traitor') },
  { id: 'unspoken', book: 1, unlock: s => f(s, 'unspoken') },
  { id: 'paperAge', book: 1, unlock: s => !!s?.techs?.analog },
  { id: 'elenaNote', book: 1, unlock: s => f(s, 'hint1') },
  { id: 'axiom', book: 1, unlock: s => f(s, 'p3') },
  { id: 'gardeners', book: 1, unlock: s => f(s, 'truthKnown') || f(s, 'cp1') },
  { id: 'shadow', book: 1, unlock: s => f(s, 'truthKnown') || f(s, 'goal') },
  { id: 'many', book: 1, unlock: s => f(s, 'teach') },
  { id: 'saturn', book: 1, unlock: s => !!s?.battle },
  { id: 'coda', book: 1, unlock: (s, endings) => endings.includes('twoChoirs') },
  // Book II
  { id: 'we', book: 2, unlock: s => s?.campaign === 'choir' },
  { id: 'waveSpeed', book: 2, unlock: s => f(s, 'cp1') },
  { id: 'shard', book: 2, unlock: s => f(s, 'shard') },
  { id: 'routes', book: 2, unlock: s => f(s, 'cp2') },
  { id: 'bridge', book: 2, unlock: (s, endings) => endings.includes('choirBridge') },
  // Echoes of the silenced — found on the requiem map
  ...ECHOES.map(id => ({ id, book: 3, unlock: s => f(s, 'echo_' + id) }))
]

export const ENDINGS = ALL_ENDINGS
