import * as T from 'three'
import { lamp } from './lanterns.ts'
import { unitStone, type Dress } from './nature.ts'
import { afterTargets, sectorRoad } from './afterRoutes.ts'
import type { SurveyCover } from './world.ts'

export const { PI, sin, cos } = Math
export const turn = 2 * PI
export const sides = [-1, 1] as const
export const iron = 0x303d45,
  pitch = 0x172025,
  brass = 0xc98d45,
  gold = 0xf2bc6a,
  bone = 0xe9d8b8
export const tar = 0x463025,
  oak = 0x815338,
  rope = 0xc49561,
  copper = 0x4c958c,
  ruby = 0xab3730

/** A casting with caught edges. The large flats and twelve bevels have
 * separate normals, with the bottom face a little darker in its seat. */
function casting() {
  const pos: number[] = []
  const a = 0.427,
    b = 0.5
  const corner = (x: number, y: number, z: number) => [x, y, z]
  const order = (i: number, x: number, y: number, z: number) => (i === 0 ? [x, y, z] : i === 1 ? [z, x, y] : [y, z, x])
  function face(p: number[], q: number[], r: number[], s?: number[]) {
    pos.push(...p, ...q, ...r)
    if (s) pos.push(...p, ...r, ...s)
  }
  for (const i of [0, 1, 2])
    for (const u of sides) {
      face(order(i, -u * a, -a, u * b), order(i, u * a, -a, u * b), order(i, u * a, a, u * b), order(i, -u * a, a, u * b))
      for (const v of sides) {
        const t = -u * v * a
        face(order(i, t, v * a, u * b), order(i, -t, v * a, u * b), order(i, -t, v * b, u * a), order(i, t, v * b, u * a))
      }
    }
  for (const u of sides)
    for (const v of sides)
      for (const w of sides) {
        const p = corner(u * b, v * a, w * a),
          q = corner(u * a, v * b, w * a),
          r = corner(u * a, v * a, w * b)
        if (u * v * w > 0) face(p, q, r)
        else face(p, r, q)
      }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.computeVertexNormals()
  return geo
}

/** A strip of moving water frozen into low wavelets. Only its broken
 * highlights move, keeping the surface opaque and writing depth once. */
function water() {
  const g = new T.PlaneGeometry(1, 1, 6, 12).rotateX(-PI / 2)
  const p = g.attributes.position,
    rgb: number[] = []
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i)
    const w = sin(34 * z + 4 * x) * 0.28 + sin(9 * z - 7 * x) * 0.16
    p.setY(i, w)
    const r = 0.61 + 0.55 * w + 0.19 * cos(11 * x + 3 * z)
    rgb.push(r * 0.96, r, r + 0.08)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  g.computeVertexNormals()
  return g
}

/** Tall folded velvet with a scalloped edge. */
function velvet() {
  const g = new T.PlaneGeometry(1, 1, 20, 3)
  const p = g.attributes.position,
    rgb: number[] = []
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      w = cos(x * turn * 5)
    p.setXYZ(i, x, y + 0.027 * (0.5 - y) * w, 0.21 * w + 0.1 * sin(6 * x + 2 * y))
    const b = 0.68 + 0.23 * w + 0.09 * sin(y * 5)
    rgb.push(b, b, b)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  g.computeVertexNormals()
  return g
}

const prototypes = {
  block: () => new T.BoxGeometry(),
  timber: () => new T.BoxGeometry(),
  metal: () => new T.BoxGeometry(),
  cast: casting,
  slab: () => unitStone(591, 1, 0.53, 0.78, { round: 0.23, steps: 2, cuts: 4, bite: 0.065 }),
  rock: () => unitStone(632, 1, 0.81, 0.94, { round: 0.6, steps: 3, cuts: 8, bite: 0.23 }),
  stela: () => unitStone(732, 0.38, 1, 0.22, { round: 0.39, steps: 6, cuts: 8, bite: 0.11 }),
  column: () => new T.CylinderGeometry(0.5, 0.5, 1, 14),
  drum: () => new T.CylinderGeometry(0.5, 0.5, 1, 16),
  wood: () => new T.CylinderGeometry(0.43, 0.5, 1, 8),
  pipe: () => new T.CylinderGeometry(0.5, 0.5, 1, 7),
  ring: () => new T.TorusGeometry(0.476, 0.024, 5, 28),
  taper: () => new T.CylinderGeometry(0.24, 0.5, 1, 10),
  basalt: () => new T.CylinderGeometry(0.479, 0.5, 1, 6),
  cone: () => new T.ConeGeometry(0.5, 1, 10),
  ball: () => new T.IcosahedronGeometry(0.5, 1),
  bud: () => new T.IcosahedronGeometry(0.5, 0),
  light: () => new T.BoxGeometry(),
  lens: () => new T.IcosahedronGeometry(0.5, 1),
  water,
  velvet,
}

// Small multi-coloured details share one physical sheet, including
// the stripes woven into the sail and the split tips of palm fronds.
type Vertex = [number, number, number]
type Face = (tone: number, a: Vertex, b: Vertex, c: Vertex, d?: Vertex) => void
export function facets(draw: (face: Face) => void) {
  const pos: number[] = [],
    rgb: number[] = [],
    tint = new T.Color()
  draw((tone, a, b, c, d) => {
    tint.setHex(tone)
    pos.push(...a, ...b, ...c)
    if (d) pos.push(...a, ...c, ...d)
    for (let i = 0; i < (d ? 6 : 3); i++) rgb.push(tint.r, tint.g, tint.b)
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  g.computeVertexNormals()
  return g
}

type Shape = keyof typeof prototypes
type Finish = 'light' | 'wood' | 'stone' | 'steel' | 'water' | 'cloth' | 'smooth'
type Pattern = { geometry: () => T.BufferGeometry; finish: Finish }
type Batch = Pattern & { pieces: T.Matrix4[]; colors: number[] }
function finish(name: Shape): Finish {
  switch (name) {
    case 'timber':
    case 'wood':
      return 'wood'
    case 'pipe':
    case 'drum':
    case 'cast':
    case 'metal':
    case 'ring':
      return 'steel'
    case 'light':
    case 'lens':
      return 'light'
    case 'water':
      return 'water'
    case 'velvet':
      return 'cloth'
    case 'bud':
    case 'ball':
    case 'cone':
      return 'smooth'
    default:
      return 'stone'
  }
}

function surface(kind: Finish, fixed: boolean) {
  if (kind === 'light') return new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: kind === 'steel' ? 0.34 : kind === 'water' ? 0.18 : 0.01,
    roughness: kind === 'steel' ? 0.43 : kind === 'water' ? 0.22 : 0.86,
    side: kind === 'cloth' ? T.DoubleSide : T.FrontSide,
  })
  // World clips first, then wraps its shared world-space detail map.
  if (fixed && (kind === 'stone' || kind === 'wood'))
    mat.userData.wears = {
      map: kind === 'stone' ? 'rock' : 'bark',
      span: kind === 'stone' ? 2.8 : 2.1,
      settles: kind === 'stone',
      grain: kind === 'stone' ? 0.97 : 0.61,
      relief: kind === 'stone' ? 0.92 : 0.49,
    } satisfies Dress
  return mat
}

/** Use the same shaded instanced program for every stone, beam and
 * spindle. The tint supplied by the mesh is multiplied by its own colour. */
function shade(g: T.BufferGeometry, kind: Finish) {
  if (g.attributes.color) return
  const p = g.attributes.position,
    rgb = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const level = Math.min(1, Math.max(0, p.getY(i) + 0.5))
    const foot = kind === 'light' ? 1 : 0.71 + 0.29 * level
    const tone = kind === 'wood' ? 0.89 + 0.11 * cos(5.2 * p.getX(i) + 3.6 * p.getZ(i)) : 1
    rgb[i * 3] = rgb[i * 3 + 1] = rgb[i * 3 + 2] = foot * tone
  }
  g.setAttribute('color', new T.BufferAttribute(rgb, 3))
}

type Frame = (body: T.Group, seconds: number) => void
type Animation = { body: T.Group; step: Frame }
const up = new T.Vector3(0, 1, 0)

/** Place parts in local axes, but flatten all the fixed work into
 * world-coordinate instance banks. GroundWindow can then trim each bank
 * to the camera. Only the few parts on axles retain a transform. */
export class Mason {
  private bank = new Map<string, Batch>()
  private groups = new T.Group()
  private base = new T.Matrix4()
  private piece = new T.Object3D()
  private shaft = new T.Vector3()
  private animations: Animation[]
  private fixed: boolean

  constructor(animations: Animation[], fixed: boolean) {
    this.animations = animations
    this.fixed = fixed
  }
  private draw(name: string, color: number, pattern?: Pattern) {
    let batch = this.bank.get(name)
    if (!batch) {
      const shape = name as Shape
      const { geometry, finish: skin } = pattern ?? { geometry: prototypes[shape], finish: finish(shape) }
      this.bank.set(name, (batch = { geometry, finish: skin, pieces: [], colors: [] }))
    }
    this.piece.updateMatrix()
    batch.pieces.push(new T.Matrix4().multiplyMatrices(this.base, this.piece.matrix))
    batch.colors.push(color)
  }
  /** yaw about Y, roll in the XY plane, pitch about X. Coordinates in metres. */
  add(
    name: Shape,
    color: number,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    depth: number,
    yaw = 0,
    roll = 0,
    pitch = 0,
  ) {
    const p = this.piece
    p.position.set(x, y, z)
    p.rotation.set(pitch, yaw, roll, 'YXZ')
    p.scale.set(width, height, depth)
    this.draw(name, color)
  }
  model(
    name: string,
    geometry: () => T.BufferGeometry,
    skin: Finish,
    color: number,
    x: number,
    y: number,
    z: number,
    w = 1,
    h = 1,
    d = 1,
    yaw = 0,
    roll = 0,
    pitch = 0,
  ) {
    const p = this.piece
    p.position.set(x, y, z)
    p.rotation.set(pitch, yaw, roll, 'YXZ')
    p.scale.set(w, h, d)
    this.draw(name, color, { geometry, finish: skin })
  }
  bar(
    name: Shape,
    color: number,
    x: number,
    y: number,
    z: number,
    u: number,
    v: number,
    w: number,
    width: number,
    depth = width,
  ) {
    const p = this.piece
    p.position.set((x + u) * 0.5, (y + v) * 0.5, (z + w) * 0.5)
    p.scale.set(width, Math.hypot(u - x, v - y, w - z), depth)
    p.quaternion.setFromUnitVectors(up, this.shaft.set(u - x, v - y, w - z).normalize())
    this.draw(name, color)
  }
  arc(name: Shape, color: number, x: number, z: number, a: number, r: number, y: number, w: number, h: number, d: number) {
    this.add(name, color, x + r * sin(a), y, z + r * cos(a), w, h, d, a)
  }
  scope(x: number, y: number, z: number, yaw: number, draw: (p: Mason) => void, roll = 0, pitch = 0, width = 1, depth = 1) {
    const old = this.base,
      p = this.piece
    p.position.set(x, y, z)
    p.rotation.set(pitch, yaw, roll, 'YXZ')
    p.scale.set(width, 1, depth)
    p.updateMatrix()
    this.base = new T.Matrix4().multiplyMatrices(old, p.matrix)
    draw(this)
    this.base = old
  }
  /** Set a mechanism on the forward part of its existing foundation.
   * This transform is baked once, keeping the moving parts on their axles. */
  mount(z: number, scale: number, draw: (p: Mason) => void) {
    const old = this.base
    this.base = new T.Matrix4().makeScale(scale, scale, scale).setPosition(0, 0, z).premultiply(old)
    draw(this)
    this.base = old
  }
  lamp(color: number, x: number, y: number, z: number, power = 20, reach = 7) {
    const light = lamp(color, power, reach)
    light.position.set(x, y, z).applyMatrix4(this.base)
    this.groups.add(light)
  }
  motion(name: string, x: number, y: number, z: number, draw: (p: Mason) => void, step: Frame) {
    const parts = new Mason(this.animations, false)
    draw(parts)
    const group = parts.build()
    group.name = name
    const mount = new T.Group()
    mount.matrixAutoUpdate = false
    mount.matrix.makeTranslation(x, y, z).premultiply(this.base)
    mount.add(group)
    this.groups.add(mount)
    this.animations.push({ body: group, step })
  }
  build() {
    const tint = new T.Color()
    for (const [name, batch] of this.bank) {
      const g = batch.geometry(),
        f = batch.finish
      shade(g, f)
      const mesh = new T.InstancedMesh(g, surface(f, this.fixed), batch.pieces.length)
      mesh.name = name
      mesh.castShadow = f !== 'light' && f !== 'water'
      mesh.receiveShadow = f !== 'light'
      for (let i = 0; i < batch.pieces.length; i++) {
        mesh.setMatrixAt(i, batch.pieces[i])
        mesh.setColorAt(i, tint.setHex(batch.colors[i]))
      }
      this.groups.add(mesh)
    }
    this.bank.clear()
    return this.groups
  }
}

type Box = { x: number; z: number; w: number; d: number; c: number; s: number }
type Point = { x: number; y: number }
/** An oriented plot respects walking lanes even where a road crosses a corner. */
function circle(b: Box, x: number, z: number, r: number) {
  const dx = x - b.x,
    dz = z - b.z
  const u = Math.max(0, Math.abs(b.c * dx - b.s * dz) - b.w)
  const v = Math.max(0, Math.abs(b.c * dz + b.s * dx) - b.d)
  return u * u + v * v <= r * r
}
function crosses(b: Box, a: Point, end: Point) {
  const w = b.w + 1.5,
    d = b.d + 1.5
  const ax = a.x - b.x,
    az = a.y - b.z,
    ex = end.x - b.x,
    ez = end.y - b.z
  const u = b.c * ax - b.s * az,
    v = b.c * az + b.s * ax
  const x = b.c * ex - b.s * ez,
    z = b.c * ez + b.s * ex
  if (Math.min(u, x) > w || Math.max(u, x) < -w || Math.min(v, z) > d || Math.max(v, z) < -d) return false
  return Math.abs(u * z - v * x) <= Math.abs(x - u) * d + Math.abs(z - v) * w
}

function vacant(plots: Box[]) {
  return (x: number, z: number, room: number) => {
    for (const b of plots) if (circle(b, x, z, room)) return false
    return true
  }
}

// A small engraved plan for each building. Survey the actual vertices at
// two heights, retaining only the twelve farthest points around its outline.
// This runs once, on opening the big map. The original, untrimmed source
// bank also describes the buildings outside the current camera window.
function impression(group: T.Group, plots: Box[], seat?: Box) {
  let plans: SurveyCover[] | undefined
  return (source: (piece: T.Object3D) => T.Object3D) => {
    if (plans) return plans
    const rays = Array.from({ length: 12 }, (_, i) => [cos((i * turn) / 12), sin((i * turn) / 12)])
    const contour = () => ({ dots: [] as number[], span: rays.map(() => -Infinity) })
    const floor = plots.map(contour),
      roof = plots.map(contour)
    function mark(line: ReturnType<typeof contour>, x: number, z: number) {
      for (let i = 0; i < rays.length; i++) {
        const d = rays[i][0] * x + rays[i][1] * z
        if (d <= line.span[i]) continue
        line.span[i] = d
        line.dots[2 * i] = x
        line.dots[2 * i + 1] = z
      }
    }
    const at = new T.Vector3(),
      seatMatrix = new T.Matrix4()
    for (const child of group.children) {
      const mesh = source(child)
      if (!(mesh instanceof T.InstancedMesh) || !child.castShadow) continue
      const points = mesh.geometry.getAttribute('position')
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, seatMatrix)
        const m = seatMatrix.elements
        if (m[13] < 0) continue
        const n = plots.findIndex(b => circle(b, m[12], m[14], 0))
        if (n < 0 || plots[n] === seat) continue
        for (let j = 0; j < points.count; j++) {
          at.fromBufferAttribute(points, j).applyMatrix4(seatMatrix)
          if (at.y < 0.14) continue
          mark(floor[n], at.x, at.z)
          if (at.y > 1.45) mark(roof[n], at.x, at.z)
        }
      }
    }
    plans = plots.map((b, n) => ({
      kind: 'site',
      x: b.x,
      z: b.z,
      radius: Math.hypot(b.w, b.d),
      outline: floor[n].dots,
      crest: roof[n].dots,
      landmark: b === seat,
    }))
    return plans
  }
}

export class Survey {
  readonly index: number
  readonly phase: number
  readonly radius: number
  readonly goals: Point[]
  readonly way: Point[]
  private plots: Box[] = []
  private seat?: Box
  readonly open = vacant(this.plots)
  private moving: Animation[] = []
  readonly p = new Mason(this.moving, true)
  private state: number
  constructor(index: number, phase: number, radius: number, seed: number) {
    this.index = index
    this.phase = phase
    this.radius = radius
    this.goals = afterTargets(index)
    this.way = sectorRoad(this.goals, phase)
    this.state = (seed ^ (index * 401 + phase * 743)) >>> 0
  }
  random() {
    this.state = (Math.imul(this.state, 1664525) + 1013904223) >>> 0
    return this.state / 4294967296
  }
  private clear(b: Box) {
    const halfX = b.w * Math.abs(b.c) + b.d * Math.abs(b.s)
    const halfZ = b.d * Math.abs(b.c) + b.w * Math.abs(b.s)
    if (Math.abs(b.x) < halfX + 1.35 || Math.abs(b.z) < halfZ + 1.35 || circle(b, 0, 0, 6.1)) return false
    for (const point of this.goals) if (circle(b, point.x, point.y, this.index >= 16 ? 4.23 : 4.145)) return false
    for (let i = 1; i < this.way.length; i++) if (crosses(b, this.way[i - 1], this.way[i])) return false
    for (const other of this.plots) if (circle(other, b.x, b.z, Math.hypot(b.w, b.d) + 0.28)) return false
    return true
  }
  /** Width and depth of the full footprint. Search around the preferred
   * seat so the field honours the survey even after a route is edited. */
  plot(x: number, z: number, width: number, depth: number, yaw: number, build: (p: Mason) => void, search = 0) {
    const b: Box = { x, z, w: width * 0.5, d: depth * 0.5, c: cos(yaw), s: sin(yaw) }
    for (let i = 0; i <= search * search * 6; i++) {
      if (this.clear(b)) {
        this.plots.push(b)
        this.p.scope(b.x, 0, b.z, yaw, build)
        return true
      }
      const r = Math.sqrt((i + 1) / 6)
      b.x = x + sin(i * 2.39996323) * r
      b.z = z + cos(i * 2.39996323) * r
    }
    return false
  }
  /** Principal part of the site looks south onto the current objective. */
  head(width: number, depth: number, build: (p: Mason) => void, yaw = 0) {
    const { x, y } = this.way[1]
    if (this.plot(x, y - 4.25 - depth * 0.5, width, depth, yaw, build, 20)) this.seat = this.plots.at(-1)
  }
  /** A smaller counterpart in view on arrival, on the side away from the destination. */
  entrance(width: number, depth: number, build: (p: Mason) => void, yaw = 0) {
    const { x, y } = this.way[0]
    const side = this.way[1].x > x ? -1 : 1
    const halfX = (width * Math.abs(cos(yaw)) + depth * Math.abs(sin(yaw))) * 0.5
    const halfZ = (depth * Math.abs(cos(yaw)) + width * Math.abs(sin(yaw))) * 0.5
    const centre = this.phase === 1
    this.plot(x + side * (centre ? 1.38 + halfX : 0.95), y - (centre ? 6.04 : 4.3) - halfZ, width, depth, yaw, build, 14)
  }
  /** Outlying ruins. Sit them between the paths, with no solid piece
   * on a seal, a sightline through the centre or a straight approach. */
  scatter(count: number, width: number, depth: number, build: (p: Mason, i: number) => void) {
    for (let i = 0; i < count; i++) {
      const t = (turn * (i + 0.22)) / count,
        r = this.radius * (0.45 + 0.42 * this.random())
      this.plot(sin(t) * r, cos(t) * r, width, depth, PI + t + 0.42 * (this.random() - 0.5), p => build(p, i), 3)
    }
  }
  /** Follow each leg of the actual journey. Local +z runs along it.
   * Where the two approach paths meet at an acute angle the curbs move
   * outwards and the tread narrows, keeping the paving from overlapping. */
  path(step: number, build: (p: Mason, i: number, along: number, outbound: boolean) => void) {
    let serial = 0,
      tangent = Infinity,
      side = 0
    if (this.way.length === 3) {
      const [a, b, c] = this.way,
        u = a.x - b.x,
        v = a.y - b.y,
        x = c.x - b.x,
        z = c.y - b.y
      const dot = (u * x + v * z) / (Math.hypot(u, v) * Math.hypot(x, z))
      tangent = Math.sqrt(Math.max(0, 1 - dot) / (1 + dot))
      side = Math.sign(v * x - u * z)
    }
    for (let j = 1; j < this.way.length; j++) {
      const a = this.way[j - 1],
        b = this.way[j],
        dx = b.x - a.x,
        dz = b.y - a.y
      const length = Math.hypot(dx, dz),
        yaw = Math.atan2(dx, dz)
      // Preserve the established row count, including its seeded scatter.
      // Fit the tread edges to the landing lip. Let the road continue
      // through the crossing lamps. Over water the last rows flare into
      // a short landing which supports both lamps, including skew arrivals.
      const count = Math.floor(length / step)
      const rows = count - Math.ceil((1.6 * count) / length - 0.5) - Math.ceil((2.17 * count) / length - 0.5)
      if (rows < 1) continue
      const quay = j === 2 && (this.index >= 16 || (this.phase === 1 && (this.index === 2 || this.index === 4)))
      // Allow for the narrower stepped jetty, the polar runway marks
      // and the oblique theatre steps. All distances are in metres.
      const theatre = this.index === 4 && this.phase === 2
      const broad = this.phase === 3 && (this.index === 7 || this.index === 3)
      const seat = broad ? 2.98 : this.index === 7 ? 1.831 : this.index === 6 ? 2.162 : theatre ? 2.315 : 1.942
      const start = j === 1 ? 1.487 : seat
      const finish = j === 1 ? seat : quay ? -2.662 : -0.472
      const stride = (length - start - finish) / rows
      for (let i = 0; i < rows; i++) {
        const at = start + (i + 0.5) * stride
        const t = at / length
        const reach = j === 1 ? length - at : at
        const gap = Math.min(1.955, Math.max(0, reach - stride * 0.53) * tangent)
        const shift = side * (1.955 - gap) * 0.64
        const width = Math.min(1, (gap + Math.abs(shift)) / 1.955)
        const flare = quay ? 2.18 - 1.18 * T.MathUtils.smoothstep(length - at, 2.4, 6.7) : 1
        this.p.scope(
          a.x + dx * t + cos(yaw) * shift,
          i === 0 || (j === 1 && i === rows - 1) ? -0.007 : 0,
          a.y + dz * t - sin(yaw) * shift,
          yaw,
          p => build(p, serial++, t, j === 2),
          0,
          0,
          width * flare,
          (stride * count) / length,
        )
      }
    }
  }
  border(kind: 'slab' | 'timber' | 'block' | 'basalt' | 'metal', stone: number, marker: number) {
    const n = Math.round((this.radius * turn) / 2.1),
      w = (turn * this.radius) / n
    for (let i = 0; i < n; i++) {
      const a = (turn * i) / n
      this.p.arc(kind, stone, 0, 0, a, this.radius + 0.24, 0, w * 0.974, 0.17 + 0.061 * cos(i * 3), 0.52)
      if (i % 2 === 0) this.p.arc('light', marker, 0, 0, a, this.radius + 0.24, 0.122, 0.47, 0.03, 0.095)
    }
  }
  /** Darken just the soil under each footprint. The corners track
   * the rotation of the building, the penumbra fades into the road. */
  shade(ground: T.PlaneGeometry) {
    const { color, position } = ground.attributes
    const { width, height, widthSegments: nx, heightSegments: nz } = ground.parameters
    for (const b of this.plots) {
      const radius = Math.hypot(b.w, b.d) + 1.2
      const x0 = Math.max(0, Math.floor(nx * (0.5 + (b.x - radius) / width)))
      const x1 = Math.min(nx, Math.ceil(nx * (0.5 + (b.x + radius) / width)))
      const z0 = Math.max(0, Math.floor(nz * (0.5 + (b.z - radius) / height)))
      const z1 = Math.min(nz, Math.ceil(nz * (0.5 + (b.z + radius) / height)))
      for (let j = z0; j <= z1; j++)
        for (let i = x0; i <= x1; i++) {
          const k = j * (nx + 1) + i,
            x = position.getX(k) - b.x,
            z = position.getZ(k) - b.z
          const u = (b.c * x - b.s * z) / (b.w + 1.2),
            v = (b.c * z + b.s * x) / (b.d + 1.2)
          const shade = 1 - 0.57 * Math.max(0, 1 - u * u - v * v)
          color.setXYZ(k, color.getX(k) * shade, color.getY(k) * shade, color.getZ(k) * shade)
        }
    }
  }
  build() {
    const group = this.p.build(),
      moving = this.moving
    group.name = 'landmarks'
    group.userData.afterworld = this.index
    group.userData.phase = this.phase
    group.userData.afterworldOpen = this.open
    group.userData.afterworldSites = impression(group, this.plots, this.seat)
    function animate(seconds: number) {
      for (const { body, step } of moving) step(body, seconds)
    }
    animate(0)
    return { group, animate }
  }
}
