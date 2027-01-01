import { type Survey, PI, brass, cos, facets, gold, sides, sin, turn } from './afterworldKit.ts'

export type Point = [number, number, number]

/** A profile follows the OUTSIDE of a formation from foot to crown.
 * Fold the last rows back inwards to make the rim and basin of a pool.
 * Each ledge shares its silhouette with the layers below it. */
export function strata(rows: [height: number, radius: number, stone: number][], n = 14, shear = 0, wear = .1) {
  return facets(face => {
    const rings = rows.map(([y, r], j) => Array.from({ length: n }, (_, i): Point => {
      const t = i * turn / n
      const cut = r * (1 + wear * (.58 * sin(3 * t + .4) + .37 * cos(5 * t) + .28 * sin(i * 5 + j)))
      return [shear * y + cut * sin(t), y + r * wear * .4 * cos(3 * t + .15 * j), cut * cos(t)]
    }))
    for (let j = 1; j < rings.length; j++) for (let i = 0; i < n; i++) {
      const k = (i + 1) % n, a = rings[j - 1], b = rings[j]
      if (rows[j][1]) face(rows[j][2], a[i], a[k], b[k], b[i])
      else face(rows[j][2], a[i], a[k], b[i])
    }
  })
}

/** Each chapter has its own track, made with the same few instanced
 * materials as its landmarks. The width at the crossing accounts for
 * both fixed lanterns even when the approach cuts diagonally across it. */
export function trail(s: Survey, material: 'plank' | 'salt' | 'stair', edge: number, glow: number) {
  const plank = material === 'plank', salt = material === 'salt'
  const step = plank ? .48 : salt ? .91 : .69
  const [a, b] = s.way
  const yaw = Math.atan2(b.x - a.x, b.y - a.y)
  const paving = plank ? [0xa06544, 0x965837, 0x7d4831] :
    salt ? [0xc99363, 0xdeb47d, 0xb98251] : [0x7f8882, 0x71777c, 0x958f86]
  s.p.scope(a.x, 0, a.y, yaw, p => {
    for (let j = 0; j < 5; j++) p.add(plank ? 'timber' : 'block', paving[j % 3], 0, -.076, j * .63 - 1.35, 3.32, .124, .608)
    for (const sign of sides) {
      p.add('block', edge, sign * 1.61, -.01, -.09, .16, .12, 3.18)
      p.add('light', glow, sign * 1.61, .056, .45, .076, .023, .87)
    }
  })
  // The illuminated mark lines up with the start of the actual next leg.
  const exit = s.way[2]
  const bearing = exit ? Math.atan2(exit.x - b.x, exit.y - b.y) : yaw
  s.p.scope(b.x, 0, b.y, bearing, p => {
    p.add('column', edge, 0, -.068, 0, 4.65, .116, 4.65)
    for (let i = 0; i < 32; i++) {
      const t = i * turn / 32
      p.arc('block', paving[i % 3], 0, 0, t, 1.771, .009, .313, .031, .288)
      if (i % 4 === 0) p.arc('light', glow, 0, 0, t, 1.776, .031, .077, .018, .216)
    }
  })
  s.path(step, (p, i, t, out) => {
    const tone = paving[(i + Math.floor(i / 5)) % 3]
    const quay = out && t > .71
    const width = 2.79 + (quay ? 0 : .19 * sin(2.12 * i))
    if (salt) {
      const shift = .346 * sin(i * 2.2)
      for (const sign of sides) {
        const w = width * .5 - sign * shift
        p.add('block', sign > 0 ? tone : paving[(i + 2) % 3], shift + sign * .5 * w, -.067, 0, w - .024, .106, step * .953)
      }
    } else {
      p.add(plank && !quay ? 'timber' : 'block', tone, 0, -.067, 0, width, .106, step * .965)
    }
    for (const sign of sides) {
      const x = sign * (quay ? 1.392 : 1.303)
      if (!salt) p.add(plank ? 'timber' : 'block', edge, x, -.024, 0, .138, .076, step)
      if (i % (plank ? 4 : 3) === 0) {
        p.add('block', edge, x, .005, 0, .237, .105, step * .74)
        p.add('light', glow, x, .062, 0, .08, .022, step * .42)
      }
    }
  })
  s.border('block', edge, glow)
}

/** A waystone seen from above is a compass feather. Its colour and shape
 * carry through from the landscape to the threshold of the next sector. */
export function cairns(s: Survey, stone: number, flare: number) {
  for (let j = 1; j < s.way.length; j++) {
    const a = s.way[j - 1], b = s.way[j]
    const u = b.x - a.x, v = b.y - a.y, len = Math.hypot(u, v)
    for (let i = 0, r = 5.4; r < len - 5; i++, r += 8.3) {
      const off = (i % 2 ? 1 : -1) * 2.71
      s.plot(a.x + (u * r + v * off) / len, a.y + (v * r - u * off) / len, 1.5, 1.5, Math.atan2(u, v), p => {
        p.add('block', stone, 0, .14, 0, .792, .37, .82)
        p.add('block', stone, 0, .47, 0, .54, .38, .535)
        p.add('metal', brass, 0, .687, 0, .635, .108, .635)
        p.add('light', flare, 0, .872, 0, .41, .26, .416)
        for (const sign of sides) p.add('metal', gold, sign * .134, 1.042, .07, .13, .058, .571, -sign * PI / 5)
      }, 1.25)
    }
  }
}
