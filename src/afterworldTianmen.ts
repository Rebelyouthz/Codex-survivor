import { type Mason, type Survey, PI, brass, cos, facets, gold, sides, sin, turn } from './afterworldKit.ts'
import { type Point, cairns, strata, trail } from './afterworldFlight.ts'

const vermilion = 0xb22f21, lamp = 0xffb74b, lacquer = 0x512527
const shale = 0x4a5564, granite = 0x93908d, pine = 0x388164

/** Eroded flutes and tenacious roots, cut from one surface. Three
 * species of pillar share a shadow material with the other ruins. */
function tower() {
  return strata([
    [-.124, 1, 0x3b4146], [.113, .974, 0x56606a], [.174, .836, 0x72787d], [.213, .772, 0x6a6e78],
    [.472, .71, 0x7d8184], [.653, .663, 0x9ca5a2], [.68, .69, 0x5d706b], [.698, .631, 0x929582],
    [.915, .526, 0xb2b0ad], [.971, .516, 0x698778], [1, .382, 0x739157], [1.046, 0, 0x799850],
  ], 13, .215, .219)
}

function needles() {
  return facets(face => {
    const at = (i: number, y: number, r: number): Point => {
      const t = i * turn / 13
      const w = r * (.93 + .197 * sin(t * 5 + y))
      return [w * sin(t), y + .24 * w * cos(4 * t), w * cos(t)]
    }
    for (let i = 0; i < 13; i++) {
      face(0x11352c, [0, -.362, 0], at(i + 1, 0, 1), at(i, 0, 1))
      face(i % 3 ? 0x327251 : 0x21533f, at(i, 0, 1), at(i + 1, 0, 1), at(i + 1, .31, .68), at(i, .31, .68))
      face(i % 2 ? 0x618f55 : 0x467c46, at(i, .31, .68), at(i + 1, .31, .68), [.19,.61,.143])
    }
  })
}
function bonsai(p: Mason) {
  p.bar('wood', 0x473225, 0, -.258, 0, -.225, .451, .023, .16)
  p.bar('wood', 0x5e4433, -.225, .449, .023, .19, 1.078, .058, .139)
  for (let i = 0; i < 4; i++) {
    const x = [-.52, .424, -.214, .169][i]
    const y = .603 + i * .176
    p.bar('wood', 0x4b352d, (i - 1.986) * .097, y - .234, .038, x, y, .085, .083)
    p.model('Wind pine', needles, 'smooth', i % 2 ? 0xf8f3e5 : 0xbbe8cf, x, y, .085, .513, .43, .452, i)
  }
}
function karst(p: Mason, i: number) {
  const h = 2.961 + 1.54 * sin(i * 3.638)
  p.model('Karst', tower, 'stone', 0xaacee9, -.411, 0, -.227, .988, h, 1.104, i * .793)
  p.model('Karst', tower, 'stone', 0xc4d8da, .561, 0, .315, .786, h * .617, .739, .55 * i)
  p.scope(-.411 + .238 * sin(i * .793), h * 1.011, -.227 + .238 * cos(i * .793), i, q => q.mount(0, .712, bonsai))
}

/** A strip of dyed silk on the red line carried over from the binding.
 * The pinned end stays on the crossbeam throughout the flutter. */
function streamers() {
  return facets(face => {
    const at = (k: number, edge: number): Point => {
      const x = k / 12
      return [1.33 * x, -.224 * x + .113 * sin(7.23 * x) + edge * .093, .163 * sin(9.54 * x + .24 * edge)]
    }
    for (let i = 0; i < 12; i++)
      face(i === 1 || i === 9 ? 0xffb847 : i % 3 ? 0xcf381f : 0x99231b, at(i, -1), at(i + 1, -1), at(i + 1, 1), at(i, 1))
    face(0xa32a1e, at(12, -1), [1.529, -.288, -.094], at(12, 0))
    face(0xe83e1f, at(12, 0), [1.515, -.061, -.085], at(12, 1))
  })
}
function wind(p: Mason, name: string, x: number, y: number, z: number, offset: number) {
  p.motion(name, x, y, z, q => {
    q.model('Silk', streamers, 'cloth', 0xffffff, 0, 0, 0)
  }, (body, t) => {
    const f = t + offset
    body.rotation.set(.099 * cos(4.382 * f), -.279 + .197 * sin(1.724 * f), -.136 + .119 * sin(3.91 * f) + .048 * sin(7.6 * f))
    body.scale.z = .788 + .21 * cos(4.78 * f)
  })
}

function lantern(p: Mason, x: number, y: number, z: number) {
  p.add('wood', lacquer, x, y - .438, z, .132, .969, .132)
  p.add('light', lamp, x, y + .094, z, .246, .335, .246)
  for (const sign of sides) {
    p.add('metal', sign === 1 ? brass : lacquer, x, y + .11 + sign * .186, z, .35, .074, .356)
    p.add('timber', lacquer, x + sign * .105, y + .11, z + .119, .028, .347, .038)
  }
}

function planks(p: Mason) {
  // Hung boardwalk. The slats, handrails and ropes all use the same sag.
  const height = (x: number) => 1.023 + .068 * x * x
  for (const side of sides) {
    p.scope(side * 3.13, 0, -.315, side * .17, q => karst(q, side * 4))
    const x = side * 2.473
    p.add('timber', lacquer, x, height(x) + .11, -.044, .233, 2.98, .256)
    p.add('metal', brass, x, height(x) + 1.348, -.044, .286, .104, .279)
    p.bar('timber', lacquer, x, height(x) - .477, -.066, x - side * .79, height(x) - .236, -.063, .121)
    lantern(p, x, height(x) + .916, .493)
  }
  for (let i = 0; i < 17; i++) {
    const x = (i - 8) * .291
    p.add('timber', i % 3 ? 0x824834 : 0xa96344, x, height(x), 0, .268, .108, 1.171, .013 * sin(i), .136 * x)
    if (i % 2) continue
    for (const sign of sides) {
      const z = sign * .467
      p.bar('wood', 0xc9a76e, x, height(x), z, x, height(x) + .59, z, .041)
      if (i !== 0) {
        const a = x - .582
        p.bar('wood', 0xb68253, a, height(a) + .603, z, x, height(x) + .603, z, .054)
        p.bar('timber', lacquer, a, height(a) - .076, z, x, height(x) - .076, z, .091)
      }
    }
  }
  wind(p, 'Plank road silk', -1.177, height(-1.177) + .581, .484, 1)
  wind(p, 'Far line', .568, height(.568) + .591, -.473, .488)
  p.lamp(0xff9a35, 1.81, 2.184, .667, 5, 3.812)
}

/** The local staircase is scenery cut into the northern crag. Liv's
 * own footing stays level and the entire objective circle stays clear. */
function switchbacks(p: Mason) {
  for (const sign of sides) {
    const x = sign * 2.944
    p.model('Karst', tower, 'stone', 0xc7d7ff, x, 0, -.786, 1.174, sign === 1 ? 4.81 : 3.245, 1.023, sign * .635)
    p.scope(x + .15, sign === 1 ? 4.827 : 3.281, -.714, .495, bonsai)
  }
  p.add('block', shale, 0, .527, -.649, 4.18, 1.297, 1.761)
  for (let tier = 0; tier < 3; tier++) {
    const sign = tier === 1 ? -1 : 1
    const base = tier * .777, z = 1.191 - tier * 1.11
    p.add('block', shale, 0, .5 * base, z, 4.621, base + .159, .9)
    for (let j = 0; j < 17; j++) {
      const x = sign * (j - 8) * .263
      const h = (j + 1) * .0457
      p.add('block', j % 3 ? granite : 0xc3b8a5, x, base + h * .5 + .042, z, .258, h + .07, .855)
      for (const side of sides) {
        p.add('block', 0x533939, x, base + h * .5 + .06, z + side * .443, .258, h + .133, .107)
        if (j % 4 === 2) p.add('metal', gold, x, base + h + .157, z + side * .444, .225, .098, .138)
      }
    }
    lantern(p, sign * 2.095, base + 1.687, z + .34)
    if (tier !== 2) p.add('block', granite, sign * 2.04, base + .767, z - .553, .56, .186, .254)
  }
  wind(p, 'Updraft', -2.104, 2.213, .432, 2.5)
  p.lamp(0xffa45d, -1.866, 2.497, .47, 5.225, 3)
}

/** Irregular aperture cut through a limestone spine. Ribs on the
 * reveals turn back towards the light visible on the far face. */
function gate() {
  return facets(face => {
    const at = (i: number, j: number): Point => {
      const a = PI * i / 32
      const u = sin(a)
      const width = [4.262, 3.913, 3.402, 1.813, 1.636, 1.883][j]
      const height = [5.06, 5.68, 5.216, 4.522, 4.31, 4.526][j]
      const ripple = .969 + .059 * cos(a * 7) + .041 * sin(i * 3.37 + .22 * j)
      const x = width * cos(a) * ripple * (1 - .166 * u) + u * .321
      const y = height * (1 - (1 - u) ** 1.36) * ripple - .097
      return [x, y, [-1.767, -.428, .524, 1.108, .824, -1.632][j] + .105 * sin(i * 1.323 + j * 2)]
    }
    for (let i = 0; i < 32; i++) {
      for (let j = 0; j < 6; j++) {
        const next = (j + 1) % 6
        const hue = [0x6e766b, 0x739157, 0x8c9494, 0x737b81, 0x414858, 0x878a8b][j]
        face(hue, at(i, j), at(i + 1, j), at(i + 1, next), at(i, next))
      }
    }
  })
}

/** A paper crane circles inside the gate while ribbons flick out in
 * the updraft. Its pointed beak and little rudder lead the turn. */
function kite() {
  return facets(face => {
    const tail: Point = [-.924, .313, -.051], breast: Point = [.258, -.096, .071]
    const head: Point = [.561, .364, .03]
    for (const sign of sides) {
      const spine: Point = [.178, .086, sign * .083]
      const joint: Point = [.031, .255, sign * .462]
      const tip: Point = [-.256, .418, sign * .939]
      face(0xdac29a, breast, spine, tail)
      face(0xffefd7, tail, spine, joint)
      face(0xe9d8bd, tail, joint, tip)
      face(0xfff9ec, joint, spine, tip)
      face(0xffeac1, breast, head, spine)
      face(0xe24b2b, head, [.791, .248, .035], [.563, .272, sign * .035])
    }
  })
}

function sky(p: Mason) {
  p.model('Heaven’s Gate', gate, 'stone', 0xd4e1f3, 0, 0, -.162)
  for (const sign of sides) {
    const x = sign * 3.55
    p.scope(x, 0, .733, sign * .457, q => q.mount(0, .713, v => karst(v, sign * 2)))
    p.scope(sign * 1.618 + .5, 4.477 + .15 * sign, .175, .54, q => q.mount(0, .923, bonsai))
    for (let j = 0; j < 4; j++) {
      p.model('Karst', tower, 'stone', 0xb9c6cd, sign * (1.944 + j * .536), 0, .882, .561, 1.522 + .633 * j, .481, j)
    }
    lantern(p, sign * 1.142, .834, 1.066)
    p.lamp(0xff9f3a, sign * 1.107, 1.164, 1.076, 4.814, 2.886)
  }
  // Silk tied below the lintel leaves the distant horizon visible.
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * .705
    p.bar('wood', vermilion, x, 3.971, .911, x * .28, 2.133, .95, .057)
    p.add('metal', gold, x * .28, 2.122, .954, .211, .131, .094, 0, -.404)
  }
  wind(p, 'Silk lock', -.232, 2.175, .922, .1)
  p.motion('First flight', 0, 1.19, 1.25, q => {
    q.model('Paper crane', kite, 'cloth', 0xffffff, 0, 0, 0, .641, .642, .643)
  }, (g, t) => {
    const a = t * 1.311
    g.position.set(.639 * sin(a), .275 * cos(a * 2) + .115 * sin(a), .286 * cos(a))
    g.rotation.set(.363 * sin(a), a, -.153 * sin(a * 2))
  })
}

export function tianmen(s: Survey) {
  if (s.phase === 1) s.head(9.817, 4.395, planks)
  if (s.phase === 2) s.head(9.563, 4.667, switchbacks)
  if (s.phase === 3) s.head(9.982, 4.817, sky)
  s.entrance(3.91, 3.69, p => {
    karst(p, s.phase)
    lantern(p, 1.152, .871, 1.085)
  })
  s.scatter(23, 3.791, 3.708, karst)
  const glow = s.phase === 2 ? 0x7cdced : lamp
  trail(s, s.phase === 1 ? 'plank' : 'stair', s.phase === 1 ? lacquer : shale, glow)
  cairns(s, s.phase === 1 ? pine : shale, glow)
}
