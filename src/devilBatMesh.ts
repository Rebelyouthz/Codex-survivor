import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { Stagehand } from './creatures.ts'
import { batSkin } from './devilBatSkin.ts'
import { loadSceneBody } from './media.ts'

function discard(geometry: THREE.BufferGeometry, material: THREE.MeshStandardMaterial) {
  geometry.dispose()
  material.map?.dispose()
  const bitmap = material.map?.image as ImageBitmap | undefined
  bitmap?.close?.()
  material.dispose()
}

/** One UV-mapped Meshy surface for the entire flock, including detached wings.
 * Flight is still driven by the existing per-instance shader, not skeletal clips.
 * No generated replacement body is displayed while the GLB is in transit. */
export class BatSurface {
  readonly mesh: THREE.InstancedMesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
  private pending?: Promise<void>
  private retryAt = 0
  private disposed = false
  ready = false

  private readonly gilded: boolean
  private readonly wounds: boolean
  constructor(gilded: boolean, count: number, wounds = false) {
    this.wounds = wounds
    this.gilded = gilded
    const geometry = new THREE.BufferGeometry()
    geometry.setIndex([])
    geometry.setAttribute('position', new THREE.Float32BufferAttribute([], 3))
    const material = batSkin(new THREE.MeshStandardMaterial(), gilded, wounds)
    this.mesh = new THREE.InstancedMesh(geometry, material, count)
    this.mesh.customDepthMaterial = batSkin(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), gilded, wounds)
    this.mesh.frustumCulled = this.mesh.visible = false
    this.mesh.castShadow = this.mesh.receiveShadow = true
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  }

  prepare(crew?: Stagehand) {
    if (this.ready || this.disposed || typeof window === 'undefined' || performance.now() < this.retryAt) return
    return this.pending ??= this.load(crew).catch((error) => {
      this.pending = undefined
      this.retryAt = performance.now() + 5000
      console.warn('Flight model unavailable:', this.mesh.name, error)
    })
  }

  private async load(crew?: Stagehand) {
    const file = await loadSceneBody(this.gilded ? 'gold-bat' : 'sable-devil', new GLTFLoader())
    const body = file.scene.children[0]
    if (!(body instanceof THREE.Mesh) || !(body.material instanceof THREE.MeshStandardMaterial))
      throw new Error('Expected one textured bat mesh')
    const { geometry, material } = body
    if (this.disposed) return discard(geometry, material)
    if (!geometry.hasAttribute('_bat') || !geometry.hasAttribute('_tendons') || !material.map) {
      discard(geometry, material)
      throw new Error('Missing wing channels or coat')
    }
    geometry.setAttribute('skin', geometry.getAttribute('_bat'))
    geometry.setAttribute('tendons', geometry.getAttribute('_tendons'))
    geometry.deleteAttribute('_bat')
    geometry.deleteAttribute('_tendons')
    for (const name of ['hinges', 'temper', 'motion'])
      geometry.setAttribute(name, this.mesh.geometry.getAttribute(name))
    if (this.wounds) geometry.setAttribute('membrane', this.mesh.geometry.getAttribute('membrane'))
    discard(this.mesh.geometry, this.mesh.material)
    this.mesh.geometry = geometry
    this.mesh.material = batSkin(material, this.gilded, this.wounds)
    if (crew) {
      crew.picture(material.map)
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
      if (this.disposed) return
      crew.shaders(this.mesh)
      crew.shadows(this.mesh)
    }
    this.ready = true
  }

  dispose() {
    this.disposed = true
    this.mesh.removeFromParent()
    discard(this.mesh.geometry, this.mesh.material)
    this.mesh.customDepthMaterial?.dispose()
    this.mesh.dispose()
  }
}
