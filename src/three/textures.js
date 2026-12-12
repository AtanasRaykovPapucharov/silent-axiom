// Procedural textures — no external image assets needed.
import * as THREE from 'three'

// ───── 3D value noise (seamless on a sphere) ─────
function hash3 (x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0
  h = (h ^ (h >>> 13)) * 1274126177
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}
const smooth = t => t * t * (3 - 2 * t)
const lerp = (a, b, t) => a + (b - a) * t

function noise3 (x, y, z) {
  const xi = Math.floor(x); const yi = Math.floor(y); const zi = Math.floor(z)
  const xf = smooth(x - xi); const yf = smooth(y - yi); const zf = smooth(z - zi)
  const c000 = hash3(xi, yi, zi); const c100 = hash3(xi + 1, yi, zi)
  const c010 = hash3(xi, yi + 1, zi); const c110 = hash3(xi + 1, yi + 1, zi)
  const c001 = hash3(xi, yi, zi + 1); const c101 = hash3(xi + 1, yi, zi + 1)
  const c011 = hash3(xi, yi + 1, zi + 1); const c111 = hash3(xi + 1, yi + 1, zi + 1)
  return lerp(
    lerp(lerp(c000, c100, xf), lerp(c010, c110, xf), yf),
    lerp(lerp(c001, c101, xf), lerp(c011, c111, xf), yf),
    zf
  )
}

function fbm (x, y, z, oct = 5) {
  let a = 0.5; let f = 1; let sum = 0; let norm = 0
  for (let i = 0; i < oct; i++) {
    sum += a * noise3(x * f, y * f, z * f)
    norm += a; a *= 0.5; f *= 2.03
  }
  return sum / norm
}

function canvas (w, h) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  return c
}

function toTexture (c, srgb = true) {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

const mix = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)]

/** Earth: day colour map, night lights map and cloud alpha map. */
export function makeEarthTextures (w = 1024) {
  const h = w / 2
  const day = canvas(w, h); const night = canvas(w, h); const clouds = canvas(w, h)
  const dctx = day.getContext('2d'); const nctx = night.getContext('2d'); const cctx = clouds.getContext('2d')
  const dImg = dctx.createImageData(w, h); const nImg = nctx.createImageData(w, h); const cImg = cctx.createImageData(w, h)

  const deep = [8, 24, 52]; const shallow = [22, 78, 118]
  const lowland = [44, 86, 52]; const dry = [150, 128, 86]; const high = [120, 112, 98]; const ice = [235, 240, 245]

  for (let y = 0; y < h; y++) {
    const lat = (y / h) * Math.PI - Math.PI / 2
    const cl = Math.cos(lat); const sl = Math.sin(lat)
    for (let x = 0; x < w; x++) {
      const lon = (x / w) * Math.PI * 2
      const px = cl * Math.cos(lon); const py = sl; const pz = cl * Math.sin(lon)
      const e = fbm(px * 1.6 + 11, py * 1.6 + 3, pz * 1.6 + 7, 6)
      const m = fbm(px * 2.5 + 40, py * 2.5, pz * 2.5 + 9, 4)
      const i = (y * w + x) * 4
      let col
      const sea = 0.52
      if (e < sea) {
        col = mix(deep, shallow, Math.pow(e / sea, 3))
      } else {
        const t = (e - sea) / (1 - sea)
        col = mix(lowland, dry, smooth(Math.min(1, Math.max(0, (0.55 - m) * 3))))
        if (t > 0.35) col = mix(col, high, Math.min(1, (t - 0.35) * 2.5))
        // night lights: clustered on habitable land
        const region = fbm(px * 5 + 3, py * 5, pz * 5, 2)
        const spark = noise3(px * 140, py * 140, pz * 140)
        const v = t < 0.45 && region > 0.5 && spark > 0.8 ? Math.min(255, (spark - 0.8) * 1600 * (region - 0.4)) : 0
        nImg.data[i] = v; nImg.data[i + 1] = v; nImg.data[i + 2] = v
      }
      const polar = Math.abs(lat) / (Math.PI / 2)
      if (polar > 0.82 + (e - 0.5) * 0.2) col = ice
      dImg.data[i] = col[0]; dImg.data[i + 1] = col[1]; dImg.data[i + 2] = col[2]; dImg.data[i + 3] = 255
      nImg.data[i + 3] = 255

      const c = fbm(px * 3 + 100, py * 5, pz * 3 - 50, 5)
      const a = Math.max(0, Math.min(1, (c - 0.5) * 3.2))
      cImg.data[i] = 255; cImg.data[i + 1] = 255; cImg.data[i + 2] = 255; cImg.data[i + 3] = a * 210
    }
  }
  dctx.putImageData(dImg, 0, 0); nctx.putImageData(nImg, 0, 0); cctx.putImageData(cImg, 0, 0)
  return { day: toTexture(day), night: toTexture(night), clouds: toTexture(clouds) }
}

export function makeMoonTexture (w = 256) {
  const h = w / 2
  const c = canvas(w, h); const ctx = c.getContext('2d'); const img = ctx.createImageData(w, h)
  for (let y = 0; y < h; y++) {
    const lat = (y / h) * Math.PI - Math.PI / 2
    for (let x = 0; x < w; x++) {
      const lon = (x / w) * Math.PI * 2
      const px = Math.cos(lat) * Math.cos(lon); const py = Math.sin(lat); const pz = Math.cos(lat) * Math.sin(lon)
      const n = fbm(px * 4, py * 4, pz * 4, 5)
      const v = 90 + n * 120
      const i = (y * w + x) * 4
      img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v * 0.97; img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return toTexture(c)
}

/** Soft round glow for sprites and points. */
export function makeGlowTexture (inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const c = canvas(128, 128); const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, inner)
  g.addColorStop(0.25, inner.replace(/[\d.]+\)$/, '0.45)'))
  g.addColorStop(1, outer)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return toTexture(c)
}

/** Rocky planet texture between two colours (Mars, the Choir's world). */
export function makeTintedTexture (w = 256, light = [200, 200, 200], dark = [80, 80, 80]) {
  const h = w / 2
  const c = canvas(w, h); const ctx = c.getContext('2d'); const img = ctx.createImageData(w, h)
  for (let y = 0; y < h; y++) {
    const lat = (y / h) * Math.PI - Math.PI / 2
    for (let x = 0; x < w; x++) {
      const lon = (x / w) * Math.PI * 2
      const px = Math.cos(lat) * Math.cos(lon); const py = Math.sin(lat); const pz = Math.cos(lat) * Math.sin(lon)
      const n = fbm(px * 3 + 5, py * 3, pz * 3 - 2, 5)
      const col = mix(dark, light, Math.min(1, Math.max(0, (n - 0.3) * 2)))
      const i = (y * w + x) * 4
      img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return toTexture(c)
}

/** Banded gas-giant texture (Saturn). */
export function makeBandsTexture (w = 512) {
  const h = w / 2
  const c = canvas(w, h); const ctx = c.getContext('2d'); const img = ctx.createImageData(w, h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const lon = (x / w) * Math.PI * 2
      const v = y / h
      const n = fbm(Math.cos(lon) * 2, v * 22, Math.sin(lon) * 2, 4)
      const band = 0.5 + 0.5 * Math.sin(v * 40 + n * 6)
      const col = mix([150, 120, 80], [235, 214, 170], band * 0.8 + n * 0.2)
      const i = (y * w + x) * 4
      img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return toTexture(c)
}

/** Radial ring alpha strip (Saturn's rings) — u runs inner → outer edge. */
export function makeRingTexture (w = 512) {
  const c = canvas(w, 8); const ctx = c.getContext('2d'); const img = ctx.createImageData(w, 8)
  for (let x = 0; x < w; x++) {
    const u = x / w
    const gaps = 0.55 + 0.45 * Math.sin(u * 90) * Math.sin(u * 23 + 1)
    const a = Math.max(0, Math.min(1, gaps * (u > 0.62 && u < 0.66 ? 0.08 : 1) * (0.4 + 0.6 * Math.sin(u * Math.PI))))
    const shade = 170 + 60 * Math.sin(u * 37)
    for (let y = 0; y < 8; y++) {
      const i = (y * w + x) * 4
      img.data[i] = shade; img.data[i + 1] = shade * 0.92; img.data[i + 2] = shade * 0.8; img.data[i + 3] = a * 230
    }
  }
  ctx.putImageData(img, 0, 0)
  return toTexture(c)
}
