import * as THREE from 'three'

/** Threads across and down, sleeves apart. The drawn cloth has twice as many. */
const W = 9
const H = 7
const PANEL = W * H
const SLEEVE = 5
const COUNT = PANEL + 2 * SLEEVE
const WIDE = 2 * W - 1
const LONG = 2 * H - 1
const LENGTH = 0.5
const SLEEVE_LENGTH = 0.33
/** How far round the waist the cloth reaches from the middle of her back, in radians. */
const REACH = 1.95
const STEP = 1 / 120
const PASSES = 4
// Pin distance and drag are properties of the weave, independent of the current pose.
const looseness = Float64Array.from({ length: COUNT }, (_, i) =>
  i >= PANEL ? ((i - PANEL) % SLEEVE) / (SLEEVE - 1) : Math.floor(i / W) / (H - 1),
)
const resistance = looseness.map((loose) => 0.018 + 0.05 * loose)
const GRAVITY = 9.8 * STEP * STEP

/** A limb the cloth lies against: two ends in the rig's own space and a radius. */
export interface Limb {
  from: THREE.Vector3
  to: THREE.Vector3
  radius: number
}

/** Threads woven over and under: madder red, with walnut and saffron lines and a dark hem. */
function weave() {
  const size = 96
  const data = new Uint8Array(size * size * 4)
  const ground = [168, 42, 32],
    dark = [58, 24, 30],
    line = [244, 168, 70]
  const band = (i: number) => {
    const t = i % 32
    return t < 9 ? 1 : t === 17 || t === 21 ? 2 : 0
  }
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const over = (x + y) % 2 ? band(x) : band(y)
      const c = over === 1 ? dark : over === 2 ? line : ground
      const worn = 0.86 + 0.14 * Math.sin(x * 12.9898 + y * 78.233 + Math.sin(x * y) * 3)
      const hem = y > 89 ? (y > 93 ? 0.55 : 1.3) : 1
      for (let k = 0; k < 3; k++) data[(y * size + x) * 4 + k] = Math.min(255, c[k] * worn * hem)
      data[(y * size + x) * 4 + 3] = 255
    }
  const map = new THREE.DataTexture(data, size, size)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}

/**
 * A shirt tied round her waist by its sleeves. Its threads live in the world and not on her, so
 * everything it does comes from three things: its weight, the air she runs through and the legs it
 * hangs against. When she runs it streams, when she stops it swings on past her and falls, and in
 * a roll it goes over with her. Fixed steps, no allocation, one drawing.
 */
export class Sash {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
  /** Height of the supporting surface in world space, just like the threads. */
  floorY = 0
  private readonly now = new Float32Array(COUNT * 3)
  private readonly was = new Float32Array(COUNT * 3)
  private readonly pinned = new Float32Array(COUNT * 3)
  private readonly pinsWere = new Float32Array(COUNT * 3)
  private readonly links: Uint16Array
  private readonly spans: Float32Array
  private readonly give: Float32Array
  private readonly ends = new Float32Array(8 * 6)
  private readonly segments = new Float64Array(8 * 4)
  private readonly radii = new Float32Array(8)
  private limbs = 0
  private readonly spot = new THREE.Vector3()
  private rest = 0
  private clock = 0
  private ready = false

  constructor() {
    const links: number[] = [],
      spans: number[] = [],
      give: number[] = []
    const across = (row: number) => ((2 * REACH * 0.19) / (W - 1)) * (1 + 0.16 * (row / (H - 1)))
    const down = LENGTH / (H - 1)
    const tie = (a: number, b: number, span: number, stiff: number) => {
      // Ties are sewn from the waist down. Only the first endpoint can be pinned.
      const fixed = a < W || (a >= PANEL && (a - PANEL) % SLEEVE === 0)
      links.push(a * 3, b * 3, +fixed)
      spans.push(span)
      give.push(stiff)
    }
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = y * W + x
        if (x + 1 < W && y) tie(i, i + 1, across(y), 0.9)
        if (y + 1 < H) tie(i, i + W, down, 1)
        if (x + 1 < W && y + 1 < H) {
          const slant = Math.hypot(across(y + 0.5), down)
          tie(i, i + W + 1, slant, 0.4)
          tie(i + 1, i + W, slant, 0.4)
        }
        // Every second thread: cloth bends, but it does not crumple like paper.
        if (x + 2 < W && y) tie(i, i + 2, 2 * across(y), 0.08)
        if (y + 2 < H) tie(i, i + 2 * W, 2 * down, 0.1)
      }
    for (let s = 0; s < 2; s++)
      for (let k = 0; k < SLEEVE - 1; k++) {
        const i = PANEL + s * SLEEVE + k
        tie(i, i + 1, SLEEVE_LENGTH / (SLEEVE - 1), 1)
        if (k + 2 < SLEEVE) tie(i, i + 2, (2 * SLEEVE_LENGTH) / (SLEEVE - 1), 0.12)
      }
    this.links = Uint16Array.from(links)
    this.spans = Float32Array.from(spans)
    this.give = Float32Array.from(give)

    const panel = WIDE * LONG
    const total = panel + 2 * SLEEVE * 2
    const geometry = new THREE.BufferGeometry()
    const uv = new Float32Array(total * 2)
    for (let y = 0; y < LONG; y++)
      for (let x = 0; x < WIDE; x++) {
        uv[(y * WIDE + x) * 2] = (x / (WIDE - 1)) * 2
        uv[(y * WIDE + x) * 2 + 1] = y / (LONG - 1)
      }
    const index: number[] = []
    for (let y = 0; y + 1 < LONG; y++)
      for (let x = 0; x + 1 < WIDE; x++) {
        const i = y * WIDE + x
        index.push(i, i + WIDE, i + 1, i + 1, i + WIDE, i + WIDE + 1)
      }
    for (let s = 0; s < 2; s++)
      for (let k = 0; k < SLEEVE; k++) {
        const i = panel + (s * SLEEVE + k) * 2
        uv.set([0.04, 0.3 + (0.7 * k) / (SLEEVE - 1), 0.26, 0.3 + (0.7 * k) / (SLEEVE - 1)], i * 2)
        if (k + 1 < SLEEVE) index.push(i, i + 2, i + 1, i + 1, i + 2, i + 3)
      }
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(total * 3), 3).setUsage(THREE.DynamicDrawUsage),
    )
    geometry.setAttribute(
      'normal',
      new THREE.BufferAttribute(new Float32Array(total * 3), 3).setUsage(THREE.DynamicDrawUsage),
    )
    geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
    geometry.setIndex(index)
    this.mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ map: weave(), roughness: 0.94, side: THREE.DoubleSide }),
    )
    this.mesh.name = 'sash'
    this.mesh.castShadow = true
    this.mesh.frustumCulled = false
    // Its points are already in the world.
    this.mesh.matrixAutoUpdate = this.mesh.matrixWorldAutoUpdate = false
  }

  dispose() {
    this.mesh.geometry.dispose()
    this.mesh.material.map?.dispose()
    this.mesh.material.dispose()
  }

  /** Where a thread's far end hangs from, for tests: the middle of the hem and of the waist. */
  hang(out: THREE.Vector3) {
    const a = (W >> 1) * 3,
      b = a + (H - 1) * W * 3
    return out.set(this.now[b] - this.now[a], this.now[b + 1] - this.now[a + 1], this.now[b + 2] - this.now[a + 2])
  }

  update(root: THREE.Matrix4, hips: THREE.Object3D, limbs: readonly Limb[], dt: number, time: number) {
    const { now, was, pinned, pinsWere, spot } = this
    pinsWere.set(pinned)
    for (let i = 0; i < W + 2; i++) {
      const at = i < W ? i : PANEL + (i - W) * SLEEVE
      if (i < W) {
        const a = REACH * ((2 * i) / (W - 1) - 1)
        spot.set(Math.sin(a) * 0.206, 0.082, -Math.cos(a) * 0.146 - 0.008)
      } else spot.set(i === W ? -0.024 : 0.03, 0.074, 0.168)
      spot.applyQuaternion(hips.quaternion).add(hips.position).applyMatrix4(root)
      pinned[at * 3] = spot.x
      pinned[at * 3 + 1] = spot.y
      pinned[at * 3 + 2] = spot.z
    }
    this.limbs = Math.min(8, limbs.length)
    for (let i = 0; i < this.limbs; i++) {
      spot
        .copy(limbs[i].from)
        .applyMatrix4(root)
        .toArray(this.ends, i * 6)
      spot
        .copy(limbs[i].to)
        .applyMatrix4(root)
        .toArray(this.ends, i * 6 + 3)
      // All four constraint passes see the same rounded, world-space limb endpoints.
      const e = i * 6,
        d = i * 4,
        { ends, segments } = this
      const x = ends[e + 3] - ends[e],
        y = ends[e + 4] - ends[e + 1],
        z = ends[e + 5] - ends[e + 2]
      segments[d] = x
      segments[d + 1] = y
      segments[d + 2] = z
      segments[d + 3] = x * x + y * y + z * z
      this.radii[i] = limbs[i].radius
    }
    const mid = (W >> 1) * 3
    const jump = Math.hypot(
      pinned[mid] - pinsWere[mid],
      pinned[mid + 1] - pinsWere[mid + 1],
      pinned[mid + 2] - pinsWere[mid + 2],
    )
    if (!this.ready || dt < 0 || dt > 0.25 || jump > 1.6) this.drape(root)
    else if (dt > 0) {
      this.rest = Math.min(this.rest + dt, 8 * STEP)
      const steps = Math.floor(this.rest / STEP)
      this.rest -= steps * STEP
      this.clock = time
      for (let n = 1; n <= steps; n++) this.step(n / steps)
      // The waist never lags the body, however the steps fall within the picture.
      this.pin(1)
    } else if (!jump) return
    else {
      // Moved while time stands still: carry the cloth along as it hangs.
      const dx = pinned[mid] - pinsWere[mid],
        dy = pinned[mid + 1] - pinsWere[mid + 1],
        dz = pinned[mid + 2] - pinsWere[mid + 2]
      for (let i = 0; i < COUNT * 3; i += 3) {
        now[i] += dx
        now[i + 1] += dy
        now[i + 2] += dz
        was[i] += dx
        was[i + 1] += dy
        was[i + 2] += dz
      }
      this.pin(1)
    }
    this.sew()
  }

  /** Hang it straight down: the first picture, and after a jump across the map. */
  private drape(root: THREE.Matrix4) {
    const { now, pinned } = this
    const e = root.elements
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const to = (y * W + x) * 3
        const out = 0.06 * (y / (H - 1)),
          a = REACH * ((2 * x) / (W - 1) - 1)
        const lx = Math.sin(a) * out,
          lz = -Math.cos(a) * out
        now[to] = pinned[x * 3] + e[0] * lx + e[8] * lz
        now[to + 1] = pinned[x * 3 + 1] - (LENGTH * y) / (H - 1)
        now[to + 2] = pinned[x * 3 + 2] + e[2] * lx + e[10] * lz
      }
    for (let s = 0; s < 2; s++)
      for (let k = 0; k < SLEEVE; k++) {
        const from = (PANEL + s * SLEEVE) * 3,
          to = from + k * 3
        now[to] = pinned[from]
        now[to + 1] = pinned[from + 1] - (SLEEVE_LENGTH * k) / (SLEEVE - 1)
        now[to + 2] = pinned[from + 2]
      }
    this.was.set(now)
    this.pinsWere.set(pinned)
    this.rest = 0
    this.ready = true
  }

  private pin(share: number) {
    const { now, was, pinned, pinsWere } = this
    for (let i = 0; i < W + 2; i++) {
      const at = (i < W ? i : PANEL + (i - W) * SLEEVE) * 3
      for (let k = at; k < at + 3; k++) was[k] = now[k] = pinsWere[k] + (pinned[k] - pinsWere[k]) * share
    }
  }

  private step(share: number) {
    const { now, was, links, spans, give } = this
    // A breeze that comes and goes, so that she never stands in dead air.
    const breath = Math.sin(this.clock * 0.9) * Math.sin(this.clock * 0.37 + 1)
    const gustX = 0.3 * breath * STEP,
      gustZ = 0.2 * breath * Math.cos(this.clock * 0.5) * STEP
    // Pinned threads are positioned explicitly below, including their velocity history.
    for (let i = W; i < COUNT; i++) {
      if (i === PANEL || i === PANEL + SLEEVE) continue
      const at = i * 3
      const loose = looseness[i],
        drag = resistance[i]
      let vx = now[at] - was[at],
        vy = now[at + 1] - was[at + 1],
        vz = now[at + 2] - was[at + 2]
      const wx = gustX - vx,
        wz = gustZ - vz
      const horizontal = wx * wx + wz * wz
      const wind = Math.sqrt(horizontal + vy * vy) / STEP
      // Ripples that run down the cloth, faster the harder it blows.
      const ripple = Math.sin(this.clock * (9 + 2.2 * wind) - loose * 6 + (i % W) * 0.9) * wind * loose * 0.0000105
      vx += wx * drag
      vz += wz * drag
      vy += -vy * drag * 0.7 - GRAVITY + wind * wind * loose * 0.0000062 + ripple
      const reach = Math.sqrt(horizontal) || 1
      was[at] = now[at]
      was[at + 1] = now[at + 1]
      was[at + 2] = now[at + 2]
      now[at] += vx * 0.996 + (-wz / reach) * ripple * 1.6
      now[at + 1] += vy * 0.996
      now[at + 2] += vz * 0.996 + (wx / reach) * ripple * 1.6
    }
    this.pin(share)
    for (let pass = 0; pass < PASSES; pass++) {
      for (let k = 0; k < spans.length; k++) {
        const a = links[k * 3],
          b = links[k * 3 + 1]
        const x = now[b] - now[a],
          y = now[b + 1] - now[a + 1],
          z = now[b + 2] - now[a + 2]
        const d = Math.sqrt(x * x + y * y + z * z) || 1e-6
        let fb = ((d - spans[k]) / d) * give[k]
        if (!links[k * 3 + 2]) {
          fb *= 0.5
          now[a] += x * fb
          now[a + 1] += y * fb
          now[a + 2] += z * fb
        }
        now[b] -= x * fb
        now[b + 1] -= y * fb
        now[b + 2] -= z * fb
      }
      this.touch()
    }
  }

  /** Push the threads out of her legs and off the ground, and let them drag a little where they rub. */
  private touch() {
    const { now, was, ends, radii, segments } = this
    // Threads are independent during contact. Sweep each capsule once, retaining
    // contact order for each thread and testing its corrected position each time.
    for (let l = 0; l < this.limbs; l++) {
      const e = l * 6,
        index = l * 4
      const ax = ends[e],
        ay = ends[e + 1],
        az = ends[e + 2]
      const bx = segments[index],
        by = segments[index + 1],
        bz = segments[index + 2]
      const r = radii[l],
        rr = r * r,
        lengthSq = segments[index + 3]
      const left = Math.min(0, bx) - r,
        right = Math.max(0, bx) + r
      const low = Math.min(0, by) - r,
        high = Math.max(0, by) + r
      const back = Math.min(0, bz) - r,
        front = Math.max(0, bz) + r
      for (let at = W * 3; at < COUNT * 3; at += 3) {
        if (at === PANEL * 3 || at === (PANEL + SLEEVE) * 3) continue
        const py = now[at + 1] - ay
        if (py < low || py > high) continue
        const px = now[at] - ax
        if (px < left || px > right) continue
        const pz = now[at + 2] - az
        if (pz < back || pz > front) continue
        const dot = px * bx + py * by + pz * bz
        const t = dot <= 0 ? 0 : dot >= lengthSq ? 1 : dot / lengthSq
        const x = px - bx * t,
          y = py - by * t,
          z = pz - bz * t
        const squared = x * x + y * y + z * z
        if (squared >= rr || squared < 1e-10) continue
        const f = r / Math.sqrt(squared) - 1
        now[at] += x * f
        now[at + 1] += y * f
        now[at + 2] += z * f
        for (let k = at; k < at + 3; k++) was[k] += (now[k] - was[k]) * 0.06
      }
    }
    const floor = this.floorY + 0.03
    for (let at = W * 3; at < COUNT * 3; at += 3) {
      if (at === PANEL * 3 || at === (PANEL + SLEEVE) * 3) continue
      if (now[at + 1] < floor) {
        now[at + 1] = floor
        was[at] += (now[at] - was[at]) * 0.5
        was[at + 2] += (now[at + 2] - was[at + 2]) * 0.5
      }
    }
  }

  /** The drawn cloth: a point between every two threads, on a smooth curve, and its normals. */
  private sew() {
    const { now } = this
    const { position, normal } = this.mesh.geometry.attributes as Record<string, THREE.BufferAttribute>
    const p = position.array as Float32Array,
      n = normal.array as Float32Array
    for (let y = 0; y < LONG; y += 2)
      for (let x = 0; x < WIDE; x++) {
        const to = (y * WIDE + x) * 3,
          at = ((y >> 1) * W + (x >> 1)) * 3
        if (x % 2 === 0) for (let k = 0; k < 3; k++) p[to + k] = now[at + k]
        else {
          const a = x > 1 ? at - 3 : at,
            d = x < WIDE - 2 ? at + 6 : at + 3
          for (let k = 0; k < 3; k++)
            p[to + k] = 0.5625 * (now[at + k] + now[at + 3 + k]) - 0.0625 * (now[a + k] + now[d + k])
        }
      }
    const row = WIDE * 3
    for (let y = 1; y < LONG; y += 2)
      for (let x = 0; x < row; x++) {
        const at = y * row + x
        const a = y > 1 ? at - 3 * row : at - row,
          d = y < LONG - 2 ? at + 3 * row : at + row
        p[at] = 0.5625 * (p[at - row] + p[at + row]) - 0.0625 * (p[a] + p[d])
      }
    for (let y = 0; y < LONG; y++)
      for (let x = 0; x < WIDE; x++) {
        const at = (y * WIDE + x) * 3
        const l = x ? at - 3 : at,
          r = x + 1 < WIDE ? at + 3 : at,
          u = y ? at - row : at,
          d = y + 1 < LONG ? at + row : at
        const ax = p[r] - p[l],
          ay = p[r + 1] - p[l + 1],
          az = p[r + 2] - p[l + 2],
          bx = p[d] - p[u],
          by = p[d + 1] - p[u + 1],
          bz = p[d + 2] - p[u + 2]
        const nx = by * az - bz * ay,
          ny = bz * ax - bx * az,
          nz = bx * ay - by * ax
        const s = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1)
        n[at] = nx * s
        n[at + 1] = ny * s
        n[at + 2] = nz * s
      }
    // The sleeves are flat strips, as broad as the waist's own direction allows.
    const sx = now[(W - 1) * 3] - now[0],
      sz = now[(W - 1) * 3 + 2] - now[2]
    const s = 1 / (Math.hypot(sx, sz) || 1)
    for (let i = 0; i < 2 * SLEEVE; i++) {
      const at = (PANEL + i) * 3,
        to = (WIDE * LONG + i * 2) * 3
      const wide = 0.024 + 0.014 * ((i % SLEEVE) / (SLEEVE - 1))
      for (let e = 0; e < 2; e++) {
        const off = (e ? wide : -wide) * s
        p[to + e * 3] = now[at] + sx * off
        p[to + e * 3 + 1] = now[at + 1]
        p[to + e * 3 + 2] = now[at + 2] + sz * off
        n[to + e * 3] = -sz * s
        n[to + e * 3 + 1] = 0
        n[to + e * 3 + 2] = sx * s
      }
    }
    position.needsUpdate = normal.needsUpdate = true
  }
}
