import { directWeapon } from './impactMotion.ts'
import { footprint } from './impactSurface.ts'
import { widening, crownLoss } from './woundTrack.ts'
import { uploadBatch } from './instanceUpload.ts'
import * as T from 'three'
import type { CombatEvent } from './combat.ts'

// A mask per triangle in the original GLB. The two flight buffers are reused:
// one for a mid-fight injury and one for the final blow. No new rigs or textures.
const HEAD = 1,
  LEFT = 2,
  RIGHT = 4,
  LEG_L = 8,
  LEG_R = 16,
  TORSO = 32,
  CAP = 64,
  UPPER = 128
export const arm = (side: number) => (side < 0 ? LEFT : RIGHT)
export function breakMask(e: CombatEvent, side: number) {
  if (e.lingering || e.element === 'electric' || e.element === 'ice') return 0
  const weapon = directWeapon(e)
  if (!weapon && !e.edge) return 0
  const loss = weapon ? crownLoss(e) : 0
  if (loss) return loss > .25 ? CAP | UPPER : CAP
  const blade = footprint(e) < 0
  const scatter = weapon === 'shotgun' || weapon === 'sunjaw' || weapon === 'blunderbuss' || weapon === 'saltshot' || weapon === 'cindermaw'
  const close = scatter && ((e.pelletTravel ?? 0) <= 4.5 || (e.grouping ?? 0) >= 3)
  const heavy = weapon === 'machineGun' || close || weapon === 'rocket' || weapon === 'mortar'
  if (!blade && !heavy) return 0
  if (e.zone === 'head' || e.source === 'execution') return HEAD
  if (e.zone === 'arm') return arm(side)
  if (e.zone === 'leg') return side < 0 ? LEG_L : LEG_R
  if (weapon === 'rocket' || weapon === 'mortar' || e.source === 'launch' || e.source === 'air') return TORSO
  return blade ? 0 : arm(side)
}
/** Meshy's quadruped includes toes, dewclaws and toe tips. GLTFLoader strips the
 * period from names such as frontLeg.L_14, retaining the side before the suffix. */
function tag(name: string) {
  const left = /L(?:_\d+)?$/.test(name)
  if (name.startsWith('head')) return HEAD | TORSO
  if (/^(front|clavicle)/.test(name)) return (left ? LEFT : RIGHT) | TORSO
  if (name.startsWith('rear')) return left ? LEG_L : LEG_R
  if (/^(spine_03|chest|neck)/.test(name)) return TORSO
  return 0
}
const dark = new T.Color(0x230914),
  rim = new T.Color(0x9d1c28)
export class HunterDamage {
  readonly root = new T.Group()
  private mesh: T.SkinnedMesh
  private source: Uint16Array
  private live: T.BufferAttribute
  private mask: Uint8Array
  private readonly limbs: T.Bone[][]
  private gone = 0
  private next = 0
  private scratch = new T.Vector3()
  private center = new T.Vector3()
  /** Which corners the current cut has placed already. Most are shared by six triangles. */
  private placed: Uint32Array
  private cuts = 0
  private obj = new T.Object3D()
  private pieces: { mesh: T.Mesh; speed: T.Vector3; spin: T.Vector3; floor: number; age: number }[] = []
  private wounds = new T.InstancedMesh(new T.SphereGeometry(1, 7, 5), new T.MeshBasicMaterial(), 24)
  private scars = Array.from({ length: 12 }, () => ({ vertex: -1, tag: 0, radius: 0, angle: 0, cut: false }))
  private cursor = 0
  constructor(mesh: T.SkinnedMesh) {
    this.mesh = mesh
    const g = mesh.geometry
    const index = g.index!
    this.source = Uint16Array.from(index.array)
    this.mask = new Uint8Array(index.count / 3)
    this.placed = new Uint32Array(g.attributes.position.count)
    const boneTags = mesh.skeleton.bones.map((b) => tag(b.name))
    // The exported left foreleg has a different hierarchy from the right.
    // These are the four stations with matching heights on both detail rigs.
    this.limbs = [
      ['clavicleL','frontUprL','frontHorselinkL','frontFootL'],
      ['frontUprR','frontLwrR','frontHorselinkR','frontFootR'],
      ['rearUprL','rearLwrL','rearHorselinkL','rearFootL'],
      ['rearUprR','rearLwrR','rearHorselinkR','rearFootR'],
    ].map(chain=>chain.map(name=>mesh.skeleton.getBoneByName(name)!))
    const { skinIndex: joints, skinWeight: weights, position } = g.attributes
    for (let i = 0; i < index.count; i += 3) {
      let best = -1
      for (let j = 0; j < 3; j++) {
        const vertex = this.source[i + j]
        for (let k = 0; k < 4; k++) {
          const w = weights.getComponent(vertex, k)
          if (w > best) {
            best = w
            this.mask[i / 3] = boneTags[joints.getComponent(vertex, k)]
          }
        }
      }
    }
    // Subdivide the head mask in bind space. Both detail meshes keep the
    // same proportions even when their vertex counts are different.
    let low = Infinity, high = -Infinity
    for (let i=0; i<this.mask.length; i++) if (this.mask[i] & HEAD) {
      const h = position.getY(this.source[3*i])
      low = Math.min(low,h)
      high = Math.max(high,h)
    }
    for (let i=0; i<this.mask.length; i++) if (this.mask[i] & HEAD) {
      const h = (position.getY(this.source[3*i]) + position.getY(this.source[3*i+1]) + position.getY(this.source[3*i+2])) / 3
      const t = (h-low) / Math.max(.001,high-low)
      if (t > .76) this.mask[i] |= CAP
      else if (t > .56) this.mask[i] |= UPPER
    }
    this.live = index.setUsage(T.DynamicDrawUsage)
    this.wounds.frustumCulled = false
    // The colours belong to the shader, so have them there before the first wound.
    this.wounds.setColorAt(0, dark)
    this.wounds.count = 0
    this.root.add(this.wounds)
    for (let i = 0; i < 2; i++) {
      const geo = new T.BufferGeometry()
      geo.setIndex(new T.BufferAttribute(new Uint16Array(index.count), 1).setUsage(T.DynamicDrawUsage))
      geo.setAttribute(
        'position',
        new T.BufferAttribute(new Float32Array(position.count * 3), 3).setUsage(T.DynamicDrawUsage),
      )
      geo.setAttribute(
        'normal',
        new T.BufferAttribute(new Float32Array(position.count * 3), 3).setUsage(T.DynamicDrawUsage),
      )
      geo.setAttribute('uv', g.attributes.uv)
      const part = new T.Mesh(geo, mesh.material)
      part.frustumCulled = false
      part.visible = false
      part.castShadow = true
      this.pieces.push({ mesh: part, speed: new T.Vector3(), spin: new T.Vector3(), floor: 0, age: 0 })
      this.root.add(part)
    }
  }
  reset() {
    if (this.gone) {
      this.live.set(this.source)
      this.live.needsUpdate = true
      this.mesh.geometry.setDrawRange(0, this.source.length)
    }
    this.gone = this.next = this.cursor = this.wounds.count = 0
    for (const s of this.scars) s.vertex = -1
    for (const part of this.pieces) part.mesh.visible = false
  }
  private vertex(id: number) {
    return this.mesh.getVertexPosition(id, this.scratch).applyMatrix4(this.mesh.matrixWorld)
  }
  // Pin each mark to a sampled skinned vertex instead of a generic ram hitbox.
  mark(e: CombatEvent, exit = false) {
    let x = exit ? e.exitX! : e.x, y = e.z, z = exit ? e.exitY! : e.y
    const right = (e.eccentricity ?? 0) >= 0
    const limb = e.zone === 'arm' || e.zone === 'leg'
    const area = e.zone === 'head' ? HEAD : e.zone === 'arm' ? right ? RIGHT : LEFT :
      e.zone === 'leg' ? right ? LEG_R : LEG_L : 0
    if (limb) {
      // Combat owns side, station and trajectory. Project the chord
      // through that limb instead of through the general body radius.
      const chain = this.limbs[(e.zone==='arm'?0:2)+(right?1:0)]
      const t = Math.max(0, Math.min(3, ((e.limbPoint ?? .5)-.1)*3.75))
      const i = Math.min(2,Math.floor(t)), u = t-i
      const a = chain[i].matrixWorld.elements, b = chain[i+1].matrixWorld.elements
      const r = exit ? .21 : -.21
      x = a[12]+(b[12]-a[12])*u+r*e.dx
      y = a[13]+(b[13]-a[13])*u
      z = a[14]+(b[14]-a[14])*u+r*e.dy
    }
    const scar = this.scars[this.cursor++ % this.scars.length]
    let best = Infinity
    scar.vertex = -1
    const offset = this.cursor - (limb && exit ? 1 : 0)
    let front = -Infinity
    if (limb && exit) {
      const entry = this.scars[(this.cursor-2+this.scars.length)%this.scars.length]
      if (entry.vertex>=0) {
        const p = this.vertex(entry.vertex)
        front = p.x*e.dx+p.z*e.dy+.02
      }
    }
    const stride = limb ? 23 : 43
    for (let i = (offset % 13) * 3; i < this.source.length; i += 3 * stride) {
      const region = this.mask[i / 3]
      if (region & this.gone || (area ? !(region & area) : region !== 0 && region !== TORSO)) continue
      const p = this.vertex(this.source[i])
      if (limb && exit && p.x*e.dx+p.z*e.dy < front) continue
      const cost = (p.x - x) ** 2 + (p.y - y) ** 2 + (p.z - z) ** 2
      if (cost < best) {
        best = cost
        scar.vertex = this.source[i]
        scar.tag = region
      }
    }
    const radius = footprint(e)
    const weapon = directWeapon(e)
    const bore = weapon === 'machineGun' ? .077 : weapon === 'smg' ? .04 : weapon === 'shotgun' ? .065 :
      radius < 0 ? Math.abs(radius) : .03 + 1.1 * radius
    scar.radius = bore * widening(e, exit)
    scar.cut = radius < 0
    scar.angle = Math.atan2(e.dx, e.dy)
  }
  detach(mask: number, dx: number, dz: number, force: number) {
    if (!mask || mask & this.gone || this.next >= 2) return
    const piece = this.pieces[this.next]
    const geo = piece.mesh.geometry,
      pos = geo.attributes.position,
      index = geo.index!
    const all = this.source,
      at = pos.array as Float32Array,
      up = geo.attributes.normal.array as Float32Array,
      order = index.array as Uint16Array
    let moving = 0,
      standing = 0
    const cut = ++this.cuts
    const ctr = this.center.set(0, 0, 0)
    for (let i = 0; i < all.length; i += 3) {
      const region = this.mask[i / 3]
      if (region & this.gone) continue
      if (region & mask) {
        for (let j = 0; j < 3; j++) {
          const id = all[i + j],
            o = id * 3
          if (this.placed[id] !== cut) {
            this.placed[id] = cut
            this.vertex(id).toArray(at, o)
            up[o] = up[o + 1] = up[o + 2] = 0
          }
          ctr.x += at[o]
          ctr.y += at[o + 1]
          ctr.z += at[o + 2]
          order[moving++] = id
        }
      } else for (let j = 0; j < 3; j++) this.live.setX(standing++, all[i + j])
    }
    if (!moving) return
    this.gone |= mask
    this.next++
    this.live.needsUpdate = true
    this.mesh.geometry.setDrawRange(0, standing)
    ctr.divideScalar(moving)
    // Normals of the severed part alone, straight from its triangles.
    for (let i = 0; i < moving; i += 3) {
      const a = order[i] * 3,
        b = order[i + 1] * 3,
        c = order[i + 2] * 3
      const x1 = at[c] - at[b],
        y1 = at[c + 1] - at[b + 1],
        z1 = at[c + 2] - at[b + 2]
      const x2 = at[a] - at[b],
        y2 = at[a + 1] - at[b + 1],
        z2 = at[a + 2] - at[b + 2]
      const nx = y1 * z2 - z1 * y2,
        ny = z1 * x2 - x1 * z2,
        nz = x1 * y2 - y1 * x2
      for (let j = 0; j < 3; j++) {
        const o = j ? (j > 1 ? c : b) : a
        up[o] += nx
        up[o + 1] += ny
        up[o + 2] += nz
      }
    }
    for (let id = 0; id < pos.count; id++) {
      if (this.placed[id] !== cut) continue
      const o = id * 3
      at[o] -= ctr.x
      at[o + 1] -= ctr.y
      at[o + 2] -= ctr.z
      const l = 1 / (Math.hypot(up[o], up[o + 1], up[o + 2]) || 1)
      up[o] *= l
      up[o + 1] *= l
      up[o + 2] *= l
    }
    pos.needsUpdate = geo.attributes.normal.needsUpdate = true
    index.needsUpdate = true
    geo.setDrawRange(0, moving)
    const sign = mask === LEFT || mask === LEG_L ? -1 : 1
    piece.mesh.position.copy(ctr)
    piece.mesh.rotation.set(0, 0, 0)
    piece.speed.set(dx * force + dz * sign * 1.6, mask === TORSO ? 1.8 : 3.3, dz * force - dx * sign * 1.6)
    piece.spin.set(sign * 5, 3.8, sign * 7)
    piece.floor = mask === HEAD ? 0.21 : mask === TORSO ? 0.37 : 0.13
    piece.age = 0
    piece.mesh.visible = true
  }
  update(dt: number, visible: boolean) {
    this.root.visible = visible
    if (!visible) return
    const obj = this.obj,
      marks = this.wounds
    marks.count = 0
    for (const s of this.scars) {
      if (s.vertex < 0 || s.tag & this.gone) continue
      obj.position.copy(this.vertex(s.vertex))
      obj.rotation.set(0, s.angle, s.cut ? 0.42 : 0, 'YXZ')
      obj.scale.set(s.cut ? 0.25 : s.radius, s.cut ? 0.035 : s.radius, s.radius)
      for (let n = 0; n < 2; n++) {
        obj.updateMatrix()
        marks.setMatrixAt(marks.count, obj.matrix)
        marks.setColorAt(marks.count++, n ? dark : rim)
        obj.scale.x *= 0.69
        obj.scale.y *= 0.66
        obj.scale.z *= 1.13
      }
    }
    uploadBatch(marks)
    for (const p of this.pieces) {
      if (!p.mesh.visible) continue
      p.age += dt
      if (p.age > 5.5) {
        p.mesh.visible = false
        continue
      }
      const v = p.speed,
        r = p.mesh.rotation,
        at = p.mesh.position
      v.y -= 16 * dt
      at.addScaledVector(v, dt)
      if (at.y < p.floor) {
        at.y = p.floor
        v.y = v.y < -1.6 ? -v.y * 0.29 : 0
        v.multiplyScalar(Math.exp(-6 * dt))
        p.spin.multiplyScalar(Math.exp(-7 * dt))
      }
      r.x += p.spin.x * dt
      r.y += p.spin.y * dt
      r.z += p.spin.z * dt
      if (p.age > 5) at.y = p.floor - (p.age - 5) * 2
    }
  }
  dispose() {
    this.wounds.geometry.dispose()
    ;(this.wounds.material as T.Material).dispose()
    this.wounds.dispose()
    for (const p of this.pieces) p.mesh.geometry.dispose()
    this.root.clear()
  }
}
