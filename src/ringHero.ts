import { Euler, MathUtils, Quaternion, Vector3 } from 'three'
import { KNOT_TIP, curve } from './redKnot.ts'
import type { LivRig } from './livRig.ts'
import type { RingBody } from './ringBody.ts'
import type { RingDuel } from './ringbreaker.ts'

const { PI, sin, atan2 } = Math
const { smoothstep: ease, lerp } = MathUtils
const up = new Vector3(0, 1, 0)
const vec = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)
const rotation = (x: number, y: number, z: number) => new Quaternion().setFromEuler(new Euler(x, y, z, 'YXZ'))
const direction = (x: number, y: number, z: number) => rotation(-atan2(y, Math.hypot(x, z)), atan2(x, z), 0)
const edge = atan2(curve(1) + 0.022, KNOT_TIP)
type Triplet = [number, number, number]
interface Pose {
  hips: Triplet
  chest: Triplet
  hand: Triplet
  sword: Triplet
  free: Triplet
  link: number
  look: number
}

function key(hips: Triplet, chest: Triplet, hand: Triplet, sword: Triplet, free: Triplet, link: number, look: number): Pose {
  return { hips, chest, hand, sword, free, link, look }
}

// The poses at the end of one hold are also the start of the next. Positions are metres
// in Liv's frame. Weapon angles describe the blade in hand, before contact correction.
const ready = key([0, 0.81, 0.02], [0.21, -0.37, 0.07], [0.28, 1.01, 0.36], [-0.35, 0.9, 0.28], [-0.3, 1.16, 0.45], 0, -0.52)
const coil = key([0.04, 0.59, -0.085], [0.72, -0.54, -0.15], [0.12, 0.9, -0.35], [-0.17, 2.4, -0.54], [-0.18, 1.07, 0.59], 0, -0.36)
const launch = key([0, 0.95, 0.18], [0.52, 0.23, -0.24], [0.32, 0.93, -0.2], [0.12, 2.61, -0.61], [-0.24, 1.72, 0.69], 0, -0.46)
const hook = key([0.03, 0.82, 0], [0.52, 0.49, -0.19], [0.62, 1.14, -0.27], [0.28, 2.12, -0.79], [-0.32, 1.28, 0.72], 0, 0.44)
const catchHold = key([0, 0.48, -0.045], [0.94, 0.37, -0.29], [0.46, 1.1, 0.08], [-0.51, 1.46, -0.32], [-0.19, 0.67, 0.67], 0, 0.37)
const mount = key([0, 0.62, -0.09], [0.58, 0.15, 0.06], [0.32, 1.39, 0.31], [-0.96, 0.79, -0.67], [-0.24, 0.81, 0.67], 0, 0.56)
const overhead = key([0.03, 0.77, -0.07], [-0.13, -0.39, 0.25], [0.2, 1.68, 0.22], [-2.23, 0.43, -0.25], [0, 1.47, 0.38], 1, 0.37)
const impact = key([-0.04, 0.55, 0.09], [0.85, 0.38, -0.2], [0.035, 1.12, 0.62], [1.22, -0.13, -0.3], [-0.23, 0.86, 0.61], 1, 0.8)
const rip = key([-0.08, 0.48, -0.05], [0.91, 0.73, -0.28], [-0.35, 0.72, 0.56], [0.66, -0.83, -0.66], [-0.41, 1.12, 0.33], 0, 0.52)
const bail = key([0, 0.75, 0], [0.22, 0.91, -0.48], [0.35, 1.26, -0.36], [0.26, 2.14, -0.61], [-0.63, 1.31, 0.19], 0, 0.86)
const brace = key([0.01, 0.78, 0.02], [0.48, -0.21, 0.19], [0.54, 1.36, 0.1], [-0.48, 1.51, -0.47], [-0.41, 1.05, 0.59], 0, 0.38)
const land = key([-0.04, 0.43, 0.09], [1.05, 0.48, 0.16], [0.58, 0.67, 0.14], [0.24, 2.01, -0.76], [-0.25, 0.13, 0.68], 0, 0.25)
const wind = key([0.03, 0.76, -0.07], [0.22, -0.64, -0.09], [0.4, 1.25, 0.24], [-0.93, 0.31, -0.27], [-0.24, 1.22, 0.47], 0, 0.19)
const raise = key([0.025, 0.905, -0.035], [-0.12, -0.49, -0.14], [0.08, 1.77, 0.33], [0.38, 0.14, -1], [0, 1.58, 0.28], 1, 0.31)
const drive = key([-0.05, 0.65, 0.225], [0.76, 0.21, -0.14], [0.04, 1.04, 0.84], [0.39, 0.17, -1], [-0.08, 1.12, 0.64], 1, 0.32)
const strain = key([-0.04, 0.575, 0.275], [0.86, 0.28, -0.18], [0.035, 1.01, 0.92], [0.32, 0.18, -1], [-0.06, 1.09, 0.67], 1, 0.36)
const pull = key([0.06, 0.81, -0.055], [-0.14, -0.75, 0.11], [0.51, 1.39, 0.055], [0.33, 0.18, -1], [-0.31, 0.94, -0.01], 0, 0.16)
const draw = key([0, 0.8, -0.02], [0.09, -0.36, 0.08], [0.42, 0.89, -0.14], [0.44, 2.15, -0.13], [-0.29, 0.87, -0.065], 0, 0.21)
const sight = key([-0.03, 0.745, 0.085], [0.29, 0.38, -0.04], [0.42, 0.83, -0.025], [0.33, 2.34, -0.13], [-0.13, 1.19, 0.63], 0, 0.17)
const fire = key([-0.04, 0.735, 0.12], [0.32, 0.46, -0.085], [0.45, 0.84, 0.03], [0.36, 2.33, -0.16], [-0.1, 1.25, 0.75], 0, 0.17)
const kick = key([-0.02, 0.76, 0.048], [0.08, 0.24, 0.14], [0.48, 0.93, -0.14], [0.32, 2.13, -0.05], [-0.18, 1.45, 0.41], 0, 0.12)
const lower = key([0.02, 0.91, -0.04], [0.04, -0.11, 0.03], [0.34, 0.9, 0.06], [0.44, 2.18, -0.21], [-0.28, 0.92, 0.16], 0, 0.28)
const guard = key([0, 0.9, 0], [0.09, -0.22, 0.04], [0.32, 1.03, 0.26], [0.54, 1.12, -0.15], [-0.28, 0.92, 0.01], 0, 0.32)

type Track = [number, Pose][]
const tracks: Track[] = [
  [
    [0, ready],
    [10, coil],
    [20, launch],
    [42, hook],
    [61, catchHold],
    [68, mount],
    [78, mount],
  ],
  [
    [0, mount],
    [11, overhead],
    [22, impact],
    [25, impact],
    [32, rip],
    [46, bail],
    [68, brace],
    [74, land],
    [79, land],
    [99, wind],
  ],
  [
    [0, wind],
    [15, raise],
    [21, raise],
    [30, drive],
    [35, drive],
    [46, strain],
    [60, pull],
    [67, draw],
    [78, sight],
  ],
  [
    [0, sight],
    [19, fire],
    [23, fire],
    [27, kick],
    [42, sight],
    [52, sight],
    [84, lower],
    [110, guard],
    [120, guard],
  ],
]

/** Render from the encounter clock, even while the world is held for an input. */
export function finishMotion(d: RingDuel, body: RingBody, rig: LivRig, time: number) {
  const phase = d.phase
  const tick = d.moving ? d.age : 0
  const foe = d.foe!
  const origin = vec(foe.x, 0, foe.y)
  const world = (x: number, y: number, z: number) => vec(x, y, z).applyAxisAngle(up, d.face).add(origin)
  const track = tracks[phase]
  let i = 1
  while (i < track.length - 1 && tick > track[i][0]) i++
  const [from, a] = track[i - 1],
    [to, b] = track[i]
  const u = ease(tick, from, to)
  const blend = (name: 'hips' | 'chest' | 'hand' | 'free') => vec(...a[name]).lerp(vec(...b[name]), u)
  const hips = blend('hips'),
    torso = blend('chest')
  const blade = rotation(...a.sword).slerp(rotation(...b.sword), u)
  const right = blend('hand'),
    left = blend('free')
  const breath = sin(3.42 * time) * 0.75 + sin(5.3 * time) * 0.25
  const hero = rig.root.position
  const stand = world(1.39, 0, -4.12)
  const perch = body.back
  const arc = (v: number) => 4 * v * (1 - v)
  const travel = (start: number, end: number) => MathUtils.clamp((tick - start) / (end - start), 0, 1)
  const fly = phase === 0 ? travel(13, 59) : 1
  const off = phase === 1 ? travel(36, 72) : Number(phase > 1)
  const air = arc(fly) + arc(off)
  const hold = ease(fly, 0.68, 1) * (1 - ease(off, 0, 0.52))
  const turn = phase === 1 ? sin((PI * tick) / 18) * hold : 0
  const step = phase === 3 ? ease(tick, 55, 96) : 0
  const retreat = vec(0.66, 0, 0.57).applyAxisAngle(up, d.face)
  const heading = d.face - 1.19
  let yaw = heading
  if (phase === 0) {
    // Drive off the front leg, clear the gauntlet and catch the near rim of the backplate.
    const start = vec(d.start.x, 0, d.start.y)
    hero.copy(start).lerp(perch, fly)
    hero.addScaledVector(vec(1.54, 1.45, 0).applyAxisAngle(up, d.face), arc(fly))
  } else if (phase === 1) {
    // Release before the giant rolls onto the backplate. Once airborne the path
    // must not inherit the falling body's acceleration.
    hero
      .copy(perch)
      .lerp(world(0.46, 2.65, -0.87), ease(tick, 29, 39))
      .lerp(stand, off)
    hero.addScaledVector(vec(0.67, 1.03, -0.12).applyAxisAngle(up, d.face), arc(off))
  } else {
    hero.copy(stand).addScaledVector(retreat, step)
  }
  if (phase < 2) {
    const toShoulder = body.shoulder.clone().sub(perch).applyAxisAngle(up, -d.face)
    const saddle = atan2(toShoulder.x, toShoulder.z)
    const facing = phase === 1 ? lerp(saddle, 0.61, ease(tick, 19, 23)) : saddle
    yaw = d.face + lerp(lerp(-PI, facing, ease(fly, 0.11, 0.91)), heading, ease(off, 0, 0.84))
  }
  rig.root.rotation.set(0, yaw, 0, 'YXZ')
  const local = (point: Vector3) => point.clone().sub(hero).applyAxisAngle(up, -yaw)
  const slash = phase === 1 ? ease(tick, 13, 21) * (1 - ease(tick, 22, 25)) : 0
  const stab = phase === 2 ? ease(tick, 9, 17) * (1 - ease(tick, 47, 59)) : 0
  if (slash || stab) {
    const target = local(slash ? body.shoulder : body.neck).sub(right)
    // Align the cutting edge, including the offset of the curved tip from the handle.
    const intent = direction(target.x, target.y, target.z).multiply(rotation(0, -edge, 0))
    blade.slerp(intent, slash + stab)
  }
  const drawAt = phase === 2 ? ease(tick, 66, 78) : Number(phase === 3)
  const pistol = phase === 3 || (phase === 2 && tick >= 65)
  const kickAt = phase === 3 ? ease(tick, 23, 26) * (1 - ease(tick, 28, 42)) : 0
  const lowerAt = phase === 3 ? ease(tick, 54, 86) : 0
  const palm = rotation(0.57, 0.05, 1.31)
  if (pistol) {
    const target = local(body.visor).sub(left)
    const aim = direction(target.x, target.y, target.z)
    // Barrel is 88 mm above the grip. Offset the pitch to hit the slit at point-blank range.
    aim.multiply(rotation(Math.asin(Math.min(0.97, 0.088 / target.length())) - 0.46 * kickAt, 0, -0.14 * kickAt))
    palm
      .copy(rotation(1.72, -0.17, -0.09))
      .slerp(aim, drawAt)
      .slerp(rotation(1.52, -0.49, 0), lowerAt)
  }
  const catchAt = hold * (phase === 1 ? 1 - ease(tick, 0, 9) : 1)
  if (catchAt) left.lerp(local(body.neck).multiplyScalar(0.69), catchAt)
  const support = ease(fly, 0.5, 0.94) * (1 - ease(off, 0, 0.51))
  const feet = [-1, 1].map((s) => {
    const front = s < 0
    const point = vec(0.19 * s, 0.099, front ? 0.26 : -0.26)
    const pitch = air * (front ? 0.38 : 1.04)
    const jump = phase === 0 ? fly : off
    point.lerp(vec(0.19 * s, front ? 0.47 : 0.27, front ? 0.27 : -0.39), arc(jump))
    point.lerp(vec(0.145 * s, front ? 0.14 : 0.24, front ? 0.125 : -0.09), support)
    if (phase === 3) {
      // Two short pivots of the outside boot around one full step of the other boot.
      // Subtract the root's retreat so the other sole stays fixed during each transfer.
      const lead = ease(tick, 64, 87),
        first = ease(tick, 51, 64),
        last = ease(tick, 87, 98)
      const plant = front ? lead : (first + last) * 0.5
      point.addScaledVector(retreat.clone().applyAxisAngle(up, -heading), plant - step)
      point.y += front ? arc(lead) * 0.12 : (arc(first) + arc(last)) * 0.1
    }
    return { point, pitch: pitch + support * (front ? 0.14 : 0.76) }
  })
  const strainAt = phase === 2 ? ease(tick, 31, 37) * (1 - ease(tick, 45, 54)) : 0
  const strainShake = strainAt * sin(time * 61)
  hips.y += 0.011 * breath + 0.008 * strainShake - 0.128 * arc(step)
  torso.z += turn * 0.26 + 0.019 * breath
  torso.x += 0.014 * breath + 0.02 * strainShake
  rig.perform({
    time,
    pelvis: hips,
    spine: new Euler(torso.x, torso.y, torso.z, 'YXZ'),
    gaze: new Euler(lerp(a.look, b.look, u) + breath * 0.017, torso.y * 0.25, -0.13 * turn, 'YXZ'),
    feet,
    right,
    blade,
    left,
    palm,
    linked: lerp(a.link, b.link, u),
    air,
    turn,
  })
  const trail = (phase === 1 && tick > 13 && tick < 28) || (phase === 2 && ((tick > 20 && tick < 32) || (tick > 50 && tick < 63)))
  return { hero, pistol, kickAt, trail }
}
