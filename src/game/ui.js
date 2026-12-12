// Presentation metadata shared by UI components (icons, colours, "which way is good").
export const RES_META = {
  science: { icon: 'science', up: true },
  industry: { icon: 'precision_manufacturing', up: true },
  unity: { icon: 'groups', up: true },
  exposure: { icon: 'visibility', up: false },
  dawn: { icon: 'wb_twilight', up: false },
  suspicion: { icon: 'policy', up: false },
  eta: { icon: 'schedule', up: true }
}

export const isGood = (key, delta) => (RES_META[key]?.up ? delta > 0 : delta < 0)

/** Thresholds at which a resource is considered dangerous. */
export const DANGER = {
  unity: v => v < 25,
  exposure: v => v >= 75,
  dawn: v => v >= 70,
  suspicion: v => v >= 80
}

// Camera framing per story event (others keep the current view).
export const EVENT_CAMERA = {
  prologue: 'morena', pulses: 'morena', requiem: 'morena',
  fleet: 'fleet', accelerate: 'fleet', fleetDone: 'beacon',
  loudness: 'close', whisper: 'close', church: 'close', ghost: 'close', symphony: 'close',
  truth: 'shadow', elenaNote: 'shadow', axiom: 'shadow',
  choirVoice: 'fleet', beaconDone: 'beacon', arkDone: 'beacon',
  flare: 'home', comet: 'morena'
}
