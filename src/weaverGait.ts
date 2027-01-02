import { Vector3 } from 'three'
import { legLoss } from './weaverDamage.ts'

// One local unit before foeSize and yaw. The narrow end pairs clear the
// wider walking legs when the feet pass each other during a lunge.
const SOCKET_X = [0.18, 0.235, 0.235, 0.18]
const SOCKET_Z = [0.34, 0.13, -0.13, -0.34]
const FOOT_X = [0.71, 1.08, 0.977, 0.688]
const FOOT_Z = [0.99, 0.342, -0.31, -0.968]
const REST_HEIGHT = 0.62
const TAU = 2 * Math.PI
const saturate = (x: number) => Math.min(1, Math.max(0, x))
const ease = (u: number) => u * u * (3 - 2 * u)

class WeaverLeg {
  readonly hip = new Vector3()
  readonly knee = new Vector3()
  readonly foot = new Vector3()
  readonly upper = 0.775
  readonly lower = 1.075
  readonly side: number
  readonly row: number
  readonly beat: number
  readonly homeX: number
  readonly homeZ: number
  planted = true
  anchorX = 0
  anchorZ = 0
  startX = 0
  startZ = 0
  endX = 0
  endZ = 0
  lift = 0
  progress = 0
  rate = 0

  constructor(i: number, heavy: boolean) {
    this.side = i < 4 ? -1 : 1
    this.row = i % 4
    this.homeX = this.side * FOOT_X[this.row] * (heavy ? 1.12 : 1)
    this.homeZ = FOOT_Z[this.row]
    // A travelling wave on each side, half a cycle between opposite legs.
    this.beat = (this.row * (heavy ? 0.5 : 0.375) + (i < 4 ? 0 : 0.5)) % 1
  }

  // Solve the elbow on the circle where two spheres of fixed radius
  // intersect. Bias it outboard so a folded leg never flips over the back.
  solve(height: number, cp: number, sp: number, cr: number, sr: number) {
    const x = SOCKET_X[this.row] * this.side
    const z = SOCKET_Z[this.row]
    const hip = this.hip.set(x * cr, height + cp * sr * x - sp * z, sp * sr * x + cp * z)
    const dx = this.foot.x - hip.x,
      dy = this.foot.y - hip.y,
      dz = this.foot.z - hip.z
    const d2 = Math.max(1e-8, dx * dx + dy * dy + dz * dz)
    const along = (d2 + this.upper * this.upper - this.lower * this.lower) / (2 * d2)
    const pole = (this.side * 0.29 * dx + dy + z * dz) / d2
    const px = this.side * 0.29 - pole * dx,
      py = 1 - pole * dy,
      pz = z - pole * dz
    const radius2 = Math.max(0, this.upper * this.upper - along * along * d2)
    const bend = Math.sqrt(radius2 / Math.max(1e-8, px * px + py * py + pz * pz))
    this.knee.set(hip.x + dx * along + px * bend, hip.y + dy * along + py * bend, hip.z + dz * along + pz * bend)
  }
}

/**
 * Eight feet in actor space, +Z forward. Left front to back, then right.
 * Apply pitch and roll to the body only. The hips already include both.
 * Keep one gait per enemy slot. All anchors are in world space while loaded.
 */
export class WeaverGait {
  static readonly rest = new WeaverGait()
  readonly legs: WeaverLeg[]
  height = REST_HEIGHT
  pitch = 0
  roll = 0
  private readonly offset: number
  private generation = -1
  private x = 0
  private z = 0
  private yaw = 0
  private scale = 1
  private phase = 0
  private age = 0
  private run = 0
  private crouch = 0
  private bank = 0
  private weight = 0
  private braking = 1
  private charging = false
  private supports = 8
  private missing = 0
  private minSupports = 2
  private sag = 0
  private tilt = 0
  private reactionRoll = 0
  private lossPitch = 0
  private cant = 0
  private fast = false

  private readonly heavy: boolean
  constructor(seed = 0, heavy = false) {
    this.heavy = heavy
    this.legs = Array.from({ length: 8 }, (_, i) => new WeaverLeg(i, heavy))
    this.offset = seed * 0.61803398875
    this.reset(-1, 0, 0, 0, 1)
  }

  private reset(generation: number, x: number, z: number, yaw: number, scale: number) {
    this.generation = generation
    this.x = x
    this.z = z
    this.yaw = yaw
    this.scale = scale
    this.height = REST_HEIGHT
    this.pitch = this.roll = this.run = this.crouch = this.bank = this.weight = this.age = 0
    this.braking = 1
    this.charging = false
    this.supports = 8
    this.missing = this.sag = this.tilt = this.reactionRoll = this.cant = this.lossPitch = 0
    this.minSupports = 2
    this.fast = false
    this.phase = (this.offset + generation * 0.38196601125 + 1) % 1
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    for (let i = 0; i < 8; i++) {
      const leg = this.legs[i]
      leg.planted = true
      leg.foot.set(leg.homeX, 0, leg.homeZ)
      leg.anchorX = x + scale * (c * leg.homeX + s * leg.homeZ)
      leg.anchorZ = z + scale * (c * leg.homeZ - s * leg.homeX)
      leg.solve(this.height, 1, 0, 1, 0)
    }
  }

  /** A new expedition can reuse both the slot and the generation. */
  clear() {
    this.generation = -1
  }

  // The chest and the leg solver need identical sockets, including the
  // extra drop and bank from a wound during hit-stop or on the final hit.
  get loadedHeight() {
    return this.height - this.sag
  }
  get loadedRoll() {
    return this.roll + this.tilt + this.reactionRoll
  }

  wound(mask: number, reactionRoll = this.reactionRoll) {
    if (mask === this.missing && reactionRoll === this.reactionRoll) return this
    this.reactionRoll = reactionRoll
    if (mask !== this.missing) this.load(mask)
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch)
    const cr = Math.cos(this.loadedRoll), sr = Math.sin(this.loadedRoll)
    for (let i = 0; i < 8; i++) {
      if (!(mask & (1 << i))) this.legs[i].solve(this.loadedHeight, cp, sp, cr, sr)
    }
    return this
  }

  private load(mask: number) {
    const left = legLoss(mask & 15), right = legLoss(mask >> 4)
    this.missing = mask
    this.tilt = (left - right) * 0.047
    // Front and hind legs carry opposite ends. Transfer the load over
    // several frames so cutting a front hook differs from losing a rear leg.
    const nose = legLoss(mask & 0x11) - legLoss(mask & 0x88)
    const waist = legLoss(mask & 0x22) - legLoss(mask & 0x44)
    this.cant = (nose + .42 * waist) * (this.heavy ? .076 : .109)
    this.sag = (left + right) * .029 + Math.max(0, left + right - 5) * .039
    this.minSupports = Math.min(2, (8 - left - right) >> 1)
    this.supports = 0
    for (let i = 0; i < 8; i++) {
      if (this.legs[i].planted && !(mask & (1 << i))) this.supports++
    }
  }

  /** warning and rush are the remaining seconds on the combat timers. */
  update(generation: number, x: number, z: number, yaw: number, scale: number, dt: number, warning = 0, rush = 0, missing = 0, reactionRoll = 0) {
    if (dt <= 0 && generation === this.generation) return this.wound(missing, reactionRoll)
    const dx = (x - this.x) / scale,
      dz = (z - this.z) / scale
    let turn = yaw - this.yaw
    if (Math.abs(turn) > Math.PI) turn = Math.atan2(Math.sin(turn), Math.cos(turn))
    // A newly visible slot may have travelled several metres off camera.
    if (generation !== this.generation || scale !== this.scale || dx * dx + dz * dz > 2.25 || Math.abs(turn) > 1.4) {
      this.reset(generation, x, z, yaw, scale)
      return this.wound(missing, reactionRoll)
    }
    // Apply impact before the existing knee solve so the planted feet stay
    // fixed and the hips remain flush with the sockets throughout recoil.
    this.reactionRoll = reactionRoll
    if (missing !== this.missing) this.load(missing)
    this.x = x
    this.z = z
    this.yaw = yaw
    this.age += dt
    if (this.charging && rush <= 0) this.braking = 0
    this.charging = rush > 0
    this.braking = Math.min(1, this.braking + dt / 0.32)
    const brake = Math.sin(this.braking * TAU) * (1 - this.braking)
    const speed = (Math.sqrt(dx * dx + dz * dz) + Math.abs(turn) * 0.86) / dt
    const moving = speed > 0.025
    const cadence = moving ? Math.min(8.5, (this.heavy ? 0.82 : 1.14) + 0.64 * speed) : 3.2
    const push = speed > 8 && !this.fast
    this.fast = speed > 8
    const stride = dt * cadence + (push ? 0.225 : 0)
    const swing = 0.4 + 0.13 * saturate((speed - 2) / 9)
    const load = warning > 0 ? ease(saturate(1 - warning / 0.65)) : 0
    const follow = 1 - Math.exp(-dt * 13)
    this.weight += (saturate(speed / 1.15) - this.weight) * follow
    this.bank += (Math.max(-1, Math.min(1, turn / (dt * 4))) - this.bank) * follow
    this.crouch += (load - this.crouch) * (1 - Math.exp(-dt * (warning > 0 ? 17 : 32)))
    this.run += ((this.charging ? 1 : 0) - this.run) * (1 - Math.exp(-dt * (this.charging ? 23 : 10)))
    this.phase = (this.phase + stride) % 1
    const sway = Math.sin(this.phase * TAU)
    this.height =
      REST_HEIGHT +
      0.012 * Math.sin(this.age * 3.6 + this.offset) -
      (this.heavy ? -0.084 : 0.17) * this.crouch -
      0.044 * this.run -
      0.117 * brake +
      this.weight * (sway * sway - 0.5) * 0.04
    if (missing) this.height = Math.max(.22 + this.sag, this.height)
    this.lossPitch += (this.cant - this.lossPitch) * follow
    this.pitch = this.lossPitch + (this.heavy ? -0.152 : 0.145) * this.crouch + 0.255 * this.run + 0.17 * brake + this.weight * 0.026 * sway
    this.roll = -0.132 * this.bank + this.weight * (this.heavy ? 0.083 : 0.044) * sway

    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    const cp = Math.cos(this.pitch),
      sp = Math.sin(this.pitch),
      cr = Math.cos(this.loadedRoll),
      sr = Math.sin(this.loadedRoll)
    const vx = (c * dx - s * dz) / dt,
      vz = (s * dx + c * dz) / dt
    for (let i = 0; i < 8; i++) {
      if (missing & (1 << i)) continue
      const leg = this.legs[i]
      if (leg.planted) {
        const ax = (leg.anchorX - x) / scale,
          az = (leg.anchorZ - z) / scale
        const localX = c * ax - s * az,
          localZ = s * ax + c * az
        const error = (localX - leg.homeX) ** 2 + (localZ - leg.homeZ) ** 2
        const due = (this.phase + 1 - leg.beat) % 1 < stride
        // An abrupt acceleration can overtake several swing slots. Leave
        // two toes braced unless a leg would reach the end of its arc.
        const reach = (localX - leg.hip.x) ** 2 + (localZ - leg.hip.z) ** 2
        if ((this.supports > this.minSupports && ((due && (moving || error > 0.008)) || error > 0.32)) || reach > 2.74) {
          // Aim half a support interval ahead. A turn carries the outside
          // feet farther than the inside ones. Do not retarget mid-flight.
          const ahead = ((1 - swing) * 0.5) / cadence
          const leadX = (vx + (turn / dt) * leg.homeZ) * ahead
          const leadZ = (vz - (turn / dt) * leg.homeX) * ahead
          const lead = Math.min(1, 0.43 / Math.sqrt(leadX * leadX + leadZ * leadZ + 1e-10))
          leg.startX = leg.foot.x
          leg.startZ = leg.foot.z
          leg.endX = leg.homeX + lead * leadX + leg.side * 0.058 * Math.abs(this.bank)
          leg.endZ = leg.homeZ + lead * leadZ
          leg.progress = 0
          leg.rate = (cadence / swing) * (push ? 1.5 : 1)
          leg.lift = (this.heavy ? 0.114 : 0.069) + 0.13 * saturate(speed / 7)
          leg.planted = false
          this.supports--
        } else {
          leg.foot.set(localX, 0, localZ)
        }
      }
      if (!leg.planted) {
        leg.progress = Math.min(1, leg.progress + dt * Math.max(leg.rate, cadence / swing))
        const t = ease(leg.progress)
        const lift = 4 * t * (1 - t)
        leg.foot.set(
          leg.startX + (leg.endX - leg.startX) * t + leg.side * lift * 0.042,
          leg.lift * lift,
          leg.startZ + (leg.endZ - leg.startZ) * t,
        )
        if (t === 1) {
          leg.planted = true
          this.supports++
          leg.anchorX = x + scale * (c * leg.foot.x + s * leg.foot.z)
          leg.anchorZ = z + scale * (c * leg.foot.z - s * leg.foot.x)
        }
      }
      leg.solve(this.loadedHeight, cp, sp, cr, sr)
    }
    return this
  }
}
