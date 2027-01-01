import type { Graphics } from './session.ts'

// Safari exposes display geometry, not a model number. Use the same budget on
// compatible screens and let Display Zoom users choose it explicitly.
export function phone16Screen(agent: string, width: number, height: number, dpr: number, touch: boolean) {
  return touch && /\biPhone\b/i.test(agent) && dpr === 3 &&
    Math.min(width, height) === 393 && Math.max(width, height) === 852
}

export function usePhone16(mode: Graphics, matches: boolean) {
  return mode === 'iphone16' || (mode === 'auto' && matches)
}

// 1179 × 2556 panel. The UI always uses native density. Keep changes to
// secondary particles and distant skinning for the lower end of the ladder.
const quality = [
  { scale: 2,    detail: 12, effects: 1,    alternateShadows: false },
  { scale: 1.8,  detail: 10, effects: 1,    alternateShadows: false },
  { scale: 1.65, detail: 10, effects: 0.94, alternateShadows: false },
  { scale: 1.5,  detail: 9,  effects: 0.9,  alternateShadows: true },
  { scale: 1.34, detail: 8,  effects: 0.85, alternateShadows: true },
  { scale: 1.18, detail: 7,  effects: 0.81, alternateShadows: true },
  { scale: 1.04, detail: 7,  effects: 0.76, alternateShadows: true },
  { scale: 0.9,  detail: 6,  effects: 0.7,  alternateShadows: true },
]

// High should never look softer than the adaptive ceiling on the same handset.
// Larger screens retain their previous 1.8x limit.
export function highScale(width: number, height: number) {
  return Math.max(1.8, Math.min(quality[0].scale, Math.sqrt(393 * 852 * 4 / Math.max(1, width * height))))
}

const WINDOW_MS = 800
// Keep two or more samples in every window so even a severe slowdown
// can be distinguished from a single interruption.
const FRAME_LIMIT = WINDOW_MS / 2
const FALL = 1000 / 55
const RISE = 1000 / 58.5
const PIXELS = 393 * 852 * 4

/** Independent of the simulation clock, hit stop and user-visible frame counter.
 * All counters are local to the renderer. A hot run cannot penalise tomorrow's game. */
export class Phone16 {
  private at = 1
  private count = 0
  private elapsed = 0
  private longest = 0
  private halfRate = 0
  private slow = 0
  private late = 0
  private steady = 0
  private probing = 0
  private wait = 10
  private skip = 3

  get tier(): Readonly<(typeof quality)[number]> { return quality[this.at] }

  ratio(width: number, height: number, dpr: number) {
    // Limit the buffer on larger screens if this preset was chosen manually.
    return Math.min(dpr || 1, this.tier.scale * Math.min(1, Math.sqrt(PIXELS / (4 * Math.max(1, width * height)))))
  }

  private clear() {
    this.count = this.elapsed = this.longest = this.halfRate = 0
  }

  /** Don't rate pauses, shader warmup, a rotation or the first pictures after resuming. */
  suspend() {
    this.clear()
    this.steady = this.slow = this.late = 0
    this.skip = 3
  }

  /** True only when a new tier needs to be applied. No allocations or reads from the GPU. */
  sample(ms: number) {
    if (!(ms > 0) || !Number.isFinite(ms)) return false
    if (this.skip > 0) {
      this.skip--
      return false
    }
    this.elapsed += Math.min(FRAME_LIMIT, ms)
    this.count++
    if (ms > this.longest) this.longest = ms
    if (Math.abs(ms - 1000 / 30) < 1.25) this.halfRate++
    if (this.elapsed < WINDOW_MS) return false
    // At 60 Hz six refreshes can clock just over 100 ms. Count these
    // hitches even when there's only one in each window. Ignore one gap
    // longer than half a window, but never call that a smooth window.
    const interrupted = this.longest > FRAME_LIMIT
    const trimmed = (this.elapsed - Math.min(FRAME_LIMIT, this.longest)) / (this.count - 1)
    const mean = interrupted ? trimmed : this.elapsed / this.count
    // A perfectly clocked 30 Hz stream can be iOS Low Power Mode. Try two
    // cheaper steps first. Stop sacrificing clarity if it is still locked.
    const limited = this.halfRate >= this.count * 0.9 && mean < 35 && this.at >= 3
    // At 60 Hz, a repeating hitch can alternate between just above and
    // just below 55 FPS. Carry time over budget across window boundaries.
    // Allow at least the longest frame before reacting to carried time.
    // One long hitch can otherwise demote a scene averaging exactly 55 Hz.
    const frames = interrupted ? this.count - 1 : this.count
    const late = Math.max(0, this.late + (mean - FALL) * frames)
    const slipping = this.late > 1e-6 && late > Math.max(100, this.longest)
    this.late = limited || this.at === quality.length - 1 ? 0 : late
    this.clear()
    if (mean > FALL + 1e-6) {
      this.steady = 0
      if (limited || this.at === quality.length - 1) return false
      // Wait for confirmation before acting on one large spike.
      this.slow = trimmed > FALL + 1e-6 ? this.slow + 1 : 0
      if (this.slow < 2 && trimmed < 1000 / 43 && !slipping) return false
      if (this.probing) this.wait = Math.min(40, this.wait * 2)
      this.probing = 0
      this.at++
    } else {
      this.slow = 0
      if (!interrupted && this.probing && --this.probing === 0) this.wait = 10
      this.steady = !interrupted && mean < RISE ? this.steady + 1 : 0
      if (this.at === 0 || this.steady < this.wait) return false
      this.at--
      this.probing = 5
    }
    this.suspend()
    return true
  }
}
