import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { campFootprint, clearedPlots, PLOTS, doorstep } from '../src/campLayout.ts'
import { World } from '../src/world.ts'

test('oriented footprints leave each path free and clear the hearth only after the stone ring is raised', () => {
  assert.equal(campFootprint(0, 0) & clearedPlots({ hearth: 1 }), 0)
  assert.ok(campFootprint(0, 0) & clearedPlots({ hearth: 2 }))
  const unique = new Set<number>()
  for (const name of Object.keys(PLOTS) as (keyof typeof PLOTS)[]) {
    const plot = PLOTS[name],
      bit = clearedPlots({ [name]: 1 })
    unique.add(bit)
    assert.equal(bit, clearedPlots({ [name]: 4 }))
    assert.equal(bit & campFootprint(...doorstep(name)), 0)
    for (const i of [-1, 0, 1])
      for (const j of [-1, 0, 1]) {
        const x = (i * plot.width) / 2,
          z = (j * plot.depth) / 2,
          c = Math.cos(plot.angle),
          s = Math.sin(plot.angle)
        assert.equal(campFootprint(plot.x + c * x - s * z, plot.z + s * x + c * z) & bit, bit, name)
      }
  }
  assert.equal(unique.size, Object.keys(PLOTS).length)
})
test('building under a stationary camera removes only covered tufts and restores every tint and transform on reset', () => {
  const scene = new THREE.Scene()
  const world = new World(scene)
  try {
    world.setBiome('hideout', 17)
    const mesh = scene.getObjectByName('wind-grass') as THREE.InstancedMesh
    const camera = new THREE.PerspectiveCamera(54, 1.3, 0.1, 150)
    camera.position.set(0, 22, 10)
    camera.lookAt(0, 0, 0)
    camera.updateMatrixWorld()
    world.fitView(camera)
    const m = mesh.instanceMatrix,
      tint = mesh.instanceColor!
    const count = mesh.count,
      matrices = m.array.slice(0, count * 16),
      colors = tint.array.slice(0, count * 3)
    const all = Object.fromEntries(Object.keys(PLOTS).map((n) => [n, 1]))
    for (const config of [{ hatchery: 1 }, all, {}]) {
      world.setBuildings(config)
      const mask = clearedPlots(config)
      let n = 0
      for (let i = 0; i < count; i++) {
        if (campFootprint(matrices[i * 16 + 12], matrices[i * 16 + 14]) & mask) continue
        for (let k = 0; k < 16; k++) assert.equal(m.array[n * 16 + k], matrices[i * 16 + k])
        for (let k = 0; k < 3; k++) assert.equal(tint.array[n * 3 + k], colors[i * 3 + k])
        n++
      }
      assert.equal(mesh.count, n)
      if (mask) assert.ok(n < count)
      const version = m.version
      world.setBuildings(config)
      assert.equal(m.version, version)
    }
    assert.equal(mesh.count, count)
    assert.equal(mesh.instanceMatrix, m)
    assert.equal(mesh.instanceColor, tint)
  } finally {
    world.dispose()
  }
})
