import * as THREE from 'three'
import type { Site } from './landmarks.ts'
import { inCut } from './tepePlan.ts'
import { matte } from './shading.ts'
import { drift as windDrift, unitStone, weathered } from './nature.ts'
import { grassStems } from './wind.ts'
import { isle, isleDressing } from './blakulla.ts'

/**
 * Low ground detail for the sites without a meadow: snow drifts and ice for
 * the station, dry steppe grass and limestone at Göbekli Tepe, glass in the
 * desert, glowing fungi in the Hollow Earth, rubble underground. Every layer
 * is one instanced draw that the ground window trims to the camera, so a site
 * gains depth without adding per-object draw calls. Everything stays below
 * knee height so foes, telegraphs and pickups keep reading clearly.
 */
export type Dressing = {
  meshes: THREE.InstancedMesh[]
  /** Adds the shared wind sway used by the meadow grass. */
  sway?: THREE.Material
}

type Random = () => number
type Height = (x: number, z: number) => number
type Place = { x: number; z: number; y: number; sx: number; sy: number; sz: number; yaw: number; tilt: number }

const tau = Math.PI * 2

// Keep the spawn ring, the station runway and its modules clear.
const STATION = [
  [-6, 12],
  [15, -14],
  [-24, -3],
  [-9, -27],
  [28, 12],
  [4, 30],
] as const
function blocked(site: Site, x: number, z: number) {
  if (Math.hypot(x, z) < 3.4) return true
  if (site === 'gobekli') return inCut(x,z,.6)
  if (site === 'antarctica') {
    if (x > -2.6 && x < 4.6 && z > -31.5 && z < 26) return true
    for (const [sx, sz] of STATION) if (Math.abs(x - sx) < 4.5 && Math.abs(z - sz) < 3.4) return true
  }
  return false
}

function point(random: Random, inner: number, outer: number) {
  const a = random() * tau
  const r = inner + Math.sqrt(random()) * (outer - inner)
  return [Math.cos(a) * r, Math.sin(a) * r] as const
}

/** Loose stone of any size, photographed rock on a small hewn shape. */
function rubbleStone(seed: number, flat = 0.75) {
  return unitStone(seed, 1, flat, 0.85, { round: 0.7, steps: 3 }).scale(2, 2, 2)
}
const looseRock = () =>
  weathered(matte(new THREE.MeshStandardMaterial({ roughness: 0.93, vertexColors: true })), { map: 'rock', span: 1.7 })

function layer(
  name: string,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  capacity: number,
  fill: (dummy: THREE.Object3D, color: THREE.Color, index: number) => boolean,
) {
  const mesh = new THREE.InstancedMesh(geometry, material, capacity)
  mesh.name = name
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3).fill(1), 3)
  const dummy = new THREE.Object3D()
  const color = new THREE.Color()
  let count = 0
  for (let i = 0; i < capacity * 4 && count < capacity; i++) {
    dummy.position.set(0, 0, 0)
    dummy.rotation.set(0, 0, 0)
    dummy.scale.set(1, 1, 1)
    if (!fill(dummy, color, i)) continue
    dummy.updateMatrix()
    mesh.setMatrixAt(count, dummy.matrix)
    mesh.setColorAt(count++, color)
  }
  mesh.count = count
  mesh.receiveShadow = true
  return mesh
}

/** Lambert surface whose per-instance colour also glows, for bioluminescence and glass glints. */
function glowing(strength: number, standard = false, facets = true) {
  const material = standard
    ? new THREE.MeshStandardMaterial({ roughness: 0.14, metalness: 0.12, flatShading: true })
    : new THREE.MeshLambertMaterial({ flatShading: facets })
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n#ifdef USE_INSTANCING_COLOR\ntotalEmissiveRadiance += vColor.rgb * ' +
        strength.toFixed(3) +
        ';\n#endif',
    )
  }
  material.customProgramCacheKey = () => 'glow' + strength + facets
  return material
}

function scatter(
  site: Site,
  random: Random,
  height: Height,
  inner: number,
  outer: number,
  size: (place: Place) => void,
): (dummy: THREE.Object3D) => Place | undefined {
  return (dummy) => {
    const [x, z] = point(random, inner, outer)
    if (blocked(site, x, z)) return
    const place = { x, z, y: height(x, z), sx: 1, sy: 1, sz: 1, yaw: random() * tau, tilt: 0 }
    size(place)
    dummy.position.set(place.x, place.y, place.z)
    dummy.rotation.set(place.tilt, place.yaw, 0, 'YXZ')
    dummy.scale.set(place.sx, place.sy, place.sz)
    return place
  }
}

/** Shards that grow in small clusters, the way frost or heat splits a crust. */
function clusters(
  site: Site,
  random: Random,
  height: Height,
  name: string,
  material: THREE.Material,
  capacity: number,
  size: [number, number],
  flat: number,
  tint: (color: THREE.Color, index: number) => void,
) {
  let left = 0,
    cx = 0,
    cz = 0
  return layer(name, new THREE.OctahedronGeometry(1, 0), material, capacity, (dummy, color, i) => {
    let x: number, z: number, s: number
    if (left <= 0) {
      ;[x, z] = point(random, 4.2, 43)
      if (blocked(site, x, z)) return false
      cx = x
      cz = z
      left = 2 + Math.floor(random() * 5)
      s = size[0] + random() ** 1.7 * (size[1] - size[0])
    } else {
      x = cx + (random() - 0.5) * 1.2
      z = cz + (random() - 0.5) * 1.2
      if (blocked(site, x, z)) return false
      s = size[0] * 0.6 + random() * (size[1] - size[0]) * 0.45
    }
    left--
    dummy.position.set(x, height(x, z) - s * 0.3, z)
    dummy.rotation.set((random() - 0.5) * 1.1, random() * tau, 0, 'YXZ')
    dummy.scale.set(s * flat, s * (1.3 + random() * 1.5), s * 0.5)
    tint(color, i)
    return true
  })
}

function iceShards(site: Site, random: Random, height: Height, shaft: boolean) {
  return clusters(
    site,
    random,
    height,
    'Ice shards',
    glowing(shaft ? 0.34 : 0.16, true),
    shaft ? 520 : 320,
    [0.14, shaft ? 0.62 : 0.4],
    0.55,
    (color, i) => color.setHex(i % 3 ? 0x9fe9ff : 0x6fc3e8).multiplyScalar(0.8 + random() * 0.35),
  )
}

function snowfield(site: Site, random: Random, height: Height): Dressing {
  // Drifts lie along the prevailing wind, long and low like real sastrugi.
  const drift = scatter(site, random, height, 3.8, 44, (p) => {
    const s = 0.3 + random() ** 1.8 * 0.95
    p.sx = s * (1.9 + random() * 1.1)
    p.sy = s * (0.38 + random() * 0.18)
    p.sz = s * (1.05 + random() * 0.5)
    p.yaw = 0.42 + (random() - 0.5) * 0.5
    p.y -= s * 0.08
  })
  // Darker than the crust: the lit crest meets the surrounding snow and the
  // flanks fall into blue shade, so a drift reads by its form, not its outline.
  const shade = new THREE.Color(0x8fb0c4)
  const snow = weathered(
    matte(new THREE.MeshStandardMaterial({ roughness: 0.9, vertexColors: true, transparent: true, depthWrite: false })),
    {
      map: 'snow',
      span: 5.3,
      settles: false,
    },
  )
  const drifts = layer('Snow drifts', windDrift(), snow, 380, (dummy, color) => {
    if (!drift(dummy)) return false
    color.setHex(0xa9c8da).lerp(shade, random() * 0.4)
    return true
  })
  drifts.renderOrder = -2
  return { meshes: [drifts, iceShards(site, random, height, false)] }
}

function steppe(site: Site, random: Random, height: Height): Dressing {
  // Same blade layout as the meadow, thinner and straw coloured.
  const grass = new THREE.BufferGeometry()
  const stalks: number[] = []
  const starts: number[] = []
  const hues: number[] = []
  for (let i = 0; i < 5; i++) {
    starts.push(stalks.length / 3)
    const a = i * 2.39
    const x = Math.sin(a),
      z = Math.cos(a)
    const reach = 0.12 + random() * 0.22
    stalks.push(x * 0.06 - z * 0.04, 0, z * 0.06 + x * 0.04, x * 0.06 + z * 0.04, 0, z * 0.06 - x * 0.04)
    stalks.push(x * reach, 0.26 + random() * 0.32, z * reach)
    hues.push(0.45, 0.42, 0.36, 0.45, 0.42, 0.36, 1, 1, 0.92)
  }
  grass.setAttribute('position', new THREE.Float32BufferAttribute(stalks, 3))
  grass.setAttribute('color', new THREE.Float32BufferAttribute(hues, 3))
  grassStems(grass, starts)
  const blades = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })
  const dry = new THREE.Color(0xe8d6a0)
  const tufts = layer('Steppe grass', grass, blades, 7400, (dummy, color) => {
    const [x, z] = point(random, 3.2, 44)
    if (blocked(site, x, z)) return false
    // Patchy, wind-thinned cover: dense clumps with bare ground between.
    const patch = Math.sin(x * 0.63 + z * 0.27) * Math.sin(z * 0.71 - x * 0.18) + 0.35 * Math.sin(x * 2.1 + z * 1.7)
    if (patch < -0.25 && random() > 0.15) return false
    const h = (0.75 + random() * 0.85) * (0.8 + Math.max(0, patch) * 0.55)
    dummy.position.set(x, height(x, z) - 0.04, z)
    dummy.rotation.y = random() * tau
    dummy.scale.setScalar(h)
    color
      .setHex(0xb39a62)
      .lerp(dry, random() ** 1.2)
      .multiplyScalar(0.88 + random() * 0.34)
    return true
  })
  const rubble = scatter(site, random, height, 3.6, 42, (p) => {
    const s = 0.06 + random() ** 2.4 * 0.42
    p.sx = s * (1 + random() * 0.8)
    p.sy = s * (0.45 + random() * 0.4)
    p.sz = s
    p.y -= s * 0.2
  })
  const stones = layer('Limestone rubble', rubbleStone(41), looseRock(), 420, (dummy, color) => {
    if (!rubble(dummy)) return false
    color.setHex(0xcbb894).multiplyScalar(0.66 + random() * 0.42)
    return true
  })
  return { meshes: [tufts, stones], sway: blades }
}

function glassland(site: Site, random: Random, height: Height, pyramid: boolean): Dressing {
  // Lightning-fused glass: clustered, glossy shards that glint as the camera moves.
  const glass = glowing(0.3, true)
  const tints = [0xffc9de, 0xf3e7ff, 0xffd6b0, 0xc9f1ff]
  const shards = clusters(
    site,
    random,
    height,
    'Glass shards',
    glass,
    pyramid ? 220 : 560,
    [0.16, 0.7],
    0.22,
    (color, i) => color.setHex(tints[i % tints.length]).multiplyScalar(0.75 + random() * 0.4),
  )
  if (!pyramid) return { meshes: [shards] }
  const blocks = layer(
    'Sandstone rubble',
    unitStone(43, 1, 0.8, 0.9, { round: 0.18, bite: 0.12, cuts: 7, steps: 3 }),
    looseRock(),
    180,
    (dummy, color) => {
      const [x, z] = point(random, 4, 42)
      if (blocked(site, x, z)) return false
      const s = 0.12 + random() ** 2 * 0.5
      dummy.position.set(x, height(x, z) + s * 0.2, z)
      dummy.rotation.set((random() - 0.5) * 0.5, random() * tau, (random() - 0.5) * 0.4)
      dummy.scale.set(s * (1 + random()), s * 0.6, s)
      color.setHex(0xb98a5f).multiplyScalar(0.7 + random() * 0.35)
      return true
    },
  )
  return { meshes: [shards, blocks] }
}

function underworld(site: Site, random: Random, height: Height): Dressing {
  const cap = new THREE.LatheGeometry(
    [
      [0.02, 0.34],
      [0.55, 0.3],
      [0.98, -0.02],
      [1.02, 0.1],
      [0.9, 0.44],
      [0.62, 0.76],
      [0.28, 0.95],
      [0, 1],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    12,
  )
  const stem = new THREE.CylinderGeometry(0.55, 0.8, 1, 6).translate(0, 0.5, 0)
  const glowCaps = glowing(0.8, false, false)
  const stems = new THREE.MeshLambertMaterial()
  type Shroom = { x: number; z: number; y: number; h: number; r: number; tint: number }
  const grove: Shroom[] = []
  const tints = [0x9d7cff, 0x6fe3ff, 0xc98bff, 0x7dffd8]
  while (grove.length < 900) {
    const [x, z] = point(random, 4.5, 43)
    if (blocked(site, x, z)) continue
    const tint = tints[Math.floor(random() * tints.length)]
    const n = 3 + Math.floor(random() * 6)
    for (let i = 0; i < n && grove.length < 900; i++) {
      const fx = x + (random() - 0.5) * 1.4,
        fz = z + (random() - 0.5) * 1.4
      const h = 0.16 + random() ** 1.6 * 0.6
      grove.push({ x: fx, z: fz, y: height(fx, fz), h, r: h * (0.5 + random() * 0.4), tint })
    }
  }
  const stalks = layer('Fungus stems', stem, stems, grove.length, (dummy, color, i) => {
    const s = grove[i]
    if (!s) return false
    dummy.position.set(s.x, s.y - 0.02, s.z)
    dummy.scale.set(s.r * 0.22, s.h, s.r * 0.22)
    color.setHex(0xb6aec9).multiplyScalar(0.55 + random() * 0.3)
    return true
  })
  const caps = layer('Glowing fungi', cap, glowCaps, grove.length, (dummy, color, i) => {
    const s = grove[i]
    if (!s) return false
    dummy.position.set(s.x, s.y + s.h - 0.02, s.z)
    dummy.rotation.set((random() - 0.5) * 0.3, random() * tau, (random() - 0.5) * 0.3)
    dummy.scale.set(s.r, s.r * 0.55, s.r)
    color.setHex(s.tint).multiplyScalar(0.55 + random() * 0.35)
    return true
  })
  return { meshes: [stalks, caps] }
}

function rubbleField(site: Site, random: Random, height: Height, vault: boolean): Dressing {
  const piece = scatter(site, random, height, 3.8, 42, (p) => {
    const s = 0.07 + random() ** 2.3 * 0.46
    p.sx = s * (1 + random() * (vault ? 1.4 : 0.7))
    p.sy = s * (vault ? 0.32 : 0.55 + random() * 0.35)
    p.sz = s
    p.tilt = vault ? (random() - 0.5) * 0.3 : 0
    p.y -= s * 0.15
  })
  const chunks = layer(
    vault ? 'Broken tiles' : 'Chalk rubble',
    vault ? unitStone(47, 1, 0.5, 0.9, { round: 0.12, bite: 0.14, cuts: 6, steps: 3 }) : rubbleStone(45),
    looseRock(),
    480,
    (dummy, color) => {
      if (!piece(dummy)) return false
      color.setHex(vault ? 0x5d7680 : 0xd8d2c4).multiplyScalar(0.62 + random() * 0.42)
      return true
    },
  )
  return { meshes: [chunks] }
}

export function groundDressing(site: Site, random: Random, height: Height): Dressing | undefined {
  if (site === 'antarctica') return snowfield(site, random, height)
  // Inside the shaft there is no wind-packed snow, only ice.
  if (site === 'shaft') return { meshes: [iceShards(site, random, height, true)] }
  if (site === 'gobekli') return steppe(site, random, height)
  if (site === 'desert' || site === 'pyramid') return glassland(site, random, height, site === 'pyramid')
  if (site === 'hollow') return underworld(site, random, height)
  if (isle(site)) return isleDressing(site, random, height, layer)
  if (site === 'quarry' || site === 'vault') return rubbleField(site, random, height, site === 'vault')
  return undefined
}
