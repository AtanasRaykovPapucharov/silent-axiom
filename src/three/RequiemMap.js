// ─────────────────────────────────────────────────────────────
//  The Requiem Map — 1,204 silenced worlds in 3D.
//  By number they are just a cloud. Coloured by the time of their
//  silencing, they become shells around a single point — and when
//  the wave is played, the player sees it with their own eyes.
//  Scale: 1 unit = 2 light years. The Sun is at the origin.
// ─────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { makeGlowTexture } from './textures.js'
import { createPostFX } from './postfx.js'
import { ECHOES } from '@/game/codex.js'

const COUNT = 1204
const MORENA = new THREE.Vector3(-8.9, 3.2, -4.6) // ≈ 21 ly
const CENTER = MORENA.clone().normalize().multiplyScalar(450)
const FRONT = CENTER.distanceTo(MORENA) + 3 // the front has just passed beyond… almost Morena

function mulberry (seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) >>> 0
    let t = seed
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export class RequiemMap {
  constructor (container, opts = {}) {
    this.container = container
    this.onEcho = opts.onEcho || (() => {})
    this.onInsight = opts.onInsight || (() => {})
    this.onProgress = opts.onProgress || (() => {})
    const hi = (opts.quality || 'high') === 'high'
    this.disposables = []
    this.timer = new THREE.Timer()
    this.timer.connect(document)
    this.mode = 'index'
    this.playT = -1   // -1 = not playing; 0..1 = front progress
    this.seenWave = false

    this.renderer = new THREE.WebGLRenderer({ antialias: hi })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, hi ? 2 : 1))
    this.renderer.setClearColor(0x03040a)
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    container.appendChild(this.renderer.domElement)

    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(50, 1, 1, 6000)
    this.camera.position.set(700, 380, 900)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.target.copy(CENTER.clone().multiplyScalar(0.6))
    this.controls.minDistance = 40
    this.controls.maxDistance = 2400
    this.controls.autoRotate = true
    this.controls.autoRotateSpeed = 0.35

    this.glow = this.track(makeGlowTexture())
    this.buildWorlds()
    this.buildMarkers()
    this.buildFront()
    this.fx = hi ? createPostFX(this.renderer, this.scene, this.camera, { bloom: 0.8, threshold: 0.5 }) : null
    this.fx && (this.fx.lens.uniforms.grain.value = 0.03)

    this.raycaster = new THREE.Raycaster()
    this.pointer = new THREE.Vector2()
    this.onClick = this.onClick.bind(this)
    this.renderer.domElement.addEventListener('click', this.onClick)

    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(container)
    this.resize()
    this.loop = this.loop.bind(this)
    this.raf = requestAnimationFrame(this.loop)
  }

  track (o) { this.disposables.push(o); return o }

  buildWorlds () {
    const r = mulberry(1204)
    this.worlds = []
    const pos = new Float32Array(COUNT * 3)
    for (let i = 0; i < COUNT; i++) {
      // uniform in the ball of the front, biased slightly so the Sun's side is visible
      const d = FRONT * Math.cbrt(r()) * 0.995
      const v = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize().multiplyScalar(d).add(CENTER)
      this.worlds.push({ p: v, d, ago: Math.round((FRONT - d) * 2) }) // years ago (2 ly per unit, c = 1)
      pos.set([v.x, v.y, v.z], i * 3)
    }
    // shuffle display order — "by number" hides the pattern
    const g = this.track(new THREE.BufferGeometry())
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    this.colors = new Float32Array(COUNT * 3)
    g.setAttribute('color', new THREE.BufferAttribute(this.colors, 3))
    this.pointsMat = this.track(new THREE.PointsMaterial({ size: 9, map: this.glow, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
    this.points = new THREE.Points(g, this.pointsMat)
    this.scene.add(this.points)
    this.paint(1)
  }

  buildMarkers () {
    const label = (color, size) => {
      const s = new THREE.Sprite(this.track(new THREE.SpriteMaterial({ map: this.glow, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })))
      s.scale.setScalar(size)
      return s
    }
    this.sun = label(0xffd76a, 60)
    this.scene.add(this.sun)
    this.morena = label(0x8fb8ff, 40)
    this.morena.position.copy(MORENA)
    this.scene.add(this.morena)
    this.center = label(0xb08cff, 30)
    this.center.position.copy(CENTER)
    this.scene.add(this.center)

    // echoes: five special worlds; the Garden sits at the very centre
    const r = mulberry(77)
    this.echoes = ECHOES.map((id, i) => {
      const w = id === 'echoGarden'
        ? { p: CENTER.clone().add(new THREE.Vector3(6, 4, -3)) }
        : this.worlds[Math.floor(r() * COUNT)]
      const s = label(0xffffff, 26)
      s.position.copy(w.p)
      s.userData = { id, phase: i * 1.3 }
      this.scene.add(s)
      return s
    })
  }

  buildFront () {
    const g = this.track(new THREE.SphereGeometry(1, 64, 48))
    this.frontMat = this.track(new THREE.MeshBasicMaterial({ color: 0xb08cff, transparent: true, opacity: 0, wireframe: true, depthWrite: false, blending: THREE.AdditiveBlending }))
    this.front = new THREE.Mesh(g, this.frontMat)
    this.front.position.copy(CENTER)
    this.scene.add(this.front)
  }

  /** Colour the worlds. f = front progress 0..1 when playing. */
  paint (f = 1) {
    const c = new THREE.Color()
    const r = FRONT * f
    this.worlds.forEach((w, i) => {
      if (this.mode === 'index') c.setRGB(0.55, 0.62, 0.8)
      else {
        const age = w.d / FRONT // 0 = centre (oldest), 1 = near front (newest)
        c.setHSL(0.75 - age * 0.25, 0.85, 0.55)
      }
      if (this.playT >= 0) {
        if (w.d < r) c.multiplyScalar(0.18) // already silenced
        else c.lerp(new THREE.Color(1, 0.95, 0.8), 0.6) // still singing
      }
      this.colors.set([c.r, c.g, c.b], i * 3)
    })
    this.points.geometry.attributes.color.needsUpdate = true
  }

  setMode (mode) { this.mode = mode; this.paint(this.playT >= 0 ? this.playT : 1) }

  play () { this.playT = 0; this.frontMat.opacity = 0.18 }
  stop () { this.playT = -1; this.frontMat.opacity = 0; this.paint(1) }

  onClick (e) {
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1)
    this.raycaster.setFromCamera(this.pointer, this.camera)
    const hit = this.raycaster.intersectObjects(this.echoes)[0]
    if (hit) {
      this.controls.autoRotate = false
      this.goal = { target: hit.object.position.clone(), t: 0 }
      this.onEcho(hit.object.userData.id)
    }
  }

  loop (ts) {
    this.raf = requestAnimationFrame(this.loop)
    if (document.hidden) return
    this.timer.update(ts)
    const dt = Math.min(0.05, this.timer.getDelta())
    const time = this.timer.getElapsed()

    if (this.playT >= 0 && this.playT < 1) {
      this.playT = Math.min(1, this.playT + dt / 9)
      this.front.scale.setScalar(Math.max(1, FRONT * this.playT))
      this.paint(this.playT)
      this.onProgress(this.playT)
      if (this.playT >= 1 && this.mode === 'time' && !this.seenWave) {
        this.seenWave = true
        this.onInsight()
      }
    }
    this.echoes.forEach(s => s.scale.setScalar(20 + Math.sin(time * 3 + s.userData.phase) * 8))
    this.sun.scale.setScalar(55 + Math.sin(time * 1.4) * 6)
    this.morena.material.opacity = 0.6 + Math.max(0, Math.sin(time * Math.PI * 2 / 9.1)) * 0.4

    if (this.goal) {
      this.goal.t += dt
      this.controls.target.lerp(this.goal.target, 1 - Math.exp(-dt * 2))
      if (this.goal.t > 2.5) this.goal = null
    }
    this.controls.update()
    if (this.fx) this.fx.render(time)
    else this.renderer.render(this.scene, this.camera)
  }

  resize () {
    const w = this.container.clientWidth || 1
    const h = this.container.clientHeight || 1
    this.renderer.setSize(w, h, false)
    this.fx?.setSize(w, h)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }

  dispose () {
    cancelAnimationFrame(this.raf)
    this.renderer.domElement.removeEventListener('click', this.onClick)
    this.resizeObserver.disconnect()
    this.timer.dispose()
    this.controls.dispose()
    this.fx?.dispose()
    this.disposables.forEach(d => d.dispose && d.dispose())
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
