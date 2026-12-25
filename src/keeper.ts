// Fixed-step encounter. The renderer reads the same locked geometry as hit detection.
type Point = { x: number; z: number }
const clamp = (n: number, limit: number) => Math.max(-limit, Math.min(limit, n))
const dist = (a: Point, b: Point) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2
const points = () => Array.from({ length: 4 }, () => ({ x: 0, z: 0 }))
const copy = (a: Point, b: Point) => {
  a.x = b.x
  a.z = b.z
}
const phases = [
  { warning: 1.05, duration: 2.4, hint: 'Weigh · Dodge or shelter in blue' },
  { warning: 1, duration: 1.35, hint: 'Write · Lure your echo into gold' },
  { warning: 1.55, duration: 1.45, hint: 'Erase · Leave the strip or cut a pin' },
]
export class Keeper {
  phase = -1
  age = 0
  recovery = 0
  readonly origin = { x: 0, z: 0 }
  readonly axis = { x: 0, z: 1 }
  readonly mirror = { x: 0, z: 0 }
  readonly pins = points()
  readonly path = points()
  private history = points()
  private sample = 0
  private hit = false
  private countered = false
  speed = 0
  facing = 0
  get warning() {
    return phases[this.phase].warning
  }
  get time() {
    return this.age - this.warning
  }
  get active() {
    return this.phase >= 0 && this.recovery <= 0
  }
  get hint() {
    if (this.countered) return 'Seal broken · Strike now'
    if (this.recovery > 0) return 'Seal cooling · Attack now'
    return phases[this.phase].hint
  }
  get front() {
    return Math.max(0, this.time * 9)
  }
  private begin(p: number, hero: Point, boss: Point) {
    this.phase = p
    this.age = this.recovery = 0
    this.hit = this.countered = false
    copy(this.origin, boss)
    const dx = hero.x - boss.x,
      dz = hero.z - boss.z
    const length = Math.hypot(dx, dz)
    this.axis.x = length ? dx / length : 0
    this.axis.z = length ? dz / length : 1
    const { x, z } = this.axis
    if (p === 0) {
      const cover = Math.min(6, Math.max(1.7, length * 0.56))
      this.origin.x += z * 0.93
      this.origin.z -= x * 0.93
      this.pins[0].x = boss.x + x * cover
      this.pins[0].z = boss.z + z * cover
    } else if (p === 1) {
      for (let i = 0; i < 3; i++) copy(this.path[i], this.history[i + 1])
      copy(this.path[3], hero)
      copy(this.mirror, this.path[0])
      this.speed = 0
      this.facing = Math.atan2(-x, -z)
      for (let i = 0; i < 2; i++) {
        const side = i ? 1 : -1
        this.pins[i].x = clamp(boss.x + x * 1.22 + z * side * 1.34, 7.42)
        this.pins[i].z = clamp(boss.z + z * 1.22 - x * side * 1.34, 8.35)
      }
    } else {
      // Keep at least 3.8 m of traversable floor on BOTH sides, even in a corner.
      this.origin.x = clamp(hero.x, 2)
      this.origin.z = 0
      const center = clamp(hero.z, 5.6)
      for (let i = 0; i < 2; i++) {
        this.pins[i].x = this.origin.x
        this.pins[i].z = center + (i ? 2.36 : -2.36)
      }
    }
  }
  private breakSeal() {
    this.countered = true
    this.recovery = 1.85
    return -1
  }
  // Returns damage, or -1 on a successful counter. One hit at most per cast.
  step(dt: number, ratio: number, hero: Point, boss: Point, cut: boolean) {
    if (this.phase < 0) for (const h of this.history) copy(h, hero)
    this.sample += dt
    if (this.sample >= 0.45) {
      this.sample -= 0.45
      for (let i = 0; i < 3; i++) copy(this.history[i], this.history[i + 1])
      copy(this.history[3], hero)
    }
    const p = ratio > 0.7 ? 0 : ratio > 0.35 ? 1 : 2
    if (this.recovery > 0) {
      this.recovery = Math.max(0, this.recovery - dt)
      if (this.recovery > 0) return 0
      this.begin(p, hero, boss)
    } else if (this.phase !== p) this.begin(p, hero, boss)
    this.age += dt
    const t = this.time
    if (t > phases[p].duration) {
      this.recovery = 2.65
      return 0
    }
    let damage = 0
    if (p === 0 && t >= 0) {
      const dx = hero.x - this.origin.x,
        dz = hero.z - this.origin.z
      const along = dx * this.axis.x + dz * this.axis.z
      const across = dx * this.axis.z - dz * this.axis.x
      if (
        Math.abs(along - this.front) < 0.74 &&
        Math.abs(Math.abs(across) - 0.93) < 0.85 &&
        dist(hero, this.pins[0]) > 1.16 ** 2
      )
        damage = 16
    } else if (p === 1 && t >= 0) {
      const i = Math.min(2, Math.floor(t / 0.45)),
        u = t / 0.45 - i
      const from = this.path[i],
        to = this.path[i + 1],
        dx = to.x - from.x,
        dz = to.z - from.z
      this.mirror.x = from.x + dx * u
      this.mirror.z = from.z + dz * u
      this.speed = Math.hypot(dx, dz) / 0.45
      if (this.speed > 0.05) this.facing = Math.atan2(dx, dz)
      if (dist(this.mirror, this.pins[0]) < 1.04 ** 2 || dist(this.mirror, this.pins[1]) < 1.04 ** 2)
        return this.breakSeal()
      if (dist(hero, this.mirror) < 0.98 ** 2) damage = 14
    } else if (p === 2) {
      if (cut && (dist(hero, this.pins[0]) < 2.1 ** 2 || dist(hero, this.pins[1]) < 2.1 ** 2)) return this.breakSeal()
      if (t >= 0 && Math.abs(hero.x - this.origin.x) < 1.76) damage = 20
    }
    if (this.hit || !damage) return 0
    this.hit = true
    return damage
  }
}
