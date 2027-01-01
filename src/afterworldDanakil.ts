import { type Mason, type Survey, brass, cos, facets, gold, iron, PI, sides, sin, turn } from './afterworldKit.ts'
import { type Point, cairns, strata, trail } from './afterworldFlight.ts'

const caramel = 0xb35724, tar = 0x4c302d, ochre = 0xb85c13, oxide = 0x822f21
const ember = 0xff6a21, lime = 0xc3ec4e, ivory = 0xffe6c6, cream = 0xf1c990

/** Stepped cubic faces cut like the salt slabs hauled out by the caravans. */
function halite() {
  return facets(face => {
    const row = (i: number, x: number, y: number, z: number): Point => {
      const t = i * PI / 2
      return [.13 * y + x * cos(t) + z * sin(t), y, z * cos(t) - x * sin(t)]
    }
    for (let i = 0; i < 4; i++) {
      const k = i + 1
      face(0x9c5e43, row(i,-.49,-.04,.49), row(i,.49,-.04,.49), row(i,.49,.43,.49), row(i,-.49,.43,.49))
      face(0xf6b885, row(i,-.49,.43,.49), row(i,.49,.43,.49), row(i,.483,.83,.483), row(i,-.483,.83,.483))
      face(0xffebc3, row(i,-.483,.83,.483), row(i,.483,.83,.483), row(i,.426,.942,.426), row(i,-.426,.942,.426))
      face(0xffffff, row(i,-.426,.942,.426), row(k,-.426,.942,.426), row(k,-.289,.942,.289), row(i,-.289,.942,.289))
      face(0xffdbac, row(i,-.289,.942,.289), row(k,-.289,.942,.289), row(k,-.252,.885,.252), row(i,-.252,.885,.252))
    }
    face(0xe5a46f, row(0,-.252,.885,.252), row(1,-.252,.885,.252), row(2,-.252,.885,.252), row(3,-.252,.885,.252))
  })
}
function stack(p: Mason, seed: number, h: number) {
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4 + seed, r = .268 * Math.sqrt(i)
    const size = .64 + .211 * cos(4 * a)
    p.model('Halite steps', halite, 'smooth', i % 4 === 1 ? 0xffc49c : 0xffffff,
      sin(a) * r, -.095, r * cos(a), size, .22 + h * (1 - r) * (.81 + .19 * sin(11 * seed + 2.1 * i)),
      .873 * size, .33 * sin(3 * a), .097 * cos(a))
  }
}

function gate(p: Mason) {
  for (const sign of sides) {
    p.scope(sign * 2.681, 0, -.289, sign * .118, q => stack(q, sign, 2.84))
    for (const z of [-.205, .297]) {
      p.add('timber', tar, sign * 1.497, 1.423, z, .283, 3.025, .248)
      for (let j = 0; j < 3; j++) p.add('metal', j === 0 ? iron : brass, sign * 1.497, .26 + j * 1.167, z, .34, .18, .337)
    }
    p.bar('wood', tar, sign * 2.114, -.078, 1.236, sign * 1.499, 2.192, .262, .174)
    p.bar('timber', caramel, sign * 1.505, 2.161, .383, sign * .772, 2.783, .383, .131)
    for (let j = 0; j < 3; j++) {
      const x = sign * (2.426 + .374 * j)
      p.add('block', j === 1 ? ivory : cream, x, .152 + .133 * j, .865, .637, .426 + .239 * j, .921, sign * .095)
      p.add('timber', tar, x, .166 + .133 * j, 1.338, .102, .421 + .236 * j, .053)
    }
    p.add('light', 0xffdb94, sign * 1.509, 1.924, .447, .112, .493, .072)
  }
  p.add('timber', tar, 0, 2.824, .012, 4.12, .402, .836)
  for (let i = 0; i < 7; i++) p.add('block', i % 2 ? ivory : cream, (i - 3) * .526, 3.081, .012, .491, .137, .757)
  p.add('wood', caramel, 0, 2.458, .017, .451, 2.772, .451, 0, PI / 2)
  // Two ropes pay out over the horizontal drum as the gate breathes.
  p.motion('Salt hoist', 0, 0, .048, q => {
    for (let i = -3; i <= 3; i++) q.add('timber', i % 2 ? ochre : caramel, i * .341, .922, 0, .281, 1.47, .12)
    for (const sign of sides) {
      q.add('metal', brass, 0, .917 + sign * .46, .094, 2.64, .177, .166)
      q.add('wood', tar, sign * .811, 1.811, .102, .058, 1.585, .052)
    }
    q.add('metal', iron, 0, .991, .113, .632, .632, .156, 0, PI / 4)
    q.add('metal', gold, 0, .991, .203, .437, .437, .042, 0, PI / 4)
    q.add('light', 0xff7617, 0, .991, .241, .191, .191, .048, 0, PI / 4)
  }, (body, t) => { body.position.y = .142 * (1 + sin(1.42 * t)) })
}

/** Bright mineral crusts grow along the contour of the hot water.
 * Every terrace has a raised overflow rim, inset bed and a shallow pool. */
function terrace() {
  return strata([
    [-.14, 1, tar], [.13, .986, oxide], [.18, .916, ochre], [.382, .876, 0xc55a17],
    [.43, .824, 0xf7a315], [.46, .792, 0xf7e02d], [.406, .741, 0xccb524], [.262, .706, 0x7d8f2f],
    [.245, 0, 0x72a232],
  ], 21, 0, .151)
}
function spring(p: Mason, x: number, y: number, z: number, w: number, h: number, d: number, a: number) {
  p.model('Sulphur crust', terrace, 'stone', 0xffffff, x, y, z, w, h, d, a)
  p.model('Acid spring', () => strata([
    [.322, .758, 0xb1d121], [.321, .647, 0xb8e642], [.32, .552, 0x76bf2f],
    [.319, .351, 0x3e9f4b], [.318, .114, 0x256d3e], [.317, 0, 0x194743],
  ], 21, 0, .147), 'water', 0xffffff, x, y, z, w, h, d, a)
}
function fumarole(p: Mason, heat: boolean) {
  const count = heat ? 5 : 8
  for (let j = 0; j < count; j++) {
    const a = j * 2.4, r = .183 * Math.sqrt(j)
    const h = 2.484 - .255 * j + .165 * sin(3.21 * j)
    p.model('Fluted vent', () => strata([
      [-.194, .373, tar], [.125, .279, 0xac4316], [.64, .142, 0xd7751c], [.849, .152, 0xff9a15],
      [.967, .18, 0xefa723], [1, .099, 0xffe453], [.841, .048, 0xa4461f], [.718, 0, 0x5d331c],
    ], 9, .047, .243), 'stone', heat ? 0xff8837 : 0xfffaa1, r * sin(a), 0, r * cos(a), 1, h, 1, a)
  }
}
function pools(p: Mason) {
  const sidespring = (k: number) => {
    const x = k * 2.59
    spring(p, x, 0, -.709, 1.616, 1.138, 1.11, k * .393)
    spring(p, x, .201, -1.087, 1.073, 1.948 + .118 * k, .813, k * .401)
    p.scope(x, .692, -1.204, k * .72, q => q.mount(0, .668, v => fumarole(v, false)))
    spring(p, k * 2.816, 0, .658 - .071 * k, 1.023 + k * .084, .811, .792, k * .401)
  }
  for (const k of sides) sidespring(k)
  spring(p, 0, 0, -.138, 2.202, 1.168, 1.774, -.431)
  p.scope(.241, .191, -.774, .641, v => fumarole(v, false))
  // Broken circles follow a bubble from the central vent to the lip.
  for (let j = 0; j < 2; j++) {
    p.motion(j ? 'Surface ripple' : 'Vent bubbles', -.191, .407, .298, q => {
      for (let i = 0; i < 19; i++) {
        const a = i * turn / 19
        if (j) q.arc('light', i % 3 ? 0xe9f890 : lime, 0, 0, a, .79, 0, .166, .01, .014)
        else q.add('bud', i % 3 ? lime : ivory, .22 * sin(a), .145 * cos(i * 5), .211 * cos(a), .076, .114, .064)
      }
    }, (g, t) => {
      const f = (t * .773) % 1
      if (j) g.scale.set(.144 + .872 * f, 1, .088 + .699 * f)
      else {
        g.position.y = .872 * f * (1 - f) - .013
        g.scale.set(1 + .316 * f, 1 - .884 * f, 1 + .551 * f)
      }
    })
  }
  p.lamp(0xcdff58, -.147, .952, .316, 3.055, 3)
}

/** The Well's amber chamber is suspended over the caldera. Hot light
 * is visible through the gaps between copper staves. */
function redWell(p: Mason) {
  p.model('Red Well', () => strata([
    [-.148, 1.972, oxide], [.256, 1.78, tar], [.387, 1.576, 0xba512e], [.635, 1.561, oxide],
    [.797, 1.317, 0xd96623], [.764, 1.173, 0xfada7b], [.503, .964, 0xea6e22], [.412, 0, 0x9e2015],
  ], 29, 0, .108), 'stone', 0xffffff, 0, 0, 0, 1.12, 1, .83)
  for (const sign of sides) {
    const x = sign * 2.542
    p.scope(x, 0, -.366, sign * .451, q => fumarole(q, true))
    p.add('rock', tar, x, .221, -.424, 2.096, .842, 1.758)
    p.bar('metal', brass, sign * 2.046, .367, -.772, sign * 1.822, 2.021, -.44, .193)
    p.bar('metal', iron, sign * 1.824, 1.971, -.442, sign * .921, 2.897, 0, .213)
    p.bar('metal', gold, sign * .825, 2.881, 0, 0, 2.464, 0, .087)
    p.lamp(ember, sign * .68, 1.29, .226, 6.162, 3.21)
  }
  for (let i = 0; i < 16; i++) {
    const a = i * turn / 16
    p.arc('metal', i % 2 ? brass : tar, 0, 0, a, .811, 1.193, .132, 1.051, .114)
    for (const k of sides) p.arc('metal', brass, 0, 0, a, .811, 1.184 + .534 * k, .335, .142, .169)
  }
  p.motion('Amber pulse', 0, 1.546, 0, q => {
    q.model('Amber core', () => strata([
      [-.78, .336, oxide], [-.472, .722, 0xff5d19], [.283, .629, 0xffba39], [.658, .433, 0xff8a0d],
      [.863, .128, 0xffc758], [.922, 0, 0xfff1a2],
    ], 11, -.087, .13), 'light', 0xffffff, 0, 0, 0)
  }, (g, t) => {
    const f = .5 + .5 * sin(4.128 * t + .739 * sin(4.128 * t))
    g.scale.set(.96 + .065 * f, .796 + .204 * f, .96 + .065 * f)
    g.position.y = .091 * f
    g.rotation.y = .091 * cos(t)
  })
}

export function danakil(s: Survey) {
  const stage = s.phase
  if (stage === 1) s.head(9.055, 3.65, gate)
  if (stage === 2) s.head(9.945, 4.805, pools)
  if (stage === 3) s.head(8.742, 3.966, redWell)
  s.entrance(4.364, 3.56, p => {
    if (stage === 1) stack(p, 1.173, 2.662)
    else if (stage === 2) spring(p, 0, 0, 0, 1.673, 1.339, 1.097, .321)
    else fumarole(p, true)
  })
  s.scatter(23, 3.52, 3.54, (p, i) => {
    if (stage === 1 || (stage === 2 && i % 4 === 0)) stack(p, i, 1.517 + .76 * sin(i))
    else if (stage === 2) {
      spring(p, 0, 0, 0, 1.33, 1.231, 1.185, .231 * i)
      if (i % 3 === 1) p.mount(0, .619, q => fumarole(q, false))
    } else {
      p.add('rock', tar, .096, .244, -.154, 1.727, 1.241, 1.597, i)
      p.mount(0, .793 + .181 * cos(i), q => fumarole(q, true))
    }
  })
  const edge = stage === 1 ? 0x93492e : stage === 2 ? 0x774832 : tar
  const glow = stage === 1 ? ivory : stage === 2 ? lime : ember
  trail(s, 'salt', edge, glow)
  cairns(s, edge, glow)
}
