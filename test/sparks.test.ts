import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { SunSparks, SunSpray } from '../src/sunImpact.ts'
test('a spell ring and an aimed volley share one batch with the same transforms and colours', () => {
  const fx = new SunSparks(),
    from = new T.Vector3(1, 0.7, 1),
    to = new T.Vector3(-3, 1.9, -4)
  for (let i = 0; i < 32; i++) fx.emit(0x91ffee, 0.36).position.set(i, 0, 0)
  fx.trace(from, to, 0.32, 0xffcc79)
  fx.present()
  const [bank] = fx.root.children as T.InstancedMesh[]
  assert.equal(bank.count, 33)
  const expected = new T.Mesh()
  expected.position.lerpVectors(from, to, 0.5)
  expected.lookAt(to)
  expected.scale.set(0.32, 0.32, from.distanceTo(to) * 9.4)
  expected.updateMatrix()
  const matrix = new T.Matrix4(),
    color = new T.Color()
  bank.getMatrixAt(32, matrix)
  bank.getColorAt(32, color)
  assert.deepEqual(matrix.elements, expected.matrix.elements.map(Math.fround))
  assert.deepEqual(color.toArray(), new T.Color(0xffcc79).toArray().map(Math.fround))
  assert.equal(bank.instanceMatrix.updateRanges[0].count, 33 * 16)
  fx.step(0.07)
  fx.present()
  assert.equal(bank.count, 32)
  for (let i = 0; i < 124; i++) fx.emit(0x91ffee, 0.2).position.copy(from)
  fx.present()
  assert.equal(fx.root.children.length, 2)
  assert.equal((fx.root.children[1] as T.InstancedMesh).count, 28)
  fx.step(0.22)
  fx.present()
  assert.equal(bank.count, 32)
  fx.clear()
  assert.ok(fx.root.children.every((mesh) => !mesh.visible))
  fx.dispose()
})
test('spray sends only live matrices even across several physics ticks', () => {
  const spray = new SunSpray()
  spray.emit(new T.Vector3(), 1, 1, 7)
  for (let i = 0; i < 5; i++) spray.update(1 / 60)
  assert.deepEqual(spray.mesh.instanceMatrix.updateRanges, [{ start: 0, count: 112 }])
  spray.clear()
  assert.equal(spray.mesh.count, 0)
  spray.mesh.dispose()
})
