import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, Raycaster, Vector3 } from 'three'
import { RingStage } from '../src/ringStage.ts'

test('outer stones leave the shot clear from every camera sector without redrawing or rotating the backdrop', () => {
  const stage = new RingStage()
  const mesh = stage.root.children[2] as Mesh
  const geometry = mesh.geometry
  const index = geometry.index!
  const ray = new Raycaster()
  const target = new Vector3()
  let previous = -1
  for (let i = 0; i < 96; i++) {
    const a = i * Math.PI / 48, c = Math.cos(a), s = Math.sin(a)
    const eye = new Vector3(7 + s * 20, 2.8, -9 + c * 20)
    stage.sync(7, -9, i, eye)
    stage.root.updateMatrixWorld()
    const version = index.version
    stage.sync(7, -9, i + 1, eye)
    assert.equal(index.version, version)
    assert.ok(version >= previous)
    previous = version
    const n = geometry.drawRange.count
    assert.ok(n > index.count * 0.45 && n < index.count * 0.7 && n % 3 === 0)
    assert.equal(geometry.groups.length, 0)
    for (const offset of [-4,0,4]) {
      target.set(7 + c * offset, 1.65, -9 - s * offset)
      ray.far = eye.distanceTo(target)
      ray.set(eye, target.sub(eye).normalize())
      assert.equal(ray.intersectObject(mesh).length, 0)
    }
  }
  assert.ok(index.version <= 13)
})
