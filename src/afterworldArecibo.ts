import { type Mason, type Survey, PI, turn, cos, sin, sides, iron, pitch, facets } from './afterworldKit.ts'

const vermilion = 0xcc4325,
  pearl = 0xe9ece2,
  steel = 0x88969c,
  navy = 0x293b5c,
  ochre = 0xffaa24
const fan = 0x639f32,
  moss = 0x546c36,
  light = 0xaaf2ff,
  amber = 0xffba57

/** A crowned palm. Split tips and a raised midrib break up its shadow
 * without alpha cards or a separate wind surface for the canopy. */
function frond() {
  return facets(face => {
    function bend(t: number, side: number): [number, number, number] {
      const w = (0.22 + 0.89 * sin(t * PI)) * 0.31 * side
      return [0.163 * sin(4 * t) + w, 1.58 * t - 2.11 * t * t - 0.47 * Math.abs(w), t]
    }
    for (const side of sides)
      for (let i = 0; i < 6; i++) {
        const a = i / 6,
          b = (i + 1) / 6
        face(i % 2 ? 0xa9d279 : 0x9ec47b, bend(a, 0), bend(a, 0.22 * side), bend(b, 0.22 * side), bend(b, 0))
        face(
          i % 2 ? 0x70b05a : 0x88bf73,
          bend(a, 0.22 * side),
          bend(a + 0.052, side),
          bend(b + 0.038, side * 0.98),
          bend(b, 0.22 * side),
        )
      }
  })
}
function leaves(p: Mason, x: number, y: number, z: number, r: number, side: number) {
  for (let i = 0; i < 6; i++) {
    const a = (turn * i) / 6 + side
    p.model(
      'Palm',
      frond,
      'cloth',
      i % 3 === 0 ? 0xb9db69 : 0x77c578,
      x,
      y,
      z,
      r,
      0.536 * r,
      r * (0.942 + 0.178 * cos(2.35 * i)),
      a,
      0.151 * sin(3 * i),
      0.334 * sin(i * 2.35),
    )
  }
}

function karst(p: Mason, j: number) {
  const size = 1.335 + 0.652 * sin(j * 2.31)
  p.add('rock', 0x6e7865, 0.07, 0.29, -0.204, 1.913, size, 1.928, 0.519)
  p.add('rock', moss, 0.051, 0.23 + 0.265 * size, -0.242, 1.751, size * 0.561, 1.897, 0.553)
  leaves(p, 0.113, 0.511 + 0.43 * size, -0.031, 1.143, j)
  // Heliconias in the gaps between the boulders.
  for (let i = 0; i < 3; i++) {
    const x = -0.631 + 0.233 * i
    p.bar('pipe', fan, x, 0.094, 0.554, x - 0.079, 0.771 + 0.089 * i, 0.841, 0.036)
    for (let k = 0; k < 4; k++) {
      const f = 1 - 2 * (k % 2)
      p.add(
        'bud',
        k === 3 ? ochre : 0xf25619,
        x - 0.066 + f * 0.073,
        0.543 + 0.081 * k + 0.083 * i,
        0.776,
        0.127,
        0.256,
        0.139,
        0,
        f * -0.982,
      )
    }
  }
}

/** Blue flights, ivory bill, red forehead and the white eye ring of
 * the island's iguaca. A short pair of balancing beats, then it rests. */
function flight(sign: number) {
  const wing = facets(face => {
    for (let i = 0; i < 7; i++) {
      const x = 0.148 + 0.057 * i,
        tip = 0.18 + 0.49 * sin(0.233 * (i + 1))
      face(
        i % 2 ? 0x205d92 : 0x2584b8,
        [x, 0.063, 0.174 - i * 0.06],
        [tip, 0.028, 0.092 - i * 0.098],
        [tip + 0.084, 0.038, 0.071 - i * 0.098],
        [x + 0.059, 0.071, 0.104 - i * 0.06],
      )
    }
    face(0x64b825, [0, 0, 0.126], [0.464, 0.093, 0.198], [0.591, 0.032, -0.147], [0.173, 0.05, -0.229])
    face(0x94d937, [0, 0, 0.126], [0.078, 0.123, 0.04], [0.464, 0.093, 0.198])
  }).scale(sign, 1, 1)
  // Mirroring also reverses winding. Refit face normals to the reflected
  // triangles before the two-sided feather material chooses the sunlit face.
  if (sign < 0) wing.computeVertexNormals()
  return wing
}

function parrot(p: Mason) {
  p.add('bud', 0x489421, 0, 0.252, 0, 0.31, 0.521, 0.304, 0, 0, 0.54)
  for (const x of sides) {
    p.add('bud', 0x1d6859, 0.046 * x, 0.108, -0.249, 0.097, 0.603, 0.049, 0, x * 0.112, 1.01)
    p.add('pipe', iron, x * 0.069, 0.043, 0.018, 0.062, 0.141, 0.069, 0, 0, 0.377)
  }
  p.motion(
    'Iguaca',
    0,
    0.446,
    0.113,
    q => {
      q.add('bud', 0x70c226, 0, 0, 0, 0.292, 0.286, 0.274)
      q.add('bud', vermilion, 0, 0.076, 0.099, 0.206, 0.098, 0.119)
      q.add('bud', 0xf3dc9f, 0, -0.026, 0.156, 0.121, 0.156, 0.119, 0, 0, -0.392)
      for (const x of sides) {
        q.add('bud', pearl, 0.112 * x, 0.015, 0.057, 0.058, 0.099, 0.102)
        q.add('bud', pitch, 0.134 * x, 0.017, 0.065, 0.038, 0.046, 0.046)
      }
    },
    (body, t) => body.rotation.set(0.33 * sin(2.64 * t), 0.491 * sin(t * 0.71), 0.054 * cos(t * 2.61)),
  )
  for (const j of sides) {
    p.motion(
      j === 1 ? 'Port wing' : 'Starboard wing',
      j * 0.075,
      0.324,
      0.049,
      q => {
        q.model('Primaries', () => flight(j), 'cloth', 0xffffff, 0, 0, 0)
      },
      (body, t) => {
        const lift = Math.max(0, cos(t * 0.948)) ** 4
        body.rotation.set(-0.168, j * 0.596 * (1 - lift), j * (-0.182 + lift * (0.633 + 0.58 * sin(t * 11.11))), 'YXZ')
      },
    )
  }
}

/** A scalloped pool fills the bowl at the foot of three limestone
 * lips. The white edges of the ribbons continue under the rock. */
function cascades() {
  return facets(face => {
    function pool(a: number, r: number): [number, number, number] {
      const k = r * (1 + 0.124 * cos(a * 7) + 0.073 * sin(a * 13))
      return [2.068 * k * sin(a), 0.017 + 0.028 * (1 - r), 1.223 + 0.719 * k * cos(a)]
    }
    for (let i = 0; i < 34; i++) {
      const a = (i * turn) / 34,
        b = a + turn / 34
      face(i % 5 ? 0x078880 : 0x16877e, pool(a, 0), pool(a, 0.676), pool(b, 0.676))
      face(i % 3 ? 0x22a496 : 0x42c7b2, pool(a, 0.676), pool(a, 1), pool(b, 1), pool(b, 0.676))
    }
    for (let j = 0; j < 3; j++) {
      const h = 0.418 + j * 0.568,
        w = 2.541 - 0.553 * j,
        z = 1.081 - 0.482 * j
      function drop(i: number, k: number): [number, number, number] {
        const f = i / 15 - 0.5,
          x = f * w
        const belly = 0.227 + 0.052 * sin(34 * f) - 0.839 * f * f
        if (k === 0) return [x * 1.12, h + 0.043, z - 0.311]
        if (k === 1) return [x * 0.981, h + 0.071, z + belly - 0.093]
        if (k === 2) return [x * 0.943, h + 0.022, z + belly]
        if (k === 3) return [x * 0.924, h - 0.169, z + belly + 0.058]
        return [x * 1.048, h - 0.533, z + belly + 0.086]
      }
      for (let i = 0; i < 15; i++) {
        const key = (i * 41 + j * 7) % 7
        const water = [0x219d98, 0x7fe3d9, 0x4abcb1, 0x30aeb2]
        for (let k = 0; k < 4; k++)
          face(
            key === 2 ? 0xa8e9da : key === 1 ? 0x10888a : water[k],
            drop(i, k),
            drop(i + 1, k),
            drop(i + 1, k + 1),
            drop(i, k + 1),
          )
      }
    }
  })
}

function spring(p: Mason) {
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.598,
      z = -0.717 + 0.106 * x * x,
      h = 2.462 + 1.141 * cos(i * 2.194)
    p.add('rock', 0x77836b, x, h * 0.49, z, 1.081, h * 1.12, 1.688, i)
    p.add('rock', 0x4d762b, x, h * 0.91, z - 0.15, 0.838, 0.543, 1.318, i)
    if (i % 2 === 0) leaves(p, x, h, z, 0.723, i)
  }
  for (const sign of sides) {
    const x = sign * 1.913
    p.add('rock', 0x798156, x, 1.108, 0.221, 1.998, 2.582, 1.722, 0.245)
    p.bar('pipe', 0x7d5036, x, 0.17, 0.068, x * 0.853, 3.157, 0.107, 0.232)
    leaves(p, x * 0.853, 3.11, 0.107, 1.113, sign)
  }
  p.model('Travertine falls', cascades, 'cloth', 0xffffff, 0, 0, 0)
  for (let j = 0; j < 3; j++) {
    const h = 0.418 + j * 0.568,
      w = 2.83 - 0.631 * j,
      z = 1.083 - 0.461 * j
    p.add('rock', moss, 0, h - 0.291, z - 0.372, w + 0.524, 0.711, 0.983, 0.094)
    for (let n = 0; n < 9; n++) {
      const x = (n - 4) * w * 0.103
      p.add(
        'bud',
        n % 3 ? 0xa2e6d3 : 0x65cfce,
        x,
        h - 0.479 + 0.034 * sin(n * 3.79),
        z + 0.326 - 0.011 * n - 0.074 * x * x,
        0.361,
        0.143,
        0.226,
      )
    }
  }
  for (const sign of sides)
    for (let i = 0; i < 5; i++) {
      const a = sign * (0.84 + i * 0.347)
      const x = 1.857 * sin(a),
        z = 1.176 + 0.723 * cos(a)
      p.add('rock', i % 2 ? 0x536436 : 0x536658, x, 0.021, z, 0.564, 0.473 + 0.236 * cos(1.969 * i), 0.531, 0.439 * i)
      if (i === 2) leaves(p, x, 0.211, z, 0.371, sign)
    }
  p.bar('pipe', 0x604126, -2.323, 0.378, 1.411, -0.229, 1.181, 1.432, 0.207)
  p.bar('pipe', 0x714431, -0.246, 1.175, 1.429, 0.865, 1.203, 1.479, 0.145)
  p.bar('pipe', 0x5d4029, -1.15, 0.823, 1.413, -1.614, 1.367, 1.496, 0.083)
  p.scope(0.119, 1.267, 1.457, -0.332, q => q.mount(0, 1.544, parrot))
  p.lamp(0xa6f6ed, -1.246, 2.351, 1.735, 4.675, 5.165)
}

/** Trussed steel support. The tapered legs carry the pulleys and
 * spread the load into two different concrete feet. */
function tower(p: Mason, h: number, r: number) {
  const n = 7
  for (const side of sides) {
    p.add('block', steel, r * side, 0.089, 0, 0.694, 0.273, 1.139)
    for (let i = 0; i < n; i++) {
      const from = 0.11 + (h * i) / n,
        to = from + h / n
      const x = r * side * (1 - (0.63 * i) / n),
        u = x - (r * side * 0.63) / n
      const c = i % 2 ? pearl : vermilion
      for (const f of sides) {
        p.bar('metal', c, x, from, 0.294 * f, u, to, 0.294 * f, 0.14, 0.133)
        p.bar('metal', c, x, from, 0.284 * f, -u, to, 0.284 * f, 0.054, 0.057)
      }
      p.bar('metal', c, u, to, 0.354, u, to, -0.36, 0.097, 0.091)
      p.bar('metal', iron, x, from, 0.311, u, to, -0.311, 0.071, 0.069)
    }
  }
  p.add('metal', vermilion, 0, h + 0.14, 0, r * 1.52, 0.149, 0.876)
  p.add('light', 0xff7561, 0, h + 0.391, 0, 0.144, 0.312, 0.149)
}

function gantry(p: Mason) {
  tower(p, 5.536, 1.123)
  for (const sign of sides) {
    p.bar('pipe', steel, 0.39 * sign, 5.491, 0.296, 2.293 * sign, 2.04, 0.761, 0.053)
    p.bar('metal', steel, 0.749 * sign, 3.149, 0.013, 2.367 * sign, 1.817, 0.764, 0.137)
    p.add('metal', ochre, 2.378 * sign, 1.773, 0.751, 0.278, 0.583, 0.491)
  }
  p.add('metal', iron, 0, 1.633, 0.772, 4.963, 0.226, 0.648)
  p.add('metal', ochre, 0, 1.479, 0.985, 4.983, 0.124, 0.227)
  p.add('pipe', steel, 0, 1.763, 1.079, 0.077, 4.895, 0.086, 0, PI * 0.5)
  for (let j = 0; j < 9; j++) p.add('metal', pitch, (j - 4) * 0.53, 1.652, 1.099, 0.248, 0.127, 0.064, 0, 0.53)
  p.motion(
    'Cable trolley',
    0,
    1.617,
    0.852,
    q => {
      q.add('metal', ochre, 0, -0.219, 0, 0.79, 0.34, 0.677)
      for (const x of sides) {
        q.add('drum', pitch, x * 0.239, -0.053, 0.086, 0.266, 0.684, 0.266, 0, 0, PI * 0.5)
        q.add('drum', steel, x * 0.239, -0.053, 0.142, 0.131, 0.693, 0.131, 0, 0, PI * 0.5)
        q.add('metal', iron, x * 0.234, -0.638, 0, 0.061, 0.585, 0.064)
      }
      q.add('metal', vermilion, 0, -0.951, 0, 0.821, 0.419, 0.501)
      q.add('light', amber, 0, -0.857, 0.268, 0.612, 0.086, 0.034)
      q.add('metal', iron, 0, -1.232, 0, 0.46, 0.173, 0.389)
    },
    (body, t) => (body.position.x = 1.728 * sin(0.897 * t)),
  )
  p.lamp(amber, 0.117, 2.104, 1.12, 15, 5.67)
}

/** Fill the eighteen meridians of the Gregorian dome in pearl and
 * sky-blue sheets. The thin blue ribs meet at the underside. */
function dome() {
  const rim = (a: number, h: number): [number, number, number] => [sin(a) * cos(h), -sin(h), cos(a) * cos(h)]
  return facets(face => {
    for (let i = 0; i < 18; i++) {
      const t = (i * turn) / 18
      for (let j = 0; j < 6; j++) {
        const a = (j * PI) / 12,
          b = a + PI / 12
        if (j === 5) face(steel, rim(t, a), rim(t + turn / 18, a), [0, -1, 0])
        else {
          face(i % 2 ? pearl : 0xbacbe2, rim(t, a), rim(t + 0.311, a), rim(t + 0.311, b), rim(t, b))
          face(navy, rim(t + 0.311, a), rim(t + turn / 18, a), rim(t + turn / 18, b), rim(t + 0.311, b))
        }
      }
      // The service cap bridges the opening. The ribs run all the
      // way over its rim, past the joints to the bearing in the centre.
      function hood(a: number, l: number): [number, number, number] {
        const r = [1.007, 0.951, 0.763, 0.518, 0.211, 0][l]
        return [r * sin(a), [0, 0.114, 0.217, 0.289, 0.348, 0.375][l], r * cos(a)]
      }
      const panels = [steel, i % 2 ? 0xbcc9da : 0xa5bad7, i % 2 ? 0xe4eff7 : 0xd9e2f1, pearl, navy]
      for (let j = 0; j < 5; j++) {
        const a = t + turn / 18,
          b = t + 0.324
        if (j === 4) face(0x497e9a, hood(t, j), hood(a, j), hood(a, j + 1))
        else {
          face(panels[j], hood(t, j), hood(b, j), hood(b, j + 1), hood(t, j + 1))
          face(i % 3 ? 0x94a2bc : navy, hood(b, j), hood(a, j), hood(a, j + 1), hood(b, j + 1))
        }
      }
    }
  })
}

function feed(p: Mason) {
  for (const sign of sides) {
    const x = sign * 3.84
    p.add('block', steel, x, 0.293, -1.114, 0.811, 0.685, 0.963)
    p.bar('metal', pearl, x, 0.266, -1.108, x - 0.311 * sign, 5.318, -1.267, 0.257)
    for (const z of [-1.251, 1.832]) {
      p.bar('pipe', steel, x - 0.311 * sign, 5.318, -1.267, 1.353 * sign, 2.743, z, 0.063)
      p.bar('pipe', iron, x - 0.337 * sign, 5.357, -1.284, 0.707 * sign, 2.745, z, 0.052)
      if (sign === 1) p.bar('metal', pearl, -3.56, 2.732, z, 3.56, 2.732, z, 0.106)
    }
    p.add('light', light, x - 0.311 * sign, 5.369, -1.301, 0.182, 0.167, 0.168)
  }
  for (const x of sides) {
    p.bar('metal', steel, 3.55 * x, 2.732, -1.251, 3.55 * x, 2.732, 1.832, 0.137, 0.126)
    for (let i = 0; i < 14; i++) {
      const u = -3.504 + i * 0.5,
        z = x < 0 ? -1.251 : 1.832
      p.bar('metal', steel, u, 2.736, z, u + 0.503, 3.179, z, 0.077)
      p.bar('metal', pearl, u + 0.503, 3.179, z, u + 0.512, 2.736, z, 0.067)
    }
    p.bar('metal', pearl, -3.583, 3.173, x < 0 ? -1.251 : 1.832, 3.538, 3.173, x < 0 ? -1.251 : 1.832, 0.099)
  }
  p.motion(
    'Gregorian focus',
    0,
    2.698,
    0.182,
    q => {
      q.model('Receiver', dome, 'cloth', 0xffffff, 0, 0, 0.259, 1.541, 1.696, 1.541)
      q.add('drum', steel, 0, 0.657, 0.259, 0.387, 0.153, 0.387)
      q.add('lens', light, 0, 0.789, 0.259, 0.169, 0.198, 0.169)
      q.add('drum', navy, 0, -0.309, 0.259, 3.171, 0.211, 3.171)
      q.add('drum', steel, 0, -1.707, 0.259, 0.444, 0.244, 0.44)
      q.add('lens', 0x66e6ff, 0, -1.844, 0.259, 0.343, 0.298, 0.343)
      for (const sign of sides) {
        const x = sign * 2.412
        q.add('drum', navy, x, 0.127, 0.122, 1.151, 0.252, 1.151)
        q.add('drum', steel, x, 0.286, 0.122, 0.886, 0.116, 0.886)
        q.add('drum', iron, x, 0.367, 0.122, 0.617, 0.089, 0.617)
        q.add('lens', light, x, 0.413, 0.122, 0.266, 0.093, 0.266)
        q.add('drum', steel, x, -0.217, 0.122, 0.177, 0.547, 0.177)
        for (let i = 0; i < 4; i++) {
          const d = 0.391 + 0.161 * i
          q.add('drum', i % 2 ? 0xa9d7f0 : iron, x, -0.566 - 0.192 * i, 0.122, d, 0.246, d)
        }
        q.add('lens', light, x, -1.278, 0.121, 0.254, 0.151, 0.253)
      }
    },
    (body, t) => (body.rotation.y = 0.225 * sin(t * 0.762)),
  )
  p.lamp(0x7fdbff, 0.095, 1.264, 0.809, 27, 6.724)
}

/** Only cable the exposed spans. Each pair of trussed uprights
 * reserves a slim plot against the outer edge of the service road, so
 * the railing can never cross an entrance or an approach lane. */
function braces(s: Survey) {
  for (let i = 1; i < s.way.length; i++) {
    const a = s.way[i - 1],
      b = s.way[i],
      x = b.x - a.x,
      z = b.y - a.y
    const d = Math.hypot(x, z),
      yaw = Math.atan2(x, z)
    const n = Math.floor((d - 9.421) / 6.823)
    for (let k = 0; k < n; k++) {
      const along = (k - (n - 1) * 0.5) * 6.823 + 0.5 * d
      for (const side of sides) {
        const off = side * 1.763
        s.plot(a.x + (x * along + z * off) / d, a.y + (z * along - x * off) / d, 0.444, 6.389, yaw, p => {
          for (const j of sides) {
            p.add('metal', iron, 0, 0.032, 2.977 * j, 0.42, 0.201, 0.413)
            p.add('metal', vermilion, 0, 0.715, 2.977 * j, 0.157, 1.465, 0.177)
            p.add('metal', pearl, 0, 1.216, 2.977 * j, 0.163, 0.241, 0.183)
            p.add('light', amber, 0, 1.475, 2.977 * j, 0.153, 0.064, 0.172)
          }
          for (let j = 0; j < 8; j++) {
            const t = j / 4 - 1,
              r = t + 0.25,
              h = 0.524 + 0.818 * t * t
            p.bar('metal', steel, 0, h, t * 2.977, 0, 0.524 + 0.818 * r * r, r * 2.977, 0.053)
            if (j % 2) p.bar('metal', steel, 0, h, t * 2.977, -0.176 * side, 0.026, t * 2.977, 0.039)
          }
        })
      }
    }
  }
}

/** Side spans suspend the lights. The whole middle of the deck stays
 * open even where the approach changes bearing. */
function catwalk(s: Survey) {
  s.path(0.734, (p, i) => {
    const g = i % 6 === 5
    p.add('metal', g ? 0x343d46 : i % 2 ? 0x687579 : 0x798585, 0, -0.068, 0, 2.876, 0.107, 0.702)
    for (const sign of sides) {
      p.add('metal', i % 3 ? iron : ochre, 1.445 * sign, 0.003, 0, 0.143, 0.095, 0.732)
      p.add('metal', i % 3 ? ochre : pearl, 1.237 * sign, -0.006, 0, 0.074, 0.023, 0.603)
      if (g) p.add('metal', ochre, 0.427 * sign, -0.002, 0, 0.835, 0.023, 0.102, 0.456 * sign)
    }
  })
}

function deck(s: Survey) {
  const [a, b] = s.way
  const p = s.phase,
    trail = p === 1
  const tone = trail ? moss : p === 2 ? ochre : steel
  s.p.scope(a.x, 0, a.y, Math.atan2(b.x - a.x, b.y - a.y), q => {
    for (let j = 0; j < 8; j++) {
      q.add(
        trail ? 'timber' : 'metal',
        j % 3 === 0 ? iron : trail ? 0x815b36 : steel,
        0,
        -0.044,
        1.362 - j * 0.453,
        3.744,
        0.078,
        0.43,
      )
      for (const sign of sides) q.add('metal', tone, sign * 1.595, 0.012, 1.362 - j * 0.453, 0.137, 0.061, 0.434)
    }
    for (const sign of sides) q.add('light', trail ? amber : light, sign * 1.829, 0.035, -0.08, 0.056, 0.031, 2.922)
  })
  s.p.scope(b.x, 0, b.y, 0, q => {
    // Jagged flagstones give way to a striped warning sill and finally
    // to the three radii of the antenna platform. The centre is left
    // quiet for the animated instrument and the rays marking its range.
    if (trail) {
      for (let j = -2; j <= 2; j++) {
        const span = Math.abs(j) === 2 ? 3 : 5
        for (let i = 0; i < span; i++) {
          const x = (i + 0.5 - span * 0.5) * 0.884
          q.add(
            'block',
            (i + j) % 3 ? 0x787758 : 0x938569,
            x,
            -0.067,
            j * 0.899,
            0.866,
            0.095,
            0.861,
            0.039 * sin(i * 3.68 + j),
          )
        }
      }
      for (const sign of sides)
        for (let k = -2; k <= 2; k++)
          q.add(
            'timber',
            k % 2 ? 0x664332 : 0x966b44,
            sign * (Math.abs(k) === 2 ? 1.544 : 2.368),
            -0.041,
            0.899 * k,
            0.272,
            0.098,
            0.827,
          )
      return
    }
    for (let i = -2; i <= 2; i++) {
      const w = 4.493 - (Math.abs(i) === 2 ? 0.748 : 0)
      const floor = p === 2 ? (i % 2 ? 0x344354 : iron) : i % 2 ? 0x37436b : navy
      q.add('metal', floor, 0, -0.076, i * 0.924, w, 0.11, 0.895)
      for (const sign of sides) {
        q.add('metal', tone, sign * (w * 0.5 - 0.101), -0.022, i * 0.924, 0.098, 0.067, 0.835)
        if (i !== 0)
          q.add('light', p === 2 ? amber : light, sign * (w * 0.5 - 0.331), -0.018, i * 0.924, 0.052, 0.041, 0.218)
      }
    }
    if (p === 2) {
      for (const side of sides) {
        q.add('metal', steel, 0, -0.012, side * 1.891, 2.822, 0.041, 0.391)
        for (let i = -4; i <= 4; i++)
          q.add('metal', i % 2 ? pitch : ochre, 0.298 * i, 0.012, side * 1.891, 0.193, 0.018, 0.315, side * 0.541)
      }
    } else {
      for (let i = 0; i < 24; i++) {
        const a = (i * PI) / 12
        q.arc('metal', i % 8 ? steel : light, 0, 0, a, 1.885, -0.013, 0.443, 0.045, i % 8 ? 0.049 : 0.117)
        if (i % 8 === 0) q.arc('metal', steel, 0, 0, a, 1.228, -0.013, 0.126, 0.041, 1.22)
      }
    }
  })
}

/** Cable seats, bridges and bolts. Reuse the same fittings as the
 * suspended array and light only the corners of the service road. */
function approaches(s: Survey) {
  const walk = s.phase === 2
  for (let n = 1; n < s.way.length; n++) {
    const a = s.way[n - 1],
      b = s.way[n],
      x = b.x - a.x,
      z = b.y - a.y,
      d = Math.hypot(x, z)
    const turn = Math.atan2(x, z)
    for (let k = 5.869, i = 1; k < d - 5.3; k += 5.84, i++) {
      const side = i % 2 === 0 ? -1 : 1,
        reach = 3.671 * side
      s.plot(
        a.x + (k * x + reach * z) / d,
        a.y + (k * z - reach * x) / d,
        2.977,
        2.931,
        turn,
        p => {
          if (s.phase === 1) karst(p, n + i)
          else {
            p.add('block', iron, 0, 0.137, 0, 1.452, 0.371, 1.82)
            p.add('metal', steel, 0, 0.712, 0, 1.192, 0.888, 1.073)
            p.add('metal', walk ? vermilion : navy, 0, 1.133, 0, 1.227, 0.153, 1.169)
            p.add('light', walk ? amber : light, 0, 1.224, 0, 0.866, 0.068, 0.087)
            for (let j = 0; j < 5; j++) p.add('metal', pitch, -0.396 + j * 0.202, 0.742, 0.547, 0.099, 0.399, 0.034)
            for (const j of sides) p.bar('pipe', iron, j * 0.487, 1.245, 0.343, j * 0.63, 1.793, 0.381, 0.086)
          }
        },
        1.414,
      )
    }
  }
}

/** Annular expansion joints give the bowl its scale. Use flat, narrow
 * wedge sections. The wet, heavily trodden walkway sits above the ribs. */
function seams() {
  return facets(face => {
    function point(r: number, a: number): [number, number, number] {
      return [sin(a) * r, -0.031, cos(a) * r]
    }
    for (let n = 0; n < 12; n++) {
      const r = 2.86 + n * 3.314
      for (let i = 0; i < 8; i++) {
        const a = (turn * i) / 96,
          b = (turn * (i + 1)) / 96
        face(0x1a2942, point(r, a), point(r + 0.057, a), point(r + 0.057, b), point(r, b))
        face(0x8caec4, point(r + 0.057, a), point(r + 0.094, a), point(r + 0.094, b), point(r + 0.057, b))
      }
    }
    for (let i = 0; i < 4; i++) {
      const a = (i * turn) / 48
      const x = sin(a) * 0.021,
        z = cos(a) * 0.021
      const r = i === 0 ? 1.38 : i === 2 ? 5.41 : 10.47
      const start = point(r, a),
        end = point(39, a)
      face(
        0x132339,
        [start[0] - z, -0.03, start[2] + x],
        [end[0] - z, -0.03, end[2] + x],
        [end[0] + z, -0.03, end[2] - x],
        [start[0] + z, -0.03, start[2] - x],
      )
    }
    // A few points of the Milky Way reflected in the blue panels.
    // Cut them from the same steel as the seams, below every walkway.
    for (let n = 0; n < 13; n++) {
      const r = 6.487 + 31.161 * Math.sqrt((n + 0.5) / 13)
      const a = 0.242 + 0.229 * sin(n * 3.611),
        x = sin(a) * r,
        z = cos(a) * r
      const size = n % 3 ? 0.041 : 0.096
      const tip = (i: number): [number, number, number] => {
        const d = i % 2 ? 0.28 * size : size,
          t = (i * PI) / 4
        return [x + sin(t) * d, -0.028, z + cos(t) * d]
      }
      for (let j = 0; j < 8; j++) face(n % 3 ? 0x9cbde1 : 0xdaefff, [x, -0.028, z], tip(j), tip(j + 1))
    }
  })
}

function reflector(s: Survey) {
  for (let i = 0; i < 12; i++) s.p.model('Reflector ribs', seams, 'steel', 0xffffff, 0, 0, 0, 1, 1, 1, (i * PI) / 6)
  // Follow the rim of the dish. Its retaining girders rise clear of
  // the playable surface, carrying the reflected tropical sky.
  s.border('metal', navy, light)
  s.path(1.064, (p, i) => {
    p.add('metal', i % 2 ? 0x566785 : 0x617091, 0, -0.061, 0, 2.641, 0.096, 1.043)
    for (const sign of sides) {
      p.add('metal', navy, 1.284 * sign, -0.027, 0, 0.172, 0.07, 1.042)
      p.add(i % 4 === 0 ? 'light' : 'metal', i % 4 === 0 ? light : steel, 1.248 * sign, 0.009, 0, 0.077, 0.022, 1.028)
      if (i % 2 === 0) p.add('metal', pearl, 0.69 * sign, 0.003, 0.017, 0.092, 0.03, 0.426)
    }
  })
}

export function arecibo(s: Survey) {
  const stage = s.phase
  if (stage === 1) s.head(6.572, 4.504, spring)
  if (stage === 2) s.head(5.292, 3.022, gantry)
  if (stage === 3) s.head(8.944, 3.327, q => q.scope(0, 0, 0.018, 0, feed, 0, 0, 1, 0.778))
  s.entrance(
    3.684,
    3.574,
    p => {
      if (stage === 1) karst(p, 3)
      else tower(p, 4.281, 1.29)
    },
    0.48,
  )
  deck(s)
  if (stage === 2) braces(s)
  approaches(s)
  if (stage === 1) {
    s.path(0.648, (p, i, _t, outbound) => {
      if (outbound) {
        // The rough trail gives way to a fitted three-column return road.
        // At the ferry landing the last rows flare to support both lamps.
        for (let j = -1; j <= 1; j++)
          p.add('block', (j + i) % 3 ? 0x847356 : 0x958667, j * 0.929, -0.064, 0, 0.915, 0.083, 0.637)
        return
      }
      const x = 0.37 * sin(i * 0.619)
      p.add('block', i % 3 ? 0x847356 : 0x88816c, x, -0.064, 0, 1.834, 0.083, 0.614, 0.014 * sin(i))
      if (i % 2) p.add('block', 0x728459, x > 0 ? -0.979 : 1.014, -0.029, 0.106, 0.461, 0.085, 0.463, 0.38)
    })
    s.border('timber', moss, amber)
  }
  if (stage === 2) {
    catwalk(s)
    s.border('metal', iron, amber)
  }
  if (stage === 3) reflector(s)
  if (stage < 3) s.scatter(stage === 1 ? 14 : 10, 3.475, 3.437, karst)
  if (stage > 1)
    s.scatter(stage === 2 ? 8 : 6, 3.582, 2.646, (p, i) => tower(p, 2.883 + 0.941 * (1 + sin(i * 1.5)), 1.125))
}
