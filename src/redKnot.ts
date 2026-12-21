import * as THREE from 'three'

// Grip origin is the centre of the forward glove. The live prop rotates +Y onto +Z.
export const KNOT_TIP = 1.015
export const KNOT_GRIP = 0.166
export const curve = (t: number) => 0.078 * t * t

/** One vertex-coloured mesh, including the wrap, brass collar and blackened oval guard. */
export function redKnot() {
  const vertices: number[] = []
  const colours: number[] = []
  const tint = new THREE.Color()
  function triangle(a: number[], b: number[], c: number[], colour: number) {
    vertices.push(...a, ...b, ...c)
    tint.setHex(colour)
    for (let i = 0; i < 3; i++) colours.push(tint.r, tint.g, tint.b)
  }
  function band(y: number, end: number, w: number, d: number, colour: number, tilt = 0) {
    const point = (i: number, h: number) => {
      const a = (i * Math.PI) / 6
      return [w * Math.cos(a), h + tilt * Math.cos(a), d * Math.sin(a)]
    }
    for (let i = 0; i < 12; i++) {
      const a = point(i, y),
        b = point(i + 1, y),
        c = point(i + 1, end),
        e = point(i, end)
      triangle(a, e, b, colour)
      triangle(b, e, c, colour)
      if (!tilt) {
        triangle([0, y, 0], a, b, colour)
        triangle([0, end, 0], c, e, colour)
      }
    }
  }
  band(-0.219, 0.101, 0.039, 0.03, 0x151321)
  for (let i = 0; i < 7; i++) {
    const y = -0.194 + 0.04 * i
    band(y, y + 0.013, 0.042, 0.032, 0xcf3731, 0.019)
    band(y, y + 0.012, 0.043, 0.033, 0x952026, -0.019)
  }
  band(-0.228, -0.207, 0.043, 0.033, 0xc49045)
  band(0.083, 0.118, 0.049, 0.04, 0xc49b54)
  band(0.114, 0.141, 0.109, 0.083, 0x24212b)
  band(0.131, 0.139, 0.112, 0.086, 0xe5ae52)
  band(0.141, 0.187, 0.037, 0.021, 0xffcf77)
  // Vary the bevel and spine separately. Both faces taper into the same point.
  const row = (t: number, side: number) => {
    const y = 0.182 + (KNOT_TIP - 0.182) * t
    const spine = curve(t) + 0.032 - t * 0.01
    const taper = Math.min(1, (1 - t) * 9)
    const edge = spine - (0.064 - t * 0.015) * taper
    return [
      [spine, y, 0],
      [spine - 0.017 * taper, y, 0.013 * side * taper],
      [edge + (0.012 + 0.003 * Math.sin(52 * t)) * taper, y, 0.006 * side * taper],
      [edge, y, 0],
    ]
  }
  const steel = [0x52667d, 0xafcada, 0xf5ffff]
  for (const side of [-1, 1]) {
    let a = row(0, side)
    for (let i = 1; i <= 27; i++) {
      const b = row(i / 27, side)
      for (let j = 0; j < 3; j++) {
        const c = i >= 25 ? (j === 0 ? 0x7d93a7 : 0xe7fbff) : steel[j]
        triangle(a[j], b[j], a[j + 1], c)
        if (i !== 27) triangle(a[j + 1], b[j], b[j + 1], c)
      }
      a = b
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3))
  geo.computeVertexNormals()
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.38, roughness: 0.32, side: THREE.DoubleSide }),
  )
  mesh.castShadow = true
  mesh.name = 'Red Knot'
  return mesh
}
