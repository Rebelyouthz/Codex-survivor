import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { LivRig, type LivPose } from './livRig.ts'

export const descentDuration = 4.8
const pitch = Math.PI / 12
const smooth = THREE.MathUtils.smoothstep
const radius = 2.38
const rise = 0.225
const steps = 18

// The first three blocks make a level landing. The gate clears Liv's head
// before her first stride. Each half gait cycle covers exactly one tread.
export function descentPose(t: number, out: THREE.Vector4) {
  const phase = THREE.MathUtils.clamp((t - 0.97) / 3.48, 0, 1)
  const progress = phase - (Math.sin(phase * Math.PI * 2) * 0.24) / (2 * Math.PI)
  const foot = steps * progress
  const heading = foot * pitch
  return out.set(radius * Math.sin(heading), -rise * foot, radius * Math.cos(heading), foot)
}

// A repeatable chalk grain and mineral seams. One atlas shared by every tread,
// the block wall and the counterweight, including their bump sampling.
function limestone() {
  const n = 128
  const pixels = new Uint8Array(4 * n * n)
  let seed = 97635
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const grit = seed / 4294967296
      const u = (x / n) * 2 * Math.PI,
        v = (y / n) * 2 * Math.PI
      const stratum = Math.sin(v * 4 + Math.sin(u * 2 + Math.cos(v * 3)) * 0.67 + 0.22 * Math.sin(7 * u + v))
      const shade =
        178 +
        36 * grit +
        13 * Math.cos(3 * u + Math.sin(v * 4)) +
        13 * stratum -
        (grit < 0.018 ? 60 : 0) -
        (stratum < -0.991 ? 27 : 0)
      const k = 4 * (y * n + x)
      pixels[k] = shade + 5
      pixels[k + 1] = shade + 3
      pixels[k + 2] = shade
      pixels[k + 3] = 255
    }
  const rock = new THREE.DataTexture(pixels, n, n)
  rock.magFilter = THREE.LinearFilter
  rock.minFilter = THREE.LinearMipmapLinearFilter
  rock.generateMipmaps = true
  rock.wrapS = rock.wrapT = THREE.RepeatWrapping
  rock.needsUpdate = true
  return rock
}
export class Descent {
  readonly scene = new THREE.Scene()
  readonly camera = new THREE.PerspectiveCamera(54, 1, 0.045, 70)
  private readonly liv = new LivRig()
  private readonly slab = new THREE.Group()
  private readonly dust: THREE.Points
  private readonly light = new THREE.PointLight(0xffbb68, 13, 7)
  private readonly under = new THREE.PointLight(0x54f7ef, 48, 13)
  private readonly pose = new THREE.Vector4()
  private readonly motion: LivPose = { time: 0 }
  private readonly glow = new THREE.MeshBasicMaterial({ color: 0x9dfcf1 })
  private readonly halo: THREE.Mesh
  private lastStep = 0
  constructor() {
    this.scene.background = new THREE.Color(0x071920)
    this.scene.fog = new THREE.FogExp2(0x10232a, 0.081)
    const top = new THREE.DirectionalLight(0xffedc5, 2)
    top.position.set(-2, 9, 2)
    const stone = new RoundedBoxGeometry(1, 1, 1, 2, 0.057)
    const grain = limestone()
    const blocks = new THREE.InstancedMesh(
      stone,
      new THREE.MeshStandardMaterial({ roughness: 0.92, map: grain, bumpMap: grain, bumpScale: 0.042 }),
      480,
    )
    const trims = new THREE.InstancedMesh(new THREE.BoxGeometry(), this.glow, 160)
    const dummy = new THREE.Object3D(),
      color = new THREE.Color()
    blocks.count = trims.count = 0
    function place(a: number, r: number, y: number, w: number, h: number, d: number, tint: number, tilt = 0) {
      const batch = tint ? blocks : trims
      dummy.position.set(Math.sin(a) * r, y, Math.cos(a) * r)
      dummy.rotation.set(0, a, tilt, 'YXZ')
      dummy.scale.set(w, h, d)
      dummy.updateMatrix()
      batch.setMatrixAt(batch.count, dummy.matrix)
      if (tint)
        batch.setColorAt(batch.count, color.setHex(tint).multiplyScalar(0.84 + 0.15 * Math.sin(batch.count * 179.53)))
      batch.count++
    }
    for (let i = -3; i < steps + 9; i++) {
      const a = i * pitch,
        y = -rise * Math.max(0, i)
      place(a, radius, y - 0.195, 0.68, 0.39, 1.94, 0x897864)
      place(a, 3.15, y + 0.018, 0.72, 0.035, 0.038, 0)
      place(a, 1.62, y + 0.018, 0.43, 0.035, 0.038, 0)
      if (i % 3 === 0) {
        place(a, 1.52, y + 0.18, 0.25, 0.6, 0.28, 0x4d5650)
        place(a, 1.52, y + 0.48, 0.19, 0.04, 0.2, 0)
      }
    }
    for (let row = 0; row < 11; row++)
      for (let i = 0; i < 24; i++) {
        const a = (i + (row % 2) * 0.5) * pitch
        place(a, 3.98, 0.17 - row * 0.76, 1.03, 0.745, 1, 0x585956, row % 2 ? 0.009 : -0.008)
        if (row % 3 === 1 && i % 3 === 0) {
          place(a, 3.47, 0.17 - row * 0.76, 0.024, 0.52, 0.025, 0)
          place(a + 0.027, 3.47, 0.26 - row * 0.76, 0.025, 0.25, 0.025, 0, -0.8)
        }
      }
    for (let i = 0; i < 24; i++) {
      const a = i * pitch
      place(a, 5.63, 0.37, 1.66, 0.35, 3.25, 0x5c5946)
      if (i % 3 === 0) place(a, 5.68, 1.5, 1.15, 2.4, 0.85, 0x45473c, 0.06 * Math.sin(i))
    }
    // Lift slab and its recessed, luminous fork.
    const wall = new THREE.Mesh(
      stone,
      new THREE.MeshStandardMaterial({
        color: 0x504e43,
        roughness: 0.82,
        map: grain,
        bumpMap: grain,
        bumpScale: 0.066,
      }),
    )
    wall.scale.set(2.06, 3.65, 0.57)
    wall.position.y = 1.42
    this.slab.add(wall)
    this.slab.position.set(1, 0, 2.12)
    this.slab.rotation.y = -1.19
    for (const [x, y, length, tilt] of [
      [0, 1.5, 1.9, 0],
      [-0.26, 1.74, 0.81, 0.72],
      [0.26, 1.74, 0.81, -0.72],
      [0, 2.52, 0.17, 0.8],
    ]) {
      const bar = new THREE.Mesh(stone, this.glow)
      bar.position.set(x, y, 0.294)
      bar.rotation.z = tilt
      bar.scale.set(0.06, length, 0.035)
      this.slab.add(bar)
    }
    const particles = new Float32Array(3 * 168)
    for (let i = 0; i < 168; i++) {
      const angle = i * 7.61,
        r = 1.12 + Math.sin(i * 17.37) * 1.8
      particles[i * 3] = r * Math.sin(angle)
      particles[i * 3 + 1] = 3 - (i % 47) * 0.22
      particles[i * 3 + 2] = r * Math.cos(angle)
    }
    const plume = new THREE.BufferGeometry()
    plume.setAttribute('position', new THREE.BufferAttribute(particles, 3))
    this.dust = new THREE.Points(
      plume,
      new THREE.PointsMaterial({
        color: 0xf9df9c,
        size: 0.036,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    const dim = new Uint8Array(32 * 32 * 4)
    for (let i = 0; i < 1024; i++)
      dim[4 * i + 3] = Math.round(
        235 * Math.max(0, 1 - Math.hypot((i % 32) - 15.5, Math.floor(i / 32) - 15.5) / 16) ** 1.4,
      )
    const blur = new THREE.DataTexture(dim, 32, 32)
    blur.magFilter = THREE.LinearFilter
    blur.needsUpdate = true
    this.halo = new THREE.Mesh(
      new THREE.PlaneGeometry(1.13, 1.13),
      new THREE.MeshBasicMaterial({ map: blur, transparent: true, opacity: 0.9, depthWrite: false }),
    )
    this.halo.rotation.x = -Math.PI / 2
    this.scene.add(
      blocks,
      trims,
      this.liv.root,
      this.slab,
      this.light,
      this.under,
      this.halo,
      this.dust,
      top,
      new THREE.HemisphereLight(0xbde5f5, 0xffbb90, 1.28),
    )
  }
  /** `t` is how far the scene has come. `clock` goes on while she waits on the last step, so she keeps breathing. */
  draw(renderer: Pick<THREE.WebGLRenderer, 'render'>, aspect: number, t: number, step: (side: number) => void, clock = t) {
    const { x, y, z, w: foot } = descentPose(t, this.pose)
    const a = foot * pitch
    const lift = smooth(t, 0.12, 1.04)
    this.slab.position.y = lift * 4.9
    this.slab.rotation.z = Math.sin(t * 35) * 0.015 * (1 - lift)
    this.slab.visible = t < 1.53
    this.light.position.set(x - 0.7, y + 1.93, z + 0.48)
    this.light.intensity = 10 + Math.sin(clock * 12) + 9 * (1 - lift)
    this.under.position.set(0, y - 1.6, 0)
    this.dust.rotation.y = clock * 0.27
    this.dust.position.y = 0.6 * t
    this.liv.root.position.set(x, y, z)
    this.liv.root.rotation.y = a + Math.PI * 0.5
    // Both the contact shadow and the world-space cloth rest on the current tread.
    const ground = -rise * Math.round(foot)
    this.liv.sash.floorY = ground
    this.motion.time = clock
    this.motion.move = smooth(t, 0.88, 1.22) * (1 - smooth(t, 4.27, 4.56))
    this.motion.gait = foot * Math.PI
    this.motion.bank = -0.13 * this.motion.move
    this.liv.pose(this.motion)
    this.halo.position.set(x, ground + 0.03, z)
    if (this.lastStep !== Math.floor(foot)) {
      this.lastStep = Math.floor(foot)
      if (this.lastStep) step(this.lastStep % 2 ? 1 : -1)
    }
    const follow = smooth(t, 0.23, 1.85)
    const look = a - 0.83
    // In a narrow frame the running scarf needs room behind her as we come alongside.
    const portrait = 1 - smooth(aspect, 0.5, 1.22)
    const lead = 0.35 - 0.52 * portrait * follow
    const distance = 3.26 + 0.99 * portrait
    if (this.camera.aspect !== aspect) {
      this.camera.aspect = aspect
      this.camera.zoom = Math.min(1, aspect / 0.48)
      this.camera.updateProjectionMatrix()
    }
    this.camera.position.set(
      -2.28 * (1 - follow) + 0.92 * Math.sin(look) * follow,
      y + distance + 2.7 * (1 - follow),
      3.7 * (1 - follow) + 0.92 * Math.cos(look) * follow,
    )
    this.camera.lookAt(x * 0.93 + Math.cos(a) * lead, y + 0.7, z * 0.93 - Math.sin(a) * lead)
    this.camera.updateMatrixWorld()
    renderer.render(this.scene, this.camera)
  }
}
