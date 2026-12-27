import { Euler, MathUtils, Quaternion, Vector3 } from 'three'
import type { Bone, SkinnedMesh } from 'three'
import type { Enemy } from './combat.ts'
import { claw, type hunterFall } from './hunt.ts'
import { swipeWarning } from './lessonAttack.ts'

const { smoothstep: smooth, damp } = MathUtils
const tau = 2 * Math.PI
const vec = () => new Vector3()
const rotation = new Quaternion(),
  local = new Quaternion(),
  angles = new Euler()
const direction = vec(),
  bend = vec(),
  elbow = vec(),
  target = vec(),
  offset = vec()
const identity = new Quaternion()

const zAxis = new Vector3(0, 0, 1)

/** Both GLBs have the same fitted quadruped skeleton in metres. The bind
 * frame looks along +X, with +Y up, +Z right and all bone rolls neutral. */
class Joint {
  bone: Bone
  delta = vec()
  at = vec()
  world = new Quaternion()
  saved = new Quaternion()
  parent?: Joint
  constructor(mesh: SkinnedMesh, key: string, side = 0, parent?: Joint) {
    const name = key + (side ? (side === 1 ? '_r' : '_l') : '')
    this.bone = mesh.skeleton.getBoneByName(name)!
    this.parent = parent
    this.delta.copy(this.bone.position)
  }
  pose(pitch: number, yaw = 0, roll = 0) {
    this.orient(rotation.setFromEuler(angles.set(roll, yaw, pitch, 'YXZ')))
  }
  orient(q: Quaternion, limit = Infinity) {
    const parent = this.parent
    if (parent) {
      this.at.copy(this.delta).applyQuaternion(parent.world).add(parent.at)
      local.copy(parent.world).invert().multiply(q)
    } else local.copy(q)
    if (limit === Infinity) this.bone.quaternion.copy(local)
    else this.bone.quaternion.rotateTowards(local, limit)
    this.world.multiplyQuaternions(parent?.world ?? identity, this.bone.quaternion)
  }
}

/** Two fixed lengths, one target and one bend plane. Elbows fold out and
 * back, knees forward and out. The arm cannot stretch through the target. */
class Chain {
  upper: Joint
  lower: Joint
  end: Joint
  a: number
  b: number
  fromA: Vector3
  fromB: Vector3
  constructor(upper: Joint, lower: Joint, end: Joint) {
    this.upper = upper
    this.lower = lower
    this.end = end
    this.a = lower.delta.length()
    this.b = end.delta.length()
    this.fromA = lower.delta.clone().normalize()
    this.fromB = end.delta.clone().normalize()
  }
  solve(x: number, y: number, z: number, limit: number) {
    const u = this.upper,
      p = u.parent!
    u.at.copy(u.delta).applyQuaternion(p.world).add(p.at)
    direction.subVectors(target, u.at)
    const d = MathUtils.clamp(direction.length(), Math.abs(this.a - this.b) + 0.035, this.a + this.b - 0.002)
    direction.normalize()
    bend.set(x, y, z).addScaledVector(direction, -bend.dot(direction)).normalize()
    const along = (this.a * this.a - this.b * this.b + d * d) / (2 * d)
    elbow
      .copy(direction)
      .multiplyScalar(along)
      .addScaledVector(bend, Math.sqrt(Math.max(0, this.a * this.a - along * along)))
    u.orient(rotation.setFromUnitVectors(this.fromA, offset.copy(elbow).normalize()), limit)
    direction.multiplyScalar(d).sub(elbow).normalize()
    this.lower.orient(rotation.setFromUnitVectors(this.fromB, direction), limit)
  }
}

function limb(mesh: SkinnedMesh, side: number, hips: Joint, chest: Joint) {
  const clavicle = new Joint(mesh, 'clavicle', side, chest)
  const shoulder = new Joint(mesh, 'upper_arm', side, clavicle)
  const elbow = new Joint(mesh, 'forearm', side, shoulder)
  const wrist = new Joint(mesh, 'hand', side, elbow)
  const fingers = new Joint(mesh, 'claw', side, wrist)
  const thigh = new Joint(mesh, 'thigh', side, hips)
  const knee = new Joint(mesh, 'shin', side, thigh)
  const hock = new Joint(mesh, 'foot_ik', side, knee)
  const ankle = new Joint(mesh, 'foot', side, hock)
  return {
    side,
    clavicle,
    arm: new Chain(shoulder, elbow, wrist),
    fingers,
    leg: new Chain(thigh, knee, hock),
    ankle,
  }
}

export class HunterRig {
  private hips: Joint
  private spine: Joint
  private back: Joint
  private chest: Joint
  private head: Joint
  private neck: Joint
  private jaw: Joint
  private limbs: ReturnType<typeof limb>[]
  private joints: Joint[]
  private phase = 0
  private age = 0
  private pace = 0
  private forward = 1
  private lateral = 0
  private spring = 0
  private landing = 0
  private lastX = 0
  private lastZ = 0
  private start = vec()
  private parried = false
  constructor(mesh: SkinnedMesh) {
    this.hips = new Joint(mesh, 'hips')
    this.spine = new Joint(mesh, 'spine', 0, this.hips)
    this.back = new Joint(mesh, 'spine2', 0, this.spine)
    this.chest = new Joint(mesh, 'chest', 0, this.back)
    this.neck = new Joint(mesh, 'neck', 0, this.chest)
    this.head = new Joint(mesh, 'head', 0, this.neck)
    this.jaw = new Joint(mesh, 'jaw', 0, this.head)
    this.joints = [this.hips, this.spine, this.back, this.chest, this.neck, this.head, this.jaw]
    this.limbs = [limb(mesh, -1, this.hips, this.chest), limb(mesh, 1, this.hips, this.chest)]
    for (const { clavicle, arm, fingers, leg, ankle } of this.limbs) {
      this.joints.push(clavicle, arm.upper, arm.lower, arm.end, fingers, leg.upper, leg.lower, leg.end, ankle)
    }
  }

  private stride(phase: number, length: number, stance: number, height: number, side: number) {
    const t = phase - Math.floor(phase)
    const swing = smooth(t, stance, 1)
    // The stance travels back exactly one metre for each metre travelled.
    const distance = (stance * 0.5 - t + swing) * length
    const lift = t < stance ? 0 : Math.sin((Math.PI * (t - stance)) / (1 - stance)) ** 2
    target.set(distance * this.forward, lift * height, distance * this.lateral + side * 0.066 * lift)
  }

  live(
    e: Enemy,
    yaw: number,
    dt: number,
    fresh: boolean,
    kick: number,
    twist: number,
    hitSide: number,
    zone: string,
  ) {
    const dx = fresh ? 0 : e.x - this.lastX,
      dz = fresh ? 0 : e.y - this.lastZ
    this.lastX = e.x
    this.lastZ = e.y
    if (fresh) {
      this.age = this.phase = this.pace = this.spring = this.landing = this.lateral = 0
      this.forward = 1
      this.parried = false
    }
    const distance = Math.hypot(dx, dz)
    const attacking = !!(e.swiping || e.followThrough)
    const moving = !attacking && !e.telegraph && !e.chargeTime
    const speed = moving && dt ? Math.min(5.5, distance / dt) : 0
    this.pace = damp(this.pace, speed, 13, dt)
    if (speed > 0.04) {
      this.forward = damp(this.forward, (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / distance, 14, dt)
      this.lateral = damp(this.lateral, (dz * Math.sin(yaw) - dx * Math.cos(yaw)) / distance, 14, dt)
    }
    const move = smooth(this.pace, 0, 0.62)
    const walk = smooth(this.pace, 0.65, 2.5),
      run = smooth(this.pace, 2.45, 4)
    const length = 1.01 + walk * 0.66 + run * 0.68
    const stance = 0.73 - walk * 0.19 - run * 0.16
    if (moving && dt) this.phase = (this.phase + Math.min(distance, 5.5 * dt) / length) % 1
    this.age += dt
    const t = this.age
    const breath = Math.sin(t * 3.6)
    const sway = Math.sin(this.phase * tau) * move
    const bound = Math.sin(2 * tau * (this.phase - 0.08)) * move
    const limp = e.limping ? 0.5 + 0.5 * sway : 0
    const style = e.rakeStyle ?? 0
    const maul = style === 2,
      hook = style === 1
    const hand = e.torn ? -e.torn : hook ? -1 : 1
    if (!e.followThrough) this.parried = false
    else if (e.followThrough > claw.recovery) this.parried = true
    const u = e.followThrough ? (this.parried ? 0.76 : claw.recovery) - e.followThrough : -e.telegraph
    const ready = attacking ? smooth(u, -swipeWarning(style), maul ? -0.29 : -0.21) : 0
    // Hold the coil, transfer weight from the hips and let the claw arrive
    // last. Keep the contact instant aligned with the simulation's cone.
    const release = smooth(u, maul ? -.233 : hook ? -.155 : -.179, .009)
    const transfer = attacking ? smooth(u, maul ? -.34 : -.25, -.04) * (1 - smooth(u, .018, .215)) : 0
    const sink = attacking ? smooth(u, -.08, .045) * (1 - smooth(u, .045, .29)) : 0
    const recoil = this.parried ? smooth(u, 0, 0.14) * (1 - smooth(u, 0.18, 0.75)) : 0
    const drive = ready * (1 - smooth(u, 0, this.parried ? 0.14 : 0.105))
    const load = ready * (1 - release)
    const hit = drive * release
    const follow = ready * (1 - smooth(u, 0.115, claw.recovery)) - drive
    const coil =
      !attacking && e.telegraph ? smooth(e.telegraph, 0, 0.14) * (1 - smooth(e.telegraph, 0.23, 0.48)) : 0
    const flight = e.chargeTime ? Math.sin(Math.PI * MathUtils.clamp(e.chargeTime / 0.46, 0, 1)) : 0
    this.landing = e.chargeTime ? 0 : damp(Math.max(this.landing, this.spring), 0, 13, dt)
    this.spring = flight
    const spring = flight + this.landing
    const headHit = zone === 'head' ? kick : 0,
      legHit = zone === 'leg' ? kick : 0
    const flinch = hitSide * twist * kick
    const crouch = 0.13 * coil + 0.09 * limp + 0.12 * legHit
    const lift = maul ? load * .274 : load * .058
    const pitch =
      -0.024 +
      walk * 0.057 +
      0.036 * breath +
      0.04 * bound +
      (maul ? 0.753 : hook ? -0.163 : 0.172) * load -
      (maul ? .22 : .17) * follow - .094 * sink +
      0.44 * recoil +
      0.18 * kick
    const turn = hand * (hook ? -1 : 1) * (.53 * load - .42 * hit - .69 * follow)
    const yawing = (maul ? 0 : turn) + 0.13 * sway + flinch * (zone === 'arm' ? 0.47 : 0.23)
    const roll = 0.082 * sway + (maul ? 0 : hand * 0.18 * load) + flinch * 0.17
    const hipHeight = 0.969 + 0.092 * walk + 0.014 * breath + (0.023 + 0.05 * run) * bound
    this.hips.at.set(
      -0.534 - 0.13 * coil - .14 * load + .245 * transfer + .197 * hit + .187 * follow - 0.1 * (kick + recoil),
      hipHeight + lift - crouch - (maul ? .156 : .071) * sink - .04 * follow + spring * 0.39,
      0.044 * sway - (maul ? 0 : hand * 0.067 * load),
    )
    this.hips.bone.position.copy(this.hips.at)
    this.hips.pose(pitch * 0.88, -0.135 * sway + yawing * 0.26, -0.06 * sway)
    this.spine.pose(pitch, yawing * 0.52, roll * 0.4)
    this.back.pose(pitch - 0.08, yawing * 0.77, roll * 0.73)
    this.chest.pose(pitch - 0.063, yawing, roll)
    // Counter-rotate the neck so the eyes stay on the prey during the stroke.
    const sniff = Math.pow(Math.max(0, Math.cos(2.71 * t)), 12) * (1 - move)
    this.neck.pose(pitch * 0.19 + 0.105 * kick, -0.392 + yawing * 0.42, roll * 0.51)
    this.head.pose(
      0.048 + 0.08 * breath - 0.18 * sniff + 0.36 * load - 0.25 * hit + 0.54 * headHit,
      -0.67 + 0.124 * Math.sin(t * 2.2) + yawing * 0.21 + flinch * 0.25,
      0.19 * Math.sin(t * 1.63) + 0.23 * sniff + flinch * 0.32,
    )
    this.jaw.bone.rotation.z = -0.09 - 0.058 * breath - 0.45 * (load + spring + hit) - 0.22 * headHit
    const limit = fresh ? Infinity : 19 * dt
    for (let i = 0; i < 2; i++) {
      const { side, clavicle, arm, leg, ankle, fingers } = this.limbs[i]
      const phase = this.phase + 0.5 * i
      const strike = maul || hand === side
      clavicle.pose(pitch + 0.064 * side * sway, yawing + side * (0.1 + (strike ? hit * 0.27 : 0)), roll)
      this.stride(phase, length * move, stance, (0.106 + 0.078 * walk + run * 0.095) * move, side)
      const liftArm = target.y
      target.x += 0.746 + side * 0.055 + 0.45 * spring
      target.y += 0.184 + spring * 0.71
      target.z += side * (0.491 + 0.065 * coil - 0.056 * spring)
      if (strike) {
        // Three different paths through the committed arc. High diagonal rake,
        // low inside-out backhand and a two-handed rear followed by a slam.
        const arc = 4 * release * (1 - release) * ready
        target.x =
          target.x * (1 - load - hit - follow) +
          (maul ? 0.61 : hook ? 0.973 : 0.352) * load +
          (maul ? 1.73 : 1.955) * hit +
          (maul ? 1.343 : 1.058) * follow +
          (maul ? 0.45 : 0.135) * arc
        target.y =
          target.y * (1 - load - hit - follow) +
          (maul ? 2.548 : hook ? 0.454 : 1.585) * load +
          (maul ? .293 : hook ? .974 : .78) * hit +
          (hook ? 1.162 : 0.194) * follow +
          0.18 * arc
        target.z =
          target.z * (1 - load - hit - follow) +
          side *
            ((maul ? 0.675 : hook ? -0.111 : 1.088) * load +
              (maul ? 0.269 : 0.123) * hit +
              (maul ? 0.531 : hook ? 1.071 : -0.26) * follow)
      }
      if (zone === 'arm' && side === hitSide) {
        target.y += 0.27 * kick
        target.x -= 0.18 * kick
      }
      arm.solve(-0.925, 0.19, side * 0.835, limit)
      arm.end.pose(
        -0.031 - 0.5 * liftArm + (strike ? (maul ? 0.57 : 0.285) * load - 0.22 * hit : 0),
        side * (0.02 + (strike ? (hook ? -0.55 : 0.55) * follow : 0)),
      )
      fingers.bone.rotation.z = -0.078 * (load + spring) + 0.14 * liftArm

      this.stride(
        phase + 0.25 + 0.211 * walk + 0.04 * run,
        length * move,
        stance,
        move * (0.102 + 0.115 * walk) * (e.limping && i === 0 ? 0.42 : 1),
        side,
      )
      const liftFoot = target.y
      target.x += -0.921 + side * 0.033 + 0.18 * hit - 0.34 * spring
      target.y += 0.151 + 0.59 * spring
      target.z += side * 0.37
      const heel = -0.033 + liftFoot * 1.8 + 0.49 * transfer
      offset.copy(ankle.delta).applyQuaternion(rotation.setFromAxisAngle(zAxis, heel))
      target.sub(offset)
      leg.solve(0.87, 0.11, side * 0.85, limit)
      leg.end.pose(heel)
      ankle.pose(-1.22 * liftFoot - 0.43 * spring, -0.09 * side)
    }
    return load + coil
  }

  capture() {
    this.start.copy(this.hips.at)
    for (const joint of this.joints) joint.saved.copy(joint.bone.quaternion)
  }

  /** Blend out of the precise pose that took the blow. Hindquarters give way
   * first on a leg hit. A shot to the skull sends the weight the other way. */
  fall(kind: ReturnType<typeof hunterFall>, side: number, time: number, f: number) {
    const blast = kind === 'blast',
      snap = kind === 'snap',
      freeze = kind === 'freeze'
    const knee = kind === 'kneel' ? smooth(time, 0, 0.26) * (1 - f) : 0
    const jolt = kind === 'shock' ? 0.24 * Math.sin(time * 48) * (1 - f) : 0
    const slump = kind === 'wither' ? 0.27 * Math.sin(f * Math.PI) : 0
    const roll = side * (kind === 'slice' ? 1.36 : blast ? 1.11 : freeze ? 0.92 : 0.47)
    const recoil = Math.sin(f * Math.PI)
    const twitch = Math.sin(time * 31) * Math.max(0, 1 - time) * f
    this.hips.bone.position.copy(this.start).lerp(target.set(-0.49, 0.284, 0), f)
    this.hips.bone.position.y -= knee * 0.378
    this.hips.at.copy(this.hips.bone.position)
    this.hips.pose(-0.085, side * 0.27, roll)
    this.spine.pose(-0.014 + slump, 0, roll * 0.94)
    this.back.pose(-0.052 + slump, -side * 0.14, roll)
    this.chest.pose(-0.016, -side * 0.216, roll)
    this.neck.pose(-0.11, -0.38, roll)
    this.head.pose(-0.033, -0.52 - side * 0.45, roll + side * 0.286)
    this.jaw.bone.rotation.z = snap ? -0.65 : -0.21
    for (const { side: s, arm, leg, ankle, fingers, clavicle } of this.limbs) {
      const under = side === s
      clavicle.pose(0, 0, roll)
      target.set(under ? 1.273 : blast ? 1.477 : 0.828, 0.181, s * (under ? 0.44 : 0.88))
      arm.solve(-0.96, 0.19, s * 1.41, Infinity)
      arm.end.pose(0.076, s * (under ? 0.28 : -0.53))
      fingers.bone.rotation.z = 0
      target.set(under ? -1.104 : -0.846, 0.244, s * 0.679)
      leg.solve(0.71, 0.168, s * 1.07, Infinity)
      leg.end.pose(-0.976, s * 0.47)
      ankle.pose(0, -s * 0.38)
    }
    for (const joint of this.joints) joint.bone.quaternion.slerp(joint.saved, 1 - f)
    this.hips.bone.rotation.z += 0.366 * knee + jolt
    this.neck.bone.rotation.z += recoil * (snap ? 0.52 : blast ? 0.32 : -0.185) + 0.53 * jolt
    this.head.bone.rotation.x += 0.13 * twitch + jolt
    this.limbs[side > 0 ? 1 : 0].leg.lower.bone.rotation.z -= 0.68 * knee + 0.23 * twitch
  }
}
