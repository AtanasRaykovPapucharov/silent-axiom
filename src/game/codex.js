// Codex (lore archive). Entries unlock permanently across playthroughs.
// unlock(s) receives the game state; meta-only entries use `endings`.
export const CODEX = [
  { id: 'elena', unlock: () => true },
  { id: 'belmeken', unlock: () => true },
  { id: 'morena', unlock: s => s.seen.includes('pulses') },
  { id: 'requiem', unlock: s => s.seen.includes('requiem') },
  { id: 'choir', unlock: s => !!s.flags.fleetKnown },
  { id: 'loudness', unlock: s => s.seen.includes('loudness') },
  { id: 'whisper', unlock: s => !!s.flags.whisper },
  { id: 'church', unlock: s => !!s.flags.church },
  { id: 'council', unlock: s => s.seen.includes('traitor') },
  { id: 'unspoken', unlock: s => !!s.flags.unspoken },
  { id: 'paperAge', unlock: s => !!s.techs.analog },
  { id: 'elenaNote', unlock: s => !!s.flags.hint1 },
  { id: 'axiom', unlock: s => !!s.flags.p3 },
  { id: 'gardeners', unlock: s => !!s.flags.truthKnown },
  { id: 'shadow', unlock: s => !!s.flags.truthKnown },
  { id: 'many', unlock: s => !!s.flags.teach },
  { id: 'coda', unlock: (s, endings) => endings.includes('twoChoirs') }
]

export const ENDINGS = [
  'twoChoirs', 'deterrence', 'exodus', 'trap', 'silence',
  'lastStand', 'requiem', 'dawn', 'collapse'
]
