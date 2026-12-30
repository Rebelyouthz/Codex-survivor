import * as T from 'three'
import { Surface } from './fittings.ts'
import { lamp } from './lanterns.ts'
import { afterTargets } from './afterRoutes.ts'
import { crossingAt, type Work } from './voyageSites.ts'

const { PI, sin, cos } = Math
const copper = 0xc0773a, steel = 0x273440, polished = 0xe7b165, enamel = 0x22717b, ivory = 0xffe6be, cherry = 0xb73523
const post = new T.CylinderGeometry(.5,.5,1,16)
const cone = new T.CylinderGeometry(.5,.145,1,16)
const glass = new T.IcosahedronGeometry(.5,1)
const ring = new T.TorusGeometry(.466,.034,6,26)
const winding = new T.TorusGeometry(.466,.034,4,16)
const rim = new T.TorusGeometry(.486,.014,4,36)
const point = new T.OctahedronGeometry(.5)
const colours = [0xffc465,0x6fd9e2,0xff8148,0xffd469,0xad9ffa,0x65ece5,0x7cedff,0xffc476]
const two = [-1,1]
type Mode = Work | 'cross' | 'boarding'

// Each signal has a stationary instrument and a translating sight.
// Contact follows the sight. A whole winch should never slide over the ground.
function stand(s: Surface, light: Surface, tone: number, x: number, z: number, height: number) {
  s.piece(post, steel, x,.16,z,.85,.32,.85)
  s.piece(post, copper, x,.3,z,.9,.085,.9)
  s.piece(post, enamel, x,height*.5,z,.34,height,.34)
  for(const band of [.41, height-.17, height]) s.piece(post, polished, x,band,z,.48,.085,.48)
  for(let n=0;n<6;n++) {
    const a=PI*n/3
    light.box(tone,x+.171*sin(a),height*.5+.09,z+.171*cos(a),.045,height-.68,.035,0,0,a)
  }
}

function passage(index:number, second:boolean, body:Surface, light:Surface, tone:number) {
  // A pair of guide lamps leaves the entire approach open. No geometry
  // overhead that hides the hero or her attackers at the crossing.
  const tall = second ? 2.92 : 2.24
  for(const sign of two) {
    const x = sign*2.15, z = -.4
    stand(body, light, tone, x, z, tall)
    body.piece(cone, copper,x,tall+.08,z,.85,.25,.85)
    light.piece(glass,tone,x,tall+.52,z,.57,.97,.57)
    for (const edge of two) body.box(polished,x+edge*.34,tall+.51,z,.052,.85,.052)
    body.piece(cone,steel,x,tall+.99,z,.85,.35,.85,PI)
    body.piece(glass,polished,x,tall+1.23,z,.18,.18,.18)
    body.box(steel,x-sign*.39,tall-.4,z,.76,.1,.09)
    body.box(index%2?cherry:enamel,x-sign*.52,tall-.88,z,.54,.88,.04)
    for(let i=0;i<1+Number(second);i++)
      light.box(ivory,x-sign*.52,tall-.76-i*.29,z+.034,.34,.075,.05,0,.24*sign)
    for(let n=0;n<4;n++) {
      body.box(copper,sign*1.93,.035,n*.72-1.11,.16,.09,.63)
      light.box(tone,sign*1.91,.094,n*.72-1.11,.063,.029,.31)
    }
  }
}

function dial(s: Surface, bright: Surface, tone: number, y: number, z: number, steps: number) {
  s.piece(post,steel,0,y,z,1.66,.15,1.66,PI/2)
  s.piece(ring,polished,0,y,z+.08,1.8,1.8,1.8)
  s.piece(rim,copper,0,y,z+.1,1.13,1.13,1.13)
  for(let n=0;n<24;n++) {
    const a=PI*n/12
    const major = n%(24/steps) === 0
    const part = major ? bright : s
    part.box(major?tone:copper,.67*sin(a),y+.67*cos(a),z+.1,major ? .1 : .035,major ? .23 : .12,.05,0,-a)
  }
}

function machine(mode:Work, fixed:Surface, lit:Surface, moving:Surface, sparks:Surface, pivot:T.Group, tone:number) {
  const z = -1.32
  stand(fixed,lit,tone,0,z,1.21)
  if (mode === 'vent') {
    // Bleed pipe and handwheel. The spindle screws out on opening.
    pivot.position.set(0,1.55,z+.44)
    fixed.piece(post,steel,0,1.45,z+.16,.5,.75,.5,PI/2)
    for (const side of two) {
      fixed.piece(post,copper,.57*side,.74,z,.25,1.15,.25,PI/2,0,PI/2)
      fixed.piece(post,steel,1.05*side,.5,z,.31,.89,.31)
      fixed.piece(post,polished,1.05*side,.82,z,.43,.13,.43)
    }
    moving.piece(ring,cherry,0,0,0,1.47,1.47,1.47)
    moving.piece(post,polished,0,0,0,.35,.25,.35,PI/2)
    for(let n=0;n<3;n++) moving.box(copper,0,0,0,.08,1.31,.1,0,n*PI/3)
    sparks.piece(glass,tone,0,.68,.085,.2,.2,.2)
  } else if (mode === 'draw') {
    pivot.position.set(0,1.34,z+.23)
    for (const side of two) {
      fixed.box(steel,side*.73,.7,z+.23,.19,1.36,.41)
      fixed.piece(post,copper,side*.73,1.34,z+.23,.55,.2,.55,0,PI/2)
      moving.piece(post,polished,side*.53,0,0,.98,.12,.98,0,PI/2)
      moving.piece(ring,steel,side*.59,0,0,.77,.77,.77,0,0,PI/2)
    }
    moving.piece(post,steel,0,0,0,.68,1.5,.68,0,PI/2)
    for(let i=0;i<9;i++) moving.piece(winding,i%2?copper:ivory,(i-4)*.1,0,0,.8,.8,1.3,0,0,PI/2)
    moving.box(copper,.92,.3,0,.13,.9,.12)
    sparks.piece(post,tone,1.05,.73,0,.17,.46,.17,0,PI/2)
  } else if (mode === 'pulse') {
    pivot.position.set(0,1.02,z+.05)
    for(const side of two) {
      fixed.box(steel,side*.55,1.19,z,.26,.88,.35)
      for(let n=0;n<5;n++) fixed.piece(post,n%2?polished:copper,.55*side,.94+n*.16,z,.47,.105,.47)
      lit.piece(glass,tone,side*.55,1.72,z,.27,.39,.27)
    }
    fixed.box(steel,0,.86,z,1.7,.29,.86)
    moving.box(polished,0,.4,0,.18,.93,.12)
    moving.piece(post,steel,0,.94,0,.46,.14,.46)
    sparks.piece(glass,ivory,0,1.02,0,.31,.16,.31)
  } else if (mode === 'listen') {
    // A flared receiver, rolled lip, black throat and small copper bell.
    pivot.position.set(0,1.09,z)
    moving.piece(cone,copper,0,.69,-.02,1.49,1.29,1.49,.89)
    moving.piece(ring,polished,0,1.10,.48,1.53,1.53,1.53,.89-PI/2)
    moving.piece(post,steel,0,1.115,.49,1.27,.05,1.27,.89)
    moving.piece(rim,polished,0,1.14,.525,.87,.87,.87,.89-PI/2)
    sparks.piece(glass,tone,0,1.155,.55,.31,.26,.31)
    for(const side of two) fixed.piece(ring,copper,side*.36,.82,z,.73,.75,.67)
  } else if (mode === 'defend') {
    // The cage lifts clear of its wings as the hold fills.
    pivot.position.set(0,1.55,z)
    for (const sign of two) for (let i=0;i<3;i++) {
      fixed.box(i%2?copper:polished,sign*(.57+i*.21),1.22+i*.2,z,.24,.89,.17,0,-sign*.69)
      lit.box(tone,sign*(.58+i*.21),1.21+i*.2,z+.1,.061,.55,.035,0,-sign*.69)
    }
    moving.piece(ring,copper,0,0,0,1.21,1.21,1.21)
    moving.piece(ring,polished,0,0,0,1.14,1.14,1.14,0,0,PI/2)
    sparks.piece(glass,tone,0,.01,0,.52,.78,.52)
  } else if (mode === 'drift') {
    pivot.position.set(0,1.56,z)
    fixed.piece(ring,polished,0,1.56,z,1.94,1.94,1.94)
    moving.piece(ring,enamel,0,0,0,1.7,1.7,1.7,.71)
    moving.piece(ring,polished,0,0,0,1.5,1.5,1.5,0,0,PI/2)
    moving.piece(point,ivory,0,0,0,.42,1.54,.42,0,.31)
    sparks.piece(glass,tone,0,0,0,.62,.62,.62)
  } else {
    pivot.position.set(0,1.59,z+.16)
    dial(fixed,lit,tone,1.59,z,mode === 'sweep' ? 4 : 3)
    moving.box(polished,0,.08,0,.12,1.12,.09)
    moving.piece(post,copper,0,0,0,.35,.17,.35,PI/2)
    sparks.piece(point,tone,0,.52,.12,.29,.49,.21)
    sparks.piece(glass,ivory,0,0,.1,.17,.17,.19)
  }
}

// A north-side rail leaves the marked lane clear. The cyan carriage can
// seat against either polished stop. Both pilot lamps share one surface.
function cable(fixed: Surface, lit: Surface, moving: Surface, sparks: Surface, pivot: T.Group, tone: number) {
  const z = -1.73
  fixed.box(steel,0,.66,z,6.34,.27,.39)
  for(const height of [.74,1.31]) fixed.piece(post,polished,0,height,z,.112,6.28,.112,0,PI/2)
  for(let n=-8;n<=8;n++) {
    const h = n%4 ? .088 : .183
    fixed.box(n%4 ? copper : ivory,n*.308,.533+h*.5,z+.205,.04,h,.033)
  }
  for(const side of two) {
    const x = side*3.263
    fixed.box(steel,x,.149,z,.802,.31,1.07)
    fixed.box(cherry,x,.787,z,.294,1.17,.588)
    fixed.box(steel,x,.79,z+.33,.309,.65,.095)
    fixed.box(copper,x-side*.209,.98,z,.123,1.013,.607)
    for(const k of two) {
      fixed.box(polished,x,.79+k*.19,z+.38,.247,.067,.034,0,side*.44)
      fixed.box(polished,x,.291,z+k*.383,.685,.108,.092)
    }
    fixed.piece(post,steel,x,1.48,z,.623,.308,.623)
    fixed.piece(post,polished,x,1.614,z,.544,.092,.544)
    lit.piece(glass,tone,x,1.703,z,.406,.329,.406)
  }
  pivot.name='haul-carriage'
  pivot.position.set(0,1.03,z)
  moving.box(steel,0,-.074,.136,.911,1.238,.614)
  moving.box(cherry,0,-.196,.465,.818,.726,.168)
  moving.box(ivory,0,-.181,.561,.831,.101,.059)
  for(const side of two) {
    moving.piece(post,copper,0,side*.305,0,.32,.998,.32,0,PI/2)
    moving.box(polished,.406*side,-.206,.541,.068,.88,.127)
    moving.box(steel,0,-.407+side*.109,.014,1.086,.164,.836)
  }
  moving.piece(post,steel,0,.472,.054,.772,.202,.772)
  moving.piece(ring,polished,0,.582,.054,.712,.712,.712,-PI/2)
  sparks.piece(glass,tone,0,.647,.054,.507,.348,.507)
}

// The azimuth repeater reads from above. Its brass tip, the travelling
// floor sight and Liv's chart are driven by the same measured displacement.
function repeater(fixed: Surface, lit: Surface, moving: Surface, sparks: Surface, pivot: T.Group, tone: number) {
  const z = -2.046
  fixed.piece(post,steel,0,.208,z,1.546,.433,1.546)
  fixed.piece(cone,copper,0,.587,z,2.447,.633,2.447)
  fixed.piece(post,steel,0,.911,z,2.585,.226,2.585)
  fixed.piece(ring,polished,0,1.049,z,2.636,2.636,2.636,-PI/2)
  fixed.piece(rim,enamel,0,1.037,z,1.789,1.789,1.789,-PI/2)
  for(let n=0;n<36;n++) {
    const a=PI*n/18
    fixed.box(n%3?copper:ivory,1.034*sin(a),1.054,z-1.034*cos(a),n%3 ? .031 : .06,.042,n%3 ? .091 : .213,0,0,-a)
  }
  for(const side of two) {
    fixed.box(steel,side*1.325,.67,z,.264,.739,1.349)
    fixed.box(cherry,side*1.325,1.079,z,.228,.119,1.148)
    for(let i=-1;i<=1;i++) fixed.box(steel,side*1.325,1.152,z+i*.313,.236,.062,.098)
    fixed.box(polished,side*.118,1.1,z-1.352,.083,.061,.356,0,0,side*.697)
    lit.box(tone,side*1.325,1.185,z,.095,.044,.952)
  }
  fixed.box(steel,0,.988,z-1.314,.651,.152,.477)
  pivot.name='north-bearing'
  pivot.position.set(0,1.181,z)
  moving.box(polished,0,0,-.128,.128,.115,1.526)
  moving.box(cherry,0,.022,.591,.301,.127,.234)
  moving.piece(post,copper,0,.018,0,.538,.149,.538)
  moving.piece(post,steel,0,.126,0,.343,.091,.343)
  moving.piece(point,ivory,0,.089,-.826,.456,.806,.167,-PI/2)
  sparks.piece(glass,tone,0,.191,0,.208,.148,.208)
  sparks.box(tone,0,.109,-.489,.098,.048,.522)
}

// A sprung brass transmitter on the jetty. Its three telltales sit on the
// moving key. Each answer lights both a receiver port and its partner on
// Nine's boarding step (same mounting points as the two lights in wreck).
function key(fixed: Surface, lit: Surface, moving: Surface, sparks: Surface, pivot: T.Group) {
  const z = -1.842
  fixed.box(steel,0,.165,z,.929,.347,.917)
  fixed.piece(post,copper,0,.523,z,.433,.809,.433)
  fixed.box(steel,0,.862,z,2.246,.278,1.344)
  fixed.box(cherry,0,1.024,z,2.202,.189,1.266)
  fixed.box(polished,0,1.119,z,2.102,.071,1.178)
  fixed.box(steel,0,1.166,z,1.989,.061,1.076)
  for(const side of two) {
    const x=side*.784
    fixed.box(copper,x,1.203,z,.286,.091,1.083)
    for(const i of two) fixed.piece(post,polished,side*.986,.902,z+i*.518,.148,.49,.148)
    fixed.box(steel,side*.278,1.355,z-.348,.152,.376,.28)
    fixed.piece(post,copper,x,1.279,z,.59,.19,.59)
    fixed.piece(winding,polished,x,1.38,z,.58,.58,.58,-PI/2)
    fixed.piece(post,steel,x,1.384,z,.449,.076,.449)
    fixed.piece(post,steel,x,1.468,z-.421,.084,.524,.084)
    fixed.piece(glass,ivory,x,1.749,z-.421,.161,.156,.161)
    lit.piece(glass,ivory,x,1.469,z,.426,.297,.426)
    lit.piece(glass,0xffd388,side*1.286,.249,-5.684,.451,.402,.446)
  }
  fixed.piece(post,polished,0,1.511,z-.347,.162,.876,.162,0,PI/2)
  fixed.piece(post,copper,0,1.259,z+.482,.326,.187,.326)
  pivot.name='radio-key'
  pivot.position.set(0,1.51,z-.347)
  moving.box(polished,0,0,.376,.246,.114,1.093)
  moving.piece(post,steel,0,.077,.904,.619,.154,.619)
  moving.piece(post,ivory,0,.184,.904,.476,.088,.476)
  moving.box(copper,0,.088,.255,.81,.157,.298)
  for(let n=-1;n<=1;n++) {
    moving.piece(post,steel,n*.264,.175,.255,.217,.078,.217)
    sparks.piece(glass,0xffba57,n*.264,.245,.255,.178,.133,.178)
  }
}

// Pick contiguous glass fittings from a single unlit draw. No colour
// buffer rewrites, extra lights or per-frame geometry are needed.
type LightBank = T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>
function bank(mesh: LightBank, slots: number, first: number, count: number) {
  const size = mesh.geometry.index!.count / slots
  mesh.visible = count > 0
  mesh.geometry.setDrawRange(first * size,count * size)
}

// Brass key and pilot lights run off the same five beats as the HUD.
// A pause at the 3/5 stop cannot send a fourth knock or fake a reply.
function tap(t: number, progress: number, outside: boolean, pivot: T.Group, lamps: LightBank,
  keys: LightBank, marks: LightBank, beam: T.PointLight) {
  const beats = progress*5
  const returning = beats > 3
  const answering = outside || beats >= 3
  const phase = beats - Math.floor(beats)
  const down = T.MathUtils.smoothstep(phase,.035,.23) * (1-T.MathUtils.smoothstep(phase,.39,.87))
  const ready = answering ? 3 : Math.floor(beats)
  const ask = answering ? 0 : down
  const edge = outside ? .5+.5*sin(t*7.2) : 0
  bank(marks,2,answering ? 1 : 0,1)
  marks.material.color.setScalar(.85+.66*edge)
  pivot.rotation.x = -.247+.423*ask
  bank(keys,3,0,Math.min(3,ready+Number(phase>=.19)))
  keys.material.color.setScalar(answering ? .69 : .58+.57*ask)
  const second = beats >= 4
  const echo = returning ? down : 0
  bank(lamps,2,second ? 1 : 0,echo>0 ? 1 : 0)
  lamps.material.color.setScalar(.112+1.23*echo)
  if (returning) {
    beam.position.set(second ? 1.286 : -1.286,1.121,-5.514)
    beam.intensity = 4+33*echo
    beam.color.setRGB(1,.667,.346)
  } else {
    beam.position.set(0,1.862,-1.052)
    beam.intensity = 12+18*ask+10*edge
    beam.color.setRGB(1,.554-.31*edge,.182-.12*edge)
  }
}

// The fixed frame sits just behind the actual contact point. Only the core,
// feed and its rim rotate, all on the brass bearing above the pedestal.
const trigon = new T.CylinderGeometry(.5,.5,1,3)
const shell = new T.LatheGeometry([
  new T.Vector2(.116,-.5), new T.Vector2(.348,-.082), new T.Vector2(.5,.5),
],20)
const bowl = new T.LatheGeometry([
  new T.Vector2(.465,.5), new T.Vector2(.32,.018), new T.Vector2(.1,-.35),
],20)
const spectrum = [0xffedd2,0xffbb39,0x55cdff,0x66ff9d]
function splitter(fixed: Surface, lit: Surface, moving: Surface, sparks: Surface, pivot: T.Group) {
  const z = -1.67
  stand(fixed,lit,ivory,0,z,1.08)
  fixed.piece(cone,copper,0,1.232,z,1.86,.34,1.86)
  fixed.piece(post,steel,0,1.411,z,1.97,.127,1.97)
  fixed.piece(ring,polished,0,1.48,z,1.865,1.865,1.865,-PI/2)
  for (let i=0;i<24;i++) {
    const a=PI*i/12
    fixed.box(i%3 ? polished : ivory,.761*sin(a),1.497,z+.761*cos(a),.044,.052,i%3 ? .084 : .181,0,0,a)
  }
  for(const sign of two) {
    fixed.box(enamel,.94*sign,1.926,z,.19,1.347,.243)
    fixed.piece(cone,polished,.94*sign,2.646,z,.261,.243,.261,PI)
    lit.piece(point,ivory,.94*sign,2.95,z,.24,.46,.24)
    fixed.box(polished,.461*sign,2.878,z,.993,.074,.096,0,-.441*sign)
  }
  pivot.position.set(0,2.046,z)
  moving.piece(trigon,0x134e56,0,0,0,1.425,.989,1.425)
  for(const side of two)
    moving.piece(trigon,polished,0,side*.488,0,1.617,.115,1.617)
  for(let i=0;i<3;i++) {
    const a = i*2*PI/3
    moving.piece(post,polished,.682*sin(a),0,.682*cos(a),.064,.977,.064)
    sparks.box(0xfffefe,-.359*sin(a),0,-.359*cos(a),.984,.737,.048,0,0,a)
    moving.box(enamel,-.417*sin(a),0,-.417*cos(a),.496,.5,.096,0,PI/4,a)
    sparks.box(0xffffff,-.452*sin(a),0,-.452*cos(a),.372,.374,.043,0,PI/4,a)
  }
  // Three fine light cuts instead of a screen-filling translucent cone.
  for(let i=-1;i<=1;i++) sparks.box(0xfff9ec,i*.107,-.19,.784,.037,.052,.679,.45,0,i*.155)
  moving.piece(point,polished,0,.837,0,.294,.579,.294)
}

function feed(fixed: Surface, lit: Surface, moving: Surface, sparks: Surface, pivot: T.Group) {
  const z = -2.276
  fixed.piece(post,steel,0,.159,z,1.562,.316,1.562)
  fixed.piece(cone,ivory,0,.656,z,1.252,.768,1.252,PI)
  fixed.piece(post,cherry,0,1.018,z,.756,.379,.756)
  fixed.piece(post,steel,0,1.25,z,1.038,.171,1.038)
  for(let n=0;n<3;n++) {
    const a=n*PI*2/3
    fixed.box(cherry,.52*sin(a),.718,z+.52*cos(a),.145,1.219,.153,-.33,0,a)
    // Each pedestal points at one of the three receiving points. Keep
    // them low so sightlines across the dish stay clear.
    const x = 2.45*sin(a), y = 2.45*cos(a)
    fixed.piece(cone,steel,x,.108,y,.535,.207,.535,PI)
    lit.piece(point,0xb6f8ff,x,.234,y,.29,.315,.29)
    fixed.piece(winding,cherry,x,.103,y,.834,.834,.834,-PI/2)
  }
  pivot.position.set(0,1.674,z)
  moving.piece(shell,ivory,0,0,0,2.091,.63,2.091)
  moving.piece(bowl,0x477387,0,0,0,2.091,.63,2.091)
  moving.piece(ring,ivory,0,.311,0,2.126,2.126,2.126,-PI/2)
  moving.piece(post,steel,0,-.259,0,.544,.266,.544)
  for(let i=0;i<12;i++) {
    const a = i*PI/6
    moving.box(steel,.646*sin(a),-.055,.646*cos(a),.039,1.065,.044,.914,0,a)
    if (i%4 === 0) {
      moving.box(cherry,.547*sin(a),.636,.547*cos(a),.054,1.139,.055,-.914,0,a)
      sparks.piece(point,0x96edff,.961*sin(a),.329,.961*cos(a),.151,.171,.151)
    }
  }
  moving.piece(post,cherry,0,.966,0,.419,.173,.419)
  sparks.piece(glass,0xd2c6ff,0,1.12,0,.315,.379,.315)
  sparks.piece(winding,0xa7fbff,0,-.025,0,1.109,1.109,1.109,-PI/2)
}

export function instrument(index:number, phase:number, kind:string) {
  const gate = kind === 'passage', board = kind === 'nine'
  const mode: Mode = board ? 'boarding' : gate ? 'cross' : crossingAt(index).signals[phase-1][1]
  const origin = afterTargets(index)[phase-1]
  const tone = board ? 0xfff1de : gate ? 0x83ffde :
    index === 16 ? 0x82ffd6 : index === 17 ? 0xcbb4ff : colours[index]
  const group = new T.Group(), stand = new T.Group(), pivot = new T.Group()
  group.name = 'beacon-' + mode
  stand.name = 'instrument-base'
  const body = new Surface(), lit = new Surface(), moving = new Surface(), sparks = new Surface()
  const slide = mode === 'lift' || mode === 'tune'
  const station = mode === 'prism' || mode === 'triangulate'
  if (mode === 'prism') splitter(body,lit,moving,sparks,pivot)
  else if (mode === 'triangulate') feed(body,lit,moving,sparks,pivot)
  else if (mode === 'lift') cable(body,lit,moving,sparks,pivot,tone)
  else if (mode === 'tune') repeater(body,lit,moving,sparks,pivot,tone)
  else if (mode === 'knock') key(body,lit,moving,sparks,pivot)
  else if (mode === 'cross') passage(index, phase === 2,body,lit,tone)
  else if (mode !== 'boarding') machine(mode, body,lit,moving,sparks,pivot,tone)
  body.attach(stand)
  lit.attach(stand,true)
  moving.attach(pivot)
  sparks.attach(pivot,true)
  // The two unlit inserts are the second surfaces on their mounts.
  const lamps = stand.children[1] as LightBank
  const keys = pivot.children[1] as LightBank
  stand.add(pivot)
  const sight = new Surface()
  // Four engraved tips indicate the exact boundary of the hold area.
  // On sliding sights the pointer itself is the near edge.
  for(let n=slide ? 1 : 0;n<4;n++) {
    const a = n*PI/2
    for (const side of two) sight.box(mode === 'prism' ? 0xffffff : tone, 1.59*sin(a)+side*.094*cos(a), .11, 1.59*cos(a)-side*.094*sin(a), .038, .046, .28, 0,0,a+side*.79)
  }
  const pointer = new T.Group()
  const guide = new Surface()
  if (slide || station || mode === 'knock') {
    // At the near edge of the sight, below the hero's feet in the camera.
    // The tip keeps its exact aim, even while the machine moves behind her.
    pointer.position.z = slide ? 1.48 : 1.063
    pointer.rotation.x = -PI/2
    for(const side of two) {
      guide.box(steel,side*.153,-.046,-.031,.176,.575,.076,0,side*.789)
      guide.box(tone,side*.153,-.023,.022,.116,.476,.056,0,side*.789)
    }
    guide.box(ivory,0,-.092,.064,.103,.461,.053)
  } else {
    guide.piece(point,tone,0,0,0,.26,.56,.26)
    guide.piece(rim,ivory,0,0,0,.72,.72,.72)
  }
  if(mode === 'knock') {
    // Reverse the chevrons at the true 2.6 m step-back boundary.
    const back = 2.6 - .209*cos(.79), split = .209*sin(.79)
    for(let n=0;n<4;n++) {
      const a = n*PI/2
      for(const side of two)
        sight.box(0xff954d,back*sin(a)+side*split*cos(a),.11,back*cos(a)-side*split*sin(a),.094,.056,.418,0,0,a-side*.79)
    }
  }
  guide.attach(pointer,true)
  sight.attach(group,true)
  const marks = group.children[0] as LightBank
  const beam = lamp(tone,14,5.6)
  beam.position.set(0,1.36,.03)
  group.add(stand,pointer,beam)
  let progress = 0, vent = false, shutter = true
  const head = pivot.position
  if (station) pivot.rotation.order = 'YXZ'
  function place(x:number,z:number,amount:number,retreat:boolean,open = true) {
    progress = amount
    vent = retreat
    pointer.visible = !progress || mode === 'drift' || mode === 'sweep' || mode === 'align' || mode === 'draw'
    group.position.set(x,0,z)
    if (!gate && !board) stand.position.set(origin.x-x,0,origin.y-z)
    if (station) {
      // Orientation in world space is measured from the pedestal, not from
      // the moving centre of the contact ring.
      shutter = open
      pointer.visible = true
      pivot.rotation.y = Math.atan2(x-origin.x-head.x,z-origin.y-head.z)
      if (mode === 'prism') {
        const color = spectrum[Math.min(3,Math.floor(progress*4))]
        marks.material.color.setHex(color)
        keys.material.color.setHex(color)
        beam.color.setHex(color)
      }
    }
    if (slide) {
      const delta = T.MathUtils.clamp(x-origin.x,-2.45,2.45)
      pointer.visible = true
      if (mode === 'lift') pivot.position.x = delta
      else pivot.rotation.y = amount >= 2/3 ? 0 : -delta*.538
    }
    if (mode === 'vent') beam.color.setHex(vent?0xfd875b:tone)
  }
  const animate = (t: number) => {
    const wave = sin(t*3.1)
    if (station) {
      pointer.position.y = .216 + .038*wave
      if (mode === 'prism') {
        keys.visible = shutter
        lamps.material.color.setScalar(shutter ? 1 : .23)
        beam.intensity = shutter ? 17 + 3*wave : 2
      } else {
        const lock = progress >= .8
        // Dish inclination damps as the receiver resolves the signal.
        pivot.rotation.x = (lock ? .115 : .44) + .086*sin(t*3)*(1-progress)
        beam.intensity = lock ? 15 + 7*progress : 12 + 4*wave
        lamps.material.color.setScalar(.78+.18*wave)
      }
      return
    }
    if (slide || mode === 'knock') {
      pointer.position.y = .177 + (progress ? 0 : .045*wave)
      if (mode === 'knock') tap(t,progress,vent,pivot,lamps,keys,marks,beam)
      else if (mode === 'lift') {
        const right = progress >= .45
        const seated = Math.abs(pivot.position.x) > 2.414
        bank(lamps,2,right && progress < .85 ? 1 : 0,progress >= .85 ? 2 : 1)
        lamps.material.color.setScalar(seated ? 1.25 : .73+.19*wave)
        beam.position.z = -.114
        beam.intensity = seated ? 14 : 9+2*wave
      } else {
        const locked = progress >= 2/3
        bank(lamps,2,locked || progress < 1/3 ? 0 : 1,locked ? 2 : 1)
        lamps.material.color.setScalar(locked ? .93 : .66+.21*wave)
        beam.position.z = -.351
        beam.intensity = locked ? 13+18*(progress-2/3) : 14+2*wave
      }
      return
    }
    pointer.position.y = (gate ? 2.54 : board ? 2.32 : 3.42) + .09*wave
    pointer.rotation.y = .34*sin(t*1.7)
    pointer.rotation.x = -.52
    beam.intensity = 17 + 3*wave
    if (mode === 'vent') {
      pivot.rotation.z = PI*3*progress
      pivot.position.z = -.88 + .35*(.5-Math.abs(.5-progress))
      if (vent) beam.intensity = 26+6*sin(8*t)
    } else if (mode === 'draw') pivot.rotation.x = -progress*PI*6
    else if (mode === 'pulse') pivot.rotation.x = .55+.24*sin(t*PI*1.5)
    else if (mode === 'listen') pivot.rotation.y = .56*sin(t*1.16)*(1-progress)
    else if (mode === 'defend') { pivot.position.y = 1.55+.47*progress; pivot.rotation.y = t*1.2 }
    else if (mode === 'drift') pivot.rotation.y = t*.52 + progress*PI*2
    else if (!gate && !board) pivot.rotation.z = -progress*PI*2
  }
  animate(0)
  return { group, place, animate }
}
