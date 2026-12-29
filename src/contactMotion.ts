import type { CombatEvent, HitZone } from './combat.ts'
import { impactTransfer, impactWeight, transfers, type Transfer } from './impactMotion.ts'
import { deliveryOf } from './meshyAction.ts'
import { transfer } from './woundTrack.ts'
import { electricRound } from './electric.ts'
import { swing, type Pose } from './motion.ts'
import { bladeContact } from './reaction.ts'

// Model-space axes on the shared rigs: X forward, Y up, Z right.
// Hold only scalar contact data. The combat event itself returns to a pool.
type Load = 'shaft' | 'scatter' | 'bullet' | 'edge' | 'other'
type Reflex = 'current' | 'arc' | 'cold' | 'heat' | 'wash' | 'drain' | 'plain'

function load(e: CombatEvent): Load {
  if (e.edge || bladeContact(e) || e.powerId === 'scythe' || e.powerId === 'blades') return 'edge'
  switch (deliveryOf(e)) {
    case 'shaft': return 'shaft'
    case 'scatter': return 'scatter'
    case 'bullet': return 'bullet'
    case 'blade': return 'edge'
    default: return 'other'
  }
}

// A short deltoid contraction followed by a slower, asymmetric release.
// The two sides of the chest are coupled instead of shaking each bone
// independently. All swing axes must be unit vectors to preserve limb length.
export function contract(p: Pose, time: number, weight: number, to: Float32Array) {
  const pulse = Math.cos(time * 38)
  const lock = (.73 + .27 * pulse) * weight
  swing(p, 2, 15, 0, 0, 1, .2 * lock)
  swing(p, 4, 5, 0, 0, 1, .21 * lock - .09 * weight * Math.sin(time * 38))
  for (let side = -1; side <= 1; side += 2) {
    const arm = side > 0 ? 12 : 7
    const length = to[side > 0 ? 3 : 2]
    const pull = lock * (1 + side * .14)
    if (length > .18) swing(p, arm, arm + 3, 1, 0, 0, side * .35 * pull)
    if (length > .37) swing(p, arm + 1, arm + 3, 0, 0, 1, .51 * pull)
    if (length > .67) swing(p, arm + 2, arm + 3, 0, 1, 0, side * .24 * lock)
    if (to[side > 0 ? 5 : 4] > .47) buckle(p, side, .11 * lock)
  }
}

// Fold at the knee while counter-rotating the ankle so a planted foot
// doesn't point through the ground. The live foot solver seats the sole.
function buckle(p: Pose, side: number, bend: number) {
  const thigh = side > 0 ? 20 : 16
  swing(p, thigh, thigh, 0, 0, 1, bend)
  swing(p, thigh + 1, thigh + 1, 0, 0, 1, -bend)
}

export class ContactMotion {
  load: Load = 'other'
  reflex: Reflex = 'plain'
  cut: CombatEvent['bladeCut']
  zone: HitZone = 'core'
  private section: CombatEvent['section']
  side = 1
  along = 0
  across = 0
  transfer = 1
  trace: Transfer = transfers[0]
  through = false
  channel = 0
  cluster = 0
  lag = .1
  node = 1

  read(e: CombatEvent, along: number, across: number, seed: number, distance = e.pelletTravel) {
    // A delayed collapse can reuse a rig that was just shot. Clear its
    // previous contact without imparting another impulse to the ragdoll.
    if (e.lingering) {
      this.load = 'other'
      this.reflex = e.element === 'fire' ? 'heat' : 'plain'
      this.zone = 'core'
      this.node = this.side = 1
      this.cut = this.section = undefined
      this.along = this.across = this.transfer = this.channel = this.cluster = 0
      this.through = false
      this.trace = impactTransfer(e)
      this.lag = this.trace.delay
      return
    }
    const length = Math.hypot(along, across) || 1
    this.along = along / length
    this.across = across / length
    this.side = e.eccentricity === 0 && (e.zone === 'arm' || e.zone === 'leg')
      ? 1 : Math.sign(e.eccentricity || -across || Math.cos(seed * 19)) || 1
    this.zone = e.zone
    this.section = e.section
    this.load = load(e)
    this.cut = this.load === 'edge' && !e.powerId && e.weapon === 'katana'
      ? e.bladeCut || (e.source === 'launch' ? 'rising' : undefined) : undefined
    this.trace = impactTransfer(e)
    this.reflex = e.affinity === 'water' ? 'wash' : e.affinity === 'siphon' ? 'drain'
      : electricRound(e) ? 'current' : e.element === 'electric' ? 'arc'
      : e.element === 'ice' ? 'cold' : e.element === 'fire' ? 'heat' : 'plain'
    this.through = !!e.perforated || e.exitX !== undefined
    this.transfer = transfer(e, distance) * impactWeight(e)
    this.channel = e.woundId ?? 0
    this.cluster = Math.min(1, Math.max(0, (Math.max(e.grouping ?? 1,e.strikeCount ?? 1) - 1) * .25))
    const scatter = e.scatter ?? 0
    this.lag = this.trace.delay + .032 * Math.sin(seed * 31 + scatter * 2)
    // Select the struck link, not always the same forearm/calf. If that
    // link has been cut, the parent receives the impulse at the stump.
    const right = this.side > 0
    const section = e.section
    if (e.zone === 'head') this.node = section === 'neck' ? 2 : 3
    else if (e.zone === 'core') this.node = section === 'pelvis' || section === 'abdomen' ? 0 : 1
    else if (e.zone === 'arm') {
      const link = section ? section === 'hand' ? 1 : section === 'upperArm' || section === 'shoulder' ? -1 : 0
        : scatter > .5 ? -1 : scatter < -.65 ? 1 : 0
      this.node = (right ? 8 : 5) + link
    } else {
      const link = section ? section === 'foot' ? 1 : section === 'hip' || section === 'thigh' ? -1 : 0
        : scatter > .35 ? -1 : scatter < -.7 ? 1 : 0
      this.node = (right ? 14 : 11) + link
    }
  }

  // Walk toward the socket, not toward the previous particle number.
  // The left hand immediately precedes the right shoulder in the ragdoll.
  attachedNode(mask: number) {
    let n = this.node
    while (n > 0 && !(mask & (1 << n))) {
      if (n === 10 || n === 13) return 0
      if (n === 4 || n === 7) n = 1
      else n--
    }
    return n
  }

  // The same captured fall may be picked for different weapons. A
  // broad volley tips the whole mass sooner, a single dart briefly pins it.
  get pace() {
    if (this.cut === 'stab') return .88
    if (this.cut === 'spin' || this.cut === 'plunge') return 1.12
    return this.load === 'scatter' ? .86 + .42 * this.transfer : this.load === 'shaft' ? .88 : 1
  }

  // Trade some of the broad captured flinch for the focused response.
  get base() {
    return this.reflex === 'cold' ? .24 : this.reflex === 'arc' ? .42
      : this.load === 'bullet' || this.reflex === 'current' ? .54 : this.load === 'other' ? .8 : .68
  }

  pose(p: Pose, u: number, weight: number, to: Float32Array, dying: boolean) {
    if (u <= 0 || u >= 1 || weight <= 0 || !this.transfer) return
    const side = this.side
    const arm = side > 0 ? 12 : 7, free = side > 0 ? 7 : 12
    const struck = to[side > 0 ? 3 : 2], other = to[side > 0 ? 2 : 3]
    const leg = to[side > 0 ? 5 : 4]
    const strength = weight * this.transfer * (.64 + .36 * this.trace.drive)
    // The impact reaches the nearest link before it pulls the trunk.
    const kick = strength * Math.sin(Math.PI * Math.sqrt(u)) * (1 - u)
    const delay = Math.max(0, (u - this.lag) / (1 - this.lag))
    const pull = strength * Math.sin(Math.PI * delay)
    const force = kick * (this.reflex === 'cold' ? .26 : 1)
    const twist = .52 * this.across - .48 * side * this.along + .21 * side * this.trace.turn
    if (this.zone === 'arm' && struck > .18) {
      swing(p, arm, arm + 3, 0, 0, 1, .43 * this.along * force)
      swing(p, arm, arm + 3, 1, 0, 0, -.38 * this.across * force)
    } else if (this.zone === 'leg' && leg > .47) {
      buckle(p, side, .34 * force)
    } else if (this.zone === 'head') {
      // A force below the jaw pushes the neck first. The skull lags
      // behind the displaced socket, then settles as the chest follows.
      if (this.section === 'neck') {
        const follow = pull * (this.reflex === 'cold' ? .26 : 1)
        swing(p, 4, 4, 0, 0, 1, -.22 * this.along * force)
        swing(p, 4, 4, 1, 0, 0, .21 * this.across * force)
        swing(p, 5, 5, 0, 0, 1, this.along * (.11 * force - .23 * follow))
        swing(p, 5, 5, 0, 1, 0, -.23 * twist * follow)
      } else if (this.section === 'horn') {
        // The off-centre lever turns the head; keep the neck's travel
        // smaller. A lateral blow rolls it in the direction of impact.
        swing(p, 4, 4, 0, 1, 0, -.16 * twist * force)
        swing(p, 5, 5, 0, 1, 0, (.25 * side * this.along - .2 * twist) * force)
        swing(p, 4, 5, 1, 0, 0, .19 * this.across * force)
        swing(p, 4, 5, 0, 0, 1, -.12 * this.along * force)
      } else {
        swing(p, 4, 5, 0, 1, 0, -.32 * twist * force)
        swing(p, 4, 5, 0, 0, 1, -.21 * this.along * force)
      }
    }
    if (this.reflex === 'wash' || this.reflex === 'drain') {
      // Water drives the shoulders away first. A siphon pulls them toward
      // the source instead. The hip follows after the support foot catches.
      const surge = this.reflex === 'wash' ? kick + .36 * pull : -.85 * pull
      swing(p, 1, 15, 0, 0, 1, -.28 * this.along * surge)
      swing(p, 2, 15, 1, 0, 0, .34 * this.across * surge)
      swing(p, 4, 5, 0, 1, 0, .29 * twist * pull)
      if (leg > .47) buckle(p, side, .27 * pull)
    }
    if (this.reflex === 'cold') {
      // Draw in and hold rather than following through.
      const hold = Math.min(1, u * 6, (1 - u) * 5) * strength
      swing(p, 3, 15, 0, 0, 1, -.12 * hold)
      if (struck > .37) swing(p, arm + 1, arm + 3, 0, 0, 1, .19 * hold)
      return
    }
    if (this.reflex === 'arc') {
      // Whole-body contraction is driven by the existing shock timer.
      swing(p, 4, 5, 0, 1, 0, side * .16 * force)
      return
    }
    if (this.load === 'scatter') {
      // Thorax driven back. The two arms trail it, then the knee yields.
      swing(p, 1, 15, 0, 0, 1, -.33 * this.along * kick)
      swing(p, 2, 15, 1, 0, 0, .35 * this.across * kick)
      if (struck > .18) swing(p, arm, arm + 3, 1, 0, 0, -side * .46 * kick)
      if (other > .18) swing(p, free, free + 3, 1, 0, 0, side * .32 * kick)
      if (leg > .47) buckle(p, side, .25 * pull)
      // A dense cluster folds around the first contact. Scattered pellets
      // catch the nearer elbow while most weight stays on the planted leg.
      const loose = Math.max(0, 1 - this.transfer)
      if (loose && struck > .37) swing(p, arm + 1, arm + 3, 0, 0, 1, .84 * loose * pull)
      if (this.cluster) swing(p, 2, 15, 0, 1, 0, -.26 * side * this.cluster * pull)
    } else if (this.load === 'shaft') {
      // Turn around the embedded shaft. Bring the opposite hand across
      // late, unless the head took the blow or the shaft passed through.
      swing(p, 2, 15, 0, 1, 0, -.46 * twist * (kick + .68 * pull))
      swing(p, 4, 5, 0, 0, 1, -.22 * pull)
      if (other > .5 && this.zone !== 'head' && !this.through) {
        swing(p, free, free + 3, 0, 0, 1, .67 * pull)
        swing(p, free + 1, free + 3, 0, 0, 1, .53 * pull)
        swing(p, free + 1, free + 3, 0, 1, 0, -side * .81 * pull)
      }
    } else if (this.load === 'bullet') {
      // Through shots carry momentum away and leave a brief counter-turn.
      // A repeated strike guards the same wound after the initial snap.
      const rebound = this.through ? .21 * pull : 0
      swing(p, 3, 15, 0, 1, 0, twist * (-.41 * kick + rebound))
      if (this.cluster) {
        const guard = this.cluster * pull
        swing(p, 2, 15, 1, 0, 0, -.19 * side * guard)
        if (struck > .37) swing(p, arm + 1, arm + 3, 0, 0, 1, .36 * guard)
      }
      swing(p, 4, 5, 0, 1, 0, .27 * twist * (kick - pull))
      if (struck > .18) swing(p, arm, arm + 3, 0, 0, 1, -.23 * kick)
    } else if (this.load === 'edge') {
      // Follow the blade through the struck side. The simulation owns
      // vertical travel, so the launch and plunge only shape the joints.
      if (this.cut === 'stab') {
        // A short stop at the point, then the ribs close over it.
        swing(p, 2, 15, 0, 0, 1, this.along * (.32 * pull - .16 * kick))
        swing(p, 2, 15, 1, 0, 0, this.across * (.18 * kick - .27 * pull))
        if (struck > .37) swing(p, arm + 1, arm + 3, 0, 0, 1, .52 * pull)
      } else if (this.cut === 'rising') {
        swing(p, 2, 15, 0, 0, 1, .29 * kick)
        swing(p, 4, 5, 0, 0, 1, .24 * kick - .18 * pull)
        if (struck > .18) swing(p, arm, arm + 3, 1, 0, 0, -side * .46 * pull)
      } else if (this.cut === 'plunge') {
        swing(p, 1, 15, 0, 0, 1, -.28 * kick)
        swing(p, 2, 15, 1, 0, 0, side * .24 * pull)
        if (leg > .47) buckle(p, side, .39 * kick)
      } else {
        const spin = this.cut === 'spin'
        const turn = spin ? .92 : this.cut === 'draw' ? .68 : .48
        swing(p, 2, 15, 0, 1, 0, -turn * twist * pull)
        swing(p, 4, 5, 0, 1, 0, .34 * twist * kick)
        if (spin && other > .18) swing(p, free, free + 3, 0, 1, 0, .51 * twist * pull)
        if (this.cut === 'crosscut') {
          swing(p, 3, 15, 1, 0, 0, side * (.28 * kick - .18 * pull))
          if (struck > .18) swing(p, arm, arm + 3, 0, 1, 0, side * .48 * kick)
        }
      }
    }
    if (this.reflex === 'current') {
      // A round discharges locally. A short second catch at the joint
      // never propagates to the other arm as a lightning spell would.
      const catchAt = kick * (.68 + .32 * Math.cos(u * 29))
      if (this.zone === 'leg') {
        if (leg > .47) buckle(p, side, .31 * catchAt)
      } else if (this.zone === 'head') swing(p, 4, 5, 1, 0, 0, side * .34 * catchAt)
      else if (struck > .37) swing(p, arm + 1, arm + 3, 0, 0, 1, .57 * catchAt)
      else swing(p, 3, 5, 1, 0, 0, side * .19 * catchAt)
    } else if (this.reflex === 'heat') {
      // Pull the scorched shoulder up and shield the face before release.
      swing(p, 3, 15, 1, 0, 0, -side * .24 * pull)
      swing(p, 4, 5, 0, 1, 0, side * .36 * pull)
      if (struck > .18) {
        swing(p, arm, arm + 3, 0, 0, 1, .67 * pull)
        swing(p, arm, arm + 3, 1, 0, 0, -side * .52 * pull)
      }
      if (other > .37) {
        swing(p, free, free + 3, 0, 0, 1, .46 * pull)
        swing(p, free + 1, free + 3, 0, 0, 1, .73 * pull)
      }
    }
    if (dying) {
      // Lose support on the wounded side as the physical solver takes over.
      const drop = pull * delay
      if (this.load === 'scatter') {
        // The entire shoulder girdle opens before the hands collapse.
        swing(p, 2, 15, 0, 0, 1, -.28 * this.along * pull)
        if (other > .18) swing(p, free, free + 3, 1, 0, 0, side * .52 * pull)
      } else if (this.cut === 'stab' || this.cut === 'plunge') {
        // The far leg gives way a beat after the wounded knee.
        if (to[side > 0 ? 4 : 5] > .47) buckle(p, -side, .41 * drop)
      } else if (this.load === 'bullet' && struck > .18) {
        swing(p, arm, arm + 3, 0, 0, 1, -.34 * pull)
      }
      if (leg > .47) buckle(p, side, .48 * drop)
      swing(p, 4, 5, 0, 0, 1, -.3 * drop)
    }
  }
}
