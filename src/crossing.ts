/**
 * The way from one place to the next. It keeps two clocks apart: the picture on the cover, which a player may skip,
 * and the place behind it, which nobody can. The cover opens when the first picture of the new place has been drawn.
 */

/** The plain cover: how long it takes in all, how much is left when it is shut, and when it starts to open. */
export const VEIL = 1.65,
  SHUT = 1.23,
  OPENS = 0.42
/** On the stairs she waits on the last step, with this much of the scene left. */
const LANDING = 0.12
/** Seconds of waiting after which the player is told what the wait is for. */
export const LATE = 1.4
/** Seconds of waiting after which a place that will not load is entered as it stands. */
export const RESERVE = 10

export class Crossing {
  /** Seconds of the picture left. Nothing is being crossed at 0. */
  left = 0
  /** The stairs of the first map, seen as a scene of their own. */
  stairs = false
  /** The picture is over and the place is not ready. */
  holding = false
  /** Seconds waited like that. */
  held = 0
  private length = 0

  /** `stairs` is how long that scene is, or 0 for the plain cover. */
  begin(stairs = 0) {
    this.stairs = stairs > 0
    this.left = this.length = stairs || VEIL
    this.holding = false
    this.held = 0
  }
  /** Over the picture, never over the wait: from here the plain cover is shut and opens when it can. */
  skip() {
    if (!this.stairs || !this.left) return false
    this.stairs = false
    this.left = this.length = OPENS
    return true
  }
  end() {
    this.left = 0
    this.stairs = this.holding = false
  }
  /** `arrived`: the first picture of the new place has been drawn. */
  step(seconds: number, arrived: boolean) {
    const stop = this.stairs ? LANDING : OPENS,
      next = Math.max(0, this.left - seconds)
    this.holding = !arrived && next < stop
    if (this.holding) {
      this.left = Math.min(this.left, stop)
      this.held += seconds
    } else this.left = next
  }
  /** Nothing of the old place can be seen any more. */
  get hidden() {
    return this.left <= (this.stairs ? this.length - 0.03 : SHUT)
  }
  /** Seconds into the scene on the stairs. */
  get at() {
    return this.length - this.left
  }
  get late() {
    return this.holding && this.held > LATE
  }
  get overdue() {
    return this.holding && this.held > RESERVE
  }
}

/** A named arrival has no stairs. Keep the world asleep until its first
 * picture and the short reveal. A replacement cancels the old deadline. */
export class Arrival {
  private opensAt = 0
  private readonly block: (on: boolean) => void
  constructor(block: (on: boolean) => void) {
    this.block = block
  }
  get covered() { return this.opensAt !== 0 }
  hold() {
    this.opensAt = Infinity
    this.block(true)
  }
  reveal(now: number, instant: boolean) {
    if (this.opensAt !== Infinity) return
    if (instant) this.end()
    else this.opensAt = now + OPENS * 1000
  }
  step(now: number) {
    if (this.covered && now >= this.opensAt) this.end()
  }
  end() {
    if (!this.covered) return
    this.opensAt = 0
    this.block(false)
  }
}
