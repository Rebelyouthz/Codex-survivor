import type { CombatEvent, HitZone } from './combat.ts'
import { directWeapon, impactTransfer, impactWeight, plainCutStep, transfers, type Transfer } from './impactMotion.ts'
import { deliveryOf } from './meshyAction.ts'
import { transfer } from './woundTrack.ts'
import { electricRound } from './electric.ts'
import { spin, swing, type Pose, type Skeleton } from './motion.ts'
import { bladeContact, reaction } from './reaction.ts'
import { impulsePath } from './impulsePath.ts'

// Model-space axes on the shared rigs: X forward, Y up, Z right.
// Hold only scalar contact data. The combat event itself returns to a pool.
type Load = 'shaft' | 'scatter' | 'bullet' | 'edge' | 'other'
type Reflex = 'current' | 'arc' | 'cold' | 'heat' | 'wash' | 'drain' | 'toxin' | 'bleed' | 'hex' | 'plain'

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

// An elbow firing a bow and a hanging elbow close on different axes.
// The shared Meshy palette already holds model-space rotations. Read just
// the two live links in the bind of this body, before the one skin solve.
const links = new Float32Array(6)
function fold(p: Pose, rig: Skeleton | undefined, root: number, bend: number) {
  const knee = root >= 16
  let x = 0, y = 0, z = knee ? -1 : 1
  if (rig) {
    const { rest } = rig
    for (let k=0; k<=1; k++) {
      const o = 3*(root+k)
      spin(p.q,4*(root+k),rest[o+3]-rest[o],rest[o+4]-rest[o+1],rest[o+5]-rest[o+2],links,3*k)
    }
    const a=links[0], b=links[1], c=links[2], d=links[3], e=links[4], f=links[5]
    const nx=b*f-c*e, ny=c*d-a*f, nz=a*e-b*d
    const cross = nx*nx+ny*ny+nz*nz
    const dot = a*d+b*e+c*f
    const lengths = Math.sqrt(cross+dot*dot)
    if (!cross || !lengths) return
    // Spend only the remaining bend. Ease through zero at full extension
    // so the normal cannot snap across when a captured limb straightens.
    const cosine = dot / lengths
    const scale = Math.sqrt(cross)
    const room = bend > 0 ? cosine+.85 : .99-cosine
    if (room <= 0) return
    // Ease toward the joint limit instead of stopping on a flat frame.
    bend *= room / Math.sqrt(room*room + bend*bend) * Math.min(1,4*scale/lengths)
    x = nx/scale
    y = ny/scale
    z = nz/scale
  }
  if (knee) {
    // Split the fold about the knee, keeping the boot level.
    swing(p,root,root,x,y,z,-.5*bend)
    swing(p,root+1,root+1,x,y,z,.5*bend)
  } else swing(p,root+1,root+3,x,y,z,bend)
}

// Resolve the total load once per hinge. A shotgun strike, a knee folding
// in the fall and a discharge can all occur during the same sample.
function flex(p: Pose, rig: Skeleton | undefined, arm: number, elbow: number, knee: number, otherElbow: number, otherKnee: number) {
  if (elbow) fold(p,rig,arm,elbow)
  if (knee) fold(p,rig,arm === 12 ? 20 : 16,knee)
  if (otherElbow) fold(p,rig,19-arm,otherElbow)
  if (otherKnee) fold(p,rig,arm === 12 ? 16 : 20,otherKnee)
}

export function contactSide(e: CombatEvent, across: number, seed: number) {
  return e.eccentricity === 0 && (e.zone === 'arm' || e.zone === 'leg')
    ? 1 : Math.sign(e.eccentricity || -across || Math.cos(seed * 19)) || 1
}

// While an imported take is locked, a second shot can still reach a
// different joint. Four spring pairs per live slot, never a second take.
export class JointCarry {
  private readonly q = new Float32Array(8)
  private left = 0

  get active() { return this.left > 0 }
  elbow(side: number) { return this.q[side < 0 ? 0 : 2] }
  knee(side: number) { return this.q[side < 0 ? 4 : 6] }
  clear() {
    this.q.fill(0)
    this.left = 0
  }

  kick(e: CombatEvent, side: number, force: number) {
    const index = (e.zone === 'arm' ? 1 : 5) + (side < 0 ? 0 : 2)
    const hinge = e.section === 'elbow' || e.section === 'knee'
    const push = force * impactWeight(e) * (hinge ? 27 : 17) * (e.primed ? 1.24 : 1)
    this.q[index] = Math.min(32,this.q[index] + push)
    this.left = .4
  }

  step(dt: number) {
    if (dt <= 0) return
    this.left -= dt
    if (this.left <= 0) return this.clear()
    // Closed-form critical damping keeps a volley independent of redraws.
    const q = this.q, decay = Math.exp(-26*dt)
    for (let i=0;i<8;i+=2) {
      const t = (q[i+1]+26*q[i])*dt
      q[i] = (q[i]+t)*decay
      q[i+1] = (q[i+1]-26*t)*decay
    }
  }
}

export class ContactMotion {
  load: Load = 'other'
  reflex: Reflex = 'plain'
  cut: CombatEvent['bladeCut']
  path: ReturnType<typeof impulsePath> = 'local'
  private onset = 1
  private settle = 1
  private jacket: CombatEvent['round']
  private stroke = 0
  private catch: 'barb' | 'blast' | 'fork' | 'wing' | 'salt' | undefined
  zone: HitZone = 'core'
  private section: CombatEvent['section']
  private point = .5
  private strain = 0
  private primed = false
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
    this.stroke = plainCutStep(e)
    const weapon = directWeapon(e)
    this.path = impulsePath(e, weapon)
    this.onset = this.settle = 1
    this.jacket = undefined
    this.catch = e.lingering ? undefined : e.powerId === 'stormheron' ? 'wing' : e.powerId === 'saltspire' ? 'salt' :
      weapon === 'arcfork' ? 'fork' : !e.openedPayload ? undefined :
      weapon === 'thornjack' ? 'barb' : weapon === 'sunjaw' ? 'blast' : undefined
    // A delayed collapse can reuse a rig that was just shot. Clear its
    // previous contact without imparting another impulse to the ragdoll.
    if (e.lingering) {
      this.load = 'other'
      this.reflex = e.element === 'fire' ? 'heat' : 'plain'
      this.zone = 'core'
      this.node = this.side = 1
      this.cut = this.section = undefined
      this.point = .5
      this.strain = 0
      this.primed = false
      this.along = this.across = this.transfer = this.channel = this.cluster = 0
      this.through = false
      this.trace = impactTransfer(e)
      this.lag = this.trace.delay
      return
    }
    const length = Math.hypot(along, across) || 1
    this.along = along / length
    this.across = across / length
    this.side = contactSide(e,across,seed)
    this.zone = e.zone
    this.section = e.section
    this.point = e.limbPoint ?? .5
    this.strain = Math.min(1, (e.tissue ?? e.trauma ?? 0)*3.2)
    this.primed = !!e.primed
    this.load = load(e)
    this.cut = this.load === 'edge' && !e.powerId && e.weapon === 'katana'
      ? e.bladeCut || (e.source === 'launch' ? 'rising' : undefined) : undefined
    this.trace = impactTransfer(e)
    this.reflex = e.affinity === 'water' ? 'wash' : e.affinity === 'siphon' ? 'drain'
      : electricRound(e) ? 'current' : e.element === 'electric' ? 'arc'
      : e.element === 'ice' ? 'cold' : e.element === 'fire' ? 'heat'
      : e.element === 'poison' ? 'toxin' : e.affinity === 'bleed' ? 'bleed' : e.affinity === 'hex' ? 'hex' : 'plain'
    this.through = !!e.perforated || e.exitX !== undefined
    this.transfer = transfer(e, distance) * impactWeight(e)
    this.channel = e.woundId ?? 0
    this.cluster = Math.min(1, Math.max(0, (Math.max(e.grouping ?? 1,e.strikeCount ?? 1) - 1) * .25))
    const scatter = e.scatter ?? 0
    this.lag = this.trace.delay + .032 * Math.sin(seed * 31 + scatter * 2)
    // Reuse the same authored impulse as the camera and the ragdoll. A
    // needle checks a link quickly. A heavy head carries the load through
    // the torso for longer. Do not copy the held gun into a secondary hit.
    if (weapon || e.powerId || this.path !== 'local') {
      const r = reaction(e)
      this.onset = .65 + .29 * r.force + .02 * Math.abs(r.velocity)
      this.settle = .62 + .91 * r.recovery + .044 * r.turn
      this.lag *= 1.26 - .62 * r.recovery - .024 * Math.abs(r.velocity)
    }
    if (weapon && (this.load === 'bullet' || this.load === 'scatter')) this.jacket = e.round
    if (this.primed) this.lag *= .78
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
    if (this.stroke === 6) return 1.09
    if (this.stroke === 7) return .93
    return this.load === 'scatter' ? .86 + .42 * this.transfer : this.load === 'shaft' ? .88 : 1
  }

  // Trade some of the broad captured flinch for the focused response.
  get base() {
    return this.reflex === 'cold' ? .24 : this.reflex === 'arc' ? .42
      : this.load === 'bullet' || this.reflex === 'current' ? .54 : this.load === 'other' ? .8 : .68
  }

  pose(p: Pose, u: number, weight: number, to: Float32Array, dying: boolean, rig?: Skeleton, carry?: JointCarry) {
    if (u <= 0 || u >= 1 || weight <= 0 || !this.transfer) return
    const side = this.side
    const arm = side > 0 ? 12 : 7, free = side > 0 ? 7 : 12
    const struck = to[side > 0 ? 3 : 2], other = to[side > 0 ? 2 : 3]
    const leg = to[side > 0 ? 5 : 4]
    // Keep motion responsive even on a max-rank, point-blank volley.
    // The remaining energy drives the spring and ragdoll, not unlimited
    // extra rotation at the shoulder or cervical spine.
    const raw = weight * this.transfer * (.64 + .36 * this.trace.drive)
    const excess = Math.max(0, raw - 1.1)
    const strength = excess ? 1.1 + excess / (1 + 2.5 * excess) : raw
    // The impact reaches the nearest link before it pulls the trunk.
    // A locked round accelerates the initial snap, not the whole fall.
    const kick = strength * this.onset * Math.sin(Math.PI * Math.sqrt(u)) * (1 - u) * (this.primed ? 1.24 : 1)
    const delay = Math.max(0, (u - this.lag) / (1 - this.lag))
    const pull = strength * this.settle * Math.sin(Math.PI * delay)
    const warm = this.reflex === 'cold' ? .26 : 1
    const force = kick * warm
    const follow = pull * warm
    const twist = .52 * this.across - .48 * side * this.along + .21 * side * this.trace.turn
    const site = this.section
    let curl = 0, kneeBend = 0, freeCurl = 0, freeBend = 0
    if (carry?.active) {
      const support = weight * Math.min(1, (1-u)*3)
      if (struck > .37) curl = carry.elbow(side)*support
      if (leg > .47) kneeBend = carry.knee(side)*support
      if (other > .37) freeCurl = carry.elbow(-side)*support
      if (to[side > 0 ? 4 : 5] > .47) freeBend = carry.knee(-side)*support
    }
    if (this.zone === 'arm' && struck > .18) {
      const hand = site === 'hand' && struck > .67
      const elbow = site === 'elbow'
      // The wrist takes a distal hit first. Near the socket the shoulder
      // leads and the forearm hangs back. Shorten the lever after a cut.
      const lever = Math.min(this.point, struck)
      const reach = force * (.56 - .38*lever)
      swing(p, arm, arm + 3, 0, 0, 1, this.along*reach - .13*this.strain*follow)
      swing(p, arm, arm + 3, 1, 0, 0, -this.across*reach)
      if (struck > .37) {
        const joint = elbow ? .45 : site === 'forearm' || (site === 'hand' && !hand) ? .27 : hand ? .12 : -.13
        const lag = (elbow ? .32 : .15 + .15*lever) + this.strain * (dying ? .33 : .19)
        curl += (joint + .12*twist*side)*force + lag*follow
      }
      if (hand) {
        swing(p,arm+2,arm+3,0,0,1,.5*this.along*force - .29*follow)
        swing(p,arm+2,arm+3,1,0,0,-.52*this.across*force)
      }
    } else if (this.zone === 'leg' && leg > .18) {
      const thigh = side > 0 ? 20 : 16
      const boot = site === 'foot' && leg > .72
      const knee = site === 'knee'
      // The shin can be swept out from under the body. A proximal blow
      // loads the pelvis instead. A weak knee gives again as it takes weight.
      const sweep = force * (boot ? .24 : site === 'shin' ? .15 : .04)
      swing(p,thigh,thigh+1,0,0,1,this.along*sweep)
      const scythe = this.stroke === 6 ? side * (.28*force - .11*follow) : 0
      swing(p,thigh,thigh+1,1,0,0,scythe - this.across*sweep)
      if (leg > .47) {
        const bend = knee ? .72 : site === 'thigh' ? .51 : boot ? .21 : .37
        kneeBend += bend*force + (.08 + (knee ? .42 : .18)*this.strain)*follow
      }
      if (boot) swing(p,thigh+2,thigh+3,0,0,1,.27*force-.16*follow)
      if (site === 'hip') swing(p,1,15,1,0,0,-.19*side*(force-.6*follow))
    } else if (this.zone === 'core' && site) {
      // Below the ribs the pelvis drives under the torso and the shoulders
      // catch up. A sternum hit drives only the upper spine with no hip lift.
      const low = site === 'pelvis' || site === 'abdomen'
      const first = low ? 1 : site === 'waist' ? 2 : 3
      const sway = (.1 + .1*this.point) * force
      swing(p,first,15,1,0,0,this.across*sway)
      swing(p,first,15,0,0,1,-this.along*sway)
      if (low) swing(p,3,15,0,0,1,this.along*(site === 'pelvis' ? .23*force : -.21*follow))
      else if (site === 'ribs') swing(p,2,15,0,1,0,-side*.21*follow)
      else if (site === 'waist') swing(p,1,15,1,0,0,-side*.16*follow)
    } else if (this.zone === 'head') {
      // A force below the jaw pushes the neck first. The skull lags
      // behind the displaced socket, then settles as the chest follows.
      if (site === 'neck') {
        swing(p, 4, 4, 0, 0, 1, -.22 * this.along * force)
        swing(p, 4, 4, 1, 0, 0, .21 * this.across * force)
        swing(p, 5, 5, 0, 0, 1, this.along * (.11 * force - .23 * follow))
        swing(p, 5, 5, 0, 1, 0, -.23 * twist * follow)
      } else if (site === 'horn') {
        // The off-centre lever turns the head; keep the neck's travel
        // smaller. A lateral blow rolls it in the direction of impact.
        swing(p, 4, 4, 0, 1, 0, -.16 * twist * force)
        swing(p, 5, 5, 0, 1, 0, (.25 * side * this.along - .2 * twist) * force)
        swing(p, 4, 5, 1, 0, 0, .19 * this.across * force)
        swing(p, 4, 5, 0, 0, 1, -.12 * this.along * force)
      } else {
        const jaw = site === 'jaw'
        const crown = site === 'crown'
        const snap = (jaw ? .36 : crown ? .11 : .22)*force
        swing(p, 4, 5, 0, 1, 0, -.32 * twist * force)
        swing(p, 4, 5, 1, 0, 0, this.across * (.1 + .2*this.point) * force)
        swing(p, 4, 4, 0, 0, 1, -.17 * this.along * force)
        swing(p, 5, 5, 0, 0, 1, -this.along*snap + (jaw ? .11 : crown ? -.21 : -.04)*follow)
      }
    }
    // Apply the path in model space before any elemental lock. One short
    // impulse passes into a delayed brace (or a failed brace on a kill).
    // Only the contacted chain and its support change. No second solve.
    const give = dying ? follow : follow * (1 - delay)
    const rear = to[side > 0 ? 4 : 5]
    switch (this.path) {
      case 'overhead':
        // Fold below the point of impact, chin down. The rear leg can
        // arrest the descent on a hit, but folds after the near one on death.
        swing(p, 1, 15, 0, 0, 1, -.31 * force + (dying ? -.18 : .15) * give)
        swing(p, 4, 5, 0, 0, 1, -.23 * force)
        if (leg > .47) kneeBend += .52 * force
        if (rear > .47) freeBend += .44 * give
        break
      case 'upthrow':
        // A fault breaks the footing before the neck lags back.
        if (leg > .47) kneeBend += .58 * force
        swing(p, 2, 15, 0, 0, 1, .34 * force - .23 * give)
        swing(p, 4, 5, 0, 0, 1, -.18 * force + .32 * give)
        if (other > .18) swing(p, free, free+3, 1, 0, 0, side * .43 * give)
        break
      case 'push': {
        const drive = force + .35 * give
        swing(p, 1, 15, 0, 0, 1, -.32 * this.along * drive)
        swing(p, 2, 15, 1, 0, 0, .34 * this.across * drive)
        if (rear > .47) freeBend += .58 * give
        if (other > .37) freeCurl -= .26 * force
        break
      }
      case 'draw':
        // Shoulders go toward the pull. The far foot holds briefly and
        // rotates the torso around that anchor rather than mirroring a blast.
        swing(p, 2, 15, 0, 0, 1, .3 * this.along * give)
        swing(p, 1, 15, 0, 1, 0, side * (.14 * force - .38 * give))
        if (struck > .37) curl -= .32 * give
        if (leg > .47) kneeBend += .46 * give
        break
      case 'sweep':
        // On edge contacts the sword path already drives the upper body.
        if (this.load !== 'edge') swing(p, 2, 15, 0, 1, 0, side * (.29 * force - .15 * give))
        swing(p, 1, 15, 1, 0, 0, side * (.23 * force - .21 * give))
        if (rear > .47) freeBend += .46 * give
        break
      case 'hook':
        swing(p, 3, 15, 0, 1, 0, side * (.26 * force - .31 * give))
        if (struck > .18) swing(p, arm, arm+3, 0, 0, 1, -.41 * force + .19 * give)
        if (struck > .37) curl += .39 * give
        break
      case 'snare':
        // The caught boot stops. Weight pitches over it and the free arm
        // reaches out for balance, then goes slack if support fails.
        swing(p, 1, 15, 0, 0, 1, -.27 * give)
        if (leg > .47) kneeBend += .61 * force
        if (other > .18) swing(p, free, free+3, 0, 0, 1, .4 * force + (dying ? -.27 : .38) * give)
        break
      case 'point':
        swing(p, 3, 15, 0, 1, 0, -.38 * twist * force)
        swing(p, 4, 5, 0, 0, 1, -.18 * give)
        if (other > .37 && !this.through) freeCurl += .46 * give
        break
      case 'shrivel':
        swing(p, 2, 15, 0, 0, 1, -.33 * give)
        swing(p, 4, 5, 1, 0, 0, side * .22 * give)
        if (struck > .37) curl += .41 * give
        if (leg > .47) kneeBend += .41 * give
        break
      case 'surge':
        swing(p, 2, 15, 0, 1, 0, side * (.23 * force - .17 * give))
        if (struck > .37) curl += .47 * force
        if (other > .37) freeCurl += .39 * give
        break
    }
    // A hard core carries the shoulder back through a narrow channel.
    // Hollow points fold the chest early. An expanding exit opens it late.
    if (this.jacket === 'armor') {
      swing(p, 3, 15, 0, 1, 0, side * (.19 * force - .13 * give))
      if (struck > .37) curl -= .27 * force
    } else if (this.jacket === 'hollow') {
      swing(p, 2, 15, 0, 0, 1, -.19 * force)
      if (struck > .37) curl += .41 * give
    } else if (this.jacket === 'dumdum') {
      swing(p, 3, 15, 1, 0, 0, side * (.15 * force - .26 * give))
      if (other > .18) swing(p, free, free+3, 1, 0, 0, side * .39 * give)
      if (rear > .47) freeBend += .45 * give
    }
    if (this.reflex === 'wash' || this.reflex === 'drain') {
      // Water drives the shoulders away first. A siphon pulls them toward
      // the source instead. The hip follows after the support foot catches.
      const surge = this.reflex === 'wash' ? kick + .36 * pull : -.85 * pull
      const scale = this.path === 'draw' || this.path === 'push' ? .42 : 1
      swing(p, 1, 15, 0, 0, 1, -.28 * this.along * surge * scale)
      swing(p, 2, 15, 1, 0, 0, .34 * this.across * surge * scale)
      swing(p, 4, 5, 0, 1, 0, .29 * twist * pull)
      if (leg > .47) kneeBend += .54 * pull * scale
    }
    if (this.reflex === 'cold') {
      // Draw in and hold rather than following through.
      const hold = Math.min(1, u * 6, (1 - u) * 5) * strength
      swing(p, 3, 15, 0, 0, 1, -.12 * hold)
      if (struck > .37) curl += .19 * hold
      if (dying) swing(p, 1, 15, 1, 0, 0, side * .14 * hold)
      return flex(p, rig, arm, curl, kneeBend, freeCurl, freeBend)
    }
    // The point of purchase changes which joint takes the load first.
    // These are two phases of the same sampled pose, also on the death tick.
    if (this.catch === 'wing') {
      // A low pass rakes one shoulder down and carries the weight across.
      swing(p, 2, 15, 1, 0, 0, side * (.33 * force - .13 * follow))
      if (struck > .18) swing(p, arm, arm + 3, 0, 0, 1, -.4 * force)
      if (leg > .47) kneeBend += .39 * follow
    } else if (this.catch === 'salt') {
      // The leading foot leaves its brace before the body folds over it.
      if (leg > .47) kneeBend += .64 * force
      swing(p, 1, 15, 1, 0, 0, side * (.28 * follow - .14 * force))
      swing(p, 3, 15, 0, 0, 1, .31 * force - .24 * follow)
      if (other > .18) swing(p,free,free+3,1,0,0,-side*.37*follow)
    } else if (this.catch === 'fork') {
      // The first body bridges the prongs. Chained targets receive the
      // travelling discharge without repeating this two-shoulder snap.
      if (struck > .37) curl += .7 * force
      if (other > .37) freeCurl += .5 * follow
      swing(p, 3, 15, 0, 1, 0, side * (.21 * force - .17 * follow))
    } else if (this.zone === 'core' && this.catch === 'barb') {
      const snag = follow * delay * (this.through ? .75 : 1)
      swing(p, 1, 15, 0, 0, 1, this.along * (.19 * force - .46 * snag))
      swing(p, 2, 15, 0, 1, 0, side * .47 * snag)
      if (leg > .47) kneeBend += .59 * snag
    } else if (this.zone === 'core' && this.catch === 'blast') {
      swing(p, 2, 15, 0, 0, 1, -.21 * this.along * force)
      // Heavier close-range payload. The neck lags, then the rear knee gives.
      swing(p, 4, 5, 0, 0, 1, this.along * (.25 * force - .18 * follow))
      if (to[side > 0 ? 4 : 5] > .47) freeBend += .42 * follow
    }
    if (this.reflex === 'arc') {
      // Whole-body contraction is driven by the existing shock timer.
      swing(p, 4, 5, 0, 1, 0, side * .16 * force)
      if (dying && leg > .47) kneeBend += .52 * pull * delay
      return flex(p, rig, arm, curl, kneeBend, freeCurl, freeBend)
    }
    if (this.load === 'scatter') {
      // Thorax driven back. The two arms trail it, then the knee yields.
      swing(p, 1, 15, 0, 0, 1, -.33 * this.along * kick)
      swing(p, 2, 15, 1, 0, 0, .35 * this.across * kick)
      if (struck > .18) swing(p, arm, arm + 3, 1, 0, 0, -side * .46 * kick)
      if (other > .18) swing(p, free, free + 3, 1, 0, 0, side * .32 * kick)
      if (leg > .47) kneeBend += .5 * pull
      // A dense cluster folds around the first contact. Scattered pellets
      // catch the nearer elbow while most weight stays on the planted leg.
      const loose = Math.max(0, 1 - this.transfer)
      if (loose && struck > .37) curl += .84 * loose * pull
      if (this.cluster) swing(p, 2, 15, 0, 1, 0, -.26 * side * this.cluster * pull)
    } else if (this.load === 'shaft') {
      // Turn around the embedded shaft. Bring the opposite hand across
      // late, unless the head took the blow or the shaft passed through.
      swing(p, 2, 15, 0, 1, 0, -.46 * twist * (kick + .68 * pull))
      swing(p, 4, 5, 0, 0, 1, -.22 * pull)
      if (other > .5 && this.zone !== 'head' && !this.through) {
        swing(p, free, free + 3, 0, 0, 1, .67 * pull)
        swing(p, free + 1, free + 3, 0, 1, 0, -side * .81 * pull)
        freeCurl += .53 * pull
      }
    } else if (this.load === 'bullet') {
      // Through shots carry momentum away and leave a brief counter-turn.
      // A repeated strike guards the same wound after the initial snap.
      const rebound = this.through ? .21 * pull : 0
      swing(p, 3, 15, 0, 1, 0, twist * (-.41 * kick + rebound))
      if (this.cluster) {
        const guard = this.cluster * pull
        swing(p, 2, 15, 1, 0, 0, -.19 * side * guard)
        if (struck > .37) curl += .36 * guard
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
        if (struck > .37) curl += .52 * pull
      } else if (this.cut === 'rising') {
        swing(p, 2, 15, 0, 0, 1, .29 * kick)
        swing(p, 4, 5, 0, 0, 1, .24 * kick - .18 * pull)
        if (struck > .18) swing(p, arm, arm + 3, 1, 0, 0, -side * .46 * pull)
      } else if (this.cut === 'plunge') {
        swing(p, 1, 15, 0, 0, 1, -.28 * kick)
        swing(p, 2, 15, 1, 0, 0, side * .24 * pull)
        if (leg > .47) kneeBend += .78 * kick
      } else if (this.stroke === 6 && this.zone === 'leg') {
        // The shin moves under the supporting leg first. The shoulders
        // counterbalance until the opposite knee accepts the load.
        swing(p, 1, 15, 1, 0, 0, side * (.31 * kick - .18 * pull))
        swing(p, 2, 15, 0, 1, 0, -.49 * twist * pull)
        if (to[side > 0 ? 4 : 5] > .47) freeBend += .52 * pull
      } else if (this.stroke === 7 || this.stroke === 4) {
        // The shoulder gives before the trunk and the hand lags behind.
        // A shorter return comes from the opposite side of the body.
        const drive = this.stroke === 7 ? 1 : .7
        swing(p, 3, 15, 1, 0, 0, side * drive * (.41 * kick + .12 * pull))
        swing(p, 1, 15, 0, 0, 1, -drive * (.11 * kick + .38 * pull))
        if (struck > .37) curl += .39 * drive * pull
        if (leg > .47) kneeBend += .48 * drive * pull
      } else {
        const spin = this.cut === 'spin'
        const turn = spin ? .92 : this.cut === 'draw' ? .68 : this.stroke === 2 ? .6 : .48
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
        if (leg > .47) kneeBend += .62 * catchAt
      } else if (this.zone === 'head') swing(p, 4, 5, 1, 0, 0, side * .34 * catchAt)
      else if (struck > .37) curl += .57 * catchAt
      else swing(p, 3, 5, 1, 0, 0, side * .19 * catchAt)
    } else if (this.reflex === 'toxin') {
      // A late abdominal contraction; a survivor tries to keep the near
      // foot planted. On collapse weight drains onto the opposite knee.
      swing(p, 2, 15, 0, 0, 1, -.23 * give)
      if (struck > .37) curl += .35 * give
      if (dying && rear > .47) freeBend += .47 * give
    } else if (this.reflex === 'bleed') {
      // Reach across with an intact arm and guard the cut through the fall.
      if (other > .37) {
        swing(p, free, free+3, 0, 0, 1, .47 * give)
        swing(p, free, free+3, 0, 1, 0, -side * .39 * give)
        freeCurl += .55 * give
      }
      swing(p, 4, 5, 0, 1, 0, -side * .25 * give)
    } else if (this.reflex === 'hex') {
      swing(p, 4, 5, 0, 1, 0, side * (.24 * force - .36 * give))
      if (other > .37) freeCurl += .46 * give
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
        freeCurl += .73 * pull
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
        if (to[side > 0 ? 4 : 5] > .47) freeBend += .82 * drop
      } else if (this.load === 'bullet' && struck > .18) {
        swing(p, arm, arm + 3, 0, 0, 1, -.34 * pull)
      }
      if (leg > .47) kneeBend += .96 * drop
      swing(p, 4, 5, 0, 0, 1, -.3 * drop)
    }
    flex(p, rig, arm, curl, kneeBend, freeCurl, freeBend)
  }
}
