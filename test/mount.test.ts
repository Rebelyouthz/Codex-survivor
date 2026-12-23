import assert from 'node:assert/strict'
import test from 'node:test'
import { hoverPose, leavePose, mountHome, mounting, mountKnocks, mountPose, MOUNTS, mountTime } from '../src/mount.ts'

const far = ({ x, y, z }: { x: number; y: number; z: number }) => Math.hypot(x, y, z)

test('every part starts away from its place, or in pieces, and ends exactly on it', () => {
  for (const key of MOUNTS) {
    const start = mountPose(key, 0, mounting())
    assert.ok(far(start) > 0.3 || start.laid < 0.05, key + ' starts at home')
    const end = mountPose(key, mountTime(key), mounting())
    assert.deepEqual({ ...end }, { x: 0, y: 0, z: 0, roll: 0, nod: 0, size: 1, laid: 1 }, key)
    // Nothing jumps when the last pose gives way to rest.
    const late = mountPose(key, mountTime(key) - 0.004, mounting())
    assert.ok(far(late) < 0.03 && late.laid > 0.96, key + ' jumps home from ' + far(late).toFixed(3))
  }
})

test('no part leaps on its way: each step at 60 pictures a second is short', () => {
  for (const key of MOUNTS) {
    let last = mountPose(key, 0, mounting())
    for (let t = 1 / 60; t < mountTime(key); t += 1 / 60) {
      const now = mountPose(key, t, mounting())
      const step = Math.hypot(now.x - last.x, now.y - last.y, now.z - last.z)
      assert.ok(step < 0.17, key + ' leaps ' + step.toFixed(3) + ' at ' + t.toFixed(2))
      last = now
    }
  }
})

test('the knocks come in order and the last one is the part coming home', () => {
  for (const key of MOUNTS) {
    const knocks = mountKnocks(key)
    knocks.forEach(([at], i) => assert.ok(!i || at > knocks[i - 1]![0], key))
    assert.equal(mountHome(key), knocks.at(-1)![0])
    assert.ok(mountHome(key) < mountTime(key))
    const there = mountPose(key, mountHome(key) + 0.001, mounting())
    assert.ok(far(there) < 0.05, key + ' is still ' + far(there).toFixed(3) + ' away when it knocks')
  }
})

test('a part she tries hangs near its place, and one she takes off goes away', () => {
  for (const key of MOUNTS) {
    const held = far(hoverPose(key, 2, mounting()))
    assert.ok(held > 0.08 && held < 0.42, key + ' hangs at ' + held.toFixed(2))
    assert.ok(far(leavePose(key, 1, mounting())) > held * 2, key)
  }
})
