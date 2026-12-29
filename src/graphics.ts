import * as THREE from 'three'
import type { WebGLRenderer } from 'three'
import { stabilizeShadowCaster } from './shadowDepth.ts'
import './shading.ts'

/**
 * Three asks the driver for its unpack settings before every partial texture upload, and
 * the bones of the creatures are such an upload in every frame. Where drawing lives in a
 * process of its own, as on phones, a question like that waits until all drawing so far is
 * done. The answers are only what was set last, so remember them.
 */
export function rememberUnpacking(gl: WebGL2RenderingContext) {
  const known = new Map<number, number>()
  const reset = () => {
    for (const name of [
      gl.UNPACK_ROW_LENGTH,
      gl.UNPACK_SKIP_PIXELS,
      gl.UNPACK_SKIP_ROWS,
      gl.UNPACK_SKIP_IMAGES,
      gl.UNPACK_IMAGE_HEIGHT,
    ])
      known.set(name, 0)
  }
  reset()
  const store = gl.pixelStorei.bind(gl)
  const ask = gl.getParameter.bind(gl)
  gl.pixelStorei = (name: number, value: number | boolean) => {
    if (known.has(name)) {
      if (known.get(name) === value) return
      known.set(name, Number(value))
    }
    store(name, value)
  }
  gl.getParameter = (name: number) => known.get(name) ?? ask(name)
  gl.canvas.addEventListener('webglcontextrestored', reset)
}

type Program = { usedTimes: number; isReady(): boolean; getUniforms(): unknown; getAttributes(): unknown }
const kept = new WeakSet<Program>()
/**
 * Shaders belong to the game, not to a place. Without this the last material of a sector
 * takes its shaders with it, and the next sector builds the very same ones again.
 */
export function keepPrograms(renderer: WebGLRenderer) {
  for (const program of (renderer.info.programs ?? []) as unknown as Program[])
    if (!kept.has(program)) {
      kept.add(program)
      program.usedTimes++
    }
}

const primed = new WeakSet<Program>()
/**
 * A shader's first use asks the driver for the place of every one of its inputs. Ask ahead, a few
 * milliseconds at a time, so a new creature or sector does not put dozens of questions in one frame.
 */
export async function primePrograms(renderer: WebGLRenderer) {
  keepPrograms(renderer)
  // Give up after a while: a shader the driver never finishes is then simply met when it is needed.
  for (let turn = 0; turn < 900; turn++) {
    const end = performance.now() + 2.5
    let waiting = false
    for (const program of (renderer.info.programs ?? []) as unknown as Program[]) {
      if (primed.has(program)) continue
      waiting = true
      if (performance.now() > end) break
      if (!program.isReady()) continue
      program.getUniforms()
      program.getAttributes()
      primed.add(program)
    }
    if (!waiting) return
    await new Promise((next) => setTimeout(next, 5))
  }
}

/** Any target will do: it tells the renderer that the picture is not the screen, as in a real shadow pass. */
let elsewhere: THREE.WebGLRenderTarget | undefined
/**
 * `compile` builds what the camera sees and forgets the shadow. Without this the first shadow of every new
 * creature is built in the middle of the fight.
 */
export function compileShadows(
  renderer: WebGLRenderer,
  root: THREE.Object3D,
  camera: THREE.Camera,
  scene: THREE.Scene,
) {
  const casters = new Map<THREE.Material, THREE.Mesh>()
  root.traverse((o) => {
    stabilizeShadowCaster(o)
    const mesh = o as THREE.Mesh
    const depth = mesh.customDepthMaterial as THREE.MeshDepthMaterial | undefined
    if (!mesh.isMesh || !mesh.castShadow || !depth || casters.has(depth)) return
    const skin = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial
    // The same choices the shadow pass makes: outsides cast with their backs.
    depth.side =
      skin.shadowSide ??
      (skin.side === THREE.DoubleSide ? skin.side : skin.side === THREE.FrontSide ? THREE.BackSide : THREE.FrontSide)
    depth.alphaTest = skin.alphaTest
    depth.map = skin.map
    depth.alphaMap = skin.alphaMap
    // The caster itself, seen with another material.
    casters.set(depth, Object.create(mesh, { material: { value: depth } }) as THREE.Mesh)
  })
  if (!casters.size) return
  const before = renderer.getRenderTarget(),
    { fog } = scene
  // A shadow pass knows no fog and no screen; both are part of what makes a shader another shader.
  scene.fog = null
  renderer.setRenderTarget((elsewhere ??= new THREE.WebGLRenderTarget(1, 1)))
  renderer.compile(crowd([...casters.values()]), camera, scene)
  renderer.setRenderTarget(before)
  scene.fog = fog
}
/** What sets one shader apart from another, as far as the thing it is drawn on goes. */
function looks(o: THREE.Mesh) {
  const { geometry, material } = o,
    { isInstancedMesh, instanceColor } = o as unknown as THREE.InstancedMesh
  return [
    (Array.isArray(material) ? material : [material]).map((m) => m.uuid).join('+'),
    isInstancedMesh ? (instanceColor ? 2 : 1) : 0,
    (o as unknown as THREE.SkinnedMesh).isSkinnedMesh,
    geometry?.attributes.color?.itemSize,
    !!geometry?.attributes.tangent,
    !!geometry?.attributes.uv1,
  ].join()
}
/** Build every shader `root` needs in `scene`, its shadow too, a few at a time so that no frame has to wait. */
export async function buildShaders(
  renderer: WebGLRenderer,
  root: THREE.Object3D,
  camera: THREE.Camera,
  scene: THREE.Scene,
) {
  const kinds = new Map<string, THREE.Mesh>()
  root.traverse((o) => {
    if ((o as THREE.Mesh).material) kinds.set(looks(o as THREE.Mesh), o as THREE.Mesh)
  })
  const things = [...kinds.values()]
  let end = performance.now() + 4
  for (let i = 0; i < things.length; ) {
    const few = things.slice(i, (i += 4))
    renderer.compile(crowd(few), camera, scene)
    if (performance.now() < end) continue
    await new Promise((next) => setTimeout(next, 0))
    end = performance.now() + 4
  }
  if (renderer.shadowMap.enabled) compileShadows(renderer, root, camera, scene)
  await primePrograms(renderer)
}
/** A few things that hang together nowhere, as `compile` wants to see them. */
const crowd = (list: readonly THREE.Object3D[]) =>
  ({
    traverse: (visit: (o: THREE.Object3D) => void) => list.forEach(visit),
    traverseVisible: () => undefined,
  }) as unknown as THREE.Object3D

type Drawable = THREE.Object3D & { geometry?: THREE.BufferGeometry }
/** Shapes the graphics chip has been sent this way. A shape thrown away is never drawn again under the same name. */
const sent = new WeakSet<THREE.BufferGeometry>()
/**
 * The first picture of a place sends every shape and every picture on it to the graphics chip. Do it a few at a
 * time into a single hidden pixel, the ones behind the camera as well, so nothing is left to send when she turns.
 * Give each step to a frame of its own. Leaving early puts everything back.
 */
export function* unpackScene(renderer: WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
  const things: { o: Drawable; mask: number; culled: boolean; fresh: boolean }[] = []
  // Through layers, not by hiding: a light that is hidden changes the shader of everything it shines on.
  scene.traverseVisible((o) => {
    const { geometry } = o as Drawable
    if (!geometry || !o.layers.mask) return
    things.push({ o, mask: o.layers.mask, culled: o.frustumCulled, fresh: !sent.has(geometry) })
  })
  const fresh = things.filter((thing) => thing.fresh)
  for (const { o } of things) {
    o.layers.mask = 0
    o.frustumCulled = false
  }
  const { shadowMap } = renderer,
    { autoUpdate, needsUpdate } = shadowMap
  try {
    for (let i = 0; i < fresh.length; ) {
      const from = i
      // By weight: one meadow of thirteen thousand tufts is a step of its own, thirty stones are another.
      for (let bytes = 0; i < fresh.length && i - from < 14 && bytes < 600_000; i++) {
        const { o, mask } = fresh[i]!
        o.layers.mask = mask
        sent.add(o.geometry!)
        bytes += weight(o)
      }
      shadowMap.autoUpdate = false
      // Once, so that a new sun has a map to look up. The shadows themselves come with the first picture.
      shadowMap.needsUpdate = !from
      drawPixel(renderer, scene, camera)
      shadowMap.autoUpdate = autoUpdate
      shadowMap.needsUpdate = needsUpdate
      for (let k = from; k < i; k++) fresh[k]!.o.layers.mask = 0
      yield
    }
  } finally {
    for (const { o, mask, culled } of things) {
      o.layers.mask = mask
      o.frustumCulled = culled
    }
  }
}
function weight(o: Drawable) {
  let bytes = (o as THREE.InstancedMesh).instanceMatrix?.array.byteLength ?? 0
  for (const attribute of Object.values(o.geometry!.attributes)) bytes += attribute.array?.byteLength ?? 0
  return bytes
}
/**
 * Tell how long the shadows of each picture took and how many drawings they were. They are made in the middle of
 * `render`, before the renderer starts counting.
 */
export function watchShadows(renderer: WebGLRenderer, tell: (ms: number, calls: number) => void) {
  const { shadowMap, info } = renderer
  const draw = shadowMap.render.bind(shadowMap)
  shadowMap.render = (...lights: Parameters<typeof draw>) => {
    if (!shadowMap.enabled || (!shadowMap.autoUpdate && !shadowMap.needsUpdate)) return
    const from = performance.now(),
      before = info.render.calls
    draw(...lights)
    tell(performance.now() - from, info.render.calls - before)
  }
}
/** A picture with everything in it but the painting: one pixel in the corner. */
export function drawPixel(renderer: WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
  renderer.setScissorTest(true)
  renderer.setScissor(0, 0, 1, 1)
  renderer.render(scene, camera)
  renderer.setScissorTest(false)
}

/**
 * Decide once per frame whether to keep the last picture behind an overlay.
 * A dialog needs live frames through its opening animation. Full covers can
 * reuse immediately. Changes to the drawing buffer always need a fresh frame.
 */
export class Backdrop {
  private since?: number
  private count = 0

  refresh() {
    this.count = -1
  }

  close() {
    this.since = undefined
  }

  reuse(now: number, cover: 'dialog' | 'full' | 'none') {
    if (cover === 'none') return false
    if (cover === 'dialog') {
      this.since ??= now
      if (now - this.since < 600) return false
    }
    return ++this.count % 8 !== 0
  }
}

/** The ground the camera sees, as the world keeps it. */
type Seen = { left: number; right: number; near: number; far: number }
/** How far outside the picture something can stand and still throw its shadow into it. */
const REACH = 11

/**
 * What need not be drawn right now. The renderer picks a shader and sets all its numbers even for a pool with
 * nothing in it, once for the picture and once for the shadow; that was half of all it did in a quiet fight. And
 * the sun lights far more ground than the camera sees, so it drew the shadow of every rock on fifty metres.
 * A mesh on no layer is passed over by both, and its `visible` stays with whoever owns it.
 */
export class Idle {
  private readonly pools: THREE.InstancedMesh[] = []
  private readonly far: THREE.Mesh[] = []
  private readonly ball = new THREE.Sphere()
  private left = Infinity
  private near = Infinity
  private right = -Infinity
  private farEdge = -Infinity

  /** Everything back on its layer, for a picture that must have it all. */
  wake() {
    for (const mesh of this.pools) mesh.layers.mask = 1
    for (const mesh of this.far) mesh.layers.mask = 1
    this.pools.length = this.far.length = 0
    this.left = this.near = Infinity
    this.right = this.farEdge = -Infinity
  }
  /** Now and then: which pools there are, and what stands too far away to matter. */
  gather(scene: THREE.Scene, seen?: Seen, refreshShadows = false) {
    this.wake()
    this.left = seen?.left ?? Infinity
    this.near = seen?.near ?? Infinity
    this.right = seen?.right ?? -Infinity
    this.farEdge = seen?.far ?? -Infinity
    const known = seen && Number.isFinite(seen.left) && seen.right > seen.left
    const visit = (o: THREE.Object3D, parentVisible: boolean) => {
      const visible = parentVisible && o.visible
      for (let i = 0; i < o.children.length; i++) visit(o.children[i], visible)
      // New casters also include held weapons and pools currently off layer 0.
      if (refreshShadows) stabilizeShadowCaster(o)
      const mesh = o as THREE.InstancedMesh
      if (!mesh.isMesh || mesh.layers.mask !== 1) return
      if (mesh.isInstancedMesh) {
        this.pools.push(mesh)
        return
      }
      // Holstered weapons deliberately skip transform updates. Their last
      // position can be a whole sector away when the player draws one.
      if (!visible || !known || !mesh.castShadow || !mesh.frustumCulled || (o as THREE.SkinnedMesh).isSkinnedMesh) return
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere()
      const { center, radius } = this.ball.copy(mesh.geometry.boundingSphere!).applyMatrix4(mesh.matrixWorld)
      const reach = radius + REACH
      if (
        center.x > seen.left - reach &&
        center.x < seen.right + reach &&
        center.z > seen.near - reach &&
        center.z < seen.far + reach
      )
        return
      mesh.layers.mask = 0
      this.far.push(mesh)
    }
    visit(scene, true)
  }
  /** Before every picture. */
  skip(scene: THREE.Scene, seen?: Seen) {
    if (seen && (Math.abs(seen.left - this.left) > 5 || Math.abs(seen.near - this.near) > 5 ||
                 Math.abs(seen.right - this.right) > 5 || Math.abs(seen.far - this.farEdge) > 5)) this.gather(scene, seen)
    for (const pool of this.pools) pool.layers.mask = pool.count > 0 ? 1 : 0
  }
}

/**
 * Picks the sharpness a phone can hold. It goes down when two stretches in a row were slow. It goes up again only
 * where nobody sees the canvas change its size, behind the cover of a new place, one step at a time, and only
 * after a long stretch at full pace. A step that proved too much stays closed for the visit.
 */
export class Sharpness {
  private readonly steps: number[]
  private at: number
  private sum = 0
  private count = 0
  private slow = 0
  private held = 0
  private top = 0
  private fastest = Infinity
  /** The quickest pace this screen has shown. A phone saving power runs at 30, and that is not our load. */
  private floor = Infinity

  /** `steps` from the sharpest down. `start` is where this device ended last time, `closed` what it could not hold. */
  constructor(steps: readonly number[], start: number, closed = Infinity) {
    this.steps = steps.filter((s, i, all) => !i || s < all[i - 1]! - 0.02)
    const from = (limit: number) => {
      const near = this.steps.findIndex((s) => s <= limit)
      return near < 0 ? this.steps.length - 1 : near
    }
    this.top = from(closed - 0.02)
    this.at = Math.max(this.top, from(start + 0.02))
  }
  /** The sharpest step still open, for the notes this device keeps. */
  get closed() {
    return this.top ? this.steps[this.top - 1] : undefined
  }
  get scale() {
    return this.steps[this.at]!
  }
  /** The last stretches kept the pace of the screen: there is time for a little extra. */
  get easy() {
    return this.slow === 0
  }
  /** Feed one frame. Returns the new scale when it is time to change. */
  frame(ms: number): number | undefined {
    if (ms > 100 || ms <= 0) return
    this.sum += ms
    this.count++
    this.fastest = Math.min(this.fastest, ms)
    if (this.sum < 2500) return
    const mean = this.sum / this.count
    this.floor = Math.min(this.floor, Math.max(this.fastest, 8))
    this.sum = this.count = 0
    this.fastest = Infinity
    this.slow = mean > Math.max(21.5, this.floor * 1.4) ? this.slow + 1 : 0
    // Held means hardly a picture missed, not merely good enough.
    this.held = mean < Math.max(17.6, this.floor * 1.1) ? this.held + 1 : 0
    // Two bad stretches in a row: a single one is a menu, a loading creature or a warning from the system.
    if (this.slow < 2 || this.at === this.steps.length - 1) return
    this.slow = this.held = 0
    this.top = ++this.at
    return this.steps[this.at]
  }
  /** The picture is covered. Returns the new scale if the device has earned one. */
  rest(): number | undefined {
    if (this.held < 12 || this.at <= this.top) return
    this.held = 0
    return this.steps[--this.at]
  }
}
