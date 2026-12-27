/** A single unarmed fly-by. Its route is locked on entry, never steered
 * towards the player again. The middle of its arc crosses playable ground. */
export class GoldFlight {
  readonly at: number
  private readonly angle: number
  private cx = 0
  private cy = 0
  active = false
  x = 0
  y = 0
  z = 0
  heading = 0
  speed = 0

  constructor(random: () => number) {
    // Mix neighbouring run seeds before drawing the rare visit.
    random()
    random()
    this.at = random() < 0.15 ? Math.floor((35 + 19 * random()) * 60) : Infinity
    this.angle = Math.PI * 2 * random()
  }

  step(tick: number, x: number, y: number, radius: number, blocked: boolean) {
    const age = tick - this.at
    if (age === 0 && !blocked) {
      this.active = true
      const scale = Math.min(1, (radius - 7) / Math.max(1, Math.hypot(x, y)))
      this.cx = x * scale
      this.cy = y * scale
    }
    if (blocked || age >= 480) this.active = false
    if (!this.active) return
    const t = age / 60 - 4
    const sin = Math.sin(this.angle), cos = Math.cos(this.angle)
    const offset = 1.65 * Math.sin(t * 1.2)
    const bank = 1.98 * Math.cos(t * 1.2)
    this.x = this.cx + 4.7 * t * sin + offset * cos
    this.y = this.cy + 4.7 * t * cos - offset * sin
    this.z = 2.1 + 0.19 * t * t + 0.15 * Math.cos(3 * t)
    this.heading = this.angle + Math.atan2(bank, 4.7)
    this.speed = Math.hypot(4.7, bank)
    switch (age) {
      case 188: case 266: return 'xp'
      case 214: case 292: return 'coin'
      case 240: return 'scrap'
    }
  }
}
