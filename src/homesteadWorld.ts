import * as T from 'three'
import { cutAway } from './visibility.ts'
import type { Homestead } from './homestead.ts'

// Local to the original Cabin. No changes to the surveyed plot, walkways,
// sword rack, entrance, lights or collision shapes. The camera looks at the
// rear slope and west gable, so each project reaches one of those surfaces.
const fittings = 'cabin-furnishings'
const oak = 0x895134, beam = 0x432722, pine = 0xd89554, bronze = 0xc36a3c, gold = 0xffc767
const iron = 0x31343b, cream = 0xffe6af, fir = 0x264f49, tile = 0x51857a, red = 0xb03733
const cube = new T.BoxGeometry()
const post = new T.CylinderGeometry(.5, .5, 1, 10)
const cone = new T.CylinderGeometry(.09, .5, 1, 10)
const bud = new T.IcosahedronGeometry(.5)
const diamond = new T.OctahedronGeometry(.5)

// Bake the small fittings directly into a single indexed surface and a
// separate unlit batch for the coals and glass. No per-piece scene nodes.
class Surface {
  private positions: number[] = []
  private normals: number[] = []
  private colors: number[] = []
  private indices: number[] = []
  private matrix = new T.Matrix4()
  private rotation = new T.Euler()
  private normal = new T.Matrix3()
  private p = new T.Vector3()
  private color = new T.Color()

  piece(shape: T.BufferGeometry, color: number, x: number, y: number, z: number,
    w: number, h: number, d: number, rx = 0, rz = 0) {
    const { position, normal } = shape.attributes
    const base = this.positions.length / 3
    this.matrix.makeRotationFromEuler(this.rotation.set(rx, 0, rz)).scale(this.p.set(w, h, d)).setPosition(x, y, z)
    this.normal.getNormalMatrix(this.matrix)
    const { p } = this
    const { r, g, b } = this.color.setHex(color)
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(this.matrix)
      this.positions.push(p.x, p.y, p.z)
      const light = 1 + .21 * position.getY(i)
      this.colors.push(r * light, g * light, b * light)
      p.fromBufferAttribute(normal, i).applyNormalMatrix(this.normal)
      this.normals.push(p.x, p.y, p.z)
    }
    const index = shape.index
    if (index) {
      for (let i = 0; i < index.count; i++) this.indices.push(base + index.getX(i))
    } else for (let i = 0; i < position.count; i++) this.indices.push(base + i)
  }

  box(color: number, x: number, y: number, z: number, w: number, h: number, d: number, rx = 0, rz = 0) {
    this.piece(cube, color, x, y, z, w, h, d, rx, rz)
  }

  attach(group: T.Group, glow = false) {
    if (!this.indices.length) return
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    geometry.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    geometry.setIndex(this.indices)
    const material = glow ? new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) :
      new T.MeshStandardMaterial({ vertexColors: true, metalness: .12, roughness: .71 })
    cutAway(material)
    const mesh = new T.Mesh(geometry, material)
    mesh.receiveShadow = mesh.castShadow = !glow
    group.add(mesh)
  }
}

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

function beacon(s: Surface, light: Surface, rank: number) {
  const x = 1.029
  s.box(beam, x, 3.299, 0, .757, .359, .748)
  s.box(tile, x, 3.514, 0, .83, .109, .823)
  for (const dx of [-.281, .281])
    for (const dz of [-.281, .281])
      s.box(oak, x + dx, 3.803, dz, .072, .591, .073)
  s.box(fir, x, 4.097, 0, .69, .076, .693)
  if (rank < 2) return
  light.piece(post, 0xffbc47, x, 3.818, 0, .495, .478, .494)
  for (const y of [3.59, 3.823, 4.045]) s.piece(post, bronze, x, y, 0, .546, .036, .542)
  if (rank < 3) return
  s.box(gold, x, 4.143, 0, .93, .052, .93)
  s.piece(cone, tile, x, 4.334, 0, 1.111, .366, 1.111)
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

export function syncHomestead(cabin?: T.Object3D, home?: Homestead) {
  if (!cabin) return
  const old = cabin.children.find(child => child.name === fittings)
  const ranks = home?.ranks
  const key = ranks ? ranks.oven + 10 * ranks.garden + 100 * ranks.loft + 1000 * ranks.beacon : 0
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
  if (ranks.beacon) beacon(s, light, ranks.beacon)
  s.attach(group)
  light.attach(group, true)
  cabin.add(group)
}
