import { BROOK, FALL, bankZ, deckWidth, deckLength } from './campBrook.ts'
import { RELIQUARY, CAMP_PATHS, TRADE_POST, SPAWN, CAPSULE, MILL, BRIDGES, PLOTS } from './campLayout.ts'
import { lamp } from './lanterns.ts'
import { redKnot, KNOT_TIP } from './redKnot.ts'
import { ReliquaryView } from './machineView.ts'
import * as THREE from 'three'
import { unitStone, type Dress } from './nature.ts'
import { FIELD_RADIUS } from './combat.ts'

export type GroundPoint = { x: number; y: number }
export const TRAIL = {
  capsule: { x: 0, y: 44 },
  antenna: { x: 4, y: 33 },
  blade: { x: -3, y: 21 },
  stone: { x: 0, y: 0 },
} as const
export { TRADE_POST }
export type TrailBeat = keyof typeof TRAIL | 'off'
const { capsule, antenna, blade } = TRAIL
const { smoothstep, lerp } = THREE.MathUtils
const tau = Math.PI * 2

// Both the lamp irons and the light baked into the path use these positions.
export const GUIDE_LAMPS = [
  [-10.86, -4.98, 1.87], [-11.51, -3.12, 1.72], [-6.4, -2.82, 0.88],
  [-2.82, 6.08, 0.71], [-5.41, 4.35, 0.67], [3.38, 2.29, 0.81],
  [-3.6, -0.56, 0.59], [4.67, -0.55, 0.71], [0.27, -6.94, 0.66],
] as const
export const MILL_SPEED = .42
export const MILL_PADDLES = 12

// The worn road, gaps in the vegetation and lights all follow the same bends.
export function trailX(z: number) {
  if (z >= antenna.y) return lerp(antenna.x, capsule.x, smoothstep(z, antenna.y, capsule.y))
  if (z >= blade.y) return lerp(blade.x, antenna.x, smoothstep(z, blade.y, antenna.y))
  return lerp(0, blade.x, smoothstep(z, 10, blade.y))
}

// The same paths wear the soil and clear the grass underfoot.
const lanes = CAMP_PATHS.flatMap((path) =>
  path.slice(1).map(([x, z], i) => {
    const [a, b] = path[i]
    const length = Math.hypot(x - a, z - b)
    return { a, b, dx: (x - a) / length, dz: (z - b) / length, length }
  }),
)
export function pathDistance(x: number, z: number, camp: boolean) {
  const r = Math.hypot(x, z)
  if (!camp) return Math.min(Math.abs(x - trailX(z)) + Math.max(0, -z, z - 46), Math.abs(r - 8.6) + 0.6)
  // The landing strip meets the south path at Liv's starting position.
  let distance2 = (x - SPAWN.x) ** 2 + (z - Math.max(SPAWN.y, Math.min(CAPSULE.z, z))) ** 2
  if (r < 20) for (const { a, b, dx, dz, length } of lanes) {
    const u = x - a, v = z - b
    const t = Math.max(0, Math.min(length, dx * u + dz * v))
    distance2 = Math.min(distance2, (u - t * dx) ** 2 + (v - t * dz) ** 2)
  }
  return Math.sqrt(distance2)
}

type Shape = 'box' | 'rock' | 'pebble' | 'post' | 'spark' | 'lamp'

// River stones and the smaller slates in the lane share a worn, irregular
// bevel. The same 28 triangles also make the curved leaves along the bank.
function riverStone() {
  const at: number[] = [0,.5,0,0,-.45,0], tone: number[] = [1.12,1.12,1.12,.4,.4,.4], faces: number[] = []
  for (let i=0;i<7;i++) {
    const a = i*tau/7
    const r = .527 + .054*Math.cos(2.7*i)
    for (const [radius,height,light] of [[r*.78,.32+.083*Math.sin(4*i),.91],[r,-.147,.69]]) {
      at.push(Math.cos(a)*radius,height,Math.sin(a)*radius)
      tone.push(light,light,light)
    }
    const a0 = 2+2*i, a1 = 2+2*((i+1)%7)
    faces.push(0,a1,a0, a0,a1,a0+1, a0+1,a1,a1+1, 1,a0+1,a1+1)
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(at,3))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(tone,3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  // The buried underside should never turn the soft rim black, even when
  // the mesh is flattened into a paving stone with an 8:1 aspect ratio.
  const normal = geo.getAttribute('normal')
  for (let i=3;i<normal.count;i+=2) {
    const a = (i-3)*tau/14
    normal.setXYZ(i,Math.cos(a),.117,Math.sin(a))
  }
  geo.normalizeNormals()
  return geo
}

// Batch the little pieces by geometry, including the emissive inlays. Each
// moving assembly is a separate group so its local matrices stay constant.
class Props {
  private pieces = new Map<Shape, Array<{ matrix: THREE.Matrix4; color: number }>>()
  private part = new THREE.Object3D()

  add(
    shape: Shape,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
    roll = 0,
    pitch = 0,
  ) {
    const part = this.part
    part.position.set(x, y, z)
    part.scale.set(w, h, d)
    part.rotation.set(pitch, yaw, roll, 'YXZ')
    part.updateMatrix()
    if (!this.pieces.has(shape)) this.pieces.set(shape, [])
    this.pieces.get(shape)!.push({ matrix: part.matrix.clone(), color })
  }

  build(name: string) {
    const group = new THREE.Group()
    group.name = name
    const matte = new THREE.MeshStandardMaterial({ roughness: 0.82, flatShading: true })
    matte.userData.wears = { map: 'rock', span: 2.1, settles: false } satisfies Dress
    const stone = new THREE.MeshStandardMaterial({ roughness: 0.92, vertexColors: true })
    stone.userData.wears = { map: 'rock', span: 2.1 } satisfies Dress
    const light = new THREE.MeshBasicMaterial({ toneMapped: false })
    const tint = new THREE.Color()
    for (const [kind, parts] of this.pieces) {
      const geometry =
        kind === 'pebble' && name === 'mill-banks' ? riverStone() :
        kind === 'rock' || kind === 'pebble'
          ? unitStone(67, 1, 0.8, 0.9, { round: 0.5, steps: kind === 'rock' ? 4 : 2 }).scale(1.1, 1.1, 1.1)
          : kind === 'post'
            ? new THREE.CylinderGeometry(0.4, 0.5, 1, 9)
            : kind === 'spark'
              ? new THREE.OctahedronGeometry(0.5)
              : new THREE.BoxGeometry()
      const lit = kind !== 'lamp' && kind !== 'spark'
      const mesh = new THREE.InstancedMesh(
        geometry,
        kind === 'rock' && name === 'mill-banks' ? wetSlate() :
          kind === 'rock' || kind === 'pebble' ? stone : lit ? matte : light,
        parts.length,
      )
      for (let i = 0; i < parts.length; i++) {
        mesh.setMatrixAt(i, parts[i].matrix)
        mesh.setColorAt(i, tint.setHex(parts[i].color))
      }
      mesh.receiveShadow = lit
      // A stone that hardly leaves the ground has no shadow anyone could see.
      mesh.castShadow = lit && kind !== 'pebble'
      group.add(mesh)
    }
    return group
  }
}

function ring(radius: number, thickness: number, color: number, opacity = 1) {
  return new THREE.Mesh(
    new THREE.RingGeometry(radius - thickness, radius, 64).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      toneMapped: false,
    }),
  )
}

const ivory = 0xd7d5b9
const iron = 0x384750
const dark = 0x141f28
const bronze = 0xa26237
const amber = 0xffb956
const mint = 0x8cffe1

export function buildPod() {
  const shell = new Props()
  const glass = new Props()
  const body = new THREE.Group()
  body.name = 'pod'
  const lid = new THREE.Group()
  lid.name = 'pod-lid'
  const panel = (group: THREE.Group, color: number, y: number, radius: number, height: number, glow = 0) => {
    const mesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(radius, 1.75, 7, 24),
      new THREE.MeshStandardMaterial({
        color,
        emissive: glow,
        metalness: 0.37,
        roughness: glow ? 0.22 : 0.52,
      }),
    )
    mesh.rotation.x = Math.PI / 2
    mesh.position.y = y
    mesh.scale.z = height
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
  }
  panel(body, iron, 0.38, 0.84, 0.57)
  panel(body, ivory, 0.6, 0.8, 0.36)
  panel(body, dark, 0.72, 0.68, 0.3)
  panel(lid, 0x194358, 0.96, 0.66, 0.62, 0x041c26)
  // Recessed backrest and independent restraint pads, batched with the shell.
  for (let i = -3; i <= 3; i++) {
    shell.add('box', i % 2 ? 0x304954 : 0x263e49, 0, .925, i * .193, .68, .067, .163)
    shell.add('box', 0x19262e, 0, .965, i * .193, .044, .026, .16)
  }
  shell.add('box', 0x62402d, 0, 1, -.83, .49, .105, .29)
  shell.add('box', 0xa27850, 0, 1.05, -.83, .34, .058, .23)
  for (const end of [-1,1]) {
    // The hooped bands follow the lid as it slides away from the cradle.
    for (let n = -4; n <= 4; n++) {
      const t = n * .327
      glass.add('box', Math.abs(n) === 3 ? bronze : iron, .668 * Math.sin(t),
        .96 + .418 * Math.cos(t), end * .886, .229, .042, .084, 0, -Math.atan(.625 * Math.tan(t)))
    }
    shell.add('box', iron, 0, .885, end * 1.475, .69, .086, .227)
    for (let i = -2; i <= 2; i++) shell.add('box', dark, i * .115, .94, end * 1.475, .058, .024, .158)
  }
  // Inset service hatch and three charge telltales at the foot.
  glass.add('box', iron, 0, 1.366, .47, .54, .046, .47)
  glass.add('box', dark, 0, 1.394, .47, .448, .023, .36)
  for (let i = -1; i <= 1; i++)
    glass.add('lamp', i === 1 ? amber : mint, 0, 1.411, .47 + i * .086, .24 - i * .043, .016, .034)
  for (const side of [-1, 1]) {
    shell.add('box', 0x49616b, 0, 0.91, side * 0.78, 0.76, 0.1, 0.39)
    shell.add('box', 0x6a4835, side * .43, .954, 0, .151, .126, 1.68, 0, side * .18)
    for (const end of [-1,1]) {
      shell.add('box', bronze, side * .413, 1.024, end * .49, .2, .06, .115)
      shell.add('box', dark, side * .289, 1.005, end * .46, .22, .04, .091, side * end * .18)
      glass.add('box', bronze, side * .58, 1.14, end * .89, .146, .16, .154)
    }
    shell.add('box', ivory, 0, 0.61, side * 1.5, 0.82, 0.52, 0.3)
    shell.add('box', dark, side * 0.82, 0.39, 0, 0.18, 0.6, 1.8)
    shell.add('lamp', mint, side * 0.83, 0.7, 0, 0.065, 0.065, 1.46)
    glass.add('box', iron, side * 0.61, 0.96, 0, 0.088, 0.18, 1.87)
    glass.add('lamp', mint, side * 0.56, 1.155, 0, 0.044, 0.054, 1.76)
    glass.add('box', ivory, side * .469, 1.232, 0, .083, .076, 1.67, 0, -side * .57)
    glass.add('box', ivory, 0, 1.245, side * 1.08, 0.91, 0.15, 0.12)
    for (const end of [-1, 1]) {
      shell.add('box', iron, side * 0.79, 0.24, end * 1.08, 0.45, 0.49, 0.54, side * end * 0.35)
      shell.add('box', ivory, side * 0.77, 0.55, end * 1.08, 0.33, 0.21, 0.5, side * end * 0.35)
      shell.add('lamp', amber, side * 0.76, 0.66, end * 1.08, 0.31, 0.04, 0.105, side * end * 0.35)
    }
  }
  glass.add('lamp', mint, 0, 1.38, -0.57, 0.33, 0.04, 0.05)
  glass.add('lamp', mint, 0, 1.38, -0.57, 0.05, 0.04, 0.33)
  lid.add(glass.build('pod-frame'))
  body.add(shell.build('pod-cradle'), lid)
  return { body, lid }
}

function buildRelay() {
  const p = new Props()
  p.add('box', iron, 0, 0.37, 0, 1.12, 0.74, 0.85, 0.15)
  p.add('box', dark, 0, 0.74, 0, 0.94, 0.13, 0.74, 0.15)
  p.add('box', ivory, -0.35, 0.82, 0, 0.22, 0.18, 0.82, 0.15)
  p.add('post', iron, 0.08, 1.25, 0, 0.26, 1.12, 0.26, 0, -0.22)
  p.add('post', ivory, 0.43, 1.95, 0, 0.2, 0.67, 0.2, 0, -0.92)
  p.add('lamp', 0xff673a, 0.73, 2.165, 0, 0.2, 0.14, 0.12, 0, -0.92)
  p.add('post', iron, -1.65, 0.12, -0.68, 0.18, 1.85, 0.18, 0.54, -1.55)
  for (let i = 0; i < 4; i++) {
    p.add('lamp', i === 3 ? 0xff6849 : amber, -0.02 + i * 0.14, 0.83, 0.1, 0.068, 0.08, 0.26, 0.15)
    p.add('box', ivory, -1.22 - 0.37 * i, 0.16, -0.93 + i * 0.22, 0.08, 0.08, 1.45 - 0.15 * i, 0.54)
  }
  const relay = p.build('relay')
  relay.position.set(antenna.x, 0, antenna.y)
  return relay
}

function buildBlade() {
  const sword = new THREE.Group()
  sword.name = 'trail-blade'
  const steel = redKnot()
  steel.rotation.z = Math.PI
  steel.position.y = KNOT_TIP
  sword.add(steel)
  sword.rotation.set(-0.35, 0, -0.57)
  sword.position.set(blade.x - 0.31, 0.24, blade.y + 0.11)
  return sword
}

function buildRune() {
  const p = new Props()
  p.add('post', iron, 0, 0.21, 0, 1.69, 0.42, 1.69)
  p.add('post', bronze, 0, 0.44, 0, 1.4, 0.13, 1.4)
  p.add('post', dark, 0, 0.51, 0, 1.18, 0.15, 1.18)
  p.add('lamp', mint, 0, 0.604, 0, 0.064, 0.03, 0.7)
  for (const side of [-1, 1]) {
    p.add('lamp', mint, 0.12 * side, 0.604, -0.077, 0.063, 0.03, 0.335, -0.77 * side)
    p.add('lamp', mint, 0.095 * side, 0.604, 0.067, 0.063, 0.03, 0.29, -0.77 * side)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    p.add('lamp', i % 3 ? mint : amber, Math.sin(a) * 0.64, 0.51, Math.cos(a) * 0.64, 0.046, 0.03, 0.105, a)
  }
  const rune = p.build('rune-button')
  const bezel = ring(0.46, 0.025, mint)
  bezel.position.y = 0.606
  rune.add(bezel)
  return rune
}

export class TrailView extends THREE.Group {
  beat: TrailBeat = 'off'
  private readonly blade = buildBlade()
  private readonly rune = buildRune()
  private readonly pulse = ring(1.11, 0.046, mint)
  private readonly halo = ring(1.26, 0.025, mint, 0.54)
  private readonly shock = ring(1, 0.045, 0xff585a)
  private readonly light = lamp(mint, 13, 6)

  private readonly waterTime: { value: number }
  private started?: number

  constructor(random: () => number) {
    super()
    this.name = 'salisbury-trail'
    const { stream, banks, bridge } = crossing(random)
    this.waterTime = stream.material.uniforms.seconds
    this.add(stream, banks, bridge)
    const p = new Props()
    const flint = [0x79867d, 0x5c7067, 0x939683, 0x4f6257]
    // Chalk cairns with a last blue glint left in the crevices.
    for (const z of [40, 35, 30, 25, 19, 15, 11]) {
      const x = trailX(z) + (z % 2 ? -2.35 : 2.35)
      for (let i = 0; i < 4; i++) {
        const w = 0.97 - 0.16 * i
        p.add('rock', flint[i], x + Math.sin(i) * 0.07, 0.11 + 0.204 * i, z, w, 0.31, w * 0.82, i * 1.95)
      }
      p.add('spark', mint, x, 0.93, z, 0.17, 0.32, 0.17)
    }
    // Crushed chalk, torn metal and a fan of ejecta at the landing site.
    for (let i = 0; i < 72; i++) {
      const a = random() * tau
      const r = 1.8 + random() ** 2 * 2.15
      const size = 0.06 + random() * 0.32
      p.add(
        i % 6 ? 'rock' : 'box',
        i % 6 ? flint[i % 4] : iron,
        Math.sin(a) * r,
        0.04,
        capsule.y + Math.cos(a) * r * 1.25,
        size,
        size * 0.7,
        size * 1.55,
        a,
      )
    }
    p.add('rock', 0x35433e, blade.x, 0.14, blade.y, 1.95, 0.57, 1.19, 0.27)
    this.add(
      p.build('trail-cairns'),
      this.blade,
      buildRelay(),
      this.rune,
      this.pulse,
      this.halo,
      this.light,
      this.shock,
    )
  }

  setBeat(beat: TrailBeat) {
    if (beat === this.beat) return
    this.beat = beat
    this.started = undefined
    this.visible = beat !== 'off'
    if (beat === 'off') return
    this.blade.visible = beat === 'antenna' || beat === 'blade'
    this.shock.visible = beat === 'capsule'
    const { x, y } = TRAIL[beat]
    this.pulse.position.set(x, 0.079, y)
    this.halo.position.set(x, 0.081, y)
    this.light.position.set(x, 1.74, y + 0.22)
  }

  animate(seconds: number, hero: GroundPoint, lid?: THREE.Group) {
    if (!this.visible) return
    this.waterTime.value = seconds
    this.started ??= seconds
    const elapsed = seconds - this.started
    const pulse = Math.sin(seconds * 3.1)
    const radius = this.beat === 'capsule' ? 1.8 : this.beat === 'stone' ? 1.53 : 1
    this.pulse.scale.setScalar(radius * (1 + 0.04 * pulse))
    this.halo.scale.setScalar(radius * (1 - 0.053 * pulse))
    this.light.intensity = 10 + 2.5 * pulse
    // The point stays embedded. Only the beacon above it pulses.
    if (lid && this.beat === 'antenna') {
      const opening = smoothstep(elapsed, 0.18, 1.53)
      lid.position.x = 1.11 * opening
      lid.position.y = Math.sin(opening * Math.PI) * 0.31
      lid.rotation.z = -opening * 0.14
    }
    const activation = this.beat === 'capsule' ? smoothstep(elapsed, 0, 1.15) : 0
    this.rune.position.y = 0.26 - activation * 0.5
    this.rune.rotation.y = activation * tau * 1.5
    if (this.beat === 'capsule') {
      this.shock.position.y = 0.08
      this.shock.visible = elapsed < 2
      this.shock.scale.setScalar(1 + elapsed * 6.4)
      this.shock.material.opacity = 1 - smoothstep(elapsed, 0.5, 2)
    }
  }
}

function marketStall() {
  const p = new Props()
  const timber = 0x684431
  const pine = 0xb2824d
  const red = 0xa94436
  // A low striped awning and a pair of wagon wheels behind the counter.
  for (const side of [-1, 1]) {
    const x = side * 1.77
    p.add('post', timber, x, 1.23, -1.68, 0.19, 2.45, 0.19)
    p.add('post', bronze, x, 2.48, -1.68, 0.27, 0.2, 0.27)
    p.add('box', pine, x, 2.31, -1.41, 0.14, 0.13, 2.32)
    p.add('post', timber, x, 0.55, -1.28, 1.12, 0.23, 1.12, 0, Math.PI / 2)
    p.add('post', pine, x + 0.09 * side, 0.55, -1.28, 0.73, 0.19, 0.73, 0, Math.PI / 2)
    p.add('post', dark, x, 1.99, -0.41, 0.07, 0.7, 0.07)
    p.add('lamp', amber, x, 1.65, -0.41, 0.23, 0.37, 0.23)
    for (const y of [1.46, 1.85]) p.add('post', bronze, x, y, -0.41, 0.35, 0.08, 0.35)
    p.add('box', pine, side * 1.42, 0.43, -0.38, 0.8, 0.89, 0.76)
    for (const y of [0.19, 0.6, 0.86]) p.add('box', timber, side * 1.42, y, -0.38, 0.84, 0.097, 0.79)
    for (let i = 0; i < 5; i++) {
      const jewel = side === 1 ? 0xfcb85b : 0x81dacf
      p.add(
        'spark',
        jewel,
        side * 1.42 + Math.sin(i * 3.2) * 0.49,
        0.98,
        -0.38 + Math.cos(i * 2.2) * 0.2,
        0.12,
        0.22 + 0.3 * Math.sin(i * 0.7),
        0.13,
        i,
        0.32 - i * 0.14,
      )
    }
  }
  for (let i = 0; i < 9; i++) {
    const canvas = i % 2 ? 0xeecf8d : red
    const x = (i - 4) * 0.445
    p.add('box', canvas, x, 2.52, -1.91, 0.446, 0.067, 1.21, 0, 0, -0.41)
    p.add('box', canvas, x, 2.52, -0.83, 0.446, 0.067, 1.18, 0, 0, 0.41)
    p.add('box', canvas, x, 2.15, -0.3, 0.443, 0.31, 0.065)
    p.add('post', canvas, x, 2.01, -0.3, 0.48, 0.06, 0.25, 0, 0, 1.57)
  }
  p.add('box', timber, 0, 0.56, -1.47, 3.38, 0.86, 1.71)
  p.add('box', pine, 0, 1, -1.47, 3.51, 0.16, 1.77)
  for (let i = -4; i <= 4; i++) {
    p.add('rock', i % 2 ? 0xa56844 : 0x796248, i * 0.36, 1.24, -0.94, 0.39, 0.46, 0.46, i)
  }
  p.add('box', red, 0, 0.006, 0.58, 2.52, 0.045, 2.62)
  for (const side of [-1, 1]) {
    p.add('box', amber, side * 1.15, 0.033, 0.58, 0.051, 0.012, 2.62)
    for (let i = 0; i < 16; i++) p.add('box', 0xe2bb77, i * 0.155 - 1.16, 0.028, 0.58 + side * 1.35, 0.067, 0.02, 0.22)
  }
  p.add('box', 0xce8946, 0, 0.038, 0.67, 1.4, 0.017, 1.4, Math.PI / 4)
  p.add('box', 0x87333a, 0, 0.052, 0.67, 1.21, 0.017, 1.21, Math.PI / 4)
  return p.build('trader-wagon')
}

function trader() {
  const p = new Props()
  const coat = 0x314558
  const cape = 0x674777
  p.add('post', coat, 0, 0.78, 0, 0.83, 0.93, 0.76)
  p.add('post', bronze, 0, 0.92, 0, 0.83, 0.13, 0.75)
  p.add('rock', cape, 0, 1.22, 0, 1.15, 0.72, 0.86)
  p.add('post', 0xd27d3d, 0, 1.41, 0, 0.84, 0.22, 0.75)
  p.add('rock', dark, 0, 1.63, 0, 0.61, 0.58, 0.59)
  p.add('post', 0x56352a, 0, 1.84, -0.07, 1.04, 0.14, 0.91, 0, -0.09, -0.17)
  p.add('post', bronze, 0, 1.99, -0.11, 0.64, 0.29, 0.63, 0, -0.09, -0.17)
  p.add('rock', 0x287a74, -0.36, 2.07, 0, 0.21, 0.66, 0.12, 0.3, 0.44)
  for (const side of [-1, 1]) {
    p.add('lamp', amber, side * 0.1, 1.64, 0.274, 0.083, 0.066, 0.055)
    p.add('rock', dark, side * 0.18, 0.19, 0.04, 0.31, 0.38, 0.53)
    p.add('post', coat, side * 0.41, 1.08, 0.18, 0.25, 0.49, 0.27, 0, -0.16 * side, -0.53)
    p.add('rock', 0x97633e, side * 0.39, 0.92, 0.33, 0.25, 0.24, 0.23)
  }
  p.add('box', bronze, 0.08, 0.84, 0.4, 0.39, 0.31, 0.18)
  p.add('lamp', amber, 0.09, 0.92, 0.51, 0.09, 0.06, 0.04)
  p.add('post', 0x704635, -0.47, 0.93, 0.4, 0.085, 1.86, 0.085, 0, 0.056)
  p.add('spark', mint, -0.53, 1.91, 0.4, 0.18, 0.31, 0.18)
  return p.build('wandering-trader')
}

const hubHeight = 0.83
// The north end of the horizontal shaft is mortised into the storage deck.
// Measured along local +Z from the wheel, with the barn on the negative side.
const millWall = PLOTS.stash.z + PLOTS.stash.depth / 2 - MILL.z

function millWheel() {
  const p = new Props()
  const brass = 0xbf8a43
  const collar = (z: number, diameter: number, length: number, color: number) =>
    p.add('post', color, 0, 0, z, diameter, length, diameter, 0, 0, Math.PI / 2)

  // A single rigid rotor. Eight facets of heartwood run right through the
  // bearings. Their alternating grain makes the slow turn visible from above.
  const back = millWall - 0.12, end = 0.38
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8
    p.add('box', i % 2 ? 0x865132 : 0x99663e,
      0.061 * Math.cos(a), 0.061 * Math.sin(a), (back + end) / 2, 0.122, 0.102, end - back, 0, a)
  }
  collar(back, 0.33, 0.058, iron)
  for (const z of [millWall + 0.29, -1.34, -0.84, -0.4]) {
    collar(z, 0.34, 0.12, iron)
    collar(z + 0.045, 0.36, 0.027, brass)
  }
  // Twin flanges of a timber pulley with iron staves between the cheeks.
  for (const z of [-1.76, -1.56]) {
    collar(z, 0.49, 0.06, 0x64371f)
    collar(z + 0.03, 0.46, 0.024, bronze)
  }
  for (let i = 0; i < 10; i++) {
    const a = i * tau / 10
    p.add('box', iron, 0.17 * Math.cos(a), 0.17 * Math.sin(a), -1.66, 0.046, 0.06, 0.18, 0, a)
  }

  for (let i = 0; i < 24; i++) {
    const a = i * tau / 24, x = Math.cos(a), y = Math.sin(a)
    for (const side of [-1, 1]) {
      const z = side * 0.23
      p.add('box', i % 2 ? 0x663618 : 0x774425, 0.81 * x, 0.81 * y, z, 0.115, 0.218, 0.09, 0, a)
      p.add('box', iron, 0.857 * x, 0.857 * y, side * 0.28, 0.042, 0.23, 0.026, 0, a)
      if (i % 3 === 0) {
        p.add('box', 0x975835, 0.46 * x, 0.46 * y, z, 0.72, 0.092, 0.08, 0, a)
        p.add('box', brass, 0.68 * x, 0.68 * y, z, 0.063, 0.108, 0.099, 0, a)
      }
      if (i % 2 === 0) p.add('box', 0xe7a85a, 0.81 * x, 0.81 * y, side * 0.298, 0.056, 0.056, 0.05, 0, a)
    }
    if (i % (24 / MILL_PADDLES) === 0) {
      p.add('box', 0x996543, 0.9 * x, 0.9 * y, 0, 0.24, 0.055, 0.6, 0, a)
      p.add('box', 0x553826, 1.006 * x, 1.006 * y, 0, 0.032, 0.068, 0.61, 0, a)
    }
  }
  collar(0, 0.39, 0.57, 0x633822)
  collar(0.295, 0.46, 0.064, iron)
  collar(0.343, 0.37, 0.044, brass)
  collar(0.387, 0.24, 0.056, dark)
  p.add('box', brass, 0, 0, 0.42, 0.11, 0.11, 0.028, 0, Math.PI / 4)
  const wheel = p.build('mill-wheel')
  wheel.position.set(MILL.x, hubHeight, MILL.z)
  return wheel
}

function millDrive() {
  const p = new Props()
  // The river end is cantilevered. Both stone courses and the full weight
  // of the bearing stay on the dry side, with room for the open barn door.
  const pier = -1.1, sill = millWall + 0.11
  for (let row = 0; row < 3; row++) {
    const w = 0.88 - row * 0.055, seam = row % 2 ? -0.12 : 0.1
    for (const side of [-1, 1]) {
      const span = w / 2 - side * seam
      p.add('box', [0x545754, 0x747466, 0x83796b][row], seam + side * span / 2,
        0.032 + row * 0.13, pier, span - 0.012, 0.125, 0.39 - row * 0.028)
    }
  }
  // Sill, paired stringers and knee braces below the exposed drive.
  p.add('box', 0x553826, 0.09, 0.39, millWall, 0.63, 0.14, 0.43)
  const span = pier - millWall
  for (const side of [-1, 1]) {
    const x = side * 0.177
    p.add('box', 0x72442c, x, 0.445, millWall + span / 2, 0.101, 0.17, span + 0.35)
    p.add('box', 0x9a7350, x, 0.532, millWall + span / 2, 0.11, 0.033, span + 0.39)
    p.add('box', 0x714029, side * 0.269, 0.474, pier, 0.105, 0.34, 0.172, 0, side * 0.52)
  }

  for (const z of [sill, pier]) {
    const wall = z === sill
    const width = wall ? 0.62 : 0.82
    const center = wall ? 0.09 : 0
    p.add('box', 0x573321, center, 0.597, z, width, 0.134, 0.278)
    // Brass bearing faces, secured with iron straps and square-headed nails.
    p.add('box', iron, 0, hubHeight, z, 0.39, 0.35, 0.224)
    p.add('box', bronze, 0, hubHeight, z, 0.343, 0.325, 0.27)
    for (const side of [-1, 1]) {
      const x = center + side * (width / 2 - 0.056)
      p.add('box', iron, x, 0.597, z, 0.073, 0.148, 0.29)
      p.add('box', 0xd4a15b, x, 0.597, z + 0.155, 0.044, 0.044, 0.024, 0, Math.PI / 4)
    }
  }
  // The hood echoes the red gambrel. Its upright ties into the deck even
  // during the first construction stage, before the facade exists.
  p.add('box', 0x65412c, 0.308, 0.773, millWall, 0.14, 0.886, 0.22)
  p.add('box', 0x744328, 0.088, 1.064, sill, 0.61, 0.123, 0.355)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      p.add('box', i % 2 ? 0x7a3a2a : 0x984532, 0.097 + side * (0.065 + i * 0.108),
        1.305 - i * 0.067, sill, 0.151, 0.054, 0.52, 0, -side * 0.56)
  }
  p.add('box', 0x49332b, 0.097, 1.356, sill, 0.077, 0.066, 0.55)
  const frame = p.build('mill-drive')
  frame.position.set(MILL.x, 0, MILL.z)
  return frame
}

function wetSlate() {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.59, vertexColors: true, metalness: 0.04, flatShading: true })
  material.userData.wears = { map: 'rock', span: 1.15, settles: false } satisfies Dress
  return material
}

// Low drifts of wood sorrel, primroses and ferns. They share the bank
// batches, even on an empty plot before Liv has built her first wall.
function springGarden(p: Props) {
  function plant(x: number, y: number, z: number, size: number, flower: number) {
    for (let j = 0; j < 6; j++) {
      const t = j * 2.4 + x
      const reach = size * (0.32 + 0.11 * Math.sin(z + j))
      const px = x + Math.cos(t) * reach, pz = z + Math.sin(t) * reach
      p.add('pebble', [0x47632e, 0x7d9835, 0x627927][j % 3],
        px, y + reach * 0.61, pz, reach * 2.62, reach * 0.83, reach * 1.36, -t, 0.38)
      if (flower && j % 2 === 0)
        p.add('lamp', flower, px, y + reach * 1.16, pz, 0.092, 0.081, 0.099, t)
    }
  }
  for (const [x, z, size, flower] of [
    [-2.82, 6.08, 0.47, 0xffb426], [-4.12, 3.8, 0.56, 0xffdf8f], [-5.47, 4.27, 0.39, 0xf08637],
    [-3.6, -0.5, 0.38, 0xffd661], [3.47, 2.31, 0.54, 0xffda73], [4.57, -0.57, 0.47, 0xf98b53],
    [-6.19, -2.79, 0.45, 0xffc15a], [0.35, -6.82, 0.34, 0xffdb8b], [3.73, 6.1, 0.47, 0xb9a2ff],
  ]) {
    plant(x, -0.025, z, size, 0)
    plant(x + 0.26, 0, z - 0.14, size * 0.8, flower)
    plant(x - 0.21, 0, z + 0.067, size * 0.56, flower)
  }
  for (const [dx, y, dz, r] of [
    [-0.71, 2.38, -0.33, 0.35], [0.59, 1.92, -0.19, 0.32],
    [-0.97, 0.81, 0.06, 0.43], [0.87, 0.58, 0.28, 0.41],
  ]) {
    const x = FALL.x + dx, z = FALL.z + dz
    p.add('pebble', 0x55682d, x, y, z, r * 1.75, 0.28, r * 1.47, y)
    plant(x, y + 0.079, z, r, 0)
    for (let i = 0; i < 6; i++)
      p.add('pebble', i % 2 ? 0x87a442 : 0x4c752d, x + Math.sin(i * 3) * 0.12, y - 0.086 * i,
        z + r * (0.49 + Math.sqrt(i) * 0.23), 0.165, 0.192, 0.116, i)
  }
  for (const x of [-3.94, -2.49, -1.49, -0.96, 0.56, 3.79, 4.06, 5.34, 7.24]) {
    const side = Math.sin(x * 7) > 0 ? 1 : -1
    plant(x, 0.025, bankZ(x, side), 0.32, 0)
    for (let i = 0; i < 3; i++) {
      const h = 0.38 + Math.sin(x + i * 5) * 0.14
      const px = x + (i - 1) * 0.097, z = bankZ(px, side) - side * 0.095
      p.add('box', 0x7f913b, px, h * 0.5, z, 0.013, h, 0.021)
      p.add('post', 0x9e5935, px, h, z, 0.044, 0.125, 0.044)
    }
  }
}

function millBanks() {
  const p = new Props()
  // Thicker stringers and paired bronze studs flank the clear strip for the names.
  const x = BRIDGES[0]
  const w = deckWidth(x), length = deckLength(x)
  const boards = 14, step = length / boards
  for (let i = 0; i < boards; i++) {
    const z = MILL.z - length / 2 + (i + 0.5) * step
    p.add('box', [0x996740, 0x865330, 0x99613a, 0x895934][i % 4], x, 0.045, z, w, 0.082, step - 0.008)
    for (const side of [-1, 1]) {
      p.add('post', bronze, x + side * (w / 2 - 0.19), 0.088, z, 0.048, 0.012, 0.048)
    }
  }
  for (const side of [-1, 1]) {
    const px = x + (w / 2 - 0.054) * side
    p.add('box', 0x54311f, px, 0.081, MILL.z, 0.094, 0.16, length)
    p.add('box', 0x9e6335, px, 0.46, MILL.z, 0.082, 0.082, length - 0.32)
    p.add('post', 0x472922, px, 0.31, MILL.z, 0.11, 0.42, 0.11)
    p.add('post', bronze, px, 0.545, MILL.z, 0.16, 0.06, 0.16)
    for (const end of [-1, 1]) for (const slope of [-1, 1])
      p.add('box', 0x764628, px, 0.295, MILL.z + end * 0.61, 0.049, 0.05, 1.18, 0, 0, slope * 0.242)
    for (const end of [-1, 1]) {
      const z = MILL.z + end * (length / 2 - 0.16)
      const top = 0.63
      p.add('post', 0x563320, px, top / 2, z, 0.158, top + 0.1, 0.158)
      p.add('post', bronze, px, top, z, 0.176, 0.065, 0.176)
      p.add('lamp', 0xffca70, px, top + 0.17, z, 0.17, 0.27, 0.17)
      p.add('post', 0x513328, px, top + 0.324, z, 0.25, 0.048, 0.25)
      p.add('lamp', 0xffde8a, px, top + .358, z, .093, .045, .093, .78)
      // Herb baskets hang outside the rails, clear of the engraved names.
      const box = px+side*.204, middle = z-end*.31
      p.add('box',0x59412a,box,.29,middle,.26,.238,.517)
      for (const dz of [-.173,.173]) p.add('box',bronze,box,.298,middle+dz,.272,.256,.039)
      for (let i=0;i<8;i++) {
        const x = box+side*(.041+.089*Math.sin(i*2.35)), z = middle+(i%4-1.5)*.136
        p.add('pebble',i%2 ? 0x6a913b : 0x49713d,x,.45,z,.34,.115,.173,i,.45*side)
        if (i%2) p.add('pebble',i===1 ? 0xffdf8d : 0xe0473e,x,.546,z,.13,.087,.134,i)
      }
    }
  }
  for (const [x,z] of [[-1.24,-3.95],[-.18,-2.93],[4.36,-3.86],[5.19,-2.93]]) {
    for (let i=0;i<4;i++) {
      const a = i*2.4
      p.add('post',i%2 ? 0x688743 : 0x386841,x+Math.sin(a)*.222,.042,z+Math.cos(a)*.129,.241,.018,.213,a)
    }
    for (let i=0;i<5;i++) {
      const a = i*tau/5
      p.add('pebble',0xffedc2,x+Math.cos(a)*.07,.091,z+Math.sin(a)*.07,.144,.062,.1,-a,.45)
    }
    p.add('lamp',0xffbd30,x,.102,z,.073,.043,.073,.43)
  }
  springGarden(p)
  // Stacked slate surrounding a recessed spring. The spillway meets the top slab.
  const ledges = [
    [0, 0.78, -0.41, 1.94, 1.9, 1.04],
    [-0.12, 1.69, -0.56, 1.57, 0.87, 0.97],
    [0, 2.04, -0.52, 1.5, 0.25, 0.81],
    [-0.71, 1.16, -0.32, 0.64, 2.61, 0.86],
    [0.72, 0.91, -0.22, 0.55, 2.13, 0.73],
    [-0.86, 0.38, 0.2, 0.81, 1.12, 0.89],
    [0.84, 0.29, 0.29, 0.53, 0.78, 0.77],
    [-0.48, 0.09, 0.46, 0.43, 0.36, 0.56],
  ]
  for (const [i, [dx, y, dz, w, h, d]] of ledges.entries())
    p.add('rock', [0x344c50, 0x425052, 0x536568, 0x50605b][i % 4], FALL.x + dx, y, FALL.z + dz, w, h, d, 0.19 * Math.sin(i * 5))

  for (let i = 0; i <= 63; i++) {
    const x = BROOK.west + i * (BROOK.east - BROOK.west) / 63
    if (Math.abs(x - BRIDGES[0]) < w / 2 + 0.085) continue
    for (const side of [-1, 1]) {
      const z = bankZ(x, side)
      const size = 0.24 + 0.1 * Math.sin(i * 1.9 + side)
      p.add('pebble', [0x4f5654, 0x6a7364, 0x8c816a][i % 3], x, 0.032, z, size, size * 0.63, size * 0.91, i)
      if ((i + side) % 4 === 0) {
        for (let j = -2; j <= 2; j++) {
          const h = 0.28 + 0.15 * Math.cos(i * 3 + j)
          p.add('box', j % 2 ? 0x677738 : 0x949c4e, x + j * 0.047, h / 2, z - side * 0.06, 0.036, h, 0.022, i, -j * 0.21)
        }
      }
    }
  }
  // Midpoints space the stones through bends without doubling up at junctions.
  let stone = 0
  for (const { a, b, dx, dz, length } of lanes) {
    const count = Math.round(length / 0.57)
    for (let i = 0; i < count; i++) {
      const t = ((i + 0.5) * length) / count
      const offset = 0.084 * Math.sin(stone * 7.72)
      const x = a + t * dx + offset * dz, z = b + t * dz - offset * dx
      if (Math.hypot(x, z) < 1.77 || (x > BROOK.west && x < BROOK.east && Math.abs(z - MILL.z) < 1.51)) continue
      const yaw = Math.atan2(dx, dz) + 0.19 * Math.sin(stone * 7)
      const size = 0.52 + 0.13 * Math.cos(stone * 3.78)
      p.add('pebble', [0x948979, 0x7d7366, 0xa1917d][stone % 3], x, 0.013, z, size, 0.077, 0.46, yaw)
      if (stone++ % 2 === 0) p.add('pebble', 0x796b5c, x + 0.37 * dz, 0.014, z - 0.37 * dx, 0.21, 0.066, 0.24, yaw)
    }
  }
  return p.build('mill-banks')
}

export class CampView extends THREE.Group {
  private readonly keeper = trader()
  private readonly wheel = millWheel()
  private readonly drive = millDrive()
  setBuildings(stages: Record<string, number>) {
    this.drive.visible = this.wheel.visible = stages.stash >= 1
  }
  readonly machine = new ReliquaryView()
  /** The wayside lamps and the rocks at the forest edge share the terrain cull. */
  readonly scattered: THREE.InstancedMesh[]
  private last = 0
  private readonly marker = ring(1.47, 0.038, 0xffdd85)

  constructor(random: () => number) {
    super()
    this.name = 'forest-camp'
    this.drive.visible = this.wheel.visible = false
    this.add(millBanks(), this.drive, this.wheel)
    const p = new Props()
    const gate = Math.atan2(TRADE_POST.x, TRADE_POST.y)
    // A pair of tall gate lanterns on the merchant road and low guide
    // lights at the forks. Keep the signs on the doors and the dial clear.
    for (const [x, z, h] of GUIDE_LAMPS) {
      p.add('rock', 0x656150, x, 0.06, z, 0.49, 0.32, 0.46)
      p.add('post', 0x755238, x, h * 0.5, z, 0.17, h, 0.17)
      p.add('post', 0x422924, x, h, z, 0.31, 0.089, 0.31)
      p.add('lamp', 0xffc167, x, h + 0.193, z, 0.217, 0.327, 0.217, 0.71)
      p.add('post', bronze, x, h + 0.375, z, 0.37, 0.062, 0.37)
      p.add('post', 0x425754, x, h + 0.443, z, 0.256, 0.084, 0.256)
      p.add('lamp', 0xffda73, x, h + 0.494, z, 0.094, 0.049, 0.094, 0.71)
      if (h > 1) p.add('box', 0xaf443a, x - Math.sin(gate) * 0.31, h - 0.57,
        z - Math.cos(gate) * 0.31, 0.05, 0.64, 0.53, gate)
    }
    for (let i = 0; i < 200; i++) {
      const a = (i * tau) / 200
      const radius = FIELD_RADIUS + 0.4 + random() * 0.61
      // Keep the boundary but lower its stones into a shingle beach so the
      // trout and the reflection of the trees are visible from the path.
      const beach = Math.cos(a) < 0 ? 1 - smoothstep(2.8,5.2,Math.abs(Math.sin(a)*radius)) : 0
      const h = (0.19 + random() * 0.95) * (1-.84*beach)
      p.add(
        'rock',
        i % 2 ? 0x566251 : 0x796e5b,
        Math.sin(a) * radius,
        h * 0.19 - .014*beach - .064*beach*beach,
        Math.cos(a) * radius,
        (0.84 + random())*(1-.5*beach),
        h,
        0.75 + random() * 0.42,
        a,
      )
    }
    // At the pond the reeds grow from the shallow edge, leaving open water
    // between them for the trout's leap. These use the existing culled posts.
    for (const side of [-1,1]) for (let j=0;j<12;j++) {
      const x = .2 + side*(3.23 + j*.104), z = -FIELD_RADIUS-.94+.31*Math.sin(j*4.3)
      const h = .46+.19*Math.sin(j*2.4)
      p.add('box',0x91a052,x,h/2,z,.046,h,.025,j,side*.19)
      if (j%2) p.add('post',0xad6535,x-side*h*.092,h,z,.064,.17,.061,j,side*.19)
      else p.add('box',0x667835,x,.183,z-.12,.067,.47,.031,j,-side*.54)
    }
    this.marker.position.y = 0.086
    const tent = new THREE.Group()
    tent.position.set(TRADE_POST.x, 0, TRADE_POST.y)
    tent.rotation.y = 0.39
    tent.add(marketStall(), this.keeper, this.marker)
    this.machine.position.set(RELIQUARY.x, 0, RELIQUARY.z)
    this.machine.rotation.y = -RELIQUARY.angle
    const lanterns = p.build('camp-lanterns')
    this.scattered = lanterns.children as THREE.InstancedMesh[]
    this.add(tent, this.machine, lanterns)
  }

  animate(seconds: number, hero?: GroundPoint) {
    // The bottom paddle travels east with the brook.
    if (this.wheel.visible) this.wheel.rotation.z = seconds * MILL_SPEED
    this.marker.scale.setScalar(1 + 0.035 * Math.sin(seconds * 2.9))
    const mx = (hero?.x ?? 0) - RELIQUARY.x
    const mz = (hero?.y ?? 0) - RELIQUARY.z
    if (this.machine.visible) this.machine.animate(Math.min(0.1, Math.max(0, seconds - this.last)), mx * mx + mz * mz < 7)
    this.last = seconds
    const dx = (hero?.x ?? 0) - TRADE_POST.x
    const dz = (hero?.y ?? 0) - TRADE_POST.y
    const nearby = dx * dx + dz * dz < 20
    const x = Math.sin(seconds * 0.74) * 0.39
    this.keeper.position.set(x, 0.04 + Math.abs(Math.sin(seconds * 2.22)) * 0.035, 0.29 + x * 0.15)
    this.keeper.rotation.y = nearby ? Math.atan2(dx, dz) - 0.39 : Math.cos(seconds * 0.74) * 0.61
    this.keeper.rotation.z = Math.sin(seconds * 2.22) * 0.039
  }
}

export function streamZ(x: number) {
  return 27 - (x - 0.5) * 0.62 + Math.sin((x - 0.5) * 0.77) * 0.31
}

function crossing(random: () => number) {
  const p = new Props()
  const water = new THREE.PlaneGeometry(43, 3.2, 66, 1).rotateX(-Math.PI / 2)
  const pos = water.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    pos.setXYZ(i, x, 0.004, streamZ(x) + pos.getZ(i) * (1 + Math.cos(x * 1.15) * 0.13))
  }
  const material = new THREE.ShaderMaterial({
    uniforms: { seconds: { value: 0 } },
    vertexShader: `
      varying vec2 vUV;
      void main() {
        vUV = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform float seconds;
      varying vec2 vUV;
      void main() {
        float a = abs(vUV.y - 0.5) * 2.0;
        float t = vUV.x * 126.0 + seconds * 1.7;
        float u = sin(t + cos(vUV.y * 19.0 + t * 0.25));
        float w = sin(vUV.y * 86.0 + t + u * 3.4);
        float crest = smoothstep(0.9, 1.0, u * w) + 0.5 * smoothstep(0.78, 1.0, a + 0.08 * w);
        vec3 base = mix(vec3(0.012, 0.078, 0.088), vec3(0.098, 0.39, 0.30), a * a + u * 0.055);
        gl_FragColor = vec4(base + vec3(0.22, 0.38, 0.4) * crest, 0.88);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
  })
  const stream = new THREE.Mesh(water, material)
  stream.name = 'chalk-stream'
  for (let i = 0; i < 180; i++) {
    const x = (random() - 0.5) * 38
    const z = streamZ(x) + (i % 2 ? 1 : -1) * (1.36 + random() * 0.62)
    const r = random() ** 2 * 0.69 + 0.1
    if (Math.abs(x - trailX(z)) > 1.64)
      p.add('rock', [0x949780, 0x455c50, 0x5a7365][i % 3], x, 0.017, z, r * 1.34, r * 0.95, r, 0.67)
  }
  const banks = p.build('stream-banks')
  const planks = new Props()
  for (let i = -7; i <= 7; i++) {
    const y = 0.065 - i * i * 0.001
    planks.add(
      'box',
      [0x885630, 0x997546, 0x765034, 0x906a45][(i + 7) % 4],
      (random() - 0.5) * 0.15,
      y,
      i * 0.33,
      2.93,
      0.089,
      0.296,
      (random() - 0.5) * 0.032,
    )
  }
  for (const side of [-1, 1]) {
    const x = side * 1.27
    planks.add('box', 0x522f26, x, 0.076, 0, 0.13, 0.13, 4.93)
    for (const z of [-2.26, 0, 2.26]) {
      planks.add('post', 0x59372a, x, 0.41, z, 0.2, 0.89, 0.2)
      planks.add('post', 0xc4a870, x, 0.74, z, 0.237, 0.13, 0.237)
      if (z !== 0) planks.add('spark', amber, x, 0.96, z, 0.19, 0.28, 0.19)
    }
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) * Math.PI) / 6
      planks.add(
        'box',
        0xbf9a59,
        x,
        0.7 - 0.22 * Math.abs(Math.sin(a)),
        -2.26 + (i + 0.5) * 0.377,
        0.048,
        0.048,
        0.406,
        0,
        0,
        Math.cos(a) * Math.sign(Math.sin(a)) * 0.3,
      )
    }
  }
  const bridge = planks.build('footbridge')
  bridge.position.set(0.5, 0, 27)
  bridge.rotation.y = 0.56
  return { stream, banks, bridge }
}
