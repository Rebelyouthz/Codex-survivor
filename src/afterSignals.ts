import * as T from 'three'
import { Surface } from './fittings.ts'
import { lamp } from './lanterns.ts'
import { afterTargets } from './afterRoutes.ts'
import { sites, type Work } from './voyageSites.ts'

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

export function instrument(index:number, phase:number, kind:string) {
  const gate = kind === 'passage', board = kind === 'nine'
  const mode: Mode = board ? 'boarding' : gate ? 'cross' : sites[index].signals[phase-1][1]
  const origin = afterTargets(index)[phase-1]
  const tone = board ? 0xfff1de : gate ? 0x83ffde : colours[index]
  const group = new T.Group(), stand = new T.Group(), pivot = new T.Group()
  group.name = 'beacon-' + mode
  stand.name = 'instrument-base'
  const body = new Surface(), lit = new Surface(), moving = new Surface(), sparks = new Surface()
  if (mode === 'cross') passage(index, phase === 2,body,lit,tone)
  else if (mode !== 'boarding') machine(mode, body,lit,moving,sparks,pivot,tone)
  body.attach(stand)
  lit.attach(stand,true)
  moving.attach(pivot)
  sparks.attach(pivot,true)
  stand.add(pivot)
  const sight = new Surface()
  // Four engraved tips indicate the exact boundary of the hold area.
  // Never reuse a larger false hit radius from an arch or a pulsing halo.
  for(let n=0;n<4;n++) {
    const a = n*PI/2
    for (const side of two) sight.box(tone, 1.59*sin(a)+side*.094*cos(a), .11, 1.59*cos(a)-side*.094*sin(a), .038, .046, .28, 0,0,a+side*.79)
  }
  const pointer = new T.Group()
  const guide = new Surface()
  guide.piece(point,tone,0,0,0,.26,.56,.26)
  guide.piece(rim,ivory,0,0,0,.72,.72,.72)
  guide.attach(pointer,true)
  sight.attach(group,true)
  const beam = lamp(tone,14,5.6)
  beam.position.set(0,1.36,.03)
  group.add(stand,pointer,beam)
  let progress = 0, vent = false
  function place(x:number,z:number,amount:number,retreat:boolean) {
    progress = amount
    vent = retreat
    pointer.visible = !progress || mode === 'drift' || mode === 'sweep' || mode === 'align' || mode === 'draw'
    group.position.set(x,0,z)
    if (!gate && !board) stand.position.set(origin.x-x,0,origin.y-z)
    if (mode === 'vent') beam.color.setHex(vent?0xfd875b:tone)
  }
  const animate = (t: number) => {
    const wave = sin(t*3.1)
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
