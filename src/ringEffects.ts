import { upload, uploadBatch } from './instanceUpload.ts'
import * as T from 'three'
import { unitStone, weathered } from './nature.ts'
import type { RingDuel } from './ringbreaker.ts'
import type { CombatSim } from './combat.ts'

const tau = 2 * Math.PI
const ease = T.MathUtils.smoothstep

/** The same fault lines and stone fragments at any playback speed, including on a missed frame. */
function dice(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

/** Red is tileable turbulence. Green and blue are the fracture and its raised, light-catching edge. */
function faultMap() {
  const size = 256
  const pixels = new Uint8Array(size * size * 4)
  const rand = dice(972)
  for (let cells = 4, weight = 118; cells <= 128; cells *= 2, weight *= 0.53) {
    const grid = Float32Array.from({ length: cells * cells }, rand)
    const step = size / cells
    const blend = Float32Array.from({ length: step }, (_, i) => ease(i, 0, step))
    for (let row = 0; row < size; row++) {
      const i = Math.floor(row / step) * cells
      const j = (i + cells) % grid.length
      const v = blend[row % step]
      for (let col = 0; col < size; col++) {
        const k = Math.floor(col / step)
        const m = (k + 1) % cells
        const u = blend[col % step]
        const a = grid[i + k] * (1 - u) + grid[i + m] * u
        const b = grid[j + k] * (1 - u) + grid[j + m] * u
        pixels[(row * size + col) * 4] += Math.round((a * (1 - v) + b * v) * weight)
      }
    }
  }
  function fissure(x: number, y: number, angle: number, reach: number, thickness: number, fork: boolean) {
    while (reach > 0) {
      const a = angle + (rand() - 0.5) * 1.65
      const n = Math.min(reach, 3 + Math.floor(12 * rand()))
      const w = Math.min(thickness, reach * 0.095)
      for (let t = 0; t < n; t++) {
        x += Math.sin(a)
        y += Math.cos(a)
        for (let py = Math.floor(y - w); py <= y + w + 1; py++)
          for (let px = Math.floor(x - w); px <= x + w + 1; px++) {
            if (px < 1 || px >= size - 1 || py < 1 || py >= size - 2) continue
            const cover = Math.round(255 * ease(w + 0.7 - Math.hypot(x - px, y - py), 0, 1))
            const p = (py * size + px) * 4
            pixels[p + 1] = Math.max(pixels[p + 1], cover)
            pixels[p + size * 4 + 2] = Math.max(pixels[p + size * 4 + 2], cover)
          }
      }
      if (fork && rand() < 0.31) fissure(x, y, a + (rand() < 0.5 ? -1 : 1), 11 + 0.38 * reach, 0.7, false)
      reach -= n
      thickness *= 0.94
    }
  }
  for (let k = 0; k < 13; k++)
    fissure(128, 128, ((k + rand() * 0.6) * tau) / 13, 61 + rand() * 78, 1 + rand() * 2, true)
  const texture = new T.DataTexture(pixels, size, size)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.magFilter = T.LinearFilter
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.generateMipmaps = texture.needsUpdate = true
  return texture
}

const vertex = /* glsl */ `
  attribute vec4 center, shape;
  varying vec2 at;
  varying float elevation;
  varying vec4 style;
  void main() {
    at = position.xy;
    float kind = center.w;
    float s = sin(shape.z), c = cos(shape.z);
    vec2 shift = mat2(c,s,-s,c) * (at * shape.xy);
    vec4 eye = modelViewMatrix * vec4(center.xyz,1.);
    elevation = center.y + dot(viewMatrix[1].xy, shift);
    if (kind < .5) eye += modelViewMatrix * vec4(shift.x,0.,-shift.y,0.);
    else eye.xy += shift;
    style = vec4(kind,shape.w,shape.z,smoothstep(.32,1.7,-eye.z));
    gl_Position = projectionMatrix * eye;
  }
`

const fragment = /* glsl */ `
  uniform sampler2D field;
  varying vec2 at;
  varying float elevation;
  varying vec4 style;
  void main() {
    float type = style.x;
    float age = style.y;
    float r = length(at);
    float cover = 1. - smoothstep(.5,.99,r);
    vec4 ink;
    if (type < -.5) {
      ink = vec4(.008,.006,.003,age * (1. - smoothstep(.08,1.,r)));
    } else if (type < .5) {
      vec3 bed = texture2D(field,.5 + at*.5).rgb;
      float grit = texture2D(field, at*2.7).r;
      float edge = r + .31*(bed.x-.5) + .1*(grit-.5);
      float pit = 1. - smoothstep(.26,.65,edge);
      float fracture = bed.g * (1. - smoothstep(.63,1.,r));
      float flash = (1. - smoothstep(.08,.38,age)) * smoothstep(.025,.12,age);
      vec3 soil = vec3(.14,.093,.05) * (.13 + grit*grit*1.3) * smoothstep(.03,.52,edge);
      soil += vec3(.24,.18,.12)*bed.b*(1.-pit);
      vec3 seam = vec3(.004,.003,.002) + vec3(1.9,.61,.09)*flash*(.26+grit);
      float halo = textureLod(field,.5+at*.5,3.).g * cover * flash;
      soil += vec3(.93,.235,.03)*halo;
      float spread = 1. - smoothstep(.14+age*5.,.21+age*5.,r);
      ink = vec4(mix(soil,seam,fracture),spread*max(.92*pit + halo*(1.-pit), max(fracture, .45*cover*bed.b)));
    } else if (type < 1.5 || type > 2.5) {
      vec2 uv = at*.43 + vec2(style.z, -age*.27);
      float billow = texture2D(field, uv).r;
      float cloud = texture2D(field, uv*1.7 + vec2(billow*.31,age*.38)).r;
      float grain = texture2D(field, uv*4. + cloud*.27).r;
      float density = .52*billow + .33*cloud + .15*grain;
      float falloff = 1. - smoothstep(.045,.97,r + .47*(density-.45));
      float light = smoothstep(.28,.74,density);
      vec3 dust = mix(vec3(.065,.057,.046),vec3(.55,.45,.32),light);
      dust += vec3(.34,.13,.024) * (1.-smoothstep(.0,.32,age));
      float fade = smoothstep(0.,.09,age)*(1.-smoothstep(.19,1.,age));
      float air = smoothstep(-.032,.22,elevation);
      float alpha = falloff*fade*style.w*air*(.16+.76*light);
      if (type > 2.5) {
        dust = mix(vec3(.045,.038,.03),vec3(.39,.42,.42),light);
        alpha *= .62;
      }
      ink = vec4(dust,alpha);
    } else {
      float inner = 1. - smoothstep(.03,.33,r);
      ink = vec4(mix(vec3(1.,.23,.024),vec3(3.,1.95,.58),inner),style.w*age*(.29*cover+.71*inner));
    }
    gl_FragColor = ink;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

const QUADS = 384

/** One transparent pass. Ground stamps first, then ambient shadows, rolling dust and sparks. */
class Sheets {
  readonly geometry = new T.InstancedBufferGeometry()
  private centers = new T.InstancedBufferAttribute(new Float32Array(QUADS * 4), 4).setUsage(T.DynamicDrawUsage)
  private shapes = new T.InstancedBufferAttribute(new Float32Array(QUADS * 4), 4).setUsage(T.DynamicDrawUsage)
  readonly mesh = new T.Mesh(
    this.geometry,
    new T.ShaderMaterial({
      uniforms: { field: { value: faultMap() } },
      transparent: true,
      depthWrite: false,
      vertexShader: vertex,
      fragmentShader: fragment,
    }),
  )
  count = 0
  constructor() {
    this.mesh.name = 'Fissures and dust'
    this.mesh.frustumCulled = false
    this.geometry.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3))
    // Ground quads face upwards and billboards towards the camera.
    this.geometry.setIndex([0, 1, 2, 2, 1, 3])
    this.geometry.setAttribute('center', this.centers)
    this.geometry.setAttribute('shape', this.shapes)
    this.geometry.instanceCount = 0
  }
  put(type: number, x: number, y: number, z: number, w: number, h: number, spin: number, age: number) {
    if (this.count === QUADS) return
    this.centers.setXYZW(this.count, x, y, z, type)
    this.shapes.setXYZW(this.count++, w, h, spin, age)
  }
  flush() {
    this.geometry.instanceCount = this.count
    upload(this.centers, 0, this.count)
    upload(this.shapes, 0, this.count)
    this.count = 0
  }
}

type Break = 'pit' | 'surge' | 'step' | 'uproot' | 'shatter' | 'shoulder' | 'collapse' | 'land'
type Impact = { kind: Break; x: number; y: number; z: number; birth: number; power: number; seed: number }
const resting: Partial<Record<Break, number>> = { surge: 17, uproot: 4, shatter: 13, collapse: 10 }
const capacity = 256

// Taper the ends into split shale. Different tumbles expose either the broken or the weathered face.
function wedge() {
  const shape = unitStone(115, 1, 0.6, 0.8, { cuts: 13, round: 0.28, bite: 0.4, steps: 3 })
  const p = shape.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    p.setXYZ(i, x + z * 0.18, y * (0.79 - 0.64 * x) + z * 0.19, z * (0.78 - x * 0.58))
  }
  shape.computeVertexNormals()
  return shape
}

export class RingEffects {
  readonly root = new T.Group()
  private readonly sheets = new Sheets()
  private readonly stones = new T.InstancedMesh(
    wedge(),
    weathered(new T.MeshStandardMaterial({ roughness: 0.87, vertexColors: true }), {
      map: 'rock',
      span: 1.25,
      relief: 0.32,
      own: true,
      settles: false,
    }),
    capacity,
  )
  private readonly chip = new T.Object3D()
  private readonly tint = new T.Color()
  private readonly events: Impact[] = []
  private last?: RingDuel
  private motion = ''
  private tick = -1
  private clock = -1
  private quiet = false
  private fallen = 0
  private stride = 0
  private dynamicUntil = 0

  constructor() {
    this.stones.name = 'Shattered sarsens'
    this.stones.frustumCulled = false
    this.stones.receiveShadow = true
    this.stones.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.stones.setColorAt(0, this.tint)
    this.stones.instanceColor!.setUsage(T.DynamicDrawUsage)
    this.stones.count = 0
    this.root.add(this.stones, this.sheets.mesh)
  }
  sync(d: RingDuel, _sim: CombatSim, shoulder: T.Vector3, quiet: boolean, hand: T.Vector3, foot: T.Vector3) {
    if (this.last !== d || d.clock < this.clock) {
      this.last = d
      this.motion = ''
      this.stride = this.dynamicUntil = 0
      this.events.length = this.stones.count = this.sheets.geometry.instanceCount = this.fallen = 0
      this.tick = this.clock = -1
    }
    this.root.visible = d.mode !== 'sleep'
    if (!this.root.visible) return
    const motion = d.finishing ? String(d.phase) + d.moving : d.mode
    if (this.motion !== motion || this.tick > d.age) this.tick = -1
    else if (this.clock === d.clock && this.tick === d.age && this.quiet === quiet) return
    const at = (beat: number) => this.tick < beat && d.age >= beat
    const hit = (kind: Break, x: number, z: number, power: number, beat: number, y = 0) => {
      const birth = d.clock - (d.age - beat)
      const seed = Math.floor(x * 4261 + z * 17389) + birth * 541
      this.dynamicUntil = birth + 180
      this.events.push({ kind, x, y, z, birth, power, seed })
    }

    if (d.mode === 'rise' && d.foe) {
      const e = d.foe
      if (at(6)) hit('pit', e.x, e.y, 1.18, 6)
      if (at(46)) hit('step', hand.x, hand.z, 0.93, 46)
      if (at(118)) hit('surge', e.x, e.y, 1.22, 118)
      if (at(218)) hit('step', foot.x, foot.z, 1.08, 218)
    }
    const step = Math.floor(d.march / 1.55)
    if (step > this.stride && d.foe && d.mode === 'hunt') {
      const side = step % 2 ? -0.69 : 0.69
      const c = Math.cos(d.face),
        s = Math.sin(d.face)
      hit('land', d.foe.x + side * c + 0.56 * s, d.foe.y - side * s + 0.56 * c, d.enraged ? 0.47 : 0.34, d.age)
    }
    this.stride = step
    if (d.mode === 'lift' && d.intact && at(16)) hit('uproot', d.intact.x, d.intact.y, 0.66, 16)
    if (d.mode === 'fault' && at(d.fault.release))
      hit('land', d.fault.x, d.fault.y, .64, d.fault.release)
    if (this.fallen < d.fallen.length) {
      // Keep even the stone dropped while the player interrupts an attack.
      while (this.fallen < d.fallen.length) {
        const p = d.fallen[this.fallen++]
        hit('shatter', p.x, p.y, d.lastAttack === 'smash' ? 1.19 : 1, 0)
      }
    } else if (d.mode === 'rest' && at(0)) hit('step', d.aim.x, d.aim.y, 1.15, 0)
    if (d.guardBroken && at(d.age - d.breakAge))
      hit('shoulder', shoulder.x, shoulder.z, 0.53, d.age - d.breakAge, shoulder.y)
    if (d.finishing && d.moving) {
      if (d.phase === 0 && at(1)) hit('land', d.start.x, d.start.y, 0.46, 1)
      if (d.phase === 1 && at(22)) hit('shoulder', shoulder.x, shoulder.z, 0.8, 22, shoulder.y)
      if (d.phase === 1 && at(60)) hit('land', shoulder.x, shoulder.z, 0.68, 60)
      if (d.phase === 1 && at(76))
        hit('collapse', d.remains.x - 2.4 * Math.sin(d.face), d.remains.y - 2.4 * Math.cos(d.face), 1.26, 76)
      if (d.phase === 3 && at(91)) {
        const p = d.landing()
        hit('land', p.x, p.y, 0.42, 91)
      }
    }
    if (d.mode === 'dead' && at(0)) this.dynamicUntil = d.clock - d.age + 236
    this.motion = motion
    this.tick = d.age
    if (this.clock >= this.dynamicUntil) return
    this.clock = d.clock
    this.quiet = quiet
    this.stones.count = 0
    for (let i = this.events.length - 1; i >= 0; i--) {
      const e = this.events[i]
      const age = (d.clock - e.birth) / 60
      if (age >= 3 && !resting[e.kind] && e.kind !== 'pit') {
        this.events.splice(i, 1)
        continue
      }
      if (e.kind === 'shoulder' || e.kind === 'land' || e.kind === 'surge') continue
      const r = 2.62 * e.power * (e.kind === 'step' ? 1 - ease(age, 1.4, 3) : 1)
      this.sheets.put(0, e.x, 0.003, e.z, r, r * 0.89, (e.seed % 127) * 0.07, quiet ? 1 : Math.min(age, 1))
    }
    for (const e of this.events) this.fragments(e, (d.clock - e.birth) / 60)
    if (d.mode === 'fault' && !d.fault.contact && d.age >= d.fault.release && d.age <= d.fault.end)
      this.crest(d)
    for (const e of this.events) {
      const age = (d.clock - e.birth) / 60
      if (age < 2.5) this.cloud(e, age)
    }
    if (d.mode === 'dead' && d.age >= 69 && d.age < 236) this.ash(d)
    this.sheets.flush()
    uploadBatch(this.stones)
  }

  /** Three broken teeth at each fracture. Time comes from the fixed clock,
   * so a missed draw cannot leave live stones behind the moving crest. */
  private crest(d: RingDuel) {
    const f = d.fault, front = f.front(d.age)
    const yaw = Math.atan2(f.dx, f.dy)
    const rows = Math.ceil(f.length / .44)
    const gap = f.length / rows
    const obj = this.chip
    const row = Math.round(front / gap)
    for (let i = Math.max(0, row - 1); i <= Math.min(rows, row + 1); i++) {
      const dist = i * gap
      const age = (front - dist) / f.halfDepth
      if (Math.abs(age) >= 1) continue
      const lift = 1 - age * age
      for (let j = -1; j <= 1 && this.stones.count < capacity; j++) {
        const side = j * f.halfWidth * .6
        const variation = ((i * 13 + 19 + j * 7) % 17) / 17
        const height = lift * (.25 + .16 * variation)
        obj.position.set(f.x + dist * f.dx - side * f.dy, height * .38, f.y + dist * f.dy + side * f.dx)
        obj.scale.set(.24 * lift, height, .19 * lift)
        obj.rotation.set(-.48 + .67 * age, yaw, variation - .5, 'YXZ')
        obj.updateMatrix()
        this.tint.setHex(variation < .5 ? 0x7d705e : 0xb5ab94)
        this.stones.setColorAt(this.stones.count, this.tint)
        this.stones.setMatrixAt(this.stones.count++, obj.matrix)
      }
    }
  }

  private fragments(e: Impact, age: number) {
    const { kind, power } = e
    const kept = resting[kind] ?? 0
    const count =
      kept + (age < 2.5 ? Math.round((this.quiet ? 8 : kind === 'pit' || kind === 'land' ? 11 : 36) * power) : 0)
    if (!count) return
    const rand = dice(e.seed)
    const high = kind === 'shoulder'
    const burst = kind === 'surge'
    const plate = kind === 'shatter'
    const obj = this.chip
    for (let i = 0; i < count && this.stones.count < capacity; i++) {
      // The largest fragments go the least distance. Around the breach these form the broken lip of the pit.
      const fixed = i < kept
      const a = i * 2.39996 + rand() * 0.7 + e.seed
      const spread = 0.58 + rand() * 0.43
      const radius = power * (fixed ? (plate ? 0.32 + rand() * 0.74 : 0.23 + rand() * 0.4) : 0.042 + rand() ** 3 * 0.17)
      const start = power * (burst ? 0.68 + rand() * 0.37 : rand() * (plate ? 0.31 : 0.48))
      const impulse = rand()
      const speed = fixed ? 0.7 + impulse * 1.3 : 1.35 + impulse * 3.6
      const vy = (fixed ? 1.45 + rand() * 2.05 : 1.7 + rand() * (burst ? 6.4 : 4.65)) * Math.sqrt(power)
      const bounce = fixed ? 0.18 : 0.28
      const t = Math.max(0, age - rand() * 0.09)
      // Two contacts with the ground, with the tangential speed damped on the first.
      const impact = (vy + Math.sqrt(vy * vy + 32 * e.y)) / 16
      const rebound = (16 * impact - vy) * bounce
      const fall = Math.min(t, impact)
      const skip = Math.min(t - fall, rebound / 8)
      const height = Math.max(0, e.y + fall * (vy - fall * 8) + skip * (rebound - 8 * skip))
      const travel = start + speed * (fall + 0.45 * skip)
      const size = radius * (fixed ? 1 : 1 - ease(t, 1.42, 2.33))
      const spin = (fall + skip * 0.33) * (fixed ? 4 : 17)
      const x = e.x + Math.cos(a) * travel,
        z = e.z + Math.sin(a) * travel
      obj.position.set(x, height + 0.11 * size, z)
      obj.scale.set(size, size * (0.25 + 0.49 * rand()), size * spread)
      obj.rotation.set(rand() * 1.33 + spin, a, spin * 1.34 + rand() * 2.2)
      const rock = high || plate || burst
      this.tint.setHex(rock ? (i % 6 === 0 ? 0x72654e : 0xb0a992) : 0x826952).multiplyScalar(0.52 + rand() * 0.82)
      if (size <= 0.001 || t <= 0.001) continue
      obj.updateMatrix()
      this.stones.setColorAt(this.stones.count, this.tint)
      this.stones.setMatrixAt(this.stones.count++, obj.matrix)
      if (size > 0.14 && height < 0.9)
        this.sheets.put(-1, x, 0.011, z, size * 0.91, size * 0.75, a, 0.69 * (1 - height))
    }
  }

  /** As the armour settles, smoke and its last embers lift from the torso. Leave the chest at his feet clear. */
  private ash(d: RingDuel) {
    const rand = dice(813)
    const s = Math.sin(d.face),
      c = Math.cos(d.face)
    const clouds = this.quiet ? 6 : 13
    for (let i = 0; i < (this.quiet ? clouds : clouds + 56); i++) {
      const smoke = i < clouds
      const t = (d.age - 69) / 60 - rand() * 0.95
      const age = t / (1.13 + rand() * 0.59)
      const length = 1.4 + rand() * 2.57 + 0.14 * t
      const spread = (rand() - 0.5) * 1.87 + 0.22 * t + 0.17 * Math.sin(i + t * 3.1)
      const x = d.remains.x + spread * c - length * s
      const z = d.remains.y - spread * s - length * c
      const y = 0.37 + t * (0.35 + rand() * (smoke ? 0.49 : 1.12))
      const scale = smoke ? (0.58 + rand() * 0.45) * (0.49 + t * 0.54) : 0.036 + rand() * 0.026
      if (age <= 0 || age >= 1) continue
      if (smoke) this.sheets.put(3, x, y, z, scale, scale * 1.12, i + t * 0.37, age)
      else this.sheets.put(2, x, y, z, scale, scale * 1.3, i + t, ease(age, 0, 0.2) * (1 - ease(age, 0.25, 1)))
    }
  }

  private cloud(e: Impact, age: number) {
    const { kind, power } = e
    const rand = dice(e.seed + 199)
    const high = kind === 'shoulder'
    const wide = kind === 'collapse' || kind === 'shatter' || kind === 'step'
    const low = kind === 'pit' || kind === 'land'
    const n = Math.round((this.quiet ? 5 : high ? 9 : low ? 7 : 16) * power)
    for (let i = 0; i < n; i++) {
      const heading = (tau * (i + rand())) / n
      const roll = rand() * 5 + (i % 2 ? age : -age) * 0.59
      const t = Math.max(0, age - rand() * 0.13)
      const share = t / ((1.2 + rand() * 1.1) * (high ? 0.57 : 1))
      const outward = 1 - Math.exp(-4.3 * t)
      const run = wide ? 2.48 : high ? 0.94 : 1.45
      const travel = power * ((high ? 0.03 : 0.5) + (0.26 + rand() * 0.74) * outward * run)
      const scale = power * (0.39 + 0.66 * rand()) * (0.21 + 0.71 * outward + 0.64 * t)
      const x = e.x + Math.cos(heading) * travel + 0.24 * t
      const z = e.z + Math.sin(heading) * travel - 0.12 * t
      const y = e.y + 0.09 + t * (0.07 + rand() * (wide ? 0.33 : 0.83))
      if (share > 0 && share < 1) this.sheets.put(1, x, y, z, scale, scale * 0.87, roll, share)
    }
    if (this.quiet || low || age > 1 || kind === 'uproot') return
    for (let i = 0; i < (high ? 36 : 17); i++) {
      const t = Math.max(0, age - rand() * 0.11)
      const heading = rand() * tau
      const travel = power * (high ? 0.08 : 0.36) + t * (1.5 + rand() * 4)
      const y = e.y + 0.16 + t * (1.9 + rand() * 4.8 - t * 8)
      const opacity = 1 - ease(t, 0.06, 0.42 + rand() * 0.48)
      const width = 0.015 + rand() * 0.036
      if (opacity > 0 && y > 0 && t > 0)
        this.sheets.put(
          2,
          e.x + Math.sin(heading) * travel,
          y,
          e.z + Math.cos(heading) * travel,
          width,
          width * (1 + 4 * opacity),
          -Math.sin(heading) * 0.79,
          opacity,
        )
    }
  }
}
