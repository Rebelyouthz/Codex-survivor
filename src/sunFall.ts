import { Euler, MathUtils, Quaternion, type Bone, type Object3D } from 'three'
import type { AmmoId, CombatEvent, WeaponId } from './combat.ts'
import { deliveryOf } from './meshyAction.ts'
import type { Demise } from './demise.ts'
import type { Part, SunEnemy } from './sunBody.ts'

import { guardFor } from './sunGuard.ts'

const smooth = MathUtils.smoothstep
const chain = ['Spine', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftForeArm', 'RightForeArm']

/** A short additive performance over the rig's own Fall. Preserve hip travel,
 * foot plants and the authored landing. Sample absolute clip time so a camera
 * pause, slow motion or a reused render frame cannot accumulate rotations. */
export class SunFall {
  private unit: SunEnemy
  private joints: Bone[]
  private saved = chain.map(() => new Quaternion())
  private turn = new Quaternion()
  private angles = new Euler()
  private applied = false
  private plan?: Demise
  private side = 1
  private peak = 0
  private recoil = 0
  private twist = 0
  private brace = 0
  private fold = 0
  private neck = 0

  constructor(unit: SunEnemy, find: (name: string) => Bone) {
    this.unit = unit
    this.joints = chain.map(find)
  }

  begin(d: Demise, part: Part, weapon: WeaponId, round: AmmoId, angle: number, seed: number, event?: CombatEvent) {
    this.plan = d
    const family = deliveryOf(event ?? {weapon})
    const blade = family === 'blade'
    const blast = family === 'explosion' || d.burst > 0.45
    const scatter = family === 'scatter'
    const piercing = round === 'armor' || family === 'shaft' || (family === 'bullet' && weapon === 'rifle') ||
      !!event?.priorPasses || !!event?.perforated
    const expanding = round === 'dumdum' || round === 'hollow'
    const knee = part === 'legL' || part === 'legR'
    const arm = part === 'left' || part === 'right'
    const head = part === 'head'
    const offset = Math.sin(angle)
    const variation = (Math.imul(seed, 2654435761) >>> 0) / 4294967296
    this.side = arm || knee ? (part === 'left' || part === 'legL' ? 1 : -1)
      : Math.abs(offset) > 0.14 ? Math.sign(offset) : d.mirror ? -1 : 1
    this.peak = d.frost ? 0.009 : (piercing ? 0.035 : blade ? 0.078 : 0.056) * (0.87 + 0.26 * variation)
    this.recoil = (blast ? 0.46 : scatter ? 0.36 : expanding ? 0.31 : piercing ? 0.23 : blade ? 0.08 : 0.16)
      * Math.cos(angle) * (0.9 + 0.2 * variation)
    this.twist = (arm ? 0.51 : blade ? 0.41 : piercing ? 0.48 : 0.18) + 0.16 * Math.abs(offset)
    this.neck = head ? 0.46 : scatter ? 0.31 : piercing ? 0.16 : 0.22
    this.brace = blast ? 0.52 : scatter ? 0.41 : arm ? 0.37 : piercing ? -0.07 : expanding ? 0.28 : 0.17
    this.fold = knee ? 0.43 : d.venom ? 0.52 : d.char ? 0.33 : round === 'dumdum' ? 0.39 : expanding ? 0.29 : d.clip === 'dieKnees' ? 0.21 : 0.09
    // The king's hammer release and camera landing are on a fixed clock.
    if (this.unit === 'king') return 3.22
    // The Warden catches his weight, Sobek rolls off the wound, the Scribe
    // doubles over and the Ibis opens its arms before the captured landing.
    if (this.unit === 'warden') { this.brace += .32; this.twist *= .68 }
    if (this.unit === 'sobek') { this.twist += .33; this.recoil *= .77 }
    if (this.unit === 'scribe') { this.fold += .29; this.neck += .16 }
    if (this.unit === 'ibis') { this.brace -= .57; this.twist += .14 }
    const base = guardFor(this.unit)?.fall ?? (this.unit === 'falcon' ? 1.93 : this.unit === 'bast' ? 2.05 : this.unit === 'oracle' ? 2.43 : this.unit === 'priest' ? 2.78
      : this.unit === 'jackal' ? (blade ? 1.59 : 1.26) : blade ? (head ? 2.12 : 1.75) : 1.54)
    const tempo = d.frost || blast ? 0.88 : scatter || knee ? 0.92 : d.shock || d.venom ? 1.07 : 1
    return base * tempo * (0.96 + variation * 0.08)
  }

  reset() {
    if (!this.applied) return
    for (let i = 0; i < this.joints.length; i++) this.joints[i].quaternion.copy(this.saved[i])
    this.applied = false
  }

  apply(body: Object3D, u: number, seconds: number) {
    const d = this.plan
    if (!d) return
    const king = this.unit === 'king', oracle = this.unit === 'oracle'
    const floating = oracle || this.unit === 'priest'
    // King braces on his palms at .18, cult catches on its elbows at .35.
    // The floating masks shed their last visible fragments around .68.
    const end = king ? 0.175 : floating ? 0.68 : 0.34
    if (u >= end) return
    for (let i = 0; i < this.joints.length; i++) this.saved[i].copy(this.joints[i].quaternion)
    this.applied = true
    const side = this.side
    const pulse = smooth(u, 0, this.peak) * (1 - smooth(u, this.peak, Math.min(end, this.peak + 0.14)))
    const lag = smooth(u, this.peak * 0.55, this.peak * 1.55) * (1 - smooth(u, this.peak * 1.55, end))
    const fold = smooth(u, this.peak, end * 0.55) * (1 - smooth(u, end * 0.55, end))
    const shock = d.shock ? d.shock * Math.sin(seconds * 49) * lag : 0
    const rattle = d.rattle ? d.rattle * Math.sin(seconds * 35) * pulse : 0
    const stiffness = d.frost ? 0.32 * lag : 0
    const jackal = this.unit === 'jackal'
    const pitch = this.recoil * pulse + this.fold * fold + 0.12 * shock - stiffness
    const yaw = side * (this.twist * pulse + 0.11 * rattle)
    const reach = this.brace * lag + stiffness + (floating ? (oracle ? -0.61 : 0.27) * fold : 0)
    const guard = (jackal ? 0.47 : king ? 0.19 : 0.28) * lag
    const j = this.joints
    j[0].rotateX(pitch * 0.63)
    j[0].rotateZ(-side * (jackal ? 0.26 : 0.13) * lag)
    j[1].rotateY(yaw)
    j[1].rotateX(pitch * 0.37 + (oracle ? 0.46 * fold : 0))
    j[2].rotateX(-this.neck * lag + 0.10 * rattle)
    j[3].rotateY(-yaw * 0.63)
    j[3].rotateZ(side * (0.19 * pulse + 0.16 * shock))
    // Shoulders share the chest's axes. Reach with the trailing arm first.
    j[4].quaternion.premultiply(this.turn.setFromEuler(this.angles.set(-guard, -yaw, reach + guard * side)))
    j[5].quaternion.premultiply(this.turn.setFromEuler(this.angles.set(guard, -yaw, -reach + guard * side)))
    j[6].rotateX(0.27 * shock + (side < 0 ? guard : -guard))
    j[7].rotateX(-0.23 * shock + (side > 0 ? guard : -guard))
    if (oracle) {
      // Ritual sets the baseline every frame. Lose altitude before the disc breaks.
      body.position.y -= 0.49 * fold
      body.rotation.y -= 1.43 * fold
    }
  }
}
