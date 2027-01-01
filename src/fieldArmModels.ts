import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { paint } from './spoilsView.ts'

const bronze = '#be7429',
  gold = '#ffcb63',
  steel = '#8ea4b0',
  silver = '#f6ffff',
  iron = '#283446'

// The shelf shader normally tints its inlays per instance. These fittings
// have a fixed colour, so the existing vertex colours can supply that input.
function model(parts: T.BufferGeometry[]) {
  const shape = mergeGeometries(parts)!
  shape.setAttribute('aTint', shape.getAttribute('color'))
  return shape
}

export function throwingKnife() {
  const blade = new T.OctahedronGeometry(1).scale(0.104, 0.033, 0.31)
  return model([
    paint(blade, (x, y) => (x * y > 0 ? silver : steel), 0.46),
    paint(new T.CylinderGeometry(0.035, 0.045, 0.24, 7).rotateX(Math.PI / 2).translate(0, 0, -0.32), '#673134'),
    paint(new T.OctahedronGeometry(0.07).scale(1.86, 0.77, 0.71).translate(0, 0, -0.213), gold, 0.48),
    paint(new T.TorusGeometry(0.053, 0.018, 4, 8).rotateX(Math.PI / 2).translate(0, 0, -0.48), bronze),
  ])
}

export function thrownAxe() {
  const parts = [
    paint(new T.CylinderGeometry(0.05, 0.037, 1.08, 8), '#855037'),
    paint(new T.CylinderGeometry(0.05, 0.057, 0.27, 8).translate(0, 0.35, 0), iron),
    paint(new T.CylinderGeometry(0.08, 0.069, 0.28, 8).translate(0, -0.4, 0), bronze),
    paint(new T.OctahedronGeometry(0.108).translate(0, -0.4, 0), gold, 0.45),
  ]
  for (const sign of [-1, 1]) {
    const blade = new T.Shape()
    blade.moveTo(0.04, -0.3)
    blade.quadraticCurveTo(0.29, -0.32, 0.37, -0.14)
    blade.quadraticCurveTo(0.55, -0.4, 0.385, -0.72)
    blade.quadraticCurveTo(0.28, -0.48, 0.04, -0.48)
    blade.closePath()
    const piece = new T.ExtrudeGeometry(blade, {
      depth: 0.06,
      bevelSegments: 1,
      bevelThickness: 0.018,
      bevelSize: 0.014,
      curveSegments: 5,
    })
    piece.translate(0, 0, -0.03).rotateY(sign > 0 ? 0 : Math.PI)
    parts.push(
      paint(piece, (x, _y, z) => (Math.abs(x) > 0.39 ? silver : Math.abs(z) < 0.042 ? bronze : steel), 0.18),
    )
    parts.push(
      paint(new T.CylinderGeometry(0.064, 0.064, 0.043, 8).translate(0, 0.35 + sign * 0.118, 0), gold, 0.25),
    )
  }
  return model(parts)
}

export function ramHead() {
  const parts = [
    paint(new T.IcosahedronGeometry(0.51, 1).scale(0.87, 1.03, 1), (_x, y) => (y > 0 ? bronze : '#80411f')),
    paint(new T.IcosahedronGeometry(0.33, 1).scale(0.83, 1.1, 1.32).translate(0, -0.18, 0.39), bronze),
    paint(new T.OctahedronGeometry(0.24).scale(0.55, 1.9, 0.45).rotateX(-0.56).translate(0, 0.15, 0.46), gold, 0.3),
    paint(new T.CylinderGeometry(0.32, 0.43, 0.48, 10).rotateX(-Math.PI / 2).translate(0, 0, -0.47), iron),
  ]
  for (const s of [-1, 1]) {
    parts.push(
      paint(
        new T.OctahedronGeometry(0.094).scale(0.62, 0.75, 1.43).translate(s * 0.27, 0.045, 0.43),
        '#7effea',
        1.9,
      ),
    )
    parts.push(paint(new T.OctahedronGeometry(0.07).scale(0.82, 0.6, 1.4).translate(s * 0.11, -0.23, 0.765), iron))
    // Horns turn past the temple then curl back toward the cheek, thinning to a point.
    let x = s * 0.23,
      y = 0.36,
      z = 0.14
    for (let k = 1; k <= 11; k++) {
      const t = k / 11,
        a = t * 4.86 - 0.43
      const bx = s * (0.22 + 0.61 * Math.sin(t * 1.72)),
        by = 0.09 + (0.52 - 0.23 * t) * Math.cos(a),
        bz = -0.06 - (0.56 - 0.27 * t) * Math.sin(a)
      const dir = new T.Vector3(bx - x, by - y, bz - z)
      const length = dir.length()
      const pose = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize())
      const piece = new T.CylinderGeometry(0.171 * (1 - t), 0.202 * (1 - t) + 0.014, length + 0.04, 6)
      piece.applyQuaternion(pose).translate((bx + x) * 0.5, (by + y) * 0.5, (bz + z) * 0.5)
      parts.push(paint(piece, k % 3 ? gold : '#c08234', 0.33))
      x = bx
      y = by
      z = bz
    }
  }
  return model(parts)
}

export function fuseGrenade() {
  const parts = [
    paint(new T.IcosahedronGeometry(0.2, 1), iron),
    paint(new T.CylinderGeometry(0.071, 0.086, 0.102, 8).translate(0, 0.202, 0), gold, 0.22),
  ]
  for (let i = 0; i < 3; i++)
    parts.push(paint(new T.TorusGeometry(0.195, 0.019, 4, 12).rotateY((i * Math.PI) / 3), bronze, 0.26))
  for (let i = -1; i <= 1; i++)
    parts.push(
      paint(
        new T.TorusGeometry(i ? 0.169 : 0.2, 0.016, 4, 12).rotateX(Math.PI / 2).translate(0, i * 0.104, 0),
        gold,
        0.19,
      ),
    )
  return model(parts)
}

export function hailStone() {
  const rock = new T.IcosahedronGeometry(1, 1)
  const pos = rock.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const k = 1 + 0.14 * Math.sin(x * 5 + y * 7 - z * 3)
    pos.setXYZ(i, x * k, y * k * 1.14, z * k * 0.85)
  }
  return model([
    paint(rock, (x, y, z) => (Math.abs(x - z * 0.43) < 0.102 ? '#ffca76' : y > 0.16 ? '#ada797' : '#655d58'), 0.19),
  ])
}

// The wing hinge lies on the bird’s centre line. The narrow aft feathers
// move with their own bank while the body holds the strike direction.
export function heronBody() {
  const plumage = '#508fde'
  const parts = [
    paint(new T.IcosahedronGeometry(1,1).scale(.113,.128,.26), (x,y) => y>.018 ? plumage : silver, .33),
    paint(new T.OctahedronGeometry(1).scale(.134,.059,.21).translate(0,.026,-.228), plumage,.25),
    paint(new T.IcosahedronGeometry(.081,1).translate(0,.115,.319), silver,.38),
    paint(new T.ConeGeometry(.047,.285,5).rotateX(Math.PI/2).translate(0,.104,.504),gold,.52),
  ]
  const path = new T.CatmullRomCurve3([
    new T.Vector3(0,.015,.11), new T.Vector3(0,.074,.236),
    new T.Vector3(0,.142,.209), new T.Vector3(0,.123,.318)
  ])
  parts.push(paint(new T.TubeGeometry(path,9,.044,6),silver,.3))
  for (const sign of [-1,1]) {
    parts.push(paint(new T.OctahedronGeometry(1).scale(.017,.026,.055)
      .translate(.065*sign,.122,.337),iron))
    parts.push(paint(new T.ConeGeometry(.019,.31,4).rotateX(-Math.PI/2)
      .translate(.026*sign,.166,.154),'#70efff',.82))
  }
  return model(parts)
}

export function heronWing() {
  const parts = [
    paint(new T.OctahedronGeometry(1).scale(.324,.046,.15).rotateY(-.21).translate(.304,0,.043),silver,.26),
  ]
  for (let i=0;i<8;i++) {
    const u=i/7, x=.149+.51*u, z=-.05-.23*u*u
    const tone = i<2 ? '#eeffff' : i<6 ? '#81bdff' : '#3d77dd'
    parts.push(paint(new T.OctahedronGeometry(1).scale(.085,.028,.177+.126*u)
      .rotateY(-.18-.47*u).translate(x,-.018*u,z),tone,.4))
    parts.push(paint(new T.OctahedronGeometry(1).scale(.014,.019,.136+.093*u)
      .rotateY(-.18-.47*u).translate(x,.006-.018*u,z),'#c4fcff',.81))
  }
  return model(parts)
}

export function saltCrown() {
  const parts:T.BufferGeometry[]=[]
  for(let i=0;i<7;i++) {
    const a=i*Math.PI/3
    const h=i ? .51+.13*(i%3) : 1.21
    const out=i ? .33 : 0
    const salt = new T.CylinderGeometry(.114,.162,h,5).translate(0,h/2,0)
    const cap = new T.ConeGeometry(.114,.34*h,5).translate(0,h*1.17,0)
    for (const g of [salt,cap]) {
      g.rotateZ(i ? -.48 : .06).translate(out,0,0).rotateY(a)
      parts.push(paint(g,g===cap ? silver : (x,y) => y>.36 ? '#91d6f4' : '#34537c', g===cap ? .29 : .17))
    }
  }
  return model(parts)
}
