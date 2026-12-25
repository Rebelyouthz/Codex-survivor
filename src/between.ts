import type { CombatSim } from './combat.ts'

/**
 * The fight moves in steps of a sixtieth of a second, the screen draws whenever it likes. Drawn as it stands, a
 * runner takes one step in this picture, none in the next and two in the one after, while the camera glides on:
 * on the screen that is a fast shake that smears her, and it grows with her speed.
 *
 * So every picture shows the place between the last two steps. For as long as a picture is being made the fight
 * holds the shown places; then it gets its own back, to the last bit, and never knows.
 */
interface Body {
  x: number
  y: number
  z: number
}
type Kept = Body & { active: boolean }

/** Further than anything runs or flies in one step. It was put there, so it is shown there. */
const LEAP = 2.6

class Row {
  readonly before: Float64Array
  private readonly after: Float64Array
  /** Those that were alive before the step, and those that are being shown now. */
  private readonly list: Uint16Array
  private readonly turns: Uint32Array
  private count = 0
  private readonly shown: Uint16Array
  private drawn = 0
  private readonly of: readonly Kept[]
  private readonly turn?: (body: Kept) => number

  private readonly next?: (start: number) => number

  constructor(of: readonly Kept[], turn?: (body: never) => number, next?: (start: number) => number) {
    this.next = next
    this.of = of
    this.turn = turn as (body: Kept) => number
    this.before = new Float64Array(of.length * 3)
    this.after = new Float64Array(of.length * 3)
    this.list = new Uint16Array(of.length)
    this.shown = new Uint16Array(of.length)
    this.turns = new Uint32Array(of.length)
  }
  remember() {
    const { of, before, list, turn, turns, next } = this
    let n = 0
    for (let i = next ? next(0) : 0; i >= 0 && i < of.length; i = next ? next(i + 1) : i + 1) {
      const body = of[i]!
      if (!body.active) continue
      const at = i * 3
      before[at] = body.x
      before[at + 1] = body.y
      before[at + 2] = body.z
      if (turn) turns[i] = turn(body)
      list[n++] = i
    }
    this.count = n
  }
  show(share: number) {
    const { of, before, after, list, shown, turn, turns } = this
    let n = 0
    for (let k = 0; k < this.count; k++) {
      const i = list[k]!
      const body = of[i]!
      // The same place in the pool may hold somebody new by now.
      if (!body.active || (turn && turns[i] !== turn(body))) continue
      const at = i * 3
      const dx = body.x - before[at]!,
        dy = body.y - before[at + 1]!
      // Settled loot can fill most of a row. Leave it untouched until it starts moving again.
      if (dx === 0 && dy === 0 && body.z === before[at + 2]) continue
      if (dx * dx + dy * dy > LEAP * LEAP) continue
      after[at] = body.x
      after[at + 1] = body.y
      after[at + 2] = body.z
      body.x = before[at]! + dx * share
      body.y = before[at + 1]! + dy * share
      body.z = before[at + 2]! + (body.z - before[at + 2]!) * share
      shown[n++] = i
    }
    this.drawn = n
  }
  restore() {
    const { of, after, shown } = this
    for (let k = 0; k < this.drawn; k++) {
      const body = of[shown[k]!]!
      const at = shown[k]! * 3
      body.x = after[at]!
      body.y = after[at + 1]!
      body.z = after[at + 2]!
    }
    this.drawn = 0
  }
}

export class Between {
  private readonly rows: Row[]
  readonly of: CombatSim
  private readonly alone: (Body & { was: Body; is: Body; body: Body })[]
  private tick = -1
  private showing = false
  /** Where she truly is, whatever is being shown. */
  readonly hero: Body

  constructor(sim: CombatSim) {
    this.of = sim
    this.rows = [
      new Row(sim.enemies, (e: { generation: number }) => e.generation),
      new Row(sim.projectiles, (p: { bornTick: number }) => p.bornTick, (start) => sim.nextProjectile(start)),
      new Row(sim.pickups as unknown as Kept[], (p: { born: number }) => p.born),
      new Row(sim.spirits, (s: { born: number }) => s.born),
    ]
    const place = () => ({ x: 0, y: 0, z: 0 })
    this.alone = [sim.player, ...(sim.pet ? [sim.pet] : [])].map((body) => ({
      ...place(),
      was: place(),
      is: place(),
      body,
    }))
    this.hero = this.alone[0]!.is
  }

  /** Before every step of the fight. */
  remember() {
    this.restore()
    this.tick = this.of.tick
    for (const row of this.rows) row.remember()
    for (const { body, was } of this.alone) {
      was.x = body.x
      was.y = body.y
      was.z = body.z
    }
  }

  /** Until `restore`, everything stands where it is `share` of the way through the last step. */
  show(share: number) {
    this.restore()
    // Somebody else has moved the fight on: a test, or a scene that puts her somewhere.
    if (this.of.tick !== this.tick + 1) return
    this.showing = true
    this.of.behind = 1 - share
    for (const row of this.rows) row.show(share)
    for (const { body, was, is } of this.alone) {
      is.x = body.x
      is.y = body.y
      is.z = body.z
      const dx = is.x - was.x,
        dy = is.y - was.y
      if (dx * dx + dy * dy > LEAP * LEAP) continue
      body.x = was.x + dx * share
      body.y = was.y + dy * share
      body.z = was.z + (is.z - was.z) * share
    }
  }

  restore() {
    if (!this.showing) return
    this.showing = false
    this.of.behind = 0
    for (const row of this.rows) row.restore()
    for (const { body, is } of this.alone) {
      body.x = is.x
      body.y = is.y
      body.z = is.z
    }
  }

  get shown() {
    return this.showing
  }
}

/**
 * The clock a picture is made by. Some browsers round it to whole milliseconds, and all of them are late now and
 * then by a little. A screen is not: it shows a picture every so often, and always as often. So a picture that
 * came about when it should is taken to have come exactly then, and what that leaves over is paid back slowly.
 */
export class Pace {
  private readonly times = new Float32Array(15).fill(1000 / 60)
  private readonly order = new Float32Array(15)
  private next = 0
  private owed = 0

  /** Milliseconds since the last picture in, seconds to move on out. */
  step(ms: number) {
    const given = Math.min(85, Math.max(0, ms))
    this.times[this.next] = given
    this.next = (this.next + 1) % this.times.length
    this.order.set(this.times)
    this.order.sort()
    // The middle of them all, evened out by its neighbours: 16, 17 and 17 make 16.67.
    let beat = 0
    for (let i = 4; i < 11; i++) beat += this.order[i]! / 7
    const beats = Math.max(1, Math.round(given / Math.max(4, beat)))
    const even = beats * beat
    if (Math.abs(given - even) > 2.2) {
      this.owed = 0
      return given / 1000
    }
    this.owed += given - even
    const paid = this.owed * 0.08
    this.owed -= paid
    return (even + paid) / 1000
  }
}
