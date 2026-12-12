// ─────────────────────────────────────────────────────────────
//  3D view of the solar neighbourhood: Earth, Moon, the pulsar
//  Morena, the approaching Choir fleet, the Whisper, the Shadow,
//  and human megaprojects. Driven entirely by `update(params)`.
// ─────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { makeEarthTextures, makeMoonTexture, makeGlowTexture } from './textures.js'

const EARTH_R = 3
const SUN_DIR = new THREE.Vector3(1, 0.25, 0.55).normalize()
const MORENA_POS = new THREE.Vector3(-260, 70, -380)
const FLEET_END = new THREE.Vector3(-13, 2.5, -16)
const FLEET_COUNT = 160

const earthVert = /* glsl */`
  varying vec2 vUv;
  varying vec3 vWorldN;
  void main () {
    vUv = uv;
    vWorldN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`
const earthFrag = /* glsl */`
  uniform sampler2D dayMap;
  uniform sampler2D nightMap;
  uniform vec3 sunDir;
  uniform float whisper;
  uniform float time;
  varying vec2 vUv;
  varying vec3 vWorldN;
  void main () {
    float d = dot(normalize(vWorldN), sunDir);
    float lit = smoothstep(-0.18, 0.3, d);
    vec3 day = texture2D(dayMap, vUv).rgb;
    float city = texture2D(nightMap, vUv).r;
    float flicker = 0.75 + 0.25 * sin(time * 4.0 + vUv.x * 900.0 + vUv.y * 300.0);
    vec3 cityCol = mix(vec3(1.0, 0.7, 0.35), vec3(0.3, 1.0, 0.55), whisper);
    vec3 col = day * (0.05 + 0.95 * max(d, 0.0)) + cityCol * city * 1.7 * (1.0 - lit) * mix(1.0, flicker, whisper);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }`

const atmoVert = /* glsl */`
  varying vec3 vN;
  void main () {
    vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`
const atmoFrag = /* glsl */`
  uniform vec3 color;
  uniform float strength;
  varying vec3 vN;
  void main () {
    float i = pow(max(0.0, 0.62 - dot(vN, vec3(0.0, 0.0, 1.0))), 4.0) * strength;
    gl_FragColor = vec4(color * i, i);
    #include <colorspace_fragment>
  }`

export class SpaceScene {
  constructor (container, opts = {}) {
    this.container = container
    this.quality = opts.quality || 'high'
    this.params = {
      fleetProgress: 0, exposure: 0, dawn: 0, whisper: false, shadow: false,
      beacon: 0, beaconStages: 5, ark: 0, shield: 0, motion: true
    }
    this.disposables = []
    this.timer = new THREE.Timer()
    this.timer.connect(document)

    const hi = this.quality === 'high'
    this.renderer = new THREE.WebGLRenderer({ antialias: hi, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, hi ? 2 : 1))
    this.renderer.setClearColor(0x02040a)
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    container.appendChild(this.renderer.domElement)

    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 3000)
    this.camera.position.set(-6, 4, 15)

    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.enablePan = false
    this.controls.minDistance = 6.5
    this.controls.maxDistance = 80
    this.controls.autoRotateSpeed = 0.25
    this.controls.target.set(0, 0, 0)

    this.glow = this.track(makeGlowTexture())
    this.buildLights()
    this.buildStars(hi ? 7000 : 2500)
    this.buildEarth(hi ? 1024 : 512)
    this.buildMoon()
    this.buildSun()
    this.buildMorena()
    this.buildFleet()
    this.buildWhisper(hi ? 2400 : 900)
    this.buildShadow(hi ? 5000 : 1800)
    this.buildBeacon()
    this.buildOrbiters()

    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(container)
    this.resize()

    this.loop = this.loop.bind(this)
    this.raf = requestAnimationFrame(this.loop)
  }

  track (obj) { this.disposables.push(obj); return obj }

  // ───────── builders ─────────
  buildLights () {
    const sun = new THREE.DirectionalLight(0xffffff, 2.4)
    sun.position.copy(SUN_DIR).multiplyScalar(50)
    this.scene.add(sun, new THREE.AmbientLight(0x223344, 0.25))
  }

  buildStars (n) {
    const pos = new Float32Array(n * 3); const col = new Float32Array(n * 3)
    const c = new THREE.Color()
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(900 + Math.random() * 400)
      pos.set([v.x, v.y, v.z], i * 3)
      c.setHSL(0.55 + Math.random() * 0.15 - (Math.random() < 0.2 ? 0.5 : 0), 0.5, 0.65 + Math.random() * 0.35)
      col.set([c.r, c.g, c.b], i * 3)
    }
    const g = this.track(new THREE.BufferGeometry())
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    const m = this.track(new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false }))
    this.scene.add(new THREE.Points(g, m))
  }

  buildEarth (texSize) {
    const tex = makeEarthTextures(texSize)
    Object.values(tex).forEach(t => this.track(t))
    this.earthGroup = new THREE.Group()
    this.earthGroup.rotation.z = THREE.MathUtils.degToRad(23.4)
    this.scene.add(this.earthGroup)

    const geo = this.track(new THREE.SphereGeometry(EARTH_R, 128, 96))
    this.earthMat = this.track(new THREE.ShaderMaterial({
      uniforms: {
        dayMap: { value: tex.day }, nightMap: { value: tex.night },
        sunDir: { value: SUN_DIR.clone() }, whisper: { value: 0 }, time: { value: 0 }
      },
      vertexShader: earthVert, fragmentShader: earthFrag
    }))
    this.earth = new THREE.Mesh(geo, this.earthMat)
    this.earthGroup.add(this.earth)

    const cGeo = this.track(new THREE.SphereGeometry(EARTH_R * 1.012, 96, 64))
    const cMat = this.track(new THREE.MeshStandardMaterial({ map: tex.clouds, transparent: true, depthWrite: false, roughness: 1 }))
    this.clouds = new THREE.Mesh(cGeo, cMat)
    this.earthGroup.add(this.clouds)

    const aGeo = this.track(new THREE.SphereGeometry(EARTH_R * 1.1, 64, 48))
    this.atmoMat = this.track(new THREE.ShaderMaterial({
      uniforms: { color: { value: new THREE.Color(0x4aa8ff) }, strength: { value: 2.2 } },
      vertexShader: atmoVert, fragmentShader: atmoFrag,
      side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
    }))
    this.scene.add(new THREE.Mesh(aGeo, this.atmoMat))
  }

  buildMoon () {
    const t = this.track(makeMoonTexture(256))
    const g = this.track(new THREE.SphereGeometry(0.8, 48, 32))
    const m = this.track(new THREE.MeshStandardMaterial({ map: t, roughness: 1 }))
    this.moon = new THREE.Mesh(g, m)
    this.scene.add(this.moon)
  }

  sprite (color, scale, opacity = 1) {
    const m = this.track(new THREE.SpriteMaterial({ map: this.glow, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }))
    const s = new THREE.Sprite(m)
    s.scale.setScalar(scale)
    return s
  }

  buildSun () {
    const s = this.sprite(0xfff1d0, 90)
    s.position.copy(SUN_DIR).multiplyScalar(700)
    this.scene.add(s)
  }

  buildMorena () {
    this.morena = new THREE.Group()
    this.morena.position.copy(MORENA_POS)
    this.morena.add(this.sprite(0xbfd8ff, 22), this.sprite(0x7aa6ff, 60, 0.35))
    this.beams = new THREE.Group()
    this.beams.rotation.z = 0.5
    const bGeo = this.track(new THREE.ConeGeometry(2.2, 120, 24, 1, true))
    const bMat = this.track(new THREE.MeshBasicMaterial({ color: 0x8fb8ff, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }))
    const b1 = new THREE.Mesh(bGeo, bMat); b1.position.y = 60; b1.rotation.x = Math.PI
    const b2 = new THREE.Mesh(bGeo, bMat); b2.position.y = -60
    const axis = new THREE.Group(); axis.add(b1, b2); axis.rotation.x = 1.1
    this.beams.add(axis)
    this.morena.add(this.beams)
    this.scene.add(this.morena)
  }

  buildFleet () {
    this.fleet = new THREE.Group()
    const geo = this.track(new THREE.ConeGeometry(0.09, 0.42, 5))
    geo.rotateX(Math.PI / 2)
    const mat = this.track(new THREE.MeshBasicMaterial({ color: 0xff6b3d }))
    this.fleetMesh = new THREE.InstancedMesh(geo, mat, FLEET_COUNT)
    this.fleetOffsets = []
    const dummy = new THREE.Object3D()
    for (let i = 0; i < FLEET_COUNT; i++) {
      const o = new THREE.Vector3().randomDirection().multiplyScalar(Math.cbrt(Math.random()) * 2.2)
      o.z *= 2.2
      this.fleetOffsets.push(o)
      dummy.position.copy(o); dummy.updateMatrix()
      this.fleetMesh.setMatrixAt(i, dummy.matrix)
    }
    this.fleet.add(this.fleetMesh)
    this.fleetGlow = this.sprite(0xff7a4a, 26, 0.6)
    this.fleet.add(this.fleetGlow)
    this.scene.add(this.fleet)

    const lineGeo = this.track(new THREE.BufferGeometry().setFromPoints([MORENA_POS, MORENA_POS]))
    const lineMat = this.track(new THREE.LineDashedMaterial({ color: 0xff7a4a, dashSize: 4, gapSize: 6, transparent: true, opacity: 0.35 }))
    this.trail = new THREE.Line(lineGeo, lineMat)
    this.scene.add(this.trail)
  }

  buildWhisper (n) {
    const pos = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      const r = EARTH_R * (1.25 + Math.random() * 0.7)
      const y = (Math.random() - 0.5) * 2.2 * Math.random()
      pos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3)
    }
    const g = this.track(new THREE.BufferGeometry())
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    this.whisperMat = this.track(new THREE.PointsMaterial({ color: 0x5bffa0, size: 0.06, map: this.glow, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))
    this.whisper = new THREE.Points(g, this.whisperMat)
    this.whisper.rotation.x = 0.3
    this.scene.add(this.whisper)
  }

  // The Shadow — a cold dust filament wrapped around the solar system.
  buildShadow (n) {
    const pos = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const t = Math.random() * Math.PI * 1.4 - 0.2
      const r = 120 + Math.sin(t * 3) * 14
      const spread = 10 + Math.random() * 22
      pos.set([
        Math.cos(t) * r + (Math.random() - 0.5) * spread,
        Math.sin(t * 2) * 18 + (Math.random() - 0.5) * spread * 0.6,
        Math.sin(t) * r * -1 + (Math.random() - 0.5) * spread
      ], i * 3)
    }
    const g = this.track(new THREE.BufferGeometry())
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    this.shadowMat = this.track(new THREE.PointsMaterial({ color: 0x8a6cff, size: 5, map: this.glow, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))
    this.shadow = new THREE.Points(g, this.shadowMat)
    this.shadow.rotation.y = -0.9
    this.scene.add(this.shadow)
  }

  buildBeacon () {
    this.beaconMat = this.track(new THREE.MeshBasicMaterial({ color: 0x7fd1ff, transparent: true, opacity: 0.9 }))
    this.beacon = new THREE.Mesh(this.track(new THREE.BufferGeometry()), this.beaconMat)
    this.beacon.rotation.set(1.2, 0.3, 0)
    this.beaconPulse = this.sprite(0x7fd1ff, 1, 0)
    this.scene.add(this.beacon, this.beaconPulse)
    this.beaconArc = -1
  }

  buildOrbiters () {
    const arkGeo = this.track(new THREE.CapsuleGeometry(0.08, 0.45, 4, 8))
    const arkMat = this.track(new THREE.MeshStandardMaterial({ color: 0xdfe8f5, metalness: 0.6, roughness: 0.35, emissive: 0x223344 }))
    this.arks = new THREE.InstancedMesh(arkGeo, arkMat, 6)
    this.arks.count = 0
    const shGeo = this.track(new THREE.TetrahedronGeometry(0.09))
    const shMat = this.track(new THREE.MeshStandardMaterial({ color: 0x9fb4c8, metalness: 0.8, roughness: 0.3, emissive: 0x0d2a3a }))
    this.shields = new THREE.InstancedMesh(shGeo, shMat, 36)
    this.shields.count = 0
    this.scene.add(this.arks, this.shields)
  }

  // ───────── state → visuals ─────────
  update (p) {
    Object.assign(this.params, p)
    const P = this.params
    this.controls.autoRotate = !!P.motion

    // Fleet travels from Morena toward Earth; the last stretch feels fast.
    const t = Math.pow(Math.min(1, Math.max(0, P.fleetProgress)), 2.2)
    this.fleetTarget = MORENA_POS.clone().lerp(FLEET_END, t)
    this.fleet.visible = P.fleetProgress > 0.02

    // Whisper and Dawn tint the planet.
    this.whisperMat.opacity = P.whisper ? 0.15 + (P.exposure / 100) * 0.75 : 0
    this.earthMat.uniforms.whisper.value = P.whisper ? Math.min(1, P.exposure / 80) : 0
    this.atmoMat.uniforms.color.value.set(0x4aa8ff).lerp(new THREE.Color(0xffb35c), P.dawn / 120)
    this.shadowTarget = P.shadow ? 0.12 : 0

    // Beacon: a ring that closes stage by stage.
    const arc = Math.min(1, P.beacon / P.beaconStages)
    if (arc !== this.beaconArc) {
      this.beaconArc = arc
      this.beacon.geometry.dispose()
      this.beacon.geometry = arc > 0
        ? new THREE.TorusGeometry(EARTH_R * 2.1, 0.035, 8, 160, Math.PI * 2 * arc)
        : new THREE.BufferGeometry()
    }

    this.arks.count = Math.min(6, P.ark)
    this.shields.count = Math.min(36, P.shield * 6)
  }

  // ───────── loop ─────────
  loop (ts) {
    this.raf = requestAnimationFrame(this.loop)
    if (document.hidden) return
    this.timer.update(ts)
    const dt = Math.min(0.05, this.timer.getDelta())
    const time = this.timer.getElapsed()

    this.earth.rotation.y += dt * 0.05
    this.clouds.rotation.y += dt * 0.062
    this.earthMat.uniforms.time.value = time
    this.moon.position.set(Math.cos(time * 0.04) * 11, Math.sin(time * 0.04) * 1.2, Math.sin(time * 0.04) * 11)
    this.beams.rotation.y += dt * 2.1
    this.whisper.rotation.y -= dt * 0.12

    if (this.fleetTarget) {
      this.fleet.position.lerp(this.fleetTarget, 1 - Math.exp(-dt * 1.5))
      this.fleet.lookAt(0, 0, 0)
      this.fleetGlow.material.opacity = 0.4 + Math.sin(time * 2) * 0.15
      const pts = [MORENA_POS, this.fleet.position]
      this.trail.geometry.setFromPoints(pts)
      this.trail.computeLineDistances()
    }

    this.shadowMat.opacity += ((this.shadowTarget || 0) - this.shadowMat.opacity) * Math.min(1, dt * 0.8)
    this.shadow.visible = this.shadowMat.opacity > 0.002

    const full = this.beaconArc >= 1
    this.beaconMat.opacity = full ? 0.6 + Math.sin(time * 3) * 0.4 : 0.85
    this.beaconPulse.material.opacity = full ? Math.max(0, Math.sin(time * 1.2)) * 0.35 : 0
    this.beaconPulse.scale.setScalar(full ? 8 + (time * 6) % 20 : 1)
    this.beacon.rotation.z += dt * 0.08

    const dummy = this._dummy || (this._dummy = new THREE.Object3D())
    for (let i = 0; i < this.arks.count; i++) {
      const a = time * 0.15 + (i / 6) * Math.PI * 2
      dummy.position.set(Math.cos(a) * 5.2, Math.sin(a * 0.5) * 0.4, Math.sin(a) * 5.2)
      dummy.rotation.set(0, -a, Math.PI / 2)
      dummy.updateMatrix(); this.arks.setMatrixAt(i, dummy.matrix)
    }
    this.arks.instanceMatrix.needsUpdate = true
    for (let i = 0; i < this.shields.count; i++) {
      const a = time * 0.08 + (i / 36) * Math.PI * 2
      const r = 7.2 + (i % 3) * 0.25
      dummy.position.set(Math.cos(a) * r, ((i % 5) - 2) * 0.12, Math.sin(a) * r)
      dummy.rotation.set(time + i, time * 0.5, 0)
      dummy.updateMatrix(); this.shields.setMatrixAt(i, dummy.matrix)
    }
    this.shields.instanceMatrix.needsUpdate = true

    this.controls.update()
    this.renderer.render(this.scene, this.camera)
  }

  resize () {
    const w = this.container.clientWidth || 1
    const h = this.container.clientHeight || 1
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }

  /** Smoothly frame the fleet (used by the HUD "look" button). */
  focusFleet () {
    const dir = this.fleet.position.clone().normalize()
    this.camera.position.copy(dir.multiplyScalar(-18).add(new THREE.Vector3(0, 6, 0)))
  }

  dispose () {
    cancelAnimationFrame(this.raf)
    this.resizeObserver.disconnect()
    this.timer.dispose()
    this.controls.dispose()
    this.beacon.geometry.dispose()
    this.trail.geometry.dispose()
    this.fleetMesh.dispose(); this.arks.dispose(); this.shields.dispose()
    this.disposables.forEach(d => d.dispose && d.dispose())
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
