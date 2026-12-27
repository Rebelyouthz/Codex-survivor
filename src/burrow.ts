import { MawGrip } from './mawGrip.ts'
import type { Enemy, Player } from './combat.ts'

export const denizens = {
  worm:   { name: 'Chalk Maw', wind: .46, reach: 3.18, radius: .54, speed: 1.05, size: 1.58 },
  snake:  { name: 'Sun Adder', wind: .52, reach: 2.1, radius: .51, speed: 1.46, size: 1.65 },
  scarab: { name: 'Ironback', wind: .59, reach: 3.2, radius: .46, speed: 2.3, size: 1.35 },
} as const
export type Denizen = keyof typeof denizens
const territories = ['worm','snake','scarab','worm'] as const
const dt = 1 / 60
type Clear = (x: number, y: number, radius: number) => boolean

/** At most one replaces a solitary grunt. Keep an underground worm out of
 * every targeting list until it surfaces. Pending dirt cannot deal damage. */
export class Burrow {
  readonly grip = new MawGrip()
  // The target is committed in the tell. The first 20 frames of the
  // strike are an arc, the rest are a vulnerable landing and recovery.
  jump = 0
  travel = 0
  high = false
  foe?: Enemy
  x = 0
  y = 0
  due = 0
  last = 0
  age = 0
  bearing = 0
  sweep = 0
  stride = 0
  strike = 0
  bite = false
  get waiting() { return this.due !== 0 }

  species(stage: number) { return territories[stage - 1] }
  eligible(stage: number, tick: number) {
    return !this.foe && !this.waiting && tick >= (this.last ? this.last + 46 * 60 : (stage === 1 ? 93 : 34) * 60)
  }
  clear() {
    this.grip.clear()
    this.jump = this.travel = 0
    this.foe = undefined
    this.due = 0
  }

  dive(p: Player, tick: number, radius: number, clear?: Clear) {
    const facing = Math.atan2(p.aimX, p.aimY)
    for (const turn of [0, .64, -.64]) {
      const x = p.x + 2.35 * Math.sin(facing + turn)
      const y = p.y + 2.35 * Math.cos(facing + turn)
      if (Math.hypot(x, y) > radius - 1 || (clear && !clear(x, y, .7))) continue
      this.x = x
      this.y = y
      this.due = tick + 60
      return true
    }
    return false
  }

  wake(e: Enemy, type: Denizen, tick: number) {
    if (type === 'worm') {
      e.x = this.x
      e.y = this.y
    }
    this.due = 0
    this.jump = this.travel = 0
    this.foe = e
    this.last = tick
    this.bite = false
    this.age = this.strike = this.sweep = this.stride = 0
    e.denizen = type
    e.guise = undefined
    e.attackTimer = type === 'worm' ? 0 : .42
    this.high = (Math.floor(tick / 13) & 1) === 0
    e.radius = denizens[type].radius
  }

  // Winding, committed attack and recovery share a clock with the rig.
  // Return true only on the first contact of an attack, including a charge.
  step(e: Enemy, p: Player, pace: number, radius: number, clear?: Clear) {
    const type = e.denizen!
    const kit = denizens[type]
    const dx = p.x - e.x, dy = p.y - e.y, range = Math.hypot(dx, dy)
    this.age += dt
    if (this.strike > 0) {
      this.strike = Math.max(0, this.strike - dt)
      if (type === 'worm') {
        if (this.jump >= 20) return false
        const n = ++this.jump
        const move = this.travel * (Math.sin(n * Math.PI / 40) - Math.sin((n - 1) * Math.PI / 40))
        const x = e.x + Math.sin(this.bearing) * move, y = e.y + Math.cos(this.bearing) * move
        if (Math.hypot(x, y) >= radius - e.radius || (clear && !clear(x, y, e.radius))) {
          this.travel = 0
          this.bite = true
          e.z = 0
          return false
        }
        e.x = x
        e.y = y
        e.z = (.82 + (this.high ? .3 : 0)) * Math.sin(Math.PI * n / 20)
        if (this.bite || n < 12 || Math.hypot(p.x-x,p.y-y) > .84 || p.z > .42) return false
        this.bite = true
        return true
      }
      if (this.strike > .38 && type === 'scarab' && !this.bite) {
        const x = e.x + Math.sin(this.bearing) * .17, y = e.y + Math.cos(this.bearing) * .17
        if (Math.hypot(x, y) < radius - .55 && (!clear || clear(x, y, e.radius))) {
          e.x = x
          e.y = y
          this.stride += .58
        } else this.strike = .38
      }
      if (this.bite || this.strike <= .38 || p.z > .85) return false
      const length = Math.hypot(p.x - e.x, p.y - e.y)
      const along = (p.x - e.x) * Math.sin(this.bearing) + (p.y - e.y) * Math.cos(this.bearing)
      if (type === 'scarab' ? length > .84 : length > kit.reach || along < length * .82) return false
      this.bite = true
      return true
    }
    if (e.telegraph > 0) {
      e.telegraph = Math.max(0, e.telegraph - dt * pace)
      if (!e.telegraph) {
        this.strike = .61
        this.bite = false
        e.attackTimer = 1.68
      }
      return false
    }
    this.bearing = Math.atan2(dx, dy)
    if (!e.attackTimer && range <= kit.reach - .14) {
      if (type === 'worm') {
        this.high = !this.high
        this.jump = 0
        this.travel = Math.max(0,range - .27)
      }
      e.telegraph = e.warningDuration = kit.wind
      return false
    }
    const turn = type === 'scarab' ? .61 * Math.sin(this.age * 4.4) : type === 'snake' ? .33 * Math.sin(this.age * 4) : 0
    const amount = Math.min(Math.max(0,range - .88), pace * kit.speed * dt)
    if (amount > 0) {
      this.stride += amount * (type === 'scarab' ? 8 : 3.6)
      this.sweep = turn
      e.x += Math.sin(this.bearing + turn) * amount
      e.y += Math.cos(this.bearing + turn) * amount
    } else this.sweep = 0
    return false
  }
}
