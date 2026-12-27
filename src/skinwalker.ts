import { intensity, pressureAt } from './woundTrack.ts'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { CombatEvent, Enemy } from './combat.ts'
import { bodyFile } from './media.ts'
import { Slices } from './slices.ts'
import { hunterFall, hunterImpulse } from './hunt.ts'
import { arm, breakMask, HunterDamage } from './hunterDamage.ts'
import { HunterRig } from './hunterRig.ts'

const smooth = THREE.MathUtils.smoothstep
export class SkinwalkerView {
  readonly root = new THREE.Group()
  readonly fragments = new THREE.Group()
  private damage?: HunterDamage
  private rig?: HunterRig
  private body?: THREE.Group
  private material?: THREE.MeshStandardMaterial
  private loading = false
  private disposed = false
  private id = -1
  private generation = -1
  private age = 0
  private duration = 0
  private side = 1
  private dx = 0
  private dy = 0
  private woundTime = 0
  private force = 0
  private recovery = 0.24
  private twist = 1
  private spin = 2
  private zone: CombatEvent['zone'] = 'core'
  private fall: ReturnType<typeof hunterFall> = 'fold'
  private initialY = 0
  private initialTurn = 0
  private yaw = 0
  private torn = 0
  private readonly neck = new THREE.Vector3()
  private lastPulse = 0
  private lastTrail = 0
  private pulseJoint?: string
  /** Take the copy with pictures of half the size, for small screens. */
  slim = false
  onWork?: (ms: number) => void
  /** Lets the renderer build its shaders before it steps into the light. */
  warm?: (body: THREE.Object3D) => void
  constructor() {
    this.root.visible = false
  }
  get ready() {
    return !!this.rig && !!this.material
  }
  prepare() {
    if (this.loading || this.disposed || typeof window === 'undefined') return
    this.loading = true
    const { url } = bodyFile('skinwalker', this.slim)
    new GLTFLoader().load(
      url.startsWith('./media/') ? url + '?rig=fallow1' : url,
      async (gltf) => {
        const work = new Slices(() => 14, this.onWork)
        for (const _ of this.build(gltf.scene)) await work.breath(true)
        work.stop()
      },
      undefined,
      () => {
        this.disposed = true
      },
    )
  }
  bind(model: THREE.Group, _clip?: THREE.AnimationClip) {
    for (const _ of this.build(model));
  }
  /** Every step is a piece of work short enough to share a picture with a fight. */
  private *build(model: THREE.Group) {
    this.body = model
    this.root.add(model)
    if (this.disposed) {
      this.dispose()
      return
    }
    model.updateMatrixWorld(true)
    const skins: THREE.SkinnedMesh[] = []
    model.traverse((o) => {
      if (o instanceof THREE.SkinnedMesh) {
        skins.push(o)
        o.frustumCulled = false
        // Never culled, but the renderer sorts by it. Left empty it would skin every corner to find out.
        o.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3)
        o.castShadow = true
        o.receiveShadow = true
        this.material = o.material as THREE.MeshStandardMaterial
        this.material.emissive.set(0xff4924)
        this.material.emissiveIntensity = 0
      }
    })
    for (const skin of skins) {
      this.rig = new HunterRig(skin)
      this.damage = new HunterDamage(skin)
      this.fragments.add(this.damage.root)
      yield
    }
    this.warm?.(this.root)
    yield
    this.warm?.(this.fragments)
  }
  clear() {
    this.id = -1
    this.duration = 0
    this.root.visible = false
    this.fragments.visible = false
    this.damage?.reset()
  }
  hit(e: CombatEvent, blood: number) {
    if (this.id !== e.targetId || this.generation !== e.targetGeneration) return false
    const [duration, impulse, twist] = hunterImpulse(e)
    this.woundTime = this.recovery = duration
    this.twist = twist
    this.zone = e.zone
    this.side = Math.sign(e.eccentricity || e.dy) || 1
    this.force = Math.min(1.3, (0.33 + e.power / 70) * impulse * intensity(e))
    if (blood > 0 && !e.powerId && e.weapon !== 'enemy' && e.source !== 'level' && e.source !== 'pet') {
      this.damage?.mark(e)
      if (e.exitX !== undefined) this.damage?.mark(e, true)
    }
    return true
  }
  down(e: CombatEvent, blood: number) {
    if (!this.rig || this.id !== e.targetId || this.generation !== e.targetGeneration) return false
    this.duration = 7
    this.age = this.lastTrail = this.lastPulse = 0
    this.side = Math.sign(e.eccentricity || e.dy) || 1
    this.fall = hunterFall(e)
    this.initialY = this.root.position.y
    this.initialTurn = this.root.rotation.y
    const [, , , travel, spin] = hunterImpulse(e)
    const pinned = this.fall === 'crush' || this.fall === 'freeze'
    this.spin = pinned ? 0.22 : spin * (0.65 + Math.min(0.69, Math.abs(e.eccentricity || 0)))
    const force = pinned ? 0 : travel * intensity(e) * (e.zone === 'leg' ? 0.61 : 1)
    this.dx = e.dx * force
    this.dy = e.dy * force
    this.root.position.x = e.x
    this.root.position.z = e.y
    this.root.updateMatrixWorld(true)
    this.rig.capture()
    const mask = blood > 0 ? breakMask(e, this.side) : 0
    this.pulseJoint = !mask
      ? undefined
      : mask === arm(this.side)
        ? this.side > 0
          ? 'upper_arm_r'
          : 'upper_arm_l'
        : e.zone === 'leg'
          ? this.side > 0
            ? 'thigh_r'
            : 'thigh_l'
          : e.zone === 'core'
            ? 'spine'
            : 'neck'
    if (mask) this.damage?.detach(mask, e.dx, e.dy, force * 0.68)
    this.id = -1
    return true
  }
  begin(
    dt: number,
    living: number,
    blood: number,
    trace: (x: number, z: number, y: number, kind: 'trail' | 'pulse' | 'smoke', pressure?: number) => void,
  ) {
    this.root.visible = false
    this.fragments.visible = false
    if (!this.duration || !this.material || !this.rig) return
    this.age += dt
    const a = this.age
    if (living > 16) this.duration = Math.min(this.duration, Math.max(a + 0.38, 1.9))
    if (a >= this.duration) {
      this.duration = 0
      return
    }
    const crush = this.fall === 'crush',
      shock = this.fall === 'shock',
      blast = this.fall === 'blast'
    const delay = this.fall === 'kneel' ? 0.38 : this.fall === 'freeze' ? 0.3 : shock ? 0.17 : 0
    const f = smooth(a, delay, delay + (blast ? 0.35 : this.fall === 'wither' ? 0.79 : 0.51))
    const fold = smooth(a, 0, 0.28)
    const flight = blast ? Math.sin(f * Math.PI) * Math.min(0.67, Math.hypot(this.dx, this.dy) * 0.069) : 0
    const sliding = (1 - Math.exp(-a * 3.6)) / 3.6
    this.root.visible = true
    this.root.position.x += this.dx * dt * Math.exp(-a * 3.6)
    this.root.position.z += this.dy * dt * Math.exp(-a * 3.6)
    this.root.position.y = this.initialY * (1 - f) + flight - Math.max(0, a - this.duration + 0.4) * 3
    this.root.rotation.set(0, this.initialTurn + this.side * sliding * this.spin, 0, 'YXZ')
    this.root.scale.y = crush ? 1 - 0.68 * smooth(a, 0, 0.16) : 1
    this.rig.fall(this.fall, this.side, a, f)
    this.material.emissive.setHex(shock ? 0x8beeff : this.fall === 'freeze' ? 0x579dee : 0xee4e19)
    this.material.emissiveIntensity = shock
      ? 2 * (1 - smooth(a, 0.08, 0.22))
      : this.fall === 'freeze'
        ? 0.55 * (1 - f)
        : 0.25 * (1 - fold)
    this.material.color.setScalar(shock || this.fall === 'wither' ? 1 - 0.79 * fold : 1)
    this.root.updateMatrixWorld(true)
    this.fragments.visible = true
    this.damage?.update(dt, blood > 0)
    if (dt && a > this.lastTrail + 0.085 && a < 1.6) {
      this.lastTrail = a
      if (shock || this.fall === 'wither') trace(this.root.position.x, this.root.position.z, 0.44, 'smoke')
      else if (blood && a < 0.92 && flight < 0.17) trace(this.root.position.x, this.root.position.z, 0.04, 'trail')
    }
    if (blood && this.pulseJoint && a > this.lastPulse + 0.225 && a < 1.65) {
      this.lastPulse = a
      this.body!.getObjectByName(this.pulseJoint)!.getWorldPosition(this.neck)
      trace(this.neck.x, this.neck.z, Math.max(0.13, this.neck.y), 'pulse', pressureAt(1 - a / 1.65))
    }
  }
  draw(e: Enemy, yaw: number, dt: number, blood: number) {
    if (!this.rig || !this.material) return false
    const fresh = this.id !== e.id || this.generation !== e.generation
    if (fresh) {
      this.damage?.reset()
      this.id = e.id
      this.generation = e.generation
      this.woundTime = this.torn = this.duration = 0
      this.yaw = yaw
      this.material.color.setScalar(1)
    }
    const turn = yaw - this.yaw
    this.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * (e.telegraph ? 24 : 13)))
    this.woundTime = Math.max(0, this.woundTime - dt)
    const kick = this.force * Math.sin(Math.PI * (this.woundTime / this.recovery) ** 3)
    this.root.visible = true
    this.root.position.set(e.x, e.z, e.y)
    this.root.rotation.set(0, this.yaw - Math.PI / 2, 0, 'YXZ')
    this.root.scale.y = 1
    const load = this.rig.live(e, this.yaw, dt, fresh, kick, this.twist, this.side, this.zone)
    this.material.emissive.setHex(e.statusTime > 0 && e.statusElement === 'electric' ? 0x6daaff : 0xff4924)
    this.material.emissiveIntensity = 0.016 + kick * 0.65 + load * 0.18 + e.flash * 0.8
    this.root.updateMatrixWorld(true)
    if (e.torn && !this.torn && blood > 0) {
      this.torn = e.torn
      this.damage?.detach(arm(e.torn), -Math.sin(yaw), -Math.cos(yaw), 2.6)
    }
    this.fragments.visible = true
    this.damage?.update(dt, blood > 0)
    return true
  }
  dispose() {
    this.disposed = true
    this.rig = undefined
    this.damage?.dispose()
    this.body?.traverse((o) => {
      if (o instanceof THREE.SkinnedMesh) {
        o.skeleton.dispose()
        o.geometry.dispose()
        o.material.map?.dispose()
        o.material.dispose()
      }
    })
    this.fragments.clear()
    this.root.clear()
    this.body = undefined
  }
}
