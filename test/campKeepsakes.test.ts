import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { World } from '../src/world.ts'
import { BRIDGES, MILL, keepOut } from '../src/campLayout.ts'
import { letterPine } from '../src/campKeepsakes.ts'

test('the bridge keeps a blank space until Nadir returns, then replaces it once', () => {
  const scene = new T.Scene()
  const world = new World(scene)
  try {
    world.setBiome('hideout', 123)
    world.setBuildings({}, true)
    const plaque = () => scene.getObjectByName('Brass names') as T.Mesh
    assert.ok(!plaque())
    world.setBuildings({}, false, {}, {}, 'names')
    const blank = plaque()
    const limits = new T.Box3().setFromObject(blank)
    assert.ok(limits.min.x > BRIDGES[1] - 0.65 && limits.max.x < BRIDGES[1] + 0.65)
    assert.ok(limits.min.z > MILL.z - 1 && limits.max.z < MILL.z + 1)
    assert.ok(limits.max.y < 0.155)
    let freed = false
    blank.geometry.addEventListener('dispose', () => { freed = true })
    world.setBuildings({}, true, {}, {}, 'names')
    assert.ok(freed)
    const complete = plaque()
    assert.ok(complete.geometry.attributes.position.count > blank.geometry.attributes.position.count)
    world.setBuildings({}, true, {}, {}, 'names')
    assert.equal(plaque(), complete)
    world.setBuildings({})
    assert.ok(!plaque())
  } finally {
    world.dispose()
  }
})

test('the letter box by the pine accumulates up to four letters without adding draws', () => {
  const scene = new T.Scene()
  const world = new World(scene)
  try {
    world.setBiome('hideout', 124)
    let count = 0
    for (let n = 0; n <= 4; n++) {
      world.setBuildings({}, false, {}, {}, 'map', n)
      const mailbox = scene.getObjectByName('Unsent letters') as T.Mesh
      assert.equal(scene.getObjectsByProperty('name', 'Unsent letters').length, 1)
      assert.ok(!scene.getObjectByName('Brass names'))
      assert.ok(mailbox.geometry.attributes.position.count > count)
      count = mailbox.geometry.attributes.position.count
      assert.ok(mailbox.geometry.index!.count < 9000)
      const { x, z } = mailbox.position
      assert.ok(Math.hypot(x - letterPine[0], z - letterPine[1]) < 1.8)
      const p = { x, y: z }
      keepOut(p, () => 4)
      assert.deepEqual(p, { x, y: z })
      world.setBuildings({}, true, {}, {}, 'map', n)
      assert.equal(scene.getObjectByName('Unsent letters'), mailbox)
    }
    world.setBiome('salisbury', 125)
    assert.ok(!scene.getObjectByName('Unsent letters'))
  } finally {
    world.dispose()
  }
})
