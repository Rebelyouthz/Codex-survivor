import { lamp } from './lanterns.ts'
import * as THREE from 'three'
import { spire, unitStone, type Dress } from './nature.ts'
import { abbey, hall, witchwood } from './blakulla.ts'
import type { Biome } from './world.ts'

export type Site = Exclude<Biome, 'hideout'> | 'shaft' | 'pyramid'
const tau = Math.PI * 2
const iron = 0x293443,
  brass = 0xbe8451,
  snow = 0xe7f5ff,
  ember = 0xffc674,
  aqua = 0x74f6ff
const shapes = {
  block: () => new THREE.BoxGeometry(),
  lamp: () => new THREE.BoxGeometry(),
  column: () => new THREE.CylinderGeometry(0.5, 0.5, 1, 16),
  // A thin re-entrant reflector. Rim, dish and rear bowl share a single
  // lathe, replacing the cylinder that previously spun on the radio roof.
  reflector: () => new THREE.LatheGeometry([
    [0,-.53],[.18,-.48],[.35,-.24],[.48,.21],[.5,.45],[.471,.45],
    [.434,.193],[.318,-.125],[.16,-.293],[0,-.322],
  ].map(([x,y]) => new THREE.Vector2(x,y)),24),
  // In the Hollow the star moves, but retains a bright upper crust and
  // cooler mineral facets. Its ramp is part of the mesh, not a second halo.
  star: () => {
    const geo = new THREE.IcosahedronGeometry(.5,3)
    const {position} = geo.attributes
    const colour = new THREE.Color(), rgb: number[] = []
    for (let i=0;i<position.count;i++) {
      const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
      const pulse = .07*Math.sin(x*16+y*18)*Math.sin(z*26-y*29)
      const heat = THREE.MathUtils.smoothstep(y+.14*x+.096*z+pulse,-.41,.4)
      colour.setRGB(.29+.71*heat, .025+.814*heat*heat, .034+.499*heat**5)
      rgb.push(colour.r,colour.g,colour.b)
    }
    return geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
  },
  lens: () => new THREE.IcosahedronGeometry(0.5, 1),
  crystal: () => spire(63).scale(1.7, 1, 1.7),
  rock: () => unitStone(61, 1, 0.8, 0.9, { round: 0.5, steps: 5 }),
  cap: () => new THREE.CylinderGeometry(0, 0.71, 1, 4).rotateY(Math.PI / 4),
  hoop: () => new THREE.TorusGeometry(0.5, 0.012, 5, 44),
  /** A raised stone, broad at the foot and rounded at the top. */
  stele: () => unitStone(71, 1, 1, 1, { round: 0.42, bite: 0.08, cuts: 6, steps: 6 }),
  bell: () =>
    new THREE.LatheGeometry(
      [
        [0.42, 0],
        [0.5, 0.02],
        [0.46, 0.12],
        [0.36, 0.34],
        [0.31, 0.62],
        [0.27, 0.8],
        [0.14, 0.9],
        [0.08, 0.93],
        [0.08, 1.04],
        [0, 1.06],
      ].map(([x, y]) => new THREE.Vector2(x, y! - 0.5)),
      22,
    ),
}
type Shape = keyof typeof shapes

// One instanced draw per shape. Only the small moving assembly changes transform each frame.
export class Pieces {
  private batches = new Map<Shape, Array<{ matrix: THREE.Matrix4; color: number }>>()
  private part = new THREE.Object3D()

  add(
    shape: Shape,
    color: number,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    depth: number,
    yaw = 0,
    roll = 0,
    pitch = 0,
  ) {
    this.part.position.set(x, y, z)
    this.part.rotation.set(pitch, yaw, roll, 'YXZ')
    this.part.scale.set(width, height, depth)
    this.part.updateMatrix()
    if (!this.batches.has(shape)) this.batches.set(shape, [])
    this.batches.get(shape)!.push({ matrix: this.part.matrix.clone(), color })
  }

  // Set a piece tangent to an arc in the ground plane.
  arc(
    shape: Shape,
    color: number,
    x: number,
    z: number,
    angle: number,
    radius: number,
    y: number,
    w: number,
    h: number,
    d: number,
  ) {
    this.add(shape, color, x + Math.sin(angle) * radius, y, z + Math.cos(angle) * radius, w, h, d, angle)
  }

  /** `still` is false for the assembly that turns: grain laid on from the outside would slide over it. */
  build(still = true) {
    const group = new THREE.Group()
    const tint = new THREE.Color()
    const lit = new THREE.MeshStandardMaterial({ roughness: 0.8, flatShading: true })
    if (still) lit.userData.wears = { map: 'rock', span: 2.6, settles: false } satisfies Dress
    const stone = new THREE.MeshStandardMaterial({ roughness: 0.92, vertexColors: true })
    if (still) stone.userData.wears = { map: 'rock', span: 2.6 } satisfies Dress
    const bright = new THREE.MeshBasicMaterial({ toneMapped: false })
    for (const [shape, parts] of this.batches) {
      const glow = shape === 'lamp' || shape === 'lens' || shape === 'hoop' || shape === 'star'
      const mesh = new THREE.InstancedMesh(
        shapes[shape](),
        shape === 'star' ? new THREE.MeshBasicMaterial({toneMapped:false,vertexColors:true}) :
          glow ? bright : shape === 'rock' || shape === 'crystal' || shape === 'stele' ? stone : lit,
        parts.length,
      )
      for (const [i, part] of parts.entries()) {
        mesh.setMatrixAt(i, part.matrix)
        mesh.setColorAt(i, tint.setHex(part.color))
      }
      mesh.castShadow = mesh.receiveShadow = !glow
      group.add(mesh)
    }
    return group
  }
}

function henge(p: Pieces, moving: Pieces) {
  // Broken causeway, with an open southern approach for the walk from the pod.
  for (let i = 4; i < 69; i++) {
    const a = (i * tau) / 72
    if (i % 7 > 4) continue
    p.arc('rock', 0x818c7b, 0, 0, a, 25 + Math.sin(3 * a), -0.09, 2.45, 0.42, 1.53)
  }
  for (const [x, z] of [
    [-25, -13],
    [22, -9],
    [20, 23],
    [-19, 22],
    [-2, -32],
  ]) {
    for (const side of [-1, 1]) {
      p.add('rock', 0x74796d, x + side * 2.5, 2.45, z, 2.5, 6.7, 2.3, 0.3 * side)
      p.add('block', 0x878d83, x + side * 2.5, 2.1, z, 1.45, 5.3, 1.57, 0.08)
      p.add('lamp', 0xbfffd1, x + side * 2.5, 3.75, z + 1.03, 0.09, 1.3, 0.09)
    }
    p.add('block', 0x798573, x, 5.05, z, 7.07, 0.8, 2.04, 0, -0.026)
    p.add('rock', 0x567345, x - 1.45, 5.43, z, 4.3, 0.59, 2.4)
  }
  for (let i = 0; i < 9; i++) moving.arc('lens', 0xafffcc, 0, 0, (i * tau) / 9, 2, Math.sin(i) * 0.67, 0.09, 0.18, 0.09)
}

function quarry(p: Pieces, moving: Pieces) {
  const wood = 0x805034
  for (let i = -36; i < 37; i++) {
    const a = 0.22 * Math.cos(i * 0.11)
    const x = 2 * Math.sin(i * 0.11)
    p.add('block', i%3 ? wood : 0x684431, x, -0.012, i, 2.35+.14*Math.sin(i*1.14), 0.09, 0.23, a)
    for (const sign of [-1, 1]) {
      p.add('block', iron, x + 0.76 * sign, 0.052, i, 0.1, 0.08, 1.05, a)
      if (i%2===0) p.add('block',0x945f42,x+.76*sign,.048,i,.32,.067,.196,a)
    }
  }
  for (const [x, z] of [
    [12, -16],
    [-7, -3],
    [15, 17],
    [-21, -17],
    [-31, 16],
    [5, 31],
  ]) {
    for (const side of [-1, 1]) {
      const dx = x + side * 2.8
      p.add('block', wood, dx, 2.1, z, 0.56, 4.4, 0.63)
      p.add('block', wood, dx - side * 0.61, 3.53, z, 0.38, 1.94, 0.46, 0, -side * 0.79)
      p.add('block', iron, dx, 0.49, z, 0.68, 0.81, 0.76)
      // Recessed oil lamps at shoulder height, and iron shoes on the joints.
      p.add('block',iron,dx,3.399,z+.449,.45,.73,.279)
      p.add('lamp', ember, dx, 3.4, z + 0.54, 0.29, 0.46, 0.183)
      p.add('block',brass,dx,3.79,z+.394,.523,.081,.692)
      p.add('block',iron,dx,4.33,z,.59,.63,.94)
      for (const s of [-1,1]) p.add('block',brass,dx+s*.176,4.674,z+.295,.093,.092,.093)
      p.add('rock', 0xd3c4ac, dx + side * 1.55, 0.19, z, 3.7, 2.1, 2.67, 0, 0.4 * side)
    }
    p.add('block', wood, x, 4.33, z, 7.2, 0.51, 0.87)
    p.add('block', iron, x, 4.67, z, 7.38, 0.21, 0.26)
  }
  for (const side of [-1, 1]) moving.add('block', iron, 0.71 * side, 1.49, 0, 0.05, 2.98, 0.05)
  moving.add('block', iron, 0, 0, 0, 1.74, 0.95, 1.4)
  moving.add('block', brass, 0, 0.39, 0, 1.87, 0.23, 1.56)
  moving.add('rock', 0xe8caa0, 0, 0.53, 0, 1.47, 0.7, 1.3)
}

function vault(p: Pieces, moving: Pieces) {
  for (let i = 0; i < 72; i++) {
    const a = (i * tau) / 72
    p.arc('block', iron, 0, 0, a, 18.2, -0.03, 1.51, 0.08, 4.3)
    p.arc('lamp', 0x4ab49c, 0, 0, a, 18.3, 0.017, 0.07, 0.01, i % 3 ? 0.59 : 3.8)
    if (i % 4 === 0) {
      for (const r of [14.2, 30.8]) {
        p.arc('block', 0x324855, 0, 0, a, r, 2, 1.33, 4.3, 1.28)
        p.arc('block', brass, 0, 0, a, r, 3.82, 1.57, 0.25, 1.55)
        p.arc('lamp', 0x93ffd8, 0, 0, a, r, 4.18, 1, 0.16, 1)
        for (let row = 0; row < 6; row++) p.arc('lamp', 0x64cca9, 0, 0, a, r, 1.1 + row * 0.36, 1.39, 0.055, 1.34)
      }
    }
  }
  p.add('column', iron, -11, 0.19, 11, 4.1, 0.52, 4.1)
  moving.add('lens', 0xcaffd9, 0, 0, 0, 1.47, 1.47, 1.47)
  for (let i = 0; i < 3; i++) moving.add('hoop', i === 1 ? ember : aqua, 0, 0, 0, 3.6, 3.6, 3.6, i * 1.047, 0, 0.56)
}

function temple(p: Pieces, moving: Pieces) {
  // Limb-like reliefs and bronze collars on the T-shaped pillars.
  for (const [x, z, r] of [
    [0, 0, 9.2],
    [-23, -9, 7],
    [21, 11, 9.5],
    [-11, 27, 6],
  ]) {
    for (let i = 0; i < 32; i++) {
      const a = (i * tau) / 32
      if (i % 8 === 0 || i % 8 === 7) continue
      p.arc('block', 0xb48c65, x, z, a, r, 0.015, r * 0.18, 0.17, 1.92)
      if (i % 4 !== 2) continue
      const h = 2.65 + 1.1 * Math.cos(a * 2)
      p.arc('block', 0xba946d, x, z, a, r, h / 2, 1.35, h, 0.83)
      p.arc('block', 0xd6ac7d, x, z, a, r, h, 2.36, 0.68, 1.08)
      // Worn stone collars and a paired sun notch cut into the lintel.
      p.arc('block',0x725336,x,z,a,r,h+.349,1.52,.045,.58)
      p.arc('block',0x93724f,x,z,a,r,h+.371,1.418,.031,.48)
      for (const side of [-1,1]) {
        p.arc('block',0xce914b,x,z,a+side*.336/r,r,h+.403,.095,.037,.388)
        p.arc('block',0x845d39,x,z,a+side*.894/r,r,h,.105,.712,1.102)
      }
      p.arc('block', 0x85472b, x, z, a, r, h * 0.42, 1.44, 0.26, 0.91)
      for (const side of [-1, 1]) p.arc('lamp', ember, x, z, a + (side * 0.36) / r, r, h * 0.65, 0.067, h * 0.3, 0.93)
    }
  }
  moving.add('hoop', ember, 0, 0, 0, 2.6, 2.6, 2.6)
  for (let i = 0; i < 12; i++) moving.arc('crystal', brass, 0, 0, (i * tau) / 12, 1.3, 0, 0.47, 0.73, 0.44)
}

function glass(p: Pieces, moving: Pieces) {
  for (const [x, z] of [
    [-9, -17],
    [10, -1],
    [-29, -7],
    [22, -24],
    [-4, 24],
    [-19, 23],
    [32, 6],
  ]) {
    // Half-buried mirrors, with matching shards in the sand.
    p.add('hoop', 0xe9a46e, x, 0.58, z, 8.5, 8.5, 8.5, 0.39, 0, -0.36)
    // Patinated clamps straddle the exposed half of the inclined mirror.
    // Project from its own frame, so the teeth stay tangent at the crown.
    for (let j=-6;j<=6;j++) {
      const a = j*Math.PI/12, u = 4.25*Math.sin(a), v = 4.25*Math.cos(a)
      const px = x+u*Math.cos(.39)-v*Math.sin(.36)*Math.sin(.39)
      const pz = z-u*Math.sin(.39)-v*Math.sin(.36)*Math.cos(.39)
      p.add('block',j%3 ? 0x996c49 : 0x356365,px,.58+v*Math.cos(.36),pz,
        j%3 ? .139 : .43,j%3 ? .333 : .72,.322,.39,-a,-.36)
    }
    for (let i = 0; i < 12; i++) {
      const h = 2.3 + Math.sin(i * 5) * 2.1
      const side = i % 2 ? 1 : -1
      p.add(
        'crystal',
        i % 3 ? 0x593e77 : 0xcc819d,
        x + side * (3.4 + i * 0.19),
        0.29 * h,
        z - 1.44 * side + Math.sin(i),
        1.58,
        h * 1.97,
        1.81,
        i,
        side * 0.38,
      )
    }
  }
  moving.add('crystal', 0xff879f, 0, 0, 0, 1.36, 3.71, 1.36)
  moving.add('hoop', 0xffe6be, 0, 0, 0, 2.8, 2.8, 2.8, 0, 0, 1.12)
}

function pyramids(p: Pieces, moving: Pieces) {
  for (const [x, z, w] of [
    [-1, -32, 13],
    [-22, -4, 10],
    [23, 3, 10],
    [-19, 16, 9],
    [6, 31, 9],
  ]) {
    for (let level = 0; level < 9; level++) {
      const span = w * (1 - level * 0.098)
      const y = w * (level + 0.5) * 0.069
      p.add('block', level % 2 ? 0x926048 : 0xb48353, x, y, z, span, w * 0.07, span)
      p.add('block', 0x513f42, x, y, z + span / 2, w * 0.15, w * 0.07, w * 0.12)
      if (level % 4 === 3) p.add('lamp', ember, x, y + w * 0.031, z, span + 0.04, 0.073, span + 0.04)
    }
    p.add('cap', 0xf0bb52, x, w * 0.699, z, w * 0.21, w * 0.16, w * 0.21)
  }
  for (const side of [-1, 1]) {
    p.add('block', brass, side * 5, -0.012, 0, 0.37, 0.068, 44)
    for (let i = -2; i <= 2; i++) {
      const x = side*5, z = i*9
      p.add('block', iron, x, 1.95, z, 0.9, 4, 0.9)
      // Basalt plinths, lapis collars and a thin gilt vertical inset on the
      // face looking into the procession. All fittings use the column draw.
      p.add('block',0x6a483a,x,.185,z,1.57,.413,1.57)
      p.add('block',brass,x,.449,z,1.204,.141,1.204)
      p.add('block',0x20515a,x,3.485,z,1.044,.702,1.044)
      for (const y of [2.83,3.26,3.87]) p.add('block',brass,x,y,z,1.102,.074,1.102)
      for (const offset of [-.293,.293])
        p.add('block',brass,x-side*.447,1.699,z+offset,.058,2.087,.069)
      p.add('cap', brass, side * 5, 4.45, i * 9, 0.94, 1, 0.94)
      p.add('lamp', ember, side * 5, 3.08, i * 9, 0.96, 0.14, 0.96)
    }
  }
  moving.add('cap', 0xefae45, 0, 0, 0, 2.24, 1.68, 2.24)
  moving.add('cap', brass, 0, -1.78, 0, 2.24, 1.68, 2.24, 0, Math.PI)
  moving.add('lamp', ember, 0, -0.89, 0, 2.19, 0.14, 2.19)
}

function station(p: Pieces, moving: Pieces) {
  const orange = 0xc74f26
  for (const [x, z] of [
    [-6, 12],
    [15, -14],
    [-24, -3],
    [-9, -27],
    [28, 12],
    [4, 30],
  ]) {
    p.add('block', iron, x, 0.53, z, 7.1, 0.92, 4.65)
    p.add('block', orange, x, 1.99, z, 6.85, 2.58, 4.38)
    p.add('block', 0x7e99aa, x, 3.19, z, 7.35, 0.16, 4.87)
    p.add('block', snow, x, 3.34, z, 7.23, 0.39, 4.77)
    p.add('block', iron, x + 1.7, 1.82, z + 2.29, 1.28, 2.36, 0.27)
    // Pressure doors, hatched lintels, snow rails and four louvres.
    p.add('block',0x567388,x+1.7,1.79,z+2.435,1.081,2.025,.06)
    p.add('block',iron,x+1.7,2.21,z+2.481,.72,.48,.05)
    p.add('lamp',0x7bbec5,x+1.7,2.21,z+2.515,.582,.321,.034)
    for (const sign of [-1,1]) {
      p.add('block',iron,x,3.682,z+sign*2.065,6.81,.062,.073)
      for (let i=-1;i<=1;i++)
        p.add('block',0x80502e,x+3.27*i,3.594,z+sign*2.065,.077,.23,.097)
    }
    p.add('block',0x7094a1,x+2.3,3.623,z-.18,1.7,.224,2.31)
    for (let i = 0; i < 4; i++) {
      p.add('block', iron, x - 2.57 + i * .88, 2.18,z+2.214,.824,1.016,.093)
      p.add('lamp', ember, x - 2.57 + i * 0.88, 2.18, z + 2.259, 0.68, 0.83, 0.087)
      p.add('block', iron, x + 2.3, 3.733, z + i * 0.55 - 1, 1.41, 0.163, 0.27)
      p.add('block', orange, x+1.238+i*.311, 3.001,z+2.44,.13,.2,.043,0,-.43)
    }
    for (const side of [-1,1])
      p.add('block',0x84949c,x+side*1.225,3.548,z,.087,.059,4.7)
  }
  for (let i = -10; i <= 8; i++) {
    p.add('block', 0x7d8f9b, 1, -0.07, i * 3, 6.2, 0.17, 2.96)
    p.add('block', snow, 1, 0.022, i * 3, 0.18, 0.01, 1.54)
    for (const side of [-1, 1]) {
      p.add('block',0x405666,1+side*2.89,.026,i*3,.385,.036,.89)
      p.add('lamp', ember, 1 + side * 2.89, 0.065, i * 3, 0.13, 0.04, 0.46)
      p.add('block',0xd6e0d7,1+side*2.51,.017,i*3,.068,.017,2.96)
      if (i%4===0) for (let j=0;j<3;j++)
        p.add('block',0xe8e8d5,1+side*(1.243+j*.39),.024,i*3,.207,.026,1.6)
    }
  }
  p.add('column', iron, -6, 4.1, 12, 0.74, 1.52, 0.74)
  const lean = .75, c = Math.cos(lean), s = Math.sin(lean)
  moving.add('reflector', 0xb9d1da, 0, 0, 0, 4.2, 1.055, 4.2, 0, 0, lean)
  // Tripod legs converge at the feed horn in the local frame of the dish.
  for (let i=0;i<3;i++) {
    const a = i*tau/3, x = 1.864*Math.cos(a), v = 1.864*Math.sin(a)
    const y = .245*c-v*s, z = .245*s+v*c
    const dy = 1.79*c-y, dz = 1.79*s-z
    moving.add('block',iron,x*.5,y+dy*.5,z+dz*.5,.062,.062,Math.hypot(x,dy,dz),
      Math.atan2(-x,dz),0,-Math.atan2(dy,Math.hypot(x,dz)))
  }
  moving.add('block', iron, 0, 1.815*c, 1.815*s, .339,.386,.333,0,0,lean)
  moving.add('lens', 0xff8549, 0, 2.05*c, 2.05*s, .163,.205,.163)
}

function shaft(p: Pieces, moving: Pieces) {
  for (let i = 0; i < 54; i++) {
    const a = (i * tau) / 54
    const radius = 37.6 + 1.12 * Math.cos(a * 6)
    p.arc('crystal', i % 2 ? 0x85e2ef : 0x4778a3, 0, 0, a, radius, 0.94, 4, 9 + Math.cos(i) * 5, 4)
    for (const r of [6, 11.6]) {
      p.arc('block', iron, 0, 0, a, r, 0.008, r * 0.111, 0.079, 1.08)
      p.arc('lamp', i % 3 ? 0x62dbed : ember, 0, 0, a, r, 0.05, r * 0.09, 0.02, 0.11)
    }
  }
  for (const side of [-1, 1]) {
    const x = 12 + side * 2.1
    p.add('block', brass, x, 2.7, 18, 0.74, 5.57, 0.85)
    for (let i = 0; i < 6; i++) p.add('block', iron, x, i * 0.92, 18, 0.78, 0.31, 0.9)
  }
  p.add('block', iron, 12, 5.34, 18, 5.6, 0.58, 1.54)
  for (let i = 0; i < 5; i++) moving.arc('lamp', aqua, 0, 0, (i * tau) / 5, 1.09, 0, 0.37, 0.3, 1.94)
  moving.add('column', iron, 0, 0, 0, 1, 0.63, 1)
}

function hollow(p: Pieces, moving: Pieces) {
  for (let i = 0; i < 17; i++) {
    if (i === 3 || i === 14) continue
    const a = ((i + 0.4) * tau) / 17
    const radius = 17 + Math.sin(i * 3) * 3
    const h = 2.7 + Math.sin(i * 5)
    p.arc('crystal', 0x644697, 0, 0, a, radius, h, h * 1.4, h * 1.62, h * 1.44)
    p.arc('rock', 0x453766, 0, 0, a, radius, h * 1.44, h * 1.51, 0.87, h * 1.46)
    p.arc('lens', 0xffbf93, 0, 0, a, radius, h * 1.64, 0.68, 0.68, 0.68)
  }
  moving.add('star', 0xffffff, 0, 0, 0, 3.1, 3.1, 3.1)
  for (let i = 0; i < 3; i++)
    moving.add('hoop', i === 1 ? 0xbe7547 : 0x9a8cca, 0, 0, 0, 5 + i, 5 + i, 5 + i, 1.5 * i, 0, 1.13)
  for (let i = 0; i < 10; i++) moving.arc('rock', 0x8578cc, 0, 0, (i * tau) / 10, 3.56, Math.sin(i), 0.68, 1.2, 0.71)
}

const plans: Record<Site, [(p: Pieces, moving: Pieces) => void, number, number, number]> = {
  salisbury: [henge, 22, 3.2, -9],
  quarry: [quarry, 12, 1.98, -16],
  vault: [vault, -11, 2.8, 11],
  gobekli: [temple, -23, 2.7, -9],
  desert: [glass, -9, 2.15, -17],
  pyramid: [pyramids, 0, 3.5, -12],
  antarctica: [station, -6, 5.3, 12],
  shaft: [shaft, 12, 5.85, 18],
  hollow: [hollow, -14, 4.4, -13],
  witchwood: [witchwood, -3, 3.9, -9.5],
  abbey: [abbey, 0, 3.3, -14],
  blakulla: [hall, 0, 5.4, -27],
}

export function landmarks(site: Site, glow: number, radius: number) {
  const fixed = new Pieces(),
    mobile = new Pieces()
  const [build, x, y, z] = plans[site]
  build(fixed, mobile)
  // Low kerbstones and inlaid reflectors mark the playable edge.
  const count = Math.round((radius * tau) / 2.27)
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count
    if (site === 'salisbury' && Math.cos(a) > 0.98) continue
    fixed.arc('block', iron, 0, 0, a, radius + 0.23, 0, 2.14, 0.29, 0.71)
    fixed.arc('lamp', glow, 0, 0, a, radius + 0.23, 0.15, 0.79, 0.02, 0.1)
  }
  const group = fixed.build()
  group.name = 'landmarks'
  group.userData.site = site
  const rotor = mobile.build(false)
  rotor.position.set(x, y, z)
  group.add(rotor)
  const fire = site === 'witchwood'
  const light = lamp(site === 'hollow' ? ember : fire ? 0xff8a3a : glow, fire ? 60 : 26, fire ? 15 : 10)
  light.position.set(x, fire ? 1.9 : y - 0.2, z)
  group.add(light)
  const animate = (time: number) => {
    if (site !== 'quarry') rotor.rotation.y = time * (site === 'shaft' ? 1.24 : 0.52)
    if (site !== 'antarctica' && site !== 'shaft')
      rotor.position.y = y + Math.sin(time * 1.1) * (site === 'quarry' ? 0.58 : 0.23)
    light.intensity = fire ? 62 + Math.sin(time * 9.1) * 6 + Math.sin(time * 14.3) * 5 : 29 + Math.sin(time * 2.1) * 5
  }
  return { group, animate }
}

export function routeBeacon(kind: string) {
  const gate = kind === 'passage'
  const color = gate ? 0x80ffe1 : kind === 'rune' ? 0x85e7ff : kind === 'ore' ? 0xffbf57 : 0xeb9dff
  const p = new Pieces()
  const height = gate ? 4.38 : 2.1
  const radius = gate ? 2.6 : kind === 'rune' ? 2.05 : kind === 'ore' ? 1.28 : 1.72
  if (gate) {
    for (const side of [-1, 1]) {
      p.add('block', iron, side * 2.4, 1.94, 0, 0.86, 4, 1)
      p.add('block', brass, side * 2.4, 0.39, 0, 1.36, 0.87, 1.46)
      p.add('lamp', color, side * 2.4, 2.1, 0, 0.18, 3.92, 1.1)
      p.add('block', iron, side * 1.25, 4.24, 0, 3.36, 0.83, 1.09, 0, -side * 0.41)
      p.add('lamp', color, side * 1.25, 4.24, 0, 3.36, 0.12, 1.14, 0, -side * 0.41)
    }
    p.add('hoop', color, 0, 1.94, 0, 4.13, 4.13, 4.13)
  } else if (kind === 'rune') {
    p.add('rock', 0x384f60, 0, 1.28, -0.85, 1.61, 3.31, 1.04)
    p.add('lamp', color, 0, 1.51, -0.34, 0.09, 1.56, 0.09)
    for (const side of [-1, 1]) p.add('lamp', color, side * 0.22, 1.68, -0.34, 0.1, 0.72, 0.09, 0, -side * 0.72)
  } else if (kind === 'ore') {
    for (let i = -2; i <= 2; i++)
      p.add('crystal', i % 2 ? brass : color, i * 0.39, 0.77, -0.43, 0.61, 2.7 - Math.abs(i) * 0.53, 0.73, i, -i * 0.26)
  } else {
    for (const side of [-1, 1]) {
      p.add('column', iron, side * 1.12, 0.98, -0.51, 0.42, 2, 0.42)
      p.add('lens', color, side * 1.12, 2.02, -0.51, 0.48, 0.48, 0.48)
    }
    p.add('hoop', color, 0, 1.4, -0.5, 2.01, 2.01, 2.01)
  }
  const group = p.build()
  group.name = 'beacon-' + kind
  const signal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.39),
    new THREE.MeshBasicMaterial({ color, toneMapped: false }),
  )
  signal.name = 'signal'
  signal.scale.y = 1.55
  const ripple = new THREE.Mesh(
    new THREE.RingGeometry(radius - 0.058, radius, 56).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, toneMapped: false }),
  )
  ripple.position.y = 0.098
  const light = lamp(color, 19, 7)
  light.position.set(0, 1.59, 0.63)
  group.add(signal, light, ripple)
  const animate = (time: number) => {
    const pulse = (time * 0.68) % 1
    signal.position.y = height + 0.72 + Math.sin(time * 3.5) * 0.17
    signal.rotation.y = time * 1.48
    ripple.scale.setScalar(1 + pulse * 0.46)
    ripple.material.opacity = 1 - pulse * pulse
    light.intensity = 24 + Math.sin(time * 3.5) * 6
  }
  animate(0)
  return { group, animate }
}
