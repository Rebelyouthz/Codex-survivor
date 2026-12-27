import { Euler, MathUtils, Quaternion, Vector3 } from 'three'
import type { LivRig } from './livRig.ts'

import type { MawPhase } from './mawGrip.ts'
const { lerp, smoothstep: ease } = MathUtils
const { sin, PI } = Math
const v = () => new Vector3()
const pelvis = v(), left = v(), right = v(), cheek = v(), grip = v(), aimAt = v(), tmp = v()
const spine = new Euler(), gaze = new Euler(), angles = new Euler()
const palm = new Quaternion(), blade = new Quaternion(), sight = new Quaternion()
const feet = [{ point: v(), pitch: 0 }, { point: v(), pitch: 0 }]
const pose = { time: 0, pelvis, spine, gaze, feet, right, blade, left, palm, linked: 0, air: 0, turn: 0 }
const contact = { jaw: v(), draw: false, kick: 0 }
const pulse = (t: number, from: number, peak: number, end: number) =>
  ease(t, from, peak) * (1 - ease(t, peak, end))

/**
 * LivRig root space (+Z forward), sampled from the encounter clock. The
 * mouth starts on the moving breastplate or cheek, then rides the glove.
 * The returned world point is scratch storage, valid until the next sample.
 */
export function mawMotion(rig: LivRig, phase: MawPhase, age: number, head: boolean, time: number,
  bore = .088 * .73, missedAim = false) {
  const shot = phase === 'shot', escaped = phase === 'escape'
  const caught = phase === 'cling' || phase === 'idle' ? age : 16
  const tear = phase === 'tear' ? age : phase === 'aim' || shot || (escaped && missedAim) ? 48 : 0
  const shock = pulse(caught, 0, 6, 16)
  const brace = ease(caught, 0, 14)
  const tuck = pulse(tear, 0, 12, 24)
  const heave = pulse(tear, 10, 23, 37)
  const peel = ease(tear, 13, 31)
  const raise = ease(tear, 17, 43)
  const transfer = ease(tear, 18, 35)
  const escape = escaped ? pulse(age, 0, 8, 24) : 0
  const recover = escaped ? ease(age, 9, 36) : shot ? ease(age, 15, 38) : 0
  const kick = shot ? pulse(age, 3, 5, 10) : 0
  const wrist = shot ? pulse(age, 3, 6, 17) : 0
  const recoil = shot ? pulse(age, 4, 9, 20) : 0
  const loose = shot ? ease(age, 3, 13) : escaped ? ease(age, 0, 11) : 0
  const reset = escaped || shot
  const rear = reset ? ease(age, 10, 23) : 0
  const front = reset ? ease(age, 23, escaped ? 36 : 38) : 0
  const balance = sin(PI * front) - sin(PI * rear)
  const hold = brace * (1 - peel) * (1 - loose)
  const strain = hold * (.64 * sin(time * 10) + .36 * sin(time * 17.4))
  const breath = sin(time * 4.5)
  const tremor = sin(time * 35) * tuck
  const flinch = shock + escape * .81
  const lean = head ? -.108 : -.036

  // Absorb the jump on the rear boot. The second shift of weight is
  // forwards onto the stepping left leg, followed by a short recoil.
  pelvis.set(
    .027 * brace + .055 * flinch + .03 * tuck - .068 * transfer + .035 * recoil,
    .929 - .139 * brace - .032 * flinch - .091 * tuck + .029 * heave - .028 * transfer + .012 * strain + .006 * breath,
    -.081 * brace - .06 * flinch - .035 * tuck + .134 * transfer - .047 * recoil,
  ).lerp(tmp.set(0, .947, 0), recover)
  pelvis.x += .048 * balance
  pelvis.y -= .032 * Math.abs(balance)
  spine.set(
    lerp(.083 + lean * brace + .043 * strain, .117, transfer) - .274 * flinch + .22 * tuck - .12 * heave - .098 * recoil,
    .11 * brace - .18 * flinch + .105 * strain - .26 * tuck + .31 * heave - .18 * transfer,
    -.044 * brace - .122 * flinch + .03 * strain + .135 * tuck - .123 * heave + .061 * transfer + .061 * recoil,
    'YXZ',
  )
  spine.x = lerp(spine.x, .083, recover)
  spine.y = lerp(spine.y, -.093, recover)
  spine.z *= 1 - recover
  gaze.set(
    lerp((head ? -.144 : .386) * brace + .058 * strain, .315, peel) - .302 * flinch + .113 * tuck - .079 * recoil,
    -.186 * brace + .116 * flinch + .061 * strain - .129 * peel,
    .086 * hold - .171 * heave + .14 * flinch,
    'YXZ',
  )
  gaze.x = lerp(gaze.x, .11, recover)
  gaze.y *= 1 - recover
  const back = ease(caught, 1, 13), lead = ease(tear, 14, 30)
  const heel = sin(PI * back) + sin(PI * rear), step = sin(PI * lead) + sin(PI * front) * lead
  feet[0].point.set(-.149 - .064 * lead * (1 - front), .099 + .087 * step, -.086 + .358 * lead * (1 - front))
  feet[0].pitch = .22 * step
  feet[1].point.set(.149 + .03 * back * (1 - rear), .099 + .093 * heel, .086 - .369 * back * (1 - rear))
  feet[1].pitch = .246 * heel

  // Sample the contact in the same frame as LivRig.perform's chest and
  // head pivots. Tugging at a moving helmet must not detach the teeth.
  cheek.set(0, .105, 0)
    .applyEuler(angles.set(spine.x * .36, spine.y * .4, spine.z * .46, 'YXZ')).add(pelvis)
  if (head) {
    cheek.add(tmp.set(0, .631, .031).applyEuler(spine))
    cheek.add(tmp.set(-.049, -.048, .11).applyEuler(gaze))
  } else cheek.add(tmp.set(-.057, .294, .171).applyEuler(spine))

  // Curl the left glove round the outside of the mouth. Rotate it away
  // from her body so the tip clears her fingers and the pistol's bore.
  grip.set(.121, .008 + .049 * peel, -.106 + .201 * peel)
  left.copy(cheek).sub(grip)
  left.lerp(tmp.set(-.358, 1.259 + .008 * breath, .643), peel)
  left.x -= .131 * heave + .009 * tremor
  left.y += (head ? .056 : .145) * heave
  left.z += .072 * heave
  const catchAt = ease(caught, 2, 15)
  left.lerp(tmp.set(-.272 - .194 * shock, 1.029 + .133 * shock, .33), 1 - catchAt)
  aimAt.copy(left).add(grip)
  left.lerp(tmp.set(-.493, 1.113, .271), loose)
  left.lerp(tmp.set(-.17, 1.048, .248), recover)
  left.lerp(tmp.set(.068, 1.097, .31), front)
  palm.setFromEuler(angles.set(.26 + .57 * loose, .54 - .72 * peel, 1.12 - .81 * peel - .22 * loose, 'YXZ'))

  // Pistol comes out of the right holster in a separate movement. The
  // line of fire is fixed at release, even as the left hand falls away.
  const draw = ease(tear, 9, 22)
  right.set(.313 + .189 * shock, 1.105 + .116 * shock, .277 - .108 * shock)
    .lerp(tmp.set(.308, .892 - .052 * tuck, -.107), brace)
    .lerp(tmp.set(.363, 1.138, .031), draw)
    .lerp(tmp.set(.252, 1.165 + .007 * breath, .217), raise)
  const delta = tmp.subVectors(aimAt, right)
  // The barrel is offset up from the grip. Correct for it in the pitch
  // plane, otherwise the shot runs high at this very short distance.
  const pitch = Math.asin(Math.min(1, bore / Math.max(.001, delta.length()))) - Math.atan2(delta.y, Math.hypot(delta.x, delta.z))
  const yaw = Math.atan2(delta.x, delta.z)
  sight.setFromEuler(angles.set(pitch - .253 * wrist, yaw + .037 * wrist, -.071 * wrist, 'YXZ'))
  blade.setFromEuler(angles.set(.46 + 1.012 * brace - .975 * draw, .35 - .68 * draw, -.08, 'YXZ')).slerp(sight, raise)
  right.addScaledVector(delta.normalize(), -.079 * wrist)
  right.y += .041 * wrist
  right.x += .048 * recoil + .084 * escape
  right.lerp(tmp.set(.218, 1.155, .359), recover)
  blade.slerp(sight.setFromEuler(angles.set(.317, .078, -.036, 'YXZ')), recover)
  pose.time = time
  pose.turn = spine.y
  rig.perform(pose)
  const jaw = contact.jaw
  jaw.copy(rig.left.position).add(grip).lerp(cheek, 1 - Math.max(ease(tear, 10, 14), loose))
  rig.root.localToWorld(jaw)
  contact.draw = tear >= 10
  contact.kick = kick
  return contact
}
