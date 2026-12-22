import assert from 'node:assert/strict'
import test from 'node:test'
import * as THREE from 'three'
import { LivRig } from '../src/livRig.ts'

test('in a tuck she is small, whole and still holds what she carries', () => {
  const rig = new LivRig()
  const height = () => {
    rig.root.updateMatrixWorld(true)
    return rig['head'].getWorldPosition(new THREE.Vector3()).y
  }
  for (const weapon of ['katana', 'pistol', 'shotgun'] as const) {
    rig.pose({ time: 1, move: 1, weapon })
    const tall = height()
    const reach = rig.right.position.distanceTo(rig.left.position)
    for (const tuck of [0.25, 0.5, 1]) {
      rig.pose({ time: 1 + tuck / 10, move: 1, weapon, dash: 1 - tuck, tuck })
      for (const part of [rig['head'], rig['chest'], rig['hips'], rig.right, rig.left])
        assert.ok([...part.position.toArray(), ...part.quaternion.toArray()].every(Number.isFinite))
    }
    assert.ok(height() < tall - 0.4, weapon + ' ' + height() + ' under ' + tall)
    assert.ok(rig.right.position.distanceTo(rig.left.position) < reach + 0.25, 'both hands stay on it')
  }
  rig.dispose()
})
