import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import * as THREE from 'three'
import { Actors } from '../src/actors.ts'
import { stabilizeShadowCasters } from '../src/shadowDepth.ts'

const box = new THREE.BoxGeometry()

function caster<T extends THREE.Mesh>(mesh: T): T {
  mesh.castShadow = true
  return mesh
}

test('shadow casters share one depth material per layout', () => {
  const scene = new THREE.Scene()
  const plainA = caster(new THREE.Mesh(box, new THREE.MeshStandardMaterial()))
  const plainB = caster(new THREE.Mesh(box, new THREE.MeshLambertMaterial()))
  const twoSided = caster(new THREE.Mesh(box, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide })))
  const instanced = caster(new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial(), 4))
  const tinted = caster(new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial(), 4))
  tinted.setColorAt(0, new THREE.Color(0xff0000))
  const ignored = new THREE.Mesh(box, new THREE.MeshStandardMaterial())
  scene.add(plainA, plainB, twoSided, instanced, tinted, ignored)

  stabilizeShadowCasters(scene)

  assert.equal(plainA.customDepthMaterial, plainB.customDepthMaterial)
  const layouts = new Set([plainA, twoSided, instanced, tinted].map((m) => m.customDepthMaterial))
  assert.equal(layouts.size, 4)
  for (const depth of layouts) assert.ok(depth instanceof THREE.MeshDepthMaterial)
  assert.equal(ignored.customDepthMaterial, undefined)
})

test('a sweep is stable and follows a caster that changes layout', () => {
  const scene = new THREE.Scene()
  const mesh = caster(new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial(), 2))
  scene.add(mesh)
  stabilizeShadowCasters(scene)
  const first = mesh.customDepthMaterial
  stabilizeShadowCasters(scene)
  assert.equal(mesh.customDepthMaterial, first)
  mesh.setColorAt(0, new THREE.Color(0x00ff00))
  stabilizeShadowCasters(scene)
  assert.notEqual(mesh.customDepthMaterial, first)
})

test('hand-made depth materials and alpha-tested casters are left to Three.js', () => {
  const scene = new THREE.Scene()
  const own = new THREE.MeshDepthMaterial()
  const custom = caster(new THREE.Mesh(box, new THREE.MeshStandardMaterial()))
  custom.customDepthMaterial = own
  const cutout = caster(new THREE.Mesh(box, new THREE.MeshStandardMaterial({ alphaTest: 0.5 })))
  scene.add(custom, cutout)
  stabilizeShadowCasters(scene)
  assert.equal(custom.customDepthMaterial, own)
  assert.equal(cutout.customDepthMaterial, undefined)
})

test('effect batches keep one shader layout for every shared material', () => {
  const scene = new THREE.Scene()
  new Actors(scene)
  const layouts = new Map<THREE.Material, Set<string>>()
  scene.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh || Array.isArray(mesh.material)) return
    const instanced = (mesh as THREE.InstancedMesh).isInstancedMesh === true
    const colored = instanced && (mesh as THREE.InstancedMesh).instanceColor !== null
    const key = instanced + ':' + colored
    const seen = layouts.get(mesh.material) ?? new Set()
    seen.add(key)
    layouts.set(mesh.material, seen)
  })
  for (const [material, seen] of layouts)
    assert.equal(seen.size, 1, (material.name || material.type) + ' is shared by ' + [...seen].join(' and '))
  for (const material of layouts.keys()) {
    if (material.transparent && material.side === THREE.DoubleSide && material.blending === THREE.AdditiveBlending)
      assert.ok(material.forceSinglePass, 'additive glow should render in one pass')
  }
})
