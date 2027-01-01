import * as THREE from 'three'
import { EffectRing, effectBuffer } from './effectRing.ts'

/**
 * Blood as sheets instead of dots: a torn fan that leaves an entry or exit wound,
 * the splash it makes on the ground, the streak a sliding body drags behind it.
 *
 * Everything lives in one instanced draw. A sheet is written once, when it is
 * thrown; flight, tearing, landing and drying all run in the vertex and fragment
 * shader from its age. Nothing is uploaded or stepped for sheets already in the
 * world, and the ring buffer reuses the oldest.
 */

const TILE = 128
const COLUMNS = 4
/** Order of the tiles in the atlas. */
export const SHEET = { fan: 0, splat: 1, skid: 2, pool: 3 } as const
export type Sheet = keyof typeof SHEET

/** Small, fixed generator so the atlas never depends on the run. */
function noise(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** A height field per tile: soft drops are added together and the shader cuts the shore. */
export function atlas() {
  const width = TILE * COLUMNS
  const field = new Float32Array(width * TILE)
  // u runs across, v runs along the direction of travel; both 0..1 within a tile.
  const drop = (tile: number, u: number, v: number, ru: number, rv = ru, weight = 1) => {
    const x0 = Math.max(0, Math.floor((u - ru) * TILE)),
      x1 = Math.min(TILE - 1, Math.ceil((u + ru) * TILE))
    const y0 = Math.max(0, Math.floor((v - rv) * TILE)),
      y1 = Math.min(TILE - 1, Math.ceil((v + rv) * TILE))
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const dx = ((x + 0.5) / TILE - u) / ru,
          dy = ((y + 0.5) / TILE - v) / rv
        const d = dx * dx + dy * dy
        if (d < 1) field[y * width + tile * TILE + x] += weight * (1 - d) * (1 - d)
      }
  }
  let r = noise(71)
  // Fan: a dense throat that tears into ligaments, beads and then a mist of drops.
  for (let i = 0; i < 9; i++) {
    const side = (i / 8 - 0.5) * 2 + (r() - 0.5) * 0.24
    const reach = 0.2 + r() * r() * 0.62 - Math.abs(side) * 0.08
    const steps = 22
    for (let k = 0; k < steps; k++) {
      const t = (k / steps) * reach
      const spread = side * (0.014 + 0.43 * t) + Math.sin(t * 13 + i * 2.1) * 0.014
      // Ligaments pinch before they part, so the threads never read as brush strokes.
      const pinch = 0.55 + 0.45 * Math.sin(t * (26 + i * 3) + i)
      const thick = (0.052 - 0.036 * (t / reach)) * pinch * Math.min(1, .34 + t * 9)
      if (thick > 0.009) drop(0, 0.5 + spread, 0.05 + t, thick, thick * 1.7, 0.8)
    }
    drop(0, 0.5 + side * (0.06 + 0.4 * reach), 0.08 + reach, 0.02 + r() * 0.02, 0.03 + r() * 0.03, 1.5)
  }
  for (let i = 0; i < 120; i++) {
    const v = 0.16 + 0.8 * Math.pow(r(), 0.72)
    const lean = (r() + r() - 1) * 0.92
    const s = 0.006 + r() * r() * r() * 0.034
    drop(0, 0.5 + lean * (0.06 + 0.46 * v), v, s, s * (1.2 + r() * 2.2), 1.6)
  }
  // Splat: a torn heart with fingers and satellites.
  r = noise(5)
  for (let i = 0; i < 26; i++) {
    const a = r() * 6.283,
      d = r() * 0.13
    drop(1, 0.5 + Math.cos(a) * d, 0.5 + Math.sin(a) * d, 0.07 + r() * 0.07, undefined, 0.6)
  }
  for (let i = 0; i < 17; i++) {
    const a = (i / 17) * 6.283 + (r() - 0.5) * 0.3
    const reach = 0.2 + r() * 0.25
    for (let k = 0; k < 14; k++) {
      const t = 0.12 + (k / 14) * (reach - 0.1)
      drop(1, 0.5 + Math.cos(a) * t, 0.5 + Math.sin(a) * t, 0.03 - 0.02 * (k / 14), undefined, 0.8)
    }
    const s = 0.016 + r() * 0.018
    drop(1, 0.5 + Math.cos(a) * reach, 0.5 + Math.sin(a) * reach, s, undefined, 1.7)
  }
  for (let i = 0; i < 38; i++) {
    const a = r() * 6.283,
      d = 0.24 + r() * 0.23
    drop(1, 0.5 + Math.cos(a) * d, 0.5 + Math.sin(a) * d, 0.006 + r() * 0.011, undefined, 1.8)
  }
  // Skid: parallel streaks with dry gaps. It tiles along v so segments join up.
  r = noise(23)
  for (let i = 0; i < 15; i++) {
    const u = 0.17 + (i / 14) * 0.66 + (r() - 0.5) * 0.04
    // The part carrying the body weight smears together. The edges break
    // into threads, with gaps at different points along the slide.
    const pressure = 1 - Math.abs(u - .5) * 2.8
    const wide = .022 + r() * .028 + .046 * pressure
    const phase = r() * 6.283
    const wet = 0.45 + r() * 0.5
    for (let k = -2; k < 34; k++) {
      const v = k / 32
      const pulse = .65 + .35 * Math.sin(v * 6.283 * (1 + (i % 3)) + phase)
      const track = u + Math.sin(v * 6.283 + phase) * .026
      drop(2, track, v, wide * pulse, .062, wet * (.3 + .46 * pressure) * (.44 + .56 * pulse))
    }
  }
  // Pool: one body of blood with a slow, lobed shore.
  r = noise(91)
  for (let i = 0; i < 34; i++) {
    const a = r() * 6.283,
      d = Math.sqrt(r()) * 0.25
    drop(3, 0.5 + Math.cos(a) * d, 0.5 + Math.sin(a) * d * 0.92, 0.1 + r() * 0.09, undefined, 0.5)
  }
  for (let i = 0; i < 16; i++) {
    const a = r() * 6.283, d = .29 + r() * .16
    drop(3, .5 + Math.cos(a) * d, .5 + Math.sin(a) * d, .01 + r() * .037, undefined, 1.2)
  }
  const data = new Uint8Array(field.length)
  for (let i = 0; i < field.length; i++) data[i] = Math.round(255 * (1 - Math.exp(-field[i]! * 0.9)))
  return { data, width, height: TILE }
}

const vertex = /* glsl */ `
attribute vec4 place;   // x, height, z, birth
attribute vec4 throwBy; // direction x, z, climb, tile
attribute vec4 sheet;   // width, length, life, flight (0 on the ground)
attribute vec4 tone;    // colour, seed
uniform float now;
varying vec2 vUv;
varying vec4 vTone;
varying vec3 vAge;      // age share, cast curvature (0 on ground), thickness of the sheet
varying vec3 vEye;
#include <fog_pars_vertex>
void main() {
  float age = now - place.w;
  float share = age / max(.001, sheet.z);
  vTone = tone;
  vEye = vec3(0.,1.,0.);
  if (sheet.z <= 0. || age < 0. || share >= 1.) {
    gl_Position = vec4(0., 0., 2., 1.);
    vUv = vec2(0.);
    vAge = vec3(1.);
    return;
  }
  float mirror = fract(tone.w * 7.31) > .5 ? 1. : -1.;
  vUv = vec2((throwBy.w + .5 + position.x * mirror * .985) / ${COLUMNS}., clamp(position.y, .004, .996));
  // write() normalises the ground axis once per impact.
  vec3 along = vec3(throwBy.x, 0., throwBy.y);
  vec3 world;
  float arcShape = 0.;
  if (sheet.w > 0.) {
    // In the air: shoots out fast, stalls, and sags under its own weight.
    float rest = max(0., 1. - share * 1.25);
    float out_ = 1. - rest * rest * rest;
    // Curl as the leading beads separate. Keep the centre of each jet
    // distinct even in a burst that shares a single point of impact.
    arcShape = 1. + (tone.w - .5) * (.22 + .76 * out_);
    vTone.w += .13 * out_;
    vec3 dir = normalize(along + vec3(0., throwBy.z, 0.));
    float reach = sheet.y * (.22 + .78 * out_);
    vec3 origin = place.xyz + dir * sheet.y * .34 * out_ * share;
    vec3 at = origin + dir * reach * position.y;
    at.y -= sheet.w * share * share * (.25 + position.y);
    vEye = normalize(cameraPosition - at);
    vec3 across = cross(dir, vEye);
    across = dot(across,across) < .001 ? vec3(along.z, 0., -along.x) : normalize(across);
    world = at + across * position.x * sheet.x * (.4 + .6 * out_) * (.55 + .45 * position.y);
    world.y = max(world.y, .05);
  } else {
    // On the ground: hits, then creeps outwards a little as it soaks in.
    float creep = throwBy.w == 3. ? 2.8 : 20.;
    float spread = 1. - .40 * exp(-age * creep) + .09 * min(1., age * .48);

    vec3 across = vec3(along.z, 0., -along.x);
    float l = throwBy.w == 0. ? position.y : position.y - .5;
    world = place.xyz + along * l * sheet.y * (throwBy.w == 2. ? 1. : spread) + across * position.x * sheet.x * spread;
    vEye = normalize(cameraPosition - world);
    // Tiny, fast ripples settle before drying. Keep the long-lived stain still.
    vTone.w += .11 * (1. - clamp(age * 2.6, 0., 1.)) * throwBy.z;
  }
  vAge = vec3(share, arcShape, throwBy.z);
  vec4 mvPosition = viewMatrix * vec4(world, 1.);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`
const fragment = /* glsl */ `
uniform sampler2D map;
uniform float ambient;
varying vec2 vUv;
varying vec4 vTone;
varying vec3 vAge;
varying vec3 vEye;
#include <common>
#include <fog_pars_fragment>
void main() {
  float flying = step(.001, vAge.y);
  vec2 uv = vec2(fract(vUv.x * ${COLUMNS}.), vUv.y);
  // Bend in tile space, pinned on all four sides. The atlas still takes
  // one sample, and the same two triangles carry both sheet and droplets.
  float bend = mix((vTone.w - .5) * .72, vAge.y - 1., flying) * uv.y * (1. - uv.y) * uv.x * (1. - uv.x);
  float h = texture2D(map, vUv + vec2(.52 * bend, 0.)).r;
  // A drag mark thins out at both ends, streak by streak, instead of stopping like a plank.
  float skid = step(2., vUv.x * ${COLUMNS}.) * (1. - step(3., vUv.x * ${COLUMNS}.)) * (1. - flying);
  float ends = min(uv.y, 1. - uv.y) + (h - .5) * .12 - .12 * abs(uv.x - .5);
  h *= mix(1., smoothstep(-.005, .17, ends), skid);
  // The shore walks inwards: a sheet in the air tears to drops, a stain dries from its thin edge.
  float cut = mix(.1 + .74 * smoothstep(.62, 1., vAge.x), .13 + .78 * vAge.x * vAge.x, flying);
  // Soften the shoreline over a partial pixel when the camera recedes.
  // This keeps the thin beads from blinking between texels on a phone.
  vec2 slope = vec2(dFdx(h), dFdy(h));
  float aa = min(.09, .18 * (abs(slope.x) + abs(slope.y)));
  float body = smoothstep(cut - aa, cut + .085 + aa, h);
  if (body < .02) discard;
  float depth = smoothstep(cut, cut + .62, h);
  float load = clamp(vAge.z, 0., 1.) * (1. - flying);
  float dry = smoothstep(.1 + load * .24, .93, vAge.x) * (1. - flying);
  float wet = (1. - dry) * smoothstep(.05, .43, depth);
  // A sky reflection broken by ripples, and a narrower glint around the meniscus.
  float phase = uv.x * 14. + uv.y * 19. + vTone.w * 24.;
  float ripple = sin(phase + sin(uv.y * 14.)) * .11;
  vec3 bump = normalize(vec3(-slope * 3.8 + vec2(ripple, -.6*ripple), 1.));
  vec3 key = normalize(vec3(vec2(-.18, .24) + vEye.xz * .19, 1.));
  float glint = pow(max(0., dot(bump,key)), 64.);
  float band = abs(uv.y + .27 * uv.x - .63 + ripple * .63 + vEye.z * .16 + .14 * (1.-depth));
  float glintLine = (1. - smoothstep(.003,.036,band)) * (.5 + 4.4 * ripple);
  vec3 tint = vTone.rgb * mix(.71, .29, depth) * (1. - .6 * load) * (1. - .54 * dry);
  float gloss = wet * (.09 * glint + .18 * glintLine + .013 * load);
  // Dust, char and stone thrown by blasts stay matte.
  float fluid = max(step(vTone.g * 2.6, vTone.r), step(vTone.r * 1.5, vTone.g));
  tint = (tint + vec3(1.,.88,.82) * gloss * fluid) * ambient;
  gl_FragColor = vec4(tint, body * mix(.92, .96, flying) * (1. - .48 * smoothstep(.78, 1., vAge.x)));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`

export class Gore {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>
  /** How many sheets one tick may still throw. */
  budget = 0
  private readonly size: number
  private readonly buffer: ReturnType<typeof effectBuffer>
  private readonly map: THREE.DataTexture
  private readonly sheets: EffectRing
  private clock = 0
  private until = 0
  // Separate ring for small landings. They never evict a large pool or a fresh cut.
  private readonly drops: EffectRing
  private readonly depth = new Float32Array(128 * 128)
  private readonly stamp = new Float32Array(128 * 128)
  private readonly cells = new Int32Array(128 * 128)

  constructor(size = 320) {
    this.size = size
    this.sheets = new EffectRing(size)
    this.drops = new EffectRing(size * 6, size)
    const { data, width, height } = atlas()
    this.map = new THREE.DataTexture(data, width, height, THREE.RedFormat)
    this.map.minFilter = THREE.LinearMipmapLinearFilter
    this.map.magFilter = THREE.LinearFilter
    this.map.generateMipmaps = true
    this.map.anisotropy = 2
    this.map.needsUpdate = true
    const geometry = new THREE.InstancedBufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3),
    )
    geometry.setIndex([0, 1, 2, 0, 2, 3])
    this.buffer = effectBuffer(geometry, size * 7, ['place', 'throwBy', 'sheet', 'tone'], this.sheets, this.drops)
    geometry.instanceCount = 0
    const material = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([
        THREE.UniformsLib.fog,
        { now: { value: 0 }, ambient: { value: 1 }, map: { value: null } },
      ]),
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      forceSinglePass: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
    material.uniforms.map!.value = this.map
    this.mesh = new THREE.Mesh(geometry, material)
    this.mesh.name = 'Blood'
    this.mesh.frustumCulled = false
    this.mesh.visible = false
    this.mesh.renderOrder = 1
  }

  /** How many sheets are in the world, dry ones included. */
  get count() {
    return this.sheets.live + this.drops.live
  }

  private write(
    kind: Sheet,
    x: number,
    height: number,
    y: number,
    dx: number,
    dy: number,
    climb: number,
    width: number,
    length: number,
    life: number,
    flight: number,
    color: THREE.Color,
    delay: number,
    drop = false,
  ) {
    const i = (drop ? this.drops : this.sheets).take()
    const [place, thrown, sheet, tone] = this.buffer.rows
    const birth = this.clock + delay
    place!.setXYZW(i, x, height, y, birth)
    const l = Math.hypot(dx, dy) || 1
    thrown!.setXYZW(i, l === 1 && !dx && !dy ? 1 : dx / l, dy / l, climb, SHEET[kind])
    sheet!.setXYZW(i, width, length, life, flight)
    tone!.setXYZW(i, color.r, color.g, color.b, Math.random())
    this.until = Math.max(this.until, birth + life)
  }

  // Concentration at the contact point, evaluated only on impact. The full key
  // distinguishes different patches which happen to hit the same hash bucket.
  private deposit(x: number, z: number, volume: number) {
    const a = Math.round(x * 1.6),
      b = Math.round(z * 1.6)
    const key = (a << 16) | (b & 65535)
    const i = ((a & 127) << 7) | (b & 127)
    const last = this.cells[i] === key ? this.depth[i]! * Math.max(0, 1 - (this.clock - this.stamp[i]!) / 11) : 0
    this.stamp[i] = this.clock
    this.cells[i] = key
    this.depth[i] = Math.min(1, last + volume)
    return this.depth[i]!
  }

  land(x: number, y: number, dx: number, dy: number, size: number, color: THREE.Color, delay = 0) {
    const skid = Math.min(1.7, Math.hypot(dx, dy) * 0.12)
    const amount = this.deposit(x, y, size * 0.63)
    // A fast bead skips forward from first touch. Slow drips spread around
    // that touch. Both use a single slot in the secondary landing ring.
    const skips = skid > .54
    this.write(
      skips ? 'fan' : 'splat',
      x,
      0.029,
      y,
      dx,
      dy,
      amount,
      size * (skips ? 2.44 : 2.9),
      size * (3.6 + skid * 3),
      7 + Math.random() * 4,
      0,
      color,
      delay,
      true,
    )
  }

  /** A sheet of blood through the air. `climb` tilts it up, `sag` is how far it drops. */
  fan(
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    climb: number,
    width: number,
    length: number,
    life: number,
    color: THREE.Color,
    delay = 0,
  ) {
    if (this.budget <= 0) return
    this.budget--
    this.write('fan', x, z, y, dx, dy, climb, width, length, life, 0.5 + z * 0.5, color, delay)
  }

  /** Blood that stays: `delay` lets a splash land after the sheet that threw it. */
  lay(
    kind: Sheet,
    x: number,
    y: number,
    dx: number,
    dy: number,
    width: number,
    length: number,
    life: number,
    color: THREE.Color,
    delay = 0,
  ) {
    if (this.budget <= 0) return
    this.budget--
    // Each layer a hair above the last, so overlapping stains never flicker.
    const load = color.r > color.g * 2.6 ? this.deposit(x, y, kind === 'pool' ? 0.35 : 0.13) : 0
    this.write(kind, x, 0.024 + (this.sheets.next % 32) * 0.0004, y, dx, dy, load, width, length, life, 0, color, delay)
  }

  /** `light` follows the daylight of the scene; blood is not a lamp. */
  step(dt: number, light = 1) {
    this.clock += dt
    const { uniforms } = this.mesh.material
    uniforms.now!.value = this.clock
    uniforms.ambient!.value = light
    this.mesh.visible = this.count > 0 && this.clock < this.until
    this.mesh.geometry.instanceCount = this.drops.live ? this.size + this.drops.live : this.sheets.live
    this.buffer.queue()
  }

  clear() {
    this.sheets.clear(true)
    this.drops.clear()
    this.until = 0
    this.depth.fill(0)
    // Unused main slots precede the drop ring and must stay clipped after a reset.
    this.buffer.data.array.fill(0, 0, this.size * this.buffer.data.stride)
    // The clock restarts, so shader precision never wears thin over a long evening.
    this.clock = 0
    this.mesh.visible = false
    this.mesh.geometry.instanceCount = 0
  }

  dispose() {
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
    this.map.dispose()
  }
}
