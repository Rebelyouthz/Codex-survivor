import * as T from 'three'
import { cutAway } from './visibility.ts'

const cube = new T.BoxGeometry()

// Bake the small fittings directly into a single indexed surface and a
// separate unlit batch for the coals and glass. No per-piece scene nodes.
export class Surface {
  private positions: number[] = []
  private normals: number[] = []
  private colors: number[] = []
  private indices: number[] = []
  private matrix = new T.Matrix4()
  private rotation = new T.Euler()
  private normal = new T.Matrix3()
  private p = new T.Vector3()
  private color = new T.Color()

  piece(shape: T.BufferGeometry, color: number, x: number, y: number, z: number,
    w: number, h: number, d: number, rx = 0, rz = 0, ry = 0) {
    const { position, normal } = shape.attributes
    const base = this.positions.length / 3
    this.matrix.makeRotationFromEuler(this.rotation.set(rx, ry, rz, 'YXZ')).scale(this.p.set(w, h, d)).setPosition(x, y, z)
    this.normal.getNormalMatrix(this.matrix)
    const { p } = this
    const { r, g, b } = this.color.setHex(color)
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(this.matrix)
      this.positions.push(p.x, p.y, p.z)
      const light = 1 + .21 * position.getY(i)
      this.colors.push(r * light, g * light, b * light)
      p.fromBufferAttribute(normal, i).applyNormalMatrix(this.normal)
      this.normals.push(p.x, p.y, p.z)
    }
    const index = shape.index
    if (index) {
      for (let i = 0; i < index.count; i++) this.indices.push(base + index.getX(i))
    } else for (let i = 0; i < position.count; i++) this.indices.push(base + i)
  }

  box(color: number, x: number, y: number, z: number, w: number, h: number, d: number, rx = 0, rz = 0, ry = 0) {
    this.piece(cube, color, x, y, z, w, h, d, rx, rz, ry)
  }

  geometry() {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    geometry.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    geometry.setIndex(this.indices)
    return geometry
  }

  attach(group: T.Group, glow = false) {
    if (!this.indices.length) return
    const geometry = this.geometry()
    const material = glow ? new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) :
      new T.MeshStandardMaterial({ vertexColors: true, metalness: .12, roughness: .71 })
    cutAway(material)
    const mesh = new T.Mesh(geometry, material)
    mesh.receiveShadow = mesh.castShadow = !glow
    group.add(mesh)
  }
}
