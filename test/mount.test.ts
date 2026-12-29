import assert from 'node:assert/strict'
import test from 'node:test'
import { hoverPose, leavePose, mountHome, mounting, mountKnocks, mountPose, MOUNTS, mountTime, THREAD_LENGTH } from '../src/mount.ts'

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

test('the suppressor advances only as the threads turn and stays centred on each bore', () => {
  const [touch] = mountKnocks('muzzle')[0]
  for (const bore of [0, 0.088, 0.108]) {
    const seat = { bore }
    const assertAligned = (pose: ReturnType<typeof mounting>) => {
      assert.ok(Math.abs(pose.x - bore * Math.sin(pose.roll)) < 1e-8)
      assert.ok(Math.abs(pose.y + bore * Math.cos(pose.roll) - bore) < 1e-8)
    }
    const held = hoverPose('muzzle', .55, mounting(), seat)
    let previous = THREAD_LENGTH
    for (let t = touch; t <= mountTime('muzzle'); t += 1 / 120) {
      const pose = mountPose('muzzle', t, mounting(), held, seat)
      assertAligned(pose)
      assert.ok(pose.z <= previous && pose.z >= 0)
      assert.ok(Math.abs(pose.z - THREAD_LENGTH * pose.roll / (4 * Math.PI)) < 1e-8)
      previous = pose.z
    }
    assert.equal(previous, 0)
    for (let i = 0; i <= 60; i++) {
      assertAligned(leavePose('muzzle', i / 60, mounting(), seat))
      assertAligned(mountPose('barrel', i / 60, mounting(), undefined, seat))
    }
  }
})

test('the previewed magazine follows its grip angle through insertion and the latch check', () => {
  for (const pistol of [true, false]) {
    const seat = { pistol }
    const held = hoverPose('magazine', .42, mounting(), seat)
    const at = (t: number) => mountPose('magazine', t, mounting(), held, seat)
    for (let t = 0; t <= mountTime('magazine'); t += 1 / 60) {
      const pose = at(t)
      assert.ok(Math.abs(pose.z - pose.y * Math.tan(pistol ? .22 : .08)) < 1e-8)
      assert.equal(pose.size, 1)
    }
    assert.equal(Math.abs(at(.6).y), 0)
    assert.ok(at(.69).y < 0)
    assert.equal(Math.abs(at(.78).y), 0)
  }
})
