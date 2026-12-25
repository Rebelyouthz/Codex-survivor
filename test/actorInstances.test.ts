import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Color, Euler, Matrix4, Quaternion, Scene, Vector3 } from 'three'
import { Actors } from '../src/actors.ts'

test('pooled actor instances match Three.js compose when tilted slots become upright again', (t) => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const mesh = actors['sparks']
  const tint = new Color(0.125, 0.25, 0.875)
  const angles = [0, -Math.PI / 2, Math.PI, 1.37, -37.5]
  for (const tilted of [true, false]) {
    mesh.count = 0
    const tilt = tilted ? 0.45 : 0
    const roll = tilted ? -0.85 : 0
    for (const [i, angle] of angles.entries()) {
      actors['draw'](mesh, 2, i, 0.5, 0.75, 1.5, 3, angle, tilted ? tint : undefined, tilt, roll)
      const expected = new Matrix4().compose(
        new Vector3(2, 0.5, i),
        new Quaternion().setFromEuler(new Euler(tilt, angle, roll, 'YXZ')),
        new Vector3(0.75, 1.5, 3),
      )
      const actual = new Matrix4()
      mesh.getMatrixAt(i, actual)
      assert.ok(actual.elements.every((v, j) => Math.abs(v - expected.elements[j]) < 1e-6))
      const color = new Color()
      mesh.getColorAt(i, color)
      assert.ok(color.equals(tilted ? tint : new Color(1, 1, 1)))
    }
    assert.equal(mesh.count, angles.length)
  }
})
