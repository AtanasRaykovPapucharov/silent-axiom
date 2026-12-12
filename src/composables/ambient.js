// Generative ambient drone (Web Audio). A soft tick every 9.1 s —
// the rotation period of the pulsar Morena.
let ctx = null
let nodes = null
let tickTimer = null

function tick () {
  if (!ctx) return
  const o = ctx.createOscillator(); const g = ctx.createGain()
  o.type = 'sine'; o.frequency.value = 880
  g.gain.setValueAtTime(0, ctx.currentTime)
  g.gain.linearRampToValueAtTime(0.025, ctx.currentTime + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2)
  o.connect(g).connect(ctx.destination)
  o.start(); o.stop(ctx.currentTime + 1.3)
}

export function startAmbient () {
  if (nodes) return
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state === 'suspended') ctx.resume()
    const master = ctx.createGain(); master.gain.value = 0
    master.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 4)
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420
    const lfo = ctx.createOscillator(); const lfoGain = ctx.createGain()
    lfo.frequency.value = 0.05; lfoGain.gain.value = 180
    lfo.connect(lfoGain).connect(filter.frequency)
    const oscs = [55, 82.41, 110.3, 164.8].map((f, i) => {
      const o = ctx.createOscillator()
      o.type = i % 2 ? 'triangle' : 'sawtooth'
      o.frequency.value = f; o.detune.value = (i - 1.5) * 6
      o.connect(filter); o.start()
      return o
    })
    filter.connect(master).connect(ctx.destination)
    lfo.start()
    nodes = { master, oscs, lfo }
    tickTimer = setInterval(tick, 9100)
  } catch { nodes = null }
}

export function stopAmbient () {
  if (!nodes || !ctx) return
  const { master, oscs, lfo } = nodes
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setValueAtTime(master.gain.value, ctx.currentTime)
  master.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.5)
  setTimeout(() => { oscs.forEach(o => o.stop()); lfo.stop() }, 1600)
  clearInterval(tickTimer)
  nodes = null
}

export function blip (freq = 520) {
  if (!ctx || !nodes) return
  const o = ctx.createOscillator(); const g = ctx.createGain()
  o.type = 'triangle'; o.frequency.value = freq
  g.gain.setValueAtTime(0.03, ctx.currentTime)
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25)
  o.connect(g).connect(ctx.destination)
  o.start(); o.stop(ctx.currentTime + 0.3)
}
