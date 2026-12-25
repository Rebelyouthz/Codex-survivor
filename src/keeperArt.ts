import * as T from 'three'
import type { Keeper } from './keeper.ts'
const sides = [-0.93, 0.93],
  directions = [-1, 1]
const up = new T.Vector3(0, 1, 0)
const amber = 0xffb335,
  white = 0xfff5b5,
  blue = 0x6dfaff,
  red = 0xff5228,
  dark = 0x402125
const bronze = 0xbd8039,
  patina = 0x28555c
// Four styluses and all telegraphs share two persistent batches.
function batch(geometry: T.BufferGeometry, material: T.Material) {
  const mesh = new T.InstancedMesh(geometry, material, 160)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const temp = new T.Object3D(),
    color = new T.Color()
  function line(x: number, y: number, z: number, X: number, Y: number, Z: number, w: number, c: number, depth = w) {
    const len = temp.position.set(X - x, Y - y, Z - z).length()
    if (len < 0.001) return
    temp.quaternion.setFromUnitVectors(up, temp.position.divideScalar(len))
    temp.position.set((x + X) / 2, (y + Y) / 2, (z + Z) / 2)
    temp.scale.set(w, len, depth)
    temp.updateMatrix()
    mesh.setMatrixAt(mesh.count, temp.matrix)
    mesh.setColorAt(mesh.count++, color.setHex(c))
  }
  function strip(x: number, z: number, dx: number, dz: number, width: number, length: number, y: number, c: number) {
    temp.matrix.set(dz * width, 0, dx * length, x, 0, 0.026, 0, y, -dx * width, 0, dz * length, z, 0, 0, 0, 1)
    mesh.setMatrixAt(mesh.count, temp.matrix)
    mesh.setColorAt(mesh.count++, color.setHex(c))
  }
  function finish() {
    for (const attr of [mesh.instanceMatrix, mesh.instanceColor]) {
      if (!attr || !mesh.count) continue
      attr.clearUpdateRanges()
      attr.addUpdateRange(0, attr.itemSize * mesh.count)
      attr.needsUpdate = true
    }
  }
  return { mesh, line, strip, finish }
}
export class KeeperArt {
  readonly root = new T.Group()
  private brass = batch(
    new T.CylinderGeometry(0.28, 0.5, 1, 6),
    new T.MeshStandardMaterial({ roughness: 0.37, metalness: 0.48, flatShading: true }),
  )
  private ink = batch(new T.BoxGeometry(), new T.MeshBasicMaterial({ toneMapped: false, fog: false }))
  constructor() {
    this.root.visible = false
    this.root.add(this.brass.mesh, this.ink.mesh)
  }
  dispose() {
    for (const b of [this.brass, this.ink]) b.mesh.dispose()
  }
  private ring(x: number, z: number, r: number, c: number, n = 16) {
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n,
        b = ((i + 0.94) * Math.PI * 2) / n
      this.ink.line(
        x + Math.cos(a) * r,
        0.095,
        z + Math.sin(a) * r,
        x + Math.cos(b) * r,
        0.095,
        z + Math.sin(b) * r,
        0.058,
        c,
      )
    }
  }
  private lane(k: Keeper, side: number, start: number, end: number, width: number, y: number, c: number) {
    const { x, z } = k.axis,
      ox = k.origin.x + z * side,
      oz = k.origin.z - x * side
    const u = (start + end) / 2
    this.ink.strip(ox + x * u, oz + z * u, x, z, width, end - start, y, c)
  }
  update(k: Keeper, boss: T.Vector3, yaw: number, clock: number) {
    this.root.visible = true
    this.brass.mesh.count = this.ink.mesh.count = 0
    const pen = this.brass.line,
      line = this.ink.line
    const live = k.active,
      armed = k.time >= 0
    const charge = live ? Math.min(1, k.age / k.warning) : 0
    const color = k.phase === 0 ? amber : k.phase === 1 ? blue : red
    const sin = Math.sin(yaw),
      cos = Math.cos(yaw)
    for (let i = 0; i < 4; i++) {
      const s = i % 2 ? 1 : -1,
        l = i < 2 ? 1 : 0
      const x = boss.x + s * cos * 0.88,
        z = boss.z - s * sin * 0.88,
        h = 2.26 + l * 0.55
      const wave = Math.sin(clock * 2.7 + i * 2)
      const reach = 1.42 + 0.2 * wave + 0.34 * charge
      const a = boss.x + cos * s * reach - sin * 0.38,
        b = boss.z - sin * s * reach - cos * 0.38,
        y = h + 0.44 * l + 0.13 * wave
      const tip = i >= 2 && live && k.phase === 1 ? k.pins[i - 2] : undefined
      const tx = tip ? tip.x : a + sin * 0.82 + cos * s * 0.42,
        tz = tip ? tip.z : b + cos * 0.82 - sin * s * 0.42,
        ty = tip ? 0.32 : y - 0.67 + wave * 0.18
      pen(x, h, z, a, y, b, 0.25, patina)
      pen(a, y - 0.21, b, a, y + 0.21, b, 0.51, bronze)
      pen(a, y - 0.075, b, a, y + 0.075, b, 0.55, patina)
      pen(x, h - 0.16, z, x, h + 0.16, z, 0.42, bronze)
      pen(tx, ty - 0.04, tz, tx + (a - tx) * 0.24, ty + (y - ty) * 0.24, tz + (b - tz) * 0.24, 0.31, patina)
      pen(a, y, b, tx, ty, tz, 0.26, bronze)
      line(a, y - 0.055, b, a, y + 0.05, b, 0.46, live ? color : patina)
      line(tx, ty, tz, tx, ty - 0.31, tz, 0.096, live ? white : amber)
    }
    if (live) {
      if (k.phase === 0) {
        for (const s of sides) {
          const from = k.front
          if (from < 22) {
            for (const side of directions) this.lane(k, s + side * 0.85, from, 22, 0.094, 0.083, amber)
            for (let d = Math.ceil(from) + 1; d < 22; d += 2) this.lane(k, s, d, d + 0.48, 0.12, 0.086, white)
          }
          if (armed) {
            for (let j = 0; j < 12; j++) {
              const side = s + (j - 5.5) * 0.141
              const turbulence = Math.sin(j * 2.67 + clock * 11 + s)
              const peak = from + 0.49 + 0.16 * turbulence
              this.lane(k, side, from - 0.72 + 0.18 * turbulence, peak, 0.144, 0.101, 0xea4712)
              this.lane(k, side, from - 0.19 + 0.18 * turbulence, peak, 0.142, 0.135, amber)
              const x = k.origin.x + k.axis.x * peak + k.axis.z * side,
                z = k.origin.z + k.axis.z * peak - k.axis.x * side
              line(
                x,
                0.09,
                z,
                x - k.axis.x * (0.25 + 0.13 * turbulence),
                0.44 + 0.29 * turbulence,
                z - k.axis.z * (0.25 + 0.13 * turbulence),
                0.084,
                j % 3 ? white : amber,
              )
              if (j % 2) line(x, 0.59 + 0.3 * turbulence, z, x, 0.69 + 0.3 * turbulence, z, 0.069, white)
            }
          }
        }
        const { x, z } = k.pins[0]
        this.ring(x, z, 1.16, blue)
        this.ring(x, z, 1.05, blue)
        for (let i = -1; i <= 1; i++) {
          const a = x - k.axis.x * 0.85 + i * k.axis.z * 0.4,
            b = z - k.axis.z * 0.85 - i * k.axis.x * 0.4
          const h = 1.04 - Math.abs(i) * 0.27
          pen(a, 0, b, a, h, b, 0.52, patina)
          pen(a, h - 0.13, b, a, h + 0.03, b, 0.42, bronze)
          line(a, h, b, a, h + 0.06, b, 0.21, blue)
        }
      } else if (k.phase === 1) {
        for (let i = 0; i < 2; i++) this.ring(k.pins[i].x, k.pins[i].z, 1.04, amber)
        for (let i = 0; i < 3; i++) {
          const a = k.path[i],
            b = k.path[i + 1],
            dx = b.x - a.x,
            dz = b.z - a.z
          const length = Math.hypot(dx, dz)
          if (length < 0.01) continue
          const steps = Math.min(12, Math.ceil(length / 0.39))
          for (let j = 0; j < steps; j++) {
            const t = j / steps,
              l = ((j % 2 ? 1 : -1) * 0.11) / length
            const x = a.x + t * dx + l * dz,
              z = a.z + t * dz - l * dx
            line(
              x,
              0.09,
              z,
              x + (dx * 0.22) / length,
              0.09,
              z + (dz * 0.22) / length,
              0.102,
              (i + t) * 0.45 < k.time ? patina : blue,
            )
          }
        }
        this.ring(k.mirror.x, k.mirror.z, 0.98, armed ? red : blue)
      } else {
        const cx = k.origin.x
        if (armed) this.ink.strip(cx, 0, 0, 1, 3.52, 17.2, 0.045, 0x240e18)
        for (const s of directions) {
          const x = cx + s * 1.76
          line(x, 0.08, -8.6, x, 0.08, 8.6, 0.083, armed ? white : red)
          for (let i = -10; i <= 10; i++) {
            const z = i * 0.82
            const edge = x - s * charge * (0.78 + 0.46 * Math.sin(i * 9.04 + s))
            line(x, 0.079, z, edge, 0.079, z + 0.34 * Math.cos(i * 1.7), 0.065, armed ? red : amber)
            line(
              edge,
              0.079,
              z + 0.34 * Math.cos(i * 1.7),
              x - s * charge * 1.76,
              0.079,
              z + 0.12,
              0.062,
              armed ? amber : dark,
            )
          }
        }
        for (let i = 0; i < 2; i++) {
          const { x, z } = k.pins[i]
          this.ring(x, z, 0.65, blue, 10)
          pen(x, 0, z, x, 1.14, z, 0.49, patina)
          pen(x, 0.98, z, x, 1.31, z, 0.57, bronze)
          line(x, 1.31, z, x, 1.66 + 0.11 * Math.sin(clock * 5), z, 0.24, blue)
        }
      }
    }
    this.brass.finish()
    this.ink.finish()
  }
}
