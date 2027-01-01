import { PointLight, BufferGeometry, Float32BufferAttribute, type Color } from 'three'
import type { Projectile } from './combat.ts'

function powerFor(p: Projectile) {
  if (!p.friendly) return p.element === 'physical' ? 0 : 2.6
  const id = p.weapon
  if (id === 'rocket') return 14
  if (id === 'sun') return 10
  if (id === 'storm' || id === 'prism') return 8.5
  if (id === 'frost' || p.element !== 'physical') return 6.5
  // Plain shafts pick up light from their surroundings. An enchanted or
  // primed tip and one tracer in each group of three remain luminous.
  if (id === 'longbow' || id === 'crossbow' || id === 'harpoon') return p.primed ? 2.4 : 0
  if (id === 'machineGun') return p.id % 3 === 0 ? 3.4 : 1.05
  if (id === 'rifle') return 3
  if (id === 'shotgun' || id === 'sunjaw' || id === 'blunderbuss' || id === 'saltshot') return p.id % 3 === 0 ? 1.45 : .62
  return id === 'smg' ? 1.2 : 1.9
}

// One moving practical light for the whole volley. The flash/explosion light can
// fade at its origin while this one travels. Keep both in the scene even at zero
// intensity, so firing never triggers shader compilation or a cubemap pass.
export class ShotLight {
  readonly lamp = new PointLight(0xffaf52, 0, 4)
  private lastId = -1
  private lastBorn = -1
  private incumbentId = -1
  private incumbentBorn = -1
  private px = 0
  private py = 0
  private score = 0

  clear() {
    this.lastId = this.lastBorn = -1
    this.lamp.intensity = this.score = 0
  }

  begin(x: number, y: number, dt: number) {
    this.incumbentId = this.lastId
    this.incumbentBorn = this.lastBorn
    this.px = x
    this.py = y
    this.score = 0
    this.lamp.intensity *= Math.exp(-dt * 23)
    if (this.lamp.intensity < 0.015) this.clear()
  }

  track(p: Projectile, tint: Color, x: number, y: number, height: number) {
    const d2 = (x - this.px) ** 2 + (y - this.py) ** 2
    if (d2 >= 196) return
    const power = powerFor(p)
    if (!power) return
    // Prefer a bright nearby travelling light to a stream of distant pellets.
    // Don't switch between pellets of a single volley on successive frames.
    const incumbent = p.id === this.incumbentId && p.bornTick === this.incumbentBorn
    const energy = power * (p.primed ? 1.32 : 1) * (1 - d2 / 196)
    const priority = (energy * (incumbent ? 1.45 : 1)) / (1 + 0.024 * d2)
    if (priority <= this.score) return
    this.score = priority
    this.lastId = p.id
    this.lastBorn = p.bornTick
    this.lamp.position.set(x, Math.max(0.58, height), y)
    this.lamp.color.copy(tint)
    this.lamp.distance = power >= 8 ? 5.4 : power >= 3 ? 4.1 : 3.1
    this.lamp.intensity = energy
  }
}

// Crossed, alpha-feathered lobes. The shared mesh stays visible both end-on and
// from above. Its narrow central jets point along the positive barrel axis.
export function lightBloom(jet: boolean) {
  const positions: number[] = [],
    colors: number[] = [],
    faces: number[] = []
  const vertex = (x: number, y: number, z: number, a: number) => {
    positions.push(x, y, z)
    colors.push(1, 1, 1, a)
  }
  const segments = jet ? 20 : 12
  for (let side = 0; side < 3; side++) {
    const center = positions.length / 3,
      rotation = (side * Math.PI) / 3
    vertex(0, 0, jet ? 0.105 : 0, jet ? 0.86 : 0.8)
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2
      const spike = jet && i % 2 === 0
      const width = Math.sin(a) * (jet ? (spike ? 0.57 : 0.22) : 0.88)
      const x = width * Math.cos(rotation),
        y = width * Math.sin(rotation)
      const z = Math.cos(a) * (jet ? (Math.cos(a) < 0 ? 0.21 : spike ? 0.76 : 0.41) : 0.88)
      vertex(x * 0.24, y * 0.24, z * 0.24 + (jet ? 0.105 : 0), jet ? 0.42 : 0.43)
      vertex(x, y, z + (jet ? 0.11 : 0), 0)
      const r = center + 1 + i * 2,
        n = center + 1 + ((i + 1) % segments) * 2
      faces.push(center, r, n, r, r + 1, n, n, r + 1, n + 1)
    }
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 4))
  geo.setIndex(faces)
  return geo
}
