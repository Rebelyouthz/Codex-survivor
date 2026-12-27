import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Move } from './sunBody.ts'

export type Mask = 'jackal' | 'oracle'
export const titles = { jackal: 'Jackal Guard', oracle: 'Solar Oracle' }
const smooth = T.MathUtils.smoothstep

/** The masks share the animated head's axes. Bake the inlay, metal and lamps into three draws. */
export class SunCrown {
  readonly root = new T.Group()
  private readonly lamp: T.MeshBasicMaterial
  private readonly kind: Mask
  private readonly spine: T.Bone
  private readonly head: T.Bone
  private readonly baseline = [new T.Quaternion(), new T.Quaternion()]
  private posed = false
  private age = 0

  constructor(kind: Mask, get: (name: string) => T.Bone) {
    this.kind = kind
    this.head = get('Head')
    this.spine = get('Spine2')
    this.root.name = titles[kind]
    this.head.add(this.root)
    const jackal = kind === 'jackal'
    const metal = new T.MeshStandardMaterial({ color: 0xffbe55, roughness: 0.31, metalness: 0.58 })
    const enamel = new T.MeshStandardMaterial({ color: jackal ? 0x142034 : 0x116c88, roughness: 0.45, metalness: 0.24 })
    this.lamp = new T.MeshBasicMaterial({ color: jackal ? 0x55ffef : 0xffcf48 })
    const batches = new Map<T.Material, T.BufferGeometry[]>()
    const place = (part: T.BufferGeometry, mat: T.Material, x: number, y: number, z: number, roll = 0) => {
      part.rotateZ(roll).translate(x, y, z)
      if (!part.index) part.setIndex(Array.from({ length: part.attributes.position.count }, (_, i) => i))
      const list = batches.get(mat) ?? []
      list.push(part)
      batches.set(mat, list)
    }
    const gem = (x: number, y: number, z: number) => new T.OctahedronGeometry(1).scale(x, y, z)
    const band = (y: number, radius: number, height: number, mat: T.Material) =>
      place(new T.CylinderGeometry(radius, radius, height, 16).scale(1, 1, 1.17), mat, 0, y, -0.02)

    if (jackal) {
      // Black lapis brow, long tapered muzzle and folded ears with a gold inner edge.
      place(new T.IcosahedronGeometry(1, 1).scale(0.16, 0.175, 0.157), enamel, 0, 0.089, 0.018)
      place(new T.CylinderGeometry(0.049, 0.105, 0.246, 6).scale(1, 1, 0.7).rotateX(1.75), enamel, 0, 0.036, 0.205)
      place(gem(0.059, 0.042, 0.054), metal, 0, 0.025, 0.32)
      band(0.169, 0.15, 0.029, metal)
      for (const sign of [-1, 1]) {
        place(new T.ConeGeometry(0.094, 0.39, 5).scale(1, 1, 0.55), enamel, sign * 0.138, 0.334, 0, -sign * 0.23)
        place(gem(0.042, 0.156, 0.014), metal, sign * 0.134, 0.316, 0.043, -sign * 0.23)
        place(gem(0.062, 0.021, 0.02), this.lamp, sign * 0.076, 0.105, 0.157, sign * 0.26)
        place(gem(0.043, 0.146, 0.056), metal, sign * 0.146, 0.015, 0.051, sign * 0.09)
      }
      place(gem(0.03, 0.067, 0.03), this.lamp, 0, 0.178, 0.144)
    } else {
      // The disc sits above the priest's existing crest. Stepped turquoise flight feathers
      // taper away from the head, each with a separate gold leading edge.
      band(0.148, 0.155, 0.068, enamel)
      for (const y of [0.105, 0.187]) band(y, 0.161, 0.018, metal)
      place(new T.TorusGeometry(0.151, 0.022, 6, 32), metal, 0, 0.425, 0.022)
      place(new T.SphereGeometry(0.119, 18, 12).scale(1, 1, 0.5), this.lamp, 0, 0.425, 0.022)
      place(gem(0.043, 0.105, 0.04), metal, 0, 0.214, 0.153)
      for (const sign of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
          const length = 0.26 - i * 0.033
          const x = sign * (0.105 + length)
          const y = 0.302 - i * 0.052
          const tilt = sign * (0.43 - i * 0.143)
          place(gem(length, 0.046, 0.025), enamel, x, y, 0, tilt)
          place(gem(length, 0.016, 0.027), metal, x, y + 0.019, 0.009, tilt)
        }
        place(new T.TorusGeometry(0.024, 0.008, 5, 12), metal, sign * 0.156, 0.104, 0.033)
        place(gem(0.031, 0.098, 0.031), this.lamp, sign * 0.156, 0.007, 0.033)
      }
    }
    for (const [mat, pieces] of batches) {
      const mesh = new T.Mesh(mergeGeometries(pieces), mat)
      for (const g of pieces) g.dispose()
      mesh.castShadow = true
      this.root.add(mesh)
    }
  }

  reset() {
    if (!this.posed) return
    this.spine.quaternion.copy(this.baseline[0])
    this.head.quaternion.copy(this.baseline[1])
    this.posed = false
  }

  /** Restore the authored clip before adding a stalking lean or a suspended casting pose. */
  pose(move: Move, u: number, contact: number, impulse: number, dt: number) {
    this.age += dt
    this.baseline[0].copy(this.spine.quaternion)
    this.baseline[1].copy(this.head.quaternion)
    this.posed = true
    const attack = move === 'Strike' || move === 'Sweep'
    const draw = attack ? smooth(u, 0, contact - 0.14) * (1 - smooth(u, contact - 0.14, contact)) : 0
    const blow = attack ? smooth(u, contact - 0.16, contact) * (1 - smooth(u, contact, 0.9)) : 0
    const dying = move === 'Fall'
    const collapse = dying ? Math.sin(Math.PI * smooth(u, 0, 0.68)) : 0
    if (this.kind === 'jackal') {
      const crouch = dying ? 0 : 0.18 + 0.19 * draw - 0.16 * blow
      this.spine.rotateX(crouch + 0.42 * collapse)
      this.spine.rotateY(0.31 * (draw - blow) + 0.26 * impulse)
      this.head.rotateX(-crouch * 0.8 - Math.abs(impulse) * 0.18)
      this.head.rotateZ(-0.49 * collapse)
    } else {
      this.spine.rotateX(-0.24 * draw + 0.32 * blow + 0.24 * impulse)
      this.head.rotateX(-0.21 * draw + 0.22 * blow - 0.6 * collapse)
      this.head.rotateZ(Math.sin(this.age * 2.4) * 0.08 + impulse * 0.29)
      // The disc contracts into the final shower of sparks, even on a separated piece.
      const vanish = dying ? smooth(u, 0.33, 0.72) : 0
      this.root.scale.setScalar(Math.max(0.001, (1 + draw * 0.15) * (1 - vanish)))
      this.root.visible = vanish < 1
    }
    this.lamp.color.setHex(this.kind === 'jackal' ? 0x55ffef : 0xffcf48)
      .multiplyScalar((0.82 + 0.12 * Math.sin(this.age * 4) + 1.8 * draw + 2.5 * Math.abs(impulse)) *
        (dying ? 1 - smooth(u, 0.1, 0.63) : 1))
  }

  dispose() {
    this.root.removeFromParent()
    for (const mesh of this.root.children as T.Mesh<T.BufferGeometry, T.Material>[]) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    this.root.clear()
  }
}
