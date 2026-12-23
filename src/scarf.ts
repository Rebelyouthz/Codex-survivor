import { Vector3, type Bone } from 'three'

const down = new Vector3(0, -1, 0)

// The rig stores all cloth pins in a common local space. Solve only the free
// particles here. Reproject from shoulder to hem to keep trim from stretching.
export class ScarfPanel {
  private readonly speed = Array.from({ length: 8 }, () => new Vector3())
  private readonly pin = new Vector3()
  private readonly step = new Vector3()
  private readonly axis = new Vector3()
  private readonly radial = new Vector3()
  private readonly previous = new Vector3()
  private readonly rest = new Vector3()
  private readonly segment = new Vector3()
  private ready = false
  update(
    links: Bone[],
    length: number,
    base: Vector3,
    spine: Vector3,
    t: number,
    dt: number,
    move: number,
    dash: number,
    turn: number,
    gait: number,
    ahead = 1,
    aside = 0,
  ) {
    const pin = links[0].position
    const reset = !this.ready || dt < 0 || dt > 0.18 || pin.distanceToSquared(this.pin) > 0.18
    if (!reset && dt === 0) return
    this.ready = true
    const split = links.length === 6
    const sign = split ? 1 : -1
    const air = Math.min(1.55, move * move + dash * 1.12)
    const back = air * Math.max(0, ahead)
    const n = reset ? 1 : Math.ceil(dt * 120)
    const h = reset ? 0 : dt / n
    const drag = Math.exp(-h * (11 + air * 4))
    this.axis.copy(spine)
    const inv = 1 / Math.max(0.001, this.axis.lengthSq())
    this.step.subVectors(pin, this.pin).multiplyScalar(1 / n)
    if (reset) this.pin.copy(pin)
    for (let sub = 0; sub < n; sub++) {
      if (!reset) this.pin.add(this.step)
      for (let i = 1; i < links.length; i++) {
        const end = links[i].position,
          start = i === 1 ? this.pin : links[i - 1].position
        const v = this.speed[i],
          u = i / (links.length - 1)
        const ripple = Math.sin(t * (3 + air * 6) - u * 4 + sign)
        const rest = this.rest
          .set(sign * 0.08 + 0.038 * ripple - 0.16 * turn, -1, -((i === 1 ? 1.42 : 0.08) + back * 2.7 + 0.033 * ripple))
          .setLength(length)
        this.previous.copy(end)
        if (reset) {
          v.set(0, 0, 0)
          end.copy(start).add(rest)
        } else {
          const lateral =
            sign * 1.1 +
            (0.36 + 3 * air) * ripple -
            13 * Math.max(-1, Math.min(1, turn)) * (0.2 + u) -
            24 * air * aside * u
          // A little bending stiffness keeps the two hems from folding back through the pins.
          v.addScaledVector(rest.add(start).sub(end), h * 112)
          v.x += h * lateral
          v.y += h * (-14 + air * (2.1 + 2.6 * Math.sin(gait * 2 - 4 * u)))
          v.z -= h * (1.15 + 35 * back + (i === 1 ? 14 : 0) + (0.46 + air * 3) * ripple)
          end.addScaledVector(v, h)
        }
        // Keep the fabric on the back of the torso even in a hard turn.
        const along = Math.max(0, Math.min(0.97, this.radial.subVectors(end, base).dot(this.axis) * inv))
        const centre = this.radial.copy(base).addScaledVector(this.axis, along)
        const x = end.x - centre.x
        const radius = (split ? 0.218 : 0.231) + 0.014 * along
        end.z = Math.min(end.z, centre.z - Math.sqrt(Math.max(0.007, radius * radius - x * x)))
        const d = this.segment.subVectors(end, start)
        if (d.lengthSq() < 1e-10) d.copy(down)
        d.normalize()
        end.copy(start).addScaledVector(d, length)
        if (!reset)
          v.subVectors(end, this.previous)
            .multiplyScalar(drag / h)
            .clampLength(0, 4)
        if (sub === n - 1) links[i - 1].quaternion.setFromUnitVectors(down, d)
      }
    }
    links.at(-1)!.quaternion.copy(links.at(-2)!.quaternion)
    this.pin.copy(pin)
  }
}
