/** A short memory of observed ground motion at 60 Hz. A dash, teleport or
 * interrupted observation is never extrapolated as a running speed. */
export class Footwork {
  vx = 0
  vy = 0
  private x = 0
  private y = 0
  private tick = -Infinity

  watch(p: { x: number; y: number }, tick: number) {
    const vx = (p.x - this.x) * 60
    const vy = (p.y - this.y) * 60
    if (tick !== this.tick + 1 || vx * vx + vy * vy > 8 * 8) {
      this.vx = this.vy = 0
    } else {
      this.vx += (vx - this.vx) * 0.085
      this.vy += (vy - this.vy) * 0.085
    }
    this.x = p.x
    this.y = p.y
    this.tick = tick
  }
}
