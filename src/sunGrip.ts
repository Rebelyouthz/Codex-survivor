import { Matrix4, Quaternion, Vector3, type Object3D, type Skeleton } from 'three'

// Retarget the six captured poses to a closed grip. Keep the rigged wrist, IK and mace
// socket untouched. Fit only the skin of the palm and its five finger chains.
function fit(skeleton: Skeleton, wrist: Object3D, socket: number) {
  const palm = skeleton.bones.findIndex(b => b === wrist)
  if (palm < 0) return
  const fingers: { joint: Object3D; position: Vector3; rotation: Quaternion; open: Vector3; relaxed: Quaternion }[] = []
  const axis = new Vector3(1, 0, 0)
  const flip = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI)
  // The local X axis runs along the shaft. Each finger segment spans a
  // chord at the shaft radius plus the thickness of the finger pads.
  const scale = socket / .17
  const radius = socket === .17 ? .076 : .041
  const starts = { Index: -46, Middle: -54, Ring: -41, Pinky: -31, Thumb: 0 }
  const thumb = [[.030, .041, .070], [.004, .056, .031], [-.021, .052, -.013]] as const
  for (const [name, degrees] of Object.entries(starts)) {
    const chain = [1, 2, 3].map(i => skeleton.bones.find(b => b.name.endsWith('RightHand' + name + i)))
    let angle = degrees * Math.PI / 180, previous = 0
    const parent = new Quaternion()
    for (let i = 0; i < chain.length; i++) {
      const joint = chain[i]
      if (!joint) return
      const position = joint.position.clone()
      const rotation = joint.quaternion.clone()
      if (name === 'Thumb') {
        // Thumb opposes the index, preserving the twist of the imported joints.
        if (i === 0) position.set(.04332, .046, 0).multiplyScalar(scale)
        const aim = new Vector3().fromArray(thumb[i]!).normalize().applyQuaternion(parent.clone().invert())
        const rest = new Vector3(0, 1, 0).applyQuaternion(rotation)
        rotation.premultiply(new Quaternion().setFromUnitVectors(rest, aim))
        parent.multiply(rotation)
      } else {
        const length = chain[i + 1]?.position.length() ?? .049 * scale
        const arc = 2 * Math.asin(Math.min(1, length / (2 * radius)))
        const tangent = Math.PI / 2 + angle + arc / 2
        rotation.setFromAxisAngle(axis, previous - tangent)
        if (i === 0) {
          position.y = socket + radius * Math.cos(angle)
          position.z = radius * Math.sin(angle)
          rotation.premultiply(flip)
        }
        angle += arc
        previous = tangent
      }
      fingers.push({ joint, position, rotation, open: joint.position.clone(), relaxed: joint.quaternion.clone() })
    }
  }

  // Three's Skeleton.clone shares the inverse bind array. Give this instance
  // its own palm correction so other kings and the source GLB stay unchanged.
  const original = skeleton.boneInverses[palm]!
  const skin = new Matrix4()
  skeleton.boneInverses = skeleton.boneInverses.slice()
  let weight = 1
  return (holding: boolean, dt: number) => {
    if (!holding && !weight) return
    weight = holding ? 1 : Math.max(0, weight - dt / .12)
    skeleton.boneInverses[palm] = weight ? skin.makeRotationX(-.46 * weight).multiply(original) : original
    for (const f of fingers) {
      f.joint.position.lerpVectors(f.open, f.position, weight)
      f.joint.quaternion.slerpQuaternions(f.relaxed, f.rotation, weight)
    }
  }
}

const poses = new WeakMap<Skeleton, ReturnType<typeof fit>>()
export function sunGrip(skeleton: Skeleton, wrist: Object3D, holding: boolean, dt: number, socket: number) {
  if (!poses.has(skeleton) && holding) poses.set(skeleton, fit(skeleton, wrist, socket))
  poses.get(skeleton)?.(holding, dt)
}
