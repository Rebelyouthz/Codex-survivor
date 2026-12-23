import { curve, KNOT_TIP } from './redKnot.ts'
import type { CircuitRanks } from './clinic.ts'
import { LivRig } from './livRig.ts'
import type { Outfit } from './outfit.ts'
import * as THREE from 'three'
import type { Item } from './progression.ts'
import type { WeaponId } from './combat.ts'
import { lightGuns, modPart } from './gunModels.ts'

// Both the held model and its inspection copy use these same decorative sockets.
const box = new THREE.BoxGeometry()
const prism = new THREE.OctahedronGeometry()
const tube = new THREE.CylinderGeometry(0.5, 0.5, 1, 12).rotateX(Math.PI / 2)
const dark = new THREE.MeshStandardMaterial({ color: 0x283641, metalness: 0.48, roughness: 0.5 })
const gold = new THREE.MeshStandardMaterial({ color: 0xd9a355, metalness: 0.5, roughness: 0.31 })
const jade = new THREE.MeshBasicMaterial({ color: 0x61fee1 })
const ruby = new THREE.MeshBasicMaterial({ color: 0xff7442 })
const frost = new THREE.MeshBasicMaterial({ color: 0x84cdff })
export function addSockets(root: THREE.Object3D, id: WeaponId, length: number, magazine?: THREE.Object3D) {
  function socket(name: string, parent = root) {
    const g = new THREE.Group()
    g.name = 'fitting-' + name
    g.visible = false
    parent.add(g)
    return g
  }
  function piece(
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
  ) {
    const m = new THREE.Mesh(geo, material)
    m.position.set(x, y, z)
    m.scale.set(a, b, c)
    parent.add(m)
    return m
  }
  const blade = id === 'katana',
    disc = id === 'sun',
    rod = id === 'storm'
  const model = blade ? new THREE.Group() : root
  if (blade) {
    model.rotation.x = -Math.PI / 2
    model.position.y = -0.085
    model.scale.setScalar(0.88)
    root.add(model)
  }
  if (blade || disc || rod) {
    const band = socket('wrap', model)
    for (let n = 0; n < 6; n++)
      piece(band, tube, n % 2 ? gold : dark, 0, 0, (disc ? 0.01 : -0.14) + n * 0.047, 0.116, 0.116, 0.043).rotation.x =
        0.18
    if (!rod) {
      const edge = socket('edge', model),
        guard = socket('guard', model)
      piece(guard, box, gold, 0, 0, 0.24, 0.42, 0.09, 0.08)
      for (const sign of [-1, 1]) piece(guard, prism, jade, sign * 0.205, 0, 0.24, 0.049, 0.05, 0.077)
      if (blade) {
        for (let i = 0; i < 6; i++) {
          const t = (i + 0.5) / 6
          const length = KNOT_TIP - 0.21
          const glint = piece(
            edge,
            box,
            jade,
            (curve(t) - 0.02) / 0.88,
            0,
            (0.27 + t * length) / 0.88,
            0.016,
            0.031,
            length / 5.2,
          )
          glint.rotation.y = Math.atan((0.156 * t) / length)
        }
        const sheath = socket('sheath', model)
        piece(sheath, tube, dark, 0.161, -0.08, 0.64, 0.091, 0.092, 1.14)
        for (const z of [0.12, 0.21, 1.17]) piece(sheath, tube, gold, 0.161, -0.08, z, 0.103, 0.106, 0.043)
      } else {
        for (let j = 0; j < 8; j++)
          piece(
            edge,
            prism,
            jade,
            Math.sin((j * Math.PI) / 4) * 0.4,
            0.11,
            0.37 + 0.4 * Math.cos((j * Math.PI) / 4),
            0.065,
            0.044,
            0.065,
          )
      }
    }
  }
  if (!blade && !disc) {
    // Fitted parts are machined models, shown only when the matching mod is mounted.
    const small = id === 'pistol'
    socket('magazine', magazine ?? root).add(modPart('magazine', length, small))
    socket('sight').add(modPart('sight', length, small))
    socket('barrel').add(modPart('barrel', length, small))
    const muzzle = modPart('muzzle', length, small)
    // The Stormspire's rod has its tip on the axis, not on a raised bore.
    if (rod) muzzle.position.y = -0.088
    socket('muzzle').add(muzzle)
  }
  for (const color of ['ice', 'fire']) {
    const rune = socket(color, model)
    for (const side of [-1, 1])
      piece(
        rune,
        prism,
        color === 'ice' ? frost : ruby,
        side * 0.08,
        blade ? 0 : 0.093,
        blade ? 0.27 : 0.074,
        0.053,
        0.08,
        0.063,
      )
  }
}
export function fit(root: THREE.Object3D, item?: Item, rune?: string) {
  root.traverse((m) => {
    if (!m.name.startsWith('fitting-')) return
    const key = m.name.substring(8)
    m.visible =
      key === 'fire'
        ? rune === 'ember-rune'
        : key === 'ice'
          ? rune === 'frost-rune'
          : !!item?.mods[key as keyof Item['mods']]
  })
}

// In the camp the piece itself stands in the world and the panel leaves a window to it, so it costs one object and
// no copy of the picture. Without the showpiece it is drawn into the existing WebGL buffer before the game clears
// it for the next frame: the inspection panel never opens a second WebGL context on mobile.
const calm = matchMediaSafe('(prefers-reduced-motion: reduce)')
function matchMediaSafe(query: string) {
  return typeof matchMedia === 'undefined' ? { matches: true } : matchMedia(query)
}
export class Inspection {
  private readonly viewport = new THREE.Vector4()
  private scene = new THREE.Scene()
  private camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 30)
  private pivot = new THREE.Group()
  private canvas?: HTMLCanvasElement
  private ctx?: CanvasRenderingContext2D | null
  private rig?: LivRig
  private stride = 0
  angle = 0
  pitch = 0.1
  zoom = 1
  /** The piece in the world. The game puts it where the camera looks, facing the lens. */
  readonly stage = new THREE.Group()
  /** Shown in the world, through a window of the page. */
  live = false
  /** A part that flew in has just hit its place. */
  landed?: () => void
  private kicked = 9
  private lastId = ''
  private lastTime = 0
  private start = 0
  /** Half its height and half its length, in metres. */
  extent = 1
  width = 1
  private sockets: THREE.Object3D[] = []
  private mounted = new Map<string, string>()
  private lamp = new THREE.DirectionalLight(0xffe6bf, 4)
  constructor() {
    const rim = new THREE.DirectionalLight(0x67eefc, 3.8)
    rim.position.set(1, 2, -3)
    this.scene.background = new THREE.Color(0x07121a)
    this.scene.add(this.pivot, new THREE.HemisphereLight(0xfaffff, 0x656e83, 1.6), this.lamp, rim)
    this.camera.position.z = 5
    this.stage.name = 'On display'
    this.stage.visible = false
  }
  /** It leaves the world again. */
  clear() {
    this.live = this.stage.visible = false
    this.canvas = undefined
    this.sockets.length = 0
  }
  /** The whole weapon takes the blow of the part that was driven home. */
  kick() {
    this.kicked = 0
  }
  set(canvas: HTMLCanvasElement, model: THREE.Object3D, item: Item, rune?: string) {
    this.canvas = canvas
    // As a window it stays empty, and so transparent.
    this.ctx = this.live ? null : canvas.getContext('2d', { alpha: false })
    this.start = performance.now()
    this.pivot.clear()
    if (item.id !== this.lastId) {
      this.angle = 0
      this.pitch = item.kind === 'sun' || item.kind === 'storm' ? 0.95 : 0.2
      this.zoom = 1
    }
    if (this.lastId !== item.id) this.mounted.clear()
    this.lastId = item.id
    const clone = model.clone()
    // Inspection can open after a death mid-reload. Display a fully seated prop.
    for (const name of ['action', 'magazine']) {
      const part = clone.getObjectByName(name)
      part?.position.set(0, 0, 0)
      part?.rotation.set(0, 0, 0)
    }
    clone.visible = true
    fit(clone, item, rune)
    const turn = new THREE.Group()
    turn.rotation.y = Math.PI / 2
    turn.add(clone)
    turn.updateMatrixWorld(true)
    const bounds = new THREE.Box3()
    this.sockets = []
    const mounted = new Map<string, string>()
    turn.traverseVisible((node) => {
      if (node.name.startsWith('fitting-')) {
        const key = node.name.slice(8)
        const id = (key === 'ice' || key === 'fire' ? item.runeId : item.mods[key as keyof Item['mods']]) ?? key
        mounted.set(key, id)
        if (this.mounted.get(key) !== id) this.sockets.push(node)
        node.position.set(0, 0, 0)
      }
      if (node instanceof THREE.Mesh) {
        if (!node.geometry.boundingBox) node.geometry.computeBoundingBox()
        bounds.union(node.geometry.boundingBox.clone().applyMatrix4(node.matrixWorld))
      }
    })
    this.mounted = mounted
    turn.position.copy(bounds.getCenter(new THREE.Vector3())).negate()
    const size = bounds.getSize(new THREE.Vector3())
    this.extent = Math.max(0.15, size.y / 2, size.z * 0.23)
    this.width = size.x / 2
    this.pivot.add(turn)
    ;(this.live ? this.stage : this.scene).add(this.pivot)
    this.stage.visible = this.live
    this.controls(canvas)
  }
  setBody(canvas: HTMLCanvasElement, worn: Outfit, ranks: CircuitRanks) {
    if (!this.rig) {
      this.rig = new LivRig()
      this.rig.root.position.y = -1.05
      this.pivot.add(this.rig.root)
      this.extent = 0.88
      this.width = 0.36
      this.angle = -0.2
    }
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { alpha: false })
    this.start = performance.now()
    this.rig.dress(worn, ranks)
    this.controls(canvas)
  }
  /** Only the hand on the window: what is behind it is somebody else's. */
  watch(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.controls(canvas)
  }
  private controls(canvas: HTMLCanvasElement) {
    let x = 0,
      y = 0
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId)
      x = e.clientX
      y = e.clientY
    }
    canvas.onpointermove = (e) => {
      if (!canvas.hasPointerCapture(e.pointerId)) return
      this.angle += (e.clientX - x) * 0.018
      this.pitch = THREE.MathUtils.clamp(this.pitch + (e.clientY - y) * 0.014, -1.3, 1.3)
      x = e.clientX
      y = e.clientY
    }
    canvas.ondblclick = () => {
      this.angle = 0
      this.pitch = 0.17
      this.zoom = 1
    }
    const parent = canvas.parentElement!
    for (const b of parent.querySelectorAll<HTMLButtonElement>('[data-magnify]'))
      b.onclick = () => {
        this.zoom = THREE.MathUtils.clamp(this.zoom * Number(b.dataset.magnify), 0.6, 2.4)
      }
  }
  /** In the world: turn it, and bring the parts in. */
  animate(now: number, dt: number) {
    if (!this.live) return
    this.kicked += dt
    this.pose(now)
    const k = this.kicked
    this.pivot.position.y = k < 0.5 ? -0.05 * Math.sin(k * 34) * Math.exp(-k * 9) : 0
    this.pivot.rotation.z += k < 0.5 ? 0.09 * Math.sin(k * 30) * Math.exp(-k * 8) : 0
    if (this.sockets.length && now - this.start > 520) {
      this.sockets.length = 0
      this.kick()
      this.landed?.()
    }
  }
  /** Turned by the hand, with a slow sway of its own. Parts that are new come in from outside. */
  private pose(now: number) {
    const reduced = calm.matches
    const t = reduced ? 1 : THREE.MathUtils.clamp((performance.now() - this.start) / (this.live ? 520 : 560), 0, 1)
    // In the world it gathers speed and hits. In the panel it only settles.
    const glide = this.live ? 1 - t * t * t : (1 - t) ** 3
    const far = this.live ? 1.5 : 1
    this.pivot.rotation.set(
      this.pitch,
      this.angle + (this.live ? 0 : 0.3 * glide) + (reduced ? 0 : 0.16 * Math.sin(now * 0.001)),
      this.rig ? 0 : 0.08,
      'YXZ',
    )
    for (const s of this.sockets) {
      const key = s.name.slice(8)
      s.position.set(
        0,
        far * glide * (key === 'magazine' ? -0.47 : key === 'sight' ? 0.51 : 0.23),
        far * glide * (key === 'muzzle' ? 0.55 : 0.085),
      )
      if (this.live) s.rotation.z = glide * 2.2
    }
    return glide
  }
  render(renderer: THREE.WebGLRenderer, now: number) {
    const c = this.canvas
    if (this.live || !c || !this.ctx || !c.isConnected || !c.clientWidth || now - this.lastTime < 33) return
    const rect = c.getBoundingClientRect()
    if (rect.top > innerHeight || rect.bottom < 0) return
    lightGuns(renderer)
    const dt = Math.max(0, Math.min(0.066, (now - this.lastTime) * 0.001))
    this.lastTime = now
    const scale = renderer.getPixelRatio()
    const w = Math.min(680, renderer.domElement.width, Math.ceil(c.clientWidth * 1.6))
    const h = Math.min(renderer.domElement.height, Math.floor((w * c.clientHeight) / c.clientWidth))
    if (h < 1) return
    if (c.width !== w || c.height !== h) {
      c.width = w
      c.height = h
    }
    const aspect = w / h
    const top = (Math.max(this.extent, this.width / aspect) * 1.32) / this.zoom
    Object.assign(this.camera, { left: -top * aspect, right: top * aspect, top, bottom: -top })
    this.camera.updateProjectionMatrix()
    const reduced = calm.matches
    if (this.rig) {
      this.stride = THREE.MathUtils.damp(this.stride, c.dataset.walk === 'yes' ? 1 : 0, 10, dt)
      const time = reduced && this.stride < 0.01 ? 0 : now / 1000
      this.rig.pose({ time, move: this.stride, gait: time * 8.6, forward: 1 })
    }
    const glide = this.pose(now)
    this.lamp.position.set(-1 + glide * 6, 2, 2)
    renderer.getViewport(this.viewport)
    renderer.setViewport(0, 0, w / scale, h / scale)
    try {
      renderer.render(this.scene, this.camera)
      if (!renderer.getContext().isContextLost()) {
        this.ctx.drawImage(renderer.domElement, 0, renderer.domElement.height - h, w, h, 0, 0, w, h)
      }
    } finally {
      // The weapon preview shares the WebGL framebuffer with the game.
      renderer.setViewport(this.viewport)
    }
  }
}
