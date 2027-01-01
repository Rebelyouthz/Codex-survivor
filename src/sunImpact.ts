import * as T from 'three'

// One shared ground impression and one instanced gravel draw, capped even in
// the last chamber. Fracture marks outlive their short-lived pressure rings.
function fracture() {
  const image = document.createElement('canvas')
  image.width = image.height = 512
  const c = image.getContext('2d')!
  c.translate(256, 256)
  const shadow = c.createRadialGradient(0, 0, 0, 0, 0, 229)
  shadow.addColorStop(0, '#120d0bec')
  shadow.addColorStop(0.38, '#29170c88')
  shadow.addColorStop(1, '#29170c00')
  c.fillStyle = shadow
  c.fillRect(-256, -256, 512, 512)
  let state = 173
  const rand = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
  function crack(x: number, y: number, a: number, n: number) {
    for (let i = n; i > 0; i--) {
      a += (rand() - 0.5) * 0.8
      const gap = 11 + rand() * 12
      const nx = x + Math.sin(a) * gap,
        ny = y + Math.cos(a) * gap
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(nx, ny)
      c.strokeStyle = '#c7a670aa'
      c.lineWidth = i * 0.68 + 1.6
      c.stroke()
      c.strokeStyle = '#100c08'
      c.lineWidth = i * 0.68
      c.stroke()
      if (i > 4 && rand() < 0.42) crack(nx, ny, a + (rand() > 0.5 ? 1 : -1) * 0.84, Math.floor(i * 0.54))
      x = nx
      y = ny
    }
  }
  for (let i = 0; i < 13; i++) crack(0, 0, i * 0.483, 6 + Math.floor(rand() * 6))
  const map = new T.CanvasTexture(image)
  map.colorSpace = T.SRGBColorSpace
  return map
}
function uploadActive(mesh: T.InstancedMesh, n: number) {
  mesh.count = n
  if (!n) return
  mesh.instanceMatrix.clearUpdateRanges()
  mesh.instanceMatrix.addUpdateRange(0, n * 16)
  mesh.instanceMatrix.needsUpdate = true
}
export class SunImpact {
  readonly root = new T.Group()
  private rock = new T.InstancedMesh(
    new T.DodecahedronGeometry(1),
    new T.MeshStandardMaterial({ color: 0x90684c, roughness: 0.88, flatShading: true }),
    112,
  )
  private block = new T.Object3D()
  private map = fracture()
  private ring = new T.RingGeometry(0.9, 1, 72).rotateX(-Math.PI / 2)
  private plate = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)
  private stamps = Array.from({ length: 14 }, () => ({
    age: 10,
    radius: 1,
    mark: new T.Mesh(this.plate, new T.MeshBasicMaterial({ map: this.map, transparent: true, depthWrite: false })),
    shock: new T.Mesh(
      this.ring,
      new T.MeshBasicMaterial({ color: 0xffcb76, transparent: true, depthWrite: false, blending: T.AdditiveBlending }),
    ),
  }))
  private bits = Array.from({ length: 112 }, () => ({ p: new T.Vector3(), v: new T.Vector3(), r: 0, t: 0 }))
  private next = 0
  private head = 0
  constructor() {
    this.rock.count = 0
    this.rock.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.rock.frustumCulled = false
    this.rock.castShadow = true
    this.root.add(this.rock)
    for (const a of this.stamps) {
      a.mark.visible = a.shock.visible = false
      this.root.add(a.mark, a.shock)
    }
  }
  land(pos: T.Vector3, radius: number, heavy = false) {
    const stamp = this.stamps[this.next++ % this.stamps.length]
    stamp.age = 0
    stamp.radius = radius
    stamp.mark.position.set(pos.x, 0.032, pos.z)
    stamp.mark.rotation.y = this.next * 2.39
    stamp.shock.position.copy(stamp.mark.position)
    stamp.shock.position.y = 0.064
    stamp.mark.scale.setScalar(radius * 1.08)
    for (let i = 0; i < (heavy ? 31 : 14); i++) {
      const fragment = this.bits[this.head++ % this.bits.length]
      const a = this.head * 2.39996
      const force = (heavy ? 1.26 : 1) * (0.9 + (this.head % 7) * 0.51)
      fragment.r = 0.04 + (this.head % 5) * 0.024
      fragment.t = 0.85 + (this.head % 6) * 0.12
      fragment.p.set(pos.x, 0.14, pos.z)
      fragment.v.set(Math.sin(a) * force, 1.56 + (i % 7) * 0.51, Math.cos(a) * force)
    }
  }
  update(dt: number) {
    for (const s of this.stamps) {
      s.age += dt
      s.mark.visible = s.age < 9
      s.shock.visible = s.age < 0.42
      if (!s.mark.visible) continue
      s.mark.material.opacity = Math.min(0.99, 9 - s.age)
      const f = Math.min(1, s.age / 0.42)
      s.shock.material.opacity = 0.85 * (1 - f) ** 2
      s.shock.scale.setScalar(s.radius * (1 - (1 - f) ** 3))
    }
    let n = 0
    for (const f of this.bits) {
      if ((f.t -= dt) <= 0) continue
      f.v.y -= 15 * dt
      f.p.addScaledVector(f.v, dt)
      if (f.p.y < f.r) {
        f.p.y = f.r
        f.v.y *= -0.26
        f.v.x *= 0.76
        f.v.z *= 0.76
      }
      const r = f.r * Math.min(1, f.t * 4)
      const b = this.block
      b.position.copy(f.p)
      b.rotation.set(f.p.x + f.p.y * 3, f.p.z * 4, f.p.y * 2)
      b.scale.set(r * 1.25, r * 0.78, r)
      b.updateMatrix()
      this.rock.setMatrixAt(n++, b.matrix)
    }
    uploadActive(this.rock, n)
  }
  clear() {
    for (const f of this.bits) f.t = 0
    for (const s of this.stamps) s.age = 10
    this.update(0)
  }
  dispose() {
    this.rock.dispose()
  }
}

// Droplets settle into flattened wet marks. Each slot is reused in place.
export class SunSpray {
  readonly mesh = new T.InstancedMesh(
    new T.SphereGeometry(1, 7, 5),
    new T.MeshStandardMaterial({ color: 0x760812, roughness: 0.19 }),
    240,
  )
  private slots = Array.from({ length: 240 }, () => ({ p: new T.Vector3(), v: new T.Vector3(), size: 0, age: 10 }))
  private cursor = 0
  private obj = new T.Object3D()
  constructor() {
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.mesh.frustumCulled = false
    this.mesh.count = 0
  }
  emit(p: T.Vector3, height: number, angle: number, n: number) {
    for (let i = 0; i < n; i++) {
      const j = ++this.cursor,
        s = this.slots[j % this.slots.length],
        a = angle + (i % 2 ? 1 : -1) * (0.18 + (0.65 * (j % 11)) / 11)
      s.age = 0
      s.size = 0.014 + 0.005 * (j % 8)
      s.p.set(p.x, height, p.z)
      s.v.set(Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.56 + (j % 17) * 0.24)
      s.v.y = 0.4 + Math.sin(j * 13) * 2.4
    }
  }
  /** Same droplets and instance budget as a normal burst. Sever sweeps
   * across the cut, Shatter throws most of the discharge past the crown
   * with a short, slower entry spray coming back towards the barrel. */
  finish(p: T.Vector3, height: number, facing: number, bullet: boolean, blood: number) {
    const n = Math.min(110, Math.round(82 * blood))
    for (let i = 0; i < n; i++) {
      const j = ++this.cursor
      const slot = this.slots[j % this.slots.length]
      const fan = 2 * ((j * .618033989) % 1) - 1
      const spin = Math.sin(j * 13.13)
      const entry = bullet && i % 5 === 0
      const a = facing + (bullet
        ? entry ? Math.PI + .64 * fan : .24 * fan
        : (i % 3 === 0 ? 1.17 : -1.32) + .57 * fan)
      const speed = bullet ? entry ? 1.44 + spin : 4.4 + 1.32 * spin : 2.64 + 1.24 * spin
      slot.age = 0
      slot.size = (.018 + .0034 * (j % 7)) * (entry ? .71 : 1)
      slot.p.set(p.x, height, p.z)
      slot.v.set(Math.sin(a) * speed,
        bullet ? .8 + Math.cos(j) * 1.36 : 2.9 + 1.44 * fan, Math.cos(a) * speed)
    }
  }
  update(dt: number) {
    let n = 0
    const o = this.obj
    for (const s of this.slots) {
      if ((s.age += dt) > 9) continue
      o.rotation.set(0, 0, 0)
      if (s.p.y > 0.04) {
        s.v.y -= 12 * dt
        s.p.addScaledVector(s.v, dt)
      }
      if (s.p.y <= 0.04) {
        s.p.y = 0.039
        o.scale.set(2.4, 0.15, 3.8).multiplyScalar(s.size * Math.min(1, 9 - s.age))
        o.rotation.y = Math.atan2(s.v.x, s.v.z)
      } else {
        o.scale.set(0.73, 0.73, 1 + s.v.length() * 0.38).multiplyScalar(s.size)
        o.quaternion.setFromUnitVectors(sprayAxis, sprayDir.copy(s.v).normalize())
      }
      o.position.copy(s.p)
      o.updateMatrix()
      this.mesh.setMatrixAt(n++, o.matrix)
    }
    uploadActive(this.mesh, n)
  }
  clear() {
    this.mesh.count = 0
    for (const s of this.slots) s.age = 10
  }
}
const sprayAxis = new T.Vector3(0, 0, 1),
  sprayDir = new T.Vector3()

// A batch shares the original octahedron. New bursts can outgrow a batch
// without stealing live pellets or cutting short the previous impact.
const BANK = 128
class Spark {
  readonly position = new T.Vector3()
  readonly velocity = new T.Vector3()
  readonly rotation = new T.Quaternion()
  readonly scale = new T.Vector3()
  tint = 0
  life = 0
}
export class SunSparks {
  readonly root = new T.Group()
  private geometry = new T.OctahedronGeometry(0.053)
  private material = new T.MeshBasicMaterial()
  private banks: T.InstancedMesh[] = []
  private slots: Spark[] = []
  private count = 0
  private matrix = new T.Matrix4()
  private color = new T.Color()
  private up = new T.Vector3(0, 1, 0)
  constructor() {
    this.grow()
  }
  private grow() {
    const bank = new T.InstancedMesh(this.geometry, this.material, BANK)
    bank.count = 0
    bank.visible = false
    bank.frustumCulled = false
    bank.setColorAt(0, this.color)
    bank.instanceMatrix.setUsage(T.DynamicDrawUsage)
    bank.instanceColor!.setUsage(T.DynamicDrawUsage)
    this.banks.push(bank)
    this.root.add(bank)
    for (let i = 0; i < BANK; i++) this.slots.push(new Spark())
  }
  emit(tint: number, life: number) {
    if (this.count === this.slots.length) this.grow()
    const slot = this.slots[this.count++]
    slot.life = life
    slot.tint = tint
    slot.scale.setScalar(1)
    slot.velocity.setScalar(0)
    slot.rotation.identity()
    return slot
  }
  trace(from: T.Vector3, to: T.Vector3, width: number, tint: number) {
    const slot = this.emit(tint, 0.068)
    slot.position.lerpVectors(from, to, 0.5)
    slot.rotation.setFromRotationMatrix(this.matrix.lookAt(to, slot.position, this.up))
    slot.scale.set(width, width, from.distanceTo(to) * 9.4)
  }
  step(dt: number) {
    for (let i = this.count - 1; i >= 0; i--) {
      const slot = this.slots[i]
      slot.life -= dt
      if (slot.life <= 0) {
        this.slots[i] = this.slots[--this.count]
        this.slots[this.count] = slot
        continue
      }
      slot.velocity.y -= 11 * dt
      slot.position.addScaledVector(slot.velocity, dt)
    }
  }
  // Several simulation steps can feed one displayed frame.
  present() {
    for (let i = 0; i < this.banks.length; i++) {
      const bank = this.banks[i],
        base = i * BANK,
        n = Math.min(BANK, this.count - base)
      bank.visible = n > 0
      if (!bank.visible) {
        bank.count = 0
        continue
      }
      for (let j = 0; j < n; j++) {
        const s = this.slots[base + j]
        bank.setMatrixAt(j, this.matrix.compose(s.position, s.rotation, s.scale))
        bank.setColorAt(j, this.color.setHex(s.tint))
      }
      uploadActive(bank, n)
      const attr = bank.instanceColor!
      attr.clearUpdateRanges()
      attr.addUpdateRange(0, n * 3)
      attr.needsUpdate = true
    }
  }
  clear() {
    this.count = 0
    this.present()
  }
  dispose() {
    this.root.removeFromParent()
    for (const bank of this.banks) bank.dispose()
    this.geometry.dispose()
    this.material.dispose()
  }
}
