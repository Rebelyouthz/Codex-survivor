import type { CombatObjective, CombatSim, ElementId, Enemy, Player } from './combat.ts'
import { Footwork } from './bossFootwork.ts'
import { afterWarden, type KeeperMotion } from './afterWardens.ts'

// Both ground markers and simulation read the same locked volley, even
// when a hit changes the boss phase halfway through a wind-up.
export type Volley = {
  offsets: readonly number[]
  element: ElementId
  speed: number
  windup: number
  delay: number
  inward?: boolean
  /** Offset from the fixed cast axis. Both rays and live bolts start here. */
  flank?: number
  /** A reflected beam can point the weapon through one half of a radial cast. */
  aim?: number
  slam?: boolean
  /** Contact strength at the centre, fixed at the start of the wind-up. */
  macePeak?: number
  /** May borrow the charged structure if the fight is close enough. */
  relay?: boolean
  motion?: KeeperMotion
  cue?: string
}
export const BOSS_FAN = [-0.82, -0.59, -0.39, -0.17, 0, 0.17, 0.39, 0.59, 0.82] as const
const wheel = (turn: number) => Array.from({ length: 12 }, (_, i) => ((i + turn) * Math.PI) / 6)
const ring: Volley = { offsets: BOSS_FAN, element: 'electric', speed: 9.3, windup: 0.69, delay: 0.85 }
// Two missing stones open broad lanes beside the aimed bolt. The second
// pulse shifts those lanes and leaves the Warden planted for a counter.
const pulse = (turn: number, delay: number): Volley => ({
  offsets: Array.from({ length: 16 }, (_, i) => (i + turn) * Math.PI / 8).filter((_, i) => i !== 1 && i !== 15),
  element: 'electric',
  speed: 7.2,
  windup: 0.72,
  delay,
})
const ringOpening = [pulse(0, 0.46), pulse(0.5, 1.48)]
// Even at sword range (1.66 m) each inner bolt clears Liv's centre by
// 1.66 sin(.4) = 0.65 m, more than the two collision radii combined.
const ringSplit: Volley = { ...ring, offsets: [-1, -0.8, -0.6, -0.4, 0.4, 0.6, 0.8, 1], delay: 1.2 }
const prism = (turn: number, delay: number): Volley => ({
  offsets: [-0.36, -0.18, 0, 0.18, 0.36].map((offset) => offset + turn),
  element: 'fire',
  speed: 8.8,
  windup: 0.52,
  delay,
})
const snow = (turn: number, inward = false): Volley => ({
  offsets: wheel(turn),
  element: 'ice',
  speed: inward ? 6 : 7,
  windup: inward ? 0.94 : 0.62,
  delay: inward ? 0.55 : 0.68,
  inward,
})
export const convergenceRadius = 13
export const wardenReach = 14
export const wardenBoltRadius = 0.18
const prismOpening = [prism(-0.2, 0.72), prism(0.2, 1.3)]
const prismEcho = [prism(-0.36, 0.18), prism(0, 0.18), prism(0.36, 1.1)]
// Keep the total beat length, with a shorter return and space for a riposte.
const curatorOpening = [{ ...snow(0), delay: 0.33 }, { ...snow(0.5), delay: 1.03 }]
const curatorCollapse = [snow(0), snow(0.5, true), snow(0.25), snow(0.75, true)]
// The last stand uses the existing projectile pool and warning budget.
export const maceRadius = 2.15
export const maceCore = .9
// The flat face of the head takes the full blow. Walking part of the way
// out already helps. At the lip only the original shock remains.
export function maceForce(plan: Volley, distance: number) {
  if (distance > maceRadius) return 0
  if (!plan.macePeak) return 1
  const u = Math.max(0, (distance - maceCore) / (maceRadius - maceCore))
  return 1 + (plan.macePeak - 1) * (1 - u * u * (3 - 2 * u))
}
const hammer: Volley = { offsets: [], element: 'electric', speed: 0, windup: 1.14, delay: 1.48, slam: true, macePeak: 2 }
const mirror = (sign: number): Volley => ({
  ...prism(-sign * 0.53, sign > 0 ? 0.38 : 1.56),
  flank: 3.2 * sign,
  windup: 0.81,
})
// Two diametrically opposed, uninterrupted escape corridors through the ice.
// The next pair turns the corridors, never during an announced attack.
const corridor = (turn: number, inward: boolean): Volley => ({
  ...snow(turn, inward),
  offsets: wheel(turn).filter((_, i) => i % 6 !== 0),
  speed: inward ? 7.4 : 7,
  windup: inward ? 0.94 : 0.76,
  delay: inward ? 0.35 : 1.52,
})
const stands = [
  [hammer, ringSplit],
  [mirror(1), mirror(-1)],
  [corridor(0, true), corridor(0, false), corridor(0.5, true), corridor(0.5, false)],
]

// A second phrase replaces a repeat. The first demonstration, attack
// budget and 5% execution remain intact. No dice rolls in the combat loop.
const stepHammer: Volley = { ...hammer, motion: 'slam', windup: 1.02, delay: .44, macePeak: 1.6,
  cue: 'Mace · Step aside, then dodge bolts' }
const crownStep: Volley = { ...stepHammer, macePeak: 2, cue: 'Heavy mace · Step out, then dodge' }
const longStroke: Volley = { ...ring, offsets: [-.45,-.22,0,.22,.45], motion: 'chop',
  windup: .66, delay: .4, cue: 'Long stroke · Cut across' }
const fulcrum: Volley = { ...ring, offsets: [-.93,-.62,-.31,0,.31,.62,.93], motion: 'swing',
  windup: .74, delay: 1.53, relay: true, cue: 'Arc · Slip between bolts' }
const refract = (side: number, count: 2 | 3): Volley[] => [
  { ...prism(-side*.48,.24), flank: side*2.85, windup:.71, motion:'cut',
    cue: 'Fire 1/' + count + ' · Pass the near wing' } as Volley,
  ...(count === 3 ? [{ ...prism(0,.27), windup:.68, motion:'cast' as const, relay:true,
    cue:'Fire 2/3 · Dodge the centre' }] : []),
  { ...prism(side*.52,1.56), flank:-side*2.85, windup:.66, motion:'slash',
    cue: 'Fire ' + count + '/' + count + ' · Cross behind' },
]
const glassReply = [refract(1,2),refract(-1,2)]
const glassTrio = [refract(1,3),refract(-1,3)]
const frostReply: Volley[] = [
  { ...corridor(0,true), motion:'howl', relay:true, windup:1.04, delay:.37,
    cue:'Ice closes · Take a wide lane' },
  { ...corridor(0,false), motion:'swing', relay:true, windup:.81, delay:1.47,
    cue:'Ice opens · Hold that lane' },
]

export function lockedVolley(stage: number, late: boolean, index: number): Volley | undefined {
  // The host of the last map fights by rules of his own (host.ts).
  if (stage === 4) return undefined
  if (stage === 1) return late ? (index % 2 ? ringSplit : ring) : ringOpening[index % 2]
  const sequence = stage === 2 ? (late ? prismEcho : prismOpening) : late ? curatorCollapse : curatorOpening
  return sequence[index % sequence.length]
}

const clamp = (x: number, max: number) => Math.max(-max, Math.min(max, x))

/** One instance per campaign Warden. No input reads or draws from the run's dice. */
export class Warden {
  private stage: number
  private trail = new Footwork()
  private axis = 0
  private sweep = 1
  lastStand = false
  private strideX = 0
  private strideY = 0
  private fromX = 0
  private fromY = 0
  impactX = 0
  impactY = 0
  private vx = 0
  private vy = 0
  private lastCast?: Volley
  private clearAfter = 0
  private inRift = false
  private answered = false

  private readonly keeper: ReturnType<typeof afterWarden>
  private clearTick = -Infinity
  private releaseX = 0
  private releaseY = 0
  private catchingUp = false
  private readonly stone = { x: 0, y: 0 }
  /** Snapshot of the caster for this channel. Moving Liv or the landmark
   * after the signal cannot drag the ray, hit or counter timing. */
  channel?: Readonly<{ x: number; y: number }>
  /** Heading in the actor's X/Z frame, independent of the locked firing axis. */
  shoulder?: number

  constructor(stage: number, afterIndex?: number) {
    this.keeper = afterWarden(afterIndex, stage)
    this.stage = stage
  }

  /** Rotate the original spawn around Liv instead of clipping the Warden
   * onto her at the boundary. Keep room to slip around either shoulder. */
  enter(
    e: Enemy, p: Player, radius: number, distance: number, angle: number,
    open?: (x: number, y: number, room: number) => boolean,
  ) {
    const edge = radius - e.radius - 2 * p.radius
    let found = false
    for (let i = 0; i < 16; i++) {
      const a = angle + (i % 2 ? i + 1 : -i) * Math.PI / 16
      const x = p.x + Math.cos(a) * distance, y = p.y + Math.sin(a) * distance
      if (x * x + y * y > edge * edge) continue
      // In an overgrown room favour an in-bounds spawn even if every spot is occupied.
      const clear = !open || open(x, y, e.radius)
      if (!found || clear) {
        e.x = x
        e.y = y
        found = true
      }
      if (clear) break
    }
  }

  /** A dash can cross the body. Walking under the projectile origins
   * cannot make Liv permanently immune to an entire wheel of shots. */
  separate(e: Enemy, p: Player, radius: number, dashing: boolean) {
    const edge = radius - e.radius - 2 * p.radius
    if (e.x * e.x + e.y * e.y > edge * edge) {
      const scale = edge / Math.hypot(e.x, e.y)
      e.x *= scale
      e.y *= scale
    }
    if (dashing) return
    const dx = p.x - e.x, dy = p.y - e.y, min = e.radius + p.radius
    if (dx * dx + dy * dy >= min * min) return
    const d = Math.hypot(dx, dy)
    const x = d ? dx / d : -p.aimX, y = d ? dy / d : -p.aimY
    p.x = e.x + x * min
    p.y = e.y + (x || y ? y : 1) * min
  }

  private phase(e: Enemy) {
    return this.lastStand ? 2 : e.secondPhase ? 1 : 0
  }

  private beat(e: Enemy) {
    if (this.keeper) return (e.volleyIndex ?? 0) % this.keeper.phrases[this.phase(e)].forward.length
    return (e.volleyIndex ?? 0) % (this.stage === 2 && e.secondPhase && !this.lastStand ? 3 : 2)
  }

  /** A keeper can switch hands faster than the standard recovery. Let
   * the existing rig release this take before it selects a new one. */
  get gestureRecovery() {
    return this.lastCast?.motion ? this.lastCast.delay : undefined
  }

  private recovering(e: Enemy) {
    // Crossing a health threshold resets the phrase index. It must not
    // erase an earned reply to the volley already in flight.
    return (this.lastCast?.delay ?? 0) >= 1 && e.attackTimer > 0
  }

  /** A stagger still lands visually, but cannot drag a painted firing lane
   * across Liv or pull apart a sweep between its individual casts. */
  planted(e: Enemy) {
    return !!e.volley || ((!!this.keeper || this.stage !== 1) && this.beat(e) !== 0)
  }

  canCounter(e: Enemy) {
    if (!this.lastCast || e.volley || !this.recovering(e)) return false
    const window = this.lastCast.delay - this.clearAfter
    // At long range the remaining window can be shorter than a single tap.
    return window >= 0.4 && e.attackTimer <= window
  }

  /** A direct blow can turn each recovery into one riposte. Status ticks,
   * automatic attacks and additional pellets cannot take the opportunity. */
  opportunity(e: Enemy) {
    return !this.inRift && !this.answered && this.canCounter(e)
  }

  answer(e: Enemy) {
    if (!this.opportunity(e)) return false
    this.answered = true
    return true
  }

  hint(e: Enemy): string {
    if (this.inRift) return 'Rift · Leave the circle'
    // Keep the advice on the announced attack all the way through a phase break.
    const cast = e.volley ?? (e.attackTimer > 0 ? this.lastCast : undefined)
    if (this.canCounter(e)) return this.answered ? 'Counter landed · Keep moving' : openings[Math.min(this.stage, 3) - 1]
    if (this.keeper) return cast?.cue ?? this.keeper.hints[this.phase(e)]
    if (cast?.cue) return this.channel ? 'Relay · ' + cast.cue : cast.cue
    if (this.lastStand) return lastStandHint(e, this.stage, cast)
    if (!cast) return wardenHints[this.stage - 1][Number(!!e.secondPhase)]
    if (this.stage === 1) {
      if (cast === ringSplit) return 'Split fan · Take the centre'
      if (cast === ring) return 'Fan · Reverse or dash past'
      return cast === ringOpening[0] ? 'Pulse 1/2 · Find the wide gap' : 'Pulse 2/2 · Shift with the gap'
    }
    if (this.stage === 2) {
      if (cast === prismEcho[0]) return 'Fire 1/3 · Flank the Prism'
      if (cast === prismEcho[1]) return 'Fire 2/3 · Stay behind'
      if (cast === prismEcho[2]) return 'Fire 3/3 · Watch the last ray'
      return cast === prismOpening[0] ? 'Fire 1/2 · Cross behind' : 'Fire 2/2 · Watch the far side'
    }
    if (cast === curatorOpening[0]) return 'Ice 1/2 · Step between spokes'
    if (cast === curatorOpening[1]) return 'Ice 2/2 · Find the new gap'
    return cast.inward ? 'Ice returns · Change lanes' : 'Ice out · Watch for the return'
  }

  // Circle at a fixed hand, change sides on each approach, cut across a
  // sustained orbit, or back away from it. Never read a future input.
  private course(e: Enemy, across: number) {
    const keeper = this.keeper!
    const { orbit } = keeper
    // The insect cuts across Liv's last lane, the collector banks away
    // with his weight and the weaver reverses at the end of each pass.
    if (keeper.footwork === 'pincer') return this.sweep * orbit * Math.min(1, e.attackTimer * 2.4)
    if (keeper.footwork === 'bank') return orbit * (.42 + .58 * Math.min(1, e.attackTimer * 1.91))
    if (keeper.footwork === 'shuttle') return this.sweep * orbit * clamp(6 * e.attackTimer - 1.83, 1)
    if (keeper.footwork === 'circle') return orbit
    if (keeper.footwork === 'tack') {
      const n = keeper.phrases[this.phase(e)].forward.length
      return Math.floor((e.volleyIndex ?? 0) / n) % 2 ? -orbit : orbit
    }
    const turn = clamp(across * .23, 1)
    return Math.abs(turn) < .14 ? orbit * .4 : Math.abs(orbit) * (keeper.footwork === 'cutoff' ? turn : -turn)
  }

  /** Return control to the shared cast timer only while a shot is committed. */
  step(e: Enemy, p: Player, tick: number, slow: number, rift: CombatSim['rift'], relay?: CombatObjective) {
    this.inRift = !!rift && Math.hypot(p.x - rift.x, p.y - rift.y) < rift.radius
    this.trail.watch(p, tick)
    if (e.telegraph > 0) {
      if (e.volley?.slam) {
        // Plant before bringing the mace down. Never steer towards the player again.
        const u = Math.min(1, (1 - e.telegraph / e.volley.windup) / 0.73)
        const step = u * u * (3 - 2 * u)
        e.x = this.fromX + this.strideX * step
        e.y = this.fromY + this.strideY * step
      } else if (e.volley && (e.volley.motion || e.volley.delay >= 1) && e.telegraph <= 1 / 60) {
        // Do not call for a counter on the frame the bolts leave the staff.
        // In the final ice pair the returning spokes are still converging.
        const flank = e.volley.flank ?? 0
        const origin = this.channel ?? e
        this.releaseX = origin.x - e.chargeY! * flank
        this.releaseY = origin.y + e.chargeX! * flank
        const distance = Math.hypot(p.x - this.releaseX, p.y - this.releaseY)
        const travel = (distance + p.radius + wardenBoltRadius - e.radius) / e.volley.speed
        if (e.volley.motion) {
          // A returning wave lives until it reaches the caster. An earlier
          // return can still be in the lane when the outgoing follow-up fires.
          const seconds = e.volley.inward ? (convergenceRadius - e.radius) / e.volley.speed : travel
          this.clearTick = Math.max(this.clearTick, tick + Math.ceil(seconds * 60))
          this.clearAfter = (this.clearTick - tick) / 60
        } else this.clearAfter = Math.max(this.stage === 3 && this.lastStand ? 0.5 : 0, travel)
      }
      return false
    }
    const previous = this.lastCast
    if (previous) {
      // Hold the arm through release, not a snap towards Liv in the
      // brief link between two opposing shots from a fixed bearing.
      const spent = previous.delay - e.attackTimer
      if (spent >= .22 && previous.delay >= 1) this.shoulder = undefined
      if (!previous.slam && !previous.inward && this.canCounter(e) && !this.answered) {
        // The player can run outwards during flight. Wait for the bolts
        // to clear her *current* radius about the real muzzle, including
        // the off-centre gates, before inviting a counter.
        const x = p.x - this.releaseX, y = p.y - this.releaseY
        const safe = e.radius + previous.speed * spent - p.radius - wardenBoltRadius
        if (x * x + y * y >= safe * safe) this.clearAfter = spent + 1 / 60
      }
    }
    const dx = p.x - e.x, dy = p.y - e.y
    const d = Math.hypot(dx, dy)
    const x = d > 0.001 ? dx / d : 1, y = d > 0.001 ? dy / d : 0
    const across = x * this.trail.vy - y * this.trail.vx
    const late = e.health <= e.maxHealth * 0.5
    if (late && !e.secondPhase) {
      e.secondPhase = true
      e.volleyIndex = 0
    }
    if (!this.lastStand && e.health <= e.maxHealth * 0.25) {
      this.lastStand = true
      e.volleyIndex = 0
    }
    const index = e.volleyIndex ?? 0
    const beat = this.beat(e)
    const closing = this.lastStand && this.stage === 1 && !beat
    // Never break a committed pair because Liv slipped beyond the outer rim.
    const committed = beat !== 0 && (!!this.keeper || this.lastStand || this.stage !== 1)
    // A continuous outer orbit used to outrun every approach. Only
    // pursue after the phrase is over. Coast into range before raising
    // the next mark, so crossing 13 m repeatedly cannot stutter the gait.
    if (this.keeper && !committed) this.catchingUp = d >= (this.catchingUp ? 9.8 : 13)
    if (e.attackTimer > 0 || ((d >= 13 || this.catchingUp) && !committed)) {
      if (committed || (this.recovering(e) && e.attackTimer > (this.keeper ? .57 : .27))) return true
      const range = this.keeper?.range ?? (this.stage === 1 ? 3.8 : this.stage === 2 ? 6.4 : 5)
      const chase = clamp((d - range) * 1.4, 1)
      const flank = this.keeper ? (this.catchingUp ? clamp(across * .066, .38) : this.course(e, across)) :
        this.stage === 2 ? -this.sweep * 0.76 : this.stage === 1 ? clamp(across * 0.17, 0.68) : 0
      const pace = this.keeper?.pace ?? (this.stage === 2 ? 3.15 : this.stage === 1 ? 2.85 : 2.25)
      const brake = d >= 13 || this.catchingUp ? 1 : Math.min(1, e.attackTimer * 5)
      const stride = this.catchingUp ? 5.18 + .52 * pace : pace
      const speed = stride * slow * brake / Math.max(1, Math.hypot(chase, flank))
      this.shoulder = undefined
      this.vx += ((x * chase - y * flank) * speed - this.vx) * 0.16
      this.vy += ((y * chase + x * flank) * speed - this.vy) * 0.16
      e.x += this.vx / 60
      e.y += this.vy / 60
      return true
    }

    this.vx = this.vy = 0
    const bearing = Math.atan2(y, x)
    let angle = bearing
    let plan: Volley
    if (this.keeper) {
      const call = this.keeper.phrases[this.phase(e)]
      // A repeated phrase can have a different answer. Its handedness
      // and bearing are still chosen once, before the first warning.
      const repeat = Math.floor(index / call.forward.length) % 2
      const series = repeat && call.reply ? call.reply : call
      // Reflect the entire figure together, including the lateral launch
      // points. Both signs are already compiled. No arrays in the tick loop.
      if (!beat) {
        this.sweep = Math.abs(across) > .82 ? Math.sign(across) :
          (repeat ? -1 : 1) * Math.sign(this.keeper.orbit)
        // Longer flight warrants a wider lead against sustained orbits.
        // Leave melee footwork alone. One reversal beats the entire read.
        const outer = Math.max(0, Math.min(1, (d - 7.5) * .5))
        const lead = clamp(Math.atan2(across * (this.keeper.lead + 1.24 * outer), Math.max(4, d)), .34 + .26 * outer)
        this.axis = bearing + (series.forward[0].slam && d <= 7.4 ? 0 : lead)
      }
      plan = (this.sweep < 0 ? series.reverse : series.forward)[beat]
      if (plan.slam && d > 7.4) plan = this.keeper.distant!
    } else {
      const series = stands[this.stage - 1]
      // Beyond a safe stride, answer kiting with the aimed fan, never a teleport.
      plan = closing && d > 7.4 ? ring : this.lastStand ? series[index % series.length] : lockedVolley(this.stage, late, index)!
      const size = this.stage === 2 && late && !this.lastStand ? 3 : 2
      const length = this.stage === 3 && late ? 4 : size
      if (Math.floor(index / length) % 2) {
        if (this.stage === 1) plan = beat ? fulcrum : d > 7.4 ? longStroke : this.lastStand ? crownStep : stepHammer
        else if (this.stage === 2) {
          if (!beat) this.sweep = across < -.8 ? -1 : 1
          plan = (size === 3 ? glassTrio : glassReply)[this.sweep < 0 ? 1 : 0][beat]
        } else plan = frostReply[beat]
      }
    }
    // A close relay would put a bolt inside Liv. In that case cast from
    // the body instead. Both halves of an ice wheel keep the same pivot.
    if (!(plan.relay && this.stage === 3 && beat)) {
      this.channel = undefined
      if (plan.relay && relay?.complete && Math.hypot(relay.x-e.x,relay.y-e.y) <= 12) {
        const reach = Math.hypot(p.x-relay.x,p.y-relay.y)
        if (reach >= 3.2 && reach <= 10.5) {
          this.stone.x = relay.x
          this.stone.y = relay.y
          this.channel = this.stone
        }
      }
    }
    if (plan.slam) {
      const travel = Math.max(0, d - 2.2)
      this.fromX = e.x
      this.fromY = e.y
      this.strideX = x * travel
      this.strideY = y * travel
      this.impactX = e.x + x * (travel + 2.2)
      this.impactY = e.y + y * (travel + 2.2)
    } else if (this.keeper) {
      angle = this.axis
    } else if (this.channel) {
      angle = Math.atan2(p.y-this.channel.y, p.x-this.channel.x)
      if (this.stage === 3) {
        if (!beat) this.axis = angle + Math.PI / 6
        angle = this.axis
      }
    } else if (this.stage === 1) {
      // Lead a sustained orbit. A reversal after the flash beats the read.
      angle += clamp(Math.atan2(across * (late ? 0.7 : 0.42), Math.max(3, d)), 0.52)
    } else if (this.stage === 2) {
      if (!beat) {
        this.sweep = across < -0.8 ? -1 : 1
        this.axis = bearing + clamp(Math.atan2(across * 0.5, Math.max(4, d)), 0.4)
      }
      // Mirror all facets as a unit. Running behind it beats the whole cast.
      const centre = plan.offsets[2]!
      angle = plan.flank ? this.axis : this.axis + (this.sweep - 1) * centre
    } else {
      // Ice comes back through the gaps left by the preceding spokes.
      if (!beat) this.axis = plan.relay ? bearing + Math.PI/6 : this.lastStand
        ? bearing + (index % 4 === 0 ? Math.PI / 6 : 0)
        : bearing + clamp(Math.atan2(across * 0.34, Math.max(3, d)), 0.23)
      angle = this.axis
    }
    this.shoulder = undefined
    if (this.channel) {
      this.shoulder = Math.atan2(this.channel.x - e.x, this.channel.y - e.y)
    } else if (plan.motion) {
      // A sweep is cast through the centre of its fan. Radial and
      // converging wheels keep the original open shoulder.
      let left = Infinity, right = -Infinity
      for (const n of plan.offsets) {
        left = Math.min(left, n)
        right = Math.max(right, n)
      }
      const turn = plan.aim ?? (!plan.slam && right - left < Math.PI ? (left + right) * .5 : 0)
      this.shoulder = Math.PI / 2 - angle - turn
    }
    this.answered = false
    this.lastCast = e.volley = plan
    this.clearAfter = plan.slam ? 0 : Infinity
    e.chargeX = Math.cos(angle)
    e.chargeY = Math.sin(angle)
    e.warningDuration = e.telegraph = plan.windup
    return true
  }
}

export function lastStandHint(e: Enemy, stage: number, cast = e.volley) {
  if (e.warden?.canCounter(e)) return 'Recovering · Strike now'
  if (cast === ringSplit) return 'Split fan · Take the centre'
  if (stage === 1) return cast?.slam ? 'Sidestep the mace or parry' : 'Move between the bolts'
  if (stage === 2) return 'Crossfire · Cut behind the Prism'
  return 'Hold the wide lane for both waves'
}

const openings = ['Strike now · Regain guard', 'Strike now · Steal charge', 'Strike now · Reset dash'] as const
export const wardenNames = ['Ring Warden', 'The Prism', 'The Curator', 'Bockfot, Host of Blåkulla'] as const
export const wardenHints = [
  ['Two pulses · Follow the wide gaps.', 'Phase II · Reverse as the fan lights up.'],
  ['Cross behind the fire sweep.', 'Phase II · Three sweeps, then strike.'],
  ['Step between the ice spokes.', 'Phase II · Ice returns through the gaps.'],
  ['Count his knocks.', 'Four knocks · Stand in the open door.', 'Two doors close · Find the last open door.'],
]
