import * as THREE from 'three'
import { mediaFile } from './media.ts'
import type { PetSpecies } from './pets.ts'

/**
 * The body of a companion: one light mesh, twenty-four joints and no recorded clips. Paws are planted
 * where they fall and the legs are solved up from them, so no step slides at any speed. Wings fold.
 */
export const JOINTS = 24
const TAU = Math.PI * 2
type Skin = { body: THREE.BufferGeometry; egg: THREE.BufferGeometry; rest: THREE.Vector3[] }
type Baked = {
  name: 'body' | 'egg'
  scale: number
  vertices: number
  indices: number
  pivots: number[][]
  position: number
  normal: number
  colour: number
  joint: number
  weight: number
  index: number
}
const skins = new Map<PetSpecies, Promise<Skin>>()
/** One file per species, fetched the first time it is needed. */
export function petSkin(species: PetSpecies) {
  let skin = skins.get(species)
  if (!skin) {
    skin = fetch(mediaFile(`pet-${species}.bin`))
      .then((answer) => {
        if (!answer.ok) throw new Error('No body for ' + species)
        return answer.arrayBuffer()
      })
      .then(readSkin)
    skin.catch(() => skins.delete(species))
    skins.set(species, skin)
  }
  return skin
}
export function readSkin(data: ArrayBuffer): Skin {
  const view = new DataView(data)
  if (view.getUint32(0, true) !== 0x53544550) throw new Error('Not a companion')
  const long = view.getUint32(4, true)
  const list = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 8, long))) as Baked[]
  const base = 8 + long
  const build = (b: Baked) => {
    const g = new THREE.BufferGeometry()
    const at = new Int16Array(data.slice(base + b.position, base + b.position + b.vertices * 8))
    const place = new Float32Array(b.vertices * 3)
    for (let i = 0; i < b.vertices; i++)
      for (let k = 0; k < 3; k++) place[i * 3 + k] = (at[i * 4 + k]! / 32767) * b.scale
    const bytes = (from: number) => data.slice(base + from, base + from + b.vertices * 4)
    g.setAttribute('position', new THREE.BufferAttribute(place, 3))
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(b.normal)), 4, true))
    g.setAttribute('aTone', new THREE.BufferAttribute(new Uint8Array(bytes(b.colour)), 4, true))
    g.setAttribute('aJoint', new THREE.BufferAttribute(new Uint8Array(bytes(b.joint)), 4))
    g.setAttribute('aWeight', new THREE.BufferAttribute(new Uint8Array(bytes(b.weight)), 4, true))
    g.setIndex(
      new THREE.BufferAttribute(new Uint16Array(data.slice(base + b.index, base + b.index + b.indices * 2)), 1),
    )
    return g
  }
  const body = list.find((b) => b.name === 'body')!
  return {
    body: build(body),
    egg: build(list.find((b) => b.name === 'egg')!),
    rest: body.pivots.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
  }
}
/** Holds the place of a body that is still on its way, so that its program is built with the scene. */
export function blankSkin() {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3))
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(12), 4, true))
  g.setAttribute('aTone', new THREE.BufferAttribute(new Uint8Array(12), 4, true))
  g.setAttribute('aJoint', new THREE.BufferAttribute(new Uint8Array(12), 4))
  g.setAttribute('aWeight', new THREE.BufferAttribute(new Uint8Array(12), 4, true))
  return g
}

const bend = /* glsl */ `
uniform vec4 bones[${JOINTS * 3}];
attribute vec4 aJoint;
attribute vec4 aWeight;
vec4 b0, b1, b2;
void gather(){
  b0 = b1 = b2 = vec4(0.);
  for (int i = 0; i < 4; i++) {
    float w = aWeight[i];
    if (w <= 0.) continue;
    int j = int(aJoint[i] + .5) * 3;
    b0 += w * bones[j]; b1 += w * bones[j + 1]; b2 += w * bones[j + 2];
  }
}
`
const placed = 'vec4 held = vec4(position, 1.);\nvec3 transformed = vec3(dot(b0, held), dot(b1, held), dot(b2, held));'
export type PetUniforms = {
  bones: { value: Float32Array }
  /** Colour of its light, and how hard it shines. */
  tint: { value: THREE.Color }
  heat: { value: number }
}
export function petUniforms(): PetUniforms {
  const bones = new Float32Array(JOINTS * 12)
  for (let j = 0; j < JOINTS; j++) for (let k = 0; k < 3; k++) bones[j * 12 + k * 5] = 1
  return { bones: { value: bones }, tint: { value: new THREE.Color('#fff') }, heat: { value: 1 } }
}
export function petMaterial(uniforms: PetUniforms) {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0 })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec4 aTone;\nvarying vec4 vTone;\nvarying vec4 vCoat;\n' + bend,
      )
      .replace(
        '#include <beginnormal_vertex>',
        'gather();\nvec3 objectNormal = vec3(dot(b0.xyz, normal), dot(b1.xyz, normal), dot(b2.xyz, normal));\nvTone = aTone; vCoat = vec4(position, length(objectNormal) > 0. ? 1. : 0.);',
      )
      .replace('#include <begin_vertex>', placed)
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
varying vec4 vTone;
varying vec4 vCoat;
uniform vec3 tint;
uniform float heat;
float ph(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float pn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(ph(i), ph(i + vec3(1,0,0)), f.x), mix(ph(i + vec3(0,1,0)), ph(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(ph(i + vec3(0,0,1)), ph(i + vec3(1,0,1)), f.x), mix(ph(i + vec3(0,1,1)), ph(i + vec3(1,1,1)), f.x), f.y), f.z); }`,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
  vec3 hue = vTone.rgb * vTone.rgb;
  // Hair lies along the body: fine across it, long down its length.
  float strands = pn(vCoat.xyz * vec3(190., 150., 46.)) * .6 + pn(vCoat.xyz * vec3(95., 80., 24.)) * .4;
  float lit = smoothstep(.2, .9, vTone.a);
  diffuseColor.rgb = hue * (.46 + .6 * strands) * (1. - .92 * lit);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        /* glsl */ `
  float brim = pow(1. - abs(dot(normalize(vNormal), normalize(vViewPosition))), 3.);
  totalEmissiveRadiance += hue * lit * (.42 + .62 * heat);
  totalEmissiveRadiance += (tint * .17 + hue * .2 + .012) * brim * (.8 + heat * .6);`,
      )
  }
  material.customProgramCacheKey = () => 'pet'
  return material
}
export function petDepth(uniforms: PetUniforms) {
  const material = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.bones = uniforms.bones
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n' + bend)
      .replace('#include <begin_vertex>', 'gather();\n' + placed)
  }
  material.customProgramCacheKey = () => 'pet-depth'
  return material
}
/** A spirit of the same body: only its edges can be seen, and light comes through it. */
export function ghostMaterial(uniforms: PetUniforms) {
  return new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
attribute vec4 aTone;
varying vec3 vN;
varying vec3 vV;
varying float vGlow;
varying float vShow;
${bend}
void main(){
  gather();
  ${placed}
  vec3 n = vec3(dot(b0.xyz, normal), dot(b1.xyz, normal), dot(b2.xyz, normal));
  vec4 at = viewMatrix * modelMatrix * instanceMatrix * vec4(transformed, 1.);
  vN = normalize(mat3(viewMatrix) * mat3(instanceMatrix) * n);
  vV = normalize(-at.xyz);
  vGlow = aTone.a;
  vShow = instanceColor.r;
  gl_Position = projectionMatrix * at;
}`.replace(
      'attribute vec4 aTone;',
      'attribute vec4 aTone;\n#ifndef USE_INSTANCING_COLOR\nattribute vec3 instanceColor;\n#endif',
    ),
    fragmentShader: /* glsl */ `
uniform vec3 tint;
varying vec3 vN;
varying vec3 vV;
varying float vGlow;
varying float vShow;
void main(){
  float rim = pow(1. - abs(dot(normalize(vN), normalize(vV))), 1.7);
  float light = (.34 + rim * 1.5 + smoothstep(.3, .9, vGlow) * 1.4) * vShow;
  gl_FragColor = vec4(mix(tint, vec3(1.), min(.55, rim * .6)) * light, light);
  #include <colorspace_fragment>
}`,
  })
}

const HIP = 0,
  CHEST = 1,
  NECK = 2,
  HEAD = 3,
  JAW = 4,
  TAIL = [5, 6, 7, 23],
  EARS = [8, 9],
  NAPE = 22
/** Parents, in an order in which every joint comes after its own. */
const quadOrder: readonly (readonly [number, number])[] = [
  [0, -1],
  [1, 0],
  [22, 1],
  [2, 22],
  [3, 2],
  [4, 3],
  [8, 3],
  [9, 3],
  [5, 0],
  [6, 5],
  [7, 6],
  [23, 7],
  [10, 1],
  [13, 1],
  [16, 0],
  [19, 0],
]
const wingOrder: readonly (readonly [number, number])[] = [
  [0, -1],
  [1, 0],
  [2, 0],
  [3, 2],
  [4, 3],
  [5, 1],
  [6, 0],
  [7, 6],
  [8, 7],
  [9, 0],
  [10, 9],
  [11, 10],
  [12, 0],
  [13, 12],
  [14, 0],
  [15, 14],
  [16, 0],
  [17, 0],
  [18, 3],
  [19, 3],
]
type Limb = {
  top: number
  front: boolean
  left: boolean
  a: THREE.Vector3
  b: THREE.Vector3
  c: THREE.Vector3
  line: THREE.Vector3
  hinge: THREE.Vector3
  upper: number
  lower: number
  open: number
  foot: THREE.Vector3
}
export type PetMood = {
  /** Metres a second over the ground, turning in radians a second. */
  speed: number
  turn: number
  /** 0 to 1 each. */
  sit: number
  lie: number
  leap: number
  bite: number
  breath: number
  call: number
  /** Wings: how far they are folded, and whether it is diving. */
  fold: number
  stoop: number
  /** Head turned aside and down, in radians. */
  look: number
  nod: number
  curious: number
  excite: number
}
export const calmMood = (): PetMood => ({
  speed: 0,
  turn: 0,
  sit: 0,
  lie: 0,
  leap: 0,
  bite: 0,
  breath: 0,
  call: 0,
  fold: 0,
  stoop: 0,
  look: 0,
  nod: 0,
  curious: 0,
  excite: 0,
})
const X = new THREE.Vector3(1, 0, 0),
  Y = new THREE.Vector3(0, 1, 0),
  Z = new THREE.Vector3(0, 0, 1)
const qa = new THREE.Quaternion(),
  qb = new THREE.Quaternion(),
  va = new THREE.Vector3(),
  vb = new THREE.Vector3(),
  vc = new THREE.Vector3(),
  wrist = new THREE.Vector3(),
  lift = new THREE.Vector3(),
  target = new THREE.Vector3()
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Poses a skeleton. It owns no mesh, so ghosts and living ones share it. */
export class PetPose {
  readonly species: PetSpecies
  private readonly rest: THREE.Vector3[]
  private readonly turn = Array.from({ length: JOINTS }, () => new THREE.Quaternion())
  private readonly at = Array.from({ length: JOINTS }, () => new THREE.Vector3())
  private readonly limbs: Limb[] = []
  private phase = Math.random()
  private beat = Math.random() * TAU
  private clock = Math.random() * 50
  private wag = 0
  constructor(species: PetSpecies, rest: THREE.Vector3[]) {
    this.species = species
    this.rest = rest
    if (this.winged) return
    for (const top of [16, 19, 10, 13]) {
      const [s, e, w] = [rest[top]!, rest[top + 1]!, rest[top + 2]!]
      const front = top < 16
      const foot = new THREE.Vector3(w.x, 0, w.z + (front ? 0.015 : 0.03))
      const a = e.clone().sub(s),
        b = w.clone().sub(e),
        line = w.clone().sub(s)
      const upper = a.length(),
        lower = b.length(),
        far = line.length()
      const hinge = new THREE.Vector3().crossVectors(line, a).normalize()
      this.limbs.push({
        top,
        front,
        left: top === 10 || top === 16,
        a,
        b,
        c: foot.clone().sub(w),
        line: line.normalize(),
        hinge,
        upper,
        lower,
        open: Math.acos(Math.min(1, (upper * upper + far * far - lower * lower) / (2 * upper * far))),
        foot,
      })
    }
  }
  get winged() {
    return this.species === 'corbie' || this.species === 'sparkwing'
  }
  private spin(joint: number, axis: THREE.Vector3, angle: number) {
    this.turn[joint]!.multiply(qa.setFromAxisAngle(axis, angle))
  }
  /** Local turns become places and turns in the body's own space. */
  private settle(order: readonly (readonly [number, number])[], lift: THREE.Vector3) {
    for (const [joint, parent] of order) {
      if (parent < 0) {
        this.at[joint]!.copy(this.rest[joint]!).add(lift)
        continue
      }
      this.turn[joint]!.premultiply(this.turn[parent]!)
      this.at[joint]!.copy(this.rest[joint]!)
        .sub(this.rest[parent]!)
        .applyQuaternion(this.turn[parent]!)
        .add(this.at[parent]!)
    }
  }
  /** Shoulder to paw: the paw stands where it is told and the joints between find their own way. */
  private solve(limb: Limb, target: THREE.Vector3, paw: number) {
    const top = this.at[limb.top]!
    qb.setFromAxisAngle(X, paw)
    wrist.copy(limb.c).applyQuaternion(qb).negate().add(target)
    va.subVectors(wrist, top)
    const far = Math.min(
      limb.upper + limb.lower - 0.002,
      Math.max(Math.abs(limb.upper - limb.lower) + 0.01, va.length()),
    )
    va.normalize()
    const open = Math.acos(
      Math.min(1, Math.max(-1, (limb.upper ** 2 + far ** 2 - limb.lower ** 2) / (2 * limb.upper * far))),
    )
    const thigh = this.turn[limb.top]!,
      shin = this.turn[limb.top + 1]!
    thigh.setFromUnitVectors(limb.line, va)
    thigh.premultiply(qa.setFromAxisAngle(vb.copy(limb.hinge).applyQuaternion(thigh), open - limb.open))
    const knee = this.at[limb.top + 1]!.copy(limb.a).applyQuaternion(thigh).add(top)
    vc.copy(va).multiplyScalar(far).add(top).sub(knee).normalize()
    vb.copy(limb.b).normalize().applyQuaternion(thigh)
    shin.setFromUnitVectors(vb, vc).multiply(thigh)
    this.at[limb.top + 2]!.copy(limb.b).applyQuaternion(shin).add(knee)
    this.turn[limb.top + 2]!.copy(qb)
  }

  update(mood: PetMood, size: number, dt: number, out: Float32Array) {
    this.clock += dt
    for (const q of this.turn) q.identity()
    if (this.winged) this.flutter(mood, dt)
    else this.walk(mood, size, dt)
    for (let j = 0; j < JOINTS; j++) {
      const q = this.turn[j]!,
        p = this.at[j]!,
        r = this.rest[j]!
      const { x, y, z, w } = q
      const m = j * 12
      // Folded, the feathers slide in over each other.
      const slide = this.species === 'corbie' && j > 5 && j < 12 ? 1 - 0.66 * mood.fold : 1
      const a = 1 - 2 * (y * y + z * z),
        b = 2 * (x * y - z * w),
        c = 2 * (x * z + y * w) * slide,
        d = 2 * (x * y + z * w),
        e = 1 - 2 * (x * x + z * z),
        f = 2 * (y * z - x * w) * slide,
        g = 2 * (x * z - y * w),
        h = 2 * (y * z + x * w),
        i = (1 - 2 * (x * x + y * y)) * slide
      out[m] = a
      out[m + 1] = b
      out[m + 2] = c
      out[m + 3] = p.x - (a * r.x + b * r.y + c * r.z)
      out[m + 4] = d
      out[m + 5] = e
      out[m + 6] = f
      out[m + 7] = p.y - (d * r.x + e * r.y + f * r.z)
      out[m + 8] = g
      out[m + 9] = h
      out[m + 10] = i
      out[m + 11] = p.z - (g * r.x + h * r.y + i * r.z)
    }
  }

  private walk(mood: PetMood, size: number, dt: number) {
    const { clock } = this
    const worm = this.species === 'knucker',
      dog = this.species === 'grim'
    const pace = mood.speed / size
    const trot = smooth(0.7, 2, pace),
      run = worm ? 0 : smooth(3, 5.2, pace)
    const period = worm
      ? 0.62 - 0.3 * smooth(0.5, 5, pace) - 0.08 * smooth(5, 10, pace)
      : 0.66 - 0.22 * trot - 0.06 * run - 0.1 * smooth(5, 10, pace)
    const moving = smooth(0.12, 0.5, pace) * (1 - mood.leap)
    this.phase = (this.phase + (dt / period) * (moving > 0 ? 1 : 0)) % 1
    const duty = 0.66 - 0.18 * trot - 0.17 * run
    const stride = Math.min(worm ? 0.34 : 0.62, pace * period * duty)
    const turnOf = this.phase * TAU
    const breath = Math.sin(clock * (dog ? 2.1 : 1.8) + 0.4 * Math.sin(clock * 0.7))
    // Hips and chest rock against each other in a gallop and bounce together in a trot.
    const rock = Math.sin(turnOf + 0.6) * run,
      bounce = Math.abs(Math.sin(turnOf)) * trot * (1 - run)
    const sit = mood.sit * (1 - moving),
      lie = mood.lie * (1 - moving)
    const down = worm ? 0.09 : dog ? 0.3 : 0.25
    lift.set(
      0,
      0.02 * bounce * moving +
        0.03 * run * Math.sin(turnOf - 0.9) +
        0.003 * breath -
        sit * (worm ? 0.05 : dog ? 0.2 : 0.17) -
        lie * down -
        mood.breath * 0.05 -
        0.05 * mood.curious * (worm ? 0 : 1),
      -mood.breath * 0.07 - sit * (worm ? 0 : 0.07),
    )
    const gather = mood.leap > 0 ? Math.sin(Math.min(1, mood.leap) * Math.PI) : 0
    // Positive about x is nose down.
    this.spin(HIP, X, 0.17 * rock * moving - sit * (worm ? 0.12 : 0.72) - gather * 0.24 - mood.call * 0.1)
    this.spin(CHEST, X, -0.27 * rock * moving + sit * 0.16 + gather * 0.2 + mood.breath * 0.1 + 0.02 * breath)
    const sway = Math.sin(turnOf) * moving
    if (worm) {
      this.spin(HIP, Y, 0.2 * sway)
      this.spin(CHEST, Y, -0.36 * Math.sin(turnOf - 0.5) * moving)
      this.spin(NAPE, Y, 0.24 * Math.sin(turnOf - 1) * moving)
      this.spin(HIP, Z, 0.05 * sway)
    } else {
      this.spin(HIP, Z, 0.045 * sway * (1 - run))
      this.spin(CHEST, Z, -0.05 * sway * (1 - run))
    }
    const lean = Math.max(-0.35, Math.min(0.35, mood.turn * 0.05))
    this.spin(HIP, Z, -lean * 0.4 * moving)
    this.spin(CHEST, Y, lean * 0.5)
    // Head: level while the body rocks, up for a call, forward for a bite.
    const howl = mood.call * (worm ? 0.6 : 1),
      snap = mood.bite
    const jaw = worm ? 0.5 : 0.42
    this.spin(
      NAPE,
      X,
      0.1 * run + sit * 0.2 - howl * 0.42 - (worm ? mood.breath * 0.2 : 0) + lie * (worm ? 0.35 : 0.12) + 0.06 * bounce,
    )
    this.spin(
      NECK,
      X,
      0.24 * run * moving + sit * 0.26 - howl * 0.5 + snap * 0.3 + mood.breath * 0.35 + mood.nod * 0.5 + lie * 0.1,
    )
    this.spin(NECK, Y, mood.look * 0.45 + lean * 0.6)
    this.spin(
      HEAD,
      X,
      -0.12 * run * moving +
        sit * 0.12 -
        howl * 0.35 -
        snap * 0.22 -
        mood.breath * 0.3 +
        mood.nod * 0.5 +
        0.03 * breath,
    )
    this.spin(HEAD, Y, mood.look * 0.55)
    this.spin(HEAD, Z, mood.curious * 0.4)
    this.spin(
      JAW,
      X,
      jaw * Math.max(howl, snap, mood.breath) + 0.12 * run + (dog ? 0.06 + 0.04 * Math.sin(clock * 9) : 0) * (1 - lie),
    )
    // Ears flick now and then, lie back at speed and stand up at a sound.
    const flick = Math.max(0, Math.sin(clock * 1.3) - 0.93) * 9
    for (const [i, ear] of EARS.entries()) {
      const s = i ? -1 : 1
      this.spin(
        ear,
        X,
        -0.55 * run -
          howl * 0.5 -
          mood.bite * 0.5 +
          (i ? flick : Math.max(0, Math.sin(clock * 0.9 + 2) - 0.95) * 11) * 0.5,
      )
      this.spin(ear, Z, s * (0.12 * run - 0.1 * mood.excite))
    }
    this.wag += dt * (3.4 + 9 * mood.excite + 3 * trot)
    const wide = worm ? 0.2 : 0.1 + 0.28 * mood.excite + 0.05 * trot
    for (const [i, joint] of TAIL.entries()) {
      const late = worm
        ? Math.sin(turnOf - 1.1 - i * 0.85) * moving * 0.4 + Math.sin(clock * 0.9 - i * 0.8) * 0.14 * (1 - moving)
        : 0
      this.spin(
        joint,
        Y,
        late +
          wide * (worm ? 0.3 : 1) * Math.sin(this.wag - i * 0.7) +
          (sit + lie) * (worm ? 0.25 : 0.5) +
          (worm ? mood.breath * 0.1 : 0),
      )
      this.spin(
        joint,
        X,
        (i === 0
          ? (dog ? -0.06 : -0.04) -
            0.2 * run * (worm ? 0 : 1) +
            howl * 0.3 +
            mood.excite * 0.16 +
            sit * (worm ? 0.1 : 0.62) +
            lie * 0.1
          : 0) +
          0.1 * Math.sin(turnOf - i * 0.9) * moving * (worm ? 0 : 1) -
          (sit + lie) * (worm ? 0 : 0.13) * (i ? 1 : 0),
      )
    }
    this.settle(quadOrder, lift)
    const offsets = this.gait(trot, run)
    for (const [i, limb] of this.limbs.entries()) {
      const p = (this.phase + offsets[i]!) % 1
      let z: number,
        y = 0,
        paw = 0
      if (p < duty) z = stride * (0.5 - p / duty)
      else {
        const k = (p - duty) / (1 - duty)
        const swing = k * k * (3 - 2 * k)
        z = stride * (swing - 0.5)
        y = Math.sin(k * Math.PI) * (worm ? 0.05 : 0.055 + 0.03 * trot + 0.05 * run)
        paw = Math.sin(Math.min(1, k * 1.35) * Math.PI) * (limb.front ? 1 : 0.8) * (0.5 + 0.5 * trot)
      }
      target.copy(limb.foot)
      target.z += z * moving
      target.y += y * moving
      paw *= moving
      if (run && !worm) target.z += (limb.front ? 0.05 : -0.03) * run
      if (sit && !worm) {
        // Hind paws come forward under it, hocks to the ground. The front ones stay and straighten.
        target.z += sit * (limb.front ? -0.06 : dog ? 0.19 : 0.16)
        target.x *= 1 + (limb.front ? 0 : 0.3 * sit)
        if (!limb.front) paw -= 0.95 * sit
      }
      if (lie && !worm) {
        // Forearms and hocks lie flat, paws before it like a sphinx.
        target.z += lie * (limb.front ? 0.2 : 0.17)
        target.y += lie * 0.025
        target.x *= 1 + lie * (limb.front ? 0.15 : 0.6)
        paw -= lie * (limb.front ? 1.35 : 1.2)
      }
      if (gather) {
        // Fore paws reach for the prey, hind legs trail out.
        target.y += gather * (limb.front ? 0.17 : 0.08)
        target.z += gather * (limb.front ? 0.2 : -0.24)
        paw += gather * (limb.front ? -0.5 : 1)
      }
      this.solve(limb, target, paw)
    }
  }
  private readonly offs = [0, 0, 0, 0]
  /** Hind left, hind right, fore left, fore right: a walk, a trot and a gallop, one melting into the next. */
  private gait(trot: number, run: number) {
    const o = this.offs
    o[0] = 0
    o[1] = 0.5 - 0.4 * run
    o[2] = 0.75 - 0.25 * trot - 0.02 * run
    o[3] = 0.25 - 0.25 * trot + 0.6 * run
    return o
  }

  private flutter(mood: PetMood, dt: number) {
    const { clock } = this
    const bird = this.species === 'corbie'
    const fold = mood.fold,
      stoop = mood.stoop
    const hard = Math.max(mood.excite, mood.call, smooth(3, 7, mood.speed) * 0.5)
    this.beat +=
      dt * TAU * (bird ? 2.6 + 2.2 * hard : 8.5 + 4 * hard) * (1 - 0.8 * fold) * (bird ? 1 - stoop * 0.85 : 1)
    // A raven rests on the air between bursts of beats.
    const glide = bird ? smooth(0.15, 0.75, Math.sin(clock * 0.8)) * (1 - hard) * (1 - fold) : 0
    const wide = (bird ? 0.62 : 0.8) * (1 - fold) * (1 - glide * 0.9) * (1 - stoop * 0.8)
    const up = Math.sin(this.beat),
      late = Math.sin(this.beat - 0.75),
      last = Math.sin(this.beat - 1.35)
    lift.set(0, -up * (bird ? 0.035 : 0.014) * (1 - fold), 0)
    const forward = Math.min(0.5, mood.speed * 0.045)
    this.spin(
      0,
      X,
      (bird ? -0.08 : -0.42) * (1 - fold) +
        forward * (1 - fold) +
        stoop * 0.45 -
        mood.call * 0.45 +
        fold * (bird ? -0.38 : 0),
    )
    this.spin(0, Z, -Math.max(-0.6, Math.min(0.6, mood.turn * 0.12)) * (1 - fold))
    this.spin(1, X, (bird ? 0.03 : 0.22 + 0.08 * Math.sin(clock * 2.1)) * (1 - fold))
    this.spin(5, X, (bird ? 0.1 * late * (1 - fold) + 0.4 * mood.call : 0.15 * (1 - fold)) + (bird ? 0.12 * fold : 0))
    // The head stays level whatever the body does.
    this.spin(2, X, -forward * 0.4 + fold * 0.18 + mood.nod * 0.5 + mood.bite * 0.3)
    this.spin(2, Y, mood.look * 0.4)
    this.spin(3, X, -forward * 0.4 + fold * 0.16 + mood.nod * 0.5 - stoop * 0.3 + mood.call * 0.2)
    this.spin(3, Y, mood.look * 0.6)
    this.spin(3, Z, mood.curious * 0.45)
    this.spin(4, X, 0.4 * Math.max(mood.call, mood.bite))
    for (const s of [1, -1]) {
      const at = s > 0 ? 6 : 9
      if (bird) {
        // Spread, beating, swept back in a stoop, or folded along the back.
        this.spin(at, Y, s * (1.32 * fold + stoop * 0.55))
        this.spin(at, Z, s * (wide * up + 0.12 * glide + fold * 0.1 + stoop * 0.42))
        this.spin(at, X, -0.25 * wide * Math.cos(this.beat) + 0.8 * fold)
        this.spin(at + 1, Y, s * (-2.35 * fold - stoop * 0.5))
        this.spin(at + 1, Z, s * (wide * 0.45 * late + 0.06 * glide - 0.12 * Math.max(0, up)))
        this.spin(at + 2, Y, s * (2.25 * fold + stoop * 0.75))
        this.spin(at + 2, Z, s * (wide * 0.62 * last + 0.16 * glide))
      } else {
        this.spin(at, Y, s * (0.95 * fold))
        this.spin(at, Z, s * (wide * up + 0.16 * (1 - fold) - 0.42 * fold))
        this.spin(at, X, -0.35 * wide * Math.cos(this.beat))
        this.spin(s > 0 ? 16 : 17, Y, s * 0.55 * fold)
        this.spin(s > 0 ? 16 : 17, Z, s * (wide * 0.9 * late + 0.12 * (1 - fold) - 0.4 * fold))
        const feeler = s > 0 ? 18 : 19
        this.spin(feeler, X, 0.12 * Math.sin(clock * 2.7 + s) - 0.2 * mood.excite)
        this.spin(feeler, Z, s * (0.08 * Math.sin(clock * 1.9)))
      }
      const leg = s > 0 ? 12 : 14
      // Legs tucked up in the air, forward to strike, straight to stand.
      this.spin(leg, X, (1 - fold) * (bird ? 0.95 : 0.4) - mood.bite * 1.2 + 0.38 * fold * (bird ? 1 : 0))
      this.spin(leg + 1, X, (1 - fold) * (bird ? 0.75 : 0.5) - mood.bite * 0.5)
    }
    this.settle(wingOrder, lift)
    for (let j = 20; j < JOINTS; j++) this.at[j]!.copy(this.rest[j]!)
  }
}
