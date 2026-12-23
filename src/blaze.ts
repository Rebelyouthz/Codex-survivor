import * as THREE from 'three'

/**
 * Fire with a body. Each puff is written once, when it is born, and everything after that runs in
 * the shader from its age: it is thrown, brakes against the air, rises, burns from a hot heart to
 * a dark edge and tears apart along its own noise. One draw call for all the fire there is.
 */
const TILE = 64
const SHEETS = 4
export const PUFFS = 224

/** Four different clouds, side by side. Red: how dense. Green: where it tears first. */
export function clouds() {
  const width = TILE * SHEETS
  const data = new Uint8Array(width * TILE * 2)
  const lattice = 17
  for (let sheet = 0; sheet < SHEETS; sheet++) {
    let s = 7919 * (sheet + 3)
    const grid = Array.from({ length: lattice * lattice * 3 }, () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0
      return s / 4294967296
    })
    const field = (x: number, y: number, octave: number) => {
      const size = 4 << octave
      const gx = x * size,
        gy = y * size
      const ix = Math.floor(gx),
        iy = Math.floor(gy)
      const fx = gx - ix,
        fy = gy - iy
      const u = fx * fx * (3 - 2 * fx),
        v = fy * fy * (3 - 2 * fy)
      const at = (a: number, b: number) => grid[octave * lattice * lattice + (b % lattice) * lattice + (a % lattice)]!
      return (
        (at(ix, iy) * (1 - u) + at(ix + 1, iy) * u) * (1 - v) + (at(ix, iy + 1) * (1 - u) + at(ix + 1, iy + 1) * u) * v
      )
    }
    for (let y = 0; y < TILE; y++)
      for (let x = 0; x < TILE; x++) {
        const u = (x + 0.5) / TILE,
          v = (y + 0.5) / TILE
        const cloud = 0.5 * field(u, v, 0) + 0.31 * field(u, v, 1) + 0.19 * field(u, v, 2)
        const r = Math.hypot(u - 0.5, v - 0.5) * 2
        const round = Math.max(0, 1 - r * r)
        const i = (y * width + sheet * TILE + x) * 2
        data[i] = Math.round(255 * Math.min(1, Math.max(0, round * (0.38 + 1.15 * cloud))))
        data[i + 1] = Math.round(255 * Math.min(1, Math.max(0, cloud * 1.35 - 0.2)))
      }
  }
  return { data, width, height: TILE }
}

const vertex = /* glsl */ `
attribute vec4 place;  // x, height, z, birth
attribute vec4 aim;    // speed x, up, z, how fast the air stops it
attribute vec4 form;   // size at birth, size at the end, life, cloud
attribute vec4 tone;   // colour, how much smoke it leaves
uniform float now;
varying vec2 vUv;
varying vec4 vTone;
varying vec2 vAge;     // share of its life, a number of its own
varying vec2 vLick;    // where the moving noise that bends the edges is read
void main() {
  float age = now - place.w;
  float share = age / max(.001, form.z);
  vTone = tone;
  vAge = vec2(share, fract(place.w * 57.3 + place.x * 1.7 + place.z * 2.9));
  if (age < 0. || share >= 1.) {
    gl_Position = vec4(0., 0., 2., 1.);
    vUv = vLick = vec2(0.);
    return;
  }
  float gone = (1. - exp(-aim.w * age)) / aim.w;
  vec3 at = place.xyz + aim.xyz * gone;
  at.y = max(.12, at.y + share * share * .55);
  float size = mix(form.x, form.y, 1. - (1. - share) * (1. - share));
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  // The faster it goes, the more it is a tongue that points where it is going.
  vec3 pace = aim.xyz * exp(-aim.w * age);
  vec2 flow = vec2(dot(pace, right), dot(pace, up) + .35);
  float rush = length(flow);
  float pull = 1. + min(1.5, rush * .13);
  vec2 along = flow / max(.001, rush);
  vec2 q = position.xy * size * vec2(pull, 1. / sqrt(pull));
  q = vec2(q.x * along.x - q.y * along.y, q.x * along.y + q.y * along.x);
  vec2 flip = vec2(1., fract(vAge.y * 7.) > .5 ? 1. : -1.);
  vUv = vec2((form.w + .5 + position.x * .97) / ${SHEETS}., .5 + position.y * flip.y * .97);
  vLick = vec2((mod(form.w + 1., ${SHEETS}.) + .5 + position.x * .5 - (fract(vAge.y * 13.) - .5) * .4) / ${SHEETS}., .5 + position.y * .5 + (.22 - share * .44));
  gl_Position = projectionMatrix * viewMatrix * vec4(at + right * q.x + up * q.y, 1.);
}
`
const fragment = /* glsl */ `
uniform sampler2D map;
varying vec2 vUv;
varying vec4 vTone;
varying vec2 vAge;
varying vec2 vLick;
void main() {
  float share = vAge.x;
  vec2 bend = vec2(texture2D(map, vLick).g, texture2D(map, vec2(vLick.x, 1. - vLick.y)).g) - .42;
  vec2 s = texture2D(map, vUv + bend * vec2(.34 / ${SHEETS}., .34)).rg;
  // It tears from its thin places inwards.
  float cut = mix(.16, .9, share * share) * (.45 + 1.1 * s.g);
  float body = smoothstep(cut, cut + .14, s.r);
  if (body < .01) discard;
  float heat = clamp((s.r - cut) * 1.7, 0., 1.) * (1. - share);
  float lit = 1. - smoothstep(.45, .95, share);
  vec3 core = mix(vTone.rgb, vec3(1., .8, .42) * max(max(vTone.r, vTone.g), vTone.b), heat * heat * .8);
  vec3 color = mix(vTone.rgb * vec3(.4, .26, .26), core, clamp(heat * 2.1, 0., 1.)) * (.5 + 1.02 * heat) * lit;
  float smoke = vTone.a * smoothstep(.32, .8, share) * (1. - smoothstep(.82, 1., share));
  gl_FragColor = vec4(color * body, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.a = body * (smoke * .5 + lit * .5);
}
`

export class Blaze {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>
  private readonly rows: THREE.InstancedBufferAttribute[]
  private readonly map: THREE.DataTexture
  private next = 0
  private live = 0
  private clock = 0
  private until = 0
  private from = PUFFS
  private to = 0

  constructor() {
    const { data, width, height } = clouds()
    this.map = new THREE.DataTexture(data, width, height, THREE.RGFormat)
    this.map.minFilter = this.map.magFilter = THREE.LinearFilter
    this.map.needsUpdate = true
    const geometry = new THREE.InstancedBufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3),
    )
    geometry.setIndex([0, 1, 2, 0, 2, 3])
    this.rows = ['place', 'aim', 'form', 'tone'].map((name) => {
      const row = new THREE.InstancedBufferAttribute(new Float32Array(PUFFS * 4), 4).setUsage(THREE.DynamicDrawUsage)
      geometry.setAttribute(name, row)
      return row
    })
    geometry.instanceCount = 0
    this.mesh = new THREE.Mesh(
      geometry,
      new THREE.ShaderMaterial({
        uniforms: { now: { value: 0 }, map: { value: this.map } },
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        // Light on top of what is behind it, and a little of it taken away where the smoke hangs.
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
      }),
    )
    this.mesh.name = 'Fire'
    this.mesh.frustumCulled = false
    this.mesh.visible = false
    this.mesh.renderOrder = 3
  }

  /** `delay` lets a jet be written in one go and still leave the nozzle bit by bit. */
  puff(
    x: number,
    y: number,
    height: number,
    vx: number,
    vy: number,
    climb: number,
    drag: number,
    size: number,
    grown: number,
    life: number,
    color: THREE.Color,
    smoke = 0.6,
    delay = 0,
  ) {
    const i = this.next
    this.next = (i + 1) % PUFFS
    this.live = Math.min(PUFFS, Math.max(this.live, i + 1))
    const [place, aim, form, tone] = this.rows
    place!.setXYZW(i, x, height, y, this.clock + delay)
    aim!.setXYZW(i, vx, climb, vy, Math.max(0.1, drag))
    form!.setXYZW(i, size, grown, life, i % SHEETS)
    tone!.setXYZW(i, color.r, color.g, color.b, smoke)
    this.from = Math.min(this.from, i)
    this.to = Math.max(this.to, i + 1)
    this.until = Math.max(this.until, this.clock + delay + life)
  }

  step(dt: number) {
    this.clock += dt
    this.mesh.material.uniforms.now!.value = this.clock
    if (this.to) {
      for (const row of this.rows) {
        row.clearUpdateRanges()
        row.addUpdateRange(this.from * 4, (this.to - this.from) * 4)
        row.needsUpdate = true
      }
      this.from = PUFFS
      this.to = 0
    }
    const burning = this.clock < this.until
    this.mesh.visible = burning
    this.mesh.geometry.instanceCount = burning ? this.live : 0
    if (burning || !this.live) return
    // Out: start over at the first place, and let the clock begin again so it never loses its decimals.
    this.live = this.next = 0
    this.clock = this.until = 0
  }

  clear() {
    this.live = this.next = 0
    this.until = 0
    this.mesh.visible = false
    this.mesh.geometry.instanceCount = 0
  }

  dispose() {
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
    this.map.dispose()
  }
}
