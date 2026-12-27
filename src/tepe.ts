import * as T from 'three'
import type { Pieces } from './landmarks.ts'
import { courts, gap, going, riser, tread, type Court } from './tepePlan.ts'

const { PI, sin, cos } = Math
const tau = PI*2
const chalk = 0xd4b68c
const warm = 0xb79873
const glint = 0xffc475
const wall = [0xaa8a62,0x927157,0xbd986f,0x866649,0xb09173,0x997c5f]

function carving(points: number[], bevel: number) {
  const shape = new T.Shape()
  shape.moveTo(points[0],points[1])
  for (let i=2;i<points.length;i+=2) shape.lineTo(points[i],points[i+1])
  shape.closePath()
  return new T.ExtrudeGeometry(shape, {
    depth:1, bevelSize:bevel, bevelSegments:1, bevelThickness:.036,
  }).translate(0,0,-.5)
}

/** Exposed section behind each wall, steep at the masonry and feathered
 * into the outer field. The bottom is buried and shares the same grain. */
export function spoil() {
  const geo = new T.BoxGeometry(1,1,1,3,1,3)
  const pos = geo.attributes.position
  for(let i=0;i<pos.count;i++) {
    const z=pos.getZ(i)+.5, x=pos.getX(i)
    if(pos.getY(i)>0)
      pos.setY(i,.5-z*z*(1.15-.12*cos(x*8))-.14*x*x+.057*sin(x*18+z*13))
  }
  geo.computeVertexNormals()
  return geo
}

// One continuous limestone T with a slightly tapered shaft, battered
// corners and a worn crown. The animals are real shallow reliefs.
export const monolith = () => carving([
  -.208,-.5, .207,-.5, .243,.297, .455,.301, .497,.34, .481,.457,
  .42,.49, .117,.487, .066,.474, -.148,.48, -.461,.467, -.49,.424,
  -.485,.327, -.435,.293, -.239,.298,
],.012)

export const fox = () => carving([
  -.55,-.25, -.473,-.072,-.269,.074, -.193,.138, .144,.122, .237,.16,
  .28,.336, .326,.204, .39,.27, .404,.16, .546,.062, .403,.011,
  .302,.017, .239,-.092, .291,-.23, .392,-.264, .255,-.268, .138,-.072,
  -.104,-.041, -.196,-.177, -.127,-.263, -.238,-.258, -.249,-.117,
  -.18,-.004, -.319,-.149, -.475,-.254,
],.009)

export const vulture = () => carving([
  -.411,-.059, -.536,.209, -.255,.117, -.147,.027, -.09,.096, -.203,.189,
  -.152,.288, -.034,.309, .08,.23, .092,.142, .001,.195, -.049,.17,
  .034,.078, .311,.258, .518,.246, .328,.012, .134,-.076, .187,-.281,
  -.133,-.281, -.099,-.09, -.197,-.037,
],.01)

/** A game interpretation of the pillared enclosures.
 * https://whc.unesco.org/en/list/1572/ describes limestone pillars up to
 * 5.5 m, paired human attributes, belts, and wild animal reliefs. */
export function temple(p: Pieces, moving: Pieces) {
  for (const q of courts) enclosure(p,q)
  // Scattered light caught in the dust above the eastern pair.
  for(let i=0;i<17;i++) moving.arc('lamp', glint, 0,0,i*2.4,1.3+1.5*sin(i*1.3),sin(i*4.6)*1.13,.027,.049,.027)
}

function enclosure(p: Pieces, q: Court) {
  const k = q.scale
  const X = (u:number,v:number) => q.x+q.c*u+q.s*v
  const Z = (u:number,v:number) => q.z-q.s*u+q.c*v
  // Broken, staggered courses of dry stone, rammed earth behind and
  // a narrow stone bench around the inner face.
  const blocks = k===1 ? 66 : 54
  for (let row=0;row<5;row++) {
    for(let i=0;i<blocks;i++) {
      const t = (i+(row%2)*.49+.08*sin(i*4.32+row))*tau/blocks
      if (Math.abs(gap(t)) < .336) continue
      const u = q.rx*sin(t), v = q.rz*cos(t), phase = sin(t*7.1)+.52*cos(t*4.3)
      const yaw = q.yaw + Math.atan2(sin(t)*q.rz,cos(t)*q.rx)
      const width = Math.hypot(q.rx*cos(t),q.rz*sin(t))*tau/blocks
      const id = i*53+row*13, tinge = wall[(id+Math.floor(i/4))%wall.length]
      if (row===0) {
        p.add('spoil',0x916b4a,X(u*1.087,v*1.087),.41*k,Z(u*1.087,v*1.087),
          width*1.36,k*(1.27+.39*phase),1.27,yaw)
        if (phase > -.94)
          p.add('ashlar',0xc2a082,X(u*.919,v*.919),.15,Z(u*.919,v*.919),
            width*1.04,.47,.68,yaw,.027*cos(i))
      }
      if ((row===4 && phase<.45) || (row===3 && phase<-.58) || (row===2 && phase< -1.3)) continue
      const h = (.382+.034*sin(id))*k, lean = .988+row*.004
      p.add('ashlar',tinge,X(u*lean,v*lean),(.15+.347*row)*k,Z(u*lean,v*lean),width*1.14,h,.78,
        yaw+.041*cos(id),.044*sin(i*3+row),.045*cos(i+row))
    }
  }

  for(const sign of [-1,1]) {
    const u = sign*2.7*k, v = -1.6*k
    pillar(p,X(u,v), Z(u,v), (sign===1?5.31:5.09)*k, -.36*sign, true, sign===1)
  }
  for(const [i,t] of [.48,.93,1.98,2.38,2.73,-2.62,-2.11,-1.62,-.54].entries()) {
    const yaw = Math.atan2(q.rz*sin(t),q.rx*cos(t))+q.yaw+PI
    pillar(p,X(q.rx*.98*sin(t),q.rz*.98*cos(t)),Z(q.rx*.98*sin(t),q.rz*.98*cos(t)),
      (2.31+.46*cos(4*t)+.21*sin(i*5))*k,yaw,false,i%2===0)
  }

  // Worn approach over the spoil bank, down between two tapering cheeks.
  for(let i=-5;i<=5;i++) {
    const v = q.rz+i*going, h=(6-Math.abs(i))*riser
    p.add('block',i%3===0 ? 0x9e8369 : 0xbfa283,X(0,v),h/2-.022,Z(0,v),tread,h+.044,going*.997,q.yaw)
    for(const side of [-1,1]) {
      const u = side*(tread*.5+.185)
      p.add('ashlar',wall[(i+5)%6],X(u,v),h+.041,Z(u,v),.56,.36+h*.62,going*1.13,q.yaw,.04*sin(i*side))
    }
  }
}

function pillar(p: Pieces, x: number, z: number, height: number, yaw: number, central: boolean, canine:boolean) {
  const w = height*(central?.49:.64), d = height*(central?.183:.26)
  const X = (u:number,v:number) => x+cos(yaw)*u+sin(yaw)*v
  const Z = (u:number,v:number) => z-sin(yaw)*u+cos(yaw)*v
  const stone = central ? chalk : warm
  const animal = canine ? 'fox' : 'vulture'
  p.add('tstone',stone,x,height*.5,z,w,height,d,yaw)
  const front = d*.55
  if (central) {
    p.add('ashlar',0x95836b,x,.09,z,w*.65,.31,d*1.53,yaw)
    // Arms wrap around the shaft to the hands over the girdle.
    for(const side of [-1,1]) {
      const u=side*w*.214
      p.add('block',warm,X(u,front),height*.485,Z(u,front),.088,height*.369,.083,yaw,side*-.047)
      p.add('block',warm,X(u*.775,front),height*.313,Z(u*.775,front),.101,height*.081,.094,yaw,side*-.94)
      for(let j=0;j<4;j++) p.add('block',warm,X(u*.301,front),height*.291-.048*j,Z(u*.301,front),.264,.036,.091,yaw)
    }
    p.add('block',0x957554,x,height*.219,z,w*.478,.141,d*1.19,yaw)
    p.add('block',0xcfb484,X(0,front),height*.154,Z(0,front),.29,height*.14,.12,yaw)
    // Broken light in the holes pecked into the brow.
    for(const side of [-1,1]) {
      const u=w*.255*side
      p.add('lamp',glint,X(u,front),height*.89,Z(u,front),.043,.08,.037,yaw)
    }
  }
  p.add(animal,0x826345,X(0,front),height*.565,Z(0,front),w*.36,w*.46,.088,yaw)
  // Deep, ochre-filled engraving on the upper surface reads from the play camera.
  p.add(animal,0x725335,x,height*.994,z,w*.488,d*.99,.03,yaw,0,-PI/2)
}
