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
  private scene?: THREE.Scene
  private readonly stack: THREE.Object3D[] = []
  private readonly nextPools: THREE.InstancedMesh[] = []
  private readonly candidates: THREE.Mesh[] = []
  private shadows = false
  private visited = 0
  private slice = 512

  private restore() {
    for (const mesh of this.pools) mesh.layers.mask = 1
    for (const mesh of this.far) mesh.layers.mask = 1
    this.pools.length = this.far.length = 0
  }

  private clearScan() {
    this.stack.length = this.nextPools.length = this.candidates.length = 0
    this.visited = 0
  }

  /** A change of place must also drop unfinished work on the old scene. */
  wake() {
    this.restore()
    this.clearScan()
    this.scene = undefined
    this.left = this.near = Infinity
    this.right = this.farEdge = -Infinity
  }

  private bounds(seen?: Seen) {
    this.left = seen?.left ?? Infinity
    this.near = seen?.near ?? Infinity
    this.right = seen?.right ?? -Infinity
    this.farEdge = seen?.far ?? -Infinity
  }

  private outside(mesh: THREE.Mesh, seen: Seen) {
    if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere()
    const { center, radius } = this.ball.copy(mesh.geometry.boundingSphere!).applyMatrix4(mesh.matrixWorld)
    const reach = radius + REACH
    return center.x <= seen.left - reach || center.x >= seen.right + reach ||
      center.z <= seen.near - reach || center.z >= seen.far + reach
  }

  // A weapon can be holstered, detached or moved while the scan is in flight.
  // Its last matrix may still be a sector away. Check the hierarchy at commit.
  private attached(o: THREE.Object3D, requireVisible: boolean) {
    for (let p: THREE.Object3D | null = o; p; p = p.parent) {
      if (requireVisible && !p.visible) return false
      if (p === this.scene) return true
    }
    return false
  }

  /** Synchronous first picture or explicit reset. The recurring pass uses schedule. */
  gather(scene: THREE.Scene, seen?: Seen, refreshShadows = false) {
    this.clearScan()
    this.scene = scene
    this.stack.push(scene)
    this.shadows = refreshShadows
    this.scan(seen, Infinity)
  }

  schedule(scene: THREE.Scene, seen: Seen | undefined, refreshShadows: boolean) {
    if (this.scene !== scene) return this.gather(scene, seen, refreshShadows)
    if (!this.stack.length) this.stack.push(scene)
    this.shadows = refreshShadows
  }

  private scan(seen: Seen | undefined, left: number) {
    const known = seen && Number.isFinite(seen.left) && seen.right > seen.left
    const stack = this.stack
    while (stack.length && left-- > 0) {
      const o = stack.pop()!
      ++this.visited
      for (let i = o.children.length - 1; i >= 0; --i) stack.push(o.children[i])
      const mesh = o as THREE.InstancedMesh
      if (!mesh.isMesh) continue
      // Hidden pools and sheathed blades also need the right depth shader.
      if (this.shadows && mesh.castShadow) stabilizeShadowCaster(mesh)
      if (mesh.isInstancedMesh) this.nextPools.push(mesh)
      else if (known && mesh.visible && mesh.castShadow && mesh.frustumCulled &&
          !(o as THREE.SkinnedMesh).isSkinnedMesh && this.outside(mesh, seen))
        this.candidates.push(mesh)
    }
    if (stack.length) return

    // Publish a complete set in one go. Until now skip has kept updating the
    // old pools, including zero-to-one transitions during a burst.
    this.restore()
    this.bounds(seen)
    for (const mesh of this.nextPools)
      if (mesh.layers.mask === 1 && this.attached(mesh, false)) this.pools.push(mesh)
    if (known) for (const mesh of this.candidates) {
      if (mesh.layers.mask !== 1 || !mesh.castShadow || !mesh.frustumCulled ||
          !this.attached(mesh, true) || !this.outside(mesh, seen)) continue
      mesh.layers.mask = 0
      this.far.push(mesh)
    }
    // Aim to finish before the next 30-frame refresh even in a dense camp.
    this.slice = Math.max(256, Math.ceil(this.visited / 24))
    this.clearScan()
  }

  /** Pan and zoom must reveal newly visible casters on this picture. */
  skip(scene: THREE.Scene, seen?: Seen) {
    if (this.scene !== scene) this.gather(scene, seen)
    if (this.stack.length) this.scan(seen, this.slice)
    if (seen && (Math.abs(seen.left - this.left) > 5 || Math.abs(seen.near - this.near) > 5 ||
                 Math.abs(seen.right - this.right) > 5 || Math.abs(seen.far - this.farEdge) > 5)) {
      this.bounds(seen)
      let kept = 0
      for (const mesh of this.far) {
        if (this.outside(mesh, seen) && this.attached(mesh, true)) this.far[kept++] = mesh
        else mesh.layers.mask = 1
      }
      this.far.length = kept
    }
    for (let i = 0; i < this.pools.length; i++) {
      const pool = this.pools[i]
      pool.layers.mask = pool.count > 0 ? 1 : 0
    }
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
