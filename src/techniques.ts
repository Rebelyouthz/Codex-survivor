// Fixed-tick history survives a thumb crossing the stick's dead zone.
// Unwrap short arcs, but never count a straight reversal as half a turn.
export type Cut = 'spin' | 'crosscut' | 'rising' | 'plunge' | 'stab' | 'draw' | ''
export class SwordInput {
  private x = 0
  private y = 0
  private last = -100
  private arc = 0
  private since = 0
  private until = 0
  private queued: Cut = ''
  private horizontal = -100
  private side = 0
  reset() {
    this.last = this.horizontal = -100
    this.arc = this.until = 0
    this.queued = ''
  }
  sample(tick: number, x: number, y: number, skills: readonly string[], recovery = 0) {
    if (tick - this.last > 7) {
      this.queued = ''
      this.arc = 0
      this.since = tick
      this.x = this.y = 0
      this.horizontal = -100
    }
    const turn = Math.atan2(this.x * y - this.y * x, this.x * x + this.y * y)
    if (tick - this.since > 38 || turn * this.arc < 0 || Math.abs(turn) > 2.1) {
      this.arc = 0
      this.since = tick
    }
    if (Math.abs(turn) < 2.1) this.arc += turn
    let move: Cut = ''
    if (Math.abs(this.arc) >= Math.PI * 1.45 && skills.includes('spin')) {
      move = 'spin'
      this.arc = 0
      this.since = tick
    } else if (tick - this.horizontal <= 12) {
      if (this.side * x < -0.8 && skills.includes('crosscut')) move = 'crosscut'
      else if (y < -0.86 && skills.includes('risingcut')) move = 'rising'
      else if (y > 0.86 && skills.includes('plunge')) move = 'plunge'
    }
    if (move && (this.queued !== 'spin' || tick > this.until)) {
      this.queued = move
      // A quick gesture can finish before a heavy blade has recovered.
      // Keep at most one, and drop it after an actual break in aiming.
      this.until = tick + Math.max(19, recovery)
      this.horizontal = -100
    }
    if (Math.abs(x) > 0.84) {
      this.horizontal = tick
      this.side = Math.sign(x)
    }
    this.x = x
    this.y = y
    this.last = tick
  }
  take(tick: number): Cut {
    const move = tick <= this.until ? this.queued : ''
    this.queued = ''
    return move
  }
}
