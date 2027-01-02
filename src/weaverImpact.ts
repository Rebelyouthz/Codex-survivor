import type { CombatEvent } from './combat.ts'
import { directWeapon, impactWeight, plainCutStep, transfers, type Transfer, impactTransfer } from './impactMotion.ts'
import { reaction } from './reaction.ts'
import { tightVolley } from './volleyImpact.ts'
import { impulsePath } from './impulsePath.ts'
import { deliveryOf } from './meshyAction.ts'

// Drive is signed: the thorax dips under an overhead load, arches on a
// rising cut. Bank shifts the load onto the legs on just one side.
const profiles = {
  puncture: { drive:.19, bank:.18, seconds:.22, check:.19, stagger:.14 },
  drill:    { drive:.33, bank:.12, seconds:.25, check:.24, stagger:.21 },
  shaft:    { drive:.28, bank:.24, seconds:.39, check:.56, stagger:.24 },
  blast:    { drive:.54, bank:.14, seconds:.36, check:.25, stagger:.09 },
  slash:    { drive:.34, bank:.52, seconds:.33, check:.22, stagger:.30 },
  low:      { drive:-.23,bank:.63, seconds:.30, check:.31, stagger:.34 },
  hook:     { drive:-.29,bank:.49, seconds:.42, check:.47, stagger:.32 },
  crush:    { drive:-.61,bank:.06, seconds:.26, check:.08, stagger:.04 },
  rise:     { drive:.59, bank:.19, seconds:.41, check:.37, stagger:.21 },
  draw:     { drive:-.34,bank:.21, seconds:.48, check:.48, stagger:.21 },
  lock:     { drive:.14, bank:.10, seconds:.43, check:.06, stagger:.07 },
  wither:   { drive:-.23,bank:.18, seconds:.49, check:.39, stagger:.29 },
  spark:    { drive:.22, bank:.18, seconds:.26, check:.18, stagger:.16 },
  storm:    { drive:-.34,bank:.09, seconds:.42, check:.12, stagger:.08 },
}

function profile(e: CombatEvent) {
  const family = deliveryOf(e), weapon = directWeapon(e), path = impulsePath(e, weapon)
  if (e.lingering) return profiles.wither
  if (e.powerId === 'lightning' || e.powerId === 'thunderhead') return profiles.storm
  if (e.bladeCut === 'rising' || path === 'upthrow') return profiles.rise
  if (e.bladeCut === 'plunge' || path === 'overhead') return profiles.crush
  if (e.edge === 'ring' || e.edge === 'saw' || path === 'snare') return profiles.low
  if (e.edge === 'hook' || path === 'hook') return profiles.hook
  if (e.bladeCut === 'stab') return profiles.drill
  if (e.edge || family === 'blade' || path === 'sweep') return profiles.slash
  if (path === 'draw' || e.affinity === 'water') return profiles.draw
  if (path === 'push' || family === 'explosion' || family === 'blunt') return profiles.blast
  if (family === 'scatter') {
    return weapon === 'shard' || weapon === 'frost' || tightVolley(e) ? profiles.blast : profiles.puncture
  }
  if (family === 'shaft' || path === 'point') return profiles.shaft
  if (e.element === 'electric' || e.round === 'electric') return profiles.spark
  if (e.element === 'ice') return profiles.lock
  if (e.element === 'poison' || family === 'flame' || path === 'shrivel') return profiles.wither
  if (family === 'beam' || path === 'surge') return profiles.spark
  if (weapon === 'keelbolt' || weapon === 'railgun' || weapon === 'machineGun' ||
      weapon === 'rifle' || weapon === 'revolver' || e.round === 'armor') return profiles.drill
  return profiles.puncture
}

/** One per rig. Copy scalars at contact because the combat queue is recycled. */
export class WeaverImpact {
  trace: Transfer = transfers[0]
  shape = profiles.puncture
  weight = 1
  cadence = 1
  twist = 1
  torque = .4
  side = 1
  row = 0
  shock = 0
  pain = 0
  roll = 0
  tremor = 0
  turn = 0
  private lastPain = 0
  private lastTurn = 0
  private lastRoll = 0
  private lastTremor = 0

  clear() {
    this.pain = this.turn = this.roll = this.tremor = 0
    this.lastPain = this.lastTurn = this.lastRoll = this.lastTremor = 0
  }

  read(e: CombatEvent, yaw: number) {
    // A volley redirects a moving thorax. Preserve the actual rendered
    // deflection, including its sign, through hit-stop and a same-tick kill.
    this.lastPain = this.pain
    this.lastTurn = this.turn
    this.lastRoll = this.roll
    this.lastTremor = this.tremor
    const shape = this.shape = profile(e)
    this.trace = impactTransfer(e)
    const leg = e.spiderLeg
    const cross = e.dx * Math.cos(yaw) - e.dy * Math.sin(yaw)
    const step = plainCutStep(e)
    const reach = leg !== undefined ? leg < 4 ? -1 : 1 : e.eccentricity || cross || .4
    this.side = reach < 0 ? -1 : 1
    this.row = leg !== undefined ? leg & 3 : e.zone === 'leg' ? 2 : e.zone === 'core' ? 1 : 0
    this.torque = step ? (step % 2 ? 1 : -1) * (.44 + .48 * Math.abs(reach)) : reach
    const contact = e.zone === 'head' ? 1.15 : leg !== undefined || e.zone === 'leg' ? .84 : 1
    const expansion = e.round === 'dumdum' ? 1.26 : e.round === 'hollow' ? 1.14 : e.round === 'armor' ? .86 : 1
    const attack = e.powerId || directWeapon(e) ? reaction(e) : undefined
    this.cadence = attack ? .75 + .77 * attack.recovery : 1
    this.twist = attack ? .76 + .18 * Math.min(3, attack.turn) : 1
    const force = attack ? .78 + .22 * attack.force : 1
    this.weight = Math.min(1.38, impactWeight(e) * expansion * contact * force * (step ? .88 + .08 * step : 1))
    this.shock = shape === profiles.storm ? 1 : e.element === 'electric' || e.round === 'electric' ? .49 :
      e.element === 'fire' ? .22 : 0
  }

  sample(age: number, heavy: boolean) {
    const p = this.shape, trace = this.trace
    const u = age / (p.seconds * this.cadence * trace.duration * (heavy ? 1.12 : 1))
    if (u >= 1) {
      this.pain = this.turn = this.roll = this.tremor = 0
      return
    }
    const out = (1 - u) ** 2 * this.weight * (heavy ? .7 : 1)
    const kick = Math.sin(Math.PI * 2 * u)
    const brace = Math.sin(Math.PI * Math.max(0, u - trace.delay) / (1 - trace.delay))
    const shift = (1.84 * kick - (p.check + trace.recoil) * brace) * out
    // The old load bleeds out faster on the light frame. Keep the two
    // envelopes bounded even when successive shots land on the same side.
    const release = Math.max(0, 1 - age / (heavy ? .126 : .094)) ** 2 * (1-u)
    const pain = p.drive * shift * (.56 + .44 * trace.drive)
    this.pain = Math.max(-1, Math.min(1, pain + this.lastPain * release))
    this.turn = Math.max(-1, Math.min(1, pain * this.torque + this.lastTurn * release))
    // A check on the far foot reverses the bank as the near socket
    // unloads. The glancing take rolls further into the bracing side.
    const bank = (.34 + .26 * trace.turn) * shift + (.15 + .49 * trace.turn) * out * brace
    this.roll = Math.max(-.26, Math.min(.26, this.lastRoll * release - this.side * p.bank * this.twist * bank))
    const shake = this.shock * Math.sin(age * (this.shock === 1 ? 78 : this.shock > .3 ? 56 : 31)) * .16 * out
    this.tremor = Math.max(-.23, Math.min(.23, shake + this.lastTremor * release))
  }
}
