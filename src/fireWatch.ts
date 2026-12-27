type Point = { x: number; y: number }
type Reservation = Point & { clear: number }
const posts = [
  { x: 16, y: 1, needed: 10 },
  { x: 4, y: 8, needed: 15 },
  { x: -10, y: 2, needed: 20 },
  { x: -18, y: -9, needed: 25 },
]
const inside = (p: Point, q: Point, radius: number) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2 <= radius ** 2

/** An alternate way through the ice shaft. No extra waves, loot or combat XP. */
export class FireWatch {
  readonly sites = posts.map((p) => ({ ...p, kills: 0 }))
  readonly radius = 5.5
  readonly core = 1.8
  readonly fuel = 5 * 60
  readonly ignition = 48
  readonly total = posts.reduce((n, post) => n + post.needed, 0)
  index = 0
  kills = 0
  heat = 0
  lighting = 0
  breached = false
  extinguished = false
  get current() {
    return this.sites[this.index]
  }
  get complete() {
    return this.index === this.sites.length
  }
  /** Fit the hearths around existing loot and obstacles without changing the loot roll. */
  place(keep: readonly Reservation[], clear?: (x: number, y: number, radius: number) => boolean) {
    const reserved: Reservation[] = []
    for (const post of posts) {
      for (let i = 0; i < 80; i++) {
        const d = Math.sqrt(i) * 1.2
        const x = post.x + d * Math.cos(i * 2.4)
        const y = post.y + d * Math.sin(i * 2.4)
        const p = { x, y, clear: this.radius }
        if (keep.some((o) => inside(o, p, o.clear + this.core)) ||
          reserved.some((o) => inside(o, p, this.radius * 2)) ||
          (clear && !clear(x, y, this.core))) continue
        reserved.push(p)
        break
      }
    }
    if (reserved.length !== posts.length) return false
    for (let i = 0; i < reserved.length; i++) {
      this.sites[i].x = reserved[i].x
      this.sites[i].y = reserved[i].y
    }
    return true
  }
  inRing(player: Point) {
    return !this.complete && inside(player, this.current, this.radius)
  }
  step(player: Point, enemies: readonly Point[]) {
    const fire = this.current
    if (!fire) return
    // A mob cannot snuff the fire in a single frame. Clearing the core restores it.
    this.breached = false
    if (!this.heat && !inside(player, fire, this.core)) {
      this.lighting = 0
      return
    }
    for (const foe of enemies) {
      if (inside(foe, fire, this.core)) {
        this.breached = true
        break
      }
    }
    if (!this.heat) {
      this.lighting = this.breached ? 0 : this.lighting + 1
      if (this.lighting === this.ignition) {
        this.lighting = 0
        this.heat = this.fuel
        this.extinguished = false
      }
      return
    }
    if (this.breached || !this.inRing(player)) this.heat--
    else this.heat = Math.min(this.fuel, this.heat + 1)
    if (!this.heat) {
      this.breached = false
      this.extinguished = true
    }
  }
  /** Both combatants must be in the defended circle. Earned kills survive a relight. */
  defend(player: Point, foe: Point) {
    if (!this.heat || !this.inRing(player) || !this.inRing(foe)) return false
    this.kills++
    if (++this.current.kills < this.current.needed) return false
    this.index++
    this.heat = 0
    this.breached = false
    return true
  }
}
