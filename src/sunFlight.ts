import * as T from 'three'
import type { WeaponId } from './combat.ts'
import { tracerGeometry } from './fieldBallistics.ts'
import { uploadBatch } from './instanceUpload.ts'

// A shot in the chamber is resolved instantly. Show only the light captured
// along the incoming path, never a projectile still travelling after the hit.
// One batch per volley, including spread, pierced targets and the off hand.
const duration = 0.068
const forward = new T.Vector3(0, 0, 1)
export class SunFlight {
  readonly mesh = new T.InstancedMesh(
    tracerGeometry(),
    new T.MeshBasicMaterial({
      vertexColors: true, transparent: true, side: T.DoubleSide, forceSinglePass: true,
      depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
    }),
    128,
  )
  private remaining = 0
  private dirty = false
  private matrix = new T.Matrix4()
  private rotation = new T.Quaternion()
  private vector = new T.Vector3()
  private color = new T.Color()
  constructor() {
    // Field shots leave room for a metal nose. Here the leading edge is
    // the impact itself. Close that gap without extending the tail.
    this.mesh.geometry.computeBoundingBox()
    const bounds = this.mesh.geometry.boundingBox!
    this.mesh.geometry.translate(0, 0, -bounds.max.z)
    this.mesh.frustumCulled = false
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.mesh.setColorAt(0, this.color)
    this.mesh.instanceColor!.setUsage(T.DynamicDrawUsage)
    this.clear()
  }
  clear() {
    this.mesh.count = this.remaining = 0
    this.mesh.visible = this.dirty = false
  }
  trace(from: T.Vector3, to: T.Vector3, gun: WeaponId, count: number, tint: number) {
    const m = this.mesh
    if (m.count === m.instanceMatrix.count) return
    const direction = this.vector.subVectors(to, from)
    const length = direction.length()
    if (length < 0.001) return
    this.rotation.setFromUnitVectors(forward, direction.multiplyScalar(1 / length))
    const shaft = gun === 'longbow' || gun === 'crossbow' || gun === 'harpoon' || gun === 'foldbow'
    const heavy = gun === 'rocket' || gun === 'mortar'
    const width = shaft ? 0.082 : heavy ? 0.13 : count > 1 ? 0.035 : gun === 'smg' ? 0.045 : 0.063
    const reach = shaft ? (gun === 'crossbow' ? 0.94 : 1.38) : heavy ? 2.45 : gun === 'railgun' ? length : count > 1 ? 2.9 : 4.8
    m.setMatrixAt(m.count, this.matrix.compose(to, this.rotation, this.vector.set(width, width, Math.min(length, reach))))
    m.setColorAt(m.count++, this.color.setHex(tint).multiplyScalar(count > 1 && !shaft ? 0.62 : 1))
    this.remaining = duration
    m.material.opacity = 0.72
    m.visible = this.dirty = true
  }
  present() {
    if (this.dirty) uploadBatch(this.mesh)
    this.dirty = false
  }
  step(dt: number) {
    if (!this.remaining) return
    // The rack fires at most once per 80 ms. Fade on simulation time, so
    // hit stop and pausing keep every ray of the same volley together.
    this.remaining -= dt
    if (this.remaining <= 0) this.clear()
    else this.mesh.material.opacity = 0.72 * Math.sqrt(this.remaining / duration)
  }
}

// Let the rim lead the eye just before contact, including slow sweeps.
export function sunWarning(progress: number) {
  return 0.31 + 0.42 * T.MathUtils.smoothstep(progress, 0.18, 1)
}
