import { reaction } from './reaction.ts'
import { directWeapon, impactTransfer, impactWeight, transfers, type Transfer } from './impactMotion.ts'
import { deliveryOf } from './meshyAction.ts'
import { AnimationAction, AnimationClip, AnimationMixer, Group, MathUtils, Vector3 } from 'three'
import type { CombatEvent, Enemy } from './combat.ts'
import { claw, type hunterFall } from './hunt.ts'
import { tightVolley } from './volleyImpact.ts'
import { swipeWarning, rushWarning } from './lessonAttack.ts'

type Fall = ReturnType<typeof hunterFall>
const names = ['idle','walk','run','snarl','pounce','lunge','back','flinch','death','fall','shot'] as const
type Take = (typeof names)[number]
const { damp, lerp, smoothstep: smooth, clamp } = MathUtils

/** Contact frames measured from the exported paws. End the fast pounce before its 180° return.
 * The simulation, including a 30 Hz display crossing the contact frame, owns the attack clock. */
const strokes = [
  { take:'snarl', start:0, contact:12/30, finish:20/30 },
  { take:'pounce', start:1.04, contact:39/30, finish:41/30 },
  { take:'lunge', start:0, contact:12/30, finish:1.04 },
] as const

/** Keep the original local rotations and bone weights. Put the measured support point of each
 * clip at ground zero and keep forward root travel inside the game's collision volume. */
function inPlace(clip: AnimationClip, name: Take, floor: number[]) {
  const root = clip.tracks.find(track => track.name==='root.position')
  if (!root || floor?.length !== root.times.length) throw Error('Missing floor measurements for '+name)
  const track = root.clone()
  const v = track.values
  const linear = name==='pounce' ? .15 : name==='snarl' ? .79 : name==='flinch' ? .42 : 1
  // Back and Fall come from the wolf set, with a different station in the same rig.
  const wolf = name==='back' || name==='fall'
  const ox = wolf ? v[0] : .096, oz = wolf ? v[2] : -.142
  for (let i=0; i<floor.length; i++) {
    v[3*i] = .096 + (v[3*i]-ox)*linear
    v[3*i+1] += floor[i]!
    v[3*i+2] = -.142 + (v[3*i+2]-oz)*linear
  }
  const keys = clip.tracks.map(t=>t===root ? track : t)
  if (name==='run') {
    // Measured metres travelled by the supporting paw at the ten exported run keys.
    // The source ends one sample before the loop. Close it with the original first key.
    const metres = [0,.28,.48,.72,1.01,1.57,2.14,2.70,3.33,4.02,4.18]
    const loop = keys.map(key => {
      const out = key.clone(), size = out.getValueSize()
      if (out.times.length!==metres.length-1) throw Error('Unexpected run cadence')
      out.times = Float32Array.from(metres)
      out.values = Float32Array.from([...key.values,...key.values.slice(0,size)])
      return out
    })
    return new AnimationClip(name,-1,loop)
  }
  return new AnimationClip(name, clip.duration, keys)
}

/** A single mixer for the single hunter. Paused actions are sampled at the simulation time.
 * Clips at zero weight never evaluate their tracks. No joint transforms are written by hand. */
export class HunterMotion {
  private readonly mixer: AnimationMixer
  private readonly actions = {} as Record<Take,AnimationAction>
  private readonly previous = new Float32Array(names.length)
  private pace = 0
  private phase = 0
  private clock = 0
  private x = 0
  private z = 0
  private ending: 'death' | 'fall' = 'death'
  private finishAt = 0
  private hit: 'back' | 'flinch' = 'flinch'
  private trace: Transfer = transfers[0]
  private brace = 0
  private shoulder = 0
  private catchAt = 0
  private plantAt = 0
  private yield = 0
  private catchBack = 0
  private releaseTime = 0
  private delayed = false
  private settle = false
  private settled = false
  private landing = 0
  private chargeFrame = 0
  private readonly pads
  private readonly foot = new Vector3()
  clearance = 0

  constructor(model: Group, clips: AnimationClip[]) {
    model.rotation.y = Math.PI / 4 // the exported muzzle points diagonally along -X,+Z
    model.scale.setScalar(2.4)
    this.mixer = new AnimationMixer(model)
    // Local contact points on the exported pads. A mix between two
    // individually planted clips can push a bent paw into the floor.
    const pad = (name:string, x:number, y:number, z:number) =>
      ({ joint:model.getObjectByName(name)!, x,y,z })
    this.pads = [
      pad('frontLegL_11',-.00965,-.02617,.02611), pad('frontLegL_13',-.01104,-.02617,.02471),
      pad('frontLegR_11',-.02197,-.02206,.02426), pad('frontLegR_15',-.01513,-.01766,.01190),
      pad('frontLegR_09',-.00794,-.02478,.029), pad('rearToeL',-.0231,-.0236,.04),
      pad('rearLegL_09',.011,-.029,.009), pad('rearLegR_09',-.00529,-.03273,-.00226),
    ]
    for (const name of names) {
      const clip = AnimationClip.findByName(clips,name)
      if (!clip) throw Error('Missing Meshy hunter take '+name)
      const action = this.mixer.clipAction(inPlace(clip,name,model.userData.floor[name]))
      action.paused = true
      action.weight = 0
      this.actions[name] = action.play()
    }
    this.actions.idle.weight = 1
    this.mixer.update(0)
  }

  private support(torn: number | undefined) {
    // All four feet in model space, before the one world matrix update.
    // No reskin, extra skeletal solve, or work on an uninjured stride.
    const model = this.mixer.getRoot(), p = this.foot
    let low = 0
    for (let i=0;i<this.pads.length;i++) {
      if (torn && (i<2 ? torn<0 : i<5 && torn>0)) continue
      const {joint,x,y,z} = this.pads[i]
      p.set(x,y,z)
      for (let q=joint; q!==model; q=q.parent!) {
        p.multiply(q.scale).applyQuaternion(q.quaternion).add(q.position)
      }
      low = Math.min(low,p.y)
    }
    return Math.min(.18,-2.4*low)
  }

  private at(name: Take, time: number, weight: number) {
    const action = this.actions[name]
    action.weight = weight
    action.time = clamp(time,0,action.getClip().duration)
  }

  react(e: CombatEvent, yaw = 0) {
    const family = deliveryOf(e)
    const volley = tightVolley(e)
    const blunt = volley || family === 'explosion' || family === 'blunt' ||
      directWeapon(e) === 'machineGun' || e.affinity === 'water' || (e.powerId && reaction(e).force > 1.3)
    this.hit = e.zone==='leg' || (blunt && e.zone!=='head') ? 'back' : 'flinch'
    this.trace = impactTransfer(e)
    // In the actual 'back' take the right rear paw rises at 0 s, the
    // left at .31 s. The front paws exchange support in reverse order.
    // Move the catch along the recorded arc instead of rotating a joint.
    const tip = clamp(e.limbPoint ?? .5,0,1)
    const right = (e.eccentricity ?? 0) >= 0
    const cross = (e.dx*Math.cos(yaw)-e.dy*Math.sin(yaw)) * (right ? 1 : -1)
    const paw = e.zone === 'leg' || e.zone === 'arm'
    const side = right ? 1 : -1
    // A lodged barb draws the shoulder over the planted paw, a tight
    // shell forces it back. A through shot releases that support sooner.
    const barb = family === 'shaft' && e.openedPayload
    const recoil = barb ? -.14 : volley ? .1 : family === 'shaft' ? -.054 : 0
    this.plantAt = recoil * .34 + (e.zone === 'leg' ? right ? .085-.08*tip : .16+.19*tip :
      e.zone === 'arm' ? right ? .17+.19*tip : .105-.09*tip : .055+.11*tip)
    this.catchAt = (e.zone === 'head' ? .018+.17*tip : .06+.091*tip) +
      .023*side+.014*cross + .46*recoil + (e.primed ? .034 : 0)
    this.shoulder = (paw ? .24+.34*tip : e.zone === 'core' ? .22*(1-tip) : -.12*tip) - recoil
    this.yield = e.lingering ? 0 : (tip-.5)*(paw ? -.32 : .28) + .048*cross +
      .037*side + (e.primed ? .22 : 0) + (e.perforated ? -.07 : 0) + recoil + .27*(impactWeight(e)-1)
    this.brace = barb ? .53 : e.element === 'ice' ? .6 : e.element === 'fire' ? .42 : e.affinity === 'water' ? .28 : 0
    this.catchBack = e.element === 'electric' ? e.round === 'electric' ? .19 : .37 : barb ? .24 : 0
  }

  live(e: Enemy, yaw: number, dt: number, fresh: boolean, kick: number, recovery: number) {
    const dx = fresh ? 0 : e.x-this.x, dz = fresh ? 0 : e.y-this.z
    this.x = e.x
    this.z = e.y
    if (fresh) this.phase = this.pace = this.clock = this.landing = 0
    const swipe = !!(e.swiping || e.followThrough)
    const rush = !swipe && !!(e.telegraph || e.chargeTime)
    const distance = swipe || rush ? 0 : Math.min(Math.hypot(dx,dz),dt*6.2)
    this.pace = damp(this.pace, dt ? distance/dt : 0, 15, dt)
    const move = smooth(this.pace, .04,.72)
    const run = smooth(this.pace,2.4,4.2)
    const stride = lerp(1.81,this.actions.run.getClip().duration,run)
    const direction = dx*Math.sin(yaw) + dz*Math.cos(yaw) < 0 ? -1 : 1
    this.phase = (1 + this.phase + direction*distance/stride)%1
    this.clock += dt
    const braced = fresh ? 0 : this.actions.back.weight
    const load = fresh ? 0 : this.actions.flinch.weight+braced
    for (const key of names) this.actions[key].weight = 0
    let attack: Take = 'pounce', frame = 0, amount = 0
    if (swipe) {
      const style = clamp(e.rakeStyle ?? 0,0,2)
      const stroke = strokes[style]!
      attack = stroke.take
      if (e.swiping) {
        const u = clamp(1-e.telegraph/swipeWarning(style),0,1)
        frame = lerp(stroke.start,stroke.contact,u)
        amount = smooth(u,0,style===2 ? .4 : .33)
      } else {
        const u = clamp(1-(e.followThrough ?? 0)/claw.recovery,0,1)
        frame = lerp(stroke.contact,stroke.finish,u)
        amount = 1-smooth(u,style===1 ? .07 : .36,1)
      }
      this.landing = 0
    } else if (rush) {
      if (e.telegraph) {
        const duration = e.warningDuration || rushWarning(true)
        const elapsed = duration-e.telegraph
        const delay = duration<rushWarning(true) ? .12 : 0
        if (this.landing>0 && elapsed<delay) {
          // A missed pass immediately turns into a second warning. Settle the airborne
          // sample before drawing the new wind-up, without changing either warning.
          frame = this.chargeFrame
          amount = 1-smooth(elapsed,0,delay)
        } else {
          const u = clamp((elapsed-delay)/(duration-delay),0,1)
          frame = lerp(.28,1.17,u)
          amount = smooth(u,0,.32)
          this.landing = 0
        }
      } else {
        frame = lerp(1.17,1.35,clamp(1-(e.chargeTime ?? 0)/.46,0,1))
        amount = 1
        this.landing = .22
        this.chargeFrame = frame
      }
    } else if (this.landing>0) {
      this.landing = Math.max(0,this.landing-dt)
      frame = lerp(1.36,this.chargeFrame,this.landing/.22)
      amount = smooth(this.landing,0,.22)
    }
    // A hit can colour the wind-up but never replace the contact frame.
    const requested = Math.min(.82,kick*.61)*(1-amount)
    // Bursts keep the paws already in the air. Bound transfer in seconds,
    // surrendering immediately to a committed swipe or pounce.
    const recoil = Math.min(1-amount,clamp(requested,load-dt*7,load+dt*9))
    const gait = 1-amount-recoil
    this.at('idle',this.clock%this.actions.idle.getClip().duration,gait*(1-move))
    this.at('walk',this.phase*this.actions.walk.getClip().duration,gait*move*(1-run))
    this.at('run',this.phase*this.actions.run.getClip().duration,gait*move*run)
    this.at(attack,frame,amount)
    // Transfer the load from forequarters to hind paws using the two
    // quadruped recordings. Avoid additive rotations on this unusual rig.
    if (recoil) {
      const t = this.trace
      const follow = smooth(recovery,t.delay,.76)
      const brake = .5 * (1 - t.drive) + t.recoil * follow + this.brace * (1-follow)
      const back = this.hit==='back' ? 1-brake : brake
      const share = this.shoulder > 0 ? lerp(back,.91,this.shoulder) : back+this.shoulder
      const support = Math.min(recoil,clamp(recoil*clamp(share,0,.91),braced-7*dt,braced+9*dt))
      // If the next round asks for the other paw, the first one has
      // to come down. Limit travel while the outgoing take bears weight.
      const plant = this.plantAt + .18*recovery + .047*follow
      const catchAt = this.catchAt + (.24+.06*t.pitch)*recovery
      const backStep = dt*.65/Math.max(.001,braced)
      const headStep = dt*.65/Math.max(.001,load-braced)
      const { back:b, flinch:f } = this.actions
      this.at('back',clamp(plant,b.time-backStep,b.time+backStep),support)
      this.at('flinch',clamp(catchAt,f.time-headStep,f.time+headStep),recoil-support)
    }
    this.mixer.update(0)
    this.clearance = recoil ? this.support(e.torn)*smooth(recoil,0,.08) : 0
    return amount
  }

  capture(e: CombatEvent, fall: Fall, yaw = 0) {
    // Freeze the exact mix that took the blow until the fall has taken its weight.
    names.forEach((key,i) => { this.previous[i] = this.actions[key].weight })
    this.react(e,yaw)
    this.releaseTime = this.actions[this.hit].weight > 0 ? this.actions[this.hit].time : .02
    this.ending = fall==='blast' || fall==='shock' || fall==='crush' || fall==='slice' ? 'fall' : 'death'
    this.delayed = !!e.lingering
    const gun = directWeapon(e)
    this.settle = !!gun && this.ending==='death' && (e.zone==='head' || gun==='rifle' || gun==='pistol')
    this.finishAt = fall==='crush' ? .6 : fall==='blast' ? .89 : fall==='snap' ? 1.05 :
      fall==='kneel' ? 1.33 : fall==='wither' ? 1.87 : this.ending==='fall' ? 1.16 : 1.59
    this.finishAt = Math.min(1.84,this.finishAt * this.trace.duration)
    this.settled = false
  }

  /** Once the wolf take has landed, a missing forefoot cannot maintain
   * the high brace. Let the body tip onto its exposed shoulder. */
  rollAfterLanding(seconds: number) {
    return this.ending === 'fall' ? .42 * smooth(seconds, this.finishAt, this.finishAt + .32) : 0
  }

  fall(seconds: number) {
    if (seconds<=0 || this.settled) return
    const blend = smooth(seconds,0,.145), u = Math.min(1,seconds/this.finishAt)
    for (let i=0; i<names.length; i++) this.actions[names[i]!].weight = this.previous[i]!*(1-blend)
    // Meshy leopard_dead1 is a terminal pose, not a standalone animation.
    const t = this.trace
    const rest = this.settle ? smooth(u,.82,1) : 0
    // Use the hunter's own recoil take to catch its weight before it
    // rolls or folds. A charged contact briefly holds the supporting paw.
    const recoil = this.delayed ? 0 : blend * (1-smooth(seconds,.045,.157)) * (.11 + .66 * t.recoil + this.catchBack)
    if (recoil) {
      const action = this.actions[this.hit]
      this.at(this.hit,this.releaseTime + seconds * (1 + t.lift),action.weight + recoil)
    }
    const progress = u + clamp(t.drive - .78 - this.brace * .28 + this.yield,-.78,.78)*u*(1-u)
    this.at(this.ending,progress*this.actions[this.ending].getClip().duration,(blend-recoil)*(1-rest))
    this.at('shot',0,rest)
    this.mixer.update(0)
    this.settled = u>=1
  }

  dispose() {
    this.mixer.stopAllAction()
    this.mixer.uncacheRoot(this.mixer.getRoot())
  }
}
