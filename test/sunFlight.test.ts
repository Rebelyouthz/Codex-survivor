import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Matrix4, Vector3 } from 'three'
import { SunFlight, sunWarning } from '../src/sunFlight.ts'

test('Giza rays end at contact and never extend behind the muzzle', () => {
  const flight = new SunFlight(), { mesh } = flight
  const p = new Vector3(1, 1, 2), q = new Vector3(), m = new Matrix4()
  for (const z of [-8, 2.035, 9.5]) {
    const target = new Vector3(-2, 1.4, z)
    if (z === 2.035) target.set(1, 1, z)
    const axis = target.clone().sub(p).normalize()
    for (const gun of ['pistol', 'longbow', 'rocket', 'railgun', 'shotgun'] as const) {
      flight.trace(p, target, gun, 1, 0xffcc79)
      mesh.getMatrixAt(mesh.count - 1, m)
      const points = mesh.geometry.getAttribute('position')
      let last = -Infinity
      for (let k = 0; k < points.count; k++) {
        const d = q.fromBufferAttribute(points, k).applyMatrix4(m).sub(p).dot(axis)
        assert.ok(d >= -1e-5)
        last = Math.max(last, d)
      }
      assert.ok(Math.abs(last - p.distanceTo(target)) < 1e-5)
    }
  }
  flight.trace(p, p, 'pistol', 1, 0xffcc79)
  assert.equal(mesh.count, 15)
  flight.present()
  const version = mesh.instanceMatrix.version
  const peak = mesh.material.opacity
  flight.step(0.06)
  assert.ok(mesh.visible && mesh.material.opacity < peak)
  flight.present()
  assert.equal(mesh.instanceMatrix.version, version)
  flight.step(0.009)
  assert.equal(mesh.count, 0)
  assert.ok(!mesh.visible)
})

test('Giza rim gains contrast through the swing until contact', () => {
  assert.ok(sunWarning(0) >= 0.3)
  assert.ok(sunWarning(0) < sunWarning(0.5))
  assert.ok(sunWarning(0.5) < sunWarning(1))
  assert.ok(sunWarning(1) < 0.8)
  assert.equal(sunWarning(1), sunWarning(1.1))
})
