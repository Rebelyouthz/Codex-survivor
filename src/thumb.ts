/**
 * A thumb on glass. It cannot feel where a stick is, so the stick comes to the thumb: its middle is where the thumb
 * lands, and when the thumb wanders past the rim the stick follows after. It follows with a little weight. A thumb
 * that steers never gets away from it, one that swipes outruns it, and that is what tells a dodge from a hard turn.
 */
export type Vector = { x: number; y: number }
/** The way a swipe went, and how fast in points of the screen each millisecond. */
export type Flick = { direction: Vector; speed: number }
/** A round thing that belongs to a stick, measured from the middle of it. */
export type Disc = { x: number; y: number; r: number }
export type Box = { left: number; right: number; top: number; bottom: number }

/** How far past the rim a swipe has to get, how fast it has to go, and how long the stick takes to catch up. */
const REACH = 40,
  SWIFT = 0.3,
  WEIGHT = 0.1
/** A thumb this near the rim, or inside it, may swipe anew. */
const NEAR = 1.05
/** What the screen leaves at its very edge, where no thumb is felt. */
const EDGE = 6
/** The last moments of the thumb's travel, milliseconds. */
const TRAIL = 70

export class Thumb {
  radius = 48
  /** The middle of the stick on the glass. */
  readonly base: Vector = { x: 0, y: 0 }
  readonly at: Vector = { x: 0, y: 0 }
  /** Zero inside the rim, one where a swipe counts. */
  strain = 0
  private armed = true
  private readonly past = Array.from({ length: 8 }, () => ({ x: 0, y: 0, t: -Infinity }))
  private latest = 0

  down(x: number, y: number, t: number, radius: number) {
    this.radius = radius
    this.base.x = this.at.x = x
    this.base.y = this.at.y = y
    this.strain = 0
    this.armed = true
    for (const p of this.past) p.t = -Infinity
    this.note(x, y, t)
  }

  private note(x: number, y: number, t: number) {
    this.latest = (this.latest + 1) % this.past.length
    Object.assign(this.past[this.latest]!, { x, y, t })
  }

  /** How far from the middle a swipe counts that way. Near the edge of the glass there is less to give. */
  private gate(ux: number, uy: number, width: number, height: number) {
    const across = ux > 0 ? (width - this.base.x) / ux : ux < 0 ? -this.base.x / ux : Infinity
    const along = uy > 0 ? (height - this.base.y) / uy : uy < 0 ? -this.base.y / uy : Infinity
    return Math.max(this.radius + 4, Math.min(this.radius + REACH, Math.min(across, along) - EDGE))
  }

  /** The thumb went here. Tells of a swipe once, when it is one. */
  move(x: number, y: number, t: number, width: number, height: number): Flick | undefined {
    this.at.x = x
    this.at.y = y
    this.note(x, y, t)
    const dx = x - this.base.x,
      dy = y - this.base.y
    const far = Math.hypot(dx, dy)
    if (far <= this.radius * NEAR) this.armed = true
    if (!far) return void (this.strain = 0)
    const ux = dx / far,
      uy = dy / far
    const gate = this.gate(ux, uy, width, height)
    this.strain = Math.max(0, Math.min(1, (far - this.radius) / (gate - this.radius)))
    if (!this.armed || far < gate) return
    let first = this.past[this.latest]!
    for (const p of this.past) if (t - p.t <= TRAIL && p.t < first.t) first = p
    // Two reports of one moment are no speed at all, and a browser that rounds its clock makes them.
    const time = Math.max(8, t - first.t)
    const vx = (x - first.x) / time,
      vy = (y - first.y) / time
    if (vx * ux + vy * uy < SWIFT) return
    this.armed = false
    // She goes the way the thumb went. Where it ended up has a say too, for a swipe is never quite straight.
    const speed = Math.hypot(vx, vy)
    const gx = (0.65 * vx) / speed + 0.35 * ux,
      gy = (0.65 * vy) / speed + 0.35 * uy
    const length = Math.hypot(gx, gy)
    return { direction: { x: gx / length, y: gy / length }, speed }
  }

  /** Let the stick come after the thumb for a moment, seconds. */
  follow(dt: number) {
    const dx = this.at.x - this.base.x,
      dy = this.at.y - this.base.y
    const far = Math.hypot(dx, dy)
    if (far <= this.radius * NEAR) this.armed = true
    if (far <= this.radius) return
    const pull = ((far - this.radius) / far) * (1 - Math.exp(-dt / WEIGHT))
    this.base.x += dx * pull
    this.base.y += dy * pull
    this.strain *= Math.exp(-dt / WEIGHT)
  }
}

/** How far up from where it rests a stick may come, so that it never stands over the fight. */
export const RISE = 96
const touching = (own: readonly Disc[], x: number, y: number, others: readonly Disc[], at: Vector) =>
  own.some((a) => others.some((b) => Math.hypot(x + a.x - at.x - b.x, y + a.y - at.y - b.y) < a.r + b.r + 3))

/**
 * Where a stick and its buttons may stand when the thumb asks for a place: whole on the screen, not too high, and
 * never over a button of the other hand. What is asked for is given up little by little, sideways first.
 */
export function roam(
  out: Vector,
  want: Vector,
  rest: Vector,
  own: readonly Disc[],
  others: readonly Disc[],
  other: Vector,
  box: Box,
): Vector {
  let left = -Infinity,
    right = Infinity,
    top = rest.y - RISE,
    bottom = Infinity
  for (const d of own) {
    left = Math.max(left, box.left + d.r - d.x)
    right = Math.min(right, box.right - d.r - d.x)
    top = Math.max(top, box.top + d.r - d.y)
    bottom = Math.min(bottom, box.bottom - d.r - d.y)
  }
  // On a screen too small for all of it, it stands where the page put it.
  const dx = left > right ? 0 : Math.max(left, Math.min(right, want.x)) - rest.x
  const dy = top > bottom ? 0 : Math.max(top, Math.min(bottom, want.y)) - rest.y
  for (let high = 1; high > -0.1; high -= 0.25)
    for (let wide = 1; wide > -0.1; wide -= 0.2) {
      out.x = rest.x + dx * Math.max(0, wide)
      out.y = rest.y + dy * Math.max(0, high)
      if (!touching(own, out.x, out.y, others, other)) return out
    }
  out.x = rest.x
  out.y = rest.y
  return out
}
