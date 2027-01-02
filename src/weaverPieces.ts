import * as T from 'three'
import type { CombatEvent } from './combat.ts'
import { WeaverGait } from './weaverGait.ts'
import { directWeapon, impactTransfer, impactWeight, plainCutStep } from './impactMotion.ts'
import { tightVolley } from './volleyImpact.ts'
import { deliveryOf } from './meshyAction.ts'

const point = new T.Vector3(),
  weighted = new T.Vector3(),
  normal = new T.Vector3()
const spin = new T.Quaternion(),
  up = new T.Vector3(0, 1, 0)
const limit = 12

// The meshes are indexed. Extract their leg sections once, then skin
// each unique vertex just once per cut, never on a subsequent frame.
const sections = new WeakMap<T.BufferGeometry, { vertices: number[]; triangles: number[] }[]>()
function section(src: T.BufferGeometry, index: number) {
  let parts = sections.get(src)
  if (!parts) {
    parts = Array.from({ length: 8 }, () => ({ vertices: [], triangles: [] }))
    const skin = src.attributes.skinIndex,
      idx = src.index!.array
    const remap = new Int32Array(skin.count).fill(-1)
    for (let i = 0; i < idx.length; i += 3) {
      const first = skin.getX(idx[i]) & ~1
      if (first < 10 || (skin.getX(idx[i + 1]) & ~1) !== first || (skin.getX(idx[i + 2]) & ~1) !== first) continue
      const part = parts[(first - 10) >> 1]
      for (let j = i; j < i + 3; j++) {
        const vertex = idx[j]
        if (remap[vertex] < 0) remap[vertex] = part.vertices.push(vertex) - 1
        part.triangles.push(remap[vertex])
      }
    }
    sections.set(src, parts)
  }
  return parts[index]
}

// Build only the triangles of the struck leg. Its texture coordinates stay
// attached to the original shell. Each cut reuses a slot, even in a crowd.
class LegPiece {
  readonly mesh = new T.Mesh(new T.BufferGeometry(), new T.MeshLambertMaterial({ side: T.DoubleSide }))
  readonly velocity = new T.Vector3()
  readonly axis = new T.Vector3()
  readonly plane = new T.Vector3()
  readonly ends = [new T.Vector3(), new T.Vector3()]
  age = 0
  bounces = 0
  speed = 0
  constructor() {
    this.mesh.material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        float edge = 1. - clamp(normal.z, 0., 1.);
        outgoingLight += diffuseColor.rgb * 0.38 + vec3(0.048, 0.075, 0.087) * edge * edge;
        #include <opaque_fragment>`,
      )
    }
    this.mesh.name = 'Fallen spider leg'
    this.mesh.visible = false
    this.mesh.castShadow = this.mesh.receiveShadow = true
    this.mesh.frustumCulled = false
  }

  release(mesh: T.InstancedMesh<T.BufferGeometry, T.MeshLambertMaterial>, joints: T.Matrix4[], event: CombatEvent) {
    const index = event.spiderLeg!,
      joint = 10 + 2 * index
    const leg = WeaverGait.rest.legs[index]
    const pivot = this.mesh.position.copy(leg.knee).applyMatrix4(joints[joint])
    this.ends[0].copy(leg.hip).applyMatrix4(joints[joint]).sub(pivot)
    this.ends[1]
      .copy(leg.foot)
      .applyMatrix4(joints[joint + 1])
      .sub(pivot)
    this.plane.crossVectors(this.ends[0], this.ends[1]).normalize()
    const src = mesh.geometry,
      attr = src.attributes
    const dst = this.mesh.geometry
    const { vertices, triangles } = section(src, index)
    const skin = attr.skinIndex
    if (!dst.index || dst.index.count < triangles.length || dst.attributes.position.count < vertices.length) {
      dst.dispose()
      dst.setIndex(new T.BufferAttribute(new Uint16Array(Math.ceil(triangles.length / 1024) * 1024), 1))
      for (const [name, n] of [
        ['position', 3],
        ['normal', 3],
        ['color', 3],
        ['uv', 2],
      ] as const)
        dst.setAttribute(name, new T.BufferAttribute(new Float32Array(Math.ceil(vertices.length / 256) * 256 * n), n))
    }
    dst.index!.array.set(triangles)
    dst.index!.needsUpdate = true
    const out = dst.attributes
    for (let k = 0; k < vertices.length; k++) {
      const vertex = vertices[k]
      point.set(0, 0, 0)
      normal.set(0, 0, 0)
      for (let n = 0; n < 4; n++) {
        const weight = attr.skinWeight.getComponent(vertex, n)
        if (!weight) continue
        const m = joints[skin.getComponent(vertex, n)]
        point.addScaledVector(weighted.fromBufferAttribute(attr.position, vertex).applyMatrix4(m), weight)
        normal.addScaledVector(weighted.fromBufferAttribute(attr.normal, vertex).transformDirection(m), weight)
      }
      point.sub(pivot)
      normal.normalize()
      out.position.setXYZ(k, point.x, point.y, point.z)
      out.normal.setXYZ(k, normal.x, normal.y, normal.z)
      out.uv.setXY(k, attr.uv.getX(vertex), attr.uv.getY(vertex))
      out.color.setXYZ(k, attr.color.getX(vertex), attr.color.getY(vertex), attr.color.getZ(vertex))
    }
    for (const attribute of Object.values(out)) attribute.needsUpdate = true
    dst.setDrawRange(0, triangles.length)
    const mat = this.mesh.material
    mat.map = mesh.material.map
    mat.vertexColors = !mat.map
    mat.needsUpdate = true
    const side = index < 4 ? -1 : 1
    const transfer = impactTransfer(event)
    const weapon = directWeapon(event)
    const cut = event.bladeCut
    const blade = !!event.edge || weapon === 'katana' || weapon === 'sun'
    const low = event.edge === 'ring' || event.edge === 'saw'
    const hook = event.edge === 'hook' || cut === 'draw'
    const sweep = blade && cut !== 'stab'
    const scatter = tightVolley(event)
    const shaft = deliveryOf(event) === 'shaft'
    const rifle = weapon === 'rifle' || weapon === 'machineGun' || weapon === 'railgun'
    const step = plainCutStep(event)
    const expansion = event.round === 'dumdum' ? 1.24 : event.round === 'hollow' ? 1.12 : event.round === 'armor' ? .85 : 1
    const weight = Math.min(1.44, impactWeight(event) * expansion * (.82 + .18 * transfer.drive))
    const speed = weight * (.79 + Math.min(.38,event.power * .008))
    const lateral = low ? 3.2 : hook ? -1.32 : sweep ? 3.45 : scatter ? 1.84 : .97
    const thrust = hook ? -1.8 : sweep ? 1.45 : scatter ? 5.35 : shaft ? 3.02 : rifle ? 3.9 : 2.45
    const lift = cut === 'plunge' ? -1.36 : low ? .72 : cut === 'rising' ? 4.52 : sweep ? 2.96 :
      scatter ? 3.2 : shaft ? 1.55 : rifle ? 2.16 : 1.87
    // Release along the actual hip-to-knee axis. A hook pulls back toward
    // the wielder while a low ring lets the shin skid across the ground.
    this.velocity.copy(this.ends[0]).setY(0).setLength(-lateral * speed)
    this.velocity.x += thrust * event.dx * speed
    this.velocity.z += thrust * event.dy * speed
    this.velocity.y = lift * weight * (.71 + .29 * transfer.lift)
    const direction = step && !(step & 1) ? -side : side
    this.axis.set(this.velocity.z, direction * ((low ? 3.6 : 1.2) + transfer.turn * .6), -this.velocity.x).normalize()
    this.speed = ((sweep ? 9 : scatter ? 7 : shaft ? 4 : 5) + index % 4) * (.8 + .2 * weight) / transfer.duration
    this.age = this.bounces = 0
    this.mesh.quaternion.identity()
    this.mesh.scale.setScalar(1)
    this.mesh.visible = true
  }

  step(dt: number) {
    const m = this.mesh
    if (!m.visible || dt <= 0) return
    this.age += dt
    if (this.age >= 3.5) {
      m.visible = false
      return
    }
    m.scale.setScalar(1 - T.MathUtils.smoothstep(this.age, 3.05, 3.5))
    if (this.bounces >= 2) {
      normal.copy(this.plane).applyQuaternion(m.quaternion)
      if (normal.y < 0) normal.negate()
      spin.setFromUnitVectors(normal, up).multiply(m.quaternion)
      m.quaternion.slerp(spin, 1 - Math.exp(-dt * 14))
      this.velocity.multiplyScalar(Math.exp(-dt * 9))
    } else {
      this.velocity.y -= dt * 17
      m.quaternion.premultiply(spin.setFromAxisAngle(this.axis, this.speed * dt))
    }
    m.position.addScaledVector(this.velocity, dt)
    let low = 0
    for (const p of this.ends) low = Math.min(low, point.copy(p).applyQuaternion(m.quaternion).y)
    const floor = (0.062 - low) * m.scale.x
    if (this.bounces >= 2) m.position.y = floor
    else if (m.position.y < floor) {
      m.position.y = floor
      if (this.velocity.y < 0) {
        this.bounces++
        this.velocity.multiplyScalar(0.58)
        this.velocity.y *= this.bounces === 1 ? -0.5 : 0
        this.speed *= 0.44
      }
    }
  }
}

export class WeaverPieces {
  readonly root = new T.Group()
  private readonly pool: LegPiece[] = []
  private cursor = 0
  release(mesh: T.InstancedMesh<T.BufferGeometry, T.MeshLambertMaterial>, joints: T.Matrix4[], event: CombatEvent) {
    let piece = this.pool[this.cursor]
    if (!piece) {
      piece = new LegPiece()
      this.pool.push(piece)
      this.root.add(piece.mesh)
    }
    this.cursor = (this.cursor + 1) % limit
    piece.release(mesh, joints, event)
    const i = event.spiderLeg!
    return point.copy(WeaverGait.rest.legs[i].hip).applyMatrix4(joints[10 + 2 * i])
  }
  step(dt: number) {
    for (const piece of this.pool) piece.step(dt)
  }
  clear() {
    for (const piece of this.pool) piece.mesh.visible = false
  }
  dispose() {
    for (const { mesh } of this.pool) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    this.root.clear()
    this.pool.length = this.cursor = 0
  }
}
