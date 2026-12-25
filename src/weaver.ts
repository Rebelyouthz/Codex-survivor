import * as T from 'three'
import { WeaverGait } from './weaverGait.ts'
import { WeaverBatch } from './weaverBatch.ts'
import { indices, vertices, packed } from './weaverMesh.ts'
import { mediaFile } from './media.ts'
import type { CombatEvent, Enemy } from './combat.ts'
import { foeSize, groundContact, launchSpeed, type FallenActor } from './foes.ts'

/** Geometry and coarse albedo travel with the game. A slow texture download
 * must never replace a visible opponent with a different species. */
function makeBatch(capacity: number) {
  const raw = atob(packed)
  const data = new ArrayBuffer(raw.length)
  const bytes = new Uint8Array(data)
  for (let i = 0; i < bytes.length; i++) bytes[i] = raw.charCodeAt(i)
  const g = new T.BufferGeometry()
  g.setIndex(new T.BufferAttribute(new Uint16Array(data, 0, indices), 1))
  let at = indices * 2
  const p = new Int16Array(data, at, vertices * 3)
  g.setAttribute(
    'position',
    new T.BufferAttribute(
      Float32Array.from(p, (v) => v / 14000),
      3,
    ),
  )
  at += vertices * 6
  g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(data, at, vertices * 2), 2, true))
  at += vertices * 4
  g.setAttribute('normal', new T.BufferAttribute(new Int8Array(data, at, vertices * 3), 3, true))
  at += vertices * 3
  g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(data, at, vertices * 4), 4))
  at += vertices * 4
  g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(data, at, vertices * 4), 4, true))
  at += vertices * 4
  const color = new Uint8Array(data, at, vertices * 3)
  for (let i = 0; i < color.length; i++) color[i] = Math.round(255 * (color[i] / 255) ** 2.2)
  g.setAttribute('color', new T.BufferAttribute(color, 3, true))

  const batch = new WeaverBatch(g, new T.Texture(), capacity)
  const mat = batch.mesh.material
  mat.map!.dispose()
  mat.map = null
  mat.vertexColors = true
  if (typeof document !== 'undefined' && typeof Image !== 'undefined') {
    let disposed = false
    mat.addEventListener('dispose', () => {
      disposed = true
    })
    new T.TextureLoader().load(mediaFile('barrow-weaver.webp'), (map) => {
      if (disposed) return map.dispose()
      map.colorSpace = T.SRGBColorSpace
      map.flipY = false
      mat.map = map
      mat.vertexColors = false
      mat.needsUpdate = true
    })
  }
  return batch
}

export function isWeaver(e: Enemy) {
  return e.kind === 'ram' && !e.breed && !e.guise && !e.hunter
}
export function weaverEvent(e: CombatEvent) {
  return e.enemyKind === 'ram' && !e.breed && !e.guise && !e.hunter
}

const { smoothstep, lerp } = T.MathUtils
const rest = WeaverGait.rest
const bind = [
  new T.Vector3(0, 0.62, 0),
  new T.Vector3(0, 0.8032, 0.2146),
  new T.Vector3(0, 1.383, 0.1458),
  new T.Vector3(0, 0.6371, -0.2491),
]
for (const s of [-1, 1]) {
  bind.push(
    new T.Vector3(s * 0.212, 1.229, 0.1696),
    new T.Vector3(s * 0.5247, 1.1535, 0.1934),
    new T.Vector3(s * 0.6996, 1.1294, 0.2676),
  )
}
const axes: T.Vector3[] = []
for (const l of rest.legs) {
  bind.push(l.hip, l.knee)
  axes.push(l.knee.clone().sub(l.hip).normalize(), l.foot.clone().sub(l.knee).normalize())
}

// Scratch is shared by the sequential solves. Each actor keeps only its last
// pose for wound anchors and for the hand-off to a falling body.
const unit = new T.Vector3(1, 1, 1)
const q = new T.Quaternion(),
  euler = new T.Euler(0, 0, 0, 'YXZ')
const a = new T.Vector3(),
  b = new T.Vector3(),
  v = new T.Vector3(),
  chest = new T.Matrix4()
const base = new T.Matrix4(),
  local = new T.Matrix4()
function bone(out: T.Matrix4, parent: T.Matrix4, pivot: T.Vector3, x: number, y: number, z: number) {
  local.makeRotationFromEuler(euler.set(x, y, z))
  local.setPosition(v.copy(pivot).applyMatrix4(local).negate().add(pivot))
  out.multiplyMatrices(parent, local)
}
function segment(out: T.Matrix4, n: number, from: T.Vector3, to: T.Vector3) {
  q.setFromUnitVectors(axes[n], v.subVectors(to, from).normalize())
  local.makeRotationFromQuaternion(q)
  local.setPosition(
    v
      .copy(bind[10 + n])
      .applyQuaternion(q)
      .negate()
      .add(from),
  )
  out.multiplyMatrices(base, local)
}

export class WeaverPose {
  readonly gait: WeaverGait
  readonly joints = bind.map(() => new T.Matrix4())
  readonly tint = new T.Color(0)
  yaw = 0
  generation = -1
  private age = 0
  private brace = 0
  private thrust = 0
  private blow = 1
  private hitId = -1
  private recoil = 0
  private torque = 0
  private offset: number
  private settled = false

  constructor(slot: number) {
    this.gait = new WeaverGait(slot)
    this.offset = slot * 2.39996
  }

  hit(event: CombatEvent) {
    this.hitId = event.targetGeneration ?? -1
    this.blow = 0
    this.torque = event.eccentricity || event.dx * Math.cos(this.yaw) - event.dy * Math.sin(this.yaw) || 0.4
    this.recoil =
      event.weapon === 'shotgun' ? 0.6 : event.weapon === 'katana' ? 0.4 : event.zone === 'head' ? 0.32 : 0.18
  }

  live(enemy: Enemy, yaw: number, dt: number) {
    const size = foeSize(enemy)
    if (enemy.generation !== this.generation) {
      this.yaw = yaw
      this.generation = enemy.generation
      this.age = this.thrust = 0
      this.brace = enemy.telegraph ? 1 - smoothstep(enemy.telegraph, 0.04, 0.65) : 0
      if (this.hitId !== enemy.generation) this.blow = 1
    }
    const turn = yaw - this.yaw
    this.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * (enemy.telegraph ? 21 : 11)))
    this.gait.update(enemy.generation, enemy.x, enemy.y, this.yaw, size, dt, enemy.telegraph, enemy.chargeTime)
    this.settled = false
    this.age += dt
    this.blow += dt
    const warn = enemy.telegraph ? 1 - smoothstep(enemy.telegraph, 0.04, 0.65) : 0
    this.brace += (warn - this.brace) * (1 - Math.exp(-dt * 22))
    this.thrust += ((enemy.chargeTime ? 1 : 0) - this.thrust) * (1 - Math.exp(-dt * (enemy.chargeTime ? 35 : 10)))
    const pain =
      this.hitId === enemy.generation && this.blow < 0.34
        ? this.recoil * Math.sin(this.blow * 17) * (1 - smoothstep(this.blow, 0.05, 0.34))
        : 0
    this.tint.setRGB(0.13 * this.brace + 0.34 * Math.abs(pain), 0.032 * this.brace, 0)
    if (enemy.held) this.tint.setRGB(-0.45, 0.18, 0.29)
    else if (enemy.statusTime > 0) {
      if (enemy.statusElement === 'electric') this.tint.setRGB(-0.31, 0.09, 0.26)
      if (enemy.statusElement === 'poison') this.tint.g += 0.11
      if (enemy.statusElement === 'fire') this.tint.r += 0.2
    }
    base.makeRotationY(this.yaw).scale(v.setScalar(size)).setPosition(enemy.x, enemy.z, enemy.y)
    this.solve(pain, 0, 0, 0)
  }

  private solve(pain: number, fold: number, lean: number, twitch: number) {
    const { gait, joints, thrust, brace } = this
    const awake = 1 - fold
    const breath = Math.sin(this.age * 3.8 + this.offset) * awake
    const roll = gait.roll * awake + lean
    const pitch = gait.pitch * awake - 0.08 * fold
    local.makeRotationFromEuler(euler.set(pitch, 0, roll))
    local.setPosition(v.copy(bind[0]).applyMatrix4(local).negate())
    local.elements[13] += lerp(gait.height, 0.245, fold)
    chest.copy(local)
    joints[0].multiplyMatrices(base, chest)
    // The abdomen trails, shoulders pull back during the warning, claws
    // swing forward on release. The neck compensates for the thorax tilt.
    bone(joints[3], joints[0], bind[3], -0.46 * pitch + 0.048 * breath, -roll * 0.34, 0)
    const twist = (0.13 * breath + brace * 0.36 - thrust * 0.16) * awake + pain * this.torque
    const dive = (0.12 + 0.33 * thrust - 0.29 * brace + 0.053 * breath) * awake - pain + fold * 1.66
    bone(joints[1], joints[0], bind[1], dive, twist, -0.42 * roll + twitch)
    bone(joints[2], joints[1], bind[2], -0.65 * (pitch + dive) + 1.23 * fold - pain * 0.3, -0.84 * twist, twitch)
    for (let i = 0; i < 2; i++) {
      const n = 4 + 3 * i,
        side = 2 * i - 1
      const drive = thrust * (0.93 + 0.07 * side) * awake
      bone(
        joints[n],
        joints[1],
        bind[n],
        -0.46 * drive,
        -side * (0.19 + drive * 1.06 - brace * 0.56),
        side * (-0.91 + 0.83 * brace + 1.15 * drive + 0.11 * side * breath - pain + 0.36 * fold + twitch),
      )
      bone(
        joints[n + 1],
        joints[n],
        bind[n + 1],
        0,
        -side * (0.68 - 0.54 * drive + 0.45 * fold),
        side * (0.27 + 0.3 * brace),
      )
      bone(
        joints[n + 2],
        joints[n + 1],
        bind[n + 2],
        0.26 + brace * 0.36,
        side * 0.24,
        side * (0.17 * breath - 0.3 * drive),
      )
    }
    for (let i = 0; i < 8; i++) {
      const leg = gait.legs[i],
        n = 2 * i
      if (!fold) {
        segment(joints[10 + n], n, leg.hip, leg.knee)
        segment(joints[11 + n], n + 1, leg.knee, leg.foot)
      } else {
        const side = i < 4 ? -1 : 1
        // A struck spider loses leg pressure. Fold the long shins
        // inwards from the knees while keeping both bones at bind length.
        a.copy(rest.legs[i].hip).applyMatrix4(chest)
        b.subVectors(leg.knee, leg.hip)
        b.lerp(v.set(side * 0.65, 0.13 + twitch, leg.hip.z * 0.93), fold)
        b.setLength(leg.upper).add(a)
        segment(joints[10 + n], n, a, b)
        a.subVectors(leg.foot, leg.knee)
        a.lerp(v.set(-side * 0.83, -0.25, leg.hip.z * 1.25), fold)
        a.setLength(leg.lower).add(b)
        // The foot reaches the floor before a bent knee can finish
        // falling. Slide the tip inward along the surface after contact.
        if (a.y < 0 && b.y < leg.lower) {
          a.sub(b)
            .setY(0)
            .setLength(Math.sqrt(leg.lower ** 2 - b.y ** 2))
            .add(b)
            .setY(0)
        }
        segment(joints[11 + n], n + 1, b, a)
      }
    }
  }

  fall(body: FallenActor) {
    if (this.settled && body.life >= 0.4) return
    this.settled = body.age > 2.1
    const { age, pose } = body
    const frozen = pose === 'freeze',
      electric = pose === 'shock'
    const slash = pose === 'sweep' || pose === 'cleave'
    const drop = smoothstep(age, frozen ? 0.31 : electric ? 0.22 : 0, Math.max(0.36, groundContact(body) + 0.11))
    const spin = (body.turn ?? 0) * (1 - (1 - Math.min(1, age / 0.71)) ** 2)
    const burning = pose === 'burn' || pose === 'flail'
    const shake = (electric ? Math.sin(age * 72) * 0.17 : burning ? Math.sin(age * 26) * 0.28 : 0) * (1 - drop)
    const side = (body.seed ?? 0) % 2 ? 1 : -1
    const impulse = Math.sin(drop * Math.PI)
    const lean = side * (slash ? 0.84 : pose === 'slam' ? 0.27 : frozen ? 0.13 : 0.51) * impulse
    const lift = Math.max(0, body.z + age * (launchSpeed(body) - 9 * age))
    base
      .makeRotationY(this.yaw + spin)
      .scale(v.setScalar(body.size * Math.min(1, body.life * 2.6)))
      .setPosition(body.x, lift, body.y)
    this.tint.setRGB(-0.58 * drop, 0, 0)
    if (frozen) this.tint.setRGB(-0.3, 0.25, 0.46)
    if (pose === 'burn') this.tint.r += 0.52 * (1 - drop)
    if (electric) this.tint.b += Math.abs(shake) * 2
    const arch = pose === 'slam' || pose === 'flip' ? 0.75 : burning ? 0.48 : frozen ? 0 : 0.17
    this.solve(arch * impulse, drop, lean, shake)
  }
}

/** A fallen spider owns the gait it died in. Swap the slot instead of
 * copying eight anchors, or letting a respawn drag the corpse around. */
export class Weavers {
  readonly batch: WeaverBatch
  private readonly liveSlots: (WeaverPose | undefined)[] = []
  private readonly bodies: (WeaverPose | undefined)[] = []
  constructor(capacity: number) {
    this.batch = makeBatch(capacity)
  }

  private at(id: number) {
    return (this.liveSlots[id] ??= new WeaverPose(id))
  }

  live(enemy: Enemy, yaw: number, dt: number) {
    const pose = this.at(enemy.id)
    pose.live(enemy, yaw, dt)
    this.batch.add(pose.joints, pose.tint)
  }

  hit(event: CombatEvent) {
    if (event.targetId !== undefined) this.at(event.targetId).hit(event)
  }

  capture(body: FallenActor, event: CombatEvent) {
    const id = event.targetId ?? 0
    const pose = this.at(id)
    this.liveSlots[id] = this.bodies[body.slot]
    this.bodies[body.slot] = pose
    if (pose.generation !== event.targetGeneration) {
      this.bodies[body.slot] = new WeaverPose(id)
      this.bodies[body.slot]!.yaw = body.facing ?? 0
    }
    const spare = this.liveSlots[id]
    if (spare) {
      spare.generation = -1
      spare.gait.clear()
    }
  }

  fallen(body: FallenActor) {
    const pose = this.bodies[body.slot]!
    pose.fall(body)
    this.batch.add(pose.joints, pose.tint)
  }

  contact(e: Enemy, point: T.Vector3) {
    const pose = this.liveSlots[e.id]
    if (!pose || pose.generation !== e.generation) return point.set(e.x, e.z + 0.94, e.y)
    const x = point.x,
      side = x < 0 ? 0 : 1,
      front = Math.sign(point.z)
    if (point.y > 1.45) return point.set(x * 0.52, 1.52, 0.16 + front * 0.097).applyMatrix4(pose.joints[2])
    if (point.y < 0.65) {
      const i = 4 * side + (front > 0 ? 0 : 2)
      const leg = rest.legs[i]
      return point.lerpVectors(leg.foot, leg.knee, 0.47).applyMatrix4(pose.joints[11 + 2 * i])
    }
    if (Math.abs(x) > 0.33)
      return point.set(Math.sign(x) * 0.4, 1.18, 0.2 + front * 0.06).applyMatrix4(pose.joints[4 + side * 3])
    return point.set(x * 0.57, point.y, 0.19 + front * 0.19).applyMatrix4(pose.joints[1])
  }

  clear() {
    this.batch.begin()
    this.liveSlots.length = this.bodies.length = 0
  }
}
