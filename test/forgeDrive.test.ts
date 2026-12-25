import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { World } from '../src/world.ts'
import { hammerLift } from '../src/forgeDrive.ts'

test('the hammer meets the hot steel, recoils once and never sweeps through the anvil', () => {
  assert.equal(hammerLift(0), 0)
  assert.ok(Math.abs(hammerLift(1)) < 1e-12)
  assert.ok(hammerLift(0.05) > 0 && hammerLift(0.05) < 0.065)
  assert.equal(hammerLift(0.15), 0)
  assert.equal(hammerLift(0.77), 0.62)
  for (let i = 0; i <= 1000; i++) {
    const turn = hammerLift(i / 1000)
    // Bottom left corner of the striking face, nearest the pivot.
    const bottom = 1.405 + 0.56 * Math.sin(turn) - 0.505 * Math.cos(turn)
    assert.ok(bottom >= 0.9 - 1e-8 && turn <= 0.62)
  }
})

test('the refitted forge animates only working vertices and returns exactly to the same pose', () => {
  const scene = new THREE.Scene()
  const world = new World(scene)
  try {
    world.setBiome('hideout', 17)
    world.setBuildings({ forge: 3 })
    for (const mode of ['breaker', 'steady'] as const) {
      world.setBuildings({ forge: 4 }, false, { forge: { rank: 2, mode } })
      world.update(10, { x: 6, y: -1 })
      const forge = scene.getObjectByName('forge')!
      const buffers = forge.children.flatMap((mesh) =>
        mesh instanceof THREE.Mesh && !mesh.userData.live
          ? [mesh.geometry.attributes.position, mesh.geometry.attributes.normal] as THREE.BufferAttribute[]
          : [],
      ).filter((attr) => attr.usage === THREE.DynamicDrawUsage)
      assert.ok(buffers.length >= 5)
      const draw = (t: number) => {
        for (const live of forge.userData.lives) live(t)
        return buffers.map((a) => {
          assert.equal(a.updateRanges.length, 1)
          const { start, count } = a.updateRanges[0]
          assert.ok(count > 0 && count < a.array.length)
          const floats = a.array.slice(start, start + count)
          assert.ok(floats.every(Number.isFinite))
          return floats
        })
      }
      const initial = draw(12)
      const raised = draw(12.57)
      assert.notDeepEqual(initial, raised)
      for (let i = 0; i < 80; i++) for (const live of forge.userData.lives) live(14 + i / 60)
      assert.deepEqual(draw(12.57), raised)
      assert.deepEqual(draw(12), initial)
    }
  } finally {
    world.dispose()
  }
})
