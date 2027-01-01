import { arc, CORE_JOINTS, Pose, type Skeleton, spin, swing } from './motion.ts'
import type { Enemy } from './combat.ts'
import type { WardenFinale } from './wardenFinale.ts'

const half = Math.PI / 2
function ease(t: number) {
  const u = Math.max(0, Math.min(1, t))
  return u * u * (3 - 2 * u)
}

// Model-space rotations. Aim the real upper arm and forearm independently,
// keeping the fingers and the weapon in the same frame as the wrist.
function arm(p: Pose, rest: Float32Array, shoulder: 7 | 12,
  raise: number, spread: number, bend: number, across: number, roll = 0) {
  const side = shoulder === 7 ? -1 : 1
  for (let j = shoulder; j <= shoulder + 1; j++) {
    const k = j * 3
    arc(rest[k+3]-rest[k], rest[k+4]-rest[k+1], rest[k+5]-rest[k+2], 0, 0, side, p.q, j*4)
  }
  swing(p, shoulder, shoulder, 1, 0, 0, side * (half - spread))
  swing(p, shoulder, shoulder, 0, 0, 1, raise)
  const elbow = shoulder + 1
  swing(p, elbow, elbow, 0, 0, 1, roll)
  swing(p, elbow, elbow, 1, 0, 0, side * half)
  swing(p, elbow, elbow, 0, 0, 1, bend)
  swing(p, elbow, elbow, 0, 1, 0, across)
  const o = 4 * elbow
  p.q.copyWithin(o + 4, o, o + 4)
  p.q.copyWithin(o + 8, o, o + 4)
}

// Two links, solved along the plane of the foot. The stepping leg pivots
// towards Liv, the other ankle bears the keeper through both input windows.
function plant(p: Pose, r: Float32Array, tmp: Float32Array, joint: 16 | 20,
  stride: number, yaw: number, lift: number) {
  const k = joint * 3, side = joint === 16 ? -1 : 1
  const c = Math.cos(yaw), s = Math.sin(yaw)
  spin(p.q, 0, r[k]-r[0], r[k+1]-r[1], r[k+2]-r[2], tmp, 0)
  const x = c * stride + s * side * .12 - tmp[0] - p.x - r[0]
  const y = r[k+7] + lift - tmp[1] - p.y
  const z = c * side * .12 - s * stride - tmp[2] - p.z
  const ax = r[k+3]-r[k], ay = r[k+4]-r[k+1], az = r[k+5]-r[k+2]
  const bx = r[k+6]-r[k+3], by = r[k+7]-r[k+4], bz = r[k+8]-r[k+5]
  const a = ax*ax + ay*ay + az*az, b = bx*bx + by*by + bz*bz
  const d = x*x + y*y + z*z, along = (a - b + d) / (2*d)
  const front = (c*x - s*z) / d
  const fx = c - front*x, fy = -front*y, fz = -s - front*z
  const h = Math.sqrt(Math.max(0, a - along*along*d) / (fx*fx + fy*fy + fz*fz))
  const kx = x*along + h*fx, ky = y*along + h*fy, kz = z*along + h*fz
  arc(ax, ay, az, kx, ky, kz, p.q, joint*4)
  arc(bx, by, bz, x-kx, y-ky, z-kz, p.q, joint*4+4)
  swing(p, joint+2, joint+3, 0, 1, 0, yaw)
}

/** One uninterrupted take per duel. Breathing continues on retry and
 * every route through the prompts arrives at the same contact pose. */
export class LastStand {
  private cue?: WardenFinale
  private previous?: Enemy
  private generation = -1
  private yaw = 0
  private readonly start = new Pose()
  private readonly bind = new Pose()
  private readonly history = new Float32Array(this.start.q.length)
  private readonly tmp = new Float32Array(3)

  clear() { this.cue = this.previous = undefined }

  // Keep the last actually shown wind-up. The simulation clears the volley
  // and its telegraph together at 5%, even halfway through a raised blade.
  remember(p: Pose, yaw: number, enemy: Enemy) {
    this.previous = enemy
    this.generation = enemy.generation
    this.start.copy(p)
    this.yaw = yaw
  }

  // Choose the arc once, then follow that wrist even if it rotates past
  // 180 degrees during an immediate tap. Switching to the other arc near
  // the end of a fade can still kick a long blade sideways in one frame.
  private carry(p: Pose, t: number) {
    const a = this.start.q, b = p.q, h = this.history
    for (let j = 0; j < CORE_JOINTS*4; j += 4) {
      const dot = h[j]*b[j] + h[j+1]*b[j+1] + h[j+2]*b[j+2] + h[j+3]*b[j+3]
      let norm = 0
      for (let i = j; i < j+4; i++) {
        h[i] = dot < 0 ? -b[i] : b[i]
        b[i] = a[i] + (h[i] - a[i])*t
        norm += b[i]*b[i]
      }
      const inv = 1 / (Math.sqrt(norm) || 1)
      for (let i = j; i < j+4; i++) b[i] *= inv
    }
    p.x = this.start.x + (p.x - this.start.x)*t
    p.y = this.start.y + (p.y - this.start.y)*t
    p.z = this.start.z + (p.z - this.start.z)*t
    p.low = this.start.low + (p.low - this.start.low)*t
  }

  pose(p: Pose, rig: Skeleton, yaw: number, f: WardenFinale) {
    if (f.afterIndex === undefined || !('swing' in f.rite)) return yaw
    if (this.cue !== f) {
      this.cue = f
      if (this.previous !== f.foe || this.generation !== f.foe.generation) this.remember(p, yaw, f.foe)
      this.previous = undefined
      this.history.set(this.start.q)
    }
    p.copy(this.bind)
    const r = rig.rest, k = f.rite
    const u = f.prep, v = f.follow
    const step = ease((u - .14) / .64), load = 4*step*(1-step)
    const turn = k.swing * u + k.follow * v
    const time = (f.clock * .51 + f.beat.time * .49) * (.038 + .003*(f.afterIndex % 5))
    const breath = Math.sin(time) * (1-v), lean = Math.sin(time - .94) * (1-v)
    const strain = (.76 * Math.sin(time + .61) + .24 * Math.sin(time*2.9)) * (1-v)
    let twist = 0, pitch = 0, bank = 0, sink = 0, shift = 0, reach = 0, gaze = 0
    switch (k.body) {
      case 'mantid': { // Two hooked forearms close in sequence. Liv slips through underneath.
        const cross = ease((u - .28) / .64)
        twist = -.46 + .99*cross - .29*v
        pitch = -.33 - .23*load + .13*v
        bank = -.24 + .38*cross + .09*v
        sink = .067 + .047*load + .025*v
        reach = .027*load
        shift = -.026*cross
        arm(p, r, 7, .85 - .72*step + .31*v, .71 - .46*step + .9*v, 2.45 - 1.41*step + .12*strain, -.68 + 1.38*step - 1.67*v, .21)
        arm(p, r, 12, 1.13 - .61*cross + .49*v, .44 + .34*load + .33*v, 2.31 - 1.02*cross, -.7 + 1.39*cross - 1.66*v, -.63)
        break
      }
      case 'troll': // Two hands on the valve. Throw one elbow out as it reverses.
        twist = .39 - .88*step + .13*v
        pitch = -.34 + .41*u - .04*v
        bank = .16 - .44*u
        sink = .131 - .087*step + .02*v
        shift = .017 + .017*step
        arm(p, r, 7, -.32 + .28*load + .94*u, .2 + .83*u, 1.32 + .41*u + .14*strain, .45 - 1.37*u)
        arm(p, r, 12, .32 - .84*u, .21, 1.48 - .53*u, .33 - .45*u + .09*strain, -.28)
        break
      case 'veil': { // Pull the seam from hip to crown. The high hand catches the last knot.
        const draw = ease((u - .12) / .8)
        twist = .42 - .13*u - .69*v
        pitch = .17 - .21*load - .07*v
        bank = .22*draw - .39*v
        sink = .088 - .046*draw + .043*v
        gaze = .15*draw + .12*v
        arm(p, r, 12, -.46 + 1.99*draw - .39*v, .63 + .18*u, .97 + .41*u + .11*strain, -.54 + 1.04*u, .53)
        arm(p, r, 7, 1.32 - 1.39*draw, .55 + .72*draw, 1.81 - 1.46*u + .54*v, .21 - 1.65*draw + .28*v, .32)
        break
      }
      case 'goatman': // Sweep the hammer like a gnomon. The left arm closes too late.
        twist = -.34 + .16*u - .26*v
        bank = .13 - .25*load
        pitch = -.22 + .26*v
        sink = .079 - .032*u + .029*load - .019*v
        shift = .022 - .05*u
        arm(p, r, 12, -.12 + .72*load - .32*u + .24*v, .45 + .18*u, 1.07 + .89*u - .71*v + .13*strain, -.55 - .28*load + .12*u, -.43)
        arm(p, r, 7, .39 - .65*u + .62*v, .33, 2.26 - 1.08*u + .74*v, -.73 + 1.19*u - 1.22*v)
        break
      case 'ashguard': // Brace a shoulder against the turning stone, then lose the hinge.
        twist = .39 - .81*u + .24*v
        pitch = -.07 - .31*load + .13*v
        sink = .047 + .059*load - .015*v
        reach = .027*load - .025*v
        bank = -.19*u
        arm(p, r, 7, .3 + .87*u, .45, 1.4 + .29*u + .43*v, .42 - .66*u - .82*v)
        arm(p, r, 12, -.46 + .74*u, .38, 1.37 + .58*load - .52*v - .12*strain, -.31 + .55*load - .63*v, -.67)
        break
      case 'devil': { // Compress at the furnace, then throw the wing roots apart.
        const flare = ease((u - .45) / .55)
        bank = -.17 + .14*flare
        pitch = -.28 - .18*load + .39*flare + .09*v
        sink = .068 + .07*load - .029*flare
        twist = -.21 + .45*flare
        gaze = .13*flare
        arm(p, r, 7, -.52 + .74*load, .26 + .98*flare + .11*strain, .8 + .73*load, .24 - 1.41*flare)
        arm(p, r, 12, -.22 + .55*load, .45 + .62*flare, 1.27 + .1*flare - .49*v, .51 - 1.88*flare)
        break
      }
      case 'cantor': // Hoist the lantern arm, draw the wick in across the ribs.
        twist = .09 - .42*load - .37*u
        pitch = .08 - .26*u
        bank = -.21 + .4*u
        sink = .062 + .061*u + .026*v
        shift = -.036*u
        arm(p, r, 12, .17 + 1.18*u, .5 + .31*load + .12*u, 1.7 + 1.11*u, -.91 + .58*u + .14*strain, -.53)
        arm(p, r, 7, -.31 + .22*u - .57*v, .35, .74 + 1.05*u - .63*v, .36 - .69*u + 1.18*v)
        break
      case 'vampire': // The fencer counter-swings; the parrying hand misses the return.
        twist = -.53 + .97*u - .38*v
        pitch = -.05 - .17*load + .12*v
        bank = -.12 + .25*load
        sink = .053 + .041*load - .016*v
        shift = .028 - .059*u
        arm(p, r, 7, -.39 + .54*load, .72 + .33*u, 1.09 + 1.1*u, .57 - 1.02*u + .08*strain)
        arm(p, r, 12, .71 + .42*load - .81*u, .32 + .39*u, 2.02 - 1.07*u + .75*v, .36 - 1.48*u, -.61)
        break
      case 'draconian': // Strain under the rising sluice. One forearm shields the seal.
        twist = .32 - .57*u
        pitch = -.34 + .43*u
        bank = .16 - .31*u
        sink = .127 - .064*u + .026*v
        reach = -.019*u
        arm(p, r, 7, .7 + .61*u, .23, 1.14 + 1.46*u - .35*v, .41 - .69*u)
        arm(p, r, 12, .24 + .48*load, .45 - .21*u, 1.21 + 1.07*u, .21 + .46*u - .47*v + .12*strain)
        break
      case 'frostseer': // Lift the receiving wrist; the grounded arm sinks first.
        twist = -.39 + .26*u - .39*v
        pitch = .07 - .18*u
        bank = .06 + .18*load - .18*v
        sink = .064 - .024*u + .019*v
        gaze = .18*load
        arm(p, r, 7, .51 - .87*u, .43, 2.29 - 1.77*u, -.8 + 1.51*u)
        arm(p, r, 12, .91 + .67*u, .49 + .22*u, 2.32 + .54*u - .56*v - .12*strain, -.51 - .62*u)
        break
      case 'draugr': // Haul against the towline, weight back on the trailing heel.
        twist = -.19 + .56*load - .39*u
        pitch = -.36 + .52*u - .22*v
        bank = .17 - .21*load
        reach = .042 - .096*u
        sink = .089 + .062*u + .023*v
        arm(p, r, 7, .53 + .46*load - .87*u, .23, 1.37 - .64*u, .63 + .23*load - .38*v)
        arm(p, r, 12, -.17 - .31*u, .37 + .21*v, .87 + .81*u + .11*strain, -.12 + .47*u - .67*v, -.57)
        break
      case 'skeleton': { // A broad rising beam leaves the Lenswright exposed underneath.
        const cut = ease((u - .23) / .64)
        twist = -.38 + .93*cut
        pitch = -.08 + .2*load - .14*v
        bank = .15 - .39*cut
        sink = .072 - .034*load + .045*u
        arm(p, r, 12, -.21 + 1.34*cut, .34 + .64*load, 1.27 + 1.03*cut - .59*v + .12*strain, -.54 - .72*cut + .54*v, -.64)
        arm(p, r, 7, .31 - .78*cut, .21 + .61*cut, 2.36 - 1.68*cut, -.37 + 1.26*cut)
        break
      }
      case 'hexer': { // Listen into a cupped hand. Fold over the grounded feed on landing.
        const vault = ease((u - f.runUp) / (1 - f.runUp))
        twist = .17 - .47*vault
        gaze = .43*4*vault*(1-vault)
        bank = -.19 + .26*vault
        pitch = -.06 - .24*vault - .18*v
        sink = .056 + .09*vault + .024*v
        arm(p, r, 7, .44 - .61*vault, .11 + .55*vault, 2.86 - 1.91*vault, -.71 + 1.08*vault)
        arm(p, r, 12, -.37 + .72*vault, .58 - .36*vault, 1.77 - .87*vault + .08*strain, -.71 + .64*vault, -.19)
        break
      }
    }
    // Lead with the eyes, then ribs and hips. Cues can wait through any
    // number of missed taps without rewinding the shoulders or feet.
    const chest = turn * .76 + twist + lean*.035
    const head = turn - chest
    const tilt = pitch + .036*breath
    swing(p, 1, 15, 0, 0, 1, tilt)
    swing(p, 4, 5, 0, 0, 1, gaze - .12 - .27*u + (f.stage < 4 ? .35 : .04)*v - tilt*.78)
    swing(p, 1, 15, 1, 0, 0, bank + lean*.026)
    swing(p, 4, 5, 1, 0, 0, -.54*bank)
    swing(p, 1, 15, 0, 1, 0, chest)
    swing(p, 4, 5, 0, 1, 0, head*.83)
    swing(p, 0, 0, 0, 1, 0, .33*turn + .18*twist)
    // Keep the lower of the two toes at its bind height.
    p.low = Math.min(r[19*3 + 1], r[23*3 + 1])
    p.x = reach + .006*lean
    p.y = r[1] - sink + .004*breath
    p.z = shift + Math.sign(k.swing)*.031*load + .005*lean
    const left = k.swing > 0
    const pivot = k.swing*.68*step, lift = .044*load
    plant(p, r, this.tmp, 16, left ? .081 : -.076, left ? .12+pivot : .12, left ? lift : 0)
    plant(p, r, this.tmp, 20, left ? -.076 : .081, left ? -.12 : pivot-.12, left ? 0 : lift)
    const t = Math.min(1, f.clock / 32)
    const weight = (ease(t) + t) * .5
    if (weight < 1) this.carry(p, weight)
    const angle = f.angle - half - this.yaw
    return this.yaw + Math.atan2(Math.sin(angle), Math.cos(angle))*weight
  }
}
