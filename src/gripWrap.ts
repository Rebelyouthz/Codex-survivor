import * as THREE from 'three'
import { mountKnocks, type HeldPart, type Mounting } from './mount.ts'

// Red Knot runs along +Y. Its accessory socket runs along +Z and is 88%
// of the original size. The silk stops against the two brass collars.
const low = -.207, high = .083
const socket = (height: number) => (height + .085) / .88
const tau = Math.PI * 2
const knocks = mountKnocks('wrap')
const contact = knocks[0][0]
const turns = knocks.length - 1, samples = 16, steps = turns * samples
const silk = new THREE.MeshStandardMaterial({
  vertexColors: true, roughness: .58, metalness: .09, side: THREE.DoubleSide,
})

/** Consecutive cross-sections of a ribbon. One indexed surface per object. */
class Ribbon {
  xyz: number[] = []
  rgb: number[] = []
  indices: number[] = []
  tint = new THREE.Color()

  point(x: number, y: number, z: number, color: number) {
    this.xyz.push(x, y, z)
    this.tint.setHex(color)
    this.rgb.push(this.tint.r, this.tint.g, this.tint.b)
  }

  get start() { return this.xyz.length / 3 }

  sew(a: number, b: number, width: number) {
    for (let j = 1; j < width; j++, a++, b++) this.indices.push(a, b, a + 1, a + 1, b, b + 1)
  }

  geometry() {
    const geo = new THREE.BufferGeometry()
    geo.setIndex(this.indices)
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.xyz, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.rgb, 3))
    geo.computeVertexNormals()
    return geo
  }
}

// Alternating overhand turns, a narrow gilt selvage, and a flash of old
// brass in each opening. Write the indices in the order the knots are tied.
function braid() {
  const mesh = new Ribbon()
  const ends = [0]
  let last = -1
  const lip = (h: number, lift: number, color: number) => {
    const row = mesh.start
    for (let i = 0; i <= samples; i++) {
      const a = i * tau / samples
      mesh.point((.0444 + lift) * Math.cos(a) / .88, (.0344 + lift) * Math.sin(a) / .88, socket(h), color)
    }
    if (last >= 0) mesh.sew(last, row, samples + 1)
    last = row
  }
  lip(low, -.001, 0x321321)
  lip(low + .003, .003, 0x8c2630)
  lip(low + .005, .003, 0xffc36b)
  lip(low + .008, .001, 0x8a3026)
  lip(low + .012, 0, 0x241423)
  const from = low + .01, length = high - low - .02
  const prev = [0, 0]
  const cord = [
    // Offset, folded thickness, lit and shaded faces of the same silk.
    [-.011, -.0009, 0x3e1019, 0x260d1c],
    [-.009,  .0012, 0xb8642f, 0x92371e],
    [-.007,  .0017, 0xffda88, 0xf8b257],
    [-.005,  .0015, 0xc52c26, 0x6d1521],
    [ .006,  .0012, 0xed3c28, 0xc5352a],
    [ .011, -.0009, 0x501220, 0x330f1c],
  ]
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI + tau * i / samples
    // Fold more steeply at each crossing, and tuck the cut ends into the collars.
    const tuck = 1 - THREE.MathUtils.smoothstep(Math.min(i, steps - i), 0, 3)
    const z = from + length * (i / steps + .4 * Math.sin(2 * a) / (tau * turns))
    if (i && i % (samples / 2) === 0) lip(z, 0, 0x1d192c)
    if (i % samples === samples / 2) for (const sign of [-1, 1]) {
      const tip = mesh.start
      for (let j = 0; j < 4; j++) {
        const angle = j * Math.PI / 2
        mesh.point(sign * .0448 / .88, .008 * Math.cos(angle), socket(z + .01 * Math.sin(angle)), 0xc2763b)
      }
      mesh.point(sign * .046 / .88, 0, socket(z), 0xffedb5)
      for (let j = 0; j < 4; j++) mesh.indices.push(tip + j, tip + ((j + 1) % 4), tip + 4)
    }
    for (let hand = 0; hand < 2; hand++) {
      const sign = hand ? -1 : 1
      const lift = .0033 * THREE.MathUtils.smoothstep(sign * Math.sin(a / 2 + Math.PI / 4), -.45, .45)
      const row = mesh.start
      for (const [offset, fold, bright, dark] of cord) {
        const r = .045 + fold + lift * (1 - .9 * tuck)
        const height = z + offset * (1 - .28 * tuck)
        mesh.point(r * Math.cos(a) / .88, sign * (r - .01) * Math.sin(a) / .88, socket(height), hand ? dark : bright)
      }
      if (i) mesh.sew(prev[hand], row, cord.length)
      prev[hand] = row
    }
    if (i) ends.push(mesh.indices.length)
  }
  lip(high - .008, .001, 0x992d21)
  lip(high - .005, .003, 0xffc36b)
  lip(high - .003, .003, 0x8c2630)
  lip(high, -.001, 0x35161b)
  ends[steps] = mesh.indices.length
  return { geometry: mesh.geometry(), ends }
}

let woven: ReturnType<typeof braid> | undefined
export function gripWrap() {
  const band = new THREE.Mesh((woven ??= braid()).geometry, silk)
  band.name = 'Red Knot silk'
  return band
}

// A rolled strip viewed end-on. The loose end twists from the spool to
// lie flat on the grip. Only the bench owns a spool.
function reel() {
  const ribbon = new Ribbon()
  for (let i = 0; i <= 80; i++) {
    const a = i * tau / 16 - Math.PI / 2
    const row = ribbon.start
    for (const [x, r, tone] of [[-.016, 0, 0x541522], [-.017, .004, 0xd84028], [-.016, .007, 0xffc56a],
      [.016, .007, 0xa32127], [.017, .004, 0xe96631], [.016, 0, 0x541522]]) {
      const radius = .012 + .00046 * i + r
      ribbon.point(x, radius * Math.sin(a), radius * Math.cos(a), tone)
    }
    if (i) ribbon.sew(row - 6, row, 6)
  }
  const roll = new THREE.Mesh(ribbon.geometry(), silk)
  const end = new Ribbon()
  for (let i = 0; i <= 10; i++) {
    const t = i / 10
    const twist = .39 + 1.03 * Math.sin(Math.PI * t)
    const row = end.start
    for (const [w, tone] of [[-.016, 0x680e21], [-.012, 0xffc059], [0, 0xcc2927], [.016, 0x881827]]) {
      end.point(w * Math.cos(twist), -.045 - .024 * t - .009 * Math.sin(tau * t) + w * Math.sin(twist), -.008 - .1 * t, tone)
    }
    if (i) end.sew(row - 4, row, 4)
  }
  const spool = new THREE.Group()
  spool.name = 'Silk reel'
  spool.add(roll, new THREE.Mesh(end.geometry(), silk))
  return spool
}

// Tighten each overhand turn on the corresponding sound cue.
function progress(t: number) {
  for (let i = 0; i < turns; i++) {
    const start = knocks[i][0], next = knocks[i + 1][0]
    if (t < next) return (i + THREE.MathUtils.smoothstep(t, start, next)) / turns
  }
  return 1
}

/** The combat prop, the wardrobe and the moving bench can all be visible
 * at once. Only the bench copy gets a private draw range. */
export class GripWinder {
  readonly spool = reel()
  readonly cloth = new THREE.BufferGeometry()
  private readonly weave = woven ??= braid()
  constructor() {
    // Share immutable index and vertex buffers, isolate the reveal cursor.
    const { geometry } = this.weave
    this.cloth.setIndex(geometry.index)
    for (const key of ['position', 'color', 'normal']) this.cloth.setAttribute(key, geometry.getAttribute(key))
  }

  pose(out: Mounting, how: 'mount' | 'leave' | 'hover' | 'fly', t: number, from?: HeldPart) {
    const held = how === 'hover' || how === 'mount' && t < contact
    const approach = how === 'hover' ? 0 : how === 'mount' ? THREE.MathUtils.smoothstep(t, 0, contact) : 1
    const laid = how === 'leave' ? 1 - THREE.MathUtils.smoothstep(t, 0, .8)
      : held ? 0 : how === 'fly' ? 1 : progress(t)
    if (how === 'hover') out.y = Math.min(out.y, .225)
    else {
      out.y = out.z = 0
      out.size = 1
      if (held) {
        out.y = Math.min(from?.y || .16, .225) * (1 - approach)
        out.size = THREE.MathUtils.lerp(from?.size ?? 1, 1, approach)
      }
    }
    this.cloth.setDrawRange(0, this.weave.ends[Math.floor(laid * steps)])
    this.spool.visible = laid < 1 && (how !== 'leave' || t < 1)
    if (!this.spool.visible) return
    const radius = Math.sqrt(1 - laid)
    const peel = how === 'leave' ? THREE.MathUtils.smoothstep(t, .8, 1) : 0
    const front = socket(low + .008 + laid * (high - low - .016) - .008 * Math.sin(Math.PI * laid))
    this.spool.position.set(-.008, (.04 + .069 * radius) * approach + peel * .18,
      THREE.MathUtils.lerp(.056, front + .108 * radius, approach))
    this.spool.scale.setScalar(radius * (1 - peel))
    this.spool.children[0].rotation.x = tau * 4 * (1 - radius)
  }
}
