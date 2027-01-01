/** The cue runs on the fixed 60 Hz clock. Only the performance slows down.
 * Keep accumulating through retries so reading a label twice never rewinds
 * the hand, the spray or the lens. One beat per separate press. */
export class RiteTime {
  time = 0
  ticks = 0
  private held = 0
  rate = 1
  next() {
    this.held = this.ticks = 0
  }
  advance(waiting: boolean, untilHit: number) {
    this.ticks++
    if (waiting) this.held++
    const distance = Math.min(1, Math.abs(untilHit) / 10)
    // 1/6 speed on a prompt. Ease in and out of a second ramp at contact.
    this.rate = waiting ? 1/6 : .24 + .76 * distance * distance * (3 - 2*distance)
    this.time += this.rate
  }
  /** Load the next swing slowly behind the prompt. Blend out before contact. */
  gather(age: number) {
    const t = Math.min(1, this.held / 67)
    const release = Math.max(0, Math.min(1, age / 12))
    return t*(3 - t*(3 - t)) * (1 - release*release*(3 - 2*release))
  }
}

/** Stretch the contact without retiming the sound, hit event or next button.
 * Monotonic, with continuous slope at the two ends of the contact interval. */
export function impactTime(age: number, at: number) {
  const d = age - at
  if (Math.abs(d) >= 5) return age
  const w = 1 - d*d/25
  return age - .66*d*w*w
}
