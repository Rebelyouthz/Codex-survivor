import * as T from 'three'
import type { Move, Role, SunEnemy, SunModel } from './sunBody.ts'

import { court, guardFor } from './sunGuard.ts'

const smooth = T.MathUtils.smoothstep
const timing = {
  warden: { Strike: court.warden.strike.at, Sweep: court.warden.sweep.at },
  sobek: { Strike: court.sobek.strike.at, Sweep: court.sobek.sweep.at },
  scribe: { Strike: court.scribe.strike.at, Sweep: court.scribe.sweep.at },
  ibis: { Strike: court.ibis.strike.at, Sweep: court.ibis.sweep.at },

  falcon: { Strike: 0.46, Sweep: 0.72 },
  bast: { Strike: 0.43, Sweep: 0.53 },
  cult: { Strike: 0.55, Sweep: 0.43 },
  jackal: { Strike: 0.62, Sweep: 0.49 },
  oracle: { Strike: 0.56, Sweep: 0.59 },
  king: { Strike: 0.61, Sweep: 0.565 },
  priest: { Strike: 0.53, Sweep: 0.46 },
}

export function contact(role: SunEnemy, move: Move) {
  return move === 'Strike' || move === 'Sweep' ? timing[role][move] : 1
}

// Distance covered by a full pair of planted steps, measured on the imported rigs.
const strides = {
  warden: [2.08, 2.58], sobek: [1.98, 2.45], scribe: [1.98, 2.46], ibis: [1.84, 2.30],
  bast: [1.73, 2.5], falcon: [1.98, 2.76], cult: [1.57, 2.1], priest: [1.87, 2.55], king: [2.98, 3.98] }
export function locomotionRate(role: SunModel, move: Move, speed: number, clipDuration: number) {
  const i = move === 'Run' ? 1 : 0
  if (role === 'priest') return 0.83
  if (role === 'king') return T.MathUtils.clamp(speed / (i ? 3.9 : 2.55), 0, 1.5)
  return T.MathUtils.clamp((speed * clipDuration) / strides[role][i], 0, 1.6)
}

// The animation supplies shoulder position, spine, footwork and roll. Solve
// the two arm segments to meet a moving grip target, keeping both lengths.
export class WeaponArc {
  private arm: T.Bone
  private elbow: T.Bone
  private hand: T.Bone
  private rest = [new T.Quaternion(), new T.Quaternion(), new T.Quaternion()]
  private applied = false
  private start = new T.Vector3()
  private joint = new T.Vector3()
  private wrist = new T.Vector3()
  private aim = new T.Vector3()
  private axis = new T.Vector3()
  private pole = new T.Vector3()
  private bend = new T.Vector3()
  private from = new T.Vector3()
  private to = new T.Vector3()
  private q = new T.Quaternion()
  private parent = new T.Quaternion()
  private orientation = new T.Quaternion()
  constructor(find: (s: string) => T.Bone) {
    this.arm = find('RightArm')
    this.elbow = find('RightForeArm')
    this.hand = find('RightHand')
  }
  reset() {
    if (!this.applied) return
    this.arm.quaternion.copy(this.rest[0])
    this.elbow.quaternion.copy(this.rest[1])
    this.hand.quaternion.copy(this.rest[2])
    this.applied = false
  }
  private align(bone: T.Bone, oldAxis: T.Vector3, next: T.Vector3, weight: number) {
    bone.parent!.getWorldQuaternion(this.parent).invert()
    this.from.copy(oldAxis).normalize().applyQuaternion(this.parent)
    this.to.copy(next).normalize().applyQuaternion(this.parent)
    this.q.setFromUnitVectors(this.from, this.to)
    this.parent.identity().slerp(this.q, weight)
    bone.quaternion.premultiply(this.parent)
  }
  sample(root: T.Group, blade: T.Group, role: SunModel, move: Move, u: number, at: number) {
    const dropping = move === 'Fall' && u <= .1
    if (role === 'king' && (move === 'Hit' || dropping) && blade.parent === this.hand) {
      // The unarmed capture covers his eyes. Deflect the haft towards
      // the outside of his guard so it clears the crown and back plate.
      const recoil = dropping ? smooth(u,0,.09) : Math.sin(Math.PI * smooth(u, 0, .66))
      const weight = dropping ? 1 : smooth(u, 0, .13)
      this.applied = true
      this.rest[0].copy(this.arm.quaternion)
      this.rest[1].copy(this.elbow.quaternion)
      this.rest[2].copy(this.hand.quaternion)
      root.getWorldQuaternion(this.orientation)
      this.axis.set(-.89, .41-.31*recoil, .22+.24*recoil).normalize().applyQuaternion(this.orientation)
      blade.getWorldQuaternion(this.orientation)
      this.aim.set(0, 1, 0).applyQuaternion(this.orientation)
      const rear = -this.aim.dot(this.to.set(0,0,1).applyQuaternion(root.getWorldQuaternion(this.orientation)))
      this.align(this.hand, this.aim, this.axis, Math.max(weight, smooth(rear, .05, .72)))
      return
    }
    if (
      (role === 'king' && move === 'Sweep') ||
      (move !== 'Sweep' && move !== 'Strike') ||
      role === 'priest' ||
      blade.parent !== this.hand
    )
      return
    // Keep the imported wind-up and recovery. Correct only the grip around contact.
    const w = guardFor(role)
      ? smooth(u, at - .24, at - .035) * (1 - smooth(u, at + .1, at + .27))
      : smooth(u, 0.025, at - 0.14) * (1 - smooth(u, at + 0.1, 0.985))
    if (w <= 0) return
    this.applied = true
    this.rest[0].copy(this.arm.quaternion)
    this.rest[1].copy(this.elbow.quaternion)
    this.rest[2].copy(this.hand.quaternion)
    const heavy = role === 'king',
      wide = move === 'Sweep'
    const f = smooth(u, at - 0.23, at + 0.23)
    let yaw = role==='falcon' ? -.24+.32*f : role==='bast' ? (f-.5)*(wide ? 2.04 : -.36) : wide ? (f - 0.5) * 3.76 : (f - 0.5) * 0.54
    let pitch = role==='falcon' ? (wide ? 1.13 : .4)-.68*f : role==='bast' ? (wide ? 1.53*f-.83 : .11-.24*f)
      : wide ? 0.24 - 0.78 * f : heavy ? 1.32 - 2.28 * smooth(u, at - 0.24, at + 0.042) : 0.34 - 0.55 * f
    let lift = role==='falcon' ? (wide ? .6 : .1) : role==='bast' ? (wide ? .97*f-.64 : -.08) : wide ? -0.36 : heavy ? Math.sin(pitch) * 0.98 - 0.31 : -0.1
    if (role === 'warden') {
      yaw = wide ? 1.64 * (f - .5) : .09 - .13 * f
      pitch = wide ? 2 * f - 1.08 : .12 - .27 * f
      lift = wide ? 1.57 * f - 1 : -.28
    } else if (role === 'sobek') {
      yaw = wide ? 3.78 * (f - .5) : .52 * (f - .5)
      pitch = wide ? -.33 + .47 * f : 1.36 - 2.13 * smooth(u, at - .17, at + .07)
      lift = wide ? -.54 : Math.sin(pitch) - .25
    } else if (role === 'scribe') {
      yaw = wide ? 1.8 * (f - .5) : .32 - .44 * f
      pitch = wide ? .87 + .33 * Math.sin(Math.PI * f) : 1.18 - 1.32 * f
      lift = wide ? .49 : .73 - .87 * f
    } else if (role === 'ibis') {
      yaw = wide ? 1.26 - 2.43 * f : .48 - 1.09 * f
      pitch = wide ? 1.07 - .43 * f : .09 + .87 * f
      lift = wide ? .74 - .33 * f : .51 * f - .35
    }
    const x = Math.sin(yaw),
      z = Math.cos(yaw)
    this.axis.set(x * Math.cos(pitch), Math.sin(pitch), z * Math.cos(pitch))
    root.getWorldQuaternion(this.orientation)
    this.axis.applyQuaternion(this.orientation)
    this.arm.getWorldPosition(this.start)
    this.elbow.getWorldPosition(this.joint)
    this.hand.getWorldPosition(this.wrist)
    const upper = this.start.distanceTo(this.joint),
      fore = this.joint.distanceTo(this.wrist)
    this.aim
      .set(x * 0.94 + 0.12, lift, z * 0.94)
      .normalize()
      .applyQuaternion(this.orientation)
    const d = (upper + fore) * (0.78 + 0.206 * Math.sin(Math.PI * f))
    const a = (upper * upper - fore * fore + d * d) / (2 * d)
    const h = Math.sqrt(Math.max(0, upper * upper - a * a))
    this.pole.set(-1, -0.82, -0.22).applyQuaternion(this.orientation)
    this.pole.addScaledVector(this.aim, -this.pole.dot(this.aim)).normalize()
    this.bend.copy(this.aim).multiplyScalar(a).addScaledVector(this.pole, h)
    this.align(this.arm, this.joint.sub(this.start), this.bend, w)
    this.elbow.getWorldPosition(this.joint)
    this.hand.getWorldPosition(this.wrist)
    this.aim.multiplyScalar(d).add(this.start).sub(this.joint)
    this.align(this.elbow, this.wrist.sub(this.joint), this.aim, w)
    blade.getWorldQuaternion(this.orientation)
    this.aim.set(0, 1, 0).applyQuaternion(this.orientation)
    this.align(this.hand, this.aim, this.axis, w)
  }
}

// Secondary poses are restored before the next mixer evaluation. Otherwise a
// paused clip can add the same rotations again on every draw.
export class Ritual {
  private thigh: T.Bone
  private knee: T.Bone
  private right: T.Bone
  private left: T.Bone
  private q = [new T.Quaternion(), new T.Quaternion(), new T.Quaternion(), new T.Quaternion()]
  private applied = false
  private time = 0
  private ash?: T.Points<T.BufferGeometry, T.PointsMaterial>
  private dust = new Float32Array(1260)
  constructor(find: (s: string) => T.Bone) {
    this.thigh = find('LeftUpLeg')
    this.knee = find('LeftLeg')
    this.left = find('LeftArm')
    this.right = find('RightArm')
  }
  reset() {
    if (!this.applied) return
    this.thigh.quaternion.copy(this.q[0])
    this.knee.quaternion.copy(this.q[1])
    this.left.quaternion.copy(this.q[2])
    this.right.quaternion.copy(this.q[3])
    this.applied = false
  }
  apply(role: Role, root: T.Group, move: Move, u: number, dt: number, materials: T.MeshStandardMaterial[]) {
    this.time += dt
    if (role === 'cult') return
    const body = root.children[0]
    this.q[0].copy(this.thigh.quaternion)
    this.q[1].copy(this.knee.quaternion)
    this.q[2].copy(this.left.quaternion)
    this.q[3].copy(this.right.quaternion)
    this.applied = true
    if (role === 'king') {
      if (move === 'Sweep') {
        const lift = smooth(u, 0, 0.33) * (1 - smooth(u, 0.405, 0.565))
        const plant = smooth(u, 0.475, 0.58) * (1 - smooth(u, 0.58, 0.89))
        this.thigh.rotateX(.92 * lift)
        this.knee.rotateX(-1.01 * lift)
        body.position.x = -0.10 * lift
        body.position.y = -0.12 * plant
        body.rotation.z -= 0.09 * lift
        body.rotation.x += 0.22 * plant
      } else {
        body.position.x = 0
        body.position.y = 0
      }
      return
    }
    const dead = move === 'Fall',
      float = move === 'Walk' || move === 'Run'
    const asc = dead ? smooth(u, 0.06, 0.65) : 0
    body.position.y = 0.36 + 0.079 * Math.sin(this.time * 2.7) + asc * 0.84
    body.rotation.y = asc * 2.37
    if (float) {
      const glide = move === 'Run'
      body.rotation.x += glide ? 0.31 : 0.045
      body.rotation.z += 0.08 * Math.sin(this.time * 2)
      this.left.rotateZ(0.18 + 0.09 * Math.sin(this.time * 2))
    }
    if (!dead) return
    const fade = smooth(u, 0.25, 0.82)
    for (let i = 0; i < materials.length; i++) {
      const m = materials[i]
      const delay = i === 0 ? 0.19 : i > 3 ? 0 : 0.1
      const burn = smooth(fade, delay, 0.76 + delay)
      if (burn > 0.001) {
        m.transparent = true
        m.depthWrite = false
        m.opacity = 1 - burn
        m.emissive.setHex(0xffb935)
        m.emissiveIntensity = burn * 2.8
        if (burn >= 1) m.visible = false
      }
    }
    if (!this.ash) {
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.BufferAttribute(this.dust, 3).setUsage(T.DynamicDrawUsage))
      this.ash = new T.Points(
        geo,
        new T.PointsMaterial({
          color: 0xffdd85,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          size: 0.043,
        }),
      )
      this.ash.frustumCulled = false
      root.add(this.ash)
    }
    for (let i = 0; i < 420; i++) {
      const h = (i * 0.618034) % 1,
        a = i * 2.4 + u * (4 + h * 4),
        r = 0.11 + h * 0.43 + fade * fade * (i % 13) * 0.116
      this.dust[3 * i] = Math.cos(a) * r
      this.dust[3 * i + 2] = Math.sin(a) * r
      this.dust[3 * i + 1] = 0.39 + ((i * 37) % 109) / 57 + asc * 0.72 + fade * h * 1.73
    }
    this.ash.geometry.attributes.position.needsUpdate = true
    this.ash.material.opacity = smooth(u, 0.22, 0.52) * (1 - smooth(u, 0.71, 1))
  }
  dispose() {
    this.ash?.geometry.dispose()
    this.ash?.material.dispose()
  }
}
