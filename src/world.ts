import type { Course } from './voyageChoice.ts'
import { bindCabinRoof, syncHomestead } from './homesteadWorld.ts'
import type { ShipsLog } from './voyage.ts'
import type { WeaponDisplay } from './discipline.ts'
import type { Homestead } from './homestead.ts'
import { archiveInlay } from './archiveFloor.ts'
import { DEPARTURE } from './campDeparture.ts'
import { bindDrive } from './forgeDrive.ts'
import { uploadBatch } from './instanceUpload.ts'
import { makeSurveyDesk } from './chartDesk.ts'
import { campKeepsake, letterPine } from './campKeepsakes.ts'
import { BRIDGES, BROOK, FALL, MILL, bankZ, deckWidth, deckLength, nearBrook } from './campBrook.ts'
import { brookSurface, currentMap, fallSurface, imprintStones, lakeSurface, spillRate, waterOptics, waterVertex } from './brookView.ts'
import { PondLife } from './pondLife.ts'
import { Lanterns, lamp } from './lanterns.ts'
import { campHour, daylight, dayName, DAY_SECONDS } from './daylight.ts'
import { LANDING, PINE_STRENGTH, timberAngle, type TimberImpact } from './timber.ts'
import { cutAway, sight } from './visibility.ts'
import {
  breeze,
  crownMaterial,
  detail,
  Grove,
  hewnStone,
  needles,
  settled,
  spire,
  trunk,
  unitStone,
  weathered,
  whorl,
  type Material,
  blossom,
} from './nature.ts'
import { bowing, turf } from './turf.ts'
import { grassStems } from './wind.ts'
import { Footfalls, weatherGround, surfaceFor, GroundWindow } from './terrain.ts'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import * as THREE from 'three'
import { CAMPAIGN_RADIUS, CAMP_RADIUS, FIELD_RADIUS } from './combat.ts'
import { landmarks, routeBeacon, type Site } from './landmarks.ts'
import { groundDressing } from './dressing.ts'
import { inCut, tepeSpace } from './tepePlan.ts'
import { isStation, type StationRanks } from './stationRanks.ts'
import { bindSigns, type CampSigns } from './campSigns.ts'
import { buildSteps } from './campBuildings.ts'
import { HouseRaise } from './houseRaise.ts'
import { matte } from './shading.ts'
import { PLOTS, RELIQUARY, campFootprint, clearedPlots } from './campLayout.ts'
import {
  CampView,
  GUIDE_LAMPS,
  MILL_PADDLES,
  MILL_SPEED,
  streamZ,
  buildPod,
  pathDistance,
  trailX,
  TrailView,
  TRAIL,
  TRADE_POST,
  type TrailBeat,
  type GroundPoint,
} from './routeView.ts'
export { TRAIL, TRADE_POST, type TrailBeat } from './routeView.ts'
import { isle, isleScenery, type Isle } from './blakulla.ts'

export type Biome = 'quarry' | 'vault' | 'salisbury' | 'gobekli' | 'antarctica' | 'hideout' | 'desert' | 'hollow' | Isle

interface Theme {
  sky: number
  ground: number
  stone: number
  forest: number
  glow: number
  sun: number
  fill: number
  fog: number
}

const themes: Record<Site | 'hideout', Theme> = {
  shaft: {
    sky: 0x051936,
    ground: 0x2a5873,
    stone: 0x548ab3,
    forest: 0x385892,
    glow: 0x68faff,
    sun: 0x77c8ff,
    fill: 0xada7ff,
    fog: 0.026,
  },
  pyramid: {
    sky: 0x392740,
    ground: 0x544035,
    stone: 0xa57c58,
    forest: 0x573970,
    glow: 0xffc763,
    sun: 0xffcc79,
    fill: 0xd7a4e0,
    fog: 0.019,
  },
  salisbury: {
    sky: 0x112725,
    ground: 0x354e45,
    stone: 0x879287,
    forest: 0x36554a,
    glow: 0x88ffe0,
    sun: 0xffe6bc,
    fill: 0xa2cde1,
    fog: 0.022,
  },
  quarry: {
    sky: 0x182124,
    ground: 0x4c4940,
    stone: 0x918479,
    forest: 0x50443d,
    glow: 0xffc388,
    sun: 0xe7d2aa,
    fill: 0x9ca9bf,
    fog: 0.027,
  },
  vault: {
    sky: 0x111f2a,
    ground: 0x293d45,
    stone: 0x465b63,
    forest: 0x354657,
    glow: 0x7affd8,
    sun: 0xa2c8e3,
    fill: 0x8cabc0,
    fog: 0.026,
  },
  gobekli: {
    sky: 0x32271f,
    ground: 0x725743,
    stone: 0x9e8a68,
    forest: 0x53472a,
    glow: 0xffc882,
    sun: 0xffd0a6,
    fill: 0xbeb0a4,
    fog: 0.02,
  },
  desert: {
    sky: 0x311a2c,
    ground: 0x6a3b46,
    stone: 0xa17071,
    forest: 0x4a2d4d,
    glow: 0xffaaa3,
    sun: 0xffbc8e,
    fill: 0xb8a5da,
    fog: 0.022,
  },
  antarctica: {
    sky: 0x122432,
    ground: 0x628a93,
    stone: 0x667680,
    forest: 0x355d70,
    glow: 0x9af5ff,
    sun: 0xd5efff,
    fill: 0x9cc8ff,
    fog: 0.02,
  },
  hollow: {
    sky: 0x101326,
    ground: 0x35384f,
    stone: 0x525274,
    forest: 0x353359,
    glow: 0xad9bff,
    sun: 0x9abafe,
    fill: 0xa491e8,
    fog: 0.022,
  },
  witchwood: {
    sky: 0x1a1024,
    ground: 0x4a3230,
    stone: 0x877c80,
    forest: 0xa8321a,
    glow: 0xffa650,
    sun: 0xb9cbff,
    fill: 0x9a78a8,
    fog: 0.021,
  },
  abbey: {
    sky: 0x04181f,
    ground: 0x35535a,
    stone: 0x7f9a94,
    forest: 0x2b6f66,
    glow: 0x63ffe4,
    sun: 0xaef0f2,
    fill: 0x4f93b0,
    fog: 0.027,
  },
  blakulla: {
    sky: 0x170809,
    ground: 0x342b2f,
    stone: 0x594a4e,
    forest: 0x4b2a2c,
    glow: 0xff7a30,
    sun: 0xffa47a,
    fill: 0x8a5f7e,
    fog: 0.021,
  },
  hideout: {
    sky: 0x253734,
    ground: 0x526045,
    stone: 0x6e7464,
    forest: 0x364c30,
    glow: 0xf6bf81,
    sun: 0xffd591,
    fill: 0xa8cacc,
    fog: 0.019,
  },
}

function randomStream(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
}

// The rune occupies the inner lane, with ore, relays and passages in the outer one.
// Keep random projectile-blocking scenery away from these approaches in every seed.
function outcropRadius(random: () => number) {
  const ring = random()
  return ring < 0.25 ? 9 + random() * 3 : ring < 0.6 ? 19 + random() * 3 : 33 + random() * 5
}

/** Dressed by hand five thousand years ago: still square, worn at every edge. */
const UPRIGHT = { round: 0.24, bite: 0.13, cuts: 8, steps: 11 }
const LINTEL = { round: 0.26, bite: 0.12, cuts: 6, steps: 10 }

function terrainHeight(x: number, z: number, trail = false, camp = false) {
  // Actors move in a plane. Keep the entire walk from the pod to the circle on it.
  const start = camp ? 28 : CAMPAIGN_RADIUS + 1
  const edge = THREE.MathUtils.smoothstep(Math.hypot(x, trail ? Math.min(z, 0) : z), start, start + 14)
  if (edge === 0) return -0.035
  return (
    -0.035 +
    (Math.sin(x * 0.19) * 0.42 + Math.sin(z * 0.25 + x * 0.08) * 0.28 + Math.cos(x * 0.31 - z * 0.23) * 0.13) * edge
  )
}

/** What each place is made of underfoot, and what has settled on its stones. */
function groundOf(theme: Theme): Material {
  if (theme === themes.vault || theme === themes.pyramid || theme === themes.abbey) return 'slab'
  if (theme === themes.blakulla) return 'rock'
  if (theme === themes.antarctica || theme === themes.shaft) return 'snow'
  if (theme === themes.quarry) return 'gravel'
  if (theme === themes.desert || theme === themes.gobekli) return 'sand'
  return 'soil'
}
function settledOn(theme: Theme): { cap: number; cover: number } {
  if (theme === themes.salisbury) return { cap: 0x5d7042, cover: 0.82 }
  if (theme === themes.hideout) return { cap: 0x66753f, cover: 0.8 }
  if (theme === themes.antarctica) return { cap: 0xb4cfdf, cover: 0.94 }
  if (theme === themes.shaft) return { cap: 0xb4d6e4, cover: 0.6 }
  if (theme === themes.gobekli) return { cap: 0xb7996a, cover: 0.62 }
  if (theme === themes.desert) return { cap: 0xb07c70, cover: 0.62 }
  if (theme === themes.pyramid) return { cap: 0xb58d62, cover: 0.45 }
  if (theme === themes.hollow) return { cap: 0x4f7f7c, cover: 0.55 }
  if (theme === themes.witchwood) return { cap: 0x8f4224, cover: 0.62 }
  if (theme === themes.abbey) return { cap: 0x3f8f7c, cover: 0.6 }
  if (theme === themes.blakulla) return { cap: 0x2a2224, cover: 0.4 }
  return { cap: 0x8b8576, cover: 0.32 }
}

const SNOW_CRUST = new THREE.Color(0xd2e4ec)
const SNOW_HOLLOW = new THREE.Color(0x87a9bd)
const SCOURED_ICE = new THREE.Color(0x5f97b3)

/** Corners and faces of the ground grids. Every sector uses one of two, so they are laid out once. */
const grids = new Map<string, { uv: Float32Array; index: Uint32Array }>()
/** A level PlaneGeometry in x and z, written straight into place: a tenth of the time of the general one. */
function flatGround(width: number, depth: number, nx: number, nz: number) {
  const geometry = new THREE.PlaneGeometry(1, 1)
  Object.assign(geometry.parameters, { width, height: depth, widthSegments: nx, heightSegments: nz })
  const row = nx + 1,
    count = row * (nz + 1)
  const position = new Float32Array(count * 3)
  for (let j = 0, o = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++, o += 3) {
      position[o] = (i / nx - 0.5) * width
      position[o + 2] = (j / nz - 0.5) * depth
    }
  let grid = grids.get(nx + 'x' + nz)
  if (!grid) {
    grid = { uv: new Float32Array(count * 2), index: new Uint32Array(nx * nz * 6) }
    for (let j = 0, o = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++, o += 2) {
        grid.uv[o] = i / nx
        grid.uv[o + 1] = 1 - j / nz
      }
    for (let j = 0, o = 0; j < nz; j++)
      for (let i = 0; i < nx; i++, o += 6) {
        const a = i + row * j,
          b = a + row
        grid.index.set([a, b, a + 1, b, b + 1, a + 1], o)
      }
    grids.set(nx + 'x' + nz, grid)
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3))
  geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
  geometry.setAttribute('uv', new THREE.BufferAttribute(grid.uv, 2))
  geometry.setIndex(new THREE.BufferAttribute(grid.index, 1))
  return geometry
}
/** Normals of a height grid, from the neighbours of each corner. */
function slopes(geometry: THREE.PlaneGeometry) {
  const { width, height, widthSegments: nx, heightSegments: nz } = geometry.parameters
  const p = geometry.getAttribute('position').array as Float32Array,
    n = geometry.getAttribute('normal').array as Float32Array
  const row = nx + 1,
    dx = width / nx,
    dz = height / nz
  for (let j = 0, k = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++, k++) {
      const l = i ? k - 1 : k,
        r = i < nx ? k + 1 : k,
        u = j ? k - row : k,
        d = j < nz ? k + row : k
      const x = (p[l * 3 + 1]! - p[r * 3 + 1]!) / ((r - l) * dx),
        z = (p[u * 3 + 1]! - p[d * 3 + 1]!) / (((d - u) / row) * dz)
      const length = 1 / Math.sqrt(x * x + 1 + z * z)
      n[k * 3] = x * length
      n[k * 3 + 1] = length
      n[k * 3 + 2] = z * length
    }
}

/** Work that can be laid down between two pictures and taken up again. */
type Work<T = void> = Generator<undefined, T>

/** Static contacts and lamplight only visit the vertices under each footprint.
 * Bake into the existing albedo unless the lights need a separate day/night level. */
function groundSpot(geometry: THREE.PlaneGeometry, x: number, z: number, reach: number, lamps?: Float32Array) {
  const { position, color } = geometry.attributes
  const { width, height, widthSegments: nx, heightSegments: nz } = geometry.parameters
  const left = Math.max(0, Math.ceil(((x - reach) / width + .5) * nx))
  const right = Math.min(nx, Math.floor(((x + reach) / width + .5) * nx))
  const top = Math.max(0, Math.ceil(((z - reach) / height + .5) * nz))
  const bottom = Math.min(nz, Math.floor(((z + reach) / height + .5) * nz))
  for (let row = top; row <= bottom; row++) for (let col = left; col <= right; col++) {
    const j = row * (nx + 1) + col
    const d2 = ((position.getX(j) - x) ** 2 + (position.getZ(j) - z) ** 2) / (reach * reach)
    if (d2 >= 1) continue
    const weight = (1 - d2) ** 2
    if (lamps) lamps[j] += weight
    else {
      const shade = 1 - .5 * weight
      color.setXYZ(j, color.getX(j) * shade, color.getY(j) * shade, color.getZ(j) * shade)
    }
  }
}

function* groundMesh(theme: Theme, random: () => number, grainType = groundOf(theme)): Work<THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>> {
  const camp = theme === themes.hideout
  const trail = theme === themes.salisbury
  const outside = trail || camp
  const geometry = camp ? flatGround(74, 86, 118, 138) : flatGround(150, 150, 180, 180)
  yield
  const position = geometry.getAttribute('position')
  const colors = new Float32Array(position.count * 3)
  const base = new THREE.Color(theme.ground)
  const highlight = base.clone().lerp(new THREE.Color(theme.stone), 0.59)
  const low = base.clone().lerp(new THREE.Color(theme.sky), 0.72)
  const tint = new THREE.Color()
  const soil = new THREE.Color(camp ? 0x956941 : 0x927c61)
  const fern = new THREE.Color(camp ? 0x526637 : 0x6a7645)
  const burnt = new THREE.Color(0x302a2a)
  for (let i = 0; i < position.count; i++) {
    if (i % 1500 === 1499) yield
    const x = position.getX(i)
    const z = position.getZ(i)
    const distance = Math.hypot(x, z)
    const field = Math.sin(x * 0.3 + z * 0.109) * Math.sin(z * 0.25 - x * 0.17)
    if (outside) {
      const meander = Math.sin(z * 2 + x * 1.5) * Math.cos(x * 0.8 - z * 1.8)
      const verge = pathDistance(x, z, camp) + meander * 0.27 + (random() - 0.5) * 0.35
      const track = camp
        ? 1 - THREE.MathUtils.smoothstep(verge, 0.24, 1.06)
        : 1 - THREE.MathUtils.smoothstep(verge, 0.55, 2.2)
      const shade = camp ? 1 - THREE.MathUtils.smoothstep(distance, CAMP_RADIUS - 1, CAMP_RADIUS + 2.5) : 0
      tint
        .copy(base)
        .lerp(fern, 0.3 + field * 0.28 + meander * 0.13)
        .lerp(soil, Math.max(shade * 0.16, track * ((camp ? 0.92 : 0.78) + 0.18 * meander)))
        .multiplyScalar((0.72 + random() * 0.38 + field * 0.21) * (camp ? 0.7 + shade * 0.44 : 1))
      // Bake cool, damp earth at the two irregular shores. The bridge and
      // waterfall use this same bank profile, independent of the water shader.
      if (camp && x > BROOK.west - .8 && x < BROOK.east + .8 && Math.abs(z - MILL.z) < 3) {
        const margin = Math.max(BROOK.west - x, x - BROOK.east, bankZ(x, -1) - z, z - bankZ(x, 1))
        const damp = 1 - THREE.MathUtils.smoothstep(margin + meander * .09, -.16, .86)
        tint.r *= 1 - .63 * damp
        tint.g *= 1 - .49 * damp
        tint.b *= 1 - .17 * damp
      }
      if (trail) {
        const crash = Math.hypot(x, (z - TRAIL.capsule.y) * 0.68) + meander * 0.47
        tint.lerp(burnt, 1 - THREE.MathUtils.smoothstep(crash, 0.95, 3.2))
      }
    } else {
      const drift = Math.sin(z * 0.21 + x * 0.07) * Math.cos(x * 0.19)
      const dunes = Math.sin(z * 1.53 + Math.sin(x * 0.28 + z * 0.31) * 2 + drift * 1.7)
      let patch = field * 0.21 + drift * 0.34
      if (theme === themes.vault) patch += Math.cos(distance * 1.61) * 0.14 + Math.cos(Math.atan2(z, x) * 18) * 0.12
      else if (theme === themes.quarry)
        patch += 0.53 * Math.max(0, 1 - Math.abs(x - 2 * Math.sin(z * 0.11)) / 3.5) + dunes * 0.06
      else if (theme === themes.pyramid)
        patch += (Math.abs(x) < 5 ? 0.25 : -0.07) + Math.cos(x * 1.88) * Math.cos(z * 1.88) * 0.13
      else if (theme === themes.desert) patch += Math.pow(0.5 + 0.5 * dunes, 3) * 0.37
      else if (theme === themes.gobekli) patch += Math.sin(distance * 0.72) * 0.21
      else if (theme === themes.hollow) patch += Math.cos(distance * 0.86 + drift * 6) * 0.23
      else if (theme === themes.shaft)
        patch += 0.27 * Math.sin(distance * 0.72) - 0.86 * (1 - THREE.MathUtils.smoothstep(distance, 0, 6))
      else patch += dunes * 0.12 + 0.3
      tint
        .copy(base)
        .lerp(patch > 0 ? highlight : low, Math.min(1, Math.abs(patch)))
        .multiplyScalar(0.84 + random() * 0.23)
      if (theme === themes.antarctica) {
        // Wind-packed snow: a bright crust over the ridges, blue hollows between
        // drifts and glassy ice wherever the wind has scoured the surface bare.
        const crust = 0.5 + 0.5 * dunes
        const scour = THREE.MathUtils.smoothstep(drift + field * 0.6, 0.38, 0.86)
        tint
          .copy(SNOW_HOLLOW)
          .lerp(SNOW_CRUST, 0.32 + crust * 0.46 + field * 0.14)
          .lerp(SCOURED_ICE, scour * 0.72)
          .multiplyScalar(0.9 + random() * 0.12)
      }
    }
    colors[i * 3] = tint.r
    colors[i * 3 + 1] = tint.g
    colors[i * 3 + 2] = tint.b
    position.setY(i, terrainHeight(x, z, trail, camp))
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  yield
  slopes(geometry)
  yield
  const grain = detail(grainType)
  // A little over five metres to a picture, whatever the size of the place.
  grain.repeat.set(geometry.parameters.width / 5.3, geometry.parameters.height / 5.3)
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: grain,
      roughness: 0.97,
    }),
  )
  mesh.name = 'terrain'
  // Last of all that is solid: ground that a stone or a tuft already hides is then never painted.
  mesh.renderOrder = 1
  mesh.receiveShadow = true
  return mesh
}

export type SurveyCover = Readonly<Pick<Scenery, 'x' | 'z' | 'kind' | 'radius'>> |
  Readonly<{ kind: 'site'; x: number; z: number; radius: number; outline: number[]; crest: number[]; landmark: boolean }>
type Scenery = {
  x: number
  z: number
  radius: number
  kind: 'tree' | 'rock' | 'crystal'
  height: number
  ground: number
  health: number
  lastEffect: number
  mesh?: THREE.Mesh
  tree?: {
    index: number
    trunk: THREE.Matrix4
    crowns: THREE.Matrix4[]
    /** Which way the last push went. A felled tree goes down that way. */
    nudgeX: number
    nudgeZ: number
    swayX: number
    swayZ: number
    rushX: number
    rushZ: number
    age: number
  }
}

type Debris = {
  life: number
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  spin: number
  size: number
  color: number
  leaf: boolean
}

const SCENERY_CELL = 4
const SCENERY_EXTENT = 12
const DEBRIS_LIMIT = 128
const DEBRIS_COLORS: Record<Scenery['kind'], number[]> = {
  tree: [0x88af50, 0xb6b976, 0xcaa569],
  crystal: [0xb69bff, 0x867aff, 0xe7d9ff],
  rock: [0x938a75, 0xb5a98b, 0x6a685a],
}

/** What a blade throws up where it goes through the grass. */
const STRAW: Partial<Record<Biome, number[]>> = {
  salisbury: [0x6f9c48, 0x9dbb62, 0x4d7c3c],
  hideout: [0x7d9b48, 0xa9b560, 0x5d7a3a],
  gobekli: [0xd9c489, 0xb39a62, 0xc9ad72],
  witchwood: [0xc96a2c, 0xe0a048, 0x8c3a24],
  abbey: [0x3fb8a0, 0x7de0cf, 0x2a7f78],
}
/** What a tree of the wood lets go when it is shaken. */
const AUTUMN = [0xd8401f, 0xf08a24, 0xffc044, 0x9c2438]
const POWDER = [0xf4faff, 0xd4e6f6, 0xffffff, 0x9fb7a4]

const overhead = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, -1, 0))
function sceneryCell(value: number) {
  return Math.max(-SCENERY_EXTENT, Math.min(SCENERY_EXTENT, Math.floor(value / SCENERY_CELL)))
}

function sceneryKey(x: number, z: number) {
  return x + z * (SCENERY_EXTENT * 2 + 1)
}

type House = keyof typeof PLOTS | 'hearth'

type Beacon = ReturnType<typeof routeBeacon> & {
  place?: (x: number, z: number, progress: number, vent: boolean, lit?: boolean, course?: Course) => void
}

export class World {
  private root = new THREE.Group()
  private readonly lanterns = new Lanterns()
  /** Lamps of the place itself. The houses of the camp bring their own. */
  private readonly lamps: THREE.PointLight[] = []
  private lampsReset = true
  /** The fires of the camp follow the hour; the other lamps have it in their flicker already. */
  private readonly lampLevel = (light: THREE.PointLight) => (light.userData.house ? this.lampScale : 1)
  private gatherLamps(from: THREE.Object3D) {
    from.traverse((o) => {
      if (o instanceof THREE.PointLight && !this.lamps.includes(o)) this.lamps.push(o)
    })
  }
  private campStructures = new THREE.Group()
  // One CPU-side assembly per plot. Leaving the hideout still releases the
  // renderer's buffers, programs and shadow maps through disposeGroup(root).
  private readonly storedHouses = new Map<string, { stage: number; fitting: string; group: THREE.Group }>()
  private capsule?: THREE.Group
  private lid?: THREE.Group
  private trail?: TrailView
  private desk?: THREE.Group
  private keepsake?: ReturnType<typeof campKeepsake>
  private camp?: CampView
  private landingSize = 0
  private floatLanding?: (seconds: number) => void
  pond?: PondLife
  private sunlight?: THREE.DirectionalLight
  private campTime = 0
  /** 0 to 1: the camera is close to something, and the light from its side comes up. */
  stagelight = 0
  private lampScale = 1
  private readonly pathGlow = { value: .12 }
  private readonly trod = new THREE.Vector2(1000, 1000)
  private skyFill?: THREE.HemisphereLight
  private rim?: THREE.DirectionalLight
  private readonly skyTones = [
    0x101932,
    themes.hideout.sky,
    0x793f48,
    0xb0c3ff,
    themes.hideout.sun,
    0xff8840,
    0x859ae0,
    themes.hideout.fill,
    0x78baff,
    themes.hideout.glow,
  ].map((c) => new THREE.Color(c))
  get campPhase() {
    return dayName(campHour(this.campTime))
  }
  private lightCamp(delta: number) {
    const sun = this.sunlight,
      fill = this.skyFill,
      rim = this.rim,
      sky = this.scene.background
    if (!sun || !fill || !rim || !(sky instanceof THREE.Color)) return
    this.campTime = (this.campTime + delta) % DAY_SECONDS
    const hour = campHour(this.campTime),
      light = daylight(hour),
      amber = 4 * light * (1 - light),
      angle = ((hour - 12) * Math.PI) / 12
    const c = this.skyTones
    sky
      .copy(c[0])
      .lerp(c[1], light)
      .lerp(c[2], amber * 0.48)
    this.scene.fog?.color.copy(sky)
    if (this.scene.fog instanceof THREE.FogExp2) this.scene.fog.density = 0.019 + 0.007 * (1 - light) + 0.004 * amber
    sun.position.set(-19 * Math.sin(angle), 13 + 12 * Math.abs(Math.cos(angle)), -12)
    sun.color
      .copy(c[3])
      .lerp(c[4], light)
      .lerp(c[5], amber * 0.84)
    sun.intensity = 0.82 + 1.73 * light
    fill.color.copy(c[6]).lerp(c[7], light)
    fill.intensity = 1.02 + 0.76 * light
    rim.color.copy(c[8]).lerp(c[9], light)
    rim.intensity = 0.76 - 0.27 * light + 1.9 * this.stagelight
    this.lampScale = 1.48 - 0.68 * light
    this.pathGlow.value = .12 + .88 * (1-light)
    this.pond?.update(delta,light,this.hero.x,this.hero.y)
    this.waterSun.copy(sun.position).normalize()
    for (const material of this.water) material.uniforms.day.value = light
  }
  /** How bright the ground is, 0.4 at night to 1 at noon. Decals without lights of their own follow it. */
  get brightness() {
    return Math.min(1, Math.max(0.4, ((this.sunlight?.intensity ?? 2) + (this.skyFill?.intensity ?? 1.8)) / 4.1))
  }
  private readonly hero = sight.hero
  private trimPlots?: (mask: number) => void
  private visibleGround?: GroundWindow
  fitView(camera: THREE.PerspectiveCamera) {
    this.visibleGround?.fit(camera)
  }
  /** The Reliquary, while the camp stands. */
  get machine() {
    return this.camp?.machine
  }
  /** The part of the ground the camera sees, for whoever wants to leave out the rest. */
  get window() {
    return this.visibleGround
  }
  private prints?: Footfalls
  private readonly wind = { value: 0 }
  private readonly grassTime = { value: 0 }
  private readonly stillGrass = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)')
  get building() {
    return this.construction.length > 0
  }
  private construction: THREE.Group[] = []
  private preparing?: { name: House; stage: number; task: Generator<void, THREE.Group>; ready?: THREE.Group }
  private fittings: Record<string, string> = {}
  private buildingProgress: Record<string, number> = {}
  private time = 0
  private water: THREE.ShaderMaterial[] = []
  // One uniform across the live sheets and the next camp visit. No material
  // switch, shader compilation, topology change or restart of the ripples.
  private readonly fineWater = { value: true }
  set waterDetail(fine: boolean) { this.fineWater.value = fine }
  private readonly waterSun = new THREE.Vector3(0, 1, 0)
  private emitters: Array<{ light: THREE.PointLight; intensity: number; phase: number }> = []
  private motes?: THREE.ShaderMaterial
  private biome?: Biome
  private landmark?: ReturnType<typeof landmarks>
  private instrument?: typeof import('./afterSignals.ts').instrument
  private beacon?: Beacon
  private beacons = new Map<string, Beacon>()
  private readonly scenery = new Map<number, Scenery[]>()
  private readonly shakenTrees = new Set<Scenery>()
  private trunkMesh?: Grove
  private crownMesh?: Grove
  private debrisMesh?: THREE.InstancedMesh
  private readonly debris: Debris[] = Array.from({ length: DEBRIS_LIMIT }, () => ({
    life: 0,
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    spin: 0,
    size: 0,
    color: 0,
    leaf: false,
  }))
  private debrisCursor = 0
  private debrisActive = 0
  private debrisRandom = randomStream(25)
  private readonly matrix = new THREE.Matrix4()
  private readonly debrisTransform = new THREE.Object3D()
  private readonly debrisColor = new THREE.Color()
  private readonly scene: THREE.Scene

  constructor(scene: THREE.Scene) {
    this.scene = scene
    this.scene.add(this.root, ...this.lanterns.lights)
    turf.onShock = (x, z, radius, power, inner, outer) => this.shock(x, z, radius, power, inner, outer)
    turf.onMown = (x, z, dx, dz, straws) => this.mown(x, z, dx, dz, straws)
    this.setBiome('salisbury')
  }

  /** Keep the existing daylight and shadows, while the near set fills the camera. */
  private masked:THREE.Object3D[]=[]
  ringShot(on:boolean) {
    if(on) {
      for(const child of this.root.children) {
        if(child.visible && !(child instanceof THREE.Light)) {
          child.visible=false
          this.masked.push(child)
        }
      }
    } else {
      for(const child of this.masked)child.visible=true
      this.masked.length=0
    }
  }

  /** Put up a place in one go. */
  setBiome(...place: Parameters<World['raise']>) {
    this.approach(...place)
    this.rise()
  }
  /** Begin on a new place. The old one goes at once; the new one stands when `rise` says so. */
  approach(...place: Parameters<World['raise']>) {
    // A place left half built is not the place it was meant to be.
    if (this.work) this.root.userData.site = undefined
    this.work = this.raise(...place)
  }
  private work?: Work
  /** A place is half built: nothing of it may be drawn or walked on yet. */
  get raising() {
    return !!this.work
  }
  /** Go on building for about `budget` milliseconds. True once the place stands. */
  rise(budget = Infinity) {
    const end = performance.now() + budget
    while (this.work) {
      let done: boolean | undefined = true
      try {
        done = this.work.next().done
      } finally {
        // A step that fails ends the work as well. Whoever asked decides what then.
        if (done) this.work = undefined
      }
      if (performance.now() >= end) break
    }
    return !this.work
  }
  private *raise(
    name: Biome, seed = 1933, phase = 1, radius = CAMPAIGN_RADIUS, side = false,
    after?: { index: number; build: typeof import('./afterworld.ts').afterworld },
  ): Work {
    const site = name === 'antarctica' && phase === 2 ? 'shaft' : name === 'desert' && phase === 3 ? 'pyramid' : name
    const settings = this.root.userData
    const voyage = after?.index, sector = after ? phase : undefined
    if (site === settings.site && seed === settings.seed && radius === settings.radius &&
        voyage === settings.voyage && sector === settings.sector && side === settings.side) return
    this.clear()
    yield
    this.biome = name
    Object.assign(settings, { seed, site, radius, voyage, sector, side })
    // The following journey borrows physical surfaces, never the older
    // floor plans, landmarks or lighting. The builder is lazy-loaded on entry.
    const climate = after?.build.climate(after.index, phase)
    const theme = climate ?? themes[site]
    const { cap, cover } = climate ?? settledOn(theme)
    settled.tint.value.setHex(cap)
    settled.cover.value = cover
    settled.leaves = theme === themes.witchwood ? [0xb33a1c, 0xd2661f, 0xe09a34, 0x9a2a22] : undefined
    settled.living =
      !!climate?.living ||
      theme === themes.witchwood ||
      theme === themes.salisbury ||
      theme === themes.hideout ||
      theme === themes.antarctica
    const random = randomStream(seed)
    this.debrisRandom = randomStream(seed ^ 0x7f39a4)
    this.scene.background = new THREE.Color(theme.sky)
    this.scene.fog = new THREE.FogExp2(theme.sky, theme.fog)
    this.skyFill = new THREE.HemisphereLight(theme.fill, 0x23252c, 1.78)
    // One low-frequency bounce, tinted by the local soil, without another
    // light, cubemap or scene pass. Camp time already scales its intensity.
    this.skyFill.groundColor.lerp(new THREE.Color(theme.ground), .44)
    this.root.add(this.skyFill)
    this.trod.set(1000, 1000)
    turf.reset(name === 'abbey' || name === 'blakulla')
    yield
    this.lampScale = 1
    const sunlight = new THREE.DirectionalLight(
      theme.sun,
      name === 'hideout' ? 2.55 : name === 'witchwood' ? 2.75 : 2.1,
    )
    this.sunlight = sunlight
    sunlight.position.set(-15, 23, -10)
    sunlight.castShadow = true
    sunlight.shadow.bias = -0.00029
    sunlight.shadow.normalBias = 0.045
    sunlight.shadow.radius = 3
    sunlight.shadow.mapSize.set(1536, 1536)
    Object.assign(sunlight.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 0.5, far: 77 })
    const rim = new THREE.DirectionalLight(theme.glow, name === 'hideout' ? 0.49 : 0.61)
    this.rim = rim
    rim.position.set(13, 14, 17)
    yield
    const ground = yield* groundMesh(theme, random, groundOf(themes[site]))
    this.visibleGround = new GroundWindow(ground.geometry)
    const surface = surfaceFor(name)
    weatherGround(ground.material, surface, this.wind, after ? undefined : site,
      after?.build.shore(after.index, phase), this.grassTime)
    if (site === 'hideout') this.lightLanes(ground)
    this.prints = new Footfalls(surface, this.wind)
    this.root.add(sunlight, sunlight.target, rim, ground, this.prints.mesh)

    yield
    if (after) {
      this.instrument = after.build.instrument
      this.landmark = yield* after.build.assemble(after.index, phase, radius, seed, ground.geometry)
      yield
      this.clipStructures(this.landmark.group)
      this.root.add(this.landmark.group)
      this.visibleGround.registerLandmarks(this.landmark.group)
    } else if (site === 'hideout') this.hideout(theme, random)
    else {
      if (!side) {
        this.landmark = landmarks(site, theme.glow, radius)
        this.clipStructures(this.landmark.group)
        this.root.add(this.landmark.group)
        this.visibleGround.registerLandmarks(this.landmark.group)
      }
      yield
      if (site === 'salisbury') {
        if (!side) yield* this.ring(theme, random, ground.geometry)
      } else if (site === 'quarry' || site === 'vault') yield* this.underground(theme, random, site === 'vault')
      else if (site === 'hollow') yield* this.crystals(theme, random)
      else if (isle(site)) this.isle(site, random, radius)
      else this.sigil(theme.glow, 0, 0, site === 'shaft' ? 5.3 : 3.4, 0.028)
      yield
      if (site !== 'salisbury' && site !== 'hollow' && site !== 'quarry' && !isle(site))
        yield* this.rockClusters(theme, random, site === 'antarctica' || site === 'shaft')
    }
    if (!after) {
      const green = name === 'salisbury' || name === 'hideout' || name === 'witchwood'
      if (green) yield* this.forest(theme, random, name === 'hideout')
      if (green || !isle(name)) yield* this.groundCover(theme, random, green, ground.geometry)
    }
    yield
    this.air(theme, random, themes[site])
    if (site === 'salisbury') this.rain(random)
    yield
    this.setupDebris()
    this.settleStones()
    yield
    if (!after && site !== 'hideout') this.dress(site, seed)
    this.gatherLamps(this.root)
  }

  private dress(site: Site, seed: number) {
    // A separate stream leaves every existing placement in the site untouched.
    const dressing = groundDressing(site, randomStream(seed ^ 0x5eed17), (x, z) => terrainHeight(x, z))
    if (!dressing) return
    if (dressing.sway) bowing(dressing.sway, this.grassTime, site === 'abbey' ? 'kelp' : 'grass')
    this.root.add(...dressing.meshes)
    this.visibleGround?.register(...dressing.meshes)
  }

  private clipStructures(group: THREE.Group) {
    group.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      if (object.material.userData.rushes) return bowing(object.material, this.grassTime)
      this.cutAway(object.material)
      if (object.material.userData.wears) weathered(object.material, object.material.userData.wears)
    })
  }

  setRouteTarget(x: number, y: number, kind: string, progress = 0, retreat = false, lit = true, course?: Course) {
    const valid = this.biome !== 'hideout' && Number.isFinite(x) && Number.isFinite(y)
    if (valid && this.beacon && this.beacons.get(kind) === this.beacon) {
      // A tracking sight changes continuously while the instrument
      // itself stays bolted to its surveyed point.
      if (this.beacon.place) this.beacon.place(x, y, progress, retreat, lit, course)
      else this.beacon.group.position.set(x, 0, y)
      return
    }
    if (this.beacon) this.beacon.group.visible = false
    this.beacon = undefined
    if (!valid) return
    const { voyage, sector } = this.root.userData
    if (kind !== 'rune' && kind !== 'ore' && kind !== 'relay' && kind !== 'passage' &&
        !(this.instrument && voyage === 7 && sector === 3 && kind === 'nine')) return
    let beacon = this.beacons.get(kind)
    if (!beacon) {
      beacon = this.instrument ? this.instrument(voyage, sector, kind) : routeBeacon(kind)
      if (!beacon.place) this.clipStructures(beacon.group)
      this.beacons.set(kind, beacon)
      this.root.add(beacon.group)
      this.gatherLamps(beacon.group)
    }
    beacon.group.visible = true
    if (beacon.place) beacon.place(x, y, progress, retreat, lit, course)
    else beacon.group.position.set(x, 0, y)
    this.beacon = beacon
  }

  setTrail(beat: TrailBeat) {
    if (this.biome !== 'salisbury' || this.root.userData.voyage !== undefined || this.trail?.beat === beat) return
    if (!this.trail) {
      if (beat === 'off') return
      this.trail = new TrailView(randomStream(this.root.userData.seed + 19))
      this.root.add(this.trail)
      this.gatherLamps(this.trail)
    }
    this.trail.setBeat(beat)
  }

  update(seconds: number, hero?: GroundPoint) {
    const delta = Math.min(0.06, Math.max(0, seconds - this.time))
    this.time = seconds
    this.wind.value = seconds
    // Pausing the ambient breeze never freezes player contact or the tide.
    if (!this.stillGrass || !this.stillGrass.matches) this.grassTime.value += delta
    breeze.value = this.grassTime.value
    if (this.work) return
    const plan = this.preparing
    if (plan && !plan.ready) {
      // Spend just a slice of the frame on the next course. The kit is
      // detached until the save succeeds, even if a hold is interrupted.
      const until = performance.now() + 1.1
      do {
        const part = plan.task.next()
        if (part.done) {
          plan.ready = part.value
          break
        }
      } while (performance.now() < until)
    }
    if (this.biome === 'salisbury' && this.sunlight) {
      this.sunlight.intensity = 2.06 - 0.24 * Math.sin(seconds * 0.115) - 0.08 * Math.sin(seconds * 0.32)
    }
    this.hero.set(hero?.x ?? 1000, hero?.y ?? 1000)
    sight.settle(delta)
    this.lookThrough()
    this.treadGrass()
    turf.update(delta)
    this.camp?.animate(seconds, hero)
    this.floatLanding?.(seconds)
    this.landmark?.animate(seconds)
    this.beacon?.animate(seconds)
    if (this.trail?.visible && this.sunlight) {
      // Keep the sun's shadow map on the walk without changing its resolution.
      const offset = Math.max(0, Math.round((hero?.y ?? TRAIL.capsule.y) / 12) * 12)
      this.sunlight.target.position.set(0, 0, offset)
      this.sunlight.position.set(-15, 23, offset - 10)
      this.trail.animate(seconds, hero ?? TRAIL.stone, this.lid)
    } else if (this.sunlight) {
      const x = this.camp ? 0 : Math.round((hero?.x ?? 0) / 10) * 10
      const z = this.camp ? 0 : Math.round((hero?.y ?? 0) / 10) * 10
      this.sunlight.target.position.set(x, 0, z)
      this.sunlight.position.set(x - 15, 23, z - 10)
    }
    if (this.camp) this.lightCamp(delta)
    this.treeStep = delta
    this.updateTrees()
    this.updateDebris(delta)
    for (const material of this.water) material.uniforms.time.value = seconds
    if (this.motes) this.motes.uniforms.time.value = seconds
    for (const emitter of this.emitters) {
      emitter.light.intensity =
        emitter.intensity *
        this.lampScale *
        (0.86 + 0.1 * Math.sin(seconds * 4.37 + emitter.phase) + 0.04 * Math.sin(seconds * 13.97 + emitter.phase))
    }
    for (let i = this.construction.length - 1; i >= 0; i--) {
      const group = this.construction[i]
      const fresh: HouseRaise = group.userData.fresh
      if (fresh.update(seconds)) {
        group.userData.fresh = undefined
        for (const apply of group.userData.indicators ?? []) apply(group.userData.signs)
        this.construction.splice(i, 1)
      }
    }
    this.lanterns.begin()
    for (const light of this.lamps) this.lanterns.offer(light, this.hero.x, this.hero.y)
    if (this.biome === 'hideout')
      for (const group of this.campStructures.children) {
        const light = group.userData.lamp as THREE.PointLight | undefined
        if (light) this.lanterns.offer(light, this.hero.x, this.hero.y)
        const lives = group.userData.lives as ((t: number) => void)[] | undefined
        if (lives) for (const live of lives) live(seconds)
      }
    this.lanterns.update(delta, this.lampLevel, this.lampsReset)
    this.lampsReset = false
  }

  /** Liv's own steps. She is the one the camera follows, so the grass answers her in every picture. */
  private treadGrass() {
    const { hero, trod } = this
    if (hero.x > 900) return
    const dx = hero.x - trod.x,
      dz = hero.y - trod.y
    const far = Math.sqrt(dx * dx + dz * dz)
    const k = far > 0.004 && far < 3 ? 1 / far : 0
    turf.tread(hero.x, hero.y, dx * k, dz * k, 0.46, 1, true)
    trod.copy(hero)
  }

  /** A blast close by: every tree around it is thrown away from it. */
  private shock(x: number, z: number, radius: number, power: number, inner = 0, outer = radius) {
    if (!this.trunkMesh) return
    for (let cz = sceneryCell(z - radius); cz <= sceneryCell(z + radius); cz++)
      for (let cx = sceneryCell(x - radius); cx <= sceneryCell(x + radius); cx++) {
        const bucket = this.scenery.get(sceneryKey(cx, cz))
        if (!bucket) continue
        for (const prop of bucket) {
          if (!prop.tree || prop.health <= 0) continue
          const dx = prop.x - x,
            dz = prop.z - z
          const far = Math.sqrt(dx * dx + dz * dz)
          if (far < inner || far >= outer || sceneryCell(prop.x) !== cx || sceneryCell(prop.z) !== cz) continue
          const force = power * (1 - (far / radius) ** 2)
          if (force > 0.12) this.shakeTree(prop, dx / Math.max(0.3, far), dz / Math.max(0.3, far), force)
        }
      }
  }

  /** Straws that a blade has loosened. Only where grass grows. */
  private mown(x: number, z: number, dx: number, dz: number, straws: number) {
    const straw = this.biome && STRAW[this.biome]
    if (straw) this.emitDebris(x, 0.22, z, dx * 1.6, dz * 1.6, 'tree', straws, straw)
  }

  /** Traces a friendly projectile segment against visible scenery on the gameplay plane. */
  impact(
    x0: number,
    z0: number,
    x1: number,
    z1: number,
    power = 1,
    normal?: { x: number; y: number },
  ): number | undefined {
    const contact = this.nearestScenery(x0, z0, x1, z1, power)
    if (!contact) return
    const { closest, result } = contact
    const dx = x1 - x0, dz = z1 - z0
    const lengthSq = dx * dx + dz * dz
    if (normal) {
      normal.x = x0 + dx * closest - result.x
      normal.y = z0 + dz * closest - result.z
    }
    if (power === 0) return closest
    const length = Math.sqrt(lengthSq)
    const force = Number.isFinite(power) ? THREE.MathUtils.clamp(power, 0.1, 4) : 1
    this.strike(result, x0 + dx * closest, z0 + dz * closest, dx / length, dz / length, force)
    return closest
  }

  private nearestScenery(x0: number, z0: number, x1: number, z1: number, power: number) {
    const dx = x1 - x0
    const dz = z1 - z0
    const lengthSq = dx * dx + dz * dz
    if (!(lengthSq > 0) || !Number.isFinite(lengthSq)) return
    const minX = sceneryCell(Math.min(x0, x1))
    const maxX = sceneryCell(Math.max(x0, x1))
    const minZ = sceneryCell(Math.min(z0, z1))
    const maxZ = sceneryCell(Math.max(z0, z1))
    let closest = Infinity
    let result: Scenery | undefined
    for (let z = minZ; z <= maxZ; z++) {
      for (let x = minX; x <= maxX; x++) {
        const bucket = this.scenery.get(sceneryKey(x, z))
        if (!bucket) continue
        for (const prop of bucket) {
          if (prop.health <= 0) continue
          const ox = x0 - prop.x
          const oz = z0 - prop.z
          const outside = ox * ox + oz * oz - prop.radius * prop.radius
          const along = ox * dx + oz * dz
          // An impact on the near face can push back toward the shooter.
          if (power === 0 && outside <= 0 && along >= 0) continue
          const discriminant = along * along - lengthSq * outside
          if (outside > 0 && (along >= 0 || discriminant < 0)) continue
          const fraction = outside <= 0 ? 0 : (-along - Math.sqrt(discriminant)) / lengthSq
          if (fraction < closest && fraction <= 1) {
            closest = fraction
            result = prop
          }
        }
      }
    }
    if (!result) return
    return { closest, result }
  }

  // At most eight fixed, ray-tested patches. Their parent removes them when
  // it breaks. Empty space and gaps above low cover never get floating marks.
  private readonly stains: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = []
  clearStains() {
    for (const stain of this.stains) stain.visible = false
  }

  stainCover(x: number, z: number, height: number, dx: number, dz: number, reach: number, tint: THREE.Color) {
    const d = Math.hypot(dx,dz)
    if (d < .001 || reach <= 0) return
    dx /= d
    dz /= d
    const prop = this.nearestScenery(x, z, x + dx * reach, z + dz * reach, 0)?.result
    const mesh = prop?.mesh
    if (!mesh?.visible) return
    mesh.updateWorldMatrix(true, false)
    const ray = new THREE.Raycaster(new THREE.Vector3(x, height, z), new THREE.Vector3(dx, 0, dz), 0, reach)
    const hit = ray.intersectObject(mesh, false)[0]
    if (!hit?.face) return
    let stain = this.stains.length >= 8 ? this.stains.shift() : undefined
    if (!stain) {
      const shape = new THREE.Shape()
      for (let i=0; i<36; i++) {
        const a = i * Math.PI / 18, radius = .61 + .22 * Math.sin(13*a) + .13 * Math.cos(7*a)
        const u = radius * Math.cos(a), v = radius * Math.sin(a)
        if (!i) shape.moveTo(u,v)
        else shape.lineTo(u,v)
      }
      stain = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      }))
      stain.name = 'Impact stain'
    }
    stain.visible = true
    stain.material.color.copy(tint).multiplyScalar(.69)
    stain.position.copy(mesh.worldToLocal(hit.point)).addScaledVector(hit.face.normal,.003)
    stain.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),hit.face.normal)
    stain.rotateZ(hit.distance * 18)
    const size = (.26 - .09 * hit.distance / reach) / Math.max(.1, mesh.scale.length() / Math.sqrt(3))
    stain.scale.set(size * 1.21, size, size)
    this.stains.push(stain)
    mesh.add(stain)
    return hit.distance
  }

  /** True where nothing solid stands within `room` metres. */
  open(x: number, z: number, room: number) {
    for (let cz = sceneryCell(z - room - 2); cz <= sceneryCell(z + room + 2); cz++)
      for (let cx = sceneryCell(x - room - 2); cx <= sceneryCell(x + room + 2); cx++)
        for (const prop of this.scenery.get(sceneryKey(cx, cz)) ?? [])
          if ((prop.x - x) ** 2 + (prop.z - z) ** 2 < (prop.radius + room) ** 2) return false
    const surveyed = this.landmark?.group.userData.afterworldOpen
    if (surveyed) return surveyed(x, z, room) as boolean
    // Use the court plan even offscreen, avoiding a ray through every masonry course.
    if (this.biome === 'gobekli' && this.landmark) return tepeSpace(x,z,room)
    // Gates, towers and other landmarks keep no list of their own: look down on the spot instead.
    const group = this.landmark?.group
    const near = group && this.underLandmark(group, x, z, room)
    if (!near?.length) return true
    // The spot itself, four points round its edge and four between them, nearer in: a slab hides from fewer.
    for (let i = 0; i < 9; i++) {
      const a = i < 5 ? (i * Math.PI) / 2 : ((i - 4.5) * Math.PI) / 2,
        r = i < 5 ? (i ? room : 0) : room * 0.62
      overhead.ray.origin.set(x + Math.cos(a) * r, 14, z + Math.sin(a) * r)
      if (overhead.intersectObjects(near, false).some((hit) => hit.point.y > 0.4)) return false
    }
    return true
  }

  /** The ground each piece of the landmark covers, as circles: x, z and radius. Pieces that lie flat are left out. */
  private readonly footprints = new WeakMap<THREE.Object3D, { mesh: THREE.Object3D; circles: number[] }[]>()
  /** What could stand here. Most spots are clear of everything, and looking down on every piece is slow. */
  private underLandmark(group: THREE.Object3D, x: number, z: number, room: number) {
    let prints = this.footprints.get(group)
    if (!prints) {
      prints = []
      const ball = new THREE.Sphere(),
        seat = new THREE.Matrix4()
      group.updateMatrixWorld()
      group.traverse((piece) => {
        const o = this.visibleGround?.landmarkSource(piece) ?? piece
        const { geometry, instanceMatrix, count = 1 } = o as THREE.InstancedMesh
        if (!geometry) return
        if (!geometry.boundingSphere) geometry.computeBoundingSphere()
        const circles: number[] = []
        for (let i = 0; i < (instanceMatrix ? count : 1); i++) {
          if (instanceMatrix) seat.fromArray(instanceMatrix.array, i * 16).premultiply(o.matrixWorld)
          else seat.copy(o.matrixWorld)
          const { center, radius } = ball.copy(geometry.boundingSphere!).applyMatrix4(seat)
          if (center.y + radius > 0.4) circles.push(center.x, center.z, radius)
        }
        prints!.push({ mesh: o, circles })
      })
      this.footprints.set(group, prints)
    }
    return prints
      .filter(({ circles }) => {
        for (let i = 0; i < circles.length; i += 3)
          if ((circles[i]! - x) ** 2 + (circles[i + 1]! - z) ** 2 < (circles[i + 2]! + room + 0.01) ** 2) return true
        return false
      })
      .map(({ mesh }) => mesh)
  }

  plant(x: number, z: number, yaw: number) {
    this.prints?.put(x, z, yaw, this.time)
    return this.prints?.surface ?? 'stone'
  }

  /** Brushes branches when a moving actor crosses a tree's base radius. */
  contact(x: number, z: number, movement: number) {
    if (!this.trunkMesh || !Number.isFinite(x) || !Number.isFinite(z) || !(movement > 0.18)) return
    const minX = sceneryCell(x - 0.66)
    const maxX = sceneryCell(x + 0.66)
    const minZ = sceneryCell(z - 0.66)
    const maxZ = sceneryCell(z + 0.66)
    for (let cellZ = minZ; cellZ <= maxZ; cellZ++) {
      for (let cellX = minX; cellX <= maxX; cellX++) {
        const bucket = this.scenery.get(sceneryKey(cellX, cellZ))
        if (!bucket) continue
        for (const prop of bucket) {
          if (!prop.tree || prop.health <= 0 || this.time - prop.lastEffect < 0.6) continue
          const dx = prop.x - x
          const dz = prop.z - z
          const distanceSq = dx * dx + dz * dz
          if (distanceSq > (prop.radius + 0.66) ** 2) continue
          const distance = Math.sqrt(distanceSq) || 1
          this.shakeTree(prop, distanceSq > 0 ? dx / distance : 0.6, dz / distance, 0.45 + Math.min(1, movement) * 0.5)
          return
        }
      }
    }
  }

  private updateSigns(group: THREE.Object3D, value: number) {
    if (group.userData.signs === value) return
    group.userData.signs = value
    if (group.userData.fresh) return
    for (const apply of group.userData.indicators ?? []) apply(value)
  }

  private *batchBuilding(group: THREE.Group, fresh?: HouseRaise) {
    // The forge keeps its moving vertices together at the end of each surface.
    const materials = new Map<THREE.Material, THREE.Mesh[]>()
    for (const object of group.children) {
      if (!(object instanceof THREE.Mesh) || object.material instanceof Array || object.userData.live) continue
      const parts = materials.get(object.material) ?? []
      parts.push(object)
      materials.set(object.material, parts)
    }
    for (const [material, parts] of materials) {
      if (parts.length < 2) continue
      if (group.name === 'forge') parts.sort((a,b) => Number(!!a.userData.drive) - Number(!!b.userData.drive))
      const copies: THREE.BufferGeometry[] = []
      for (const part of parts) {
        part.updateMatrix()
        copies.push(part.geometry.clone().applyMatrix4(part.matrix))
        if (copies.length % 12 === 0) yield
      }
      yield
      const geometry = mergeGeometries(copies)
      for (const copy of copies) copy.dispose()
      if (!geometry) continue
      if (group.name === 'forge') {
        const drive = bindDrive(geometry, parts)
        if (drive) group.userData.lives.push((t: number) => {
          if (group.userData.fresh) return
          const w = this.visibleGround
          const {x,z} = group.position
          if (w && w.left < w.right && (x < w.left || z < w.near || x > w.right || z > w.far)) return
          drive(t)
        })
      }
      if (group.name === 'home') bindCabinRoof(group, geometry, parts)
      const apply = bindSigns(geometry, parts)
      if (apply) {
        const indicators = (group.userData.indicators ??= [])
        indicators.push(apply)
        apply(fresh ? 0 : group.userData.signs)
      }
      fresh?.batch(geometry, parts)
      const merged = new THREE.Mesh(geometry, material)
      merged.receiveShadow = parts.some((part) => part.receiveShadow)
      merged.castShadow = parts.some((part) => part.castShadow)
      for (const part of parts) {
        group.remove(part)
        part.geometry.dispose()
      }
      group.add(merged)
    }
  }

  /** A single detached kit, never a second rendered house. Station
   * fittings can only be purchased on an already completed building. */
  prepareBuilding(name: House) {
    if (this.biome !== 'hideout') return
    const previous = this.buildingProgress[name]
    if (previous === undefined) return
    const stage = previous + 1
    if (this.preparing?.name !== name || this.preparing.stage !== stage)
      this.preparing = { name, stage, task: this.assemble(name, stage, previous) }
  }

  private *assemble(name: House, stage: number, oldStage?: number, training?: Parameters<typeof buildSteps>[4]) {
    const plot = name === 'hearth' ? undefined : PLOTS[name]
    const { group } = yield* buildSteps(name, stage, plot?.width, plot?.depth, training)
    if (plot) {
      group.position.set(plot.x, group.position.y, plot.z)
      // Three.js turns about +y, the opposite sign from the x/z survey.
      group.rotation.y = -plot.angle
    }
    const materials = new Set<THREE.Material>()
    for (const piece of group.children)
      if (piece instanceof THREE.Mesh && !piece.userData.live) materials.add(piece.material as THREE.Material)
    if (name !== 'hearth') for (const material of materials) this.cutAway(material)
    group.name = name
    const lamp = group.children.find((o) => o instanceof THREE.PointLight)
    if (lamp) {
      lamp.userData.house = true
      group.userData.lamp = lamp
    }
    group.userData.signs = 0
    const fresh = oldStage !== undefined && stage > oldStage ? new HouseRaise(group, oldStage) : undefined
    group.userData.fresh = fresh
    yield* this.batchBuilding(group, fresh)
    return group
  }

  setBuildings(
    buildings: Record<string, number>,
    surveyor = false,
    stations: StationRanks = {},
    signs: CampSigns = {},
    page: '' | 'names' | 'map' = '',
    letters = 0,
    homestead?: Homestead,
    souvenir?: number,
    survivors = 0,
    display?: WeaponDisplay,
    stationGifts?: ShipsLog['stations'],
  ) {
    if (this.biome !== 'hideout') return
    const stamp = page && page + (page === 'names' ? Number(surveyor) : letters)
    if (this.keepsake && this.keepsake.userData.stamp !== stamp) {
      this.keepsake.removeFromParent()
      this.disposeGroup(this.keepsake)
      this.keepsake = undefined
    }
    if (page && !this.keepsake) {
      this.keepsake = campKeepsake(page, surveyor, letters)
      this.keepsake.userData.stamp = stamp
      this.root.add(this.keepsake)
    }
    if (surveyor && !this.desk) {
      this.desk = makeSurveyDesk()
      this.root.add(this.desk)
    }
    if (this.desk) this.desk.visible = surveyor
    this.camp?.setBuildings(buildings)
    if (this.camp && this.landingSize !== survivors) {
      this.landingSize = survivors
      const root = this.camp
      // Only a home with a rescued passenger has a jetty. A chapter switch
      // during a download must never attach geometry to a disposed camp.
      void import('./crewLanding.ts').then(({ syncLanding }) => {
        if (root === this.camp && this.landingSize === survivors)
          this.floatLanding = syncLanding(root, survivors)
      }, () => {
        if (root === this.camp && this.landingSize === survivors) this.landingSize = -1
      })
    }
    for (const material of this.water) material.uniforms.working.value = buildings.stash >= 1 ? 1 : 0
    this.trimPlots?.(clearedPlots(buildings))
    const names = ['hearth', ...Object.keys(PLOTS)] as House[]
    for (const name of names) {
      const stage = Math.max(0, Math.floor(buildings[name] || 0))
      const oldStage = this.buildingProgress[name]
      const training = isStation(name) ? stations[name] : undefined
      const fitting = training ? training.mode + training.rank : ''
      const previous = this.campStructures.getObjectByName(name)
      if (oldStage === stage && this.fittings[name] === fitting) {
        if (previous) this.updateSigns(previous, signs[name] ?? 0)
        continue
      }
      this.fittings[name] = fitting
      if (previous) {
        this.construction = this.construction.filter((g) => g !== previous)
        this.disposeGroup(previous)
        this.campStructures.remove(previous)
      }
      this.buildingProgress[name] = stage
      if (!stage) continue
      const stored = this.storedHouses.get(name)
      if (stored && stored.stage === stage && stored.fitting === fitting) {
        this.updateSigns(stored.group, signs[name] ?? 0)
        this.campStructures.add(stored.group)
        continue
      }
      const pending = this.preparing
      const usePrepared = pending && pending.name === name && pending.stage === stage &&
        !fitting && oldStage === stage-1
      if (pending?.name === name) this.preparing = undefined
      let group = usePrepared ? pending.ready : undefined
      if (!group) {
        const task = usePrepared ? pending.task : this.assemble(name, stage, oldStage, training)
        let part = task.next()
        while (!part.done) part = task.next()
        group = part.value
      }
      this.updateSigns(group, signs[name] ?? 0)
      this.campStructures.add(group)
      const fresh: HouseRaise | undefined = group.userData.fresh
      if (fresh) {
        fresh.begin(group, this.time)
        this.construction.push(group)
      }
    }
    syncHomestead(this.campStructures.getObjectByName('home'), buildings.home >= 4 ? homestead : undefined, souvenir, display, stationGifts)
    // A reset or a different profile may omit buildings that used to stand.
    this.storedHouses.clear()
  }

  setCapsule(x: number, z: number, open = true) {
    this.removeCapsule()
    const { body, lid } = buildPod()
    this.capsule = body
    this.lid = lid
    body.position.set(x, 0, z)
    lid.position.x = open ? 1.11 : 0
    lid.rotation.z = open ? -0.14 : 0
    if (open) {
      // At home it has settled into the grass. It stands between Liv and the
      // camera, so it keeps to the length of a person instead of filling the view.
      body.scale.setScalar(0.62)
      body.position.y = -0.1
      body.rotation.y = -0.42
    }
    this.root.add(body)
  }

  /** Out of the picture while the camera stands behind it. */
  capsuleAside(away: boolean) {
    if (this.capsule) this.capsule.visible = !away
  }

  hatch(fraction: number) {
    if (!this.lid) return
    this.lid.position.x = 1.11 * fraction
    this.lid.rotation.z = -0.14 * fraction
  }

  removeCapsule() {
    if (!this.capsule) return
    this.disposeGroup(this.capsule)
    this.root.remove(this.capsule)
    this.capsule = this.lid = undefined
  }

  dispose() {
    this.clear()
    this.storedHouses.clear()
    this.scene.remove(this.root, ...this.lanterns.lights)
    this.scene.fog = null
    this.scene.background = null
  }

  private clear() {
    this.preparing = undefined
    this.trimPlots = undefined
    this.visibleGround = undefined
    this.prints = undefined
    this.disposeGroup(this.root)
    this.lamps.length = 0
    this.lanterns.clear()
    this.lampsReset = true
    // disposeGroup detaches the camp from the scene but leaves its child
    // assemblies intact. Never retain boards halfway through their drop.
    for (const group of this.campStructures.children) {
      if (!(group instanceof THREE.Group) || group.userData.fresh) continue
      this.storedHouses.set(group.name, {
        stage: this.buildingProgress[group.name],
        fitting: this.fittings[group.name],
        group,
      })
    }
    this.campStructures.clear()
    this.capsule = this.lid = undefined
    this.trail = undefined
    this.desk = undefined
    this.keepsake = undefined
    this.camp = undefined
    this.landingSize = 0
    this.floatLanding = undefined
    this.pond = undefined
    this.landmark = this.beacon = undefined
    this.beacons.clear()
    this.instrument = undefined
    this.sunlight = undefined
    this.construction = []
    this.buildingProgress = {}
    this.fittings = {}
    this.emitters = []
    this.water = []
    this.motes = undefined
    this.stains.length = 0
    this.shotMarks.length = 0
    this.scenery.clear()
    this.shakenTrees.clear()
    this.trunkMesh = undefined
    this.crownMesh = undefined
    this.debrisMesh = undefined
    this.debrisCursor = 0
    this.debrisActive = 0
    for (const fragment of this.debris) fragment.life = 0
  }

  /** Snapshot only for the paused map. A tree can occupy several collision cells. */
  surveyCover(radius: number): SurveyCover[] {
    const plans: readonly SurveyCover[] | undefined = this.landmark?.group.userData.afterworldSites?.(
      (child: THREE.Object3D) => this.visibleGround?.landmarkSource(child) ?? child,
    )
    const entries: SurveyCover[] = plans?.filter(p => p.x ** 2 + p.z ** 2 <= radius ** 2) ?? []
    for (const [cell, bucket] of this.scenery) {
      for (const prop of bucket) {
        if (prop.health <= 0 || prop.x ** 2 + prop.z ** 2 > radius ** 2) continue
        if (cell === sceneryKey(sceneryCell(prop.x), sceneryCell(prop.z)))
          entries.push({ x: prop.x, z: prop.z, radius: prop.radius, kind: prop.kind })
      }
    }
    return entries
  }

  private addScenery(prop: Scenery) {
    const minX = sceneryCell(prop.x - prop.radius)
    const maxX = sceneryCell(prop.x + prop.radius)
    const minZ = sceneryCell(prop.z - prop.radius)
    const maxZ = sceneryCell(prop.z + prop.radius)
    for (let z = minZ; z <= maxZ; z++) {
      for (let x = minX; x <= maxX; x++) {
        const key = sceneryKey(x, z)
        const bucket = this.scenery.get(key)
        if (bucket) bucket.push(prop)
        else this.scenery.set(key, [prop])
      }
    }
  }

  private destructible(mesh: THREE.Mesh, kind: 'rock' | 'crystal', height: number, radius: number) {
    this.stones.delete(mesh)
    this.addScenery({
      x: mesh.position.x,
      z: mesh.position.z,
      radius,
      kind,
      height,
      ground: terrainHeight(mesh.position.x, mesh.position.z),
      health: kind === 'crystal' ? 1.4 : 2.0,
      lastEffect: -Infinity,
      mesh,
    })
  }

  // Mark the surface actually hit. Parenting makes the marks disappear with a shattered prop.
  private readonly shotMarks: THREE.Mesh[] = []
  private markStone(prop: Scenery, x: number, z: number, dx: number, dz: number, power: number) {
    const mesh = prop.mesh
    if (!mesh || !mesh.visible) return
    mesh.updateWorldMatrix(true, false)
    const start = new THREE.Vector3(x - dx * prop.radius, prop.ground + Math.min(prop.height * .56, .94), z - dz * prop.radius)
    const hit = new THREE.Raycaster(start, new THREE.Vector3(dx, 0, dz)).intersectObject(mesh, false)[0]
    if (!hit?.face) return
    const mark = (this.shotMarks.length >= 40 && this.shotMarks.shift()) ||
      new THREE.Mesh(new THREE.CircleGeometry(1, 9),new THREE.MeshBasicMaterial({color:0x160e0b,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}))
    mark.position.copy(mesh.worldToLocal(hit.point)).addScaledVector(hit.face.normal,.002)
    mark.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),hit.face.normal)
    mark.scale.setScalar((.048+.025*power)/Math.max(.1,mesh.scale.length()/Math.sqrt(3)))
    this.shotMarks.push(mark)
    mesh.add(mark)
  }

  private strike(prop: Scenery, x: number, z: number, dx: number, dz: number, power: number) {
    if (prop.tree) {
      prop.health -= power
      if (prop.health <= 0) this.shakeTree(prop, dx, dz, 1)
      else if (this.time - prop.lastEffect >= 0.16) this.shakeTree(prop, dx, dz, Math.min(1.65, 0.65 + power * 0.36))
      return
    }
    prop.health -= power
    if (prop.health <= 0 && prop.mesh) {
      prop.mesh.visible = false
      this.emitDebris(prop.x, prop.ground + prop.height * 0.45, prop.z, dx, dz, prop.kind, 14)
    } else if (this.time - prop.lastEffect >= 0.09) {
      this.markStone(prop,x,z,dx,dz,power)
      this.emitDebris(x, prop.ground + Math.min(prop.height * 0.65, 1.15), z, -dx, -dz, prop.kind, 4)
    }
    prop.lastEffect = this.time
  }

  private shakeTree(prop: Scenery, dx: number, dz: number, intensity: number) {
    const tree = prop.tree
    if (!tree) return
    tree.nudgeX = dx * intensity
    tree.nudgeZ = dz * intensity
    // A push adds to the swing the tree is already in.
    tree.rushX += dx * intensity * 5.2
    tree.rushZ += dz * intensity * 5.2
    const fresh = this.time - prop.lastEffect > 0.1
    prop.lastEffect = this.time
    this.shakenTrees.add(prop)
    if (!fresh) return
    // Snow slides off the boughs first; elsewhere it is needles and bark.
    const snowed = this.biome === 'antarctica'
    this.emitDebris(
      prop.x,
      prop.ground + prop.height * 0.56,
      prop.z,
      dx,
      dz,
      'tree',
      (intensity > 1 ? 9 : 6) + (snowed ? 5 : 0),
      snowed ? POWDER : undefined,
    )
  }

  advanceTimber(dt: number, land: TimberImpact) {
    for (const prop of this.shakenTrees) {
      if (prop.health > 0) continue
      const tree = prop.tree!
      const previous = tree.age
      tree.age += dt
      if (previous < LANDING && tree.age >= LANDING) land(prop.x, prop.z, tree.nudgeX, tree.nudgeZ, prop.height)
    }
  }

  private treeStep = 0
  private readonly hinge = new THREE.Matrix4()
  private readonly fallAxis = new THREE.Vector3()

  private tipTree(prop: Scenery) {
    const tree = prop.tree!
    const scale = THREE.MathUtils.clamp((3.1 - tree.age) * 1.6, 0, 1)
    const base = prop.ground + 0.18
    this.hinge
      .makeRotationAxis(this.fallAxis.set(tree.nudgeZ, 0, -tree.nudgeX), timberAngle(tree.age))
      .setPosition(prop.x, base, prop.z)
    // Rotate the original transforms about the foot, preserving the crown offsets.
    for (let i = -1; i < tree.crowns.length; i++) {
      const trunk = i < 0
      this.matrix.copy(trunk ? tree.trunk : tree.crowns[i])
      const m = this.matrix.elements
      m[12] -= prop.x
      m[13] -= base
      m[14] -= prop.z
      this.matrix.premultiply(this.hinge)
      this.matrix.multiplyScalar(scale)
      this.matrix.elements[15] = 1
      this.matrix.elements[12] += (1 - scale) * prop.x
      this.matrix.elements[13] += (1 - scale) * base
      this.matrix.elements[14] += (1 - scale) * prop.z
      if (trunk) {
        if (scale === 0) this.matrix.makeScale(1, 0.34, 1).setPosition(prop.x, base, prop.z)
        this.trunkMesh!.put(tree.index, this.matrix)
      } else this.crownMesh!.put(tree.index * 3 + i, this.matrix)
    }
    if (scale === 0) this.shakenTrees.delete(prop)
  }

  private updateTrees() {
    if (!this.shakenTrees.size || !this.trunkMesh || !this.crownMesh) return
    for (const prop of this.shakenTrees) {
      const tree = prop.tree!
      if (prop.health <= 0) {
        this.tipTree(prop)
        continue
      }
      const dt = this.treeStep
      tree.rushX = (tree.rushX - tree.swayX * 62 * dt) * Math.exp(-2.1 * dt)
      tree.rushZ = (tree.rushZ - tree.swayZ * 62 * dt) * Math.exp(-2.1 * dt)
      tree.swayX = THREE.MathUtils.clamp(tree.swayX + tree.rushX * dt, -1, 1)
      tree.swayZ = THREE.MathUtils.clamp(tree.swayZ + tree.rushZ * dt, -1, 1)
      const { swayX: x, swayZ: z } = tree
      this.matrix.copy(tree.trunk)
      this.matrix.elements[12] += x * 0.16
      this.matrix.elements[14] += z * 0.16
      this.matrix.elements[4] += x * 0.36
      this.matrix.elements[6] += z * 0.36
      this.trunkMesh.put(tree.index, this.matrix)
      for (let i = 0; i < tree.crowns.length; i++) {
        this.matrix.copy(tree.crowns[i])
        // The top goes furthest and comes last, so the swing runs up through the tree.
        const lag = 0.022 * (i + 1),
          out = 0.42 + i * 0.27
        this.matrix.elements[12] += (x - tree.rushX * lag) * out
        this.matrix.elements[14] += (z - tree.rushZ * lag) * out
        this.matrix.elements[13] -= (x * x + z * z) * 0.16 * (i + 1)
        this.matrix.elements[4] += x * 0.2
        this.matrix.elements[6] += z * 0.2
        this.crownMesh.put(tree.index * 3 + i, this.matrix)
      }
      if (Math.abs(x) + Math.abs(z) < 0.006 && Math.abs(tree.rushX) + Math.abs(tree.rushZ) < 0.04) {
        tree.swayX = tree.swayZ = tree.rushX = tree.rushZ = 0
        this.shakenTrees.delete(prop)
      }
    }
    this.trunkMesh.settle()
    this.crownMesh.settle()
  }

  private setupDebris() {
    const mesh = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(1, 0),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84, flatShading: true }),
      DEBRIS_LIMIT,
    )
    mesh.count = 0
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    mesh.setColorAt(0, this.debrisColor.setHex(0xffffff))
    mesh.instanceColor?.setUsage(THREE.DynamicDrawUsage)
    this.debrisMesh = mesh
    this.root.add(mesh)
  }

  workImpact(x: number, z: number, wood: boolean, land = false) {
    this.emitDebris(x, land ? 0.25 : wood ? 1.6 : 0.8, z, 0, 0, wood ? 'tree' : 'rock', land ? 26 : 9)
    if (land) this.emitDebris(x, 0.16, z, 0, 0, 'rock', 9)
  }

  private emitDebris(
    x: number,
    y: number,
    z: number,
    dx: number,
    dz: number,
    kind: Scenery['kind'],
    count: number,
    colors = kind === 'tree' && this.biome === 'witchwood' ? AUTUMN : DEBRIS_COLORS[kind],
  ) {
    const random = this.debrisRandom
    const leaf = kind === 'tree'
    for (let i = 0; i < count; i++) {
      const fragment = this.debris[this.debrisCursor]
      if (fragment.life <= 0) this.debrisActive++
      this.debrisCursor = (this.debrisCursor + 1) % DEBRIS_LIMIT
      fragment.leaf = leaf
      fragment.life = 0.5 + random() * (leaf ? 1.25 : 0.78)
      fragment.x = x + (random() - 0.5) * (leaf ? 1.55 : 0.24)
      fragment.y = y + random() * (leaf ? 0.55 : 0.16)
      fragment.z = z + (random() - 0.5) * (leaf ? 1.55 : 0.24)
      fragment.vx = dx * (0.4 + random() * 1.4) + (random() - 0.5) * 3
      fragment.vz = dz * (0.4 + random() * 1.4) + (random() - 0.5) * 3
      fragment.vy = leaf ? random() * 1.1 + 0.15 : random() * 4.1 + 0.7
      fragment.spin = random() * 6.28
      fragment.size = (leaf ? 0.075 : 0.09) + random() * (leaf ? 0.1 : 0.13)
      fragment.color = colors[i % colors.length]
    }
  }

  private updateDebris(delta: number) {
    const mesh = this.debrisMesh
    if (!mesh || (!this.debrisActive && !mesh.count)) return
    let count = 0
    for (const fragment of this.debris) {
      if (fragment.life <= 0) continue
      fragment.life -= delta
      if (fragment.life <= 0) {
        this.debrisActive--
        continue
      }
      fragment.vy -= delta * (fragment.leaf ? 3.8 : 13)
      fragment.x += fragment.vx * delta
      fragment.y += fragment.vy * delta
      fragment.z += fragment.vz * delta
      const ground = terrainHeight(fragment.x, fragment.z) + 0.075
      if (fragment.y < ground) {
        fragment.y = ground
        fragment.vy *= -0.29
        fragment.vx *= 0.72
        fragment.vz *= 0.72
      }
      fragment.spin += delta * (fragment.leaf ? 5.7 : 9.2)
      const size = fragment.size * Math.min(1, fragment.life * 4.5)
      this.debrisTransform.position.set(fragment.x, fragment.y, fragment.z)
      this.debrisTransform.rotation.set(fragment.spin, fragment.spin * 0.63, fragment.spin * 0.27)
      this.debrisTransform.scale.set(size, size * (fragment.leaf ? 0.24 : 0.83), size * (fragment.leaf ? 0.62 : 0.72))
      this.debrisTransform.updateMatrix()
      mesh.setMatrixAt(count, this.debrisTransform.matrix)
      mesh.setColorAt(count, this.debrisColor.setHex(fragment.color))
      count++
    }
    mesh.count = count
    uploadBatch(mesh)
  }

  private disposeGroup(group: THREE.Object3D) {
    const geometries = new Set<THREE.BufferGeometry>()
    const materials = new Set<THREE.Material>()
    group.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.LineSegments) {
        geometries.add(object.geometry)
        for (const material of [object.material].flat()) materials.add(material)
      }
      // Sprites share one quad; only their own materials go.
      if (object instanceof THREE.Sprite) materials.add(object.material)
      if (object instanceof THREE.DirectionalLight || object instanceof THREE.PointLight) object.shadow.dispose()
      if (object instanceof THREE.InstancedMesh) object.dispose()
    })
    for (const geometry of geometries) geometry.dispose()
    const textures = new Set<THREE.Texture>()
    for (const material of materials) {
      if (material instanceof THREE.MeshStandardMaterial) {
        // The photographed materials belong to the whole game and stay on the card.
        for (const map of [material.map, material.bumpMap]) if (map && !map.userData.shared) textures.add(map)
      }
      material.dispose()
    }
    for (const texture of textures) texture.dispose()
    group.clear()
  }

  private lamp(color: number, strength: number, distance: number, x: number, y: number, z: number) {
    const light = lamp(color, strength, distance)
    light.position.set(x, y, z)
    this.root.add(light)
    this.emitters.push({ light, intensity: strength, phase: x + z })
  }

  private rock(
    material: THREE.Material,
    seed: number,
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    angle: number,
    y = 0,
    shape?: Parameters<typeof hewnStone>[4],
  ) {
    const mesh = new THREE.Mesh(hewnStone(seed, w, h, d, shape), material)
    mesh.position.set(x, y + h / 2, z)
    mesh.rotation.y = angle
    mesh.castShadow = true
    mesh.receiveShadow = true
    this.root.add(mesh)
    this.stones.add(mesh)
    return mesh
  }
  /** Stones of the place now being built that nothing will ever move or break. */
  private readonly stones = new Set<THREE.Mesh>()
  /** A ring of forty stones is forty drawings, and forty more for the shadows. Neighbours become one. */
  private settleStones() {
    const heaps = new Map<string, THREE.Mesh[]>()
    for (const stone of this.stones) {
      const { x, z } = stone.position
      const place = [
        (stone.material as THREE.Material).uuid,
        stone.receiveShadow,
        Math.floor(x / 14 + 0.5),
        Math.floor(z / 14 + 0.5),
      ].join()
      const heap = heaps.get(place)
      if (heap) heap.push(stone)
      else heaps.set(place, [stone])
    }
    this.stones.clear()
    for (const heap of heaps.values()) {
      if (heap.length < 2) continue
      for (const stone of heap) {
        stone.updateMatrix()
        stone.geometry.applyMatrix4(stone.matrix)
      }
      const geometry = mergeGeometries(heap.map((stone) => stone.geometry))
      if (!geometry) throw new Error('Stones of one place differ in what they are made of')
      const [first] = heap
      const whole = new THREE.Mesh(geometry, first!.material)
      whole.castShadow = true
      whole.receiveShadow = first!.receiveShadow
      for (const stone of heap) {
        this.root.remove(stone)
        stone.geometry.dispose()
      }
      this.root.add(whole)
    }
  }

  private cutAway(material: THREE.Material, tree = false) {
    cutAway(material, tree)
  }

  /** Count the trees that hide Liv: her own cell and the two nearer the camera hold every candidate. */
  private lookThrough() {
    const { x, y: z } = this.hero
    for (let cellZ = sceneryCell(z); cellZ <= sceneryCell(z + 5.5); cellZ++)
      for (let cellX = sceneryCell(x - 2.2); cellX <= sceneryCell(x + 2.2); cellX++) {
        const bucket = this.scenery.get(sceneryKey(cellX, cellZ))
        if (!bucket) continue
        for (const { tree, health } of bucket) {
          if (!tree || health <= 0) continue
          for (const { elements: m } of tree.crowns)
            if (sight.crown(m[12], m[13], m[14], Math.hypot(m[0], m[2]))) {
              sight.tree()
              break
            }
        }
      }
  }

  private isle(site: Isle, random: () => number, radius: number) {
    const { group, trimmed } = isleScenery(site, random, this.wind, { value: this.hero }, radius, (material) =>
      this.cutAway(material),
    )
    this.root.add(group)
    this.visibleGround?.register(...trimmed)
    if (site === 'abbey') {
      this.lamp(0x8fe8ff, 26, 11, 0, 2.6, 0)
      this.lamp(0xffb45a, 24, 9, 0, 2.6, -19.4)
    } else if (site === 'blakulla') {
      this.lamp(0xff6a24, 36, 14, 0, 1.6, 0)
      this.lamp(0xffb060, 30, 12, 0, 3.4, -29)
    } else
      for (const [x, z] of [
        [8, 4.8],
        [-9, 5.2],
        [9.9, -7.8],
      ] as const)
        this.lamp(0xffa348, 20, 8.5, x, 2.3, z)
  }

  private stoneMaterial(theme: Theme) {
    const material = matte(new THREE.MeshStandardMaterial({ color: theme.stone, roughness: 0.91, vertexColors: true }))
    if (theme !== themes.hideout) this.cutAway(material)
    return weathered(material, { map: 'rock', span: 2.7 })
  }

  private *rockClusters(theme: Theme, random: () => number, ice: boolean): Work {
    const color = new THREE.Color(ice ? 0x99c3cb : theme.stone).multiplyScalar(1.13)
    const material = new THREE.MeshStandardMaterial({ color, roughness: ice ? 0.52 : 0.94, vertexColors: true })
    if (!ice) matte(material)
    this.cutAway(material)
    weathered(material, { map: 'rock', span: 2.3 })
    for (let i = 0; i < 12; i++) {
      const angle = ((i + 0.25 + random() * 0.5) * Math.PI * 2) / 12
      const distance = outcropRadius(random)
      const x = Math.cos(angle) * distance
      const z = Math.sin(angle) * distance
      const width = 0.95 + random() * 0.92
      const height = 0.72 + random() * 0.48
      const depth = 1.0 + random() * 0.53
      if (theme === themes.gobekli && inCut(x,z,2)) continue
      const mesh = this.rock(material, 420 + i, x, z, width, height, depth, angle, terrainHeight(x, z))
      this.destructible(mesh, ice ? 'crystal' : 'rock', height, Math.min(width, depth) * 0.51)
      yield
    }
  }

  private *ring(theme: Theme, random: () => number, ground: THREE.PlaneGeometry): Work {
    const stone = this.stoneMaterial(theme)
    const ruins = [1, 3, 5, 6, 10, 11, 12, 16, 20, 21, 22, 24, 26, 29]
    const lintels = new Set([5, 10, 11, 20, 21])
    for (const index of ruins) {
      const angle = (index * Math.PI * 2) / 30
      const x = Math.cos(angle) * 10.0
      const z = Math.sin(angle) * 10.0
      const height = 3.32 + random() * 0.67
      const upright = this.rock(
        stone,
        230 + index,
        x,
        z,
        1.22 + random() * 0.38,
        height,
        0.89 + random() * 0.28,
        Math.PI / 2 - angle,
        0,
        UPRIGHT,
      )
      groundSpot(ground, x, z, 1.65)
      upright.rotation.z = (random() - 0.5) * 0.11
      if (lintels.has(index)) {
        const joint = angle + Math.PI / 30
        this.rock(
          stone,
          730 + index,
          Math.cos(joint) * 9.94,
          Math.sin(joint) * 9.94,
          3.05,
          0.66,
          1.13,
          Math.PI / 2 - joint,
          3.45,
          LINTEL,
        )
      }
      yield
    }
    const inner = [0.2, 2.2, 3.6, 4.9]
    for (let i = 0; i < inner.length; i++) {
      const angle = inner[i]
      const x = Math.cos(angle) * 6.55
      const z = Math.sin(angle) * 6.55
      const dx = Math.sin(angle) * 1.23
      const dz = -Math.cos(angle) * 1.23
      const height = 4.15 + i * 0.19
      this.rock(stone, 440 + i, x - dx, z - dz, 1.38, height, 1.1, Math.PI / 2 - angle + 0.08, 0, UPRIGHT)
      this.rock(stone, 550 + i, x + dx, z + dz, 1.37, height - 0.12, 1.13, Math.PI / 2 - angle, 0, UPRIGHT)
      groundSpot(ground, x - dx, z - dz, 1.7)
      groundSpot(ground, x + dx, z + dz, 1.7)
      if (i !== 0) this.rock(stone, 660 + i, x, z, 4.04, 0.65, 1.25, Math.PI / 2 - angle, height - 0.04, LINTEL)
      yield
    }
    for (let i = 0; i < 13; i++) {
      const angle = random() * Math.PI * 2
      const distance = outcropRadius(random)
      const width = 0.45 + random() * 1.3
      const height = 0.28 + random() * 0.62
      const depth = 0.5 + random() * 0.95
      const mesh = this.rock(
        stone,
        900 + i,
        Math.cos(angle) * distance,
        Math.sin(angle) * distance,
        width,
        height,
        depth,
        angle,
      )
      if (height >= 0.48) this.destructible(mesh, 'rock', height, Math.min(width, depth) * 0.52)
      yield
    }
    const altar = this.rock(stone, 970, 0, 0, 3.4, 0.32, 2.35, -0.46, 0, { round: 0.2, bite: 0.1, cuts: 6, steps: 11 })
    groundSpot(ground, 0, 0, 2.92)
    altar.receiveShadow = false
    this.sigil(theme.glow, 0, 0, 4.2, 0.013)
    this.sigil(theme.glow, 0, 0, 0.89, 0.34)
    this.lamp(theme.glow, 47, 13, 0, 2.1, 0)
    this.lamp(0xd38c53, 54, 13, -9, 1.45, 5)
    this.rock(stone, 622, -11.8, -15.0, 1.1, 3.0, 1.0, 0.16, terrainHeight(-11.8, -15.0), UPRIGHT)
  }

  private *underground(theme: Theme, random: () => number, vault: boolean): Work {
    const stone = matte(new THREE.MeshStandardMaterial({ color: theme.stone, roughness: 0.9, vertexColors: true }))
    this.cutAway(stone)
    weathered(stone, { map: 'rock', span: 3.1 })
    const count = vault ? 39 : 48
    const walls = new THREE.InstancedMesh(
      unitStone(vault ? 121 : 241, 4.8, 6.2, 4.6, { round: 0.3, cuts: 13, steps: 9 }),
      stone,
      count,
    )
    yield
    const transform = new THREE.Object3D()
    for (let index = 0; index < count; index++) {
      const angle = (index * Math.PI * 2) / count
      const radius = this.root.userData.radius + 4.5 + random() * 2.5
      const height = 4.5 + random() * 3.5
      transform.position.set(Math.cos(angle) * radius, height / 2 - 0.9, Math.sin(angle) * radius)
      transform.scale.set(3.6 + random() * 2.6, height, 3.3 + random() * 2.6)
      transform.rotation.set(0, -angle + (random() - 0.5) * 0.4, (random() - 0.5) * 0.26)
      transform.updateMatrix()
      walls.setMatrixAt(index, transform.matrix)
    }
    walls.castShadow = true
    walls.receiveShadow = true
    this.root.add(walls)
    this.visibleGround?.register(walls)
    if (vault) {
      this.root.add(archiveInlay())
    } else {
      this.lamp(theme.glow, 35, 10, -5, 1.8, -8)
      this.lamp(theme.glow, 28, 8, 7, 1.6, 8)
      for (let index = 0; index < 14; index++) {
        const angle = random() * Math.PI * 2
        const radius = outcropRadius(random)
        const width = 0.9 + random() * 2.2
        const height = 0.4 + random() * 0.75
        const depth = 0.8 + random() * 1.8
        const rock = this.rock(
          stone,
          320 + index,
          Math.cos(angle) * radius,
          Math.sin(angle) * radius,
          width,
          height,
          depth,
          angle,
        )
        if (height >= 0.55) this.destructible(rock, 'rock', height, Math.min(width, depth) * 0.55)
        yield
      }
    }
  }

  private sigil(color: number, x: number, z: number, radius: number, y: number) {
    const verts: number[] = []
    const segment = (x1: number, z1: number, x2: number, z2: number) => verts.push(x1, y, z1, x2, y, z2)
    const at = (r: number, angle: number) => [x + Math.cos(angle) * r, z + Math.sin(angle) * r] as const
    for (let n = 0; n < 72; n++) {
      const angle = (n * Math.PI * 2) / 72
      if (n % 6 < 5) segment(...at(radius, angle), ...at(radius, angle + (Math.PI * 2) / 72))
      if (n % 4 === 0) {
        segment(...at(radius * 1.02, angle), ...at(radius * 1.12, angle))
        segment(...at(radius * 0.92, angle - 0.035), ...at(radius * 0.92, angle + 0.035))
      }
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
    this.root.add(
      new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.66 })),
    )
  }

  private *forest(theme: Theme, random: () => number, warm: boolean): Work {
    // These inner copses sit in the gaps between the harvest sites.
    const copses = [
      [6.2, 16.9],
      [14.8, 17.6],
      [19.9, 11.5],
      [16.2, 2.8],
      [22.7, -4],
      [19.9, -11.5],
      letterPine,
      [7.9, -21.6],
      [-14.8, -17.6],
      [-19.9, -11.5],
      [-22.7, -4],
      [-17.7, 3.1],
      [-12.6, 7.3],
      [-9.3, 11.1],
      [-7.9, 21.6],
      // Frame the paths between houses. Keep the centre and the bridge sightline open.
      [-11.26, -1.42],
      [-9.74, 2.55],
      [-4.68, 3.13],
      [-4.39, -11.54],
      [-8.26, 8.85],
      [-0.88, 10.2],
      [3.78, 10.73],
      [11.24, 3.73],
      [11.02, -3.85],
      [2.36, -10.82],
      [-5.47, -8.13],
      [-5.86, -9.36],
      [-11.87, 4.12],
      [-11.74, -7.55],
      [7.6, 8.24],
      [9.08, 6.72],
      [1.01, 11.6],
      [12.26, 1.29],
      [-2.33, -12.98],
    ]
    const count = 188
    const trunks = new THREE.InstancedMesh(
      trunk(),
      matte(new THREE.MeshStandardMaterial({ color: 0x5e5243, roughness: 1, map: detail('bark') })),
      count,
    )
    const crowns = new THREE.InstancedMesh(whorl(), crownMaterial(), count * 3)
    trunks.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    crowns.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    const dummy = new THREE.Object3D()
    const color = new THREE.Color(theme.forest)
    const wood = theme === themes.witchwood
    const jade = new THREE.Color(warm ? 0x7d7937 : wood ? 0xf0a232 : 0x537444)
    const leaf = new THREE.Color()
    this.cutAway(trunks.material, true)
    this.cutAway(crowns.material, true)
    needles(crowns.material)
    yield
    for (let i = 0; i < count; i++) {
      if (i % 60 === 59) yield
      const angle = i * 2.39996
      let radius = warm ? FIELD_RADIUS + 1.75 + random() ** 2 * 11 : 19 + Math.sqrt(random()) * 28
      if (!warm && radius > 22 && radius < 33) radius += 11
      let x = Math.cos(angle) * radius
      let z = Math.sin(angle) * radius
      if (warm && i < copses.length) {
        x = copses[i][0]
        z = copses[i][1]
      } else if (!warm && !wood && i < 40) {
        z = 17 + i * 0.8
        x = trailX(z) + (i % 2 ? 1 : -1) * (5.4 + random() * 6.7)
      }
      if (!warm && !wood && z > 14 && Math.abs(x - trailX(z)) < 5.2) x = trailX(z) + (x < trailX(z) ? -6 : 6)
      if (warm && Math.abs(x) < 5.6 && z < -FIELD_RADIUS && z > -FIELD_RADIUS - 5) x += x < 0 ? -5.6 : 5.6
      radius = Math.hypot(x, z)
      const y = terrainHeight(x, z, !warm && !wood, warm)
      const height = warm && radius < CAMP_RADIUS
        ? 2.35 + random() * 1.31
        : 3.4 + random() * (warm && radius < FIELD_RADIUS ? 1.9 : 4.1)
      color
        .setHex(theme.forest)
        .lerp(jade, random() ** 1.4)
        .multiplyScalar(1.45)
      dummy.rotation.set(0, random() * 6.28, (random() - 0.5) * 0.09)
      dummy.position.set(x, y + height * 0.44, z)
      dummy.scale.setScalar(1)
      dummy.scale.y = height * 0.88
      dummy.updateMatrix()
      trunks.setMatrixAt(i, dummy.matrix)
      const tree =
        radius < (warm ? FIELD_RADIUS : CAMPAIGN_RADIUS)
          ? {
              index: i,
              trunk: dummy.matrix.clone(),
              crowns: [] as THREE.Matrix4[],
              nudgeX: 0,
              nudgeZ: 0,
              swayX: 0,
              swayZ: 0,
              rushX: 0,
              rushZ: 0,
              age: 0,
            }
          : undefined
      const spread = 0.65 + random() * 0.55
      for (let k = 0; k < 3; k++) {
        const r = (1.3 - k * 0.27) * spread * height * 0.22
        dummy.position.set(x + (random() - 0.5) * 0.45, y + height * (0.51 + k * 0.19), z + (random() - 0.5) * 0.45)
        dummy.scale.set(r, height * (0.27 - k * 0.034), r)
        dummy.updateMatrix()
        crowns.setMatrixAt(i * 3 + k, dummy.matrix)
        if (tree) tree.crowns.push(dummy.matrix.clone())
        crowns.setColorAt(i * 3 + k, leaf.copy(color).multiplyScalar(0.6 + random() * 0.46 + k * 0.37))
      }
      if (tree)
        this.addScenery({
          x,
          z,
          height,
          ground: y,
          radius: 0.31,
          kind: 'tree',
          health: PINE_STRENGTH,
          lastEffect: -Infinity,
          tree,
        })
    }
    trunks.receiveShadow = true
    trunks.castShadow = true
    crowns.receiveShadow = true
    crowns.castShadow = true
    this.trunkMesh = new Grove(trunks, 1)
    this.crownMesh = new Grove(crowns, 3)
    this.visibleGround?.watch(this.trunkMesh.window, this.crownMesh.window)
    this.root.add(trunks, crowns)
  }

  private *groundCover(theme: Theme, random: () => number, grassy: boolean, ground: THREE.PlaneGeometry): Work {
    if (grassy) {
      yield* this.meadow(theme === themes.hideout, random, theme === themes.witchwood)
      return
    }
    const mesh = new THREE.InstancedMesh(
      unitStone(77, 1, 0.8, 0.85, { round: 0.95, cuts: 5, steps: 3 }).scale(0.64, 0.64, 0.64),
      weathered(matte(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, vertexColors: true })), {
        map: 'rock',
        span: 1.7,
      }),
      490,
    )
    const dummy = new THREE.Object3D()
    const color = new THREE.Color(theme.stone)
    const glow = new THREE.Color(theme.glow), tint = new THREE.Color()
    yield
    for (let i = 0; i < mesh.count; i++) {
      if (i % 160 === 159) yield
      const angle = random() * Math.PI * 2
      const radius = 3.6 + Math.sqrt(random()) * 38
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius
      let scale = 0.34 + random() * 1.49
      if (theme === themes.gobekli && inCut(x,z,.9)) scale *= .058
      else if (Math.abs(x + Math.sin(z * 0.14) * 2.7) < 1.4 && z > 1) scale *= 0.36
      dummy.position.set(x, terrainHeight(x, z) - 0.02, z)
      dummy.rotation.set((x % 1) * 0.5, random() * 6.28, (z % 1) * 0.5)
      dummy.scale.set(scale, scale * 0.55, scale * (0.7 + Math.abs(x % 1) * 0.5))
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      mesh.setColorAt(i, tint.copy(color).lerp(glow, random() * 0.22).multiplyScalar(0.7 + random() * 1.3))
      // These small fixed stones never enter the shadow pass. Settle them
      // into the existing vertex colours once, before the first upload.
      if (scale >= .64) groundSpot(ground, x, z, .41 + .75 * scale)
    }
    mesh.receiveShadow = true
    this.visibleGround?.register(mesh)
    this.root.add(mesh)
  }

  private *meadow(camp: boolean, random: () => number, wood = false): Work {
    // Wind, steps, shots and blades all reach the grass on the card, through the field in turf.ts.
    const grass = new THREE.BufferGeometry()
    const stalks: number[] = [],
      starts: number[] = [],
      indices: number[] = []
    const hues: number[] = []
    for (let i = 0; i < 6; i++) {
      const a = i * 2.39
      const x = Math.sin(a),
        z = Math.cos(a)
      const reach = 0.1 + random() * 0.27,
        height = 0.2 + random() * 0.34,
        mid = 0.09 + (reach - 0.09) * 0.3
      // Fine stems alternate with folding blades. Store only vertices the
      // index actually references. A narrow, curved tip catches the sun.
      const j = stalks.length / 3
      starts.push(j)
      const half = .022 + height * .028
      const curl = .14 * (reach - height * .46)
      stalks.push(
        x * .09 - z * half, 0, z * .09 + x * half,
        x * .09 + z * half, 0, z * .09 - x * half,
      )
      hues.push(.11, .23, .19, .16, .29, .21)
      if (i % 2) indices.push(j, j + 1, j + 2)
      else {
        const width = half * .68
        stalks.push(
          x * mid - z * width, height * .61, z * mid + x * width,
          x * mid + z * width, height * .61, z * mid - x * width,
        )
        hues.push(.45, .68, .39, .73, .81, .56)
        indices.push(j, j + 1, j + 2, j + 2, j + 1, j + 3, j + 2, j + 3, j + 4)
      }
      stalks.push(x * reach - z * curl, height, z * reach + x * curl)
      hues.push(1 + .26 * (height - .3), 1, .84)
    }
    grass.setIndex(indices)
    grass.setAttribute('position', new THREE.Float32BufferAttribute(stalks, 3))
    grass.setAttribute('color', new THREE.Float32BufferAttribute(hues, 3))
    grassStems(grass, starts)
    const leaves = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })
    bowing(leaves, this.grassTime)
    const tufts = new THREE.InstancedMesh(grass, leaves, 12800)
    const petals = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: true })
    bowing(petals, this.grassTime, 'flower')
    const blooms = new THREE.InstancedMesh(blossom(), petals, 1350)
    const gravel = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1),
      new THREE.MeshLambertMaterial({ flatShading: true }),
      560,
    )
    tufts.name = 'wind-grass'
    yield* this.plantMeadow(camp, random, tufts, blooms, gravel, wood)
  }

  private *plantMeadow(
    camp: boolean,
    random: () => number,
    tufts: THREE.InstancedMesh,
    blooms: THREE.InstancedMesh,
    gravel: THREE.InstancedMesh,
    wood: boolean,
  ): Work {
    const petals = wood ? [0xd9b8ff, 0xfff0c8, 0x9fb4ff] : [0xffc15e, 0xffeaae, 0xff7341, 0xc499ee, 0xc2ded7]
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    const shoots = new THREE.Color(camp ? 0xb9c745 : wood ? 0xf2b04a : 0xb4ca68)
    let ix = 0,
      flower = 0,
      chip = 0
    for (let i = 0; i < 17100 && ix < tufts.count; i++) {
      if (i % 600 === 599) yield
      const a = random() * Math.PI * 2
      const r = Math.sqrt(random()) * (camp ? 29 : i % 3 ? 41 : 23)
      let x = Math.sin(a) * r,
        z = Math.cos(a) * r
      if (!camp && !wood && i % 2 === 0) {
        z = 10 + random() * 39
        x = trailX(z) + (random() - 0.5) * 18
      }
      const distance = Math.hypot(x, z)
      // The wood has no path. It has a maze, and glades that open where they please.
      const path = wood
        ? 1.2 +
          1.5 * Math.sin(x * 0.21 + z * 0.13) * Math.sin(z * 0.19 - x * 0.09) +
          Math.min(1.2, (distance - 7.2) * 0.4)
        : pathDistance(x, z, camp)
      const patch = Math.sin(x * 1.82 + z * 0.8) * Math.sin(z * 2.31 - x * 0.28)
      const edge = THREE.MathUtils.smoothstep(path + patch * 0.48, 0.58, 2.27)
      if (camp && (nearBrook(x, z, 0.26) || Math.hypot(x - DEPARTURE.x, z - DEPARTURE.y) < 1.07 ||
        (z < -FIELD_RADIUS+.66 && ((x-.2)/5.08)**2+((z+FIELD_RADIUS+1.51)/2.17)**2<1))) continue
      if (chip < gravel.count && path < 1.83 && random() < 0.46) {
        const size = 0.035 + random() ** 2 * 0.18
        dummy.position.set(x, -0.02, z)
        dummy.rotation.set(0, a, 0)
        dummy.scale.set(size, size * 0.39, size * 0.71)
        dummy.updateMatrix()
        gravel.setMatrixAt(chip, dummy.matrix)
        gravel.setColorAt(chip++, color.setHex(0x9c927c).multiplyScalar(0.45 + random() * 0.94))
      }
      if (wood && Math.hypot(x + 3, z + 9.5) < 2.6) continue
      if (!camp && !wood && (Math.abs(z - streamZ(x)) < 1.36 || Math.hypot(x, z - TRAIL.capsule.y) < 1.9)) continue
      if (camp && Math.hypot(x - TRADE_POST.x, z - TRADE_POST.y) < 2.3) continue
      if (camp && Math.hypot(x - RELIQUARY.x, z - RELIQUARY.z) < 1.15) continue
      if (edge < 0.14 && random() > 0.14) continue
      const height =
        (0.25 + 0.92 * edge) *
        (0.8 + random() * 0.62 + patch * 0.48) *
        (distance < 3.2 ? 0.35 : distance < 10.1 ? 0.66 : 1)
      dummy.position.set(x, -0.043, z)
      dummy.rotation.set(0, random() * 6.28, 0)
      dummy.scale.setScalar(Math.max(0.08, height))
      dummy.updateMatrix()
      tufts.setMatrixAt(ix, dummy.matrix)
      // Neighbouring blades share a patch of new growth, with darker
      // short stems at the worn margins. Preserve the seeded placement.
      const tint = .65 * random() ** 1.54 + .17 * (1 + patch)
      color.setHex(camp ? 0x437749 : wood ? 0x8c3f2c : 0x42886c).lerp(shoots, tint)
      tufts.setColorAt(ix++, color.multiplyScalar(.75 + .14 * edge + random() * .36))
      if (flower + 3 <= blooms.count && height > 0.61 && patch > 0.36 && random() < 0.23) {
        const petal = petals[Math.abs(Math.round(x * 0.22 + z * 0.76)) % petals.length]
        for (let n = 0; n < 3; n++) {
          const angle = a + n * 2.094
          const size = 0.037 + random() * 0.059
          dummy.position.set(x + Math.cos(angle) * 0.16, height * (0.15 + random() * 0.12), z + Math.sin(angle) * 0.16)
          dummy.scale.set(size, size * 0.67, size * 0.84)
          dummy.updateMatrix()
          blooms.setMatrixAt(flower, dummy.matrix)
          blooms.setColorAt(flower++, color.setHex(petal))
        }
      }
    }
    tufts.count = ix
    blooms.count = flower
    gravel.count = chip
    tufts.receiveShadow = blooms.receiveShadow = gravel.receiveShadow = true
    if (camp) this.trimPlots = this.visibleGround?.registerPlots(campFootprint, tufts, blooms, gravel)
    else this.visibleGround?.register(tufts, blooms, gravel)
    this.root.add(tufts, blooms, gravel)
  }

  private *crystals(theme: Theme, random: () => number): Work {
    const pillar = new THREE.MeshStandardMaterial({
      color: 0x8f8bd0,
      emissive: 0x1c1650,
      emissiveIntensity: 0.7,
      roughness: 0.7,
      vertexColors: true,
    })
    this.cutAway(pillar)
    weathered(pillar, { map: 'rock', span: 2.2 })
    const shapes = [spire(131), spire(137), spire(139)]
    yield
    for (let i = 0; i < 19; i++) {
      const angle = random() * Math.PI * 2
      const radius = outcropRadius(random)
      const height = 1.0 + random() * 4.0
      const mesh = new THREE.Mesh(shapes[i % 3], pillar)
      mesh.position.set(Math.cos(angle) * radius, height * 0.62, Math.sin(angle) * radius)
      mesh.scale.set(1.25 * height ** 0.8, height * 1.35, 1.25 * height ** 0.8)
      mesh.rotation.set(Math.sin(angle) * 0.13, angle, -0.12)
      mesh.castShadow = mesh.receiveShadow = true
      this.root.add(mesh)
      if (radius < CAMPAIGN_RADIUS) this.destructible(mesh, 'crystal', height, height * 0.25)
    }
    this.sigil(theme.glow, 0, 0, 4.1, 0.018)
    this.lamp(theme.glow, 34, 15, 0, 1.9, 0)
  }

  /** Bake just the ground spill of the stationary lanterns. Local lights remain
   * available for the fires, even on a phone with only two light slots. */
  private lightLanes(ground: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>) {
    const { geometry, material } = ground
    const { position } = geometry.attributes
    const strength = new Float32Array(position.count)
    const spot = (x: number, z: number, reach: number) => groundSpot(geometry, x, z, reach, strength)
    for (const [x,z,h] of GUIDE_LAMPS) spot(x,z,1.1 + h*.37)
    const b = BRIDGES[0]
    for (const dx of [-1,1]) for (const dz of [-1,1])
      spot(b + dx*(deckWidth(b)/2-.054),MILL.z + dz*(deckLength(b)/2-.16),1.31)
    geometry.setAttribute('lanternSpill',new THREE.BufferAttribute(strength,1))
    const weather = material.onBeforeCompile
    material.customProgramCacheKey = () => 'village-lanes'
    material.onBeforeCompile = (shader,renderer) => {
      weather.call(material,shader,renderer)
      shader.uniforms.lampLevel = this.pathGlow
      shader.vertexShader = 'attribute float lanternSpill; varying float lamplit;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlamplit = lanternSpill;')
      shader.fragmentShader = 'uniform float lampLevel; varying float lamplit;\n' +
        shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(.34,.119,.021)*lampLevel*lamplit*lamplit*(.6 + diffuseColor.r);`)
    }
  }

  private waterSurface(geometry: THREE.PlaneGeometry, kind: 'lake' | 'brook' | 'cascade') {
    const waterfall = kind === 'cascade'
    const material = new THREE.ShaderMaterial({
      uniforms: {
        day: { value: 1 }, sun: { value: this.waterSun }, time: { value: 0 },
        wheel: { value: new THREE.Vector2(MILL.x,MILL.z) }, working: { value: 0 },
        eddies: { value: currentMap() }, fineWater: this.fineWater,
        fall: { value: waterfall ? 1 : 0 }, brook: { value: kind === 'brook' ? 1 : 0 },
        impact: { value: new THREE.Vector2(FALL.x, FALL.z + FALL.reach) },
        span: { value: new THREE.Vector2(BRIDGES[0], deckWidth(BRIDGES[0]) / 2) },
      },
      vertexShader: waterVertex,
      fragmentShader: `
        uniform float time;
        // Each sheet has a permanent identity. Let the compiler remove
        // the other two branches instead of running their uniform tests.
        const float fall = ${waterfall ? '1.' : '0.'};
        const float brook = ${kind === 'brook' ? '1.' : '0.'};
        uniform vec2 impact, span, wheel;
        uniform float working;
        uniform float day;
        varying vec2 uvSurface, surfaceXZ;
        ${waterOptics}
        uniform sampler2D eddies;
        float wave(vec2 p) {
          vec2 b = floor(p), f = fract(p);
          // Centres of four neighbouring texels, blended with cubic weights.
          return texture2D(eddies, (b + .5 + f*f*(3.-2.*f)) * (1./64.)).r;
        }
        void main() {
          vec2 uv = uvSurface;
          vec3 water;
          vec3 reflected = vec3(0.);
          float alpha;
          if (brook > .5 && !fineWater) {
            // Keep the banks, sky reflection, moving crests and spill while
            // the device cools. One linear read instead of the ripple stack.
            vec2 field = vec2(surfaceXZ.x*4.-time*2.1,uv.y*13.);
            float ripple = texture2D(eddies, field*(1./64.)).r;
            float bank = abs(uv.y*2.-1.);
            bank += .072*(ripple-.5);
            float trees = smoothstep(.58,.78,uv.y+.2*ripple);
            vec3 sky = mix(vec3(.48,.74,.9),vec3(.018,.075,.066),trees);
            water = mix(vec3(.012,.148,.16), vec3(.19,.50,.53),ripple*(1.-trees*.86));
            water = mix(water,sky,flow.z);
            water = mix(water,vec3(.15,.31,.22),smoothstep(.59,.98,bank)*.42);
            vec2 glint = flow.xy+(ripple-.5)*vec2(.13,.21);
            water += vec3(.36,.28,.19)*day*(1.-trees)*(1.-smoothstep(.0,.015,dot(glint,glint)));
            vec2 dist = surfaceXZ-impact;
            water += (1.-smoothstep(.02,1.76,dot(dist,dist)))*(.25+.35*ripple) + .21*flow.w*ripple;
            water *= .46+.54*smoothstep(-.05,.34,abs(surfaceXZ.x-span.x)-span.y);
            alpha = .91*(1.-smoothstep(.81,1.,bank));
          } else if (fall > .5) {
            // Strands accelerate and fan out as they fall. Keep clear gaps between them.
            float flight = 1.-uv.y, h = flight*flight;
            float drift = wave(vec2(uv.x*9.,uv.y*3.+time*1.7));
            float x = .5+(uv.x-.5)*(.87+.22*(1.-h))+.018*h*(drift-.5);
            float down = time*${spillRate.toFixed(5)} - flight;
            float sheets = wave(vec2(x*13.,down*2.7));
            float threads = wave(vec2(x*55.,down*5.7));
            float mist = wave(vec2(x*28.,down*12.));
            float body = .56*sheets+.32*threads+.12*drift;
            float foam = smoothstep(.66,1.,h+.12*mist);
            float crest = 1.-smoothstep(.0,.08,h);
            float edge = 1.-smoothstep(.26,.46,abs(x-.5)+.07*(drift-.5));
            float glint = smoothstep(.56,.92,threads+.12*sheets);
            water = mix(vec3(.045,.26,.29),vec3(.69,.86,.89),smoothstep(.17,.8,body));
            water += .25*glint + foam*(.14+.24*mist) + crest*.18;
            // Thicker lower curtains keep the far bank from cutting across
            // the sheet. Torn, thinner strands remain visible at either edge.
            float veil = .92*smoothstep(.22,.57,h);
            alpha = edge * clamp(.29 + .75*body + .19*h + foam*.28 + crest*.12,veil,.97);
          } else if (brook > .5) {
            // Moving foam follows the current. Wave fronts radiate from the landing sheet.
            vec2 p = surfaceXZ - impact;
            // The broad current runs with the banks. Finer capillary ripples
            // cross the current and shear around the fast-moving centre.
            vec2 channel = vec2(p.x,.22*uv.y - .41*p.y);
            float drift = wave(channel*vec2(1.7,6.)-vec2(time*.86,0.));
            float glitter = wave(channel*vec2(8.,36.)+vec2(.65*drift-time*2.1,drift-time*.54));
            float fleck = wave(channel*vec2(15.,61.)+vec2(glitter-time*2.5,drift+time*.87));
            // The spill's ripples die out well before the mill.
            float rings = .5, froth = 0., radiance = 0.;
            if (p.x < 3.7) {
              float dist = length(vec2(max(0.,abs(p.x)-.27),p.y));
              rings += .5*cos(dist*24.-time*6.2+drift*4.);
              froth = 1.-smoothstep(.06,.68,dist+.36*(drift-.5));
              radiance = exp(-dist*1.52);
            }
            float edge = abs(uv.y*2.-1.);
            float lip = smoothstep(.49,1.,edge+.14*(drift-.5));
            float shade = .46+.54*smoothstep(-.05,.34,abs(surfaceXZ.x-span.x)-span.y);
            float canopy = smoothstep(.47,.86,uv.y+.21*(drift-.5)+.12*glitter);
            float sky = .61*drift + .25*glitter + .14*fleck;
            water = mix(vec3(.016,.14,.164),vec3(.18,.55,.57),sky);
            water = mix(water,vec3(.04,.21,.17),canopy*.74);
            water = mix(water,vec3(.25,.42,.29),lip*.52);
            water = surfaceLight(water,vec2(glitter,fleck),.17+.69*lip,canopy);
            water += vec3(.19,.35,.37)*rings*radiance;
            // Paddle wash only appears once the first timbers have been raised.
            vec2 hub = surfaceXZ-wheel;
            float spray = 0.;
            // Paddle tips enter on the left and break the surface on the
            // right. Offset their pulses and keep the axle free of froth.
            if (working > .5 && abs(hub.x) < 1.) {
              float wake = length(vec2(abs(hub.x)-.55,max(0.,abs(hub.y)-.24)));
              float stroke = .5+.5*cos(time*${(MILL_SPEED*MILL_PADDLES).toFixed(3)}-2.7*hub.x-15.*wake+.8*(drift-.5));
              spray = (1.-smoothstep(.03,.36,wake+.16*(drift-.5)))*(.33+.67*stroke);
            }
            float lace = smoothstep(.54,.89,.54*glitter+.46*fleck+.06+.12*(rings-.5)*radiance);
            float foam = (froth+spray)*(.39+.53*lace+.19*glitter);
            // Pin a broken meniscus to the stones rather than the whole bank.
            foam += smoothstep(.24,.74,flow.w)*(.09+.45*lace);
            // The same impulse fans out on the pool, with broken frothy rims.
            foam += smoothstep(.74,.97,rings)*lace*radiance;
            water = mix(water,vec3(.77,.94,.9),min(1.,foam));
            water *= shade*(1.-.19*lip-.22*flow.w);
            // Broken vertical gold streaks from the lanterns on both rails.
            float rail = abs(abs(surfaceXZ.x-span.x)-span.y-.09-.31*(drift-.5));
            reflected = vec3(.94,.53,.17) * (1.-smoothstep(.0,.46,rail)) * (.16+lace*.82) * (.2+.8*edge) * (1.-day*.85);
            alpha = (.87+.12*froth)*(1.-smoothstep(.82,1.,edge+.08*(drift-.5)));
          } else {
            vec2 p = (uv-.5)*vec2(10.5,4.35);
            float turbulence = wave(p*vec2(2.6,7.)+vec2(time*.31,time*.53));
            float ripple = wave(p*vec2(6.,19.)-vec2(time*.4,time*1.23));
            float sky = smoothstep(.1,.94,uv.y+.21*(ripple-.5));
            float trees = smoothstep(.5,.8,uv.y + .17*turbulence + .05*sin(31.*uv.x)+.08*ripple);
            water = mix(vec3(.04,.23,.26),vec3(.20,.49,.59),sky);
            water = mix(water,vec3(.013,.083,.086),trees*.94);
            water += vec3(.06,.13,.14)*turbulence;
            float bank = length((uv-.5)*2.)+.07*(turbulence-.5);
            water = mix(water,vec3(.15,.31,.22),smoothstep(.59,.98,bank)*(.36+.24*ripple));
            water = surfaceLight(water,vec2(turbulence,ripple),smoothstep(.23,.82,bank),trees);
            alpha = .91*(1.-smoothstep(.81,1.,bank));
          }
          water *= mix(vec3(.26,.41,.58),vec3(1.),day);
          gl_FragColor = vec4(water+reflected,alpha);
        }`,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      // A single plane only ever shows one face; skip the second transparent pass.
      forceSinglePass: true,
    })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.name = kind
    if (waterfall) mesh.renderOrder = 1
    this.water.push(material)
    this.root.add(mesh)
  }

  private hideout(theme: Theme, random: () => number) {
    const stone = this.stoneMaterial(theme)
    // The still trout pond sits below the northern rocks. The village spring feeds the brook.
    for (let i = 0; i < 11; i++) {
      const x = -10 + i * 1.7
      const z = -FIELD_RADIUS - 5 + Math.cos(i * 0.46) * 0.8
      const height = i === 6 ? 5.4 : 2.7 + random() * 4
      this.rock(stone, 812 + i, x, z, 2.64, height, 3.7, random() * 6.28, -0.5)
    }
    this.waterSurface(lakeSurface(FIELD_RADIUS), 'lake')
    const brook = brookSurface()
    this.waterSurface(brook, 'brook')
    this.waterSurface(fallSurface(), 'cascade')
    this.pond = new PondLife(FIELD_RADIUS)
    this.root.add(this.pond)
    this.camp = new CampView(random)
    // The slate and bridge use the same photographed grain as the houses.
    // Apply each shared material once to avoid nested shader hooks.
    const bank = this.camp.getObjectByName('mill-banks')
    if (bank) imprintStones(brook, bank)
    const dressed = new Set<THREE.Material>()
    for (const piece of bank?.children ?? []) {
      if (!(piece instanceof THREE.InstancedMesh)) continue
      const m = piece.material
      if (!m.userData.wears || dressed.has(m)) continue
      weathered(m, { ...m.userData.wears, settles: false, relief: .49, grain: .84 })
      dressed.add(m)
    }
    this.visibleGround?.register(...this.camp.scattered)
    this.root.add(this.campStructures, this.camp)
    this.lamp(0xffaf55, 17, 7, TRADE_POST.x - 0.6, 2.24, TRADE_POST.y + 0.42)
    this.lamp(0xffb94d, 22, 7.3, -10.86, 1.86, -4.06)
  }

  // Fixed world-space impact points, wrapped around Liv, with one draw call for
  // both the rain streaks and the widening ripples on impact.
  private rain(random: () => number) {
    const positions: number[] = [],
      segments: number[] = []
    for (let i = 0; i < 265; i++) {
      const x = random() * 26,
        z = random() * 26,
        seed = random()
      positions.push(x, seed, z, x, seed, z)
      segments.push(-2, -1)
      if (i % 3 === 0)
        for (let j = 0; j < 9; j++) {
          positions.push(x, seed, z, x, seed, z)
          segments.push(j, j + 1)
        }
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geo.setAttribute('segment', new THREE.Float32BufferAttribute(segments, 1))
    const material = new THREE.ShaderMaterial({
      uniforms: { time: this.wind, center: { value: this.hero } },
      transparent: true,
      depthWrite: false,
      vertexShader: `
      attribute float segment;
      uniform float time;
      uniform vec2 center;
      varying float wet;
      void main(){
        float phase = fract(position.y + time*(1.15 + .35*position.y));
        vec2 p = mod(position.xz-center+13.,26.) - 13.;
        float strength = .55+.31*sin(.115*time)+.1*sin(.32*time);
        wet=(1.-smoothstep(10.,13.,max(abs(p.x),abs(p.y))))*strength;
        float height=.061;
        if(segment<0.){
          float h = max(0.,(.77-phase)*9.);
          wet *= .43*smoothstep(0.,.07,phase)*smoothstep(0.,.12,h);
          height+=h+(segment+2.)*.38;
          p -= vec2(.15+.08*sin(.81*time),.09)*height;
        }else{
          float age=(phase-.77)/.23;
          wet*=.48*step(0.,age)*(1.-age);
          p+=vec2(cos(.698132*segment),sin(.698132*segment))*max(0.,age)*.25;
        }
        p+=center;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,height,p.y,1.);
      }`,
      fragmentShader: `varying float wet;void main(){gl_FragColor=vec4(.71,.91,1.,wet);}`,
    })
    const lines = new THREE.LineSegments(geo, material)
    lines.frustumCulled = false
    this.root.add(lines)
  }

  private air(theme: Theme, random: () => number, weather: Theme) {
    const snow = weather === themes.antarctica || weather === themes.shaft
    const sand = weather === themes.desert || weather === themes.gobekli
    // Bubbles in the church, sparks in the hall.
    const rising = weather === themes.abbey || weather === themes.blakulla
    const count = theme === themes.hideout ? 126 : snow ? 1560 : sand ? 890 : 544
    const parameters = new Float32Array(count * 3)
    const points = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const trail = theme === themes.salisbury && i < 169
      const camp = theme === themes.hideout
      const z = trail ? 12 + random() * 37 : (random() - 0.5) * (camp ? 48 : 90)
      const x = trail ? trailX(z) + (random() - 0.5) * 18 : (random() - 0.5) * (camp ? 53 : 90)
      points.set([x, random() * 4 + 0.28, z], i * 3)
      parameters.set([random() * Math.PI * 2, 0.35 + random() * 0.65, 0.5 + random() * 1.8], i * 3)
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(points, 3))
    geometry.setAttribute('phase', new THREE.BufferAttribute(parameters, 3))
    const material = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        tint: { value: new THREE.Color(snow ? 0xe9fcff : theme.glow) },
        weather: { value: snow ? -1 : sand ? 1 : rising ? 0.5 : 0 },
      },
      vertexShader: `
        uniform float time;
        uniform float weather;
        attribute vec3 phase;
        varying float alpha;
        void main() {
          vec3 drift = vec3(sin(time * phase.y * 0.21 + phase.x), sin(time * 0.31 + phase.x), cos(time * 0.21 + phase.x));
          vec3 point = position + drift * phase.z;
          if (weather < 0.0) {
            point.y = mod(position.y * 1.8 - time * (0.63 + phase.y), 7.0);
            point.x += 3.2 * sin(time * 0.36 + phase.x);
          } else if (weather > 0.7) {
            point.x = mod(point.x + time * (2.6 + phase.y) + 45.0, 90.0) - 45.0;
            point.y = 0.11 + 0.21 * abs(point.y);
          } else if (weather > 0.2) {
            point.y = mod(position.y * 1.8 + time * (0.5 + phase.y * 0.8), 7.0);
          }
          vec4 view = modelViewMatrix * vec4(point, 1.0);
          gl_Position = projectionMatrix * view;
          gl_PointSize = clamp(68.0 * phase.z / -view.z, 1.0, 9.0);
          alpha = (0.23 + abs(weather) * 0.22 + 0.39 * sin(time * 0.71 * phase.y + phase.x)) * exp(-length(view.xyz) * 0.018);
        }`,
      fragmentShader: `
        uniform vec3 tint;
        varying float alpha;
        void main() {
          float falloff = exp(-12.0 * dot(gl_PointCoord - 0.5, gl_PointCoord - 0.5));
          gl_FragColor = vec4(tint, max(alpha, 0.0) * falloff);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    this.motes = material
    this.root.add(new THREE.Points(geometry, material))
  }
}
