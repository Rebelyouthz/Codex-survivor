import { MathUtils } from 'three'

// The round leaves before the muzzle rises. The moving parts cycle, the
// wrist lifts, then the shoulder catches the stock. Sample all three from
// simulation time, including on displays that present a tick more than once.
export class ShotResponse {
  wrist = 0
  shoulder = 0
  slide = 0
  left = 0
  private previous = 0
  private lean = 0
  private previousLeft = 0
  private rate = 1
  private gain = 1
  private paired = false

  start(interval: number, rate: number, primed: boolean, paired: boolean) {
    // Preserve unspent momentum between rounds in a burst, independently of
    // how many display frames the last shot received. A weapon change resets it.
    if (interval < 1) this.sample(Math.max(0, interval))
    this.previous = interval < 1 ? this.wrist : 0
    this.previousLeft = interval < 1 ? this.left : 0
    this.lean = interval < 1 ? this.shoulder : 0
    this.rate = rate
    this.gain = primed ? 1.14 : 1
    this.paired = paired
  }

  sample(age: number) {
    if (age >= 1) {
      this.wrist = this.left = this.shoulder = this.slide = 0
      return
    }
    const t = age * this.rate
    const lift = (1 - Math.exp(-6 * t)) * Math.exp(-1.65 * t) * 1.945
    const carry = Math.exp(-5 * t)
    this.wrist = this.previous * carry + lift * (this.gain - this.previous * .2)
    this.left = this.previousLeft * carry + (this.paired ? lift * .94 : 0)
    const catchUp = Math.max(0, age - .012) * (8 + .5 * this.rate)
    this.shoulder = this.lean * Math.exp(-2 * catchUp) + catchUp * Math.exp(1 - catchUp) * (.79 - .1 * this.lean)
    const cycle = age / MathUtils.clamp(.65 / this.rate, .046, .105)
    this.slide = MathUtils.smoothstep(cycle, 0, .24) * (1 - MathUtils.smoothstep(cycle, .31, 1))
  }
}

// The return stroke retraces the original ionised channel, so each kink
// stays put. A brief dim interval separates it from the first discharge.
export function strokePower(remaining: number) {
  const pulse = Math.max(0, 1 - Math.abs(remaining - .48) * 6.8)
  return Math.max(.19 * remaining, (remaining - .56) * 2.26, .68 * pulse)
}

type Brass = { x: number; y: number; z: number; dx: number; dy: number; dz: number; rotation: number }

// Only solve the quadratic on a contact frame. Integrate the remainder
// after each bounce so a long display frame can't flatten the trajectory.
export function stepBrass(c: Brass, dt: number, hull: boolean) {
  const floor = hull ? .054 : .045
  while (dt > 0 && (c.z > floor || c.dz > 0)) {
    const next = c.z + (c.dz - 6 * dt) * dt
    const contact = next <= floor
    const time = contact ? (c.dz + Math.sqrt(c.dz * c.dz + 24 * Math.max(0, c.z - floor))) / 12 : dt
    c.x += c.dx * time
    c.y += c.dy * time
    c.z = contact ? floor : next
    c.dz -= 12 * time
    c.rotation += time * (hull ? 9 : 14)
    if (!contact) break
    c.dz = c.dz < -1.12 ? -c.dz * (hull ? .19 : .32) : 0
    c.dx *= .51
    c.dy *= .51
    dt -= time
  }
  return c.z > floor || c.dz > 0
}
