import { type Mason, type Survey, PI, brass, cos, facets, gold, sides, sin, turn } from './afterworldKit.ts'
import { type Point, cairns, strata, trail } from './afterworldFlight.ts'

const chalk = 0xe7c69a, sandstone = 0xab7253, blood = 0x9b211b, resin = 0xff7533
const lapis = 0x1b5766, surf = 0x94f8ed, umber = 0x513129

/** One rosette of sword leaves. Several dozen sit on the upturned forks
 * of the older trees. A ridge catches the low sun on each leaf. */
function rosette() {
  return facets(face => {
    for (let k = 0; k < 12; k++) {
      const t = 2.4 * k, reach = .26 + .72 * (k / 12) ** .65
      const end = .93 - .89 * reach * reach
      const point = (r: number, y: number, w: number): Point =>
        [r * sin(t) + w * cos(t), y, r * cos(t) - w * sin(t)]
      const base = point(.013, 0, 0), mid = point(.52 * reach, .36 + end * .39, 0)
      const tip = point(reach, end, 0)
      for (const sign of sides) {
        const edge = point(reach * .56, mid[1] - .079, .145 * sign)
        face(sign === -1 ? 0x4e6d38 : 0x799040, base, mid, edge)
        face(k % 4 === 1 ? 0xcbd454 : sign === -1 ? 0x88af50 : 0xa2c65d, mid, edge, tip)
      }
    }
  })
}

/** A continuous leaf shelf ties the terminal rosettes together. On the
 * underside individual forks remain visible against the deep green. */
function parasol() {
  return facets(face => {
    const rim = (i: number, ring: number): Point => {
      const t = i * turn / 42
      const cut = sin(t * 11) + .64 * cos(t * 5) + .54 * cos(t * 21 - ring * 3.2)
      const r = [1.043, .949, .716, .453][ring] * (1 + .059 * cut)
      const h = [.273, .478, .722, .941][ring] + .126 * cut
      return [r * sin(t), h, r * cos(t)]
    }
    for (let i = 0; i < 42; i++) {
      face(i % 3 ? 0x254532 : 0x345629, [0, -.147, 0], rim(i + 1, 0), rim(i, 0))
      for (let j = 0; j < 3; j++) {
        const col = ((i + j) % 3 ? [0x355633, 0x4a7135, 0x557c33] : [0x43643a, 0x60843d, 0x769439])[j]
        face(col, rim(i,j), rim(i+1,j), rim(i+1,j+1), rim(i,j+1))
      }
      face(0x779249, rim(i,3), rim(i + 1,3), [0, 1, 0])
    }
  })
}

/** Dracaena cinnabari. A tapered, scarred bole forks in two at each
 * joint. The short inner forks carry the high part of its parasol. */
function dracaena(p: Mason, mature: boolean) {
  const arms = mature ? 9 : 5
  const bark = 0xb38969, pale = 0xd4ad89
  p.model('Fluted trunk', () => strata([
    [-.09, .64, umber], [.243, .41, 0x6a4839], [1.124, .299, 0xad7e5d],
    [1.61, .361, 0xc19d80], [1.743, 0, 0x8c6750],
  ], 13, .063, .14), 'stone', 0xffffff, 0, 0, 0)
  p.model('Parasol', parasol, 'smooth', 0xe7f9dc, 0, 2.438, 0, 2.457, .819, 2.4, .142)
  for (let i = 0; i < arms; i++) {
    const t = i * turn / arms, slope = .11 * sin(7.7 * i)
    p.scope(.06, 0, 0, t, q => {
      q.bar(mature ? 'wood' : 'timber', 0x87604a, 0, .404, .18, .103, -.07, .944, .32)
      q.bar('wood', bark, 0, 1.27, .033, .117, 1.99 + slope, .73, .296)
      const branch = (x: number, y: number, z: number, r: number) => {
        q.bar('wood', pale, .117, 1.94 + slope, .72, x, y, z, .167)
        // The small crown is a single tuft, the mature canopy forks again.
        const n = mature && z > 1.4 ? 2 : 1
        for (let j = 0; j < n; j++) {
          const u = x + (j ? .403 : -.216), v = y + (j ? .551 : .375), w = z + (j ? -.192 : .331)
          q.bar('timber', bark, x, y, z, u, v, w, .098)
          q.model('Dragon rosette', rosette, 'cloth', (i + j) % 3 ? 0xf1ffdd : 0xbde9c2,
            u, v - .011, w, r, r * .538, r, t * 7 + j)
        }
      }
      branch(-.227, 2.378 + slope, 1.917, .681)
      branch(.322, 2.745 + slope, .911, .858)
    })
  }
  p.model('Dragon rosette', rosette, 'cloth', 0xfff499, .061, 3.239, -.014, 1.104, .431, 1.091)
  // Two cuts in the bark feed the same small stream of red resin.
  for (const sign of sides) p.bar('timber', blood, .079, .928, .345, sign * .205, 1.19, .279, .068)
  p.bar('timber', blood, .079, .928, .345, .069, .213, .502, .061)
}

function offering(p: Mason) {
  p.scope(0, 0, -.357, -.147, q => dracaena(q, true))
  for (const sign of sides) {
    p.scope(sign * 3.011, 0, -.47, sign * .371, a => a.mount(0, .574, q => dracaena(q, false)))
    p.add('rock', sandstone, sign * 2.891, .136, .817, 1.276, .881, .984, sign * .42)
    p.add('rock', chalk, sign * 2.511, .143, .945, .746, .727, .761)
    // The grooves in the bark are caught by a forked wooden spout.
    p.bar('wood', umber, sign * .103, .935, -.074, sign * .071, .833, .963, .115)
  }
  p.bar('timber', blood, .047, .989, -.016, 0, .876, .967, .101)
  p.model('Bleeding cup', () => strata([
    [-.056, .362, umber], [.11, .38, 0x513126], [.372, .518, 0xb57036], [.401, .426, 0xffde81],
    [.311, .331, 0x803526], [.308, 0, blood],
  ], 13, 0, .064), 'steel', 0xffffff, 0, 0, 1.11)
  p.motion('Dragon’s blood', 0, .843, .98, q => {
    q.add('lens', 0xff4b20, 0, 0, 0, .115, .163, .115)
  }, (body, t) => {
    const f = (t * .628) % 1
    const fall = Math.max(0, f - .769) / .231
    body.scale.setScalar(.41 + .68 * f)
    body.position.set(0, -.08 * f - .439 * fall * fall, .081 * fall)
  })
  p.lamp(0xff6a23, .017, .772, 1.156, 5, 2.36)
}

/** A small double-ended sewn boat moored at the limestone shelf. */
function skiff() {
  return facets(face => {
    const rim = (i: number, rail: number): Point => {
      const x = i / 6, bow = x ** 4
      return [2.28 * x, .14 + .4 * bow + .438 * Math.abs(rail), .624 * rail * (1 - x * x * .972)]
    }
    for (let i = -6; i < 6; i++) for (const side of sides) {
      for (let j = 0; j < 3; j++) {
        const a = side * j / 3, b = side * (j + 1) / 3
        face([0x593129, 0x974630, 0x287884][j], rim(i, a), rim(i, b), rim(i + 1, b), rim(i + 1, a))
      }
      const a = rim(i, side), b = rim(i + 1, side)
      face(0xffc476, a, b, [b[0], b[1] + .083, b[2]], [a[0], a[1] + .083, a[2]])
    }
  })
}

function canvas() {
  return facets(face => {
    const point = (i: number, f: number): Point => {
      const t = i / 11
      return [-1.76 + 3.111 * t + f * 2.92 * (1 - t), .993 + 2.34 * t - f * (1 - t) * .145,
        .064 + .563 * sin(PI * f) * (1 - t) * (.728 + .189 * sin(PI * t)) + .052 * sin(t * PI * 6)]
    }
    for (let i = 0; i < 11; i++) for (let j = 0; j < 6; j++) {
      const a = j / 6, b = (j + 1) / 6
      const dye = i === 1 || i === 3 ? 0xce5226 : i === 2 ? 0xf8a040 : i % 2 ? 0xffedb5 : 0xe9cb92
      if (i === 10) face(dye, point(i, a), point(i, b), point(i + 1, a))
      else face(dye, point(i, a), point(i, b), point(i + 1, b), point(i + 1, a))
    }
  })
}

function lagoon(p: Mason) {
  for (const sign of sides) {
    p.add('rock', sandstone, sign * 3.348, .351, -.715, 1.92, 1.707, 1.91)
    p.add('rock', chalk, sign * 3.183, .833, -.837, 1.943, 1.266, 1.971, .314)
    p.add('wood', umber, sign * 2.755, .371, .728, .264, .874, .264)
    p.add('wood', chalk, sign * 2.755, .707, .728, .303, .098, .303)
    p.bar('wood', chalk, sign * 2.785, .74, .721, sign * 2.076, .656, -sign * .209, .043)
  }
  p.motion('Shu’ab skiff', 0, -.132, .011, q => {
    q.model('Stitched hull', skiff, 'cloth', 0xffffff, 0, 0, 0)
    q.model('Lateen cloth', canvas, 'cloth', 0xffffff, 0, 0, 0)
    q.bar('wood', umber, -.048, .142, 0, -.174, 2.364, 0, .117)
    q.bar('wood', umber, -1.994, .825, 0, 1.467, 3.444, 0, .074)
    for (let i = -2; i < 3; i++)
      q.add('timber', brass, i * .561, .521, 0, .219, .065, 1.122 - .072 * i * i)
    q.add('lens', 0xffcf6b, -1.864, .843, .1, .146, .189, .147)
  }, (g, t) => {
    g.rotation.set(.058 * sin(1.532 * t), .118 + .027 * cos(.681 * t), .021 * sin(1.46 * t))
    g.position.y = .058 * sin(1.227 * t)
  })
}

/** Three descending bands of weathered limestone form a real opening.
 * The amber veins point inwards along the ceiling of the hollow. */
function grotto() {
  return facets(face => {
    const p = (i: number, j: number): Point => {
      const a = PI * i / 28, r = [1.011, .913, .73, .617, .59][j]
      const scallop = r * (1 + .043 * sin(a * 7) + .027 * cos(i * 3.1 + j))
      return [3.877 * cos(a) * scallop, -.117 + 4.231 * sin(a) * scallop,
        [-1.529, -.067, .53, .525, -1.42][j] + .148 * cos(i * 1.26)]
    }
    for (let i = 0; i < 28; i++) {
      for (let j = 0; j < 4; j++) {
        const col = [0x6c5453, 0xb18368, 0xd5a174, 0x553535][j]
        face(i % 7 === 0 && j === 2 ? 0xf5bd6d : col, p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1))
      }
      face(0x190f20, p(i, 4), p(i + 1, 4), [0, -.11, -1.67])
    }
  })
}

function hollow(p: Mason) {
  p.model('Resin vault', grotto, 'stone', 0xffffff, 0, 0, 0)
  for (const sign of sides) {
    const x = sign * 3.13
    for (let i = 0; i < 4; i++) {
      const z = .612 - i * .405, h = .831 + .54 * i
      p.add('rock', i % 2 ? 0x956258 : 0x664852, x + sign * .212 * sin(i), .39 * h, z, 1.68, h, 1.463, i * .346)
    }
    for (let i = 0; i < 6; i++) {
      const h = 1.621 - .193 * i + .275 * sin(i * 2.17)
      p.add('cone', i % 2 ? 0xc67938 : 0x995726, sign * (2.169 - .218 * i), .474 * h, .066 + .29 * sin(i),
        .402, h, .42, .22 * i, sign * .12)
    }
    p.add('lens', resin, sign * 1.245, .542, .297, .073, .297, .091)
    p.lamp(0xff781c, sign * 1.2, .821, .596, 7.3, 3)
  }
  for (let i = -7; i <= 7; i++) {
    const x = .271 * i, y = 2.68 * Math.sqrt(1 - (x / 2.283) ** 2)
    const h = .466 + .173 * sin(2.4 * i) + .254 * cos(4.12 * i)
    p.add('cone', i % 3 ? 0xba6b44 : 0xe59a53, x, y - .421 * h, .29, .306, h, .314, 0, PI)
  }
  p.model('Amber basin', () => strata([
    [-.15, 1.112, umber], [.123, 1.084, 0x873a1f], [.214, .871, 0xcf692d], [.176, .611, blood], [.05, 0, 0xf58f2c],
  ], 17, .01, .122), 'stone', 0xffffff, 0, 0, .478, 1, 1, .776)
  for (const sign of sides) {
    for (let j = 0; j < 3; j++) {
      const s = .119 + .027 * j
      p.add('lens', j % 2 ? resin : 0xffcb55, sign * (.734 - .171 * j), .195, .62 + .18 * j, s, .082, s)
    }
  }
  // Twin volumes of sap rise and subside over the hollow.
  p.motion('Heart in resin', 0, 1.044, .494, q => {
    for (const sign of sides)
      q.add('lens', sign === 1 ? resin : 0xffbb39, sign * .152, 0, 0, .372, .632, .293, 0, -.468 * sign)
  }, (body, t) => {
    const pulse = (t * .73) % 1
    body.position.y = .044 * sin(2.44 * t)
    body.scale.setScalar(.816 + .156 * Math.exp(-61 * pulse) + .114 * Math.exp(-52 * Math.abs(pulse - .218)))
  })
}

export function socotra(s: Survey) {
  if (s.phase === 1) s.head(9.454, 5.258, offering)
  if (s.phase === 2) s.head(9.314, 4.139, lagoon)
  if (s.phase === 3) s.head(8.945, 3.868, hollow)
  s.entrance(4.97, 4.97, p => {
    if (s.phase === 3) {
      for (let j = 0; j < 7; j++) {
        const h = 1.211 + .786 * cos(2.51 * j)
        p.add('cone', j % 3 ? sandstone : brass, 1.52 * sin(j * 2.39), h * .443, cos(j * 2.39), .698, h, .838)
      }
      p.lamp(resin, 0, .743, .227, 7, 3)
    } else p.mount(0, .868, q => dracaena(q, false))
  })
  s.scatter(14, 3.831, 3.884, (p, i) => {
    const beach = s.phase === 2
    if (s.phase === 1 && i % 2 === 0) p.mount(0, .628 + .078 * sin(i), q => dracaena(q, false))
    else {
      for (let j = 0; j < 3; j++)
        p.add('rock', j % 2 ? sandstone : chalk, .655 * sin(2.1 * j), j * .186, .574 * cos(j * 2.1), 1.496 - .21 * j,
          1.551 + sin(i) * .506, 1.484, i)
      for (let j = 0; j < 5; j++) {
        const a = j * 2.39, h = 1.036 + .693 * cos(i + a)
        if (s.phase === 3) p.add('cone', i % 3 ? sandstone : gold, sin(a), .475 * h, cos(a), .366, h, .395)
        else p.model('Dragon rosette', rosette, 'cloth', beach ? 0xacede5 : 0xfff913, sin(a), .302, cos(a), .526, h * .493, .571, a)
      }
    }
  })
  const edge = s.phase === 2 ? lapis : s.phase === 3 ? 0x5d353b : umber
  const glow = s.phase === 2 ? surf : resin
  trail(s, s.phase === 2 ? 'plank' : 'stair', edge, glow)
  cairns(s, edge, glow)
}
