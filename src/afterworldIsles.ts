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
import { boards, compass, line, spokes, waterline } from './afterworldCraft.ts'

const gneiss = [0x817873, 0x696b66, 0x9b8e76, 0x817868, 0x787777]
const heath = 0x7d803b,
  peat = 0x4b3023

/** The gneiss splits upright into blades. Alternating thin ribs
 * continue the grain over the broken shoulders of the stone. */
function blade(p: Mason, x: number, z: number, h: number, n: number) {
  const w = h * (0.238 + 0.05 * sin(n * 3.1)),
    yaw = 0.283 * sin(n)
  p.scope(x, 0, z, yaw, p => {
    p.add('stela', gneiss[n % 5], 0, h * 0.444, 0, w, h, w * 0.512, 0, 0.068 * sin(n * 1.17))
    for (let i = 0; i < 3; i++) {
      const sway = sin(i * 4.6 + n)
      p.add(
        'stela',
        i === 1 ? 0xb5ab96 : 0x5d5c54,
        (i - 1) * w * 0.193,
        h * (0.42 + 0.077 * sway),
        w * 0.186,
        w * 0.164,
        h * (0.67 + 0.1 * sway),
        w * 0.154,
        0,
        0.079 * sin(n * 1.17),
      )
    }
    p.add('rock', heath, -w * 0.17, 0.117, 0.13, w * 1.038, 0.344, w * 0.869)
  })
}
function heather(p: Mason, x: number, z: number, n: number) {
  for (let i = 0; i < n; i++) {
    const t = i * 2.39,
      r = 0.21 * Math.sqrt(i),
      u = x + r * cos(t),
      v = z + r * sin(t)
    p.add('bud', i % 3 ? 0x686831 : 0xb88b41, u, 0.117, v, 0.41, 0.437, 0.282, t, 0.33)
    p.add('bud', i % 2 ? 0xc0778b : 0x934463, u + 0.038, 0.327, v, 0.219, 0.279, 0.147, t, -0.31)
  }
}
function shieling(p: Mason) {
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 12; i++) {
      const angle = (turn * (i + 0.48 * (j % 2))) / 14 + 0.666
      if (j >= 2 && (i === 1 || i === 5 || i === 7)) continue
      p.arc('slab', j === 3 ? heath : gneiss[(j + i) % 5], 0, 0, angle, 1.574, j * 0.248 + 0.089, 0.872, 0.35, 0.582)
    }
  }
  heather(p, -0.95, 1.27, 5)
}
function moor(s: Survey) {
  s.path(0.734, (p, i) => {
    const x = 0.062 * sin(i * 1.24)
    p.add('slab', i % 4 ? 0x736047 : 0x8e7657, x, -0.042, 0, 0.85 + 0.3 * sin(i), 0.053, 0.62, 0.27 * cos(i))
    if (i % 3 !== 0)
      p.add('slab', i % 2 ? 0x656144 : 0x8d7259, (i % 2 ? 0.82 : -0.82) + x, -0.041, 0.087, 0.57, 0.047, 0.55, i)
  })
  s.head(6.6, 3.8, p => {
    for (let i = 0; i < 19; i++)
      p.arc('rock', gneiss[i % 5], 0, 0, (turn * i) / 19, 1.25 + 0.15 * cos(i), 0.18, 0.785, 0.75, 0.99)
    blade(p, -2.61, -0.335, 3.12, 3)
    blade(p, 2.426, -0.271, 2.51, 1)
    blade(p, 0, -0.483, 4.76, 4)
    for (const sign of sides) heather(p, 1.62 * sign, 1.02, 8)
    // The survey crew set the windsock low on the near side of the stones.
    p.add('wood', tar, -1.785, 1.726, 1.034, 0.128, 3.599, 0.128)
    for (let i = 0; i < 3; i++) p.add('wood', rope, -1.785, 1.297 + i * 0.72, 1.034, 0.17, 0.176, 0.17)
    p.motion(
      'Storm pennant',
      -1.785,
      3.449,
      1.034,
      p => {
        for (let j = 0; j < 7; j++) {
          const d = 0.427 - j * 0.038
          p.add(
            'drum',
            j % 2 ? bone : ruby,
            0.128 + j * 0.251,
            -0.039 * j + 0.062 * sin(j),
            0,
            d,
            0.268,
            d,
            0,
            -PI / 2 - 0.155,
          )
        }
      },
      (g, t) => {
        g.rotation.y = 0.011 + 0.271 * sin(t * 0.71) + 0.127 * sin(t * 2.04)
        g.rotation.z = 0.088 * sin(t * 2.1) + 0.031 * sin(t * 6.28)
      },
    )
    p.lamp(0xff9a5c, 0.366, 0.79, 0.69, 9, 5.8)
  })
  s.entrance(
    4.9,
    3.9,
    p => {
      blade(p, -0.89, -0.751, 3.15, 3)
      blade(p, 1.33, 0.039, 2.14, 2)
      heather(p, 0.155, 0.926, 13)
    },
    0.24,
  )
  s.scatter(12, 4.7, 4.6, (p, i) => {
    if (i % 3 === 0) shieling(p)
    else {
      blade(p, -0.827, 0, 1.88 + 0.67 * sin(i), i)
      blade(p, 0.726, -0.614, 2.8 + 0.83 * cos(i), i + 2)
      heather(p, 0.628, 0.617, 7)
    }
  })
  // A double avenue on either side of the northern path.
  for (const sign of sides)
    for (let j = 0; j < 7; j++)
      s.plot(sign * (2.88 + j * 0.23), -9.85 - j * 4.45, 2, 2, 0.122 * sign, p => blade(p, 0, 0, 1.98 + sin(j * 3.28), j))
}
function stack(p: Mason, x: number, z: number, n: number) {
  for (let j = 0; j < n; j++)
    for (let i = 0; i < 5 - (j % 2); i++)
      p.add(
        'slab',
        i % 2 ? 0x5b3625 : 0x44291d,
        x + (i - 2 + (j % 2) * 0.5) * 0.371,
        0.069 + j * 0.153,
        z,
        0.39,
        0.189,
        0.65,
        0,
        0.061 * cos(i),
      )
  p.add('slab', heath, x, n * 0.153 + 0.047, z, 1.916, 0.173, 0.692)
}
function cut(s: Survey) {
  boards(s, true)
  s.head(7.7, 4.6, p => {
    // A hand windlass hoists a peat basket on the front of the cut.
    for (let j = 0; j < 3; j++)
      p.add('block', j === 2 ? heath : j === 1 ? 0x42281b : peat, 0, 0.246 + j * 0.53, -1.23, 7.37, 0.575, 1.701)
    for (let i = 0; i < 16; i++)
      p.add('rock', i % 4 ? peat : 0x623725, (i - 7.5) * 0.464, 0.759, -0.35, 0.612, 1.437 + 0.26 * cos(i), 0.529)
    for (const sign of sides) {
      stack(p, 2.731 * sign, 0.794, 4 + Number(sign > 0))
      for (const depth of sides)
        p.bar('wood', oak, 1.351 * sign, 0.026, 0.827 + depth * 0.825, 1.351 * sign, 3.175, 0.827, 0.226)
      p.add('timber', rope, 1.351 * sign, 2.846, 0.827, 0.329, 0.495, 0.389)
    }
    p.add('pipe', iron, 0, 2.939, 0.835, 0.162, 3.861, 0.162, 0, PI / 2)
    p.motion(
      'Peat windlass',
      0,
      2.939,
      0.835,
      p => {
        p.scope(1.829, 0, 0, PI / 2, p => spokes(p, 0.636, 8, brass, iron))
        for (let i = 0; i < 14; i++)
          p.add('drum', i % 2 ? rope : oak, (i - 6.5) * 0.084, 0, 0, 0.575, 0.096, 0.575, 0, PI / 2)
      },
      (g, t) => {
        g.rotation.x = 0.972 * sin(t * 0.65)
      },
    )
    for (const sign of sides) p.bar('pipe', rope, 0.414 * sign, 2.932, 1.104, 0.414 * sign, 1.281, 1.104, 0.044)
    p.motion(
      'Carried peat',
      0,
      1.39,
      1.13,
      p => {
        p.add('timber', tar, 0, 0, 0, 1.158, 0.587, 0.778)
        for (let j = 0; j < 3; j++) p.add('timber', j === 1 ? oak : rope, 0, (j - 1) * 0.201, 0.382, 1.245, 0.124, 0.088)
        for (let i = 0; i < 3; i++)
          p.add('timber', peat, (i - 1) * 0.33, 0.306, 0, 0.375, 0.264, 0.571, 0.093 * i, -0.107 * i)
      },
      (g, t) => {
        g.position.y = 0.274 * sin(t * 0.65)
      },
    )
    waterline(p, 0, 1.62, 5.62, 1.22, 0x485b4d)
  })
  s.entrance(4.4, 4.2, p => {
    for (const sign of sides) {
      stack(p, 1.036 * sign, -0.81, 5)
      stack(p, 0.89 * sign, -0.121, 3)
    }
    p.bar('wood', oak, 0.667, 0.048, 1.26, 0.934, 2.027, 0.426, 0.117)
    p.add('cast', iron, 0.667, 0.21, 1.26, 0.349, 0.569, 0.08, 0.096, -0.15, -0.427)
    heather(p, -1.47, 0.472, 7)
  })
  s.scatter(14, 4.5, 4.61, (p, i) => {
    if (i % 2) {
      for (let row = 0; row < 3; row++) {
        p.add('slab', row === 2 ? heath : peat, 0, 0.096 + row * 0.324, -0.774, 3.69, 0.433, 1.471)
        p.add('slab', row === 2 ? heath : peat, -1.478, 0.096 + row * 0.324, 0.472, 0.844, 0.398, 1.759)
      }
      waterline(p, 0.435, 0.952, 2.617, 1.431, 0x32473f)
      heather(p, -1.292, 1.382, 5)
    } else {
      stack(p, 0.094, -0.572, 5)
      stack(p, -0.571, 0.341, 3)
    }
  })
}

function orrery(s: Survey) {
  s.path(0.848, (p, i) => {
    p.add('slab', i % 3 ? 0x615347 : 0x716558, 0.18 * cos(i), -0.045, 0, 1.46, 0.06, 0.794, 0.05 * sin(i))
    if (i % 3 === 0) p.add('metal', brass, 0, -0.008, 0, 0.15, 0.014, 0.15, PI / 4)
  })
  compass(s.p, 0, 0, 4.625, 48, 0x99724a, gold)
  compass(s.p, 0, 0, 3.148, 26, 0x6a7667, 0xc0ad7a, 2)
  s.head(8.81, 5.97, p => {
    for (const sign of sides) {
      blade(p, 3.405 * sign, -0.834, 3.293, 2 + sign)
      blade(p, 2.646 * sign, 1.53, 1.824, 2)
      heather(p, 3.234 * sign, 1.799, 5)
    }
    p.mount(1.176, 0.76, p => {
      for (let i = 0; i < 3; i++)
        p.add('column', i === 1 ? brass : 0x615445, 0, 0.1 + 0.208 * i, 0, 4.33 - 0.58 * i, 0.244, 4.33 - 0.58 * i)
      p.add('column', copper, 0, 1.524, 0, 0.362, 2.095, 0.362)
      p.add('ring', brass, 0, 2.641, 0, 4.108, 4.108, 4.108, 0.084, 0.013, -0.452)
      p.add('lens', 0xffc472, 0, 2.641, 0, 0.756, 0.756, 0.756)
      p.lamp(0xffb565, 0, 2.715, 0, 31, 9)
      p.motion(
        'Metonic calendar',
        0,
        2.641,
        0,
        p => {
          p.add('ring', gold, 0, 0, 0, 3.458, 3.458, 3.458, 0, 0, PI / 2)
          p.add('ring', copper, 0, 0, 0, 2.28, 2.28, 2.28, 0, 0, -0.281)
          for (let i = 0; i < 19; i++)
            p.arc('drum', i % 3 === 0 ? gold : bronze, 0, 0, (i * turn) / 19, 1.638, 0, 0.108, 0.216, 0.108)
          p.add('drum', bone, 0, 0.022, 1.637, 0.297, 0.394, 0.297)
          p.add('drum', copper, 0, 0.022, -1.637, 0.259, 0.349, 0.259)
        },
        (g, t) => {
          g.rotation.set(0.528 + 0.262 * sin(0.184 * t), 0.326 * t, 0.219, 'ZXY')
        },
      )
    })
  })
  s.entrance(5.96, 4.247, p => {
    for (const sign of sides) blade(p, 1.742 * sign, -0.368, 3.568, 2 + sign)
    for (let j = 0; j < 9; j++)
      p.add('slab', gneiss[j % 5], (j - 4) * 0.483, 0.202, 0.925, 0.546, 0.445, 0.655, 0.052 * cos(j))
    line(p, brass, -1.882, 2.831, -0.232, 1.812, 2.613, -0.232, 0.721)
    p.add('lens', 0xffda73, 0, 1.98, -0.206, 0.229, 0.34, 0.237)
    p.lamp(0xffc871, 0, 1.98, 0.182, 11)
  })
  for (let i = 0; i < 26; i++) {
    const t = (turn * i) / 26,
      h = i % 4 === 0 ? 3.97 : 1.743 + 0.729 * sin(i * 2.74)
    s.plot(11.57 * sin(t), 11.57 * cos(t), 1.85, 1.71, t, p => blade(p, 0, 0, h, i))
    if (i % 2 === 0) s.plot(28.6 * sin(t + 0.134), 28.6 * cos(t + 0.134), 2.286, 1.884, t, p => blade(p, 0, 0, h + 1.231, i))
  }
  s.scatter(9, 3.4, 3.2, (p, i) => {
    heather(p, 0.332, 0.44, 8)
    p.add('stela', gneiss[i % 5], 0, 0.196, 0, 1.036, 2.625, 0.689, 0, 1.543)
  })
}
const bronze = 0x93724f
export function callanish(s: Survey) {
  s.border('slab', s.phase === 2 ? peat : 0x685746, 0xfbc481)
  if (s.phase === 1) moor(s)
  else if (s.phase === 2) cut(s)
  else orrery(s)
}
