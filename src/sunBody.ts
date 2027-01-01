import { impactTransfer, impactWeight, transfers, type Transfer } from './impactMotion.ts'
import { sunMantle } from './sunMantle.ts'
import { fitKilt } from './sunKilt.ts'
import { guardFor } from './sunGuard.ts'
import { sunGrip } from './sunGrip.ts'
import { SunFall } from './sunFall.ts'
import { SunResponse } from './sunResponse.ts'
import { SunCrown, type Mask } from './sunCrown.ts'
import { Ritual, WeaponArc, contact, locomotionRate } from './sunMotion.ts'
import * as T from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { loadSceneBody } from './media.ts'
import { SunReactions, sunReactions } from './sunReactions.ts'
import type { CombatEvent } from './combat.ts'

export const roles = ['cult', 'priest', 'king'] as const
export type Role = (typeof roles)[number]
export const guardians = ['falcon', 'bast', 'warden', 'scribe', 'sobek', 'ibis'] as const
export type SunModel = Role | (typeof guardians)[number]
export type SunEnemy = SunModel | Mask
export const rigFor = (unit: SunEnemy): Role => {
  if (unit === 'king') return 'king'
  return unit === 'priest' || unit === 'oracle' || unit === 'falcon' || unit === 'scribe' || unit === 'ibis' ? 'priest' : 'cult'
}
export const bodyFor = (unit: SunEnemy): SunModel => unit === 'jackal' || unit === 'oracle' ? rigFor(unit) : unit
export const moves = ['Walk', 'Run', 'Strike', 'Sweep', 'Hit', 'Fall'] as const
export type Move = (typeof moves)[number]
const loader = new GLTFLoader()
type SunAsset = GLTF & { reactions?: SunReactions }
export async function loadSun(role: SunModel | 'lamassu'): Promise<SunAsset> {
  const [asset, pack] = await Promise.all([
    loadSceneBody('sun-' + role, loader), role === 'lamassu' ? undefined : sunReactions(),
  ])
  if (pack && role !== 'lamassu') {
    try {
      return Object.assign(asset, {reactions:new SunReactions(role,asset.scene,pack)})
    } catch (error) {
      console.warn('Using the embedded temple reactions for ' + role, error)
    }
  }
  return asset
}

// Keep one attack per clip. The two long recordings have a hold after
// Sobek's axe chop and a second cast by Ibis. Share the edits across spawns.
const edited = new WeakMap<T.AnimationClip, T.AnimationClip>()
function combatTake(unit: SunEnemy, clip: T.AnimationClip) {
  const cached = edited.get(clip)
  if (cached) return cached
  let take = clip
  if (clip.name === 'Strike') {
    if (unit === 'ibis') take = T.AnimationUtils.subclip(clip, 'Strike', 79, 184, 30)
    if (unit === 'sobek') take = T.AnimationUtils.subclip(clip, 'Strike', 74, 177, 30)
  } else if (clip.name === 'Fall') {
    if (unit === 'ibis') take = T.AnimationUtils.subclip(clip, 'Fall', 36, 132, 30)
  }
  // Plant feet and the final shoulder on the floor. Retarget the vertical
  // track once per source clip so the mixer also blends the sole offsets.
  if (guardFor(unit)) {
    const fall = clip.name === 'Fall'
    const lift = unit === 'ibis' && (clip.name === 'Strike' || clip.name === 'Sweep') ? .048
      : unit === 'sobek' && clip.name === 'Sweep' ? .04
      : unit !== 'sobek' && clip.name === 'Hit' ? .042 : 0
    if (fall || lift) {
      if (take === clip) take = clip.clone()
      const track = take.tracks.find(track => track.name.endsWith('Hips.position'))!
      const hips = track.values, smooth = T.MathUtils.smoothstep
      const [x, y, z] = hips
      for (let i = 0; i < hips.length; i += 3) {
        const u = track.times[i / 3] / take.duration
        if (!fall) hips[i + 1] += lift
        else if (unit === 'warden') {
          // The source opens two metres behind its mark. Anchor it to the
          // killing blow and take height off the launch before landing.
          hips[i] -= x
          hips[i + 2] -= z
          if (hips[i + 1] > y) hips[i + 1] = y + .24 * (hips[i + 1] - y)
          hips[i + 1] += .17 * smooth(u, .349, .396)
            - .83 * smooth(u, .116, .237) * (1 - smooth(u, .291, .37))
        } else if (unit === 'scribe') hips[i + 1] += .22 * smooth(u, .69, .94) - .07
        else if (unit === 'sobek') hips[i + 1] += .11 * smooth(u, .565, .62)
        else hips[i + 1] += .03 + .055 * smooth(u, .41, .47)
      }
    }
  }
  if (take !== clip) edited.set(clip, take)
  return take
}

function weapon(role: Role, unit: SunEnemy) {
  const group = new T.Group()
  const gold = new T.MeshStandardMaterial({ color: 0xe9a64e, metalness: 0.69, roughness: 0.31 })
  const black = new T.MeshStandardMaterial({ color: 0x352528, roughness: 0.65 })
  const silver = new T.MeshStandardMaterial({ color: 0xb7d2d7, metalness: 0.53, roughness: 0.22 })
  const glow = new T.MeshBasicMaterial({ color: guardFor(unit)?.tint ?? (unit === 'falcon' ? 0xffc048 : 0x64ffed) })
  const add = (geom: T.BufferGeometry, mat: T.Material, y: number, x = 0) => {
    const m = new T.Mesh(geom, mat)
    m.position.set(x, y, 0)
    m.castShadow = true
    group.add(m)
    return m
  }
  const blade = role === 'cult',
    king = role === 'king'
  const h = king ? 1.54 : blade ? 0.17 : 1.04
  const r = king ? 0.063 : 0.033
  const start = blade ? -0.15 : king ? -0.43 : -1.07
  add(new T.CylinderGeometry(r, r, h - start, 12), black, (h + start) / 2)
  for (let y of [start, start + 0.055, -0.13, 0.14, h - 0.1, h])
    add(new T.CylinderGeometry(r * 1.35, r * 1.33, 0.047, 12), unit === 'ibis' ? silver : gold, y)
  if (unit === 'bast') {
    // Leaf-shaped bronze blade and a flared jade guard.
    add(new T.CylinderGeometry(.026,.096,.48,6),gold,.41).scale.z=.38
    add(new T.ConeGeometry(.049,.18,4),gold,.72).scale.z=.5
    add(new T.OctahedronGeometry(.081),glow,.14).scale.x=1.62
    add(new T.TorusGeometry(.064,.012,6,16),gold,-.2)
  } else if (unit === 'warden') {
    // Broad diamond section, a dark fuller and a double swept guard.
    add(new T.CylinderGeometry(.062, .12, .86, 4), silver, .61).scale.z = .36
    add(new T.ConeGeometry(.062, .23, 4), silver, 1.155).scale.z = .36
    add(new T.BoxGeometry(.033, .73, .072), black, .56)
    add(new T.BoxGeometry(.39, .061, .104), gold, .17)
    for (const sign of [-1, 1])
      add(new T.ConeGeometry(.052, .19, 6), gold, .22, sign * .215).rotation.z = -sign * .7
    add(new T.IcosahedronGeometry(.077), gold, -.17)
  } else if (unit === 'sobek') {
    // Bronze-edged river cleaver with a toothed crescent.
    add(new T.CylinderGeometry(.058, .042, .56, 10), black, .41)
    add(new T.TorusGeometry(.23, .075, 6, 14, Math.PI), gold, .62).scale.z = .46
    add(new T.CylinderGeometry(.21, .14, .22, 8), gold, .66).scale.z = .24
    for (const sign of [-1, 1]) {
      add(new T.ConeGeometry(.064, .22, 5), gold, .55, sign * .225).rotation.z = Math.PI
      add(new T.ConeGeometry(.055, .14, 5), glow, .85, sign * .17).rotation.z = -sign * .63
    }
    add(new T.OctahedronGeometry(.071), glow, .71)
  } else if (blade) {
    add(new T.BoxGeometry(0.265, 0.04, 0.063), gold, 0.16)
    add(new T.CylinderGeometry(0.015, 0.083, 0.46, 4), silver, 0.4).scale.z = 0.39
    add(new T.OctahedronGeometry(0.068), gold, -0.16)
  } else if (king) {
    add(new T.CylinderGeometry(0.216, 0.195, 0.58, 10), gold, h + 0.17)
    for (let i = 0; i < 8; i++) {
      const a = (2 * Math.PI * i) / 8
      const m = add(new T.BoxGeometry(0.087, 0.52, 0.28), i % 2 ? black : gold, h + 0.16, Math.sin(a) * 0.22)
      m.position.z = Math.cos(a) * 0.22
      m.rotation.y = a
    }
    for (const y of [h - 0.084, h + 0.41]) add(new T.CylinderGeometry(0.31, 0.31, 0.06, 16), gold, y)
    add(new T.SphereGeometry(0.138, 16, 12), glow, h + 0.474)
  } else if (unit === 'scribe') {
    // Armillary sphere with three fixed orbital planes around a star.
    for (const tilt of [0, .86, -.86]) {
      const orbit = add(new T.TorusGeometry(.215, .015, 6, 30), gold, 1.25)
      orbit.rotation.set(tilt, tilt * .55, tilt * .2)
    }
    add(new T.OctahedronGeometry(.114), glow, 1.25)
    add(new T.ConeGeometry(.047, .17, 8), gold, 1.52)
    add(new T.OctahedronGeometry(.052), gold, -1.11)
  } else if (unit === 'ibis') {
    // Open lunar crescent and silver nib.
    add(new T.TorusGeometry(.212, .032, 6, 26, Math.PI * 1.29), silver, 1.25).rotation.z = .855 * Math.PI
    add(new T.TorusGeometry(.112, .013, 6, 24), silver, 1.25)
    add(new T.IcosahedronGeometry(.074), glow, 1.25)
    add(new T.ConeGeometry(.067, .28, 4), silver, -1.16).rotation.z = Math.PI
    for (const sign of [-1, 1])
      add(new T.ConeGeometry(.029, .15, 5), silver, 1.39, sign * .16).rotation.z = sign * .49
  } else if (unit === 'falcon') {
    add(new T.TorusGeometry(.195,.023,8,32),gold,h+.16)
    add(new T.SphereGeometry(.144,16,10),glow,h+.16).scale.z=.45
    for (const sign of [-1,1]) for (let i=0;i<5;i++)
      add(new T.ConeGeometry(.056,.34-.028*i,4), i%2 ? black : gold,h+.245-i*.067,.28*sign).rotation.z=sign*(-1+.31*i)
  } else {
    add(new T.TorusGeometry(0.24, 0.028, 8, 36), gold, h + 0.21)
    add(new T.TorusGeometry(0.17, 0.014, 8, 36), gold, h + 0.21)
    add(new T.SphereGeometry(0.109, 20, 16), glow, h + 0.21)
    for (let i = 0; i < 12; i++) {
      let a = (i * Math.PI) / 6
      add(new T.ConeGeometry(0.032, 0.122, 5), gold, h + 0.21 + 0.29 * Math.cos(a), 0.29 * Math.sin(a)).rotation.z = -a
    }
  }
  // The grip and the detached weapon both animate this same root. Bake only
  // rigid ornament transforms, including the non-uniform scale of the blade.
  const batches = new Map<T.Material, T.BufferGeometry[]>()
  for (const child of group.children as T.Mesh<T.BufferGeometry, T.Material>[]) {
    child.updateMatrix()
    const batch = batches.get(child.material) ?? []
    child.geometry.applyMatrix4(child.matrix)
    // Octahedra have no index, while the other parts use indexed drawing.
    if (!child.geometry.index)
      child.geometry.setIndex(Array.from({ length: child.geometry.attributes.position.count }, (_, i) => i))
    batch.push(child.geometry)
    batches.set(child.material, batch)
  }
  group.clear()
  for (const [material, batch] of batches) {
    const geometry = batch.length === 1 ? batch[0] : mergeGeometries(batch)
    if (batch.length > 1) for (const g of batch) g.dispose()
    const mesh = new T.Mesh(geometry, material)
    mesh.castShadow = true
    group.add(mesh)
  }
  return group
}

export type Part = 'head' | 'left' | 'right' | 'legL' | 'legR' | 'body'
function zone(name: string): Part {
  if (/Head|Neck/.test(name)) return 'head'
  if (/Arm|Hand/.test(name)) return name.includes('Left') ? 'left' : 'right'
  if (/Leg|Foot|Toe/.test(name)) return name.includes('Left') ? 'legL' : 'legR'
  return 'body'
}
// Assign whole triangles once, according to summed bone weights. All groups
// continue to use the original skin and bind matrices until a hit separates them.
function partition(mesh: T.SkinnedMesh) {
  const g = mesh.geometry,
    idx = g.index!,
    a = g.attributes
  const zones = mesh.skeleton.bones.map((b) => zone(b.name))
  const parts: Record<Part, number[]> = { head: [], body: [], left: [], right: [], legL: [], legR: [] }
  const keys = Object.keys(parts) as Part[]
  const scores = { head: 0, body: 0, left: 0, right: 0, legL: 0, legR: 0 }
  for (let i = 0; i < idx.count; i += 3) {
    for (const k of keys) scores[k] = 0
    for (let j = 0; j < 3; j++) {
      const v = idx.getX(i + j)
      for (let c = 0; c < 4; c++) scores[zones[a.skinIndex.getComponent(v, c)]] += a.skinWeight.getComponent(v, c)
    }
    let best: Part = 'body'
    for (const k of keys) if (scores[k] > scores[best]) best = k
    parts[best].push(idx.getX(i), idx.getX(i + 1), idx.getX(i + 2))
  }
  const ids = keys.filter((k) => parts[k].length)
  const merged: number[] = []
  g.clearGroups()
  for (let i = 0; i < ids.length; i++) {
    const tris = parts[ids[i]]
    g.addGroup(merged.length, tris.length, i)
    merged.push(...tris)
  }
  g.setIndex(merged)
  return ids
}
// Reuse the lookup table across synchronous cuts. Only one entry per source vertex,
// never shared position buffers between different poses or bodies.
let written = new Int32Array(0)
const vertex = new T.Vector3(),
  bind = new T.Vector3(),
  joint = new T.Vector3()
const boneTransforms: T.Matrix4[] = []
const edgeA = new T.Vector3(),
  edgeB = new T.Vector3(),
  cornerB = new T.Vector3()

function snapshotPart(mesh: T.SkinnedMesh, index: number) {
  const source = mesh.geometry
  const { start, count } = source.groups[index]!
  const indices = source.index!.array
  const uv = source.attributes.uv!
  if (written.length < uv.count) written = new Int32Array(uv.count)
  written.fill(-1, 0, uv.count)
  const points = new Float32Array(count * 3),
    texture = new Float32Array(count * 2)
  const bounds = new T.Box3()
  const { position, skinWeight, skinIndex } = source.attributes
  const { bones, boneInverses } = mesh.skeleton
  // Each bone contributes to many vertices. Keep the same bind-space calculation
  // as SkinnedMesh, but multiply the inverse bind only once per bone per pose.
  for (let i = 0; i < bones.length; i++) {
    const matrix = (boneTransforms[i] ??= new T.Matrix4())
    matrix.multiplyMatrices(bones[i].matrixWorld, boneInverses[i])
  }
  for (let corner = 0; corner < count; corner++) {
    const id = indices[start + corner]!
    const prev = written[id]!,
      at = corner * 3
    if (prev < 0) {
      written[id] = at
      if (mesh.morphTargetInfluences?.length) mesh.getVertexPosition(id, vertex)
      else {
        bind.fromBufferAttribute(position, id).applyMatrix4(mesh.bindMatrix)
        vertex.set(0, 0, 0)
        for (let j = 0; j < 4; j++) {
          const weight = skinWeight.getComponent(id, j)
          if (weight !== 0)
            vertex.addScaledVector(joint.copy(bind).applyMatrix4(boneTransforms[skinIndex.getComponent(id, j)]), weight)
        }
        vertex.applyMatrix4(mesh.bindMatrixInverse)
      }
      vertex.applyMatrix4(mesh.matrixWorld)
      vertex.toArray(points, at)
      bounds.expandByPoint(vertex.fromArray(points, at))
    } else {
      points[at] = points[prev]!
      points[at + 1] = points[prev + 1]!
      points[at + 2] = points[prev + 2]!
    }
    texture[corner * 2] = uv.getX(id)
    texture[corner * 2 + 1] = uv.getY(id)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(points, 3))
  geo.setAttribute('uv', new T.BufferAttribute(texture, 2))
  // Retain every original triangle and its flat normal. Centring via
  // BufferGeometry.center would also transform all the normals again.
  const normals = new Float32Array(points.length)
  for (let j = 0; j < points.length; j += 9) {
    cornerB.fromArray(points, j + 3)
    edgeA.fromArray(points, j + 6).sub(cornerB)
    edgeB.fromArray(points, j).sub(cornerB)
    edgeA.cross(edgeB).normalize()
    edgeA.toArray(normals, j)
    edgeA.toArray(normals, j + 3)
    edgeA.toArray(normals, j + 6)
  }
  geo.setAttribute('normal', new T.BufferAttribute(normals, 3))
  const pivot = bounds.getCenter(new T.Vector3())
  geo.boundingBox = bounds.translate(vertex.copy(pivot).negate())
  let radius2 = 0
  for (let j = 0; j < points.length; j += 3) {
    const x = points[j] - pivot.x,
      y = points[j + 1] - pivot.y,
      z = points[j + 2] - pivot.z
    points[j] = x
    points[j + 1] = y
    points[j + 2] = z
    radius2 = Math.max(radius2, x * x + y * y + z * z)
  }
  geo.boundingSphere = new T.Sphere(new T.Vector3(), Math.sqrt(radius2) + 1e-5)
  return { geo, pivot }
}

const prepared = new WeakMap<T.BufferGeometry, Part[]>()
export class SunBody {
  readonly root = new T.Group()
  readonly mixer: T.AnimationMixer
  readonly mesh: T.SkinnedMesh
  readonly blade: T.Group
  readonly actions = new Map<Move, T.AnimationAction>()
  readonly parts: Part[]
  readonly pieces: { mesh: T.Mesh; vel: T.Vector3; age: number; spin: number }[] = []
  readonly materials: T.MeshStandardMaterial[]
  readonly grip: T.Object3D
  readonly collapse: SunFall
  private ritual: Ritual
  private arc: WeaponArc
  private current?: T.AnimationAction
  private readonly reactions?: SunReactions
  private readonly recentHits: string[] = []
  private readonly localHit: SunResponse
  private contactCount = 0
  private hips: T.Bone
  private response = 0
  private pressure: Transfer = transfers[0]
  private impactTime = 0
  private responseTime = .26
  private fallDrift = new T.Vector3()
  private step = 0
  private loose?: { start: T.Quaternion; end: T.Quaternion; age: number; speed: number; floor: number }
  private base = new T.Vector3()
  move: Move = 'Walk'
  readonly role: Role
  readonly unit: SunEnemy
  readonly crown?: SunCrown
  readonly mantle?: ReturnType<typeof sunMantle>
  constructor(asset: SunAsset, unit: SunEnemy) {
    this.unit = unit
    this.reactions = asset.reactions
    const role = this.role = rigFor(unit)
    const rig = clone(asset.scene)
    this.root.add(rig)
    const mesh = rig.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh
    this.mesh = mesh
    mesh.frustumCulled = false
    mesh.castShadow = mesh.receiveShadow = true
    if (role === 'king' && !prepared.has(mesh.geometry)) fitKilt(mesh)
    this.parts = prepared.get(mesh.geometry) ?? partition(mesh)
    prepared.set(mesh.geometry, this.parts)
    this.materials = this.parts.map(() => {
      const mat = (mesh.material as T.MeshStandardMaterial).clone()
      mat.side = T.DoubleSide
      mat.roughness = 0.74
      mat.color.multiplyScalar(role === 'cult' ? 2.1 : role === 'king' ? 1.2 : 1.55)
      return mat
    })
    mesh.material = this.materials
    const get = (name: string) => mesh.skeleton.bones.find((b) => b.name.endsWith(name))!
    if (unit === 'jackal' || unit === 'oracle') this.crown = new SunCrown(unit, get)
    if (role === 'king') this.mantle = sunMantle(get('Spine2'))
    this.arc = new WeaponArc(get)
    this.ritual = new Ritual(get)
    this.collapse = new SunFall(unit, get)
    this.localHit = new SunResponse(unit, get)
    this.hips = get('Hips')
    this.base.copy(this.hips.position)
    this.grip = get('RightHand')
    this.blade = weapon(role, unit)
    this.grip.add(this.blade)
    this.blade.position.set(0, role === 'king' ? 0.17 : 0.09, 0)
    this.blade.rotation.z = -Math.PI * 0.5
    this.mixer = new T.AnimationMixer(rig)
    for (const source of asset.animations) {
      const clip = combatTake(unit, source)
      const action = this.mixer.clipAction(clip)
      if (!['Walk', 'Run'].includes(clip.name)) {
        action.setLoop(T.LoopOnce, 1)
        action.clampWhenFinished = true
      }
      this.actions.set(clip.name as Move, action)
    }
    this.play('Walk')
  }
  play(move: Move, seconds = 0, fade = 0.11, event?: Partial<CombatEvent>) {
    // Action activation/deactivation reads and restores the current pose.
    // Strip temporary bone offsets first, including on an immediate cut.
    this.restorePose()
    let next = this.actions.get(move)!
    if (event && this.reactions && (move === 'Hit' || move === 'Fall')) {
      const clip = this.reactions.select(move === 'Hit' ? 'hit' : 'death', event,
        this.unit.charCodeAt(0) * 157 + this.contactCount++, undefined, move === 'Hit' ? this.recentHits : undefined)
      if (clip) {
        next = this.mixer.clipAction(clip).setLoop(T.LoopOnce,1)
        next.clampWhenFinished = true
        // The local reaction starts at contact. Blend the unarmed capture's
        // guard in behind it instead of teleporting the held weapon in 2 frames.
        if (fade > 0 && move === 'Hit') fade = Math.max(fade, this.unit === 'king' ? .13 : .095)
      }
    }
    const prior = this.current
    if (prior && prior !== next) {
      if (fade) prior.fadeOut(fade)
      else prior.stop()
    }
    next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play()
    if (seconds) next.setDuration(seconds)
    if (prior && prior !== next && fade) next.fadeIn(fade)
    this.move = move
    this.current = next
    this.step = 0
  }
  get progress() {
    return this.current!.time / this.current!.getClip().duration
  }
  // The base clip controls balance. Overlay a directional flinch even if a heavy
  // enemy is committed to a swing and must finish its actual attack on time.
  react(force: number, dir: number, fatal: boolean, event?: CombatEvent, part?: Part) {
    if (event) {
      const left = (event.eccentricity ?? 0) > 0
      const site = part ?? (event.zone === 'head' ? 'head' : event.zone === 'arm' ? left ? 'left' : 'right'
        : event.zone === 'leg' ? left ? 'legL' : 'legR' : 'body')
      this.localHit.begin(event,site,dir - this.root.rotation.y,fatal)
    }
    const trace = this.pressure = event ? impactTransfer(event) : transfers[0]
    this.response = (fatal ? force * 0.35 : force) * (event ? impactWeight(event) : 1)
    this.impactTime = this.unit === 'warden' ? .19 : this.unit === 'sobek' ? .23
      : this.unit === 'scribe' ? .37 : this.unit === 'ibis' ? .31 : .26
    this.responseTime = this.impactTime *= trace.duration
    if (fatal) {
      const yaw = dir + .16 * trace.turn
      this.fallDrift.set(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(Math.abs(force) * 2.8 * trace.drive)
    }
  }
  private restorePose() {
    // Undo in reverse order. A grip solve and a secondary reaction can
    // both use a joint touched by the mask, ritual or original fall.
    this.arc.reset()
    this.localHit.reset()
    this.collapse.reset()
    this.crown?.reset()
    this.ritual.reset()
  }
  update(dt: number, speed?: number) {
    this.restorePose()
    if (this.current && speed !== undefined && (this.move === 'Run' || this.move === 'Walk')) {
      const rate = locomotionRate(bodyFor(this.unit), this.move, speed, this.current.getClip().duration)
      this.current.setEffectiveTimeScale(rate)
    }
    this.step += dt
    this.mixer.update(dt)
    // Simulation owns locomotion. Retain the vertical weight shift of the exported hips.
    if (this.move !== 'Fall' || (bodyFor(this.unit) === 'priest')) {
      this.hips.position.x = this.base.x
      this.hips.position.z = this.base.z
    }
    this.impactTime = Math.max(0, this.impactTime - dt)
    const captured = (this.move === 'Hit' || this.move === 'Fall') && this.current !== this.actions.get(this.move)
    const committed = this.move === 'Strike' || this.move === 'Sweep'
    const impulse = captured || committed ? 0 : this.response * Math.sin((this.impactTime / this.responseTime) * Math.PI)
    const body = this.root.children[0]
    body.rotation.z = impulse * (.82 + .32 * this.pressure.turn) * (this.unit === 'ibis' ? -.28 : this.unit === 'warden' ? .085 : .17)
    body.rotation.x = Math.abs(impulse) * this.pressure.pitch * (this.unit === 'sobek' ? .15 : this.unit === 'scribe' ? -.22 : -.12)
    this.ritual.apply(bodyFor(this.unit) === 'priest' ? 'priest' : this.role === 'king' ? 'king' : 'cult', this.root, this.move, this.progress, dt, this.materials)
    const at = contact(this.unit, this.move)
    this.crown?.pose(this.move, this.progress, at, impulse, dt)
    if (this.move === 'Fall' && !captured) this.collapse.apply(this.root.children[0], this.progress, this.step)
    // SunFall already performs the original GLB's fallback death.
    // The retargeted clips need the actual contact, as do uninterrupted swings.
    if (this.move !== 'Fall' || captured) this.localHit.pose(dt, this.move, this.progress, at)
    this.arc.sample(this.root, this.blade, bodyFor(this.unit), this.move, this.progress, at)
    if (this.move === 'Fall') {
      // Integrate the decaying push rather than sampling its end once per draw.
      this.root.position.addScaledVector(this.fallDrift, Math.exp(-5 * (this.step-dt)) * -Math.expm1(-5*dt) / 5)
    }
    if (
      this.move === 'Fall' &&
      this.progress > (this.role === 'king' ? 0.09 : this.role === 'priest' ? 0.42 : 0.17) &&
      this.root.parent &&
      !this.loose
    ) {
      // Release a gripped weapon in world space, even if its arm has already separated.
      this.root.parent.attach(this.blade)
      const start = this.blade.quaternion.clone()
      const axis = new T.Vector3(0, 1, 0).applyQuaternion(start)
      const end = new T.Quaternion().setFromEuler(new T.Euler(0, Math.atan2(-axis.z, axis.x), -Math.PI / 2, 'YXZ'))
      const floor = this.role === 'king' ? 0.33 : this.role === 'cult' ? 0.068 : 0.12
      this.loose = { start, end, floor, age: 0, speed: 0.42 }
    }
    sunGrip(this.mesh.skeleton, this.grip, this.blade.parent === this.grip, dt, this.blade.position.y)
    if (this.loose) {
      const p = this.loose
      p.age += dt
      p.speed -= 12 * dt
      this.blade.position.y += p.speed * dt
      if (this.blade.position.y <= p.floor) {
        this.blade.position.y = p.floor
        p.speed = p.speed < -0.6 ? -p.speed * 0.22 : 0
      }
      this.blade.position.x -= Math.cos(this.root.rotation.y) * 1.85 * dt * Math.exp(-3.2 * p.age)
      this.blade.position.z += Math.sin(this.root.rotation.y) * 1.85 * dt * Math.exp(-3.2 * p.age)
      this.blade.quaternion.slerpQuaternions(p.start, p.end, T.MathUtils.smoothstep(p.age, 0, 0.39))
    }
    for (const m of this.materials) m.emissiveIntensity = Math.max(0, m.emissiveIntensity - dt * 2.4)
    for (const p of this.pieces) {
      p.age += dt
      if (p.age > 7) {
        p.mesh.visible = false
        continue
      }
      p.vel.y -= 13 * dt
      p.mesh.position.addScaledVector(p.vel, dt)
      if (p.mesh.position.y < 0.14) {
        p.mesh.position.y = 0.14
        p.vel.y *= -0.23
        p.vel.x *= 0.8
        p.vel.z *= 0.8
        p.spin *= 0.76
      }
      p.mesh.rotation.z += dt * p.spin
      p.mesh.rotation.x += dt * p.spin * 0.7
      if (p.age > 6) p.mesh.scale.setScalar(Math.max(0.001, 7 - p.age))
    }
  }
  flash(part: Part) {
    const m = this.materials[this.parts.indexOf(part)]
    if (m) {
      m.emissive.setHex(0xf47128)
      m.emissiveIntensity = 0.17
    }
  }
  detach(part: Part, scene: T.Scene, dir: number) {
    const i = this.parts.indexOf(part)
    if (i < 0 || !this.materials[i].visible) return
    this.root.updateMatrixWorld(true)
    const { geo, pivot } = snapshotPart(this.mesh, i)
    const piece = new T.Mesh(geo, this.materials[i].clone())
    piece.position.copy(pivot)
    piece.castShadow = true
    scene.add(piece)
    this.materials[i].visible = false
    if (part === 'right') piece.attach(this.blade)
    if (part === 'head' && this.crown) piece.attach(this.crown.root)
    this.pieces.push({
      mesh: piece,
      vel: new T.Vector3(Math.sin(dir) * 2.5, 2.4, Math.cos(dir) * 2.5),
      spin: dir < 0 ? -5 : 5,
      age: 0,
    })
  }
  dispose() {
    this.crown?.dispose()
    this.mantle?.geometry.dispose()
    this.mantle?.material.dispose()
    this.ritual.dispose()
    this.mesh.skeleton.dispose()
    this.mixer.stopAllAction()
    this.root.removeFromParent()
    this.blade.removeFromParent()
    for (const p of this.pieces) {
      p.mesh.removeFromParent()
      p.mesh.geometry.dispose()
      ;(p.mesh.material as T.Material).dispose()
    }
    this.blade.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose()
        o.material.dispose()
      }
    })
    this.materials.forEach((m) => m.dispose())
  }
}
