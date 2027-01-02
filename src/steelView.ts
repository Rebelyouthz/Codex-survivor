import { InstancePool, uploadBatch } from './instanceUpload.ts'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { REAP_REST, REAP_TICKS, reapProgress } from './steel.ts'
import type { CombatSim } from './combat.ts'

/**
 * The circling blades and the great scythe. Both stand exactly where the fight says their edge is.
 * One instanced draw for the steel, one ring each for the light that trails it.
 */
const TAU = Math.PI * 2
const MOST = 8
/** Ticks the scythe takes to form before the picture is solid, and to dissolve when the sweep is over. */
const FADE = 7

type Paint = (x: number, y: number, z: number) => THREE.Color
const dark = new THREE.Color('#39424f'),
  steel = new THREE.Color('#aebccb'),
  edge = new THREE.Color('#f3fbff'),
  brass = new THREE.Color('#c08a3e'),
  wood = new THREE.Color('#3a2620'),
  red = new THREE.Color('#ff4a3d')

function tinted(geometry: THREE.BufferGeometry, paint: Paint) {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry
  flat.deleteAttribute('uv')
  flat.computeVertexNormals()
  const at = flat.getAttribute('position')
  const colors = new Float32Array(at.count * 3)
  for (let i = 0; i < at.count; i++) paint(at.getX(i), at.getY(i), at.getZ(i)).toArray(colors, i * 3)
  flat.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return flat
}

/**
 * A curved, hollow-ground blade. `spine` and `cutting` give the two outlines from the heel (t = 0) to the
 * point (t = 1); between them the cross-section is a flat diamond, so light runs along the bevel.
 */
function forged(
  spine: (t: number) => [number, number],
  cutting: (t: number) => [number, number],
  thick: number,
  steps = 18,
) {
  const points: number[] = []
  const row = (t: number) => {
    const [ax, az] = spine(t),
      [bx, bz] = cutting(t)
    // Four lines: spine, upper bevel, edge, lower bevel.
    const mx = ax + (bx - ax) * 0.4,
      mz = az + (bz - az) * 0.4
    const h = thick * (1 - t * 0.72)
    return [
      [ax, h * 0.35, az],
      [mx, h, mz],
      [bx, 0, bz],
      [mx, -h, mz],
    ] as const
  }
  for (let i = 0; i < steps; i++) {
    const a = row(i / steps),
      b = row((i + 1) / steps)
    for (let k = 0; k < 4; k++) {
      const n = (k + 1) % 4
      points.push(...a[k]!, ...b[k]!, ...b[n]!, ...a[k]!, ...b[n]!, ...a[n]!)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  return geometry
}

/** One circling blade. x points away from Liv, z along the flight. */
export function bladeGeometry() {
  const bow = (t: number) => 0.62 * Math.sin(t * 1.5) - 0.08
  const back = forged(
    (t) => [0.05 + 0.2 * Math.sin(t * Math.PI) - 0.1 * t, -0.52 + t * 1.16],
    (t) => [bow(t) * (1 - t * 0.35) + 0.16 * (1 - t), -0.46 + t * 1.12 - 0.04 * Math.sin(t * 3)],
    0.05,
  )
  // The barb that points back along the flight.
  const barb = forged(
    (t) => [-0.02 - 0.3 * t, -0.3 - 0.24 * t],
    (t) => [0.14 - 0.44 * t, -0.44 - 0.12 * t],
    0.04,
    6,
  )
  const hub = new THREE.CylinderGeometry(0.115, 0.115, 0.12, 8).translate(0.06, 0, -0.36)
  const stone = new THREE.OctahedronGeometry(0.075).translate(0.06, 0.06, -0.36)
  return mergeGeometries([
    tinted(back, (x) => (x > 0.3 ? edge : x > 0.12 ? steel : dark)),
    tinted(barb, (x) => (x < -0.2 ? edge : steel)),
    tinted(hub, () => brass),
    tinted(stone, () => red),
  ])!
}

/** The scythe, one metre from grip to blade: the shaft runs along x, the blade reaches along z. */
export function scytheGeometry() {
  const shaft = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.1, -0.02, -0.12),
      new THREE.Vector3(0.36, 0.03, 0.03),
      new THREE.Vector3(0.66, 0.02, -0.035),
      new THREE.Vector3(0.93, 0.0, 0.0),
    ]),
    16,
    0.017,
    6,
  )
  const grip = new THREE.CylinderGeometry(0.012, 0.012, 0.13, 6).rotateX(Math.PI / 2).translate(0.42, 0.03, 0.08)
  const wraps = [0.2, 0.24, 0.5, 0.54, 0.86].map((x) =>
    new THREE.TorusGeometry(0.02, 0.007, 5, 8).rotateY(Math.PI / 2).translate(x, 0.012, x < 0.3 ? -0.05 : 0),
  )
  // A long crescent that bends in over the reaped ground.
  const curve = (t: number, r: number): [number, number] => {
    const a = t * 0.98
    return [0.94 - (1 - Math.cos(a)) * r * 0.92, Math.sin(a) * r * 0.86 - 0.06]
  }
  const blade = forged(
    (t) => curve(t, 0.98),
    (t) => {
      const [x, z] = curve(t, 0.98)
      const deep = 0.17 * Math.sin(Math.PI * Math.min(1, 0.22 + t * 0.78)) ** 0.7 * (1 - t) ** 0.35
      return [x - deep, z - deep * 0.22]
    },
    0.02,
    26,
  )
  const spur = forged(
    (t) => [0.97 + 0.07 * t, -0.02 - 0.14 * t],
    (t) => [0.9 + 0.13 * t, -0.05 - 0.1 * t],
    0.018,
    5,
  )
  const eye = new THREE.OctahedronGeometry(0.033).translate(0.94, 0.02, 0)
  return mergeGeometries([
    tinted(shaft, () => wood),
    tinted(grip, () => wood),
    ...wraps.map((w) => tinted(w, () => brass)),
    // The cutting line is the only one at height zero.
    tinted(blade, (_x, y, z) => (Math.abs(y) < 1e-6 ? edge : z > 0.62 ? edge : y > 0.005 ? steel : dark)),
    tinted(spur, () => steel),
    tinted(eye, () => red),
  ])!
}

const vertex = /* glsl */ `
varying vec2 vAt;
void main() {
  vAt = position.xz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}
`
/** Light behind the steel: streaks that follow each edge around and thin out along the wake. */
const fragment = /* glsl */ `
uniform float angle;   // of the leading edge
uniform float count;
uniform float counterRing;
uniform float way;     // +1 or -1
uniform float tail;    // length of the wake in radians
uniform float inner;
uniform float light;
uniform vec3 tone;
varying vec2 vAt;
void main() {
  float r = length(vAt);
  float across = (r - inner) / (1. - inner);
  if (across <= 0. || across >= 1.) discard;
  float bearing = atan(vAt.y, vAt.x);
  float gap = 6.2831853 / count;
  float behind = mod((angle - bearing) * way, gap);
  if (counterRing > 0.) {
    // When the count is odd the seam has a short gap on the inner ring.
    // Use the physical blade indices instead of repeating an even pattern.
    behind = 6.2831853;
    for (int i = 0; i < 8; i++) {
      if (float(i) >= count) break;
      float spin = mod(float(i), 2.) < .5 ? 1. : -1.;
      if (spin != way) continue;
      float lead = angle * spin + gap * float(i);
      behind = min(behind, mod((lead - bearing) * spin, 6.2831853));
    }
  }
  float along = behind / tail;
  if (along > 1.) discard;
  // The outside of the wake burns longest; inside it frays into separate threads.
  float thread = .5 + .5 * sin(across * 47. + sin(across * 13.) * 2.6);
  float rim = smoothstep(0., .7, across) * smoothstep(1., .9, across);
  float fade = (1. - along) * (1. - along);
  // It grows out of the steel instead of starting with a hard line.
  float front = smoothstep(0., .12, behind);
  float glow = rim * fade * mix(.75, thread * thread, smoothstep(.05, .4, along));
  float edge = smoothstep(.8, .93, across) * smoothstep(1., .95, across) * (1. - along) * (1. - along * .6);
  gl_FragColor = vec4(tone * (glow * .5 + edge * .7) * front * light, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
type Wake = THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>

export class SteelView {
  readonly root = new THREE.Group()
  private readonly metal = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.62,
    roughness: 0.26,
    emissive: 0x27313c,
    side: THREE.DoubleSide,
  })
  readonly blades = new InstancePool(bladeGeometry(), this.metal, MOST)
  readonly scythe = new InstancePool(scytheGeometry(), this.metal, 2)
  private readonly bladeWake: Wake
  private readonly outerWake: Wake
  private readonly reapWake: Wake
  private readonly matrix = new THREE.Matrix4()
  private readonly turn = new THREE.Quaternion()
  private readonly tilt = new THREE.Quaternion()
  private readonly at = new THREE.Vector3()
  private readonly size = new THREE.Vector3()
  private readonly up = new THREE.Vector3(0, 1, 0)
  private readonly along = new THREE.Vector3(1, 0, 0)
  /** How far the ring of blades has opened, 0 to 1, and its drawn radius. */
  private open = 0
  private radius = 0

  constructor() {
    this.root.name = 'Drawn steel'
    this.blades.name = 'Spinning blades'
    this.scythe.name = 'Scythe'
    for (const mesh of [this.blades, this.scythe]) {
      mesh.count = 0
      mesh.frustumCulled = false
      mesh.castShadow = true
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    }
    const ring = new THREE.RingGeometry(0.3, 1, 72, 1).rotateX(-Math.PI / 2)
    const wake = (tone: THREE.ColorRepresentation, inner: number) => {
      const mesh: Wake = new THREE.Mesh(
        ring,
        new THREE.ShaderMaterial({
          uniforms: {
            angle: { value: 0 },
            count: { value: 1 },
            counterRing: { value: 0 },
            way: { value: 1 },
            tail: { value: 1 },
            inner: { value: inner },
            light: { value: 0 },
            tone: { value: new THREE.Color(tone) },
          },
          vertexShader: vertex,
          fragmentShader: fragment,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          forceSinglePass: true,
        }),
      )
      mesh.frustumCulled = false
      mesh.visible = false
      mesh.renderOrder = 2
      return mesh
    }
    this.bladeWake = wake('#6fa3cf', 0.56)
    this.outerWake = wake('#9ee7db', 0.56)
    this.reapWake = wake('#e65646', 0.34)
    this.root.add(this.blades, this.scythe, this.bladeWake, this.outerWake, this.reapWake)
  }

  private place(
    mesh: THREE.InstancedMesh,
    i: number,
    x: number,
    y: number,
    z: number,
    bearing: number,
    lean: number,
    size: number,
    way = 1,
  ) {
    // Bearings run from x towards z; Three turns the other way about the vertical.
    this.turn.setFromAxisAngle(this.up, -bearing).multiply(this.tilt.setFromAxisAngle(this.along, lean))
    mesh.setMatrixAt(i, this.matrix.compose(this.at.set(x, y, z), this.turn, this.size.set(size, size, size * way)))
  }

  update(sim: CombatSim, dt: number) {
    const { x, y } = sim.player
    const ring = sim.blades
    const spinning = sim.tick < ring.until && ring.count > 0
    this.open = THREE.MathUtils.clamp(this.open + (spinning ? dt * 5 : -dt * 6), 0, 1)
    this.radius += (ring.radius - this.radius) * (1 - Math.exp(-dt * 12))
    this.blades.count = this.open > 0 ? Math.min(MOST, ring.count) : 0
    this.bladeWake.visible = this.open > 0
    this.outerWake.visible = this.bladeWake.visible && sim.hasForm('blades')
    if (this.open > 0) {
      const eased = 1 - (1 - this.open) ** 3
      const radius = Math.max(0.4, this.radius * (0.35 + 0.65 * eased))
      for (let i = 0; i < this.blades.count; i++) {
        const outer = sim.hasForm('blades') && i % 2 === 1
        const a = (outer ? -ring.angle : ring.angle) + (i * TAU) / ring.count
        const r = radius + (outer ? 0.45 : 0)
        const bob = 0.86 + Math.sin(sim.tick * 0.09 + i * 2.1) * 0.06
        this.place(this.blades, i, x + Math.cos(a) * r, bob, y + Math.sin(a) * r, a, 0.34, 1.22 * eased, outer ? -1 : 1)
      }
      uploadBatch(this.blades)
      for (let index = 0; index <= (this.outerWake.visible ? 1 : 0); index++) {
        const wake = index ? this.outerWake : this.bladeWake
        const reach = radius + 0.52 + index * 0.45
        wake.position.set(x, 0.84, y)
        wake.scale.setScalar(reach)
        const u = wake.material.uniforms
        u.angle!.value = ring.angle
        u.way!.value = index ? -1 : 1
        u.counterRing!.value = this.outerWake.visible ? 1 : 0
        u.count!.value = ring.count
        u.tail!.value = Math.min(TAU / ring.count, 1.25)
        u.inner!.value = Math.max(0.02, (reach - 1.02) / reach)
        u.light!.value = 0.62 * eased
      }
    }
    this.reap(sim)
  }

  private reap(sim: CombatSim) {
    const { x, y } = sim.player
    const sweep = sim.scythe
    let ticks = sim.tick - sweep.began
    let from = sweep.from,
      span = sweep.span
    if (ticks > REAP_TICKS + REAP_REST && sim.pathRank('scythe', 'technique')) {
      ticks -= REAP_TICKS + REAP_REST
      from += span
      span = -span
    }
    const shown = sweep.radius > 0 && ticks >= 0 && ticks < REAP_TICKS + FADE
    this.scythe.count = shown ? (sweep.twin ? 2 : 1) : 0
    this.reapWake.visible = shown
    if (!shown) return
    const p = reapProgress(ticks)
    const angle = from + span * p
    const form = Math.min(1, (ticks + 2) / 5) * (1 - THREE.MathUtils.smoothstep(ticks, REAP_TICKS, REAP_TICKS + FADE))
    const way = Math.sign(span)
    // The blade reaches ahead of the shaft, so the shaft trails the edge that cuts.
    this.place(
      this.scythe,
      0,
      x,
      0.95 - 0.2 * Math.sin(p * Math.PI),
      y,
      angle - way * 0.42,
      way * 0.16,
      sweep.radius * (0.62 + 0.38 * form),
      way,
    )
    if (sweep.twin)
      this.place(
        this.scythe,
        1,
        x,
        0.95 - 0.2 * Math.sin(p * Math.PI),
        y,
        angle + Math.PI - way * 0.42,
        way * 0.16,
        sweep.radius * (0.62 + 0.38 * form),
        way,
      )
    uploadBatch(this.scythe)
    const wake = this.reapWake
    wake.material.uniforms.count!.value = sweep.twin ? 2 : 1
    wake.position.set(x, 0.88, y)
    wake.scale.setScalar(sweep.radius * 1.02)
    const u = wake.material.uniforms
    u.angle!.value = angle
    u.way!.value = way
    u.tail!.value = Math.max(0.05, Math.min(Math.abs(span) * p, 2.5))
    u.light!.value = 1.15 * form
  }

  dispose() {
    this.blades.geometry.dispose()
    this.scythe.geometry.dispose()
    this.bladeWake.geometry.dispose()
    this.bladeWake.material.dispose()
    this.outerWake.material.dispose()
    this.reapWake.material.dispose()
    this.metal.dispose()
  }
}
