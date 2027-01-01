import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { Descent, descentDuration, descentPose } from '../src/descent.ts'
import { Crossing } from '../src/crossing.ts'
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

// Use the same posed mesh, world transforms and projection as the WebGL pass.
const renderer: Pick<THREE.WebGLRenderer, 'render'> = {
  render(scene) { scene.updateMatrixWorld(true) },
}

test('the waist cloth follows Liv below ground, through a late landing and a second descent', () => {
  const shaft = new Descent(), way = new Crossing()
  const sash = shaft.scene.getObjectByName('sash') as THREE.Mesh
  const hips = shaft.scene.getObjectByName('pelvis')!
  const waist = new THREE.Vector3(), point = new THREE.Vector3()
  let clock = 115
  for (const fps of [60, 30]) {
    way.begin(descentDuration)
    let held = false, steps = 0
    for (let frame = 0; frame < 6 * fps && way.left; frame++) {
      way.step(1 / fps, frame >= 5.5 * fps)
      clock += 1 / fps
      if (!way.left) break
      shaft.draw(renderer, fps === 60 ? 390 / 844 : 844 / 390, way.at, () => steps++, clock)
      hips.getWorldPosition(waist)
      let hem = Infinity, longest = 0
      for (let i = 0; i < sash.geometry.attributes.position.count; i++) {
        sash.getVertexPosition(i, point).applyMatrix4(sash.matrixWorld)
        longest = Math.max(longest, point.distanceTo(waist))
        hem = Math.min(hem, point.y)
      }
      assert.ok(longest < 0.8, `thread stretched ${longest} m from hips at ${way.at}s`)
      if (way.holding && way.held > 0.6) {
        assert.ok(waist.y < -3 && hem < waist.y - 0.25, 'the hem settles below her hips on the last tread')
        held = true
      }
    }
    assert.ok(held && !way.left)
    assert.equal(steps, 18)
  }
})

test('the entire running silhouette including the scarf stays in frame on phone rotation', () => {
  const shaft = new Descent()
  const liv = shaft.scene.getObjectByProperty('isSkinnedMesh', true) as THREE.SkinnedMesh
  const point = new THREE.Vector3()
  for (const t of [0, 0.77, 1.4, 1.75, 2.4, 2.87, 3.9, 4.68]) {
    for (const aspect of [844 / 390, 390 / 844, 0.83, 0.4]) {
      shaft.draw(renderer, aspect, t, () => {})
      assert.equal(shaft.camera.aspect, aspect)
      let edge = 0
      for (let i = 0; i < liv.geometry.attributes.position.count; i++) {
        liv.getVertexPosition(i, point).applyMatrix4(liv.matrixWorld).project(shaft.camera)
        edge = Math.max(edge, Math.abs(point.x), Math.abs(point.y))
      }
      assert.ok(edge < 0.96, `clipped silhouette at ${t}s, aspect ${aspect}: ${edge}`)
    }
  }
})
