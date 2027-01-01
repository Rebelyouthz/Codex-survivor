import { Euler, MathUtils, Quaternion, type Bone } from 'three'
import type { CombatEvent } from './combat.ts'
import { directWeapon, impactTransfer, impactWeight, transfers, type Transfer } from './impactMotion.ts'
import { deliveryOf } from './meshyAction.ts'
import { reaction } from './reaction.ts'
import type { Move, Part, SunEnemy } from './sunBody.ts'

// Timing and balance of the individual, not a rescale of the whole clip.
// Guard > 0 catches the weight with the far arm. Negative opens it out.
function balance(seconds: number, mass: number, guard: number, tuck: number, roll: number) {
  return { seconds, mass, guard, tuck, roll }
}
const styles = {
  cult:   balance(.29, 1, .34, .18, .07),
  jackal: balance(.22, .89, .14, .29, -.14),
  bast:   balance(.20, .84, -.32, .09, .18),
  priest: balance(.38, 1.08, .47, .24, .04),
  oracle: balance(.43, .95, -.38, -.12, -.18),
  falcon: balance(.28, 1.05, -.43, .13, .14),
  warden: balance(.24, 1.28, .52, .11, -.05),
  sobek:  balance(.32, 1.2, -.09, .25, .26),
  scribe: balance(.37, .98, .28, .34, .03),
  ibis:   balance(.35, .91, -.52, .12, -.09),
  king:   balance(.39, 1.64, .31, .09, -.12),
} satisfies Record<SunEnemy, ReturnType<typeof balance>>
const chain = ['Spine','Spine2','Neck','Head','LeftShoulder','RightShoulder',
  'LeftUpLeg','LeftLeg','LeftFoot','RightUpLeg','RightLeg','RightFoot']
const smooth = MathUtils.smoothstep

/** The temple uses local Mixamo transforms, not the field palette. Keep
 * the retargeted take's hip, hand socket and landing; transfer the contact
 * through its own joint before the balance response arrives. */
export class SunResponse {
  private readonly style: ReturnType<typeof balance>
  private readonly joints: Bone[]
  private readonly saved = chain.map(() => new Quaternion())
  private readonly q = new Quaternion()
  private readonly angles = new Euler()
  private applied = false
  private age = 0
  private length = 0
  private peak = 0
  private strength = 0
  private side = 1
  private part: Part = 'body'
  private dying = false
  private trace: Transfer = transfers[0]
  private forward = 0
  private yaw = 0
  private bank = 0
  private chin = 0
  private shoulder = 0
  private check = 0
  private release = 0
  private arrest = 0
  private shock = 0
  private source?: string
  private cartridge?: CombatEvent['round']
  private element?: CombatEvent['element']
  private payload?: boolean

  constructor(unit: SunEnemy, find: (name: string) => Bone) {
    this.style = styles[unit]
    this.joints = chain.map(find)
  }

  begin(e: CombatEvent, part: Part, angle: number, dying: boolean) {
    if (e.lingering) {
      this.length = 0
      return
    }
    const source = e.powerId ?? e.source ?? e.weapon
    const left = part === 'left' || part === 'legL'
    const right = part === 'right' || part === 'legR'
    const across = Math.sin(angle), along = Math.cos(angle)
    const trace = impactTransfer(e)
    const side = left ? 1 : right ? -1 : Math.sign(e.eccentricity || (Math.abs(across) > .12 ? across : trace.turn))
    // A linked pair or a short burst cannot keep resetting the first frame.
    if (!dying && !this.dying && this.age < Math.min(this.length,.095) &&
        this.source === source && this.part === part && (part === 'body' || this.side === side) &&
        this.cartridge === e.round && this.element === e.element && this.payload === e.openedPayload) {
      this.strength += .17 * (1.45 - this.strength)
      return
    }
    this.age = 0
    this.source = source
    this.cartridge = e.round
    this.element = e.element
    this.payload = e.openedPayload
    this.part = part
    this.side = side
    this.dying = dying
    this.trace = trace
    const r = reaction(e)
    const weapon = directWeapon(e), family = deliveryOf(e)
    const passing = e.perforated || e.exitX !== undefined || e.round === 'armor' || !!e.priorPasses
    const scatter = family === 'scatter'
    const distant = scatter ? smooth(e.pelletTravel ?? 0,1.3,8.5) : 0
    const bolt = family === 'shaft'
    const blade = family === 'blade'
    const blast = family === 'explosion'
    const arm = part === 'left' || part === 'right'
    const leg = part === 'legL' || part === 'legR'
    const head = part === 'head'
    // The Gate uses actual loadout damage and trauma, not expedition card
    // levels. A supplied rank or locked round still has its own bounded gain.
    const energy = (.49 + .32*r.force + .17*smooth(e.power, 0, 60) + .17*smooth(e.trauma ?? 0,0,.7))
      * impactWeight(e) * (.79 + .21 * trace.drive) * (e.primed ? 1.19 : 1)
      * (passing ? .84 : 1) * (1 - .41*distant)
    this.strength = Math.min(1.45,energy / this.style.mass)
    this.length = this.style.seconds * trace.duration * (.84 + .48*r.recovery) * (dying ? 1.31 : 1)
    this.peak = (.13 + .47 * trace.delay + (blade ? .035 : bolt ? .021 : 0)) * (e.primed ? .78 : 1)
    this.forward = along * (blast ? .31 : scatter ? .26 : bolt ? .11 : .15)
    this.yaw = side * (.09 + .041*r.turn + .08*trace.turn) - .08*across
    this.bank = -.18*across + .05*side*trace.pitch
    this.chin = head ? .36 : scatter ? .18 : .08
    this.shoulder = arm ? .36 : scatter || blast ? .31 : .12
    this.check = passing ? -.12 : bolt ? .24 : .06
    this.release = 0
    this.arrest = 0
    this.shock = 0
    if (head) this.forward *= .48
    if (leg) {
      this.forward *= -.28
      this.bank += .19 * side
    }
    if (blade) {
      // The leading edge lifts, drives through, sweeps low or hooks back
      // along the hand actually holding the blade.
      const rise = e.bladeCut === 'rising' || e.bladeStep === 3
      const stab = e.bladeCut === 'stab' || e.bladeStep === 5
      const chop = e.bladeStep === 4 || e.bladeStep === 7
      this.forward = rise ? -.26 : stab ? .16 * along : chop ? .28 : -.06
      this.yaw += side * (stab ? -.08 : rise ? .08 : e.bladeStep === 6 ? -.36 : .22)
      this.release = stab ? .28 : rise ? -.19 : chop ? .17 : .04
    } else if (e.source === 'pet') {
      this.bank += .18 * side
      this.release = .16
    } else if (weapon) {
      if (e.round === 'hollow') {
        this.check += .16
        this.release = .23
      } else if (e.round === 'dumdum') {
        this.shoulder += .18
        this.bank -= .18*side
        this.release = -.21
      } else if (e.round === 'armor') {
        this.yaw += .13*side
        this.shoulder *= .59
      }
      if (weapon === 'thornjack' && e.openedPayload) this.release = .31
      if (weapon === 'sunjaw' && e.openedPayload) this.forward *= 1.3
      if (weapon === 'mortar') this.forward = .34
    }
    if (e.element === 'electric') {
      // A round catches one shoulder. A conducted arc locks both.
      this.shock = weapon && family !== 'beam' && family !== 'magic' ? 1 : 2
    } else if (e.element === 'ice') this.arrest = .66
    else if (e.element === 'poison') this.release += .29
    else if (e.element === 'fire') this.check += .21
  }

  reset() {
    if (!this.applied) return
    for (let i=0;i<this.joints.length;i++) this.joints[i].quaternion.copy(this.saved[i])
    this.applied = false
  }

  pose(dt: number, move: Move, progress: number, at: number) {
    if (this.age >= this.length) return
    this.age += dt
    if (this.age >= this.length) return
    // Fade before the hands or knees take the landing. The weapon arm
    // must also meet the committed strike's original world-space target.
    const fall = this.dying
    const end = fall ? 1 - smooth(progress,.12,.28) : 1
    if (!end) return
    const attack = move === 'Strike' || move === 'Sweep'
    const free = attack ? smooth(Math.abs(progress-at),.08,.24) : 1
    const j = this.joints
    for (let i=0;i<j.length;i++) this.saved[i].copy(j[i].quaternion)
    this.applied = true
    const u = this.age / this.length, peak = this.peak
    const side = this.side
    const scale = this.strength * end
    const snap = smooth(u,0,peak) * (1 - smooth(u,peak,.69))
    const hold = smooth(u,0,.12) * (1 - smooth(u,.73,1))
    const push = scale * (snap + this.arrest * (hold - snap))
    const lag = scale * smooth(u,peak*.54,peak+.24) * (1 - smooth(u,peak+.24,1))
    const give = lag * (fall ? 1 : 1-u)
    const twitch = this.shock ? .11 * lag * Math.sin(this.age * 49) : 0
    const lean = this.forward * push + (this.release + this.style.tuck * (fall ? 1 : .44)) * give
    const yaw = this.yaw * (push - this.trace.recoil * lag)
    const bank = this.bank * push + side * this.style.roll * give
    j[0].rotateX(.63 * lean * free)
    j[0].rotateZ(bank * free)
    j[1].rotateY(yaw * free)
    j[1].rotateX(.37 * lean * free)
    j[2].rotateX(this.chin * (.34 * push - .56 * lag))
    j[3].rotateY(-.58 * yaw)
    j[3].rotateZ(side * (this.chin * push + (this.shock === 2 ? twitch : 0)))
    const reach = this.shoulder * push + this.check * lag + twitch
    const guard = this.style.guard * give + (this.shock === 2 ? twitch : 0)
    // Parent space is the chest on both shoulders, unlike the mirrored
    // local arm axes. Preserve the wrist grip and original elbow flexion.
    j[side>0?4:5].quaternion.premultiply(this.q.setFromEuler(
      this.angles.set(-.42*reach*free,-.47*yaw*free,side*reach*free)))
    j[side>0?5:4].quaternion.premultiply(this.q.setFromEuler(
      this.angles.set(-guard*free,-.38*yaw*free,-side*guard*free)))
    if (this.part === 'legL' || this.part === 'legR') {
      // Load one knee with a counter-rotated boot, preserving sole pitch.
      const root = this.part === 'legL' ? 6 : 9
      const bend = free * (.13 * push + (fall ? .18 : .06) * give)
      j[root].rotateX(bend)
      j[root+1].rotateX(-2 * bend)
      j[root+2].rotateX(bend)
    }
  }
}
