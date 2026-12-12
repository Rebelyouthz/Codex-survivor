import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { CombatSim, CombatEvent, WeaponId } from './combat.ts'

const TAU = Math.PI * 2
const ENEMY_CAPACITY = 256
const SHOT_CAPACITY = 2200
const FX_CAPACITY = 1100
const FALLEN_CAPACITY = 32
const ENEMY_KINDS = ['grunt', 'shooter', 'brute', 'boss', 'wing'] as const
const elementTint = {
  physical: new THREE.Color('#ffe3a2'),
  fire: new THREE.Color('#ff7a47'),
  ice: new THREE.Color('#79efff'),
  poison: new THREE.Color('#a5ef59'),
  electric: new THREE.Color('#a2a4ff'),
  enemy: new THREE.Color('#ff6d9d'),
}
const TERRACOTTA = new THREE.Color('#b35046')
const BONE = new THREE.Color('#a29e82')
const FLESH = new THREE.Color('#a92e3c')
const WHITE = new THREE.Color('#ecfff3')
const RED = new THREE.Color('#e95c50')
const BLUE = new THREE.Color('#9cdeff')
const GOLD = new THREE.Color('#ffd274')
const BRASS = new THREE.Color('#b38543')
const SHELL = new THREE.Color('#ad4c35')
const SMOKE = new THREE.Color('#79858a')
const STONE = new THREE.Color('#9d9e89')
const SCORCH = new THREE.Color('#332628')
const AURA = new THREE.Color('#81f7c7')
const WATER = new THREE.Color('#7bccff')
const LIGHTNING = new THREE.Color('#9fa9ff')
const METEOR = new THREE.Color('#ff9c5e')

type Gun = Exclude<WeaponId, 'katana'>

const gunProfiles = {
  prism: {
    length: 1.28,
    width: 0.1,
    muzzle: 0.45,
    flash: 2,
    recoil: 0.14,
    settle: 5,
    handX: 0.3,
    handY: 1.14,
    handZ: 0.3,
    casing: null,
  },
  frost: {
    length: 0.82,
    width: 0.19,
    muzzle: 0.39,
    flash: 3,
    recoil: 0.24,
    settle: 7,
    handX: 0.27,
    handY: 1.19,
    handZ: 0.4,
    casing: null,
  },
  pistol: {
    length: 0.48,
    width: 0.1,
    muzzle: 0.32,
    flash: 1,
    recoil: 0.17,
    settle: 8.8,
    handX: 0.39,
    handY: 1.15,
    handZ: 0.47,
    casing: BRASS,
  },
  shotgun: {
    length: 0.96,
    width: 0.136,
    muzzle: 0.65,
    flash: 3,
    recoil: 0.44,
    settle: 5.6,
    handX: 0.26,
    handY: 1.2,
    handZ: 0.47,
    casing: SHELL,
  },
  machineGun: {
    length: 0.89,
    width: 0.12,
    muzzle: 0.28,
    flash: 1,
    recoil: 0.13,
    settle: 11,
    handX: 0.22,
    handY: 1.18,
    handZ: 0.4,
    casing: BRASS,
  },
  rocket: {
    length: 1.19,
    width: 0.21,
    muzzle: 0.68,
    flash: 2,
    recoil: 0.3,
    settle: 4.1,
    handX: 0.43,
    handY: 1.38,
    handZ: 0.19,
    casing: null,
  },
} satisfies Record<
  Gun,
  {
    length: number
    width: number
    muzzle: number
    flash: number
    recoil: number
    settle: number
    handX: number
    handY: number
    handZ: number
    casing: THREE.Color | null
  }
>

const coarsePointer = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches

function standard(color: number, metalness = 0.1, roughness = 0.75) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness })
}

function optics(color: number) {
  return new THREE.MeshBasicMaterial({ color })
}

const box = new THREE.BoxGeometry(1, 1, 1)
const bevel = new THREE.DodecahedronGeometry(0.7, 0)
const hard = new THREE.IcosahedronGeometry(0.7, 0)
const oct = new THREE.OctahedronGeometry(0.7)
const tube = new THREE.CylinderGeometry(0.42, 0.55, 1, 7)
const sphere = new THREE.SphereGeometry(0.5, 12, 8)
const whiteBasic = optics(0xffffff)
const enemyBase = [
  standard(0x80776a, 0.06, 0.91),
  standard(0x4b4945, 0.35, 0.8),
  standard(0xa6a7a5, 0.22, 0.83),
  standard(0xbfb0ab, 0.34, 0.8),
  standard(0x7794b9),
]
const shadow = new THREE.MeshBasicMaterial({
  color: 0x020608,
  transparent: true,
  opacity: 0.45,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -1,
})

const phantom = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.28,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  side: THREE.DoubleSide,
})

const mist = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.31,
  depthWrite: false,
})

function part(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  pos: [number, number, number],
  size: [number, number, number],
  angle = 0,
) {
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(...pos)
  mesh.scale.set(...size)
  mesh.rotation.z = angle
  mesh.castShadow = true
  parent.add(mesh)
  return mesh
}

function shape(points: readonly [number, number][]) {
  const path = new THREE.Shape()
  for (let index = 0; index < points.length; index++) {
    const [x, y] = points[index]
    if (index === 0) path.moveTo(x, y)
    else path.lineTo(x, y)
  }
  path.closePath()
  return new THREE.ShapeGeometry(path)
}

function ringGeometry(inner: number, outer: number, arc = TAU, start = 0) {
  return new THREE.RingGeometry(inner, outer, 48, 1, start, arc).rotateX(-Math.PI / 2)
}

function batch(geometry: THREE.BufferGeometry, material: THREE.Material, size: number) {
  const mesh = new THREE.InstancedMesh(geometry, material, size)
  mesh.count = 0
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  return mesh
}

function mergeParts(pieces: readonly THREE.Mesh[]) {
  const copies = pieces.map((piece) => {
    piece.updateMatrix()
    const geometry = piece.geometry.index ? piece.geometry.toNonIndexed() : piece.geometry.clone()
    return geometry.applyMatrix4(piece.matrix)
  })
  const result = mergeGeometries(copies)
  for (const copy of copies) copy.dispose()
  if (!result) throw new Error('Failed to assemble actor geometry')
  return result
}

type MissingPart = 'head' | 'arm' | 'leg' | 'upper' | 'lower' | 'neck'

function bakeEnemy(kind: (typeof ENEMY_KINDS)[number], missing?: MissingPart) {
  const dummy = new THREE.Group()
  const heavy = kind === 'brute' || kind === 'boss'
  const hood = kind === 'grunt'
  const bulk = heavy ? 1.22 : 0.83
  const armor: THREE.Mesh[] = [
    part(dummy, bevel, whiteBasic, [0, 0.93, 0], [0.85 * bulk, 0.94, 0.57 * bulk]),
    part(dummy, heavy ? hard : bevel, whiteBasic, [0, 1.54, 0.04], [hood ? 0.52 : 0.47, 0.63, 0.52]),
    part(dummy, tube, whiteBasic, [-0.27 * bulk, 0.38, 0], [0.32 * bulk, 0.73, 0.33], -0.17),
    part(dummy, tube, whiteBasic, [0.27 * bulk, 0.37, 0.03], [0.32 * bulk, 0.73, 0.33], 0.2),
    part(dummy, hard, whiteBasic, [-0.53 * bulk, 1.09, 0], [0.45 * bulk, 0.42, 0.47], 0.2),
    part(dummy, hard, whiteBasic, [0.53 * bulk, 1.09, 0], [0.45 * bulk, 0.42, 0.47], -0.2),
    part(dummy, tube, whiteBasic, [-0.55 * bulk, 0.8, 0.15], [0.27 * bulk, 0.58, 0.29], -0.3),
    part(dummy, tube, whiteBasic, [0.55 * bulk, 0.82, 0.23], [0.29 * bulk, 0.59, 0.3], 0.36),
  ]
  if (heavy) {
    armor.push(part(dummy, oct, whiteBasic, [-0.73 * bulk, 1.28, 0.02], [0.25, 0.58, 0.44], 0.6))
    armor.push(part(dummy, oct, whiteBasic, [0.73 * bulk, 1.28, 0.02], [0.25, 0.58, 0.44], -0.6))
  }
  if (kind === 'shooter') {
    armor.push(part(dummy, box, whiteBasic, [0.42, 0.94, 0.5], [0.17, 0.17, 0.64]))
  }
  if (kind === 'wing') {
    armor.splice(2, 2)
    armor.push(part(dummy, oct, whiteBasic, [0, 1.14, -0.38], [0.34, 0.4, 0.8]))
  }
  if (missing === 'upper' || missing === 'lower') {
    const torso = armor[0]
    torso.scale.y *= 0.54
    torso.rotation.z = 0.42
    torso.position.y += missing === 'upper' ? 0.24 : -0.24
    if (missing === 'upper') armor.splice(2, 2)
    else {
      armor.splice(4)
      armor.splice(1, 1)
    }
  } else if (missing === 'neck') armor.splice(1, 1)
  else if (missing === 'arm') {
    armor.splice(7, 1)
    armor.splice(5, 1)
    if (kind === 'shooter') armor.pop()
  } else if (missing === 'leg') {
    armor.splice(3, 1)
  } else if (missing === 'head') {
    const head = armor[1]
    head.scale.x *= 0.53
    head.position.x -= 0.12
  }
  const dark = [
    part(dummy, bevel, whiteBasic, [0, 1.5, 0.29], [0.34, 0.42, 0.11]),
    part(dummy, bevel, whiteBasic, [0, 0.77, -0.13], [0.81 * bulk, 0.92, 0.33]),
    part(dummy, bevel, whiteBasic, [-0.25 * bulk, 0.105, 0.13], [0.25 * bulk, 0.22, 0.51]),
    part(dummy, bevel, whiteBasic, [0.25 * bulk, 0.105, 0.13], [0.25 * bulk, 0.22, 0.51]),
  ]
  const glow = [
    part(dummy, box, whiteBasic, [0, 1.61, 0.35], [hood ? 0.18 : 0.24, 0.045, 0.04]),
    part(dummy, oct, whiteBasic, [0, 1.08, 0.383 * bulk], [0.11, 0.19, 0.06]),
  ]
  return [mergeParts(armor), mergeParts(dark), mergeParts(glow)]
}

function buildHero() {
  const hero = new THREE.Group()
  const trunk = new THREE.Group()
  hero.add(trunk)
  const look = standard(0x38483e, 0.21, 0.72)
  const shade = standard(0x171f20, 0.25, 0.78)
  const stripes = standard(0x776b50, 0.22, 0.6)
  const steel = standard(0xb6bbb2, 0.78, 0.29)
  const face = standard(0x905e4a, 0.06, 0.76)
  const hair = standard(0x232525, 0.06, 0.91)
  const glow = optics(0x89ffe6)
  const cloakMaterial = standard(0x34433d, 0.04, 0.98)
  cloakMaterial.side = THREE.DoubleSide
  part(trunk, bevel, shade, [0, 0.96, 0], [0.53, 0.63, 0.45])
  part(trunk, bevel, look, [0, 1.19, 0.02], [0.7, 0.61, 0.5])
  part(trunk, bevel, shade, [0, 0.8, 0.014], [0.7, 0.24, 0.5])
  part(trunk, box, stripes, [0, 0.9, 0.27], [0.41, 0.058, 0.08], 0.18)
  part(trunk, box, glow, [-0.13, 1.26, 0.32], [0.073, 0.024, 0.024])
  part(trunk, sphere, face, [0, 1.62, 0.035], [0.43, 0.49, 0.42])
  part(trunk, bevel, hair, [0, 1.72, -0.015], [0.52, 0.39, 0.48])
  part(trunk, bevel, hair, [0, 1.65, -0.23], [0.28, 0.28, 0.29])
  part(trunk, tube, hair, [0.04, 1.48, -0.27], [0.14, 0.39, 0.15], 0.17)
  part(trunk, box, shade, [0, 1.59, 0.223], [0.36, 0.11, 0.08])
  part(trunk, box, glow, [0.006, 1.616, 0.273], [0.29, 0.033, 0.022], -0.025)
  const cloak = part(
    trunk,
    shape([
      [-0.41, 0.03],
      [-0.29, -0.81],
      [-0.06, -0.76],
      [0.09, -0.87],
      [0.36, -0.74],
      [0.28, 0.05],
    ]),
    cloakMaterial,
    [0, 1.37, -0.25],
    [1, 1, 1],
    0.05,
  )
  cloak.rotation.x = 0.3
  const stains = [
    part(trunk, hard, standard(0x581b28), [-0.19, 1.2, 0.28], [0.09, 0.043, 0.013], 0.31),
    part(trunk, hard, standard(0x581b28), [0.15, 1.02, 0.23], [0.11, 0.073, 0.012], -0.2),
    part(trunk, hard, standard(0x581b28), [0.222, 1.27, 0.25], [0.054, 0.066, 0.012], -0.62),
  ]
  for (const stain of stains) stain.visible = false
  const shoulders = [-1, 1].map((side) => {
    const arm = new THREE.Group()
    arm.position.set(side * 0.38, 1.32, 0.015)
    part(arm, bevel, look, [0, 0, 0], [0.29, 0.3, 0.4])
    part(arm, tube, shade, [side * 0.05, -0.15, 0.055], [0.17, 0.38, 0.21], side * 0.28)
    part(arm, bevel, look, [side * 0.085, -0.34, 0.15], [0.2, 0.28, 0.2], side * 0.28)
    part(arm, bevel, shade, [side * 0.09, -0.48, 0.21], [0.13, 0.18, 0.14])
    trunk.add(arm)
    return arm
  })
  const legs = [-1, 1].map((side) => {
    const leg = new THREE.Group()
    leg.position.set(side * 0.185, 0.82, 0)
    part(leg, tube, shade, [0, -0.16, 0], [0.23, 0.41, 0.23], side * 0.08)
    part(leg, bevel, look, [0.015, -0.35, 0.05], [0.25, 0.21, 0.26])
    part(leg, tube, shade, [0.024, -0.55, 0.03], [0.19, 0.37, 0.25])
    part(leg, bevel, look, [0.024, -0.68, 0.105], [0.2, 0.2, 0.37])
    hero.add(leg)
    return leg
  })
  const weapon = new THREE.Group()
  weapon.position.set(0.47, 0.84, 0.24)
  trunk.add(weapon)
  const sword = new THREE.Group()
  sword.rotation.set(Math.PI * 0.54, 0, -0.31)
  part(sword, box, shadesForHandle(), [0, 0.08, 0], [0.087, 0.32, 0.065])
  part(sword, tube, stripes, [0, 0.25, 0], [0.23, 0.046, 0.14])
  const blade = shape([
    [-0.037, 0.28],
    [-0.036, 1.17],
    [-0.012, 1.36],
    [0.046, 1.29],
    [0.055, 0.28],
  ])
  const bladeMaterial = steel.clone()
  bladeMaterial.side = THREE.DoubleSide
  part(sword, blade, bladeMaterial, [0, 0, 0], [1, 1, 1])
  part(sword, box, lightBlade(), [0.035, 0.73, 0.008], [0.018, 0.9, 0.017])
  weapon.add(sword)

  const guns = new Map<Gun, { model: THREE.Group; action: THREE.Object3D; magazine: THREE.Object3D }>()
  for (const key of ['pistol', 'shotgun', 'machineGun', 'rocket', 'prism', 'frost'] as const) {
    const gun = new THREE.Group()
    const { length, width } = gunProfiles[key]
    const action = new THREE.Group()
    gun.add(action)
    part(gun, bevel, shade, [0, -0.04, 0.05], [0.13, 0.4, 0.19], 0.15)
    part(gun, box, look, [0, 0.08, length * 0.28], [width * 1.29, width * 1.55, length * 0.65])
    const barrel = part(
      key === 'pistol' ? action : gun,
      tube,
      steel,
      [0, 0.088, length * 0.73],
      [width, length * 0.63, width],
    )
    barrel.rotation.x = Math.PI / 2
    const magazine = new THREE.Group()
    gun.add(magazine)
    if (key === 'prism' || key === 'frost') {
      const gems = optics(key === 'prism' ? 0xcf83ff : 0x61efff)
      for (let i = 0; i < 5; i++) {
        part(gun, oct, gems, [0, 0.15, 0.13 + length * i * 0.19], [0.11, 0.12 + i * 0.018, 0.14], 0.21)
      }
      for (const sign of [-1, 1])
        part(gun, box, steel, [sign * width, 0.12, length * 0.65], [0.05, 0.14, length * 0.86])
    } else if (key === 'pistol') {
      part(action, box, shade, [0, 0.15, length * 0.27], [0.125, 0.12, length * 0.7])
      part(magazine, box, steel, [0, -0.19, 0.025], [0.086, 0.07, 0.12])
    } else if (key === 'shotgun') {
      const lower = part(gun, tube, shade, [0, 0.009, length * 0.69], [width * 0.7, length * 0.58, width * 0.7])
      lower.rotation.x = Math.PI / 2
      part(action, box, stripes, [0, 0.016, length * 0.62], [width * 1.65, 0.105, 0.24])
      part(gun, bevel, stripes, [0, 0.034, -0.14], [0.14, 0.14, 0.3])
      part(magazine, box, steel, [0, -0.07, 0.19], [0.09, 0.02, 0.13])
    } else if (key === 'machineGun') {
      part(gun, box, steel, [0, 0.195, 0.29], [0.106, 0.032, 0.36])
      part(gun, bevel, shade, [0, 0.07, -0.14], [0.16, 0.16, 0.36])
      part(magazine, box, shade, [0, -0.12, 0.18], [0.16, 0.26, 0.14], 0.13)
      part(action, box, steel, [0.105, 0.132, 0.24], [0.06, 0.044, 0.11])
    } else {
      for (const z of [0.13, 0.44, 0.82]) {
        const collar = part(gun, tube, shade, [0, 0.085, z], [0.29, 0.078, 0.29])
        collar.rotation.x = Math.PI / 2
      }
      const charge = part(magazine, oct, glow, [0, 0.1, -0.16], [0.16, 0.16, 0.31])
      charge.rotation.x = Math.PI / 2
      part(action, box, stripes, [0, 0.27, 0.33], [0.14, 0.06, 0.25])
    }
    part(gun, box, glow, [0, 0.177, length * 0.18], [0.049, 0.04, 0.084])
    gun.visible = false
    weapon.add(gun)
    guns.set(key, { model: gun, action, magazine })
  }

  return { hero, trunk, shoulders, legs, cloak, weapon, sword, guns, stains }
}

function shadesForHandle() {
  return standard(0x242c2a, 0.27, 0.6)
}

function lightBlade() {
  return new THREE.MeshBasicMaterial({ color: 0xd1e7db })
}

function buildPet() {
  const pet = new THREE.Group()
  const fur = standard(0x9c9b82, 0.02, 0.95)
  const pale = standard(0xc3b993, 0.02, 0.92)
  const dark = standard(0x47473e, 0.03, 0.94)
  const light = optics(0xc8ffe3)
  part(pet, bevel, fur, [0, 0.26, 0], [0.41, 0.33, 0.68])
  part(pet, bevel, pale, [0, 0.4, 0.3], [0.31, 0.27, 0.34])
  part(pet, oct, dark, [0, 0.36, 0.49], [0.18, 0.15, 0.24])
  for (const side of [-1, 1]) {
    part(pet, oct, dark, [side * 0.105, 0.57, 0.3], [0.115, 0.24, 0.11], side * -0.26)
    part(pet, box, light, [side * 0.09, 0.43, 0.455], [0.049, 0.028, 0.016])
    for (const end of [-1, 1]) {
      part(pet, tube, dark, [side * 0.12, 0.13, end * 0.21], [0.082, 0.25, 0.082], end * 0.14)
    }
  }
  const tail = part(pet, bevel, pale, [-0.04, 0.29, -0.48], [0.2, 0.21, 0.5], 0.17)
  const aura = part(pet, ringGeometry(0.52, 0.59), phantom, [0, 0.11, 0], [1, 1, 1])
  pet.visible = false
  return { pet, tail, aura }
}

type Fx = {
  active: boolean
  type:
    | 'spark'
    | 'stain'
    | 'ring'
    | 'debris'
    | 'case'
    | 'flare'
    | 'smoke'
    | 'slash'
    | 'aura'
    | 'meteor'
    | 'waterfall'
    | 'lightning'
  x: number
  y: number
  z: number
  dx: number
  dy: number
  dz: number
  life: number
  duration: number
  scale: number
  rotation: number
  color: THREE.Color
  blood: boolean
}

type ImpactMark = {
  enemy: number
  generation: number
  angle: number
  height: number
  scale: number
  life: number
  blood: boolean
}

type FallenActor = {
  kind: number
  life: number
  x: number
  y: number
  z: number
  vx: number
  vy: number
  heading: number
  size: number
  blood: boolean
  missing: MissingPart | null
  scarX: number
  scarY: number
  scars: number
  pose: 'kneel' | 'fall' | 'shock' | 'crush' | 'spin' | 'split'
}

export class Actors {
  readonly effects = { blood: 1, density: coarsePointer ? 0.63 : 1 }

  private readonly root = new THREE.Group()
  private readonly hero = buildHero()
  private readonly companion = buildPet()
  private readonly heroShadow = new THREE.Mesh(new THREE.CircleGeometry(0.65, 24).rotateX(-Math.PI / 2), shadow)
  private readonly reticle = new THREE.Group()
  private readonly aimTip = new THREE.Mesh(ringGeometry(0.1, 0.13), optics(0xa0f4dd))
  private readonly guard = new THREE.Mesh(ringGeometry(0.9, 1.06, 2.61, -Math.PI / 2 - 1.305), phantom.clone())
  private readonly enemyBatches = ENEMY_KINDS.map((kind, index) => {
    const [armor, dark, eyes] = bakeEnemy(kind)
    return [
      batch(armor, enemyBase[index], ENEMY_CAPACITY + FALLEN_CAPACITY),
      batch(dark, standard(0x282625), ENEMY_CAPACITY),
      batch(eyes, whiteBasic, ENEMY_CAPACITY),
    ] as const
  })
  private readonly damagedBodies = (['grunt', 'shooter'] as const).map((kind, index) => {
    const damaged = (part: MissingPart) => {
      const [armor, dark, eyes] = bakeEnemy(kind, part)
      dark.dispose()
      eyes.dispose()
      return batch(armor, enemyBase[index], FALLEN_CAPACITY)
    }
    return {
      head: damaged('head'),
      arm: damaged('arm'),
      leg: damaged('leg'),
      upper: damaged('upper'),
      lower: damaged('lower'),
      neck: damaged('neck'),
    }
  })
  private readonly wings = batch(bevel, standard(0x739ab2), ENEMY_CAPACITY * 2)
  private readonly light = new THREE.PointLight(0xff9933, 0, 6)
  private readonly tools = new THREE.Group()
  private readonly pick = new THREE.Group()
  private readonly axe = new THREE.Group()
  private stabbing = 0
  private readonly shadows = batch(new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2), shadow, ENEMY_CAPACITY)
  private readonly telegraphs = batch(ringGeometry(0.92, 1.0), whiteBasic, ENEMY_CAPACITY)
  private readonly tellLines = batch(box, whiteBasic, ENEMY_CAPACITY)
  private readonly shots = batch(new THREE.SphereGeometry(1, 7, 4), whiteBasic, SHOT_CAPACITY)
  private readonly bolts = batch(new THREE.SphereGeometry(1, 7, 4), whiteBasic, SHOT_CAPACITY)
  private readonly loot = batch(oct, whiteBasic, 500)
  private readonly sparks = batch(hard, whiteBasic, FX_CAPACITY)
  private readonly splatter = batch(oct, whiteBasic, FX_CAPACITY)
  private readonly debris = batch(bevel, standard(0x9b7b76), FX_CAPACITY)
  private readonly stains = batch(new THREE.CircleGeometry(1, 7).rotateX(-Math.PI / 2), whiteBasic, FX_CAPACITY)
  private readonly rings = batch(ringGeometry(0.86, 1), phantom, FX_CAPACITY)
  private readonly cases = batch(tube, standard(0xffffff, 0.58, 0.51), 160)
  private readonly flares = batch(oct, phantom, 160)
  private readonly smoke = batch(hard, mist, 160)
  private readonly slashes = batch(ringGeometry(0.79, 1, Math.PI * 0.88, Math.PI * 0.05), phantom, 80)
  private readonly auras = batch(ringGeometry(0.965, 1), phantom, 48)
  private readonly streams = batch(box, phantom, 240)
  private readonly impacts = batch(oct, whiteBasic, 170)
  private readonly objectives = batch(ringGeometry(0.87, 1.0), whiteBasic, 50)
  private readonly objectiveTicks = batch(ringGeometry(0.98, 1.035, TAU / 32), whiteBasic, 120)
  private readonly objectiveCores = batch(oct, whiteBasic, 50)
  private readonly batches: THREE.InstancedMesh[] = [
    this.wings,
    ...this.enemyBatches.flat(),
    ...this.damagedBodies.flatMap((parts) => Object.values(parts)),
    this.shadows,
    this.telegraphs,
    this.tellLines,
    this.shots,
    this.bolts,
    this.loot,
    this.sparks,
    this.splatter,
    this.debris,
    this.stains,
    this.rings,
    this.cases,
    this.flares,
    this.smoke,
    this.slashes,
    this.auras,
    this.streams,
    this.impacts,
    this.objectives,
    this.objectiveTicks,
    this.objectiveCores,
  ]
  private readonly fx: Fx[] = Array.from({ length: FX_CAPACITY }, () => ({
    active: false,
    type: 'spark',
    x: 0,
    y: 0,
    z: 0,
    dx: 0,
    dy: 0,
    dz: 0,
    life: 0,
    duration: 1,
    scale: 1,
    rotation: 0,
    color: new THREE.Color(),
    blood: false,
  }))
  private readonly marks: ImpactMark[] = Array.from({ length: 170 }, () => ({
    enemy: 0,
    generation: 0,
    angle: 0,
    height: 0,
    scale: 0,
    life: 0,
    blood: false,
  }))
  private readonly fallen: FallenActor[] = Array.from({ length: FALLEN_CAPACITY }, () => ({
    kind: 0,
    life: 0,
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    heading: 0,
    size: 1,
    blood: false,
    missing: null,
    scarX: 0,
    scarY: 0,
    scars: 0,
    pose: 'fall',
  }))
  private nextFallen = 0
  private readonly lineDirection = new THREE.Vector3()
  private nextMark = 0
  private tickBudget = 0
  private readonly matrix = new THREE.Matrix4()
  private readonly modelPosition = new THREE.Vector3()
  private readonly modelScale = new THREE.Vector3()
  private readonly modelRotation = new THREE.Quaternion()
  private readonly leanRotation = new THREE.Quaternion()
  private readonly right = new THREE.Vector3(1, 0, 0)
  private readonly up = new THREE.Vector3(0, 1, 0)
  private readonly color = new THREE.Color()
  private readonly enemyTints = [
    new THREE.Color('#f5a888'),
    new THREE.Color('#ff7b99'),
    new THREE.Color('#ffb07a'),
    new THREE.Color('#fde38c'),
    new THREE.Color('#76eeff'),
  ]
  private nextFx = 0
  private seen: CombatSim | undefined
  private seenTick = -1
  private strike = 0
  private recoil = 0
  private reloadDuration = 1
  private hitTilt = 0
  private dash = 0
  private yaw = 0
  private gait = 0
  private previousX = 0
  private previousY = 0
  private facingRight = false
  private bloodSpots = 0
  private lastWeapon: WeaponId = 'katana'

  constructor(scene: THREE.Scene) {
    this.root.add(this.hero.hero, this.companion.pet, this.heroShadow, this.reticle, this.guard, ...this.batches)
    this.root.add(this.light)
    this.hero.trunk.add(this.tools)
    this.tools.add(this.axe, this.pick)
    this.tools.visible = false
    const handle = standard(0x955734)
    const metal = standard(0xbac8c7, 0.58, 0.4)
    for (const tool of [this.axe, this.pick]) {
      part(tool, tube, handle, [0, 0.41, 0], [0.095, 1.28, 0.095])
      part(tool, box, metal, [0, 1, 0], [0.23, 0.23, 0.28])
    }
    part(this.axe, bevel, metal, [0, 0.99, 0.25], [0.16, 0.41, 0.38])
    part(this.axe, box, optics(0xe4f6e8), [0, 0.98, 0.44], [0.08, 0.41, 0.046])
    for (const sign of [-1, 1])
      part(this.pick, oct, metal, [0, 0.9, sign * 0.29], [0.105, 0.14, 0.44]).rotation.x = sign * 0.33
    this.reticle.add(this.aimTip)
    for (let i = 0; i < 4; i++) {
      const dash = new THREE.Mesh(ringGeometry(0.15, 0.17, Math.PI * 0.14, (i * Math.PI) / 2), optics(0xa0f4dd))
      this.reticle.add(dash)
    }
    this.guard.position.y = 0.09
    this.guard.visible = false
    this.sparks.renderOrder = 2
    this.rings.renderOrder = 1
    this.flares.renderOrder = 2
    this.streams.renderOrder = 2
    this.telegraphs.renderOrder = 2
    this.stains.renderOrder = 1
    this.shots.renderOrder = 3
    this.bolts.renderOrder = 3
    this.heroShadow.position.y = 0.018
    scene.add(this.root)
  }

  clear() {
    this.seen = undefined
    this.seenTick = -1
    this.strike = 0
    this.stabbing = 0
    this.light.intensity = 0
    this.tools.visible = false
    this.recoil = 0
    this.hitTilt = 0
    this.dash = 0
    this.bloodSpots = 0
    for (const stain of this.hero.stains) stain.visible = false
    for (const mesh of this.batches) mesh.count = 0
    for (const effect of this.fx) effect.active = false
    for (const mark of this.marks) mark.life = 0
    for (const fallen of this.fallen) fallen.life = 0
    this.hero.hero.visible = false
    this.companion.pet.visible = false
    this.heroShadow.visible = false
    this.guard.visible = false
    this.reticle.visible = false
  }

  dispose() {
    this.clear()
    this.root.removeFromParent()
    for (const mesh of this.batches) mesh.dispose()
  }

  private draw(
    mesh: THREE.InstancedMesh,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    angle: number,
    color?: THREE.Color,
    tilt = 0,
  ) {
    if (mesh.count === mesh.instanceMatrix.count) return
    this.modelPosition.set(x, z, y)
    this.modelScale.set(sx, sy, sz)
    this.modelRotation.setFromAxisAngle(this.up, angle)
    if (tilt) this.modelRotation.multiply(this.leanRotation.setFromAxisAngle(this.right, tilt))
    this.matrix.compose(this.modelPosition, this.modelRotation, this.modelScale)
    mesh.setMatrixAt(mesh.count, this.matrix)
    if (color) mesh.setColorAt(mesh.count, color)
    mesh.count++
  }

  private drawLine(
    x: number,
    y: number,
    z: number,
    toX: number,
    toY: number,
    toZ: number,
    width: number,
    tint: THREE.Color,
  ) {
    if (this.streams.count === this.streams.instanceMatrix.count) return
    this.lineDirection.set(toX - x, toZ - z, toY - y)
    const length = this.lineDirection.length()
    if (length < 0.003) return
    this.modelPosition.set((x + toX) * 0.5, (z + toZ) * 0.5, (y + toY) * 0.5)
    this.modelScale.set(width, length, width)
    this.modelRotation.setFromUnitVectors(this.up, this.lineDirection.multiplyScalar(1 / length))
    this.matrix.compose(this.modelPosition, this.modelRotation, this.modelScale)
    this.streams.setMatrixAt(this.streams.count, this.matrix)
    this.streams.setColorAt(this.streams.count, tint)
    this.streams.count++
  }

  private poolFx(
    type: Fx['type'],
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    dz: number,
    duration: number,
    size: number,
    color: THREE.Color,
    blood = false,
    rotation = Math.random() * TAU,
  ) {
    const effect = this.fx[this.nextFx]
    this.nextFx = (this.nextFx + 1) % this.fx.length
    effect.active = true
    effect.type = type
    effect.x = x
    effect.y = y
    effect.z = z
    effect.dx = dx
    effect.dy = dy
    effect.dz = dz
    effect.scale = size
    effect.life = duration
    effect.duration = duration
    effect.color.copy(color)
    effect.rotation = rotation
    effect.blood = blood
  }

  private burst(
    event: CombatEvent,
    count: number,
    color: THREE.Color,
    force: number,
    blood = false,
    spread = TAU,
    x = event.x,
    y = event.y,
    z = event.z,
  ) {
    const amount = Math.min(this.tickBudget, Math.max(1, Math.round(count * this.effects.density)))
    this.tickBudget -= amount
    const forward = Math.atan2(event.dy, event.dx)
    for (let index = 0; index < amount; index++) {
      const angle = forward + (Math.random() - 0.5) * spread
      const speed = force * (0.27 + Math.random() * 0.73)
      this.poolFx(
        'spark',
        x,
        y,
        Math.max(z, 0.18),
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        speed * (0.33 + Math.random() * 0.78),
        blood ? 0.39 + Math.random() * 0.62 : 0.15 + Math.random() * 0.24,
        blood ? 0.034 + Math.random() * 0.11 : 0.027 + Math.random() * 0.073,
        color,
        blood,
      )
    }
  }

  private fire(event: CombatEvent, gun: Gun) {
    const profile = gunProfiles[gun]
    this.recoil = Math.min(1, Math.max(this.recoil * 0.65, 0.76) + 0.1)
    const aimAngle = Math.atan2(event.dx, event.dy)
    const muzzle = profile.handZ + profile.length
    const x = event.x + event.dx * muzzle + event.dy * profile.handX
    const y = event.y + event.dy * muzzle - event.dx * profile.handX
    const height = profile.handY + 0.1
    this.light.position.set(x, height, y)
    this.light.color.copy(event.element === 'physical' ? GOLD : elementTint[event.element])
    this.light.intensity = profile.muzzle * 22
    this.poolFx('flare', x, y, height, 0, 0, 1, 0.064, profile.muzzle * 0.75, WHITE, false, aimAngle)
    this.burst(event, gun === 'shotgun' ? 7 : 3, GOLD, 4, false, 0.62, x, y, height)
    for (let petal = 0; petal < profile.flash; petal++) {
      const angle = aimAngle + (petal - (profile.flash - 1) / 2) * 0.26
      this.poolFx(
        'flare',
        x,
        y,
        height,
        0,
        0,
        gun === 'rocket' ? 2 : 1,
        0.105,
        profile.muzzle,
        event.element === 'physical' && petal === 0 ? GOLD : elementTint[event.element],
        false,
        angle,
      )
    }

    if (profile.casing) {
      const vent = profile.handX + 0.11
      this.poolFx(
        'case',
        event.x + event.dy * vent,
        event.y - event.dx * vent,
        height,
        event.dy * 2.8 - event.dx * 1.4,
        -event.dx * 2.8 - event.dy * 1.4,
        2.4,
        2.0,
        gun === 'shotgun' ? 0.13 : 0.083,
        profile.casing,
      )
    }
    if (gun !== 'machineGun' || this.seenTick % 3 === 0) {
      this.poolFx(
        'smoke',
        x,
        y,
        height,
        -event.dx * 0.24,
        -event.dy * 0.24,
        0.75,
        0.48,
        gun === 'rocket' ? 0.47 : gun === 'shotgun' ? 0.28 : 0.13,
        SMOKE,
      )
    }
    if (gun === 'rocket') {
      this.poolFx(
        'smoke',
        event.x - event.dx * 0.45,
        event.y - event.dy * 0.45,
        height,
        -event.dx * 4.1,
        -event.dy * 4.1,
        0.85,
        0.75,
        0.53,
        SMOKE,
      )
    }
  }

  private defeat(event: CombatEvent, sim: CombatSim, blood: boolean, heavy: boolean) {
    if (!event.enemyKind) return
    const body = this.fallen[this.nextFallen]
    this.nextFallen = (this.nextFallen + 1) % this.fallen.length
    const variant = ((event.targetId ?? 0) + sim.tick) % 3
    body.pose =
      event.powerId === 'meteor' && event.zone === 'core'
        ? 'crush'
        : event.element === 'electric'
          ? 'shock'
          : blood && event.weapon === 'katana' && !event.powerId && event.zone === 'core'
            ? 'split'
            : heavy || variant === 2
              ? 'spin'
              : variant === 1
                ? 'kneel'
                : 'fall'
    const travel =
      body.pose === 'crush' ? 1.1 : heavy ? 10.4 : body.pose === 'kneel' ? 1.1 : event.weapon === 'katana' ? 4.3 : 3.1
    const target = event.targetId === undefined ? undefined : sim.enemies[event.targetId]
    body.kind = ENEMY_KINDS.indexOf(event.enemyKind)
    body.life = 2.9
    body.x = body.scarX = event.x
    body.y = body.scarY = event.y
    body.z = Math.max(0, event.z - 0.7)
    body.vx = event.dx * travel
    body.vy = event.dy * travel
    body.heading = Math.atan2(event.dx, event.dy)
    body.size = target ? Math.max(0.67, target.radius * (body.kind === 3 ? 1.78 : 1.91)) : 0.7
    body.blood = blood
    const distance = Math.hypot(event.x - sim.player.x, event.y - sim.player.y)
    body.missing =
      blood &&
      !event.powerId &&
      event.zone !== 'core' &&
      ((event.weapon === 'shotgun' && distance < 5) || (event.weapon === 'katana' && event.zone === 'head'))
        ? event.zone
        : null
    if (body.missing === 'head' && event.weapon === 'katana') body.missing = 'neck'
    if (body.pose === 'split') body.missing = 'lower'
    body.scars = 0
  }

  private impact(event: CombatEvent, sim: CombatSim) {
    const killed = event.type === 'kill'
    const living = event.enemyKind === 'grunt' || event.enemyKind === 'shooter'
    const ballistic = !event.powerId && event.weapon !== 'katana' && event.weapon !== 'enemy'
    const heavy =
      event.powerId === 'meteor' || (!event.powerId && (event.weapon === 'rocket' || event.weapon === 'shotgun'))
    if (killed) this.defeat(event, sim, living, heavy)
    if (!killed) {
      const enemy = event.targetId === undefined ? undefined : sim.enemies[event.targetId]
      if (enemy?.active && enemy.generation === event.targetGeneration) {
        const mark = this.marks[this.nextMark]
        this.nextMark = (this.nextMark + 1) % this.marks.length
        mark.enemy = enemy.id
        mark.generation = enemy.generation
        const facing = Math.atan2(sim.player.x - enemy.x, sim.player.y - enemy.y)
        const surface = Math.atan2(event.x - enemy.x, event.y - enemy.y)
        mark.angle = surface - facing
        mark.height = Math.min(1.48, Math.max(0.39, event.z - enemy.z))
        mark.scale = ballistic ? 0.07 : 0.11
        mark.life = ballistic ? 3.2 : 2
        mark.blood = living
      }
    }

    if (event.element === 'electric') {
      this.poolFx('lightning', event.x, event.y, 0.14, event.dx, event.dy, 0, 0.24, 0.92, LIGHTNING)
    }
    if (event.element !== 'physical') {
      this.burst(event, killed ? 7 : 4, elementTint[event.element], heavy ? 6 : 3.6, false, 2.5)
    } else if (living) {
      this.burst(event, ballistic ? 2 : 3, GOLD, 2.6, false, 1.6)
    } else {
      this.burst(event, killed ? 8 : 5, STONE, 5, false, 2.35)
      if (!killed) {
        this.poolFx('smoke', event.x, event.y, event.z, 0, 0, 0.27, 0.29, 0.2, SMOKE)
      }
    }

    if (event.exitX !== undefined && event.exitY !== undefined && event.exitZ !== undefined) {
      if (living && this.effects.blood > 0) {
        this.burst(event, 9 * this.effects.blood, FLESH, 6.5, true, 0.9, event.exitX, event.exitY, event.exitZ)
      } else {
        this.burst(event, 3, STONE, 3, false, 1.15, event.exitX, event.exitY, event.exitZ)
      }
    }

    if (!living || this.effects.blood <= 0) return
    const droplets = (killed ? (heavy ? 26 : 17) : heavy ? 7 : 5) * this.effects.blood
    this.burst(
      event,
      droplets,
      FLESH,
      heavy ? 7.4 : 4.7,
      true,
      event.powerId === 'meteor' ? TAU : heavy ? 2.3 : ballistic ? 0.89 : 1.65,
    )
    if (killed && (event.zone === 'head' || heavy || event.weapon === 'katana')) {
      const count = Math.ceil(this.effects.blood * (heavy ? 7 : 4))
      for (let i = 0; i < count; i++) {
        const side = Math.random() * 4 - 2
        this.poolFx(
          'debris',
          event.x,
          event.y,
          event.z,
          event.dx * 4 + event.dy * side,
          event.dy * 4 - event.dx * side,
          Math.random() * 4,
          3.8,
          0.11 + Math.random() * 0.17,
          i % 2 ? FLESH : TERRACOTTA,
          true,
        )
      }
    }
    if (!killed) return
    const heading = Math.atan2(event.dx, event.dy)
    this.poolFx('stain', event.x, event.y, 0.031, 0, 0, 0, 12, 0.42, FLESH, true, heading)
    if (heavy || (!event.powerId && event.weapon === 'katana')) {
      const tint = event.zone === 'head' ? BONE : TERRACOTTA
      this.poolFx('debris', event.x, event.y, event.z, event.dx * 4.5, event.dy * 4.5, 3.2, 5, 0.26, tint, true)
    }
    if (Math.hypot(event.x - sim.player.x, event.y - sim.player.y) < 1.9) {
      this.bloodSpots = Math.min(this.hero.stains.length, this.bloodSpots + 1)
    }
  }

  private power(event: CombatEvent) {
    const radius = Math.max(0.8, event.power)
    switch (event.powerId) {
      case 'nova':
      case 'rift': {
        const color = event.powerId === 'nova' ? WATER : LIGHTNING
        this.poolFx('ring', event.x, event.y, 0.16, 0, 0, 0, 0.58, radius, color)
        for (let i = 0; i < 16; i++) {
          const a = (i / 8) * Math.PI
          this.poolFx(
            'debris',
            event.x + Math.cos(a) * radius,
            event.y + Math.sin(a) * radius,
            0.25,
            -Math.cos(a) * 4,
            -Math.sin(a) * 4,
            3,
            0.78,
            0.22,
            color,
          )
        }
        break
      }
      case 'aura':
        this.poolFx('aura', event.x, event.y, 0.16, 0, 0, 0, 0.68, radius, AURA)
        this.burst(event, 10, AURA, radius)
        break
      case 'meteor':
        if (event.powerPhase === 'cast') {
          this.poolFx('meteor', event.x, event.y, 0.15, 0, 0, 0, 0.31, radius, METEOR)
          this.poolFx('aura', event.x, event.y, 0.09, 0, 0, 0, 0.39, radius, METEOR)
          break
        }
        this.poolFx('ring', event.x, event.y, 0.23, 0, 0, 0, 0.49, radius, METEOR)
        this.light.position.set(event.x, 1.6, event.y)
        this.light.color.copy(METEOR)
        this.light.intensity = 64
        this.poolFx('ring', event.x, event.y, 0.31, 0, 0, 0, 0.63, radius * 1.52, GOLD)
        this.poolFx('aura', event.x, event.y, 0.11, 0, 0, 0, 1.46, radius * 0.57, RED)
        this.poolFx('flare', event.x, event.y, 0.46, 0, 0, 0, 0.24, radius * 0.54, GOLD)
        for (let i = 0; i < 18; i++) {
          const a = (i * TAU) / 18,
            dx = Math.sin(a),
            dy = Math.cos(a),
            r = radius * (0.37 + Math.random() * 0.18)
          this.poolFx('debris', event.x + dx * r, event.y + dy * r, 0.1, 0, 0, 0, 6, 0.22 + Math.random() * 0.2, STONE)
          this.poolFx(
            'debris',
            event.x,
            event.y,
            0.36,
            dx * 3.3,
            dy * 3.3,
            2 + Math.random() * 5,
            1.85,
            0.13 + Math.random() * 0.18,
            i % 3 ? STONE : METEOR,
          )
          this.poolFx(
            'stain',
            event.x + dx * r * 0.69,
            event.y + dy * r * 0.69,
            0.059,
            0,
            0,
            0,
            4,
            0.28,
            i % 2 ? RED : METEOR,
            false,
            a,
          )
        }
        this.poolFx('debris', event.x, event.y, 0.35, 0.8, 0.52, 4.2, 1.4, radius * 0.16, STONE)
        this.poolFx('smoke', event.x, event.y, 0.52, 0, 0, 1.1, 0.82, radius * 0.5, SMOKE)
        this.burst(event, 25, METEOR, 7.6)
        break
      case 'waterfall':
        this.poolFx('waterfall', event.x, event.y, 0.21, event.dx, event.dy, 0, 0.56, radius, WATER)
        this.poolFx('ring', event.x, event.y, 0.18, 0, 0, 0, 0.56, radius, WATER)
        this.burst(event, 16, WATER, 5.7, false, 1.9)
        break
      case 'shock':
      case 'lightning':
        this.poolFx('lightning', event.x, event.y, 0.12, event.dx, event.dy, 0, 0.27, radius, LIGHTNING)
        this.poolFx('ring', event.x, event.y, 0.11, 0, 0, 0, 0.35, radius, LIGHTNING)
        this.burst(event, 10, LIGHTNING, 5.8)
        break
    }
  }

  consume(sim: CombatSim) {
    if (this.seen === sim && this.seenTick === sim.tick) return
    this.seen = sim
    this.seenTick = sim.tick
    this.tickBudget = Math.round(69 * this.effects.density)
    for (const event of sim.events) {
      switch (event.type) {
        case 'rupture':
          this.poolFx('ring', event.x, event.y, 0.35, 0, 0, 0, 0.4, event.power, RED)
          this.poolFx('flare', event.x, event.y, 0.47, 0, 0, 0.1, 0.24, 1.22, METEOR)
          this.burst(event, 27, RED, 6.2)
          break
        case 'charge':
          this.poolFx('flare', event.x, event.y, 1, 0, 0, 0, 0.27, 0.87, GOLD)
          for (let i = 0; i < 16; i++) {
            const a = (i * TAU) / 16
            this.poolFx(
              'spark',
              event.x + Math.cos(a) * 1.8,
              event.y + Math.sin(a) * 1.8,
              0.12,
              -Math.cos(a) * 8,
              -Math.sin(a) * 8,
              6,
              0.24,
              0.16,
              GOLD,
            )
          }
          break
        case 'surge':
          this.light.position.set(event.x, 2, event.y)
          this.light.color.copy(GOLD)
          this.light.intensity = 74
          this.poolFx('ring', event.x, event.y, 0.32, 0, 0, 0, 0.64, event.power, GOLD)
          this.poolFx('ring', event.x, event.y, 0.24, 0, 0, 0, 0.45, event.power, WHITE)
          this.poolFx('aura', event.x, event.y, 0.12, 0, 0, 0, 0.54, event.power * 0.88, METEOR)
          this.burst(event, 55, GOLD, 9)
          break
        case 'attack': {
          if (event.message === 'stab') this.stabbing = 0.31
          if (event.weapon === 'enemy') break
          this.strike = 1
          this.facingRight = !this.facingRight
          if (event.weapon !== 'katana') {
            this.fire(event, event.weapon)
          } else {
            const heading = Math.atan2(event.dx, event.dy)
            this.poolFx(
              'slash',
              event.x,
              event.y,
              0.62,
              0,
              0,
              this.facingRight ? 1 : -1,
              0.24,
              event.power > 1 ? 2.8 : 2.03,
              event.element === 'physical' ? WHITE : elementTint[event.element],
              false,
              heading,
            )
          }
          break
        }
        case 'hit':
        case 'kill':
          this.impact(event, sim)
          break
        case 'power':
          this.power(event)
          break
        case 'reload':
          this.reloadDuration = event.power
          break
        case 'parry':
        case 'special':
        case 'explosion':
        case 'objective': {
          if (event.type === 'special' && event.weapon !== 'enemy') {
            if (event.weapon === 'katana') {
              this.strike = 1
              for (let i = 0; i < event.power; i++)
                this.poolFx(
                  'slash',
                  event.x,
                  event.y,
                  0.5 + 0.28 * i,
                  0,
                  0,
                  i % 2 ? -1 : 1,
                  0.3 + i * 0.06,
                  3.6,
                  GOLD,
                  false,
                  Math.atan2(event.dx, event.dy),
                )
            } else this.fire(event, event.weapon)
          }
          const tint = event.type === 'explosion' ? RED : event.type === 'parry' ? BLUE : GOLD
          this.burst(event, event.type === 'explosion' ? 23 : 12, tint, 7)
          this.poolFx('ring', event.x, event.y, 0.11, 0, 0, 0, 0.42, event.type === 'explosion' ? 4.6 : 2.8, tint)
          break
        }
        case 'dash': {
          this.dash = 1
          this.burst(event, 11, BLUE, 2.2)
          break
        }
        case 'hurt':
          this.hitTilt = 1
          this.burst(event, 9, RED, 4)
          break
      }
    }
  }

  idle(x: number, y: number, seconds: number) {
    this.hero.hero.visible = true
    this.companion.pet.visible = false
    this.heroShadow.visible = true
    this.reticle.visible = false
    this.guard.visible = false
    this.hero.hero.position.set(x, 0, y)
    this.hero.hero.rotation.y = Math.PI * 0.15
    this.heroShadow.position.set(x, 0.018, y)
    this.hero.trunk.rotation.set(0.02, 0, 0.04 + Math.sin(seconds * 1.8) * 0.025)
    this.hero.cloak.rotation.x = 0.27 + Math.sin(seconds * 2.6) * 0.09
    this.hero.weapon.position.set(0.47, 0.84, 0.24)
    this.hero.weapon.rotation.set(Math.PI * 0.12, -0.07, 0.19)
    this.hero.shoulders[1].rotation.set(-0.2, 0, 0.17)
    this.setWeapon('katana')
  }

  explore(x: number, y: number, seconds: number, dx: number, dy: number, armed: boolean) {
    this.idle(x, y, seconds)
    const movement = Math.min(1, Math.hypot(dx, dy))
    if (movement > 0.02) this.yaw = Math.atan2(dx, dy)
    this.hero.hero.rotation.y = this.yaw
    this.hero.legs[0].rotation.x = Math.sin(seconds * 11) * 0.54 * movement
    this.hero.legs[1].rotation.x = -this.hero.legs[0].rotation.x
    this.hero.trunk.position.y = Math.abs(Math.sin(seconds * 11)) * 0.06 * movement
    this.hero.cloak.rotation.x += movement * 0.48
    this.hero.cloak.rotation.z = Math.sin(seconds * 7) * (0.05 + movement * 0.08)
    this.hero.shoulders[0].rotation.x = -this.hero.legs[0].rotation.x
    this.hero.weapon.visible = armed
    this.tools.visible = false
  }

  work(tool: 'axe' | 'pick' | 'hammer', yaw: number, progress: number) {
    this.hero.hero.rotation.y = yaw
    this.hero.weapon.visible = false
    this.tools.visible = true
    this.axe.visible = tool === 'axe'
    this.pick.visible = !this.axe.visible
    const phase = progress % 1
    const stroke = Math.pow(phase, 2.7)
    this.tools.position.set(0.32, 1.07, 0.51)
    this.tools.rotation.set(-0.42 + 2.18 * stroke, 0.04, tool === 'axe' ? -0.69 : 0.12)
    this.tools.scale.setScalar(tool === 'hammer' ? 0.76 : 1)
    this.hero.trunk.rotation.x = 0.06 + stroke * 0.28
    this.hero.shoulders[1].rotation.x = -2.38 + stroke * 1.3
    this.hero.shoulders[0].rotation.x = -2.15 + stroke * 1.2
  }

  private setWeapon(weapon: WeaponId) {
    if (weapon === this.lastWeapon) return
    this.lastWeapon = weapon
    this.hero.sword.visible = weapon === 'katana'
    for (const [id, gun] of this.hero.guns) gun.model.visible = id === weapon
  }

  private animateHero(sim: CombatSim, dt: number) {
    const player = sim.player
    const movement = Math.min(
      1,
      Math.hypot(player.x - this.previousX, player.y - this.previousY) / (Math.max(0.012, dt) * 4),
    )
    this.previousX = player.x
    this.previousY = player.y
    const weapon = player.weapon
    const sword = weapon === 'katana'
    const profile = !sword ? gunProfiles[weapon] : undefined
    this.strike = Math.max(0, this.strike - dt * (sword ? 3.8 : 9))
    this.recoil *= Math.exp(-dt * (profile?.settle ?? 9))
    this.hitTilt *= Math.exp(-dt * 10)
    this.dash = Math.max(0, this.dash - dt * 5)
    this.gait += dt * (2 + 11 * movement)
    const targetAngle = Math.atan2(player.aimX, player.aimY)
    const shortest = Math.atan2(Math.sin(targetAngle - this.yaw), Math.cos(targetAngle - this.yaw))
    this.yaw += shortest * Math.min(1, dt * 25)
    this.hero.hero.visible = true
    this.heroShadow.visible = true
    this.hero.hero.position.set(player.x, player.z, player.y)
    this.hero.hero.rotation.y = this.yaw
    this.heroShadow.position.set(player.x, 0.018, player.y)
    this.hero.trunk.position.y = Math.sin(this.gait * 2) * movement * 0.041
    this.hero.trunk.rotation.set(
      0.07 + movement * 0.1 + this.dash * 0.22 - this.recoil * 0.1,
      (sword ? this.strike * (this.facingRight ? 0.33 : -0.33) : -0.09) + this.hitTilt * 0.12,
      Math.sin(this.gait) * 0.04 + this.hitTilt * 0.16,
    )
    this.hero.cloak.rotation.x = 0.29 + Math.sin(this.gait) * 0.1 + movement * 0.46 + this.dash * 0.3
    this.hero.legs[0].rotation.x = Math.sin(this.gait) * 0.47 * movement - this.dash * 0.32
    this.hero.legs[1].rotation.x = -Math.sin(this.gait) * 0.47 * movement + this.dash * 0.38
    const loading = player.reloadTimer > 0
    const reloadT = loading
      ? Math.max(0, Math.min(1, 1 - player.reloadTimer / Math.max(0.001, this.reloadDuration)))
      : 0
    const reloadPose = Math.sin(reloadT * Math.PI)
    this.hero.shoulders[0].rotation.set(
      player.blocking ? -1.32 : profile ? -0.58 - reloadPose * 0.94 : Math.sin(this.gait) * 0.34 * movement,
      0,
      profile ? -0.34 : -0.12,
    )
    this.hero.shoulders[1].rotation.set(
      sword ? -0.38 - this.strike * 1.15 : -0.87 + this.recoil * 0.15 + reloadPose * 0.34,
      0,
      sword ? 0.31 + this.strike * (this.facingRight ? 1.17 : -0.55) : -0.24,
    )
    this.setWeapon(weapon)
    if (weapon === 'katana') {
      const arc = this.strike * (this.facingRight ? 1.3 : -1.3)
      this.hero.weapon.position.set(0.46 - this.strike * 0.24, 0.92 + this.strike * 0.23, 0.34 + this.strike * 0.19)
      this.hero.weapon.rotation.set(0.24 - this.strike * 0.31, arc, 0.21 + arc * 0.27)
    } else {
      const gun = this.hero.guns.get(weapon)!
      const pose = gunProfiles[weapon]
      this.hero.weapon.position.set(
        pose.handX,
        pose.handY - reloadPose * 0.12,
        pose.handZ - this.recoil * pose.recoil * 0.4,
      )
      this.hero.weapon.rotation.set(
        -pose.recoil * this.recoil - reloadPose * 0.25,
        -reloadPose * 0.38,
        reloadPose * 0.64,
      )
      const cycle =
        weapon === 'shotgun'
          ? Math.sin(Math.PI * Math.min(1, this.recoil * 1.14)) * 0.23
          : this.recoil * (weapon === 'pistol' ? 0.09 : 0.035)
      gun.action.position.z = -cycle
      gun.magazine.position.y = -reloadPose * (weapon === 'machineGun' ? 0.39 : 0.22)
      gun.magazine.position.z = -reloadPose * (weapon === 'rocket' ? 0.35 : 0.09)
      gun.magazine.rotation.z = reloadPose * 0.25
    }
    this.aimTip.visible = !sword
    this.reticle.visible = true
    const reach = player.weapon === 'katana' ? 1.48 : 2.4
    this.reticle.position.set(player.x + player.aimX * reach, 0.085, player.y + player.aimY * reach)
    this.reticle.rotation.y = this.yaw
    this.guard.visible = player.blocking
    this.guard.rotation.y = this.yaw
    this.guard.position.set(player.x, 0.093, player.y)
    for (let index = 0; index < this.hero.stains.length; index++) {
      this.hero.stains[index].visible = this.effects.blood > 0 && index < this.bloodSpots
    }
  }

  sync(sim: CombatSim, dt: number) {
    this.consume(sim)
    this.hero.weapon.visible = true
    this.tools.visible = false
    this.light.intensity *= Math.exp(-dt * 12)
    this.stabbing = Math.max(0, this.stabbing - dt)
    this.animateHero(sim, dt)
    if (this.stabbing > 0) {
      this.hero.weapon.rotation.set(Math.PI * 0.5, 0, 0)
      this.hero.weapon.position.set(0.24, 1.25, 1.1 * Math.sin(this.stabbing * 10))
    }
    for (const mesh of this.batches) mesh.count = 0

    for (const enemy of sim.enemies) {
      if (!enemy.active) continue
      const kind = ENEMY_KINDS.indexOf(enemy.kind)
      const pieces = this.enemyBatches[Math.max(0, kind)]
      const size = Math.max(0.67, enemy.radius * (kind === 3 ? 1.78 : 1.91))
      const wobble = Math.sin(sim.elapsed * 11 + enemy.id * 2.399)
      const height =
        enemy.z +
        Math.abs(wobble) * 0.037 +
        (enemy.statusElement === 'electric' && enemy.statusTime > 0 ? 0.09 * Math.sin(sim.elapsed * 59) : 0)
      const heading = Math.atan2(sim.player.x - enemy.x, sim.player.y - enemy.y)
      if (kind === 4) {
        for (const side of [-1, 1]) {
          const reach = side * (0.83 + 0.14 * wobble)
          this.draw(
            this.wings,
            enemy.x + Math.cos(heading) * reach,
            enemy.y - Math.sin(heading) * reach,
            height + 0.98 + wobble * 0.51,
            1.52,
            0.092,
            0.52,
            heading + side * 0.37,
            BLUE,
            wobble,
          )
        }
      }
      this.color.copy(kind > 1 ? BONE : TERRACOTTA)
      if (enemy.statusTime > 0) this.color.lerp(elementTint[enemy.statusElement], 0.31)
      if (enemy.flash > 0) this.color.lerp(WHITE, 0.64)
      const compression = enemy.flash > 0 ? 0.055 : 0
      this.draw(
        pieces[0],
        enemy.x,
        enemy.y,
        height,
        size * (1 + compression),
        size * (1 + wobble * 0.025 - compression),
        size,
        heading,
        this.color,
      )
      this.draw(pieces[1], enemy.x, enemy.y, height, size, size, size, heading)
      this.draw(pieces[2], enemy.x, enemy.y, height, size, size, size, heading, this.enemyTints[Math.max(0, kind)])
      this.draw(this.shadows, enemy.x, enemy.y, 0.016, size * 0.64, 1, size * 0.57, heading)
      if (enemy.telegraph > 0) {
        const radius = Math.max(0.8, enemy.radius * 1.6) * (1 + 0.08 * Math.sin(sim.elapsed * 25))
        this.draw(this.telegraphs, enemy.x, enemy.y, 0.055, radius, 1, radius, 0, RED)
        const range = kind === 1 ? 3.2 : kind === 3 ? 5.2 : 1.5
        const lead = radius + range * 0.5
        this.color.copy(RED).multiplyScalar(0.47 + 0.44 * Math.min(1, enemy.telegraph * 3))
        this.draw(
          this.tellLines,
          enemy.x + Math.sin(heading) * lead,
          enemy.y + Math.cos(heading) * lead,
          0.058,
          0.036,
          0.012,
          range,
          heading,
          this.color,
        )
      }
    }

    for (const projectile of sim.projectiles) {
      if (!projectile.active) continue
      const angle = Math.atan2(projectile.vx, projectile.vy)
      const color = projectile.friendly ? (elementTint[projectile.element] ?? GOLD) : elementTint.enemy
      const size = projectile.friendly ? Math.max(0.052, projectile.radius) : Math.max(0.105, projectile.radius * 1.2)
      const stretch = projectile.friendly
        ? projectile.weapon === 'rocket'
          ? 0.48
          : projectile.weapon === 'pistol'
            ? 0.22
            : projectile.weapon === 'machineGun'
              ? 0.3
              : 0.13
        : size * 1.52
      this.draw(this.shots, projectile.x, projectile.y, projectile.z + 0.115, size, size * 0.8, stretch, angle, color)
      this.color.copy(color).multiplyScalar(0.57)
      if (projectile.friendly && (projectile.weapon !== 'shotgun' || projectile.id % 3 === 0)) {
        const length = Math.hypot(projectile.vx, projectile.vy) || 1
        const trail =
          projectile.weapon === 'prism'
            ? 1.4
            : projectile.weapon === 'rocket'
              ? 0.78
              : projectile.weapon === 'machineGun'
                ? 0.54
                : 0.38
        this.drawLine(
          projectile.x,
          projectile.y,
          projectile.z + 0.11,
          projectile.x - (projectile.vx / length) * trail * 1.4,
          projectile.y - (projectile.vy / length) * trail * 1.4,
          projectile.z + 0.11,
          projectile.weapon === 'prism' ? 0.088 : 0.026,
          projectile.weapon === 'rocket' ? METEOR : color,
        )
        if (projectile.weapon === 'rocket' && sim.tick % 2 === 0 && dt > 0)
          this.poolFx('smoke', projectile.x, projectile.y, projectile.z, 0, 0, 0.55, 0.42, 0.23, SMOKE)
        const trailingX = projectile.x - (projectile.vx / length) * trail
        const trailingY = projectile.y - (projectile.vy / length) * trail
        this.draw(
          this.bolts,
          trailingX,
          trailingY,
          projectile.z + 0.115,
          size * 0.45,
          size * 0.45,
          stretch * 1.7,
          angle,
          this.color,
        )
      }
    }

    for (const item of sim.pickups) {
      if (!item.active) continue
      const tint = item.kind === 'xp' ? BLUE : item.kind === 'health' ? RED : GOLD
      const size = item.kind === 'xp' ? 0.16 : 0.25
      const bob = 0.25 + Math.sin(sim.elapsed * 4 + item.id) * 0.065
      this.draw(this.loot, item.x, item.y, bob, size, size * 1.4, size, item.id + sim.elapsed, tint)
    }

    if (sim.rift) {
      const { x, y, ticks, radius } = sim.rift
      const inner = radius * (1 - ticks / 52)
      this.draw(this.telegraphs, x, y, 0.095, radius, 1, radius, 0, RED)
      this.draw(this.rings, x, y, 0.105, inner, 1, inner, 0, RED)
      for (let i = 0; i < 10; i++) {
        const a = (i * TAU) / 10 + sim.elapsed * 0.9
        this.draw(this.sparks, x + radius * Math.sin(a), y + radius * Math.cos(a), 0.2, 0.085, 0.25, 0.085, a, METEOR)
      }
    }
    for (const goal of sim.objectives) {
      if (goal.kind === 'ore' && !goal.complete) {
        this.draw(this.debris, goal.x, goal.y, 0.49, 0.95, 0.98, 0.85, 0.77, STONE)
        for (let i = 0; i < 5; i++) {
          this.draw(
            this.impacts,
            goal.x + Math.sin(i * 1.25) * 0.37,
            goal.y + Math.cos(i * 1.25) * 0.37,
            0.78,
            0.13,
            0.31,
            0.16,
            i,
            GOLD,
          )
        }
      }
      const tint = goal.complete ? BLUE : GOLD
      const radius = goal.kind === 'rune' ? 1.75 : goal.kind === 'ore' ? 0.93 : 1.4
      this.color.copy(tint).multiplyScalar(goal.complete ? 0.72 : 0.36)
      this.draw(this.objectives, goal.x, goal.y, 0.06, radius, 1, radius, sim.elapsed * 0.2, this.color)
      this.draw(
        this.objectiveCores,
        goal.x,
        goal.y,
        0.57 + Math.sin(sim.elapsed * 2.5) * 0.15,
        0.24,
        0.68,
        0.24,
        sim.elapsed,
        tint,
      )
      const progress = goal.complete ? 24 : Math.ceil(Math.min(1, goal.progress / goal.target) * 24)
      for (let index = 0; index < progress; index++) {
        this.draw(this.objectiveTicks, goal.x, goal.y, 0.067, radius, 1, radius, (-index * TAU) / 24, tint)
      }
    }

    const pet = sim.pet
    this.companion.pet.visible = Boolean(pet)
    if (pet) {
      this.companion.pet.position.set(pet.x, pet.z + Math.abs(Math.sin(sim.elapsed * 16)) * 0.035, pet.y)
      this.companion.pet.rotation.y = Math.atan2(sim.player.x - pet.x, sim.player.y - pet.y)
      this.companion.tail.rotation.y = Math.sin(sim.elapsed * 8) * 0.43
      this.companion.aura.visible = pet.flash > 0
    }

    this.stepFallen(dt)
    this.stepMarks(sim, dt)
    this.stepFx(dt)
    for (const mesh of this.batches) {
      if (mesh.count === 0) continue
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16)
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) {
        mesh.instanceColor.clearUpdateRanges()
        mesh.instanceColor.addUpdateRange(0, mesh.count * 3)
        mesh.instanceColor.needsUpdate = true
      }
    }
  }

  private stepFallen(dt: number) {
    const friction = Math.exp(-dt * 3.1)
    for (const body of this.fallen) {
      if (body.life <= 0) continue
      body.life -= dt
      body.x += body.vx * dt
      body.y += body.vy * dt
      body.vx *= friction
      body.vy *= friction
      body.z = Math.max(0, body.z - 2.4 * dt)
      const age = 2.9 - body.life
      const delay = body.pose === 'kneel' ? 0.44 : body.pose === 'shock' ? 0.29 : 0
      if (body.pose === 'spin') body.heading += dt * 16 * Math.exp(-age * 3)
      if (body.pose === 'shock' && age < 0.48) body.heading += Math.sin(age * 107) * 0.16
      const progress = Math.max(0, Math.min(1, (age - delay) * 4.6))
      const tilt = Math.PI * 0.48 * (1 - (1 - progress) ** 2)
      const size = body.size * Math.max(0.01, Math.min(1, body.life * 2.6))
      const tint = this.color.copy(body.kind > 1 ? STONE : TERRACOTTA).multiplyScalar(0.62)
      const damaged = body.missing && this.effects.blood > 0 ? this.damagedBodies[body.kind]?.[body.missing] : null
      this.draw(
        damaged ?? this.enemyBatches[body.kind][0],
        body.x,
        body.y,
        body.z + progress * 0.25 * size,
        size,
        size * (body.pose === 'crush' ? 0.19 : body.pose === 'kneel' && age < 0.44 ? 0.64 : 1),
        size * (body.pose === 'crush' ? 0.42 : 1),
        body.heading,
        tint,
        tilt,
      )
      if (body.pose === 'split' && this.effects.blood > 0) {
        const half = this.damagedBodies[body.kind]?.upper
        const reach = Math.min(age * 3, 1.14)
        if (half)
          this.draw(
            half,
            body.x + Math.cos(body.heading) * reach,
            body.y - Math.sin(body.heading) * reach,
            body.z + 0.16 + Math.max(0, age * (3.3 - age * 6)),
            size,
            size,
            size,
            body.heading - reach * 0.85,
            tint,
            -tilt,
          )
      }
      if (
        !body.blood ||
        this.effects.blood <= 0 ||
        body.scars >= 13 ||
        Math.hypot(body.x - body.scarX, body.y - body.scarY) < 0.21
      )
        continue
      body.scarX = body.x
      body.scarY = body.y
      body.scars++
      this.poolFx(
        'stain',
        body.x,
        body.y,
        0.032,
        0,
        0,
        0,
        8.5,
        (0.38 - body.scars * 0.016) * this.effects.blood,
        FLESH,
        true,
        body.heading,
      )
    }
  }

  private stepMarks(sim: CombatSim, dt: number) {
    for (const mark of this.marks) {
      if (mark.life <= 0) continue
      mark.life -= dt
      const target = sim.enemies[mark.enemy]
      if (!target?.active || target.generation !== mark.generation) {
        mark.life = 0
        continue
      }
      if (mark.blood && this.effects.blood <= 0) continue
      const facing = Math.atan2(sim.player.x - target.x, sim.player.y - target.y)
      const angle = facing + mark.angle
      const reach = target.radius * (Math.abs(Math.sin(mark.angle)) > 0.72 ? 0.8 : 0.58)
      const x = target.x + Math.sin(angle) * reach
      const y = target.y + Math.cos(angle) * reach
      const scale = mark.scale * Math.min(1, mark.life * 2)
      this.draw(
        this.impacts,
        x,
        y,
        target.z + mark.height,
        scale,
        scale * 1.12,
        scale * 0.45,
        angle,
        mark.blood ? FLESH : SCORCH,
      )
    }
  }

  private stepFx(dt: number) {
    for (const effect of this.fx) {
      if (!effect.active) continue
      effect.life -= dt
      if (effect.life <= 0) {
        effect.active = false
        continue
      }
      const lifetime = effect.life / effect.duration
      if (effect.blood && this.effects.blood <= 0) continue
      switch (effect.type) {
        case 'debris': {
          if (effect.z > 0.11 || effect.dz > 0) {
            effect.x += effect.dx * dt
            effect.y += effect.dy * dt
            effect.z = Math.max(0.11, effect.z + effect.dz * dt)
            effect.dz -= 9 * dt
            effect.rotation += dt * 13
          }
          const size = effect.scale * Math.min(1, lifetime * 6)
          this.draw(
            this.debris,
            effect.x,
            effect.y,
            effect.z,
            size,
            size * 0.78,
            size * 1.18,
            effect.rotation,
            effect.color,
          )
          break
        }
        case 'spark': {
          effect.x += effect.dx * dt
          effect.y += effect.dy * dt
          effect.z += effect.dz * dt
          effect.dz -= 9 * dt
          if (effect.z <= 0.035 && effect.dz < 0) {
            if (effect.blood) {
              effect.type = 'stain'
              effect.duration = 7 + Math.random() * 5
              effect.life = effect.duration
              effect.z = 0.027
            } else {
              effect.active = false
            }
            break
          }
          const size = effect.scale * (0.3 + lifetime * 0.7)
          const direction = effect.blood ? Math.atan2(effect.dx, effect.dy) : effect.rotation
          this.draw(
            effect.blood ? this.splatter : this.sparks,
            effect.x,
            effect.y,
            effect.z,
            size,
            size * 0.78,
            size * (effect.blood ? 2.2 : 1.5),
            direction,
            effect.color,
          )
          break
        }
        case 'stain': {
          const size = effect.scale * Math.min(1, lifetime * 3)
          this.color.copy(effect.color).multiplyScalar(0.34 + lifetime * 0.32)
          this.draw(this.stains, effect.x, effect.y, effect.z, size * 0.77, 1, size * 1.48, effect.rotation, this.color)
          break
        }
        case 'ring': {
          const size = effect.scale * (1 - lifetime * 0.76)
          this.color.copy(effect.color).multiplyScalar(lifetime)
          this.draw(this.rings, effect.x, effect.y, effect.z, size, 1, size, effect.rotation, this.color)
          break
        }
        case 'case': {
          if (effect.z > 0.045 || effect.dz > 0) {
            effect.x += effect.dx * dt
            effect.y += effect.dy * dt
            effect.z = Math.max(0.045, effect.z + effect.dz * dt)
            effect.dz -= 12 * dt
            effect.rotation += dt * 13
            if (effect.z <= 0.045 && effect.dz < -1.12) {
              effect.dz *= -0.29
              effect.dx *= 0.51
              effect.dy *= 0.51
            }
          }
          const size = effect.scale * Math.min(1, lifetime * 4)
          this.draw(
            this.cases,
            effect.x,
            effect.y,
            effect.z,
            size * 0.55,
            size * 0.76,
            size * 1.27,
            effect.rotation,
            effect.color,
          )
          break
        }
        case 'flare': {
          const size = effect.scale * Math.min(1, lifetime * 1.8)
          this.color.copy(effect.color).multiplyScalar(lifetime * 2.4)
          this.draw(
            this.flares,
            effect.x,
            effect.y,
            effect.z,
            size,
            size * 0.74,
            size * (1.45 + effect.dz),
            effect.rotation,
            this.color,
          )
          break
        }
        case 'smoke': {
          effect.x += effect.dx * dt
          effect.y += effect.dy * dt
          effect.z += effect.dz * dt
          const size = effect.scale * (1.32 - lifetime * 0.58) * Math.min(1, lifetime * 2.5)
          this.color.copy(effect.color).multiplyScalar(0.49 + lifetime * 0.17)
          this.draw(
            this.smoke,
            effect.x,
            effect.y,
            effect.z,
            size,
            size * 0.82,
            size,
            effect.rotation + lifetime,
            this.color,
          )
          break
        }
        case 'slash': {
          const angle = effect.rotation + (0.32 - lifetime) * effect.dz * 1.7
          const size = effect.scale * (1.12 - 0.44 * lifetime)
          this.color.copy(effect.color).multiplyScalar(lifetime * 1.9)
          this.draw(this.slashes, effect.x, effect.y, effect.z, size, 1, size, angle, this.color)
          break
        }
        case 'aura': {
          const outer = effect.scale * (1 - 0.14 * lifetime)
          const inner = effect.scale * (0.43 + 0.52 * (1 - lifetime))
          this.color.copy(effect.color).multiplyScalar(lifetime * 1.65)
          this.draw(this.auras, effect.x, effect.y, effect.z, outer, 1, outer, 0, this.color)
          this.draw(this.auras, effect.x, effect.y, effect.z, inner, 1, inner, 0, this.color)
          break
        }
        case 'meteor': {
          const size = effect.scale * 0.2
          const height = 0.5 + 6.8 * lifetime
          const offset = lifetime * 3
          this.draw(
            this.debris,
            effect.x + offset,
            effect.y - offset,
            height,
            size,
            size,
            size,
            effect.rotation + lifetime * 3,
            effect.color,
          )
          this.color.copy(effect.color).multiplyScalar(1.72)
          this.drawLine(
            effect.x + offset,
            effect.y - offset,
            height,
            effect.x + offset + 1.15,
            effect.y - offset - 1.15,
            height + 3.3,
            size * 0.58,
            this.color,
          )
          break
        }
        case 'waterfall': {
          const angle = Math.atan2(effect.dx, effect.dy)
          const wave = 1 - lifetime
          this.color.copy(effect.color).multiplyScalar(lifetime * 1.65)
          this.draw(this.slashes, effect.x, effect.y, 0.32, effect.scale, 1, effect.scale, angle, this.color)
          const columns = this.effects.density < 0.8 ? 4 : 7
          for (let column = 0; column < columns; column++) {
            const across = (column / (columns - 1) - 0.5) * effect.scale * 1.42
            const x = effect.x + Math.cos(angle) * across + effect.dx * wave * 1.1
            const y = effect.y - Math.sin(angle) * across + effect.dy * wave * 1.1
            const peak = (0.45 + Math.sin((column + 1) * 1.4) * 0.16) * effect.scale * lifetime
            this.drawLine(
              x - effect.dx * 0.4,
              y - effect.dy * 0.4,
              peak + 0.12,
              x,
              y,
              effect.z,
              0.085 + lifetime * 0.11,
              this.color,
            )
          }
          break
        }
        case 'lightning': {
          this.color.copy(effect.color).multiplyScalar(Math.min(2.4, lifetime * 2.8))
          const skyHeight = Math.min(7.5, effect.scale * 2.1)
          const segments = 5
          let fromX = effect.x
          let fromY = effect.y
          let height = effect.z
          for (let step = 1; step <= segments; step++) {
            const offset = step === segments ? 0 : 0.61
            const toX = effect.x + Math.cos(effect.rotation + step * 6.25 + lifetime) * offset
            const toY = effect.y + Math.sin(effect.rotation + step * 3.33 + lifetime) * offset
            const toZ = effect.z + (skyHeight * step) / segments
            this.drawLine(fromX, fromY, height, toX, toY, toZ, 0.035 + lifetime * 0.09, this.color)
            fromX = toX
            fromY = toY
            height = toZ
          }
          break
        }
      }
    }
  }
}
