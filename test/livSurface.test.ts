import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { LivRig } from '../src/livRig.ts'

test('Liv and fitted gear keep two-joint skinning and compact, shadow-compatible geometry', () => {
  const rig = new LivRig()
  rig.dress({}, { 'titan-frame': 4, 'infrared-optics': 3, 'hydraulic-legs': 4 })
  const meshes: THREE.SkinnedMesh[] = []
  rig.root.traverse((child) => {
    if (child instanceof THREE.SkinnedMesh) meshes.push(child)
  })
  assert.equal(meshes.length, 2)
  assert.equal(meshes[0].material, meshes[1].material)
  for (const mesh of meshes) {
    const { skinIndex, skinWeight, finish, position } = mesh.geometry.attributes
    assert.ok(skinIndex.array instanceof Uint8Array)
    assert.ok(skinWeight.array instanceof Uint16Array && skinWeight.normalized)
    assert.ok(finish instanceof THREE.Float16BufferAttribute)
    assert.equal(skinWeight.itemSize, 4)
    assert.equal(skinIndex.itemSize, 4)
    for (let i = 0; i < position.count; i++) {
      assert.ok(skinIndex.getX(i) < mesh.skeleton.bones.length && skinIndex.getY(i) < mesh.skeleton.bones.length)
      assert.ok(Math.abs(skinWeight.getX(i) + skinWeight.getY(i) - 1) < 1e-7)
      assert.equal(skinWeight.getZ(i), 0)
      assert.equal(skinWeight.getW(i), 0)
      assert.ok(finish.getX(i) >= 0 && finish.getX(i) <= 1)
      assert.ok(finish.getY(i) >= 0 && finish.getY(i) < 2)
    }
  }
  rig.dispose()
})
