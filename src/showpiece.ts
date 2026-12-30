import { upload, uploadBatch } from './instanceUpload.ts'
import * as THREE from 'three'
import { climbBeats, type HaulCue } from './haul.ts'
import { loadProps, PropBatch, propMaterial, type PropSet } from './props.ts'

/**
 * A moment that is shown in the world itself. The camera goes down to the thing, the rest of the world falls into
 * shade, light leaks out of the gap and climbs through the grades, and what was inside flies up on plaques of
 * dark glass that light up one after another. The page only adds the words.
 */
export type ShowItem = { icon: string; grade: number; tint?: string }
type Spot = { x: number; y: number; z: number }
/** Where the camera goes. */
export type Shot = {
  at: Spot
  /** From which side, and from how high: radians round the thing and above the ground. */
  from: number
  pitch: number
  /** The angle of the lens. A long one flattens, a short one takes in the place. */
  lens: number
  /** Page pixels to a metre of the thing, and where on the page it sits, 0 to 1. */
  frame: (width: number, height: number) => { scale: number; x: number; y: number }
  /** What stays clear of the shade round the middle, in metres across and up. */
  clear: readonly [number, number]
}
export type ShowCall = {
  /** Where the lid is, or the mouth it comes out of. */
  at: Spot
  /** Which way it faces and how large it is. */
  yaw: number
  size: number
  /** Without one the camera is already where it should be. */
  shot?: Shot
  /** It comes down out of the sky first, and is gone again afterwards. */
  falls?: boolean
  /** A chest climbs through its grades first. A tray lets go at once. */
  kind: 'chest' | 'tray'
  grade: number
  items: readonly ShowItem[]
  tints: readonly string[]
  still: boolean
  /** Ready markup of a picture. */
  picture: (icon: string) => string
  cue: (what: HaulCue, grade: number) => void
  jolt: (force: number) => void
  climb?: (grade: number) => void
  opened: () => void
  lit: (item: number) => void
  down: (item: number) => void
  rest: () => void
  /** Measured only on opening and resize, in CSS pixels. */
  bounds?: () => SeatBounds
  /** Where each plaque comes to hang, in page pixels: its middle and its height. */
  seats: (seats: readonly Seat[]) => void
}
export type SeatBounds = { top: number; bottom: number; side: number }
export type Seat = { x: number; y: number; size: number; room: number; caption: number }
/** The shot of a chest: low in the picture, with the sky over it for what flies up. */
export const chestShot = (at: Spot, size: number, from: number): Shot => ({
  at,
  from,
  pitch: 0.64,
  lens: 54,
  frame: (width, height) => ({
    scale: Math.min(width * 0.5, height * (height < 520 ? 0.46 : 0.36)) / (1.34 * size),
    x: 0.5,
    y: height < 520 ? 0.74 : width < height ? 0.7 : 0.73,
  }),
  clear: [1.17 * size, 1.07 * size],
})
export const MOST = 9
const BURSTS = 8,
  SPARKS = 54
const COLUMNS = 4,
  ROWS = 3,
  CELL = 256
/** How far from the lens the plaques hang. Near enough that no tree stands between. */
const HANG = 2.4
/** The near plane of the game. */
const NEAR = 0.1
/** And its lens. */
const LENS = 54
/** Seconds the camera takes to go down before anything moves. */
const ARRIVE = 0.34
/** Seconds a chest falls. */
const FALL = 0.42
/** Rows of plaques in the sky over the chest. The last row may hang lower
 * on a short phone, but the largest find never takes space from the exit.
 * Caption height is the space to the next plaque or the footer, whichever
 * comes first. The overlay uses the same geometry as the 3D flight. */
export function seatsFor(count: number, width: number, height: number, bounds?: SeatBounds): Seat[] {
  const flat = height < 620 && width > height
  const across = Math.max(1, width - 2 * (bounds?.side ?? 10))
  const most = flat ? (across >= 736 ? MOST : 7) : across < 500 ? (count === 4 ? 2 : 3) : across < 880 ? 4 : 5
  const rows = Math.max(1, Math.ceil(count / most))
  const top = Math.max(bounds?.top ?? 0, flat ? Math.min(66, height * 0.19) : Math.min(124, height * 0.15))
  const bottom = height - (bounds?.bottom ?? (flat ? 66 : 88))
  const end = Math.min(bottom, Math.max(height * (flat ? 0.68 : 0.61), top + rows * (flat ? 104 : 130)))
  const slot = Math.max(1, (end - top) / rows)
  const cell = Math.min(count === 1 ? 420 : flat ? 148 : 196, across / Math.max(1, Math.ceil(count / rows)))
  // A full war chest includes two badges and a stat comparison. Larger
  // groups from the camp only need their grade and a quantity.
  const text = count === 1 ? Math.min(112, height * 0.27) : count > 7 ? 64 : flat ? 90 : across < 330 ? 85 : 79
  const words = Math.min(text, slot * 0.7)
  const size = Math.min(cell * 0.77, (slot - words) / 1.06, count === 1 ? height * 0.27 : flat ? 118 : 138)
  const seats: Seat[] = []
  let left = count
  for (let row = 0; row < rows; row++) {
    const here = Math.ceil(left / (rows - row))
    left -= here
    const y = top + slot * (row + 0.5) - words / 2
    const below = row + 1 < rows ? y + slot - size / 2 - 5 : bottom
    const caption = Math.max(1, Math.floor(below - y - size * 0.56))
    for (let i = 0; i < here; i++)
      seats.push({
        x: width / 2 + (i - (here - 1) / 2) * cell,
        y,
        size,
        room: Math.max(1, cell - 5),
        caption,
      })
  }
  return seats
}

/** When each thing happens, in seconds after the lid is off. */
export function flightOf(grades: readonly number[]) {
  const gap = Math.max(0.1, 0.24 - grades.length * 0.022)
  return grades.map((grade, i) => {
    const start = 0.1 + i * gap
    const lit = start + 0.94 + (i === grades.length - 1 ? grade * 0.05 : 0)
    return { start, lit, down: lit + 0.27 + grade * 0.025 }
  })
}

const lightVertex = /* glsl */ `
  attribute vec3 aWay; attribute vec2 aSpot;
  uniform vec4 power;
  varying vec2 vSpot; varying float vPart; varying float vFacing;
  void main() {
    vSpot = aSpot; vPart = aWay.x;
    // A wall of light thins out where it is seen from the side, so it never ends in an edge.
    vec4 there = modelMatrix * vec4(position, 1.);
    vec3 way = mat3(modelMatrix) * vec3(aWay.y, 0., aWay.z);
    vFacing = abs(dot(normalize(way.xz + 1e-5), normalize(cameraPosition.xz - there.xz)));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`
const lightFragment = /* glsl */ `
  uniform vec4 power; uniform vec3 tint; uniform float clock;
  varying vec2 vSpot; varying float vPart; varying float vFacing;
  float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  float wave(float x) { float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.), f * f * (3. - 2. * f)); }
  void main() {
    // x runs round the thing, y away from it.
    float rays = wave(vSpot.x * 34. + clock * .9) * .6 + wave(vSpot.x * 83. - clock * 1.7) * .4;
    float v = vSpot.y, a;
    if (vPart < .5) a = power.x * pow(1. - v, 2.6) * (.45 + rays);
    else if (vPart < 1.5) a = power.y * pow(1. - v, 1.7) * smoothstep(0., .05, v) * (.12 + rays * rays * 1.5) * smoothstep(.04, .8, vFacing);
    else a = power.z * pow(1. - v, 2.4);
    vec3 heart = mix(vec3(1.), tint, smoothstep(0., vPart > 1.5 ? .02 : .16, v));
    gl_FragColor = vec4(heart * a, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

/** Light round the mouth of a chest: a sheet out of the gap, a shaft out of the open lid and a pool on the ground. */
function lightGeometry() {
  const position: number[] = [],
    part: number[] = [],
    spot: number[] = [],
    index: number[] = []
  const around = 48
  const loop = (w: number, d: number, i: number) => {
    // A rectangle with soft corners.
    const a = (i / around) * Math.PI * 2,
      c = Math.cos(a),
      s = Math.sin(a),
      k = (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** -0.2
    return [c * k * w, s * k * d] as const
  }
  const strip = (kind: number, rings: (readonly [w: number, d: number, y: number, v: number])[]) => {
    const start = position.length / 3
    for (const [w, d, y, v] of rings)
      for (let i = 0; i <= around; i++) {
        const [x, z] = loop(w, d, i)
        position.push(x, y, z)
        part.push(kind, x / w / w, z / d / d)
        spot.push(i / around, v)
      }
    for (let r = 0; r < rings.length - 1; r++)
      for (let i = 0; i < around; i++) {
        const a = start + r * (around + 1) + i,
          b = a + around + 1
        index.push(a, a + 1, b + 1, a, b + 1, b)
      }
  }
  strip(0, [
    [0.6, 0.4, 0.57, 0],
    [0.86, 0.66, 0.6, 0.3],
    [1.35, 1.12, 0.68, 1],
  ])
  strip(0, [
    [0.6, 0.41, 0.565, 0],
    [0.68, 0.5, 0.8, 0.45],
    [0.8, 0.62, 1.15, 1],
  ])
  strip(1, [
    [0.47, 0.27, 0.5, 0],
    [0.62, 0.38, 1.3, 0.3],
    [1.05, 0.7, 4.2, 1],
  ])
  strip(1, [
    [0.3, 0.16, 0.5, 0],
    [0.36, 0.2, 1.5, 0.35],
    [0.5, 0.3, 4.6, 1],
  ])
  strip(2, [
    [0.01, 0.01, 0.04, 0],
    [1.4, 1.2, 0.04, 0.35],
    [3.8, 3.4, 0.04, 1],
  ])
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  geometry.setAttribute('aWay', new THREE.Float32BufferAttribute(part, 3))
  geometry.setAttribute('aSpot', new THREE.Float32BufferAttribute(spot, 2))
  geometry.setIndex(index)
  return geometry
}

const smooth = (t: number, a: number, b: number) => {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}
type Beat = { at: number; act: () => void; sound?: () => void }

/** Inline drawings and standalone assets can both be shown in a chest.
 * Normalise the outer SVG only. Duplicate XML attributes prevent decoding. */
export function atlasIcon(svg: string) {
  return svg.replace(/<svg\b([^>]*)>/, (_, attrs: string) => {
    const rest = attrs.replace(/\s+(?:xmlns|width|height)\s*=\s*(?:"[^"]*"|'[^']*')/g,'')
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${CELL}" height="${CELL}"${rest}>`
  })
}

export class Showpiece {
  readonly root = new THREE.Group()
  active = false
  /** How far the camera has gone over to this, 0 to 1. */
  weight = 0
  /** What the chest itself looks like now. The world draws it. */
  readonly chest = { grade: 0, swing: 0, glow: 0, sway: 0, squash: 1, lift: 0, grow: 1 }
  props?: PropSet
  private call?: ShowCall
  private time = 0
  private burst = 0
  /** When the camera is there and the thing may begin. */
  private arrive = ARRIVE
  /** Where the camera is, or was last. */
  private shot?: Shot
  private held = false
  private stiff = false
  private flight: ReturnType<typeof flightOf> = []
  private beats: Beat[] = []
  private restAt = 0
  private phase: 'off' | 'climb' | 'fly' | 'rest' | 'leave' = 'off'
  private steps: readonly number[] = []
  private leaving = 0
  private left?: () => void
  private seats: Seat[] = []
  private readonly toHero = { x: 0, y: 0, z: 0 }
  private width = 0
  private height = 0
  private readonly clock = { value: 0 }
  private readonly atlas: { value: THREE.Texture | null }
  private readonly canvas?: HTMLCanvasElement
  private readonly veil: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  private readonly light: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  private readonly plaques: PropBatch
  private readonly runes: THREE.InstancedMesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  private readonly runeLook: THREE.InstancedBufferAttribute
  private readonly sparks: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>
  private readonly bursts = Array.from({ length: BURSTS }, () => ({
    at: new THREE.Vector4(0, 0, 0, 9),
    tint: new THREE.Vector4(),
  }))
  private nextBurst = 0
  private readonly tints: THREE.Color[] = []
  /** Colours of single items that differ from their grade. */
  private readonly own: (THREE.Color | undefined)[] = []
  private readonly gamePosition = new THREE.Vector3()
  private readonly gameTurn = new THREE.Quaternion()
  private readonly look = new THREE.Object3D()
  private readonly target = new THREE.Vector3()
  private readonly spot = new THREE.Vector3()
  private readonly turn = new THREE.Quaternion()
  private readonly spin = new THREE.Quaternion()
  private readonly euler = new THREE.Euler()
  private readonly size = new THREE.Vector3()
  private readonly matrix = new THREE.Matrix4()
  private readonly shadeOf = new THREE.Color()

  constructor() {
    this.root.name = 'Showpiece'
    this.root.visible = false
    const flat = { transparent: true, depthWrite: false } as const
    // ---- the shade that falls over everything else
    const all = new THREE.BufferGeometry()
    all.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
    this.veil = new THREE.Mesh(
      all,
      new THREE.ShaderMaterial({
        ...flat,
        depthTest: false,
        uniforms: {
          hole: { value: new THREE.Vector4(0, 0, 1, 1) },
          power: { value: 0 },
          tint: { value: new THREE.Color() },
        },
        vertexShader: 'varying vec2 at; void main() { at = position.xy; gl_Position = vec4(position.xy, 0., 1.); }',
        fragmentShader: /* glsl */ `
          uniform vec4 hole; uniform float power; uniform vec3 tint; varying vec2 at;
          void main() {
            float d = length((at - hole.xy) / hole.zw);
            gl_FragColor = vec4(vec3(.006, .012, .02) + tint * .035, power * mix(.1, .9, smoothstep(.55, 1.7, d)));
            #include <colorspace_fragment>
          }`,
      }),
    )
    this.veil.renderOrder = 50
    this.light = new THREE.Mesh(
      lightGeometry(),
      new THREE.ShaderMaterial({
        ...flat,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { power: { value: new THREE.Vector4() }, tint: { value: new THREE.Color() }, clock: this.clock },
        vertexShader: lightVertex,
        fragmentShader: lightFragment,
      }),
    )
    this.light.renderOrder = 51
    // ---- rings of runes behind the plaques
    this.runeLook = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4).setUsage(THREE.DynamicDrawUsage)
    const quad = new THREE.PlaneGeometry(2, 2)
    quad.setAttribute('aLook', this.runeLook)
    this.runes = new THREE.InstancedMesh(
      quad,
      new THREE.ShaderMaterial({
        ...flat,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        uniforms: { clock: this.clock },
        vertexShader: /* glsl */ `
          attribute vec4 aLook; varying vec2 at; varying vec4 look; varying float id;
          void main() { at = position.xy; look = aLook; id = float(gl_InstanceID); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }`,
        fragmentShader: /* glsl */ `
          uniform float clock; varying vec2 at; varying vec4 look; varying float id;
          float hash(float n) { return fract(sin(n * 91.7 + 3.1) * 43758.5453); }
          float stroke(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)); }
          void main() {
            // look: colour, and strength in w. Above 1 it is the flash of the moment it lights up.
            float r = length(at), lit = min(1., look.w), flash = max(0., look.w - 1.);
            float a = atan(at.y, at.x) + clock * (mod(id, 2.) < .5 ? .22 : -.22);
            float n = 14., k = floor(a / 6.2831853 * n), u = (fract(a / 6.2831853 * n) - .5) * 6.2831853 / n * .73;
            vec2 p = vec2(u, r - .73) * 15.;
            float h = hash(mod(k, n) + id * 7.);
            float glyph = stroke(p, vec2(-.35, -.8), vec2(-.35, .8));
            glyph = min(glyph, stroke(p, vec2(-.35, .75 - h * .5), vec2(.45, h * 1.4 - .75)));
            glyph = min(glyph, h > .45 ? stroke(p, vec2(-.35, -.1 - h * .4), vec2(.45, .55 - h)) : stroke(p, vec2(.45, h - .5), vec2(.45, .75)));
            float ink = (1. - smoothstep(.08, .2, glyph)) + exp(-glyph * 4.) * .3;
            ink += exp(-abs(r - .635) * 130.) * .8 + exp(-abs(r - .83) * 130.) * .55;
            ink *= smoothstep(.98, .8, r);
            float soft = exp(-r * r * 4.2) * .55 * smoothstep(1., .7, r);
            float ripple = exp(-abs(r - (1. - flash) * .95) * 22.) * flash * 1.6;
            gl_FragColor = vec4(look.rgb * (ink * lit + soft * lit + ripple) + vec3(flash * flash * exp(-r * r * 9.) * 1.3), 1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      }),
      MOST,
    )
    this.runes.renderOrder = 52
    // ---- the plaques
    if (typeof document !== 'undefined') {
      this.canvas = document.createElement('canvas')
      this.canvas.width = CELL * COLUMNS
      this.canvas.height = CELL * ROWS
    }
    const texture = this.canvas ? new THREE.CanvasTexture(this.canvas) : new THREE.Texture()
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    this.atlas = { value: texture }
    const glass = propMaterial({ atlas: this.atlas, columns: COLUMNS, rows: ROWS })
    // Drawn with the see-through things, so the shade is already down when they come.
    glass.transparent = true
    this.plaques = new PropBatch('Plaques', glass, MOST, false, true)
    this.plaques.mesh.renderOrder = 53
    // ---- sparks: thrown once, and then only arithmetic on the card
    const points = new THREE.BufferGeometry(),
      seeds = new Float32Array(BURSTS * SPARKS * 4)
    for (let i = 0; i < BURSTS * SPARKS; i++)
      seeds.set(
        [
          Math.floor(i / SPARKS),
          Math.abs(Math.sin(i * 12.99) * 43.7) % 1,
          Math.abs(Math.sin(i * 78.2) * 91.3) % 1,
          Math.abs(Math.sin(i * 39.4) * 17.9) % 1,
        ],
        i * 4,
      )
    points.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BURSTS * SPARKS * 3), 3))
    points.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4))
    this.sparks = new THREE.Points(
      points,
      new THREE.ShaderMaterial({
        ...flat,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          at: { value: this.bursts.map((b) => b.at) },
          tint: { value: this.bursts.map((b) => b.tint) },
          high: { value: 720 },
        },
        vertexShader: /* glsl */ `
          attribute vec4 aSeed; uniform vec4 at[${BURSTS}]; uniform vec4 tint[${BURSTS}]; uniform float high; varying vec4 look;
          void main() {
            int b = int(aSeed.x + .5); vec4 from = at[b]; float big = tint[b].w, age = from.w;
            vec3 seed = aSeed.yzw; float life = .45 + seed.x * .75;
            float turn = seed.y * 6.2831853, up = mix(.15, 1., seed.z * seed.z);
            vec3 go = vec3(cos(turn) * (1. - up * .55), up * 1.7, sin(turn) * (1. - up * .55)) * (1.1 + seed.x * 2.2) * big;
            float drag = (1. - exp(-2.6 * age)) / 2.6;
            vec3 p = from.xyz + go * drag * 1.6 - vec3(0., 1.7 * age * age * big, 0.);
            vec4 eye = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * eye;
            float left = clamp(1. - age / life, 0., 1.);
            gl_PointSize = left > 0. ? (.018 + .03 * seed.z) * big * (.4 + left) * high / max(.1, -eye.z) : 0.;
            if (left <= 0.) gl_Position = vec4(2., 2., 2., 1.);
            look = vec4(mix(tint[b].rgb, vec3(1.), .25 + .6 * left * left), left);
          }`,
        fragmentShader: /* glsl */ `
          varying vec4 look;
          void main() {
            vec2 p = abs(gl_PointCoord - .5) * 2.; float d = p.x + p.y;
            gl_FragColor = vec4(look.rgb * (exp(-d * d * 5.) * 1.6 + step(d, .42)) * look.a, 1.);
            #include <colorspace_fragment>
          }`,
      }),
    )
    this.sparks.renderOrder = 54
    for (const mesh of [this.veil, this.light, this.runes, this.plaques.mesh, this.sparks]) {
      mesh.frustumCulled = false
      this.root.add(mesh)
    }
    if (typeof window !== 'undefined')
      void loadProps()
        .then((props) => {
          this.props = props
          this.plaques.wear(props.geometry.plaque)
        })
        .catch(() => undefined)
  }

  /** Can it be shown at all? Without the models the page keeps its own drawing. */
  get ready() {
    return this.plaques.ready
  }

  /** Go over to something and stay there until `release`. */
  hold(shot: Shot, still: boolean) {
    // From one thing to the next the camera glides instead of cutting.
    if (shot !== this.shot && this.held && this.over && !still) {
      this.was.position.copy(this.look.position)
      this.was.turn.copy(this.turn)
      this.was.lens = this.shot!.lens
      this.was.x = this.shift.x
      this.was.y = this.shift.y
      this.swap = 0
    }
    this.shot = shot
    this.held = true
    this.stiff = still
    this.active = this.root.visible = true
    if (!this.call) {
      this.phase = 'off'
      this.tints.length = 0
      this.time = 0
    }
  }
  release() {
    this.held = false
  }
  get holding() {
    return this.held
  }

  begin(call: ShowCall) {
    this.call = call
    this.shot = call.shot ?? this.shot
    this.stiff = call.still
    this.active = this.root.visible = true
    this.time = 0
    this.arrive = call.falls ? 0.8 : call.shot ? ARRIVE : 0.05
    this.left = undefined
    this.tints.length = 0
    for (const tint of call.tints) this.tints.push(new THREE.Color(tint))
    this.own.length = 0
    for (const { tint } of call.items) this.own.push(tint ? new THREE.Color(tint) : undefined)
    for (const b of this.bursts) b.at.w = 9
    this.seats = []
    this.width = 0
    const beats = climbBeats(call.grade)
    const chest = call.kind === 'chest'
    this.steps = chest ? beats.steps.map((t) => this.arrive + t / 1000) : []
    this.burst = chest ? this.arrive + beats.burst / 1000 : this.arrive
    this.flight = flightOf(call.items.map((item) => item.grade))
    this.restAt = this.burst + Math.max(0, ...this.flight.map((f) => f.down)) + 0.2
    this.phase = 'climb'
    this.beats = []
    const beat = (at: number, act: () => void, sound?: () => void) => this.beats.push({ at, act, sound })
    const none = () => undefined
    this.steps.forEach((at, g) => beat(at, () => call.climb?.(g), () => {
      call.cue('climb', g)
      if (g) this.throw(call.at.x, call.at.y, call.at.z, g, 0.18 + g * 0.065)
    }))
    if (chest) {
      beat(call.falls ? FALL : this.arrive * 0.6, none, () => call.cue('drop', 0))
      beat(this.steps.at(-1)! + 0.05, none, () => call.cue('hold', call.grade))
    }
    beat(
      this.burst,
      () => {
        this.phase = 'fly'
        call.opened()
      },
      () => {
        call.cue('burst', call.grade)
        call.cue('rise', call.grade)
        call.jolt(0.3 + call.grade * 0.06)
        this.throw(call.at.x, call.at.y + 0.1, call.at.z, call.grade, 1 + call.grade * 0.09)
        this.throw(call.at.x, call.at.y + 0.1, call.at.z, call.grade, 0.7)
      },
    )
    call.items.forEach((item, i) => {
      const f = this.flight[i]!
      beat(
        this.burst + f.lit,
        () => call.lit(i),
        () => {
          call.cue('reveal', item.grade)
          this.throwAt(i, item.grade, 0.34 + item.grade * 0.03, -0.3)
        },
      )
      beat(
        this.burst + f.down,
        () => call.down(i),
        () => {
          call.cue('land', item.grade)
          call.jolt(0.05 + item.grade * 0.025)
          this.throwAt(i, item.grade, 0.2, 0.36)
        },
      )
    })
    beat(this.restAt, () => {
      this.phase = 'rest'
      call.rest()
    })
    this.beats.sort((a, b) => a.at - b.at)
    this.pose(call)
    void this.paint(call)
    if (call.still) this.skip(true)
  }

  /** The pictures go onto one sheet. They are small drawings, so this takes no time that anyone would see. */
  private async paint(call: ShowCall) {
    const pen = this.canvas?.getContext('2d')
    if (!pen) return
    pen.clearRect(0, 0, pen.canvas.width, pen.canvas.height)
    await Promise.all(
      call.items.map(async (item, i) => {
        const image = new Image(CELL, CELL)
        image.src =
          'data:image/svg+xml;charset=utf-8,' +
          encodeURIComponent(atlasIcon(call.picture(item.icon)))
        await image.decode().catch(() => undefined)
        if (this.call === call && image.naturalWidth)
          pen.drawImage(image, (i % COLUMNS) * CELL + 6, Math.floor(i / COLUMNS) * CELL + 6, CELL - 12, CELL - 12)
      }),
    )
    if (this.call === call) this.atlas.value!.needsUpdate = true
  }

  /** To the lid coming off, or to everything in its place. */
  skip(all = false) {
    const to = all || this.phase === 'fly' ? this.restAt : this.phase === 'climb' ? this.burst : 0
    if (!to || this.phase === 'rest' || this.phase === 'leave') return
    this.time = to
    while (this.beats.length && this.beats[0]!.at <= to) {
      const { at, act, sound } = this.beats.shift()!
      act()
      if (at === to && !all) sound?.()
    }
  }
  get resting() {
    return this.phase === 'rest'
  }

  /** Everything flies to her, and the camera goes back. */
  leave(hero: { x: number; y: number }, done: () => void) {
    if (this.phase !== 'rest') return
    this.phase = 'leave'
    this.leaving = 0
    this.left = done
    this.toHero.x = hero.x
    this.toHero.y = 1
    this.toHero.z = hero.y
    if (this.call?.still) this.leaving = 9
  }

  private throw(x: number, y: number, z: number, grade: number, big: number) {
    const b = this.bursts[this.nextBurst++ % BURSTS]!
    const tint = this.tints[grade]!
    b.at.set(x, y, z, 0)
    b.tint.set(tint.r, tint.g, tint.b, big)
  }
  /** A shower of sparks in the world, for whoever is being shown. */
  spark(at: Spot, tint: THREE.ColorRepresentation, big: number) {
    const b = this.bursts[this.nextBurst++ % BURSTS]!
    const { r, g, b: blue } = this.tone.set(tint)
    b.at.set(at.x, at.y, at.z, 0)
    b.tint.set(r, g, blue, big)
  }
  private readonly tone = new THREE.Color()
  private readonly places = Array.from({ length: MOST }, () => new THREE.Vector3())
  private throwAt(i: number, grade: number, big: number, low: number) {
    const p = this.places[i]!
    this.throw(p.x, p.y - low * 0.2, p.z, grade, big)
  }

  /** Once a frame, after the game has placed its camera. The picture is `width` by `height` page pixels. */
  frame(camera: THREE.PerspectiveCamera, width: number, height: number, dt: number) {
    const { call } = this
    dt = Math.min(dt, 0.05)
    this.since = dt
    this.clock.value = (this.clock.value + dt) % 300
    for (const b of this.bursts) if (b.at.w < 5) b.at.w += dt
    if (this.phase === 'leave') this.leaving += dt
    else if (call) {
      this.time += dt
      while (this.beats.length && this.beats[0]!.at <= this.time) {
        const { act, sound } = this.beats.shift()!
        act()
        sound?.()
      }
    }
    if (call) {
      if (width !== this.width || height !== this.height) {
        this.width = width
        this.height = height
        this.seats = seatsFor(call.items.length, width, height, call.bounds?.())
        call.seats(this.seats)
      }
    }
    // The camera stays as long as something is held or shown, and starts back as the plaques reach her.
    const wants = this.held || (call && (this.phase !== 'leave' || this.leaving < 0.12))
    if (this.stiff) this.over = wants ? 1 : 0
    else this.over = Math.max(0, Math.min(1, this.over + (wants ? dt / (ARRIVE + 0.16) : -dt / 0.5)))
    this.weight = smooth(this.over, 0, 1)
    this.shoot(camera, width, height)
    if (call) this.pose(call)
    else (this.light.material.uniforms.power!.value as THREE.Vector4).set(0, 0, 0, 0)
    this.draw(camera, width, height, call, this.phase === 'leave' ? smooth(this.leaving, 0.12, 0.62) : 0)
    if (this.phase === 'leave' && this.leaving > 0.64) {
      this.phase = 'off'
      this.call = undefined
      this.left?.()
    }
    if (!wants && !this.over && !this.call) {
      this.active = this.root.visible = false
      camera.near = NEAR
      camera.fov = LENS
      camera.clearViewOffset()
    }
  }
  private over = 0
  private since = 0

  /** Over to the thing. It sits where the shot wants it on the page, whatever shape the page has. */
  private shoot(camera: THREE.PerspectiveCamera, width: number, height: number) {
    const shot = this.shot!
    const page = shot.frame(width, height)
    // It leans in while the lid strains, and back when it is off.
    const settle = this.steps.length
      ? 1 -
        0.06 * smooth(this.time, this.burst - 0.5, this.burst) +
        0.1 * smooth(this.time, this.burst, this.burst + 0.5)
      : 1
    const far = (height * settle) / (Math.tan((shot.lens * Math.PI) / 360) * 2 * page.scale)
    this.target.set(shot.at.x, shot.at.y, shot.at.z)
    this.gamePosition.copy(camera.position)
    this.gameTurn.copy(camera.quaternion)
    const flat = Math.cos(shot.pitch) * far
    this.look.position.set(
      this.target.x + Math.sin(shot.from) * flat,
      this.target.y + Math.sin(shot.pitch) * far,
      this.target.z + Math.cos(shot.from) * flat,
    )
    this.look.up.set(0, 1, 0)
    this.matrix.lookAt(this.look.position, this.target, this.look.up)
    this.turn.setFromRotationMatrix(this.matrix)
    let { lens } = shot
    let x = (0.5 - page.x) * width,
      y = (0.5 - page.y) * height
    if (this.swap < 1) {
      this.swap = Math.min(1, this.swap + this.since / 0.42)
      const s = smooth(this.swap, 0, 1)
      this.look.position.lerpVectors(this.was.position, this.look.position, s)
      this.turn.slerpQuaternions(this.was.turn, this.turn, s)
      lens = this.was.lens + (lens - this.was.lens) * s
      x = this.was.x + (x - this.was.x) * s
      y = this.was.y + (y - this.was.y) * s
    }
    camera.position.lerpVectors(this.gamePosition, this.look.position, this.weight)
    camera.quaternion.slerpQuaternions(this.gameTurn, this.turn, this.weight)
    camera.fov = LENS + (lens - LENS) * this.weight
    this.shift.x = Math.round(x * this.weight * 10) / 10
    this.shift.y = Math.round(y * this.weight * 10) / 10
    // What stands between the lens and the plaques is not drawn at all.
    camera.near = NEAR + (Math.max(0.2, Math.min(HANG - 0.4, far - 1.5)) - NEAR) * this.weight
    camera.setViewOffset(width, height, this.shift.x, this.shift.y, width, height)
    camera.updateMatrixWorld()
  }
  private readonly shift = { x: 0, y: 0 }
  private swap = 1
  private readonly was = { position: new THREE.Vector3(), turn: new THREE.Quaternion(), lens: LENS, x: 0, y: 0 }

  private pose(call: ShowCall) {
    const { chest, time, burst, steps } = this
    let g = 0
    while (g < steps.length - 1 && time >= steps[g + 1]!) g++
    const open = this.phase === 'climb' ? -1 : time - burst
    chest.grade = open >= 0 ? call.grade : g
    const from = steps[g] ?? 0,
      to = steps[g + 1] ?? burst
    const part = time < from ? 0 : Math.min(1, (time - from) / Math.max(0.01, to - from))
    const force = open >= 0 || time < from ? 0 : Math.sin(part * Math.PI) * (0.5 + g * 0.22)
    chest.sway = Math.sin(time * 58) * 0.016 * force
    chest.squash =
      open >= 0 ? 1 + 0.16 * Math.exp(-open * 7) * Math.cos(open * 24) : 1 - 0.06 * smooth(time, burst - 0.16, burst)
    chest.swing = open < 0 ? 0.085 * force : 1.95 * (1 - Math.exp(-open * 8) * Math.cos(open * 12))
    chest.glow =
      open >= 0 ? 1.1 + 2 * Math.exp(-open * 2) : time < (steps[0] ?? 0) ? 0.5 : 0.8 + g * 0.18 + 1.2 * (1 - part)
    chest.lift = 0
    chest.grow = 1
    if (call.falls) {
      chest.lift = time < FALL ? 6.5 * (1 - (time / FALL) ** 2) : 0
      if (time > FALL && time < this.arrive)
        chest.squash = 1 - 0.22 * Math.exp(-(time - FALL) * 9) * Math.cos((time - FALL) * 26)
      if (this.phase === 'leave') chest.grow = 1 - smooth(this.leaving, 0.1, 0.5)
    }
    const uniforms = this.light.material.uniforms
    const power = uniforms.power!.value as THREE.Vector4
    const leak =
      time < (steps[0] ?? 0)
        ? 0
        : (0.5 + g * 0.22) * (0.62 + 0.72 * Math.exp(-part * 4)) * (0.92 + 0.08 * Math.sin(time * 31))
    const away = this.phase === 'leave' ? Math.max(0, 1 - this.leaving * 3) : 1
    const shaft = open < 0 ? 0 : (0.2 + call.grade * 0.03 + 1.25 * Math.exp(-open * 3)) * Math.min(1, open * 16)
    const tray = call.kind === 'tray'
    power.set(
      open < 0 ? leak : 0.5 * Math.exp(-open * 5),
      shaft * away,
      (open < 0 ? leak * 0.5 : 0.34 + Math.exp(-open * 3)) * away * (tray ? 0 : 1),
      0,
    )
    ;(uniforms.tint!.value as THREE.Color).copy(this.tints[chest.grade]!)
    this.light.position.set(call.at.x, call.at.y - 0.56 * call.size, call.at.z)
    this.light.rotation.y = call.yaw
    this.light.scale.setScalar(call.size)
  }

  private draw(
    camera: THREE.PerspectiveCamera,
    width: number,
    height: number,
    call: ShowCall | undefined,
    out: number,
  ) {
    const veil = this.veil.material.uniforms
    const shot = this.shot!
    const page = shot.frame(width, height)
    const tray = call?.kind === 'tray'
    // Where the thing is in the picture. What comes out of a tray stands before it, so the clear spot closes.
    this.spot.set(shot.at.x, shot.at.y, shot.at.z).project(camera)
    const closed = tray ? 1 - 0.9 * smooth(this.time, 0, 0.5) * (1 - out) : 1
    ;(veil.hole!.value as THREE.Vector4).set(
      this.spot.x,
      this.spot.y - 0.04,
      ((shot.clear[0] * page.scale * 2) / width) * closed + 1e-3,
      ((shot.clear[1] * page.scale * 2) / height) * closed + 1e-3,
    )
    veil.power!.value = this.weight * 0.97
    const glow = veil.tint!.value as THREE.Color
    if (call) glow.copy(this.tints[this.chest.grade]!)
    else glow.setScalar(0)
    const { plaques, runes } = this
    plaques.mesh.count = runes.count = 0
    plaques.mesh.visible = runes.visible = false
    if (!call) return
    this.spot.set(call.at.x, call.at.y, call.at.z).project(camera)
    const mouthX = (this.spot.x * 0.5 + 0.5) * width,
      mouthY = (0.5 - this.spot.y * 0.5) * height
    this.sparks.material.uniforms.high!.value =
      height * camera.projectionMatrix.elements[5]! * 0.5 * (globalThis.devicePixelRatio > 1 ? 1.5 : 1)
    this.spot.set(this.toHero.x, this.toHero.y, this.toHero.z).project(camera)
    const heroX = (this.spot.x * 0.5 + 0.5) * width,
      heroY = (0.5 - this.spot.y * 0.5) * height
    const open = this.time - this.burst
    const k = (2 * HANG * Math.tan((camera.fov * Math.PI) / 360)) / height
    for (let i = 0; i < call.items.length; i++) {
      const f = this.flight[i]!,
        seat = this.seats[i]!,
        { grade } = call.items[i]!
      const t = open - f.start
      if (t < 0 && this.phase !== 'rest') continue
      // Up in an arc, turning like a coin; a held breath; light; and down with its weight.
      const rise = 1 - (1 - Math.min(1, t / 0.76)) ** 3
      const lit = open - f.lit,
        fallen = open - f.down
      const lift = seat.size * 0.2
      const drop = lit < 0 ? 0 : fallen >= 0 ? 1 : (lit / (f.down - f.lit)) ** 2.6
      const up = lit > 0 && fallen < 0 ? Math.sin((lit / (f.down - f.lit)) * Math.PI) * 0.12 * seat.size : 0
      const side = i % 2 ? 1 : -1
      let x = mouthX + (seat.x - mouthX) * rise + Math.sin(rise * Math.PI) * 26 * side
      let y = mouthY + (seat.y - lift - mouthY) * rise + lift * drop - up
      let size = seat.size * (0.16 + 0.84 * rise) * (1 + 0.14 * Math.exp(-Math.max(0, lit) * 7) * (lit > 0 ? 1 : 0))
      let bounce = fallen > 0 ? Math.exp(-fallen * 11) * Math.cos(fallen * 34) * 0.17 : 0
      let yaw = (1 - rise) * 11 * side + (lit > 0 ? 6.2832 * (1 - (1 - Math.min(1, lit / 0.3)) ** 3) : 0)
      const calm = Math.max(0, Math.min(1, fallen * 1.5))
      yaw += Math.sin(this.clock.value * 1.15 + i * 1.3) * 0.2 * calm
      const pitch = -0.1 + Math.sin(this.clock.value * 0.9 + i) * 0.07 * calm
      let glow = lit < 0 ? 0.34 + 0.2 * Math.min(1, t) : 1 - 0.62 * calm + Math.max(0, 1 - lit * 2.4)
      if (this.phase === 'leave') {
        const go = Math.max(0, Math.min(1, (this.leaving - i * 0.035) / 0.34)) ** 2
        x += (heroX - x) * go
        y += (heroY - y) * go
        size *= 1 - go * 0.9
        yaw += go * 7
        glow *= 1 - go
        bounce = 0
      }
      this.spot
        .set((x + this.shift.x - width / 2) * k, -(y + this.shift.y - height / 2) * k, -HANG)
        .applyQuaternion(camera.quaternion)
        .add(camera.position)
      this.places[i]!.copy(this.spot)
      const tall = (size * k) / 1.02
      this.turn.copy(camera.quaternion)
      this.spin.setFromEuler(this.euler.set(pitch, yaw, 0))
      this.size.set(tall * (1 + bounce), tall * (1 - bounce), tall)
      this.matrix.compose(this.spot, this.turn.multiply(this.spin), this.size)
      const tint = this.own[i] ?? this.tints[grade]!
      const n = plaques.add(this.matrix, tint, lit < 0 ? 0.5 : 0.95 + Math.max(0, 1 - lit * 2.5) * 1.4, grade)
      if (n >= 0)
        plaques.face!.setXYZW(
          n,
          i % COLUMNS,
          Math.floor(i / COLUMNS),
          lit < 0 ? 0 : 1 + Math.max(0, 1 - lit * 3) * 1.6,
          0,
        )
      // The runes lie flat to the lens, behind it.
      this.size.setScalar(tall * 0.8 * (0.35 + 0.65 * Math.min(1, Math.max(0, t - 0.25) * 2.2)))
      this.matrix.compose(this.spot, camera.quaternion, this.size)
      runes.setMatrixAt(runes.count, this.matrix)
      this.runeLook.setXYZW(runes.count, tint.r, tint.g, tint.b, glow * (1 - out))
      runes.count++
    }
    plaques.finish()
    plaques.mesh.visible = plaques.mesh.count > 0
    runes.visible = runes.count > 0
    uploadBatch(runes)
    upload(this.runeLook, 0, runes.count)
  }

  dispose() {
    this.plaques.dispose()
    ;(this.plaques.mesh.material as THREE.Material).dispose()
    this.atlas.value?.dispose()
    for (const mesh of [this.veil, this.light, this.runes, this.sparks]) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    this.runes.dispose()
  }
}
