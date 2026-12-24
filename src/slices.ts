/**
 * Long work on the one thread that also draws the pictures, laid down every few milliseconds. A body that takes
 * thirty milliseconds to put together is then twelve short tasks between pictures instead of one stop.
 */
export class Slices {
  /** Longest stretch without a break, and all of them together. */
  worst = 0
  total = 0
  private from = 0
  private readonly pause: () => number
  private readonly tell?: (ms: number) => void
  private readonly limit: number

  /** `pause`: how long to stay away, in milliseconds. `tell` hears of every stretch. */
  constructor(pause: () => number, tell?: (ms: number) => void, limit = 3) {
    this.pause = pause
    this.tell = tell
    this.limit = limit
    this.start()
  }
  /** The work begins here, after a wait for something else. */
  start() {
    this.from = performance.now()
  }
  /** The work ends here for now. Returns what this stretch took. */
  stop() {
    const ms = performance.now() - this.from
    this.from += ms
    this.worst = Math.max(this.worst, ms)
    this.total += ms
    this.tell?.(ms)
    return ms
  }
  /** A place where the work can be laid down. It is, when enough has been done or `now` says so. */
  breath(now = false): Promise<void> | undefined {
    if (!now && performance.now() - this.from < this.limit) return
    this.stop()
    return new Promise((next) =>
      setTimeout(() => {
        this.start()
        next()
      }, this.pause()),
    )
  }
}
