import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import * as THREE from 'three'
import { Actors } from '../src/actors.ts'
import { Idle } from '../src/graphics.ts'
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

test('the regular layer sweep refreshes shadows once and keeps layout zero and hidden casters', () => {
  const scene = new THREE.Scene()
  const idle = new Idle()
  const skin = new THREE.MeshStandardMaterial()
  const plain = caster(new THREE.Mesh(box, skin))
  const pool = caster(new THREE.InstancedMesh(box, skin, 2))
  pool.count = 0
  pool.visible = false
  scene.add(plain, pool)
  idle.gather(scene, undefined, true)
  idle.skip(scene)
  assert.ok(plain.customDepthMaterial)
  assert.ok(pool.customDepthMaterial)
  assert.equal(pool.layers.mask, 0)
  const base = plain.customDepthMaterial
  const bare = pool.customDepthMaterial
  pool.setColorAt(0, new THREE.Color(0xffffff))
  pool.count = 1
  pool.visible = true
  idle.gather(scene, undefined, true)
  idle.skip(scene)
  assert.equal(pool.layers.mask, 1)
  assert.notEqual(pool.customDepthMaterial, bare)
  assert.equal(plain.customDepthMaterial, base)
  skin.alphaTest = 0.1
  idle.gather(scene, undefined, true)
  assert.equal(plain.customDepthMaterial, undefined)
  assert.equal(pool.customDepthMaterial, undefined)
  idle.wake()
  pool.dispose()
  skin.dispose()
})

test('shadow layout distinguishes all sides, texture combinations and morph counts', () => {
  const mesh = caster(new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial()))
  const texture = new THREE.Texture()
  const variants = new Set()
  for (const n of [0, 1, 2, 8, 24]) {
    mesh.geometry.morphAttributes.position = Array.from({ length: n }, () => new THREE.BufferAttribute(new Float32Array(3), 3))
    for (const side of [THREE.FrontSide, THREE.BackSide, THREE.DoubleSide] as const)
      for (const map of [null, texture])
        for (const alphaMap of [null, texture]) {
          Object.assign(mesh.material, { shadowSide: side, map, alphaMap })
          stabilizeShadowCasters(mesh)
          assert.ok(mesh.customDepthMaterial)
          variants.add(mesh.customDepthMaterial)
        }
  }
  assert.equal(variants.size, 60)
  texture.dispose()
  mesh.material.dispose()
  mesh.geometry.dispose()
})
