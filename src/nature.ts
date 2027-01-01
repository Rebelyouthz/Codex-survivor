import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { mediaFile } from './media.ts'
import { matte } from './shading.ts'
import { cloudBand, grassWind } from './wind.ts'

/**
 * Stone, bark and boughs. The shapes are hewn in code and wear photographed material (scripts/materials.py).
 * A detail map only says how much lighter or warmer a spot is than the rest, so one stone serves every place.
 */
export type Material = 'rock' | 'bark' | 'soil' | 'gravel' | 'slab' | 'sand' | 'snow'

/** The mean of every detail map. */
export const EVEN = 0.77

const maps = new Map<Material, THREE.Texture>()

/** One map for the whole game. It is even grey until the picture has arrived, so nothing waits for it. */
export function detail(name: Material): THREE.Texture {
  let map = maps.get(name)
  if (map) return map
  const grey = Math.round(EVEN * 255)
  map = new THREE.DataTexture(new Uint8Array([grey, grey, grey, 255]), 1, 1)
  map.name = 'detail-' + name
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.userData.shared = true
  map.needsUpdate = true
  maps.set(name, map)
  if (typeof createImageBitmap === 'function' && typeof document !== 'undefined')
    void arrive('detail-' + name + '.webp', map)
  return map
}

async function arrive(file: string, map: THREE.Texture) {
  try {
    const answer = await fetch(mediaFile(file))
    if (!answer.ok) return
    const picture = await createImageBitmap(await answer.blob(), {
      colorSpaceConversion: 'none',
      premultiplyAlpha: 'none',
    })
    // Another size needs another store on the card, so let the grey one go first.
    map.dispose()
    map.source = new THREE.Source(picture)
    ;(map as THREE.Texture & { isDataTexture?: boolean }).isDataTexture = false
    map.needsUpdate = true
  } catch {
    // Plain stone is still stone.
  }
}

/** What has settled on everything here that faces up: moss, snow or sand. Set by the place, worn by all of it. */
export const settled = {
  tint: { value: new THREE.Color(0x5d7042) },
  cover: { value: 0 },
  living: true,
  leaves: undefined as number[] | undefined,
}

export type Dress = {
  map: Material
  /** Metres that one picture covers. */
  span: number
  /** False for what is swept clean or moves about. */
  settles?: boolean
  relief?: number
  /** How strongly the grain shows, 0 to 1. */
  grain?: number
  /** Measured on the thing itself, for what moves, turns and is carried. */
  own?: boolean
}

/**
 * Lay a detail map over a surface from the outside, whatever its shape: one look at the picture along the axis the
 * surface faces most, a second only where it turns (after Inigo Quilez's biplanar mapping), and the relief from the
 * same looks.
 * What faces up gathers moss, snow or sand. Call it after `cutAway`, which it wraps.
 */
export function weathered<T extends THREE.Material>(material: T, dress: Dress): T {
  const before = material.onBeforeCompile
  const cut = before !== THREE.Material.prototype.onBeforeCompile
  const uniforms = {
    detailMap: { value: detail(dress.map) },
    detailSpan: { value: 1 / dress.span },
    capTint: settled.tint,
    capCover: dress.settles === false ? { value: 0 } : settled.cover,
    relief: { value: dress.relief ?? 1 },
    grain: { value: dress.grain ?? 1 },
  }
  material.customProgramCacheKey = () => 'weathered' + (dress.own ? 'own' : '') + (cut ? before.toString() : '')
  material.onBeforeCompile = (shader, renderer) => {
    if (cut) before.call(material, shader, renderer)
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader =
      'varying vec3 dressAt;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        {
          vec4 at = vec4(transformed, 1.0);
          ${
            dress.own
              ? 'dressAt = at.xyz;'
              : `#ifdef USE_INSTANCING
            at = instanceMatrix * at;
          #endif
          dressAt = (modelMatrix * at).xyz;`
          }
        }`,
      )
    shader.fragmentShader =
      `varying vec3 dressAt;
      uniform sampler2D detailMap;
      uniform float detailSpan, capCover, relief, grain;
      uniform vec3 capTint;
      vec3 dressed(vec3 p, vec3 n) {
        vec3 dx = dFdx(p), dy = dFdy(p);
        n = abs(n);
        // A tie on a bevel (or at the corner of a cube) must still
        // select two distinct planes. The former min/max test could
        // derive a negative third index on the exact diagonal.
        ivec3 major = (n.x >= n.y && n.x >= n.z) ? ivec3(0, 1, 2) : (n.y >= n.z) ? ivec3(1, 2, 0) : ivec3(2, 0, 1);
        vec2 u = vec2(p[major.y], p[major.z]), ux = vec2(dx[major.y], dx[major.z]), uy = vec2(dy[major.y], dy[major.z]);
        vec3 seen = textureGrad(detailMap, u, ux, uy).rgb;
        // Only where the surface turns from one side to the next does it take a second look.
        ivec3 median = n[major.y] >= n[major.z] ? major.yzx : major.zxy;
        float share = clamp((n[median.x] - 0.52) / 0.187, 0.0, 1.0) * 0.5;
        if (share > 0.0) {
          u = vec2(p[median.y], p[median.z]);
          ux = vec2(dx[median.y], dx[median.z]);
          uy = vec2(dy[median.y], dy[median.z]);
          seen = mix(seen, textureGrad(detailMap, u, ux, uy).rgb, share);
        }
        return seen;
      }\n` +
      shader.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        float creviceLight;
        {
          vec3 up = inverseTransformDirection(normal, viewMatrix);
          vec3 grit = dressed(dressAt * detailSpan, ${
            dress.own ? 'normalize(cross(dFdx(dressAt), dFdy(dressAt)))' : 'up'
          }) / ${EVEN.toFixed(3)};
          float height = grit.g;
          diffuseColor.rgb *= mix(vec3(1.0), grit * grit, 0.86 * grain);
          // The same look, felt: lean the normal along the slope of the grain.
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
          vec3 rx = cross(sy, normal), ry = cross(normal, sx);
          float area = dot(sx, rx);
          // Keep the entire slope tangent to the facet. A smooth vector
          // limit avoids a checkerboard of clipped X/Y components at
          // grazing angles and the 2x2 derivative steps in close shots.
          vec3 slope = (dFdx(height) * rx + dFdy(height) * ry) * (.023 * relief);
          float divisor = max(1.e-10, area * area + 5.76 * dot(slope, slope));
          normal = normalize(normal - slope * (sign(area) * inversesqrt(divisor)));
          // Only the sky is occluded. Sunlight can still reach a crack.
          creviceLight = 1. - .32 * grain * smoothstep(.015,.22,1. - height);
          #ifndef MATTE
            roughnessFactor = clamp(roughnessFactor + (1.-height)*.34, .18, 1.);
          #endif
          // In patches, thicker where the stone holds water and torn by its grain.
          if (capCover > 0.) {
            float patches = sin(dressAt.x * 1.9 + sin(dressAt.z * 1.3)) * sin(dressAt.z * 2.3 - dressAt.x * 0.7 + dressAt.y);
            float cap = capCover * smoothstep(0.5, 0.92, up.y + (height - 1.0) * 0.9 + patches * 0.17 - 0.06);
            diffuseColor.rgb = mix(diffuseColor.rgb, capTint * (0.42 + 0.58 * height), cap);
          }
        }`,
      ).replace(
        '#include <lights_fragment_end>',
        '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse *= creviceLight;',
      )
  }
  return material
}

/** Even noise in space, the same for the same seed. */
function grain(seed: number) {
  const hash = (x: number, y: number, z: number) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1274126177)
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296
  }
  return (x: number, y: number, z: number) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      k = Math.floor(z)
    let u = x - i,
      v = y - j,
      w = z - k
    u = u * u * (3 - 2 * u)
    v = v * v * (3 - 2 * v)
    w = w * w * (3 - 2 * w)
    const row = (b: number, c: number) => {
      const near = hash(i, j + b, k + c)
      return near + (hash(i + 1, j + b, k + c) - near) * u
    }
    const low = row(0, 0) + (row(1, 0) - row(0, 0)) * v,
      high = row(0, 1) + (row(1, 1) - row(0, 1)) * v
    return (low + (high - low) * w) * 2 - 1
  }
}

type Hewn = {
  /** Flat faces struck off: many for a field boulder, few for a dressed upright. */
  cuts?: number
  /** How deep they go, as a part of the stone. */
  bite?: number
  /** 0 keeps the block square, 1 makes it round. */
  round?: number
  /** Corners along its longest side. */
  steps?: number
}

/** The six sides of a box share their edges. On its own grid a corner is a number; the general tool writes a text for each. */
function weld(box: THREE.BufferGeometry, nx: number, ny: number, nz: number) {
  const from = box.getAttribute('position').array,
    faces = box.index!.array
  const seats = new Int32Array((nx + 1) * (ny + 1) * (nz + 1)).fill(-1)
  const position: number[] = [],
    index = new Uint16Array(faces.length)
  let count = 0
  // Numbered in the order the faces name them, as the general tool does.
  for (let i = 0; i < faces.length; i++) {
    const o = faces[i]! * 3
    const x = from[o]!,
      y = from[o + 1]!,
      z = from[o + 2]!
    const seat =
      (Math.round((x + 0.5) * nx) * (ny + 1) + Math.round((y + 0.5) * ny)) * (nz + 1) + Math.round((z + 0.5) * nz)
    if (seats[seat]! < 0) {
      seats[seat] = count++
      position.push(x, y, z)
    }
    index[i] = seats[seat]!
  }
  const out = new THREE.BufferGeometry()
  out.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  out.setIndex(new THREE.BufferAttribute(index, 1))
  return out
}

/**
 * A stone of w × h × d metres about its own middle. It starts as a block, has its faces struck flat by a few
 * planes and is then worn by weather. Corners, hollows and the foot are darker, as light would leave them.
 */
export function hewnStone(seed: number, w: number, h: number, d: number, shape: Hewn = {}) {
  const { cuts = 9, bite = 0.2, round = 0.55, steps = 9 } = shape
  let state = (seed * 7919 + 17) >>> 0
  const random = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
  for (let i = 0; i < 4; i++) random()
  const longest = Math.max(w, h, d)
  const least = Math.min(4, steps - 1)
  const segments = (length: number) => Math.max(least, Math.round((steps * length) / longest))
  let block: THREE.BufferGeometry = new THREE.BoxGeometry(1, 1, 1, segments(w), segments(h), segments(d))
  block.deleteAttribute('uv')
  block.deleteAttribute('normal')
  block = weld(block, segments(w), segments(h), segments(d))
  const p = block.getAttribute('position') as THREE.BufferAttribute
  const planes = Array.from({ length: cuts }, () => {
    const y = random() * 1.5 - 0.55,
      a = random() * Math.PI * 2,
      r = Math.sqrt(Math.max(0.05, 1 - Math.min(1, y * y)))
    const n = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).normalize()
    // How far the untouched block reaches that way, less the bite.
    const reach = (Math.abs(n.x) + Math.abs(n.y) + Math.abs(n.z)) * 0.5 * (1 - 0.32 * round)
    return { n, at: reach * (1 - bite * (0.35 + random())) }
  })
  const noise = grain(seed)
  const v = new THREE.Vector3(),
    ball = new THREE.Vector3()
  const hollow = new Float32Array(p.count)
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    ball.copy(v).normalize().multiplyScalar(0.56)
    v.lerp(ball, round * 0.78)
    for (const { n, at } of planes) {
      const over = v.dot(n) - at
      if (over > 0) v.addScaledVector(n, -over * 0.93)
    }
    // From here on in metres, so a tall stone is not worn into long threads.
    const x = v.x * w,
      y = v.y * h,
      z = v.z * d
    const broad = noise(x * 0.9 + 7, y * 0.7, z * 0.9),
      fine = noise(x * 2.7, y * 2.2 + 3, z * 2.7),
      crack = 1 - Math.abs(noise(x * 1.5 + 31, y * 1.1, z * 1.5 - 9))
    const wear = broad * 0.075 + fine * 0.032 - crack ** 8 * 0.07
    const size = Math.min(w, h, d)
    const push = 1 + (wear * Math.min(1.1, 0.35 + size * 0.6)) / Math.max(0.25, Math.min(w, d) * 0.5)
    hollow[i] = broad * 0.4 + fine * 0.5 - crack ** 8 * 1.5
    p.setXYZ(i, x * push, y * (1 + wear * 0.35), z * push)
  }
  block.computeVertexNormals()
  const n = block.getAttribute('normal')
  const colors = new Float32Array(p.count * 3)
  const tone = 0.9 + random() * 0.2,
    warm = (random() - 0.5) * 0.08
  for (let i = 0; i < p.count; i++) {
    const foot = THREE.MathUtils.smoothstep(p.getY(i) + h / 2, -0.05, Math.min(1.3, h * 0.75))
    const shade = tone * (0.52 + 0.48 * foot) * (0.95 + hollow[i]! * 0.16) * (0.93 + 0.12 * n.getY(i))
    colors[i * 3] = shade * (1 + warm)
    colors[i * 3 + 1] = shade
    colors[i * 3 + 2] = shade * (1 - warm)
  }
  block.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return block
}

/** The same stone in a unit box, for things that scale it themselves. */
export function unitStone(seed: number, w: number, h: number, d: number, shape?: Hewn) {
  return hewnStone(seed, w, h, d, shape).scale(1 / w, 1 / h, 1 / d)
}

/** A drift the wind has laid: it rises slowly from the ground, crests off the middle and falls away. */
export function drift(rings = 4, sides = 13) {
  const at: number[] = [0, 0, 0],
    // It thins out toward the rim, so the ground it lies on shows through and there is no edge.
    fade: number[] = [1, 1, 1, 1],
    faces: number[] = []
  const height = (x: number, z: number) => {
    const r2 = x * x + z * z
    const body = Math.max(0, 1 - r2) ** 2
    const lee = THREE.MathUtils.smoothstep(z, -0.75, 0.5) * (1 - THREE.MathUtils.smoothstep(z, 0.12 + x * 0.2, 0.62))
    return body * (0.34 + 0.95 * lee) + 0.05 * Math.sin(x * 7 + z * 3) * body
  }
  at[1] = height(0, 0)
  for (let j = 1; j <= rings; j++)
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2,
        r = j / rings
      const edge = 1 + 0.12 * Math.sin(a * 3 + 1) * r
      const x = Math.cos(a) * r,
        z = Math.sin(a) * r
      at.push(x * edge, j === rings ? 0.004 : height(x, z) + 0.004, z * edge)
      fade.push(1, 1, 1, 0.86 * Math.min(1, (1 - r) * 1.6) ** 1.4)
      const o = 1 + (j - 1) * sides,
        n = (i + 1) % sides
      if (j === 1) faces.push(0, o + n, o + i)
      else faces.push(o - sides + i, o - sides + n, o + n, o - sides + i, o + n, o + i)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(fade, 4))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
}

/** Something that flew or drove here once: ribs, torn plates, a wheel and an engine block, in a metre and a bit. */
export function wreck() {
  const parts: THREE.BufferGeometry[] = []
  const add = (g: THREE.BufferGeometry, shade: number, warm = 0) => {
    const flat = g.index ? g.toNonIndexed() : g
    flat.deleteAttribute('uv')
    const p = flat.getAttribute('position')
    const c = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) {
      // Rust climbs from the ground.
      const rust = THREE.MathUtils.clamp(
        warm + 0.5 - p.getY(i) * 0.7 + 0.25 * Math.sin(p.getX(i) * 9 + p.getZ(i) * 7),
        0,
        1,
      )
      const low = 0.55 + 0.45 * THREE.MathUtils.smoothstep(p.getY(i), 0, 0.5)
      c[i * 3] = low * shade * (1 + 0.35 * rust)
      c[i * 3 + 1] = low * shade * (1 - 0.3 * rust)
      c[i * 3 + 2] = low * shade * (1 - 0.55 * rust)
    }
    flat.setAttribute('color', new THREE.BufferAttribute(c, 3))
    parts.push(flat)
  }
  const plate = (w: number, h: number, curl: number) => {
    const g = new THREE.BoxGeometry(w, h, 0.035, 5, 3, 1)
    const p = g.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i)
      const torn = y > h * 0.4 ? 0.07 * Math.sin(x * 23) : 0
      p.setXYZ(i, x, y + torn, p.getZ(i) + curl * x * x + 0.05 * Math.sin(y * 9 + x * 4))
    }
    g.computeVertexNormals()
    return g
  }
  add(new THREE.BoxGeometry(0.62, 0.36, 0.46, 2, 2, 2).rotateY(0.3).rotateZ(0.08).translate(0.02, 0.2, 0), 0.5, 0.1)
  for (let i = 0; i < 3; i++)
    add(
      new THREE.CylinderGeometry(0.075, 0.075, 0.16, 9)
        .rotateZ(0.1)
        .translate(-0.17 + i * 0.19, 0.44, -0.02 - i * 0.05),
      0.86,
    )
  add(plate(1.15, 0.62, -0.42).rotateX(-0.62).rotateY(0.22).translate(0.02, 0.36, 0.42), 1.02, -0.15)
  add(plate(0.8, 0.5, 0.5).rotateX(0.75).rotateY(-0.5).translate(-0.34, 0.27, -0.42), 0.88, 0.2)
  add(new THREE.TorusGeometry(0.27, 0.085, 7, 16).rotateX(1.24).rotateY(0.4).translate(0.66, 0.16, -0.24), 0.28, -0.4)
  add(new THREE.CylinderGeometry(0.12, 0.12, 0.09, 9).rotateX(-0.33).rotateY(0.4).translate(0.66, 0.15, -0.24), 0.8)
  for (let i = 0; i < 3; i++)
    add(
      new THREE.TorusGeometry(0.46 - i * 0.05, 0.026, 5, 12, Math.PI * 0.72)
        .rotateY(1.2 + i * 0.12)
        .translate(-0.5 + i * 0.27, 0.05, 0.06 - i * 0.03),
      0.75,
      0.25,
    )
  add(new THREE.CylinderGeometry(0.03, 0.035, 1.05, 6).rotateZ(1.18).rotateY(0.7).translate(0.24, 0.5, 0.12), 0.7, 0.3)
  return mergeGeometries(parts)!
}

/** A leaning pillar of dark stone that narrows to a broken head, for places where nothing grows. A metre high. */
export function spire(seed: number) {
  const g = hewnStone(seed, 0.42, 1, 0.38, { round: 0.4, cuts: 12, bite: 0.2, steps: 9 })
  const p = g.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const up = Math.max(0, p.getY(i) + 0.5)
    const slim = 1.18 - 0.82 * up ** 1.4
    p.setXYZ(i, p.getX(i) * slim + 0.06 * up * up, p.getY(i), p.getZ(i) * slim)
  }
  g.computeVertexNormals()
  return g
}

/** A tree that died where it stood: a bare trunk and limbs that fork once. It fills the space of a spruce. */
export function deadTree() {
  const at: number[] = [],
    uv: number[] = [],
    faces: number[] = []
  const limb = (from: THREE.Vector3, to: THREE.Vector3, r0: number, r1: number, sides: number, sag: number) => {
    const axis = to.clone().sub(from),
      side = new THREE.Vector3(axis.z, 0, -axis.x)
    if (side.lengthSq() < 1e-4) side.set(1, 0, 0)
    side.normalize()
    const other = axis.clone().cross(side).normalize()
    const rings = 4,
      first = at.length / 3,
      point = new THREE.Vector3()
    for (let j = 0; j <= rings; j++) {
      const t = j / rings,
        r = r0 + (r1 - r0) * t
      point.copy(from).addScaledVector(axis, t)
      point.y += sag * Math.sin(t * Math.PI)
      point.x += 0.06 * axis.length() * Math.sin(t * 7 + from.y * 9)
      for (let k = 0; k <= sides; k++) {
        const a = (k / sides) * Math.PI * 2
        at.push(
          point.x + (side.x * Math.cos(a) + other.x * Math.sin(a)) * r,
          point.y + (side.y * Math.cos(a) + other.y * Math.sin(a)) * r,
          point.z + (side.z * Math.cos(a) + other.z * Math.sin(a)) * r,
        )
        uv.push((k / sides) * 1.5, t * axis.length() * 1.4)
      }
    }
    for (let j = 0; j < rings; j++)
      for (let k = 0; k < sides; k++) {
        const o = first + j * (sides + 1) + k
        faces.push(o, o + 1, o + sides + 1, o + 1, o + sides + 2, o + sides + 1)
      }
  }
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
  limb(v(0, 0, 0), v(0.1, 1.7, 0.05), 0.24, 0.14, 7, 0)
  limb(v(0.1, 1.66, 0.05), v(-0.12, 3.2, -0.1), 0.14, 0.035, 6, 0)
  for (const [y, a, long, rise, r] of [
    [0.95, 0.4, 1.05, 0.75, 0.085],
    [1.25, 2.7, 1.2, 0.95, 0.09],
    [1.6, 4.5, 1.0, 0.9, 0.075],
    [1.95, 1.4, 0.85, 0.8, 0.06],
    [2.3, 3.5, 0.6, 0.62, 0.045],
  ] as const) {
    const c = Math.cos(a),
      s = Math.sin(a)
    const root = v(0.08 * (y / 1.7), y, 0.04),
      tip = v(c * long, y + rise, s * long),
      fork = root.clone().lerp(tip, 0.55)
    limb(root, tip, r, 0.012, 5, 0.09)
    limb(fork, v(c * long * 0.9 - s * 0.42, y + rise * 0.62, s * long * 0.9 + c * 0.42), r * 0.5, 0.01, 4, 0.05)
    limb(fork, v(c * long * 0.72 + s * 0.34, y + rise * 1.1, s * long * 0.72 - c * 0.34), r * 0.45, 0.01, 4, -0.04)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
}

/** A trunk with a flare at the root, a bend and a few stubs where boughs have died. One metre high. */
export function trunk(stubs = true) {
  const at: number[] = [],
    uv: number[] = [],
    faces: number[] = []
  const rings = [
    [0, 0.36],
    [0.05, 0.24],
    [0.2, 0.19],
    [0.55, 0.135],
    [1, 0.045],
  ] as const
  const sides = 8
  for (const [y, r] of rings)
    for (let s = 0; s <= sides; s++) {
      const a = (s / sides) * Math.PI * 2
      const root = y < 0.03 ? 1 + 0.3 * Math.sin(a * 3 + 0.6) : 1
      at.push(Math.cos(a) * r * root + 0.03 * Math.sin(y * 4), y - 0.5, Math.sin(a) * r * root)
      uv.push((s / sides) * 2, y * 5)
    }
  for (let j = 0; j < rings.length - 1; j++)
    for (let s = 0; s < sides; s++) {
      const a = j * (sides + 1) + s,
        b = a + sides + 1
      faces.push(a, b, a + 1, b, b + 1, a + 1)
    }
  if (stubs)
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4 + 0.5,
        y = 0.2 + i * 0.055 - 0.5,
        o = at.length / 3
      const c = Math.cos(a),
        s = Math.sin(a),
        r = 0.42 + (i % 3) * 0.1
      at.push(c * 0.1 - s * 0.028, y, s * 0.1 + c * 0.028, c * 0.1 + s * 0.028, y, s * 0.1 - c * 0.028)
      at.push(c * 0.1, y + 0.02, s * 0.1, c * r, y + 0.015 - i * 0.004, s * r)
      uv.push(0, 0, 0.3, 0, 0.15, 0.2, 0.15, 1)
      faces.push(o, o + 3, o + 1, o + 1, o + 3, o + 2, o + 2, o + 3, o)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
}

/**
 * One whorl of a spruce: photographed boughs on bent, roof-shaped cards that reach out and droop, in two rows so
 * that no ground shows through. It fills the same ball as the crown did before, so sight, felling and swaying are
 * measured as ever.
 */
export function whorl(boughs = 8, seed = 3) {
  const at: number[] = [],
    uv: number[] = [],
    tint: number[] = [],
    normal: number[] = [],
    faces: number[] = []
  let state = seed
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647
  const joints = 3
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < boughs; i++) {
      const a = ((i + row * 0.5 + (random() - 0.5) * 0.35) / boughs) * Math.PI * 2
      const c = Math.cos(a),
        s = Math.sin(a)
      const long = (row ? 0.82 : 1.1) * (0.88 + random() * 0.24)
      const top = row ? 0.86 : 0.4,
        drop = (row ? 0.72 : 0.86) * (0.88 + random() * 0.3)
      const half = long * 0.36,
        roll = (random() - 0.5) * 0.3
      const first = at.length / 3
      for (let j = 0; j <= joints; j++) {
        const t = j / joints
        const out = long * t * (1 - 0.1 * t),
          y = top - drop * t ** 1.35 + 0.1 * Math.sin(t * 3)
        for (const side of [-1, 0, 1]) {
          const x = c * out - s * side * half,
            z = s * out + c * side * half
          at.push(x, y - Math.abs(side) * (0.15 + 0.06 * t) + side * roll * half, z)
          // The picture is laid the wide way toward the trunk, its tip outward.
          uv.push(0.5 + side * 0.5, 0.985 - 0.97 * t)
          // Lit as one soft mass and not card by card: outward, and mostly up.
          const nx = c * out * 0.9 - s * side * 0.5,
            nz = s * out * 0.9 + c * side * 0.5,
            ny = 0.55 + y * 0.25
          const l = Math.hypot(nx, ny, nz)
          normal.push(nx / l, ny / l, nz / l)
          const light = (0.3 + 0.95 * t) * (row ? 1.12 : 0.92)
          tint.push(light * 0.96, light, light * 0.9)
        }
      }
      for (let j = 0; j < joints; j++)
        for (let k = 0; k < 2; k++) {
          const o = first + j * 3 + k
          faces.push(o, o + 1, o + 3, o + 1, o + 4, o + 3)
        }
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3))
  g.setIndex(faces)
  return g
}

let twigs: THREE.Texture | undefined
/** The bough every spruce wears. Until it has come the cards are drawn whole, dark and out of the way. */
function boughPicture() {
  if (twigs) return twigs
  twigs = new THREE.DataTexture(new Uint8Array([90, 100, 80, 255]), 1, 1)
  twigs.name = 'bough'
  twigs.colorSpace = THREE.SRGBColorSpace
  twigs.magFilter = THREE.LinearFilter
  twigs.minFilter = THREE.LinearMipmapLinearFilter
  twigs.generateMipmaps = true
  twigs.userData.shared = true
  twigs.needsUpdate = true
  if (typeof createImageBitmap === 'function' && typeof document !== 'undefined') void arrive('bough.webp', twigs)
  return twigs
}

/** What every crown is made of. Give it to `cutAway` and then to `needles`. */
export function crownMaterial() {
  return matte(
    new THREE.MeshStandardMaterial({
      map: boughPicture(),
      alphaTest: 0.42,
      roughness: 1,
      vertexColors: true,
      side: THREE.DoubleSide,
    }),
  )
}

/** Seconds of wind, for everything that stirs. */
/** A meadow flower seen from above: five petals that rise from a dark heart. */
export function blossom() {
  const at: number[] = [],
    tones: number[] = []
  const put = (r: number, y: number, a: number, tone: number, gold = false) => {
    at.push(Math.cos(a) * r, y, Math.sin(a) * r)
    tones.push(gold ? 0.9 : tone, gold ? 0.62 : tone, gold ? 0.2 : tone)
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    for (const side of [-1, 1]) {
      put(0.12, 0, a, 0.5, true)
      if (side > 0) put(0.95, 0.5, a + 0.42, 1)
      put(1.35, 0.42, a, 0.82)
      if (side < 0) put(0.95, 0.5, a - 0.42, 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(tones, 3))
  // They catch the light like a small dish, not like ten splinters.
  const up = at.map((v, i) => (i % 3 === 1 ? 1 : -v * 0.35))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(up, 3))
  g.normalizeNormals()
  return g
}

export const breeze = { value: 0 }

/** Spruce boughs: they stir in the wind, and what has settled on the stones lies on them too. Wraps `cutAway`. */
export function needles<T extends THREE.Material>(material: T): T {
  const before = material.onBeforeCompile
  material.customProgramCacheKey = () => 'needles' + before.toString()
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer)
    Object.assign(shader.uniforms, { breeze, capTint: settled.tint, capCover: settled.cover })
    shader.vertexShader =
      'uniform float breeze; varying float lies;\n' + cloudBand + grassWind +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        {
          vec2 stands = vec2(0.0);
          #ifdef USE_INSTANCING
            stands = instanceMatrix[3].xz;
          #endif
          vec2 tips = grassWind(stands, breeze, .41);
          float light = smoothstep(-1.28,1.63,cloudBand(stands,0.));
          // The texture runs from the stem (v=.985) out to the free needles.
          // Ease into the bend so anchored boughs stay attached when gusts pass.
          float tip = clamp((.985-uv.y)/.97,0.,1.);
          float bend = tip*tip;
          transformed.y += .27 * bend * tips.y;
          #ifdef USE_INSTANCING
            vec2 sway = tips * (.26*bend / max(.001,length(instanceMatrix[0].xz)));
            transformed.xz += vec2(dot(instanceMatrix[0].xz,sway),dot(instanceMatrix[2].xz,sway));
          #endif
          #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA) || defined(USE_INSTANCING_COLOR)
            vColor.rgb *= mix(vec3(.87,.91,.98),vec3(1.06,1.04,.99) + tip*vec3(.1,.065,.01),light);
          #endif
          lies = smoothstep(.3,1.05,color.g) * (.49+.5*tip);
        }`,
      )
    shader.fragmentShader =
      'uniform vec3 capTint; uniform float capCover; varying float lies;\n' +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
        // Only snow, which is pale, stays on a bough. Moss does not.
        diffuseColor.rgb = mix(diffuseColor.rgb, capTint, lies * capCover * smoothstep(0.4, 0.6, capTint.g));`,
        )
        // Small copies of a twig are mostly air. Lift them, or far trees would lose their boughs.
        .replace(
          '#include <alphatest_fragment>',
          `{
          vec2 texels = vec2(256.0, 512.0) * fwidth(vMapUv);
          diffuseColor.a *= 1.0 + 0.32 * max(0.0, log2(max(texels.x, texels.y)));
        }
        #include <alphatest_fragment>`,
        )
  }
  return material
}

/**
 * Trees that stand in the camera's view, and no others. Each keeps its place in full here; the card gets the
 * ones in sight, packed together. A shaken or falling tree writes through to both.
 */
export class Grove {
  private readonly where: Float32Array
  private readonly shades: Float32Array
  private readonly slots: Int32Array
  private shown = 0
  readonly mesh: THREE.InstancedMesh
  private readonly per: number
  constructor(mesh: THREE.InstancedMesh, per: number) {
    this.mesh = mesh
    this.per = per
    const count = mesh.count
    this.where = (mesh.instanceMatrix.array as Float32Array).slice(0, count * 16)
    this.shades = mesh.instanceColor
      ? (mesh.instanceColor.array as Float32Array).slice(0, count * 3)
      : new Float32Array(count * 3).fill(1)
    this.slots = new Int32Array(count).fill(-1)
    mesh.instanceColor ??= new THREE.InstancedBufferAttribute(new Float32Array(count * 3).fill(1), 3)
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage)
    mesh.frustumCulled = false
  }
  put(index: number, matrix: THREE.Matrix4) {
    matrix.toArray(this.where, index * 16)
    const slot = this.slots[index]!
    if (slot >= 0) matrix.toArray(this.mesh.instanceMatrix.array, slot * 16)
  }
  getMatrixAt(index: number, matrix: THREE.Matrix4) {
    return matrix.fromArray(this.where, index * 16)
  }
  /** Tell the card about what `put` changed. */
  settle() {
    const m = this.mesh.instanceMatrix
    m.clearUpdateRanges()
    m.addUpdateRange(0, this.shown * 16)
    m.needsUpdate = true
  }
  readonly window = (left: number, near: number, right: number, far: number) => {
    const { instanceMatrix: m, instanceColor: c } = this.mesh
    let n = 0
    const trees = this.slots.length / this.per
    for (let t = 0; t < trees; t++) {
      const first = t * this.per
      const x = this.where[first * 16 + 12]!,
        z = this.where[first * 16 + 14]!
      const seen = x >= left && x <= right && z >= near && z <= far
      for (let i = first; i < first + this.per; i++) {
        if (!seen) {
          this.slots[i] = -1
          continue
        }
        for (let j = 0; j < 16; j++) m.array[n * 16 + j] = this.where[i * 16 + j]!
        for (let j = 0; j < 3; j++) c!.array[n * 3 + j] = this.shades[i * 3 + j]!
        this.slots[i] = n++
      }
    }
    this.shown = this.mesh.count = n
    if (!n) return
    this.settle()
    c!.clearUpdateRanges()
    c!.addUpdateRange(0, n * 3)
    c!.needsUpdate = true
  }
}
