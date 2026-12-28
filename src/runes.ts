import { upload } from './instanceUpload.ts'
// Experience runes: dark stone tablets thrown out of a fallen foe. Each one
// tumbles on every axis, lands with a low bounce and lies flat, a white rune
// glowing in its face inside a frame and edges lit in the colour of its grade.
//
// Everything is instanced: one batch of stones, one of face decals (all six
// glyphs in one atlas), one of ground light, one of loot beams and one of
// contact shadows, so a screen full of runes costs five draw calls.
import * as THREE from 'three'
import type { Pickup } from './combat.ts'

/** Grade colours, common to mythical: grey-white, green, blue, purple, orange, red. */
export const RUNE_COLORS = ['#d8dee8', '#3fe07f', '#3d9bff', '#b05cff', '#ff8a1f', '#ff244e'].map(
  (hex) => new THREE.Color(hex),
)
/** Dark stone, faintly stained by the grade. */
const STONE = ['#24262b', '#1a2a21', '#1a2232', '#261d33', '#33231a', '#42131a'].map((hex) => new THREE.Color(hex))
/** Stone scale per grade: rarer runes are a little larger. */
const SIZE = [0.34, 0.36, 0.39, 0.43, 0.54, 0.64] as const
/** How strongly the edges glow per grade. */
const EDGE = [0.75, 0.95, 1.1, 1.3, 1.6, 1.9] as const
/** Ground light radius per grade. */
const POOL = [0.42, 0.5, 0.6, 0.74, 1.15, 1.38] as const
/** Loot beam height per grade: only epic and higher stand out from afar. */
const BEAM = [0, 0, 0, 1.7, 3.4, 4.1] as const

const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)')
const HALF_THICKNESS = 0.14
const CELL = 128
const CELLS = 8

function runeShape() {
  // A worn hexagonal tablet with rounded corners, pointy end towards the camera's north.
  const shape = new THREE.Shape()
  const corners: [number, number][] = []
  for (let i = 0; i < 6; i++) {
    const angle = Math.PI / 2 + (i * Math.PI) / 3
    corners.push([Math.cos(angle) * 0.45, Math.sin(angle) * 0.5])
  }
  const round = 0.24
  for (let i = 0; i < 6; i++) {
    const [x, y] = corners[i]
    const [px, py] = corners[(i + 5) % 6]
    const [nx, ny] = corners[(i + 1) % 6]
    const inX = x + (px - x) * round,
      inY = y + (py - y) * round
    const outX = x + (nx - x) * round,
      outY = y + (ny - y) * round
    if (i === 0) shape.moveTo(inX, inY)
    else shape.lineTo(inX, inY)
    shape.quadraticCurveTo(x, y, outX, outY)
  }
  shape.closePath()
  return { shape, corners, round }
}

function stoneGeometry() {
  const { shape } = runeShape()
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.065,
    bevelSegments: 3,
    curveSegments: 5,
  })
  geometry.center()
  geometry.rotateX(-Math.PI / 2)
  geometry.computeVertexNormals()
  return geometry
}

function decalGeometry() {
  // One quad on each face, a hair above the stone. The lower quad reads the
  // same way up once the stone flips over on its long axis.
  const top = new THREE.PlaneGeometry(0.9, 1).rotateX(-Math.PI / 2).translate(0, HALF_THICKNESS + 0.004, 0)
  const bottom = new THREE.PlaneGeometry(0.9, 1).rotateX(Math.PI / 2).translate(0, -HALF_THICKNESS - 0.004, 0)
  const positions = [top, bottom].flatMap((part) => Array.from(part.attributes.position!.array))
  const uvs = [top, bottom].flatMap((part) => Array.from(part.attributes.uv!.array))
  const index = [0, 2, 1, 2, 3, 1, 4, 6, 5, 6, 7, 5]
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(index)
  top.dispose()
  bottom.dispose()
  return geometry
}

/** Elder Futhark strokes per grade, in a unit square (y down): ᚠ ᚢ ᛉ ᛟ ᛞ. */
const GLYPHS: [number, number][][][] = [
  // Fehu
  [
    [
      [0.4, 0.2],
      [0.4, 0.82],
    ],
    [
      [0.4, 0.42],
      [0.64, 0.24],
    ],
    [
      [0.4, 0.58],
      [0.64, 0.4],
    ],
  ],
  // Uruz
  [
    [
      [0.36, 0.82],
      [0.36, 0.2],
      [0.64, 0.4],
      [0.64, 0.82],
    ],
  ],
  // Algiz
  [
    [
      [0.5, 0.18],
      [0.5, 0.84],
    ],
    [
      [0.5, 0.48],
      [0.3, 0.26],
    ],
    [
      [0.5, 0.48],
      [0.7, 0.26],
    ],
  ],
  // Othala
  [
    [
      [0.5, 0.18],
      [0.7, 0.42],
      [0.33, 0.82],
    ],
    [
      [0.5, 0.18],
      [0.3, 0.42],
      [0.67, 0.82],
    ],
  ],
  // Dagaz
  [
    [
      [0.3, 0.22],
      [0.3, 0.8],
      [0.7, 0.22],
      [0.7, 0.8],
      [0.3, 0.22],
    ],
  ],
  // Othala
  [
    [
      [0.3, 0.81],
      [0.71, 0.41],
      [0.5, 0.18],
      [0.29, 0.41],
      [0.7, 0.81],
    ],
  ],
]

/** Without a document (tests, workers) the runes fall back to plain white textures. */
function blank() {
  const texture = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)
  texture.needsUpdate = true
  return texture
}

function decalTexture() {
  if (typeof document === 'undefined') return blank()
  const canvas = document.createElement('canvas')
  canvas.width = CELL * CELLS
  canvas.height = CELL
  const context = canvas.getContext('2d')!
  context.fillStyle = '#000'
  context.fillRect(0, 0, canvas.width, canvas.height)
  const { corners, round } = runeShape()
  // The face spans 0.9 by 1 in stone units; map it onto the cell.
  const toCell = (x: number, y: number): [number, number] => [(x / 0.9 + 0.5) * CELL, (0.5 - y) * CELL]
  for (let grade = 0; grade < RUNE_COLORS.length; grade++) {
    const left = grade * CELL
    const color = RUNE_COLORS[grade]!
    const css = '#' + color.getHexString()
    context.save()
    context.translate(left, 0)
    // Light seeping from under the glyph.
    const seep = context.createRadialGradient(CELL / 2, CELL / 2, 2, CELL / 2, CELL / 2, CELL * 0.42)
    seep.addColorStop(0, 'rgba(' + [color.r, color.g, color.b].map((v) => Math.round(v * 255 * 0.32)) + ',1)')
    seep.addColorStop(1, 'rgba(0,0,0,1)')
    context.fillStyle = seep
    context.fillRect(0, 0, CELL, CELL)
    // The inlaid frame, following the stone's own outline, inset.
    const inset = grade >= 4 ? [0.8, 0.66] : [0.8]
    for (const scale of inset) {
      context.beginPath()
      for (let i = 0; i < 6; i++) {
        const [x, y] = corners[i]!
        const [px, py] = corners[(i + 5) % 6]!
        const [nx, ny] = corners[(i + 1) % 6]!
        const a = toCell((x + (px - x) * round) * scale, (y + (py - y) * round) * scale)
        const c = toCell(x * scale, y * scale)
        const b = toCell((x + (nx - x) * round) * scale, (y + (ny - y) * round) * scale)
        if (i === 0) context.moveTo(...a)
        else context.lineTo(...a)
        context.quadraticCurveTo(c[0], c[1], b[0], b[1])
      }
      context.closePath()
      context.strokeStyle = css
      context.lineWidth = scale === 0.8 ? 5 : 2.5
      context.shadowColor = css
      context.shadowBlur = 9
      context.stroke()
      context.stroke()
    }
    // The glyph: a white core with a soft white halo.
    context.lineCap = 'round'
    context.lineJoin = 'round'
    for (const [width, blur, style] of [
      [13, 16, 'rgba(255,255,255,0.35)'],
      [7.5, 8, '#ffffff'],
    ] as const) {
      context.strokeStyle = style
      context.lineWidth = width
      context.shadowColor = '#ffffff'
      context.shadowBlur = blur
      for (const stroke of GLYPHS[grade]!) {
        context.beginPath()
        stroke.forEach(([x, y], i) => {
          const px = (0.18 + x * 0.64) * CELL,
            py = (0.18 + y * 0.64) * CELL
          if (i === 0) context.moveTo(px, py)
          else context.lineTo(px, py)
        })
        context.stroke()
      }
    }
    context.restore()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function poolTexture() {
  if (typeof document === 'undefined') return blank()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const context = canvas.getContext('2d')!
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, 'rgba(255,255,255,1)')
  gradient.addColorStop(0.25, 'rgba(255,255,255,0.55)')
  gradient.addColorStop(0.6, 'rgba(255,255,255,0.14)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 64, 64)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function beamTexture() {
  if (typeof document === 'undefined') return blank()
  const canvas = document.createElement('canvas')
  canvas.width = 4
  canvas.height = 128
  const context = canvas.getContext('2d')!
  const gradient = context.createLinearGradient(0, 128, 0, 0)
  gradient.addColorStop(0, 'rgba(255,255,255,1)')
  gradient.addColorStop(0.18, 'rgba(255,255,255,0.55)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 4, 128)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function glowBatch(geometry: THREE.BufferGeometry, material: THREE.Material, size: number) {
  const mesh = new THREE.InstancedMesh(geometry, material, size)
  mesh.count = 0
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(size * 3).fill(1), 3).setUsage(
    THREE.DynamicDrawUsage,
  )
  return mesh
}

function additive(map: THREE.Texture, side: THREE.Side = THREE.FrontSide) {
  return new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side,
    toneMapped: false,
    forceSinglePass: true,
  })
}

export class RuneView {
  readonly meshes: THREE.InstancedMesh[]
  private readonly stones: THREE.InstancedMesh
  private readonly decals: THREE.InstancedMesh
  private readonly pools: THREE.InstancedMesh
  private readonly beams: THREE.InstancedMesh
  private readonly shadows: THREE.InstancedMesh
  private readonly glow: THREE.InstancedBufferAttribute
  private readonly cell: THREE.InstancedBufferAttribute
  private readonly textures: THREE.Texture[]
  private readonly matrix = new THREE.Matrix4()
  private readonly position = new THREE.Vector3()
  private readonly scale = new THREE.Vector3()
  private readonly rotation = new THREE.Quaternion()
  private readonly euler = new THREE.Euler()
  private readonly color = new THREE.Color()
  // Key by draw slot, not pickup id. Culling or taking one stone can move
  // every following stone to a different slot. Shadows include non-XP drops.
  private readonly poses: Float64Array
  private readonly contacts: Float64Array
  private poseStart = Infinity
  private poseEnd = 0
  private gradeStart = Infinity
  private gradeEnd = 0
  private contactStart = Infinity
  private contactEnd = 0
  /** Seconds since each pool slot landed, to fade beams in. */
  private readonly rested = new Float32Array(256)
  private readonly births = new Int32Array(256).fill(-1)

  constructor(shadowMaterial: THREE.Material, capacity = 256) {
    this.poses = new Float64Array(capacity * 7).fill(NaN)
    this.contacts = new Float64Array(capacity * 4).fill(NaN)
    const decal = decalTexture()
    const pool = poolTexture()
    const beam = beamTexture()
    this.textures = [decal, pool, beam]

    const stone = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, metalness: 0.08 })
    const stoneGeo = stoneGeometry()
    this.glow = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3).setUsage(THREE.DynamicDrawUsage)
    stoneGeo.setAttribute('runeGlow', this.glow)
    // The rarity light lives in the bevels and sides: faces stay dark stone.
    stone.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'attribute vec3 runeGlow;\nvarying vec3 vRuneGlow;\nvarying float vRuneRim;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvRuneGlow = runeGlow;\nvRuneRim = abs(normal.y);',
        )
      shader.fragmentShader =
        'varying vec3 vRuneGlow;\nvarying float vRuneRim;\n' +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          // A lit seam along the bevel; the walls and faces stay dark stone.
          '#include <emissivemap_fragment>\nfloat runeSeam = (vRuneRim - 0.62) / 0.2;\n' +
            'totalEmissiveRadiance += vRuneGlow * (0.07 + exp(-runeSeam * runeSeam));',
        )
    }
    stone.customProgramCacheKey = () => 'rune-stone'
    this.stones = glowBatch(stoneGeo, stone, capacity)

    const decalGeo = decalGeometry()
    this.cell = new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1).setUsage(THREE.DynamicDrawUsage)
    decalGeo.setAttribute('runeCell', this.cell)
    const face = additive(decal)
    face.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'attribute float runeCell;\n' +
        shader.vertexShader.replace(
          '#include <uv_vertex>',
          '#include <uv_vertex>\nvMapUv.x = (vMapUv.x + runeCell) * ' + (1 / CELLS).toFixed(4) + ';',
        )
    }
    face.customProgramCacheKey = () => 'rune-face'
    this.decals = glowBatch(decalGeo, face, capacity)
    // The glyph and its tablet always use the exact same transform.
    this.decals.instanceMatrix = this.stones.instanceMatrix

    this.pools = glowBatch(
      new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
      Object.assign(additive(pool), { polygonOffset: true, polygonOffsetFactor: -2 }),
      capacity,
    )
    this.beams = glowBatch(
      new THREE.CylinderGeometry(0.075, 0.045, 1, 12, 1, true).translate(0, 0.5, 0),
      additive(beam, THREE.DoubleSide),
      capacity,
    )
    this.shadows = glowBatch(new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2), shadowMaterial, capacity)
    this.meshes = [this.shadows, this.pools, this.stones, this.decals, this.beams]
  }

  /** Draw one rune. Call between the owner's count reset and its upload. */
  draw(item: Pickup, elapsed: number, dt: number) {
    if (this.stones.count === this.stones.instanceMatrix.count) return
    const grade = Math.max(0, Math.min(RUNE_COLORS.length - 1, item.rarity))
    if (this.births[item.id] !== item.born) {
      this.births[item.id] = item.born
      this.rested[item.id] = 0
    }
    if (item.landed) this.rested[item.id] = this.rested[item.id]! + dt
    const size = SIZE[grade]
    const still = calm && calm.matches
    // Lift the arc clear of Liv and the crowd, without delaying first contact
    // or the magnet. Keep air-dropped rewards close to their actual altitude.
    const z = still ? item.z * 0.65 : item.z + Math.min(0.44, item.z * 0.32)
    const rx = still ? 0 : item.rx
    const ry = still ? 0 : item.ry
    const rz = still ? 0 : item.rz
    const kick = !still && item.bounces === 1 ? Math.max(0, item.vz / 3.9) : 0
    const pulse = still ? 0.91 : 0.82 + 0.18 * Math.sin(elapsed * 3.1 + item.id * 1.7)
    const slot = this.stones.count++
    this.decals.count++
    const a = this.poses,
      k = slot * 7
    const changed = a[k] !== grade
    if (changed) {
      this.stones.setColorAt(slot, STONE[grade]!)
      this.cell.setX(slot, grade)
      this.gradeStart = Math.min(this.gradeStart, slot)
      this.gradeEnd = slot + 1
    }
    if (
      changed ||
      a[k + 1] !== item.x ||
      a[k + 2] !== item.y ||
      a[k + 3] !== z ||
      a[k + 4] !== rx ||
      a[k + 5] !== ry ||
      a[k + 6] !== rz
    ) {
      a[k] = grade
      a[k + 1] = item.x
      a[k + 2] = item.y
      a[k + 3] = z
      a[k + 4] = rx
      a[k + 5] = ry
      a[k + 6] = rz
      const flat = Math.abs(Math.cos(rx)) * Math.abs(Math.cos(rz))
      // Heading rotates the already tipped rune about world up. The rim
      // touches first on an edge landing, then the face settles onto the turf.
      const center = z + size * (HALF_THICKNESS * flat + 0.47 * Math.sqrt(1 - flat * flat))
      this.position.set(item.x, center, item.y)
      this.euler.set(rx, ry, rz, 'YXZ')
      this.rotation.setFromEuler(this.euler)
      this.scale.setScalar(size)
      this.matrix.compose(this.position, this.rotation, this.scale)
      this.stones.setMatrixAt(slot, this.matrix)
      this.poseStart = Math.min(this.poseStart, slot)
      this.poseEnd = slot + 1
    }
    const ground = Math.max(0, 1 - z / 1.8)
    this.color.copy(RUNE_COLORS[grade]!).multiplyScalar(EDGE[grade] * (item.landed ? pulse : 1.15))
    this.glow.setXYZ(slot, this.color.r, this.color.g, this.color.b)
    this.color.setScalar(item.landed ? 0.78 + 0.32 * pulse : 1.2)
    this.decals.setColorAt(slot, this.color)

    this.shadow(item.x, item.y, z, size * 0.5)

    // First contact flares through the existing pool, no extra particles or draws.
    const pool = POOL[grade] * (0.9 + 0.1 * pulse + 0.52 * kick)
    this.color.copy(RUNE_COLORS[grade]!).multiplyScalar((0.16 + 0.08 * grade) * ground * (item.landed ? pulse : 0.7 + 1.7 * kick))
    this.upright(this.pools, item.x, 0.03, item.y, pool, pool, this.color)

    // A loot beam rises from resting epic and higher runes.
    if (BEAM[grade] > 0 && item.landed) {
      const rise = Math.min(1, this.rested[item.id]! / 0.35)
      this.color.copy(RUNE_COLORS[grade]!).multiplyScalar(0.7 * rise)
      this.upright(
        this.beams,
        item.x,
        0.02,
        item.y,
        1 + 0.4 * (grade - 3),
        BEAM[grade] * rise * (0.94 + 0.06 * pulse),
        this.color,
      )
    }
  }

  /** A soft contact shadow under any thrown drop, shrinking as it rises. */
  shadow(x: number, y: number, z: number, radius: number) {
    const slot = this.shadows.count
    if (slot === this.shadows.instanceMatrix.count) return
    const a = this.contacts,
      k = slot * 4
    if (a[k] === x && a[k + 1] === y && a[k + 2] === z && a[k + 3] === radius) {
      this.shadows.count++
      return
    }
    a[k] = x
    a[k + 1] = y
    a[k + 2] = z
    a[k + 3] = radius
    this.contactStart = Math.min(this.contactStart, slot)
    this.contactEnd = slot + 1
    const lift = Math.min(1, z / 1.6)
    const width = radius * (1 - 0.5 * lift)
    this.upright(this.shadows, x, 0.018, y, width, width)
  }

  /** Pulses, glows and rising beams continue even when the pose is stationary. */
  finish() {
    upload(this.stones.instanceMatrix, this.poseStart, this.poseEnd)
    upload(this.stones.instanceColor!, this.gradeStart, this.gradeEnd)
    upload(this.cell, this.gradeStart, this.gradeEnd)
    upload(this.shadows.instanceMatrix, this.contactStart, this.contactEnd)
    this.contactStart = this.poseStart = this.gradeStart = Infinity
    this.contactEnd = this.poseEnd = this.gradeEnd = 0
    upload(this.glow, 0, this.stones.count)
    upload(this.decals.instanceColor!, 0, this.decals.count)
    upload(this.pools.instanceMatrix, 0, this.pools.count)
    upload(this.pools.instanceColor!, 0, this.pools.count)
    upload(this.beams.instanceMatrix, 0, this.beams.count)
    upload(this.beams.instanceColor!, 0, this.beams.count)
    for (const mesh of this.meshes) mesh.visible = mesh.count > 0
  }

  dispose() {
    for (const mesh of this.meshes) {
      mesh.geometry.dispose()
      if (mesh !== this.shadows) (mesh.material as THREE.Material).dispose()
      mesh.dispose()
    }
    for (const texture of this.textures) texture.dispose()
  }

  // These three batches are never rotated. InstancedMesh starts with identity
  // matrices, so only the diagonal and translation ever change.
  private upright(
    mesh: THREE.InstancedMesh,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    color?: THREE.Color,
  ) {
    const slot = mesh.count++,
      i = slot * 16,
      values = mesh.instanceMatrix.array
    values[i] = values[i + 10] = width
    values[i + 5] = height
    values[i + 12] = x
    values[i + 13] = y
    values[i + 14] = z
    if (color) mesh.setColorAt(slot, color)
  }
}
