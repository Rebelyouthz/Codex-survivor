import * as THREE from 'three'
import type { WebGLRenderer } from 'three'
import { stabilizeShadowCasters } from './shadowDepth.ts'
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
function compileShadows(renderer: WebGLRenderer, root: THREE.Object3D, camera: THREE.Camera, scene: THREE.Scene) {
  stabilizeShadowCasters(root)
  const casters = new Map<THREE.Material, THREE.Mesh>()
  root.traverse((o) => {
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
  const crowd = {
    traverse: (visit: (o: THREE.Object3D) => void) => casters.forEach(visit),
    traverseVisible: () => undefined,
  }
  const before = renderer.getRenderTarget(),
    { fog } = scene
  // A shadow pass knows no fog and no screen; both are part of what makes a shader another shader.
  scene.fog = null
  renderer.setRenderTarget((elsewhere ??= new THREE.WebGLRenderTarget(1, 1)))
  renderer.compile(crowd as unknown as THREE.Object3D, camera, scene)
  renderer.setRenderTarget(before)
  scene.fog = fog
}
/** Build every shader `root` needs in `scene`, its shadow too, without holding up a frame. */
export async function buildShaders(
  renderer: WebGLRenderer,
  root: THREE.Object3D,
  camera: THREE.Camera,
  scene: THREE.Scene,
) {
  renderer.compile(root, camera, scene)
  if (renderer.shadowMap.enabled) compileShadows(renderer, root, camera, scene)
  await primePrograms(renderer)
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

  /** Now and then: which pools there are, and what stands too far away to matter. */
  gather(scene: THREE.Scene, seen?: Seen) {
    for (const mesh of this.pools) mesh.layers.mask = 1
    for (const mesh of this.far) mesh.layers.mask = 1
    this.pools.length = this.far.length = 0
    this.left = seen?.left ?? Infinity
    this.near = seen?.near ?? Infinity
    const known = seen && Number.isFinite(seen.left) && seen.right > seen.left
    scene.traverse((o) => {
      const mesh = o as THREE.InstancedMesh
      if (!mesh.isMesh || mesh.layers.mask !== 1) return
      if (mesh.isInstancedMesh) {
        this.pools.push(mesh)
        return
      }
      if (!known || !mesh.castShadow || !mesh.frustumCulled || (o as THREE.SkinnedMesh).isSkinnedMesh) return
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
    })
  }
  /** Before every picture. */
  skip(scene: THREE.Scene, seen?: Seen) {
    if (seen && (Math.abs(seen.left - this.left) > 5 || Math.abs(seen.near - this.near) > 5)) this.gather(scene, seen)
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
