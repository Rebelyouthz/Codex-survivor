import { Object3D, Quaternion, Vector3 } from 'three'

/** How long a roll takes, in seconds. */
export const ROLL = 0.56
const KNOTS = 10

/**
 * Two rolls, eleven moments each. Ahead: she throws herself low with her arms out, comes down on one
 * shoulder, goes over her back and up on her feet, after a recorded run, dive, roll and run (CMU
 * Graphics Lab Motion Capture Database, 127_23 and 127_24, played a little under twice as fast).
 * Back: she sits into it, goes over a shoulder and pushes off with her hands.
 */
// prettier-ignore
const AHEAD = {
  turn: [0, 0.95, 1.7, 2.3, 2.85, 3.5, 4.45, 5.2, 5.75, 6.12, 6.2832],
  height: [0.97, 0.92, 0.9, 0.86, 0.76, 0.62, 0.46, 0.44, 0.56, 0.76, 0.97],
  tuck: [0, 0, 0.06, 0.3, 0.72, 0.98, 1, 1, 0.8, 0.38, 0],
  dive: [0, 0.75, 1, 0.95, 0.6, 0.15, 0, 0, 0, 0, 0],
  lean: [0, 0.08, 0.2, 0.36, 0.56, 0.62, 0.3, -0.1, -0.22, -0.1, 0],
}
// prettier-ignore
const BACK = {
  turn: [0, 0.3, 0.95, 1.9, 2.85, 3.7, 4.5, 5.2, 5.8, 6.18, 6.2832],
  height: [0.97, 0.76, 0.54, 0.46, 0.54, 0.64, 0.68, 0.66, 0.7, 0.82, 0.97],
  tuck: [0, 0.6, 0.95, 1, 0.92, 0.72, 0.6, 0.66, 0.6, 0.3, 0],
  dive: [0, 0, 0, 0, 0.1, 0.3, 0.3, 0.1, 0, 0, 0],
  lean: [0, 0, 0.1, 0.3, 0.44, 0.34, 0.12, 0, 0, 0, 0],
}

function at(row: readonly number[], p: number) {
  const x = Math.min(KNOTS - 1e-6, Math.max(0, p * KNOTS)),
    i = Math.floor(x),
    t = x - i
  const a = row[Math.max(0, i - 1)],
    b = row[i],
    c = row[i + 1],
    d = row[Math.min(KNOTS, i + 2)]
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
}
const ease = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** One roll from the push to the first step after it. Kept and reused: it allocates nothing. */
export class Tumble {
  /** 0 to 1 while she rolls, below 0 when she does not. */
  p = -1
  tuck = 0
  dive = 0
  private back = false
  /** How far her body turns away from her aim, so that she always goes over a shoulder and never sideways. */
  private veer = 0
  private side = 1
  private readonly axis = new Vector3()
  private readonly way = new Vector3()
  private readonly turn = new Quaternion()
  private readonly tilt = new Quaternion()
  private readonly lift = new Vector3()

  start(dx: number, dy: number, yaw: number) {
    this.p = 0
    this.tuck = this.dive = 0
    this.axis.set(dy, 0, -dx)
    this.way.set(dx, 0, dy)
    const off = Math.atan2(dx, dy) - yaw
    const angle = Math.atan2(Math.sin(off), Math.cos(off))
    this.back = Math.abs(angle) > 1.95
    this.veer = this.back ? angle - Math.sign(angle) * Math.PI : angle
    this.side = angle < 0 ? -1 : 1
  }

  stop() {
    this.p = -1
    this.tuck = this.dive = 0
  }

  /** Moves on and turns the whole body. True on the picture when she is up again. */
  play(dt: number, root: Object3D) {
    if (this.p < 0) return false
    this.p += dt / ROLL
    if (this.p >= 1) {
      this.stop()
      return true
    }
    const { p, lift } = this
    const row = this.back ? BACK : AHEAD
    this.tuck = Math.max(0, at(row.tuck, p))
    this.dive = Math.max(0, at(row.dive, p))
    this.turn.setFromAxisAngle(this.axis, at(row.turn, p))
    this.turn.multiply(this.tilt.setFromAxisAngle(this.way, at(row.lean, p) * this.side))
    // The weight of the body follows the recorded height; everything else turns about it.
    lift.set(0, 0.97 - 0.34 * this.tuck, 0).applyQuaternion(this.turn)
    root.position.x -= lift.x
    root.position.y += at(row.height, p) - lift.y
    root.position.z -= lift.z
    this.tilt.setFromAxisAngle(Object3D.DEFAULT_UP, this.veer * ease(p, 0, 0.16) * (1 - ease(p, 0.68, 1)))
    root.quaternion.premultiply(this.tilt).premultiply(this.turn)
    return false
  }
}
