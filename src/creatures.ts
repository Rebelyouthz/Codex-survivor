import { upload } from './instanceUpload.ts'
import { packContact } from './impactLight.ts'
import { guards } from './sentryCuts.ts'
import { LastStand } from './keeperMotion.ts'
import { riteTransfer, throwRite } from './riteTransfer.ts'
import type { WardenFinale } from './wardenFinale.ts'
import { MeshyMotionBank } from './meshyBank.ts'
import { remainsFar } from './remains.ts'
import { isTrialManual } from './trialArms.ts'
import { isFieldWeapon } from './fieldWeapons.ts'
import { bodyReaction } from './bodyLanguage.ts'
import { selectMeshyAction, type MeshyTrack } from './meshyAction.ts'
import { footprint } from './impactSurface.ts'
import { cavityScale, directWeapon, fluidTrace, impactTransfer } from './impactMotion.ts'
import { intensity, pressureAt, transfer, widening } from './woundTrack.ts'
import { Recoil, frozenTilt, releaseAccent } from './characterMotion.ts'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { fieldSpec, RAIDERS } from './raiders.ts'
import { BREEDS, due, guises, SPECIES, type Breed, type Species, type Strike } from './bestiary.ts'
import { ContactMotion, JointCarry, contactSide, contract } from './contactMotion.ts'
import { Conduction, electricRound, roundStatus } from './electric.ts'
import type { CombatEvent, Enemy } from './combat.ts'
import {
  creatureDepth,
  creatureMaterial,
  FIELD,
  HEADER,
  PALETTE_ROWS,
  PALETTE_WIDTH,
  type SharedUniforms,
  uploadRows,
} from './creatureShader.ts'
import { LIMB, planDemise, stream, type Demise } from './demise.ts'
import { bodyFile } from './media.ts'
import { blend, carryHit, layer, CORE_JOINTS, MAX_JOINTS, Pose, Skeleton, spin, swing, type ClipName } from './motion.ts'
import { Ragdoll, WHOLE } from './ragdoll.ts'
import { reaction } from './reaction.ts'
import { DevilBats } from './devilBat.ts'
import { Slices } from './slices.ts'

/** Who gets a new body ready for the graphics chip. Each call is one short piece of work. */
export interface Stagehand {
  picture(texture: THREE.Texture): void
  /** Ask for the shaders of one part, and later wait until all of them are there. */
  shaders(part: THREE.Object3D): void
  shadows(body: THREE.Object3D): void
  settled(): Promise<unknown>
}
/** How one body came in, in milliseconds. `worst` is the longest the game had to wait for any of it. */
export type Landing = { name: string; fetch: number; rig: number; maps: number; shaders: number; worst: number }

/** What a wound throws around it. The scene decides how that looks. */
export interface CreatureEffects {
  jet?(x: number, y: number, z: number, dx: number, dz: number, lift: number, pressure: number, inside: Species['inside']): void
  spray(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    size: number,
    inside: Species['inside'],
  ): void
  stain(x: number, z: number, size: number, inside: Species['inside']): void
  /** The streak behind a body that skids: its middle, its direction and its size. */
  drag(x: number, z: number, dx: number, dz: number, width: number, length: number, inside: Species['inside']): void
  smoke(x: number, y: number, z: number, size: number): void
  spark(x: number, y: number, z: number, vx: number, vy: number, vz: number, kind: 'arc' | 'ember' | 'ice'): void
  thud(x: number, z: number, force: number): void
  /** The air a plain foe's weapon parts: where it stands, where it looks, and the size of its body. */
  slash(x: number, z: number, dx: number, dz: number, height: number, breed: Breed): void
}

/** How long before the blow a plain foe starts to raise its weapon, and how long it follows through. */
const RAISE = { near: 0.35, far: 0.36 }
const FOLLOW = 0.5
// A second weapon line for sentries whose ordinary attack timer has no
// named counter. Use the same move identifiers as the imported tracks.
const COUNTER: Partial<Record<Breed, ClipName>> = {
  acolyte: 'slash', reptile: 'sword', skeleton: 'chop', hexer: 'howl',
  // The wolf bank's secondary slot is its captured fist, not a jump.
  werewolf: 'pounce',
}

// Heavy sentries keep their broad contact circle and longer warning.
const HEAVY_TEMPO = {
  skeleton: { lead: .27, load: .25, recovery: .50 },
  werewolf: { lead: .30, load: .12, recovery: .45 },
}

// These four captures walk with the free wrist alongside the blade.
// Set the free shoulder lower, preserving the captured elbow, wrist,
// handedness and weapon grip. Radians measured in the shipped bind space.
const LOWER_HAND: Partial<Record<Breed, number>> = {
  acolyte: .94, goblin: .89, skeleton: .55, goatman: .93,
}

interface Segment {
  c: number[]
  /** Long axis, half length and thickness, for tumbling along the ground. */
  a: number[]
  h: number
  w: number
  b: number
  l: number
}

const { clamp, damp, smoothstep, lerp } = THREE.MathUtils
const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
const PARTS = coarse ? 40 : 76
const SHATTERS = coarse ? 8 : 16
const MAX_SEGMENTS = 60
const BODIES = 256
const ROW = (HEADER + MAX_JOINTS * 3) * 4
/** The joint chain behind each limb. Quarters of a limb's length fall on its joints. */
const CHAIN: readonly (readonly number[])[] = [
  [0, 1, 2, 3, 4],
  [4, 5],
  [7, 8, 9, 10],
  [12, 13, 14, 15],
  [16, 17, 18, 19],
  [20, 21, 22, 23],
]
/** Thickness of the cut face, as a share of body height. */
const GIRTH = [0.092, 0.044, 0.034, 0.034, 0.05, 0.05]
const firstNode = (mask: number) => mask ? 31 - Math.clz32(mask & -mask) : 0
const bit = (...nodes: number[]) => nodes.reduce((mask, n) => mask | (1 << n), 0)
/** Particles that leave with a limb, and particles the body loses, per quarter of its length. */
const AWAY: readonly (readonly [number, number][])[] = [
  [],
  [
    [bit(2, 3), bit(3)],
    [bit(2, 3), bit(3)],
    [bit(2, 3), bit(3)],
    [bit(2, 3), bit(3)],
  ],
  [
    [bit(4, 5, 6), bit(5, 6)],
    [bit(5, 6), bit(6)],
    [bit(5, 6), 0],
    [bit(5, 6), 0],
  ],
  [
    [bit(7, 8, 9), bit(8, 9)],
    [bit(8, 9), bit(9)],
    [bit(8, 9), 0],
    [bit(8, 9), 0],
  ],
  [
    [bit(10, 11, 12, 16), bit(11, 12, 16)],
    [bit(11, 12, 16), bit(12, 16)],
    [bit(11, 12, 16), bit(16)],
    [bit(11, 12, 16), bit(16)],
  ],
  [
    [bit(13, 14, 15, 17), bit(14, 15, 17)],
    [bit(14, 15, 17), bit(15, 17)],
    [bit(14, 15, 17), bit(17)],
    [bit(14, 15, 17), bit(17)],
  ],
]
const UPPER = bit(1, 2, 3, 4, 5, 6, 7, 8, 9)
const LOWER = bit(0, 1, 10, 11, 12, 13, 14, 15, 16, 17)

const up = new THREE.Vector3(0, 1, 0)
const qa = new THREE.Quaternion(),
  qb = new THREE.Quaternion(),
  qr = new THREE.Quaternion(),
  ql = new THREE.Quaternion()
const va = new THREE.Vector3(),
  vb = new THREE.Vector3()
const f3 = new Float32Array(3)
const poseA = new Pose(),
  poseB = new Pose(),
  poseC = new Pose(),
  poseD = new Pose()
const localTurns = new Float32Array(MAX_JOINTS * 4),
  localPoints = new Float32Array(MAX_JOINTS * 3)
const worldTurns = new Float32Array(MAX_JOINTS * 4),
  worldPoints = new Float32Array(MAX_JOINTS * 3)

const fract = (v: number) => v - Math.floor(v)

/** Move a solved pose from the creature's own space to the world. */
function place(count: number, x: number, y: number, z: number, turn: THREE.Quaternion, size: number) {
  const { x: rx, y: ry, z: rz, w: rw } = turn
  for (let j = 0; j < count; j++) {
    const o = j * 4,
      p = j * 3
    const ax = localTurns[o],
      ay = localTurns[o + 1],
      az = localTurns[o + 2],
      aw = localTurns[o + 3]
    worldTurns[o] = rw * ax + rx * aw + ry * az - rz * ay
    worldTurns[o + 1] = rw * ay - rx * az + ry * aw + rz * ax
    worldTurns[o + 2] = rw * az + rx * ay - ry * ax + rz * aw
    worldTurns[o + 3] = rw * aw - rx * ax - ry * ay - rz * az
    const px = localPoints[p] * size,
      py = localPoints[p + 1] * size,
      pz = localPoints[p + 2] * size
    const tx = 2 * (ry * pz - rz * py),
      ty = 2 * (rz * px - rx * pz),
      tz = 2 * (rx * py - ry * px)
    worldPoints[p] = px + rw * tx + ry * tz - rz * ty + x
    worldPoints[p + 1] = py + rw * ty + rz * tx - rx * tz + y
    worldPoints[p + 2] = pz + rw * tz + rx * ty - ry * tx + z
  }
}

/** Write the skin matrix `T(p) R S T(-rest)` as three rows. */
function matrix(
  out: Float32Array,
  o: number,
  q: Float32Array,
  i: number,
  points: Float32Array,
  p: number,
  rest: Float32Array | number[],
  r: number,
  size: number,
  squash = 1,
) {
  // Read the three positions at the point of use. Passing six floating
  // point arguments per joint was boxing millions of values in large waves.
  const px = points[p], py = points[p + 1], pz = points[p + 2]
  const rx = rest[r], ry = rest[r + 1], rz = rest[r + 2]
  const x = q[i],
    y = q[i + 1],
    z = q[i + 2],
    w = q[i + 3]
  const x2 = x + x,
    y2 = y + y,
    z2 = z + z
  const xx = x * x2,
    xy = x * y2,
    xz = x * z2,
    yy = y * y2,
    yz = y * z2,
    zz = z * z2,
    wx = w * x2,
    wy = w * y2,
    wz = w * z2
  const a = (1 - yy - zz) * size,
    b = (xy - wz) * size,
    c = (xz + wy) * size
  const s = size * squash
  const d = (xy + wz) * s,
    e = (1 - xx - zz) * s,
    f = (yz - wx) * s
  const g = (xz - wy) * size,
    h = (yz + wx) * size,
    k = (1 - xx - yy) * size
  out[o] = a
  out[o + 1] = b
  out[o + 2] = c
  out[o + 3] = px - a * rx - b * ry - c * rz
  out[o + 4] = d
  out[o + 5] = e
  out[o + 6] = f
  out[o + 7] = py * squash - d * rx - e * ry - f * rz
  out[o + 8] = g
  out[o + 9] = h
  out[o + 10] = k
  out[o + 11] = pz - g * rx - h * ry - k * rz
}

function joints(rig: Rig, turns: Float32Array, points: Float32Array, size: number, out: Float32Array, squash = 1) {
  const { rest } = rig.skeleton
  for (let j = 0; j < rig.count; j++) {
    const p = j * 3
    matrix(out, (HEADER + p) * 4, turns, j * 4, points, p, rest, p, size, squash)
  }
}

// The field sun samples 1536 / 52 = 29.5 texels per metre before its
// three-texel PCF filter. The training yard uses 102.4. Decide from the
// actual light projection so changing the colour camera never pops a shadow.
function fieldShadow(renderer: THREE.WebGLRenderer, sun: THREE.Camera) {
  if (!(sun instanceof THREE.OrthographicCamera)) return false
  const target = renderer.getRenderTarget()
  if (!target) return false
  const projection = sun.projectionMatrix.elements
  return Math.max(Math.abs(projection[0]) * target.width, Math.abs(projection[5]) * target.height) <= 2 * 30
}

/** One drawn mesh whose instances only carry the address of their pose. */
export class CreatureBatch {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.MeshStandardMaterial>
  count = 0
  private readonly bases: THREE.InstancedBufferAttribute
  private first = Infinity
  private end = 0
  private readonly capacity: number
  private readonly close?: CreatureBatch
  private detailedShadow = false
  constructor(
    source: THREE.BufferGeometry,
    material: THREE.MeshStandardMaterial,
    depth: THREE.Material,
    size: number,
    name: string,
    close?: CreatureBatch,
  ) {
    const geometry = new THREE.InstancedBufferGeometry()
    geometry.index = source.index
    for (const key in source.attributes) geometry.setAttribute(key, source.attributes[key])
    this.capacity = size
    this.close = close
    this.bases = new THREE.InstancedBufferAttribute(new Float32Array(size + (close?.capacity ?? 0)), 1)
    this.bases.setUsage(THREE.DynamicDrawUsage)
    geometry.setAttribute('aBase', this.bases)
    geometry.instanceCount = 0
    this.mesh = new THREE.Mesh(geometry, material)
    this.mesh.name = name
    this.mesh.frustumCulled = false
    this.mesh.castShadow = this.mesh.receiveShadow = true
    this.mesh.customDepthMaterial = depth
    this.mesh.visible = false
    if (close) {
      // Only the light reads the appended poses. Both bodies use exactly
      // the same joints, cut planes, limb extents and dissolution clock.
      // Three skips instanced draws with zero instances, so a near-only
      // crowd still costs one colour draw and one shadow draw.
      close.mesh.onBeforeShadow = (renderer, _scene, _eye, sun) => {
        if (!close.detailedShadow && fieldShadow(renderer, sun)) close.mesh.geometry.instanceCount = 0
      }
      close.mesh.onAfterShadow = () => { close.mesh.geometry.instanceCount = close.count }
      this.mesh.onBeforeShadow = (renderer, _scene, _eye, sun) => {
        if (!close.detailedShadow && fieldShadow(renderer, sun)) geometry.instanceCount = this.count + close.count
      }
      this.mesh.onAfterShadow = () => { geometry.instanceCount = this.count }
    }
  }
  // The poses change every frame. Their addresses often stay put, even
  // when a different foe reuses a slot. The shadow tail follows the same rule.
  private address(at: number, base: number) {
    if (this.bases.array[at] === base) return
    this.bases.array[at] = base
    this.first = Math.min(this.first, at)
    this.end = Math.max(this.end, at + 1)
  }
  push(base: number, boss = false) {
    if (this.count >= this.capacity) return
    // A warden can wear an enlarged regular body. Keep that near batch
    // together for the light too, including allies on either side of it.
    if (!this.count || boss) this.detailedShadow = boss
    this.address(this.count++, base)
  }
  flush() {
    const { mesh, bases, count, close } = this
    const total = count + (close?.count ?? 0)
    mesh.visible = total > 0
    mesh.geometry.instanceCount = count
    if (!total) return
    if (close) {
      const src = close.bases.array
      for (let i = 0; i < close.count; i++) this.address(count + i, src[i])
    }
    // A skipped frame may leave pending writes beyond today's shorter draw.
    upload(bases, this.first, this.end)
    this.first = Infinity
    this.end = 0
  }
  dispose() {
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
    this.mesh.customDepthMaterial?.dispose()
  }
}

/** Everything loaded for one breed. */
class Rig {
  readonly breed: Breed
  readonly species: Species
  readonly motion: MeshyMotionBank
  readonly skeleton: Skeleton
  readonly count: number
  /** The first loose joint, 0 or less for none. Every joint after it hangs from the one before. */
  readonly tail: number
  readonly cloth: boolean
  readonly armed: boolean
  /** From each hand, left then right, to the far end of what it holds. */
  readonly tips = [new THREE.Vector3(), new THREE.Vector3()]
  readonly segments: Segment[]
  /** near whole, far whole, near open, far open */
  readonly batches: CreatureBatch[] = []
  /** Surface samples: position, normal, limb, joint, place along the limb. */
  skin = new Float32Array(0)
  influence = new Float32Array(0)
  readonly textures: THREE.Texture[] = []

  constructor(breed: Breed, scene: THREE.Group, motion: MeshyMotionBank) {
    const data = scene.userData as { joints: number[][]; parents: number[]; fragments: Segment[]; tail: number }
    this.breed = breed
    this.species = SPECIES[breed]
    this.motion = motion
    // Keep accessory joints (tails) beyond the avatar's shared joint palette.
    // Motion frames are already in this character's own service bind space.
    const bind = motion.joints.concat(data.joints.slice(CORE_JOINTS))
    this.skeleton = new Skeleton(bind, data.parents, bind)
    this.count = data.joints.length
    this.tail = data.tail
    this.cloth = !!this.species.cloth
    this.armed = !!this.species.armed
    this.segments = data.fragments
  }
  /** Put the body together, a little at a time. */
  async assemble(scene: THREE.Group, shared: SharedUniforms, work: Slices) {
    const found: Record<string, THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>> = {}
    scene.updateMatrixWorld(true)
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh) found[o.name] = o
    })
    await work.breath()
    const near = unpack(found.near)
    await work.breath()
    const far = unpack(found.far)
    this.motion.dress(near, far)
    await work.breath()
    const source = found.near.material
    for (const t of [source.map, source.normalMap, source.roughnessMap])
      if (t) {
        t.anisotropy = coarse ? 2 : 6
        this.textures.push(t)
      }
    const { glow } = this.species
    // Clothes and straps have many small edges. A full rim of light on each would draw them in chalk.
    const edging = this.species.rim ?? (!this.armed ? 1 : this.species.kind === 'shooter' ? 0.72 : 0.44)
    const n = this.count
    // Keep the full caster on bosses and bodies taller than 96 sun texels.
    const share = this.species.kind !== 'boss' && this.species.height <= 3.2
    for (const open of [false, true])
      for (const away of [false, true])
        this.batches.push(
          new CreatureBatch(
            away ? far : near,
            creatureMaterial(source, shared, n, glow, open, away, edging),
            creatureDepth(shared, n, open),
            away ? 200 : 96,
            this.breed + (open ? ' open' : '') + (away ? ' far' : open ? '' : ' near'),
            away && share ? this.batches[open ? 2 : 0] : undefined,
          ),
        )
    source.dispose()
    await work.breath()
    this.skin = this.sample(near)
    if (this.armed) this.grip(near)
    await work.breath()
  }

  /** Find how far a weapon reaches out of each fist. */
  private grip(g: THREE.BufferGeometry) {
    const p = g.getAttribute('position'),
      joint = g.getAttribute('aJoint')
    const { rest } = this.skeleton
    for (let v = 0; v < p.count; v++) {
      const j = joint.getX(v)
      const hand = j === 9 || j === 10 ? 0 : j === 14 || j === 15 ? 1 : -1
      if (hand < 0) continue
      const o = (hand ? 14 : 9) * 3
      va.set(p.getX(v) - rest[o], p.getY(v) - rest[o + 1], p.getZ(v) - rest[o + 2])
      if (va.lengthSq() > this.tips[hand].lengthSq()) this.tips[hand].copy(va)
    }
    // Bare fingers are not a weapon.
    for (const tip of this.tips) if (tip.length() < 0.17) tip.set(0, 0, 0)
  }

  /** Scatter reference points over the skin so a hit can find where it landed. */
  private sample(g: THREE.BufferGeometry) {
    const p = g.getAttribute('position'),
      n = g.getAttribute('normal'),
      part = g.getAttribute('aPart'),
      joint = g.getAttribute('aJoint'), weights = g.getAttribute('aWeight')
    const count = 540,
      out = new Float32Array(count * 9)
    const blend = this.influence = new Float32Array(count * 8)
    for (let i = 0; i < count; i++) {
      const v = Math.floor(fract(i * 0.61803399 + 0.37) * p.count)
      let total = 0
      for (let k=0;k<4;k++) {
        blend[i*8+k] = (HEADER + joint.getComponent(v,k)*3)*4
        total += blend[i*8+4+k] = weights.getComponent(v,k)
      }
      for (let k=0;k<4;k++) blend[i*8+4+k] /= total || 1
      out.set(
        [
          p.getX(v),
          p.getY(v),
          p.getZ(v),
          n.getX(v),
          n.getY(v),
          n.getZ(v),
          part.getX(v),
          joint.getX(v),
          part.getZ(v) / 65535,
        ],
        i * 9,
      )
    }
    return out
  }
  /** Megabytes on the graphics chip. */
  weight() {
    let bytes = 0
    for (const { mesh } of this.batches.slice(0, 2)) {
      bytes += mesh.geometry.index?.array.byteLength ?? 0
      for (const key in mesh.geometry.attributes) {
        const a = mesh.geometry.attributes[key]!
        bytes += a.count * a.itemSize * a.array.BYTES_PER_ELEMENT
      }
    }
    for (const t of this.textures) {
      const { width = 0, height = 0 } = t.image as { width?: number; height?: number }
      bytes += width * height * 4 * 1.33
    }
    return bytes / 1048576
  }
  dispose() {
    for (const b of this.batches) b.dispose()
    for (const t of this.textures) t.dispose()
  }
}

/** Swap a texture's picture for one of half the size, before it reaches the graphics card. */
async function halve(texture: THREE.Texture) {
  const image = texture.image as (CanvasImageSource & { width: number; height: number; close?: () => void }) | undefined
  if (!image?.width || typeof createImageBitmap === 'undefined') return
  try {
    texture.image = await createImageBitmap(image as ImageBitmapSource, {
      resizeWidth: image.width >> 1,
      resizeHeight: image.height >> 1,
      resizeQuality: 'medium',
      premultiplyAlpha: 'none',
      colorSpaceConversion: 'none',
    })
    texture.needsUpdate = true
    image.close?.()
  } catch {
    // An older browser keeps the full picture.
  }
}

/** Undo the file's quantisation and give the skin attributes names of their own. */
export function unpack(mesh: THREE.Mesh) {
  const from = mesh.geometry,
    out = new THREE.BufferGeometry()
  const p = from.getAttribute('position'),
    position = new Float32Array(p.count * 3)
  // Straight from the file's own numbers. Ten thousand corners by way of vectors took ten times as long.
  const packed = p instanceof THREE.InterleavedBufferAttribute
  const raw = packed ? p.data.array : p.array,
    stride = packed ? p.data.stride : p.itemSize,
    start = packed ? p.offset : 0
  const unit = !p.normalized ? 1 : raw instanceof Int16Array ? 1 / 32767 : raw instanceof Int8Array ? 1 / 127 : 0
  if (!unit) throw new Error('Unknown packing of a body')
  const [a, b, c, , d, e, f, , g, h, i, , x, y, z] = mesh.matrixWorld.elements
  for (let v = 0, o = 0, at = start; v < p.count; v++, o += 3, at += stride) {
    const u = raw[at]! * unit,
      w = raw[at + 1]! * unit,
      q = raw[at + 2]! * unit
    position[o] = a! * u + d! * w + g! * q + x!
    position[o + 1] = b! * u + e! * w + h! * q + y!
    position[o + 2] = c! * u + f! * w + i! * q + z!
  }
  out.setIndex(from.index)
  out.setAttribute('position', new THREE.BufferAttribute(position, 3))
  out.setAttribute('normal', from.getAttribute('normal'))
  out.setAttribute('uv', from.getAttribute('uv'))
  out.setAttribute('aJoint', from.getAttribute('skinIndex'))
  out.setAttribute('aWeight', from.getAttribute('skinWeight'))
  out.setAttribute('aPart', from.getAttribute('_part'))
  return out
}

/** How one living creature moves between frames. */
class Mover {
  generation = -1
  breed?: Breed
  seen = 0
  x = 0
  y = 0
  yaw = 0
  phase = 0
  pace = 0
  run = 0
  walk = 0
  size = 1
  seed = 0
  clock = 0
  mirror = false
  /** Which way each strike is played; alternates between blows. */
  strikeMirror = false
  strikeClip: ClipName = 'claw'
  strikeTake?: MeshyTrack
  strikeCount = 0
  alternate = false
  nextAlternate = false
  strikeAt = 0
  prepared = 0
  strikeWeight = 0
  readonly strikeHistory = new Float32Array(4 * CORE_JOINTS)
  striking = false
  hitClip: ClipName = 'hitGut'
  hitTake?: MeshyTrack
  hitCount = 0
  hitAt = 9
  hitLength = 0.5
  readonly recoil = new Recoil()
  readonly contactMotion = new ContactMotion()
  readonly followUps = new JointCarry()
  hitWeight = 0
  hitForce = 0
  hitMirror = false
  /** Springs in the creature's own frame: torso pitch and roll, head pitch and roll, tail, turn. */
  readonly spring = new Float32Array(12)
  flash = 0
  frost = 0
  shock = 0
  readonly charge = new Conduction()
  venom = 0
  char = 0
  readonly wounds = new Float32Array(16)
  // Reuse the last rendered palette for the few vertices that spray.
  // No second pose evaluation and no GPU readback, even for a whole volley.
  // Only the matrix rows beyond HEADER are uploaded from this cache.
  // Its spare first 24 texels retain the displayed local hit rotations.
  readonly palette = new Float32Array(ROW)
  // Accessory bones vary between rigs, even when the pool slot is shared.
  private upload?: Float32Array

  matrixRows(joints: number) {
    if (this.upload?.length !== joints * 12)
      this.upload = this.palette.subarray(HEADER * 4, (HEADER + joints * 3) * 4)
    return this.upload
  }

  hitFrame = -Infinity
  yielding = false
  posed = false
  leakTime = 0
  leakAt = 0
  leakNext = 0
  leakForce = 0
  leakAngle = 0
  // Four signed channel serials (+entry, -exit), then their skin samples.
  readonly channels = new Int32Array(8)
  nextWound = 0
  contact = -1
  channel = 0
  readonly from = new Float32Array(6)
  readonly to = new Float32Array(6)
  /** A plain foe's blow: seconds since it landed, and whether the warning was up a frame ago. */
  after = 9
  warned = false
  /** Where its eyes go before its body follows. */
  look = 0
  /** Thrown back on its heels, in its own frame, 0 to 1. */
  shoveX = 0
  shoveZ = 0
  /** Knees giving way: how deep, and how fast. */
  sag = 0
  sink = 0
  /** Off the ground against its will: how far it has rolled, and how high it was. */
  tumble = 0
  height = 0
  /** Loose joints follow each other with a delay. */
  readonly sway = new Float32Array(8)
  crawl = 0
  lostArm = 0
  lostLeg = 0
  open = false
  recentCut = 0
  bleed = 0
  readonly tint = new Float32Array(3)
  /** Resolve once at the beginning of a warning, even if the body is off camera. */
  startStrike(rig: Rig, clip: ClipName, shape?: Strike['shape']) {
    this.strikeHistory.fill(0)
    this.strikeClip = clip
    const move = this.alternate && rig.breed === 'quiet' && clip === 'shoot' ? 'counter' : clip
    const track = selectMeshyAction(rig.motion.takes, {
      body: rig.breed, action: 'attack', move, strike: {clip, shape},
      seed: this.seed + this.strikeCount++, previous: this.strikeTake?.clip,
    })
    // The Host's kneel is a vulnerable window, never a generic attack.
    this.strikeTake = clip === 'dieKnees' && !track?.tags?.length ? undefined : track
  }

  reset(enemy: Enemy, breed: Breed) {
    this.generation = enemy.generation
    this.breed = breed
    const r = stream(enemy.id * 7919 + enemy.generation * 104729 + 11)
    r()
    this.x = enemy.x
    this.y = enemy.y
    this.seed = r() * 40
    this.phase = r()
    this.clock = r() * 10
    const styled = fieldSpec(breed, enemy.raider)
    const armed = !!styled.armed
    this.mirror = r() < 0.5 && !armed
    this.strikeMirror = r() < 0.5 && !armed
    this.after = 9
    this.prepared = this.strikeAt = 0
    this.warned = this.alternate = false
    this.nextAlternate = this.seed < 20
    this.strikeClip = styled.strikes[0].clip
    this.strikeTake = this.hitTake = undefined
    this.strikeCount = this.hitCount = 0
    this.look = this.shoveX = this.shoveZ = this.sag = this.sink = this.tumble = this.height = 0
    this.sway.fill(0)
    this.size = SPECIES[breed].height * (0.94 + r() * 0.13)
    this.pace = this.run = this.walk = this.crawl = 0
    this.striking = this.open = false
    this.strikeHistory.fill(0)
    this.strikeWeight = this.hitWeight = this.hitForce = this.flash = 0
    this.charge.clear()
    this.frost = this.shock = this.venom = this.char = 0
    this.hitAt = 9
    this.hitFrame = -Infinity
    this.yielding = false
    this.contact = -1
    this.lostArm = this.lostLeg = this.bleed = this.nextWound = 0
    this.spring.fill(0)
    this.followUps.clear()
    this.posed = false
    this.leakTime = 0
    this.wounds.fill(0)
    this.channels.fill(0)
    this.from.fill(0)
    this.to.fill(1)
    const value = (0.86 + r() * 0.26) * (styled.lift ?? 1),
      warm = (r() - 0.5) * 0.12
    // The coat of the species first, then what sets this one apart from its pack.
    const { tint: coat } = styled
    this.tint[0] = (value * (1 + warm) * ((coat >> 16) & 255)) / 255
    this.tint[1] = (value * ((coat >> 8) & 255)) / 255
    this.tint[2] = (value * (1 - warm) * (coat & 255)) / 255
    this.yaw = NaN
  }
}

/** A body, half a body or one limb after death. */
class Part {
  // Pool slots are reused. Only this incarnation and its own fragments can share a close-up.
  owner = -1
  generation = -1
  active = false
  far = false
  rig!: Rig
  readonly ragdoll = new Ragdoll()
  readonly row = new Float32Array(ROW)
  readonly from = new Float32Array(6)
  readonly to = new Float32Array(6)
  readonly plane = new Float32Array(4)
  side = 1
  /** Cut faces per limb: joint, bind centre, bind direction, radius. Zero radius means closed. */
  readonly caps = new Float32Array(6 * 8)
  readonly wounds = new Float32Array(16)
  readonly tint = new Float32Array(3)
  size = 1
  seed = 0
  age = 0
  life = 9
  finish = 0
  grit = 0.03
  char = 0
  charTo = 0
  frost = 0
  frostTo = 0
  shock = 0
  readonly charge = new Conduction()
  venom = 0
  venomTo = 0
  heat = 1
  dissolve = 0
  squash = 1
  compactTo = 1
  /** The scripted part of a death. Loose limbs have none. */
  plan?: Demise
  deathTake?: MeshyTrack
  readonly pose = new Pose()
  x = 0
  y = 0
  z = 0
  yaw = 0
  dx = 0
  dz = 0
  hitX = 0
  hitY = 0
  hitZ = 0
  next = 0
  released = false
  sliced = false
  burst = false
  readonly deathHistory = new Float32Array(4 * CORE_JOINTS)
  readonly contactMotion = new ContactMotion()
  followWeight = 0
  readonly follow = () => this.ragdoll.follow(worldPoints, worldTurns, this.followWeight, this.size)
  shatter?: Shatter
  bleeding = 0
  bleedLimb = 0
  landed = false
  /** Where the last streak of blood ended, and how many it has left. */
  dragX = NaN
  dragZ = NaN
  streaks = 0
  thudded = 0
  /** How far a tail has gone slack. */
  limp = 0
  /** Age at which a boot may move it again. */
  waded = 0
  dirty = true
}

/** Loose segments of one body. */
class Shatter {
  active = false
  count = 0
  left = 0
  readonly cells = new Float32Array(MAX_SEGMENTS * 12)
  readonly state = new Uint8Array(MAX_SEGMENTS)
  readonly delay = new Float32Array(MAX_SEGMENTS)
  readonly p = new Float32Array(MAX_SEGMENTS * 3)
  readonly v = new Float32Array(MAX_SEGMENTS * 3)
  readonly q = new Float32Array(MAX_SEGMENTS * 4)
  readonly w = new Float32Array(MAX_SEGMENTS * 3)
  readonly calm = new Float32Array(MAX_SEGMENTS)
  clock = 0
  force = 1
  lift = 1
}

const FINISH = { torn: 0, clean: 1, seared: 2, ice: 3 }
const INSIDE = { blood: 0, ichor: 1, bone: 2 }

export class Creatures {
  readonly root = new THREE.Group()
  effects?: CreatureEffects
  /** 0 hides gore: bodies still fall, nothing is severed and no blood flies. */
  gore = 1
  /** Lets the renderer build shaders and upload textures before a breed is first seen. */
  crew?: Stagehand
  /** Milliseconds to stay away between two pieces of loading. None behind a shut cover. */
  pause = 14
  /** Hears of every piece of loading, and of every body that is ready. */
  onWork?: (ms: number) => void
  onLanding?: (landing: Landing) => void
  /** How much of the graphics memory bodies may take ahead of their time, in megabytes. */
  room = coarse ? 72 : 420
  private weight = 0
  /** Distance from the hero at which the light mesh takes over. */
  detail = coarse ? 7 : 15
  /** Halve the skins as they load, for small screens. */
  slim = false
  private readonly data = new Float32Array(PALETTE_WIDTH * PALETTE_ROWS * 4)
  private readonly texture = new THREE.DataTexture(
    this.data,
    PALETTE_WIDTH,
    PALETTE_ROWS,
    THREE.RGBAFormat,
    THREE.FloatType,
  )
  private readonly shared: SharedUniforms = { palette: { value: this.texture }, clock: { value: 0 } }
  private readonly rigs = new Map<Breed, Rig>()
  private readonly loading = new Set<Breed>()
  private readonly loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  private readonly stand = new LastStand()
  private readonly movers = Array.from({ length: BODIES }, () => new Mover())
  private readonly parts = Array.from({ length: PARTS }, () => new Part())
  private readonly shatters = Array.from({ length: SHATTERS }, () => new Shatter())
  private readonly bats = new DevilBats()
  private nextPart = 0
  private used = 0
  private frame = 0
  private disposed = false
  private heroX = 0
  private heroZ = 0
  private closeup?: Enemy
  private shotFrame = 0

  constructor() {
    this.root.name = 'Bestiary'
    this.root.add(this.bats.mesh)
    this.texture.needsUpdate = true
  }

  /** The bodies still to come, and the one being unpacked. Two at once would share one frame's hitch. */
  private readonly queue: Breed[] = []
  private unpacking = false
  /** Fetch a body soon. The one asked for last comes first: it is the one a fight is waiting for. */
  prepare(breed: Breed) {
    // Headless tests have no media to load.
    if (this.loading.has(breed) || this.disposed || typeof window === 'undefined') return
    this.loading.add(breed)
    if (breed === 'mothman') {
      void this.bats.surface.prepare(this.crew)?.then(() => {
        if (!this.bats.surface.ready && !this.disposed)
          setTimeout(() => {
            this.loading.delete(breed)
            this.rehearsed = 0
          }, 5000)
      })
      return
    }
    this.queue.unshift(breed)
    void this.unpackNext()
  }
  /**
   * Fetch the next body this map will need, in the order they will be met. Called from the first moment of a run and
   * in the camp, so that no fight has to wait for one. True when there is nothing left to do for now.
   */
  rehearse(stage: number, voyage = false) {
    if (this.unpacking || this.weight > this.room) return !this.unpacking
    if (this.rehearsed === stage && this.rehearsedVoyage === voyage) return true
    let next: Breed | undefined
    let soonest = Infinity
    for (const breed of BREEDS) {
      if (this.loading.has(breed)) continue
      const time = due(breed, stage, voyage)
      if (time < soonest) {
        next = breed
        soonest = time
      }
    }
    if (next) this.prepare(next)
    else {
      this.rehearsed = stage
      this.rehearsedVoyage = voyage
    }
    return !next
  }
  private rehearsed = 0
  private rehearsedVoyage = false
  /** Call in the plain foes of a map. Settles when the first of them can be drawn, or when `patience` is up. */
  async muster(stage: number, patience = 2500, voyage = false) {
    const cast = guises('grunt', false, stage)
    // Plain wings can arrive at 9 s, well before the first named bat.
    this.prepare('mothman')
    // The queue serves the last one asked for first.
    for (const breed of [...BREEDS].reverse())
      if (due(breed, stage, voyage) === 0 && breed !== cast[0]) this.prepare(breed)
    this.prepare(cast[0]!)
    const until = performance.now() + patience
    while (!cast.some((breed) => this.rigs.has(breed)) && performance.now() < until && !this.disposed)
      await new Promise((next) => setTimeout(next, 40))
  }
  private async unpackNext() {
    if (this.unpacking) return
    const breed = this.queue.shift()
    if (!breed) return
    this.unpacking = true
    await this.unpack(breed)
    // Leave a breath between two bodies.
    setTimeout(() => {
      this.unpacking = false
      void this.unpackNext()
    }, this.pause * 3)
  }
  private async unpack(breed: Breed) {
    try {
      const { url, small } = bodyFile(breed, this.slim)
      let mark = performance.now()
      const lap = () => {
        const from = mark
        return (mark = performance.now()) - from
      }
      // A stale mobile asset may be missing while a deploy rolls out.
      // Keep exactly this rig, and reduce the full texture after loading.
      let downsample = this.slim && !small
      const surface = this.loader.loadAsync(url).catch(error => {
        if (!small) throw error
        downsample = true
        return this.loader.loadAsync(bodyFile(breed, false).url)
      })
      const [file, motion] = await Promise.all([surface, MeshyMotionBank.load(breed)])
      if (this.disposed) return
      const landing: Landing = { name: breed, fetch: lap(), rig: 0, maps: 0, shaders: 0, worst: 0 }
      const work = new Slices(() => this.pause, this.onWork)
      const rig = new Rig(breed, file.scene, motion)
      await rig.assemble(file.scene, this.shared, work)
      const body = new THREE.Group()
      body.name = breed
      for (const batch of rig.batches) body.add(batch.mesh)
      this.root.add(body)
      if (downsample) for (const texture of rig.textures) await halve(texture)
      work.start()
      landing.rig = lap()
      const parts: THREE.Object3D[] = [...body.children],
        pictures = [...rig.textures]
      const { crew } = this
      if (crew) {
        for (const picture of pictures) {
          // One to a frame: each goes to the graphics chip in one piece.
          await work.breath(true)
          crew.picture(picture)
        }
        landing.maps = lap()
        for (const part of parts) {
          await work.breath(true)
          crew.shaders(part)
        }
        await work.breath(true)
        crew.shadows(body)
        work.stop()
        await crew.settled()
        landing.shaders = lap()
      }
      landing.worst = work.worst
      if (this.disposed) {
        rig.dispose()
        return
      }
      this.rigs.set(breed, rig)
      this.weight += rig.weight()
      this.onLanding?.(landing)
    } catch (error) {
      // Keep the breed unavailable until a later wave can retry its own rig.
      console.warn('Creature unavailable:', breed, error)
      setTimeout(() => {
        this.loading.delete(breed)
        this.rehearsed = 0
      }, 8000)
    }
  }
  ready(breed: Breed) {
    return breed === 'mothman' ? this.bats.surface.ready : this.rigs.has(breed)
  }
  /** Only a fully loaded body with its own performance is eligible to spawn. */
  welcome(breed: Breed) {
    if (this.ready(breed)) return true
    this.prepare(breed)
    return false
  }

  bodyOf(enemy: Pick<Enemy, 'id' | 'generation' | 'breed' | 'guise'>) {
    const own = enemy.breed ?? enemy.guise
    return own && (own === 'mothman' || this.rigs.has(own)) ? own : undefined
  }

  bodyIn(event: CombatEvent) {
    const own = event.breed ?? event.guise
    return own && (own === 'mothman' || this.rigs.has(own)) ? own : undefined
  }

  private recentHits: string[] = []
  private recentFalls: string[] = []
  /** Start a frame. Everything drawn afterwards claims its own run of the palette. */
  begin(dt: number, heroX: number, heroZ: number, closeup?: Enemy) {
    this.used = 0
    this.recentHits.length = this.recentFalls.length = 0
    this.frame++
    this.heroX = heroX
    this.heroZ = heroZ
    // A finisher can start from rifle range. Keep the physical origin for movement and effects.
    this.shotFrame = dt
    this.closeup = closeup?.kind === 'boss' ? closeup : undefined
    this.shared.clock.value = (this.shared.clock.value + dt) % 600
    for (const rig of this.rigs.values()) for (const batch of rig.batches) batch.count = 0
    this.bats.begin()
  }

  private claim(texels: number) {
    if (this.used + texels > PALETTE_WIDTH * PALETTE_ROWS) return -1
    const at = this.used
    this.used += texels
    return at
  }

  /** Draw a living creature. Returns false while its body is still loading. */
  live(enemy: Enemy, heading: number, dt: number, visible = true, finale?: WardenFinale) {
    const breed = enemy.breed ?? enemy.guise
    if (!breed) return false
    if (breed === 'mothman') return this.bats.live(enemy, heading, dt, visible, this.gore)
    const rig = this.rigs.get(breed)
    if (!rig) {
      this.prepare(breed)
      return false
    }
    const m = this.movers[enemy.id % BODIES]
    if (m.generation !== enemy.generation || m.breed !== breed) {
      m.reset(enemy, breed)
      m.size *= enemy.bulk ?? 1
    }
    m.contact = -1
    const keeper = finale?.afterIndex !== undefined && finale.foe === enemy && finale.rite.body === breed ? finale : undefined
    this.advance(m, rig, enemy, heading, dt, !!keeper)
    if (!visible) return true
    this.compose(m, rig, enemy, keeper)
    const base = this.claim(HEADER + rig.count * 3)
    if (base < 0) return true
    const far = Math.hypot(enemy.x - this.heroX, enemy.y - this.heroZ) > this.detail
    this.header(
      base * 4,
      rig,
      m.from,
      m.to,
      m.wounds,
      m.tint,
      enemy.telegraph > 0 || (enemy.gesture && (enemy.beat ?? 0) < 1) ? 2.1 : 1,
    )
    const d = this.data,
      o = base * 4
    d[o + FIELD.edge * 4 + 1] = 0.035
    const scorch = 0.87 * smoothstep(m.charge.scar, 0, 0.83)
    d[o + FIELD.edge * 4 + 2] = scorch > m.char * 0.42 ? -scorch : m.char * 0.42
    d[o + FIELD.body * 4 + 3] = 0.9 * m.char
    d[o + FIELD.edge * 4 + 3] = m.seed
    d[o + FIELD.state * 4] = packContact(m.flash, this.gore > 0 ? m.channel : -1)
    d[o + FIELD.state * 4 + 1] = m.frost * 0.62
    d[o + FIELD.state * 4 + 2] = m.charge.signal(m.shock)
    d[o + FIELD.state * 4 + 3] = m.venom * 0.75
    // The world palette is shared by the crowd. Sample only after solving
    // this body, at the exact cut plane rather than the previous foe's elbow.
    if (m.open) for (let limb=1; limb<=5; limb++) {
      if (m.to[limb] >= 1) continue
      const distance = m.to[limb] * (limb === 1 ? 1 : 4)
      const j = Math.min(CHAIN[limb].length - 2, Math.floor(distance))
      const a = CHAIN[limb][j]*3, b = CHAIN[limb][j+1]*3
      va.fromArray(worldPoints, a)
      vb.fromArray(worldPoints, b).sub(va)
      va.addScaledVector(vb, distance-j)
      vb.normalize()
      const cap = o + (FIELD.caps + limb * 2) * 4
      va.toArray(d, cap)
      d[cap+3] = GIRTH[limb]*m.size
      vb.toArray(d,cap+4)
      if (limb === m.recentCut && this.gore > 0 && m.bleed > 0 && dt > 0 && fract(m.clock * 9) < dt * 9) {
        const pressure = pressureAt(m.bleed / 3.4)
        this.effects?.spray(va.x, va.y, va.z, vb.x*pressure, vb.y*pressure, vb.z*pressure,
          .018 + .04*pressure, rig.species.inside)
        this.effects?.stain(va.x, va.z, .04 + .13*pressure, rig.species.inside)
      }
    }
    joints(rig, worldTurns, worldPoints, m.size, m.palette)
    m.posed = true
    if (m.leakTime > 0 && this.effects && this.gore > 0 && dt > 0 && !far) {
      // Only a severe wound pulses. Re-locate it on the moving bone for
      // each beat. Skip pulses missed while offscreen instead of queuing.
      const k = m.leakAt, limb = rig.skin[k+6]
      if (rig.skin[k+8] > m.to[limb]) m.leakTime = 0
      else if (m.leakNext >= m.leakTime) {
        const {x,y,z} = this.skinAnchor(rig,k,m)
        const v = pressureAt(m.leakTime / 1.6)*m.leakForce
        const a = m.leakAngle - m.yaw
        const dx = Math.cos(a), dz = Math.sin(a)
        if (v > .43) this.effects.jet?.(x,Math.max(.04,y),z,dx,dz,.37*v,v,rig.species.inside)
        this.effects.spray(x,Math.max(.04,y),z,dx*v,1.3*v-.23,dz*v,.024+.028*v,rig.species.inside)
        m.leakNext = m.leakTime - (.16 + .18*v)
      }
    }
    d.set(m.matrixRows(rig.count), o + HEADER * 4)
    rig.batches[(m.open ? 2 : 0) + (far && enemy !== this.closeup ? 1 : 0)].push(base, enemy.kind === 'boss')
    return true
  }

  private header(
    o: number,
    rig: Rig,
    from: Float32Array,
    to: Float32Array,
    wounds: Float32Array,
    tint: Float32Array,
    glow: number,
  ) {
    const d = this.data
    d.fill(0, o, o + HEADER * 4)
    for (let i = 0; i < 4; i++) {
      d[o + i] = from[i]
      d[o + 4 + i] = to[i]
    }
    d[o + 8] = from[4]
    d[o + 9] = from[5]
    d[o + 10] = to[4]
    d[o + 11] = to[5]
    d.set(tint, o + FIELD.tone * 4)
    d[o + FIELD.tone * 4 + 3] = glow
    d[o + FIELD.body * 4 + 1] = INSIDE[rig.species.inside]
    d[o + FIELD.body * 4 + 2] = 1
    const marks = o + FIELD.wounds * 4
    d.set(wounds, marks)
    // Toggling blood also hides existing marks on moving and fallen bodies.
    // Keep their positions for any live discharge, with zero surface radius.
    if (this.gore <= 0) for (let k = 3; k < 16; k += 4) d[marks + k] = 0
  }

  /** Integrate gait, blows and flinches for one creature. */
  private advance(m: Mover, rig: Rig, enemy: Enemy, heading: number, dt: number, closing = false) {
    const species = enemy.raider ? RAIDERS[enemy.raider] : rig.species
    m.seen = this.frame
    m.clock += dt
    if (dt > 0) {
      const dx = enemy.x - m.x,
        dy = enemy.y - m.y
      const speed = Math.min(12, Math.hypot(dx, dy) / dt)
      const ahead = dx * Math.sin(heading) + dy * Math.cos(heading) >= -0.001 ? 1 : -0.7
      m.pace = damp(m.pace, speed, 11, dt)
      // Feet also move when a body only turns on the spot.
      const step = m.pace + Math.abs(m.look) * 0.5 * (1 - m.walk)
      const relative = step / m.size
      const bank = rig.motion
      m.run = damp(m.run, smoothstep(relative, 0.95, 1.6), 7, dt)
      m.walk = damp(m.walk, smoothstep(relative, 0.04, 0.32), 9, dt)
      const crawling = enemy.lostLeg ? 1 : 0
      m.crawl = damp(m.crawl, crawling, 7, dt)
      const ground = lerp(bank.walk.stride, bank.run.stride, m.run)
      const stride = lerp(ground, bank.crawl.stride, m.crawl)
      m.phase = fract(m.phase + (step * dt * ahead) / (stride * m.size) + 1)
    }
    m.x = enemy.x
    m.y = enemy.y
    // Turn like a body with weight, not like a sprite.
    const target = heading - Math.PI / 2
    if (Number.isNaN(m.yaw)) m.yaw = target
    let delta = target - m.yaw
    delta = Math.atan2(Math.sin(delta), Math.cos(delta))
    const rate = clamp(delta * (enemy.strike === undefined ? 9 : 14), -7, 7)
    m.yaw += Math.abs(delta) < 0.002 ? delta : rate * Math.min(dt, 0.05)

    // The eyes find the hero first, then the shoulders, then the feet.
    m.look = damp(m.look, clamp(delta, -1.3, 1.3), 13, dt)
    this.balance(m, enemy, dt)
    if (m.followUps.active) m.followUps.step(dt)

    const s = m.spring
    // Lean into turns, then settle.
    this.pull(s, 0, 0, 120, 13, dt)
    this.pull(s, 2, clamp(rate * 0.035 * m.walk, -0.2, 0.2), 90, 12, dt)
    this.pull(s, 4, 0, 170, 12, dt)
    this.pull(s, 6, 0, 150, 11, dt)
    this.pull(s, 8, clamp(-rate * 0.11, -0.6, 0.6) + Math.sin(m.clock * 2.1 + m.seed) * 0.2, 42, 5, dt)
    this.pull(s, 10, m.walk * 0.24 + Math.sin(m.clock * 1.3) * 0.07, 40, 6, dt)

    if (enemy.strike !== undefined) {
      const { strikes } = enemy.breed ? fieldSpec(enemy.breed, enemy.raider) : species
      const strike = strikes[enemy.strike] ?? strikes[0]
      if (!m.striking || m.strikeClip !== strike.clip) {
        m.striking = true
        m.startStrike(rig, strike.clip, strike.shape)
        // A creature that lost an arm strikes with the other one. A weapon stays in its hand.
        m.strikeMirror = m.lostArm ? m.lostArm > 0 : !rig.armed && rig.breed !== 'frostseer' && !m.strikeMirror
      }
      const t = enemy.strikeTime ?? 0
      const track = m.strikeTake
      // The import's own anticipation and release meet the exact damage tick.
      // Keep the strike and recovery durations entirely on the simulation clock.
      if (track) m.strikeAt = t < strike.windup
        ? track.contact * t / strike.windup
        : lerp(track.contact, track.seconds, Math.min(1, (t - strike.windup) / strike.recovery))
      const left = strike.windup + strike.recovery - t
      m.strikeWeight = damp(m.strikeWeight, smoothstep(left, 0, 0.24), 16, dt)
    } else if (enemy.guise === 'bockfot') this.follow(m, rig, enemy, dt)
    else if (!enemy.breed && !closing) this.duel(m, rig, enemy, dt)
    else {
      m.striking = false
      m.strikeWeight = damp(m.strikeWeight, 0, 11, dt)
    }
    m.hitAt += dt
    // Put the pose in slow motion, but age the surface at camera speed.
    // Otherwise an electric hit blacks out the armour for the second cue.
    const film = enemy === this.closeup ? this.shotFrame : dt
    m.flash = Math.max(0, m.flash - film * 6)
    // The combat clock pauses at the first prompt. Finish the last
    // discharge once rather than exciting the muscles every rendered frame.
    const ill = enemy !== this.closeup && enemy.statusTime > 0 ? enemy.statusElement : undefined
    m.frost = damp(m.frost, ill === 'ice' ? 1 : 0, 6, film)
    m.charge.step(film)
    const bolt = ill === 'electric' && enemy.statusPower === 'lightning'
    const zapped = ill === 'electric' && !roundStatus(enemy)
    // Front-load the muscular lock, then let the char outlast the current.
    if (bolt) {
      const age = Math.max(0, 2.2 - enemy.statusTime)
      m.charge.scar = Math.max(m.charge.scar, 1 - age * 0.68)
      m.shock = (1 - smoothstep(age, 0.11, 0.56)) * (0.78 + 0.22 * Math.cos(age * 42))
    } else m.shock = zapped ? damp(m.shock, 1, 9, film) : Math.max(0, m.shock - film * 10)
    m.venom = damp(m.venom, ill === 'poison' ? 1 : 0, 3, film)
    m.char = damp(m.char, ill === 'fire' ? 1 : 0, 2.4, film)

    // Loose joints chase the first one, each a little later than the last.
    const { sway } = m
    for (let k = 0; k < 4; k++) {
      const lag = 11 - k * 2.4
      sway[k * 2] = damp(sway[k * 2], k ? sway[k * 2 - 2] : s[8], lag, dt)
      sway[k * 2 + 1] = damp(sway[k * 2 + 1], k ? sway[k * 2 - 1] : s[10], lag, dt)
    }

    if (enemy.crownCut !== undefined && enemy.crownCut < m.to[LIMB.head])
      this.dismember(m, rig, enemy, LIMB.head, enemy.crownCut)
    if (enemy.legSide && enemy.lostLeg !== enemy.legSide && enemy.legCut !== undefined) {
      const limb = enemy.legSide > 0 ? LIMB.legR : LIMB.legL
      if (m.to[limb] > enemy.legCut) this.dismember(m, rig, enemy, limb, enemy.legCut)
    }
    if (enemy.armSide && enemy.lostArm !== enemy.armSide && enemy.armCut !== undefined) {
      const limb = enemy.armSide > 0 ? LIMB.armR : LIMB.armL
      if (m.to[limb] > enemy.armCut) this.dismember(m, rig, enemy, limb, enemy.armCut)
    }
    if (enemy.lostArm && !m.lostArm) {
      m.lostArm = enemy.lostArm
      this.dismember(m, rig, enemy, enemy.lostArm > 0 ? LIMB.armR : LIMB.armL,
        enemy.armSide === enemy.lostArm && (enemy.armCut ?? 1) < .3 ? enemy.armCut! : .2 + .24 * fract(m.seed))
    }
    if (enemy.lostLeg && !m.lostLeg) {
      m.lostLeg = enemy.lostLeg
      this.dismember(m, rig, enemy, enemy.lostLeg > 0 ? LIMB.legR : LIMB.legL,
        enemy.legSide === enemy.lostLeg && (enemy.legCut ?? 1) < .34 ? enemy.legCut! : .24 + .16 * fract(m.seed * 3))
    }
    m.bleed = Math.max(0, m.bleed - dt)
    m.leakTime = Math.max(0,m.leakTime-dt)
  }

  /**
   * A plain foe has no strike of its own in the simulation, only a timer and a short warning.
   * Read both ahead of time, so the weapon goes up long before it comes down.
   */
  private duel(m: Mover, rig: Rig, enemy: Enemy, dt: number) {
    const far = enemy.kind === 'shooter' || enemy.kind === 'seer'
    const [strike] = rig.species.strikes
    const guard = enemy.kind === 'grunt' ? guards[rig.breed]
      : enemy.kind === 'brute' && (rig.breed === 'skeleton' || rig.breed === 'werewolf')
        ? HEAVY_TEMPO[rig.breed] : undefined
    const follow = guard?.recovery ?? FOLLOW
    const warned = enemy.telegraph > 0
    m.after += dt
    if (m.warned && !warned && (enemy.attackTimer > 0.4 || (enemy.warden && enemy.attackTimer > 0))) {
      // The blow has just landed.
      m.after = 0
      // Only a completed warning spends a swing. An enemy that backed
      // out of reach resumes the same preparation on the next attempt.
      m.nextAlternate = !m.alternate
      // At close range the next lift can overlap the old recovery.
      // Retire that take now or the same blade stroke rewinds forever.
      if (guard) m.striking = false
      const x = Math.cos(m.yaw),
        z = -Math.sin(m.yaw)
      if (far) {
        // The recoil runs up the arm and into the shoulder.
        m.spring[1] += 1.5
        m.spring[5] += 1.2
      }
      this.effects?.slash(enemy.x, enemy.y, x, z, m.size, m.breed!)
    }
    m.warned = warned
    const lead = guard?.lead ?? (far ? RAISE.far : RAISE.near)
    const distance = Math.hypot(enemy.x - this.heroX, enemy.y - this.heroZ)
    const close = distance < (far ? 10.4 : enemy.radius + 0.95)
    if (m.after < follow && !warned) {
      const recovery = enemy.warden?.gestureRecovery
      if (recovery && m.strikeTake) {
        // Linked casts may switch hands before the full recovery plays.
        // Follow through at recorded speed, then ease the wrist to rest
        // before binding a different take. No second skeleton or pose layer.
        const end = Math.min(FOLLOW, recovery - 1 / 60)
        const u = Math.min(1, m.after / end)
        // Carry the recorded impact through two more samples. Replaying a
        // whole long axe sweep here can turn the elbow 180° mid-release.
        m.strikeAt = Math.min(m.strikeTake.seconds, m.strikeTake.contact + Math.min(m.after, 1 / 30))
        m.strikeWeight = 1 - smoothstep(u, 0, 1)
      } else if (guard && m.strikeTake) {
        // Keep the recorded momentum. Some imported recoveries last
        // over a second; blend back to guard before the next warning
        // instead of squeezing the entire return into a half second.
        const track = m.strikeTake
        m.strikeAt = Math.min(track.seconds, track.contact + m.after * (m.alternate ? 1.16 : 1))
        m.strikeWeight = Math.min(damp(m.strikeWeight, 1, 16, dt), 1 - smoothstep(m.after / follow, .4, 1))
      } else {
        if (m.strikeTake) m.strikeAt = lerp(m.strikeTake.contact, m.strikeTake.seconds, m.after / FOLLOW)
        m.strikeWeight = damp(m.strikeWeight, 1 - smoothstep(m.after, FOLLOW * 0.5, FOLLOW), 20, dt)
      }
    } else if (warned || (close && enemy.attackTimer < lead && !enemy.warden)) {
      if (!m.striking) {
        m.striking = true
        // A body first seen during the warning blends straight into
        // guard. Never compress an entire overhead swing into 0.27 s.
        m.prepared = warned ? .48 : 0
        // A one-armed legionary needs its remaining hand for the sword.
        m.alternate = m.nextAlternate && !(m.lostArm && rig.breed === 'skeleton')
        const clip = enemy.volley
          ? enemy.volley.motion ?? (enemy.volley.slam ? 'slam'
            : enemy.guise === 'king' ? 'swing'
            : enemy.guise === 'jotun' ? (enemy.volley.inward ? 'swing' : 'chop')
            : enemy.volley.flank ? 'cast' : 'cut')
          : m.alternate ? rig.species.counter ?? COUNTER[rig.breed] ?? strike.clip : strike.clip
        m.startStrike(rig, clip, enemy.volley ? undefined : strike.shape)
        m.strikeMirror = m.lostArm ? m.lostArm > 0 : !rig.armed && !m.strikeMirror
      }
      const contact = m.strikeTake?.contact ?? 0
      // A sentry can enter range at any point in its cooldown. Preserve
      // the lift it actually made when the warning starts. Guessing a
      // 270 ms warning rewound the longer opening and heavy attacks.
      if (enemy.volley) {
        m.strikeAt = contact * clamp(1 - enemy.telegraph / enemy.volley.windup, 0, 1)
      } else if (!warned) {
        const ready = smoothstep(lead - enemy.attackTimer, 0, lead)
        m.prepared = ready * (m.strikeClip === 'slash' ? .46 : .6)
        m.strikeAt = contact * m.prepared
      } else {
        const duration = enemy.warningDuration || enemy.telegraph
        const u = clamp(1 - enemy.telegraph / duration, 0, 1)
        // Weightier cuts linger at the shoulder before accelerating.
        // Quick returns keep more of their initial speed. Both hit on u=1.
        const load = guard ? guard.load * (m.alternate ? .52 : 1) : 0
        m.strikeAt = contact * lerp(m.prepared, 1, u - load * u * (1 - u))
      }
      m.strikeWeight = enemy.volley?.motion
        ? smoothstep(enemy.volley.windup - enemy.telegraph, 0, .19)
        : damp(m.strikeWeight, 1, warned ? 15 : 10, dt)
      return
    } else m.strikeWeight = damp(m.strikeWeight, 0, 11, dt)
    m.striking = false
  }

  /** The host is told by his evening what to do. One gesture is let go of before the next begins. */
  private follow(m: Mover, rig: Rig, enemy: Enemy, dt: number) {
    const clip = enemy.gesture
    const fresh = !m.striking
    m.striking = !!clip
    if (!clip || (clip !== m.strikeClip && m.strikeWeight > 0.1)) {
      m.strikeWeight = damp(m.strikeWeight, 0, clip ? 26 : 10, dt)
      m.strikeAt += dt
      return
    }
    if (fresh || m.strikeClip !== clip) m.startStrike(rig, clip)
    const contact = m.strikeTake?.contact ?? 0,
      beat = enemy.beat ?? 0
    m.strikeMirror = false
    // The vulnerability beat in Host.pose runs 1 → 1.42 → 1. It is the
    // depth of a kneel. Scrub the service take down and back up with it.
    m.strikeAt = clip === 'dieKnees' ? contact * clamp((beat - 1) / .42, 0, 1)
      : beat < 1 ? contact * beat : contact + beat - 1
    m.strikeWeight = damp(m.strikeWeight, 1, 15, dt)
  }

  /** What a push, a fall and a heavy landing do to a body that is still alive. */
  private balance(m: Mover, enemy: Enemy, dt: number) {
    if (dt <= 0) return
    const step = Math.min(dt, 0.034)
    const c = Math.cos(m.yaw),
      s = Math.sin(m.yaw)
    // Knocked back: the feet are left behind and the arms fly after them.
    const kx = enemy.knockX * c - enemy.knockY * s,
      kz = enemy.knockX * s + enemy.knockY * c
    m.shoveX = damp(m.shoveX, clamp(kx / 7, -1, 1), Math.abs(kx) > 1 ? 18 : 6, dt)
    m.shoveZ = damp(m.shoveZ, clamp(kz / 7, -1, 1), Math.abs(kz) > 1 ? 18 : 6, dt)
    // The knees are a spring under the weight of the body.
    m.sink += (-m.sag * 150 - m.sink * 15) * step
    m.sag = clamp(m.sag + m.sink * step, -0.12, 1)
    const airborne = enemy.z > 0.05 && SPECIES[m.breed!].kind !== 'wing' && enemy.strike === undefined
    if (airborne) {
      m.tumble = damp(m.tumble, 1, 7, dt)
      m.height = Math.max(m.height, enemy.z)
    } else {
      if (m.height > 0.25) {
        // It lands: the knees take what they can.
        m.sink += clamp(4 + m.height * 5, 4, 13)
        m.spring[1] -= 3 + m.height * 2
        this.effects?.thud(enemy.x, enemy.y, clamp(m.height * 0.5, 0.2, 1))
      }
      m.height = 0
      m.tumble = damp(m.tumble, 0, 9, dt)
    }
  }

  private pull(s: Float32Array, i: number, rest: number, stiff: number, drag: number, dt: number) {
    const step = Math.min(dt, 0.034)
    s[i + 1] += ((rest - s[i]) * stiff - s[i + 1] * drag) * step
    s[i] = clamp(s[i] + s[i + 1] * step, -1.1, 1.1)
  }

  /** One shared distance clock keeps walk and run on the same foot during a transition. */
  private gait(m: Mover, bank: MeshyMotionBank) {
    const { idle, walk, run, crawl } = bank
    if (m.crawl >= .99) return bank.sample(crawl, m.phase * crawl.seconds, poseA, m.lostLeg < 0)
    if (m.walk <= .01) bank.sample(idle, m.clock, poseA, m.mirror)
    else {
      const base = m.run >= .99 ? run : walk
      bank.sample(base, m.phase * base.seconds, poseA, m.mirror)
      // Apply only to the walk before the existing cross-fades. The run,
      // crawl, recoil and swing keep their original joint trajectories.
      const lower = base === walk && LOWER_HAND[m.breed!]
      if (lower) swing(poseA, 7, 10, 0, 0, 1, -lower)
      if (m.run > .01 && m.run < .99)
        blend(poseA, bank.sample(run, m.phase * run.seconds, poseB, m.mirror), m.run)
      if (m.walk < .99) blend(poseA, bank.sample(idle, m.clock, poseB, m.mirror), 1 - m.walk)
    }
    if (m.crawl > .01) blend(poseA, bank.sample(crawl, m.phase * crawl.seconds, poseB, m.lostLeg < 0), m.crawl)
    return poseA
  }

  /** Build the pose of a living creature in `poseA`, then place it in the world. */
  private compose(m: Mover, rig: Rig, enemy: Enemy, keeper?: WardenFinale) {
    const species = enemy.raider ? RAIDERS[enemy.raider] : rig.species
    const { skeleton, motion: bank } = rig
    const pose = this.gait(m, bank)
    if (m.strikeWeight > 0.01 && m.strikeTake) {
      const take = bank.sample(m.strikeTake, m.strikeAt, poseB, m.strikeMirror)
      // Legs keep walking under a light swipe; heavy blows take the whole body.
      const light =
        m.strikeClip === 'claw' ||
        m.strikeClip === 'slash' ||
        m.strikeClip === 'shoot' ||
        (m.strikeClip === 'cast' && enemy.guise !== 'bockfot')
      const whole = light ? 1 - 0.55 * m.walk : enemy.breed ? 1 : 1 - 0.75 * m.walk
      const w = m.strikeWeight * (1 - m.crawl * 0.6)
      blend(pose, take, w * whole, 0, 1, m.strikeHistory)
      blend(pose, take, w, 1, 16, m.strikeHistory)
      blend(pose, take, w * whole, 16, CORE_JOINTS, m.strikeHistory)
    }
    const struck = m.hitAt < m.hitLength && m.hitWeight > 0
    if (struck) {
      poseD.copy(pose)
      const u = m.hitAt / m.hitLength
      const contact = m.contactMotion
      const w = m.hitWeight * contact.base * smoothstep(u, 0, 0.08) * (1 - smoothstep(u, 0.45, 1))
      if (m.hitTake && w > 0) {
        // Add only the change from the take's first frame. Preserve the active
        // weapon swing, rather than snapping to the hit capture's guard pose.
        layer(pose, bank.sample(m.hitTake, u * m.hitTake.seconds, poseB, m.hitMirror),
          bank.sample(m.hitTake, 0, poseC, m.hitMirror), w)
      }
      m.recoil.pose(pose, u, w)
      bodyReaction(pose, rig.breed, false, u, m.recoil.side,
        w * Math.min(1, .34 + .52 * m.recoil.jolt) * (1 - .75 * m.frost), contact, skeleton, m.to)
    }
    const s = m.spring
    swing(pose, 1, 15, 0, 0, 1, s[0] * 0.5)
    swing(pose, 3, 15, 0, 0, 1, s[0] * 0.5)
    swing(pose, 1, 15, 1, 0, 0, s[2] * 0.6)
    swing(pose, 3, 15, 1, 0, 0, s[2] * 0.4)
    swing(pose, 4, 5, 0, 0, 1, s[4])
    swing(pose, 4, 5, 1, 0, 0, s[6])
    if (m.look) {
      const eyes = m.look * (1 - m.strikeWeight * 0.7) * (1 - m.crawl * 0.5)
      swing(pose, 3, 15, 0, 1, 0, eyes * 0.22)
      swing(pose, 4, 5, 0, 1, 0, eyes * 0.42)
    }
    this.behold(pose, m, enemy)
    this.give(pose, m)
    if (m.shock > 0.05) contract(pose, m.clock, m.shock * .8, m.to)
    // Fold around the moving elbow/knee only after the take and support
    // springs have established the angle. Never force a second full bend.
    if (struck) {
      // The first impulse travels down the limb over 30 ms, including
      // between the first two samples on a high-refresh display.
      const engage = 1-Math.max(0,1-m.hitAt/.03)**2
      m.contactMotion.pose(pose, m.hitAt / m.hitLength, m.hitWeight * engage, m.to, false, skeleton, m.followUps)
      m.yielding = carryHit(pose, poseD, m.palette, m.yielding ? m.clock-m.hitFrame : Infinity)
      m.hitFrame = m.clock
    }
    if (keeper) m.yaw = this.stand.pose(pose, skeleton, m.yaw, keeper)
    else if (enemy.warden) this.stand.remember(pose, m.yaw, enemy)
    if (rig.tail > 0) {
      const { q } = pose
      for (let j = rig.tail, k = 0; j < rig.count; j++, k++) {
        const o = j * 4,
          host = skeleton.parent[j] * 4
        for (let n = 0; n < 4; n++) q[o + n] = q[host + n]
        const side = m.sway[Math.min(3, k) * 2],
          rise = m.sway[Math.min(3, k) * 2 + 1]
        if (rig.cloth) {
          // Cloth only ever lifts away from the legs, and streams behind a runner.
          swing(pose, j, j, 0, 1, 0, side * 0.25)
          swing(pose, j, j, 0, 0, 1, -Math.abs(rise) * 1.1 - m.run * 0.5 + Math.min(0, m.shoveX) * 0.4)
        } else {
          const wave = k ? Math.sin(m.clock * 2.6 - k * 0.9 + m.seed) * 0.12 : 0
          swing(pose, j, j, 0, 1, 0, side * (k ? 0.7 : 1) + wave)
          swing(pose, j, j, 0, 0, 1, rise * (k ? 0.5 : 1))
        }
      }
    }
    skeleton.solve(pose, localTurns, localPoints)
    const flies = species.kind === 'wing' || enemy.strike !== undefined
    // Flyers hang from the air and tip forward into a dive.
    const air = clamp(enemy.z / 0.7, 0, 1) * (flies ? 1 : 0)
    // Anything else that leaves the ground goes over on its back, turning about its own middle.
    const roll = m.tumble > 0.01 ? m.tumble * (0.75 + 0.5 * fract(m.seed * 3)) : 0
    const away = Math.atan2(m.shoveZ, -m.shoveX || 1e-4)
    ql.setFromAxisAngle(
      roll ? va.set(Math.sin(away), 0, Math.cos(away)) : va.set(0, 0, 1),
      roll || -0.34 * air * m.walk - (m.striking ? 0.34 * air : 0),
    )
    qr.setFromAxisAngle(up, m.yaw)
    qr.multiply(ql)
    let x = enemy.x,
      y = Math.max(0, enemy.z) + (air ? Math.sin(m.clock * 2.6) * 0.08 * air : 0),
      z = enemy.y
    if (roll) {
      const middle = m.size * 0.5
      va.set(0, middle, 0).applyQuaternion(qr)
      x -= va.x
      y += middle - va.y - middle * 0.24 * m.tumble
      z -= va.z
    }
    place(rig.count, x, Math.max(0, y), z, qr, m.size)
  }

  /** Lift the face to the hero. Captured walkers look at their feet, and from above that hides who they are. */
  private behold(pose: Pose, m: Mover, enemy: Enemy) {
    const { q } = pose
    const o = 20
    const rise = Math.asin(clamp(2 * (q[o] * q[o + 1] + q[o + 2] * q[o + 3]), -1, 1))
    const distance = Math.hypot(enemy.x - this.heroX, enemy.y - this.heroZ)
    const wish = clamp(Math.atan2(1.5 - m.size * 0.9 - enemy.z, Math.max(1.4, distance)), -0.3, 0.3) + 0.1
    // Keep eye contact until the impact reaches the neck. Spreading the
    // release as well avoids a one-frame head snap at the end of the take.
    const recoil = m.hitAt >= m.hitLength ? 0 : m.hitWeight * .8 *
      smoothstep(m.hitAt, 0, .07) * (1-smoothstep(m.hitAt / m.hitLength, .6, 1))
    const busy = Math.min(1, m.strikeWeight * 0.45 + recoil + m.tumble)
    const lift = clamp(wish - rise, -0.5, 1.1) * 0.85 * (1 - busy) * (1 - m.crawl * 0.4)
    swing(pose, 4, 5, 0, 0, 1, lift * 0.55)
    swing(pose, 5, 5, 0, 0, 1, lift * 0.45)
  }

  /** Bend a pose to the forces on it: buckling knees, a shove, a flight through the air. */
  private give(pose: Pose, m: Mover) {
    if (Math.abs(m.sag) > 0.004) {
      const bend = m.sag * 1.1
      swing(pose, 16, 19, 0, 0, 1, bend)
      swing(pose, 17, 19, 0, 0, 1, -bend * 2)
      swing(pose, 18, 19, 0, 0, 1, bend)
      swing(pose, 20, 23, 0, 0, 1, bend * 0.8)
      swing(pose, 21, 23, 0, 0, 1, -bend * 1.7)
      swing(pose, 22, 23, 0, 0, 1, bend * 0.9)
      swing(pose, 1, 15, 0, 0, 1, -bend * 0.55)
    }
    const shove = Math.abs(m.shoveX) + Math.abs(m.shoveZ)
    if (shove > 0.02) {
      const { shoveX: x, shoveZ: z } = m
      // The hips are driven first. The trunk folds over them, the arms and the head arrive last.
      swing(pose, 1, 15, 0, 0, 1, x * 0.42)
      swing(pose, 1, 15, 1, 0, 0, -z * 0.3)
      swing(pose, 4, 5, 0, 0, 1, x * 0.34)
      swing(pose, 7, 10, 0, 0, 1, -x * 0.75)
      swing(pose, 12, 15, 0, 0, 1, -x * 0.75)
      swing(pose, 7, 10, 1, 0, 0, 0.3 * shove)
      swing(pose, 12, 15, 1, 0, 0, -0.3 * shove)
      swing(pose, 16, 19, 0, 0, 1, -x * 0.3)
      swing(pose, 21, 23, 0, 0, 1, -Math.abs(x) * 0.35)
    }
    if (m.tumble > 0.02) {
      // Limbs flail around a curled back.
      const t = m.clock * 13 + m.seed
      const w = m.tumble
      swing(pose, 7, 10, 0, 0, 1, (0.9 + Math.sin(t) * 0.6) * w)
      swing(pose, 12, 15, 0, 0, 1, (0.8 + Math.sin(t * 0.9 + 2) * 0.6) * w)
      swing(pose, 7, 10, 1, 0, 0, 0.5 * w)
      swing(pose, 12, 15, 1, 0, 0, -0.5 * w)
      swing(pose, 16, 19, 0, 0, 1, (0.5 + Math.sin(t * 0.8 + 1) * 0.5) * w)
      swing(pose, 20, 23, 0, 0, 1, (0.4 + Math.sin(t * 0.85 + 3.4) * 0.5) * w)
      swing(pose, 17, 19, 0, 0, 1, -0.7 * w)
      swing(pose, 21, 23, 0, 0, 1, -0.6 * w)
      swing(pose, 4, 5, 0, 0, 1, 0.3 * w)
    }
  }

  /** Where on the body a blow landed: writes the sample's index and returns it. */
  private locate(rig: Rig, event: CombatEvent, yaw: number, size: number, seed: number, entry = -1) {
    const reverse = entry >= 0
    // Shot direction in the creature's own frame.
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    const dx = event.dx * c - event.dy * s,
      dz = event.dx * s + event.dy * c
    const side = Math.sign(event.eccentricity ?? 0)
    const { skin } = rig
    const scatter = event.scatter ?? 0
    const altitude = clamp((event.z - .05) / size + (event.section ? 0 : .085 * scatter), .035, .99)
    const zone = event.zone
    // A horn is on the head limb, but only on the side that was hit.
    // In bind space the creature faces +X and its right horn lies on +Z.
    const horn = zone === 'head' && event.section === 'horn'
    const hornSide = horn ? side || Math.sign(-dz) : 0
    const desired = zone === 'core' ? 0 : zone === 'head' ? 1 :
      (zone === 'arm' ? 2 : 4) + (side < 0 ? 0 : 1)
    const along = (event.limbPoint ?? .5) * (desired > 1 ? .75 : 1)
    let best = 0,
      score = -1e9
    for (let i = 0; i < skin.length; i += 9) {
      const limb = skin[i + 6]
      const facing = skin[i + 3] * dx + skin[i + 5] * dz
      let v = facing * (reverse ? 1.2 : -1.2) + fract(i * 0.317 + seed) * (event.round || event.edge ? .2 : .9)
      if (event.limbPoint !== undefined) {
        v += limb === desired ? 8 - 6.7 * Math.abs(skin[i+8] - along) : 0
        if (horn && limb === LIMB.head) {
          const lateral = skin[i+2]
          v += skin[i+1]*5 + Math.abs(lateral)*3
          if (lateral * hornSide < 0) v -= 5
        }
      } else if (event.zone === 'head') v += limb === 1 ? 3 : 0
      else if (event.zone === 'arm')
        v += limb === (side < 0 ? 2 : 3) ? 3 - Math.abs(skin[i+8] - (.37 + .32 * scatter)) * 1.65 : limb === 2 || limb === 3 ? 1 : 0
      else if (event.zone === 'leg') v += limb === (side < 0 ? 4 : 5) ? 3 - skin[i + 8] : limb >= 4 ? 1 : 0
      else v += limb === 0 ? 2.4 + skin[i + 8] * 0.8 : 0
      v -= Math.abs(skin[i + 1] - altitude) * (event.round || event.edge ? 2.8 : .8)
      if (reverse) {
        // Find the opposite wall of this channel, not another plausible
        // wound elsewhere on the same body. Stay near the incident axis.
        const x = skin[i] - skin[entry], z = skin[i + 2] - skin[entry + 2]
        if (x * dx + z * dz <= .003) continue
        const drift = Math.abs(x * dz - z * dx) + Math.abs(skin[i + 1] - skin[entry + 1])
        // On a curved face, a nearby entry-side sample can also be
        // downstream. Only let the shot leave through an outward normal.
        if (zone === 'head' && (limb !== LIMB.head || facing <= 0 || drift > .085 ||
            (horn && skin[entry+2] * skin[i+2] < 0))) continue
        v -= 10 * drift
        if (skin[entry + 6] !== limb) v -= 4
      }
      if (v > score) {
        score = v
        best = i
      }
    }
    return reverse && score === -1e9 ? -1 : best
  }

  /** React to a hit that did not kill. */
  /** Paint a transfer on the facing surface of the next body. A spare
   * material slot keeps it on the moving skin. Never displace a real hit. */
  spatter(enemy: Enemy, dx: number, dz: number, height: number, cross: number) {
    const m = this.movers[enemy.id % BODIES]
    if (this.gore <= 0 || !m?.breed || m.generation !== enemy.generation || !m.size) return
    const rig = this.rigs.get(m.breed)
    if (!rig || rig.species.inside !== 'blood') return
    let o = 15
    while (o > 0 && m.wounds[o] !== 0 && m.wounds[o] <= 1) o -= 4
    if (o < 0) return
    const c = Math.cos(m.yaw), s = Math.sin(m.yaw)
    const vx = dx*c - dz*s, vz = dx*s + dz*c
    const { skin } = rig
    let best = -Infinity, at = -1
    const altitude = height / m.size
    for (let i=0; i<skin.length; i+=9) {
      const aim = -skin[i+3]*vx - skin[i+5]*vz
      const score = aim - Math.abs(skin[i+1] - altitude)*4 - Math.abs(skin[i]*vz - skin[i+2]*vx - cross/m.size)*3
      if (score > best) { best = score; at = i }
    }
    if (at < 0) return
    m.wounds[o-3] = skin[at]
    m.wounds[o-2] = skin[at+1]
    m.wounds[o-1] = skin[at+2]
    m.wounds[o] = 1 + .068 * Math.min(1, this.gore)
  }

  hit(event: CombatEvent) {
    if ((event.breed ?? event.guise) === 'mothman') return this.bats.hit(event)
    const m = event.targetId === undefined ? undefined : this.movers[event.targetId % BODIES]
    if (!m?.breed || m.generation !== event.targetGeneration) return false
    const rig = this.rigs.get(m.breed)
    if (!rig) return false
    const force = this.force(event) * intensity(event) * (event.round === 'dumdum' ? 1.13 : 1)
    const seed = event.round ? 9 * (event.eccentricity ?? 0) : m.clock * 7.3
    const at = this.wound(m, rig, event, seed)
    const exit = event.exitX !== undefined && this.gore > 0 ? this.wound(m, rig, event, seed, at) : -1
    const round = m.charge.strike(event, m.channel)
    // The freshest channel catches light. A volley may widen a wound,
    // but never add one whole-body flash per pellet.
    m.flash = at < 0 || event.lingering ? 0 : Math.min(.48, .18 + force * .26)
    this.flinch(m, event, force, !!round, seed, rig.species.height, rig.motion)
    this.splash(rig, at, m, event, force * transfer(event), exit)
    return true
  }

  private flinch(m: Mover, event: CombatEvent, force: number, charged: boolean, seed: number, height: number, bank?: Rig['motion']) {
    const c = Math.cos(m.yaw), s = Math.sin(m.yaw)
    const along = event.dx * c - event.dy * s, across = event.dx * s + event.dy * c
    const head = event.zone === 'head', leg = event.zone === 'leg'
    // Keep pellet wounds and impulses independent. Compare incident forces
    // before applying the creature's weight so a volley can't freeze a boss
    // at frame zero. A much stronger blow can interrupt a glancing strike.
    const start = m.hitAt >= .13 || force > m.hitForce * 1.35
    if (start) {
      const side = event.zone === 'arm' || Math.abs(across) > Math.abs(along)*1.6
      m.hitClip = head ? 'hitHead' : leg || force > .92 ? 'stagger' : side ? 'hitSide' : force > .75 ? 'stagger' : 'hitGut'
      if (bank) m.hitTake = selectMeshyAction(bank.takes, {
        body: m.breed!, action: 'hit', event, move: m.hitClip, seed: m.seed + m.hitCount++, previous: m.hitTake?.clip, recent: this.recentHits,
      })
      m.hitMirror = event.edge && leg ? (event.eccentricity ?? 0) < 0 : Math.abs(across) > .42 && m.hitClip === 'hitSide'
        ? across < 0 : (event.eccentricity ?? 0) < 0 !== fract(seed) > .82
      m.yielding = m.hitAt < m.hitLength
      m.hitAt = 0
      m.hitForce = force
      m.recoil.read(event, m.breed!)
      m.contactMotion.read(event, along, across, seed)
      // The local contact drives the pulse. Do not double it on both
      // shoulders through the older, whole-body electric recoil.
      if (m.contactMotion.reflex === 'current') m.recoil.lock = 0
      // Preserve the imported anticipation. A recovery can trail a lighter
      // glancing blow, but does not stop the next weapon or warning.
      m.hitLength = m.recoil.seconds * m.contactMotion.trace.duration
      m.hitWeight = clamp(.45 + force*.55, 0, 1) * (height > 2.6 ? .6 : 1)
    }
    // Pellets can add to a single contact without rewinding the animation.
    if (event.woundId && event.woundId === m.contactMotion.channel)
      m.contactMotion.cluster = Math.max(m.contactMotion.cluster, Math.min(1, ((event.grouping ?? 1) - 1) * .25))
    // A round exiting the far side carries some of the impulse away.
    force *= transfer(event) * (event.element === 'ice' ? .48 : 1)
    const trace = start ? m.contactMotion.trace : impactTransfer(event)
    const flank = start ? m.contactMotion.side : contactSide(event,across,seed)
    const energy = force * (charged ? 1.24 : 1) * (.58 + .42 * trace.drive)
    if (!start && (event.zone === 'arm' || leg)) m.followUps.kick(event, flank, energy)
    const kick = energy * (head ? 5 : 7.5)
    const snap = force * (head ? 15 : 5)
    const v = m.spring
    v[1] = clamp(v[1] - along*kick, -11, 11)
    v[3] = clamp(v[3] + (across + .23 * flank * trace.turn)*kick, -11, 11)
    v[5] = clamp(v[5] - along*snap, -14, 14)
    v[7] = clamp(v[7] + across*snap, -14, 14)
    v[9] = clamp(v[9] + across*force*4, -8, 8)
    if (force > .55 || leg) m.sink = Math.min(13, m.sink + force * (leg ? 7 : 3.6))
  }

  private force(event: CombatEvent) {
    if (event.source === 'pool') return 0.12
    if (!directWeapon(event)) return reaction(event).force * 0.7
    if (isFieldWeapon(event.weapon) || isTrialManual(event.weapon)) return reaction(event).force * .58
    switch (event.weapon) {
      case 'sunspike':
        return 1.26
      case 'foldbow':
        return 0.48
      case 'glassgun':
        return 0.84
      case 'harpoon':
        return 1.05
      case 'viper':
        return 0.24
      case 'rocket':
        return 1.2
      case 'shotgun':
        return 0.8
      case 'rifle':
        return 0.85
      case 'katana':
        return 0.8
      case 'prism':
      case 'sun':
        return 0.62
      case 'machineGun':
        return 0.42
      case 'smg':
      case 'nailer':
        return 0.26
      case 'flame':
        return 0.16
      case 'mortar':
        return 0.95
      case 'censer':
        return 1.1
      default:
        return 0.46
    }
  }

  /** Follow-ups widen the original point on the skin, even when the pose
   * changes. A hit can own both sides of one of the four visible channels.
   * Reuse the stored skin sample rather than scanning the mesh again. */
  private wound(m: Mover, rig: Rig, event: CombatEvent, seed: number, entry = -1) {
    const out = m.wounds, skin = rig.skin, channels = m.channels
    const exit = entry >= 0
    const id = (event.woundId ?? 0) * (exit ? -1 : 1)
    let slot = -1
    if (id && (event.grouping ?? 0) > 1) {
      for (let i = 0; i < 4; i++) if (channels[i] === id) { slot = i; break }
    }
    const at = slot >= 0 ? channels[slot + 4] : this.locate(rig, event, m.yaw, m.size, seed, entry)
    if (at < 0) return at
    if (!exit) {
      m.contact = at
      m.channel = 0
    }
    if (this.gore <= 0) {
      // The electrical contact stays on the struck joint even in clean mode.
      // No new mark, stain or bleed. Forget any old serial at that location.
      if (!exit && electricRound(event)) {
        out[0] = skin[at]
        out[1] = skin[at + 1]
        out[2] = skin[at + 2]
        out[3] = 0
        channels[0] = channels[4] = 0
      }
      return at
    }
    // The shader uses a signed radius. A borrowed spell graphic is not a cutting edge.
    const base = footprint(event)
    let radius = Math.max(-.139, Math.min(.117, base * widening(event, exit) * cavityScale(event)))
    if (slot < 0) {
      slot = m.nextWound++ % 4
      // An old entry can be the next slot in the ring when it first exits.
      if (exit && slot === m.channel) slot = m.nextWound++ % 4
      channels[slot] = id
      channels[slot + 4] = at
    } else if (Math.abs(radius) < Math.abs(out[slot*4+3])) radius = out[slot*4+3]
    if (!exit) m.channel = slot
    const o = slot * 4
    out[o] = skin[at]
    out[o+1] = skin[at+1]
    out[o+2] = skin[at+2]
    out[o+3] = radius
    if (event.section && event.section !== 'horn' && event.element === 'physical' && rig.species.inside !== 'bone' &&
        (event.affinity === 'bleed' || event.section === 'neck' || (event.tissue ?? 0) > .27) &&
        (exit || !event.perforated)) {
      const rate = Math.min(1.09,.21 + (event.tissue ?? .1) + (event.section === 'neck' ? .51 : 0))
      if (m.leakTime * m.leakForce < rate*1.6) {
        m.leakTime = 1.6
        m.leakNext = 1.49
        m.leakAt = at
        m.leakAngle = Math.atan2(event.dy,event.dx) + m.yaw + (exit ? 0 : Math.PI)
        m.leakForce = rate
      }
    }
    return at
  }

  private skinAnchor(rig: Rig, at: number, m: Mover) {
    const { skin } = rig
    const c = Math.cos(m.yaw),
      s = Math.sin(m.yaw)
    const lx = skin[at], ly = skin[at+1], lz = skin[at+2]
    let x = 0, y = 0, z = 0
    if (m.posed) {
      const a = rig.influence, offset = at / 9 * 8, mat = m.palette
      for (let k=0;k<4;k++) {
        const w = a[offset+4+k]
        if (!w) continue
        const j = a[offset+k]
        x += w*(mat[j]*lx + mat[j+1]*ly + mat[j+2]*lz + mat[j+3])
        y += w*(mat[j+4]*lx + mat[j+5]*ly + mat[j+6]*lz + mat[j+7])
        z += w*(mat[j+8]*lx + mat[j+9]*ly + mat[j+10]*lz + mat[j+11])
      }
    } else {
      x = m.x + (lx*c + lz*s)*m.size
      z = m.y + (-lx*s + lz*c)*m.size
      y = m.crawl > .5 ? .3 : ly*m.size
    }
    return va.set(x,y,z)
  }

  /** Throw matter from the point of a hit, in the direction the shot leaves. */
  private splash(rig: Rig, at: number, m: Mover, event: CombatEvent, force: number, exit = -1) {
    // Conducted voltage and delayed damage don't punch new exit jets.
    if (!this.effects || this.gore <= 0 || at < 0 || event.lingering || event.source === 'round-arc') return
    const {x,y,z} = this.skinAnchor(rig,at,m)
    const pattern = fluidTrace(event)
    const { inside } = rig.species
    const weapon = directWeapon(event)
    const power = weapon ? undefined : reaction(event)
    const slash = footprint(event) < 0
    // skinAnchor returns a shared vector. Keep the entry coordinates in
    // scalars before skinning the far point once for the forward spray.
    // Sparse rigs may lack a far sample. The simulation still has the
    // chord endpoint in ground X/Y and vertical Z for a penetrating hit.
    const outlet = exit >= 0 ? this.skinAnchor(rig,exit,m) :
      event.exitX !== undefined && event.exitY !== undefined && event.exitZ !== undefined
        ? va.set(event.exitX, event.exitZ, event.exitY) : undefined
    const scatter = weapon === 'shotgun' || weapon === 'sunjaw' || weapon === 'blunderbuss' || weapon === 'saltshot' || weapon === 'cindermaw'
    const spread = pattern.spread * (power ? .16 + .17 * power.turn :
      scatter ? .74 : weapon === 'rifle' ? .075 : weapon === 'smg' ? .19 : .31)
    // A pull travels towards its source. Updrafts rise, while lateral waves
    // and ground-level cutters carry the spray farther along the ground.
    const drive = power ? Math.sign(power.velocity) * (.2 + Math.abs(power.velocity) * .075) : 1
    const lift = pattern.lift * (event.edge === 'ring' ? .33 : power ? .6 + .22 * power.lift : 1)
    const n = Math.min(19, Math.max(2, Math.round((2 + force * 5) * this.gore * cavityScale(event))))
    for (let i = 0; i < n; i++) {
      // Most of it leaves with the round; a little spits back towards the shooter.
      const back = i % 4 === 3 || (!power && !outlet && !slash && !scatter) ? -0.45 : drive
      const side = (i & 1 ? 1 : -1) * pattern.fork + (slash
        ? Math.sign(event.eccentricity || 1)*.84
        : (i & 1 ? 1 : -1)*spread*(.24 + Math.random()*.76))
      const speed = (2 + Math.random() * 5) * (0.6 + force * 0.7) * back * pattern.speed
      const far = back > 0 && outlet
      this.effects.spray(
        far ? far.x : x + event.dx * 0.12 * back,
        far ? far.y : y,
        far ? far.z : z + event.dy * 0.12 * back,
        (event.dx - event.dy * side) * speed,
        lift*(0.5 + Math.random() * 2.4 * (0.5 + force)),
        (event.dy + event.dx * side) * speed,
        pattern.drop * (0.045 + Math.random() * 0.06 * (0.6 + force * 0.6)),
        inside,
      )
    }
  }

  /** Take a limb off a creature that keeps fighting. */
  private dismember(m: Mover, rig: Rig, enemy: Enemy, limb: number, at: number) {
    if (this.gore <= 0 || m.to[limb] <= at + .015) return
    this.compose(m, rig, enemy)
    const part = this.claimPart(rig, enemy.id, enemy.generation)
    this.dress(part, m)
    part.ragdoll.start(
      rig.skeleton,
      worldTurns,
      worldPoints,
      m.size,
      AWAY[limb][Math.min(3, Math.floor(at * 4))][0],
      0,
      0,
      0,
      rig.species.bulk,
    )
    part.from.fill(2)
    part.to.fill(-1)
    part.from[limb] = at
    part.to[limb] = m.to[limb]
    this.capOff(part, limb, at, -1)
    part.life = 7
    part.bleeding = 0.7
    part.bleedLimb = limb
    const a = Math.random() * Math.PI * 2
    part.ragdoll.pushAll(Math.cos(a) * 2.4, 2.6 + Math.random() * 1.6, Math.sin(a) * 2.4)
    this.twirl(part, 9)
    m.to[limb] = Math.min(m.to[limb], at)
    m.open = true
    m.recentCut = limb
    m.bleed = 3.4
    this.gush(part, limb, 12)
  }

  private dress(part: Part, m: Mover) {
    part.size = m.size
    part.seed = m.seed
    part.tint.set(m.tint)
    part.wounds.set(m.wounds)
    Object.assign(part.charge, m.charge)
    part.from.set(m.from)
    part.to.set(m.to)
    part.frost = part.frostTo = m.frost * 0.6
    part.char = part.charTo = m.char * 0.5
    part.venom = part.venomTo = m.venom * 0.75
  }

  private claimPart(rig: Rig, owner = -1, generation = -1) {
    let part = this.parts[this.nextPart]
    for (let i = 0; i < PARTS && part.active; i++) {
      this.nextPart = (this.nextPart + 1) % PARTS
      part = this.parts[this.nextPart]
    }
    if (part.active) {
      // All busy: give up the one closest to vanishing anyway.
      for (const p of this.parts) if (p.life - p.age < part.life - part.age) part = p
    }
    this.nextPart = (this.nextPart + 1) % PARTS
    if (part.shatter) part.shatter.active = false
    part.active = true
    part.far = false
    part.owner = owner
    part.generation = generation
    part.rig = rig
    part.shatter = undefined
    part.plan = undefined
    part.deathTake = undefined
    part.plane.fill(0)
    part.caps.fill(0)
    part.side = 1
    part.age = part.dissolve = part.next = part.bleeding = 0
    part.life = coarse ? 7 : 10
    part.finish = 0
    part.grit = 0.03
    part.char = part.charTo = part.frost = part.frostTo = part.shock = part.venom = part.venomTo = 0
    part.charge.clear()
    part.heat = part.squash = part.compactTo = 1
    part.deathHistory.fill(0)
    part.released = part.sliced = part.burst = part.landed = false
    part.dragX = part.dragZ = NaN
    part.streaks = 0
    part.thudded = part.waded = part.limp = 0
    part.dirty = true
    return part
  }

  /** Remember an open end so its face can be drawn. `toward` is 1 for a stump, -1 for the loose piece. */
  private capOff(part: Part, limb: number, at: number, toward: number) {
    const chain = CHAIN[limb]
    const quarter = Math.min(chain.length - 1, Math.floor(at * 4)),
      f = at * 4 - quarter
    const j = chain[quarter],
      k = chain[Math.min(chain.length - 1, quarter + 1)]
    const { rest } = part.rig.skeleton
    let ax = rest[k * 3] - rest[j * 3],
      ay = rest[k * 3 + 1] - rest[j * 3 + 1],
      az = rest[k * 3 + 2] - rest[j * 3 + 2]
    if (j === k) ay = 0.1
    const o = limb * 8,
      c = part.caps
    c[o] = j
    c[o + 1] = rest[j * 3] + ax * f
    c[o + 2] = rest[j * 3 + 1] + ay * f
    c[o + 3] = rest[j * 3 + 2] + az * f
    const l = toward / (Math.hypot(ax, ay, az) || 1)
    c[o + 4] = ax * l
    c[o + 5] = ay * l
    c[o + 6] = az * l
    c[o + 7] = GIRTH[limb] * part.rig.species.bulk * (at > 0.45 && limb > 1 ? 0.7 : 1)
  }

  /** Begin a death. Returns false when this creature has no body here. */
  fell(event: CombatEvent, distance: number, finale?: WardenFinale, quiet = false) {
    const breed = this.bodyIn(event)
    if (breed === 'mothman') return this.bats.fell(event, distance, this.gore)
    const rig = breed && this.rigs.get(breed)
    if (!breed || !rig) return false
    const id = (event.targetId ?? 0) % BODIES
    const m = this.movers[id]
    if (m.generation !== event.targetGeneration || m.breed !== breed) {
      m.reset({ id, generation: event.targetGeneration ?? 0, x: event.x, y: event.y } as Enemy, breed)
      m.breed = breed
      m.yaw = Math.atan2(-event.dx, -event.dy) - Math.PI / 2
    }
    const strike = finale && riteTransfer(finale, event, breed, quiet)
    if (strike) event = strike.entry
    // A lethal contact also emits a kill in the same frame. Keep the actual
    // entry and exit, never write a duplicate at the body's centre.
    const reuse = !strike && m.contact >= 0 && event.trauma !== undefined &&
      (!event.woundId || m.channels[m.channel] === event.woundId)
    // A delayed burn or poison can finish a body without a new impact.
    const impact = !reuse && !event.lingering
    const at = impact ? this.wound(m, rig, event, m.clock) : Math.max(0, m.contact)
    let exit = -1
    if (impact) {
      if (event.perforated && this.gore > 0) exit = this.wound(m, rig, event, m.clock, at)
      m.charge.strike(event, m.channel)
    }
    // Start the fall at contact, not back in the guard the Keeper held before Liv ran in.
    const keeper = finale?.afterIndex !== undefined && event.source === finale.rite.source &&
      event.targetId === finale.foe.id && event.targetGeneration === finale.foe.generation &&
      finale.rite.body === breed ? finale : undefined
    this.compose(m, rig, {
      x: m.x,
      y: m.y,
      // A body shot out of the air falls from where it was.
      z: rig.species.kind === 'wing' ? Math.max(0, event.z - rig.species.height * 0.5 - 0.3) : m.height,
    } as Enemy, keeper)
    // The impact pose was just solved. Refresh those joint transforms
    // even if the previous visible frame belonged to a different guard.
    if (strike) {
      joints(rig, worldTurns, worldPoints, m.size, m.palette)
      m.posed = true
    }
    const seed = Math.floor(m.seed * 1e5) + event.targetGeneration! * 31
    const plan = planDemise(event, rig.species, seed, distance)
    releaseAccent(plan,rig.breed)
    if (this.gore <= 0) {
      plan.cuts = []
      plan.slice = undefined
      plan.burst = 0
      plan.brittle = false
    }
    // Limbs that are already gone cannot come off twice.
    plan.cuts = plan.cuts.filter((c) => m.to[c.limb] > c.at + 0.02).sort((a, b) => a.delay - b.delay)
    const part = this.claimPart(rig, event.targetId, event.targetGeneration)
    this.dress(part, m)
    part.plan = plan
    // A solid freeze, disintegration or crushing impact goes directly to
    // physics. A limb detached later must never inherit the body's take.
    if (plan.frost < .5 && !plan.implode && !plan.crush && !plan.burst)
      part.deathTake = selectMeshyAction(rig.motion.takes, {
        body: rig.breed, action: 'death', event, move: plan.clip, seed, recent: this.recentFalls,
      })
    part.pose.copy(poseA)
    part.x = m.x
    part.z = m.y
    part.y = 0
    part.yaw = m.yaw
    const l = Math.hypot(event.dx, event.dy) || 1
    part.dx = event.dx / l
    part.dz = event.dy / l
    const c = Math.cos(part.yaw), s = Math.sin(part.yaw)
    const contact = part.contactMotion
    contact.read(event, part.dx * c - part.dz * s, part.dx * s + part.dz * c, m.seed, event.pelletTravel ?? distance)
    part.hitX = rig.skin[at]
    part.hitY = rig.skin[at + 1]
    part.hitZ = rig.skin[at + 2]
    part.finish = FINISH[plan.finish]
    part.grit =
      plan.finish === 'clean' ? 0.004 : plan.finish === 'ice' ? 0.022 : plan.finish === 'seared' ? 0.014 : 0.04
    part.charTo = Math.max(part.charTo, plan.char, contact.reflex === 'heat' ? .66 : 0)
    part.frostTo = Math.max(part.frostTo, plan.frost)
    part.venomTo = Math.max(part.venomTo, plan.venom)
    part.shock = contact.reflex === 'current' ? 0 : plan.shock
    part.ragdoll.start(rig.skeleton, worldTurns, worldPoints, m.size, WHOLE, 0, 0, 0, rig.species.bulk)
    part.ragdoll.friction = plan.slide
    // Match partial amputations to the same quarter-link masks used when
    // cutting a living body. A missing hand still leaves a moving elbow.
    let attached = WHOLE
    for (let limb = 1; limb < part.to.length; limb++) {
      if (part.to[limb] < 1) attached &= ~AWAY[limb][Math.floor(part.to[limb] * 4)][1]
    }
    if (attached !== WHOLE) part.ragdoll.keep(attached)
    // The first jolt always follows the shot. Use the closest surviving link.
    const impulse = reaction(event)
    const jolt = intensity(event) * (0.6 + this.force(event)) * (0.8 + 0.05 * Math.abs(impulse.velocity)) * contact.transfer
    const node = contact.attachedNode(part.ragdoll.mask)
    const spread = contact.load === 'scatter' ? .16 + .31 * contact.transfer
      : contact.load === 'bullet' ? (contact.through ? .1 : .18) : .3
    const trace = contact.trace
    // Carry the local direction into the first physics tick too. Immediate
    // shatters and compacted bodies can skip the performed fall entirely.
    // The later whole-body throw still belongs to the authored death plan.
    const overhead = !strike && contact.path === 'overhead'
    const pull = !strike && contact.path === 'draw'
    const forward = jolt * (1.45 + 1.15 * trace.drive) * (strike?.drive ?? (overhead ? .34 : pull ? -.67 : 1))
    const lateral = jolt * (strike ? -strike.turn : .37 * trace.turn * contact.side)
    const lift = strike ? jolt * strike.lift : overhead ? -jolt * (.58 + .84 * trace.drive)
      : (.14 + .36 * impulse.lift) * contact.transfer * trace.lift
    part.ragdoll.push(node, part.dx * forward + part.dz * lateral, lift, part.dz * forward - part.dx * lateral, spread)
    m.generation = -1
    if (impact && strike && at >= 0 && this.effects && this.gore > 0) {
      const {x,y,z} = this.skinAnchor(rig,at,m)
      const outlet = exit >= 0 ? this.skinAnchor(rig,exit,m) : undefined
      throwRite(this.effects, strike, {x,y,z}, outlet, this.gore, rig.species.inside)
    } else if (impact) this.splash(rig, at, m, event, 1.1 * contact.transfer, exit)
    if (plan.char > 0.4) for (let i = 0; i < 3; i++) this.effects?.smoke(m.x, m.size * (0.3 + 0.25 * i), m.y, 0.5)
    return true
  }

  /** A blast throws what is already lying there. */
  blast(x: number, z: number, radius: number, power: number) {
    const reach = radius * 1.25
    for (const part of this.parts) {
      if (!part.active || part.age < 0.12 || part.dissolve > 0.4) continue
      const { ragdoll } = part
      const node = ragdoll.has(0) ? 0 : ragdoll.has(1) ? 1 : -1
      const at = node < 0 ? this.anyNode(ragdoll) : node
      const dx = ragdoll.p[at * 3] - x,
        dz = ragdoll.p[at * 3 + 2] - z
      const d = Math.hypot(dx, dz)
      if (d > reach) continue
      const push = (power * (1 - (d / reach) * 0.7)) / Math.max(0.7, part.rig.species.bulk * (part.size / 1.9))
      const l = Math.max(0.2, d)
      ragdoll.pushAll((dx / l) * push * 0.75, push * 0.8, (dz / l) * push * 0.75)
      this.twirl(part, push * 0.7)
      part.dirty = true
    }
  }
  /** Boots move what they walk into: light things roll away, a troll barely stirs. */
  private wade(dt: number) {
    const vx = (this.heroX - this.wadeX) / dt,
      vz = (this.heroZ - this.wadeZ) / dt
    this.wadeX = this.heroX
    this.wadeZ = this.heroZ
    const speed = Math.hypot(vx, vz)
    if (speed < 1.2 || speed > 30) return
    for (const part of this.parts) {
      if (!part.active || !part.landed || part.age < part.waded) continue
      const { p } = part.ragdoll
      for (let n = 0; n < 18; n += 2) {
        if (!part.ragdoll.has(n)) continue
        const dx = p[n * 3] - this.heroX,
          dz = p[n * 3 + 2] - this.heroZ
        if (dx * dx + dz * dz > 0.16 || dx * vx + dz * vz < 0) continue
        const give = Math.min(1, 1.4 / (part.size * part.rig.species.bulk)) * (part.plan ? 0.4 : 0.75)
        part.ragdoll.push(n, vx * give, 0.7 * give, vz * give, 0.4)
        part.waded = part.age + 0.16
        part.dirty = true
        break
      }
    }
  }
  private wadeX = 0
  private wadeZ = 0
  private anyNode(ragdoll: Ragdoll) {
    for (let n = 0; n < 18; n++) if (ragdoll.has(n)) return n
    return 0
  }

  private readonly groundBounds = new THREE.Sphere()

  /** Always advance the simulation, including bodies outside the camera. */
  finish(dt: number, view?: THREE.Frustum) {
    const step = Math.min(dt, 0.05)
    if (step > 0) this.wade(step)
    for (let i = 0; i < this.parts.length; i++) {
      const part = this.parts[i]
      if (!part.active) continue
      if (step > 0) this.decay(part, step)
      if (part.active) this.draw(part, view)
    }
    for (const rig of this.rigs.values()) for (const batch of rig.batches) batch.flush()
    this.bats.finish(step, this.effects, this.gore)
    if (this.used) {
      this.texture.clearUpdateRanges()
      for (const [start, count] of uploadRows(this.used)) this.texture.addUpdateRange(start, count)
      this.texture.needsUpdate = true
    }
  }

  private decay(part: Part, dt: number) {
    const { ragdoll, plan, rig } = part
    part.age += dt
    const t = part.age
    part.charge.step(dt)
    part.char = damp(part.char, part.charTo, 5, dt)
    part.frost = damp(part.frost, part.frostTo, 14, dt)
    part.venom = damp(part.venom, part.venomTo, 4, dt)
    part.heat = Math.max(0.04, part.heat - dt * 0.55)
    if (part.shock > 0) {
      part.shock = Math.max(0, part.shock - dt)
      if (Math.random() < dt * 22) {
        const n = Math.floor(Math.random() * 18) * 3
        this.effects?.spark(
          ragdoll.p[n],
          ragdoll.p[n + 1],
          ragdoll.p[n + 2],
          (Math.random() - 0.5) * 4,
          Math.random() * 3,
          (Math.random() - 0.5) * 4,
          'arc',
        )
      }
    }
    if (part.char > 0.3 && t < 3.4 && Math.random() < dt * 9 * part.char) {
      const n = Math.floor(Math.random() * 3) * 3
      this.effects?.smoke(ragdoll.p[n], ragdoll.p[n + 1] + 0.1, ragdoll.p[n + 2], 0.34)
      this.effects?.spark(
        ragdoll.p[n],
        ragdoll.p[n + 1],
        ragdoll.p[n + 2],
        (Math.random() - 0.5) * 0.8,
        1.4 + Math.random(),
        (Math.random() - 0.5) * 0.8,
        'ember',
      )
    }
    if (plan) {
      while (part.next < plan.cuts.length && plan.cuts[part.next].delay <= t) {
        const c = plan.cuts[part.next++]
        this.sever(part, c.limb, c.at, plan)
      }
      if (plan.slice && !part.sliced && t >= plan.slice.delay) {
        part.sliced = true
        this.halve(part, plan)
      }
      const scripted = plan.stand + plan.hold
      if (!part.released && t >= plan.stand + plan.hold * 0.5) this.release(part, plan)
      if (plan.burst && !part.burst && t >= plan.burstDelay) this.crack(part, plan.burst, plan)
      if (plan.implode && t < 0.5) this.gather(part, plan.implode * 0.13)
      if (plan.crush) part.squash = 1 - 0.72 * plan.crush * smoothstep(t, 0.02, 0.13)
      if (t < scripted + 0.26 && !plan.crush) {
        this.act(part, plan, t)
        const grip =
          t < plan.stand
            ? 0.62
            : t < scripted
              ? lerp(0.5, 0.16, (t - plan.stand) / Math.max(0.01, plan.hold))
              : 0.16 * (1 - (t - scripted) / 0.26)
        ragdoll.asleep = false
        part.followWeight = plan.frost > .7 ? .96 : grip
        ragdoll.step(dt, grip > .004 ? part.follow : undefined)
        part.dirty = true
      } else if (ragdoll.step(dt)) part.dirty = true
      if (plan.brittle && !part.burst && ragdoll.landed)
        this.crack(part, plan.frost ? 1 : 0.45 + 0.5 * fract(part.seed * 5), plan)
    } else if (ragdoll.step(dt)) part.dirty = true

    if (
      (rig.armed || (rig.tail > 0 && !rig.cloth)) &&
      part.limp < 1 &&
      part.frostTo < 0.5 &&
      (part.released || !plan)
    ) {
      part.limp = Math.min(1, part.limp + dt * 2.6)
      part.dirty = true
    }

    if (ragdoll.landed && !part.landed) {
      part.landed = true
      const o = 3 * firstNode(ragdoll.mask)
      const force = clamp(ragdoll.speed / 5, 0.2, 1.4) * rig.species.bulk
      if (ragdoll.has(0) || ragdoll.has(1)) this.effects?.thud(ragdoll.p[o], ragdoll.p[o + 2], force)
      if (this.gore > 0 && !part.frostTo)
        this.effects?.stain(
          ragdoll.p[o],
          ragdoll.p[o + 2],
          (ragdoll.has(0) ? 0.7 : 0.34) * part.size * 0.5,
          rig.species.inside,
        )
    }
    if (part.landed && part.squash > part.compactTo) {
      // Hold volume through flight. Compression starts on floor contact
      // and finishes in about five frames, even if the body is asleep.
      part.squash = Math.max(part.compactTo, part.squash - 10*dt)
      part.dirty = true
    }
    if (part.landed && part.streaks < 7 && this.gore > 0 && part.frostTo < 0.5 && !ragdoll.asleep) {
      // A detached shin leaves a track at the shin, never at the old hip.
      const o = 3 * firstNode(ragdoll.mask)
      const x = ragdoll.p[o],
        z = ragdoll.p[o + 2]
      if (Number.isNaN(part.dragX)) {
        part.dragX = x
        part.dragZ = z
      }
      const dx = x - part.dragX,
        dz = z - part.dragZ
      const span = Math.hypot(dx, dz)
      if (span > 0.5 && ragdoll.p[o + 1] < part.size * 0.36) {
        this.effects?.drag(
          part.dragX + dx / 2,
          part.dragZ + dz / 2,
          dx,
          dz,
          (0.34 - part.streaks * 0.026) * part.size,
          span * 1.3,
          rig.species.inside,
        )
        part.dragX = x
        part.dragZ = z
        part.streaks++
      }
    }
    if (part.bleeding > 0) {
      part.bleeding -= dt
      // Count pressure peaks crossed, not frames. The source follows the cut joint
      // during flight. Pressure drops off into single drips as the body settles.
      const remain = Math.max(0, part.bleeding)
      const pressure = pressureAt(remain / 1.5)
      if (Math.floor((remain + dt) / .265) !== Math.floor(remain / .265))
        this.gush(part, part.bleedLimb, 1 + Math.round(6 * pressure), pressure)
      else if (Math.random() < dt * 8 * this.gore) this.gush(part, part.bleedLimb, 1, .12 * pressure)
    }
    if (part.shatter) this.tumble(part, part.shatter, dt)
    const fade = part.frostTo > 0.5 ? 2.2 : 1.7
    if (t > part.life - fade) part.dissolve = (t - part.life + fade) / fade
    if (t >= part.life) {
      part.active = false
      if (part.shatter) part.shatter.active = false
      part.shatter = undefined
    }
  }

  /** The performed part of a death: a clip, tremors or a rigid topple. */
  private act(part: Part, plan: Demise, t: number) {
    const pose = poseA.copy(part.pose)
    const { skeleton, motion: bank } = part.rig
    const played = t - plan.stand
    const contact = part.contactMotion
    if (part.deathTake && played > 0) {
      // Capture the first loss of balance, then let the existing release,
      // cuts and impulse drive the fall. Never rush a long take into a blast.
      const take = part.deathTake
      const at = Math.min(take.seconds, played * contact.pace / contact.trace.duration)
      blend(pose, bank.sample(take, at, poseB, plan.mirror),
        smoothstep(played, 0, .13), 0, CORE_JOINTS, part.deathHistory)
    }
    if (plan.rattle && !part.shock && plan.frost < .5) {
      // A mechanical rebound runs from the chest into the neck. Use
      // damped beats, reserving sustained contractions for electricity.
      const w = plan.rattle * Math.exp(-5.4 * t)
      swing(pose, 2, 15, 0, 1, 0, contact.side * Math.sin(t * 34) * .32 * w)
      swing(pose, 4, 5, 0, 0, 1, Math.sin(Math.max(0, t - .035) * 34) * .37 * w)
    }
    if (plan.frost < .5 && !plan.implode && !plan.crush && !plan.burst) {
      const phase = smoothstep(t, 0, Math.max(.15, plan.stand + plan.hold))
      bodyReaction(pose, part.rig.breed, true, phase, plan.mirror ? -1 : 1, .8, contact, skeleton, part.to)
      const span = clamp(plan.stand + plan.hold + .08, .24, .81)
      contact.pose(pose, t / span, Math.min(1, 1.1 / part.rig.species.bulk), part.to, true, skeleton)
    }
    if (part.shock > 0 && plan.frost < .5) contract(pose, t, Math.min(1, part.shock * 2.4), part.to)
    skeleton.solve(pose, localTurns, localPoints)
    const slide = plan.frost > 0.5 ? 0 : plan.forward * 0.16 * smoothstep(t, 0, 0.5 / contact.pace)
    qr.setFromAxisAngle(up, part.yaw)
    if (plan.frost > 0.7 && !plan.burst && t > plan.stand * 0.5) {
      // A statue tips over its feet as one piece.
      const angle = frozenTilt((t - plan.stand * .5) / contact.trace.duration)
      qr.premultiply(qb.setFromAxisAngle(va.set(part.dz, 0, -part.dx), angle))
      if (angle > 1.36) part.ragdoll.landed = true
    }
    place(part.rig.count, part.x + part.dx * slide, part.y, part.z + part.dz * slide, qr, part.size)
  }

  private release(part: Part, plan: Demise) {
    part.released = true
    const { ragdoll } = part
    const back = ragdoll.p
    const { trace, side } = part.contactMotion
    const travel = plan.forward * (.58 + .42 * trace.drive)
    ragdoll.pushAll(part.dx * travel, plan.up * (.64 + .36 * trace.lift), part.dz * travel)
    // Tumble rolls over the line of the shot; spin turns about the vertical.
    if (plan.spin || plan.tumble) {
      const tumble = plan.tumble * (.78 + .22 * trace.pitch)
      ragdoll.twist(back[0], back[1] + 0.1, back[2], part.dz * tumble, plan.spin + .54 * trace.turn * side, -part.dx * tumble)
    }
  }

  /** Let go of a weapon's weight: it sinks until its far end rests on the ground. */
  private lower(part: Part, side: number, weight: number) {
    const { rig, ragdoll } = part
    const { turns, points } = ragdoll
    const { rest } = rig.skeleton
    const tip = rig.tips[side],
      hand = side ? 14 : 9
    const length = tip.length() * part.size
    if (length < 0.01) return
    const c = hand * 3
    qa.fromArray(turns, hand * 4)
    va.copy(tip).normalize().applyQuaternion(qa)
    const dy = clamp((0.03 * part.size - points[c + 1]) / length, -0.95, 0.5)
    const flat = Math.hypot(va.x, va.z)
    if (flat < 0.12) va.set(va.x + part.dz * 0.3 + 0.05, va.y, va.z - part.dx * 0.3)
    const level = Math.sqrt(1 - dy * dy) / Math.max(0.05, Math.hypot(va.x, va.z))
    vb.set(va.x * level, dy, va.z * level)
    qb.setFromUnitVectors(va.normalize(), vb.normalize())
    ql.identity().slerp(qb, weight)
    for (let j = hand; j <= hand + 1; j++) {
      qb.fromArray(turns, j * 4)
      qb.premultiply(ql)
        .normalize()
        .toArray(turns, j * 4)
    }
    va.set(rest[c + 3] - rest[c], rest[c + 4] - rest[c + 1], rest[c + 5] - rest[c + 2])
      .multiplyScalar(part.size)
      .applyQuaternion(qb.fromArray(turns, hand * 4))
    points[c + 3] = points[c] + va.x
    points[c + 4] = points[c + 1] + va.y
    points[c + 5] = points[c + 2] + va.z
  }

  /** A tail has no particles of its own: lay each length of it down on the ground, from the root outwards. */
  private droop(part: Part) {
    const { rig, ragdoll } = part
    const { turns, points } = ragdoll
    const { rest, parent } = rig.skeleton
    const weight = part.limp * part.limp * (3 - 2 * part.limp)
    if (rig.armed) {
      this.lower(part, 0, weight)
      this.lower(part, 1, weight)
    }
    if (rig.tail <= 0 || rig.cloth) return
    for (let j = rig.tail; j < rig.count; j++) {
      const c = j * 3,
        h = parent[j]
      const last = j + 1 >= rig.count
      const a = last ? j - 1 : j
      va.set(
        rest[(a + 1) * 3] - rest[a * 3],
        rest[(a + 1) * 3 + 1] - rest[a * 3 + 1],
        rest[(a + 1) * 3 + 2] - rest[a * 3 + 2],
      )
      const length = va.length() * part.size
      if (length < 1e-4) continue
      if (j > rig.tail) {
        // Hang on to the end of the length before it, which has just been moved.
        vb.set(rest[c] - rest[h * 3], rest[c + 1] - rest[h * 3 + 1], rest[c + 2] - rest[h * 3 + 2])
          .multiplyScalar(part.size)
          .applyQuaternion(qa.fromArray(turns, h * 4))
        for (let n = 0; n < 4; n++) turns[j * 4 + n] = turns[h * 4 + n]
        points[c] = points[h * 3] + vb.x
        points[c + 1] = points[h * 3 + 1] + vb.y
        points[c + 2] = points[h * 3 + 2] + vb.z
      }
      qa.fromArray(turns, j * 4)
      va.normalize().applyQuaternion(qa)
      const dy = clamp((0.035 * part.size - points[c + 1]) / length, -0.92, 0.4)
      let flat = Math.hypot(va.x, va.z)
      if (flat < 0.12) {
        // Straight up or down gives no way to fall: take the way the body went.
        va.x += part.dx * 0.3 + 0.05
        va.z += part.dz * 0.3
        flat = Math.hypot(va.x, va.z)
      }
      const level = Math.sqrt(1 - dy * dy) / Math.max(0.05, flat)
      vb.set(va.x * level, dy, va.z * level)
      qb.setFromUnitVectors(va.normalize(), vb.normalize())
      ql.identity()
        .slerp(qb, weight)
        .multiply(qa)
        .normalize()
        .toArray(turns, j * 4)
    }
  }

  /** Pull every particle towards the middle, for a collapsing rift. */
  private gather(part: Part, strength: number) {
    const { ragdoll } = part,
      { p } = ragdoll
    const x = part.x,
      y = part.size * 0.55,
      z = part.z
    for (let n = 0; n < 18; n++) {
      p[n * 3] += (x - p[n * 3]) * strength
      p[n * 3 + 1] += (y - p[n * 3 + 1]) * strength
      p[n * 3 + 2] += (z - p[n * 3 + 2]) * strength
    }
    ragdoll.asleep = false
  }

  private twirl(part: Part, rate: number) {
    const { ragdoll } = part
    let x = 0,
      y = 0,
      z = 0,
      n = 0
    for (let i = 0; i < 18; i++)
      if (ragdoll.has(i)) {
        x += ragdoll.p[i * 3]
        y += ragdoll.p[i * 3 + 1]
        z += ragdoll.p[i * 3 + 2]
        n++
      }
    ragdoll.twist(
      x / n,
      y / n,
      z / n,
      (Math.random() - 0.5) * 2 * rate,
      (Math.random() - 0.5) * 2 * rate,
      (Math.random() - 0.5) * 2 * rate,
    )
  }

  /** Split one limb, or everything above a waist, from a body. */
  private sever(part: Part, limb: number, at: number, plan: Demise) {
    if (part.to[limb] <= at || part.from[limb] >= at) return
    const piece = this.claimPart(part.rig)
    if (piece === part) return
    this.inherit(piece, part)
    if (plan.compact?.limb === limb) piece.compactTo = clamp(plan.compact.ratio,.13,.92)
    const { ragdoll } = part
    if (limb === LIMB.torso) {
      piece.ragdoll.split(ragdoll, ragdoll.mask & UPPER)
      ragdoll.keep((ragdoll.mask & LOWER) | bit(1))
      piece.from.set(part.from)
      piece.to.set(part.to)
      piece.from[0] = at
      for (const l of [1, 2, 3]) this.hide(part, l)
      for (const l of [4, 5]) this.hide(piece, l)
      for (let i = 8; i < 32; i++) piece.caps[i] = part.caps[i]
    } else {
      const [away, lost] = AWAY[limb][Math.min(3, Math.floor(at * 4))]
      piece.ragdoll.split(ragdoll, away)
      ragdoll.keep(ragdoll.mask & ~lost)
      piece.from.fill(2)
      piece.to.fill(-1)
      piece.from[limb] = at
      piece.to[limb] = part.to[limb]
    }
    part.to[limb] = at
    this.capOff(part, limb, at, 1)
    this.capOff(piece, limb, at, -1)
    piece.bleedLimb = part.bleedLimb = limb
    const dry = plan.finish === 'seared' || plan.finish === 'ice' || part.rig.species.inside === 'bone'
    part.bleeding = dry ? 0 : 1.5
    piece.bleeding = dry ? 0 : 0.8
    piece.life = part.life + Math.random()
    // Loose parts fly with the blow, scaled by how violent this death is.
    const wild = clamp(0.5 + (plan.forward + plan.up) * 0.16, 0.5, 2.2)
    const a = Math.random() * Math.PI * 2
    const quiet = plan.finish === 'clean' ? 0.42 : 1
    piece.ragdoll.pushAll(
      part.dx * (1.2 + plan.forward * 0.45) * quiet + Math.cos(a) * wild * quiet,
      (limb === LIMB.head ? 2.7 : 1.7) * wild * (limb === LIMB.torso ? 0.35 : 1) * (0.6 + quiet * 0.4) +
        Math.random() * 0.8,
      part.dz * (1.2 + plan.forward * 0.45) * quiet + Math.sin(a) * wild * quiet,
    )
    this.twirl(piece, (limb === LIMB.torso ? 2 : limb === LIMB.head ? 9 : 7) * wild * (0.4 + 0.6 * quiet))
    part.dirty = piece.dirty = true
    if (dry) this.chips(part, limb, plan.finish === 'ice' ? 'ice' : plan.finish === 'seared' ? 'ember' : undefined)
    else this.gush(part, limb, plan.finish === 'clean' ? 16 : 22)
  }

  private inherit(piece: Part, part: Part) {
    piece.owner = part.owner
    piece.generation = part.generation
    piece.size = part.size
    piece.seed = part.seed
    piece.tint.set(part.tint)
    piece.wounds.set(part.wounds)
    Object.assign(piece.charge, part.charge)
    piece.finish = part.finish
    piece.grit = part.grit
    piece.char = part.char
    piece.charTo = part.charTo
    piece.frost = part.frost
    piece.frostTo = part.frostTo
    piece.venom = part.venom
    piece.venomTo = part.venomTo
    piece.plane.set(part.plane)
    piece.side = part.side
    piece.life = part.life
    piece.heat = 1
    piece.dx = part.dx
    piece.dz = part.dz
    piece.hitX = part.hitX
    piece.hitY = part.hitY
    piece.hitZ = part.hitZ
  }
  private hide(part: Part, limb: number) {
    part.from[limb] = 2
    part.to[limb] = -1
    part.caps[limb * 8 + 7] = 0
  }

  /** Cut the whole body along a plane given in its standing pose. */
  private halve(part: Part, plan: Demise) {
    const slice = plan.slice!
    const piece = this.claimPart(part.rig)
    if (piece === part) return
    const { rest } = part.rig.skeleton
    const l = Math.hypot(slice.x, slice.y, slice.z)
    const nx = slice.x / l,
      ny = slice.y / l,
      nz = slice.z / l
    const d = nx * rest[9] + ny * slice.height
    const reach = (j: number) => nx * rest[j * 3] + ny * rest[j * 3 + 1] + nz * rest[j * 3 + 2] - d
    part.plane[0] = nx
    part.plane[1] = ny
    part.plane[2] = nz
    part.plane[3] = d
    this.inherit(piece, part)
    piece.from.set(part.from)
    piece.to.set(part.to)
    piece.side = -1
    piece.caps.set(part.caps)
    // Limbs stay whole and go with the shoulder or hip they hang from.
    let mine = 0,
      other = 0
    const nodes = [
      [LIMB.armL, 7, bit(4, 5, 6)],
      [LIMB.armR, 12, bit(7, 8, 9)],
      [LIMB.legL, 16, bit(10, 11, 12, 16)],
      [LIMB.legR, 20, bit(13, 14, 15, 17)],
    ]
    for (const [limb, joint, mask] of nodes) {
      if (reach(joint) > 0) {
        mine |= mask
        this.hide(piece, limb)
      } else {
        other |= mask
        this.hide(part, limb)
      }
    }
    for (const [node, joint] of [
      [0, 0],
      [1, 3],
      [2, 4],
      [3, 5],
    ]) {
      const v = reach(joint)
      if (v > -0.03) mine |= 1 << node
      if (v < 0.03) other |= 1 << node
    }
    const complete = (mask: number) =>
      (mask & 1 ? mask | bit(1, 10, 13) : mask) | (mask & bit(1, 2) ? bit(1, 2, 4, 7) : 0)
    const { ragdoll } = part
    const whole = ragdoll.mask
    piece.ragdoll.split(ragdoll, complete(other))
    ragdoll.keep(complete(mine) & (whole | bit(0, 1, 2, 4, 7, 10, 13)))
    // Both faces of the cut, on the ribcage and on the skull.
    for (const [target, sign] of [
      [part, -1],
      [piece, 1],
    ] as const)
      for (const limb of [0, 1]) {
        const o = limb * 8,
          c = target.caps
        const j = limb ? 5 : 3
        const off = reach(j)
        c[o] = j
        c[o + 1] = rest[j * 3] - nx * off
        c[o + 2] = rest[j * 3 + 1] - ny * off
        c[o + 3] = rest[j * 3 + 2] - nz * off
        c[o + 4] = nx * sign
        c[o + 5] = ny * sign
        c[o + 6] = nz * sign
        c[o + 7] = limb ? 0.07 : 0.15
      }
    // Part along the cut, in the direction it faces now.
    const q = ragdoll.turns
    spin(q, 12, nx, ny, nz, f3, 0)
    const push = slice.part * 0.5
    const lift = Math.max(0, f3[1]) * 0.3
    ragdoll.pushAll(f3[0] * push, f3[1] * push * 0.4 + lift, f3[2] * push)
    piece.ragdoll.pushAll(-f3[0] * push, -Math.abs(f3[1]) * push * 0.2, -f3[2] * push)
    // The upper half slides down the face of the cut.
    const tip = 1.3
    ragdoll.twist(ragdoll.p[3], ragdoll.p[4] - 0.4, ragdoll.p[5], f3[2] * tip, 0, -f3[0] * tip)
    piece.ragdoll.twist(ragdoll.p[3], ragdoll.p[4] - 0.4, ragdoll.p[5], -f3[2] * tip, 0, f3[0] * tip)
    const dry = plan.finish === 'seared' || plan.finish === 'ice' || part.rig.species.inside === 'bone'
    part.bleedLimb = piece.bleedLimb = 0
    part.bleeding = piece.bleeding = dry ? 0 : 1.5
    part.dirty = piece.dirty = true
    if (dry) this.chips(part, 0, plan.finish === 'ice' ? 'ice' : plan.finish === 'seared' ? 'ember' : undefined)
    else this.gush(part, 0, 34)
  }

  /** World position and direction of an open end, in `va` and `vb`. */
  private opening(part: Part, limb: number) {
    const o = limb * 8,
      c = part.caps
    if (!c[o + 7]) return false
    const j = c[o],
      { rest } = part.rig.skeleton,
      { turns, points } = part.ragdoll
    spin(turns, j * 4, c[o + 1] - rest[j * 3], c[o + 2] - rest[j * 3 + 1], c[o + 3] - rest[j * 3 + 2], f3, 0)
    va.set(
      points[j * 3] + f3[0] * part.size,
      points[j * 3 + 1] + f3[1] * part.size,
      points[j * 3 + 2] + f3[2] * part.size,
    )
    spin(turns, j * 4, c[o + 4], c[o + 5], c[o + 6], f3, 0)
    vb.set(f3[0], f3[1], f3[2])
    return true
  }

  private gush(part: Part, limb: number, amount: number, pressure = 1) {
    if (!this.effects || this.gore <= 0 || !this.opening(part, limb)) return
    const { inside } = part.rig.species
    if (inside === 'bone') return
    const spread = GIRTH[limb] * part.size
    if (pressure > .18 && amount >= 3)
      this.effects.jet?.(va.x, va.y, va.z, vb.x, vb.z, vb.y, pressure, inside)
    const scatter = Math.min(1, pressure)

    for (let i = 0; i < amount * this.gore; i++) {
      const speed = (1.4 + Math.random() * 3.6) * pressure
      this.effects.spray(
        va.x + (Math.random() - 0.5) * spread,
        va.y + (Math.random() - 0.5) * spread,
        va.z + (Math.random() - 0.5) * spread,
        vb.x * speed + (Math.random() - 0.5) * 1.8 * scatter,
        vb.y * speed + pressure * (0.5 + Math.random() * 1.7),
        vb.z * speed + (Math.random() - 0.5) * 1.8 * scatter,
        .027 + scatter * (.023 + Math.random() * .075),
        inside,
      )
    }
    if (amount > 6) this.effects.stain(va.x, va.z, 0.5, inside)
  }

  private chips(part: Part, limb: number, kind?: 'ice' | 'ember') {
    if (!this.effects || !this.opening(part, limb)) return
    for (let i = 0; i < 12; i++) {
      const x = (Math.random() - 0.5) * 5,
        y = 1 + Math.random() * 3.4,
        z = (Math.random() - 0.5) * 5
      if (kind) this.effects.spark(va.x, va.y, va.z, x, y, z, kind)
      else this.effects.spray(va.x, va.y, va.z, x, y, z, 0.04 + Math.random() * 0.05, 'bone')
    }
  }

  /** Let segments go, starting where the blow landed. */
  private crack(part: Part, share: number, plan: Demise) {
    part.burst = true
    if (this.gore <= 0) return
    let set = this.shatters.find((s) => !s.active)
    if (!set) {
      // Reuse the oldest pile; its body fades out at once.
      let oldest: Part | undefined
      for (const p of this.parts) if (p.active && p.shatter && (!oldest || p.age > oldest.age)) oldest = p
      if (!oldest?.shatter) return
      set = oldest.shatter
      oldest.shatter = undefined
      oldest.active = false
    }
    const { segments } = part.rig
    set.active = true
    set.count = set.left = segments.length
    set.clock = 0
    set.cells.fill(0)
    set.calm.fill(0)
    const violence = plan.brittle && !plan.frost ? 0.5 : 1
    set.force = clamp(0.5 + plan.forward * 0.16, 0.5, 1.6) * violence
    set.lift = clamp(0.6 + plan.up * 0.35, 0.6, 2.4) * violence
    // Order by distance from the wound with some disorder, then keep the nearest share.
    const reach: number[] = []
    for (let i = 0; i < segments.length; i++) {
      const { c } = segments[i]
      reach.push(
        Math.hypot(c[0] - part.hitX, c[1] - part.hitY, c[2] - part.hitZ) + 0.16 * fract(part.seed * 13 + i * 0.618),
      )
    }
    const limit =
      share >= 1 ? Infinity : [...reach].sort((a, b) => a - b)[Math.max(0, Math.ceil(segments.length * share) - 1)]
    for (let i = 0; i < segments.length; i++) {
      const s = segments[i]
      const gone = part.to[s.l] < part.from[s.l]
      set.state[i] = gone || reach[i] > limit ? 0 : 1
      set.delay[i] = reach[i] * (plan.brittle ? 0.1 : 0.16)
    }
    part.shatter = set
    part.dirty = true
    const { ragdoll } = part
    const { effects } = this
    if (effects) {
      const { inside } = part.rig.species
      const x = ragdoll.p[3],
        y = ragdoll.p[4],
        z = ragdoll.p[5]
      for (let i = 0; i < 26 * share; i++) {
        const a = Math.random() * Math.PI * 2,
          v = 1 + Math.random() * 4.4 * set.force
        if (plan.frost > 0.5)
          effects.spark(x, y * Math.random() * 1.6, z, Math.cos(a) * v, 1 + Math.random() * 3, Math.sin(a) * v, 'ice')
        else
          effects.spray(
            x,
            y,
            z,
            Math.cos(a) * v + part.dx * 2,
            1 + Math.random() * 3.6 * set.lift,
            Math.sin(a) * v + part.dz * 2,
            0.05 + Math.random() * 0.09,
            inside,
          )
      }
      if (plan.frost < 0.5 && share > 0.5) effects.stain(x, z, 1.2, inside)
    }
  }

  /** Rigid segments with two ground contacts each, so bones roll and lie flat. */
  private tumble(part: Part, set: Shatter, dt: number) {
    const { segments, skeleton, count } = part.rig
    const { rest } = skeleton
    const { turns, points } = part.ragdoll
    const { p, v, q, w, state } = set
    const size = part.size
    set.clock += dt
    let live = false
    for (let i = 0; i < set.count; i++) {
      if (!state[i]) continue
      const s = segments[i],
        o = i * 3,
        r = i * 4
      if (state[i] === 1) {
        if (set.clock < set.delay[i]) continue
        // Leave the body exactly where the skeleton had it.
        const j = s.b < count ? s.b : 0
        spin(turns, j * 4, s.c[0] - rest[j * 3], s.c[1] - rest[j * 3 + 1], s.c[2] - rest[j * 3 + 2], f3, 0)
        for (let k = 0; k < 3; k++) p[o + k] = points[j * 3 + k] + f3[k] * size
        for (let k = 0; k < 4; k++) q[r + k] = turns[j * 4 + k]
        const a = Math.random() * Math.PI * 2,
          out = (0.7 + Math.random() * 2.7) * set.force
        const cx = p[o] - part.ragdoll.p[3],
          cz = p[o + 2] - part.ragdoll.p[5]
        const cl = Math.hypot(cx, cz) || 1
        v[o] = (cx / cl) * out + Math.cos(a) * 0.6 + part.dx * (1.6 + Math.random() * 2.4) * set.force
        v[o + 1] = (0.8 + Math.random() * 3) * set.lift
        v[o + 2] = (cz / cl) * out + Math.sin(a) * 0.6 + part.dz * (1.6 + Math.random() * 2.4) * set.force
        for (let k = 0; k < 3; k++) w[o + k] = (Math.random() - 0.5) * 17
        state[i] = 2
      }
      if (state[i] === 3) continue
      live = true
      v[o + 1] -= 14 * dt
      const drag = Math.exp(-0.35 * dt)
      v[o] *= drag
      v[o + 2] *= drag
      for (let k = 0; k < 3; k++) p[o + k] += v[o + k] * dt
      // Integrate the turn.
      const wx = w[o] * dt * 0.5,
        wy = w[o + 1] * dt * 0.5,
        wz = w[o + 2] * dt * 0.5
      const x = q[r],
        y = q[r + 1],
        z = q[r + 2],
        u = q[r + 3]
      q[r] = x + wx * u + wy * z - wz * y
      q[r + 1] = y + wy * u + wz * x - wx * z
      q[r + 2] = z + wz * u + wx * y - wy * x
      q[r + 3] = u - wx * x - wy * y - wz * z
      const n = 1 / Math.hypot(q[r], q[r + 1], q[r + 2], q[r + 3])
      for (let k = 0; k < 4; k++) q[r + k] *= n
      const half = s.h * size,
        thick = Math.max(0.018, s.w * size * 0.8)
      spin(q, r, s.a[0], s.a[1], s.a[2], f3, 0)
      const inertia = Math.max(0.0016, (half * half) / 3)
      let touching = false
      for (let end = -1; end <= 1; end += 2) {
        const ax = f3[0] * half * end,
          ay = f3[1] * half * end,
          az = f3[2] * half * end
        const depth = thick - (p[o + 1] + ay)
        if (depth <= 0) continue
        touching = true
        p[o + 1] += depth * 0.55
        // Speed of the contact point, then an impulse against it.
        const px = v[o] + w[o + 1] * az - w[o + 2] * ay,
          py = v[o + 1] + w[o + 2] * ax - w[o] * az,
          pz = v[o + 2] + w[o] * ay - w[o + 1] * ax
        if (py < 0) {
          const j = (-(py < -0.7 ? 1.32 : 1) * py) / (1 + (ax * ax + az * az) / inertia)
          const grip = Math.min(1, (0.55 * j) / (Math.hypot(px, pz) + 1e-4))
          const jx = -px * grip * 0.6,
            jz = -pz * grip * 0.6
          v[o] += jx
          v[o + 1] += j
          v[o + 2] += jz
          w[o] += (ay * jz - az * j) / inertia
          w[o + 1] += (az * jx - ax * jz) / inertia
          w[o + 2] += (ax * j - ay * jx) / inertia
        }
      }
      const spinLimit = Math.hypot(w[o], w[o + 1], w[o + 2])
      if (spinLimit > 26) for (let k = 0; k < 3; k++) w[o + k] *= 26 / spinLimit
      if (touching) {
        const roll = Math.exp(-7 * dt)
        for (let k = 0; k < 3; k++) w[o + k] *= roll
        v[o] *= roll
        v[o + 2] *= roll
        if (Math.hypot(v[o], v[o + 1], v[o + 2]) < 0.34 && spinLimit < 1.4) set.calm[i] += dt
        else set.calm[i] = 0
        if (set.calm[i] > 0.2) state[i] = 3
      }
      matrix(set.cells, i * 12, q, r, p, o, s.c, 0, size)
    }
    if (live) part.dirty = true
  }

  private draw(part: Part, view?: THREE.Frustum) {
    const { rig, ragdoll, shatter, row } = part
    // A detached hand retains an unused copy of the torso coordinates.
    // Locate the actual fragment, even if it travelled across the room.
    const loose = !ragdoll.has(0) && !ragdoll.has(1)
    const at = ragdoll.has(1) ? 3 : loose ? 3 * this.anyNode(ragdoll) : 0
    const px = ragdoll.p[at], pz = ragdoll.p[at+2]
    if (view && part.landed && !shatter) {
      this.groundBounds.center.set(px, ragdoll.p[at+1], pz)
      this.groundBounds.radius = part.size * (loose ? 1 : 1.5) + .8
      if (!view.intersectsSphere(this.groundBounds)) return
    }
    const texels = HEADER + rig.count * 3 + (shatter ? rig.segments.length * 3 : 0)
    const base = this.claim(texels)
    if (base < 0) return
    if (part.dirty) {
      if (part.limp > 0) this.droop(part)
      joints(rig, ragdoll.turns, ragdoll.points, part.size, row, part.squash)
      part.dirty = false
    }
    const d = this.data,
      o = base * 4
    this.header(o, rig, part.from, part.to, part.wounds, part.tint, Math.max(0, 1 - part.age * 2.2))
    d.set(part.plane, o + FIELD.plane * 4)
    const e = o + FIELD.edge * 4
    d[e] = part.finish
    d[e + 1] = part.finish === 2 ? part.grit * (0.3 + part.heat * 1.7) : part.grit
    const soot = Math.max(part.char, 0.85 * part.charge.scar)
    d[e + 2] = part.charge.scar > 0 || part.plan?.lightning ? -soot : part.char
    d[e + 3] = part.seed
    const s = o + FIELD.state * 4
    d[s] = 0 // Dissolving pieces should never fire a second hit flash.
    d[s + 1] = part.frost
    d[s + 2] = part.charge.signal(Math.min(1, part.shock * 2))
    d[s + 3] = part.venom
    const b = o + FIELD.body * 4
    d[b] = part.dissolve
    d[b + 2] = part.side
    d[b + 3] = (shatter ? 1 : 0) + clamp(part.heat, 0, 0.98)
    for (let limb = 0; limb < 6; limb++) {
      if (!this.opening(part, limb)) continue
      const c = o + (FIELD.caps + limb * 2) * 4
      d[c] = va.x
      d[c + 1] = va.y * part.squash
      d[c + 2] = va.z
      d[c + 3] = part.caps[limb * 8 + 7] * part.size
      d[c + 4] = vb.x
      d[c + 5] = vb.y
      d[c + 6] = vb.z
    }
    d.set(row.subarray(HEADER * 4, (HEADER + rig.count * 3) * 4), o + HEADER * 4)
    if (shatter) d.set(shatter.cells.subarray(0, rig.segments.length * 12), o + (HEADER + rig.count * 3) * 4)
    const dx = px - this.heroX, dz = pz - this.heroZ
    part.far = remainsFar(dx*dx + dz*dz, this.detail, part.size, loose,
      !shatter && (ragdoll.asleep || (part.landed && ragdoll.speed < 1.1)), part.age, part.far)
    const focused = this.closeup?.id === part.owner && this.closeup.generation === part.generation
    rig.batches[part.far && !focused ? 3 : 2].push(base, focused)
  }

  /** Number of bodies and loose parts on the ground, for the diagnostics. */
  get remains() {
    let n = this.bats.remains
    for (const p of this.parts) if (p.active) n++
    return n
  }

  clear() {
    this.stand.clear()
    this.closeup = undefined
    for (const m of this.movers) {
      m.generation = -1
      m.charge.clear()
    }
    for (const p of this.parts) {
      p.active = false
      p.shatter = undefined
    }
    for (const s of this.shatters) s.active = false
    for (const rig of this.rigs.values())
      for (const batch of rig.batches) {
        batch.count = 0
        batch.flush()
      }
    this.bats.clear()
  }

  dispose() {
    this.stand.clear()
    this.disposed = true
    this.root.removeFromParent()
    for (const rig of this.rigs.values()) rig.dispose()
    this.rigs.clear()
    this.bats.dispose()
    this.texture.dispose()
  }
}
