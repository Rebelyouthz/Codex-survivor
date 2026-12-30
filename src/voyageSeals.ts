import * as T from 'three'
import type { Surface } from './fittings.ts'
import type { Course } from './voyageChoice.ts'
import type { Plate } from './signalChoice.ts'

function engraving(id: Course) {
  const shape = new T.Shape()
  if (id === 'moon') {
    shape.moveTo(.25,.44)
    shape.bezierCurveTo(-.62,.55,-.62,-.55,.25,-.44)
    shape.bezierCurveTo(-.13,-.23,-.13,.23,.25,.44)
  } else if (id === 'sun') {
    for (let i=0; i<16; i++) {
      const t = i*Math.PI/8, r = i%2 ? .243 : .515
      if (i===0) shape.moveTo(0,r)
      else shape.lineTo(r*Math.sin(t),r*Math.cos(t))
    }
  } else if (id === 'whistle') {
    // A single heavy note reads at the small phone camera distance.
    shape.moveTo(-.053,.479)
    shape.bezierCurveTo(.067,.357,.458,.304,.337,-.035)
    shape.quadraticCurveTo(.263,.126,.094,.127)
    shape.lineTo(.094,-.212)
    shape.bezierCurveTo(.087,-.457,-.371,-.48,-.357,-.243)
    shape.bezierCurveTo(-.346,-.099,-.168,-.046,-.053,-.073)
    shape.lineTo(-.053,.479)
  } else if (id === 'sea') {
    shape.moveTo(-.45,-.22)
    shape.bezierCurveTo(-.19,-.18,-.42,.51,.14,.395)
    shape.quadraticCurveTo(.36,.35,.365,.122)
    shape.bezierCurveTo(-.078,.34,.005,-.275,.454,-.19)
    shape.lineTo(.312,-.32)
    shape.quadraticCurveTo(.154,-.378,0,-.268)
    shape.quadraticCurveTo(-.31,-.444,-.45,-.22)
  } else if (id === 'rift') {
    shape.moveTo(-.26,-.38)
    shape.lineTo(-.473,-.227)
    shape.lineTo(-.23,.048)
    shape.lineTo(-.25,.25)
    shape.lineTo(.035,.48)
    shape.lineTo(-.085,.025)
    shape.lineTo(.044,-.066)
    shape.lineTo(.206,.297)
    shape.lineTo(.227,.095)
    shape.lineTo(.464,-.176)
    shape.lineTo(.304,-.38)
    shape.lineTo(.141,-.38)
    shape.lineTo(.062,-.142)
    shape.lineTo(-.126,-.097)
    shape.lineTo(-.144,-.38)
  } else if (id === 'toggle') {
    // Turned wood with a narrow waist for Eilidh's thread.
    shape.moveTo(-.397,-.294)
    shape.quadraticCurveTo(-.31,-.509,-.157,-.384)
    shape.quadraticCurveTo(-.112,-.16,.031,-.072)
    shape.lineTo(.103,-.147)
    shape.lineTo(.163,-.071)
    shape.lineTo(.104,.011)
    shape.quadraticCurveTo(.246,.125,.383,.119)
    shape.quadraticCurveTo(.526,.264,.321,.396)
    shape.quadraticCurveTo(.197,.497,.13,.32)
    shape.lineTo(-.04,.073)
    shape.lineTo(-.103,.147)
    shape.lineTo(-.173,.066)
    shape.lineTo(-.108,-.009)
    shape.lineTo(-.387,-.138)
    shape.quadraticCurveTo(-.46,-.187,-.397,-.294)
  } else if (id === 'hand') {
    shape.moveTo(-.19,-.37)
    shape.bezierCurveTo(-.21,-.19,-.49,-.09,-.46,.06)
    shape.quadraticCurveTo(-.41,.14,-.256,-.026)
    const heights = [.32,.45,.37,.22]
    for (let i=0;i<4;i++) {
      const x=-.25+i*.153, h=heights[i]
      shape.lineTo(x,h)
      shape.quadraticCurveTo(x+.062,h+.106,x+.124,h-.008)
      shape.lineTo(x+.124,.056-.017*i)
    }
    shape.quadraticCurveTo(.34,-.16,.19,-.35)
    shape.lineTo(.19,-.42)
    shape.lineTo(-.19,-.42)
  } else if (id === 'ford') {
    shape.moveTo(0,.499)
    shape.bezierCurveTo(.071,.29,.34,.064,.34,-.118)
    shape.bezierCurveTo(.34,-.531,-.34,-.531,-.34,-.118)
    shape.bezierCurveTo(-.34,.064,-.071,.29,0,.499)
  } else if (id === 'shelf') {
    shape.moveTo(-.375,-.34)
    for (let i=0; i<3; i++) {
      const x=-.425+i*.235, y=-.119+i*.222
      shape.lineTo(x,y)
      shape.lineTo(x+.235,y)
    }
    shape.lineTo(.404,.26)
    shape.lineTo(.375,-.34)
  } else if (id === 'boat') {
    shape.moveTo(-.495,-.043)
    shape.lineTo(-.24,-.043)
    shape.lineTo(-.24,.201)
    shape.lineTo(-.109,.201)
    shape.lineTo(-.109,.394)
    shape.lineTo(.02,.394)
    shape.lineTo(.02,.202)
    shape.lineTo(.15,.202)
    shape.lineTo(.245,.011)
    shape.lineTo(.494,.087)
    shape.lineTo(.247,-.305)
    shape.lineTo(-.326,-.305)
  } else if (id === 'shore') {
    shape.moveTo(-.486,.033)
    shape.lineTo(0,.419)
    shape.lineTo(.486,.033)
    shape.lineTo(.35,.036)
    shape.lineTo(.35,-.347)
    shape.lineTo(.107,-.347)
    shape.lineTo(.107,-.019)
    shape.lineTo(-.11,-.019)
    shape.lineTo(-.11,-.347)
    shape.lineTo(-.35,-.347)
    shape.lineTo(-.35,.036)
  } else if (id === 'forecast') {
    // The forecast is a six-point snow crystal. Cut the arms as one
    // continuous outline so the heart remains distinct without colour.
    for (let i=0; i<6; i++) {
      const a=i*Math.PI/3, s=Math.sin(a), c=Math.cos(a)
      if (!i) shape.moveTo(-.06,.105)
      const point = (x:number,y:number) => shape.lineTo(x*c+y*s,y*c-x*s)
      point(-.06,.19)
      point(-.157,.266)
      point(-.143,.365)
      point(-.057,.30)
      point(0,.52)
      point(.057,.30)
      point(.143,.365)
      point(.157,.266)
      point(.06,.19)
      point(.06,.105)
    }
  } else {
    shape.moveTo(0,.27)
    shape.bezierCurveTo(-.29,.62,-.76,.18,0,-.46)
    shape.bezierCurveTo(.76,.18,.29,.62,0,.27)
  }
  shape.closePath()
  return shape
}

// Bake each plate into an existing glass or sight batch. The glyphs
// fill actual openings in the slate, avoiding stacked transparent decals.
export function inlay(surface: Surface, marks: Plate[]) {
  let count = 0
  for (const { id, x, y, cool } of marks) {
    const symbol = engraving(id)
    const tone = cool ? 0x97eaff : 0xffb255
    const slate = new T.Shape()
    slate.absarc(0,0,.59,0,Math.PI*2,false)
    slate.holes.push(symbol)
    function add(mesh: T.BufferGeometry, color: number) {
      count += mesh.index!.count
      surface.piece(mesh,color,x,.112,y,1,1.14,1,-Math.PI/2)
      mesh.dispose()
    }
    add(new T.ShapeGeometry(slate,12), cool ? 0x0b243c : 0x401c10)
    add(new T.ShapeGeometry(symbol,12), tone)
    add(new T.RingGeometry(.59,.646,24),tone)
    for (let n=0; n<4; n++)
      add(new T.RingGeometry(.69,.718,6,1,n*Math.PI/2+.224,1.12),0xedcb98)
  }
  return count
}
