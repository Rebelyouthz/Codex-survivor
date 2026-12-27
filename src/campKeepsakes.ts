import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { BRIDGES, MILL } from './campLayout.ts'
import { cutAway } from './visibility.ts'

// The pine just beyond the watermill is also one of the fixed trees in the supply field.
export const letterPine = [9.3, -11.1] as const
const brass = 0xffc15e, edge = 0xffe6a8, ink = 0x213130, wood = 0x764125

// All pieces of one prop share a single indexed draw, even the engraving.
// No canvas or fonts to load on return to camp.
class Inlay {
  private parts: T.BufferGeometry[] = []
  add(g: T.BufferGeometry, color: number, x: number, y: number, z: number) {
    const n = g.attributes.position.count
    const rgb = new Float32Array(n * 3)
    const tint = new T.Color(color)
    for (let i = 0; i < n; i++) tint.toArray(rgb, i * 3)
    g.setAttribute('color', new T.BufferAttribute(rgb, 3))
    this.parts.push(g.translate(x, y, z))
  }
  box(color: number, w: number, h: number, d: number, x: number, y: number, z: number, yaw = 0) {
    this.add(new T.BoxGeometry(w, h, d).rotateY(yaw), color, x, y, z)
  }
  finish(name: string, metalness: number) {
    const geometry = mergeGeometries(this.parts)
    for (const part of this.parts) part.dispose()
    geometry.deleteAttribute('uv')
    const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({ vertexColors: true, metalness, roughness: 0.52 }))
    mesh.name = name
    mesh.receiveShadow = true
    return mesh
  }
}

// Chiselled strokes in local bridge axes, independent of fonts or screen orientation.
// Each pair denotes two endpoints on a three-by-five grid.
const alphabet: Record<string, number[][]> = {
  Y: [[0, 7], [2, 7], [7, 13]], R: [[0, 12], [0, 2], [2, 8], [6, 8], [7, 14]],
  I: [[0, 2], [1, 13], [12, 14]], N: [[0, 12], [0, 14], [2, 14]],
  E: [[0, 12], [0, 2], [6, 7], [12, 14]], Z: [[0, 2], [2, 12], [12, 14]],
  L: [[0, 12], [12, 14]], V: [[0, 13], [13, 2]],
  S: [[0, 2], [0, 6], [6, 8], [8, 14], [12, 14]], A: [[12, 1], [1, 14], [6.45, 7.55]],
  M: [[0, 12], [0, 7], [7, 2], [2, 14]], D: [[0, 12], [0, 1], [1, 5], [5, 11], [11, 13], [12, 13]],
}

function nameplates(nadir: boolean) {
  const p = new Inlay()
  const names = ['YR', 'INEZ', 'LIV', 'SERA', 'ALMA', nadir ? 'NADIR' : '']
  for (const [i, name] of names.entries()) {
    const z = (i - 2.5) * 0.33
    p.box(0x673923, 1.04, 0.022, 0.276, 0, 0.095, z)
    p.box(brass, 1, 0.014, 0.251, 0, 0.113, z)
    p.box(ink, 0.808, 0.006, 0.196, 0, 0.123, z)
    for (const side of [-1, 1]) {
      p.box(0x7d4425, 0.054, 0.01, 0.054, side * 0.451, 0.123, z, Math.PI / 4)
      p.add(new T.CylinderGeometry(0.019, 0.024, 0.012, 8), edge, side * 0.451, 0.132, z)
    }
    for (let c = 0; c < name.length; c++) {
      const center = (c - (name.length - 1) / 2) * 0.15
      for (const [a, b] of alphabet[name[c]]) {
        const ax = ((a % 3) - 1) * 0.042, az = (Math.floor(a / 3) - 2) * 0.032
        const bx = ((b % 3) - 1) * 0.042, bz = (Math.floor(b / 3) - 2) * 0.032
        const stroke = new T.PlaneGeometry(Math.hypot(ax - bx, az - bz) + 0.016, 0.019)
        stroke.rotateX(-Math.PI / 2).rotateY(Math.atan2(az - bz, bx - ax))
        p.add(stroke, edge, center + (ax + bx) / 2, 0.13, z + (az + bz) / 2)
      }
    }
  }
  const mesh = p.finish('Brass names', 0.32)
  mesh.position.set(BRIDGES[0], 0, MILL.z)
  return mesh
}

function letterBox(count: number) {
  const p = new Inlay()
  // Weathered post, bolted shelf, red enamel letter box and raised flag.
  p.box(wood, 0.16, 0.98, 0.16, 0, 0.47, 0)
  p.box(ink, 0.2, 0.18, 0.2, 0, 0.12, 0)
  p.box(wood, 1.02, 0.08, 0.75, 0, 0.96, 0.15)
  p.box(brass, 1.03, 0.035, 0.014, 0, 0.954, 0.527)
  p.box(0x971f1c, 0.76, 0.52, 0.4, 0, 1.26, 0)
  p.box(0xe83e2a, 0.7, 0.43, 0.023, 0, 1.26, 0.21)
  p.box(ink, 0.56, 0.105, 0.023, 0, 1.35, 0.226)
  p.box(brass, 0.63, 0.035, 0.062, 0, 1.415, 0.232)
  p.box(brass, 0.062, 0.044, 0.562, 0, 1.691, 0)
  for (const s of [-1, 1]) {
    const pitch = -s * 0.39
    p.add(new T.BoxGeometry(0.5, 0.056, 0.54).rotateZ(pitch), 0x97322a, s * 0.218, 1.59, 0)
    for (const z of [-0.226, 0.226]) {
      p.add(new T.BoxGeometry(0.48, 0.012, 0.036).rotateZ(pitch), 0x7d3523, s * 0.218, 1.624, z)
      for (const x of [0.087, 0.393])
        p.add(new T.CylinderGeometry(0.013, 0.019, 0.019, 8).rotateZ(pitch), brass, s * x, 1.728 - 0.411 * x, z)
    }
    p.add(new T.BoxGeometry(0.5, 0.045, 0.024).rotateZ(pitch), brass, s * 0.218, 1.59, 0.273)
  }
  p.box(brass, 0.035, 0.64, 0.035, 0.49, 1.48, 0)
  p.box(0xff4630, 0.224, 0.15, 0.045, 0.593, 1.727, 0)
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * 0.104
    const z = 0.31 + i * 0.012
    p.add(new T.BoxGeometry(0.195, 0.012, 0.2).rotateX(0.39), i % 2 ? edge : 0xfffaeb, x, 1.329 - i * 0.009, z)
    p.add(new T.CylinderGeometry(0.029, 0.029, 0.008, 10).rotateX(0.39), 0xaf1719, x - 0.039, 1.316 - i * 0.009, z + 0.06)
  }
  // Opposite handles, a missing chip in the second rim, tea beneath it.
  for (const s of [-1, 1]) {
    const x = s * 0.262
    const color = s < 0 ? 0x6bb2b4 : 0xfff0ce
    p.add(new T.CylinderGeometry(0.102, 0.083, 0.155, 16), color, x, 1.078, 0.385)
    p.add(new T.CylinderGeometry(0.087, 0.087, 0.006, 16), 0x733018, x, 1.156, 0.385)
    p.add(new T.TorusGeometry(0.098, 0.009, 5, 20, s < 0 ? Math.PI * 2 : 5.94).rotateX(-Math.PI / 2), brass, x, 1.159, 0.385)
    p.add(new T.TorusGeometry(0.048, 0.012, 5, 12), color, x + s * 0.116, 1.092, 0.385)
  }
  const mesh = p.finish('Unsent letters', 0.07)
  mesh.position.set(letterPine[0] - 0.94, 0, letterPine[1] + 1.32)
  mesh.rotation.y = -0.5
  mesh.castShadow = true
  cutAway(mesh.material)
  return mesh
}

export function campKeepsake(page: 'names' | 'map', nadir: boolean, letters: number) {
  return page === 'names' ? nameplates(nadir) : letterBox(Math.max(0, Math.min(4, letters)))
}
