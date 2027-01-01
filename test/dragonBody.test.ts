import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { createDragonBody, dragonScale, dragonWalkSpeed } from '../src/dragonBody.ts'

test('hatchling and adult plant the forward foot at their own stride speed', (t) => {
  const d = createDragonBody()
  t.after(() => d.dispose())
  const paw = d.root.getObjectByName('Forepaw')!
  const at = (time: number, growth: number) => {
    d.root.position.z = time * dragonWalkSpeed(growth)
    d.pose(time, growth, 'walk')
    return paw.getWorldPosition(new T.Vector3())
  }
  for (const g of [0, 0.5, 1]) {
    const planted = at(0, g)
    assert.ok(planted.z > 0)
    assert.ok(Math.abs(planted.y - 0.125 * dragonScale(g)) < 1e-6)
    assert.ok(planted.distanceTo(at(0.14, g)) < 1e-6)
    assert.ok(at((0.59 * 1.64 * dragonScale(g)) / dragonWalkSpeed(g), g).y > planted.y + 0.15 * dragonScale(g))
  }
})

test('one continuous animated skin keeps its bounds, rig and buffers across poses', (t) => {
  const d = createDragonBody()
  t.after(() => d.dispose())
  const meshes: T.SkinnedMesh[] = []
  d.root.traverse((o) => {
    if (o instanceof T.SkinnedMesh) meshes.push(o)
  })
  assert.equal(meshes.length, 1)
  const [mesh] = meshes
  const { geometry } = mesh
  const { skinIndex, skinWeight, position } = geometry.attributes
  assert.ok(geometry.index!.count / 3 <= 20000)
  assert.ok(mesh.skeleton.bones.length <= 72)
  for (let i = 0; i < position.count; i++) {
    let sum = 0
    for (let k = 0; k < 4; k++) {
      assert.ok(skinIndex.getComponent(i, k) < mesh.skeleton.bones.length)
      sum += skinWeight.getComponent(i, k)
    }
    assert.ok(Math.abs(sum - 1) < 1e-6)
  }
  const v = new T.Vector3()
  for (const motion of ['rest', 'walk', 'call', 'sleep', 'fly'] as const) {
    for (const growth of [0, 1]) {
      d.pose(motion === 'fly' ? 0.76 : 0.74, growth, motion)
      d.root.updateMatrixWorld(true)
      assert.equal(mesh.geometry.attributes.position, position)
      let floor = Infinity
      for (let i = 0; i < position.count; i++) {
        mesh.getVertexPosition(i, v)
        assert.ok(mesh.boundingSphere!.containsPoint(v))
        floor = Math.min(floor, v.y)
      }
      if (motion !== 'fly') assert.ok(floor >= -0.02 && floor < 0.035)
    }
  }
})

test('sampling ride, sleep and call never displaces the caller or drifts on replay', () => {
  const d = createDragonBody()
  const scene = new T.Scene()
  scene.add(d.root)
  d.root.position.set(6, 4, 3)
  d.root.rotation.y = Math.PI
  const mesh = d.root.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh<
    T.BufferGeometry,
    T.MeshStandardMaterial
  >
  const snap = () => {
    d.pose(3.21, 1, 'fly', 0.42)
    d.root.updateMatrixWorld(true)
    return mesh.skeleton.bones.flatMap((b) => b.matrixWorld.toArray())
  }
  const first = snap()
  assert.ok(d.saddle.getWorldPosition(new T.Vector3()).y > 5.7)
  const jaw = d.root.getObjectByName('Jaw')!
  d.pose(0.74, 0.67, 'call')
  assert.ok(jaw.rotation.x > 0.5)
  d.pose(1, 0, 'sleep')
  assert.ok(jaw.rotation.x < 0.05)
  assert.ok(d.saddle.getWorldPosition(new T.Vector3()).y < 4.5)
  assert.deepEqual(snap(), first)
  assert.deepEqual(d.root.position.toArray(), [6, 4, 3])
  assert.equal(d.root.rotation.y, Math.PI)
  let frees = 0
  mesh.skeleton.computeBoneTexture()
  for (const resource of [mesh.skeleton.boneTexture!, mesh.geometry, mesh.material, mesh.material.map!]) {
    resource.addEventListener('dispose', () => frees++)
  }
  d.dispose()
  assert.equal(frees, 4)
  assert.equal(d.root.parent, null)
})
