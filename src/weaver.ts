import { contactLight } from './impactLight.ts'
import { WeaverImpact } from './weaverImpact.ts'
import { WeaverPieces } from './weaverPieces.ts'
import * as T from 'three'
import { meleeWarning } from './lessonAttack.ts'
import { WeaverGait } from './weaverGait.ts'
import { WeaverBatch } from './weaverBatch.ts'
import { mediaFile } from './media.ts'
import type { CombatEvent, Enemy } from './combat.ts'
import { foeSize, groundContact, launchSpeed, type FallenActor } from './foes.ts'

/** Geometry and coarse albedo travel with the game. A slow texture download
 * must never replace a visible opponent with a different species. */
type Forms = typeof import('./weaverModels.ts')
function makeBatch(capacity: number, forms: Forms, heavy: boolean, maps: Promise<void>[]) {
  const { indices, vertices, packed } = heavy ? forms.boneMask : forms.silk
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
    maps.push(new Promise<void>((ready) => {
      // Give the full skin the same warm-up as the rest of the cast. A missing
      // or stalled image still has this rig's own baked colour and animation.
      const timeout = setTimeout(ready, 2500)
      const finish = () => {
        clearTimeout(timeout)
        ready()
      }
      let disposed = false
      mat.addEventListener('dispose', () => {
        disposed = true
        finish()
      })
      new T.TextureLoader().load(mediaFile(heavy ? 'gravebinder.webp' : 'barrow-weaver.webp'), (map) => {
        if (disposed) return map.dispose()
        map.colorSpace = T.SRGBColorSpace
        map.flipY = false
        mat.map = map
        mat.vertexColors = false
        mat.needsUpdate = true
        finish()
      }, undefined, finish)
    }))
  }
  return batch
}

export { isWeaver, weaverEvent } from './weaverDamage.ts'

const raisedKnee = new T.Vector3(),
  raisedFoot = new T.Vector3()
const hammerWarning = meleeWarning(true)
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
// Both meshes use the same leg bind. Shoulder, wrist and skull pivots
// follow the broader second sculpt, in its own rest space.
const armor = [
  bind[0],
  new T.Vector3(0, 0.8027, 0.22),
  new T.Vector3(0, 1.4421, 0.1988),
  new T.Vector3(0, 0.6452, -0.273),
]
for (const s of [-1, 1])
  armor.push(
    new T.Vector3(s * 0.2349, 1.3098, 0.151),
    new T.Vector3(s * 0.5336, 1.2122, 0.1669),
    new T.Vector3(s * 0.7714, 1.0862, 0.1749),
  )
const axes: T.Vector3[] = []
for (const l of rest.legs) {
  bind.push(l.hip, l.knee)
  axes.push(l.knee.clone().sub(l.hip).normalize(), l.foot.clone().sub(l.knee).normalize())
}

// Scratch is shared by the sequential solves. Each actor keeps only its last
// pose for wound anchors and for the hand-off to a falling body.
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
  // Shortest rotation between bind and posed axes, in Rodrigues form.
  // Keep Three's stable half-turn fallback when the directions oppose.
  const axis = axes[n]
  v.subVectors(to, from).normalize()
  const cosine = axis.dot(v)
  const m = out.elements
  if (cosine < -0.99999) {
    out.makeRotationFromQuaternion(q.setFromUnitVectors(axis, v))
  } else {
    const x = axis.y * v.z - axis.z * v.y,
      y = axis.z * v.x - axis.x * v.z,
      z = axis.x * v.y - axis.y * v.x
    const k = 1 / (1 + cosine)
    m[0] = cosine + k * x * x
    m[1] = k * x * y + z
    m[2] = k * x * z - y
    m[4] = k * x * y - z
    m[5] = cosine + k * y * y
    m[6] = k * y * z + x
    m[8] = k * x * z + y
    m[9] = k * y * z - x
    m[10] = cosine + k * z * z
  }

  // Every root is a yaw, uniform scale and translation. Apply it directly
  // and pin the bind point to the joint instead of multiplying 4×4 matrices.
  const root = base.elements,
    pivot = bind[10 + n]
  const c = root[0], s = root[8], scale = root[5]
  for (let col = 0; col <= 8; col += 4) {
    const x = m[col]
    m[col] = c * x + s * m[col + 2]
    m[col + 1] *= scale
    m[col + 2] = c * m[col + 2] - s * x
  }
  m[12] = root[12] + c * from.x + s * from.z - m[0] * pivot.x - m[4] * pivot.y - m[8] * pivot.z
  m[13] = root[13] + scale * from.y - m[1] * pivot.x - m[5] * pivot.y - m[9] * pivot.z
  m[14] = root[14] + c * from.z - s * from.x - m[2] * pivot.x - m[6] * pivot.y - m[10] * pivot.z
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
  private readonly impact = new WeaverImpact()
  private offset: number
  private settled = false
  private hammer = 0
  private threat = 0
  private snap = 0
  missing = 0

  readonly heavy: boolean
  constructor(slot: number, heavy = false) {
    this.heavy = heavy
    this.gait = new WeaverGait(slot, heavy)
    this.offset = slot * 2.39996
  }

  reset() {
    this.hitId = this.generation = -1
    this.impact.clear()
    this.gait.clear()
  }

  hit(event: CombatEvent) {
    if (event.lingering) return
    if (this.hitId !== event.targetGeneration) this.impact.clear()
    this.hitId = event.targetGeneration ?? -1
    this.blow = 0
    this.pressure(event)
  }

  pressure(event: CombatEvent) {
    this.settled = false
    this.impact.read(event, this.yaw)
  }

  live(enemy: Enemy, yaw: number, dt: number) {
    const size = foeSize(enemy)
    this.missing = enemy.missingLegs ?? 0
    if (enemy.generation !== this.generation) {
      this.yaw = yaw
      this.generation = enemy.generation
      this.age = this.thrust = this.hammer = this.threat = this.snap = 0
      this.brace = enemy.telegraph ? 1 - smoothstep(enemy.telegraph, 0.04, 0.65) : 0
      if (this.hitId !== enemy.generation) this.blow = 1
    }
    if (this.heavy) {
      // The simulation lands its hit at warning zero. Start down before
      // contact, follow through below the waist, then pry the arms back up.
      if (enemy.telegraph > 0) this.hammer = (1 - enemy.telegraph / hammerWarning) * 0.48
      else if (this.hammer > 0) this.hammer = Math.min(0.94, this.hammer + dt)
    }
    // The front hooks uncurl before the strike and sweep down through
    // contact. Preserve the last posture when a hit stops the game clock.
    if (dt > 0) {
      if (this.heavy) {
        this.threat = smoothstep(this.hammer, 0, 0.255) * (1 - smoothstep(this.hammer, 0.36, 0.5))
        this.snap = smoothstep(this.hammer, 0.36, 0.5) * (1 - smoothstep(this.hammer, 0.56, 0.84))
      } else {
        const wind = enemy.telegraph ? 1 - smoothstep(enemy.telegraph, 0.24, 0.65) : 0
        this.threat += (wind - this.threat) * (1 - Math.exp(-dt * (wind ? 21 : 29)))
        this.snap += ((enemy.chargeTime ? 1 : 0) - this.snap) * (1 - Math.exp(-dt * (enemy.chargeTime ? 31 : 14)))
      }
    }
    const turn = yaw - this.yaw
    this.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * (enemy.telegraph ? 21 : 11)))
    this.settled = false
    this.age += dt
    this.blow += dt
    const impact = this.impact
    impact.sample(this.hitId === enemy.generation ? this.blow : 1, this.heavy)
    this.gait.update(enemy.generation, enemy.x, enemy.y, this.yaw, size, dt, enemy.telegraph,
      enemy.chargeTime, this.missing, impact.roll)
    const warn = enemy.telegraph ? 1 - smoothstep(enemy.telegraph, 0.04, 0.65) : 0
    this.brace += (warn - this.brace) * (1 - Math.exp(-dt * 22))
    this.thrust += ((enemy.chargeTime ? 1 : 0) - this.thrust) * (1 - Math.exp(-dt * (enemy.chargeTime ? 35 : 10)))
    this.tint.setRGB(0.052 * this.brace + 0.075 * contactLight(enemy.flash), 0.012 * this.brace, 0)
    if (enemy.held) this.tint.setRGB(-0.45, 0.18, 0.29)
    else if (enemy.statusTime > 0) {
      if (enemy.statusElement === 'electric') this.tint.setRGB(-0.31, 0.09, 0.26)
      if (enemy.statusElement === 'poison') this.tint.g += 0.11
      if (enemy.statusElement === 'fire') this.tint.r += 0.2
    }
    base.makeRotationY(this.yaw).scale(v.setScalar(size)).setPosition(enemy.x, enemy.z, enemy.y)
    this.solve(impact.pain, 0, 0, impact.tremor, impact.turn)
  }

  private solve(pain: number, fold: number, lean: number, twitch: number, turn: number) {
    const { gait, joints } = this
    const awake = 1 - fold
    const breath = Math.sin(this.age * 3.8 + this.offset) * awake
    const roll = gait.loadedRoll * awake + lean
    const pitch = gait.pitch * awake - 0.08 * fold
    local.makeRotationFromEuler(euler.set(pitch, 0, roll))
    local.setPosition(v.copy(bind[0]).applyMatrix4(local).negate())
    local.elements[13] += lerp(gait.loadedHeight, 0.245, fold)
    chest.copy(local)
    joints[0].multiplyMatrices(base, chest)
    if (this.heavy) this.hammerfall(awake, pain, lean + this.impact.roll * awake, twitch, turn)
    else this.rush(awake, pain, roll, pitch, breath, twitch, turn)
    this.legs(fold, twitch)
  }

  private hammerfall(awake: number, pain: number, lean: number, twitch: number, turn: number) {
    const { joints, hammer: t, gait } = this
    const lift = smoothstep(t, 0, 0.33) * (1 - smoothstep(t, 0.369, 0.493)) * awake
    const crush = smoothstep(t, 0.368, 0.505) * (1 - smoothstep(t, 0.57, 0.94)) * awake
    const rock = Math.sin(this.age * 2.46 + this.offset) * awake
    const fold = 1 - awake
    const dip = (0.25 + 0.064 * rock - 0.5 * lift + 0.71 * crush) * awake - pain + fold * 1.38
    const twist = 0.08 * rock + gait.roll * awake - 0.35 * lift + 0.21 * crush - turn
    bone(joints[3], joints[0], armor[3], 0.24 * lift - 0.17 * crush - 0.12 * fold, -0.12 * rock, twitch)
    bone(joints[1], joints[0], armor[1], dip, twist, -0.46 * lean + twitch)
    bone(joints[2], joints[1], armor[2], -0.54 * dip + 0.14 * crush + fold, -0.72 * twist, -0.13 * rock)
    for (let i = 0; i < 2; i++) {
      const n = 4 + 3 * i,
        side = 2 * i - 1
      const cock = lift * (1 + side * 0.048)
      const reach = 0.54 + 0.4 * cock + 0.7 * crush - 0.23 * fold
      bone(
        joints[n],
        joints[1],
        armor[n],
        -0.55 * cock - 0.32 * crush,
        -side * reach,
        side * (-0.38 + cock * 1.33 + crush * 0.45 + 0.14 * side * rock - pain + 0.56 * fold),
      )
      bone(
        joints[n + 1],
        joints[n],
        armor[n + 1],
        -0.22 * cock,
        -side * (0.89 - 0.56 * crush),
        side * (0.37 + 0.48 * cock - 0.44 * crush - 0.68 * fold),
      )
      bone(joints[n + 2], joints[n + 1], armor[n + 2], 0.37 + 0.39 * crush, 0.18 * side, side * (0.2 * rock + twitch))
    }
  }

  private rush(awake: number, pain: number, roll: number, pitch: number, breath: number, twitch: number, turn: number) {
    const { joints, thrust, brace } = this
    const fold = 1 - awake
    // The abdomen trails, shoulders pull back during the warning, claws
    // swing forward on release. The neck compensates for the thorax tilt.
    bone(joints[3], joints[0], bind[3], -0.46 * pitch + 0.048 * breath, -roll * 0.34, 0)
    const twist = (0.13 * breath + brace * 0.36 - thrust * 0.16) * awake + turn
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
  }

  private legs(fold: number, twitch: number) {
    const { joints, gait } = this
    for (let i = 0; i < 8; i++) {
      const leg = gait.legs[i],
        n = 2 * i
      const side = i < 4 ? -1 : 1
      if (this.missing & (1 << i)) {
        // Keep the blended socket attached. Both joints retract to the
        // same point, including in the shadow pass and on the fallen rig.
        a.copy(rest.legs[i].hip).applyMatrix4(chest)
        local.makeScale(0.047, 0.047, 0.047).setPosition(a.addScaledVector(rest.legs[i].hip, -0.047))
        joints[10 + n].multiplyMatrices(base, local)
        joints[11 + n].copy(joints[10 + n])
        continue
      }
      let knee = leg.knee,
        foot = leg.foot
      if ((i & 3) === 0 && this.threat + this.snap > 0.0001) {
        const lure = this.threat * (1 - fold)
        const rake = this.snap * (1 - fold)
        const tremor = Math.sin(this.age * (this.heavy ? 19 : 29) + side + this.offset) * 0.053
        raisedKnee
          .subVectors(knee, leg.hip)
          .lerp(v.set(side * (this.heavy ? 0.69 : 0.53), 0.94, 0.29 + tremor), lure)
          .lerp(v.set(side * 0.47, 0.27, 0.91), rake)
          .setLength(leg.upper)
          .add(leg.hip)
        raisedFoot
          .subVectors(foot, leg.knee)
          .lerp(v.set(side * (this.heavy ? 0.21 : -0.22), 0.86 + tremor, 0.68), lure)
          .lerp(v.set(-side * 0.26, this.heavy ? -0.93 : -0.29, 0.84), rake)
          .setLength(leg.lower)
          .add(raisedKnee)
        knee = raisedKnee
        foot = raisedFoot
      }
      if (!fold) {
        segment(joints[10 + n], n, leg.hip, knee)
        segment(joints[11 + n], n + 1, knee, foot)
      } else {
        // A struck spider loses leg pressure. Fold the long shins
        // inwards from the knees while keeping both bones at bind length.
        a.copy(rest.legs[i].hip).applyMatrix4(chest)
        b.subVectors(knee, leg.hip)
        // Pressure fails at the struck socket first. Each row on the
        // opposite side holds for a little longer, then folds in sequence.
        const row = i & 3
        const lag = this.impact.shape.stagger * ((side === this.impact.side ? 0 : .49) +
          .17 * Math.abs(this.impact.row - row)) + (this.heavy ? row * .055 : 0)
        const curl = smoothstep(fold, lag, 1)
        // Leave the impulse visible at rest. The loaded side buckles
        // close to the carapace while the opposite legs skid away. Bias
        // the shin tips along the sweep, never scale the bones.
        const { shape, trace, weight, side: struck } = this.impact
        const localLoad = side * struck / (1 + .38 * Math.abs(this.impact.row - row))
        const buckle = localLoad * Math.min(1.3, weight) * (.06 + .2 * shape.bank + .053 * trace.turn)
        const sweep = trace.turn * (.09 + .24 * shape.bank) * struck
        const spread = .45 * shape.drive * localLoad
        if (this.heavy) b.lerp(v.set(side * .78, .045 + twitch + buckle, leg.hip.z * (1.56 + spread)), curl)
        else b.lerp(v.set(side * .65, .13 + twitch + buckle, leg.hip.z * (.93 + spread)), curl)
        b.setLength(leg.upper).add(a)
        segment(joints[10 + n], n, a, b)
        a.subVectors(foot, knee)
        if (this.heavy) a.lerp(v.set(side * (.63 - buckle), -.40 - buckle, leg.hip.z * 1.65 + sweep), curl)
        else a.lerp(v.set(-side * (.83 + buckle), -.37 - buckle, leg.hip.z * 1.25 + sweep), curl)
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
    this.gait.wound(this.missing)
    this.settled = body.age > 2.1
    const { age, pose } = body
    const frozen = pose === 'freeze',
      electric = pose === 'shock'
    const slash = pose === 'sweep' || pose === 'cleave'
    const { shape, side, weight, trace, shock, twist, cadence } = this.impact
    // Keep the landing tied to the simulation even when a large load
    // delays the brace, so dust and the folded silhouette meet the ground.
    const end = Math.max(.36, groundContact(body) + .11)
    const start = frozen ? .31 : electric ? .13 + .09 * shock : .26 * trace.delay * shape.seconds * cadence
    const drop = smoothstep(age, start, end)
    const spin = (body.turn ?? 0) * (1 - (1 - Math.min(1, age / 0.71)) ** 2)
    const burning = pose === 'burn' || pose === 'flail'
    const shake = (electric || shock > .3 ? Math.sin(age * (shock === 1 ? 76 : 53)) * (.08 + .1 * shock)
      : burning ? Math.sin(age * 26) * 0.22 : 0) * (1 - drop)
    const impulse = Math.sin(drop * Math.PI)
    const force = Math.min(1.24, weight * (.67 + .33 * trace.drive))
    const lean = -side * (frozen ? .13 : (slash ? .42 : pose === 'slam' ? .15 : .24) + .67 * shape.bank) *
      impulse * force * (.79 + .38 * trace.turn)
    const lift = Math.max(0, body.z + age * (launchSpeed(body) - 9 * age))
    base
      .makeRotationY(this.yaw + spin + (.16 + .26 * shape.bank) * twist * trace.turn * force * impulse)
      .scale(v.setScalar(body.size * Math.min(1, body.life * 2.6)))
      .setPosition(body.x, lift, body.y)
    this.tint.setRGB(-0.58 * drop, 0, 0)
    if (frozen) this.tint.setRGB(-0.3, 0.25, 0.46)
    if (pose === 'burn') this.tint.r += 0.52 * (1 - drop)
    if (electric) this.tint.b += Math.abs(shake) * 2
    const arch = frozen ? 0 : (pose === 'slam' || pose === 'flip' ? .75 : burning ? .25 : 0) +
      shape.drive * (.61 + .39 * trace.pitch) * force
    const carry = 1 - smoothstep(age, 0, .105)
    const release = this.impact.pain * carry
    const tremor = this.impact.tremor * carry
    const snap = (this.heavy ? .59 : 1) * arch * impulse
    const turn = this.impact.turn * carry + snap * this.impact.torque
    this.solve(release + snap, drop, this.heavy ? .66 * lean - side * .11 * drop : lean,
      tremor + shake * (this.heavy ? .62 : 1), turn)
  }
}

/** A fallen spider owns the gait it died in. Swap the slot instead of
 * copying eight anchors, or letting a respawn drag the corpse around. */
export class Weavers {
  readonly ready: Promise<void>
  readonly pieces = new WeaverPieces()
  readonly batch: WeaverBatch
  readonly heavies: WeaverBatch
  private readonly liveSlots: (WeaverPose | undefined)[] = []
  private readonly bodies: (WeaverPose | undefined)[] = []
  constructor(capacity: number, forms: Forms) {
    const maps: Promise<void>[] = []
    this.batch = makeBatch(capacity, forms, false, maps)
    this.heavies = makeBatch(capacity, forms, true, maps)
    this.ready = Promise.all(maps).then(() => undefined)
    this.heavies.mesh.name = 'Gravebinders'
  }

  private at(id: number, heavy: boolean) {
    const pose = this.liveSlots[id]
    if (pose?.heavy === heavy) return pose
    return (this.liveSlots[id] = new WeaverPose(id, heavy))
  }

  live(enemy: Enemy, yaw: number, dt: number) {
    const pose = this.at(enemy.id, enemy.kind === 'brute')
    pose.live(enemy, yaw, dt)
    const batch = pose.heavy ? this.heavies : this.batch
    batch.add(pose.joints, pose.tint)
  }

  hit(event: CombatEvent) {
    if (event.targetId !== undefined) this.at(event.targetId, event.enemyKind === 'brute').hit(event)
  }

  legContact(event: CombatEvent) {
    if (event.targetId === undefined || event.spiderLeg === undefined) return
    const pose = this.liveSlots[event.targetId]
    if (!pose || pose.generation !== event.targetGeneration || pose.heavy !== (event.enemyKind === 'brute')) return
    const leg = rest.legs[event.spiderLeg]
    return v.lerpVectors(leg.hip, leg.knee, 0.64).applyMatrix4(pose.joints[10 + 2 * event.spiderLeg])
  }

  sever(event: CombatEvent) {
    if (event.targetId === undefined || event.spiderLeg === undefined) return
    const pose = this.liveSlots[event.targetId]
    if (!pose || pose.generation !== event.targetGeneration || pose.heavy !== (event.enemyKind === 'brute')) return
    const batch = pose.heavy ? this.heavies : this.batch
    return this.pieces.release(batch.mesh, pose.joints, event)
  }

  capture(body: FallenActor, event: CombatEvent) {
    const id = event.targetId ?? 0
    const pose = this.at(id, event.enemyKind === 'brute')
    this.liveSlots[id] = this.bodies[body.slot]
    this.bodies[body.slot] = pose
    if (pose.generation !== event.targetGeneration) {
      this.bodies[body.slot] = new WeaverPose(id, pose.heavy)
      this.bodies[body.slot]!.yaw = body.facing ?? 0
    }
    this.bodies[body.slot]!.pressure(event)
    this.bodies[body.slot]!.missing = event.missingLegs ?? pose.missing
    const spare = this.liveSlots[id]
    if (spare) {
      spare.reset()
    }
  }

  fallen(body: FallenActor) {
    const pose = this.bodies[body.slot]!
    pose.fall(body)
    const batch = pose.heavy ? this.heavies : this.batch
    batch.add(pose.joints, pose.tint)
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
    this.heavies.begin()
    this.pieces.clear()
    this.liveSlots.length = this.bodies.length = 0
  }
}
