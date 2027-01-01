import { BufferAttribute, BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Mesh, MeshBasicMaterial } from 'three'
import type { CombatEvent, WeaponId } from './combat.ts'
import { schools, type Echo } from './discipline.ts'

// A school replaces the borrowed card animation. Each weapon leaves a cut
// aligned with the actual hit, followed by its counterstroke twelve ticks later.
// No per-fragment noise, particle meshes, runtime textures or additional lights.
const tau = Math.PI * 2
const { sin, cos, min, max } = Math
const ice = new Color(0xe4fdff),
  gold = new Color(0xffdf8e)
const core = new Color(0xfff9df),
  bronze = new Color(0x9d522c),
  deep = new Color(0x162336)
const ink = {
  frost: [0x1d82a6, 0x68eaff, 0.54],
  heat: [0xe23606, 0xffab35, 0.53],
  crush: [0x7d3523, 0xffb345, 0.45],
  venom: [0x34763e, 0xb7f152, 0.61],
  well: [0x512c9e, 0xcc89ff, 0.57],
  steel: [0x2479a9, 0xc0f4ff, 0.36],
  tide: [0x087587, 0x45e6d4, 0.52],
  shock: [0x4053df, 0x81dfff, 0.28],
} as const
const palette = Object.fromEntries(
  Object.entries(ink).map(([id, [a, b, life]]) => [id, { a: new Color(a), b: new Color(b), life }])
) as Record<Echo, { a: Color; b: Color; life: number }>

// Outer strokes, twist and handedness are a property of the arm. For example
// the two jaws of Foldbow close together while a Cindermaw cranks anticlockwise.
const cuts: Record<WeaponId, [number, number]> = {
  katana: [2, -0.91],
  pistol: [6, 0.2],
  smg: [5, -0.35],
  shotgun: [7, 0.25],
  machineGun: [5, 0.83],
  rifle: [3, 0.12],
  rocket: [7, -0.47],
  prism: [3, 0.78],
  frost: [6, -0.51],
  sun: [8, 0.64],
  storm: [4, 0.89],
  longbow: [3, -0.24],
  crossbow: [4, 0.32],
  revolver: [6, -0.72],
  blunderbuss: [8, -0.4],
  chakram: [4, 1],
  railgun: [3, -0.13],
  arcfork: [5, -.43], sunjaw: [3, .56], thornjack: [4, .18],
  flaregun: [3, -.65], needler: [5, .31], slugger: [4, -.22],
  repeater: [5, 0.46],
  harpoon: [3, 0.2],
  viper: [5, -0.72],
  shard: [7, 0.59],
  sunspike: [6, 0.93],
  foldbow: [2, 0.47],
  glassgun: [7, -0.12],
  nailer: [4, -0.23],
  flame: [6, 0.51],
  mortar: [8, 0.22],
  lantern: [5, -0.95],
  censer: [3, -0.86],
  cinderlock: [4, 0.48],
  keelbolt: [3, -0.56],
  hornetgun: [6, -0.29],
  saltshot: [8, -0.72],
  glacerifle: [5, 0.29],
  sawthorn: [4, -0.68],
  veindrinker: [3, 0.73],
  tidecoil: [7, -0.94],
  wraithbell: [2, 0.98],
  cindermaw: [6, -0.86],
}
const record = () => ({
  kind: 'steel' as Echo,
  second: false,
  cuts: 0,
  twist: 0,
  age: 0,
  x: 0,
  y: 0,
  z: 0,
  radius: 0,
  yaw: 0,
  dx: 0,
  dy: 0,
})
type Mark = ReturnType<typeof record>
const capacity = 8192
const sat = (n: number) => min(1, max(0, n))
const fade = (t: number) => 1 - sat((t - 0.18) * 1.22)
// The fixed offsets are silhouettes, independent of frame rate and simulation RNG.
const variation = Array.from({ length: 20 }, (_, i) => {
  const x = sin(i * 117.1 + 37.8) * 4375.29
  return x - Math.floor(x)
})

/** One bounded stream of flat shaded facets, strokes and feathered edges.
 * The gun's current selection is never read back on the later impact. */
export class SchoolStrokes {
  private readonly xyz = new Float32Array(capacity * 3)
  private readonly rgba = new Uint8Array(capacity * 4)
  private readonly point = new BufferAttribute(this.xyz, 3).setUsage(DynamicDrawUsage)
  private readonly paint = new BufferAttribute(this.rgba, 4, true).setUsage(DynamicDrawUsage)
  readonly mesh = new Mesh(
    new BufferGeometry(),
    new MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      side: DoubleSide,
      forceSinglePass: true,
      depthWrite: false,
      toneMapped: false,
    })
  )
  private readonly stamps = Array.from({ length: 16 }, record)
  private dirty = false
  private count = 0
  private cursor = 0
  private x = 0
  private y = 0
  private z = 0
  constructor() {
    this.mesh.name = 'Tempered strokes'
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 4
    this.mesh.geometry.setAttribute('position', this.point)
    this.mesh.geometry.setAttribute('color', this.paint)
    this.clear()
  }
  clear() {
    this.dirty = false
    this.count = this.cursor = 0
    this.mesh.visible = false
    this.mesh.geometry.setDrawRange(0, 0)
  }
  dispose() {
    this.clear()
    this.mesh.removeFromParent()
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
  }
  strike(at: CombatEvent, kind: Echo, weapon: WeaponId) {
    // At most eight overlapping moves in normal play, counting forked arcs.
    // Prefer fresh hits in a saturated preview or very long catch-up frame.
    if (this.count === this.stamps.length) this.recycle(0)
    this.dirty = true
    const s = this.stamps[this.count++]
    s.kind = kind
    s.second = schools[weapon].union === kind
    s.cuts = cuts[weapon][0]
    s.twist = cuts[weapon][1] * (s.second ? -1 : 1)
    s.age = 0
    s.x = at.x
    s.y = at.y
    s.z = at.z
    s.dx = at.dx
    s.dy = at.dy
    s.radius = at.roundSpan ?? at.power
    s.yaw = (at.bearing ?? 0) + (s.second ? Math.PI / s.cuts : 0)
  }
  private recycle(index: number) {
    const spare = this.stamps[index]
    this.stamps[index] = this.stamps[--this.count]
    this.stamps[this.count] = spare
  }
  private vertex(x: number, y: number, z: number, c: Color, alpha: number) {
    const j = this.cursor++
    const v = j * 3,
      p = j * 4
    const xyz = this.xyz,
      rgba = this.rgba
    xyz[v] = this.x + x
    xyz[v + 1] = this.z + z
    xyz[v + 2] = this.y + y
    rgba[p] = c.r * 255
    rgba[p + 1] = c.g * 255
    rgba[p + 2] = c.b * 255
    rgba[p + 3] = sat(alpha) * 255
  }
  // Taper and shade both ends independently. A vertical stroke uses the X axis.
  private line(
    x: number,
    y: number,
    z: number,
    u: number,
    v: number,
    w: number,
    from: number,
    to: number,
    a: Color,
    b: Color,
    f: number,
    g = f
  ) {
    if (this.cursor + 6 > capacity) return
    const d = Math.hypot(v - y, u - x)
    const dx = d > 0.0001 ? (y - v) / d : 1,
      dy = d > 0.0001 ? (u - x) / d : 0
    this.vertex(x + dx * from, y + dy * from, z, a, f)
    this.vertex(u + dx * to, v + dy * to, w, b, g)
    this.vertex(u - dx * to, v - dy * to, w, b, g)
    this.vertex(x + dx * from, y + dy * from, z, a, f)
    this.vertex(u - dx * to, v - dy * to, w, b, g)
    this.vertex(x - dx * from, y - dy * from, z, a, f)
  }
  private mist(x: number, y: number, z: number, r: number, c: Color, alpha: number) {
    if (this.cursor + 24 > capacity) return
    for (let j = 0; j < 8; j++) {
      const a = j * (tau / 8),
        b = a + tau / 8
      this.vertex(x, y, z, c, alpha)
      this.vertex(x + r * cos(a), y + r * sin(a), z, c, 0)
      this.vertex(x + r * cos(b), y + r * sin(b), z, c, 0)
    }
  }

  // A lit rim along a blade edge, water lip or the inward curl of a well.
  private sweep(
    radius: number,
    yaw: number,
    arc: number,
    z: number,
    rise: number,
    width: number,
    twist: number,
    tint: Color,
    hot: Color,
    opacity: number,
    steps: number
  ) {
    if (this.cursor + steps * 12 > capacity) return
    const base = radius * (1 - twist)
    let ax = cos(yaw),
      ay = sin(yaw),
      r = base,
      thick = 0,
      light = 0,
      h = z
    for (let j = 1; j <= steps; j++) {
      const t = j / steps,
        a = yaw + arc * t,
        s = sin(t * Math.PI)
      const bx = cos(a),
        by = sin(a)
      const q = base + radius * t * twist,
        depth = s * width,
        g = s * opacity
      const w = z + rise * s
      // The trailing, soft part of the brush.
      this.vertex(ax * (r - thick), ay * (r - thick), h, tint, 0)
      this.vertex(ax * r, ay * r, h, tint, light * 0.74)
      this.vertex(bx * q, by * q, w, tint, g * 0.74)
      this.vertex(ax * (r - thick), ay * (r - thick), h, tint, 0)
      this.vertex(bx * (q - depth), by * (q - depth), w, tint, 0)
      this.vertex(bx * q, by * q, w, tint, g * 0.74)
      // Tapered enamel edge.
      const e = r - 0.15 * thick,
        b = q - 0.15 * depth
      this.vertex(ax * e, ay * e, h, tint, light)
      this.vertex(ax * r, ay * r, h, hot, light)
      this.vertex(bx * q, by * q, w, hot, g)
      this.vertex(ax * e, ay * e, h, tint, light)
      this.vertex(bx * b, by * b, w, tint, g)
      this.vertex(bx * q, by * q, w, hot, g)
      ax = bx
      ay = by
      r = q
      thick = depth
      light = g
      h = w
    }
  }

  private facet(
    x: number,
    y: number,
    z: number,
    a: number,
    w: number,
    h: number,
    bend: number,
    shade: Color,
    tint: Color,
    hot: Color,
    opacity: number
  ) {
    if (this.cursor + 9 > capacity) return
    const u = cos(a),
      v = sin(a),
      dx = v * w,
      dy = -u * w
    const p = x + u * bend,
      q = y + v * bend
    this.vertex(x - dx, y - dy, z, shade, opacity)
    this.vertex(x + u * w * 0.8, y + v * w * 0.8, z, tint, 0.6 * opacity)
    this.vertex(p, q, z + h, hot, opacity)
    this.vertex(x + u * w * 0.8, y + v * w * 0.8, z, tint, 0.4 * opacity)
    this.vertex(x + dx, y + dy, z, shade, 0.9 * opacity)
    this.vertex(p, q, z + h, tint, opacity)
    this.vertex(x + dx * 0.75, y + dy * 0.75, z, shade, 0.2 * opacity)
    this.vertex(x + dx, y + dy, z, tint, 0.8 * opacity)
    this.vertex(p, q, z + h, hot, opacity)
  }

  // Drift the spine, not the whole plume. Outer edges dissolve into the air
  // as the hotter centre narrows. A little roll breaks the repeated silhouette.
  private plume(
    x: number,
    y: number,
    high: number,
    phase: number,
    sway: number,
    radius: number,
    opacity: number,
    slices: number
  ) {
    if (this.cursor + slices * 12 > capacity || high < 0.01 || opacity < 0.012) return
    const a = palette.heat.a,
      b = palette.heat.b
    const u = cos(sway * 0.84 + 0.2),
      v = sin(sway * 0.84 + 0.2)
    let w = radius * 0.48,
      x0 = x,
      y0 = y,
      z = 0.03,
      hot = core,
      alpha = opacity
    for (let n = 1; n <= slices; n++) {
      const t = n / slices,
        wave = sin(phase - 3.1 * t) * t,
        r = radius * (0.54 + 0.43 * sin(t * 4.4)) * (1 - t * t)
      const xx = x + radius * (wave * 0.67 + 0.31 * t),
        yy = y + radius * t * (sway + cos(phase + t * 4) * 0.68)
      const h = t * high,
        end = t < 0.44 ? core : t < 0.78 ? b : a
      const f = opacity * sat(2.4 * (1 - t))
      for (let j = -1; j <= 1; j += 2) {
        this.vertex(x0, y0, z, hot, alpha)
        this.vertex(x0 + j * u * w, y0 + j * v * w, z, a, 0)
        this.vertex(xx, yy, h, end, f)
        this.vertex(x0 + j * u * w, y0 + j * v * w, z, a, 0)
        this.vertex(xx + j * u * r, yy + j * v * r, h, a, 0)
        this.vertex(xx, yy, h, end, f)
      }
      w = r
      x0 = xx
      y0 = yy
      z = h
      hot = end
      alpha = f
    }
  }

  private fork(s: Mark, t: number, fine: boolean, a: Color, b: Color, hot: Color) {
    const n = fine ? 10 : 7,
      fadeOut = fade(t),
      pulse = fadeOut * (0.84 + 0.16 * cos(t * 16))
    const dx = s.dx,
      dy = s.dy,
      distance = s.radius
    const long = distance > 0.08
    // A hit on the anchor body discharges locally. A chain follows the
    // measured span instead of stretching a short jump through the target.
    const lead = s.yaw * 1.67 + s.twist * 7
    this.mist(0, 0, 0, long ? 0.52 : 0.87, b, 0.81 * pulse)
    const forks = long ? 1 : fine ? 3 : 2
    for (let k = 0; k < forks; k++) {
      const angle = lead + (k * tau) / forks + 0.28 * t
      let x = 0,
        y = 0,
        z = 0
      for (let j = 1; j <= n; j++) {
        const u = j / n
        const amp = 4 * u * (1 - u) * min(0.34, (long ? distance : 0.89) * 0.19)
        const f = sin(lead + 13.63 * j * j + 3.1 * t) * amp
        const h = cos(lead + j * 21 + 4 * t) * amp
        const r = 0.68 * u
        const xx = long ? -dx * distance * u - dy * f : cos(angle) * r + f
        const yy = long ? -dy * distance * u + dx * f : sin(angle) * r + h
        const zz = long ? h : sin(angle + 1.4) * u * 0.6 - f
        this.line(x, y, z, xx, yy, zz, 0.105 * pulse, j === n ? 0 : 0.073 * pulse, a, b, 0.67 * pulse)
        this.line(x, y, z + 0.016, xx, yy, zz + 0.016, 0.039 * pulse, j === n ? 0 : 0.021 * pulse, hot, ice, pulse)
        if (fine && j === 3)
          this.line(x, y, z, xx - 0.39 * dy + 0.12, yy + 0.31 * dx, zz + 0.34, 0.034, 0, b, a, fadeOut, 0)
        x = xx
        y = yy
        z = zz
      }
    }
  }

  private mark(s: Mark, fine: boolean) {
    const { a, b, life } = palette[s.kind]
    const t = s.age / life,
      hot = s.second ? gold : ice
    this.x = s.x
    this.y = s.y
    this.z = s.z
    if (s.kind === 'shock') return this.fork(s, t, fine, a, b, hot)
    const fadeOut = fade(t)
    const n = max(3, fine ? s.cuts : min(6, s.cuts))
    const r = s.radius,
      spread = 1 - (1 - t) ** 4
    const w = s.twist
    const phase = s.yaw + w * 0.64
    this.mist(0, 0, 0, r * (0.39 + 0.61 * spread), a, 0.59 * fadeOut)
    switch (s.kind) {
      case 'crush': {
        // A propagating break with short returning branches. The ground
        // settles early while chips drop back along their ballistic paths.
        const pulse = 1 - sat((t - 0.05) * 1.48)
        for (let i = 0; i < n; i++) {
          const ang = phase + (tau * i) / n,
            u = cos(ang),
            v = sin(ang)
          const dir = (i % 2 === 0 ? -1 : 1) * (0.09 + variation[i] * 0.27)
          const q = r * spread * (1 - 0.18 * variation[i + 7])
          const x = q * 0.46 * u + v * dir,
            y = q * 0.46 * v - u * dir
          const xx = q * (0.57 * u - 0.07 * v),
            yy = q * (0.57 * v + 0.07 * u)
          this.line(0, 0, 0.01, x, y, 0.01, 0.104 * fadeOut, 0.077 * fadeOut, deep, a, fadeOut)
          this.line(x, y, 0.01, xx, yy, 0.01, 0.09 * fadeOut, 0.053 * fadeOut, a, deep, fadeOut)
          this.line(xx, yy, 0.01, q * u, q * v, 0.01, 0.068 * fadeOut, 0, deep, a, fadeOut, 0.24 * fadeOut)
          this.line(0, 0, 0.025, x, y, 0.025, 0.059 * pulse, 0.024 * pulse, hot, b, pulse)
          this.line(x, y, 0.025, xx, yy, 0.025, 0.032 * pulse, 0.027 * pulse, b, hot, pulse)
          this.line(xx, yy, 0.025, q * u, q * v, 0.025, 0.033 * pulse, 0, hot, b, pulse, 0)
          if (fine)
            this.line(
              x,
              y,
              0.03,
              x + u * 0.36 + dir * v * 1.7,
              y + v * 0.36 - dir * u * 1.7,
              0.03,
              0.039 * fadeOut,
              0,
              b,
              a,
              pulse,
              0
            )
          const height = 4 * t * (1 - t) * (0.46 + 0.49 * variation[i + 3])
          const pos = r * (0.22 + 0.56 * t)
          this.facet(u * pos, v * pos, height, ang + t * 9, 0.11 * fadeOut, 0.19, 0.15, deep, bronze, gold, fadeOut)
        }
        break
      }
      case 'frost': {
        for (let i = 0; i < n; i++) {
          const ang = phase + (tau * i) / n,
            u = cos(ang),
            v = sin(ang)
          const q = r * (0.53 + 0.25 * variation[i * 2 + 4])
          const h = (i % 2 ? 0.94 : 1.55) * sat(8 * t - 0.2 * variation[i + 1]) * min(1, fadeOut * 2)
          this.line(0, 0, 0.03, q * u, q * v, 0.03, 0.095 * fadeOut, 0.03 * fadeOut, hot, b, fadeOut, 0.07 * fadeOut)
          this.mist(u * q, v * q, 0.015, 0.6, b, 0.58 * fadeOut)
          this.facet(u * q, v * q, 0, ang, 0.25, h, r - q, a, b, hot, fadeOut)
          this.facet(u * q - v * 0.19, v * q + u * 0.19, 0.01, ang + 0.66, 0.14, h * 0.59, 0.28, a, b, ice, fadeOut)
          this.line(
            u * q,
            v * q,
            0.02,
            u * r,
            v * r,
            h,
            0.058 * fadeOut,
            0.015 * fadeOut,
            b,
            hot,
            fadeOut,
            0.42 * fadeOut
          )
          if (fine)
            this.facet(u * q + v * 0.17, v * q - u * 0.17, 0.01, ang - 0.36, 0.15, h * 0.25, 0.22, a, b, ice, fadeOut)
        }
        break
      }
      case 'heat':
      case 'venom': {
        const flame = s.kind === 'heat'
        for (let i = 0; i < n; i++) {
          const ang = phase + (tau * i) / n,
            tt = sat(t * (1 + 0.18 * variation[i + 2]))
          const soft = fade(tt),
            h = 4 * tt * (1 - tt)
          const v = ang + w * t * (flame ? 1.54 : -1.35)
          const dst = r * (0.42 + 0.5 * variation[9 + i]) * (0.2 + 0.8 * spread)
          const x = cos(v) * dst,
            y = sin(v) * dst
          if (flame) {
            const high = (1.17 + variation[i + 3]) * h
            const lean = w * cos(0.8 * i) + 0.1
            this.mist(x, y, 0.04, 0.79, a, 0.8 * soft)
            this.plume(x, y, high, 17 * t + i * 3.4, lean, 0.63 * soft, 0.94 * soft, fine ? 9 : 6)
            this.plume(x + 0.19, y - 0.14, high * 0.72, 19 * t - i * 4.7, -lean, 0.43 * soft, 0.8 * soft, fine ? 6 : 5)
            if (fine || i % 2)
              this.line(
                x + 0.2,
                y,
                high * 0.87,
                x + 0.22,
                y + 0.07,
                high + 0.21,
                0.04,
                0.016,
                b,
                gold,
                soft,
                0.22 * soft
              )
          } else {
            // A caustic splash leaves a puddle where each droplet lands.
            const high = (0.26 + variation[i + 9]) * h
            const radial = r * (0.21 + tt * 0.65)
            this.mist(x, y, 0.027, 0.91 * min(1, tt * 5), b, soft * 0.78)
            this.line(x * 0.45, y * 0.45, 0.09, x, y, 0.13, 0.048, 0.12 * soft, a, b, soft, 0)
            this.facet(cos(v) * radial, sin(v) * radial, high, v, 0.14, 0.26, 0.07, a, b, hot, soft)
            this.mist(cos(v) * radial, sin(v) * radial, high + 0.19, 0.18, hot, 0.88 * soft)

            if (fine) this.facet(y * 0.9, -x * 0.9, high * 0.5, v, 0.061, 0.14, 0.08, b, hot, ice, soft)
          }
        }
        break
      }
      case 'steel':
      case 'tide':
      case 'well': {
        const pull = s.kind === 'well',
          wave = s.kind === 'tide'
        const hand = w < 0 ? -1 : 1
        const sails = pull ? (s.cuts > 4 ? 3 : 2) : 2
        for (let i = 0; i < sails; i++) {
          const start = phase + (i * tau) / sails
          const spin = hand * t * (2.5 + Math.abs(w) * 1.8)
          const q = r * (pull ? 1 - 0.69 * t : 0.21 + 0.79 * spread)
          this.sweep(
            q,
            start + spin,
            hand * (pull ? 4.05 : 2.86),
            0.05,
            wave ? 0.74 * fadeOut : 0.082,
            r * (wave ? 0.41 : 0.23),
            pull ? 0.77 : wave ? 0.24 : 0.12,
            b,
            hot,
            fadeOut,
            fine ? 18 : 13
          )
          if (wave)
            this.sweep(
              q * 0.82,
              start + spin * 0.96,
              hand * 2.7,
              0.04,
              0.47 * fadeOut,
              r * 0.2,
              0.2,
              a,
              ice,
              0.49 * fadeOut,
              fine ? 13 : 10
            )
        }
        for (let i = 0; i < n; i++) {
          const u = phase + (tau * i) / n + hand * t * (pull ? 3 : 1.2)
          const q = r * (pull ? 1 - 0.97 * t : 0.23 + 0.76 * spread)
          const x = cos(u) * q,
            y = sin(u) * q
          const h = 4 * t * (1 - t) * (wave ? 0.99 : pull ? 0.65 : 0.14)
          if (pull) this.line(x, y, h, x * 0.48, y * 0.48, 0.18, 0.05, 0.024, b, hot, fadeOut, 0.07 * fadeOut)
          else if (wave) this.facet(x, y, h, u, 0.07, 0.19, 0.19, a, ice, hot, fadeOut)
          else
            this.line(
              x,
              y,
              h,
              x - hand * sin(u) * 0.56,
              y + hand * cos(u) * 0.56,
              h + 0.11,
              0.064,
              0,
              hot,
              b,
              fadeOut,
              0.1 * fadeOut
            )
        }
        break
      }
    }
  }

  step(dt: number, density: number) {
    if (!this.count || (!dt && !this.dirty)) return
    this.dirty = false
    this.cursor = 0
    for (let i = 0; i < this.count;) {
      const s = this.stamps[i]
      s.age += dt
      if (s.age >= palette[s.kind].life) this.recycle(i)
      else {
        this.mark(s, density >= 0.8)
        i++
      }
    }
    const n = this.cursor
    this.mesh.visible = n > 0
    this.mesh.geometry.setDrawRange(0, n)
    if (!n) return
    // Each frame starts at zero and fully replaces the previous draw range.
    this.point.clearUpdateRanges()
    this.point.addUpdateRange(0, n * 3)
    this.point.needsUpdate = true
    this.paint.clearUpdateRanges()
    this.paint.addUpdateRange(0, n * 4)
    this.paint.needsUpdate = true
  }
}
