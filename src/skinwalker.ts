import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { CombatEvent, Enemy } from './combat.ts'
import { bodyFile } from './media.ts'
import { Slices } from './slices.ts'
import { claw, hunterFall, hunterImpulse } from './hunt.ts'
import { arm, breakMask, HunterDamage } from './hunterDamage.ts'

const smooth = THREE.MathUtils.smoothstep
const xAxis = new THREE.Vector3(1, 0, 0),
  yAxis = new THREE.Vector3(0, 1, 0),
  zAxis = new THREE.Vector3(0, 0, 1)
type Joint = { bone: THREE.Object3D; rest: THREE.Quaternion; fall: THREE.Quaternion }
const names = [
  'thigh_l',
  'thigh_r',
  'shin_l',
  'shin_r',
  'upper_arm_l',
  'upper_arm_r',
  'forearm_l',
  'forearm_r',
  'jaw',
  'chest',
  'head',
  'neck',
  'hips',
  'spine',
] as const
type JointName = (typeof names)[number]
export class SkinwalkerView {
  readonly root = new THREE.Group()
  readonly fragments = new THREE.Group()
  private damage?: HunterDamage
  private mixer?: THREE.AnimationMixer
  private body?: THREE.Group
  private material?: THREE.MeshStandardMaterial
  private loading = false
  private disposed = false
  private step = 0
  private id = -1
  private generation = -1
  private age = 0
  private duration = 0
  private side = 1
  private dx = 0
  private dy = 0
  private phase = 0
  private woundTime = 0
  private force = 0
  private recovery = 0.24
  private twist = 1
  private spin = 2
  private zone: CombatEvent['zone'] = 'core'
  private fall: ReturnType<typeof hunterFall> = 'fold'
  private joint = {} as Record<JointName, Joint>
  private readonly axis = new THREE.Vector3()
  private readonly q = new THREE.Quaternion()
  private readonly rotation = new THREE.Quaternion()
  private speed = 0
  private initialY = 0
  private initialTurn = 0
  private yaw = 0
  private torn = 0
  private readonly neck = new THREE.Vector3()
  private lastPulse = 0
  private lastTrail = 0
  private pulseJoint?: JointName
  private windLength = 0
  private lastX = 0
  private lastZ = 0
  /** Take the copy with pictures of half the size, for small screens. */
  slim = false
  onWork?: (ms: number) => void
  /** Lets the renderer build its shaders before it steps into the light. */
  warm?: (body: THREE.Object3D) => void
  constructor() {
    this.root.visible = false
  }
  get ready() {
    return !!this.mixer && !!this.material
  }
  prepare() {
    if (this.loading || this.disposed || typeof window === 'undefined') return
    this.loading = true
    new GLTFLoader().load(
      bodyFile('skinwalker', this.slim).url,
      async (gltf) => {
        const work = new Slices(() => 14, this.onWork)
        for (const _ of this.build(gltf.scene, gltf.animations[0]!)) await work.breath(true)
        work.stop()
      },
      undefined,
      () => {
        this.disposed = true
      },
    )
  }
  bind(model: THREE.Group, clip: THREE.AnimationClip) {
    for (const _ of this.build(model, clip));
  }
  /** Every step is a piece of work short enough to share a picture with a fight. */
  private *build(model: THREE.Group, clip: THREE.AnimationClip) {
    this.body = model
    this.root.add(model)
    if (this.disposed) {
      this.dispose()
      return
    }
    // How tall it stands. Every corner has to be moved by its bones to know, so not all of them at once.
    let top = -Infinity,
      foot = Infinity
    const meshes: THREE.Mesh[] = []
    model.updateWorldMatrix(false, true)
    model.traverse((o) => {
      if (o instanceof THREE.Mesh) meshes.push(o)
    })
    for (const mesh of meshes)
      for (let i = 0; i < mesh.geometry.attributes.position!.count; i++) {
        if (i % 1200 === 1199) yield
        const { y } = mesh.getVertexPosition(i, this.axis).applyMatrix4(mesh.matrixWorld)
        top = Math.max(top, y)
        foot = Math.min(foot, y)
      }
    const scale = 2.2 / (top - foot)
    model.scale.setScalar(scale)
    model.position.y = -foot * scale
    yield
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
      this.damage = new HunterDamage(skin)
      this.fragments.add(this.damage.root)
      yield
    }
    for (const name of names) {
      const bone = model.getObjectByName(name)!
      this.joint[name] = { bone, rest: bone.quaternion.clone(), fall: bone.quaternion.clone() }
    }
    this.mixer = new THREE.AnimationMixer(model)
    this.mixer.clipAction(clip).play()
    yield
    this.warm?.(this.root)
    yield
    this.warm?.(this.fragments)
  }
  // The GLB looks along +X. Its two sides use different bone rolls. Rotate
  // around character axes expressed in the parent's frame, never raw Euler X.
  private rotate(name: JointName, axis: THREE.Vector3, radians: number) {
    const b = this.joint[name].bone
    b.parent!.getWorldQuaternion(this.q).invert().multiply(this.root.quaternion)
    this.axis.copy(axis).applyQuaternion(this.q)
    b.quaternion.premultiply(this.rotation.setFromAxisAngle(this.axis, radians))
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
    this.force = Math.min(1.3, (0.33 + e.power / 70) * impulse)
    if (blood > 0 && !e.powerId && e.weapon !== 'enemy' && e.source !== 'level' && e.source !== 'pet') {
      this.damage?.mark(e)
      if (e.exitX !== undefined) this.damage?.mark(e, true)
    }
    return true
  }
  down(e: CombatEvent, blood: number) {
    if (!this.mixer || this.id !== e.targetId || this.generation !== e.targetGeneration) return false
    this.duration = 7
    this.age = this.lastTrail = this.lastPulse = 0
    this.side = Math.sign(e.eccentricity || e.dy) || 1
    this.fall = hunterFall(e)
    this.initialY = this.root.position.y
    this.initialTurn = this.root.rotation.y
    const [, , , travel, spin] = hunterImpulse(e)
    const pinned = this.fall === 'crush' || this.fall === 'freeze'
    this.spin = pinned ? 0.22 : spin * (0.65 + Math.min(0.69, Math.abs(e.eccentricity || 0)))
    const force = pinned ? 0 : travel * (e.zone === 'leg' ? 0.61 : 1)
    this.dx = e.dx * force
    this.dy = e.dy * force
    this.root.position.x = e.x
    this.root.position.z = e.y
    this.root.updateMatrixWorld(true)
    for (const key of names) this.joint[key].fall.copy(this.joint[key].bone.quaternion)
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
    trace: (x: number, z: number, y: number, kind: 'trail' | 'pulse' | 'smoke') => void,
  ) {
    this.root.visible = false
    this.fragments.visible = false
    if (!this.duration || !this.material) return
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
    const kneel = this.fall === 'kneel' ? smooth(a, 0, 0.24) * (1 - f) : 0
    const sliding = (1 - Math.exp(-a * 3.6)) / 3.6
    this.root.visible = true
    this.root.position.x += this.dx * dt * Math.exp(-a * 3.6)
    this.root.position.z += this.dy * dt * Math.exp(-a * 3.6)
    this.root.position.y =
      this.initialY * (1 - f) -
      0.32 * kneel +
      flight +
      f * (crush ? 0 : 0.23) -
      Math.max(0, a - this.duration + 0.4) * 3
    this.root.rotation.set(
      this.side * f * (this.fall === 'slice' ? 1.48 : 0.48),
      this.initialTurn + this.side * sliding * this.spin,
      crush ? 0 : f * (this.fall === 'snap' ? 1.56 : this.fall === 'slice' ? -0.26 : -1.38),
      'YXZ',
    )
    this.root.scale.y = crush ? 1 - 0.91 * smooth(a, 0, 0.16) : 1
    for (const key of names) this.joint[key].bone.quaternion.copy(this.joint[key].fall)
    this.rotate('spine', zAxis, (blast ? 0.46 : shock ? 0.25 : -0.67) * fold)
    this.rotate('head', zAxis, (this.fall === 'snap' ? 0.98 : -0.5) * fold)
    this.rotate('chest', yAxis, this.side * 0.42 * f)
    this.rotate('thigh_l', zAxis, 0.78 * fold + kneel * 0.65)
    this.rotate('shin_l', zAxis, -1.05 * fold - kneel * 0.77)
    this.rotate('shin_r', zAxis, -0.65 * f)
    this.rotate('upper_arm_l', xAxis, -0.54 * fold)
    this.rotate('upper_arm_r', xAxis, 0.38 * f)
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
    if (blood && this.pulseJoint && a > this.lastPulse + 0.19 && a < 1) {
      this.lastPulse = a
      this.joint[this.pulseJoint].bone.getWorldPosition(this.neck)
      trace(this.neck.x, this.neck.z, Math.max(0.13, this.neck.y), 'pulse')
    }
  }
  draw(e: Enemy, yaw: number, dt: number, blood: number) {
    if (!this.mixer || !this.material) return false
    const fresh = this.id !== e.id || this.generation !== e.generation
    if (fresh) {
      this.damage?.reset()
      this.id = e.id
      this.generation = e.generation
      this.speed = this.woundTime = this.torn = this.duration = this.step = this.windLength = 0
      this.yaw = yaw
      this.material.color.setScalar(1)
    }
    this.windLength = e.telegraph > 0 ? Math.max(this.windLength, e.telegraph) : 0
    const wind = this.windLength ? 1 - e.telegraph / this.windLength : 0
    const raking = !!(e.swiping || e.followThrough)
    const overhead = raking && e.rakeStyle === 2 && !e.torn
    const reverse = e.rakeStyle === 1
    // Time relative to contact, on the same clock through anticipation, the
    // active stroke and recovery. No instantaneous swap between extreme poses.
    const impact = e.followThrough ? Math.max(0, claw.recovery - e.followThrough) : -e.telegraph
    const release = raking ? smooth(impact, overhead ? -0.29 : -0.21, 0.075) : 0
    const settle = 1 - smooth(impact, 0.085, claw.recovery)
    const load = raking
      ? (e.telegraph ? smooth(wind, 0, 0.56) : 1) * (1 - release)
      : e.telegraph > 0 ? smooth(wind, 0, 0.66) * (1 - smooth(wind, 0.73, 1)) : 0
    const sweep = release * settle
    const brace = load + sweep
    const jump = e.chargeTime ? Math.sin(Math.PI * THREE.MathUtils.clamp(e.chargeTime / 0.46, 0, 1)) : 0
    const low = !e.limping && e.health < e.maxHealth * 0.29
    const side = e.torn ? -e.torn : reverse ? -1 : 1
    const travel = fresh ? 0 : Math.hypot(e.x - this.lastX, e.y - this.lastZ)
    this.lastX = e.x
    this.lastZ = e.y
    const pace =
      !e.telegraph && !e.chargeTime && !e.followThrough ? Math.min(1, travel / Math.max(0.001, dt * 2.35)) : 0
    this.speed = THREE.MathUtils.damp(this.speed, pace, 16, dt)
    this.step += Math.min(travel, 0.23) * 3.75 * this.speed
    this.phase += dt
    const stride = Math.sin(this.step) * this.speed
    const turn = yaw - this.yaw
    this.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * (e.telegraph ? 24 : 13)))
    this.woundTime = Math.max(0, this.woundTime - dt)
    const kick = this.force * Math.sin(Math.PI * (this.woundTime / this.recovery) ** 3)
    const buckle = this.zone === 'leg' ? kick * 0.19 : 0
    this.root.visible = true
    const dip = (overhead ? 0.19 : 0.055) * sweep + (reverse ? 0.087 : 0.043) * load
    const lunge = (overhead ? 0.27 : reverse ? 0.16 : 0.21) * sweep - 0.065 * load
    this.root.position.set(e.x + Math.sin(this.yaw)*lunge, e.z + Math.abs(stride) * 0.042 + jump * 0.48 - buckle - dip, e.y + Math.cos(this.yaw)*lunge)
    this.root.rotation.set(0, this.yaw - Math.PI / 2, 0, 'YXZ')
    this.root.scale.y = 1
    for (const key of names) this.joint[key].bone.quaternion.copy(this.joint[key].rest)
    this.mixer.update(dt)
    for (const key of names) this.joint[key].rest.copy(this.joint[key].bone.quaternion)
    this.rotate('spine', zAxis, -0.14 * this.speed - 0.17 * load - 0.45 * jump + kick * 0.19)
    if (low) this.rotate('spine', zAxis, -0.32 * this.speed)
    if (overhead) this.rotate('spine', zAxis, 0.39 * load - 0.56 * sweep)
    else if (raking) this.rotate('spine', zAxis, reverse ? -0.34 * load + 0.22 * sweep : -0.21 * sweep)
    this.rotate(
      'chest',
      yAxis,
      0.16 * stride +
        (raking && !overhead ? side * (reverse ? 0.78 * load - 0.44 * sweep : 0.55 * load - 0.73 * sweep) : 0) +
        this.side * this.twist * kick * (this.zone === 'arm' ? 0.73 : 0.33),
    )
    this.rotate('head', zAxis, 0.18 * this.speed + 0.21 * load + kick * (this.zone === 'head' ? 0.66 : 0.17))
    this.rotate('neck', yAxis, 0.1 * Math.sin(this.phase * 3) + this.side * kick * 0.2)
    this.rotate('jaw', zAxis, -0.44 * (load + jump + sweep))
    for (let i = 0; i < 2; i++) {
      const sign = i === 0 ? -1 : 1
      const leg = sign * stride * (e.limping && i === 0 ? 0.22 : 0.59)
      const clawing = raking && (overhead || sign === side)
      if (clawing && reverse && !overhead)
        this.rotate(i ? 'upper_arm_r' : 'upper_arm_l', zAxis, -0.42 * load + 0.71 * sweep)
      if (overhead) this.rotate(i ? 'upper_arm_r' : 'upper_arm_l', zAxis, 1.4 * load - 0.65 * sweep)
      if (low && !raking) this.rotate(i ? 'upper_arm_r' : 'upper_arm_l', zAxis, -0.36 * sign * stride)
      this.rotate(i ? 'thigh_r' : 'thigh_l', zAxis, leg + 0.27 * load + dip * 2.45 + sign * side * brace * 0.13 + jump * sign * 0.48 + buckle)
      this.rotate(i ? 'shin_r' : 'shin_l', zAxis, -Math.max(0, leg) * 0.75 - load * 0.36 - dip * 3.67 - jump * 0.38 - buckle * 2)
      this.rotate(
        i ? 'upper_arm_r' : 'upper_arm_l',
        xAxis,
        sign * (0.69 - 0.34 * jump - (clawing ? 0.68 * load + 0.43 * sweep : 0)),
      )
      this.rotate(
        i ? 'upper_arm_r' : 'upper_arm_l',
        yAxis,
        sign *
          (0.39 -
            0.34 * sign * stride +
            0.88 * jump +
            (clawing ? 1.32 * sweep - 0.83 * load : 0) +
            (this.zone === 'arm' ? kick * 0.6 : 0)),
      )
      this.rotate(i ? 'forearm_r' : 'forearm_l', zAxis, 0.33 + (clawing ? 0.66 : 0.16) * load - 0.21 * sweep + 0.36 * jump)
    }
    this.material.emissive.setHex(e.statusTime > 0 && e.statusElement === 'electric' ? 0x6daaff : 0xff4924)
    this.material.emissiveIntensity = 0.045 + kick * 0.65 + load * 0.32 + e.flash * 0.8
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
    this.mixer?.stopAllAction()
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
