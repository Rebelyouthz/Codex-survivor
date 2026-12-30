/**
 * One motion library drives every creature. Clips hold model-space rotation
 * deltas from the actor's bind pose for 24 joints, so any skeleton can play
 * them: align each limb once, then multiply. Nothing here touches Three.js or
 * allocates after start-up.
 */
export const JOINT = {
  hip: 0,
  waist: 1,
  spine: 2,
  chest: 3,
  neck: 4,
  head: 5,
  claL: 6,
  armL: 7,
  foreL: 8,
  handL: 9,
  fingL: 10,
  claR: 11,
  armR: 12,
  foreR: 13,
  handR: 14,
  fingR: 15,
  thighL: 16,
  calfL: 17,
  footL: 18,
  toeL: 19,
  thighR: 20,
  calfR: 21,
  footR: 22,
  toeR: 23,
} as const
export const CORE_JOINTS = 24
export const MAX_JOINTS = 30
/** The joint on the other side of the body, for mirrored playback. */
const OPPOSITE = Uint8Array.from([0, 1, 2, 3, 4, 5, 11, 12, 13, 14, 15, 6, 7, 8, 9, 10, 20, 21, 22, 23, 16, 17, 18, 19])
/** Which joint a limb bone points at, used to align different bind poses. */
const AIM: readonly (readonly [bone: number, child: number])[] = [
  [7, 8],
  [8, 9],
  [9, 10],
  [12, 13],
  [13, 14],
  [14, 15],
]

export type ClipName =
  | 'prowl'
  | 'undead'
  | 'giant'
  | 'mantis'
  | 'crawl'
  | 'sprint'
  | 'claw'
  | 'pounce'
  | 'scythe'
  | 'slam'
  | 'slash'
  | 'sword'
  | 'howl'
  | 'cast'
  | 'stagger'
  | 'hitHead'
  | 'hitSide'
  | 'hitGut'
  | 'dieBack'
  | 'dieKnees'
  | 'dieSpin'
  | 'dieFall'
  | 'dieSlip'
  | 'stalk'
  | 'lurch'
  | 'dash'
  | 'aim'
  | 'glide'
  | 'raptor'
  | 'loom'
  | 'lumber'
  | 'scurry'
  | 'stand'
  | 'cut'
  | 'chop'
  | 'swing'
  | 'shoot'

export interface Clip {
  name: ClipName
  aligned?: true
  first: number
  count: number
  loop: boolean
  /** Ground covered by one cycle, in body heights. */
  stride: number
  /** Seconds from the start to the moment the blow lands. */
  contact: number
  seconds: number
}

/** Model-space rotation per joint plus the hip offset, in body heights. */
export class Pose {
  readonly q = new Float32Array(MAX_JOINTS * 4)
  x = 0
  y = 0
  z = 0
  /** Height of the lowest joint above the ground. */
  low = 0
  constructor() {
    for (let i = 3; i < this.q.length; i += 4) this.q[i] = 1
  }
  copy(from: Pose) {
    this.q.set(from.q)
    this.x = from.x
    this.y = from.y
    this.z = from.z
    this.low = from.low
    return this
  }
}

export class MotionLibrary {
  readonly clips = {} as Record<ClipName, Clip>
  readonly rest: number[][]
  private readonly roots: Int16Array
  private readonly turns: Int16Array
  private readonly hz: number

  constructor(data: ArrayBuffer) {
    const view = new DataView(data)
    if (view.getUint32(0, true) !== 0x4f4d505a) throw new Error('Unknown motion library')
    const length = view.getUint32(4, true)
    const head = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 8, length))) as {
      hz: number
      frames: number
      rest: number[][]
      clips: Omit<Clip, 'seconds'>[]
    }
    this.hz = head.hz
    this.rest = head.rest
    this.roots = new Int16Array(data, 8 + length, head.frames * 4)
    this.turns = new Int16Array(data, 8 + length + this.roots.byteLength, head.frames * CORE_JOINTS * 4)
    for (const clip of head.clips)
      this.clips[clip.name] = { ...clip, seconds: (clip.loop ? clip.count : clip.count - 1) / head.hz }
  }

  /** Loop-free hits are mixed relative to frame zero. Choose the sign of
   * each decoded quaternion once using its predecessor, never its distance
   * to the first frame. q and -q represent the same authored orientation. */
  alignHit(name: ClipName) {
    const clip = this.clips[name]
    if (clip.aligned) return
    const q = this.turns, stride = CORE_JOINTS*4
    for (let j=(clip.first+1)*stride; j<(clip.first+clip.count)*stride; j+=4) {
      const i = j-stride
      if (q[i]*q[j] + q[i+1]*q[j+1] + q[i+2]*q[j+2] + q[i+3]*q[j+3] >= 0) continue
      for (let k=j;k<j+4;k++) q[k] = Math.min(32767,-q[k])
    }
    clip.aligned = true
  }

  /** Read a clip at a time in seconds. Mirroring swaps the sides of the body. */
  sample(name: ClipName, seconds: number, out: Pose, mirror = false) {
    const clip = this.clips[name]
    let t = seconds * this.hz
    if (clip.loop) t = ((t % clip.count) + clip.count) % clip.count
    else t = Math.max(0, Math.min(clip.count - 1.0001, t))
    const i = Math.floor(t)
    const u = t - i
    const a = clip.first + i
    const b = clip.first + (clip.loop ? (i + 1) % clip.count : Math.min(clip.count - 1, i + 1))
    const { turns, roots } = this
    const q = out.q
    const flip = mirror ? -1 : 1
    for (let k = 0; k < CORE_JOINTS; k++) {
      const s = (mirror ? OPPOSITE[k] : k) * 4
      const ia = a * CORE_JOINTS * 4 + s
      const ib = b * CORE_JOINTS * 4 + s
      const ax = turns[ia],
        ay = turns[ia + 1],
        az = turns[ia + 2],
        aw = turns[ia + 3]
      const bx = turns[ib],
        by = turns[ib + 1],
        bz = turns[ib + 2],
        bw = turns[ib + 3]
      const sign = ax * bx + ay * by + az * bz + aw * bw < 0 ? -u : u
      const v = 1 - u
      const x = ax * v + bx * sign,
        y = ay * v + by * sign,
        z = az * v + bz * sign,
        w = aw * v + bw * sign
      const l = 1 / (Math.sqrt(x * x + y * y + z * z + w * w) || 1)
      const o = k * 4
      // Reflecting across the body's middle plane keeps rotation about Z.
      q[o] = x * l * flip
      q[o + 1] = y * l * flip
      q[o + 2] = z * l
      q[o + 3] = w * l
    }
    const m = 1 / 8191
    const ra = a * 4,
      rb = b * 4
    out.x = (roots[ra] + (roots[rb] - roots[ra]) * u) * m
    out.y = (roots[ra + 1] + (roots[rb + 1] - roots[ra + 1]) * u) * m
    out.z = (roots[ra + 2] + (roots[rb + 2] - roots[ra + 2]) * u) * m * flip
    out.low = (roots[ra + 3] + (roots[rb + 3] - roots[ra + 3]) * u) * m
    return out
  }
}

/** Blend every joint of `to` into `out`. */
export function blend(out: Pose, to: Pose, weight: number, first = 0, last = CORE_JOINTS, history?: Float32Array) {
  if (weight <= 0) return out
  const a = out.q,
    b = to.q
  const v = 1 - weight
  for (let o = first * 4; o < last * 4; o += 4) {
    const dot = a[o] * b[o] + a[o + 1] * b[o + 1] + a[o + 2] * b[o + 2] + a[o + 3] * b[o + 3]
    let s = dot < 0 ? -weight : weight
    // Across 180 degrees, the shortest arc can suddenly reverse while
    // fading between moving clips. Pick the mix nearest the last displayed
    // orientation. Compare squared normalized dots without another sqrt.
    if (history && Math.abs(dot) < .45 && weight > .07 && weight < .93) {
      const h = history
      const start = v * (a[o]*h[o] + a[o+1]*h[o+1] + a[o+2]*h[o+2] + a[o+3]*h[o+3])
      const end = s * (b[o]*h[o] + b[o+1]*h[o+1] + b[o+2]*h[o+2] + b[o+3]*h[o+3])
      const norm = v*v + s*s, cross = 2*v*s*dot
      if ((start-end)**2*(norm+cross) > (start+end)**2*(norm-cross)) s = -s
    }
    const x = a[o] * v + b[o] * s,
      y = a[o + 1] * v + b[o + 1] * s,
      z = a[o + 2] * v + b[o + 2] * s,
      w = a[o + 3] * v + b[o + 3] * s
    const l = 1 / (Math.sqrt(x * x + y * y + z * z + w * w) || 1)
    a[o] = x * l
    a[o + 1] = y * l
    a[o + 2] = z * l
    a[o + 3] = w * l
  }
  if (history) for (let o=first*4; o<last*4; o++) history[o] = a[o]
  if (first === 0) {
    out.x += (to.x - out.x) * weight
    out.y += (to.y - out.y) * weight
    out.z += (to.z - out.z) * weight
    out.low += (to.low - out.low) * weight
  }
  return out
}

/** Add the movement of a reaction relative to its own first frame. */
export function layer(out: Pose, take: Pose, start: Pose, weight: number) {
  if (weight <= 0) return out
  const a = out.q,
    t = take.q,
    s = start.q
  for (let o = 0; o < CORE_JOINTS * 4; o += 4) {
    // delta = take * inverse(start), eased towards identity.
    const tx = t[o],
      ty = t[o + 1],
      tz = t[o + 2],
      tw = t[o + 3]
    const sx = -s[o],
      sy = -s[o + 1],
      sz = -s[o + 2],
      sw = s[o + 3]
    let x = tw * sx + tx * sw + ty * sz - tz * sy
    let y = tw * sy - tx * sz + ty * sw + tz * sx
    let z = tw * sz + tx * sy - ty * sx + tz * sw
    let w = tw * sw - tx * sx - ty * sy - tz * sz
    // alignHit preserves the recorded arc through a half-turn. Flipping
    // this delta at w=0 would reverse a partly blended wrist or face.
    x *= weight
    y *= weight
    z *= weight
    w = 1 - weight + w * weight
    const n = x*x + y*y + z*z + w*w
    if (n < 1e-10) continue
    const l = 1 / Math.sqrt(n)
    turn(a, o, x * l, y * l, z * l, w * l)
  }
  out.y += (take.y - start.y) * weight
  out.low += (take.low - start.low) * weight
  return out
}

/** Hand off only the previous hit displacement. A new shot may arrive
 * halfway through a 170-degree wrist turn. Limit the return angular
 * speed, leaving the underlying step and attacking hand on their clocks.
 * No second take, idle cost, per-joint acos or frame-dependent easing. */
export function carryHit(pose: Pose, base: Pose, last: Float32Array, dt: number) {
  const q = pose.q, b = base.q
  const catchUp = dt >= 0 && dt < .1
  const ceiling = catchUp ? Math.cos(12*dt) : 0
  const sine = catchUp ? Math.sin(12*dt) : 0
  let moving = false
  for (let o=0;o<CORE_JOINTS*4;o+=4) {
    const ax=q[o], ay=q[o+1], az=q[o+2], aw=q[o+3]
    const bx=b[o], by=b[o+1], bz=b[o+2], bw=b[o+3]
    // Express the displayed offset in model space: reaction * inverse(base).
    let x = ax*bw - aw*bx - ay*bz + az*by
    let y = ay*bw - aw*by - az*bx + ax*bz
    let z = az*bw - aw*bz - ax*by + ay*bx
    let w = aw*bw + ax*bx + ay*by + az*bz
    if (catchUp) {
      const dot = last[o]*x + last[o+1]*y + last[o+2]*z + last[o+3]*w
      if (Math.abs(dot) < ceiling) {
        // Spherical interpolation by a fixed angle on the shortest arc.
        const mix = sine / Math.sqrt(1-dot*dot)
        const delay = ceiling - Math.abs(dot)*mix
        const reach = dot < 0 ? -mix : mix
        x = last[o]*delay + x*reach
        y = last[o+1]*delay + y*reach
        z = last[o+2]*delay + z*reach
        w = last[o+3]*delay + w*reach
        q[o]=bx
        q[o+1]=by
        q[o+2]=bz
        q[o+3]=bw
        turn(q,o,x,y,z,w)
        moving = true
      }
    }
    last[o]=x
    last[o+1]=y
    last[o+2]=z
    last[o+3]=w
  }
  return moving
}

/** Premultiply one quaternion in place. */
export function turn(q: Float32Array, o: number, x: number, y: number, z: number, w: number) {
  const ax = q[o],
    ay = q[o + 1],
    az = q[o + 2],
    aw = q[o + 3]
  q[o] = w * ax + x * aw + y * az - z * ay
  q[o + 1] = w * ay - x * az + y * aw + z * ax
  q[o + 2] = w * az + x * ay - y * ax + z * aw
  q[o + 3] = w * aw - x * ax - y * ay - z * az
}

/** Rotate a run of joints about a model-space axis. The skeleton follows in `solve`. */
export function swing(pose: Pose, first: number, last: number, x: number, y: number, z: number, angle: number) {
  if (!angle) return
  const s = Math.sin(angle / 2),
    w = Math.cos(angle / 2)
  for (let k = first; k <= last; k++) turn(pose.q, k * 4, x * s, y * s, z * s, w)
}

/** A creature's own proportions, taken from its bind pose. */
export class Skeleton {
  readonly count: number
  readonly rest: Float32Array
  readonly parent: Int8Array
  private readonly align: Float32Array
  /** Hip height relative to the actor, so roots move in proportion. */
  readonly leg: number

  constructor(joints: number[][], parents: number[], actor: number[][], stiffArms = 0) {
    this.count = joints.length
    this.rest = new Float32Array(joints.length * 3)
    this.parent = Int8Array.from(parents)
    this.align = new Float32Array(joints.length * 4)
    for (let i = 0; i < joints.length; i++) {
      this.rest.set(joints[i], i * 3)
      this.align[i * 4 + 3] = 1
    }
    const lowest = (set: number[][]) => Math.min(...set.slice(0, CORE_JOINTS).map((p) => p[1]))
    this.leg = (joints[0][1] - lowest(joints)) / (actor[0][1] - lowest(actor))
    for (const [bone, child] of AIM) {
      const a = joints[child].map((v, k) => v - joints[bone][k])
      const b = actor[child].map((v, k) => v - actor[bone][k])
      arc(a[0], a[1], a[2], b[0], b[1], b[2], this.align, bone * 4)
      if (stiffArms) {
        // Keep part of an unusual arm, such as a folded raptorial leg.
        const o = bone * 4
        const w = this.align[o + 3] < 0 ? -1 : 1
        for (let k = 0; k < 3; k++) this.align[o + k] *= (1 - stiffArms) * w
        this.align[o + 3] = this.align[o + 3] * w * (1 - stiffArms) + stiffArms
        unit(this.align, o)
      }
    }
    for (const [hand, finger] of [
      [9, 10],
      [14, 15],
    ])
      for (let k = 0; k < 4; k++) this.align[finger * 4 + k] = this.align[hand * 4 + k]
  }

  /**
   * Forward kinematics. Writes each joint's model-space rotation and position,
   * in body heights, with the lowest joint resting where the actor's did.
   */
  solve(pose: Pose, turns: Float32Array, points: Float32Array, grounded = true) {
    const { rest, parent, align, count } = this
    const q = pose.q
    points[0] = pose.x + rest[0]
    points[1] = pose.y * this.leg
    points[2] = pose.z
    let low = Infinity
    for (let k = 0; k < count; k++) {
      const o = k * 4,
        p = k * 3
      const x = q[o],
        y = q[o + 1],
        z = q[o + 2],
        w = q[o + 3]
      const ax = align[o],
        ay = align[o + 1],
        az = align[o + 2],
        aw = align[o + 3]
      turns[o] = w * ax + x * aw + y * az - z * ay
      turns[o + 1] = w * ay - x * az + y * aw + z * ax
      turns[o + 2] = w * az + x * ay - y * ax + z * aw
      turns[o + 3] = w * aw - x * ax - y * ay - z * az
      if (k) {
        const u = parent[k]
        const h = u * 3
        spin(turns, u * 4, rest[p] - rest[h], rest[p + 1] - rest[h + 1], rest[p + 2] - rest[h + 2], points, p)
        points[p] += points[h]
        points[p + 1] += points[h + 1]
        points[p + 2] += points[h + 2]
      }
      if (k < CORE_JOINTS && points[p + 1] < low) low = points[p + 1]
    }
    if (!grounded) return
    const lift = pose.low - low
    for (let k = 0; k < count; k++) points[k * 3 + 1] += lift
  }
}

/** Rotate a vector by the quaternion at `o` and write it to `out`. */
export function spin(q: Float32Array, o: number, vx: number, vy: number, vz: number, out: Float32Array, p: number) {
  const x = q[o],
    y = q[o + 1],
    z = q[o + 2],
    w = q[o + 3]
  const tx = 2 * (y * vz - z * vy),
    ty = 2 * (z * vx - x * vz),
    tz = 2 * (x * vy - y * vx)
  out[p] = vx + w * tx + y * tz - z * ty
  out[p + 1] = vy + w * ty + z * tx - x * tz
  out[p + 2] = vz + w * tz + x * ty - y * tx
}

export function unit(q: Float32Array, o: number) {
  const l = 1 / (Math.sqrt(q[o] * q[o] + q[o + 1] * q[o + 1] + q[o + 2] * q[o + 2] + q[o + 3] * q[o + 3]) || 1)
  q[o] *= l
  q[o + 1] *= l
  q[o + 2] *= l
  q[o + 3] *= l
}

/** The shortest rotation that carries direction a onto direction b. */
export function arc(
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  out: Float32Array,
  o: number,
) {
  const la = Math.sqrt(ax * ax + ay * ay + az * az),
    lb = Math.sqrt(bx * bx + by * by + bz * bz)
  const l = la * lb
  if (l < 1e-9) {
    out[o] = out[o + 1] = out[o + 2] = 0
    out[o + 3] = 1
    return
  }
  let x = ay * bz - az * by,
    y = az * bx - ax * bz,
    z = ax * by - ay * bx,
    w = l + ax * bx + ay * by + az * bz
  if (w < l * 1e-4) {
    // Opposite directions: any perpendicular axis will do.
    if (Math.abs(ax) > Math.abs(az)) {
      x = -ay
      y = ax
      z = 0
    } else {
      x = 0
      y = -az
      z = ay
    }
    w = 0
  }
  out[o] = x
  out[o + 1] = y
  out[o + 2] = z
  out[o + 3] = w
  unit(out, o)
}
