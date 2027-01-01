import * as T from 'three'
import { sight } from './visibility.ts'
import type { RingBody } from './ringBody.ts'
import { contactFrames, type RingDuel } from './ringbreaker.ts'
import type { Actors } from './actors.ts'
const { smoothstep: s, lerp: mix } = T.MathUtils
const { cos, sin, exp, max } = Math
const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export type Performance = ReturnType<Actors['finishPose']>
// Visual contact follows the four audio cues in RingDuel.
export { contactFrames }
export const hit = (age: number, at: number, k = 0.14) => (age < at ? 0 : exp((at - age) * k))

// Local coordinates, relative to the opponent, before the arena heading is applied.
export type Mark = [number, number, number]

export function promptHeight() {
  return typeof window === 'undefined' ? 568 : window.innerHeight
}

/** Intersect the four frustum constraints for each candidate orientation. For example
 * every point requires eyeX >= X + rightSlope * (Z - eyeZ), with the opposite
 * bound at the left edge. The first depth where the intervals overlap is the
 * closest safe shot. The lower edge also clears the prompt in ring.css. */
export function fitShot(
  camera: T.PerspectiveCamera,
  points: Mark[],
  bearings: number[],
  elevations: number[],
  heading: number,
  x: number,
  z: number,
  eye: T.Vector3,
  target: T.Vector3,
  frame?: { side: number; top: number; bottom: number },
) {
  const height = frame ? 0 : promptHeight()
  const reserved = frame ? 0 : height <= 520 ? 0.05 + 72 / height : 0.066 + max(132, height * 0.16) / height
  const slope = Math.tan(T.MathUtils.degToRad(camera.getEffectiveFOV()) / 2)
  const side = (frame?.side ?? 0.72) * slope * camera.aspect
  const top = (frame?.top ?? 0.72) * slope
  const bottom = (frame?.bottom ?? Math.min(0.72, max(0.16, 0.96 - 2 * reserved))) * slope
  let best = Infinity
  for (const bearing of bearings) {
    const c = cos(bearing),
      sn = sin(bearing)
    for (const elevation of elevations) {
      const up = sin(elevation),
        flat = cos(elevation)
      let right = -Infinity,
        left = Infinity,
        high = -Infinity,
        low = Infinity
      let front = -Infinity,
        back = Infinity
      for (let i=0; i<points.length; i++) {
        const point = points[i]
        const px = point[0], py = point[1], pz = point[2]
        const along = px * sn + pz * c
        const u = px * c - pz * sn
        const v = py * flat - along * up
        const w = py * up + along * flat
        right = max(right, u + side * w)
        left = Math.min(left, u - side * w)
        high = max(high, v + top * w)
        low = Math.min(low, v - bottom * w)
        front = max(front, w)
        back = Math.min(back, w)
      }
      const depth = max((right - left) / (2 * side), (high - low) / (top + bottom), front + 1.6)
      const u = (right + left) / 2
      const v = (high + low - (top - bottom) * depth) / 2
      const middle = (front + back) / 2
      // Prefer the director's profile and elevation over small gains in magnification.
      const cost =
        (depth - middle) * (1 + 0.17 * Math.abs(bearing - bearings[0]) + 0.23 * Math.abs(elevation - elevations[0]))
      if (cost >= best || v * flat + depth * up < 0.55) continue
      best = cost
      const a = bearing + heading
      const place = (out: T.Vector3, d: number) => {
        const along = d * flat - v * up
        out.set(x + u * cos(a) + along * sin(a), v * flat + d * up, z - u * sin(a) + along * cos(a))
      }
      place(eye, depth)
      place(target, middle)
    }
  }
}

/** A travelling shot rather than a cut between two fixed perspectives.
 * The iris follows the current cue, never the number of frames drawn. The
 * locked field of view means the same frustum solver also protects the
 * touch rail during the descent. One pass over cached marks per moving frame.
 */
export class RiteOrbit {
  // Preserve the last rendered position across the next camera setup.
  // Interpolate the look point and the orbit separately, so a change of
  // angle can never take the lens through a head or through the floor.
  private owner?: object
  private shot = -1
  private readonly lastEye = v()
  private readonly lastFocus = v()
  private readonly source = v()
  private readonly focus = v()
  private readonly from = new T.Spherical()
  private readonly to = new T.Spherical()
  private readonly arm = v()
  private joining = false
  join(owner: object, shot: number, ticks: number, quiet: boolean, eye: T.Vector3, focus: T.Vector3) {
    if (owner !== this.owner || shot !== this.shot) {
      this.joining = owner === this.owner && shot === this.shot + 1
      this.owner = owner
      this.shot = shot
      this.source.copy(this.lastEye)
      this.focus.copy(this.lastFocus)
      this.from.setFromVector3(this.arm.subVectors(this.source, this.focus))
    }
    if (ticks >= 24 || quiet) this.joining = false
    if (this.joining) {
      const w = s(ticks, 0, 24)
      this.to.setFromVector3(this.arm.subVectors(eye, focus))
      const turn = this.to.theta - this.from.theta
      this.to.theta = this.from.theta + w * Math.atan2(sin(turn), cos(turn))
      this.to.radius = mix(this.from.radius, this.to.radius, w)
      this.to.phi = mix(this.from.phi, this.to.phi, w)
      focus.lerp(this.focus, 1-w)
      eye.setFromSpherical(this.to).add(focus)
    }
    this.lastEye.copy(eye)
    this.lastFocus.copy(focus)
  }
  private marks: Mark[] = []
  pan = 0
  lift = 0
  private axis = 0
  private rise = 0
  private readonly bearing = [0]
  private readonly tilt = [0]
  private readonly stillEye = v()
  private readonly stillTarget = v()
  private readonly axisVector = v()
  private format = 0
  private tick = -1
  private quiet = false
  lock(camera: T.PerspectiveCamera, points: Mark[], eye: T.Vector3, target: T.Vector3, heading: number) {
    // A turn from landscape to portrait cannot carry the old, much
    // narrower vertical framing through the next two-shot.
    if (this.format !== camera.aspect) {
      this.format = camera.aspect
      this.owner = undefined
      this.joining = false
    }
    this.marks = points
    this.stillEye.copy(eye)
    this.stillTarget.copy(target)
    const dir = this.axisVector.subVectors(eye, target).normalize()
    this.axis = Math.atan2(dir.x, dir.z) - heading
    this.rise = Math.asin(dir.y)
    this.tick = -1
  }
  track(camera: T.PerspectiveCamera, eye: T.Vector3, target: T.Vector3, x: number, z: number,
     heading: number, ticks: number, turn: number, quiet: boolean) {
    const frame = Math.min(60, ticks)
    if (frame === this.tick && this.quiet === quiet) return
    this.tick = frame
    this.quiet = quiet
    eye.copy(this.stillEye)
    target.copy(this.stillTarget)
    this.pan = this.lift = 0
    if (quiet || frame === 60) return
    const left = 1 - s(frame, 0, 60)
    // Move from high on the open shoulder to eye level. When the shot
    // starts from the floor sweep up first, then dive across the weapon.
    this.pan = turn * left
    this.lift = (.49 - this.rise * .64) * (1 - s(frame, 5, 58))
    this.bearing[0] = this.axis + this.pan
    this.tilt[0] = this.rise + this.lift
    fitShot(camera, this.marks, this.bearing, this.tilt, heading, x, z, eye, target)
    eye.lerp(target, -.21 * left)
  }
}

// Envelopes of the four authored Ringbreaker tracks in boss space. Include the
// sword arc and step back, the moving lintel, and the grounded boot after the fall.
const ringMarks: Mark[][] = [
  [
    [0, 0, 0],
    [0.8, 0, 0.3],
    [0, 4.7, 0],
    [1.6, 3.8, 1.1],
    [0.4, 2.7, -0.6],
    [0, 0, 4.5],
    [0, 1.9, 4.5],
    [0, 0, 2.45],
    [-1.25, 1.5, 3.6],
    [0, 0.9, 5.8],
    [1.9, 3.3, 1.7],
    [1.9, 5.2, 1.7],
    [3.5, 4.4, 1.8],
    [1.7, 5.2, -1.3],
    [0.4, 4.8, -0.6],
  ],
  [
    [0, 0, 0],
    [1.1, 0, 0.6],
    [0, 4.65, 0],
    [2.4, 3.8, 1.8],
    [3.4, 0.15, 1.8],
    [2.1, 4, 0.7],
    [1.7, 5.5, -1],
    [-1, 4.5, 0],
    [0, 4.8, -0.8],
    [1.8, 4.6, -2.8],
    [3.25, 4, -2.3],
    [0, 0, -4],
    [1.4, -0.1, -4.3],
    [1.4, 2, -4.3],
    [2.6, 0.2, -3],
  ],
  [
    [0, 0, 0],
    [1.1, 1.35, 0],
    [3.2, 0.27, 1.65],
    [0, 0, -4.2],
    [-0.5, 1.4, -3.65],
    [0, 1.7, -3.9],
    [1.4, -0.1, -4.3],
    [1.4, 2.1, -4.3],
    [0.9, 2.3, -3.1],
    [1.4, 1, -4.6],
    [2.7, 0.3, -2.8],
  ],
  [
    [0, 0, 0],
    [1.1, 1.35, 0],
    [3.2, 0.27, 1.65],
    [0, 0, -4.2],
    [0, 1.7, -3.9],
    [1.4, -0.1, -4.3],
    [1.4, 2, -4.3],
    [2.1, 0, -3.6],
    [2.1, 2, -3.6],
    [3, 0.35, -2.2],
  ],
]
const ringTravel = [-.88, -.67, -.81, .78]
const ringAngles = [
  [1.55, 1.82, 2.12, 0.87],
  [2.14, 1.74, 2.48, 1.35],
  [3.12, 2.85, 2.6, 3.32],
  [2.88, 3.14, 2.62, 3.48],
]

/** Actor-relative camera marks. Movement follows the action, not the time spent reading a prompt. */
export class RingCamera {
  eye = v()
  target = v()
  weight = 0
  private readonly travel = new RiteOrbit()
  private readonly mark = v()
  private readonly framing = v()
  private readonly restoreRotation = new T.Quaternion()
  private shot = -1
  private aspect = 0
  private fov = 0
  private height = 0
  private roll = 0
  private kick = 0
  private view?: RingDuel
  private fog?: T.FogExp2
  private density = 0
  private tint = new T.Color()
  private haze = new T.Color(0x364950)
  restore() {
    if (this.fog) {
      this.fog.color.copy(this.tint)
      this.fog.density = this.density
      this.fog = undefined
    }
    sight.duel.value.w = 0
  }
  clear() {
    this.restore()
    this.weight = 0
    this.view = undefined
  }
  frame(
    scene: T.Scene,
    camera: T.PerspectiveCamera,
    d: RingDuel,
    b: RingBody,
    liv: Performance | undefined,
    quiet: boolean,
    shake: boolean,
  ) {
    this.restore()
    if (this.view !== d) {
      this.view = d
      this.shot = -1
      this.weight = 0
    }
    const e = d.foe ?? d.remains
    const a = d.face,
      c = cos(a),
      sn = sin(a)
    const world = (x: number, y: number, z: number) => v(e.x + x * c + z * sn, y, e.y + z * c - x * sn)
    const t = d.moving ? d.age : 0,
      age = d.age
    const tall = 1 - s(camera.aspect, 0.48, 1.35)
    // Keep eyes and the point of contact above the lower safe area reserved for the prompt.
    const compose = (point: T.Vector3, x: number, y: number, z: number, pad: number, roll = 0) => {
      this.target.copy(point)
      this.eye
        .set(x * c + z * sn, y, z * c - x * sn)
        .multiplyScalar(1 + pad * tall)
        .add(point)
      this.eye.y = max(0.34, this.eye.y)
      this.roll = roll
    }
    this.kick = 0
    let impact = 0
    if (d.mode === 'rise') {
      this.weight = s(age, 0, 23)
      const burst = s(age, 71, 166),
        stand = s(age, 137, 202)
      const pit = world(0.26, 0.26 + burst * 1.73, 0)
      const face = b.visor.clone()
      face.y = max(1.5, face.y)
      if (age < 119) {
        // Skim the broken ground, then follow the hand through the dust.
        const track = s(age, 16, 104)
        pit.lerp(b.hand, 0.28 * s(age, 25, 48) * (1 - s(age, 75, 104)))
        pit.y = max(0.34, pit.y)
        compose(pit, 2.1 - track * 2.7, 0.86 - 0.55 * track, 4.55 - track * 1.23, 0.29, -0.024 * track)
      } else if (age < 193 && !quiet) {
        const lift = s(age, 119, 193)
        // The reveal is filmed across his chest, at the height of a human shoulder.
        face.y -= 0.24
        compose(face, -1.69 + lift * 2.55, -0.77 - lift * 0.39, 3.54 - lift * 1.63, 0.32, 0.022 * (1 - lift))
      } else {
        const push = s(age, 193, 245)
        compose(world(0, 1.94 + stand * 0.34, 0), 1.46 - push * 0.82, -1.31, 5.48 + 0.65 * push, 0.35)
      }
      this.kick = hit(age, 46) * 0.085 + hit(age, 118) * 0.14 + hit(age, 218) * 0.18
    } else if (liv) {
      this.weight = 1
      if (
        this.shot !== d.phase ||
        this.aspect !== camera.aspect ||
        this.fov !== camera.getEffectiveFOV() ||
        this.height !== promptHeight()
      ) {
        this.shot = d.phase
        this.aspect = camera.aspect
        this.fov = camera.getEffectiveFOV()
        this.height = promptHeight()
        fitShot(
          camera,
          ringMarks[d.phase],
          ringAngles[d.phase],
          d.phase < 2 ? [0.12, 0.35, 0.54] : [0.41, 0.23, 0.12],
          d.face,
          e.x,
          e.y,
          this.mark,
          this.framing,
        )
        this.travel.lock(camera, ringMarks[d.phase], this.mark, this.framing, d.face)
      }
      this.travel.track(camera, this.mark, this.framing, e.x, e.y, d.face,
        Math.max(d.age, d.beat.ticks), ringTravel[d.phase], quiet)
      this.roll = 0
      this.eye.copy(this.mark)
      this.target.copy(this.framing)
      if (!quiet) {
        // In portrait, move in on the shoulder while Liv is braced. Restore
        // the wider framing as soon as the sword hits to cover the full fall.
        const pull =
          d.phase === 0
            ? 0.13 * (1 - s(t, 6, 56))
            : d.phase === 1
              ? 0.09 * s(t, 34, 81) - (0.18 + 0.12 * s(t, 0, 20)) * tall * (1 - s(t, 22, 48))
              : d.phase === 2
                ? 0.1 * (1 - s(t, 5, 30))
                : 0.17 * s(t, 41, 117)
        this.eye.lerp(this.target, -pull)
        const crash = d.phase === 1 && t >= 76
        impact = crash ? 76 : contactFrames[d.phase]
        const force = crash ? 0.14 : d.phase === 0 ? 0.06 : d.phase === 1 ? 0.12 : d.phase === 2 ? 0.075 : 0.09
        this.kick = force * hit(t, impact, d.phase === 3 ? 0.19 : 0.14)
      }
    } else if (d.mode === 'dead' || d.mode === 'hunt') {
      if (this.weight > 0) this.weight = 1 - s(age, 0, d.mode === 'dead' ? 38 : 27)
      if (this.weight < 0.002) this.weight = 0
    } else this.weight = 0
    if (this.weight <= 0) return
    if (quiet) {
      if (d.mode === 'rise') compose(world(0, 2.25, 0), 2.8, 0.72, 6.35, 0.62)
      this.kick = this.roll = 0
    }
    if (!shake) this.kick = 0
    const w = this.weight
    const original = this.restoreRotation.copy(camera.quaternion)
    if (w === 1) camera.position.copy(this.eye)
    else camera.position.lerp(this.eye, w)
    if (liv) this.travel.join(d, d.phase, Math.max(d.moving ? 22 + d.age : d.age, d.beat.ticks), quiet, camera.position, this.target)
    if (liv && this.kick) {
      // Recoil in the encounter plane with a damped rebound. Reading time
      // at a prompt cannot change the direction or phase of an impact.
      const recoil = this.kick * sin((t - impact) * 0.66)
      camera.position.y += d.phase === 3 ? recoil : -recoil
      camera.position.x += c * recoil * 0.36
      camera.position.z -= sn * recoil * 0.36
    } else if (this.kick) {
      camera.position.y += this.kick * sin(d.clock * 1.77)
      camera.position.x += this.kick * 0.58 * cos(d.clock * 1.21)
    }
    camera.lookAt(this.target)
    camera.rotateZ(this.roll + this.kick * 0.12)
    camera.quaternion.slerp(original, 1 - w)
    sight.duel.value.set(this.target.x, this.target.y, this.target.z, w)
    // A cold layer of fog isolates the foreground. Preserve the world's own weather afterwards.
    if (scene.fog instanceof T.FogExp2) {
      this.fog = scene.fog
      this.tint.copy(this.fog.color)
      this.density = this.fog.density
      this.fog.color.lerp(this.haze, w * 0.76)
      this.fog.density = mix(this.density, Math.min(0.095, 0.55 / this.eye.distanceTo(this.target)), w)
    }
  }
}
