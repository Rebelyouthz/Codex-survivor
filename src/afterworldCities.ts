import * as T from 'three'
import {
  type Mason,
  type Survey,
  bone,
  brass,
  copper,
  gold,
  iron,
  oak,
  PI,
  pitch,
  rope,
  ruby,
  sin,
  cos,
  sides,
  tar,
  turn,
} from './afterworldKit.ts'
import { arch, flagstones, line, marker, spokes, waterline } from './afterworldCraft.ts'

const chalk = 0xb6ab92,
  quartz = 0xdaceb0,
  mortar = 0x877b65,
  moss = 0x667643
const rust = 0x973922,
  tile = 0xb44a2d,
  honey = 0xffc777,
  rose = 0xe48690
const ivory = 0xe4c99c,
  marble = 0xe0b683,
  jade = 0x0f716d,
  night = 0x171831

/** East and west pitches of a Baltic pantile roof. Tiles and ridge
 * project past the edge of the limestone wall. */
function roof(p: Mason, x: number, z: number, y: number, w: number, d: number) {
  const tiles = Math.ceil(w / 0.32)
  for (const sign of sides) {
    p.add('block', rust, x, y, z + sign * d * 0.25, w, 0.174, d * 0.594, 0, 0, 0.543 * sign)
    for (let i = 0; i < tiles; i++) {
      const u = x + w * ((i + 0.5) / tiles - 0.5)
      p.bar(
        'pipe',
        i % 3 ? tile : 0x98391f,
        u,
        y + d * 0.151 + 0.133,
        z,
        u,
        y - d * 0.151 + 0.133,
        z + d * 0.506 * sign,
        0.126,
      )
    }
  }
  p.add('pipe', rust, x, y + d * 0.151 + 0.139, z, 0.214, w + 0.16, 0.214, 0, PI / 2)
}

function bastion(p: Mason, x: number, z: number, h: number, hat: boolean) {
  p.add('block', chalk, x, h * 0.5, z, 1.976, h, 2.035)
  for (let j = 0; j < 4; j++) {
    for (const sign of sides) {
      p.add('slab', j % 2 ? quartz : mortar, x + sign * 0.854, (h * (j + 0.45)) / 4, z + 0.977, 0.336, h * 0.218, 0.254)
      p.add('slab', mortar, x + sign * 0.963, (h * (j + 0.45)) / 4, z - 0.743, 0.114, h * 0.219, 0.554)
    }
  }
  for (const y of [0.222, h - 0.923, h - 0.167]) p.add('block', mortar, x, y, z, 2.177, 0.172, 2.267)
  p.add('block', pitch, x, h * 0.524, z + 1.018, 0.186, 0.942, 0.066)
  p.add('block', pitch, x, h * 0.561, z + 1.024, 0.613, 0.134, 0.069)
  p.add('block', quartz, x, h * 0.394, z + 1.058, 0.388, 0.092, 0.211)
  for (const sign of sides) p.add('block', pitch, x + sign * 0.447, h - 0.531, z + 1.033, 0.317, 0.465, 0.081)
  if (hat) roof(p, x, z, h + 0.243, 2.62, 2.539)
  else {
    p.add('block', moss, x, h - 0.035, z, 1.91, 0.198, 1.983)
    for (let j = 0; j < 8; j++) {
      const a = (j * turn) / 8
      p.arc('slab', chalk, x, z, a, 1.004, h + 0.168, 0.63, 0.628, 0.479)
    }
  }
}

function rampart(s: Survey) {
  flagstones(s, 0xb9a890, 0xd5c4a0, mortar)
  s.head(9.074, 4.627, p => {
    for (const sign of sides) {
      bastion(p, sign * 2.961, -0.573, 4.261 + sign * 0.273, true)
      p.add('block', mortar, sign * 1.829, 1.707, -0.604, 0.557, 3.415, 1.674)
      p.add('block', chalk, sign * 1.807, 3.978, -0.573, 1.084, 1.417, 1.634)
      p.add('velvet', ruby, sign * 2.961, 1.683, 0.662, 0.989, 2.974, 0.135)
      p.add('metal', gold, sign * 2.961, 1.957, 0.726, 0.094, 1.67, 0.053)
      p.add('metal', gold, sign * 2.961, 2.312, 0.73, 0.697, 0.103, 0.057)
      p.add('pipe', iron, sign * 2.961, 3.221, 0.688, 0.109, 1.439, 0.109, 0, PI / 2)
      marker(p, sign * 2.264, 1.498, 1.716)
    }
    p.scope(0, 0, -0.496, 0, p => arch(p, chalk, quartz, 3.296, 2.035, 0.436, 1.892, 13))
    p.add('block', chalk, 0, 4.238, -0.544, 3.793, 0.896, 1.773)
    p.add('block', mortar, 0, 4.622, -0.577, 4.18, 0.201, 1.945)
    for (let i = -2; i <= 2; i++) p.add('slab', quartz, i * 0.844, 4.917, -0.021, 0.561, 0.597, 0.652)
    // Paired timber gears on the gate, with a working iron portcullis.
    p.motion(
      'Visby portcullis',
      0,
      0.811,
      -0.241,
      p => {
        for (let j = -4; j <= 4; j++) {
          p.add('metal', iron, j * 0.304, 1.221, 0, 0.101, 2.452, 0.129)
          p.add('cone', pitch, j * 0.304, -0.153, 0, 0.173, 0.398, 0.171, 0, PI)
        }
        for (let j = 0; j < 5; j++) p.add('timber', tar, 0, 0.211 + j * 0.451, 0.064, 2.737, 0.124, 0.125)
      },
      (g, t) => {
        g.position.y = 0.727 + 0.666 * Math.sin(0.715 * t)
      },
    )
    for (const sign of sides)
      p.motion(
        'Gate ratchet ' + sign,
        sign * 1.679,
        2.696,
        0.621,
        p => {
          spokes(p, 0.523, 7, oak, iron)
        },
        (g, t) => {
          g.rotation.z = sign * 1.272 * sin(0.715 * t)
        },
      )
    p.add('block', quartz, 0, 0.009, 0.977, 3.193, 0.104, 2.013)
    p.add('block', mortar, 0, 0.034, 1.923, 3.567, 0.166, 0.326)
  })
  s.entrance(
    5.631,
    4.146,
    p => {
      bastion(p, -1.23, -0.328, 3.811, false)
      p.add('block', mortar, 1.012, 0.967, -0.583, 2.439, 2.086, 1.175)
      for (let i = 0; i < 3; i++) p.add('slab', chalk, 0.259 + i * 0.893, 2.383, -0.312, 0.642, 0.737, 0.722)
      marker(p, 1.286, 0.597, 1.749)
    },
    0.169,
  )
  s.scatter(12, 5.715, 4.083, (p, i) => {
    bastion(p, 1.124, 0.126, 2.816 + 0.599 * sin(i), i % 4 === 0)
    p.add('slab', chalk, -1.23, 0.668, -0.273, 2.723, 1.419, 1.257)
    for (let j = 0; j < 3; j++) p.add('slab', j % 2 ? moss : mortar, -2.208 + 0.913 * j, 1.611, -0.102, 0.679, 0.651, 0.835)
  })
}

/** Intersecting lancets frame an aperture in the ruined wall. */
function lancet(p: Mason, w: number, h: number, d: number) {
  const span = w * 0.5,
    edge = w * 0.157
  for (const sign of sides) {
    const x = span * sign
    p.add('column', chalk, x, h * 0.504, 0, edge, h, edge)
    for (const y of [0.189, h - 0.057]) p.add('block', quartz, x, y, 0, edge * 1.533, 0.189, edge * 1.536)
    let u = x,
      v = h
    for (let j = 1; j <= 6; j++) {
      const t = j / 6,
        a = x * (1 - t * t),
        b = h + w * (0.976 * t - 0.198 * t * t)
      p.bar('block', chalk, u, v, 0, a, b, 0, edge, d)
      u = a
      v = b
    }
  }
}

function roses(p: Mason, x: number, z: number, n: number) {
  for (let i = 0; i < n; i++) {
    const a = 2.391 * i,
      r = 0.212 * Math.sqrt(i)
    p.add('bud', i % 2 ? moss : 0x516434, x + r * cos(a), 0.173, z + r * sin(a), 0.416, 0.527, 0.371, a, 0.411 * sin(i))
    p.add('bud', i % 2 ? 0x9a3451 : rose, x + r * cos(a), 0.427, z + r * sin(a), 0.173, 0.167, 0.187, a)
  }
}

function abbey(s: Survey) {
  s.path(0.779, (p, i) => {
    for (let j = -1; j <= 1; j++) {
      if (j !== 0 && (i + j) % 6 === 1) continue
      p.add('slab', j === 0 ? mortar : chalk, j * 0.752, -0.062, 0, 0.746, 0.094, 0.769, 0.03 * sin(i))
    }
    if (i % 4 === 0) for (const sign of sides) p.add('bud', rose, 1.188 * sign, -0.023, 0, 0.139, 0.063, 0.133)
  })
  s.head(8.931, 4.309, p => {
    for (const sign of sides) {
      const x = 3.294 * sign
      p.add('slab', mortar, x, 1.981, -0.733, 0.857, 4.139, 1.519)
      p.add('block', chalk, x, 1.426, 0.05, 0.694, 2.924, 1.257)
      p.add('slab', quartz, x, 2.963, 0.035, 0.94, 0.276, 1.599)
      p.scope(sign * 2.184, 0, -0.644, 0, p => lancet(p, 1.315, 2.197, 0.365))
      roses(p, sign * 3.13, 1.307, 10)
      marker(p, 1.724 * sign, 0.839, 1.367, 0xffcb74)
    }
    p.scope(0, 0, -0.566, 0, p => lancet(p, 2.677, 1.861, 0.607))
    p.add('block', quartz, 0, 0.075, 0.526, 2.51, 0.241, 0.805)
    p.add('block', mortar, 0, 0.024, 1.231, 3.028, 0.116, 0.61)
    // Stone rose with ten glazed lobes and an open, articulated thurible.
    p.scope(0, 3.791, -0.211, 0, p => {
      p.add('ring', chalk, 0, 0, 0, 3.562, 3.562, 7.11)
      p.add('ring', quartz, 0, 0, 0.161, 3.379, 3.379, 3.396)
      for (let j = 0; j < 10; j++) {
        const a = (j * turn) / 10,
          x = 1.043 * sin(a),
          y = 1.043 * cos(a)
        p.add('ring', quartz, x, y, 0.169, 0.667, 1.224, 2.541, 0, -a)
        p.add('lens', j % 2 ? 0xd6515b : 0x287a91, x, y, 0.091, 0.552, 1.069, 0.191, 0, -a)
      }
      p.add('ring', brass, 0, 0, 0.089, 0.977, 0.977, 2.311)
      p.add('lens', honey, 0, 0, 0.083, 0.696, 0.696, 0.219)
    })
    p.motion(
      'Abbey censer',
      0,
      2.311,
      0.121,
      p => {
        for (const sign of sides) p.bar('pipe', gold, 0, 0, 0, sign * 0.284, -1.311, 0, 0.031)
        p.add('ball', brass, 0, -1.381, 0, 0.673, 0.583, 0.673)
        p.add('drum', gold, 0, -1.253, 0, 0.684, 0.107, 0.684)
        p.add('lens', honey, 0, -1.171, 0, 0.423, 0.438, 0.433)
        p.lamp(0xff9f65, 0, -1.057, 0.196, 9)
      },
      (g, t) => {
        g.rotation.z = 0.224 * sin(2.441 * t)
      },
    )
  })
  s.entrance(
    5.672,
    3.813,
    p => {
      p.scope(-0.744, 0, -0.514, 0, p => lancet(p, 2.42, 1.765, 0.574))
      roses(p, -1.639, 0.699, 11)
      roses(p, 1.112, 0.946, 12)
      p.add('slab', chalk, 1.893, 0.366, -0.353, 1.035, 1.107, 1.215)
    },
    -0.144,
  )
  s.scatter(17, 5.153, 3.459, (p, i) => {
    if (i % 2 === 0) {
      p.add('slab', mortar, 0, 0.378, -0.38, 4.194, 0.986, 1.313)
      p.add('block', moss, -0.227, 0.872, -0.355, 3.754, 0.171, 1.232)
    } else for (const sign of sides) p.scope(sign * 1.028, 0, -0.572, 0, p => lancet(p, 1.962, 1.227, 0.421))
    roses(p, 1.073 * cos(i), 0.801, 7)
  })
}

function keeper(p: Mason) {
  p.add('block', quartz, 0, 1.123, -0.286, 3.677, 2.353, 2.637)
  p.add('block', mortar, 0, 0.113, -0.252, 3.923, 0.401, 2.823)
  p.add('timber', tar, 0, 0.938, 1.101, 0.963, 1.851, 0.139)
  p.add('metal', gold, 0.313, 0.823, 1.198, 0.117, 0.15, 0.077)
  for (const sign of sides) {
    const x = 1.159 * sign
    p.add('timber', tar, x, 1.278, 1.108, 0.818, 0.956, 0.117)
    p.add('light', honey, x, 1.278, 1.173, 0.682, 0.823, 0.077)
    p.add('timber', oak, x, 1.278, 1.217, 0.076, 0.936, 0.033)
    p.add('timber', oak, x, 1.339, 1.219, 0.796, 0.087, 0.033)
  }
  roof(p, 0, -0.259, 2.646, 4.249, 3.083)
  p.add('slab', chalk, -0.938, 3.194, -0.486, 0.731, 1.341, 0.746)
  p.add('slab', mortar, -0.938, 3.886, -0.486, 0.855, 0.211, 0.824)
}

function beacon(s: Survey) {
  s.path(0.871, (p, i) => {
    p.add('block', mortar, 0, -0.054, 0, 1.729, 0.065, 0.793)
    for (const sign of sides) {
      p.add('timber', tar, sign * 0.985, -0.037, 0, 0.151, 0.078, 0.913)
      if (i % 5 === 1) p.add('metal', gold, 0.993 * sign, -0.002, 0, 0.179, 0.037, 0.134)
    }
  })
  s.head(6.771, 5.341, p => {
    // A low harbour light on a stone breakwater. Keep the lamp and its
    // brass Fresnel rings in view from the lens controls on the jetty.
    p.add('column', mortar, 0, 0.027, -0.414, 5.117, 0.246, 4.517)
    for (const sign of sides) {
      p.add('rock', mortar, sign * 1.198, 0.267, -1.352, 2.393, 1.491, 1.964)
      p.add('rock', chalk, sign * 2.309, 0.298, 0.969, 1.219, 1.261, 1.538)
    }
    p.mount(1.295, 0.597, p => {
      p.add('column', mortar, 0, 0.296, -0.312, 4.291, 0.638, 4.291)
      p.add('taper', quartz, 0, 2.448, -0.312, 3.599, 4.269, 3.599)
      for (const y of [2.463, 3.073]) {
        const w = 3.662 - (y - 0.488) * 0.438
        p.model(
          'Lightkeeper stripe',
          () => new T.CylinderGeometry(0.46, 0.5, 1, 14),
          'stone',
          ruby,
          0,
          y,
          -0.312,
          w,
          0.397,
          w,
        )
      }
      p.add('timber', tar, 0, 1.219, 1.457, 0.986, 1.632, 0.194, 0, 0, -0.196)
      for (const sign of sides) {
        p.add('block', mortar, 0.542 * sign, 1.237, 1.373, 0.149, 1.684, 0.227, 0, 0, -0.196)
        p.add('metal', iron, 0, 1.196 + 0.456 * sign, 1.573 - 0.091 * sign, 0.949, 0.106, 0.064)
      }
      p.add('block', chalk, 0, 2.117, 1.261, 1.513, 0.212, 0.431)
      p.add('drum', brass, 0.326, 1.279, 1.557, 0.128, 0.163, 0.128, 0, 0, PI / 2)
      p.add('block', mortar, 0, 0.459, 1.547, 1.511, 0.312, 0.741)
      p.add('block', chalk, 0, 0.203, 2.046, 1.673, 0.303, 0.391)
      p.add('drum', pitch, 0, 4.292, -0.312, 3.079, 0.312, 3.079)
      for (let j = 0; j < 10; j++) {
        const a = (j * turn) / 10
        p.arc('pipe', pitch, 0, -0.312, a, 1.44, 4.742, 0.074, 0.737, 0.074)
        if (j % 2 === 0) p.arc('pipe', iron, 0, -0.312, a, 0.96, 5.311, 0.117, 1.759, 0.12)
      }
      p.add('ring', iron, 0, 5.065, -0.312, 3.046, 3.046, 1.508, 0, 0, PI / 2)
      p.add('cone', rust, 0, 6.352, -0.312, 2.667, 0.862, 2.667)
      p.add('drum', pitch, 0, 6.012, -0.312, 2.424, 0.206, 2.424)
      p.add('drum', pitch, 0, 6.737, -0.312, 0.457, 0.138, 0.457)
      p.add('pipe', gold, 0, 6.936, -0.312, 0.243, 0.351, 0.243)
      // Only the lamp and its reflector turn. The concentric prism bands
      // belong to the stationary gallery and batch with its handrail.
      for (let j = 0; j < 9; j++)
        p.add('drum', brass, 0, 5.183 + (j - 4) * 0.123, -0.312, 1.43, 0.047, 1.428)
      p.motion(
        'Fresnel lens',
        0,
        5.183,
        -0.312,
        p => {
          p.add('lens', 0xfffcd3, 0, 0, 0, 1.079, 1.127, 1.098)
          p.add('lens', honey, 0, 0, 0.647, 0.716, 1.284, 0.521)
          p.lamp(0xffc368, 0, 0, 1.853, 23, 10)
        },
        (g, t) => {
          g.rotation.y = t * 0.756
        },
      )
    })
    for (const sign of sides) p.add('rock', mortar, 2.183 * sign, 0.179, 0.311, 2.064, 1.334, 2.492)
  })
  s.entrance(5.374, 4.188, p => keeper(p), -0.176)
  s.scatter(13, 5.236, 4.422, (p, i) => {
    if (i % 3 === 0) keeper(p)
    else {
      for (let j = 0; j < 4; j++)
        p.add(
          'rock',
          j % 2 ? chalk : mortar,
          1.391 * cos(j * 2.768),
          0.131,
          0.817 * sin(j),
          1.688,
          1.183 + 0.59 * cos(i + j),
          1.584,
        )
      p.add('wood', tar, 0.56, 1.022, -0.523, 0.224, 2.41, 0.224)
      p.add('ring', ruby, 0.541, 1.527, -0.306, 1.194, 1.194, 3.019)
    }
  })
}

export function gotland(s: Survey) {
  s.border('slab', chalk, s.phase === 2 ? rose : honey)
  if (s.phase === 1) rampart(s)
  else if (s.phase === 2) abbey(s)
  else beacon(s)
}

function mooring(p: Mason, x: number, z: number, paint: number) {
  for (let j = 0; j < 7; j++) p.add('drum', j % 2 ? bone : paint, x, 0.191 + j * 0.363, z, 0.359, 0.367, 0.359)
  p.add('cone', gold, x, 2.749, z, 0.457, 0.411, 0.457)
  p.add('ball', brass, x, 2.96, z, 0.127, 0.144, 0.123)
}

/** A gondola's asymmetric flat bottom leans towards the oar. Both
 * stems rise out of the water higher than the rail at the seat. */
function hull() {
  const pos: number[] = [],
    rgb: number[] = [],
    faces: number[] = []
  const rim = [
    [-1, 1, 0.97],
    [-0.918, 0.511, 0.81],
    [-0.566, 0, 0.68],
    [0.71, 0, 0.71],
    [0.932, 0.627, 0.83],
    [1, 1, 0.92],
    [0.847, 1.017, 1],
    [0.731, 0.731, 0.73],
    [0.452, 0.439, 0.61],
    [-0.487, 0.439, 0.61],
    [-0.718, 0.725, 0.68],
    [-0.849, 1.017, 1],
  ]
  const n = rim.length
  for (let i = 0; i <= 24; i++) {
    const x = i / 12 - 1,
      r = 0.682 * (1 - 0.947 * x * x),
      arch = 0.421 * x * x + 0.392 * x ** 6
    for (let k = 0; k < n; k++) {
      const [u, v, c] = rim[k]
      pos.push(x * 3.438, 0.59 * v + arch, r * u + x * 0.133)
      rgb.push(c, c, c)
      if (!i) continue
      const a = (i - 1) * n + k,
        b = (i - 1) * n + ((k + 1) % n)
      faces.push(a, a + n, b, b, a + n, b + n)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  return geo
}

function gondola(p: Mason) {
  p.model('Gondola', hull, 'wood', 0x201c1a, 0, 0, 0)
  for (const sign of sides) {
    for (let i = -9; i < 9; i++) {
      const a = i / 9,
        b = (i + 1) / 9
      p.bar(
        'pipe',
        gold,
        3.438 * a,
        0.594 + 0.421 * a * a + 0.392 * a ** 6,
        0.661 * sign * (1 - 0.947 * a * a) + a * 0.133,
        3.438 * b,
        0.594 + 0.421 * b * b + 0.392 * b ** 6,
        0.661 * sign * (1 - 0.947 * b * b) + b * 0.133,
        0.047,
      )
    }
    p.add('timber', ruby, 0.939 * sign, 0.56, 0.035, 1.059, 0.243, 0.962)
    p.add('cast', ruby, 1.361 * sign, 0.838, 0.029, 0.22, 0.769, 1.055, 0, -0.243 * sign)
    p.add('metal', gold, 1.451 * sign, 1.186, 0.027, 0.161, 0.073, 1.134)
  }
  p.bar('wood', rope, -2.628, 0.024, -0.991, -0.93, 1.054, 0.912, 0.085)
  p.bar('timber', oak, -2.87, 0.024, -1.301, -2.42, 0.091, -0.711, 0.169, 0.081)
  // Six teeth on the iron prow correspond to Venice's six districts.
  p.bar('metal', quartz, 3.257, 0.804, 0.131, 3.729, 2.188, 0.141, 0.135, 0.117)
  p.add('cast', quartz, 3.693, 2.178, 0.144, 0.481, 0.337, 0.147, 0, 0.281)
  for (let j = 0; j < 6; j++) p.add('metal', quartz, 3.652 + j * 0.051, 1.403 + j * 0.108, 0.138, 0.326, 0.065, 0.114)
  p.add('pipe', brass, -2.174, 1.123, 0.042, 0.054, 0.966, 0.054)
  p.add('lens', honey, -2.174, 1.632, 0.042, 0.241, 0.331, 0.24)
  p.lamp(honey, -2.174, 1.639, 0.042, 7)
}

function colonnade(p: Mason) {
  for (const sign of sides) {
    p.scope(sign * 1.136, 0, -0.422, 0, p => arch(p, marble, ivory, 2.275, 1.962, 0.333, 0.63))
    p.add('block', ruby, sign * 1.597, 3.214, -0.465, 1.136, 0.782, 0.597)
    p.add('block', jade, sign * 1.417, 0.092, 0.492, 1.746, 0.251, 1.676)
  }
  p.add('block', ivory, 0, 3.68, -0.517, 5.301, 0.374, 1.236)
  p.add('block', gold, 0, 3.521, 0.096, 5.186, 0.086, 0.117)
  p.add('block', jade, 0, 3.934, -0.407, 5.416, 0.172, 1.429)
  for (let i = -8; i <= 8; i++) p.add('block', marble, i * 0.292, 3.305, 0.129, 0.177, 0.284, 0.143)
}

function canal(p: Mason, w: number, d: number) {
  waterline(p, 0, 0, w, d, 0x245e69)
  for (const sign of sides) {
    p.add('block', marble, 0, 0.071, sign * d * 0.5, w + 0.527, 0.249, 0.29)
    p.add('block', mortar, sign * w * 0.5, 0.014, 0, 0.307, 0.183, d)
    p.add('block', jade, 0, 0.136, sign * (d * 0.5 - 0.164), w - 0.332, 0.082, 0.084)
  }
}

function quays(s: Survey) {
  s.path(0.557, (p, i) => {
    const x = sin(i * 0.367) * 0.095
    p.add('block', i % 3 ? 0x7d7770 : 0x89857a, x, -0.062, 0, 2.131, 0.079, 0.551)
    for (const sign of sides) {
      p.add('block', ivory, x + 1.178 * sign, -0.042, 0, 0.169, 0.062, 0.524)
      p.add('block', jade, x + 1.311 * sign, -0.057, 0, 0.096, 0.073, 0.538)
    }
  })
  s.head(9.747, 5.121, p => {
    canal(p, 9.034, 4.43)
    for (const sign of sides) {
      mooring(p, sign * 3.974, 1.666, ruby)
      mooring(p, sign * 3.977, -1.582, jade)
    }
    p.motion(
      'Canal ferry',
      0,
      0.067,
      0,
      p => gondola(p),
      (g, t) => {
        g.rotation.x = 0.066 * sin(1.533 * t)
        g.rotation.z = 0.022 * sin(0.73 * t)
        g.position.y = 0.052 * sin(t * 1.42)
      },
    )
    line(p, rope, -3.984, 1.921, -1.595, 3.981, 1.921, -1.595, 0.664)
    for (let i = 0; i < 9; i++) {
      const f = (i + 0.5) / 9
      p.add('lens', honey, -3.984 + 7.962 * f, 1.851 - 0.664 * 4 * f * (1 - f), -1.6, 0.128, 0.176, 0.129)
    }
  })
  s.entrance(5.812, 3.715, p => colonnade(p), -0.161)
  s.scatter(12, 5.817, 4.329, (p, i) => {
    if (i % 2 === 0) colonnade(p)
    else {
      canal(p, 4.994, 3.44)
      for (const sign of sides) mooring(p, sign * 1.61, 1.242, sign === 1 ? jade : ruby)
    }
  })
}

function mask(p: Mason, sign: number) {
  const tint = sign === 1 ? ivory : 0x354162,
    ink = sign === 1 ? night : gold
  p.add('ball', tint, 0, 0.124, 0, 1.579, 1.772, 0.749)
  p.add('ball', tint, 0, -0.379, 0.026, 1.186, 1.042, 0.618)
  for (const side of sides) {
    p.add('ball', ink, side * 0.333, 0.209, 0.351, 0.463, 0.198, 0.111, 0.296 * side, 0.289 * side * sign)
    p.add('ball', brass, 0.341 * side, 0.403, 0.329, 0.533, 0.091, 0.132, 0.397 * side, 0.278 * side * sign)
    p.add('ball', ruby, side * 0.443, -0.117, 0.287, 0.175, 0.18, 0.083, 0.614 * side)
    p.add('bud', gold, side * 0.756, 0.423, 0.033, 0.326, 0.992, 0.197, 0.173, -0.674 * side)
    p.add('ball', ink, side * 0.133, -0.496, 0.309, 0.337, 0.064, 0.071, 0.328 * side, 0.347 * sign * side)
  }
  p.add('bud', tint, 0, 0.009, 0.433, 0.349, 0.643, 0.506)
  p.add('bud', gold, 0, 0.887, 0.244, 0.384, 0.664, 0.252)
  p.add('lens', 0x6cf0dc, 0, 0.861, 0.364, 0.166, 0.212, 0.157)
}

function theatre(s: Survey) {
  s.path(0.839, (p, i) => {
    p.add('timber', i % 3 ? 0x682434 : 0x852d37, 0, -0.062, 0, 2.309, 0.076, 0.846)
    for (const sign of sides) {
      p.add('metal', brass, 1.059 * sign, -0.017, 0, 0.07, 0.029, 0.849)
      p.add('metal', brass, 0.886 * sign, -0.018, 0, 0.119, 0.024, 0.119, PI / 4)
    }
  })
  s.head(9.716, 4.926, p => {
    p.add('block', marble, 0, 0.241, -0.213, 8.981, 0.567, 3.355)
    p.add('block', ivory, 0, 0.183, 1.548, 5.736, 0.391, 0.704)
    p.add('block', ruby, 0, 0.081, 2.047, 5.156, 0.239, 0.562)
    p.add('velvet', night, 0, 2.629, -1.612, 7.812, 4.403, 0.347)
    for (const sign of sides) {
      const x = sign * 3.899
      p.add('column', jade, x, 2.358, 0.06, 0.667, 4.581, 0.672)
      for (const y of [0.647, 1.019, 4.063, 4.544]) p.add('drum', gold, x, y, 0.06, 0.894, 0.238, 0.88)
      p.add('velvet', ruby, sign * 2.888, 2.697, 0.433, 1.849, 4.278, 0.826, 0, -sign * 0.156)
      p.add('metal', brass, sign * 2.804, 1.982, 0.727, 1.903, 0.113, 0.171, 0, -0.167 * sign)
      p.add('pipe', gold, sign * 2.276, 1.726, 0.801, 0.091, 0.641, 0.099)
      p.add('ball', gold, sign * 2.276, 1.414, 0.801, 0.217, 0.328, 0.215)
      p.add('pipe', brass, sign * 1.097, 3.832, 1.163, 0.037, 1.591, 0.039)
      p.motion(
        sign === 1 ? 'Comedy' : 'Tragedy',
        sign * 1.097,
        2.239,
        1.163,
        p => mask(p, sign),
        (g, t) => {
          g.rotation.y = 0.345 * sin(0.785 * t + 0.671 * sign)
          g.rotation.z = sign * (0.163 + 0.158 * sin(t * 0.838))
          g.position.y = 0.187 * sign * cos(t * 1.34)
        },
      )
      p.lamp(0xff9d48, sign * 1.579, 2.291, 1.438, 8.9)
    }
    for (let j = -5; j <= 5; j++) {
      p.add('metal', night, j * 0.469, 0.392, 1.711, 0.216, 0.132, 0.24)
      p.add('lens', honey, j * 0.469, 0.451, 1.717, 0.152, 0.128, 0.167)
    }
    p.add('block', marble, 0, 4.836, 0, 8.998, 0.523, 2.717)
    p.add('block', gold, 0, 4.797, 1.398, 8.974, 0.137, 0.107)
    for (let j = -13; j <= 13; j++) p.add('lens', honey, j * 0.319, 4.599, 1.348, 0.127, 0.127, 0.128)
    p.add('ring', gold, 0, 5.114, 0.937, 1.519, 1.519, 3.283)
    p.add('ball', jade, 0, 5.114, 0.928, 1.379, 1.379, 0.679)
    p.add('bud', gold, 0, 5.168, 1.304, 0.451, 1.141, 0.249)
  })
  s.entrance(5.814, 4.137, p => {
    colonnade(p)
    for (const sign of sides) p.add('velvet', ruby, 1.614 * sign, 1.406, -0.966, 1.634, 2.831, 0.538, 0, 0.151 * sign)
  })
  s.scatter(14, 5.617, 4.224, (p, i) => {
    if (i % 2 === 0) colonnade(p)
    else {
      for (const sign of sides) {
        const x = 1.763 * sign
        p.add('column', jade, x, 1.611, -0.277, 0.618, 3.416, 0.611)
        p.add('drum', brass, x, 3.297, -0.28, 0.884, 0.249, 0.884)
        p.add('lens', honey, x, 3.602, -0.276, 0.445, 0.501, 0.447)
      }
      p.add('pipe', gold, 0, 3.173, -0.275, 0.183, 3.635, 0.174, 0, PI / 2)
      p.add('velvet', ruby, 0, 1.64, -0.277, 3.391, 3.138, 0.628)
    }
  })
}

function tideclock(s: Survey) {
  s.path(0.724, (p, i) => {
    for (let j = -1; j <= 1; j++) {
      p.add('block', (i + j) % 2 ? 0x6f7473 : 0x3c5459, j * 0.738, -0.051, 0, 0.721, 0.064, 0.715)
      if (j !== 0) p.add('metal', brass, 1.119 * j, -0.024, 0, 0.061, 0.041, 0.717)
    }
  })
  s.head(8.736, 5.228, p => {
    p.add('block', mortar, 0, 0.133, -0.431, 7.625, 0.481, 3.283)
    p.mount(1.009, 0.805, p => {
      p.add('block', jade, 0, 2.486, -0.863, 5.132, 4.626, 1.276)
      for (const sign of sides) {
        const x = sign * 2.811
        p.add('block', marble, x, 2.679, -0.542, 0.618, 5.451, 1.721)
        p.add('block', ivory, x, 5.273, -0.562, 0.891, 0.282, 2.017)
        p.add('ball', brass, x, 5.681, -0.551, 0.641, 0.703, 0.646)
        p.add('column', ivory, x, 2.037, 0.381, 0.531, 4.128, 0.534)
        p.add('drum', gold, x, 4.081, 0.381, 0.737, 0.245, 0.701)
        p.add('drum', gold, x, 0.47, 0.381, 0.771, 0.332, 0.764)
        p.add('block', mortar, sign * 3.511, 1.19, -0.794, 1.163, 2.462, 1.384)
        p.add('lens', honey, sign * 3.502, 2.73, -0.749, 0.387, 0.741, 0.433)
      }
      p.add('block', ivory, 0, 5.071, -0.729, 5.109, 0.276, 1.473)
      p.add('drum', night, 0, 2.669, 0.024, 4.863, 0.352, 4.863, 0, 0, PI / 2)
      p.add('ring', brass, 0, 2.669, 0.219, 4.892, 4.892, 4.247)
      p.add('ring', copper, 0, 2.669, 0.268, 3.818, 3.818, 3.437)
      for (let j = 0; j < 24; j++) {
        const a = (j * turn) / 24
        p.add(
          'metal',
          j % 3 ? ivory : gold,
          2.097 * sin(a),
          2.669 + 2.097 * cos(a),
          0.261,
          j % 3 ? 0.062 : 0.158,
          j % 3 ? 0.246 : 0.37,
          0.129,
          0,
          -a,
        )
      }
      p.motion(
        'Tidal clock',
        0,
        2.669,
        0.524,
        p => {
          spokes(p, 1.529, 8, brass, gold)
          p.add('drum', jade, 0, 0, 0.04, 1.819, 0.155, 1.819, 0, 0, PI / 2)
          p.add('lens', 0x61dfec, 0, 0, 0.147, 0.588, 0.591, 0.329)
          p.add('metal', gold, 0, 0.783, 0.221, 0.143, 2.422, 0.089)
          for (const sign of sides)
            p.bar('metal', gold, 0.197 * sign, 1.756, 0.226, 0, 2.179, 0.226, 0.126, 0.097)
          p.add('lens', 0xddd8c9, 1.367, 0, 0.151, 0.553, 0.546, 0.542)
          p.add('lens', honey, -1.389, 0, 0.156, 0.569, 0.563, 0.569)
        },
        (g, t) => {
          g.rotation.z = -t * 0.152
        },
      )
    })
    waterline(p, 0, 1.743, 6.263, 1.36, 0x196771)
    p.add('block', ivory, 0, 0.044, 2.401, 6.934, 0.201, 0.287)
    p.lamp(0x71dbe4, 0, 1.344, 1.211, 14)
  })
  s.entrance(5.712, 4.245, p => {
    canal(p, 4.842, 3.532)
    for (const sign of sides) mooring(p, sign * 1.787, -0.942, jade)
    line(p, rope, -1.789, 1.998, -0.939, 1.791, 1.998, -0.939, 0.527)
    p.scope(0, 1.094, -0.941, 0, p => spokes(p, 0.814, 8, brass, iron))
  })
  s.scatter(14, 5.636, 4.213, (p, i) => {
    if (i % 3 === 0) colonnade(p)
    else {
      for (const sign of sides) {
        p.add('column', marble, sign * 1.604, 1.273, -0.737, 0.731, 2.619, 0.733)
        p.add('drum', gold, sign * 1.604, 2.608, -0.733, 0.938, 0.261, 0.939)
      }
      p.add('block', jade, 0, 2.953, -0.761, 4.727, 0.45, 1.485)
      p.scope(0, 1.771, -0.771, 0, p => spokes(p, 1.052, 8, copper, brass))
      waterline(p, 0, 0.476, 3.991, 2.191, 0x1d626b)
    }
  })
}
export function venice(s: Survey) {
  s.border('block', marble, s.phase === 2 ? honey : 0x54dbc8)
  if (s.phase === 1) quays(s)
  else if (s.phase === 2) theatre(s)
  else tideclock(s)
}
