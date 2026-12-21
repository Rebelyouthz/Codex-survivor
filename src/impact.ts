import { KNOT_TIP, curve } from './redKnot.ts'
import * as THREE from 'three'

// Shared by the hand prop and every flying disc. Six swept rays surround a
// raised, faceted hub, all in one vertex-coloured draw.
export function sunDiscGeometry() {
  const positions: number[] = []
  const colors: number[] = []
  const paint = new THREE.Color()
  type Point = [number, number, number]
  const point = (r: number, a: number, h = 0): Point => [Math.sin(a) * r, h, Math.cos(a) * r]
  const face = (a: Point, b: Point, c: Point, color: number) => {
    positions.push(...a, ...b, ...c)
    paint.setHex(color)
    for (let i = 0; i < 3; i++) colors.push(paint.r, paint.g, paint.b)
  }
  const step = Math.PI / 3
  for (let i = 0; i < 6; i++) {
    const a = i * step
    const heel = point(0.57, a)
    const tip = point(1, a + 0.77)
    const edge = point(0.86, a + 0.12)
    const notch = point(0.67, a + 0.53)
    const ridge = point(0.77, a + 0.24, 0.09)
    face(heel, edge, ridge, 0xff9a22)
    face(edge, tip, ridge, 0xffef86)
    face(tip, notch, ridge, 0xff6a13)
    face(heel, ridge, notch, 0xac341e)
    face(point(0.18, a), heel, point(0.32, a + 0.53), 0xff6b23)
    for (let j = 0; j < 4; j++) {
      const start = a + (j * step) / 4
      const end = start + step / 4
      const inner = point(0.47, start, 0.03)
      const outer = point(0.64, start)
      const next = point(0.64, end)
      face(inner, outer, next, 0xff832a)
      face(inner, next, point(0.47, end, 0.03), 0xffdf67)
      face(point(0, 0, 0.2), point(0.27, start), point(0.27, end), i % 2 ? 0xffe569 : 0xffffe2)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return geometry
}

// A thin leading edge with a translucent inner trail. Local +Z is the actor's forward axis.
export function crescentGeometry() {
  const geometry = new THREE.BufferGeometry()
  const positions: number[] = []
  const colors: number[] = []
  const indices: number[] = []
  for (let i = 0; i <= 36; i++) {
    const t = i / 36
    const a = (t - 0.5) * 2.8
    const taper = Math.sin(t * Math.PI) ** 0.7
    for (const [inset, light] of [
      [0.185, 0],
      [0.03, 0.48],
      [0.016, 1],
      [0, 0.9],
    ]) {
      const radius = 1 - inset * taper
      positions.push(Math.sin(a) * radius, 0, Math.cos(a) * radius)
      colors.push(light * taper, light * taper, light * taper)
    }
    if (!i) continue
    for (let j = 0; j < 3; j++) {
      const k = (i - 1) * 4 + j
      indices.push(k, k + 1, k + 4, k + 1, k + 5, k + 4)
    }
  }
  geometry.setIndex(indices)
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return geometry
}

export function stainGeometry() {
  const shape = new THREE.Shape()
  const radii = [0.66, 0.82, 0.64, 0.79, 0.71, 0.99, 0.69, 0.71, 0.52, 0.88, 0.72, 0.86, 0.57, 0.95, 0.63, 0.8]
  radii.forEach((radius, i) => {
    const angle = (i / radii.length) * Math.PI * 2
    const x = Math.cos(angle) * radius,
      y = Math.sin(angle) * radius
    if (!i) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  })
  shape.closePath()
  return new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2)
}

const SAMPLES = 16
const TAIL_SECONDS = 0.112

// World-space samples stay behind the blade when Liv changes direction or dashes mid-swing.
export class BladeTrail {
  private readonly positions = new THREE.BufferAttribute(new Float32Array(SAMPLES * 6), 3).setUsage(
    THREE.DynamicDrawUsage,
  )
  private readonly colors = new THREE.BufferAttribute(new Float32Array(SAMPLES * 6), 3).setUsage(THREE.DynamicDrawUsage)
  private readonly age = new Float32Array(SAMPLES)
  private count = 0
  private readonly point = new THREE.Vector3()
  readonly mesh = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshBasicMaterial({
      color: 0xbbffee,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      // Additive and order independent: one pass, not Three's back-then-front pair.
      forceSinglePass: true,
    }),
  )

  constructor() {
    this.mesh.name = 'Liv · blade trail'
    this.mesh.frustumCulled = false
    this.mesh.visible = false
    this.mesh.renderOrder = 2
    const geometry = this.mesh.geometry
    geometry.setAttribute('position', this.positions)
    geometry.setAttribute('color', this.colors)
    const indices = []
    for (let k = 0; k < (SAMPLES - 1) * 2; k += 2) indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
    geometry.setIndex(indices)
  }

  update(anchor: THREE.Object3D, dt: number, swinging: boolean) {
    if (dt <= 0) return
    for (let i = 0; i < this.count; i++) this.age[i] += dt
    while (this.count > 0 && this.age[this.count - 1] > TAIL_SECONDS) this.count--
    if (swinging) {
      this.count = Math.min(SAMPLES, this.count + 1)
      this.positions.array.copyWithin(6, 0, this.count * 6 - 6)
      this.age.copyWithin(1, 0, this.count - 1)
      this.age[0] = 0
      anchor.updateWorldMatrix(true, false)
      for (let i = 0; i < 2; i++) {
        const point = this.point.set(i ? curve(1) + 0.022 : 0, 0, i ? KNOT_TIP : 0.39).applyMatrix4(anchor.matrixWorld)
        this.positions.setXYZ(i, point.x, point.y, point.z)
      }
      this.positions.needsUpdate = true
    }
    this.mesh.visible = this.count > 1
    if (!this.mesh.visible) return
    for (let i = 0; i < this.count; i++) {
      const weight = (1 - this.age[i] / TAIL_SECONDS) ** 1.4
      this.colors.setXYZ(i * 2, 0, 0, 0)
      this.colors.setXYZ(i * 2 + 1, weight, weight, weight)
    }
    this.colors.needsUpdate = true
    this.mesh.geometry.setDrawRange(0, (this.count - 1) * 6)
  }

  clear(color?: THREE.Color) {
    if (color) this.mesh.material.color.copy(color)
    this.count = 0
    this.mesh.visible = false
  }

  dispose() {
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
  }
}
