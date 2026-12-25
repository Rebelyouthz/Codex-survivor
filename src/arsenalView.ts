import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { GRASP, HEX_ARM, TOLL_SPEED, type Raven } from './arsenal.ts'
import type { CombatSim, Projectile } from './combat.ts'
import { Batch, cube, paint } from './spoilsView.ts'

/**
 * The forbidden shelf made visible: ravens, dead hands, the totem, burning signs, the bell and what
 * leaves the five sealed weapons. Every piece is an instance and all of them share the material of
 * the spoils, so nothing here is compiled, loaded or created while a run goes on.
 */
const TAU = Math.PI * 2
const PLAGUE = new THREE.Color(0.42, 1, 0.16)
const EMBER = new THREE.Color(1, 0.38, 0.07)
const BRAND = new THREE.Color(1, 0.2, 0.03)
const COAL = new THREE.Color(1, 0.26, 0.04)
const SOUL = new THREE.Color(0.32, 0.86, 1)
const DEEP = new THREE.Color(0.2, 0.62, 0.95)
const SAND = new THREE.Color(0.72, 0.42, 1)
const BONE = new THREE.Color(0.9, 0.82, 0.6)
const NIGHT = new THREE.Color(0.9, 0.12, 0.08)

const merge = (parts: THREE.BufferGeometry[]) => mergeGeometries(parts)!

/** A body the length of a forearm, beak forward along +Z. The wings are drawn on their own. */
function ravenGeometry() {
  const black = (_x: number, y: number) => (y > 0.03 ? '#2b2f3d' : '#14161e')
  const body = new THREE.IcosahedronGeometry(0.13, 1).scale(0.72, 0.74, 1.7)
  const head = new THREE.IcosahedronGeometry(0.082, 1).translate(0, 0.055, 0.22)
  const beak = new THREE.ConeGeometry(0.034, 0.15, 5).rotateX(Math.PI / 2 + 0.16).translate(0, 0.04, 0.35)
  const tail: THREE.BufferGeometry[] = []
  for (let i = -1; i <= 1; i++)
    tail.push(paint(cube(0.05, 0.012, 0.26, 0, 0.005, -0.3).rotateY(i * 0.2), i ? '#191b25' : '#20232f'))
  const eyes = [-1, 1].map((s) =>
    paint(new THREE.OctahedronGeometry(0.016).translate(s * 0.06, 0.075, 0.26), '#ff8a6a', 1),
  )
  return merge([paint(body, black), paint(head, black), paint(beak, '#56504a'), ...tail, ...eyes])
}
/** One wing, hinge at the origin, reaching along +X. */
function pinionGeometry() {
  const parts: THREE.BufferGeometry[] = [paint(cube(0.24, 0.022, 0.15, 0.13, 0, 0.02), '#252937')]
  for (let i = 0; i < 6; i++)
    parts.push(
      paint(
        cube(0.05, 0.01, 0.27 - i * 0.012, 0, 0, -0.1)
          .rotateY(0.1 + i * 0.13)
          .translate(0.13 + i * 0.062, -0.004 * i, 0.03),
        i % 2 ? '#1a1d27' : '#11131a',
      ),
    )
  return merge(parts)
}
/** A dead arm out of the ground: forearm, palm and crooked fingers with black nails. */
function armGeometry() {
  const flesh = (_x: number, y: number) => (y > 0.86 ? '#8f9a7c' : y > 0.5 ? '#6f7a62' : '#4b5446')
  const parts = [
    paint(new THREE.CylinderGeometry(0.06, 0.095, 0.72, 6).translate(0, 0.32, 0), flesh),
    paint(new THREE.CylinderGeometry(0.105, 0.05, 0.16, 6).translate(0, 0.74, 0.01), flesh),
  ]
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.052
    const lean = 0.35 + 0.1 * (i % 2)
    parts.push(
      paint(
        cube(0.034, 0.17, 0.036, 0, 0.085, 0)
          .rotateX(lean)
          .rotateZ(-x * 2)
          .translate(x, 0.8, 0),
        flesh,
      ),
      paint(
        cube(0.028, 0.15, 0.03, 0, 0.075, 0)
          .rotateX(lean + 1.05)
          .translate(x * 1.5, 0.8 + 0.17 * Math.cos(lean), 0.17 * Math.sin(lean)),
        '#7d8870',
      ),
      paint(
        new THREE.ConeGeometry(0.014, 0.07, 4)
          .rotateX(lean + 1.4)
          .translate(x * 1.6, 0.8 + 0.17 * Math.cos(lean) + 0.02, 0.17 * Math.sin(lean) + 0.17),
        '#1b1712',
      ),
    )
  }
  parts.push(paint(cube(0.036, 0.16, 0.04, 0, 0.08, 0).rotateZ(-0.9).translate(0.07, 0.72, 0.03), flesh))
  // Broken earth round the wrist.
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05
    parts.push(
      paint(
        new THREE.DodecahedronGeometry(0.075).scale(1, 0.7, 1).translate(Math.cos(a) * 0.17, 0.02, Math.sin(a) * 0.17),
        i % 2 ? '#3a3026' : '#4a3f31',
      ),
    )
  }
  return merge(parts)
}
/** Two skulls on a stake, ribs for arms, and a green light where the marrow was. */
function totemGeometry() {
  const bone = (_x: number, y: number) => (y > 1.2 ? '#e3d9b8' : '#b8ab87')
  const parts = [
    paint(new THREE.CylinderGeometry(0.055, 0.085, 1.5, 6).translate(0, 0.75, 0), '#4d3a27'),
    paint(new THREE.DodecahedronGeometry(0.28).scale(1.2, 0.5, 1.2).translate(0, 0.06, 0), '#39322a'),
  ]
  for (const [y, size, turn] of [
    [1.52, 1, 0],
    [0.98, 0.78, 0.5],
  ] as const) {
    const skull = [
      paint(new THREE.IcosahedronGeometry(0.2, 1).scale(0.88, 0.94, 1).translate(0, 0.05, 0), bone),
      paint(cube(0.2, 0.1, 0.15, 0, -0.13, 0.09), '#cfc3a0'),
      ...[-1, 1].map((s) =>
        paint(new THREE.OctahedronGeometry(0.056).translate(s * 0.078, 0.03, 0.165), '#10160a', 1.9),
      ),
      ...[-1.5, -0.5, 0.5, 1.5].map((s) => paint(cube(0.026, 0.05, 0.02, s * 0.038, -0.19, 0.155), '#efe6c8')),
    ]
    for (const piece of skull) parts.push(piece.scale(size, size, size).rotateY(turn).translate(0, y, 0))
  }
  for (const side of [-1, 1]) {
    parts.push(
      paint(new THREE.ConeGeometry(0.045, 0.5, 5).rotateZ(side * -1).translate(side * 0.27, 1.8, 0), '#8b7a55'),
      paint(
        new THREE.TorusGeometry(0.24, 0.025, 4, 9, 2.1)
          .rotateZ(side > 0 ? -1.4 : 2.4)
          .translate(side * 0.12, 1.22, 0.02),
        bone,
      ),
    )
  }
  for (let i = 0; i < 5; i++)
    parts.push(
      paint(
        cube(0.03, 0.3 + 0.05 * (i % 3), 0.012, 0, -0.16, 0.09)
          .rotateY(i * 1.26)
          .translate(0, 0.84, 0),
        '#5a2320',
      ),
    )
  return merge(parts)
}
/** A sign burnt into the ground: two rings, a star and small strokes between them. */
function signGeometry() {
  const flat = (inner: number, outer: number) => new THREE.RingGeometry(inner, outer, 40).rotateX(-Math.PI / 2)
  const parts = [paint(flat(0.87, 1), '#2a0d06', 1), paint(flat(0.62, 0.69), '#2a0d06', 0.8)]
  for (let i = 0; i < 5; i++) {
    // Every stroke of the star skips one point.
    const a = (i * TAU) / 5,
      b = a + (2 * TAU) / 5
    const ax = Math.cos(a) * 0.9,
      az = Math.sin(a) * 0.9,
      bx = Math.cos(b) * 0.9,
      bz = Math.sin(b) * 0.9
    parts.push(
      paint(
        cube(0.075, 0.004, Math.hypot(bx - ax, bz - az))
          .rotateY(Math.atan2(bx - ax, bz - az))
          .translate((ax + bx) / 2, 0, (az + bz) / 2),
        '#2a0d06',
        1,
      ),
    )
  }
  for (let i = 0; i < 15; i++)
    parts.push(paint(cube(0.045, 0.004, 0.1 + 0.05 * (i % 3), 0, 0, 0.78).rotateY((i * TAU) / 15), '#2a0d06', 0.9))
  return merge(parts)
}
/** A thin ring of light on the ground. Scaled to the reach it stands for. */
const rimGeometry = () => paint(new THREE.RingGeometry(0.955, 1, 72).rotateX(-Math.PI / 2), '#0a1014', 1)
/** A bronze bell that has lain in the sea: weed, rust and a clapper that glows. */
function bellGeometry() {
  const shape = [
    [0.02, 0.98],
    [0.2, 0.95],
    [0.29, 0.78],
    [0.33, 0.45],
    [0.42, 0.2],
    [0.56, 0.05],
    [0.6, 0],
    [0.52, 0.02],
  ].map(([x, y]) => new THREE.Vector2(x, y))
  const parts = [
    paint(
      new THREE.LatheGeometry(shape, 18),
      (x, y, z) =>
        // Bare bronze where the clapper and the sea have worn it, green in the folds above.
        y < 0.13
          ? '#e0b264'
          : y > 0.8
            ? '#6fa590'
            : y < 0.42 && Math.sin(Math.atan2(z, x) * 3 + y * 5) > 0.5
              ? '#5f9a86'
              : '#a97c3c',
      0.03,
    ),
    paint(new THREE.TorusGeometry(0.44, 0.03, 5, 22).rotateX(Math.PI / 2).translate(0, 0.21, 0), '#f0cd84', 0.05),
    paint(new THREE.TorusGeometry(0.1, 0.035, 6, 12).translate(0, 1.06, 0), '#6d5a3a'),
    paint(new THREE.IcosahedronGeometry(0.12, 1).translate(0, 0.02, 0), '#123040', 1.6),
  ]
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9
    parts.push(
      paint(cube(0.045, 0.24 + 0.1 * (i % 3), 0.02, 0, -0.1, 0.55).rotateY(a), i % 2 ? '#2c5a3c' : '#1f4634'),
      paint(cube(0.05, 0.09, 0.012, 0, 0.6, 0.325).rotateY(a), '#0f2a36', 0.8),
    )
  }
  return merge(parts)
}
/** The censer: a pierced iron globe with coals inside. */
function censerGeometry() {
  const parts = [
    paint(new THREE.IcosahedronGeometry(0.17, 1), '#3a0d04', 1.8),
    paint(new THREE.ConeGeometry(0.13, 0.2, 8).translate(0, 0.27, 0), '#a27a3a'),
    paint(new THREE.TorusGeometry(0.045, 0.014, 5, 10).translate(0, 0.4, 0), '#c79a4c'),
    paint(new THREE.ConeGeometry(0.06, 0.12, 6).rotateX(Math.PI).translate(0, -0.27, 0), '#7d5c2c'),
  ]
  for (let i = 0; i < 4; i++)
    parts.push(
      paint(new THREE.TorusGeometry(0.215, 0.024, 5, 20).rotateY((i * Math.PI) / 4), i % 2 ? '#6b4d24' : '#8d6a34'),
    )
  for (const y of [-0.12, 0, 0.12])
    parts.push(
      paint(
        new THREE.TorusGeometry(Math.sqrt(0.046 - y * y), 0.02, 5, 20).rotateX(Math.PI / 2).translate(0, y, 0),
        '#b98d46',
      ),
    )
  for (let i = 0; i < 6; i++)
    parts.push(
      paint(
        new THREE.ConeGeometry(0.03, 0.12, 4)
          .rotateX(Math.PI / 2)
          .translate(0, 0, 0.27)
          .rotateY((i * TAU) / 6),
        '#d3c9b0',
      ),
    )
  return merge(parts)
}
const linkGeometry = () => paint(new THREE.TorusGeometry(0.045, 0.014, 4, 9).scale(0.7, 1, 1), '#8f8a80')
/** A clay shell, tarred shut, with something alive in it. */
function shellGeometry() {
  const parts = [
    paint(new THREE.IcosahedronGeometry(0.15, 1).scale(1, 1.1, 1), (_x, y) => (y > 0 ? '#5a5140' : '#3d372b')),
    paint(new THREE.CylinderGeometry(0.06, 0.08, 0.09, 7).translate(0, 0.18, 0), '#2a241b'),
    paint(new THREE.IcosahedronGeometry(0.05, 0).translate(0, 0.24, 0), '#16240a', 1.7),
  ]
  for (let i = 0; i < 3; i++)
    parts.push(
      paint(new THREE.TorusGeometry(0.156, 0.012, 4, 14).scale(1, 1.1, 1).rotateY((i * Math.PI) / 3), '#1c2d0f', 1.1),
    )
  return merge(parts)
}
/** A square coffin nail, head at the back, point along +Z. */
const nailGeometry = () =>
  merge([
    paint(new THREE.ConeGeometry(0.028, 0.44, 4).rotateX(Math.PI / 2), '#7d8790'),
    paint(cube(0.09, 0.09, 0.026, 0, 0, -0.22), '#a9b2b8'),
  ])
/** A spirit with a face: a hood of light that tapers off behind it. */
function spiritGeometry() {
  const parts = [
    paint(new THREE.IcosahedronGeometry(0.15, 1).scale(0.86, 1, 0.95), '#1d5f7a', 1.05),
    paint(new THREE.ConeGeometry(0.13, 0.62, 7).rotateX(-Math.PI / 2).translate(0, -0.01, -0.36), '#123f57', 0.7),
  ]
  for (const s of [-1, 1])
    parts.push(paint(new THREE.OctahedronGeometry(0.036).translate(s * 0.055, 0.02, 0.125), '#02070a'))
  parts.push(paint(new THREE.OctahedronGeometry(0.03).scale(0.8, 1.5, 1).translate(0, -0.075, 0.125), '#02070a'))
  return merge(parts)
}
const splinterGeometry = () =>
  merge([
    paint(new THREE.ConeGeometry(0.035, 0.34, 4).rotateX(Math.PI / 2).translate(0, 0, 0.06), '#e8dec0'),
    paint(new THREE.OctahedronGeometry(0.045).scale(1, 1, 1.4).translate(0, 0, -0.13), '#c9bd98'),
  ])

export class ArsenalView {
  readonly root = new THREE.Group()
  private readonly raven: Batch
  private readonly pinion: Batch
  private readonly arm: Batch
  private readonly totem: Batch
  private readonly threads: Batch
  private readonly sign: Batch
  private readonly rim: Batch
  private readonly bell: Batch
  private readonly censer: Batch
  private readonly link: Batch
  private readonly shell: Batch
  private readonly nail: Batch
  private readonly spirit: Batch
  private readonly splinter: Batch
  private readonly batches: Batch[]
  private readonly matrix = new THREE.Matrix4()
  private readonly local = new THREE.Matrix4()
  private readonly at = new THREE.Vector3()
  private readonly size = new THREE.Vector3()
  private readonly turn = new THREE.Quaternion()
  private readonly euler = new THREE.Euler()
  private readonly light = new THREE.Color()
  /** Where the censer hangs. It follows her hand like a weight on a string. */
  readonly head = new THREE.Vector3()
  private swingX = 0
  private swingY = 0

  constructor(solid: THREE.Material) {
    this.root.name = 'The forbidden shelf'
    this.raven = new Batch('Ravens', ravenGeometry(), solid, 8)
    this.pinion = new Batch('Raven wings', pinionGeometry(), solid, 16)
    this.arm = new Batch('Grave hands', armGeometry(), solid, 36)
    this.totem = new Batch('Bone totems', totemGeometry(), solid, 2)
    this.threads = new Batch('Rune threads', paint(cube(0.028, 0.026, 1), '#fff6d2'), solid, 4, false)
    this.sign = new Batch('Hex signs', signGeometry(), solid, 24, false)
    this.rim = new Batch('Rings of the shelf', rimGeometry(), solid, 24, false)
    this.bell = new Batch('Drowned bell', bellGeometry(), solid, 1)
    this.censer = new Batch('Censer', censerGeometry(), solid, 1)
    this.link = new Batch('Censer chain', linkGeometry(), solid, 24, false)
    this.shell = new Batch('Bog shells', shellGeometry(), solid, 12)
    this.nail = new Batch('Coffin nails', nailGeometry(), solid, 120, false)
    this.spirit = new Batch('Lantern spirits', spiritGeometry(), solid, 40, false)
    this.splinter = new Batch('Bone splinters', splinterGeometry(), solid, 32, false)
    this.batches = [
      this.raven,
      this.pinion,
      this.arm,
      this.totem,
      this.threads,
      this.sign,
      this.rim,
      this.bell,
      this.censer,
      this.link,
      this.shell,
      this.nail,
      this.spirit,
      this.splinter,
    ]
    this.root.add(...this.batches.map((b) => b.mesh))
  }

  private pose(x: number, y: number, z: number, yaw: number, size: number, tall = size, pitch = 0, roll = 0) {
    this.turn.setFromEuler(this.euler.set(pitch, yaw, roll, 'YXZ'))
    return this.matrix.compose(this.at.set(x, y, z), this.turn, this.size.set(size, tall, size))
  }

  begin() {
    for (const batch of this.batches) batch.mesh.count = 0
  }

  private thread(a: { x: number; y: number }, b: { x: number; y: number }, tone: THREE.Color, clock: number) {
    const dx = b.x - a.x,
      dy = b.y - a.y
    this.turn.setFromAxisAngle(this.at.set(0, 1, 0), Math.atan2(dx, dy))
    this.matrix.compose(
      this.at.set(a.x + dx * 0.5, 0.135, a.y + dy * 0.5),
      this.turn,
      this.size.set(1, 1, Math.hypot(dx, dy)),
    )
    this.threads.add(this.matrix, tone, 1.4 + 0.55 * Math.sin(clock * 6))
  }

  /** Everything the powers of the shelf have out. */
  field(sim: CombatSim) {
    const { arsenal, tick } = sim
    const t = sim.elapsed
    if (sim.powerLevels.ravens) for (let i = 0; i < arsenal.flock; i++) this.bird(arsenal.ravens[i]!, i, t)
    for (const grasp of arsenal.grasps) {
      if (tick >= grasp.until) continue
      const age = tick - grasp.began,
        left = grasp.until - tick
      // Up with a jerk, a slow squeeze, and down again.
      const up = Math.min(1, age / GRASP)
      const rise = left < 22 ? left / 22 : up * up * (1.32 - 0.32 * up) + (age > GRASP ? 0.05 * Math.sin(age * 0.5) : 0)
      const n = 5 + Math.round(grasp.radius * 1.6)
      for (let i = 0; i < n; i++) {
        const ring = i % 3 ? 0.78 : 0.34
        const a = i * 2.4 + grasp.x
        const x = grasp.x + Math.cos(a) * grasp.radius * ring,
          y = grasp.y + Math.sin(a) * grasp.radius * ring
        const size = 1.05 + 0.3 * ((i * 7) % 5) * 0.25
        // They lean in over what they hold.
        this.arm.add(
          this.pose(
            x,
            (rise - 1) * 1.05 * size,
            y,
            Math.atan2(grasp.x - x, grasp.y - y),
            size,
            size,
            0.28 + 0.2 * Math.sin(t * 7 + i),
            0.14 * Math.sin(t * 5 + i * 2),
          ),
          BONE,
          0,
        )
      }
      if (age < 40) this.ring(grasp.x, grasp.y, grasp.radius * Math.min(1, age / GRASP), PLAGUE, 0.7 * (1 - age / 40))
    }
    for (const totem of arsenal.totems) {
      if (tick >= totem.until) continue
      const age = (tick - totem.began) / 60,
        left = (totem.until - tick) / 60
      const drop = age < 0.24 ? (1 - age / 0.24) ** 2 * 2.4 : 0
      const settle = age < 0.6 ? 0.12 * Math.exp(-(age - 0.24) * 9) * Math.sin((age - 0.24) * 34) : 0
      const spat = (tick - totem.shotAt) / 60
      const kick = spat < 0.3 ? Math.sin((spat / 0.3) * Math.PI) : 0
      const sink = left < 0.35 ? (1 - left / 0.35) ** 2 * 2 : 0
      this.totem.add(
        this.pose(
          totem.x,
          drop - sink,
          totem.y,
          totem.began * 0.7 + 0.12 * Math.sin(t * 1.4),
          1.24 + settle,
          1.24 - settle + 0.07 * kick,
          0.1 * kick,
        ),
        PLAGUE,
        0.75 + 0.25 * Math.sin(t * 6) + 2.6 * kick,
      )
      this.ring(
        totem.x,
        totem.y,
        0.95 + 0.05 * Math.sin(t * 3),
        PLAGUE,
        0.5 * Math.min(1, age * 3) * Math.min(1, left * 3),
      )
    }
    const [post, other] = arsenal.totems
    if (post?.pair && other?.pair && tick < post.until && tick < other.until) this.thread(post, other, PLAGUE, t)
    if (sim.hasForm('hexes')) {
      const [a, b, c] = arsenal.triangle(tick)
      if (a && b && c) {
        this.thread(a, b, EMBER, t)
        this.thread(b, c, EMBER, t)
        this.thread(c, a, EMBER, t)
      }
    }
    for (const hex of arsenal.hexes) {
      if (tick >= hex.until) continue
      const age = tick - hex.began,
        left = hex.until - tick
      const drawn = Math.min(1, age / HEX_ARM)
      const beat = age < HEX_ARM ? 3.2 - drawn : 1.25 + 0.4 * Math.sin(t * 4 + hex.x * 3)
      this.sign.add(
        this.pose(hex.x, 0.11, hex.y, hex.x * 2 + t * 0.25, (0.35 + 0.55 * drawn) * Math.min(1, left / 30)),
        BRAND,
        beat,
      )
    }
    const { toll } = arsenal
    const rung = (tick - toll.began) / 60
    if (rung < (toll.echo ? Math.max(1.1, (2 * toll.radius) / TOLL_SPEED) : 1.1)) {
      const reach = toll.echo ? toll.radius - Math.abs(toll.radius - rung * TOLL_SPEED) : rung * TOLL_SPEED
      const tint = toll.great ? this.light.copy(DEEP).lerp(SAND, 0.35) : DEEP
      for (let i = 0; i < 3; i++) {
        const r = reach - i * 0.5
        if (r > 0.1 && r < toll.radius)
          this.ring(toll.x, toll.y, r, tint, (1.9 - i * 0.55) * (1 - (r / toll.radius) ** 2 * 0.8))
      }
      // It hangs over her while it sounds, and swings.
      const show = Math.min(1, rung / 0.1) * Math.max(0, Math.min(1, (1.1 - rung) / 0.22))
      const size = (toll.great ? 1.25 : 0.95) * show
      this.bell.add(
        this.pose(
          sim.player.x,
          2.95 + 0.2 * (1 - show),
          sim.player.y - 0.35,
          0.5,
          Math.max(0.01, size),
          Math.max(0.01, size),
          0,
          0.62 * Math.cos(rung * 9) * Math.exp(-rung * 1.6),
        ),
        DEEP,
        0.6 + 2.6 * Math.exp(-rung * 5),
      )
    }
    for (const pool of arsenal.pools) {
      if (tick >= pool.until) continue
      const age = (tick - pool.began) / 60,
        left = (pool.until - tick) / 60
      this.ring(
        pool.x,
        pool.y,
        pool.radius * Math.min(1, 0.4 + age * 3),
        PLAGUE,
        0.55 * Math.min(1, left * 2) * (0.8 + 0.2 * Math.sin(t * 5 + pool.x)),
      )
    }
    for (const one of arsenal.splinters)
      if (tick < one.until)
        this.splinter.add(this.pose(one.x, 0.95, one.y, Math.atan2(one.dx, one.dy), 1, 1, 0, t * 25), BONE, 0)
    if (sim.nailed)
      for (const foe of sim.enemies) {
        if (!foe.active || !foe.nails) continue
        for (let i = 0; i < foe.nails; i++) {
          const a = i * 2.2 + foe.id
          this.nail.add(
            this.pose(
              foe.x + Math.sin(a) * foe.radius * 0.72,
              foe.z + (0.75 + 0.2 * ((i * 3) % 4)) * (foe.bulk ?? 1),
              foe.y + Math.cos(a) * foe.radius * 0.72,
              a + Math.PI,
              0.9,
              0.9,
              0.3 * Math.sin(a * 3),
            ),
            EMBER,
            0,
          )
        }
      }
  }

  private bird(raven: Raven, i: number, t: number) {
    const yaw = Math.atan2(raven.dx, raven.dy)
    const diving = raven.state === 'dive'
    // In a dive the wings fold back and only tremble.
    const beat = diving ? -0.5 + 0.14 * Math.sin(t * 40 + i) : 0.16 + 0.72 * Math.sin(t * 15 + i * 1.9)
    const pitch = diving ? 0.5 : raven.state === 'home' ? -0.24 : 0.05
    const body = this.pose(raven.x, raven.z, raven.y, yaw, 1.32, 1.32, pitch, diving ? 0 : -0.3)
    this.raven.add(body, NIGHT, diving ? 2.6 : 1.4)
    for (const side of [-1, 1]) {
      this.local.makeRotationFromEuler(this.euler.set(0, side < 0 ? Math.PI : 0, beat, 'YZX'))
      if (diving) this.local.premultiply(this.fold.makeRotationY(side * 0.75))
      this.local.setPosition(side * 0.06, 0.03, 0.03)
      this.pinion.add(this.wing.multiplyMatrices(body, this.local), NIGHT, 0)
    }
  }
  private readonly fold = new THREE.Matrix4()
  private readonly wing = new THREE.Matrix4()

  ring(x: number, y: number, radius: number, light: THREE.Color, strength: number) {
    this.rim.add(this.pose(x, 0.1, y, 0, radius, 1), light, strength)
  }
  /** Black sand running outwards from a dash. */
  sand(x: number, y: number, radius: number, strength: number) {
    this.ring(x, y, radius, SAND, strength)
  }

  shot(projectile: Projectile, x: number, y: number, z: number, t: number) {
    const yaw = Math.atan2(projectile.vx, projectile.vy)
    if (projectile.weapon === 'mortar')
      this.shell.add(this.pose(x, z, y, yaw, 1.15, 1.15, t * 9, t * 5), PLAGUE, 1.1 + 0.4 * Math.sin(t * 30))
    else if (projectile.weapon === 'nailer') this.nail.add(this.pose(x, z, y, yaw, 1.05, 1.05, 0, t * 26), EMBER, 0)
    else {
      const bob = 0.09 * Math.sin(t * 9 + projectile.id * 1.7)
      const birth = Math.min(1, (1.95 - projectile.life) * 6) * Math.min(1, projectile.life * 5)
      this.spirit.add(
        this.pose(
          x,
          z + bob,
          y,
          yaw,
          0.35 + 0.95 * birth,
          0.35 + 0.95 * birth,
          0,
          0.3 * Math.sin(t * 6 + projectile.id),
        ),
        SOUL,
        1.15 + 0.35 * Math.sin(t * 14 + projectile.id),
      )
    }
  }

  /**
   * The censer on its chain. `stroke` 1 and 2 sweep from side to side, 3 comes straight down, and in
   * between it hangs from her hand and swings on with what is left of its weight.
   */
  chain(
    hand: THREE.Vector3,
    x: number,
    y: number,
    heading: number,
    stroke: number,
    since: number,
    radius: number,
    dt: number,
    fill: number,
  ) {
    const lash = since < 0.34 && stroke > 0
    if (lash) {
      const p = Math.min(1, since / 0.2)
      const back = Math.max(0, (since - 0.2) / 0.14)
      if (stroke === 3) {
        // Overhead and down. It stays where it fell for a breath.
        const fall = Math.min(1, since / 0.09)
        const reach = (0.4 + 1.6 * fall) * (1 - 0.55 * back)
        this.head.set(
          x + Math.sin(heading) * reach,
          0.24 + 2.6 * (1 - fall * fall) + 0.5 * back,
          y + Math.cos(heading) * reach,
        )
      } else {
        const side = stroke === 1 ? 1 : -1
        const ease = 1 - (1 - p) ** 2
        const a = heading + side * (1.75 - 3.5 * ease - 0.35 * back)
        const reach = radius * (0.72 + 0.26 * Math.sin(p * Math.PI)) * (1 - 0.6 * back)
        this.head.set(x + Math.sin(a) * reach, 0.85 - 0.3 * back, y + Math.cos(a) * reach)
      }
      this.swingX = this.swingY = 0
    } else {
      // A pendulum: pulled to below the hand, damped, never through the ground.
      const goalX = hand.x,
        goalY = hand.z
      this.swingX += (goalX - this.head.x) * 85 * dt
      this.swingY += (goalY - this.head.z) * 85 * dt
      const drag = Math.exp(-5.5 * dt)
      this.swingX *= drag
      this.swingY *= drag
      this.head.x += this.swingX * dt
      this.head.z += this.swingY * dt
      const away = Math.hypot(this.head.x - goalX, this.head.z - goalY)
      if (away > 1.4) {
        this.head.x = goalX + ((this.head.x - goalX) / away) * 1.4
        this.head.z = goalY + ((this.head.z - goalY) / away) * 1.4
      }
      const drop = Math.max(0.28, hand.y - Math.sqrt(Math.max(0.12, 0.42 - Math.min(0.3, away * away))))
      this.head.y += (drop - this.head.y) * Math.min(1, dt * 14)
    }
    const { head } = this
    const dx = head.x - hand.x,
      dy = head.y - hand.y,
      dz = head.z - hand.z
    const length = Math.hypot(dx, dy, dz) || 1
    const yaw = Math.atan2(dx, dz)
    // The globe keeps its crown towards the chain.
    const tilt = Math.acos(THREE.MathUtils.clamp(-dy / length, -1, 1))
    this.censer.add(
      this.pose(head.x, head.y, head.z, yaw, 1.12, 1.12, -tilt),
      COAL,
      (0.35 + 0.65 * fill) * (lash ? 2.4 : 1.15),
    )
    const links = Math.min(24, Math.max(4, Math.round(length / 0.13)))
    const sag = lash ? 0.04 : 0.1
    for (let i = 0; i < links; i++) {
      const p = (i + 0.5) / links
      this.link.add(
        this.pose(
          hand.x + dx * p * 0.9,
          hand.y + dy * p * 0.9 - sag * Math.sin(p * Math.PI),
          hand.z + dz * p * 0.9,
          yaw + (i % 2 ? Math.PI / 2 : 0),
          1.25,
          1.25 * Math.max(1, length / links / 0.1),
          -tilt,
        ),
        COAL,
        0,
      )
    }
  }

  finish() {
    for (const batch of this.batches) {
      batch.mesh.visible = batch.mesh.count > 0
      batch.finish()
    }
  }

  dispose() {
    for (const batch of this.batches) {
      batch.mesh.geometry.dispose()
      batch.mesh.dispose()
    }
  }
}
