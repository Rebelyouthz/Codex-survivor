import { canopyWind, grassWind } from './wind.ts'
import { FRONT_SPEED, ballisticBurst } from './pressure.ts'
import * as THREE from 'three'
import type { CombatEvent, CombatSim } from './combat.ts'

/**
 * What the ground remembers. One small map of the place holds, for every third of a metre, how the grass leans, how
 * flat it lies and whether a blade or a fire has been there. Steps, shots, blows and blasts write to it; grass,
 * flowers and the soil itself read it on the card. A step costs a few numbers here and nothing per blade.
 *
 * The lean is a spring, so grass that is pushed swings back past upright and settles. What is trodden rises again,
 * but not all the way: the way somebody walked stays in the field, and wears deeper the more feet follow it.
 */
export const TURF = { cells: 256, cell: 0.32 }
const N = TURF.cells,
  MASK = N - 1,
  SPAN = N * TURF.cell
// Three uploads a separate strip per texture row. A few rows for footsteps
// are cheaper than the entire field. Keep a crowded fight to one GL call.
const ROW = N * 4
const STRIPS = 6
/** Radians per second, and how much of the swing each second takes away. */
const STIFF = 13.5,
  LOSS = 5.4,
  /** How soon trodden grass has risen as far as it will. */
  RISE = 2.55,
  /** One pass of feet, and the most that feet can do. */
  PASS = 0.29,
  WORN = 0.65,
  /** Seconds until half of a path has grown out. */
  HEAL = 85
const clamp = (v: number, low: number, high: number) => (v < low ? low : v > high ? high : v)

export class Turf {
  private readonly leanX = new Float32Array(N * N)
  private readonly leanZ = new Float32Array(N * N)
  private readonly rushX = new Float32Array(N * N)
  private readonly rushZ = new Float32Array(N * N)
  /** Which way it was trodden. */
  private readonly wayX = new Float32Array(N * N)
  private readonly wayZ = new Float32Array(N * N)
  private readonly flat = new Float32Array(N * N)
  private readonly worn = new Float32Array(N * N)
  /** 0 whole, 0.5 cut down, 1 burnt off. */
  private readonly harm = new Float32Array(N * N)
  private readonly moving = new Int32Array(N * N)
  private readonly awake = new Uint8Array(N * N)
  /** Where each foe last put its foot down, two numbers to a foe. */
  private readonly steps = new Float32Array(256 * 2)
  private count = 0
  private healed = 0
  private since = 0
  private frame = 0
  readonly bytes = new Uint8Array(N * N * 4)
  private readonly packed = new Uint32Array(this.bytes.buffer)
  private first = N
  private last = -1
  private fullPending = true
  private readonly rows = Array.from({ length: STRIPS }, () => ({ start: 0, count: ROW }))
  readonly map: THREE.DataTexture
  /** Something shook the ground here: the trees around it answer. Set by the world. */
  onShock?: (x: number, z: number, radius: number, power: number, inner?: number, outer?: number) => void
  private focusX = 0
  private focusZ = 0
  private fronts = Array.from({ length: 10 }, () => ({ x: 0, z: 0, r: 0, burn: 0, front: 0, priority: 0 }))
  private wave(x: number, z: number, radius: number, hot: boolean) {
    let target = this.fronts[0]
    for (const slot of this.fronts) {
      if (!slot.r) {
        target = slot
        break
      }
      if (slot.priority > target.priority) target = slot
    }
    const priority = (x - this.focusX) ** 2 + (z - this.focusZ) ** 2
    if (target.r && priority > target.priority) return
    target.x = x
    target.z = z
    target.r = Math.min(9, radius)
    target.burn = hot ? target.r * 0.56 : 0
    target.front = 0
    target.priority = priority
  }
  /** Blades cut through standing grass: loose straws fly. Set by the world. */
  onMown?: (x: number, z: number, dx: number, dz: number, straws: number) => void

  constructor() {
    this.map = new THREE.DataTexture(this.bytes, N, N)
    this.map.name = 'turf'
    this.map.wrapS = this.map.wrapT = THREE.RepeatWrapping
    this.map.magFilter = this.map.minFilter = THREE.LinearFilter
    this.map.userData.shared = true
    this.map.onUpdate = () => { this.fullPending = false }
    this.reset()
  }

  /** How many cells still move. */
  get restless() {
    return this.count
  }
  private at(x: number, z: number) {
    return ((Math.floor(z / TURF.cell) + N / 2) & MASK) * N + ((Math.floor(x / TURF.cell) + N / 2) & MASK)
  }
  read(x: number, z: number) {
    const i = this.at(x, z)
    return { x: this.leanX[i]!, z: this.leanZ[i]!, flat: this.flat[i]!, worn: this.worn[i]!, harm: this.harm[i]! }
  }

  /** Water and cooling rock close behind the foot: there the steps show for a breath and nothing stays. */
  private forgets = false
  /** A new place: nobody has walked here yet. */
  reset(forgets = false) {
    this.forgets = forgets
    for (const slot of this.fronts) slot.r = 0
    for (const field of [
      this.leanX,
      this.leanZ,
      this.rushX,
      this.rushZ,
      this.wayX,
      this.wayZ,
      this.flat,
      this.worn,
      this.harm,
      this.awake,
    ])
      field.fill(0)
    this.count = 0
    for (let i = 0; i < this.bytes.length; i += 4) {
      this.bytes[i] = this.bytes[i + 1] = 128
      this.bytes[i + 2] = this.bytes[i + 3] = 0
    }
    this.since = 0
    this.resend()
  }

  /** The GPU has no previous image on first use or after context loss. */
  resend() {
    this.first = N
    this.last = -1
    this.fullPending = true
    this.map.clearUpdateRanges()
    this.map.needsUpdate = true
  }

  private send() {
    // Include rows queued during a missed draw. Keep a pending full upload
    // intact until Three actually consumes it, even behind a dialog.
    const pending = this.map.updateRanges
    if (pending.length) {
      this.first = Math.min(this.first, pending[0].start / ROW)
      this.last = Math.max(this.last, pending[pending.length - 1].start / ROW)
    }
    if (this.fullPending || this.last - this.first >= STRIPS) return this.resend()
    this.map.clearUpdateRanges()
    for (let i = this.first; i <= this.last; i++) {
      const strip = this.rows[i - this.first]
      strip.start = i * ROW
      pending.push(strip)
    }
    this.first = N
    this.last = -1
    this.map.needsUpdate = true
  }

  private wake(i: number) {
    if (this.awake[i]) return
    this.awake[i] = 1
    this.moving[this.count++] = i
  }

  /** Feet, paws and falling bodies. The grass lies down the way they went and away from where they stood. */
  tread(x: number, z: number, dx: number, dz: number, radius: number, weight: number, part = false) {
    const r = radius + TURF.cell * 0.5
    const brush = part && !this.forgets && (dx !== 0 || dz !== 0)
    const x0 = Math.floor((x - r) / TURF.cell),
      x1 = Math.floor((x + r) / TURF.cell),
      z0 = Math.floor((z - r) / TURF.cell),
      z1 = Math.floor((z + r) / TURF.cell)
    for (let cz = z0; cz <= z1; cz++)
      for (let cx = x0; cx <= x1; cx++) {
        const ox = (cx + 0.5) * TURF.cell - x,
          oz = (cz + 0.5) * TURF.cell - z
        const far = Math.sqrt(ox * ox + oz * oz)
        const press = clamp((r - far) / (r * 0.55), 0, 1)
        if (press <= 0) continue
        const i = ((cz + N / 2) & MASK) * N + ((cx + N / 2) & MASK)
        if (press > this.flat[i]!) {
          // Newly pressed: note the way, and count this pass toward the path.
          const out = far > 0.05 ? 0.62 / far : 0
          // A moving leg parts stems on either side of the stride. Give
          // the spring one impulse as the leading edge reaches this cell.
          const across = brush ? (oz * dx - ox * dz) * 3.2 / radius : 0
          const wx = brush ? dx - dz * across : dx + ox * out,
            wz = brush ? dz + dx * across : dz + oz * out,
            long = Math.sqrt(wx * wx + wz * wz)
          if (long > 0.01) {
            this.wayX[i] = wx / long
            this.wayZ[i] = wz / long
            if (brush && !this.awake[i])
              this.kick(i, 2.8 * this.wayX[i]!, 2.8 * this.wayZ[i]!)
          }
          if (!this.forgets && this.flat[i]! < this.worn[i]! + 0.25)
            this.worn[i] = Math.min(WORN, this.worn[i]! + PASS * weight * press * (1 - this.worn[i]!))
          this.flat[i] = press
        }
        this.wake(i)
      }
  }

  private kick(i: number, x: number, z: number) {
    this.rushX[i] = clamp(this.rushX[i]! + x, -16, 16)
    this.rushZ[i] = clamp(this.rushZ[i]! + z, -16, 16)
    this.wake(i)
  }

  /** Air that is thrown outward: a blast, a slam, a landing. `burn` leaves its mark in the middle. */
  blast(x: number, z: number, radius: number, power: number, burn = 0, inner = 0, outer = radius) {
    const r = Math.min(radius, 9)
    const extent = Math.min(r, outer),
      cell = TURF.cell
    for (let cz = Math.floor((z - extent) / cell); cz <= Math.floor((z + extent) / cell); cz++) {
      const oz = (cz + 0.5) * cell - z
      if (Math.abs(oz) >= extent) continue
      const half = Math.sqrt(extent * extent - oz * oz)
      const gap = Math.abs(oz) < inner ? Math.sqrt(inner * inner - oz * oz) : 0
      const end = Math.floor((x + half) / cell)
      for (let cx = Math.floor((x - half) / cell); cx <= end; cx++) {
        const ox = (cx + 0.5) * cell - x
        if (ox < gap && ox > -gap) {
          cx = Math.max(cx, Math.floor((x + gap) / cell - 0.5) - 1)
          continue
        }
        const far = Math.sqrt(ox * ox + oz * oz)
        if (far >= extent || far < inner) continue
        const i = ((cz + N / 2) & MASK) * N + ((cx + N / 2) & MASK)
        const near = 1 - far / r,
          push = (power * near * (0.4 + 0.6 * near)) / Math.max(0.2, far)
        this.kick(i, ox * push, oz * push)
        if (!burn) continue
        const ragged = 0.8 + 0.4 * Math.sin(cx * 2.7 + cz * 1.9) * Math.sin(cz * 3.1 - cx)
        const char = clamp((burn * ragged - far) / (burn * 0.5), 0, 1)
        if (char > 0) this.harm[i] = Math.max(this.harm[i]!, 0.5 + 0.5 * char)
      }
    }
  }

  /** What flies low over the field drags the air along and parts the grass to either side. */
  pass(x: number, z: number, dx: number, dz: number, power: number) {
    const px = -dz,
      pz = dx
    for (let k = -1; k <= 1; k++) {
      const i = this.at(x + px * k * TURF.cell, z + pz * k * TURF.cell)
      const drag = power * (k ? 0.45 : 0.8),
        part = power * 0.6 * k
      this.kick(i, dx * drag + px * part, dz * drag + pz * part)
    }
  }

  /** A blade through the grass: what it reaches is cut, and falls the way the edge went. Returns the cells cut. */
  mow(x: number, z: number, aimX: number, aimZ: number, near: number, reach: number, arc: number, way: number) {
    const limit = Math.cos(Math.min(Math.PI, arc))
    let cut = 0
    const c0 = Math.floor((x - reach) / TURF.cell),
      c1 = Math.floor((x + reach) / TURF.cell),
      z0 = Math.floor((z - reach) / TURF.cell),
      z1 = Math.floor((z + reach) / TURF.cell)
    for (let cz = z0; cz <= z1; cz++)
      for (let cx = c0; cx <= c1; cx++) {
        const ox = (cx + 0.5) * TURF.cell - x,
          oz = (cz + 0.5) * TURF.cell - z
        const far = Math.sqrt(ox * ox + oz * oz)
        if (far > reach || far < near || ox * aimX + oz * aimZ < limit * far) continue
        const i = ((cz + N / 2) & MASK) * N + ((cx + N / 2) & MASK)
        const edge = clamp((reach - far) / 0.5, 0, 1)
        this.kick(
          i,
          ((-oz * way + ox * 0.35) / Math.max(0.3, far)) * 6 * edge,
          ((ox * way + oz * 0.35) / Math.max(0.3, far)) * 6 * edge,
        )
        const deep = 0.5 * edge * (0.55 + 0.45 * Math.sin(cx * 5.1 + cz * 3.3) ** 2)
        if (deep > this.harm[i]! + 0.06) {
          this.harm[i] = Math.min(0.5, this.harm[i]! + deep * 0.62)
          cut++
        }
      }
    return cut
  }

  /** Everybody who stands in the field, and everything that flies through it. */
  bodies(sim: CombatSim) {
    this.frame++
    const { x: hx, y: hy } = sim.player
    this.focusX = hx
    this.focusZ = hy
    for (const foe of sim.enemies) {
      // A third of them each time is enough: nobody crosses a cell in three pictures.
      if (!foe.active || (foe.id + this.frame) % 3 || foe.z > 0.35 || foe.kind === 'wing') continue
      if (Math.abs(foe.x - hx) > 22 || Math.abs(foe.y - hy) > 20) continue
      const o = (foe.id & 255) * 2
      const dx = foe.x - this.steps[o]!,
        dy = foe.y - this.steps[o + 1]!
      const far = Math.sqrt(dx * dx + dy * dy)
      this.steps[o] = foe.x
      this.steps[o + 1] = foe.y
      const k = far > 0.004 && far < 1.5 ? 1 / far : 0
      const wide = foe.radius
      this.tread(foe.x, foe.y, dx * k, dy * k, clamp(wide * 0.8, 0.26, 1.3), clamp(wide, 0.35, 1.6))
    }
    let seen = 0
    for (let slot = sim.nextProjectile(0); slot >= 0; slot = sim.nextProjectile(slot + 1)) {
      const shot = sim.projectiles[slot]
      if (++seen > 220) break
      if (shot.z > 1.7 || Math.abs(shot.x - hx) > 20 || Math.abs(shot.y - hy) > 18) continue
      const speed = Math.sqrt(shot.vx * shot.vx + shot.vy * shot.vy)
      if (speed < 1) continue
      this.pass(shot.x, shot.y, shot.vx / speed, shot.vy / speed, clamp(speed * 0.05 + shot.radius * 2, 0.7, 3.4))
    }
  }

  /** What an event of the fight does to the field around it. */
  feel(event: CombatEvent) {
    const { x, y, dx, dy } = event
    switch (event.type) {
      case 'attack': {
        if (event.weapon === 'enemy') {
          if (event.message === 'Rake') this.mow(x, y, dx, dy, 0.3, 1.7, 1.1, 1)
          else if (event.strike) this.blast(x + dx * 0.8, y + dy * 0.8, clamp(event.strikeReach ?? 1.6, 1, 4), 5)
          return
        }
        if (event.weapon === 'katana') {
          const way = (event.bladeStep ?? 0) % 2 ? 1 : -1
          const stab = event.message === 'stab' || event.message === 'execution'
          const cut = stab
            ? this.mow(x, y, dx, dy, 0.4, 2.5, 0.22, way)
            : this.mow(x, y, dx, dy, 0.35, 2.25, event.message === 'spin' ? Math.PI : 1.25, way)
          if (cut > 2) this.onMown?.(x + dx * 1.3, y + dy * 1.3, dx, dy, Math.min(8, 2 + (cut >> 2)))
        } else if (event.weapon === 'censer') this.blast(x + dx * 1.2, y + dy * 1.2, 2.2, 6)
        else {
          // The breath of the muzzle flattens a cone before it.
          for (let i = 1; i <= 5; i++) this.pass(x + dx * i * 0.4, y + dy * i * 0.4, dx, dy, 5.4 - i * 0.7)
        }
        return
      }
      case 'host':
        if (event.source === 'land') this.blast(x, y, event.power * 1.4, 8)
        else if (event.source === 'doom') this.blast(x, y, 9, 10)
        else if (event.source === 'knock' || event.source === 'tap' || event.source === 'stuck') this.blast(x, y, 4, 7)
        return
      case 'special':
        if (event.weapon === 'katana') {
          const cut = this.mow(x, y, dx, dy, 0.3, 3, Math.PI, 1)
          if (cut > 2) this.onMown?.(x, y, 0, 0, 12)
        }
        this.blast(x, y, 3.2, 7)
        return
      case 'explosion': {
        if (ballisticBurst(event))
          return this.wave(x, y, event.power, event.element === 'fire' || event.weapon === 'rocket')
        const ceremony = event.source === 'chest' || event.source === 'cache' || !!event.source?.startsWith('trial')
        const reach = clamp(event.power, 1.2, 5)
        const hot = !ceremony && event.element !== 'ice' && event.element !== 'physical'
        this.blast(x, y, ceremony ? 3.4 : reach * 2, ceremony ? 7 : 13, hot ? reach * 0.62 : 0)
        this.onShock?.(x, y, reach * 1.9, ceremony ? 0.5 : 1.25)
        return
      }
      case 'surge':
        this.blast(x, y, 9, 15)
        this.onShock?.(x, y, 11, 1.3)
        return
      case 'power':
        if (event.powerPhase === 'cast') return
        if (event.powerId === 'meteor') return this.wave(x, y, event.power, true)
        this.blast(
          x,
          y,
          clamp(event.power * 1.4, 2, 9),
          12,
          event.element === 'fire' ? clamp(event.power * 0.5, 0.8, 3) : 0,
        )
        this.onShock?.(x, y, clamp(event.power * 1.4, 2, 9), 1.1)
        return
      case 'dash':
        for (let i = 0; i < 4; i++) this.pass(x + dx * i * 0.45, y + dy * i * 0.45, dx, dy, 6)
        return
      case 'parry':
        this.blast(x, y, 2.4, 7)
        return
      case 'kill':
        // The body goes down here, and the grass under it with the body.
        this.tread(x, y, dx, dy, clamp((event.defeatedRadius ?? 0.45) * 1.25, 0.4, 2), 0.9)
        if ((event.defeatedRadius ?? 0) > 0.8) this.blast(x, y, 3, 6)
        return
    }
  }

  /** Swing, rise and heal. Only what moves is touched. */
  update(delta: number) {
    const dt = Math.min(delta, 1 / 24)
    if (dt <= 0) return
    for (const slot of this.fronts) {
      if (!slot.r) continue
      const next = Math.min(slot.r, slot.front + FRONT_SPEED * delta)
      this.blast(slot.x, slot.z, slot.r, 13, slot.burn, slot.front, next)
      this.onShock?.(slot.x, slot.z, slot.r, 1.25, slot.front, next)
      slot.front = next
      if (next >= slot.r) slot.r = 0
    }
    const calm = Math.exp(-LOSS * dt),
      pull = STIFF * STIFF * dt,
      rise = 1 - Math.exp(-RISE * dt)
    const { leanX, leanZ, rushX, rushZ, flat, worn, moving, awake } = this
    let kept = 0
    for (let n = 0; n < this.count; n++) {
      const i = moving[n]!
      let vx = rushX[i]!,
        vz = rushZ[i]!,
        x = leanX[i]!,
        z = leanZ[i]!
      vx = (vx - x * pull) * calm
      vz = (vz - z * pull) * calm
      x = clamp(x + vx * dt, -1, 1)
      z = clamp(z + vz * dt, -1, 1)
      // Neighbouring tufts stand up at slightly different rates.
      const riseHere = rise * (0.81 + ((i ^ (i >>> 8)) & 7) * 0.055)
      const down = flat[i]! + (worn[i]! - flat[i]!) * riseHere
      const still = Math.abs(x) + Math.abs(z) < 0.006 && Math.abs(vx) + Math.abs(vz) < 0.05 && down - worn[i]! < 0.004
      if (still) {
        x = z = vx = vz = 0
        flat[i] = worn[i]!
        awake[i] = 0
      } else {
        flat[i] = down
        moving[kept++] = i
      }
      leanX[i] = x
      leanZ[i] = z
      rushX[i] = vx
      rushZ[i] = vz
      this.write(i)
    }
    this.count = kept
    // Old paths grow out, a few cells at a time.
    const turns = N * N
    const some = Math.min(4096, Math.ceil(dt * 4000))
    const fade = Math.pow(0.5, turns / 4000 / HEAL)
    for (let k = 0; k < some; k++) {
      const i = (this.healed = (this.healed + 1) % turns)
      if (awake[i] || worn[i] === 0) continue
      worn[i] = worn[i]! < 0.03 ? 0 : worn[i]! * fade
      flat[i] = worn[i]!
      this.write(i)
    }
    // Once for every sixtieth of a second is enough, however fast the screen is.
    this.since += delta
    if (this.last >= 0 && this.since > 1 / 75) {
      this.since = 0
      this.send()
    }
  }

  private write(i: number) {
    const { bytes, flat } = this
    const old = this.packed[i]
    const f = flat[i]!,
      upright = 1 - f,
      laid = this.forgets ? 0 : Math.min(1, f * 1.12)
    const o = i * 4
    bytes[o] = 128 + 127 * clamp(this.leanX[i]! * (0.35 + 0.65 * upright) + this.wayX[i]! * laid, -1, 1)
    bytes[o + 1] = 128 + 127 * clamp(this.leanZ[i]! * (0.35 + 0.65 * upright) + this.wayZ[i]! * laid, -1, 1)
    bytes[o + 2] = 255 * f
    bytes[o + 3] = 255 * this.harm[i]!
    // Springs can move less than one encoded step. Keep simulating them,
    // but do not pay for a transfer unless the GPU will see the difference.
    if (this.last - this.first >= STRIPS || old === this.packed[i]) return
    const row = Math.floor(i / N)
    this.first = Math.min(this.first, row)
    this.last = Math.max(this.last, row)
  }
}

export const turf = new Turf()

const uniforms = { turfMap: { value: turf.map } }
/** For the ground shader: `turfAt(place)` gives lean x, lean z, flatness and harm. */
export const TURF_GLSL = /* glsl */ `
uniform sampler2D turfMap;
vec4 turfAt(vec2 place) {
  vec4 t = texture2D(turfMap, place * ${(1 / SPAN).toFixed(8)} + 0.5);
  t.xy = (t.xy * 255.0 - 128.0) / 127.0;
  return t;
}
`
export const readsTurf = (shader: { uniforms: Record<string, THREE.IUniform> }) =>
  Object.assign(shader.uniforms, uniforms)

// Work in blade-local coordinates. Rotate the centreline about the *individual*
// root, preserving its length and taper. A folded blade flexes most at its
// tip. Roots never evaluate the breeze or leave the soil.
const bendStem = /* glsl */ `
  float tip = stem.z;
  if (tip > 0.) {
    float pushed = min(1., length(field.xy));
    vec2 breeze = grassWind(root.xz, windTime, stem.w);
    vec2 force = field.xy * (.78 + .22 * tip)
      + breeze * ((.18 + .82 * tip) * (1. - .82 * cut) * (1. - max(field.z, pushed)));
    vec2 local = vec2(dot(instanceMatrix[0].xz, force), dot(instanceMatrix[2].xz, force))
      * inversesqrt(dot(instanceMatrix[0].xz, instanceMatrix[0].xz));
    vec3 rest = vec3(stem.xy, position.y);
    vec3 bent = vec3(stem.xy * (1. - .9 * pushed) + local * position.y, position.y * (1. - .86 * pushed));
    bent *= sqrt(dot(rest, rest) / max(dot(bent, bent), 1.e-8)) * (1. - .62 * cut - .2 * burnt);
    transformed.xz += bent.xy - stem.xy;
    transformed.y = bent.z;
  }
  #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA) || defined(USE_INSTANCING_COLOR)
    vColor.rgb *= mix(vec3(.79, .84, .89), vec3(1.12, 1.07, .97), tip * (1. - cut));
  #endif
`

// A blossom is a whole mesh at the top of an implicit stalk. All its
// petals travel together, including on non-uniformly scaled instances.
const bendFlower = /* glsl */ `
  float height = root.y * (1. - .6 * cut);
  vec2 lean = field.xy + grassWind(root.xz, windTime, .5) * (.74 - .65 * field.z);
  vec3 axis = normalize(vec3(lean.x, 1. - .8 * min(1., length(lean)), lean.y));
  vec3 world = axis * height;
  world.y += .03 - root.y;
  transformed *= 1. - burnt;
  for (int i = 0; i < 3; i++)
    transformed[i] += dot(instanceMatrix[i].xyz, world) / dot(instanceMatrix[i].xyz, instanceMatrix[i].xyz);
`

// The submerged abbey keeps its rolling current.
const driftKelp = /* glsl */ `
  vec3 air = canopyWind(root.xz, windTime);
  vec2 lean = field.xy + air.xy * (1. - field.z * .85);
  float far = length(lean);
  vec2 way = far > .001 ? lean / far : vec2(0.);
  float tall = position.y * (1. - .62 * cut - .2 * burnt);
  float bow = min(far, 1.15) * (.75 + 1.05 * clamp(position.y * 1.9, 0., 1.)) * (.88 + .24 * fract(root.x * 7.3 + root.z * 3.1));
  bow = min(bow, 1.46);
  vec2 off = way * tall * sin(bow) / length(instanceMatrix[1].xyz);
  transformed.x += dot(instanceMatrix[0].xz, off);
  transformed.z += dot(instanceMatrix[2].xz, off);
  transformed.y = tall * cos(bow);
  #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA) || defined(USE_INSTANCING_COLOR)
    float tip = clamp(position.y * 2., 0., 1.) * (1. - cut);
    vColor.rgb *= mix(vec3(.79, .84, .92), vec3(1.08, 1.06, 1.) + tip * vec3(.17, .092, .03), air.z);
  #endif
`

/** Keep ambient motion, footsteps, cuts and fire in one instanced pass. */
export function bowing(material: THREE.Material, wind: { value: number }, kind: 'grass' | 'flower' | 'kelp' = 'grass') {
  material.customProgramCacheKey = () => 'bowing ' + kind
  material.onBeforeCompile = (shader) => {
    shader.uniforms.windTime = wind
    readsTurf(shader)
    if (kind === 'grass') {
      // Keep leaf lighting continuous when a moving edge turns away from
      // the camera. Undo Lambert's back-face flip for these thin blades.
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal *= faceDirection;',
      )
    }
    shader.vertexShader =
      'uniform float windTime;\n' + (kind === 'grass' ? 'attribute vec4 stem;\n' : '') +
      TURF_GLSL + (kind === 'kelp' ? canopyWind : grassWind) +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        {
          vec3 root = instanceMatrix[3].xyz;
          vec4 field = turfAt(root.xz);
          float cut = min(field.w * 2., 1.), burnt = max(field.w * 2. - 1., 0.);
          ${kind === 'grass' ? bendStem : kind === 'kelp' ? driftKelp : bendFlower}
          #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA) || defined(USE_INSTANCING_COLOR)
            ${kind === 'flower' ? '' : 'vColor.rgb = mix(vColor.rgb, vColor.rgb * vec3(1.32, 1.1, 0.62) + vec3(0.03, 0.024, 0.0), min(1.0, field.z * 1.1));'}
            vColor.rgb = mix(vColor.rgb, vec3(0.035, 0.03, 0.026), burnt * 0.94);
          #endif
        }`,
      )
  }
}
