import * as T from 'three'
import { scaleGlaze } from './scaleGlaze.ts'

export type DragonMotion = 'rest' | 'walk' | 'fly' | 'call' | 'sleep'
const { PI, sin, cos, sqrt } = Math
const TAU = 2 * PI
const unit = (v: number) => Math.max(0, Math.min(1, v))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = T.MathUtils.smoothstep
const V = T.Vector3
type Point = T.Vector3
type Row = [number, number, number, number, number?, number?]
type Bind = number | [number, number, number]
const ink = 0x0b2430,
  deep = 0x114855,
  jade = 0x24827f,
  pearl = 0x65b5a2
const brass = 0xb27338,
  gold = 0xefbd6d,
  ivory = 0xffe6ad,
  leather = 0x673025
const step = 1.64
export const dragonScale = (growth: number) => 0.235 + 0.765 * unit(growth)
const cadence = (g: number) => 1.04 + 0.54 * (1 - g)
export const dragonWalkSpeed = (growth: number) => step * cadence(unit(growth)) * dragonScale(growth)

/** Rigid plates, flexible skin, sails and tack share one indexed skin. The
 * weights refer to rest positions in metres, with Y up and the snout at +Z. */
class Hide {
  points: number[] = []
  tone: number[] = []
  surface: number[] = []
  uv: number[] = []
  ids: number[] = []
  weights: number[] = []
  triangles: number[] = []
  dye = new T.Color()

  point(p: Point, bind: Bind, tint: number, shade = 1, finish = 0) {
    const n = this.points.length / 3
    this.points.push(p.x, p.y, p.z)
    this.uv.push(p.x * 1.4 + p.z * 0.83, p.y * 1.57 - p.z * 1.2 + p.x * 0.27)
    this.dye.set(tint)
    this.tone.push(this.dye.r * shade, this.dye.g * shade, this.dye.b * shade)
    this.surface.push(finish)
    if (typeof bind === 'number') {
      this.ids.push(bind, 0, 0, 0)
      this.weights.push(1, 0, 0, 0)
    } else {
      this.ids.push(bind[0], bind[1], 0, 0)
      this.weights.push(1 - bind[2], bind[2], 0, 0)
    }
    return n
  }
  quad(a: number, b: number, c: number, d: number) {
    this.triangles.push(a, b, d, b, c, d)
  }
  /** Parallel transport the section axis to keep fluting on the same side of a curved horn. */
  sweep(joint: Bind | ((i: number) => Bind), rows: Row[], tint: number, sides = 8, finish = 0, underside = false) {
    const axis = new V(1, 0, 0)
    const centres = rows.map(([x, y, z]) => new V(x, y, z))
    for (let k = 0; k < rows.length; k++) {
      const row = rows[k],
        centre = centres[k]
      const along = new V().subVectors(centres[k + 1] ?? centre, centres[k - 1] ?? centre).normalize()
      if (Math.abs(axis.dot(along)) > 0.995) axis.set(0, 1, 0)
      axis.addScaledVector(along, -axis.dot(along)).normalize()
      const up = new V().crossVectors(along, axis)
      const id = typeof joint === 'function' ? joint(k) : joint
      for (let j = 0; j < sides; j++) {
        const a = (TAU * j) / sides
        const p = centre
          .clone()
          .addScaledVector(axis, row[3] * cos(a))
          .addScaledVector(up, (row[4] ?? row[3]) * sin(a))
        const under = underside && sin(a) < -0.59
        const hue = under ? (sin(a) < -0.89 ? 0xb47c48 : 0x605447) : (row[5] ?? tint)
        const b = this.point(p, id, hue, 0.91 + 0.1 * sin(a) + 0.05 * cos(4 * a), finish)
        if (k) {
          const n = j + 1 === sides ? b - j : b + 1
          this.quad(b - sides, n - sides, n, b)
        }
      }
    }
  }
  oval(
    bind: Bind,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    l: number,
    color: number,
    finish = 0,
    sides = 10,
  ) {
    const rows: Row[] = []
    for (let i = 0; i <= 6; i++) {
      const f = (Math.PI * i) / 6
      rows.push([x, y, z - l * cos(f), w * sin(f), h * sin(f)])
    }
    this.sweep(bind, rows, color, sides, finish)
  }
  /** A shield has an actual raised keel and a dark lip. Position, two tangent half-axes and relief. */
  scale(bind: Bind, p: Point, u: Point, v: Point, relief: Point, tint: number, worn = false) {
    const d = this.point(p.clone().add(relief), bind, worn ? gold : tint, 1.12, worn ? 1 : 0)
    for (const [x, y, c] of [
      [-0.94, -0.36, 0.62],
      [-0.65, -0.81, 0.49],
      [0.57, -0.81, 0.64],
      [1, -0.28, 0.93],
      [0.74, 0.35, 1.08],
      [0, 1.21, 1.45],
      [-0.76, 0.46, 0.88],
    ]) {
      const at = p
        .clone()
        .addScaledVector(u, x)
        .addScaledVector(v, y)
        .addScaledVector(relief, -0.59 * x * x - 0.27 * Math.max(0, -y))
      this.point(at, bind, worn && y > 0 ? gold : tint, c, worn ? 1 : 0)
    }
    for (let j = 0; j < 7; j++) this.triangles.push(d, d + 1 + j, d + 1 + ((j + 1) % 7))
  }
  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.points, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.tone, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setAttribute('patina', new T.Float32BufferAttribute(this.surface, 1))
    g.setAttribute('skinIndex', new T.Uint8BufferAttribute(this.ids, 4))
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(this.weights, 4))
    g.setIndex(this.triangles)
    g.computeVertexNormals()
    return g
  }
}

function dragonHide() {
  const map = scaleGlaze()
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    map,
    bumpMap: map,
    bumpScale: 0.00062,
    roughness: 0.58,
    metalness: 0.1,
    side: T.DoubleSide,
  })
  // One lighting program for scales, weathered metal and the warm iris.
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'attribute float patina; varying float vPatina;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPatina = patina;')
    shader.fragmentShader =
      'varying float vPatina;\n' +
      shader.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\n roughnessFactor -= .23 * min(vPatina, 1.);',
        )
        .replace(
          '#include <metalnessmap_fragment>',
          '#include <metalnessmap_fragment>\n metalnessFactor += .34 * min(1., vPatina) * step(vPatina, 1.);',
        )
        .replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * max(0., vPatina - 1.);',
        )
  }
  material.customProgramCacheKey = () => 'aerie-scale'
  material.addEventListener('dispose', () => map.dispose())
  return material
}

type Hinge = (name: string, pivot: Point, parent?: number) => number

function carveFace(h: Hide, hinge: Hinge, head: number) {
  const jaw = hinge('Jaw', new V(0, 2.185, 1.83), head)
  // Brow, nose bridge and flared upper lip are one silhouette.
  h.sweep(
    head,
    [
      [0, 2.29, 1.39, 0.06],
      [0, 2.32, 1.54, 0.32, 0.28],
      [0, 2.32, 1.72, 0.402, 0.36],
      [0, 2.3, 1.9, 0.378, 0.31],
      [0, 2.27, 2.06, 0.312, 0.234],
      [0, 2.245, 2.23, 0.258, 0.174],
      [0, 2.224, 2.43, 0.235, 0.157],
      [0, 2.218, 2.55, 0.252, 0.161, deep],
      [0, 2.2, 2.642, 0.176, 0.106, ink],
      [0, 2.19, 2.67, 0],
    ],
    0x246871,
    16,
  )
  h.sweep(
    jaw,
    [
      [0, 2.13, 1.7, 0.1],
      [0, 2.105, 1.86, 0.31, 0.152],
      [0, 2.066, 2.09, 0.256, 0.109],
      [0, 2.039, 2.32, 0.215, 0.085],
      [0, 2.028, 2.517, 0.185, 0.073],
      [0, 2.033, 2.575, 0.134, 0.05],
      [0, 2.052, 2.615, 0],
    ],
    0x568177,
    12,
  )
  h.sweep(
    jaw,
    [
      [0, 2.116, 1.83, 0.133, 0.029],
      [0, 2.132, 2.049, 0.201, 0.068],
      [0, 2.105, 2.272, 0.172, 0.051],
      [0, 2.077, 2.459, 0.124, 0.04],
      [0, 2.073, 2.545, 0],
    ],
    0x691f2c,
    12,
  )
  h.oval(head, 0, 2.138, 2.278, 0.205, 0.048, 0.345, 0x231622)
  const eyes: number[] = [],
    horns: number[] = [],
    ears: number[] = []
  for (const s of [-1, 1]) {
    const eye = hinge('Iris', new V(0.317 * s, 2.33, 2.018), head)
    eyes.push(eye)
    h.oval(head, 0.316 * s, 2.329, 2.016, 0.098, 0.091, 0.143, ink)
    h.oval(eye, 0.344 * s, 2.335, 2.054, 0.081, 0.068, 0.107, 0xff9a0f, 1.94, 14)
    h.sweep(
      eye,
      [
        [0.368 * s, 2.397, 2.09, 0],
        [0.389 * s, 2.369, 2.128, 0.01],
        [0.396 * s, 2.335, 2.138, 0.016],
        [0.389 * s, 2.301, 2.128, 0.009],
        [0.368 * s, 2.271, 2.09, 0],
      ],
      0x180c08,
      7,
      0.38,
    )
    h.oval(eye, 0.384 * s, 2.359, 2.143, 0.009, 0.012, 0.008, 0xfff0cc, 3, 6)
    h.sweep(
      head,
      [
        [0.58 * s, 2.55, 1.47, 0],
        [0.436 * s, 2.53, 1.753, 0.108, 0.085],
        [0.344 * s, 2.449, 1.983, 0.082, 0.062, pearl],
        [0.277 * s, 2.407, 2.171, 0.059, 0.044],
        [0.21 * s, 2.373, 2.236, 0.008],
      ],
      jade,
    )
    h.sweep(
      head,
      [
        [0.413 * s, 2.422, 1.87, 0.008],
        [0.398 * s, 2.412, 2.016, 0.016],
        [0.336 * s, 2.378, 2.134, 0.014],
        [0.267 * s, 2.328, 2.175, 0],
      ],
      gold,
      6,
      1,
    )
    h.sweep(
      head,
      [
        [0.576 * s, 2.16, 1.432, 0.001],
        [0.463 * s, 2.195, 1.717, 0.091, 0.112],
        [0.361 * s, 2.219, 1.92, 0.075, 0.075],
        [0.292 * s, 2.254, 2.113, 0.036, 0.027],
        [0.259 * s, 2.248, 2.207, 0],
      ],
      0x3e9591,
    )
    h.oval(head, 0.158 * s, 2.325, 2.531, 0.067, 0.042, 0.085, 0x346766)
    h.oval(head, 0.174 * s, 2.352, 2.553, 0.04, 0.021, 0.047, 0x081417)
    // The same overlapped shields as the shoulders continue over the brow.
    for (let i = 0; i < 5; i++) {
      const n = new V(0.537 * s, 0.747, 0.353).normalize()
      const x = 0.167 - 0.014 * i
      const p = new V(x * s, [2.645, 2.592, 2.524, 2.452, 2.402][i], 1.764 + 0.119 * i)
      h.scale(
        head,
        p,
        new V(0.073 * s, -0.047, 0),
        new V(0, -0.041, 0.079),
        n.multiplyScalar(0.033),
        i % 2 ? jade : 0x357777,
      )
    }
    h.sweep(
      head,
      [
        [0.155 * s, 2.418, 1.78, 0.089],
        [0.233 * s, 2.509, 1.686, 0.178, 0.169],
        [0.252 * s, 2.547, 1.609, 0.143, 0.137, 0x267274],
        [0.271 * s, 2.568, 1.563, 0.115, 0.109, brass],
      ],
      deep,
      10,
    )
    const horn = hinge('Horn', new V(0.245 * s, 2.524, 1.674), head)
    horns.push(horn)
    const hornRows: Row[] = []
    for (let i = 0; i < 18; i++) {
      const u = i / 17
      const w = 0.138 * (1 - u) ** 0.82 * (1 + 0.1 * sin(i * 2.6))
      hornRows.push([
        s * (0.226 + 0.276 * u + 0.052 * sin(u * PI)),
        2.504 + 0.596 * u + 0.071 * sin(u * TAU),
        1.71 - 0.85 * u,
        w,
        w * 0.9,
        i < 2 ? deep : i === 2 || i === 4 ? brass : i < 8 ? 0x372533 : i < 13 ? 0x9d6943 : i < 16 ? gold : ivory,
      ])
    }
    h.sweep(horn, hornRows, brass, 11, 0.35)
    const ear = hinge('Cheek fan', new V(0.29 * s, 2.31, 1.62), head)
    ears.push(ear)
    h.sweep(
      ear,
      [
        [0.293 * s, 2.34, 1.7, 0.11],
        [0.519 * s, 2.377, 1.51, 0.068, 0.15],
        [0.584 * s, 2.439, 1.385, 0.036, 0.117, brass],
        [0.684 * s, 2.582, 1.179, 0, 0, ivory],
      ],
      deep,
      7,
    )
    for (let j = 0; j < 3; j++) {
      const a = j * 0.095
      h.sweep(
        head,
        [
          [0.32 * s, 2.247 - a, 1.753, 0.098],
          [s * (0.48 - a * 0.46), 2.195 - a, 1.48, 0.062, 0.047, deep],
          [s * (0.616 - a * 0.7), 2.22 - 1.6 * a, 1.19 - a * 0.3, 0, 0, gold],
        ],
        jade,
        6,
      )
    }
    // A dark rake beneath the lip leaves small, uneven gaps between the teeth.
    h.sweep(
      head,
      [
        [0.273 * s, 2.184, 1.862, 0],
        [0.238 * s, 2.158, 2.081, 0.031],
        [0.198 * s, 2.138, 2.233, 0.031],
        [0.169 * s, 2.125, 2.382, 0.03],
        [0.146 * s, 2.107, 2.549, 0],
      ],
      0x20161a,
      6,
    )
    for (let i = 0; i < 8; i++) {
      const z = 2.063 + i * 0.065,
        x = s * (0.218 - i * 0.012)
      const l = i === 5 ? 0.113 : i === 1 ? 0.088 : 0.063 - 0.013 * sin(i * 2.17)
      const base = 2.155 - i * 0.006
      h.sweep(
        head,
        [
          [x, base + 0.029, z, 0.013],
          [x, base - 0.009, z, 0.021, 0.021, 0xd2ae83],
          [x * 0.979, base - 0.033, z - 0.002, 0.016],
          [x * 0.883, base - l, z - 0.026, 0, 0, ivory],
        ],
        ivory,
        6,
      )
      if (i % 2 === 0)
        h.sweep(
          jaw,
          [
            [x * 0.696, base - 0.109, z + 0.026, 0.016],
            [x * 0.824, base - 0.047, z + 0.03, 0.016],
            [x * 0.819, base + 0.022, z + 0.034, 0, 0, ivory],
          ],
          0xe3bd83,
          6,
        )
    }
    h.sweep(
      jaw,
      [
        [0.114 * s, 1.999, 2.33, 0.041],
        [0.118 * s, 1.903, 2.264, 0.028],
        [0.14 * s, 1.871, 2.133, 0],
      ],
      brass,
      7,
    )
  }
  h.sweep(
    head,
    [
      [0, 2.59, 1.537, 0],
      [0, 2.647, 1.714, 0.139, 0.064],
      [0, 2.63, 1.851, 0.117, 0.052],
      [0, 2.541, 2.027, 0.067, 0.039, gold],
      [0, 2.455, 2.184, 0.033, 0.026],
      [0, 2.391, 2.283, 0],
    ],
    0xc78c44,
    9,
    1,
  )
  return { jaw, eyes, horns, ears }
}

/** One continuous loft from the tail tip up into the skull. The next layers
 * share the exact same section frames so the plates follow the bending spine. */
function carveSpine(h: Hide, hinge: Hinge) {
  const body = hinge('Sternum', new V(0, 1.34, 0))
  const chest = hinge('Lungs', new V(0, 1.36, 0.33), body)
  const necks = [
    [1.43, 0.68],
    [1.68, 1.015],
    [1.925, 1.228],
    [2.124, 1.406],
  ]
  const neck: number[] = []
  for (const [y, z] of necks) neck.push(hinge('Neck', new V(0, y, z), neck.at(-1) ?? chest))
  const head = hinge('Brow', new V(0, 2.273, 1.643), neck[3])
  const profile: Row[] = []
  const tail: number[] = []
  const segments = 12
  for (let i = 0; i < segments; i++) {
    const u = i / segments
    const z = -0.843 - 2.835 * u,
      y = 1.373 - 0.588 * u - 0.29 * sin(u * PI)
    tail.push(hinge('Tail ' + (i + 1), new V(0, y, z), tail.at(-1) ?? body))
    const r = 0.042 + 0.323 * (1 - u) ** 1.37
    profile.unshift([0, y, z, r, r * 0.995, i % 3 === 0 ? 0x316b6d : deep])
  }
  profile.push(
    [0, 1.326, -0.61, 0.473, 0.431],
    [0, 1.312, -0.354, 0.486, 0.463],
    [0, 1.312, -0.12, 0.484, 0.485],
    [0, 1.32, 0.132, 0.525, 0.539],
    [0, 1.364, 0.363, 0.574, 0.588],
    [0, 1.436, 0.626, 0.572, 0.592],
    [0, 1.55, 0.832, 0.524, 0.574],
    [0, 1.676, 1.025, 0.445, 0.501],
    [0, 1.832, 1.16, 0.396, 0.445],
    [0, 1.966, 1.261, 0.343, 0.383],
    [0, 2.073, 1.355, 0.31, 0.324],
    [0, 2.169, 1.481, 0.277, 0.29],
    [0, 2.271, 1.641, 0.259, 0.26],
    [0, 2.32, 1.745, 0.165, 0.135],
  )
  const binds: Bind[] = [
    ...tail.slice().reverse(),
    body,
    body,
    body,
    [body, chest, 0.5],
    chest,
    neck[0],
    [neck[0], neck[1], 0.5],
    neck[1],
    [neck[1], neck[2], 0.54],
    neck[2],
    neck[3],
    [neck[3], head, 0.46],
    head,
    head,
  ]
  h.sweep((i) => binds[i], profile, 0x184f58, 16, 0, true)
  const axis = new V(1, 0, 0)
  for (let i = 1; i < profile.length - 2; i++) {
    const row = profile[i],
      prev = profile[i - 1],
      next = profile[i + 1]
    const path = new V(0, next[1] - prev[1], next[2] - prev[2]).normalize()
    const Y = new V().crossVectors(path, axis)
    const p = new V(0, row[1], row[2])
    const r = row[3],
      f = row[4] ?? r,
      id = binds[i]
    const tangent = Math.hypot(next[2] - prev[2], next[1] - prev[1]) * 0.5
    const n = i < 5 ? 4 : i < 10 ? 6 : 10
    // Each second rank slips half a tile sideways, carrying the amber line
    // of the egg through the shoulders to the last few plates of the tail.
    for (let j = 0; j <= n; j++) {
      const t = (j / n - 0.5) * 3.94 + (((i % 2) - 0.5) * 1.38) / n
      const normal = axis.clone().multiplyScalar(sin(t)).addScaledVector(Y, cos(t))
      const here = p
        .clone()
        .addScaledVector(axis, sin(t) * (r + 0.008))
        .addScaledVector(Y, cos(t) * (f + 0.008))
      const width = axis
        .clone()
        .multiplyScalar(cos(t))
        .addScaledVector(Y, -sin(t))
        .multiplyScalar((r * 2.35) / n)
      const length = path.clone().multiplyScalar(-tangent * 0.804)
      const ht = 0.015 + r * 0.061
      const worn = Math.abs(Math.abs(t) - 1.51 - 0.276 * sin(i * 0.86)) < 0.167 && i % 4 !== 1
      const tint = worn
        ? brass
        : cos(t) < 0.05
          ? 0x327070
          : (i * 17 + j * 3) % 9 === 2
            ? pearl
            : cos(t) > 0.8
              ? 0x278482
              : sin(j * 3.4 + i * 12.7) > 0.24
                ? 0x3c878a
                : 0x226578
      h.scale(id, here, width, length, normal.multiplyScalar(ht), tint, worn)
    }
    const under = p.clone().addScaledVector(Y, -f - 0.004)
    h.scale(
      id,
      under,
      axis.clone().multiplyScalar(0.56 * r),
      path.clone().multiplyScalar(-tangent * 0.82),
      Y.clone().multiplyScalar(-0.035 - r * 0.036),
      i % 3 === 0 ? 0xb6743a : 0xc5935a,
      i % 5 === 3,
    )
    // Keep the seat and the small of the rider's back free of spikes.
    if (i > 10 && i < 18) continue
    const crest = p.clone().addScaledVector(Y, f * 0.91)
    const length = (0.011 + r * 0.77) * (i % 2 === 0 ? 0.97 : 0.74)
    const point = crest
      .clone()
      .addScaledVector(path, -length * 0.85)
      .addScaledVector(Y, length)
    const ridge = crest.clone().lerp(point, 0.5)
    h.sweep(
      id,
      [
        [0, crest.y, crest.z, r * 0.242, r * 0.385, deep],
        [0, ridge.y + 0.035, ridge.z + 0.036, r * 0.125, r * 0.202, brass],
        [0, point.y, point.z, 0, 0, gold],
      ],
      gold,
      7,
    )
  }
  for (const s of [-1, 1]) {
    h.sweep(
      tail.at(-1)!,
      [
        [0.006 * s, 0.791, -3.393, 0.036],
        [0.082 * s, 0.782, -3.557, 0.079, 0.047, pearl],
        [0.121 * s, 0.817, -3.683, 0.072, 0.052, brass],
        [0.006 * s, 0.923, -3.96, 0, 0, gold],
      ],
      jade,
      7,
    )
  }
  return { body, chest, neck, head, tail }
}

function tack(h: Hide, hinge: Hinge, body: number) {
  const rig = hinge('Saddlecloth', new V(0, 1.74, -0.133), body)
  for (const sign of [-1, 1]) {
    const z = -0.14 + 0.197 * sign
    const rows: Row[] = []
    for (let j = 0; j <= 22; j++) {
      const a = (TAU * j) / 22
      rows.push([0.533 * sin(a), 1.324 + 0.515 * cos(a), z, 0.024, 0.044, j % 4 ? leather : 0x976143])
    }
    h.sweep(rig, rows, leather, 6)
  }
  h.oval(rig, 0, 1.79, -0.14, 0.42, 0.099, 0.465, 0x462728)
  h.oval(rig, 0, 1.843, -0.145, 0.346, 0.081, 0.397, 0x945039)
  const trim: Row[] = []
  for (let j = 0; j <= 32; j++) {
    const a = (TAU * j) / 32
    trim.push([0.313 * sin(a), 1.869, -0.145 + 0.347 * cos(a), 0.011, 0.011, j % 4 ? brass : gold])
  }
  h.sweep(rig, trim, brass, 5, 1)
  for (const side of [-1, 1]) {
    const a = side
    h.sweep(
      rig,
      [
        [a * 0.16, 1.81, -0.446, 0.122],
        [a * 0.31, 1.79, -0.39, 0.103],
        [a * 0.453, 1.539, -0.27, 0.064, 0.21],
        [a * 0.506, 1.339, -0.21, 0.059, 0.216],
        [a * 0.483, 1.204, -0.226, 0.022, 0.122, brass],
      ],
      leather,
      7,
    )
    h.oval(rig, a * 0.551, 1.382, -0.181, 0.037, 0.103, 0.106, brass, 1, 8)
    h.oval(rig, a * 0.574, 1.382, -0.181, 0.03, 0.067, 0.067, jade, 0.8, 8)
    const loop: Row[] = []
    for (let j = 0; j <= 12; j++) {
      const a = (TAU * j) / 12
      loop.push([side * 0.524, 1.115 + 0.12 * cos(a), -0.206 + 0.108 * sin(a), 0.021, 0.02, j % 4 ? brass : gold])
    }
    h.sweep(rig, loop, brass, 6, 1)
    const z = -0.14 + side * 0.31
    h.sweep(
      rig,
      [
        [-0.298, 1.81, z, 0.031],
        [-0.182, 1.953, z, 0.052],
        [0, 1.987, z, 0.073, 0.064, brass],
        [0.182, 1.953, z, 0.052],
        [0.298, 1.81, z, 0.031],
      ],
      leather,
    )
  }
  return rig
}

function spurs(h: Hide, bind: number, anchor: Point, end: Point, r: number, side: number) {
  for (let j = 0; j < 3; j++) {
    const p = anchor.clone().lerp(end, 0.21 + j * 0.215)
    p.x += r * side * (0.91 - 0.093 * j)
    h.scale(
      bind,
      p,
      new V(0, 0, r * 0.73),
      new V(0, -r * 0.92, 0),
      new V(side * r * 0.24, 0, 0),
      j === 0 ? 0x5ea299 : j === 1 ? jade : brass,
      j === 2,
    )
  }
}
function clasp(h: Hide, bind: number, a: Point, b: Point, r: number, thickness: number) {
  const p = a.clone().lerp(b, 0.62)
  const q = a.clone().lerp(b, 0.69)
  const u = a.clone().lerp(b, 0.726)
  h.sweep(
    bind,
    [
      [p.x, p.y, p.z, r, thickness, brass],
      [q.x, q.y, q.z, r * 1.03, thickness * 1.03, gold],
      [u.x, u.y, u.z, r, thickness, brass],
    ],
    gold,
    8,
    0.95,
  )
}

type Link = (name: string, a: Point, b: Point) => { id: number; move: (a: Point, b: Point) => void }
function makeLeg(h: Hide, link: Link, hinge: Hinge, side: number, fore: boolean) {
  const shoulder = new V((fore ? 0.465 : 0.437) * side, fore ? 1.4 : 1.324, fore ? 0.592 : -0.688)
  const elbow = new V(side * 0.603, fore ? 0.778 : 0.762, fore ? 0.315 : -0.323)
  const wrist = new V(side * 0.61, fore ? 0.318 : 0.458, fore ? 0.804 : -0.987)
  const toe = new V(side * 0.617, 0.125, fore ? 0.867 : -0.752)
  const upper = link(fore ? 'Arm' : 'Thigh', shoulder, elbow)
  const lower = link(fore ? 'Forearm' : 'Shin', elbow, wrist)
  const ankle = link('Hock', wrist, toe)
  const foot = hinge(fore ? 'Forepaw' : 'Hind paw', toe)
  function muscle(j: number, from: Point, to: Point, r: number) {
    const rows: Row[] = []
    for (const [k, size, col] of [
      [-0.27, 0.01, deep],
      [-0.174, 0.72, deep],
      [0.099, 1, jade],
      [0.345, 0.941, 0x21666b],
      [0.64, 0.701, deep],
      [0.89, 0.519, deep],
      [1, 0.54, 0x276969],
      [1.16, 0.08, ink],
    ]) {
      const p = from.clone().lerp(to, k)
      rows.push([p.x, p.y, p.z, r * size, 1.143 * r * size, col])
    }
    h.sweep(j, rows, deep, 9)
  }
  const thick = fore ? 0.235 : 0.302
  muscle(upper.id, shoulder, elbow, thick)
  muscle(lower.id, elbow, wrist, fore ? 0.152 : 0.164)
  muscle(ankle.id, wrist, toe, 0.107)
  spurs(h, upper.id, shoulder, elbow, thick, side)
  clasp(h, lower.id, elbow, wrist, 0.117, 0.127)
  h.oval(foot, toe.x, 0.146, toe.z + 0.019, 0.171, 0.128, 0.213, 0x195761, 0, 10)
  h.oval(foot, toe.x, 0.212, toe.z - 0.009, 0.109, 0.118, 0.112, 0x236263, 0, 8)
  for (let i = -1; i < 2; i++) {
    const x = toe.x + i * 0.105,
      z = toe.z + 0.193 - Math.abs(i) * 0.047
    h.sweep(
      foot,
      [
        [x, 0.117, z - 0.153, 0.026],
        [x, 0.113, z - 0.063, 0.077, 0.087],
        [x, 0.104, z + 0.011, 0.074, 0.082, 0x337675],
        [x + i * 0.011, 0.102, z + 0.061, 0.067, 0.072, 0x164550],
        [x + i * 0.014, 0.107, z + 0.098, 0.053, 0.054, ink],
        [x + i * 0.014, 0.104, z + 0.125, 0.027, 0.039],
      ],
      0x276a68,
      8,
    )
    h.sweep(
      foot,
      [
        [x + i * 0.011, 0.106, z + 0.041, 0.038],
        [x + i * 0.013, 0.105, z + 0.095, 0.049, 0.045, 0x996844],
        [x + i * 0.022, 0.106, z + 0.143, 0.039, 0.037, 0xdfb472],
        [x + i * 0.033, 0.07, z + 0.195, 0.019, 0.023, gold],
        [x + 0.037 * i, 0.011, z + 0.223, 0, 0, ivory],
      ],
      brass,
      7,
    )
  }
  const len = shoulder.distanceTo(elbow),
    reach = elbow.distanceTo(wrist)
  const A = new V(),
    B = new V(),
    C = new V(),
    D = new V(),
    axis = new V(),
    pole = new V()
  const offset = new V().subVectors(wrist, toe)
  const base = new V(0, 1.34, 0)
  const local = shoulder.clone().sub(base)
  // Hind knees point forwards, fore elbows back. The planted portion is a
  // straight, constant-speed path relative to the translating body.
  return (t: number, walk: boolean, sleep: boolean, fly: boolean, body: T.Bone, bones: T.Bone[]) => {
    const f = T.MathUtils.euclideanModulo(t + (fore ? 0.22 : 0) + (side === 1 ? 0.5 : 0), 1)
    const stance = 0.631,
      u = unit((f - stance) / (1 - stance))
    const reachZ = step * (0.5 * stance - f + 0.5 - 0.5 * cos(u * PI))
    const lift = sin(u * PI) ** 2
    D.copy(toe)
    if (walk) {
      D.z += reachZ
      D.y += 0.248 * lift
      D.x += side * 0.062 * lift
    } else if (fly) {
      D.y += 0.74 + 0.057 * sin(TAU * t + side)
      D.z -= fore ? 0.636 : 0.956
      D.x -= side * 0.134
    } else if (sleep) {
      D.z += fore ? 0.399 : -0.235
      D.x += side * 0.092
    }
    C.copy(D).add(offset)
    if (fly) C.z += 0.33
    if (sleep) C.y -= 0.049
    A.copy(local).applyQuaternion(body.quaternion).add(body.position)
    axis.subVectors(C, A)
    const distance = Math.max(0.001, axis.length())
    axis.multiplyScalar(1 / distance)
    const straight = (len * len + distance * distance - reach * reach) / (2 * distance)
    pole.set(side * (sleep ? 0.76 : 0.17), 0, fore ? -1 : 1)
    pole.addScaledVector(axis, -pole.dot(axis)).normalize()
    B.copy(A)
      .addScaledVector(axis, straight)
      .addScaledVector(pole, sqrt(Math.max(0.0001, len * len - straight * straight)))
    upper.move(A, B)
    lower.move(B, C)
    ankle.move(C, D)
    const paw = bones[foot]
    paw.position.copy(D)
    paw.rotation.set(fly ? 0.87 : walk ? 0.44 * sin(u * TAU) * lift : 0, side * (sleep ? 0.44 : 0.095), 0)
  }
}

/** Shoulder, elbow and wrist establish the leading edge. The fingers lag the
 * wrist in succession. A shared pair of weights joins each scallop to its spars. */
function makeWing(h: Hide, link: Link, s: number) {
  const shoulder = new V(0.386 * s, 1.614, 0.486)
  const elbow = new V(1.34 * s, 1.783, -0.148)
  const wrist = new V(2.078 * s, 1.899, 0.553)
  const arm = link('Wing arm', shoulder, elbow)
  const wristLink = link('Wing wrist', elbow, wrist)
  const fingers = [
    new V(3.964 * s, 1.684, -0.25),
    new V(3.614 * s, 1.483, -1.244),
    new V(2.831 * s, 1.369, -1.985),
    new V(1.876 * s, 1.262, -2.173),
    new V(0.973 * s, 1.192, -1.93),
    new V(0.282 * s, 1.316, -0.897),
    shoulder,
  ]
  const folded = [
    new V(0.846 * s, 2.214, -1.876),
    new V(1.019 * s, 1.941, -2.055),
    new V(1.146 * s, 1.618, -2.018),
    new V(1.116 * s, 1.286, -1.781),
    new V(0.896 * s, 1.091, -1.476),
    new V(0.315 * s, 1.309, -0.922),
    shoulder,
  ]
  const ribs = fingers.map((tip) => link('Wing finger', wrist, tip))
  function spar(id: number, a: Point, b: Point, width: number, talon: boolean) {
    const rows: Row[] = []
    for (const [t, r, c] of [
      [-0.019, 0.014, ink],
      [0, 1.221, jade],
      [0.14, 0.988, deep],
      [0.51, 0.674, 0x296e73],
      [0.824, 0.513, ink],
      [0.98, talon ? 0.32 : 0.76, talon ? brass : jade],
      [1.028, 0.01, talon ? gold : pearl],
    ]) {
      const p = a.clone().lerp(b, t)
      rows.push([p.x, p.y, p.z, width * r, width * r * 0.923, c])
    }
    h.sweep(id, rows, deep, 7)
  }
  spar(arm.id, shoulder, elbow, 0.139, false)
  spar(wristLink.id, elbow, wrist, 0.106, false)
  clasp(h, wristLink.id, elbow, wrist, 0.08, 0.08)
  h.oval(wristLink.id, elbow.x, elbow.y, elbow.z, 0.121, 0.133, 0.123, deep, 0, 8)
  h.oval(wristLink.id, wrist.x, wrist.y, wrist.z, 0.128, 0.142, 0.124, 0x246e6f, 0, 8)
  h.sweep(
    wristLink.id,
    [
      [wrist.x, wrist.y, wrist.z, 0.088],
      [2.133 * s, 1.99, 0.733, 0.045, 0.045, brass],
      [2.12 * s, 2.021, 0.858, 0, 0, ivory],
    ],
    deep,
    7,
  )
  for (let i = 0; i < 5; i++) spar(ribs[i].id, wrist, fingers[i], i === 0 ? 0.092 : 0.051, true)
  const rows = 13,
    cols = 10
  for (let j = 0; j < fingers.length - 1; j++) {
    const f = fingers[j],
      next = fingers[j + 1]
    for (let i = 0; i <= rows; i++) {
      const u = i / rows
      for (let k = 0; k <= cols; k++) {
        const v = k / cols
        const belly = sin(PI * v)
        const r = u * (1 - 0.141 * belly * u ** 3)
        const p = f
          .clone()
          .lerp(next, v)
          .lerp(wrist, 1 - r)
        const fold = sin(v * TAU * (j === 5 ? 1 : 2)) * 0.014
        p.y += (0.112 * belly + fold) * sin(PI * u) - 0.046 * belly * u
        // Veins stay in the membrane on both sides through the full stroke.
        const stria = 0.61 + 0.17 * sin(16 * u + 9 * v + j * 0.71) + 0.11 * sin(26 * v - 6 * u)
        const vein = k + 0.43 * sin(5 * u + j * 1.35) + 0.47 * sin(11 * u + 9 * v)
        const thread =
          ((Math.abs(vein - 3) < 0.66 && i >= 5) || (Math.abs(vein - 7) < 0.61 && i >= 3)) && i < rows - 1
        const rim = i === rows || k === 0 || k === cols
        const band = i === rows - 1 && j < 5
        const tint = rim
          ? 0x301f2a
          : band
            ? 0xb27540
            : thread
              ? 0xc88045
              : i < 4
                ? 0x522536
                : i < 10
                  ? 0xa44935
                  : 0x682f32
        const shine = (0.61 + 0.56 * belly + 0.49 * stria) * (0.42 + 0.64 * sin(PI * u))
        const addr = h.point(p, [ribs[j].id, ribs[j + 1].id, v], tint, shine, rim ? 0 : 1.28)
        if (i && k) h.quad(addr - cols - 2, addr - cols - 1, addr, addr - 1)
      }
    }
  }
  const a = new V(),
    b = new V(),
    c = new V(),
    d = new V()
  const origin = new V(0, 1.34, 0)
  const carried = (p: Point, body: T.Bone) => p.sub(origin).applyQuaternion(body.quaternion).add(body.position)
  return (angle: number, time: number, body: T.Bone, fly: boolean, call: number, sleep: boolean, g: number) => {
    const span = 0.831 + 0.169 * g,
      half = angle - 0.045 * s
    const stretch = fly ? 0.91 + 0.09 * cos(half - 0.28) : 0.08 + 0.068 * call
    const flutter = sin(2.14 * time + s * 0.79)
    a.copy(shoulder)
    b.set(
      mix(0.969, 1.322, stretch) * s,
      fly ? 1.782 + 0.489 * sin(half) : 1.966 + 0.037 * flutter + 0.09 * call,
      fly ? -0.148 - 0.079 * cos(half) : -0.31,
    )
    c.set(
      mix(0.761, 2.079, stretch) * s,
      fly ? 1.953 + 0.972 * sin(half - 0.34) : 2.459 + 0.032 * flutter + 0.176 * call - (sleep ? 0.417 : 0),
      fly ? 0.556 + 0.227 * cos(half - 0.51) : 0.156 + 0.036 * flutter,
    )
    if (sleep) b.y -= 0.162
    b.lerp(shoulder, (1 - span) * 0.45)
    c.lerp(shoulder, (1 - span) * 0.56)
    arm.move(carried(a, body), carried(b, body))
    wristLink.move(b, carried(c, body))
    for (let i = 0; i < ribs.length; i++) {
      if (i === 6) d.copy(a)
      else {
        d.copy(folded[i]).lerp(fingers[i], fly ? 1 : call * 0.09)
        if (fly && i < 5) {
          const wave = half - 0.698 - 0.112 * i
          const length = (4.63 - i) / 4.63
          d.x *= 0.976 - 0.158 * sin(wave) ** 2 * (0.49 + 0.51 * length)
          d.y += (1.86 * length + 0.18) * sin(wave)
          d.z -= 0.352 * length * cos(wave)
        } else if (i < 5) {
          d.y += 0.037 * flutter + 0.163 * call - (sleep ? 0.296 : 0)
          d.x += s * 0.019 * sin(time * 1.6 - 0.42 * i)
        }
        d.lerp(shoulder, (1 - span) * (i >= 5 ? 0 : 1))
        carried(d, body)
      }
      ribs[i].move(c, d)
    }
  }
}

/** World placement and flight altitude belong to the caller. Pose is a pure
 * sample of the clock. Skipping frames, pausing and replaying do not drift. */
export function createDragonBody() {
  const root = new T.Group()
  root.name = 'Socotra · amber tide'
  const frame = new T.Group()
  root.add(frame)
  const h = new Hide()
  const bones: T.Bone[] = [],
    rest: Point[] = []
  const hinge: Hinge = (name, pivot, parent) => {
    const bone = new T.Bone()
    bone.name = name
    bone.position.copy(pivot)
    if (parent !== undefined) {
      bones[parent].add(bone)
      bone.position.sub(rest[parent])
    } else frame.add(bone)
    rest.push(pivot)
    return bones.push(bone) - 1
  }
  const link: Link = (name, a, b) => {
    const id = hinge(name, a)
    const bone = bones[id],
      heading = new V().subVectors(b, a)
    const length = heading.length()
    heading.normalize()
    const forward = new V()
    return {
      id,
      move: (from, to) => {
        bone.position.copy(from)
        const reach = forward.subVectors(to, from).length()
        bone.quaternion.setFromUnitVectors(heading, forward.normalize())
        bone.scale.setScalar(reach / length)
      },
    }
  }
  const { body, chest, neck, head, tail } = carveSpine(h, hinge)
  const { jaw, eyes, horns, ears } = carveFace(h, hinge, head)
  const seat = tack(h, hinge, body)
  const saddle = new T.Object3D()
  saddle.name = 'Rider'
  saddle.position.set(0, 0.596, -0.14)
  bones[body].add(saddle)
  const muzzle = new T.Object3D()
  muzzle.position.set(0, -.12, .91)
  bones[head].add(muzzle)
  const legs = [
    makeLeg(h, link, hinge, -1, true),
    makeLeg(h, link, hinge, 1, true),
    makeLeg(h, link, hinge, -1, false),
    makeLeg(h, link, hinge, 1, false),
  ]
  const wings = [makeWing(h, link, -1), makeWing(h, link, 1)]
  const mesh = new T.SkinnedMesh(h.geometry(), dragonHide())
  mesh.name = 'Amber tide · scales and sails'
  mesh.castShadow = mesh.receiveShadow = true
  // Skinned bounds computed at a folded wing pose miss the tip on take-off.
  mesh.boundingSphere = new T.Sphere(new V(0, 1.52, -0.37), 4.76)
  frame.add(mesh)
  frame.updateMatrixWorld(true)
  const skeleton = new T.Skeleton(bones)
  mesh.bind(skeleton)
  const torso = bones[body]
  const pose = (time: number, growth: number, motion: DragonMotion, phase = 0) => {
    const g = unit(growth)
    frame.scale.setScalar(dragonScale(g))
    const fly = motion === 'fly',
      walk = motion === 'walk',
      sleep = motion === 'sleep'
    const t = time + phase / TAU
    const breath = sin(t * (sleep ? 1.58 : 2.16) + 0.31 * sin(0.47 * t))
    const stride = time * cadence(g) + phase / TAU
    const clock = TAU * stride
    const flap = time * TAU * (1.189 + 0.686 * (1 - g)) + phase
    const call = motion === 'call' ? (0.5 - 0.5 * cos(t * 4.27)) ** 2 : 0
    const sway = walk ? 0.051 * sin(clock + 0.23) : fly ? 0.034 * sin(0.8 * t) : 0
    const rise = walk
      ? 0.029 * sin(2 * clock - 0.81)
      : fly
        ? 0.128 * sin(flap - 0.18)
        : sleep
          ? -0.574
          : 0.072 * call
    torso.position.set(sway, 1.34 + rise + (fly ? 0.016 : 0.024) * breath, 0)
    torso.rotation.set(
      fly ? 0.052 * cos(flap) : sleep ? 0.038 : walk ? 0.032 * cos(2 * clock) : -0.062 * call,
      walk ? 0.054 * cos(clock - 0.25) : 0,
      walk ? 0.046 * sin(clock + 0.83) : fly ? 0.042 * sin(t * 1.22) : 0,
    )
    bones[chest].scale.set(1 + 0.024 * breath, 1 + 0.027 * breath + 0.014 * call, 1)
    bones[seat].scale.setScalar(0.0001 + 0.9999 * smooth(g, 0.781, 0.95))
    const interest = sin(0.919 * t) * 0.144 + sin(2.053 * t) * 0.059
    const lower = sleep ? 1.29 : fly ? 0.491 : -0.238 * call + 0.024 * breath
    for (let i = 0; i < neck.length; i++) {
      const k = bones[neck[i]]
      k.rotation.set(
        lower * 0.25 + (walk ? 0.026 * sin(clock * 2 - 0.36 * i) : fly ? 0.026 * sin(flap - 0.33 * i) : 0),
        sleep ? 0.239 : interest * 0.155,
        sleep ? 0.054 : 0,
      )
    }
    bones[head].rotation.set(
      sleep ? -0.806 : fly ? -0.352 + 0.078 * cos(flap - 0.6) : 0.038 - 0.084 * call - 0.034 * breath,
      sleep ? 0.595 : interest * 0.91,
      sleep ? -0.246 : 0.092 * sin(t * 0.71) - 0.087 * call,
    )
    bones[head].scale.setScalar(1 + 0.22 * (1 - g))
    const blink = sleep ? 0 : 1 - smooth(cos(0.94 + 1.458 * t + 0.8 * sin(0.41 * t)), 0.991, 1)
    for (let i = 0; i < 2; i++) {
      const s = i === 0 ? -1 : 1
      bones[eyes[i]].scale.set(1 + 0.091 * (1 - g), 0.017 + (1 + 0.188 * (1 - g)) * blink, 1 + 0.134 * (1 - g))
      bones[ears[i]].rotation.set(
        0.13 * sin(2.3 * t + s) - 0.27 * call,
        s * 0.11 * interest,
        0.082 * sin(1.72 * t + s),
      )
      bones[horns[i]].scale.setScalar(0.38 + 0.62 * g)
    }
    bones[jaw].rotation.x = (sleep ? -0.011 : 0.048 + 0.024 * breath) + call * 0.65
    for (let i = 0; i < tail.length; i++) {
      const k = bones[tail[i]]
      const u = i / tail.length
      k.rotation.y = sleep
        ? 0.227
        : walk
          ? 0.072 * sin(clock - 0.448 * i)
          : 0.054 * sin(t * 1.74 - 0.308 * i) + 0.051 * sin(t * 0.701 - 0.154 * i)
      k.rotation.x = fly
        ? 0.061 * sin(flap - 0.314 * i) - 0.013
        : sleep
          ? 0.064 - 0.026 * u
          : 0.018 * sin(1.55 * t - 0.34 * i) - 0.002
    }
    for (const leg of legs) leg(stride, walk, sleep, fly, torso, bones)
    for (const wing of wings) wing(flap, t, torso, fly, call, sleep, g)
  }
  pose(0, 0, 'rest')
  return {
    root,
    pose,
    saddle,
    muzzle,
    openJaw(amount: number) { bones[jaw].rotation.x += .44 * unit(amount) },
    dispose() {
      root.removeFromParent()
      skeleton.dispose()
      mesh.geometry.dispose()
      mesh.material.dispose()
    },
  }
}
