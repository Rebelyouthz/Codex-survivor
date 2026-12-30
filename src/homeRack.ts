import * as T from 'three'
import type { WeaponDisplay } from './discipline.ts'
import type { Surface } from './fittings.ts'
import { dies, enamels } from './weaponSeal.ts'

type Ring = T.Vector2[]
const { sin, cos, PI } = Math
const axis = -PI / 2
const incline = 0.812
const c = cos(incline),
  s = sin(incline)

// A cantilever on the Cabin's west gable, directly over the stacked logs.
// The rear edge is outside the shingles, the low edge above head height.
// Across the board is local +z. Up the board goes back towards the wall.
const x = -2.756,
  y = 2.242,
  z = 0.998,
  size = 0.64
const oak = 0x663425,
  dark = 0x321f20,
  copper = 0xb06a36

// Read only the absolute path commands used by our own weapon seal dies.
// The same outline, negative space, enamel and facets can now be struck in
// three dimensions. Small reliefs don't need a full SVG or extrusion loader.
function contours(path: string) {
  const tokens = path.match(/[A-Z]|-?\d*\.?\d+/g) ?? []
  const rings: Ring[] = []
  let i = 0,
    command = '',
    px = 0,
    py = 0
  let ring: Ring = []
  const number = () => Number(tokens[i++])
  function to(dx: number, dy: number) {
    if (!ring.length || px !== dx || py !== dy) ring.push(new T.Vector2(dx, dy))
    px = dx
    py = dy
  }
  while (i < tokens.length) {
    if (tokens[i][0] >= 'A') command = tokens[i++]
    switch (command) {
      case 'M':
        ring = []
        rings.push(ring)
        command = 'L'
        to(number(), number())
        break
      case 'L':
        to(number(), number())
        break
      case 'H':
        to(number(), py)
        break
      case 'V':
        to(px, number())
        break
      case 'Q': {
        const a = px,
          b = py,
          u = number(),
          v = number(),
          xx = number(),
          yy = number()
        for (let j = 1; j <= 4; j++) {
          const t = j / 4,
            f = 1 - t
          to(f * f * a + 2 * f * t * u + t * t * xx, f * f * b + 2 * f * t * v + t * t * yy)
        }
        break
      }
      case 'A': {
        // All arcs in the dies are circular half-turns.
        i += 4
        const turn = number() ? PI : -PI,
          xx = number(),
          yy = number()
        const ox = (px + xx) * 0.5,
          oy = (py + yy) * 0.5,
          rx = px - ox,
          ry = py - oy
        for (let j = 1; j < 9; j++) {
          const a = (j * turn) / 9
          to(ox + rx * cos(a) - ry * sin(a), oy + rx * sin(a) + ry * cos(a))
        }
        to(xx, yy)
        break
      }
      case 'Z':
        if (ring.length > 1 && ring[0].equals(ring[ring.length - 1])) ring.pop()
        command = ''
        break
      default:
        throw new Error('Unsupported mark on weapon die')
    }
  }
  return rings.filter(r => r.length >= 3 && Math.abs(T.ShapeUtils.area(r)) > 0.001)
}

function inside(ring: Ring, p: T.Vector2) {
  let odd = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i],
      b = ring[j]
    if ((a.y > p.y) !== (b.y > p.y) && p.x < a.x + ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y)) odd = !odd
  }
  return odd
}

// The die is painted using even-odd fill. Leave the gap in a bowstring,
// trigger guard or the centre of a chakram genuinely open in the metal.
function strike(surface: Surface, tint: number, loops: Ring[], height: number, thickness = 0) {
  const groups: { border: Ring; holes: Ring[] }[] = []
  loops.sort((a, b) => Math.abs(T.ShapeUtils.area(b)) - Math.abs(T.ShapeUtils.area(a)))
  for (const loop of loops) {
    const group = groups.find(g => loop.every(p => inside(g.border, p)) && !g.holes.some(h => inside(h, loop[0])))
    if (T.ShapeUtils.isClockWise(loop) !== !!group) loop.reverse()
    if (group) group.holes.push(loop)
    else groups.push({ border: loop, holes: [] })
  }

  const verts: number[] = [],
    normals: number[] = [],
    indices: number[] = []
  for (const { border, holes } of groups) {
    const faces = T.ShapeUtils.triangulateShape(border, holes)
    const start = verts.length / 3
    for (const ring of [border, ...holes])
      for (const point of ring) {
        verts.push(point.x, point.y, height)
        normals.push(0, 0, 1)
      }
    for (const [a, b, c] of faces) {
      // Some sights and braces meet the stock along a straight edge.
      const i = 3 * (start + a),
        j = 3 * (start + b),
        k = 3 * (start + c)
      const area =
        (verts[j] - verts[i]) * (verts[k + 1] - verts[i + 1]) - (verts[j + 1] - verts[i + 1]) * (verts[k] - verts[i])
      if (Math.abs(area) > 1e-10) indices.push(start + a, start + b, start + c)
    }
    if (!thickness) continue
    for (const ring of [border, ...holes])
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i],
          b = ring[(i + 1) % ring.length]
        const d = a.distanceTo(b)
        if (!d) continue
        const k = verts.length / 3,
          base = height - thickness
        verts.push(a.x, a.y, base, b.x, b.y, base, b.x, b.y, height, a.x, a.y, height)
        for (let j = 0; j < 4; j++) normals.push((b.y - a.y) / d, (a.x - b.x) / d, 0)
        indices.push(k, k + 1, k + 2, k, k + 2, k + 3)
      }
  }
  if (!indices.length) return
  const shape = new T.BufferGeometry()
  shape.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  shape.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  shape.setIndex(indices)
  surface.piece(shape, tint, x, y, z, size, size, size, -incline, 0, axis)
}

function octagon(w: number, h: number, b: number) {
  return [
    [-w + b, -h],
    [w - b, -h],
    [w, -h + b],
    [w, h - b],
    [w - b, h],
    [-w + b, h],
    [-w, h - b],
    [-w, -h + b],
  ].map(([u, v]) => new T.Vector2(u, v))
}

// Join the octagonal sections edge to edge, with split normals so each
// mitre catches a sliver of light. No stacked full faces behind the field.
function bevel(surface: Surface, colour: number, outer: Ring, a: number, inner: Ring, b: number) {
  const pos: number[] = [],
    idx: number[] = []
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8,
      k = i * 4
    pos.push(outer[i].x, outer[i].y, a, outer[j].x, outer[j].y, a, inner[j].x, inner[j].y, b, inner[i].x, inner[i].y, b)
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  surface.piece(geo, colour, x, y, z, size, size, size, -incline, 0, axis)
}

function rack(surface: Surface, accent: Surface, gilded: boolean, compact: boolean) {
  const rim = gilded ? 0xf9a631 : 0x9eaeb1
  const high = gilded ? 0xffec96 : 0xd9e9df
  const field = gilded ? 0x451f22 : 0x173039
  const gem = gilded ? 0xff6122 : 0x35d5d9
  // Oak knees are mortised into the wall. Forged straps secure the
  // upper lip to the descending shingle fascia at two different heights.
  for (const u of [0.632, 1.154]) {
    surface.box(dark, -2.015, 1.926, u, 0.135, 0.325, 0.098)
    surface.box(oak, -2.388, 2.019, u, 0.895, 0.113, 0.1, 0, -0.193)
    const h = 2.13 + (1.65 - u) * Math.tan(0.62)
    surface.box(0x935039, -2.314, h, u, 0.558, 0.107, 0.116)
    surface.box(0xc78441, -2.541, h, u, 0.075, 0.132, 0.136)
    surface.box(0x8c4f2d, -2.54, (h + 2.403) / 2, u, 0.056, h - 2.403, 0.077)
  }
  const foot = octagon(1.015, 0.592, 0.171),
    edge = octagon(0.987, 0.565, 0.156)
  const fillet = octagon(0.967, 0.547, 0.137),
    lip = octagon(0.924, 0.506, 0.128),
    face = octagon(0.905, 0.486, 0.118)
  bevel(surface, dark, foot, -0.114, foot, -0.013)
  bevel(surface, oak, foot, -0.013, edge, 0.035)
  bevel(surface, copper, edge, 0.035, fillet, 0.06)
  bevel(surface, rim, fillet, 0.06, lip, 0.06)
  bevel(surface, gilded ? 0x894327 : 0x5b797e, lip, 0.06, face, 0.026)
  strike(surface, field, [face], 0.026)
  const bar = (colour: number, u: number, v: number, w: number, h: number, angle = 0, depth = 0.069, target = surface) =>
    target.box(
      colour,
      x + size * (s * v - c * depth),
      y + size * (c * v + s * depth),
      z + size * u,
      size * w,
      size * h,
      size * 0.027,
      -incline,
      angle,
      axis,
    )
  for (const side of [-1, 1]) {
    bar(dark, 0, side * 0.536, 1.109, 0.043)
    bar(copper, 0, side * 0.54, 1.055, 0.019, 0, 0.075)
    bar(high, side * 0.941, 0, 0.132, 0.132, PI / 4)
    bar(gem, side * 0.941, 0, 0.085, 0.085, PI / 4, 0.089, accent)
    for (const v of [-1, 1]) {
      bar(high, side * 0.876, v * 0.462, 0.165, 0.044, (-v * side * PI) / 4)
      bar(copper, side * 0.826, v * 0.428, 0.058, 0.058, PI / 4, 0.076)
    }
    if (compact) {
      const leaves = [-1, 1].map(v =>
        [
          [0.58, 0.155],
          [0.69, 0.035],
          [0.773, 0.063],
        ].map(([u, b]) => new T.Vector2(side * u, v * b)),
      )
      strike(surface, rim, leaves, 0.04)
    }
  }
  if (gilded) {
    bar(rim, 0, 0.549, 0.125, 0.125, PI / 4)
    bar(high, 0, 0.549, 0.058, 0.058, PI / 4, 0.089, accent)
  }
}

export function homeRack(surface: Surface, accent: Surface, display: WeaponDisplay) {
  const [ink, body, cut, inlay, shine] = dies[display.weapon]
  const layers = [body, cut, inlay, shine].map(contours)
  const bounds = new T.Box2()
  for (const ring of layers.flat()) for (const p of ring) bounds.expandByPoint(p)
  const centre = bounds.getCenter(new T.Vector2()),
    span = bounds.getSize(new T.Vector2())
  const scale = Math.min(1.648 / span.x, 0.861 / span.y)
  for (const ring of layers.flat())
    for (const p of ring) {
      p.x = (p.x - centre.x) * scale
      p.y = (centre.y - p.y) * scale
    }
  const gilded = display.gilded
  rack(surface, accent, gilded, span.x * scale < 1.02)
  strike(surface, gilded ? 0xffbe41 : 0xc2def0, layers[0], 0.081, 0.055)
  strike(surface, gilded ? 0x753827 : 0x294457, layers[1], 0.086)
  strike(accent, Number.parseInt(enamels[ink], 16), layers[2], 0.091)
  strike(surface, gilded ? 0xfff1af : 0xf5ffff, layers[3], 0.096)
}
