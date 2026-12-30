import * as T from 'three'
import { onWatch } from './voyage.ts'
import type { Campaign } from './campaign.ts'
import type { CrewVisitor } from './crewVisitor.ts'
import { Pattern } from './livRig.ts'
import { SKILL_TREE } from './campLayout.ts'
import { ELIAS_FIRE, INEZ_STALL, SERA_DESK, SERA_FIRE, inezSpot, seraSpot } from './campPeople.ts'
import { BUILDINGS } from './progression.ts'

type Resident = 'Sera' | 'Elias' | 'Inez'
type Point = { x: number; y: number }
type Profile = { campaign?: Campaign; memories: readonly string[]; buildings: { home: number; hearth: number; shop?: number } }
const { smoothstep, clamp, damp } = T.MathUtils
const { sin, cos } = Math
const copper: [number, number, number] = [0xe8a04f, .5, .15]
const lamp: [number, number, number] = [0x58eccd, .17, .9]
const ink = 0x221f29, hide = 0x633626
const coats = { Sera: 0x235870, Elias: 0xc36a29, Inez: 0x44315d }
const faces = { Sera: 0xea9b72, Elias: 0x9b5438, Inez: 0xc58059 }
const trims = { Sera: 0xdf4424, Elias: 0x194446, Inez: 0xe58932 }

// A page rule, a boot clasp or a sliver of brass measures a pixel or two
// at the camp camera. Give those the same pigment with no extra bevels.
function inlay(p: Pattern, bone: T.Bone, color: Parameters<Pattern['pad']>[1], x: number,
  y: number, z: number, w: number, h: number, d: number, tilt = 0) {
  p.loft(bone, color, [[y-h,w,d,x,z,tilt],[y+h,w,d,x,z,tilt]],4,-.75*Math.PI,1.25*Math.PI,.02)
}

// Liv's tailor works in millimetres. Each resident has one skin, including
// the prop in their lap. The shadow pass sees the very same joints.
function portrait(p: Pattern, who: Resident, head: T.Bone) {
  const skin = faces[who]
  const hair = who === 'Sera' ? 0xf1e6d9 : who === 'Elias' ? 0x372623 : 0x472730
  const beard = who === 'Elias'
  p.loft(head, skin, [
    [-139, 34, 41, 0, 57], [-124, 61, 75, 0, 36], [-98, beard ? 96 : 78, 93, 0, 23],
    [-65, 103, 116, 0, 12], [-32, 117, 129, 0, 6], [17, 119, 124, 0, 6],
    [78, 113, 117], [126, 67, 94],
  ], 16)
  p.loft(head, hair, [[-85, 100, 91, 0, -57, 0, 76], [24, 139, 148, 0, -19, 0, 36],
    [105, 127, 131, 0, -9], [156, 79, 85], [165, 33, 46]])
  for (const s of [-1, 1]) {
    p.pad(head, skin, 113*s, -31, 5, 23, 38, 21)
    if (who !== 'Inez') {
      inlay(p,head, 0xffe6c6, 48*s,-21,124,21,8,7)
      inlay(p,head, ink, 44*s,-20,130,10,11,4)
      inlay(p,head, who === 'Sera' ? 0x76534b : hair, 47*s, 6, 123, 27, beard ? 8 : 5, 9, s*3)
    }
    if (!beard) p.tuft(head, hair, [117*s, 88, 19], [126*s, -115, 64], 38)
  }
  p.loft(head, skin, [[-66,8,7,0,134],[-58,18,14,0,135],[-50,11,16,0,138],[-5,8,5,0,129]],8)
  p.loft(head, 0x8b3f38, [[-97,8,5,0,116],[-90,23,7,0,117],[-86,18,7,0,118]],8)
  if (who === 'Sera') {
    // The white locks fold over the left shoulder, ending in Liv’s knot.
    for (let i=0; i<5; i++) {
      const x = (i-2)*46
      p.loft(head,i%2 ? hair : 0xe4d1bd,[[29+i*6,7,9,x+27,123-Math.abs(x)*.39],
        [82,36,29,x,112-Math.abs(x)*.36], [141,29,25,x*.61,55],
        [167,15,12,x*.32,-10]],7)
    }
    for (let i=0; i<8; i++) {
      const x = 132 + 14*(i%2), y = -71 - i*43, z = -107 + i*30
      p.pad(head, i%2 ? hair : 0xc6b8ad, x, y, z, 41, 46, 39, i%2 ? 18 : -18)
    }
    p.pad(head, trims.Sera, 140, -407, 137, 39, 20, 33)
    p.tuft(head, hair, [140, -409, 137], [124, -495, 153], 32)
  } else if (who === 'Elias') {
    p.loft(head, hair, [[-163, 37, 51, 0, 66], [-145, 71, 79, 0, 47],
      [-108,105,117,0,12], [-68, 109, 113, 0, 3, 0, -36]])
    for (const side of [-1,1]) {
      p.tuft(head, 0x978275, [95*side,-52,65], [56*side,-135,99], 17)
      p.tuft(head, hair, [15*side,-71,131], [65*side,-101,108], 12)
      p.pad(head, ink, 146*side, -8, 5, 45, 93, 79)
      inlay(p, head, copper, 183*side, -8, 5, 18, 68, 61)
      inlay(p, head, lamp, 202*side, -8, 5, 6, 21, 21)
    }
    p.loft(head, ink, [[26,166,35], [119,145,35], [170,64,33]],10)
    p.loft(head, copper, [[163,57,32],[174,49,32]],8)
  } else {
    // Retain the wanderer's tilted wide brim, brass band and green feather.
    p.loft(head, hide, [[73,327,283,0,0,-38], [104,331,287,0,0,-39],
      [112,173,161,0,0,-22], [274,145,129,-26,-18,-20]], 18)
    p.loft(head, copper, [[111,179,164,0,0,-21],[152,172,159,-4,-1,-21]], 16)
    p.tuft(head, 0x24bba3, [-151,129,51], [-300,407,-34], 51)
    p.tuft(head, 0xffc26e, [-136,144,65], [-210,348,8], 33)
    for (const s of [-1,1]) {
      p.pad(head, copper, 61*s,-13,137,53,45,11)
      p.pad(head, 0x235155, 61*s,-13,147,43,35,7)
      inlay(p, head, lamp, 61*s+12,-4,155,15,6,3,7)
    }
  }
}

function outfit(p: Pattern, who: Resident, seat: T.Bone, chest: T.Bone) {
  const coat = coats[who], trim = trims[who]
  const standing = who === 'Inez'
  for (const s of [-1,1]) {
    const x = s*(standing ? 125 : who === 'Sera' ? 106 : 132)
    const z = standing ? s*32 : 362
    const ankle = standing ? z : z + s*(who === 'Sera' ? 62 : -89)
    if (!standing) p.pad(seat, 0x303743, x, 608, 182, 101, 95, 235)
    p.loft(seat, ink, [[54,72,65,x,ankle+17], [291,72,79,x,ankle], [398,84,86,x,(ankle+z)/2], [standing ? 852 : 610,90,95,x,z]], 9)
    p.loft(seat, 0x39272a, [[-12,72,152,x,ankle+54], [44,80,164,x,ankle+57], [91,76,151,x,ankle+51],
      [127,68,99,x,ankle+19], [177,67,81,x,ankle], [237,82,89,x,ankle]], 9)
    p.loft(seat, hide, [[163,74,89,x,ankle], [207,83,93,x,ankle]],9)
    inlay(p, seat,copper,x,189,ankle+92,29,16,8)
  }
  if (standing) {
    p.loft(seat, 0x273953, [[245,335,261,0,0,25,11], [558,301,238], [813,263,205], [945,222,162]], 14)
    p.loft(seat, copper, [[274,339,265,0,0,23,12],[296,336,263,0,0,22,12]], 14)
    p.loft(seat, hide, [[0,31,31,-410,230],[1615,27,27,-410,230]], 7)
    for (const y of [83, 831, 1128, 1595]) inlay(p, seat,copper,-410,y,230,41,33,41)
    p.loft(seat,lamp,[[1619,13,13,-410,230],[1740,75,75,-410,230],[1894,8,8,-410,230]],6)
  }
  p.loft(chest, coat, [[-65,244,164], [80,207,144], [188,186,149], [355,239,166],
    [412,221,146],[462,140,126]])
  p.loft(chest, hide, [[41,223,159],[113,211,154]])
  p.pad(chest, copper, 0, 80, 155, 54, 29, 11)
  for (let i=0;i<3;i++) inlay(p, chest, copper, 0, 160+i*75, 156+i*6, 12, 12, 6)
  if (standing) {
    p.loft(chest, 0x6a407a, [[231,331,229,0,-13,28,21],[269,325,229,0,-11,28,21],
      [398,271,216,0,9,24],[468,117,129]])
    p.loft(chest, copper, [[230,334,233,0,-13,28,21],[246,332,233,0,-12,28,21]])
    p.loft(chest, trim, [[363,281,220,0,15,22],[407,271,223,0,15],[474,142,146]])
    p.pad(chest, copper, -89,389,229, 39,42,13)
    inlay(p,chest,lamp,-89,389,244,11,26,6)
  } else {
    p.loft(chest, trim, [[362,182,193,0,13,16,-24],[408,194,203,0,7,-24,-14],
      [434,184,179,0,12,-26,5],[483,142,146,0,0,19,-6]])
    p.loft(chest, who === 'Elias' ? 0x357272 : 0xf48636,
      [[401,199,210,0,7,-24,-14],[411,197,208,0,7,-24,-14]])
    p.tuft(chest, trim, [-92,401,167], [-131,91,157], 55)
    p.pad(chest, copper, -88,406,196, 36,36,13)
  }
  if (who === 'Sera') {
    for (const s of [-1,1]) {
      p.pad(chest, hide, 104*s,161,368,113,22,146,s*21)
      p.pad(chest, 0xffde9b,104*s,184,368,105,14,132,s*21)
      for (let i=0;i<4;i++) inlay(p, chest,0x765334,104*s,199,296+i*42,72-i*5,3,5,s*14)
    }
    inlay(p, chest, trim, 27,189,505,13,5,50)
  } else if (who === 'Elias') {
    // Portable receiver, knurled frequency dial and a brass aerial.
    p.pad(chest, 0x274445, 0,153,357,190,103,114)
    for (const s of [-1,1]) inlay(p, chest, copper, 158*s,153,357,13,103,116)
    for (let i=0;i<4;i++) inlay(p, chest, ink, -64,111+i*31,470,61,9,7)
    inlay(p, chest, lamp, -71,257,354,50,5,31)
    p.loft(chest,copper,[[250,36,36,77,337],[295,36,36,77,337]],8)
    inlay(p, chest, copper,-147,369,411,7,154,7)
  } else {
    p.pad(chest,hide,89,49,188,126,79,51)
    p.pad(chest,copper,89,52,239,29,25,11)
  }
}

const down = new T.Vector3(0,-1,0)
const reach = new T.Vector3(), elbow = new T.Vector3(), link = new T.Vector3()
class Arm {
  readonly upper: T.Bone
  readonly sleeve: T.Bone
  readonly hand: T.Bone
  readonly side: number
  constructor(p: Pattern, who: Resident, side: number) {
    this.side = side
    const prefix = side < 0 ? 'right' : 'left'
    this.upper = p.bone(prefix + ' shoulder')
    this.sleeve = p.bone(prefix + ' elbow')
    this.hand = p.bone(prefix + ' hand')
    p.loft(this.upper, coats[who], [[-294,68,72], [-166,79,84], [-19,96,98], [39,86,87], [70,44,49]])
    p.loft(this.upper, trims[who], [[-139,87,91],[-117,91,94]],9)
    p.loft(this.sleeve, coats[who], [[-245,52,54], [-113,76,84], [-29,82,83], [40,51,59]])
    p.loft(this.sleeve, hide, [[-241,55,59],[-171,73,71]])
    p.loft(this.sleeve, copper, [[-217,66,65],[-201,69,69]])
    p.pad(this.hand, faces[who], 0,0,33,49,33,61)
    for (let i=0;i<4;i++) inlay(p, this.hand, faces[who], i*24-36,0,97,11,17,38-Math.abs(1.5-i)*7)
    p.pad(this.hand, faces[who], -side*48,15,45,21,24,34)
  }

  // Solve the elbow from each wrist target, on a pole outside the torso.
  // The sleeve rolls from its shoulder and never stretches toward a wave.
  to(x: number, y: number, z: number, pitch: number, roll = 0) {
    const shoulder = this.upper.position
    reach.set(x,y,z).sub(shoulder)
    const d = clamp(reach.length(), .05, .519)
    reach.normalize()
    const mid = (d*d + .28**2 - .24**2)/(2*d)
    elbow.set(this.side*.91,-1,-.28)
    elbow.addScaledVector(reach, -elbow.dot(reach)).setLength(Math.sqrt(Math.max(0, .28**2-mid*mid)))
    elbow.addScaledVector(reach, mid)
    this.sleeve.position.copy(shoulder).add(elbow)
    this.hand.position.copy(shoulder).addScaledVector(reach, d)
    this.upper.quaternion.setFromUnitVectors(down, elbow.normalize())
    this.sleeve.quaternion.setFromUnitVectors(down, link.subVectors(this.hand.position,this.sleeve.position).normalize())
    this.hand.rotation.set(pitch,0,roll,'ZXY')
  }
}

const staff = new T.Vector3(), ear = new T.Vector3(), inverse = new T.Quaternion()
class Villager {
  readonly body: ReturnType<Pattern['sew']>
  private readonly head: T.Bone
  private readonly chest: T.Bone
  private readonly right: Arm
  private readonly left: Arm
  private readonly block?: T.Bone
  private at?: Point
  private greeting = 0
  private nearby = false
  private checksSignal = false
  private gaze = 0
  private attention = 0
  private last = -Infinity

  readonly who: Resident
  constructor(who: Resident, scene: T.Object3D) {
    this.who = who
    const p = new Pattern(), seat = p.bone('seat')
    this.head = p.bone('head')
    this.chest = p.bone('chest')
    portrait(p, who, this.head)
    outfit(p, who, seat, this.chest)
    this.right = new Arm(p, who, -1)
    this.left = new Arm(p, who, 1)
    // A chopping block until there is a log bench to sit on.
    if (who !== 'Inez') {
      this.block = p.bone('block')
      p.loft(this.block,hide,[[-51,241,241],[103,229,229],[509,213,213]],9)
      p.loft(this.block,0xc17e48,[[503,214,214],[521,200,200]],9)
    }
    this.body = p.sew()
    this.body.name = who
    this.body.receiveShadow = true
    this.body.visible = false
    this.chest.add(this.head)
    this.chest.position.y = who === 'Inez' ? .91 : .63
    this.head.position.set(0,.629,.04)
    for (const arm of [this.left, this.right]) {
      this.chest.add(arm.upper,arm.sleeve,arm.hand)
      arm.upper.position.set(arm.side*.215,.391,.023)
    }
    scene.add(this.body)
  }

  place(spot: Point, bench: boolean) {
    const desk = spot === SERA_DESK
    const x = desk ? SKILL_TREE.x + .79 : spot.x
    // Seat bones at the centre of the logs. The talk points are a short
    // step further south, so Liv can stop in front without hiding faces.
    const y = desk ? SKILL_TREE.z + .15 : this.who === 'Inez' ? spot.y : spot.y - .335
    if (this.block) this.block.scale.setScalar(bench || desk ? 0 : 1)
    if (this.body.visible && this.at === spot) return
    this.at = spot
    this.body.visible = true
    if (this.who === 'Inez') {
      this.body.position.set(x, spot === INEZ_STALL ? 0 : .072, y)
      this.body.rotation.y = spot === INEZ_STALL ? .6 : .83
    } else {
      this.body.position.set(x, desk ? .22 : 0, y)
      this.body.rotation.y = desk ? 0 : spot === SERA_FIRE ? 1.17 : -1.17
    }
    this.nearby = false
    this.attention = this.gaze = 0
    this.last = -Infinity
    this.greeting = -10
  }

  animate(seconds: number, hero: Point, still: boolean, ready: boolean, repaired = false) {
    const { body, who } = this
    const dx = hero.x-body.position.x, dz = hero.y-body.position.z
    const range = Math.hypot(dx,dz)
    const dt = Math.min(.1, Math.max(0,seconds-this.last))
    this.last = seconds
    // The loading cover can last longer than the gesture. Arm it only
    // when the player can see it, with hysteresis for lingering at the edge.
    if (ready && !this.nearby && range < (who === 'Inez' ? 4.7 : who === 'Elias' ? 3.2 : 4.55)) {
      this.nearby = true
      this.checksSignal = who === 'Elias' && !repaired
      this.greeting = seconds
    } else if (range > 5.2) this.nearby = false
    const a = body.rotation.y
    const side = dx*cos(a) - dz*sin(a), front = dx*sin(a) + dz*cos(a)
    const alert = ready || this.nearby ? 1 - smoothstep(range,2.1,5.1) : 0
    const target = clamp(Math.atan2(side,Math.max(.09,front)),-1.23,1.23) * alert * smoothstep(front,-1.9,-.3)
    this.gaze = still ? target : damp(this.gaze,target,8,dt)
    this.attention = still ? alert : damp(this.attention,alert,6,dt)
    const t = still ? 0 : seconds
    const age = still ? 10 : seconds-this.greeting
    const greet = smoothstep(age,.09,this.checksSignal ? .64 : .46) * (1-smoothstep(age,1.16,1.76))
    const listen = this.checksSignal ? greet : 0
    const nod = smoothstep(age,.16,.35) * (1-smoothstep(age,.35,.64))
    const working = 1-this.attention
    const breath = sin(t*(who === 'Sera' ? 2 : 1.87))*.023
    this.chest.rotation.set(.064*working+breath-.05*greet,.32*this.gaze,.016*sin(t*1.14))
    this.head.rotation.set((who === 'Inez' ? .036 : .238)*working-.17*this.attention+.196*nod-breath,.72*this.gaze*(1-.7*listen)+.081*sin(t*1.39)*working,-.078*greet)
    if (who === 'Sera') {
      const turn = .065*sin(t*2.7)*working
      this.left.to(.171,.211,.306,-.09)
      this.right.to(-.095+turn-.36*greet, .219+.356*greet, .331-.174*greet, -.08-1.51*greet, .52*sin(age*12)*greet)
    } else if (who === 'Elias') {
      this.right.to(-.17,.169,.31,-.34)
      // Lift around the shoulder rather than through it. Keep the elbow
      // clear of its pole when the hand comes up from the receiver.
      const outward = .15 * 4*listen*(1-listen)
      ear.set(.223,-.11,.005).applyQuaternion(this.head.quaternion).add(this.head.position)
      this.left.to(.077+(ear.x-.077)*listen+outward+.308*(greet-listen), .287+(ear.y-.287)*listen+.082*(greet-listen),
        .296+(ear.z-.296)*listen, -.1-1.29*listen, .35*sin(5*t)*working+.74*(greet-listen))
    } else {
      staff.set(-.41,.148,.168).applyQuaternion(inverse.copy(this.chest.quaternion).invert())
      this.right.to(staff.x,staff.y,staff.z,0)
      this.left.to(.231+.164*greet,.018+.22*greet,.187+.221*greet,-.08-.46*greet,1.51*greet)
    }
  }
}

/** Build only on entering camp. The same skin returns after every run. */
export class CampResidents {
  readonly root = new T.Group()
  private sera?: Villager
  private elias?: Villager
  private inez?: Villager
  private visitor?: CrewVisitor
  private loading = false
  private retryAt = 0

  private watch(index: number | undefined, t: number, hero: Point, reduced: boolean) {
    if (this.visitor) {
      this.visitor.update(index, t, hero, reduced)
      return
    }
    if (index === undefined || this.loading || t < this.retryAt) return
    this.loading = true
    void import('./crewVisitor.ts').then(({ CrewVisitor }) => {
      this.visitor = new CrewVisitor(this.root)
      this.loading = false
    }, () => {
      // Retry at most twice a minute when the device is offline.
      this.retryAt = t + 30
      this.loading = false
    })
  }

  constructor(scene: T.Object3D) {
    this.root.name = 'Chalk Quarry • residents'
    this.root.visible = false
    scene.add(this.root)
  }

  update(visible: boolean, seconds: number, hero: Point, profile: Profile, reducedMotion = false, ready = true) {
    if (!visible) {
      if (this.root.visible) for (const actor of this.root.children) actor.visible = false
      this.root.visible = false
      return
    }
    this.root.visible = true
    this.watch(onWatch(profile.campaign), seconds, hero, reducedMotion)
    const bench = profile.buildings.hearth >= BUILDINGS.hearth.phases.length
    this.sera ??= new Villager('Sera', this.root)
    this.inez ??= new Villager('Inez', this.root)
    this.sera.place(seraSpot(profile), bench)
    this.inez.place(inezSpot(profile), false)
    this.sera.animate(seconds, hero, reducedMotion, ready)
    this.inez.animate(seconds, hero, reducedMotion, ready)
    if (profile.memories.includes('elias-free')) {
      this.elias ??= new Villager('Elias', this.root)
      this.elias.place(ELIAS_FIRE, bench)
      this.elias.animate(seconds, hero, reducedMotion, ready, profile.memories.includes('elias-repair'))
    } else if (this.elias) this.elias.body.visible = false
  }
}
