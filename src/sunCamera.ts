import { MathUtils, Vector3, type PerspectiveCamera } from 'three'
import type { SunExecution } from './sunCombat.ts'
import { fitShot, type Mark } from './ringCamera.ts'

const { clamp, smoothstep, lerp } = MathUtils

/** Frame the raised hammer and Liv's approach in a single shot. Pick the
 * open side of the chamber once, keeping the same screen direction through
 * the strike. Marks are in the king's local space, with +Z towards Liv. */
export class SunFinishCamera {
  readonly eye = new Vector3()
  readonly target = new Vector3()
  private yaw = 0
  private heading = 0
  private aspect = 0
  private height = 0
  private readonly bounds = { side: 0.86, top: 0, bottom: 0 }
  private readonly angles = [0]
  private readonly pitch = [0.12]
  private readonly marks: Mark[] = [
    [-0.74, 0, 0], [0.74, 0, 0], [0, 3.83, 0],
    [-1, 4.42, 0.74], [1, 4.42, 0.74], [0, 3.39, 2.05],
    [-0.4, 0, 0], [0.4, 0, 0], [0, 1.94, 0],
  ]
  private fit(camera: PerspectiveCamera, angle: number, x: number, z: number) {
    this.angles[0] = angle
    fitShot(camera, this.marks, this.angles, this.pitch, this.heading, x, z, this.eye, this.target, this.bounds)
  }
  frame(
    camera: PerspectiveCamera, height: number, king: Vector3, player: Vector3,
    axis: Vector3, elapsed: number, melee: boolean, still: boolean, sequence?: SunExecution,
  ) {
    const { x, z } = king
    const resize = this.aspect !== camera.aspect || height !== this.height
    if (!resize && !elapsed && !sequence) return
    this.aspect = camera.aspect
    this.height = height
    const released = smoothstep(elapsed, sequence ? .35 : 0, .68)
    this.bounds.top = lerp(clamp(1 - 146 / height, 0.44, 0.79), 0.88, released)
    this.bounds.bottom = lerp(clamp(1 - 190 / height, 0.32, 0.74), 0.87, released)
    const dx = player.x - x, dz = player.z - z
    // A clipped step at the edge can move her off the original attack axis.
    const facing = Math.atan2(axis.x, axis.z)
    const lateral = dx * axis.z - dz * axis.x
    const along = dx * axis.x + dz * axis.z
    const fall = smoothstep(elapsed, 1.12, 2.37)
    const crown = lerp(4.42, 1.54, fall)
    this.marks[2][1] = Math.min(3.83, crown)
    this.marks[3][1] = this.marks[4][1] = crown
    this.marks[5][1] = Math.min(3.39, crown)
    for (let i = 6; i < 9; i++) {
      const m = this.marks[i]
      m[0] = lateral + (i === 6 ? -0.4 : i === 7 ? 0.4 : 0)
      m[1] = player.y + (i === 8 ? 1.94 : 0)
      m[2] = along
    }
    // The solver rotates the final shot around the locked attack axis.
    this.heading = facing
    if (!this.yaw) {
      let best = Infinity
      for (const turn of [0.9, -0.9, 1.26, -1.26, 2.12, -2.12, 0.62, -0.62, 2.48, -2.48]) {
        this.fit(camera, turn, x, z)
        const outside = Math.max(0, Math.abs(this.eye.x) - 8.45, -this.eye.z - 9.8)
        const cost = outside * 8 + Math.abs(0.9 - Math.abs(turn)) + this.eye.distanceTo(this.target) * 0.038
        if (cost < best) {
          this.yaw = turn
          best = cost
        }
      }
    }
    const turn = still ? 0 : (melee ? -0.38 : 0.66) * smoothstep(elapsed, 0, 2.6)
    const open = !sequence || still ? 0 : 1 - smoothstep(sequence.shotTime, 0, 1.06)
    const frame = !sequence || still ? 0 : smoothstep(sequence.aimTime, 0, .73) * (1 - smoothstep(elapsed, .36, 1.2))
    this.pitch[0] = .12 + fall * .19 + open * .34 + frame * (melee ? -.12 : .27)
    this.fit(camera, this.yaw + Math.sign(this.yaw) * (turn + .61 * open + (melee ? .57 : -.46) * frame), x, z)
  }
}
