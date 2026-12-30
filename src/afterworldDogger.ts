import * as T from 'three'
import {
  type Mason,
  type Survey,
  bone,
  copper,
  gold,
  iron,
  oak,
  PI,
  pitch,
  rope,
  sin,
  cos,
  sides,
  tar,
  turn,
} from './afterworldKit.ts'
import { boards, buoy, capstan, line } from './afterworldCraft.ts'

const bog = 0x392d26,
  bark = 0x594638,
  bleached = 0x9d8b72,
  lichen = 0x626337
const orange = 0xf56724,
  ship = 0xa62b1c,
  frost = 0xc6d4cc,
  lamp = 0xffc777,
  signal = 0xff5d2e

/** Ancient salt-killed oaks. The curved trunk splits at the crown,
 * roots spreading in the opposite direction to the prevailing wind. */
function snag(p: Mason, x: number, z: number, h: number, n: number) {
  const sway = cos(n * 1.336)
  p.scope(x, 0, z, n * 0.733, p => {
    p.bar('wood', bog, 0, -0.17 * h, 0, 0.117 * h, 0.389 * h, 0.051 * h, 0.221 * h)
    p.bar('wood', bark, 0.106 * h, 0.331 * h, 0.043 * h, 0.071 * h, 0.782 * h, 0.062 * h, 0.161 * h)
    p.bar('wood', bark, 0.071 * h, 0.728 * h, 0.049 * h, 0.176 * h, h, 0.111 * h, 0.079 * h)
    for (let i = 0; i < 6; i++) {
      const t = (turn * i) / 6
      const u = sin(t),
        v = cos(t),
        l = h * (0.287 + 0.087 * sin(t * 3.34 + n))
      p.bar('wood', bog, u * l, -0.023, v * l, 0.031 * h, h * 0.249, 0.022 * h, 0.133 * h)
      if (i % 2 !== 0) continue
      const x = 0.114 * h + u * h * 0.299,
        z = 0.047 * h + v * h * 0.278
      const y = h * (0.575 + 0.118 * cos(t + n * 0.74))
      p.bar('wood', bark, 0.089 * h, y, 0, x, 0.772 * h, z, 0.092 * h)
      p.bar('wood', bleached, x, 0.771 * h, z, x + 0.025 * h, 0.94 * h, z - 0.047 * h, 0.051 * h)
      p.bar(
        'wood',
        bark,
        x * 0.841,
        0.745 * h,
        z * 0.78,
        x + u * h * 0.114,
        0.728 * h + h * 0.114 * sway,
        z + 0.106 * h * v,
        0.05 * h,
      )
    }
    p.add('rock', lichen, 0.056 * h, 0.033 * h, 0.09 * h, 0.51 * h, 0.19 * h, 0.392 * h)
  })
}

/** Interlocking antler forks mounted over the old crossing. */
function antlers(p: Mason) {
  p.add('ball', bone, 0, 0.003, 0, 0.717, 0.793, 0.518)
  p.add('bud', bone, 0, -0.366, 0.089, 0.581, 0.916, 0.537)
  for (const sign of sides) {
    p.add('ball', pitch, 0.214 * sign, -0.046, 0.224, 0.211, 0.259, 0.129, 0.312 * sign)
    p.add('bud', bog, 0.078 * sign, -0.546, 0.228, 0.085, 0.224, 0.09)
    p.bar('wood', bone, 0.209 * sign, 0.211, 0, 0.943 * sign, 0.429, -0.061, 0.158)
    p.bar('wood', bone, 0.943 * sign, 0.429, -0.061, 1.363 * sign, 0.951, -0.099, 0.147)
    p.bar('wood', bone, 1.363 * sign, 0.951, -0.099, 1.845 * sign, 1.193, -0.352, 0.097)
    p.bar('wood', bone, 1.845 * sign, 1.193, -0.352, 1.865 * sign, 1.496, -0.342, 0.067)
    for (let j = 0; j < 4; j++) {
      const u = 0.478 + j * 0.318,
        v = j < 2 ? 0.271 + j * 0.124 : 0.646 + (j - 2) * 0.34
      p.bar('wood', bone, u * sign, v, -0.081, (u - 0.126) * sign, v + 0.212, 0.088, 0.091)
      p.bar('wood', bone, (u - 0.126) * sign, v + 0.212, 0.088, (u - 0.13) * sign, v + 0.556 + 0.251 * cos(j), -0.042, 0.062)
    }
  }
}

function forest(s: Survey) {
  s.path(0.613, (p, i) => {
    const x = 0.322 * sin(i * 0.242)
    for (const sign of sides) {
      if ((i + sign) % 3 === 1) continue
      p.add('rock', i % 3 ? bleached : bark, x + sign * 0.389, -0.057, 0, 0.641, 0.109, 0.588, 0.147 * i)
      if (i % 5 === 3) p.add('wood', bog, x + sign * 1.213, 0.085, 0, 0.241, 0.413, 0.264, 0, 0.253 * sign)
    }
  })
  s.head(9.869, 5.477, p => {
    for (const sign of sides) {
      snag(p, 2.781 * sign, -0.41, 4.432 + 0.518 * sign, sign * 3)
      p.add('wood', bark, sign * 1.777, 1.529, 0.154, 0.241, 3.271, 0.241, 0, -0.071 * sign)
      p.add('pipe', rope, sign * 1.876, 2.741, 0.146, 0.338, 0.427, 0.336, 0, -0.071 * sign)
    }
    p.add('wood', bog, 0, 2.923, 0.164, 0.343, 5.629, 0.34, 0, PI / 2 - 0.024)
    p.scope(0, 2.968, 0.36, 0, p => antlers(p))
    // The amber pendant turns on a cord below the old offering.
    p.motion(
      'Amber offering',
      0,
      2.719,
      0.269,
      p => {
        p.add('pipe', rope, 0, -0.617, 0, 0.05, 1.237, 0.05)
        p.add('ring', gold, 0, -1.543, 0, 0.832, 0.783, 1.993)
        p.add('lens', 0xffad48, 0, -1.541, 0, 0.427, 0.689, 0.245)
        p.lamp(0xff9f40, 0, -1.647, 0.11, 11, 6)
      },
      (g, t) => {
        g.rotation.y = 0.529 * sin(0.759 * t)
        g.rotation.z = 0.137 * sin(2.14 * t)
      },
    )
    for (let j = -2; j <= 2; j++)
      p.add('rock', j % 2 ? bog : bleached, j * 0.624, 0.051, 1.609 + 0.112 * cos(j), 0.731, 0.333, 0.933, j * 0.713)
  })
  s.entrance(
    5.824,
    5.379,
    p => {
      snag(p, -0.689, -0.326, 4.181, 3)
      p.add('wood', bog, 0, 0.293, 1.233, 0.638, 4.437, 0.638, 0.085, 1.529)
      p.add('wood', bleached, 2.196, 0.199, 1.022, 0.567, 0.16, 0.562, 0.085, 1.529)
    },
    0.012,
  )
  s.scatter(22, 5.617, 4.884, (p, i) => {
    snag(p, -0.593, 0, 3.486 + 0.983 * cos(i * 2.519), i)
    p.add('wood', i % 2 ? bog : bleached, 1.484, 0.49, 0.695, 0.672, 1.703, 0.699, 0.45, -0.289)
    if (i % 3 === 0) p.add('wood', bog, 0.306, 0.189, -1.058, 0.584, 3.349, 0.548, 0.374, 1.496)
  })
}

/** A reed shelter with a narrow cut for the doorway. Each ring
 * overlaps the one below like a layer of thatch, leaving a smoke hole. */
function thatch() {
  const n = 20,
    pos: number[] = [],
    rgb: number[] = [],
    faces: number[] = []
  for (let h = 0; h < 4; h++)
    for (let i = 0; i <= n; i++) {
      const gap = h < 2 ? 0.364 : 0.061,
        a = gap + ((turn - gap) * i) / n
      for (let sign = 0; sign < 2; sign++) {
        const t = (h + sign * 1.18) * 0.225
        const r = 0.522 - 0.476 * t + 0.012 * cos(5.134 * i)
        const tone = (0.631 + 0.293 * sign) * (0.938 + 0.168 * sin(i * 7.301 + h))
        pos.push(r * sin(a), t + 0.009 * cos(i), r * cos(a))
        rgb.push(tone, tone, tone * 0.924)
      }
      if (i === 0) continue
      const j = pos.length / 3 - 4
      faces.push(j, j + 2, j + 1, j + 1, j + 2, j + 3)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  return geo
}

function hut(p: Mason, r: number, h: number) {
  p.model('Reed shelter', thatch, 'cloth', 0xbd8749, 0, 0.452, 0, r, h, r)
  for (let j = 0; j < 13; j++) {
    const a = (turn * (j + 1)) / 14
    p.arc('wood', bark, 0, 0, a, 0.461 * r, 0.348, 0.137, 0.927, 0.139)
    for (let i = 0; i < 3; i++) p.arc('timber', i === 1 ? tar : oak, 0, 0, a, 0.459 * r, 0.099 + 0.17 * i, 0.219 * r, 0.186, 0.117)
    if (j % 2 === 0)
      p.bar('wood', bark, 0.417 * r * sin(a), 0.391, 0.453 * r * cos(a), 0.04 * r * sin(a), h + 0.61, 0.034 * r * cos(a), 0.096)
  }
  p.add('column', bog, 0, 0.081, 0, 0.813 * r, 0.243, 0.814 * r)
  for (const sign of sides)
    p.bar('wood', rope, 0.204 * r * sign, 0.211, 0.477 * r, -0.033 * r * sign, 0.647 + 0.689 * h, 0.211 * r, 0.118)
  p.add('light', 0xfb924c, 0, 0.672, 0.156, 0.198, 0.183, 0.212)
}

function rack(p: Mason) {
  for (const sign of sides) p.bar('wood', tar, 1.523 * sign, -0.134, 0, 1.692 * sign, 2.219, 0, 0.139)
  p.add('wood', oak, 0, 1.946, 0, 0.171, 3.871, 0.177, 0, PI / 2)
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.413,
      y = 1.376 + 0.146 * cos(i * 2.621)
    p.bar('pipe', rope, x, 1.951, 0, x, y, 0, 0.029)
    p.add('ball', i % 2 ? 0x7d9d97 : bleached, x, y - 0.208, 0.008, 0.294, 0.649, 0.178, 0, 0.164 * cos(i))
    p.add('bud', bone, x - 0.044, y - 0.581, 0.012, 0.311, 0.306, 0.104, 0, 0.241)
  }
}

function village(s: Survey) {
  boards(s, true)
  s.head(9.334, 6.212, p => {
    for (const sign of sides) p.scope(sign * 2.43, 0, -0.817, -0.351 * sign, p => hut(p, 3.875, 3.173 + sign * 0.367))
    p.add('column', bog, 0, 0.012, 1.584, 2.086, 0.164, 2.086)
    for (let i = 0; i < 12; i++) p.arc('rock', i % 2 ? bark : bleached, 0, 1.584, (i * turn) / 12, 0.996, 0.112, 0.661, 0.389, 0.39)
    for (const sign of sides) {
      p.add('wood', tar, 0, 0.271, 1.587, 0.222, 1.47, 0.222, 0.762 * sign, PI / 2)
      p.bar('wood', bark, sign * 1.187, 0.013, 1.575, sign * 0.918, 1.966, 1.581, 0.127)
    }
    p.add('wood', tar, 0, 1.754, 1.581, 0.119, 2.597, 0.119, 0, PI / 2)
    p.add('ring', iron, 0, 1.442, 1.581, 0.512, 0.797, 0.445)
    p.add('ball', pitch, 0, 0.899, 1.581, 0.946, 0.803, 0.934)
    p.add('drum', copper, 0, 1.188, 1.581, 0.879, 0.123, 0.876)
    p.add('drum', bog, 0, 1.251, 1.581, 0.748, 0.064, 0.73)
    p.motion(
      'Hearth',
      0,
      0.234,
      1.581,
      p => {
        for (let j = 0; j < 7; j++) {
          const a = (j * turn) / 7
          p.add('lens', j % 2 ? 0xff932d : 0xfcc46d, 0.407 * sin(a), 0.224, 0.418 * cos(a), 0.183, 0.397 + 0.141 * sin(j), 0.171)
        }
        p.lamp(0xff8935, 0, 0.294, 0.219, 19, 6.9)
      },
      (g, t) => {
        g.scale.y = 0.922 + 0.204 * sin(8 * t) + 0.196 * sin(14.98 * t)
        g.rotation.y = 0.134 * t
      },
    )
  })
  s.entrance(
    5.123,
    3.38,
    p => {
      rack(p)
      for (const sign of sides) p.add('rock', lichen, 1.667 * sign, 0.113, 0.586, 0.789, 0.463, 0.889)
    },
    0.229,
  )
  s.scatter(14, 5.506, 5.614, (p, i) => {
    if (i % 3 === 0) rack(p)
    else hut(p, 4.156 + 0.378 * cos(i), 2.731 + 0.683 * sin(i))
  })
}

/** A trim displacement hull with a raked stem, transom, knuckle and
 * sheer line. The keel is deliberately high, grounded on the mud. */
function lifeboat() {
  const stations = [
    // keel x, sheer x, half beam, bulwark height
    [-4.33, -4.58, 1.1, 1.471],
    [-3.29, -3.39, 1.341, 1.446],
    [-1.42, -1.51, 1.479, 1.396],
    [0.828, 0.889, 1.456, 1.514],
    [2.539, 2.823, 1.192, 1.771],
    [3.457, 3.894, 0.702, 2.003],
    [3.922, 4.724, 0.061, 2.296],
  ]
  const pos: number[] = [],
    rgb: number[] = [],
    faces: number[] = []
  const loops = [
    [1, 1],
    [0.967, 0.639],
    [0.753, 0.217],
    [0.198, 0],
    [-0.198, 0],
    [-0.753, 0.217],
    [-0.967, 0.639],
    [-1, 1],
  ]
  const n = loops.length
  for (let j = 0; j < stations.length; j++) {
    const [base, top, r, h] = stations[j]
    for (let k = 0; k < n; k++) {
      const [u, v] = loops[k],
        q = 0.412 + v * 0.588
      pos.push(base + (top - base) * v, h * v, u * r)
      rgb.push(q, q, q)
      if (!j) continue
      const a = (j - 1) * n + k,
        b = (j - 1) * n + ((k + 1) % n)
      faces.push(a, b, a + n, b, b + n, a + n)
    }
  }
  for (let i = 1; i < n - 1; i++) {
    const j = (stations.length - 1) * n
    faces.push(0, i + 1, i, j, j + i, j + i + 1)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  return geo
}

function ring(p: Mason, x: number, y: number, z: number) {
  p.add('ring', bone, x, y, z, 0.804, 0.804, 2.876)
  for (let j = 0; j < 16; j++) {
    const a = (turn * j) / 16
    p.add('cast', j % 4 === 0 ? bone : orange, x + 0.338 * sin(a), y + 0.338 * cos(a), z, 0.149, 0.158, 0.146, 0, -a)
  }
}

/** Painted registration mark, including the open counter. Set on the
 * pilothouse roof so the normal play camera sees it before boarding. */
function nine() {
  const shape = new T.Shape()
  shape.moveTo(-0.136, -0.5)
  shape.lineTo(0.174, -0.067)
  shape.bezierCurveTo(-0.326, -0.237, -0.52, 0.47, -0.047, 0.493)
  shape.bezierCurveTo(0.271, 0.532, 0.414, 0.261, 0.23, -0.063)
  shape.lineTo(-0.038, -0.5)
  shape.closePath()
  const hole = new T.Path()
  hole.absellipse(-0.023, 0.209, 0.154, 0.157, 0, turn, true, 0)
  shape.holes.push(hole)
  return new T.ShapeGeometry(shape, 14)
}

function vessel(p: Mason) {
  p.model('Grounded rescue boat', lifeboat, 'steel', ship, 0, 0.084, 0)
  for (const sign of sides) {
    const a = sign * 1.45
    p.bar('metal', pitch, -4.589, 1.539, sign * 1.108, -1.488, 1.497, a, 0.167)
    p.bar('metal', pitch, -1.488, 1.497, a, 0.906, 1.588, a, 0.161)
    p.bar('metal', pitch, 0.906, 1.588, a, 2.815, 1.844, sign * 1.22, 0.164)
    p.bar('metal', pitch, 2.815, 1.844, sign * 1.22, 3.884, 2.094, sign * 0.711, 0.159)
    p.bar('metal', pitch, 3.884, 2.094, sign * 0.711, 4.751, 2.392, sign * 0.073, 0.157)
    for (let j = 0; j < 4; j++) {
      const t = j / 3
      p.add('pipe', iron, 2.036 + t * 2.301, 2.101 + 0.476 * t, sign * (1.189 - 0.846 * t), 0.057, 0.822, 0.054)
    }
    p.bar('pipe', frost, 2.036, 2.502, sign * 1.189, 4.337, 2.986, sign * 0.343, 0.063)
    p.bar('metal', frost, 0.416, 0.396, a * 0.836, 0.976, 1.571, a, 0.326)
    p.bar('metal', frost, 0.836, 0.396, a * 0.818, 1.391, 1.571, a * 0.987, 0.149)
  }
  p.add('cast', orange, -0.429, 2.056, 0, 4.027, 1.439, 2.476)
  p.add('cast', bone, -0.362, 2.736, 0, 3.852, 0.193, 2.406)
  p.add('cast', pitch, -0.262, 3.138, 0, 3.227, 0.941, 2.256)
  for (let j = 0; j < 4; j++) {
    const x = -1.477 + j * 0.812
    p.add('cast', j === 3 ? 0xf3a249 : 0x337488, x, 3.178, 1.113, 0.627, 0.585, 0.116, 0, 0.011)
    p.add('metal', iron, x, 3.041, 1.188, 0.044, 0.427, 0.032, 0, -0.693)
  }
  p.add('cast', frost, -0.327, 3.618, 0, 3.876, 0.244, 2.684)
  p.add('cast', orange, -0.327, 3.743, 0, 3.619, 0.091, 2.524)
  p.model('Nine', nine, 'light', 0xffffff, 0.627, 3.799, 0.047, 1.872, 2.045, 1, 0, 0, -PI / 2)
  p.add('cast', iron, -1.312, 3.89, -0.247, 0.618, 0.629, 0.627)
  p.add('drum', frost, -1.312, 4.261, -0.247, 0.764, 0.263, 0.771)
  p.add('metal', iron, -0.355, 4.852, 0, 0.136, 2.412, 0.14)
  p.add('metal', frost, -0.346, 5.264, 0, 2.194, 0.127, 0.144)
  p.add('metal', iron, -0.329, 5.713, 0, 1.317, 0.089, 0.154)
  p.add('cast', ship, -0.498, 2.111, 1.244, 0.866, 1.171, 0.103)
  p.model('Nine', nine, 'light', 0xffffff, -0.489, 2.124, 1.315, 0.979, 0.932, 1)
  ring(p, -1.645, 2.054, 1.273)
  ring(p, 0.724, 2.054, 1.273)
  p.add('cast', iron, -3.492, 1.475, 0, 1.677, 0.398, 1.713)
  p.add('cast', orange, -3.413, 1.981, 0, 1.541, 0.573, 1.217)
  for (const sign of sides) p.add('metal', iron, -3.42 + sign * 0.414, 1.991, 0, 0.134, 0.631, 1.238)
  // The hull is grounded. Only the rubber fenders hanging on their
  // hawsers respond to the remaining water movement.
  p.motion(
    'Nine fenders',
    -0.366,
    1.641,
    1.594,
    p => {
      for (const x of [-3.016, -1.491, 1.617]) {
        p.bar('pipe', rope, x, 0.009, -0.071, x, -0.411, 0.106, 0.064)
        p.add('ring', pitch, x, -0.634, 0.119, 0.689, 0.69, 3.271)
        p.add('ring', iron, x, -0.625, 0.119, 0.471, 0.473, 2.053)
      }
    },
    (g, t) => {
      g.rotation.x = -0.14 + 0.181 * sin(1.747 * t)
    },
  )
  p.add('lens', 0x69e4ab, -1.421, 5.394, 0, 0.163, 0.199, 0.166)
  p.add('lens', signal, 0.678, 5.394, 0, 0.163, 0.199, 0.166)
  line(p, iron, -4.271, 1.539, 0, -0.346, 5.283, 0, 0.204, 0.038)
  line(p, iron, -0.346, 5.283, 0, 4.516, 2.351, 0, 0.266, 0.037)
  p.lamp(0xffb258, 1.133, 3.117, 1.651, 12)
  // 3 short, 3 long, 3 short. Beat gaps are explicit; the mast light
  // is lent from the same local light pool as every other lamp.
  p.motion(
    'SOS',
    -0.351,
    6.107,
    0,
    p => {
      p.add('lens', signal, 0, 0, 0, 0.293, 0.311, 0.291)
      p.lamp(0xff4b17, 0, 0.163, 0, 14, 7)
    },
    (g, t) => {
      const beat = Math.floor(t * 4.4) % 34
      g.visible = beat < 6 ? beat % 2 === 0 : beat < 18 ? (beat - 6) % 4 !== 3 : beat < 23 && beat % 2 === 0
    },
  )
}

function wreck(s: Survey) {
  s.path(0.614, (p, i) => {
    const x = 0.317 * cos(i * 0.311)
    p.add('timber', i % 3 ? 0x795b43 : 0x655240, x, -0.06, 0, 2.186, 0.099, 0.568, 0.061 * sin(i * 0.311))
    for (const sign of sides) {
      p.add('metal', iron, x + 0.911 * sign, -0.006, 0, 0.076, 0.021, 0.079)
      if (i % 4 === 2) p.add('metal', orange, x + sign * 0.854, 0.004, 0, 0.34, 0.031, 0.072)
    }
  })
  s.head(
    10.378,
    5.626,
    p => {
      p.scope(0, 0.204, -0.187, 0, p => vessel(p), 0.057, 0.097)
      for (const sign of sides) {
        p.add('rock', bog, sign * 2.471, 0.124, 1.163, 2.032, 0.682, 2.043)
        p.add('rock', bleached, sign * 1.839, 0.143, -1.559, 1.917, 0.618, 1.122)
        buoy(p, sign * 4.838, 1.856)
      }
    },
    -0.061,
  )
  // A low landing, below the step threshold, leads from the last
  // relay to Nine. Keep the 2.5 m boarding mark and its approach clear.
  const quay = s.way[1]
  s.p.scope(quay.x, 0, quay.y, 0, p => {
    for (let i = 0; i < 10; i++) {
      const z = -(2.439 + i * 0.367),
        h = i * 0.017
      p.add(i < 2 ? 'cast' : 'timber', i < 2 ? 0xf6f3e5 : i % 3 ? oak : rope, 0, h - 0.058, z, 2.668, 0.144, 0.352)
      for (const sign of sides) {
        p.add('metal', iron, sign * 1.117, h + 0.012, z, 0.081, 0.035, 0.092)
        p.add('metal', i % 4 ? iron : orange, sign * 1.262, h + 0.018, z, 0.104, 0.088, 0.386)
      }
    }
    for (const sign of sides) {
      p.add('light', lamp, sign * 1.286, 0.219, -5.684, 0.147, 0.097, 0.246)
      p.lamp(lamp, sign * 1.49, 0.466, -5.683, 4, 3.55)
    }
  })
  s.entrance(5.767, 4.149, p => {
    capstan(p, -1.372, 0.413, 1.677)
    capstan(p, 1.372, -0.839, 1.276)
    line(p, rope, -1.372, 1.172, 0.414, 1.372, 1.061, -0.831, 0.427, 0.087)
    p.add('timber', tar, 0, 0.157, 0.883, 0.194, 3.912, 0.211, -0.315, PI / 2)
  })
  s.scatter(17, 5.639, 4.197, (p, i) => {
    if (i % 3 === 0) {
      snag(p, -0.315, -0.053, 3.649, i)
      buoy(p, 1.846, 0.961)
    } else if (i % 3 === 1) {
      p.add('cast', i % 2 ? orange : copper, 0, 0.582, -0.366, 3.926, 1.441, 1.616, 0.091, 0.11 * cos(i))
      for (let j = -6; j <= 6; j++) p.add('metal', iron, j * 0.277, 0.631, 0.443 - 0.026 * j, 0.047, 1.257, 0.071)
      p.add('rock', bog, 1.32, 0.132, 0.908, 1.576, 0.66, 1.148)
    } else {
      capstan(p, -0.846, -0.124, 1.429)
      p.add('wood', bark, 1.379, 0.768, -0.29, 0.336, 1.957, 0.39, 0.244, -0.253)
      ring(p, 1.442, 1.179, -0.063)
    }
  })
}

export function doggerland(s: Survey) {
  s.border('timber', bark, s.phase === 3 ? lamp : 0xd7b985)
  if (s.phase === 1) forest(s)
  else if (s.phase === 2) village(s)
  else wreck(s)
}
