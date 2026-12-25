import * as THREE from 'three'
import { artifacts } from './coffer.ts'
import { loadProps, PropBatch, propMaterial, ROUND } from './props.ts'
import { lootIcon } from './rewards.ts'

/**
 * The Reliquary as it stands in the camp: three real drums with eighteen artifacts each behind the window, ten
 * lamps in the crown and a lever. What the rules decide is told to it, and it plays it.
 */
export type SlotMachine = {
  /** Set a wheel at once. */
  face: (wheel: number, id: number) => void
  /** Let it run and stop on `id`, in so many milliseconds. */
  run: (wheel: number, id: number, time: number) => void
  pull: () => void
  lamps: (lit: number) => void
  /** The light in the tray and the eye, and which wheels agree. */
  glow: (tint?: string, alike?: readonly boolean[]) => void
  tense: (on: boolean) => void
}
const FACES = artifacts.length
const STEP = (Math.PI * 2) / ROUND
const AMBER = new THREE.Color('#ffc46a')
const MINT = new THREE.Color('#7ff0d2')
const COLUMNS = 4,
  ROWS = 4,
  CELL = 256
/** Where things sit, measured on the model. */
export const MACHINE = { window: 1.3775, wheel: 0.4175, front: 0.32, tray: 0.62 }

type Run = { from: number; to: number; time: number; age: number }

let sheet: { value: THREE.Texture | null } | undefined
/** Fifteen pictures on one sheet, painted once however often she comes home, one at a time so no frame waits. */
function pictures() {
  if (sheet) return sheet
  const canvas = typeof document === 'undefined' ? undefined : document.createElement('canvas')
  const texture = canvas ? new THREE.CanvasTexture(canvas) : new THREE.Texture()
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.userData.shared = true
  sheet = { value: texture }
  const pen = canvas?.getContext('2d')
  if (!canvas || !pen) return sheet
  canvas.width = CELL * COLUMNS
  canvas.height = CELL * ROWS
  void (async () => {
    for (let id = 0; id < FACES; id++) {
      const image = new Image(CELL, CELL)
      image.src =
        'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(
          lootIcon('artifact-' + id).replace(
            '<svg ',
            `<svg xmlns="http://www.w3.org/2000/svg" width="${CELL}" height="${CELL}" `,
          ),
        )
      await image.decode().catch(() => undefined)
      if (image.naturalWidth)
        pen.drawImage(image, (id % COLUMNS) * CELL + 14, Math.floor(id / COLUMNS) * CELL + 14, CELL - 28, CELL - 28)
    }
    texture.needsUpdate = true
  })()
  return sheet
}

export class ReliquaryView extends THREE.Group implements SlotMachine {
  private readonly body: PropBatch
  private readonly arm: PropBatch
  private readonly bulbs: PropBatch
  private readonly drums: PropBatch
  private spots: THREE.Vector3[] = []
  private readonly turn = [6, 12, 8]
  private readonly runs: (Run | undefined)[] = [undefined, undefined, undefined]
  private readonly same = [false, false, false]
  private lit = 0
  private pulled = 9
  private tight = false
  private readonly light = MINT.clone()
  private strength = 0.7
  private warm = 0
  private seconds = 0
  /** Someone sits at it: the drums rest where the rules left them. */
  busy = false
  private readonly atlas: { value: THREE.Texture | null }
  private readonly part = new THREE.Object3D()
  private readonly halo: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>

  constructor() {
    super()
    this.name = 'reliquary'
    this.atlas = pictures()
    const metal = propMaterial()
    this.body = new PropBatch('Reliquary', metal, 1)
    this.arm = new PropBatch('Reliquary lever', metal, 1)
    this.bulbs = new PropBatch('Reliquary lamps', metal, 10, false)
    this.drums = new PropBatch(
      'Reliquary drums',
      propMaterial({ atlas: this.atlas, columns: COLUMNS, rows: ROWS, drum: true }),
      3,
      false,
      true,
    )
    this.halo = new THREE.Mesh(
      new THREE.RingGeometry(1.032, 1.068, 64).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffdd85, transparent: true, depthWrite: false }),
    )
    this.halo.position.set(0, 0.07, 1.2)
    this.add(this.body.mesh, this.arm.mesh, this.bulbs.mesh, this.drums.mesh, this.halo)
    if (typeof window !== 'undefined')
      void loadProps()
        .then(({ geometry, lamps }) => {
          this.spots = lamps
          this.body.wear(geometry.machine)
          this.arm.wear(geometry.lever)
          this.bulbs.wear(geometry.lamp)
          this.drums.wear(geometry.drum)
        })
        .catch(() => undefined)
  }

  get ready() {
    return this.body.ready
  }

  face(wheel: number, id: number) {
    this.runs[wheel] = undefined
    this.turn[wheel] = id
  }
  run(wheel: number, id: number, time: number) {
    const from = this.turn[wheel]!
    // Past all of them at least once, and then on to the one.
    const rounds = Math.max(1, Math.round((time / 1000) * 0.85))
    const ahead = (((id - from) % FACES) + FACES) % FACES
    this.runs[wheel] = { from, to: from + ahead + rounds * FACES, time: time / 1000, age: 0 }
  }
  pull() {
    this.pulled = 0
  }
  lamps(lit: number) {
    this.lit = lit
  }
  glow(tint?: string, alike: readonly boolean[] = []) {
    this.light.set(tint ?? '#7ff0d2')
    this.warm = tint ? 1 : 0
    for (let i = 0; i < 3; i++) this.same[i] = !!alike[i]
  }
  tense(on: boolean) {
    this.tight = on
  }

  /** The drums drift while nobody is there and come to rest one after the other when Liv is close. */
  animate(dt: number, near: boolean) {
    this.halo.visible = !this.busy
    this.halo.material.opacity = near ? 1 : 0.55
    if (!this.ready) return
    this.seconds += dt
    const t = this.seconds
    const { part } = this
    this.strength += ((this.warm ? 2.1 : near || this.busy ? 1 : 0.6) - this.strength) * Math.min(1, dt * 6)
    for (const batch of [this.body, this.arm, this.bulbs, this.drums]) batch.mesh.count = 0
    part.position.set(0, 0, 0)
    part.rotation.set(0, 0, 0)
    part.updateMatrix()
    const beat = this.tight ? 0.6 + 0.4 * Math.sin(t * 10.1) : 0.88 + 0.12 * Math.sin(t * 2.1)
    this.body.add(part.matrix, this.light, this.strength * beat, 4)
    // The lever goes down fast and comes back on its spring.
    this.pulled += dt
    const p = this.pulled
    const down = p < 0.16 ? (p / 0.16) ** 2 : p < 0.3 ? 1 : Math.exp(-(p - 0.3) * 7) * Math.cos((p - 0.3) * 15)
    part.position.set(0.87, 1.16, 0.02)
    part.rotation.x = -0.22 + 1.35 * (p > 2 ? 0 : down)
    part.updateMatrix()
    this.arm.add(part.matrix, RED, 0.8, 4)
    part.rotation.x = 0
    for (const [i, at] of this.spots.entries()) {
      part.position.copy(at)
      part.updateMatrix()
      const on = i < this.lit
      const chase = this.busy || near ? Math.max(0, Math.sin(t * 5 - i * 0.7)) ** 6 * 0.5 : 0
      const power = this.tight
        ? Math.sin(t * 16 + i * Math.PI) > 0
          ? 2.6
          : 0.4
        : on
          ? 1.35 + 0.12 * Math.sin(t * 4 + i)
          : 0.035 + chase * 0.6
      this.bulbs.add(part.matrix, AMBER, power, 0)
    }
    for (let i = 0; i < 3; i++) {
      const run = this.runs[i]
      let fast = 0
      if (run) {
        run.age += dt
        const u = Math.min(1, run.age / run.time)
        // It winds back a hair, races, crawls past its stop and falls into it.
        const start = Math.min(1, run.age / 0.12)
        const slow = run.time > 2.6 ? 3.4 : 2.3
        const share = 1 - (1 - u) ** slow
        const over = 0.3 * Math.sin(Math.max(0, Math.min(1, (u - (1 - 0.26 / run.time)) / (0.26 / run.time))) * Math.PI)
        const was = this.turn[i]!
        this.turn[i] = run.from - 0.35 * Math.sin(start * Math.PI) * (1 - u) + (run.to - run.from) * share + over
        fast = Math.min(1, Math.abs(this.turn[i]! - was) / Math.max(0.001, dt) / 20)
        if (u >= 1) {
          this.turn[i] = run.to % FACES
          this.runs[i] = undefined
        }
      } else if (!this.busy) {
        if (near) this.turn[i] = Math.min(Math.ceil(this.turn[i]! - 1e-4), this.turn[i]! + dt * (3.4 - i * 0.8))
        else this.turn[i] = (this.turn[i]! + dt * (1.2 + i * 0.4)) % (FACES * 8)
      }
      part.position.set((i - 1) * MACHINE.wheel, MACHINE.window, 0.02)
      part.rotation.x = this.turn[i]! * STEP
      part.updateMatrix()
      const n = this.drums.add(part.matrix, this.same[i] ? this.light : AMBER, 1, 4)
      if (n >= 0)
        this.drums.face!.setXYZW(
          n,
          this.same[i] ? 1.25 + 0.35 * Math.sin(t * 7) : near || this.busy ? 1 : 0.7,
          fast,
          this.turn[i]!,
          this.same[i] ? 1 : 0,
        )
    }
    for (const batch of [this.body, this.arm, this.bulbs, this.drums]) batch.finish()
  }
}
const RED = new THREE.Color('#ff4a35')
