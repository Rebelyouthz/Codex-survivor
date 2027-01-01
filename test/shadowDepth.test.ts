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

test('a holstered weapon keeps its layer when its stale matrix is outside the camera window', () => {
  const scene = new THREE.Scene(), idle = new Idle(), holster = new THREE.Group()
  const gun = caster(new THREE.Mesh(box, new THREE.MeshStandardMaterial()))
  holster.add(gun)
  scene.add(holster)
  holster.position.x = -48
  scene.updateMatrixWorld()
  holster.visible = false
  holster.position.x = 0
  const window = { left:-10, right:10, near:-10, far:10 }
  idle.gather(scene, window, true)
  assert.ok(gun.customDepthMaterial, 'shadow program is still primed')
  holster.visible = true
  scene.updateMatrixWorld()
  idle.skip(scene, window)
  assert.equal(gun.layers.mask, 1, 'drawn the first frame after a swap')
  gun.material.dispose()
})

test('widening only the right or far camera edge unculls the newly visible casters immediately', () => {
  const scene = new THREE.Scene(), idle = new Idle()
  const skin = new THREE.MeshStandardMaterial()
  const wall = caster(new THREE.Mesh(box, skin)), stone = caster(new THREE.Mesh(box, skin))
  wall.position.x = 26
  stone.position.z = 26
  scene.add(wall, stone)
  scene.updateMatrixWorld()
  const window = {left:-9, right:9, near:-9, far:9}
  idle.gather(scene, window)
  assert.equal(wall.layers.mask, 0)
  assert.equal(stone.layers.mask, 0)
  window.right = 30
  idle.skip(scene, window)
  assert.equal(wall.layers.mask, 1)
  assert.equal(stone.layers.mask, 0)
  window.far = 30
  idle.skip(scene, window)
  assert.equal(stone.layers.mask, 1)
  skin.dispose()
})

test('spread shadow sweeps keep live bursts visible and publish a complete set of pools', () => {
  const scene = new THREE.Scene(), idle = new Idle()
  const skin = new THREE.MeshStandardMaterial()
  const view = { left:-8, right:8, near:-8, far:8 }
  const old = caster(new THREE.InstancedMesh(box, skin, 2))
  old.count = 0
  scene.add(old)
  for (let n = 0; n < 800; n++) scene.add(new THREE.Group())
  idle.gather(scene, view, true)
  idle.skip(scene,view)
  assert.equal(old.layers.mask, 0)
  const fresh = caster(new THREE.InstancedMesh(box, skin, 2))
  fresh.count = 0
  scene.add(fresh)
  old.count = 1
  idle.schedule(scene, view, true)
  idle.skip(scene, view)
  assert.equal(old.layers.mask, 1)
  assert.equal(fresh.customDepthMaterial, undefined, 'the tail waits for a later slice')
  old.count = 0
  for (let n=0; n<6; n++) idle.skip(scene, view)
  assert.ok(fresh.customDepthMaterial)
  assert.equal(fresh.layers.mask, 0)
  assert.equal(old.layers.mask, 0)
  fresh.count = 1
  idle.skip(scene,view)
  assert.equal(fresh.layers.mask, 1)
  idle.wake()
  assert.equal(old.layers.mask,1)
  old.dispose()
  fresh.dispose()
  skin.dispose()
})

test('camera moves, holstering and changing scenes during a sweep cannot hide the next shot', () => {
  const scene = new THREE.Scene(), idle = new Idle()
  const skin = new THREE.MeshStandardMaterial()
  const view = {left:-9, right:9, near:-9, far:9}
  const wall = caster(new THREE.Mesh(box,skin))
  const holster = new THREE.Group(), gun = caster(new THREE.Mesh(box,skin))
  holster.add(gun)
  wall.position.x = holster.position.z = 27
  scene.add(wall,holster)
  for (let i=0;i<800;i++) scene.add(new THREE.Group())
  scene.updateMatrixWorld()
  idle.gather(scene,view,true)
  assert.equal(wall.layers.mask,0)
  idle.schedule(scene,view,true)
  idle.skip(scene,view)
  view.right = 32
  idle.skip(scene,view)
  assert.equal(wall.layers.mask,1)
  holster.visible = false
  for (let i=0;i<6;i++) idle.skip(scene,view)
  assert.equal(gun.layers.mask,1, 'a stale matrix cannot cull the next draw')
  assert.equal(wall.layers.mask,1)
  const late = caster(new THREE.Mesh(box,skin))
  scene.add(late)
  idle.schedule(scene,view,true)
  idle.skip(scene,view)
  idle.wake()
  const next = new THREE.Scene()
  for (let i=0;i<6;i++) idle.skip(next,view)
  assert.equal(late.customDepthMaterial,undefined)
  skin.dispose()
})
