import { test } from 'node:test'
import assert from 'node:assert/strict'
import { LivRig } from '../src/livRig.ts'
import { Vector3 } from 'three'

test('both panels drop under gravity after a sprint without snapping or stretching', () => {
  for (const fps of [30, 60, 120]) {
    const rig = new LivRig()
    const offset = (name: string) =>
      new Vector3().subVectors(
        rig.root.getObjectByName(name + 'Tip')!.position,
        rig.root.getObjectByName(name + '0')!.position,
      )
    const sample = (from: number, to: number, move: number) => {
      for (let i = from; i <= to; i++) rig.pose({ time: i / fps, move, gait: (i / fps) * 10 })
    }
    sample(0, fps, 1)
    const airborne = offset('scarf')
    sample(fps + 1, fps + 1, 0)
    assert.ok(offset('scarf').distanceTo(airborne) < 0.19)
    sample(fps + 2, fps * 3, 0)
    for (const name of ['scarf', 'ribbon']) {
      const length = name === 'scarf' ? 0.896 : 0.595
      const end = offset(name)
      assert.ok(end.y < -length * 0.81 && end.length() <= length + 0.001, name + JSON.stringify(end))
    }
    assert.ok(airborne.z < offset('scarf').z - 0.22)
    rig.dispose()
  }
})
