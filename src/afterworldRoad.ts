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
  sin,
  cos,
  sides,
  tar,
  turn,
} from './afterworldKit.ts'

/** Paving below the interactive beacon. Its height stays below the decal
 * plane. The wider foot of each landing ties the two forked roads together. */
function landing(s: Survey) {
  const { index, phase } = s
  const mark = s.way[1]
  s.p.scope(mark.x, 0, mark.y, 0, p => {
    switch (index) {
      case 0:
        for (let i = 0; i < 17; i++) {
          const t = (i * turn) / 17
          p.arc('slab', i % 3 ? 0x76664e : 0x625441, 0, 0, t, 1.832 + 0.084 * sin(i * 7.138), -0.062, 0.625, 0.092, 0.441)
        }
        break
      case 1:
        // Ventilation grilles run down the sides of the refuge's entrance.
        for (let j = -2; j <= 2; j++) {
          const end = Math.abs(j) === 2
          p.add('block', end ? 0xb88455 : 0x966942, 0, -0.058, j * 0.841, end ? 3.952 : 2.448, 0.081, 0.824)
        }
        for (const sign of sides) {
          const x = 1.596 * sign
          p.add('block', 0x261d1e, x, -0.069, 0, 0.697, 0.079, 2.519)
          for (let j = -4; j <= 4; j++) p.add('block', 0x50443e, x, -0.043, 0.276 * j, 0.696, 0.055, 0.129)
          for (const i of sides) p.add('block', 0xd8af81, x + 0.337 * i, -0.04, 0, 0.052, 0.052, 2.503)
          p.add('block', 0xc98d51, 2.171 * sign, -0.058, 0, 0.386, 0.081, 2.503)
        }
        break
      case 3: {
        // Keep both the four stops and the outer turns of the thread
        // inside the Visby parapet. The same fourteen stones trace it.
        const span = phase === 3 ? 1.35 : 1
        p.add('column', 0x88755e, 0, -0.071, 0, 4.758 * span, 0.095, 4.758 * span)
        for (let i = 0; i < 14; i++) {
          const a = ((i + 0.5) * turn) / 14
          p.arc('block', i % 2 ? 0xb9a892 : 0x584538, 0, 0, a, 2.088 * span, -0.049, 0.896 * span, 0.066, 0.328)
          p.add('metal', brass, 1.814 * span * sin(a), -0.029, 1.814 * span * cos(a), 0.149, 0.033, 0.149, a + PI / 4)
        }
        break
      }
      case 4: {
        // A terrazzo carpet with dark marble corners and brass inlay.
        const marble = phase === 1 ? 0x285751 : phase === 2 ? 0x783c45 : 0x293f5d
        for (let i = -2; i <= 2; i++)
          for (let j = -2; j <= 2; j++) {
            const edge = Math.max(Math.abs(i), Math.abs(j)) === 2
            const tile = !edge ? 0xa9997e : (i + j) % 2 ? 0xdec7a3 : marble
            p.add('block', tile, i * 0.863, -0.058, j * 0.863, 0.852, 0.081, 0.852)
          }
        for (const sign of sides) {
          p.add('metal', brass, sign * 2.177, -0.035, 0, 0.057, 0.043, 4.404)
          p.add('metal', brass, 0, -0.035, sign * 2.177, 4.291, 0.043, 0.057)
          for (const k of sides) p.add('metal', gold, sign * 1.726, -0.029, k * 1.726, 0.275, 0.036, 0.275, PI / 4)
        }
        break
      }
      case 5:
        // Narrow blue courses draw water from the carved cistern.
        for (let i = -3; i <= 3; i++) {
          const width = Math.abs(i) < 3 ? 2.414 : 2.096
          p.add('block', i % 2 ? 0xb27250 : 0xb97650, 0, -0.06, i * 0.626, width, 0.084, 0.613)
        }
        for (const sign of sides) {
          p.add('metal', 0x277870, sign * 1.334, -0.04, 0, 0.211, 0.046, 3.132)
          for (const k of sides) {
            p.add('block', 0xedb487, sign * 1.354, -0.055, k * 1.789, 0.577, 0.084, 0.429)
            p.add('metal', brass, sign * 1.334, -0.037, k * 1.471, 0.218, 0.052, 0.098)
          }
          for (let j = -1; j <= 1; j++)
            p.add('block', j ? 0xd89066 : 0xca7958, 1.823 * sign, -0.057, j * 1.041, j ? 0.706 : 0.693, 0.083, 1.022)
          p.add('block', 0xe7a475, 2.314 * sign, -0.057, 0, 0.232, 0.084, 1.52)
        }
        break
      case 2:
        for (let i = -2; i <= 2; i++)
          for (let j = -2; j <= 2; j++) {
            const x = 0.791 * i,
              z = (j + 0.5 * (Math.abs(i) % 2)) * 0.896
            if (x * x + z * z > 4.72) continue
            p.add('basalt', (i + j) % 3 ? 0x404552 : 0x504750, x, -0.057, z, 1.016, 0.087, 1.016, PI / 6)
          }
        break
      case 6:
        // A runway survey point. Four corner marks sunk into the snow.
        for (const i of sides)
          for (const j of sides) {
            p.add('metal', 0x973b21, 1.572 * i, -0.026, 1.959 * j, 1.081, 0.027, 0.118)
            p.add('metal', 0xc4522d, 2.059 * i, -0.026, 1.498 * j, 0.114, 0.028, 0.876)
            p.add('metal', iron, 1.813 * i, -0.022, 1.721 * j, 0.146, 0.019, 0.146)
          }
        break
      case 7:
        for (let k = -6; k <= 6; k++) {
          // Flare Nine’s listening deck on both sides of the radio.
          // Its north edge still meets the gangway at z = −2.26 m.
          const z = phase === 3 ? 0.455 + k * 0.418 : k * 0.357
          const w = 2 * Math.sqrt(phase === 3 ? 12.96 - 1.05 * z * z : 5.888 - 0.125 * k * k)
          p.add('timber', k % 3 ? 0x6a513c : oak, 0, -0.056, z, w, 0.082, phase === 3 ? 0.404 : 0.342)
          for (const sign of sides) p.add('metal', iron, sign * (w * 0.5 - 0.158), -0.014, z, 0.086, 0.013, 0.077)
        }
        break
    }
    // A continuation to the northern landmark. The last pier comes
    // with an actual boarded step and paired lights instead.
    if (index === 7 && phase === 3) return
    for (const sign of sides)
      for (let j = 0; j < 3; j++) {
        const x = sign * (0.762 + 0.121 * sin(j)),
          z = -2.61 - j * 0.568
        if (index === 6) p.add('metal', iron, x, -0.031, z, 0.153, 0.026, 0.284)
        else if (index === 4) {
          p.add('block', phase === 2 ? 0x863132 : 0x566d6b, 0.532 * sign, -0.066, z, 1.044, 0.086, 0.551)
          p.add('metal', brass, 1.046 * sign, -0.026, z, 0.047, 0.029, 0.553)
        } else if (index === 2) p.add('basalt', 0x454451, 0.693 * sign, -0.063, z, 0.619, 0.099, 0.612)
        else
          p.add(
            'slab',
            [0x6f6655, 0xa37149, 0x53463c, 0x948975, 0xb69271, 0xbc7751, 0x738a99, 0x645240][index],
            x,
            -0.063,
            z,
            0.794 + 0.154 * cos(j),
            0.089,
            0.506,
            0.052 * sin(j),
          )
      }
  })
}

/** A local waymark belongs to its landscape, without a hovering icon
 * or another point light. These sit at the verge, not in the play lane. */
function wayside(p: Mason, index: number, phase: number, n: number) {
  switch (index) {
    case 0:
      p.add('stela', 0x8c7c62, -0.213, 0.551, -0.066, 0.776, 1.564, 0.394, 0.387, -0.108)
      p.add('rock', 0x75773e, 0.159, 0.098, 0.056, 1.072, 0.447, 0.933)
      for (let j = 0; j < 5; j++) {
        const x = 0.231 + 0.464 * cos(j * 2.568),
          z = 0.382 * sin(j * 2.568)
        p.add('bud', j % 2 ? 0xb88144 : 0x7d803b, x, 0.227, z, 0.288, 0.419, 0.252, j)
        p.add('bud', j % 2 ? 0x9b5371 : 0xbc7294, x, 0.377, z, 0.191, 0.179, 0.162, j)
      }
      break
    case 1:
      p.add('slab', 0x896144, 0, 0.159, 0, 1.146, 0.494, 0.988)
      for (let j = 0; j < 3; j++)
        p.add(
          'slab',
          j % 2 ? 0x9a6e53 : 0xc99358,
          0.062 * sin(n + j),
          0.509 + j * 0.282,
          0,
          0.816 - 0.087 * j,
          0.319,
          0.662 - 0.084 * j,
          0.223 * sin(j + n),
        )
      p.add('block', pitch, 0, 0.782, 0.318, 0.228, 0.273, 0.089)
      p.add('light', 0xffb66a, 0, 0.77, 0.374, 0.119, 0.162, 0.021)
      break
    case 2:
      for (let j = 0; j < 3; j++) {
        const h = 0.442 + 0.173 * j + 0.156 * sin(j + n)
        p.add(
          'basalt',
          j % 2 ? 0x554341 : 0x322d34,
          0.374 * cos((j * turn) / 3),
          0.424 * h,
          0.374 * sin((j * turn) / 3),
          0.888,
          h,
          0.857,
        )
      }
      p.add('pipe', iron, 0, 0.81, 0.053, 0.081, 1.334, 0.081)
      p.add('cast', 0xc95830, 0, 1.306, 0.092, 0.569, 0.417, 0.136)
      p.add('metal', pitch, 0, 1.321, 0.172, 0.177, 0.176, 0.041, 0, PI / 4)
      break
    case 3:
      p.add('slab', 0x94846d, 0, 0.174, 0, 1.22, 0.496, 1.141)
      p.add('column', 0xc7b99e, 0, 0.696, 0, 0.603, 0.827, 0.602)
      p.add('slab', 0xd1c3a9, 0, 1.139, 0, 0.846, 0.224, 0.835)
      p.add('drum', brass, 0, 1.321, 0, 0.512, 0.19, 0.512)
      p.add('lens', 0xffc97e, 0, 1.494, 0, 0.287, 0.417, 0.292)
      if (phase === 2)
        for (let j = 0; j < 5; j++)
          p.add('bud', j % 2 ? 0x916a45 : 0xc35b75, 0.412 * cos(j * 2.3), 0.393, 0.414 * sin(j * 2.3), 0.313, 0.443, 0.324)
      break
    case 4:
      p.add('block', 0x937253, 0, 0.108, 0, 0.779, 0.309, 0.783)
      for (let j = 0; j < 7; j++)
        p.add('drum', j % 2 ? bone : n % 2 ? 0x8b3342 : copper, 0, 0.292 + j * 0.202, 0, 0.294, 0.211, 0.294)
      p.add('drum', gold, 0, 1.651, 0, 0.383, 0.132, 0.386)
      p.add('lens', 0xffd681, 0, 1.941, 0, 0.251, 0.421, 0.243)
      p.add('cone', iron, 0, 2.214, 0, 0.533, 0.238, 0.531)
      p.add('ring', brass, 0, 1.103, 0.262, 0.312, 0.401, 0.683)
      break
    case 5:
      for (const sign of sides) {
        const x = sign * 0.31,
          r = sign === 1 ? 0.474 : 0.699
        p.add('ball', sign === 1 ? copper : 0xb85d3e, x, r * 0.58, 0, r, 1.287 * r, r)
        p.add('drum', brass, x, r * 1.117, 0, r * 0.568, r * 0.319, r * 0.563)
        p.add('drum', pitch, x, r * 1.279, 0, r * 0.414, r * 0.035, r * 0.412)
        p.add('ring', brass, x + sign * r * 0.431, r * 0.879, 0, 0.4 * r, r * 0.573, 0.625 * r)
      }
      break
    case 6:
      p.add('rock', 0xd3e5e9, 0, 0.11, 0, 1.427, 0.43, 1.251)
      p.add('metal', iron, 0, 0.889, 0, 0.088, 1.877, 0.086)
      for (let j = 0; j < 3; j++) p.add('metal', j % 2 ? 0xf3ddad : 0xef5527, 0, 1.692 - 0.28 * j, 0.011, 0.11, 0.271, 0.096)
      p.add('timber', 0xe55430, 0.288, 1.717, 0.03, 0.573, 0.372, 0.042, 0, 0.094)
      p.add('light', 0xffc585, 0, 1.897, 0, 0.099, 0.094, 0.103)
      break
    case 7:
      for (const sign of sides) {
        const x = 0.26 * sign,
          h = 1.109 + 0.351 * sign
        p.add('wood', tar, x, h * 0.476, 0, 0.296, h, 0.297, 0, -0.136 * sign)
        p.add('pipe', rope, x * 1.188, h * 0.794, 0, 0.323, 0.119, 0.318, 0, -0.136 * sign)
      }
      p.add('rock', 0x584d3d, 0, 0.051, 0.172, 1.11, 0.457, 0.809)
      p.add('ring', n % 2 ? bone : 0xb16b3e, 0.286, 0.713, 0.104, 0.641, 0.731, 1.552)
      break
  }
}

/** Layer detail at the actual turns in the route. Short objects near
 * arrival give the first frame a sense of scale before the skyline. */
export function journey(s: Survey) {
  departure(s)
  landing(s)
  const { x, y } = s.way[0]
  for (const sign of sides) {
    s.plot(x + 3.517 * sign, y - 5.743, 1.664, 1.521, -sign * 0.29, p => wayside(p, s.index, s.phase, sign), 3.6)
  }
  for (let j = 1; j < s.way.length; j++) {
    const a = s.way[j - 1],
      b = s.way[j],
      dx = b.x - a.x,
      dz = b.y - a.y
    const length = Math.hypot(dx, dz)
    for (let i = 5; i < length - 4; i += 5.76) {
      const n = Math.floor(i / 5.76) + j,
        d = (n % 2 ? 1 : -1) * 3.256
      s.plot(
        a.x + (i * dx + d * dz) / length,
        a.y + (i * dz - d * dx) / length,
        1.771,
        1.628,
        0.349 * sin(i),
        p => wayside(p, s.index, s.phase, n),
        2.461,
      )
    }
  }
}

/** One dry footing at the arrival point, with the same orientation as
 * the first leg. Its low edges do not replace the playable ground plane. */
function departure(s: Survey) {
  const [a, b] = s.way
  const yaw = Math.atan2(b.x - a.x, b.y - a.y)
  s.p.scope(a.x, 0, a.y, yaw, p => {
    switch (s.index) {
      case 0:
      case 1:
      case 3:
      case 5: {
        const color = s.index === 0 ? 0x69503c : s.index === 1 ? 0x8c6140 : s.index === 5 ? 0x984f35 : 0x80776a
        const trim = s.index === 0 ? 0x877151 : s.index === 1 ? 0xb48b60 : s.index === 5 ? 0xd1926b : 0xa39e83
        const rows = s.index === 0 ? 5 : 6
        for (let i = 0; i < rows; i++)
          for (let j = 0; j < 4; j++) {
            const x = (j - 1.5) * 0.881,
              z = 1.293 - i * 0.611
            if ((i === 0 || i === rows - 1) && (j === 0 || j === 3)) continue
            if (s.index === 0 && (i + j * 3) % 4 === 0) continue
            p.add('slab', (i + j) % 3 ? color : trim, x, -0.064, z, 0.869, 0.086, 0.599, 0.027 * cos(i + j))
          }
        for (const sign of sides) {
          for (let j = 0; j < 4; j++) {
            const x = sign * 1.809,
              z = 0.791 - j * 0.683
            p.add('slab', j % 3 ? trim : color, x, 0.027, z, 0.207, 0.214, 0.681, 0.03 * sin(j))
            if (s.index !== 0) p.add('metal', brass, x, 0.117, z, 0.061, 0.031, 0.173)
          }
          if (s.index === 0) p.add('rock', 0x66703b, sign * 1.493, 0.03, -1.147, 0.948, 0.327, 0.736)
        }
        break
      }
      case 2:
        for (let i = -2; i <= 2; i++)
          for (let j = -2; j <= 2; j++) {
            const x = i * 0.868,
              z = (j + (Math.abs(i) % 2) * 0.5) * 1.01
            if (x * x + z * z > 5.796 || (i === 0 && j === 2)) continue
            const edge = Math.abs(x) > 1.65 || z < -1.834
            p.add(
              'basalt',
              (i + j) % 3 ? 0x4a4b57 : 0x3f3c43,
              x,
              edge ? 0.029 : -0.051,
              z,
              1.125,
              edge ? 0.278 + 0.078 * cos(j) : 0.084,
              1.119,
              PI / 6,
            )
            if (edge) p.add('basalt', 0x626677, x, 0.166 + 0.039 * cos(j), z, 1.032, 0.048, 1.036, PI / 6)
          }
        break
      case 4:
        for (let i = 0; i < 6; i++)
          for (let j = -2; j <= 2; j++) {
            const u = j * 0.828,
              v = 1.336 - i * 0.724
            const color = (i + j) % 2 ? 0x837967 : 0x6a645c
            p.add('block', color, u, -0.066, v, 0.816, 0.089, 0.709)
            if (Math.abs(j) === 2 || i === 5) p.add('metal', brass, u, -0.024, v, 0.137, 0.037, 0.139, PI / 4)
          }
        for (const sign of sides) {
          p.add('block', 0xcfb88c, sign * 2.166, 0.021, -0.492, 0.211, 0.176, 4.456)
          p.add('block', copper, sign * 1.451, 0.029, -2.324, 1.342, 0.183, 0.326)
          p.add('drum', iron, sign * 1.904, 0.112, -2.211, 0.436, 0.416, 0.434)
          p.add('drum', brass, sign * 1.904, 0.297, -2.211, 0.462, 0.086, 0.46)
        }
        break
      case 6:
        for (const sign of sides) {
          p.add('metal', iron, sign * 0.714, -0.046, -0.131, 0.077, 0.064, 3.513)
          for (let j = 0; j < 4; j++)
            p.add('block', 0x7d99ac, sign * 1.217, -0.04, 0.916 - 0.747 * j, 0.244, 0.064, 0.413, 0.59 * sign)
          p.add('metal', 0xe55c2b, sign * 1.802, -0.028, -1.717, 0.567, 0.062, 0.157)
          p.add('metal', 0xe55c2b, sign * 2.021, -0.03, -1.393, 0.127, 0.067, 0.631)
        }
        break
      case 7:
        for (let i = 0; i < 11; i++) {
          const z = 1.534 - 0.381 * i,
            w = 3.915 + 0.136 * sin(i)
          p.add('timber', i % 3 ? oak : tar, 0.06 * sin(i), -0.059, z, w, 0.089, 0.363, 0.019 * cos(i))
          for (const sign of sides) {
            p.add('metal', iron, 1.527 * sign, -0.011, z, 0.108, 0.023, 0.104)
            if (i % 5 === 0) {
              p.add('wood', tar, 1.848 * sign, 0.096, z, 0.373, 0.406, 0.37)
              p.add('pipe', rope, 1.848 * sign, 0.232, z, 0.378, 0.087, 0.377)
            }
          }
        }
        break
    }
  })
}
