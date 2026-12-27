import * as THREE from 'three'

export type Point = [number, number, number]
export type Ring = [number, number, number, number, number?]

// Local axes: +Z nose, +X right, +Y up. The last three channels of 'skin'
// carry the span and chord of each web and the heat of living tissue.
export function batForm() {
  const pos: number[] = [],
    color: number[] = [],
    skin: number[] = [],
    tendons: number[] = [],
    triangles: number[] = []
  const tint = new THREE.Color()
  const pose = { side: 1, joint: 0, ray: 0 }
  function vertex(x: number, y: number, z: number, hex: number, u = 0, v = 0, glow = 0) {
    pos.push(pose.side * x, y, z)
    tint.setHex(hex)
    color.push(tint.r, tint.g, tint.b)
    skin.push(pose.joint, u, v, glow)
    tendons.push(pose.ray, Math.hypot(x - 1.01, z - 0.65))
    return pos.length / 3 - 1
  }
  function face(a: number, b: number, c: number) {
    if (pose.side > 0) triangles.push(a, b, c)
    else triangles.push(a, c, b)
  }
  /** Taper a chain of rings along its centreline, carrying the cross section around bends. */
  function spine(hex: number, rings: Ring[], n = 6, glow = 0) {
    const axis = new THREE.Vector3(),
      right = new THREE.Vector3(),
      up = new THREE.Vector3()
    const first = pos.length / 3
    for (let i = 0; i < rings.length; i++) {
      const [x, y, z, radius, shade] = rings[i]
      const a = rings[Math.max(i - 1, 0)],
        b = rings[Math.min(i + 1, rings.length - 1)]
      axis.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
      if (!i) right.set(1, 0, 0)
      if (Math.abs(axis.dot(right)) > 0.96) right.set(0, 1, 0)
      up.crossVectors(axis, right).normalize()
      right.crossVectors(up, axis)
      for (let j = 0; j < n; j++) {
        const c = radius * Math.cos((j * 2 * Math.PI) / n),
          s = radius * Math.sin((j * 2 * Math.PI) / n)
        vertex(
          x + c * right.x + s * up.x,
          y + c * right.y + s * up.y,
          z + c * right.z + s * up.z,
          shade ?? hex,
          0,
          0,
          glow,
        )
        if (!i) continue
        const k = first + i * n,
          l = k + ((j + 1) % n)
        face(k + j - n, l - n, k + j)
        face(l - n, l, k + j)
      }
    }
  }

  function finish() {
    const g = new THREE.BufferGeometry()
    g.setIndex(triangles)
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3))
    g.setAttribute('skin', new THREE.Float32BufferAttribute(skin, 4))
    g.setAttribute('tendons', new THREE.Float32BufferAttribute(tendons, 2))
    g.computeVertexNormals()
    g.computeBoundingSphere()
    return g
  }
  return { pose, vertex, face, spine, finish }
}

// Cubic centre lines run from the carpus through the knuckles to each
// phalanx. The last two curves return to the ankle and shoulder.
type Ray = [Point, Point, Point]
const wrist: Point = [1.01, 0.135, 0.65]
const devil: Ray[] = [
  [
    [1.87, 0.55, 1.11],
    [3.01, 0.33, 0.65],
    [3.39, -0.24, -0.43],
  ],
  [
    [1.67, 0.38, 0.56],
    [2.26, 0.09, -0.15],
    [2.24, -0.24, -1.32],
  ],
  [
    [1.46, 0.3, 0.22],
    [1.66, 0.07, -0.87],
    [1.33, -0.32, -1.64],
  ],
  [
    [1.03, 0.23, -0.23],
    [0.94, -0.08, -0.96],
    [0.62, -0.21, -1.37],
  ],
]
const gold: Ray[] = [
  [
    [1.93, 0.39, 0.99],
    [2.95, 0.26, 0.25],
    [3.18, -0.05, -0.68],
  ],
  [
    [1.65, 0.31, 0.43],
    [2.29, 0.12, -0.48],
    [2.19, -0.09, -1.57],
  ],
  [
    [1.47, 0.3, 0.13],
    [1.62, 0.04, -0.95],
    [1.26, -0.19, -1.72],
  ],
  [
    [1.06, 0.26, 0.05],
    [0.92, 0.02, -0.94],
    [0.63, -0.17, -1.45],
  ],
]
const flank: Ray[] = [
  [
    [0.86, 0.14, 0.13],
    [0.53, 0.02, -0.36],
    [0.2, -0.09, -0.65],
  ],
  [
    [0.72, 0.17, 0.45],
    [0.54, 0.12, 0.21],
    [0.23, 0.04, 0.1],
  ],
]
function digit([a, b, c]: Ray, t: number): Point {
  const s = 1 - t
  function coordinate(i: number) {
    return s ** 3 * wrist[i] + 3 * s * s * t * a[i] + 3 * s * t * t * b[i] + t ** 3 * c[i]
  }
  return [coordinate(0), coordinate(1), coordinate(2)]
}

export function batWing({ pose, vertex, face, spine }: ReturnType<typeof batForm>, gilded: boolean) {
  const rays = [...(gilded ? gold : devil), ...flank]
  const bone = gilded ? 0xffc64a : 0x74452d
  const ivory = gilded ? 0xfff1ac : 0xa56741
  const dark = gilded ? 0x8c3d12 : 0x2d1c17
  const claw = gilded ? 0xffe476 : 0x170e1c
  const rows = 9,
    cols = 9
  const scallops = [0.205, 0.173, 0.144, 0.125, 0]
  pose.joint = 1
  for (let k = 0; k < 5; k++) {
    const cut = scallops[k] * (gilded ? 0.82 : 1)
    // Shorten the unsupported edge between digits into deep, curved
    // coves. Clustering around the endpoints keeps each tip sharp.
    for (let j = 0; j <= rows; j++) {
      const t = j / rows
      for (let i = 0; i <= cols; i++) {
        const f = 0.5 - 0.5 * Math.cos((Math.PI * i) / cols)
        const arch = Math.sin((Math.PI * i) / cols)
        const d = t * (1 - cut * arch * t * t)
        const a = digit(rays[k], d),
          b = digit(rays[k + 1], d)
        const sag = arch * (0.082 * Math.sin(d * Math.PI) + 0.054 * d)
        pose.ray = k + f
        const h = vertex(
          a[0] + f * (b[0] - a[0]),
          a[1] + f * (b[1] - a[1]) - sag,
          a[2] + f * (b[2] - a[2]),
          ivory,
          t + 0.001,
          f,
        )
        if (j && i) {
          if (j > 1) face(h - cols - 2, h, h - cols - 1)
          face(h - cols - 2, h - 1, h)
        }
      }
    }
    if (k === 4) continue
    pose.ray = k
    const finger: Ring[] = []
    for (let j = 0; j <= rows; j++) {
      const d = j / rows
      const knuckle = j === 3 || j === 6
      const radius = (0.045 - 0.037 * d) * (knuckle ? 1.24 : 1) * (k ? 0.8 : 1.28)
      finger.push([...digit(rays[k], d), radius, d > 0.76 ? dark : knuckle ? ivory : bone])
    }
    finger.push([...digit(rays[k], 1.038), 0.001, claw])
    spine(bone, finger, k ? 4 : 6)
  }
  // Bent humerus, radius, exposed thumb and a recurved carpal talon.
  pose.ray = 5
  spine(
    bone,
    [
      [0.21, 0.042, 0.101, 0.129, dark],
      [0.53, 0.103, 0.18, 0.118],
      [0.69, 0.128, 0.36, 0.069],
      [...wrist, 0.087, ivory],
    ],
    7,
  )
  spine(dark, [
    [...wrist, 0.091, bone],
    [1.002, 0.241, 0.83, 0.062],
    [1.086, 0.306, 0.987, 0.045],
    [1.192, 0.292, 1.019, 0.033, claw],
    [1.292, 0.199, 0.944, 0.002, ivory],
  ])
  pose.ray = 0
  pose.joint = 0
}
