import {
  type Mason,
  type Survey,
  PI,
  turn,
  cos,
  sin,
  sides,
  brass,
  copper,
  gold,
  iron,
  pitch,
  rope,
  tar,
  facets,
} from './afterworldKit.ts'

const marble = 0xf6dfb4,
  sand = 0xbd9664,
  lapis = 0x224672,
  glaze = 0x26767b,
  bronze = 0x84502e
const saffron = 0xffc15c,
  emerald = 0x5effc3,
  coral = 0xac3f22
const ashlars = [0xcead7d, 0xdbc291, 0xa58461, 0xe9c999, 0xb99163]

/** The ship's hull narrows from twenty hand-fitted strakes into a
 * raised beak and stern. Keep the deck below the painted gunwales. */
function hull() {
  const tones = [0x40252b, 0x80382a, 0xb75229, gold, 0x194967, gold, bronze]
  const profile = [
    [-0.17, 0.24],
    [0.12, 0.59],
    [0.29, 0.75],
    [0.56, 0.87],
    [0.64, 0.89],
    [0.88, 0.92],
    [0.95, 0.94],
    [0.94, 0.82],
  ]
  function point(i: number, j: number, side: number): [number, number, number] {
    const f = i / 10 - 1
    const [rise, beam] = profile[j]
    return [f * (3.37 + 0.46 * rise), rise + f ** 4 * (1.14 + 0.38 * f), side * beam * (1 - 0.936 * f * f)]
  }
  return facets(face => {
    for (let i = 0; i < 20; i++) {
      for (const sign of sides) {
        for (let j = 0; j < tones.length; j++)
          face(tones[j], point(i, j, sign), point(i + 1, j, sign), point(i + 1, j + 1, sign), point(i, j + 1, sign))
      }
      face(i % 3 ? 0x995937 : bronze, point(i, 7, 1), point(i + 1, 7, 1), point(i + 1, 7, -1), point(i, 7, -1))
    }
    for (const i of [0, 20])
      for (let j = 0; j < 7; j++) face(bronze, point(i, j, 1), point(i, j, -1), point(i, j + 1, -1), point(i, j + 1, 1))
  })
}

/** Belly of a lateen, with the sun stitched into the warp itself. */
function lateen() {
  const sail = (i: number, j: number): [number, number, number] => {
    const u = 0.5 + 0.5 * i,
      v = 0.5 + 0.5 * j,
      swell = sin(PI * u) * sin(PI * v)
    return [
      -2.46 + 4.9 * u + (0.36 - u * 0.74) * v,
      v * (1.46 + 1.21 * u) + 0.31 * (1 - u),
      0.23 + 0.49 * swell + 0.69 * (1 - v),
    ]
  }
  // Work from the edge in, right across the camber of the sail. The
  // gold disk stays round at the helm and the cloth pulls at the corners.
  const stitch = (a: number, j: number): [number, number, number] => {
    const x = sin(a),
      z = cos(a),
      edge = 1 / Math.max(Math.abs(x), Math.abs(z))
    if (j >= 6) return sail(x * edge * (j === 6 ? 0.933 : 1), z * edge * (j === 6 ? 0.888 : 1))
    const f = j < 3 ? 0 : (j - 2) / 4,
      r = j === 0 ? 0.178 : j === 1 ? 0.215 : 0.274
    return sail(x * (r * (1 - f) + edge * 0.933 * f), z * (r * 2.15 * (1 - f) + edge * 0.888 * f))
  }
  return facets(face => {
    for (let i = 0; i < 64; i++) {
      const a = (i * turn) / 64,
        b = a + turn / 64
      face(saffron, sail(0, 0), stitch(a, 0), stitch(b, 0))
      const wing = Math.abs(cos((a + b) * 0.5)) < 0.475
      const ray = i % 4 < 2
      for (let j = 0; j < 7; j++) {
        const color =
          j === 6
            ? coral
            : j === 0
              ? 0xffdb81
              : j === 1
                ? lapis
                : wing && j < 5
                  ? i % 2
                    ? j === 4
                      ? glaze
                      : lapis
                    : gold
                  : j === 2 && ray
                    ? gold
                    : i % 2
                      ? 0xf9dfaa
                      : 0xf5cd90
        face(color, stitch(a, j), stitch(a, j + 1), stitch(b, j + 1), stitch(b, j))
      }
    }
  })
}

function galley(p: Mason) {
  // The waterfront plot still casts a readable outline on the paper chart.
  for (const sign of sides) {
    for (const z of [-1.46, 0.1, 1.66]) {
      p.add('block', sand, 4.52 * sign, 0.14, z, 1.08, 0.44, 1.51)
      p.add('block', marble, 4.52 * sign, 0.39, z, 1.13, 0.14, 1.49)
    }
    p.add('drum', glaze, 4.52 * sign, 0.91, 1.61, 0.64, 1, 0.64)
    p.add('drum', gold, 4.52 * sign, 1.42, 1.61, 0.82, 0.133, 0.82)
    p.add('lens', saffron, 4.52 * sign, 1.663, 1.61, 0.36, 0.497, 0.36)
    p.lamp(saffron, 4.52 * sign, 1.86, 1.68, 10, 5.75)
    for (let j = 0; j < 4; j++) {
      p.add('block', iStone(j), sign * (3.52 - j), 0.138, -1.92, 0.963, 0.462, 1.12)
    }
  }
  p.motion(
    'Sun galley',
    0,
    0.014,
    0.45,
    q => {
      q.model('Cedar hull', hull, 'cloth', 0xffffff, 0, 0, 0)
      q.model('Woven sun', lateen, 'cloth', 0xffffff, 0, 1.31, 0)
      q.add('wood', tar, -0.12, 2.14, -0.066, 0.153, 2.619, 0.153)
      q.bar('wood', tar, -2.61, 3.019, 0.211, 2.56, 4.025, 0.211, 0.113)
      q.bar('wood', tar, -2.53, 1.625, 0.915, 2.51, 1.28, 0.915, 0.082)
      for (const sign of sides) {
        q.bar('wood', rope, 0.002, 3.52, 0.194, sign * 3.09, 1.4, -0.062, 0.037)
        q.add('wood', glaze, sign * 3.71, sign < 0 ? 1.62 : 2.37, 0, 0.202, 0.493, 0.264, 0.04, sign * 0.41)
        for (let i = 0; i < 8; i++) {
          const x = (i - 3.5) * 0.637,
            z = sign * (1.58 - 0.27 * (x / 2.5) ** 2)
          q.bar('wood', rope, x - 0.72, 0.981, 0, x, 0.04, z, 0.064)
          q.bar('wood', 0xb64122, x - 0.15, 0.201, z * 0.84, x + 0.111, -0.059, z * 1.12, 0.176, 0.108)
        }
      }
    },
    (body, t) => {
      body.rotation.z = 0.017 * sin(0.82 * t)
      body.rotation.x = 0.034 * sin(1.71 * t)
      body.position.y = 0.044 * cos(1.19 * t)
    },
  )
}

function iStone(i: number) {
  return ashlars[(i + ashlars.length) % ashlars.length]
}

/** A capital of faience, gold and carved lotus petals, opening above
 * a shaft of sunk blue and sandstone drums. */
function column(p: Mason, x: number, z: number, h: number, w: number) {
  p.add('block', sand, x, 0.162, z, 1.45 * w, 0.406, 1.45 * w)
  p.add('column', marble, x, h * 0.49, z, w, h * 0.898, w)
  for (const [f, d, a, c] of [
    [0.157, 0.054, 1.11, glaze],
    [0.208, 0.023, 1.055, brass],
    [0.812, 0.082, 1.024, lapis],
    [0.863, 0.024, 1.082, gold],
    [0.916, 0.103, 1.23, sand],
    [0.986, 0.04, 1.41, brass],
  ])
    p.add('column', c, x, h * f, z, w * a, h * d, w * a)
  p.add('block', marble, x, h * 1.038, z, 1.53 * w, h * 0.067, 1.53 * w)
}

function observatory(p: Mason) {
  for (let i = 0; i < 3; i++) {
    p.add('block', i === 1 ? sand : marble, 0, 0.037 + 0.185 * i, 0.014, 9.522 - 0.397 * i, 0.181, 5.36 - 0.341 * i)
    p.add('metal', i === 1 ? glaze : gold, 0, 0.064 + 0.185 * i, 2.706 - 0.171 * i, 9.415 - 0.397 * i, 0.073, 0.087)
  }
  for (const sign of sides) {
    for (let i = 0; i < 3; i++) column(p, sign * 3.614, -1.734 + i * 1.537, 3.3, 0.886)
    p.add('block', sand, 3.614 * sign, 3.639, -0.18, 1.25, 0.25, 4.674)
    p.add('block', lapis, 3.614 * sign, 3.852, -0.18, 1.37, 0.19, 4.707)
    for (let i = 0; i < 9; i++)
      p.add('metal', gold, 3.614 * sign, 3.964, -2.166 + 0.511 * i, 0.24, 0.055, 0.232, PI * 0.25)
    p.lamp(saffron, 2.77 * sign, 2.11, 1.636, 13, 5.1)
  }
  for (let i = 0; i < 9; i++) {
    const a = PI * (i / 8 - 0.5)
    p.arc('block', lapis, 0, 1.666, PI + a, 2.49, 0.914, 0.934, 1.02, 0.37)
    p.arc('metal', gold, 0, 1.666, PI + a, 2.49, 1.48, 0.952, 0.14, 0.42)
  }
  p.add('column', bronze, 0, 0.776, 0.427, 1.46, 0.603, 1.46)
  p.add('column', gold, 0, 1.01, 0.427, 1.68, 0.161, 1.68)
  p.add('column', glaze, 0, 1.377, 0.427, 0.441, 0.731, 0.441)
  p.add('ring', gold, 0, 2.139, 0.427, 3.866, 3.866, 2.7, 0, 0, -0.741)
  for (let i = 0; i < 32; i++) {
    const a = (turn * i) / 32,
      r = 1.838
    p.add('metal', bronze, sin(a) * r, 2.14 + 0.738 * r * cos(a), 0.427 - 0.674 * r * cos(a), 0.122, 0.132, 0.122, 0, a)
  }
  p.motion(
    'Armillary',
    0,
    2.139,
    0.427,
    q => {
      q.add('ring', copper, 0, 0, 0, 3.272, 3.272, 2.31)
      q.add('ring', gold, 0, 0, 0, 3.028, 3.028, 2.12, PI * 0.5)
      q.add('ring', brass, 0, 0, 0, 2.72, 2.72, 2.12, 0, 0, 0.931)
      q.add('drum', bronze, 0, 0, 0, 0.077, 3.462, 0.077)
      q.add('lens', 0xffdc89, 0, 0, 0, 0.821, 0.821, 0.821)
      q.add('drum', glaze, 1.439, 0, 0.002, 0.389, 0.39, 0.39)
      q.add('drum', gold, -0.044, 1.492, 0, 0.276, 0.164, 0.276)
    },
    (body, t) => body.rotation.set(-0.214, t * 0.459, 0.384, 'ZXY'),
  )
  p.lamp(saffron, 0, 2.03, 0.718, 18, 6)
}

function fire() {
  return facets(face => {
    for (let i = 0; i < 12; i++) {
      const a = (turn * i) / 12,
        b = a + turn / 12
      const u = sin(a),
        v = cos(a),
        x = sin(b),
        z = cos(b)
      const peak: [number, number, number] = [0.063 + 0.193 * u, 1.129 + 0.286 * sin(4.217 * i), 0.186 * v]
      face(
        i % 2 ? 0x0fa06d : 0x42ffb2,
        [0.518 * u, 0, 0.518 * v],
        [0.518 * x, 0, 0.518 * z],
        [0.424 * x, 0.368, 0.424 * z],
        [0.424 * u, 0.368, 0.424 * v],
      )
      face(i % 2 ? emerald : 0x1ee696, [0.424 * u, 0.368, 0.424 * v], [0.424 * x, 0.368, 0.424 * z], peak)
      face(0xd0fff2, [0.319 * u, 0.368, 0.319 * v], [0.319 * x, 0.368, 0.319 * z], [0.068, 0.94, 0.062])
    }
  })
}

/** Low square storeys carry an octagon and a round, wind-braced
 * lantern. Its sea gates reflect the flash through polished bronze. */
function lighthouse(p: Mason) {
  p.add('block', 0x375058, 0, 0.026, 0, 6.51, 0.302, 5.99)
  for (let i = 0; i < 6; i++) {
    const span = 5.81 - 0.411 * i
    p.add('block', i % 3 === 0 ? 0xc0ad86 : marble, 0, 0.292 + i * 0.324, -0.016, span, 0.301, span)
    p.add('metal', i === 4 ? copper : bronze, 0, 0.422 + i * 0.324, -0.016, span + 0.039, 0.061, span + 0.039)
  }
  for (const sign of sides) {
    p.add('block', sand, 2.602 * sign, 0.918, 2.541, 0.589, 1.66, 0.758)
    p.add('block', marble, 2.602 * sign, 1.788, 2.536, 0.724, 0.218, 0.818)
    p.add('light', saffron, 2.602 * sign, 1.903, 2.536, 0.153, 0.346, 0.154)
    p.lamp(saffron, 2.598 * sign, 2.161, 2.693, 11, 5)
    for (let i = 0; i < 6; i++)
      p.add('block', marble, sign * 0.969, 0.115 + 0.177 * i, 2.874 - 0.132 * i, 0.209, 0.31, 0.317)
  }
  for (let i = 0; i < 8; i++) p.add('block', iStone(i), 0, 0.211 + 0.179 * i, 2.901 - 0.087 * i, 1.746, 0.186, 0.339)
  for (let i = 0; i < 3; i++)
    p.add('column', i === 1 ? glaze : gold, 0, 1.933 + 0.166 * i, -0.05, 4.11, 0.153, 4.11, PI / 8)
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4 + PI / 8
    p.arc('block', marble, 0, -0.05, a, 1.266, 2.794, 1.073, 1.099, 0.321)
    p.arc('metal', bronze, 0, -0.05, a, 1.421, 2.753, 0.561, 1.082, 0.131)
    p.arc('light', emerald, 0, -0.05, a, 1.516, 2.753, 0.139, 0.786, 0.069)
    p.arc('column', gold, 0, -0.05, a, 1.781, 2.595, 0.16, 0.662, 0.16)
    p.arc('column', sand, 0, -0.05, a, 1.104, 3.546, 0.169, 0.468, 0.165)
    p.arc('metal', brass, 0, -0.05, a, 1.068, 3.811, 0.841, 0.107, 0.166)
  }
  p.add('column', marble, 0, 3.355, -0.05, 3.391, 0.221, 3.391)
  p.add('column', brass, 0, 3.472, -0.05, 2.717, 0.108, 2.717)
  p.add('column', glaze, 0, 3.533, -0.05, 2.349, 0.076, 2.349)
  p.add('column', gold, 0, 3.627, -0.05, 1.561, 0.143, 1.561)
  p.add('column', bronze, 0, 3.766, -0.05, 1.361, 0.153, 1.361)
  p.motion(
    'Lantern fire',
    0,
    3.83,
    -0.05,
    q => q.model('Fire', fire, 'light', 0xffffff, 0, 0, 0),
    (body, t) => {
      body.rotation.y = 1.32 * t
      body.scale.y = 0.886 + 0.113 * sin(11 * t) + 0.06 * cos(18 * t)
    },
  )
  p.add('column', gold, 0, 1.585, 2.396, 1.711, 0.195, 1.16)
  p.add('column', glaze, 0, 1.751, 2.396, 1.37, 0.187, 1.059)
  p.add('light', emerald, 0, 2.148, 2.396, 0.541, 0.741, 0.594)
  p.motion(
    'Green flash',
    0,
    1.839,
    2.396,
    q => {
      for (let i = 0; i < 8; i++) {
        const a = (turn * i) / 8
        q.arc('metal', brass, 0, 0, a, 0.499, 0.384, 0.071, 0.811, 0.073)
        q.arc('metal', gold, 0, 0, a, 0.511, 0.809, 0.441, 0.093, 0.162)
        q.arc('metal', bronze, 0, 0, a, 0.384, 0.953, 0.212, 0.403, 0.261)
      }
    },
    (body, t) => (body.rotation.y = 1.21 * t),
  )
  p.lamp(emerald, 0, 2.47, 2.94, 15, 7)
}

/** One laid marble compass, cut in eight sun rays. Use real narrow
 * tesserae for the outer sawtooth instead of a decal over the floor. */
function windrose(phase: number) {
  const night = phase === 3,
    sky = phase === 2
  const corner = (a: number, r: number): [number, number, number] => [
    sin(a) * r,
    (r > 1.99 && r < 2.29) || (sky && r > 1.3 && r < 1.78) ? -0.012 : -0.017,
    cos(a) * r,
  ]
  return facets(face => {
    const d = PI / 8
    for (let i = 0; i < 16; i++) {
      const a = i * d,
        b = a + d,
        t = i % 2 ? (sky ? 0.766 : night ? 0.499 : 0.72) : sky ? 1.275 : 1.783,
        u = i % 2 ? (sky ? 1.275 : 1.783) : sky ? 0.766 : night ? 0.499 : 0.72
      face(
        i % 2 ? (night ? glaze : sky ? lapis : sand) : night ? emerald : sky ? gold : marble,
        corner(0, 0),
        corner(a, t),
        corner(b, u),
      )
      face(
        night ? (i % 2 ? 0x142945 : 0x223751) : sky ? (i % 2 ? 0x37304f : 0x4c3766) : i % 2 ? lapis : glaze,
        corner(a, t),
        corner(a, 1.886),
        corner(b, 1.886),
        corner(b, u),
      )
      face(gold, corner(a, 1.886), corner(a, 1.979), corner(b, 1.979), corner(b, 1.886))
      face(bronze, corner(a, 1.979), corner(a, 2.31), corner(b, 2.31), corner(b, 1.979))
      face(
        i % 2 ? (night ? glaze : sky ? lapis : sand) : night ? emerald : sky ? gold : marble,
        corner(a, 2.31),
        corner(a, 2.536),
        corner(b, 2.536),
        corner(b, 2.31),
      )
    }
    if (sky)
      for (let i = 0; i < 24; i++) {
        const a = (i * turn) / 24,
          r = i % 2 ? 1.442 : 1.668
        face(marble, corner(a - 0.048, r), corner(a, r + 0.101), corner(a + 0.048, r), corner(a, r - 0.101))
      }
    for (let i = 0; i < 64; i++) {
      const a = (i * turn) / 64
      face(i % 2 ? gold : copper, corner(a, 2.24), corner(a + 0.064, 2.24), corner(a + 0.04, 2.033))
    }
  })
}

function tablet(p: Mason, teal: boolean) {
  p.add('block', bronze, 0, 0.191, 0, 1.117, 0.413, 1.204)
  p.add('block', teal ? glaze : sand, 0, 0.758, 0, 0.798, 0.994, 0.824)
  p.add('block', gold, 0, 1.153, 0, 0.912, 0.148, 0.91)
  p.add('block', marble, 0, 1.286, 0, 1.069, 0.137, 1.049)
  p.add('metal', lapis, 0, 1.373, 0.071, 0.726, 0.074, 0.536)
  for (const sign of sides) {
    p.add('metal', brass, sign * 0.314, 1.389, 0.074, 0.062, 0.087, 0.623)
    p.add('light', teal ? emerald : saffron, sign * 0.177, 0.694, 0.421, 0.052, 0.428, 0.035)
  }
  for (let i = 0; i < 4; i++) p.add('metal', gold, -0.049, 1.417, 0.217 - i * 0.092, 0.211 + 0.09 * cos(i), 0.03, 0.026)
}

function waterfront(s: Survey) {
  const day = s.phase !== 3
  const [a, b] = s.way
  s.p.model('Sun inlay', () => windrose(s.phase), 'smooth', 0xffffff, b.x, 0, b.y)
  const yaw = Math.atan2(b.x - a.x, b.y - a.y)
  s.p.scope(a.x, 0, a.y, yaw, p => {
    p.add('block', day ? sand : glaze, 0, -0.076, -0.29, 3.98, 0.142, 3.816)
    for (const sign of sides) {
      p.add('block', marble, sign * 1.954, 0.003, -0.31, 0.226, 0.183, 3.81)
      p.add('metal', brass, sign * 1.696, 0.011, -0.31, 0.087, 0.05, 3.81)
      p.add('block', iron, sign * 1.626, 0.046, -1.856, 0.632, 0.189, 0.593)
    }
    for (let i = 0; i < 6; i++) p.add('metal', glaze, 0, 0.003, 1.227 - 0.589 * i, 2.988, 0.016, 0.047)
  })
  // Both harbour roads head east, almost parallel. Survey.path splays
  // them near the ship. Colour and curb distinguish the return road.
  s.path(0.91, (p, i, _t, outbound) => {
    const lane = outbound && s.phase === 1
    for (const sign of sides) {
      const x = sign * 0.714
      p.add('block', day ? iStone(i + sign) : i % 2 ? 0x687780 : 0x54656a, x, -0.059, 0, 1.406, 0.076, 0.898)
      p.add('block', lane ? lapis : day ? glaze : pitch, sign * 1.461, -0.035, 0, 0.196, 0.1, 0.91)
      p.add('metal', i % 3 === 0 ? gold : brass, sign * 1.464, 0.018, 0, 0.082, 0.021, i % 4 ? 0.289 : 0.711)
      if (!day && i % 3 === 1) p.add('light', emerald, sign * 1.321, 0.006, 0.034, 0.079, 0.023, 0.276)
    }
  })
  for (let j = 1; j < s.way.length; j++) {
    const start = s.way[j - 1],
      end = s.way[j],
      x = end.x - start.x,
      z = end.y - start.y
    const l = Math.hypot(x, z)
    for (let i = 6, n = 0; i < l - 4.9; i += 7.772, n++) {
      const side = s.phase === 1 ? -1 : n % 2 ? -1 : 1
      s.plot(
        start.x + (x * i + side * 3.266 * z) / l,
        start.y + (z * i - side * 3.266 * x) / l,
        1.37,
        1.369,
        Math.atan2(x, z),
        p => tablet(p, !day),
        1.81,
      )
    }
  }
}

function portico(p: Mason) {
  for (const sign of sides) column(p, sign * 1.503, 0, 2.88, 0.75)
  p.add('block', sand, 0, 3.195, 0, 4.379, 0.31, 1.252)
  p.add('block', lapis, 0, 3.412, 0, 4.511, 0.186, 1.31)
  for (let i = 0; i < 12; i++) p.add('metal', gold, (i - 5.5) * 0.341, 3.521, 0, 0.174, 0.059, 0.174, 0.785)
}

export function pharos(s: Survey) {
  const p = s.phase
  if (p === 1) s.head(9.652, 3.586, q => q.scope(0, 0, 0.043, 0, galley, 0, 0, 0.944, 0.69))
  if (p === 2) s.head(9.876, 4.104, p => p.scope(0, 0, 0, 0, observatory, 0, 0, 1, 0.737))
  if (p === 3) s.head(7.008, 5.147, q => q.scope(0, 0, 0, 0, lighthouse, 0, 0, 1, 0.817))
  s.entrance(
    4.786,
    2.291,
    post => {
      portico(post)
      if (p === 1) {
        for (let j = 0; j < 4; j++) post.add('block', sand, (j - 1.5) * 1.051, 0.138, 0.025, 1.012, 0.388, 2.13)
      } else {
        post.add('drum', p === 2 ? bronze : glaze, 0, 0.697, 0.023, 1.126, 1.432, 1.126)
        post.add('drum', brass, 0, 1.412, 0.023, 1.351, 0.176, 1.351)
        post.add('lens', p === 2 ? saffron : emerald, 0, 1.737, 0.023, 0.659, 0.67, 0.659)
        post.lamp(p === 2 ? saffron : emerald, 0, 1.91, 0.083, 12, 5.893)
      }
    },
    0.116,
  )
  waterfront(s)
  s.scatter(12, 4.489, 1.868, (q, i) => {
    if (i % 3 === p % 3) portico(q)
    else {
      for (const sign of sides) {
        const h = 0.669 + 1.092 * (1 + sin(2.92 * i + 0.66 * sign))
        column(q, sign * 1.118, 0, h, 0.805)
        if (i % 3 === 1) q.add('block', iStone(i), sign * 0.826, 0.12, 0.537, 1.909, 0.32, 0.659, 0.227)
      }
    }
  })
  // From intact porticoes down to snapped, half-sunken drums. Keep
  // the broken capitals different at either side of the harbour.
  s.scatter(12, 2.632, 2.533, (q, i) => {
    const angle = 0.29 * sin(i * 1.84),
      h = 0.73 + 0.446 * cos(i * 2.79)
    q.add('block', sand, -0.157, 0.034, -0.173, 1.691, 0.349, 1.022, angle, 0.087)
    q.add('column', marble, -0.421, 0.118, -0.272, 0.932, h * 1.51, 0.915, angle, 0.263)
    q.add(
      'column',
      i % 2 ? glaze : bronze,
      -0.421 - 0.171 * h,
      0.068 + 0.72 * h,
      -0.272,
      0.988,
      0.136,
      0.988,
      angle,
      0.263,
    )
    q.add('column', iStone(i), 0.134, 0.168, 0.459, 0.751, 1.551, 0.759, angle, 1.454)
    q.add('column', marble, 0.63, 0.123, 0.427, 0.876, 0.391, 0.883, angle, 1.454)
    if (i % 2) q.add('block', glaze, 0.847, 0.146, 0.412, 0.153, 0.864, 0.946, angle, 0.069, 0.286)
    else q.add('block', iStone(i + 1), 0.638, 0.328, -0.331, 0.678, 0.866, 1.03, -0.211, 0.125, 0.253)
  })

  s.border('block', p === 3 ? 0x4c5869 : sand, p === 3 ? emerald : saffron)
}
