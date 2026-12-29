import * as THREE from 'three'
import { BatSurface } from './devilBatMesh.ts'
import { upload, uploadBatch } from './instanceUpload.ts'

const { clamp, damp, smoothstep } = THREE.MathUtils

function channel() {
  return new THREE.InstancedBufferAttribute(new Float32Array(4), 4).setUsage(THREE.DynamicDrawUsage)
}

/** A single visitor. Simulation x/y map to world X/Z, z is absolute
 * flight height, heading is atan2(dx,dy), time in seconds, speed in m/s. */
export class GoldBat {
  readonly surface = new BatSurface(true, 1)
  readonly mesh = this.surface.mesh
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
    this.sparks.frustumCulled = false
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
    this.surface.dispose()
    this.sparks.geometry.dispose()
    this.sparks.material.dispose()
    this.sparks.dispose()
  }
}
