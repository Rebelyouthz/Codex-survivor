import { Ritual, WeaponArc, locomotionRate } from './sunMotion.ts'
import * as T from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { mediaFile } from './media.ts'

export const roles = ['cult', 'priest', 'king'] as const
export type Role = (typeof roles)[number]
export const moves = ['Walk', 'Run', 'Strike', 'Sweep', 'Hit', 'Fall'] as const
export type Move = (typeof moves)[number]
const loader = new GLTFLoader()
export const loadSun = (role: Role | 'lamassu') => loader.loadAsync(mediaFile('sun-' + role + '.glb'))

function weapon(role: Role) {
  const group = new T.Group()
  const gold = new T.MeshStandardMaterial({ color: 0xe9a64e, metalness: 0.69, roughness: 0.31 })
  const black = new T.MeshStandardMaterial({ color: 0x352528, roughness: 0.65 })
  const silver = new T.MeshStandardMaterial({ color: 0xb7d2d7, metalness: 0.53, roughness: 0.22 })
  const glow = new T.MeshBasicMaterial({ color: 0x64ffed })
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
    add(new T.CylinderGeometry(r * 1.35, r * 1.33, 0.047, 12), gold, y)
  if (blade) {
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
  } else {
    add(new T.TorusGeometry(0.24, 0.028, 8, 36), gold, h + 0.21)
    add(new T.TorusGeometry(0.17, 0.014, 8, 36), gold, h + 0.21)
    add(new T.SphereGeometry(0.109, 20, 16), glow, h + 0.21)
    for (let i = 0; i < 12; i++) {
      let a = (i * Math.PI) / 6
      add(new T.ConeGeometry(0.032, 0.122, 5), gold, h + 0.21 + 0.29 * Math.cos(a), 0.29 * Math.sin(a)).rotation.z = -a
    }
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
  private ritual: Ritual
  private arc: WeaponArc
  private current?: T.AnimationAction
  private hips: T.Bone
  private response = 0
  private impactTime = 0
  private fallDrift = new T.Vector3()
  private step = 0
  private loose?: { start: T.Quaternion; end: T.Quaternion; age: number; speed: number; floor: number }
  private base = new T.Vector3()
  move: Move = 'Walk'
  readonly role: Role
  constructor(asset: GLTF, role: Role) {
    this.role = role
    const rig = clone(asset.scene)
    this.root.add(rig)
    const mesh = rig.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh
    this.mesh = mesh
    mesh.frustumCulled = false
    mesh.castShadow = mesh.receiveShadow = true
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
    this.arc = new WeaponArc(get)
    this.ritual = new Ritual(get)
    this.hips = get('Hips')
    this.base.copy(this.hips.position)
    this.grip = get('RightHand')
    this.blade = weapon(role)
    this.grip.add(this.blade)
    this.blade.position.set(0, role === 'king' ? 0.17 : 0.09, 0)
    this.blade.rotation.z = -Math.PI * 0.5
    this.mixer = new T.AnimationMixer(rig)
    for (const clip of asset.animations) {
      const action = this.mixer.clipAction(clip)
      if (!['Walk', 'Run'].includes(clip.name)) {
        action.setLoop(T.LoopOnce, 1)
        action.clampWhenFinished = true
      }
      this.actions.set(clip.name as Move, action)
    }
    this.play('Walk')
  }
  play(move: Move, seconds = 0, fade = 0.11) {
    const next = this.actions.get(move)!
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
  react(force: number, dir: number, fatal: boolean) {
    this.response = force
    this.impactTime = 0.26
    if (fatal) this.fallDrift.set(Math.sin(dir), 0, Math.cos(dir)).multiplyScalar(Math.abs(force) * 2.8)
  }
  update(dt: number, speed?: number) {
    this.arc.reset()
    this.ritual.reset()
    if (this.current && speed !== undefined && (this.move === 'Run' || this.move === 'Walk')) {
      const rate = locomotionRate(this.role, this.move, speed, this.current.getClip().duration)
      this.current.setEffectiveTimeScale(rate)
    }
    this.step += dt
    this.mixer.update(dt)
    // Simulation owns locomotion. Retain the vertical weight shift of the exported hips.
    if (this.move !== 'Fall' || this.role === 'priest') {
      this.hips.position.x = this.base.x
      this.hips.position.z = this.base.z
    }
    this.impactTime = Math.max(0, this.impactTime - dt)
    const impulse = this.response * Math.sin((this.impactTime / 0.26) * Math.PI)
    this.root.children[0].rotation.z = impulse * 0.17
    this.root.children[0].rotation.x = -Math.abs(impulse) * 0.12
    this.ritual.apply(this.role, this.root, this.move, this.progress, dt, this.materials)
    this.arc.sample(this.root, this.blade, this.role, this.move, this.progress)
    if (this.move === 'Fall') this.root.position.addScaledVector(this.fallDrift, Math.exp(-5 * this.step) * dt)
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
    for (const m of this.materials) m.emissiveIntensity = Math.max(0, m.emissiveIntensity - dt * 6)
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
      m.emissiveIntensity = 0.9
    }
  }
  detach(part: Part, scene: T.Scene, dir: number) {
    const i = this.parts.indexOf(part)
    if (i < 0 || !this.materials[i].visible) return
    this.root.updateMatrixWorld(true)
    const m = this.mesh,
      g = m.geometry,
      group = g.groups[i],
      verts: number[] = [],
      uv: number[] = [],
      v = new T.Vector3()
    for (let j = group.start; j < group.start + group.count; j++) {
      const ix = g.index!.getX(j)
      m.getVertexPosition(ix, v).applyMatrix4(m.matrixWorld)
      verts.push(v.x, v.y, v.z)
      uv.push(g.attributes.uv.getX(ix), g.attributes.uv.getY(ix))
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.computeVertexNormals()
    geo.computeBoundingBox()
    const piece = new T.Mesh(geo, this.materials[i].clone())
    geo.boundingBox!.getCenter(piece.position)
    geo.center()
    piece.castShadow = true
    scene.add(piece)
    this.materials[i].visible = false
    if (part === 'right') piece.attach(this.blade)
    this.pieces.push({
      mesh: piece,
      vel: new T.Vector3(Math.sin(dir) * 2.5, 2.4, Math.cos(dir) * 2.5),
      spin: dir < 0 ? -5 : 5,
      age: 0,
    })
  }
  dispose() {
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
