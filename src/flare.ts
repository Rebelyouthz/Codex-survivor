import { upload } from './instanceUpload.ts'
import * as THREE from 'three'

/**
 * Every burst of light that lasts a tenth of a second: the muzzle of each weapon,
 * the mark it leaves where it lands, and the arc of a blade. One additive draw.
 *
 * Shapes are painted once into a small atlas (red: how much light, green: how hot).
 * A flash is written when it happens and never touched again; growth, flicker and the
 * way it burns out run in the shaders from its age.
 */

const TILE = 96
const COLUMNS = 6
const ROWS = 3
/** Order of the tiles. */
export const GLINT = {
  pistol: 0,
  smg: 1,
  shotgun: 2,
  machineGun: 3,
  rifle: 4,
  rocket: 5,
  prism: 6,
  frost: 7,
  viper: 8,
  harpoon: 9,
  shard: 10,
  sun: 11,
  storm: 12,
  star: 13,
  crack: 14,
  ember: 15,
  blade: 16,
  saw: 17,
} as const
export type Glint = keyof typeof GLINT

function noise(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** Paint the shapes. u runs across the barrel, v away from it, both 0..1; the muzzle sits at v = 0.12. */
export function shapes() {
  const width = TILE * COLUMNS,
    height = TILE * ROWS
  const light = new Float32Array(width * height)
  const heat = new Float32Array(width * height)
  let tile = 0
  const put = (u: number, v: number, ru: number, rv: number, weight: number, hot = 1) => {
    const x0 = Math.max(1, Math.floor((u - ru) * TILE)),
      x1 = Math.min(TILE - 2, Math.ceil((u + ru) * TILE)),
      y0 = Math.max(1, Math.floor((v - rv) * TILE)),
      y1 = Math.min(TILE - 2, Math.ceil((v + rv) * TILE))
    const ox = (tile % COLUMNS) * TILE,
      oy = Math.floor(tile / COLUMNS) * TILE
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const dx = ((x + 0.5) / TILE - u) / ru,
          dy = ((y + 0.5) / TILE - v) / rv
        const d = 1 - dx * dx - dy * dy
        if (d <= 0) continue
        const i = (oy + y) * width + ox + x
        light[i] += weight * d * d
        heat[i] += weight * hot * d * d * d
      }
  }
  /** A tongue of flame from the muzzle: angle in radians off the barrel, tapering to a tip. */
  const tongue = (angle: number, reach: number, thick: number, weight = 0.5, bend = 0, from = 0, hot = 1) => {
    const steps = Math.ceil(reach * 46)
    for (let k = 0; k <= steps; k++) {
      const t = k / steps
      const a = angle + bend * t
      const d = from + t * reach
      const w = thick * (0.35 + 1.1 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14))) * (1 - t * 0.55)
      put(0.5 + Math.sin(a) * d, 0.12 + Math.cos(a) * d, w, w, weight * (1 - 0.72 * t), hot * (1 - t))
    }
  }
  /** A thin line of light between two points. */
  const ray = (u0: number, v0: number, u1: number, v1: number, thick: number, weight = 1, hot = 0.8) => {
    const steps = Math.ceil(Math.hypot(u1 - u0, v1 - v0) * 80)
    for (let k = 0; k <= steps; k++) {
      const t = k / steps
      const w = thick * (1 - 0.75 * t)
      put(u0 + (u1 - u0) * t, v0 + (v1 - v0) * t, w, w, weight * (1 - 0.6 * t), hot * (1 - 0.7 * t))
    }
  }
  const crumbs = (seed: number, count: number, spread: number, near: number, far: number, size: number) => {
    const r = noise(seed)
    for (let i = 0; i < count; i++) {
      const a = (r() - 0.5) * spread,
        d = near + (far - near) * r()
      const s = size * (0.5 + r())
      put(0.5 + Math.sin(a) * d, 0.12 + Math.cos(a) * d, s, s * 1.6, 0.9, 0.7)
    }
  }
  // Pistol: one round teardrop and two short gas vents.
  tile = GLINT.pistol
  tongue(0, 0.62, 0.105, 0.42)
  tongue(0.72, 0.26, 0.05, 0.34)
  tongue(-0.72, 0.26, 0.05, 0.34)
  put(0.5, 0.16, 0.13, 0.1, 0.9)
  // Submachine gun: a nervous little three-point spark.
  tile = GLINT.smg
  tongue(0.1, 0.5, 0.06, 0.4)
  tongue(-0.52, 0.34, 0.045, 0.36)
  tongue(0.86, 0.24, 0.04, 0.36)
  put(0.5, 0.15, 0.09, 0.07, 0.9)
  crumbs(3, 9, 1.4, 0.3, 0.6, 0.012)
  // Shotgun: a ragged wall of fire, seven tongues of different length, and burning wadding.
  tile = GLINT.shotgun
  ;[0.62, 0.78, 0.5, 0.82, 0.58, 0.74, 0.46].forEach((reach, i) =>
    tongue((i - 3) * 0.23, reach, 0.082, 0.34, (i % 2 ? 1 : -1) * 0.1),
  )
  put(0.5, 0.2, 0.2, 0.13, 0.8)
  crumbs(11, 34, 1.7, 0.4, 0.84, 0.014)
  // Machine gun: the brake throws a cross. Long forward jet, two side jets.
  tile = GLINT.machineGun
  tongue(0, 0.8, 0.092, 0.44)
  tongue(1.32, 0.42, 0.06, 0.42, -0.24)
  tongue(-1.32, 0.42, 0.06, 0.42, 0.24)
  tongue(0.5, 0.36, 0.045, 0.28)
  tongue(-0.5, 0.36, 0.045, 0.28)
  put(0.5, 0.17, 0.13, 0.09, 1)
  // Rifle: a needle, with two pairs of vents swept backwards.
  tile = GLINT.rifle
  ray(0.5, 0.1, 0.5, 0.95, 0.036, 0.9)
  tongue(0, 0.42, 0.06, 0.42)
  for (const s of [-1, 1]) {
    tongue(s * 1.0, 0.27, 0.035, 0.42, s * 0.36)
    tongue(s * 1.5, 0.19, 0.03, 0.4, s * 0.4)
  }
  // Rocket: a hollow ring of pressure with fire pouring through it.
  tile = GLINT.rocket
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * 6.2832
    put(0.5 + Math.cos(a) * 0.34, 0.34 + Math.sin(a) * 0.17, 0.045, 0.045, 0.5, 0.35)
  }
  for (let i = -2; i <= 2; i++) tongue(i * 0.2, 0.74 - Math.abs(i) * 0.13, 0.085, 0.34, i * 0.07)
  // Prism lance: a slit of light and its diffraction ladder.
  tile = GLINT.prism
  ray(0.5, 0.06, 0.5, 0.97, 0.03, 1.1, 1)
  for (let i = 0; i < 5; i++) {
    const v = 0.17 + i * 0.13,
      w = 0.36 - i * 0.06
    ray(0.5, v, 0.5 - w, v + 0.03, 0.018, 0.8, 0.5)
    ray(0.5, v, 0.5 + w, v + 0.03, 0.018, 0.8, 0.5)
  }
  put(0.5, 0.15, 0.1, 0.1, 0.9)
  // Rime: a crown of ice blades.
  tile = GLINT.frost
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.24,
      d = 0.72 - Math.abs(i) * 0.075 - (i % 2 ? 0.17 : 0)
    ray(0.5, 0.12, 0.5 + Math.sin(a) * d, 0.12 + Math.cos(a) * d, 0.042, 0.62, 0.55)
  }
  crumbs(29, 24, 1.9, 0.5, 0.82, 0.012)
  // Viper: a spit of venom, all beads and no flame.
  tile = GLINT.viper
  put(0.5, 0.17, 0.1, 0.09, 0.8, 0.5)
  tongue(0, 0.34, 0.05, 0.4, 0.2, 0, 0.5)
  crumbs(41, 40, 0.9, 0.2, 0.8, 0.021)
  // Coil harpoon: two bow waves racing up the shaft.
  tile = GLINT.harpoon
  for (const [at, wide] of [
    [0.3, 0.3],
    [0.52, 0.22],
    [0.72, 0.13],
  ] as const)
    for (let i = -16; i <= 16; i++) {
      const t = i / 16
      put(0.5 + t * wide, at - t * t * 0.15, 0.024, 0.024, 0.62 * (1 - 0.6 * Math.abs(t)), 0.7)
    }
  ray(0.5, 0.08, 0.5, 0.94, 0.026, 0.9, 1)
  // Shardcaster: splinters flying off a struck crystal.
  tile = GLINT.shard
  let r = noise(57)
  for (let i = 0; i < 12; i++) {
    const a = (i / 11 - 0.5) * 2.1,
      d = 0.26 + r() * 0.5
    ray(
      0.5 + Math.sin(a) * 0.1,
      0.12 + Math.cos(a) * 0.1,
      0.5 + Math.sin(a) * d,
      0.12 + Math.cos(a) * d,
      0.026,
      0.8,
      0.7,
    )
  }
  put(0.5, 0.16, 0.12, 0.1, 0.7)
  // Solar disc: a corona. Drawn centred, it spins off the hand.
  tile = GLINT.sun
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * 6.2832
    put(0.5 + Math.cos(a) * 0.27, 0.5 + Math.sin(a) * 0.27, 0.045, 0.045, 0.4, 0.8)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.2832,
      d = i % 2 ? 0.37 : 0.46
    ray(
      0.5 + Math.cos(a) * 0.27,
      0.5 + Math.sin(a) * 0.27,
      0.5 + Math.cos(a + 0.3) * d,
      0.5 + Math.sin(a + 0.3) * d,
      0.028,
      0.8,
      0.5,
    )
  }
  // Stormspire: lightning forks out of the crystal.
  tile = GLINT.storm
  r = noise(77)
  for (let i = 0; i < 7; i++) {
    let a = (i - 3) * 0.42,
      u = 0.5,
      v = 0.12
    for (let k = 0; k < 6; k++) {
      const b = a + (r() - 0.5) * 1.5,
        l = 0.085 + r() * 0.05
      const nu = u + Math.sin(b) * l,
        nv = v + Math.cos(b) * l
      ray(u, v, nu, nv, 0.017 - k * 0.0018, 1.1, 0.9)
      u = nu
      v = nv
      a *= 0.94
    }
  }
  // Star: steel meeting stone. Drawn centred.
  tile = GLINT.star
  r = noise(13)
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * 6.2832 + r() * 0.4,
      d = 0.2 + r() * 0.27
    ray(0.5, 0.5, 0.5 + Math.cos(a) * d, 0.5 + Math.sin(a) * d, 0.024, 0.8, 0.7)
  }
  put(0.5, 0.5, 0.1, 0.1, 0.7)
  // Crack: a pressure front. Splinters of light race outward behind a faint rim. Drawn centred.
  tile = GLINT.crack
  r = noise(19)
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * 6.2832
    put(0.5 + Math.cos(a) * 0.4, 0.5 + Math.sin(a) * 0.4, 0.04, 0.04, 0.1, 0.05)
  }
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * 6.2832 + r() * 0.12,
      from = 0.13 + r() * 0.16,
      to = 0.31 + r() * 0.16
    ray(
      0.5 + Math.cos(a) * to,
      0.5 + Math.sin(a) * to,
      0.5 + Math.cos(a) * from,
      0.5 + Math.sin(a) * from,
      0.009 + r() * 0.012,
      0.75,
      0.6,
    )
  }
  // Ember: hot crumbs on their way out, without any flash behind them.
  tile = GLINT.ember
  crumbs(83, 60, 1.35, 0.1, 0.86, 0.015)
  // Blade: v runs along the stroke and u from the inside to the cutting edge.
  tile = GLINT.blade
  r = noise(101)
  for (let i = 0; i < 22; i++) {
    const u = 0.16 + 0.76 * Math.sqrt(r()),
      start = r() * 0.5,
      end = start + 0.24 + r() * 0.5
    const w = 0.012 + r() * 0.02
    for (let k = 0; k < 50; k++) {
      const v = start + ((end - start) * k) / 50
      if (v < 1) put(u, v, w, 0.04, 0.2 * u, 0.4)
    }
  }
  for (let k = 0; k <= 90; k++) {
    put(0.9, 0.02 + (k / 90) * 0.96, 0.05, 0.03, 0.42, 1)
    put(0.8, 0.02 + (k / 90) * 0.96, 0.16, 0.03, 0.1, 0.1)
  }
  // Saw: the same ribbon with teeth, for things that spin.
  tile = GLINT.saw
  for (let k = 0; k <= 90; k++) put(0.84, 0.02 + (k / 90) * 0.96, 0.06, 0.03, 0.34, 0.8)
  for (let i = 0; i < 9; i++) ray(0.86, 0.08 + i * 0.1, 0.36, 0.02 + i * 0.1, 0.034, 0.5, 0.3)

  const data = new Uint8Array(width * height * 2)
  for (let i = 0; i < light.length; i++) {
    data[i * 2] = Math.round(255 * (1 - Math.exp(-light[i]! * 1.15)))
    data[i * 2 + 1] = Math.round(255 * Math.min(1, 1 - Math.exp(-heat[i]! * 0.72)))
  }
  return { data, width, height }
}

const SEGMENTS = 20
const vertex = /* glsl */ `
attribute vec4 place;  // x, height, z, birth
attribute vec4 aim;    // direction x, z, climb, tile
attribute vec4 form;   // width, length (or radius), life, sweep in radians (0: a flat flash)
attribute vec4 tone;   // colour, heat
uniform float now;
varying vec2 vUv;
varying vec2 vRun;     // along the stroke, age share
varying vec4 vTone;
varying float vArc;
void main() {
  float age = now - place.w;
  float share = age / max(.001, form.z);
  vTone = tone;
  vArc = 0.;
  vRun = vec2(position.y, share);
  if (age < 0. || share >= 1.) {
    gl_Position = vec4(0., 0., 2., 1.);
    vUv = vec2(0.);
    return;
  }
  float tile = aim.w;
  vec2 cell = vec2(mod(tile, ${COLUMNS}.), floor(tile / ${COLUMNS}. + .001));
  float seed = fract(place.w * 91.7 + place.x * 3.1);
  float across = position.x;
  vec3 along = normalize(vec3(aim.x, 0., aim.y));
  vec3 side = vec3(along.z, 0., -along.x);
  vec3 world;
  if (abs(form.w) > .001) {
    // A stroke: the strip bends around the hand and leans with the cut.
    vArc = 1.;
    float turn = (position.y - .5) * form.w;
    float radius = form.y * (.93 + .1 * share);
    float inner = radius - form.x * (.5 - across) * (1. - .35 * share);
    vec3 flat_ = along * cos(turn) + side * sin(turn);
    world = place.xyz + flat_ * inner;
    world.y += sin(turn) * aim.z * inner * .55 + cos(turn) * abs(aim.z) * .12;
  } else if (aim.z < -8.) {
    // Centred on the spot and facing the sky or the camera.
    float s = form.y * (.55 + .5 * sqrt(share));
    float a = seed * 6.283;
    vec2 q = vec2(across, position.y - .5);
    q = vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a));
    vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    if (aim.z < -9.5) { right = vec3(1., 0., 0.); up = vec3(0., 0., -1.); }
    world = place.xyz + (right * q.x + up * q.y) * s;
  } else {
    // Straight out of a barrel, always turned to the camera about its own axis.
    float mirror = seed > .5 ? 1. : -1.;
    across *= mirror;
    vec3 dir = normalize(along + vec3(0., aim.z, 0.));
    float grow = .62 + .5 * smoothstep(0., .4, share);
    vec3 at = place.xyz + dir * form.y * ((position.y - .12) * grow + .18 * share);
    vec3 wide = normalize(cross(dir, normalize(cameraPosition - at)));
    world = at + wide * position.x * form.x * (.75 + .5 * share);
  }
  vUv = (cell + vec2(.5 + across * .97, .015 + position.y * .97)) / vec2(${COLUMNS}., ${ROWS}.);
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
}
`
const fragment = /* glsl */ `
uniform sampler2D map;
varying vec2 vUv;
varying vec2 vRun;
varying vec4 vTone;
varying float vArc;
void main() {
  vec2 s = texture2D(map, vUv).rg;
  float share = vRun.y;
  float glow, burn;
  if (vArc > .5) {
    // The edge runs ahead, the wake behind it frays into its streaks and dies.
    float head = share * 2.6;
    float behind = head - vRun.x;
    if (behind < 0.) discard;
    float wake = 1. - smoothstep(.1, 1.15, behind);
    float ends = smoothstep(0., .1, vRun.x) * (1. - smoothstep(.93, 1., vRun.x));
    float fray = smoothstep(share * .62, share * .62 + .3, s.r);
    glow = s.r * wake * ends * fray;
    burn = s.g * wake * (1. - share);
  } else {
    // Burns away from its thin parts first, so the shape breaks instead of fading.
    float cut = share * share * .8;
    glow = smoothstep(cut, cut + .42, s.r) * s.r * (1. - share * .55);
    burn = s.g * (1. - smoothstep(.1, .75, share));
  }
  // The colour carries the light; only the very heart runs hot, and never pure white.
  vec3 color = vTone.rgb * glow * 1.9 + mix(vTone.rgb, vec3(1., .86, .62), .55) * burn * vTone.a;
  gl_FragColor = vec4(color, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export class Flare {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>
  private readonly size: number
  private readonly map: THREE.DataTexture
  private readonly rows: THREE.InstancedBufferAttribute[]
  private next = 0
  private live = 0
  private clock = 0
  private until = 0
  private written = 0

  constructor(size = 96) {
    this.size = size
    const { data, width, height } = shapes()
    this.map = new THREE.DataTexture(data, width, height, THREE.RGFormat)
    this.map.minFilter = this.map.magFilter = THREE.LinearFilter
    this.map.needsUpdate = true
    const geometry = new THREE.InstancedBufferGeometry()
    const points: number[] = [],
      faces: number[] = []
    for (let i = 0; i <= SEGMENTS; i++) {
      points.push(-0.5, i / SEGMENTS, 0, 0.5, i / SEGMENTS, 0)
      if (i) {
        const k = i * 2
        faces.push(k - 2, k - 1, k, k - 1, k + 1, k)
      }
    }
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
    geometry.setIndex(faces)
    this.rows = ['place', 'aim', 'form', 'tone'].map((name) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(size * 4), 4).setUsage(THREE.DynamicDrawUsage)
      geometry.setAttribute(name, a)
      return a
    })
    geometry.instanceCount = 0
    this.mesh = new THREE.Mesh(
      geometry,
      new THREE.ShaderMaterial({
        uniforms: { now: { value: 0 }, map: { value: this.map } },
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        forceSinglePass: true,
      }),
    )
    this.mesh.name = 'Flashes'
    this.mesh.frustumCulled = false
    this.mesh.visible = false
    this.mesh.renderOrder = 3
  }

  private write(
    kind: Glint,
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    climb: number,
    width: number,
    length: number,
    life: number,
    sweep: number,
    color: THREE.Color,
    heat: number,
  ) {
    const i = this.next
    this.next = (this.next + 1) % this.size
    this.live = Math.min(this.size, this.live + 1)
    const [place, aim, form, tone] = this.rows as [
      THREE.InstancedBufferAttribute,
      THREE.InstancedBufferAttribute,
      THREE.InstancedBufferAttribute,
      THREE.InstancedBufferAttribute,
    ]
    place.setXYZW(i, x, z, y, this.clock)
    aim.setXYZW(i, dx || (dy ? 0 : 1), dy, climb, GLINT[kind])
    form.setXYZW(i, width, length, life, sweep)
    tone.setXYZW(i, color.r, color.g, color.b, heat)
    this.until = Math.max(this.until, this.clock + life)
    this.written++
  }

  /** Out of a barrel at (x, y), height z. */
  muzzle(
    kind: Glint,
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    width: number,
    length: number,
    life: number,
    color: THREE.Color,
    heat = 1,
  ) {
    this.write(kind, x, y, z, dx, dy, 0, width, length, life, 0, color, heat)
  }
  /** Centred on a spot: facing the camera, or `flat` on the ground. */
  spot(
    kind: Glint,
    x: number,
    y: number,
    z: number,
    size: number,
    life: number,
    color: THREE.Color,
    heat = 1,
    flat = false,
  ) {
    this.write(kind, x, y, z, 1, 0, flat ? -10 : -9, size, size, life, 0, color, heat)
  }
  /**
   * The arc of an edge around (x, y). `sweep` is signed: positive runs clockwise seen
   * from above. `lean` tips the plane of the cut.
   */
  arc(
    kind: Glint,
    x: number,
    y: number,
    z: number,
    heading: number,
    radius: number,
    thick: number,
    sweep: number,
    lean: number,
    life: number,
    color: THREE.Color,
    heat = 1,
  ) {
    this.write(kind, x, y, z, Math.sin(heading), Math.cos(heading), lean, thick, radius, life, sweep, color, heat)
  }

  /** What burns right now, for tests and tools. */
  burning() {
    const [place, aim, form] = this.rows as [
      THREE.InstancedBufferAttribute,
      THREE.InstancedBufferAttribute,
      THREE.InstancedBufferAttribute,
    ]
    const names = Object.keys(GLINT) as Glint[]
    return Array.from({ length: this.live }, (_, i) => ({
      kind: names[aim.getW(i)]!,
      x: place.getX(i),
      y: place.getZ(i),
      z: place.getY(i),
      left: place.getW(i) + form.getZ(i) - this.clock,
      sweep: form.getW(i),
    })).filter((f) => f.left > 0)
  }

  step(dt: number) {
    this.clock += dt
    this.mesh.material.uniforms.now!.value = this.clock
    this.mesh.visible = this.clock < this.until
    this.mesh.geometry.instanceCount = this.live
    if (!this.mesh.visible) {
      // Nothing burns: start the ring over, so a quiet field draws nothing at all.
      this.live = this.next = 0
      if (this.clock > 600) this.clock = this.until = 0
    }
    if (!this.written) return
    // Each flash is immutable after emission. On a wrap one contiguous upload
    // covers both ends. Skipped draws accumulate until Three consumes the range.
    const cursor = this.next || this.live
    const wrap = this.written > cursor
    const first = wrap ? 0 : cursor - this.written
    const end = wrap ? this.live : cursor
    this.written = 0
    for (const row of this.rows) upload(row, first, end)
  }

  clear() {
    this.written = this.next = this.live = this.clock = this.until = 0
    this.mesh.visible = false
    this.mesh.geometry.instanceCount = 0
  }

  dispose() {
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
    this.map.dispose()
  }
}
