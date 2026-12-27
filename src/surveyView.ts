import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { survey, type SunWalk } from './meridian.ts'

const tau = Math.PI * 2
const mirrorX = 5.42, mirrorY = 1.42, rim = .68
const eyeDistance = Math.hypot(10, 8.9)
const tangent = Math.tan(Math.PI / 8)

/** Include both bronze rims on arrival. Widen the lens instead of pulling
 * the eye through the fog. Release it once Liv leaves the entrance. */
export function mirrorLens(aspect: number, distanceScale: number, travel: number) {
  if (travel >= 4) return 1
  // At spawn the view looks at z=1. The mirrors stand one metre closer.
  const depth = eyeDistance * distanceScale - (10 * (mirrorY + rim) + 8.9) / eyeDistance
  const wide = Math.min(1, depth * tangent * aspect * .94 / (mirrorX + rim))
  return T.MathUtils.lerp(wide, 1, T.MathUtils.smoothstep(travel, .3, 4))
}

function bird() {
  const wings = new T.BufferGeometry()
  wings.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        0, 0.15, -0.6, 0.13, 0, 0, -0.13, 0, 0, 0.13, 0, 0, 0, 0.09, 0.46, -0.13, 0, 0, 0.07, 0.02, -0.16, 0.65, 0.25,
        -0.16, 0.13, 0, 0.24, -0.07, 0.02, -0.16, -0.65, 0.25, -0.16, -0.13, 0, 0.24, 0.65, 0.25, -0.16, 0.37, 0.09,
        0.19, 0.13, 0, 0.24, -0.65, 0.25, -0.16, -0.37, 0.09, 0.19, -0.13, 0, 0.24,
      ],
      3,
    ),
  )
  wings.computeVertexNormals()
  return new T.Mesh(
    wings,
    new T.MeshStandardMaterial({ color: 0xfff0cc, emissive: 0x735429, side: T.DoubleSide, flatShading: true }),
  )
}
function terrace() {
  const root = new T.Group()
  const tile = new T.MeshStandardMaterial({ color: 0x175457, roughness: 0.36, metalness: 0.3 })
  const trim = new T.MeshStandardMaterial({ color: 0xc39859, metalness: 0.58, roughness: 0.33 })
  const blocks: T.BufferGeometry[] = [],
    bands: T.BufferGeometry[] = []
  for (const side of [-1, 1])
    for (let n = 0; n < 6; n++) {
      const h = 0.38 + n * 0.64,
        x = side * (7.95 + n * 0.47)
      blocks.push(new T.BoxGeometry(1.2, 0.62, 18).translate(x, h, -2))
      bands.push(new T.BoxGeometry(1.24, 0.07, 18).translate(x, h + 0.32, -2))
      for (let j = 0; j < 20; j++) {
        bands.push(new T.BoxGeometry(0.083, 0.24, 0.25).translate(x - side * 0.61, h, -10.6 + j * 0.87))
      }
    }
  for (const [geos, mat] of [
    [blocks, tile],
    [bands, trim],
  ] as const) {
    const mesh = new T.Mesh(mergeGeometries(geos), mat)
    mesh.receiveShadow = true
    root.add(mesh)
    for (const g of geos) g.dispose()
  }
  return root
}
// A single strip carries the hot centre and its soft edge. Shared by both crossing hazards.
function sunlight(length: number) {
  const values = new Uint8Array(64 * 4)
  for (let i = 0; i < 64; i++) {
    const d = Math.abs((2 * i) / 63 - 1)
    values.set(
      [
        255,
        Math.round(63 + 192 * Math.exp(-d * d * 95)),
        Math.round(24 + 146 * Math.exp(-d * d * 130)),
        Math.round(255 * Math.exp(-d * d * 6)),
      ],
      4 * i,
    )
  }
  const map = new T.DataTexture(values, 1, 64)
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return new T.Mesh(
    new T.PlaneGeometry(length, 1.08).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: T.AdditiveBlending }),
  )
}
function netPosts() {
  const parts: T.BufferGeometry[] = []
  for (const s of [-1, 1]) {
    const x = 3.4 * s
    for (const y of [0.15, 0.38, 1.43, 1.68]) {
      parts.push(new T.CylinderGeometry(0.21, 0.26, 0.13, 8).translate(x, y, -4.57))
    }
    parts.push(new T.CylinderGeometry(0.13, 0.21, 1.6, 8).translate(x, 0.86, -4.57))
    parts.push(new T.TorusGeometry(0.24, 0.046, 7, 24).translate(x, 1.98, -4.57))
  }
  const bars = mergeGeometries(parts)
  parts.forEach((g) => g.dispose())
  return new T.Mesh(bars, new T.MeshStandardMaterial({ color: 0xe9a456, metalness: 0.45, roughness: 0.36 }))
}
export class SurveyView extends T.Group {
  private sites = survey.map((points) =>
    points.map(([x, z]) => {
      const mark = new T.Group()
      mark.position.set(x, 0.062, z)
      const ring = new T.Mesh(
        new T.RingGeometry(0.87, 1.02, 56).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({ color: 0xffd489 }),
      )
      const disc = new T.Mesh(
        new T.CircleGeometry(0.87, 40).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({ color: 0x092530, transparent: true, opacity: 0.8 }),
      )
      disc.position.y = -0.006
      const arrow = new T.Mesh(new T.OctahedronGeometry(0.17), new T.MeshBasicMaterial({ color: 0xffedb5 }))
      arrow.scale.y = 1.72
      const rune = bird()
      mark.add(arrow, ring, disc, rune)
      this.add(mark)
      return { mark, arrow, ring, rune }
    }),
  )
  private plates = Array.from({ length: 2 }, (_, i) => {
    const post = new T.Group()
    const bronze = new T.MeshStandardMaterial({ color: 0xe6a45e, roughness: 0.31, metalness: 0.48 })
    const mirror = new T.Mesh(
      new T.CylinderGeometry(0.56, 0.56, 0.11, 32).rotateX(Math.PI / 2),
      new T.MeshStandardMaterial({ color: 0xc9f9ff, metalness: 0.42, emissive: 0x255c62, roughness: 0.13 }),
    )
    mirror.position.y = mirrorY
    const bezel = new T.Mesh(new T.TorusGeometry(0.61, 0.07, 8, 48), bronze)
    bezel.position.y = mirrorY
    post.add(mirror, bezel, new T.Mesh(new T.CylinderGeometry(0.08, 0.28, 0.96, 8).translate(0, 0.48, 0), bronze))
    post.position.set(i ? mirrorX : -mirrorX, 0, 2)
    const ray = new T.Mesh(
      new T.CylinderGeometry(0.045, 0.018, 1, 6).rotateX(Math.PI / 2),
      new T.MeshBasicMaterial({ color: 0xffefb7, transparent: true, opacity: 0.77, blending: T.AdditiveBlending }),
    )
    const end = new T.Vector3(0, 2.1, -8.5),
      start = new T.Vector3(post.position.x, mirrorY, 2)
    ray.position.lerpVectors(start, end, 0.5)
    ray.lookAt(end)
    ray.scale.z = start.distanceTo(end)
    this.add(post, ray)
    return { post, ray }
  })
  private cliffs = terrace()
  private surface = new T.Mesh(
    new T.PlaneGeometry(15.6, 18).rotateX(-Math.PI / 2),
    new T.MeshStandardMaterial({
      color: 0x157474,
      roughness: 0.14,
      metalness: 0.37,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
    }),
  )
  private rain = new T.LineSegments(
    new T.BufferGeometry(),
    new T.LineBasicMaterial({ color: 0xb8fffc, transparent: true, opacity: 0.46 }),
  )
  private cage = new T.Group()
  private letter = bird()
  private danger = sunlight(24)
  private cords = [-1, 1].map(
    (s) =>
      new T.Mesh(
        new T.TubeGeometry(
          new T.QuadraticBezierCurve3(
            new T.Vector3(s * 3.4, 1.95, -4.57),
            new T.Vector3(s * 2.7, 1.75, -4.62),
            new T.Vector3(s * 1.94, 2.52, -4.7),
          ),
          10,
          0.036,
          5,
        ),
        new T.MeshBasicMaterial({ color: 0xffde95 }),
      ),
  )
  private lanes = new T.Group()
  private lift = new T.Group()
  constructor() {
    super()
    this.visible = false
    this.add(this.cliffs, this.surface, this.rain, this.cage, this.letter, this.danger, this.lanes, this.lift)
    this.surface.position.y = 0.044
    const shower = []
    for (let i = 0; i < 420; i++) {
      const x = (((i * 0.618) % 1) - 0.5) * 17,
        y = ((i * 0.417) % 1) * 14 - 4,
        z = (((i * 0.733) % 1) - 0.5) * 18
      shower.push(x, y, z, x + 0.018, y + 0.34, z)
    }
    this.rain.geometry.setAttribute('position', new T.Float32BufferAttribute(shower, 3))
    const net = []
    for (let i = -5; i <= 5; i++)
      for (const dir of [-1, 1]) {
        net.push(i * 0.25, 0.15, -4.7, i * 0.25 + dir * 0.85, 2.65, -4.7)
      }
    this.cage.add(
      netPosts(),
      ...this.cords,
      new T.LineSegments(
        new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(net, 3)),
        new T.LineBasicMaterial({ color: 0xf9b75e }),
      ),
    )
    const strip = sunlight(15.6)
    for (const z of [-5.6, -7]) {
      const lane = strip.clone()
      lane.position.set(0, 0.14, z)
      this.lanes.add(lane)
    }
    const stamps: T.BufferGeometry[] = []
    for (let i = 0; i < 48; i++) {
      const angle = (i * tau) / 48
      for (let n = 0; n < 6; n++)
        if (Math.cos(angle) < -0.55) {
          stamps.push(new T.BoxGeometry(0.82, 0.31, 0.05).translate(0, n * 0.94, 8.6).rotateY(angle))
          stamps.push(new T.BoxGeometry(0.54, 0.034, 0.08).translate(0, n * 0.94, 8.56).rotateY(angle))
        }
    }
    this.lift.add(
      new T.Mesh(
        mergeGeometries(stamps),
        new T.MeshStandardMaterial({ color: 0xbc8848, metalness: 0.51, roughness: 0.31 }),
      ),
    )
    for (const g of stamps) g.dispose()
  }
  update(w: SunWalk) {
    const t = w.elapsed,
      place = w.place
    this.visible = true
    this.cliffs.visible = this.rain.visible = place === 1
    this.rain.position.y = -((t * 6) % 3.5)
    this.surface.visible = place !== 0 || w.route === 1
    this.surface.material.color.setHex(place === 2 ? 0x040829 : 0x14747c)
    this.surface.material.opacity = place === 2 ? 0.8 : 0.45 + 0.038 * Math.cos(1.8 * t)
    this.cage.visible = place === 1 && !w.saved && !w.freed
    this.cords[0].visible = !!(w.marks & 8)
    this.cords[1].visible = !!(w.marks & 16)
    this.letter.visible = place === 1 && !w.saved
    this.letter.position.set(w.paperX, 1.31 + Math.sin(4 * t) * 0.09, w.paperZ)
    this.letter.rotation.z = 0.19 * Math.sin(t * 4)
    this.letter.rotation.y = w.leading ? 0 : 0.8 * Math.sin(t)
    this.lift.visible = place === 2
    this.lift.position.y = (t * 0.86) % 0.94
    this.danger.visible = place === 2 && !w.open
    this.danger.rotation.y = -w.beam
    this.danger.position.y = 0.105
    this.lanes.visible = place === 0 && w.route === 2
    for (let i = 0; i < 2; i++) {
      const { post, ray } = this.plates[i]
      post.visible = place === 0
      ray.visible = place === 0 && !!(w.marks & (1 << i))
      const turn = ray.visible ? 1 : w.reached === i ? w.progress : 0
      post.rotation.y = (i ? 1 : -1) * (0.36 + turn * 1.98)
    }
    for (let j = 0; j < this.sites.length; j++)
      for (let i = 0; i < this.sites[j].length; i++) {
        const { mark, arrow, ring, rune } = this.sites[j][i]
        mark.visible = j === place && w.active(i)
        if (!mark.visible) continue
        rune.visible = place === 1 && i < 3
        rune.position.y = 0.36 + 0.1 * Math.sin(t * 3 + i)
        arrow.visible = !rune.visible
        arrow.position.y = 0.58 + 0.16 * Math.sin(t * 3)
        arrow.rotation.y = t * 1.4
        ring.material.color.setHex(
          w.reached === i ? 0x77ffca : rune.visible ? 0xdeffff : place === 0 && i === 2 ? 0x73c2ff : 0xffcd6c,
        )
        ring.scale.setScalar(w.reached === i ? 1 - 0.6 * w.progress : 1 + 0.04 * Math.sin(t * 3))
      }
  }
}
