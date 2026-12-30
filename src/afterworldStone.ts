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
  rope,
  ruby,
  sin,
  cos,
  sides,
  tar,
  turn,
} from './afterworldKit.ts'
import { arch, flagstones, line, marker, spokes, waterline } from './afterworldCraft.ts'

const tuff = 0xc59865,
  cream = 0xe6b77c,
  umber = 0x936340,
  ash = 0x694044,
  cave = 0x231d28
const terracotta = 0xb15b3b,
  jade = 0x20928f,
  flame = 0xffb467

/** Ridges change width between layers of ash, rather than describing
 * a straight cone. The flattened south face is cut for nesting boxes. */
function chimney() {
  const pos: number[] = [],
    rgb: number[] = [],
    faces: number[] = []
  const n = 13
  const layers = [
    [0, 0.5, 0.61],
    [0.17, 0.44, 0.74],
    [0.43, 0.327, 1],
    [0.57, 0.289, 0.89],
    [0.66, 0.214, 0.92],
    [0.76, 0.142, 1.08],
    [0.83, 0.138, 0.81],
    [0.923, 0.18, 0.72],
    [1, 0.126, 0.89],
  ]
  for (let j = 0; j < layers.length; j++) {
    const [y, r, b] = layers[j]
    for (let i = 0; i < n; i++) {
      const t = (turn * i) / n
      const u = r * (0.99 + 0.08 * cos(4 * t) + 0.06 * sin(3 * t + y * 3)),
        x = u * sin(t) + 0.076 * y
      const z = Math.min(0.726 * r, u * cos(t))
      const q = b * (0.96 + 0.054 * cos(t * 4.2 - y))
      pos.push(x, y + 0.017 * sin(3 * t + y), z)
      rgb.push(q * 1.04, q, q * 0.925)
      if (j > 0) {
        const a = i + (j - 1) * n,
          d = ((i + 1) % n) + (j - 1) * n
        faces.push(a, d, a + n, d, d + n, a + n)
      }
    }
  }
  for (let i = 1; i < n - 1; i++) {
    const a = pos.length / 3 - n
    faces.push(a, a + i, a + i + 1)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  return geo
}

function spire(p: Mason, x: number, z: number, r: number, h: number, n: number) {
  p.scope(x, 0, z, 0.28 * cos(7 * n), p => {
    p.model('Tuff chimney', chimney, 'stone', n % 2 ? cream : tuff, 0, -0.116, 0, r, h, r)
    p.add('rock', n % 3 === 0 ? umber : ash, r * 0.067, h - 0.098, 0, 0.61 * r, 0.227 * h, 0.532 * r, 0.13 * n, 0.07 * sin(n))
    if (h > 3.1) {
      for (let j = 0; j < 2; j++) {
        const depth = r * (j === 0 ? 0.297 : 0.23)
        for (let i = 0; i <= 2 - j; i++) {
          const u = r * ((i - 1 + j * 0.5) * 0.117 + 0.029)
          p.add('block', cave, u, h * (0.235 + j * 0.208), depth, 0.081 * r, 0.096 * h, 0.069 * r)
          p.add('block', umber, u, h * (0.183 + j * 0.208), depth + 0.07, 0.113 * r, 0.03 * h, 0.105 * r)
        }
      }
      p.add('light', flame, 0.03 * r, h * 0.234, 0.337 * r, 0.042 * r, 0.06 * h, 0.019 * r)
    }
  })
}

function caveHouses(s: Survey) {
  s.path(0.81, (p, i) => {
    const skew = 0.17 * cos(i * 0.39)
    for (const sign of sides)
      p.add(
        'block',
        sign === 1 ? 0x6a462f : 0x744f38,
        skew + 0.681 * sign,
        -0.037,
        0,
        0.145 + 0.039 * sin(i),
        0.047,
        0.836,
        0.037 * sin(i),
      )
    if (i % 2 === 0) {
      // Broken limestone sleepers just beneath the cart ruts.
      p.add('slab', i % 6 ? tuff : cream, skew + 1.128, -0.05, 0, 0.669, 0.076, 0.534, i * 3.1)
      p.add('slab', umber, skew - 1.123, -0.051, 0.138, 0.487, 0.078, 0.395, i * 1.19)
    }
  })
  s.head(9, 5.6, p => {
    for (const sign of sides) {
      spire(p, sign * 2.628, -0.54, 3.37, sign === 1 ? 3.883 : 4.523, sign)
      p.add('rock', tuff, sign * 1.512, 0.755, 0.171, 1.71, 2.559, 2.52)
    }
    p.add('rock', tuff, 0, 1.598, -0.987, 4.34, 4.532, 2.81, 0.148)
    p.add('block', cave, 0, 0.855, 0.643, 1.711, 1.826, 0.34)
    p.add('column', cave, 0, 1.701, 0.655, 1.732, 0.33, 1.731, 0, 0, PI / 2)
    p.scope(0, 0, 0.749, 0, p => arch(p, umber, tuff, 1.962, 1.6, 0.342, 0.556))
    for (const sign of sides) p.add('wood', tar, 0.758 * sign, 0.837, 0.902, 0.114, 1.686, 0.118)
    p.add('timber', oak, 0, 2.75, 1.01, 2.822, 0.095, 0.191)
    for (let i = 0; i < 3; i++) p.add('block', cream, 0, 0.041 + i * 0.098, 1.809 - i * 0.316, 2.386, 0.122, 0.332)
    p.motion(
      'Lamp in the doorway',
      0,
      2.698,
      1.019,
      p => {
        p.add('pipe', iron, 0, -0.328, 0, 0.042, 0.665, 0.042)
        p.add('drum', brass, 0, -0.685, 0, 0.407, 0.117, 0.407)
        p.add('drum', brass, 0, -1.035, 0, 0.373, 0.122, 0.373)
        p.add('lens', flame, 0, -0.846, 0, 0.287, 0.381, 0.287)
        p.lamp(flame, 0, -0.998, 0.362, 12)
      },
      (g, t) => {
        g.rotation.z = 0.173 * sin(2.46 * t)
      },
    )
  })
  s.entrance(
    5.5,
    4.9,
    p => {
      spire(p, 0.67, -0.671, 3.794, 4.716, 3)
      spire(p, -1.158, 0.514, 2.658, 2.71, 4)
    },
    0.116,
  )
  s.scatter(19, 5.87, 5.26, (p, i) => {
    spire(p, 0.855, -0.586, 3.772, 3.539 + 1.288 * sin(i), i)
    spire(p, -1.243, 0.469, 2.848, 2.648 + 0.822 * cos(i), i + 1)
  })
}

function vent(p: Mason, r: number, h: number) {
  p.add('column', cave, 0, h * 0.433, 0, r * 1.917, h * 0.867, r * 1.917)
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < 14; i++)
      p.arc(
        'slab',
        j === 0 ? umber : tuff,
        0,
        0,
        ((i + j * 0.5) * turn) / 14,
        r,
        h * (0.212 + j * 0.519),
        r * 0.487,
        h * 0.569,
        r * 0.246,
      )
  }
  for (let i = -3; i <= 3; i++)
    p.add('metal', iron, i * r * 0.234, h * 0.966, 0, 0.062, 0.07, r * 1.938 * Math.sqrt(1 - (i * 0.234) ** 2))
  p.add('metal', brass, 0, h * 1.002, 0, r * 1.83, 0.072, 0.054)
}
function wheelstone(s: Survey) {
  flagstones(s, umber, 0xab7248, 0x684431)
  s.head(9.9, 5.277, p => {
    for (let j = 0; j < 4; j++) {
      for (const sign of sides) {
        p.add('slab', j % 2 ? umber : tuff, 3.217 * sign, 0.389 + 0.817 * j, -0.852, 3.169, 1.022, 1.537, 0, 0.023 * sin(j))
        if (j === 0) p.add('block', tuff, sign * 1.887, 0.229, 0.02, 0.71, 0.538, 1.081)
      }
    }
    p.add('slab', tuff, 0, 3.476, -0.828, 5.281, 1.118, 1.519)
    p.add('block', cave, 0, 1.63, -1.092, 4.238, 3.409, 0.119)
    p.add('block', cave, 0, 0.018, 0.701, 7.99, 0.13, 1.191)
    for (const sign of sides) {
      p.add('metal', brass, 0, 0.106, 0.705 + sign * 0.656, 7.28, 0.074, 0.115)
      marker(p, 3.29 * sign, 1.41, 1.995)
    }
    // Real rolling motion. The inspection hole and stone courses share
    // an axle and travel exactly r * angle, with no slide on the track.
    p.motion(
      'Millstone door',
      0,
      1.683,
      0.684,
      p => {
        for (let i = 0; i < 21; i++) {
          const a = (turn * i) / 21
          p.add('slab', i % 3 ? tuff : cream, sin(a) * 0.879, cos(a) * 0.879, 0, 0.529, 1.492, 0.735, 0, -a)
          p.add('slab', i % 3 ? umber : tuff, sin(a) * 1.352, cos(a) * 1.352, 0.288, 0.479, 0.43, 0.371, 0, -a)
        }
        p.add('ring', umber, 0, 0, 0.299, 0.878, 0.878, 2.02)
        p.add('ring', brass, 0, 0, 0.367, 1.441, 1.441, 0.774)
      },
      (g, t) => {
        g.rotation.z = 0.729 + 0.564 * sin(0.481 * t)
        g.position.x = -1.582 * g.rotation.z
      },
    )
    for (let i = 0; i < 4; i++) p.add('light', 0xff9a51, 1.036 + i * 0.145, 1.421, -0.92, 0.048, 2.752, 0.061)
    p.lamp(flame, 1.508, 1.417, 0.565, 18)
  })
  s.entrance(4.5, 4.62, p => {
    vent(p, 1.677, 0.796)
    p.lamp(0x5bcfdf, 0, 1.633, 0.019, 10)
    p.add('wood', oak, -1.195, 1.367, -1.191, 0.206, 2.992, 0.206)
    p.add('wood', oak, 1.195, 1.367, -1.191, 0.206, 2.992, 0.206)
    line(p, rope, -1.2, 2.67, -1.2, 1.2, 2.67, -1.2, 0.41)
  })
  s.scatter(16, 3.742, 3.96, (p, i) => {
    if (i % 2) vent(p, 1.147 + 0.236 * sin(i), 0.571 + 0.116 * cos(i))
    else
      for (let j = 0; j < 3; j++)
        p.add('rock', j === 2 ? cream : tuff, 0.396 * sin(j), 0.271 + 0.594 * j, 0, 2.121, 1.265, 2.168, i)
  })
}

function jar(p: Mason, x: number, y: number, z: number, h: number, paint: number) {
  p.add('ball', paint, x, y + h * 0.454, z, h * 0.728, h * 0.888, h * 0.728)
  p.add('column', paint, x, y + h * 0.86, z, h * 0.304, h * 0.276, h * 0.304)
  p.add('column', cave, x, y + h, z, h * 0.213, 0.024, h * 0.213)
  p.add('column', brass, x, y + h * 0.548, z, h * 0.723, h * 0.082, h * 0.723)
}
function refuge(s: Survey) {
  flagstones(s, 0x664636, 0x7d5740, 0xb58057)
  s.head(
    8.35,
    5.24,
    p => {
      p.add('block', 0x773f31, 0, 2.108, -1.49, 7.741, 4.265, 1.037)
      for (let i = -1; i <= 1; i++) {
        const x = i * 2.482
        p.scope(x, 0, -0.739, 0, p => arch(p, tuff, cream, 2.294, i === 0 ? 2.908 : 2.271, 0.279, 0.579))
        p.add('block', i === 0 ? 0x213954 : 0x552b33, x, 1.541, -0.924, 1.965, 3.161, 0.171)
        for (const sign of sides) p.add('block', brass, x + 0.91 * sign, 1.613, -0.798, 0.068, 3.219, 0.096)
      }
      p.add('column', jade, 0, 2.396, -0.597, 1.784, 0.096, 1.784, 0, 0, PI / 2)
      p.add('ring', gold, 0, 2.396, -0.533, 1.686, 1.686, 0.968)
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4
        p.add('metal', gold, sin(a) * 0.401, 2.396 + cos(a) * 0.401, -0.526, 0.111, 0.62, 0.107, 0, -a)
      }
      p.add('block', tuff, 0, 0.556, 0.422, 2.006, 1.103, 0.955)
      p.add('block', cream, 0, 1.163, 0.463, 2.388, 0.213, 1.336)
      for (const sign of sides) {
        p.add('velvet', ruby, sign * 2.507, 2.277, -0.48, 1.17, 2.16, 0.437)
        for (let j = 0; j < 3; j++) {
          const h = 0.353 + 0.162 * cos(j * 2.32)
          p.add('drum', bone, sign * (0.39 + j * 0.229), 1.248 + h * 0.5, 0.596, 0.137, h, 0.137)
          p.add('lens', 0xffd18a, sign * (0.39 + j * 0.229), 1.296 + h, 0.594, 0.086, 0.173, 0.086)
        }
        for (let i = 0; i < 3; i++)
          jar(p, sign * (2.164 + i * 0.551), 0, 0.511 + 0.549 * sin(i), 0.788 + 0.38 * cos(i), i % 2 ? tuff : terracotta)
      }
      p.motion(
        'Blue flame',
        0,
        1.258,
        0.592,
        p => {
          p.add('lens', 0x98f6ff, 0, 0.143, 0, 0.211, 0.436, 0.222)
          p.lamp(0x70d6ff, 0, 0.369, 0.136, 4.081, 3.92)
        },
        (g, t) => {
          g.scale.y = 0.847 + 0.121 * sin(7 * t) + 0.09 * sin(13 * t)
          g.rotation.z = 0.098 * sin(9 * t)
        },
      )
      p.lamp(flame, 0, 3.372, 1.936, 25)
    },
    0.049,
  )
  s.entrance(
    6.76,
    3.489,
    p => {
      p.scope(0, 0, -0.422, 0, p => arch(p, tuff, cream, 3.301, 2.17, 0.575, 1.488))
      for (const sign of sides) {
        jar(p, 2.016 * sign, 0, 0.758, 1.07, terracotta)
        jar(p, 2.543 * sign, 0, 0.218, 0.863, cream)
      }
    },
    -0.177,
  )
  s.scatter(14, 4.678, 3.117, (p, i) => {
    if (i % 3) p.scope(0, 0, 0, 0, p => arch(p, umber, tuff, 2.257, 1.884, 0.543, 1.277, 9))
    else {
      p.add('slab', tuff, 0, 0.289, 0, 3.82, 0.748, 1.082)
      for (let j = 0; j < 4; j++)
        jar(p, j * 0.754 - 1.11, 0.572, 0.17 * cos(j), 0.688 + 0.221 * sin(j), j % 2 ? dusk : terracotta)
    }
  })
}
const dusk = 0x33536a
export function derinkuyu(s: Survey) {
  s.border('block', umber, 0xffbb75)
  if (s.phase === 1) caveHouses(s)
  else if (s.phase === 2) wheelstone(s)
  else refuge(s)
}

const rose = [0xa95242, 0xca7851, 0x793f38, 0xe39366, 0xbd6748, 0x94503c, 0xa05637, 0xf5a674]

/** Sandstone streaks made by narrow beds of different thickness. The
 * lean of the strata continues across the adjoining rock faces. */
function escarpment(p: Mason, x: number, z: number, height: number, width: number, depth: number, lean: number) {
  for (let j = 0; j < 8; j++) {
    const t = j / 8,
      w = width * (1 - 0.288 * t),
      d = depth * (1 - 0.154 * sin(j * 1.63) - t * 0.175)
    p.add('slab', rose[(j + 3) % 8], x + 0.105 * t, height * (t + 0.036), z, w, height * 0.211, d, 0.062 * sin(j), lean)
    if (j === 2 || j === 6)
      p.add(
        'slab',
        rose[(j + 1) % 8],
        x + 0.071 * t,
        height * (t + 0.084),
        z,
        w * 1.04,
        height * 0.055,
        d * 1.058,
        0.062 * sin(j),
        lean,
      )
  }
}
function siq(s: Survey) {
  s.path(0.731, (p, i) => {
    const x = 0.183 * sin(i * 0.27)
    for (const sign of sides) {
      p.add('slab', rose[i % 6], x + 1.069 * sign, 0.029, 0, 0.266, 0.207, 0.739, 0.083 * cos(i * 0.28))
      p.add('slab', rose[(i + 2) % 6], x + 1.414 * sign, 0.035, 0, 0.209, 0.179, 0.749, 0.083 * cos(i * 0.28))
      p.add('metal', 0x448c91, x + 1.251 * sign, -0.023, 0, 0.292, 0.061, 0.752, 0.083 * cos(i * 0.28))
    }
  })
  s.head(9.43, 5.51, p => {
    for (const sign of sides) {
      escarpment(p, sign * 2.881, -0.457, 5.7 + sign * 0.64, 2.978, 3.012, 0.051)
      p.add('rock', rose[2], sign * 2.067, 0.288, 0.633, 1.56, 1.174, 1.361)
    }
    p.add('slab', rose[4], 0, 4.313, -0.847, 5.986, 1.182, 1.556, 0.096, 0.043)
    p.scope(0, 0, -0.766, 0, p => arch(p, rose[1], rose[7], 3.08, 2.517, 0.569, 1.192, 13))
    // A bronze bucket swings above the continuation of the water channel.
    for (const sign of sides) {
      p.bar('metal', brass, sign * 0.469, 3.836, -0.414, sign * 0.469, 3.838, 1.636, 0.114)
      p.bar('metal', brass, sign * 0.783, 3.294, -0.271, sign * 0.469, 3.838, 1.395, 0.087)
    }
    p.motion(
      'Water carrier',
      0,
      3.829,
      1.516,
      p => {
        p.bar('pipe', rope, -0.462, 0.061, 0, -0.164, -1.686, 0, 0.046)
        p.bar('pipe', rope, 0.462, 0.061, 0, 0.164, -1.686, 0, 0.046)
        jar(p, 0, -2.556, 0, 0.959, brass)
      },
      (g, t) => {
        g.rotation.z = 0.116 * sin(2.16 * t)
      },
    )
    waterline(p, 0, 0.296, 2.263, 3.871, 0x327b82)
    for (const sign of sides) {
      p.add('block', rose[1], 1.156 * sign, 0.093, 0.299, 0.271, 0.314, 4.057)
      p.add('slab', rose[7], 1.191 * sign, 0.209, 2.243, 0.374, 0.513, 0.437)
      p.add('block', rose[5], 0, 0.137, 0.299 + sign * 1.954, 2.423, 0.308, 0.21)
    }
    p.lamp(0x49cee9, 0, 0.8, 0.497, 7)
  })
  s.entrance(
    5.25,
    4.61,
    p => {
      escarpment(p, 0, -0.512, 4.598, 4.287, 2.993, 0.056)
      p.add('block', rose[2], 0, 0.269, 1.282, 3.48, 0.61, 0.591)
      jar(p, 1.317, 0.561, 1.299, 0.753, jade)
      jar(p, 0.719, 0.561, 1.391, 0.599, terracotta)
    },
    0.161,
  )
  s.scatter(20, 5.624, 4.58, (p, i) => {
    escarpment(p, 0.053, 0, 2.748 + 1.514 * sin(i * 1.244), 4.487, 3.394, 0.167 * sin(i))
    p.add('rock', rose[i % 8], 1.466, 0.211, 1.21, 1.755, 0.797, 1.541)
  })
}

/** Pilasters with a shadow gap under each capital. */
function pilaster(p: Mason, x: number, base: number, z: number, h: number, w: number) {
  p.add('column', rose[3], x, base + h * 0.469, z, w, h * 0.898, w)
  // Reeded shafts cast fine vertical shadows at the play camera's angle.
  for (let i = 0; i < 5; i++) {
    const a = PI * (i / 4 - 0.5)
    p.add('column', rose[1], x + 0.457 * w * sin(a), base + 0.48 * h, z + 0.457 * w * cos(a), 0.143 * w, h * 0.728, 0.143 * w)
  }
  for (const [t, r] of [
    [0.031, 1.474],
    [0.097, 1.224],
    [0.862, 1.181],
    [0.903, 1.371],
  ]) {
    p.add('column', t > 0.78 ? rose[7] : rose[4], x, base + t * h, z, r * w, h * 0.058, r * w)
  }
  p.add('block', rose[7], x, base + 0.966 * h, z, 1.401 * w, 0.092 * h, 1.401 * w)
}

function khazneh(s: Survey) {
  flagstones(s, 0xb36a4c, 0xd18d67, 0x834132)
  s.head(10.636, 5.388, p => {
    for (const sign of sides) escarpment(p, sign * 4.039, -0.828, 4.254 + 0.32 * sign, 2.178, 2.981, 0.06)
    p.mount(1.044, 0.806, p => {
      p.add('block', rose[0], 0, 3.077, -1.061, 7.511, 6.263, 1.19)
      // Six shafts on the lower order. An open pediment around the tholos above.
      for (let i = 0; i < 4; i++)
        p.add('block', rose[i + 1], 0, 0.062 + i * 0.144, 1.743 - 0.42 * i, 7.181 - i * 0.114, 0.182, 0.479)
      p.add('block', rose[4], 0, 0.247, 0.057, 7.366, 0.552, 0.984)
      p.add('block', cave, 0, 1.722, -0.441, 1.736, 2.513, 0.339)
      for (const sign of sides) {
        p.add('block', rose[6], sign * 0.918, 1.68, -0.103, 0.208, 2.41, 0.331)
        p.add('block', rose[1], sign * 1.565, 0.559, 1.414, 0.419, 0.415, 1.472)
      }
      p.add('block', rose[7], 0, 2.948, -0.166, 2.311, 0.272, 0.397)
      for (const u of [-2.976, -2.057, -1.156, 1.156, 2.057, 2.976]) pilaster(p, u, 0.479, 0.178, 2.914, 0.378)
      p.add('block', rose[7], 0, 3.455, 0.029, 6.982, 0.168, 1.081)
      p.add('block', rose[0], 0, 3.665, -0.068, 6.771, 0.347, 1.084)
      for (let i = -12; i <= 12; i++) p.add('block', rose[3], i * 0.261, 3.706, 0.499, 0.174, 0.241, 0.15)
      p.add('block', rose[7], 0, 3.918, 0.041, 7.096, 0.174, 1.188)
      p.add('column', rose[5], 0, 4.812, 0.095, 1.656, 1.789, 1.656)
      for (const sign of sides) {
        for (const u of [1.731, 2.784]) pilaster(p, u * sign, 4.007, 0.268, 1.736, 0.338)
        for (const u of [0.259, 0.708]) pilaster(p, u * sign, 4.007, 0.951 - u * 0.42, 1.718, 0.264)
        p.add('block', rose[4], sign * 2.312, 5.721, 0.082, 1.676, 0.211, 0.994)
        p.add('block', rose[7], sign * 2.152, 6.067, 0.091, 2.119, 0.213, 1.133, 0, -0.345 * sign)
        p.add('block', rose[7], sign * 0.842, 4.278, 0.524, 1.843, 0.163, 0.281, 0, -0.387 * sign)
      }
      p.add('column', rose[7], 0, 5.844, 0.218, 2.119, 0.275, 2.119)
      p.add('cone', rose[3], 0, 6.193, 0.218, 2.083, 0.664, 2.083)
      p.add('column', rose[6], 0, 6.549, 0.212, 0.612, 0.21, 0.617)
      jar(p, 0, 6.612, 0.199, 0.708, rose[7])
      p.motion(
        'Treasury key',
        0,
        1.874,
        0.291,
        p => {
          p.scope(0, 0, 0, 0, p => spokes(p, 0.586, 6, brass, gold))
          p.add('lens', 0x61ffed, 0, 0, 0.175, 0.276, 0.353, 0.252)
        },
        (g, t) => {
          g.rotation.y = 0.716 * sin(t * 0.762)
          g.position.y = 0.118 * sin(t * 1.367)
        },
      )
      p.lamp(0x42ebed, 0, 1.84, 0.878, 11)
      for (const sign of sides) p.lamp(0xff954f, 2.561 * sign, 3.916, 1.75, 12)
    })
  })
  s.entrance(
    6.928,
    4.143,
    p => {
      for (let i = 0; i < 3; i++) pilaster(p, i * 1.818 - 1.756, 0, -0.82, i === 1 ? 1.615 : 3.532, 0.657)
      p.add('column', rose[3], 0.737, 0.295, 0.866, 0.694, 2.861, 0.694, 0.099, 1.521)
      p.add('rock', rose[2], -1.174, 0.437, 0.726, 1.179, 1.184, 1.154)
    },
    -0.156,
  )
  s.scatter(15, 4.739, 3.493, (p, i) => {
    if (i % 2 === 0) escarpment(p, 0, 0, 2.187 + 1.14 * sin(i), 3.798, 2.587, 0.057)
    else {
      for (const sign of sides) pilaster(p, 1.325 * sign, 0, 0, 3.334, 0.516)
      p.add('slab', rose[1], 0, 3.487, 0, 3.845, 0.476, 1.17)
      p.add('block', rose[7], 0, 3.743, 0, 4.172, 0.153, 1.441)
    }
  })
}

function cistern(s: Survey) {
  s.path(0.717, (p, i) => {
    p.add('block', 0x615252, 0, -0.064, 0, 2.24, 0.088, 0.694)
    for (const sign of sides) {
      p.add('block', jade, sign * 1.139, -0.04, 0, 0.113, 0.057, 0.669)
      if (i % 2 === 0) p.add('metal', brass, sign * 0.922, -0.013, 0, 0.127, 0.013, 0.127, PI / 4)
    }
  })
  s.head(9.088, 6.347, p => {
    p.add('column', rose[2], 0, 0.043, 0, 5.638, 0.204, 5.632)
    p.add('drum', 0x206b77, 0, 0.16, 0, 4.971, 0.083, 4.971)
    for (let i = 0; i < 24; i++) {
      const t = (turn * i) / 24
      p.arc('slab', i % 3 ? rose[4] : rose[3], 0, 0, t, 2.588, 0.217, 0.826, 0.46, 0.467)
      p.arc('metal', brass, 0, 0, t, 2.281, 0.218, 0.348, 0.052, 0.074)
    }
    for (const sign of sides) {
      pilaster(p, sign * 2.994, 0, -1.51, 4.117, 0.792)
      p.add('block', rose[0], sign * 2.418, 3.591, -1.556, 1.412, 0.538, 0.973)
    }
    p.add('block', rose[1], 0, 4.187, -1.452, 7.594, 0.482, 1.026)
    p.add('metal', iron, 0, 4.192, -0.939, 7.155, 0.079, 0.081)
    p.add('drum', copper, 0, 3.879, -0.454, 0.369, 1.792, 0.339, 0, 0, PI / 2)
    // Bronze noria. Separate buckets rotate with their supports.
    p.motion(
      'Nabatean water lift',
      0,
      2.041,
      2.071,
      p => {
        spokes(p, 1.821, 14, copper, brass)
        for (let j = 0; j < 14; j++) {
          const a = (j * turn) / 14
          p.add('cast', brass, 1.684 * sin(a), 1.684 * cos(a), 0, 0.365, 0.238, 0.539, 0, -a + 0.216)
          p.add('metal', gold, 1.801 * sin(a), 1.801 * cos(a), 0, 0.397, 0.083, 0.614, 0, -a)
        }
      },
      (g, t) => {
        g.rotation.z = 0.284 * t
      },
    )
    p.add('pipe', copper, 0, 2.041, 0.35, 0.173, 3.787, 0.173, 0, 0, PI / 2)
    for (const sign of sides) p.bar('pipe', iron, 0, 2.041, -1.451, 1.278 * sign, 0.128, -1.461, 0.139)
    p.lamp(0x4af5e9, 0, 0.756, 2.625, 18, 8)
    for (let j = 0; j < 8; j++)
      p.add('metal', 0x85e2d9, 1.69 * sin(2.65 * j), 0.225, 1.3 + 0.46 * cos(4.614 * j), 0.374, 0.029, 0.031, 0.236 * cos(j))
  })
  s.entrance(
    6.989,
    4.477,
    p => {
      p.scope(0, 0, -0.681, 0, p => arch(p, rose[5], rose[3], 4.143, 1.621, 0.518, 1.259, 13))
      for (const sign of sides) {
        jar(p, sign * 2.061, 0, 1.112, 1.429, jade)
        jar(p, sign * 1.385, 0, 1.261, 0.964, rose[3])
      }
      waterline(p, 0, 0, 2.077, 3.847, 0x186c76)
    },
    0.116,
  )
  s.scatter(13, 5.777, 3.626, (p, i) => {
    if (i % 2 === 0) {
      waterline(p, 0, 0, 4.763, 2.537, 0x1e5869)
      for (const sign of sides) p.add('block', rose[3], 0, 0.061, 1.346 * sign, 4.852, 0.363, 0.421)
      for (const sign of sides) p.add('block', rose[5], 2.362 * sign, 0.075, 0, 0.339, 0.426, 2.721)
    } else arch(p, rose[2], rose[3], 3.627, 1.728, 0.477, 1.517, 13)
  })
}
export function petra(s: Survey) {
  s.border('slab', rose[s.phase], s.phase === 3 ? 0x7bc7c3 : 0xffc28c)
  if (s.phase === 1) siq(s)
  else if (s.phase === 2) khazneh(s)
  else cistern(s)
}
