import * as T from 'three'
import {
  type Mason,
  type Survey,
  bone,
  brass,
  copper,
  iron,
  PI,
  pitch,
  rope,
  sin,
  cos,
  sides,
  tar,
  turn,
} from './afterworldKit.ts'
import { buoy, line, spokes, tank } from './afterworldCraft.ts'

const amber = 0xffac5c,
  cinder = 0x342e32,
  basalt = 0x424957,
  foam = 0xd6e8df
const snow = 0xdce9ee,
  frost = 0x8db6ce,
  steel = 0x657484,
  orange = 0xdd532b,
  blue = 0x70e2ff

/** Columnar joints. The short columns on the seaward side create steps
 * instead of a solid wall, with a different fracture on every cap. */
function sheaf(p: Mason, x: number, z: number, r: number, h: number, n: number) {
  for (let i = 0; i < 7; i++) {
    const theta = (i * turn) / 6,
      u = i === 6 ? 0 : r * 0.524
    const a = x + sin(theta) * u,
      b = z + cos(theta) * u
    const y = h * (i === 6 ? 1 : 0.625 - 0.249 * cos(theta) + 0.119 * sin(n + 5.23 * i))
    const color = [basalt, 0x423e48, 0x292d34, 0x36434c][(i + n) % 4]
    p.add('basalt', color, a, 0.5 * y - 0.077, b, r * 0.574, y + 0.081, r * 0.574)
    p.add('basalt', i % 3 ? 0x505568 : 0x645b51, a, y - 0.017, b, r * 0.563, 0.115, r * 0.563, 0, 0.07 * cos(i + n))
  }
}

function coast(s: Survey) {
  s.path(0.813, (p, i) => {
    const x = 0.263 * sin(i * 0.36)
    for (const sign of sides) {
      p.add('basalt', i % 3 ? basalt : cinder, x + sign * 0.447, -0.062, 0, 1.076, 0.09, 1.041)
      if ((i + sign) % 3 === 0) p.add('basalt', basalt, x + sign * 1.194, -0.021, 0.426, 0.763, 0.131, 0.787)
    }
  })
  // A whale washed ashore between two stacks. Follow the taper of the
  // spine into alternating long ribs, the two jaws and a narrow tail.
  s.head(
    9.43,
    5.731,
    p => {
      sheaf(p, -3.124, -1.558, 1.511, 3.682, 5)
      sheaf(p, 3.524, -1.145, 1.274, 2.267, 1)
      for (let i = 0; i < 15; i++) {
        const t = i / 14,
          x = -2.387 + 5.345 * t,
          r = 0.451 - 0.226 * t
        const y = 0.637 + 0.284 * cos(3.35 * t),
          z = 0.146 + 0.349 * sin(t * 5)
        p.add('column', bone, x, y, z, r, 0.353, r, 0, PI / 2)
        p.add('cone', foam, x, y + 0.55 * r, z, 0.16, 1.421 * r, 0.214, 0, -0.339)
        if (i >= 10) continue
        const span = 1.071 + 0.664 * sin(i * 0.423)
        for (const sign of sides) {
          let v = y,
            w = z
          for (let j = 1; j <= 6; j++) {
            const a = j * PI * 0.147,
              b = y + span * 0.744 * sin(a) - j * 0.081,
              c = z + sign * span * (0.381 - 0.673 * cos(a) + 0.296 * cos(2 * a))
            p.bar('pipe', j < 2 ? rope : bone, x, v, w, x, b, c, 0.161 - j * 0.012)
            v = b
            w = c
          }
        }
      }
      p.add('rock', bone, -2.613, 0.767, 0.216, 1.31, 1.158, 1.645, 0.015, 0.198)
      for (const sign of sides) {
        p.add('ball', cinder, -2.826, 0.855, 0.235 + sign * 0.751, 0.449, 0.443, 0.122, 0.222 * sign)
        p.bar('wood', bone, -2.56, 0.864, 0.223 + sign * 0.653, -4.267, 0.318, 0.261 + sign * 0.179, 0.343)
        p.bar('wood', foam, -2.45, 0.512, 0.272 + sign * 0.634, -4.403, 0.132, 0.276 + sign * 0.183, 0.218)
        p.add('rock', cinder, 1.763 * sign, 0.093, 1.947, 0.872, 0.638, 0.829)
      }
      p.add('wood', tar, 3.698, 0.541, 1.321, 0.187, 1.236, 0.187)
      p.motion(
        'Drift buoy',
        3.023,
        0.526,
        1.888,
        p => {
          p.add('ball', orange, 0, -0.182, 0, 0.818, 0.645, 0.818)
          p.add('drum', foam, 0, -0.058, 0, 0.761, 0.164, 0.761)
          p.add('pipe', iron, 0, 0.299, 0, 0.082, 0.658, 0.082)
          p.add('lens', amber, 0, 0.637, 0, 0.156, 0.172, 0.156)
          p.lamp(amber, 0, 0.61, 0, 5)
        },
        (g, t) => {
          g.rotation.z = 0.174 * sin(1.63 * t)
          g.position.y = 0.077 * cos(2.03 * t)
        },
      )
    },
    -0.061,
  )
  s.entrance(
    5.194,
    4.412,
    p => {
      sheaf(p, -0.654, -0.436, 2.038, 3.448, 3)
      sheaf(p, 1.279, -0.538, 1.395, 2.127, 1)
      buoy(p, 1.427, 1.229)
      line(p, rope, 1.427, 0.879, 1.229, -0.786, 0.613, 1.843, 0.22)
      buoy(p, -0.786, 1.843)
    },
    0.173,
  )
  s.scatter(19, 5.113, 3.953, (p, i) => {
    sheaf(p, -0.89, -0.214, 1.939, 1.962 + 0.732 * sin(i), i)
    sheaf(p, 1.253, 0.288, 1.391, 1.668 + 1.068 * cos(i * 0.628), i + 1)
    if (i % 3 === 0) buoy(p, 1.894, -1.469)
  })
}

/** A jagged, flared thermal seam. The core is nearly white, the crust
 * dull red and fractured. Bake the gradient into the single surface. */
function seam() {
  const pos: number[] = [],
    rgb: number[] = [],
    index: number[] = []
  const hues = [0x591e17, 0xf8460d, 0xffd05c, 0xff8118, 0xa6230f].map(c => new T.Color(c))
  for (let i = 0; i <= 31; i++) {
    const x = i / 31,
      bend = 0.084 * sin(11 * x) + 0.046 * cos(67 * x)
    const w = 0.384 * (0.38 + 0.63 * sin(PI * x)) * (0.814 + 0.184 * sin(9 * i))
    for (let j = 0; j < 5; j++) {
      const v = (j - 2) * 0.5
      pos.push(x - 0.5, 0.042 - 0.067 * Math.abs(v), bend + v * w)
      const c = hues[j],
        value = 0.843 + 0.155 * sin(i * 31.814 + j * 2)
      rgb.push(c.r * value, c.g * value, c.b * value)
      if (i !== 0 && j !== 0) {
        const k = i * 5 + j
        index.push(k - 6, k - 5, k, k - 6, k, k - 1)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}

function rift(p: Mason, w: number, d: number, t: number) {
  p.model('Lava seam', seam, 'light', 0xffffff, 0, 0.026, 0, w, 0.827, d)
  const n = Math.ceil(w * 1.436)
  for (const sign of sides)
    for (let j = 0; j < n; j++) {
      const f = (j + 0.5) / n,
        u = sin(t + j * 4.162 + sign)
      const x = w * (f - 0.5),
        z = d * (0.084 * sin(11 * f) + 0.046 * cos(67 * f) + sign * (0.309 + 0.08 * u))
      const h = (sign === 1 ? 0.21 : 0.652) * (1.152 + 0.548 * u)
      p.add('rock', j % 3 ? cinder : basalt, x, h * 0.393, z, 0.931, h, 0.583, 0.272 * u, 0.137 * u)
      if (j % 4 === 0) p.add('basalt', cinder, x + 0.218, 0.066, z * 0.634, 0.52, 0.153, 0.371)
    }
}

function fissures(s: Survey) {
  s.path(0.725, (p, i) => {
    const x = sin(i * 0.218) * 0.416
    p.add('slab', basalt, x, -0.066, 0, 1.737, 0.094, 0.735, 0.071 * cos(i))
    if (i % 4 === 0) for (const sign of sides) p.add('light', 0xb85b36, x + sign * 0.766, -0.008, 0, 0.064, 0.019, 0.272)
  })
  s.head(
    9.484,
    5.855,
    p => {
      for (const sign of sides) sheaf(p, sign * 2.88, -1.881, 1.193, 1.75 + 0.48 * sign, 1)
      rift(p, 8.489, 4.114, 7)
      for (let i = 0; i < 3; i++) {
        const x = 2.379 * (i - 1),
          z = 0.362 * cos(i * 4.572)
        p.lamp(0xff5718, x, 0.348, z, 14, 5.6)
        p.motion(
          'Pressure vent ' + i,
          x,
          0.094,
          z,
          p => {
            for (let j = 0; j < 6; j++) {
              const a = (j * turn) / 6
              p.add(
                'lens',
                j % 2 ? 0xff9f4d : 0xff521a,
                0.275 * sin(a),
                0.613 + 0.429 * sin(7 * j),
                0.217 * cos(a),
                0.106,
                0.227,
                0.098,
                0,
                0.277 * sin(a),
              )
              p.add(
                'basalt',
                cinder,
                0.566 * sin(a),
                0.569 + 0.421 * cos(7 * j),
                0.314 * cos(a),
                0.147,
                0.156,
                0.142,
                a,
                0.238 * j,
              )
            }
          },
          (g, t) => {
            const u = (t * 0.421 + 0.398 * i) % 1
            g.position.y = 8.1 * u * (1 - u) - 0.373
            g.scale.set(0.74 + u, 0.035 + 0.979 * sin(u * PI), 0.8 + u)
            g.rotation.y = u * 1.26
          },
        )
      }
    },
    0.058,
  )
  s.entrance(5.182, 4.481, p => {
    sheaf(p, -1.217, -0.946, 1.197, 2.951, 2)
    p.scope(0, 0, 0.478, -0.14, p => rift(p, 4.158, 2.792, 4))
    p.lamp(0xff5019, 0, 0.461, 0.363, 13, 6)
  })
  s.scatter(16, 5.265, 4.571, (p, i) => {
    if (i % 2 === 0) rift(p, 4.454, 3.634, i)
    else sheaf(p, 0.386, 0, 2.47, 2.633 + 0.989 * sin(i), i)
  })
}

function manifold(p: Mason, color: number) {
  tank(p, -0.839, -0.154, 0.823, 2.557, color)
  tank(p, 0.807, -0.19, 0.681, 1.836, steel)
  p.bar('pipe', brass, -0.84, 2.611, -0.147, 0.807, 2.611, -0.147, 0.299)
  p.bar('pipe', brass, 0.807, 2.611, -0.147, 0.807, 1.913, -0.147, 0.31)
  p.add('drum', iron, 0.834, 0.934, 0.622, 0.444, 0.451, 0.427, 0, 0, PI / 2)
  p.add('ring', orange, 0.827, 0.941, 0.881, 0.653, 0.653, 1.25)
}

function station(s: Survey) {
  s.path(0.675, (p, i) => {
    p.add('metal', iron, 0, -0.073, 0, 2.224, 0.1, 0.647)
    for (const sign of sides) {
      p.add('metal', steel, 0.931 * sign, -0.023, 0, 0.142, 0.037, 0.614)
      if (i % 4 === 0) p.add('metal', orange, sign * 0.721, -0.021, 0, 0.068, 0.074, 0.386, 0.468 * sign)
    }
  })
  s.head(9.254, 4.77, p => {
    p.add('cast', iron, 0, 0.122, -0.079, 8.395, 0.459, 3.551)
    p.add('cast', pitch, 0, 1.821, -0.372, 4.623, 3.042, 2.267)
    p.add('cast', copper, 0, 3.479, -0.332, 4.783, 0.471, 2.649)
    // Slatted heat exchanger and riveted access rails on the condenser.
    p.add('metal', pitch, 0, 3.725, -0.362, 2.524, 0.063, 1.84)
    for (let j = -4; j <= 4; j++)
      p.add('metal', j % 3 ? steel : brass, 0, 3.801, -0.362 + j * 0.189, 2.36, 0.058, 0.114, 0, 0, 0.268)
    for (const sign of sides) {
      p.add('metal', orange, sign * 1.234, 3.779, -0.362, 0.082, 0.116, 1.909)
      p.add('drum', iron, sign * 1.447, 0.373, 1.457, 0.391, 0.219, 0.394)
    }
    p.add('drum', iron, 0, 1.966, 0.791, 3.19, 0.391, 3.19, 0, 0, PI / 2)
    p.add('drum', pitch, 0, 1.966, 1.002, 2.906, 0.365, 2.906, 0, 0, PI / 2)
    for (const sign of sides) {
      const x = 3.176 * sign
      tank(p, x, -0.773, 0.829, 3.245 + sign * 0.863, 0xbc5931)
      p.add('drum', pitch, x, 1.78, 0.827, 0.653, 0.173, 0.653, 0, 0, PI / 2)
      p.add('drum', bone, x, 1.78, 0.913, 0.507, 0.076, 0.507, 0, 0, PI / 2)
      p.add('metal', 0x992d21, x + sign * 0.057, 1.846, 0.977, 0.057, 0.263, 0.04, 0, -0.689 * sign)
      p.add('pipe', brass, x, 1.036, 0.563, 0.391, 1.962, 0.391)
      p.add('pipe', brass, sign * 2.37, 1.967, 0.563, 0.372, 1.942, 0.372, 0, PI / 2)
      for (let j = 0; j < 3; j++) p.add('drum', iron, x, 1.964 - 0.637 * j, 0.563, 0.533, 0.132, 0.533)
      p.add('cast', steel, sign * 2.032, 2.044, 0.943, 0.397, 3.566, 0.463)
      p.add('light', amber, sign * 2.032, 2.772, 1.189, 0.109, 0.802, 0.051)
      p.add('drum', iron, sign * 1.706, 3.829, -0.611, 0.413, 1.76, 0.413)
      p.add('drum', orange, sign * 1.706, 4.621, -0.611, 0.491, 0.181, 0.491)
    }
    p.motion(
      'Condensing turbine',
      0,
      1.966,
      1.232,
      p => {
        for (let j = 0; j < 13; j++) {
          const a = (j * turn) / 13
          p.add('cast', copper, 0.899 * sin(a), 0.899 * cos(a), 0, 0.323, 1.003, 0.129, 0, -a + 0.274, 0.28)
        }
        p.add('drum', brass, 0, 0, 0.083, 0.814, 0.653, 0.814, 0, 0, PI / 2)
        p.add('drum', pitch, 0, 0, 0.376, 0.326, 0.168, 0.326, 0, 0, PI / 2)
      },
      (g, t) => {
        g.rotation.z = -1.613 * t
      },
    )
    p.add('ring', orange, 0, 1.966, 1.347, 3.183, 3.183, 3.657)
    p.add('ring', iron, 0, 1.966, 1.56, 2.528, 2.528, 1.486)
    for (const sign of sides) {
      p.bar('pipe', iron, -1.041, 1.966 - 1.071 * sign, 1.596, 1.041, 1.966 + 1.071 * sign, 1.596, 0.087)
      p.lamp(amber, sign * 1.698, 1.268, 1.698, 8.61)
    }
  })
  s.entrance(4.086, 3.296, p => manifold(p, 0xb45630), -0.219)
  s.scatter(14, 4.7, 3.864, (p, i) => {
    if (i % 3 === 0) sheaf(p, 0, 0, 2.12, 2.247, i)
    else manifold(p, i % 2 ? copper : 0xb45433)
  })
}

export function surtsey(s: Survey) {
  s.border('block', basalt, s.phase === 2 ? 0xff753d : 0xc49972)
  if (s.phase === 1) coast(s)
  else if (s.phase === 2) fissures(s)
  else station(s)
}

function trestle(p: Mason, x: number, z: number, h: number) {
  const pitch = h * 0.19
  for (const sign of sides) {
    p.add('rock', snow, x, 0.11, z + sign * 0.916 - 0.263, 1.479, 0.751, 1.338)
    p.bar('metal', iron, x, 0.124, z + sign * 1.061, x, h, z + sign * 0.413, 0.211)
    p.add('drum', steel, x, h + 0.206, z + sign * 0.719, 0.538, 0.194, 0.538, 0, 0, PI / 2)
  }
  for (let j = 0; j < 5; j++) {
    const sign = j % 2 ? 1 : -1
    p.bar(
      'metal',
      steel,
      x,
      j * pitch + 0.116,
      z + sign * (1.069 - j * 0.124),
      x,
      (j + 1) * pitch + 0.122,
      z - sign * (1.069 - (j + 1) * 0.124),
      0.113,
    )
  }
  p.add('cast', orange, x, h, z, 0.653, 0.319, 2.638)
  p.add('cast', snow, x, h + 0.197, z, 0.655, 0.147, 2.597)
}

function snowmobile(p: Mason) {
  for (const sign of sides) {
    const x = 0.733 * sign
    p.add('metal', pitch, x, 0.139, 0.343, 0.193, 0.18, 2.361)
    p.add('metal', iron, x, 0.243, 1.728, 0.193, 0.151, 0.616, 0, 0, -0.394)
    p.bar('metal', steel, x, 0.201, 0.947, 0.443 * sign, 0.579, 0.332, 0.113)
  }
  p.add('cast', pitch, 0, 0.286, -0.52, 1.149, 0.538, 1.846)
  p.add('cast', orange, 0, 0.661, 0.39, 1.342, 0.629, 1.378, 0, 0, 0.277)
  p.add('cast', iron, 0, 0.728, -0.716, 0.811, 0.424, 1.442, 0, 0, 0.116)
  p.add('cast', 0x245069, 0, 1.114, 0.353, 1.147, 0.624, 0.153, 0, 0, -0.608)
  p.add('light', amber, 0, 0.677, 1.077, 0.581, 0.129, 0.054)
  p.add('pipe', steel, 0, 1.029, -0.076, 0.103, 1.286, 0.103, 0, PI / 2)
  p.add('cast', tar, 0, 0.967, -1.18, 1.083, 0.632, 0.581)
}

function cableway(s: Survey) {
  // Irregular snowmobile tracks. Plates have actual cleats, with no
  // separate transparent tyre texture running through the snow.
  s.path(0.734, (p, i) => {
    const x = 0.422 * sin(i * 0.284)
    for (const sign of sides) {
      p.add('block', frost, x + 0.726 * sign, -0.05, 0, 0.114, 0.046, 0.848, 0.104 * cos(i * 0.284))
      p.add('block', i % 3 ? 0x7d9cae : 0x7897ad, x + 0.166 * sign, -0.047, 0, 0.313, 0.046, 0.094, 0.463 * sign)
    }
  })
  s.head(
    10.667,
    4.728,
    p => {
      // Both the suspension and the carriage use the same cable endpoints
      // and sag. The low downhill trestle keeps the cabin in the field of view.
      p.scope(0, 0, 1.127, 0, p => {
        const height = 2.977,
          slope = 0.153,
          sag = 0.317,
          cable = height + 0.442
        for (const sign of sides) trestle(p, 3.748 * sign, 0, height + slope * sign)
        for (const sign of sides)
          line(p, pitch, -3.748, cable - slope, 0.731 * sign, 3.748, cable + slope, 0.731 * sign, sag, 0.072, 20)
        p.motion(
          'Ore bucket',
          0,
          0,
          0,
          p => {
            for (const sign of sides) {
              const z = sign * 0.731
              p.add('drum', pitch, 0, 0.128, z, 0.354, 0.108, 0.354, 0, 0, PI / 2)
              p.bar('metal', iron, 0, 0.181, z, -0.064, -0.836, z, 0.151)
              p.add('cast', iron, 0, -0.824, z, 2.062, 0.172, 0.143)
              p.add('cast', 0x214256, 0, -1.351, z, 1.915, 0.997, 0.088)
              p.add('light', amber, -0.371, -1.352, z + sign * 0.057, 0.541, 0.603, 0.041)
              p.add('metal', iron, 0, -1.337, z + sign * 0.06, 0.097, 0.971, 0.062)
              for (const u of sides) p.add('metal', orange, 0.941 * u, -1.466, z, 0.128, 1.177, 0.124)
            }
            p.add('cast', snow, 0, -0.725, 0, 2.12, 0.148, 1.664)
            p.add('cast', orange, 0, -2.163, 0, 2.001, 0.833, 1.618)
            p.add('cast', bone, 0, -2.336, 0, 2.023, 0.128, 1.649)
            p.add('cast', iron, 0, -2.63, 0, 1.868, 0.188, 1.359)
            p.lamp(amber, -0.41, -1.26, 0.981, 6)
          },
          (g, t) => {
            const u = 0.5 + 0.344 * sin(0.481 * t)
            g.position.set((u - 0.5) * 7.496, cable + slope * (2 * u - 1) - 4 * sag * u * (1 - u), 0)
            g.rotation.z = 0.034 * sin(0.481 * t - 0.324)
          },
        )
      })
      for (const sign of sides) p.add('rock', frost, sign * 2.424, 0.063, 0.732, 1.233, 0.457, 0.983)
    },
    0.05,
  )
  s.entrance(3.627, 5.357, p => snowmobile(p), -0.627)
  s.scatter(12, 5.324, 4.243, (p, i) => {
    if (i % 2 === 0) {
      trestle(p, 0, 0, 3.376 + 0.947 * cos(i))
      p.add('rock', frost, 1.414, 0.122, -0.486, 1.889, 1.33, 1.723)
    } else {
      p.add('rock', frost, -0.749, 0.283, -0.741, 3.617, 2.369, 2.176)
      p.add('rock', snow, -0.728, 1.346, -0.628, 3.382, 0.682, 2.129)
      p.add('rock', snow, 0.446, 0.113, 0.629, 2.771, 1.033, 1.891)
    }
  })
}

function cases(p: Mason, x: number, z: number) {
  for (let j = 0; j < 3; j++) {
    const h = 0.269 + j * 0.557
    p.add('cast', j === 1 ? orange : steel, x, h, z, 1.672, 0.561, 1.174)
    for (const sign of sides) p.add('metal', iron, x + sign * 0.551, h, z, 0.088, 0.569, 1.201)
    p.add('metal', snow, x, h + 0.051, z + 0.593, 0.426, 0.197, 0.028)
    p.add('metal', pitch, x, h + 0.111, z + 0.616, 0.317, 0.038, 0.019)
  }
  p.add('rock', snow, x, 1.711, z, 1.832, 0.21, 1.317)
}

function vault(s: Survey) {
  s.path(0.64, (p, i) => {
    p.add('metal', steel, 0, -0.065, 0, 2.126, 0.095, 0.604)
    for (const sign of sides) {
      p.add('metal', iron, 0.981 * sign, -0.021, 0, 0.201, 0.023, 0.616)
      if (i % 3 === 0) p.add('metal', orange, 0.981 * sign, -0.009, 0, 0.127, 0.019, 0.347)
    }
  })
  s.head(8.683, 5.724, p => {
    for (const sign of sides) {
      p.add('rock', frost, sign * 2.635, 1.081, -0.923, 3.262, 3.757, 3.514, 0.061 * sign, 0.379 * sign)
      p.add('rock', snow, sign * 2.375, 2.303, -0.896, 3.472, 1.371, 3.634, 0.052 * sign, 0.321 * sign)
      p.add('block', steel, sign * 1.682, 2.771, -0.025, 0.312, 5.682, 3.518)
      p.add('block', snow, sign * 1.692, 2.84, 1.663, 0.413, 5.779, 0.586)
      p.add('light', blue, sign * 1.472, 2.819, 1.938, 0.049, 5.576, 0.066)
      cases(p, sign * 2.944, 1.544)
    }
    p.add('block', steel, 0, 5.549, -0.131, 3.517, 0.329, 3.736)
    p.add('rock', snow, 0, 5.821, -0.14, 3.979, 0.512, 4.277)
    p.add('cast', pitch, 0, 2.738, 1.135, 3.292, 5.624, 0.536)
    // Light reflected from the triangular panes of the vault entrance.
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 6; j++) {
        const x = (j - 2.5) * 0.437,
          y = 2.439 + i * 0.447
        p.add(
          'bud',
          [blue, frost, 0x3780c3, 0x3c7588, snow][(i + j * 3) % 5],
          x,
          y,
          1.456,
          0.623,
          0.648,
          0.494,
          0.238 * cos(i * 4 + j),
          0.756,
        )
        if ((j + 2 * i) % 5 === 0) p.add('light', blue, x, y, 1.684, 0.106, 0.107, 0.041, 0, 0.768)
      }
    p.add('cast', iron, 0, 1.074, 1.399, 2.477, 2.304, 0.284)
    for (const sign of sides) {
      p.add('cast', steel, 0.524 * sign, 1.014, 1.584, 1.023, 1.901, 0.137)
      p.add('metal', orange, 0.524 * sign, 1.267, 1.669, 0.929, 0.138, 0.049)
    }
    p.add('cast', iron, 0, 0.049, 2.15, 3.384, 0.227, 1.261)
    p.motion(
      'Seed vault bolt',
      0,
      1.212,
      1.747,
      p => {
        spokes(p, 0.523, 5, orange, iron)
        p.add('light', blue, 0, 0, 0.125, 0.089, 0.096, 0.036)
      },
      (g, t) => {
        g.rotation.z = 0.871 * t
      },
    )
    p.lamp(blue, 0, 3.544, 2.19, 16, 6.677)
  })
  s.entrance(
    5.781,
    3.582,
    p => {
      cases(p, -0.948, 0.451)
      cases(p, 0.946, -0.237)
      p.add('rock', snow, 1.291, 0.114, 0.91, 2.244, 0.624, 1.228)
    },
    -0.167,
  )
  s.scatter(16, 5.632, 4.284, (p, i) => {
    if (i % 2 === 0) {
      cases(p, 1.239, -0.279)
      p.add('cast', snow, -0.846, 0.818, 0, 1.642, 1.729, 2.749)
      for (let j = 0; j < 5; j++) p.add('metal', iron, -0.871, 1.348 - j * 0.141, 1.399, 1.124, 0.069, 0.055)
    } else {
      p.add('rock', frost, -0.715, 0.713, -0.573, 3.714, 2.683, 2.737)
      p.add('rock', snow, -0.579, 1.854, -0.582, 3.636, 0.773, 2.671)
      p.add('rock', snow, 1.217, 0.261, 0.47, 2.767, 1.758, 2.182)
    }
  })
}

/** Rotational parabola, modelled on both sides. The circular focus-ring
 * attaches to the exact lip. The rear struts follow the tangent. */
function parabola() {
  const points: T.Vector2[] = []
  for (let j = 0; j <= 9; j++) points.push(new T.Vector2(j / 9, 0.304 * (j / 9) ** 2))
  for (let j = 9; j >= 0; j--) points.push(new T.Vector2(j / 9, 0.304 * (j / 9) ** 2 + 0.066))
  // Orientation of LatheGeometry increases around Y. The first run
  // faces down; point positive Y and the feed out towards +Z.
  return new T.LatheGeometry(points, 24).rotateX(PI / 2)
}

function receiver(p: Mason, r: number) {
  p.model('Polar dish', parabola, 'steel', frost, 0, 0, 0, r, r, r)
  p.add('ring', snow, 0, 0, 0.341 * r, 2.038 * r, 2.038 * r, 2 * r)
  for (let j = 0; j < 12; j++) {
    const t = (j * turn) / 12,
      x = r * sin(t),
      y = r * cos(t)
    p.bar('pipe', steel, 0.223 * x, 0.223 * y, -0.051 * r, x, y, 0.285 * r, 0.041 * r)
    if (j % 3 === 0) p.bar('pipe', iron, x, y, 0.343 * r, 0, 0, 0.875 * r, 0.019 * r)
  }
  p.add('drum', orange, 0, 0, 0.891 * r, 0.199 * r, 0.316 * r, 0.199 * r, 0, 0, PI / 2)
  p.add('lens', blue, 0, 0, 1.066 * r, 0.141 * r, 0.141 * r, 0.117 * r)
}

function polar(s: Survey) {
  s.path(0.891, (p, i) => {
    const bend = 0.321 * sin(i * 0.451)
    for (const sign of sides) {
      p.add('block', frost, bend + 0.643 * sign, -0.061, 0, 0.271, 0.066, 1.01, 0.12 * cos(i * 0.451))
      p.add('metal', iron, bend + 0.637 * sign, -0.05, 0, 0.056, 0.075, 1.033, 0.12 * cos(i * 0.451))
      if (i % 5 === 3) p.add('metal', orange, bend + 0.753 * sign, 0.038, 0, 0.193, 0.149, 0.106)
    }
  })
  s.head(8.761, 5.781, p => {
    p.add('drum', steel, 0, 0.163, -0.045, 4.39, 0.581, 4.39)
    p.add('drum', orange, 0, 0.411, -0.045, 3.916, 0.203, 3.916)
    p.add('drum', iron, 0, 0.826, -0.045, 2.459, 0.762, 2.459)
    for (const sign of sides) {
      p.bar('metal', steel, 1.296 * sign, 0.627, 0, 0.576 * sign, 1.712, 1.339, 0.369, 0.639)
      p.bar('metal', iron, 0.219 * sign, 0.627, 0, 0.576 * sign, 1.712, 1.339, 0.121, 0.348)
      const x = 3.369 * sign
      p.add('rock', snow, x, 0.175, -0.627, 1.733, 1.074, 1.742)
      p.add('pipe', iron, x, 2.083, -0.532, 0.159, 4.278, 0.159)
      p.add('lens', amber, x, 4.23, -0.532, 0.213, 0.269, 0.213)
      for (let j = 0; j < 6; j++)
        p.add('metal', j % 3 ? orange : steel, x, 4.012 - 0.234 * j, -0.532, 0.671 + 0.108 * j, 0.05, 0.083, 0.237 * sign)
      for (const side of sides) p.bar('pipe', steel, x, 3.119, -0.532, x + 0.62 * side, 0.026, -0.532 + side * 1.913, 0.048)
    }
    p.motion(
      'Shortwave sweep',
      0,
      1.922,
      1.491,
      p => {
        p.add('drum', iron, 0, 0, -0.323, 1.547, 0.769, 1.547, 0, 0, PI / 2)
        receiver(p, 1.538)
        p.lamp(blue, 0, 0, 1.631, 9.3)
      },
      (g, t) => {
        g.rotation.set(-0.714 - 0.148 * cos(0.63 * t), 0.961 * sin(0.417 * t), 0, 'YXZ')
      },
    )
  })
  s.entrance(5.017, 4.365, p => {
    p.add('rock', snow, -0.441, 0.282, -0.189, 3.631, 1.437, 2.617)
    p.add('drum', steel, 0, 1.179, 0, 0.631, 2.381, 0.631)
    p.scope(0, 2.263, 0, -0.543, p => receiver(p, 1.52), 0, -0.581)
  })
  s.scatter(14, 5.138, 4.192, (p, i) => {
    if (i % 3 === 0) {
      p.add('drum', iron, 0, 0.853, 0, 0.681, 1.794, 0.681)
      p.scope(0, 1.817, 0, -0.247, p => receiver(p, 1.433), 0, -0.891)
    } else {
      p.add('cast', steel, 0, 0.313, 0, 3.319, 0.65, 2.618)
      p.add('ball', snow, 0, 0.715, 0, 2.926, 2.754, 2.606)
      p.add('cast', orange, 0, 0.553, 1.296, 1.184, 1.224, 0.429)
      p.add('light', amber, 0, 0.981, 1.52, 0.796, 0.111, 0.022)
    }
  })
}

export function svalbard(s: Survey) {
  s.border('metal', steel, s.phase === 3 ? blue : 0xff9d46)
  if (s.phase === 1) cableway(s)
  else if (s.phase === 2) vault(s)
  else polar(s)
}
