import { wingMark } from './devilBatWounds.ts'
import { contactLight } from './impactLight.ts'
import * as THREE from 'three'
import { FLIGHT, SPECIES } from './bestiary.ts'
import type { CombatEvent, ElementId, Enemy } from './combat.ts'
import type { CreatureEffects } from './creatures.ts'
import { ContactMotion } from './contactMotion.ts'
import { roundStatus } from './electric.ts'
import { planDemise } from './demise.ts'
import { BatSurface } from './devilBatMesh.ts'
import { upload, uploadBatch } from './instanceUpload.ts'
import { meleeWarning } from './lessonAttack.ts'
import { reaction } from './reaction.ts'
import { batHeight, dive } from './shrike.ts'

const { smoothstep, damp, lerp } = THREE.MathUtils
const element: Record<ElementId, number> = { physical: 0, fire: 1, ice: 2, poison: 3, electric: 4 }
const LIVE = 256,
  FALLS = 36
// The authored Sable Devil spans 6.55 m and is 2.56 m nose to tail.
// At this scale an ordinary bat reaches ~1 m either side of its centre,
// matching the swept wing contacts and .41 m body radius in combat.
const BAT_SCALE = 1 / 3
const scratch = new THREE.Matrix4()
class Flight {
  gen = -1
  beat = 0
  airspeed = 0
  driftX = 0
  driftZ = 0
  skew = 0
  readonly contact = new ContactMotion()
  hitForce = 0
  payload = false
  hitTime = 0
  burstLeft = 0
  recovery = 1
  readonly shove = new THREE.Vector3()
  readonly offset = new THREE.Vector3()
  readonly carry = new THREE.Vector3()
  torque = 0
  impulse = 0
  carryRoll = 0
  carrySkew = 0
  // The damage that separated a wing can predate the fatal shot.
  tear = -1
  tearAlong = 0
  tearAcross = 0
  shorted = false
  leftWeb = 0
  rightWeb = 0
  hitWeb = 0
  pendingWeb = 0

  // A glancing shot can remove a wing on this very tick. Wait for the
  // simulation's final side before handing its mark to a loose membrane.
  mark(e: CombatEvent, hit: ContactMotion, side: number) {
    if (this.hitWeb && this.hitWeb !== side) this.commitWeb()
    const old = this.pendingWeb || (side < 0 ? this.leftWeb : this.rightWeb)
    this.pendingWeb = wingMark(e,hit,old)
    this.hitWeb = side
  }
  commitWeb(side = this.hitWeb) {
    if (side < 0) this.leftWeb = this.pendingWeb
    else this.rightWeb = this.pendingWeb
    this.hitWeb = this.pendingWeb = 0
  }
  cleanWeb() {
    this.leftWeb = this.rightWeb = this.hitWeb = this.pendingWeb = 0
  }

  recoil = 0
  roll = 0
  pitch = 0
  yaw = 0
  bank = 0
  size = 1
  lost = 0
  arm = 0
  wrist = 0
  fold = 0
  jaw = 0
  status = 0
  at = new THREE.Vector3()
}
class Fall extends Flight {
  age = 0
  life = 0
  landed = false
  discharged = false
  spin = 0
  tumble = 0
  spinY = 0
  drag = 0
  jolt = 0
  flat = 0
  velocity = new THREE.Vector3()
}

// Integrate drag over the actual airborne / sliding portion of a frame.
// Using the start velocity for the whole frame put the thud up to 12 cm
// off course, and could even change which side the animal came to rest on.
function drift(f: Fall, seconds: number, drag: number) {
  const damp = Math.exp(-drag*seconds), span = drag ? (1-damp)/drag : seconds
  f.at.x += f.velocity.x*span
  f.at.z += f.velocity.z*span
  f.velocity.x *= damp
  f.velocity.z *= damp
  f.yaw += f.spinY*(f.landed ? span : seconds)
  if (f.landed) f.spinY *= damp
}

function instance() {
  return new THREE.InstancedBufferAttribute(new Float32Array((LIVE + FALLS) * 4), 4).setUsage(THREE.DynamicDrawUsage)
}

/** The saved breed key 'mothman' now wears the Sable Devil. Every wing, body
 * and loose piece shares one indexed mesh, including the animated shadow. */
export class DevilBats {
  readonly surface = new BatSurface(false, LIVE + FALLS, true)
  readonly mesh = this.surface.mesh
  private readonly hinges = instance()
  private readonly temper = instance()
  private readonly motion = instance()
  // Eight bytes per bat, updated only when a marked instance changes.
  private readonly membrane = new THREE.InstancedBufferAttribute(new Uint16Array((LIVE+FALLS)*4),4)
    .setUsage(THREE.DynamicDrawUsage)
  private webStart = LIVE+FALLS
  private webEnd = 0
  private readonly bats = Array.from({ length: LIVE }, () => new Flight())
  private readonly falls = Array.from({ length: FALLS }, () => new Fall())
  private next = 0
  constructor() {
    const m = this.mesh
    m.name = 'Sable Devil'
    m.geometry.setAttribute('hinges', this.hinges)
    m.geometry.setAttribute('temper', this.temper)
    m.geometry.setAttribute('motion', this.motion)
    m.geometry.setAttribute('membrane', this.membrane)
    m.count = 0
  }
  begin() {
    this.mesh.count = 0
  }

  private draw(b: Flight, warn: number, flash: number, twist: number, stride: number, fade = 0) {
    const i = this.mesh.count
    if (i >= LIVE + FALLS) return
    scratch
      .makeRotationFromEuler(turn.set(b.pitch, b.yaw, b.roll, 'YXZ'))
      .scale(scale.setScalar(b.size))
      .setPosition(b.at.x + b.offset.x, b.at.y + b.offset.y, b.at.z + b.offset.z)
    this.mesh.setMatrixAt(i, scratch)
    this.hinges.setXYZW(i, b.arm, b.wrist, b.fold, b.jaw)
    this.temper.setXYZW(i, warn, flash, b.status, b.lost)
    this.motion.setXYZW(i, b.beat, twist, stride, fade)
    const web = this.membrane.array, k = 4*i
    if ((web[k]<<16 | web[k+1]) !== b.leftWeb || (web[k+2]<<16 | web[k+3]) !== b.rightWeb) {
      this.membrane.setXYZW(i,b.leftWeb>>>16,b.leftWeb & 65535,b.rightWeb>>>16,b.rightWeb & 65535)
      this.webStart = Math.min(this.webStart,i)
      this.webEnd = Math.max(this.webEnd,i+1)
    }
    this.mesh.count++
  }

  live(e: Enemy, heading: number, dt: number, visible: boolean, gore: number) {
    const b = this.bats[e.id % LIVE]
    const first = b.gen !== e.generation
    if (first) {
      b.gen = e.generation
      b.yaw = heading
      b.beat = (e.id * 1.73 + e.generation * 2.7) % 6.28
      b.size = BAT_SCALE * (e.bulk ?? 1) * (e.breed ? 1.16 : e.shrike ? 1.04 : 0.91 + 0.045 * Math.sin(b.beat))
      b.burstLeft = b.hitTime = b.bank = b.lost = b.pitch = b.roll = b.airspeed = 0
      b.driftX = b.driftZ = b.skew = b.impulse = 0
      b.tear = -1
      b.cleanWeb()
    }
    const torn = e.crippled || e.lostArm || 0
    if (gore <= 0) b.cleanWeb()
    else if (b.hitWeb) b.commitWeb(torn && !b.lost ? torn : b.hitWeb)
    if (torn && !b.lost && !first && gore > 0) this.detach(b, torn, b.hitTime ? b.contact : undefined)
    b.tear = -1
    b.lost = gore > 0 ? torn : 0
    const down = !!torn && e.z < 0.06
    const strike = e.strike === undefined ? undefined : SPECIES.mothman.strikes[e.strike]
    const swoop = strike?.shape === 'leap'
    const warning = strike
      ? strike.windup - (swoop ? FLIGHT : 0)
      : e.shrike
        ? dive.warning
        : torn
          ? meleeWarning(false)
          : 0.46
    const rush = e.chargeTime || (swoop ? e.telegraph > 0 && e.telegraph <= FLIGHT : false)
    const windup = !rush && e.telegraph > 0 ? smoothstep(1 - (e.telegraph - (swoop ? FLIGHT : 0)) / warning, 0, 1) : 0
    // The flight lane becomes dangerous before landing. Drive the wings
    // down on launch, then brake with the wrists as the dive levels out.
    // The short ground bite has its own snap at the actual contact tick.
    const impact = strike ? (e.strikeTime ?? (strike.windup - e.telegraph)) - strike.windup : 0
    const divePhase = swoop ? smoothstep(impact, -FLIGHT, 0) : 0
    const brake = swoop ? smoothstep(impact, -.11, .047)*(1-smoothstep(impact, .047, .28)) : 0
    const snap = strike && !swoop ? smoothstep(impact, -.17, -.02)*(1-smoothstep(impact, 0, .18)) : 0
    const delta = Math.atan2(Math.sin(heading - b.yaw), Math.cos(heading - b.yaw))
    b.yaw += rush || windup > 0.65 ? delta : damp(0, delta, 11, dt)
    b.bank = damp(b.bank, THREE.MathUtils.clamp(delta * -0.53, -0.42, 0.42), 8, dt)
    b.hitTime = Math.max(0, b.hitTime - dt)
    if (b.burstLeft > 0) b.burstLeft -= dt
    const hit = b.hitTime / b.recovery
    const contact = b.contact
    const kick = hit ? hit * Math.sin((1 - hit) * Math.PI * 1.6) * contact.transfer : 0
    // Keep visual recoil out of the airspeed measurement. A second shot
    // starts from the displaced pose, even if it arrives from another angle.
    if (hit) {
      const progress = 1 - hit
      const drive = Math.sin(Math.PI * progress) * hit * hit * 2.64
      const sink = Math.sin(Math.PI * smoothstep(progress, contact.lag, 1))
      b.offset.copy(b.carry).multiplyScalar(hit ** 4).addScaledVector(b.shove, drive)
      if (!down) b.offset.y -= sink * Math.min(.21, b.hitForce * contact.transfer *
        (contact.zone === 'arm' ? .113 : contact.load === 'scatter' ? .086 : .041))
    } else b.offset.setScalar(0)
    b.status = e.held > 0 ? element.ice : e.statusTime > 0 ? element[e.statusElement] : 0
    const arc = b.status === element.electric && !roundStatus(e)
    const shock = arc ? .19 * Math.cos(b.beat * 2.3) *
      (e.statusPower === 'lightning' ? smoothstep(e.statusTime, 1.64, 2.1) : 1) : 0
    // A pierced wing trails on one side. Shot clouds stall both wings.
    // Electric rounds catch at the wrist, lightning locks both shoulders.
    const recoil = hit ? Math.sin(Math.PI * hit) * hit : 0
    const stall = contact.reflex === 'wash' ? .61 * recoil : contact.load === 'scatter' ? .67 * recoil * contact.transfer : 0
    const trail = contact.load === 'shaft' ? (b.payload ? .74 : .44) * recoil
      : contact.reflex === 'current' ? .36 * recoil * Math.cos(13 * hit) : 0
    const flare = contact.reflex === 'heat' ? .45 * recoil : 0
    // Measure travel in the ground plane. Ignoring the body bob avoids
    // feeding the wing stroke back into the airspeed on the next frame.
    if (!first && dt > 0) {
      const x = e.x - b.at.x, z = e.y - b.at.z
      const travel = Math.hypot(x, z)
      const rate = 1 / Math.max(dt, travel / 9)
      b.airspeed = damp(b.airspeed, travel * rate, 7, dt)
      b.driftX = x * rate
      b.driftZ = z * rate
    }
    const cruise = smoothstep(b.airspeed, 0.65, 5.8)
    const rate = down ? 16 : rush ? 7 : (20 - 4.7 * cruise) * BAT_SCALE / b.size
    b.beat += dt * rate * (b.status === element.ice ? 0.42 : 1)
    const t = b.beat
    const sweep = t - 0.18 * Math.cos(t)
    const stroke = Math.sin(sweep)
    const glide = smoothstep(Math.cos(t * 0.143), 0.53, 1) * 0.79 * cruise
    const pulse = (1 - glide) * (1 - windup) * (1 - 0.15 * cruise) * (1 - brake)
    const wing = 0.21 + 0.63 * stroke * pulse
    const open = rush ? 0 : windup
    const stiffness = contact.reflex === 'cold' ? .86 * hit : 0
    const speed = first ? 1 : 1 - Math.exp(-22 * dt * (1 - stiffness))
    const root = down ? .3 : rush ? .04 : wing + .57 * open + shock - .25 * kick + stall + flare
    b.arm = lerp(b.arm, root + .39 * brake - .47 * snap, speed)
    b.wrist = lerp(
      b.wrist,
      (down ? -.47 : rush ? -.24 : .54 * Math.sin(sweep - 1.42) * pulse - .16 - .12 * open - stall - flare + trail)
        + .41 * brake - .24 * snap,
      speed,
    )
    // The hand closes on recovery, then spreads before the power stroke.
    const tuck = 0.38 * pulse * Math.max(0, Math.cos(sweep - 0.38))
    const fold = down ? .93 : rush ? .87 : .084 + tuck - .12 * open + .5 * stall + Math.abs(shock)
    b.fold = lerp(b.fold, Math.max(0,fold - .39 * brake + .21 * snap), speed)
    const bite = rush ? .42 + .17 * divePhase : .65 * open
    b.jaw = lerp(b.jaw, .1 + bite * (1 - snap) + .05 * stroke + Math.abs(kick) * .4, speed)
    const hold = hit ** 4
    const roll = THREE.MathUtils.clamp(hold*b.carryRoll + kick*b.torque,-1.47,1.47)
    b.impulse = THREE.MathUtils.clamp(roll,b.impulse-22*dt,b.impulse+22*dt)
    b.roll =
      b.bank + b.impulse + shock + (down ? 0.09 * stroke : torn ? -0.61 * torn : 0.055 * Math.sin(t * 0.43))
    b.pitch = lerp(
      b.pitch,
      (rush ? .27 + .27 * divePhase : down ? -.32 : -.09 - .28 * open)
        + .088 * stroke * pulse - b.recoil * kick + .52 * snap - .27 * brake,
      speed,
    )
    b.at.set(
      e.x,
      batHeight(e) + (down ? .018 * Math.abs(stroke) : -.049 * stroke * pulse)
        - .12 * snap + .08 * brake,
      e.y,
    )
    const twist = THREE.MathUtils.clamp(hold*b.carrySkew + b.torque*kick*.47 - contact.side*trail,-.85,.85)
    b.skew = THREE.MathUtils.clamp(twist,b.skew-14*dt,b.skew+14*dt)
    if (visible) this.draw(b, open, .105 * contactLight(b.burstLeft + .01), b.skew,
      (down ? .72 : .09) * stroke + .48 * brake - .33 * snap)
    return true
  }

  hit(event: CombatEvent) {
    const b = this.bats[(event.targetId ?? 0) % LIVE]
    if (event.lingering || b.gen !== event.targetGeneration) return true
    const a = reaction(event)
    const volley = b.hitTime>0 && b.burstLeft>0 && a.force<=b.hitForce*1.35
    const held = volley ? .64*b.hitTime/b.recovery : 0
    b.payload = !!event.openedPayload
    const part = (1-.4*held)*(event.primed ? 1.14 : 1)*(b.payload ? 1.15 : 1)
    b.hitForce = a.force
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw)
    const contact = b.contact
    contact.read(event, event.dx * s + event.dy * c, event.dx * c - event.dy * s, b.beat)
    if (event.zone === 'arm' && !b.lost && event.source !== 'round-arc') {
      // The bat faces +Z. Convert the actual world contact to local X
      // before recoil changes its bearing. A central hit uses the zone.
      const offset = (event.x-b.at.x)*c - (event.y-b.at.z)*s
      b.mark(event,contact,Math.abs(offset) > .6*b.size ? Math.sign(offset) : contact.side)
    }
    if (event.zone==='arm' && b.tear<0 && !b.lost) {
      b.tear = wingImpulse(contact)
      b.tearAlong = contact.along
      b.tearAcross = contact.across
      b.shorted = contact.reflex==='current'
    }
    const { trace } = contact
    const speed = a.velocity * contact.transfer * trace.drive
    const wing = event.zone==='arm'
    const tip = event.limbPoint ?? .5
    // Close shots exchange momentum instead of restarting the whole
    // stall. Rebase the next stroke on the bank the player actually saw.
    b.carry.copy(b.offset)
    b.carryRoll = b.impulse
    b.carrySkew = b.skew
    const push = part*.23*Math.tanh(speed/8)*(wing ? .86-.34*tip : 1)/(Math.hypot(event.dx,event.dy)||1)
    b.shove.multiplyScalar(held)
    b.shove.x += event.dx*push
    b.shove.z += event.dy*push
    b.shove.y = Math.min(.16,b.shove.y+part*.046*a.lift*contact.transfer*trace.lift)
    b.shove.clampLength(0,.27)
    const torque = contact.side*(Math.min(.99,a.turn)*(wing ? .69+1.62*tip : .85) + .38*trace.turn) - .22*contact.across
    b.torque = THREE.MathUtils.clamp(b.torque*held+part*torque,-2.16,2.16)
    const lever = event.zone==='head' ? .42+.38*tip : .37
    b.recoil = THREE.MathUtils.clamp(b.recoil*held+part*a.force*lever*(.44-.75*contact.along)*(.54+.46*trace.pitch),-1.6,1.6)
    // A volley may rebase the pose. It must not extend the reaction or
    // restart its own window, even while the bat is off screen.
    if (!volley) {
      b.burstLeft = .095
      b.hitTime = a.recovery*trace.duration
    }
    b.recovery = b.hitTime
    return true
  }

  private drop(b: Flight) {
    const f = this.falls[this.next++ % FALLS]
    f.at.copy(b.at).add(b.offset)
    f.size = b.size
    f.arm = b.arm
    f.wrist = b.wrist
    f.fold = b.fold
    f.jaw = b.jaw
    f.roll = b.roll
    f.pitch = b.pitch
    f.yaw = b.yaw
    f.lost = b.lost
    f.leftWeb = b.leftWeb
    f.rightWeb = b.rightWeb
    f.status = b.status
    f.beat = b.beat
    f.skew = b.skew
    f.jolt = 0
    f.age = 0
    f.life = 5
    f.landed = false
    f.discharged = f.payload = false
    return f
  }

  private detach(b: Flight, side: number, contact?: ContactMotion) {
    const f = this.drop(b)
    const x = Math.cos(b.yaw) * side,
      z = -Math.sin(b.yaw) * side
    f.lost = side * 2
    // Undo batPose's wing origin in the actual banked frame. Keeping
    // the struck shoulder angle avoids a visible jump on separation.
    const pivot = scale.set(1.12 * side, .08, 0).applyEuler(turn.set(b.pitch, b.yaw, b.roll, 'YXZ'))
    f.at.addScaledVector(pivot, b.size)
    f.arm += side * b.skew
    f.skew = 0
    const first = b.tear>=0
    const impulse = first ? b.tear : contact ? wingImpulse(contact) : 0
    const along = (first ? b.tearAlong : contact?.along ?? 0) * impulse
    const across = (first ? b.tearAcross : contact?.across ?? 0) * impulse
    f.velocity.set(
      x * 1.7 + side * (x * across - z * along) + .43 * b.driftX,
      1.25 + .22 * impulse,
      z * 1.7 + side * (z * across + x * along) + .43 * b.driftZ,
    )
    f.spin = side * (4 + impulse)
    f.spinY = side * 4.5 - across
    f.tumble = 3 - along
    f.discharged = first ? b.shorted : contact?.reflex === 'current'
    f.life = 3
    f.drag = 5
  }

  fell(e: CombatEvent, distance: number, gore: number) {
    const b = this.bats[(e.targetId ?? 0) % LIVE]
    if (b.gen !== e.targetGeneration) {
      b.cleanWeb()
      b.at.set(e.x, Math.max(e.z, .17), e.y)
      b.offset.setScalar(0)
      b.tear = -1
      b.yaw = Math.atan2(-e.dx, -e.dy)
      b.lost = b.pitch = b.roll = b.arm = b.wrist = b.fold = 0
      b.skew = b.driftX = b.driftZ = b.beat = b.jaw = b.status = 0
      b.size = BAT_SCALE * (e.breed ? 1.16 : .91)
    }
    const plan = planDemise(e, SPECIES.mothman, (e.targetId ?? 0) * 43 + (e.targetGeneration ?? 0) * 17, distance)
    const impulse = reaction(e)
    const struck = b.hitWeb
    if (gore <= 0) b.cleanWeb()
    else if (struck) b.commitWeb(e.lostWing || struck)
    const fall = this.drop(b)
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw)
    const contact = fall.contact
    contact.read(e, e.dx * s + e.dy * c, e.dx * c - e.dy * s, b.beat, e.pelletTravel ?? distance)
    fall.discharged = contact.reflex === 'current'
    fall.payload = !!e.openedPayload && !e.lingering
    const side = contact.side
    if (gore <= 0) fall.lost = 0
    // A hit and its paired kill share one hole. If the body appeared and
    // died between draws, only the kill has a live instance to write to.
    else if (e.zone === 'arm' && !struck && !e.lingering && !b.lost) {
      b.mark(e,contact,e.lostWing || side)
      b.commitWeb()
      fall.leftWeb = b.leftWeb
      fall.rightWeb = b.rightWeb
    }
    // Lightning can char the carcass as well. Keep its initial lock
    // separate from the much smaller local electric-round discharge.
    fall.status = plan.frost ? element.ice : e.element === 'electric' ? element.electric
      : plan.char ? element.fire : element[e.element]
    // Two impacts can land before live() has a chance to detach the first wing.
    // Honour the original side even when the fatal shot hit the opposite shoulder.
    const sever = !e.lingering && e.source !== 'round-arc' &&
      (plan.slice || plan.burst || plan.finish === 'clean' || e.zone === 'arm')
    if (!b.lost && gore > 0 && (e.lostWing || sever)) {
      b.status = fall.status
      fall.lost = e.lostWing || (e.zone === 'arm' && struck) || side
      this.detach(b, fall.lost, contact)
    }
    // Preserve part of the flight vector. A diving bat carries past
    // the hit, even when the killing round crosses its course sideways.
    const { trace } = contact
    const push = (.55 * plan.forward + .45 * impulse.velocity * contact.transfer) * (fall.payload ? 1.15 : 1) * trace.drive / (Math.hypot(e.dx, e.dy) || 1)
    fall.velocity.set(
      e.dx * push + (e.diveX === undefined ? .43 * b.driftX : 4.5 * e.diveX),
      (.6 * plan.up + .4 * impulse.lift * contact.transfer) * trace.lift,
      e.dy * push + (e.diveY === undefined ? .43 * b.driftZ : 4.5 * e.diveY),
    )
    const rigid = fall.status === element.ice
    const tumble = contact.load === 'scatter' ? 3.4 : contact.load === 'shaft' ? 1 : 1.6
    fall.tumble = rigid ? .64 : plan.tumble || impulse.force * tumble * (.5 - .7 * contact.along)
    fall.spinY = rigid ? .18 * side : plan.spin + side * impulse.turn - 1.3 * contact.across
    const roll = contact.load === 'edge' ? 5 : contact.load === 'shaft' ? 4.5 : contact.load === 'scatter' ? 1.5 : 3.6
    fall.spin = rigid ? .41 * side : (-fall.lost || side) * (roll + impulse.turn) * contact.transfer
    fall.tumble *= .67 + .33 * trace.pitch
    fall.spinY += side * trace.turn * (rigid ? .39 : 2.16)
    fall.spin *= .58 + .42 * trace.drive
    // A round through the wing pulls its shoulder along the shot line.
    // A side impact at the snout yaws the bat in the opposite frame.
    if (!rigid && contact.transfer && (contact.load === 'bullet' || contact.load === 'shaft' || contact.load === 'scatter')) {
      const lever = contact.zone === 'arm' ? -side * contact.along : contact.zone === 'head' ? contact.across : 0
      fall.spinY += lever * Math.min(4.6, .69 * impulse.velocity * contact.transfer)
    }
    fall.drag = impulse.friction * (.58 + plan.slide) / trace.duration
    if (fall.status === element.ice || plan.brittle) fall.life = 1.2
    b.gen = -1
    return true
  }

  finish(dt: number, fx: CreatureEffects | undefined, gore: number) {
    for (const f of this.falls) {
      if (!f.life) continue
      if (gore <= 0) {
        f.cleanWeb()
        // Switching gore off while a wing is still in flight restores the
        // intact body. Retire the detached part to avoid a duplicate.
        if (Math.abs(f.lost) > 1) {
          f.life = 0
          continue
        }
        f.lost = 0
      }
      f.age += dt
      if (f.age >= f.life) {
        f.life = 0
        continue
      }
      const wing = Math.abs(f.lost) > 1
      const floor = (wing ? 0.1 : 0.33) * f.size
      const gravity = wing ? 8.7 : 15.6
      let slide = dt
      if (!f.landed && dt>0) {
        const height = Math.max(0,f.at.y-floor), vy = f.velocity.y
        const touch = height + (vy-gravity*dt*.5)*dt <= 0
        const air = touch ? Math.min(dt,(vy+Math.sqrt(vy*vy+2*gravity*height))/gravity) : dt
        slide -= air
        drift(f,air,wing ? 1.4 : .84)
        f.roll += f.spin*air
        f.pitch += f.tumble*air
        f.at.y = floor+height+(vy-gravity*air*.5)*air
        f.velocity.y -= gravity*air
        if (touch) {
          f.at.y = floor
          f.landed = true
          f.flat = Math.round(f.roll/Math.PI)*Math.PI
          if (!wing && f.status !== element.ice) {
            // Friction catches the underside first. Resolve the incoming
            // velocity in the body's frame before the slide loses speed.
            const s = Math.sin(f.yaw), c = Math.cos(f.yaw)
            f.jolt = Math.min(1, Math.max(0, -f.velocity.y / 7))
            f.tumble = .24 * f.tumble + .62 * (s * f.velocity.x + c * f.velocity.z)
            f.spin = .24 * f.spin - .62 * (c * f.velocity.x - s * f.velocity.z)
          }
          fx?.thud(f.at.x, f.at.z, (wing ? 0.19 : 0.61) * f.size)
          if (gore > 0 && f.status !== element.ice) fx?.stain(f.at.x, f.at.z, (wing ? 0.18 : 0.49) * f.size, 'blood')
          if (f.status === element.ice) {
            for (let i = 0; i < 9; i++)
              fx?.spark(f.at.x, f.at.y, f.at.z, Math.cos(i * 7) * 2, 2 + (i % 3), Math.sin(i * 7) * 2, 'ice')
            f.life = Math.min(f.life, f.age-slide+.22)
          }
          f.velocity.y = f.velocity.y < -2 ? -f.velocity.y*.19 : 0
        }
      }
      if (f.landed && slide>0) {
        drift(f,slide,f.drag)
        if (f.at.y>floor || f.velocity.y) {
          f.at.y += (f.velocity.y-gravity*slide*.5)*slide
          f.velocity.y -= gravity*slide
          if (f.at.y<=floor) {
            f.at.y = floor
            f.velocity.y = 0
          }
        }
        // Ground friction pulls the roll flat while the first impact
        // still acts through the shoulder. Integrate both decays once.
        const lean = Math.exp(-9*slide), bank = Math.exp(-10*slide)
        const release = f.jolt ? Math.exp(-13*slide) : 0
        f.pitch = f.pitch*lean + f.tumble*f.jolt*(lean-release)/4
        f.roll = f.flat+(f.roll-f.flat)*bank + f.spin*f.jolt*(bank-release)/3
        f.jolt *= release
        if (f.jolt<.001) f.jolt = 0
      }
      if (f.status === element.electric && f.age > (f.discharged ? .17 : .47))
        f.status = f.discharged ? 0 : element.fire
      let twist = f.skew * (1 - smoothstep(f.age, 0, .12))
      if (f.status !== element.ice) {
        // The last failed power stroke decays before landing. A separated
        // wing has no muscle drive, even if its pool slot held a whole bat.
        const contact = f.contact
        const effort = wing || f.landed ? 0 : 1 - smoothstep(f.age, .07, .39)
        const lock = contact.reflex === 'arc' ? effort : 0
        const flare = contact.reflex === 'heat' ? effort : 0
        const spread = contact.load === 'scatter' ? effort * Math.min(1, contact.transfer) : 0
        if (effort) {
          const catchAt = contact.reflex === 'current' ? .35 * Math.cos(f.age * 39)
            : contact.load === 'shaft' ? f.payload ? .72 : .46 : .16
          // The intact wing attempts one last braking stroke. A stiff
          // electrical lock suppresses it just as it does the normal beat.
          const stretch = f.lost && !lock
            ? -f.lost * Math.sin(Math.min(1, f.age * 3.9) * Math.PI) * .68 * effort
            : -contact.side * catchAt * effort
          twist += stretch * smoothstep(f.age, 0, .12)
        }
        if (wing) {
          f.arm = damp(f.arm, 0, 6, dt)
          f.wrist = damp(f.wrist, 0, 8, dt)
          f.fold = damp(f.fold, 0, 7, dt)
        } else {
          f.arm = damp(f.arm, f.landed ? -.11 : .48 - .61 * lock + .35 * flare - .39 * spread, 12, dt)
          f.wrist = damp(f.wrist, f.landed ? .8 * f.jolt : -.8 + .46 * spread - .2 * flare, 11, dt)
          f.fold = damp(f.fold, .58 + .32 * lock - .5 * spread, 9, dt)
        }
      }
      this.draw(
        f,
        0,
        .075 * contactLight(.105 - f.age),
        twist,
        0,
        smoothstep(f.age, f.life - Math.min(0.8, f.life * 0.26), f.life),
      )
    }
    this.mesh.visible = this.mesh.count > 0
    if (!this.mesh.visible) return
    uploadBatch(this.mesh)
    upload(this.hinges, 0, this.mesh.count)
    upload(this.temper, 0, this.mesh.count)
    upload(this.motion, 0, this.mesh.count)
    if (this.webEnd) {
      upload(this.membrane,this.webStart,this.webEnd)
      this.webStart = LIVE+FALLS
      this.webEnd = 0
    }
  }

  get remains() {
    let count = 0
    for (const f of this.falls) if (f.life) count++
    return count
  }
  clear() {
    this.begin()
    this.mesh.visible = false
    for (const f of this.falls) f.life = 0
    for (const b of this.bats) b.gen = -1
  }
  dispose() {
    this.surface.dispose()
  }
}
function wingImpulse(contact:ContactMotion) {
  return (contact.load === 'scatter' ? 3.8 : contact.load === 'edge' ? 2.7 : 1.4)*contact.transfer
}
const turn = new THREE.Euler()
const scale = new THREE.Vector3()
