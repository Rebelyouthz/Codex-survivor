import * as T from 'three'

/** In the gap between the hearth, west road and nests. The bronze rim is the reach. */
export const DEPARTURE = { x: -2.87, y: 2.48, reach: 0.91 } as const
export function atDeparture(p: { x: number; y: number }) {
  return Math.hypot(p.x - DEPARTURE.x, p.y - DEPARTURE.y) < DEPARTURE.reach
}

type Point = [number, number, number]
const turn = Math.PI * 2
function polar(a: number, radius: number, h: number): Point {
  return [Math.sin(a) * radius, h, -Math.cos(a) * radius]
}

// Flat facets, wound clockwise on the dial. Keep the two batches local to the
// scene so they survive every trip out of camp, including a change of profile.
class Inlay {
  private positions: number[] = []
  private colors: number[] = []
  private indices: number[] = []
  private tint = new T.Color()

  face(color: number, ...points: Point[]) {
    const base = this.positions.length / 3
    this.tint.setHex(color)
    for (const p of points) {
      this.positions.push(...p)
      this.colors.push(this.tint.r, this.tint.g, this.tint.b)
    }
    for (let i = 2; i < points.length; i++) this.indices.push(base, base + i, base + i - 1)
  }

  band(color: number, inner: number, outer: number, top: number, edge = top) {
    for (let i = 0; i < 48; i++) {
      const a = i * turn / 48, b = (i + 1) * turn / 48
      this.face(color, polar(a, inner, top), polar(a, outer, edge), polar(b, outer, edge), polar(b, inner, top))
    }
  }

  finish(material: T.Material) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    g.setIndex(this.indices)
    if (!(material instanceof T.MeshBasicMaterial)) g.computeVertexNormals()
    return new T.Mesh(g, material)
  }
}

/** A surveyor's compass set flush into the path. No upright prop to snag Liv or hide a doorway. */
export function departureDial() {
  const rim = new Inlay(), enamel = new Inlay()
  const brass = 0xe9a455, gold = 0xffdc8a, ink = 0x163237
  rim.band(0x563225, 0.87, DEPARTURE.reach, 0.018, -0.07)
  rim.band(brass, 0.84, 0.87, 0.02, 0.018)
  rim.band(0x42281d, 0.69, 0.84, 0.012)
  rim.band(brass, 0.65, 0.69, 0.025, 0.017)
  rim.band(ink, 0.53, 0.65, 0.019, 0.025)
  rim.band(0x9a6836, 0.51, 0.53, 0.019)
  const center: Point = [0, 0.02, 0]
  for (let i = 0; i < 48; i++) {
    const a = i * turn / 48, b = (i + 1) * turn / 48
    rim.face(i % 12 < 6 ? 0x135459 : 0x204748, center, polar(a, 0.51, 0.019), polar(b, 0.51, 0.019))
    // Alternating oak wedges, end grain and a brass pin in every second wedge.
    const timber = [0xa06236, 0x81452e, 0x925634, 0x72422b][(i >> 1) % 4]
    const l = a + (i % 2 ? 0 : 0.01), r = b - (i % 2 ? 0.01 : 0)
    rim.face(timber, polar(l, 0.69, 0.017), polar(l, 0.84, 0.02), polar(r, 0.84, 0.02), polar(r, 0.69, 0.017))
    if (i % 4 === 1)
      rim.face(gold, polar(a, 0.72, 0.023), polar(a - 0.05, 0.765, 0.023), polar(a, 0.81, 0.023), polar(a + 0.05, 0.765, 0.023))
    const major = i % 6 === 0
    const width = major ? 0.045 : 0.013
    const start = major ? 0.54 : 0.584
    enamel.face(major ? gold : 0xc89255, polar(a - width, start, 0.028), polar(a - width, 0.635, 0.028),
      polar(a + width, 0.635, 0.028), polar(a + width, start, 0.028))
  }

  // Folded, two-tone points. The longer red and ivory needle points north-east,
  // like the Expedition button. The luminous facets stay legible at night.
  const hub: Point = [0, 0.041, 0]
  for (let i = 0; i < 8; i++) {
    const a = i * turn / 8
    const needle = i === 1 || i === 5
    const tip = polar(a, needle ? 0.61 : i % 2 ? 0.33 : 0.48, needle ? 0.037 : 0.028)
    const left = polar(a - turn / 16, 0.158, 0.031)
    const right = polar(a + turn / 16, 0.158, 0.031)
    enamel.face(i === 1 ? 0xff7546 : i === 5 ? 0x80e4db : gold, hub, left, tip)
    enamel.face(i === 1 ? 0xe43925 : i === 5 ? 0xe2fff9 : 0xab6737, hub, tip, right)
    const b = (i + 1) * turn / 8
    rim.face(brass, [0, 0.058, 0], polar(a, 0.095, 0.042), polar(b, 0.095, 0.042))
    enamel.face(0xfff4c9, [0, 0.061, 0], polar(a, 0.056, 0.053), polar(b, 0.056, 0.053))
  }

  const dial = new T.Group()
  dial.name = 'Expedition compass'
  dial.position.set(DEPARTURE.x, 0, DEPARTURE.y)
  const casing = rim.finish(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0.18 }))
  casing.receiveShadow = true
  dial.add(casing, enamel.finish(new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })))
  return dial
}
