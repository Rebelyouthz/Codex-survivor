import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { WeaverGait } from '../src/weaverGait.ts'

const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-8, `${a} != ${b}`)

test('eight mirrored bind legs start grounded, with raised knees and distinct stepping phases', () => {
  const { legs, height } = WeaverGait.rest
  assert.equal(legs.length, 8)
  assert.equal(new Set(legs.map((l) => l.beat)).size, 8)
  for (let i = 0; i < 4; i++) {
    const left = legs[i],
      right = legs[i + 4]
    for (const joint of ['hip', 'knee', 'foot'] as const) {
      close(left[joint].x, -right[joint].x)
      close(left[joint].y, right[joint].y)
      close(left[joint].z, right[joint].z)
    }
    close(left.hip.y, height)
    assert.ok(left.knee.y > left.hip.y)
    assert.ok(left.foot.x < left.hip.x)
    close(left.foot.y, 0)
    if (i) assert.ok(legs[i - 1].foot.z > left.foot.z)
  }
})

test('planted tips stay fixed in world space through turns, warning, 16 m/s rush and recovery', () => {
  for (const hz of [30, 60, 120]) {
    const dt = 1 / hz,
      scale = 0.63 * 1.91
    for (const seed of [0, 3, 5, 11]) {
      const gait = new WeaverGait(seed)
      const planted = new Array<boolean>(8).fill(false)
      const marks = gait.legs.map(() => new Vector3())
      const landings = new Array<number>(8).fill(0)
      let x = 2,
        z = -5,
        yaw = 3.02,
        crouch = 1,
        pitch = 0,
        contacts = 0
      for (let n = 0; n < hz * 4; n++) {
        const t = n * dt
        yaw += dt * (t < 1 ? 1.1 : t > 2.65 ? (t < 3.1 ? 5 : 1) : 0)
        const speed = t < 1 || t >= 2.65 ? 2.5 : t >= 1.65 && t < 2.11 ? 16 : 0
        const warning = t < 1 ? 0 : Math.max(0, 1.65 - t)
        const rush = t < 1.65 ? 0 : Math.max(0, 2.11 - t)
        const c = Math.cos(yaw),
          s = Math.sin(yaw)
        x += s * speed * dt
        z += c * speed * dt
        gait.update(1, x, z, Math.atan2(s, c), scale, dt, warning, rush)
        if (warning) crouch = Math.min(crouch, gait.height)
        if (rush) pitch = Math.max(pitch, gait.pitch)
        let supports = 0
        for (const [i, leg] of gait.legs.entries()) {
          const { hip, knee, foot } = leg
          close(hip.distanceTo(knee), leg.upper)
          close(knee.distanceTo(foot), leg.lower)
          assert.ok(foot.y >= 0)
          if (leg.planted) {
            supports++
            close(foot.y, 0)
            const wx = x + scale * (c * foot.x + s * foot.z)
            const wz = z + scale * (c * foot.z - s * foot.x)
            if (planted[i]) {
              close(wx, marks[i].x)
              close(wz, marks[i].z)
              contacts++
            } else {
              marks[i].set(wx, 0, wz)
              landings[i]++
            }
          } else assert.ok(foot.y > 0)
          planted[i] = leg.planted
        }
        assert.ok(supports >= 2, `unsupported at ${hz} Hz, t=${t}`)
      }
      assert.ok(contacts > hz * 6)
      assert.ok(landings.every((n) => n > 6))
      assert.ok(crouch < WeaverGait.rest.height - 0.14)
      assert.ok(pitch > 0.22)
    }
  }
})

test('an interrupted charge settles, pauses hold the pose and a reused slot starts fresh', () => {
  const gait = new WeaverGait(17)
  const snapshot = () => gait.legs.map((l) => [...l.hip.toArray(), ...l.knee.toArray(), ...l.foot.toArray()])
  const step = (x: number, rush: number, dt = 1 / 60) => gait.update(4, x, 0, Math.PI / 2, 1.2, dt, 0, rush)
  step(0, 0)
  step(16 / 60, 0.44)
  assert.ok(gait.legs.some((l) => !l.planted))
  const pose = snapshot()
  for (let i = 0; i < 15; i++) step(16 / 60, 0, 0)
  assert.deepEqual(snapshot(), pose)
  for (let i = 0; i < 60; i++) step(16 / 60, 0)
  assert.ok(gait.legs.every((l) => l.planted))
  assert.ok(Math.abs(gait.pitch) < 0.001)
  step(32 / 60, 0.44)
  gait.update(5, 0, 0, Math.PI / 2, 1.2, 0)
  assert.ok(gait.legs.every((l) => l.planted))
  gait.update(5, 0.28, 0, Math.PI / 2, 1.2, 1 / 60, 0, 0.44)
  assert.ok(gait.legs.some((l) => !l.planted))
  gait.clear()
  gait.update(5, 0.28, 0, Math.PI / 2, 1.2, 0)
  assert.ok(gait.legs.every((l) => l.planted))
  assert.equal(gait.height, WeaverGait.rest.height)
  for (const [i, leg] of gait.legs.entries()) {
    assert.deepEqual(leg.foot, WeaverGait.rest.legs[i].foot)
    assert.deepEqual(leg.knee, WeaverGait.rest.legs[i].knee)
  }
})
