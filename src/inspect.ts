import { benchBackdrop } from './benchBackdrop.ts'
import type { CampaignHero } from './campaign.ts'
import { curve, KNOT_TIP } from './redKnot.ts'
import type { CircuitRanks } from './clinic.ts'
import { LivRig } from './livRig.ts'
import type { Outfit } from './outfit.ts'
import * as THREE from 'three'
import type { Item } from './progression.ts'
import type { WeaponId } from './combat.ts'
import { gripWrap, GripWinder } from './gripWrap.ts'
import { gunProfiles } from './gunProfiles.ts'
import { partModel, type ModelId } from './makers.ts'
import { lightGuns, modPart, railModel } from './gunModels.ts'
import { BORE_HIGH, hoverPose, leavePose, mounting, mountKnocks, mountPose, mountTime, type HeldPart, type Knock } from './mount.ts'

// Both the held model and its inspection copy use these same decorative sockets.
const box = new THREE.BoxGeometry()
const prism = new THREE.OctahedronGeometry()
const tube = new THREE.CylinderGeometry(0.5, 0.5, 1, 12).rotateX(Math.PI / 2)
const dark = new THREE.MeshStandardMaterial({ color: 0x283641, metalness: 0.48, roughness: 0.5 })
const gold = new THREE.MeshStandardMaterial({ color: 0xd9a355, metalness: 0.5, roughness: 0.31 })
const jade = new THREE.MeshBasicMaterial({ color: 0x61fee1 })
// Cut stones: every face takes the light on its own, over a glow from inside.
const gem = (color: number, emissive: number) =>
  new THREE.MeshStandardMaterial({ color, emissive, metalness: 0.1, roughness: 0.16 })
const ruby = gem(0xff7a3c, 0xa82a08)
const frost = gem(0x8fd4ff, 0x1c5fae)
const emerald = gem(0x61fee1, 0x0f7a66)
// Socket motion stays in gun coordinates. Only the seated mesh is adjusted
// for a carry handle, a crystal rail or the launcher's larger bore.
function seatedPart(id: WeaponId, key: 'magazine' | 'sight' | 'barrel', length: number, model?: ModelId) {
  const part = railModel(key, length, id === 'pistol', model)
  if (key === 'sight') {
    if (id === 'pistol') part.position.z = .045
    if (id === 'shotgun') part.position.y = -.02
    if (id === 'machineGun') part.position.set(0, .091, .15 - length * .25)
    if (id === 'rocket') part.position.set(0, .065, .1 - length * .25)
    if (id === 'prism') part.position.set(0, .037, .05 - length * .25)
    if (id === 'storm') part.position.y = -.105
    if (id === 'longbow') part.position.z = -length * .25
    if (id === 'crossbow') part.position.z = -.27
    if (id === 'blunderbuss') part.position.z = -.095
    if (id === 'chakram') part.position.z = -.1
    if (id === 'revolver') part.position.y = .022
    if (id === 'repeater' || id === 'railgun') part.position.y = .006
  } else if (key === 'barrel' && id === 'rocket') {
    part.scale.set(2.55, 2.55, 1)
    part.position.y = .108 - BORE_HIGH * part.scale.y
  }
  return part
}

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
    if (blade) {
      band.userData.winding = true
      band.add(gripWrap())
    } else for (let n = 0; n < 6; n++)
      piece(band, tube, n % 2 ? gold : dark, 0, 0, (disc ? 0.01 : -0.14) + n * 0.047, 0.116, 0.116, 0.043).rotation.x =
        0.18
    if (!rod) {
      const edge = socket('edge', model),
        guard = socket('guard', model)
      piece(guard, box, gold, 0, 0, 0.24, 0.42, 0.09, 0.08)
      for (const sign of [-1, 1]) piece(guard, prism, emerald, sign * 0.205, 0, 0.24, 0.049, 0.05, 0.077)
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
  if (!blade && !disc && !rod) {
    if (id === 'longbow' || id === 'crossbow' || id === 'chakram') {
      const edge = socket('edge', id === 'chakram' ? root.getObjectByName('action') : root.getObjectByName('magazine'))
      if (id === 'chakram') {
        for(let i=0; i<8; i++) {
          const a = i*Math.PI/4
          piece(edge,prism,jade,.235*Math.sin(a),.089,.32+.235*Math.cos(a),.026,.018,.052).rotation.y=a
        }
      } else {
        piece(edge,prism,jade,0,.088,length-.027,.057,.024,.094)
      }
    }
    // Cord round the grip, which leans back a little on a pistol.
    const small = id === 'pistol'
    const cord = socket('wrap')
    const lean = small ? 0.22 : 0.08
    for (let n = 0; n < 6; n++) {
      const along = 0.055 + n * 0.031
      const band = piece(
        cord,
        box,
        n % 2 ? gold : dark,
        0,
        (small ? -0.02 : 0) - along * Math.cos(lean),
        (small ? -0.005 : -0.03) - along * Math.sin(lean),
        0.074,
        0.021,
        small ? 0.088 : 0.092,
      )
      band.rotation.x = lean + 0.12
    }
  }
  if (!blade && !disc) {
    // Fitted parts are machined models, shown only when the matching mod is mounted.
    const small = id === 'pistol'
    const mount = { bore: rod ? 0 : id === 'rocket' ? .108 : BORE_HIGH, pistol: small, length }
    // A replacement box magazine shares reload motion with the stock one.
    // Keep the magazine parent visible and only hide its original meshes.
    if (magazine && ['pistol', 'rifle', 'smg', 'machineGun', 'repeater', 'railgun', 'flaregun', 'needler', 'slugger', 'arcfork', 'sunjaw', 'thornjack'].includes(id)) {
      for (const child of magazine.children) if (child instanceof THREE.Mesh) child.userData.factoryMagazine = true
    }
    for (const key of ['magazine', 'sight', 'barrel'] as const) {
      const node = socket(key, key === 'magazine' && id !== 'crossbow' ? magazine ?? root : root)
      node.userData.rail = { length, id }
      node.userData.mount = mount
      node.add(seatedPart(id, key, length))
    }
    const muzzle = modPart('muzzle', length, small)
    if (id === 'rocket') muzzle.scale.set(2.4, 2.4, 1)
    muzzle.position.y = mount.bore - BORE_HIGH * muzzle.scale.y
    if (id === 'prism' || id === 'frost') muzzle.position.z = .02
    if (rod) muzzle.position.z = .155
    const tip = socket('muzzle')
    tip.userData.mount = mount
    tip.add(muzzle)
    if (id === 'shotgun') tip.add(modPart('crown', length, small), modPart('needle', length, small))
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
export function fit(root: THREE.Object3D, item?: Item, rune?: string, items?: readonly Item[]) {
  root.traverse((m) => {
    if (m.userData.factoryMagazine) m.visible = !item?.mods.magazine
    if (m.name === 'factory-scope') m.visible = !item?.mods.sight
    if (!m.name.startsWith('fitting-')) return
    const key = m.name.substring(8)
    if (m.userData.rail && (key === 'barrel' || key === 'sight' || key === 'magazine') && item?.mods[key]) {
      const part = items?.find(i => i.id === item.mods[key])
      const model = part && partModel(part.kind)?.slot === key ? part.kind as ModelId : undefined
      if (m.userData.model !== model) {
        const { length, id } = m.userData.rail
        m.clear().add(seatedPart(id, key, length, model))
        m.userData.model = model
      }
    }
    if (key === 'muzzle' && m.children.length === 3) {
      const shape = item?.choke === 'crown' ? 1 : item?.choke === 'needle' ? 2 : 0
      m.children.forEach((part, i) => {
        part.visible = i === shape
      })
    }
    m.visible =
      key === 'fire'
        ? rune === 'ember-rune'
        : key === 'ice'
          ? rune === 'frost-rune'
          : !!item?.mods[key as keyof Item['mods']]
  })
}

export interface HeldWeapon {
  id: WeaponId
  model: THREE.Object3D
  /** Horizontal centre and width of the inspection pose, in metres. */
  side: number
  span: number
}

export function heldWeapon(id: WeaponId, source: THREE.Object3D, item: Item, rune?: string, items?: readonly Item[]): HeldWeapon {
  const model = displayModel(source, item, rune, items)
  if (id === 'katana') return { id, model, side: .085, span: 1.23 }
  if (id === 'longbow') return {id,model,side:0,span:1.75}
  // With the barrel angled across Liv, the extra length of a fitted muzzle
  // shifts both the edge of frame and its centre. Leave room for the stock.
  const length = id === 'storm' ? 1.3 : id === 'sun' ? .64 : gunProfiles[id].length + (item.mods.muzzle ? .216 : 0)
  return { id, model, side: .2 - .42 * length, span: .94 + .76 * length }
}

/** A temporary copy shares its meshes and materials with the combat prop.
 * Socket visibility and moving parts belong to the inspected inventory item. */
export function displayModel(model: THREE.Object3D, item: Item, rune?: string, items?: readonly Item[]) {
  const clone = model.clone()
  // Inspection can open after a death mid-reload. Display a fully seated prop.
  for (const name of ['action', 'magazine']) {
    const part = clone.getObjectByName(name)
    part?.position.set(0, 0, 0)
    part?.rotation.set(0, 0, 0)
    if (part && (item.kind === 'longbow' || item.kind === 'crossbow')) { part.scale.z=1; part.visible=true }
  }
  clone.visible = true
  fit(clone, item, rune, items)
  return clone
}

// Use a dedicated lit scene in the existing WebGL buffer. The world and
// its camera stay untouched, even when the preview fills a phone screen.
const calm = matchMediaSafe('(prefers-reduced-motion: reduce)')
function matchMediaSafe(query: string) {
  return typeof matchMedia === 'undefined' ? { matches: true } : matchMedia(query)
}
/** What a part is doing: held before its place, being fitted, or going away again. */
type Move = { how: 'hover' | 'mount' | 'leave' | 'fly'; since: number; knocks: number; from?: HeldPart; previewId?: string }
type Socket = { key: string; node: THREE.Object3D; middle: THREE.Vector3; bounds: THREE.Box3; bands: THREE.Object3D[] }
/** Laid on bit by bit instead of moved as one. */
const LAID = new Set(['wrap', 'edge'])
const LEAVE = 0.38
const FLY = 0.52
export class Inspection {
  private readonly viewport = new THREE.Vector4()
  private scene = new THREE.Scene()
  private camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 30)
  private pivot = new THREE.Group()
  private canvas?: HTMLCanvasElement
  private ctx?: CanvasRenderingContext2D | null
  private rig?: LivRig
  private held?: HeldWeapon
  private stride = 0
  angle = 0
  pitch = 0.1
  zoom = 1
  private readonly bench = benchBackdrop()
  private closeUp = 0
  private focusWeapon = false
  knock?: (key: string, knock: Knock) => void
  /** How much nearer the lens has gone, to the part that is being fitted. */
  near = 1
  private kicked = 9
  private force = 1
  private lastId = ''
  private lastTime = 0
  private start = 0
  /** Half its height and half its length, in metres. */
  extent = 1
  width = 1
  private mounted = new Map<string, string>()
  /** Parts on the move. They go on through a new drawing of the page. */
  private readonly moves = new Map<string, Move>()
  private readonly sockets: Socket[] = []
  private winder?: GripWinder
  private action?: THREE.Object3D
  private assembly?: { sleeve: THREE.Object3D; tip: THREE.Object3D }
  private focus = 0
  private selected?: string
  private holdUntil = 0
  private readonly rest = new THREE.Vector3()
  private readonly framed = new THREE.Box3()
  private readonly seated = new THREE.Box3()
  private readonly fittingScale = new THREE.Vector3()
  private readonly frameSize = new THREE.Vector3()
  private readonly spot = new THREE.Vector3()
  private readonly there = new THREE.Vector3()
  private readonly pose3 = mounting()
  private lamp = new THREE.DirectionalLight(0xffe6bf, 4)
  constructor() {
    const rim = new THREE.DirectionalLight(0x67eefc, 3.8)
    rim.position.set(1, 2, -3)
    this.lamp.position.set(-1, 2, 2)
    this.scene.background = new THREE.Color(0x07121a)
    this.scene.add(this.bench.mat, this.pivot, new THREE.HemisphereLight(0xfaffff, 0x656e83, 1.6), this.lamp, rim)
    this.camera.position.z = 5
  }
  /** It leaves the world again. */
  clear() {
    if (!this.canvas) return
    this.ctx = null
    this.canvas = undefined
    this.winder?.spool.removeFromParent()
    this.held?.model.removeFromParent()
    this.held = undefined
    this.focusWeapon = false
    this.closeUp = 0
    this.sockets.length = 0
    this.lastId = ''
    this.assembly = undefined
    this.selected = undefined
    this.holdUntil = 0
    this.moves.clear()
    this.pivot.position.set(0, 0, 0)
    this.kicked = 9
    this.near = 1
    this.focus = 0
  }
  /** The whole weapon takes the blow of the part that was driven home. */
  kick(force = 1) {
    this.kicked = 0
    this.force = force
  }
  /** `trial` is the socket of a part she is only trying. It hangs before its place until she says yes. */
  set(canvas: HTMLCanvasElement, model: THREE.Object3D, item: Item, rune?: string, trial?: string, items?: readonly Item[], focus?: string, install?: string) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { alpha: false })
    this.start = performance.now()
    this.lastTime = this.start - 34
    const previous = this.sockets.find(s => this.moves.get(s.key)?.how === 'hover')
    const lastTrial = previous && this.moves.get(previous.key)?.previewId
    this.winder?.spool.removeFromParent()
    this.pivot.clear()
    if (item.id !== this.lastId) {
      this.angle = 0
      this.pitch = item.kind === 'sun' || item.kind === 'storm' ? 0.95 : 0.2
      this.zoom = 1
    }
    const opened = this.lastId !== item.id
    if (opened) {
      this.focus = this.holdUntil = 0
      this.kicked = 9
      this.near = 1
      this.pivot.position.set(0, 0, 0)
      this.mounted.clear()
      this.moves.clear()
    }
    this.lastId = item.id
    const now = this.start
    const keyOf = (slot?: string) => slot === 'rune' ? (rune === 'frost-rune' ? 'ice' : 'fire') : slot
    const tried = keyOf(trial)
    const fitting = keyOf(install)
    this.selected = keyOf(focus)
    if (tried || this.selected) this.holdUntil = 0
    const clone = displayModel(model, item, rune, items)
    const turn = new THREE.Group()
    turn.rotation.y = Math.PI / 2
    turn.add(clone)
    turn.updateMatrixWorld(true)
    const bounds = new THREE.Box3()
    this.sockets.length = 0
    this.action = clone.getObjectByName('action')
    this.fittingScale.copy(clone.scale)
    this.assembly = undefined
    // Keep the installed identities separate from the trial. "Original"
    // should restore it silently and should never strike a fitting hammer.
    const mounted = tried ? new Map(this.mounted) : new Map<string, string>()
    if (previous && previous.key !== tried) this.moves.delete(previous.key)
    clone.traverse((node) => {
      if (!node.name.startsWith('fitting-')) return
      const key = node.name.slice(8)
      const before = this.moves.get(key)
      const start = (how: Move['how']) => {
        if (before?.how !== how || fitting === key) this.moves.set(key, { how, since: now, knocks: 0 })
      }
      if (node.visible) {
        const id = (key === 'ice' || key === 'fire' ? item.runeId : item.mods[key as keyof Item['mods']]) ?? key
        const tuning = item.patterns?.[key as keyof NonNullable<Item['patterns']>]
        const identity = key === 'muzzle' ? id + '-' + (item.choke ?? 'echo') : tuning ? id + ':tuned' : id
        if (key === tried) {
          start('hover')
          this.moves.get(key)!.previewId = id
          // A fast tap on Fit can arrive before the first rendered preview.
          // Start it at the same approach pose as the first visible frame.
          if (previous?.key === key && before?.how === 'hover') {
            node.position.copy(previous.node.position)
            node.scale.copy(previous.node.scale)
          } else {
            const out = hoverPose(key, 0, this.pose3, node.userData.mount)
            node.position.set(out.x, out.y, out.z)
            node.scale.setScalar(out.size)
          }
        } else {
          mounted.set(key, identity)
          // Switching slots, clearing a filter and Original all cancel the
          // trial. Only committing the same candidate should play a fitting.
          const restored = previous?.key === key && lastTrial !== id
          if ((!restored && this.mounted.get(key) !== identity) || fitting === key) {
            // Already wound silk is part of the grip when the bench opens.
            const entering = opened && fitting !== key
            if (!entering || !node.userData.winding) start(entering ? 'fly' : 'mount')
            if (!opened && previous?.key === key) {
              const { position: { x, y, z }, scale } = previous.node
              this.moves.get(key)!.from = { x, y, z, size: scale.x }
            } else if (this.mounted.get(key) === id || this.mounted.get(key) === id + ':tuned') {
              this.moves.get(key)!.from = { x: 0, y: 0, z: 0, size: 1 }
            }
          }
        }
      } else if (!tried && this.mounted.has(key) && !opened) {
        node.visible = true
        start('leave')
      } else if (key !== this.selected) return
      if (key !== tried) {
        node.position.set(0, 0, 0)
        node.scale.setScalar(1)
      }
      node.rotation.set(0, 0, 0)
      const bands = LAID.has(key) && !node.userData.winding ? [...node.children] : []
      this.sockets.push({ key, node, middle: new THREE.Vector3(), bounds: new THREE.Box3(), bands })
    })
    // A silencer already screwed onto the barrel travels with that assembly.
    const tip = clone.getObjectByName('fitting-muzzle')
    const sleeve = clone.getObjectByName('fitting-barrel')
    if (tip?.visible && sleeve?.visible && !this.moves.has('muzzle') && this.moves.has('barrel'))
      this.assembly = { sleeve, tip }
    for (const { bands } of this.sockets) for (const band of bands) band.userData.size = band.scale.toArray()
    turn.traverseVisible((node) => {
      if (node instanceof THREE.Mesh) {
        if (!node.geometry.boundingBox) node.geometry.computeBoundingBox()
        bounds.union(node.geometry.boundingBox.clone().applyMatrix4(node.matrixWorld))
      }
    })
    this.mounted = mounted
    turn.position.copy(bounds.getCenter(new THREE.Vector3())).negate()
    const mesh = new THREE.Box3(), meshFrame = new THREE.Matrix4()
    for (const { key, node, middle, bounds: own } of this.sockets) {
      // Hidden choke variants can be longer than the fitted one.
      // A selected empty rail still has a destination. Measure the seated
      // geometry once here, never the temporary pose of a moving part.
      for (const part of node.children) part.traverseVisible(child => {
        if (!(child instanceof THREE.Mesh)) return
        if (!child.geometry.boundingBox) child.geometry.computeBoundingBox()
        own.union(mesh.copy(child.geometry.boundingBox!).applyMatrix4(child.matrixWorld))
      })
      own.getCenter(middle).add(turn.position)
      // Cache the box relative to its socket so non-uniform weapon scales
      // and the part's own rotation both survive the preview transform.
      own.applyMatrix4(meshFrame.copy(node.matrixWorld).invert())
      // The moving reel is a bench tool, outside the fitted part's bounds.
      if (node.userData.winding && this.moves.has(key)) {
        const wind = this.winder ??= new GripWinder()
        const silk = node.children[0] as THREE.Mesh
        silk.geometry = wind.cloth
        node.add(wind.spool)
      }
    }
    const size = bounds.getSize(new THREE.Vector3())
    this.extent = Math.max(0.15, size.y / 2, size.z * 0.23)
    this.width = Math.max(.12, size.x / 2)
    this.pivot.add(turn)
    this.controls(canvas)
  }
  setBody(canvas: HTMLCanvasElement, worn: Outfit, ranks: CircuitRanks, held?: HeldWeapon, hero: CampaignHero = 'liv') {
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
    this.lastTime = this.start - 34
    this.rig.fieldLook(hero)
    this.rig.dress(worn, ranks)
    this.watch(canvas, held)
    if (held) this.rig.right.add(held.model)
  }
  private watch(canvas: HTMLCanvasElement, held?: HeldWeapon) {
    if (this.held !== held) this.held?.model.removeFromParent()
    const focus = !!held && canvas.dataset?.framing !== 'body'
    if (held?.id !== this.held?.id || focus !== this.focusWeapon) {
      this.angle = focus ? 0 : -.18
      this.pitch = .08
      this.zoom = 1
    }
    this.focusWeapon = focus
    this.held = held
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
  /** Advance the close-up and the sounds from the same clock. */
  animate(now: number, dt: number, reduced = calm.matches) {
    this.kicked += dt
    this.pose(now, reduced)
    if (reduced) {
      this.focus = 0
      this.kicked = 9
      this.near = 1
      this.pivot.position.set(0, 0, 0)
      return
    }
    const k = this.kicked
    const { force } = this
    this.pivot.rotation.z += k < 0.5 ? 0.09 * force * Math.sin(k * 30) * Math.exp(-k * 8) : 0
    // The lens leans in to where the work is done, and the part comes to the middle of the window.
    let wants = 0
    let moving: Socket | undefined
    let approach = 1
    for (const socket of this.sockets) {
      const { key, middle, node } = socket
      const move = this.moves.get(key)
      const mounting = move?.how === 'mount'
      const preview = move?.how === 'hover'
      const weight = mounting ? 1 : preview ? .72 : key === this.selected ? .49 : 0
      if (weight <= wants) continue
      wants = weight
      this.there.copy(middle)
      moving = undefined
      if (preview || mounting) {
        // Keep the jaws of the magazine well, the rail or the muzzle and
        // the approaching part in view together. Follow the last turn.
        const delta = this.offset(node.position)
        // The socket origin describes a circle when threaded. Track the
        // centre of the bore instead, or the camera bobs on every turn.
        if (key === 'muzzle' || key === 'barrel') {
          const bore = node.userData.mount.bore
          delta.y -= bore * (1 - Math.cos(node.rotation.z))
          delta.z += bore * Math.sin(node.rotation.z)
        }
        if (node.userData.mount || node.userData.winding) {
          moving = socket
          approach = preview ? THREE.MathUtils.smoothstep(now - move.since, 0, 250) : 1
          delta.x *= this.fittingScale.z
          delta.y *= this.fittingScale.y
          delta.z *= this.fittingScale.x
        }
        this.there.addScaledVector(delta, key === 'magazine' ? .62 : .5)
        if (key === 'sight') this.there.y -= .044
        if (key === 'magazine') this.there.y -= .019
        this.frameSize.set(Math.abs(delta.x), Math.abs(delta.y), Math.abs(delta.z))
      } else this.frameSize.set(0, 0, 0)
      this.rest.copy(this.there)
      if (mounting) this.holdUntil = move.since + mountTime(key) * 1000 + 420
    }
    if (!wants && now < this.holdUntil) wants = 1
    this.spot.lerp(this.rest, this.focus < .02 ? 1 : 1 - Math.exp(-dt * 17))
    this.focus += (wants - this.focus) * (1 - Math.exp(-dt * (wants > this.focus ? 9 : 4.8)))
    // Limit zoom for tall parts while there is still space between them and the gun.
    const gap = Math.max(this.frameSize.y / this.extent, this.frameSize.x / this.width)
    this.near = 1 + this.focus * Math.max(.38, 1.03 - gap * .61)
    this.there.copy(this.spot).applyEuler(this.pivot.rotation)
    this.pivot.position.copy(this.there).multiplyScalar(-Math.min(.94, this.focus * 1.22))
    this.pivot.position.y += k < 0.5 ? -0.05 * force * Math.sin(k * 34) * Math.exp(-k * 9) : 0
    // Keep the entire moving attachment inside the stage and clear of
    // the bottom caption. Reuse its seated box, never rescan the meshes.
    if (moving && this.zoom === 1 && this.canvas) {
      const w = this.canvas.clientWidth, h = this.canvas.clientHeight
      if (w > 0 && h > 0) {
        moving.node.updateWorldMatrix(true, false)
        this.framed.copy(moving.bounds).applyMatrix4(moving.node.matrixWorld)
        if (moving.node.userData.winding && this.winder?.spool.visible) {
          const { position, scale } = this.winder.spool
          this.seated.setFromCenterAndSize(position, this.away.set(.034, .112, .112).multiplyScalar(scale.x))
          this.framed.union(this.seated.applyMatrix4(moving.node.matrixWorld))
        }
        // The socket has an identity transform when seated. Include the
        // destination too, so a detached magazine never floats alone.
        if (moving.node.parent)
          this.framed.union(this.seated.copy(moving.bounds).applyMatrix4(moving.node.parent.matrixWorld))
        const { min, max } = this.framed
        const space = Math.min(36, h * .25)
        const scale = this.pixelsPerMetre(w, h)
        const fit = Math.min(scale, w * .92 / (max.x - min.x), (h * .96 - space) / (max.y - min.y))
        this.near *= fit / scale
        const shift = this.pivot.position
        shift.x += approach * THREE.MathUtils.clamp(0, -w * .46 / fit - min.x, w * .46 / fit - max.x)
        shift.y += approach * THREE.MathUtils.clamp(0, (space - h / 2) / fit - min.y, h * .46 / fit - max.y)
      }
    }
  }
  /** Turned by the hand, with a slow sway of its own. Parts that are new come in, each in its own way. */
  private pose(now: number, reduced = calm.matches) {
    const at = Math.max(this.start, now)
    this.pivot.rotation.set(
      this.pitch,
      this.angle + (reduced ? 0 : 0.16 * Math.sin(now * 0.001)),
      this.rig ? 0 : 0.08,
      'YXZ',
    )
    if (this.action) this.action.position.z = 0
    for (const socket of this.sockets) {
      const { key, node, bands } = socket
      const move = this.moves.get(key)
      if (!move) continue
      const t = reduced ? 9 : (at - move.since) / 1000
      const out = this.pose3
      if (move.how === 'hover') {
        // Reduced motion shows the complete seated preview without the
        // close-up. The floating pose could otherwise be off the screen.
        if (reduced) mountPose(key, t, out)
        else hoverPose(key, t, out, node.userData.mount)
      } else if (move.how === 'leave') {
        leavePose(key, t / LEAVE, out, node.userData.mount)
        if (t >= LEAVE) {
          node.visible = false
          this.moves.delete(key)
        }
      } else if (move.how === 'fly') {
        mountPose(key, 9, out)
        const far = (1 - Math.min(1, t / FLY)) ** 3
        out.y = far * (key === 'magazine' ? -0.47 : key === 'sight' ? 0.51 : 0.23)
        out.z = far * (key === 'muzzle' ? 0.55 : 0.085)
        if (t >= FLY) this.moves.delete(key)
      } else {
        mountPose(key, t, out, move.from, node.userData.mount)
        const knocks = mountKnocks(key)
        if (reduced) move.knocks = knocks.length - 1
        while (move.knocks < knocks.length && t >= knocks[move.knocks]![0]) {
          const knock = knocks[move.knocks++]!
          if (!reduced && knock[1] > 0.3) this.kick(knock[1])
          this.knock?.(key, knock)
        }
        // The slide runs back and forward once the rounds are in.
        if (key === 'magazine' && this.action)
          this.action.position.z = -0.075 * Math.sin(Math.PI * Math.max(0, Math.min(1, (t - 0.66) / 0.13)))
        if (t >= mountTime(key)) this.moves.delete(key)
      }
      if (node.userData.winding)
        this.winder!.pose(out, reduced ? 'fly' : move.how, move.how === 'leave' ? t / LEAVE : t, move.from)
      node.position.set(out.x, out.y, out.z)
      node.rotation.set(out.nod, 0, out.roll)
      node.scale.setScalar(Math.max(0.001, out.size))
      for (const [i, band] of bands.entries()) {
        const [x, y, z] = band.userData.size as [number, number, number]
        const here = Math.max(0, Math.min(1, out.laid * bands.length - i))
        const wide = key === 'wrap' ? 1 + 1.5 * (1 - here) ** 2 : here
        band.visible = here > 0
        band.scale.set(x * wide, y * wide, key === 'wrap' ? z : z * here)
        if (key === 'wrap') band.rotation.z = (1 - here) * 7
      }
    }
    if (this.assembly) {
      const { sleeve, tip } = this.assembly
      if (sleeve.visible) {
        tip.position.copy(sleeve.position)
        tip.quaternion.copy(sleeve.quaternion)
      } else {
        tip.position.set(0, 0, 0)
        tip.quaternion.identity()
      }
    }
  }
  /** The model looks along x in the window, so its own z is across. */
  private offset({ x, y, z }: { x: number; y: number; z: number }) {
    return this.away.set(z, y, -x)
  }
  private readonly away = new THREE.Vector3()
  pixelsPerMetre(w: number, h: number) {
    return Math.min(w * .43 / this.width, h * .37 / this.extent) * this.zoom * this.near
  }
  render(renderer: THREE.WebGLRenderer, now: number) {
    const c = this.canvas
    if (!c || !this.ctx) return
    if (!c.isConnected) return this.clear()
    const target = Number(this.focusWeapon)
    const active = this.moves.size || Math.abs(this.focus - (this.selected ? .49 : 0)) > .01 ||
      Math.abs(target - this.closeUp) > .005 || this.stride > .01 || c.dataset.walk === 'yes'
    if (!c.clientWidth || now - this.lastTime < (active ? 15 : 33)) return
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
    const reduced = calm.matches
    let top: number, feet: number | undefined
    if (this.rig) {
      // An equipped prop stays in her hand for the head-to-toe view.
      // Selecting a weapon moves the lens in, never the world camera.
      this.closeUp = reduced ? target : THREE.MathUtils.damp(this.closeUp, target, 12, dt)
      const span = (this.held?.span ?? this.width * 2) / (2 * aspect)
      const full = Math.max(1.13, span)
      const focus = Math.max(.81, span)
      top = THREE.MathUtils.lerp(full, focus, this.closeUp) / this.zoom
      const centre = .97 + .32 * this.closeUp
      feet = .5 + centre / (2 * top)
      this.stride = THREE.MathUtils.damp(this.stride, c.dataset.walk === 'yes' ? 1 : 0, 10, dt)
      const time = reduced && this.stride < 0.01 ? 0 : now / 1000
      this.rig.root.position.set(-(this.held?.side ?? 0), -centre, 0)
      this.rig.pose({ time, move: this.stride, gait: time * 8.6, forward: 1, weapon: this.held?.id, display: !!this.held })
      this.pose(now)
    } else {
      this.animate(now, dt, reduced)
      top = h / (2 * this.pixelsPerMetre(w, h))
    }
    this.bench.frame(c.clientWidth, c.clientHeight, feet)
    Object.assign(this.camera, { left: -top * aspect, right: top * aspect, top, bottom: -top })
    this.camera.updateProjectionMatrix()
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
