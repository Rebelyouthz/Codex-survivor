import { MathUtils, Vector3, Quaternion, Euler, type SkinnedMesh } from 'three'
import type { Burrow } from './burrow.ts'

const anchor = new Vector3(), turn = new Quaternion(), angles = new Euler()
const { sin, PI } = Math
const { smoothstep: ease } = MathUtils

/** Plant the mouth, not the centre of mass. Walk from the lip back through
 * the spine so each tail wave is free to follow Liv's grip without sliding. */
export function poseMaw(body: SkinnedMesh, nest: Burrow, jaw?: Vector3) {
  const grip = nest.grip
  if (!jaw || !grip.active) {
    if (nest.strike > 0) {
      const leap = sin(PI * nest.jump / 20)
      body.rotation.x += .47 * leap
      body.position.y += .18 * leap
    }
    return
  }
  const time = grip.clock / 60
  const release = grip.phase === 'escape' ? ease(grip.age,0,26) : 0
  const lock = ease(grip.clock,0,5) * (1-release)
  const peel = grip.phase === 'cling' ? 0 : grip.phase === 'tear' ? ease(grip.age,8,35)
    : grip.phase === 'escape' && !grip.missedAim ? 0 : 1
  const heave = grip.phase === 'tear' ? sin(PI*grip.age/48) : 0
  const phase = 12.4*time
  const bones = body.skeleton.bones
  for (let k=1; k<bones.length; k++) {
    const t = (k-1)/(bones.length-2)
    const w = (1-t) * (.8 + .6*heave + .2*sin(4*time))
    const b = bones[k]
    b.rotation.set(
      b.rotation.x*(1-lock)+lock*(.155*w*sin(phase-5*t)+.06*heave),
      b.rotation.y*(1-lock)+lock*(.28*w*sin(phase+6*t)),
      b.rotation.z*(1-lock)+lock*(.19*w*sin(phase-3.1*t+.6)),
    )
  }
  // Release from the cheek, twisting away to expose the ring of teeth.
  turn.setFromEuler(angles.set(-.31 - .09*peel + .07*sin(phase),
    grip.yaw + PI + .22 - 2.33*peel, .17 + .13*sin(8*time), 'YXZ'))
  body.quaternion.slerp(turn,lock)
  body.scale.multiplyScalar(1 - .18*lock)
  const tip = bones.at(-1)!
  anchor.set(0,.29,.444).sub(tip.position)
  // Bone positions are relative to their parent. Start at the bind-space lip.
  for(let i=0;i<bones.length-1;i++) anchor.sub(bones[i].position)
  for(let i=bones.length-1;i>=0;i--) anchor.applyQuaternion(bones[i].quaternion).add(bones[i].position)
  anchor.multiply(body.scale).applyQuaternion(body.quaternion)
  body.position.lerp(anchor.negate().add(jaw),lock)
}
