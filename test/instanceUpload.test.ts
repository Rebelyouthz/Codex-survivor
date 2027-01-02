import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ReactionMesh } from '../src/foes.ts'
import { Group, BufferGeometry, MeshBasicMaterial, Color, InstancedMesh, InstancedBufferAttribute, Matrix4 } from 'three'
import { Flare } from '../src/flare.ts'
import { InstancePool, uploadBatch } from '../src/instanceUpload.ts'

test('sparse effects upload exactly the active transform and colour components, including a delayed draw', () => {
  const mesh = new InstancedMesh(undefined, undefined, 256)
  mesh.setColorAt(0, new Color(0xffdfbd))
  const color = mesh.instanceColor!
  mesh.count = 0
  uploadBatch(mesh)
  assert.equal(mesh.instanceMatrix.version, 0)
  assert.equal(color.version, 0)
  for (const n of [1, 37, 256, 2]) {
    mesh.instanceMatrix.clearUpdateRanges()
    color.clearUpdateRanges()
    mesh.setMatrixAt(n - 1, new Matrix4().makeTranslation(n, 0, 0))
    mesh.count = n
    uploadBatch(mesh)
    assert.deepEqual(mesh.instanceMatrix.updateRanges, [{ start: 0, count: n * 16 }])
    assert.deepEqual(color.updateRanges, [{ start: 0, count: n * 3 }])
  }
  mesh.count = 12
  uploadBatch(mesh)
  assert.deepEqual(color.updateRanges, [{ start: 0, count: 36 }])
  mesh.dispose()
})

test('muzzle ring preserves each live flash across wraps, missed frames, resets and idle periods', () => {
  const f = new Flare(7),
    c = new Color(0xf0ff00)
  const rows = ['place', 'aim', 'form', 'tone'].map(
    (name) => f.mesh.geometry.getAttribute(name) as InstancedBufferAttribute,
  )
  const gpu = rows.map((a) => new Float32Array(a.array.length))
  let serial = 0
  function emit(n: number) {
    for (let i = 0; i < n; ++i) f.muzzle('pistol', ++serial, 0, 1, 1, 0, 0.6, 1.3, 1, c)
    f.step(1 / 60)
  }
  function draw() {
    rows.forEach((a, i) => {
      for (const { start, count } of a.updateRanges) {
        assert.ok(start >= 0 && start + count <= a.array.length)
        gpu[i]!.set(a.array.subarray(start, start + count), start)
      }
      const end = f.mesh.geometry.instanceCount * a.itemSize
      assert.deepEqual(gpu[i]!.slice(0, end), a.array.slice(0, end))
      a.clearUpdateRanges()
    })
  }
  for (let i = 0; i < 8; i++) {
    emit(1)
    for (const a of rows) assert.deepEqual(a.updateRanges, [{ start: (i % 7) * 4, count: 4 }])
    draw()
  }
  emit(5)
  emit(3)
  draw()
  emit(24)
  draw()
  const versions = rows.map((a) => a.version)
  emit(0)
  f.step(2)
  assert.equal(f.mesh.visible, false)
  assert.deepEqual(
    rows.map((a) => a.version),
    versions,
  )
  emit(1)
  draw()
  emit(3)
  f.clear()
  emit(2)
  draw()
  f.dispose()
})

test('moving bodies skip steady tints, restore neutral slots and keep edits across missed draws', () => {
  const mesh = new ReactionMesh(new BufferGeometry(), new MeshBasicMaterial(), 12)
  const attr = mesh.instanceColor!
  const neutral = new Color(0, 0, 0)
  const flash = new Color(0.13, -0.11, 0.0004)
  mesh.setColorAt(1, neutral)
  mesh.flushColors()
  assert.equal(attr.version, 0)
  mesh.setColorAt(9, flash)
  mesh.flushColors()
  assert.deepEqual(attr.updateRanges, [{ start: 27, count: 3 }])
  mesh.setColorAt(9, flash)
  mesh.flushColors()
  assert.equal(attr.version, 1)
  mesh.count = 2
  mesh.setColorAt(1, new Color(0.23, 0.77, 1))
  mesh.flushColors()
  assert.deepEqual(attr.updateRanges, [{ start: 3, count: 27 }])
  assert.equal(attr.array[28], Math.fround(-0.11))
  attr.clearUpdateRanges()
  mesh.count = 12
  mesh.setColorAt(9, neutral)
  mesh.flushColors()
  assert.deepEqual(attr.updateRanges, [{ start: 27, count: 3 }])
  assert.equal(attr.array[28], 0)
  mesh.geometry.dispose()
  if (!Array.isArray(mesh.material)) mesh.material.dispose()
  mesh.dispose()
})

test('empty leaf pools skip transforms and return in the right place on the first live frame', () => {
  const parent = new Group()
  const mesh = new InstancePool(new BufferGeometry(), new MeshBasicMaterial(), 8)
  parent.add(mesh)
  parent.matrixAutoUpdate = false
  mesh.count = 0
  let calls = 0
  const update = mesh.updateMatrix.bind(mesh)
  mesh.updateMatrix = () => { calls++; update() }
  for (let i=0;i<60;i++) {
    parent.matrix.makeRotationY(i * .05).setPosition(i, 2, 1)
    mesh.position.x = -i / 10
    parent.updateMatrixWorld(true)
  }
  assert.equal(calls,0)
  mesh.count = 1
  parent.updateMatrixWorld()
  assert.equal(calls,1)
  assert.deepEqual(mesh.matrixWorld, parent.matrix.clone().multiply(mesh.matrix))
  mesh.count = 0
  const socket = new Group()
  mesh.add(socket)
  socket.position.z = 4
  parent.updateMatrixWorld(true)
  assert.equal(calls,2)
  assert.deepEqual(socket.matrixWorld, mesh.matrixWorld.clone().multiply(socket.matrix))
  mesh.dispose()
  mesh.geometry.dispose()
  mesh.material.dispose()
})
