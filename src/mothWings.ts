import * as THREE from 'three'
import { mediaFile } from './media.ts'
import { spin } from './motion.ts'

const CAPACITY = 64
const q = new THREE.Quaternion(),
  turn = new THREE.Quaternion(),
  p = new THREE.Vector3(),
  s = new THREE.Vector3(),
  m = new THREE.Matrix4(),
  colour = new THREE.Color(),
  euler = new THREE.Euler(),
  flat = new THREE.Quaternion(),
  out = new THREE.Vector3(),
  f3 = new Float32Array(3)

const noise = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return n - Math.floor(n)
}
const soft = (x: number, y: number) => {
  const i = Math.floor(x),
    j = Math.floor(y),
    a = x - i,
    b = y - j
  const u = a * a * (3 - 2 * a),
    v = b * b * (3 - 2 * b)
  return (
    (noise(i, j) * (1 - u) + noise(i + 1, j) * u) * (1 - v) + (noise(i, j + 1) * (1 - u) + noise(i + 1, j + 1) * u) * v
  )
}

/**
 * Moth scales, veins, bands and one false eye per wing. Alpha carries the torn edge.
 * `scripts/bake-wings.sh` has painted them into `media/moth-*.webp`: painting takes a phone a quarter of a
 * second, and it fell in the first fight below the stairs.
 */
export function* painting(size: number): Generator<undefined, THREE.DataTexture[]> {
  const data = new Uint8Array(size * size * 4),
    glow = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    // A place to rest: the caller decides how many rows it wants at a time.
    yield
    for (let x = 0; x < size; x++) {
      const u = x / size,
        v = y / size,
        o = (y * size + x) * 4
      const dust = soft(u * 60, v * 60) * 0.5 + soft(u * 160, v * 160) * 0.5
      const cloud = soft(u * 7 + 3, v * 7)
      let l = 0.34 + 0.2 * cloud + 0.22 * (dust - 0.5)
      // Bands follow the outer edge.
      const out = Math.hypot(u * 1.05, (v - 0.35) * 0.75) + 0.03 * soft(u * 12, v * 12)
      l *= 1 - 0.5 * Math.exp(-(((out - 0.72) / 0.03) ** 2)) - 0.34 * Math.exp(-(((out - 0.52) / 0.018) ** 2))
      l *= 1 + 0.5 * Math.exp(-(((out - 0.78) / 0.025) ** 2))
      const angle = Math.atan2(v - 0.12, u + 0.02)
      const vein = Math.abs(((angle * 5.2) % 1) - 0.5)
      l *= 1 - 0.5 * Math.exp(-((vein / 0.05) ** 2)) * Math.min(1, u * 5)
      let r = 158 * l,
        g = 118 * l,
        b = 86 * l
      const eye = Math.hypot(u - 0.56, (v - 0.4) * 0.9)
      if (eye < 0.115) {
        const ring = eye / 0.115
        const c = ring > 0.82 ? [24, 14, 10] : ring > 0.6 ? [205, 104, 34] : ring > 0.34 ? [20, 10, 12] : [150, 24, 14]
        ;[r, g, b] = c.map((k) => k * (0.75 + 0.5 * dust))
        if (ring < 0.34) glow[o] = 235 * (1 - ring)
        if (ring < 0.34) glow[o + 1] = 40 * (1 - ring)
      }
      data[o] = r
      data[o + 1] = g
      data[o + 2] = b
      const lead = 0.05 + 0.05 * Math.sin(u * 3),
        tail = 0.62 + 0.3 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.62) - 0.42 * Math.max(0, u - 0.62)
      const rag = 0.05 * soft(u * 26, 4) + 0.045 * soft(u * 70, 9)
      const tears = soft(u * 9 + 11, v * 5) > 0.83 && v > 0.5 ? 1 : 0
      data[o + 3] = v > lead * (1 - u) && v < tail - rag && u < 0.985 - 0.05 * soft(v * 22, 1) && !tears ? 255 : 0
      glow[o + 3] = 255
    }
  }
  const make = (d: Uint8Array) => {
    const t = new THREE.DataTexture(d, size, size, THREE.RGBAFormat)
    t.colorSpace = THREE.SRGBColorSpace
    t.generateMipmaps = true
    t.minFilter = THREE.LinearMipmapLinearFilter
    t.magFilter = THREE.LinearFilter
    t.anisotropy = 4
    t.needsUpdate = true
    return t
  }
  return [make(data), make(glow)]
}

/** Four hinged membranes per moth: fore and hind wing on both sides. */
export class MothWings {
  readonly mesh: THREE.InstancedMesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
  readonly maps: THREE.Texture[] = []
  private painted = false

  constructor() {
    // Span along +Z, chord along -Y, cambered so light rolls over it.
    const g = new THREE.PlaneGeometry(1, 1, 12, 8)
    const a = g.getAttribute('position'),
      uv = g.getAttribute('uv')
    for (let i = 0; i < a.count; i++) {
      const u = uv.getX(i),
        v = 1 - uv.getY(i)
      uv.setXY(i, u, v)
      a.setXYZ(
        i,
        -0.16 * Math.sin(u * Math.PI * 0.8) + 0.07 * Math.sin(v * Math.PI) - 0.1 * v * v,
        0.08 + 0.1 * Math.sin(u * 2.4) - v * 0.95,
        u,
      )
    }
    g.computeVertexNormals()
    const material = new THREE.MeshStandardMaterial({
      roughness: 0.94,
      metalness: 0,
      side: THREE.DoubleSide,
      alphaTest: 0.5,
    })
    material.emissive.set(0xffffff)
    material.emissiveIntensity = 1.6
    // Mirrored wings swap their winding, so light the side that faces the viewer.
    // Thin membranes also let some light through.
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <normal_fragment_maps>', 'if (dot(normal, vViewPosition) < 0.) normal = -normal;')
        .replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.2, .15, .12);',
        )
    }
    this.mesh = new THREE.InstancedMesh(g, material, CAPACITY)
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(CAPACITY * 3).fill(1), 3)
    this.mesh.name = 'Moth wings'
    this.mesh.frustumCulled = false
    this.mesh.castShadow = this.mesh.receiveShadow = true
    this.mesh.count = 0
    this.mesh.visible = false
  }

  /** Fetch the painted wings. Without the files they are painted here, a few milliseconds at a time. */
  async paint(size: number) {
    if (this.painted) return
    try {
      const loader = new THREE.ImageBitmapLoader().setOptions({
        premultiplyAlpha: 'none',
        colorSpaceConversion: 'none',
        ...(size < 256 && { resizeWidth: size, resizeHeight: size, resizeQuality: 'medium' }),
      })
      const pictures = await Promise.all(
        ['moth-scales.webp', 'moth-glow.webp'].map((file) => loader.loadAsync(mediaFile(file))),
      )
      return this.wear(
        pictures.map((picture) => {
          const map = new THREE.Texture(picture)
          // The bitmap already lies the way the painted rows did.
          map.flipY = false
          map.colorSpace = THREE.SRGBColorSpace
          map.anisotropy = 4
          map.needsUpdate = true
          return map
        }),
      )
    } catch {
      // Paint them instead.
    }
    const work = painting(size)
    for (let end = performance.now() + 3; ; ) {
      const row = work.next()
      if (row.done) return this.wear(row.value)
      if (performance.now() < end) continue
      await new Promise((next) => setTimeout(next, 4))
      end = performance.now() + 3
    }
  }
  private wear(maps: THREE.Texture[]) {
    if (this.painted) return
    this.painted = true
    this.maps.push(...maps)
    this.mesh.material.map = maps[0]!
    this.mesh.material.emissiveMap = maps[1]!
    this.mesh.material.needsUpdate = true
    // Its own depth material, so the torn edge of its shadow can be built ahead as well.
    const { material } = this.mesh
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      map: maps[0]!,
      alphaTest: material.alphaTest,
      side: material.side,
    })
  }

  begin() {
    this.mesh.count = 0
  }

  private wing(
    turns: Float32Array,
    points: Float32Array,
    rest: Float32Array,
    size: number,
    side: number,
    hind: boolean,
    yaw: number,
    roll: number,
    limp: number,
    tint: number,
  ) {
    const { mesh } = this
    if (mesh.count >= CAPACITY) return
    if (!this.painted) {
      const work = painting(128)
      let row = work.next()
      while (!row.done) row = work.next()
      this.wear(row.value)
    }
    // Hinge between the shoulder blades, in the ribcage's own frame.
    spin(turns, 12, -0.07, rest[13] - rest[10] - (hind ? 0.12 : 0.03), side * 0.035, f3, 0)
    p.set(points[9] + f3[0] * size, points[10] + f3[1] * size, points[11] + f3[2] * size)
    q.set(turns[12], turns[13], turns[14], turns[15])
    turn.setFromEuler(euler.set(roll * side, yaw * side, 0, 'YXZ'))
    q.multiply(turn)
    if (limp > 0) {
      // A dead wing sinks flat: its span keeps the direction it had, level with the ground.
      out.set(0, 0, side).applyQuaternion(q)
      const spread = Math.atan2(out.x, out.z) + (hind ? 0.5 : 0) * side
      flat.setFromEuler(euler.set(0, spread + (side < 0 ? Math.PI : 0), Math.PI / 2 - 0.06, 'YXZ'))
      q.slerp(flat, limp)
      p.y += ((hind ? 0.035 : 0.06) * size - p.y) * limp
    }
    const span = size * (hind ? 0.5 : 0.74)
    s.set(size * 0.42, size * (hind ? 0.54 : 0.5), span * side)
    mesh.setMatrixAt(mesh.count, m.compose(p, q, s))
    mesh.setColorAt(mesh.count, colour.setScalar(tint))
    mesh.count++
  }

  /** Beat, glide or fold. `open` runs from a cloak to full span. */
  live(
    turns: Float32Array,
    points: Float32Array,
    rest: Float32Array,
    size: number,
    clock: number,
    open: number,
    dive: number,
    flash: number,
  ) {
    const beat = clock * (dive ? 5 : 11)
    const reach = open * (dive ? 0.35 : 1)
    for (const side of [-1, 1])
      for (const hind of [false, true]) {
        const phase = beat - (hind ? 0.7 : 0)
        // Fast on the way down, slower on the way back.
        const flap = Math.sin(phase + 0.35 * Math.sin(phase))
        const fold = (1 - open) * 1.05
        this.wing(
          turns,
          points,
          rest,
          size,
          side,
          hind,
          -(0.32 + fold) + flap * 0.62 * reach,
          (hind ? 0.42 : -0.28) * open + 0.5 * (1 - open) + flap * 0.12 * reach,
          0,
          1 - flash * 0.3,
        )
      }
  }

  dead(
    turns: Float32Array,
    points: Float32Array,
    rest: Float32Array,
    size: number,
    age: number,
    dissolve: number,
    char: number,
  ) {
    const limp = Math.min(1, Math.max(0, age - 0.25) * 1.5)
    const left = 1 - dissolve
    if (left <= 0.02) return
    for (const side of [-1, 1])
      for (const hind of [false, true])
        this.wing(
          turns,
          points,
          rest,
          size * (0.5 + 0.5 * left),
          side,
          hind,
          -0.32 - 0.5 * limp + Math.sin(age * 17 + side) * 0.3 * (1 - limp),
          (hind ? 0.42 : -0.28) + side * 0.12 * limp,
          limp * limp,
          (1 - char * 0.85) * (0.4 + 0.6 * left),
        )
  }

  flush() {
    const { mesh } = this
    mesh.visible = mesh.count > 0
    if (!mesh.count) return
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
  dispose() {
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
    this.mesh.customDepthMaterial?.dispose()
    for (const t of this.maps) t.dispose()
    this.mesh.dispose()
  }
}
