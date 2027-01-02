import { FieldBatches, ROCKS, SITES, TREES } from './fieldBatches.ts'
import { InstancePool, uploadBatch } from './instanceUpload.ts'
import { blessings, SHATTER } from './urns.ts'
import type { CombatSim } from './combat.ts'
import { timberAngle } from './timber.ts'
import { cutAway, sight } from './visibility.ts'
import {
  crownMaterial,
  deadTree,
  detail,
  needles,
  settled,
  trunk,
  unitStone,
  weathered,
  whorl,
  wreck,
} from './nature.ts'
import { matte } from './shading.ts'
import * as THREE from 'three'
import { deposits, FieldWork, isResource, type FieldNode } from './field.ts'
import { BUILDINGS, type Building, type Progression } from './progression.ts'
import { lootIcon } from './rewards.ts'

function batch(geometry: THREE.BufferGeometry, lit = true, material?: THREE.Material) {
  const mesh = new InstancePool<THREE.BufferGeometry, THREE.Material>(
    geometry,
    material ??
      (lit
        ? new THREE.MeshStandardMaterial({ roughness: 0.88, flatShading: true })
        : new THREE.MeshBasicMaterial({ toneMapped: false })),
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

const LEAF_TINTS = [0x4d7a5a, 0x5d8c66, 0x72a071, 0x8ab581]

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
  private trunk = batch(trunk(), true, matte(new THREE.MeshStandardMaterial({ roughness: 1, map: detail('bark') })))
  private leaves = batch(whorl(8, 5), true, crownMaterial())
  private rock = batch(
    unitStone(83, 1.2, 1, 1.05, { round: 0.62, cuts: 13, bite: 0.24, steps: 7 }).scale(2, 2, 2),
    true,
    matte(new THREE.MeshStandardMaterial({ roughness: 0.92, vertexColors: true })),
  )
  private bare = batch(deadTree(), true, matte(new THREE.MeshStandardMaterial({ roughness: 1, map: detail('bark') })))
  /** What shows in the broken face of an ore-bearing rock: wet metal, not a jewel. */
  private lode = batch(
    unitStone(89, 1, 0.7, 0.8, { round: 0.6, cuts: 7, steps: 4 }).scale(2, 2, 2),
    true,
    new THREE.MeshStandardMaterial({ roughness: 0.34, metalness: 0.62, emissive: 0x2a2018, vertexColors: true }),
  )
  private hulk = batch(
    wreck(),
    true,
    new THREE.MeshStandardMaterial({ roughness: 0.58, metalness: 0.35, vertexColors: true, side: THREE.DoubleSide }),
  )
  private box = batch(new THREE.BoxGeometry())
  private chip = batch(new THREE.OctahedronGeometry(), false)
  private rings = batch(new THREE.RingGeometry(0.93, 1, 40).rotateX(-Math.PI / 2), false)
  private trees = [this.trunk, this.leaves, this.bare]
  private rocks = [this.rock, this.lode, this.hulk]
  private moving = [this.chip, this.rings, this.pots]
  private batches = new FieldBatches([])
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
  /** Something is shown from close by: the rings and stones over the doorsteps wait. */
  quiet = false
  private pivot = new THREE.Matrix4()
  private bend = new THREE.Matrix4()
  constructor(scene: THREE.Scene, layer: HTMLElement) {
    for (const mesh of [this.trunk, this.leaves, this.bare, this.rock]) cutAway(mesh.material, mesh !== this.rock)
    needles(this.leaves.material)
    weathered(this.rock.material, { map: 'rock', span: 1.9 })
    this.root.add(...this.trees, ...this.rocks, this.box, ...this.moving)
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
    this.batches = new FieldBatches(field?.nodes ?? [])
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
  render(
    p: { x: number; y: number },
    camera: THREE.Camera,
    time: number,
    stock: Progression,
    workTarget: FieldNode | undefined,
    sim?: CombatSim,
    seen?: { left: number; right: number; near: number; far: number },
  ) {
    const f = this.field
    if (!f) return
    this.root.visible = !sim?.guardian?.cinematic
    const buildings = stock.state.buildings
    const changed = this.batches.changes(this.nodes, buildings, settled.living, settled.leaves, p.x, seen)
    for (const m of this.moving) m.count = 0
    if (changed & TREES) for (const m of this.trees) m.count = 0
    if (changed & ROCKS) for (const m of this.rocks) m.count = 0
    if (changed & SITES) this.box.count = 0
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
    for (let index = 0; index < this.nodes.length; index++) {
      const n = this.nodes[index]
      const tag = this.tags[index]
      const { x, y, kind } = n
      const d = Math.hypot(x - p.x, y - p.y)
      const resource = isResource(n)
      // Only the site the hand button will use may light up. A conversation
      // or a higher-priority action at the same spot leaves all rings neutral.
      const selected = n === workTarget
      const depleted = resource && n.cooldown > 0
      const completed = !resource && !BUILDINGS[kind as Building].phases[buildings[kind as Building]]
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
      // Out of sight: the ground in view, with six metres to spare on every side.
      if (!this.batches.visible(index)) continue
      if (kind === 'wood' && settled.living && !depleted && n.fallAge === undefined && sight.crown(x, 2.3, y, 1))
        sight.tree()
      const c = resource ? deposits[n.kind].color : completed ? 0x87f4c8 : 0xffcb76
      if (!depleted) {
        const radius = (selected ? 1.12 : 0.9) + 0.035 * Math.sin(time * 3 + n.x)
        this.draw(this.rings, x, 0.062, y, radius, 1, radius, selected ? 0xffffff : c)
      }
      if (!resource) {
        if (changed & SITES && !buildings[kind as Building]) {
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
      if (kind === 'wood' ? !(changed & TREES) : !(changed & ROCKS) && kind !== 'essence') continue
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
        if (!settled.living) {
          // Where no spruce could stand, an old dead tree does.
          this.draw(this.bare, 0, -0.12, 0, scale, scale, scale, 0xa08a76, n.x, 0, true)
          continue
        }
        this.draw(this.trunk, 0, 1.68, 0, scale, 3.75, scale, 0x8a7560, 0, 0, true)
        // Four whorls, each smaller and lighter than the one it grows out of.
        const lean = Math.max(0.28, 1 - Math.max(0, elapsed - 1))
        for (let i = 0; i < 4; i++) {
          const w = (1.42 - i * 0.31) * scale * lean
          this.draw(
            this.leaves,
            0,
            1.5 + i * 0.66,
            0,
            w,
            (0.92 - i * 0.05) * scale,
            w,
            (settled.leaves ?? LEAF_TINTS)[i],
            i * 0.74,
            0,
            true,
          )
        }
        continue
      }
      if (depleted) continue
      if (kind === 'essence')
        for (let i = 0; i < 4; i++) {
          const a = i * 1.57 + x
          this.draw(
            this.chip,
            x + 0.48 * Math.cos(a),
            fraction * 1.31,
            y + 0.48 * Math.sin(a),
            0.13,
            0.65 * fraction,
            0.105,
            c,
            a,
            0.36 + wobble,
          )
        }
      if (!(changed & ROCKS)) continue
      if (kind === 'scrap') {
        this.draw(this.hulk, x, 0, y, fraction, fraction, fraction, 0x9aa3a5, x * 1.7, wobble)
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
      // A seam runs over the shoulder of the rock and breaks up into lumps.
      if (kind === 'goldOre' || kind === 'ore') {
        const gold = kind === 'goldOre'
        for (let j = 0; j < 11; j++) {
          const t = j / 10 - 0.5,
            a = x + t * 2.6,
            side = j % 3 ? 0.07 : -0.09
          const up = 0.98 - Math.abs(t) * 1.15 + side
          const size = (0.1 + 0.055 * ((j * 7) % 4)) * (1 - Math.abs(t) * 0.7)
          this.draw(
            this.lode,
            x + (0.34 + Math.abs(t) * 1.05) * Math.cos(a) * fraction,
            Math.max(0.12, up) * fraction,
            y + (0.3 + Math.abs(t) * 0.85) * Math.sin(a) * fraction,
            size * 1.35,
            size * 0.8,
            size,
            gold ? (j % 2 ? 0xd99a2c : 0xffd46a) : j % 2 ? 0xb06a3c : 0xe0986a,
            j * 1.7,
            0.5 + wobble,
          )
        }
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
    }
    if (sim)
      for (const urn of sim.urns) {
        const { x, y, kind, phase, brokenAt } = urn
        if (phase !== sim.phase || Math.abs(x - p.x) > 18 || Math.abs(y - p.y) > 18) continue
        const tint = blessings[kind].tint
        if (brokenAt >= 0) {
          const age = Math.max(0, sim.elapsed - brokenAt / 60)
          if (age > 1.3) continue
          const armed = sim.traps.length > 0
          const flight = SHATTER.ticks / 60
          const shrink = Math.min(1, (1.3 - age) * 3)
          for (let i = 0; i < 15; i++) {
            // A low skirt of fast chips hits the rim on the damage frame.
            // Higher pieces tumble separately and skip once on the ground.
            const fast = armed && i % 2 === 0
            const a = i * 2.39 + x
            const up = fast ? 0.2 + (i % 5) * 0.16 : 1.9 + (i % 5) * 0.65
            const down = Math.sqrt(up * up + 16)
            const land = (up + down) / 16
            const bounce = Math.max(0, age - land)
            const fall = age < land ? 0.5 + age * (up - 8 * age) : Math.max(0, bounce * (0.31 * down - 8 * bounce))
            const r = fast
              ? 0.21 + (SHATTER.reach - 0.21) * (1 - (1 - Math.min(1, age / flight)) ** 2) +
                Math.min(0.3, Math.max(0, age - flight)) * 0.6
              : 0.21 + (Math.min(age, land) + 0.35 * Math.min(bounce, 0.25)) * (0.68 + (i % 6) * 0.38)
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
              Math.min(age, land + 0.31 * down / 8) * (fast ? 18 : 9) + i,
            )
          }
          continue
        }
        this.draw(
          this.pots,
          x,
          0.02,
          y,
          1,
          1,
          1,
          sim.stage === 2 ? 0xa95025 : sim.stage === 3 ? 0x435c79 : sim.stage === 4 ? 0x6b2430 : 0x156367,
        )
        const glow = 0.47 + 0.07 * Math.sin(3 * time + x)
        this.draw(this.rings, x, 0.044, y, glow, 1, glow, tint)
        this.draw(this.rings, x, 1.022, y, 0.246, 1, 0.246, 0xffd079)
        this.draw(this.chip, x, 1.34 + glow * 0.2, y, 0.16, 0.25, 0.16, tint, time * 1.6)
        for (let j = 0; j < 6; j++) {
          const a = (j * Math.PI) / 3
          this.draw(this.chip, x + 0.353 * Math.sin(a), 0.58, y + 0.353 * Math.cos(a), 0.068, 0.185, 0.048, tint, a)
        }
      }
    if (this.quiet) this.rings.count = this.chip.count = 0
    for (const m of this.moving) uploadBatch(m)
    if (changed & TREES) for (const m of this.trees) uploadBatch(m)
    if (changed & ROCKS) for (const m of this.rocks) uploadBatch(m)
    if (changed & SITES) uploadBatch(this.box)
  }
}
