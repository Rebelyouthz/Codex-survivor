/**
 * How Liv runs: three recorded gaits as short Fourier series, one stride long. Each foot has its own
 * curves in its own phase (0 is the middle of its stance); the body shares the left foot's. Lengths
 * are in leg lengths, angles in radians. Playing them is a few hundred multiplications and allocates
 * nothing, and because they are sums of waves any two of them can be mixed.
 *
 * Runs: CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu, funded by NSF EIA-0196217
 * (127_06, 127_07, 09_01). Fast walk and backwards run: the 100STYLE dataset, Ian Mason, CC BY 4.0.
 */
const WAVES = 8
const ROW = 2 * WAVES + 1
const FOOT = 7
const BODY = 7

interface Gait {
  /** How far the ground passes under a standing foot, in leg lengths per radian of stride. */
  ground: number
  curves: Float32Array
}

// prettier-ignore
const walk: Gait = {
  ground: 0.272,
  curves: Float32Array.of(
    0.089, 0.012, -0.027, -0.008, 0.001, -0.003, 0, 0, 0, -0.003, 0, -0.001, 0, -0.002, 0.002, 0, 0, // out
    0.06, -0.068, 0.022, 0.013, -0.012, -0.004, 0.007, 0.004, 0, -0.001, 0, 0, -0.001, -0.001, 0, 0, 0, // up
    -0.07, 0.113, -0.34, -0.046, 0.009, 0.005, 0.019, -0.001, 0.004, 0.006, -0.003, -0.004, -0.003, 0.001, -0.002, -0.001, 0.005, // ahead
    0.231, -0.358, 0.293, 0.178, -0.116, -0.02, -0.019, -0.01, 0.005, -0.006, 0.001, 0, 0.008, 0.002, -0.006, 0.003, 0.004, // pitch
    0.191, 0.006, -0.049, -0.002, -0.004, 0, -0.001, -0.002, 0, 0, 0, -0.001, 0.001, 0, 0, 0, 0.001, // handOut
    -0.301, -0.009, 0.019, -0.033, -0.004, -0.003, -0.006, 0.003, -0.001, -0.001, 0, 0.001, -0.001, -0.001, 0.001, 0, -0.001, // handUp
    0.094, -0.009, 0.119, -0.001, -0.006, -0.008, -0.005, -0.003, 0, -0.006, 0, -0.001, 0.001, -0.003, 0.003, -0.001, 0.001, // handAhead
    0.946, 0, 0, -0.001, 0.014, 0, 0, 0.003, 0.001, 0, 0, 0.001, -0.001, 0, 0, 0, -0.001, // hipUp
    0, -0.027, -0.004, 0, 0, -0.001, 0.001, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, // hipOut
    0, 0.042, -0.079, 0, 0, -0.004, 0.004, 0, 0, 0.003, 0, 0, 0, 0.001, -0.002, 0, 0, // pelvisYaw
    0, -0.017, -0.008, 0, 0, -0.004, 0.003, 0, 0, 0.001, 0, 0, 0, 0.001, 0, 0, 0, // pelvisRoll
    0, -0.037, -0.02, 0, 0, -0.004, -0.005, 0, 0, -0.001, 0, 0, 0, -0.001, 0.001, 0, 0, // chestYaw
    0, 0.041, -0.013, 0, 0, 0.002, -0.002, 0, 0, 0.001, 0, 0, 0, 0.001, -0.001, 0, 0, // chestRoll
    0.146, 0, 0, 0.007, 0.038, 0, 0, 0.015, 0.001, 0, 0, 0.008, -0.005, 0, 0, 0.002, -0.007, // lean
  ),
}
// prettier-ignore
const run: Gait = {
  ground: 0.467,
  curves: Float32Array.of(
    0.075, -0.054, -0.003, -0.013, -0.007, -0.001, 0.001, 0.001, 0, 0.001, 0.001, 0, 0, 0, 0, 0, 0, // out
    0.189, -0.21, 0.099, 0.031, -0.042, -0.004, 0.011, -0.004, -0.003, 0.003, 0.003, -0.001, -0.004, 0.002, 0.002, -0.002, -0.002, // up
    -0.281, 0.179, -0.448, -0.032, -0.05, -0.024, 0.008, 0.006, 0.009, 0.003, 0.008, 0.001, 0.003, 0, -0.002, -0.001, -0.003, // ahead
    0.37, -0.317, 0.312, -0.032, 0.262, -0.024, -0.202, 0.002, -0.004, 0.024, -0.021, 0.001, 0.024, -0.006, 0.002, -0.002, 0.005, // pitch
    0.184, -0.019, -0.044, 0.005, 0.005, -0.002, -0.004, 0.002, 0, 0, -0.001, 0, 0, 0, 0, 0, 0, // handOut
    -0.34, 0.024, 0.094, -0.066, 0.013, 0.001, 0.001, -0.006, 0, 0.001, 0.001, -0.002, -0.001, 0.001, 0, -0.001, -0.001, // handUp
    0.037, 0.017, 0.195, 0.021, -0.008, 0.005, 0.017, -0.003, -0.004, 0.001, 0.004, -0.002, -0.004, 0.001, 0.002, -0.002, -0.003, // handAhead
    0.905, 0, 0, -0.031, -0.013, 0, 0, -0.001, -0.003, 0, 0, 0, -0.001, 0, 0, 0, -0.001, // hipUp
    0, 0.005, -0.009, 0, 0, -0.002, -0.002, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, // hipOut
    0, -0.067, 0.015, 0, 0, 0.008, -0.003, 0, 0, 0.002, 0.003, 0, 0, -0.001, -0.001, 0, 0, // pelvisYaw
    0, -0.04, -0.112, 0, 0, -0.027, -0.007, 0, 0, 0, 0.005, 0, 0, -0.001, 0, 0, 0, // pelvisRoll
    0, -0.1, 0.127, 0, 0, -0.013, -0.012, 0, 0, -0.001, -0.005, 0, 0, -0.001, -0.002, 0, 0, // chestYaw
    0, 0.032, 0.009, 0, 0, 0, -0.001, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, // chestRoll
    0.327, 0, 0, 0.013, 0.046, 0, 0, 0.004, 0.02, 0, 0, 0.005, 0.01, 0, 0, 0.005, 0.007, // lean
  ),
}
// prettier-ignore
const back: Gait = {
  ground: 0.244,
  curves: Float32Array.of(
    0.108, 0.002, 0.019, -0.009, 0.001, 0.002, 0, 0.003, 0, 0.001, 0, 0.001, 0, 0, 0, 0.001, 0, // out
    0.056, -0.049, -0.025, -0.012, 0.014, 0.004, 0.002, -0.001, -0.003, 0.002, 0.001, -0.002, 0, 0.001, 0, -0.001, 0.001, // up
    0.019, 0.051, 0.229, -0.004, 0.04, -0.013, -0.016, 0.009, -0.001, -0.008, -0.009, 0.008, 0.001, -0.006, 0.004, 0.005, 0, // ahead
    0.224, -0.199, -0.189, -0.053, 0.092, 0.025, 0.035, -0.001, -0.016, 0.008, -0.001, -0.007, 0.001, 0.006, -0.001, -0.004, 0.002, // pitch
    0.239, 0.011, 0.007, 0, -0.008, 0.002, 0.001, -0.001, -0.001, 0, 0, 0, 0, 0.001, 0, 0, 0, // handOut
    -0.527, -0.051, -0.035, 0, 0.046, 0.005, -0.003, -0.002, -0.005, -0.001, -0.001, -0.002, -0.001, -0.001, 0, -0.001, 0, // handUp
    -0.012, -0.111, -0.115, 0.01, 0.017, 0.001, 0.009, 0.01, 0.006, 0.003, 0.001, 0.008, 0.001, 0.002, 0, 0.005, -0.003, // handAhead
    0.94, 0, 0, -0.015, 0.005, 0, 0, -0.002, -0.002, 0, 0, -0.002, 0, 0, 0, -0.001, 0.001, // hipUp
    0, -0.02, 0.008, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, // hipOut
    0, 0.091, -0.025, 0, 0, -0.003, 0.012, 0, 0, 0.001, 0, 0, 0, 0.001, 0, 0, 0, // pelvisYaw
    0, 0.012, -0.01, 0, 0, 0, 0.001, 0, 0, 0.001, 0, 0, 0, 0, 0, 0, 0, // pelvisRoll
    0, 0.085, -0.051, 0, 0, 0.003, -0.001, 0, 0, -0.001, 0.003, 0, 0, 0, 0.001, 0, 0, // chestYaw
    0, 0.043, -0.003, 0, 0, -0.001, -0.006, 0, 0, -0.001, 0, 0, 0, -0.001, 0, 0, 0, // chestRoll
    0.17, 0, 0, -0.021, -0.037, 0, 0, -0.014, -0.01, 0, 0, -0.012, -0.001, 0, 0, -0.008, 0.004, // lean
  ),
}

/** Hip joint to ankle. */
export const LEG = 0.894
const PI = Math.PI
const ease = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export interface Step {
  out: number
  up: number
  ahead: number
  pitch: number
  handOut: number
  handUp: number
  handAhead: number
}
const step = (): Step => ({ out: 0, up: 0, ahead: 0, pitch: 0, handOut: 0, handUp: 0, handAhead: 0 })

export class Stride {
  /** Shares of the three gaits. They add up to one. */
  walk = 0
  run = 1
  back = 0
  /** Radians of stride per second that keep a standing foot still on the ground. */
  cadence = 0
  /** Half of the stance, in radians: a foot comes down at -half and leaves at +half. */
  half = 1
  readonly feet: readonly [Step, Step] = [step(), step()]
  hipUp = 0
  hipOut = 0
  pelvisYaw = 0
  pelvisRoll = 0
  chestYaw = 0
  chestRoll = 0
  lean = 0
  private readonly waves = new Float32Array(ROW)
  private longWalk = 1
  private longRun = 1
  private longBack = 1

  /** `speed` over the ground in metres a second, `forward` from -1 (away from what she faces) to 1. */
  pace(speed: number, forward: number) {
    this.back = ease(-forward, 0.12, 0.62)
    this.run = ease(speed, 1.7, 3.5) * (1 - this.back)
    this.walk = 1 - this.back - this.run
    // Speed comes from longer strides first and quicker ones after that, as it does for people.
    this.longWalk = Math.min(1.12, Math.max(0.4, speed / 1.7))
    this.longRun = 0.84 + 0.34 * ease(speed, 1.8, 6.4)
    this.longBack = Math.min(1.42, Math.max(0.4, speed / 3))
    const ground =
      this.walk * walk.ground * this.longWalk +
      this.run * run.ground * this.longRun +
      this.back * back.ground * this.longBack
    this.cadence = Math.min(17, speed / (ground * LEG))
    this.half = 1.4 * this.walk + this.run + 1.15 * this.back
    return this
  }

  /** The whole body at one phase of the stride. */
  read(phase: number) {
    for (let i = 0; i < 2; i++) {
      this.turn(phase + i * PI)
      const f = this.feet[i]
      const a = this.long(2)
      f.out = this.mix(0)
      f.up = Math.max(0, this.mix(1))
      f.ahead = a
      f.pitch = this.mix(3)
      f.handOut = this.mix(4)
      f.handUp = this.mix(5)
      f.handAhead = this.mix(6)
    }
    this.turn(phase)
    this.hipUp = this.mix(FOOT)
    this.hipOut = this.mix(FOOT + 1)
    this.pelvisYaw = this.mix(FOOT + 2)
    this.pelvisRoll = this.mix(FOOT + 3)
    this.chestYaw = this.mix(FOOT + 4)
    this.chestRoll = this.mix(FOOT + 5)
    this.lean = this.mix(FOOT + 6)
    return this
  }

  private turn(phase: number) {
    const { waves } = this
    const c = Math.cos(phase),
      s = Math.sin(phase)
    let x = 1,
      y = 0
    waves[0] = 1
    for (let i = 1; i < ROW; i += 2) {
      const n = x * c - y * s
      y = y * c + x * s
      x = n
      waves[i] = x
      waves[i + 1] = y
    }
  }

  private play(gait: Gait, row: number) {
    const { waves } = this
    let sum = 0
    for (let i = 0, at = row * ROW; i < ROW; i++, at++) sum += gait.curves[at] * waves[i]
    return sum
  }

  private mix(row: number) {
    return (
      (this.walk && this.walk * this.play(walk, row)) +
      (this.run && this.run * this.play(run, row)) +
      (this.back && this.back * this.play(back, row))
    )
  }

  /** Along the way she travels, so a backwards stride counts the other way. */
  private long(row: number) {
    return (
      (this.walk && this.walk * this.longWalk * this.play(walk, row)) +
      (this.run && this.run * this.longRun * this.play(run, row)) -
      (this.back && this.back * this.longBack * this.play(back, row))
    )
  }
}

/** Rows of a gait: seven for a foot and the hand above it, seven for the body. */
export const ROWS = FOOT + BODY
