// ─────────────────────────────────────────────────────────────
//  Synthesised audio — no sound files. Two independent layers:
//   • ambient drone whose colour follows the game's tension
//   • short SFX for every interaction and story beat
//  A soft tick every 9.1 s mirrors the pulsar Morena.
// ─────────────────────────────────────────────────────────────

let ctx = null
let master = null   // everything
let sfxBus = null   // effects
let amb = null      // ambient graph
let tickTimer = null
let noiseBuf = null

const state = { sfx: true, volume: 0.8, tension: 0 }

function ensure () {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume()
    return ctx
  }
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = state.volume
  const comp = ctx.createDynamicsCompressor()
  comp.threshold.value = -18
  master.connect(comp).connect(ctx.destination)
  sfxBus = ctx.createGain()
  sfxBus.gain.value = 0.9
  sfxBus.connect(master)
  // one second of white noise, reused for whooshes and impacts
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const d = noiseBuf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return ctx
}

/** Call from any user gesture so browsers allow audio. */
export function unlockAudio () { ensure() }

export function setVolume (v) {
  state.volume = v
  if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.1)
}
export function setSfxEnabled (on) { state.sfx = on }

// ───────── primitives ─────────
function tone (freq, { type = 'sine', at = 0, dur = 0.4, gain = 0.12, attack = 0.005, glide = null, dest = sfxBus, detune = 0 } = {}) {
  const t = ctx.currentTime + at
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  o.detune.value = detune
  if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(gain, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(dest)
  o.start(t)
  o.stop(t + dur + 0.05)
}

function noise ({ at = 0, dur = 0.6, gain = 0.08, from = 300, to = 3000, q = 1.2, type = 'bandpass' } = {}) {
  const t = ctx.currentTime + at
  const src = ctx.createBufferSource()
  src.buffer = noiseBuf
  src.loop = true
  const f = ctx.createBiquadFilter()
  f.type = type
  f.Q.value = q
  f.frequency.setValueAtTime(from, t)
  f.frequency.exponentialRampToValueAtTime(to, t + dur)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(gain, t + dur * 0.3)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f).connect(g).connect(sfxBus)
  src.start(t)
  src.stop(t + dur + 0.05)
}

const chord = (notes, opts) => notes.forEach((n, i) => tone(n, { ...opts, at: (opts.at || 0) + i * (opts.spread || 0) }))

// ───────── library ─────────
const SOUNDS = {
  click: () => tone(1400, { type: 'triangle', dur: 0.06, gain: 0.04 }),
  hover: () => tone(2200, { dur: 0.03, gain: 0.012 }),
  action: () => {
    tone(392, { type: 'triangle', dur: 0.18, gain: 0.07 })
    tone(587.3, { type: 'triangle', at: 0.07, dur: 0.25, gain: 0.07 })
  },
  research: () => {
    chord([523.25, 659.25, 783.99, 1046.5], { spread: 0.06, dur: 0.9, gain: 0.05 })
    tone(2093, { at: 0.25, dur: 1.2, gain: 0.02 })
  },
  build: () => {
    tone(90, { type: 'sine', dur: 0.35, gain: 0.25, glide: 45 })
    noise({ dur: 0.18, gain: 0.06, from: 800, to: 200, type: 'lowpass' })
    tone(1318, { type: 'triangle', at: 0.08, dur: 0.5, gain: 0.03 })
  },
  complete: () => {
    chord([196, 293.66, 392, 587.33, 783.99], { spread: 0.09, dur: 2.2, gain: 0.06, type: 'triangle', attack: 0.05 })
    noise({ at: 0.1, dur: 1.6, gain: 0.04, from: 400, to: 6000 })
  },
  turn: () => {
    noise({ dur: 0.9, gain: 0.07, from: 180, to: 2400, q: 0.8 })
    tone(73.4, { dur: 1.2, gain: 0.16, attack: 0.08 })
    tone(110, { at: 0.12, dur: 1, gain: 0.06, type: 'triangle' })
  },
  event: () => {
    tone(55, { dur: 2.6, gain: 0.2, attack: 0.02 })
    tone(82.4, { dur: 2.4, gain: 0.1, attack: 0.04 })
    tone(164.8, { at: 0.05, dur: 1.8, gain: 0.04, type: 'triangle', detune: 8 })
  },
  puzzle: () => {
    chord([329.63, 415.3, 493.88, 622.25], { spread: 0.14, dur: 1.4, gain: 0.05 })
    tone(55, { dur: 2.2, gain: 0.15 })
  },
  correct: () => chord([523.25, 659.25, 783.99, 1046.5, 1318.5], { spread: 0.07, dur: 1.2, gain: 0.07, type: 'triangle' }),
  wrong: () => {
    tone(233, { type: 'sawtooth', dur: 0.6, gain: 0.05, glide: 180 })
    tone(247, { type: 'sawtooth', dur: 0.6, gain: 0.05, glide: 190 })
  },
  choice: () => {
    tone(660, { type: 'triangle', dur: 0.15, gain: 0.05 })
    tone(990, { at: 0.05, dur: 0.3, gain: 0.03 })
  },
  warning: () => {
    tone(880, { type: 'square', dur: 0.14, gain: 0.025 })
    tone(660, { type: 'square', at: 0.18, dur: 0.18, gain: 0.025 })
  },
  codex: () => chord([1567.98, 2093, 2637], { spread: 0.08, dur: 1.6, gain: 0.03 }),
  type: () => tone(2600 + Math.random() * 400, { dur: 0.02, gain: 0.006 }),
  pulsar: () => tone(880, { dur: 1.2, gain: 0.02 }),
  endingGood: () => {
    chord([130.81, 196, 261.63, 329.63, 392, 523.25], { spread: 0.18, dur: 5, gain: 0.07, attack: 0.4, type: 'triangle' })
  },
  warp: () => {
    noise({ dur: 2.4, gain: 0.09, from: 120, to: 7000, q: 0.6 })
    tone(55, { dur: 2.6, gain: 0.18, glide: 220, attack: 0.3 })
    tone(110, { at: 0.4, dur: 2.2, gain: 0.05, type: 'triangle', glide: 880 })
    chord([523.25, 783.99, 1046.5], { at: 1.6, spread: 0.12, dur: 1.6, gain: 0.03 })
  },
  laser: () => {
    for (let i = 0; i < 5; i++) tone(1800 - i * 120, { at: i * 0.07, dur: 0.18, gain: 0.025, type: 'square', glide: 300 })
  },
  explosion: () => {
    noise({ dur: 1.6, gain: 0.16, from: 1800, to: 60, type: 'lowpass', q: 0.7 })
    tone(48, { dur: 1.4, gain: 0.3, glide: 28 })
  },
  horn: () => {
    chord([98, 146.83, 196], { dur: 2.4, gain: 0.09, type: 'sawtooth', attack: 0.4, spread: 0.05 })
  },
  frost: () => {
    noise({ dur: 2.5, gain: 0.05, from: 6000, to: 9000, q: 4 })
    chord([1318.5, 1567.98, 1975.5, 2637], { spread: 0.25, dur: 2.4, gain: 0.02 })
  },
  glitch: () => {
    for (let i = 0; i < 6; i++) tone(200 + Math.random() * 2000, { at: i * 0.035, dur: 0.04, gain: 0.02, type: 'square' })
  },
  endingBad: () => {
    chord([65.41, 98, 116.54, 155.56], { spread: 0.25, dur: 5, gain: 0.1, attack: 0.5 })
    noise({ at: 0.2, dur: 3, gain: 0.03, from: 2000, to: 150, type: 'lowpass' })
  }
}

export function sfx (name) {
  if (!state.sfx || !SOUNDS[name]) return
  if (!ensure()) return
  try { SOUNDS[name]() } catch { /* audio is best-effort */ }
}

// ───────── ambient drone ─────────
export function startAmbient () {
  if (amb || !ensure()) return
  const out = ctx.createGain()
  out.gain.value = 0
  out.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 4)
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 380
  filter.Q.value = 3
  const lfo = ctx.createOscillator()
  const lfoGain = ctx.createGain()
  lfo.frequency.value = 0.045
  lfoGain.gain.value = 160
  lfo.connect(lfoGain).connect(filter.frequency)
  const oscs = [55, 82.41, 110.3, 164.8].map((f, i) => {
    const o = ctx.createOscillator()
    o.type = i % 2 ? 'triangle' : 'sawtooth'
    o.frequency.value = f
    o.detune.value = (i - 1.5) * 6
    o.connect(filter)
    o.start()
    return o
  })
  // tension voice: a tritone that fades in as danger grows
  const tGain = ctx.createGain()
  tGain.gain.value = 0
  const tOsc = ctx.createOscillator()
  tOsc.type = 'sine'
  tOsc.frequency.value = 77.78
  tOsc.connect(tGain).connect(out)
  tOsc.start()

  filter.connect(out).connect(master)
  lfo.start()
  amb = { out, filter, oscs, lfo, tOsc, tGain }
  setTension(state.tension)
  tickTimer = setInterval(() => sfx('pulsar'), 9100)
}

export function stopAmbient () {
  if (!amb) return
  const a = amb
  amb = null
  a.out.gain.cancelScheduledValues(ctx.currentTime)
  a.out.gain.setTargetAtTime(0, ctx.currentTime, 0.4)
  setTimeout(() => { a.oscs.forEach(o => o.stop()); a.lfo.stop(); a.tOsc.stop() }, 2000)
  clearInterval(tickTimer)
  clearInterval(arpTimer)
}

// ───────── act layers & crisis heartbeat ─────────
const ACT_ROOTS = { 1: 55, 2: 51.91, 3: 48.99, c1: 61.74, c2: 58.27, c3: 65.41 }
let arpTimer = null
let beatTimer = null

/** Each act re-tunes the drone; Act III and the Choir's exodus add a slow bell arpeggio. */
export function setAct (act) {
  if (!amb) return
  const root = ACT_ROOTS[act] || 55
  const ratios = [1, 1.498, 2.005, 2.997]
  amb.oscs.forEach((o, i) => o.frequency.setTargetAtTime(root * ratios[i], ctx.currentTime, 2.5))
  clearInterval(arpTimer)
  if (act === 3 || act === 'c3') {
    const notes = [4, 4.76, 6, 7.13].map(r => root * r * 2)
    let k = 0
    arpTimer = setInterval(() => { if (amb) tone(notes[k++ % notes.length], { dur: 2.2, gain: 0.018, dest: amb.out }) }, 2300)
  }
}

/** Low heartbeat while something is in danger. */
export function setCrisis (on) {
  clearInterval(beatTimer)
  beatTimer = null
  if (!on) return
  beatTimer = setInterval(() => {
    if (!ctx || !state.sfx) return
    tone(52, { dur: 0.25, gain: 0.12, glide: 40 })
    tone(52, { at: 0.28, dur: 0.3, gain: 0.08, glide: 38 })
  }, 1300)
}

/** 0 = calm, 1 = the fleet is here and everything is on fire. */
export function setTension (v) {
  state.tension = Math.max(0, Math.min(1, v))
  if (!amb) return
  const t = ctx.currentTime
  amb.filter.frequency.setTargetAtTime(320 + state.tension * 900, t, 1.5)
  amb.tGain.gain.setTargetAtTime(state.tension * 0.05, t, 2)
  amb.lfo.frequency.setTargetAtTime(0.045 + state.tension * 0.25, t, 2)
}
