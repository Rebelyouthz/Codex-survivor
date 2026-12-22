import * as THREE from 'three'

/**
 * A fixed handful of real point lights, lent to whichever lamps stand nearest.
 *
 * The number of lights is written into every lit shader, so one lamp more or less makes
 * the renderer build all of them again: that was a freeze at each new sector, and a new
 * set of shaders kept for good. Here lamps in the world are only descriptions. They sit
 * on no layer, so the renderer never counts them, and any number of them may exist.
 */
export const LANTERNS = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches ? 2 : 4

/** A lamp the renderer does not see. The pool shines in its place. */
export function lamp(color: THREE.ColorRepresentation, intensity: number, distance: number) {
  const light = new THREE.PointLight(color, intensity, distance, 2)
  light.layers.disableAll()
  return light
}

export class Lanterns {
  readonly lights: THREE.PointLight[]
  private readonly held: (THREE.PointLight | undefined)[]
  private readonly level: Float32Array
  private readonly near: { light: THREE.PointLight; score: number }[] = []
  private readonly at = new THREE.Vector3()
  private count = 0

  constructor(size = LANTERNS) {
    this.lights = Array.from({ length: size }, () => new THREE.PointLight(0xffffff, 0, 1, 2))
    this.held = this.lights.map(() => undefined)
    this.level = new Float32Array(size)
  }

  /** Forget every lamp, for a new place. */
  clear() {
    this.held.fill(undefined)
    this.level.fill(0)
    for (const light of this.lights) light.intensity = 0
    this.near.length = this.count = 0
  }

  begin() {
    this.count = 0
  }
  /** Offer a lamp for this frame. Hidden ones, or those in a hidden group, are passed over. */
  offer(light: THREE.PointLight, x: number, z: number) {
    for (let o: THREE.Object3D | null = light; o; o = o.parent) if (!o.visible) return
    light.getWorldPosition(this.at)
    // How far its reach ends from the hero. A lamp already lit is let go a little later.
    const score =
      Math.hypot(this.at.x - x, this.at.z - z) - light.distance * 0.6 - (this.held.includes(light) ? 1.4 : 0)
    const entry = (this.near[this.count] ??= { light, score })
    entry.light = light
    entry.score = score
    // Few lamps, almost in order already: insertion beats a sort and allocates nothing.
    for (let i = this.count++; i > 0 && this.near[i - 1]!.score > entry.score; i--) {
      this.near[i] = this.near[i - 1]!
      this.near[i - 1] = entry
    }
  }
  private wanted(light: THREE.PointLight | undefined) {
    if (light)
      for (let i = 0; i < this.count && i < this.lights.length; i++) if (this.near[i]!.light === light) return true
    return false
  }

  /** Fade out what fell behind, then hand its light to the next lamp in line. */
  update(dt: number, scale: (light: THREE.PointLight) => number, snap = false) {
    for (let slot = 0; slot < this.lights.length; slot++) {
      const real = this.lights[slot]!
      const keep = this.wanted(this.held[slot])
      let level = this.level[slot]!
      if (keep) level = snap ? 1 : Math.min(1, level + dt * 4)
      else {
        level = snap ? 0 : Math.max(0, level - dt * 5)
        if (!level) {
          this.held[slot] = undefined
          for (let i = 0; i < this.count && i < this.lights.length; i++)
            if (!this.held.includes(this.near[i]!.light)) {
              this.held[slot] = this.near[i]!.light
              if (snap) level = 1
              break
            }
        }
      }
      this.level[slot] = level
      const from = this.held[slot]
      if (!from) {
        real.intensity = 0
        continue
      }
      from.getWorldPosition(real.position)
      real.color.copy(from.color)
      real.distance = from.distance
      real.intensity = from.intensity * scale(from) * level
    }
  }
}
