import * as T from 'three'
import { SKILL_SPOT, SKILL_TREE } from './campLayout.ts'
import { BRANCHES, type Skill } from './talents.ts'
import { cutAway } from './visibility.ts'

export function atWeave(p: { x: number; y: number }) {
  return Math.hypot(p.x - SKILL_SPOT.x, p.y - SKILL_SPOT.y) <= SKILL_SPOT.reach
}

const tau = Math.PI * 2
const east = new T.Vector3(1, 0, 0)
const up = new T.Vector3(0, 1, 0)
const center = new T.Vector3(0, 2.45, 0.1)
const tilt = -0.97 // The face of the jewel looks up and out across the bridge.
const radial = (a: number, r: number, y: number) => new T.Vector3(Math.sin(a) * r, y, Math.cos(a) * r)

// Bake the crown, carved wood and brass into one shadow caster. All the
// luminous inlays share a second draw so they can breathe together.
class Inlay {
  private positions: number[] = []
  private colors: number[] = []
  private indices: number[] = []

  add(g: T.BufferGeometry, color: number) {
    const base = this.positions.length / 3
    const rgb = new T.Color(color)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      this.positions.push(p.getX(i), p.getY(i), p.getZ(i))
      this.colors.push(rgb.r, rgb.g, rgb.b)
    }
    const index = g.index
    for (let i = 0; i < (index?.count ?? p.count); i++) this.indices.push(base + (index ? index.getX(i) : i))
    g.dispose()
  }

  // One tapered sweep. Carry the cross-section down the limb so that
  // bending the branch doesn't introduce a twist or a break in the bark.
  limb(path: T.Vector3[], width: number, tip: number, color: number) {
    const curve = new T.CatmullRomCurve3(path)
    const sides = width > 0.1 ? 8 : 4
    const steps = path.length === 3 ? 4 : 6
    const n = new T.Vector3(1, 0.3, 0.2)
    const b = new T.Vector3()
    const rgb = new T.Color(color)
    const point = new T.Vector3()
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const axis = curve.getPoint(t)
      const direction = curve.getTangent(t)
      b.crossVectors(direction, n).normalize()
      n.crossVectors(b, direction)
      const radius = T.MathUtils.lerp(width, tip, t)
      const base = this.positions.length / 3
      for (let j = 0; j < sides; j++) {
        const a = j * tau / sides
        point.copy(axis).addScaledVector(n, Math.cos(a) * radius).addScaledVector(b, Math.sin(a) * radius)
        this.positions.push(point.x, point.y, point.z)
        this.colors.push(rgb.r, rgb.g, rgb.b)
        if (!i) continue
        const k = base + j, next = base + (j + 1) % sides
        this.indices.push(k - sides, next - sides, k, next - sides, next, k)
      }
    }
  }

  leaf(at: T.Vector3, angle: number, pitch: number, tint: number) {
    const base = this.positions.length / 3
    const rgb = new T.Color(tint)
    // Each folded leaf is a closed diamond, shaded along the midrib.
    const tip = radial(angle, 0.18 * Math.cos(pitch), -0.18 * Math.sin(pitch))
    const side = radial(angle + Math.PI / 2, 0.099, 0)
    const ridge = radial(angle, 0.047 * Math.sin(pitch), 0.047 * Math.cos(pitch))
    for (const axis of [ridge, tip, side]) {
      this.positions.push(at.x + axis.x, at.y + axis.y, at.z + axis.z, at.x - axis.x, at.y - axis.y, at.z - axis.z)
      this.colors.push(rgb.r, rgb.g, rgb.b, rgb.r, rgb.g, rgb.b)
    }
    const a = base + 2, b = base + 4, c = base + 3, d = base + 5
    this.indices.push(base, a, b, base, b, c, base, c, d, base, d, a,
      base + 1, b, a, base + 1, c, b, base + 1, d, c, base + 1, a, d)
  }

  finish() {
    const g = new T.BufferGeometry()
    g.setIndex(this.indices)
    g.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    g.computeVertexNormals()
    return g
  }
}

function grow() {
  const tree = new Inlay()
  const light = new Inlay()
  const buds = []
  const bark = 0x684431, brass = 0xe9aa58
  const fork = new T.Vector3(-0.1, 1.18, 0)
  tree.limb([new T.Vector3(0, -0.16, 0), new T.Vector3(0.06, 0.53, 0.02), fork, new T.Vector3(0, 2.4, 0)], 0.29, 0.1, bark)

  // Twisted roots open into a fan of boughs. Each path in the skill
  // screen gets one seed, carried on its own fine strand of gold.
  for (let i = 0; i < BRANCHES.length; i++) {
    const a = i * tau / BRANCHES.length
    const rise = 0.11 * Math.sin(i * 7.3) - 0.25 * Math.cos(a)
    const reach = 0.88 + 0.075 * Math.cos(i * 4.1)
    if (i % 2 === 0) {
      tree.limb([radial(a, 0.1, 0.64), radial(a + 0.38, 0.26, 0.24), radial(a, 0.49, 0.09), radial(a - 0.22, 0.72, -0.045)], 0.14, 0.027, bark)
    }
    const tip = radial(a, reach, 2.05 + rise)
    tree.limb([fork, radial(a - 0.45, 0.41, 1.51 + rise), radial(a - 0.21, 0.73, 1.68 + rise), tip], 0.093, 0.04, i % 2 ? bark : 0x92613c)

    // Dark undersides, then fans of folded jade leaves. Deterministic
    // offsets keep the same silhouette on each return to camp.
    tree.add(new T.IcosahedronGeometry(1).scale(0.34, 0.22, 0.4).rotateY(a).translate(...tip.toArray()), 0x145649)
    for (let j = 0; j < 17; j++) {
      const angle = j * 2.4 + i
      const spread = Math.sqrt(j / 16)
      const leaf = radial(angle, spread * 0.31, 0.24 - spread * spread * 0.23).add(tip)
      const tint = [0x95d876, 0x4ab67b, 0x279871, 0x1d836a, 0x137364][Math.floor(spread * 4)]
      tree.leaf(leaf, angle, spread * 0.98 - 0.32, tint)
    }
    const bud = tip.clone().addScaledVector(up, 0.325)
    buds.push(bud)
    const start = center.clone().add(radial(a, 0.24, 0).applyAxisAngle(east, tilt + Math.PI / 2))
    const elbow = radial(a - 0.19, 0.58, 2.39 + rise * 0.78)
    const strand = [start, elbow, bud]
    tree.limb(strand, 0.027, 0.023, brass)
    light.limb(strand.map(p => p.clone().addScaledVector(up, 0.023)), 0.012, 0.009, 0xffde89)
    tree.add(new T.CylinderGeometry(0.082, 0.055, 0.07, 8).translate(bud.x, bud.y - 0.035, bud.z), brass)
  }
  // An inset lozenge, framed by the dark socket even in full daylight.
  tree.add(new T.CylinderGeometry(0.36, 0.24, 0.16, 16).rotateX(tilt + Math.PI / 2).translate(...center.toArray()), 0x113636)
  const face = center.clone().add(new T.Vector3(0, 0, 0.09).applyAxisAngle(east, tilt))
  tree.add(new T.TorusGeometry(0.33, 0.03, 6, 32).rotateX(tilt).translate(...face.toArray()), brass)
  light.add(new T.OctahedronGeometry(1).scale(0.19, 0.276, 0.12).rotateX(tilt).translate(...face.toArray()), 0x83ffde)
  return { wood: tree.finish(), veins: light.finish(), buds }
}

export class WeaveTree {
  readonly root = new T.Group()
  private readonly glow = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
  private readonly seeds = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial({ toneMapped: false }), BRANCHES.length)
  private readonly buds: T.Vector3[]
  private skills?: readonly Skill[]
  private open = false

  constructor(scene: T.Object3D, groundY = 0) {
    const { wood, veins, buds } = grow()
    this.buds = buds
    const trunk = new T.Mesh(wood, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.82 }))
    trunk.castShadow = trunk.receiveShadow = true
    cutAway(trunk.material)
    cutAway(this.glow)
    cutAway(this.seeds.material)
    this.root.name = 'Memory Weave'
    this.root.position.set(SKILL_TREE.x, groundY, SKILL_TREE.z)
    this.root.visible = false
    this.root.add(trunk, new T.Mesh(veins, this.glow), this.seeds)
    scene.add(this.root)
  }

  update(visible: boolean, seconds: number, unlocked: boolean, skills: readonly Skill[], reducedMotion = false) {
    this.root.visible = visible
    if (!visible) return
    const pulse = unlocked && !reducedMotion ? 0.13 * Math.sin(seconds * 1.9) : 0
    this.glow.color.setScalar(unlocked ? 0.95 + pulse : 0.38)

    // Progression snapshots are immutable. Never upload instance data
    // during ordinary animation, even if a different save object arrived.
    const old = this.skills
    if (this.open === unlocked && (old === skills || (old?.length === skills.length && skills.every((id, i) => old[i] === id)))) return
    this.skills = skills
    this.open = unlocked
    const transform = new T.Matrix4()
    const color = new T.Color()
    BRANCHES.forEach((branch, i) => {
      const known = unlocked ? branch.ids.filter(id => skills.includes(id)).length : 0
      const radius = known ? 0.074 + 0.033 * known / branch.ids.length : 0.045
      transform.makeScale(radius, radius * 1.6, radius).setPosition(this.buds[i])
      this.seeds.setMatrixAt(i, transform)
      this.seeds.setColorAt(i, color.set(known ? branch.color : unlocked ? '#ffebae' : '#9a896c'))
    })
    this.seeds.instanceMatrix.needsUpdate = true
    this.seeds.instanceColor!.needsUpdate = true
    this.seeds.computeBoundingSphere()
  }
}
