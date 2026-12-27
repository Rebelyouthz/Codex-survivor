import { upload } from './instanceUpload.ts'
import { Conduction, discharge, roundStatus } from './electric.ts'
import { dive } from './shrike.ts'
import { reaction, type Fall } from './reaction.ts'
import { BLOWS, footfall, MANNERS, stance, type Blow, type Manner } from './manners.ts'
import * as THREE from 'three'
import type { CombatEvent, Enemy, EnemyKind, HitZone } from './combat.ts'

export const ENEMY_KINDS = ['grunt', 'shooter', 'brute', 'boss', 'wing', 'ram', 'seer'] as const
export type MissingPart = 'head' | 'arm' | 'leg' | 'upper' | 'lower' | 'neck' | 'shoulder'
/** A part a blade or a blast can take off and throw: drawn on its own by `Foes.severed`. */
export type Severed = 'head' | 'arm' | 'leg' | 'wing'

export interface FallenActor {
  weaver?: boolean
  current?: number
  currentSide?: number
  kind: number
  life: number
  age: number
  slot: number
  zone?: HitZone
  x: number
  y: number
  z: number
  vx: number
  vy: number
  heading: number
  facing?: number
  seed?: number
  size: number
  blood: boolean
  missing: MissingPart | null
  scarX: number
  scarY: number
  scars: number
  pose: Fall
  lift?: number
  turn?: number
  friction?: number
}

function delayFor(mode: Fall) {
  switch (mode) {
    case 'freeze':
      return 0.31
    case 'wither':
      return 0.58
    case 'burn':
      return 0.22
    case 'stumble':
      return 0.21
    case 'kneel':
      return 0.42
    case 'shock':
      return 0.33
    case 'behead':
      // The body stays on its feet a moment after the head is gone.
      return 0.3
    case 'hinge':
      return 0.16
    case 'topple':
      return 0.1
    case 'riddle':
      return 0.36
    case 'corkscrew':
      return 0.34
    case 'flail':
      return 0.78
    default:
      return 0
  }
}

export function launchSpeed(body: FallenActor) {
  if (
    body.pose === 'stumble' ||
    body.pose === 'crush' ||
    body.pose === 'kneel' ||
    body.pose === 'wither' ||
    body.pose === 'behead' ||
    body.pose === 'hinge' ||
    body.pose === 'topple' ||
    body.pose === 'riddle' ||
    body.pose === 'corkscrew' ||
    body.pose === 'flail'
  )
    return 0
  // A somersault needs time in the air, whatever the round.
  if (body.pose === 'flip') return Math.max(4.9, body.lift ?? 0)
  if (body.pose === 'cleave') return 0.7
  return body.lift ?? (body.pose === 'spin' ? 5.38 : 1.87)
}

// The slide, landing particles and pose use one contact time. A falling
// flyer must finish the ballistic arc before its feet can hit the ground.
export function groundContact(body: FallenActor) {
  const mode = body.pose
  const duration =
    mode === 'spin'
      ? 0.61
      : mode === 'crush'
        ? 0.21
        : mode === 'split'
          ? 0.36
          : mode === 'slam'
            ? 0.31
            : mode === 'sweep'
              ? 0.28
              : mode === 'snap'
                ? 0.37
                : mode === 'cleave'
                  ? 0.5
                  : mode === 'behead' || mode === 'hinge'
                    ? 0.48
                    : mode === 'topple'
                      ? 0.62
                      : 0.44
  const jolt = launchSpeed(body)
  return Math.max(delayFor(mode) + duration, (jolt + Math.sqrt(jolt * jolt + 36 * Math.max(0, body.z))) / 18)
}
export function foeSize(enemy: Enemy) {
  return enemyScale(enemy.kind, enemy.radius)
}

export function enemyScale(kind: EnemyKind, radius: number) {
  return Math.max(0.67, radius * (kind === 'boss' ? 1.78 : 1.91))
}

const TAU = Math.PI * 2
// Limb lengths in model units. The thigh and the calf are equal, so one angle bends the knee.
const LEG = 0.46
const ARM = 0.4
const HOOF = 0.36
const NECK = 0.605
const ANKLE = 0.085
/** Height of the hip joint when a foe stands at ease. */
const STAND = 0.93
/** Extra girth of the two big kinds. */
const BIG = { thigh: 1.24, shin: 1.25, foot: 1.17, arm: 1.28, fist: 1.46, reach: 1.12 }
const SIDES = [-1, 1]
const clamp = THREE.MathUtils.clamp
const smooth = THREE.MathUtils.smoothstep
const mix = THREE.MathUtils.lerp
const ink = 0x1b1624
const shale = 0x433949
const ivory = 0xf3dcad
const brass = 0xd69558

// From the overhead camera both the crown and the upper back carry the clan colours.
const palette = {
  grunt: { dark: 0x291e1a, mid: 0x784633, edge: 0xb59568, light: 0xffb74e },
  shooter: { dark: 0x18272b, mid: 0x366865, edge: 0xba975b, light: 0xffbd56 },
  brute: { dark: 0x392c39, mid: 0x794341, edge: 0xe75d27, light: 0xff761c },
  boss: { dark: 0x241e36, mid: 0x754057, edge: 0xf8a63e, light: 0xffdb64 },
  wing: { dark: 0x192644, mid: 0x375bae, edge: 0x60bfea, light: 0x7affff },
  ram: { dark: 0x362b33, mid: 0x99432e, edge: 0xff902e, light: 0xffca43 },
  seer: { dark: 0x231433, mid: 0x692cb1, edge: 0xb553ff, light: 0xff99f1 },
}
/** The light inside each kind: what shows through a cut in the stone ones. */
export function innerLight(kind: EnemyKind, out: THREE.Color) {
  return out.setHex(palette[kind].light)
}
type Point = [number, number, number]
type Ring = [height: number, width: number, depth: number, forward?: number, side?: number]

// Build flat facets directly, once per joint type. The fourth colour component
// carries emission so the cut-outs, eyes and glowing crystal seams share a draw.
class Carving {
  private points: number[] = []
  private colors: number[] = []
  private color = new THREE.Color()

  tri(a: Point, b: Point, c: Point, paint: number, glow = 0) {
    this.points.push(...a, ...b, ...c)
    const { r, g, b: blue } = this.color.setHex(paint)
    for (let i = 0; i < 3; i++) this.colors.push(r, g, blue, glow)
  }

  loft(rings: Ring[], paint: number | number[], sides = 6, glow = 0) {
    const rows = rings.map(([height, width, depth, forward = 0, side = 0]) =>
      Array.from({ length: sides }, (_, i): Point => {
        const a = ((i + 0.5) * TAU) / sides
        return [side + Math.sin(a) * width, height, forward + Math.cos(a) * depth]
      }),
    )
    for (let j = 1; j < rows.length; j++) {
      const lower = rows[j - 1]
      const upper = rows[j]
      const color = typeof paint === 'number' ? paint : paint[j - 1]
      for (let i = 0; i < sides; i++) {
        const k = (i + 1) % sides
        if (rings[j - 1][1]) this.tri(lower[i], lower[k], upper[i], color, glow)
        if (rings[j][1]) this.tri(upper[i], lower[k], upper[k], color, glow)
      }
    }
  }

  // A chisel-cut, asymmetric prism stretching between two points.
  shard(a: Point, b: Point, radius: number, paint: number, glow = 0, ridge = 0.32) {
    const axis = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize()
    const u = Math.abs(axis.z) < 0.92 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0)
    const v = new THREE.Vector3().crossVectors(axis, u).normalize()
    u.crossVectors(v, axis)
    const center = new THREE.Vector3(...a).lerp(new THREE.Vector3(...b), ridge)
    const ring = [u, v, u.clone().negate(), v.clone().negate()].map((dir) =>
      center.clone().addScaledVector(dir, radius).toArray(),
    )
    for (let i = 0; i < 4; i++) {
      this.tri(a, ring[(i + 1) % 4], ring[i], paint, glow)
      this.tri(b, ring[i], ring[(i + 1) % 4], paint, glow)
    }
  }

  resize(width: number, height = width, depth = width) {
    for (let i = 0; i < this.points.length; i += 3) {
      this.points[i] *= width
      this.points[i + 1] *= height
      this.points[i + 2] *= depth
    }
    return this
  }

  geometry() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.points, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 4))
    g.computeVertexNormals()
    return g
  }
}

// A broken filament across the struck joint. One instanced draw for all
// victims, with a white centre and tapering, forked turquoise ends.
function filament() {
  const shape = new Carving()
  const origin: Point = [0, 0, 0]
  for (const sign of SIDES) {
    const a: Point = [sign * 0.13, 0.12, sign * 0.08]
    const b: Point = [sign * 0.1, 0.045, sign * 0.15]
    shape.shard(origin, a, 0.045, 0xcaffff, 1)
    shape.shard(a, b, 0.029, 0x5fffff, 1)
    shape.shard(b, [sign * 0.32, 0.17, sign * 0.24], 0.024, 0x19ffdf, 1)
    shape.shard(b, [sign * 0.21, -0.07, sign * 0.17], 0.018, 0x12dffc, 1)
  }
  return shape.geometry()
}

function ramHead() {
  const mesh = new Carving()
  const { dark, mid, light } = palette.ram
  mesh.loft(
    [
      [-0.28, 0, 0, 0.21],
      [-0.2, 0.21, 0.19, 0.24],
      [0, 0.34, 0.39, 0.07],
      [0.19, 0.39, 0.31],
      [0.32, 0.28, 0.28, -0.07],
      [0.4, 0, 0, -0.14],
    ],
    [dark, ink, dark, mid, brass],
    8,
  )
  for (const s of SIDES) {
    // Broad curled horns, with a bright tip visible beyond the muzzle.
    mesh.loft(
      [
        [-0.18, 0, 0, 0.68, s * 0.36],
        [-0.14, 0.085, 0.14, 0.36, s * 0.54],
        [0.04, 0.12, 0.17, 0.08, s * 0.62],
        [0.24, 0.15, 0.17, -0.05, s * 0.54],
        [0.34, 0.14, 0.17, -0.09, s * 0.35],
        [0.36, 0, 0, -0.07, s * 0.19],
      ],
      [ivory, brass, ivory, brass, dark],
    )
    mesh.shard([s * 0.09, 0.078, 0.43], [s * 0.34, 0.17, 0.27], 0.063, light, 3.2)
    mesh.shard([0, 0.025, 0.49], [s * 0.34, 0.29, 0.08], 0.069, brass)
  }
  mesh.shard([0, -0.01, 0.46], [0, 0.43, -0.14], 0.093, light, 1.5, 0.6)
  return mesh.resize(0.86, 0.9, 0.98)
}

function ramShell() {
  const mesh = new Carving()
  const { dark, mid, edge } = palette.ram
  mesh.loft(
    [
      [-0.26, 0, 0],
      [-0.15, 0.245, 0.58, 0.04],
      [0.08, 0.36, 0.77],
      [0.33, 0.35, 0.7, 0.05],
      [0.46, 0, 0, 0.12],
    ],
    [ink, dark, mid, shale],
    8,
  )
  for (let i = 0; i < 3; i++) {
    const z = i * 0.33 - 0.34
    const y = 0.38 + i * 0.05
    for (const s of SIDES) {
      mesh.shard([0, y, z], [s * 0.47, 0.1, z - 0.22], 0.185, i === 1 ? shale : mid, 0, 0.56)
      mesh.shard([0, y + 0.07, z], [s * 0.45, 0.28, z - 0.2], 0.05, edge, 0.59)
    }
    mesh.shard([0, y - 0.08, z], [0, y + 0.19, z - 0.23], 0.095, brass)
  }
  return mesh
}

function hoof() {
  const mesh = new Carving()
  mesh.loft(
    [
      [-0.41, 0.108, 0.13, 0.04],
      [-0.32, 0.112, 0.128, 0.03],
      [-0.26, 0.062, 0.07],
      [-0.12, 0.08, 0.1, -0.01],
      [0, 0.095, 0.118],
      [0.055, 0, 0],
    ],
    [ink, brass, shale, shale, palette.ram.mid],
  )
  return mesh
}

function seerEye() {
  const mesh = new Carving()
  const { dark, mid, edge, light } = palette.seer
  mesh.loft(
    [
      [-0.26, 0, 0],
      [0.12, 0.366, 0.368],
      [0.35, 0.25, 0.254, -0.08],
      [0.58, 0, 0, -0.22],
    ],
    [dark, mid, edge],
    8,
  )
  mesh.shard([-0.336, 0.13, 0.215], [0.336, 0.13, 0.215], 0.194, ink, 0, 0.5)
  mesh.shard([0, -0.039, 0.38], [0, 0.33, 0.357], 0.093, light, 4, 0.5)
  for (const s of SIDES) {
    mesh.shard([s * 0.16, 0.103, 0], [s * 0.58, 0.51, -0.23], 0.1, brass)
    mesh.shard([s * 0.424, 0.35, -0.18], [s * 0.27, 0.76, -0.24], 0.07, edge, 0.98)
  }
  return mesh
}

function seerRobe() {
  const mesh = new Carving()
  const { dark, mid, edge, light } = palette.seer
  mesh.loft(
    [
      [-0.68, 0, 0, -0.15],
      [-0.27, 0.225, 0.196],
      [0.14, 0.169, 0.15],
      [0.37, 0.34, 0.27],
      [0.51, 0.49, 0.36],
      [0.61, 0, 0],
    ],
    [edge, dark, mid, brass, dark],
    8,
  )
  for (const s of SIDES) {
    mesh.shard([s * 0.21, 0.46, 0.14], [s * 0.55, -0.59, -0.34], 0.16, mid)
    mesh.shard([s * 0.28, 0.5, 0.1], [s * 0.43, -0.37, -0.16], 0.049, edge, 0.66)
    mesh.shard([s * 0.21, 0.33, -0.17], [s * 0.69, 0.81, -0.51], 0.147, mid)
  }
  mesh.shard([0, -0.32, 0.18], [0, 0.43, 0.29], 0.086, light, 1.45)
  return mesh
}

function seerOrbit() {
  const mesh = new Carving()
  // Seven floating diamonds echo the seven projectiles of the cast.
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7
    const x = Math.sin(a) * 0.74,
      z = Math.cos(a) * 0.74
    mesh.shard([x, -0.14, z], [x, 0.19, z], 0.08, palette.seer.light, 1.9, 0.54)
    mesh.shard([x, 0, z], [Math.sin(a + 0.68) * 0.74, 0, Math.cos(a + 0.68) * 0.74], 0.024, palette.seer.edge, 1.1)
  }
  return mesh
}

function mask(kind: EnemyKind) {
  if (kind === 'ram') return ramHead()
  if (kind === 'seer') return seerEye()
  const mesh = new Carving()
  const { dark, mid, edge, light } = palette[kind]
  const heavy = kind === 'brute' || kind === 'boss'
  const high = kind === 'shooter'
  // The lightweight substitutes wear leather cowls and a bone face guard.
  // Broad brow and jaw, with the marksman's round brass sight over one eye.
  if (kind === 'grunt' || high) {
    mesh.loft(
      [[-.095,.16,.17],[.06,.244,.24],[.24,.269,.242,-.03],[.36,.205,.19,-.045],[.408,.083,.086,-.035],[.42,0,0]],
      [dark,mid,mid,dark,dark], 9)
    mesh.loft(
      [[-.039,.082,.08,.19],[.078,.17,.12,.207],[.14,.19,.103,.213],[.25,.192,.086,.2],[.29,.132,.096,.18]],
      [dark,high?brass:ivory,ink,mid],8)
    for (const side of SIDES) {
      const eye = side*.094
      mesh.shard([eye-.045,.2,.29],[eye+.045,.18,.29], high && side>0 ? .062:.028,light,1.8)
      mesh.shard([side*.15,.115,.26],[side*.068,-.025,.23],.029,brass)
    }
    return mesh.resize(.85,.94,.93)
  }
  // Recessed face inside a swept, pointed hood.
  mesh.loft(
    [
      [-0.09, 0, 0],
      [0, 0.22, 0.21],
      [0.22, 0.31, 0.31, -0.035],
      [0.36, 0.23, 0.24, -0.09],
      [0.45, 0, 0, heavy ? -0.15 : -0.35],
    ],
    [dark, dark, mid, edge],
    8,
  )
  mesh.loft(
    [
      [-0.05, 0, 0, 0.21],
      [0.12, 0.235, 0.15, 0.18],
      [0.25, 0.22, 0.13, 0.16],
      [0.35, 0, 0, 0.17],
    ],
    ink,
  )
  for (const s of SIDES) {
    const brow = heavy ? edge : ivory
    mesh.shard([0, 0.227, 0.298], [s * 0.3, 0.36, 0.1], 0.056, brow, 0, 0.55)
    mesh.shard([s * 0.19, 0.21, 0.235], [s * 0.105, -0.05, 0.31], 0.053, brow)
    mesh.shard([s * 0.017, 0.142, 0.35], [s * 0.19, 0.212, 0.292], 0.051, light, 4.2, 0.59)
    if (kind === 'boss') {
      mesh.shard([s * 0.14, 0.19, 0], [s * 0.555, 0.54, -0.05], 0.095, brass)
      mesh.shard([s * 0.4, 0.39, -0.035], [s * 0.42, 0.77, -0.16], 0.069, light, 0.48)
      mesh.shard([s * 0.32, 0.36, 0], [s * 0.24, 0.61, 0.035], 0.051, edge)
    } else if (heavy) {
      mesh.shard([s * 0.15, 0.11, 0], [s * 0.42, 0.4, 0.355], 0.115, ivory)
    } else if (kind === 'wing') {
      mesh.shard([s * 0.19, 0.17, 0], [s * 0.4, 0.61, -0.41], 0.07, edge)
    }
  }
  mesh.shard([0, 0.25, 0.24], [0, 0.435, -0.07], 0.06, light, 1.8, 0.44)
  return heavy ? mesh.resize(0.88, 0.9, 0.9) : mesh.resize(0.8, 0.88, 0.86)
}

function carapace(kind: EnemyKind) {
  if (kind === 'ram') return ramShell()
  if (kind === 'seer') return seerRobe()
  const mesh = new Carving()
  const { dark, mid, edge, light } = palette[kind]
  const heavy = kind === 'brute' || kind === 'boss'
  const width = heavy ? 0.53 : 0.355
  // Hollow belly, deep ribs: the waist is what lets the hips and the shoulders turn against each other.
  mesh.loft(
    [
      [-0.05, 0, 0],
      [0.02, heavy ? 0.2 : 0.142, heavy ? 0.17 : 0.128],
      [0.15, heavy ? 0.235 : 0.168, heavy ? 0.19 : 0.146, 0.008],
      [0.37, width, 0.272, 0.012],
      [0.56, width * 0.9, 0.236],
      [0.69, 0, 0],
    ],
    [ink, dark, shale, mid, dark],
    8,
  )
  mesh.loft(
    [
      [0.38, width * 0.8, 0.274],
      [0.54, width * 1.1, 0.314, -0.034],
      [0.65, 0.226, 0.24],
    ],
    [dark, mid],
    8,
  )
  for (const s of SIDES) {
    mesh.shard([0, 0.24, 0.267], [s * width, 0.55, 0.116], 0.069, heavy ? edge : ivory)
    mesh.shard([0, 0.28, -0.28], [s * width, 0.6, -0.21], 0.052, edge, 0.41)
    if (heavy) {
      for (let i = 0; i < 3; i++) {
        const x = s * (0.36 + i * 0.114)
        mesh.shard(
          [x * 0.7, 0.31, -0.11],
          [x * 1.34, 1.02 - i * 0.158, -0.57 + i * 0.11],
          0.17,
          i === 1 ? edge : mid,
          i === 1 ? 0.4 : 0,
        )
      }
    }
    if (kind === 'shooter' || kind === 'grunt') {
      // Paired crossed straps. The cylinder at the belt holds the marksman's cartridges.
      mesh.shard([s*.218,.17,.162],[-s*.267,.57,.235],.049,0x563320,0,.62)
      if(kind === 'shooter') mesh.shard([s*.27,.17,.07],[s*.27,.31,.095],.054,brass)
    }
  }
  if (kind === 'shooter' || kind === 'grunt') {
    mesh.shard([-.078,.39,.306],[.078,.39,.306],.064,brass,0,.87)
    return mesh
  }
  mesh.shard([0, 0.13, 0.255], [0, 0.53, 0.326], 0.088, light, 2.4, 0.61)
  mesh.shard([0, 0.105, -0.203], [0, 0.59, -0.366], 0.071, light, 1.2, 0.71)
  return mesh
}

/** The hips. One shape serves every upright kind; the big ones wear it wider. */
function pelvis() {
  const mesh = new Carving()
  mesh.loft(
    [
      [-0.15, 0, 0],
      [-0.09, 0.158, 0.122],
      [0.02, 0.202, 0.158],
      [0.075, 0.168, 0.142],
      [0.11, 0, 0],
    ],
    [ink, ink, brass, shale],
    8,
  )
  // Tassets hang over the hip joints and hide the seam to the thighs.
  for (const s of SIDES) {
    mesh.shard([s * 0.13, 0.05, 0.1], [s * 0.21, -0.27, 0.115], 0.075, shale, 0, 0.42)
    mesh.shard([s * 0.17, 0.04, -0.06], [s * 0.25, -0.22, -0.1], 0.07, ink, 0, 0.42)
  }
  mesh.shard([0, 0.06, 0.15], [0, -0.26, 0.135], 0.062, brass, 0, 0.36)
  return mesh
}

function mantle(kind: EnemyKind) {
  const { dark, mid, edge } = palette[kind]
  const mesh = new Carving()
  // Folded gores have staggered tips, edge piping and torn V-shaped gaps.
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.14
    const a: Point = [x - 0.081, 0, Math.abs(x) * 0.42]
    const b: Point = [x + 0.081, 0, Math.abs(x) * 0.42]
    const c: Point = [x * 1.45 - 0.109, -0.65, -0.16]
    const d: Point = [x * 1.45 + 0.109, -0.65, -0.16]
    const peak: Point = [x * 1.24, -0.47, -0.245]
    const tip: Point = [x * 1.98 + 0.04, -1.17 + (Math.abs(i) % 2) * 0.28 + i * 0.052, -0.42]
    mesh.tri(a, b, peak, mid)
    mesh.tri(a, peak, c, dark)
    mesh.tri(b, d, peak, mid)
    mesh.tri(c, peak, tip, mid)
    mesh.tri(peak, d, tip, Math.abs(i) === 2 ? edge : dark)
  }
  return mesh
}

function scytheWing(side: number) {
  const mesh = new Carving()
  const base: Point = [0, 0, 0],
    wrist: Point = [side * 0.68, 0.27, 0.15]
  mesh.shard(base, wrist, 0.14, 0x382639)
  mesh.shard(base, [side * 0.72, 0.31, 0.23], 0.057, 0xf5c057, 0.4)
  // Layer swept, hooked flight feathers around a brass leading edge.
  for (let i = 0; i < 6; i++) {
    const x = 1 - i / 6
    const a: Point = [side * (0.14 + 0.58 * x), 0.28 * x, 0.15 * x]
    const b: Point = [side * (0.34 + 1.49 * x), 0.34 * x - 0.15, -1.13 + 0.9 * x * x]
    mesh.shard(a, b, 0.165, i % 2 ? 0x7d3940 : 0x321f34, 0, 0.41)
    mesh.shard([a[0], a[1] + 0.12, a[2]], b, 0.042, i % 2 ? 0xf08d33 : 0xffdd85, 0.48)
  }
  mesh.shard(wrist, [side * 1.76, 0.28, -0.05], 0.098, 0xc2833a, 0.2)
  return mesh
}

function wing(side: number) {
  const mesh = new Carving()
  const { dark, mid, edge, light } = palette.wing
  const root: Point = [0, 0, 0]
  const claw: Point = [side * 0.71, 0.25, 0.158]
  const tips: Point[] = [
    [side * 1.48, 0.18, 0.11],
    [side * 1.32, 0.015, -0.48],
    [side * 1.03, -0.14, -0.87],
    [side * 0.58, -0.12, -1.14],
    [side * 0.21, -0.16, -0.83],
  ]
  mesh.shard(root, claw, 0.111, dark)
  mesh.shard(root, [side * 0.73, 0.34, 0.2], 0.053, light, 0.9)
  for (let i = 0; i < tips.length; i++) {
    const tip = tips[i]
    const base = i <= 2 ? claw : root
    mesh.shard(base, tip, 0.046, i % 2 ? dark : light, i % 2 ? 0 : 1.14)
    if (!i) continue
    const prev = tips[i - 1]
    const notch: Point = [(tip[0] + prev[0]) * 0.404, tip[1] - 0.065, (tip[2] + prev[2]) * 0.408]
    mesh.tri(base, notch, prev, i % 2 ? edge : mid)
    mesh.tri(base, tip, notch, i % 2 ? mid : dark)
  }
  mesh.tri(root, claw, tips[2], mid)
  return mesh
}

/**
 * The face a blade leaves: a flat, ragged plate in the XZ plane, normal +Y.
 * Flesh shows meat and a spine; the stone kinds show a molten core in their
 * own light colour inside a dark shell.
 */
function cutFace(kind: EnemyKind) {
  const mesh = new Carving()
  const flesh = kind === 'grunt' || kind === 'shooter'
  const { dark, light } = palette[kind]
  const rim: Point[] = []
  const inner: Point[] = []
  const sides = 11
  for (let i = 0; i < sides; i++) {
    const a = (i * TAU) / sides
    const ragged = 0.86 + 0.14 * Math.sin(i * 2.7 + kind.length)
    rim.push([Math.sin(a) * ragged, 0, Math.cos(a) * ragged])
    inner.push([Math.sin(a) * ragged * 0.62, 0.012, Math.cos(a) * ragged * 0.62])
  }
  const center: Point = [0, 0.02, 0]
  for (let i = 0; i < sides; i++) {
    const k = (i + 1) % sides
    mesh.tri(rim[i]!, rim[k]!, inner[i]!, flesh ? 0x3c0710 : dark)
    mesh.tri(inner[i]!, rim[k]!, inner[k]!, flesh ? 0x5a0b16 : shale)
    mesh.tri(inner[i]!, inner[k]!, center, flesh ? (i % 2 ? 0x9e1424 : 0xc0242c) : light, flesh ? 0.32 : 1.6)
  }
  if (flesh) {
    // A pale spine in the middle of the wound.
    mesh.loft(
      [
        [0.03, 0.14, 0.12],
        [0.06, 0.1, 0.09],
        [0.08, 0, 0],
      ],
      0xead8b4,
      6,
      0.08,
    )
  }
  return mesh
}

function halo() {
  const mesh = new Carving()
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16
    const point = (r: number, angle: number): Point => [Math.sin(angle) * r, Math.cos(angle) * r, 0]
    mesh.shard(point(0.81, a), point(0.81, a + 0.32), 0.046, palette.boss.light, 2, 0.5)
    if (i % 2 === 0) mesh.shard(point(0.72, a), point(1.02, a), 0.064, brass)
  }
  return mesh
}

function limbs() {
  const thigh = new Carving()
  thigh.loft(
    [
      [-0.51, 0, 0],
      [-0.41, 0.071, 0.087],
      [-0.27, 0.088, 0.112, -0.006],
      [-0.08, 0.122, 0.142],
      [0.045, 0, 0],
    ],
    [ink, ink, shale, ink],
  )
  const shin = new Carving()
  // The calf sits high and to the back, over a thin ankle.
  shin.loft(
    [
      [-0.475, 0.055, 0.066],
      [-0.34, 0.056, 0.067, -0.004],
      [-0.15, 0.086, 0.106, -0.02],
      [0, 0.083, 0.102],
      [0.075, 0, 0],
    ],
    [ink, ink, shale, brass],
  )
  shin.shard([0, -0.34, 0.07], [0, 0.08, 0.098], 0.058, 0x917573, 0, 0.72)
  shin.shard([0, -0.02, 0.07], [0, 0.13, 0.13], 0.05, brass, 0, 0.4)
  const foot = new Carving()
  foot.loft(
    [
      [-0.083, 0.076, 0.165, 0.055],
      [-0.03, 0.082, 0.175, 0.055],
      [0.09, 0, 0, -0.03],
    ],
    [ink, shale],
  )
  for (const i of [-1, 0, 1]) foot.shard([i * 0.05, -0.045, 0.16], [i * 0.078, -0.078, 0.33], 0.034, 0x917573, 0, 0.35)
  const arm = new Carving()
  arm.loft(
    [
      [-0.44, 0, 0],
      [-0.365, 0.058, 0.062],
      [-0.2, 0.084, 0.094],
      [-0.07, 0.096, 0.106],
      [0.01, 0.146, 0.148],
      [0.1, 0.112, 0.118],
      [0.155, 0, 0],
    ],
    [ink, ink, ink, brass, shale, 0x927276],
  )
  const claws = [false, true].map((heavy) => {
    const mesh = new Carving()
    mesh.loft(
      [
        [-0.52, 0, 0],
        [-0.44, 0.076, 0.108],
        [-0.37, 0.058, 0.07],
        [-0.16, 0.098, 0.108],
        [-0.09, 0.094, 0.104],
        [0.05, 0, 0],
      ],
      [shale, ink, heavy ? 0x9a4933 : 0x7a5255, brass, ink],
    )
    // Long hooked talons: a straight knuckle and a curved tip.
    for (const i of [-1, 0, 1]) {
      const x = i * 0.056
      const knuckle: Point = [x * 1.45, i ? -0.585 : -0.61, 0.07]
      mesh.shard([x, -0.4, 0.015], knuckle, 0.036, shale, 0, 0.5)
      mesh.shard(
        knuckle,
        [x * 1.75, i ? -0.72 : -0.775, 0.018],
        0.03,
        heavy ? palette.brute.light : ivory,
        heavy ? 0.5 : 0,
        0.2,
      )
    }
    mesh.shard([0.05, -0.39, 0.05], [0.115, -0.52, 0.12], 0.028, heavy ? palette.brute.light : ivory, heavy ? 0.5 : 0)
    if (heavy) mesh.shard([0, -0.36, -0.07], [0, 0.08, -0.22], 0.078, palette.brute.edge, 0.6)
    return mesh
  })
  return { thigh, shin, foot, arm, claw: claws[0], fist: claws[1] }
}

function material() {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })
  // Keep the scene lights and fog. Ordinary colour multiplication cannot
  // flash the black recesses of a mask or extinguish eyes on a fallen body.
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 reaction;\n' +
      shader.vertexShader.replace('#include <color_vertex>', 'vColor = color; reaction = instanceColor;')
    shader.fragmentShader =
      'varying vec3 reaction;\n' +
      shader.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb *= vColor.rgb;').replace(
        '#include <opaque_fragment>',
        `
        float vitality = 1.0 + min(0.0, reaction.r);
        outgoingLight += vColor.rgb * (0.16 + vColor.a * pow(vitality, 4.0));
        outgoingLight = outgoingLight * vitality + max(reaction, vec3(0.0));
        #include <opaque_fragment>
      `,
      )
  }
  return mat
}

function figures(batch: (name: string, carving: Carving, count?: number) => THREE.InstancedMesh) {
  const { thigh, shin, foot, arm, claw, fist } = limbs()
  return {
    heads: ENEMY_KINDS.map((kind) => batch(kind + '-head', mask(kind))),
    chests: ENEMY_KINDS.map((kind) => batch(kind + '-chest', carapace(kind))),
    cloth: ENEMY_KINDS.map((kind) =>
      kind === 'boss' ? batch(kind + '-mantle', mantle(kind)) : null,
    ),
    halo: batch('halo', halo()),
    orbit: batch('seer-orbit', seerOrbit()),
    hoof: batch('ram-hoof', hoof(), 4),
    blades: SIDES.map((s) => batch('shrike-' + s, scytheWing(s))),
    wings: SIDES.map((s) => batch('wing-' + (s === -1 ? 'left' : 'right'), wing(s))),
    cuts: ENEMY_KINDS.map((kind) => batch(kind + '-cut', cutFace(kind), 2)),
    pelvis: batch('pelvis', pelvis()),
    thigh: batch('thigh', thigh, 4),
    shin: batch('shin', shin, 2),
    foot: batch('foot', foot, 2),
    arm: batch('arm', arm, 2),
    claw: batch('claw', claw, 2),
    fist: batch('fist', fist, 2),
  }
}

/** Equal length upper and lower legs form two right triangles about the
 * hip-to-ankle line. Compose their axes directly, also for reversed hocks. */
class LegAxes {
  hipC = 1
  hipS = 0
  kneeC = 1
  kneeS = 0
  footC = 1
  footS = 0

  flying(hip: number, knee: number, foot: number) {
    this.hipC = Math.cos(hip)
    this.hipS = Math.sin(hip)
    this.kneeC = Math.cos(knee)
    this.kneeS = Math.sin(knee)
    this.footC = Math.cos(foot)
    this.footS = Math.sin(foot)
  }

  plant(reach: number, height: number, buckle: number, toe: number, hoof = 0) {
    // All coordinates are local to the hip, in metres.
    const span = Math.sqrt(reach * reach + height * height)
    let up = span ? height / span : 1
    let along = span ? -reach / span : 0
    if (buckle) {
      const c = Math.cos(buckle),
        s = Math.sin(buckle)
      const rotated = up * c - along * s
      along = along * c + up * s
      up = rotated
    }
    const c = clamp(span / (2 * (hoof ? HOOF : LEG)), hoof ? 0 : 0.02, 1)
    const s = (hoof || -1) * Math.sqrt(1 - c * c)
    this.hipC = up * c - along * s
    this.hipS = along * c + up * s
    this.kneeC = c * c - s * s
    this.kneeS = -2 * s * c
    if (hoof) return
    // Undo the shin angle so the sole stays planted until toe-off.
    const flatC = up * c + along * s,
      flatS = up * s - along * c
    const peelC = Math.cos(toe),
      peelS = Math.sin(toe)
    this.footC = flatC * peelC - flatS * peelS
    this.footS = flatS * peelC + flatC * peelS
  }
}

class Pose {
  tear = 0
  woundZone?: HitZone
  shrike = false
  hip = STAND
  pitch = 0
  twist = 0
  roll = 0
  nod = 0
  advance = 1
  lateral = 0
  reach = 0
  phase = 0
  stride = 0
  windup = 0
  strike = 0
  stagger = 0
  buckle = 0
  spread = 0
  flap = 0
  trailing = 0
  turn = 0
  side = 1
  /** The wing side a flyer has lost, or 0. */
  crippled = 0
  /** 0 walks, 1 runs with both feet off the ground between steps. */
  run = 0
  length = 1
  lift = 1
  /** Hips: turn, tilt and the shift onto the standing leg. */
  sway = 0
  tip = 0
  shift = 0
  gaze = 0
  /** Each arm: swing, spread, elbow and the roll of the forearm. */
  swingL = 0
  swingR = 0
  openL = 0.2
  openR = 0.2
  elbowL = -0.6
  elbowR = -0.6
  /** Overlap: what the loose ends still have to catch up with. */
  dragX = 0
  dragZ = 0
}

/** An underdamped joint. Blows and changes of speed push it; it swings past and settles. */
class Spring {
  at = 0
  speed = 0
  step(dt: number, aim = 0, stiff = 190, damp = 11) {
    if (this.speed === 0 && this.at === aim) return
    for (let left = dt; left > 0; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120)
      this.speed += ((aim - this.at) * stiff - this.speed * damp) * h
      this.at = clamp(this.at + this.speed * h, -1.1, 1.1)
    }
  }
  reset() {
    this.at = this.speed = 0
  }
}

class Motion {
  generation = -1
  hitGeneration = -1
  readonly charge = new Conduction()
  currentZone: HitZone = 'core'
  currentSide = 1
  elapsed = 0
  x = 0
  y = 0
  warning = 0
  release = 1
  impact = 1
  dx = 0
  dy = 0
  force = 0
  recovery = 0.3
  torque = 0
  impactTint: keyof typeof elements = 'physical'
  ballistic = false
  cut = false
  angle = 0
  advance = 1
  lateral = 0
  zone: HitZone = 'core'
  manner: Manner = MANNERS.grunt[0]
  blow: Blow = BLOWS.grunt[0]
  blows = 0
  pace = 0
  /** Spine, shoulders and hips each carry their own momentum. */
  nod = new Spring()
  bank = new Spring()
  coil = new Spring()
  /** The arms, the head and the cloth trail behind the spine. */
  dragX = new Spring()
  dragZ = new Spring()
  pose = new Pose()
  chest = new THREE.Matrix4()
  head = new THREE.Matrix4()
  arms = SIDES.map(() => new THREE.Matrix4())
  shins = SIDES.map(() => new THREE.Matrix4())
}

const rest = new Pose()
const elements = {
  physical: new THREE.Color(0xffdfac),
  fire: new THREE.Color(0xff5014),
  ice: new THREE.Color(0x56deff),
  electric: new THREE.Color(0xa58eff),
  poison: new THREE.Color(0x85e729),
}

// A resting body only needs the final matrices and a common tint. Fixed
// storage per pool slot, with no skeleton solves or matrix allocation during replay.
class RestFrame {
  count = 0
  blood = false
  tint = new THREE.Color()
  meshes: THREE.InstancedMesh[] = new Array(48)
  transforms = new Float32Array(16 * 48)

  save(mesh: THREE.InstancedMesh, matrix: THREE.Matrix4) {
    this.meshes[this.count] = mesh
    matrix.toArray(this.transforms, this.count++ * 16)
  }
  replay(scratch: THREE.Matrix4) {
    for (let i = 0; i < this.count; i++) {
      const mesh = this.meshes[i]
      if (mesh.count === mesh.instanceMatrix.count) continue
      mesh.setMatrixAt(mesh.count, scratch.fromArray(this.transforms, i * 16))
      mesh.setColorAt(mesh.count++, this.tint)
    }
  }
}

const SOFT = new Set<string>(['katana', 'sun', 'flame', 'mortar', 'lantern', 'censer'])

// A body can move every frame while its reaction colour stays constant. Compare
// the stored Float32 values, including the neutral colour when a flash ends.
export class ReactionMesh extends THREE.InstancedMesh {
  private first = Infinity
  private end = 0

  constructor(geometry: THREE.BufferGeometry, material: THREE.Material, capacity: number) {
    super(geometry, material, capacity)
    this.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3)
    this.instanceColor.setUsage(THREE.DynamicDrawUsage)
  }

  override setColorAt(index: number, color: THREE.Color) {
    const row = this.instanceColor!.array
    const at = index * 3
    const r = Math.fround(color.r), g = Math.fround(color.g), b = Math.fround(color.b)
    if (row[at] === r && row[at + 1] === g && row[at + 2] === b) return
    row[at] = r
    row[at + 1] = g
    row[at + 2] = b
    this.first = Math.min(this.first, index)
    this.end = Math.max(this.end, index + 1)
  }

  flushColors() {
    if (!this.end) return
    // Include pending slots even if this frame draws fewer bodies. They may
    // become visible again with exactly the same colour after a missed draw.
    upload(this.instanceColor!, this.first, this.end)
    this.first = Infinity
    this.end = 0
  }
}

// Reuse one skeleton to pose every instance. Only the transforms needed by
// surface marks and the pose at the instant of defeat persist between frames.
export class Foes {
  readonly batches: THREE.InstancedMesh[] = []
  private readonly models: ReturnType<typeof figures>
  // One bounded draw, using the same joint matrices as the skin, for the brief electrical silhouette.
  private readonly bones = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(1),
    new THREE.MeshBasicMaterial({
      depthWrite: false,
      depthTest: false,
      transparent: true,
      opacity: 0.87,
      toneMapped: false,
    }),
    512,
  )
  private readonly glow = new THREE.Color()
  private voltage = 0
  private readonly filaments = new THREE.InstancedMesh(
    filament(),
    new THREE.MeshBasicMaterial({
      vertexColors: true, depthWrite: false, depthTest: false, transparent: true,
      blending: THREE.AdditiveBlending, toneMapped: false,
    }),
    96,
  )
  private current = 0
  private currentZone: HitZone = 'core'
  private currentSide = 1
  /** How far a dead body's limbs have gone slack, from 0 to 1. */
  private limp = 0
  private readonly material = material()
  private readonly motion: Motion[]
  private readonly captured = new WeakMap<FallenActor, Pose>()
  private readonly resting: RestFrame[]
  private recording?: RestFrame
  private readonly falling = new Pose()
  private readonly tint = new THREE.Color()
  private readonly base = new THREE.Matrix4()
  private readonly trunk = new THREE.Matrix4()
  private readonly upper = new THREE.Matrix4()
  private readonly lower = new THREE.Matrix4()
  private readonly detail = new THREE.Matrix4()
  private readonly scaled = new THREE.Matrix4()
  private readonly shift = new THREE.Matrix4()
  private readonly axis = new THREE.Vector3()
  private readonly rotation = new THREE.Quaternion()
  private readonly incline = new THREE.Quaternion()
  private readonly euler = new THREE.Euler()
  private readonly position = new THREE.Vector3()
  private readonly scale = new THREE.Vector3()

  constructor(capacity: number, fallenCapacity: number) {
    this.resting = Array.from({ length: fallenCapacity }, () => new RestFrame())
    this.motion = Array.from({ length: capacity }, () => new Motion())
    this.bones.name = 'foe-induction'
    this.bones.count = 0
    this.bones.renderOrder = 3
    this.bones.frustumCulled = false
    this.bones.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.bones.setColorAt(0, this.glow)
    this.filaments.name = 'foe-current'
    this.filaments.count = 0
    this.filaments.renderOrder = 4
    this.filaments.frustumCulled = false
    this.filaments.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.filaments.setColorAt(0, this.glow)
    this.filaments.instanceColor!.setUsage(THREE.DynamicDrawUsage)
    this.batches.push(this.bones, this.filaments)
    this.models = figures((name, carving, count = 1) => {
      const capacityPerJoint = count * (capacity + fallenCapacity)
      const mesh = new ReactionMesh(carving.geometry(), this.material, capacityPerJoint)
      mesh.name = 'foe-' + name
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      mesh.count = 0
      mesh.frustumCulled = false
      this.batches.push(mesh)
      return mesh
    })
  }

  clear() {
    for (const m of this.motion) {
      m.generation = m.hitGeneration = -1
      m.charge.clear()
    }
    for (const mesh of this.batches) mesh.count = 0
  }

  dispose() {
    for (const mesh of this.batches) mesh.geometry.dispose()
    this.bones.material.dispose()
    this.filaments.material.dispose()
    this.material.dispose()
  }

  contact(enemy: Enemy, point: THREE.Vector3) {
    const m = this.motion[enemy.id]
    const side = point.x < 0 ? 0 : 1
    const sign = SIDES[side]
    const heavy = enemy.kind === 'boss' || enemy.kind === 'brute'
    if (point.y > 1.45) {
      point.y -= STAND + NECK
      point.z += 0.028 * Math.sign(point.z)
      return point.applyMatrix4(m.head)
    }
    if (point.y < 0.65 && enemy.kind === 'seer') {
      point.set(sign * 0.17, -0.24, Math.sign(point.z) * 0.11)
      return point.applyMatrix4(m.chest)
    }
    if (point.y < 0.65 && enemy.kind !== 'wing') {
      point.set(sign * 0.04, point.y - 0.5, Math.sign(point.z) * 0.1)
      return point.applyMatrix4(m.shins[side])
    }
    if (Math.abs(point.x) > 0.33) {
      point.set(sign * 0.086, point.y - 1.33, Math.sign(point.z) * 0.08)
      return point.applyMatrix4(m.arms[side])
    }
    if (enemy.kind === 'ram') {
      point.set(point.x * 1.24, 0.31, point.z * 1.92)
      return point.applyMatrix4(m.chest)
    }
    point.y -= STAND
    if (heavy) point.x *= 1.37
    return point.applyMatrix4(m.chest)
  }

  hit(event: CombatEvent) {
    if (event.targetId === undefined) return
    const m = this.motion[event.targetId]
    if (!m || event.targetGeneration === undefined || event.targetGeneration < m.generation) return
    if (m.hitGeneration !== event.targetGeneration) m.charge.clear()
    m.hitGeneration = event.targetGeneration
    const round = m.charge.strike(event)
    m.zone = event.zone
    m.impactTint = event.element
    const length = Math.hypot(event.dx, event.dy) || 1
    m.dx = event.dx / length
    m.dy = event.dy / length
    const profile = reaction(event)
    const recent = m.generation === event.targetGeneration && m.impact < 0.11
    const carry = recent ? m.force * 0.33 * (1 - m.impact / 0.11) : 0
    m.impact = 0
    // Fire, spirits, shells and a swung weight shove or burn: none of them snaps a body back like a bullet.
    m.ballistic = !event.powerId && event.source === event.weapon && !!event.weapon && !SOFT.has(event.weapon)
    const through = m.ballistic && event.exitX !== undefined
    m.recovery = profile.recovery * (event.primed ? 1.18 : through ? .84 : 1)
    m.cut =
      !event.powerId &&
      (event.weapon === 'katana' || event.weapon === 'sun') &&
      event.source !== 'level' &&
      event.source !== 'counter'
    const edge = (event.x - m.x) * m.dy - (event.y - m.y) * m.dx
    m.torque = event.eccentricity ?? clamp(edge * 2.4, -1, 1)
    if (round) {
      m.currentZone = event.zone
      m.currentSide = Math.sign(m.torque) || m.pose.side
    }
    if (m.cut && !m.torque) m.torque = (event.source === 'launch' ? -1 : 1) * (event.zone === 'arm' ? -1 : 1)
    const heading = m.angle
    const push = profile.force * (through ? .74 : 1) * (event.enemyKind === 'brute' || event.enemyKind === 'boss' ? 0.5 : 1)
    m.nod.speed += (m.dx * Math.sin(heading) + m.dy * Math.cos(heading)) * push * (event.zone === 'leg' ? -2.4 : 4.2)
    m.bank.speed -= (m.dx * Math.cos(heading) - m.dy * Math.sin(heading)) * push * 4
    m.coil.speed += m.torque * push * 7.5
    m.force = clamp((0.79 + event.power * 0.01) * profile.force * (event.primed ? 1.19 : 1) + carry, 0.48, 1.77)
  }

  capture(body: FallenActor, event: CombatEvent) {
    this.resting[body.slot].count = 0
    body.current = discharge(event)
    body.currentSide = Math.sign(event.eccentricity ?? 0) || 1
    const m = event.targetId === undefined ? undefined : this.motion[event.targetId]
    const pose = this.captured.get(body) ?? new Pose()
    Object.assign(pose, m && m.generation === event.targetGeneration ? m.pose : rest)
    if (m && m.generation === event.targetGeneration) {
      body.facing = m.angle
      if (body.missing === 'arm' || body.missing === 'leg') {
        const side = Math.cos(m.angle) * event.dy - Math.sin(m.angle) * event.dx
        pose.side = Math.sign(side * (event.eccentricity ?? 0)) || pose.side
      }
    }
    this.captured.set(body, pose)
  }

  // Most of a crowd samples the same simulation interval, even at variable refresh.
  private interval = -1
  private settle = 0
  private strideRate = 0
  private advanceRate = 0

  live(enemy: Enemy, heading: number, elapsed: number, dt: number) {
    const m = this.motion[enemy.id]
    const p = m.pose
    const kind = enemy.kind
    const size = foeSize(enemy)
    const ram = kind === 'ram'
    const heavy = ram || kind === 'brute' || kind === 'boss'
    // A flyer that lost a wing comes down and fights on foot.
    const crippled = kind === 'wing' ? enemy.crippled : 0
    const hovering = (kind === 'wing' && !crippled) || kind === 'seer'
    const ranged = hovering || kind === 'shooter' || kind === 'boss'
    const seed = enemy.id * 2.399 + enemy.generation
    if (m.generation !== enemy.generation) {
      m.generation = enemy.generation
      m.elapsed = elapsed
      m.angle = heading
      m.advance = 1
      m.lateral = 0
      m.x = enemy.x
      m.y = enemy.y
      if (m.hitGeneration !== enemy.generation) {
        m.impact = 1
        m.charge.clear()
      }
      m.release = 1
      m.warning = 0
      m.pace = 0
      for (const joint of [m.nod, m.bank, m.coil, m.dragX, m.dragZ]) joint.reset()
      m.blows = enemy.id * 7 + enemy.generation * 3
      const manners = MANNERS[kind]
      m.manner = manners[(enemy.id + enemy.generation * 5) % manners.length]
      m.blow = BLOWS[kind][0]
      Object.assign(p, rest)
      p.phase = seed % 1
      p.side = (enemy.id + enemy.generation) % 2 ? 1 : -1
    }
    // Measure strides at simulation frequency. A second render of one tick on a
    // 120 Hz display must not be interpreted as the creature standing still.
    const delta = Math.atan2(Math.sin(heading - m.angle), Math.cos(heading - m.angle))
    const turned = delta * (1 - Math.exp(-dt * (heavy ? 9 : 15)))
    m.angle += turned
    if (!ram || (!enemy.chargeTime && !enemy.telegraph)) heading = m.angle
    let hx = Math.sin(heading),
      hz = Math.cos(heading)
    const sample = elapsed - m.elapsed
    if (dt > 0 && sample > 0) {
      m.elapsed = elapsed
      if (sample !== this.interval) {
        this.interval = sample
        this.settle = 1 - Math.exp(-sample * 9)
        this.strideRate = 1 - Math.exp(-sample * 12)
        this.advanceRate = 1 - Math.exp(-sample * 15)
      }
      const dx = enemy.x - m.x,
        dy = enemy.y - m.y
      const length = Math.hypot(dx, dy)
      const distance = length / size
      if (length > 0.001 && m.impact > 0.14) {
        const rate = this.advanceRate
        m.advance = mix(m.advance, (dx * hx + dy * hz) / length, rate)
        m.lateral = mix(m.lateral, (dx * hz - dy * hx) / length, rate)
      }
      const moving = !hovering && !enemy.telegraph && enemy.z < 0.06
      const speed = moving ? distance / sample : 0
      m.pace = mix(m.pace, speed, this.settle)
      p.run = ram ? (enemy.chargeTime ? 1 : 0) : heavy ? 0 : smooth(m.pace, 1.7, 3)
      p.length = m.manner.stride * (1 + 0.12 * p.run)
      // A planted foot covers exactly the ground the body does while it bears weight.
      const cycle = ram ? 1.38 + 0.9 * p.run : (0.74 * p.length) / stance(p.run)
      if (moving) p.phase = (p.phase + Math.min(sample * (ram ? 5 : 3.4), distance / cycle)) % 1
      const weight = Math.min(1, speed / 0.79)
      const before = p.stride
      p.stride = mix(p.stride, weight, this.strideRate)
      // Setting off throws the shoulders back, stopping throws them forward.
      m.nod.speed -= (p.stride - before) * 2.6
      m.x = enemy.x
      m.y = enemy.y
    }
    m.charge.step(dt)
    m.impact += dt
    m.release += dt

    // Follow the actual warning edge, including the longer tutorial windup.
    if (enemy.telegraph > 0) {
      if (!m.warning) {
        const blows = BLOWS[kind]
        m.blow = blows[m.blows++ % blows.length]
      }
      m.warning = Math.max(enemy.telegraph, m.warning)
      p.strike = 1 - smooth(enemy.telegraph, 0, 0.062)
      p.windup = (0.2 + 0.8 * smooth(1 - enemy.telegraph / m.warning, 0, 0.72)) * (1 - p.strike)
    } else {
      if (m.warning > 0) {
        m.warning = 0
        m.release = 0.062
        // Follow-through: the blow carries the shoulders past the target.
        m.coil.speed += p.side * m.blow.strike.twist * (heavy ? 5 : 8)
        m.nod.speed += heavy ? 3.4 : 2.6
      }
      p.windup = 0
      p.strike = 1 - smooth(m.release, 0.13, heavy ? 0.58 : 0.44)
    }
    const walk = Math.cos(p.phase * TAU) * p.stride
    const heave = Math.sin(p.phase * TAU) * p.stride
    // Counted from the middle of the left foot's time on the ground.
    const beat = (p.phase - stance(p.run) / 2) * TAU
    const load = Math.cos(beat) * p.stride
    const twice = Math.cos(beat * 2)
    if (dt > 0) {
      const rate = clamp(turned / dt, -5, 5)
      m.nod.step(dt)
      m.bank.step(dt, hovering ? -rate * 0.1 : -rate * 0.055)
      m.coil.step(dt, rate * 0.03)
      m.dragX.step(dt, m.nod.at + m.nod.speed * 0.045, 120, 8)
      m.dragZ.step(dt, m.bank.at + m.bank.speed * 0.045, 120, 8)
    }
    const manner = m.manner
    const { wind, strike } = m.blow
    const breath = Math.sin(elapsed * (heavy ? 2.7 : 4.2) + seed)
    const zapped = enemy.statusTime > 0 && enemy.statusElement === 'electric' && !roundStatus(enemy)
    const bolt = zapped && enemy.statusPower === 'lightning'
    const age = bolt ? Math.max(0, 2.2 - enemy.statusTime) : 0
    if (bolt) m.charge.scar = Math.max(m.charge.scar, 1 - age * 0.68)
    const twitch = zapped ? smooth(enemy.statusTime, 1.77, 2.2) : 0
    const air = hovering ? 0 : Math.min(1, enemy.z * 3)
    const limp = heavy || hovering ? 0 : 1 - smooth(enemy.health / Math.max(1, enemy.maxHealth), 0.08, 0.46)
    const recovery = m.impact / m.recovery
    const flinch = m.force * (heavy ? 0.62 : 1) * (1 - smooth(recovery, 0.15, 1))
    const snap = flinch * (0.38 + 0.62 * smooth(m.impact, 0, m.charge.current ? 0.023 : 0.06))
    const forward = m.dx * hx + m.dy * hz
    const across = m.dx * hz - m.dy * hx
    const lead = p.side
    const recover = Math.sin(recovery * 5.8) * (1 - smooth(recovery, 0.43, 1.15))
    p.advance = m.advance
    p.lateral = m.lateral
    const whip = m.force * (heavy ? 0.44 : 1) * m.torque * recover
    p.reach = (m.zone === 'arm' ? 0.54 : 0.21) * whip
    p.stagger = snap + limp * 0.22
    p.buckle = (m.zone === 'leg' ? snap : 0) + limp * (0.16 + 0.1 * walk)
    p.spread = air * 0.43 + snap * 0.51
    p.flap = Math.sin(elapsed * 13 + seed) * 0.91 + 0.13 + p.windup * 0.42 - p.strike * 0.57
    p.shrike = Boolean(enemy.shrike)
    p.crippled = crippled
    if (enemy.shrike && !crippled) {
      // The Shrike cups both wings before release, folds into a dart and flares on the climb.
      if (enemy.telegraph) p.flap = 0.3 + 0.93 * p.windup
      if (enemy.chargeTime) p.flap = -0.75 + 1.1 * (1 - smooth(enemy.chargeTime, 0, 0.19))
    }
    if (crippled) {
      // The remaining wing beats in panic while it spirals down, then drags.
      const falling = enemy.z > 0.05
      p.flap = falling ? Math.sin(elapsed * 31 + seed) * 1.25 : -0.55 + Math.sin(elapsed * 7 + seed) * 0.2
      if (falling) {
        heading += elapsed * 13 * crippled
        hx = Math.sin(heading)
        hz = Math.cos(heading)
      }
    }
    p.trailing =
      0.2 +
      p.stride * 0.3 +
      p.run * 0.2 +
      breath * 0.08 +
      twice * p.stride * 0.07 +
      air * 0.26 -
      m.dragX.at * 0.6
    p.turn = elapsed * 0.57 + seed
    // Highest over the standing leg in a walk, lowest over it in a run.
    const bob = twice * p.stride * mix(0.024, -0.05, p.run)
    p.lift = manner.lift
    p.shift = -load * 0.05 * manner.sway * (1 - 0.5 * p.run)
    p.sway = walk * 0.2 + m.coil.at * 0.3
    p.tip = -load * 0.075 * manner.sway
    p.hip =
      (hovering ? 0.38 : STAND - manner.crouch - p.run * 0.03) +
      breath * 0.009 +
      bob +
      p.windup * wind.hip +
      p.strike * strike.hip -
      p.buckle * 0.21 -
      snap * 0.05
    const focus = 1 - 0.75 * Math.max(p.windup, p.strike)
    p.pitch =
      (manner.lean + p.stride * manner.rush) * focus +
      breath * 0.03 +
      p.windup * wind.pitch +
      p.strike * strike.pitch +
      forward * snap * 0.42 -
      air * 0.43 +
      m.nod.at * 0.8 -
      bob * 0.9
    p.twist =
      -walk * (0.2 + 0.08 * p.run) * manner.sway +
      lead * (p.windup * wind.twist + p.strike * strike.twist) +
      lead * recover * (m.zone === 'arm' ? 0.56 : 0.24) +
      m.coil.at * 0.8
    p.roll =
      load * 0.05 * manner.sway +
      lead * p.windup * 0.1 -
      across * snap * 0.5 +
      twitch * 0.093 +
      p.buckle * lead * 0.24 +
      m.bank.at * 0.8
    // The eyes stay on the prey while the body works underneath them.
    p.gaze = -0.86 * p.twist + (1 - p.stride) * (1 - p.windup - p.strike) * Math.sin(elapsed * 0.9 + seed * 3) * 0.22
    p.dragX = m.dragX.at
    p.dragZ = m.dragZ.at
    p.nod =
      -0.24 - 0.76 * p.pitch - m.dragX.at * 0.45 + forward * snap * (m.zone === 'head' ? 0.63 : 0.21) + twitch * 0.19
    if (m.ballistic && recovery < 1) {
      // The hit shoulder turns first. The head trails the torso, then catches
      // up as the support leg bends. Glancing shots transfer the most torque.
      const turn = m.torque * snap
      p.twist += turn * (m.zone === 'arm' ? 0.72 : 0.44)
      p.roll -= turn * 0.28
      p.nod += forward * snap * Math.cos(recovery * 6.28) * (m.zone === 'head' ? 0.51 : 0.16)
      p.hip -= snap * (m.zone === 'leg' ? 0.115 : 0.052) * smooth(recovery, 0.06, 0.46)
    }
    if (ram) {
      // Brace on all four hooves, then tuck the horns for the whole rush.
      if (enemy.chargeTime) p.strike = 1
      const brace = p.windup + p.strike
      const gallop = p.run * p.stride
      p.hip =
        0.725 +
        0.03 * bob +
        0.055 * gallop * Math.sin(p.phase * TAU) -
        0.15 * brace * (1 - 0.6 * p.run) -
        p.buckle * 0.095
      // At a gallop the whole spine rocks from the hind legs to the front.
      p.pitch =
        0.14 * brace +
        0.04 * heave +
        gallop * 0.17 * Math.sin(p.phase * TAU + 1.1) +
        forward * snap * 0.22 +
        m.nod.at * 0.3
      p.roll *= 0.48
      p.twist = 0.067 * walk + p.side * recover * 0.15
      p.nod =
        0.22 * brace -
        0.15 +
        0.06 * breath +
        0.07 * twice * p.stride +
        forward * snap * 0.36 -
        m.dragX.at * 0.4
      p.gaze = -0.61 * p.twist
    } else if (kind === 'seer') {
      p.hip = 0.56 + p.windup * 0.17 - p.strike * 0.09
      p.pitch *= 0.63
      p.turn = elapsed * 1.64 + seed + p.windup * 1.33
    }
    if (enemy.shrike && !crippled) {
      if (enemy.chargeTime) {
        const lift = smooth(1 - enemy.chargeTime / dive.duration, 0.69, 1)
        p.pitch = 1.31 - 1.47 * lift + 0.18 * snap
        p.nod = -0.88 * p.pitch
        p.roll = lead * 0.29 * (1 - lift)
        p.spread = 0.13 + lift * 0.66
        p.strike = 1 - lift
      } else p.roll += (enemy.id % 2 ? 1 : -1) * 0.34 * (1 - p.windup)
    }
    if (m.cut && recovery < 1) {
      // The leading joint gives way first; the rest of the body catches up.
      const torque = snap * m.torque
      if (m.zone === 'leg') {
        p.hip -= 0.14 * snap
        p.buckle += 0.38 * snap
      } else if (m.zone === 'head') p.nod -= 0.68 * snap
      else if (m.zone === 'arm') p.reach += 0.61 * torque
      else p.pitch += 0.35 * snap
      switch (kind) {
        case 'ram':
          p.nod += 0.46 * snap
          p.roll -= torque * 0.31
          break
        case 'brute':
          p.hip -= 0.092 * snap
          p.pitch += 0.29 * snap
          break
        case 'boss':
          p.turn += 1.6 * torque
          p.spread += 0.27 * snap
          break
        case 'wing':
          p.flap -= 1.17 * snap
          p.roll += torque * 0.64
          break
        case 'seer':
          p.turn += 1.9 * torque
          p.hip -= 0.16 * snap
          break
        case 'shooter':
          p.spread += 0.38 * snap
          p.pitch -= 0.22 * snap
          break
        case 'grunt':
          p.roll -= torque * 0.48
          p.buckle += snap * 0.23
          break
      }
    }
    p.twist += whip * (m.cut ? 0.81 : 0.4)
    p.roll -= 0.18 * m.lateral * p.stride + whip * 0.16
    p.nod += whip * 0.26
    // Wounded creatures drag their weight over the supporting leg.
    p.pitch += limp * (0.25 + 0.06 * breath)
    p.roll += lead * limp * (0.13 + 0.06 * heave)
    p.nod -= limp * 0.16
    if (bolt && twitch) {
      const lock = twitch * (heavy ? 0.61 : 1)
      const jolt = Math.sin(age * 64 + seed) * lock
      p.pitch -= lock * 0.29
      p.nod += jolt * 0.29
      p.roll += jolt * 0.14
      p.spread += lock * 0.53
      p.flap += jolt * 0.64
    }
    this.arms(p, m, hovering, heavy, air, snap, breath, walk)
    this.tint.setRGB(0.19 * p.windup, 0.026 * p.windup, 0)
    if (enemy.swarm) this.tint.setRGB(0.33, 0.072, -0.035)
    if (enemy.shrike) this.tint.setRGB(0.12 + 0.15 * p.windup, 0.046 + p.windup * 0.06, 0.005)
    if (enemy.statusTime > 0 && !roundStatus(enemy)) this.tint.lerp(elements[enemy.statusElement], 0.23 + 0.077 * breath)
    if (enemy.flash > 0) {
      // No white blink: the struck body darkens and reddens for a beat, as if it were
      // wet. An elemental round leaves a faint breath of its own colour.
      const sting = smooth(enemy.flash, 0, 0.096)
      const glow = elements[m.impactTint]
      const charge = m.cut || m.impactTint === 'physical' ? 0 : 0.2
      this.tint.r += (0.13 + glow.r * charge) * sting
      this.tint.g += (glow.g * charge - 0.11) * sting
      this.tint.b += (glow.b * charge - 0.1) * sting
    }
    const lunge = ram ? 0 : size * (p.strike * m.blow.lunge - p.windup * 0.07) * (ranged ? 0.5 : 1)
    this.position.set(
      enemy.x + m.dx * snap * 0.125 + hx * lunge,
      enemy.z + size * (p.hip + twitch * 0.055),
      enemy.y + m.dy * snap * 0.125 + hz * lunge,
    )
    const tumble = crippled && enemy.z > 0.05 ? crippled * 0.62 : 0
    this.rotation.setFromEuler(this.euler.set(-air * 0.41, heading, air * lead * 0.24 + tumble, 'YXZ'))
    this.base.compose(this.position, this.rotation, this.scale.setScalar(size))
    this.voltage = zapped ? smooth(enemy.statusTime, 1.95, 2.14) : 0
    if (m.charge.scar > 0) {
      const soot = smooth(m.charge.scar, 0, 0.84)
      this.tint.multiplyScalar(1 - soot)
      this.tint.r -= soot * 0.87
      this.tint.b += soot * 0.045
      if (bolt) this.voltage *= 0.8 + 0.2 * Math.cos(age * 52)
    } else if (this.voltage) this.tint.setRGB(-0.77 * this.voltage, 0.07, 0.2)
    this.current = m.charge.current
    this.currentZone = m.currentZone
    this.currentSide = m.currentSide
    this.pose(ENEMY_KINDS.indexOf(kind), p, null, m)
    this.voltage = this.current = 0
  }

  /** Blend carriage, gait and blow into two arms, then let them lag behind the shoulders. */
  private arms(p: Pose, m: Motion, hovering: boolean, heavy: boolean, air: number, snap: number, breath: number, walk: number) {
    const { arm, swing } = m.manner
    const { wind, strike } = m.blow
    const free = Math.max(0, 1 - p.windup - p.strike)
    // Taut at the top of a windup: the muscles tremble before they let go.
    const taut = p.windup > 0.9 ? Math.sin(m.elapsed * 58) * 0.02 : 0
    for (const side of SIDES) {
      const lead = side === p.side
      const w = lead ? wind.lead : wind.off
      const s = lead ? strike.lead : strike.off
      // The arm answers the opposite leg.
      const gait = -side * walk * swing * (1 + 0.35 * p.run)
      const flail = p.stagger * (lead ? 1.05 : 0.6)
      let pitch = arm[0] * free + w[0] * p.windup + s[0] * p.strike + gait * free - flail + taut
      let open = (arm[1] + breath * 0.025) * free + w[1] * p.windup + s[1] * p.strike + p.spread
      let elbow = (arm[2] - Math.max(0, -gait) * 0.55 - p.run * 0.45) * free + w[2] * p.windup + s[2] * p.strike
      // Hands hang from the shoulders, not from the spine: undo most of its lean.
      pitch -= p.pitch * (hovering ? 0.5 : 0.82) + m.dragX.at * 0.75
      open += side * m.dragZ.at * 0.8 + air * 0.2
      elbow -= Math.abs(m.dragX.at) * 0.5 + snap * 0.4
      if (heavy) open += 0.08
      if (side < 0) {
        p.swingL = pitch
        p.openL = open
        p.elbowL = elbow
      } else {
        p.swingR = pitch
        p.openR = open
        p.elbowR = elbow
      }
    }
  }

  settled(body: FallenActor, blood: boolean) {
    if (body.life < 0.4) return this.fallen(body, 2.1, blood)
    const rest = this.resting[body.slot]
    if (rest.count && rest.blood === blood) return rest.replay(this.scaled)
    rest.count = 0
    rest.blood = blood
    this.recording = rest
    this.fallen(body, 2.1, blood)
    rest.tint.copy(this.tint)
    this.recording = undefined
  }

  fallen(body: FallenActor, age: number, blood: boolean) {
    if (body.life <= 0) return
    const p = this.falling
    const start = this.captured.get(body) ?? rest
    const variant = body.pose
    const side = (body.seed ?? 0) % 2 ? 1 : -1
    const facing = body.facing ?? body.heading + Math.PI
    const spin = variant === 'spin'
    const shock = variant === 'shock'
    const crush = variant === 'crush'
    const frozen = variant === 'freeze'
    const burning = variant === 'burn'
    const lit = burning || variant === 'flail'
    const withering = variant === 'wither'
    const behead = variant === 'behead' && blood
    const hinge = variant === 'hinge' && blood
    const cleave = variant === 'cleave' && blood
    const riddle = variant === 'riddle'
    const topple = variant === 'topple'
    const corkscrew = variant === 'corkscrew'
    const flip = variant === 'flip'
    const flail = variant === 'flail'
    const kneel = variant === 'kneel' || withering || behead || hinge || flail
    const split = variant === 'split' && blood
    const slam = variant === 'slam'
    const sweep = variant === 'sweep'
    const snap = variant === 'snap'
    const delay = delayFor(variant)
    const land = groundContact(body)
    const fold = smooth(age, 0, 0.19)
    const t = clamp((age - delay) / (land - delay), 0, 1)
    // A stiff body falls like a felled post: hardly at first, then all at once.
    const drop = topple ? t * t * t * (1.3 - 0.3 * t) : t * t * (1.55 - 0.55 * t)
    const recoil = smooth(age, 0, 0.072) * (1 - smooth(age, 0.072, land))
    const tremor = shock ? 1 - smooth(age, 0.09, 0.43) : 0
    const settle = Math.max(0, age - land)
    const bounce = (crush ? 0.25 : spin ? 1.32 : 1) * Math.max(0, settle * (2.33 - settle * 13))
    const jolt = launchSpeed(body)
    const height = Math.max(0, body.z + age * (jolt - 9 * age))
    const size = body.size * Math.min(1, body.life * 2.6)
    const rotation =
      (corkscrew ? side * 8.2 : (body.turn ?? side * (spin ? 5.64 : 0.34))) * (1 - (1 - Math.min(1, age / land)) ** 2)
    const direction = sweep
      ? body.heading + Math.PI
      : kneel || crush
        ? facing
        : body.heading + (shock ? side * 1.18 : topple && (body.seed ?? 0) % 3 === 0 ? Math.PI : 0)
    const tilt = drop * 1.54 - bounce * 1.55 + recoil * (spin ? 0.45 : 0.12) + (flip ? TAU * smooth(age, 0, land) : 0)
    this.limp = frozen ? 0 : smooth(age, land - 0.03, land + 0.24)

    p.crippled = start.crippled
    p.shrike = start.shrike
    p.woundZone = body.zone
    p.tear = variant === 'ragged' && blood ? smooth(age, 0, 0.15) * (1 - 0.24 * drop) : 0
    p.advance = start.advance
    p.lateral = start.lateral
    p.reach = start.reach * (1 - fold)
    p.side = start.side
    p.phase = start.phase
    p.hip = mix(start.hip, kneel ? 0.43 : crush ? 0.5 : 0.82, fold)
    p.stride = start.stride * (1 - fold)
    p.windup = start.windup * (1 - fold)
    p.strike = start.strike * (1 - fold)
    p.pitch = start.pitch * (1 - fold) + recoil * (kneel || crush ? 0.46 : -0.44) + tremor * 0.15
    p.twist = start.twist * (1 - fold) + side * recoil * (spin ? 0.93 : 0.31)
    p.roll = start.roll * (1 - fold) + side * (0.32 * recoil + drop * 0.073)
    p.nod = mix(start.nod, 0.27 * drop, fold) + recoil * (kneel ? 0.74 : -0.52) + tremor * 0.34
    p.buckle = mix(start.buckle, kneel ? 1 : 0.2, fold)
    p.spread = mix(start.spread, (crush ? 1 : 0.54) + recoil * 0.64 + tremor * 0.26, fold)
    p.stagger = mix(start.stagger, recoil + drop * 0.31, fold)
    p.flap = mix(start.flap, -0.25 + 0.36 * Math.sin(age * 26) * recoil, fold)
    p.turn = start.turn + side * 0.83 * fold
    p.trailing = mix(start.trailing, 0.17 + 0.62 * recoil, fold)
    // Cloth settles over a body that lies on its face.
    p.trailing = mix(p.trailing, -0.24, drop)
    p.run = start.run
    p.length = start.length
    p.lift = start.lift
    p.sway = start.sway * (1 - fold) + side * recoil * 0.3
    p.tip = start.tip * (1 - fold)
    p.shift = start.shift * (1 - fold)
    p.gaze = start.gaze * (1 - fold) - side * recoil * 0.5 + side * drop * 0.42
    p.dragX = start.dragX * (1 - fold)
    p.dragZ = start.dragZ * (1 - fold)
    // The arms are thrown last, fly past the head on the way down and drop where they land.
    const thrown = smooth(age, 0.02, 0.16) * (1 - smooth(age, land - 0.05, land + 0.16))
    const loose = Math.sin(((body.seed ?? 0) % 17) * 1.9) * 0.4
    const limp = kneel ? 0.1 : -1.1 - loose
    p.swingL = mix(start.swingL, mix(limp, -1.5 - loose, thrown), fold)
    p.swingR = mix(start.swingR, mix(kneel ? 0.16 : -0.5 + loose, -1.05 + loose, thrown), fold)
    p.openL = mix(start.openL, 0.34 + loose * 0.3 + thrown * 0.6 + p.spread * 0.3, fold)
    p.openR = mix(start.openR, 0.42 - loose * 0.3 + thrown * 0.5 + p.spread * 0.3, fold)
    p.elbowL = mix(start.elbowL, -0.5 - loose * 0.6 - thrown * 0.5, fold)
    p.elbowR = mix(start.elbowR, -0.72 + loose * 0.6 - thrown * 0.35, fold)

    if (variant === 'spiral') {
      p.flap = -0.6 + Math.sin(age * 23) * (1 - drop)
      p.roll += side * 0.97 * recoil
      p.pitch += 0.84 * recoil
      p.spread *= 0.36
    } else if (variant === 'stumble') {
      const catchStep = smooth(age, 0, 0.17) * (1 - drop)
      p.phase += 0.44 * catchStep
      p.stride += 0.88 * catchStep
      p.buckle += 0.78 * catchStep
      p.hip -= 0.21 * catchStep
      p.pitch += 0.69 * catchStep
      p.reach -= side * catchStep * 0.51
    } else if (variant === 'ragged' || variant === 'sever') {
      p.roll -= side * recoil * 0.58
      p.twist += side * 0.67 * recoil
      if (body.zone === 'leg') p.buckle += 1.21 * recoil
      if (body.zone === 'arm') p.spread *= 0.42
      if (body.zone === 'head') p.nod -= 0.9 * recoil
      if (body.zone === 'core') p.pitch += 1.06 * recoil
    } else if (slam) {
      // The torso is driven first, with arms and legs trailing its momentum.
      p.pitch -= recoil * 0.46
      p.spread += recoil * 0.42
      p.buckle += smooth(age, 0.06, 0.19) * (1 - drop) * 0.76
      p.nod += recoil * 0.66
    } else if (sweep) {
      p.buckle += 0.98 * recoil
      p.hip -= 0.19 * recoil
      p.roll += side * recoil * 0.47
      p.pitch += 0.83 * recoil
    } else if (snap) {
      p.nod -= 0.84 * recoil
      p.roll -= side * 0.57 * recoil
      p.spread *= 0.62
    } else if (frozen) {
      p.spread = 0.32
      p.stride = start.stride * 0.66
      p.nod = -0.12
      p.buckle = 0.06
      p.pitch = start.pitch
      p.twist = start.twist
    } else if (burning) {
      p.spread += 0.82 * (1 - drop)
      p.twist += Math.sin(age * 20) * (1 - drop) * 0.43
      p.nod -= 0.52 * (1 - drop)
    } else if (riddle) {
      // Every round turns another shoulder. The legs only just keep up.
      const burst = age * 15
      const kick = (1 - (burst % 1)) * (1 - smooth(age, delay, land))
      const from = Math.sin(Math.floor(burst) * 2.7 + (body.seed ?? 0)) > 0 ? 1 : -1
      p.twist += from * kick * 0.62
      p.roll -= from * kick * 0.24
      p.pitch -= kick * 0.34
      p.nod += kick * 0.55
      p.hip -= 0.16 * smooth(age, 0.05, delay) * (1 - drop)
      p.buckle += 0.5 * smooth(age, 0.1, delay)
      p.swingL -= from > 0 ? kick * 0.9 : 0.2
      p.swingR -= from < 0 ? kick * 0.9 : 0.2
      p.openL += kick * 0.45
      p.openR += kick * 0.4
    } else if (topple) {
      p.spread = 0.06
      p.buckle = 0.04
      p.hip = mix(start.hip, 0.95, fold)
      p.pitch = start.pitch * 0.4 * (1 - drop) - recoil * 0.2
      p.swingL = mix(start.swingL, 0.1, fold)
      p.swingR = mix(start.swingR, 0.04, fold)
      p.openL = p.openR = 0.12
      p.elbowL = p.elbowR = -0.24
      p.nod += 0.3 * fold * (1 - drop)
    } else if (corkscrew) {
      // The hit shoulder drags the rest of the body round until the knees cross.
      const wind = smooth(age, 0, 0.1) * (1 - drop)
      p.twist += side * wind * 0.95
      p.roll += side * wind * 0.3
      p.openL += wind * 0.95
      p.openR += wind * 0.95
      p.swingL += wind * 0.8
      p.swingR += wind * 0.8
      p.buckle += 0.9 * smooth(age, 0.16, land)
      p.hip -= 0.2 * smooth(age, 0.12, land) * (1 - drop)
      p.stride = 0.5 * wind
      p.phase = start.phase + age * 1.9
    } else if (flip) {
      const tuck = Math.sin(Math.PI * Math.min(1, age / land))
      p.buckle += tuck * 1.3
      p.pitch += tuck * 0.5
      p.spread += tuck * 0.3
      p.swingL -= tuck * 0.9
      p.swingR -= tuck * 0.5
    } else if (flail) {
      // It beats at the flames, staggers a few steps and goes down on its face.
      const panic = smooth(age, 0.03, 0.16) * (1 - smooth(age, delay - 0.12, delay + 0.1))
      const beat = Math.sin(age * 27)
      p.hip = mix(p.hip, 0.86, panic)
      p.buckle = mix(p.buckle, 0.12, panic)
      p.stride = 0.75 * panic
      p.phase = start.phase + age * 2.4
      p.twist += beat * 0.5 * panic
      p.roll += Math.sin(age * 11) * 0.26 * panic
      p.nod += (0.35 + beat * 0.3) * panic
      p.swingL = mix(p.swingL, -2.3 + beat * 0.7, panic)
      p.swingR = mix(p.swingR, -2.1 - beat * 0.8, panic)
      p.openL = mix(p.openL, 0.5 - beat * 0.3, panic)
      p.openR = mix(p.openR, 0.45 + beat * 0.35, panic)
      p.elbowL = p.elbowR = mix(p.elbowL, -1.25, panic)
    } else if (withering) {
      p.pitch += 0.67 * fold * (1 - drop)
      p.nod += 0.53 * fold * (1 - drop)
      p.spread *= 0.27
    }
    const dim = smooth(age, 0.05, 0.61) * 0.69
    // The killing blow reads through the fall and the blood, never through a flash.
    const sting = 1 - smooth(age, 0.016, 0.2)
    this.tint.setRGB(0.16 * sting - dim, -0.1 * sting - dim, -0.1 * sting - dim)
    if (frozen) this.tint.lerp(elements.ice, 0.86 * (1 - smooth(age, 0.35, 1.34)))
    if (lit) this.tint.lerp(elements.fire, 0.62 * (1 - smooth(age, delay * 0.9, delay + 0.7)))
    if (withering) this.tint.lerp(elements.poison, 0.53 * (1 - smooth(age, 0.23, 0.98)))
    if (shock) this.tint.setRGB(-0.88, tremor * 0.05, tremor * 0.19)
    if (cleave) return this.cleaved(body, p, age, size, height, facing, land)
    if (behead) {
      // Headless, the body sways a beat before its knees give.
      p.roll += side * 0.2 * Math.sin(age * 9) * (1 - smooth(age, 0.1, 0.5))
      p.nod = 0
    }
    this.position.set(body.x, height + size * (mix(p.hip, 0.25, drop) + bounce), body.y)
    this.axis.set(Math.cos(direction), 0, -Math.sin(direction))
    this.incline.setFromAxisAngle(this.axis, tilt)
    const reel = flail ? Math.sin(age * 5.2) * 0.9 * side * (1 - drop) : 0
    this.rotation.setFromEuler(this.euler.set(0, facing + rotation + reel + tremor * 0.16, 0)).premultiply(this.incline)
    this.base.compose(this.position, this.rotation, this.scale.setScalar(size))
    this.voltage = shock ? 1 - smooth(age, 0.1, 0.27) : 0
    this.current = Math.max(0, (body.current ?? 0) - age)
    this.currentZone = body.zone ?? 'core'
    this.currentSide = body.currentSide ?? 1
    const shoulder = behead && body.zone !== 'head'
    this.pose(
      body.kind,
      p,
      split || hinge ? 'lower' : shoulder ? 'shoulder' : behead ? 'neck' : blood ? body.missing : null,
    )
    this.voltage = this.current = 0
    if (p.tear && body.zone === 'core') {
      this.wound(body.kind, this.trunk, 0, 0.33, 0.245, side * 0.49, 1.47, 0.39, p.tear * 0.078)
    }
    if (split || hinge) this.wound(body.kind, this.trunk, 0, 0.03, 0, 0, 0, 0.36, 0.27)
    if (behead) {
      this.wound(body.kind, this.trunk, 0, 0.6, 0.09, 0, 0.35, 0.15, 0.13)
      if (shoulder) this.wound(body.kind, this.trunk, p.side * 0.4, 0.5, 0, p.side * -1.2, 0, 0.13, 0.12)
    }
    if (hinge) {
      // Too heavy to part: the upper body folds open along the cut, hinged on one side.
      const open = 1.05 * smooth(age, 0.02, 0.34) * (1 - 0.25 * drop)
      this.shift.makeTranslation(side * 0.34, 0.02, 0)
      this.base.multiply(this.shift)
      this.shift.makeRotationZ(-side * open)
      this.base.multiply(this.shift)
      this.shift.makeTranslation(-side * 0.34, 0, 0)
      this.base.multiply(this.shift)
      this.pose(body.kind, p, 'upper')
      this.wound(body.kind, this.trunk, 0, 0.01, 0, Math.PI, 0, 0.36, 0.27)
    }
    if (split) {
      // The released upper body tumbles independently of the collapsing knees.
      this.axis.set(Math.cos(direction), 0, -Math.sin(direction))
      const offset = size * side * Math.min(1.16, age * 3.2)
      const lift = Math.max(0, age * (3.4 - age * 6.7))
      this.position.x += this.axis.x * offset
      this.position.y += lift
      this.position.z += this.axis.z * offset
      this.incline.setFromAxisAngle(this.axis, tilt + TAU * smooth(age, 0, 0.52))
      this.rotation.setFromEuler(this.euler.set(0, facing - side * drop * 1.29, 0)).premultiply(this.incline)
      this.base.compose(this.position, this.rotation, this.scale.setScalar(size))
      this.pose(body.kind, p, 'upper')
      this.wound(body.kind, this.trunk, 0, 0.01, 0, Math.PI, 0, 0.36, 0.27)
    }
  }

  /**
   * Cloven top to bottom. Each half tips away about its own foot, or about its
   * centre for a flyer that falls out of the air spinning. Big foes only crack
   * open into a V and sag, still joined at the base.
   */
  private cleaved(body: FallenActor, p: Pose, age: number, size: number, height: number, facing: number, land: number) {
    const kind = ENEMY_KINDS[body.kind]
    const big = kind === 'brute' || kind === 'boss' || kind === 'ram'
    const flyer = kind === 'wing' || kind === 'seer'
    const fall = smooth(age, 0.02, land + 0.15)
    // Big foes open like a cracked boulder: joined at the feet, gaping at the top.
    const open = big ? 0.52 * smooth(age, 0.02, 0.24) : (flyer ? 0.9 : 1.42) * fall * fall * (1.6 - 0.6 * fall)
    const apart = big ? 0 : 0.07 + 0.16 * smooth(age, 0, 0.3)
    const sag = big ? smooth(age, 0.3, land + 0.5) : 0
    p.hip = mix(p.hip, 0.42, sag)
    p.buckle = mix(p.buckle, 1, sag)
    const pivot = flyer ? 0 : -p.hip
    for (const half of SIDES) {
      const yaw = facing + (flyer ? half * age * 4.2 * (1 - fall * 0.5) : 0)
      this.position.set(body.x, height + size * (flyer ? 0.5 : p.hip), body.y)
      this.rotation.setFromEuler(this.euler.set(0, yaw, 0))
      this.base.compose(this.position, this.rotation, this.scale.setScalar(size))
      this.shift.makeTranslation(half * apart, pivot, 0)
      this.base.multiply(this.shift)
      this.shift.makeRotationZ(-half * open)
      this.base.multiply(this.shift)
      this.shift.makeTranslation(0, -pivot, 0)
      this.base.multiply(this.shift)
      this.pose(body.kind, p, null, undefined, half)
    }
  }

  /** Draw a part a blade or blast took off, at a world transform. */
  severed(index: number, part: Severed, side: number, matrix: THREE.Matrix4, light: number, shrike = false) {
    const kind = ENEMY_KINDS[index]
    const heavy = kind === 'brute' || kind === 'boss'
    const models = this.models
    this.tint.setScalar(light)
    if (part === 'head') {
      // Spin about the middle of the head, not the neck.
      this.shift.makeTranslation(0, -0.16, 0)
      this.detail.copy(matrix).multiply(this.shift)
      this.draw(models.heads[index], this.detail)
      this.wound(index, this.detail, 0, 0.02, 0.02, Math.PI, 0, 0.14, 0.12)
    } else if (part === 'arm') {
      this.shift.makeTranslation(0, 0.18, 0)
      this.detail.copy(matrix).multiply(this.shift)
      this.draw(models.arm, this.detail, heavy ? BIG.arm : 1)
      this.joint(this.lower, this.detail, 0, -ARM, 0, -0.85, 0, -side * 0.19)
      this.draw(heavy ? models.fist : models.claw, this.lower, heavy ? BIG.fist : 1, heavy ? BIG.reach : 1)
      this.wound(index, this.detail, 0, 0, 0, 0, 0, 0.09, 0.09)
    } else if (part === 'leg') {
      this.shift.makeTranslation(0, 0.4, 0)
      this.detail.copy(matrix).multiply(this.shift)
      this.draw(models.thigh, this.detail, heavy ? BIG.thigh : 1)
      this.joint(this.lower, this.detail, 0, -LEG, 0, 0.5)
      this.draw(models.shin, this.lower, heavy ? BIG.shin : 1)
      this.joint(this.upper, this.lower, 0, -LEG, 0, -0.4, side * 0.16)
      this.draw(models.foot, this.upper, heavy ? BIG.foot : 1)
      this.wound(index, this.detail, 0, 0, 0, 0, 0, 0.1, 0.1)
    } else {
      this.shift.makeTranslation(-side * 0.6, 0, 0.4)
      this.detail.copy(matrix).multiply(this.shift)
      this.draw((shrike ? models.blades : models.wings)[side < 0 ? 0 : 1], this.detail)
    }
  }

  /** A cut face on a joint. The plate's normal is +Y before `roll` (about Z) and `pitch` (about X). */
  private wound(
    index: number,
    joint: THREE.Matrix4,
    x: number,
    y: number,
    z: number,
    roll: number,
    pitch: number,
    width: number,
    depth: number,
  ) {
    const mesh = this.models.cuts[index]
    if (!mesh || mesh.count >= mesh.instanceMatrix.count) return
    this.joint(this.scaled, joint, x, y, z, pitch, 0, roll)
    this.scaled.scale(this.scale.set(width, 1, depth))
    this.recording?.save(mesh, this.scaled)
    mesh.setMatrixAt(mesh.count, this.scaled)
    mesh.setColorAt(mesh.count++, this.tint)
  }

  /** Draw a part, or with `half` only one side of it: squeezed to half width and slid out to that side. */
  private part(
    mesh: THREE.InstancedMesh,
    joint: THREE.Matrix4,
    half: number,
    halfWidth: number,
    width = 1,
    height = 1,
  ) {
    if (!half) return this.draw(mesh, joint, width, height)
    if (mesh.count >= mesh.instanceMatrix.count) return
    this.shift.makeTranslation(half * halfWidth * 0.5 * width, 0, 0)
    this.scaled
      .copy(joint)
      .multiply(this.shift)
      .scale(this.scale.set(0.5 * width, height, width))
    this.recording?.save(mesh, this.scaled)
    mesh.setMatrixAt(mesh.count, this.scaled)
    mesh.setColorAt(mesh.count++, this.tint)
  }

  private joint(
    out: THREE.Matrix4,
    parent: THREE.Matrix4,
    x: number,
    y: number,
    z: number,
    pitch = 0,
    yaw = 0,
    roll = 0,
  ) {
    this.axes(out, parent, x, y, z, Math.cos(pitch), Math.sin(pitch), yaw, roll)
  }

  private axes(
    out: THREE.Matrix4,
    parent: THREE.Matrix4,
    x: number,
    y: number,
    z: number,
    cp: number,
    sp: number,
    yaw: number,
    roll: number,
  ) {
    // Compose the local YXZ axes directly into the parent's affine rows. No temporary
    // Euler or perspective terms. Read the whole row first so in-place poses also work.
    const m = parent.elements,
      t = out.elements
    // A knee or hock is a single-axis hinge until a hit twists it.
    // The local X axis is unchanged. Read each parent row before writing in place.
    if (sp !== 0 && yaw === 0 && roll === 0 && x === 0 && z === 0) {
      for (let i = 0; i < 3; i++) {
        const b = m[i + 4],
          c = m[i + 8]
        t[i] = m[i]
        t[i + 4] = b * cp + c * sp
        t[i + 8] = c * cp - b * sp
        t[i + 12] = b * y + m[i + 12]
      }
      t[3] = t[7] = t[11] = 0
      t[15] = 1
      return
    }
    const cy = yaw === 0 ? 1 : Math.cos(yaw),
      sy = yaw === 0 ? 0 : Math.sin(yaw)
    const cr = roll === 0 ? 1 : Math.cos(roll),
      sr = roll === 0 ? 0 : Math.sin(roll)
    const xx = cy * cr + sy * sr * sp,
      xy = cp * sr,
      xz = cy * sr * sp - sy * cr
    const yx = sy * cr * sp - cy * sr,
      yy = cp * cr,
      yz = sy * sr + cy * cr * sp
    const zx = cp * sy,
      zy = -sp,
      zz = cp * cy
    for (let i = 0; i < 3; i++) {
      const a = m[i],
        b = m[i + 4],
        c = m[i + 8]
      t[i] = a * xx + b * xy + c * xz
      t[i + 4] = a * yx + b * yy + c * yz
      t[i + 8] = a * zx + b * zy + c * zz
      t[i + 12] = a * x + b * y + c * z + m[i + 12]
    }
    t[3] = t[7] = t[11] = 0
    t[15] = 1
  }

  private draw(mesh: THREE.InstancedMesh, joint: THREE.Matrix4, width = 1, height = 1) {
    if (mesh.count >= mesh.instanceMatrix.count) return
    if (this.recording || (width === 1 && height === 1)) {
      const matrix =
        width === 1 && height === 1 ? joint : this.scaled.copy(joint).scale(this.scale.set(width, height, width))
      this.recording?.save(mesh, matrix)
      mesh.setMatrixAt(mesh.count, matrix)
    } else {
      // Write scaled limbs straight into the instance buffer. The skeleton
      // keeps the unscaled joint for the next bone and for surface wounds.
      const m = joint.elements, dst = mesh.instanceMatrix.array
      const k = mesh.count * 16
      for (let i = 0; i < 4; i++) {
        dst[k + i] = m[i] * width
        dst[k + i + 4] = m[i + 4] * height
        dst[k + i + 8] = m[i + 8] * width
        dst[k + i + 12] = m[i + 12]
      }
    }
    mesh.setColorAt(mesh.count++, this.tint)
  }

  // Constrain the end of a dangling bone to the ground during a tumble. Rotate
  // about the attachment, preserving the length and keeping both joints joined.
  private support(joint: THREE.Matrix4, length: number, clearance: number) {
    const e = joint.elements
    const size = Math.hypot(e[4], e[5], e[6])
    const clear = e[13] - length * e[5] >= clearance * size
    // Dead limbs also sink the rest of the way: nothing holds them up.
    if (clear && this.limp < 0.01) return
    const target = clamp((clearance - e[13] / size) / length, -1, 1)
    this.axis.set(e[6], 0, -e[4]).normalize()
    if (this.axis.lengthSq() < 0.5) this.axis.set(1, 0, 0)
    this.scaled.makeRotationAxis(
      this.axis,
      (Math.asin(target) - Math.asin(clamp(-e[5] / size, -1, 1))) * (clear ? this.limp : 1),
    )
    const x = e[12],
      y = e[13],
      z = e[14]
    joint.premultiply(this.scaled).setPosition(x, y, z)
  }

  private arc(joint: THREE.Matrix4, y: number) {
    const mesh = this.filaments
    if (mesh.count === mesh.instanceMatrix.count) return
    const phase = Math.floor(this.current * 30)
    this.joint(this.scaled, joint, 0, y, 0, 0, phase * 1.65, this.currentSide * 0.52)
    const power = Math.min(1, this.current * 5.2)
    this.scaled.scale(this.scale.setScalar(0.65 + power * 0.62))
    mesh.setMatrixAt(mesh.count, this.scaled)
    mesh.setColorAt(mesh.count++, this.glow.setScalar(power))
  }

  private bone(
    parent: THREE.Matrix4,
    x: number,
    y: number,
    z: number,
    width: number,
    length: number,
    depth: number,
    roll = 0,
  ) {
    if (this.bones.count >= this.bones.instanceMatrix.count) return
    this.joint(this.scaled, parent, x, y, z, 0, 0, roll)
    this.scaled.scale(this.scale.set(width, length, depth))
    this.bones.setMatrixAt(this.bones.count, this.scaled)
    this.bones.setColorAt(this.bones.count++, this.glow.setRGB(0.59, 0.92, 1).multiplyScalar(this.voltage))
  }
  private ribs(trunk: THREE.Matrix4, heavy: boolean, animal = false) {
    this.bone(trunk, 0, animal ? 0 : 0.3, 0, 0.065, animal ? 0.065 : 0.38, animal ? 0.64 : 0.068)
    for (const side of SIDES)
      for (let n = 0; n < 4; n++) {
        const radius = (heavy ? 0.25 : 0.19) - n * 0.017
        this.bone(
          trunk,
          side * radius * 0.75,
          animal ? 0.12 : 0.5 - n * 0.106,
          animal ? 0.36 - n * 0.21 : 0.04,
          radius,
          0.039,
          0.085,
          -side * 0.28,
        )
      }
  }

  private readonly legs = new LegAxes()
  private readonly diagonal = { reach: 0, rise: 0, roll: 0 }
  private readonly opposite = { reach: 0, rise: 0, roll: 0 }

  private poseRam(index: number, p: Pose, trunk: THREE.Matrix4, motion?: Motion, half = 0) {
    const { chests, heads, thigh, hoof } = this.models
    if (this.voltage) this.ribs(trunk, true, true)
    this.part(chests[index], trunk, half, 0.4)
    const head = motion?.head ?? this.detail
    this.joint(head, trunk, 0, 0.154, 0.65, p.nod, p.gaze, -p.roll)
    if (this.voltage) this.bone(head, 0, 0, 0.06, 0.15, 0.18, 0.29)
    this.part(heads[index], head, half, 0.3)
    if (half) this.wound(index, trunk, 0, 0.12, 0.1, (half * Math.PI) / 2, 0, 0.24, 0.62)
    const tilt = Math.sin(p.pitch)
    // Opposite hooves share a phase in a trot. A gallop has four
    // different offsets. Keep each leg's slope and joint solve independent.
    const trot = p.run === 0 && !half
    if (trot) {
      footfall(p.phase, 0, this.diagonal)
      footfall(p.phase + 0.5, 0, this.opposite)
    }
    // Front and rear knees fold in opposite directions.
    for (let i = 0; i < 2; i++) {
      const side = SIDES[i]
      if (half && side !== half) continue
      for (const end of SIDES) {
        const foot = trot
          ? end === side ? this.opposite : this.diagonal
          : footfall(p.phase + mix(end === side ? 0.5 : 0, (end === 1 ? 0.52 : 0.06) + 0.1 * i, p.run), p.run * 0.9)
        const reach = p.stride * foot.reach * (0.325 + 0.12 * p.run) + end * (p.windup * 0.1 + p.run * p.stride * 0.05)
        // The spine tips over the shoulders and the haunches; the legs take up the difference.
        const height = Math.max(
          0.2,
          p.hip - 0.05 - p.stride * foot.rise * (0.15 + 0.07 * p.run) - end * 0.4 * tilt * 0.7,
        )
        const axes = this.legs
        axes.plant(reach, height, 0, 0, end)
        const drop = -end * 0.4 * tilt * 0.7
        this.axes(this.upper, this.base, side * 0.238, drop, end * 0.41, axes.hipC, axes.hipS, 0, side * (0.05 + p.spread * 0.37))
        if (!motion) this.support(this.upper, HOOF, 0.12)
        this.draw(thigh, this.upper, 1.3, 0.8)
        const lower = motion ? (end === 1 ? motion.arms : motion.shins)[i] : this.lower
        this.axes(lower, this.upper, 0, -HOOF, 0, axes.kneeC, axes.kneeS, 0, 0)
        if (!motion) this.support(lower, HOOF, 0.105)
        this.draw(hoof, lower)
        if (this.voltage) {
          this.bone(this.upper, 0, -0.17, 0, 0.05, 0.19, 0.05)
          this.bone(lower, 0, -0.17, 0, 0.05, 0.19, 0.05)
        }
      }
    }
  }

  private pose(index: number, p: Pose, missing: MissingPart | null, motion?: Motion, half = 0) {
    const kind = ENEMY_KINDS[index]
    const heavy = kind === 'brute' || kind === 'boss'
    const winged = kind === 'wing'
    const seer = kind === 'seer'
    const models = this.models
    // Build live joints directly in their per-actor contact matrices. The next
    // actor reuses the scratch bones, but decals must still follow this actor.
    const trunk = motion?.chest ?? this.trunk
    this.joint(trunk, this.base, p.shift, 0, 0, p.pitch, p.twist, p.roll)
    if (this.current && (this.currentZone === 'core' || this.currentZone === missing ||
        kind === 'ram' || (seer && this.currentZone === 'leg'))) this.arc(trunk, kind === 'ram' ? 0.14 : 0.33)
    if (kind === 'ram') return this.poseRam(index, p, trunk, motion, half)
    const hipWidth = heavy ? 0.192 : 0.118
    if (missing !== 'upper' && !seer) {
      // The hips follow the legs, a third of the lean and none of the shoulders' turn.
      this.joint(this.detail, this.base, p.shift, 0, 0, p.pitch * 0.34, p.sway, p.tip)
      this.part(models.pelvis, this.detail, half, heavy ? 0.26 : 0.2, heavy ? 1.36 : 1, heavy ? 1.12 : 1)
    }
    if (missing !== 'lower') {
      if (this.voltage) this.ribs(trunk, heavy)
      this.part(models.chests[index], trunk, half, heavy ? 0.5 : 0.36)
      const cape = models.cloth[index]
      if (cape) {
        this.joint(
          this.detail,
          trunk,
          0,
          0.53,
          -0.235,
          p.trailing,
          p.roll * 0.41 - p.twist * 0.3,
          -p.roll + p.dragZ * 0.6,
        )
        this.part(cape, this.detail, half, 0.34, heavy ? 1.2 : 0.92, kind === 'shooter' ? 1.04 : 0.86)
      }
      if (missing !== 'head' && missing !== 'neck' && missing !== 'shoulder') {
        const neck = p.woundZone === 'head' ? p.tear * p.side : 0
        const cocked = -p.roll * 0.62 - p.dragZ * 0.4 + neck
        const head = motion?.head ?? this.detail
        this.joint(head, trunk, 0.083 * neck, NECK, 0.106, p.nod, p.gaze, cocked)
        if (neck) this.wound(index, trunk, 0, 0.606, 0.107, 0, 0.13, 0.14, 0.13)
        if (this.current && this.currentZone === 'head') this.arc(head, 0.06)
        if (this.voltage) this.bone(head, 0, 0.055, 0.04, 0.148, 0.167, 0.15)
        this.part(models.heads[index], head, half, 0.17)
        if (half) this.wound(index, this.detail, 0, 0.16, 0, (half * Math.PI) / 2, 0, 0.15, 0.13)
      }
      // The face the blade left down the middle of each half.
      if (half) this.wound(index, trunk, 0, 0.32, 0.02, (half * Math.PI) / 2, 0, 0.33, heavy ? 0.28 : 0.2)
      if (half === -1) {
        // The halo and the seer's orbit stay with one half.
      } else if (kind === 'boss') {
        this.joint(this.detail, trunk, 0, 0.62, -0.5, -0.69, 0, p.turn)
        this.draw(models.halo, this.detail, 1 + p.windup * 0.15, 1 + p.windup * 0.15)
      } else if (seer) {
        const radius = 1 + p.windup * 0.39 - p.strike * 0.43
        this.joint(this.detail, trunk, 0, 0.8 + 0.12 * p.windup, p.strike * 0.59, 0.28, p.turn, -0.19)
        this.draw(models.orbit, this.detail, radius, 1 + p.windup)
      }
    }

    const flying = winged && !p.crippled
    const hasLegs = !seer && missing !== 'upper'
    const tip = hasLegs ? Math.sin(p.tip) : 0
    const sway = hasLegs ? Math.sin(p.sway) : 0
    for (let i = 0; i < 2; i++) {
      const side = SIDES[i]
      const lead = side === p.side
      const leg = lead && p.woundZone === 'leg' ? p.tear : 0
      const arm = lead && p.woundZone === 'arm' ? p.tear : 0
      if (winged && side !== p.crippled && (!half || side === half) && missing !== 'lower') {
        this.joint(this.detail, trunk, side * 0.18, 0.46, -0.102, p.flap * 0.29, side * 0.11, side * p.flap)
        this.draw(p.shrike ? models.blades[i] : models.wings[i], this.detail)
      }
      if (half && side !== half) continue
      if (hasLegs && !(missing === 'leg' && lead)) {
        const splay = side * (0.05 + p.spread * (lead ? 0.55 : 0.22))
        const axes = this.legs
        // Where the pelvis has carried this hip joint.
        const x = p.shift + side * hipWidth,
          y = side * hipWidth * tip,
          z = -side * hipWidth * sway
        let footReach = 0
        if (flying && motion) {
          // Trailing legs hang from the hips and kick against each wingbeat.
          const hip = 0.62 + p.pitch * 0.35 + side * p.side * 0.16 - p.flap * 0.12 - p.strike * 1.5 + p.dragX * 0.9
          const bend = 0.36 + p.windup * 0.4 + side * p.side * 0.1 - p.flap * 0.08
          axes.flying(hip, bend * 2, 0.95 - p.strike * 0.7)
        } else {
          const foot = footfall(p.phase + 0.5 * i, p.run)
          footReach = foot.reach
          const reach =
            foot.reach * p.stride * p.advance * 0.37 * p.length + (lead ? 1 : -1) * (0.055 + p.strike * 0.2) - z
          const ankle = p.hip + y - ANKLE - p.stride * foot.rise * (0.15 + 0.1 * p.run) * p.lift
          axes.plant(reach, ankle, p.buckle * (lead ? 0.24 : -0.16), foot.roll * p.stride)
        }
        const cross = p.lateral * p.stride * footReach * 0.31 - side * 0.045 * p.stride - (p.shift / STAND) * 0.8
        this.axes(this.upper, this.base, x, y, z, axes.hipC, axes.hipS, 0, splay + cross)
        if (!motion) this.support(this.upper, LEG, 0.106)
        this.draw(models.thigh, this.upper, heavy ? BIG.thigh : 1)
        const shin = motion?.shins[i] ?? this.lower
        this.axes(shin, this.upper, 0, -LEG - 0.07 * leg, 0, axes.kneeC, axes.kneeS, 0, side * leg * 1.35)
        if (leg) this.wound(index, this.upper, 0, -LEG, 0, 0, 0, 0.1, 0.1)
        if (!motion) this.support(shin, LEG, 0.107)
        if (this.current && this.currentZone === 'leg' && side === this.currentSide && missing !== 'leg') this.arc(shin, -0.1)
        if (this.voltage) {
          this.bone(this.upper, 0, -0.21, 0, 0.05, 0.23, 0.05)
          this.bone(shin, 0, -0.21, 0, 0.042, 0.23, 0.042)
        }
        this.draw(models.shin, shin, heavy ? BIG.shin : 1)
        this.axes(this.detail, shin, 0, -LEG, 0, axes.footC, axes.footS, side * 0.16, 0)
        this.draw(models.foot, this.detail, heavy ? BIG.foot : 1)
      }
      if (missing === 'lower' || ((missing === 'arm' || missing === 'shoulder') && lead)) continue

      const shoulder = motion?.arms[i] ?? this.upper
      this.joint(
        shoulder,
        trunk,
        side * (heavy ? 0.515 : seer ? 0.42 : 0.36),
        0.49,
        0,
        side < 0 ? p.swingL : p.swingR,
        -side * p.strike * 0.2,
        side * (side < 0 ? p.openL : p.openR) + p.reach,
      )
      if (!motion) this.support(shoulder, ARM, 0.123)
      if (this.current && this.currentZone === 'arm' && side === this.currentSide && missing !== 'arm') this.arc(shoulder, -0.18)
      this.draw(models.arm, shoulder, heavy ? BIG.arm : 1)
      this.joint(
        this.lower,
        shoulder,
        0,
        -ARM - 0.09 * arm,
        0,
        side < 0 ? p.elbowL : p.elbowR,
        0,
        side * (arm * 1.61 - 0.14),
      )
      if (arm) this.wound(index, shoulder, 0, -ARM, 0, 0, 0, 0.09, 0.09)
      if (!motion) this.support(this.lower, 0.66, 0.07)
      if (this.voltage) {
        this.bone(shoulder, 0, -0.2, 0, 0.045, 0.2, 0.045)
        this.bone(this.lower, 0, -0.24, 0, 0.034, 0.26, 0.034)
      }
      this.draw(heavy ? models.fist : models.claw, this.lower, heavy ? BIG.fist : 1, heavy ? BIG.reach : 1)
    }
  }
}
