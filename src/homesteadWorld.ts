import * as T from 'three'
import { ARECIBO, PHAROS, earnedStationGift, shipLamps } from './farStations.ts'
import { isVoyage, type ShipsLog } from './voyage.ts'
import { isManual, type WeaponDisplay } from './discipline.ts'
import { homeRack } from './homeRack.ts'
import { cabinPattern, cedar, shingleDye } from './cabinPatterns.ts'
import { Surface } from './fittings.ts'
import type { Homestead } from './homestead.ts'

// Local to the original Cabin. No changes to the surveyed plot, walkways,
// sword rack, entrance, lights or collision shapes. The camera looks at the
// rear slope and west gable, so each project reaches one of those surfaces.
const fittings = 'cabin-furnishings'
const oak = 0x895134, beam = 0x432722, pine = 0xd89554, bronze = 0xc36a3c, gold = 0xffc767
const iron = 0x31343b, cream = 0xffe6af, fir = 0x264f49, tile = 0x51857a, red = 0xb03733
const post = new T.CylinderGeometry(.5, .5, 1, 10)
const cone = new T.CylinderGeometry(.09, .5, 1, 10)
const bud = new T.IcosahedronGeometry(.5)
const diamond = new T.OctahedronGeometry(.5)

function oven(s: Surface, light: Surface, rank: number) {
  // A kneading board on two brackets. Bake the oven into the rear wall.
  const x = 1.04
  for (const side of [-1, 1]) {
    s.box(beam, x + side * .47, .44, -1.78, .09, .78, .14)
    s.box(oak, x + side * .47, .71, -1.8, .14, .2, .22)
  }
  s.box(pine, x, .82, -1.77, 1.29, .094, .33)
  s.piece(bud, 0xe89939, x - .42, .94, -1.78, .31, .19, .23)
  for (const dx of [-.068, 0, .068]) s.box(cream, x - .42 + dx, 1.012, -1.79, .024, .012, .12)
  if (rank < 2) return
  s.box(0x6d3925, x + .21, 1.1, -1.71, .72, .5, .3)
  s.piece(post, 0xc06637, x + .21, 1.25, -1.735, .73, .29, .73, Math.PI / 2)
  s.box(iron, x + .21, 1.066, -1.88, .46, .36, .025)
  s.piece(post, iron, x + .21, 1.23, -1.88, .46, .025, .46, Math.PI / 2)
  for (let i = 0; i < 9; i++) {
    const a = i * Math.PI / 8
    s.box(i % 2 ? 0xb25936 : 0xe18b4e, x + .21 + .31 * Math.cos(a), 1.23 + .31 * Math.sin(a),
      -1.89, .106, .14, .08, 0, a)
  }
  for (let i = 0; i < 5; i++)
    light.piece(bud, i % 2 ? 0xffbd4d : 0xff6524, x + .046 + i * .081, 1, -1.91,
      .105, [.14, .26, .2, .3, .11][i], .06)
  if (rank < 3) return
  s.box(beam, x - .41, 1.55, -1.81, .53, .05, .09)
  for (let i = 0; i < 3; i++) {
    const dx = x - .59 + .18 * i
    s.box(gold, dx, 1.52, -1.818, .04, .13, .1)
    s.piece(cone, [0x788749, 0x8c527a, 0x4d7041][i], dx, 1.31, -1.818, .168, .35, .154)
    s.piece(post, pine, dx, 1.41, -1.818, .093, .032, .077)
  }
  if (rank < 4) return
  // A copper rain bell above the chimney. Leave a gap for the smoke.
  for (const side of [-1, 1])
    s.box(iron, 2.2 + side * .2, 4.12, -.3, .054, .51, .053)
  s.piece(post, gold, 2.2, 4.36, -.3, .86, .054, .86)
  s.piece(cone, bronze, 2.2, 4.5, -.3, .83, .25, .83)
  s.piece(bud, gold, 2.2, 4.65, -.3, .155, .155, .155)
}

function garden(s: Surface, light: Surface, rank: number) {
  // West of the letter pine, beside the original flower box and firewood.
  const x = -2.083, z = -1.048
  s.box(0x6c6562, x, .21, z, .268, .425, .96)
  s.box(0xa69881, x, .43, z, .31, .088, .985)
  s.box(beam, x, .48, z, .261, .04, .895)
  for (let i = 0; i < 6; i++) {
    const dz = z + (i - 2.5) * .14
    s.piece(bud, i % 2 ? 0x589f51 : 0x9abb50, x, .562, dz, .25, .26, .192)
  }
  if (rank < 2) return
  for (let i = -1; i < 2; i++) s.box(oak, x + .053, 1.065, z + i * .35, .061, 1.18, .06)
  for (let i = 0; i < 4; i++) s.box(pine, x + .03, .78 + i * .27, z, .065, .054, .9)
  for (let i = 0; i < 12; i++) {
    const t = i * .93
    const dz = z + .302 * Math.sin(t)
    s.piece(diamond, i % 2 ? 0x87a846 : 0x3d7e4c, x - .031, .66 + .08 * i, dz, .17, .264, .25, t)
  }
  if (rank < 3) return
  for (let i = 0; i < 5; i++)
    s.piece(bud, i % 2 ? 0xdf7e8d : 0xffdca1, x - .1, .77 + .17 * i, z + .29 * Math.sin(2.4 * i), .116, .14, .13)
  light.piece(bud, 0xffb966, x, 1.698, z, .188, .221, .19)
  s.piece(cone, bronze, x, 1.796, z, .255, .115, .255)
  if (rank < 4) return
  // Green glass over the mint bed, following the 0.62 radian roof pitch.
  const cx = -1.654, cy = 2.832, cz = -.946
  const window = (tint: number, dx: number, dy: number, w: number, length: number, height: number) =>
    s.box(tint, cx + dx, cy + dy * Math.sin(.62) + height, cz + dy * Math.cos(.62), w, .054, length, -.62)
  window(fir, 0, 0, .93, 1.23, 0)
  window(0x7ad4ba, 0, 0, .825, 1.13, .028)
  for (const i of [-1, 0, 1]) {
    window(i ? bronze : gold, i * .43, 0, .053, 1.22, .083)
    window(i ? bronze : gold, 0, i * .578, .91, .062, .083)
  }
}

function loft(s: Surface, light: Surface, rank: number) {
  const x = -.34
  for (const side of [-1, 1]) s.box(beam, x + side * .54, 2.42, -1.78, .073, .08, .355)
  s.box(pine, x, 2.455, -1.896, 1.243, .071, .095)
  if (rank < 2) return
  s.box(red, x, 2.243, -1.963, .84, .484, .042, .13)
  s.box(0x762933, x, 2.478, -1.896, .84, .052, .155)
  for (const side of [-1, 1]) s.box(gold, x + side * .331, 2.239, -1.985, .035, .46, .022, .13)
  for (const shift of [-.198, 0, .198])
    s.piece(diamond, cream, x + shift, 2.238, -1.994, .166, .299, .029, .13)
  if (rank < 3) return
  for (const i of [-1, 1]) {
    const dx = x + i * .53
    s.box(gold, dx, 2.341, -1.937, .018, .25, .02)
    s.piece(cone, bronze, dx, 2.202, -1.937, .138, .146, .129)
    light.piece(bud, 0xffd376, dx, 2.128, -1.937, .058, .061, .07)
  }
  if (rank < 4) return
  s.box(fir, x, 3.428, -1.715, .09, .493, .072)
  for (let i = 0; i < 4; i++)
    s.box(i % 2 ? bronze : gold, x, 3.585, -1.778, .073, i % 2 ? .447 : .56, .064, 0, i * Math.PI / 4)
  light.piece(diamond, cream, x, 3.585, -1.825, .248, .307, .125)
}

// The lantern sits on the ridge until a tower is built. It then replaces
// the old lens, leaving the fittings, upgrades and weather vane intact.
function lantern(s: Surface, light: Surface, x: number, y: number) {
  light.piece(post, 0x4bfada, x, y, 0, .396, .397, .396)
  for (const dir of [-1, 1]) {
    s.piece(post, bronze, x, y + dir * .209, 0, .469, .038, .469)
    light.piece(post, 0xbdfff3, x, y + dir * .103, 0, .407, .033, .407)
  }
  for (const dx of [-.138, .138]) for (const dz of [-.138, .138])
    s.box(gold, x + dx, y, dz, .025, .422, .025)
}

function beacon(s: Surface, light: Surface, rank: number, glass: boolean) {
  const x = 1.029
  if (!rank) {
    s.piece(post, fir, x, 3.46, 0, .499, .26, .499)
    lantern(s, light, x, 3.818)
    s.piece(cone, fir, x, 4.12, 0, .581, .166, .581)
    s.piece(bud, gold, x, 4.201, 0, .09, .106, .09)
    return
  }
  s.box(beam, x, 3.299, 0, .757, .359, .748)
  s.box(tile, x, 3.514, 0, .83, .109, .823)
  for (const dx of [-.281, .281])
    for (const dz of [-.281, .281])
      s.box(oak, x + dx, 3.803, dz, .072, .591, .073)
  s.box(fir, x, 4.097, 0, .69, .076, .693)
  if (glass) lantern(s, light, x, 3.818)
  else if (rank >= 2) {
    light.piece(post, 0xffbc47, x, 3.818, 0, .495, .478, .494)
    for (const y of [3.59, 3.823, 4.045]) s.piece(post, bronze, x, y, 0, .546, .036, .542)
  }
  if (rank < 3) return
  s.box(gold, x, 4.143, 0, .93, .052, .93)
  s.piece(cone, glass ? 0x167b70 : tile, x, 4.334, 0, 1.111, .366, 1.111)
  if (glass) {
    light.piece(post, 0x5cffe6, x, 4.203, 0, 1.029, .028, 1.029)
    light.piece(post, 0x92fff1, x, 4.402, 0, .51, .024, .51)
  }
  s.piece(post, bronze, x, 4.5, 0, .251, .065, .251)
  if (rank < 4) return
  s.piece(post, gold, x, 4.732, 0, .048, .43, .046)
  s.box(gold, x, 4.786, 0, .031, .035, .816)
  s.piece(bud, gold, x, 4.887, -.055, .128, .149, .486)
  for (const i of [-1, 1]) {
    s.piece(diamond, gold, x + i * .129, 4.993, -.059, .095, .48, .169, .436, -i * .884)
    s.piece(diamond, gold, x + i * .055, 4.893, .229, .064, .139, .271, -.245, i * .42)
  }
}

// A hull across the southern roof. Positions share the skylight's pitch
// but sit between the dormer and chimney, clear of the weathervane.
function skyTile(s: Surface, light: Surface) {
  const pitch = -.62, ca = Math.cos(pitch), sa = Math.sin(pitch)
  const point = (dx: number, dz: number, h: number): [number, number, number] =>
    [1.50 + dx, 2.633 + h * ca - dz * sa, -1.231 + h * sa + dz * ca]
  s.box(fir, ...point(0, 0, 0), 1.469, .084, .812, pitch)
  s.box(gold, ...point(0, 0, .053), 1.434, .04, .782, pitch)
  s.box(0x202447, ...point(0, 0, .077), 1.373, .036, .712, pitch)
  const lamps = shipLamps.map(([x, y]) => [(217 - x) * .012, (29 - y) * .014] as const)
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 8], [8, 0], [8, 5], [5, 4], [7, 6]]) {
    const [x, z] = lamps[a], [u, v] = lamps[b]
    // Rotating the local XY plane around X by (pitch + pi/2)
    // lets the final local Z angle follow the line exactly.
    s.box(0x82c9ea, ...point((x + u) / 2, (z + v) / 2, .105), Math.hypot(u-x, v-z), .024, .019,
      pitch + Math.PI / 2, Math.atan2(v-z, u-x))
  }
  const lamp = new T.Shape()
  lamp.moveTo(0,.61)
  lamp.lineTo(.126,.126)
  lamp.lineTo(.5,0)
  lamp.lineTo(.126,-.126)
  lamp.lineTo(0,-.61)
  lamp.lineTo(-.126,-.126)
  lamp.lineTo(-.5,0)
  lamp.lineTo(-.126,.126)
  const star = new T.ShapeGeometry(lamp)
  lamps.forEach(([x, z], i) => {
    const r = i === 6 || i === 3 ? .162 : .131
    light.piece(star, i === 6 ? 0xffbb39 : 0xffffbf, ...point(x, z, .122), r, r, .01, pitch - Math.PI / 2)
  })
  star.dispose()
  for (const x of [-.64, .64]) for (const z of [-.303, .303])
    s.piece(diamond, gold, ...point(x, z, .096), .054, .081, .054, pitch)
}

// A signal pennant over the west window. Liv takes the original out
// with her and leaves a little enamel copy pinned to the sailcloth.
function pennant(s: Surface, id: number) {
  const x = -2.072, y = 2.245
  const cloth = id < 4 ? 0x184256 : 0x562b40
  const pin = (colour: number, radius: number, layer: number) =>
    s.piece(post, colour, x - layer * .018, y, 0, radius * 2, .024, radius * 2, 0, Math.PI / 2)
  const bar = (colour: number, dy: number, dz: number, h: number, w: number, roll = 0) =>
    s.box(colour, x - .078, y + dy, dz, .025, h, w, roll)
  const mark = (colour: number, dy: number, dz: number, h: number, w: number, roll = 0) =>
    s.piece(diamond, colour, x - .091, y + dy, dz, .063, h, w, roll)
  for (const side of [-1, 1]) s.box(oak, x + .08, y + .34, side * .238, .21, .075, .081)
  s.box(bronze, x, y + .332, 0, .068, .068, .812)
  s.box(cloth, x, y + .013, 0, .033, .58, .569)
  s.piece(diamond, cloth, x, y - .242, 0, .039, .402, .556)
  for (const side of [-1, 1]) {
    s.box(gold, x - .017, y + .31, side * .201, .056, .112, .046)
    s.box(gold, x - .021, y + .023, side * .273, .011, .534, .023)
  }
  pin(gold, .233, 1)
  pin(0x102126, .209, 2)
  if (id === 0) {
    mark(cream, .064, .052, .238, .104, .68)
    mark(0xeb4535, -.064, -.052, .238, .104, .68)
    pin(gold, .038, 7)
  } else if (id === 1) {
    bar(0x25cf91, 0, 0, .19, .16)
    for (const side of [-1, 1]) bar(gold, side * .11, 0, .047, .217)
    mark(cream, -.016, 0, .128, .093)
  } else if (id === 2) {
    pin(0x40b8d7, .125, 3)
    for (const i of [-1, 0, 1]) bar(0xffa456, .072 * i, .044 * i, .04, .274, .52)
  } else if (id === 3) {
    pin(0x348e9f, .162, 3)
    mark(cream, 0, 0, .361, .126)
    mark(cream, 0, 0, .139, .358)
  } else if (id === 4) {
    for (const side of [-1, 1]) {
      bar(0xc3ebee, 0, .08 * side, .129, .142, side * .38)
      mark(iron, 0, .065 * side, .073, .101, side * .28)
    }
  } else if (id === 5) {
    pin(0x68cde0, .12, 3)
    bar(gold, .123, 0, .085, .087)
    mark(cream, -.02, 0, .141, .091)
  } else if (id === 6) {
    bar(gold, 0, 0, .29, .15)
    mark(fir, -.036, -.036, .168, .091, -.71)
    mark(0x5ca435, .038, .046, .178, .099, .63)
  } else {
    pin(0xf14926, .168, 3)
    bar(cream, 0, 0, .341, .06)
    bar(cream, 0, 0, .06, .341)
    pin(0x102126, .078, 6)
  }
}

const repaint = new WeakMap<T.Object3D, (id?: number) => void>()

// Keep just the ranges of the two main slopes in the existing timber batch.
// Never retain source meshes or touch the positions used by HouseRaise.
export function bindCabinRoof(cabin: T.Object3D, geometry: T.BufferGeometry, parts: readonly T.Mesh[]) {
  const ranges: { row: number; courses: number; across: number; start: number; stride: number }[] = []
  let offset = 0, end = 0
  for (const piece of parts) {
    const n = piece.geometry.attributes.position.count
    const course = piece.userData.course
    if (course) {
      if (n % course.across) return
      ranges.push({ ...course, start: offset, stride: n / course.across })
      end = offset + n
    }
    offset += n
  }
  if (!ranges.length) return
  const attr = geometry.attributes.color as T.BufferAttribute
  const first = ranges[0].start * 3
  let plain: Float32Array | undefined
  let selected: number | undefined
  repaint.set(cabin, id => {
    if (selected === id) return
    const pattern = cabinPattern(id)
    const rgb = attr.array as Float32Array
    if (pattern) {
      // Preserve the actual grain, weathering and brightness of each tile.
      // Keep a pristine copy only for a house that has been painted.
      plain ??= rgb.slice(first, end * 3)
      const stain = new T.Color(cedar)
      const dyes = pattern.dye.map(hex => {
        const color = new T.Color(hex)
        return [color.r / stain.r, color.g / stain.g, color.b / stain.b]
      })
      for (const { row, courses, across, start, stride } of ranges) {
        for (let col = 0; col < across; col++) {
          const [red, green, blue] = dyes[shingleDye(pattern, row, col, across, courses)]
          const stop = (start + (col + 1) * stride) * 3
          for (let i = stop - stride * 3; i < stop; i += 3) {
            rgb[i] = plain[i - first] * red
            rgb[i + 1] = plain[i - first + 1] * green
            rgb[i + 2] = plain[i - first + 2] * blue
          }
        }
      }
    } else if (plain) {
      rgb.set(plain, first)
      plain = undefined
    } else return
    selected = pattern ? id : undefined
    attr.clearUpdateRanges()
    attr.addUpdateRange(first, end * 3 - first)
    attr.needsUpdate = true
  })
}

export function syncHomestead(cabin?: T.Object3D, home?: Homestead, souvenir?: number, display?: WeaponDisplay,
  stations?: ShipsLog['stations']) {
  if (!cabin) return
  repaint.get(cabin)?.(home?.pattern)
  const old = cabin.children.find(child => child.name === fittings)
  const ranks = home?.ranks
  const badge = isVoyage(souvenir) ? souvenir + 1 : 0
  const trophy = ranks && display && isManual(display.weapon) ? display : undefined
  const base = ranks ? ranks.oven + 10 * ranks.garden + 100 * ranks.loft + 1000 * ranks.beacon + 10000 * badge : 0
  const glass = earnedStationGift(stations?.[PHAROS]?.time)
  const chart = earnedStationGift(stations?.[ARECIBO]?.time)
  const exterior = base + (glass ? 100000 : 0) + (chart ? 200000 : 0)
  const key = trophy ? exterior + '/' + trophy.weapon + (trophy.gilded ? '/gold' : '/silver') : exterior
  if (old?.userData.stamp === key) return
  if (old) {
    old.removeFromParent()
    for (const child of old.children) if (child instanceof T.Mesh) {
      child.geometry.dispose()
      child.material.dispose()
    }
  }
  if (!ranks || !key) return
  const group = new T.Group()
  group.name = fittings
  group.userData.stamp = key
  const s = new Surface(), light = new Surface()
  if (ranks.oven) oven(s, light, ranks.oven)
  if (ranks.garden) garden(s, light, ranks.garden)
  if (ranks.loft) loft(s, light, ranks.loft)
  if (ranks.beacon || glass) beacon(s, light, ranks.beacon, glass)
  if (chart) skyTile(s, light)
  if (badge) pennant(s, badge - 1)
  if (trophy) {
    // Reuse the Cabin's firelight batch only if the house already needs it.
    const lit = chart || glass || ranks.oven >= 2 || ranks.garden >= 3 || ranks.loft >= 3 || ranks.beacon >= 2
    homeRack(s, lit ? light : s, trophy)
  }
  s.attach(group)
  light.attach(group, true)
  cabin.add(group)
}
