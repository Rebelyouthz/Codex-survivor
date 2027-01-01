import { DANAKIL, SOCOTRA, TIANMEN, isAerie } from './aerie.ts'
import { ARECIBO, PHAROS, isStation } from './farStations.ts'
import { Euler, MathUtils, Quaternion, Vector3 } from 'three'
import { KNOT_TIP, curve } from './redKnot.ts'
import type { LivRig } from './livRig.ts'
import type { RingBody } from './ringBody.ts'
import type { WardenFinale } from './wardenFinale.ts'
import type { RingDuel } from './ringbreaker.ts'

const { PI, sin, atan2 } = Math
const { smoothstep: ease, lerp } = MathUtils
const up = new Vector3(0, 1, 0)
const vec = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)
const rotation = (x: number, y: number, z: number) => new Quaternion().setFromEuler(new Euler(x, y, z, 'YXZ'))
const sightAngle = new Euler(), sightPose = new Quaternion()
const direction = (x: number, y: number, z: number) =>
  sightPose.setFromEuler(sightAngle.set(-atan2(y, Math.hypot(x, z)), atan2(x, z), 0, 'YXZ'))
const edge = atan2(curve(1) + 0.022, KNOT_TIP)
type Triplet = [number, number, number]
interface Pose {
  hips: Triplet
  chest: Triplet
  hand: Triplet
  sword: Quaternion
  free: Triplet
  link: number
  look: number
}

function key(hips: Triplet, chest: Triplet, hand: Triplet, sword: Triplet, free: Triplet, link: number, look: number): Pose {
  return { hips, chest, hand, sword: rotation(...sword), free, link, look }
}

// The poses at the end of one hold are also the start of the next. Positions are metres
// in Liv's frame. Weapon angles describe the blade in hand, before contact correction.
const ready = key([0, 0.81, 0.02], [0.21, -0.37, 0.07], [0.28, 1.01, 0.36], [-0.35, 0.9, 0.28], [-0.3, 1.16, 0.45], 0, -0.52)
const coil = key([0.04, 0.59, -0.085], [0.72, -0.54, -0.15], [0.12, 0.9, -0.35], [-0.17, 2.4, -0.54], [-0.18, 1.07, 0.59], 0, -0.36)
const launch = key([0, 0.95, 0.18], [0.52, 0.23, -0.24], [0.32, 0.93, -0.2], [0.12, 2.61, -0.61], [-0.24, 1.72, 0.69], 0, -0.46)
const hook = key([0.03, 0.82, 0], [0.52, 0.49, -0.19], [0.62, 1.14, -0.27], [0.28, 2.12, -0.79], [-0.32, 1.28, 0.72], 0, 0.44)
const catchHold = key([0, 0.48, -0.045], [0.94, 0.37, -0.29], [0.46, 1.1, 0.08], [-0.51, 1.46, -0.32], [-0.19, 0.67, 0.67], 0, 0.37)
const mount = key([0, 0.62, -0.09], [0.58, 0.15, 0.06], [0.32, 1.39, 0.31], [-0.96, 0.79, -0.67], [-0.24, 0.81, 0.67], 0, 0.56)
const overhead = key([0.03, 0.77, -0.07], [-0.13, -0.39, 0.25], [0.2, 1.68, 0.22], [-1.79, 0.43, -0.25], [0, 1.47, 0.38], 1, 0.37)
const impact = key([-0.04, 0.55, 0.09], [0.85, 0.38, -0.2], [0.035, 1.31, 0.2], [0.55, -0.19, 0], [-0.23, 0.86, 0.61], 1, 0.8)
const rip = key([-0.08, 0.48, -0.05], [0.91, 0.73, -0.28], [-0.35, 0.72, 0.56], [0.66, -0.83, -0.66], [-0.41, 1.12, 0.33], 0, 0.52)
const bail = key([0, 0.75, 0], [0.22, 0.91, -0.48], [0.35, 1.26, -0.36], [0.26, 2.14, -0.61], [-0.63, 1.31, 0.19], 0, 0.86)
const brace = key([0.01, 0.78, 0.02], [0.48, -0.21, 0.19], [0.54, 1.36, 0.1], [-0.48, 1.51, -0.47], [-0.41, 1.05, 0.59], 0, 0.38)
const land = key([-0.04, 0.43, 0.09], [1.05, 0.48, 0.16], [0.58, 0.67, 0.14], [0.24, 2.01, -0.76], [-0.25, 0.13, 0.68], 0, 0.25)
const wind = key([0.03, 0.76, -0.07], [0.22, -0.64, -0.09], [0.4, 1.25, 0.24], [-0.93, 0.31, -0.27], [-0.24, 1.22, 0.47], 0, 0.19)
const raise = key([0.025, 0.905, -0.035], [-0.12, -0.49, -0.14], [0.08, 1.77, 0.33], [0.38, 0.14, -1], [0, 1.58, 0.28], 1, 0.31)
const drive = key([-0.05, 0.65, 0.225], [0.76, 0.21, -0.14], [0.04, 1.04, 0.42], [0.39, 0.17, -1], [-0.08, 1.12, 0.64], 1, 0.32)
const strain = key([-0.04, 0.575, 0.275], [0.86, 0.28, -0.18], [0.035, 1.01, 0.71], [0.32, 0.18, -1], [-0.06, 1.09, 0.67], 1, 0.36)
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
    [8, overhead],
    [22, impact],
    [25, impact],
    [31, rip],
    [52, bail],
    [62, brace],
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
    [57, pull],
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

// perform() copies these values to the bones before returning. No sampled
// vector escapes the call, including when a mirror captures a pose.
const sampled = { hips: vec(), torso: vec(), blade: new Quaternion(), right: vec(), left: vec(), linked: 0, look: 0 }
const points = [{ point: vec(), pitch: 0 }, { point: vec(), pitch: 0 }]
const spineAngle = new Euler(), gazeAngle = new Euler(), palmAngle = new Euler(), palmPose = new Quaternion()
const bladeEdge = rotation(0, -edge, 0), freePalm = rotation(0.57, 0.05, 1.31)
const drawPalm = rotation(1.72, -0.17, -0.09), lowPalm = rotation(1.52, -0.49, 0)
const standAt = vec(), retreatBy = vec(), to = vec(), tmp = vec()
const arc = (v: number) => 4 * v * (1 - v)
const swordLength = Math.hypot(KNOT_TIP, curve(1) + 0.022)
function blend(out: Vector3, a: Triplet, b: Triplet, t: number) {
  out.set(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t))
}
function sample(track: Track, tick: number) {
  let i = 1
  while (i < track.length - 1 && tick > track[i][0]) i++
  const [from, a] = track[i - 1],
    [end, b] = track[i]
  const u = ease(tick, from, end)
  blend(sampled.hips, a.hips, b.hips, u)
  blend(sampled.torso, a.chest, b.chest, u)
  blend(sampled.right, a.hand, b.hand, u)
  blend(sampled.left, a.free, b.free, u)
  sampled.blade.slerpQuaternions(a.sword, b.sword, u)
  sampled.linked = lerp(a.link, b.link, u)
  sampled.look = lerp(a.look, b.look, u)
  return sampled
}

// Integrate a short ramp in velocity at take-off and on load transfer.
// The middle of the jump still describes an unpowered parabolic arc.
function flight(tick: number, start: number, end: number) {
  const x = tick - start, span = end - start
  if (x <= 0) return 0
  if (x >= span) return 1
  const ramp = 5, cruise = span - ramp
  if (x < ramp) return x * x / (2 * ramp * cruise)
  if (x > cruise) return 1 - (span - x) ** 2 / (2 * ramp * cruise)
  return (x - 0.5 * ramp) / cruise
}

/** Render from the encounter clock, even while the world is held for an input. */
export function finishMotion(d: RingDuel, body: RingBody, rig: LivRig, time: number, bore = 0.088 * 0.73) {
  const phase = d.phase
  const tick = d.moving ? d.performanceAge : 0
  const foe = d.foe!
  const origin = tmp.set(foe.x, 0, foe.y)
  const track = tracks[phase]
  const { hips, torso, blade, right, left, linked, look } = sample(track, tick)
  const breath = sin(3.42 * time) * 0.75 + sin(5.3 * time) * 0.25
  const hero = rig.root.position
  const stand = standAt.set(1.39, 0, -4.12).applyAxisAngle(up, d.face).add(origin)
  const perch = body.back
  const fly = phase === 0 ? flight(tick, 13, 59) : 1
  const off = phase === 1 ? flight(tick, 36, 72) : Number(phase > 1)
  const air = arc(fly) + arc(off)
  const hold = ease(fly, 0.68, 1) * (1 - ease(off, 0, 0.52))
  const turn = phase === 1 ? sin((PI * tick) / 18) * hold : 0
  const step = phase === 3 ? ease(tick, 55, 96) : 0
  const retreat = retreatBy.set(0.66, 0, 0.57).applyAxisAngle(up, d.face)
  const heading = d.face - 1.19
  let yaw = heading
  if (phase === 0) {
    // Drive off the front leg, clear the gauntlet and catch the near rim of the backplate.
    hero.set(d.start.x, 0, d.start.y).lerp(perch, fly)
    hero.addScaledVector(tmp.set(1.54, 1.45, 0).applyAxisAngle(up, d.face), arc(fly))
  } else if (phase === 1) {
    // Release before the giant rolls onto the backplate. Once airborne the path
    // must not inherit the falling body's acceleration.
    hero
      .copy(perch)
      .lerp(to.set(0.46, 2.65, -0.87).applyAxisAngle(up, d.face).add(origin), ease(tick, 29, 39))
      .lerp(stand, off)
    hero.addScaledVector(tmp.set(0.67, 1.03, -0.12).applyAxisAngle(up, d.face), arc(off))
  } else {
    hero.copy(stand).addScaledVector(retreat, step)
  }
  if (phase < 2) {
    const toShoulder = tmp.subVectors(body.shoulder, perch).applyAxisAngle(up, -d.face)
    const saddle = atan2(toShoulder.x, toShoulder.z)
    const facing = phase === 1 ? lerp(saddle, 0.61, ease(tick, 19, 23)) : saddle
    yaw = d.face + lerp(lerp(-PI, facing, ease(fly, 0.11, 0.91)), heading, ease(off, 0, 0.84))
  }
  rig.root.rotation.set(0, yaw, 0, 'YXZ')
  const slash = phase === 1 ? ease(tick, 18, 22) * (1 - ease(tick, 22, 26)) : 0
  const stab = phase === 2 ? ease(tick, 9, 17) * (1 - ease(tick, 51, 61)) : 0
  if (slash || stab) {
    const target = to.subVectors(slash ? body.shoulder : body.neck, hero).applyAxisAngle(up, -yaw).sub(right)
    // Align the cutting edge, including the offset of the curved tip from the handle.
    const intent = direction(target.x, target.y, target.z).multiply(bladeEdge)
    blade.slerp(intent, slash + stab)
    // First touch belongs to the point. Keep the handle free to drive the
    // steel deeper only after the crack has opened.
    const touch = slash || ease(tick, 22, 26) * (1 - ease(tick, 40, 46))
    const depth = slash ? 0 : 0.28 * ease(tick, 30, 46) - 0.32 * (1 - ease(tick, 21, 30))
    right.addScaledVector(target, touch * (1 - (swordLength - depth) / target.length()))
  }
  const drawAt = phase === 2 ? ease(tick, 66, 78) : Number(phase === 3)
  const pistol = phase === 3 || (phase === 2 && tick >= 65)
  const kickAt = phase === 3 ? ease(tick, 23, 26) * (1 - ease(tick, 28, 42)) : 0
  const lowerAt = phase === 3 ? ease(tick, 54, 86) : 0
  const palm = pistol ? palmPose : freePalm
  if (pistol) {
    const target = to.subVectors(body.visor, hero).applyAxisAngle(up, -yaw).sub(left)
    const aim = direction(target.x, target.y, target.z)
    // Include the pistol model’s cross-section scale. Offset the pitch to hit the slit at point-blank range.
    const pitch = Math.asin(Math.min(0.97, bore / target.length())) - 0.46 * kickAt
    aim.multiply(palmPose.setFromEuler(palmAngle.set(pitch, 0, -0.14 * kickAt, 'YXZ')))
    palm.copy(drawPalm).slerp(aim, drawAt).slerp(lowPalm, lowerAt)
  }
  const catchAt = hold * (phase === 1 ? 1 - ease(tick, 0, 9) : 1)
  if (catchAt) {
    // Brace on the inner rim, between the helm and the detachable lintel.
    const rim = to.copy(body.neck).lerp(body.shoulder, 0.52).lerp(perch, 0.4).sub(hero).applyAxisAngle(up, -yaw)
    rim.y += 0.24
    left.lerp(rim, catchAt)
  }
  const support = ease(fly, 0.5, 0.94) * (1 - ease(off, 0, 0.51))
  for (let i = 0; i < points.length; i++) {
    const front = i === 0, s = front ? -1 : 1
    const point = points[i].point.set(0.19 * s, 0.099, front ? 0.26 : -0.26)
    const pitch = air * (front ? 0.38 : 1.04)
    const jump = phase === 0 ? fly : off
    point.lerp(tmp.set(0.19 * s, front ? 0.47 : 0.27, front ? 0.27 : -0.39), arc(jump))
    point.lerp(tmp.set(0.145 * s, front ? 0.14 : 0.24, front ? 0.125 : -0.09), support)
    if (phase === 3) {
      // Two short pivots of the outside boot around one full step of the other boot.
      // Subtract the root's retreat so the other sole stays fixed during each transfer.
      const lead = ease(tick, 64, 87),
        first = ease(tick, 51, 64),
        last = ease(tick, 87, 98)
      const plant = front ? lead : (first + last) * 0.5
      point.addScaledVector(tmp.copy(retreat).applyAxisAngle(up, -heading), plant - step)
      point.y += front ? arc(lead) * 0.12 : (arc(first) + arc(last)) * 0.1
    }
    points[i].pitch = pitch + support * (front ? 0.14 : 0.76)
  }
  // A missed cue buys another try. Recoil into the planted leg while
  // keeping both grips on the prop, then settle before the ring reopens.
  const recoil = !d.moving && d.age < 0 ? sin(PI * (d.age + 15) / 15) ** 2 : 0
  // The left hand stays pegged to the rim or the sight. Sink into the
  // supporting leg and draw the right elbow back as the next cue arrives.
  const brace = d.beat.gather(tick)
  hips.y -= 0.085 * recoil + (phase === 1 ? .042 : .084) * brace
  torso.y += (phase === 1 ? -.23 : phase === 2 ? .18 : -.105) * brace
  torso.x += .093 * brace
  right.z -= .085 * brace
  right.y += (phase === 0 ? -.08 : .115) * brace
  if (linked) left.z -= .085 * brace
  torso.x += 0.16 * recoil
  right.z -= 0.09 * recoil
  const strainAt = phase === 2 ? ease(tick, 31, 37) * (1 - ease(tick, 45, 54)) : 0
  const strainShake = strainAt * sin(time * 61)
  hips.y += 0.011 * breath + 0.008 * strainShake - 0.128 * arc(step)
  torso.z += turn * 0.26 + 0.019 * breath
  torso.x += 0.014 * breath + 0.02 * strainShake
  rig.perform({
    time,
    pelvis: hips,
    spine: spineAngle.set(torso.x, torso.y, torso.z, 'YXZ'),
    gaze: gazeAngle.set(look + breath * 0.017, torso.y * 0.25, -0.13 * turn, 'YXZ'),
    feet: points,
    right,
    blade,
    left,
    palm,
    linked,
    air,
    turn,
  })
  const trail = (phase === 1 && tick > 13 && tick < 28) || (phase === 2 && ((tick > 20 && tick < 32) || (tick > 50 && tick < 63)))
  return { hero, pistol, kickAt, trail }
}

// A cue holds the last loaded pose for as long as the player needs. The next
// movement starts on that same key, with a different line of attack per foe.
const bind = key([-0.07, 0.62, -0.07], [0.19, -0.62, -0.24], [0.31, 1.24, 0.34], [-0.85, 0.87, -0.45], [-0.21, 1.28, 0.54], 0, -0.68)
const haul = key([0.06, 0.83, -0.14], [-0.18, -0.83, 0.12], [0.45, 1.37, 0.12], [-0.35, 1.44, -0.69], [-0.34, 1.23, 0.1], 0, -0.45)
const climb = key([0, 0.59, -0.09], [0.53, -0.48, 0.2], [0.26, 1.4, 0.21], [-1.23, 0.56, 0.08], [0, 1.18, 0.12], 1, -0.62)
const pin = key([-0.06, 0.55, 0.06], [0.83, -0.61, 0.16], [0.48, 0.94, 0.31], [0.7, 0.29, -1.02], [-0.27, 0.54, 0.61], 0, 0.27)
const twist = key([0.04, 0.67, -0.12], [0.16, -0.86, 0.09], [0.55, 1.31, 0.04], [-0.1, 1.16, -1.18], [-0.39, 0.73, 0.41], 0, 0.21)
const cutThrough = key([-0.08, 0.64, 0.09], [0.65, 0.78, -0.26], [-0.24, 0.88, 0.43], [0.48, -0.99, -0.81], [-0.38, 0.99, 0.07], 1, 0.18)
const sink = key([-0.04, 0.48, 0.07], [0.93, 0.54, 0.11], [-0.16, 0.72, 0.47], [0.46, -0.59, -0.61], [-0.18, 0.23, 0.59], 0, 0.19)
const lowGun = key([0, 0.83, 0], [0.14, 0.18, 0], [0.11, 1.06, 0.35], [0.56, -0.13, 0], [-0.02, 1.02, 0.4], 0, -0.24)
const aimGun = key([-0.04, 0.72, 0.07], [0.31, 0.24, -0.08], [0.05, 1.38, 0.62], [-0.39, -0.04, 0], [-0.02, 1.34, 0.62], 0, -0.41)
type Motion = ReturnType<WardenFinale['pose']>

function attackTrack(f: WardenFinale): Track {
  const run = f.approach, hit = f.rite.hit
  if (f.afterIndex === DANAKIL) {
    // Drop to the back knee before the escaping steam reaches Liv's face.
    const tuck = key([-.07,.72,.07],[.44,-.58,-.16],[.27,1.15,.22],[-.79,.24,.1],[-.2,1.24,.32],0,-.32)
    const kneel = key([.04,.53,-.07],[.17,.23,.05],[.06,1.18,.56],[-.46,-.04,0],[-.01,1.14,.6],0,-.48)
    return [[-run,lowGun],[-run*.43,tuck],[0,kneel],[hit+16,kneel],[hit+38,aimGun],[hit+62,lowGun]]
  }
  if (f.stage === 2) return [[-run, lowGun], [-run * 0.42, lowGun], [0, aimGun], [hit + 20, aimGun], [hit + 62, lowGun]]
  const crown = f.stage === 1, ice = f.stage === 3
  const loaded = crown ? bind : ice ? climb : pin
  const peak = crown ? haul : ice ? overhead : twist
  // Solve the curved tip against the actual impact frame, including the leap.
  // Interpolating toward this key keeps the wrists stable on either side of contact.
  const strike = f.pose(1, hit)
  const target = vec(0, f.contact.z - strike.height, Math.hypot(strike.x - f.x, strike.y - f.y))
  const grip = f.afterIndex === SOCOTRA ? vec(.31,1.15,.22) : f.afterIndex === TIANMEN ? vec(.11,1.62,.31) :
    f.afterIndex === PHAROS ? vec(.51, 1.05, .19) : f.afterIndex === ARECIBO ? vec(.12, 1.61, .14) :
    crown ? vec(0.13, 1.24, 0.33) : ice ? vec(0.09, 1.57, 0.32) : vec(0.55, 1.46, 0.15)
  const toward = target.clone().sub(grip)
  const length = Math.hypot(KNOT_TIP, curve(1) + .022)
  const hand = target.addScaledVector(toward.normalize(), -length)
  // Compensate for the curve of the blade after pitching the grip.
  const station = isStation(f.afterIndex) || isAerie(f.afterIndex)
  const pitch = station ? -Math.asin(toward.y * length / KNOT_TIP)
    : -atan2(toward.y, Math.hypot(toward.x, toward.z))
  const correction = station ? atan2(curve(1) + .022, KNOT_TIP * Math.cos(pitch)) : edge
  const contact = key([-0.025, 0.79, 0.04], [ice ? 0.34 : 0.09, 0.08, -0.1], [hand.x, hand.y, hand.z],
    [pitch, atan2(toward.x, toward.z) - correction, 0],
    [-0.42, 1.05, 0.19], crown || ice || f.afterIndex === ARECIBO ? 1 : 0, crown ? -0.37 : ice ? -0.15 : 0.12)
  if (f.afterIndex === SOCOTRA) {
    // Pass underneath the first blade, drive upwards between the shears
    // and drag the edge over the opposite shoulder to release the bead.
    const coil = key([.04,.57,.07],[.68,-.82,-.18],[.46,.82,.22],[.36,.63,-.87],[-.31,.84,.42],1,-.38)
    const cross = key([-.06,.82,.08],[-.04,.57,.21],[-.27,1.55,.37],[-.42,-.75,-.37],[-.44,1.05,.17],1,-.14)
    return [[-run,ready],[-run*.41,brace],[0,coil],[hit*.48,haul],[hit,contact],
      [hit+10,cross],[hit+hit+3,sink],[hit+57,guard]]
  }
  if (f.afterIndex === TIANMEN) {
    // Thread the blade over the crown, then turn the wrists and draw
    // through the knot as the two halves of the arch separate.
    const draw = key([-.04,.64,-.08],[.34,.51,.17],[-.13,1.32,.44],[-1.11,-.53,.61],[-.26,1.03,.22],1,-.36)
    const cleave = key([.04,.77,.01],[.67,-.79,.16],[.42,.84,.36],[.57,.96,.44],[-.12,.91,.28],1,.17)
    return [[-run,ready],[-run*.49,wind],[0,draw],[hit*.57,overhead],[hit,contact],
      [hit+15,cleave],[hit*2+3,pin],[hit+62,guard]]
  }
  if (f.afterIndex === PHAROS) {
    // Drop under the returning vane. The weight travels from the outside
    // shoulder to the front foot as the one-handed edge rises through brass.
    const duck = key([.04,.54,-.06], [.79,-.67,-.2], [.46,.73,.02], [.41,1.91,-.6], [-.36,.71,.45], 0,-.27)
    const windup = key([.07,.64,-.07], [.46,-.72,.04], [.54,.73,.13], [.24,1.29,-.73], [-.34,.91,.41], 0,-.32)
    const lift = key([-.03,.89,.06], [-.07,.4,.16], [-.09,1.56,.36], [-.81,-.55,-.58], [-.37,.96,.08], 0,-.36)
    return [
      [-run, ready], [-run * .52, duck], [0, windup], [hit * .36, duck], [hit, contact],
      [hit + 9, lift], [hit + 22, wind], [hit + 46, guard],
    ]
  }
  if (f.afterIndex === ARECIBO) {
    // Absorb the landing with a low two-handed catch, then drive the
    // point straight down the feed and pull back against its recoil.
    const tuck = key([0,.66,.01], [.53,-.42,.09], [.37,1.14,.28], [-.31,1.36,-.46], [-.41,1.35,.21], 0,.22)
    const seat = key([-.03,.57,.11], [.65,.17,-.14], [.04,1.2,.39], [.14,-.12,-.66], [-.2,.83,.49], 1,.22)
    return [
      [-run, ready], [-f.rite.wind * .58, tuck], [0, seat], [hit * .41, overhead], [hit, contact],
      [hit + 6, contact], [hit + 18, drive], [hit + 32, pull], [hit + 56, guard],
    ]
  }
  return [
    [-run, ready], [-run * 0.49, brace], [0, loaded], [hit * 0.4, peak], [hit, contact],
    [hit + 2, contact], [hit + 14, cutThrough], [hit + (ice || crown ? hit + 3 : 26), sink], [hit + 64, guard],
  ]
}

const rehearsed = new WeakMap<WardenFinale, Track>()

export function wardenMotion(f: WardenFinale, p: Motion, rig: LivRig, time: number, bore = 0.088 * 0.73) {
  const tick = f.phase === 0 ? -f.approach : f.phase === 1 ? f.age - f.approach : f.phase === 2 ? 0 : f.attackAge
  let track = rehearsed.get(f)
  if (!track) {
    track = attackTrack(f)
    rehearsed.set(f, track)
  }
  const { hips, torso, blade, right, left, linked, look } = sample(track, tick)
  const air = f.stage === 4 ? (p.height > 0 ? p.run : 0) : p.finish ? 0 : p.flight
  const breath = 0.009 * sin(3.7 * time)
  const brace = f.beat.gather(f.waiting ? 0 : f.age)
  hips.y += breath - p.run * 0.085 - brace * .078
  torso.y += (f.phase < 2 ? .11 : -.16) * f.rite.side * brace
  torso.x += brace * (p.finish ? .08 : .12)
  right.y += brace * (p.finish ? .048 : .11)
  right.z -= brace * .071
  if (linked) left.z -= brace * .071
  const station = isStation(f.afterIndex) || isAerie(f.afterIndex)
  // Flex through the lunge and the transfer onto the rear heel. The
  // boots stay planted without stretching the shin to reach the deck.
  if (station && f.phase === 3)
    hips.y -= .025 * sin(PI * f.follow) + .115 * sin(PI * ease(p.after, 6, 40))
  torso.z += breath
  if (p.finish) {
    // Let the round leave before the barrel lifts. Carry the support palm
    // with the firing hand, even as the wrists absorb the recoil.
    const recoil = ease(p.after, 0, 3) * (1 - ease(p.after, 3, 18))
    right.y += recoil * 0.095
    right.z -= recoil * 0.14
    torso.x -= recoil * 0.16
    const glass = f.prism
    const ray = vec(glass.x - p.x, glass.z, glass.y - p.y).applyAxisAngle(up, -p.yaw).sub(right)
    const aim = direction(ray.x, ray.y, ray.z).multiply(rotation(Math.asin(bore / ray.length()) - recoil * 0.28, 0, 0))
    blade.slerp(aim, ease(tick, 0, f.rite.hit - 9) * (1 - ease(p.after, 18, 42)))
    left.set(-0.068, -0.034, 0.032).applyQuaternion(blade).add(right)
  }
  const feet = [-1, 1].map(s => {
    const point = vec(s * 0.17, 0.099, -s * 0.19)
    let lift = 0
    if (p.run > 0 && !air) {
      // Place alternating prints on the curved approach. Solve in world space
      // before undoing Liv's orbit so a planted ankle does not skate sideways.
      const strides = Math.max(2, Math.ceil(f.distance * f.runUp / (station ? 2.5 : 3)) + Number(p.finish))
      const stride = f.runUp ? f.prep / f.runUp : 0
      const from = Math.floor(stride * strides + (s > 0 ? 0.5 : 0)) - (s > 0 ? 0.5 : 0)
      const print = (step: number) => {
        const pose = f.pose(MathUtils.clamp(step / strides, 0, 1) * f.runUp, 0)
        return point.clone().applyAxisAngle(up, pose.yaw - p.yaw)
          .add(vec(pose.x - p.x, 0, pose.y - p.y).applyAxisAngle(up, -p.yaw))
      }
      const progress = (stride * strides - Math.max(0, from)) / (Math.min(strides, from + 1) - Math.max(0, from))
      const swing = ease(progress, 0.09, 0.91)
      const foot = print(from).lerp(print(from + 1), swing)
      lift = sin(PI * swing) * p.run
      point.copy(foot)
    }
    point.y += lift * 0.24 + air * (s < 0 ? 0.38 : 0.21)
    point.z -= air * (s < 0 ? -0.14 : 0.25)
    if (f.stage === 4 && f.phase === 3) {
      const advance = s < 0 ? ease(f.follow, 0, 0.6) : ease(f.follow, 0.4, 1)
      point.z += 0.82 * (advance - f.follow)
      point.y += 0.13 * sin(PI * advance)
    }
    // Retreat in two transfers. Compensate for root motion so the bearing
    // boot stays at its last print until the opposite heel comes down.
    if (f.struck) {
      const transfer = s < 0 ? ease(p.after, 23, 43) : ease(p.after, 4, 23)
      point.z += 0.67 * (ease(p.after, 4, 43) - transfer)
      point.y += 0.12 * sin(PI * transfer)
    }
    return { point, pitch: air * (s < 0 ? 0.25 : 0.86) + lift * 0.41 }
  })
  rig.perform({
    time, pelvis: hips, spine: new Euler(torso.x, torso.y, torso.z, 'YXZ'),
    gaze: new Euler(look, torso.y * 0.19, -torso.z * 0.22, 'YXZ'),
    feet, right, blade, left, palm: p.finish ? blade : rotation(0.42, 0, 1.24),
    linked, air, turn: torso.y,
  })
  return !p.finish && f.sinceHit > -f.rite.hit * 0.52 && f.sinceHit < 13
}
