import * as T from 'three'
import { BRIDGES, BROOK, MILL, deckWidth } from './campBrook.ts'
import { Surface } from './fittings.ts'

const { PI, sin, cos } = Math
const iron = 0x26323b,
  slate = 0x31464b,
  brass = 0xd5a052,
  cream = 0xffedc9,
  orange = 0xf55113
const teak = 0x976440,
  rail = 0x5b3928,
  trim = 0x3c2422,
  ink = 0x10232d,
  jade = 0x168486
const piers = BRIDGES[0] - deckWidth(BRIDGES[0]) / 2 - 0.44
const shelf = MILL.z - 0.695,
  top = 0.537
const both = [-1, 1]

// Every coordinate is west of the existing bridge rail. The apron projects
// over the water, leaving the footpath behind it and the baskets in place.
function bench(p: Surface, peg: T.BufferGeometry, stage: number) {
  const count = stage < 3 ? 1 : stage < 5 ? 2 : 3
  const gap = 0.808
  for (let i = 0; i < count; i++) {
    const x = piers - (i + 0.5) * gap
    for (let j = -1; j <= 1; j++)
      p.box([0x865330, 0xb87e4c, teak][j + 1], x, top - 0.026, shelf + j * 0.132, gap - 0.006, 0.052, 0.125)
    for (const sign of both) p.box(rail, x, top - 0.079, shelf + 0.15 * sign, gap - 0.005, 0.059, 0.069)
    p.box(0x485157, x, 0.261, shelf - 0.091, 0.736, 0.245, 0.18)
    p.box(rail, x, 0.282, shelf - 0.018, 0.726, 0.046, 0.048)
    for (const end of both) {
      p.box(brass, x + 0.297 * end, top - 0.08, shelf + 0.187, 0.042, 0.071, 0.02)
      p.box(teak, x + 0.22 * end, 0.299, shelf + 0.092, 0.062, 0.36, 0.069, 0.61)
    }
  }
  for (let i = 0; i <= count; i++) {
    const x = piers - i * gap + (i === 0 ? -0.042 : i === count ? 0.042 : 0)
    for (const sign of both) {
      p.piece(peg, rail, x, 0.183, shelf + sign * 0.143, 0.083, 0.583, 0.083)
      p.piece(peg, brass, x, 0.24, shelf + sign * 0.143, 0.092, 0.03, 0.092)
      p.piece(peg, iron, x, top + 0.001, shelf + sign * 0.143, 0.05, 0.009, 0.05)
    }
  }
  // Mooring bitt and two turns of line, waiting for the last crossing.
  p.piece(peg, iron, 0.38, 0.187, -3.846, 0.104, 0.57, 0.104)
  for (let i = 0; i < 2; i++) p.piece(peg, 0xd39856, 0.38, 0.337 + i * 0.039, -3.846, 0.134, 0.034, 0.134)
  p.piece(peg, brass, 0.38, 0.46, -3.846, 0.149, 0.036, 0.149)
}

function passengers(p: Surface, lit: Surface, count: number) {
  const peg = new T.CylinderGeometry(0.5, 0.5, 1, 6)
  const drum = new T.CylinderGeometry(0.5, 0.5, 1, 9)
  const taper = new T.CylinderGeometry(0.29, 0.5, 1, 8)
  const round = new T.SphereGeometry(0.5, 7, 4)
  const hoop = new T.TorusGeometry(0.426, 0.073, 4, 10)
  const z = shelf
  bench(p, peg, count)

  // Eilidh's route still lies open under the compass. A brass weight
  // holds one corner, the far end of the chart rolls back on itself.
  const cx = 0.193,
    cz = z + 0.051
  p.box(0xcaac75, cx, top + 0.011, z + 0.011, 0.425, 0.019, 0.307, 0, 0, 0.151)
  p.box(cream, cx + 0.008, top + 0.023, z + 0.015, 0.392, 0.012, 0.293, 0, 0, 0.128)
  p.piece(drum, 0xf5dfaa, cx + 0.19, top + 0.044, z - 0.009, 0.042, 0.3, 0.042, PI / 2, 0, 0.128)
  p.piece(peg, brass, cx - 0.171, top + 0.046, z - 0.093, 0.054, 0.039, 0.054)
  p.piece(drum, trim, cx, top + 0.047, cz, 0.27, 0.046, 0.27)
  p.piece(drum, brass, cx, top + 0.077, cz, 0.282, 0.039, 0.282)
  p.piece(drum, 0x125255, cx, top + 0.099, cz, 0.232, 0.01, 0.232)
  for (let i = 0; i < 8; i++) {
    const a = (PI * i) / 4
    p.box(cream, cx + 0.09 * sin(a), top + 0.109, cz + 0.09 * cos(a), 0.014, 0.011, 0.036, 0, 0, a)
  }
  p.box(cream, cx - 0.02, top + 0.118, cz + 0.043, 0.035, 0.017, 0.106, 0, 0, -0.415)
  p.box(0xe84024, cx + 0.02, top + 0.118, cz - 0.043, 0.05, 0.017, 0.106, 0, 0, -0.415)
  p.piece(peg, brass, cx, top + 0.13, cz, 0.043, 0.021, 0.043)

  if (count < 2) return
  // Cem's lamp is tucked behind his mother's chart. One milk tooth.
  const x = -0.063,
    lamp = z - 0.083
  p.piece(drum, ink, x, top + 0.055, lamp, 0.208, 0.108, 0.208)
  lit.piece(drum, 0xffcf6e, x, top + 0.197, lamp, 0.142, 0.209, 0.142)
  for (const sign of both) p.box(brass, x + sign * 0.083, top + 0.193, lamp, 0.024, 0.223, 0.026)
  p.piece(taper, 0xad6d2c, x, top + 0.336, lamp, 0.211, 0.098, 0.211)
  p.piece(peg, iron, x, top + 0.386, lamp, 0.124, 0.041, 0.124)
  p.piece(hoop, iron, x, top + 0.418, lamp, 0.139, 0.139, 0.125, 0, 0, -0.61)
  p.box(jade, -0.103, top + 0.031, z + 0.093, 0.165, 0.062, 0.105, 0, 0, 0.405)
  p.box(iron, -0.103, top + 0.063, z + 0.093, 0.125, 0.012, 0.078, 0, 0, 0.405)
  p.piece(round, cream, -0.103, top + 0.083, z + 0.093, 0.063, 0.049, 0.05)

  if (count < 3) return
  // Rúnar's dented copper wound round a short condenser. The long
  // piece is slung just under the lip, in a pair of brass clips.
  const coil = -0.649,
    near = z + 0.061
  p.piece(drum, slate, coil, top + 0.099, near, 0.186, 0.198, 0.186)
  for (let j = 0; j < 3; j++) p.piece(hoop, 0xe17b3d, coil, top + 0.044 + 0.052 * j, near, 0.238, 0.238, 0.303, PI / 2)
  p.piece(drum, jade, coil, top + 0.204, near, 0.196, 0.035, 0.196)
  p.piece(peg, brass, coil, top + 0.241, near, 0.065, 0.051, 0.065)
  p.box(0xcd6735, coil, 0.435, z + 0.194, 0.553, 0.052, 0.045, 0, 0.059)
  for (const sign of both) p.box(brass, coil + sign * 0.246, 0.435 + sign * 0.014, z + 0.193, 0.028, 0.075, 0.061)
  for (let i = -4; i <= 4; i++) p.box(trim, coil + 0.052 * i, 0.435 + i * 0.003, z + 0.218, 0.017, 0.023, 0.009)

  if (count < 4) return
  // Alva's Fresnel lens, propped on its travel case. The flower hangs
  // over the open side with a white shirt button sewn into the petals.
  const lens = -0.875,
    recess = z - 0.055
  p.box(0x205651, lens, top + 0.086, recess, 0.322, 0.172, 0.217, 0, 0, -0.113)
  p.box(ink, lens, top + 0.186, recess, 0.341, 0.048, 0.231, 0, 0, -0.113)
  for (const sign of both)
    p.box(0xc28643, lens + sign * 0.109, top + 0.154, recess + 0.111 + sign * 0.012, 0.029, 0.097, 0.019, 0, 0, -0.113)
  p.piece(peg, brass, lens, top + 0.271, recess, 0.057, 0.137, 0.057)
  p.piece(round, 0x55acc0, lens, top + 0.395, recess, 0.281, 0.282, 0.113, -0.79, 0, 0.23)
  p.piece(hoop, brass, lens, top + 0.395, recess, 0.359, 0.36, 0.451, -0.79, 0, 0.23)
  lit.piece(hoop, 0xb6ebf3, lens + 0.01, top + 0.445, recess + 0.044, 0.193, 0.193, 0.129, -0.79, 0, 0.23)
  p.box(0x437141, lens - 0.021, top + 0.022, z + 0.098, 0.042, 0.021, 0.239, 0, 0, -0.8)
  for (let i = 0; i < 5; i++) {
    const a = (2 * PI * i) / 5
    p.piece(round, 0xe23a58, lens - 0.063 + sin(a) * 0.049, top + 0.044, z + 0.14 + cos(a) * 0.049, 0.079, 0.062, 0.081)
  }
  p.piece(peg, cream, lens - 0.063, top + 0.072, z + 0.14, 0.06, 0.021, 0.06)

  if (count < 5) return
  // Renzo's half mask rests askew on a film reel, tied by a silk ribbon.
  const reel = -1.426,
    film = z + 0.078
  p.piece(drum, slate, reel, top + 0.049, film, 0.195, 0.093, 0.195)
  for (const sign of both) p.piece(drum, 0xa69b88, reel, top + 0.056 + sign * 0.041, film, 0.241, 0.021, 0.241)
  p.box(0x881e32, reel, top + 0.118, film, 0.264, 0.039, 0.136, 0, 0, 0.46)
  for (const sign of both) {
    p.piece(
      round,
      0xdee0d7,
      reel + 0.061 * sign,
      top + 0.141,
      film - 0.032 * sign,
      0.168,
      0.061,
      0.16,
      0,
      0,
      0.46 - 0.52 * sign,
    )
    p.piece(round, ink, reel + 0.054 * sign, top + 0.17, film - 0.028 * sign, 0.065, 0.029, 0.046, 0, 0, 0.46 + 0.19 * sign)
  }
  p.piece(taper, cream, reel + 0.023, top + 0.152, film + 0.042, 0.075, 0.123, 0.064, 1.27, 0, 0.46)
  p.box(0xb22a36, reel - 0.04, top + 0.083, film + 0.101, 0.061, 0.046, 0.154, 0.77)
  p.box(0x881e32, reel - 0.025, top - 0.084, film + 0.152, 0.063, 0.248, 0.026, 0, 0.173)

  if (count < 6) return
  // Nura's painted flask on the little red medical kit and the ninth cup.
  const flask = -1.585,
    rear = z - 0.087
  p.box(0x8e3231, flask, top + 0.069, rear, 0.251, 0.136, 0.182, 0, 0, 0.036)
  p.box(0x6a2a27, flask, top + 0.144, rear, 0.267, 0.032, 0.201, 0, 0, 0.036)
  p.piece(round, 0x195486, flask, top + 0.264, rear, 0.228, 0.247, 0.212)
  p.piece(drum, 0x34baba, flask, top + 0.274, rear, 0.231, 0.058, 0.216)
  for (const sign of both) p.piece(drum, cream, flask, top + 0.274 + sign * 0.034, rear, 0.222, 0.017, 0.207)
  p.piece(drum, 0x1d617e, flask, top + 0.393, rear, 0.102, 0.107, 0.102)
  p.piece(drum, brass, flask, top + 0.431, rear, 0.116, 0.032, 0.116)
  p.piece(peg, teak, flask, top + 0.469, rear, 0.093, 0.059, 0.093)
  p.piece(drum, cream, flask + 0.241, top + 0.059, rear - 0.008, 0.119, 0.118, 0.119)
  p.piece(drum, 0x3e2315, flask + 0.241, top + 0.118, rear - 0.008, 0.087, 0.011, 0.087)

  if (count < 7) return
  // Bo's shortwave set and the first leaves from the runner bean tin.
  const receiver = -1.827,
    r = z + 0.014
  p.box(ink, receiver, top + 0.117, r, 0.224, 0.233, 0.161, 0, 0, 0.305)
  for (let i = 0; i < 3; i++)
    p.box(0xa7a57d, receiver + 0.026, top + 0.042 + i * 0.029, r + 0.081, 0.147, 0.011, 0.011, 0, 0, 0.305)
  lit.box(0xc5e494, receiver + 0.026, top + 0.168, r + 0.081, 0.159, 0.068, 0.015, 0, 0, 0.305)
  p.box(0x324549, receiver + 0.049, top + 0.168, r + 0.084, 0.012, 0.066, 0.013, 0, 0, 0.305)
  for (const sign of both) p.piece(peg, brass, receiver + 0.048 * sign, top + 0.244, r - 0.017 * sign, 0.052, 0.036, 0.052)
  p.box(0xb49068, receiver - 0.078, top + 0.407, r - 0.027, 0.013, 0.412, 0.013, 0, 0.162)
  p.piece(round, orange, receiver - 0.112, top + 0.618, r - 0.027, 0.035, 0.033, 0.035)
  p.piece(drum, 0xb45532, receiver + 0.18, top + 0.067, r + 0.094, 0.102, 0.136, 0.102)
  for (const sign of both)
    p.piece(round, 0x79a839, receiver + 0.18 + 0.042 * sign, top + 0.168, r + 0.094, 0.134, 0.045, 0.086, 0, sign * 0.515)
}

// A two-person rescue tender for the narrow stretch above the bridge.
// Stations run from the stem to the transom. Waterline, sheer and flare
// follow the same stations so the black rubbing strake meets the bow.
const stations = [
  [-1.17, 0.029, 0.081],
  [-1.108, 0.145, 0.066],
  [-0.962, 0.245, 0.044],
  [-0.728, 0.328, 0.017],
  [-0.416, 0.375, 0.002],
  [0.192, 0.38, 0],
  [0.634, 0.362, 0],
  [0.854, 0.332, 0.008],
  [0.926, 0.285, 0.017],
] as const
function hull(p: Surface) {
  function strip(color: number, bot: number, bs: number, top: number, ts: number) {
    const points: number[] = []
    const indices: number[] = []
    for (const [x, w, up] of stations) {
      const i = points.length / 3
      for (const sign of both) points.push(x, bot + up, sign * w * bs, x, top + up, sign * w * ts)
      if (!i) indices.push(0, 2, 1, 1, 2, 3)
      else {
        const a = i - 4
        indices.push(a, i + 1, i, a, a + 1, i + 1, a + 2, i + 2, i + 3, a + 2, i + 3, a + 3)
      }
    }
    const last = points.length / 3 - 4
    indices.push(last, last + 1, last + 2, last + 1, last + 3, last + 2)
    const shape = new T.BufferGeometry()
    shape.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    shape.setIndex(indices)
    shape.computeVertexNormals()
    p.piece(shape, color, 0, 0, 0, 1, 1, 1)
  }
  strip(0x261d20, -0.156, 0.53, 0.003, 0.888)
  strip(0xa0260c, 0.003, 0.888, 0.081, 0.955)
  strip(orange, 0.081, 0.955, 0.212, 0.982)
  strip(ink, 0.212, 0.982, 0.244, 1.05)
  strip(iron, 0.244, 1.05, 0.289, 1.044)
  strip(ink, 0.289, 1.044, 0.306, 0.96)
  strip(orange, 0.306, 0.96, 0.301, 0.832)
  strip(0xab3617, 0.301, 0.832, 0.117, 0.764)
  // Structural sole and waterproof canvas secured across the foredeck.
  for (const [color, y, spread, end] of [
    [0x65412f, 0.117, 0.764, 8],
    [0xf45913, 0.308, 0.926, 4],
  ]) {
    const shape = new T.BufferGeometry(),
      points: number[] = [],
      indices: number[] = []
    for (let i = 0; i <= end; i++) {
      const [x, w, up] = stations[i]
      points.push(x, y + up, -w * spread, x, y + up, w * spread)
      const j = 2 * i
      if (i) indices.push(j - 2, j - 1, j, j - 1, j + 1, j)
    }
    shape.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    shape.setIndex(indices)
    shape.computeVertexNormals()
    p.piece(shape, color, 0, 0, 0, 1, 1, 1)
  }
}

function tender(root: T.Group) {
  const boat = new T.Group()
  boat.name = 'Rescue Nine'
  const p = new Surface()
  hull(p)
  // Broad paint cut through a stencil. The mark reads from the overhead camera.
  const white = 0xfffaeb
  const ring = new T.RingGeometry(0.078, 0.147, 16).rotateX(-PI / 2).rotateZ(-0.072)
  const tail = new T.PlaneGeometry(0.069, 0.275)
    .rotateZ(-0.652)
    .rotateX(-PI / 2)
    .rotateZ(-0.072)
  p.piece(ring, white, -0.687, 0.33, -0.063, 1, 1, 1)
  p.piece(tail, white, -0.677, 0.329, 0.111, 1, 1, 1)
  p.box(0x993107, -0.428, 0.319, 0, 0.034, 0.028, 0.618)
  for (const sign of both) {
    p.box(0x3e241e, -0.429, 0.328, sign * 0.206, 0.029, 0.037, 0.052)
    p.box(cream, 0.451, 0.319, sign * 0.343, 0.079, 0.023, 0.082)
    p.box(white, -0.272, 0.318, sign * 0.343, 0.081, 0.024, 0.087)
    p.box(slate, 0.1, 0.132, sign * 0.152, 1.162, 0.026, 0.057)
    p.box(0xda4b12, 0.061, 0.215, sign * 0.292, 0.692, 0.037, 0.052)
    // Tread straps and gunwale cleats.
    p.box(0xddb177, 0.738, 0.321, 0.29 * sign, 0.14, 0.026, 0.028)
    p.box(iron, 0.738, 0.306, 0.29 * sign, 0.046, 0.057, 0.044)
  }
  for (const x of [-0.187, 0.316]) {
    p.box(0x53311c, x, 0.224, 0, 0.169, 0.049, 0.645)
    p.box(0xe4ac6c, x, 0.253, 0, 0.152, 0.036, 0.641)
    for (const sign of both) p.box(ink, x, 0.273, sign * 0.254, 0.069, 0.021, 0.047)
  }
  // Life ring, four light bands, and an outboard with its folded tiller.
  p.box(0x553220, 0.691, 0.216, 0, 0.385, 0.082, 0.611)
  p.piece(new T.TorusGeometry(0.378, 0.112, 6, 16), 0xf05712, 0.65, 0.311, 0, 0.423, 0.423, 0.423, PI / 2)
  for (let i = 0; i < 4; i++) {
    const a = PI * 0.5 * i + 0.248
    p.box(white, 0.65 + 0.16 * sin(a), 0.326, 0.16 * cos(a), 0.072, 0.081, 0.088, 0, 0, a)
  }
  p.box(iron, 0.998, 0.157, 0, 0.24, 0.271, 0.111)
  p.box(ink, 1.098, 0.292, 0, 0.265, 0.196, 0.206)
  p.box(0x47535d, 1.098, 0.392, 0, 0.245, 0.033, 0.193)
  p.box(0xe25023, 1.167, 0.413, 0, 0.073, 0.014, 0.195)
  p.box(slate, 0.936, 0.331, -0.131, 0.219, 0.035, 0.035, 0, 0, -0.196)
  p.box(ink, 0.829, 0.333, -0.151, 0.12, 0.047, 0.05, 0, 0, -0.196)
  // A mooring line runs to the bitt, below the tabletop.
  p.box(0xe1b26c, 0.883, 0.342, -0.305, 0.315, 0.026, 0.031, 0, 0.129, 0.114)
  p.box(0xe1b26c, 1.08, 0.378, -0.334, 0.136, 0.027, 0.031, 0, 0.203, 0.157)

  p.attach(boat)
  // The brook shader receives no shadow map. Skip its redundant caster.
  boat.children[0].castShadow = false
  const x = -0.69,
    z = MILL.z + 0.005
  boat.position.set(x, BROOK.level, z)
  root.add(boat)
  function afloat(seconds: number) {
    const phase = seconds * 1.72
    const lift = 0.009 * sin(phase) + 0.004 * sin(phase * 1.62)
    boat.position.y = BROOK.level + lift
    boat.rotation.set(0.016 * sin(phase * 0.79), 0.131 + 0.004 * sin(phase * 0.61), -lift * 0.71, 'YXZ')
  }
  afloat(0)
  return afloat
}

type Landing = { count: number; group: T.Group; float?: (seconds: number) => void }
const berths = new WeakMap<T.Group, Landing>()

/** The camp owns the attached meshes. Only replace and dispose our own
 * surfaces when the rescued count changes while this camp stays open. */
export function syncLanding(root: T.Group, rescued: number) {
  const count = Number.isFinite(rescued) ? Math.min(8, Math.max(0, Math.floor(rescued))) : 0
  const previous = berths.get(root)
  if (previous?.group.parent === root && previous.count === count) return previous.float
  if (previous) {
    if (previous.group.parent === root) {
      previous.group.removeFromParent()
      previous.group.traverse(obj => {
        if (!(obj instanceof T.Mesh)) return
        obj.geometry.dispose()
        obj.material.dispose()
      })
    }
    berths.delete(root)
  }
  if (!count) return
  const group = new T.Group(),
    trim = new Surface(),
    lights = new Surface()
  group.name = 'Crew landing'
  passengers(trim, lights, count)
  trim.attach(group)
  lights.attach(group, true)
  const float = count === 8 ? tender(group) : undefined
  root.add(group)
  berths.set(root, { count, group, float })
  return float
}
