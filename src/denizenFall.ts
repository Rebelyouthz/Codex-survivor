import { electricRound } from './electric.ts'
import { deliveryOf } from './meshyAction.ts'
import { footprint } from './impactSurface.ts'
import { reaction } from './reaction.ts'
import { directWeapon, impactTransfer, impactWeight, transfers, type Transfer } from './impactMotion.ts'
import * as T from 'three'
import { denizens, type Denizen } from './burrow.ts'
import type { CombatEvent, ElementId } from './combat.ts'
import { intensity, transfer, widening } from './woundTrack.ts'

type Skin = T.SkinnedMesh<T.BufferGeometry, T.MeshStandardMaterial>
const { sin, cos, PI, exp } = Math
const clamp = (n: number) => Math.min(1, Math.max(0, n))
const ease = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n))
const neckFall = [0,0,.81,.89,.48,-.18,0,0]
const rim = { fire: 0xff7c2d, ice: 0xa2edff, poison: 0xa9d635, electric: 0x6bbaff, physical: 0xffd18a }

// Bind-space centres at the carapace, neck and jaw of each shipped model.
const surface = {
  worm:   { head: [0,.28,.31], core: [.012,.03,.175], leg: [.05,-.161,.015] },
  snake:  { head: [-.21,.359,.04], core: [-.13,.14,-.066], leg: [0,-.339,.014] },
  scarab: { head: [0,.018,.229], core: [0,.105,-.099], leg: [0,-.077,.046] },
}
function kick(e: CombatEvent) {
  if (e.lingering) return 0
  // A torn-off leech drops close to Liv, regardless of her held weapon.
  if (e.denizen === 'worm' && e.source === 'counter') return .25
  if (e.source === 'pool' || e.source === 'flame' || e.source === 'bleed') return .04
  const weapon = directWeapon(e)
  if (!weapon) return reaction(e).force * .56
  switch (weapon) {
    case 'rocket': case 'mortar': return .96
    case 'shotgun': case 'sunjaw': case 'blunderbuss': case 'saltshot': return .78
    case 'rifle': case 'railgun': case 'harpoon': return .54
    case 'machineGun': case 'crossbow': case 'revolver': return .4
    case 'smg': case 'nailer': return .16
    case 'pistol': return .25
    default: return footprint(e) < 0 ? .46 : reaction(e).force * .36
  }
}

/** Draw directly on the original skin. The marks follow the joint weights,
 * cost no extra passes, and only upload on actual contact or reuse. */
class Scuffs {
  private centre = new Int32Array(8)
  private channel = new Int32Array(8).fill(-1)
  private point = new T.Vector3()
  private direction = new T.Vector3()
  private inverse = new T.Quaternion()
  private last = -1
  private dirty = false
  reset(body?: Skin) {
    if (!this.dirty) return
    this.dirty = false
    this.channel.fill(-1)
    this.last = -1
    if (!body) return
    const color = body.geometry.getAttribute('color')
    color.array.fill(255)
    color.needsUpdate = true
  }
  /** The combat event uses a rough horizontal collision cylinder. Return
   * the posed surface at the painted wound for particles. Keep the original
   * simulation event intact for XP, positional audio and replay. */
  contact(body: Skin, type: Denizen, e: CombatEvent, blood: number, paired: boolean, rendered: boolean) {
    const tick = e.lingering || e.source === 'pool' || e.source === 'flame' || e.source === 'bleed'
    const reuse = this.last >= 0 && (paired || tick)
    this.direction.set(e.dx,0,e.dy).normalize()
    if (rendered) this.direction.applyQuaternion(this.inverse.copy(body.quaternion).invert())
    if (!reuse && !tick) this.last = this.stamp(body,type,e,blood)
    if (!rendered || this.last < 0) return e
    body.updateMatrixWorld(true)
    const p = this.at(body,this.last)
    const contact = {...e, x:p.x, y:p.z, z:p.y}
    // A kill shares the entry. Only the original hit owns an exit spray.
    if (e.perforated && e.type === 'hit') {
      this.at(body,this.stamp(body,type,e,blood,true))
      contact.exitX = p.x
      contact.exitY = p.z
      contact.exitZ = p.y
    }
    return contact
  }
  private at(body: Skin, index: number) {
    return body.getVertexPosition(index,this.point).applyMatrix4(body.matrixWorld)
  }
  private stamp(body: Skin, type: Denizen, e: CombatEvent, blood: number, exit = false) {
    const {x,y,z} = this.direction
    const pos = body.geometry.getAttribute('position')
    const color = body.geometry.getAttribute('color')
    const id = (e.woundId ?? 0) - 1
    const slot = ((id & 3) << 1) + (exit ? 1 : 0)
    const group = id >= 0 && id === this.channel[slot]
    let at = group ? this.centre[slot] : -1
    if (at < 0) {
      const centre = surface[type][e.zone === 'arm' ? 'core' : e.zone]
      const side = .105 * (e.eccentricity ?? 0)
      const reach = (type === 'scarab' ? .218 : .128) * (exit ? 1 : -1)
      const jaw = type === 'worm' && e.source === 'counter' && e.weapon === 'pistol' && e.zone === 'head'
      const tx = jaw ? 0 : centre[0] + x*reach + z*side
      const ty = jaw ? .27 : centre[1] + .075*(e.scatter ?? 0) + y*reach
      const tz = jaw ? .448 : centre[2] + z*reach - x*side
      let nearest = Infinity
      for (let i=0; i<pos.count; i++) {
        const d = (pos.getX(i)-tx)**2 + (pos.getY(i)-ty)**2 + (pos.getZ(i)-tz)**2
        if (d < nearest) { nearest = d; at = i }
      }
      if (id >= 0) {
        this.centre[slot] = at
        this.channel[slot] = id
      }
    }
    const radius = footprint(e)
    const cut = radius < 0
    const bore = Math.abs(radius)
    const r = Math.min(.131, (.043 + bore*.74)*Math.sqrt(widening(e,exit))) / (cut ? 1.68 : 1)
    const cx = pos.getX(at), cy = pos.getY(at), cz = pos.getZ(at)
    const red = e.element === 'physical' && blood > 0
    const hot = e.element === 'fire'
    const cold = e.element === 'ice'
    const ink = color.array
    for (let i=0; i<pos.count; i++) {
      const dx = pos.getX(i)-cx, dy = pos.getY(i)-cy, dz = pos.getZ(i)-cz
      let d = dx*dx + dy*dy + dz*dz
      if (cut) d -= .93*((z*dx - x*dz)*.8 + dy*.6)**2
      if (d >= r*r) continue
      const t = ease(d/(r*r)), core = (1-t)**3, edge = 4*t*(1-t)
      ink[3*i] = Math.min(ink[3*i], 255 - 227*core - (cold ? 150 : 20)*edge)
      ink[3*i+1] = Math.min(ink[3*i+1], 255 - 244*core - (red ? 195 : hot ? 118 : 76)*edge)
      ink[3*i+2] = Math.min(ink[3*i+2], 255 - 241*core - (cold ? 0 : red || hot ? 166 : 68)*edge)
    }
    color.needsUpdate = true
    this.dirty = true
    return at
  }
}

/** One live visitor. Capture its *rendered* joints/transform, including
 * hand-held poses, before starting the fall. No world-to-ground snap. */
export class DenizenFall {
  private scuffs = new Scuffs()
  private from = new T.Vector3()
  private scale = new T.Vector3()
  private orientation = new T.Quaternion()
  private saved = Array.from({length:13},()=>new T.Quaternion())
  private turn = new T.Euler(0,0,0,'YXZ')
  private side = 1
  private forward = 0
  private angle = 0
  private force = 0
  private wave = 0
  private trace: Transfer = transfers[0]
  private wash = false
  private pace = 1
  private spread = 0
  private pin = 0
  private current = false
  private struck = 1
  private band = 0
  private element: ElementId = 'physical'
  private cut = false
  private x = 0
  private z = 0
  private age = Infinity
  private landing = 0
  private epoch = -1
  private slot = -1
  rendered = false
  dying = false

  clear(body?: Skin) {
    this.rendered = this.dying = false
    this.age = Infinity
    this.epoch = this.slot = -1
    this.scuffs.reset(body)
  }
  track(body: Skin, id?: number, generation?: number) {
    if (id === undefined || generation === undefined || (id === this.slot && generation === this.epoch)) return
    this.clear(body)
    this.slot = id
    this.epoch = generation
  }
  hit(body: Skin, type: Denizen, e: CombatEvent, killed: boolean, blood: number) {
    this.track(body,e.targetId,e.targetGeneration)
    if (this.dying) return e
    const paired = killed && this.age===0 && e.source!=='counter'
    const contact = this.scuffs.contact(body,type,e,blood,paired,this.rendered)
    if (e.lingering && !killed) return contact
    const yaw = this.rendered ? body.rotation.y : 0
    const rx = e.dx*cos(yaw)-e.dy*sin(yaw), rz = e.dy*cos(yaw)+e.dx*sin(yaw)
    const dist = Math.hypot(rx,rz) || 1
    const grazing = e.eccentricity ?? 0
    this.element = e.source === 'shatter' ? 'ice' : e.element
    this.cut = footprint(e) < 0
    const swap = e.bladeStep ?? ((e.targetGeneration ?? 0) + (e.targetId ?? 0))
    this.side = Math.sign(Math.abs(rx)>.14 ? rx : grazing || (swap & 1 ? -1 : 1))
    this.forward = rz/dist
    const family = deliveryOf(e), profile = reaction(e)
    const tip = clamp(e.limbPoint ?? .5) - .5
    // Position on the actual chains. The scarab hips run rear to front,
    // a worm's final link carries the jaw, a cobra's last pair the hood.
    this.band = e.zone === 'head' ? .95 + tip*.1 : e.zone === 'leg' ? .26 - tip*.19 :
      e.zone === 'arm' ? .83 + tip*.16 : .61 + tip*.26
    this.struck = Math.sign(grazing) || this.side
    this.current = electricRound(e)
    this.spread = family === 'scatter' ? .77 : family === 'explosion' ? 1 : 0
    this.pin = family !== 'shaft' ? 0 : e.openedPayload ? 1 : e.perforated ? .11 : .48
    this.pace = e.lingering ? .74 : 1 + (.28-profile.recovery)*.74 + (e.primed ? .09 : 0) - .16*this.pin
    this.trace = impactTransfer(e)
    this.wash = e.affinity === 'water'
    this.force = Math.min(1.18, kick(e)*transfer(e)*intensity(e)*impactWeight(e)*(e.openedPayload ? 1.18 : 1))
    this.wave = e.lingering ? 0 : Math.min(1.35, (this.age < .105 ? .38*this.wave : 0) + this.force +
      .27*clamp(e.trauma ?? .25) + .035*Math.min(4,e.grouping ?? 0))
    this.age = 0
    if (!killed) return contact
    this.dying = true
    // A spawn and an area kill can share a simulation tick. In that case
    // there was no live frame to hand off, and the pooled transform is stale.
    if (!this.rendered) {
      body.position.set(e.x,denizens[type].size*(type==='scarab' ? .19 : type==='snake' ? .47 : .31),e.y)
      body.scale.setScalar(denizens[type].size)
      body.quaternion.identity()
      for (const bone of body.skeleton.bones) bone.quaternion.identity()
    }
    this.from.copy(body.position)
    this.scale.copy(body.scale)
    this.orientation.copy(body.quaternion)
    for (let i=0;i<body.skeleton.bones.length;i++) this.saved[i].copy(body.skeleton.bones[i].quaternion)
    const carry = e.powerId ? Math.sign(profile.velocity) * (.28 + Math.abs(profile.velocity) * .1) : 1
    const travel = this.force * (type === 'scarab' ? 1.11 : .94) * (this.wash ? 1.25 : 1) * carry
    const lateral = this.side * this.trace.turn * .17
    this.x = (e.dx*this.trace.drive + e.dy*lateral)/dist*travel
    this.z = (e.dy*this.trace.drive - e.dx*lateral)/dist*travel
    this.angle = yaw + .42*grazing + this.side*((this.cut ? .67 : .32*this.band) + .43*this.trace.turn)*this.force
    this.landing = Math.min(.66, .32 + .086*this.force + .13*Math.max(0,this.from.y-.2))
    return contact
  }

  // The initial bend travels away from the contact and springs back once.
  recoil(body: Skin, type: Denizen) {
    if (this.age >= .45) return
    const bones=body.skeleton.bones
    const voltage=this.element==='electric' ? .34*sin(72*this.age) * (this.current ? 1-ease(this.age/.12) : 1) : 0
    for (let i=type==='scarab'?0:1; i<bones.length; i++) {
      const u=type==='scarab' ? (i ? Math.floor((i-1)/2)%3/3+.21 : .54) : i/(bones.length-1)
      const distance=Math.abs(u-this.band)
      const trace=this.trace
      const t=Math.max(0,this.age*this.pace/trace.duration-(.04+.53*trace.delay)*distance*(1-.66*this.spread))
      const rebound=trace.recoil*sin(t*47)
      const local=1-distance*(1-.5*this.spread)
      // A barbed shaft checks the struck joint twice as its neighbours
      // catch up. Buckshot loads several links in the same interval.
      const tug=this.pin ? this.pin*sin(Math.max(0,t-.058)*29)*.58 : 0
      const impulse=this.wave*(sin(t*(this.wash ? 16 : 26))+voltage-rebound+tug)*exp(-9*t)*local*(1-ease((this.age-.27)/.18))
      if (type==='scarab') {
        if (i===0) {
          bones[i].rotation.z -= .34*this.side*impulse
          bones[i].rotation.x += .4*this.forward*impulse*trace.pitch
        } else {
          const loaded = (i<7 ? -1 : 1) === this.struck
          const brace = loaded ? 1.12 : .61 + .33*this.spread
          bones[i].rotation.z += (i%2 ? 1 : -.85)*this.side*.68*impulse*brace
          bones[i].rotation.y += (loaded ? -.24 : .13)*impulse*(this.cut ? 1.4 : .8)
        }
      } else {
        bones[i].rotation.x += .27*this.forward*impulse*trace.pitch
        bones[i].rotation.z -= .21*this.side*impulse
        bones[i].rotation.y += ((this.cut ? .26 : 0) + .12*trace.turn)*this.side*impulse
      }
    }
  }

  // Driven from elapsed time so a hitch cannot add energy to the bounce.
  advance(body: Skin, type: Denizen, dt: number) {
    this.age += dt
    if (!this.dying) return
    const t=this.age
    const cold=this.element==='ice'
    const hot=this.element==='fire'
    const shock=this.element==='electric'
    const rest=this.landing+(cold ? .09 : hot ? 1.19 : .98)
    const fade=ease((t-rest)/.49)
    if (fade===1) { this.clear(body); return }
    body.visible=true
    const f=clamp(t/this.landing)
    const settle=ease(f)
    const slide=1-(1-clamp(t/(this.landing+.27)))**3
    const bounce=clamp((t-this.landing)/.196)
    const spring=4*bounce*(1-bounce)
    const size=denizens[type].size
    const ground=size*(type==='snake' ? .47 : type==='scarab' ? .188 : .143)
    const lift=.064+(.21+.14*this.band)*this.force*this.trace.lift+(type==='scarab' ? .216 : 0)
    const y=this.from.y+(ground-this.from.y)*f*f + lift*(4*f*(1-f)+.23*spring)
    body.position.set(this.from.x+slide*this.x, y-fade*size*1.14, this.from.z+slide*this.z)
    const s=ease(t/.38)
    body.scale.set(this.scale.x+(size-this.scale.x)*s, this.scale.y+(size-this.scale.y)*s, this.scale.z+(size-this.scale.z)*s)
    const discharge=this.current ? 1-ease(t/.18) : 1
    const tremor=shock ? .45*sin(t*53)*exp(-2.2*t)*discharge : 0
    const pulse=(1-ease((t-.18)/(rest-.18)))*(hot ? 1.22 : 1)
    const rate=hot ? 1.32 : this.element==='poison' ? .71 : this.cut ? 1.13 : .91+.09*this.band
    const clock=t*rate*this.pace/this.trace.duration
    // Preserve the sampled pose at impact. A travelling recoil crosses
    // the struck links as their weight transfers, then leaves the rest
    // pose unchanged. Roll and slide stay in world space.
    const recoil=this.force*sin(PI*f)*(1-f)
    const blend=ease(f*1.6)
    const yaw=this.angle+this.side*(.12*pulse*sin(clock*12)+.24*this.trace.turn*(1-f))
    const roll=type==='scarab' ? -PI : type==='worm' ? -PI*.5 : 0
    this.turn.set(.12*spring,yaw,0,'YXZ')
    body.quaternion.setFromEuler(this.turn).slerp(this.orientation,1-settle)
    body.rotateZ(this.side*(roll*settle+.1*spring))
    const bones=body.skeleton.bones
    if (!cold) {
      if (type!=='scarab') bones[0].quaternion.identity()
      if (type==='scarab') {
        // Tip over the struck rim. A foreleg catches, then the other
        // tripods pedal out of phase and fold inward across the shell.
        bones[0].rotation.set(.15*pulse*sin(clock*14),0,.19*pulse*sin(clock*19))
        for (let i=0;i<6;i++) {
          const side=i<3?-1:1, row=i%3
          const caught=side===this.struck ? 1 : .24+.46*this.spread
          const kick=(.61*sin(clock*(21+i)+2.4*i)+tremor)*pulse +
            recoil*caught*(1-Math.abs(row/3+.21-this.band))
          bones[i*2+1].rotation.set(.18*kick,side*(kick-.19*(row-1)),side*(.43*kick-.73*settle))
          bones[i*2+2].rotation.set(0,side*(.3*kick+.18),side*(-.55*settle-.65*kick))
        }
      } else if (type==='snake') {
        // The bottom coil stays broad. Fold the thinner neck out over it
        // and let the hood whip past the shoulder before settling.
        for (let i=1;i<bones.length;i++) {
          // The hood sits left of the coil centre in the model. Reaching
          // the ground on its right needs a wider bend at the first hinge.
          const fold=i===2 && this.side>0 ? 1.02 : neckFall[i]
          const joint=i/(bones.length-1)
          const whip=pulse*sin(clock*14-i*1.17)*.143+tremor*.22+
            recoil*(joint-this.band)*(.33+.17*this.pin)
          bones[i].rotation.set(
            (i<3 ? .08 : i===3 ? .24 : -.042)*settle+whip*.94,
            .63*whip,
            -this.side*(fold*settle+.64*whip))
        }
      } else {
        // The taper lags the heavy jaw. Delta rotations create travelling
        // bends along the spine without stretching any individual link.
        for (let i=1;i<bones.length;i++) {
          const distance=Math.abs(i/(bones.length-1)-this.band)
          const wave=sin(clock*18+i*1.32)*pulse +
            recoil*sin(f*PI*2-distance*(4-2*this.spread))*(1-distance)
          bones[i].rotation.set(.29*wave+.15*cos(i*1.5)*settle+tremor*.5, .15*wave, .039*wave)
        }
      }
      for (let i=0;i<bones.length;i++) bones[i].quaternion.slerp(this.saved[i],1-blend)
    }
    body.material.emissive.setHex(rim[this.element])
    body.material.emissiveIntensity=.065*(1-ease(t/.074)) + (cold ? .51 : hot ? .32*pulse :
      shock ? .48*exp(-3*t)*discharge : this.element==='poison' ? .22*pulse : 0)
  }
}
