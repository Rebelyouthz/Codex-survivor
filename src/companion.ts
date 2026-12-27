import type { ElementId } from './combat.ts'
import { PETS, callHaste, petDamage, petSize, petWait, petReach, wardTime, huntBonus, type PetBuild } from './pets.ts'

/**
 * The companion in the fight. It keeps to Liv's heel, picks its own prey and attacks the way its kind
 * does: the fox and the dog leap, the raven stoops through a line, the moth throws an arc and the
 * water dragon breathes. Deterministic, without allocations, and nothing can hurt it.
 */
const STEP = 1 / 60
export const PET_ACT = {
  heel: 0,
  chase: 1,
  leap: 2,
  land: 3,
  charge: 4,
  breathe: 5,
  stoop: 6,
  climb: 7,
  call: 8,
  guard: 9,
} as const
type Prey = {
  id: number
  x: number
  y: number
  z: number
  radius: number
  health: number
  active: boolean
  chill: number
  hunter?: boolean
  temper?: unknown
  kind: string
}
export interface Pack {
  readonly x: number
  readonly y: number
  readonly aimX: number
  readonly aimY: number
  readonly vx: number
  readonly vy: number
  /** No fighting in the camp or while the run is held. */
  readonly calm: boolean
  foes(): readonly Prey[]
  hit(foe: Prey, damage: number, element: ElementId, dx: number, dy: number): void
  arc(x: number, y: number, damage: number, jumps: number): void
  chill(foe: Prey): void
  /** Tell the picture and the ear. */
  tell(what: 'leap' | 'bite' | 'arc' | 'breath' | 'stoop' | 'call' | 'guard' | 'blink', dx: number, dy: number): void
}

export class Companion {
  readonly build: PetBuild
  readonly species
  readonly size: number
  readonly haste: number
  x = -1.1
  y = 0.8
  z = 0
  vx = 0
  vy = 0
  /** Where it looks, in radians, with 0 towards +y. */
  heading = 0
  act: number = PET_ACT.heel
  /** Seconds in this act. */
  t = 0
  /** Seconds since it last had anything to do. */
  rest = 0
  /** Counts up with every attack that lands. */
  strikes = 0
  /** One finishing motion per successful strike, even on a multi-hit pass. */
  finish = 0
  private finished = false
  confirmKill() {
    if (this.finished) return
    this.finished = true
    this.finish = 1
  }
  /** Kept for the badge: a blow stopped, and when it can stop the next. */
  guardReady = 0
  private wait = 1
  private prey = -1
  private fromX = 0
  private fromY = 0
  private fromZ = 0
  private toX = 0
  private toY = 0
  private side = 1
  private struck = new Set<number>()
  private readonly damage: number
  private readonly reach: number
  private readonly ward: number
  private readonly hunt: number
  private readonly pause: number
  private readonly flier: boolean
  constructor(build: PetBuild) {
    this.build = build
    this.species = build.species
    this.size = petSize(build)
    this.haste = callHaste(build)
    this.damage = petDamage(build)
    this.pause = petWait(build)
    this.ward = wardTime(build)
    this.reach = petReach(build)
    this.hunt = huntBonus(build) / 100
    this.flier = build.species === 'corbie' || build.species === 'sparkwing'
    this.z = this.roost
  }
  arrive(x: number, y: number, heading: number) {
    this.x = x
    this.y = y
    this.z = this.roost
    this.heading = heading
    this.vx = this.vy = this.rest = 0
    this.prey = -1
    this.wait = 0.65
    this.finish = 0
    this.go(PET_ACT.heel)
  }
  /** Height it keeps while it follows. */
  private get roost() {
    return this.species === 'corbie' ? 1.75 : this.species === 'sparkwing' ? 1.35 : 0
  }
  get guards() {
    return this.ward > 0
  }
  private go(act: number) {
    this.act = act
    this.t = 0
  }
  /** She calls on it: it stops where it stands and lets go. */
  call(pack: Pack) {
    this.finish = 0
    this.go(PET_ACT.call)
    this.rest = 0
    pack.tell('call', Math.sin(this.heading), Math.cos(this.heading))
  }
  guard(pack: Pack, elapsed: number, dx: number, dy: number) {
    if (!this.guards || elapsed < this.guardReady) return false
    this.guardReady = elapsed + this.ward
    this.x = pack.x - dx * 0.8
    this.y = pack.y - dy * 0.8
    this.heading = Math.atan2(-dx, -dy)
    this.finish = 0
    this.go(PET_ACT.guard)
    pack.tell('guard', -dx, -dy)
    return true
  }

  private force(foe: Prey) {
    let power = this.damage
    if (foe.temper || foe.hunter || foe.kind === 'boss')
      power *= 1 + (this.build.traits.includes('hunter') ? 0.6 : 0) + this.hunt
    if (this.build.traits.includes('keen') && this.strikes % 5 === 4) power *= 3
    return power
  }
  private find(pack: Pack, reach: number) {
    let best: Prey | undefined
    let least = 1e9
    for (const foe of pack.foes()) {
      if (!foe.active || (foe.z > 1.1 && !this.flier)) continue
      const fromHer = Math.hypot(foe.x - pack.x, foe.y - pack.y)
      if (fromHer > reach + foe.radius) continue
      // The raven likes a long line, the others what is close to Liv.
      let score =
        this.species === 'corbie'
          ? Math.abs(fromHer - 4.6)
          : fromHer + 0.45 * Math.hypot(foe.x - this.x, foe.y - this.y)
      if (this.hunt && (foe.temper || foe.hunter || foe.kind === 'boss')) score -= 20
      if (score < least) {
        least = score
        best = foe
      }
    }
    return best
  }
  private steer(tx: number, ty: number, top: number, grip: number) {
    const dx = tx - this.x,
      dy = ty - this.y,
      d = Math.hypot(dx, dy)
    const speed = Math.min(top, d * 5.5)
    this.vx += ((d > 0.01 ? (dx / d) * speed : 0) - this.vx) * grip
    this.vy += ((d > 0.01 ? (dy / d) * speed : 0) - this.vy) * grip
    this.x += this.vx * STEP
    this.y += this.vy * STEP
    return d
  }
  private face(angle: number, rate: number) {
    let turn = angle - this.heading
    turn -= Math.round(turn / (Math.PI * 2)) * Math.PI * 2
    this.heading += Math.max(-rate * STEP, Math.min(rate * STEP, turn * 0.35))
  }

  step(pack: Pack, elapsed: number) {
    if (this.finish > 0) this.finish = pack.calm ? 0 : Math.max(0, this.finish - STEP / .48)
    this.t += STEP
    this.wait -= STEP
    const far = Math.hypot(pack.x - this.x, pack.y - this.y)
    if (far > 13) {
      // Left behind on a stair or by a long dash: it is simply there again.
      this.x = pack.x - pack.aimX * 1.2 + 0.4
      this.y = pack.y - pack.aimY * 1.2
      this.vx = this.vy = 0
      this.go(PET_ACT.heel)
      pack.tell('blink', 0, 0)
    }
    switch (this.act) {
      case PET_ACT.heel:
        this.heel(pack, elapsed)
        break
      case PET_ACT.chase:
        this.chase(pack)
        break
      case PET_ACT.leap:
        this.leap(pack)
        break
      case PET_ACT.stoop:
        this.stoop(pack)
        break
      case PET_ACT.charge:
        this.vx *= 0.86
        this.vy *= 0.86
        this.x += this.vx * STEP
        this.y += this.vy * STEP
        this.look(pack, 14)
        if (this.t >= 0.3) this.discharge(pack)
        break
      case PET_ACT.breathe:
        this.breathe(pack)
        break
      default: {
        // Landing, climbing, calling and standing guard all run their course.
        const last =
          this.act === PET_ACT.call ? 0.95 : this.act === PET_ACT.guard ? 0.6 : this.act === PET_ACT.climb ? 0.5 : 0.24
        this.vx *= 0.88
        this.vy *= 0.88
        this.x += this.vx * STEP
        this.y += this.vy * STEP
        this.z +=
          (this.roost + (this.act === PET_ACT.call && this.flier ? 0.7 : 0) - this.z) * (this.flier ? 0.09 : 0.4)
        if (this.t >= last) this.go(PET_ACT.heel)
      }
    }
  }

  private heel(pack: Pack, elapsed: number) {
    const pace = Math.hypot(pack.vx, pack.vy)
    const still = pace < 0.4
    this.rest = still ? this.rest + STEP : 0
    if (this.flier) {
      // Round and round, wider when she stands still.
      const a = elapsed * (still ? 0.75 : 0.4) + 0.8
      const wide = this.species === 'corbie' ? 1.9 : 1.25
      const tx = pack.x + Math.sin(a) * wide - pack.vx * 0.12,
        ty = pack.y + Math.cos(a) * wide * 0.8 - pack.vy * 0.12
      this.steer(tx, ty, 9.5, 0.09)
      this.z += (this.roost + 0.14 * Math.sin(elapsed * 2.3) - this.z) * 0.06
      const speed = Math.hypot(this.vx, this.vy)
      this.face(speed > 0.7 ? Math.atan2(this.vx, this.vy) : Math.atan2(pack.aimX, pack.aimY), 6)
    } else {
      this.z += (0 - this.z) * 0.4
      // Behind her and to one side. It changes sides rather than crossing in front of the gun.
      const cross = (this.x - pack.x) * pack.aimY - (this.y - pack.y) * pack.aimX
      if (Math.abs(cross) > 0.5) this.side = Math.sign(cross)
      const back = 0.95,
        off = 0.85 * this.side
      const tx = pack.x - pack.aimX * back + pack.aimY * off,
        ty = pack.y - pack.aimY * back - pack.aimX * off
      const d = Math.hypot(tx - this.x, ty - this.y)
      // Small steps of hers do not make it fidget.
      if (d > (still ? 0.7 : 0.25) || Math.hypot(this.vx, this.vy) > 0.8) this.steer(tx, ty, 7.6, 0.13)
      else {
        this.vx *= 0.8
        this.vy *= 0.8
        this.x += this.vx * STEP
        this.y += this.vy * STEP
      }
      const speed = Math.hypot(this.vx, this.vy)
      if (speed > 0.6) this.face(Math.atan2(this.vx, this.vy), 9)
      else if (this.rest < 2) this.face(Math.atan2(pack.aimX, pack.aimY), 3)
    }
    if (pack.calm || this.wait > 0) return
    const foe = this.find(pack, this.reach)
    if (!foe) {
      this.wait = 0.12
      return
    }
    this.rest = 0
    this.finished = false
    this.prey = foe.id
    this.go(this.species === 'sparkwing' ? PET_ACT.charge : PET_ACT.chase)
    if (this.species === 'corbie') this.dive(pack, foe)
  }
  private target(pack: Pack) {
    for (const foe of pack.foes()) if (foe.id === this.prey) return foe.active && foe.health > 0 ? foe : undefined
    return undefined
  }
  private look(pack: Pack, rate: number) {
    const foe = this.target(pack)
    if (foe) this.face(Math.atan2(foe.x - this.x, foe.y - this.y), rate)
    return foe
  }
  private spent() {
    this.strikes++
    this.wait = this.pause
  }

  /** Run it down, then leap the last stretch, or stop short of it to breathe. */
  private chase(pack: Pack) {
    const foe = this.look(pack, 13)
    if (!foe || this.t > 1.3) {
      this.wait = 0.15
      return this.go(PET_ACT.heel)
    }
    const stand = this.species === 'knucker' ? 1.9 : 1.7
    const d = this.steer(foe.x, foe.y, 10.5, 0.2)
    if (d > stand + foe.radius) return
    if (this.species === 'knucker') {
      this.go(PET_ACT.breathe)
      return pack.tell('breath', Math.sin(this.heading), Math.cos(this.heading))
    }
    this.fromX = this.x
    this.fromY = this.y
    // If another attack lands first, never leap to a stale target in a previous room.
    this.toX = foe.x
    this.toY = foe.y
    this.go(PET_ACT.leap)
    pack.tell('leap', Math.sin(this.heading), Math.cos(this.heading))
  }
  private leap(pack: Pack) {
    const whole = 0.27
    const foe = this.look(pack, 20)
    if (foe) {
      const d = Math.hypot(foe.x - this.fromX, foe.y - this.fromY) || 1
      const short = Math.max(0, d - foe.radius - 0.15) / d
      this.toX = this.fromX + (foe.x - this.fromX) * short
      this.toY = this.fromY + (foe.y - this.fromY) * short
    }
    const k = Math.min(1, this.t / whole)
    const oldX = this.x,
      oldY = this.y
    this.x = this.fromX + (this.toX - this.fromX) * k
    this.y = this.fromY + (this.toY - this.fromY) * k
    this.z = Math.sin(k * Math.PI) * 0.62
    if (k < 1) return
    this.vx = (this.x - oldX) * 22
    this.vy = (this.y - oldY) * 22
    if (foe) {
      const dx = Math.sin(this.heading),
        dy = Math.cos(this.heading)
      pack.hit(foe, this.force(foe), PETS[this.species].element, dx, dy)
      pack.tell('bite', dx, dy)
      this.vx = -dx * 3.4
      this.vy = -dy * 3.4
    }
    this.spent()
    this.go(PET_ACT.land)
  }
  private dive(pack: Pack, foe: Prey) {
    this.fromX = this.x
    this.fromY = this.y
    this.fromZ = this.z
    const dx = foe.x - this.x,
      dy = foe.y - this.y,
      d = Math.hypot(dx, dy) || 1
    // Through the prey and out on the other side.
    this.toX = foe.x + (dx / d) * 1.9
    this.toY = foe.y + (dy / d) * 1.9
    this.struck.clear()
    this.go(PET_ACT.stoop)
    pack.tell('stoop', dx / d, dy / d)
  }
  private stoop(pack: Pack) {
    const whole = 0.46
    const k = Math.min(1, this.t / whole),
      ease = k * k * (3 - 2 * k)
    const oldX = this.x,
      oldY = this.y
    this.x = this.fromX + (this.toX - this.fromX) * ease
    this.y = this.fromY + (this.toY - this.fromY) * ease
    this.z = this.fromZ + (0.55 - this.fromZ) * Math.sin(Math.min(1, k * 1.35) * Math.PI * 0.5)
    this.vx = (this.x - oldX) / STEP
    this.vy = (this.y - oldY) / STEP
    const dx = this.toX - this.fromX,
      dy = this.toY - this.fromY,
      d = Math.hypot(dx, dy) || 1
    this.heading = Math.atan2(dx, dy)
    if (k > 0.25) {
      const foes = pack.foes()
      for (let i = foes.length - 1; i >= 0; i--) {
        const foe = foes[i]!
        if (this.struck.has(foe.id) || Math.hypot(foe.x - this.x, foe.y - this.y) > 0.75 + foe.radius) continue
        this.struck.add(foe.id)
        const first = this.struck.size === 1
        pack.hit(foe, this.force(foe), 'physical', dx / d, dy / d)
        if (first) pack.tell('bite', dx / d, dy / d)
        if (this.struck.size === 5) break
      }
    }
    if (k < 1) return
    this.vx *= 0.35
    this.vy *= 0.35
    this.spent()
    this.go(PET_ACT.climb)
  }
  private discharge(pack: Pack) {
    const foe = this.target(pack) ?? this.find(pack, this.reach)
    if (foe) {
      pack.arc(foe.x, foe.y, this.force(foe), 3)
      pack.tell('arc', foe.x - this.x, foe.y - this.y)
      this.spent()
    } else this.wait = 0.2
    this.go(PET_ACT.climb)
  }
  private breathe(pack: Pack) {
    this.vx *= 0.7
    this.vy *= 0.7
    this.look(pack, 2.4)
    const beat = Math.round(this.t / STEP)
    if (beat === 14 || beat === 26 || beat === 38) {
      const hx = Math.sin(this.heading),
        hy = Math.cos(this.heading)
      const foes = pack.foes()
      for (let i = foes.length - 1; i >= 0; i--) {
        const foe = foes[i]!
        const dx = foe.x - this.x,
          dy = foe.y - this.y,
          d = Math.hypot(dx, dy)
        if (d > 3.5 + foe.radius || (d > 0.5 && (dx * hx + dy * hy) / d < 0.76)) continue
        pack.chill(foe)
        pack.hit(foe, this.force(foe), 'ice', hx, hy)
      }
    }
    if (this.t < 0.78) return
    this.spent()
    this.go(PET_ACT.heel)
  }
}
