import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { ArsenalView } from './arsenalView.ts'
import { Batch, EMBER, GOLD, paint, RIME } from './spoilsView.ts'
import {
  CRASH_FIRST, CRASH_GAP, CRASH_STRIDE, PULSE_GAP, rayAngle, RETURN_VENT, rockAngle, type TerrainCast,
} from './terrainPowers.ts'

const LEAF = new THREE.Color(0.35, 0.9, 0.07)
const VENOM = new THREE.Color(0.42, 0.95, 0.08)
const STEAM = new THREE.Color(0.98, 0.81, 0.69)
const fade = (v: number) => Math.min(1, Math.max(0, v))

/** Curved canes with lighter thorns along their outer edge. */
function briar() {
  const stalk = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.07, 0), new THREE.Vector3(0.14, 0.41, 0.08),
    new THREE.Vector3(0.09, 0.78, 0.19), new THREE.Vector3(-0.15, 1, 0.16),
  ])
  return mergeGeometries([
    paint(new THREE.TubeGeometry(stalk, 6, 0.066, 5), '#485329', 0.12),
    paint(new THREE.ConeGeometry(0.075, 0.4, 5).rotateZ(2.07).translate(-0.31, 0.93, 0.16), '#d6c985', 0.72),
    paint(new THREE.ConeGeometry(0.08, 0.45, 5).rotateZ(-1.07).translate(0.29, 0.65, 0.15), '#cac379', 0.44),
    paint(new THREE.OctahedronGeometry(0.12).scale(1.7, 0.55, 1).rotateZ(-0.48).translate(-0.06, 0.46, 0), '#63802f', 0.26),
  ])!
}

function glacier() {
  const rock = new THREE.IcosahedronGeometry(1, 1)
  const pos = rock.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
    const r = 0.95 + 0.13 * Math.sin(6 * x + 7 * y + 3 * z)
    pos.setXYZ(i, x * r, y * r * 0.9, z * r)
  }
  return paint(rock, (x, y, z) => y > 0.42 ? '#c1e6f4' : Math.abs(x - z) < 0.18 ? '#a7eaff' : '#2c678d', 0.2)
}

/** Reuse the shelf's material and glowing inlaid circles. No texture loads, particle emitters
 * or per-cast meshes; simulation ticks drive the whole picture, including impact and recovery. */
export class TerrainPowerView {
  readonly root = new THREE.Group()
  private readonly briar: Batch
  private readonly rock: Batch
  private readonly bead: Batch
  private readonly shard: Batch
  private readonly batches: Batch[]
  private readonly matrix = new THREE.Matrix4()
  private readonly at = new THREE.Vector3()
  private readonly size = new THREE.Vector3()
  private readonly turn = new THREE.Quaternion()
  private readonly euler = new THREE.Euler()
  private readonly shelf: ArsenalView

  constructor(solid: THREE.Material, shelf: ArsenalView) {
    this.shelf = shelf
    this.briar = new Batch('Thornwake', briar(), solid, 96, false)
    this.rock = new Batch('Glacier Run', glacier(), solid, 12, false)
    this.bead = new Batch('Fen bubbles & steam', paint(new THREE.IcosahedronGeometry(1), '#333a31', 1), solid, 100, false)
    this.shard = new Batch('Light & ice', paint(new THREE.OctahedronGeometry(1), '#655a47', 1), solid, 112, false)
    this.batches = [this.briar, this.rock, this.bead, this.shard]
    for (const b of this.batches) this.root.add(b.mesh)
    this.root.visible = false
  }

  private pose(x: number, y: number, z: number, width: number, height: number, yaw = 0, roll = 0) {
    this.turn.setFromEuler(this.euler.set(0, yaw, roll, 'YXZ'))
    return this.matrix.compose(this.at.set(x, z, y), this.turn, this.size.set(width, height, width))
  }

  field(casts: readonly TerrainCast[], tick: number) {
    this.root.visible = !!casts.length
    if (!casts.length) return
    for (const b of this.batches) b.mesh.count = 0
    for (const c of casts) {
      const t = tick - c.at, p = c.p
      const light = fade((p.duration + 18 - t) / 18)
      switch (p.id) {
        case 'bramble': this.hedge(c, t, light); break
        case 'avalanche': this.cascade(c, t); break
        case 'mire': this.bog(c, t, light); break
        case 'geyser':
          this.vent(c, t)
          if (p.form && t > RETURN_VENT - 12) this.vent(c, t - RETURN_VENT)
          break
        case 'sundial': this.beam(c, t, light); break
      }
    }
    for (const b of this.batches) {
      b.mesh.visible = !!b.mesh.count
      b.finish()
    }
  }

  private hedge({ x, y, p, aim }: TerrainCast, t: number, light: number) {
    const n = Math.min(20, Math.ceil(p.radius / 0.41))
    for (let row = 0; row <= Number(p.form); row++) {
      const a = aim + (row ? 0 : Math.PI / 2)
      const dx = Math.cos(a), dy = Math.sin(a)
      for (let i = -n; i <= n; i++) {
        const rise = fade((t + 10 - 6 * Math.abs(i / n)) / 9) * light
        if (!rise) continue
        const reach = p.radius * i / n, off = 0.23 * Math.sin(12 + i * 2.6)
        const height = rise * (0.95 + 0.19 * Math.cos(2.2 * i + t * 0.07))
        this.briar.add(this.pose(x + dx * reach - dy * off, y + dy * reach + dx * off, 0,
          0.95, height, i * 2.4 - a, 0.28 * Math.sin(t * 0.09 + i)), p.paired ? RIME : LEAF, light)
      }
    }
  }

  private cascade(c: TerrainCast, t: number) {
    const p = c.p, lanes = p.form ? 1 : 0
    for (let lane = -lanes; lane <= lanes; lane++) {
      const a = rockAngle(c, lane)
      const dx = Math.cos(a), dy = Math.sin(a)
      for (let i = 0; i < p.count; i++) {
        const elapsed = t - i * CRASH_GAP
        if (elapsed < -10 || elapsed > 16) continue
        const d = CRASH_FIRST + i * CRASH_STRIDE
        const x = c.x + d * dx, y = c.y + d * dy
        if (elapsed <= 1) {
          const h = Math.max(0, -elapsed / 10)
          const r = p.radius * 0.47 * (1 - 0.47 * h)
          this.rock.add(this.pose(x - dx * h, y - dy * h, r + 4.2 * h * (2 - h), r, r,
            -a, h * 2.2 + i), RIME, 1 - h)
          this.shelf.ring(x, y, p.radius, RIME, 0.62 - 0.54 * h)
        } else {
          const u = elapsed / 17
          this.shelf.ring(x, y, p.radius * u, RIME, (1 - u) * 1.6)
          for (let j = 0; j < 8; j++) {
            const b = j * Math.PI / 4 + i
            this.shard.add(this.pose(x + p.radius * u * Math.cos(b), y + p.radius * u * Math.sin(b),
              0.09 + 2.8 * u * (1 - u), 0.1 * (1 - u), 0.46 * (1 - u), -b, -u * 1.3), RIME, 1 - u)
          }
        }
      }
    }
  }

  private bog({ x, y, p }: TerrainCast, t: number, light: number) {
    const u = Math.max(0, t % PULSE_GAP) / PULSE_GAP
    const radius = p.radius * fade((t + p.delay + 1) / p.delay)
    this.shelf.ring(x, y, radius, VENOM, 0.68 * light)
    this.shelf.ring(x, y, radius * (p.form ? 1 - u : u), VENOM, (1 - u) * light)
    for (let i = 0; i < 21; i++) {
      const size = 0.055 + 0.11 * Math.sin((i + t * 0.05) ** 2 / (i + 1)) ** 2
      const a = i * 2.4 + (p.form ? 0.019 : 0.004) * t
      const r = radius * Math.sqrt((i + 1) / 22) * (p.form ? 1 - u * 0.25 : 1)
      const h = 0.095 + 0.35 * (1 - u) * Math.sin(i + u * 3.14) ** 2
      this.bead.add(this.pose(x + r * Math.cos(a), y + r * Math.sin(a), h, size * light, size * light, a),
        VENOM, (i % 3 ? 0.23 : 0.65) * light)
    }
  }

  private vent({ x, y, p }: TerrainCast, t: number) {
    if (t >= 18) return
    const u = Math.max(0, t / 18), glow = t < 0 ? 0.32 + 0.35 * fade((t + 12) / 12) : 1 - u
    this.shelf.ring(x, y, p.radius, EMBER, glow)
    if (p.technique) this.shelf.ring(x, y, p.radius * 0.5, GOLD, glow)
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4
      const r = p.radius * (0.12 + (i % 5) * 0.12 + u * 0.36)
      const h = t < 0 ? 0.13 + 0.06 * Math.sin(i + t) : (1 - (1 - u) ** 3) * (1.4 + i % 4)
      const px = x + r * Math.cos(a), py = y + r * Math.sin(a)
      const width = (0.06 + 0.24 * u) * (1 - u)
      this.bead.add(this.pose(px, py, h, width, width * 1.5, a), t < 0 ? EMBER : STEAM, glow)
      if (t >= 0) this.shard.add(this.pose(px, py, h * 0.5, 0.078 * glow, 0.25 + 0.5 * h * glow, -a, -0.21), EMBER, glow * 2)
    }
  }

  private beam(c: TerrainCast, t: number, light: number) {
    const { p, x, y } = c
    const angle = rayAngle(c, Math.min(p.duration - 1, Math.max(0, t)))
    const reach = p.radius * fade((t + p.delay + 1) / p.delay)
    const dx = Math.cos(angle) * reach, dy = Math.sin(angle) * reach
    this.shelf.ring(x, y, 0.62, GOLD, light)
    this.shard.add(this.pose(x + dx / 2, y + dy / 2, 0.5, p.width * light * 0.6,
      reach / 2, -angle, -Math.PI / 2), GOLD, 2 * light)
    this.shard.add(this.pose(x + dx, y + dy, 2.9, 0.065 * light, 3), GOLD, 1.2 * light)
    for (let i = 0; i < 7; i++) {
      const a = t * 0.08 + i * Math.PI / 7
      this.shard.add(this.pose(x + dx, y + dy, 0.55, 0.084 * light, (i % 2 ? 0.59 : 0.85) * light,
        a, Math.PI / 2), GOLD, 2 * light)
    }
  }

  dispose() {
    for (const b of this.batches) {
      b.mesh.geometry.dispose()
      b.mesh.dispose()
    }
  }
}
