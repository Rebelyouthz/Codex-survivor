import * as THREE from 'three'
import { batForm, batWing, type Point, type Ring } from './batForm.ts'
import { batSkin } from './devilBatSkin.ts'
import { upload, uploadBatch } from './instanceUpload.ts'

const { clamp, damp, smoothstep } = THREE.MathUtils

// A small fruit bat. A sun-shaped setting on the scruff carries one
// turquoise opal, visible even from directly above the flight path.
function treasureBat() {
  const form = batForm()
  const { pose, vertex, face, spine } = form
  const pelt = 0x7d3115,
    sienna = 0xbd6119,
    shadow = 0x331523,
    ebony = 0x160f1d
  const gilt = 0xffc539,
    light = 0xffed94,
    jade = 0x13edcb
  spine(
    pelt,
    [
      [0, 0.06, -1.26, 0.002, gilt],
      [0, 0, -0.88, 0.108, shadow],
      [0, 0, -0.61, 0.269],
      [0, 0.02, -0.19, 0.393, sienna],
      [0, 0.035, 0.11, 0.425, gilt],
      [0, 0, 0.44, 0.23],
      [0, 0, 0.48, 0.003],
    ],
    13,
  )
  // Golden ruff graduates to dark guard hairs on the back.
  for (let i = 0; i < 17; i++) {
    const x = Math.sin(i * 2.4),
      y = Math.cos(i * 2.4)
    spine(
      gilt,
      [
        [x * 0.27, y * 0.27, 0.28, 0.112, sienna],
        [x * 0.359, y * 0.359, 0.056, 0.108, light],
        [x * 0.438, y * 0.436, -0.29 - 0.11 * Math.sin(i * 3), 0.003],
      ],
      5,
    )
  }
  spine(
    shadow,
    [
      [0, 0.09, 0.172, 0.225, pelt],
      [0, 0.147, 0.384, 0.342, sienna],
      [0, 0.123, 0.608, 0.321],
      [0, 0.085, 0.741, 0.227],
      [0, 0.022, 0.811, 0.083],
    ],
    13,
  )
  spine(
    ebony,
    [
      [0, 0.026, 0.79, 0.092],
      [0, 0.059, 0.893, 0.078],
      [0, 0.072, 0.926, 0.016],
    ],
    8,
  )
  for (pose.side of [-1, 1]) {
    spine(
      pelt,
      [
        [0.06, 0.012, 0.734, 0.122, sienna],
        [0.081, -0.006, 0.829, 0.084, gilt],
        [0.039, -0.008, 0.884, 0.006, light],
      ],
      8,
    )
    // A soft pointed ear with a hollow bowl, fluted rim and long tragus.
    const ear: Point[] = [
      [0.107, 0.289, 0.463],
      [0.31, 0.163, 0.348],
      [0.473, 0.247, 0.351],
      [0.573, 0.446, 0.304],
      [0.601, 0.696, 0.158],
      [0.548, 0.931, -0.058],
      [0.359, 0.81, 0.113],
      [0.233, 0.623, 0.314],
      [0.142, 0.443, 0.439],
    ]
    const bowl = vertex(0.39, 0.455, 0.175, shadow)
    for (const [x, y, z] of ear) vertex(x, y, z, y > 0.65 ? sienna : pelt)
    for (let i = 0; i < ear.length; i++) face(bowl, bowl + i + 1, bowl + ((i + 1) % ear.length) + 1)
    spine(
      gilt,
      [...ear, ear[0]].map(([x, y, z]): Ring => [x, y, z, y > 0.85 ? 0.006 : 0.036, y > 0.55 ? light : gilt]),
      6,
    )
    spine(pelt, [
      [0.291, 0.278, 0.378, 0.084],
      [0.399, 0.384, 0.315, 0.047, sienna],
      [0.485, 0.648, 0.199, 0.002, gilt],
    ])
    // Round, black eyes with turquoise irises and tiny specular catchlights.
    spine(
      ebony,
      [
        [0.151, 0.185, 0.674, 0.112, gilt],
        [0.188, 0.187, 0.731, 0.102],
        [0.203, 0.204, 0.784, 0.064, jade],
        [0.207, 0.203, 0.801, 0.039],
        [0.204, 0.214, 0.806, 0.003],
      ],
      10,
    )
    spine(
      0xfffbe1,
      [
        [0.217, 0.231, 0.802, 0.022],
        [0.224, 0.237, 0.813, 0.003],
      ],
      6,
      1,
    )
    spine(gilt, [
      [0.011, 0.142, 0.759, 0.004],
      [0.09, 0.286, 0.725, 0.032, light],
      [0.21, 0.36, 0.59, 0.038],
      [0.311, 0.313, 0.471, 0.003],
    ])
    spine(shadow, [
      [0.161, -0.007, -0.391, 0.116, pelt],
      [0.238, -0.147, -0.637, 0.083],
      [0.227, -0.219, -0.875, 0.053],
      [0.212, -0.258, -0.925, 0.051, gilt],
      [0.202, -0.223, -1.051, 0.002, light],
    ])
    batWing(form, true)
  }
  // Faceted cabochon and radial bezel, tilted to follow the shoulders.
  spine(
    gilt,
    [
      [0, 0.319, -0.166, 0.153, pelt],
      [0, 0.423, -0.196, 0.227],
      [0, 0.483, -0.221, 0.207, light],
      [0, 0.499, -0.228, 0.157, shadow],
    ],
    12,
  )
  spine(
    jade,
    [
      [0, 0.489, -0.228, 0.153, 0x005359],
      [0, 0.557, -0.257, 0.128],
      [0, 0.611, -0.273, 0.008, 0xdbfff4],
    ],
    8,
    0.82,
  )
  for (let i = 0; i < 12; i++) {
    const x = Math.cos((i * Math.PI) / 6),
      z = Math.sin((i * Math.PI) / 6)
    const r = i % 2 ? 0.307 : 0.401
    spine(
      gilt,
      [
        [x * 0.175, 0.441 + 0.044 * z, -0.186 + 0.18 * z, 0.053],
        [x * r, 0.351 + 0.077 * z, -0.176 + r * z, 0.003, light],
      ],
      4,
      0.22,
    )
  }
  return form.finish()
}

function channel() {
  return new THREE.InstancedBufferAttribute(new Float32Array(4), 4).setUsage(THREE.DynamicDrawUsage)
}

/** A single visitor. Simulation x/y map to world X/Z, z is absolute
 * flight height, heading is atan2(dx,dy), time in seconds, speed in m/s. */
export class GoldBat {
  readonly mesh = new THREE.InstancedMesh(treasureBat(), batSkin(false, true), 1)
  private readonly hinges = channel()
  private readonly motion = channel()
  private readonly transform = new THREE.Object3D()
  private readonly previous = new THREE.Vector3()
  private readonly sparks = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(1),
    new THREE.MeshBasicMaterial({ color: 0xffdb64, toneMapped: false }),
    18,
  )
  private readonly trail = Array.from({ length: this.sparks.instanceMatrix.count }, () => ({
    at: new THREE.Vector3(),
    age: 1,
  }))
  private next = 0
  private last = 0
  private phase = 0
  private yaw = 0
  private bank = 0
  private emitted = 0

  constructor() {
    this.mesh.name = 'Gold Bat'
    this.mesh.geometry.setAttribute('hinges', this.hinges)
    this.mesh.geometry.setAttribute('temper', channel())
    this.mesh.geometry.setAttribute('motion', this.motion)
    this.mesh.customDepthMaterial = batSkin(true, true)
    this.mesh.visible = this.mesh.frustumCulled = this.sparks.frustumCulled = false
    this.mesh.castShadow = this.mesh.receiveShadow = true
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.sparks.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.mesh.add(this.sparks)
  }

  update(x: number, y: number, z: number, heading: number, time: number, speed: number, visible: boolean) {
    const reset = !this.mesh.visible || time < this.last || time - this.last > 0.25
    this.mesh.visible = visible
    if (!visible) return
    const dt = reset ? 0 : time - this.last
    if (reset) {
      this.phase = this.bank = this.emitted = 0
      for (const spark of this.trail) spark.age = 1
    }
    const turn = heading - this.yaw
    const yawRate = dt > 0 ? Math.atan2(Math.sin(turn), Math.cos(turn)) / dt : 0
    this.bank = damp(this.bank, clamp(-Math.atan((speed * yawRate) / 9.81), -0.63, 0.63), 9, dt)
    this.last = time
    this.yaw = heading
    // At higher speeds the airfoil carries more lift. Shorter strokes
    // alternate with glides. The wrist folds during recovery only.
    const cruise = smoothstep(speed, 2.5, 6.5)
    this.phase += dt * (23 - 5.3 * cruise)
    const t = this.phase
    const glide = cruise * smoothstep(Math.cos(t * 0.117), 0.46, 0.91)
    const stroke = t - 0.18 * Math.cos(t)
    const lift = (1 - 0.83 * glide) * (1 - 0.22 * cruise)
    const rise = Math.sin(stroke) * lift
    const fold = 0.053 + 0.31 * Math.max(0, Math.cos(stroke - 0.45)) * lift
    this.hinges.setXYZW(0, 0.19 + 0.625 * rise, -0.106 + 0.436 * Math.sin(stroke - 1.21) * lift, fold, 0)
    this.motion.setXYZW(0, t, this.bank * 0.23, 0, 0)
    upload(this.hinges, 0, 1)
    upload(this.motion, 0, 1)
    const m = this.transform
    m.position.set(x, z - 0.043 * rise, y)
    m.rotation.set(-0.141 + 0.105 * cruise + 0.048 * rise, heading, this.bank, 'YXZ')
    m.scale.setScalar(0.6)
    m.updateMatrix()
    this.mesh.setMatrixAt(0, m.matrix)
    uploadBatch(this.mesh)
    this.wake(dt, speed)
  }

  private wake(dt: number, speed: number) {
    const m = this.transform
    const rate = clamp(speed * 5, 0, 24)
    this.emitted += dt * rate
    while (this.emitted >= 1) {
      const spark = this.trail[this.next++ % this.trail.length]
      this.emitted--
      const lag = this.emitted / rate
      spark.at.set(Math.sin(this.next * 2.4) * 0.38, 0.02, -1.13).applyMatrix4(m.matrix)
      // Interpolate the release point when several flecks leave in one frame.
      spark.at.addScaledVector(this.previous, lag / dt).addScaledVector(m.position, -lag / dt)
      spark.age = lag - dt
    }
    this.previous.copy(m.position)
    this.sparks.count = 0
    for (let i = 0; i < this.trail.length; i++) {
      const spark = this.trail[i]
      spark.age += dt
      const t = spark.age
      if (t >= 0.71) continue
      m.position.copy(spark.at)
      m.position.y -= t * (0.28 + 1.15 * t)
      m.position.x += t * Math.sin(i * 9.1) * 0.53
      m.position.z += t * Math.cos(i * 9.1) * 0.53
      const size = (0.035 + 0.022 * Math.sin(17 * t + i * 5)) * (1 - t / 0.71)
      m.scale.set(size, size * 2.26, size)
      m.rotation.set(i + t * 7, t, i - t * 4)
      m.updateMatrix()
      this.sparks.setMatrixAt(this.sparks.count++, m.matrix)
    }
    uploadBatch(this.sparks)
  }

  dispose() {
    this.mesh.removeFromParent()
    this.mesh.customDepthMaterial?.dispose()
    for (const part of [this.mesh, this.sparks]) {
      part.geometry.dispose()
      part.material.dispose()
      part.dispose()
    }
  }
}
