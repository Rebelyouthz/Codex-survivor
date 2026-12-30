import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { bankZ, BROOK, BRIDGES, deckWidth, FALL, MILL } from '../src/campBrook.ts'
import { syncLanding } from '../src/crewLanding.ts'

function batches(parent: T.Object3D) {
  const result: T.Mesh<T.BufferGeometry, T.Material>[] = []
  parent.traverse(node => {
    if (node instanceof T.Mesh) result.push(node)
  })
  return result
}

test('each rescued passenger adds a keepsake, with no idle draw or duplicate batches', () => {
  const camp = new T.Group()
  for (const n of [0, -2, Infinity, NaN]) {
    assert.equal(syncLanding(camp, n), undefined)
    assert.equal(camp.children.length, 0)
  }
  let previousTriangles = 0
  for (let n = 1; n <= 8; n++) {
    const update = syncLanding(camp, n)
    const jetty = camp.children[0]
    assert.equal(syncLanding(camp, n + 0.1), update)
    assert.equal(camp.children.length, 1)
    assert.equal(camp.children[0], jetty)
    assert.equal(Boolean(update), n === 8)
    assert.equal(Boolean(jetty.getObjectByName('Rescue Nine')), n === 8)
    const models = batches(jetty)
    const calls = models.reduce((sum, m) => sum + 1 + Number(m.castShadow), 0)
    assert.ok(calls <= 4)
    let triangles = 0
    jetty.traverse(obj => assert.ok(obj instanceof T.Group || obj instanceof T.Mesh))
    for (const { geometry, material } of models) {
      assert.ok(material instanceof T.MeshStandardMaterial || material instanceof T.MeshBasicMaterial)
      assert.ok(!material.transparent && !material.map)
      assert.equal(geometry.groups.length, 0)
      for (const field of ['position', 'normal', 'color'])
        assert.ok(geometry.getAttribute(field).array.every(Number.isFinite))
      triangles += geometry.getIndex()!.count / 3
    }
    assert.ok(triangles > previousTriangles && triangles < 5000)
    previousTriangles = triangles
  }
  assert.equal(syncLanding(camp, 8), syncLanding(camp, 99))
})

test('reset and replacement dispose only this landing, once per surface', () => {
  const camp = new T.Group(),
    other = new T.Group(),
    bridge = new T.Group()
  camp.add(bridge)
  const elsewhere = syncLanding(other, 8)
  const first = syncLanding(camp, 8)
  assert.notEqual(elsewhere, first)
  let disposed = 0
  const whenDisposed = () => disposed++
  for (const { geometry, material } of batches(camp)) {
    geometry.addEventListener('dispose', whenDisposed)
    material.addEventListener('dispose', whenDisposed)
  }
  assert.equal(syncLanding(camp, 8), first)
  assert.equal(disposed, 0)
  assert.equal(syncLanding(camp, 1), undefined)
  assert.equal(disposed, 6)
  assert.equal(batches(camp).length, 1)
  const [{ geometry, material }] = batches(camp)
  geometry.addEventListener('dispose', whenDisposed)
  material.addEventListener('dispose', whenDisposed)
  syncLanding(camp, 0)
  syncLanding(camp, 0)
  assert.equal(disposed, 8)
  assert.deepEqual(camp.children, [bridge])
  assert.equal(syncLanding(other, 8), elsewhere)
  assert.ok(other.getObjectByName('Rescue Nine'))
})

test('the landing stays in the reserved bank margin and the tender never sails into the bridge or falls', () => {
  const camp = new T.Group()
  const bob = syncLanding(camp, 8)!
  const boat = camp.getObjectByName('Rescue Nine')!
  const xLimit = BRIDGES[0] - deckWidth(BRIDGES[0]) / 2 - 0.25
  const v = new T.Vector3()
  let high = -Infinity,
    low = Infinity
  const start = boat.position.clone(),
    attitude = boat.quaternion.clone()
  for (let i = 0; i < 24; i++) {
    bob(i * 0.277)
    low = Math.min(low, boat.position.y)
    high = Math.max(high, boat.position.y)
    camp.updateMatrixWorld(true)
    for (const m of batches(camp)) {
      const afloat = m.parent === boat
      if (!afloat && i > 0) continue
      const position = m.geometry.getAttribute('position')
      for (let j = 0; j < position.count; j++) {
        const { x, z } = v.fromBufferAttribute(position, j).applyMatrix4(m.matrixWorld)
        assert.ok(x > FALL.x + 1.24 && x < xLimit)
        // keepOnBank keeps the hero 20 cm back from the lip.
        const margin = Math.min(z - bankZ(x, -1), bankZ(x, 1) - z)
        assert.ok(margin > (afloat ? 0.25 : -0.18))
      }
    }
  }
  assert.ok(high > BROOK.level + 0.007 && low < BROOK.level - 0.007 && high - low < 0.03)
  bob(0)
  assert.ok(boat.position.equals(start) && boat.quaternion.equals(attitude))
})

test('the orange tender’s white bow number is readable when walking down to the bank in either orientation', () => {
  const camp = new T.Group()
  syncLanding(camp, 8)
  camp.updateMatrixWorld(true)
  const [mesh] = batches(camp.getObjectByName('Rescue Nine')!)
  const { color, position } = mesh.geometry.attributes
  const p = new T.Vector3()
  for (const [width, height, altitude, minW, minH] of [
    [390, 844, 12.4, 15, 19],
    [844, 390, 9.1, 9, 12],
  ]) {
    const camera = new T.PerspectiveCamera(54, width / height, 0.1, 160)
    const bank = MILL.z + 1.53
    camera.position.set(-0.83, altitude, bank + altitude * 0.56)
    camera.lookAt(-0.83, 0, bank)
    camera.updateMatrixWorld(true)
    const number = new T.Box3()
    for (let i = 0; i < position.count; i++) {
      if (position.getX(i) > -0.45 || color.getX(i) < 0.87 || color.getY(i) < 0.79 || color.getZ(i) < 0.66) continue
      p.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).project(camera)
      assert.ok(Math.abs(p.x) < 1 && Math.abs(p.y) < 1)
      number.expandByPoint(p)
    }
    const size = number.getSize(p)
    assert.ok((size.x * width) / 2 >= minW && (size.y * height) / 2 >= minH)
  }
})
