/**
 * Bockfot, the host of Blåkulla: he who knocks four times.
 *
 * Every attack of his is a hazard with an exact shape in space and time. The fight, the marks on the ground, the
 * fire, the scripted players and the tests all ask the same function what burns where and when, so what is
 * drawn is what hurts. His fire is blue, as the hill is. Gold means a door that is open.
 */

import { Footwork } from './bossFootwork.ts'

const TAU = Math.PI * 2
const STEP = 1 / 60
const wrap = (a: number) => a - TAU * Math.round(a / TAU)
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))

export type HazardKind =
  /** A ring of fire that runs outward and has openings in it. */
  | 'wave'
  /** A straight band that erupts and burns for a while. */
  | 'row'
  /** Something heavy that lands on a spot. */
  | 'bell'
  /** What the bell leaves behind. */
  | 'pool'
  /** A spoke of fire that turns round its own foot. */
  | 'beam'
  /** The road of a charge: only the place where he is right now hurts. */
  | 'lane'
  /** The fourth knock: the whole hall, all but the open doors. */
  | 'doom'

export interface Hazard {
  active: boolean
  id: number
  kind: HazardKind
  x: number
  y: number
  /** Where it points. */
  dx: number
  dy: number
  /** Seconds since it was announced, how long the warning lasts, and how long it burns after that. */
  age: number
  warn: number
  life: number
  /** Where it starts from its own centre, where it ends, and half of how wide it is. */
  from: number
  reach: number
  width: number
  /** Metres a second for what runs, radians a second at most for what turns. */
  speed: number
  /** Openings of a wave: the bearing of the first, how many, and half the angle of each. */
  gap: number
  gaps: number
  open: number
  damage: number
  /** It has taken its one bite. */
  spent: boolean
}
export type Door = { x: number; y: number; r: number; shut: boolean; shutAt: number }

/** Waves, charges and falling iron bite once. Fire that stays bites for as long as Liv stands in it. */
const ONCE: Record<HazardKind, boolean> = {
  wave: true,
  bell: true,
  lane: true,
  doom: true,
  row: false,
  pool: false,
  beam: false,
}
/** Half of what Liv takes up on the ground when fire asks. A little less than she looks: a near miss is a miss. */
const BODY = 0.24

/** How far a wheel has turned after `t` of `life` seconds: it starts slowly, stops half way and goes back. */
export const turned = (speed: number, life: number, t: number) =>
  ((speed * life) / TAU) * (1 - Math.cos((TAU * clamp(t, 0, life)) / life))

/** Whether a spot is inside the fire of a hazard when that hazard is `age` seconds old. */
export function harms(h: Hazard, doors: readonly Door[], x: number, y: number, age = h.age, body = BODY) {
  const t = age - h.warn
  if (t < 0 || t > h.life) return false
  const dx = x - h.x,
    dy = y - h.y
  switch (h.kind) {
    case 'wave': {
      const far = Math.hypot(dx, dy)
      if (Math.abs(far - h.from - h.speed * t) > h.width + body || h.from + h.speed * t > h.reach) return false
      const off = Math.abs(wrap((Math.atan2(dy, dx) - h.gap) * h.gaps)) / h.gaps
      return off > h.open - (body * 0.5) / Math.max(1, far)
    }
    case 'row':
      return Math.abs(dx * h.dx + dy * h.dy) < h.reach && Math.abs(dx * h.dy - dy * h.dx) < h.width + body
    case 'lane': {
      const along = dx * h.dx + dy * h.dy
      return Math.abs(along - h.speed * t) < h.width + body && Math.abs(dx * h.dy - dy * h.dx) < h.width + body
    }
    case 'beam': {
      const a = turned(h.speed, h.life, t),
        c = Math.cos(a),
        s = Math.sin(a),
        ux = h.dx * c - h.dy * s,
        uy = h.dx * s + h.dy * c,
        along = dx * ux + dy * uy
      return along > h.from && along < h.reach && Math.abs(dx * uy - dy * ux) < h.width + body
    }
    case 'doom':
      for (const d of doors) if (!d.shut && Math.hypot(x - d.x, y - d.y) < d.r) return false
      return true
    default:
      return Math.hypot(dx, dy) < h.width + body
  }
}

export type Act = 'arrive' | 'walk' | 'leap' | 'knock' | 'table' | 'bells' | 'charge' | 'gate' | 'wheel' | 'fourth' | 'kneel'
/** What the world hears and sees at the moment it happens. */
export type Cue =
  | 'part'
  | 'rise'
  | 'tap'
  | 'knock'
  | 'erupt'
  | 'land'
  | 'leap'
  | 'charge'
  | 'stuck'
  | 'wheel'
  | 'shut'
  | 'doom'

/** What the host may see and do in the fight. */
export interface Hall {
  readonly player: { x: number; y: number; invulnerable: number }
  /** How far from the centre of the hall he may stand. */
  readonly radius: number
  strike(damage: number, dx: number, dy: number, what: HazardKind): void
  cue(what: Cue, x: number, y: number, power: number): void
}
export interface Goat {
  /** What his body does, and how far it has come: 1 is the moment of the blow, and above 1 are seconds after it. */
  gesture?: Gesture
  beat?: number
  x: number
  y: number
  z: number
  health: number
  maxHealth: number
}

export type Gesture = 'howl' | 'pounce' | 'chop' | 'cast' | 'dieKnees'
const ease = (u: number) => {
  const t = clamp(u, 0, 1)
  return t * t * (3 - 2 * t)
}
/** Lift, hold where it can be read, and strike, `count` times with `apart` seconds between. */
export function swingBeat(t: number, first: number, apart: number, count: number) {
  const last = first + apart * (count - 1)
  if (t >= last) return 1 + Math.min(0.7, t - last)
  const i = Math.max(0, Math.ceil((t - first) / apart))
  const span = i ? apart : first,
    u = clamp((t - (first + i * apart - span)) / span, 0, 1)
  if (u > 0.82) return 0.68 + 0.32 * ((u - 0.82) / 0.18) ** 1.6
  if (u > 0.55) return 0.62 + (0.06 * (u - 0.55)) / 0.27
  if (!i) return 0.62 * ease(u / 0.55)
  // The blow swings on for a moment before it is lifted again.
  const after = 1 + 0.14 * apart
  return u < 0.14 ? 1 + u * apart : after + (0.62 - after) * ease((u - 0.14) / 0.41)
}

/** The first `free` of a blow counts in full and the rest for `rest` of it, so one blow does as much as ten small ones. */
export function ahead(blow: number, free: number, rest: number) {
  const full = Math.min(blow, Math.max(0, free))
  return full + (blow - full) * rest
}

const CAPACITY = 72
const blank = (): Hazard => ({
  active: false,
  id: 0,
  kind: 'row',
  x: 0,
  y: 0,
  dx: 1,
  dy: 0,
  age: 0,
  warn: 1,
  life: 1,
  from: 0,
  reach: 1,
  width: 1,
  speed: 0,
  gap: 0,
  gaps: 1,
  open: 0,
  damage: 0,
  spent: false,
})

/** The order of his evening. Every act is one readable thing, and the last third starts to lay them on each other. */
const PROGRAMME: readonly (readonly Act[])[] = [
  ['knock', 'table', 'charge', 'bells'],
  ['wheel', 'charge', 'table', 'knock', 'bells'],
  ['charge', 'wheel', 'knock', 'table', 'bells', 'fourth'],
]
/** Seconds of breath between two acts. */
const BREATH = [1.15, 0.9, 0.65] as const
/** Seconds he is down on his knees after an act, and open to everything. */
const KNEEL: Partial<Record<Act, number>> = { charge: 2.3, fourth: 2.4, wheel: 1.5 }
/** How much harder he is hit while he kneels, and how little gets through while he counts his way into the next part. */
export const EXPOSED = 1.3,
  WARDED = 0.12
/** Each of the three parts is paced for at least this many seconds; beyond that pace, blows count for less. */
const EVENING = 28
const RESERVE = 0.28
export const THRESHOLDS = [2 / 3, 1 / 3] as const

const LEAP = { crouch: 0.62, air: 0.72, height: 5.2 }
const CHARGE = { windup: 0.78, again: 0.56, speed: 25, length: 15 }
const SILL = { windup: 0.96, turn: 0.45, burn: 0.47, offset: 3.25, room: 1.23 }
const KNOCKS = { first: 0.95, apart: [1.2, 1.05, 0.92], count: [3, 4, 4] } as const
/** The four knocks, and the doors that close on the way. */
export const FOURTH = { apart: 1.02, first: 1.0, doors: 3, ring: 6.6, room: [2.35, 2.1] } as const
/** Seconds the hall burns. Whoever steps out of the door at once is not punished for being quick. */
const DOOM_BURNS = 0.24
export const FOURTH_AT = FOURTH.first + 3 * FOURTH.apart

export class Host {
  readonly hazards: Hazard[] = Array.from({ length: CAPACITY }, blank)
  readonly doors: Door[] = Array.from({ length: FOURTH.doors }, () => ({ x: 0, y: 0, r: 0, shut: true, shutAt: 0 }))
  /** He is in the hall. */
  here = false
  /** First, second or last third of his health. */
  part = 0
  act: Act = 'arrive'
  /** Seconds into the act, and how long it lasts. */
  time = 0
  length = 1
  /** Knocks or dashes made in this act. */
  count = 0
  /** Where he looks. */
  dx = 0
  dy = 1
  private next = 0
  private then: Act = 'walk'
  private before = 0
  private serial = 0
  /** He owes the fight a new part: he has lost a third and has not yet knocked for it. */
  private owed = false
  private fromX = 0
  private fromY = 0
  private toX = 0
  private toY = 0
  /** Seconds since this part began. */
  private evening = 0
  private angle = 0
  private spin = 0
  private state: number
  private trail = new Footwork()
  private tick = 0
  private chargeSets = 0
  private pinned = false
  private slam = 0

  private get returnGate() {
    return this.chargeSets > 1 && (this.part === 2 || this.chargeSets % 2 === 0)
  }

  constructor(seed: number) {
    this.state = (seed ^ 0x5bd1e995) >>> 0
  }

  /** His own dice: he never disturbs the rest of a run. */
  private roll() {
    this.state = (this.state + 0x6d2b79f5) >>> 0
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  private answered = false
  get opportunity() {
    return this.exposed && !this.warded && !this.answered
  }
  answer() {
    if (!this.opportunity) return false
    this.answered = true
    return true
  }
  get exposed() {
    return this.here && this.act === 'kneel'
  }
  /** While he changes part, almost nothing gets through. */
  get warded() {
    return this.here && (this.owed || this.act === 'arrive' || (this.act === 'fourth' && this.opening))
  }
  private opening = false
  /** The fourth knock is on its way, and how far it has come, from 0 to 1. */
  get counting() {
    return this.here && this.act === 'fourth' && this.time < FOURTH_AT ? this.time / FOURTH_AT : 0
  }

  arrive(goat: Goat, hall: Hall) {
    this.tick = this.chargeSets = 0
    this.evening = 0
    this.clear()
    this.here = true
    this.part = this.next = 0
    this.owed = this.opening = false
    this.begin('arrive', 1.7)
    hall.cue('rise', goat.x, goat.y, 1)
  }

  /** He is gone, and so is everything he lit. */
  leave(goat?: Goat) {
    this.here = false
    if (goat) goat.gesture = undefined
    this.clear()
  }

  clear() {
    for (const h of this.hazards) h.active = false
    for (const d of this.doors) d.shut = true
  }

  /**
   * How much of a blow reaches him. A blow can never carry him past the start of the next part: each part of the
   * fight is seen.
   */
  brace(goat: Goat, blow: number) {
    if (!this.here) return blow
    if (this.warded) blow *= WARDED
    else if (this.exposed) blow *= EXPOSED
    else {
      // Whoever is far ahead of the evening meets a host who gives way more slowly.
      const top = this.part ? THRESHOLDS[this.part - 1]! : 1
      blow = ahead(blow, goat.health - goat.maxHealth * (top - this.evening / EVENING / 3), RESERVE)
    }
    const line = THRESHOLDS[this.part]
    if (line === undefined || goat.health - blow > goat.maxHealth * line) return blow
    this.owed = true
    return Math.max(0, goat.health - goat.maxHealth * line)
  }

  private begin(act: Act, length: number) {
    this.act = act
    this.answered = false
    this.time = this.before = 0
    this.length = length
    this.count = 0
  }
  /** True on the one tick that passes this second of the act. */
  private at(second: number) {
    return this.before < second && this.time >= second
  }

  private place(kind: HazardKind, x: number, y: number, warn: number, life: number, damage: number) {
    let h = this.hazards.find((one) => !one.active)
    // With the hall already full, the oldest fire makes room.
    h ??= this.hazards.reduce((a, b) => (b.age - b.warn > a.age - a.warn ? b : a))
    h.active = true
    h.id = ++this.serial
    h.kind = kind
    h.x = x
    h.y = y
    h.dx = 1
    h.dy = 0
    h.age = 0
    h.warn = warn
    h.life = life
    h.from = h.speed = h.gap = h.open = 0
    h.gaps = 1
    h.reach = h.width = 1
    h.damage = damage
    h.spent = false
    return h
  }

  private wave(x: number, y: number, warn: number, gaps: number, open: number, speed: number) {
    const h = this.place('wave', x, y, warn, 21 / speed, 17)
    h.from = 0.9
    h.reach = 21
    h.width = 0.42
    h.speed = speed
    h.gap = this.angle
    h.gaps = gaps
    h.open = open
    return h
  }
  private band(x: number, y: number, a: number, half: number, warn: number, life: number) {
    const h = this.place('row', x, y, warn, life, 18)
    h.dx = Math.cos(a)
    h.dy = Math.sin(a)
    h.reach = half
    h.width = 1.1
    return h
  }
  private drop(x: number, y: number, radius: number, warn: number, damage = 19) {
    const h = this.place('bell', x, y, warn, 0.14, damage)
    h.width = radius
    return h
  }

  private face(x: number, y: number) {
    const d = Math.hypot(x, y)
    if (d > 0.01) {
      this.dx = x / d
      this.dy = y / d
    }
  }

  /** One tick of the evening. */
  step(goat: Goat, hall: Hall) {
    if (!this.here) return
    const p = hall.player
    this.trail.watch(p, ++this.tick)
    this.before = this.time
    if (this.act !== 'fourth' && this.act !== 'arrive') this.evening += STEP
    this.time += STEP
    const dx = p.x - goat.x,
      dy = p.y - goat.y,
      far = Math.hypot(dx, dy)
    switch (this.act) {
      case 'arrive':
        this.face(dx, dy)
        if (this.time >= this.length) this.begin('walk', 0.5)
        break
      case 'walk':
        this.face(dx, dy)
        if (far > 3.6) {
          const speed = 2.5 + 0.45 * this.part
          goat.x += this.dx * speed * STEP
          goat.y += this.dy * speed * STEP
        }
        if (this.time >= this.length) this.choose(goat, hall, far)
        break
      case 'leap':
        this.leaping(goat, hall)
        break
      case 'knock':
        this.knocking(goat, hall, dx, dy)
        break
      case 'table':
        this.laying(hall, dx, dy)
        break
      case 'bells':
        this.ringing(hall, dx, dy)
        break
      case 'charge':
        this.charging(goat, hall, dx, dy)
        break
      case 'gate':
        this.barring(goat, hall)
        break
      case 'wheel':
        this.turning(goat, hall)
        break
      case 'fourth':
        this.counted(goat, hall, dx, dy)
        break
      case 'kneel':
        if (this.time >= this.length) this.begin('walk', this.owed ? 0.1 : BREATH[this.part]!)
        break
    }
    this.pose(goat)
    this.burn(hall)
  }

  /** The body follows the clock of the act, so that the staff is down on the very tick the floor answers. */
  private pose(goat: Goat) {
    const t = this.time
    goat.gesture = undefined
    goat.beat = 0
    switch (this.act) {
      case 'arrive':
        goat.gesture = 'howl'
        goat.beat = t < 0.8 ? t / 0.8 : 1 + Math.min(0.5, (t - 0.8) * 0.7)
        break
      case 'leap':
        goat.gesture = 'pounce'
        goat.beat =
          t < LEAP.crouch ? 0.56 * ease(t / LEAP.crouch) : 0.56 + 0.44 * Math.min(1, (t - LEAP.crouch) / LEAP.air)
        if (t > LEAP.crouch + LEAP.air) goat.beat = 1 + (t - LEAP.crouch - LEAP.air)
        break
      case 'knock':
        goat.gesture = 'chop'
        goat.beat = swingBeat(t, KNOCKS.first, KNOCKS.apart[this.part]!, KNOCKS.count[this.part]!)
        break
      case 'fourth':
        goat.gesture = 'chop'
        goat.beat = swingBeat(t, FOURTH.first, FOURTH.apart, 4)
        break
      case 'table':
        goat.gesture = 'cast'
        goat.beat = swingBeat(t, 1.35, this.part ? 1.025 : 0.85, this.part ? 3 : 2)
        break
      case 'bells':
        goat.gesture = 'howl'
        goat.beat = Math.min(1, t / 0.45) * (0.96 + 0.05 * Math.sin(t * 6))
        break
      case 'charge': {
        const windup = this.count ? CHARGE.again : CHARGE.windup
        if (t >= windup) break
        goat.gesture = 'pounce'
        goat.beat = 0.5 * ease(t / (windup * 0.6))
        break
      }
      case 'gate': {
        const stop = this.slam - SILL.turn
        if (t < stop) {
          goat.gesture = 'pounce'
          goat.beat = 0.56 * ease(t / (SILL.windup * 0.7)) + 0.44 * ease((t - SILL.windup) / (stop - SILL.windup))
        } else {
          goat.gesture = 'chop'
          goat.beat = swingBeat(t - stop, SILL.turn, 1, 1)
        }
        break
      }
      case 'wheel':
        goat.gesture = 'cast'
        goat.beat = Math.min(1, t / 1.25) * (0.94 + 0.06 * Math.sin(t * 2.4))
        break
      case 'kneel':
        goat.gesture = 'dieKnees'
        goat.beat = 1 + 0.42 * ease(t * 2.2) * ease((this.length - t) * 1.8)
        break
    }
  }

  private rest(after: Act) {
    const down = this.owed ? 0 : (KNEEL[after] ?? 0)
    if (down) this.begin('kneel', down * (1 - 0.1 * this.part))
    else this.begin('walk', this.owed ? 0.1 : BREATH[this.part]!)
  }

  private choose(goat: Goat, hall: Hall, far: number) {
    let act: Act
    if (this.owed) {
      // A third of him is gone. He stops the evening and counts.
      this.owed = false
      this.part++
      this.evening = 0
      this.next = 0
      this.opening = true
      act = 'fourth'
      hall.cue('part', goat.x, goat.y, this.part + 1)
    } else {
      const evening = PROGRAMME[this.part]!
      act = evening[this.next++ % evening.length]!
      this.opening = false
    }
    // The wheel and the count want him close, and he never knocks for someone who is not in the room.
    if (act === 'wheel' || act === 'fourth' || far > 11) {
      const p = hall.player
      this.then = act
      let a = Math.atan2(goat.y - p.y, goat.x - p.x)
      if (Math.hypot(p.x, p.y) > hall.radius * 0.6) a = Math.atan2(-p.y, -p.x)
      const stand = act === 'wheel' ? 4.6 : 5.4
      this.toX = p.x + Math.cos(a) * stand
      this.toY = p.y + Math.sin(a) * stand
      const out = Math.hypot(this.toX, this.toY) / (hall.radius - 7)
      if (out > 1) {
        this.toX /= out
        this.toY /= out
      }
      this.fromX = goat.x
      this.fromY = goat.y
      this.face(this.toX - goat.x, this.toY - goat.y)
      this.begin('leap', LEAP.crouch + LEAP.air + 0.42)
      this.drop(this.toX, this.toY, 2.5, LEAP.crouch + LEAP.air, 20)
    } else this.start(act, hall)
  }

  private start(act: Act, hall: Hall) {
    if (act === 'knock') {
      const n = KNOCKS.count[this.part]!
      this.begin('knock', KNOCKS.first + (n - 1) * KNOCKS.apart[this.part]! + 1.05)
      this.angle = this.roll() * TAU
    } else if (act === 'table') this.begin('table', this.part ? 4 : 2.9)
    else if (act === 'bells') this.begin('bells', 3.3)
    else if (act === 'charge') {
      this.chargeSets++
      this.begin('charge', 30)
    } else if (act === 'wheel') this.begin('wheel', 1.25 + 7.2)
    else {
      this.begin('fourth', FOURTH_AT + 0.75)
      this.openDoors(hall)
    }
  }

  // ---------------------------------------------------------------- the acts
  private leaping(goat: Goat, hall: Hall) {
    const t = clamp((this.time - LEAP.crouch) / LEAP.air, 0, 1)
    if (this.at(LEAP.crouch)) hall.cue('leap', goat.x, goat.y, 1)
    goat.x = this.fromX + (this.toX - this.fromX) * t
    goat.y = this.fromY + (this.toY - this.fromY) * t
    goat.z = 4 * LEAP.height * t * (1 - t)
    if (this.at(LEAP.crouch + LEAP.air)) hall.cue('land', goat.x, goat.y, 2.5)
    if (this.time >= this.length) {
      goat.z = 0
      this.start(this.then, hall)
    }
  }

  /** Ring after ring from his staff. The openings walk round from one to the next. */
  private knocking(goat: Goat, hall: Hall, dx: number, dy: number) {
    const part = this.part,
      apart = KNOCKS.apart[part]!
    if (this.time < KNOCKS.first * 0.6) this.face(dx, dy)
    for (let i = 0; i < KNOCKS.count[part]!; i++) {
      const lands = KNOCKS.first + i * apart
      if (this.at(Math.max(STEP, lands - 0.92))) {
        const gaps = part === 2 && i % 2 ? 2 : 3
        // The nearest opening is always a short run to one side of Liv, never where she stands and never out of reach.
        const run = (2.5 + 1.1 * this.roll()) / Math.max(2.6, Math.hypot(dx, dy))
        this.angle = Math.atan2(dy, dx) + (this.roll() < 0.5 ? -1 : 1) * run
        this.wave(goat.x, goat.y, lands - this.time, gaps, gaps === 2 ? 0.46 : 0.36, 8.2 + 0.7 * part)
      }
      if (this.at(lands)) {
        this.count++
        hall.cue('knock', goat.x, goat.y, 1 + 0.25 * i)
      }
    }
    if (this.time >= this.length) this.rest('knock')
  }

  /** He lays the long table: every other place burns, and then the places between. */
  private laying(hall: Hall, dx: number, dy: number) {
    this.face(dx, dy)
    const p = hall.player
    if (this.at(STEP)) {
      this.fromX = p.x
      this.fromY = p.y
      this.angle = this.roll() * Math.PI
    }
    const lay = (turn: number, odd: boolean, warn: number) => {
      const a = this.angle + turn,
        nx = -Math.sin(a),
        ny = Math.cos(a)
      for (let k = -4; k <= 4; k++) {
        if ((k & 1) === 0 ? odd : !odd) continue
        this.band(this.fromX + nx * k * 2.7, this.fromY + ny * k * 2.7, a, 13, warn, 0.62)
      }
    }
    if (this.at(0.3)) lay(0, false, 1.05)
    if (this.at(1.2)) lay(0, true, 1.0)
    if (this.part && this.at(2.35)) {
      this.fromX = p.x
      this.fromY = p.y
      lay(Math.PI / 2, false, 1.05)
    }
    if (this.at(1.35) || this.at(2.2) || (this.part && this.at(3.4))) hall.cue('erupt', this.fromX, this.fromY, 1)
    if (this.time >= this.length) this.rest('table')
  }

  /** The bells of drowned churches. One is always meant for where Liv is going. */
  private ringing(hall: Hall, dx: number, dy: number) {
    this.face(dx, dy)
    const p = hall.player
    const beats = 6 + this.part * 2
    for (let i = 0; i < beats; i++) {
      if (!this.at(0.25 + (i * 2.5) / beats)) continue
      const last = i === beats - 1
      const a = this.roll() * TAU,
        r = i % 2 ? 0.4 : 2.6 + this.roll() * 3.4
      // Only the final bell cuts across a sustained retreat. Its longer
      // warning gives Liv time to turn back as soon as the mark appears.
      const lead = last ? 0.6 : 0
      const tx = p.x + Math.cos(a) * r + this.trail.vx * lead
      const ty = p.y + Math.sin(a) * r + this.trail.vy * lead
      const edge = Math.max(1, Math.hypot(tx, ty) / (hall.radius - 0.5))
      const x = tx / edge, y = ty / edge
      this.drop(x, y, last ? 3.3 : 2, last ? 1.45 : 1.15)
      if (i % 2 === 0) this.place('pool', x, y, 1.15, 2.6, 9).width = 1.5
      this.count++
    }
    if (this.time >= this.length) this.rest('bells')
  }

  /** Horns first, again and again, until they are stuck in the floor. */
  private charging(goat: Goat, hall: Hall, dx: number, dy: number) {
    const windup = this.count ? CHARGE.again : CHARGE.windup
    if (this.at(STEP)) {
      if (this.count === 1 && this.returnGate && !this.owed && this.barDoor(goat, hall, dx, dy)) return
      // The first pass is straight. He leads a sidestep on the return,
      // then the lane and his shoulders stay locked through the dash.
      const lead = this.count > 1 ? Math.min(0.27, Math.hypot(dx, dy) * 0.045) : 0
      this.face(dx + this.trail.vx * lead, dy + this.trail.vy * lead)
      this.fromX = goat.x
      this.fromY = goat.y
      // He never runs out of the hall.
      let length = clamp(Math.hypot(dx, dy) + 5, 9, CHARGE.length)
      while (length > 4 && Math.hypot(goat.x + this.dx * length, goat.y + this.dy * length) > hall.radius - 2)
        length -= 0.5
      this.toX = goat.x + this.dx * length
      this.toY = goat.y + this.dy * length
      const lane = this.place('lane', goat.x, goat.y, windup, length / CHARGE.speed, 21)
      lane.dx = this.dx
      lane.dy = this.dy
      lane.reach = length
      lane.width = 1.15
      lane.speed = CHARGE.speed
      this.angle = length / CHARGE.speed
      if (this.part === 2 && !(this.count === 0 && this.returnGate)) {
        // Keep the first track clear when a door is due on the return.
        const track = this.band(
          (goat.x + this.toX) / 2,
          (goat.y + this.toY) / 2,
          Math.atan2(this.dy, this.dx),
          length / 2,
          windup + this.angle + 0.12,
          1.1,
        )
        track.width = 0.8
        track.damage = 10
      }
    }
    if (this.at(windup)) hall.cue('charge', goat.x, goat.y, 1)
    const t = clamp((this.time - windup) / this.angle, 0, 1)
    goat.x = this.fromX + (this.toX - this.fromX) * t
    goat.y = this.fromY + (this.toY - this.fromY) * t
    if (this.time < windup + this.angle + 0.16) return
    const dashes = 3 + Number(this.part === 2)
    if (this.count + 1 < dashes && !this.owed) {
      const count = this.count + 1
      this.begin('charge', 30)
      this.count = count
      return
    }
    hall.cue('stuck', goat.x, goat.y, 1)
    this.rest('charge')
  }

  /** The returning run can drive his horns into the sill. The transverse
   * fire has a real opening, cut into its two rows, so the gold mark is
   * safe without ignoring damage or teleporting Liv through a hazard. */
  private barDoor(goat: Goat, hall: Hall, dx: number, dy: number) {
    const distance = Math.hypot(dx, dy)
    const p = hall.player
    if (distance < 2.5 || distance > CHARGE.length || Math.hypot(p.x, p.y) > hall.radius - 1) return false
    const ux = dx / distance, uy = dy / distance
    // He bars the side she has been circling towards. Prefer the other
    // jamb at the wall; if neither fits, take the ordinary pass instead.
    const drift = this.trail.vy * ux - this.trail.vx * uy
    let side = Math.abs(drift) > 0.8 ? -Math.sign(drift) : (this.chargeSets & 2 ? 1 : -1)
    const fits = () => Math.hypot(p.x - uy * side * SILL.offset, p.y + ux * side * SILL.offset) <= hall.radius - SILL.room
    if (!fits()) {
      side = -side
      if (!fits()) return false
    }
    const nx = -uy * side, ny = ux * side
    const door = this.doors[0]!
    door.x = p.x + nx * SILL.offset
    door.y = p.y + ny * SILL.offset
    door.r = SILL.room
    door.shut = false
    this.pinned = false
    this.act = 'gate'
    this.dx = ux
    this.dy = uy
    this.fromX = goat.x
    this.fromY = goat.y
    this.toX = p.x
    this.toY = p.y
    this.angle = Math.atan2(ny, nx)
    this.slam = SILL.windup + distance / CHARGE.speed + SILL.turn
    this.length = door.shutAt = this.slam + SILL.burn + STEP
    const lane = this.place('lane', goat.x, goat.y, SILL.windup, distance / CHARGE.speed, 21)
    lane.dx = ux
    lane.dy = uy
    lane.reach = distance
    lane.width = 1.15
    lane.speed = CHARGE.speed
    const jamb = (left: number, right: number) => {
      const centre = (left + right) / 2
      this.band(p.x + nx * centre, p.y + ny * centre, this.angle,
        (right - left) / 2, this.slam, SILL.burn).width = 2.2
    }
    jamb(-10, SILL.offset - SILL.room - BODY)
    jamb(SILL.offset + SILL.room + BODY, 10)
    return true
  }

  private barring(goat: Goat, hall: Hall) {
    const stop = this.slam - SILL.turn
    const drive = clamp((this.time - SILL.windup) / (stop - SILL.windup), 0, 1)
    goat.x = this.fromX + (this.toX - this.fromX) * drive
    goat.y = this.fromY + (this.toY - this.fromY) * drive
    if (this.at(SILL.windup)) hall.cue('charge', goat.x, goat.y, 1)
    if (this.time < stop) return
    // Plant the forefeet and turn the staff across the shut side.
    const bearing = Math.atan2(this.toY - this.fromY, this.toX - this.fromX)
    const aim = bearing + wrap(this.angle + Math.PI - bearing) * ease((this.time - stop) / SILL.turn)
    this.dx = Math.cos(aim)
    this.dy = Math.sin(aim)
    const door = this.doors[0]!
    if (this.at(this.slam)) {
      this.count++
      this.pinned = Math.hypot(hall.player.x - door.x, hall.player.y - door.y) < door.r
      hall.cue('knock', goat.x, goat.y, 1.5)
      if (!this.pinned) {
        door.shut = true
        hall.cue('shut', door.x, door.y, door.r)
      }
    }
    if (this.time < this.length) return
    door.shut = true
    if (!this.pinned && !this.owed) {
      this.begin('charge', 30)
      this.count = 2
      return
    }
    if (this.pinned) hall.cue('stuck', goat.x, goat.y, 1)
    this.rest('charge')
  }

  /** The wheel of the year, with fire for spokes. Close to the hub there is time to walk with it. */
  private turning(goat: Goat, hall: Hall) {
    if (this.at(STEP)) {
      this.angle = this.roll() * TAU
      const spokes = 4,
        way = this.roll() < 0.5 ? -1 : 1
      for (let i = 0; i < spokes; i++) {
        const a = this.angle + (i * TAU) / spokes,
          h = this.place('beam', goat.x, goat.y, 1.25, 7.2, 13)
        h.dx = Math.cos(a)
        h.dy = Math.sin(a)
        h.from = 0.8
        h.reach = 14.5
        h.width = 0.46
        h.speed = way * (0.6 + 0.09 * this.part)
        this.spin = h.speed
      }
    }
    if (this.at(1.25)) hall.cue('wheel', goat.x, goat.y, 1)
    const turn = this.angle + turned(this.spin, 7.2, this.time - 1.25)
    this.dx = Math.cos(turn)
    this.dy = Math.sin(turn)
    if (this.part === 2)
      for (const second of [2.6, 4.4, 6.2]) if (this.at(second)) this.drop(hall.player.x, hall.player.y, 1.7, 1.2)
    if (this.time >= this.length) this.rest('wheel')
  }

  private openDoors(hall: Hall) {
    const p = hall.player,
      room = FOURTH.room[this.part === 2 ? 1 : 0]
    // They stand round Liv, turned so that all of them are inside the hall.
    let a = this.roll() * TAU,
      best = a,
      least = Infinity
    for (let k = 0; k < 12; k++) {
      let worst = 0
      for (let i = 0; i < FOURTH.doors; i++) {
        const b = a + (i * TAU) / FOURTH.doors
        worst = Math.max(worst, Math.hypot(p.x + Math.cos(b) * FOURTH.ring, p.y + Math.sin(b) * FOURTH.ring))
      }
      if (worst < least) {
        least = worst
        best = a
      }
      if (worst < hall.radius - 3) break
      a += TAU / 36
    }
    // One of them closes at the second knock, and in the last part two do. There is always time to run to the next.
    const first = Math.floor(this.roll() * FOURTH.doors),
      second = (first + 1 + Math.floor(this.roll() * (FOURTH.doors - 1))) % FOURTH.doors
    for (const [i, d] of this.doors.entries()) {
      const b = best + (i * TAU) / FOURTH.doors
      d.x = p.x + Math.cos(b) * FOURTH.ring
      d.y = p.y + Math.sin(b) * FOURTH.ring
      const out = Math.hypot(d.x, d.y) / (hall.radius - 2.5)
      if (out > 1) {
        d.x /= out
        d.y /= out
      }
      d.r = room
      d.shut = false
      d.shutAt = i === first || (this.part === 2 && i === second) ? FOURTH.first + FOURTH.apart : Infinity
    }
    this.place('doom', 0, 0, FOURTH_AT, DOOM_BURNS, 46)
  }

  private counted(goat: Goat, hall: Hall, dx: number, dy: number) {
    if (this.time < FOURTH_AT) this.face(dx, dy)
    for (const d of this.doors)
      if (!d.shut && this.at(d.shutAt)) {
        d.shut = true
        hall.cue('shut', d.x, d.y, d.r)
      }
    for (let i = 0; i < 4; i++) {
      if (!this.at(FOURTH.first + i * FOURTH.apart)) continue
      this.count++
      if (i < 3) hall.cue('tap', goat.x, goat.y, 1 + i * 0.5)
      else hall.cue('doom', goat.x, goat.y, 3)
    }
    if (this.time < this.length) return
    for (const d of this.doors) d.shut = true
    this.opening = false
    this.rest('fourth')
  }

  // ---------------------------------------------------------------- what burns
  private burn(hall: Hall) {
    const p = hall.player
    for (const h of this.hazards) {
      if (!h.active) continue
      h.age += STEP
      if (h.kind === 'bell' && h.age >= h.warn && h.age - STEP < h.warn) hall.cue('land', h.x, h.y, h.width)
      if (h.age > h.warn + h.life) {
        h.active = false
        continue
      }
      if (h.spent || !harms(h, this.doors, p.x, p.y)) continue
      if (ONCE[h.kind]) h.spent = true
      if (p.invulnerable > 0) continue
      let dx = p.x - h.x,
        dy = p.y - h.y
      if (h.kind === 'row' || h.kind === 'lane') {
        const side = Math.sign(dx * h.dy - dy * h.dx) || 1
        dx = h.dy * side
        dy = -h.dx * side
      }
      hall.strike(h.damage, dx, dy, h.kind)
    }
  }

  /** Whether a spot will burn `ahead` seconds from now, as far as anyone in the hall can tell. */
  burns(x: number, y: number, ahead: number, body = BODY + 0.12) {
    for (const h of this.hazards)
      if (h.active && !h.spent && harms(h, this.doors, x, y, h.age + ahead, body)) return true
    return false
  }

  /** The nearest surviving door during the count, or the one open jamb on a return. */
  haven(x: number, y: number) {
    if (this.here && this.act === 'gate' && !this.doors[0]!.shut) return this.doors[0]
    let best: Door | undefined,
      near = Infinity
    if (this.here && this.act === 'fourth' && this.time < FOURTH_AT + DOOM_BURNS + 0.05)
      for (const d of this.doors) {
        const far = Math.hypot(d.x - x, d.y - y)
        if (!d.shut && far < near) {
          near = far
          best = d
        }
      }
    return best
  }
}
