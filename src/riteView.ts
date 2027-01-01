import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { CombatSim } from './combat.ts'
import { FEATS, STONE_RING, type FeatId, type FeatRun } from './feats.ts'

/**
 * What a power looks like when it is let loose: a circle of runes that writes itself on the ground,
 * spirits that hunt, arrows from the sky, stones that break out of the earth and ice around the held.
 * Everything stands in the scene from the start and is only counted up while it is needed.
 */
const TAU = Math.PI * 2
const SPIRITS = 56
const WAKE = 7
const DROPS = 44
const HELD = 96
const STONES = 8

const sigilVertex = /* glsl */ `
varying vec2 vAt;
void main() {
  vAt = position.xz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}
`
const sigilFragment = /* glsl */ `
uniform vec3 tone;
uniform float reveal;  // how much of the circle has been written, 0 to 1
uniform float light;
uniform float turn;
uniform float points;  // corners of the star
uniform float front;   // radius of a wave running outward, negative for none
uniform float hands;   // 1 shows the hands of a clock
varying vec2 vAt;
const float TAU = 6.2831853;
float hash(float n) { return fract(sin(n * 91.345) * 47453.21); }
float line(float d, float t, float w) { return 1. - smoothstep(t, t + w, abs(d)); }
float stroke(vec2 p, vec2 a, vec2 b, float t, float w) {
  vec2 d = b - a;
  float h = clamp(dot(p - a, d) / dot(d, d), 0., 1.);
  return 1. - smoothstep(t, t + w, length(p - a - d * h));
}
void main() {
  float r = length(vAt);
  if (r > 1.) discard;
  float w = fwidth(r) * 1.3 + .001;
  float a = atan(vAt.y, vAt.x);
  float ink = line(r - .982, .0035, w) + .8 * line(r - .9, .0015, w) + .5 * line(r - .885, .001, w) + .4 * line(r - .37, .001, w);
  // A band of runes, each cut from a stem and a few branches.
  if (r > .9 && r < .98) {
    float cell = fract((a + turn * .5) / TAU) * 44.;
    float id = floor(cell);
    vec2 g = vec2(fract(cell), (r - .908) / .064);
    float gw = w * 13.;
    float rune = stroke(g, vec2(.5, .08), vec2(.5, .92), .035, gw);
    float up = hash(id + 3.) > .5 ? 1. : -1.;
    float at = .35 + .4 * hash(id + 7.);
    rune = max(rune, stroke(g, vec2(.5, at), vec2(.5 + .3 * up, at + .22), .03, gw));
    if (hash(id + 11.) > .4) rune = max(rune, stroke(g, vec2(.5, at - .2), vec2(.5 - .3 * up, at + .04), .03, gw));
    if (hash(id + 17.) > .7) rune = max(rune, stroke(g, vec2(.2, .5), vec2(.8, .5), .03, gw));
    ink += rune * (.55 + .45 * hash(id + floor(turn * 9.)));
  }
  if (r < .885 && points > 2.) {
    float inside = 0.;
    float h = .885 * cos(2. * 3.14159265 / points);
    for (float i = 0.; i < 9.; i++) {
      if (i >= points) break;
      float b = -turn * .6 + i * TAU / points;
      inside = max(inside, line(dot(vAt, vec2(cos(b), sin(b))) - h, .0012, w));
    }
    ink += inside * (.22 + .5 * smoothstep(.35, .88, r));
  }
  if (hands > .5 && r < .885) {
    float tick = abs(fract(a / TAU * 12. + .5) - .5) / 12. * TAU * r;
    ink += step(.79, r) * line(tick, .005, w);
    float slow = -1.2 + turn * .04;
    ink += 1.3 * stroke(vAt, vec2(0.), .72 * vec2(cos(turn * .3), sin(turn * .3)), .006, w);
    ink += 1.3 * stroke(vAt, vec2(0.), .46 * vec2(cos(slow), sin(slow)), .009, w);
  }
  // It is written clockwise, with a bright pen.
  float written = fract(a / TAU + .75);
  ink *= smoothstep(written - .01, written, reveal * 1.02);
  float pen = reveal < 1. ? exp(-pow((written - reveal) * 38., 2.)) * smoothstep(.3, .9, r) : 0.;
  // The light lies along the rim and leaves the middle, where the fight is, clear.
  float haze = (.012 + .085 * pow(r, 5.)) * reveal * (1. - smoothstep(.975, 1., r));
  float wave = front < 0. ? 0. : exp(-pow((r - front) * 26., 2.)) + .16 * smoothstep(front - .3, front, r) * step(r, front);
  gl_FragColor = vec4(tone * (ink * .5 + pen * .8 + haze + wave * .5) * light, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
const glowVertex = /* glsl */ `
varying vec2 vUv;
varying vec3 vTone;
void main() {
  vUv = uv * 2. - 1.;
  vTone = instanceColor;
  vec4 at = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.);
  // A flame stands upright however the camera looks at it.
  at.xy += position.xy * vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz));
  gl_Position = projectionMatrix * at;
}
`
const glowFragment = /* glsl */ `
varying vec2 vUv;
varying vec3 vTone;
void main() {
  float r = length(vUv * vec2(1., mix(1., .72, step(0., vUv.y))));
  float body = max(0., 1. - r);
  gl_FragColor = vec4(vTone * (body * body * .9 + pow(body, 7.) * 2.6), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
type Sigil = THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> & {
  userData: { feat: FeatId | ''; radius: number; age: number; left: number; whole: number; fixed: boolean }
}
/** Corners of the star, size on the ground and how a power's circle behaves. */
const look: Record<FeatId, { points: number; radius: number; fixed?: boolean; wave?: number; hands?: boolean }> = {
  arrowfall: { points: 6, radius: 6.4 },
  judgement: { points: 8, radius: 6 },
  bloodmoon: { points: 5, radius: 3.4, wave: 0.5 },
  standingstones: { points: 8, radius: STONE_RING + 0.9, fixed: true },
  longnight: { points: 6, radius: 9.5, wave: 0.8 },
  fallingsky: { points: 7, radius: 6 },
  choir: { points: 9, radius: 3.6 },
  firewheel: { points: 5, radius: 4.6, wave: 0.42 },
  flood: { points: 0, radius: 9.6, fixed: true, wave: 1.17 },
  vaultbreak: { points: 7, radius: 3.4 },
  whitewall: { points: 4, radius: 2.8, wave: 0.4 },
  stoppedclock: { points: 0, radius: 8.5, wave: 0.7, hands: true },
  foxfire: { points: 7, radius: 4.2, fixed: true, wave: 0.5 },
  cloudburst: { points: 6, radius: 5.4 },
  howl: { points: 5, radius: 5.2, fixed: true, wave: 0.6 },
  unkindness: { points: 9, radius: 4.4 },
  deepwater: { points: 4, radius: 5.6, wave: 0.6 },
}

/** A standing stone, broad at the foot, with the same runes on both faces. */
function stone() {
  const body = new THREE.BoxGeometry(0.92, 2.7, 0.5, 3, 6, 2).translate(0, 1.35, 0)
  const at = body.getAttribute('position')
  const colors: number[] = []
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i),
      y = at.getY(i),
      z = at.getZ(i)
    const n = Math.sin(x * 7.1 + y * 3.7 + z * 5.3) * 0.5 + Math.sin(y * 8.9 - x * 4.1) * 0.5
    const taper = 1.06 - 0.25 * (y / 2.7) ** 2
    at.setXYZ(i, x * taper + n * 0.035, y + (y > 2.6 ? n * 0.13 - Math.abs(x) * 0.22 : 0), z * taper + n * 0.03)
    const shade = 0.42 + 0.2 * (y / 2.7) + n * 0.07
    colors.push(shade * 1.04, shade * 0.98, shade * 0.86)
  }
  body.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return body
}
function stoneRunes() {
  const mark = (x: number, y: number, long: number, lean: number, z: number) =>
    new THREE.BoxGeometry(0.055, long, 0.02).rotateZ(lean).translate(x, y, z)
  const parts: THREE.BufferGeometry[] = []
  for (const z of [0.285, -0.285])
    for (const [i, y] of [0.72, 1.32, 1.9].entries())
      parts.push(
        mark(0, y, 0.44, 0, z),
        mark(i % 2 ? 0.1 : -0.1, y + 0.08, 0.26, i % 2 ? -0.8 : 0.8, z),
        mark(i % 2 ? -0.09 : 0.09, y - 0.1, 0.22, i ? 0.8 : -0.8, z),
      )
  return mergeGeometries(parts)!
}
/** Shards that stand around whoever is held. One metre wide, scaled to the foe. */
function shards() {
  const parts = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * TAU + (i % 2) * 0.3
    const tall = 0.95 + 0.75 * Math.abs(Math.sin(i * 2.3))
    const shard = new THREE.ConeGeometry(0.17 + 0.05 * (i % 3), tall, 5).translate(0, tall * 0.42, 0)
    return shard
      .rotateX(0.32 + 0.12 * (i % 2))
      .rotateY(Math.PI / 2 - a)
      .translate(Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4)
  })
  return mergeGeometries(parts)!
}
/** Point along +z. */
function arrow() {
  const paint = (g: THREE.BufferGeometry, shade: number) => {
    const flat = g.index ? g.toNonIndexed() : g
    flat.deleteAttribute('uv')
    flat.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(new Array(flat.getAttribute('position').count * 3).fill(shade), 3),
    )
    return flat
  }
  const fin = (turn: number) =>
    new THREE.BufferGeometry()
      .setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
          [0, 0.012, -0.36, 0, 0.1, -0.62, 0, 0.012, -0.55, 0, 0.012, -0.36, 0, 0.012, -0.55, 0, 0.1, -0.62],
          3,
        ),
      )
      .setAttribute('normal', new THREE.Float32BufferAttribute(new Array(18).fill(0.57), 3))
      .rotateZ(turn)
  return mergeGeometries([
    paint(new THREE.CylinderGeometry(0.014, 0.014, 1.1, 5).rotateX(Math.PI / 2).translate(0, 0, -0.06), 0.65),
    paint(new THREE.ConeGeometry(0.062, 0.26, 4).rotateX(Math.PI / 2).translate(0, 0, 0.6), 1.5),
    paint(fin(0), 0.8),
    paint(fin(TAU / 3), 0.8),
    paint(fin((2 * TAU) / 3), 0.8),
  ])!
}
function pool(geometry: THREE.BufferGeometry, material: THREE.Material, size: number) {
  const mesh = new THREE.InstancedMesh(geometry, material, size)
  mesh.count = 0
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(size * 3).fill(1), 3).setUsage(
    THREE.DynamicDrawUsage,
  )
  return mesh
}

export class RiteView {
  readonly root = new THREE.Group()
  private readonly sigils: Sigil[]
  private readonly glows: THREE.InstancedMesh
  private readonly arrows: THREE.InstancedMesh
  private readonly stones: THREE.InstancedMesh
  private readonly runes: THREE.InstancedMesh
  private readonly ice: THREE.InstancedMesh
  private readonly tones = Object.fromEntries(
    Object.entries(FEATS).map(([id, feat]) => [id, new THREE.Color(feat.tint)]),
  ) as Record<FeatId, THREE.Color>
  /** Where each spirit has been, newest first. */
  private readonly wakes = new Float32Array(SPIRITS * WAKE * 3)
  private readonly born = new Int32Array(SPIRITS)
  private readonly drops = Array.from({ length: DROPS }, () => ({ x: 0, y: 0, lean: 0, turn: 0, age: 9, down: true }))
  private nextDrop = 0
  private readonly heldFor = new Float32Array(256)
  private readonly circle = { x: 0, y: 0, t: -1 }
  private readonly matrix = new THREE.Matrix4()
  private readonly at = new THREE.Vector3()
  private readonly size = new THREE.Vector3()
  private readonly turn = new THREE.Quaternion()
  private readonly lean = new THREE.Quaternion()
  private readonly up = new THREE.Vector3(0, 1, 0)
  private readonly side = new THREE.Vector3(1, 0, 0)
  private readonly color = new THREE.Color()
  /** An arrow from the sky has reached the ground. */
  landed: (x: number, y: number) => void = () => {}

  constructor() {
    this.root.name = 'Rites'
    const disc = new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2)
    this.sigils = Array.from({ length: 3 }, () => {
      const mesh = new THREE.Mesh(
        disc,
        new THREE.ShaderMaterial({
          uniforms: {
            tone: { value: new THREE.Color() },
            reveal: { value: 0 },
            light: { value: 0 },
            turn: { value: 0 },
            points: { value: 6 },
            front: { value: -1 },
            hands: { value: 0 },
          },
          vertexShader: sigilVertex,
          fragmentShader: sigilFragment,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ) as unknown as Sigil
      mesh.userData = { feat: '', radius: 1, age: 0, left: 0, whole: 1, fixed: false }
      mesh.frustumCulled = false
      mesh.visible = false
      mesh.renderOrder = 1
      return mesh
    })
    this.glows = pool(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: glowVertex,
        fragmentShader: glowFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
      SPIRITS * WAKE,
    )
    this.glows.renderOrder = 3
    this.arrows = pool(
      arrow(),
      new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }),
      SPIRITS + DROPS,
    )
    this.stones = pool(
      stone(),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true }),
      STONES,
    )
    this.stones.castShadow = true
    this.runes = pool(stoneRunes(), new THREE.MeshBasicMaterial(), STONES)
    this.ice = pool(
      shards(),
      new THREE.MeshStandardMaterial({
        color: '#bdf2ff',
        emissive: '#2a86a8',
        emissiveIntensity: 0.55,
        roughness: 0.12,
        metalness: 0,
        transparent: true,
        opacity: 0.62,
        flatShading: true,
        depthWrite: false,
      }),
      HELD,
    )
    this.root.add(...this.sigils, this.glows, this.arrows, this.stones, this.runes, this.ice)
  }

  /** Write a circle for a power. `seconds` overrides how long it stays. */
  begin(feat: FeatId, x: number, y: number, seconds = FEATS[feat].ticks / 60) {
    const sigil = this.sigils.find((s) => !s.visible) ?? this.sigils[0]!
    const style = look[feat]
    Object.assign(sigil.userData, {
      feat,
      radius: style.radius,
      age: 0,
      left: seconds,
      whole: seconds,
      fixed: !!style.fixed,
    })
    sigil.position.set(x, 0.13, y)
    sigil.visible = true
    const u = sigil.material.uniforms
    ;(u.tone!.value as THREE.Color).copy(this.tones[feat])
    u.points!.value = style.points
    u.hands!.value = style.hands ? 1 : 0
    if (feat === 'standingstones') Object.assign(this.circle, { x, y, t: 0 })
  }
  /** An arrow is on its way down to a point. */
  drop(x: number, y: number) {
    const drop = this.drops[this.nextDrop]!
    this.nextDrop = (this.nextDrop + 1) % DROPS
    drop.x = x
    drop.y = y
    drop.age = 0
    drop.down = false
    drop.turn = Math.random() * TAU
    drop.lean = 0.1 + Math.random() * 0.22
  }
  clear() {
    for (const sigil of this.sigils) sigil.visible = false
    for (const drop of this.drops) drop.down = true
    for (const drop of this.drops) drop.age = 9
    this.circle.t = -1
    this.heldFor.fill(0)
  }

  update(sim: CombatSim, dt: number) {
    this.writeSigils(sim, dt)
    this.glows.count = 0
    this.arrows.count = 0
    this.fly(sim, dt)
    this.rain(dt)
    this.stand(sim.rite, dt)
    this.freeze(sim, dt)
    for (const mesh of [this.glows, this.arrows, this.stones, this.runes, this.ice]) {
      if (!mesh.count) continue
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16)
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor!.clearUpdateRanges()
      mesh.instanceColor!.addUpdateRange(0, mesh.count * 3)
      mesh.instanceColor!.needsUpdate = true
    }
  }

  private writeSigils(sim: CombatSim, dt: number) {
    for (const sigil of this.sigils) {
      if (!sigil.visible) continue
      const data = sigil.userData
      data.age += dt
      data.left -= dt
      if (data.left <= -0.35 || !data.feat) {
        sigil.visible = false
        continue
      }
      if (!data.fixed) sigil.position.set(sim.player.x, 0.13, sim.player.y)
      const grown = 1 - Math.exp(-data.age * 9)
      sigil.scale.setScalar(data.radius * (0.55 + 0.45 * grown))
      const u = sigil.material.uniforms
      const wave = look[data.feat].wave
      u.reveal!.value = Math.min(1, data.age / 0.42)
      // It flares while it is written and then burns low, so the fight inside stays easy to read.
      const burn = 0.5 + 0.8 * Math.exp(-data.age * 2.4)
      u.light!.value = burn * Math.min(1, data.age * 8) * THREE.MathUtils.clamp((data.left + 0.35) / 0.6, 0, 1)
      u.turn!.value = data.age * 0.7
      u.front!.value = wave && data.age < wave * 1.15 ? data.age / wave : -1
    }
  }

  private glow(x: number, y: number, z: number, wide: number, tall: number, color: THREE.Color, light: number) {
    const mesh = this.glows
    if (mesh.count >= mesh.instanceMatrix.count) return
    this.matrix.makeScale(wide, tall, 1).setPosition(x, z, y)
    mesh.setMatrixAt(mesh.count, this.matrix)
    mesh.setColorAt(mesh.count++, this.color.copy(color).multiplyScalar(light))
  }
  private shaft(x: number, y: number, z: number, heading: number, lean: number, scale: number, light: number) {
    const mesh = this.arrows
    if (mesh.count >= mesh.instanceMatrix.count) return
    this.turn.setFromAxisAngle(this.up, heading).multiply(this.lean.setFromAxisAngle(this.side, lean))
    mesh.setMatrixAt(mesh.count, this.matrix.compose(this.at.set(x, z, y), this.turn, this.size.setScalar(scale)))
    mesh.setColorAt(mesh.count++, this.color.copy(this.tones.arrowfall).multiplyScalar(light))
  }

  private fly(sim: CombatSim, dt: number) {
    const wakes = this.wakes
    for (let i = 0; i < sim.spirits.length; i++) {
      const s = sim.spirits[i]
      if (!s.active) continue
      const from = i * WAKE * 3
      if (this.born[i] !== s.born) {
        this.born[i] = s.born
        for (let k = 0; k < WAKE; k++) {
          wakes[from + k * 3] = s.x
          wakes[from + k * 3 + 1] = s.y
          wakes[from + k * 3 + 2] = s.z
        }
      } else if (dt > 0) {
        wakes.copyWithin(from + 3, from, from + (WAKE - 1) * 3)
        wakes[from] = s.x
        wakes[from + 1] = s.y
        wakes[from + 2] = s.kind === 'wisp' ? s.z + Math.sin(sim.elapsed * 7 + i) * 0.16 : s.z
      }
      const wisp = s.kind === 'wisp'
      const tone = wisp ? this.tones.choir : this.tones.arrowfall
      const flicker = 0.86 + 0.14 * Math.sin(sim.elapsed * 31 + i * 1.9)
      for (let k = 0; k < WAKE; k++) {
        const left = 1 - k / WAKE
        const size = (wisp ? 0.42 : 0.2) * left * flicker
        this.glow(
          wakes[from + k * 3]!,
          wakes[from + k * 3 + 1]!,
          wakes[from + k * 3 + 2]! + (wisp ? k * 0.03 : 0),
          size,
          size * (wisp ? 1.45 : 1),
          tone,
          left * left * (wisp ? 0.95 : 0.7),
        )
      }
      if (!wisp) this.shaft(s.x, s.y, s.z, Math.atan2(s.vx, s.vy), 0, 0.95, 1.15)
    }
  }

  private rain(dt: number) {
    const FALL = 20 / 60
    for (const drop of this.drops) {
      if (drop.age > 1.1) continue
      drop.age += dt
      const k = Math.min(1, drop.age / FALL)
      if (k >= 1 && !drop.down) {
        drop.down = true
        this.landed(drop.x, drop.y)
      }
      const high = 13 * (1 - k)
      const away = Math.tan(drop.lean) * high
      const fade = drop.age > 0.8 ? Math.max(0, (1.1 - drop.age) / 0.3) : 1
      this.shaft(
        drop.x - Math.sin(drop.turn) * away,
        drop.y - Math.cos(drop.turn) * away,
        0.5 + high - (1 - fade) * 0.8,
        drop.turn,
        Math.PI / 2 - drop.lean + (drop.down ? Math.sin(drop.age * 60) * 0.12 * Math.exp(-(drop.age - FALL) * 14) : 0),
        1.35,
        drop.down ? 0.75 * fade : 1.5,
      )
    }
  }

  private stand(run: FeatRun, dt: number) {
    const circle = this.circle
    this.stones.count = this.runes.count = 0
    if (circle.t < 0) return
    circle.t = run.id === 'standingstones' ? run.t : circle.t + dt * 60
    if (circle.t > 392) {
      circle.t = -1
      return
    }
    const tone = this.tones.standingstones
    for (let i = 0; i < STONES; i++) {
      const a = (i / STONES) * TAU
      const k = THREE.MathUtils.clamp((circle.t - i * 0.7) / 13, 0, 1)
      // Past its height and back again, the way a heavy thing comes to rest.
      const rise = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2
      const drop = THREE.MathUtils.clamp((circle.t - 300) / 18, 0, 1)
      const sink = THREE.MathUtils.clamp((circle.t - 350) / 40, 0, 1)
      const tremble = circle.t > 286 && circle.t < 300 ? Math.sin(circle.t * 2.6 + i) * 0.035 : 0
      const out = Math.PI / 2 - a
      this.turn
        .setFromAxisAngle(this.up, out)
        .multiply(this.lean.setFromAxisAngle(this.side, drop * drop * 1.46 + tremble))
      this.matrix.compose(
        this.at.set(
          circle.x + Math.cos(a) * STONE_RING,
          (rise - 1) * 2.8 + drop * 0.2 - sink * 0.75,
          circle.y + Math.sin(a) * STONE_RING,
        ),
        this.turn,
        this.size.set(1, 1 + 0.12 * Math.sin(i * 2.7), 1),
      )
      this.stones.setMatrixAt(i, this.matrix)
      this.runes.setMatrixAt(i, this.matrix)
      const pulse = (0.75 + 0.45 * Math.sin(circle.t * 0.12 - i * 0.8)) * (1 - drop) + 0.12
      this.runes.setColorAt(i, this.color.copy(tone).multiplyScalar(pulse * 1.5))
    }
    this.stones.count = this.runes.count = STONES
  }

  private freeze(sim: CombatSim, dt: number) {
    this.ice.count = 0
    const cold = sim.rite.id === 'longnight'
    for (const enemy of sim.enemies) {
      const id = enemy.id
      if (!enemy.active || enemy.held <= 0 || !cold) {
        this.heldFor[id] = 0
        continue
      }
      this.heldFor[id] += dt
      if (this.ice.count >= HELD) continue
      const k = Math.min(1, this.heldFor[id]! / 0.16)
      const wide = (0.72 + enemy.radius * 1.35) * (1 + 0.24 * Math.sin(k * Math.PI)) * (0.3 + 0.7 * k)
      this.turn.setFromAxisAngle(this.up, id * 1.7)
      this.ice.setMatrixAt(
        this.ice.count++,
        this.matrix.compose(this.at.set(enemy.x, enemy.z, enemy.y), this.turn, this.size.set(wide, wide * 0.92, wide)),
      )
    }
  }

  dispose() {
    for (const mesh of [this.glows, this.arrows, this.stones, this.runes, this.ice]) {
      mesh.geometry.dispose()
      ;(mesh.material as THREE.Material).dispose()
      mesh.dispose()
    }
    this.sigils[0]!.geometry.dispose()
    for (const sigil of this.sigils) sigil.material.dispose()
  }
}
