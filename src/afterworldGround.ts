import * as T from 'three'
import { cos, sin, turn, type Survey } from './afterworldKit.ts'
import { grassStems } from './wind.ts'

// Colour scripts follow the route, e.g. from a blue-grey harbour through
// the warm lamplit theatre and back into the cool night at the clock.
const paint = [
  [
    [0x202827, 0x775332, 0x927c62, 0x7d8238, 0xffc073, 0xffd5a5, 0xaecfdb],
    [0x1a2325, 0x49332b, 0x7b6849, 0x7d7739, 0xffac63, 0xe6caad, 0x97b1b8],
    [0x161b30, 0x4d4647, 0x826b5a, 0x626438, 0x72d9e3, 0xffbd8f, 0x949ad5],
  ],
  [
    [0x47372e, 0x987153, 0xe9c99c, 0x968553, 0xffba70, 0xffdeab, 0xd2c6e8],
    [0x291e27, 0x574438, 0xb18a5e, 0x755643, 0xffa35a, 0xffcd8e, 0xb7b9d1],
    [0x191727, 0x56413b, 0x927356, 0x634637, 0xffc16e, 0xffbb75, 0x9f99cb],
  ],
  [
    [0x152732, 0x434752, 0x656877, 0x7b765b, 0x8cdbed, 0xe5d2c5, 0x92c0dc],
    [0x22181b, 0x362b2d, 0x65443e, 0x482b2c, 0xff7837, 0xffb18a, 0xa17ca3],
    [0x242531, 0x374047, 0x8c6c56, 0x72655a, 0xffaa4a, 0xffd7ac, 0x96a6ca],
  ],
  [
    [0x202c2b, 0x625e49, 0xc4bda9, 0x5b7346, 0xffd690, 0xffedcc, 0xa2c8e0],
    [0x19262c, 0x465138, 0x908571, 0x486541, 0xeab6bd, 0xffdeb5, 0x95bfd3],
    [0x122637, 0x48545a, 0x969384, 0x506355, 0xffc379, 0xa4c5ec, 0x8aadd3],
  ],
  [
    [0x17323b, 0x566367, 0x958579, 0x426a5a, 0xffba69, 0xffdcaf, 0x96bece],
    [0x20182a, 0x53333b, 0xa8684e, 0x64472f, 0xffb467, 0xffbc8b, 0x9387ac],
    [0x132030, 0x424e60, 0x687d8b, 0x376059, 0xffcd84, 0xabbffe, 0x8e9bcc],
  ],
  [
    [0x3f2528, 0x974836, 0xe99d71, 0xb78743, 0xffac7c, 0xffd6b6, 0xcba9c3],
    [0x37282d, 0xa86d50, 0xe5aa70, 0xae7244, 0xffb66a, 0xffddaa, 0xceb5d6],
    [0x172b32, 0x454239, 0x887568, 0x317569, 0x75eddf, 0xffc886, 0x89b8ca],
  ],
  [
    [0x283549, 0x93afc5, 0xe0edf7, 0xcce3ed, 0xffb772, 0xffefef, 0xadceff],
    [0x1b2b45, 0x91afc3, 0xd4e7fd, 0xc9e1ed, 0x71d2ff, 0xdce9ff, 0xaac7f3],
    [0x162338, 0x638795, 0xbfdfeb, 0xbad7e7, 0x72ebcd, 0xa4d4ff, 0x7394d5],
  ],
  [
    [0x1e2d2e, 0x303f36, 0x77836b, 0x497153, 0xa8d5be, 0xffdda4, 0x8babaf],
    [0x282522, 0x63503e, 0x948266, 0x7d773e, 0xfcc382, 0xffdb9f, 0x9facc4],
    [0x142332, 0x3c4748, 0x737371, 0x505c45, 0xffb86a, 0xc4d8ed, 0x789fd3],
  ],
]

const stations = [
  [
    [0x345759, 0x82785d, 0xffe6b7, 0x77bdaa, 0xffc270, 0xffedc4, 0xadddea],
    [0x38243a, 0x8e5c4d, 0xe9b58e, 0x88755e, 0xffca76, 0xffce96, 0xb7afdc],
    [0x111f36, 0x324952, 0x81979e, 0x476665, 0x6eedb9, 0xabc4ed, 0x819fd6],
  ],
  [
    [0x243b30, 0x384f31, 0xb1b680, 0x41873d, 0xffc859, 0xfff1be, 0x92d6ce],
    [0x2a233e, 0x384141, 0x526760, 0x448453, 0xffc778, 0xffc2a4, 0xacc7e5],
    [0x17153a, 0x334770, 0x9693d0, 0x69458c, 0x93d4ff, 0xdfbbfc, 0xa2bdff],
  ],
  // The bloodwood plateau, a turquoise inlet, then a resin-lit grotto.
  [
    [0x43433b, 0x916645, 0xe7be82, 0x657635, 0xffab5a, 0xffdfae, 0xc3e6f4],
    [0x154252, 0x407974, 0xead298, 0x367757, 0x82f6ee, 0xffedbe, 0x96e7f9],
    [0x221832, 0x544040, 0xab725b, 0x65525a, 0xff7c32, 0xffc98d, 0xa2a1e2],
  ],
  // Salt bleached by the sun, green sulphur, the crimson underground well.
  [
    [0x67423b, 0xb89170, 0xf1dfbc, 0xb78756, 0xffcd6c, 0xffdfa7, 0xafe1eb],
    [0x464135, 0x9b612e, 0xe8c24d, 0x90973f, 0xedde40, 0xffd77e, 0xadced9],
    [0x2d1721, 0x532d2a, 0xae5741, 0x764239, 0xff5523, 0xffb375, 0xae91b3],
  ],
  // Through the trees, above the mist, first sun through the arch.
  [
    [0x19323d, 0x455640, 0x7d9684, 0x427b4f, 0xffba70, 0xffdfa9, 0x9fcee1],
    [0x343a56, 0x52566b, 0xacafb7, 0x46745a, 0x87e9fa, 0xe4ddff, 0x8db7f7],
    [0x4c485b, 0x665954, 0xb19b83, 0x63805c, 0xffb556, 0xffcea5, 0xbdd4ff],
  ],
]

export function climate(index: number, phase: number) {
  const values = (index >= 16 ? stations[index - 16] : paint[index])?.[phase - 1]
  if (!values) throw new RangeError('Outside the convoy routes')
  const [sky, ground, stone, forest, glow, sun, fill] = values
  const living =
    (index === 18 && phase === 1) || index === 20 ||
    (index === 17 && phase < 3) || index === 0 || (index === 3 && phase !== 3) || (index === 7 && phase !== 3)
  const fog = index === 20 ? .028 : index === 6 ? 0.019 : index === 7 || index === 1 ? 0.026 : 0.022
  return {
    sky,
    ground,
    stone,
    forest,
    glow,
    sun,
    fill,
    fog,
    living,
    cap: forest,
    cover: index === 6 ? 0.91 : living ? 0.57 : 0.18,
  }
}

/** Distance to a leg of the route, with the bend around the quest
 * marker included. Used while painting the soil and sowing, never in play. */
function road(way: Survey['way'], x: number, z: number) {
  let nearest = Infinity
  for (let i = 1; i < way.length; i++) {
    const a = way[i - 1],
      dx = way[i].x - a.x,
      dz = way[i].y - a.y
    const u = x - a.x,
      v = z - a.y,
      amount = Math.min(1, Math.max(0, (u * dx + v * dz) / (dx * dx + dz * dz)))
    nearest = Math.min(nearest, (u - dx * amount) ** 2 + (v - dz * amount) ** 2)
  }
  return Math.sqrt(nearest)
}

/** Paint light from the last violet sky into the aluminium. Only
 * the unwalkable lip actually rises. Tilt the same ground normals toward
 * the feed, so torchlight reveals the dish rather than a flat plate. */
function* reflector(s: Survey, ground: T.PlaneGeometry) {
  const { position, normal, color } = ground.attributes
  // The field's normal UV grid belongs to every chapter. The
  // reflector needs its own shallow, circular grain. Pack its coordinates
  // in half the bytes, running the same texture along the rolled metal.
  const brushed = new T.BufferAttribute(new Uint16Array(position.count * 2), 2, true)
  const sky = new T.Color(0x626da6),
    west = new T.Color(0x9d69ae),
    east = new T.Color(0x7ec5e9)
  const tint = new T.Color()
  for (let i = 0; i < position.count; i++) {
    if (i % 1700 === 1699) yield
    const x = position.getX(i),
      z = position.getZ(i),
      r = Math.hypot(x, z)
    brushed.setXY(i, 0.51 + 0.0021 * x, 0.162 + 0.717 * Math.abs(((r * 0.139) % 2) - 1))
    if (r > s.radius + 16) continue
    const ring = Math.floor((r + 0.454) / 3.314)
    const panel = Math.floor((Math.atan2(x, z) * 24) / Math.PI)
    const ledge = Math.max(0, r - s.radius - 1)
    const dx = x * 0.011,
      dz = z * 0.011
    const n = Math.sqrt(1 + dx * dx + dz * dz)
    if (ledge) position.setY(i, -0.035 + 0.032 * ledge * ledge)
    if (normal) normal.setXYZ(i, -dx / n, 1 / n, -dz / n)
    const crescent = Math.max(0, 1 - Math.abs(r - 21.644 + 3.16 * sin(x * 0.198 + z * 0.153)) * 0.21)
    const ripple = 0.65 + sin(z * 0.387 + x * 0.348 + ring * 0.067) * 0.071 + cos(z * 0.483) * 0.084
    const tone = 0.77 + 0.12 * cos(panel * 2.365 + ring * 0.88)
    tint.copy(sky).lerp(x < 0 ? west : east, 0.63 * crescent + 0.28 * Math.abs(dx))
    tint.multiplyScalar((ripple + 0.51 * crescent * crescent) * tone)
    color.setXYZ(i, tint.r, tint.g, tint.b)
  }
  s.shade(ground)
  ground.setAttribute('uv', brushed)
  if (normal) normal.needsUpdate = true
  color.needsUpdate = position.needsUpdate = true
}

/** The shore, ruts and contact shade go directly into the albedo of
 * World's existing ground, keeping its single weather/footprint shader. */
export function* patina(s: Survey, ground: T.PlaneGeometry) {
  const { color, position } = ground.attributes
  if (!color) return
  if (s.index === 17 && s.phase === 3) return yield* reflector(s, ground)
  const { forest, stone, living } = climate(s.index, s.phase)
  const wet =
    (s.index === 18 && s.phase === 2) ||
    (s.index === 4 && s.phase !== 2) ||
    s.index === 7 ||
    (s.index === 16 && s.phase !== 2) ||
    (s.phase === 1 && s.index === 2) ||
    (s.phase === 3 && (s.index === 3 || s.index === 5))
  const canyon = (s.index === 5 && s.phase !== 3) || s.index === 19
  const salt = s.index === 19 && s.phase === 1
  const drift = s.index === 6,
    wash = new T.Color(drift ? 0x5294ae : wet ? 0x215467 : living ? forest : stone)
  const dust = new T.Color(stone)
  const extent = (s.radius + 7) ** 2
  for (let j = 0; j < position.count; j++) {
    if (j % 1800 === 1799) yield
    const x = position.getX(j),
      z = position.getZ(j)
    if (x * x + z * z > extent) continue
    const stria = sin(x * 0.39 - z * 0.55 + cos(x * 0.83)),
      eddy = sin(0.61 * z + 0.51 * x + 1.48 * stria)
    const wind = sin(z * 1.72 + x * 0.36 + eddy * 2.15),
      tidal = cos(x * 0.437 + z * 0.16 + stria * 0.79)
    // Fractures and exposed iron bands follow the Siq walls. Their
    // colour is baked into the sand, out of the way of the moving tide.
    const depth = wet
      ? 0.83 * tidal + 0.26 * eddy
      : drift
        ? 0.56 * wind + 0.51 * eddy
        : canyon
          ? Math.abs(stria * 0.81 + wind * 0.26)
          : 0.68 * eddy + 0.32 * wind
    // White salt gathers in a narrow rim around the dark wet flats.
    const crust = salt ? .36 * T.MathUtils.smoothstep(depth, .676, .836) : 0
    const layer = crust + Math.max(0, depth - 0.16) * (drift || wet ? 0.71 : living ? 0.51 : canyon ? 0.43 : 0.24)
    const d = road(s.way, x, z) + wind * 0.17 + stria * 0.17
    const wear = 1 - T.MathUtils.smoothstep(d, 0.65, 2.25)
    const pressed = wear * ((s.index === 1 && s.phase === 1 ? 0.336 : 0.215) + 0.079 * wind),
      mix = 1 - pressed - layer
    const canyonShade = s.index === 17 && s.phase === 2 ? 0.72 + 0.28 * wear : 1
    const shade = canyonShade * (wet ? 1 - 0.22 * layer : 1) * (0.942 + 0.084 * eddy + 0.062 * wind - 0.086 * wear)
    color.setXYZ(
      j,
      (color.getX(j) * mix + wash.r * layer + dust.r * pressed) * shade,
      (color.getY(j) * mix + wash.g * layer + dust.g * pressed) * shade,
      (color.getZ(j) * mix + wash.b * layer + dust.b * pressed) * shade,
    )
  }
  s.shade(ground)
  color.needsUpdate = true
}

/** One cluster of scythe-shaped rushes, bent by the same wind, blades
 * and travelling shock waves as the older grass. All tops stay low. */
function rushes(broad = false) {
  const vertices: number[] = [],
    starts: number[] = [],
    colors: number[] = [],
    faces: number[] = []
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      x = sin(a),
      z = cos(a),
      length = 0.313 + 0.094 * cos(i * 2.15),
      short = i % 2 === 1 || i === 4,
      base = vertices.length / 3
    starts.push(base)
    const blade = short
      ? [
          [0, 0.028],
          [1, 0],
        ]
      : [
          [0, 0.024],
          [0.57, 0.016],
          [1, 0],
        ]
    for (const [f, w] of blade) {
      const r = 0.081 + 0.192 * f * f
      for (let k = 0; k < (w === 0 ? 1 : 2); k++) {
        const d = (1 - 2 * k) * w * (broad ? 2.26 : 1)
        vertices.push(x * r + d * z + 0.083 * f, length * f, z * r - d * x)
        colors.push(0.35 + f * 0.737, 0.47 + f * 0.59, 0.46 + f * 0.438)
      }
    }
    faces.push(base, base + 1, base + 2)
    if (!short) faces.push(base + 2, base + 1, base + 3, base + 2, base + 3, base + 4)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(faces)
  grassStems(geo, starts)
  return geo
}

/** A chipped cap with a sloping crown. All six lower corners sit
 * below the beach even at the steepest tilt. Omit the buried faces. */
function pebble() {
  const g = new T.BufferGeometry()
  const corners = [
    0, -0.24, 0.49, 0.43, -0.24, 0.23, 0.41, -0.24, -0.26, -0.04, -0.24, -0.5, -0.43, -0.24, -0.25, -0.44, -0.24, 0.23,
  ]
  const crest = [0.04, 0.33, 0.23, 0.289, 0.42, -0.128, -0.08, 0.3, -0.25, -0.262, 0.48, 0.026]
  g.setAttribute('position', new T.Float32BufferAttribute([...corners, ...crest], 3))
  g.setIndex([0, 1, 6, 1, 7, 6, 1, 2, 7, 2, 3, 7, 3, 8, 7, 3, 4, 8, 4, 9, 8, 4, 5, 9, 5, 0, 9, 0, 6, 9, 6, 7, 9, 7, 8, 9])
  g.computeVertexNormals()
  return g
}

/** Loose stone, shingle or salt marsh. Scatter in patches, following
 * the actual road instead of planting through a step or threshold. */
export function* sow(s: Survey, group: T.Group) {
  const { forest, stone, living } = climate(s.index, s.phase)
  if (s.index === 17 && s.phase === 3) return
  const limit = s.index >= 16 ? (living ? 1496 : 312) : living ? 4770 : 780
  const growth = living
    ? new T.InstancedMesh(
        rushes(s.index === 17),
        new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
        limit,
      )
    : undefined
  const shingle = new T.InstancedMesh(pebble(), new T.MeshLambertMaterial({ flatShading: true }), 1120)
  const tide = new T.Color(stone),
    root = new T.Color(forest)
  const top = new T.Color(s.index === 17 ? 0x7abd31 : s.index === 3 ? 0xacc059 : s.index === 0 ? 0xe9a44c : 0xb9ac66)
  const chip = new T.Color(),
    item = new T.Object3D()
  const boarding = s.index === 7 && s.phase === 3 ? s.way[1] : undefined
  let tufts = 0,
    chips = 0
  for (let i = 0; i < limit * 1.75; i++) {
    if (i % 480 === 479) yield
    const r = Math.sqrt(s.random()) * (s.radius + 4)
    const a = s.random() * turn,
      x = r * sin(a),
      z = r * cos(a)
    const d = road(s.way, x, z)
    if (d < 1.5 || !s.open(x, z, 0.035)) continue
    if (boarding && Math.abs(x - boarding.x) < 1.715 && z < boarding.y && z > boarding.y - 6) continue
    let paved = false
    for (const a of s.way)
      if ((x - a.x) ** 2 + (z - a.y) ** 2 < 8.72) {
        paved = true
        break
      }
    if (paved) continue
    const patch = sin(x * 0.611 - z * 0.744 + cos(z * 1.75)) * sin(x * 0.329 + z * 0.456)
    if (growth && tufts < limit && patch > -0.412) {
      const size = (0.49 + s.random() * 0.288 + patch * 0.329) * Math.min(1, d * 0.525)
      item.position.set(x, -0.047, z)
      item.rotation.set(0, a * 4.29, 0)
      item.scale.set(size, size * 0.93, size)
      item.updateMatrix()
      growth.setMatrixAt(tufts, item.matrix)
      chip.copy(root).lerp(top, 0.326 + s.random() * 0.337 + 0.257 * patch)
      growth.setColorAt(tufts++, chip)
    }
    if (chips >= 1120 || (growth && s.random() > 0.166)) continue
    const size = 0.067 + s.random() ** 3 * 0.353
    item.position.set(x, -0.036, z)
    item.rotation.set(0.13 * patch, a + 0.27 * i, 0.12 * sin(i))
    item.scale.set(size, 0.518 * size, size * (0.45 + s.random() * 0.433))
    item.updateMatrix()
    shingle.setMatrixAt(chips, item.matrix)
    shingle.setColorAt(chips++, chip.copy(tide).multiplyScalar(0.246 + 0.74 * s.random()))
  }
  if (growth) {
    growth.material.userData.rushes = true
    growth.name = 'Sea grass'
    growth.count = tufts
    growth.receiveShadow = true
    group.add(growth)
  }
  shingle.name = 'Beach gravel'
  shingle.receiveShadow = true
  shingle.count = chips
  group.add(shingle)
}
