import { transfers } from './impactMotion.ts'
import type { RingContact } from './ringResponse.ts'
import * as T from 'three'
import { contactFrames, liftDuration, type RingDuel } from './ringbreaker.ts'

const { smoothstep: s } = T.MathUtils
const { min, max } = Math
type Take = 'walk' | 'run' | 'idle' | 'blow' | 'hammer' | 'wind' | 'collapse' | 'stagger' | 'throw' | 'sweep' | 'pound'
type Clip = { frames: number; seconds: number; root: Float32Array; angles: Int16Array }
type Contact = { target: T.Object3D; pivot: T.Vector3 }
const q = () => new T.Quaternion()
const v = () => new T.Vector3()

/** Meshy's signed, rest-axis joint rotations and four original skin weights.
 * Both body LODs have the same topology. They deliberately share this buffer. */
export class RingRig {
  readonly bones: T.Bone[] = []
  readonly bind: T.Vector3[] = []
  readonly skeleton: T.Skeleton
  readonly joints: T.BufferAttribute
  readonly weights: T.BufferAttribute
  readonly clips: Record<Take, Clip>
  private readonly rest: T.Vector3[] = []
  private readonly locks: (Contact | undefined)[] = []
  private readonly a = q()
  private readonly b = q()
  private readonly point = v()
  private readonly normal = v()
  private readonly parents: number[]

  constructor(bytes: ArrayBuffer) {
    const n = new DataView(bytes).getUint32(0, true)
    const header = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, n)))
    if (header.version !== 1 || header.joints.length !== 28 || header.joints[0] !== 'Hips'
      || header.joints[16] !== 'RightHand') throw new Error('Unrecognised Ringbreaker rig')
    this.parents = header.parents
    const inverse: T.Matrix4[] = []
    for (let i = 0; i < header.joints.length; i++) {
      const joint = new T.Bone()
      joint.name = header.joints[i]
      this.bones.push(joint)
      const point = v().fromArray(header.bind[i])
      this.bind.push(point)
      const rest = point.clone()
      if (i) {
        this.bones[this.parents[i]].add(joint)
        rest.sub(this.bind[this.parents[i]])
      }
      this.rest.push(rest)
      joint.position.copy(rest)
      inverse.push(new T.Matrix4().makeTranslation(-point.x, -point.y, -point.z))
    }
    this.skeleton = new T.Skeleton(this.bones, inverse)
    let offset = n + 4
    const length = header.vertices * 4
    this.joints = new T.BufferAttribute(new Uint8Array(bytes, offset, length), 4)
    offset += length
    this.weights = new T.BufferAttribute(new Float32Array(bytes, offset, length), 4)
    offset += length * 4
    const clips = this.clips = header.clips as Record<Take, Clip>
    for (const clip of Object.values(clips)) {
      clip.root = new Float32Array(bytes, offset, clip.frames * 3)
      offset += clip.root.byteLength
      clip.angles = new Int16Array(bytes, offset, clip.frames * this.bones.length * 4)
      offset += clip.angles.byteLength
    }
    if (offset !== bytes.byteLength || !clips.hammer || !clips.throw) throw new Error('Incomplete Ringbreaker rig')
  }

  /** Constraints only. These anchors belong to the simulation and the paired
   * finisher. They never supply weights, bones or a second visible body. */
  lock(name: string, target: T.Object3D, pivot: T.Vector3) {
    const i = this.bones.findIndex(b => b.name === name)
    if (i < 0) throw new Error('Missing Meshy joint ' + name)
    this.locks[i] = { target, pivot }
  }

  private aim() {
    for (let i = 0; i < this.bones.length; i++) {
      const bone = this.bones[i]
      const lock = this.locks[i]
      if (!lock) {
        bone.position.copy(this.rest[i])
        bone.quaternion.identity()
        continue
      }
      bone.quaternion.copy(lock.target.quaternion)
      // Rotate around the contact pivot, then express the result on the
      // actual Meshy joint. This keeps Liv's blade on the visor and grips
      // on the marked stone even when a frame is skipped.
      bone.position.copy(this.bind[i]).sub(lock.pivot).applyQuaternion(bone.quaternion).add(lock.pivot)
      if (i) bone.position.sub(this.bind[this.parents[i]])
      else bone.position.add(lock.target.position)
    }
  }

  private read(q: T.Quaternion, rot: Int16Array, i: number) {
    return q.set(rot[i] / 32767, rot[i + 1] / 32767, rot[i + 2] / 32767, rot[i + 3] / 32767).normalize()
  }

  private sample(key: Take, frame: number, mix: number, first = 0, end = this.bones.length) {
    if (mix <= 0) return
    const { frames, angles, root } = this.clips[key]
    frame = min(frames - 1, max(0, frame))
    const a = Math.floor(frame)
    const b = min(a + 1, frames - 1)
    const t = frame - a
    const stride = this.bones.length * 4
    for (let i = first; i < end; i++) {
      const bone = this.bones[i]
      this.read(this.a, angles, stride * a + i * 4)
      if (t) this.a.slerp(this.read(this.b, angles, stride * b + i * 4), t)
      bone.quaternion.slerp(this.a, mix)
      this.point.copy(this.rest[i])
      // Arena locomotion and jumps belong to the simulation. Keep the
      // sampled vertical weight transfer, never add root travel twice.
      if (!i) this.point.y += root[a * 3 + 1] * (1 - t) + root[b * 3 + 1] * t
      bone.position.lerp(this.point, mix)
    }
  }

  // Turn the knee around the actual hip-to-ankle line. Conjugate the
  // inverse rotation into the boot's frame to leave its sole planted.
  private buckle(root: number, angle: number) {
    const thigh = this.bones[root], knee = this.bones[root+1], boot = this.bones[root+2]
    this.point.copy(boot.position).applyQuaternion(knee.quaternion).add(knee.position)
    if (this.point.lengthSq() < 1e-6) return
    this.a.setFromAxisAngle(this.point.normalize(),angle)
    thigh.quaternion.multiply(this.a)
    this.b.copy(knee.quaternion).invert().multiply(this.a.invert()).multiply(knee.quaternion)
    boot.quaternion.premultiply(this.b)
  }

  // The supporting and the loaded elbow can start on different axes.
  // Use the two live links and taper the impulse near full extension.
  private fold(arm: number, angle: number) {
    const elbow = this.bones[arm+2]
    this.point.copy(this.bones[arm+3].position).applyQuaternion(elbow.quaternion)
    this.normal.crossVectors(elbow.position,this.point)
    const length = this.normal.length()
    if (length < 1e-6) return
    const dot = elbow.position.dot(this.point)
    const span = Math.sqrt(length*length+dot*dot)
    const room = angle > 0 ? dot/span+.85 : .99-dot/span
    if (room <= 0) return
    const bend = angle * min(1,5*length/span) * room / Math.sqrt(room*room+angle*angle)
    elbow.quaternion.premultiply(this.a.setFromAxisAngle(this.normal.multiplyScalar(1/length),bend))
  }

  private absorb(hit: RingContact, since: number, available: number, take: number) {
    if (!hit.power || !available || since < 0 || since > 45) return
    const trace = transfers[hit.variant]!
    const t = since / (trace.duration * hit.tempo)
    if (t >= 27) return
    const side = hit.side
    const mix = available * hit.power * s(t,0,hit.primed ? 4.4 : 5.3) * (1-s(t,hit.frozen ? 15 : 7,27))
    const current = hit.charged ? Math.cos(since * (hit.arc ? .89 : .64)) *
      (hit.arc ? .19 : .13 * (1 - s(since, 2, 8))) : 0
    const arm = side > 0 ? 8 : 13, other = 21-arm
    if (take) {
      // Use the original upper-body recording. The feet still belong to
      // the approach or to the captured recovery, including a broken guard.
      const frame = hit.frozen ? min(t,6) : t
      this.sample(hit.variant === 2 ? 'collapse' : 'stagger',
        5 + hit.variant*6 + frame*1.14, mix * take * (1 + current), 1, 8)
      this.sample('stagger', 10 + frame*1.52, mix * take * trace.drive, arm, arm+5)
    }
    const held = s(t,hit.lag,hit.lag+5)*mix
    const follow = held * s(t,4,10)
    const snap = mix * (1 - s(t,4,11))
    const give = hit.give*follow
    const site = hit.section
    const bones = this.bones
    if (hit.zone === 'leg') {
      // A low sweep takes the shin inwards, a blow above the joint tips
      // the chest first. No displacement of the ankle or of the far leg.
      const knee = site === 'knee' ? 1 : site === 'foot' ? .34 : .47 + .33*hit.point
      this.buckle(side > 0 ? 18 : 23,side * knee * (.86*snap + .48*held))
      bones[1].rotateZ(-side*(site === 'hip' ? .54 : .31)*held)
      bones[other+1].rotateZ(-side * .46 * held)
    } else if (hit.zone === 'arm') {
      const distal = site === 'hand' || site === 'forearm'
      bones[arm].rotateX((distal ? -.18 : -.45)*snap)
      bones[arm+1].rotateZ(side*((.57-.32*hit.point)*snap - hit.check*follow))
      this.fold(arm,(site === 'elbow' ? .89 : distal ? .32 : -.22)*snap)
      if (distal) bones[arm+3].rotateY(side*(site === 'hand' ? .71 : .3)*snap)
    } else if (hit.high) {
      // Neck leads a glancing strike below the jaw. A blow to the crown
      // rolls the helm over the shoulder and returns a fraction later.
      bones[4].rotateX((site === 'neck' ? -.44 : -.14)*snap)
      bones[5].rotateX((site === 'jaw' ? -.46 : site === 'crown' ? .34 : .1)*snap)
      bones[5].rotateY(side*(.33*snap - .26*follow))
    } else {
      const low = site === 'pelvis' || site === 'abdomen'
      bones[low ? 1 : 3].rotateX((low ? .27 : -.17)*snap + hit.check*held)
      if (site === 'abdomen') bones[2].rotateX(.29*held)
      if (site === 'ribs') bones[2].rotateY(-side*.31*held)
      if (site === 'waist') bones[1].rotateZ(side*.38*snap)
    }
    bones[2].rotateX(hit.bow * held + give)
    bones[3].rotateY(side * hit.bank * mix)
    bones[3].rotateZ(hit.roll*held)
    bones[5].rotateX((hit.high ? hit.bow * .88 : -.24 * hit.bow) * mix + (hit.arc ? current * held : 0))
    bones[5].rotateZ(side * (hit.high ? .32 : .1) * mix)
    this.fold(arm,hit.curl * held + current*mix)
    bones[arm+2].rotateY(side * hit.reach * held * .72)
    bones[other+1].rotateZ(side * (hit.reach + (hit.arc ? current : 0)) * held * .43)
  }

  /** After the visor shot the wounded arm checks first, then the weight
   * leaves the other hand. Only free limbs move, away from the contact
   * markers shared by Liv's blade and the camera. */
  private release(hit: RingContact, age: number) {
    if (!hit.power || age <= 0 || age >= 49) return
    const side = hit.side, arm = side > 0 ? 8 : 13, other = 21-arm
    const trace = transfers[hit.variant]!
    const hand = hit.section === 'hand'
    const catchAt = (hit.high ? 2 : hand ? 4.5 : 3) + hit.lag * .61
    const delay = catchAt + 2 + trace.delay*17
    const force = hit.power * (1 + .26*trace.drive)
    const kick = force*s(age,0,catchAt)*(1-s(age,catchAt,17))
    const drift = force*s(age,catchAt,delay+4)*(1-s(age,delay+4,hit.frozen ? 48 : 34))
    const slack = force*s(age,delay,delay+8)*(1-s(age,delay+8,49))
    const current = hit.charged ? .29*Math.cos(.82*age)*drift : 0
    this.bones[arm+1].rotateZ(side * ((.18+hit.bank)*kick - .23*slack))
    const grip = hit.section === 'elbow' ? .76 : hand ? .23 : .49
    this.fold(arm,(grip+hit.curl)*kick + hit.check*drift + current)
    this.bones[arm+3].rotateY(side*((hand ? .87 : .54)*drift - (.32+hit.give)*slack))
    if (hit.zone === 'leg') this.buckle(side > 0 ? 18 : 23,side * (.28*kick - .31*drift))
    this.fold(other,(.21+hit.reach*.39)*drift - .19*slack + (hit.arc ? current : 0))
    this.bones[other+3].rotateZ(side * (.18*drift - (.41+.22*trace.turn)*slack))
  }

  pose(d: RingDuel) {
    const age = d.performanceAge
    const idle = d.clock % (this.clips.idle.frames - 1)
    this.aim()
    const hit = d.recoil
    const trace = transfers[hit.variant]!
    if (d.finishing || d.mode === 'dead') {
      // The scripted contacts keep the two actors together, including while
      // a prompt is waiting. The impact itself releases the giant's arms.
      if (d.phase === 3 && d.moving) this.release(hit,age-contactFrames[3])
      if (d.phase === 1 && d.moving) {
        const free = s(age, 22, 38) * (1 - s(age, 70, 96))
        // The last strike changes which shoulder gives way and when the
        // arms catch. Neither the collar nor the finisher contacts move.
        const late = hit.power ? trace.delay * 34 + hit.lag * hit.tempo : 0
        const follow = hit.power ? trace.recoil * 26 + hit.reach * 7 : 0
        this.sample('collapse', 26 + 1.65 * age - late, free, 8, 18)
        if (follow && free) {
          const arm = hit.side > 0 ? 8 : 13
          this.sample('collapse', 26 + 1.65 * age + follow, free * .62, arm, arm + 5)
        }
      }
    } else if (d.mode === 'rise') {
      this.sample('blow', 36 + (age - 110) * 0.94, s(age, 110, 142) * (1 - s(age, 184, 216)), 8, 18)
      this.sample('idle', idle, s(age, 213, 246))
    } else if (d.mode === 'hunt') {
      this.sample('idle', idle, 1)
      // A heel strike every 1.55 m also drives the game's footfall cues.
      const cycle = (d.march / 3.1) % 1
      const moving = s(d.speed, 0, 2.4)
      this.sample('walk', cycle * (this.clips.walk.frames - 1), moving)
      this.sample('run', cycle * (this.clips.run.frames - 1), s(d.speed, 2.45, 5.7))
    } else if (d.mode === 'fault') {
      // The command take raises the right palm above the helm on frame
      // 132. Pull it down to the release on 156 with both feet planted.
      const release = d.fault.release
      const frame = 96 + 36 * s(age, 0, release * .64) + 24 * s(age, release * .64, release)
      this.sample('idle', idle, 1)
      this.sample('wind', frame, s(age, 0, 11) * (1 - s(age, release + 1, release + 18)), 1, 18)
    } else if (d.mode === 'lift') {
      this.sample('idle', idle, 1)
      this.sample('hammer', 16 + 49 * age / liftDuration, s(age, 0, 17))
    } else if (d.mode === 'smash' || d.mode === 'hurl' || d.mode === 'rest') {
      const resting = d.mode === 'rest'
      const t = resting ? 1 : age / d.windup
      const recover = resting ? s(age, 8, 47) : 0
      if (d.fist) {
        // Both approaches finish at the same gameplay contact, but the
        // right fist sweeps from outside and the left drops from overhead.
        const prepare = 1 - s(t, 0.56, 1)
        this.sample('idle', idle, prepare)
        const amount = prepare * s(t, 0, 0.19)
        if (d.fist < 0 && !d.leaping) this.sample('sweep', 4 + 56 * t, amount)
        else this.sample('pound', 5 + 110 * t, amount)
      } else if ((resting ? d.lastAttack : d.mode) === 'hurl') {
        // Right hand peaks on frame 59. Release just before, on 57.
        // Leave the palm on the simulation's release tick, not on impact.
        if (t < 0.17) this.sample('hammer', 65 + t * 11, 1)
        const frame = 48 + 23 * t + 23 * t * t
        this.sample('throw', frame + (resting ? min(age, 24) : 0), s(t, 0, 0.17))
      } else {
        const frame = 65 + 13 * t + 20 * t ** 4
        this.sample('hammer', frame + (resting ? min(age, 12) : 0), 1)
      }
      this.sample('idle', idle, recover)
      if (d.recalling && resting && !d.guardBroken) {
        this.sample('wind', 119 + age, s(age, 8, 22) * (1 - s(age, 36, 54)), 8, 18)
      }
    }
    if (d.breakAge >= 0) {
      const a = d.breakAge
      this.sample('stagger', 12 + a, s(a, 0, 7) * (1 - s(a, 45, 71)))
    }
    // Keep the planted knuckle and the cast locked on the simulation tick.
    // Once the strike has landed, a guard break is the strongest opening.
    const available = d.mode === 'hunt' ? 1 : d.mode === 'rest' ? s(age,8,19)
      : d.mode === 'fault' ? s(age,d.fault.release+1,d.fault.release+14) : 0
    if (available) {
      const weight = available * (d.guardBroken ? 1.16 : 1)
      // Keep the planted hammer recovery. A large blend toward the upright
      // stagger would teleport the fist upward in the first few samples.
      const take = d.mode === 'hunt' ? 1 : .48
      const elapsed = d.clock-hit.at, previous = d.trailing
      const older = previous.at < hit.at
      this.absorb(previous,d.clock-previous.at,weight*(older ? 1-s(elapsed,0,7) : .68),older ? take : 0)
      this.absorb(hit,elapsed,weight,take)
    }
    this.bones[0].updateWorldMatrix(false, true)
  }

  /** Follow one vertex with the same four influences as the vertex shader. */
  surface(vertex: number, rest: T.Vector3, out: T.Vector3) {
    out.set(0, 0, 0)
    for (let j = 0; j < 4; j++) {
      const w = this.weights.getComponent(vertex, j)
      if (!w) continue
      const joint = this.joints.getComponent(vertex, j)
      this.point.copy(rest).sub(this.bind[joint]).applyMatrix4(this.bones[joint].matrixWorld)
      out.addScaledVector(this.point, w)
    }
  }

  /** Same contact in mesh rest space and on the animated skin. */
  marker(joint: number, x: number, y: number, z: number, out: T.Vector3) {
    return out.set(x, y, z).sub(this.bind[joint]).applyMatrix4(this.bones[joint].matrixWorld)
  }
}
