import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { ArchiveSeals, archiveInlay } from '../src/archiveFloor.ts'
import { Passage, seals } from '../src/paths.ts'

test('the three archive medallions share one bezel batch and one contact shadow batch, seated in the slab', () => {
  const view = new ArchiveSeals()
  assert.equal(view.children.length, 2)
  const [discs, shadows] = view.children as THREE.InstancedMesh[]
  const m = new THREE.Matrix4()
  for (const mesh of [discs, shadows]) {
    assert.equal(mesh.count, seals.length)
    seals.forEach(({ x, y }, i) => {
      mesh.getMatrixAt(i, m)
      assert.equal(m.elements[12], x)
      assert.equal(m.elements[14], y)
    })
  }
  discs.geometry.computeBoundingBox()
  assert.ok(discs.geometry.boundingBox!.min.y < -0.035)
  assert.ok(discs.geometry.boundingBox!.max.y < 0.1)
  const bands = archiveInlay().children
  assert.equal(bands.length, 2)
  shadows.getMatrixAt(0, m)
  assert.ok(bands.every((b) => b.position.y > -0.035 && b.position.y < m.elements[13]))
})

test('red fractured seal, mending progress and open arch gold track the room without changing it', () => {
  const view = new ArchiveSeals()
  const room = new Passage(1, true)
  const data = (view.children[0] as THREE.InstancedMesh).geometry.getAttribute('signet')
  room.wax[0] = false
  room.repair = 18
  view.sync(room, 0.016, seals[0])
  assert.equal(data.getY(0), 0)
  assert.equal(data.getY(1), 1)
  assert.ok(Math.abs(data.getW(0) - 0.4) < 0.001)
  room.clear = true
  view.sync(room, 0.016, seals[1])
  assert.equal(data.getY(0), 0)
  assert.equal(data.getY(1), 3)
  assert.equal(data.getW(0), 0)
  assert.deepEqual(room.wax, [false, true, true])
})

test('mirror and whiteout rings show the exact gameplay radii and only the active target', () => {
  const view = new ArchiveSeals()
  const data = (view.children[1] as THREE.InstancedMesh).geometry.getAttribute('signet')
  for (const stage of [2, 3]) {
    const room = new Passage(stage, true)
    room.wave = 1
    room.sent = room.boundary
    view.sync(room, 0.016, seals[1])
    const target = room.ice ? room.target : room.mirror
    for (let i = 0; i < seals.length; i++) {
      assert.equal(data.getY(i), target === i ? 2 : 1)
      assert.ok(Math.abs(data.getZ(i) - (i === target ? (room.ice ? 2 : 1.55) : 0)) < 0.001)
    }
  }
})
