import type { Enemy } from './combat.ts'

/**
 * Two flies from the old conspiracy. Goreflies come as a sweep: the ground shows their road, they
 * cross it as one body, turn once and are gone. Now and then a Spitter Fly hangs back behind them,
 * lobs slime, and fights on its six legs once it has been shot down.
 *
 * They are ordinary foes for every weapon. What is kept here is how they move, on the fixed tick of
 * the fight, with pools that are made once and a stream of chance of their own.
 */
export type Bug = 'gorefly' | 'spitter'

export const BUGS: Record<Bug, { name: string; health: number; radius: number; damage: number; grade: number }> = {
  gorefly: { name: 'Gorefly', health: 9, radius: 0.36, damage: 6, grade: 0 },
  spitter: { name: 'Spitter Fly', health: 74, radius: 0.52, damage: 10, grade: 2 },
}
export const SLIME = { flight: 0.85, splash: 0.85, radius: 1, life: 6, slow: 0.55 }

/** What a fly is doing. The picture reads this as well. */
export const FLIGHT = {
  pass: 0,
  turn: 1,
  leave: 2,
  hover: 3,
  spit: 4,
  fall: 5,
  flail: 6,
  walk: 7,
  bite: 8,
  lunge: 9,
  recover: 10,
} as const

export interface Lane {
  /** Where the sweep comes in, and which way it goes. */
  x: number
  y: number
  dx: number
  dy: number
  length: number
  /** Half the width of the road. */
  width: number
  /** Seconds until it is flown, and how long it was shown in all. */
  left: number
  shown: number
  /** Each fly of the lane: how far to the side it flies, and how far behind the first. */
  places: number[]
  bearer: boolean
}
export interface Glob {
  active: boolean
  x: number
  y: number
  toX: number
  toY: number
  age: number
  from: number
}
export interface Puddle {
  active: boolean
  x: number
  y: number
  age: number
  seed: number
}

/** The part of the fight the flies may touch. */
export interface Hive {
  readonly player: { readonly x: number; readonly y: number; readonly radius: number }
  /** The hero's velocity, for the lead of a spit. */
  readonly paceX: number
  readonly paceY: number
  readonly elapsed: number
  readonly stage: number
  /** False while the fight has no room for a sweep. */
  readonly open: boolean
  hatch(bug: Bug, x: number, y: number): Enemy | undefined
  bite(foe: Enemy, damage: number, dx: number, dy: number): void
  splash(x: number, y: number, dx: number, dy: number): void
  leave(foe: Enemy): void
  /** Cold, time and tar on this foe, 1 for none. */
  drag(foe: Enemy): number
  tell(
    what: 'sweep' | 'spit' | 'splat' | 'snap' | 'broken',
    x: number,
    y: number,
    power: number,
    dx: number,
    dy: number,
  ): void
}

const STEP = 1 / 60
const FOES = 256
const FIRST = 46,
  EVERY = 50,
  WARNING = 1.45,
  FAR = 12.5
const angleTo = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from))

export class Flies {
  readonly lostWing = new Int8Array(FOES)
  readonly spiral = new Float32Array(FOES)
  readonly state = new Uint8Array(FOES)
  /** Seconds left of what it is doing. */
  readonly time = new Float32Array(FOES)
  /** The way it flies, and faces. */
  readonly course = new Float32Array(FOES)
  /** 0 to 1: how far it has rolled over on its back. */
  readonly upset = new Float32Array(FOES)
  private readonly rest = new Float32Array(FOES)
  private readonly passes = new Uint8Array(FOES)
  private readonly age = new Float32Array(FOES)
  readonly lanes: Lane[] = []
  readonly globs: Glob[] = Array.from({ length: 12 }, () => ({
    active: false,
    x: 0,
    y: 0,
    toX: 0,
    toY: 0,
    age: 0,
    from: 0,
  }))
  readonly puddles: Puddle[] = Array.from({ length: 14 }, () => ({ active: false, x: 0, y: 0, age: 0, seed: 0 }))
  /** Sweeps so far, and the flies of the one that is on. */
  sweeps = 0
  flying = 0
  slain = 0
  private total = 0
  spitters = 0
  private next = 0
  private seed: number
  /** Share of her pace the hero keeps where she stands. */
  slow = 1

  constructor(seed: number) {
    this.seed = (seed ^ 0x51ed270b) >>> 0 || 0x1f123bb5
    this.next = FIRST + this.random() * 12
  }

  private random() {
    this.seed ^= this.seed << 13
    this.seed ^= this.seed >>> 17
    this.seed ^= this.seed << 5
    return (this.seed >>> 0) / 4294967296
  }

  /** Cancel a formation and its delayed effects without recording a sweep. */
  withdraw() {
    this.lanes.length = this.flying = this.spitters = this.slain = this.total = 0
    for (const shot of this.globs) shot.active = false
    for (const pool of this.puddles) pool.active = false
    this.slow = 1
  }

  /** The clock of the sweeps, and everything of theirs that is not a foe. */
  step(hive: Hive) {
    if (hive.elapsed >= this.next) {
      if (hive.open && !this.lanes.length) this.gather(hive)
      else if (!this.lanes.length) this.next = hive.elapsed + 2
    }
    for (let i = this.lanes.length - 1; i >= 0; i--) {
      const lane = this.lanes[i]!
      lane.left -= STEP
      if (lane.left > 0) continue
      this.lanes.splice(i, 1)
      this.release(lane, hive)
    }
    for (const glob of this.globs) {
      if (!glob.active) continue
      glob.age += STEP
      if (glob.age < SLIME.flight) continue
      glob.active = false
      this.spill(glob, hive)
    }
    const p = hive.player
    this.slow = 1
    for (const puddle of this.puddles) {
      if (!puddle.active) continue
      puddle.age += STEP
      if (puddle.age >= SLIME.life) puddle.active = false
      else if (puddle.age > 0.1 && Math.hypot(p.x - puddle.x, p.y - puddle.y) < SLIME.radius) this.slow = SLIME.slow
    }
  }

  /** Choose a formation and show the hero its road. */
  gather(hive: Hive, shape = this.sweeps === 0 ? 0 : Math.floor(this.random() * 3)) {
    const { player: p, stage } = hive
    const n = Math.min(24, 7 + stage * 2 + Math.floor(hive.elapsed / 50))
    const bearing = this.random() * Math.PI * 2
    const ambush = this.sweeps === 1 || (this.sweeps > 1 && this.random() < 0.5)
    const bearer = ambush && this.spitters < (stage > 2 ? 2 : 1)
    this.sweeps++
    if (!this.flying) this.total = this.slain = 0
    if (shape === 0) {
      // A wedge, the point first. A long one is two wedges, one behind the other.
      const places: number[] = []
      for (let i = 0; i < n; i++) {
        const k = i % 11,
          row = Math.ceil(k / 2)
        places.push((k % 2 ? 1 : -1) * row * 0.7, row * 0.74 + Math.floor(i / 11) * 3)
      }
      this.lay(p.x, p.y, bearing, 3.9, 0, places, bearer)
    } else if (shape === 1) {
      // A wall with one hole in it. The hole is never where she stands.
      const gap = (this.random() < 0.5 ? -1 : 1) * (2.1 + this.random() * 1.2)
      const near: number[] = [],
        wide: number[] = []
      const reach = 5.2
      const from = (a: number, b: number, to: number[]) => {
        const middle = (a + b) / 2,
          count = Math.max(2, Math.round((b - a) / 0.76))
        for (let i = 0; i < count; i++)
          to.push(a + ((b - a) * (i + 0.5)) / count - middle, this.random() * 0.45 + (i % 2) * 0.5)
        return middle
      }
      const a = from(-reach, gap - 1.15, near),
        b = from(gap + 1.15, reach, wide)
      const sx = -Math.sin(bearing),
        sy = Math.cos(bearing)
      this.lay(p.x + sx * a, p.y + sy * a, bearing, (gap - 1.15 + reach) / 2, 0, near, bearer)
      this.lay(p.x + sx * b, p.y + sy * b, bearing, (reach - gap - 1.15) / 2, 0, wide, false)
    } else {
      // Two columns that cross where she stands, one a breath after the other.
      for (let c = 0; c < 2; c++) {
        const places: number[] = []
        for (let i = 0; i < Math.ceil(n / 2); i++) places.push((i % 2 ? 1 : -1) * 0.42, i * 0.6)
        this.lay(
          p.x,
          p.y,
          bearing + c * (Math.PI / 2) * (this.random() < 0.5 ? -1 : 1),
          1.15,
          c * 0.75,
          places,
          bearer && !c,
        )
      }
    }
    this.next = hive.elapsed + EVERY - stage * 3 + this.random() * 14
    const lane = this.lanes[0]!
    hive.tell('sweep', p.x - lane.dx * FAR, p.y - lane.dy * FAR, n, lane.dx, lane.dy)
  }

  private lay(x: number, y: number, bearing: number, width: number, late: number, places: number[], bearer: boolean) {
    const dx = Math.cos(bearing),
      dy = Math.sin(bearing)
    this.lanes.push({
      x: x - dx * FAR,
      y: y - dy * FAR,
      dx,
      dy,
      length: FAR * 2,
      width,
      left: WARNING + late,
      shown: WARNING + late,
      places,
      bearer,
    })
  }

  private release(lane: Lane, hive: Hive) {
    const course = Math.atan2(lane.dy, lane.dx)
    for (let i = 0; i < lane.places.length; i += 2) {
      const side = lane.places[i]!,
        back = lane.places[i + 1]!
      const foe = hive.hatch(
        'gorefly',
        lane.x - lane.dx * back - lane.dy * side,
        lane.y - lane.dy * back + lane.dx * side,
      )
      if (!foe) break
      this.enter(foe, FLIGHT.pass, course)
      this.flying++
      this.total++
    }
    if (!lane.bearer) return
    const foe = hive.hatch('spitter', lane.x + lane.dx * 3, lane.y + lane.dy * 3)
    if (!foe) return
    this.enter(foe, FLIGHT.hover, course)
    this.rest[foe.id] = 1.6
    this.spitters++
  }

  private enter(foe: Enemy, state: number, course: number) {
    const { id } = foe
    this.state[id] = state
    this.course[id] = course
    this.time[id] = this.upset[id] = this.rest[id] = this.age[id] = 0
    this.lostWing[id] = this.spiral[id] = 0
    this.passes[id] = 0
    foe.z = 1
    foe.telegraph = 0
    foe.grazed = false
  }

  /** One tick of one fly. */
  fly(foe: Enemy, hive: Hive) {
    this.age[foe.id] += STEP
    if (foe.bug === 'spitter' || !this.airborne(foe)) this.spitter(foe, hive)
    else this.gorefly(foe, hive)
  }

  /** Hold a height, and come back to it after a blow has thrown it up or down. */
  private hang(foe: Enemy, height: number) {
    foe.z = Math.max(0.25, foe.z + foe.liftSpeed * STEP + (height - foe.z) * Math.min(1, 5 * STEP))
    foe.liftSpeed *= 0.92
  }

  private gorefly(foe: Enemy, hive: Hive) {
    const { id } = foe
    const p = hive.player
    const dx = p.x - foe.x,
      dy = p.y - foe.y,
      distance = Math.hypot(dx, dy) || 0.001
    const time = this.age[id]!
    let speed = (7.4 + 0.35 * hive.stage) * hive.drag(foe)
    const c = Math.cos(this.course[id]!),
      s = Math.sin(this.course[id]!)
    switch (this.state[id]) {
      case FLIGHT.pass:
        // Past her, and far enough away to come round.
        if (dx * c + dy * s < -4.6) {
          this.passes[id]!++
          this.state[id] = this.passes[id]! > 1 || time > 8 ? FLIGHT.leave : FLIGHT.turn
          foe.grazed = false
        }
        break
      case FLIGHT.turn: {
        const off = angleTo(this.course[id]!, Math.atan2(dy, dx))
        const way = Math.abs(off) > 2.6 ? (id % 2 ? 1 : -1) : Math.sign(off)
        this.course[id]! += way * Math.min(Math.abs(off), 3.4 * STEP)
        speed *= 0.78
        if (Math.abs(off) < 0.12) this.state[id] = FLIGHT.pass
        break
      }
      default:
        speed *= 1.15
        if (distance > 15) {
          this.flying--
          hive.leave(foe)
          return
        }
    }
    const weave = Math.sin(time * 7 + id * 1.7) * 0.55
    foe.x += (c * speed - s * weave) * STEP
    foe.y += (s * speed + c * weave) * STEP
    this.hang(foe, (distance < 3 ? 0.8 : 1.05) + Math.sin(time * 9 + id) * 0.1)
    if (!foe.grazed && foe.z < 1.7 && distance < foe.radius + p.radius + 0.06) {
      foe.grazed = true
      hive.bite(foe, BUGS.gorefly.damage, c, s)
    }
  }

  private spitter(foe: Enemy, hive: Hive) {
    const { id } = foe
    const p = hive.player
    const dx = p.x - foe.x,
      dy = p.y - foe.y,
      distance = Math.hypot(dx, dy) || 0.001,
      ux = dx / distance,
      uy = dy / distance
    const pace = hive.drag(foe)
    const time = (this.time[id] = Math.max(0, this.time[id]! - STEP))
    this.rest[id] = Math.max(0, this.rest[id]! - STEP)
    const state = this.state[id]!
    const face = (rate: number) => {
      const off = angleTo(this.course[id]!, Math.atan2(dy, dx))
      this.course[id]! += Math.sign(off) * Math.min(Math.abs(off), rate * STEP)
    }
    if (state === FLIGHT.hover || state === FLIGHT.spit) {
      face(5)
      const side = id % 2 ? 1 : -1
      // It keeps its distance: back when she comes close, after her when she runs.
      const want = 5.9 + Math.sin(this.age[id]! * 0.7 + id) * 0.8
      const push = Math.max(-1, Math.min(1, (distance - want) * 0.8))
      const speed = 3.3 * pace * (state === FLIGHT.spit ? 0.25 : 1)
      const around = side * 0.55 * Math.sin(this.age[id]! * 0.9 + id)
      foe.x += (ux * push - uy * around) * speed * STEP
      foe.y += (uy * push + ux * around) * speed * STEP
      this.hang(foe, 1.2 + Math.sin(this.age[id]! * 3.1) * 0.14)
      if (state === FLIGHT.hover) {
        if (!this.rest[id] && distance > 2.6 && distance < 9.5) {
          this.state[id] = FLIGHT.spit
          this.time[id] = foe.telegraph = 0.75
        }
        return
      }
      foe.telegraph = time
      if (time) return
      this.state[id] = FLIGHT.hover
      this.rest[id] = 2.6 + this.random() * 1.2
      for (let i = 0; i < Math.min(3, hive.stage); i++) this.spit(foe, hive, i)
      return
    }
    foe.telegraph = 0
    if (state === FLIGHT.fall) {
      this.course[id]! += this.spiral[id]! * STEP
      this.upset[id] = Math.min(1, this.upset[id]! + 3 * STEP)
      foe.z = Math.max(0, foe.z + foe.liftSpeed * STEP)
      foe.liftSpeed -= 15 * STEP
      if (foe.z) return
      foe.liftSpeed = 0
      this.state[id] = FLIGHT.flail
      this.time[id] = foe.bug === 'gorefly' ? (Math.abs(this.spiral[id]!) > 6 ? 1.21 : 0.83) : 1.3
      return
    }
    foe.z = Math.max(0, foe.z + foe.liftSpeed * STEP)
    foe.liftSpeed = foe.z ? foe.liftSpeed - 17 * STEP : 0
    if (foe.z > 0.1) return
    if (state === FLIGHT.flail) {
      if (time < 0.35) this.upset[id] = Math.max(0, time / 0.35)
      if (!time) {
        this.state[id] = FLIGHT.walk
        this.rest[id] = 0.3
      }
      return
    }
    const c = Math.cos(this.course[id]!),
      s = Math.sin(this.course[id]!)
    if (state === FLIGHT.walk) {
      face(6)
      if (distance > 1.05) {
        foe.x += ux * 2.9 * pace * STEP
        foe.y += uy * 2.9 * pace * STEP
      }
      if (!this.rest[id] && distance < 1.7) {
        this.state[id] = FLIGHT.bite
        this.time[id] = foe.telegraph = 0.5
        foe.grazed = false
      }
    } else if (state === FLIGHT.bite) {
      if (time > 0.16) face(4)
      foe.telegraph = time
      if (!time) {
        this.state[id] = FLIGHT.lunge
        this.time[id] = 0.2
        hive.tell('snap', foe.x, foe.y, 1, c, s)
      }
    } else if (state === FLIGHT.lunge) {
      foe.x += c * 5.2 * STEP
      foe.y += s * 5.2 * STEP
      if (!foe.grazed && distance < foe.radius + p.radius + 0.22 && ux * c + uy * s > 0.2) {
        foe.grazed = true
        hive.bite(foe, BUGS[foe.bug!].damage * 1.2, c, s)
      }
      if (!time) {
        this.state[id] = FLIGHT.recover
        this.time[id] = 0.75
      }
    } else if (!time) {
      this.state[id] = FLIGHT.walk
      this.rest[id] = 0.6 + this.random() * 0.7
    }
  }

  private spit(foe: Enemy, hive: Hive, turn: number) {
    const glob = this.globs.find((g) => !g.active)
    if (!glob) return
    const p = hive.player
    const lead = turn ? 0.35 + 0.5 * turn : 0.5
    let x = p.x + hive.paceX * SLIME.flight * lead,
      y = p.y + hive.paceY * SLIME.flight * lead
    if (turn) {
      const a = this.random() * Math.PI * 2
      x += Math.cos(a) * 1.7
      y += Math.sin(a) * 1.7
    }
    const reach = Math.hypot(x - foe.x, y - foe.y) || 1
    const far = Math.min(1, 9.8 / reach)
    glob.active = true
    glob.age = 0
    glob.x = foe.x + Math.cos(this.course[foe.id]!) * 0.45
    glob.y = foe.y + Math.sin(this.course[foe.id]!) * 0.45
    glob.from = foe.z + 0.2
    glob.toX = foe.x + (x - foe.x) * far
    glob.toY = foe.y + (y - foe.y) * far
    if (!turn) hive.tell('spit', glob.x, glob.y, 1, (x - foe.x) / reach, (y - foe.y) / reach)
  }

  private spill(glob: Glob, hive: Hive) {
    const { toX: x, toY: y } = glob
    // The oldest pool gives way to the new one.
    let pool = this.puddles[0]!
    for (const q of this.puddles) {
      if (!q.active) {
        pool = q
        break
      }
      if (q.age > pool.age) pool = q
    }
    pool.active = true
    pool.x = x
    pool.y = y
    pool.age = 0
    pool.seed = this.random() * 100
    const p = hive.player
    const d = Math.hypot(p.x - x, p.y - y)
    hive.tell('splat', x, y, SLIME.radius, 0, 0)
    if (d < SLIME.splash + p.radius * 0.5) hive.splash(x, y, p.x - x, p.y - y)
  }

  /** A blow it lived through. A spitter that has lost half of itself drops out of the air. */
  airborne(foe: Enemy) { return this.state[foe.id]! < FLIGHT.fall }

  struck(foe: Enemy, wing = false, dx = 0, dy = 0, offset = 0) {
    const { id } = foe
    if (!this.airborne(foe)) return
    if (foe.bug === 'gorefly' ? !wing : foe.health > foe.maxHealth * 0.55) return
    this.state[id] = FLIGHT.fall
    if (foe.bug === 'gorefly') {
      // Resolve the impact in body space. Only a centred, head-on hit needs a tie-break.
      const course = this.course[id]!
      const side = Math.cos(course) * dy - Math.sin(course) * dx
      const variant = id + foe.generation
      const hand = Math.abs(offset) > 0.08 ? Math.sign(offset) : Math.abs(side) > 0.03 ? Math.sign(side) : variant % 2 ? -1 : 1
      const spiral = Math.abs(side) > 0.58 || (variant & 2) !== 0
      this.lostWing[id] = hand
      this.spiral[id] = hand * (spiral ? 12 : 2.4)
      foe.liftSpeed = spiral ? 2 : -0.65
    } else foe.liftSpeed = 1.8
    foe.telegraph = 0
  }

  /** One is dead. True when it was the last of a sweep of which none got away. */
  fallen(foe: Enemy) {
    if (foe.bug === 'spitter') {
      this.spitters--
      return false
    }
    this.flying--
    this.slain++
    return this.flying === 0 && !this.lanes.length && this.slain === this.total && this.total > 4
  }
}
