// Shared post-processing: bloom + a final "lens" pass with film grain,
// chromatic aberration (the Whisper's glitch) and a soft vignette.
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

const LensShader = {
  uniforms: {
    tDiffuse: { value: null },
    time: { value: 0 },
    grain: { value: 0.035 },
    aberration: { value: 0.0 },
    vignette: { value: 0.35 },
    glitch: { value: 0.0 }
  },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main () { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse;
    uniform float time, grain, aberration, vignette, glitch;
    varying vec2 vUv;
    float rnd (vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main () {
      vec2 uv = vUv;
      // the Whisper: occasional horizontal tears
      float band = step(0.985, rnd(vec2(floor(uv.y * 60.0), floor(time * 6.0))));
      uv.x += band * glitch * (rnd(vec2(time, uv.y)) - 0.5) * 0.06;
      vec2 dir = (uv - 0.5) * (aberration + glitch * 0.012);
      vec4 c = texture2D(tDiffuse, uv);
      c.r = texture2D(tDiffuse, uv + dir).r;
      c.b = texture2D(tDiffuse, uv - dir).b;
      c.rgb += (rnd(uv * 1000.0 + time) - 0.5) * grain;
      float v = smoothstep(0.9, 0.25, length(uv - 0.5));
      c.rgb *= mix(1.0, v, vignette);
      gl_FragColor = c;
    }`
}

export function createPostFX (renderer, scene, camera, { bloom = 0.9, radius = 0.6, threshold = 0.72 } = {}) {
  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 256), bloom, radius, threshold)
  composer.addPass(bloomPass)
  // Output (tone map + sRGB) first, so grain and vignette work on display values.
  composer.addPass(new OutputPass())
  const lens = new ShaderPass(LensShader)
  composer.addPass(lens)
  return {
    composer,
    bloom: bloomPass,
    lens,
    setSize (w, h) { composer.setSize(w, h); bloomPass.setSize(w, h) },
    render (time) { lens.uniforms.time.value = time; composer.render() },
    dispose () { composer.dispose(); bloomPass.dispose() }
  }
}
