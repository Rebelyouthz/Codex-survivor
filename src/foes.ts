import { reaction, type Fall } from './reaction.ts'
import * as THREE from 'three'
import type { CombatEvent, Enemy, EnemyKind, HitZone } from './combat.ts'

export const ENEMY_KINDS = ['grunt', 'shooter', 'brute', 'boss', 'wing', 'ram', 'seer'] as const
export type MissingPart = 'head' | 'arm' | 'leg' | 'upper' | 'lower' | 'neck'

export interface FallenActor {
  kind: number
  life: number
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
    case 'kneel':
      return 0.42
    case 'shock':
      return 0.33
    default:
      return 0
  }
}

function launchSpeed(body: FallenActor) {
  if (body.pose === 'crush' || body.pose === 'kneel' || body.pose === 'wither') return 0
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
                : 0.44
  const jolt = launchSpeed(body)
  return Math.max(delayFor(mode) + duration, (jolt + Math.sqrt(jolt * jolt + 36 * Math.max(0, body.z))) / 18)
}
export function foeSize(enemy: Enemy) {
  return Math.max(0.67, enemy.radius * (enemy.kind === 'boss' ? 1.78 : 1.91))
}

const TAU = Math.PI * 2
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
  grunt: { dark: 0x581b30, mid: 0xbc2a36, edge: 0xff5d3d, light: 0xff9d36 },
  shooter: { dark: 0x382040, mid: 0x942563, edge: 0xfe5084, light: 0xff549e },
  brute: { dark: 0x392c39, mid: 0x794341, edge: 0xe75d27, light: 0xff761c },
  boss: { dark: 0x241e36, mid: 0x754057, edge: 0xf8a63e, light: 0xffdb64 },
  wing: { dark: 0x192644, mid: 0x375bae, edge: 0x60bfea, light: 0x7affff },
  ram: { dark: 0x362b33, mid: 0x99432e, edge: 0xff902e, light: 0xffca43 },
  seer: { dark: 0x231433, mid: 0x692cb1, edge: 0xb553ff, light: 0xff99f1 },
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

  geometry() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.points, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 4))
    g.computeVertexNormals()
    return g
  }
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
  return mesh
}

function ramShell() {
  const mesh = new Carving()
  const { dark, mid, edge } = palette.ram
  mesh.loft(
    [
      [-0.26, 0, 0],
      [-0.17, 0.365, 0.61],
      [0.1, 0.46, 0.78],
      [0.34, 0.43, 0.7, 0.04],
      [0.46, 0, 0, 0.12],
    ],
    [ink, dark, mid, shale],
    8,
  )
  for (let i = 0; i < 3; i++) {
    const z = i * 0.33 - 0.34
    const y = 0.38 + i * 0.05
    for (const s of SIDES) {
      mesh.shard([0, y, z], [s * 0.57, 0.12, z - 0.21], 0.196, i === 1 ? shale : mid, 0, 0.56)
      mesh.shard([0, y + 0.07, z], [s * 0.54, 0.31, z - 0.19], 0.054, edge, 0.59)
    }
    mesh.shard([0, y - 0.08, z], [0, y + 0.19, z - 0.23], 0.095, brass)
  }
  return mesh
}

function hoof() {
  const mesh = new Carving()
  mesh.loft(
    [
      [-0.39, 0.13, 0.15, 0.035],
      [-0.29, 0.141, 0.16, 0.03],
      [-0.23, 0.089, 0.093],
      [-0.06, 0.123, 0.144],
      [0.048, 0, 0],
    ],
    [ink, brass, shale, palette.ram.mid],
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
  // Recessed face inside a swept, pointed hood.
  mesh.loft(
    [
      [-0.09, 0, 0],
      [0, 0.22, 0.21],
      [0.22, 0.31, 0.31, -0.035],
      [0.36, 0.23, 0.24, -0.09],
      [high ? 0.63 : 0.45, 0, 0, heavy ? -0.15 : -0.35],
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
    if (!high) mesh.shard([s * 0.017, 0.142, 0.35], [s * 0.19, 0.212, 0.292], 0.051, light, 4.2, 0.59)
    if (kind === 'boss') {
      mesh.shard([s * 0.14, 0.19, 0], [s * 0.555, 0.54, -0.05], 0.095, brass)
      mesh.shard([s * 0.4, 0.39, -0.035], [s * 0.42, 0.77, -0.16], 0.069, light, 0.48)
      mesh.shard([s * 0.32, 0.36, 0], [s * 0.24, 0.61, 0.035], 0.051, edge)
    } else if (heavy) {
      mesh.shard([s * 0.15, 0.11, 0], [s * 0.42, 0.4, 0.355], 0.115, ivory)
    } else if (high || kind === 'wing') {
      mesh.shard([s * 0.19, 0.17, 0], [s * 0.4, 0.61, -0.41], 0.07, high ? brass : edge)
    }
  }
  if (high) mesh.shard([0, 0.023, 0.32], [0, 0.302, 0.328], 0.088, light, 3, 0.49)
  mesh.shard([0, 0.25, 0.24], [0, high ? 0.57 : 0.435, -0.07], 0.06, light, 1.8, 0.44)
  return mesh
}

function carapace(kind: EnemyKind) {
  if (kind === 'ram') return ramShell()
  if (kind === 'seer') return seerRobe()
  const mesh = new Carving()
  const { dark, mid, edge, light } = palette[kind]
  const heavy = kind === 'brute' || kind === 'boss'
  const width = heavy ? 0.57 : 0.38
  mesh.loft(
    [
      [-0.17, 0, 0],
      [-0.08, 0.28, 0.21],
      [0.09, 0.235, 0.19],
      [0.39, width, 0.295],
      [0.56, width * 0.92, 0.25],
      [0.69, 0, 0],
    ],
    [ink, dark, shale, mid, dark],
    8,
  )
  mesh.loft(
    [
      [-0.02, 0.288, 0.228],
      [0.053, 0.272, 0.224],
    ],
    brass,
    8,
  )
  mesh.loft(
    [
      [0.38, width * 0.8, 0.29],
      [0.54, width * 1.13, 0.337, -0.034],
      [0.65, 0.242, 0.26],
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
    if (kind === 'shooter') {
      mesh.shard([s * 0.17, 0.38, -0.17], [s * 0.62, 0.96, -0.36], 0.104, edge, 0.56)
      mesh.shard([s * 0.26, 0.35, -0.13], [s * 0.64, 0.7, -0.38], 0.082, brass)
    }
  }
  mesh.shard([0, 0.13, 0.255], [0, 0.53, 0.326], 0.088, light, 2.4, 0.61)
  mesh.shard([0, 0.105, -0.203], [0, 0.59, -0.366], 0.071, light, 1.2, 0.71)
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
      [-0.48, 0, 0],
      [-0.37, 0.099, 0.126],
      [-0.085, 0.148, 0.166],
      [0.049, 0, 0],
    ],
    ink,
  )
  const shin = new Carving()
  shin.loft(
    [
      [-0.446, 0.08, 0.101],
      [-0.185, 0.112, 0.12],
      [0.013, 0.117, 0.139],
      [0.09, 0, 0],
    ],
    [ink, shale, brass],
  )
  shin.shard([0, -0.28, 0.089], [0, 0.052, 0.11], 0.069, 0x917573, 0, 0.69)
  const foot = new Carving()
  foot.loft(
    [
      [-0.083, 0.103, 0.205, 0.07],
      [0, 0.115, 0.239, 0.084],
      [0.12, 0, 0],
    ],
    [ink, shale],
  )
  const arm = new Carving()
  arm.loft(
    [
      [-0.426, 0, 0],
      [-0.338, 0.088, 0.091],
      [-0.105, 0.139, 0.15],
      [0, 0.188, 0.183],
      [0.13, 0.128, 0.136],
      [0.185, 0, 0],
    ],
    [ink, ink, brass, shale, 0x927276],
  )
  const claws = [false, true].map((heavy) => {
    const mesh = new Carving()
    mesh.loft(
      [
        [-0.49, 0, 0],
        [-0.4, 0.116, 0.155],
        [-0.32, 0.098, 0.113],
        [-0.116, 0.155, 0.159],
        [-0.066, 0.148, 0.156],
        [0.062, 0, 0],
      ],
      [shale, ink, heavy ? 0x9a4933 : 0x7a5255, brass, ink],
    )
    for (const i of [-1, 0, 1]) {
      const x = i * 0.081
      mesh.shard(
        [x, -0.34, 0.02],
        [x * 1.39, i ? -0.593 : -0.677, 0.129],
        0.045,
        heavy ? palette.brute.light : ivory,
        heavy ? 0.5 : 0,
      )
    }
    if (heavy) mesh.shard([0, -0.36, -0.09], [0, 0.08, -0.25], 0.09, palette.brute.edge, 0.6)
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
      kind === 'grunt' || kind === 'shooter' || kind === 'boss' ? batch(kind + '-mantle', mantle(kind)) : null,
    ),
    halo: batch('halo', halo()),
    orbit: batch('seer-orbit', seerOrbit()),
    hoof: batch('ram-hoof', hoof(), 4),
    wings: SIDES.map((s) => batch('wing-' + (s === -1 ? 'left' : 'right'), wing(s))),
    thigh: batch('thigh', thigh, 4),
    shin: batch('shin', shin, 2),
    foot: batch('foot', foot, 2),
    arm: batch('arm', arm, 2),
    claw: batch('claw', claw, 2),
    fist: batch('fist', fist, 2),
  }
}

class Pose {
  hip = 0.785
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
}

class Motion {
  generation = -1
  hitGeneration = -1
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
  cut = false
  angle = 0
  advance = 1
  lateral = 0
  zone: HitZone = 'core'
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

// Reuse one skeleton to pose every instance. Only the transforms needed by
// surface marks and the pose at the instant of defeat persist between frames.
export class Foes {
  readonly batches: THREE.InstancedMesh[] = []
  private readonly models: ReturnType<typeof figures>
  private readonly material = material()
  private readonly motion: Motion[]
  private readonly captured = new WeakMap<FallenActor, Pose>()
  private readonly falling = new Pose()
  private readonly tint = new THREE.Color()
  private readonly base = new THREE.Matrix4()
  private readonly trunk = new THREE.Matrix4()
  private readonly upper = new THREE.Matrix4()
  private readonly lower = new THREE.Matrix4()
  private readonly detail = new THREE.Matrix4()
  private readonly scaled = new THREE.Matrix4()
  private readonly axis = new THREE.Vector3()
  private readonly rotation = new THREE.Quaternion()
  private readonly incline = new THREE.Quaternion()
  private readonly euler = new THREE.Euler()
  private readonly position = new THREE.Vector3()
  private readonly scale = new THREE.Vector3()

  constructor(capacity: number, fallenCapacity: number) {
    this.motion = Array.from({ length: capacity }, () => new Motion())
    this.models = figures((name, carving, count = 1) => {
      const capacityPerJoint = count * (capacity + fallenCapacity)
      const mesh = new THREE.InstancedMesh(carving.geometry(), this.material, capacityPerJoint)
      mesh.name = 'foe-' + name
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacityPerJoint * 3), 3)
      mesh.instanceColor.setUsage(THREE.DynamicDrawUsage)
      mesh.count = 0
      mesh.frustumCulled = false
      this.batches.push(mesh)
      return mesh
    })
  }

  clear() {
    for (const m of this.motion) m.generation = m.hitGeneration = -1
    for (const mesh of this.batches) mesh.count = 0
  }

  dispose() {
    for (const mesh of this.batches) mesh.geometry.dispose()
    this.material.dispose()
  }

  contact(enemy: Enemy, point: THREE.Vector3) {
    const m = this.motion[enemy.id]
    const side = point.x < 0 ? 0 : 1
    const sign = SIDES[side]
    const heavy = enemy.kind === 'boss' || enemy.kind === 'brute'
    if (point.y > 1.4) {
      point.y -= 1.41
      point.z += 0.028 * Math.sign(point.z)
      return point.applyMatrix4(m.head)
    }
    if (point.y < 0.65 && enemy.kind === 'seer') {
      point.set(sign * 0.17, -0.24, Math.sign(point.z) * 0.11)
      return point.applyMatrix4(m.chest)
    }
    if (point.y < 0.65 && enemy.kind !== 'wing') {
      point.set(sign * 0.04, point.y - 0.41, Math.sign(point.z) * 0.134)
      return point.applyMatrix4(m.shins[side])
    }
    if (Math.abs(point.x) > 0.33) {
      point.set(sign * 0.086, point.y - 1.265, Math.sign(point.z) * 0.1)
      return point.applyMatrix4(m.arms[side])
    }
    if (enemy.kind === 'ram') {
      point.set(point.x * 1.24, 0.31, point.z * 1.92)
      return point.applyMatrix4(m.chest)
    }
    point.y -= 0.785
    if (heavy) point.x *= 1.37
    return point.applyMatrix4(m.chest)
  }

  hit(event: CombatEvent) {
    if (event.targetId === undefined) return
    const m = this.motion[event.targetId]
    if (!m || event.targetGeneration === undefined || event.targetGeneration < m.generation) return
    m.hitGeneration = event.targetGeneration
    m.zone = event.zone
    const length = Math.hypot(event.dx, event.dy) || 1
    m.dx = event.dx / length
    m.dy = event.dy / length
    const profile = reaction(event)
    const recent = m.generation === event.targetGeneration && m.impact < 0.11
    const carry = recent ? m.force * 0.33 * (1 - m.impact / 0.11) : 0
    m.impact = 0
    m.recovery = profile.recovery
    m.cut =
      !event.powerId &&
      (event.weapon === 'katana' || event.weapon === 'sun') &&
      event.source !== 'level' &&
      event.source !== 'counter'
    const edge = (event.x - m.x) * m.dy - (event.y - m.y) * m.dx
    m.torque = event.eccentricity ?? clamp(edge * 2.4, -1, 1)
    if (m.cut) m.torque = (event.source === 'launch' ? -1 : 1) * (event.zone === 'arm' ? -1 : 1)
    m.force = clamp((0.79 + event.power * 0.01) * profile.force + carry, 0.48, 1.77)
  }

  capture(body: FallenActor, event: CombatEvent) {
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

  live(enemy: Enemy, heading: number, elapsed: number, dt: number) {
    const m = this.motion[enemy.id]
    const p = m.pose
    const kind = enemy.kind
    const size = foeSize(enemy)
    const ram = kind === 'ram'
    const heavy = ram || kind === 'brute' || kind === 'boss'
    const hovering = kind === 'wing' || kind === 'seer'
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
      if (m.hitGeneration !== enemy.generation) m.impact = 1
      m.release = 1
      m.warning = 0
      Object.assign(p, rest)
      p.phase = seed % 1
      p.side = (enemy.id + enemy.generation) % 2 ? 1 : -1
    }
    // Measure strides at simulation frequency. A second render of one tick on a
    // 120 Hz display must not be interpreted as the creature standing still.
    const delta = heading - m.angle
    m.angle += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-dt * (heavy ? 12 : 19)))
    if (!ram || (!enemy.chargeTime && !enemy.telegraph)) heading = m.angle
    const sample = elapsed - m.elapsed
    if (dt > 0 && sample > 0) {
      m.elapsed = elapsed
      const dx = enemy.x - m.x,
        dy = enemy.y - m.y
      const length = Math.hypot(dx, dy)
      const distance = length / size
      if (length > 0.001 && m.impact > 0.14) {
        const rate = 1 - Math.exp(-sample * 15)
        m.advance = mix(m.advance, (dx * Math.sin(heading) + dy * Math.cos(heading)) / length, rate)
        m.lateral = mix(m.lateral, (dx * Math.cos(heading) - dy * Math.sin(heading)) / length, rate)
      }
      const moving = !hovering && !enemy.telegraph && enemy.z < 0.06
      // A planted foot covers 0.69 model units during half a cycle.
      if (moving) p.phase = (p.phase + Math.min(sample * (ram ? 5 : 3), distance / 1.38)) % 1
      const weight = moving ? Math.min(1, distance / (sample * 0.79)) : 0
      p.stride = mix(p.stride, weight, 1 - Math.exp(-sample * 19))
      m.x = enemy.x
      m.y = enemy.y
    }
    m.impact += dt
    m.release += dt

    // Follow the actual warning edge, including the longer tutorial windup.
    if (enemy.telegraph > 0) {
      m.warning = Math.max(enemy.telegraph, m.warning)
      p.strike = 1 - smooth(enemy.telegraph, 0, 0.062)
      p.windup = (0.2 + 0.8 * smooth(1 - enemy.telegraph / m.warning, 0, 0.72)) * (1 - p.strike)
    } else {
      if (m.warning > 0) {
        m.warning = 0
        m.release = 0.062
      }
      p.windup = 0
      p.strike = 1 - smooth(m.release, 0.109, heavy ? 0.42 : 0.31)
    }
    const walk = Math.cos(p.phase * TAU) * p.stride
    const step = Math.sin(p.phase * TAU) * p.stride
    const breath = Math.sin(elapsed * (heavy ? 2.7 : 4.2) + seed)
    const zapped = enemy.statusTime > 0 && enemy.statusElement === 'electric'
    const twitch = zapped ? Math.sin(elapsed * 58 + seed) : 0
    const air = hovering ? 0 : Math.min(1, enemy.z * 3)
    const limp = heavy || hovering ? 0 : 1 - smooth(enemy.health / Math.max(1, enemy.maxHealth), 0.08, 0.46)
    const recovery = m.impact / m.recovery
    const flinch = m.force * (heavy ? 0.62 : 1) * (1 - smooth(recovery, 0.15, 1))
    const snap = flinch * (0.38 + 0.62 * smooth(m.impact, 0, 0.06))
    const forward = m.dx * Math.sin(heading) + m.dy * Math.cos(heading)
    const across = m.dx * Math.cos(heading) - m.dy * Math.sin(heading)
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
    p.trailing = 0.23 + p.stride * 0.32 + breath * 0.098 + step * 0.085 + air * 0.26
    p.turn = elapsed * 0.57 + seed
    p.hip =
      (hovering ? 0.38 : 0.762) +
      breath * 0.014 +
      Math.abs(step) * 0.059 -
      p.windup * 0.095 -
      p.strike * 0.072 -
      p.buckle * 0.19 -
      snap * 0.04
    p.pitch =
      0.08 +
      p.stride * 0.18 +
      breath * 0.041 -
      p.windup * 0.29 +
      p.strike * (ranged ? 0.32 : 0.53) +
      forward * snap * 0.52 -
      air * 0.43
    p.twist =
      walk * 0.23 +
      lead * (ranged ? 0.09 : 0.53) * (p.windup - p.strike) +
      lead * recover * (m.zone === 'arm' ? 0.56 : 0.24)
    p.roll = step * 0.113 + lead * p.windup * 0.12 - across * snap * 0.58 + twitch * 0.093 + p.buckle * lead * 0.24
    p.nod = -0.35 - 0.74 * p.pitch + forward * snap * (m.zone === 'head' ? 0.63 : 0.21) + twitch * 0.19
    if (ram) {
      // Brace on all four hooves, then tuck the horns for the whole rush.
      if (enemy.chargeTime) p.strike = 1
      const brace = p.windup + p.strike
      p.hip = 0.67 + 0.052 * Math.abs(step) - 0.124 * brace - p.buckle * 0.095
      p.pitch = 0.14 * brace + 0.049 * step + forward * snap * 0.22
      p.roll *= 0.48
      p.twist = 0.067 * walk + p.side * recover * 0.15
      p.nod = 0.18 * brace - 0.15 + 0.08 * breath + forward * snap * 0.36
    } else if (kind === 'seer') {
      p.hip = 0.56 + p.windup * 0.17 - p.strike * 0.09
      p.pitch *= 0.63
      p.turn = elapsed * 1.64 + seed + p.windup * 1.33
    }
    p.twist += whip * (m.cut ? 0.81 : 0.4)
    p.roll -= 0.18 * m.lateral * p.stride + whip * 0.16
    p.nod += whip * 0.26
    // Wounded creatures drag their weight over the supporting leg.
    p.pitch += limp * (0.25 + 0.06 * breath)
    p.roll += lead * limp * (0.13 + 0.06 * step)
    p.nod -= limp * 0.16
    this.tint.setRGB(0.19 * p.windup, 0.026 * p.windup, 0)
    if (enemy.statusTime > 0) this.tint.lerp(elements[enemy.statusElement], 0.23 + 0.077 * breath)
    this.tint.addScalar(1.47 * smooth(enemy.flash, 0, 0.096))
    this.position.set(
      enemy.x + m.dx * snap * 0.125,
      enemy.z + size * (p.hip + twitch * 0.055),
      enemy.y + m.dy * snap * 0.125,
    )
    this.rotation.setFromEuler(this.euler.set(-air * 0.41, heading, air * lead * 0.24, 'YXZ'))
    this.base.compose(this.position, this.rotation, this.scale.setScalar(size))
    this.pose(ENEMY_KINDS.indexOf(kind), p, null, m)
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
    const withering = variant === 'wither'
    const kneel = variant === 'kneel' || withering
    const split = variant === 'split' && blood
    const slam = variant === 'slam'
    const sweep = variant === 'sweep'
    const snap = variant === 'snap'
    const delay = delayFor(variant)
    const land = groundContact(body)
    const fold = smooth(age, 0, 0.19)
    const t = clamp((age - delay) / (land - delay), 0, 1)
    const drop = t * t * (1.55 - 0.55 * t)
    const recoil = smooth(age, 0, 0.072) * (1 - smooth(age, 0.072, land))
    const tremor = shock ? Math.sin(age * 88) * (1 - drop) : 0
    const settle = Math.max(0, age - land)
    const bounce = (crush ? 0.25 : spin ? 1.32 : 1) * Math.max(0, settle * (2.33 - settle * 13))
    const jolt = launchSpeed(body)
    const height = Math.max(0, body.z + age * (jolt - 9 * age))
    const size = body.size * Math.min(1, body.life * 2.6)
    const rotation = (body.turn ?? side * (spin ? 5.64 : 0.34)) * (1 - (1 - Math.min(1, age / land)) ** 2)
    const direction = sweep
      ? body.heading + Math.PI
      : kneel || crush
        ? facing
        : body.heading + (shock ? side * 1.18 : 0)
    const tilt = drop * 1.54 - bounce * 1.55 + recoil * (spin ? 0.45 : 0.12)

    p.advance = start.advance
    p.lateral = start.lateral
    p.reach = start.reach * (1 - fold)
    p.side = start.side
    p.phase = start.phase
    p.hip = mix(start.hip, kneel ? 0.4 : crush ? 0.47 : 0.71, fold)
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

    if (slam) {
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
    } else if (withering) {
      p.pitch += 0.67 * fold * (1 - drop)
      p.nod += 0.53 * fold * (1 - drop)
      p.spread *= 0.27
    }
    const dim = smooth(age, 0.05, 0.61) * 0.69
    const flash = 1.37 * (1 - smooth(age, 0.025, 0.143))
    this.tint.setScalar(flash - dim)
    if (frozen) this.tint.lerp(elements.ice, 0.86 * (1 - smooth(age, 0.35, 1.34)))
    if (burning) this.tint.lerp(elements.fire, 0.62 * (1 - smooth(age, 0.21, 0.9)))
    if (withering) this.tint.lerp(elements.poison, 0.53 * (1 - smooth(age, 0.23, 0.98)))
    if (shock) this.tint.lerp(elements.electric, Math.abs(tremor) * 0.81)
    this.position.set(body.x, height + size * (mix(p.hip, 0.25, drop) + bounce), body.y)
    this.axis.set(Math.cos(direction), 0, -Math.sin(direction))
    this.incline.setFromAxisAngle(this.axis, tilt)
    this.rotation.setFromEuler(this.euler.set(0, facing + rotation + tremor * 0.16, 0)).premultiply(this.incline)
    this.base.compose(this.position, this.rotation, this.scale.setScalar(size))
    this.pose(body.kind, p, split ? 'lower' : blood ? body.missing : null)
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
    }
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
    out.makeRotationFromEuler(this.euler.set(pitch, yaw, roll, 'YXZ'))
    out.setPosition(x, y, z)
    out.premultiply(parent)
  }

  private draw(mesh: THREE.InstancedMesh, joint: THREE.Matrix4, width = 1, height = 1) {
    if (mesh.count >= mesh.instanceMatrix.count) return
    const matrix =
      width === 1 && height === 1 ? joint : this.scaled.copy(joint).scale(this.scale.set(width, height, width))
    mesh.setMatrixAt(mesh.count, matrix)
    mesh.setColorAt(mesh.count++, this.tint)
  }

  // Constrain the end of a dangling bone to the ground during a tumble. Rotate
  // about the attachment, preserving the length and keeping both joints joined.
  private support(joint: THREE.Matrix4, length: number, clearance: number) {
    const e = joint.elements
    const size = Math.hypot(e[4], e[5], e[6])
    if (e[13] - length * e[5] >= clearance * size) return
    const target = clamp((clearance - e[13] / size) / length, -1, 1)
    this.axis.set(e[6], 0, -e[4]).normalize()
    if (this.axis.lengthSq() < 0.5) this.axis.set(1, 0, 0)
    this.scaled.makeRotationAxis(this.axis, Math.asin(target) - Math.asin(clamp(-e[5] / size, -1, 1)))
    const x = e[12],
      y = e[13],
      z = e[14]
    joint.premultiply(this.scaled).setPosition(x, y, z)
  }

  private poseRam(index: number, p: Pose, motion?: Motion) {
    const { chests, heads, thigh, hoof } = this.models
    motion?.chest.copy(this.trunk)
    this.draw(chests[index], this.trunk)
    this.joint(this.detail, this.trunk, 0, 0.154, 0.65, p.nod, -p.twist * 0.61, -p.roll)
    motion?.head.copy(this.detail)
    this.draw(heads[index], this.detail)
    // Opposite diagonals advance together. The front and rear knees fold
    // in opposite directions and the planted half of each stride stays flat.
    for (let i = 0; i < 2; i++) {
      const side = SIDES[i]
      for (const end of SIDES) {
        const phase = (p.phase + (end === side ? 0.5 : 0)) % 1
        const swing = Math.max(0, 2 * phase - 1)
        const lift = Math.sin(swing * Math.PI) * p.stride
        const reach = phase < 0.5 ? 1 - 4 * phase : 2 * smooth(swing, 0, 1) - 1
        const step = p.stride * reach * 0.325 + end * p.windup * 0.099
        const height = p.hip - 0.058 - lift * 0.168
        const bend = end * Math.acos(clamp(Math.hypot(step, height) / 0.68, 0, 1))
        const hip = Math.atan2(-step, height) + bend
        this.joint(this.upper, this.base, side * 0.303, 0, end * 0.4, hip, 0, side * (0.08 + p.spread * 0.37))
        if (!motion) this.support(this.upper, 0.34, 0.12)
        this.draw(thigh, this.upper, 1.39, 0.83)
        this.joint(this.lower, this.upper, 0, -0.34, 0, -2 * bend)
        if (!motion) this.support(this.lower, 0.34, 0.105)
        this.draw(hoof, this.lower)
        if (motion) (end === 1 ? motion.arms : motion.shins)[i].copy(this.lower)
      }
    }
  }

  private pose(index: number, p: Pose, missing: MissingPart | null, motion?: Motion) {
    const kind = ENEMY_KINDS[index]
    const heavy = kind === 'brute' || kind === 'boss'
    const winged = kind === 'wing'
    const seer = kind === 'seer'
    const ranged = kind === 'shooter' || winged || seer || kind === 'boss'
    const models = this.models
    this.joint(this.trunk, this.base, 0, 0, 0, p.pitch, p.twist, p.roll)
    if (kind === 'ram') return this.poseRam(index, p, motion)
    if (missing !== 'lower') {
      motion?.chest.copy(this.trunk)
      this.draw(models.chests[index], this.trunk)
      const cape = models.cloth[index]
      if (cape) {
        this.joint(this.detail, this.trunk, 0, 0.53, -0.259, p.trailing, p.roll * 0.41, -p.roll)
        this.draw(cape, this.detail, heavy ? 1.3 : 1, kind === 'shooter' ? 1.04 : 0.83)
      }
      if (missing !== 'head' && missing !== 'neck') {
        this.joint(this.detail, this.trunk, 0, 0.625, 0.106, p.nod, -p.twist * 0.55, -p.roll * 0.42)
        motion?.head.copy(this.detail)
        this.draw(models.heads[index], this.detail)
      }
      if (kind === 'boss') {
        this.joint(this.detail, this.trunk, 0, 0.62, -0.5, -0.69, 0, p.turn)
        this.draw(models.halo, this.detail, 1 + p.windup * 0.15, 1 + p.windup * 0.15)
      } else if (seer) {
        const radius = 1 + p.windup * 0.39 - p.strike * 0.43
        this.joint(this.detail, this.trunk, 0, 0.8 + 0.12 * p.windup, p.strike * 0.59, 0.28, p.turn, -0.19)
        this.draw(models.orbit, this.detail, radius, 1 + p.windup)
      }
    }

    for (let i = 0; i < 2; i++) {
      const side = SIDES[i]
      const lead = side === p.side
      if (winged) {
        this.joint(this.detail, this.trunk, side * 0.25, 0.46, -0.102, p.flap * 0.29, side * 0.11, side * p.flap)
        this.draw(models.wings[i], this.detail)
      } else if (!seer && missing !== 'upper' && !(missing === 'leg' && lead)) {
        const half = (p.phase + 0.5 * i) % 1
        const swing = Math.max(0, (half - 0.5) * 2)
        const lift = Math.sin(swing * Math.PI)
        const reach = half < 0.5 ? 1 - 4 * half : 2 * smooth(swing, 0, 1) - 1
        const step = reach * p.stride * p.advance * 0.345 + (lead ? 1 : -1) * (0.061 + p.strike * 0.19)
        const ankle = p.hip - 0.085 - p.stride * lift * 0.179
        // Equal-length thigh and calf. Solve both angles for the planted ankle.
        const bend = Math.acos(clamp(Math.hypot(ankle, step) / 0.84, 0.02, 1))
        const hip = Math.atan2(-step, ankle) - bend
        this.joint(
          this.upper,
          this.base,
          side * (heavy ? 0.248 : 0.172),
          0,
          0,
          hip + p.buckle * (lead ? 0.24 : -0.16),
          0,
          side * (0.061 + p.spread * (lead ? 0.55 : 0.22)) + p.lateral * p.stride * reach * 0.31,
        )
        if (!motion) this.support(this.upper, 0.42, 0.106)
        this.draw(models.thigh, this.upper, heavy ? 1.34 : 1)
        this.joint(this.lower, this.upper, 0, -0.42, 0, bend * 2)
        if (!motion) this.support(this.lower, 0.42, 0.107)
        motion?.shins[i].copy(this.lower)
        this.draw(models.shin, this.lower, heavy ? 1.4 : 1)
        this.joint(this.detail, this.lower, 0, -0.42, 0, -hip - 2 * bend + lift * p.stride * 0.39, side * 0.16)
        this.draw(models.foot, this.detail, heavy ? 1.31 : 1)
      }
      if (missing === 'lower' || (missing === 'arm' && lead)) continue

      const gait = side * Math.cos(p.phase * TAU) * p.stride
      const drawBack = ranged ? -0.87 : kind === 'brute' ? -2.05 : lead ? 1.29 : -0.54
      const thrust = ranged ? -1.26 : lead || heavy ? -1.94 : 0.51
      const swing = 0.11 + 0.66 * gait + p.windup * drawBack + p.strike * thrust - p.stagger * (lead ? 0.96 : 0.49)
      const open = (seer ? 0.61 : heavy ? 0.33 : 0.215) + p.spread + p.windup * (ranged ? 0.79 : 0.39)
      this.joint(
        this.upper,
        this.trunk,
        side * (heavy ? 0.555 : 0.391),
        0.493,
        0,
        swing,
        -side * p.strike * 0.24,
        side * open + p.reach,
      )
      if (!motion) this.support(this.upper, 0.36, 0.123)
      motion?.arms[i].copy(this.upper)
      this.draw(models.arm, this.upper, heavy ? 1.39 : 1)
      const bend = mix(winged ? -1.14 : -0.77 - 0.23 * gait, -0.12, p.strike)
      this.joint(this.lower, this.upper, 0, -0.36, 0, bend - p.windup * 0.42, 0, -side * 0.19)
      if (!motion) this.support(this.lower, 0.56, 0.085)
      this.draw(heavy ? models.fist : models.claw, this.lower, heavy ? 1.74 : 1, heavy ? 1.17 : 1)
    }
  }
}
