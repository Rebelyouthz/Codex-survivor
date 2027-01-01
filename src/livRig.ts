import { KNOT_GRIP } from './redKnot.ts'
import { swordPlane } from './swordMotion.ts'
import type { CampaignHero } from './campaign.ts'
import { signal, type CircuitRanks } from './clinic.ts'
import { family, gem, type Outfit } from './outfit.ts'
import type { SetId } from './sets.ts'
import { BODY_SLOTS } from './progression.ts'
import * as THREE from 'three'
import { Sash, type Limb } from './sash.ts'
import { ScarfPanel } from './scarf.ts'
import { LEG, Stride } from './stride.ts'
import type { WeaponId } from './combat.ts'
import { gunProfiles } from './gunProfiles.ts'

/** Authored root-space constraints. A shared solution drives both gloves and the prop sockets. */
export interface ContactPose {
  time: number
  pelvis: THREE.Vector3
  spine: THREE.Euler
  gaze: THREE.Euler
  feet: { point: THREE.Vector3; pitch: number }[]
  right: THREE.Vector3
  blade: THREE.Quaternion
  left: THREE.Vector3
  palm: THREE.Quaternion
  linked: number
  air: number
  turn: number
}

export interface LivPose {
  seated?: number
  collapse?: number
  time: number
  /** One full running cycle, in radians. Movement direction is local to root. */
  gait?: number
  move?: number
  /** Metres a second over the ground: which gait she is in and how long her strides are. */
  speed?: number
  bank?: number
  drive?: number
  strafe?: number
  forward?: number
  turn?: number
  weapon?: WeaponId
  /** Inspect a weapon held across the chest in the fitting room. */
  display?: boolean
  /** Bowstring depth (metres behind the riser) and hand recovery after release. */
  nock?: number
  releaseAge?: number
  profile?: { handX: number; handY: number; handZ: number; recoil: number }
  /** Strike, stab, recoil and dash decay from 1 to 0. Reload and tool advance from 0 to 1. */
  rising?: boolean
  bladeStep?: number
  chamber?: number
  preparation?: number
  /** Forward shift of the root to counter at the boots, in metres. */
  cutReach?: number
  /** Fade an interrupted cut back to the ordinary grip. */
  cutBlend?: number
  brake?: number
  strike?: number
  facingRight?: boolean
  stab?: number
  aimPitch?: number
  recoil?: number
  shoulder?: number
  aimTurn?: number
  pump?: number
  feed?: number
  reload?: number
  dash?: number
  /** 0 to 1: knees to the chest, chin down and arms in, for the roll of a dash. */
  tuck?: number
  /** 0 to 1: stretched out with her arms ahead, before the shoulder meets the ground. */
  dive?: number
  hit?: number
  block?: boolean
  dual?: boolean
  leftYaw?: number
  leftRecoil?: number
  tool?: number
  /** How far her hands have the lid of a chest: 0 to 1 down to it, a strain, and up. `grip` is how much of her does it. */
  pry?: number
  grip?: number
  stains?: number
}

const { sin, cos, PI } = Math
const { clamp, lerp, smoothstep } = THREE.MathUtils
// All three parts of the pump (hand, slide, extraction) use simulation time.
export function pumpStroke(age: number) {
  return smoothstep(age, 0.065, 0.17) * (1 - smoothstep(age, 0.19, 0.32))
}

// The chamber and glove ride the same hinge during a revolver reload.
export function craneAngle(t: number) {
  return 1.37 * smoothstep(t, 0.06, 0.24) * (1 - smoothstep(t, 0.72, 0.87))
}

// The slide comes back only after seating, with a much faster forward stroke.
export function chamberStroke(t: number) {
  return smoothstep(t, 0.74, 0.85) * (1 - smoothstep(t, 0.85, 0.904))
}
// The support side seats a fraction later. Remap both ends so even a
// shortened perfect reload reaches both latches before the next shot.
export function leftCycle(t: number) {
  return smoothstep(t, 0.085, 0.975)
}

export function pairedSlide(
  action: THREE.Object3D,
  magazine: THREE.Object3D,
  weapon: string,
  progress: number,
  kick: number,
) {
  const slide = chamberStroke(progress)
  const drop = smoothstep(progress, 0.09, 0.38) * (1 - smoothstep(progress, 0.46, 0.74))
  action.position.z = -kick * (weapon === 'pistol' ? 0.055 : 0.035) - slide * (weapon === 'pistol' ? 0.075 : 0.11)
  magazine.position.set(drop * 0.067, -drop * (weapon === 'smg' ? 0.24 : 0.19), -drop * 0.075)
  magazine.rotation.set(-drop * 0.22, 0, -drop * 0.24)
}
export function shellFeed(progress: number, shells: number) {
  const phase = clamp((progress - 0.15) / 0.68, 0, 1) * shells
  return sin(PI * (phase % 1)) ** 2
}

// Palm centres at the front of each detachable box in the weapon mesh's own
// coordinates. The trigger hand carries the receiver, the other owns the box
// from extraction to seating. Drums, tubes, cylinders and paired guns differ.
const boxes: Partial<Record<WeaponId, THREE.Vector3>> = {
  pistol: new THREE.Vector3(-.07, -.15, -.016),
  smg: new THREE.Vector3(-.065, -.108, .17),
  rifle: new THREE.Vector3(-.065, -.081, .186),
  arcfork: new THREE.Vector3(-.072, -.076, .181),
  sunjaw: new THREE.Vector3(-.08, -.088, .213),
  thornjack: new THREE.Vector3(-.076, -.093, .233),
  machineGun: new THREE.Vector3(-.099, -.101, .17),
}
for (const id of ['keelbolt', 'hornetgun', 'saltshot', 'glacerifle', 'sawthorn', 'tidecoil', 'wraithbell', 'cindermaw'] as const)
  boxes[id] = new THREE.Vector3(-.073, -.09, .21 * gunProfiles[id].length)
boxes.veindrinker = new THREE.Vector3(-.065, -.061, .12)
for (const id of ['harpoon', 'viper', 'shard'] as const)
  boxes[id] = new THREE.Vector3(-.076, -.114, .26 * gunProfiles[id].length)

const identity = new THREE.Quaternion()
const down = new THREE.Vector3(0, -1, 0)
/** Both hands by the hip, the blade streaming behind her: how a long sword is carried at a run. */
const TRAILING = new THREE.Quaternion().setFromRotationMatrix(
  new THREE.Matrix4().lookAt(new THREE.Vector3(0.36, -0.06, -0.93), new THREE.Vector3(), new THREE.Vector3(-0.5, 1, 0)),
)
const thigh = 455
const arm = 332

// Pattern dimensions in mm. Each section specifies height, two radii, centre
// offset and the rise of the hem at the side and front respectively.
type Section = [number, number, number, number?, number?, number?, number?]
type Finish = number | [color: number, metalness: number, emission?: number]
type Skin = THREE.Bone | THREE.Bone[]
const weave: Finish = [0x202c38, 0.04, 0.08]
const seam = 0x0b1118
const graphite: Finish = [0x415567, 0.34, 0.15]
const enamel: Finish = [0x687d8c, 0.43, 0.11]
const steel: Finish = [0xb2c5bd, 0.62]
const copper: Finish = [0xd6985a, 0.49, 0.065]
const leather = 0x583a30
const turquoise: Finish = [0x25f4d7, 0.08, 1.05]
const visor: Finish = [0x2bf7dc, 0.1, 1.02]
const glass: Finish = [0x0d7676, 0.39, 0.15]
const jade: Finish = [0x19867e, 0.31, 0.23]
const ember: Finish = [0xe6431a, 0, 0.165]
const saffron: Finish = [0xffad48, 0, 0.2]
const oxblood = 0x8c2119
const hair: Finish = [0x392525, 0.06, 0.085]
const strand: Finish = [0x744030, 0.07, 0.075]
const skin: Finish = [0xe19a73, 0.03, 0.22]

/** Bake all tailored surfaces into one indexed, vertex-coloured skin. */
/** Plate and piping of each family. */
const cloths: Record<SetId, readonly [Finish, Finish]> = {
  Kestrel: [
    [0x257777, 0.36, 0.15],
    [0x7affde, 0.32, 0.5],
  ],
  Bastion: [
    [0x697381, 0.56, 0.11],
    [0xf5ab51, 0.51, 0.33],
  ],
  Wicker: [
    [0x7d5422, 0.04, 0.03],
    [0xe9bd62, 0.05, 0.12],
  ],
  Herla: [
    [0x641c29, 0.14, 0.07],
    [0xd6dbe4, 0.72, 0.14],
  ],
  Sunwatch: [
    [0x752d19, 0.68, 0.08],
    [0xffbf4f, 0.7, 0.25],
  ],
  Nacre: [
    [0x104a52, 0.49, 0.2],
    [0xe8c880, 0.72, 0.21],
  ],
  Nightglass: [
    [0x211c39, 0.23, 0.21],
    [0xbda2f2, 0.48, 0.33],
  ],
  Shoreline: [
    [0x134570, 0.16, 0.09],
    [0x76e6fb, 0.45, 0.32],
  ],
  Barrow: [
    [0x35605a, 0.5, 0.07],
    [0xc98f4b, 0.68, 0.16],
  ],
}
const fieldDyes = {
  sera: new Map<Finish, number>([
    [hair, 0xaaa79a], [strand, 0xe9e9d8], [ember, 0xcf7623], [saffron, 0xffc362], [oxblood, 0x74421b],
    [turquoise, 0x80ffc2], [jade, 0x597366], [weave, 0x22252c], [graphite, 0x554c40],
  ]),
  inez: new Map<Finish, number>([
    [hair, 0x372221], [strand, 0x7d4327], [ember, 0x8e333a], [saffron, 0xeeba60], [oxblood, 0x59232a],
    [turquoise, 0xffcb70], [visor, 0xffdf8f], [glass, 0x98621d], [weave, 0x133735], [graphite, 0x28514c],
  ]),
}

export class Pattern {
  hero: CampaignHero = 'liv'
  bones: THREE.Bone[] = []
  private vertices: number[] = []
  private indices: number[] = []
  private colors: number[] = []
  private finish: number[] = []
  private joints: number[] = []
  private weights: number[] = []

  bone(name: string, y = 0) {
    const bone = new THREE.Bone()
    bone.name = name
    bone.position.y = y / 1000
    this.bones.push(bone)
    return bone
  }

  chain(name: string, links: number, step: number) {
    return Array.from({ length: links + 1 }, (_, i) => this.bone(name + (i === links ? 'Tip' : i), -step * i))
  }

  // Closed elliptical panels or partial wraps, with optional squared-off sides.
  loft(owner: Skin, paint: Finish, rows: Section[], count = 12, from = -PI, to = PI, power = 1) {
    const [hex, metalness, glow = 0] = typeof paint === 'number' ? [paint, 0.04] : paint
    const color = new THREE.Color(this.hero === 'liv' ? hex : fieldDyes[this.hero].get(paint) ?? hex)
    // Sew shadows into the fold and brighten the exposed bevels once, in
    // linear colour. The contrast then follows the cloth and survives a turn.
    const scarf = paint === ember || paint === oxblood || paint === saffron
    const lens = paint === visor || paint === glass
    const metal = THREE.DataUtils.toHalfFloat(metalness)
    const emission = THREE.DataUtils.toHalfFloat(glow)
    const closed = to - from >= 2 * PI
    const width = closed ? count : count + 1
    const ascending = rows[0][0] < rows[rows.length - 1][0]
    const first = this.vertices.length / 3
    for (let i = 0; i < rows.length; i++) {
      const [y, rx, rz, x = 0, z = 0, riseX = 0, riseZ = 0] = rows[ascending ? i : rows.length - 1 - i]
      let a: THREE.Bone,
        b: THREE.Bone,
        weight = 0
      if (Array.isArray(owner)) {
        const step = -owner[1].position.y * 1000
        // Limb sleeves bend only around the elbow or knee. Hair and cloth
        // distribute the bend over each link instead.
        const position =
          owner.length === 2 ? smoothstep(-y, step - 50, step + 50) : clamp(-y / step, 0, owner.length - 1)
        const link = Math.min(owner.length - 2, Math.floor(position))
        a = owner[link]
        b = owner[link + 1]
        weight = position - link
      } else a = b = owner
      const ia = this.bones.indexOf(a),
        ib = this.bones.indexOf(b)
      // Round once per ring so both normalized weights remain complementary.
      const blend = Math.round(weight * 65535)
      const height = i / (rows.length - 1)
      for (let j = 0; j < width; j++) {
        const angle = lerp(from, to, j / count)
        const u = Math.sign(sin(angle)) * Math.abs(sin(angle)) ** power
        const v = Math.sign(cos(angle)) * Math.abs(cos(angle)) ** power
        this.vertices.push((x + u * rx) / 1000, (y + u * riseX + v * riseZ) / 1000, (z + v * rz) / 1000)
        const side = Math.abs(u)
        let light = 1
        if (lens) light = (0.53 + 0.47 * v) * (0.66 + 0.34 * height)
        else if (paint === skin) light = 0.74 + 0.32 * v - 0.27 * smoothstep(y, -70, -32)
        else if (paint === hair || paint === strand) light = 0.7 + 0.54 * height + 0.22 * side
        else if (scarf) light = 0.66 + 0.28 * height + 0.18 * u - 0.23 * side ** 4
        else if (paint === weave || metalness > 0.25)
          light = 0.73 + 0.38 * height + (i === rows.length - 1 && metalness > 0.25 ? 0.22 : 0)
        this.colors.push(color.r * light, color.g * light, color.b * light)
        this.finish.push(metal, emission)
        this.joints.push(ia, ib, 0, 0)
        this.weights.push(65535 - blend, blend, 0, 0)
        if (!i || j >= count) continue
        const p = first + (i - 1) * width + j
        const q = first + (i - 1) * width + ((j + 1) % width)
        this.indices.push(p, q, p + width, q, q + width, p + width)
      }
    }
    if (closed) {
      const last = first + width * (rows.length - 1)
      for (let j = 1; j < count - 1; j++)
        this.indices.push(first, first + j + 1, first + j, last, last + j, last + j + 1)
    }
  }

  /** A lock of fur, a straw, a fang: broad at the root and drawn out to a point. */
  tuft(owner: Skin, paint: Finish, root: readonly [number, number, number], tip: readonly [number, number, number], r: number) {
    const at = (t: number, wide: number): Section => [
      lerp(root[1], tip[1], t),
      wide,
      wide,
      lerp(root[0], tip[0], t),
      lerp(root[2], tip[2], t),
    ]
    this.loft(owner, paint, [at(0, r * 0.7), at(0.4, r), at(1, 1.5)], 5)
  }

  // Bevelled metalwork, buckles and insets.
  pad(owner: Skin, paint: Finish, x: number, y: number, z: number, w: number, h: number, d: number, tilt = 0) {
    this.loft(
      owner,
      paint,
      [
        [y - h, w * 0.82, d * 0.8, x, z, tilt],
        [y - h * 0.67, w, d, x, z, tilt],
        [y + h * 0.67, w, d, x, z, tilt],
        [y + h, w * 0.82, d * 0.8, x, z, tilt],
      ],
      8,
      -PI,
      PI,
      0.53,
    )
  }

  cut() {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.vertices, 3))
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3))
    geometry.setAttribute('finish', new THREE.Float16BufferAttribute(this.finish, 2))
    const JointAttribute = this.bones.length <= 256 ? THREE.Uint8BufferAttribute : THREE.Uint16BufferAttribute
    geometry.setAttribute('skinIndex', new JointAttribute(this.joints, 4))
    geometry.setAttribute('skinWeight', new THREE.Uint16BufferAttribute(this.weights, 4, true))
    geometry.setIndex(this.indices)
    geometry.computeVertexNormals()
    return geometry
  }
  sew() {
    const geometry = this.cut()
    const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.79 })
    // Vary surface finish within one draw. A fine cold rim separates Liv's
    // black silhouette from the night scenes even without a bloom pass.
    material.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'attribute vec2 finish; varying vec2 vFinish;\n' +
        shader.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n vFinish = finish;')
      // A panel bends between at most two joints. Reuse its bound transform
      // for position and normal. The shared geometry keeps four slots for
      // Three's stock shadow and mirror materials and CPU pose queries.
      shader.vertexShader = shader.vertexShader
        .replace('#include <skinbase_vertex>', `
          #ifdef USE_SKINNING
            mat4 panelMatrix = getBoneMatrix(skinIndex.x);
            if (skinWeight.y > 0.0) {
              panelMatrix = panelMatrix * skinWeight.x + getBoneMatrix(skinIndex.y) * skinWeight.y;
            }
            panelMatrix = bindMatrixInverse * panelMatrix * bindMatrix;
          #endif
        `)
        .replace('#include <skinnormal_vertex>', `
          #ifdef USE_SKINNING
            objectNormal = mat3(panelMatrix) * objectNormal;
          #endif
        `)
        .replace('#include <skinning_vertex>', `
          #ifdef USE_SKINNING
            transformed = (panelMatrix * vec4(transformed, 1.0)).xyz;
          #endif
        `)
      shader.fragmentShader =
        'varying vec2 vFinish;\n' +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `
          metalnessFactor = vFinish.x;
          roughnessFactor -= 0.59 * vFinish.x;
          float rim = 1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0);
          // A narrow key-side glint catches the hardware, a much wider
          // cool edge keeps the dark fabric legible on the night route.
          vec3 edgeLight = vec3(.049,.139,.174);
          #if NUM_DIR_LIGHTS > 0
            float lit = max(dot(normal, directionalLights[0].direction), 0.);
            edgeLight += directionalLights[0].color * (lit * (.027 + .058 * vFinish.x));
          #endif
          totalEmissiveRadiance += diffuseColor.rgb * vFinish.y + edgeLight * rim * rim * rim;
        `,
        )
    }
    const mesh = new THREE.SkinnedMesh(geometry, material)
    mesh.add(...this.bones)
    mesh.bind(new THREE.Skeleton(this.bones))
    mesh.castShadow = true
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 1.55)
    return mesh
  }
}

function suit(p: Pattern, hips: THREE.Bone, chest: THREE.Bone) {
  p.loft(
    hips,
    weave,
    [
      [-105, 78, 55],
      [-76, 158, 100, 0, -12],
      [-34, 196, 128, 0, -17],
      [32, 194, 129, 0, -10],
      [108, 163, 102],
      [128, 146, 98],
    ],
    20,
  )
  p.loft(
    hips,
    leather,
    [
      [41, 198, 139, 0, -9, 21],
      [89, 182, 120, 0, -6, 21],
    ],
    20,
  )
  p.loft(
    hips,
    seam,
    [
      [47, 200, 141, 0, -9, 21],
      [78, 191, 131, 0, -6, 21],
    ],
    20,
  )
  // The shirt's body, rolled round the waist above the belt, and the knot of its sleeves.
  p.loft(
    hips,
    0x7a1f1a,
    [
      [66, 196, 138, 0, -7],
      [78, 209, 151, 0, -7, 8],
      [94, 207, 149, 0, -6, 14],
      [110, 186, 129, 0, -4, 8],
    ],
    20,
  )
  p.loft(
    hips,
    0x3a1a1c,
    [
      [84, 211, 153, 0, -7, 11],
      [89, 211, 153, 0, -7, 13],
    ],
    20,
  )
  p.pad(hips, 0x8a2a20, 3, 90, 158, 40, 44, 26, 14)
  p.pad(hips, 0x5d1a1a, 5, 88, 171, 18, 40, 12, 6)
  p.pad(hips, copper, 0, 65, 132, 47, 29, 10, 5)
  p.pad(hips, seam, 0, 65, 141, 35, 19, 8, 4)
  p.pad(hips, turquoise, 0, 65, 150, 21, 6, 3, 3)
  for (const s of [-1, 1]) {
    p.pad(hips, graphite, s * 156, 63 + s * 16, -58, 56, 57, 57)
    p.pad(hips, leather, s * 161, 82 + s * 16, -56, 58, 20, 61)
    p.pad(hips, steel, s * 170, 64 + s * 16, -113, 12, 12, 5)
    p.pad(hips, copper, s * 104, 59 + s * 10, 106, 9, 26, 13)
  }

  // Chest pivot at the waist. The cuirass has a curved ribcage, underarm
  // cutaways, a floating sternum piece and overlapping abdominal lames.
  p.loft(
    chest,
    weave,
    [
      [-47, 161, 105],
      [28, 149, 101],
      [79, 139, 99],
      [153, 158, 111],
      [226, 178, 126, 0, 6],
      [285, 193, 145, 0, 13],
      [338, 206, 132, 0, 4],
      [381, 208, 114, 0, -2],
      [406, 179, 91],
      [438, 83, 67],
    ],
    20,
  )
  for (let i = 0; i < 3; i++) {
    const width = [120, 124, 138][i],
      y = 38 + i * 57,
      depth = 102 + i * 7
    p.loft(
      chest,
      graphite,
      [
        [y - 11, width - 18, depth, 0, 3, 0, -24],
        [y, width, depth + 5, 0, 4, 0, -27],
        [y + 63, width + 9, depth + 8, 0, 2, 0, -29],
      ],
      10,
      -1.25,
      1.25,
    )
  }
  p.loft(
    chest,
    graphite,
    [
      [218, 172, 142, 0, 9, 0, -37],
      [250, 184, 146, 0, 15, 0, -19],
      [280, 188, 152, 0, 17],
      [325, 202, 145, 0, 6],
      [382, 207, 116],
    ],
    20,
    -1.43,
    1.43,
  )
  for (const s of [-1, 1]) {
    p.loft(chest, enamel, [
      [246, 10, 10, s * 35, 160, s * 8],
      [295, 59, 22, s * 84, 132, s * 35],
      [358, 66, 27, s * 108, 96, s * 23],
      [397, 45, 28, s * 136, 70],
    ])
    p.pad(chest, jade, s * 110, 341, 132, 48, 9, 10, 15 * s)
    p.pad(chest, turquoise, s * 93, 337, 144, 29, 5, 7, 9 * s)
    p.pad(chest, enamel, s * 113, 302, -84, 50, 93, 31)
  }
  // The asymmetrical sling runs from the hip over the opposite shoulder.
  p.loft(
    chest,
    leather,
    [
      [0, 23, 8, 126, 70],
      [76, 24, 8, 73, 100],
      [150, 25, 8, 18, 123],
      [222, 25, 9, -34, 159],
      [278, 25, 10, -73, 165],
      [353, 28, 12, -121, 133],
      [402, 27, 24, -152, 78],
    ],
    8,
  )
  p.pad(chest, copper, -42, 231, 169, 31, 29, 8, 18)
  p.pad(chest, seam, -42, 231, 176, 21, 19, 5, 12)
  // Recessed chronometer set into a spine-length plate.
  p.loft(chest, seam, [
    [46, 34, 19, 0, -98],
    [228, 81, 48, 0, -116],
    [382, 100, 48, 0, -110],
  ])
  p.pad(chest, jade, 0, 150, -147, 9, 59, 12)
  for (let i = 0; i < 3; i++) p.pad(chest, turquoise, 0, 115 + i * 38, -160, 6, 12, 5)
  for (const [radius, paint, depth] of [
    [96, copper, 156],
    [84, graphite, 165],
    [69, turquoise, 174],
    [56, seam, 179],
    [33, jade, 186],
    [22, turquoise, 191],
  ] as const) {
    p.loft(
      chest,
      paint,
      Array.from({ length: 15 }, (_, i): Section => {
        const a = PI * (i / 14 - 0.5)
        return [295 + radius * sin(a), Math.max(1, radius * cos(a)), 7, 0, -depth]
      }),
      8,
    )
  }
  p.loft(
    chest,
    weave,
    [
      [390, 78, 72],
      [530, 69, 64],
    ],
    14,
  )

  // Folded, windblown neck wrap, pinned on one side.
  p.loft(
    chest,
    oxblood,
    [
      [365, 140, 125, 0, -8, 26, -23],
      [417, 157, 135],
      [491, 120, 115],
    ],
    20,
  )
  p.loft(
    chest,
    ember,
    [
      [371, 145, 137, 0, 0, -21, -21],
      [392, 166, 153, 0, 0, -37, -13],
      [414, 177, 152, -3, -3, -43, -5],
      [440, 152, 141, -6, -6, -29],
    ],
    20,
  )
  p.loft(
    chest,
    0xc23411,
    [
      [406, 172, 149, -2, 0, -21, -13],
      [411, 174, 155, -3, -2, -24, -10],
      [422, 158, 148, -7, 0, -20],
    ],
    20,
  )
  p.loft(
    chest,
    saffron,
    [
      [404, 159, 144, -8, -9, 41, -21],
      [422, 169, 160, -9, -6, 40, -26],
      [451, 154, 154, -7, -5, 28, -20],
      [471, 135, 134, -3, -1, 23, -12],
    ],
    20,
  )
  p.loft(
    chest,
    ember,
    [
      [432, 166, 155, -7, -4, 33, -22],
      [449, 159, 157, -6, -3, 30, -23],
      [480, 135, 140, -3, -2, 22, -9],
      [489, 112, 113, -1, 1, 20, -8],
    ],
    20,
  )
  p.loft(
    chest,
    saffron,
    [
      [478, 137, 140, -3, -2, 22, -10],
      [486, 133, 138, -3, -2, 22, -10],
      [488, 116, 113, -2, 0, 17, -8],
    ],
    20,
  )
  // Meridian dial on the back of the mantle. The gold rim and luminous
  // face are stitched into the same mesh so the ornament follows the torso.
  p.pad(chest, graphite, 3, 308, -128, 91, 92, 18)
  p.pad(chest, copper, 3, 308, -142, 78, 79, 12)
  p.pad(chest, graphite, 3, 308, -151, 64, 65, 10)
  p.pad(chest, turquoise, 3, 308, -159, 15, 51, 9)
  p.pad(chest, saffron, 3, 308, -164, 37, 11, 8)
  for (const x of [-1, 1]) for (const y of [-1, 1]) p.pad(chest, saffron, 3 + x * 42, 308 + y * 42, -151, 8, 8, 8)
  p.pad(chest, copper, -147, 419, -77, 42, 41, 28)
  p.pad(chest, turquoise, -168, 433, -83, 19, 21, 23)
}

function portrait(p: Pattern, head: THREE.Bone) {
  // Jaw, cheekbones, brow and bridge. Leave the lower face exposed.
  p.loft(
    head,
    skin,
    [
      [-142, 23, 35, 0, 62],
      [-131, 47, 66, 0, 43],
      [-108, 72, 91, 0, 20],
      [-81, 87, 108, 0, 9],
      [-37, 104, 118, 0, 2],
      [14, 105, 117, 0, -2],
      [77, 97, 105, 0, -8],
      [112, 82, 88, 0, -9],
    ],
    20,
    -PI,
    PI,
    0.9,
  )
  p.loft(
    head,
    skin,
    [
      [-69, 8, 8, 0, 118],
      [-61, 17, 15, 0, 124],
      [-53, 12, 14, 0, 127],
      [-5, 9, 6, 0, 117],
    ],
    10,
  )
  p.loft(
    head,
    [0x9b443b, 0.04, 0.18],
    [
      [-98, 10, 5, 0, 111],
      [-91, 27, 6, 0, 113],
      [-87, 16, 5, 0, 113],
    ],
    10,
  )
  p.loft(
    head,
    hair,
    [
      [-105, 64, 49, 0, -55, 0, 29],
      [-39, 106, 92, 0, -45, 0, 71],
      [20, 117, 129, 0, -24, 21, 58],
      [88, 110, 125, 0, -23, 13, 26],
      [132, 85, 96, 0, -30],
      [155, 44, 49, 0, -34],
      [160, 12, 19, 0, -43],
    ],
    20,
  )
  // Follow each lock over the crown, rotating the cross-section with
  // the tangent. The asymmetric part leaves a few loose wisps at the temples.
  type XYZ = [number, number, number]
  function sweep(origin: XYZ, top: XYZ, width: number, paint: Finish) {
    const path = new THREE.CubicBezierCurve3(
      new THREE.Vector3(...origin),
      new THREE.Vector3(...top),
      new THREE.Vector3(top[0] * 0.68, 166, -95),
      new THREE.Vector3(0, 126, -151),
    )
    const rows: Section[] = []
    for (let i = 0; i <= 14; i++) {
      const t = i / 14
      const a = path.getPoint(t),
        tangent = path.getTangent(t)
      const r = width * (0.03 + Math.min(1, t * 6) * (1 - 0.65 * t ** 2))
      rows.push([a.y, r, r * 0.68 * tangent.y, a.x, a.z, 0, -r * 0.68 * tangent.z])
    }
    p.loft(head, paint, rows, 8)
  }
  sweep([-95, -43, 74], [-91, 145, 79], 29, hair)
  sweep([-94, 29, 75], [-58, 173, 124], 33, hair)
  sweep([-47, 57, 98], [9, 188, 118], 30, strand)
  sweep([17, 74, 105], [45, 164, 109], 30, hair)
  sweep([99, -42, 69], [106, 144, 81], 25, hair)
  sweep([76, 29, 87], [58, 159, 110], 23, hair)
  sweep([-84, -56, 95], [-117, 139, 86], 7, strand)
  sweep([-64, 23, 105], [-69, 175, 116], 5, strand)
  for (const s of [-1, 1]) {
    p.loft(
      head,
      hair,
      [
        [-91 - 25 * s, 1, 2, s * 83, 87],
        [-24, 9, 15, s * 103, 70],
        [46, 18, 19, s * 95, 55],
        [87, 13, 23, s * 80, 52],
      ],
      8,
    )
    p.pad(head, graphite, s * 111, -24, -2, 22, 50, 40)
    p.pad(head, copper, s * 128, -21, 1, 9, 35, 29)
    p.pad(head, turquoise, s * 137, -20, 5, 6, 21, 18)
  }
  if (p.hero === 'inez') {
    // A sewn hood open at the face, with a matching gilt seam at each edge.
    const mantle: Finish = [0x1d5147, 0.1, 0.08]
    const folds: Section[] = [
      [-163, 216, 205, 0, -42, 0, 68], [-110, 197, 197, 0, -51, 0, 53],
      [-21, 179, 209, 0, -22, 0, 17], [94, 171, 202, 0, -14],
      [169, 146, 180, 0, -1], [215, 91, 131, 0, -3], [240, 6, 18, 0, -13],
    ]
    p.loft(head, mantle, folds, 26, 0.59, 2 * PI - 0.59)
    for (const sign of [-1, 1]) {
      p.loft(head, copper, folds.map(([y, w, d, , z = 0, , rise = 0]): Section =>
        [y + 0.83 * rise, 6, 7, sign * w * 0.56, z + d * 0.83]), 7)
      p.pad(head, copper, 113 * sign, -88, 59, 13, 19, 7)
    }
    // Close the crown above the forehead, retaining the dark undercut.
    p.loft(head, mantle, [[132, 143, 175], [177, 142, 175], [214, 90, 130], [235, 8, 17]], 20)
  } else {
    if (p.hero === 'sera') {
      // Plaited strands fall in front of one ear and meet a brass ferrule.
      for (let i = 0; i < 3; i++) p.loft(head, i ? hair : strand,
        Array.from({ length: 28 }, (_, j): Section => {
          const phase = i * 2 * PI / 3 + j * 0.86
          return [154 - j * 11, 10, 10, 119 + 11 * sin(phase) - 48 * Math.max(0, 1 - j / 9), 81 + 11 * cos(phase)]
        }), 6)
      p.pad(head, copper, 119, -134, 81, 19, 17, 18)
    }
    p.loft(head, hair, [
    [69, 33, 39, 0, -129],
    [120, 55, 58, 0, -139],
    [164, 37, 31, 0, -139],
  ])
  p.loft(head, copper, [
    [111, 54, 53, 0, -155],
    [149, 54, 56, 0, -148],
  ])
  p.loft(head, turquoise, [
    [122, 56, 56, 0, -156],
    [139, 55, 57, 0, -154],
  ])
  }
  // The lens curves around both temples and has a sharp illuminated brow.
  p.loft(
    head,
    seam,
    [
      [-16, 111, 122, 0, 0, 0, -26],
      [-9, 119, 137, 0, 0, 0, -28],
      [27, 119, 133, 0, 0, 0, -18],
      [39, 108, 117, 0, 0, 0, -18],
    ],
    24,
    -1.6,
    1.6,
  )
  p.loft(
    head,
    glass,
    [
      [-9, 120, 139, 0, 0, 0, -20],
      [24, 120, 134, 0, 0, 0, -16],
    ],
    24,
    -1.32,
    1.32,
  )
  p.loft(
    head,
    visor,
    [
      [8, 121, 141, 0, 0, 0, -24],
      [21, 121, 138, 0, 0, 0, -19],
    ],
    24,
    -1.44,
    1.44,
  )
}

function limbs(p: Pattern, s: number) {
  const name = s > 0 ? 'right' : 'left'
  const upper = p.bone(name + 'Arm')
  const lower = p.bone(name + 'Forearm', -arm)
  const hand = p.bone(name + 'Hand')
  const hip = p.bone(name + 'Thigh')
  const shin = p.bone(name + 'Shin', -thigh)
  const foot = p.bone(name + 'Foot')
  p.loft([upper, lower], weave, [
    [60, 32, 36],
    [33, 61, 70],
    [-26, 72, 79],
    [-103, 58, 69],
    [-157, 56, 66],
    [-228, 50, 60],
    [-291, 45, 50],
    [-322, 44, 48],
    [-349, 43, 48],
    [-389, 54, 57],
    [-446, 53, 55],
    [-530, 39, 44],
    [-612, 35, 38],
    [-648, 32, 31],
  ])
  // Floating pauldrons follow the upper arms. The left one echoes the clock dial.
  p.loft(
    upper,
    graphite,
    [
      [-107, 60, 74, s * 10, 0, -18 * s],
      [-78, 70, 87, s * 8, 0, -22 * s],
      [-8, 78, 96, s * 3],
      [45, 59, 71],
      [63, 31, 39],
    ],
    14,
  )
  p.loft(
    upper,
    s < 0 ? enamel : graphite,
    [
      [-44, 80, 96, s * 3, 0, -31 * s],
      [-12, 86, 102, s * 3, 0, -28 * s],
      [42, 78, 93, 0, 0, -12 * s],
      [76, 43, 54],
    ],
    14,
  )
  p.loft(
    upper,
    s < 0 ? copper : steel,
    [
      [-42, 82, 98, s * 3, 0, -30 * s],
      [-33, 84, 99, s * 3, 0, -30 * s],
    ],
    14,
  )
  p.loft(
    upper,
    s < 0 ? turquoise : jade,
    [
      [-19, 89, 105, s * 3, 0, -29 * s],
      [-2, 89, 105, s * 3, 0, -29 * s],
    ],
    9,
    s * 1.35 - 1.31,
    s * 1.35 + 1.31,
  )
  p.loft(upper, seam, [
    [-163, 59, 70],
    [-194, 56, 66],
  ])
  p.loft(upper, s < 0 ? ember : graphite, [
    [-167, 60, 71],
    [-181, 59, 69],
  ])
  p.loft(lower, graphite, [
    [-370, 48, 54, 0, 0, 18 * s],
    [-402, 62, 67],
    [-489, 55, 56],
    [-566, 43, 48],
    [-589, 40, 43],
  ])
  p.loft(
    lower,
    enamel,
    [
      [-391, 58, 62, 0, 0, 21 * s],
      [-423, 66, 69],
      [-507, 56, 57, 0, 0, -13 * s],
    ],
    10,
    s * 1.48 - 1.31,
    s * 1.48 + 1.31,
  )
  for (const offset of [0, 27])
    p.loft(lower, offset ? copper : turquoise, [
      [-535 - offset, 52, 55],
      [-551 - offset, 50, 53],
    ])
  if (s < 0) {
    p.pad(lower, copper, -52, -450, 8, 25, 67, 49)
    p.pad(lower, jade, -72, -450, 8, 10, 53, 36)
    p.pad(lower, turquoise, -81, -450, 8, 5, 36, 24)
  }
  p.loft(
    hand,
    seam,
    [
      [-62, 28, 40],
      [-39, 48, 57],
      [29, 49, 58],
      [58, 30, 42],
    ],
    10,
  )
  for (let i = 0; i < 3; i++) p.pad(hand, graphite, s * 22, -32 + i * 23, 19, 25, 10, 39)
  p.pad(hand, weave, -s * 36, 21, 24, 21, 22, 43)

  p.loft(
    [hip, shin],
    weave,
    [
      [48, 77, 96],
      [-32, 104, 120, 0, -6],
      [-125, 101, 114],
      [-202, 91, 106, 0, 6],
      [-320, 71, 79, 0, 9],
      [-403, 59, 66],
      [-444, 61, 66],
      [-473, 56, 61],
      [-522, 61, 69],
      [-602, 69, 82, 0, -10],
      [-657, 64, 77, 0, -15],
      [-771, 46, 52, 0, -8],
      [-872, 43, 51],
    ],
    14,
  )
  p.loft(
    hip,
    graphite,
    [
      [-58, 107, 125, 0, -4],
      [-196, 96, 112, 0, 4, 39 * s],
      [-318, 73, 82, 0, 8, 21 * s],
      [-365, 66, 75, 0, 3, 5 * s],
    ],
    9,
    s * 1.43 - 0.79,
    s * 1.43 + 0.79,
  )
  p.loft(
    hip,
    jade,
    [
      [-62, 109, 127],
      [-200, 99, 115],
      [-313, 77, 89],
    ],
    4,
    s * 0.78 - 0.09,
    s * 0.78 + 0.09,
  )
  p.loft(hip, seam, [
    [-149, 105, 120, 0, 4, 20 * s],
    [-190, 101, 117, 0, 5, 20 * s],
  ])
  if (s > 0) {
    p.pad(hip, leather, 92, -171, -6, 36, 73, 65)
    p.pad(hip, graphite, 110, -144, -6, 23, 38, 67)
    p.pad(hip, copper, 133, -164, -9, 7, 17, 17)
  }
  p.loft(shin, graphite, [
    [-397, 44, 25, 0, 58],
    [-433, 62, 43, 0, 45],
    [-486, 57, 36, 0, 47],
    [-532, 32, 23, 0, 50],
  ])
  p.pad(shin, enamel, 0, -455, 80, 39, 39, 10, 8 * s)
  p.pad(shin, turquoise, 0, -438, 91, 25, 5, 3, 6 * s)
  p.loft(shin, seam, [
    [-598, 73, 85, 0, -11, 0, 41],
    [-649, 70, 82, 0, -13],
    [-744, 58, 66, 0, -7],
    [-821, 51, 58],
    [-904, 57, 58],
  ])
  p.loft(
    shin,
    graphite,
    [
      [-558, 57, 58, 0, 16, 0, 23],
      [-620, 69, 77],
      [-759, 57, 66],
      [-797, 49, 63, 0, 0, 0, -26],
    ],
    10,
    -1.44,
    1.44,
  )
  for (const h of [-646, -728])
    p.loft(shin, enamel, [
      [h, 71 + (h + 646) * 0.12, 84 + (h + 646) * 0.12, 0, -6, 14 * s],
      [h - 17, 70 + (h + 646) * 0.12, 82 + (h + 646) * 0.12, 0, -6, 14 * s],
    ])
  p.loft(shin, jade, [
    [-782, 57, 62],
    [-804, 56, 62],
  ])
  p.loft(
    foot,
    seam,
    [
      [-99, 62, 131, 0, 53],
      [-88, 68, 141, 0, 53],
      [-62, 68, 142, 0, 52],
      [-39, 62, 136, 0, 50],
      [12, 51, 66, 0, -3],
      [43, 47, 52],
    ],
    14,
    -PI,
    PI,
    0.65,
  )
  p.loft(
    foot,
    graphite,
    [
      [-70, 69, 88, 0, 111],
      [-47, 65, 79, 0, 114],
      [-26, 55, 65, 0, 100],
    ],
    12,
  )
  p.pad(foot, turquoise, 0, -45, -82, 29, 7, 5)
  return { s, upper, lower, hand, hip, shin, foot }
}

function tails(p: Pattern) {
  const scarf = p.chain('scarf', 7, 128)
  const short = p.chain('ribbon', 5, 119)
  const pony = p.chain('ponytail', 5, 94)
  for (const cloth of [scarf, short]) {
    const wide = cloth === scarf
    const length = wide ? 896 : 595
    const rows: Section[] = [],
      edges: Section[] = []
    for (let i = 0; i <= 20; i++) {
      const t = i / 20
      const w = (wide ? 88 : 51) * (0.5 + 0.55 * sin(PI * (t + 0.03)) - 0.36 * t ** 6)
      const x = t ** 3 * (wide ? 72 : -44)
      rows.push([-t * length, w, 9 + 6 * (1 - t), x, 0, w * t * 0.4])
      edges.push([-t * length + w * t * 0.34, w * 0.15, 6, x + w * 0.86])
    }
    p.loft(cloth, wide ? ember : oxblood, rows, 10)
    p.loft(cloth, wide ? saffron : ember, edges, 6)
    for (const i of [13, 15]) {
      const [y, w, d, x] = rows[i]
      p.loft(
        cloth,
        i === 13 ? copper : saffron,
        [
          [y, w + 2, d + 2, x, 0, w * 0.5],
          [y - 19, w + 1, d + 2, x, 0, w * 0.5],
        ],
        10,
      )
    }
  }
  if (p.hero !== 'inez') for (const s of [-1, 0, 1]) {
    p.loft(
      pony,
      s === -1 ? strand : hair,
      Array.from({ length: 15 }, (_, j): Section => {
        const t = j / 14
        const r = (0.81 + sin(PI * 1.13 * t) * 0.51 - t * 0.55) * (s === 0 ? 49 : 28)
        return [-t * ((p.hero === 'sera' ? 294 : 470) - 51 * s ** 2), r, r * 0.94, s * (27 + 15 * sin(6 * t)) + 37 * t ** 2, 14 * s * cos(5 * t)]
      }),
      9,
    )
  }
  return { scarf, short, pony }
}

// Each cut uses the same bone order. A hero switch replaces the base mesh
// geometry once on deployment, keeping the live rig, kit and draw count.
function tailor(hero: CampaignHero) {
  const p = new Pattern()
  p.hero = hero
  const hips = p.bone('pelvis'), chest = p.bone('chest'), head = p.bone('head')
  suit(p, hips, chest)
  portrait(p, head)
  const sides = [limbs(p, -1), limbs(p, 1)]
  const cloth = tails(p)
  const marks = [[103, 289, 145], [-64, 156, 107], [40, 100, 112]].map(([x, y, z], i) => {
    const bone = p.bone('mark' + i)
    p.pad(bone, 0x7e1420, x, y, z, 32, 11, 9, 14)
    p.pad(bone, 0x7e1420, x - 14, y - 25, z, 8, 15, 7)
    return bone
  })
  return { p, hips, chest, head, sides, cloth, marks }
}

function relative(target: THREE.Vector3, parent: THREE.Object3D, x: number, y: number, z: number) {
  return target.set(x, y, z).applyQuaternion(parent.quaternion).add(parent.position)
}

/** Root and grip sockets use +Z forward. All joints solve in root space so
 * aiming and foot placement stay independent of the twist in the spine. */
export class LivRig {
  readonly root = new THREE.Group()
  readonly right = new THREE.Group()
  readonly left = new THREE.Group()
  private readonly body: THREE.SkinnedMesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
  private readonly hips: THREE.Bone
  get seatHeight() { return this.hips.position.y - .1 }
  private readonly chest: THREE.Bone
  private readonly head: THREE.Bone
  private readonly marks: THREE.Bone[]
  private readonly sides: ReturnType<typeof limbs>[]
  private readonly cloth: ReturnType<typeof tails>
  /** Independent free hems use gravity. The hair keeps its original spring rig. */
  private readonly longPanel = new ScarfPanel()
  private readonly shortPanel = new ScarfPanel()
  private readonly swing = new Map<THREE.Bone, THREE.Vector3>()
  private readonly direction = new THREE.Vector3()
  private readonly pole = new THREE.Vector3()
  private readonly point = new THREE.Vector3()
  private readonly spineAxis = new THREE.Vector3()
  private readonly clothContact = new THREE.Vector3()
  private readonly clothPush = new THREE.Vector3()
  private readonly stride = new Stride()
  /** The shirt round her waist, and the legs it hangs against. */
  readonly sash = new Sash()
  private readonly limbs: Limb[]
  private readonly localRotation = new THREE.Quaternion()
  private readonly shoulders = new THREE.Vector3()
  private lastTime = -1
  private guard = 0
  private carry = 0
  private box?: THREE.Vector3
  private carried = 0

  constructor() {
    this.root.name = 'Liv'
    this.right.name = 'rightGrip'
    this.left.name = 'leftGrip'
    const cut = tailor('liv')
    this.hips = cut.hips
    this.chest = cut.chest
    this.head = cut.head
    this.sides = cut.sides
    this.cloth = cut.cloth
    this.marks = cut.marks
    this.body = cut.p.sew()
    this.root.add(this.body, this.right, this.left, this.sash.mesh)
    this.limbs = [
      ...this.sides.map(({ hip, shin }) => ({ from: hip.position, to: shin.position, radius: 0.118 })),
      ...this.sides.map(({ shin, foot }) => ({ from: shin.position, to: foot.position, radius: 0.088 })),
      { from: this.sides[0].hip.position, to: this.sides[1].hip.position, radius: 0.142 },
    ]
    this.pose({ time: 0 })
  }

  private fieldHero: CampaignHero = 'liv'
  fieldLook(hero: CampaignHero) {
    if (hero === this.fieldHero) return
    const geometry = tailor(hero).p.cut()
    this.body.geometry.dispose()
    this.body.geometry = geometry
    this.fieldHero = hero
  }
  // Snapshot the bone matrices once. Geometry and bind data stay shared with Liv.
  captureMirror(prior?: THREE.SkinnedMesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>) {
    const live = this.body
    const copy =
      prior ??
      new THREE.SkinnedMesh(
        live.geometry,
        new THREE.MeshBasicMaterial({
          color: 0x91faff,
          transparent: true,
          opacity: 0.46,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      )
    copy.geometry = live.geometry
    if (!prior) {
      copy.bind(
        new THREE.Skeleton(
          live.skeleton.bones.map(() => new THREE.Bone()),
          live.skeleton.boneInverses,
        ),
        live.bindMatrix,
      )
      copy.frustumCulled = false
    }
    live.updateWorldMatrix(true, true)
    copy.skeleton.bones.forEach((b, i) => b.matrixWorld.copy(live.skeleton.bones[i].matrixWorld))
    copy.visible = true
    return copy
  }
  // Tailor one indexed overlay to the existing skeleton. The bind matrices
  // are the original rest pose even if equipment changes midway through a step.
  private fitted?: THREE.SkinnedMesh
  private wardrobeKey = ''
  dress(worn: Outfit, ranks: CircuitRanks = {}) {
    const signature =
      Object.values(worn)
        .map((i) => i.kind + ':' + i.rarity + ':' + i.tier + ':' + !!i.runeId)
        .join('|') +
      Object.entries(ranks)
        .map(([id, rank]) => id + rank)
        .join('|')
    if (signature === this.wardrobeKey) return
    this.wardrobeKey = signature
    if (this.fitted) {
      this.fitted.removeFromParent()
      this.fitted.geometry.dispose()
      this.fitted = undefined
    }
    if (!signature) return
    const p = new Pattern()
    p.bones = this.body.skeleton.bones
    const chest = this.chest
    for (const slot of BODY_SLOTS) {
      const item = worn[slot]
      if (!item) continue
      const set = family(item)
      const heavy = set === 'Bastion' || set === 'Barrow' || set === 'Sunwatch'
      const [plate, piping] = cloths[set]
      const light: Finish = [gem(item), 0.22, 0.95]
      const focus: Finish = item.runeId ? [0xffde8a, 0.16, 1.3] : light
      if (slot === 'armor') {
        p.loft(
          chest,
          plate,
          [
            [65, 159, 129],
            [162, 183, 148],
            [255, 208, 182, 0, 9],
            [301, 220, 183, 0, 10],
            [380, 219, 146],
            [410, 167, 119],
          ],
          18,
          -1.68,
          1.68,
        )
        for (let i = 0; i < item.tier; i++) {
          p.loft(
            chest,
            piping,
            [
              [73 + i * 19, 164 + i * 5, 134 + i * 4],
              [80 + i * 19, 165 + i * 5, 136 + i * 4],
            ],
            12,
            -1.43,
            1.43,
          )
        }
        p.loft(
          chest,
          plate,
          [
            [128, 175, 148],
            [240, 214, 177],
            [365, 224, 158],
            [395, 195, 131],
          ],
          12,
          1.63,
          4.65,
        )
        p.pad(chest, light, 0, 300, -177, 32, 49, 10)
        if (set === 'Wicker') {
          // Hoops of straw, over and under.
          for (let i = 0; i < 7; i++) {
            const y = 92 + i * 41,
              wide = 171 + 52 * Math.sin((i / 6) * 1.9)
            p.loft(
              chest,
              i % 2 ? [0xe9bd62, 0.04, 0.08] : [0x9a6a2a, 0.04, 0.02],
              [
                [y - 13, wide, wide * 0.84],
                [y, wide + 9, wide * 0.84 + 9],
                [y + 13, wide, wide * 0.84],
              ],
              16,
            )
          }
        } else if (set === 'Herla') {
          // A wolf's ruff across the shoulders, two layers deep.
          for (let i = 0; i < 34; i++) {
            const a = (i / 34) * 2 * PI + (i % 2) * 0.05,
              low = i % 2
            const u = sin(a),
              v = cos(a)
            p.tuft(
              chest,
              low ? [0x6d5a45, 0.02] : [0xcdb795, 0.02],
              [u * 158, 412 - low * 16, v * 118],
              [u * (248 + low * 14), 338 - low * 44 + 18 * sin(i * 2.4), v * (194 + low * 12)],
              31,
            )
          }
          for (const y of [132, 186, 240])
            for (const s of [-1, 1]) p.pad(chest, piping, s * 52, y, 160 + (y - 132) * 0.18, 36, 8, 8, 9 * s)
        } else if (set === 'Sunwatch') {
          for (let i = 0; i < 12; i++) {
            const a = (i * Math.PI) / 6
            p.pad(chest, piping, Math.sin(a) * 78, 242 + Math.cos(a) * 78, 201 + Math.cos(a) * 18, 9, 29, 9, -i * 30)
          }
          p.pad(chest, focus, 0, 242, 208, 42, 42, 17)
        } else if (set === 'Shoreline') {
          for (let j = 0; j < 3; j++)
            for (const side of [-1, 1])
              p.pad(chest, piping, side * 76, 152 + j * 58, 164 + j * 11, 79, 10, 9, side * 24)
        } else if (set === 'Barrow') {
          // Rows of bronze scales, and the collar of the king.
          for (let i = 0; i < 4; i++)
            for (let k = -3; k <= 3; k++) {
              const a = (k + (i % 2) * 0.5) * 0.29
              p.pad(
                chest,
                (i + k) % 2 ? piping : [0x5a9184, 0.6, 0.06],
                sin(a) * (178 + i * 12),
                120 + i * 47,
                cos(a) * (150 + i * 10),
                25,
                25,
                9,
              )
            }
          p.loft(
            chest,
            piping,
            [
              [372, 214, 150],
              [394, 206, 144],
              [416, 158, 116],
            ],
            18,
          )
        }
      }
      if (slot === 'amulet') {
        p.pad(chest, copper, 0, 277, 204, 41, 49, 12)
        p.pad(chest, focus, 0, 276, 220, 26, 34, 8)
      }
      for (const { s, hip, shin, foot, hand, upper } of this.sides) {
        switch (slot) {
          case 'armor':
            p.loft(
              upper,
              plate,
              [
                [91, 30, 39],
                [65, 87, 97],
                [-20, 96, 109],
                [-(heavy ? 109 : 61), 80, 88],
              ],
              12,
            )
            p.pad(upper, light, 89 * s, 4, 0, 8, 34, 29)
            if (set === 'Wicker')
              for (let i = 0; i < 11; i++) {
                const a = s * (0.5 * PI) + (i - 5) * 0.27
                p.tuft(
                  upper,
                  i % 2 ? [0xe9bd62, 0.04, 0.06] : [0xb07a30, 0.04],
                  [sin(a) * 58, 62, cos(a) * 66],
                  [sin(a) * 148, -46 - 26 * (i % 2), cos(a) * 150],
                  19,
                )
              }
            else if (set === 'Barrow')
              // Three plates that slide over one another down the arm.
              for (let i = 0; i < 3; i++)
                p.loft(
                  upper,
                  i % 2 ? plate : piping,
                  [
                    [78 - i * 44, 82 + i * 10, 92 + i * 10],
                    [40 - i * 44, 116 + i * 3, 128 + i * 2],
                    [26 - i * 44, 112 + i * 3, 124 + i * 2],
                  ],
                  12,
                )
            else if (set !== 'Herla') p.pad(chest, piping, s * 93, 326, 174, 79, 10, 8, 34 * s)
            break
          case 'trousers':
            p.loft(
              hip,
              plate,
              [
                [-67, 116, 132],
                [-192, 108, 127],
                [-326, 84, 95, 0, 7],
                [-391, 69, 79],
              ],
              12,
              s * 0.9 - 1.42,
              s * 0.9 + 1.42,
            )
            for (const h of [-131, -165])
              p.loft(
                hip,
                piping,
                [
                  [h, 115, 136, 0, 1, 18 * s],
                  [h - 11, 114, 135, 0, 1, 18 * s],
                ],
                12,
              )
            p.pad(hip, light, s * 72, -256, 65, 21, 35, 13, 9 * s)
            if (heavy) p.pad(shin, plate, 0, -453, 92, 55, 61, 17)
            if (set === 'Barrow')
              // Leather tails with bronze ends, hanging from the belt.
              for (let i = -2; i <= 2; i++) {
                const a = s * 0.62 + i * 0.44
                p.loft(
                  hip,
                  i % 2 ? [0x2f4f4a, 0.2] : [0x4a7c70, 0.3, 0.03],
                  [
                    [-60, 27, 8, sin(a) * 118, cos(a) * 134],
                    [-190, 30, 8, sin(a) * 134, cos(a) * 150],
                    [-292 - 16 * (i & 1), 25, 7, sin(a) * 138, cos(a) * 156],
                  ],
                  6,
                )
                p.pad(hip, piping, sin(a) * 138, -296 - 16 * (i & 1), cos(a) * 158, 24, 12, 10)
              }
            else if (set === 'Wicker' || set === 'Herla')
              for (let i = 0; i < 12; i++) {
                const a = (i / 12) * 2 * PI
                const fur = set === 'Herla'
                p.tuft(
                  hip,
                  i % 2 ? (fur ? [0xcdb795, 0.02] : [0xe9bd62, 0.04, 0.05]) : fur ? [0x6d5a45, 0.02] : [0xa06e2b, 0.04],
                  [sin(a) * 82, -338, cos(a) * 93],
                  [sin(a) * (fur ? 118 : 108), -408 - 14 * (i % 3), cos(a) * (fur ? 130 : 120)],
                  fur ? 27 : 17,
                )
              }
            break
          case 'boots':
            p.loft(
              shin,
              plate,
              [
                [-587, 82, 99, 0, -4, 0, 27],
                [-667, 75, 92, 0, -4],
                [-802, 62, 74],
                [-858, 58, 66],
              ],
              12,
            )
            p.loft(
              shin,
              piping,
              [
                [-598, 84, 103, 0, -4, 0, 25],
                [-620, 83, 100, 0, -4, 0, 24],
              ],
              12,
            )
            p.pad(shin, light, 0, -688, 83, 16, 43, 9)
            p.loft(foot, plate, [
              [-70, 73, 102, 0, 106],
              [-39, 72, 88, 0, 108],
              [-12, 56, 69, 0, 96],
            ])
            p.pad(foot, piping, 0, -73, 200, 48, 9, 6)
            if (set === 'Wicker' || set === 'Herla')
              for (let i = 0; i < 14; i++) {
                const a = (i / 14) * 2 * PI
                const fur = set === 'Herla'
                p.tuft(
                  shin,
                  i % 2 ? (fur ? [0xcdb795, 0.02] : [0xe9bd62, 0.04, 0.05]) : fur ? [0x6d5a45, 0.02] : [0xa06e2b, 0.04],
                  [sin(a) * 78, -604, cos(a) * 92],
                  fur
                    ? [sin(a) * 118, -672 - 10 * (i % 3), cos(a) * 128]
                    : [sin(a) * 104, -548 + 9 * (i % 3), cos(a) * 118],
                  fur ? 25 : 14,
                )
              }
            if (set === 'Herla') {
              // The spur: a shank and a star.
              p.pad(foot, piping, 0, -22, -64, 9, 8, 46)
              for (let i = 0; i < 4; i++)
                p.pad(foot, piping, 0, -22 + 22 * sin(i * 0.5 * PI), -112 + 22 * cos(i * 0.5 * PI), 5, 11, 11)
            }
            if (set === 'Barrow') p.pad(foot, [0x8b969c, 0.1], 0, -48, 178, 62, 25, 44)
            break
          case 'amulet':
            for (let i = 1; i <= 9; i++) p.pad(chest, piping, s * i * 12, 285 + i * 14, 208 - i * i * 0.96, 9, 11, 7)
            // A doll's arms, a horn's two ends, the two ends of a torc.
            if (set === 'Wicker') p.pad(chest, [0xe9bd62, 0.04, 0.1], s * 48, 282, 214, 27, 8, 8)
            else if (set === 'Herla')
              p.tuft(chest, [0xf2e6cb, 0.1, 0.05], [s * 26, 268, 216], [s * 84, 316, 200], 17)
            else if (set === 'Barrow') p.pad(chest, piping, s * 44, 296, 210, 17, 17, 15)
            break
          case 'rings':
            p.loft(
              hand,
              piping,
              [
                [-14, 53, 60],
                [7, 53, 60],
              ],
              12,
            )
            p.pad(hand, focus, s * 49, -5, 18, 14, 17, 14)
            break
          case 'earrings':
            p.pad(this.head, piping, s * 119, -58, 22, 10, 38, 10)
            if (set === 'Herla') p.tuft(this.head, [0xf2e6cb, 0.1, 0.05], [s * 120, -78, 24], [s * 124, -152, 26], 15)
            else p.pad(this.head, focus, s * 120, -101, 24, 17, heavy ? 18 : 32, 16)
            break
        }
      }
    }
    // The clinic and the expedition share one skinned overlay, even with four live circuits.
    const emitter = (rank: number): Finish => [parseInt(signal(rank).slice(1), 16), 0.18, 1.35]
    const eyes = ranks['infrared-optics'],
      brain = ranks['neural-link']
    const frame = ranks['titan-frame'],
      legs = ranks['hydraulic-legs']
    for (const { s, shin } of this.sides) {
      if (eyes) {
        p.pad(this.head, graphite, s * 61, -19, 122, 67, 30, 22)
        p.pad(this.head, emitter(eyes), s * 61, -17, 143, 54, 9, 7)
      }
      if (brain) {
        p.pad(this.head, graphite, s * 141, 0, 1, 16, 59, 46)
        p.pad(this.head, emitter(brain), s * 156, 0, 1, 7, 31, 26)
        for (let i = 0; i < 3; i++) p.pad(this.head, emitter(brain), s * (121 - i * 8), 53 + i * 22, 29, 8, 7, 11)
      }
      if (frame) {
        for (let i = 0; i < 4; i++) {
          const y = 147 + i * 52
          p.pad(chest, graphite, s * 119, y, 150, 78, 24, 33)
          p.pad(chest, emitter(frame), s * 120, y, 181, 50, 6, 6)
          p.pad(chest, emitter(frame), s * 83, y, -174, 41, 7, 8)
        }
      }
      if (legs) {
        p.pad(shin, graphite, s * 89, -647, 4, 30, 151, 35)
        p.pad(shin, copper, s * 103, -709, 17, 19, 69, 34)
        p.pad(shin, emitter(legs), s * 105, -594, 35, 13, 72, 13)
      }
    }
    const overlay = new THREE.SkinnedMesh(p.cut(), this.body.material)
    overlay.name = 'Liv · fitted gear'
    overlay.bind(this.body.skeleton, this.body.bindMatrix)
    overlay.boundingSphere = this.body.boundingSphere
    overlay.castShadow = true
    this.fitted = overlay
    this.root.add(overlay)
  }

  footPosition(side: number, out: THREE.Vector3) {
    return this.sides[side < 0 ? 0 : 1].foot.getWorldPosition(out)
  }

  dispose() {
    this.sash.dispose()
    this.fitted?.geometry.dispose()
    this.body.skeleton.dispose()
    this.body.geometry.dispose()
    this.body.material.dispose()
  }

  // Analytic two-link solve. The projected pole picks the bend direction.
  // Allow a little stretch for extreme grips instead of detaching the glove.
  private bend(upper: THREE.Bone, lower: THREE.Bone, target: THREE.Vector3, a: number, b: number) {
    const axis = this.direction.subVectors(target, upper.position)
    const length = Math.max(0.001, axis.length())
    axis.divideScalar(length)
    const pole = this.pole.addScaledVector(axis, -axis.dot(this.pole)).normalize()
    const stretch = Math.max(1, length / (a + b - 0.002))
    const offset = (length * length + (a * a - b * b) * stretch * stretch) / (2 * length)
    const depth = Math.sqrt(Math.max(0, (a * stretch) ** 2 - offset ** 2))
    lower.position.copy(upper.position).addScaledVector(axis, offset).addScaledVector(pole, depth)
    upper.quaternion.setFromUnitVectors(down, axis.subVectors(lower.position, upper.position).normalize())
    lower.quaternion.setFromUnitVectors(down, axis.subVectors(target, lower.position).normalize())
    upper.scale.y = lower.scale.y = stretch
  }

  /** Keep a single magazine mesh, including any fitted rail, under its gun.
   * Invert the grip in rig space, after IK, so turning and running don't
   * separate the glove and the magazine. No scene traversal or reparenting. */
  placeMagazine(magazine: THREE.Object3D) {
    if (!this.box || !magazine.parent) return false
    const { left, right, box, carried } = this
    const rot = magazine.quaternion
    if (!carried) {
      magazine.position.set(0, 0, 0)
      rot.identity()
      return true
    }
    const inverse = this.localRotation.copy(right.quaternion).invert()
    rot.multiplyQuaternions(inverse, left.quaternion)
    if (carried < 1) rot.slerp(identity, 1 - carried)
    magazine.position.subVectors(left.position, right.position).applyQuaternion(inverse)
      .divide(magazine.parent.scale).sub(this.point.copy(box).applyQuaternion(rot)).multiplyScalar(carried)
    return true
  }

  /** Grasp, draw clear of the receiver, exchange at the belt and press home.
   * The thumb passes round the outside of the receiver on the way to the bolt. */
  private reloadBox(t: number, socket: THREE.Vector3, pistol: boolean, rack: number) {
    const { right, left, point } = this
    const grip = smoothstep(t, .005, .14) * (1 - smoothstep(t, .69, .79))
    const pull = smoothstep(t, .15, .31) * (1 - smoothstep(t, .55, .684))
    const pouch = smoothstep(t, .225, .421) * (1 - smoothstep(t, .452, .62))
    this.carried = smoothstep(t, .14, .16) * (1 - smoothstep(t, .686, .69))
    const scale = pistol ? .73 : .87
    relative(point, right, socket.x * scale, socket.y * scale - pull * .165,
      socket.z - pull * (pistol ? .038 : .012))
    left.position.lerp(point, grip)
    if (pouch) {
      relative(point, this.hips, -.225, -.02, .113)
      left.position.lerp(point, pouch)
    }
    left.quaternion.slerp(right.quaternion, grip)
    left.rotateX(-.36 * pouch)
    left.rotateZ(.43 * pouch)
    const catchSlide = smoothstep(t, .685, .779) * (1 - smoothstep(t, .884, .992))
    if (catchSlide) {
      const arc = 4 * catchSlide * (1 - catchSlide)
      relative(point, right, -.054 - .092 * arc, .105, (pistol ? .042 : .094) - rack * (pistol ? .075 : .11))
      left.position.lerp(point, catchSlide)
      left.quaternion.slerp(right.quaternion, catchSlide)
      left.rotateZ(-.86 * catchSlide)
    }
  }

  pose(params: LivPose) {
    const {
      time,
      move = 0,
      gait = time * 12,
      strafe = 0,
      forward = 1,
      turn = 0,
      weapon,
      strike = 0,
      stab = 0,
      recoil = 0,
      reload = 0,
      hit = 0,
      dash = 0,
      tuck = 0,
      dive = 0,
      stains = 0,
    } = params
    const { chest, hips, head, right, left } = this
    const sword = weapon === 'katana'
    const gun = weapon && !sword
    this.box = weapon && reload && !params.dual && !params.display && !params.block && params.tool === undefined
      ? boxes[weapon] : undefined
    const drawing = this.box ? smoothstep(reload, 0, .28) * (1 - smoothstep(reload, .595, .835)) : 0
    const dt = time - this.lastTime
    this.lastTime = time
    const guard = (this.guard = lerp(
      this.guard,
      params.block ? 1 : 0,
      dt <= 0 || dt > 0.25 ? 1 : 1 - Math.exp(-dt * 29),
    ))
    const freed = sword && !strike && !stab && !params.chamber && !params.block && !dash
    const trailed = freed ? smoothstep(params.speed ?? move * 5.2, 2.4, 4.2) * smoothstep(forward, 0.25, 0.75) * move : 0
    const carry = (this.carry +=
      (trailed - this.carry) * (dt <= 0 || dt > 0.25 ? 1 : 1 - Math.exp(-dt * (freed ? (trailed > this.carry ? 7 : 12) : 38))))
    const breath = sin(time * 2.45) * 0.8 + sin(time * 5.2) * 0.2
    const sway = sin(time * 1.73) * (1 - move)
    const run = move * (1 - 0.78 * dash)
    const stop = params.brake ?? 0
    // Everything below the shoulders comes from recorded strides; `on` is how much of it she is in.
    const speed = params.speed ?? move * 5.2
    const steps = this.stride.pace(speed, forward).read(gait)
    const on = smoothstep(move, 0, 0.3) * (1 - 0.78 * dash)
    const stride = (steps.chestYaw / 0.16) * on
    // The hips turn towards where she goes while the chest keeps to what she aims at. Past the side
    // the legs run backwards instead, and the hips turn the other way.
    const veer =
      on * lerp(clamp(Math.atan2(strafe, forward), -1.12, 1.12), Math.atan2(-strafe, Math.max(0.001, -forward)), steps.back)
    const bank = params.bank ?? 0
    const acceleration = params.drive ?? 0
    const transfer = on * cos(gait - 0.24)
    const side = params.facingRight ? 1 : -1
    const t = 1 - strike
    // Pelvis initiates the turn, then the shoulders and finally the edge.
    // The following hand pulls on the pommel rather than floating off the weapon.
    const step = params.bladeStep ?? 1
    const next = params.chamber ?? 0
    const ready = next ? (params.preparation ?? 0) : 0
    const lead = next % 2 ? 1 : -1
    const blend = params.cutBlend ?? 1
    const swing = blend * smoothstep(t, 0, 0.15) * (1 - smoothstep(t, 0.6, 1))
    const path = smoothstep(t, 0.087, 0.574)
    const plane = swordPlane(params.rising ? 3 : step === 5 && !stab ? 1 : step)
    const arc = side * lerp(plane.yaw, -plane.yaw - .04, path)
    const heave = swing * ((path - .5) * plane.incline + plane.bias)
    const weight = 1 - ready
    // The sweep is lowered with the knees, keeping both hands in reach.
    // Rise out of that stance to chamber the descending shoulder blow.
    const low = (step === 6 ? swing * weight : 0) + (next === 6 ? ready : 0)
    const highGuard = next === 7 ? ready : 0
    const cleave = step === 7 ? swing * weight : 0
    // The first cut starts at t=.30 on its contact frame. Keep the glove on
    // that contact while the pelvis and ribs continue transferring weight.
    const loadCut = swing * smoothstep(t, .195, .397)
    const driveCut = weight * loadCut * (1 - smoothstep(t, .36, .63))
    const thrust = blend * sin(PI * stab) ** 2
    const loading = smoothstep(reload, 0, 0.3) * (1 - smoothstep(reload, 0.73, 1))
    const aimTurn = gun ? clamp(params.aimTurn ?? 0, -1.02, 1.02) * (1 - guard) * (1 - loading) : 0
    // The bolt responds immediately. The shoulder catches the stock later
    // and carries less of a pistol shot than a full shotgun blast.
    const catchForce = (params.shoulder ?? recoil) * (params.profile?.recoil ?? 0.2)
    const work = params.tool ?? 0
    const windup = smoothstep(work, 0, 0.36) * (1 - smoothstep(work, 0.46, 0.74))
    const stroke = smoothstep(work, 0.47, 0.76) * (1 - smoothstep(work, 0.8, 1))
    const lean =
      -heave * weight * 0.43 -
      stop * 0.24 +
      0.8 * steps.lean * on * lerp(forward, 0.75, steps.back) +
      0.16 * acceleration +
      dash * (0.31 + 0.2 * forward) +
      stroke * 0.43 -
      windup * 0.11 +
      0.16 * thrust * weight +
      (0.22 + .08 * cleave) * driveCut -
      0.058 * ready + .15 * low - .09 * highGuard
    const twist = lerp(side * swing * lerp(0.66, -0.82, smoothstep(t, 0.109, 0.487)), lead * 0.6, ready) + .09 * highGuard
    const hipTurn = lerp(side * swing * lerp(0.34, -0.46, smoothstep(t, 0.099, 0.457)), lead * 0.27, ready) + .07 * highGuard
    const drop =
      stop * 0.11 +
      Math.max(0, -heave) * weight * 0.19 +
      0.19 * dash +
      0.085 * guard +
      0.066 * loadCut * weight +
      0.09 * thrust * weight +
      0.084 * stroke + .092 * low + .044 * cleave * loadCut

    hips.position.set(
      sway * 0.012 + steps.hipOut * LEG * on - 0.036 * bank + 0.031 * side * loadCut * weight,
      lerp(0.965, 0.1 + steps.hipUp * LEG, on) - drop,
      -0.035 * guard - 0.037 * acceleration + 0.068 * thrust * weight + 0.115 * driveCut - 0.055 * ready,
    )
    hips.rotation.set(
      0.018 + lean * 0.23,
      (1.3 * steps.pelvisYaw + 0.07 * carry) * on + 0.62 * veer + hipTurn - 0.36 * turn,
      0.75 * steps.pelvisRoll * on - 0.027 * sway,
      'YXZ',
    )
    const grasp = params.grip ?? 0
    const lift = smoothstep(params.pry ?? 0, 0.55, 1)
    const crouch = grasp * (1 - 0.6 * lift)
    const strain = grasp * smoothstep(params.pry ?? 0, 0.25, 0.5) * (1 - lift)
    hips.position.y -= 0.36 * crouch
    hips.position.z -= 0.09 * crouch - 0.05 * grasp * lift
    hips.rotation.x += 0.26 * crouch
    const collapse=params.collapse??0
    const kneel=smoothstep(collapse,0.07,0.58)
    const fold=smoothstep(collapse,0.48,1.04)
    hips.position.y-=kneel*0.42+fold*0.295
    hips.position.z-=kneel*0.105
    relative(chest.position, hips, 0, 0.105 + breath * 0.006, 0)
    chest.rotation.set(
      // Each footfall folds the chest forward a little before it springs up.
      0.043 +
        lean +
        breath * 0.018 -
        0.48 * catchForce +
        guard * 0.13 -
        Math.abs(hit) * 0.19,
      twist +
        0.5 * aimTurn -
        0.17 * catchForce -
        0.21 * loading +
        (gun ? 0.29 + 0.5 * steps.chestYaw * on : (sword ? 0.75 : 1.25) * steps.chestYaw * on) +
        0.34 * carry +
        0.13 * turn -
        0.18 * thrust * weight +
        0.12 * veer +
        0.13 * hit +
        0.24 * windup -
        0.19 * stroke,
      0.03 * sway +
        0.9 * steps.chestRoll * on -
        0.6 * steps.lean * strafe * on -
        bank * 0.21 -
        dash * strafe * 0.36 +
        0.29 * hit -
        0.07 * swing * side * weight,
      'YXZ',
    )
    if (tuck) {
      hips.position.y -= 0.34 * tuck
      hips.rotation.x += 0.5 * tuck
      relative(chest.position, hips, 0, 0.105, 0)
      chest.rotation.x += 0.92 * tuck
    }
    chest.rotation.x += 0.6 * crouch - 0.34 * grasp * lift
    chest.rotation.x+=kneel*0.31+fold*1.03
    chest.rotation.z-=kneel*0.25
    relative(head.position, chest, 0, 0.631, 0.031)
    head.rotation.set(
      0.42 * tuck -
        0.2 * crouch -
        0.027 + 0.13 * lean + 0.17 * loading + .245 * drawing + 0.32 * stroke + 0.022 * breath,
      turn * 0.48 + twist * 0.26 + 0.079 * sway - loading * 0.13 - .19 * drawing,
      hit * 0.24 + 0.036 * sway - 0.09 * run * strafe,
      'YXZ',
    )

    for (let i = 0; i < this.marks.length; i++) {
      const mark = this.marks[i]
      mark.position.copy(chest.position)
      mark.quaternion.copy(chest.quaternion)
      mark.scale.setScalar(i < stains ? 1 : 0)
    }

    const cutReach = params.cutReach ?? 0
    const anchor = params.cutReach !== undefined
    // The ball of the trailing boot is the pivot. As the recorded walking
    // cycle takes over it supplies its own heel lift and weight transfer.
    const heel = anchor ? (1 - on) * (1 - dash) * (1.65 * cutReach + 0.32 * thrust * weight) : 0
    for (const { foot, s, hip, shin } of this.sides) {
      const step = steps.feet[s < 0 ? 0 : 1]
      const along = (step.ahead + 0.04) * LEG
      const outside = step.out * LEG * s
      const yaw = 0.95 * veer
      foot.position.set(
        lerp(s * (0.149 + 0.039 * guard), strafe * along + outside * cos(yaw), on) + strafe * s * 0.24 * dash,
        0.1 + step.up * LEG * on + dash * (s < 0 ? 0.125 : 0.013),
        lerp(s * (0.086 - guard * 0.22) + (anchor ? 0 : s * thrust * 0.135), forward * along - outside * sin(yaw), on) +
          dash * s * 0.37 +
          stop * forward * (s > 0 ? 0.34 : -0.06),
      )
      foot.rotation.set(
        step.pitch * on + (s < 0 ? 0.66 : 0) * dash,
        yaw + s * lerp(0.105, 0.05, on) - 0.31 * turn,
        0.12 * bank * on,
        'YXZ',
      )
      foot.position.z -= cutReach
      if (s < 0 && heel > 0) {
        // Rotate around the sole at the toe box, not around the ankle.
        const toe = 0.184, sole = 0.099
        const rise = toe * sin(heel) - sole * (1 - cos(heel))
        const forwardShift = toe * (1 - cos(heel)) + sole * sin(heel)
        this.point.set(0, rise, forwardShift).applyQuaternion(foot.quaternion)
        foot.position.add(this.point)
        foot.rotateX(heel)
      }
      if (tuck) {
        // Heels come up under the hips, one a little ahead of the other.
        foot.position.lerp(this.point.set(s * 0.12, 0.36, 0.1 + 0.1 * s), tuck)
        foot.rotation.x += 0.7 * tuck
      }
      if (dive) {
        // One leg pushes off long behind her, the other follows bent.
        const loose = dive * (1 - tuck)
        foot.position.lerp(this.point.set(s * 0.1, s < 0 ? 0.12 : 0.3, s < 0 ? -0.24 : -0.3), loose)
        foot.rotation.x += (s < 0 ? 1 : 1.3) * loose
      }
      if (grasp) {
        // One foot under her, the other knee almost on the ground.
        foot.position.lerp(this.point.set(s * 0.17, s > 0 ? 0.17 : 0.1, s > 0 ? -0.3 : 0.21), grasp)
        foot.rotation.x = lerp(foot.rotation.x, s > 0 ? 0.85 : 0, grasp)
      }
      if(kneel){
        foot.position.z-=kneel*(s<0?0.48:0.21)
        foot.rotation.x+=kneel*1.1
      }
      relative(hip.position, hips, s * 0.104, 0, 0)
      const seat = params.seated ?? 0
      if (seat) {
        foot.position.lerp(this.point.set(s * .375, hips.position.y - .61, .095), seat)
        foot.rotation.x = lerp(foot.rotation.x, .14, seat)
        foot.rotation.y = lerp(foot.rotation.y, .24 * s, seat)
      }
      this.pole.set(lerp(0.15 * s + sin(yaw), .76*s, seat), 0, lerp(cos(yaw), 1, seat))
      this.bend(hip, shin, foot.position, thigh / 1000, 0.439)
    }

    const level = hips.position.y - 0.965 + breath * 0.008
    const drive = stride * forward
    relative(this.shoulders, chest, 0, 0.366, 0)
    // Loose arms swing as they were recorded, hung from the shoulders so that they follow the chest.
    for (const { s } of this.sides) {
      const grip = s > 0 ? right : left
      const step = steps.feet[s < 0 ? 0 : 1]
      grip.position.set(s * 0.31, 0.858 + level + 0.023 * s * sway, 0.101 + 0.024 * sway)
      grip.position.lerp(
        this.point.set(s * step.handOut, step.handUp, step.handAhead).multiplyScalar(LEG).add(this.shoulders),
        on,
      )
      grip.rotation.set(0.33 - 1.3 * (step.handAhead + 0.1) * on, 0.16 * s, -0.1 * s, 'YXZ')
    }
    if (params.tool !== undefined) {
      right.position.set(
        0.096 + 0.131 * windup,
        1.155 + level + 0.494 * windup - 0.21 * stroke,
        0.443 - 0.22 * windup + 0.19 * stroke,
      )
      right.rotation.set(-0.66 - 1.25 * windup + 1.22 * stroke, -0.15 + 0.29 * windup, 0.08, 'YXZ')
      relative(left.position, right, -0.028, 0, -0.147)
      left.quaternion.copy(right.quaternion)
    } else if (sword) {
      const lilt = 0.047 * drive
      const { guard: high, coil } = swordPlane(next)
      right.position.set(0.095 + 0.066 * run - 0.028 * transfer, 1.097 + 0.74 * level + 0.038 * run, 0.466 - lilt - 0.045 * run)
      right.position.lerp(
        this.point.set(
          .043 + .32 * sin(arc), 1.167 + level + .08 * loadCut + .69 * heave,
          .351 + .035 * loadCut + .252 * cos(arc),
        ),
        swing,
      )
      right.position.lerp(this.point.set(0.025, 1.29 + level, 0.763), thrust)
      // Retract the thrust down its own line. A lateral chamber would put
      // the point outside the intended target just before extension.
      right.position.lerp(this.point.set(lead * (next === 5 ? .13 : .29), 1.253 + level + high, 0.38), ready)
      right.rotation.set(
        lerp(lerp(lerp(-0.15 + lilt, -heave * 1.29, swing), -0.07, thrust), -high * 1.45, ready),
        lerp(lerp(0.17, arc, swing) * (1 - thrust), lead * coil, ready),
        lerp(lerp(0.56, -arc * 0.34, swing), -lead * 0.31, ready),
        'YXZ',
      )
      if (params.display) {
        // Turn the blade up and across the body. The second hand is solved
        // against the pommel below, as it is during a two-handed strike.
        right.position.set(-.106, 1.016 + level, .36)
        right.rotation.set(-.96 + .015 * breath, 1.16, .12, 'YXZ')
      } else if (carry > 0.001) {
        // Hung from the shoulders too: the sword rides the stride and never floats beside it.
        relative(this.point, chest, 0.2, -0.07 + 0.35 * (steps.hipUp - 0.9), 0.17)
        right.position.lerp(this.point, carry)
        this.localRotation.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, 0.55 * steps.chestYaw * on).multiply(TRAILING)
        right.quaternion.slerp(this.localRotation, carry)
      }
    } else if (gun) {
      const profile = params.profile
      const kick = recoil * (profile?.recoil ?? 0.2)
      const pump = params.pump ?? 0
      const feed = params.feed ?? 0
      const tubeFed = weapon === 'shotgun'
      const revolver = weapon === 'revolver'
      const heavy = weapon === 'rocket'
      const seatKick = smoothstep(reload, 0.63, 0.75) * (1 - smoothstep(reload, 0.75, 0.86))
      const rack = heavy || tubeFed || revolver ? 0 : chamberStroke(reload)
      const raised = profile?.handY ?? 1.18
      right.position.set(
        (profile?.handX ?? 0.22) * (1 - 0.67 * loading) + 0.015 * stride,
        raised +
          level +
          (heavy ? -0.17 : 0.12) * loading +
          kick * 0.24 +
          seatKick * 0.055 -
          pump * 0.039 -
          rack * 0.034,
        (profile?.handZ ?? 0.4) - 0.42 * kick - 0.21 * catchForce - 0.105 * loading + 0.031 * run - rack * 0.048,
      )
      right.rotation.set(
        -(params.aimPitch ?? 0) - kick - (heavy ? 0.15 : 0.52) * loading + 0.013 * breath + 0.12 * pump,
        -0.59 * loading + rack * 0.22,
        (tubeFed ? 1.18 : 0.81) * loading + kick * 0.22 - 1.24 * drawing,
        'YXZ',
      )
      if (revolver && reload) {
        // Muzzle up to empty, down to seat, then guide the crane shut.
        const tilt = smoothstep(reload, 0.3, 0.56) * (1 - smoothstep(reload, 0.72, 0.94))
        right.rotation.x += -0.5 * loading + 1.38 * tilt
        right.rotation.z -= 0.48 * loading
      }
      if (params.display) {
        right.position.set(.204, 1.114 + level, .343)
        right.rotation.set(-.36 + .014 * breath, -1.17, .05, 'YXZ')
      }
      // Empty the cylinder before the support hand reaches for fresh rounds.
      const grab = revolver
        ? smoothstep(reload, 0.29, 0.47) * (1 - smoothstep(reload, 0.48, 0.65))
        : tubeFed ? 0 : smoothstep(reload, 0.06, 0.38) * (1 - smoothstep(reload, 0.48, 0.73))
      if (revolver) {
        const angle = craneAngle(reload)
        const latch = smoothstep(reload, 0.68, 0.82)
        // The chamber moves on a .136 m arm with the weapon's .87 cross scale.
        relative(left.position, right, -0.068 - 0.093 * sin(angle), -0.118 * (1 - cos(angle)),
          0.035 + (0.154 - 0.255 * smoothstep(reload, 0.32, 0.57) * (1 - latch)) * loading)
      } else {
        const support = weapon === 'pistol' ? 0.035 : weapon === 'rocket' ? 0.273 : 0.207
        relative(left.position, right, -0.068, 0, support - pump * 0.19)
      }
      if (!this.box) left.position.lerp(this.point.set(-0.22, 0.94 + level, 0.015), grab)
      if (!revolver && !this.box) {
        const seat = tubeFed ? loading : smoothstep(reload, 0.4, 0.66) * (1 - smoothstep(reload, 0.81, 1))
        if (tubeFed) relative(this.point, right, -0.065, -0.17 + 0.096 * feed, 0.055 + 0.13 * feed)
        else if (heavy) relative(this.point, right, -0.104, 0.018, -0.27 + seatKick * 0.12)
        else relative(this.point, right, -0.036, -0.264 + 0.088 * seatKick, weapon === 'pistol' ? 0.024 : 0.17)
        left.position.lerp(this.point, seat)
      }
      if (!tubeFed && !heavy && !revolver && !this.box) {
        const grip = smoothstep(reload, 0.695, 0.77) * (1 - smoothstep(reload, 0.88, 0.985))
        relative(this.point, right, -0.062, 0.085, (weapon === 'pistol' ? 0.09 : 0.21) - rack * 0.105)
        left.position.lerp(this.point, grip)
      }
      left.rotation.set(-0.11 - rack * 0.4, params.display ? -1.05 : 0.2 * loading, 0.64 - 0.85 * grab - rack * 0.7)
      if (this.box) this.reloadBox(reload, this.box, weapon === 'pistol', rack)
      if (weapon === 'longbow') {
        // The support glove hooks the nock, follows the draw, then lets the
        // string go. Carry the fingers behind the cheek before re-nocking.
        const age = params.releaseAge ?? 1
        const follow = 1 - smoothstep(age, 0.055, 0.296)
        const nock = lerp(params.nock ?? 0.525, 0.525, follow)
        const release = Math.sin(Math.PI * smoothstep(age, 0, 0.296))
        relative(left.position, right, -0.035 - 0.112 * release, 0.088 - 0.096 * release, -nock)
        left.position.lerp(this.point.set(-0.21, 0.927 + level, -0.034), grab)
        left.quaternion.copy(right.quaternion)
        left.rotateZ(0.37 + 0.48 * release - 0.52 * grab)
      }
    }
    if (gun && params.dual) {
      const phase = leftCycle(reload)
      const holster = smoothstep(phase, 0, 0.32) * (1 - smoothstep(phase, 0.72, 1))
      const pull = chamberStroke(phase)
      const seat = smoothstep(phase, 0.62, 0.74) * (1 - smoothstep(phase, 0.74, 0.87))
      const impulse = (params.leftRecoil ?? recoil) * (params.profile?.recoil ?? 0.2)
      const sweep = clamp(params.leftYaw ?? -0.085, -0.79, 0.79) * (1 - holster)
      // Let the elbow open on an outward shot. Keep the two receivers
      // separated when the off-hand tracks a target across her body.
      const rise = (params.profile?.handY ?? 1.18) + level
      const extension = params.profile?.handZ ?? 0.4
      left.position.set(
        -0.238 + 0.19 * sin(sweep) - 0.08 * holster,
        rise - 0.032 - 0.035 * stride + 0.064 * holster + 0.21 * impulse + 0.048 * seat - 0.041 * pull,
        extension - 0.035 - 0.037 * run - 0.52 * impulse - 0.125 * holster - 0.044 * pull - 0.09 * (1 - cos(sweep)),
      )
      left.rotation.set(
        -(params.aimPitch ?? 0) - impulse - 0.42 * holster + 0.017 * breath + 0.023 * stride,
        sweep + 0.37 * holster - 0.17 * pull,
        -0.1 - 0.64 * holster - 0.25 * impulse,
        'YXZ',
      )
    }
    if (aimTurn) {
      // The arms lead the turn while the feet and hips catch up.
      for (const { s } of this.sides) {
        const grip = s > 0 ? right : left
        grip.position.applyAxisAngle(THREE.Object3D.DEFAULT_UP, aimTurn)
        grip.rotation.y += aimTurn
      }
    }
    if (guard > 0.001) {
      left.position.lerp(this.point.set(-0.015, 1.41 + level, 0.468), guard)
      left.rotation.set(
        lerp(left.rotation.x, -0.33, guard),
        lerp(left.rotation.y, 0, guard),
        lerp(left.rotation.z, -0.98, guard),
        'YXZ',
      )
      right.position.lerp(this.point.set(0.276, 1.19 + level, 0.424), guard)
      right.rotation.set(
        lerp(right.rotation.x, -0.86, guard),
        lerp(right.rotation.y, -1.35, guard),
        lerp(right.rotation.z, -0.64, guard),
        'YXZ',
      )
    }
    // Keep both grips on the same prop as the shoulders move through the
    // stride. Retreating at full speed can otherwise overextend an arm.
    const swordGrip = sword && params.tool === undefined
    if (swordGrip) {
      relative(left.position, right, 0, 0, -KNOT_GRIP)
      left.quaternion.copy(right.quaternion)
    }
    const linked = swordGrip || params.tool !== undefined || (gun && (!reload || this.box) && !guard && !params.dual)
    for (const { s, upper } of this.sides) {
      const grip = s > 0 ? right : left
      relative(upper.position, chest, s * 0.222, 0.366, gun && s < 0 ? 0.054 : 0.006)
      const shift = this.point.subVectors(upper.position, grip.position)
      const distance = shift.length()
      if (distance > 0.668) {
        shift.multiplyScalar(1 - 0.668 / distance)
        grip.position.add(shift)
        if (linked) (s > 0 ? left : right).position.add(shift)
      }
    }
    if (tuck)
      for (const { s } of this.sides) {
        const grip = s > 0 ? right : left
        grip.position.lerp(this.point.set(s * 0.2, 0.66, 0.4), tuck * (linked && s < 0 ? 0 : 0.85))
        if (linked && s < 0) relative(left.position, right, 0, 0, sword ? -KNOT_GRIP : 0.12)
      }
    if (dive) {
      const loose = dive * (1 - tuck)
      right.position.lerp(relative(this.point, chest, 0.17, 0.5, 0.42), loose)
      if (linked) relative(left.position, right, sword ? 0 : -0.06, 0, sword ? -KNOT_GRIP : 0.12)
      else left.position.lerp(relative(this.point, chest, -0.17, 0.52, 0.4), loose)
    }
    if (grasp)
      for (const { s } of this.sides) {
        const grip = s > 0 ? right : left
        const shake = 0.007 * strain * sin(time * 51 + s)
        grip.position.lerp(this.point.set(s * 0.2 + shake, lerp(0.56, 1.02, lift) + shake, lerp(0.55, 0.47, lift)), grasp)
        // Palms up, under the rim.
        grip.rotation.set(
          lerp(grip.rotation.x, lerp(0.5, -0.35, lift), grasp),
          lerp(grip.rotation.y, -0.25 * s, grasp),
          lerp(grip.rotation.z, 1.3 * s, grasp),
          'YXZ',
        )
      }
    if(kneel)for(const grip of [right,left]){
      grip.position.y+=(0.12-grip.position.y)*kneel
      grip.position.z+=(0.47+fold*0.24-grip.position.z)*kneel
      grip.rotation.x+=kneel*0.72
    }
    for (const { s, upper, lower, hand } of this.sides) {
      const grip = s > 0 ? right : left
      hand.position.copy(grip.position)
      hand.quaternion.copy(grip.quaternion)
      this.pole.set(s * (0.49 + 0.26 * swing * weight), -0.86, -0.98)
      this.bend(upper, lower, grip.position, arm / 1000, 0.321)
    }
    const wind = (move * 0.76 + 0.55 * dash) * lerp(1, 0.4 + 0.6 * Math.max(0, forward), on) + stop * 0.42 + 0.12 * (1 + sin(time * 2.15))
    const trail = turn + strafe * run * 0.94 + twist * 0.69 + bank * 0.74
    this.drape(time, dt, wind, trail, gait, move, dash, lerp(1, forward, on), strafe * on)
  }

  /** Motion with two planted soles and shot-specific hand targets, independent of the locomotion cycle. */
  perform(p: ContactPose) {
    const { hips, chest, head, right, left } = this
    const dt = p.time - this.lastTime
    this.lastTime = p.time
    hips.position.copy(p.pelvis)
    hips.rotation.set(p.spine.x * 0.36, p.spine.y * 0.4, p.spine.z * 0.46, 'YXZ')
    relative(chest.position, hips, 0, 0.105, 0)
    chest.rotation.copy(p.spine)
    relative(head.position, chest, 0, 0.631, 0.031)
    head.rotation.copy(p.gaze)
    for (const mark of this.marks) {
      mark.position.copy(chest.position)
      mark.quaternion.copy(chest.quaternion)
    }
    for (const { foot, s, hip, shin, upper } of this.sides) {
      const boot = p.feet[s < 0 ? 0 : 1]
      foot.position.copy(boot.point)
      foot.rotation.set(boot.pitch, s * 0.11, 0, 'YXZ')
      relative(hip.position, hips, s * 0.104, 0, 0)
      this.pole.set(s * 0.26 + hips.rotation.y, 0, 1)
      this.bend(hip, shin, foot.position, thigh / 1000, 0.439)
      relative(upper.position, chest, s * 0.222, 0.366, 0.006)
    }
    right.quaternion.copy(p.blade)
    left.quaternion.copy(p.palm).slerp(right.quaternion, p.linked)
    right.position.copy(p.right)
    left.position.copy(p.left).lerp(relative(this.point, right, 0, 0, -KNOT_GRIP), p.linked)
    // Tether the fingers to a reachable volume. For two-handed cuts move the whole grip
    // together, so the off hand doesn't float off the pommel on the follow-through.
    for (let pass = 0; pass < 3; pass++) {
      for (const { s, upper } of this.sides) {
        const grip = s > 0 ? right : left
        const reach = this.point.subVectors(upper.position, grip.position)
        const d = reach.length()
        if (d <= 0.656) continue
        reach.multiplyScalar((d - 0.656) / d)
        grip.position.add(reach)
        ;(s > 0 ? left : right).position.addScaledVector(reach, p.linked)
      }
    }
    for (const { s, upper, lower, hand } of this.sides) {
      const grip = s > 0 ? right : left
      hand.position.copy(grip.position)
      hand.quaternion.copy(grip.quaternion)
      this.pole.set(s * 0.78, -0.73, -0.76)
      this.bend(upper, lower, grip.position, arm / 1000, 0.321)
    }
    this.drape(p.time, dt, 0.18 + p.air, p.turn, p.time * 6, p.air, 0, 1, 0)
  }

  private drape(time: number, dt: number, wind: number, trail: number, gait: number, move: number, dash: number, ahead: number, strafe: number) {
    const { chest, head, hips } = this
    relative(this.cloth.scarf[0].position, chest, -0.129, 0.406, -0.102)
    relative(this.cloth.short[0].position, chest, -0.109, 0.417, -0.116)
    relative(this.cloth.pony[0].position, head, 0, 0.132, -0.169)
    this.spineAxis.subVectors(this.head.position, this.hips.position)
    // The air comes from where she is going, whichever way she faces.
    this.longPanel.update(this.cloth.scarf, 0.128, hips.position, this.spineAxis, time, dt, move, dash, trail, gait, ahead, strafe)
    this.shortPanel.update(this.cloth.short, 0.119, hips.position, this.spineAxis, time, dt, move, dash, trail, gait, ahead, strafe)
    this.flow(this.cloth.pony, 0.094, time + 0.14, dt, wind, trail, gait)
    this.root.updateWorldMatrix(true, false)
    this.sash.update(this.root.matrixWorld, hips, this.limbs, dt, time)
  }

  // Each link is a damped spring towards a wind-blown target: stiff at the pin,
  // loose at the free end. Changing direction sends a travelling wave through
  // the fabric and hair, and at speed the free end whips and flutters.
  private flow(
    links: THREE.Bone[],
    length: number,
    time: number,
    dt: number,
    wind: number,
    turn: number,
    gait: number,
  ) {
    const pony = links === this.cloth.pony
    const split = links === this.cloth.short
    const gust = Math.min(1.4, wind)
    for (let i = 0; i < links.length; i++) {
      const link = links[i]
      const u = i / (links.length - 1)
      // Faster, stronger ripples the harder the wind; they travel to the free end.
      const wave = sin((6.7 + 7 * gust) * time - u * (6.4 + 2.5 * gust))
      const flutter = sin((9.3 + 6 * gust) * time - u * 7.6 + (split ? 1.7 : 0))
      const bounce = sin(gait * 2 - u * 5.3) * wind
      const pitch =
        (pony ? 0.14 : 0.45) +
        (pony ? 1.73 : 0.86) * (1 - u) ** 3 +
        wind * (0.55 + u * 0.5) +
        (0.07 + 0.14 * u) * (1 + 1.6 * gust) * wave +
        0.36 * bounce
      // At speed the fabric streams straight back instead of hanging to one side.
      const rest = (pony ? -0.27 : split ? -0.13 : 0.43) * (1 - 0.55 * Math.min(1, gust))
      const yaw = rest + turn * (0.18 + u) + 0.26 * sin(3.1 * time - u * 5) + (0.06 + 0.3 * u) * gust * flutter
      const roll = (0.13 + 0.22 * u * gust) * wave + (split ? 0.32 : pony ? 0.16 : -0.11) - 0.19 * u * turn
      const velocity = this.swing.get(link) ?? this.swing.set(link, new THREE.Vector3()).get(link)!
      if (dt < 0 || dt > 0.25) {
        // A jump in time (first frame, resume): settle at once.
        link.rotation.set(pitch, yaw, roll, 'YXZ')
        velocity.set(0, 0, 0)
      } else if (dt > 0) {
        // Semi-implicit spring per axis; the hair is lighter and livelier than the scarf.
        const stiffness = (pony ? 300 : 240) - (pony ? 200 : 175) * u
        const damping = 2 * Math.sqrt(stiffness) * (pony ? 0.34 : 0.4)
        const steps = Math.max(1, Math.ceil(dt * 90))
        const h = dt / steps
        for (let k = 0; k < steps; k++) {
          velocity.x += (stiffness * (pitch - link.rotation.x) - damping * velocity.x) * h
          velocity.y += (stiffness * (yaw - link.rotation.y) - damping * velocity.y) * h
          velocity.z += (stiffness * (roll - link.rotation.z) - damping * velocity.z) * h
          link.rotation.set(
            link.rotation.x + velocity.x * h,
            link.rotation.y + velocity.y * h,
            link.rotation.z + velocity.z * h,
            'YXZ',
          )
        }
      }
      if (i + 1 < links.length) {
        const tip = links[i + 1].position
        relative(tip, link, 0, -length, 0)
        // Project out of a moving torso capsule, then constrain the segment
        // length again. Keep the angular spring independent of collision so
        // repeating a simulation tick cannot integrate a second impulse.
        const axis = this.spineAxis
        const base = this.hips.position
        const offset = this.clothPush.subVectors(tip, base)
        const along = clamp(offset.dot(axis) / Math.max(0.001, axis.lengthSq()), 0, 0.96)
        const centre = this.clothContact.copy(base).addScaledVector(axis, along)
        const radius = (pony ? 0.165 : 0.193) + 0.022 * along
        offset.subVectors(tip, centre)
        if (offset.lengthSq() < radius * radius) {
          if (offset.lengthSq() < 1e-8) offset.set(0, 0, -1)
          tip.copy(centre).addScaledVector(offset.normalize(), radius)
          tip.sub(link.position).setLength(length).add(link.position)
        }
      }
    }
  }
}
