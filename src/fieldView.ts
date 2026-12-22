import { blessings } from './urns.ts'
import type { CombatSim } from './combat.ts'
import { timberAngle } from './timber'
import { cutAway, sight } from './visibility.ts'
import * as THREE from 'three'
import { deposits, FieldWork, isResource, type FieldNode } from './field'
import { BUILDINGS, type Building, type Progression } from './progression'
import { lootIcon } from './rewards'

function batch(geometry: THREE.BufferGeometry, lit = true) {
  const mesh = new THREE.InstancedMesh(
    geometry,
    lit
      ? new THREE.MeshStandardMaterial({ roughness: 0.88, flatShading: true })
      : new THREE.MeshBasicMaterial({ toneMapped: false }),
    320,
  )
  mesh.count = 0
  mesh.castShadow = lit
  mesh.receiveShadow = lit
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  // Colour exists from the first frame so the shadow pass never sees the
  // batch change shader layout.
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(320 * 3).fill(1), 3).setUsage(
    THREE.DynamicDrawUsage,
  )
  return mesh
}

const LEAF_TINTS = [0x234936, 0x326147, 0x477854, 0x5c9361]

/** Last values written to a label, so unchanged frames touch no DOM. */
type Tag = { el: HTMLElement; hidden: boolean; x: number; y: number; near: boolean; built: boolean }

export class FieldView {
  private pots = batch(
    new THREE.LatheGeometry(
      [
        [0.05, 0],
        [0.2, 0],
        [0.24, 0.08],
        [0.19, 0.16],
        [0.34, 0.42],
        [0.36, 0.63],
        [0.23, 0.82],
        [0.18, 0.84],
        [0.18, 0.92],
        [0.24, 0.95],
        [0.24, 1],
        [0.16, 1],
        [0.12, 0.82],
        [0.01, 0.7],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      10,
    ),
  )
  private trunk = batch(new THREE.CylinderGeometry(0.13, 0.21, 1, 7))
  private leaves = batch(new THREE.ConeGeometry(1, 1, 9))
  private rock = batch(new THREE.DodecahedronGeometry(1, 0))
  private box = batch(new THREE.BoxGeometry())
  private chip = batch(new THREE.OctahedronGeometry(), false)
  private rings = batch(new THREE.RingGeometry(0.93, 1, 40).rotateX(-Math.PI / 2), false)
  private parts = [this.trunk, this.leaves, this.rock, this.box, this.chip, this.rings, this.pots]
  private dummy = new THREE.Object3D()
  private color = new THREE.Color()
  private point = new THREE.Vector3()
  private root = new THREE.Group()
  private nodes: FieldNode[] = []
  private tags: Tag[] = []
  private width = 0
  private height = 0
  private field?: FieldWork
  private layer: HTMLElement
  private markers: number[] = []
  private pivot = new THREE.Matrix4()
  private bend = new THREE.Matrix4()
  constructor(scene: THREE.Scene, layer: HTMLElement) {
    for (const mesh of [this.trunk, this.leaves, this.rock]) cutAway(mesh.material, mesh !== this.rock)
    this.root.add(...this.parts)
    scene.add(this.root)
    this.layer = layer
    // Reading clientWidth every frame forces a synchronous layout whenever the
    // HUD has just changed. Measure only when the layer actually resizes.
    const measure = () => {
      this.width = layer.clientWidth
      this.height = layer.clientHeight
    }
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(measure).observe(layer)
    addEventListener('resize', measure)
  }
  bind(field?: FieldWork) {
    this.field = field
    this.root.visible = !!field
    this.layer.replaceChildren()
    this.nodes = []
    this.tags = []
    if (!field) return
    for (const n of field.nodes) {
      const label = document.createElement('span')
      const resource = isResource(n)
      label.className = resource ? 'field-tag resource-tag' : 'field-tag'
      if (resource) label.innerHTML = lootIcon(n.kind) + '<b>' + deposits[n.kind].label + '</b>'
      else label.textContent = BUILDINGS[n.kind as Building].label
      label.hidden = true
      this.layer.append(label)
      this.nodes.push(n)
      this.tags.push({ el: label, hidden: true, x: NaN, y: NaN, near: false, built: false })
    }
  }
  private draw(
    mesh: THREE.InstancedMesh,
    x: number,
    h: number,
    y: number,
    w: number,
    t: number,
    d: number,
    tint: number,
    spin = 0,
    tilt = 0,
    local = false,
  ) {
    const o = this.dummy
    o.position.set(x, h, y)
    o.rotation.set(0, spin, tilt)
    o.scale.set(w, t, d)
    o.updateMatrix()
    if (local) o.matrix.premultiply(this.pivot)
    mesh.setMatrixAt(mesh.count, o.matrix)
    mesh.setColorAt(mesh.count++, this.color.setHex(tint))
  }
  render(p: { x: number; y: number }, camera: THREE.Camera, time: number, stock: Progression, sim?: CombatSim) {
    const f = this.field
    if (!f) return
    for (const m of this.parts) m.count = 0
    if (!this.width) {
      this.width = this.layer.clientWidth
      this.height = this.layer.clientHeight
    }
    const width = this.width || innerWidth,
      height = this.height || innerHeight
    const short = height < 540
    const pad = short ? 145 : Math.min(height * 0.32, 218)
    const markers = this.markers
    markers.length = 0
    const nearest = f.nearest(p)
    for (let index = 0; index < this.nodes.length; index++) {
      const n = this.nodes[index]
      const tag = this.tags[index]
      const { x, y, kind } = n
      const d = Math.hypot(x - p.x, y - p.y)
      const resource = isResource(n)
      const selected = n === nearest
      const depleted = resource && n.cooldown > 0
      const completed = !resource && stock.buildInfo(kind as Building).completed
      let hidden = selected || depleted || d > (resource ? (f.camp ? 6.6 : 4) : 10)
      if (!hidden) {
        this.point
          .set(x, resource ? (kind === 'wood' && n.fallAge === undefined ? 3.55 : 1.55) : 0.55, y)
          .project(camera)
        const tagX = ((1 + this.point.x) * width) / 2,
          tagY = ((1 - this.point.y) * height) / 2
        // A label belongs to the world, so drop it before it crosses a
        // thumb, the objective rail, another marker or the player's reticle.
        const side = Math.min(tagX, width - tagX)
        hidden =
          side < (resource ? 24 : 62) ||
          tagY < (short ? 114 : 173) ||
          tagY > height - (short && side < 196 ? 188 : pad) ||
          (Math.abs(tagX - width / 2) < 70 && Math.abs(tagY - height / 2) < 57)
        for (let i = 0; !hidden && i < markers.length; i += 2)
          if (Math.abs(markers[i] - tagX) < 108 && Math.abs(markers[i + 1] - tagY) < 34) hidden = true
        if (!hidden) {
          markers.push(tagX, tagY)
          const px = Math.round(tagX),
            py = Math.round(tagY)
          if (px !== tag.x || py !== tag.y) {
            tag.x = px
            tag.y = py
            tag.el.style.transform = 'translate(' + px + 'px,' + py + 'px) translate(-50%,-100%)'
          }
          if (tag.near !== selected) tag.el.classList.toggle('near', (tag.near = selected))
          if (tag.built !== completed) tag.el.classList.toggle('built', (tag.built = completed))
        }
      }
      if (tag.hidden !== hidden) tag.el.hidden = tag.hidden = hidden
      // Out of sight: the camera sees at most this far around the hero.
      if (Math.abs(x - p.x) > 25 || y - p.y > 15 || p.y - y > 25) continue
      if (kind === 'wood' && !depleted && n.fallAge === undefined && sight.crown(x, 2.3, y, 1)) sight.tree()
      const c = resource ? deposits[n.kind].color : completed ? 0x87f4c8 : 0xffcb76
      if (!depleted) {
        const radius = (selected ? 1.12 : 0.9) + 0.035 * Math.sin(time * 3 + n.x)
        this.draw(this.rings, x, 0.062, y, radius, 1, radius, selected ? 0xffffff : c)
      }
      if (!resource) {
        if (!stock.state.buildings[kind as Building]) {
          for (let i = 0; i < 4; i++)
            this.draw(
              this.box,
              x + (i % 2 ? 0.83 : -0.83),
              0.2,
              y + (i < 2 ? 0.83 : -0.83),
              0.088,
              0.45,
              0.088,
              0xb38a5f,
              0.2,
            )
          this.draw(this.box, x, 0.08, y, 1.3, 0.09, 0.19, 0xa37e58, -0.67)
          this.draw(this.box, x, 0.18, y, 1.4, 0.09, 0.17, 0xc09765, 0.67)
        }
        this.draw(this.chip, x, 0.75 + Math.sin(time * 3) * 0.1, y, 0.14, 0.29, 0.14, c, time)
        continue
      }
      const wobble = Math.sin(n.pulse * 38) * n.pulse * 0.34
      const fraction = 1 - (0.32 * n.progress) / n.hits
      if (kind === 'wood') {
        const elapsed = n.fallAge ?? 0
        this.draw(this.trunk, x, 0.17, y, 1.42, 0.4, 1.42, 0x765034)
        if (depleted && elapsed > 3.1) continue
        const tilt = timberAngle(elapsed)
        const scale = depleted ? Math.min(1, (3.1 - elapsed) * 1.6) : 1
        this.pivot
          .makeRotationY(n.yaw)
          .multiply(this.bend.makeRotationX(tilt + wobble))
          .setPosition(x, 0.27, y)
        this.draw(this.trunk, 0, 1.68, 0, scale, 3.55, scale, 0x804d2d, 0, 0, true)
        for (let i = 0; i < 4; i++) {
          const w = (1.03 - i * 0.15) * scale * Math.max(0.28, 1 - Math.max(0, elapsed - 1))
          this.draw(this.leaves, 0, 1.75 + i * 0.5, 0, w, 1.68 * scale, w, LEAF_TINTS[i], i * 0.74, 0, true)
        }
        for (let i = 0; i < 6; i++) {
          const a = i * 2.39
          this.draw(
            this.leaves,
            Math.sin(a) * 0.58,
            1.58 + i * 0.26,
            Math.cos(a) * 0.58,
            0.42 * scale,
            0.96 * scale,
            0.49 * scale,
            0x36684b,
            a,
            0.42,
            true,
          )
        }
        continue
      }
      if (depleted) continue
      if (kind === 'scrap') {
        for (let i = 0; i < 4; i++)
          this.draw(this.box, x, 0.17 + i * 0.17, y, 1.21, 0.27, 0.68, i % 2 ? 0x778387 : 0x9c5535, i * 1.1, wobble)
      } else {
        this.draw(
          this.rock,
          x,
          0.43,
          y,
          1.18 * fraction,
          0.99 * fraction,
          0.91 * fraction,
          kind === 'goldOre' ? 0x534230 : kind === 'ore' ? 0x514d49 : kind === 'essence' ? 0x514369 : 0xa3a496,
          x,
          wobble + 0.31,
        )
        this.draw(this.rock, x - 0.52, 0.25, y + 0.46, 0.58, 0.55 * fraction, 0.51, 0x707973, y + 0.5)
      }
      if (kind === 'goldOre')
        for (let j = 0; j < 9; j++) {
          this.draw(
            this.chip,
            x + 0.59 * Math.sin(j * 2.39),
            (0.42 + 0.059 * j) * fraction,
            y + 0.48 * Math.cos(j * 2.39),
            0.25,
            0.44,
            0.28,
            j % 2 ? 0xa6691f : 0xffe270,
            j,
            0.62 + wobble,
          )
        }
      for (let i = 0; i < 6; i++) {
        const a = i * 2.4 + x
        this.draw(
          this.rock,
          x + 0.86 * Math.cos(a),
          0.108,
          y + 0.86 * Math.sin(a),
          0.19,
          0.21,
          0.23,
          i % 2 ? 0x655f57 : 0x848682,
          a,
        )
      }
      for (let i = 0; i < 4; i++) {
        const a = i * 1.57 + x
        this.draw(
          this.chip,
          x + 0.48 * Math.cos(a),
          fraction * (kind === 'essence' ? 1.31 : 1.1),
          y + 0.48 * Math.sin(a),
          0.13,
          (kind === 'essence' ? 0.65 : 0.27) * fraction,
          0.105,
          c,
          a,
          0.36 + wobble,
        )
      }
    }
    if (sim)
      for (const urn of sim.urns) {
        const { x, y, kind, phase, brokenAt } = urn
        if (phase !== sim.phase || Math.abs(x - p.x) > 18 || Math.abs(y - p.y) > 18) continue
        const tint = blessings[kind].tint
        if (brokenAt >= 0) {
          const age = (sim.tick - brokenAt) / 60
          if (age > 1.3) continue
          const shrink = Math.min(1, (1.3 - age) * 3)
          for (let i = 0; i < 15; i++) {
            const a = i * 2.39 + x,
              fall = Math.max(0, 0.5 + age * (1.9 + (i % 5) * 0.65) - 8 * age * age)
            const r = 0.21 + Math.min(0.7, age) * (0.68 + (i % 6) * 0.38)
            this.draw(
              this.chip,
              x + Math.cos(a) * r,
              0.04 + fall,
              y + Math.sin(a) * r,
              0.105 * shrink,
              0.14 * shrink,
              0.063 * shrink,
              i % 3 ? tint : 0xebaf68,
              a,
              age * 9 + i,
            )
          }
          continue
        }
        this.draw(this.pots, x, 0.02, y, 1, 1, 1, sim.stage === 2 ? 0xa95025 : sim.stage === 3 ? 0x435c79 : 0x156367)
        const glow = 0.47 + 0.07 * Math.sin(3 * time + x)
        this.draw(this.rings, x, 0.044, y, glow, 1, glow, tint)
        this.draw(this.rings, x, 1.022, y, 0.246, 1, 0.246, 0xffd079)
        this.draw(this.chip, x, 1.34 + glow * 0.2, y, 0.16, 0.25, 0.16, tint, time * 1.6)
        for (let j = 0; j < 6; j++) {
          const a = (j * Math.PI) / 3
          this.draw(this.chip, x + 0.353 * Math.sin(a), 0.58, y + 0.353 * Math.cos(a), 0.068, 0.185, 0.048, tint, a)
        }
      }
    // Upload only the instances drawn this frame, not the whole 320-slot buffer.
    for (const m of this.parts) {
      if (!m.count) continue
      m.instanceMatrix.clearUpdateRanges()
      m.instanceMatrix.addUpdateRange(0, m.count * 16)
      m.instanceMatrix.needsUpdate = true
      if (m.instanceColor) {
        m.instanceColor.clearUpdateRanges()
        m.instanceColor.addUpdateRange(0, m.count * 3)
        m.instanceColor.needsUpdate = true
      }
    }
  }
}
