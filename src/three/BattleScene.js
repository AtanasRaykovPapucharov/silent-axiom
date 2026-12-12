// ─────────────────────────────────────────────────────────────
//  The Battle of Saturn — two fleets among the rings.
//  setFormation() arranges ships, clash() plays one engagement:
//  approach → lasers → slow-motion impact → explosions.
// ─────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { makeGlowTexture, makeBandsTexture, makeRingTexture } from './textures.js'
import { createPostFX } from './postfx.js'

const N = 70
const HUMAN_BASE = new THREE.Vector3(-2, 6, 36)
const CHOIR_BASE = new THREE.Vector3(38, 9, -22)

function formationOffsets (name, n, flip = 1) {
  const out = []
  for (let i = 0; i < n; i++) {
    const t = i / n
    let v
    if (name === 'wedge') {
      const row = Math.floor(Math.sqrt(i * 2))
      const col = i - (row * (row + 1)) / 2
      v = new THREE.Vector3((col - row / 2) * 1.4, (Math.random() - 0.5) * 0.8, -row * 1.6 * flip)
    } else if (name === 'sphere') {
      const phi = Math.acos(1 - 2 * (i + 0.5) / n)
      const th = Math.PI * (1 + Math.sqrt(5)) * i
      v = new THREE.Vector3(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th)).multiplyScalar(5.5)
    } else if (name === 'ambush') {
      const a = t * Math.PI * 2
      v = new THREE.Vector3(Math.cos(a) * 22, (Math.random() - 0.5) * 0.4, Math.sin(a) * 22).sub(HUMAN_BASE)
    } else { // swarm
      const a = t * Math.PI * 2 * 3
      const r = 6 + (i % 7) * 1.8
      v = new THREE.Vector3(Math.cos(a) * r, (Math.random() - 0.5) * 6, Math.sin(a) * r * 0.6)
    }
    out.push(v)
  }
  return out
}

export class BattleScene {
  constructor (container, opts = {}) {
    this.container = container
    const hi = (opts.quality || 'high') === 'high'
    this.disposables = []
    this.timer = new THREE.Timer()
    this.timer.connect(document)
    this.slow = 1

    this.renderer = new THREE.WebGLRenderer({ antialias: hi, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, hi ? 2 : 1))
    this.renderer.setClearColor(0x020308)
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    container.appendChild(this.renderer.domElement)

    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 4000)
    this.camera.position.set(-6, 26, 92)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.enablePan = false
    this.controls.minDistance = 20
    this.controls.maxDistance = 160
    this.controls.autoRotate = true
    this.controls.autoRotateSpeed = 0.2
    this.controls.target.set(14, 2, 4)

    this.glow = this.track(makeGlowTexture())
    this.buildSpace(hi ? 5000 : 2000)
    this.buildSaturn()
    this.human = this.buildFleet(0xcfe8ff, HUMAN_BASE, 1)
    this.choir = this.buildFleet(0xff8a4c, CHOIR_BASE, -1)
    this.buildLasers()
    this.flashes = []
    this.shake = 0

    this.fx = hi ? createPostFX(this.renderer, this.scene, this.camera, { bloom: 0.7, radius: 0.4, threshold: 0.8 }) : null

    this.setFormation('human', 'sphere')
    this.setFormation('choir', 'sphere')

    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(container)
    this.resize()
    this.loop = this.loop.bind(this)
    this.raf = requestAnimationFrame(this.loop)
  }

  track (o) { this.disposables.push(o); return o }

  sprite (color, scale, opacity = 1) {
    const m = new THREE.SpriteMaterial({ map: this.glow, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })
    const s = new THREE.Sprite(m)
    s.scale.setScalar(scale)
    return s
  }

  buildSpace (n) {
    const pos = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(1500 + Math.random() * 400)
      pos.set([v.x, v.y, v.z], i * 3)
    }
    const g = this.track(new THREE.BufferGeometry())
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    this.scene.add(new THREE.Points(g, this.track(new THREE.PointsMaterial({ color: 0xcfd8ff, size: 1.4, sizeAttenuation: false }))))
    const sun = new THREE.DirectionalLight(0xfff2dd, 2.6)
    sun.position.set(-80, 30, 60)
    this.scene.add(sun, new THREE.AmbientLight(0x334466, 0.35))
    const sunGlow = this.sprite(0xfff1d0, 160)
    sunGlow.position.set(-900, 300, 700)
    this.scene.add(sunGlow)
  }

  buildSaturn () {
    const tex = this.track(makeBandsTexture(512))
    const g = this.track(new THREE.SphereGeometry(12, 96, 64))
    const m = this.track(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }))
    this.saturn = new THREE.Group()
    this.saturn.rotation.z = 0.42
    this.saturn.add(new THREE.Mesh(g, m))
    // rings: remap UVs so the strip texture runs from inner to outer edge
    const inner = 15; const outer = 31
    const rg = this.track(new THREE.RingGeometry(inner, outer, 180, 1))
    const p = rg.attributes.position; const uv = rg.attributes.uv
    for (let i = 0; i < p.count; i++) {
      const r = Math.hypot(p.getX(i), p.getY(i))
      uv.setXY(i, (r - inner) / (outer - inner), 0.5)
    }
    const rt = this.track(makeRingTexture(512))
    const rm = this.track(new THREE.MeshBasicMaterial({ map: rt, transparent: true, side: THREE.DoubleSide, depthWrite: false }))
    const ring = new THREE.Mesh(rg, rm)
    ring.rotation.x = -Math.PI / 2
    this.saturn.add(ring)
    this.scene.add(this.saturn)
  }

  buildFleet (color, base, flip) {
    const geo = this.track(new THREE.ConeGeometry(0.45, 1.9, 5))
    geo.rotateX(Math.PI / 2 * flip)
    const mat = this.track(new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.5, metalness: 0.4, roughness: 0.4 }))
    const mesh = new THREE.InstancedMesh(geo, mat, N)
    mesh.frustumCulled = false
    this.scene.add(mesh)
    const ships = []
    for (let i = 0; i < N; i++) ships.push({ pos: base.clone(), target: base.clone(), alive: true, wob: Math.random() * 10 })
    const glow = this.sprite(color, 14, 0.2)
    glow.position.copy(base)
    this.scene.add(glow)
    return { mesh, ships, base: base.clone(), home: base.clone(), glow, flip, color }
  }

  buildLasers () {
    this.laserGeo = this.track(new THREE.BufferGeometry())
    this.laserGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(120 * 6), 3))
    this.laserMat = this.track(new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))
    this.lasers = new THREE.LineSegments(this.laserGeo, this.laserMat)
    this.lasers.frustumCulled = false
    this.scene.add(this.lasers)
    this.laserT = 0
  }

  setFormation (side, name) {
    this.form = this.form || {}
    this.form[side] = name
    const f = this[side]
    const offs = formationOffsets(name, N, f.flip)
    f.ships.forEach((s, i) => { s.target = f.base.clone().add(offs[i]) })
  }

  alive (side) { return this[side].ships.filter(s => s.alive) }

  /** Plays one engagement; resolves when the dust settles. */
  clash (outcome) {
    return new Promise(resolve => {
      // 1. both fleets close in
      const mid = this.human.base.clone().lerp(this.choir.base, 0.5)
      this.human.base = this.human.home.clone().lerp(mid, 0.7)
      this.choir.base = this.choir.home.clone().lerp(mid, 0.7)
      this.human.ships.forEach(s => s.target.add(this.human.base.clone().sub(this.human.home).multiplyScalar(1)))
      this.choir.ships.forEach(s => s.target.add(this.choir.base.clone().sub(this.choir.home).multiplyScalar(1)))
      setTimeout(() => {
        // 2. fire
        this.laserT = 1.8
        this.shake = 0.6
      }, 1200)
      setTimeout(() => {
        // 3. slow-motion impact and losses
        this.slow = 0.22
        const lose = (side, frac) => {
          const list = this.alive(side)
          const k = Math.ceil(list.length * frac)
          for (let i = 0; i < k; i++) {
            const s = list[Math.floor(Math.random() * list.length)]
            if (!s.alive) continue
            s.alive = false
            this.explode(s.pos, side === 'human' ? 0xbfe3ff : 0xffa060)
          }
        }
        if (outcome === 'win') lose('choir', 0.35)
        else if (outcome === 'loss') lose('human', 0.35)
        else { lose('choir', 0.12); lose('human', 0.12) }
        this.shake = 1.2
      }, 1900)
      setTimeout(() => {
        // 4. regroup
        this.slow = 1
        this.human.base = this.human.home.clone()
        this.choir.base = this.choir.home.clone()
        this.setFormation('human', this.form.human)
        this.setFormation('choir', this.form.choir)
        resolve()
      }, 3600)
    })
  }

  explode (pos, color) {
    const sp = this.sprite(color, 2, 0.8)
    sp.position.copy(pos)
    this.scene.add(sp)
    this.flashes.push({ sp, age: 0, life: 1.1 + Math.random() * 0.6, size: 2.5 + Math.random() * 4 })
    const core = this.sprite(0xffffff, 1, 1)
    core.position.copy(pos)
    this.scene.add(core)
    this.flashes.push({ sp: core, age: 0, life: 0.5, size: 1.6 })
  }

  /** Final cinematic: the losing fleet burns. */
  finale (won) {
    const side = won ? 'choir' : 'human'
    this.alive(side).forEach((s, i) => setTimeout(() => { s.alive = false; this.explode(s.pos, won ? 0xffa060 : 0xbfe3ff) }, i * 35))
    this.shake = 1.5
  }

  loop (ts) {
    this.raf = requestAnimationFrame(this.loop)
    if (document.hidden) return
    this.timer.update(ts)
    const rdt = Math.min(0.05, this.timer.getDelta())
    const dt = rdt * this.slow
    const time = this.timer.getElapsed()
    const dummy = this._d || (this._d = new THREE.Object3D())

    for (const side of ['human', 'choir']) {
      const f = this[side]
      const other = side === 'human' ? this.choir : this.human
      f.ships.forEach((s, i) => {
        if (s.alive) {
          s.pos.lerp(s.target, 1 - Math.exp(-dt * 1.4))
          dummy.position.copy(s.pos).add(new THREE.Vector3(0, Math.sin(time * 1.5 + s.wob) * 0.15, 0))
          dummy.lookAt(other.base)
          dummy.scale.setScalar(1)
        } else {
          dummy.position.copy(s.pos)
          dummy.scale.setScalar(0.0001)
        }
        dummy.updateMatrix()
        f.mesh.setMatrixAt(i, dummy.matrix)
      })
      f.mesh.instanceMatrix.needsUpdate = true
      f.glow.position.lerp(f.base, 1 - Math.exp(-dt * 1.4))
      f.glow.material.opacity = 0.06 + 0.14 * (this.alive(side).length / N)
    }

    // lasers between random living ships
    if (this.laserT > 0) {
      this.laserT -= rdt
      const arr = this.laserGeo.attributes.position.array
      const h = this.alive('human'); const c = this.alive('choir')
      for (let i = 0; i < 120; i++) {
        if (!h.length || !c.length || Math.random() < 0.4) { arr.fill(0, i * 6, i * 6 + 6); continue }
        const a = h[Math.floor(Math.random() * h.length)].pos
        const b = c[Math.floor(Math.random() * c.length)].pos
        arr.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6)
      }
      this.laserGeo.attributes.position.needsUpdate = true
      this.laserMat.opacity = Math.min(1, this.laserT) * (0.5 + Math.random() * 0.5)
      this.laserMat.color.setHSL(Math.random() < 0.5 ? 0.58 : 0.07, 1, 0.75)
    } else this.laserMat.opacity = 0

    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i]
      f.age += dt
      const k = f.age / f.life
      f.sp.scale.setScalar(f.size * (0.3 + k * 1.7))
      f.sp.material.opacity = Math.max(0, 1 - k)
      if (k >= 1) { this.scene.remove(f.sp); f.sp.material.dispose(); this.flashes.splice(i, 1) }
    }

    this.saturn.rotation.y += rdt * 0.02
    this.controls.update()
    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - rdt * 1.5)
      this.camera.position.add(new THREE.Vector3().randomDirection().multiplyScalar(this.shake * 0.25))
    }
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
    this.resizeObserver.disconnect()
    this.timer.dispose()
    this.controls.dispose()
    this.fx?.dispose()
    this.human.mesh.dispose(); this.choir.mesh.dispose()
    this.human.glow.material.dispose(); this.choir.glow.material.dispose()
    this.flashes.forEach(f => f.sp.material.dispose())
    this.disposables.forEach(d => d.dispose && d.dispose())
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
