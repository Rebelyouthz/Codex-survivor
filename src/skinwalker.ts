import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { CombatEvent, Enemy } from './combat.ts'
import { mediaFile } from './media.ts'

// One hunter per hunting ground. Its rig is loaded once and reused across expeditions.
// Keep the batched ram as a playable fallback during loading and on decoding failure.
export class SkinwalkerView {
  readonly root = new THREE.Group()
  private mixer?: THREE.AnimationMixer
  private body?: THREE.Group
  private material?: THREE.MeshStandardMaterial
  private loading = false
  private disposed = false
  private step = 0
  private id = -1
  private generation = -1
  private collapse = 0
  private age = 0
  private side = 1
  private twist = 0
  private dx = 0
  private dy = 0
  private crush = false
  private flipped = false
  private phase = 0
  private bones: THREE.Object3D[] = []
  private rest: THREE.Quaternion[] = []
  private names = [
    'thigh_l',
    'thigh_r',
    'shin_l',
    'shin_r',
    'upper_arm_l',
    'upper_arm_r',
    'jaw',
    'chest',
    'head',
    'neck',
  ]
  constructor() {
    this.root.visible = false
  }
  prepare() {
    if (this.loading || this.disposed || typeof window === 'undefined') return
    this.loading = true
    new GLTFLoader().load(
      mediaFile('skinwalker.glb'),
      (gltf) => {
        const model = gltf.scene
        this.body = model
        this.root.add(model)
        model.traverse((o) => {
          if (o instanceof THREE.SkinnedMesh) {
            o.frustumCulled = false
            o.castShadow = true
            o.receiveShadow = true
            this.material = o.material as THREE.MeshStandardMaterial
            this.material.emissive.set(0xff4924)
            this.material.emissiveIntensity = 0
          }
        })
        if (this.disposed) {
          this.dispose()
          return
        }
        const box = new THREE.Box3().setFromObject(model, true)
        const scale = 2.2 / (box.max.y - box.min.y)
        model.scale.setScalar(scale)
        model.position.y = -box.min.y * scale
        this.bones = this.names.map((name) => model.getObjectByName(name)!)
        this.rest = this.bones.map((b) => b.quaternion.clone())
        this.flipped = model.getObjectByName('nose')!.getWorldPosition(new THREE.Vector3()).x > 0
        this.mixer = new THREE.AnimationMixer(model)
        this.mixer.clipAction(gltf.animations[0]).play()
      },
      undefined,
      () => {
        this.loading = false
        this.disposed = true
      },
    )
  }
  clear() {
    this.id = -1
    this.collapse = 0
    this.root.visible = false
  }
  begin(dt: number, living: number) {
    this.root.visible = false
    if (this.collapse <= 0 || !this.body) return
    this.age += dt
    this.collapse = Math.max(0, this.collapse - dt)
    if (living > 16) this.collapse = Math.min(this.collapse, Math.max(0.35, 1.8 - this.age))
    const f = Math.min(1, this.age * 2.5)
    this.root.visible = true
    this.root.position.x += this.dx * dt * (1 - f)
    this.root.position.z += this.dy * dt * (1 - f)
    this.root.position.y = this.crush ? 0 : Math.sin(Math.PI * f) * 0.28 + 0.28 * f
    this.root.rotation.z = this.crush ? 0 : this.side * 1.55 * f * f
    this.root.rotation.y += this.twist * dt * (1 - f)
    this.root.scale.y = this.crush ? Math.max(0.09, 1 - f * 2) : 1
    this.root.position.y -= Math.max(0, 0.35 - this.collapse) * 3.2
    if (this.material) this.material.emissiveIntensity = Math.max(0, 0.15 - f)
  }
  down(event: CombatEvent) {
    if (!this.mixer || this.id !== event.targetId || this.generation !== event.targetGeneration) return false
    this.collapse = 7
    this.age = 0
    this.side = Math.sign(event.eccentricity || event.dy) || 1
    this.twist = this.side * (event.zone === 'arm' ? 5 : event.zone === 'leg' ? 1 : 2.4)
    this.crush = event.powerId === 'meteor'
    const force = event.weapon === 'shotgun' || event.weapon === 'rocket' ? 10 : 4
    this.dx = event.dx * force
    this.dy = event.dy * force
    this.id = -1
    return true
  }
  draw(enemy: Enemy, yaw: number, dt: number) {
    if (!this.mixer) return false
    this.id = enemy.id
    this.generation = enemy.generation
    this.collapse = 0
    const flash = enemy.flash / 0.105
    const wind = enemy.telegraph > 0 ? 1 - enemy.telegraph / 0.78 : 0
    const pounce = (enemy.chargeTime ?? 0) > 0 ? Math.sin(((enemy.chargeTime ?? 0) / 0.46) * Math.PI) : 0
    const moving = enemy.telegraph <= 0 && !enemy.chargeTime
    this.step += dt * (moving ? 11 : 5)
    this.phase += dt
    const stride = moving ? Math.sin(this.step) : 0
    this.root.visible = true
    this.root.position.set(enemy.x, enemy.z + Math.abs(stride) * 0.08 + pounce * 0.4, enemy.y)
    this.root.rotation.set(0, yaw + (this.flipped ? -Math.PI / 2 : Math.PI / 2), flash * 0.12, 'YXZ')
    this.root.scale.y = 1 - wind * 0.16
    for (let i = 0; i < this.bones.length; i++) this.bones[i].quaternion.copy(this.rest[i])
    this.mixer.update(dt)
    for (let i = 0; i < 2; i++) {
      const sign = i === 0 ? 1 : -1
      this.bones[i].rotation.x += sign * stride * 0.46 + pounce * 0.42
      this.bones[i + 2].rotation.x -= Math.max(0, sign * stride) * 0.52
      this.bones[i + 4].rotation.x += -sign * stride * 0.34 + wind * 0.54 - pounce * 1.35
    }
    const flinch = flash * Math.sin((1 - flash) * Math.PI)
    this.bones[6].rotation.y += flinch * (enemy.knockX * Math.cos(yaw) - enemy.knockY * Math.sin(yaw)) * 0.18
    this.bones[6].rotation.x += 0.3 * wind + 0.42 * pounce - 0.36 * flinch
    this.bones[7].rotation.x += wind * 0.25 + pounce * 0.45 - flash * 0.38
    this.bones[8].rotation.y += Math.sin(this.phase * 4) * 0.1
    this.bones[9].rotation.x -= wind * 0.2
    if (this.material) this.material.emissiveIntensity = 0.08 + flash * 0.8 + wind * 0.35
    return true
  }
  dispose() {
    this.disposed = true
    this.mixer?.stopAllAction()
    this.body?.traverse((o) => {
      if (o instanceof THREE.SkinnedMesh) {
        o.skeleton.dispose()
        o.geometry.dispose()
        o.material.map?.dispose()
        o.material.dispose()
      }
    })
    this.root.clear()
    this.body = undefined
  }
}
