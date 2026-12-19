import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { Descent, descentDuration, descentPose } from '../src/descent.ts'
test('the moving seal clears Liv before the first step, followed by 18 descending treads', () => {
  const v = new THREE.Vector4()
  assert.equal(descentPose(0.95, v).w, 0)
  let prev = 0
  for (let tick = 0; tick < descentDuration * 60; tick++) {
    const p = descentPose(tick / 60, v)
    assert.ok(p.y <= prev && Math.abs(Math.hypot(p.x, p.z) - 2.38) < 0.00001)
    prev = p.y
  }
  assert.equal(v.w, 18)
  assert.ok(Math.abs(v.y + 4.05) < 0.00001)
})
test('the cinematic shares its batches and never overflows them', () => {
  const shaft = new Descent()
  const groups = shaft.scene.children.filter((c) => c instanceof THREE.InstancedMesh)
  assert.equal(groups.length, 2)
  for (const group of groups) assert.ok(group.count <= group.instanceMatrix.count)
})
