import assert from 'node:assert/strict'
import test from 'node:test'
import * as THREE from 'three'
import { devilBatMesh } from '../src/devilBatMesh.ts'
import { GoldBat } from '../src/goldBat.ts'

test('both bat species have curved digits, recessed web edges and no reversed membrane triangles', () => {
  const gold = new GoldBat()
  const devil = devilBatMesh()
  for (const g of [devil, gold.mesh.geometry]) {
    const { skin, tendons, position } = g.attributes
    const leading: THREE.Vector3[] = []
    const edges: THREE.Vector3[][] = [[], [], [], []]
    for (let i = 0; i < skin.count; i++) {
      if (skin.getY(i) <= 0 || position.getX(i) < 0) continue
      const p = new THREE.Vector3().fromBufferAttribute(position, i)
      const ray = tendons.getX(i)
      if (ray === 0) leading.push(p)
      if (skin.getY(i) < 1) continue
      const panel = Math.round(ray - skin.getZ(i))
      edges[panel]?.push(p)
    }
    const bow = new THREE.Line3(leading[0], leading.at(-1)!)
    assert.ok(leading.some((p) => p.distanceTo(bow.closestPointToPoint(p, true, new THREE.Vector3())) > 0.4))
    for (const edge of edges) {
      const chord = new THREE.Line3(edge[0], edge.at(-1)!)
      const middle = edge[Math.floor(edge.length / 2)]
      assert.ok(middle.distanceTo(chord.closestPointToPoint(middle, true, new THREE.Vector3())) > 0.08)
    }
    const index = g.index!
    for (let i = 0; i < index.count; i += 3) {
      if (!skin.getY(index.getX(i))) continue
      const [a, b, c] = [i, i + 1, i + 2].map((j) => new THREE.Vector3().fromBufferAttribute(position, index.getX(j)))
      assert.ok(b.sub(a).cross(c.sub(a)).y > 0)
    }
  }
  devil.dispose()
  gold.dispose()
})

test('the treasure bat follows simulation axes, banks through turns and clears its wake between visits', () => {
  const bat = new GoldBat()
  const scene = new THREE.Scene()
  scene.add(bat.mesh)
  const pose = new THREE.Matrix4()
  const flecks = bat.mesh.children[0] as THREE.InstancedMesh
  assert.equal(bat.mesh.visible, false)
  bat.update(4, -7, 2, Math.PI / 2, 1, 4, true)
  bat.mesh.getMatrixAt(0, pose)
  const at = new THREE.Vector3().setFromMatrixPosition(pose)
  assert.deepEqual([at.x, at.z], [4, -7])
  assert.ok(Math.abs(at.y - 2) <= 0.043) // Counter-motion of the body on each stroke.
  assert.ok(new THREE.Vector3(0, 0, 1).transformDirection(pose).x > 0.97)
  assert.equal(flecks.count, 0)
  for (let i = 1; i < 80; i++) bat.update(4 + i / 5, -7, 2, Math.PI / 2 + i * 0.02, 1 + i / 20, 4, true)
  bat.mesh.getMatrixAt(0, pose)
  assert.ok(pose.elements[1] < -0.02)
  assert.ok(flecks.count > 0 && flecks.count <= flecks.instanceMatrix.count)
  bat.update(20, -7, 2, 0, 5, 0, false)
  assert.equal(bat.mesh.visible, false)
  bat.update(-10, -5, 2, 0, 5.01, 4, true)
  assert.equal(flecks.count, 0)
  bat.dispose()
  assert.equal(scene.children.length, 0)
})

test('airspeed changes cadence continuously across frame rates', () => {
  const bat = new GoldBat()
  function phase(speed: number, fps: number) {
    for (let i = 0; i <= fps; i++) bat.update((i * speed) / fps, 0, 2, 0, i / fps, speed, true)
    return bat.mesh.geometry.getAttribute('motion').getX(0)
  }
  assert.ok(phase(3.5, 60) > phase(6, 60))
  assert.ok(Math.abs(phase(5, 30) - phase(5, 120)) < 0.001)
  bat.dispose()
})
