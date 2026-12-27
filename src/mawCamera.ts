import { MathUtils, Vector3, type PerspectiveCamera } from 'three'
import type { CombatSim } from './combat.ts'
import { fitShot, type Mark } from './ringCamera.ts'
import { sight } from './visibility.ts'

const eye = new Vector3(), target = new Vector3(), wide = new Vector3(), focus = new Vector3()
const { smoothstep: ease } = MathUtils
// Reserve the bottom of the frame for the thumb. Keep the glove, pistol
// and visor together even on a narrow phone held in portrait.
const marks: Mark[] = [
  [-.37,1.04,-.05],[.47,1.02,0],[-.35,1.9,-.18],[.29,1.87,.05],
  [-.44,1.45,.84],[.23,1.49,.63],[-.12,.46,.74],[-.21,1.12,1.08],
]
let tracked = false
export function frameMaw(camera: PerspectiveCamera, sim: CombatSim | undefined, still: boolean) {
  if (!sim?.burrow.grip.active) {
    if (tracked) sight.duel.value.w = 0
    tracked = false
    return
  }
  const g = sim.burrow.grip, p = sim.player
  const end = g.phase === 'shot' || g.phase === 'escape'
  const mix = ease(g.clock,0,still ? 8 : 19) * (end ? 1 - ease(g.age,12,g.phase === 'shot' ? 37 : 35) : 1)
  const swing = still ? 0 : .19 * ease(g.clock,12,95)
  // A steep view along Liv's right shoulder reveals her expression and the
  // separated hands. Refit when turning the phone, even if the game paused.
  const side = .87 + swing
  fitShot(camera, marks, [side], [.21], g.yaw, p.x, p.y, eye, target)
  target.y += p.z
  eye.y += p.z
  const pulse = !still && g.phase === 'shot' && g.age>=3 ? .12*Math.exp(-(g.age-3)*.23) : 0
  if (pulse) eye.addScaledVector(focus.subVectors(eye,target).normalize(),pulse)
  wide.set(0,0,-1).applyQuaternion(camera.quaternion)
  focus.copy(camera.position).addScaledVector(wide,camera.position.y/Math.max(.05,-wide.y))
  // Cross the wide/close transition on a circular arc. A linear blend can
  // run through the player when the ambush comes from behind the camera.
  wide.subVectors(camera.position,focus)
  const yaw = Math.atan2(wide.x,wide.z)
  const delta = Math.atan2(eye.x-target.x,eye.z-target.z) - yaw
  const aim = yaw + Math.atan2(Math.sin(delta),Math.cos(delta))*mix
  const distance = MathUtils.lerp(Math.hypot(wide.x,wide.z),Math.hypot(eye.x-target.x,eye.z-target.z),mix)
  focus.lerp(target,mix)
  camera.position.set(focus.x+Math.sin(aim)*distance,MathUtils.lerp(camera.position.y,eye.y,mix),focus.z+Math.cos(aim)*distance)
  camera.lookAt(focus)
  sight.duel.value.set(focus.x,focus.y,focus.z,mix)
  tracked = true
}
