import { arc, spin, unit, CORE_JOINTS, MAX_JOINTS, type Skeleton } from './motion.ts'

/**
 * Position-based ragdoll with eighteen particles. A severed limb, a torso half
 * and a whole body all use the same layout; a mask picks the part that exists.
 * World space, Y up, metres and seconds. Allocation happens only in the pool.
 */
export const NODE = {
  hip: 0,
  chest: 1,
  neck: 2,
  crown: 3,
  armL: 4,
  foreL: 5,
  handL: 6,
  armR: 7,
  foreR: 8,
  handR: 9,
  thighL: 10,
  calfL: 11,
  footL: 12,
  thighR: 13,
  calfR: 14,
  footR: 15,
  toeL: 16,
  toeR: 17,
} as const
export const NODES = 18
export const WHOLE = (1 << NODES) - 1
/** The skeleton joint under each particle. The crown sits above the head joint. */
export const NODE_JOINT = Uint8Array.from([0, 3, 4, 5, 7, 8, 9, 12, 13, 14, 16, 17, 18, 20, 21, 22, 19, 23])

const FIRM = 1,
  LOOSE = 0.16
// a, b, stiffness
const LINKS: readonly (readonly [number, number, number])[] = [
  [1, 2, FIRM],
  [1, 4, FIRM],
  [1, 7, FIRM],
  [4, 7, FIRM],
  [2, 4, FIRM],
  [2, 7, FIRM],
  [0, 10, FIRM],
  [0, 13, FIRM],
  [10, 13, FIRM],
  [0, 1, FIRM],
  [1, 10, LOOSE],
  [1, 13, LOOSE],
  [0, 4, LOOSE],
  [0, 7, LOOSE],
  [2, 3, FIRM],
  [3, 1, LOOSE],
  [4, 5, FIRM],
  [5, 6, FIRM],
  [7, 8, FIRM],
  [8, 9, FIRM],
  [10, 11, FIRM],
  [11, 12, FIRM],
  [13, 14, FIRM],
  [14, 15, FIRM],
  [12, 16, FIRM],
  [15, 17, FIRM],
  [11, 16, 0.3],
  [14, 17, 0.3],
]
// Keep joints from folding flat: a, b, middle, share of the stretched length.
const SPREAD: readonly (readonly [number, number, number, number])[] = [
  [4, 6, 5, 0.42],
  [7, 9, 8, 0.42],
  [10, 12, 11, 0.46],
  [13, 15, 14, 0.46],
  [3, 4, 2, 0.62],
  [3, 7, 2, 0.62],
]
const GIRTH = Float32Array.from([
  0.075, 0.085, 0.06, 0.055, 0.05, 0.03, 0.025, 0.05, 0.03, 0.025, 0.055, 0.035, 0.028, 0.055, 0.035, 0.028, 0.02, 0.02,
])
const WEIGHT = Float32Array.from([
  0.45, 0.42, 0.7, 0.9, 0.8, 1.1, 1.3, 0.8, 1.1, 1.3, 0.75, 1, 1.15, 0.75, 1, 1.15, 1.3, 1.3,
])
const STEP = 1 / 60
const GRAVITY = 13.5

/** How each driven joint finds its direction: joint, particle, next particle, parent joint. */
const BONES: readonly (readonly [number, number, number, number])[] = [
  [4, 2, 3, 3],
  [7, 4, 5, 3],
  [8, 5, 6, 7],
  [12, 7, 8, 3],
  [13, 8, 9, 12],
  [16, 10, 11, 0],
  [17, 11, 12, 16],
  [18, 12, 16, 17],
  [20, 13, 14, 0],
  [21, 14, 15, 20],
  [22, 15, 17, 21],
]
/** Joints that ride on another joint without a particle of their own. */
const RIDES = Int8Array.from([-1, 0, 3, -1, 3, 4, 3, 3, 7, 8, 9, 3, 3, 12, 13, 14, 0, 16, 17, 18, 0, 20, 21, 22])

const ta = new Float32Array(4),
  tb = new Float32Array(4),
  tv = new Float32Array(3)

function product(a: Float32Array, i: number, b: Float32Array, j: number, out: Float32Array, o: number) {
  const ax = a[i],
    ay = a[i + 1],
    az = a[i + 2],
    aw = a[i + 3]
  const bx = b[j],
    by = b[j + 1],
    bz = b[j + 2],
    bw = b[j + 3]
  out[o] = aw * bx + ax * bw + ay * bz - az * by
  out[o + 1] = aw * by - ax * bz + ay * bw + az * bx
  out[o + 2] = aw * bz + ax * by - ay * bx + az * bw
  out[o + 3] = aw * bw - ax * bx - ay * by - az * bz
}
/** inverse(a) * b */
function between(a: Float32Array, i: number, b: Float32Array, j: number, out: Float32Array, o: number) {
  ta[0] = -a[i]
  ta[1] = -a[i + 1]
  ta[2] = -a[i + 2]
  ta[3] = a[i + 3]
  product(ta, 0, b, j, out, o)
}
/** Rotation of a frame given its side axis and an approximate up axis. */
function frame(p: Float32Array, l: number, r: number, from: number, to: number, out: Float32Array, o: number) {
  let zx = p[r * 3] - p[l * 3],
    zy = p[r * 3 + 1] - p[l * 3 + 1],
    zz = p[r * 3 + 2] - p[l * 3 + 2]
  let m = 1 / (Math.sqrt(zx * zx + zy * zy + zz * zz) || 1)
  zx *= m
  zy *= m
  zz *= m
  let yx = p[to * 3] - p[from * 3],
    yy = p[to * 3 + 1] - p[from * 3 + 1],
    yz = p[to * 3 + 2] - p[from * 3 + 2]
  const d = yx * zx + yy * zy + yz * zz
  yx -= d * zx
  yy -= d * zy
  yz -= d * zz
  m = 1 / (Math.sqrt(yx * yx + yy * yy + yz * yz) || 1)
  yx *= m
  yy *= m
  yz *= m
  const xx = yy * zz - yz * zy,
    xy = yz * zx - yx * zz,
    xz = yx * zy - yy * zx
  const t = xx + yy + zz
  if (t > 0) {
    const s = 0.5 / Math.sqrt(t + 1)
    out[o] = (yz - zy) * s
    out[o + 1] = (zx - xz) * s
    out[o + 2] = (xy - yx) * s
    out[o + 3] = 0.25 / s
  } else if (xx > yy && xx > zz) {
    const s = 2 * Math.sqrt(Math.max(1e-9, 1 + xx - yy - zz))
    out[o] = 0.25 * s
    out[o + 1] = (yx + xy) / s
    out[o + 2] = (zx + xz) / s
    out[o + 3] = (yz - zy) / s
  } else if (yy > zz) {
    const s = 2 * Math.sqrt(Math.max(1e-9, 1 + yy - xx - zz))
    out[o] = (yx + xy) / s
    out[o + 1] = 0.25 * s
    out[o + 2] = (zy + yz) / s
    out[o + 3] = (zx - xz) / s
  } else {
    const s = 2 * Math.sqrt(Math.max(1e-9, 1 + zz - xx - yy))
    out[o] = (zx + xz) / s
    out[o + 1] = (zy + yz) / s
    out[o + 2] = 0.25 * s
    out[o + 3] = (xy - yx) / s
  }
}

export class Ragdoll {
  /** Particle positions now and one step ago. */
  readonly p = new Float32Array(NODES * 3)
  private readonly last = new Float32Array(NODES * 3)
  mask = 0
  /** World rotation and position of every joint, ready for the skin. */
  readonly turns = new Float32Array(MAX_JOINTS * 4)
  readonly points = new Float32Array(MAX_JOINTS * 3)
  private readonly span = new Float32Array(LINKS.length)
  private readonly gap = new Float32Array(SPREAD.length)
  private readonly girth = new Float32Array(NODES)
  /** Rotation and offset of each joint in the frame of the joint it rides on. */
  private readonly localQ = new Float32Array(MAX_JOINTS * 4)
  private readonly localP = new Float32Array(MAX_JOINTS * 3)
  private readonly aim = new Float32Array(BONES.length * 3)
  private readonly pelvis = new Float32Array(4)
  private readonly ribs = new Float32Array(4)
  private readonly driven = new Int8Array(MAX_JOINTS)
  private readonly order = new Int8Array(MAX_JOINTS)
  private count = 0
  private rootJoint = 0
  private skeleton?: Skeleton
  private clock = 0
  private calm = 0
  age = 0
  asleep = false
  friction = 0.42
  bounce = 0.16
  gravity = GRAVITY
  /** Fires once when the torso or a severed part first meets the ground. */
  landed = false
  speed = 0

  has(node: number) {
    return (this.mask & (1 << node)) !== 0
  }

  /**
   * Take over from an animated pose. `turns` and `points` are world space.
   * The mask decides which particles exist in this body.
   */
  start(
    skeleton: Skeleton,
    turns: Float32Array,
    points: Float32Array,
    size: number,
    mask = WHOLE,
    vx = 0,
    vy = 0,
    vz = 0,
    bulk = 1,
  ) {
    this.skeleton = skeleton
    this.count = skeleton.count
    this.mask = mask
    this.turns.set(turns)
    this.points.set(points)
    this.age = this.clock = this.calm = 0
    this.asleep = this.landed = false
    this.friction = 0.42
    this.bounce = 0.16
    this.gravity = GRAVITY
    this.speed = Math.hypot(vx, vy, vz)
    const { p, last, girth } = this
    for (let n = 0; n < NODES; n++) {
      const j = NODE_JOINT[n] * 3,
        o = n * 3
      p[o] = points[j]
      p[o + 1] = points[j + 1]
      p[o + 2] = points[j + 2]
      girth[n] = GIRTH[n] * size * bulk
    }
    // The crown is a point above the head joint.
    spin(turns, 20, 0.02 * size, 0.085 * size, 0, tv, 0)
    p[9] += tv[0]
    p[10] += tv[1]
    p[11] += tv[2]
    for (let n = 0; n < NODES; n++) {
      last[n * 3] = p[n * 3] - vx * STEP
      last[n * 3 + 1] = p[n * 3 + 1] - vy * STEP
      last[n * 3 + 2] = p[n * 3 + 2] - vz * STEP
    }
    for (let i = 0; i < LINKS.length; i++) this.span[i] = this.distance(LINKS[i][0], LINKS[i][1])
    for (let i = 0; i < SPREAD.length; i++) {
      const [a, b, m, share] = SPREAD[i]
      this.gap[i] = (this.distance(a, m) + this.distance(m, b)) * share
    }
    this.plan()
  }

  /** Become the part of another body that the mask names, keeping every speed. */
  split(from: Ragdoll, mask: number) {
    this.skeleton = from.skeleton
    this.count = from.count
    this.p.set(from.p)
    this.last.set(from.last)
    this.turns.set(from.turns)
    this.points.set(from.points)
    this.span.set(from.span)
    this.gap.set(from.gap)
    this.girth.set(from.girth)
    this.friction = from.friction
    this.bounce = from.bounce
    this.gravity = from.gravity
    this.speed = from.speed
    this.age = this.clock = 0
    this.landed = false
    this.keep(mask)
  }
  /** Drop every particle outside the mask. The remaining pose stays as it is. */
  keep(mask: number) {
    this.mask = mask
    this.asleep = false
    this.calm = 0
    this.plan()
  }

  /** Decide which joints are driven by particles and which ride along. */
  private plan() {
    const { driven, order, turns, points, localQ, localP, count } = this
    driven.fill(0)
    const hips = this.has(0) && this.has(10) && this.has(13) && this.has(1)
    const chest = this.has(1) && this.has(2) && this.has(4) && this.has(7)
    if (hips) driven[0] = 1
    if (chest) driven[3] = 1
    for (const [joint, a, b] of BONES) if (this.has(a) && this.has(b)) driven[joint] = 2
    // Every joint needs a path to a driven one. Start from the strongest root.
    let root = hips ? 0 : chest ? 3 : -1
    if (root < 0) for (const [joint] of BONES) if (driven[joint] && root < 0) root = joint
    if (root < 0) {
      root = 0
      driven[0] = 1
    }
    this.rootJoint = root
    const ride = (k: number) => {
      const up = k < CORE_JOINTS ? RIDES[k] : this.skeleton!.parent[k]
      return up < 0 ? (k === 0 ? 3 : 0) : up
    }
    // Resolve the ride order breadth first from the driven joints.
    const known = scratchKnown.fill(0)
    let n = 0
    const place = (k: number, host: number) => {
      known[k] = 1
      order[n++] = k
      hostOf[k] = host
    }
    if (hips) place(0, -1)
    if (chest) place(3, -1)
    if (!known[root]) place(root, -1)
    for (let pass = 0; pass < 12 && n < count; pass++)
      for (let k = 0; k < count; k++) {
        if (known[k]) continue
        const up = ride(k)
        if (known[up]) place(k, up)
        else if (pass > 5) place(k, root)
      }
    this.hosts.set(hostOf)
    for (let k = 0; k < count; k++) {
      const host = hostOf[k]
      if (host < 0) continue
      between(turns, host * 4, turns, k * 4, localQ, k * 4)
      ta[0] = -turns[host * 4]
      ta[1] = -turns[host * 4 + 1]
      ta[2] = -turns[host * 4 + 2]
      ta[3] = turns[host * 4 + 3]
      const o = k * 3,
        h = host * 3
      spin(ta, 0, points[o] - points[h], points[o + 1] - points[h + 1], points[o + 2] - points[h + 2], localP, o)
    }
    const { p } = this
    if (hips) {
      frame(p, 10, 13, 0, 1, tb, 0)
      between(tb, 0, turns, 0, this.pelvis, 0)
    }
    if (chest) {
      frame(p, 4, 7, 1, 2, tb, 0)
      between(tb, 0, turns, 12, this.ribs, 0)
    }
    for (let i = 0; i < BONES.length; i++) {
      const [joint, a, b] = BONES[i]
      if (driven[joint] !== 2) continue
      // The bone's own axis in its own rest frame, taken from the captured pose.
      const q = joint * 4
      ta[0] = -turns[q]
      ta[1] = -turns[q + 1]
      ta[2] = -turns[q + 2]
      ta[3] = turns[q + 3]
      spin(ta, 0, p[b * 3] - p[a * 3], p[b * 3 + 1] - p[a * 3 + 1], p[b * 3 + 2] - p[a * 3 + 2], this.aim, i * 3)
    }
  }
  private readonly hosts = new Int8Array(MAX_JOINTS)

  private distance(a: number, b: number) {
    const { p } = this
    return Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2])
  }

  /** Add velocity to one particle, spreading a share to its neighbours. */
  push(node: number, vx: number, vy: number, vz: number, spread = 0.35) {
    this.kick(node, vx, vy, vz)
    if (spread)
      for (const [a, b] of LINKS) {
        if (a === node) this.kick(b, vx * spread, vy * spread, vz * spread)
        else if (b === node) this.kick(a, vx * spread, vy * spread, vz * spread)
      }
    this.asleep = false
    this.calm = 0
  }
  private kick(node: number, vx: number, vy: number, vz: number) {
    if (!this.has(node)) return
    const o = node * 3
    this.last[o] -= vx * STEP
    this.last[o + 1] -= vy * STEP
    this.last[o + 2] -= vz * STEP
  }
  pushAll(vx: number, vy: number, vz: number) {
    for (let n = 0; n < NODES; n++) this.kick(n, vx, vy, vz)
    this.asleep = false
  }
  /** Spin about an axis through a point. */
  twist(cx: number, cy: number, cz: number, wx: number, wy: number, wz: number) {
    const { p } = this
    for (let n = 0; n < NODES; n++) {
      const x = p[n * 3] - cx,
        y = p[n * 3 + 1] - cy,
        z = p[n * 3 + 2] - cz
      this.kick(n, wy * z - wz * y, wz * x - wx * z, wx * y - wy * x)
    }
  }
  /** Pull the particles towards an animated pose. Strength runs from 0 to 1 per step. */
  follow(points: Float32Array, turns: Float32Array, strength: number, size: number) {
    const { p } = this
    for (let n = 0; n < NODES; n++) {
      if (!this.has(n)) continue
      const j = NODE_JOINT[n] * 3,
        o = n * 3
      let x = points[j],
        y = points[j + 1],
        z = points[j + 2]
      if (n === 3) {
        spin(turns, 20, 0.02 * size, 0.085 * size, 0, tv, 0)
        x += tv[0]
        y += tv[1]
        z += tv[2]
      }
      p[o] += (x - p[o]) * strength
      p[o + 1] += (y - p[o + 1]) * strength
      p[o + 2] += (z - p[o + 2]) * strength
    }
  }

  /** Advance in fixed steps. Returns true while the body still moves. */
  step(dt: number, before?: () => void) {
    if (this.asleep) return false
    this.clock = Math.min(this.clock + dt, STEP * 5)
    let moved = false
    while (this.clock >= STEP) {
      this.clock -= STEP
      this.age += STEP
      before?.()
      this.tick()
      moved = true
    }
    if (moved) this.solve()
    return true
  }

  private tick() {
    const { p, last, girth } = this
    const drop = this.gravity * STEP * STEP
    let fastest = 0
    for (let n = 0; n < NODES; n++) {
      if (!this.has(n)) continue
      const o = n * 3
      let vx = (p[o] - last[o]) * 0.992,
        vy = (p[o + 1] - last[o + 1]) * 0.995,
        vz = (p[o + 2] - last[o + 2]) * 0.992
      // A hard cap keeps stacked explosions from flinging parts out of the world.
      const v = Math.sqrt(vx * vx + vy * vy + vz * vz)
      if (v > 0.4) {
        vx *= 0.4 / v
        vy *= 0.4 / v
        vz *= 0.4 / v
      }
      if (v > fastest) fastest = v
      last[o] = p[o]
      last[o + 1] = p[o + 1]
      last[o + 2] = p[o + 2]
      p[o] += vx
      p[o + 1] += vy - drop
      p[o + 2] += vz
    }
    this.speed = fastest / STEP
    for (let round = 0; round < 5; round++) {
      for (let i = 0; i < LINKS.length; i++) {
        const link = LINKS[i]
        const a = link[0],
          b = link[1]
        if (!this.has(a) || !this.has(b)) continue
        const i3 = a * 3,
          j3 = b * 3
        const dx = p[j3] - p[i3],
          dy = p[j3 + 1] - p[i3 + 1],
          dz = p[j3 + 2] - p[i3 + 2]
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6
        const wa = WEIGHT[a],
          wb = WEIGHT[b]
        const f = (((d - this.span[i]) / d) * link[2]) / (wa + wb)
        p[i3] += dx * f * wa
        p[i3 + 1] += dy * f * wa
        p[i3 + 2] += dz * f * wa
        p[j3] -= dx * f * wb
        p[j3 + 1] -= dy * f * wb
        p[j3 + 2] -= dz * f * wb
      }
      for (let i = 0; i < SPREAD.length; i++) {
        const s = SPREAD[i]
        const a = s[0],
          b = s[1]
        if (!this.has(a) || !this.has(b)) continue
        const i3 = a * 3,
          j3 = b * 3
        const dx = p[j3] - p[i3],
          dy = p[j3 + 1] - p[i3 + 1],
          dz = p[j3 + 2] - p[i3 + 2]
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6
        if (d >= this.gap[i]) continue
        const f = ((d - this.gap[i]) / d) * 0.35
        p[i3] += dx * f
        p[i3 + 1] += dy * f
        p[i3 + 2] += dz * f
        p[j3] -= dx * f
        p[j3 + 1] -= dy * f
        p[j3 + 2] -= dz * f
      }
      for (let n = 0; n < NODES; n++) {
        const o = n * 3 + 1
        if (p[o] >= girth[n] || !this.has(n)) continue
        const down = last[o] - p[o]
        p[o] = girth[n]
        if (round) continue
        last[o] = p[o] - Math.max(0, down) * this.bounce
        last[o - 1] += (p[o - 1] - last[o - 1]) * this.friction
        last[o + 1] += (p[o + 1] - last[o + 1]) * this.friction
        if (n < 3 || !this.has(0)) this.landed = true
      }
    }
    // Rest once everything has been slow for a while.
    if (this.age > 0.7 && fastest < 0.0042) this.calm += STEP
    else this.calm = 0
    if (this.calm > 0.3 || this.age > 6) this.asleep = true
  }

  /** Turn particle positions back into joint rotations. */
  private solve() {
    const { p, turns, points, driven, order, localQ, localP, hosts, count } = this
    for (let i = 0; i < count; i++) {
      const k = order[i],
        o = k * 4,
        c = k * 3
      const host = hosts[k]
      if (host >= 0) {
        product(turns, host * 4, localQ, o, turns, o)
        spin(turns, host * 4, localP[c], localP[c + 1], localP[c + 2], points, c)
        points[c] += points[host * 3]
        points[c + 1] += points[host * 3 + 1]
        points[c + 2] += points[host * 3 + 2]
      }
      if (driven[k] === 1) {
        if (k === 0) {
          frame(p, 10, 13, 0, 1, tb, 0)
          product(tb, 0, this.pelvis, 0, turns, o)
        } else {
          frame(p, 4, 7, 1, 2, tb, 0)
          product(tb, 0, this.ribs, 0, turns, o)
        }
      } else if (driven[k] === 2) {
        const b = BONE_AT[k]
        const [, from, to] = BONES[b]
        // Bend the inherited direction onto the real one.
        spin(turns, o, this.aim[b * 3], this.aim[b * 3 + 1], this.aim[b * 3 + 2], tv, 0)
        arc(
          tv[0],
          tv[1],
          tv[2],
          p[to * 3] - p[from * 3],
          p[to * 3 + 1] - p[from * 3 + 1],
          p[to * 3 + 2] - p[from * 3 + 2],
          tb,
          0,
        )
        product(tb, 0, turns, o, turns, o)
        unit(turns, o)
      }
      const node = JOINT_NODE[k]
      if (node >= 0 && this.has(node) && (driven[k] || k === 9 || k === 14 || k === 19 || k === 23)) {
        points[c] = p[node * 3]
        points[c + 1] = p[node * 3 + 1]
        points[c + 2] = p[node * 3 + 2]
      }
    }
    // The waist and ribs share the bend between pelvis and chest.
    if (driven[0] === 1 && driven[3] === 1) {
      mixTurn(turns, 0, 3, 1, 0.34)
      mixTurn(turns, 0, 3, 2, 0.67)
    }
  }
}

const scratchKnown = new Uint8Array(MAX_JOINTS)
const hostOf = new Int8Array(MAX_JOINTS)
const JOINT_NODE = new Int8Array(MAX_JOINTS).fill(-1)
NODE_JOINT.forEach((joint, node) => {
  if (node !== 3) JOINT_NODE[joint] = node
})
const BONE_AT = new Int8Array(MAX_JOINTS).fill(-1)
BONES.forEach(([joint], i) => (BONE_AT[joint] = i))

function mixTurn(q: Float32Array, a: number, b: number, out: number, t: number) {
  const i = a * 4,
    j = b * 4,
    o = out * 4
  const s = q[i] * q[j] + q[i + 1] * q[j + 1] + q[i + 2] * q[j + 2] + q[i + 3] * q[j + 3] < 0 ? -t : t
  for (let k = 0; k < 4; k++) q[o + k] = q[i + k] * (1 - t) + q[j + k] * s
  unit(q, o)
}
