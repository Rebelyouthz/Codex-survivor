import { sparks, turning } from './forgeDrive.ts'
import { lens, parcel, rack } from './campSigns.ts'
import { PROVISION_IDS } from './provisions.ts'
import { isStation, type Station, type StationRanks } from './stationRanks.ts'
import { lamp } from './lanterns.ts'
import { detail, EVEN } from './nature.ts'
import { EGG_NESTS, PERCH } from './campLayout.ts'
import * as THREE from 'three'
import { cedar } from './cabinPatterns.ts'

/**
 * Camp architecture. Every house is raised the way it would be in the field,
 * one construction phase at a time, and each looks like what it is: a log
 * cabin, an open smithy with a stone forge, a trading stall, a half-timbered
 * mission house with its antenna, a barn, a creature pen and a salvaged-metal
 * clinic. Pieces carry their phase and build order so the camp can animate
 * only what a phase adds, with pieces sharing a surface merged before the drop.
 */

export type Live = (seconds: number) => void
type Surface = 'matte' | 'metal' | 'cloth' | 'glow'
type Axis = 'x' | 'y' | 'z'
type Options = {
  rx?: number
  ry?: number
  rz?: number
  surface?: Surface
  jitter?: number
  shadow?: boolean
  fibre?: Axis
}

function hash(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

/** A chiselled stone block with baked light and dark grain. */
function rough(seed: number, bedded: boolean) {
  const geometry = new THREE.BoxGeometry(1, 1, 1, 4, 4, 4)
  const position = geometry.getAttribute('position')
  const colors = new Float32Array(position.count * 3)
  const phase = hash(seed) * 6
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const y = position.getY(i)
    const z = position.getZ(i)
    const wave = Math.sin(x * 9 + y * 14 + z * 6 + phase)
    const grain = Math.sin(x * 53 + y * 27 - z * 17 + phase)
    const chamfer = Math.pow(Math.abs(x) * 2 * Math.abs(y) * 2 * Math.abs(z) * 2, 1.15) * 0.2
    const k = 1 - chamfer + wave * 0.05 + grain * 0.02
    position.setXYZ(i, x * k + 0.04 * y, y * k, z * k - 0.05 * y)
    const shade = 0.82 + 0.13 * wave + 0.08 * grain + y * 0.18
    colors.set([shade, shade, shade], i * 3)
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  // Keep the entire hewn silhouette. The underside of level masonry
  // resting in soil or on a slab can never be seen through its bed.
  if (bedded) {
    const bottom = geometry.groups.find(group => group.materialIndex === 3)!
    const indices = geometry.index!.array
    indices.copyWithin(bottom.start, bottom.start + bottom.count)
    geometry.clearGroups()
    geometry.setIndex(new THREE.BufferAttribute(indices.subarray(0, indices.length - bottom.count), 1))
  }
  return geometry
}

/** A triangular prism: the triangle spans x (width) and y (height), extruded along z. */
function prismGeometry(w: number, h: number, d: number) {
  const a = [-w / 2, 0],
    b = [w / 2, 0],
    c = [0, h]
  const f = d / 2
  const v = (p: number[], z: number) => [p[0], p[1], z]
  const tris = [
    [v(a, f), v(b, f), v(c, f)],
    [v(b, -f), v(a, -f), v(c, -f)],
    [v(a, -f), v(b, -f), v(b, f)],
    [v(a, -f), v(b, f), v(a, f)],
    [v(b, f), v(b, -f), v(c, -f)],
    [v(b, f), v(c, -f), v(c, f)],
    [v(c, f), v(c, -f), v(a, -f)],
    [v(c, f), v(a, -f), v(a, f)],
  ]
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat(2), 3))
  geometry.computeVertexNormals()
  return geometry
}

const scratch = new THREE.Color()

let puff: THREE.Texture | undefined
/** A soft round puff, drawn once and shared by every smoke sprite. */
function puffTexture() {
  if (puff || typeof document === 'undefined') return puff ?? null
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const g = canvas.getContext('2d')
  if (!g) return null
  for (let i = 0; i < 5; i++) {
    const cx = 32 + (hash(i) - 0.5) * 16,
      cy = 32 + (hash(i + 7) - 0.5) * 16,
      r = 18 + hash(i + 3) * 12
    const fill = g.createRadialGradient(cx, cy, 0, cx, cy, r)
    fill.addColorStop(0, 'rgba(255,255,255,0.5)')
    fill.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = fill
    g.fillRect(0, 0, 64, 64)
  }
  puff = new THREE.CanvasTexture(canvas)
  puff.colorSpace = THREE.SRGBColorSpace
  return puff
}

const flameVertex = /* glsl */ `
  varying vec2 at; varying float seed;
  void main() {
    vec3 foot = modelMatrix[3].xyz;
    float size = length(modelMatrix[1].xyz);
    vec3 eye = cameraPosition - foot;
    vec3 right = normalize(vec3(eye.z, 0., -eye.x) + vec3(1e-4, 0., 0.));
    // Seen from above it leans a little into the picture, or it would be a flat streak.
    vec3 up = normalize(vec3(0., 1., 0.) + vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]) * .45);
    at = vec2(position.x * 2., position.y + .5);
    seed = fract(foot.x * .37 + foot.z * .61) * 40.;
    gl_Position = projectionMatrix * viewMatrix * vec4(foot + (right * position.x * 1.15 + up * (at.y - .04) * .92) * size, 1.);
  }
`
const flameFragment = /* glsl */ `
  uniform float now; varying vec2 at; varying float seed;
  float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float cloud(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
  }
  void main() {
    vec2 p = at; float t = now + seed;
    // The air pulls it to the side, the more the higher it gets.
    float bend = cloud(vec2(seed, p.y * 1.7 - t * 1.5)) + .5 * cloud(vec2(p.x * 2.2, p.y * 3.2 - t * 2.6)) - .75;
    p.x += bend * p.y * .7;
    // Tongues: noise that rises faster than the body and tears its edge into points.
    float lick = .62 * cloud(vec2(p.x * 4.2 + seed, p.y * 2.6 - t * 2.9)) + .38 * cloud(vec2(p.x * 9., p.y * 5.4 - t * 4.6));
    float wide = .60 * smoothstep(-.12, .16, p.y) * pow(max(0., 1.02 - p.y), .72);
    float body = 1. - abs(p.x) / max(.02, wide);
    float heat = body * 1.02 - p.y * .5 + (lick - .52) * (1.15 + 1.7 * p.y);
    float shape = smoothstep(.0, .16, heat) * (1. - smoothstep(.86, 1., at.y)) * (1. - smoothstep(.82, 1., abs(at.x)));
    if (shape < .004) discard;
    vec3 tone = mix(vec3(.42, .025, .002), vec3(1.05, .16, .012), smoothstep(.04, .3, heat));
    tone = mix(tone, vec3(1.45, .5, .055), smoothstep(.26, .6, heat));
    tone = mix(tone, vec3(1.75, 1.05, .32), smoothstep(.66, 1.15, heat));
    // Hardly anything burns blue at the very foot, so the wood shows through there.
    shape *= .35 + .65 * smoothstep(-.02, .2, at.y);
    gl_FragColor = vec4(tone * shape, shape * .62);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

/** Collects a building's pieces with their phase, order and a shared surface per material. */
export class Kit {
  readonly group = new THREE.Group()
  readonly lives: Live[] = []
  private readonly surfaces: Record<Surface, THREE.Material>
  private phase = 1
  private order = 0
  private seed = 1

  readonly built: number

  constructor(built: number) {
    this.built = built
    this.surfaces = {
      matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, map: detail('rock') }),
      metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.39, metalness: 0.48 }),
      cloth: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }),
      glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    }
  }

  /** Start a construction phase. Returns false once the phase lies beyond what is built. */
  stage(n: number) {
    this.phase = n
    return n <= this.built
  }

  sign(flag: number, draw: () => void) {
    const start = this.group.children.length
    draw()
    for (let i = start; i < this.group.children.length; i++) {
      const part = this.group.children[i]
      part.userData.sign = flag
      part.visible = false
    }
  }

  piece(geometry: THREE.BufferGeometry, color: number, x: number, y: number, z: number, o: Options = {}) {
    let g = geometry.index ? geometry.toNonIndexed() : geometry
    if (g !== geometry) geometry.dispose()
    const count = g.getAttribute('position').count
    if (!g.getAttribute('normal')) g.computeVertexNormals()
    if (!g.getAttribute('uv')) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2))
    const surface = o.surface ?? 'matte'
    const mesh = new THREE.Mesh(g, this.surfaces[surface])
    mesh.position.set(x, y, z)
    mesh.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0)
    mesh.updateMatrix()
    // Bake colour, a little variation per piece, and soft ground occlusion.
    const base = scratch.setHex(color)
    const tint = 1 + (hash(this.seed++) - 0.5) * (o.jitter ?? 0.14)
    const shade = g.getAttribute('color')
    const position = g.getAttribute('position')
    const normal = g.getAttribute('normal'), uv = g.getAttribute('uv')
    const grain = surface === 'matte', offset = this.seed * .057
    const m = mesh.matrix.elements
    // A single material still covers timber and masonry. Stretch the
    // projected grain with the length of the board and show the sawn ends.
    const fibre = grain && o.fibre
    const sx = fibre === 'x' ? .23 : fibre ? 1.68 : .46
    const sy = fibre === 'y' ? .23 : fibre ? 1.68 : .77
    const sz = fibre === 'z' ? .23 : fibre ? 1.68 : .77
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const px = position.getX(i),
        py = position.getY(i),
        pz = position.getZ(i)
      const groundY = m[1] * px + m[5] * py + m[9] * pz + m[13]
      const ao = surface === 'glow' ? 1 : 0.6 + 0.4 * THREE.MathUtils.smoothstep(groundY, -0.05, 0.85)
      // The detail stays on the timber when the mill or hammer turns. Project
      // each face once, including roof tiles which have no authored UVs.
      let cut = false
      if (grain) {
        const nx = Math.abs(normal.getX(i)), ny = Math.abs(normal.getY(i)), nz = Math.abs(normal.getZ(i))
        const side = nx > ny && nx > nz
        uv.setXY(i, (side ? pz * (fibre ? sz : .46) : px * sx) + offset,
          (ny >= nx && ny >= nz ? pz * sz : py * sy) - offset)
        cut = fibre === 'x' ? nx > .96 : fibre === 'y' ? ny > .96 : fibre === 'z' && nz > .96
      }
      const s = tint * ao / (grain ? EVEN : 1)
      colors[i * 3] = base.r * s * (shade ? shade.getX(i) : 1) * (cut ? 1.47 : 1)
      colors[i * 3 + 1] = base.g * s * (shade ? shade.getY(i) : 1) * (cut ? 1.33 : 1)
      colors[i * 3 + 2] = base.b * s * (shade ? shade.getZ(i) : 1) * (cut ? 1.13 : 1)
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    mesh.castShadow = o.shadow ?? surface !== 'glow'
    mesh.receiveShadow = true
    mesh.userData.stage = this.phase
    mesh.userData.order = this.order++
    this.group.add(mesh)
    return mesh
  }

  box(color: number, x: number, y: number, z: number, w: number, h: number, d: number, o?: Options) {
    if (timber.has(color)) o = { ...o, fibre: w >= h && w >= d ? 'x' : h >= d ? 'y' : 'z' }
    return this.piece(new THREE.BoxGeometry(w, h, d), color, x, y, z, o)
  }

  /** A cylinder lying along an axis; `r2` tapers the far end. */
  cyl(
    color: number,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    axis: Axis = 'y',
    o: Options & { r2?: number; seg?: number } = {},
  ) {
    if (timber.has(color)) o = { ...o, fibre: axis }
    const g = new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg ?? 8)
    if (axis === 'x') g.rotateZ(Math.PI / 2)
    if (axis === 'z') g.rotateX(Math.PI / 2)
    return this.piece(g, color, x, y, z, o)
  }

  stone(color: number, x: number, y: number, z: number, w: number, h: number, d: number, o: Options = {}) {
    const g = rough(this.seed * 13 + 7, !o.rx && !o.rz && y - h / 2 <= .002)
    g.scale(w, h, d)
    return this.piece(g, color, x, y, z, o)
  }

  prism(color: number, x: number, y: number, z: number, w: number, h: number, d: number, o?: Options) {
    return this.piece(prismGeometry(w, h, d), color, x, y, z, o)
  }

  /** A flat outline in x/y extruded along z, centred on its depth. */
  polygon(color: number, points: [number, number][], depth: number, x: number, y: number, z: number, o?: Options) {
    const shape = new THREE.Shape(points.map(([a, b]) => new THREE.Vector2(a, b)))
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
    g.translate(0, 0, -depth / 2)
    return this.piece(g, color, x, y, z, o)
  }

  ball(color: number, x: number, y: number, z: number, r: number, sx = 1, sy = 1, sz = 1, o?: Options) {
    const g = new THREE.IcosahedronGeometry(r, 1)
    g.scale(sx, sy, sz)
    return this.piece(g, color, x, y, z, o)
  }

  ring(color: number, x: number, y: number, z: number, r: number, tube: number, o?: Options) {
    return this.piece(new THREE.TorusGeometry(r, tube, 5, 14), color, x, y, z, o)
  }

  /** A point light that only exists once its phase is built; it can breathe like a flame. */
  light(color: number, intensity: number, distance: number, x: number, y: number, z: number, flicker = 0) {
    const light = lamp(color, intensity, distance)
    light.position.set(x, y, z)
    light.userData.stage = this.phase
    light.userData.order = this.order++
    this.group.add(light)
    const phase = x * 3.1 + z * 1.7
    if (flicker)
      this.lives.push((t) => {
        light.intensity =
          intensity *
          (1 - flicker + flicker * (0.6 + 0.3 * Math.sin(t * 9.3 + phase) + 0.1 * Math.sin(t * 23.7 + phase)))
      })
    return light
  }

  /** Mark a piece as moving: it stays out of the merge and is animated every frame. */
  live(mesh: THREE.Object3D, fn: Live) {
    mesh.userData.live = true
    this.lives.push(fn)
  }

  /** A fire: one quad that turns to the eye, and everything in it is drawn by the shader. */
  flame(x: number, y: number, z: number, size = 1) {
    const now = { value: 0 }
    const material = new THREE.ShaderMaterial({
      vertexShader: flameVertex,
      fragmentShader: flameFragment,
      uniforms: { now },
      transparent: true,
      depthWrite: false,
      premultipliedAlpha: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      side: THREE.DoubleSide,
      forceSinglePass: true,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material)
    mesh.name = 'Fire'
    // The quad is turned in the shader. Its box has to hold it whichever way it faces.
    mesh.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.5, 0), 1)
    mesh.position.set(x, y, z)
    mesh.scale.setScalar(size)
    mesh.userData.stage = this.phase
    mesh.userData.order = this.order++
    this.group.add(mesh)
    this.live(mesh, (t) => {
      now.value = t % 600
    })
  }

  /** Soft puffs of smoke that rise, widen, drift with the wind and fade. */
  smoke(x: number, y: number, z: number, color = 0x8d8a84, count = 7, height = 2.6) {
    // One static mesh per plume. Each quad faces the camera in view space,
    // keeping the same apparent size as the original sprites at any zoom.
    const corners: number[] = [], uv: number[] = [], drift: number[] = [], faces: number[] = []
    for (let i=0;i<count;i++) {
      const o = 4*i
      for (const [u,v] of [[0,0],[1,0],[1,1],[0,1]]) {
        corners.push(u-.5,v-.5,0)
        uv.push(u,v)
        drift.push(i/count,i,hash(i+x)*6.28,(hash(i+2)-.5)*.6)
      }
      faces.push(o,o+1,o+2,o,o+2,o+3)
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(corners,3))
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    geometry.setAttribute('drift',new THREE.Float32BufferAttribute(drift,4))
    geometry.setIndex(faces)
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(.55,height/2,.175),height/2+1.97)
    const material = new THREE.MeshBasicMaterial({
      map: puffTexture(), transparent: true, color, depthWrite: false,
    })
    const plume = { value: new THREE.Vector2(0,height) }
    material.customProgramCacheKey = () => 'village-smoke'
    material.onBeforeCompile = shader => {
      shader.uniforms.plume = plume
      shader.vertexShader = 'uniform vec2 plume; attribute vec4 drift; varying float opacityAt;\n' +
        shader.vertexShader.replace('#include <project_vertex>', `
          float t = plume.x;
          float life = fract(t*.2 + drift.x);
          float theta = drift.z + t*drift.w;
          float s = sin(theta), c = cos(theta);
          vec3 at = vec3(life*life*1.1 + sin(t*.7 + drift.y)*.1, life*plume.y, life*.35);
          vec4 mvPosition = modelViewMatrix * vec4(at,1.);
          mvPosition.xy += mat2(c,s,-s,c)*position.xy*(.5+life*1.9);
          opacityAt = .34*sin(3.14159265*min(1.,life*1.1))*(1.-life*.4);
          gl_Position = projectionMatrix * mvPosition;
        `)
      shader.fragmentShader = 'varying float opacityAt;\n' + shader.fragmentShader.replace(
        '#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= opacityAt;')
    }
    const smoke = new THREE.Mesh(geometry,material)
    smoke.position.set(x,y,z)
    smoke.name = 'Chimney smoke'
    smoke.userData.stage = this.phase
    smoke.userData.order = this.order++
    this.group.add(smoke)
    this.live(smoke,t => { plume.value.x = t })
  }

  /** Glowing motes drifting up from embers, all in one draw. */
  embers(x: number, y: number, z: number, spread = 0.3, count = 8, color = 0xffb24a) {
    const positions = new Float32Array(count * 3)
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const motes = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color,
        size: 0.07,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    )
    motes.frustumCulled = false
    motes.userData.stage = this.phase
    motes.userData.order = this.order++
    this.group.add(motes)
    const attribute = geometry.getAttribute('position') as THREE.BufferAttribute
    this.live(motes, (t) => {
      for (let i = 0; i < count; i++) {
        const life = (t * (0.45 + hash(i) * 0.3) + hash(i + 9)) % 1
        const a = hash(i + 3) * 6.28 + t * 0.8
        positions[i * 3] = x + Math.cos(a) * spread * (0.3 + life)
        positions[i * 3 + 1] = y + life * 1.9
        positions[i * 3 + 2] = z + Math.sin(a) * spread * (0.3 + life)
      }
      attribute.needsUpdate = true
    })
  }
}

// Palette shared by the camp.
const C = {
  log: 0x6e4a31,
  logDark: 0x553826,
  plank: 0x7d5a3c,
  plankLight: 0x9a7350,
  beam: 0x4d3424,
  stone: 0x7b776c,
  stoneDark: 0x5e5a52,
  slate: 0x4a525a,
  shingle: 0x5a4a3e,
  thatch: 0xa88a4e,
  iron: 0x3d3f42,
  steel: 0x7f888e,
  brass: 0xb98b3c,
  rust: 0x8a4a2a,
  canvas: 0xd9c9a6,
  red: 0x9c3a2e,
  teal: 0x52777d,
  plaster: 0xcfc3a6,
  earth: 0x4f4334,
  straw: 0xc9a85a,
  amber: 0xffb060,
  ember: 0xff6a20,
  cyan: 0x7ff3e4,
}

const timber = new Set([C.log, C.logDark, C.plank, C.plankLight, C.beam, 0x7a3a2a, 0x6c3224])

// One construction piece per course. Offset alternate rows by half a tile,
// clip the exposed corners and darken the edge that tucks under the next row.
const tileCount = (width: number) => Math.round(width / .365)

function shingles(width: number, run: number, row: number, side: number, along: 'x' | 'z') {
  const pos: number[] = [], shade: number[] = []
  const n = tileCount(width), pitch = width / n
  const offset = (row % 2) / 2
  for (let i = 0; i < n + offset; i++) {
    const seed = i + row * 31 + side * 197
    const l = Math.max(0, i - offset) * pitch - width / 2 + 0.004
    const r = Math.min(n, i + 1 - offset) * pitch - width / 2 - 0.004
    const lip = run / 2 + hash(seed) * 0.028
    const heel = -run / 2 - 0.04
    const light = 0.74 + hash(seed + 13) * 0.47
    const weather = hash(seed + 67) - .5
    const outline = [[l, heel], [l, lip - 0.048], [l + 0.042, lip], [r - 0.033, lip], [r, lip - 0.04], [r, heel]]
    const vertex = (j: number, under = false) => {
      const [x, z] = outline[j]
      // Soot and rain collect at the sheltered head. The clipped toes
      // catch the light; mineral streaks shift hue from tile to tile.
      const toe = j === 2 || j === 3
      const tint = light * (under ? .23 : z === heel ? .45 : toe ? 1.33 : .94)
      const cool = z === heel ? .22 : 0
      pos.push(x, under ? 0 : z === heel ? 0.054 : 0.093, z)
      shade.push(tint * (1 - cool + .19 * weather), tint, tint * (1 + cool - .43 * weather))
    }
    for (let j = 1; j < 5; j++) {
      vertex(0); vertex(j); vertex(j + 1)
    }
    for (let j = 0; j < 5; j++) {
      vertex(j); vertex(j, true); vertex(j + 1)
      vertex(j + 1); vertex(j, true); vertex(j + 1, true)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3))
  return geo.rotateY(along === 'z' ? side * Math.PI / 2 : side > 0 ? 0 : Math.PI)
}

/** A pitched roof with shingle courses and gables; `along` is the ridge direction. */
function* roof(
  k: Kit,
  o: {
    w: number
    d: number
    eave: number
    pitch: number
    overhang?: number
    along?: 'x' | 'z'
    color?: number
    gable?: number
    courses?: number
    cabinRoof?: boolean
    frontRun?: number
  },
) {
  const along = o.along ?? 'x'
  const over = o.overhang ?? 0.3
  const length = (along === 'x' ? o.w : o.d) + over * 2
  const span = (along === 'x' ? o.d : o.w) / 2
  const rise = span * Math.tan(o.pitch)
  const ridge = o.eave + rise
  const run = (side: number) => side === 1 && o.frontRun !== undefined ? o.frontRun : span + over
  const t = 0.08
  const color = o.color ?? C.shingle
  for (const side of [-1, 1]) {
    const slope = run(side) / Math.cos(o.pitch)
    // u runs down the slope, n points out of the roof.
    const uy = -Math.sin(o.pitch),
      uv = Math.cos(o.pitch) * side
    const ny = Math.cos(o.pitch),
      nv = Math.sin(o.pitch) * side
    const place = (s: number, lift: number): [number, number, number] => {
      const v = uv * s + nv * lift
      const y = ridge + uy * s + ny * lift
      return along === 'x' ? [0, y, v] : [v, y, 0]
    }
    const rot = along === 'x' ? { rx: side * o.pitch } : { rz: -side * o.pitch }
    const [x, y, z] = place(slope / 2, 0)
    if (along === 'x') k.box(C.beam, x, y, z, length, t, slope, rot)
    else k.box(C.beam, x, y, z, slope, t, length, rot)
    const courses = o.courses ?? Math.max(3, Math.round(slope / 0.3))
    for (let i = 0; i < courses; i++) {
      yield
      const s = ((i + 0.5) / courses) * slope
      const [cx, cy, cz] = place(s, 0)
      const tiles = k.piece(shingles(length, slope / courses, i, side, along), color, cx, cy, cz, rot)
      if (o.cabinRoof) tiles.userData.course = { row: i, across: tileCount(length) + i % 2, courses }
    }
  }
  // Fascia boards along both eaves.
  for (const side of [-1, 1]) {
    const v = side * (run(side) - over * 0.02)
    const y = ridge - run(side) * Math.tan(o.pitch) - 0.02
    if (along === 'x') k.box(C.beam, 0, y, v, length, 0.16, 0.06)
    else k.box(C.beam, v, y, 0, 0.06, 0.16, length)
  }
  // Ridge cap and gables.
  if (along === 'x') k.box(C.beam, 0, ridge + 0.06, 0, length + 0.04, 0.12, 0.16)
  else k.box(C.beam, 0, ridge + 0.06, 0, 0.16, 0.12, length + 0.04)
  if (o.gable !== undefined) {
    for (const side of [-1, 1]) {
      if (along === 'x') k.prism(o.gable, side * (o.w / 2 - 0.05), o.eave, 0, o.d, rise, 0.1, { ry: Math.PI / 2 })
      else k.prism(o.gable, 0, o.eave, side * (o.d / 2 - 0.05), o.w, rise, 0.1)
    }
  }
  return ridge
}

/** Rough stone footing around a rectangle, with an earth fill on top. */
function* footing(k: Kit, w: number, d: number, height = 0.24, color = C.stone) {
  k.box(C.earth, 0, height / 2 - 0.02, 0, w - 0.1, height - 0.04, d - 0.1, { jitter: 0.05 })
  const step = 0.52
  for (const [len, fixed, alongX] of [
    [w, d / 2, true],
    [w, -d / 2, true],
    [d, w / 2, false],
    [d, -w / 2, false],
  ] as [number, number, boolean][]) {
    const n = Math.max(2, Math.round(len / step))
    for (let i = 0; i < n; i++) {
      yield
      const s = -len / 2 + (i + 0.5) * (len / n)
      const sw = len / n + 0.04
      if (alongX) k.stone(color, s, height / 2, fixed, sw, height, 0.32, { ry: (hash(i) - 0.5) * 0.1 })
      else k.stone(color, fixed, height / 2, s, 0.32, height, sw, { ry: (hash(i + 5) - 0.5) * 0.1 })
    }
  }
}

/** Floorboards running along x. */
function floor(k: Kit, w: number, d: number, y: number, color = C.plank, boards = 9) {
  for (let i = 0; i < boards; i++) {
    const z = -d / 2 + (i + 0.5) * (d / boards)
    k.box(color, 0, y, z, w, 0.06, d / boards - 0.02)
  }
}

function crate(k: Kit, x: number, y: number, z: number, s: number, ry = 0) {
  k.box(C.plankLight, x, y + s / 2, z, s, s, s, { ry })
  k.box(C.beam, x, y + s / 2, z, s + 0.02, s * 0.16, s + 0.02, { ry })
}

function barrel(k: Kit, x: number, y: number, z: number, r = 0.22, h = 0.62, top = C.plank) {
  k.cyl(C.plank, x, y + h / 2, z, r, h, 'y', { r2: r * 0.92, seg: 10 })
  for (const f of [0.18, 0.82]) k.cyl(C.iron, x, y + h * f, z, r + 0.012, 0.035, 'y', { seg: 10, surface: 'metal' })
  k.cyl(top, x, y + h + 0.005, z, r * 0.88, 0.02, 'y', { seg: 10 })
}

function lantern(k: Kit, x: number, y: number, z: number, glow = C.amber) {
  k.cyl(C.brass, x, y + 0.21, z, 0.143, 0.095, 'y', { surface: 'metal', r2: .054, seg: 6 })
  k.cyl(glow, x, y + 0.07, z, 0.092, 0.215, 'y', { surface: 'glow', r2: .11, seg: 6 })
  k.cyl(C.iron, x, y - 0.052, z, 0.105, 0.038, 'y', { surface: 'metal', seg: 6 })
  for (const side of [-1,1]) k.box(C.beam,x+.087*side,y+.07,z+.036,.018,.21,.019)
}

function window(k: Kit, x: number, y: number, z: number, w: number, h: number, lit: boolean, ry = 0, glow = 0xffc27a) {
  const a = Math.cos(ry),
    b = Math.sin(ry)
  const at = (u: number, v: number): [number, number] => [x + u * a + v * b, z - u * b + v * a]
  const pane = k.box(lit ? glow : 0x22302f, ...xyz(at(0, 0), y), w, h, 0.05, { ry, surface: lit ? 'glow' : 'metal' })
  if (lit) {
    // At night the interior lamp is below eye level. Bake the falloff
    // into the glass so it remains visible outside the mobile lamp pool.
    const { color, position } = pane.geometry.attributes
    for (let i = 0; i < color.count; i++) {
      const t = position.getY(i) / h + .5
      color.setXYZ(i, color.getX(i) * (1.18 - .44*t), color.getY(i) * (1.4 - .99*t), color.getZ(i) * (1.5 - 1.25*t))
    }
  }
  for (const s of [-1, 1]) k.box(C.beam, ...xyz(at((s * w) / 2, 0.03), y), 0.07, h + 0.1, 0.08, { ry })
  for (const s of [-1, 1]) k.box(C.beam, ...xyz(at(0, 0.03), y + (s * h) / 2), w + 0.1, 0.07, 0.08, { ry })
  k.box(C.beam, ...xyz(at(0, 0.04), y), 0.04, h, 0.04, { ry })
}

function xyz([x, z]: [number, number], y: number): [number, number, number] {
  return [x, y, z]
}

/** One irregular patch, with a scorched heart and a rim that sinks into
 * the meadow. The ash, stone contact and coal glow share its existing draw. */
function fireBed() {
  const pos: number[] = [0,.025,0], tone: number[] = [.36,.13,.06], faces: number[] = []
  const segments = 52
  const bands = [
    [.69, .025, 1.16, .43, .14],
    [.97, .019, .43, .34, .29],
    [1.32, .017, 1.17, 1.03, .86],
    [1.86, .012, 1.22, 1.39, .87],
    [2.43, -.064, 1.94, 2.26, 1.27],
  ]
  for (const [j, [radius, y, red, green, blue]] of bands.entries()) {
    for (let i = 0; i < segments; i++) {
      const angle = 2 * Math.PI * i / segments
      const drift = Math.sin(angle * 5 + .31) * .039 + Math.sin(angle * 8) * .024 + (hash(i + 8) - .5) * .064
      const r = radius * (1 + drift * (.32 + .17 * j))
      const light = .81 + .38 * hash(i * 71 + j)
      pos.push(r * Math.sin(angle), y, r * Math.cos(angle))
      tone.push(red * light, green * light, blue * light)
      const a = 1 + j * segments + i, b = 1 + j * segments + (i + 1) % segments
      if (j === 0) faces.push(0, a, b)
      else faces.push(a - segments, a, b, a - segments, b, b - segments)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(tone, 3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  return geo
}

/** The camp fire at the heart of the hideout. */
function* hearth(k: Kit) {
  if (k.stage(1)) {
    k.piece(fireBed(), 0x55493a, 0, 0, 0, { jitter: 0, shadow: false })
    for (let i = 0; i < 9; i++) {
      yield
      const a = i * 2.4
      const r = 1.5 + hash(i) * 0.7
      k.stone(C.stoneDark, Math.cos(a) * r, 0.03, Math.sin(a) * r, 0.16, 0.07, 0.12, { ry: a })
    }
  }
  if (k.stage(2)) {
    for (let i = 0; i < 13; i++) {
      yield
      const a = (i / 13) * Math.PI * 2
      k.stone(C.stone, Math.sin(a) * 0.98, 0.13, Math.cos(a) * 0.98, 0.42, 0.27, 0.3, { ry: a + Math.PI / 2 })
    }
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.3
      k.stone(C.stoneDark, Math.sin(a) * 0.78, 0.07, Math.cos(a) * 0.78, 0.26, 0.13, 0.2, { ry: a })
    }
  }
  if (k.stage(3)) {
    // Coal bed and a teepee of logs.
    for (let i = 0; i < 38; i++) {
      yield
      const a = i * 2.4, r = Math.sqrt(i / 38) * .625
      const chip = new THREE.IcosahedronGeometry(.11 + hash(i)*.07)
      const points = chip.getAttribute('position')
      const colour = new Float32Array(points.count * 3)
      // The centre of a coal glows through cracks in a cooler broken crust.
      const heat = .68 + .45 * hash(i + 37)
      for (let j = 0; j < points.count; j++) {
        const crust = THREE.MathUtils.smoothstep(points.getY(j) + points.getX(j) * .32, -.05, .115)
        const ember = heat * (1 - .93 * crust)
        colour[j * 3] = ember + .032
        colour[j * 3 + 1] = ember * ember + .041
        colour[j * 3 + 2] = .37 + .86 * ember
      }
      chip.setAttribute('color', new THREE.BufferAttribute(colour, 3))
      chip.scale(1, .53, 1.15)
      k.piece(chip, i % 3 ? 0xff7116 : 0xe93512,
        Math.sin(a)*r,.062+hash(i+55)*.067,Math.cos(a)*r,{surface:'glow',ry:a})
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      k.cyl(i % 2 ? C.log : C.logDark, Math.sin(a) * 0.24, 0.3, Math.cos(a) * 0.24, 0.055, 0.85, 'y', {
        rx: Math.cos(a) * -0.55,
        rz: Math.sin(a) * 0.55,
      })
    }
    k.flame(0, 0.06, 0, 1.6)
    k.embers(0, 0.5, 0, 0.25, 10)
    k.smoke(0.05, 1.3, 0, 0x6f6b66, 5, 2.2)
    // Let the iron pot eclipse the flame. A light over the lid blows out
    // the whole kettle when the player looks straight down into it.
    k.light(0xff9d55, 31, 12, 0, 0.61, 0, 0.35)
    yield
    // Cooking tripod with a kettle.
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 3
      // Meet at the hook above the kettle and plant each foot outside the coals.
      const x = Math.sin(a) * .83, z = Math.cos(a) * .83, length = Math.hypot(.83, 1.43)
      k.cyl(C.beam, x/2, .735, z/2, .035, length, 'y', {
        rx: Math.atan2(-z, 1.43),
        rz: Math.asin(x / length),
      })
    }
    k.cyl(C.iron, 0, 1.249, 0, .016, .426, 'y', { surface: 'metal' })
    k.cyl(0x26262a, 0, 0.78, 0, 0.16, 0.2, 'y', { r2: 0.19, seg: 12, surface: 'metal' })
    k.ring(C.brass,0,.883,0,.184,.023,{surface:'metal',rx:Math.PI/2})
    k.cyl(0x9c461c,0,.887,0,.165,.009,'y',{seg:12})
    k.ring(C.iron,0,.93,0,.162,.015,{surface:'metal',ry:.53})
    yield
    // Log benches on three sides; the south stays open to the capsule.
    for (const [a, len] of [
      [Math.PI, 1.9],
      [Math.PI / 2 + 0.15, 1.6],
      [-Math.PI / 2 - 0.15, 1.6],
    ]) {
      const x = Math.sin(a) * 2.05,
        z = Math.cos(a) * 2.05
      for (const s of [-0.55, 0.55])
        k.cyl(C.logDark, x + Math.cos(a) * s, 0.14, z - Math.sin(a) * s, 0.13, 0.28, 'y', { seg: 8 })
      k.cyl(C.log, x, 0.36, z, 0.17, len, 'x', { ry: a, seg: 9 })
    }
    // Blanket on the north bench and split firewood by the west one.
    const cloth = { surface: 'cloth' } as const
    k.box(0x8e3128, 0.21, 0.53, -2.05, 0.76, 0.04, 0.42, cloth)
    k.box(0x72231c, 0.21, 0.431, -1.84, 0.76, 0.23, 0.031, cloth)
    for (const x of [-.112, .018, .411, .54]) {
      k.box(C.straw,x,.551,-2.05,.034,.008,.42,cloth)
      k.box(C.straw,x,.43,-1.82,.034,.236,.009,cloth)
    }
    for (let i=0;i<10;i++) k.box(C.canvas,-.14+i*.077,.301,-1.835,.035,.086,.02,cloth)
    for (let i = 0; i < 7; i++)
      k.cyl(
        i % 2 ? C.plankLight : C.log,
        -2.55 - (i % 3) * 0.17,
        0.08 + Math.floor(i / 3) * 0.15,
        0.95,
        0.075,
        0.6,
        'z',
      )
  }
}

/** A log cabin: stone footing, notched log walls, shingle roof with a stone chimney, then furniture. */
function* cabin(k: Kit, w: number, d: number) {
  const base = 0.24
  let chimneyTop = 3.9
  if (k.stage(1)) yield* footing(k, w, d, base)
  const r = 0.12
  const rows = 9
  const top = base + rows * r * 1.75
  if (k.stage(2)) {
    const door = [-0.55, 0.3]
    for (let row = 0; row < rows; row++) {
      yield
      const y = base + r + row * r * 1.75
      // Front and back logs run along x, side logs along z, offset half a log for the notched corners.
      for (const zSide of [-1, 1]) {
        const z = zSide * (d / 2 - r)
        const yy = y + (zSide > 0 ? 0 : 0)
        if (zSide > 0 && row < 8) {
          // The door opening and a window on the front.
          k.cyl(C.log, (-w / 2 - 0.16 + door[0]) / 2, yy, z, r, door[0] + w / 2 + 0.16, 'x')
          if (row >= 3 && row < 6) {
            k.cyl(C.log, (door[1] + 0.95) / 2, yy, z, r, 0.95 - door[1], 'x')
            k.cyl(C.log, (1.55 + w / 2 + 0.16) / 2, yy, z, r, w / 2 + 0.16 - 1.55, 'x')
          } else k.cyl(C.log, (door[1] + w / 2 + 0.16) / 2, yy, z, r, w / 2 + 0.16 - door[1], 'x')
        } else k.cyl(row % 2 ? C.log : C.logDark, 0, yy, z, r, w + 0.32, 'x')
      }
      for (const xSide of [-1, 1]) {
        const x = xSide * (w / 2 - r)
        const y2 = y + r * 0.87
        if (row >= 3 && row < 6 && xSide < 0) {
          const run = d / 2 + 0.15 - 0.34
          k.cyl(C.log, x, y2, -(d / 2 + 0.15 + 0.34) / 2, r, run, 'z')
          k.cyl(C.log, x, y2, (d / 2 + 0.15 + 0.34) / 2, r, run, 'z')
        } else k.cyl(row % 2 ? C.logDark : C.log, x, y2, 0, r, row === rows - 1 ? d - 0.24 : d + 0.3, 'z')
      }
    }
    // Lintel over the door.
    k.box(C.beam, (door[0] + door[1]) / 2, base + 8 * r * 1.75 + 0.02, d / 2 - r, door[1] - door[0] + 0.3, 0.14, 0.3)
  }
  if (k.stage(3)) {
    floor(k, w - 0.4, d - 0.4, base + 0.04)
    const ridge = yield* roof(k, { w, d, eave: top, pitch: 0.62, overhang: 0.38, color: cedar, gable: C.log, cabinRoof: true })
    // South-facing loft cutting into the slope above the bed.
    const loft = -0.34
    k.box(C.logDark, loft, 2.64, -1.19, 1.36, 0.64, 0.8)
    k.prism(C.plaster, loft, 2.95, -1.04, 1.38, 0.52, 1.12)
    for (const sign of [-1, 1]) {
      const cut = { rz: -sign * 0.64 }
      k.box(C.beam, loft + sign * 0.414, 3.18, -1.02, 1.06, 0.13, 1.54, cut)
      // Overlapping copper-green courses follow the dormer pitch.
      for (let row = 0; row < 3; row++) {
        const travel = (row - 1) * .36
        k.piece(shingles(1.56, .36, row, sign, 'z'), 0x426658,
          loft + sign * (.44 + Math.cos(.64) * travel), 3.199 - Math.sin(.64) * travel, -1.02, cut)
      }
      k.box(0x466459, loft + sign * 0.53, 2.66, -1.61, 0.23, 0.57, 0.07)
    }
    window(k, loft, 2.67, -1.616, 0.7, 0.54, k.built >= 4, Math.PI)
    k.box(C.beam, loft, 2.42, -1.65, 1.08, 0.09, 0.23)
    k.box(C.beam, loft, 2.71, -1.666, 0.71, 0.036, 0.064)
    k.box(C.beam, loft, 3.47, -1.06, 0.12, 0.14, 1.62)
    // Stone chimney on the east gable.
    const stack = Math.ceil((ridge + 0.45) / 0.42)
    for (let i = 0; i < stack; i++) {
      yield
      const s = i > stack - 3 ? 0.56 : 0.7
      k.stone(i % 2 ? C.stone : C.stoneDark, w / 2 + 0.25, 0.21 + i * 0.42, -0.3, s, 0.42, s)
    }
    chimneyTop = 0.21 + (stack - 1) * 0.42 + 0.25
    k.box(C.stoneDark, w / 2 + 0.25, chimneyTop, -0.3, 0.64, 0.08, 0.64)
    k.cyl(0x75372c, w / 2 + 0.25, chimneyTop + 0.12, -0.3, 0.232, 0.28, 'y', { r2: 0.19 })
    k.cyl(C.logDark, w / 2 + 0.25, chimneyTop + 0.27, -0.3, 0.224, 0.074)
    k.cyl(0x201b1a, w / 2 + 0.25, chimneyTop + 0.31, -0.3, 0.162, 0.01)
    // Plank door, swung half open.
    k.box(C.plank, -0.55 + 0.3, base + 0.86, d / 2 + 0.26, 0.85, 1.7, 0.07, { ry: -1.0 })
    window(k, 1.25, base + 0.96, d / 2 + 0.01, 0.56, 0.56, k.built >= 4)
    window(k, -w / 2 - 0.01, base + 0.96, 0, 0.62, 0.56, k.built >= 4, -Math.PI / 2)
  }
  if (k.stage(4)) {
    yield
    // Lit windows, a lantern, a bed, a table and the hearth inside the chimney.
    k.box(C.ember, w / 2 - 0.2, base + 0.35, -0.3, 0.1, 0.3, 0.42, { surface: 'glow' })
    k.box(C.beam, -w / 2 + 0.72, base + 0.3, -d / 2 + 0.62, 1.05, 0.26, 0.7)
    k.box(0xd8d0bd, -w / 2 + 0.72, base + 0.48, -d / 2 + 0.62, 0.98, 0.1, 0.64, { surface: 'cloth' })
    k.box(0x6e2b26, -w / 2 + 0.82, base + 0.55, -d / 2 + 0.62, 0.76, 0.06, 0.68, { surface: 'cloth' })
    k.box(0xe8e2d0, -w / 2 + 0.32, base + 0.57, -d / 2 + 0.62, 0.2, 0.08, 0.36, { surface: 'cloth' })
    k.box(C.plankLight, 0.55, base + 0.72, -0.35, 0.9, 0.06, 0.6)
    for (const [x, z] of [
      [0.15, -0.6],
      [0.95, -0.6],
      [0.15, -0.1],
      [0.95, -0.1],
    ])
      k.box(C.beam, x, base + 0.36, z, 0.06, 0.7, 0.06)
    for (const x of [0.2, 0.95]) k.box(C.plank, x, base + 0.42, 0.25, 0.36, 0.05, 0.36)
    lantern(k, 0.7, base + 0.78, -0.4)
    k.box(0x2f5b5f, 0.2, base + 0.08, 0.2, 1.4, 0.02, 0.9, { surface: 'cloth' })
    k.box(C.plank, -0.4, base + 1.55, -d / 2 + 0.3, 1.1, 0.05, 0.24)
    for (let i = 0; i < 4; i++)
      k.cyl([0x5f8a8f, 0xb98b3c, 0x8a5a3a, 0x6f7f5a][i], -0.8 + i * 0.26, base + 1.66, -d / 2 + 0.3, 0.055, 0.16, 'y')
    k.light(0xffb469, 9, 5, 0.7, base + 1.3, -0.2, 0.15)
    k.smoke(w / 2 + 0.25, chimneyTop + 0.35, -0.3, 0x8a8782, 5, 2.4)
    yield
    // A window box of nasturtiums on the exposed gable.
    k.box(0x7a3d28, -w / 2 - 0.135, 0.84, 0, 0.29, 0.19, 1.02)
    for (let i = 0; i < 9; i++) {
      const z = (i - 4) * 0.109
      k.piece(new THREE.IcosahedronGeometry(0.137), i % 2 ? 0x658235 : 0x3d682f, -w / 2 - 0.19, 0.96, z)
      if (i % 3) k.cyl(i % 2 ? 0xff9a27 : 0xe3542f, -w / 2 - 0.22, 1.05, z, 0.065, 0.087, 'y', { seg: 5 })
    }
    // Porch step, firewood and a bench by the door.
    k.stone(C.stone, -0.12, 0.09, d / 2 + 0.45, 1.1, 0.18, 0.5)
    for (let i = 0; i < 9; i++)
      k.cyl(
        i % 2 ? C.plankLight : C.log,
        -w / 2 - 0.35,
        0.09 + Math.floor(i / 3) * 0.16,
        d / 2 - 0.4 - (i % 3) * 0.17,
        0.08,
        0.7,
        'x',
      )
    k.box(C.plank, 1.25, 0.42, d / 2 + 0.38, 1.0, 0.07, 0.32)
    for (const x of [0.85, 1.65]) k.box(C.beam, x, 0.2, d / 2 + 0.38, 0.08, 0.4, 0.26)
  }
}

/** An open smithy: flagstone floor, heavy timber frame, shingle roof, then the forge itself. */
function* forge(k: Kit, w: number, d: number) {
  if (k.stage(1)) {
    // A terrace of reclaimed millstone. Raise the whole assembly together
    // so the hammer pivots, fire, lamp and smoke stay in the same local frame.
    const lift = 0.43
    k.group.position.y = lift
    k.box(0x434449, 0, -lift / 2, 0, w, lift + 0.07, d)
    for (let i = 0; i < 8; i++) {
      yield
      const x = w * ((i + 0.5) / 8 - 0.5)
      k.stone(i % 2 ? C.stoneDark : C.slate, x, -0.2, d / 2, w / 8 + 0.02, 0.5, 0.24)
    }
    for (let i = 0; i < 3; i++)
      k.stone(0x988577, 0, -0.367 + i * 0.135, d / 2 + 0.646 - i * 0.234, 1.53 - i * 0.087, 0.183, 0.32)
    const cols = 6,
      rows = 5
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        yield
        const x = -w / 2 + (i + 0.5) * (w / cols) + (hash(i * 7 + j) - 0.5) * 0.06
        const z = -d / 2 + (j + 0.5) * (d / rows) + (hash(i + j * 11) - 0.5) * 0.06
        k.stone(hash(i * 3 + j) > 0.5 ? C.stone : 0x6d695f, x, 0.07, z, w / cols - 0.05, 0.14, d / rows - 0.05, {
          ry: (hash(i + j) - 0.5) * 0.08,
        })
      }
  }
  const post = 2.45
  if (k.stage(2)) {
    // Two open end frames carry the roof. Nothing crosses the working bay
    // between the trip hammer and the anvil on the approach from the brook.
    const back = -d / 2 + 0.15
    k.box(C.beam, 0, post + .12, back, w + .1, .24, .26)
    // Keep the front tie above the smith's line of work. It joins the
    // existing kingposts immediately beneath the ridge.
    k.box(C.logDark, 0, post + .895, 0, w + .1, .21, .24)
    yield
    for (const side of [-1, 1]) {
      const x = side * (w / 2 - 0.15)
      for (const z of [back, 0]) {
        k.box(C.beam, x, post / 2 + 0.12, z, 0.24, post, 0.24)
        k.box(C.beam, x - side * .32, post + (z === 0 ? .54 : -.2), z, .86, .12, .12, { rz: -side * .78 })
        k.box(C.iron, x, 0.34, z, 0.29, 0.28, 0.29, { surface: 'metal' })
      }
      k.box(C.beam, x, post + 0.12, back / 2, 0.26, 0.24, -back + 0.62)
      k.box(C.beam, x, post + 0.65, 0, 0.2, 0.93, 0.2)
    }
    // A dry-stone back wall and half wall on the west against the wind.
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 8; i++) {
        yield
        const x = -w / 2 + 0.3 + i * ((w - 0.6) / 7) + (row % 2) * 0.12
        k.stone(row % 2 ? C.stone : C.stoneDark, x, 0.3 + row * 0.33, -d / 2 + 0.2, 0.62, 0.34, 0.34)
      }
    for (let row = 0; row < 2; row++)
      for (let i = 0; i < 4; i++)
        k.stone(C.stone, -w / 2 + 0.2, 0.3 + row * 0.33, -d / 2 + 0.7 + i * 0.55, 0.34, 0.34, 0.56)
  }
  if (k.stage(3)) {
    yield* roof(k, { w, d, eave: post + 0.24, pitch: 0.5, overhang: 0.42, frontRun: 0.47, color: 0x4b3d33 })
    // Tie irons against the two end frames and a pair of swing lamps.
    for (const side of [-1, 1]) {
      const x = side * (w / 2 - 0.15)
      k.box(C.iron, x, post + 0.76, 0.462, 0.21, 0.43, 0.145, { surface: 'metal' })
      for (const y of [post + 0.64, post + 0.88])
        k.cyl(C.brass, x, y, 0.552, 0.042, 0.053, 'z', { surface: 'metal' })
      k.box(C.beam, x, post - 0.16, 0.41, 0.092, 0.091, 0.84)
      k.cyl(C.iron, x, post - 0.38, 0.73, 0.018, 0.42)
      lantern(k, x, post - 0.7, 0.73)
    }
    // A raised vent along the ridge lets the forge breathe.
    const vent = post + .24 + (d / 2) * Math.tan(.5) + .21
    k.box(C.logDark, .13, vent, 0, 1.73, .21, .45)
    k.box(0x261d1e,.13,vent,.228,1.58,.146,.02)
    for (let i=0;i<8;i++) k.box(C.brass,-.59+i*.204,vent,.248,.041,.19,.04)
    k.box(0x416460,.13,vent+.14,0,1.95,.067,.64)
    k.box(C.brass,.13,vent+.157,.312,1.99,.048,.045)
  }
  if (k.stage(4)) {
    yield
    // Quenching trough on the waterfall side of the yard.
    const flume = d / 2 + 0.39
    for (const side of [-1, 1]) {
      k.box(C.logDark, -2.18, 0.35, flume + side * 0.17, 1.74, 0.22, 0.07, { rz: 0.09 })
      k.box(C.beam, -2.18 + side * 0.46, -0.055, flume, 0.12, 0.83, 0.42)
    }
    k.box(0x458481, -2.18, 0.373, flume, 1.74, 0.067, 0.29, { rz: 0.09, surface: 'metal' })
    for (let i = 0; i < 6; i++)
      k.box(0xa6c9bf, -2.9 + hash(i) * 1.4, 0.343 + 0.126 * hash(i), flume + (hash(i + 8) - 0.5) * 0.17,
        0.16, 0.011, 0.025, { rz: 0.09 })
    const fx = -w / 2 + 1.05,
      fz = -d / 2 + 0.75
    // Forge hearth of fitted stone with a brick hood and chimney through the roof.
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 3; i++)
        k.stone(row % 2 ? 0x8a5a44 : 0x7a4c3a, fx - 0.42 + i * 0.42, 0.25 + row * 0.27, fz, 0.44, 0.28, 0.95)
    // Project the coal bed out from under the hood so the mouth remains
    // luminous even when the mobile lamp pool is lighting the campfire.
    const mouth = fz + 0.41
    k.box(0x1f1a17, fx, 0.97, mouth - 0.14, 1.18, 0.09, 0.81)
    k.box(C.ember, fx, 1.02, mouth, 0.86, 0.055, 0.4, { surface: 'glow' })
    for (const side of [-1, 1])
      k.stone(0x874631, fx + side * 0.51, 1.21, fz + 0.1, 0.21, 0.42, 0.84)
    for (let i = 0; i < 12; i++)
      k.box(i % 3 ? 0xff951e : 0xffd469, fx + (i % 6 - 2.5) * 0.14,
        1.055 + hash(i) * 0.035, mouth + Math.floor(i / 6) * 0.14, 0.115, 0.06, 0.11,
        { ry: i, surface: 'glow' })
    k.flame(fx, 1.06, mouth, 0.78)
    k.embers(fx, 1.16, mouth, 0.2, 7)
    for (let i = 0; i < 9; i++) {
      yield
      const s = Math.max(0.5, 1.1 - i * 0.09)
      const clay = i === 0 ? 0x47241d : i % 2 ? 0x7a3f30 : 0x6b3628
      const depth = Math.max(.5, .8 - i * .05)
      if (i < 3) {
        const seam = i % 2 ? -.11 : .11
        for (const side of [-1, 1]) {
          const width = s * .5 - side * seam
          k.box(side < 0 ? clay : 0x603326, fx + seam + side * width * .5, 1.6 + i * .36,
            fz - .15, width - .012, .354, depth)
        }
      } else k.box(clay, fx, 1.6 + i * .36, fz - .15, s, .36, depth)
    }
    k.box(0x3a2a24, fx, 1.6 + 8 * 0.36 + 0.22, fz - 0.15, 0.62, 0.1, 0.62)
    k.smoke(fx, 1.6 + 8 * 0.36 + 0.3, fz - 0.15, 0x77736d, 7, 3)
    k.light(0xff7a2a, 26, 8, fx, 1.5, fz + 0.5, 0.4)
    // A hot, hollow flue and clinker-red brick courses above the roofline.
    k.box(0x251d1c, fx, 4.758, fz - 0.15, 0.42, 0.024, 0.42)
    k.box(0xea6324, fx, 4.774, fz - 0.15, 0.294, 0.02, 0.294, { surface: 'glow' })
    for (const y of [3.81, 4.31]) k.box(0x452a24, fx, y, fz - 0.15, 0.557, 0.067, 0.556)
    yield
    // Bellows on a frame beside the hearth.
    k.box(C.beam, fx + 0.95, 0.45, fz + 0.1, 0.5, 0.9, 0.08)
    k.prism(0x5a3626, fx + 0.95, 0.95, fz + 0.1, 0.5, 0.26, 0.7, { rx: Math.PI / 2, ry: Math.PI / 2 })
    k.cyl(C.iron, fx + 0.6, 0.9, fz + 0.1, 0.04, 0.45, 'x', { surface: 'metal' })
    // Anvil on an oak stump.
    const ax = 0.65,
      az = 0.35
    k.cyl(0x6a4a30, ax, 0.32, az, 0.3, 0.5, 'y', { seg: 10 })
    k.box(C.iron, ax, 0.62, az, 0.3, 0.12, 0.22, { surface: 'metal' })
    k.box(C.iron, ax, 0.72, az, 0.18, 0.12, 0.16, { surface: 'metal' })
    k.box(0x82858a, ax, 0.84, az, 0.56, 0.12, 0.2, { surface: 'metal' })
    // The local +Y cap of an X cylinder faces left, into the anvil.
    k.cyl(0x798188, ax + 0.4, 0.84, az, 0.01, 0.26, 'x', { r2: 0.085, surface: 'metal' })
    // A billet cooling from the struck end, laid across the polished face.
    k.box(0x919597, ax, 0.907, az + 0.076, 0.53, 0.017, 0.035, { surface: 'metal' })
    for (const [i, tint] of [0x582921, 0xb43917, 0xff6617, 0xffbc41].entries())
      k.box(tint, ax - 0.3 + i * 0.14, 0.938, az + 0.082 - i * 0.042, 0.15, 0.069, 0.082,
        { ry: 0.29, surface: 'glow' })
    // Narrow sword stand on the right, clear of the trip hammer and the stairs.
    // The oak feet straddle the abrasive wheel. A silver bevel catches the sun.
    const rail = d/2 - .23
    for (const x of [1.01,2.1]) {
      k.box(C.beam,x,.51,rail,.082,.85,.085)
      k.box(C.plankLight,x,.16,rail,.13,.12,.43)
    }
    for (const y of [.29,.87]) k.box(C.log,1.55,y,rail,1.29,.116,.095)
    for (let i=0;i<3;i++) {
      const x = 1.151 + i*.395, h = i===1 ? 1.29 : 1.03, z = rail+.076
      k.box(0x869dab,x,.5*h+.09,z,.111,h-.15,.041,{surface:'metal'})
      k.box(0xe4ddca,x+.039,.5*h+.1,z+.021,.031,h-.17,.014)
      k.box(C.brass,x,h,z,.313,.065,.09)
      k.cyl(i === 1 ? C.teal : C.red,x,h+.151,z,.037,.24)
      k.cyl(0xe4ac52,x,h+.293,z,.067,.071)
    }
    // Bellows and cooling water sit in warm copper hoops. The oak floor
    // remains open in front of the anvil until the player fits a drive.
    for (const y of [.25,.72]) k.cyl(0xbb7442,fx+1,y,fz+1.05,.267,.043,'y',{seg:10})
    k.ring(0xcc8252,fx+1,.813,fz+1.05,.236,.026,{rx:Math.PI/2})
    for (let i=0;i<3;i++)
      k.box(0x96a6a4,fx+.94+i*.073,.818,fz+1.05+i*.02,.115,.008,.017,{ry:.42})
    for (const dx of [-.22,-.073,.073,.22])
      k.box(C.logDark,fx+.956,1,fz+.1+dx,.51,.061,.075)
    yield
    // Quench barrel, grinding wheel, tool rack and a coal heap.
    barrel(k, fx + 1.0, 0.14, fz + 1.05, 0.25, 0.65, 0x1f3e44)
    k.cyl(0x8f8a80, w / 2 - 0.7, 0.62, 0.9, 0.34, 0.1, 'x', { seg: 16 })
    for (const s of [-1, 1]) k.box(C.beam, w / 2 - 0.7 + s * 0.12, 0.34, 0.9, 0.06, 0.6, 0.08)
    for (const x of [-.24, 1.44]) k.box(C.logDark, x, 1.14, -d / 2 + .34, .093, .73, .118)
    k.box(C.plank, 0.6, 1.45, -d / 2 + 0.42, 1.8, 0.1, 0.06)
    for (let i = 0; i < 6; i++) {
      const x = -0.15 + i * 0.3
      k.box(C.plankLight, x, 1.22, -d / 2 + 0.45, 0.04, 0.42, 0.04)
      if (i % 2) k.box(C.iron, x, 1.02, -d / 2 + 0.45, 0.16, 0.08, 0.08, { surface: 'metal' })
      else k.box(C.iron, x, 1.04, -d / 2 + 0.45, 0.05, 0.36, 0.05, { surface: 'metal', rz: 0.15 })
    }
    for (let i = 0; i < 6; i++)
      k.stone(
        0x2a2624,
        fx + 0.9 + (i % 3) * 0.18,
        0.18 + Math.floor(i / 3) * 0.1,
        fz - 0.15 + (i % 2) * 0.12,
        0.22,
        0.16,
        0.2,
      )
    // Workbench with a vise and a gun frame on the east side.
    k.box(C.plank, w / 2 - 0.55, 0.88, -0.55, 0.8, 0.08, 1.2)
    for (const z of [-1.05, -0.05]) k.box(C.beam, w / 2 - 0.55, 0.44, z, 0.7, 0.86, 0.08)
    k.box(C.iron, w / 2 - 0.55, 0.99, -0.9, 0.18, 0.14, 0.12, { surface: 'metal' })
    for (const dx of [-.062, .062])
      k.box(0x909da2, w / 2 - .55 + dx, 1.075, -.9, .044, .044, .147, { surface: 'metal' })
    k.box(0x414951, w / 2 - .6, .94, -.35, .36, .04, .12, { surface: 'metal' })
    k.box(0xbcc4bb, w / 2 - .54, .972, -.383, .358, .028, .042, { surface: 'metal' })
    k.box(0xa85932, w / 2 - .746, .947, -.241, .088, .048, .18, { ry: -.22 })
  }
}

/** A trading stall: plank deck, walls with a striped awning, then the counter and stock. */
function* shop(k: Kit, w: number, d: number) {
  const deck = 0.36
  if (k.stage(1)) {
    for (const x of [-w / 2 + 0.2, 0, w / 2 - 0.2])
      for (const z of [-d / 2 + 0.2, d / 2 - 0.2]) k.stone(C.stone, x, 0.1, z, 0.36, 0.2, 0.36)
    for (const z of [-d / 2 + 0.2, d / 2 - 0.2]) k.box(C.beam, 0, deck - 0.12, z, w, 0.14, 0.16)
    floor(k, w, d, deck - 0.02, C.plankLight, 10)
    k.box(C.plank, 0, 0.12, d / 2 + 0.25, 1.2, 0.08, 0.4)
  }
  const wall = 2.3
  if (k.stage(2)) {
    for (const x of [-w / 2 + 0.07, w / 2 - 0.07])
      for (const z of [-d / 2 + 0.07, d / 2 - 0.07]) k.box(C.beam, x, deck + wall / 2, z, 0.14, wall, 0.14)
    for (let i = 0; i < 7; i++)
      k.box(i % 2 ? C.plank : C.plankLight, 0, deck + 0.17 + i * 0.32, -d / 2 + 0.05, w, 0.3, 0.06)
    for (const s of [-1, 1])
      for (let i = 0; i < 7; i++)
        k.box(i % 2 ? C.plankLight : C.plank, s * (w / 2 - 0.04), deck + 0.17 + i * 0.32, 0, 0.06, 0.3, d)
    yield
    // Lean-to roof falling to the front.
    const slope = 0.22
    const len = d + 0.6
    k.box(C.beam, 0, deck + wall + 0.18, -0.05, w + 0.5, 0.08, len, { rx: slope })
    for (let i = 0; i < 10; i++) {
      yield
      const at = len * ((i + 0.5) / 10 - 0.5)
      k.piece(shingles(w + 0.5, len / 10, i, 1, 'x'), 0x546a4c,
        0, deck + wall + 0.18 - at * Math.sin(slope), -0.05 + at * Math.cos(slope), { rx: slope })
    }
    // Striped canvas awning on two poles.
    for (let i = 0; i < 8; i++) {
      const x = -w / 2 + (i + 0.5) * (w / 8)
      k.box(i % 2 ? C.canvas : C.red, x, deck + 1.95, d / 2 + 0.55, w / 8, 0.04, 1.2, { surface: 'cloth', rx: 0.42 })
    }
    for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) k.cyl(C.beam, x, deck + 0.85, d / 2 + 1.05, 0.05, 1.7, 'y')
    // Scalloped selvage below the awning. The hem hangs clear of the counter.
    for (let i = 0; i < 8; i++) {
      const x = -w / 2 + (i + 0.5) * (w / 8)
      k.polygon(i % 2 ? C.canvas : C.red, [[-0.25, 0], [0.25, 0], [0.25, -0.09], [0.15, -0.18],
        [-0.15, -0.18], [-0.25, -0.09]], 0.031, x, deck + 1.71, d / 2 + 1.09, { surface: 'cloth' })
    }
    // Hanging sign with a brass coin.
    k.box(C.plank, 0, deck + wall + 0.05, d / 2 + 0.05, 1.3, 0.38, 0.06)
    k.cyl(C.brass, 0, deck + wall + 0.05, d / 2 + 0.1, 0.13, 0.03, 'z', { surface: 'metal', seg: 14 })
  }
  if (k.stage(3)) {
    // Small chips of pale gravel just beneath the awning.
    for (let i = 0; i < 30; i++) {
      yield
      const x = (hash(i + 17) - 0.5) * (w - 0.28)
      k.cyl(i % 2 ? 0xb69b77 : 0x928568, x, -0.02, d / 2 + 0.5 + hash(i) * 0.68,
        0.036 + hash(i + 39) * 0.061, 0.066, 'y', { seg: 5, ry: i, shadow: false })
    }
    // The counter across the open front.
    k.box(C.plank, 0, deck + 0.5, d / 2 - 0.45, w - 0.5, 0.9, 0.5)
    k.box(C.beam, 0, deck + 0.98, d / 2 - 0.45, w - 0.4, 0.07, 0.62)
    // Brass scale and a cash tin.
    k.cyl(C.brass, -0.7, deck + 1.18, d / 2 - 0.45, 0.02, 0.36, 'y', { surface: 'metal' })
    k.box(C.brass, -0.7, deck + 1.36, d / 2 - 0.45, 0.5, 0.02, 0.03, { surface: 'metal' })
    for (const s of [-1, 1])
      k.cyl(C.brass, -0.7 + s * 0.24, deck + 1.18, d / 2 - 0.45, 0.09, 0.02, 'y', { surface: 'metal', seg: 12 })
    k.box(0x33504f, 0.6, deck + 1.06, d / 2 - 0.45, 0.3, 0.1, 0.2, { surface: 'metal' })
    // Shelves of jars, parts and crates on the back wall.
    for (let s = 0; s < 3; s++) {
      yield
      const y = deck + 0.55 + s * 0.55
      k.box(C.plank, 0, y, -d / 2 + 0.3, w - 0.4, 0.05, 0.42)
      for (let i = 0; i < 7; i++) {
        const x = -w / 2 + 0.5 + i * 0.48
        const pick = (i + s * 3) % 4
        if (pick === 0) k.cyl([0x5f8a8f, 0x9a6a3a, 0x7f9a5a][s], x, y + 0.13, -d / 2 + 0.3, 0.08, 0.22, 'y', { seg: 8 })
        else if (pick === 1) crate(k, x, y + 0.02, -d / 2 + 0.3, 0.26, 0.1)
        else if (pick === 2) k.box(0x3d4a3a, x, y + 0.1, -d / 2 + 0.3, 0.3, 0.16, 0.22, { surface: 'metal' })
        else k.ball(0xa08560, x, y + 0.14, -d / 2 + 0.3, 0.14, 1, 1.2, 1, { surface: 'cloth' })
      }
    }
    yield
    // Goods outside: barrels, sacks, a rope coil and a bundle of timber.
    barrel(k, w / 2 + 0.35, 0, d / 2 - 0.1)
    barrel(k, w / 2 + 0.45, 0, d / 2 - 0.62, 0.2, 0.55)
    for (let i = 0; i < 3; i++)
      k.ball(0xb39a6a, -w / 2 - 0.35, 0.22, d / 2 - 0.2 - i * 0.42, 0.24, 1, 1.15, 0.9, { surface: 'cloth' })
    k.ring(0xa58e5e, -w / 2 + 0.6, deck + 1.05, d / 2 - 0.45, 0.14, 0.04, { rx: Math.PI / 2 })
    for (let i = 0; i < 5; i++) k.cyl(C.plankLight, -w / 2 - 0.2, 0.7, -0.6 + i * 0.09, 0.05, 1.5, 'y', { rz: -0.22 })
    lantern(k, w / 2 - 0.4, deck + 1.75, d / 2 + 0.25)
    k.light(0xffb469, 9, 5, w / 2 - 0.4, deck + 1.6, d / 2 + 0.3, 0.15)
  }
}

/** A half-timbered mission house on a stone plinth, crowned by its antenna. */
function* missionHouse(k: Kit, w: number, d: number) {
  const base = 0.4
  if (k.stage(1)) {
    // Seat a pale sill on the exposed masonry. A second, narrower footing
    // inside the first used to show through it along the same joints.
    yield* footing(k, w + .2, d + .2, base - .048, C.stoneDark)
    k.box(0x8b877c, 0, base - .02, 0, w + .14, .10, d + .14)
    for (let i = 0; i < 2; i++) k.stone(C.stone, -0.5, 0.1 + i * 0.12, d / 2 + 0.3 - i * 0.18, 1.0, 0.2, 0.36)
  }
  const wall = 2.25
  if (k.stage(2)) {
    yield
    // Plaster panels between a dark timber frame.
    k.box(C.plaster, 0, base + wall / 2, -d / 2 + 0.08, w - 0.1, wall, 0.12)
    for (const s of [-1, 1]) k.box(C.plaster, s * (w / 2 - 0.08), base + wall / 2, 0, 0.12, wall, d - 0.1)
    k.box(C.plaster, -w / 2 + 0.45, base + wall / 2, d / 2 - 0.08, 0.8, wall, 0.12)
    k.box(C.plaster, w / 2 - 0.85, base + wall / 2, d / 2 - 0.08, 1.6, wall, 0.12)
    k.box(C.plaster, 0, base + wall - 0.25, d / 2 - 0.08, w, 0.5, 0.12)
    const frame = (x: number, z: number, ry = 0) => {
      k.box(C.beam, x, base + wall / 2, z, 0.14, wall, 0.16, { ry })
    }
    for (const x of [-w / 2 + 0.05, -w / 2 + 0.88, -0.05, w / 2 - 0.05]) frame(x, d / 2 - 0.04)
    for (const x of [-w / 2 + 0.05, 0, w / 2 - 0.05]) frame(x, -d / 2 + 0.04)
    for (const z of [-d / 2 + 0.9, d / 2 - 0.9]) for (const s of [-1, 1]) frame(s * (w / 2 - 0.04), z)
    for (const y of [base + 0.08, base + 1.1, base + wall - 0.05]) {
      k.box(C.beam, 0, y, d / 2 - 0.03, w + 0.06, 0.13, 0.17)
      k.box(C.beam, 0, y, -d / 2 + 0.03, w + 0.06, 0.13, 0.17)
      for (const s of [-1, 1]) k.box(C.beam, s * (w / 2 - 0.03), y, 0, 0.17, 0.13, d + 0.06)
    }
    for (const s of [-1, 1]) {
      k.box(C.beam, s * (w / 2 - 0.02), base + 0.6, -d / 4, 0.12, 1.25, 0.12, { rx: s * 0.7 })
      k.box(C.beam, w / 4 + 0.35, base + 1.65, -d / 2 + 0.02, 0.12, 1.2, 0.12, { rz: s * 0.65 })
    }
    window(k, w / 2 - 0.75, base + 1.45, d / 2 + 0.02, 0.72, 0.6, k.built >= 3, 0, 0x9ff3e0)
    window(k, -w / 2 - 0.02, base + 1.45, -0.1, 0.62, 0.55, k.built >= 3, -Math.PI / 2)
    k.box(0x3f2a1e, -0.45, base + 0.95, d / 2 - 0.02, 0.7, 1.75, 0.06)
    yield* roof(k, { w, d, eave: base + wall, pitch: 0.68, overhang: 0.35, along: 'z', color: C.slate, gable: C.plaster })
  }
  if (k.stage(3)) {
    yield
    // Brass-faced clock high on the plaster gable.
    const dialY = base + wall + 0.48
    k.cyl(C.logDark, 0, dialY, d / 2 + 0.025, 0.42, 0.1, 'z', { seg: 16 })
    k.cyl(0xffcb78, 0, dialY, d / 2 + 0.082, 0.333, 0.024, 'z', { surface: 'glow', seg: 16 })
    k.ring(C.brass, 0, dialY, d / 2 + 0.093, 0.354, 0.036)
    for (const a of [-0.93, 1.14])
      k.box(C.beam, -0.116 * Math.sin(a), dialY + 0.116 * Math.cos(a), d / 2 + 0.11, 0.042, 0.266, 0.026, { rz: a })
    for (const side of [-1, 1])
      k.box(C.beam, side * w / 4, base + wall + 0.66, d / 2 + 0.042, 2.29, 0.136, 0.11, { rz: -side * 0.68 })
    yield
    // A freestanding notice board in front of the house, under its own little roof.
    const bx = w / 2 - 0.45,
      bz = d / 2 + 0.85,
      by = 1.15
    for (const s of [-1, 1]) k.box(C.beam, bx + s * 0.68, 0.8, bz - 0.04, 0.1, 1.6, 0.1)
    k.box(0x9b7a52, bx, by, bz, 1.25, 0.78, 0.06)
    k.prism(C.slate, bx, 1.62, bz - 0.04, 1.6, 0.28, 0.4)
    for (let i = 0; i < 7; i++)
      k.box(
        i % 3 ? 0xece3cb : 0xe8c76a,
        bx - 0.48 + (i % 4) * 0.31,
        by + (i < 4 ? 0.17 : -0.17) + (hash(i) - 0.5) * 0.06,
        bz + 0.04,
        0.2,
        0.24,
        0.01,
        { rz: (hash(i + 4) - 0.5) * 0.25, surface: 'cloth' },
      )
    for (let i = 0; i < 3; i++)
      k.box(0xc8352c, bx - 0.25 + i * 0.25, by + 0.02, bz + 0.05, 0.42, 0.012, 0.01, { rz: (i - 1) * 0.5 })
    lantern(k, -0.05, base + 1.95, d / 2 + 0.12)
    k.box(C.plank, 0.2, base + 0.75, -0.3, 1.2, 0.06, 0.8)
    k.box(0xd9c79a, 0.2, base + 0.79, -0.3, 1.0, 0.01, 0.62, { surface: 'cloth' })
    k.box(0x2c3a3a, -w / 2 + 0.5, base + 0.95, -d / 2 + 0.4, 0.5, 0.3, 0.3, { surface: 'metal' })
    k.box(C.cyan, -w / 2 + 0.5, base + 0.95, -d / 2 + 0.56, 0.32, 0.1, 0.01, { surface: 'glow' })
    k.light(0x9ff3e0, 7, 4.5, 0, base + 1.6, 0, 0)
    yield
    // A lattice antenna mast on the west side with guy wires and a blinking beacon.
    const mx = -w / 2 - 0.35,
      mz = -d / 2 + 0.35
    k.box(C.stoneDark, mx, 0.15, mz, 0.5, 0.3, 0.5)
    const height = 5.6
    for (const [ox, oz] of [
      [-0.1, -0.1],
      [0.1, -0.1],
      [0, 0.1],
    ])
      k.cyl(C.steel, mx + ox, height / 2 + 0.2, mz + oz, 0.025, height, 'y', { surface: 'metal' })
    for (let i = 1; i < 9; i++)
      k.box(C.steel, mx, 0.2 + i * (height / 9), mz, 0.26, 0.025, 0.26, { surface: 'metal', ry: i * 0.4 })
    for (const [x, z] of [
      [-0.9, -0.7],
      [0.7, -1.0],
      [-0.6, 1.0],
    ]) {
      const dx = x,
        dz = z,
        dy = -height * 0.7
      const len = Math.hypot(dx, dy, dz)
      const wire = k.cyl(0x2a2d30, mx + dx / 2, height * 0.85 + dy / 2, mz + dz / 2, 0.008, len, 'y', {
        surface: 'metal',
      })
      wire.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize())
    }
    k.cyl(C.steel, mx + 0.25, height * 0.72, mz, 0.18, 0.06, 'x', { surface: 'metal', r2: 0.02, seg: 12 })
    const beacon = k.ball(0xff3b2f, mx, height + 0.28, mz, 0.07, 1, 1, 1, { surface: 'glow' })
    k.live(beacon, (t) => beacon.scale.setScalar(Math.sin(t * 3.2) > 0.55 ? 1.25 : 0.35))
  }
}

/** A barn: raised floor on piers, board-and-batten walls under a gambrel roof, then crates. */
function* storage(k: Kit, w: number, d: number) {
  const deck = 0.32
  if (k.stage(1)) {
    for (const x of [-w / 2 + 0.2, w / 2 - 0.2])
      for (const z of [-d / 2 + 0.2, 0, d / 2 - 0.2]) k.stone(C.stone, x, 0.12, z, 0.34, 0.24, 0.34)
    for (const x of [-w / 2 + 0.2, w / 2 - 0.2]) k.box(C.beam, x, deck - 0.1, 0, 0.16, 0.14, d)
    floor(k, w, d, deck - 0.01, C.plank, 9)
    yield
    // Crossboards on the incline meet the wheel ruts in the yard.
    const slope = .29
    for (let i = 0; i < 6; i++) {
      const along = (i - 2.5) * .15
      k.box(i % 2 ? C.plank : C.plankLight, 0, .16 - Math.sin(slope) * along,
        d / 2 + .45 + Math.cos(slope) * along, 1.5, .06, .146, { rx: slope })
    }
    for (const side of [-1,1])
      k.box(C.logDark, side * .72, .192, d / 2 + .46, .068, .087, .926, { rx: slope })
    // Twin cart tracks spreading slightly as they leave the ramp.
    for (const side of [-1, 1])
      for (let i = 0; i < 5; i++)
        k.box(i % 2 ? 0x755338 : 0x65462f, side * (0.46 + i * 0.016) + i * 0.031, -0.014,
          d / 2 + 1 + i * 0.196, 0.097, 0.053, 0.185, { ry: 0.16, shadow: false })
  }
  const wall = 2.0
  const barn = 0x7a3a2a
  if (k.stage(2)) {
    const boards = (len: number, fx: (s: number) => [number, number], ry = 0, skip?: (s: number) => boolean) => {
      const n = Math.round(len / 0.26)
      for (let i = 0; i < n; i++) {
        const s = -len / 2 + (i + 0.5) * (len / n)
        if (skip?.(s)) continue
        const [x, z] = fx(s)
        k.box(i % 2 ? barn : 0x6c3224, x, deck + wall / 2, z, len / n - 0.01, wall, 0.06, { ry })
        if (i % 2 === 0)
          k.box(0x4e2419, x + (ry ? Math.sign(x) * .04 : 0), deck + wall / 2,
            z + (ry ? 0 : Math.sign(z) * .04), .06, wall, .04, { ry })
      }
    }
    boards(w, (s) => [s, -d / 2 + 0.03])
    yield
    boards(
      w,
      (s) => [s, d / 2 - 0.03],
      0,
      (s) => Math.abs(s) < 0.78,
    )
    yield
    boards(d, (s) => [-w / 2 + 0.03, s], Math.PI / 2)
    yield
    boards(d, (s) => [w / 2 - 0.03, s], Math.PI / 2)
    // Double doors with a white Z brace.
    yield
    for (const s of [-1, 1]) {
      k.box(barn, s * 0.8, deck + 0.9, d / 2 + 0.4, 0.07, 1.8, 0.76)
      k.box(0xe0d8c4, s * 0.84, deck + 0.9, d / 2 + 0.4, 0.02, 1.9, 0.08, { rx: s * 0.4 })
    }
    k.box(0xe0d8c4, 0, deck + wall - 0.05, d / 2 + 0.02, w + 0.04, 0.1, 0.06)
    // Gambrel roof: a steep lower pitch and a shallow upper one on each side.
    const lower = 1.0,
      upper = 0.42
    const half = w / 2 + 0.25
    const bx = half * 0.42
    const lowRise = bx * Math.tan(lower)
    const top = deck + wall
    for (const s of [-1, 1]) {
      const len1 = bx / Math.cos(lower)
      k.box(0x4a3f38, s * (half - bx / 2), top + lowRise / 2, 0, len1, 0.08, d + 0.4, { rz: -s * lower })
      const len2 = (half - bx) / Math.cos(upper)
      const upRise = (half - bx) * Math.tan(upper)
      k.box(0x91412f, s * ((half - bx) / 2), top + lowRise + upRise / 2, 0, len2 + 0.04, 0.08, d + 0.4, {
        rz: -s * upper,
      })
      // Stagger the red clay from the ridge to the kick in the roof.
      // Use the cabin's shingle tool so the mortar and worn edges match.
      for (const [run,pitch,px,py] of [
        [len1,lower,half-bx,top+lowRise], [len2,upper,0,top+lowRise+upRise],
      ]) {
        const rows = Math.round(run/.31)
        for (let i=0;i<rows;i++) {
          yield
          const a = (i+.5)*run/rows
          k.piece(shingles(d+.44,run/rows,i,s,'z'),pitch === lower ? 0x964632 : 0xa15138,
            s*(px+a*Math.cos(pitch)),py-a*Math.sin(pitch),0,{rz:-s*pitch})
        }
      }
    }
    const upRise = (half - bx) * Math.tan(upper)
    const wallX = w / 2 - 0.03
    const atWall = (half - wallX) * Math.tan(lower)
    const outline: [number, number][] = [
      [-wallX, 0],
      [wallX, 0],
      [wallX, atWall],
      [half - bx, lowRise],
      [0, lowRise + upRise],
      [-(half - bx), lowRise],
      [-wallX, atWall],
    ]
    for (const z of [-d / 2 + 0.04, d / 2 - 0.04]) k.polygon(barn, outline, 0.08, 0, top, z)
    // Weathered ridge cap and white bargeboards framing the hay loft.
    k.box(0x57362a, 0, top + lowRise + upRise + 0.084, 0, 0.193, 0.154, d + 0.47)
    yield
    for (const side of [-1, 1]) {
      k.box(0xefcea0, side * (half - bx / 2), top + lowRise / 2, d / 2 + 0.232,
        bx / Math.cos(lower), 0.089, 0.055, { rz: -side * lower })
      k.box(0xefcea0, side * (half - bx) / 2, top + lowRise + upRise / 2, d / 2 + 0.232,
        (half - bx) / Math.cos(upper), 0.089, 0.055, { rz: -side * upper })
      const x = side*.73, z = d/2+.065, y = top + .62
      window(k,x,y,z,.49,.59,k.built>=3,0,0xffbd66)
      k.box(C.straw,x,y,z+.058,.505,.032,.054)
      k.box(C.plankLight,x,y-.34,z+.084,.72,.074,.21)
      k.box(C.beam,side*1.14,top+.443,z,.089,.924,.103)
      k.box(C.beam,side*1.341,top+.266,z,.079,.617,.091,{rz:-side*.656})
    }
    // Hay door and a hoist beam with rope and hook.
    k.box(0x402523, 0, top + lowRise * 0.6, d / 2 + 0.01, 0.6, 0.82, 0.04)
    for (let i=0;i<5;i++) k.box(i%2 ? C.beam : C.log, .107*(i-2),top+lowRise*.6,d/2+.036,.1,.79,.05)
    for (const y of [.398,1.054]) k.box(C.plankLight,0,top+y,d/2+.081,.61,.075,.05)
    k.box(C.log, 0, top + lowRise + upRise - 0.15, d / 2 + 0.4, 0.14, 0.14, 1.0)
    k.cyl(0xd0a868, 0, top + lowRise - 0.2, d / 2 + 0.8, 0.018, 1.0, 'y')
    k.ring(C.iron, 0, top + lowRise - 0.74, d / 2 + 0.8, 0.06, 0.015, { surface: 'metal', ry: Math.PI / 2 })
  }
  if (k.stage(3)) {
    // Shelving of crates and sacks inside; crates, barrels and a lantern outside the doors.
    for (const s of [-1, 1])
      for (let r = 0; r < 3; r++) {
        yield
        k.box(C.plank, s * (w / 2 - 0.4), deck + 0.45 + r * 0.55, -0.2, 0.55, 0.05, d - 0.8)
        for (let i = 0; i < 3; i++)
          crate(k, s * (w / 2 - 0.4), deck + 0.48 + r * 0.55, -0.9 + i * 0.6, 0.36, hash(i + r) * 0.2)
      }
    for (let i = 0; i < 4; i++)
      k.ball(
        0xb39a6a,
        -0.3 + (i % 2) * 0.45,
        deck + 0.2 + Math.floor(i / 2) * 0.3,
        -d / 2 + 0.45,
        0.22,
        1.1,
        0.9,
        0.9,
        { surface: 'cloth' },
      )
    crate(k, w / 2 + 0.4, 0, d / 2 - 0.2, 0.5, 0.2)
    crate(k, w / 2 + 0.38, 0.5, d / 2 - 0.25, 0.42, -0.15)
    crate(k, w / 2 + 0.45, 0, d / 2 - 0.82, 0.46, 0.05)
    barrel(k, -w / 2 - 0.35, 0, d / 2 - 0.25)
    lantern(k, 0.75, deck + 1.8, d / 2 + 0.12)
    k.light(0xffb469, 8.5, 4.5, 0.31, deck + 1.51, d / 2 + 0.45, 0.12)
    // A filled pair of flour sacks waiting for collection, tucked into the
    // open bay so the western lockbox and eastern transmission remain clear.
    for (const [x,z,height] of [[-.397,d/2-.148,.67],[.13,d/2+.123,.49]]) {
      const sack = k.ball(0xc29d69,x,deck+height*.48,z,.244,1,height*2.08,.966,{surface:'cloth'})
      const { color, position } = sack.geometry.attributes
      for (let j = 0; j < color.count; j++) {
        const rim = position.getY(j) / height
        const shade = .57 + .63 * THREE.MathUtils.smoothstep(rim, -.48, .27)
        color.setXYZ(j, color.getX(j)*shade, color.getY(j)*shade, color.getZ(j)*shade)
      }
      k.cyl(0xe1b981,x,deck+height,z,.081,.127,'y',{r2:.157})
      k.cyl(C.logDark,x,deck+height-.028,z,.116,.043)
      k.cyl(0x947348,x,deck+height+.064,z,.112,.01)
    }
  }
}

/** A creature pen: fenced straw yard, a thatched A-frame shelter, then the incubator. */
function* hatchery(k: Kit, w: number, d: number) {
  if (k.stage(1)) {
    k.piece(
      new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2).scale(w / 2 + 0.2, 1, d / 2 + 0.2),
      C.straw,
      0,
      0.025,
      0,
      { jitter: 0.04, shadow: false },
    )
    // Scatter cut straw in one construction piece. No animated grass or
    // extra shadow pass inside the pen. Leave the path to the gate worn.
    const litter = new THREE.BufferGeometry()
    const straw: number[] = []
    for (let i = 0; i < 250; i++) {
      const a = i * 2.4, r = Math.sqrt(hash(i + 60))
      const x = Math.cos(a) * r * w * 0.48, z = Math.sin(a) * r * d * 0.47
      if (Math.abs(x) < 0.32 && z > 0 && hash(i) > 0.33) continue
      const angle = 6.28 * hash(i + 120)
      const dx = Math.cos(angle), dz = Math.sin(angle), length = 0.055 + hash(i + 21) * 0.135
      straw.push(x, 0, z, x - dz * 0.021, 0.003, z + dx * 0.021, x + dx * length, 0.01, z + dz * length)
    }
    litter.setAttribute('position', new THREE.Float32BufferAttribute(straw, 3))
    k.piece(litter, 0xffde90, 0, 0.031, 0, { shadow: false })
    for (let i = 0; i < 18; i++) {
      yield
      const a = (i / 18) * Math.PI * 2
      const gate = Math.abs(a) < 0.25 || Math.abs(a - Math.PI * 2) < 0.25
      if (gate) continue
      const x = Math.sin(a) * (w / 2 + 0.15),
        z = Math.cos(a) * (d / 2 + 0.15)
      k.cyl(C.logDark, x, 0.45, z, 0.05, 0.9, 'y')
      const b = ((i + 1) / 18) * Math.PI * 2
      if (Math.abs(b) < 0.25 || Math.abs(b - Math.PI * 2) < 0.25) continue
      const nx = Math.sin(b) * (w / 2 + 0.15),
        nz = Math.cos(b) * (d / 2 + 0.15)
      const len = Math.hypot(nx - x, nz - z)
      for (const y of [0.4, 0.75])
        k.cyl(C.log, (x + nx) / 2, y, (z + nz) / 2, 0.035, len, 'x', { ry: -Math.atan2(nz - z, nx - x) })
    }
    for (let i = 0; i < 10; i++)
      k.ball(0xd8bd6e, (hash(i) - 0.5) * w * 0.8, 0.05, (hash(i + 3) - 0.5) * d * 0.7, 0.18, 1, 0.3, 1)
  }
  if (k.stage(2)) {
    yield
    // Thatched A-frame over the back half; its eaves reach the ground.
    const sz = -d / 2 + 0.85
    const pitch = 1.05
    const half = 1.05
    const rise = half * Math.tan(pitch)
    for (const s of [-1, 1]) {
      yield
      const len = half / Math.cos(pitch) + 0.2
      k.box(C.beam, s * (half / 2), rise / 2, sz, len, 0.07, 1.7, { rz: -s * pitch })
      for (let i = 0; i < 5; i++) {
        const t = (i + 0.5) / 5
        // A shallow overlap keeps neighbouring courses off the same plane.
        const lap = (4 - i) * 0.008
        k.box(
          i % 2 ? C.thatch : 0x96793f,
          s * (half * t + lap),
          rise * (1 - t) + 0.08,
          sz,
          len / 5 + 0.08,
          0.12,
          1.85 + lap,
          { rz: -s * pitch },
        )
      }
    }
    // Tied bundles over the ridge and uneven straw ends at the lower edge.
    for (let j = 0; j < 12; j++) {
      yield
      const z = sz + (j - 5.5) * 0.151
      k.cyl(j % 3 ? C.straw : C.log, 0, rise + 0.099, z, 0.148, 0.148, 'z')
      for (const side of [-1, 1])
        k.box(j % 2 ? C.straw : C.thatch, side * 1.026, 0.17, z, 0.34 + 0.15 * hash(j), 0.088, 0.13, { rz: -side * pitch })
    }
    // Exposed gable, pegged cross-tie and raised straw bindings.
    for (const side of [-1, 1]) {
      k.box(C.plankLight, side * half / 2, rise / 2 + 0.08, sz + 0.95, half / Math.cos(pitch) + 0.14, 0.105, 0.085, { rz: -side * pitch })
      for (let i = 1; i < 5; i++)
        k.box(C.log, side * (half * i / 5 + 0.056), rise * (1 - i / 5) + 0.11, sz, 0.055, 0.038, 1.84, { rz: -side * pitch })
      k.cyl(C.brass, side * 0.39, rise * 0.63 + 0.08, sz + 1.032, 0.033, 0.027, 'z')
    }
    k.box(C.beam, 0, rise * 0.63 + 0.08, sz + 0.969, 1.04, 0.105, 0.106)
    k.box(C.teal, 0, rise * 0.63 + 0.08, sz + 1.03, 0.18, 0.18, 0.03, { rz: Math.PI / 4 })
    k.box(C.straw, 0, rise * 0.63 + 0.08, sz + 1.05, 0.085, 0.085, 0.02, { rz: Math.PI / 4 })
    k.prism(0x6a5a3a, 0, 0, sz - 0.82, half * 2, rise, 0.08)
    k.box(C.beam, 0, rise + 0.05, sz, 0.14, 0.14, 1.95)
    // Nesting boxes with straw.
    for (let i = 0; i < 3; i++) {
      const x = -0.55 + i * 0.55
      k.box(C.plank, x, 0.18, sz - 0.3, 0.46, 0.3, 0.42)
      for (const y of [0.105, 0.24]) k.box(C.plankLight, x, y, sz - 0.08, 0.46, 0.11, 0.03)
      for (const side of [-1, 1]) k.box(C.logDark, x + side * 0.196, 0.18, sz - 0.055, 0.046, 0.31, 0.04)
      k.ball(C.straw, x, 0.36, sz - 0.3, 0.2, 1, 0.35, 0.9)
    }
  }
  if (k.stage(3)) {
    // Glowing eggs in the nests.
    for (let i = 0; i < 3; i++) {
      yield
      const egg = k.ball(
        [0xfff0c8, 0xc8fff0, 0xffd8a8][i],
        -0.55 + i * 0.55,
        0.45,
        d / -2 + 0.55,
        0.09,
        0.85,
        1.15,
        0.85,
        { surface: 'glow' },
      )
      k.live(egg, (t) => egg.scale.setScalar(1 + 0.06 * Math.sin(t * 2 + i * 2)))
    }
    // A ring of straw for each egg of your own.
    for (const [x, z] of EGG_NESTS)
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2
        k.ball(i % 2 ? C.straw : 0xb89446, x + Math.sin(a) * 0.23, 0.07, z + Math.cos(a) * 0.23, 0.12, 1, 0.55, 1)
      }
    yield
    // Brass incubator with a glass dome and a softly glowing egg.
    const ix = 0.75,
      iz = 0.35
    k.cyl(C.brass, ix, 0.25, iz, 0.36, 0.5, 'y', { surface: 'metal', seg: 14 })
    k.cyl(0x6b4a1e, ix, 0.52, iz, 0.38, 0.05, 'y', { surface: 'metal', seg: 14 })
    const core = k.ball(0xffcf8a, ix, 0.72, iz, 0.14, 0.85, 1.15, 0.85, { surface: 'glow' })
    k.live(core, (t) => core.scale.setScalar(1 + 0.08 * Math.sin(t * 1.6)))
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({
        color: 0xbfe8e8,
        transparent: true,
        opacity: 0.28,
        roughness: 0.1,
        depthWrite: false,
      }),
    )
    dome.position.set(ix, 0.55, iz)
    dome.userData.stage = 3
    dome.userData.live = true
    k.group.add(dome)
    for (const s of [-1, 1]) k.cyl(C.brass, ix + s * 0.42, 0.32, iz, 0.03, 0.5, 'y', { surface: 'metal' })
    // Heat lamp, trough and bucket.
    k.cyl(C.iron, -w / 2 + 0.5, 0.8, d / 2 - 0.6, 0.03, 1.6, 'y', { surface: 'metal' })
    k.box(C.iron, -w / 2 + 0.75, 1.58, d / 2 - 0.6, 0.5, 0.03, 0.03, { surface: 'metal' })
    k.ball(0xffa860, -w / 2 + 0.98, 1.48, d / 2 - 0.6, 0.08, 1, 1, 1, { surface: 'glow' })
    k.box(C.plank, -0.25, 0.14, d / 2 - 0.55, 0.9, 0.22, 0.3)
    k.box(0x7f9a5a, -0.25, 0.25, d / 2 - 0.55, 0.8, 0.02, 0.22)
    k.cyl(C.steel, 0.45, 0.16, d / 2 - 0.4, 0.14, 0.3, 'y', { surface: 'metal', r2: 0.16, seg: 10 })
    k.light(0xffc47a, 10, 5, ix, 1.1, iz, 0.12)
    yield
    // Extend the front fence post. Keep the centre of the grip clear for
    // folded wings, including a fully grown Sparkwing. All parts batch with
    // the shelter when construction finishes.
    const { x, z, top } = PERCH
    const metal = { surface: 'metal' } as const
    const beam = top - 0.095
    k.cyl(C.logDark, x, beam / 2, z, 0.104, beam, 'y', { r2: 0.072 })
    for (const y of [0.12, 0.76, 1.56, 1.82]) k.cyl(C.brass, x, y, z, 0.11 - y * 0.009, 0.052, 'y', metal)
    for (const side of [-1, 1]) {
      k.box(C.plankLight, x + 0.17 * side, beam - 0.19, z, 0.078, 0.48, 0.09, { rz: -side * 0.79 })
      k.cyl(C.brass, x + side * 0.53, beam, z, 0.085, 0.09, 'x', metal)
      k.cyl(C.teal, x + side * 0.42, beam, z, 0.081, 0.13, 'x')
      k.cyl(C.logDark, x + side * 0.58, beam, z, 0.065, 0.024, 'x')
      k.cyl(C.amber, x + side * 0.594, beam, z, 0.027, 0.013, 'x', { surface: 'glow', seg: 6 })
      k.cyl(C.brass, x + side * 0.33, beam, z, 0.08, 0.032, 'x', metal)
    }
    k.cyl(C.plankLight, x, beam, z, 0.071, 1.08, 'x')
    k.box(0x743c2e, x, top - 0.045, z, 0.6, 0.09, 0.34)
    for (const side of [-1, 1]) {
      k.box(C.brass, x + side * 0.27, top - 0.044, z, 0.034, 0.088, 0.35, metal)
      k.cyl(C.brass, x + side * 0.19, top - 0.047, z + 0.17, 0.018, 0.017, 'z', metal)
    }
    // Tight stitching along the saddle edge and a bronze feather below it.
    for (let i = -3; i <= 3; i++)
      k.box(C.straw, x + i * 0.045, top - 0.039, z + 0.17, 0.012, 0.038, 0.008, { rz: -0.51 })
    k.polygon(C.teal, [[-0.123, 0], [0.123, 0], [0.1, -0.44], [0, -0.36], [-0.1, -0.44]], 0.022, x, beam - 0.09, z + 0.12)
    k.cyl(C.brass, x, beam - 0.16, z + 0.14, 0.076, 0.032, 'z', metal)
    k.box(C.amber, x, beam - 0.16, z + 0.16, 0.066, 0.066, 0.018, { rz: Math.PI / 4, surface: 'glow' })
    k.box(C.brass, x, beam - 0.315, z + 0.14, 0.018, 0.18, 0.02, metal)
    for (let i = 0; i < 3; i++)
      for (const side of [-1, 1])
        k.box(C.straw, x + side * 0.032, beam - 0.27 - i * 0.046, z + 0.14, 0.07, 0.019, 0.015, { rz: side * 0.58 })
  }
}

/** A clinic of salvaged corrugated metal on a concrete slab, then its humming systems. */
function* clinic(k: Kit, w: number, d: number) {
  const slab = 0.28
  if (k.stage(1)) {
    k.box(0x8a877e, 0, slab / 2, 0, w + 0.3, slab, d + 0.3, { jitter: 0.04 })
    for (let i = 0; i < 2; i++) k.box(0x7e7b72, 0.6, 0.07 + i * 0.1, d / 2 + 0.3 - i * 0.15, 1.1, 0.14, 0.3)
    k.box(0xd4b84a, -w / 2 + 0.3, slab + 0.005, d / 2 + 0.05, 0.5, 0.01, 0.08)
  }
  const wall = 2.4
  if (k.stage(2)) {
    const ribs = (len: number, at: (s: number) => [number, number], ry: number, skip?: (s: number) => boolean) => {
      const n = Math.round(len / 0.16)
      for (let i = 0; i < n; i++) {
        const s = -len / 2 + (i + 0.5) * (len / n)
        if (skip?.(s)) continue
        const [x, z] = at(s)
        const patch = hash(Math.floor(s * 2) + ry * 5) > 0.82
        k.box(patch ? C.rust : i % 2 ? C.teal : 0x48686d, x, slab + wall / 2, z, len / n + 0.005, wall, 0.06, {
          ry,
          surface: 'metal',
          jitter: 0.08,
        })
      }
    }
    yield
    ribs(w, (s) => [s, -d / 2 + 0.04], 0)
    yield
    ribs(
      w,
      (s) => [s, d / 2 - 0.04],
      0,
      (s) => s > 0.1 && s < 1.1,
    )
    yield
    ribs(d, (s) => [-w / 2 + 0.04, s], Math.PI / 2)
    yield
    ribs(d, (s) => [w / 2 - 0.04, s], Math.PI / 2)
    for (const x of [-w / 2, w / 2])
      for (const z of [-d / 2, d / 2])
        k.box(C.iron, x, slab + wall / 2, z, 0.12, wall + 0.05, 0.12, { surface: 'metal' })
    yield
    // A shallow single-pitch roof with vents and cable runs.
    k.box(0x3d5559, 0, slab + wall + 0.12, 0, w + 0.4, 0.1, d + 0.4, { rx: 0.06, surface: 'metal' })
    for (let i = 0; i < 9; i++)
      k.box(0x46616a, -w / 2 + (i + 0.5) * (w / 9), slab + wall + 0.19, 0, 0.05, 0.04, d + 0.4, {
        rx: 0.06,
        surface: 'metal',
      })
    k.box(C.steel, -0.8, slab + wall + 0.42, -0.4, 0.6, 0.36, 0.5, { surface: 'metal' })
    k.cyl(0x2a2d30, -0.8, slab + wall + 0.65, -0.4, 0.18, 0.12, 'y', { surface: 'metal', seg: 12 })
    for (let i = 0; i < 3; i++)
      k.cyl(0x1e2224, 0.6 + i * 0.08, slab + wall + 0.24, 0, 0.025, d, 'z', { surface: 'metal' })
    yield
    // Porthole windows and a sliding door rail.
    for (const [x, z, ry] of [
      [-w / 2 + 0.9, d / 2 + 0.005, 0],
      [-w / 2 - 0.005, 0, Math.PI / 2],
    ]) {
      k.ring(C.steel, x, slab + 1.5, z, 0.25, 0.045, { surface: 'metal', ry })
      k.cyl(0x22302f, x, slab + 1.5, z, 0.22, 0.03, ry ? 'x' : 'z', { surface: 'metal', seg: 14 })
    }
    k.box(C.iron, 0.6, slab + 2.05, d / 2 + 0.03, 2.2, 0.08, 0.06, { surface: 'metal' })
    k.box(0x587a80, 1.55, slab + 1.0, d / 2 + 0.06, 1.0, 1.95, 0.05, { surface: 'metal' })
    k.box(0xd4b84a, 1.55, slab + 1.0, d / 2 + 0.09, 1.0, 0.1, 0.01)
  }
  if (k.stage(3)) {
    yield
    // A reclaimed steel planter with flowering medicinal herbs beside the slide rail.
    const bed = d / 2 + 0.24
    k.box(0x475f60, 1.52, 0.14, bed, 0.83, 0.28, 0.39, { surface: 'metal' })
    k.box(0x422c23, 1.52, 0.285, bed, 0.76, 0.025, 0.33)
    for (let i = 0; i < 9; i++) {
      yield
      const x = 1.19 + i * 0.082, z = bed + 0.081 * (i % 2 ? -1 : 1)
      const h = 0.13 + hash(i + 42) * 0.26
      for (const side of [-1, 1])
        k.box(side === 1 ? 0x789641 : 0x55713c, x + side * 0.03, 0.27 + h * 0.42, z,
          0.058, h, 0.05, { rz: -side * 0.42, ry: i })
      if (i % 2 === 0) k.cyl(i % 3 ? 0xc189be : 0xf3cb69, x, 0.28 + h, z, 0.041, 0.082, 'y', { seg: 5 })
    }
    // Enamel first-aid marker fixed to the roof, readable from the path.
    const panel = slab + wall + 0.245
    k.box(0x233d44, 1.39, panel, -0.34, 0.91, 0.071, 0.92, { rx: 0.06, surface: 'metal' })
    for (const dir of [true, false])
      k.box(0x7de9bf, 1.39, panel + 0.046, -0.34, dir ? 0.181 : 0.65, 0.037, dir ? 0.65 : 0.181,
        { rx: 0.06, surface: 'glow' })
    // Lit portholes, a glowing cross over the door and the generator.
    for (const [x, z, ry] of [
      [-w / 2 + 0.9, d / 2 + 0.03, 0],
      [-w / 2 - 0.03, 0, Math.PI / 2],
    ])
      k.cyl(0x9ff3e0, x, slab + 1.5, z, 0.2, 0.02, ry ? 'x' : 'z', { surface: 'glow', seg: 14 })
    k.box(C.cyan, 0.6, slab + 2.35, d / 2 + 0.08, 0.42, 0.12, 0.04, { surface: 'glow' })
    k.box(C.cyan, 0.6, slab + 2.35, d / 2 + 0.08, 0.12, 0.42, 0.04, { surface: 'glow' })
    yield
    // The surgical chair under its round lamp, seen through the open door.
    const cx = 0.55,
      cz = -0.2
    k.box(C.iron, cx, slab + 0.3, cz, 0.3, 0.6, 0.3, { surface: 'metal' })
    k.box(0xdfe6e4, cx, slab + 0.66, cz + 0.1, 0.6, 0.12, 0.9, { surface: 'cloth' })
    k.box(0xdfe6e4, cx, slab + 1.0, cz - 0.42, 0.6, 0.65, 0.12, { surface: 'cloth', rx: -0.35 })
    k.box(C.steel, cx - 0.36, slab + 0.8, cz + 0.1, 0.06, 0.06, 0.7, { surface: 'metal' })
    k.box(C.steel, cx + 0.36, slab + 0.8, cz + 0.1, 0.06, 0.06, 0.7, { surface: 'metal' })
    k.cyl(C.steel, cx - 0.6, slab + 1.25, cz - 0.6, 0.03, 2.0, 'y', { surface: 'metal' })
    k.box(C.steel, cx - 0.3, slab + 2.2, cz - 0.3, 0.7, 0.04, 0.04, { surface: 'metal', ry: -0.8 })
    k.cyl(0xe9fbf6, cx, slab + 2.12, cz, 0.24, 0.04, 'y', { surface: 'glow', seg: 16 })
    // Monitors on the back wall.
    for (let i = 0; i < 3; i++) {
      k.box(0x1e2224, -w / 2 + 0.6 + i * 0.55, slab + 1.4 + (i % 2) * 0.25, -d / 2 + 0.12, 0.46, 0.34, 0.08, {
        surface: 'metal',
      })
      k.box(
        i === 1 ? 0xff8f6a : C.cyan,
        -w / 2 + 0.6 + i * 0.55,
        slab + 1.4 + (i % 2) * 0.25,
        -d / 2 + 0.165,
        0.38,
        0.26,
        0.01,
        { surface: 'glow' },
      )
    }
    k.box(C.steel, -w / 2 + 0.6, slab + 0.45, -0.1, 0.5, 0.8, 0.4, { surface: 'metal' })
    for (let i = 0; i < 3; i++)
      k.cyl([0x9ff3e0, 0xd9f7c8, 0xf3e7a8][i], -w / 2 + 0.45 + i * 0.15, slab + 0.95, -0.1, 0.05, 0.16, 'y', {
        surface: 'glow',
      })
    yield
    // A generator on the east side, its core breathing teal.
    const gx = w / 2 + 0.55
    k.box(0x3b4446, gx, 0.45, -0.3, 0.7, 0.8, 1.1, { surface: 'metal' })
    for (let i = 0; i < 6; i++)
      k.box(0x2a3133, gx + 0.36, 0.45, -0.75 + i * 0.18, 0.04, 0.6, 0.06, { surface: 'metal' })
    const core = k.box(C.cyan, gx, 0.92, -0.3, 0.3, 0.1, 0.6, { surface: 'glow' })
    k.live(core, (t) => core.scale.set(1, 0.7 + 0.3 * Math.sin(t * 4), 1))
    for (let i = 0; i < 3; i++)
      k.cyl(0x1e2224, gx - 0.4, 0.2 + i * 0.07, -0.3 + i * 0.1, 0.03, 0.4, 'x', { surface: 'metal' })
    k.light(0x7ff3e4, 12, 5.5, 0.4, slab + 1.9, 0.3, 0.05)
  }
}

/** A split rotunda, with the star lens turning above the etching table. */
function* observatory(k: Kit) {
  const brass = 0xd3914e,
    patina = 0x377c7e,
    heart = 0x78edff
  const metal = { surface: 'metal' as const },
    glow = { surface: 'glow' as const }
  if (!k.stage(1)) return
  k.cyl(0x515362, 0, 0.1, 0, 1.81, 0.22, 'y', { seg: 20 })
  k.cyl(0x966448, 0, 0.24, 0, 1.69, 0.09, 'y', { seg: 20 })
  for (let i = 0; i < 20; i++) {
    yield
    const a = (i * Math.PI) / 10
    k.stone(0x838593, 1.72 * Math.sin(a), 0.18, 1.72 * Math.cos(a), 0.52, 0.38, 0.28, { ry: a })
  }
  for (let i = 0; i < 2; i++) k.box(0x777882, 0, 0.19 - 0.09 * i, 1.8 + i * 0.24, 1.32, 0.16, 0.29)
  if (!k.stage(2)) return
  for (let i = 1; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      x = 1.6 * Math.sin(a),
      z = 1.6 * Math.cos(a)
    k.cyl(0x542f21, x, 1.24, z, 0.095, 2.12)
    for (const y of [0.48, 2.06]) k.cyl(brass, x, y, z, 0.114, 0.14, 'y', metal)
    if (i === 11) continue
    const b = a + Math.PI / 12
    for (let n = 0; n < 4; n++)
      k.box(0x69402c, 1.55 * Math.sin(b), 0.4 + 0.18 * n, 1.55 * Math.cos(b), 0.84, 0.165, 0.11, { ry: b })
  }
  k.ring(brass, 0, 2.22, 0, 1.68, 0.112, { ...metal, rx: Math.PI / 2 })
  if (!k.stage(3)) return
  for (let i = 1; i < 16; i++) {
    yield
    const a = ((i - 0.5) * Math.PI) / 8
    const shell = new THREE.SphereGeometry(1.81, 3, 7, Math.PI / 2 + a, Math.PI / 8 - 0.012, 0, Math.PI / 2)
    shell.scale(1, 0.72, 1)
    k.piece(shell, i % 3 ? patina : 0x326265, 0, 2.25, 0, metal)
    const rib = new THREE.TorusGeometry(1.82, 0.036, 4, 8, Math.PI / 2)
    rib.scale(1, 0.72, 1)
    k.piece(rib, brass, 0, 2.25, 0, { ...metal, ry: -Math.PI / 2 - a })
  }
  k.cyl(brass, 0, 3.54, 0, 0.27, 0.12, 'y', metal)
  // A band of enamel star studs follows the upper dome.
  for (let i = 1; i < 16; i++) {
    const a = i * Math.PI / 8
    k.piece(new THREE.OctahedronGeometry(i % 4 ? 0.058 : 0.112), i % 4 ? 0xffda82 : heart,
      1.15 * Math.sin(a), 3.26, 1.15 * Math.cos(a), glow)
  }
  if (!k.stage(4)) return
  yield
  // The barrel points through the southern slit. Mounts share the same axis.
  const tube = (color: number, t: number, r: number, length: number, lit = false) => {
    k.cyl(color, 0, 2.25 + t * 0.68, t * 0.733, r, length, 'z', { ...(lit ? glow : metal), rx: -0.748, seg: 14 })
  }
  k.cyl(0x303348, 0, 1.2, 0, 0.17, 1.85, 'y', metal)
  tube(0x233141, 1.21, 0.223, 2.72)
  for (const t of [0.18, 0.64, 1.44, 2.05, 2.46]) tube(brass, t, 0.26, 0.12)
  tube(brass, 2.59, 0.345, 0.21)
  tube(heart, 2.7, 0.265, 0.022, true)
  k.cyl(0x603825, -0.66, 0.56, 0.81, 0.11, 0.63)
  k.cyl(brass, -0.66, 0.91, 0.81, 0.49, 0.09, 'y', metal)
  for (const n of [1, -1]) {
    const wheel = k.ring(brass, -0.66, 1.37, 0.81, 0.38, 0.022, { ...metal, rx: n * 0.65 })
    k.live(wheel, (t) => {
      wheel.rotation.y = n * t * 0.64
    })
  }
  const lens = k.piece(new THREE.OctahedronGeometry(0.15), heart, -0.66, 1.37, 0.81, glow)
  k.live(lens, (t) => {
    lens.rotation.y = t
    lens.position.y = 1.37 + 0.042 * Math.sin(2 * t)
  })
  k.light(heart, 4, 3, -0.48, 1.39, 1.27, 0.09)
}

// Display pieces are appended after the house to leave every earlier timber,
// stone and window's seeded colour unchanged. They appear once construction settles.
function display(k: Kit, name: string, w: number, d: number) {
  const metal = { surface: 'metal' } as const
  const glow = { surface: 'glow' } as const
  const front = d / 2
  if (name === 'hearth' && k.stage(3)) {
    // Lay out only what can actually be paid for on departure.
    const z = -2.06,
      y = 0.68
    k.sign(63, () => {
      k.box(C.beam, 0, 0.588, z, 1.91, 0.115, 0.47)
      k.box(C.teal, 0, 0.653, z, 1.79, 0.02, 0.425)
      for (const x of [-0.9, 0.9]) k.box(C.brass, x, 0.66, z, 0.055, 0.04, 0.47, metal)
    })
    for (const [i, id] of PROVISION_IDS.entries())
      k.sign(1 << i, () => {
        const x = (i - 2.5) * 0.291
        if (id === 'broth') {
          k.cyl(C.iron, x, y + 0.08, z, 0.078, 0.164, 'y', { ...metal, r2: 0.136, seg: 12 })
          k.cyl(0xe88739, x, y + 0.164, z, 0.11, 0.015, 'y', glow)
          k.ring(C.brass, x, y + 0.163, z, 0.13, 0.013, { ...metal, rx: Math.PI / 2 })
        } else if (id === 'edge') {
          k.box(C.stoneDark, x, y + 0.04, z, 0.2, 0.1, 0.325)
          k.box(C.steel, x, y + 0.112, z, 0.2, 0.042, 0.32, metal)
          k.box(C.red, x, y + 0.14, z - 0.087, 0.206, 0.023, 0.06)
        } else if (id === 'loads') {
          k.box(C.logDark, x, y + 0.04, z, 0.23, 0.1, 0.26)
          for (const dx of [-0.052, 0.052])
            for (const dz of [-0.066, 0.066]) {
              k.cyl(C.brass, x + dx, y + 0.146, z + dz, 0.041, 0.14, 'y', metal)
              k.cyl(C.rust, x + dx, y + 0.24, z + dz, 0.041, 0.054, 'y', { ...metal, r2: 0.013 })
            }
        } else if (id === 'signs') {
          for (const dx of [-0.053, 0.052]) {
            k.cyl(C.canvas, x + dx, y + 0.052, z, 0.056, 0.34, 'z')
            k.cyl(C.red, x + dx, y + 0.052, z, 0.06, 0.053, 'z')
          }
        } else if (id === 'clover') {
          k.box(C.logDark, x, y + 0.053, z, 0.21, 0.128, 0.21)
          for (const dx of [-0.048, 0.048])
            for (const dz of [-0.05, 0.05]) k.ball(0x99cc56, x + dx, y + 0.156, z + dz, 0.064, 1, 0.62, 1)
        } else {
          k.cyl(C.teal, x, y + 0.078, z, 0.102, 0.165)
          k.cyl(C.brass, x, y + 0.166, z, 0.11, 0.042, 'y', metal)
          k.cyl(C.amber, x, y + 0.082, z, 0.105, 0.032, 'y', glow)
        }
      })
  } else if (name === 'shop' && k.stage(3)) {
    // A red wax order and a sealed box can coexist over two successive trips.
    k.sign(parcel.ordered, () => {
      const x = -0.62,
        z = front - 0.152
      k.box(C.canvas, x, 1.01, z, 0.44, 0.47, 0.035, { rz: -0.08 })
      for (const h of [1.12, 1.06, 1]) k.box(C.beam, x, h, z + 0.022, 0.27, 0.016, 0.009, { rz: -0.08 })
      k.cyl(C.red, x, 0.876, z + 0.043, 0.088, 0.06, 'z', { seg: 12 })
      k.cyl(C.amber, x, 0.876, z + 0.075, 0.036, 0.01, 'z', glow)
    })
    k.sign(parcel.ready, () => {
      const x = 1.24,
        z = front - 0.441
      k.box(C.teal, x, 1.535, z, 0.65, 0.32, 0.446)
      k.box(C.plankLight, x, 1.716, z, 0.675, 0.065, 0.467)
      for (const dx of [-0.22, 0.22]) k.box(C.brass, x + dx, 1.56, z, 0.055, 0.395, 0.473, metal)
      k.box(C.iron, x, 1.616, z + 0.24, 0.17, 0.19, 0.037, metal)
      k.box(C.cyan, x, 1.614, z + 0.263, 0.089, 0.089, 0.022, { ...glow, rz: Math.PI / 4 })
    })
  } else if (name === 'stash' && k.stage(3)) {
    // Lockbox below the western eave. One clasp per protected item, up to three.
    const x = -1.255,
      z = front + 0.31
    k.sign(7, () => {
      k.box(C.beam, x, 0.3, z, 0.761, 0.5, 0.477)
      for (let i = 0; i < 3; i++) k.box(C.plank, x, 0.16 + i * 0.147, z + 0.244, 0.745, 0.13, 0.026)
      k.box(C.logDark, x, 0.588, z, 0.786, 0.118, 0.518)
      for (const sign of [-1, 1]) k.box(C.iron, x + sign * 0.351, 0.347, z, 0.061, 0.64, 0.54, metal)
    })
    for (let i = 0; i < 3; i++)
      k.sign(1 << i, () => {
        const at = x + (i - 1) * 0.201
        k.ring(C.brass, at, 0.554, z + 0.295, 0.067, 0.017, metal)
        k.box(C.brass, at, 0.429, z + 0.296, 0.15, 0.187, 0.071, metal)
        k.box(C.amber, at, 0.429, z + 0.336, 0.049, 0.091, 0.012, glow)
      })
    // Each saved outfit hangs a small enamel cuirass above the lockbox.
    k.sign(56, () => {
      k.box(C.beam, x, 1.52, front + 0.102, 0.754, 0.075, 0.081)
      for (const s of [-1, 1]) k.box(C.brass, x + s * 0.327, 1.52, front + 0.146, 0.038, 0.1, 0.017, metal)
    })
    for (let i = 0; i < 3; i++)
      k.sign(rack.saved << i, () => {
        const at = x + (i - 1) * 0.222
        const hue = [0x4abfc2, 0xe7a143, 0xb682ca][i]
        k.ring(C.brass, at, 1.447, front + 0.154, 0.046, 0.011, metal)
        k.box(C.iron, at, 1.278, front + 0.158, 0.144, 0.226, 0.059, metal)
        k.box(hue, at, 1.216, front + 0.19, 0.102, 0.102, 0.028, { ...metal, rz: Math.PI / 4 })
        for (const s of [-1, 1])
          k.box(C.brass, at + s * 0.057, 1.361, front + 0.184, 0.096, 0.053, 0.052, { ...metal, rz: -s * 0.24 })
        k.box(hue, at, 1.304, front + 0.2, 0.118, 0.083, 0.023, metal)
      })
    // A hanging repair tag under the corresponding cuirass. Both symbols use
    // the existing lantern surface, with no new lights or per-frame animation.
    for (let i = 0; i < 3; i++) {
      const at = x + (i - 1) * 0.222
      const y = 0.966, z = front + 0.204
      k.sign((rack.missing | rack.ready) << i, () => {
        k.box(C.brass, at, y + 0.136, z - 0.034, 0.027, 0.113, 0.016, metal)
        k.box(C.brass, at, y, z - 0.022, 0.181, 0.202, 0.03, metal)
        k.box(0x18202a, at, y, z, 0.16, 0.18, 0.021, metal)
      })
      k.sign(rack.missing << i, () => {
        k.box(0xff9a4f, at, y + 0.026, z + 0.014, 0.036, 0.089, 0.01, glow)
        k.box(0xff9a4f, at, y - 0.051, z + 0.014, 0.033, 0.033, 0.01, glow)
      })
      k.sign(rack.ready << i, () => {
        k.box(0x63ffe1, at, y, z + 0.014, 0.035, 0.128, 0.01, glow)
        k.box(0x63ffe1, at, y, z + 0.015, 0.128, 0.035, 0.01, glow)
      })
    }
  } else if (name === 'questboard' && k.stage(3)) {
    // Five enamel seals along the lower edge of the noticeboard.
    const z = front + 0.938,
      x = w / 2 - 0.45
    k.sign(31, () => {
      k.box(C.beam, x, 0.693, z - 0.067, 1.43, 0.197, 0.09)
      k.box(C.brass, x, 0.605, z - 0.018, 1.42, 0.022, 0.031, metal)
    })
    for (let i = 0; i < 5; i++)
      k.sign(1 << i, () => {
        const at = x + (i - 2) * 0.251
        k.cyl(C.brass, at, 0.701, z, 0.108, 0.053, 'z', { ...metal, seg: 12 })
        k.cyl([0x99c575, 0xffac5c, 0xaceaff, 0xd78ef4, 0xffe083][i], at, 0.701, z + 0.033, 0.08, 0.019, 'z', glow)
        k.box(C.iron, at, 0.701, z + 0.048, 0.083, 0.083, 0.018, { ...metal, rz: Math.PI / 4 })
        k.cyl(C.amber, at, 0.701, z + 0.06, 0.02, 0.011, 'z', glow)
      })
  } else if (name === 'observatory' && k.stage(4)) {
    // External lens rack. Inner and outer arcs record study, separate crystals show etchings.
    const x = 1.105,
      z = 1.39
    k.sign(15, () => {
      k.cyl(C.slate, x, 0.46, z, 0.231, 0.669, 'y', { r2: 0.15 })
      k.cyl(C.brass, x, 0.834, z, 0.277, 0.112, 'y', metal)
      k.box(C.iron, x, 1.19, z, 0.084, 0.74, 0.1, metal)
      k.cyl(C.brass, x, 1.374, z + 0.084, 0.107, 0.116, 'z', metal)
      k.cyl(C.amber, x, 1.374, z + 0.153, 0.074, 0.035, 'z', glow)
    })
    for (const [i, flag] of [lens.second, lens.third].entries())
      k.sign(flag, () => {
        const r = 0.257 + i * 0.117
        k.ring(C.brass, x, 1.374, z + 0.06, r, 0.025, metal)
        for (const s of [-1, 1])
          k.box(C.amber, x, 1.374 + s * r, z + 0.065, 0.064, 0.064, 0.064, { ...glow, rz: Math.PI / 4 })
      })
    for (const [i, flag] of [lens.prime, lens.mend].entries())
      k.sign(flag, () => {
        const dx = (i - 0.5) * 0.432
        k.cyl(C.brass, x + dx, 0.935, z + 0.114, 0.077, 0.124, 'y', metal)
        k.piece(
          new THREE.OctahedronGeometry(0.09).scale(1, 1.43, 1),
          i ? 0x84ffb3 : 0x9bdcff,
          x + dx,
          1.086,
          z + 0.146,
          glow,
        )
      })
  }
}

type Training = NonNullable<StationRanks[Station]>
// Fixed fittings share the building's surfaces, shadows and cutaway. No extra light
// or animation loop. The three working parts are also the visible rank counter.
function fitTraining(k: Kit, site: Station, front: number, { rank, mode }: Training) {
  const brass = { surface: 'metal' } as const
  const glow = { surface: 'glow' } as const
  if (site === 'home') {
    // A straw practice post and a wall rack of wrapped training blades.
    const x = -1.24,
      z = front + 0.43
    k.cyl(C.logDark, x + 0.25, 0.18, z, 0.29, 0.36, 'y', { r2: 0.23 })
    k.cyl(C.plankLight, x + 0.25, 0.99, z, 0.082, 1.35)
    k.cyl(C.straw, x + 0.25, 1.08, z, 0.18, 0.8, 'y', { seg: 12 })
    for (const y of [0.74, 1.38]) k.cyl(C.beam, x + 0.25, y, z, 0.196, 0.06)
    k.cyl(C.red, x + 0.25, 1.09, z + 0.16, 0.146, 0.065, 'z', { seg: 14 })
    k.ring(C.canvas, x + 0.25, 1.09, z + 0.195, 0.105, 0.016)
    k.cyl(C.amber, x + 0.25, 1.09, z + 0.2, 0.042, 0.015, 'z', glow)
    for (const dx of [-0.38, 0.38]) k.box(C.beam, x + dx, 1.12, front + 0.15, 0.09, 1.56, 0.09)
    for (let i = 0; i < rank; i++) {
      const y = 1.13 + i * 0.189,
        p = front + 0.23
      k.box(C.plankLight, x, y, p, 1.08, 0.056, 0.058)
      k.cyl(C.red, x - 0.42, y, p, 0.046, 0.27, 'x')
      k.cyl(C.brass, x - 0.278, y, p, 0.08, 0.04, 'x')
      k.cyl(C.amber, x - 0.54, y, p, 0.049, 0.03, 'x', glow)
    }
  } else if (site === 'forge') {
    // The flywheel drives a trip hammer or feeds the horizontal honing spindle.
    const x = -1.12,
      z = front - 0.28,
      breaker = mode === 'breaker'
    k.box(C.slate, x, 0.3, z, 1.42, 0.32, 0.65)
    k.box(C.beam, x, 0.53, z, 1.52, 0.14, 0.7)
    k.box(C.iron, x - 0.31, 1.04, z, 0.15, 0.94, 0.24, brass)
    k.cyl(C.brass, x - 0.31, 1.03, z + 0.16, 0.07, 0.55, 'z', brass)
    k.ring(C.iron, x - 0.31, 1.03, z + 0.33, 0.385, 0.063, brass)
    // Steel straps and hot rivets on the oak sill. The round countershaft
    // stays centred while the spokes, rim dogs and brass peg turn together.
    for (const dx of [-0.62, 0.62]) {
      k.box(C.iron, x + dx, 0.517, z + 0.354, 0.098, 0.19, 0.032, brass)
      k.cyl(C.brass, x + dx, 0.52, z + 0.381, 0.032, 0.023, 'z', brass)
    }
    const wheel = turning('wheel', x - 0.31, 1.03, z + 0.33)
    const hammer = turning('hammer', x - 0.31, 1.405, z)
    const stone = turning('stone', x + 0.34, 1, z)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 4
      wheel(k.box(C.plankLight, x - 0.31, 1.03, z + 0.33, 0.74, 0.06, 0.064, { rz: a }))
      for (const sign of [-1, 1]) {
        const px = x - 0.31 + Math.cos(a) * sign * 0.306,
          py = 1.03 + Math.sin(a) * sign * 0.306
        wheel(
          k.cyl(i === 2 ? C.brass : C.steel, px, py, z + 0.373, i === 2 ? 0.045 : 0.024, 0.041, 'z', {
            ...brass,
            seg: 6,
          }),
        )
      }
    }
    k.ring(C.brass, x - 0.31, 1.03, z + 0.38, 0.35, 0.018, brass)
    k.cyl(C.iron, x - 0.31, 1.03, z + 0.37, 0.122, 0.072, 'z', { ...brass, seg: 12 })
    wheel(k.cyl(C.brass, x - 0.31, 1.03, z + 0.425, 0.082, 0.05, 'z', { ...brass, seg: 6 }))
    wheel(k.box(C.iron, x - 0.31, 1.03, z + 0.452, 0.095, 0.022, 0.01, brass))
    if (breaker) {
      k.box(C.iron, x + 0.4, 0.72, z, 0.39, 0.24, 0.32, brass)
      k.box(C.steel, x + 0.4, 0.805, z, 0.45, 0.07, 0.36, brass)
      k.box(C.ember, x + 0.4, 0.87, z, 0.21, 0.06, 0.4, glow)
      k.box(0xffcb70, x + 0.4, 0.87, z + 0.201, 0.165, 0.036, 0.005, glow)
      // Strike face at y=0.90 exactly meets the billet at full drop.
      hammer(k.box(C.plankLight, x + 0.03, 1.405, z, 1.12, 0.13, 0.13))
      hammer(k.box(C.steel, x + 0.4, 1.2, z, 0.26, 0.54, 0.26, brass))
      hammer(k.box(C.iron, x + 0.4, 0.94, z, 0.3, 0.08, 0.3, brass))
      for (const y of [1.01, 1.394]) {
        hammer(k.box(C.brass, x + 0.4, y, z, 0.28, 0.039, 0.28, brass))
        hammer(k.cyl(C.iron, x + 0.4, y, z + 0.142, 0.019, 0.025, 'z', brass))
      }
      for (const dx of [-0.14, 0.162, 0.234]) hammer(k.box(C.iron, x + dx, 1.405, z, 0.032, 0.146, 0.15, brass))
      hammer(k.box(C.iron, x - 0.31, 1.405, z, 0.18, 0.181, 0.176, brass))
      k.cyl(C.brass, x - 0.31, 1.405, z + 0.06, 0.061, 0.21, 'z', brass)
    } else {
      for (const dx of [0.1, 0.58]) {
        k.box(C.iron, x + dx, 0.8, z, 0.09, 0.46, 0.24, brass)
        k.cyl(C.brass, x + dx, 1, z, 0.098, 0.1, 'x', brass)
      }
      k.cyl(C.brass, x + 0.34, 1, z, 0.066, 0.76, 'x', brass)
      stone(k.cyl(C.stone, x + 0.34, 1, z, 0.25, 0.34, 'x', { seg: 16 }))
      stone(k.cyl(C.cyan, x + 0.34, 1, z, 0.257, 0.038, 'x', { ...glow, seg: 16 }))
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4
        stone(k.box(C.slate, x + 0.34, 1 + 0.25 * Math.cos(a), z + 0.25 * Math.sin(a), 0.326, 0.011, 0.025, { rx: a }))
      }
      // A clamped edge kisses the top of the stone.
      k.box(C.steel, x + 0.34, 1.293, z - 0.222, 0.175, 0.045, 0.52, { ...brass, rx: 0.052 })
      k.box(C.beam, x + 0.34, 1.015, z - 0.424, 0.213, 0.608, 0.13)
      k.box(C.brass, x + 0.34, 1.313, z - 0.354, 0.216, 0.071, 0.085, brass)
      k.cyl(C.logDark, x + 0.34, 1.331, z - 0.602, 0.057, 0.3, 'z')
    }
    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? -1 : 1
      sparks(
        k.box(
          i % 3 === 0 ? 0xfff6bb : breaker ? C.amber : C.cyan,
          x + (breaker ? 0.4 + side * 0.099 : 0.34 + side * 0.026),
          breaker ? 0.9 : 1.26,
          z + (breaker ? 0.14 : 0.08),
          0.008,
          0.009,
          0.047 + (i % 3) * 0.018,
          glow,
        ),
        i,
        !breaker,
      )
    }
    for (let i = 0; i < rank; i++) {
      const p = x - 0.21 + i * 0.21
      k.box(C.brass, p, 0.38, z + 0.343, 0.12, 0.29, 0.04, brass)
      k.box(breaker ? C.amber : C.cyan, p, 0.4, z + 0.368, 0.068, 0.15, 0.017, glow)
    }
  } else if (site === 'hatchery') {
    // A carved calling post, with graduated brass whistle pipes at the pen gate.
    const x = 1.04,
      z = front - 0.07
    k.cyl(C.log, x, 0.93, z, 0.095, 1.86)
    k.box(C.beam, x, 1.78, z, 1.01, 0.12, 0.16)
    k.cyl(C.teal, x, 1.95, z, 0.18, 0.26, 'y', { r2: 0.012 })
    k.cyl(C.amber, x, 1.86, z, 0.171, 0.052, 'y', glow)
    for (let i = 0; i < rank; i++) {
      const p = x + (i - 1) * 0.27,
        h = 0.61 - 0.125 * i
      k.cyl(C.brass, p, 1.78, z + 0.095, 0.044, 0.12, 'z', brass)
      k.cyl(C.red, p, 1.69, z + 0.12, 0.024, 0.22)
      k.cyl(C.brass, p, 1.61 - h / 2, z + 0.12, 0.063, h, 'y', brass)
      k.cyl(C.amber, p, 1.58, z + 0.12, 0.07, 0.058, 'y', glow)
      k.cyl(C.brass, p, 1.58 - h, z + 0.12, 0.113, 0.11, 'y', { ...brass, r2: 0.056 })
    }
  } else {
    // A manifold with coolant canisters or guard pressure gauges under the porthole.
    const x = -1.1,
      z = front + 0.19,
      cooling = mode === 'cooling'
    k.box(C.iron, x, 0.6, z - 0.06, 1.32, 0.81, 0.29, brass)
    for (const dx of [-0.59, 0.59]) {
      k.cyl(C.steel, x + dx, 0.625, z + 0.16, 0.051, 0.61, 'y', brass)
      for (const y of [0.33, 0.92]) k.cyl(C.steel, x + dx, y, z + 0.12, 0.065, 0.24, 'z', brass)
    }
    for (const y of [0.33, 0.92]) k.cyl(C.brass, x, y, z + 0.16, 0.048, 1.34, 'x', brass)
    for (let i = 0; i < rank; i++) {
      const p = x + 0.38 * (i - 1)
      k.cyl(C.steel, p, 0.62, z + 0.16, 0.119, 0.56, 'y', brass)
      if (cooling) {
        k.cyl(C.cyan, p, 0.62, z + 0.16, 0.124, 0.39, 'y', glow)
        k.box(C.iron, p, 0.62, z + 0.284, 0.032, 0.46, 0.026, brass)
      } else {
        k.cyl(C.amber, p, 0.62, z + 0.27, 0.14, 0.08, 'z', { ...glow, seg: 12 })
        k.ring(C.brass, p, 0.62, z + 0.308, 0.14, 0.026, brass)
        k.box(C.iron, p + 0.021, 0.656, z + 0.32, 0.023, 0.135, 0.022, { rz: -0.55 })
      }
    }
  }
}

const builders: Record<string, (k: Kit, w: number, d: number) => Generator<void>> = {
  hearth: (k) => hearth(k),
  home: cabin,
  forge,
  shop,
  questboard: missionHouse,
  stash: storage,
  hatchery,
  observatory,
  ripperdoc: clinic,
}

/** A worker can pause between courses of stone, timbers and tiles. All
 * random variation is local to the kit, so elapsed time cannot alter it. */
export function* buildSteps(name: string, stage: number, width = 3.6, depth = 3.2, training?: Training) {
  const kit = new Kit(stage)
  if (builders[name]) yield* builders[name](kit, width, depth)
  yield
  if (training && isStation(name) && kit.stage(name === 'forge' || name === 'home' ? 4 : 3))
    fitTraining(kit, name, depth / 2, training)
  display(kit, name, width, depth)
  kit.group.userData.lives = kit.lives
  return kit
}

/** Synchronous inspection, including model tests and scene tools. */
export function buildStructure(...options: Parameters<typeof buildSteps>) {
  const task = buildSteps(...options)
  let result = task.next()
  while (!result.done) result = task.next()
  return result.value
}
