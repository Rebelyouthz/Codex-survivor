import { test } from 'node:test'
import assert from 'node:assert/strict'
import { WeaverPose } from '../src/weaver.ts'
import { WeaverGait } from '../src/weaverGait.ts'
import type { Enemy } from '../src/combat.ts'

test('the surviving legs stay attached to the leaning chest through a cut, hit-stop, turn and respawn', () => {
  for (const heavy of [false, true]) {
    const pose = new WeaverPose(1, heavy)
    const e = { kind: heavy ? 'brute' : 'ram', radius: 0.72, x: 2, y: -3, z: 0, generation: 1 } as Enemy
    for (let frame = 0; frame < 110; frame++) {
      if (frame === 5) e.missingLegs = 0b0000_0110
      if (frame === 55) e.missingLegs = 0b1001_1111
      if (frame === 95) {
        e.generation++
        e.missingLegs = 0
      }
      const paused = frame === 5 || frame === 55
      if (!paused) e.y += 0.024
      pose.live(e, 2.8 + frame / 100, paused ? 0 : 1 / 60)
      for (let i = 0; i < 8; i++) {
        const { hip, knee, foot } = WeaverGait.rest.legs[i]
        const upper = pose.joints[10 + i * 2], lower = pose.joints[11 + i * 2]
        const socket = hip.clone().applyMatrix4(pose.joints[0])
        assert.ok(socket.distanceTo(hip.clone().applyMatrix4(upper)) < 1e-8)
        if ((e.missingLegs ?? 0) & (1 << i)) continue
        assert.ok(knee.clone().applyMatrix4(upper).distanceTo(knee.clone().applyMatrix4(lower)) < 1e-8)
        if (pose.gait.legs[i].planted) assert.ok(Math.abs(foot.clone().applyMatrix4(lower).y) < 1e-8)
      }
    }
  }
})
