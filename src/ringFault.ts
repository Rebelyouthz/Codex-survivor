type Point = { x: number; y: number }

/** A straight shockwave from one of the shattered pillars. The simulation,
 * warning, loose stones and light all use this same locked coordinate frame. */
export class RingFault {
  x = 0
  y = 0
  dx = 0
  dy = 1
  halfWidth = .9
  readonly halfDepth = .43
  length = 0
  release = 0
  duration = 0
  contact = false
  counter = -1

  lock(rubble: readonly Point[], foe: Point, hero: Point, vx: number, vy: number, urgent: boolean, arena: number) {
    // Prefer a broken pillar with room to see the attack coming. Never
    // summon a wave from outside the local fight to chase a retreat.
    let source: Point | undefined
    let score = Infinity
    for (let i = rubble.length - 1; i >= 0; --i) {
      const rock = rubble[i]
      const gap = Math.hypot(hero.x - rock.x, hero.y - rock.y)
      const cost = Math.abs(gap - 4.5)
      if (gap <= 10 && cost < score) {
        source = rock
        score = cost
      }
    }
    if (!source) return false
    this.x = source.x
    this.y = source.y
    const gap = Math.hypot(hero.x - this.x, hero.y - this.y)
    // At low health, cut off a runner who circles without changing course.
    // Give a sidestep or reversal the entire warning, even at point blank.
    const lead = Math.min(urgent ? .66 + .021 * gap : .5 + .014 * gap, 3.8 / Math.max(1, Math.hypot(vx, vy)))
    let x = hero.x - this.x + lead * vx
    let y = hero.y - this.y + lead * vy
    let distance = Math.hypot(x, y)
    const reach = Math.max(4, gap + 3, distance + 1)
    if (distance < .45) {
      x = this.x - foe.x
      y = this.y - foe.y
      if (!x && !y) y = 1
      distance = Math.hypot(x, y)
    }
    this.dx = x / distance
    this.dy = y / distance
    const along = this.x * this.dx + this.y * this.dy
    const across = this.x * this.dy - this.y * this.dx
    const boundary = Math.sqrt(Math.max(0, arena * arena - across * across)) - along
    this.length = Math.min(reach, boundary - this.halfDepth)
    if (this.length < 2) return false
    this.release = urgent ? 35 : 44
    this.duration = Math.max(13, Math.ceil(this.length / (urgent ? .51 : .42)))
    this.halfWidth = urgent ? 1.05 : .9
    this.contact = false
    this.counter = -1
    return true
  }

  get end() {
    return this.release + this.duration
  }
  front(age: number) {
    return Math.max(0, Math.min(1, (age - this.release) / this.duration)) * this.length
  }
  along(p: Point) {
    return (p.x - this.x) * this.dx + (p.y - this.y) * this.dy
  }
  inLane(p: Point) {
    const side = (p.x - this.x) * this.dy - (p.y - this.y) * this.dx
    const distance = this.along(p)
    return Math.abs(side) < this.halfWidth && distance > -this.halfDepth && distance < this.length + this.halfDepth
  }
  touches(p: Point, age: number) {
    return age >= this.release && age <= this.end && !this.contact && this.inLane(p) &&
      Math.abs(this.along(p) - this.front(age)) < this.halfDepth
  }
}
